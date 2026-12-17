# Bizim Paris Hikâyemiz ❤️

Telefonda tarayıcıdan oynanan kısa, romantik bir Phaser 3 oyunu. Build adımı, sunucu ya da backend gerekmez.

## Klasör yapısı

```
paris/
├─ index.html            ← giriş sayfası
├─ js/
│  ├─ main.js            ← oyun ayarı + sahne listesi
│  ├─ art.js             ← tüm çizimler (Phaser Graphics)
│  ├─ sound.js           ← müzik/efekt (dosya yoksa yedek sesler)
│  ├─ lib/phaser.min.js  ← Phaser 3.90 (yerel kopya)
│  └─ scenes/            ← her sahne ayrı dosya
│     ├─ BaseScene.js    ← ortak yardımcılar (geçiş, buton, açıklama kutusu…)
│     ├─ Boot.js, Hud.js (ses butonu)
│     ├─ Title.js, Flight.js, Cafe.js, Eiffel.js, Bike.js, End.js
└─ assets/
   ├─ config.js          ← renkler, karakterler, kendi görsellerin, fotoğraflar, sesler
   ├─ texts.js           ← mektup ve tüm yazılar
   ├─ img/               ← kendi görsellerin
   ├─ photos/            ← gerçek fotoğraflarınız
   └─ audio/             ← müzik ve efekt dosyaları
```

## 1. Bilgisayarda çalıştırma

ES modülleri kullanıldığı için `index.html`'e çift tıklamak **çalışmaz**. Küçük bir yerel sunucu gerekir.
Python yüklüyse klasörde şunu çalıştır:

```powershell
cd $HOME\Desktop\paris
python -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini aç. Telefon görünümü için Chrome'da F12 → telefon simgesi.

**Belirli bir sahneden başlamak için** adrese ekle:

| Adres | Sahne |
|---|---|
| `?scene=Flight` | Uçuş |
| `?scene=Cafe` | Kafe + mektup |
| `?scene=Eiffel` | Eyfel fotoğraf |
| `?scene=EiffelStairs` | Merdiven |
| `?scene=Summit` | Zirve manzarası |
| `?scene=Bike` | Bisiklet |
| `?scene=End` | Bitiş |

Örnek: `http://localhost:8000/?scene=Cafe`

## 2. Telefonda aynı Wi-Fi üzerinden test

1. Sunucuyu tüm ağa açık başlat:
   ```powershell
   python -m http.server 8000 --bind 0.0.0.0
   ```
2. Bilgisayarın IP adresini bul: `ipconfig` → "IPv4 Address" (ör. `192.168.1.34`).
3. Telefon aynı Wi-Fi'deyken tarayıcıda `http://192.168.1.34:8000` aç.
4. Windows güvenlik duvarı sorarsa **Özel ağlar** için izin ver.

## 3. GitHub Pages'e yayınlama

1. github.com'da giriş yap → sağ üstte **+** → **New repository**.
2. Ad ver (ör. `paris-hikayemiz`), **Public** seç (ücretsiz Pages için gerekli), **Create repository**.
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla.
4. `paris` klasörünün **içindeki her şeyi** (`index.html`, `js`, `assets`, `.nojekyll`, `README.md`) sürükleyip bırak → **Commit changes**.
   (Git kullanıyorsan: `git init`, `git add .`, `git commit -m "ilk sürüm"`, `git branch -M main`, `git remote add origin https://github.com/KULLANICI/paris-hikayemiz.git`, `git push -u origin main`.)
5. Depoda **Settings** → soldan **Pages**.
6. **Source: Deploy from a branch**, **Branch: main**, klasör **/(root)** → **Save**.
7. 1–2 dakika sonra aynı sayfanın üstünde link çıkar:
   `https://KULLANICI.github.io/paris-hikayemiz/` — bu linki Naz'a gönder.

> Not: Public depoda mektup metni ve fotoğraflar herkese açık olur. Link bilinmedikçe kimse bulmaz ama gizli değildir.

Güncelleme: dosyaları değiştirip tekrar yükle; site birkaç dakika içinde yenilenir (telefonda sayfayı yenile).

## 4. Neyi nereden değiştiririm?

### Mektup ve tüm yazılar → `assets/texts.js`
- `letter`: mektup metni. Satır sonu için `\n` kullan.
- `cafeDialogue`: kafedeki konuşma balonları.
- `intros`: her sahnenin başındaki açıklamalar.
- `endTitle`, `summit`, `flightWelcome` vb.

