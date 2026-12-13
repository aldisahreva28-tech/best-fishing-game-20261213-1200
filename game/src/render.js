// Lantern Tide — drawing the lake, the angler, and the fish.

import { SPOTS } from './world.js';
import { LAKE } from './fishing.js';
import { gearStats, timeOfDay } from './state.js';

export const W = 1280;
export const H = 720;

function gradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  return g;
}

export function drawScene(ctx, state) {
  const time = timeOfDay(state);
  const spot = SPOTS[state.spot];
  drawSky(ctx, state, time);
  drawHills(ctx, state, spot);
  drawWater(ctx, state, time);
  if (spot.pier) drawSunkenPier(ctx, state);
  if (spot.reeds) drawReeds(ctx, state);
  drawDockAndAngler(ctx, state, time);
  drawLineAndBobber(ctx, state);
  if (state.fight) drawFightingFish(ctx, state);
  drawRipples(ctx, state);
  drawParticles(ctx, state);
  drawVignette(ctx, time);
}

function drawSky(ctx, state, time) {
  ctx.fillStyle = gradient(ctx, 0, LAKE.waterY, time.sky);
  ctx.fillRect(0, 0, W, LAKE.waterY + 2);
  const sunX = 980, sunY = time.id === 'day' ? 92 : time.id === 'night' ? 84 : 236;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, time.sun + 'cc');
  halo.addColorStop(1, time.sun + '00');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = time.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, time.id === 'night' ? 30 : 40, 0, Math.PI * 2);
  ctx.fill();
  if (time.id === 'night') {
    ctx.fillStyle = time.sky[1];
    ctx.beginPath();
    ctx.arc(sunX + 21, sunY - 11, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W, y = (i * 97) % 240;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(state.t * 1.4 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = 'rgba(255,255,255,0.34)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 330 + state.t * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 52 + i * 34;
    cloud(ctx, cx, cy, 34 + i * 7);
  }
  if (time.id === 'dawn' || time.id === 'dusk') drawBirds(ctx, state);
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r * 1.7, r * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.7, y + 6, r, r * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.75, y + 5, r * 1.1, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBirds(ctx, state) {
  ctx.strokeStyle = 'rgba(30,40,60,0.75)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) {
    const x = ((i * 210 + state.t * 26) % (W + 120)) - 60;
    const y = 96 + (i % 3) * 30 + Math.sin(state.t * 2 + i) * 5;
    const flap = Math.sin(state.t * 9 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 5, x, y);
    ctx.quadraticCurveTo(x + 4, y - 5, x + 13, y + flap);
    ctx.stroke();
  }
}

function drawHills(ctx, state, spot) {
  hillLayer(ctx, 238, 46, spot.hills + '88', 0.004, 1.7);
  hillLayer(ctx, 272, 34, spot.hills, 0.007, 4.1);
  ctx.fillStyle = spot.hills;
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + Math.sin(i * 7.3) * 12;
    const y = 292 - Math.abs(Math.sin(x * 0.007 + 4.1)) * 26;
    pine(ctx, x, y, 26 + (i % 4) * 7);
  }
}

function hillLayer(ctx, baseY, amp, color, freq, phase) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, LAKE.waterY + 2);
  for (let x = 0; x <= W; x += 16) {
    ctx.lineTo(x, baseY - Math.abs(Math.sin(x * freq + phase)) * amp);
  }
  ctx.lineTo(W, LAKE.waterY + 2);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, y, h) {
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x - h * 0.32, y);
  ctx.lineTo(x + h * 0.32, y);
  ctx.closePath();
  ctx.fill();
}

function drawWater(ctx, state, time) {
  ctx.fillStyle = gradient(ctx, LAKE.waterY, H, time.water);
  ctx.fillRect(0, LAKE.waterY, W, H - LAKE.waterY);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = LAKE.waterY + 26 + row * 44;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 24) {
      const yy = y + Math.sin(x * 0.018 + state.t * 1.6 + row * 1.3) * 3.2;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // sun / moon glitter path
  ctx.fillStyle = time.sun;
  for (let i = 0; i < 46; i++) {
    const y = LAKE.waterY + 14 + i * 8.6;
    const spread = 16 + i * 3.4;
    const x = 980 + Math.sin(i * 12.9 + state.t * 2.2) * spread;
    ctx.globalAlpha = 0.34 * (1 - i / 52);
    ctx.fillRect(x - 14 - i * 0.4, y, 28 + i * 0.8, 2.6);
  }
  ctx.globalAlpha = 1;
  // cast target rings while charging
  if (state.phase === 'charging' || state.phase === 'idle') {
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.setLineDash([7, 9]);
    for (const fx of [0.25, 0.55, 0.85]) {
      const x = LAKE.nearX + (LAKE.farX - LAKE.nearX) * fx;
      const y = LAKE.waterY + 40 + fx * 190;
      ctx.beginPath();
      ctx.ellipse(x, y, 66, 15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
}

function drawReeds(ctx, state) {
  ctx.strokeStyle = '#2e5a3a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 34; i++) {
    const x = 380 + i * 27 + Math.sin(i * 5.1) * 9;
    if (x > 560 && x < 760) continue;
    const baseY = LAKE.waterY + 128 + (i % 5) * 34;
    const sway = Math.sin(state.t * 1.3 + i) * 5;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - 44, x + sway, baseY - 84 - (i % 3) * 14);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = '#6e4a2e';
      ctx.fillRect(x + sway - 3, baseY - 96 - (i % 3) * 14, 6, 22);
    }
  }
}

