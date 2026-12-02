// Sunpatch Hollow — all drawing. The beds are the hero: big soil
// plots on the left, and the season calendar, seed inventory and
// harvest basket in tidy panels on the right.

import { COLUMNS, ROWS, CROPS, SEASONS, DAYS_PER_SEASON, GOAL_COINS, cropById, seasonForDay, totalDays } from './config.js';
import { growthStage, TOOL_PLANT, TOOL_WATER, TOOL_HARVEST } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const GARDEN_X = 24; const GARDEN_Y = 96;
const PLOT_W = 158; const PLOT_H = 124; const GAP = 12;
const PANEL_X = 896; const PANEL_W = 360;

export function plotRect(index) {
  const col = index % COLUMNS; const row = Math.floor(index / COLUMNS);
  return { x: GARDEN_X + col * (PLOT_W + GAP), y: GARDEN_Y + row * (PLOT_H + GAP), w: PLOT_W, h: PLOT_H };
}
export function seedRowRect(i) { return { x: PANEL_X + 14, y: 258 + i * 35, w: PANEL_W - 28, h: 31 }; }
export function toolRect(i) { return { x: PANEL_X + 14 + i * 112, y: 646, w: 104, h: 44 }; }
export const TOOLS_IN_ORDER = [TOOL_PLANT, TOOL_WATER, TOOL_HARVEST];
export function endDayRect() { return { x: PANEL_X + 14, y: 706, w: 160, h: 52 }; }
export function sellRect() { return { x: PANEL_X + 190, y: 706, w: 152, h: 52 }; }
export function buyRect() { return { x: PANEL_X + 226, y: 222, w: 116, h: 28 }; }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, plot, rect, time) {
  const stage = growthStage(plot);
  const cx = rect.x + rect.w / 2; const base = rect.y + rect.h - 18;
  if (stage === 'empty') {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('empty bed', cx, base - 34); return;
  }
  if (stage === 'weed') {
    ctx.strokeStyle = '#7a8a4d'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath(); ctx.moveTo(cx + i * 12, base);
      ctx.quadraticCurveTo(cx + i * 16, base - 26, cx + i * 20, base - 34 - Math.abs(i) * -3); ctx.stroke();
    }
    ctx.fillStyle = '#5d6b38'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WEEDS', cx, base - 44); return;
  }
  const crop = cropById(plot.cropId);
  const sway = Math.sin(time * 1.4 + rect.x) * 2;
  if (stage === 'seed') {
    ctx.fillStyle = '#e8dcc0';
    for (const dx of [-22, 0, 22]) { ctx.beginPath(); ctx.ellipse(cx + dx, base - 16, 6, 4, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff8e6'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SEEDS', cx, base - 34); return;
  }
  const height = stage === 'sprout' ? 26 : stage === 'young' ? 48 : stage === 'budding' ? 66 : 78;
  ctx.strokeStyle = '#2f7a35'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + sway, base - height / 2, cx + sway * 1.6, base - height); ctx.stroke();
  ctx.fillStyle = crop.leaf;
  const leaves = stage === 'sprout' ? 2 : stage === 'young' ? 4 : 6;
  for (let i = 0; i < leaves; i += 1) {
    const side = i % 2 === 0 ? -1 : 1; const up = 10 + i * (height / (leaves + 1));
    ctx.beginPath();
    ctx.ellipse(cx + side * 14 + sway, base - up, 15, 7, side * 0.6, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 'budding' || stage === 'mature') {
    ctx.fillStyle = crop.fruit;
    const fruits = stage === 'mature' ? 5 : 2;
    for (let i = 0; i < fruits; i += 1) {
      const fx = cx + Math.sin(i * 2.3) * 26 + sway; const fy = base - 22 - (i % 3) * 20;
      ctx.beginPath(); ctx.arc(fx, fy, stage === 'mature' ? 10 : 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(fx - 3, fy - 3, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  }
  ctx.fillStyle = '#20301c'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(crop.name, cx, rect.y + 16);
  if (stage === 'mature') {
    roundRect(ctx, rect.x + rect.w - 62, rect.y + 22, 54, 19, 8); ctx.fillStyle = '#f2b134'; ctx.fill();
    ctx.fillStyle = '#5d3c00'; ctx.font = 'bold 11.5px system-ui, sans-serif';
    ctx.fillText('READY!', rect.x + rect.w - 35, rect.y + 36);
  }
}

function drawGardener(ctx, state, plots, time) {
  const rect = plotRect(state.selectedPlot);
  const gx = rect.x + rect.w - 6; const gy = rect.y + rect.h + 4;
  // A round-hatted gardener standing at the chosen bed.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(gx, gy + 44, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#38618c'; ctx.fillRect(gx - 13, gy + 8, 11, 34); ctx.fillRect(gx + 3, gy + 8, 11, 34);
  ctx.fillStyle = '#e2703a'; roundRect(ctx, gx - 17, gy - 24, 34, 36, 8); ctx.fill();
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(gx, gy - 36, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2b134'; ctx.beginPath(); ctx.ellipse(gx, gy - 46, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(gx - 9, gy - 56, 18, 8);
  if (state.tool === TOOL_WATER) {
    // The watering can, held out over the bed in both hands' reach.
    ctx.strokeStyle = '#f2c49b'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(gx - 10, gy - 14); ctx.lineTo(gx - 40, gy - 8); ctx.stroke();
    ctx.fillStyle = '#2f7fc4';
    roundRect(ctx, gx - 76, gy - 24, 42, 30, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(gx - 76, gy - 18); ctx.lineTo(gx - 94, gy - 6); ctx.lineTo(gx - 76, gy - 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2f7fc4'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(gx - 55, gy - 28, 12, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#bfe0ff';
    const drops = state.splashTimer > 0 ? 5 : 2;
    for (let i = 0; i < drops; i += 1) {
      const dx = -92 + i * 5 + Math.sin(time * 6 + i) * 2; const dy = 2 + ((time * 60 + i * 9) % 20);
      ctx.beginPath(); ctx.arc(gx + dx, gy + dy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#123c5e'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('WATERING CAN', gx - 55, gy - 44);
  } else if (state.tool === TOOL_HARVEST) {
    ctx.fillStyle = '#a9742f'; roundRect(ctx, gx - 62, gy - 2, 38, 24, 5); ctx.fill();
    ctx.fillStyle = '#e23b3b'; ctx.beginPath(); ctx.arc(gx - 48, gy + 2, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(gx - 36, gy + 3, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#7a4f21'; roundRect(ctx, gx - 58, gy - 18, 30, 24, 7); ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    for (const dx of [-50, -42, -34]) { ctx.beginPath(); ctx.arc(gx + dx, gy - 8, 3.4, 0, Math.PI * 2); ctx.fill(); }
  }
}

function drawCalendar(ctx, state) {
  const season = seasonForDay(Math.min(state.day, totalDays()));
  roundRect(ctx, PANEL_X, 76, PANEL_W, 132, 12); ctx.fillStyle = '#fffbeedd'; ctx.fill();
  ctx.fillStyle = '#20301c'; ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`Season Calendar — ${season.name}`, PANEL_X + 14, 104);
  SEASONS.forEach((s, si) => {
    const y = 122 + si * 28;
    ctx.fillStyle = si === season.index ? s.accent : '#c9c2ae';
    roundRect(ctx, PANEL_X + 14, y, 74, 20, 9); ctx.fill();
    ctx.fillStyle = '#20301c'; ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillText(s.name, PANEL_X + 20, y + 14);
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dayNumber = si * DAYS_PER_SEASON + d + 1;
      const cx = PANEL_X + 108 + d * 32;
      ctx.beginPath(); ctx.arc(cx, y + 10, 11, 0, Math.PI * 2);
      ctx.fillStyle = dayNumber < state.day ? '#8fce7a' : dayNumber === state.day ? '#f2b134' : '#e6dfca'; ctx.fill();
      ctx.strokeStyle = dayNumber === state.day ? '#8a5b00' : '#b7ad8f'; ctx.lineWidth = dayNumber === state.day ? 3 : 1; ctx.stroke();
      ctx.fillStyle = '#20301c'; ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), cx, y + 14); ctx.textAlign = 'left';
    }
  });
}

function drawInventories(ctx, state) {
  const season = seasonForDay(Math.min(state.day, totalDays()));
  roundRect(ctx, PANEL_X, 218, PANEL_W, 238, 12); ctx.fillStyle = '#fffbeedd'; ctx.fill();
  ctx.fillStyle = '#20301c'; ctx.font = 'bold 19px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Seed Inventory', PANEL_X + 14, 246);
  const buy = buyRect();
  roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 8); ctx.fillStyle = '#38618c'; ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('BUY SEED (B)', buy.x + buy.w / 2, buy.y + 19); ctx.textAlign = 'left';
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fillStyle = state.selectedCrop === crop.id ? '#ffe9a8' : '#f3edd8'; ctx.fill();
    if (state.selectedCrop === crop.id) { ctx.strokeStyle = '#8a5b00'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(r.x + 16, r.y + 15, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#20301c'; ctx.font = 'bold 13.5px system-ui, sans-serif';
    const bonus = crop.favSeason === season.id ? ' ★bonus' : '';
    ctx.fillText(`${crop.name}  x${state.seeds[crop.id]}`, r.x + 30, r.y + 20);
    ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#5a5340'; ctx.textAlign = 'right';
    ctx.fillText(`${crop.growDays}d · seed ${crop.seedCost}c · sells ${crop.sellPrice}c${bonus}`, r.x + r.w - 8, r.y + 20);
    ctx.textAlign = 'left';
  });
  roundRect(ctx, PANEL_X, 464, PANEL_W, 162, 12); ctx.fillStyle = '#fffbeedd'; ctx.fill();
  ctx.fillStyle = '#20301c'; ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('Harvest Basket', PANEL_X + 14, 492);
  let anyHarvest = false;
  CROPS.forEach((crop, i) => {
    const count = state.harvest[crop.id]; if (count) anyHarvest = true;
    const x = PANEL_X + 14 + (i % 3) * 112; const y = 504 + Math.floor(i / 3) * 54;
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(x + 12, y + 12, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#20301c'; ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`${crop.name.split(' ')[0]}`, x + 24, y + 17);
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`x${count}`, x + 24, y + 38);
  });
  if (!anyHarvest) {
    ctx.fillStyle = '#5a5340'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Empty — harvest gold READY crops into it.', PANEL_X + 14, 612);
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, plots, screen, best, time) {
    const season = seasonForDay(Math.min(state.day, totalDays()));
    ctx.fillStyle = season.sky; ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = season.hill; ctx.fillRect(0, 56, 1280, 744);
    ctx.fillStyle = '#6aa84f';
    for (let x = 0; x < 1280; x += 46) ctx.fillRect(x, 640 + ((x * 7) % 26), 26, 160);
    // Top bar
    ctx.fillStyle = '#20301c'; ctx.fillRect(0, 0, 1280, 64);
    ctx.fillStyle = '#fffbe8'; ctx.font = 'bold 27px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('SUNPATCH HOLLOW', 24, 42);
    ctx.font = 'bold 19px system-ui, sans-serif'; ctx.fillStyle = '#f2c230';
    ctx.fillText(`Coins ${state.coins}c   Earned ${state.earned}c / Goal ${GOAL_COINS}c`, 360, 40);
    ctx.fillStyle = '#fffbe8';
    ctx.fillText(`${season.name} — Day ${Math.min(state.day, totalDays())} of ${totalDays()}`, 986, 40);
    // Beds
    plots.forEach((plot, i) => {
      const r = plotRect(i);
      const wet = plot.moisture >= 55; const dry = plot.moisture < 30;
      roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 12);
      ctx.fillStyle = i === state.selectedPlot ? '#f2b134' : '#7a5a34'; ctx.fill();
      roundRect(ctx, r.x, r.y, r.w, r.h, 9);
      ctx.fillStyle = wet ? '#5d4026' : dry ? '#9a7648' : '#7d5c33'; ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      for (let line = 1; line < 4; line += 1) ctx.fillRect(r.x + 10, r.y + line * 28, r.w - 20, 3);
      drawCrop(ctx, plot, r, time + i);
      // Moisture meter
      ctx.fillStyle = '#20301c'; ctx.fillRect(r.x + 10, r.y + r.h - 10, r.w - 20, 5);
      ctx.fillStyle = plot.moisture >= 30 ? '#4aa3df' : '#e05252';
      ctx.fillRect(r.x + 10, r.y + r.h - 10, (r.w - 20) * (plot.moisture / 100), 5);
      if (state.splash === i && state.splashTimer > 0) {
        ctx.fillStyle = 'rgba(140,200,255,0.28)';
        roundRect(ctx, r.x + 8, r.y + 8, r.w - 16, r.h - 16, 9); ctx.fill();
      }
    });
    drawGardener(ctx, state, plots, time);
    drawCalendar(ctx, state);
    drawInventories(ctx, state);
    // Tools + day controls
    roundRect(ctx, PANEL_X, 634, PANEL_W, 134, 12); ctx.fillStyle = '#20301cee'; ctx.fill();
    const toolLabels = ['PLANT (Q)', 'WATER (W)', 'HARVEST (E)'];
    TOOLS_IN_ORDER.forEach((tool, i) => {
      const r = toolRect(i);
      roundRect(ctx, r.x, r.y, r.w, r.h, 9);
      ctx.fillStyle = state.tool === tool ? '#f2b134' : '#4a5d43'; ctx.fill();
      ctx.fillStyle = state.tool === tool ? '#20301c' : '#fffbe8';
      ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(toolLabels[i], r.x + r.w / 2, r.y + 27); ctx.textAlign = 'left';
    });
    const end = endDayRect(); const sell = sellRect();
    roundRect(ctx, end.x, end.y, end.w, end.h, 10); ctx.fillStyle = '#e2703a'; ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('END DAY (N)', end.x + end.w / 2, end.y + 32);
    roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 10); ctx.fillStyle = '#3f9e57'; ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText('SELL ALL (S)', sell.x + sell.w / 2, sell.y + 32); ctx.textAlign = 'left';
    // Message bar
    roundRect(ctx, 24, 656, 848, 118, 12); ctx.fillStyle = '#fffbeee6'; ctx.fill();
    ctx.fillStyle = '#20301c'; ctx.font = 'bold 17px system-ui, sans-serif';
    wrapText(ctx, state.message, 42, 688, 812, 22);
    ctx.font = '13.5px system-ui, sans-serif'; ctx.fillStyle = '#5a5340';
    ctx.fillText('Click a bed to use your tool · 1-6 choose a seed · Q/W/E tools · B buy seed · S sell · N end day', 42, 756);
    if (screen === SCREEN_TITLE) drawOverlay(state, best, 'title');
    if (screen === SCREEN_OVER) drawOverlay(state, best, 'over');
  }
  function wrapText(context, text, x, y, maxWidth, lineHeight) {
    const words = String(text).split(' '); let line = ''; let yy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (context.measureText(test).width > maxWidth && line) { context.fillText(line, x, yy); line = word; yy += lineHeight; }
      else line = test;
    }
    if (line) context.fillText(line, x, yy);
  }
  function drawOverlay(state, best, kind) {
    ctx.fillStyle = 'rgba(24,36,20,0.62)'; ctx.fillRect(0, 64, 896, 576);
    roundRect(ctx, 150, 190, 600, 280, 18); ctx.fillStyle = '#fffbe8'; ctx.fill();
    ctx.fillStyle = '#20301c'; ctx.textAlign = 'center';
    if (kind === 'title') {
      ctx.font = 'bold 40px system-ui, sans-serif'; ctx.fillText('SUNPATCH HOLLOW', 450, 258);
      ctx.font = '19px system-ui, sans-serif'; ctx.textAlign = 'left';
      wrapText(ctx, 'Plant seeds, keep the soil wet, harvest at gold READY and sell in the season that loves each crop. Earn 220c in one 21-day year.', 190, 300, 520, 26);
      ctx.font = 'bold 21px system-ui, sans-serif'; ctx.fillStyle = '#b3541e'; ctx.textAlign = 'center';
      ctx.fillText('Press Enter or click a bed to start gardening', 450, 424);
    } else {
      ctx.font = 'bold 38px system-ui, sans-serif';
      ctx.fillText(state.won ? 'A GOLDEN YEAR!' : 'THE YEAR ENDS', 450, 258);
      ctx.font = '19px system-ui, sans-serif'; ctx.textAlign = 'left';
      wrapText(ctx, `You earned ${state.earned}c of the ${GOAL_COINS}c goal, harvested ${state.harvestedTotal} crops and sold ${state.soldTotal}. Best year so far: ${best}c.`, 190, 302, 520, 26);
      ctx.font = 'bold 21px system-ui, sans-serif'; ctx.fillStyle = '#b3541e'; ctx.textAlign = 'center';
      ctx.fillText('Press Enter to garden a new year', 450, 424);
    }
    ctx.textAlign = 'left';
  }
  return { draw };
}
