// Tüm sahnelerin ortak yardımcıları: geçişler, butonlar, yazılar, açıklama kutusu, kalpler.
import { Sound } from '../sound.js';
import { fit, C, SIZES } from '../art.js';
import { CONFIG } from '../../assets/config.js';
import { TEXTS } from '../../assets/texts.js';

// Oyun dünyası 540x960 birimdir; canvas 2 kat çözünürlükte çizilir (net görüntü için).
export const W = 540;
export const H = 960;
export const ZOOM = 2;
export const FONT = '"Fredoka", "Trebuchet MS", sans-serif';
export const HAND = '"Caveat", "Segoe Script", "Bradley Hand", cursive';
export const COL = CONFIG.colors;

export function resetProgress(registry) {
  registry.set('hearts', 0);
  registry.set('croissants', 0);
  registry.set('rings', 0);
  registry.set('photos', []);
}

export default class BaseScene extends Phaser.Scene {
  // Her sahnenin create() başında çağrılır.
  setup(bg = COL.background) {
    this.transitioning = false;
    this.inputLocked = false;
    const cam = this.cameras.main;
    cam.setZoom(ZOOM);
    cam.centerOn(W / 2, H / 2);
    cam.setBackgroundColor(bg);
    cam.fadeIn(450, 255, 240, 245);
    if (this.scene.key !== 'Hud' && this.scene.isActive('Hud')) this.scene.bringToTop('Hud');
    this.events.once('shutdown', () => this.tweens.killAll());
  }

  // Yumuşak geçişle başka sahneye git.
  goTo(key, data) {
    if (this.transitioning) return;
    this.transitioning = true;
    this.inputLocked = true;
    const cam = this.cameras.main;
    cam.fadeOut(500, 255, 240, 245);
    cam.once('camerafadeoutcomplete', () => this.scene.start(key, data));
  }

  // ---------- görseller ----------
  img(x, y, key, scale = 1) {
    const i = this.add.image(x, y, key);
    i._baseScale = scale;
    return fit(i, key);
  }

  setTex(i, key) {
    i.setTexture(key);
    return fit(i, key);
  }

  tile(x, y, w, h, key) {
    const t = this.add.tileSprite(x, y, w, h, key);
    const s = SIZES[key];
    const fr = this.textures.getFrame(key);
    if (s) t.setTileScale(s[0] / fr.width, s[1] / fr.height);
    return t;
  }

  // Döşenen görseli dünya biriminde kaydır.
  scrollTile(t, dx, dy = 0) {
    t.tilePositionX += dx / t.tileScaleX;
    t.tilePositionY += dy / t.tileScaleY;
  }

  sky(top, bottom, y = 0, h = H) {
    const g = this.add.graphics();
    g.fillGradientStyle(C(top), C(top), C(bottom), C(bottom), 1);
    g.fillRect(-20, y, W + 40, h);
    return g;
  }

  // ---------- yazı ----------
  txt(x, y, str, size = 28, color = COL.text, opts = {}) {
    const style = {
      fontFamily: opts.font || FONT,
      fontSize: `${size}px`,
      color,
      align: opts.align || 'center',
      fontStyle: opts.bold ? '600' : '400',
      lineSpacing: opts.lineSpacing ?? 6,
    };
    if (opts.stroke) {
      style.stroke = opts.stroke;
      style.strokeThickness = opts.strokeThickness ?? 6;
    }
    if (opts.wrap) style.wordWrap = { width: opts.wrap, useAdvancedWrap: true };
    const t = this.add.text(x, y, str, style).setOrigin(opts.ox ?? 0.5, opts.oy ?? 0.5);
    t.setResolution(ZOOM);
    return t;
  }

