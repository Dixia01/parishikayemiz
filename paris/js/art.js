// Tüm görseller burada Phaser Graphics ile çizilip doku (texture) olarak kaydedilir.
// assets/config.js içindeki `images` ile aynı anahtara kendi görselini verirsen,
// çizim atlanır ve senin görselin kullanılır.
import { CONFIG } from '../assets/config.js';

const P = CONFIG.colors;
export const C = (hex) => Phaser.Display.Color.HexStringToColor(hex).color;

// key -> [genişlik, yükseklik]  (özel görseller bu kutuya sığdırılır)
export const SIZES = {};
export const POSES = ['idle', 'wave', 'heart', 'peace', 'sit', 'walk1', 'walk2', 'back', 'ride'];

// Dokular telefonda net görünsün diye 2 kat çözünürlükte çizilir.
export const TEX = 2;

function gen(scene, key, w, h, draw) {
  SIZES[key] = [w, h];
  if (scene.textures.exists(key)) return; // kullanıcı kendi görselini yüklemiş
  const g = scene.make.graphics({ add: false });
  g.setScale(TEX);
  draw(g, w, h);
  g.generateTexture(key, w * TEX, h * TEX);
  g.destroy();
}

// ---------- küçük çizim yardımcıları ----------
function arcPath(g, cx, cy, rx, ry, a0, a1, steps = 24) {
  g.beginPath();
  for (let i = 0; i <= steps; i++) {
    const t = a0 + ((a1 - a0) * i) / steps;
    const x = cx + rx * Math.cos(t);
    const y = cy + ry * Math.sin(t);
    if (i === 0) g.moveTo(x, y);
    else g.lineTo(x, y);
  }
  g.strokePath();
}

export function heartShape(g, cx, cy, s, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillCircle(cx - s * 0.5, cy - s * 0.15, s * 0.55);
  g.fillCircle(cx + s * 0.5, cy - s * 0.15, s * 0.55);
  g.fillTriangle(cx - s * 1.02, cy + 0.05 * s, cx + s * 1.02, cy + 0.05 * s, cx, cy + s * 1.15);
}

function limb(g, x1, y1, x2, y2, w, col) {
  g.lineStyle(w, col, 1);
  g.lineBetween(x1, y1, x2, y2);
  g.fillStyle(col, 1);
  g.fillCircle(x1, y1, w / 2);
  g.fillCircle(x2, y2, w / 2);
}

function rng(seed) {
  return new Phaser.Math.RandomDataGenerator([seed]);
}

