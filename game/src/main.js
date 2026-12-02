// main.js — the boot wiring of Kebun Pelangi.
// Builds one `game` object from state + crops + calendar + sound + render
// + input + hud, runs the animation loop, and exposes the game on
// window.__kebun so play-tests can drive the real game functions.
import { createState } from './state.js';
import { cropById } from './config.js';
import { endDay, sellAll, buySeed } from './crops.js';
import { drawGarden } from './render.js';
import { attachInput, useToolOnPlot } from './input.js';
import { renderHud } from './hud.js';
import {
  toggleMute, isMuted, startMusic, stopMusic,
  playCoin, playDay, playError, playWin,
} from './sound.js';

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const toastEl = document.getElementById('toast');
const statusEl = document.getElementById('status-text');
const helpEl = document.getElementById('help');

let toastTimer = null;
const anim = { time: 0 };

function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

const game = {
  state: createState(),

  refresh() {
    renderHud(this.state, this);
    statusEl.textContent = this.state.message;
    drawGarden(ctx, this.state, anim);
  },

  setMessage(msg) {
    this.state.message = msg;
    statusEl.textContent = msg;
    showToast(msg);
  },

  selectCrop(cropId) {
    const crop = cropById(cropId);
    if (!crop) return;
    this.state.selectedCrop = cropId;
    this.setTool('seed');
    this.setMessage(`${crop.icon} Benih ${crop.name} dipilih — klik petak kosong untuk menanam.`);
    this.refresh();
  },

  setTool(tool) {
    this.state.tool = tool;
    this.refresh();
  },

  useTool(r, c) {
    return useToolOnPlot(this, r, c);
  },

  endDay() {
    const msg = endDay(this.state);
    playDay();
    this.setMessage(msg);
    if (this.state.won) playWin();
    this.refresh();
    return msg;
  },

  sell() {
    const before = this.state.coins;
    const msg = sellAll(this.state);
    if (this.state.coins > before) playCoin();
    else playError();
    this.setMessage(msg);
    this.refresh();
    return msg;
  },

  buySeed(cropId) {
    const before = this.state.coins;
    const msg = buySeed(this.state, cropId);
    if (this.state.coins < before) playCoin();
    else playError();
    this.setMessage(msg);
    this.refresh();
    return msg;
  },

  toggleHelp() {
    helpEl.classList.toggle('hidden');
  },

  toggleSound() {
    const muted = toggleMute();
    document.getElementById('btn-sound').textContent = muted ? '🔇 Senyap' : '🔊 Suara';
    this.setMessage(muted ? '🔇 Suara dimatikan.' : '🔊 Suara dinyalakan.');
    this.refresh();
  },

  restart() {
    stopMusic();
    this.state = createState();
    this.refresh();
    this.setMessage('🌱 Kebun baru dibuka! Tanam benih wortel dulu, yuk.');
    startMusic();
  },
};

function wireButtons() {
  document.getElementById('btn-endday').addEventListener('click', () => game.endDay());
  document.getElementById('btn-sell').addEventListener('click', () => game.sell());
  document.getElementById('btn-sound').addEventListener('click', () => game.toggleSound());
  document.getElementById('btn-help').addEventListener('click', () => game.toggleHelp());
  document.getElementById('btn-close-help').addEventListener('click', () => game.toggleHelp());
}

function gameLoop(now) {
  anim.time = now;
  drawGarden(ctx, game.state, anim);
  requestAnimationFrame(gameLoop);
}

function boot() {
  wireButtons();
  attachInput(game);
  game.refresh();
  // Music starts on the first user gesture (browser autoplay rule);
  // until then the game is fully playable, just silent.
  document.addEventListener('pointerdown', () => startMusic(), { once: true });
  document.addEventListener('keydown', () => startMusic(), { once: true });
  requestAnimationFrame(gameLoop);
  // Debug/play-test handle: the same game object the UI drives.
  window.__kebun = game;
  window.__kebunMuted = isMuted;
}

boot();
