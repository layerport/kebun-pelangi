// hud.js — memperbarui semua panel di luar canvas: bilah atas, alat,
// rak benih, panen & pasar, toko, dan jurnal kebun. Kalender musim
// digambar oleh calendar.js dan dipanggil dari sini.
import {
  CROPS, cropById, seasonOfDay, weatherOfDay, GOAL_HARVESTS,
} from './config.js';
import { renderCalendar } from './calendar.js';
import { priceOf, isSeasonFavorite } from './crops.js';

const HAND_LABELS = {
  seed: (state) => `🌱 Benih ${cropById(state.selectedCrop).name}`,
  water: () => '💧 Kaleng Siram',
  harvest: () => '🧺 Keranjang Panen',
};

let toolsWired = false;

/** Pasang klik tombol alat sekali saja (tombolnya tidak pernah dibuat ulang). */
function wireToolsOnce(game) {
  if (toolsWired) return;
  toolsWired = true;
  document.querySelectorAll('#tool-row .tool').forEach((btn) => {
    btn.addEventListener('click', () => game.setTool(btn.dataset.tool));
  });
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function renderTopbar(state) {
  const season = seasonOfDay(state.day);
  const weather = weatherOfDay(state.day);
  setText('stat-day', `Hari ${state.day}`);
  setText('stat-season', `${season.icon} ${season.name}`);
  setText('stat-weather', weather.name);
  setText('stat-coins', `🪙 ${state.coins} koin`);
}

function renderTools(state) {
  document.querySelectorAll('#tool-row .tool').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === state.tool);
  });
  const label = HAND_LABELS[state.tool] || HAND_LABELS.water;
  setText('hand-tool', label(state));
}

function renderSeeds(state, game) {
  const list = document.getElementById('seed-list');
  list.innerHTML = '';
  CROPS.forEach((crop, i) => {
    const n = state.seeds[crop.id] || 0;
    const row = document.createElement('div');
    row.className = `seed-row${state.selectedCrop === crop.id ? ' selected' : ''}${n <= 0 ? ' empty' : ''}`;
    row.title = `${crop.name} — ${crop.blurb}. Panen dalam ${crop.days} hari.`;
    row.innerHTML =
      `<span class="seed-key">${i + 1}</span>` +
      `<span class="seed-icon">${crop.icon}</span>` +
      `<span class="seed-name">${crop.name}<small>${crop.blurb}</small></span>` +
      `<span class="seed-count">× ${n}</span>`;
    row.addEventListener('click', () => game.selectCrop(crop.id));
    list.appendChild(row);
  });
}

function renderHarvest(state) {
  const list = document.getElementById('harvest-list');
  list.innerHTML = '';
  let value = 0;
  let any = false;
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] || 0;
    if (n <= 0) continue;
    any = true;
    const price = priceOf(crop, state);
    value += price * n;
    const row = document.createElement('div');
    row.className = 'harvest-row';
    row.innerHTML =
      `<span class="seed-icon">${crop.icon}</span>` +
      `<span class="seed-name">${crop.name}</span>` +
      `<span class="seed-count">× ${n}</span>` +
      `<span class="seed-value">${price * n} koin${isSeasonFavorite(crop, state) ? ' ★' : ''}</span>`;
    list.appendChild(row);
  }
  if (!any) {
    const empty = document.createElement('div');
    empty.className = 'muted';
    empty.textContent = 'Belum ada panen — tanaman matang bisa dipanen.';
    list.appendChild(empty);
  }
  const goal = state.won
    ? `🎉 Target ${GOAL_HARVESTS} panen tercapai!`
    : `🎯 Target: panen ${state.totalHarvested}/${GOAL_HARVESTS} tanaman.`;
  setText('harvest-total', `Total panen: ${state.totalHarvested} • Nilai jual: ${value} koin — ${goal}`);
  setText('status-goal', goal);
}

function renderShop(state, game) {
  const list = document.getElementById('shop-list');
  list.innerHTML = '';
  const season = seasonOfDay(state.day);
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'shop-row';
    const fav = crop.favSeason === season.id;
    const btn = document.createElement('button');
    btn.className = 'buy-btn';
    btn.textContent = `Beli • ${crop.seedPrice} koin`;
    btn.disabled = state.coins < crop.seedPrice;
    btn.addEventListener('click', () => game.buySeed(crop.id));
    row.innerHTML =
      `<span class="seed-icon">${crop.icon}</span>` +
      `<span class="seed-name">${crop.name}${fav ? ' <b class="fav">★ favorit musim ini</b>' : ''}</span>`;
    row.appendChild(btn);
    list.appendChild(row);
  }
}

function renderLog(state) {
  const box = document.getElementById('log');
  box.innerHTML = '';
  const recent = state.log.slice(-8);
  for (const line of recent) {
    const div = document.createElement('div');
    div.className = 'log-line';
    div.textContent = line;
    box.appendChild(div);
  }
  box.scrollTop = box.scrollHeight;
}

/** Gambar ulang seluruh HUD dari state terbaru. */
export function renderHud(state, game) {
  wireToolsOnce(game);
  renderTopbar(state);
  renderCalendar(state);
  renderTools(state);
  renderSeeds(state, game);
  renderHarvest(state);
  renderShop(state, game);
  renderLog(state);
  const endBtn = document.getElementById('btn-endday');
  if (endBtn) endBtn.disabled = state.over;
}
