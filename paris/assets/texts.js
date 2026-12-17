// ============================================================
//  OYUNDAKİ TÜM METİNLER
//  Mektubu ve diğer yazıları buradan değiştirebilirsin.
// ============================================================

export const TEXTS = {
  title: 'Bizim Paris\nHikâyemiz ❤️',
  titleSub: 'Naz’a, sevgiyle 💌',
  start: 'Başla',
  continue: 'Devam et',
  replay: 'Baştan oyna',
  tapToSkip: 'geçmek için dokun',

  // Her sahnenin başında çıkan kısa açıklamalar
  intros: {
    Flight: "Paris'e uçuyoruz! ✈️\nParmağını yukarı-aşağı kaydır,\nhalkalardan geçerek uçağı indir.",
    Cafe: 'Paris’te ilk kahvemiz ☕\nNaz’ın fincanında bir sürpriz var…',
    EiffelPhoto: 'Eyfel’in önündeyiz! 📸\n“Çek” butonuna bas, anı ölümsüzleştir.',
    EiffelStairs: 'Şimdi tırmanış zamanı! 👣\nSOL ve SAĞ’a sırayla bas.\nNe kadar hızlı, o kadar yukarı!',
    Bike: 'Bisikletle Louvre’a! 🚲\nSağa basılı tut: hızlan\nSola basılı tut: yavaşla\nKısa dokun: zıpla',
  },

  // Uçuş
  flightHint: 'Parmağını yukarı-aşağı kaydır ☝️',
  flightScore: (n, total) => `Halka: ${n} / ${total}`,
  flightWelcome: "Paris'e hoş geldiniz! 🇫🇷",
  departure: 'ADANA',

  // Kafe
  cafeDialogue: [
    { who: 'naz', text: 'Buradaki kruvasanlar efsane 🥐' },
    { who: 'kaan', text: 'Seninle her şey efsane 😊' },
  ],
  cafeTapCup: 'Naz’ın fincanına dokun ☕',
  cafeTapNote: 'Nota dokun 💌',
  cafeSwipe: 'Açmak için yukarı kaydır ⬆️',

  // Mektup (el yazısı fontuyla, yavaş yavaş yazılır)
  letter:
    'Naz’ım,\n' +
    'Burada seninle oturup kahve içtiğimiz o anı hiç unutmadım.\n' +
    'Bir gün yine Paris’e geleceğiz, söz.\n' +
    'Ama gidene kadar hafızamız tazelensin diye bu küçük oyunu senin için yaptım.\n' +
    'Hadi, kaldığımız yerden devam edelim...\n' +
    '— Kaan ❤️',

  // Eyfel
  shoot: 'Çek 📸',
  shotsLeft: (n) => `Kalan kare: ${n}`,
  toStairs: 'Merdivenlere! 👣',
  left: 'SOL',
  right: 'SAĞ',
  stepCounter: (n, total) => `Basamak: ${n} / ${total}`,
  summit: 'Bu manzarayı seninle izlemek… 🌅',

  // Bisiklet
  bikeRemaining: (km) => `Louvre'a kalan mesafe: ${km} km`,
  bikeArrived: 'Louvre’a vardık! 🎉',

  // Bitiş
  endTitle: 'Hikâyemiz devam ediyor… 💕',
  endStats: (hearts, croissants, rings, ringsTotal) =>
    `❤️ Kalp: ${hearts}     🥐 Kruvasan: ${croissants}\n✈️ Halka: ${rings} / ${ringsTotal}`,
};
