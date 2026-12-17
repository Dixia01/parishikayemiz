// Her sahnenin üstünde duran katman: ses aç/kapa butonu.
import { Sound } from '../sound.js';
import { W, H, ZOOM } from './BaseScene.js';

export default class Hud extends Phaser.Scene {
  constructor() {
    super('Hud');
  }

  create() {
    const cam = this.cameras.main;
    cam.setZoom(ZOOM);
    cam.centerOn(W / 2, H / 2);

    const c = this.add.container(W - 42, 42);
    const bg = this.add.circle(0, 0, 26, 0xffffff, 0.85);
    bg.setStrokeStyle(3, 0xffb3c7);
    const icon = this.add.text(0, 1, '', { fontSize: '26px' }).setOrigin(0.5).setResolution(ZOOM);
    const draw = () => icon.setText(Sound.muted ? '🔇' : '🔊');
    draw();
    c.add([bg, icon]);
    c.setSize(56, 56).setInteractive({ useHandCursor: true });
    c.on('pointerdown', (p, lx, ly, e) => {
      e?.stopPropagation?.();
      Sound.unlock();
      Sound.toggle();
      draw();
      this.tweens.add({ targets: c, scale: 0.85, duration: 80, yoyo: true });
    });

    // İlk dokunuşta ses sistemini aç ve müziği başlat (mobil tarayıcı kuralı).
    const first = () => {
      Sound.unlock();
      const active = this.game.scene.getScenes(true).find((s) => s.scene.key !== 'Hud');
      Sound.playMusic(active || this);
    };
    this.game.canvas.addEventListener('pointerdown', first, { once: true });
  }
}
