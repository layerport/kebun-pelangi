// config.js — every tunable number of Kebun Pelangi lives here.
// Six original crops, each on its own schedule, each loving one season.
export const CROPS = [
  {
    id: 'tomat', name: 'Tomat Ceria', icon: '🍅', color: '#e63946', leaf: '#2f9e44',
    days: 3, seedPrice: 6, sellPrice: 18, favSeason: 'summer',
    blurb: 'Cepat panen, suka panas',
  },
  {
    id: 'wortel', name: 'Wortel Jingga', icon: '🥕', color: '#f4842b', leaf: '#43aa4b',
    days: 2, seedPrice: 4, sellPrice: 11, favSeason: 'spring',
    blurb: 'Paling cepat, favorit Semi',
  },
  {
    id: 'labu', name: 'Labu Raksasa', icon: '🎃', color: '#f48c06', leaf: '#2f9e44',
    days: 5, seedPrice: 14, sellPrice: 45, favSeason: 'autumn',
    blurb: 'Lama tumbuh, untung besar',
  },
  {
    id: 'stroberi', name: 'Stroberi Manis', icon: '🍓', color: '#ef476f', leaf: '#2f9e44',
    days: 4, seedPrice: 10, sellPrice: 30, favSeason: 'spring',
    blurb: 'Manis di musim Semi',
  },
  {
    id: 'jagung', name: 'Jagung Emas', icon: '🌽', color: '#ffd60a', leaf: '#6a994e',
    days: 4, seedPrice: 9, sellPrice: 26, favSeason: 'summer',
    blurb: 'Tinggi menjulang di Panas',
  },
  {
    id: 'bunga', name: 'Bunga Matahari', icon: '🌻', color: '#ffb703', leaf: '#2f9e44',
    days: 3, seedPrice: 8, sellPrice: 22, favSeason: 'autumn',
    blurb: 'Mekar cantik di Gugur',
  },
];

export const SEASONS = [
  { id: 'spring', name: 'Musim Semi', icon: '🌸', tip: 'Wortel & stroberi tumbuh subur — harga jualnya naik 50%!' },
  { id: 'summer', name: 'Musim Panas', icon: '☀️', tip: 'Tomat & jagung panen besar — harga jualnya naik 50%! Tanah cepat kering, siram tiap hari.' },
  { id: 'autumn', name: 'Musim Gugur', icon: '🍂', tip: 'Labu & bunga matahari juara musim ini — harga jualnya naik 50%!' },
  { id: 'winter', name: 'Musim Dingin', icon: '❄️', tip: 'Semua tanaman tumbuh setengah kecepatan. Panen yang tersisa sebelum salju!' },
];

// One season lasts this many days; the year is 28 days, then a new year begins.
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const START_COINS = 120;
export const START_SEEDS = { wortel: 4, tomat: 3, bunga: 2, stroberi: 2, jagung: 1, labu: 1 };
export const SEASON_BONUS = 1.5;
export const WINTER_GROWTH = 0.5;
export const GOAL_HARVESTS = 12;

/** Season of a 1-based day number. */
export function seasonOfDay(day) {
  const idx = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[idx];
}

/** Day number inside its season (1..7). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Weather for a day: deterministic, so screenshots are stable. */
export function weatherOfDay(day) {
  if (day % 5 === 4) return { id: 'rain', name: '🌧️ Hujan', note: 'Hujan menyiram semua petak gratis!' };
  if (seasonOfDay(day).id === 'summer' && day % 3 === 0) {
    return { id: 'hot', name: '🔥 Terik', note: 'Panas terik — tanah cepat kering!' };
  }
  return { id: 'sun', name: '☀️ Cerah', note: '' };
}

export function cropById(id) {
  return CROPS.find((c) => c.id === id);
}

/** Growth stage 0..3 from progress 0..1: sprout, young, growing, mature. */
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

export const STAGE_NAMES = ['Kecambah', 'Muda', 'Tumbuh', 'Matang ✨'];
