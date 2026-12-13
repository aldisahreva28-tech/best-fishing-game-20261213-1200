// Lantern Tide — tiny WebAudio sounds, all synthesized, no files.

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function soundCast() { tone(520, 0.28, 'sine', 0.05, 180); }
export function soundSplash() { tone(300, 0.18, 'triangle', 0.1, 90); tone(720, 0.1, 'sine', 0.04, 300, 0.03); }
export function soundBite() { tone(880, 0.12, 'square', 0.05); tone(1174, 0.16, 'square', 0.05, null, 0.11); }
export function soundHook() { tone(392, 0.14, 'triangle', 0.12, 587); }
export function soundSnap() { tone(1400, 0.2, 'sawtooth', 0.07, 140); }
export function soundCatch(rarity) {
  const base = [523, 587, 659, 784];
  base.forEach((f, i) => tone(f * (rarity >= 2 ? 1.5 : 1), 0.32, 'triangle', 0.11, null, i * 0.11));
  if (rarity >= 3) tone(1568, 0.7, 'sine', 0.1, null, 0.48);
}
export function soundCoin() { tone(1318, 0.12, 'square', 0.05); tone(1760, 0.22, 'square', 0.05, null, 0.08); }
export function soundClick() { tone(660, 0.06, 'triangle', 0.06); }
