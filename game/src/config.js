// Sunpatch Hollow — the numbers of the garden.
// Crops pay off on different schedules, each season favours different
// crops, and a season is seven days. Three seasons make one year.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const FIXED_STEP = 1 / 60;

export const COLUMNS = 5;
export const ROWS = 4;
export const PLOT_COUNT = COLUMNS * ROWS;

export const DAYS_PER_SEASON = 7;
export const GOAL_COINS = 220;
export const START_COINS = 36;

export const SEASONS = [
  { id: 'spring', name: 'Spring', sky: '#bfe6f2', hill: '#8fce7a', accent: '#e58bb1' },
  { id: 'summer', name: 'Summer', sky: '#a8dcff', hill: '#71bd5e', accent: '#f2b134' },
  { id: 'autumn', name: 'Autumn', sky: '#f6cf9a', hill: '#c99a52', accent: '#d96f32' },
];

// growDays: overnight growth steps needed. seedCost buys one seed.
// sellPrice is per harvested crop; a crop sold in its favourite
// season earns the seasonal bonus on top.
export const CROPS = [
  { id: 'pipkin', name: 'Pipkin Radish', growDays: 2, seedCost: 3, sellPrice: 9, favSeason: 'spring', leaf: '#4fae4a', fruit: '#ef6f9c', startSeeds: 4 },
  { id: 'sunberry', name: 'Sunberry', growDays: 3, seedCost: 5, sellPrice: 18, favSeason: 'summer', leaf: '#3f9e57', fruit: '#e23b3b', startSeeds: 3 },
  { id: 'ember', name: 'Ember Pepper', growDays: 4, seedCost: 6, sellPrice: 27, favSeason: 'summer', leaf: '#357f43', fruit: '#f06423', startSeeds: 2 },
  { id: 'moonbean', name: 'Moonbean', growDays: 4, seedCost: 7, sellPrice: 31, favSeason: 'autumn', leaf: '#5d8f6a', fruit: '#7d6fd0', startSeeds: 2 },
  { id: 'honeymaize', name: 'Honeymaize', growDays: 5, seedCost: 8, sellPrice: 40, favSeason: 'autumn', leaf: '#6aa84f', fruit: '#f2c230', startSeeds: 2 },
  { id: 'cloudmelon', name: 'Cloudmelon', growDays: 6, seedCost: 10, sellPrice: 58, favSeason: 'spring', leaf: '#4c9950', fruit: '#9fd8a4', startSeeds: 1 },
];

export const SEASON_BONUS = 1.5;
export const RAIN_CHANCE = 0.28;
export const WEED_CHANCE = 0.16;
export const BEST_KEY = 'sunpatch-hollow-best';

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) || CROPS[0];
}

export function seasonForDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { ...SEASONS[index], index, dayInSeason: day - index * DAYS_PER_SEASON };
}

export function totalDays() {
  return DAYS_PER_SEASON * SEASONS.length;
}
