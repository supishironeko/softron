import { drawSoftronCanvas } from '../art.js';

/**
 * Mini-game: Irama Bongo (id: 'irama-bongo')
 * Joyful tropical rhythm game with 3 carved wooden bongo drums,
 * Web Audio synchronized marimba/bass/shaker backing track,
 * seamless muted fallback clock, and dancing/drumming Softron rig.
 */

export const JUDGEMENT_WINDOWS = {
  pas: 0.065,
  bagus: 0.135,
  miss: 0.155,
};

const EARLY_IGNORE_LIMIT = -0.22;
const NOTE_TRAVEL_TIME = 1.55;
const SCHEDULE_AHEAD = 0.16;
const MAX_PARTICLES = 50;
const FEVER_COMBO = 8;

const LANE_THEMES = [
  {
    name: 'Kiri',
    keyHint: '◀ A',
    fill: '#FF6F59',
    light: '#FFB8A8',
    dark: '#B53321',
    glow: 'rgba(255, 111, 89, 0.35)',
    wood: '#9A5634',
  },
  {
    name: 'Tengah',
    keyHint: '▼ S',
    fill: '#F7BA2A',
    light: '#FFE999',
    dark: '#B06E06',
    glow: 'rgba(247, 186, 42, 0.38)',
    wood: '#A9623B',
  },
  {
    name: 'Kanan',
    keyHint: '▶ D',
    fill: '#16B5A3',
    light: '#98F5E9',
    dark: '#0A7065',
    glow: 'rgba(22, 181, 163, 0.35)',
    wood: '#8F4E2E',
  },
];

// Tropical C-major / A-minor note frequency table (Hz)
const FREQ = {
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
};

// Chord voicings for tropical marimba + bass backing
const CHORDS = {
  C: { bass: FREQ.C3, fifth: FREQ.G3, triad: [FREQ.C5, FREQ.E5, FREQ.G5] },
  F: { bass: FREQ.F3, fifth: FREQ.C4, triad: [FREQ.F4, FREQ.A4, FREQ.C5] },
  G: { bass: FREQ.G3, fifth: FREQ.D4, triad: [FREQ.G4, FREQ.B4, FREQ.D5] },
  Am: { bass: FREQ.A3, fifth: FREQ.E4, triad: [FREQ.A4, FREQ.C5, FREQ.E5] },
};

/**
 * Pure timing judgement function.
 * deltaSeconds = actualTapTime - noteTime
 * Returns null if tapped too early (< -0.22s), 'pas' within +-65ms,
 * 'bagus' within +-135ms, or 'lewat' otherwise.
 */
export function judgeNoteTiming(deltaSeconds) {
  if (!Number.isFinite(deltaSeconds)) return null;
  if (deltaSeconds < EARLY_IGNORE_LIMIT) return null;
  const abs = Math.abs(deltaSeconds);
  if (abs <= JUDGEMENT_WINDOWS.pas) return 'pas';
  if (abs <= JUDGEMENT_WINDOWS.bagus) return 'bagus';
  return 'lewat';
}

/**
 * Pure score calculation per hit.
 * Base points: pas = 100, bagus = 60, lewat = 0.
 * Combo multiplier: 1 + min(2, floor(combo / 10) * 0.5), rounded to integer.
 */
export function computeHitPoints(judgement, combo = 0) {
  const base = judgement === 'pas' ? 100 : judgement === 'bagus' ? 60 : 0;
  if (base === 0) return 0;
  const safeCombo = Math.max(0, Math.floor(Number(combo) || 0));
  const multiplier = 1 + Math.min(2, Math.floor(safeCombo / 10) * 0.5);
  return Math.round(base * multiplier);
}

/**
 * Builds the deterministic 56-second tropical bongo song chart (120 BPM, 28 bars).
 * Includes intro count-in, groove intro, bouncy verse, lively chorus,
 * sunset breakdown with build-up, celebratory finale, and outro cadence.
 */