  // ---------- buton ----------
  button(x, y, label, cb, opts = {}) {
    const w = opts.w || 260, h = opts.h || 78;
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.12);
    g.fillRoundedRect(-w / 2 + 3, -h / 2 + 6, w, h, h / 2);
    g.fillStyle(C(opts.color || COL.button), 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.fillStyle(0xffffff, 0.25);
    g.fillRoundedRect(-w / 2 + 14, -h / 2 + 7, w - 28, h * 0.32, h * 0.16);
    const t = this.txt(0, 2, label, opts.size || 32, COL.buttonText, { bold: true });
    c.add([g, t]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.label = t;
    let used = false;
    c.on('pointerdown', () => {
      if (this.transitioning || (used && !opts.repeat)) return;
      used = true;
      Sound.unlock();
      Sound.sfx(this, 'click');
      this.tweens.add({ targets: c, scale: 0.9, duration: 80, yoyo: true });
      this.time.delayedCall(opts.repeat ? 0 : 140, () => cb(c));
    });
    if (opts.pulse !== false) {
      this.tweens.add({ targets: c, scale: 1.05, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
    return c;
  }

  // ---------- sahne başı açıklama kutusu ----------
  intro(text, onDone) {
    this.inputLocked = true;
    const c = this.add.container(W / 2, H / 2).setDepth(1000);
    const shade = this.add.rectangle(0, 0, W * 2, H * 2, 0x5a4a6b, 0.28);
    const t = this.txt(0, -14, text, 28, COL.text, { wrap: 420, lineSpacing: 10 });
    const ph = t.height + 100;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 0.96);
    g.fillRoundedRect(-230, -ph / 2 - 10, 460, ph, 28);
    g.lineStyle(5, C(COL.pink), 1);
    g.strokeRoundedRect(-230, -ph / 2 - 10, 460, ph, 28);
    const hint = this.txt(0, ph / 2 - 36, TEXTS.tapToSkip, 18, '#b39fc4');
    c.add([shade, g, t, hint]);
    c.setAlpha(0).setScale(0.9);
    this.tweens.add({ targets: c, alpha: 1, scale: 1, duration: 350, ease: 'Back.Out' });
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      this.tweens.add({
        targets: c,
        alpha: 0,
        duration: 300,
        onComplete: () => {
          c.destroy();
          this.inputLocked = false;
          if (onDone) onDone();
        },
      });
    };
    shade.setInteractive();
    this.time.delayedCall(400, () => shade.on('pointerdown', close));
    this.time.delayedCall(3800, close);
  }

  // ---------- konuşma balonu ----------
  bubble(x, y, text, tail = 'down') {
    const c = this.add.container(x, y);
    const t = this.txt(0, 0, text, 24, COL.text, { wrap: 300 });
    const w = t.width + 40, h = t.height + 28;
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1);
    g.lineStyle(3, C(COL.pink), 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 20);
    const tx = tail === 'left' ? -w / 4 : tail === 'right' ? w / 4 : 0;
    g.fillTriangle(tx - 12, h / 2 - 2, tx + 12, h / 2 - 2, tx, h / 2 + 18);
    g.lineStyle(3, C(COL.pink), 1);
    g.lineBetween(tx - 12, h / 2, tx, h / 2 + 18);
    g.lineBetween(tx + 12, h / 2, tx, h / 2 + 18);
    c.add([g, t]);
    c.setScale(0);
    this.tweens.add({ targets: c, scale: 1, duration: 300, ease: 'Back.Out' });
    return c;
  }

  // ---------- ipucu yazısı (yanıp sönen) ----------
  hint(x, y, text, size = 26) {
    const t = this.txt(x, y, text, size, COL.text, { stroke: '#ffffff', strokeThickness: 6, bold: true });
    this.tweens.add({ targets: t, alpha: 0.45, duration: 650, yoyo: true, repeat: -1 });
    return t;
  }

  // ---------- kalp efektleri ----------
  floatHearts(x, y, n = 6, spread = 60, depth = 50) {
    for (let i = 0; i < n; i++) {
      const s = Phaser.Math.FloatBetween(0.25, 0.55);
      const h = this.img(x + Phaser.Math.Between(-spread, spread), y, 'heart', s).setDepth(depth);
      h.setAlpha(0);
      this.tweens.add({
        targets: h,
        y: y - Phaser.Math.Between(120, 260),
        x: h.x + Phaser.Math.Between(-40, 40),
        alpha: { from: 1, to: 0 },
        angle: Phaser.Math.Between(-25, 25),
        delay: i * 90,
        duration: Phaser.Math.Between(1200, 1900),
        ease: 'Sine.Out',
        onComplete: () => h.destroy(),
      });
    }
  }

  burst(x, y, key = 'heart', n = 8, scale = 0.35, depth = 60) {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Phaser.Math.FloatBetween(-0.2, 0.2);
      const d = Phaser.Math.Between(50, 90);
      const p = this.img(x, y, key, scale).setDepth(depth);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        alpha: 0,
        scale: p.scale * 0.4,
        duration: 600,
        ease: 'Cubic.Out',
        onComplete: () => p.destroy(),
      });
    }
  }

  popText(x, y, str, color = COL.heart) {
    const t = this.txt(x, y, str, 30, color, { bold: true, stroke: '#ffffff', strokeThickness: 6 }).setDepth(70);
    this.tweens.add({ targets: t, y: y - 60, alpha: 0, duration: 900, ease: 'Cubic.Out', onComplete: () => t.destroy() });
  }

  sfx(key) {
    Sound.sfx(this, key);
  }
}
