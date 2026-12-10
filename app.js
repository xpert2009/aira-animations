const WIDTH = 800;
const HEIGHT = 800;
const CELL_SIZE = 16;
const canvas = document.querySelector("#animationCanvas");
const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
canvas.width = Math.round(WIDTH * pixelRatio);
canvas.height = Math.round(HEIGHT * pixelRatio);
const ctx = canvas.getContext("2d");
ctx.scale(pixelRatio, pixelRatio);

const startScreen = document.querySelector("#startScreen");
const startButton = document.querySelector("#startButton");
const audioError = document.querySelector("#audioError");
const song = document.querySelector("#song");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const centerX = WIDTH / 2;
const centerY = HEIGHT / 2;

const configurations = {
  heart: {
    title: "Heart of Stars",
    image: "../assets/heart_stars.png",
    threshold: 118,
    maxPoints: 7500,
    background: "#060610",
    outline: "#e8e4f8",
    text: "#f8f4ff",
    stars: 140,
    starArea: HEIGHT - 90,
    line1: "Aira, Out Of Every Universe,",
    line2: "My Heart Still Chooses You."
  },
  moon: {
    title: "Moon & Friends",
    image: "../assets/moon_friends.png",
    threshold: 120,
    maxPoints: 6500,
    background: "#060610",
    outline: "#e8e8f5",
    text: "#f2f0fa",
    stars: 420,
    starArea: HEIGHT,
    line1: "Wherever I Go, You're My"
  },
  romantic: {
    title: "Romantic Night",
    image: "../assets/couple_silhouette.png",
    threshold: 127,
    maxPoints: 8000,
    background: "#05050f",
    outline: "#b4bedc",
    text: "#ffffff",
    stars: 0,
    starArea: HEIGHT,
    line1: "And in the sweet darkness,",
    line2: "I found my whole world."
  },
  rose: {
    title: "Silhouette Rose",
    image: "../assets/silhouette.png",
    threshold: 115,
    maxPoints: 3500,
    background: "#080812",
    outline: "#e1e1f0",
    text: "#ebe8f5",
    stars: 0,
    starArea: HEIGHT,
    line1: "I Had No Words,",
    line2: "So I Gave You A Rose."
  }
};

const configuration = configurations[document.body.dataset.animation];
if (!configuration) throw new Error("Unknown animation configuration.");
document.title = `${configuration.title} for Aira`;
canvas.setAttribute("aria-label", `${configuration.title} animation for Aira`);

let mask = null;
let contourPoints = [];
let contourOffsets = [];
let gradientCanvas = null;
let stars = [];
let particles = [];
let startTime = 0;

function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function easeOut(value) {
  const progress = Math.max(0, Math.min(1, value));
  return 1 - (1 - progress) ** 3;
}

function easeInOut(value) {
  const progress = Math.max(0, Math.min(1, value));
  if (progress < 0.5) return 4 * progress ** 3;
  return 1 - ((-2 * progress + 2) ** 3) / 2;
}

function createMask(image) {
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = WIDTH;
  sampleCanvas.height = HEIGHT;
  const sampleContext = sampleCanvas.getContext("2d", { willReadFrequently: true });
  sampleContext.drawImage(image, 0, 0, WIDTH, HEIGHT);

  const pixels = sampleContext.getImageData(0, 0, WIDTH, HEIGHT).data;
  const result = new Uint8Array(WIDTH * HEIGHT);
  for (let index = 0; index < result.length; index += 1) {
    const pixel = index * 4;
    const luminance =
      pixels[pixel] * 0.299 +
      pixels[pixel + 1] * 0.587 +
      pixels[pixel + 2] * 0.114;
    result[index] = luminance > configuration.threshold ? 1 : 0;
  }
  return result;
}

