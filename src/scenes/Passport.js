// The Pawfect Passport: a book (the album spread) with one page per level. The left page lists every decision the player made in that level;
// tapping one opens it on the right page: what they did, what happened, and what they learned. Opened over the running scene (see
// passport.js) from the HUD, the pause menu, the level select, the album and the finale. Closing it resumes whatever was paused.
import { GameScene } from '../view.js';
import { art, button, glow, nine, text, CURSOR } from '../ui.js';
import { music } from '../audio.js';
import { entries } from '../passport.js';
import { sfx } from '../sfx.js';

const ROWS = 6, ROW_H = 34, LIST_Y = 94;
const KIND = { good: { icon: 'check', label: 'Good choice', color: '#6FA07E' }, bad: { icon: 'cross', label: 'Oops!', color: '#C95A52' },
  info: { icon: 'bulb', label: 'Did you know?', color: '#5A3E36' } };
const TABS = [[1, 'Day 1'], [2, 'Check-up'], [3, 'Park Day']];
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

export class Passport extends GameScene {
  constructor() { super('Passport'); }

  init(data) {
    super.init();
    this.from = data?.from;
    this.prev = music.current;
  }

  create() {
    art(this, 0, 0, 'album_bg');
    music.play('passport');
    sfx.play('page');
    text(this, 184, 26, 'Pawfect Passport', 19, { bold: true }).setOrigin(0.5, 0);
    button(this, 524, 6, 104, 26, 'Close', () => this.close(), { kind: 'cream', size: 14 });
    const all = entries();
    const good = all.filter(e => e.ok === 'good').length, bad = all.filter(e => e.ok === 'bad').length;
    text(this, 184, 49, `Good choices: ${good}    Oops: ${bad}`, 12, { color: '#8a6f66' }).setOrigin(0.5, 0);

    // start on the page of the level being played, else the latest page with something on it
    const m = /^Level(\d)$/.exec(this.from ?? '');
    this.lv = m ? +m[1] : (all.length ? Math.max(...all.map(e => e.lv)) : 1);
    this.page = 0;
    this.sel = 0;
    this.dyn = [];
    this.draw();
  }

  close() {
    sfx.play('click');
    if (this.prev) music.play(this.prev);
    this.scene.stop();
    if (this.from) this.scene.resume(this.from);
  }

  list() { return entries().filter(e => e.lv === this.lv); }

  // Everything that changes (tabs, rows, the right page) is rebuilt in one go.
  draw() {
    this.dyn.forEach(o => o.destroy());
    this.dyn = [];
    const add = o => { this.dyn.push(o); return o; };
    const items = this.list(), pages = Math.max(1, Math.ceil(items.length / ROWS));
    this.page = Math.min(this.page, pages - 1);
    this.sel = Math.min(this.sel, Math.max(0, items.length - 1));

    TABS.forEach(([n, label], i) => add(button(this, 66 + i * 80, 66, 76, 24, label, () => { this.lv = n; this.page = 0; this.sel = 0; sfx.play('page'); this.draw(); },
      { kind: n === this.lv ? 'mint' : 'cream', size: 12, slop: 1 })));

    if (!items.length) {
      add(text(this, 184, 150, 'Nothing here yet. Play this level and your choices will be written in the passport!', 14, { color: '#8a6f66', wrap: 220, align: 'center' }).setOrigin(0.5, 0));
      add(text(this, 456, 150, 'Every choice you make is written here, with what happened and what you learned.', 14, { color: '#8a6f66', wrap: 220, align: 'center' }).setOrigin(0.5, 0));
      return;
    }

    items.slice(this.page * ROWS, this.page * ROWS + ROWS).forEach((e, i) => {
      const idx = this.page * ROWS + i, y = LIST_Y + i * ROW_H, k = KIND[e.ok] ?? KIND.info;
      add(art(this, 66, y + 1, `icon_${k.icon}`));
      add(text(this, 104, y + 3, clip(e.what, 62), 12, { wrap: 196 }).setLineSpacing(-3));
      const z = add(this.add.zone(64, y - 1, 242, ROW_H - 2).setOrigin(0).setInteractive({ cursor: CURSOR }));
      glow(this, z);
      z.on('pointerup', () => { this.sel = idx; sfx.play('click'); this.draw(); });
      if (idx === this.sel) add(nine(this, 64, y - 1, 'hover_frame', 242, ROW_H - 2, 2).setDepth(5));
    });
    add(text(this, 184, 308, `Page ${this.page + 1} of ${pages}`, 12, { color: '#8a6f66' }).setOrigin(0.5, 0));
    if (this.page > 0) add(button(this, 66, 302, 60, 24, 'Prev', () => { this.page--; this.sel = this.page * ROWS; this.draw(); }, { kind: 'cream', size: 13, slop: 1 }));
    if (this.page < pages - 1) add(button(this, 246, 302, 60, 24, 'Next', () => { this.page++; this.sel = this.page * ROWS; this.draw(); }, { kind: 'cream', size: 13, slop: 1 }));

    // the right page: the selected decision
    const e = items[this.sel], k = KIND[e.ok] ?? KIND.info, X = 342, WRAP = 212;
    add(art(this, X - 4, 40, `icon_${k.icon}`));
    add(text(this, X + 36, 48, k.label, 17, { color: k.color, bold: true }));
    add(text(this, X, 86, 'What you did', 12, { color: '#8a6f66' }));
    const what = add(text(this, X, 102, e.what, 14, { wrap: WRAP }));
    let y = 102 + Math.ceil(what.height) + 10;
    if (e.result) {
      add(text(this, X, y, 'What happened', 12, { color: '#8a6f66' }));
      const r = add(text(this, X, y + 16, e.result, 14, { color: k.color, wrap: WRAP }));
      y += 16 + Math.ceil(r.height) + 10;
    }
    add(text(this, X, y, 'What you learned', 12, { color: '#8a6f66' }));
    add(text(this, X, y + 16, e.learned, 12, { wrap: WRAP }));
  }
}
