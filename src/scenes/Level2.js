// Level 2: Check-up Day (GAME_DESIGN.md §7). Task 1 Spot the Difference at the vet (a healthy dog and the right products vs your dog
// and the bag from home; tap what looks different, the vet compares both sides), the vaccine cutscene and "That evening", then
// Task 2 Bath Time: drag each care item from the shelf onto the right part of the dog, which opens that step's mini-game
// (brush the teeth, clip the nails, lather, rinse, towel, whack-a-flea), then the flea drops.
// Art and layout: asset groups 10 and 12 (SPOT, BATH, Z_* in tools/sprites.py, mirrored in LEVEL2). Cancel/retry rules: see LevelBase.js.
import { LevelBase } from './LevelBase.js';
import { LEVEL2 } from '../content.js';
import { art, compareCard, cue, glow, heart, nine, text, touchable, W } from '../ui.js';
import { sfx } from '../sfx.js';
import { music } from '../audio.js';

const COAT_CU = ['teeth', 'coat', 'paws', 'ears', 'toy'];                          // comparison photos that show the dog come per coat
const PART_NAMES = { teeth: 'the teeth', paws: 'the paws', coat: 'the coat', neck: 'the neck' };
const BATH_PARTS = ['neck', 'teeth', 'paws', 'coat'];                              // drop targets on the dog, most specific first
const CELL = 8;                                                                    // art px per cell on the dog (shampoo and towel coverage)
const rnd = a => a[Math.floor(Math.random() * a.length)];
const even = n => Math.round(n / 2) * 2;                                           // keep moving art on whole art pixels

export class Level2 extends LevelBase {
  constructor() { super('Level2'); }

  create() {
    this.setup(LEVEL2, 2);
    const task = this.entry.task ?? 'spot';
    art(this, 0, 0, task === 'spot' ? 'spot_bg' : 'bath_bg');
    this.setupUi();
    music.play(task === 'spot' ? 'vet' : 'bath');
    this.startTask(task);
  }

  demos() {
    const L = LEVEL2.spot.layout, B = LEVEL2.bath, Z = B.zoom, BL = B.layout;
    const yx = W(L.frames[1] + L.dogDx), yy = W(L.dogFeet - L.bigGround);
    const dx = W(BL.matX), dy = W(BL.matFeet - BL.bigGround);
    const [bx, by] = Z.dog.map(W), [nx, ny] = Z.nails.bases[0], [fx, fy] = Z.fleas.spots[0];
    return {
      spot: { caption: 'Tap anything that looks different in the two pictures.', steps: [{ tap: [yx + W(56), yy + W(54)] }, { tap: [W(L.frames[1] + 46), W(156)] }] },
      bath: { caption: 'Drag a thing from the shelf onto the right part of {name}.',
              steps: [{ drag: [[W(BL.shelfXs[0]) + 26, W(BL.boards[0]) - 12], [dx + W(66), dy + W(28)]], carry: 'care_toothbrush', arc: 30 }] },
      brush: { caption: 'Press and rub back and forth over the dirty teeth.', steps: [{ rub: [[W(84), W(100)], [W(244), W(100)]] }] },
      clip: { caption: 'Drag the clippers to the clear tip of a nail.', steps: [{ drag: [[W(262), W(134)], [W(nx), W(ny - 30)]], carry: 'zb_clippers', arc: 20 }] },
      lather: { caption: 'Press and rub all over {name} to make bubbles.', steps: [{ rub: [[bx + W(20), by + W(36)], [bx + W(56), by + W(36)]] }] },
      rinse: { caption: 'Press and move the shower over the bubbles.', steps: [{ rub: [[bx + W(24), by + W(8)], [bx + W(56), by + W(8)]] }] },
      towel: { caption: 'Press and rub over {name} to dry them off.', steps: [{ rub: [[bx + W(20), by + W(36)], [bx + W(56), by + W(36)]] }] },
      whack: { caption: 'Tap each flea before it hides!', steps: [{ tap: [W(fx), W(fy - 6)] }] },
    };
  }

  startTask(task, retry = false) {
    this.cancel();
    this.task = task;
    const run = this.run;
    this.meter.reset();
    this.setDemo(null);
    if (task === 'spot') { this.speaker = 'vet'; this.spot(run, retry); }
    else { this.speaker = 'parent'; this.hud.setTask('bath', 'Bath time  2 of 2'); this.bath(run, retry); }
  }

