// The Pawfect Passport: a log of every decision the player made, what happened and what they learned. Entries are written by LevelBase
// (note(), and automatically with every fact card) and read by the Passport scene, which can be opened from anywhere in the game.
// An entry: { lv: 1-3, ok: 'good' | 'bad' | 'info', what, result, learned }.
import { load, save } from './save.js';

const MAX = 160;
export const entries = () => load().passport ?? [];
export const addEntry = e => save({ passport: [...entries(), e].slice(-MAX) });
export const clearLevel = n => save({ passport: entries().filter(e => e.lv !== n) });     // starting a level again replaces its page
export const clearAll = () => save({ passport: [] });                                      // a new dog starts a new passport

// Open the passport on top of whatever scene is running; closing it resumes that scene.
export function openPassport(scene) {
  const from = scene.scene.key;
  scene.scene.pause();
  scene.scene.launch('Passport', { from });
}
