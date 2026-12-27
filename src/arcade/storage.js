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
};

export const GAME_CATALOG = [
  {
    id: GAME_IDS.BANANA,
    name: 'Tangkap Pisang',
    subtitle: 'Tangkap pisang matang & hindari kelapa jatuh!',
    tag: 'Refleks Cepat',
    accent: 'honey',
    rules: [
      'Geser Softron dengan jari, mouse, atau tombol panah kiri/kanan.',
      'Tangkap pisang & buah tropis untuk rangkai kombo tinggi.',
      'Hindari kelapa keras & buah berduri — kamu punya 3 hati & 60 detik!',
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
      'Buka dua kartu yang sama — pasangan beruntun memberi bonus kombo!',
      'Klik, ketuk, atau pakai tombol panah + Spasi sebelum waktu habis.',
    ],
  },
];

function createEmptyRecords() {
  return {
    [GAME_IDS.BANANA]: { bestScore: 0, plays: 0, bestStars: 0 },
    [GAME_IDS.JUNGLE]: { bestScore: 0, plays: 0, bestStars: 0 },
    [GAME_IDS.MEMORY]: { bestScore: 0, plays: 0, bestStars: 0 },
  };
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
    // 500+ poin mendekati hadiah penuh
    coinRatio = Math.min(1, 0.14 + score / 520);
    xpRatio = Math.min(1, 0.18 + score / 480);
  } else if (gameId === GAME_IDS.JUNGLE) {
    // 650+ poin mendekati hadiah penuh
    coinRatio = Math.min(1, 0.14 + score / 680);
    xpRatio = Math.min(1, 0.18 + score / 620);
  } else if (gameId === GAME_IDS.MEMORY) {
    // 900+ poin mendekati hadiah penuh
    coinRatio = Math.min(1, 0.16 + score / 950);
    xpRatio = Math.min(1, 0.2 + score / 880);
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
