// Sound: small WebAudio voices made on the spot. No audio files, no
// network. The bell is two detuned partials; the sea is filtered noise
// that swells while the game runs.

let ctx = null;
let seaGain = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
    return null;
  }
  startSea();
  return ctx;
}

function startSea() {
  if (!ctx) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.98 + white * 0.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  seaGain = ctx.createGain();
  seaGain.gain.value = 0.05;
  src.connect(filter).connect(seaGain).connect(ctx.destination);
  src.start();
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.11;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(seaGain.gain);
  lfo.start();
}

function tone(freq, seconds, type, gainValue, slideTo) {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  gain.gain.setValueAtTime(gainValue, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

export function sfxClick() { tone(660, 0.06, 'triangle', 0.05); }
export function sfxStep() { tone(140 + Math.random() * 30, 0.05, 'sine', 0.03); }
export function sfxPickup() { tone(520, 0.09, 'triangle', 0.07, 780); }
export function sfxUnlock() { tone(320, 0.08, 'square', 0.04); setTimeout(() => tone(520, 0.1, 'square', 0.04), 70); }
export function sfxSnap() { tone(900, 0.07, 'square', 0.08, 300); }
export function sfxCat() { tone(740, 0.16, 'sine', 0.06, 990); }
export function sfxThunk() { tone(110, 0.18, 'sine', 0.12, 70); }
export function sfxFlame() { tone(240, 0.25, 'sawtooth', 0.02, 480); }

export function sfxBell() {
  if (!ensureAudio()) return;
  const t = ctx.currentTime;
  for (const [freq, gainValue, decay] of [[392, 0.16, 2.6], [587, 0.08, 1.8], [784, 0.05, 1.2], [1175, 0.03, 0.7]]) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + decay + 0.05);
  }
}

export function sfxWin() {
  sfxBell();
  setTimeout(() => tone(523, 0.3, 'triangle', 0.06), 220);
  setTimeout(() => tone(659, 0.3, 'triangle', 0.06), 420);
  setTimeout(() => tone(784, 0.5, 'triangle', 0.07), 620);
}
