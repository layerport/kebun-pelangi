// input.js — mouse dan keyboard untuk Kebun Pelangi.
// Klik petak memakai alat yang sedang di tangan; keyboard: 1–6 pilih benih,
// W siram, E panen, Spasi akhiri hari, panah + Enter, H bantuan, M suara, R baru.
import { CROPS } from './config.js';
import { plotFromPoint } from './render.js';
import { plantSeed, waterPlot, harvestPlot } from './crops.js';
import { playPlant, playWater, playHarvest, playError } from './sound.js';

/** Pakai alat yang sedang aktif pada petak (r, c). Kembalikan true bila berhasil. */
export function useToolOnPlot(game, r, c) {
  const state = game.state;
  if (state.over) {
    game.setMessage('Kebun ini sudah selesai — tekan R untuk membuka kebun baru.');
    return false;
  }
  let result;
  let sound;
  if (state.tool === 'seed') {
    result = plantSeed(state, r, c);
    sound = result.ok ? playPlant : playError;
  } else if (state.tool === 'harvest') {
    result = harvestPlot(state, r, c);
    sound = result.ok ? playHarvest : playError;
  } else {
    result = waterPlot(state, r, c);
    sound = result.ok ? playWater : playError;
  }
  sound();
  game.setMessage(result.msg);
  game.refresh();
  return result.ok;
}

/** Posisi klik di canvas diubah ke koordinat canvas (memperhitungkan skala CSS). */
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

/** Pasang semua pendengar input sekali saat game dinyalakan. */
export function attachInput(game) {
  const canvas = document.getElementById('garden');

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    const plot = plotFromPoint(point.x, point.y);
    if (JSON.stringify(plot) !== JSON.stringify(game.state.hover)) {
      game.state.hover = plot;
    }
  });
  canvas.addEventListener('mouseleave', () => {
    game.state.hover = null;
  });
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    const plot = plotFromPoint(point.x, point.y);
    if (plot) game.useTool(plot.r, plot.c);
  });

  document.addEventListener('keydown', (event) => {
    const state = game.state;
    const key = event.key;
    if (key >= '1' && key <= '6') {
      const crop = CROPS[Number(key) - 1];
      if (crop) game.selectCrop(crop.id);
      return;
    }
    if (key === 'w' || key === 'W') {
      game.setTool('water');
      game.setMessage('💧 Kaleng siram di tangan — klik tanaman untuk menyiram.');
      return;
    }
    if (key === 'e' || key === 'E') {
      game.setTool('harvest');
      game.setMessage('🧺 Keranjang panen di tangan — klik tanaman matang untuk memanen.');
      return;
    }
    if (key === ' ') {
      event.preventDefault();
      game.endDay();
      return;
    }
    if (key === 'h' || key === 'H') {
      game.toggleHelp();
      return;
    }
    if (key === 'm' || key === 'M') {
      game.toggleSound();
      return;
    }
    if (key === 'r' || key === 'R') {
      game.restart();
      return;
    }
    if (key === 'Enter') {
      game.useTool(state.cursor.r, state.cursor.c);
      return;
    }
    const moves = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
    };
    const move = moves[key];
    if (move) {
      event.preventDefault();
      state.cursor.r = Math.max(0, Math.min(3, state.cursor.r + move[0]));
      state.cursor.c = Math.max(0, Math.min(5, state.cursor.c + move[1]));
      state.hover = { r: state.cursor.r, c: state.cursor.c };
      game.refresh();
    }
  });
}
