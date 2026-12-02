// crops.js — aturan main Kebun Pelangi: tanam, siram, panen, jual, beli, hari.
// Modul ini murni logika: ia mengubah `state` dan mengembalikan pesan teks.
// Bunyi dan tampilan diurus modul lain (input.js / main.js).
import {
  CROPS, cropById, seasonOfDay, weatherOfDay,
  SEASON_BONUS, WINTER_GROWTH, GOAL_HARVESTS, TOTAL_DAYS, STAGE_NAMES, stageOf,
} from './config.js';
import { plotAt, cropDays } from './state.js';

const MAX_LOG = 40;

/** Tambah satu baris ke jurnal kebun, jaga supaya tidak membengkak. */
export function pushLog(state, text) {
  state.log.push(text);
  while (state.log.length > MAX_LOG) state.log.shift();
}

/** Harga jual satu hasil panen, sudah termasuk bonus musim favorit. */
export function priceOf(crop, state) {
  const seasonal = crop.favSeason === seasonOfDay(state.day).id;
  return Math.round(crop.sellPrice * (seasonal ? SEASON_BONUS : 1));
}

/** Apakah tanaman ini sedang disukai musim yang berjalan. */
export function isSeasonFavorite(crop, state) {
  return crop.favSeason === seasonOfDay(state.day).id;
}

/** Tandai menang begitu target panen tercapai. */
function checkWin(state) {
  if (!state.won && state.totalHarvested >= GOAL_HARVESTS) {
    state.won = true;
    pushLog(state, `🎉 Target tercapai! ${GOAL_HARVESTS} tanaman sudah dipanen.`);
  }
}

/** Tanam benih yang sedang dipilih ke petak (r, c). */
export function plantSeed(state, r, c) {
  const plot = plotAt(state, r, c);
  if (!plot) return { ok: false, msg: 'Petak itu di luar kebun.' };
  if (plot.crop) {
    const grown = cropById(plot.crop);
    return { ok: false, msg: `Petak ini sudah ditanami ${grown.name}.` };
  }
  const crop = cropById(state.selectedCrop);
  if (!crop) return { ok: false, msg: 'Pilih benih dulu di rak benih.' };
  if ((state.seeds[crop.id] || 0) <= 0) {
    return { ok: false, msg: `Benih ${crop.name} habis — beli lagi di toko benih.` };
  }
  state.seeds[crop.id] -= 1;
  plot.crop = crop.id;
  plot.growth = 0;
  plot.dryDays = 0;
  if (plot.moisture < 45) plot.moisture = 45;
  pushLog(state, `🌱 ${crop.name} ditanam di petak baris ${r + 1}, kolom ${c + 1}.`);
  return { ok: true, msg: `🌱 ${crop.name} ditanam! Siram tiap hari supaya tumbuh.` };
}

/** Siram petak (r, c): tanah jadi basah penuh dan hitungan kering direset. */
export function waterPlot(state, r, c) {
  const plot = plotAt(state, r, c);
  if (!plot) return { ok: false, msg: 'Petak itu di luar kebun.' };
  if (!plot.crop) return { ok: false, msg: 'Tidak ada tanaman di petak ini.' };
  if (plot.moisture >= 95) {
    return { ok: false, msg: 'Tanahnya masih basah — belum perlu disiram.' };
  }
  plot.moisture = 100;
  plot.dryDays = 0;
  const crop = cropById(plot.crop);
  return { ok: true, msg: `💧 ${crop.name} disiram sampai basah. Besok ia tumbuh selangkah.` };
}

/** Panen tanaman matang di petak (r, c). */
export function harvestPlot(state, r, c) {
  const plot = plotAt(state, r, c);
  if (!plot) return { ok: false, msg: 'Petak itu di luar kebun.' };
  if (!plot.crop) return { ok: false, msg: 'Tidak ada tanaman di petak ini.' };
  const crop = cropById(plot.crop);
  const need = cropDays(crop.id);
  if (plot.growth < need) {
    const stage = STAGE_NAMES[stageOf(plot.growth / need)];
    return {
      ok: false,
      msg: `${crop.icon} ${crop.name} masih ${stage.toLowerCase()} (${plot.growth}/${need} hari). Siram dan tunggu sampai matang.`,
    };
  }
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  state.totalHarvested += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 45;
  plot.dryDays = 0;
  pushLog(state, `🧺 Panen ${crop.name}! Total panen: ${state.totalHarvested}.`);
  checkWin(state);
  return { ok: true, msg: `🧺 Panen ${crop.name}! Total panen: ${state.totalHarvested} tanaman.` };
}

