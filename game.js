const canvas = document.querySelector(".world");
let context = canvas.getContext("2d");
const introScreen = document.querySelector(".intro-screen");
const gameScreen = document.querySelector(".game-screen");
const panelScreens = [...document.querySelectorAll(".panel-screen")];
const levelOptions = [...document.querySelectorAll(".level-option")];
const levelOrder = levelOptions.map((option) => option.dataset.level);
const progressStorageKey = "toxic-zone-progression-v1";
const filterHud = document.querySelector(".filter-hud");
const filterValue = document.querySelector(".filter-value");
const filterFill = document.querySelector(".filter-fill");
const filterTrack = document.querySelector(".filter-track");
const filterStatus = document.querySelector(".filter-status");
const healthHud = document.querySelector(".health-hud");
const healthValue = document.querySelector(".health-value");
const healthFill = document.querySelector(".health-fill");
const healthTrack = document.querySelector(".health-track");
const healthStatus = document.querySelector(".health-status");
const stationPrompt = document.querySelector(".station-prompt");
const scoreValue = document.querySelector(".score-value");
const timerValue = document.querySelector(".timer-value");
const timerHud = document.querySelector(".timer-hud");
const timerNote = document.querySelector(".timer-note");
const selectedLevelName = document.querySelector(".selected-level-name");
const hudInstruction = document.querySelector(".hud-instruction");
const completionCard = document.querySelector(".completion-card");
const gameOverCard = document.querySelector(".game-over-card");
const pauseCard = document.querySelector(".pause-card");
const completionEyebrow = document.querySelector(".completion-card .eyebrow");
const completionTitle = document.querySelector(".completion-title");
const completionCopy = document.querySelector(".completion-copy");
const completionFilter = document.querySelector(".completion-filter");
const levelScoreEarned = document.querySelector(".level-score-earned");
const scoreBreakdown = document.querySelector(".score-breakdown");
const nextLevelButton = document.querySelector(".next-level-button");
const nextLevelLabel = document.querySelector(".next-level-label");
const progressSummary = document.querySelector(".progress-summary");
const motionKey = document.querySelector(".motion-key");
const motionHint = document.querySelector(".motion-hint");
const stormStatus = document.querySelector(".storm-status");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const arena = {
  left: 0.055,
  right: 0.945,
  top: 0.27,
  bottom: 0.91,
  wallThickness: 14,
};
const playerRadius = 9;
const playerSpeed = 235;
const playerAcceleration = 1500;
const playerFriction = 1900;
const levelTimeLimit = 90;
const stationInteractionRadius = 36;
const healthDrainRate = 14;
const scoreRewards = {
  exit: 250,
  levelComplete: 500,
  filterPoint: 5,
  timePoint: 2,
};
let arenaCache = null;

const levels = {
  outskirts: {
    name: "The Outskirts",
    mapRelative: true,
    start: { x: 0.1, y: 0.82 },
    exit: { x: 0.9, y: 0.24 },
    safeRoute: [
      { x: 0.1, y: 0.82 },
      { x: 0.34, y: 0.82 },
      { x: 0.34, y: 0.48 },
      { x: 0.62, y: 0.48 },
      { x: 0.62, y: 0.24 },
      { x: 0.9, y: 0.24 },
    ],
    obstacles: [
      { x: 0.14, y: 0.12, width: 0.13, height: 0.11 },
      { x: 0.76, y: 0.05, width: 0.13, height: 0.09 },
      { x: 0.47, y: 0.33, width: 0.12, height: 0.1 },
      { x: 0.12, y: 0.53, width: 0.12, height: 0.13 },
      { x: 0.77, y: 0.77, width: 0.15, height: 0.11 },
    ],
    hazards: [
      { x: 0.18, y: 0.46, radiusX: 0.065, radiusY: 0.055 },
      { x: 0.48, y: 0.88, radiusX: 0.075, radiusY: 0.06 },
      { x: 0.82, y: 0.58, radiusX: 0.07, radiusY: 0.06 },
    ],
    stations: [{ x: 0.62, y: 0.48 }],
    filterDrain: 7,
  },
  waterworks: {
    name: "Old Waterworks",
    mapRelative: true,
    start: { x: 0.1, y: 0.82 },
    exit: { x: 0.9, y: 0.18 },
    entryHint: "Watch the amber sweeps. Time a gap, avoid green pools, and reach the EXIT.",
    obstacles: [
      { x: 0.18, y: 0.14, width: 0.14, height: 0.12 },
      { x: 0.58, y: 0.12, width: 0.15, height: 0.13 },
      { x: 0.39, y: 0.43, width: 0.15, height: 0.11 },
      { x: 0.14, y: 0.56, width: 0.13, height: 0.12 },
      { x: 0.76, y: 0.55, width: 0.13, height: 0.13 },
      { x: 0.36, y: 0.76, width: 0.14, height: 0.11 },
    ],
    hazards: [
      { x: 0.3, y: 0.54, radiusX: 0.08, radiusY: 0.06, motion: { axis: "x", amplitude: 0.12, period: 6.4, phase: 0.3 } },
      { x: 0.65, y: 0.32, radiusX: 0.11, radiusY: 0.05, motion: { axis: "y", amplitude: 0.1, period: 5.4, phase: 1.1 } },
      { x: 0.52, y: 0.84, radiusX: 0.1, radiusY: 0.055 },
      { x: 0.84, y: 0.68, radiusX: 0.075, radiusY: 0.055, motion: { axis: "x", amplitude: 0.055, period: 4.2, phase: 2.2 } },
      { x: 0.39, y: 0.27, radiusX: 0.06, radiusY: 0.04 },
    ],
    stations: [{ x: 0.55, y: 0.64 }],
    filterDrain: 10,
  },
  "dead-city": {
    name: "Dead City",
    mapRelative: true,
    theme: "dead-city",
    start: { x: 0.08, y: 0.9 },
    exit: { x: 0.92, y: 0.1 },
    entryHint: "Find narrow gaps between pools and fissures. Keep crossings brief to reach the EXIT.",
    obstacles: [
      { x: 0.4, y: 0.85, width: 0.08, height: 0.11 },
      { x: 0.16, y: 0.58, width: 0.14, height: 0.12 },
      { x: 0.33, y: 0.55, width: 0.13, height: 0.12 },
      { x: 0.48, y: 0.36, width: 0.15, height: 0.13 },
      { x: 0.81, y: 0.53, width: 0.08, height: 0.14 },
      { x: 0.14, y: 0.36, width: 0.13, height: 0.12 },
      { x: 0.47, y: 0.13, width: 0.13, height: 0.11 },
      { x: 0.72, y: 0.1, width: 0.1, height: 0.11 },
      { x: 0.6, y: 0.78, width: 0.13, height: 0.11 },
      { x: 0.32, y: 0.14, width: 0.1, height: 0.12 },
    ],
    hazards: [
      { x: 0.34, y: 0.79, radiusX: 0.2, radiusY: 0.13, pattern: "crater" },
      { x: 0.7, y: 0.67, radiusX: 0.09, radiusY: 0.2, pattern: "fissures" },
      { x: 0.5, y: 0.44, radiusX: 0.23, radiusY: 0.12, pattern: "crater" },
      { x: 0.22, y: 0.25, radiusX: 0.16, radiusY: 0.11, pattern: "fissures" },
      { x: 0.76, y: 0.23, radiusX: 0.12, radiusY: 0.12, pattern: "crater" },
      { x: 0.45, y: 0.63, radiusX: 0.19, radiusY: 0.04, pattern: "fissures" },
    ],
    stations: [{ x: 0.88, y: 0.4 }],
    filterDrain: 12,
  },
  "storm-fringe": {
    name: "Storm Fringe",
    mapRelative: true,
    theme: "storm",
    start: { x: 0.1, y: 0.88 },
    exit: { x: 0.9, y: 0.12 },
    entryHint: "Follow the amber outlines. Move before the toxic storm swells those zones.",
    storm: {
      period: 26000,
      warningDuration: 5500,
      activeDuration: 8000,
      multiplier: 1.45,
      fadeDuration: 1000,
    },
    obstacles: [
      { x: 0.23, y: 0.12, width: 0.13, height: 0.13 },
      { x: 0.52, y: 0.16, width: 0.12, height: 0.12 },
      { x: 0.77, y: 0.16, width: 0.12, height: 0.13 },
      { x: 0.12, y: 0.42, width: 0.12, height: 0.14 },
      { x: 0.39, y: 0.4, width: 0.14, height: 0.12 },
      { x: 0.65, y: 0.46, width: 0.13, height: 0.14 },
      { x: 0.24, y: 0.7, width: 0.13, height: 0.12 },
      { x: 0.57, y: 0.76, width: 0.12, height: 0.12 },
    ],
    hazards: [
      { x: 0.27, y: 0.72, radiusX: 0.12, radiusY: 0.09, motion: { axis: "x", amplitude: 0.07, period: 6, phase: 0.2 }, stormAffected: true },
      { x: 0.51, y: 0.5, radiusX: 0.12, radiusY: 0.08, motion: { axis: "y", amplitude: 0.08, period: 7, phase: 1.1 }, stormAffected: true },
      { x: 0.77, y: 0.72, radiusX: 0.1, radiusY: 0.09, motion: { axis: "y", amplitude: 0.07, period: 6.6, phase: 2.2 }, stormAffected: true },
      { x: 0.33, y: 0.29, radiusX: 0.11, radiusY: 0.08, motion: { axis: "x", amplitude: 0.06, period: 8.4, phase: 0.6 }, stormAffected: true },
      { x: 0.72, y: 0.28, radiusX: 0.1, radiusY: 0.08, motion: { axis: "x", amplitude: 0.08, period: 7.7, phase: 1.8 }, stormAffected: true },
      { x: 0.5, y: 0.9, radiusX: 0.13, radiusY: 0.07 },
      { x: 0.91, y: 0.48, radiusX: 0.055, radiusY: 0.12, motion: { axis: "y", amplitude: 0.08, period: 9, phase: 2.7 } },
    ],
    stations: [{ x: 0.08, y: 0.3 }],
    filterDrain: 10,
  },
  "the-core": {
    name: "The Core",
    mapRelative: true,
    theme: "storm",
    finalExtraction: true,
    start: { x: 0.08, y: 0.9 },
    exit: { x: 0.88, y: 0.34 },
    exitRadius: 30,
    entryHint: "Follow the marked route. Time the moving pools, watch storm warnings, and save filter for final extraction.",
    safeRoute: [
      { x: 0.08, y: 0.9 },
      { x: 0.18, y: 0.9 },
      { x: 0.18, y: 0.69 },
      { x: 0.5, y: 0.69 },
      { x: 0.5, y: 0.52 },
      { x: 0.76, y: 0.52 },
      { x: 0.76, y: 0.34 },
      { x: 0.88, y: 0.34 },
    ],
    storm: {
      period: 21000,
      warningDuration: 4500,
      activeDuration: 6500,
      multiplier: 1.38,
      fadeDuration: 800,
    },
    obstacles: [
      { x: 0.23, y: 0.78, width: 0.12, height: 0.1 },
      { x: 0.38, y: 0.82, width: 0.15, height: 0.1 },
      { x: 0.63, y: 0.74, width: 0.12, height: 0.1 },
      { x: 0.12, y: 0.45, width: 0.13, height: 0.13 },
      { x: 0.32, y: 0.36, width: 0.13, height: 0.1 },
      { x: 0.56, y: 0.26, width: 0.15, height: 0.1 },
      { x: 0.82, y: 0.56, width: 0.12, height: 0.13 },
      { x: 0.68, y: 0.13, width: 0.13, height: 0.11 },
      { x: 0.28, y: 0.18, width: 0.11, height: 0.1 },
    ],
    hazards: [
      { x: 0.3, y: 0.84, radiusX: 0.08, radiusY: 0.055, motion: { axis: "x", amplitude: 0.065, period: 5.8, phase: 0.4 } },
      { x: 0.39, y: 0.62, radiusX: 0.09, radiusY: 0.06, stormAffected: true },
      { x: 0.65, y: 0.52, radiusX: 0.09, radiusY: 0.06, motion: { axis: "y", amplitude: 0.07, period: 5.2, phase: 1.4 }, stormAffected: true },
      { x: 0.66, y: 0.41, radiusX: 0.07, radiusY: 0.075, motion: { axis: "x", amplitude: 0.055, period: 6.5, phase: 2.1 } },
      { x: 0.42, y: 0.3, radiusX: 0.12, radiusY: 0.075, stormAffected: true, pattern: "fissures" },
      { x: 0.68, y: 0.84, radiusX: 0.1, radiusY: 0.06, stormAffected: true },
    ],
    stations: [{ x: 0.5, y: 0.69 }],
    filterDrain: 13,
  },
};

