const WIDTH = 800;
const HEIGHT = 800;
const canvas = document.querySelector("#animationCanvas");
const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
canvas.width = Math.round(WIDTH * pixelRatio);
canvas.height = Math.round(HEIGHT * pixelRatio);
const ctx = canvas.getContext("2d");
ctx.scale(pixelRatio, pixelRatio);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sceneName = new URLSearchParams(window.location.search).get("scene") || "aurora";
const scenes = {
  aurora: {
    title: "Aurora Dreams",
    caption: "You make my world glow, Aira.",
    background: "#071423"
  },
  ocean: {
    title: "Moonlit Ocean",
    caption: "Same moon, a thousand miles apart.",
    background: "#08142b"
  },
  fireflies: {
    title: "Firefly Garden",
    caption: "A little light always finds its way to you.",
    background: "#0b1020"
  },
  heart: {
    title: "A Heart in the Stars",
    caption: "Always finding its way to you, Aira.",
    background: "#080817"
  },
  rose: {
    title: "A Galaxy Rose",
    caption: "A whole universe of petals, just for you.",
    background: "#100b20"
  },
  shooting: {
    title: "Wish Upon a Star",
    caption: "I wished for a friend like you.",
    background: "#080b1b"
  },
  butterfly: {
    title: "Butterfly of Light",
    caption: "Some people make life feel lighter.",
    background: "#0e0a20"
  },
  lotus: {
    title: "Starlit Lotus",
    caption: "Keep blooming wherever life takes you.",
    background: "#091322"
  },
  constellation: {
    title: "Written in the Stars",
    caption: "Aira, your name belongs in the stars.",
    background: "#080817"
  },
  planet: {
    title: "Our Little Universe",
    caption: "No distance can change your orbit.",
    background: "#090e20"
  }
};

