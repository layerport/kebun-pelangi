// input.js — mouse clicks on the canvas + keyboard play.
// Every click routes through the same action the toolbar buttons use,
// so scripted play-tests and real players do exactly the same thing.
import { GRID_COLS, GRID_ROWS, CROPS } from './config.js';
import { plotFromPoint } from './render.js';
import { plantSeed, waterPlot, harvestPlot } from './crops.js';
import { playPlant, playWater, playHarvest, playError } from './sound.js';

// Keys 1-6 follow the seed rack's display order (CROPS order).
const CROP_KEYS = CROPS.map((c) => c.id);
const PLANT_ICONS = ['🍅', '🥕', '🎃', '🍓', '🌽', '🌻'];

export function useToolOnPlot(game, r, c) {
  const { state } = game;
  let msg;
  let sound = playError;
  if (state.tool === 'seed') {
    msg = plantSeed(state, r, c);
    if (PLANT_ICONS.some((icon) => msg.startsWith(icon))) sound = playPlant;
  } else if (state.tool === 'water') {
    msg = waterPlot(state, r, c);
    if (msg.startsWith('💧')) sound = playWater;
  } else {
    msg = harvestPlot(state, r, c);
    if (msg.startsWith('🧺') || msg.startsWith('🎉')) sound = playHarvest;
  }
  sound();
  game.setMessage(msg);
  game.refresh();
  return msg;
}

export function attachInput(game) {
  const canvas = document.getElementById('garden');

  canvas.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
    game.state.hover = plotFromPoint(px, py);
  });
  canvas.addEventListener('mouseleave', () => { game.state.hover = null; });
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
    const hit = plotFromPoint(px, py);
    if (hit) {
      game.state.cursor = { r: hit.r, c: hit.c };
      useToolOnPlot(game, hit.r, hit.c);
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) return;
    const k = ev.key.toLowerCase();
    if (k >= '1' && k <= '6') {
      game.selectCrop(CROP_KEYS[Number(k) - 1]);
      game.setTool('seed');
      return;
    }
    if (k === 'w') { game.setTool('water'); return; }
    if (k === 'e') { game.setTool('harvest'); return; }
    if (k === ' ') { ev.preventDefault(); game.endDay(); return; }
    if (k === 'h') { game.toggleHelp(); return; }
    if (k === 'm') { game.toggleSound(); return; }
    if (k === 'r') { game.restart(); return; }
    const cur = game.state.cursor;
    if (k === 'arrowleft') { cur.c = Math.max(0, cur.c - 1); game.refresh(); }
    if (k === 'arrowright') { cur.c = Math.min(GRID_COLS - 1, cur.c + 1); game.refresh(); }
    if (k === 'arrowup') { cur.r = Math.max(0, cur.r - 1); game.refresh(); }
    if (k === 'arrowdown') { cur.r = Math.min(GRID_ROWS - 1, cur.r + 1); game.refresh(); }
    if (k === 'enter') { useToolOnPlot(game, cur.r, cur.c); }
  });

  // Toolbar buttons: same actions as the keys.
  document.querySelectorAll('#tool-row .tool').forEach((btn) => {
    btn.addEventListener('click', () => game.setTool(btn.dataset.tool));
  });
}
