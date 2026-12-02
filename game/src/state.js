// state.js — the garden's saved state: coins, day, plots, inventories.
// A plot: { crop: cropId|null, growth: 0..days (in day-steps), moisture: 0..100, dryDays: n }
import { GRID_COLS, GRID_ROWS, START_COINS, START_SEEDS, CROPS } from './config.js';

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 45, dryDays: 0 };
}

export function createState() {
  const plots = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const row = [];
    for (let c = 0; c < GRID_COLS; c++) row.push(emptyPlot());
    plots.push(row);
  }
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = START_SEEDS[crop.id] || 0;
    harvest[crop.id] = 0;
  }
  return {
    day: 1,
    coins: START_COINS,
    plots,
    seeds,
    harvest,
    totalHarvested: 0,
    totalEarned: 0,
    selectedCrop: 'wortel',
    tool: 'water',
    hover: null, // {r, c} plot under the cursor
    cursor: { r: 0, c: 0 }, // keyboard cursor
    message: 'Selamat datang di Kebun Pelangi!',
    log: ['🌱 Kebun baru dibuka! Tanam benih wortel dulu, yuk.'],
    over: false,
    won: false,
  };
}

export function plotAt(state, r, c) {
  if (r < 0 || r >= GRID_ROWS || c < 0 || c >= GRID_COLS) return null;
  return state.plots[r][c];
}

export function countPlanted(state) {
  let n = 0;
  for (const row of state.plots) for (const p of row) if (p.crop) n++;
  return n;
}

export function countMature(state) {
  let n = 0;
  for (const row of state.plots) for (const p of row) {
    if (p.crop && p.growth >= cropDays(p.crop)) n++;
  }
  return n;
}

export function cropDays(cropId) {
  const crop = CROPS.find((c) => c.id === cropId);
  return crop ? crop.days : 1;
}