function createContourPoints(sourceMask) {
  const points = [];
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const index = y * WIDTH + x;
      if (!sourceMask[index]) continue;

      let isEdge = false;
      for (let offsetY = -1; offsetY <= 1 && !isEdge; offsetY += 1) {
        for (let offsetX = -1; offsetX <= 1; offsetX += 1) {
          const neighborX = x + offsetX;
          const neighborY = y + offsetY;
          if (
            neighborX < 0 ||
            neighborX >= WIDTH ||
            neighborY < 0 ||
            neighborY >= HEIGHT ||
            !sourceMask[neighborY * WIDTH + neighborX]
          ) {
            isEdge = true;
            break;
          }
        }
      }
      if (isEdge) points.push([x, y]);
    }
  }

  const columns = Math.ceil(WIDTH / CELL_SIZE);
  const rows = Math.ceil(HEIGHT / CELL_SIZE);
  const buckets = Array.from({ length: columns * rows }, () => []);
  points.forEach(([x, y], index) => {
    buckets[Math.floor(y / CELL_SIZE) * columns + Math.floor(x / CELL_SIZE)].push(index);
  });

  const visited = new Uint8Array(points.length);
  const ordered = [];
  let currentIndex = 0;

  while (currentIndex !== -1 && ordered.length < configuration.maxPoints) {
    const [currentX, currentY] = points[currentIndex];
    ordered.push(points[currentIndex]);
    visited[currentIndex] = 1;
    const centerColumn = Math.floor(currentX / CELL_SIZE);
    const centerRow = Math.floor(currentY / CELL_SIZE);
    let nearestIndex = -1;
    let nearestDistanceSquared = Infinity;

    for (let radius = 0; radius < Math.max(columns, rows); radius += 1) {
      const minColumn = Math.max(0, centerColumn - radius);
      const maxColumn = Math.min(columns - 1, centerColumn + radius);
      const minRow = Math.max(0, centerRow - radius);
      const maxRow = Math.min(rows - 1, centerRow + radius);

      for (let row = minRow; row <= maxRow; row += 1) {
        for (let column = minColumn; column <= maxColumn; column += 1) {
          if (
            radius > 0 &&
            column !== minColumn &&
            column !== maxColumn &&
            row !== minRow &&
            row !== maxRow
          ) continue;

          const bucket = buckets[row * columns + column];
          for (let item = 0; item < bucket.length; item += 1) {
            const candidateIndex = bucket[item];
            if (visited[candidateIndex]) continue;
            const [candidateX, candidateY] = points[candidateIndex];
            const dx = candidateX - currentX;
            const dy = candidateY - currentY;
            const distanceSquared = dx * dx + dy * dy;
            if (distanceSquared < nearestDistanceSquared) {
              nearestDistanceSquared = distanceSquared;
              nearestIndex = candidateIndex;
            }
          }
        }
      }

      const distanceToUnsearchedCell = Math.min(
        centerColumn - radius > 0
          ? currentX - (centerColumn - radius) * CELL_SIZE
          : Infinity,
        centerColumn + radius < columns - 1
          ? (centerColumn + radius + 1) * CELL_SIZE - currentX
          : Infinity,
        centerRow - radius > 0
          ? currentY - (centerRow - radius) * CELL_SIZE
          : Infinity,
        centerRow + radius < rows - 1
          ? (centerRow + radius + 1) * CELL_SIZE - currentY
          : Infinity
      );
      if (
        nearestIndex !== -1 &&
        nearestDistanceSquared <= distanceToUnsearchedCell ** 2
      ) break;
    }
    currentIndex = nearestIndex;
  }

  const random = makeRandom(132);
  contourOffsets = ordered.map(() => [
    (random() - 0.5) * 320,
    (random() - 0.5) * 320
  ]);
  return ordered;
}

