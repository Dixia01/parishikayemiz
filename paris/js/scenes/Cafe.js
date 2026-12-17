// 2. Kafe: kahve, kruvasan ve fincanın altındaki mektup.
import BaseScene, { W, H, COL, HAND } from './BaseScene.js';
import { TEXTS } from '../../assets/texts.js';
import { C } from '../art.js';

const TABLE_Y = 610;

export default class Cafe extends BaseScene {
  constructor() {
    super('Cafe');
  }

  create() {
    this.setup('#fff6e9');
    this.step = 'intro';
    this.drawCafe();

    this.intro(TEXTS.intros.Cafe, () => this.dialogue(0));
  }

  // ---------- sahne ----------
  drawCafe() {
    const g = this.add.graphics();
    // bina cephesi
    g.fillStyle(0xfbe7d4, 1);
    g.fillRect(0, 0, W, 760);
    // pencereler
    g.fillStyle(0xa8c6e8, 1);
    g.fillRoundedRect(40, 250, 150, 230, { tl: 75, tr: 75, bl: 0, br: 0 });
    g.fillRoundedRect(350, 250, 150, 230, { tl: 75, tr: 75, bl: 0, br: 0 });
    g.fillStyle(0xffffff, 0.4);
    g.fillRect(112, 250, 6, 230);
    g.fillRect(422, 250, 6, 230);
    g.fillStyle(0x7fbf8e, 1);
    [60, 100, 140, 170].forEach((x) => g.fillCircle(x, 480, 18));
    [370, 410, 450, 480].forEach((x) => g.fillCircle(x, 480, 18));
    g.fillStyle(C(COL.pink), 1);
    [70, 130, 380, 455].forEach((x) => g.fillCircle(x, 470, 7));
    g.fillStyle(0xd9876a, 1);
    g.fillRect(40, 482, 150, 22);
    g.fillRect(350, 482, 150, 22);
    // tente
    for (let x = 0; x < W; x += 45) {
      g.fillStyle((x / 45) % 2 ? 0xffffff : C(COL.pink), 1);
      g.fillRect(x, 70, 45, 120);
      g.fillCircle(x + 22.5, 190, 22.5);
    }
    g.fillStyle(0x9aa3c4, 1);
    g.fillRect(0, 0, W, 72);
    this.txt(W / 2, 36, 'Café de l’Amour', 32, '#ffffff', { font: HAND, bold: true });
    // zemin
    g.fillStyle(0xe9dcef, 1);
    g.fillRect(0, 760, W, 200);
    g.fillStyle(0xdccbe5, 1);
    for (let y = 770; y < H; y += 40) for (let x = (y / 40) % 2 ? 0 : 30; x < W; x += 60) g.fillRoundedRect(x, y, 54, 34, 6);

    // sandalyeler ve karakterler
    this.img(125, 760, 'chair', 1.1).setOrigin(0.5, 1);
    this.img(415, 760, 'chair', 1.1).setOrigin(0.5, 1).setFlipX(true);
    this.kaan = this.img(135, 655, 'kaan_sit', 1.15).setOrigin(0.5, 1);
    this.naz = this.img(405, 655, 'naz_sit', 1.15).setOrigin(0.5, 1);
    [this.kaan, this.naz].forEach((c, i) =>
      this.tweens.add({ targets: c, y: c.y - 4, duration: 900 + i * 200, yoyo: true, repeat: -1, ease: 'Sine.InOut' })
    );

    // masa
    const t = this.add.graphics();
    t.fillStyle(0x8a6a5a, 1);
    t.fillRect(W / 2 - 10, TABLE_Y + 20, 20, 190);
    t.fillEllipse(W / 2, 830, 150, 26);
    t.fillStyle(0xe6e0ea, 1);
    t.fillEllipse(W / 2, TABLE_Y + 22, 420, 76);
    t.fillStyle(0xffffff, 1);
    t.fillEllipse(W / 2, TABLE_Y + 12, 420, 70);
    t.fillStyle(0xf3eef6, 1);
    t.fillEllipse(W / 2 - 60, TABLE_Y + 6, 120, 20);

    // tabak ve kruvasanlar
    t.fillStyle(0xf6f0fa, 1);
    t.fillEllipse(W / 2, TABLE_Y + 8, 150, 34);
    t.lineStyle(3, C(COL.pink), 1);
    t.strokeEllipse(W / 2, TABLE_Y + 8, 150, 34);
    this.img(W / 2 - 22, TABLE_Y - 6, 'croissant', 0.85).setAngle(-8);
    this.img(W / 2 + 26, TABLE_Y - 10, 'croissant', 0.8).setAngle(10);

    // fincanlar
    this.img(170, TABLE_Y + 14, 'cup', 1.1).setOrigin(0.5, 1);
    this.steam(170, TABLE_Y - 50);

    this.note = this.img(370, TABLE_Y + 4, 'note', 0.8).setAlpha(0);
    this.glow = this.add.circle(370, TABLE_Y - 18, 52, 0xfff1a8, 0.55);
    this.tweens.add({ targets: this.glow, scale: 1.25, alpha: 0.15, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.cup = this.img(370, TABLE_Y + 14, 'cup', 1.1).setOrigin(0.5, 1).setFlipX(true);
    this.nazSteam = this.steam(370, TABLE_Y - 50);
    this.sparkles = this.time.addEvent({
      delay: 450,
      loop: true,
      callback: () => {
        const s = this.img(370 + Phaser.Math.Between(-40, 40), TABLE_Y - 20 + Phaser.Math.Between(-40, 20), 'sparkle', 0.6);
        s.setTint(0xffe27a);
        this.tweens.add({ targets: s, scale: 0, angle: 90, duration: 700, onComplete: () => s.destroy() });
      },
    });
  }

  steam(x, y) {
    const s = this.img(x, y, 'steam', 0.8).setAlpha(0);
    this.tweens.add({ targets: s, y: y - 30, alpha: { from: 0.8, to: 0 }, duration: 1600, repeat: -1 });
    return s;
  }

  // ---------- diyalog ----------
  dialogue(i) {
    const lines = TEXTS.cafeDialogue;
    if (i >= lines.length) return this.askCup();
    const who = lines[i].who === 'naz' ? this.naz : this.kaan;
    const b = this.bubble(who.x + (who === this.naz ? -40 : 40), 330, lines[i].text, who === this.naz ? 'right' : 'left');
    b.setDepth(50);
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      this.tweens.add({ targets: b, scale: 0, duration: 200, onComplete: () => b.destroy() });
      this.time.delayedCall(250, () => this.dialogue(i + 1));
    };
    this.time.delayedCall(2600, next);
    this.time.delayedCall(350, () => this.input.once('pointerdown', next));
  }

  askCup() {
    this.step = 'cup';
    this.hintText = this.hint(W / 2, 290, TEXTS.cafeTapCup, 28);
    const zone = this.add.zone(370, TABLE_Y - 20, 150, 140).setInteractive({ useHandCursor: true });
    zone.once('pointerdown', () => {
      zone.destroy();
      this.liftCup();
    });
  }

  liftCup() {
    this.hintText.destroy();
    this.sparkles.remove();
    this.tweens.killTweensOf(this.glow);
    this.tweens.add({ targets: this.glow, alpha: 0, duration: 300 });
    this.nazSteam.destroy();
    this.sfx('click');
    this.note.setAlpha(1);
    this.tweens.chain({
      targets: this.cup,
      tweens: [
        { y: TABLE_Y - 90, angle: -10, duration: 450, ease: 'Sine.Out' },
        { x: 455, duration: 350, ease: 'Sine.InOut' },
        { y: TABLE_Y + 22, angle: 0, duration: 350, ease: 'Bounce.Out' },
      ],
      onComplete: () => this.askNote(),
    });
  }

  askNote() {
    this.step = 'note';
    this.hintText = this.hint(W / 2, 290, TEXTS.cafeTapNote, 28);
    this.tweens.add({ targets: this.note, scale: this.note.scale * 1.15, duration: 500, yoyo: true, repeat: -1 });
    const zone = this.add.zone(370, TABLE_Y, 130, 100).setInteractive({ useHandCursor: true });
    zone.once('pointerdown', () => {
      zone.destroy();
      this.hintText.destroy();
      this.showEnvelope();
    });
  }

  // ---------- zarf: yukarı kaydırarak açılır ----------
  showEnvelope() {
    this.step = 'envelope';
    this.sfx('paper');
    this.tweens.killTweensOf(this.note);
    const shade = this.add.rectangle(W / 2, H / 2, W, H, 0x5a4a6b, 0).setDepth(80);
    this.tweens.add({ targets: shade, fillAlpha: 0.55, duration: 500 });
    this.note.setDepth(81);
    this.tweens.add({ targets: this.note, x: W / 2, y: 540, scale: this.note.scale * 5, alpha: 0, duration: 550, ease: 'Cubic.In' });

    const env = this.add.container(W / 2, 600).setDepth(82).setAlpha(0).setScale(0.4);
    this.env = env;
    const back = this.img(0, 0, 'envBack');
    const paper = this.add.container(0, -120);
    const pg = this.add.graphics();
    pg.fillStyle(0xfffaf0, 1);
    pg.fillRoundedRect(-190, 0, 380, 250, 10);
    pg.lineStyle(2, 0xf3d7c4, 1);
    for (let y = 70; y < 240; y += 34) pg.lineBetween(-160, y, 160, y);
    paper.add(pg);
    paper.add(this.img(0, 34, 'heart', 0.5));
    const front = this.img(0, 0, 'envFront');
    const flapBack = this.img(0, -140, 'envFlap').setOrigin(0.5, 0).setVisible(false);
    const flap = this.img(0, -140, 'envFlap').setOrigin(0.5, 0);
    env.add([back, flapBack, paper, front, flap]);
    Object.assign(this, { paper, flap, flapBack });

    this.tweens.add({
      targets: env,
      alpha: 1,
      scale: 1,
      duration: 500,
      delay: 300,
      ease: 'Back.Out',
      onComplete: () => this.enableSwipe(),
    });
  }

  setOpen(p) {
    this.openP = p;
    const f = 1 - 2 * Phaser.Math.Clamp(p / 0.45, 0, 1);
    const base = this.flap._baseScale;
    this.flap.setVisible(f >= 0).scaleY = Math.max(f, 0.001) * base;
    this.flapBack.setVisible(f < 0).scaleY = Math.min(f, -0.001) * base;
    this.paper.y = -120 - 300 * Phaser.Math.Clamp((p - 0.4) / 0.6, 0, 1);
  }

  enableSwipe() {
    this.step = 'swipe';
    this.setOpen(0);
    this.hintText = this.hint(W / 2, 850, TEXTS.cafeSwipe, 30).setDepth(90);
    const arrow = this.txt(W / 2, 780, '☝️', 48).setDepth(90);
    this.tweens.add({ targets: arrow, y: 700, alpha: { from: 1, to: 0 }, duration: 1100, repeat: -1 });
    this.arrow = arrow;

    let startY = 0, startP = 0, dragging = false;
    const down = (p) => {
      if (this.step !== 'swipe') return;
      dragging = true;
      startY = p.worldY;
      startP = this.openP;
      this.tweens.killTweensOf(this);
    };
    const move = (p) => {
      if (!dragging || this.step !== 'swipe') return;
      this.setOpen(Phaser.Math.Clamp(startP + (startY - p.worldY) / 320, 0, 1));
    };
    const up = () => {
      if (!dragging || this.step !== 'swipe') return;
      dragging = false;
      if (this.openP >= 0.65) {
        this.step = 'opening';
        this.sfx('paper');
        this.tweens.addCounter({
          from: this.openP, to: 1, duration: 350, ease: 'Sine.Out',
          onUpdate: (tw) => this.setOpen(tw.getValue()),
          onComplete: () => this.openLetter(),
        });
      } else {
        // yarıda bırakıldı: geri kapanır
        this.tweens.addCounter({
          from: this.openP, to: 0, duration: 400, ease: 'Back.Out',
          onUpdate: (tw) => this.setOpen(Math.max(0, tw.getValue())),
        });
      }
    };
    this.input.on('pointerdown', down);
    this.input.on('pointermove', move);
    this.input.on('pointerup', up);
    this.input.on('pointerupoutside', up);
  }

  // ---------- mektup ----------
  openLetter() {
    this.step = 'letter';
    this.hintText.destroy();
    this.arrow.destroy();
    this.tweens.add({ targets: this.env, y: H + 300, alpha: 0, duration: 600, ease: 'Cubic.In' });

    const panel = this.add.container(W / 2, 470).setDepth(95);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.12);
    g.fillRoundedRect(-226, -356, 460, 720, 18);
    g.fillStyle(0xfffaf0, 1);
    g.fillRoundedRect(-230, -360, 460, 720, 18);
    g.lineStyle(2, 0xffb3c7, 1);
    g.lineBetween(-200, -360, -200, 360);
    panel.add(g);
    panel.add(this.img(190, -320, 'heart', 0.5).setAngle(12));
    panel.setScale(0.6).setAlpha(0);
    this.tweens.add({ targets: panel, scale: 1, alpha: 1, duration: 600, ease: 'Back.Out', delay: 200 });

    const text = this.txt(-185, -318, '', 38, '#4a3b52', { font: HAND, ox: 0, oy: 0, align: 'left', lineSpacing: 6 });
    text.setStyle({ wordWrap: { width: 390, useAdvancedWrap: true } });
    panel.add(text);
    const full = text.getWrappedText(TEXTS.letter).join('\n');
    text.setWordWrapWidth(null);
    // çizgileri yazı satırlarıyla hizala
    text.setText(full);
    const lineH = text.height / full.split('\n').length;
    text.setText('');
    g.lineStyle(2, 0xf3d7c4, 1);
    for (let y = -318 + lineH - 4; y < 340; y += lineH) g.lineBetween(-215, y, 215, y);

    let i = 0;
    const finish = () => {
      if (this.step !== 'letter') return;
      this.step = 'done';
      text.setText(full);
      this.typer?.remove();
      this.button(W / 2, 893, TEXTS.continue, () => this.goTo('Eiffel'), { w: 240, h: 64, size: 28 }).setDepth(99);
    };
    const tick = () => {
      if (this.step !== 'letter') return;
      i++;
      text.setText(full.slice(0, i));
      if (i >= full.length) return finish();
      const ch = full[i - 1];
      this.typer = this.time.delayedCall(ch === '\n' ? 260 : ch === ',' || ch === '.' ? 140 : 42, tick);
    };
    this.time.delayedCall(900, () => {
      tick();
      this.input.once('pointerdown', finish);
    });
  }
}
