// render.js — draws the whole garden on one canvas: grass, soil beds,
// crops at four recognisable growth stages, the gardener with her
// watering can, moisture, sparkles on mature crops, and hover feedback.
import { GRID_COLS, GRID_ROWS, cropById, stageOf } from './config.js';

export const PLOT = { x0: 36, y0: 64, w: 106, h: 112, gap: 8 };
export const GARDENER = { x: 66, y: 512 };

export function plotRect(r, c) {
  return {
    x: PLOT.x0 + c * (PLOT.w + PLOT.gap),
    y: PLOT.y0 + r * (PLOT.h + PLOT.gap),
    w: PLOT.w,
    h: PLOT.h,
  };
}

export function plotFromPoint(px, py) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const rc = plotRect(r, c);
      if (px >= rc.x && px <= rc.x + rc.w && py >= rc.y && py <= rc.y + rc.h) {
        return { r, c };
      }
    }
  }
  return null;
}

export function drawGarden(ctx, state, anim) {
  drawGrass(ctx, anim);
  drawFence(ctx);
  drawTitle(ctx, state);
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      drawPlot(ctx, state, r, c, anim);
    }
  }
  drawGardener(ctx, state, anim);
  drawDroplets(ctx, state, anim);
  drawCursor(ctx, state);
  if (state.over) drawEndBanner(ctx, state);
  if (state.won) drawWinRibbon(ctx, state);
}

function drawGrass(ctx, anim) {
  const g = ctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, '#9ed867');
  g.addColorStop(1, '#7cc24e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 760, 600);
  // Scattered grass tufts and flowers for texture.
  ctx.fillStyle = 'rgba(46,125,50,.35)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 97) % 740 + 12;
    const y = 30 + ((i * 53) % 540);
    ctx.fillRect(x, y, 3, 9);
    ctx.fillRect(x + 4, y + 2, 3, 7);
  }
  ctx.font = '13px sans-serif';
  const flowers = ['🌼', '🌷', '🌼', '🌷'];
  flowers.forEach((f, i) => ctx.fillText(f, 20 + i * 230, 46));
  // Soft sun in the corner.
  const sx = 700, sy = 34;
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 46);
  glow.addColorStop(0, 'rgba(255,214,80,.95)');
  glow.addColorStop(1, 'rgba(255,214,80,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(sx, sy, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath(); ctx.arc(sx, sy, 20, 0, Math.PI * 2); ctx.fill();
  void anim;
}