function createGradientFill() {
  if (document.body.dataset.animation === "moon") return null;

  const fillCanvas = document.createElement("canvas");
  fillCanvas.width = WIDTH;
  fillCanvas.height = HEIGHT;
  const fillContext = fillCanvas.getContext("2d");
  const imageData = fillContext.createImageData(WIDTH, HEIGHT);
  const pixels = imageData.data;
  const mode = document.body.dataset.animation;

  for (let y = 0; y < HEIGHT; y += 1) {
    const ny = y / HEIGHT;
    for (let x = 0; x < WIDTH; x += 1) {
      const index = y * WIDTH + x;
      if (!mask[index]) continue;
      const nx = x / WIDTH;
      const wave = mode === "heart"
        ? 0.5 + 0.5 * Math.sin(nx * 3.5 + ny * 2.4)
        : mode === "romantic"
          ? 0.5 + 0.5 * Math.sin(nx * 6 + ny * 4)
          : 0.5 + 0.5 * Math.sin(nx * 3.2 + ny * 2.1);
      const pixel = index * 4;

      if (mode === "heart") {
        pixels[pixel] = Math.min(255, Math.floor(148 + 52 * (1 - nx) + 22 * wave));
        pixels[pixel + 1] = Math.min(255, Math.floor(112 + 48 * ny + 18 * (1 - wave)));
        pixels[pixel + 2] = Math.min(255, Math.floor(186 + 38 * wave));
      } else if (mode === "romantic") {
        pixels[pixel] = Math.max(0, Math.floor(15 + 35 * Math.sin(nx * 6) + 25 * ny));
        pixels[pixel + 1] = Math.max(0, Math.floor(35 + 45 * Math.sin(ny * 4)));
        pixels[pixel + 2] = Math.min(255, Math.floor(85 + 60 * nx - 30 * ny + 35 * Math.sin(nx * 3 + ny * 4)));
      } else {
        pixels[pixel] = Math.min(255, Math.floor(125 + 65 * (1 - nx) + 25 * wave));
        pixels[pixel + 1] = Math.floor(115 + 55 * ny + 25 * (1 - wave));
        pixels[pixel + 2] = Math.min(255, Math.floor(175 + 45 * wave));
      }
      pixels[pixel + 3] = mode === "romantic" ? 245 : 235;
    }
  }

  fillContext.putImageData(imageData, 0, 0);
  return fillCanvas;
}

function createStars() {
  const random = makeRandom(701);
  return Array.from({ length: configuration.stars }, () => ({
    x: random() * WIDTH,
    y: random() * configuration.starArea,
    radius: 0.8 + random() * 1.2,
    phase: random() * Math.PI * 2,
    speed: 1.5 + random() * 2.7
  }));
}