export function buildSongChart() {
  const bpm = 120;
  const beatDur = 60 / bpm; // 0.5s per beat
  const totalBars = 28;
  const duration = totalBars * 4 * beatDur; // 56.0s

  const notes = [];
  const backing = [];
  let nextId = 0;

  function roundTime(t) {
    return Math.round(t * 10000) / 10000;
  }

  function addNote(bar, beatOffset, lane, accent = false) {
    const time = roundTime((bar * 4 + beatOffset) * beatDur);
    notes.push({
      id: nextId++,
      time,
      lane,
      accent: Boolean(accent),
    });
  }

  function addBacking(bar, beatOffset, freq, noteDur, type = 'triangle', gain = 0.05) {
    const time = roundTime((bar * 4 + beatOffset) * beatDur);
    if (time < 0 || time >= duration) return;
    backing.push({
      time,
      freq,
      duration: noteDur,
      type,
      gain,
    });
  }

  function addShaker(bar, beatOffset, accented = false) {
    addBacking(
      bar,
      beatOffset,
      accented ? 1560 : 1240,
      0.04,
      'triangle',
      accented ? 0.022 : 0.015
    );
  }

  // Bar 0: Warm marimba count-in (0.0s - 2.0s), no player notes yet
  const introPickup = [FREQ.C5, FREQ.E5, FREQ.G5, FREQ.C6];
  for (let b = 0; b < 4; b++) {
    addBacking(0, b, introPickup[b], 0.17, 'triangle', 0.052);
    addBacking(0, b, FREQ.C3, 0.14, 'sine', 0.04);
    addShaker(0, b + 0.5, b === 3);
  }

  // Bars 1-4: Intro Groove (C - G - Am - F), welcoming quarter-note patterns
  const introChords = ['C', 'G', 'Am', 'F'];
  const introPatterns = [
    [[0, 0, true], [1, 1, false], [2, 2, false]],
    [[2, 0, true], [1, 1, false], [0, 2, false]],
    [[0, 0, true], [2, 1.5, false], [1, 3, false]],
    [[1, 0, true], [2, 1.5, false], [0, 3, true]],
  ];

  for (let i = 0; i < 4; i++) {
    const bar = 1 + i;
    const ch = CHORDS[introChords[i]];
    // Calypso bass & gentle marimba chords
    addBacking(bar, 0, ch.bass, 0.3, 'sine', 0.062);
    addBacking(bar, 2.5, ch.fifth, 0.24, 'sine', 0.05);
    addBacking(bar, 0, ch.triad[0], 0.18, 'triangle', 0.045);
    addBacking(bar, 1.5, ch.triad[1], 0.16, 'triangle', 0.042);
    addBacking(bar, 3, ch.triad[2], 0.2, 'triangle', 0.045);
    addShaker(bar, 0.5, false);
    addShaker(bar, 2.0, true);
    addShaker(bar, 3.5, false);

    for (const [lane, offset, accent] of introPatterns[i]) {
      addNote(bar, offset, lane, accent);
    }
  }

  // Bars 5-10: Verse - Bait Tropis (C - G - Am - F - C - G)
  const verseChords = ['C', 'G', 'Am', 'F', 'C', 'G'];
  const verseMelodies = [
    [[0, FREQ.E5], [1, FREQ.G5], [1.5, FREQ.A5], [2.5, FREQ.G5], [3, FREQ.E5]],
    [[0, FREQ.D5], [1, FREQ.G5], [2, FREQ.B4], [3, FREQ.D5]],
    [[0, FREQ.C5], [1, FREQ.E5], [1.5, FREQ.G5], [2.5, FREQ.E5], [3, FREQ.C5]],
    [[0, FREQ.A4], [1, FREQ.C5], [2, FREQ.F5], [3, FREQ.E5]],
    [[0, FREQ.E5], [1, FREQ.G5], [2, FREQ.C6], [2.5, FREQ.A5], [3, FREQ.G5]],
    [[0, FREQ.G5], [1, FREQ.D5], [2, FREQ.E5], [3, FREQ.G5]],
  ];
  const verseNotes = [
    [[0, 0, true], [1, 1, false], [2, 2.5, false], [1, 3, false]],
    [[0, 0, true], [2, 1, false], [1, 2, false], [2, 3, false]],
    [[1, 0, true], [2, 1.5, false], [1, 2.5, false], [0, 3, false]],
    [[0, 0, true], [1, 1, false], [2, 2, true], [1, 3, false]],
    [[0, 0, true], [1, 1, false], [2, 2, true], [0, 3, false]],
    [[2, 0, false], [1, 1.5, false], [0, 2.5, false], [2, 3.5, true]],
  ];

  for (let i = 0; i < 6; i++) {
    const bar = 5 + i;
    const ch = CHORDS[verseChords[i]];
    addBacking(bar, 0, ch.bass, 0.28, 'sine', 0.064);
    addBacking(bar, 1.5, ch.fifth, 0.22, 'sine', 0.052);
    addBacking(bar, 2.5, ch.bass, 0.24, 'sine', 0.056);

    for (const [offset, freq] of verseMelodies[i]) {
      addBacking(bar, offset, freq, 0.16, 'triangle', 0.052);
    }
    for (let s = 0; s < 4; s++) {
      addShaker(bar, s + 0.5, s === 1 || s === 3);
    }
    for (const [lane, offset, accent] of verseNotes[i]) {
      addNote(bar, offset, lane, accent);
    }
  }

  // Bars 11-16: Chorus - Reff Ceria! (C - F - G - C - F - G)
  const chorusChords = ['C', 'F', 'G', 'C', 'F', 'G'];
  const chorusMelodies = [
    [[0, FREQ.C6], [0.5, FREQ.A5], [1.5, FREQ.G5], [2, FREQ.E5], [3, FREQ.G5]],
    [[0, FREQ.A5], [1, FREQ.F5], [1.5, FREQ.G5], [2.5, FREQ.A5], [3, FREQ.C6]],
    [[0, FREQ.G5], [0.5, FREQ.F5], [1.5, FREQ.D5], [2, FREQ.E5], [3, FREQ.G5]],
    [[0, FREQ.C6], [1, FREQ.G5], [2, FREQ.E5], [2.5, FREQ.G5], [3, FREQ.C6]],
    [[0, FREQ.A5], [0.5, FREQ.G5], [1.5, FREQ.F5], [2, FREQ.A5], [3, FREQ.G5]],
    [[0, FREQ.G5], [1, FREQ.E5], [2, FREQ.D5], [2.5, FREQ.E5], [3, FREQ.G5]],
  ];
  const chorusNotes = [
    [[2, 0, true], [1, 0.5, false], [0, 1.5, false], [1, 2, false], [2, 3, true]],
    [[1, 0, true], [0, 1, false], [1, 1.5, false], [2, 2.5, false], [2, 3, true]],
    [[2, 0, true], [1, 0.5, false], [0, 1.5, false], [1, 2.5, false], [0, 3.5, false]],
    [[2, 0, true], [1, 1, false], [0, 2, false], [1, 2.5, false], [2, 3, true]],
    [[1, 0, true], [2, 0.5, false], [0, 1.5, false], [1, 2.5, false], [0, 3, false]],
    [[0, 0, true], [1, 1, false], [2, 2, false], [1, 2.5, false], [2, 3.5, true]],
  ];

  for (let i = 0; i < 6; i++) {
    const bar = 11 + i;
    const ch = CHORDS[chorusChords[i]];
    addBacking(bar, 0, ch.bass, 0.28, 'sine', 0.068);
    addBacking(bar, 1.5, ch.fifth, 0.22, 'sine', 0.058);
    addBacking(bar, 2.5, ch.bass, 0.22, 'sine', 0.06);
    addBacking(bar, 3.5, ch.fifth, 0.16, 'sine', 0.05);
    // Warm harmonic pad ping on beat 0 and 2
    addBacking(bar, 0, ch.triad[1], 0.22, 'sine', 0.03);
    addBacking(bar, 2, ch.triad[2], 0.2, 'sine', 0.028);

    for (const [offset, freq] of chorusMelodies[i]) {
      addBacking(bar, offset, freq, 0.16, 'triangle', 0.058);
    }
    for (let s = 0; s < 4; s++) {
      addShaker(bar, s + 0.5, s % 2 === 1);
    }
    for (const [lane, offset, accent] of chorusNotes[i]) {
      addNote(bar, offset, lane, accent);
    }
  }

  // Bars 17-20: Sunset Breakdown & Build-up (Am - F - C - G)
  const breakChords = ['Am', 'F', 'C', 'G'];
  const breakMelodies = [
    [[0, FREQ.E5], [1.5, FREQ.C5], [3, FREQ.A4]],
    [[0, FREQ.F5], [1.5, FREQ.C5], [3, FREQ.A4]],
    [[0, FREQ.G5], [1.5, FREQ.E5], [3, FREQ.C5]],
    [[0, FREQ.D5], [0.5, FREQ.E5], [1.5, FREQ.G5], [2.5, FREQ.A5], [3, FREQ.B4], [3.5, FREQ.D5]],
  ];
  const breakNotes = [
    [[1, 0, true], [0, 1.5, false], [2, 3, false]],
    [[0, 0, true], [2, 1.5, false], [1, 3, false]],
    [[2, 0, true], [1, 1.5, false], [0, 3, false]],
    // Rising build-up into finale
    [[0, 0, false], [1, 1, false], [2, 2, false], [1, 2.5, false], [2, 3, true]],
  ];

  for (let i = 0; i < 4; i++) {
    const bar = 17 + i;
    const ch = CHORDS[breakChords[i]];
    addBacking(bar, 0, ch.bass, 0.36, 'sine', 0.056);
    addBacking(bar, 2, ch.fifth, 0.3, 'sine', 0.046);
    for (const [offset, freq] of breakMelodies[i]) {
      addBacking(bar, offset, freq, i === 3 ? 0.14 : 0.24, 'sine', 0.048);
    }
    if (i === 3) {
      for (let s = 0; s < 8; s++) {
        addShaker(bar, s * 0.5, s >= 4);
      }
    } else {
      addShaker(bar, 1.0, false);
      addShaker(bar, 3.0, false);
    }
    for (const [lane, offset, accent] of breakNotes[i]) {
      addNote(bar, offset, lane, accent);
    }
  }

  // Bars 21-26: Celebratory Finale (C - F - G - Am - F - G)
  const finaleChords = ['C', 'F', 'G', 'Am', 'F', 'G'];
  const finaleMelodies = [
    [[0, FREQ.C6], [0.5, FREQ.G5], [1, FREQ.A5], [2, FREQ.G5], [2.5, FREQ.E5], [3, FREQ.G5]],
    [[0, FREQ.A5], [0.5, FREQ.F5], [1.5, FREQ.A5], [2, FREQ.C6], [3, FREQ.A5]],
    [[0, FREQ.G5], [0.5, FREQ.A5], [1.5, FREQ.G5], [2, FREQ.E5], [3, FREQ.D5]],
    [[0, FREQ.E5], [0.5, FREQ.G5], [1.5, FREQ.A5], [2, FREQ.C6], [3, FREQ.A5]],
    [[0, FREQ.F5], [0.5, FREQ.A5], [1.5, FREQ.C6], [2.5, FREQ.A5], [3, FREQ.G5]],
    [[0, FREQ.G5], [1, FREQ.A5], [2, FREQ.B4], [2.5, FREQ.D5], [3, FREQ.G5], [3.5, FREQ.A5]],
  ];
  const finaleNotes = [
    [[0, 0, true], [1, 0.5, false], [2, 1.5, false], [1, 2, false], [0, 3, true]],
    [[1, 0, true], [2, 0.5, false], [0, 1.5, false], [2, 2.5, true], [1, 3, false]],
    [[2, 0, true], [1, 0.5, false], [0, 1.5, false], [1, 2, false], [2, 3, true]],
    [[0, 0, true], [2, 0.5, false], [1, 1.5, false], [2, 2.5, false], [0, 3, true]],
    [[0, 0, true], [1, 0.5, false], [2, 1.5, true], [1, 2.5, false], [0, 3, false]],
    [[0, 0, false], [1, 1, false], [2, 2, false], [1, 2.5, false], [0, 3, false], [2, 3.5, true]],
  ];

  for (let i = 0; i < 6; i++) {
    const bar = 21 + i;
    const ch = CHORDS[finaleChords[i]];
    addBacking(bar, 0, ch.bass, 0.26, 'sine', 0.068);
    addBacking(bar, 1.5, ch.fifth, 0.22, 'sine', 0.058);
    addBacking(bar, 2.5, ch.bass, 0.22, 'sine', 0.062);
    addBacking(bar, 3.5, ch.fifth, 0.16, 'sine', 0.054);
    addBacking(bar, 0, ch.triad[0], 0.18, 'sine', 0.032);
    addBacking(bar, 2, ch.triad[2], 0.18, 'sine', 0.032);

    for (const [offset, freq] of finaleMelodies[i]) {
      addBacking(bar, offset, freq, 0.15, 'triangle', 0.058);
    }
    for (let s = 0; s < 4; s++) {
      addShaker(bar, s + 0.5, true);
    }
    for (const [lane, offset, accent] of finaleNotes[i]) {
      addNote(bar, offset, lane, accent);
    }
  }

  // Bar 27: Grand Finale Hit + Celebratory Tropical Cadence (54.0s - 56.0s)
  addNote(27, 0, 1, true);
  addBacking(27, 0, FREQ.C3, 0.55, 'sine', 0.07);
  addBacking(27, 0, FREQ.C5, 0.35, 'triangle', 0.062);
  addBacking(27, 0.25, FREQ.E5, 0.35, 'triangle', 0.056);
  addBacking(27, 0.5, FREQ.G5, 0.4, 'triangle', 0.058);
  addBacking(27, 1.0, FREQ.C6, 0.65, 'sine', 0.066);
  addBacking(27, 1.0, FREQ.C4, 0.55, 'sine', 0.05);

  notes.sort((a, b) => a.time - b.time || a.id - b.id);
  backing.sort((a, b) => a.time - b.time);

  return {
    bpm,
    duration,
    notes,
    backing,
  };
}