const scene = scenes[sceneName] || scenes.aurora;
const description = document.querySelector("#animationDescription");
const centerX = WIDTH / 2;
const centerY = HEIGHT / 2;
const random = makeRandom(9341);
const stars = Array.from({ length: 190 }, () => ({
  x: random() * WIDTH,
  y: random() * HEIGHT,
  radius: 0.7 + random() * 1.7,
  phase: random() * Math.PI * 2,
  speed: 0.5 + random() * 2
}));
const fireflies = Array.from({ length: 36 }, () => ({
  x: 90 + random() * 620,
  y: 300 + random() * 370,
  phase: random() * Math.PI * 2,
  speed: 0.4 + random() * 1.1
}));
const constellations = [
  [[78, 176], [150, 126], [222, 169], [289, 106], [344, 160]],
  [[474, 142], [545, 190], [622, 126], [703, 170]],
  [[118, 652], [180, 600], [246, 663], [308, 615]],
  [[515, 662], [585, 610], [649, 669], [723, 626]]
];
let startTime = performance.now();
let nameStars = [];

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

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, scene.background);
  gradient.addColorStop(1, "#070711");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawStars(time, amount = 1) {
  for (const star of stars) {
    const alpha = amount * (0.32 + 0.55 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase)));
    ctx.fillStyle = `rgba(224, 229, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGlow(x, y, radius, color, alpha = 1) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawCaption(time) {
  const alpha = reducedMotion ? 1 : Math.max(0, Math.min(1, (time - 2) / 2));
  ctx.globalAlpha = alpha;
  ctx.textAlign = "center";
  ctx.font = "italic 29px Georgia, 'Times New Roman', serif";
  ctx.fillStyle = "#f4efff";
  ctx.fillText(scene.caption, centerX, 744, WIDTH - 48);
  ctx.globalAlpha = 1;
}

function drawAurora(time) {
  drawStars(time, 0.8);
  for (let layer = 0; layer < 4; layer += 1) {
    const baseY = 250 + layer * 66;
    const gradient = ctx.createLinearGradient(0, baseY - 100, 0, baseY + 230);
    const colors = ["#4cf0c8", "#65a9ff", "#ca78ff", "#61e8d0"];
    gradient.addColorStop(0, `${colors[layer]}00`);
    gradient.addColorStop(0.45, `${colors[layer]}77`);
    gradient.addColorStop(1, `${colors[layer]}00`);
    ctx.beginPath();
    for (let x = 0; x <= WIDTH; x += 8) {
      const wave = Math.sin(x * 0.009 + time * 0.55 + layer) * 56 +
        Math.sin(x * 0.017 - time * 0.3 + layer * 0.7) * 22;
      const y = baseY + wave;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
  }

  ctx.fillStyle = "#10162a";
  ctx.beginPath();
  ctx.moveTo(0, 625);
  ctx.lineTo(145, 495);
  ctx.lineTo(270, 610);
  ctx.lineTo(420, 470);
  ctx.lineTo(590, 625);
  ctx.lineTo(710, 520);
  ctx.lineTo(800, 600);
  ctx.lineTo(800, HEIGHT);
  ctx.lineTo(0, HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawOcean(time) {
  drawStars(time, 0.7);
  drawGlow(centerX, 225, 160, "rgba(250, 203, 255, 0.16)");
  ctx.fillStyle = "#fff1d8";
  ctx.beginPath();
  ctx.arc(centerX, 225, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = scene.background;
  ctx.beginPath();
  ctx.arc(centerX + 27, 207, 54, 0, Math.PI * 2);
  ctx.fill();

  const horizon = 360;
  const sea = ctx.createLinearGradient(0, horizon, 0, HEIGHT);
  sea.addColorStop(0, "#163454");
  sea.addColorStop(1, "#080d1a");
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizon, WIDTH, HEIGHT - horizon);

  for (let row = 0; row < 23; row += 1) {
    const y = horizon + 16 + row * 17;
    const width = 25 + row * 10;
    const x = centerX + Math.sin(time * 0.8 + row) * 20;
    ctx.beginPath();
    ctx.moveTo(x - width, y);
    ctx.quadraticCurveTo(x, y + Math.sin(time * 1.3 + row) * 5, x + width, y);
    ctx.strokeStyle = `rgba(177, 202, 255, ${0.08 + 0.22 * (1 - row / 23)})`;
    ctx.lineWidth = 1 + (row % 3) * 0.5;
    ctx.stroke();
  }
}

function drawFlower(x, ground, scale, time, hue) {
  const top = ground - 190 * scale;
  ctx.strokeStyle = "rgba(118, 202, 170, 0.72)";
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(x, ground);
  ctx.bezierCurveTo(x - 9 * scale, ground - 60 * scale, x + 12 * scale, top + 55 * scale, x, top);
  ctx.stroke();

  ctx.fillStyle = "rgba(97, 171, 146, 0.72)";
  for (const direction of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(x + direction * 20 * scale, ground - 74 * scale, 25 * scale, 9 * scale, direction * -0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawGlow(x, top, 65 * scale, `hsla(${hue}, 95%, 67%, 0.28)`);
  const bob = Math.sin(time * 1.3 + x) * 3 * scale;
  for (let petal = 0; petal < 7; petal += 1) {
    const angle = petal * Math.PI * 2 / 7 + time * 0.08;
    ctx.beginPath();
    ctx.ellipse(
      x + Math.cos(angle) * 15 * scale,
      top + bob + Math.sin(angle) * 15 * scale,
      13 * scale,
      8 * scale,
      angle,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = `hsla(${hue + petal * 3}, 90%, 72%, 0.86)`;
    ctx.fill();
  }
  ctx.fillStyle = "#fff0a8";
  ctx.beginPath();
  ctx.arc(x, top + bob, 8 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawFireflies(time) {
  drawStars(time, 0.24);
  ctx.fillStyle = "#0e191c";
  ctx.fillRect(0, 680, WIDTH, 120);
  const flowers = [
    [170, 690, 0.7, 298],
    [300, 710, 0.9, 48],
    [445, 700, 0.78, 192],
    [600, 720, 1, 264]
  ];
  for (const [x, ground, scale, hue] of flowers) drawFlower(x, ground, scale, time, hue);

  for (let index = 0; index < fireflies.length; index += 1) {
    const fly = fireflies[index];
    const x = fly.x + Math.sin(time * fly.speed + fly.phase) * 30;
    const y = fly.y + Math.cos(time * fly.speed * 0.8 + fly.phase) * 22;
    drawGlow(x, y, 22, "rgba(255, 228, 125, 0.42)", 0.55 + 0.45 * Math.sin(time * 2 + fly.phase));
    ctx.fillStyle = "#fff3ad";
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function heartPoint(angle) {
  const x = 16 * Math.sin(angle) ** 3;
  const y = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) -
    2 * Math.cos(3 * angle) - Math.cos(4 * angle);
  return [centerX + x * 12, centerY - 5 + y * 12];
}

function drawStarHeart(time) {
  drawStars(time, 0.55);
  drawGlow(centerX, centerY + 20, 250, "rgba(226, 89, 190, 0.12)");
  const pulse = reducedMotion ? 1 : 1 + Math.sin(time * 2) * 0.025;
  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(pulse, pulse);
  ctx.translate(-centerX, -centerY);
  ctx.beginPath();
  for (let index = 0; index <= 300; index += 1) {
    const [x, y] = heartPoint(index / 300 * Math.PI * 2);
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(255, 190, 243, 0.88)";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "#ff69d3";
  ctx.shadowBlur = 18;
  ctx.stroke();
  ctx.restore();
  ctx.shadowBlur = 0;

  for (let index = 0; index < 12; index += 1) {
    const angle = time * 0.55 + index * Math.PI / 6;
    const x = centerX + Math.cos(angle) * 250;
    const y = centerY + Math.sin(angle) * 230;
    drawGlow(x, y, 23, "rgba(226, 153, 255, 0.58)");
    ctx.fillStyle = "#fff2ff";
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGalaxyRose(time) {
  drawStars(time, 0.52);
  const growth = reducedMotion ? 1 : easeOut(Math.min(1, time / 3));
  drawGlow(centerX, centerY, 260, "rgba(174, 89, 245, 0.22)");

  for (let layer = 0; layer < 3; layer += 1) {
    const petals = 8 + layer * 4;
    const length = (165 - layer * 34) * growth;
    const width = 46 - layer * 6;
    for (let index = 0; index < petals; index += 1) {
      const angle = index * Math.PI * 2 / petals + layer * 0.22 + time * 0.025;
      ctx.save();
      ctx.translate(centerX, centerY + 18);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-width, -length * 0.34, -width * 0.72, -length * 0.88, 0, -length);
      ctx.bezierCurveTo(width * 0.72, -length * 0.88, width, -length * 0.34, 0, 0);
      const petal = ctx.createLinearGradient(0, 0, 0, -length);
      petal.addColorStop(0, "#f5b5f2");
      petal.addColorStop(0.46, layer === 1 ? "#ae83ff" : "#df7feb");
      petal.addColorStop(1, "#5ed7dc");
      ctx.fillStyle = petal;
      ctx.globalAlpha = 0.66 + layer * 0.1;
      ctx.shadowColor = "#d576ff";
      ctx.shadowBlur = 13;
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#fff0bd";
  ctx.beginPath();
  ctx.arc(centerX, centerY + 18, 19, 0, Math.PI * 2);
  ctx.fill();
  drawGlow(centerX, centerY + 18, 55, "rgba(255, 195, 249, 0.72)");
}

function drawShootingStars(time) {
  drawStars(time, 0.75);
  for (let index = 0; index < 4; index += 1) {
    const phase = (time * 0.35 + index * 1.73) % 4;
    if (phase > 1.05) continue;
    const progress = phase / 1.05;
    const x = ((index * 217 + 70) % 560) + progress * 250;
    const y = 110 + index * 118 + progress * 145;
    const tail = ctx.createLinearGradient(x - 100, y - 55, x, y);
    tail.addColorStop(0, "rgba(170, 185, 255, 0)");
    tail.addColorStop(1, "rgba(255, 255, 255, 0.95)");
    ctx.strokeStyle = tail;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 100, y - 55);
    ctx.lineTo(x, y);
    ctx.stroke();
    drawGlow(x, y, 20, "rgba(201, 218, 255, 0.72)");
  }
}

function drawButterfly(time) {
  drawStars(time, 0.45);
  const wingScale = reducedMotion ? 1 : 0.76 + 0.24 * Math.sin(time * 4);
  drawGlow(centerX, centerY, 220, "rgba(174, 113, 255, 0.17)");

  for (const direction of [-1, 1]) {
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(direction * wingScale, 1);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(35, -150, 218, -178, 184, -35);
    ctx.bezierCurveTo(168, 28, 83, 40, 20, 16);
    ctx.bezierCurveTo(100, 75, 110, 178, 25, 115);
    ctx.bezierCurveTo(2, 85, 0, 42, 0, -8);
    const wing = ctx.createLinearGradient(10, -140, 180, 80);
    wing.addColorStop(0, "rgba(121, 227, 255, 0.82)");
    wing.addColorStop(0.5, "rgba(196, 119, 255, 0.78)");
    wing.addColorStop(1, "rgba(255, 143, 204, 0.68)");
    ctx.fillStyle = wing;
    ctx.shadowColor = "#d897ff";
    ctx.shadowBlur = 24;
    ctx.fill();
    ctx.strokeStyle = "rgba(246, 226, 255, 0.9)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = "#f4d8ff";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - 22);
  ctx.lineTo(centerX, centerY + 90);
  ctx.stroke();
  ctx.fillStyle = "#fff3ff";
  for (let index = 0; index < 17; index += 1) {
    const angle = time * 0.6 + index * 2.4;
    const distance = 55 + (index % 5) * 35;
    ctx.beginPath();
    ctx.arc(centerX + Math.cos(angle) * distance, centerY + Math.sin(angle) * distance, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
}

function drawLotus(time) {
  drawStars(time, 0.42);
  drawGlow(centerX, centerY + 90, 230, "rgba(82, 215, 218, 0.17)");
  const opening = reducedMotion ? 1 : easeOut(Math.min(1, time / 4));
  const petalCount = 14;

  for (let layer = 0; layer < 3; layer += 1) {
    const length = (145 - layer * 31) * opening;
    const petalWidth = 39 - layer * 7;
    for (let index = 0; index < petalCount; index += 1) {
      const angle = index * Math.PI * 2 / petalCount + layer * 0.16;
      ctx.save();
      ctx.translate(centerX, centerY + 95);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-petalWidth, -length * 0.52, 0, -length);
      ctx.quadraticCurveTo(petalWidth, -length * 0.52, 0, 0);
      const fill = ctx.createLinearGradient(0, 0, 0, -length);
      fill.addColorStop(0, "#f8b6e9");
      fill.addColorStop(0.62, layer === 1 ? "#9e8dff" : "#f08ccf");
      fill.addColorStop(1, "#8ef2e1");
      ctx.fillStyle = fill;
      ctx.globalAlpha = 0.72;
      ctx.shadowColor = "#b68aff";
      ctx.shadowBlur = 15;
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffe7ad";
  ctx.beginPath();
  ctx.arc(centerX, centerY + 95, 14, 0, Math.PI * 2);
  ctx.fill();
  for (let ring = 0; ring < 3; ring += 1) {
    ctx.beginPath();
    ctx.ellipse(centerX, centerY + 180 + ring * 22, 75 + ring * 42, 8, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(141, 226, 255, ${0.42 - ring * 0.1})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function createNameStars() {
  const nameCanvas = document.createElement("canvas");
  nameCanvas.width = WIDTH;
  nameCanvas.height = HEIGHT;
  const nameContext = nameCanvas.getContext("2d", { willReadFrequently: true });
  nameContext.fillStyle = "#fff";
  nameContext.textAlign = "center";
  nameContext.textBaseline = "middle";
  nameContext.font = "bold 150px Georgia, 'Times New Roman', serif";
  nameContext.fillText("AIRA", centerX, centerY);
  const pixels = nameContext.getImageData(0, 0, WIDTH, HEIGHT).data;
  const points = [];
  for (let y = 270; y < 510; y += 3) {
    for (let x = 100; x < 700; x += 3) {
      if (pixels[(y * WIDTH + x) * 4 + 3] > 80) points.push([x, y]);
    }
  }
  const seeded = makeRandom(422);
  for (let index = points.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(seeded() * (index + 1));
    [points[index], points[swap]] = [points[swap], points[index]];
  }
  return points.slice(0, 460);
}

function drawConstellation(time) {
  drawStars(time, 0.48);
  ctx.lineWidth = 1.5;
  for (const constellation of constellations) {
    ctx.beginPath();
    ctx.moveTo(constellation[0][0], constellation[0][1]);
    for (let index = 1; index < constellation.length; index += 1) {
      ctx.lineTo(constellation[index][0], constellation[index][1]);
    }
    ctx.strokeStyle = "rgba(153, 193, 255, 0.52)";
    ctx.stroke();
    for (const [x, y] of constellation) {
      drawGlow(x, y, 15, "rgba(145, 184, 255, 0.5)");
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const reveal = reducedMotion ? 1 : easeOut(Math.min(1, time / 3));
  const count = Math.floor(nameStars.length * reveal);
  for (let index = 0; index < count; index += 1) {
    const [x, y] = nameStars[index];
    ctx.fillStyle = index % 8 === 0 ? "#fff2bd" : "#dceaff";
    ctx.fillRect(x, y, 2.5, 2.5);
  }
  drawGlow(centerX, centerY, 260, "rgba(93, 120, 255, 0.12)");
}

function drawPlanet(time) {
  drawStars(time, 0.55);
  const planetX = centerX;
  const planetY = centerY + 8;
  drawGlow(planetX, planetY, 250, "rgba(115, 113, 255, 0.22)");

  const planet = ctx.createRadialGradient(planetX - 72, planetY - 92, 12, planetX, planetY, 156);
  planet.addColorStop(0, "#ffe0f4");
  planet.addColorStop(0.3, "#e29cff");
  planet.addColorStop(0.68, "#7878ef");
  planet.addColorStop(1, "#202859");
  ctx.fillStyle = planet;
  ctx.beginPath();
  ctx.arc(planetX, planetY, 135, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(planetX, planetY);
  ctx.rotate(-0.2);
  ctx.beginPath();
  ctx.ellipse(0, 0, 244, 64, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = "rgba(220, 202, 255, 0.7)";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, 244, 64, 0, 0, Math.PI);
  ctx.strokeStyle = "rgba(147, 226, 255, 0.86)";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.restore();

  for (let index = 0; index < 3; index += 1) {
    const angle = time * (0.6 + index * 0.12) + index * 2.1;
    const x = planetX + Math.cos(angle) * (190 + index * 28);
    const y = planetY + Math.sin(angle) * (48 + index * 16);
    drawGlow(x, y, 28, "rgba(192, 230, 255, 0.72)");
    ctx.fillStyle = index === 1 ? "#ffe7bb" : "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, 4 + index, 0, Math.PI * 2);
    ctx.fill();
  }
}

const drawFunctions = {
  aurora: drawAurora,
  ocean: drawOcean,
  fireflies: drawFireflies,
  heart: drawStarHeart,
  rose: drawGalaxyRose,
  shooting: drawShootingStars,
  butterfly: drawButterfly,
  lotus: drawLotus,
  constellation: drawConstellation,
  planet: drawPlanet
};

if (!scenes[sceneName]) {
  const redirect = new URL(window.location.href);
  redirect.searchParams.set("scene", "aurora");
  window.location.replace(redirect.href);
} else {
  document.title = `${scene.title} for Aira`;
  canvas.setAttribute("aria-label", `${scene.title} animation for Aira`);
  description.textContent = `${scene.title}. ${scene.caption}`;
  if (sceneName === "constellation") nameStars = createNameStars();

  function drawFrame(timestamp) {
    const elapsed = reducedMotion ? 12 : (timestamp - startTime) / 1000;
    drawBackground();
    drawFunctions[sceneName](elapsed);
    drawCaption(elapsed);
    if (!reducedMotion) requestAnimationFrame(drawFrame);
  }

  requestAnimationFrame(drawFrame);
}
