const canvas = document.querySelector(".world");
const context = canvas.getContext("2d");
const introScreen = document.querySelector(".intro-screen");
const gameScreen = document.querySelector(".game-screen");
const panelScreens = [...document.querySelectorAll(".panel-screen")];
const levelOptions = [...document.querySelectorAll(".level-option")];
const filterHud = document.querySelector(".filter-hud");
const filterValue = document.querySelector(".filter-value");
const filterFill = document.querySelector(".filter-fill");
const filterTrack = document.querySelector(".filter-track");
const filterStatus = document.querySelector(".filter-status");
const selectedLevelName = document.querySelector(".selected-level-name");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const levels = {
  outskirts: {
    name: "The Outskirts",
    hazard: { x: 0.78, y: 0.84, radiusX: 0.105, radiusY: 0.055 },
    filterDrain: 7,
  },
  waterworks: {
    name: "Old Waterworks",
    hazard: { x: 0.62, y: 0.82, radiusX: 0.12, radiusY: 0.065 },
    filterDrain: 11,
  },
  "dead-city": {
    name: "Dead City",
    hazard: { x: 0.84, y: 0.78, radiusX: 0.13, radiusY: 0.07 },
    filterDrain: 15,
  },
};

const state = {
  mode: "menu",
  selectedLevel: "outskirts",
  width: 0,
  height: 0,
  pixelRatio: 1,
  time: 0,
  lastFrame: 0,
  player: { x: 0.46, y: 0.79 },
  filterCapacity: 100,
  inToxicArea: false,
  keys: new Set(),
  particles: [],
};

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  state.width = bounds.width;
  state.height = bounds.height;
  state.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(state.width * state.pixelRatio);
  canvas.height = Math.round(state.height * state.pixelRatio);
  context.setTransform(state.pixelRatio, 0, 0, state.pixelRatio, 0, 0);
  state.particles = Array.from({ length: Math.round(state.width / 16) }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: 0.5 + Math.random() * 1.5,
    speed: 0.3 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
  }));
}

function drawBuilding(x, baseY, width, height, color, windows = false) {
  context.fillStyle = color;
  context.fillRect(x, baseY - height, width, height);
  context.fillRect(x + width * 0.16, baseY - height - height * 0.13, width * 0.1, height * 0.13);
  if (!windows) return;

  context.fillStyle = "rgba(171, 194, 139, 0.22)";
  const rows = Math.floor(height / 21);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < 3; column += 1) {
      if ((row + column) % 3 !== 1) {
        context.fillRect(x + 9 + column * 13, baseY - height + 12 + row * 21, 4, 6);
      }
    }
  }
}