  // ---------------------------------------------------------------- Task 1: Spot the Difference
  async spot(run, retry) {
    const S = LEVEL2.spot, L = S.layout;
    this.found = new Set();
    this.hud.setTask('magnifier', `Found 0 of ${S.total}`);
    const sides = L.frames.map((fx, i) => this.picture(fx, i === 0 ? 'healthy' : 'yours'));
    // hovering a part (or product) lights it up in both pictures
    const pair = id => sides.map(s => s.parts[id]);
    for (const id of [...S.bodyParts, ...S.tray]) {
      const [a, b] = pair(id);
      for (const p of [a, b]) {
        p.hit.on('pointerover', () => { a.light.show(); b.light.show(); }).on('pointerout', () => { a.light.hide(); b.light.hide(); })
          .on('pointerup', () => { sfx.play('click'); this.onAct?.(id); });
      }
    }
    this.yours = sides[1];
    await this.say(S.intro); if (!this.alive(run)) return;
    this.setDemo('spot');
    await this.showDemo('spot'); if (!this.alive(run)) return;
    this.nextHint();

    while (this.found.size < S.total) {
      const id = await new Promise(r => { this.onAct = r; }); if (!this.alive(run)) return;
      this.onAct = null;
      pair(id).forEach(p => p.light.hide());
      this.progress();
      await this.inspect(id, run); if (!this.alive(run)) return;
      this.nextHint();
    }
    this.hintText = null;
    await this.say(S.done); if (!this.alive(run)) return;
    this.handOff('vaccine', 'bath');                    // the vaccine, "That evening", then back here for the bath
  }

  // One framed picture: the dog (with every problem on "your" side), the tray of products, invisible pixel-exact hit shapes and
  // hover rings. Returns { parts: { id: { hit, light } } } and the dog's top-left for placing found circles.
  picture(fx, side) {
    const S = LEVEL2.spot, L = S.layout, yours = side === 'yours';
    const x0 = W(fx + L.dogDx), y0 = W(L.dogFeet - L.bigGround);
    this.own(text(this, W(fx + 45) + 60, W(L.top + 3), yours ? this.dogName : 'Healthy', 14).setOrigin(0.5, 0).setDepth(20));
    this.own(art(this, x0, y0, `big_${this.coat}`).setDepth(10));
    if (yours) for (const n of ['nails', 'ears', 'teeth', 'fleas']) this.own(art(this, x0, y0, `issue_${n}`).setDepth(11));
    const parts = {};
    for (const id of S.bodyParts) {
      const ring = this.own(art(this, x0, y0, `ring_${id}`).setDepth(12).setVisible(false));
      const hit = this.own(art(this, x0, y0, `part_${id}`).setAlpha(0.001).setDepth(13));
      touchable(hit, { exact: true });
      parts[id] = { hit, light: { show: () => ring.setVisible(true), hide: () => ring.setVisible(false) } };
    }
    S.tray.forEach((id, i) => {
      this.own(text(this, W(fx + L.itemXs[i]), W(L.labelY), S.labels[id], 11, { align: 'center' }).setOrigin(0.5, 0).setLineSpacing(-2).setDepth(20));   // what each product is
      const key = `tray_${id}_${yours && id !== 'brush' ? 'home' : 'dog'}`;
      const img = this.own(art(this, W(fx + L.itemXs[i]), W(L.itemBottom), key, 0.5, 1).setDepth(10));
      touchable(img, { pad: 4 });
      parts[id] = { hit: img, light: glow(this, img, { hover: false }) };
    });
    return { fx, x0, y0, parts };
  }

  nextHint() {
    const S = LEVEL2.spot;
    const left = Object.entries(S.diffs).find(([k]) => !this.found.has(k));
    if (left) this.setHint(S.hint.replace('{part}', S.names[left[1].part]));
  }

  // A tap on a part or product: a real difference gets circled and the vet compares the two sides; a decoy or a repeat gets a short line.
  async inspect(id, run) {
    const S = LEVEL2.spot;
    const diff = Object.entries(S.diffs).find(([, d]) => d.part === id);
    if (!diff) { await this.say(S.decoys[id]); return; }
    if (this.found.has(diff[0])) { await this.say(S.already); return; }
    this.markFound(diff[0]);
    this.note('good', `Spotted: ${S.found[diff[0]]}`, diff[1].fact, 15);
    await this.wait(400); if (!this.alive(run)) return;
    const D = diff[1], suffix = COAT_CU.includes(D.part) ? `_${this.coat}` : '';
    await this.modal(() => compareCard(this, { body: this.f(D.fact), pics: [
      { key: `cu_${D.part}_healthy${suffix}`, label: 'Healthy', hit: D.hit, ring: `found_cu_${D.part}` },
      { key: `cu_${D.part}_yours${suffix}`, label: this.dogName, hit: D.hit, ring: `found_cu_${D.part}` }] }));
  }

