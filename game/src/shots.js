// Deterministic screenshot scenes for ?shot=cover|spring|harvest|end.
// Each scene plays the garden's own rules — plant, water, end the
// day, harvest — so every stage, coin and basket count on screen is
// one a player could honestly reach.

import { SCREEN_PLAY, SCREEN_OVER } from './render.js';
import { TOOL_WATER, TOOL_HARVEST, TOOL_PLANT } from './world.js';

function plantRow(garden, indexes, cropId) {
  garden.state.selectedCrop = cropId;
  garden.state.tool = TOOL_PLANT;
  for (const index of indexes) garden.actOnPlot(index);
}

function clearWeeds(garden) {
  garden.state.tool = TOOL_HARVEST;
  garden.plots.forEach((plot, index) => { if (plot.weed) garden.actOnPlot(index); });
}

function waterAll(garden, indexes) {
  garden.state.tool = TOOL_WATER;
  for (const index of indexes) garden.actOnPlot(index);
}

function growGarden(garden) {
  // A first planting across the beds, at staggered times so the
  // cover shows seeds, sprouts, young plants and mature crops at once.
  plantRow(garden, [0, 1, 2], 'pipkin');
  plantRow(garden, [5, 6], 'sunberry');
  waterAll(garden, [0, 1, 2, 5, 6]);
  garden.endDay();
  plantRow(garden, [10, 11], 'ember');
  plantRow(garden, [3], 'honeymaize');
  waterAll(garden, [0, 1, 2, 5, 6, 10, 11, 3]);
  garden.endDay();
  plantRow(garden, [7, 12], 'moonbean');
  plantRow(garden, [15], 'cloudmelon');
  plantRow(garden, [17, 18], 'pipkin');
  waterAll(garden, [7, 12, 15, 17, 18, 5, 10]);
  clearWeeds(garden);
  garden.state.tool = TOOL_WATER;
}

export function stageShot(name, garden) {
  const state = garden.state;
  if (name === 'spring') {
    plantRow(garden, [0, 1, 5], 'pipkin');
    plantRow(garden, [6, 10], 'sunberry');
    waterAll(garden, [0, 1, 5, 6]);
    garden.endDay();
    plantRow(garden, [2], 'cloudmelon');
    clearWeeds(garden);
    garden.state.tool = TOOL_WATER;
    garden.actOnPlot(6);
    state.selectedPlot = 6;
    state.message = 'Spring, day 2: the Pipkin Radishes sprouted overnight. The watering can is in hand — wet beds grow, dry beds wait.';
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'harvest') {
    growGarden(garden);
    garden.endDay();
    waterAll(garden, [10, 11, 3, 7, 12, 15]);
    garden.endDay();
    // Harvest the two fastest beds honestly, then sell nothing yet:
    // the basket on screen should be visibly full.
    state.tool = TOOL_HARVEST;
    for (const index of [0, 1, 2, 5]) garden.actOnPlot(index);
    clearWeeds(garden);
    state.tool = TOOL_WATER;
    state.selectedPlot = 11;
    garden.actOnPlot(11);
    state.message = 'Harvest morning: gold READY crops filled the basket. Sell in a crop\'s favourite season for a 1.5x bonus.';
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    growGarden(garden);
    for (let d = 0; d < 16; d += 1) {
      waterAll(garden, garden.plots.map((plot, i) => i).filter((i) => garden.plots[i].cropId));
      garden.endDay();
      state.tool = TOOL_HARVEST;
      garden.plots.forEach((plot, i) => { if (plot.cropId) garden.actOnPlot(i); });
      garden.sellHarvest();
      // Replant a few beds so the year never sits empty.
      plantRow(garden, [0, 6, 12], 'moonbean');
      plantRow(garden, [4, 9], 'honeymaize');
      if (state.over) break;
    }
    while (!state.over) garden.endDay();
    clearWeeds(garden);
    state.tool = TOOL_WATER;
    state.selectedPlot = 7;
    state.message = 'The year is over.';
    return { screen: SCREEN_OVER, best: state.earned };
  }
  // cover: the full garden mid-season
  growGarden(garden);
  state.selectedPlot = 6;
  state.tool = TOOL_WATER;
  garden.actOnPlot(6);
  state.splashTimer = 0.5;
  state.message = 'Late Spring in Sunpatch Hollow: beds at every stage — fresh seeds, sprouts, budding peppers and gold READY radishes. Water today, harvest tomorrow.';
  return { screen: SCREEN_PLAY, best: 0 };
}
