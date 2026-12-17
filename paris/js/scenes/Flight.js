// 1. Adana'dan Paris'e uçuş — parmağı yukarı/aşağı kaydırarak halkalardan geç.
import BaseScene, { W, H, COL } from './BaseScene.js';
import { TEXTS } from '../../assets/texts.js';
import { CONFIG } from '../../assets/config.js';
import { C } from '../art.js';

const GROUND = 862;

export default class Flight extends BaseScene {
  constructor() {
    super('Flight');
  }

  create() {
    this.setup('#bfe3ff');
    const G = CONFIG.gameplay;
    this.total = G.flightRings;
    this.cruise = G.flightSpeed;
    this.speed = 0;
    this.state = 'intro';
    this.score = 0;
    this.rings = [];
    this.hintText = null;
    this.spawned = 0;
    this.dist = 0;
    this.nextRingAt = 260;
    this.lastY = 480;
    this.registry.set('rings', 0);

    this.sky('#a8d8ff', '#ffe3ef');
    this.add.circle(430, 170, 46, 0xfff1b8, 0.95);
    this.add.circle(430, 170, 66, 0xfff1b8, 0.3);

    this.clouds = [];
    for (let i = 0; i < 7; i++) {
      const s = Phaser.Math.FloatBetween(0.45, 1);
      const c = this.img(Phaser.Math.Between(0, W + 200), Phaser.Math.Between(110, 720), 'cloud', s).setAlpha(0.9);
      c.f = 0.25 + s * 0.6;
      c.setDepth(s > 0.85 ? 20 : 1);
      this.clouds.push(c);
    }
    this.hills = this.tile(W / 2, H, W + 4, 140, 'hills').setOrigin(0.5, 1).setDepth(2);

    // Kalkış alanı: Adana
    this.start = this.add.container(0, 0).setDepth(3);
    const sg = this.add.graphics();
    sg.fillStyle(0xbfe6c4, 1);
    sg.fillRect(-20, GROUND, 900, H - GROUND);
    sg.fillStyle(0x9a98ad, 1);
    sg.fillRect(-20, GROUND + 14, 900, 46);
    sg.fillStyle(0xffffff, 1);
    for (let x = 0; x < 880; x += 70) sg.fillRect(x, GROUND + 35, 36, 5);
    sg.fillStyle(0xf3e3cf, 1);
    sg.fillRoundedRect(330, GROUND - 70, 170, 70, 10);
    sg.fillStyle(0xa8c6e8, 1);
    for (let x = 344; x < 490; x += 30) sg.fillRect(x, GROUND - 52, 20, 24);
    sg.fillStyle(0xd9cbe8, 1);
    sg.fillRect(500, GROUND - 130, 24, 130);
    sg.fillStyle(0xa8c6e8, 1);
    sg.fillRoundedRect(490, GROUND - 156, 44, 30, 8);
    const sign = this.txt(415, GROUND - 92, TEXTS.departure, 26, '#e07a9a', { bold: true, stroke: '#ffffff', strokeThickness: 6 });
    this.start.add([sg, sign]);

    this.plane = this.img(130, GROUND - 26, 'plane', 0.75).setDepth(10);
    this.targetY = 480;

    this.scoreText = this.txt(24, 40, TEXTS.flightScore(0, this.total), 26, COL.text, {
      ox: 0, bold: true, stroke: '#ffffff', strokeThickness: 6,
    }).setDepth(100);

    this.input.on('pointerdown', (p) => this.steer(p));
    this.input.on('pointermove', (p) => p.isDown && this.steer(p));

    this.intro(TEXTS.intros.Flight, () => this.takeoff());
  }

  steer(p) {
    if (this.inputLocked || this.state !== 'fly') return;
    this.targetY = Phaser.Math.Clamp(p.worldY, 140, 770);
    if (this.hintText) {
      this.tweens.killTweensOf(this.hintText);
      this.tweens.add({ targets: this.hintText, alpha: 0, duration: 300 });
      this.hintText = null;
    }
  }

  takeoff() {
    this.state = 'takeoff';
    this.tweens.add({ targets: this, speed: this.cruise, duration: 1800, ease: 'Sine.In' });
    this.tweens.add({
      targets: this.plane,
      y: 480,
      angle: { from: 0, to: -14 },
      duration: 1900,
      delay: 900,
      ease: 'Sine.InOut',
      onComplete: () => {
        this.tweens.add({ targets: this.plane, angle: 0, duration: 400 });
        this.state = 'fly';
        this.targetY = this.plane.y;
        this.hintText = this.hint(W / 2, 300, TEXTS.flightHint, 26).setDepth(100);
      },
    });
  }

  spawnRing() {
    const y = Phaser.Math.Clamp(this.lastY + Phaser.Math.Between(-190, 190), 210, 690);
    this.lastY = y;
    const x = W + 50;
    const back = this.img(x, y, 'ringBack').setDepth(5);
    const front = this.img(x, y, 'ringFront').setDepth(15);
    this.rings.push({ x, y, back, front, passed: false });
    this.spawned++;
  }

