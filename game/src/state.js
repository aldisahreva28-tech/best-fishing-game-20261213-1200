// Lantern Tide — game state and the small economy around the creel.

import { GEAR, SPECIES, TIMES } from './world.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function newGame(seed = 1) {
  return {
    rng: makeRng(seed),
    phase: 'idle', // idle | charging | casting | waiting | bite | fighting | caught | panel
    panel: null,   // null | 'log' | 'shop'
    spot: 0,
    timeIdx: 0,
    castsThisTime: 0,
    day: 1,
    coins: 12,
    creel: [],          // {speciesId, kg, value}
    log: [],            // every catch, newest first
    caughtSpecies: {},  // speciesId -> best kg
    totalCaught: 0,
    totalEarned: 0,
    gear: { rod: 0, line: 0, bait: 0 },
    power: 0,
    powerDir: 1,
    bobber: null,       // {x, y, tx, ty, t}
    biteAt: 0,
    biteWindow: 0,
    fight: null,        // {species, kg, distance, tension, surge, surgeT}
    lastCatch: null,
    message: 'Hold to charge a cast, release to throw. Aim with the mouse.',
    messageT: 0,
    ripples: [],
    particles: [],
    t: 0,
  };
}

export function timeOfDay(state) {
  return TIMES[state.timeIdx];
}

export function gearStats(state) {
  return {
    reel: GEAR.rod[state.gear.rod].reel,
    cast: GEAR.rod[state.gear.rod].cast,
    tensionCap: GEAR.line[state.gear.line].tensionCap,
    bite: GEAR.bait[state.gear.bait].bite,
    rarity: GEAR.bait[state.gear.bait].rarity,
  };
}

export function creelValue(state) {
  return state.creel.reduce((sum, f) => sum + f.value, 0);
}

export function sellCreel(state) {
  const earned = creelValue(state);
  state.coins += earned;
  state.totalEarned += earned;
  state.creel = [];
  return earned;
}

export function buyGear(state, kind) {
  const next = state.gear[kind] + 1;
  const item = GEAR[kind][next];
  if (!item || state.coins < item.price) return null;
  state.coins -= item.price;
  state.gear[kind] = next;
  return item;
}

export function recordCatch(state, species, kg) {
  const value = Math.max(1, Math.round(species.value * (0.55 + kg / species.kg[1])));
  const entry = { speciesId: species.id, kg, value, day: state.day, time: timeOfDay(state).label };
  state.creel.push(entry);
  state.log.unshift(entry);
  state.totalCaught += 1;
  const best = state.caughtSpecies[species.id] || 0;
  const isRecord = kg > best;
  if (isRecord) state.caughtSpecies[species.id] = kg;
  state.lastCatch = { ...entry, species, isRecord, isNew: best === 0 };
  return state.lastCatch;
}

export function advanceTime(state) {
  state.castsThisTime += 1;
  if (state.castsThisTime < 3) return false;
  state.castsThisTime = 0;
  state.timeIdx += 1;
  if (state.timeIdx >= TIMES.length) {
    state.timeIdx = 0;
    state.day += 1;
  }
  return true;
}

export function logbookProgress(state) {
  return { found: Object.keys(state.caughtSpecies).length, total: SPECIES.length };
}