function drawSunkenPier(ctx, state) {
  ctx.fillStyle = 'rgba(46,36,28,0.85)';
  for (let i = 0; i < 6; i++) {
    const x = 760 + i * 74;
    const top = LAKE.waterY + 58 + Math.sin(i * 2.2) * 10;
    ctx.fillRect(x, top, 13, 130);
  }
  ctx.save();
  ctx.translate(940, LAKE.waterY + 74);
  ctx.rotate(0.045 + Math.sin(state.t * 0.8) * 0.006);
  ctx.fillRect(-210, -8, 430, 13);
  ctx.restore();
}

function drawDockAndAngler(ctx, state, time) {
  // dock planks
  ctx.fillStyle = '#6e4a2e';
  ctx.fillRect(0, LAKE.dockY, 330, 16);
  ctx.fillStyle = '#5a3c24';
  for (let x = 8; x < 330; x += 42) ctx.fillRect(x, LAKE.dockY, 3, 16);
  ctx.fillRect(36, LAKE.dockY + 16, 14, 96);
  ctx.fillRect(272, LAKE.dockY + 16, 14, 96);
  // lantern post + glow
  const lx = 84, ly = LAKE.dockY - 118;
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(lx - 4, ly, 8, 118);
  if (time.glow > 0.15) {
    const g = ctx.createRadialGradient(lx, ly - 14, 4, lx, ly - 14, 150);
    g.addColorStop(0, `rgba(255,190,100,${0.55 * time.glow})`);
    g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = g;
    ctx.fillRect(lx - 160, ly - 170, 320, 320);
  }
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(lx - 13, ly - 34, 26, 36);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(lx - 8, ly - 29, 16, 26);
  // creel basket
  ctx.fillStyle = '#a8763e';
  ctx.beginPath();
  ctx.moveTo(150, LAKE.dockY);
  ctx.lineTo(158, LAKE.dockY - 34);
  ctx.lineTo(196, LAKE.dockY - 34);
  ctx.lineTo(204, LAKE.dockY);
  ctx.closePath();
  ctx.fill();
  if (state.creel.length > 0) drawFishShape(ctx, 177, LAKE.dockY - 38, 0.5, state.creel[state.creel.length - 1].speciesId, -0.5);
  drawAngler(ctx, state);
}

function drawAngler(ctx, state) {
  const x = 248, feetY = LAKE.dockY;
  const lean = state.phase === 'charging' ? -state.power * 7 : state.phase === 'fighting' ? -6 + Math.sin(state.t * 7) * 1.6 : Math.sin(state.t * 1.4) * 1.2;
  ctx.strokeStyle = '#26303e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  // legs
  ctx.beginPath();
  ctx.moveTo(x, feetY - 62);
  ctx.lineTo(x - 14, feetY - 2);
  ctx.moveTo(x, feetY - 62);
  ctx.lineTo(x + 17, feetY - 2);
  ctx.stroke();
  // torso (raincoat)
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(x, feetY - 60);
  ctx.lineTo(x + lean, feetY - 112);
  ctx.stroke();
  // head + hat
  ctx.fillStyle = '#e8b88a';
  ctx.beginPath();
  ctx.arc(x + lean + 2, feetY - 128, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  ctx.beginPath();
  ctx.ellipse(x + lean + 2, feetY - 138, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + lean - 11, feetY - 152, 26, 15);
  // arm to rod grip
  const gripX = x + 34 + lean, gripY = feetY - 96;
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x + lean, feetY - 104);
  ctx.lineTo(gripX, gripY);
  ctx.stroke();
  // rod, bending under load
  const bend = state.phase === 'fighting' ? 26 + state.fight.tension * 0.32 : state.phase === 'charging' ? state.power * 20 : 4;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(gripX - 16, gripY + 12);
  ctx.quadraticCurveTo(gripX + 66, gripY - 78 + bend * 0.4, LAKE.rodTipX, LAKE.rodTipY + bend * 0.55);
  ctx.stroke();
  state._rodTip = { x: LAKE.rodTipX, y: LAKE.rodTipY + bend * 0.55 };
}

