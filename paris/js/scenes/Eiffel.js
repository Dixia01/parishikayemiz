// 3. Eyfel Kulesi: fotoğraf çekme → merdiven tırmanma → zirvede gün batımı.
// Üç bölüm aynı sahnede; ?scene=Eiffel, ?scene=EiffelStairs, ?scene=Summit ile ayrı ayrı açılabilir.
import BaseScene, { W, H, COL, HAND } from './BaseScene.js';
import { TEXTS } from '../../assets/texts.js';
import { CONFIG } from '../../assets/config.js';
import { C } from '../art.js';
import { ZOOM } from './BaseScene.js';

const POSES = [
  ['wave', 'heart'],
  ['heart', 'heart'],
  ['peace', 'peace'],
  ['wave', 'wave'],
  ['heart', 'peace'],
];
const SHOT = { x: 50, y: 190, w: 440, h: 610 };

export default class Eiffel extends BaseScene {
  constructor() {
    super('Eiffel');
  }

  init(data) {
    this.phase = (data && data.phase) || 'photo';
  }

  create() {
    if (this.phase === 'stairs') return this.createStairs();
    if (this.phase === 'summit') return this.createSummit();
    return this.createPhoto();
  }

  // =========================================================
  //  A) Fotoğraf
  // =========================================================
  createPhoto() {
    this.setup('#bfe3ff');
    this.shots = 0;
    this.maxShots = CONFIG.gameplay.photosToTake;
    this.shooting = false;
    this.registry.set('photos', []);

    this.sky('#a8d8ff', '#ffe9f1');
    [[90, 150, 0.6], [430, 230, 0.8], [300, 110, 0.5]].forEach(([x, y, s]) => this.img(x, y, 'cloud', s).setAlpha(0.9));
    this.img(W / 2, 720, 'eiffel', 1.25).setOrigin(0.5, 1);

    const g = this.add.graphics();
    g.fillStyle(0x9fd3a8, 1);
    [30, 90, 450, 510].forEach((x) => g.fillCircle(x, 640, 60));
    g.fillStyle(0xc6e8c8, 1);
    g.fillRect(0, 700, W, H - 700);
    g.fillStyle(0xf3e6d3, 1);
    g.fillPoints([{ x: 200, y: 700 }, { x: 340, y: 700 }, { x: 460, y: H }, { x: 80, y: H }], true);

    this.kaan = this.img(205, 800, 'kaan_idle', 1.1).setOrigin(0.5, 1);
    this.naz = this.img(335, 800, 'naz_idle', 1.1).setOrigin(0.5, 1);

    // vizör
    const o = this.add.graphics().setDepth(40);
    o.fillStyle(0x2d2438, 0.35);
    o.fillRect(0, 0, W, SHOT.y);
    o.fillRect(0, SHOT.y + SHOT.h, W, H - SHOT.y - SHOT.h);
    o.fillRect(0, SHOT.y, SHOT.x, SHOT.h);
    o.fillRect(SHOT.x + SHOT.w, SHOT.y, W - SHOT.x - SHOT.w, SHOT.h);
    o.lineStyle(6, 0xffffff, 1);
    const L = 44, { x, y, w, h } = SHOT;
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([cx, cy, sx, sy]) => {
      o.lineBetween(cx, cy, cx + L * sx, cy);
      o.lineBetween(cx, cy, cx, cy + L * sy);
    });
    o.lineStyle(2, 0xffffff, 0.7);
    o.strokeRect(W / 2 - 30, y + h / 2 - 30, 60, 60);
    o.lineStyle(1, 0xffffff, 0.35);
    o.lineBetween(x + w / 3, y, x + w / 3, y + h);
    o.lineBetween(x + (2 * w) / 3, y, x + (2 * w) / 3, y + h);
    o.lineBetween(x, y + h / 3, x + w, y + h / 3);
    o.lineBetween(x, y + (2 * h) / 3, x + w, y + (2 * h) / 3);
    const rec = this.add.circle(x + 26, y + 26, 8, 0xff5a7a).setDepth(41);
    this.tweens.add({ targets: rec, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
    this.leftText = this.txt(x + 44, y + 26, TEXTS.shotsLeft(this.maxShots), 22, '#ffffff', { ox: 0, bold: true }).setDepth(41);
    this.overlay = [o, rec, this.leftText];

    this.flash = this.add.rectangle(W / 2, H / 2, W, H, 0xffffff, 0).setDepth(200);
    this.shootBtn = this.button(W / 2, 885, TEXTS.shoot, () => this.shoot(), { repeat: true, w: 230, h: 76 }).setDepth(45);

    this.intro(TEXTS.intros.EiffelPhoto);
  }

  shoot() {
    if (this.shooting || this.inputLocked || this.shots >= this.maxShots) return;
    this.shooting = true;
    const i = this.shots++;
    const [pk, pn] = POSES[i % POSES.length];
    this.setTex(this.kaan, `kaan_${pk}`);
    this.setTex(this.naz, `naz_${pn}`);
    this.tweens.add({ targets: [this.kaan, this.naz], y: '-=14', duration: 120, yoyo: true });

    const custom = `photo_custom_${i}`;
    const done = (key) => {
      this.overlay.forEach((o) => o.setVisible(true));
      this.shootBtn.setVisible(true);
      this.sfx('shutter');
      this.flash.setAlpha(1);
      this.tweens.add({ targets: this.flash, alpha: 0, duration: 450, ease: 'Cubic.Out' });
      this.leftText.setText(TEXTS.shotsLeft(this.maxShots - this.shots));
      this.addPolaroid(key, i);
    };

    this.time.delayedCall(260, () => {
      if (this.textures.exists(custom)) return done(custom);
      // ekranın o anki görüntüsünü fotoğraf olarak al
      this.overlay.forEach((o) => o.setVisible(false));
      this.shootBtn.setVisible(false);
      const key = `shot_${i}`;
      this.game.renderer.snapshotArea(SHOT.x * ZOOM, SHOT.y * ZOOM, SHOT.w * ZOOM, SHOT.h * ZOOM, (image) => {
        if (this.textures.exists(key)) this.textures.remove(key);
        this.textures.addImage(key, image);
        done(key);
      });
    });
  }

  addPolaroid(key, i) {
    const list = this.registry.get('photos') || [];
    list.push(key);
    this.registry.set('photos', list);

    const p = makePolaroid(this, key, CONFIG.photoCaptions[i] || '');
    p.setPosition(W / 2, 480).setDepth(150).setScale(2.4).setAlpha(0);
    this.tweens.add({ targets: p, alpha: 1, duration: 200 });
    this.tweens.add({
      targets: p,
      x: 92 + i * 34,
      y: 300 + i * 26,
      scale: 0.85,
      angle: Phaser.Math.Between(-12, 12),
      duration: 750,
      delay: 500,
      ease: 'Cubic.InOut',
      onComplete: () => {
        this.shooting = false;
        if (this.shots >= this.maxShots) this.photosDone();
      },
    });
  }

  photosDone() {
    this.shootBtn.destroy();
    this.floatHearts(W / 2, 700, 8, 120, 60);
    this.button(W / 2, 885, TEXTS.toStairs, () => this.goTo('Eiffel', { phase: 'stairs' }), { w: 300, h: 76 }).setDepth(45);
  }

  // =========================================================
  //  B) Merdiven
  // =========================================================
  createStairs() {
    this.setup('#bfe3ff');
    const G = CONFIG.gameplay;
    this.total = G.stairsTotal;
    this.perPress = G.stepsPerPress;
    this.steps = 0;
    this.shown = 0;
    this.lastFoot = null;
    this.scrollCur = 0;
    this.scrollTarget = 0;
    this.climbDone = false;

    this.daySky = this.sky('#a8d8ff', '#ffe9f1');
    this.duskSky = this.sky('#c3a6e0', '#ffc59e').setAlpha(0);
    this.sun = this.add.circle(420, 300, 44, 0xfff1b8, 0.9);

    this.city = this.add.container(W / 2, H);
    const far = this.tile(0, 0, W * 3, 220, 'skylineFar').setOrigin(0.5, 1);
    const mid = this.tile(0, 40, W * 3, 220, 'skylineMid').setOrigin(0.5, 1);
    const grass = this.add.rectangle(0, 40, W * 3, 400, 0xc6e8c8).setOrigin(0.5, 0);
    this.city.add([far, mid, grass]);
    this.city.setScale(1.3);

    this.latL = this.tile(55, H / 2, 110, H, 'lattice');
    this.latR = this.tile(W - 55, H / 2, 110, H, 'lattice');
    this.stairs = this.tile(W / 2, H / 2, 300, H, 'stairs');
    this.stairs.setAlpha(0.95);

    this.kaan = this.img(222, 740, 'kaan_walk1', 0.95).setOrigin(0.5, 1);
    this.naz = this.img(318, 740, 'naz_walk2', 0.95).setOrigin(0.5, 1);

    const panel = this.add.graphics().setDepth(50);
    panel.fillStyle(0xffffff, 0.85);
    panel.fillRoundedRect(W / 2 - 170, 18, 340, 56, 28);
    this.counter = this.txt(W / 2, 47, TEXTS.stepCounter(0, this.total), 28, COL.text, { bold: true }).setDepth(51);
    this.barBg = this.add.rectangle(W / 2 - 150, 92, 300, 10, 0xffffff, 0.7).setOrigin(0, 0.5).setDepth(50);
    this.bar = this.add.rectangle(W / 2 - 150, 92, 1, 10, C(COL.heart)).setOrigin(0, 0.5).setDepth(51);

    this.footL = this.footButton(112, 862, TEXTS.left, 'L', '#ffb3c7');
    this.footR = this.footButton(W - 112, 862, TEXTS.right, 'R', '#a9cdf5');
    this.highlightNext();

    this.intro(TEXTS.intros.EiffelStairs);
  }

  footButton(x, y, label, foot, color) {
    const c = this.add.container(x, y).setDepth(60);
    const shadow = this.add.circle(3, 7, 74, 0x000000, 0.15);
    const bg = this.add.circle(0, 0, 74, C(color), 1).setStrokeStyle(6, 0xffffff);
    const icon = this.txt(0, -18, '👣', 44).setFlipX(foot === 'R');
    const t = this.txt(0, 36, label, 30, '#ffffff', { bold: true, stroke: '#00000022', strokeThickness: 2 });
    c.add([shadow, bg, icon, t]);
    c.setSize(160, 160).setInteractive();
    c.on('pointerdown', () => this.press(foot, c));
    return c;
  }

  highlightNext() {
    const next = this.lastFoot === 'L' ? this.footR : this.lastFoot === 'R' ? this.footL : null;
    [this.footL, this.footR].forEach((b) => {
      this.tweens.killTweensOf(b);
      b.setScale(1);
      b.setAlpha(next && b !== next ? 0.55 : 1);
    });
    if (next) this.tweens.add({ targets: next, scale: 1.08, duration: 260, yoyo: true, repeat: -1 });
  }

  press(foot, btn) {
    if (this.inputLocked || this.climbDone) return;
    if (foot === this.lastFoot) {
      // aynı ayak: ilerleme yok, sadece küçük bir sallanma
      this.tweens.add({ targets: btn, x: btn.x + 8, duration: 40, yoyo: true, repeat: 2 });
      return;
    }
    this.lastFoot = foot;
    this.steps = Math.min(this.total, this.steps + this.perPress);
    this.scrollTarget += 48;
    this.sfx('step');
    const a = foot === 'L' ? 'walk1' : 'walk2';
    const b = foot === 'L' ? 'walk2' : 'walk1';
    this.setTex(this.kaan, `kaan_${a}`);
    this.setTex(this.naz, `naz_${b}`);
    this.tweens.add({ targets: [this.kaan, this.naz], y: 732, duration: 70, yoyo: true });
    this.highlightNext();
    if (this.steps >= this.total) this.reachTop();
  }

  reachTop() {
    this.climbDone = true;
    this.sfx('win');
    this.floatHearts(W / 2, 600, 12, 120, 70);
    this.popText(W / 2, 420, '🎉');
    this.time.delayedCall(1300, () => this.goTo('Eiffel', { phase: 'summit' }));
  }

  // =========================================================
  //  C) Zirve: gün batımı
  // =========================================================
  createSummit() {
    this.setup('#ffa6b9');
    this.sky('#a98bd8', '#ffa6b9', 0, 300);
    this.sky('#ffa6b9', '#ffd29a', 300, 260);
    this.add.circle(W / 2, 470, 110, 0xfff1b8, 0.18);
    this.add.circle(W / 2, 470, 80, 0xfff1b8, 0.35);
    this.add.circle(W / 2, 470, 56, 0xfff4c8, 1);

    this.tile(W / 2, 580, W, 220, 'skylineFar').setOrigin(0.5, 1).setScale(1, 0.45).setTint(0xc9a0d8).setAlpha(0.9);
    const ground = this.add.graphics();
    ground.fillStyle(0x9c86b8, 1);
    ground.fillRect(0, 575, W, H - 575);
    // Seine nehri
    const river = this.add.graphics();
    const pts = [];
    for (let x = -20; x <= W + 20; x += 20) pts.push({ x, y: 660 + Math.sin(x / 90) * 28 });
    for (let x = W + 20; x >= -20; x -= 20) pts.push({ x, y: 700 + Math.sin(x / 90 + 0.4) * 28 });
    river.fillStyle(0xffc4d6, 1);
    river.fillPoints(pts, true);
    river.lineStyle(3, 0xfff1b8, 0.7);
    for (let x = 30; x < W; x += 90) river.lineBetween(x, 678 + Math.sin(x / 90) * 28, x + 30, 678 + Math.sin((x + 30) / 90) * 28);
    river.lineStyle(6, 0xb7a3cf, 1);
    [120, 330].forEach((bx) => {
      const by = 660 + Math.sin(bx / 90) * 28;
      river.lineBetween(bx - 40, by - 4, bx + 40, by - 4);
      river.lineBetween(bx - 40, by + 44, bx + 40, by + 44);
    });

    this.tile(W / 2, 650, W, 220, 'skylineRoof').setOrigin(0.5, 1).setScale(1, 0.55).setAlpha(0.95);
    this.tile(W / 2, 900, W, 220, 'skylineMid').setOrigin(0.5, 1).setTint(0x9a86c2);

    // şehir ışıkları
    for (let i = 0; i < 46; i++) {
      const l = this.add.circle(Phaser.Math.Between(10, W - 10), Phaser.Math.Between(560, 880), Phaser.Math.FloatBetween(1.5, 3), 0xfff1b8, 1);
      this.tweens.add({ targets: l, alpha: 0.2, duration: Phaser.Math.Between(500, 1400), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 1200) });
    }

    // Kaan ve Naz arkadan, korkuluğa yaslanmış
    this.img(232, 935, 'kaan_back', 1.05).setOrigin(0.5, 1);
    this.img(312, 935, 'naz_back', 1.05).setOrigin(0.5, 1);
    const rail = this.add.graphics();
    rail.fillStyle(0x6d5f73, 1);
    rail.fillRect(0, 840, W, 12);
    rail.fillRect(0, 940, W, 20);
    rail.lineStyle(5, 0x6d5f73, 1);
    for (let x = 0; x < W; x += 50) {
      rail.lineBetween(x, 852, x + 50, 940);
      rail.lineBetween(x + 50, 852, x, 940);
    }
    this.time.addEvent({ delay: 900, loop: true, callback: () => this.floatHearts(272, 760, 2, 30, 20) });

    const t = this.txt(W / 2, 170, TEXTS.summit, 44, '#ffffff', { font: HAND, bold: true, wrap: 460, stroke: '#c07a9a', strokeThickness: 6 });
    t.setAlpha(0);
    this.tweens.add({ targets: t, alpha: 1, y: 150, duration: 1600, delay: 500 });
    this.time.delayedCall(2600, () => {
      this.button(W / 2, 290, TEXTS.continue, () => this.goTo('Bike'), { w: 240, h: 66, size: 28 });
    });
  }

