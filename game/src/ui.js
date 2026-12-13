// Lantern Tide — HUD, catch card, logbook, and the tackle shop.

import { GEAR, RARITY_LABEL, RARITY_STARS, SPECIES, SPOTS } from './world.js';
import { creelValue, logbookProgress, timeOfDay } from './state.js';
import { drawFishShape, panel, roundRect, W } from './render.js';

export const BUTTONS = {
  log: { x: W - 252, y: 18, w: 112, h: 42, label: '📖 Log' },
  shop: { x: W - 128, y: 18, w: 112, h: 42, label: '🛒 Shop' },
  close: { x: W / 2 - 90, y: 612, w: 180, h: 44, label: 'Back to the water' },
  sell: { x: W / 2 - 260, y: 540, w: 240, h: 46, label: 'Sell the creel' },
};

export function spotTabRect(i) {
  return { x: 24 + i * 196, y: 18, w: 186, h: 52 };
}

export function gearRowRect(i) {
  return { x: W / 2 + 60, y: 230 + i * 92, w: 200, h: 44 };
}

export function drawHud(ctx, state) {
  // spot tabs
  SPOTS.forEach((spot, i) => {
    const r = spotTabRect(i);
    const active = state.spot === i;
    ctx.fillStyle = active ? 'rgba(255,190,100,0.92)' : 'rgba(16,26,40,0.66)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.fillStyle = active ? '#2e2118' : '#f4ead2';
    ctx.font = 'bold 14.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} · ${spot.name}`, r.x + r.w / 2, r.y + 24);
    ctx.font = '12px Georgia, serif';
    ctx.globalAlpha = 0.8;
    ctx.fillText(spot.depth, r.x + r.w / 2, r.y + 42);
    ctx.globalAlpha = 1;
  });
  // day / time / coins strip
  panel(ctx, 24, 82, 560, 44, 0.62);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  const time = timeOfDay(state);
  ctx.fillText(`☀ Day ${state.day} · ${time.label}`, 42, 110);
  ctx.fillText(`🪙 ${state.coins}`, 252, 110);
  ctx.fillText(`🧺 ${state.creel.length} fish · ${creelValue(state)}c`, 356, 110);
  // log / shop buttons
  for (const key of ['log', 'shop']) {
    const b = BUTTONS[key];
    ctx.fillStyle = state.panel === key ? 'rgba(255,190,100,0.92)' : 'rgba(16,26,40,0.72)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fill();
    ctx.fillStyle = state.panel === key ? '#2e2118' : '#f4ead2';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 28);
  }
  // title
  ctx.fillStyle = 'rgba(244,234,210,0.92)';
  ctx.font = 'italic bold 25px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Lantern Tide', W - 24, 96);
  ctx.font = '13px Georgia, serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText('a quiet lake, a patient line', W - 24, 116);
  ctx.globalAlpha = 1;
  // spot blurb + message
  if (state.phase === 'idle' && !state.panel) {
    ctx.fillStyle = 'rgba(244,234,210,0.9)';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(SPOTS[state.spot].blurb, 28, 692);
  }
  if (state.message && state.t - state.messageT < 6) {
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(state.message).width + 44;
    panel(ctx, W / 2 - w / 2, 140, w, 42, 0.7);
    ctx.fillStyle = '#ffe9b8';
    ctx.fillText(state.message, W / 2, 168);
  }
  if (state.phase === 'waiting') hint(ctx, '…watch the bobber…');
  if (state.phase === 'bite') hint(ctx, 'NOW! Click or press Space!');
}

function hint(ctx, text) {
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  const w = ctx.measureText(text).width + 48;
  panel(ctx, W / 2 - w / 2, 196, w, 46, 0.72);
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(text, W / 2, 227);
}

export function drawCatchCard(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const x = W / 2 - 300, y = 150, w = 600, h = 360;
  panel(ctx, x, y, w, h, 0.9);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(c.isNew ? '✦ NEW SPECIES ✦' : c.isRecord ? '✦ PERSONAL BEST ✦' : 'A FINE CATCH', W / 2, y + 44);
  drawFishShape(ctx, W / 2, y + 140, 1.55, c.species.id, Math.sin(state.t * 2.2) * 0.05);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText(c.species.name, W / 2, y + 238);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(`${RARITY_STARS[c.species.rarity]} ${RARITY_LABEL[c.species.rarity]}`, W / 2, y + 268);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`${c.kg.toFixed(2)} kg · worth ${c.value} coins`, W / 2, y + 300);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText(c.species.note, W / 2, y + 330);
  ctx.globalAlpha = 1;
  ctx.font = '15px Georgia, serif';
  ctx.fillText('click anywhere to cast again', W / 2, y + h + 30);
}

