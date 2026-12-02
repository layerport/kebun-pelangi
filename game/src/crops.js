// crops.js — the farming rules: plant, water, grow, harvest, sell, shop.
// Water and soil carry between days: a watered plot keeps its moisture into
// tomorrow, a dry plot stalls and, after two dry days, the plant withers.
import {
  CROPS, cropById, seasonOfDay, weatherOfDay, SEASON_BONUS, WINTER_GROWTH,
  GOAL_HARVESTS,
} from './config.js';
import { plotAt, cropDays } from './state.js';

export function canPlant(state, r, c) {
  const p = plotAt(state, r, c);
  return !!p && !p.crop && state.seeds[state.selectedCrop] > 0;
}

export function plantSeed(state, r, c) {
  const p = plotAt(state, r, c);
  if (!p) return 'Di luar kebun!';
  if (p.crop) return 'Petak ini sudah ada tanamannya.';
  const crop = cropById(state.selectedCrop);
  if (state.seeds[crop.id] <= 0) return `Benih ${crop.name} habis — beli di toko!`;
  p.crop = crop.id;
  p.growth = 0;
  p.dryDays = 0;
  state.seeds[crop.id]--;
  pushLog(state, `🌱 Menanam ${crop.name} di petak ${r + 1}-${c + 1}.`);
  return `${crop.icon} ${crop.name} ditanam! Siram supaya tumbuh.`;
}

export function waterPlot(state, r, c) {
  const p = plotAt(state, r, c);
  if (!p) return 'Di luar kebun!';
  if (!p.crop) return 'Tidak ada tanaman di petak ini — siram yang ada tanamannya.';
  if (p.moisture >= 100) return 'Tanah sudah basah kuyup!';
  p.moisture = 100;
  p.dryDays = 0;
  pushLog(state, `💧 Menyiram ${cropById(p.crop).name} (petak ${r + 1}-${c + 1}).`);
  return '💧 Disiram! Tanah basah, tanaman siap tumbuh besok.';
}

export function harvestPlot(state, r, c) {
  const p = plotAt(state, r, c);
  if (!p) return 'Di luar kebun!';
  if (!p.crop) return 'Tidak ada yang bisa dipanen di sini.';
  const crop = cropById(p.crop);
  if (p.growth < crop.days) {
    return `${crop.name} belum matang — tunggu ${crop.days - p.growth} hari lagi.`;
  }
  state.harvest[crop.id]++;
  state.totalHarvested++;
  p.crop = null;
  p.growth = 0;
  p.moisture = 45;
  p.dryDays = 0;
  pushLog(state, `🧺 Panen ${crop.name}! Total panen: ${state.totalHarvested}.`);
  if (state.totalHarvested >= GOAL_HARVESTS && !state.won) {
    state.won = true;
    return `🎉 TARGET TERCAPAI! Kamu memanen ${GOAL_HARVESTS} tanaman — Kebun Pelangi jadi kebun terbaik desa!`;
  }
  return `🧺 Panen ${crop.icon} ${crop.name}! Masuk keranjang panen.`;
}

/** Sell price of one crop today (season favourite pays +50%). */
export function sellPriceToday(state, crop) {
  const season = seasonOfDay(state.day);
  const bonus = crop.favSeason === season.id ? SEASON_BONUS : 1;
  return Math.round(crop.sellPrice * bonus);
}

export function harvestValue(state) {
  let total = 0;
  for (const crop of CROPS) total += state.harvest[crop.id] * sellPriceToday(state, crop);
  return total;
}

export function sellAll(state) {
  const value = harvestValue(state);
  if (value <= 0) return 'Keranjang panen kosong — panen dulu, baru jual!';
  let sold = 0;
  for (const crop of CROPS) { sold += state.harvest[crop.id]; state.harvest[crop.id] = 0; }
  state.coins += value;
  state.totalEarned += value;
  pushLog(state, `💰 Menjual ${sold} panen seharga ${value} koin.`);
  return `💰 Terjual ${sold} panen, +${value} koin!`;
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 'Benih tidak dikenal.';
  if (state.coins < crop.seedPrice) return `Koin kurang! ${crop.name} butuh ${crop.seedPrice} koin.`;
  state.coins -= crop.seedPrice;
  state.seeds[crop.id]++;
  pushLog(state, `🛒 Membeli benih ${crop.name} (${crop.seedPrice} koin).`);
  return `🛒 Benih ${crop.name} dibeli!`;
}

/** One night passes: weather, growth, moisture, withering, season change. */
export function endDay(state) {
  if (state.over) return 'Permainan sudah selesai — tekan R untuk kebun baru.';
  const weather = weatherOfDay(state.day);
  const season = seasonOfDay(state.day);
  let grew = 0;
  let withered = 0;
  const rained = weather.id === 'rain';
  for (const row of state.plots) {
    for (const p of row) {
      if (!p.crop) { p.moisture = Math.max(0, p.moisture - 10); continue; }
      if (rained) p.moisture = 100;
      const crop = cropById(p.crop);
      if (p.moisture >= 50) {
        const speed = season.id === 'winter' ? WINTER_GROWTH : 1;
        const before = p.growth;
        p.growth = Math.min(crop.days, p.growth + speed);
        if (p.growth > before) grew++;
        p.dryDays = 0;
      } else {
        p.dryDays++;
        if (p.dryDays >= 2) {
          pushLog(state, `🥀 ${crop.name} layu karena kekeringan!`);
          p.crop = null; p.growth = 0; p.dryDays = 0; p.moisture = 30;
          withered++;
        }
      }
      // Moisture evaporates overnight; hot days dry it faster.
      p.moisture = Math.max(0, p.moisture - (weather.id === 'hot' ? 70 : 40));
    }
  }
  state.day++;
  const nextSeason = seasonOfDay(state.day);
  let msg = `🌙 Hari ${state.day - 1} selesai. ${grew} tanaman tumbuh`;
  if (rained) msg += ', hujan menyiram kebun';
  if (withered > 0) msg += `, ${withered} tanaman layu`;
  msg += '.';
  if (nextSeason.id !== season.id) {
    msg += ` 🍃 Musim berganti: ${nextSeason.icon} ${nextSeason.name}! ${nextSeason.tip}`;
    pushLog(state, `🍃 Musim baru: ${nextSeason.name}.`);
  }
  if (state.day > 28) {
    state.over = true;
    msg += ` 🏁 Tahun berkebun selesai! Panen total ${state.totalHarvested}, penghasilan ${state.totalEarned} koin. Tekan R untuk mulai lagi.`;
    pushLog(state, '🏁 Tahun berkebun selesai!');
  }
  pushLog(state, `🌙 Hari ${state.day - 1} berlalu. ${grew} tanaman tumbuh.`);
  return msg;
}

export function pushLog(state, line) {
  state.log.unshift(line);
  if (state.log.length > 5) state.log.length = 5;
}