  markFound(d) {
    const S = LEVEL2.spot, D = S.diffs[d], y = this.yours;
    this.found.add(d);
    this.gain(15);
    this.hud.setTask('magnifier', `Found ${this.found.size} of ${S.total}`);
    let x, top;
    if (D.ring) { x = y.x0 + W(D.ring[0]); top = y.y0 + W(D.ring[1]); }
    else {
      const img = y.parts[D.part].hit;
      x = img.x - 20; top = img.y - img.displayHeight / 2 - 18;
    }
    this.own(art(this, x, top, 'found_ring_small').setDepth(14));
  }

  // ---------------------------------------------------------------- Task 2: Bath Time
  async bath(run, retry) {
    const B = LEVEL2.bath, L = B.layout;
    // the dog (with the problems still showing), its hover rings and the shapes used to tell which part an item is over
    const dog = this.own(this.add.container(W(L.matX), W(L.matFeet - L.bigGround)).setDepth(20));
    this.bigDog = art(this, 0, 0, `big_${this.coat}`);
    dog.add(this.bigDog);
    this.issues = {};
    for (const n of ['nails', 'teeth', 'fleas']) { this.issues[n] = art(this, 0, 0, `issue_${n}`); dog.add(this.issues[n]); }
    this.rings = {};
    for (const p of BATH_PARTS) { this.rings[p] = art(this, 0, 0, `ring_${p}`).setVisible(false); dog.add(this.rings[p]); }
    this.dogBox = dog;
    this.wet = false;

    this.done = new Set();
    this.phase = 'mat';
    B.order.forEach((id, i) => this.shelfItem(id, i, run));
    await this.say(retry ? B.hint : B.intro); if (!this.alive(run)) return;
    this.setDemo('bath');
    await this.showDemo('bath'); if (!this.alive(run)) return;
    this.setHint(B.hint);
    await new Promise(r => { this.bathDone = r; }); if (!this.alive(run)) return;
    this.hintText = null;
    this.bigDog.setFrame(1);
    sfx.play('wag');
    await this.say(B.done); if (!this.alive(run)) return;
    this.complete(run);
  }

  // The flea drops go on the back of the neck: a pulsing highlight, a bobbing arrow and a tag say exactly where.
  neckGuide() {
    const d = this.dogBox, tx = d.x + 90;
    const mark = this.own(art(this, d.x, d.y, 'ring_neck').setDepth(25));
    this.tweens.add({ targets: mark, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });
    const tag = this.own(this.add.container(tx - 76, 110).setDepth(121));
    tag.add([nine(this, 0, 0, 'card_info', 152, 30, 6), text(this, 76, 7, 'Back of the neck', 13).setOrigin(0.5, 0)]);
    this.guide = [mark, tag, this.own(cue(this, tx - 16, d.y + 32))];
    this.setHint(this.f(LEVEL2.bath.hints.drops));
  }

  // The dog on the mat is soaking wet between the shampoo and the towel.
  setWet(on) {
    this.wet = on;
    if (on) this.bigDog.setTexture(`big_wet_${this.coat}`);
    else this.bigDog.setTexture(`big_${this.coat}`, 0);
  }

  // A care item on the shelf: drag it onto the dog. Its own pixels are the grab area (the shelf is tight).
  shelfItem(id, i, run) {
    const B = LEVEL2.bath, L = B.layout;
    const key = { shampoo: 'tray_shampoo_dog', flea: 'tray_flea_dog' }[id] ?? `care_${id}`;
    const home = { x: W(L.shelfXs[i % 2]), y: W(L.boards[Math.floor(i / 2)]) };
    const img = this.own(art(this, home.x, home.y, key, 0, 1).setDepth(40));
    touchable(img, { exact: true, draggable: true });
    glow(this, img);
    const back = () => this.tweens.add({ targets: img, x: home.x, y: home.y, duration: 220 });
    let over = null;
    img.on('dragstart', () => { this.progress(); sfx.play('click'); img.setDepth(60); });
    img.on('drag', (p, x, y) => {
      img.setPosition(even(x), even(y));
      const now = this.partAt(p.worldX, p.worldY);
      if (now !== over) { if (over) this.rings[over].setVisible(false); if (now) this.rings[now].setVisible(true); over = now; }
    });
    img.on('dragend', async () => {
      img.setDepth(40);
      if (over) this.rings[over].setVisible(false);
      const part = over;
      over = null;
      if (!part) { back(); return; }
      await this.drop(id, part, img, back, run);
    });
  }

