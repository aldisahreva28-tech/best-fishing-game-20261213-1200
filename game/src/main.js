// Lantern Tide — boot, input, and the game loop.

import { newGame, recordCatch, sellCreel, buyGear } from './state.js';
import { speciesById } from './world.js';
import {
  startCharge, releaseCast, hookFish, missBite,
  updateBobber, updateFight, updateAmbient, splash,
} from './fishing.js';
import { drawScene, drawPowerMeter, drawTensionMeter, W, H } from './render.js';
import {
  drawHud, drawCatchCard, drawLogPanel, drawShopPanel,
  BUTTONS, spotTabRect, gearRowRect, inRect,
} from './ui.js';
import * as sfx from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const state = newGame(seed);
const mouse = { x: 820, y: 470, down: false };
let last = performance.now();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * W,
    y: (event.clientY - rect.top) / rect.height * H,
  };
}

function press() {
  if (state.panel) return;
  if (state.phase === 'caught') { state.phase = 'idle'; state.lastCatch = null; return; }
  if (state.phase === 'bite') {
    hookFish(state);
    sfx.soundHook();
    splash(state, state.bobber.tx, state.bobber.ty, 18);
    return;
  }
  if (state.phase === 'idle') startCharge(state);
}

function release() {
  if (state.phase === 'charging') {
    releaseCast(state, mouse.x);
    sfx.soundCast();
  }
}

function clickUi(mx, my) {
  if (state.panel) {
    if (inRect(mx, my, BUTTONS.close)) { state.panel = null; sfx.soundClick(); return true; }
    if (state.panel === 'shop') {
      if (inRect(mx, my, BUTTONS.sell) && state.creel.length) {
        const earned = sellCreel(state);
        state.message = `Sold the creel for ${earned} coins.`;
        state.messageT = state.t;
        sfx.soundCoin();
        return true;
      }
      const kinds = ['rod', 'line', 'bait'];
      for (let i = 0; i < kinds.length; i++) {
        if (inRect(mx, my, gearRowRect(i))) {
          const item = buyGear(state, kinds[i]);
          if (item) {
            state.message = `${item.name} — a fine choice.`;
            state.messageT = state.t;
            sfx.soundCoin();
          }
          return true;
        }
      }
    }
    return true;
  }
  if (inRect(mx, my, BUTTONS.log)) { state.panel = 'log'; sfx.soundClick(); return true; }
  if (inRect(mx, my, BUTTONS.shop)) { state.panel = 'shop'; sfx.soundClick(); return true; }
  for (let i = 0; i < 3; i++) {
    if (inRect(mx, my, spotTabRect(i)) && state.phase === 'idle') {
      state.spot = i;
      sfx.soundClick();
      return true;
    }
  }
  return false;
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGameCoords(e);
  mouse.x = p.x; mouse.y = p.y;
});
canvas.addEventListener('pointerdown', (e) => {
  const p = toGameCoords(e);
  mouse.x = p.x; mouse.y = p.y; mouse.down = true;
  if (!clickUi(p.x, p.y)) press();
});
window.addEventListener('pointerup', () => { mouse.down = false; release(); });
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); mouse.down = true; press(); }
  if (e.key >= '1' && e.key <= '3' && state.phase === 'idle' && !state.panel) state.spot = Number(e.key) - 1;
  if (e.key === 'l' || e.key === 'L') state.panel = state.panel === 'log' ? null : 'log';
  if (e.key === 's' || e.key === 'S') state.panel = state.panel === 'shop' ? null : 'shop';
  if (e.key === 'Escape') state.panel = null;
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') { mouse.down = false; release(); }
});

function update(dt) {
  state.t += dt;
  updateAmbient(state, dt);
  if (state.panel) return;
  if (state.phase === 'charging') {
    state.power += dt * 0.85 * state.powerDir;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  }
  updateBobber(state, dt);
  if (state.phase === 'waiting' && state.t >= state.biteAt) {
    state.phase = 'bite';
    state.biteWindow = state.t + 0.95;
    sfx.soundBite();
    splash(state, state.bobber.tx, state.bobber.ty, 10);
  } else if (state.phase === 'bite' && state.t > state.biteWindow) {
    missBite(state);
  }
  if (state.phase === 'fighting') {
    const outcome = updateFight(state, dt, mouse.down);
    if (outcome === 'caught') sfx.soundCatch(state.lastCatch.species.rarity);
    if (outcome === 'snapped') sfx.soundSnap();
    if (outcome === 'escaped') sfx.soundSplash();
  }
}

function draw() {
  drawScene(ctx, state);
  drawHud(ctx, state);
  if (state.phase === 'charging') drawPowerMeter(ctx, state);
  if (state.phase === 'fighting') drawTensionMeter(ctx, state);
  if (state.phase === 'caught') drawCatchCard(ctx, state);
  if (state.panel === 'log') drawLogPanel(ctx, state);
  if (state.panel === 'shop') drawShopPanel(ctx, state);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=start|fight|catch|shop poses a real moment of play.
function stageShot(name) {
  state.coins = 148;
  state.totalCaught = 9;
  state.totalEarned = 96;
  const seedCatches = [['perch', 0.72], ['dace', 0.34], ['pike', 1.9], ['koi', 1.12], ['minnow', 0.18]];
  for (const [id, kg] of seedCatches) recordCatch(state, speciesById(id), kg);
  state.lastCatch = null;
  if (name === 'start') {
    state.spot = 1;
    state.timeIdx = 0;
    state.phase = 'waiting';
    state.bobber = { x: 880, y: 470, tx: 880, ty: 470, t: 1 };
    state.biteAt = state.t + 999;
    state.message = 'Dawn on the Lantern Channel. Something is circling the bobber…';
    state.messageT = state.t;
  } else if (name === 'fight') {
    state.spot = 1;
    state.timeIdx = 2;
    state.phase = 'fighting';
    state.bobber = { x: 840, y: 478, tx: 840, ty: 478, t: 1 };
    state.fight = {
      species: speciesById('pike'), kg: 2.35, distance: 0.58, tension: 71,
      surge: 1.1, surgeT: 0.8, fishX: 810, fishY: 486, jumpT: 0.34,
    };
    mouse.down = true;
  } else if (name === 'catch') {
    state.spot = 2;
    state.timeIdx = 3;
    recordCatch(state, speciesById('eel'), 1.28);
    state.phase = 'caught';
  } else if (name === 'shop') {
    state.spot = 0;
    state.timeIdx = 1;
    state.gear = { rod: 1, line: 1, bait: 0 };
    state.panel = 'shop';
  }
}

const shot = params.get('shot');
if (shot) {
  stageShot(shot);
  // Settle ambient motion into a lively frame without playing the moment out.
  state.t = 12.5;
  for (let i = 0; i < 60; i++) {
    state.t += 1 / 30;
    updateAmbient(state, 1 / 30);
    if (state.bobber && state.phase === 'waiting') updateBobber(state, 1 / 30);
    if (state.fight && state.rng() < 0.5) {
      state.particles.push({
        x: state.fight.fishX + (state.rng() - 0.5) * 90, y: state.fight.fishY + 10,
        vx: (state.rng() - 0.5) * 80, vy: -70 - state.rng() * 80,
        life: 0.55, t: 0, r: 2 + state.rng() * 2.2,
      });
    }
  }
  draw();
  document.title = 'shot-ready';
} else {
  requestAnimationFrame(frame);
}
