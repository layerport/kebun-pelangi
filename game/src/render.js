// render.js — menggambar Kebun Pelangi di canvas: langit musim, bedengan,
// tanaman di tiap tahap tumbuh, tukang kebun dengan kaleng siramnya.
// Semua gambar digambar dengan bentuk canvas sendiri, tanpa aset luar.
import { cropById, seasonOfDay, weatherOfDay, stageOf, GRID_COLS, GRID_ROWS } from './config.js';
import { cropDays } from './state.js';

// Geometri bedengan: dipakai juga input.js lewat plotFromPoint,
// jadi klik mouse dan gambar selalu cocok.
export const PLOT = 96;
export const GAP = 8;
export const GRID_X = 72;
export const GRID_Y = 104;
export const GRID_W = GRID_COLS * PLOT + (GRID_COLS - 1) * GAP;
export const GRID_H = GRID_ROWS * PLOT + (GRID_ROWS - 1) * GAP;

/** Petak (r, c) di bawah titik canvas (x, y), atau null bila di luar bedengan. */
export function plotFromPoint(x, y) {
  if (x < GRID_X || y < GRID_Y || x >= GRID_X + GRID_W || y >= GRID_Y + GRID_H) return null;
  const col = Math.floor((x - GRID_X) / (PLOT + GAP));
  const row = Math.floor((y - GRID_Y) / (PLOT + GAP));
  const insideX = (x - GRID_X) % (PLOT + GAP);
  const insideY = (y - GRID_Y) % (PLOT + GAP);
  if (insideX > PLOT || insideY > PLOT) return null;
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return null;
  return { r: row, c: col };
}

const SKY = {
  spring: ['#bfe8ff', '#e8f9e3'],
  summer: ['#7ec8f7', '#dff3c0'],
  autumn: ['#ffd9a0', '#ffeecf'],
  winter: ['#cfd8e6', '#eef2f7'],
};

const GRASS = {
  spring: '#7ec850',
  summer: '#5da83c',
  autumn: '#c98f3d',
  winter: '#b9c4b2',
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, state, time) {
  const season = seasonOfDay(state.day);
  const [top, bottom] = SKY[season.id] || SKY.spring;
  const grad = ctx.createLinearGradient(0, 0, 0, 600);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 760, 600);

  // Matahari dan awan yang melayang pelan.
  ctx.fillStyle = '#ffd93b';
  ellipse(ctx, 52, 46, 26, 26);
  ctx.fillStyle = 'rgba(255, 217, 59, 0.35)';
  ellipse(ctx, 52, 46, 34, 34);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time / 60 + i * 260) % 860) - 50;
    const cy = 30 + i * 22;
    ellipse(ctx, cx, cy, 34, 13);
    ellipse(ctx, cx + 22, cy + 4, 24, 10);
  }

  // Partikel musim: kelopak, daun gugur, atau salju.
  const n = season.id === 'winter' ? 26 : 12;
  for (let i = 0; i < n; i++) {
    const px = (i * 67 + time / 40) % 780 - 10;
    const py = (i * 53 + time / 25) % 560;
    if (season.id === 'spring') {
      ctx.fillStyle = 'rgba(255, 183, 213, 0.9)';
      ellipse(ctx, px, py, 5, 3.5);
    } else if (season.id === 'autumn') {
      ctx.fillStyle = 'rgba(230, 126, 34, 0.85)';
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(time / 900 + i);
      ctx.fillRect(-4, -2.5, 8, 5);
      ctx.restore();
    } else if (season.id === 'winter') {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ellipse(ctx, px, py, 2.5, 2.5);
    }
  }
}

function drawRainbowTitle(ctx) {
  const cx = 380;
  // Pelangi kecil di atas judul, bukan di belakangnya.
  const colors = ['#e63946', '#f4842b', '#ffd60a', '#43aa4b', '#4361ee'];
  ctx.lineWidth = 5;
  colors.forEach((color, i) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(cx, 34, 30 - i * 5, Math.PI, Math.PI * 2);
    ctx.stroke();
  });
  ctx.fillStyle = '#2b3a2e';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Kebun Pelangi', cx, 58);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#4a5d4f';
  ctx.fillText('tanam • siram • panen • jual', cx, 84);
}

