// 0. Açılış ekranı
import BaseScene, { W, H, COL, resetProgress } from './BaseScene.js';
import { TEXTS } from '../../assets/texts.js';
import { Sound } from '../sound.js';

export default class Title extends BaseScene {
  constructor() {
    super('Title');
  }

  create() {
    this.setup();
    this.sky('#ffd9e6', '#ffe9d1');

    // uzakta bulutlar
    this.clouds = [];
    for (let i = 0; i < 4; i++) {
      const c = this.img(Phaser.Math.Between(0, W), 120 + i * 110, 'cloud', Phaser.Math.FloatBetween(0.5, 0.9)).setAlpha(0.8);
      c.speed = Phaser.Math.Between(8, 20);
      this.clouds.push(c);
    }

    this.img(W / 2, H - 330, 'eiffel', 1.0).setOrigin(0.5, 1).setAlpha(0.9);
    this.tile(W / 2, H - 230, W, 220, 'skylineFar').setOrigin(0.5, 1).setAlpha(0.9);
    const ground = this.add.graphics();
    ground.fillStyle(0xfbd3df, 1);
    ground.fillRect(0, H - 240, W, 240);
    ground.fillStyle(0xf8c4d4, 1);
    ground.fillEllipse(W / 2, H - 240, W * 1.4, 60);

    // başlık
    const title = this.txt(W / 2, 200, TEXTS.title, 62, COL.heart, { bold: true, stroke: '#ffffff', strokeThickness: 10, lineSpacing: 2 });
    title.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 700, ease: 'Back.Out', delay: 200 });
    this.tweens.add({ targets: title, y: 210, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: 900 });

    // Kaan ve Naz
    const kaan = this.img(W / 2 - 75, H - 250, 'kaan_wave', 1.15).setOrigin(0.5, 1);
    const naz = this.img(W / 2 + 75, H - 250, 'naz_heart', 1.15).setOrigin(0.5, 1);
    [kaan, naz].forEach((c, i) =>
      this.tweens.add({ targets: c, y: c.y - 10, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: i * 300 })
    );
    this.time.addEvent({ delay: 1400, loop: true, callback: () => this.floatHearts(W / 2, H - 420, 2, 50, 5) });

    this.txt(W / 2, H - 70, TEXTS.titleSub || '', 22, '#b07a95');

    this.button(W / 2, H - 165, TEXTS.start, () => {
      Sound.unlock();
      Sound.playMusic(this);
      resetProgress(this.registry);
      this.goTo('Flight');
    });
  }

  update(t, dt) {
    for (const c of this.clouds) {
      c.x += (c.speed * dt) / 1000;
      if (c.x > W + 100) c.x = -100;
    }
  }
}