function drawFence(ctx) {
  ctx.fillStyle = '#a4713b';
  ctx.fillRect(20, 552, 720, 10);
  ctx.fillRect(20, 566, 720, 6);
  for (let x = 24; x < 740; x += 46) {
    ctx.fillRect(x, 544, 8, 34);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(255,253,244,.92)';
  roundRect(ctx, 24, 8, 430, 44, 12);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌻 Kebun Pelangi — Bedeng Sayur', 36, 37);
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#6b4423';
  ctx.fillText(`Hari ${state.day}  •  ${state.totalHarvested} panen  •  ${state.totalEarned} koin didapat`, 470, 36);
}

function drawPlot(ctx, state, r, c, anim) {
  const rc = plotRect(r, c);
  const p = state.plots[r][c];
  const wet = p.moisture >= 50;
  // Soil bed: darker when wet, lighter when dry.
  ctx.fillStyle = wet ? '#5d3a1e' : '#8a5a32';
  roundRect(ctx, rc.x, rc.y, rc.w, rc.h, 12);
  ctx.fill();
  ctx.fillStyle = wet ? '#6e4525' : '#9c6a3c';
  roundRect(ctx, rc.x + 5, rc.y + 5, rc.w - 10, rc.h - 10, 9);
  ctx.fill();
  // Furrow lines.
  ctx.strokeStyle = 'rgba(0,0,0,.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(rc.x + 8, rc.y + (rc.h / 4) * i);
    ctx.lineTo(rc.x + rc.w - 8, rc.y + (rc.h / 4) * i);
    ctx.stroke();
  }
  if (p.crop) {
    const crop = cropById(p.crop);
    const progress = Math.min(1, p.growth / crop.days);
    drawCrop(ctx, crop, progress, rc, anim, r, c);
    // Moisture bar under the plant.
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    roundRect(ctx, rc.x + 14, rc.y + rc.h - 14, rc.w - 28, 7, 3);
    ctx.fill();
    ctx.fillStyle = p.moisture >= 50 ? '#219ebc' : '#e76f51';
    roundRect(ctx, rc.x + 14, rc.y + rc.h - 14, (rc.w - 28) * (p.moisture / 100), 7, 3);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('petak kosong', rc.x + rc.w / 2, rc.y + rc.h / 2 + 4);
  }
  // Hover + keyboard cursor highlight.
  const hov = state.hover && state.hover.r === r && state.hover.c === c;
  const cur = state.cursor.r === r && state.cursor.c === c;
  if (hov || cur) {
    ctx.strokeStyle = hov ? '#ffd60a' : '#ffffff';
    ctx.lineWidth = hov ? 4 : 2;
    ctx.setLineDash(cur && !hov ? [6, 4] : []);
    roundRect(ctx, rc.x - 2, rc.y - 2, rc.w + 4, rc.h + 4, 13);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** A crop drawn in four stages: sprout, young leaves, growing plant, mature fruit. */
export function drawCrop(ctx, crop, progress, rc, anim, r, c) {
  const cx = rc.x + rc.w / 2;
  const base = rc.y + rc.h - 22;
  const stage = stageOf(progress);
  const sway = Math.sin((anim.time / 600) + r * 1.3 + c) * 2;
  ctx.textAlign = 'center';
  if (stage === 0) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx - 7, base - 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx + 7, base - 14); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(cx - 8, base - 16, 7, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 8, base - 16, 7, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    // Young: stem + leaves.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + sway, base - 18, cx + sway, base - 30); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + s * 12, base - 20, 11, 6, s * 0.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 2) {
    // Growing: bushy plant, first fruit buds.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + sway, base - 26, cx + sway, base - 46); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, s] of [[-16, -30, 1], [16, -30, 1], [0, -44, 1.2], [-8, -18, 0.9], [9, -18, 0.9]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, base + dy, 13 * s, 8 * s, dx * 0.03, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(cx + sway, base - 52, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // Mature: full plant loaded with fruit + sparkle.
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + sway, base - 28, cx + sway, base - 52); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, s] of [[-18, -34, 1.1], [18, -34, 1.1], [0, -50, 1.3], [-10, -20, 1], [11, -20, 1]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, base + dy, 14 * s, 9 * s, dx * 0.03, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = '30px sans-serif';
    ctx.fillText(crop.icon, cx - 2 + sway, base - 46);
    ctx.font = '22px sans-serif';
    ctx.fillText(crop.icon, cx - 26, base - 22);
    ctx.fillText(crop.icon, cx + 24, base - 24);
    // Sparkle that says "ready to harvest".
    const tw = 0.5 + 0.5 * Math.sin(anim.time / 220 + r + c);
    ctx.globalAlpha = 0.4 + 0.6 * tw;
    ctx.fillStyle = '#fff3b0';
    ctx.font = '16px sans-serif';
    ctx.fillText('✨', cx + 30, base - 58);
    ctx.globalAlpha = 1;
  }
  // Stage label under the plant.
  ctx.fillStyle = 'rgba(255,253,244,.95)';
  ctx.font = 'bold 11px sans-serif';
  const label = stage === 3 ? `${crop.name} ✨` : `${crop.name} ${Math.round(progress * 100)}%`;
  ctx.fillText(label, cx, rc.y + rc.h - 20);
  void anim;
}