// ---------- Chibi karakter (140x200, ayaklar altta) ----------
function drawChibi(g, ch, pose) {
  const skin = C(ch.skin), hair = C(ch.hair), shirt = C(ch.shirt);
  const pants = C(ch.pants), shoes = C(ch.shoes), cheek = C(ch.cheek);
  const dark = 0x4a3b52;
  const cx = 70, hy = 76, R = 46;
  const back = pose === 'back';
  const long = ch.hairStyle === 'long';

  // uzun saç (arkada)
  if (long) {
    g.fillStyle(hair, 1);
    g.fillRoundedRect(cx - R - 3, hy - 12, 2 * R + 6, back ? 104 : 84, 28);
  }

  // bacaklar
  if (pose === 'ride') {
    limb(g, 62, 162, 78, 184, 13, pants);
    g.fillStyle(shoes, 1);
    g.fillEllipse(84, 188, 20, 10);
  } else if (pose !== 'sit') {
    const l = pose === 'walk1' ? -9 : 0;
    const r = pose === 'walk2' ? -9 : 0;
    limb(g, 61, 158, 61, 186 + l, 13, pants);
    limb(g, 79, 158, 79, 186 + r, 13, pants);
    g.fillStyle(shoes, 1);
    g.fillEllipse(59, 191 + l, 21, 11);
    g.fillEllipse(81, 191 + r, 21, 11);
  }

  // gövde
  g.fillStyle(shirt, 1);
  if (ch.outfit === 'dress') {
    g.fillPoints([{ x: 54, y: 116 }, { x: 86, y: 116 }, { x: 103, y: 170 }, { x: 37, y: 170 }], true);
    g.fillStyle(0xffffff, 0.35);
    g.fillRect(40, 160, 60, 5);
  } else {
    g.fillRoundedRect(46, 114, 48, 52, 16);
    g.fillStyle(0xffffff, 0.3);
    g.fillTriangle(62, 114, 78, 114, 70, 124);
  }

  // kollar
  const sL = [50, 126], sR = [90, 126];
  let hL = [40, 154], hR = [100, 154];
  if (pose === 'wave') hR = [110, 90];
  if (pose === 'heart') { hL = [60, 146]; hR = [80, 146]; }
  if (pose === 'peace') hR = [106, 102];
  if (pose === 'sit') { hL = [54, 150]; hR = [86, 150]; }
  if (pose === 'ride') { hL = [104, 144]; hR = [112, 140]; }
  if (pose === 'walk1') { hL = [36, 148]; hR = [102, 158]; }
  if (pose === 'walk2') { hL = [38, 158]; hR = [104, 148]; }
  limb(g, sL[0], sL[1], hL[0], hL[1], 11, shirt);
  limb(g, sR[0], sR[1], hR[0], hR[1], 11, shirt);
  g.fillStyle(skin, 1);
  g.fillCircle(hL[0], hL[1], 7);
  g.fillCircle(hR[0], hR[1], 7);
  if (pose === 'peace') {
    limb(g, hR[0] - 3, hR[1] - 4, hR[0] - 7, hR[1] - 17, 4, skin);
    limb(g, hR[0] + 2, hR[1] - 4, hR[0] + 5, hR[1] - 17, 4, skin);
  }
  if (pose === 'heart') heartShape(g, 70, 140, 13, C(P.heart));

  // kafa
  g.fillStyle(skin, 1);
  g.fillCircle(cx, hy, R);

  // saç (ön)
  g.fillStyle(hair, 1);
  if (back) {
    g.fillCircle(cx, hy - 2, R + 3);
  } else {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = Math.PI + (Math.PI * i) / 20;
      pts.push({ x: cx + (R + 3) * Math.cos(t), y: hy - 4 + (R + 3) * Math.sin(t) });
    }
    const bangs = long
      ? [[116, 72], [106, 50], [90, 62], [72, 46], [56, 58], [40, 52], [24, 72]]
      : [[116, 72], [106, 60], [96, 72], [84, 57], [72, 69], [60, 55], [48, 67], [36, 59], [24, 72]];
    bangs.forEach(([x, y]) => pts.push({ x, y }));
    g.fillPoints(pts, true);
    if (long) {
      g.fillRoundedRect(20, 62, 18, 74, 9);
      g.fillRoundedRect(102, 62, 18, 74, 9);
    }
  }

  // aksesuar (fiyonk)
  if (ch.accessory === 'bow') {
    const ac = C(ch.accessoryColor || P.heart);
    const bx = cx + 30, by = hy - 40;
    g.fillStyle(ac, 1);
    g.fillTriangle(bx, by, bx - 16, by - 10, bx - 16, by + 10);
    g.fillTriangle(bx, by, bx + 16, by - 10, bx + 16, by + 10);
    g.fillCircle(bx, by, 5);
  }

  // yüz
  if (!back) {
    if (pose === 'heart' || pose === 'peace') {
      g.lineStyle(3.5, dark, 1);
      arcPath(g, 54, 90, 6, 6, Math.PI, 2 * Math.PI, 10);
      arcPath(g, 86, 90, 6, 6, Math.PI, 2 * Math.PI, 10);
    } else {
      g.fillStyle(dark, 1);
      g.fillEllipse(54, 86, 11, 14);
      g.fillEllipse(86, 86, 11, 14);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(52, 82, 2.6);
      g.fillCircle(84, 82, 2.6);
    }
    g.fillStyle(cheek, 0.6);
    g.fillEllipse(42, 100, 16, 9);
    g.fillEllipse(98, 100, 16, 9);
    if (pose === 'heart' || pose === 'wave') {
      g.fillStyle(0xd9607a, 1);
      g.slice(70, 99, 7, 0, Math.PI, false);
      g.fillPath();
    } else {
      g.lineStyle(3, dark, 1);
      arcPath(g, 70, 98, 7, 5, 0.15 * Math.PI, 0.85 * Math.PI, 10);
    }
  }
}

