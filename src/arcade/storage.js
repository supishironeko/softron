/**
 * Penyimpanan rekor lokal & perhitungan hadiah untuk Arcade Softron.
 * Aman bila localStorage tidak tersedia atau diblokir.
 */

export const STORAGE_KEY = 'softron_arcade_records_v1';

export const MAX_COINS_PER_ROUND = 30;
export const MAX_XP_PER_ROUND = 15;

export const GAME_IDS = {
  BANANA: 'tangkap-pisang',
  JUNGLE: 'lompat-rimba',
  MEMORY: 'memori-buah',
  VINE: 'ayun-liana',
  TOSS: 'lempar-pisang',
  BONGO: 'irama-bongo',
};

export const GAME_CATALOG = [
  {
    id: GAME_IDS.VINE,
    name: 'Ayun Liana',
    subtitle: 'Berayun dari liana ke liana dan kumpulkan pisang hutan!',
    tag: 'Fisika Bandul',
    accent: 'leaf',
    rules: [
      'Tahan layar, klik, atau tahan Spasi untuk memegang liana terdekat.',
      'Lepas di ujung ayunan ke depan supaya Softron meluncur jauh dengan momentum.',
      'Kumpulkan pisang di udara dan jaga 3 hati selama 60 detik!',
    ],
  },
  {
    id: GAME_IDS.TOSS,
    name: 'Lempar Pisang',
    subtitle: 'Tarik seperti ketapel, baca angin, dan masukkan ke keranjang!',
    tag: 'Bidik & Pantul',
    accent: 'honey',
    rules: [
      'Tarik ke belakang di layar untuk mengatur arah dan tenaga lemparan.',
      'Perhatikan garis titik lintasan dan arah angin yang terus berubah.',
      'Pantulkan ke ranting kayu untuk bonus poin, kumpulkan skor selama 60 detik!',
    ],
  },
  {
    id: GAME_IDS.BONGO,
    name: 'Irama Bongo',
    subtitle: 'Pukul tiga gendang mengikuti irama musik pulau bersama Softron!',
    tag: 'Ritme Musik',
    accent: 'coral',
    rules: [
      'Ketuk 3 gendang (atau tekan ◀ ▼ ▶ / A S D) tepat saat not menyentuh cincin.',
      'Ketukan Pas dan Bagus membangun kombo tinggi dan membuat Softron menari.',
      'Tetap lancar dimainkan walau suara dibisukan!',
    ],
  },
  {
    id: GAME_IDS.BANANA,
    name: 'Tangkap Pisang',
    subtitle: 'Tangkap pisang matang & hindari kelapa jatuh!',
    tag: 'Refleks Cepat',
    accent: 'honey',
    rules: [
      'Geser Softron dengan jari, mouse, atau tombol panah kiri/kanan.',
      'Tangkap pisang & buah tropis untuk rangkai kombo tinggi.',
      'Hindari kelapa keras & buah berduri, kamu punya 3 hati & 60 detik!',
    ],
  },
  {
    id: GAME_IDS.JUNGLE,
    name: 'Lompat Rimba',
    subtitle: 'Lari menyusuri pulau tropis & lompati rintangan!',
    tag: 'Aksi Lari',
    accent: 'teal',
    rules: [
      'Ketuk layar, klik, atau tekan Spasi / Panah Atas untuk melompat.',
      'Tekan sekali lagi di udara untuk lompat ganda, Panah Bawah untuk turun cepat.',
      'Kumpulkan pisang & hindari kayu, karang, kepiting, serta burung hutan!',
    ],
  },
  {
    id: GAME_IDS.MEMORY,
    name: 'Memori Buah',
    subtitle: 'Cocokkan pasangan kartu buah pulau dengan cepat!',
    tag: 'Asah Ingatan',
    accent: 'coral',
    rules: [
      'Ingat posisi buah saat intip singkat di awal ronde.',
      'Buka dua kartu yang sama, pasangan beruntun memberi bonus kombo!',
      'Klik, ketuk, atau pakai tombol panah + Spasi sebelum waktu habis.',
    ],
  },
];

