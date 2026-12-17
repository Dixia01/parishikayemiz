// Ses yöneticisi: müzik ve efektler.
// assets/config.js içinde dosya verilmemişse hata vermez; efektler için
// Web Audio ile küçük yedek sesler üretir.
import { CONFIG } from '../assets/config.js';

const TONES = {
  click: [[660, 0.06, 'sine']],
  ring: [[784, 0.08, 'triangle'], [988, 0.08, 'triangle'], [1319, 0.14, 'triangle']],
  shutter: [[1800, 0.03, 'square'], [900, 0.05, 'square']],
  step: [[220, 0.06, 'sine']],
  collect: [[1047, 0.07, 'sine'], [1568, 0.12, 'sine']],
  bump: [[140, 0.15, 'sawtooth']],
  jump: [[440, 0.05, 'sine'], [660, 0.08, 'sine']],
  paper: [[520, 0.05, 'triangle'], [620, 0.06, 'triangle']],
  win: [[523, 0.12, 'triangle'], [659, 0.12, 'triangle'], [784, 0.12, 'triangle'], [1047, 0.3, 'triangle']],
};

export const Sound = {
  game: null,
  music: null,
  muted: false,

  init(game) {
    this.game = game;
    try {
      this.muted = localStorage.getItem('paris_muted') === '1';
    } catch (e) {
      this.muted = false;
    }
    game.sound.mute = this.muted;
  },

  // Mobil tarayıcılarda ses ancak bir dokunuştan sonra açılabilir.
  unlock() {
    const ctx = this.game && this.game.sound && this.game.sound.context;
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (this.game.sound.locked) this.game.sound.unlock();
  },

  playMusic(scene) {
    if (this.music || !scene.cache.audio.exists('music')) return;
    try {
      this.music = scene.sound.add('music', { loop: true, volume: CONFIG.audio.musicVolume });
      this.music.play();
    } catch (e) {
      console.warn('Müzik çalınamadı', e);
    }
  },

  sfx(scene, key) {
    if (this.muted) return;
    try {
      if (scene.cache.audio.exists('sfx_' + key)) {
        scene.sound.play('sfx_' + key, { volume: 0.7 });
        return;
      }
    } catch (e) {
      /* dosya bozuksa yedek sese geç */
    }
    this.beep(key);
  },

  beep(key) {
    const ctx = this.game && this.game.sound && this.game.sound.context;
    const seq = TONES[key];
    if (!ctx || !seq || ctx.state !== 'running') return;
    let t = ctx.currentTime;
    for (const [freq, dur, type] of seq) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
      t += dur * 0.8;
    }
  },

  toggle() {
    this.muted = !this.muted;
    this.game.sound.mute = this.muted;
    try {
      localStorage.setItem('paris_muted', this.muted ? '1' : '0');
    } catch (e) {
      /* gizli sekme vb. */
    }
    return this.muted;
  },
};
