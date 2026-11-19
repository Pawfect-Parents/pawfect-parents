// Music. One looping track plays for each stage of the game (see GAME_DESIGN.md, "Sound"); changing stage crossfades. Jingles (win, fail)
// play once on top and the music ducks under them. Everything goes through Phaser's sound manager, which waits for the first click or tap.
// The tracks are in assets/audio/music (CC0, credits in assets/audio/CREDITS.md) and are loaded by Preload.js.
import { sfx } from './sfx.js';

const VOL = { menu: 0.32, story: 0.38, home: 0.3, vet: 0.34, bath: 0.3, park: 0.3, fetch: 0.26, passport: 0.34, album: 0.34 };   // loudness per track
let game = null, cur = null, want = null, duck = 1;
const timers = new Map();

function fade(sound, to, ms, done) {
  clearInterval(timers.get(sound));
  const from = sound.level ?? 0, t0 = performance.now();      // the level is tracked here: a locked sound's own volume reads stale
  const id = setInterval(() => {
    const u = Math.min(1, (performance.now() - t0) / ms);
    sound.level = from + (to - from) * u;
    sound.setVolume(sound.level);
    if (u >= 1) { clearInterval(id); timers.delete(sound); done?.(); }
  }, 40);
  timers.set(sound, id);
}

function level(key) { return (VOL[key] ?? 0.3) * duck; }

export const music = {
  attach(g) { game = g; },
  get current() { return want; },
  // Start (or keep playing) the looping track for this stage.
  play(key) {
    want = key;
    if (!game || cur?.key === `music_${key}`) return;
    if (!game.cache.audio.exists(`music_${key}`)) return;
    const old = cur;
    if (old) fade(old, 0, 700, () => { old.stop(); old.destroy(); });
    cur = game.sound.add(`music_${key}`, { loop: true, volume: 0 });
    cur.play();
    fade(cur, level(key), 900);
  },
  stop() {
    want = null;
    if (!cur) return;
    const old = cur;
    cur = null;
    fade(old, 0, 500, () => { old.stop(); old.destroy(); });
  },
  // Lower or restore the music (pause menu, the retry screen, a jingle).
  duck(v, ms = 300) {
    duck = v;
    if (cur) fade(cur, level(want), ms);
  },
  // A short tune that plays once, with the music ducked under it.
  jingle(key, vol = 0.7) {
    if (!game || sfx.muted || !game.cache.audio.exists(`music_${key}`)) return;
    const j = game.sound.add(`music_${key}`, { volume: vol });
    music.duck(0.25);
    j.once('complete', () => { j.destroy(); music.duck(1, 800); });
    j.play();
  },
};