  // Which body part (if any) is under a canvas point: the part masks, looked up by pixel.
  partAt(px, py) {
    const d = this.dogBox, x = Math.floor((px - d.x) / 2), y = Math.floor((py - d.y) / 2);
    if (this.phase === 'drops' && Math.hypot(px - (d.x + 90), py - (d.y + 46)) < 36) return 'neck';      // a generous target for the flea drops
    if (x < 0 || y < 0 || x >= 76 || y >= 62) return null;
    return BATH_PARTS.find(p => this.textures.getPixelAlpha(x, y, `part_${p}`) > 0) ?? null;
  }

  async drop(id, part, img, back, run) {
    const B = LEVEL2.bath, it = B.items[id];
    const allowed = { mat: ['toothbrush', 'clippers'], shampoo: ['shampoo'], towel: ['towel'], comb: ['comb'], drops: ['flea'] }[this.phase] ?? [];
    back();
    if (this.done.has(id)) { await this.say(B.notYet.done); return; }
    if (!allowed.includes(id)) { await this.say(B.notYet[id] ?? B.hint); return; }
    if (it.part !== part && !(it.part === 'coat' && part !== 'neck')) {
      this.gain(-5);
      this.note('bad', `Used the ${it.name} on ${PART_NAMES[part]}`, B.wrong.replace('{item}', it.name).replace('{part}', it.part === 'paws' ? 'paws (nails)' : it.part), -5);
      await this.say(B.wrong.replace('{item}', it.name).replace('{part}', it.part === 'paws' ? 'paws (nails)' : it.part));
      return;
    }
    // right place: say what to do, play the mini-game, then the lesson
    this.done.add(id);
    img.setVisible(false).disableInteractive();
    await this.say(it.line); if (!this.alive(run)) return;
    const game = { toothbrush: () => this.brushGame(run), clippers: () => this.clipGame(run), shampoo: () => this.lather(run), towel: () => this.towelGame(run),
      comb: () => this.fleaGame(run), flea: async () => true }[id];
    this.setHint(null);
    if (!await game() || !this.alive(run)) return;
    this.setHint(B.hint);
    this.did(`Used the ${it.name} on ${PART_NAMES[it.part]}`);
    if (it.issue) this.tweens.add({ targets: this.issues[it.issue], alpha: 0, duration: 500 });
    this.gain(15);
    this.bigDog.setFrame?.(this.wet ? 0 : 1);
    this.time.delayedCall(700, () => { if (!this.wet && this.bigDog.active) this.bigDog.setFrame(0); });
    await this.card('good', it.after, it.title); if (!this.alive(run)) return;

    if (this.phase === 'mat' && this.done.has('toothbrush') && this.done.has('clippers')) {
      await this.say(B.shower); if (!this.alive(run)) return;
      this.phase = 'shampoo';
    } else if (id === 'shampoo') {
      this.setWet(true);
      await this.say(B.dry); if (!this.alive(run)) return;
      this.phase = 'towel';
    } else if (id === 'towel') {
      this.setWet(false);
      await this.say(B.fleas); if (!this.alive(run)) return;
      this.phase = 'comb';
    } else if (id === 'comb') {
      this.phase = 'drops';
      this.neckGuide();
    } else if (id === 'flea') {
      this.guide?.forEach(o => o.destroy());
      this.bathDone?.();
    }
  }

  // ---------------------------------------------------------------- the zoomed-in mini-games
  // A soap bubble that floats up a little, then pops.
  bubble(z, x, y, depth = 86) {
    const b = z.add(this.add.image(even(x + rnd([-6, -4, 0, 4, 6])), even(y), 'zb_bubble', rnd([0, 1, 1, 2, 3])).setScale(2).setDepth(depth).setAlpha(0));
    this.tweens.add({ targets: b, alpha: 1, y: b.y - 10, duration: 240 });
    this.time.delayedCall(650 + Math.random() * 500, () => {
      if (!b.active) return;
      sfx.play('pop');
      b.setFrame(4);
      this.tweens.add({ targets: b, alpha: 0, duration: 260, onComplete: () => b.active && b.destroy() });
    });
  }

