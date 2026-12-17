// 4. Bisikletle Louvre'a — sağ yarı: hızlan, sol yarı: yavaşla, kısa dokunuş: zıpla.
import BaseScene, { W, H, COL } from './BaseScene.js';
import { TEXTS } from '../../assets/texts.js';
import { CONFIG } from '../../assets/config.js';
import { C } from '../art.js';

const ROAD = 800;      // tekerleklerin değdiği zemin çizgisi
const BIKE_X = 150;
const STOP_X = 390;    // piramidin duracağı ekran konumu
const BRAKE = 260;     // varıştan önceki fren mesafesi
const OBSTACLES = { pigeon: [56, 44], bump: [70, 30], pot: [50, 58] };

export default class Bike extends BaseScene {
  constructor() {
    super('Bike');
  }

  create() {
    this.setup('#cfe8ff');
    const G = CONFIG.gameplay;
    this.total = G.bikeDistance;
    this.km = G.bikeKm;
    this.dist = 0;
    this.speed = 0;
    this.by = 0;
    this.vy = 0;
    this.state = 'intro';
    this.invuln = 0;
    this.touches = new Map();
    this.items = [];
    this.pyramid = null;
    this.lastDist = 0;
    this.hearts = this.registry.get('hearts') || 0;
    this.croissants = this.registry.get('croissants') || 0;

    // ----- paralaks arka plan -----
    this.sky('#bfe3ff', '#ffe6ef');
    this.farEiffel = this.img(450, ROAD - 210, 'eiffelSil', 0.5).setOrigin(0.5, 1).setAlpha(0.45);
    this.layers = [
      [this.tile(W / 2, ROAD - 190, W, 220, 'skylineFar').setOrigin(0.5, 1), 0.12],
      [this.tile(W / 2, ROAD - 8, W, 440, 'buildings').setOrigin(0.5, 1), 0.4],
    ];
    const walk = this.add.graphics();
    walk.fillStyle(0xf3e6ef, 1);
    walk.fillRect(0, ROAD - 14, W, 16);
    this.layers.push([this.tile(W / 2, ROAD - 4, W, 420, 'lamp').setOrigin(0.5, 1), 0.75]);
    this.layers.push([this.tile(W / 2, ROAD, W, H - ROAD, 'road').setOrigin(0.5, 0), 1]);

    // ----- bisiklet -----
    this.bike = this.add.container(BIKE_X, ROAD).setDepth(20).setScale(0.95);
    const naz = this.img(-48, -84, 'naz_ride', 0.62).setOrigin(0.5, 0.8);
    const kaan = this.img(14, -84, 'kaan_ride', 0.62).setOrigin(0.5, 0.8);
    const frame = this.img(-130, -138, 'bikeFrame').setOrigin(0, 0);
    this.wheels = [this.img(-90, -38, 'wheel'), this.img(90, -38, 'wheel')];
    this.bike.add([naz, kaan, frame, ...this.wheels]);
    this.riders = [naz, kaan];

    this.buildCourse();
    this.buildHud();

    // ----- dokunmatik kontrol -----
    this.input.on('pointerdown', (p) => {
      if (this.inputLocked || this.state !== 'ride') return;
      this.touches.set(p.id, { t: this.time.now, x: p.worldX, y: p.worldY, side: p.worldX > W / 2 ? 1 : -1 });
    });
    const up = (p) => {
      const d = this.touches.get(p.id);
      this.touches.delete(p.id);
      if (!d || this.state !== 'ride') return;
      const moved = Math.hypot(p.worldX - d.x, p.worldY - d.y);
      if (this.time.now - d.t < 220 && moved < 30) this.jump();
    };
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);