export function drawLogPanel(ctx, state) {
  const x = W / 2 - 430, y = 96, w = 860, h = 528;
  panel(ctx, x, y, w, h, 0.92);
  const prog = logbookProgress(state);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('📖 The Logbook', x + 34, y + 48);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f4ead2';
  ctx.fillText(`Species found ${prog.found} / ${prog.total} · ${state.totalCaught} fish caught · ${state.totalEarned} coins earned`, x + 34, y + 78);
  // species grid
  SPECIES.forEach((s, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const cx = x + 34 + col * 272, cy = y + 104 + row * 104;
    const best = state.caughtSpecies[s.id];
    ctx.fillStyle = best ? 'rgba(255,217,138,0.13)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, cx, cy, 258, 92, 12);
    ctx.fill();
    if (best) {
      drawFishShape(ctx, cx + 66, cy + 42, 0.62, s.id);
      ctx.fillStyle = '#f4ead2';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText(s.name, cx + 122, cy + 34);
      ctx.font = '14px Georgia, serif';
      ctx.fillStyle = '#ffd98a';
      ctx.fillText(`${RARITY_STARS[s.rarity]} best ${best.toFixed(2)} kg`, cx + 122, cy + 58);
    } else {
      ctx.fillStyle = 'rgba(244,234,210,0.45)';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', cx + 66, cy + 54);
      ctx.textAlign = 'left';
      ctx.font = '15px Georgia, serif';
      ctx.fillText('not yet caught', cx + 122, cy + 42);
      ctx.font = '13px Georgia, serif';
      ctx.fillText(`${RARITY_LABEL[s.rarity]} · ${s.spots.join(', ')}`, cx + 122, cy + 64);
    }
  });
  // recent catches
  const ry = y + 424;
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Recent catches', x + 34, ry);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#f4ead2';
  if (state.log.length === 0) ctx.fillText('The creel is empty. The lake is waiting.', x + 34, ry + 28);
  state.log.slice(0, 3).forEach((e, i) => {
    const s = SPECIES.find((sp) => sp.id === e.speciesId);
    ctx.fillText(`Day ${e.day} ${e.time} — ${s.name}, ${e.kg.toFixed(2)} kg, ${e.value}c`, x + 34, ry + 28 + i * 24);
  });
  drawCloseButton(ctx);
}

export function drawShopPanel(ctx, state) {
  const x = W / 2 - 430, y = 100, w = 860, h = 524;
  panel(ctx, x, y, w, h, 0.92);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('🛒 Tackle Shop', x + 34, y + 48);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f4ead2';
  ctx.fillText(`You hold 🪙 ${state.coins} · creel worth ${creelValue(state)}c (${state.creel.length} fish)`, x + 34, y + 78);
  // sell button
  const sell = BUTTONS.sell;
  ctx.fillStyle = state.creel.length ? 'rgba(126,200,163,0.9)' : 'rgba(255,255,255,0.14)';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 12);
  ctx.fill();
  ctx.fillStyle = state.creel.length ? '#16302a' : 'rgba(244,234,210,0.55)';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Sell the creel · +${creelValue(state)}c`, sell.x + sell.w / 2, sell.y + 30);
  ctx.textAlign = 'left';
  const kinds = [
    ['rod', 'Rod — reel speed & cast reach'],
    ['line', 'Line — how much tension it holds'],
    ['bait', 'Bait — bite speed & rare fish'],
  ];
  kinds.forEach(([kind, label], i) => {
    const ry = y + 112 + i * 92;
    const owned = GEAR[kind][state.gear[kind]];
    const next = GEAR[kind][state.gear[kind] + 1];
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    roundRect(ctx, x + 34, ry, w - 68, 80, 12);
    ctx.fill();
    ctx.fillStyle = '#f4ead2';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(label, x + 54, ry + 30);
    ctx.font = '15px Georgia, serif';
    ctx.globalAlpha = 0.85;
    ctx.fillText(`Now: ${owned.name}${next ? `  →  Next: ${next.name}` : '  (finest there is)'}`, x + 54, ry + 56);
    ctx.globalAlpha = 1;
    if (next) {
      const r = gearRowRect(i);
      const afford = state.coins >= next.price;
      ctx.fillStyle = afford ? 'rgba(255,190,100,0.92)' : 'rgba(255,255,255,0.14)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      ctx.fillStyle = afford ? '#2e2118' : 'rgba(244,234,210,0.55)';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Buy · ${next.price}c`, r.x + r.w / 2, r.y + 29);
      ctx.textAlign = 'left';
    }
  });
  drawCloseButton(ctx);
}

function drawCloseButton(ctx) {
  const b = BUTTONS.close;
  ctx.fillStyle = 'rgba(255,190,100,0.92)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.fillStyle = '#2e2118';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + 29);
}

export function inRect(mx, my, r) {
  return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
}
