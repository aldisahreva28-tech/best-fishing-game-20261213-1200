// Lantern Tide — casting, the bite, and the fight on the line.

import { SPECIES, SPOTS } from './world.js';
import { advanceTime, gearStats, recordCatch, timeOfDay } from './state.js';

export const LAKE = {
  horizonY: 300,
  waterY: 318,
  dockX: 210,
  dockY: 430,
  rodTipX: 356,
  rodTipY: 300,
  nearX: 470,
  farX: 1180,
};

export function castTargetX(power, aimX, castBoost) {
  const reach = Math.min(1, power * castBoost);
  const aimed = Math.max(LAKE.nearX, Math.min(LAKE.farX, aimX));
  return LAKE.nearX + (aimed - LAKE.nearX) * (0.35 + 0.65 * reach);
}

export function startCharge(state) {
  if (state.phase !== 'idle') return;
  state.phase = 'charging';
  state.power = 0;
  state.powerDir = 1;
}

export function releaseCast(state, aimX) {
  if (state.phase !== 'charging') return null;
  const stats = gearStats(state);
  const tx = castTargetX(state.power, aimX, stats.cast);
  const ty = LAKE.waterY + 40 + (tx - LAKE.nearX) / (LAKE.farX - LAKE.nearX) * 190;
  state.bobber = { x: LAKE.rodTipX, y: LAKE.rodTipY, tx, ty, t: 0, fromX: LAKE.rodTipX, fromY: LAKE.rodTipY };
  state.phase = 'casting';
  state.message = '';
  return state.bobber;
}

export function pickSpecies(state) {
  const spot = SPOTS[state.spot];
  const time = timeOfDay(state).id;
  const stats = gearStats(state);
  const pool = SPECIES.filter((s) => s.spots.includes(spot.id));
  const weights = pool.map((s) => {
    let w = [46, 24, 10, 3.2][s.rarity];
    if (s.times.includes(time)) w *= 2.6; else w *= 0.22;
    w *= 1 + (spot.rarityBoost + stats.rarity) * s.rarity * 2.2;
    return w;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = state.rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function scheduleBite(state) {
  const spot = SPOTS[state.spot];
  const stats = gearStats(state);
  const base = 2.2 + state.rng() * 4.6;
  state.biteAt = state.t + base / (spot.biteSpeed * stats.bite);
  state.phase = 'waiting';
}

export function hookFish(state) {
  const species = pickSpecies(state);
  const kg = species.kg[0] + state.rng() * (species.kg[1] - species.kg[0]);
  state.fight = {
    species,
    kg: Math.round(kg * 100) / 100,
    distance: 0.82,
    tension: 34,
    surge: 0,
    surgeT: 0.6 + state.rng() * 0.9,
    fishX: state.bobber ? state.bobber.tx : 800,
    fishY: state.bobber ? state.bobber.ty : 480,
    jumpT: 0,
  };
  state.phase = 'fighting';
  return state.fight;
}

// Returns 'caught' | 'snapped' | 'escaped' | null.
export function updateFight(state, dt, reeling) {
  const f = state.fight;
  if (!f) return null;
  const stats = gearStats(state);
  const strength = f.species.fight * (0.55 + f.kg / f.species.kg[1] * 0.75);

  f.surgeT -= dt;
  if (f.surgeT <= 0) {
    f.surge = state.rng() < 0.62 ? 0.7 + state.rng() * 0.9 : 0;
    f.surgeT = 0.55 + state.rng() * 1.15;
    if (f.surge > 0 && state.rng() < 0.4) f.jumpT = 0.55;
  }
  if (f.jumpT > 0) f.jumpT -= dt;

  const pull = strength * (0.35 + f.surge * 1.15);
  if (reeling) {
    f.distance -= dt * 0.16 * stats.reel * (1.15 - pull * 0.45);
    f.tension += dt * (26 + pull * 62);
  } else {
    f.distance += dt * 0.055 * pull;
    f.tension -= dt * 46;
  }
  f.tension = Math.max(0, f.tension);
  f.distance = Math.min(1.12, f.distance);

  const targetX = LAKE.dockX + 130 + f.distance * 760;
  f.fishX += (targetX - f.fishX) * Math.min(1, dt * 3.2);
  f.fishY = LAKE.waterY + 66 + f.distance * 168 + Math.sin(state.t * 2.4) * 7;

  if (f.tension >= stats.tensionCap) return endFight(state, 'snapped');
  if (f.distance >= 1.12) return endFight(state, 'escaped');
  if (f.distance <= 0.02) return endFight(state, 'caught');
  return null;
}

function endFight(state, outcome) {
  const f = state.fight;
  if (outcome === 'caught') {
    recordCatch(state, f.species, f.kg);
    state.phase = 'caught';
  } else {
    state.phase = 'idle';
    state.message = outcome === 'snapped'
      ? 'The line sang, then snapped. Ease off when it surges.'
      : 'It slipped the hook and melted into the dark.';
    state.messageT = state.t;
  }
  state.fight = null;
  state.bobber = null;
  advanceTime(state);
  return outcome;
}

export function missBite(state) {
  state.phase = 'idle';
  state.bobber = null;
  state.message = 'Too slow — the bobber settles, empty.';
  state.messageT = state.t;
  advanceTime(state);
}

export function updateBobber(state, dt) {
  const b = state.bobber;
  if (!b) return;
  if (state.phase === 'casting') {
    b.t += dt * 1.5;
    const t = Math.min(1, b.t);
    b.x = b.fromX + (b.tx - b.fromX) * t;
    b.y = b.fromY + (b.ty - b.fromY) * t - Math.sin(t * Math.PI) * 150;
    if (t >= 1) {
      splash(state, b.tx, b.ty, 14);
      scheduleBite(state);
    }
  } else if (state.phase === 'waiting' || state.phase === 'bite') {
    const dip = state.phase === 'bite' ? 9 : Math.sin(state.t * 2.1) * 2.4;
    b.x = b.tx + Math.sin(state.t * 0.7) * 3;
    b.y = b.ty + dip;
    if (state.rng() < dt * 0.55) state.ripples.push({ x: b.tx, y: b.ty + 4, r: 4, a: 0.5 });
  }
}

export function splash(state, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (state.rng() - 0.5) * 1.7;
    const sp = 40 + state.rng() * 130;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.45 + state.rng() * 0.4, t: 0, r: 1.6 + state.rng() * 2.4,
    });
  }
  state.ripples.push({ x, y: y + 3, r: 6, a: 0.65 });
}

export function updateAmbient(state, dt) {
  for (const r of state.ripples) { r.r += dt * 26; r.a -= dt * 0.4; }
  state.ripples = state.ripples.filter((r) => r.a > 0);
  for (const p of state.particles) {
    p.t += dt;
    p.vy += dt * 340;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  state.particles = state.particles.filter((p) => p.t < p.life);
}