    this.intro(TEXTS.intros.Bike, () => {
      this.state = 'ride';
      this.tweens.add({ targets: this, speed: 270, duration: 1200, ease: 'Sine.Out' });
    });
  }

  buildCourse() {
    const r = new Phaser.Math.RandomDataGenerator(['louvre']);
    this.course = [];
    let x = 900;
    while (x < this.total - 700) {
      if (r.frac() < 0.48) {
        const type = r.pick(['pigeon', 'bump', 'pot', 'pigeon']);
        this.course.push({ wx: x, type, oy: 0 });
        if (r.frac() < 0.5) this.course.push({ wx: x, type: 'heart', oy: -250 });
      } else if (r.frac() < 0.5) {
        const t = r.pick(['croissant', 'heart']);
        for (let i = 0; i < 3; i++) this.course.push({ wx: x + i * 70, type: t, oy: -120 });
      } else {
        const t = r.pick(['croissant', 'heart', 'croissant']);
        [-90, -210, -90].forEach((oy, i) => this.course.push({ wx: x + i * 80, type: t, oy }));
      }
      x += r.between(440, 640);
    }
    this.nextItem = 0;
  }

  buildHud() {
    const g = this.add.graphics().setDepth(50);
    g.fillStyle(0xffffff, 0.88);
    g.fillRoundedRect(20, 16, W - 100, 92, 24);
    this.distText = this.txt(40, 44, '', 22, COL.text, { ox: 0, bold: true }).setDepth(51);
    this.add.rectangle(44, 80, W - 170, 12, 0xeadff0).setOrigin(0, 0.5).setDepth(51);
    this.barFill = this.add.rectangle(44, 80, 1, 12, C(COL.heart)).setOrigin(0, 0.5).setDepth(52);
    this.barBike = this.txt(44, 78, '🚲', 24).setDepth(53);
    this.txt(44 + W - 170 + 6, 76, '🔺', 22).setDepth(53);
    this.countText = this.txt(24, 140, '', 26, COL.text, { ox: 0, bold: true, stroke: '#ffffff', strokeThickness: 6 }).setDepth(51);
    this.updateHud();
  }

  updateHud() {
    const left = Math.max(0, (1 - this.dist / this.total) * this.km);
    this.distText.setText(TEXTS.bikeRemaining(left.toFixed(1).replace('.', ',')));
    const p = Phaser.Math.Clamp(this.dist / this.total, 0, 1);
    this.barFill.width = Math.max(1, (W - 170) * p);
    this.barBike.x = 44 + (W - 170) * p;
    this.countText.setText(`❤️ ${this.hearts}   🥐 ${this.croissants}`);
  }

  jump() {
    if (this.by < 0) return;
    this.vy = -900;
    this.sfx('jump');
  }

  spawn(it) {
    let s;
    if (OBSTACLES[it.type]) {
      s = this.img(0, ROAD + 2, it.type).setOrigin(0.5, 1).setDepth(15);
      if (it.type === 'pigeon') {
        s.setFlipX(true);
        this.tweens.add({ targets: s, angle: -12, duration: 300, yoyo: true, repeat: -1, repeatDelay: 600 });
      }
    } else {
      s = this.img(0, ROAD + it.oy - 20, it.type, it.type === 'heart' ? 0.65 : 0.7).setDepth(18);
      this.tweens.add({ targets: s, y: s.y - 8, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    it.sprite = s;
    this.items.push(it);
  }

  update(t, dtMs) {
    const dt = Math.min(dtMs, 50) / 1000;

    // hız
    if (this.state === 'ride') {
      let target = 270;
      for (const d of this.touches.values()) {
        if (this.time.now - d.t > 180) target = d.side > 0 ? 440 : 140;
      }
      const a = target > this.speed ? 320 : 420;
      this.speed += Phaser.Math.Clamp(target - this.speed, -a * dt, a * dt);
    }
    let dx;
    if (this.state === 'arrive') {
      dx = this.dist - this.lastDist; // varışta mesafe yumuşakça hedefe kayar
    } else {
      dx = this.speed * dt;
      this.dist += dx;
    }
    this.lastDist = this.dist;
    for (const [layer, f] of this.layers) this.scrollTile(layer, dx * f);

    // zıplama
    this.vy += 2400 * dt;
    this.by = Math.min(0, this.by + this.vy * dt);
    if (this.by === 0) this.vy = 0;
    const moving = dx > 0.05;
    const bob = this.by === 0 && moving ? Math.sin(t / 60) * 1.2 : 0;
    this.bike.y = ROAD + this.by + bob;
    for (const w of this.wheels) w.angle += (dx / 36) * 57.3;
    this.riders.forEach((r, i) => (r.y = -84 + Math.sin(t / 110 + i) * (moving ? 1.5 : 0)));
    if (this.invuln > 0) {
      this.invuln -= dt;
      this.bike.alpha = this.invuln > 0 ? 0.6 + 0.4 * Math.sin(t / 40) : 1;
    }

    // engeller ve toplanabilirler
    while (this.nextItem < this.course.length && this.course[this.nextItem].wx - this.dist < W + 80) {
      this.spawn(this.course[this.nextItem++]);
    }
    const bx = this.bike.x, bottom = this.bike.y;
    for (const it of this.items) {
      if (it.done) continue;
      const x = it.wx - this.dist;
      it.sprite.x = x;
      if (OBSTACLES[it.type]) {
        const [w, h] = OBSTACLES[it.type];
        if (Math.abs(x - bx) < 60 + w / 2 - 20 && bottom > ROAD - h + 6) this.hit(it);
        else if (it.type === 'pigeon' && x < bx - 40) this.flyAway(it);
      } else if (Math.abs(x - bx) < 100 && it.sprite.y > bottom - 215 && it.sprite.y < bottom + 10) {
        this.collect(it);
      }
    }
    this.items = this.items.filter((it) => {
      if (it.done || it.wx - this.dist > -100) return !it.done || it.sprite.active;
      it.sprite.destroy();
      return false;
    });

    // Louvre ve cam piramit sağdan gelir, x = STOP_X'te durur
    const pyrWx = this.total + STOP_X;
    if (!this.pyramid && pyrWx - this.dist < W + 300) {
      this.pyramid = this.add.container(0, 0).setDepth(8);
      this.pyramid.add(this.img(0, ROAD - 6, 'louvre', 0.9).setOrigin(0.5, 1));
      this.pyramid.add(this.img(0, ROAD - 2, 'pyramid', 0.75).setOrigin(0.5, 1));
    }
    if (this.pyramid) this.pyramid.x = pyrWx - this.dist;
    if (this.state === 'ride' && this.dist >= this.total - BRAKE) this.arrive();
    this.updateHud();
  }

  hit(it) {
    if (this.invuln > 0) return;
    this.invuln = 1.1;
    this.speed = Math.max(80, this.speed * 0.4);
    this.sfx('bump');
    this.cameras.main.shake(180, 0.006);
    this.tweens.add({ targets: this.bike, angle: { from: -10, to: 0 }, duration: 420, ease: 'Elastic.Out' });
    this.popText(this.bike.x, ROAD - 230, 'Ups! 😅', COL.text);
    if (it.type === 'pigeon') this.flyAway(it);
  }

  flyAway(it) {
    if (it.done) return;
    it.done = true;
    const s = it.sprite;
    this.tweens.killTweensOf(s);
    this.tweens.add({
      targets: s, y: s.y - 260, angle: -25, alpha: 0, duration: 900, ease: 'Sine.Out',
      onUpdate: () => (s.x = it.wx - this.dist + (s.y - ROAD) * -0.4),
      onComplete: () => s.destroy(),
    });
  }

  collect(it) {
    it.done = true;
    const s = it.sprite;
    this.tweens.killTweensOf(s);
    if (it.type === 'heart') this.hearts++;
    else this.croissants++;
    this.registry.set('hearts', this.hearts);
    this.registry.set('croissants', this.croissants);
    this.sfx('collect');
    this.burst(s.x, s.y, 'sparkle', 6, 0.6, 40);
    this.tweens.add({ targets: s, x: 60, y: 140, scale: 0.2, duration: 450, ease: 'Cubic.In', onComplete: () => s.destroy() });
    this.tweens.add({ targets: this.countText, scale: 1.15, duration: 100, yoyo: true });
  }

  arrive() {
    this.state = 'arrive';
    this.tweens.killTweensOf(this);
    this.touches.clear();
    // Quad.Out başlangıç hızı = 2*D/süre → mevcut hızla kesintisiz yavaşlar
    const D = Math.max(1, this.total - this.dist);
    const dur = Phaser.Math.Clamp((2 * D) / Math.max(this.speed, 80), 0.8, 4) * 1000;
    this.speed = 0;
    this.tweens.add({
      targets: this, dist: this.total, duration: dur, ease: 'Quad.Out',
      onComplete: () => this.arrived(),
    });
  }

  arrived() {
    this.sfx('win');
    this.floatHearts(this.bike.x + 100, ROAD - 200, 12, 120, 60);
    const t = this.txt(W / 2, 300, TEXTS.bikeArrived, 40, COL.heart, { bold: true, stroke: '#ffffff', strokeThickness: 8 }).setDepth(60);
    t.setScale(0);
    this.tweens.add({ targets: t, scale: 1, duration: 500, ease: 'Back.Out' });
    this.button(W / 2, 400, TEXTS.continue, () => this.goTo('End'), { w: 240, h: 66, size: 28 }).setDepth(60);
  }
}