  update(t, dtMs) {
    if (this.phase !== 'stairs') return;
    const dt = Math.min(dtMs, 50) / 1000;
    const d = (this.scrollTarget - this.scrollCur) * Math.min(1, 9 * dt);
    this.scrollCur += d;
    this.scrollTile(this.stairs, 0, -d);
    this.scrollTile(this.latL, 0, -d * 1.1);
    this.scrollTile(this.latR, 0, -d * 1.1);

    this.shown += (this.steps - this.shown) * Math.min(1, 10 * dt);
    const n = Math.round(this.shown);
    this.counter.setText(TEXTS.stepCounter(n, this.total));
    const p = this.shown / this.total;
    this.bar.width = Math.max(1, 300 * p);
    this.duskSky.setAlpha(p * 0.85);
    this.city.y = H + p * 420;
    this.city.setScale(1.3 - p * 0.6);
    this.sun.y = 300 + p * 260;
  }
}

// Polaroid: beyaz çerçeve + fotoğraf + el yazısı not
export function makePolaroid(scene, key, caption) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.18);
  g.fillRect(-60, -76, 126, 162);
  g.fillStyle(0xffffff, 1);
  g.fillRect(-63, -80, 126, 162);
  const photo = scene.add.image(0, -16, key);
  const k = Math.max(110 / photo.width, 118 / photo.height);
  photo.setScale(k);
  photo.setCrop((photo.width - 110 / k) / 2, (photo.height - 118 / k) / 2, 110 / k, 118 / k);
  const t = scene.txt(0, 62, caption, 22, '#5a4a6b', { font: HAND, bold: true });
  c.add([g, photo, t]);
  return c;
}