function drawStars(elapsed) {
  for (const star of stars) {
    const moon = document.body.dataset.animation === "moon";
    const twinkle = moon
      ? 0.55 + 0.45 * Math.sin(elapsed * star.speed + star.phase)
      : 0.45 + 0.55 * Math.sin(elapsed * star.speed + star.phase);
    const value = (moon ? 215 : 225) * twinkle;
    ctx.fillStyle = `rgb(${Math.floor(value)}, ${Math.floor(value * 0.96)}, ${Math.min(255, Math.floor(value * 1.08))})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, Math.max(1, Math.round(star.radius)), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGlow(elapsed, radius, color, pulseRate, baseScale, pulseAmount) {
  const pulse = baseScale + pulseAmount * Math.sin(elapsed * pulseRate);
  const glowRadius = radius * pulse;
  const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, glowRadius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(centerX, centerY, glowRadius, 0, Math.PI * 2);
  ctx.fill();
}

function drawContour(points, closePath, color, lineWidth) {
  if (points.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    ctx.lineTo(points[index][0], points[index][1]);
  }
  if (closePath) ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawParticles(elapsed) {
  const random = makeRandom(311);
  const frame = elapsed * 60;
  const count = Math.floor(elapsed * 9);
  const first = Math.max(0, count - 50);
  ctx.globalCompositeOperation = "lighter";

  for (let index = first; index < count; index += 1) {
    random();
    const spawn = index / 9;
    const age = elapsed - spawn;
    random();
    const life = 2.5 + random() * 4.2;
    if (age < 0 || age > life) continue;

    const startX = random() * WIDTH;
    const startY = random() * HEIGHT;
    const velocityX = (random() - 0.5) * 0.6;
    const velocityY = 0.1 + random() * 0.7;
    const radius = 0.5 + random() * 1.5;
    const x = startX + velocityX * age * 60;
    const y = startY + velocityY * age * 60;
    if (y > HEIGHT) continue;
    const alpha = age < life - 1
      ? Math.min(150, age * 120) / 255
      : Math.max(0, (life - age) * 90) / 255;
    ctx.fillStyle = `rgba(230, 240, 250, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
}

function drawText(line, length, y) {
  if (!line) return;
  ctx.fillStyle = configuration.text;
  ctx.textAlign = "center";
  ctx.font = "italic bold 32px Georgia, 'Times New Roman', serif";
  ctx.fillText(line.slice(0, length), centerX, y, WIDTH - 48);
}

function drawHeart(elapsed) {
  drawStars(elapsed);
  const pulse = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(elapsed * 2.6);
  drawGlow(elapsed, 190, "rgba(175, 115, 210, 0.25)", 2.6, pulse, 0);

  if (elapsed < 5.5 && contourPoints.length > 1) {
    const progress = Math.min(1, elapsed / 5.3);
    const count = Math.max(2, Math.floor(contourPoints.length * progress));
    drawContour(contourPoints.slice(0, count), false, configuration.outline, 2);
  }
  if (elapsed >= 5.5) {
    const progress = Math.min(1, (elapsed - 5.5) / 3.4);
    const revealY = Math.floor(HEIGHT * (1 - progress));
    if (revealY < HEIGHT) {
      ctx.drawImage(gradientCanvas, 0, revealY, WIDTH, HEIGHT - revealY, 0, revealY, WIDTH, HEIGHT - revealY);
    }
    drawContour(contourPoints, true, configuration.outline, 1);
  }
  if (elapsed >= 9.5) {
    const textElapsed = elapsed - 9.5;
    drawText(configuration.line1, reducedMotion ? configuration.line1.length : Math.floor(textElapsed * 17), 82);
    if (textElapsed > 1.35) {
      drawText(configuration.line2, reducedMotion ? configuration.line2.length : Math.floor((textElapsed - 1.35) * 17), 126);
    }
  }
}

function drawMoon(elapsed) {
  drawStars(elapsed);
  if (contourPoints.length > 1) {
    const reveal = reducedMotion ? 1 : Math.min(1, elapsed / 6.5);
    const activeCount = Math.max(2, Math.floor(contourPoints.length * reveal));
    const drawnPoints = [];
    for (let index = 0; index < activeCount; index += 1) {
      const [targetX, targetY] = contourPoints[index];
      const [offsetX, offsetY] = contourOffsets[index];
      const localTime = Math.min(1, Math.max(0, (reveal * contourPoints.length - index) / 450));
      const ease = 1 - (1 - localTime) ** 3;
      drawnPoints.push([
        targetX + offsetX * (1 - ease),
        targetY + offsetY * (1 - ease)
      ]);
    }
    const step = Math.max(1, Math.floor(drawnPoints.length / 900));
    ctx.fillStyle = configuration.outline;
    ctx.beginPath();
    for (let index = 0; index < drawnPoints.length; index += step) {
      ctx.moveTo(drawnPoints[index][0] + 1, drawnPoints[index][1]);
      ctx.arc(drawnPoints[index][0], drawnPoints[index][1], 1, 0, Math.PI * 2);
    }
    ctx.fill();
    drawContour(drawnPoints, false, configuration.outline, 2);
  }
  if (elapsed >= 7) {
    const length = reducedMotion
      ? configuration.line1.length
      : Math.floor((elapsed - 7) * 14);
    drawText(configuration.line1, length, 78);
  }
}

function drawRomantic(elapsed) {
  drawParticles(elapsed);
  if (elapsed < 6 && contourPoints.length > 1) {
    const progress = Math.min(1, elapsed / 5.8);
    const count = Math.max(2, Math.floor(contourPoints.length * progress));
    drawContour(contourPoints.slice(0, count), false, configuration.outline, 2);
  }
  if (elapsed >= 6) {
    ctx.drawImage(gradientCanvas, 0, 0);
    drawContour(contourPoints, true, configuration.outline, 1);
  }
  if (elapsed >= 12) {
    const textElapsed = elapsed - 12;
    drawText(configuration.line1, reducedMotion ? configuration.line1.length : Math.floor(textElapsed * 18), 85);
    if (textElapsed > 2) {
      drawText(configuration.line2, reducedMotion ? configuration.line2.length : Math.floor((textElapsed - 2) * 18), 135);
    }
  }
}

function drawRose(elapsed) {
  if (elapsed < 1.2) {
    drawGlow(elapsed, 130, "rgba(150, 110, 175, 0.28)", 8, 0.85, 0.15);
    ctx.strokeStyle = configuration.outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(centerX, centerY - 40, 8, elapsed * 6, elapsed * 6 + 2.2);
    ctx.stroke();
  }
  if (elapsed >= 1.2 && elapsed < 6 && contourPoints.length > 1) {
    const progress = Math.min(1, (elapsed - 1.2) / 4.8);
    const count = Math.max(2, Math.floor(contourPoints.length * progress));
    drawContour(contourPoints.slice(0, count), false, configuration.outline, 2);
  }
  if (elapsed >= 6) {
    const progress = Math.min(1, (elapsed - 6) / 3.5);
    const revealY = Math.floor(HEIGHT * (1 - progress));
    if (revealY < HEIGHT) {
      ctx.drawImage(gradientCanvas, 0, revealY, WIDTH, HEIGHT - revealY, 0, revealY, WIDTH, HEIGHT - revealY);
    }
    drawContour(contourPoints, true, configuration.outline, 1);
  }
  if (elapsed >= 11.5) {
    const textElapsed = elapsed - 11.5;
    drawText(configuration.line1, reducedMotion ? configuration.line1.length : Math.floor(textElapsed * 16), 145);
    if (textElapsed > 1.2) {
      drawText(configuration.line2, reducedMotion ? configuration.line2.length : Math.floor((textElapsed - 1.2) * 16), 188);
    }
  }
}

function drawFrame(timestamp) {
  const elapsed = reducedMotion ? 15 : (timestamp - startTime) / 1000;
  ctx.fillStyle = configuration.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const mode = document.body.dataset.animation;

  if (mode === "heart") drawHeart(elapsed);
  else if (mode === "moon") drawMoon(elapsed);
  else if (mode === "romantic") drawRomantic(elapsed);
  else drawRose(elapsed);

  if (!reducedMotion) requestAnimationFrame(drawFrame);
}

const artwork = new Image();
artwork.onload = () => {
  try {
    mask = createMask(artwork);
    contourPoints = createContourPoints(mask);
    gradientCanvas = createGradientFill();
    stars = createStars();
    if (contourPoints.length === 0) throw new Error("No artwork outline was found.");
    startButton.disabled = false;
    startButton.textContent = "Start";
  } catch (error) {
    startButton.textContent = "Unable to load";
    audioError.hidden = false;
    audioError.textContent = "The animation artwork couldn't be prepared. Please reload the page.";
    console.error(error);
  }
};
artwork.onerror = () => {
  startButton.textContent = "Unable to load";
  audioError.hidden = false;
  audioError.textContent = "The animation artwork couldn't be loaded. Please reload the page.";
};
artwork.src = configuration.image;

startButton.addEventListener("click", () => {
  audioError.hidden = true;
  startScreen.hidden = true;
  startTime = performance.now();

  if (song) {
    song.currentTime = 0;
    song.play().catch((error) => {
      audioError.hidden = false;
      audioError.textContent = "Audio couldn't start. Please check the sound and tap Start again.";
      startScreen.hidden = false;
      startButton.textContent = "Start";
      console.error(error);
    });
  }

  requestAnimationFrame(drawFrame);
});
