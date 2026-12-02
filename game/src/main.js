// Sunpatch Hollow — boot, the click and key routing, and screen flow.
// Title -> garden -> year end, with ?shot= scenes for screenshots
// and ?seed=N for a fixed garden.

import { CROPS, BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createGarden, TOOL_PLANT, TOOL_WATER, TOOL_HARVEST } from './world.js';
import { createInput, canvasPoint } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, plotRect, seedRowRect, toolRect, TOOLS_IN_ORDER, endDayRect, sellRect, buyRect } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261201;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private mode */ }
}
function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

if (shotName) {
  const garden = createGarden(createRandom(seed));
  const renderer = createRenderer(canvas);
  const scene = stageShot(shotName, garden);
  let painted = 0;
  const paint = () => {
    renderer.draw(garden.state, garden.plots, scene.screen, scene.best, 2.4);
    painted += 1;
    if (painted < 3) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  let garden = createGarden(createRandom(Math.floor(Math.random() * 4294967296)));
  const renderer = createRenderer(canvas);
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();

  function announce() { status.textContent = garden.state.message; }
  function startYear() {
    garden = createGarden(createRandom(Math.floor(Math.random() * 4294967296)));
    screen = SCREEN_PLAY;
    audio.unlock();
    announce();
  }

  function handleClick(point) {
    if (screen !== SCREEN_PLAY) { startYear(); return; }
    const state = garden.state;
    for (let i = 0; i < garden.plots.length; i += 1) {
      if (inside(point, plotRect(i))) {
        const before = state.tool;
        if (garden.actOnPlot(i)) {
          if (before === TOOL_PLANT) audio.plant();
          else if (before === TOOL_WATER) audio.water();
          else audio.harvest();
        }
        announce(); return;
      }
    }
    CROPS.forEach((crop, i) => {
      if (inside(point, seedRowRect(i))) { state.selectedCrop = crop.id; state.tool = TOOL_PLANT; announce(); }
    });
    TOOLS_IN_ORDER.forEach((tool, i) => {
      if (inside(point, toolRect(i))) state.tool = tool;
    });
    if (inside(point, buyRect())) { if (garden.buySeed()) audio.plant(); announce(); }
    if (inside(point, sellRect())) { if (garden.sellHarvest()) audio.sell(); announce(); }
    if (inside(point, endDayRect())) {
      garden.endDay(); audio.day();
      if (garden.state.over) { screen = SCREEN_OVER; if (garden.state.earned > best) { best = garden.state.earned; saveBest(best); } }
      announce();
    }
  }

  function handleKey(key) {
    const state = garden.state;
    if (key === 'enter' && screen !== SCREEN_PLAY) { startYear(); return; }
    if (screen !== SCREEN_PLAY) return;
    if (key >= '1' && key <= '6') {
      const crop = CROPS[Number(key) - 1];
      if (crop) { state.selectedCrop = crop.id; state.tool = TOOL_PLANT; }
    }
    if (key === 'q') state.tool = TOOL_PLANT;
    if (key === 'w') state.tool = TOOL_WATER;
    if (key === 'e') state.tool = TOOL_HARVEST;
    if (key === 'b' && garden.buySeed()) audio.plant();
    if (key === 's' && garden.sellHarvest()) audio.sell();
    if (key === 'n') {
      garden.endDay(); audio.day();
      if (garden.state.over) { screen = SCREEN_OVER; if (garden.state.earned > best) { best = garden.state.earned; saveBest(best); } }
    }
    announce();
  }

  canvas.addEventListener('pointerdown', (event) => {
    // createInput also queues clicks; this direct route keeps a
    // click feeling instant, and the queue is drained unused below.
    handleClick(canvasPoint(canvas, event));
  });

  function frame(now) {
    requestAnimationFrame(frame);
    input.takeClicks();
    for (const key of input.takeKeys()) handleKey(key);
    if (garden.state.splashTimer > 0) garden.state.splashTimer = Math.max(0, garden.state.splashTimer - 1 / 60);
    if (garden.state.messageTimer > 0) garden.state.messageTimer = Math.max(0, garden.state.messageTimer - 1 / 60);
    renderer.draw(garden.state, garden.plots, screen, best, now / 1000);
  }
  announce();
  requestAnimationFrame(frame);
}
