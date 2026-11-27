// Gobble Dash — all sound is synthesized with WebAudio. No audio files,
// no network: every gobble, thud and jingle is an oscillator envelope.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, when = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(gain).connect(ac.destination);
  src.start(t0);
}

// A turkey gobble: three fast descending clucks.
export function playGobble() {
  tone(620, 0.09, 'square', 0.12, 0, 380);
  tone(560, 0.09, 'square', 0.12, 0.09, 340);
  tone(700, 0.16, 'square', 0.14, 0.18, 300);
}

export function playJump() { tone(280, 0.16, 'sine', 0.14, 0, 620); }
export function playDoubleJump() { tone(420, 0.14, 'sine', 0.12, 0, 840); }
export function playDash() { noiseBurst(0.18, 0.1); tone(900, 0.14, 'sawtooth', 0.05, 0, 300); }
export function playPickup() { tone(880, 0.08, 'sine', 0.12); tone(1320, 0.12, 'sine', 0.1, 0.07); }
export function playPie() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'triangle', 0.12, i * 0.07)); }
export function playHit() { noiseBurst(0.22, 0.22); tone(160, 0.25, 'sawtooth', 0.16, 0, 70); }
export function playClick() { tone(700, 0.05, 'sine', 0.08); }
export function playSpotted() { tone(980, 0.1, 'square', 0.1); tone(980, 0.1, 'square', 0.1, 0.12); }
export function playCaught() {
  [392, 370, 349, 311].forEach((f, i) => tone(f, 0.22, 'sawtooth', 0.14, i * 0.16));
  noiseBurst(0.4, 0.12, 0.1);
}
export function playEscaped() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.11));
  tone(1568, 0.5, 'sine', 0.08, 0.55);
}