let progressStorageAvailable = true;

function loadProgress() {
  try {
    const savedProgress = window.localStorage.getItem(progressStorageKey);
    if (!savedProgress) return { completed: new Set(), score: 0 };

    const parsedProgress = JSON.parse(savedProgress);
    if (!Array.isArray(parsedProgress.completed)) {
      throw new TypeError("Saved progression is missing its completed level list.");
    }

    const completed = new Set();
    for (const levelId of levelOrder) {
      if (!parsedProgress.completed.includes(levelId)) break;
      completed.add(levelId);
    }
    const savedScore = Number(parsedProgress.score);
    return {
      completed,
      score: Number.isSafeInteger(savedScore) && savedScore >= 0 ? savedScore : 0,
    };
  } catch (error) {
    progressStorageAvailable = false;
    console.error("Could not load saved Toxic Zone progression.", error);
    return { completed: new Set(), score: 0 };
  }
}

const savedProgress = loadProgress();
const completedLevels = savedProgress.completed;
let score = savedProgress.score;

function isLevelUnlocked(levelId) {
  const levelIndex = levelOrder.indexOf(levelId);
  return levelIndex === 0 || completedLevels.has(levelOrder[levelIndex - 1]);
}

function saveProgress() {
  try {
    window.localStorage.setItem(progressStorageKey, JSON.stringify({
      completed: levelOrder.filter((levelId) => completedLevels.has(levelId)),
      score,
    }));
    progressStorageAvailable = true;
  } catch (error) {
    progressStorageAvailable = false;
    console.error("Could not save Toxic Zone progression.", error);
  }
}

function updateLevelSelection() {
  for (const option of levelOptions) {
    const levelId = option.dataset.level;
    const isCompleted = completedLevels.has(levelId);
    const isUnlocked = isLevelUnlocked(levelId);
    const status = isCompleted ? "COMPLETED" : isUnlocked ? "UNLOCKED" : "LOCKED";
    option.disabled = !isUnlocked;
    option.classList.toggle("is-locked", !isUnlocked);
    option.classList.toggle("is-completed", isCompleted);
    option.classList.toggle("is-selected", levelId === state.selectedLevel);
    option.setAttribute("aria-pressed", String(levelId === state.selectedLevel));
    option.querySelector(".level-status").textContent = status;
    option.querySelector(".level-status").setAttribute("aria-label", `Level status: ${status.toLowerCase()}`);
  }

  const completedCount = completedLevels.size;
  const nextLevelId = levelOrder.find((levelId) => isLevelUnlocked(levelId) && !completedLevels.has(levelId));
  const summary = `${completedCount} / ${levelOrder.length} LEVELS COMPLETE`;
  progressSummary.textContent = progressStorageAvailable
    ? `${summary} · ${nextLevelId ? `${levels[nextLevelId].name.toUpperCase()} UNLOCKED` : "CAMPAIGN COMPLETE"}`
    : `${summary} · PROGRESS SAVES ONLY FOR THIS SESSION`;
  progressSummary.classList.toggle("is-unsaved", !progressStorageAvailable);
}

