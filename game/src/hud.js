// hud.js — the sidebar: seed rack, harvest basket + market, seed shop,
// top bar stats, tool buttons and the message log. All DOM, no canvas.
import { CROPS, seasonOfDay, weatherOfDay } from './config.js';
import { sellPriceToday, harvestValue } from './crops.js';
import { renderCalendar, seasonLabel } from './calendar.js';

const TOOL_LABELS = {
  seed: '🌱 Benih',
  water: '💧 Kaleng Siram',
  harvest: '🧺 Keranjang Panen',
};

export function renderTopbar(state) {
  document.getElementById('stat-day').textContent = `📅 Hari ${state.day} / 28`;
  document.getElementById('stat-season').textContent = seasonLabel(state);
  document.getElementById('stat-weather').textContent = weatherOfDay(state.day).name;
  document.getElementById('stat-coins').textContent = `🪙 ${state.coins} koin`;
}

export function renderTools(state) {
  document.querySelectorAll('#tool-row .tool').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === state.tool);
  });
  document.getElementById('hand-tool').textContent = TOOL_LABELS[state.tool];
}

export function renderSeeds(state, game) {
  const list = document.getElementById('seed-list');
  list.innerHTML = '';
  const season = seasonOfDay(state.day);
  for (const crop of CROPS) {
    const row = document.createElement('div');
    const fav = crop.favSeason === season.id;
    row.className = `seed-row${state.selectedCrop === crop.id ? ' selected' : ''}${state.seeds[crop.id] === 0 ? ' zero' : ''}`;
    row.innerHTML = `<span class="dot" style="background:${crop.color}"></span>` +
      `<span class="nm">${crop.icon} ${crop.name}${fav ? ' ⭐' : ''}</span>` +
      `<span class="ct">× ${state.seeds[crop.id]}</span>` +
      `<span class="key">${CROPS.indexOf(crop) + 1}</span>`;
    row.title = `${crop.blurb} — panen ${crop.days} hari, jual ${sellPriceToday(state, crop)} koin${fav ? ' (musim favorit!)' : ''}`;
    row.addEventListener('click', () => game.selectCrop(crop.id));
    list.appendChild(row);
  }
}

export function renderHarvest(state) {
  const list = document.getElementById('harvest-list');
  list.innerHTML = '';
  let any = false;
  for (const crop of CROPS) {
    if (state.harvest[crop.id] <= 0) continue;
    any = true;
    const row = document.createElement('div');
    row.className = 'harvest-row';
    row.innerHTML = `<span class="dot" style="background:${crop.color}"></span>` +
      `<span class="nm">${crop.icon} ${crop.name}</span>` +
      `<span class="ct">× ${state.harvest[crop.id]}</span>` +
      `<span class="val">${state.harvest[crop.id] * sellPriceToday(state, crop)} koin</span>`;
    list.appendChild(row);
  }
  if (!any) {
    list.innerHTML = '<div class="harvest-row"><span class="nm" style="font-weight:normal;color:#8a7a5f">Keranjang masih kosong — panen tanaman matang!</span></div>';
  }
  const value = harvestValue(state);
  document.getElementById('harvest-total').textContent =
    value > 0 ? `Nilai jual panen hari ini: ${value} koin (harga musim favorit +50%).` : 'Panen matang dijual di pasar — makin segar, makin mahal.';
  document.getElementById('btn-sell').disabled = value <= 0;
}

export function renderShop(state, game) {
  const list = document.getElementById('shop-list');
  list.innerHTML = '';
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'shop-row';
    const afford = state.coins >= crop.seedPrice;
    row.innerHTML = `<span class="dot" style="background:${crop.color}"></span>` +
      `<span class="nm">${crop.icon} ${crop.name}</span>` +
      `<span class="pr">${crop.seedPrice} koin</span>` +
      `<button type="button"${afford ? '' : ' disabled'}>Beli</button>`;
    row.querySelector('button').addEventListener('click', () => game.buySeed(crop.id));
    list.appendChild(row);
  }
}

export function renderLog(state) {
  const log = document.getElementById('log');
  log.innerHTML = '';
  for (const line of state.log) {
    const div = document.createElement('div');
    div.textContent = line;
    log.appendChild(div);
  }
}

/** Rebuild every sidebar panel from the current state. */
export function renderHud(state, game) {
  renderTopbar(state);
  renderTools(state);
  renderSeeds(state, game);
  renderHarvest(state);
  renderShop(state, game);
  renderLog(state);
  renderCalendar(state);
  const goal = document.getElementById('status-goal');
  goal.textContent = state.won
    ? '🎉 Target tercapai! Kebun terbaik desa!'
    : `🎯 Target: panen 12 tanaman sebelum Musim Dingin tiba! (${state.totalHarvested}/12)`;
}
