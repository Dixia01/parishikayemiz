// Açılışta: özel görselleri/sesleri yükler, çizimleri üretir, doğru sahneyi başlatır.
// Test için: index.html?scene=Cafe  (Title, Flight, Cafe, Eiffel, EiffelStairs, Summit, Bike, End)
import { CONFIG } from '../../assets/config.js';
import { generateArt } from '../art.js';
import { Sound } from '../sound.js';
import { resetProgress } from './BaseScene.js';

const START = {
  title: ['Title'],
  flight: ['Flight'],
  cafe: ['Cafe'],
  eiffel: ['Eiffel', { phase: 'photo' }],
  eiffelstairs: ['Eiffel', { phase: 'stairs' }],
  stairs: ['Eiffel', { phase: 'stairs' }],
  summit: ['Eiffel', { phase: 'summit' }],
  bike: ['Bike'],
  end: ['End'],
};

export default class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    this.load.on('loaderror', (file) => console.warn('Dosya yüklenemedi (atlandı):', file.src));
    for (const [key, path] of Object.entries(CONFIG.images || {})) {
      if (path) this.load.image(key, path);
    }
    (CONFIG.photos || []).forEach((p, i) => p && this.load.image(`photo_custom_${i}`, p));
    const a = CONFIG.audio || {};
    if (a.music) this.load.audio('music', a.music);
    for (const [key, path] of Object.entries(a.sfx || {})) {
      if (path) this.load.audio(`sfx_${key}`, path);
    }
  }

  create() {
    generateArt(this);
    Sound.init(this.game);
    resetProgress(this.registry);
    this.scene.launch('Hud');

    const want = (new URLSearchParams(location.search).get('scene') || 'title').toLowerCase();
    const [key, data] = START[want] || START.title;
    this.scene.start(key, data);
  }
}
