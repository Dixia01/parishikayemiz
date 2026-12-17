// ============================================================
//  OYUN AYARLARI — görseller, renkler, sesler, fotoğraflar
//  Bu dosyayı düzenleyerek oyunu kişiselleştirebilirsin.
//  Renkler "#rrggbb" biçiminde yazılır.
// ============================================================

export const CONFIG = {
  // ---------- Karakterler ----------
  // hairStyle: 'short' (kısa) veya 'long' (uzun)
  // outfit:    'shirt' (tişört + pantolon) veya 'dress' (elbise)
  // accessory: 'none' veya 'bow' (fiyonk)
  characters: {
    kaan: {
      name: 'Kaan',
      skin: '#f7d2b6',
      hair: '#3d2a22',
      hairStyle: 'short',
      outfit: 'shirt',
      shirt: '#8ab6e8',
      pants: '#56688f',
      shoes: '#3b3b4f',
      cheek: '#f5a0a8',
      accessory: 'none',
      accessoryColor: '#ff6f91',
    },
    naz: {
      name: 'Naz',
      skin: '#fadcc6',
      hair: '#5c3420',
      hairStyle: 'long',
      outfit: 'dress',
      shirt: '#f4a3c0',
      pants: '#f7d2b6',
      shoes: '#b0607e',
      cheek: '#f59aa8',
      accessory: 'bow',
      accessoryColor: '#ff6f91',
    },
  },

  // ---------- Genel renk paleti (pastel) ----------
  colors: {
    background: '#fde8ef',
    sky: '#bfe3ff',
    skyBottom: '#fde2f0',
    pink: '#ffb3c7',
    heart: '#ff6b8b',
    lavender: '#cdb4db',
    mint: '#bde0c8',
    peach: '#ffd6a5',
    cream: '#fff6e9',
    gold: '#ffcf6e',
    text: '#5a4a6b',
    button: '#ff8fab',
    buttonText: '#ffffff',
    planeBody: '#fdfbff',
    planeWing: '#a9cdf5',
    planeTail: '#ffb3c7',
    eiffel: '#b39a9e',
    bike: '#7cc8b5',
  },

  // ---------- Kendi görsellerin ----------
  // Çizilen herhangi bir görselin yerine kendi PNG/JPG dosyanı koyabilirsin.
  // Dosyayı assets/img/ klasörüne at, sonra buraya "anahtar: 'yol'" yaz.
  // Görsel, orijinal çizimin boyutuna sığacak şekilde otomatik ölçeklenir.
  // Kullanılabilir anahtarların listesi README.md dosyasında.
  // Örnek:
  //   kaan_idle: 'assets/img/kaan.png',
  //   plane: 'assets/img/ucak.png',
  images: {
  },

  // ---------- Polaroid fotoğrafları (Eyfel sahnesi + bitiş) ----------
  // null bırakırsan oyun, o anki ekranın fotoğrafını çeker.
  // Gerçek fotoğraflarınızı koymak için dosyayı assets/photos/ klasörüne at:
  //   photos: ['assets/photos/1.jpg', 'assets/photos/2.jpg', 'assets/photos/3.jpg'],
  photos: [null, null, null],
  photoCaptions: ['Paris ❤️', 'Biz 💕', 'Sonsuza dek ✨'],

  // ---------- Sesler ----------
  // Dosyaları assets/audio/ klasörüne koy ve yolunu yaz. null = dosya yok.
  // Dosya yoksa oyun hata vermez; efektler için küçük yedek sesler çalar.
  audio: {
    music: null, // örn. 'assets/audio/muzik.mp3'
    musicVolume: 0.35,
    sfx: {
      click: null,
      ring: null,
      shutter: null,
      step: null,
      collect: null,
      bump: null,
      jump: null,
      paper: null,
      win: null,
    },
  },

  // ---------- Oynanış ayarları ----------
  gameplay: {
    flightRings: 9,        // uçuştaki halka sayısı
    flightSpeed: 240,      // uçuş kaydırma hızı
    stairsTotal: 674,      // Eyfel 2. kata kadar basamak
    stepsPerPress: 9,      // her doğru basışta sayılan basamak
    photosToTake: 3,       // Eyfel önünde çekilecek kare sayısı
    bikeDistance: 15000,   // bisiklet parkuru uzunluğu (piksel) ~50 sn
    bikeKm: 2.4,           // ekranda gösterilen mesafe (km)
  },
};