function drawGround(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = GRASS[season.id] || GRASS.spring;
  roundRect(ctx, 40, 96, 680, 440, 18);
  ctx.fill();
  // Pagar kayu kecil di sekeliling bedengan.
  ctx.strokeStyle = '#8b5a2b';
  ctx.lineWidth = 5;
  roundRect(ctx, 58, 92, 644, 424, 12);
  ctx.stroke();
  // Rumput liar dan bunga kecil di tepi bawah.
  ctx.fillStyle = '#3f7d2c';
  for (let i = 0; i < 10; i++) {
    const gx = 66 + i * 68;
    ctx.beginPath();
    ctx.moveTo(gx, 528);
    ctx.lineTo(gx + 4, 516);
    ctx.lineTo(gx + 8, 528);
    ctx.fill();
  }
}

function soilColor(moisture) {
  if (moisture >= 70) return '#5d3a1e';
  if (moisture >= 40) return '#7a4e2a';
  return '#a9804f';
}

function drawPlot(ctx, state, plot, r, c, time) {
  const x = GRID_X + c * (PLOT + GAP);
  const y = GRID_Y + r * (PLOT + GAP);
  const cx = x + PLOT / 2;
  const soilY = y + PLOT - 26;

  ctx.fillStyle = soilColor(plot.moisture);
  roundRect(ctx, x, y, PLOT, PLOT, 10);
  ctx.fill();
  // Alur tanah.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + i * 22);
    ctx.lineTo(x + PLOT - 8, y + i * 22);
    ctx.stroke();
  }
  // Tanah kering retak.
  if (plot.moisture < 30) {
    ctx.strokeStyle = 'rgba(60,35,10,0.5)';
    ctx.beginPath();
    ctx.moveTo(x + 20, y + 14);
    ctx.lineTo(x + 34, y + 30);
    ctx.lineTo(x + 28, y + 48);
    ctx.moveTo(x + 62, y + 20);
    ctx.lineTo(x + 56, y + 44);
    ctx.stroke();
  }

  if (plot.crop) {
    const crop = cropById(plot.crop);
    const need = cropDays(crop.id);
    const progress = Math.min(1, plot.growth / need);
    const stage = stageOf(progress);
    const mature = plot.growth >= need;
    if (mature) {
      const pulse = 0.5 + 0.5 * Math.sin(time / 280);
      ctx.strokeStyle = `rgba(255, 214, 10, ${0.55 + 0.45 * pulse})`;
      ctx.lineWidth = 4;
      roundRect(ctx, x + 3, y + 3, PLOT - 6, PLOT - 6, 9);
      ctx.stroke();
    }
    drawCrop(ctx, crop, stage, cx, soilY, time);
    if (mature) drawSparkles(ctx, cx, y + 26, time);
    // Bilah kelembapan di dasar petak.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(x + 10, y + PLOT - 12, PLOT - 20, 5);
    ctx.fillStyle = plot.moisture >= 40 ? '#4aa8ff' : '#ffb703';
    ctx.fillRect(x + 10, y + PLOT - 12, (PLOT - 20) * (plot.moisture / 100), 5);
  } else {
    // Petak kosong: ajakan menanam yang halus.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('petak kosong', cx, y + PLOT / 2 + 4);
  }

  // Sorotan petak di bawah mouse dan kursor keyboard.
  const hover = state.hover;
  if (hover && hover.r === r && hover.c === c) {
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    roundRect(ctx, x + 2, y + 2, PLOT - 4, PLOT - 4, 9);
    ctx.stroke();
  }
  const cursor = state.cursor;
  if (cursor && cursor.r === r && cursor.c === c) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    roundRect(ctx, x + 6, y + 6, PLOT - 12, PLOT - 12, 7);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawSparkles(ctx, cx, top, time) {
  ctx.fillStyle = '#fff3b0';
  for (let i = 0; i < 4; i++) {
    const sx = cx - 26 + i * 17;
    const sy = top + ((i * 13 + time / 6) % 26);
    const s = 2.5 + 1.5 * Math.sin(time / 200 + i * 2);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-s, -s / 3, s * 2, s / 1.5);
    ctx.fillRect(-s / 3, -s, s / 1.5, s * 2);
    ctx.restore();
  }
}