function drawLineAndBobber(ctx, state) {
  const tip = state._rodTip || { x: LAKE.rodTipX, y: LAKE.rodTipY };
  ctx.strokeStyle = 'rgba(240,248,255,0.85)';
  ctx.lineWidth = 1.6;
  if (state.bobber && state.phase !== 'fighting') {
    const b = state.bobber;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) - 26, b.x, b.y);
    ctx.stroke();
    // bobber: red top, white bottom
    ctx.fillStyle = '#f4f1e8';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d64541';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 8, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(b.x - 1.6, b.y - 17, 3.2, 10);
    if (state.phase === 'bite') {
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', b.x, b.y - 34 + Math.sin(state.t * 16) * 3);
    }
  } else if (state.fight) {
    const f = state.fight;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + f.fishX) / 2, Math.min(tip.y, f.fishY) - 34, f.fishX, f.fishY);
    ctx.stroke();
  } else if (state.phase === 'idle' || state.phase === 'charging' || state.phase === 'caught') {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 26, tip.y + 66, tip.x + 8, tip.y + 118 + Math.sin(state.t * 2) * 4);
    ctx.stroke();
  }
}

export function drawFishShape(ctx, x, y, scale, speciesId, angle = 0, flip = false) {
  const species = fishPalette(speciesId);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(scale, scale);
  const len = species.len, hgt = species.hgt;
  if (species.glow) {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, len * 0.95);
    g.addColorStop(0, 'rgba(150,220,255,0.55)');
    g.addColorStop(1, 'rgba(150,220,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-len, -len * 0.7, len * 2, len * 1.4);
  }
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.72, -hgt * 0.62);
  ctx.lineTo(-len * 0.66, 0);
  ctx.lineTo(-len * 0.72, hgt * 0.62);
  ctx.closePath();
  ctx.fill();
  // body
  const bodyGrad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  bodyGrad.addColorStop(0, species.back);
  bodyGrad.addColorStop(0.62, species.back);
  bodyGrad.addColorStop(1, species.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -hgt * 0.62, len * 0.3, -hgt * 0.34);
  ctx.quadraticCurveTo(len * 0.52, -hgt * 0.1, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, hgt * 0.14, len * 0.28, hgt * 0.36);
  ctx.quadraticCurveTo(-len * 0.12, hgt * 0.6, -len * 0.46, 0);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -hgt * 0.86, len * 0.2, -hgt * 0.36);
  ctx.quadraticCurveTo(0, -hgt * 0.3, -len * 0.18, -hgt * 0.42);
  ctx.fill();
  if (species.stripes) {
    ctx.strokeStyle = 'rgba(30,50,35,0.55)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.22 + i * len * 0.16, -hgt * 0.4);
      ctx.lineTo(-len * 0.28 + i * len * 0.16, hgt * 0.38);
      ctx.stroke();
    }
  }
  if (species.patches) {
    ctx.fillStyle = species.fin;
    for (const [px, py, pr] of [[-0.2, -0.14, 0.16], [0.08, 0.12, 0.13], [0.3, -0.18, 0.1]]) {
      ctx.beginPath();
      ctx.ellipse(px * len, py * hgt, pr * len, pr * hgt * 0.8, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (species.spotsPattern) {
    ctx.fillStyle = 'rgba(240,245,210,0.8)';
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.3 + (i % 5) * len * 0.16, -hgt * 0.22 + Math.floor(i / 5) * hgt * 0.4, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (species.plates) {
    ctx.strokeStyle = 'rgba(240,245,250,0.75)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.3 + i * len * 0.15, -hgt * 0.34);
      ctx.lineTo(-len * 0.24 + i * len * 0.15, hgt * 0.3);
      ctx.stroke();
    }
  }
  if (species.whiskers) {
    ctx.strokeStyle = species.belly;
    ctx.lineWidth = 2.6;
    for (const dy of [-4, 5]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.5, dy);
      ctx.quadraticCurveTo(len * 0.72, dy + 8, len * 0.8, dy + 20);
      ctx.stroke();
    }
  }
  // gill + eye
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, hgt * 0.3, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#16202c';
  ctx.beginPath();
  ctx.arc(len * 0.38, -hgt * 0.12, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(len * 0.4, -hgt * 0.16, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const PALETTES = {
  minnow:   { back: '#e8833a', belly: '#ffd9a0', fin: '#c65d2e', len: 74, hgt: 30 },
  perch:    { back: '#5b8c5a', belly: '#e8e4c8', fin: '#3f6b4f', len: 104, hgt: 58, stripes: true },
  dace:     { back: '#9db8c4', belly: '#f2f7f7', fin: '#6f93a5', len: 88, hgt: 36 },
  catfish:  { back: '#5a5a6e', belly: '#b8b4a8', fin: '#3e3e4f', len: 132, hgt: 54, whiskers: true },
  pike:     { back: '#4a7a4a', belly: '#d8e4b8', fin: '#2e5a3a', len: 148, hgt: 42, spotsPattern: true },
  koi:      { back: '#f2ede2', belly: '#ffffff', fin: '#e8833a', len: 116, hgt: 58, patches: true },
  eel:      { back: '#2e4a6b', belly: '#7ec8e3', fin: '#3d6e8f', len: 172, hgt: 27, glow: true },
  sturgeon: { back: '#6e7a8a', belly: '#cfd6da', fin: '#4a5566', len: 168, hgt: 58, plates: true },
  mooncarp: { back: '#c9d4e8', belly: '#ffffff', fin: '#8fa8cc', len: 132, hgt: 68, glow: true, patches: true },
};

function fishPalette(id) {
  return PALETTES[id] || PALETTES.dace;
}

function drawFightingFish(ctx, state) {
  const f = state.fight;
  const jumping = f.jumpT > 0;
  const jumpLift = jumping ? Math.sin((0.55 - f.jumpT) / 0.55 * Math.PI) * 96 : 0;
  const y = f.fishY - jumpLift;
  const angle = jumping ? -0.7 + (0.55 - f.jumpT) * 1.9 : Math.sin(state.t * 6) * 0.16;
  // shadow under fish
  ctx.fillStyle = 'rgba(10,25,40,0.35)';
  ctx.beginPath();
  ctx.ellipse(f.fishX, f.fishY + 26, 56, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const scale = 0.62 + (f.kg / f.species.kg[1]) * 0.75;
  drawFishShape(ctx, f.fishX, y, scale, f.species.id, angle, true);
  if (jumping && state.rng() < 0.7) {
    state.particles.push({
      x: f.fishX + (state.rng() - 0.5) * 70, y: f.fishY + 8,
      vx: (state.rng() - 0.5) * 90, vy: -60 - state.rng() * 90,
      life: 0.5, t: 0, r: 2 + state.rng() * 2.4,
    });
  }
}

function drawRipples(ctx, state) {
  ctx.strokeStyle = 'rgba(230,245,255,0.8)';
  ctx.lineWidth = 2;
  for (const r of state.ripples) {
    ctx.globalAlpha = Math.max(0, r.a);
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawParticles(ctx, state) {
  ctx.fillStyle = 'rgba(225,244,255,0.92)';
  for (const p of state.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawVignette(ctx, time) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(6,12,24,${0.16 + time.glow * 0.2})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function drawPowerMeter(ctx, state) {
  const x = 248, y = 560, w = 300, h = 20;
  panel(ctx, x - 14, y - 40, w + 28, 84, 0.72);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER', x, y - 14);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7ec8a3');
  grad.addColorStop(0.65, '#ffd23e');
  grad.addColorStop(1, '#d64541');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w * state.power, h, 9);
  ctx.fill();
  ctx.fillStyle = 'rgba(244,234,210,0.85)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('release to cast — farther water, bigger fish', x, y + h + 22);
}

export function drawTensionMeter(ctx, state) {
  const f = state.fight;
  if (!f) return;
  const stats = gearStats(state);
  const x = 440, y = 596, w = 520, h = 22;
  panel(ctx, x - 16, y - 52, w + 32, 104, 0.74);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(f.surge > 0 ? 'IT SURGES — EASE OFF!' : 'HOLD TO REEL', x, y - 24);
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round((1 - f.distance) * 100)}% in`, x + w, y - 24);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  const frac = Math.min(1, f.tension / stats.tensionCap);
  ctx.fillStyle = frac < 0.55 ? '#7ec8a3' : frac < 0.8 ? '#ffd23e' : '#d64541';
  roundRect(ctx, x, y, w * frac, h, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(244,234,210,0.85)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('line tension — past the end, it snaps', x, y + h + 22);
}

export function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.fillStyle = `rgba(16,26,40,${alpha})`;
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.4)';
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