const state = {
  mode: "menu",
  selectedLevel: "outskirts",
  selectedLevelIndex: "01",
  width: 0,
  height: 0,
  pixelRatio: 1,
  time: 0,
  timeRemaining: levelTimeLimit,
  lastFrame: 0,
  levelStartTime: 0,
  scoreAtLevelStart: score,
  player: { x: 0.46, y: 0.79, velocityX: 0, velocityY: 0 },
  filterCapacity: 100,
  health: 100,
  nearbyStation: null,
  stationFeedbackUntil: 0,
  levelScoreEarned: 0,
  inToxicArea: false,
  hasMoved: false,
  keys: new Set(),
  particles: [],
};

function formatCountdown(secondsRemaining) {
  const totalSeconds = Math.ceil(secondsRemaining);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateScoreHud() {
  scoreValue.textContent = score.toLocaleString();
}

function updateCountdown(delta) {
  if (state.mode !== "playing") return;
  state.timeRemaining = Math.max(0, state.timeRemaining - delta / 1000);
  timerValue.textContent = formatCountdown(state.timeRemaining);
  const isExpired = state.timeRemaining === 0;
  timerHud.classList.toggle("is-low", state.timeRemaining <= 15 && !isExpired);
  timerHud.classList.toggle("is-expired", isExpired);
  timerNote.textContent = isExpired ? "NO TIME BONUS · KEEP GOING" : "TIME BONUS ACTIVE";
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  state.width = bounds.width;
  state.height = bounds.height;
  state.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(state.width * state.pixelRatio);
  canvas.height = Math.round(state.height * state.pixelRatio);
  context.setTransform(state.pixelRatio, 0, 0, state.pixelRatio, 0, 0);
  arenaCache = null;
  state.particles = Array.from({ length: Math.round(state.width / 16) }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: 0.5 + Math.random() * 1.5,
    speed: 0.3 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
  }));
}

function getMapPoint(point) {
  const bounds = getArenaRect();
  const innerWidth = bounds.width - arena.wallThickness * 2;
  const innerHeight = bounds.height - arena.wallThickness * 2;
  return {
    x: bounds.x + arena.wallThickness + innerWidth * point.x,
    y: bounds.y + arena.wallThickness + innerHeight * point.y,
  };
}

function getStormState() {
  const storm = levels[state.selectedLevel].storm;
  if (!storm) return null;

  const cycle = Math.max(0, state.time - state.levelStartTime) % storm.period;
  if (!["playing", "paused", "complete", "lost"].includes(state.mode)) {
    return { phase: "calm", intensity: 0, cycle, remaining: storm.period - cycle };
  }
  if (cycle < storm.warningDuration) {
    return { phase: "warning", intensity: 0, cycle, remaining: storm.warningDuration - cycle };
  }

  const activeTime = cycle - storm.warningDuration;
  if (activeTime < storm.activeDuration) {
    const fadeIn = Math.min(1, activeTime / storm.fadeDuration);
    const fadeOut = Math.min(1, (storm.activeDuration - activeTime) / storm.fadeDuration);
    const blend = Math.min(fadeIn, fadeOut);
    const intensity = blend * blend * (3 - 2 * blend);
    return { phase: "active", intensity, cycle, remaining: storm.activeDuration - activeTime };
  }

  return { phase: "calm", intensity: 0, cycle, remaining: storm.period - cycle };
}

