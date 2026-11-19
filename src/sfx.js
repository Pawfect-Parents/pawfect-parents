// Sound effects. Two kinds: code-made chiptune/noise sounds (Web Audio, below) and a few recorded sounds from assets/audio/sfx (CC0, see
// assets/audio/CREDITS.md) played through Phaser's sound manager. Audio starts only after the first click or tap (a browser rule).
// sfx.play(name) is the only call the scenes make; which sounds exist and when they play is listed in GAME_DESIGN.md, "Sound".
let ctx = null;
let muted = false;
let game = null;

function tone(freq, start, dur, { type = 'square', vol = 0.08, slide = 0 } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime + start);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, ctx.currentTime + start + dur);
  g.gain.setValueAtTime(vol, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.02);
}

// A burst of filtered noise: water, scrubbing, cloth.
function noise(start, dur, { freq = 2000, q = 0.8, vol = 0.06, type = 'bandpass' } = {}) {
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(ctx.currentTime + start);
}

const SOUNDS = {
  chime: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.18)),          // right answer
  boop:  () => tone(220, 0, 0.18, { type: 'triangle', vol: 0.12, slide: -60 }),     // gentle wrong
  wag:   () => [0, 0.09].forEach(t => tone(880, t, 0.05, { vol: 0.05 })),
  bark:  () => tone(420, 0, 0.09, { type: 'sawtooth', vol: 0.06, slide: -180 }),
  click: () => tone(660, 0, 0.04, { vol: 0.05 }),
  page:  () => tone(300, 0, 0.12, { type: 'triangle', vol: 0.07, slide: 400 }),
  win:   () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.25)),
  pop:   () => tone(900, 0, 0.06, { type: 'sine', vol: 0.07, slide: -500 }),        // a bubble (the recorded pop replaces this)
  snip:  () => { tone(1800, 0, 0.03, { vol: 0.06 }); tone(1400, 0.04, 0.04, { vol: 0.05 }); },   // the nail clippers
  spray: () => noise(0, 0.17, { freq: 4200, q: 0.5, vol: 0.05 }),                   // the shower
  pour:  () => noise(0, 0.15, { freq: 1500, q: 0.9, vol: 0.05 }),                   // the fountain filling the bowl
  rub:   () => noise(0, 0.1, { freq: 900, q: 0.6, vol: 0.05 }),                     // the brush, the towel
  whoosh: () => noise(0, 0.28, { freq: 700, q: 0.4, vol: 0.07, type: 'highpass' }), // the ball is thrown
  ding:  () => { tone(1568, 0, 0.12, { type: 'sine', vol: 0.08 }); tone(2093, 0.07, 0.2, { type: 'sine', vol: 0.07 }); },   // a bullseye
  lap:   () => [0, 0.22, 0.44].forEach(t => tone(500, t, 0.08, { type: 'sine', vol: 0.05, slide: -200 })),   // the dog drinks
  tick:  () => tone(1200, 0, 0.025, { type: 'triangle', vol: 0.04 }),                // a flea pops up
};

// Recorded sounds: name -> Phaser audio keys (one is picked at random) and volume. If one is not loaded the code-made sound is used.
const FILES = { pop: { keys: ['sfx_pop'], vol: 0.7 }, bark: { keys: ['sfx_bark1', 'sfx_bark2'], vol: 0.6 }, splash: { keys: ['sfx_splash'], vol: 0.7 } };

export const sfx = {
  attach(g) { game = g; },
  unlock() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  },
  play(name) {
    if (muted) return;
    const f = FILES[name];
    if (f && game && f.keys.every(k => game.cache.audio.exists(k))) { game.sound.play(f.keys[Math.floor(Math.random() * f.keys.length)], { volume: f.vol }); return; }
    if (ctx) SOUNDS[name]?.();
  },
  toggle() { muted = !muted; if (game) game.sound.mute = muted; return muted; },
  get muted() { return muted; },
};