function createEmptyRecords() {
  const rec = {};
  for (const id of Object.values(GAME_IDS)) {
    rec[id] = { bestScore: 0, plays: 0, bestStars: 0 };
  }
  return rec;
}

export function loadRecords() {
  const fallback = createEmptyRecords();
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;

    for (const id of Object.values(GAME_IDS)) {
      const entry = parsed[id];
      if (entry && typeof entry === 'object') {
        fallback[id] = {
          bestScore: Number.isFinite(entry.bestScore) && entry.bestScore > 0 ? Math.floor(entry.bestScore) : 0,
          plays: Number.isFinite(entry.plays) && entry.plays > 0 ? Math.floor(entry.plays) : 0,
          bestStars: Number.isFinite(entry.bestStars) && entry.bestStars > 0 ? Math.min(3, Math.floor(entry.bestStars)) : 0,
        };
      }
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function saveRoundRecord(gameId, score, stars = 0) {
  const safeScore = Math.max(0, Math.floor(Number(score) || 0));
  const safeStars = Math.max(0, Math.min(3, Math.floor(Number(stars) || 0)));
  const records = loadRecords();
  const prev = records[gameId] || { bestScore: 0, plays: 0, bestStars: 0 };
  const isNewRecord = safeScore > 0 && safeScore > prev.bestScore;

  records[gameId] = {
    bestScore: Math.max(prev.bestScore, safeScore),
    plays: prev.plays + 1,
    bestStars: Math.max(prev.bestStars, safeStars),
  };

  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }
  } catch {
    // Abaikan kegagalan kuota/izin penyimpanan lokal.
  }

  return {
    records,
    record: records[gameId],
    isNewRecord,
  };
}

/**
 * Menghitung hadiah koin & XP yang adil dan selalu mematuhi batas keras:
 * maksimal 30 koin dan maksimal 15 XP per ronde.
 */
export function computeRoundReward(gameId, rawScore, stars = 0) {
  const score = Math.max(0, Math.floor(Number(rawScore) || 0));
  if (score <= 0) {
    return { coins: 0, xp: 0, score: 0 };
  }

  let coinRatio = 0;
  let xpRatio = 0;

  if (gameId === GAME_IDS.BANANA) {
    coinRatio = Math.min(1, 0.14 + score / 520);
    xpRatio = Math.min(1, 0.18 + score / 480);
  } else if (gameId === GAME_IDS.JUNGLE) {
    coinRatio = Math.min(1, 0.14 + score / 680);
    xpRatio = Math.min(1, 0.18 + score / 620);
  } else if (gameId === GAME_IDS.MEMORY) {
    coinRatio = Math.min(1, 0.16 + score / 950);
    xpRatio = Math.min(1, 0.2 + score / 880);
  } else if (gameId === GAME_IDS.VINE) {
    coinRatio = Math.min(1, 0.15 + score / 540);
    xpRatio = Math.min(1, 0.18 + score / 500);
  } else if (gameId === GAME_IDS.TOSS) {
    coinRatio = Math.min(1, 0.15 + score / 500);
    xpRatio = Math.min(1, 0.18 + score / 460);
  } else if (gameId === GAME_IDS.BONGO) {
    coinRatio = Math.min(1, 0.15 + score / 5200);
    xpRatio = Math.min(1, 0.18 + score / 4800);
  } else {
    coinRatio = Math.min(1, 0.15 + score / 600);
    xpRatio = Math.min(1, 0.2 + score / 550);
  }

  const starBoost = stars >= 3 ? 0.12 : stars === 2 ? 0.05 : 0;
  const coins = clampInt(Math.round((coinRatio + starBoost) * MAX_COINS_PER_ROUND), 1, MAX_COINS_PER_ROUND);
  const xp = clampInt(Math.round((xpRatio + starBoost) * MAX_XP_PER_ROUND), 1, MAX_XP_PER_ROUND);

  return { coins, xp, score };
}

export function clampInt(value, min, max) {
  const n = Math.floor(Number(value) || 0);
  return Math.max(min, Math.min(max, n));
}