function mapKeyToLane(code) {
  switch (code) {
    case 'ArrowLeft':
    case 'KeyA':
    case 'KeyF':
    case 'Digit1':
    case 'Numpad1':
      return 0;
    case 'ArrowDown':
    case 'ArrowUp':
    case 'Space':
    case 'KeyS':
    case 'KeyG':
    case 'KeyH':
    case 'Digit2':
    case 'Numpad2':
      return 1;
    case 'ArrowRight':
    case 'KeyD':
    case 'KeyJ':
    case 'KeyK':
    case 'KeyL':
    case 'Digit3':
    case 'Numpad3':
      return 2;
    default:
      return -1;
  }
}

export function createBongoRhythmGame({ container, audio, actor, onHudUpdate, onRoundEnd }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sf-arc-canvas';
  canvas.setAttribute('aria-label', 'Arena permainan Irama Bongo');

  const hint = document.createElement('div');
  hint.className = 'sf-arc-hint-chip';
  hint.textContent = 'Ketuk 3 gendang sesuai irama! Bisa pakai ◀ ▼ ▶ atau A S D';

  container.innerHTML = '';
  container.appendChild(canvas);
  container.appendChild(hint);

  const ctx = canvas.getContext('2d');
  const chart = buildSongChart();
  const beatDur = 60 / chart.bpm;

  let width = 800;
  let height = 480;
  let dpr = 1;
  let rafId = null;
  let destroyed = false;
  let state = 'ready'; // 'ready' | 'playing' | 'paused' | 'ended'
  let roundReported = false;

  // Song clock & Web Audio lookahead scheduler state
  let songTime = 0;
  let clockSource = null; // 'audio' | 'perf' | null
  let clockOrigin = 0;
  let lastPerfTime = 0;
  let nextBackingIdx = 0;
  let audioWasEnabled = true;

  // Score & rhythm tracking
  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let pasCount = 0;
  let bagusCount = 0;
  let missCount = 0;
  let totalJudged = 0;
  let feverNotified = false;
  let lastHudKey = '';

  // Runtime chart notes
  let runtimeNotes = [];
  let scanStartIdx = 0;

  // Visual animation state
  let shakeTime = 0;
  let feverBlend = 0;
  let ambientPhase = 0;
  const laneFlash = [0, 0, 0];
  const drumBounce = [0, 0, 0];
  const laneHeldCount = [0, 0, 0];
  let hitRings = [];
  let particles = [];
  let popups = [];

  // Softron character animation state
  const softron = {
    drumTimer: 0,
    drumSide: 0,
    drumHit: 0,
    mood: null,
    moodTimer: 0,
    scaleX: 1,
    scaleY: 1,
    blinkTimer: 2.3,
    isBlinking: false,
  };

  // Multi-touch pointer & held keyboard tracking
  const activePointers = new Map();
  const heldKeys = new Map();

  // Deterministic starfield positions for twilight backdrop
  const stars = Array.from({ length: 18 }, (_, i) => ({
    rx: ((i * 73 + 17) % 94) / 100 + 0.03,
    ry: ((i * 41 + 11) % 34) / 100 + 0.04,
    r: 1.2 + (i % 3) * 0.65,
    phase: i * 1.17,
  }));

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function reducedMotion() {
    return typeof document !== 'undefined' && Boolean(document.body?.classList?.contains('reduced'));
  }

  function nowPerf() {
    return typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;
  }

  function readClock() {
    if (audio && typeof audio.getAudioTime === 'function') {
      const sample = audio.getAudioTime();
      if (sample && Number.isFinite(sample.time)) {
        return { time: sample.time, fromAudio: Boolean(sample.fromAudio) };
      }
    }
    return { time: nowPerf(), fromAudio: false };
  }

  function seekBackingCursor(targetTime) {
    let idx = 0;
    const list = chart.backing;
    while (idx < list.length && list[idx].time < targetTime - 0.015) {
      idx++;
    }
    nextBackingIdx = idx;
  }

  function anchorClockToCurrentSongTime() {
    const sample = readClock();
    clockSource = sample.fromAudio ? 'audio' : 'perf';
    clockOrigin = sample.time - songTime;
    lastPerfTime = nowPerf();
  }

  // Computes exact live songTime, seamlessly bridging mute/unmute transitions without jumps
  function syncSongClock() {
    const perfNow = nowPerf();
    const perfDt = lastPerfTime > 0 ? clamp(perfNow - lastPerfTime, 0, 0.05) : 0;
    lastPerfTime = perfNow;

    const sample = readClock();
    const currentSource = sample.fromAudio ? 'audio' : 'perf';

    if (clockSource === null) {
      clockSource = currentSource;
      clockOrigin = sample.time - songTime;
      return perfDt;
    }

    if (currentSource !== clockSource) {
      // Seamless handoff between Web Audio clock and performance.now() fallback
      songTime = Math.min(chart.duration, songTime + perfDt);
      clockSource = currentSource;
      clockOrigin = sample.time - songTime;

      if (currentSource === 'audio') {
        seekBackingCursor(songTime);
      } else {
        audio?.stopScheduled?.();
      }
      return perfDt;
    }

    const candidate = sample.time - clockOrigin;
    const diff = candidate - songTime;
    if (diff < 0) {
      // Never step backwards on audio clock jitter
      clockOrigin = sample.time - songTime;
      return perfDt;
    }
    if (diff > 0.25) {
      // Recover gracefully after brief browser stall without skipping notes wildly
      songTime = Math.min(chart.duration, songTime + Math.min(0.05, perfDt || 0.016));
      clockOrigin = sample.time - songTime;
      seekBackingCursor(songTime);
      return Math.min(0.05, perfDt || 0.016);
    }

    songTime = Math.min(chart.duration, candidate);
    return diff;
  }

  function getLiveSongTime() {
    if (state !== 'playing') return songTime;
    const sample = readClock();
    const currentSource = sample.fromAudio ? 'audio' : 'perf';
    if (clockSource === currentSource) {
      const candidate = sample.time - clockOrigin;
      if (candidate >= songTime && candidate - songTime <= 0.12) {
        return Math.min(chart.duration, candidate);
      }
    }
    return songTime;
  }

  function scheduleBackingAudio() {
    const enabled = Boolean(audio && typeof audio.isEnabled === 'function' ? audio.isEnabled() : false);

    if (!enabled) {
      if (audioWasEnabled) {
        audio?.stopScheduled?.();
        audioWasEnabled = false;
      }
      while (nextBackingIdx < chart.backing.length && chart.backing[nextBackingIdx].time < songTime) {
        nextBackingIdx++;
      }
      return;
    }

    if (!audioWasEnabled) {
      audioWasEnabled = true;
      seekBackingCursor(songTime);
    }

    if (clockSource !== 'audio') return;

    const horizon = songTime + SCHEDULE_AHEAD;
    while (nextBackingIdx < chart.backing.length && chart.backing[nextBackingIdx].time <= horizon) {
      const bn = chart.backing[nextBackingIdx++];
      if (bn.time < songTime - 0.03) continue;
      const atTime = clockOrigin + bn.time;
      audio?.playBeatNote?.({
        freq: bn.freq,
        duration: bn.duration,
        type: bn.type,
        gain: bn.gain,
        atTime,
      });
    }
  }

  function getAccuracyPct() {
    if (totalJudged <= 0) return 100;
    const weighted = pasCount + bagusCount * 0.7;
    return clamp(Math.round((weighted / totalJudged) * 100), 0, 100);
  }

  function emitHud(force = false) {
    const timeLeft = Math.max(0, Math.ceil(chart.duration - songTime));
    const acc = getAccuracyPct();
    const key = `${score}|${timeLeft}|${combo}|${acc}`;
    if (!force && key === lastHudKey) return;
    lastHudKey = key;
    onHudUpdate({
      score,
      hearts: null,
      maxHearts: 0,
      timeLeft,
      combo,
      extraLabel: '🎵 ' + acc + '%',
    });
  }

  function getLayout() {
    const compact = height < 380;
    const topDeckY = Math.round(height * (compact ? 0.27 : 0.29));
    const hitY = Math.round(height - (compact ? 64 : 82));
    const topW = clamp(width * 0.4, 150, 260);
    const botW = clamp(width * 0.84, Math.min(width - 24, 276), 540);
    const centerX = width * 0.5;
    const drumRx = clamp(botW / 6 - 10, 28, 60);
    const drumRy = drumRx * 0.46;
    const softronScale = clamp(height / 470, 0.58, 1.05);
    return { topDeckY, hitY, topW, botW, centerX, drumRx, drumRy, softronScale, compact };
  }

  function perspectiveFactor(progress) {
    if (progress <= 1) {
      const p = Math.max(0, progress);
      return p * (0.52 + 0.48 * p);
    }
    return 1 + (progress - 1) * 1.48;
  }

  function lanePoint(layout, lane, progress) {
    const depth = perspectiveFactor(progress);
    const spanW = layout.topW + (layout.botW - layout.topW) * depth;
    const normX = (lane - 1) / 3; // -1/3, 0, +1/3
    const x = layout.centerX + normX * spanW;
    const y = layout.topDeckY + (layout.hitY - layout.topDeckY) * depth;
    const scale = 0.46 + 0.54 * clamp(depth, 0, 1.15);
    return { x, y, scale, depth };
  }

  function addPopup(x, y, text, color, big = false) {
    popups.push({
      x,
      y,
      text,
      color,
      big,
      life: 0.72,
      maxLife: 0.72,
    });
    if (popups.length > 14) popups.shift();
  }

  function spawnBurst(x, y, color, count) {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (i % 2) * 0.22;
      const speed = 75 + ((i * 37) % 105);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 48,
        r: 3 + (i % 3) * 1.4,
        color,
        life: 0.36 + (i % 3) * 0.08,
        maxLife: 0.52,
      });
    }
    if (particles.length > MAX_PARTICLES) {
      particles.splice(0, particles.length - MAX_PARTICLES);
    }
  }

  function spawnHitRing(lane, color, strong = true) {
    const layout = getLayout();
    const pt = lanePoint(layout, lane, 1);
    hitRings.push({
      x: pt.x,
      y: pt.y,
      rx: layout.drumRx * 0.85,
      ry: layout.drumRy * 0.85,
      maxScale: strong ? 1.75 : 1.45,
      color,
      life: 0.34,
      maxLife: 0.34,
    });
    if (hitRings.length > 12) hitRings.shift();
  }

  function resetState() {
    songTime = 0;
    clockSource = null;
    clockOrigin = 0;
    lastPerfTime = 0;
    nextBackingIdx = 0;
    audioWasEnabled = Boolean(audio && typeof audio.isEnabled === 'function' ? audio.isEnabled() : false);

    score = 0;
    combo = 0;
    bestCombo = 0;
    pasCount = 0;
    bagusCount = 0;
    missCount = 0;
    totalJudged = 0;
    feverNotified = false;
    roundReported = false;
    lastHudKey = '';
    scanStartIdx = 0;

    runtimeNotes = chart.notes.map((n) => ({
      id: n.id,
      time: n.time,
      lane: n.lane,
      accent: n.accent,
      state: 'pending',
    }));

    shakeTime = 0;
    feverBlend = 0;
    laneFlash[0] = laneFlash[1] = laneFlash[2] = 0;
    drumBounce[0] = drumBounce[1] = drumBounce[2] = 0;
    laneHeldCount[0] = laneHeldCount[1] = laneHeldCount[2] = 0;
    hitRings = [];
    particles = [];
    popups = [];
    activePointers.clear();
    heldKeys.clear();

    softron.drumTimer = 0;
    softron.drumSide = 0;
    softron.drumHit = 0;
    softron.mood = null;
    softron.moodTimer = 0;
    softron.scaleX = 1;
    softron.scaleY = 1;

    emitHud(true);
  }

  function registerMiss(lane, showPopup = true) {
    combo = 0;
    feverNotified = false;
    softron.mood = 'hurt';
    softron.moodTimer = 0.42;
    softron.scaleX = 1.1;
    softron.scaleY = 0.9;
    if (!reducedMotion()) {
      shakeTime = 0.16;
    }
    if (showPopup) {
      const layout = getLayout();
      const pt = lanePoint(layout, lane, 0.92);
      addPopup(pt.x, pt.y - 24, 'LEWAT', '#FF8E7B', false);
    }
  }

  function handleLaneHit(lane) {
    if (state !== 'playing' || lane < 0 || lane > 2) return;
    audio?.unlock?.();

    const nowSong = getLiveSongTime();
    laneFlash[lane] = 1;
    drumBounce[lane] = 1;

    // Trigger Softron drumming animation toward the hit lane
    softron.drumSide = lane - 1;
    softron.drumTimer = 0.3;
    softron.drumHit = 1;
    softron.scaleX = 1.09;
    softron.scaleY = 0.92;

    // Find the earliest pending note in this lane within the active timing window
    let targetNote = null;
    for (let i = scanStartIdx; i < runtimeNotes.length; i++) {
      const n = runtimeNotes[i];
      if (n.time - nowSong > -EARLY_IGNORE_LIMIT) break;
      if (n.state !== 'pending' || n.lane !== lane) continue;
      const delta = nowSong - n.time;
      if (delta <= JUDGEMENT_WINDOWS.miss && delta >= EARLY_IGNORE_LIMIT) {
        targetNote = n;
        break;
      }
    }

    const layout = getLayout();
    const drumPt = lanePoint(layout, lane, 1);
    const theme = LANE_THEMES[lane];

    if (!targetNote) {
      // Allow playful drum warm-up during the 2s count-in without penalty
      const firstNoteTime = runtimeNotes.length > 0 ? runtimeNotes[0].time : 2;
      audio?.playDrum?.(lane, 'miss');
      spawnHitRing(lane, 'rgba(255, 244, 214, 0.45)', false);
      if (nowSong >= firstNoteTime - 0.35 && combo > 0) {
        registerMiss(lane, true);
        emitHud();
      }
      return;
    }

    const delta = nowSong - targetNote.time;
    const judgement = judgeNoteTiming(delta);

    if (judgement === 'pas' || judgement === 'bagus') {
      targetNote.state = 'hit';
      combo += 1;
      if (combo > bestCombo) bestCombo = combo;
      totalJudged += 1;

      if (judgement === 'pas') {
        pasCount += 1;
      } else {
        bagusCount += 1;
      }

      const gained = computeHitPoints(judgement, combo);
      score += gained;

      audio?.playDrum?.(lane, judgement === 'pas' ? 'perfect' : 'good');

      if (combo === FEVER_COMBO && !feverNotified) {
        feverNotified = true;
        audio?.playBonus?.();
        addPopup(layout.centerX, layout.topDeckY + 42, 'DEMAM IRAMA!', '#FFE066', true);
      } else if (combo > FEVER_COMBO && combo % 20 === 0) {
        audio?.playBonus?.();
      }

      softron.mood = combo >= FEVER_COMBO ? 'cheer' : 'happy';
      softron.moodTimer = 0.45;

      const label = judgement === 'pas' ? `PAS! +${gained}` : `BAGUS! +${gained}`;
      const popColor = judgement === 'pas' ? '#FFE26A' : '#8CF7E8';
      addPopup(drumPt.x, drumPt.y - 36, label, popColor, judgement === 'pas');
      spawnHitRing(lane, judgement === 'pas' ? '#FFE26A' : theme.light, judgement === 'pas');
      spawnBurst(
        drumPt.x,
        drumPt.y - 6,
        judgement === 'pas' ? (targetNote.accent ? '#FFE26A' : theme.light) : theme.fill,
        judgement === 'pas' ? (targetNote.accent ? 12 : 9) : 6
      );
      emitHud();
    } else if (judgement === 'lewat') {
      targetNote.state = 'missed';
      missCount += 1;
      totalJudged += 1;
      audio?.playDrum?.(lane, 'miss');
      spawnHitRing(lane, 'rgba(255, 111, 89, 0.5)', false);
      registerMiss(lane, true);
      emitHud();
    }
  }

  function finishRound() {
    if (roundReported || destroyed) return;
    roundReported = true;
    state = 'ended';
    stopLoop();
    audio?.stopScheduled?.();

    // Mark any leftover pending notes as missed
    for (let i = scanStartIdx; i < runtimeNotes.length; i++) {
      if (runtimeNotes[i].state === 'pending') {
        runtimeNotes[i].state = 'missed';
        missCount += 1;
        totalJudged += 1;
      }
    }

    emitHud(true);

    const accuracy = getAccuracyPct();
    const stars =
      score >= 9000 || accuracy >= 85
        ? 3
        : score >= 4500 || accuracy >= 60
          ? 2
          : score >= 1200 || accuracy >= 28
            ? 1
            : 0;
    const won = stars >= 1;

    if (stars >= 2 || won) {
      audio?.playVictory?.();
    } else {
      audio?.playGameOver?.();
    }

    const summary = `Akurasi ${accuracy}% (${pasCount} Pas, ${bagusCount} Bagus dari ${runtimeNotes.length} ketukan, kombo terbaik x${Math.max(1, bestCombo)}).`;
    onRoundEnd({
      score,
      stars,
      summary,
      won,
    });
  }

  function update(dt) {
    const stepDt = syncSongClock();
    const visualDt = Math.max(dt, stepDt);
    ambientPhase += visualDt;

    scheduleBackingAudio();

    // Detect notes missed past +155ms window
    while (scanStartIdx < runtimeNotes.length) {
      const n = runtimeNotes[scanStartIdx];
      if (n.state !== 'pending') {
        scanStartIdx++;
        continue;
      }
      if (songTime - n.time > JUDGEMENT_WINDOWS.miss) {
        n.state = 'missed';
        missCount += 1;
        totalJudged += 1;
        scanStartIdx++;
        audio?.playMismatch?.();
        registerMiss(n.lane, true);
        emitHud();
      } else {
        break;
      }
    }

    // Visual decays
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - visualDt);
    const feverTarget = combo >= FEVER_COMBO ? 1 : 0;
    feverBlend += (feverTarget - feverBlend) * Math.min(1, visualDt * 6);

    for (let i = 0; i < 3; i++) {
      laneFlash[i] = Math.max(0, laneFlash[i] - visualDt * 4.5);
      drumBounce[i] = Math.max(0, drumBounce[i] - visualDt * 5.8);
    }

    // Softron animation recovery
    softron.blinkTimer -= visualDt;
    if (softron.blinkTimer <= 0) {
      softron.isBlinking = !softron.isBlinking;
      softron.blinkTimer = softron.isBlinking ? 0.12 : 2.1 + ((Math.floor(songTime * 10) % 15) * 0.14);
    }
    if (softron.drumTimer > 0) {
      softron.drumTimer = Math.max(0, softron.drumTimer - visualDt);
      softron.drumHit = Math.max(0, softron.drumHit - visualDt * 4.4);
    } else {
      softron.drumHit = 0;
    }
    if (softron.moodTimer > 0) {
      softron.moodTimer = Math.max(0, softron.moodTimer - visualDt);
      if (softron.moodTimer <= 0) {
        softron.mood = combo >= FEVER_COMBO ? 'cheer' : null;
      }
    } else if (combo >= FEVER_COMBO) {
      softron.mood = 'cheer';
    }
    softron.scaleX += (1 - softron.scaleX) * Math.min(1, visualDt * 12);
    softron.scaleY += (1 - softron.scaleY) * Math.min(1, visualDt * 12);

    // Hit rings
    for (let i = hitRings.length - 1; i >= 0; i--) {
      hitRings[i].life -= visualDt;
      if (hitRings[i].life <= 0) hitRings.splice(i, 1);
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * visualDt;
      p.y += p.vy * visualDt;
      p.vy += 300 * visualDt;
      p.life -= visualDt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 44 * visualDt;
      pop.life -= visualDt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    emitHud();

    if (songTime >= chart.duration) {
      finishRound();
    }
  }

  function drawSunsetStage(layout, beatFrac, beatPulse) {
    const progress = clamp(songTime / chart.duration, 0, 1);

    // Sunset-to-twilight island sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    if (feverBlend > 0.05) {
      sky.addColorStop(0, '#36235E');
      sky.addColorStop(0.32, '#9A3F6D');
      sky.addColorStop(0.62, '#F27C54');
      sky.addColorStop(1, '#3B1F24');
    } else {
      sky.addColorStop(0, progress > 0.55 ? '#261C4E' : '#3C2A68');
      sky.addColorStop(0.34, progress > 0.55 ? '#7E3564' : '#B54B6A');
      sky.addColorStop(0.62, '#F48B57');
      sky.addColorStop(1, '#381E24');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Twinkling twilight stars
    for (const st of stars) {
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(ambientPhase * 1.8 + st.phase));
      ctx.fillStyle = `rgba(255, 245, 205, ${twinkle * 0.72})`;
      ctx.beginPath();
      ctx.arc(st.rx * width, st.ry * height, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm tropical sunset glow behind Softron
    const sunY = layout.topDeckY - 6;
    const sunR = clamp(height * 0.22, 62, 128) * (1 + beatPulse * 0.045);
    const sunGlow = ctx.createRadialGradient(layout.centerX, sunY, sunR * 0.12, layout.centerX, sunY, sunR * 1.65);
    sunGlow.addColorStop(0, feverBlend > 0.2 ? 'rgba(255, 232, 118, 0.78)' : 'rgba(255, 214, 120, 0.62)');
    sunGlow.addColorStop(0.5, 'rgba(255, 134, 88, 0.24)');
    sunGlow.addColorStop(1, 'rgba(255, 134, 88, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(layout.centerX, sunY, sunR * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Distant twilight island hills
    ctx.fillStyle = 'rgba(42, 24, 48, 0.62)';
    ctx.beginPath();
    ctx.moveTo(0, layout.topDeckY + 24);
    ctx.quadraticCurveTo(width * 0.22, layout.topDeckY - 26, width * 0.45, layout.topDeckY + 12);
    ctx.quadraticCurveTo(width * 0.74, layout.topDeckY - 30, width, layout.topDeckY + 18);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Swaying tropical palm silhouettes on both sides
    const swayAmt = reducedMotion() ? 0 : Math.sin(beatFrac * Math.PI) * 5;
    drawPalmSilhouette(0, layout.topDeckY + 62, 1, swayAmt);
    drawPalmSilhouette(width, layout.topDeckY + 62, -1, -swayAmt);

    // Festive string of warm tiki lanterns pulsing gently to the beat
    const lanternCount = width < 420 ? 4 : 6;
    const stringY = Math.max(20, height * 0.06);
    const sag = Math.min(28, height * 0.06);

    ctx.strokeStyle = 'rgba(56, 28, 22, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, stringY);
    ctx.quadraticCurveTo(width * 0.5, stringY + sag * 2, width, stringY);
    ctx.stroke();

    const lanternColors = ['#FFD452', '#FF835E', '#5CE8D8'];
    for (let i = 0; i < lanternCount; i++) {
      const t = (i + 0.5) / lanternCount;
      const lx = t * width;
      const ly = stringY + 4 * t * (1 - t) * sag;
      const pulse = 1 + beatPulse * (i % 2 === 0 ? 0.14 : 0.08) + feverBlend * 0.1;
      const col = lanternColors[i % lanternColors.length];

      // Soft radial lantern halo
      const halo = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly + 8, 22 * pulse);
      halo.addColorStop(0, col);
      halo.addColorStop(1, 'rgba(255, 200, 100, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly + 8, 22 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Lantern body
      ctx.fillStyle = col;
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(lx, ly + 8, 6.5 * pulse, 8.5 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Wooden island stage floor under the highway
    const deckGrad = ctx.createLinearGradient(0, layout.topDeckY, 0, height);
    deckGrad.addColorStop(0, '#5A3123');
    deckGrad.addColorStop(0.55, '#422219');
    deckGrad.addColorStop(1, '#2D1510');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(0, layout.topDeckY + 8, width, height - layout.topDeckY - 8);

    // Thin top song progress bar
    const barW = Math.min(width - 40, 360);
    const barX = (width - barW) * 0.5;
    const barY = 10;
    ctx.fillStyle = 'rgba(35, 16, 28, 0.55)';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(barX, barY, barW, 6, 3);
    } else {
      ctx.rect(barX, barY, barW, 6);
    }
    ctx.fill();

    const progGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    progGrad.addColorStop(0, '#FF6F59');
    progGrad.addColorStop(0.5, '#F7BA2A');
    progGrad.addColorStop(1, '#16B5A3');
    ctx.fillStyle = progGrad;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(barX, barY, barW * progress, 6, 3);
    } else {
      ctx.rect(barX, barY, barW * progress, 6);
    }
    ctx.fill();
  }

  function drawPalmSilhouette(baseX, baseY, dir, sway) {
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(dir, 1);

    // Curved trunk
    ctx.strokeStyle = '#2B1726';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 95);
    ctx.quadraticCurveTo(18, 35, 36 + sway * 0.3, -24);
    ctx.stroke();

    // Fronds
    ctx.fillStyle = '#241423';
    const frondAngles = [-2.2, -1.35, -0.55, 0.18, 0.72];
    for (let i = 0; i < frondAngles.length; i++) {
      ctx.save();
      ctx.translate(36 + sway * 0.3, -24);
      ctx.rotate(frondAngles[i] + sway * 0.015);
      ctx.beginPath();
      ctx.ellipse(26, 0, 30, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSoftronOnStage(layout, beatFrac, beatPulse) {
    // Raised circular wooden stage pedestal right behind the top of the bongo highway
    const stageY = layout.topDeckY + 12;
    const pedRx = layout.topW * 0.56;
    const pedRy = 14;

    ctx.fillStyle = '#7C4327';
    ctx.strokeStyle = '#381B12';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(layout.centerX, stageY + 4, pedRx, pedRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#B86E3E';
    ctx.beginPath();
    ctx.ellipse(layout.centerX, stageY, pedRx * 0.94, pedRy * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fever aura behind Softron
    if (feverBlend > 0.05) {
      const auraR = 54 * layout.softronScale * (1 + beatPulse * 0.14);
      const aura = ctx.createRadialGradient(
        layout.centerX,
        stageY - 40 * layout.softronScale,
        8,
        layout.centerX,
        stageY - 40 * layout.softronScale,
        auraR
      );
      aura.addColorStop(0, `rgba(255, 224, 102, ${0.46 * feverBlend})`);
      aura.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(layout.centerX, stageY - 40 * layout.softronScale, auraR, 0, Math.PI * 2);
      ctx.fill();
    }

    const pose =
      state === 'ready'
        ? 'idle'
        : softron.drumTimer > 0
          ? 'drum'
          : 'dance';
    const phase = beatFrac * Math.PI * 2;
    const tilt =
      pose === 'drum'
        ? softron.drumSide * softron.drumHit * 0.09
        : Math.sin(beatFrac * Math.PI) * 0.04;

    if (actor && typeof actor.draw === 'function') {
      actor.draw(ctx, {
        x: layout.centerX,
        y: stageY + 2,
        scale: layout.softronScale,
        tilt,
        facing: 1,
        pose,
        mood: softron.mood,
        phase,
        drumSide: softron.drumSide,
        drumHit: softron.drumHit,
        anchor: 'feet',
        blink: softron.isBlinking,
        scaleX: softron.scaleX,
        scaleY: softron.scaleY,
      });
    } else {
      drawSoftronCanvas(ctx, {
        x: layout.centerX,
        y: stageY - 36 * layout.softronScale,
        scale: layout.softronScale,
        tilt,
        mood: softron.mood === 'hurt' ? 'hurt' : softron.mood === 'cheer' ? 'excited' : 'happy',
        runPhase: phase,
        facing: 1,
        blink: softron.isBlinking,
        scaleX: softron.scaleX,
        scaleY: softron.scaleY,
      });
    }
  }

  function drawHighway(layout, beatPulse) {
    const topL = layout.centerX - layout.topW * 0.5;
    const topR = layout.centerX + layout.topW * 0.5;
    const botL = layout.centerX - layout.botW * 0.5;
    const botR = layout.centerX + layout.botW * 0.5;
    const bottomEdgeY = Math.min(height - 26, layout.hitY + layout.drumRy + 26);

    // Highway surface
    const hwGrad = ctx.createLinearGradient(0, layout.topDeckY, 0, bottomEdgeY);
    hwGrad.addColorStop(0, 'rgba(38, 19, 34, 0.74)');
    hwGrad.addColorStop(0.7, 'rgba(48, 24, 34, 0.86)');
    hwGrad.addColorStop(1, 'rgba(62, 30, 26, 0.92)');

    ctx.fillStyle = hwGrad;
    ctx.beginPath();
    ctx.moveTo(topL, layout.topDeckY);
    ctx.lineTo(topR, layout.topDeckY);
    ctx.lineTo(botR + 12, bottomEdgeY);
    ctx.lineTo(botL - 12, bottomEdgeY);
    ctx.closePath();
    ctx.fill();

    // Per-lane subtle tint & active flash beam
    for (let lane = 0; lane < 3; lane++) {
      const f0 = lane / 3;
      const f1 = (lane + 1) / 3;
      const tx0 = topL + layout.topW * f0;
      const tx1 = topL + layout.topW * f1;
      const bx0 = botL + layout.botW * f0;
      const bx1 = botL + layout.botW * f1;
      const theme = LANE_THEMES[lane];
      const active = Math.max(laneFlash[lane], laneHeldCount[lane] > 0 ? 0.55 : 0);

      if (active > 0.02) {
        ctx.fillStyle = theme.glow;
        ctx.globalAlpha = active * 0.7;
        ctx.beginPath();
        ctx.moveTo(tx0, layout.topDeckY);
        ctx.lineTo(tx1, layout.topDeckY);
        ctx.lineTo(bx1, layout.hitY + layout.drumRy);
        ctx.lineTo(bx0, layout.hitY + layout.drumRy);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // Subtle scrolling beat grid bars synced to song BPM
    const firstBeat = Math.max(0, Math.floor(songTime / beatDur));
    const lastBeat = Math.ceil((songTime + NOTE_TRAVEL_TIME) / beatDur);
    for (let b = firstBeat; b <= lastBeat; b++) {
      const bTime = b * beatDur;
      const prog = 1 - (bTime - songTime) / NOTE_TRAVEL_TIME;
      if (prog < 0 || prog > 1.04) continue;
      const depth = perspectiveFactor(prog);
      const spanW = layout.topW + (layout.botW - layout.topW) * depth;
      const y = layout.topDeckY + (layout.hitY - layout.topDeckY) * depth;
      const isBarLine = b % 4 === 0;
      ctx.strokeStyle = isBarLine
        ? `rgba(255, 224, 130, ${0.14 + depth * 0.24})`
        : `rgba(255, 240, 210, ${0.06 + depth * 0.1})`;
      ctx.lineWidth = isBarLine ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(layout.centerX - spanW * 0.5, y);
      ctx.lineTo(layout.centerX + spanW * 0.5, y);
      ctx.stroke();
    }

    // Inner lane dividers
    ctx.strokeStyle = 'rgba(255, 232, 185, 0.22)';
    ctx.lineWidth = 1.6;
    for (const frac of [1 / 3, 2 / 3]) {
      ctx.beginPath();
      ctx.moveTo(topL + layout.topW * frac, layout.topDeckY);
      ctx.lineTo(botL + layout.botW * frac, layout.hitY + layout.drumRy * 0.7);
      ctx.stroke();
    }

    // Outer glowing highway rails (brighter in Fever!)
    const railColor =
      feverBlend > 0.1
        ? `rgba(255, 216, 89, ${0.7 + beatPulse * 0.3})`
        : `rgba(247, 186, 42, ${0.5 + beatPulse * 0.18})`;
    ctx.strokeStyle = railColor;
    ctx.lineWidth = 3.2 + feverBlend * 1.4;
    ctx.beginPath();
    ctx.moveTo(topL, layout.topDeckY);
    ctx.lineTo(botL - 12, bottomEdgeY);
    ctx.moveTo(topR, layout.topDeckY);
    ctx.lineTo(botR + 12, bottomEdgeY);
    ctx.stroke();

    // Hit zone glowing bar across all 3 bongo pads
    ctx.strokeStyle = `rgba(255, 244, 214, ${0.35 + beatPulse * 0.25})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(botL - 4, layout.hitY);
    ctx.lineTo(botR + 4, layout.hitY);
    ctx.stroke();
  }

  function drawBongoDrums(layout, beatPulse) {
    for (let lane = 0; lane < 3; lane++) {
      const theme = LANE_THEMES[lane];
      const pt = lanePoint(layout, lane, 1);
      const bounce = drumBounce[lane];
      const held = laneHeldCount[lane] > 0 ? 0.45 : 0;
      const pressOffset = Math.max(bounce, held) * 5;
      const scaleX = 1 + bounce * 0.09;
      const scaleY = 1 - bounce * 0.08;
      const rx = layout.drumRx * scaleX;
      const ry = layout.drumRy * scaleY;
      const cx = pt.x;
      const cy = pt.y + pressOffset;
      const bodyH = clamp(layout.drumRy * 1.35, 18, 34);

      ctx.save();

      // Contact shadow
      ctx.fillStyle = 'rgba(20, 8, 6, 0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + bodyH + 4, rx * 0.94, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      // Carved 3D wooden bongo shell
      const bodyGrad = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy);
      bodyGrad.addColorStop(0, '#5E2E19');
      bodyGrad.addColorStop(0.32, theme.wood);
      bodyGrad.addColorStop(0.68, '#BA7244');
      bodyGrad.addColorStop(1, '#522714');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#361A10';
      ctx.lineWidth = 2.6;

      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.98, cy);
      ctx.lineTo(cx - rx * 0.82, cy + bodyH);
      ctx.ellipse(cx, cy + bodyH, rx * 0.82, ry * 0.68, 0, Math.PI, 0, true);
      ctx.lineTo(cx + rx * 0.98, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Decorative colored tribal band around the wooden body
      ctx.strokeStyle = theme.fill;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(cx, cy + bodyH * 0.56, rx * 0.88, ry * 0.62, 0, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();

      // Wooden drum rim
      ctx.fillStyle = theme.fill;
      ctx.strokeStyle = '#3A1D12';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Warm parchment drumhead
      const headGrad = ctx.createRadialGradient(cx, cy - ry * 0.2, 2, cx, cy, rx * 0.9);
      headGrad.addColorStop(0, bounce > 0.15 ? '#FFFFFF' : '#FFF8E8');
      headGrad.addColorStop(0.75, '#F2D8A7');
      headGrad.addColorStop(1, '#D5AE74');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * 0.84, ry * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tempo pulse ring on drumhead
      ctx.strokeStyle = theme.fill;
      ctx.globalAlpha = 0.4 + beatPulse * 0.35 + bounce * 0.25;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * (0.56 + beatPulse * 0.06), ry * (0.52 + beatPulse * 0.06), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Key hint pill on drumhead
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${clamp(Math.round(rx * 0.33), 11, 15)}px 'Baloo 2', system-ui, sans-serif`;
      ctx.fillStyle = '#482b20';
      ctx.fillText(theme.keyHint, cx, cy + 1);

      ctx.restore();
    }
  }

  function drawFallingNotes(layout) {
    const startTime = songTime - JUDGEMENT_WINDOWS.miss;
    const endTime = songTime + NOTE_TRAVEL_TIME;

    for (let i = scanStartIdx; i < runtimeNotes.length; i++) {
      const n = runtimeNotes[i];
      if (n.time > endTime) break;
      if (n.state !== 'pending') continue;
      if (n.time < startTime) continue;

      const prog = 1 - (n.time - songTime) / NOTE_TRAVEL_TIME;
      if (prog < 0) continue;

      const pt = lanePoint(layout, n.lane, prog);
      const theme = LANE_THEMES[n.lane];
      const rx = layout.drumRx * 0.76 * pt.scale;
      const ry = layout.drumRy * 0.82 * pt.scale;
      const alpha = prog < 0.12 ? prog / 0.12 : prog > 1.03 ? Math.max(0, 1 - (prog - 1.03) * 8) : 1;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);

      // Extra golden halo for accented musical hits
      if (n.accent) {
        ctx.strokeStyle = '#FFE46B';
        ctx.lineWidth = Math.max(2, 3.2 * pt.scale);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 1.22, ry * 1.28, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Drop shadow under disc
      ctx.fillStyle = 'rgba(28, 12, 10, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 4 * pt.scale, rx * 0.96, ry * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();

      // Main colorful fruit/beat disc
      const grad = ctx.createRadialGradient(-rx * 0.25, -ry * 0.35, 2, 0, 0, rx);
      grad.addColorStop(0, theme.light);
      grad.addColorStop(0.6, theme.fill);
      grad.addColorStop(1, theme.dark);
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#3D2016';
      ctx.lineWidth = Math.max(1.8, 2.6 * pt.scale);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bright inner ring + crisp tropical icon cue per lane
      ctx.strokeStyle = 'rgba(255, 250, 232, 0.85)';
      ctx.lineWidth = Math.max(1.2, 2 * pt.scale);
      ctx.beginPath();
      ctx.ellipse(0, -1 * pt.scale, rx * 0.62, ry * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Distinct center emblem so lanes are distinguishable by shape as well as color
      ctx.fillStyle = '#FFF9EE';
      const emblemR = Math.max(3, 6.2 * pt.scale);
      if (n.lane === 0) {
        // Left arrow / mango diamond
        ctx.beginPath();
        ctx.moveTo(-emblemR * 1.15, 0);
        ctx.lineTo(emblemR * 0.7, -emblemR * 0.75);
        ctx.lineTo(emblemR * 0.7, emblemR * 0.75);
        ctx.closePath();
        ctx.fill();
      } else if (n.lane === 1) {
        // Center circle / sun dot
        ctx.beginPath();
        ctx.arc(0, 0, emblemR * 0.82, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Right arrow / star wedge
        ctx.beginPath();
        ctx.moveTo(emblemR * 1.15, 0);
        ctx.lineTo(-emblemR * 0.7, -emblemR * 0.75);
        ctx.lineTo(-emblemR * 0.7, emblemR * 0.75);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }
  }

  function drawHitRings() {
    for (const ring of hitRings) {
      const t = 1 - ring.life / ring.maxLife;
      const scale = 1 + t * (ring.maxScale - 1);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 3.5 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, ring.rx * scale, ring.ry * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFeverAndComboBadge(layout, beatPulse) {
    if (combo < 3 || state !== 'playing') return;
    const isFever = combo >= FEVER_COMBO;
    const badgeY = layout.topDeckY + 26;
    const scale = 1 + beatPulse * (isFever ? 0.08 : 0.04);

    ctx.save();
    ctx.translate(layout.centerX, badgeY);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const text = isFever ? `🔥 DEMAM x${combo}!` : `Kombo x${combo}`;
    ctx.font = `800 ${isFever ? 18 : 15}px 'Baloo 2', system-ui, sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#381B12';
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = isFever ? '#FFE36E' : '#FFF4D4';
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function drawParticlesAndPopups() {
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const pop of popups) {
      const progress = 1 - pop.life / pop.maxLife;
      const popScale = progress < 0.16 ? 0.78 + (progress / 0.16) * 0.3 : 1;
      ctx.save();
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.translate(pop.x, pop.y);
      ctx.scale(popScale, popScale);
      ctx.font = `800 ${pop.big ? 21 : 17}px 'Baloo 2', system-ui, sans-serif`;
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = '#3A1C12';
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }
  }

  function render() {
    const layout = getLayout();
    const beatFrac = songTime / beatDur;
    const beatRemainder = beatFrac - Math.floor(beatFrac);
    const beatPulse = Math.exp(-beatRemainder * 5.2);

    ctx.save();
    if (shakeTime > 0 && !reducedMotion()) {
      const mag = shakeTime * 22;
      ctx.translate(Math.sin(ambientPhase * 70) * mag, Math.cos(ambientPhase * 85) * mag * 0.6);
    }

    drawSunsetStage(layout, beatFrac, beatPulse);
    drawHighway(layout, beatPulse);
    drawSoftronOnStage(layout, beatFrac, beatPulse);
    drawBongoDrums(layout, beatPulse);
    drawFallingNotes(layout);
    drawHitRings();
    drawFeverAndComboBadge(layout, beatPulse);
    drawParticlesAndPopups();

    ctx.restore();
  }

  function loop() {
    if (destroyed || state !== 'playing') return;
    const perfNow = nowPerf();
    const dt = lastPerfTime > 0 ? clamp(perfNow - lastPerfTime, 0, 0.05) : 0.016;
    update(dt);
    if (state === 'playing') {
      render();
      rafId = requestAnimationFrame(loop);
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function resize() {
    if (destroyed) return;
    const rect = container.getBoundingClientRect();
    width = Math.max(300, Math.floor(rect.width || 800));
    height = Math.max(260, Math.floor(rect.height || 480));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (state !== 'playing') {
      render();
    }
  }

  function resolveLaneFromClientX(clientX) {
    const rect = canvas.getBoundingClientRect();
    const localX = clientX - rect.left;
    const layout = getLayout();
    const leftEdge = layout.centerX - layout.botW * 0.5;
    const laneW = layout.botW / 3;

    // Generous touch zones across the full canvas width mapped cleanly to the 3 bongo pads
    if (localX < leftEdge + laneW) return 0;
    if (localX < leftEdge + laneW * 2) return 1;
    return 2;
  }

  function onPointerDown(e) {
    if (state !== 'playing') return;
    e.preventDefault();
    const lane = resolveLaneFromClientX(e.clientX);
    if (!activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, lane);
      laneHeldCount[lane] += 1;
    }
    handleLaneHit(lane);
  }

  function onPointerUp(e) {
    const lane = activePointers.get(e.pointerId);
    if (lane !== undefined) {
      activePointers.delete(e.pointerId);
      laneHeldCount[lane] = Math.max(0, laneHeldCount[lane] - 1);
    }
  }

  function onKeyDown(e) {
    if (state !== 'playing') return;
    const lane = mapKeyToLane(e.code);
    if (lane < 0) return;
    e.preventDefault();
    if (e.repeat) return;
    if (!heldKeys.has(e.code)) {
      heldKeys.set(e.code, lane);
      laneHeldCount[lane] += 1;
    }
    handleLaneHit(lane);
  }

  function onKeyUp(e) {
    const lane = heldKeys.get(e.code);
    if (lane !== undefined) {
      heldKeys.delete(e.code);
      laneHeldCount[lane] = Math.max(0, laneHeldCount[lane] - 1);
    }
  }

  function clearInputs() {
    activePointers.clear();
    heldKeys.clear();
    laneHeldCount[0] = laneHeldCount[1] = laneHeldCount[2] = 0;
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
  }

  const offActorReady =
    actor && typeof actor.onReady === 'function'
      ? actor.onReady(() => {
          if (!destroyed && state !== 'playing') render();
        })
      : () => {};

  window.addEventListener('resize', resize);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearInputs);

  resize();
  resetState();
  render();

  return {
    start() {
      if (destroyed) return;
      audio?.unlock?.();
      audio?.stopScheduled?.();
      audio?.playStart?.();
      resetState();
      state = 'playing';
      anchorClockToCurrentSongTime();
      scheduleBackingAudio();
      rafId = requestAnimationFrame(loop);
    },
    pause() {
      if (state !== 'playing') return;
      syncSongClock();
      state = 'paused';
      clockSource = null;
      audio?.stopScheduled?.();
      clearInputs();
      stopLoop();
      render();
    },
    resume() {
      if (state !== 'paused' || destroyed) return;
      audio?.unlock?.();
      state = 'playing';
      anchorClockToCurrentSongTime();
      seekBackingCursor(songTime);
      scheduleBackingAudio();
      rafId = requestAnimationFrame(loop);
    },
    restart() {
      this.start();
    },
    isPlaying() {
      return state === 'playing';
    },
    destroy() {
      destroyed = true;
      state = 'ended';
      stopLoop();
      audio?.stopScheduled?.();
      offActorReady();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      clearInputs();
      container.innerHTML = '';
    },
  };
}