function drawBackground(time) {
  const { width, height } = state;
  const horizon = height * 0.61;
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#10241d");
  sky.addColorStop(0.42, "#24382a");
  sky.addColorStop(0.72, "#31452d");
  sky.addColorStop(1, "#101c17");
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  const haze = context.createRadialGradient(width * 0.71, height * 0.37, 5, width * 0.71, height * 0.37, width * 0.45);
  haze.addColorStop(0, "rgba(185, 202, 119, 0.23)");
  haze.addColorStop(0.35, "rgba(128, 163, 91, 0.1)");
  haze.addColorStop(1, "rgba(128, 163, 91, 0)");
  context.fillStyle = haze;
  context.fillRect(0, 0, width, height);

  context.beginPath();
  context.arc(width * 0.73, height * 0.32, Math.min(width, height) * 0.075, 0, Math.PI * 2);
  context.fillStyle = "rgba(206, 214, 151, 0.12)";
  context.fill();
  context.beginPath();
  context.arc(width * 0.73, height * 0.32, Math.min(width, height) * 0.057, 0, Math.PI * 2);
  context.fillStyle = "rgba(210, 218, 164, 0.36)";
  context.fill();

  context.fillStyle = "#1a2a21";
  context.beginPath();
  context.moveTo(0, horizon + 16);
  context.lineTo(width * 0.14, horizon - 40);
  context.lineTo(width * 0.27, horizon + 7);
  context.lineTo(width * 0.41, horizon - 51);
  context.lineTo(width * 0.57, horizon + 8);
  context.lineTo(width * 0.72, horizon - 42);
  context.lineTo(width * 0.86, horizon + 7);
  context.lineTo(width, horizon - 28);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  drawBuilding(width * 0.12, horizon + 28, width * 0.09, height * 0.18, "#202e23", true);
  drawBuilding(width * 0.22, horizon + 18, width * 0.055, height * 0.13, "#1c2a21", true);
  drawBuilding(width * 0.78, horizon + 15, width * 0.08, height * 0.2, "#1a2a20", true);
  drawBuilding(width * 0.87, horizon + 31, width * 0.055, height * 0.14, "#202e23", false);

  const towerX = width * 0.66;
  context.strokeStyle = "rgba(22, 38, 28, 0.9)";
  context.lineWidth = Math.max(3, width * 0.004);
  context.beginPath();
  context.moveTo(towerX, horizon + 17);
  context.lineTo(towerX, horizon - height * 0.3);
  context.lineTo(towerX + width * 0.1, horizon - height * 0.3);
  context.lineTo(towerX + width * 0.1, horizon + 10);
  context.moveTo(towerX - width * 0.025, horizon - height * 0.21);
  context.lineTo(towerX + width * 0.125, horizon - height * 0.21);
  context.moveTo(towerX - width * 0.012, horizon - height * 0.1);
  context.lineTo(towerX + width * 0.112, horizon - height * 0.1);
  context.stroke();
  context.fillStyle = "#273528";
  context.fillRect(towerX - width * 0.025, horizon - height * 0.31, width * 0.15, height * 0.025);

  context.fillStyle = "#17231c";
  context.fillRect(0, horizon + 22, width, height - horizon);

  const pool = context.createLinearGradient(0, horizon + 25, 0, height);
  pool.addColorStop(0, "rgba(130, 174, 76, 0.38)");
  pool.addColorStop(0.3, "rgba(93, 133, 57, 0.29)");
  pool.addColorStop(1, "rgba(24, 48, 34, 0.09)");
  context.fillStyle = pool;
  context.beginPath();
  context.moveTo(width * 0.28, horizon + 20);
  context.quadraticCurveTo(width * 0.55, horizon - 7, width * 0.73, horizon + 23);
  context.lineTo(width * 0.92, height);
  context.lineTo(width * 0.17, height);
  context.closePath();
  context.fill();

  context.save();
  context.globalAlpha = 0.2;
  context.strokeStyle = "#c4e77b";
  context.lineWidth = 1;
  for (let line = 0; line < 8; line += 1) {
    const y = horizon + 46 + line * line * 3 + Math.sin(time * 0.0007 + line) * 4;
    context.beginPath();
    context.moveTo(width * (0.28 - line * 0.025), y);
    context.quadraticCurveTo(width * 0.53, y - 5, width * (0.73 + line * 0.025), y + 2);
    context.stroke();
  }
  context.restore();

  context.fillStyle = "#111b16";
  context.beginPath();
  context.moveTo(0, height * 0.79);
  context.lineTo(width * 0.22, height * 0.74);
  context.lineTo(width * 0.43, height * 0.81);
  context.lineTo(width * 0.58, height * 0.75);
  context.lineTo(width * 0.82, height * 0.82);
  context.lineTo(width, height * 0.76);
  context.lineTo(width, height);
  context.lineTo(0, height);
  context.closePath();
  context.fill();

  context.strokeStyle = "rgba(196, 240, 107, 0.26)";
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(width * 0.13, height * 0.88);
  context.lineTo(width * 0.47, height * 0.85);
  context.moveTo(width * 0.65, height * 0.92);
  context.lineTo(width * 0.93, height * 0.89);
  context.stroke();

  const { hazard } = levels[state.selectedLevel];
  const hazardX = hazard.x * width;
  const hazardY = hazard.y * height;
  const hazardWidth = hazard.radiusX * width;
  const hazardHeight = hazard.radiusY * height;
  context.save();
  context.translate(hazardX, hazardY);
  context.scale(hazardWidth, hazardHeight);
  const toxicGlow = context.createRadialGradient(0, 0, 0.08, 0, 0, 1);
  toxicGlow.addColorStop(0, "rgba(196, 240, 107, 0.7)");
  toxicGlow.addColorStop(0.58, "rgba(145, 197, 75, 0.52)");
  toxicGlow.addColorStop(1, "rgba(145, 197, 75, 0)");
  context.fillStyle = toxicGlow;
  context.beginPath();
  context.ellipse(0, 0, 1, 1, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = "rgba(196, 240, 107, 0.62)";
  context.lineWidth = 1 / Math.max(hazardWidth, hazardHeight);
  context.stroke();
  context.restore();
}

function drawParticles(time, delta) {
  context.save();
  for (const particle of state.particles) {
    if (!reducedMotion.matches) {
      particle.y -= particle.speed * delta * 0.000018;
      particle.x += Math.sin(time * 0.0003 + particle.phase) * delta * 0.000004;
    }
    if (particle.y < 0) particle.y = 1;
    if (particle.x < 0) particle.x = 1;
    if (particle.x > 1) particle.x = 0;
    context.globalAlpha = 0.18 + (Math.sin(time * 0.001 + particle.phase) + 1) * 0.2;
    context.fillStyle = "#d1ed91";
    context.beginPath();
    context.arc(particle.x * state.width, particle.y * state.height, particle.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawPlayer() {
  if (state.mode !== "playing") return;
  const x = state.player.x * state.width;
  const y = state.player.y * state.height;
  context.save();
  context.translate(x, y);

  context.fillStyle = "rgba(2, 8, 6, 0.43)";
  context.beginPath();
  context.ellipse(0, 2, 15, 4, 0, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#b5d965";
  context.fillRect(-8, -24, 16, 20);
  context.fillStyle = "#dce7c4";
  context.beginPath();
  context.arc(0, -29, 8, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = "#738f53";
  context.fillRect(-7, -31, 14, 5);
  context.fillStyle = "#17251a";
  context.fillRect(-5, -30, 10, 2);
  context.fillStyle = "#d9e7cb";
  context.fillRect(-7, -5, 5, 6);
  context.fillRect(2, -5, 5, 6);
  context.restore();
}

function updatePlayer(delta) {
  if (state.mode !== "playing" || state.keys.size === 0) return;
  const speed = delta * 0.00016;
  if (state.keys.has("arrowleft") || state.keys.has("a")) state.player.x -= speed;
  if (state.keys.has("arrowright") || state.keys.has("d")) state.player.x += speed;
  if (state.keys.has("arrowup") || state.keys.has("w")) state.player.y -= speed;
  if (state.keys.has("arrowdown") || state.keys.has("s")) state.player.y += speed;
  state.player.x = Math.max(0.05, Math.min(0.95, state.player.x));
  state.player.y = Math.max(0.62, Math.min(0.88, state.player.y));
}

function updateFilter(delta) {
  if (state.mode !== "playing") return;
  const { hazard, filterDrain } = levels[state.selectedLevel];
  const distanceX = (state.player.x - hazard.x) / hazard.radiusX;
  const distanceY = (state.player.y - hazard.y) / hazard.radiusY;
  state.inToxicArea = distanceX * distanceX + distanceY * distanceY <= 1;
  if (state.inToxicArea) {
    state.filterCapacity = Math.max(0, state.filterCapacity - filterDrain * delta / 1000);
  }

  const capacity = Math.round(state.filterCapacity);
  filterValue.textContent = `${capacity}%`;
  filterFill.style.width = `${capacity}%`;
  filterTrack.setAttribute("aria-valuenow", String(capacity));
  filterHud.classList.toggle("is-low", capacity <= 25);
  filterStatus.textContent = capacity === 0
    ? "FILTER EMPTY — LEAVE THE AREA"
    : state.inToxicArea
      ? "TOXIC AREA — FILTER DRAINING"
      : "STAY CLEAR OF GREEN POOLS";
}

function showScreen(screen) {
  state.mode = screen;
  introScreen.hidden = screen !== "menu";
  gameScreen.hidden = screen !== "playing";
  for (const panel of panelScreens) {
    panel.hidden = panel.dataset.screen !== screen;
  }
  if (screen !== "playing") state.keys.clear();
}

function startGame() {
  state.player = { x: 0.46, y: 0.79 };
  state.filterCapacity = 100;
  state.inToxicArea = false;
  document.querySelector(".hud-objective").textContent = levels[state.selectedLevel].name;
  showScreen("playing");
  updateFilter(0);
}

function selectLevel(levelId) {
  if (!levels[levelId]) return;
  state.selectedLevel = levelId;
  const selectedOption = levelOptions.find((option) => option.dataset.level === levelId);
  for (const option of levelOptions) {
    const isSelected = option === selectedOption;
    option.classList.toggle("is-selected", isSelected);
    option.setAttribute("aria-pressed", String(isSelected));
  }
  selectedLevelName.textContent = levels[levelId].name;
}

function handleAction(action) {
  if (action === "play" || action === "play-level") {
    startGame();
  } else if (action === "levels" || action === "instructions") {
    showScreen(action);
  } else if (action === "menu") {
    showScreen("menu");
  }
}

function render(timestamp) {
  const delta = Math.min(timestamp - state.lastFrame, 50);
  state.lastFrame = timestamp;
  state.time = timestamp;
  updatePlayer(delta);
  updateFilter(delta);
  drawBackground(timestamp);
  drawParticles(timestamp, delta);
  drawPlayer();
  window.requestAnimationFrame(render);
}

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => handleAction(button.dataset.action));
});
levelOptions.forEach((option) => {
  option.addEventListener("click", () => selectLevel(option.dataset.level));
});
document.querySelector(".wordmark").addEventListener("click", (event) => {
  event.preventDefault();
  showScreen("menu");
});
window.addEventListener("resize", resizeCanvas);
window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "escape" && state.mode !== "menu") {
    showScreen("menu");
    return;
  }
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
  }
  state.keys.add(key);
});
window.addEventListener("keyup", (event) => state.keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => state.keys.clear());

resizeCanvas();
window.requestAnimationFrame(render);