  // ---- brushing the teeth: rub the brush over each dirty tooth until its tartar is gone
  async brushGame(run) {
    const I = LEVEL2.bath.items.toothbrush, T = LEVEL2.bath.zoom.teeth;
    const z = this.zoomLayer(), ban = this.banner(z, I.cap);
    z.add(art(this, 0, 0, `zb_teeth_${this.coat}`).setDepth(81));
    const tartar = T.map(([x, y], i) => z.add(this.add.image(W(x), W(y), 'zb_tartar', i).setOrigin(0).setScale(2).setDepth(82)));
    const brush = z.add(this.add.image(W(236), W(124), 'zb_brush').setOrigin(8 / 44, 2 / 26).setScale(2).setDepth(90));
    this.setDemo('brush');
    await this.showDemo('brush'); if (!this.alive(run)) return false;
    this.setHint(I.cap);
    const NEED = 260, rub = T.map(() => 0);
    let left = T.length, last = null, acc = 0;
    await new Promise(done => {
      z.pad.on('pointerdown', p => { last = [p.worldX, p.worldY]; });
      z.pad.on('pointerup', () => { last = null; });
      z.pad.on('pointermove', p => {
        if (!p.isDown) { last = null; return; }
        if (!last) last = [p.worldX, p.worldY];
        const d = Math.hypot(p.worldX - last[0], p.worldY - last[1]);
        last = [p.worldX, p.worldY];
        brush.setPosition(even(p.worldX), even(p.worldY));
        this.progress();
        let over = false;
        T.forEach(([x, y, w, h], i) => {
          if (p.worldX < W(x) - 8 || p.worldX > W(x + w) + 8 || p.worldY < W(y) - 8 || p.worldY > W(y + h) + 8) return;
          over = true;
          if (rub[i] >= NEED) return;
          rub[i] += d;
          tartar[i].setAlpha(Math.max(0, 1 - rub[i] / NEED));
          if (rub[i] >= NEED) { left--; tartar[i].setVisible(false); sfx.play('chime'); heart(this, W(x + w / 2), W(y + h / 2)); }
        });
        acc += d;
        if (over && acc > 16) { acc = 0; this.bubble(z, p.worldX, p.worldY); sfx.play('rub'); }
        if (left === 0) done();
      });
    });
    z.pad.removeAllListeners();
    await this.wait(500); if (!this.alive(run)) return false;
    z.close();
    return true;
  }

  // ---- clipping the nails: drag the clippers to the clear tip of each claw; the pink part (the quick) must not be cut
  async clipGame(run) {
    const I = LEVEL2.bath.items.clippers, N = LEVEL2.bath.zoom.nails;
    const z = this.zoomLayer(), ban = this.banner(z, I.cap);
    z.add(art(this, 0, 0, `zb_nails_${this.coat}`).setDepth(81));
    const nails = N.bases.map(([cx, by]) => z.add(this.add.image(W(cx - N.w / 2), W(by - N.h), 'zb_nail', 0).setOrigin(0).setScale(2).setDepth(82)));
    const home = { x: W(250), y: W(124) };
    const cl = z.add(touchable(this.add.image(home.x, home.y, 'zb_clippers', 0).setOrigin(0).setScale(2).setDepth(90), { pad: 8, draggable: true }));
    this.setDemo('clip');
    await this.showDemo('clip'); if (!this.alive(run)) return false;
    this.setHint(I.cap);
    const snipped = new Set();
    let told = false, busy = false;
    const back = () => this.tweens.add({ targets: cl, x: home.x, y: home.y, duration: 220 });
    cl.on('dragstart', () => { sfx.play('click'); this.progress(); });
    cl.on('drag', (p, x, y) => cl.setPosition(even(x), even(y)));
    await new Promise(done => {
      cl.on('dragend', async () => {
        if (busy) return;
        const jx = cl.x + W(3), jy = cl.y + W(12);
        const i = N.bases.findIndex(([cx, by]) => !snipped.has(by + ':' + cx) && jx >= W(cx - 9) && jx <= W(cx + 9) && jy >= W(by - N.h - 6) && jy <= W(by));
        if (i < 0) { back(); return; }
        const [cx, by] = N.bases[i], tipEnd = W(by - N.h + N.tip);
        if (jy <= tipEnd) {                                          // the clear tip: snip
          snipped.add(by + ':' + cx);
          cl.setFrame(1); sfx.play('snip'); this.progress();
          nails[i].setFrame(1);
          const bit = z.add(this.add.image(nails[i].x, nails[i].y, 'zb_nail', 2).setOrigin(0).setScale(2).setDepth(83));
          this.tweens.add({ targets: bit, y: bit.y + W(50), alpha: 0, duration: 520, onComplete: () => bit.active && bit.destroy() });
          this.time.delayedCall(200, () => cl.active && cl.setFrame(0));
          back();
          if (snipped.size === N.bases.length) done();
          return;
        }
        back();                                                        // the pink quick: ouch
        busy = true;
        this.gain(-5);
        this.note('bad', 'Snipped the pink part of a nail', I.quick, -5);
        if (!told) { told = true; await this.say(I.quick); } else ban.flash(I.quickShort);
        busy = false;
      });
    });
    await this.wait(500); if (!this.alive(run)) return false;
    z.close();
    return true;
  }

