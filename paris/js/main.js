// Oyunun giriş noktası. Yeni bir sahne eklemek için:
//   1) js/scenes/ altına yeni dosya yaz (BaseScene'den türet),
//   2) aşağıdaki SCENES listesine ekle,
//   3) bir önceki sahnenin sonunda this.goTo('YeniSahne') çağır.
import Boot from './scenes/Boot.js';
import Hud from './scenes/Hud.js';
import Title from './scenes/Title.js';
import Flight from './scenes/Flight.js';
import Cafe from './scenes/Cafe.js';
import Eiffel from './scenes/Eiffel.js';
import Bike from './scenes/Bike.js';
import End from './scenes/End.js';
import { ZOOM, W, H } from './scenes/BaseScene.js';

const SCENES = [Boot, Title, Flight, Cafe, Eiffel, Bike, End, Hud];

async function waitForFonts() {
  if (!document.fonts) return;
  const loads = [
    document.fonts.load('600 32px "Fredoka"'),
    document.fonts.load('400 32px "Fredoka"'),
    document.fonts.load('500 32px "Caveat"'),
  ];
  // İnternet yoksa en fazla 2.5 sn bekle, sonra yedek fontla devam et.
  await Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 2500))]).catch(() => {});
}

waitForFonts().then(() => {
  document.getElementById('loading')?.remove();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: W * ZOOM,
    height: H * ZOOM,
    backgroundColor: '#fde8ef',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 3 },
    render: { antialias: true },
    scene: SCENES,
  });
  if (new URLSearchParams(location.search).has('debug')) window.game = game;
});