function getHazardBounds(hazard) {
  if (levels[state.selectedLevel].mapRelative) {
    let x = hazard.x;
    let y = hazard.y;
    if (hazard.motion && !reducedMotion.matches) {
      const { axis, amplitude, period, phase } = hazard.motion;
      const levelTime = state.time - state.levelStartTime;
      const offset = Math.sin(levelTime / 1000 * Math.PI * 2 / period + phase) * amplitude;
      if (axis === "x") x += offset;
      else y += offset;
    }
    const point = getMapPoint({ x, y });
    const bounds = getArenaRect();
    const storm = getStormState();
    const stormScale = hazard.stormAffected && storm?.phase === "active"
      ? 1 + (levels[state.selectedLevel].storm.multiplier - 1) * storm.intensity
      : 1;
    return {
      x: point.x,
      y: point.y,
      radiusX: hazard.radiusX * (bounds.width - arena.wallThickness * 2) * stormScale,
      radiusY: hazard.radiusY * (bounds.height - arena.wallThickness * 2) * stormScale,
    };
  }
  return {
    x: hazard.x * state.width,
    y: hazard.y * state.height,
    radiusX: hazard.radiusX * state.width,
    radiusY: hazard.radiusY * state.height,
  };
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

  const hazards = levels[state.selectedLevel].hazards;
  const hazard = getHazardBounds(hazards[hazards.length - 1]);
  const hazardX = hazard.x;
  const hazardY = hazard.y;
  const hazardWidth = hazard.radiusX;
  const hazardHeight = hazard.radiusY;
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

function getArenaRect() {
  const top = state.height < 460 ? 0.57 : state.height < 650 ? 0.39 : arena.top;
  const bottom = state.height < 460 ? arena.bottom : state.height < 650 ? 0.78 : 0.84;
  return {
    x: state.width * arena.left,
    y: state.height * top,
    width: state.width * (arena.right - arena.left),
    height: state.height * (bottom - top),
  };
}

function getObstacles() {
  const bounds = getArenaRect();
  const innerX = bounds.x + arena.wallThickness;
  const innerY = bounds.y + arena.wallThickness;
  const innerWidth = bounds.width - arena.wallThickness * 2;
  const innerHeight = bounds.height - arena.wallThickness * 2;
  if (levels[state.selectedLevel].obstacles) {
    return levels[state.selectedLevel].obstacles.map((obstacle) => ({
      x: innerX + innerWidth * obstacle.x,
      y: innerY + innerHeight * obstacle.y,
      width: innerWidth * obstacle.width,
      height: innerHeight * obstacle.height,
    }));
  }
  return [
    { x: innerX + innerWidth * 0.16, y: innerY + innerHeight * 0.17, width: innerWidth * 0.14, height: innerHeight * 0.12 },
    { x: innerX + innerWidth * 0.67, y: innerY + innerHeight * 0.14, width: innerWidth * 0.16, height: innerHeight * 0.13 },
    { x: innerX + innerWidth * 0.43, y: innerY + innerHeight * 0.39, width: innerWidth * 0.13, height: innerHeight * 0.17 },
    { x: innerX + innerWidth * 0.18, y: innerY + innerHeight * 0.68, width: innerWidth * 0.14, height: innerHeight * 0.12 },
    { x: innerX + innerWidth * 0.68, y: innerY + innerHeight * 0.65, width: innerWidth * 0.15, height: innerHeight * 0.13 },
  ];
}

function drawArena(time) {
  const cache = getArenaCache();
  const bounds = getArenaRect();
  const innerX = bounds.x + arena.wallThickness;
  const innerY = bounds.y + arena.wallThickness;
  const innerWidth = bounds.width - arena.wallThickness * 2;
  const innerHeight = bounds.height - arena.wallThickness * 2;

  context.drawImage(cache.floor.canvas, 0, 0, state.width, state.height);
  context.save();
  context.beginPath();
  context.rect(innerX, innerY, innerWidth, innerHeight);
  context.clip();
  if (levels[state.selectedLevel].theme === "storm") {
    drawStormAtmosphere(innerX, innerY, innerWidth, innerHeight, time);
  }
  context.drawImage(cache.route.canvas, 0, 0, state.width, state.height);
  drawToxicAreas(time);
  context.drawImage(cache.obstacles.canvas, 0, 0, state.width, state.height);
  context.drawImage(cache.stations.canvas, 0, 0, state.width, state.height);
  context.restore();
  context.drawImage(cache.perimeter.canvas, 0, 0, state.width, state.height);
}

function drawArenaFloor() {
  const { width, height } = state;
  const theme = levels[state.selectedLevel].theme;
  const isDeadCity = theme === "dead-city";
  const isStormZone = theme === "storm";
  const bounds = getArenaRect();
  const innerX = bounds.x + arena.wallThickness;
  const innerY = bounds.y + arena.wallThickness;
  const innerWidth = bounds.width - arena.wallThickness * 2;
  const innerHeight = bounds.height - arena.wallThickness * 2;

  context.fillStyle = "#101b15";
  context.fillRect(0, 0, width, height);
  const floor = context.createLinearGradient(0, innerY, 0, innerY + innerHeight);
  floor.addColorStop(0, isDeadCity ? "#393e3c" : isStormZone ? "#34413f" : "#35432e");
  floor.addColorStop(1, isDeadCity ? "#202725" : isStormZone ? "#1a2829" : "#1a2a20");
  context.fillStyle = floor;
  context.fillRect(innerX, innerY, innerWidth, innerHeight);

  context.save();
  context.beginPath();
  context.rect(innerX, innerY, innerWidth, innerHeight);
  context.clip();
  context.strokeStyle = isDeadCity
    ? "rgba(207, 216, 208, 0.06)"
    : isStormZone
      ? "rgba(181, 202, 195, 0.07)"
      : "rgba(204, 220, 174, 0.07)";
  context.lineWidth = 1;
  const gridSize = Math.max(28, Math.min(42, innerWidth / 22));
  for (let x = innerX; x <= innerX + innerWidth; x += gridSize) {
    context.beginPath();
    context.moveTo(x, innerY);
    context.lineTo(x, innerY + innerHeight);
    context.stroke();
  }
  for (let y = innerY; y <= innerY + innerHeight; y += gridSize) {
    context.beginPath();
    context.moveTo(innerX, y);
    context.lineTo(innerX + innerWidth, y);
    context.stroke();
  }

  if (isDeadCity) drawDeadCityDetails(innerX, innerY, innerWidth, innerHeight);
  context.restore();
}

function drawArenaObstacles() {
  const isDeadCity = levels[state.selectedLevel].theme === "dead-city";
  for (const obstacle of getObstacles()) {
    context.fillStyle = "rgba(0, 0, 0, 0.28)";
    context.fillRect(obstacle.x + 5, obstacle.y + 7, obstacle.width, obstacle.height);
    context.fillStyle = isDeadCity ? "#303635" : "#242f25";
    context.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    context.fillStyle = isDeadCity ? "#626661" : "#45513a";
    context.fillRect(obstacle.x, obstacle.y, obstacle.width, 5);
    context.strokeStyle = isDeadCity ? "rgba(204, 211, 199, 0.2)" : "rgba(191, 208, 155, 0.16)";
    context.strokeRect(obstacle.x + 0.5, obstacle.y + 0.5, obstacle.width - 1, obstacle.height - 1);
    context.fillStyle = "rgba(10, 20, 14, 0.5)";
    context.fillRect(obstacle.x + obstacle.width * 0.2, obstacle.y + obstacle.height * 0.45, obstacle.width * 0.6, 2);
    if (isDeadCity) {
      context.strokeStyle = "rgba(191, 199, 190, 0.24)";
      context.beginPath();
      context.moveTo(obstacle.x + obstacle.width * 0.2, obstacle.y + obstacle.height * 0.28);
      context.lineTo(obstacle.x + obstacle.width * 0.38, obstacle.y + obstacle.height * 0.47);
      context.lineTo(obstacle.x + obstacle.width * 0.31, obstacle.y + obstacle.height * 0.7);
      context.stroke();
    }
  }
}

function drawArenaPerimeter(bounds) {
  context.fillStyle = "#273329";
  context.fillRect(bounds.x, bounds.y, bounds.width, arena.wallThickness);
  context.fillRect(bounds.x, bounds.y + bounds.height - arena.wallThickness, bounds.width, arena.wallThickness);
  context.fillRect(bounds.x, bounds.y, arena.wallThickness, bounds.height);
  context.fillRect(bounds.x + bounds.width - arena.wallThickness, bounds.y, arena.wallThickness, bounds.height);
  context.strokeStyle = "rgba(201, 218, 173, 0.24)";
  context.lineWidth = 1;
  context.strokeRect(bounds.x + 0.5, bounds.y + 0.5, bounds.width - 1, bounds.height - 1);
  context.strokeStyle = "rgba(201, 218, 173, 0.13)";
  context.beginPath();
  for (let x = bounds.x + 22; x < bounds.x + bounds.width; x += 38) {
    context.moveTo(x, bounds.y + 3);
    context.lineTo(x, bounds.y + arena.wallThickness - 3);
    context.moveTo(x, bounds.y + bounds.height - arena.wallThickness + 3);
    context.lineTo(x, bounds.y + bounds.height - 3);
  }
  for (let y = bounds.y + 22; y < bounds.y + bounds.height; y += 38) {
    context.moveTo(bounds.x + 3, y);
    context.lineTo(bounds.x + arena.wallThickness - 3, y);
    context.moveTo(bounds.x + bounds.width - arena.wallThickness + 3, y);
    context.lineTo(bounds.x + bounds.width - 3, y);
  }
  context.stroke();
  context.fillStyle = "rgba(204, 220, 174, 0.42)";
  context.font = "9px monospace";
  context.fillText("PERIMETER 09", bounds.x + 20, bounds.y - 8);
  context.fillText(`ZONE ${state.selectedLevelIndex}`, bounds.x + bounds.width - 75, bounds.y - 8);
  drawLevelMarkers();
}

function drawIntoArenaLayer(layer, draw) {
  const previousContext = context;
  context = layer.context;
  try {
    draw();
  } finally {
    context = previousContext;
  }
}

function createArenaLayer() {
  const layerCanvas = document.createElement("canvas");
  layerCanvas.width = Math.round(state.width * state.pixelRatio);
  layerCanvas.height = Math.round(state.height * state.pixelRatio);
  const layerContext = layerCanvas.getContext("2d");
  if (!layerContext) throw new Error("Unable to create the arena render cache.");
  layerContext.setTransform(state.pixelRatio, 0, 0, state.pixelRatio, 0, 0);
  return { canvas: layerCanvas, context: layerContext };
}

function getArenaCache() {
  const stationIndex = (levels[state.selectedLevel].stations ?? []).indexOf(state.nearbyStation);
  const key = [state.width, state.height, state.pixelRatio, state.selectedLevel, stationIndex].join(":");
  if (arenaCache?.key === key) return arenaCache;

  const bounds = getArenaRect();
  const innerX = bounds.x + arena.wallThickness;
  const innerY = bounds.y + arena.wallThickness;
  const innerWidth = bounds.width - arena.wallThickness * 2;
  const innerHeight = bounds.height - arena.wallThickness * 2;
  const clipToArena = (draw) => {
    context.save();
    context.beginPath();
    context.rect(innerX, innerY, innerWidth, innerHeight);
    context.clip();
    draw();
    context.restore();
  };
  const cache = {
    key,
    floor: createArenaLayer(),
    route: createArenaLayer(),
    obstacles: createArenaLayer(),
    stations: createArenaLayer(),
    perimeter: createArenaLayer(),
  };

  drawIntoArenaLayer(cache.floor, drawArenaFloor);
  drawIntoArenaLayer(cache.route, () => clipToArena(drawSafeRoute));
  drawIntoArenaLayer(cache.obstacles, () => clipToArena(drawArenaObstacles));
  drawIntoArenaLayer(cache.stations, () => clipToArena(drawSafeStations));
  drawIntoArenaLayer(cache.perimeter, () => drawArenaPerimeter(bounds));
  arenaCache = cache;
  return cache;
}

function drawSafeStations() {
  const stations = levels[state.selectedLevel].stations ?? [];
  for (const station of stations) {
    const point = getMapPoint(station);
    const isNearby = state.nearbyStation === station;
    context.save();
    context.fillStyle = "rgba(9, 20, 15, 0.88)";
    context.fillRect(point.x - 34, point.y - 30, 68, 13);
    context.fillStyle = "#a9e3d2";
    context.textAlign = "center";
    context.font = "bold 7px monospace";
    context.fillText("SAFE STATION", point.x, point.y - 21);
    context.fillStyle = isNearby ? "rgba(138, 208, 184, 0.36)" : "rgba(138, 208, 184, 0.18)";
    context.beginPath();
    context.arc(point.x, point.y, isNearby ? 22 : 18, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(138, 208, 184, 0.95)";
    context.lineWidth = 2;
    context.beginPath();
    context.arc(point.x, point.y, 13, 0, Math.PI * 2);
    context.stroke();
    context.strokeRect(point.x - 6, point.y - 8, 12, 16);
    context.beginPath();
    context.moveTo(point.x - 3, point.y);
    context.lineTo(point.x + 3, point.y);
    context.moveTo(point.x, point.y - 3);
    context.lineTo(point.x, point.y + 3);
    context.stroke();
    context.restore();
  }
}

function drawStormAtmosphere(x, y, width, height, time) {
  const storm = getStormState();
  if (!storm) return;
  const warning = storm.phase === "warning";
  const intensity = warning ? 0.15 : storm.intensity;
  context.fillStyle = `rgba(135, 163, 159, ${0.025 + intensity * 0.12})`;
  context.fillRect(x, y, width, height);

  context.save();
  context.globalAlpha = warning ? 0.28 : 0.08 + intensity * 0.28;
  context.strokeStyle = warning ? "#ffc267" : "#b2c8bc";
  context.lineWidth = warning ? 1.5 : 2;
  for (let band = 0; band < 5; band += 1) {
    const offset = (time * 0.000035 + band * 0.23) % 1;
    const startX = x + offset * width;
    const startY = y + band * height * 0.19;
    context.beginPath();
    context.moveTo(startX, startY);
    context.bezierCurveTo(
      startX - width * 0.12,
      startY + height * 0.06,
      startX + width * 0.09,
      startY + height * 0.11,
      startX - width * 0.04,
      startY + height * 0.16,
    );
    context.stroke();
  }
  context.restore();
}

function drawDeadCityDetails(x, y, width, height) {
  context.fillStyle = "rgba(8, 14, 15, 0.14)";
  context.fillRect(x, y + height * 0.39, width, height * 0.15);
  context.fillRect(x + width * 0.55, y, width * 0.12, height);

  context.save();
  context.strokeStyle = "rgba(192, 201, 193, 0.22)";
  context.lineWidth = 2;
  context.setLineDash([12, 14]);
  context.beginPath();
  context.moveTo(x, y + height * 0.465);
  context.lineTo(x + width, y + height * 0.465);
  context.moveTo(x + width * 0.61, y);
  context.lineTo(x + width * 0.61, y + height);
  context.stroke();
  context.setLineDash([]);

  context.strokeStyle = "rgba(190, 199, 190, 0.28)";
  context.lineWidth = 1.4;
  const cracks = [
    [[0.08, 0.69], [0.12, 0.73], [0.1, 0.77], [0.16, 0.81]],
    [[0.42, 0.23], [0.46, 0.27], [0.43, 0.31], [0.49, 0.34]],
    [[0.84, 0.42], [0.8, 0.46], [0.84, 0.5], [0.79, 0.54]],
    [[0.26, 0.47], [0.3, 0.5], [0.27, 0.54], [0.32, 0.57]],
  ];
  for (const crack of cracks) {
    context.beginPath();
    crack.forEach(([pointX, pointY], index) => {
      const point = getMapPoint({ x: pointX, y: pointY });
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.stroke();
  }
  context.restore();
}

function drawSafeRoute() {
  const route = levels[state.selectedLevel].safeRoute;
  if (!route) return;
  const points = route.map(getMapPoint);
  context.save();
  context.setLineDash([8, 8]);
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "rgba(138, 208, 184, 0.72)";
  context.lineWidth = 3;
  context.beginPath();
  points.forEach((point, index) => {
    if (index === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  });
  context.stroke();
  context.setLineDash([]);
  for (const point of points.slice(1, -1)) {
    context.fillStyle = "rgba(200, 239, 211, 0.84)";
    context.beginPath();
    context.arc(point.x, point.y, 3, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawLevelMarkers() {
  const level = levels[state.selectedLevel];
  if (!level.start || !level.exit) return;
  const start = getMapPoint(level.start);
  const exit = getMapPoint(level.exit);
  context.save();
  context.textAlign = "center";
  context.font = "bold 9px monospace";
  context.fillStyle = "rgba(9, 20, 15, 0.8)";
  context.fillRect(start.x - 24, start.y - 52, 48, 15);
  context.fillStyle = "#b5f1d7";
  context.fillText("START", start.x, start.y - 41);
  context.strokeStyle = "rgba(181, 241, 215, 0.9)";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(start.x, start.y, 13, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = "rgba(181, 241, 215, 0.18)";
  context.beginPath();
  context.arc(start.x, start.y, 9, 0, Math.PI * 2);
  context.fill();

  const isFinalExtraction = level.finalExtraction;
  context.fillStyle = "rgba(9, 20, 15, 0.88)";
  const label = isFinalExtraction ? "FINAL EXTRACTION" : "EXIT";
  const labelWidth = isFinalExtraction ? 104 : 40;
  context.fillRect(exit.x - labelWidth / 2, exit.y - 48, labelWidth, 16);
  context.fillStyle = "#d4f78f";
  context.fillText(label, exit.x, exit.y - 36);
  context.fillStyle = isFinalExtraction ? "rgba(196, 240, 107, 0.24)" : "rgba(196, 240, 107, 0.18)";
  context.beginPath();
  context.arc(exit.x, exit.y, isFinalExtraction ? 31 : 18, 0, Math.PI * 2);
  context.fill();
  if (isFinalExtraction) {
    context.strokeStyle = "rgba(212, 247, 143, 0.72)";
    context.lineWidth = 1.5;
    context.setLineDash([3, 4]);
    context.beginPath();
    context.arc(exit.x, exit.y, 27, 0, Math.PI * 2);
    context.stroke();
    context.setLineDash([]);
  }
  context.strokeStyle = "#c4f06b";
  context.lineWidth = 2;
  context.strokeRect(
    exit.x - (isFinalExtraction ? 13 : 9),
    exit.y - (isFinalExtraction ? 18 : 14),
    isFinalExtraction ? 26 : 18,
    isFinalExtraction ? 36 : 28,
  );
  if (isFinalExtraction) {
    context.strokeStyle = "rgba(212, 247, 143, 0.85)";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(exit.x - 8, exit.y - 10);
    context.lineTo(exit.x + 8, exit.y - 10);
    context.moveTo(exit.x - 8, exit.y + 10);
    context.lineTo(exit.x + 8, exit.y + 10);
    context.stroke();
  }
  context.fillStyle = "#c4f06b";
  context.beginPath();
  context.arc(exit.x + 4, exit.y, 1.5, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

function drawToxicAreas(time) {
  const hazards = levels[state.selectedLevel].hazards;
  const storm = getStormState();
  hazards.forEach((hazard, index) => {
    const { x, y, radiusX, radiusY } = getHazardBounds(hazard);
    if (hazard.motion) {
      const center = getMapPoint(hazard);
      const bounds = getArenaRect();
      const travel = hazard.motion.amplitude * (hazard.motion.axis === "x"
        ? bounds.width - arena.wallThickness * 2
        : bounds.height - arena.wallThickness * 2);
      const from = hazard.motion.axis === "x" ? { x: center.x - travel, y: center.y } : { x: center.x, y: center.y - travel };
      const to = hazard.motion.axis === "x" ? { x: center.x + travel, y: center.y } : { x: center.x, y: center.y + travel };
      context.save();
      context.setLineDash([5, 5]);
      context.strokeStyle = "rgba(255, 190, 96, 0.72)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x, to.y);
      context.stroke();
      context.setLineDash([]);
      context.fillStyle = "rgba(255, 190, 96, 0.95)";
      for (const point of [from, to]) {
        context.beginPath();
        context.arc(point.x, point.y, 3, 0, Math.PI * 2);
        context.fill();
      }
      context.restore();
    }

    if (hazard.stormAffected && storm?.phase === "warning") {
      const forecastRadiusX = radiusX * levels[state.selectedLevel].storm.multiplier;
      const forecastRadiusY = radiusY * levels[state.selectedLevel].storm.multiplier;
      context.save();
      context.setLineDash([7, 5]);
      context.strokeStyle = "rgba(255, 194, 103, 0.94)";
      context.lineWidth = 2;
      context.beginPath();
      context.ellipse(x, y, forecastRadiusX, forecastRadiusY, 0, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.restore();
    }

    const effectTime = reducedMotion.matches ? 0 : time;
    const pulse = (effectTime * 0.00035 + index * 0.36) % 1;
    const haloScale = 1.42 + Math.sin(effectTime * 0.0015 + index) * 0.045;
    const haloRadius = Math.max(radiusX, radiusY) * haloScale;
    const glow = context.createRadialGradient(x, y, 0, x, y, haloRadius);
    glow.addColorStop(0, "rgba(203, 255, 112, 0.62)");
    glow.addColorStop(0.32, "rgba(142, 239, 115, 0.34)");
    glow.addColorStop(0.7, "rgba(70, 218, 172, 0.15)");
    glow.addColorStop(1, "rgba(70, 218, 172, 0)");
    context.save();
    context.globalAlpha = 0.9 + Math.sin(effectTime * 0.0015 + index) * 0.08;
    context.beginPath();
    context.ellipse(x, y, radiusX * haloScale, radiusY * haloScale, 0, 0, Math.PI * 2);
    context.fillStyle = glow;
    context.fill();
    context.restore();

    if (hazard.pattern === "fissures") {
      const cracks = [
        [[-0.9, -0.3], [-0.48, -0.12], [-0.26, -0.52], [0.02, -0.18], [0.39, -0.42]],
        [[-0.55, 0.3], [-0.23, 0.08], [0.08, 0.44], [0.3, 0.12], [0.76, 0.28]],
        [[-0.08, -0.08], [-0.2, 0.18], [0.06, 0.38], [0.17, 0.16]],
      ];
      context.save();
      context.beginPath();
      context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
      context.clip();
      context.strokeStyle = "rgba(228, 245, 160, 0.48)";
      context.lineWidth = 1.4;
      context.lineCap = "round";
      for (const crack of cracks) {
        context.beginPath();
        crack.forEach(([offsetX, offsetY], pointIndex) => {
          const pointX = x + offsetX * radiusX;
          const pointY = y + offsetY * radiusY;
          if (pointIndex === 0) context.moveTo(pointX, pointY);
          else context.lineTo(pointX, pointY);
        });
        context.stroke();
      }
      context.restore();
    }

    context.strokeStyle = "rgba(196, 240, 107, 0.8)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.ellipse(x, y, radiusX * 0.72, radiusY * 0.72, 0, 0, Math.PI * 2);
    context.stroke();
    if (hazard.stormAffected && storm?.phase === "active") {
      context.strokeStyle = "rgba(255, 176, 112, 0.9)";
      context.lineWidth = 2;
      context.beginPath();
      context.ellipse(x, y, radiusX * 1.02, radiusY * 1.02, 0, 0, Math.PI * 2);
      context.stroke();
    }

    context.strokeStyle = `rgba(196, 240, 107, ${(1 - pulse) * 0.65})`;
    context.lineWidth = 1.5;
    context.beginPath();
    context.ellipse(x, y, radiusX * (0.25 + pulse * 0.72), radiusY * (0.25 + pulse * 0.72), 0, 0, Math.PI * 2);
    context.stroke();

    context.fillStyle = "rgba(218, 255, 139, 0.8)";
    context.beginPath();
    context.arc(x - radiusX * 0.22, y - radiusY * 0.1, 2, 0, Math.PI * 2);
    context.arc(x + radiusX * 0.31, y + radiusY * 0.18, 1.5, 0, Math.PI * 2);
    context.fill();
    if (hazard.motion) {
      context.save();
      context.fillStyle = "rgba(12, 20, 13, 0.82)";
      context.fillRect(x - 24, y - radiusY - 17, 48, 13);
      context.fillStyle = "#ffd08c";
      context.textAlign = "center";
      context.font = "bold 7px monospace";
      context.fillText("MOVING", x, y - radiusY - 7);
      context.restore();
    }
  });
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
    context.globalAlpha = reducedMotion.matches
      ? 0.28
      : 0.18 + (Math.sin(time * 0.001 + particle.phase) + 1) * 0.2;
    context.fillStyle = "#d1ed91";
    context.beginPath();
    context.arc(particle.x * state.width, particle.y * state.height, particle.size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawPlayer() {
  if (!["playing", "paused", "complete", "lost"].includes(state.mode)) return;
  const x = state.player.x * state.width;
  const y = state.player.y * state.height;
  const moving = !reducedMotion.matches
    && state.mode === "playing"
    && Math.hypot(state.player.velocityX, state.player.velocityY) > 18;
  const animationTime = reducedMotion.matches ? 0 : state.time / 1000;
  const stride = moving ? Math.sin(animationTime * 15) * 3.4 : Math.sin(animationTime * 2.4) * 0.45;
  const bob = moving
    ? Math.abs(Math.sin(animationTime * 15)) * 1.35
    : Math.sin(animationTime * 2.4) * 0.55;
  context.save();
  context.fillStyle = "rgba(2, 8, 6, 0.48)";
  context.beginPath();
  context.ellipse(x, y + 2, 14 - bob * 0.6, 4, 0, 0, Math.PI * 2);
  context.fill();

  const aura = context.createRadialGradient(x, y - 16, 2, x, y - 16, 27);
  aura.addColorStop(0, "rgba(104, 239, 193, 0.16)");
  aura.addColorStop(1, "rgba(104, 239, 193, 0)");
  context.fillStyle = aura;
  context.beginPath();
  context.arc(x, y - 16, 27, 0, Math.PI * 2);
  context.fill();

  context.translate(x, y - bob);
  context.rotate(Math.max(-0.09, Math.min(0.09, state.player.velocityX / playerSpeed * 0.09)));
  context.fillStyle = "#164f43";
  context.fillRect(-10, -22, 5, 15);
  context.fillStyle = "#277963";
  context.fillRect(-7, -23, 14, 17);
  context.fillStyle = "#b9f36c";
  context.fillRect(-7, -23, 14, 3);
  context.fillStyle = "#164f43";
  context.fillRect(-7, -7, 14, 3);

  context.fillStyle = "#9ce5c5";
  context.fillRect(-6 + stride * 0.35, -5, 4, 7);
  context.fillRect(2 - stride * 0.35, -5, 4, 7);
  context.strokeStyle = "#83d9b8";
  context.lineWidth = 3;
  context.lineCap = "round";
  context.beginPath();
  context.moveTo(-7, -20);
  context.lineTo(-10 - stride * 0.35, -12);
  context.moveTo(7, -20);
  context.lineTo(10 + stride * 0.35, -12);
  context.stroke();

  context.shadowColor = "rgba(89, 226, 190, 0.6)";
  context.shadowBlur = 9;
  const helmet = context.createLinearGradient(-7, -38, 7, -22);
  helmet.addColorStop(0, "#e1f3c5");
  helmet.addColorStop(1, "#8bd5b6");
  context.fillStyle = helmet;
  context.beginPath();
  context.arc(0, -29, 8, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.fillStyle = "#174b45";
  context.fillRect(-7, -31, 14, 5);
  context.fillStyle = "#c8ff8a";
  context.fillRect(3, -30, 2, 2);
  context.restore();
}

function collidesWithObstacle(x, y) {
  return getObstacles().some((obstacle) => {
    const nearestX = Math.max(obstacle.x, Math.min(x, obstacle.x + obstacle.width));
    const nearestY = Math.max(obstacle.y, Math.min(y, obstacle.y + obstacle.height));
    const distanceX = x - nearestX;
    const distanceY = y - nearestY;
    return distanceX * distanceX + distanceY * distanceY < playerRadius * playerRadius;
  });
}

function movePlayerAxis(axis, distance) {
  if (distance === 0) return;
  const bounds = getArenaRect();
  const minX = bounds.x + arena.wallThickness + playerRadius;
  const maxX = bounds.x + bounds.width - arena.wallThickness - playerRadius;
  const minY = bounds.y + arena.wallThickness + playerRadius;
  const maxY = bounds.y + bounds.height - arena.wallThickness - playerRadius;
  const positionKey = axis === "x" ? "x" : "y";
  const velocityKey = axis === "x" ? "velocityX" : "velocityY";
  const previous = state.player[positionKey] * (axis === "x" ? state.width : state.height);
  const next = Math.max(
    axis === "x" ? minX : minY,
    Math.min(axis === "x" ? maxX : maxY, previous + distance),
  );
  const playerX = axis === "x" ? next : state.player.x * state.width;
  const playerY = axis === "y" ? next : state.player.y * state.height;
  if (collidesWithObstacle(playerX, playerY)) {
    state.player[velocityKey] = 0;
    return;
  }
  state.player[positionKey] = next / (axis === "x" ? state.width : state.height);
  if (next !== previous + distance) state.player[velocityKey] = 0;
}

function updatePlayer(delta) {
  if (state.mode !== "playing") return;
  const seconds = delta / 1000;
  const horizontal = Number(state.keys.has("arrowright") || state.keys.has("d"))
    - Number(state.keys.has("arrowleft") || state.keys.has("a"));
  const vertical = Number(state.keys.has("arrowdown") || state.keys.has("s"))
    - Number(state.keys.has("arrowup") || state.keys.has("w"));
  const inputLength = Math.hypot(horizontal, vertical);
  const targetX = inputLength ? horizontal / inputLength * playerSpeed : 0;
  const targetY = inputLength ? vertical / inputLength * playerSpeed : 0;
  const rate = inputLength ? playerAcceleration : playerFriction;
  const maxChange = rate * seconds;
  state.player.velocityX += Math.max(-maxChange, Math.min(maxChange, targetX - state.player.velocityX));
  state.player.velocityY += Math.max(-maxChange, Math.min(maxChange, targetY - state.player.velocityY));
  movePlayerAxis("x", state.player.velocityX * seconds);
  movePlayerAxis("y", state.player.velocityY * seconds);
  if (inputLength > 0) state.hasMoved = true;
  updateNearbyStation();
  checkLevelExit();
}

function checkLevelExit() {
  const level = levels[state.selectedLevel];
  const exit = level.exit;
  if (!exit) return;
  const target = getMapPoint(exit);
  const playerX = state.player.x * state.width;
  const playerY = state.player.y * state.height;
  if (Math.hypot(playerX - target.x, playerY - target.y) > (level.exitRadius ?? 23)) return;
  const filterBonus = Math.round(state.filterCapacity) * scoreRewards.filterPoint;
  const timeBonus = Math.floor(state.timeRemaining) * scoreRewards.timePoint;
  state.levelScoreEarned = scoreRewards.exit + scoreRewards.levelComplete + filterBonus + timeBonus;
  score += state.levelScoreEarned;
  completedLevels.add(state.selectedLevel);
  saveProgress();
  updateLevelSelection();
  updateScoreHud();
  const nextLevelId = levelOrder[levelOrder.indexOf(state.selectedLevel) + 1];
  const nextLevelUnlocked = nextLevelId && isLevelUnlocked(nextLevelId);
  nextLevelButton.hidden = !nextLevelUnlocked;
  if (nextLevelUnlocked) {
    nextLevelLabel.textContent = `NEXT LEVEL · ${levels[nextLevelId].name.toUpperCase()}`;
  }
  completionFilter.textContent = `${Math.round(state.filterCapacity)}%`;
  levelScoreEarned.textContent = `+${state.levelScoreEarned.toLocaleString()}`;
  scoreBreakdown.textContent = `EXIT +${scoreRewards.exit} · LEVEL +${scoreRewards.levelComplete} · CLEAN FILTER +${filterBonus} · TIME +${timeBonus}`;
  completionEyebrow.textContent = level.finalExtraction ? "ALL FIVE LEVELS COMPLETE" : "EXTRACTION COMPLETE";
  completionTitle.textContent = level.finalExtraction ? "Campaign complete." : "Safe and sound.";
  completionCopy.replaceChildren(
    document.createTextNode(level.finalExtraction ? "Final extraction secured. Filter remaining: " : "You reached the exit. Your filter has "),
    completionFilter,
    document.createTextNode(level.finalExtraction ? " capacity. Outpost 09 is safe—for now." : " capacity left."),
  );
  showScreen("complete");
}

function updateSurvivalHud() {
  const capacity = Math.round(state.filterCapacity);
  const health = Math.round(state.health);
  filterValue.textContent = `${capacity}%`;
  filterFill.style.width = `${capacity}%`;
  filterTrack.setAttribute("aria-valuenow", String(capacity));
  filterHud.classList.toggle("is-low", capacity <= 25);
  filterHud.classList.toggle("is-toxic", state.inToxicArea);
  filterStatus.textContent = capacity === 0
    ? state.inToxicArea
      ? "FILTER EMPTY · HEALTH DRAINING"
      : "FILTER EMPTY · REFILL AT STATION"
    : capacity <= 25
      ? "LOW FILTER · SEEK SAFE STATION"
      : state.inToxicArea
        ? "CONTAMINATION · FILTER DRAINING"
        : `CLEAN FILTER BONUS +${capacity * scoreRewards.filterPoint} PTS`;

  healthValue.textContent = `${health}%`;
  healthFill.style.width = `${health}%`;
  healthTrack.setAttribute("aria-valuenow", String(health));
  healthHud.classList.toggle("is-low", health <= 25);
  healthHud.classList.toggle("is-unfiltered", health === 0 && state.inToxicArea);
  healthStatus.textContent = health === 0
    ? "HEALTH DEPLETED"
    : health <= 25
      ? "CRITICAL · REFILL AT STATION"
      : state.filterCapacity === 0 && state.inToxicArea
        ? "UNFILTERED EXPOSURE"
        : "HEALTH STABLE";
}

function updateNearbyStation() {
  const playerX = state.player.x * state.width;
  const playerY = state.player.y * state.height;
  const stations = levels[state.selectedLevel].stations ?? [];
  state.nearbyStation = stations.find((station) => {
    const point = getMapPoint(station);
    return Math.hypot(playerX - point.x, playerY - point.y) <= stationInteractionRadius;
  }) ?? null;

  const promptHidden = !state.nearbyStation;
  if (stationPrompt.hidden !== promptHidden) stationPrompt.hidden = promptHidden;
  if (!state.nearbyStation) return;
  const promptText = state.time < state.stationFeedbackUntil
    ? "SUPPLIES RESTORED"
    : state.filterCapacity === 100 && state.health === 100
      ? "SAFE STATION · SUPPLIES FULL"
      : "PRESS E · RESTORE HEALTH + FILTER";
  if (stationPrompt.textContent !== promptText) stationPrompt.textContent = promptText;
}

function interactWithStation() {
  if (state.mode !== "playing" || !state.nearbyStation) return;
  if (state.filterCapacity === 100 && state.health === 100) {
    stationPrompt.textContent = "SAFE STATION · SUPPLIES FULL";
    return;
  }

  state.filterCapacity = 100;
  state.health = 100;
  state.stationFeedbackUntil = state.time + 1500;
  updateSurvivalHud();
  updateNearbyStation();
}

function updateFilter(delta) {
  if (state.mode !== "playing") return;
  const { hazards, filterDrain } = levels[state.selectedLevel];
  const playerX = state.player.x * state.width;
  const playerY = state.player.y * state.height;
  state.inToxicArea = hazards.some((hazard) => {
    const bounds = getHazardBounds(hazard);
    const distanceX = (playerX - bounds.x) / bounds.radiusX;
    const distanceY = (playerY - bounds.y) / bounds.radiusY;
    return distanceX * distanceX + distanceY * distanceY <= 1;
  });
  if (state.inToxicArea) {
    const seconds = delta / 1000;
    const filterSeconds = Math.min(seconds, state.filterCapacity / filterDrain);
    state.filterCapacity = Math.max(0, state.filterCapacity - filterDrain * seconds);
    const unfilteredSeconds = seconds - filterSeconds;
    state.health = Math.max(0, state.health - healthDrainRate * unfilteredSeconds);
  }

  updateSurvivalHud();
  updateNearbyStation();
  const capacity = Math.round(state.filterCapacity);
  const level = levels[state.selectedLevel];
  if (level.exit) {
    if (state.nearbyStation && (capacity < 100 || state.health < 100)) {
      hudInstruction.textContent = "Safe station in reach. Press E to restore health and filter.";
    } else if (state.inToxicArea) {
      hudInstruction.textContent = "Toxic ground! Move to clear ground to save your filter.";
    } else if (capacity <= 25) {
      hudInstruction.textContent = "Filter running low. Leave green pools and reach the EXIT.";
    } else if (level.entryHint && (!level.safeRoute || level.finalExtraction)) {
      hudInstruction.textContent = level.entryHint;
    } else {
      hudInstruction.textContent = state.hasMoved
        ? "Stay on the dotted trail and steer around green pools."
        : "Use WASD or arrow keys to follow the trail to the EXIT.";
    }
  } else {
    hudInstruction.textContent = "Use WASD or arrow keys to explore. Avoid green pools to save your filter.";
  }

  if (state.health === 0) showScreen("lost");
}

function updateStormStatus() {
  const storm = getStormState();
  stormStatus.hidden = !storm;
  stormStatus.classList.toggle("is-warning", storm?.phase === "warning");
  stormStatus.classList.toggle("is-active", storm?.phase === "active");
  stormStatus.classList.toggle("is-calm", storm?.phase === "calm");
  if (!storm) return;

  const seconds = Math.ceil(storm.remaining / 1000);
  stormStatus.textContent = storm.phase === "warning"
    ? `STORM WARNING · ZONES EXPAND IN ${seconds}s`
    : storm.phase === "active"
      ? "TOXIC STORM · CONTAMINATION EXPANDED"
      : `STORM CALM · NEXT SURGE IN ${seconds}s`;
}

function showScreen(screen) {
  state.mode = screen;
  introScreen.hidden = screen !== "menu";
  gameScreen.hidden = !["playing", "paused", "complete", "lost"].includes(screen);
  completionCard.hidden = screen !== "complete";
  gameOverCard.hidden = screen !== "lost";
  pauseCard.hidden = screen !== "paused";
  for (const panel of panelScreens) {
    panel.hidden = panel.dataset.screen !== screen;
  }
  if (screen !== "playing") {
    state.keys.clear();
    state.player.velocityX = 0;
    state.player.velocityY = 0;
  }
}

function startGame() {
  if (!isLevelUnlocked(state.selectedLevel)) return;
  state.keys.clear();
  const bounds = getArenaRect();
  const level = levels[state.selectedLevel];
  state.levelStartTime = state.time;
  state.scoreAtLevelStart = score;
  const start = level.start ? getMapPoint(level.start) : null;
  state.player = {
    x: (start?.x ?? bounds.x + arena.wallThickness + (bounds.width - arena.wallThickness * 2) * 0.12) / state.width,
    y: (start?.y ?? bounds.y + bounds.height * 0.53) / state.height,
    velocityX: 0,
    velocityY: 0,
  };
  state.filterCapacity = 100;
  state.health = 100;
  state.timeRemaining = levelTimeLimit;
  state.levelScoreEarned = 0;
  state.inToxicArea = false;
  state.nearbyStation = null;
  state.stationFeedbackUntil = 0;
  state.hasMoved = false;
  document.querySelector(".hud-objective").textContent = levels[state.selectedLevel].name;
  hudInstruction.textContent = level.exit
    ? level.safeRoute
      ? level.finalExtraction
        ? level.entryHint
        : "Use WASD or arrow keys to follow the trail to the EXIT."
      : level.entryHint
    : "Use WASD or arrow keys to explore. Avoid green pools to save your filter.";
  const movingHazards = level.hazards.some((hazard) => hazard.motion);
  motionKey.hidden = !movingHazards;
  motionHint.hidden = !movingHazards;
  showScreen("playing");
  updateCountdown(0);
  updateScoreHud();
  updateFilter(0);
}

function restartLevel() {
  if (!isLevelUnlocked(state.selectedLevel)) return;
  if (score !== state.scoreAtLevelStart) {
    score = state.scoreAtLevelStart;
    saveProgress();
    updateScoreHud();
  }
  startGame();
}

function selectLevel(levelId) {
  if (!levels[levelId] || !isLevelUnlocked(levelId)) return;
  state.selectedLevel = levelId;
  updateLevelSelection();
  selectedLevelName.textContent = levels[levelId].name;
  state.selectedLevelIndex = String(levelOrder.indexOf(levelId) + 1).padStart(2, "0");
}

function handleAction(action) {
  if (action === "play" || action === "play-level") {
    startGame();
  } else if (action === "next-level") {
    const nextLevelId = levelOrder[levelOrder.indexOf(state.selectedLevel) + 1];
    if (nextLevelId && isLevelUnlocked(nextLevelId)) {
      selectLevel(nextLevelId);
      startGame();
    }
  } else if (action === "retry-level") {
    restartLevel();
  } else if (action === "restart-level") {
    restartLevel();
  } else if (action === "pause" && state.mode === "playing") {
    showScreen("paused");
  } else if (action === "resume" && state.mode === "paused") {
    showScreen("playing");
  } else if (action === "levels" || action === "instructions") {
    showScreen(action);
  } else if (action === "menu") {
    showScreen("menu");
  }
}

function render(timestamp) {
  const frameDelta = Math.min(timestamp - state.lastFrame, 50);
  state.lastFrame = timestamp;
  const delta = state.mode === "playing" ? frameDelta : 0;
  state.time += delta;
  updateStormStatus();
  updateCountdown(delta);
  updatePlayer(delta);
  updateFilter(delta);
  if (["playing", "paused", "complete", "lost"].includes(state.mode)) {
    drawArena(state.time - state.levelStartTime);
  } else {
    drawBackground(timestamp);
  }
  drawParticles(timestamp, frameDelta);
  drawPlayer();
  window.requestAnimationFrame(render);
}

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => handleAction(button.dataset.action));
});
levelOptions.forEach((option) => {
  option.addEventListener("click", () => selectLevel(option.dataset.level));
});
updateLevelSelection();
updateScoreHud();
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
  if (key === "p" && (state.mode === "playing" || state.mode === "paused")) {
    event.preventDefault();
    showScreen(state.mode === "playing" ? "paused" : "playing");
    return;
  }
  if (key === "r" && ["playing", "paused"].includes(state.mode)) {
    event.preventDefault();
    if (!event.repeat) restartLevel();
    return;
  }
  if (key === "e") {
    event.preventDefault();
    if (!event.repeat) interactWithStation();
    return;
  }
  if (state.mode !== "playing") return;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    event.preventDefault();
  }
  state.keys.add(key);
});
window.addEventListener("keyup", (event) => state.keys.delete(event.key.toLowerCase()));
window.addEventListener("blur", () => state.keys.clear());

resizeCanvas();
window.requestAnimationFrame(render);