  // ---- the whole dog in the shower tray (shampoo, rinse) or on the mat (towel). Returns the dog's top-left (canvas px).
  showerScene(z, { tray, wet }) {
    const [dx, dy] = LEVEL2.bath.zoom.dog.map(W);
    z.add(art(this, 0, 0, 'bw_bg').setDepth(81));
    if (tray) z.add(art(this, 0, 0, 'bw_tray_back').setDepth(82));
    const dog = z.add(art(this, dx, dy, wet ? `big_wet_${this.coat}` : `big_${this.coat}`).setDepth(84));
    if (tray) z.add(art(this, 0, 0, 'bw_tray_front').setDepth(87));
    return { dx, dy, dog };
  }

  // Which 8x8-art-pixel cells of the dog have enough dog in them to count (so the cells at the edges do not need rubbing).
  dogCells(cell = CELL) {
    const key = `big_wet_${this.coat}`, cols = Math.ceil(76 / cell), rows = Math.ceil(62 / cell), valid = new Set();
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      let n = 0;
      for (let y = r * cell; y < Math.min(62, (r + 1) * cell); y++) for (let x = c * cell; x < Math.min(76, (c + 1) * cell); x++) if (this.textures.getPixelAlpha(x, y, key) > 0) n++;
      if (n >= cell * cell / 8) valid.add(r * cols + c);
    }
    return { cols, rows, valid };
  }

  // A little progress bar under the dog, drawn with the same meter art as the HUD.
  progressBar(z) {
    z.add(art(this, 258, 318, 'meter_frame').setDepth(88));
    const fill = z.add(art(this, 260, 320, 'meter_fill_green').setDepth(89));
    fill.setCrop(0, 0, 0, 6);
    return u => fill.setCrop(0, 0, Math.round(62 * Math.min(1, u)), 6);
  }

  // ---- shampoo, then rinse: bubbles pop up wherever the dog is rubbed; then the shower washes them away
  async lather(run) {
    const I = LEVEL2.bath.items.shampoo;
    const z = this.zoomLayer(), ban = this.banner(z, I.cap);
    const { dx, dy } = this.showerScene(z, { tray: true, wet: true });
    const { cols, valid } = this.dogCells(), covered = new Set(), foam = [];
    const bar = this.progressBar(z);
    this.setDemo('lather');
    await this.showDemo('lather'); if (!this.alive(run)) return false;
    this.setHint(I.cap);
    let last = null, acc = 0, half = false;
    await new Promise(done => {
      z.pad.on('pointerdown', p => { last = [p.worldX, p.worldY]; });
      z.pad.on('pointerup', () => { last = null; });
      z.pad.on('pointermove', p => {
        if (!p.isDown) { last = null; return; }
        if (!last) last = [p.worldX, p.worldY];
        acc += Math.hypot(p.worldX - last[0], p.worldY - last[1]);
        last = [p.worldX, p.worldY];
        const lx = Math.floor((p.worldX - dx) / 2), ly = Math.floor((p.worldY - dy) / 2);
        if (lx < 0 || ly < 0 || lx >= 76 || ly >= 62 || this.textures.getPixelAlpha(lx, ly, `big_wet_${this.coat}`) <= 0) return;
        this.progress();
        if (acc > 10) {
          acc = 0;
          const f = z.add(this.add.image(even(p.worldX + rnd([-6, -3, 0, 3, 6])), even(p.worldY + rnd([-6, -3, 0, 3, 6])), 'zb_foam', rnd([0, 1, 1, 2, 2, 3])).setScale(2).setDepth(85).setAlpha(0));
          this.tweens.add({ targets: f, alpha: 1, duration: 120 });
          this.tweens.add({ targets: f, y: f.y - 2, duration: 500 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
          foam.push(f);
          sfx.play('rub');
        }
        const c0 = Math.floor(lx / CELL), r0 = Math.floor(ly / CELL);
        for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) { const k = r * cols + c; if (c >= 0 && c < cols && valid.has(k)) covered.add(k); }
        const u = covered.size / (valid.size * 0.9);
        bar(u);
        if (!half && u >= 0.5) { half = true; heart(this, dx + W(50), dy + W(6)); sfx.play('wag'); }
        if (u >= 1) done();
      });
    });
    z.pad.removeAllListeners();
    heart(this, dx + W(40), dy + W(2)); sfx.play('chime');
    await this.say(I.rinseLine); if (!this.alive(run)) return false;
    ban.set(I.rinseCap);
    bar(0);
    this.setDemo('rinse');
    await this.showDemo('rinse'); if (!this.alive(run)) return false;

    // rinse: hold the shower over the bubbles; the stream pops whatever is under it
    const shower = z.add(this.add.image(dx + W(38), W(34), 'zb_shower').setOrigin(20 / 40, 28 / 40).setScale(2).setDepth(87));
    const stream = z.add(this.add.sprite(shower.x, shower.y, 'zb_stream', 0).setOrigin(0.5, 0).setScale(2).setDepth(86).setVisible(false));
    stream.play('zb_stream');
    const total = foam.length || 1;
    let holding = false, dripT = 0;
    z.pad.on('pointerdown', p => { holding = true; shower.setPosition(even(p.worldX), even(Math.max(W(28), p.worldY))); });
    z.pad.on('pointerup', () => { holding = false; });
    z.pad.on('pointermove', p => { if (p.isDown) { holding = true; shower.setPosition(even(p.worldX), even(Math.max(W(28), p.worldY))); } });
    const pop = f => {
      f.wash = true;
      sfx.play('pop');
      this.tweens.killTweensOf(f);
      f.setFrame(4);
      this.tweens.add({ targets: f, alpha: 0, duration: 240, onComplete: () => f.active && f.destroy() });
      const d = z.add(this.add.image(f.x, f.y, 'zb_drip').setScale(2).setDepth(86));
      this.tweens.add({ targets: d, y: d.y + W(30), alpha: 0, duration: 520, onComplete: () => d.active && d.destroy() });
    };
    await new Promise(done => {
      this.onFrame = dt => {
        if (this.modals) return;
        stream.setVisible(holding).setPosition(shower.x, shower.y);
        if (!holding) return;
        this.progress();
        dripT += dt;
        if (dripT > 160) { dripT = 0; sfx.play('spray'); }
        for (const f of foam) {
          if (f.wash || !f.active) continue;
          if (Math.abs(f.x - shower.x) < W(15) && f.y > shower.y - 4 && f.y < shower.y + W(58)) { f.washed = (f.washed ?? 0) + dt; if (f.washed > 220) pop(f); }
        }
        const left = foam.filter(f => !f.wash).length;
        bar(1 - left / total);
        if (left === 0) done();
      };
    });
    this.onFrame = null;
    stream.setVisible(false);
    heart(this, dx + W(40), dy + W(2)); sfx.play('chime');
    await this.wait(600); if (!this.alive(run)) return false;
    z.close();
    return true;
  }

  // ---- the towel: rub the wet dog and each rubbed patch of coat turns dry and fluffy
  async towelGame(run) {
    const I = LEVEL2.bath.items.towel;
    const z = this.zoomLayer(), ban = this.banner(z, I.cap);
    const { dx, dy, dog } = this.showerScene(z, { tray: false, wet: true });
    const TC = 4, { cols, rows, valid } = this.dogCells(TC), dry = new Map();          // fine 4x4-art-pixel patches of dry coat
    for (const k of valid) {                                          // every patch is the same full image, cropped to its own square
      const c = k % cols, r = Math.floor(k / cols);                    // (a cropped image keeps the position of the whole image)
      dry.set(k, z.add(this.add.image(dx, dy, `big_${this.coat}`, 0).setOrigin(0).setScale(2).setCrop(c * TC, r * TC, TC, TC).setDepth(85).setAlpha(0)));
    }
    const bar = this.progressBar(z);
    const towel = z.add(this.add.image(W(236), W(128), 'zb_towel').setScale(2).setDepth(92));
    this.setDemo('towel');
    await this.showDemo('towel'); if (!this.alive(run)) return false;
    this.setHint(I.cap);
    const dried = new Set();
    let dripT = 0, active = true;
    await new Promise(done => {
      z.pad.on('pointermove', p => {
        if (!p.isDown) return;
        towel.setPosition(even(p.worldX), even(p.worldY));
        this.progress();
        const lx = (p.worldX - dx) / 2, ly = (p.worldY - dy) / 2;
        const c0 = Math.floor(lx / TC), r0 = Math.floor(ly / TC), before = dried.size;
        for (let r = r0 - 3; r <= r0 + 3; r++) for (let c = c0 - 3; c <= c0 + 3; c++) {
          const k = r * cols + c;
          if (c < 0 || c >= cols || r < 0 || r >= rows || !valid.has(k) || dried.has(k)) continue;
          if (Math.hypot(lx - (c + 0.5) * TC, ly - (r + 0.5) * TC) > 9) continue;               // a round patch around the towel
          dried.add(k);
          this.tweens.add({ targets: dry.get(k), alpha: 1, duration: 140 });
        }
        if (dried.size > before) sfx.play('rub');
        const u = dried.size / (valid.size * 0.95);
        bar(u);
        if (u >= 1) { active = false; done(); }
      });
      this.onFrame = dt => {                                          // the wet dog drips until it is dry
        if (this.modals || !active) return;
        dripT += dt;
        if (dripT < 420) return;
        dripT = 0;
        const k = rnd([...valid].filter(v => !dried.has(v)));
        if (k === undefined) return;
        const d = z.add(this.add.image(dx + ((k % cols) * TC + 2) * 2, dy + (Math.floor(k / cols) * TC + 3) * 2, 'zb_drip').setScale(2).setDepth(86));
        this.tweens.add({ targets: d, y: d.y + W(22), alpha: 0, duration: 650, onComplete: () => d.active && d.destroy() });
      };
    });
    this.onFrame = null;
    z.pad.removeAllListeners();
    dog.setTexture(`big_${this.coat}`, 0);
    dry.forEach(i => i.setVisible(false));
    heart(this, dx + W(40), dy + W(2)); sfx.play('chime');
    await this.wait(600); if (!this.alive(run)) return false;
    z.close();
    return true;
  }

  // ---- fleas: whack-a-mole. Fleas pop out of the fur; tap each before it hides. The comb swipes where you tap.
  async fleaGame(run) {
    const I = LEVEL2.bath.items.comb, Fz = LEVEL2.bath.zoom.fleas;
    const z = this.zoomLayer(), ban = this.banner(z, I.cap);
    z.add(art(this, 0, 0, `zb_fur_dry_${this.coat}`).setDepth(81));
    Fz.spots.forEach(([x, y]) => z.add(this.add.image(W(x), W(y), `zb_tuft_${this.coat}`).setScale(2).setDepth(82)));
    const task = () => this.hud.setTask('bath', `Fleas: caught ${caught} of ${Fz.total}`);
    let caught = 0;
    task();
    this.setDemo('whack');
    await this.showDemo('whack'); if (!this.alive(run)) return false;
    this.setHint(I.cap);
    const busy = new Map();                                              // spot index -> its flea
    let spawner = null;
    await new Promise(done => {
      const spawn = () => {
        if (caught >= Fz.total || busy.size >= 3) return;                    // up to three at once
        const free = Fz.spots.map((s, i) => i).filter(i => !busy.has(i));
        const i = rnd(free), [x, y] = Fz.spots[i];
        const f = z.add(this.add.image(W(x), W(y) + 2, 'zb_flea', 0).setOrigin(0.5, 1).setScale(2).setDepth(84).setAlpha(0));
        this.tweens.add({ targets: f, alpha: 1, y: W(y) - 6, duration: 160 });
        f.spot = i; f.alive = true;
        sfx.play('tick');
        busy.set(i, f);
        const hop = this.time.addEvent({ delay: 240, loop: true, callback: () => f.active && f.alive && f.setFrame(f.frame.name === 0 ? 1 : 0) });
        this.time.delayedCall(Math.max(1900, 3000 - caught * 100), () => {         // it stays out for a good while before it hides again
          hop.remove();
          if (!f.active || !f.alive) return;
          f.alive = false;
          this.tweens.add({ targets: f, alpha: 0, y: W(y) + 4, duration: 180, onComplete: () => { busy.delete(i); f.active && f.destroy(); } });
        });
      };
      spawner = this.time.addEvent({ delay: 550, loop: true, callback: spawn });
      spawn();
      z.pad.on('pointerdown', p => {
        const comb = z.add(this.add.image(even(p.worldX), even(p.worldY), 'zb_comb').setOrigin(14 / 28, 1).setScale(2).setDepth(92));
        this.tweens.add({ targets: comb, alpha: 0, y: comb.y + 10, duration: 240, onComplete: () => comb.active && comb.destroy() });
        this.progress();
        for (const f of busy.values()) {
          if (!f.alive || Math.hypot(p.worldX - f.x, p.worldY - (f.y - W(6))) > W(26)) continue;     // a generous tap area
          f.alive = false;
          caught++;
          task();
          this.tweens.killTweensOf(f);
          f.setAlpha(1).setFrame(2);
          sfx.play('pop'); sfx.play('chime');
          this.tweens.add({ targets: f, alpha: 0, duration: 320, onComplete: () => { busy.delete(f.spot); f.active && f.destroy(); } });
          if (caught >= Fz.total) done();
        }
      });
    });
    spawner?.remove();
    z.pad.removeAllListeners();
    this.hud.setTask('bath', 'Bath time  2 of 2');
    sfx.play('wag');
    await this.wait(500); if (!this.alive(run)) return false;
    z.close();
    return true;
  }
}