### Karakterler ve renkler → `assets/config.js`
- `characters.kaan` / `characters.naz`: ten, saç rengi, saç stili (`short`/`long`), kıyafet (`shirt`/`dress`), fiyonk.
- `colors`: genel pastel palet (butonlar, uçak, Eyfel, bisiklet…).

### Polaroid fotoğrafları → `assets/config.js` → `photos`
Gerçek fotoğraflarınızı `assets/photos/` içine koy, sonra:
```js
photos: ['assets/photos/1.jpg', 'assets/photos/2.jpg', 'assets/photos/3.jpg'],
photoCaptions: ['Paris ❤️', 'Biz 💕', 'Sonsuza dek ✨'],
```
`null` bırakılan kareler için oyun, o anki ekranın fotoğrafını çeker. Fotoğraflar bitiş ekranında da görünür.

### Kendi görsellerin → `assets/config.js` → `images`
Dosyayı `assets/img/` içine koy ve anahtarını yaz. Görsel, orijinal çizimin kutusuna otomatik sığdırılır (şeffaf PNG önerilir).
```js
images: {
  kaan_idle: 'assets/img/kaan.png',
  plane: 'assets/img/ucak.png',
},
```

Kullanılabilir anahtarlar:

| Anahtar | Ne | Boyut (px) |
|---|---|---|
| `kaan_idle`, `kaan_wave`, `kaan_heart`, `kaan_peace`, `kaan_sit`, `kaan_walk1`, `kaan_walk2`, `kaan_back`, `kaan_ride` | Kaan'ın pozları (ayakta, el sallama, kalp, zafer, oturma, yürüme 1-2, arkadan, bisiklette) | 140×200 |
| `naz_…` (aynı pozlar) | Naz'ın pozları | 140×200 |
| `plane` | Uçak | 240×120 |
| `ringBack`, `ringFront` | Halkanın arka/ön yarısı | 64×160 |
| `heart`, `croissant`, `sparkle`, `cloud` | Kalp, kruvasan, parıltı, bulut | 64×60, 84×56, 24×24, 170×80 |
| `eiffel`, `eiffelSil` | Eyfel (renkli / silüet) | 260×520 |
| `cup`, `steam`, `note`, `chair` | Kafe: fincan, buhar, not, sandalye | 84×66, 30×60, 64×46, 110×190 |
| `envBack`, `envFront`, `envFlap` | Zarf arka, ön cep, kapak | 420×280, 420×280, 420×160 |
| `bikeFrame`, `wheel` | Tandem bisiklet gövdesi, teker | 260×140, 76×76 |
| `pigeon`, `bump`, `pot` | Güvercin, taş yığını, saksı | 60×48, 76×36, 56×62 |
| `pyramid`, `louvre` | Cam piramit, Louvre binası | 380×230, 540×300 |
| `hills`, `skylineFar`, `skylineMid`, `skylineRoof`, `buildings`, `lamp`, `road`, `lattice`, `stairs` | Tekrarlanan arka planlar (kenarları birbirine uymalı) | 512×140, 540×220, …, 600×440, 240×420, 256×160, 120×240, 300×80 |

### Ses → `assets/config.js` → `audio`
Dosyaları `assets/audio/` içine koy:
```js
music: 'assets/audio/muzik.mp3',
sfx: { ring: 'assets/audio/halka.mp3', shutter: 'assets/audio/deklansor.mp3', ... },
```
Dosya yoksa oyun hata vermez; efektler için küçük yedek sesler çalar. Müzik ilk dokunuşta başlar (mobil tarayıcı kuralı). Sağ üstteki 🔊 butonu sesi açar/kapatır ve tercihi hatırlar.

### Oynanış ayarları → `assets/config.js` → `gameplay`
Halka sayısı, uçuş hızı, basamak sayısı, basış başına basamak, bisiklet parkuru uzunluğu vb.

## Yeni sahne eklemek
1. `js/scenes/` içine `YeniSahne.js` yaz; `BaseScene`'den türet, `create()` başında `this.setup()` çağır.
2. `js/main.js` içindeki `SCENES` listesine ekle.
3. Önceki sahnenin sonunda `this.goTo('YeniSahne')` çağır.
4. Test için `js/scenes/Boot.js` içindeki `START` listesine bir satır ekle (`?scene=yenisahne`).