  update(t, dtMs) {
    const dt = Math.min(dtMs, 50) / 1000;
    const dx = this.speed * dt;

    for (const c of this.clouds) {
      c.x -= dx * c.f + 6 * dt;
      if (c.x < -120) {
        c.x = W + Phaser.Math.Between(80, 300);
        c.y = Phaser.Math.Between(110, 720);
      }
    }
    this.scrollTile(this.hills, dx * 0.35);
    if (this.start.active) {
      this.start.x -= dx;
      if (this.start.x < -900) this.start.destroy();
    }

    if (this.state === 'fly') {
      const vy = (this.targetY - this.plane.y) * 5;
      this.plane.y += vy * dt;
      this.plane.angle = Phaser.Math.Clamp(vy * 0.05, -18, 18);

      this.dist += dx;
      if (this.spawned < this.total && this.dist >= this.nextRingAt) {
        this.spawnRing();
        this.nextRingAt += 370;
      }
    }

    for (const r of this.rings) {
      r.x -= dx;
      r.back.x = r.front.x = r.x;
      if (!r.passed && r.x < this.plane.x) {
        r.passed = true;
        if (Math.abs(this.plane.y - r.y) < 60) this.hitRing(r);
        else this.tweens.add({ targets: [r.back, r.front], alpha: 0.35, duration: 300 });
      }
    }
    this.rings = this.rings.filter((r) => {
      if (r.x > -80) return true;
      r.back.destroy();
      r.front.destroy();
      return false;
    });

    if (this.state === 'fly' && this.spawned >= this.total && this.rings.every((r) => r.passed)) {
      this.state = 'wait';
      this.time.delayedCall(900, () => this.approach());
    }
  }

  hitRing(r) {
    this.score++;
    this.registry.set('rings', this.score);
    this.scoreText.setText(TEXTS.flightScore(this.score, this.total));
    this.tweens.add({ targets: this.scoreText, scale: 1.2, duration: 120, yoyo: true });
    this.sfx('ring');
    this.burst(this.plane.x + 20, r.y, 'heart', 8, 0.35, 30);
    this.popText(this.plane.x + 40, r.y - 70, '+1 ❤️');
    r.back.setTint(0xffb3c7);
    r.front.setTint(0xffb3c7);
    this.tweens.add({ targets: [r.back, r.front], scaleX: r.back.scaleX * 1.3, scaleY: r.back.scaleY * 1.3, alpha: 0, duration: 500 });
  }

  approach() {
    this.state = 'approach';
    if (this.hintText) this.hintText.destroy();
    this.hintText = null;
    // Paris manzarası sağdan gelir
    const paris = this.add.container(W + 20, 0).setDepth(3);
    const g = this.add.graphics();
    g.fillStyle(0xbfe6c4, 1);
    g.fillRect(-40, GROUND, W + 80, H - GROUND);
    g.fillStyle(0x9a98ad, 1);
    g.fillRect(-40, GROUND + 14, W + 80, 46);
    g.fillStyle(0xffffff, 1);
    for (let x = -30; x < W + 40; x += 70) g.fillRect(x, GROUND + 35, 36, 5);
    const city = this.tile(W / 2, GROUND, W + 80, 220, 'skylineMid').setOrigin(0.5, 1);
    const eiffel = this.img(400, GROUND - 40, 'eiffelSil', 0.85).setOrigin(0.5, 1);
    paris.add([eiffel, city, g]);
    this.tweens.add({ targets: paris, x: 0, duration: 4200, ease: 'Sine.Out' });
    this.tweens.add({ targets: this, speed: 0, duration: 4200, ease: 'Sine.Out' });
    this.tweens.add({ targets: this.plane, x: 230, y: GROUND - 26, duration: 3800, ease: 'Sine.InOut' });
    this.tweens.add({
      targets: this.plane,
      angle: 8,
      duration: 1900,
      yoyo: true,
      ease: 'Sine.InOut',
      onComplete: () => this.landed(),
    });
  }

  landed() {
    this.state = 'landed';
    this.plane.angle = 0;
    this.tweens.add({ targets: this.plane, y: this.plane.y - 6, duration: 120, yoyo: true });
    this.sfx('win');
    this.floatHearts(this.plane.x, this.plane.y - 40, 10, 80, 30);

    const panel = this.add.graphics().setDepth(90);
    panel.fillStyle(0xffffff, 0.92);
    panel.fillRoundedRect(40, 250, W - 80, 260, 30);
    panel.lineStyle(5, C(COL.pink), 1);
    panel.strokeRoundedRect(40, 250, W - 80, 260, 30);
    const t = this.txt(W / 2, 320, TEXTS.flightWelcome, 36, COL.heart, { bold: true }).setDepth(91);
    const s = this.txt(W / 2, 382, TEXTS.flightScore(this.score, this.total), 26, COL.text).setDepth(91);
    [panel, t, s].forEach((o) => {
      o.setAlpha(0);
      this.tweens.add({ targets: o, alpha: 1, duration: 500 });
    });
    this.button(W / 2, 452, TEXTS.continue, () => this.goTo('Cafe'), { w: 240, h: 66, size: 28 }).setDepth(92);
  }
}
