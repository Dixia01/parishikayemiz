// 5. Bitiş: Louvre piramidinin önünde Kaan ve Naz.
import BaseScene, { W, H, COL, HAND, resetProgress } from './BaseScene.js';
import { TEXTS } from '../../assets/texts.js';
import { CONFIG } from '../../assets/config.js';
import { makePolaroid } from './Eiffel.js';

export default class End extends BaseScene {
  constructor() {
    super('End');
  }

  create() {
    this.setup('#ffd9e6');
    this.sky('#c9b3ea', '#ffd9c7');
    this.add.circle(430, 150, 40, 0xfff1b8, 0.9);

    this.img(W / 2, 660, 'louvre', 1).setOrigin(0.5, 1);
    const g = this.add.graphics();
    g.fillStyle(0xf3e6d3, 1);
    g.fillRect(0, 655, W, H - 655);
    g.fillStyle(0xbfe3f5, 0.6);
    g.fillEllipse(90, 720, 150, 30);
    g.fillEllipse(450, 720, 150, 30);
    this.img(W / 2, 700, 'pyramid', 0.95).setOrigin(0.5, 1);

    // çekilen fotoğraflar
    let photos = this.registry.get('photos') || [];
    if (!photos.length) photos = (CONFIG.photos || []).map((p, i) => `photo_custom_${i}`).filter((k) => this.textures.exists(k));
    photos.slice(0, 3).forEach((key, i, arr) => {
      const x = W / 2 + (i - (arr.length - 1) / 2) * 140;
      const p = makePolaroid(this, key, CONFIG.photoCaptions[i] || '').setPosition(x, 395).setScale(0);
      this.tweens.add({ targets: p, scale: 0.85, angle: (i - 1) * 8, duration: 500, delay: 700 + i * 250, ease: 'Back.Out' });
    });

    const kaan = this.img(200, 860, 'kaan_wave', 1.1).setOrigin(0.5, 1);
    const naz = this.img(340, 860, 'naz_heart', 1.1).setOrigin(0.5, 1);
    [kaan, naz].forEach((c, i) =>
      this.tweens.add({ targets: c, y: c.y - 10, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: i * 320 })
    );

    const title = this.txt(W / 2, 110, TEXTS.endTitle, 46, '#ffffff', { font: HAND, bold: true, stroke: '#d0789b', strokeThickness: 8, wrap: 400 });
    title.setAlpha(0);
    this.tweens.add({ targets: title, alpha: 1, y: 100, duration: 1200 });

    const stats = TEXTS.endStats(
      this.registry.get('hearts') || 0,
      this.registry.get('croissants') || 0,
      this.registry.get('rings') || 0,
      CONFIG.gameplay.flightRings
    );
    this.txt(W / 2, 232, stats, 24, COL.text, { bold: true, stroke: '#ffffff', strokeThickness: 6, lineSpacing: 10 });

    // yağan kalpler
    this.time.addEvent({
      delay: 380,
      loop: true,
      callback: () => {
        const h = this.img(Phaser.Math.Between(20, W - 20), -30, 'heart', Phaser.Math.FloatBetween(0.25, 0.5)).setAlpha(0.85);
        this.tweens.add({
          targets: h, y: H + 40, x: h.x + Phaser.Math.Between(-60, 60), angle: Phaser.Math.Between(-90, 90),
          duration: Phaser.Math.Between(4000, 6500), onComplete: () => h.destroy(),
        });
      },
    });
    this.sfx('win');

    this.button(W / 2, 910, TEXTS.replay, () => {
      resetProgress(this.registry);
      this.goTo('Title');
    }, { w: 260, h: 70, size: 30 }).setDepth(10);
  }
}