/** Gambar satu tanaman menurut tahap dan jenisnya. */
function drawCrop(ctx, crop, stage, cx, soilY, time) {
  const sway = Math.sin(time / 700 + cx) * 2;
  const green = crop.leaf;
  ctx.save();
  ctx.translate(cx + sway, soilY);

  if (stage === 0) {
    leaf(ctx, 0, -4, 16, -0.7, green);
    leaf(ctx, 0, -4, 16, -2.4, green);
    ctx.fillStyle = '#8ecae6';
    ellipse(ctx, 0, -12, 2, 2);
    ctx.restore();
    return;
  }

  // Batang + daun muda (tahap 1) lalu rimbun (tahap 2).
  const height = stage === 1 ? 26 : 40;
  ctx.strokeStyle = green;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(3, -height / 2, 0, -height);
  ctx.stroke();
  leaf(ctx, 0, -height * 0.45, 20, -0.8, green);
  leaf(ctx, 0, -height * 0.6, 20, -2.3, green);
  if (stage >= 2) {
    leaf(ctx, 0, -height * 0.25, 24, -0.5, green);
    leaf(ctx, 0, -height * 0.3, 24, -2.6, green);
    // Kuncup kecil sebelum matang.
    ctx.fillStyle = crop.color;
    ellipse(ctx, -6, -height - 2, 3.5, 3.5);
    ellipse(ctx, 7, -height - 5, 3.5, 3.5);
  }
  if (stage < 3) {
    ctx.restore();
    return;
  }

  // Tahap matang: buah khas tiap tanaman.
  ctx.fillStyle = crop.color;
  if (crop.id === 'tomat') {
    leaf(ctx, 0, -height, 26, -0.6, green);
    leaf(ctx, 0, -height, 26, -2.5, green);
    ellipse(ctx, -13, -height + 2, 9, 9);
    ellipse(ctx, 12, -height + 5, 9, 9);
    ellipse(ctx, 0, -height + 12, 10, 10);
    ctx.fillStyle = '#fff';
    ellipse(ctx, -16, -height - 1, 2.5, 2.5);
    ellipse(ctx, 9, -height + 2, 2.5, 2.5);
  } else if (crop.id === 'wortel') {
    leaf(ctx, 0, -14, 26, -0.9, green);
    leaf(ctx, 0, -14, 26, -2.2, green);
    leaf(ctx, 0, -14, 22, -1.57, green);
    ctx.fillStyle = '#f4842b';
    ctx.beginPath();
    ctx.moveTo(-11, -4);
    ctx.lineTo(11, -4);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'labu') {
    ellipse(ctx, 0, -14, 22, 17);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, -30);
    ctx.quadraticCurveTo(-10, -14, -8, 2);
    ctx.moveTo(8, -30);
    ctx.quadraticCurveTo(10, -14, 8, 2);
    ctx.stroke();
    ctx.fillStyle = green;
    ctx.fillRect(-2, -36, 4, 8);
  } else if (crop.id === 'stroberi') {
    leaf(ctx, 0, -12, 24, -0.7, green);
    leaf(ctx, 0, -12, 24, -2.4, green);
    ctx.fillStyle = '#ef476f';
    ellipse(ctx, -12, -6, 6, 7);
    ellipse(ctx, 11, -4, 6, 7);
    ellipse(ctx, 0, -2, 7, 8);
    ctx.fillStyle = '#ffe66d';
    ellipse(ctx, -13, -8, 1.5, 1.5);
    ellipse(ctx, 10, -6, 1.5, 1.5);
  } else if (crop.id === 'jagung') {
    ctx.strokeStyle = '#2f9e44';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -52);
    ctx.stroke();
    leaf(ctx, 0, -30, 26, -0.7, green);
    leaf(ctx, 0, -36, 26, -2.4, green);
    ctx.fillStyle = '#ffd60a';
    ellipse(ctx, 0, -38, 8, 16);
    ctx.fillStyle = 'rgba(180,120,0,0.6)';
    for (let i = -1; i <= 1; i++) {
      ellipse(ctx, i * 4, -44 + Math.abs(i) * 6, 1.6, 1.6);
      ellipse(ctx, i * 4, -34 + Math.abs(i) * 4, 1.6, 1.6);
    }
  } else if (crop.id === 'bunga') {
    ctx.strokeStyle = green;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -48);
    ctx.stroke();
    ctx.fillStyle = '#ffb703';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * 15, -52 + Math.sin(a) * 15, 7, 7);
    }
    ctx.fillStyle = '#7a4e2a';
    ellipse(ctx, 0, -52, 10, 10);
  } else {
    ellipse(ctx, 0, -height - 4, 10, 10);
  }
  ctx.restore();
}

