// audio.js — every sound synthesized with WebAudio; no audio files, no network.
// Rain hush, wooden clicks, a padlock clunk, keypad beeps, the dial's ratchet,
// and a small brass chime when a lock gives.

let ctx = null;
let master = null;
let rainGain = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  startRain();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.55;
  return muted;
}
export function isMuted() { return muted; }

function startRain() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.94 + white * 0.06; // brown-ish hush
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.05;
  src.connect(filter).connect(rainGain).connect(master);
  src.start();
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, freq, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  click()    { noiseBurst(0.05, 0.18, 1800); tone(660, 0.05, 'triangle', 0.06); },
  pickup()   { tone(880, 0.12, 'sine', 0.16); tone(1318, 0.18, 'sine', 0.14, null, 0.07); },
  drawer()   { noiseBurst(0.35, 0.12, 420); tone(140, 0.3, 'sawtooth', 0.03, 90); },
  screw()    { for (let i = 0; i < 4; i++) noiseBurst(0.04, 0.14, 2600, i * 0.09); },
  clunk()    { tone(110, 0.22, 'sine', 0.4, 55); noiseBurst(0.08, 0.25, 700); },
  beep(n)    { tone(520 + n * 60, 0.09, 'square', 0.05); },
  wrong()    { tone(196, 0.22, 'square', 0.09); tone(185, 0.3, 'square', 0.09, null, 0.12); },
  ratchet()  { noiseBurst(0.03, 0.2, 3200); tone(240, 0.05, 'triangle', 0.08); },
  unlock()   { sfx.clunk(); tone(1046, 0.35, 'sine', 0.16, null, 0.1); tone(1568, 0.5, 'sine', 0.12, null, 0.2); },
  creak()    { tone(90, 1.1, 'sawtooth', 0.05, 160); noiseBurst(0.9, 0.05, 500); },
  escape()   { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, 'triangle', 0.16, null, i * 0.14)); },
  thunder()  { noiseBurst(1.6, 0.1, 120); },
};