// ---------- Eyfel Kulesi (260x520) ----------
function eiffelOutline() {
  const cx = 130;
  const left = [[cx - 3, 0], [cx - 6, 60], [cx - 10, 110], [cx - 22, 200], [cx - 40, 270], [cx - 70, 360], [cx - 100, 440], [cx - 125, 520]];
  return { cx, left };
}
function halfWidthAt(left, cx, y) {
  for (let i = 0; i < left.length - 1; i++) {
    const [x1, y1] = left[i], [x2, y2] = left[i + 1];
    if (y >= y1 && y <= y2) return cx - (x1 + ((x2 - x1) * (y - y1)) / (y2 - y1));
  }
  return 0;
}
function drawEiffel(g, color) {
  const { cx, left } = eiffelOutline();
  const pts = left.map(([x, y]) => ({ x, y }));
  pts.push({ x: cx - 84, y: 520 });
  for (let i = 0; i <= 16; i++) {
    const t = Math.PI + (Math.PI * i) / 16;
    pts.push({ x: cx + 84 * Math.cos(t), y: 520 + 82 * Math.sin(t) });
  }
  pts.push({ x: cx + 84, y: 520 });
  [...left].reverse().forEach(([x, y]) => pts.push({ x: 2 * cx - x, y }));
  g.fillStyle(color, 1);
  g.fillPoints(pts, true);

  // kafes desen
  g.lineStyle(2, 0xffffff, 0.28);
  for (let y = 116; y < 420; y += 24) {
    const a = halfWidthAt(left, cx, y), b = halfWidthAt(left, cx, y + 24);
    g.lineBetween(cx - a, y, cx + b, y + 24);
    g.lineBetween(cx + a, y, cx - b, y + 24);
  }
  // katlar
  const dk = Phaser.Display.Color.IntegerToColor(color).darken(18).color;
  g.fillStyle(dk, 1);
  g.fillRect(cx - 18, 104, 36, 8);
  g.fillRect(cx - 52, 262, 104, 12);
  g.fillRect(cx - 82, 350, 164, 16);
  g.fillStyle(0xfff3b0, 1);
  g.fillCircle(cx, 4, 4);
}

// ---------- Paris silüeti (540x220, yatay döşenebilir) ----------
function drawSkyline(g, color, seed, windows = true) {
  const r = rng(seed);
  const dk = Phaser.Display.Color.IntegerToColor(color).darken(12).color;
  let x = 0;
  while (x < 540) {
    let w = r.between(46, 86);
    if (540 - x < 60) w = 540 - x;
    const h = r.between(80, 170);
    const top = 220 - h;
    g.fillStyle(color, 1);
    g.fillRect(x, top, w, h);
    // mansart çatı
    g.fillStyle(dk, 1);
    g.fillPoints([{ x: x + 2, y: top }, { x: x + w - 2, y: top }, { x: x + w - 10, y: top - 18 }, { x: x + 10, y: top - 18 }], true);
    g.fillRect(x + 14, top - 28, 6, 12);
    if (w > 60) g.fillRect(x + w - 22, top - 26, 6, 10);
    if (windows) {
      g.fillStyle(0xffffff, 0.3);
      for (let wy = top + 14; wy < 206; wy += 26) {
        for (let wx = x + 9; wx < x + w - 12; wx += 16) g.fillRect(wx, wy, 7, 12);
      }
    }
    x += w;
  }
}

