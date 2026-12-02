// Sunpatch Hollow — garden state and its rules.
// Soil moisture carries between days: a watered bed grows overnight,
// a dry bed waits. That one carry-over is the heart of every choice:
// water today, plant for the season, or harvest and sell now?

import { COLUMNS, ROWS, CROPS, START_COINS, GOAL_COINS, RAIN_CHANCE, WEED_CHANCE, SEASON_BONUS, cropById, seasonForDay, totalDays } from './config.js';

export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';

export function plotIndex(column, row) { return row * COLUMNS + column; }

export function growthStage(plot) {
  if (!plot.cropId) return plot.weed ? 'weed' : 'empty';
  const crop = cropById(plot.cropId);
  if (plot.growth >= crop.growDays) return 'mature';
  if (plot.growth === 0) return 'seed';
  if (plot.growth / crop.growDays < 0.45) return 'sprout';
  if (plot.growth / crop.growDays < 0.8) return 'young';
  return 'budding';
}

export function createGarden(random) {
  const plots = [];
  for (let i = 0; i < COLUMNS * ROWS; i += 1) {
    plots.push({ cropId: null, growth: 0, moisture: 35, weed: false });
  }
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) { seeds[crop.id] = crop.startSeeds; harvest[crop.id] = 0; }

  const state = {
    day: 1, coins: START_COINS, earned: START_COINS,
    tool: TOOL_WATER, selectedCrop: CROPS[0].id, selectedPlot: 7,
    seeds, harvest, harvestedTotal: 0, soldTotal: 0,
    message: 'Pick a seed, click a bed to plant, then water it well.',
    messageTimer: 8, over: false, won: false,
    splash: -1, splashTimer: 0, rainToday: false, lastNight: '',
  };

  function plotAt(index) { return plots[index]; }

  function plant(index) {
    const plot = plotAt(index);
    if (!plot || plot.cropId || plot.weed) return false;
    if (state.seeds[state.selectedCrop] <= 0) {
      state.message = `No ${cropById(state.selectedCrop).name} seeds left — press B to buy one.`;
      state.messageTimer = 4; return false;
    }
    state.seeds[state.selectedCrop] -= 1;
    plot.cropId = state.selectedCrop; plot.growth = 0;
    state.message = `${cropById(plot.cropId).name} planted. It needs water tonight.`;
    state.messageTimer = 4; return true;
  }

  function water(index) {
    const plot = plotAt(index);
    if (!plot) return false;
    plot.moisture = 100;
    state.splash = index; state.splashTimer = 0.55;
    state.message = plot.cropId ? 'Watered deep — this bed will grow tonight.' : 'Watered the soil. Moist soil is ready for seeds.';
    state.messageTimer = 3; return true;
  }

  function harvestPlot(index) {
    const plot = plotAt(index);
    if (!plot) return false;
    if (plot.weed) {
      plot.weed = false;
      state.message = 'Weeds cleared. The bed is ready again.';
      state.messageTimer = 3; return true;
    }
    if (!plot.cropId || growthStage(plot) !== 'mature') return false;
    state.harvest[plot.cropId] += 1; state.harvestedTotal += 1;
    state.message = `Harvested a ${cropById(plot.cropId).name}! Sell it with S.`;
    state.messageTimer = 4;
    plot.cropId = null; plot.growth = 0; return true;
  }

  function actOnPlot(index) {
    state.selectedPlot = index;
    if (state.tool === TOOL_PLANT) return plant(index);
    if (state.tool === TOOL_WATER) return water(index);
    return harvestPlot(index);
  }

  function buySeed() {
    const crop = cropById(state.selectedCrop);
    if (state.coins < crop.seedCost) {
      state.message = `Not enough coins for a ${crop.name} seed (${crop.seedCost}c). Sell a harvest first.`;
      state.messageTimer = 4; return false;
    }
    state.coins -= crop.seedCost; state.seeds[crop.id] += 1;
    state.message = `Bought a ${crop.name} seed for ${crop.seedCost}c.`;
    state.messageTimer = 3; return true;
  }

  function sellHarvest() {
    const season = seasonForDay(state.day);
    let coins = 0; let sold = 0;
    for (const crop of CROPS) {
      const count = state.harvest[crop.id];
      if (!count) continue;
      const price = crop.favSeason === season.id ? Math.round(crop.sellPrice * SEASON_BONUS) : crop.sellPrice;
      coins += price * count; sold += count; state.harvest[crop.id] = 0;
    }
    if (!sold) { state.message = 'Nothing in the harvest basket yet — mature crops glow gold.'; state.messageTimer = 4; return false; }
    state.coins += coins; state.earned += coins; state.soldTotal += sold;
    state.message = `Sold ${sold} crops for ${coins}c${season ? '' : ''}. ${cropBonusNote(season)}`;
    state.messageTimer = 5; return true;
  }

  function cropBonusNote(season) {
    const favoured = CROPS.filter((crop) => crop.favSeason === season.id).map((crop) => crop.name).join(' & ');
    return `${season.name} pays a bonus for ${favoured}.`;
  }

  function endDay() {
    if (state.over) return;
    let grew = 0; let ready = 0; let thirsty = 0;
    for (const plot of plots) {
      if (!plot.cropId) continue;
      if (plot.moisture >= 30) {
        plot.growth += 1; grew += 1;
        if (growthStage(plot) === 'mature') ready += 1;
      } else thirsty += 1;
      plot.moisture = Math.max(0, plot.moisture - 38);
    }
    state.rainToday = random.chance(RAIN_CHANCE);
    if (state.rainToday) for (const plot of plots) plot.moisture = Math.min(100, plot.moisture + 55);
    for (const plot of plots) {
      if (!plot.cropId && !plot.weed && random.chance(WEED_CHANCE * 0.4)) plot.weed = true;
    }
    state.day += 1;
    const season = seasonForDay(Math.min(state.day, totalDays()));
    state.lastNight = `Night: ${grew} beds grew, ${ready} ready to harvest${thirsty ? `, ${thirsty} too dry` : ''}${state.rainToday ? ' — rain soaked every bed!' : ''}.`;
    state.message = state.day > totalDays()
      ? 'The year is over.'
      : `${season.name}, day ${season.dayInSeason}. ${state.lastNight}`;
    state.messageTimer = 7;
    if (state.day > totalDays()) {
      state.over = true;
      state.won = state.earned >= GOAL_COINS;
    }
  }

  return { state, plots, plant, water, harvestPlot, actOnPlot, buySeed, sellHarvest, endDay };
}
