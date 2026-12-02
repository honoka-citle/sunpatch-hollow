// Mouse and keyboard input: click a bed to use the tool in hand,
// click the side panels to choose seeds and tools, and use the
// number keys, Q / W / E tools, B buy, S sell and N for the next day.

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (VIEW_HEIGHT / rect.height),
  };
}

export function createInput(canvas) {
  const clicks = [];
  const keys = [];
  canvas.addEventListener('pointerdown', (event) => {
    clicks.push(canvasPoint(canvas, event));
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.push(event.key.toLowerCase());
  });
  return {
    takeClicks() { return clicks.splice(0, clicks.length); },
    takeKeys() { return keys.splice(0, keys.length); },
  };
}