export function generateArt(scene) {
  const chars = CONFIG.characters;
  for (const id of Object.keys(chars)) {
    for (const pose of POSES) gen(scene, `${id}_${pose}`, 140, 200, (g) => drawChibi(g, chars[id], pose));
  }

  gen(scene, 'heart', 64, 60, (g) => {
    heartShape(g, 32, 26, 16, C(P.heart));
    g.fillStyle(0xffffff, 0.6);
    g.fillCircle(22, 18, 4);
  });

  gen(scene, 'sparkle', 24, 24, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillPoints([{ x: 12, y: 0 }, { x: 15, y: 9 }, { x: 24, y: 12 }, { x: 15, y: 15 }, { x: 12, y: 24 }, { x: 9, y: 15 }, { x: 0, y: 12 }, { x: 9, y: 9 }], true);
  });

  gen(scene, 'croissant', 84, 56, (g) => {
    const segs = 5;
    for (let i = 0; i < segs; i++) {
      const a = Phaser.Math.DegToRad(-155 + (130 * i) / (segs - 1));
      const x = 42 + 36 * Math.cos(a), y = 70 + 42 * Math.sin(a);
      const s = i === 2 ? 1 : i === 1 || i === 3 ? 0.85 : 0.65;
      g.fillStyle(0xd98f3a, 1);
      g.fillEllipse(x, y, 30 * s, 34 * s);
      g.fillStyle(0xf4b860, 1);
      g.fillEllipse(x, y - 2, 25 * s, 28 * s);
      g.fillStyle(0xffe1a8, 0.7);
      g.fillEllipse(x - 3, y - 7, 9 * s, 6 * s);
    }
  });

  gen(scene, 'cloud', 170, 80, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillCircle(40, 52, 24);
    g.fillCircle(78, 40, 33);
    g.fillCircle(118, 46, 27);
    g.fillCircle(142, 58, 18);
    g.fillRoundedRect(20, 50, 132, 28, 14);
  });

  gen(scene, 'plane', 240, 120, (g) => {
    g.fillStyle(C(P.planeTail), 1);
    g.fillTriangle(28, 50, 70, 48, 22, 8);
    g.fillTriangle(22, 70, 64, 66, 10, 86);
    g.fillStyle(C(P.planeBody), 1);
    g.fillRoundedRect(24, 42, 186, 46, 23);
    g.fillEllipse(204, 65, 44, 44);
    g.fillStyle(C(P.planeTail), 1);
    g.fillRect(34, 76, 168, 5);
    g.fillStyle(0x6c8fc7, 1);
    g.fillPoints([{ x: 196, y: 50 }, { x: 214, y: 52 }, { x: 220, y: 62 }, { x: 200, y: 62 }], true);
    // camlar (Kaan ve Naz içeride!)
    g.fillStyle(0xcfe6ff, 1);
    for (let x = 60; x <= 110; x += 18) g.fillCircle(x, 60, 7);
    const face = (x, ch) => {
      g.fillStyle(0xcfe6ff, 1);
      g.fillCircle(x, 60, 10);
      g.fillStyle(C(ch.skin), 1);
      g.fillCircle(x, 62, 7);
      g.fillStyle(C(ch.hair), 1);
      g.slice(x, 61, 7.5, Math.PI, 0, false);
      g.fillPath();
    };
    face(140, CONFIG.characters.naz);
    face(166, CONFIG.characters.kaan);
    g.fillStyle(C(P.planeWing), 1);
    g.fillPoints([{ x: 96, y: 72 }, { x: 150, y: 72 }, { x: 118, y: 114 }, { x: 90, y: 114 }], true);
    heartShape(g, 40, 32, 7, C(P.heart));
  });

  const ring = (key, a0, a1) =>
    gen(scene, key, 64, 160, (g) => {
      g.lineStyle(13, C(P.gold), 1);
      arcPath(g, 32, 80, 20, 66, a0, a1, 30);
      g.lineStyle(4, 0xfff4cf, 1);
      arcPath(g, 30, 78, 20, 66, a0, a1, 30);
    });
  ring('ringBack', Math.PI / 2, (3 * Math.PI) / 2);
  ring('ringFront', -Math.PI / 2, Math.PI / 2);

  gen(scene, 'hills', 512, 140, (g) => {
    g.fillStyle(0xc6e8c8, 1);
    for (let x = 0; x <= 512; x += 128) g.fillEllipse(x, 120, 220, 150);
    g.fillStyle(0xa9dbb0, 1);
    for (let x = 64; x <= 576; x += 128) g.fillEllipse(x, 140, 180, 90);
  });

  gen(scene, 'eiffel', 260, 520, (g) => drawEiffel(g, C(P.eiffel)));
  gen(scene, 'eiffelSil', 260, 520, (g) => drawEiffel(g, 0x8e7aa3));
  gen(scene, 'skylineFar', 540, 220, (g) => drawSkyline(g, 0xd8c8ec, 'far', false));
  gen(scene, 'skylineMid', 540, 220, (g) => drawSkyline(g, 0xb7a8d6, 'mid'));
  gen(scene, 'skylineRoof', 540, 220, (g) => drawSkyline(g, 0x8a8fb8, 'roof'));

  // ----- Kafe -----
  gen(scene, 'cup', 84, 66, (g) => {
    g.fillStyle(0xffffff, 1);
    g.fillEllipse(42, 58, 80, 14);
    g.fillStyle(0xe8e0ef, 1);
    g.fillEllipse(42, 56, 60, 9);
    g.lineStyle(7, 0xffffff, 1);
    g.strokeCircle(66, 34, 10);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(18, 16, 48, 40, { tl: 4, tr: 4, bl: 18, br: 18 });
    g.fillStyle(C(P.pink), 1);
    g.fillRect(18, 28, 48, 6);
    g.fillStyle(0x8a5a44, 1);
    g.fillEllipse(42, 17, 46, 8);
  });
  gen(scene, 'steam', 30, 60, (g) => {
    g.lineStyle(4, 0xffffff, 0.8);
    arcPath(g, 15, 30, 8, 28, -Math.PI / 2, (3 * Math.PI) / 2, 30);
  });
  gen(scene, 'note', 64, 46, (g) => {
    g.fillStyle(0xfff8e1, 1);
    g.fillRect(4, 6, 56, 36);
    g.fillStyle(0xf1e2bd, 1);
    g.fillTriangle(4, 6, 60, 6, 32, 26);
    heartShape(g, 32, 24, 5, C(P.heart));
  });
  gen(scene, 'envBack', 420, 280, (g) => {
    g.fillStyle(0xf0c6d3, 1);
    g.fillRoundedRect(0, 0, 420, 280, 14);
  });
  gen(scene, 'envFront', 420, 280, (g) => {
    g.fillStyle(0xffd9e4, 1);
    g.fillPoints([{ x: 0, y: 40 }, { x: 210, y: 170 }, { x: 420, y: 40 }, { x: 420, y: 266 }, { x: 406, y: 280 }, { x: 14, y: 280 }, { x: 0, y: 266 }], true);
    g.lineStyle(3, 0xf3b5c8, 1);
    g.lineBetween(0, 280, 190, 160);
    g.lineBetween(420, 280, 230, 160);
  });
  gen(scene, 'envFlap', 420, 160, (g) => {
    g.fillStyle(0xf7bfd0, 1);
    g.fillTriangle(0, 0, 420, 0, 210, 150);
    heartShape(g, 210, 118, 15, C(P.heart));
  });
  gen(scene, 'chair', 110, 190, (g) => {
    g.lineStyle(6, 0x8a6a5a, 1);
    g.strokeRoundedRect(14, 6, 82, 92, 30);
    g.lineStyle(3, 0xd7b38f, 1);
    for (let x = 26; x < 90; x += 12) g.lineBetween(x, 14, x, 92);
    g.lineStyle(6, 0x8a6a5a, 1);
    g.lineBetween(20, 100, 12, 188);
    g.lineBetween(90, 100, 98, 188);
    g.fillStyle(0xd7b38f, 1);
    g.fillRoundedRect(8, 96, 94, 14, 6);
  });

  // ----- Eyfel merdiven -----
  gen(scene, 'lattice', 120, 240, (g) => {
    const col = C(P.eiffel);
    g.lineStyle(10, col, 1);
    g.lineBetween(6, 0, 6, 240);
    g.lineBetween(114, 0, 114, 240);
    g.lineStyle(6, col, 1);
    for (let y = 0; y < 240; y += 120) {
      g.lineBetween(6, y, 114, y + 120);
      g.lineBetween(114, y, 6, y + 120);
      g.lineBetween(6, y, 114, y);
    }
  });
  gen(scene, 'stairs', 300, 80, (g) => {
    for (let i = 0; i < 2; i++) {
      const y = i * 40;
      g.fillStyle(0xc9a9a6, 1);
      g.fillRect(20, y, 260, 40);
      g.fillStyle(0xe8cfc8, 1);
      g.fillRect(20, y, 260, 12);
    }
    g.fillStyle(0x8f7377, 1);
    g.fillRect(10, 0, 10, 80);
    g.fillRect(280, 0, 10, 80);
  });

  // ----- Bisiklet -----
  gen(scene, 'wheel', 76, 76, (g) => {
    g.lineStyle(7, 0x4f4a5e, 1);
    g.strokeCircle(38, 38, 33);
    g.lineStyle(2, 0xb9b3c9, 1);
    for (let a = 0; a < Math.PI; a += Math.PI / 4) {
      g.lineBetween(38 + 30 * Math.cos(a), 38 + 30 * Math.sin(a), 38 - 30 * Math.cos(a), 38 - 30 * Math.sin(a));
    }
    g.fillStyle(C(P.pink), 1);
    g.fillCircle(38, 38, 6);
  });
  gen(scene, 'bikeFrame', 260, 140, (g) => {
    const col = C(P.bike);
    g.lineStyle(7, col, 1);
    // arka teker (40,100) ön teker (220,100)
    g.lineBetween(40, 100, 92, 100);
    g.lineBetween(40, 100, 80, 58);
    g.lineBetween(92, 100, 80, 58);
    g.lineBetween(92, 100, 150, 100);
    g.lineBetween(80, 58, 150, 62);
    g.lineBetween(150, 100, 140, 60);
    g.lineBetween(150, 100, 200, 60);
    g.lineBetween(140, 62, 200, 60);
    g.lineBetween(220, 100, 200, 46);
    g.lineStyle(5, 0x4f4a5e, 1);
    g.lineBetween(200, 46, 212, 40);
    g.fillStyle(0x4f4a5e, 1);
    g.fillRoundedRect(64, 48, 32, 8, 4);
    g.fillRoundedRect(126, 50, 32, 8, 4);
    g.fillStyle(0xd7b38f, 1);
    g.fillRoundedRect(196, 66, 36, 22, 6); // sepet
    heartShape(g, 214, 76, 5, C(P.heart));
    g.lineStyle(3, 0x4f4a5e, 1);
    g.strokeCircle(92, 100, 8);
  });
  gen(scene, 'road', 256, 160, (g) => {
    g.fillStyle(0xd9cfe0, 1);
    g.fillRect(0, 0, 256, 160);
    g.fillStyle(0xbfb2c9, 1);
    g.fillRect(0, 0, 256, 10);
    const r = rng('road');
    for (let row = 0; row < 6; row++) {
      const y = 16 + row * 24;
      const off = row % 2 ? 16 : 0;
      for (let x = -32 + off; x < 256; x += 32) {
        g.fillStyle(r.pick([0xcdbfd6, 0xc6b8d0, 0xd4c8dc]), 1);
        g.fillRoundedRect(x + 2, y, 28, 20, 7);
      }
    }
  });
  gen(scene, 'buildings', 600, 440, (g) => {
    const r = rng('bld');
    const cols = [0xfbe7d4, 0xf7dfe6, 0xeee4f6, 0xfff1d6];
    let x = 0, i = 0;
    while (x < 600) {
      const w = i === 3 ? 600 - x : r.between(130, 170);
      const h = r.between(300, 380);
      const top = 440 - h;
      g.fillStyle(cols[i % cols.length], 1);
      g.fillRect(x, top, w, h);
      g.fillStyle(0x9aa3c4, 1);
      g.fillPoints([{ x, y: top }, { x: x + w, y: top }, { x: x + w - 14, y: top - 34 }, { x: x + 14, y: top - 34 }], true);
      g.fillStyle(0xeef6ff, 1);
      g.fillRect(x + w / 2 - 8, top - 28, 16, 18);
      for (let wy = top + 22; wy < 330; wy += 62) {
        for (let wx = x + 18; wx < x + w - 30; wx += 40) {
          g.fillStyle(0xa8c6e8, 1);
          g.fillRect(wx, wy, 22, 36);
          g.fillStyle(0x6d6a85, 1);
          g.fillRect(wx - 4, wy + 36, 30, 4);
          g.lineStyle(2, 0x6d6a85, 1);
          for (let bx = wx - 3; bx <= wx + 25; bx += 5) g.lineBetween(bx, wy + 28, bx, wy + 36);
        }
      }
      // zemin kat: kafe tentesi
      if (i % 2 === 0) {
        const aw = w - 20;
        for (let s = 0; s < aw; s += 20) {
          g.fillStyle(s % 40 ? 0xffffff : C(P.pink), 1);
          g.fillRect(x + 10 + s, 352, 20, 26);
        }
        g.fillStyle(0xa8c6e8, 1);
        g.fillRect(x + 20, 382, w - 40, 58);
      } else {
        g.fillStyle(0x9b8bb4, 1);
        g.fillRoundedRect(x + w / 2 - 22, 370, 44, 70, { tl: 22, tr: 22, bl: 0, br: 0 });
      }
      x += w;
      i++;
    }
  });
  gen(scene, 'lamp', 240, 420, (g) => {
    g.fillStyle(0x4f4a5e, 1);
    g.fillRect(117, 60, 6, 360);
    g.fillRect(108, 404, 24, 16);
    g.fillRoundedRect(104, 34, 32, 30, 6);
    g.fillStyle(0xfff3b0, 1);
    g.fillRect(110, 40, 20, 20);
    g.fillStyle(0x4f4a5e, 1);
    g.fillTriangle(100, 36, 140, 36, 120, 20);
  });
  gen(scene, 'pigeon', 60, 48, (g) => {
    g.fillStyle(0xa3a6bd, 1);
    g.fillEllipse(28, 30, 40, 26);
    g.fillStyle(0x8f92ad, 1);
    g.fillEllipse(22, 28, 26, 14);
    g.fillStyle(0xb5b8cf, 1);
    g.fillCircle(46, 16, 10);
    g.fillStyle(0x9fd3c7, 1);
    g.fillRect(38, 22, 12, 5);
    g.fillStyle(0x2f2f3a, 1);
    g.fillCircle(49, 14, 2);
    g.fillStyle(0xf4a261, 1);
    g.fillTriangle(55, 15, 61, 18, 55, 20);
    g.lineStyle(3, 0xf4a261, 1);
    g.lineBetween(26, 42, 24, 48);
    g.lineBetween(34, 42, 36, 48);
  });
  gen(scene, 'bump', 76, 36, (g) => {
    const cols = [0xa99bb8, 0xb8aac6, 0x9d8fae];
    [[8, 18], [26, 10], [44, 14], [58, 20], [20, 22], [38, 24]].forEach(([x, y], i) => {
      g.fillStyle(cols[i % 3], 1);
      g.fillRoundedRect(x, y, 18, 14, 5);
    });
  });
  gen(scene, 'pot', 56, 62, (g) => {
    g.fillStyle(0x7fbf8e, 1);
    g.fillCircle(18, 18, 12);
    g.fillCircle(36, 14, 13);
    g.fillCircle(28, 24, 12);
    g.fillStyle(C(P.pink), 1);
    g.fillCircle(16, 14, 5);
    g.fillCircle(38, 10, 5);
    g.fillCircle(30, 22, 4);
    g.fillStyle(0xd9876a, 1);
    g.fillPoints([{ x: 8, y: 30 }, { x: 48, y: 30 }, { x: 42, y: 62 }, { x: 14, y: 62 }], true);
  });
  gen(scene, 'pyramid', 380, 230, (g) => {
    g.fillStyle(0xbfe3f5, 0.95);
    g.fillTriangle(10, 226, 370, 226, 190, 8);
    g.lineStyle(2, 0xffffff, 0.75);
    for (let i = 1; i < 8; i++) {
      const y = 8 + (218 * i) / 8;
      const hw = (180 * i) / 8;
      g.lineBetween(190 - hw, y, 190 + hw, y);
    }
    for (let i = 1; i < 8; i++) {
      g.lineBetween(190, 8, 10 + (360 * i) / 8, 226);
    }
    g.fillStyle(0xffffff, 0.3);
    g.fillTriangle(190, 8, 120, 160, 160, 160);
  });
  gen(scene, 'louvre', 540, 300, (g) => {
    g.fillStyle(0xf3e3cf, 1);
    g.fillRect(0, 70, 540, 230);
    g.fillStyle(0x9aa3c4, 1);
    g.fillRect(0, 50, 540, 22);
    g.fillPoints([{ x: 200, y: 50 }, { x: 340, y: 50 }, { x: 320, y: 0 }, { x: 220, y: 0 }], true);
    g.fillStyle(0xe6d2b8, 1);
    for (let x = 14; x < 540; x += 46) {
      g.fillRect(x, 90, 26, 60);
      g.fillRect(x, 180, 26, 70);
    }
    g.fillStyle(0xd8c2a6, 1);
    g.fillRect(0, 160, 540, 8);
    g.fillRect(0, 288, 540, 12);
  });
}

// Bir görseli, orijinal çizim boyutuna sığacak şekilde ölçekler (özel görseller için).
export function fit(img, key = img.texture.key) {
  const s = SIZES[key];
  if (!s) return img;
  const fr = img.scene.textures.getFrame(key);
  const k = Math.min(s[0] / fr.width, s[1] / fr.height);
  img.setScale(k * (img._baseScale || 1));
  return img;
}