/**
 * Akhiri hari: tanaman yang tanahnya basah tumbuh selangkah (setengah
 * langkah di musim dingin), tanah mengering, hujan menyiram gratis, dan
 * tanaman yang tiga hari kering berturut-turut akan layu.
 */
export function endDay(state) {
  if (state.over) return 'Kebun ini sudah selesai — tekan R untuk membuka kebun baru.';
  const yesterday = state.day;
  const today = yesterday + 1;
  const season = seasonOfDay(today);
  const seasonBefore = seasonOfDay(yesterday);
  const weather = weatherOfDay(today);
  const winter = season.id === 'winter';
  let grown = 0;
  let wilted = 0;

  for (const row of state.plots) {
    for (const plot of row) {
      if (!plot.crop) continue;
      if (weather.id === 'rain') plot.moisture = 100;
      const need = cropDays(plot.crop);
      if (plot.moisture >= 40) {
        const step = winter ? WINTER_GROWTH : 1;
        const before = plot.growth;
        plot.growth = Math.min(need, plot.growth + step);
        if (before < need && plot.growth >= need) grown += 1;
        plot.dryDays = 0;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= 3) {
          const dead = cropById(plot.crop);
          plot.crop = null;
          plot.growth = 0;
          plot.moisture = 45;
          plot.dryDays = 0;
          wilted += 1;
          pushLog(state, `🥀 ${dead.name} layu karena tiga hari tidak disiram.`);
        }
      }
      const dryRate = weather.id === 'hot' ? 55 : weather.id === 'rain' ? 0 : winter ? 20 : 35;
      plot.moisture = Math.max(0, plot.moisture - dryRate);
    }
  }

  state.day = today;
  checkWin(state);
  const parts = [`🌙 Hari ${today} — ${weather.name}.`];
  if (weather.id === 'rain') parts.push('Hujan menyiram semua petak gratis!');
  if (weather.id === 'hot') parts.push('Panas terik — tanah cepat kering, siram lagi hari ini.');
  if (grown > 0) parts.push(`${grown} tanaman baru matang ✨.`);
  if (wilted > 0) parts.push(`${wilted} tanaman layu karena kekeringan.`);
  if (season.id !== seasonBefore.id) parts.push(`Musim berganti: ${season.name}! ${season.tip}`);
  if (today > TOTAL_DAYS) {
    state.over = true;
    parts.push(state.won
      ? `Tahun berkebun selesai — target ${GOAL_HARVESTS} panen tercapai, kebunmu juara! 🎉`
      : `Tahun berkebun selesai. Kamu memanen ${state.totalHarvested} tanaman — coba lagi tahun depan!`);
  } else if (state.won) {
    parts.push(`Target ${GOAL_HARVESTS} panen tercapai! 🎉`);
  }
  const msg = parts.join(' ');
  pushLog(state, msg);
  return msg;
}

/** Jual semua hasil panen; tanaman favorit musim ini dibayar 50% lebih mahal. */
export function sellAll(state) {
  let total = 0;
  let bonusNote = '';
  for (const crop of CROPS) {
    const n = state.harvest[crop.id] || 0;
    if (n <= 0) continue;
    const price = priceOf(crop, state);
    total += price * n;
    if (isSeasonFavorite(crop, state)) bonusNote = ' Termasuk bonus musim favorit +50%!';
  }
  if (total <= 0) return 'Keranjang panen masih kosong — panen tanaman matang dulu.';
  for (const crop of CROPS) state.harvest[crop.id] = 0;
  state.coins += total;
  state.totalEarned += total;
  pushLog(state, `💰 Panen terjual: +${total} koin.${bonusNote}`);
  return `💰 Panen terjual! +${total} koin.${bonusNote} Koin sekarang: ${state.coins}.`;
}

/** Beli satu benih di toko. */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 'Benih itu tidak ada di toko.';
  if (state.coins < crop.seedPrice) {
    return `Koin tidak cukup — benih ${crop.name} harganya ${crop.seedPrice} koin, kamu punya ${state.coins}.`;
  }
  state.coins -= crop.seedPrice;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
  pushLog(state, `🛒 Beli 1 benih ${crop.name} (${crop.seedPrice} koin).`);
  return `🛒 Beli 1 benih ${crop.name} (${crop.seedPrice} koin). Sisa koin: ${state.coins}.`;
}