/** The gardener stands at the fence holding the watering can — always visible. */
function drawGardener(ctx, state, anim) {
  const { x, y } = GARDENER;
  const bob = Math.sin(anim.time / 500) * 1.5;
  // Straw hat.
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath(); ctx.ellipse(x, y - 52 + bob, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 56 + bob, 14, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#e76f51';
  ctx.fillRect(x - 14, y - 56 + bob, 28, 4);
  // Face + hair.
  ctx.fillStyle = '#ffdfb8';
  ctx.beginPath(); ctx.arc(x, y - 40 + bob, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4423';
  ctx.beginPath(); ctx.arc(x, y - 44 + bob, 13, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.arc(x - 5, y - 40 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 40 + bob, 1.8, 0, Math.PI * 2); ctx.fill();
  // Body: green apron overalls.
  ctx.fillStyle = '#2f9e44';
  roundRect(ctx, x - 14, y - 28 + bob, 28, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(x - 14, y - 28 + bob, 28, 8);
  // Legs.
  ctx.fillStyle = '#4a4e8f';
  ctx.fillRect(x - 12, y + 2 + bob, 9, 16);
  ctx.fillRect(x + 3, y + 2 + bob, 9, 16);
  // Arm + the watering can in hand (the hero prop).
  const tilt = state.tool === 'water' ? Math.sin(anim.time / 300) * 0.12 : 0;
  ctx.strokeStyle = '#ffdfb8'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 10, y - 20 + bob); ctx.lineTo(x + 30, y - 8 + bob); ctx.stroke();
  drawWateringCan(ctx, x + 34, y - 14 + bob, tilt, state.tool === 'water');
  // Name tag.
  ctx.fillStyle = 'rgba(255,253,244,.95)';
  roundRect(ctx, x - 26, y + 22, 52, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#3a2a18';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Miku 👩‍🌾', x, y + 34);
}

export function drawWateringCan(ctx, x, y, tilt, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // Can body.
  ctx.fillStyle = active ? '#219ebc' : '#8ecae6';
  roundRect(ctx, -14, -10, 30, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#126789';
  ctx.fillRect(-14, 8, 30, 4);
  // Spout.
  ctx.strokeStyle = '#126789'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(14, -4); ctx.lineTo(30, -14); ctx.stroke();
  ctx.fillStyle = '#219ebc';
  ctx.beginPath(); ctx.arc(31, -15, 4, 0, Math.PI * 2); ctx.fill();
  // Handle.
  ctx.strokeStyle = '#126789'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-14, 0, 8, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
}

/** Animated water drops while the can is the active tool. */
function drawDroplets(ctx, state, anim) {
  if (state.tool !== 'water') return;
  const { x, y } = GARDENER;
  ctx.fillStyle = 'rgba(33,158,188,.85)';
  for (let i = 0; i < 4; i++) {
    const t = ((anim.time / 700) + i * 0.25) % 1;
    const dx = x + 66 + i * 7 + t * 8;
    const dy = y - 26 + t * 46;
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCursor(ctx, state) {
  // Small label of what the hovered plot holds.
  if (!state.hover) return;
  const p = state.plots[state.hover.r][state.hover.c];
  const rc = plotRect(state.hover.r, state.hover.c);
  let text = 'Petak kosong — klik untuk menanam';
  if (p.crop) {
    const crop = cropById(p.crop);
    const pct = Math.round(Math.min(1, p.growth / crop.days) * 100);
    text = p.growth >= crop.days
      ? `${crop.icon} ${crop.name} MATANG — klik untuk panen!`
      : `${crop.icon} ${crop.name} ${pct}% • air ${Math.round(p.moisture)}%`;
  }
  ctx.font = 'bold 13px sans-serif';
  const w = ctx.measureText(text).width + 18;
  ctx.fillStyle = 'rgba(58,42,24,.92)';
  roundRect(ctx, Math.min(rc.x, 760 - w - 8), rc.y - 26, w, 20, 9);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'left';
  ctx.fillText(text, Math.min(rc.x, 760 - w - 8) + 9, rc.y - 12);
}

function drawEndBanner(ctx, state) {
  ctx.fillStyle = 'rgba(58,42,24,.82)';
  ctx.fillRect(0, 240, 760, 120);
  ctx.fillStyle = '#ffe08a';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🏁 Tahun Berkebun Selesai!', 380, 288);
  ctx.fillStyle = '#fff8e7';
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillText(`Total panen ${state.totalHarvested} • Penghasilan ${state.totalEarned} koin • Tekan R untuk kebun baru`, 380, 322);
}

function drawWinRibbon(ctx, state) {
  void state;
  ctx.fillStyle = '#e76f51';
  roundRect(ctx, 250, 64, 260, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🎉 Target panen tercapai!', 380, 86);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