function drawGardener(ctx, state, time) {
  const gx = 128;
  const gy = 588;
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ellipse(ctx, gx, gy - 2, 46, 7);
  // Badan: baju hijau + celemek.
  ctx.fillStyle = '#2f9e44';
  roundRect(ctx, gx - 24, gy - 52, 48, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(gx - 24, gy - 52, 48, 10);
  // Kepala + topi jerami.
  ctx.fillStyle = '#ffdfb3';
  ellipse(ctx, gx, gy - 66, 17, 17);
  ctx.fillStyle = '#ffd60a';
  ellipse(ctx, gx, gy - 78, 26, 6);
  ctx.beginPath();
  ctx.arc(gx, gy - 78, 14, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ellipse(ctx, gx - 6, gy - 68, 2, 2.5);
  ellipse(ctx, gx + 6, gy - 68, 2, 2.5);
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(gx, gy - 60, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Lengan ke arah alat yang dipegang.
  ctx.strokeStyle = '#2f9e44';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(gx + 20, gy - 44);
  ctx.lineTo(gx + 46, gy - 30);
  ctx.stroke();

  const tool = state.tool;
  if (tool === 'water') {
    // Kaleng siram biru di tangan.
    ctx.fillStyle = '#4361ee';
    roundRect(ctx, gx + 42, gy - 40, 34, 24, 6);
    ctx.fill();
    ctx.strokeStyle = '#4361ee';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(gx + 74, gy - 34);
    ctx.lineTo(gx + 92, gy - 18);
    ctx.stroke();
    ctx.fillStyle = '#3a0ca3';
    ellipse(ctx, gx + 94, gy - 16, 5, 4);
    // Tetesan air yang jatuh beranimasi.
    ctx.fillStyle = '#4aa8ff';
    for (let i = 0; i < 5; i++) {
      const dropY = gy - 12 + ((time / 9 + i * 14) % 34);
      const dropX = gx + 92 + Math.sin(time / 300 + i) * 3;
      ellipse(ctx, dropX, dropY, 2.5, 4);
    }
  } else if (tool === 'harvest') {
    ctx.fillStyle = '#b08954';
    ctx.beginPath();
    ctx.moveTo(gx + 40, gy - 34);
    ctx.lineTo(gx + 82, gy - 34);
    ctx.lineTo(gx + 76, gy - 8);
    ctx.lineTo(gx + 46, gy - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e63946';
    ellipse(ctx, gx + 54, gy - 36, 6, 6);
    ctx.fillStyle = '#ffd60a';
    ellipse(ctx, gx + 68, gy - 36, 6, 6);
  } else {
    // Kantong benih.
    ctx.fillStyle = '#fff3b0';
    roundRect(ctx, gx + 42, gy - 40, 30, 34, 5);
    ctx.fill();
    ctx.fillStyle = '#2f9e44';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BENIH', gx + 57, gy - 20);
    ctx.fillStyle = '#7a4e2a';
    ellipse(ctx, gx + 52, gy - 30, 2, 3);
    ellipse(ctx, gx + 62, gy - 30, 2, 3);
  }

  // Kupu-kupu di kanan bawah.
  const bx = 640 + Math.sin(time / 900) * 24;
  const by = 548 + Math.cos(time / 700) * 10;
  const flap = Math.sin(time / 120) * 0.6;
  ctx.fillStyle = '#ff8fab';
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(flap * 0.4);
  ellipse(ctx, -6, 0, 7, 5);
  ctx.restore();
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(-flap * 0.4);
  ellipse(ctx, 6, 0, 7, 5);
  ctx.restore();
  ctx.fillStyle = '#333';
  ellipse(ctx, bx, by, 2, 4);
}

/** Gambar seluruh kebun ke canvas. Dipanggil tiap frame oleh main.js. */
export function drawGarden(ctx, state, anim) {
  const time = anim && anim.time ? anim.time : 0;
  drawSky(ctx, state, time);
  drawRainbowTitle(ctx);
  drawGround(ctx, state);
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      drawPlot(ctx, state, state.plots[r][c], r, c, time);
    }
  }
  // Info hari & musim di pojok kanan atas kebun.
  const season = seasonOfDay(state.day);
  const weather = weatherOfDay(state.day);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, 560, 8, 192, 30, 9);
  ctx.fill();
  ctx.fillStyle = '#2b3a2e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${season.name} • Hari ${state.day} • ${weather.name}`, 656, 27);
  drawGardener(ctx, state, time);
  if (state.won) {
    ctx.fillStyle = 'rgba(255, 214, 10, 0.95)';
    roundRect(ctx, 230, 8, 300, 30, 9);
    ctx.fill();
    ctx.fillStyle = '#5d3a00';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('★ Target 12 panen tercapai! ★', 380, 27);
  }
}
