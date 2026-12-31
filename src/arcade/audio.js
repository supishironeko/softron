/**
 * Mesin audio efek tropis ringan berbasis Web Audio API (tanpa aset eksternal).
 * Menghasilkan bunyi marimba, kalimba, bongo, ketapel, liana, lompatan, dan fanfare ceria.
 */

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
const DRUM_PITCHES = [
  { start: 196, end: 110, slap: 340 }, // Gendang kiri (bas hangat)
  { start: 294, end: 175, slap: 520 }, // Gendang tengah (tenor)
  { start: 415, end: 262, slap: 740 }, // Gendang kanan (tinggi cerah)
];

export function createArcadeAudio(initialEnabled = true) {
  let enabled = Boolean(initialEnabled);
  let ctx = null;
  let destroyed = false;
  const activeNodes = new Set();

  function stopAll() {
    for (const osc of activeNodes) {
      try {
        osc.onended = null;
        osc.stop();
        osc.disconnect();
      } catch {
        // Abaikan
      }
    }
    activeNodes.clear();
  }

  function getContext() {
    if (destroyed || !enabled) return null;
    if (typeof document !== 'undefined' && document.hidden) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone({
    freq = 520,
    endFreq = null,
    duration = 0.12,
    type = 'triangle',
    gain = 0.14,
    delay = 0,
    attack = 0.008,
    atTime = null,
  }) {
    const audioCtx = getContext();
    if (!audioCtx) return;

    try {
      const now = atTime !== null ? Math.max(audioCtx.currentTime, atTime) : audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const amp = audioCtx.createGain();

      osc.type = type === 'sawtooth' ? 'triangle' : type;
      osc.frequency.setValueAtTime(Math.max(40, freq), now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + Math.min(attack, duration * 0.4));
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(audioCtx.destination);

      activeNodes.add(osc);
      osc.onended = () => {
        activeNodes.delete(osc);
        try {
          osc.disconnect();
          amp.disconnect();
        } catch {
          // Abaikan bila sudah diputus
        }
      };

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Abaikan gangguan Web Audio pada browser terbatas
    }
  }

  return {
    isEnabled() {
      return enabled;
    },
    setEnabled(next) {
      enabled = Boolean(next);
      if (!enabled) stopAll();
    },
    toggle() {
      enabled = !enabled;
      if (enabled) {
        this.playClick();
      } else {
        stopAll();
      }
      return enabled;
    },
    unlock() {
      getContext();
    },
    getContext() {
      return getContext();
    },
    getAudioTime() {
      const audioCtx = getContext();
      if (audioCtx && audioCtx.state === 'running') {
        return { time: audioCtx.currentTime, fromAudio: true };
      }
      const fallback = typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000;
      return { time: fallback, fromAudio: false };
    },
    stopScheduled() {
      stopAll();
    },
    playTone,
    playClick() {
      playTone({ freq: 540, endFreq: 680, duration: 0.075, type: 'triangle', gain: 0.1 });
    },
    playStart() {
      playTone({ freq: 440, duration: 0.09, type: 'triangle', gain: 0.12, delay: 0 });
      playTone({ freq: 587.33, duration: 0.09, type: 'triangle', gain: 0.13, delay: 0.07 });
      playTone({ freq: 880, duration: 0.16, type: 'sine', gain: 0.14, delay: 0.14 });
    },
    playCatch(combo = 1) {
      const idx = Math.min(PENTATONIC.length - 1, Math.max(0, combo - 1));
      const base = PENTATONIC[idx];
      playTone({ freq: base, endFreq: base * 1.12, duration: 0.11, type: 'triangle', gain: 0.14 });
      playTone({ freq: base * 2, duration: 0.07, type: 'sine', gain: 0.05, delay: 0.02 });
    },
    playBonus() {
      playTone({ freq: 659.25, duration: 0.1, type: 'triangle', gain: 0.13, delay: 0 });
      playTone({ freq: 880, duration: 0.11, type: 'triangle', gain: 0.14, delay: 0.06 });
      playTone({ freq: 1174.66, duration: 0.18, type: 'sine', gain: 0.15, delay: 0.12 });
    },
    playHeal() {
      playTone({ freq: 523.25, duration: 0.11, type: 'sine', gain: 0.13, delay: 0 });
      playTone({ freq: 659.25, duration: 0.12, type: 'sine', gain: 0.14, delay: 0.08 });
      playTone({ freq: 1046.5, duration: 0.2, type: 'sine', gain: 0.13, delay: 0.16 });
    },
    playJump(isDouble = false) {
      if (isDouble) {
        playTone({ freq: 430, endFreq: 860, duration: 0.15, type: 'sine', gain: 0.13 });
        playTone({ freq: 660, endFreq: 1040, duration: 0.1, type: 'triangle', gain: 0.07, delay: 0.03 });
      } else {
        playTone({ freq: 290, endFreq: 610, duration: 0.13, type: 'triangle', gain: 0.13 });
      }
    },
    playSwish(pitch = 1) {
      playTone({ freq: 240 * pitch, endFreq: 520 * pitch, duration: 0.14, type: 'sine', gain: 0.095 });
      playTone({ freq: 390 * pitch, endFreq: 180 * pitch, duration: 0.12, type: 'triangle', gain: 0.055, delay: 0.03 });
    },
    playGrab() {
      playTone({ freq: 320, endFreq: 490, duration: 0.075, type: 'triangle', gain: 0.12 });
      playTone({ freq: 540, endFreq: 460, duration: 0.055, type: 'sine', gain: 0.07, delay: 0.02 });
    },
    playStretch(ratio = 0.5) {
      const f = 190 + Math.max(0, Math.min(1, ratio)) * 180;
      playTone({ freq: f, endFreq: f * 1.15, duration: 0.055, type: 'triangle', gain: 0.06 });
    },
    playBounce(pitch = 1) {
      playTone({ freq: 220 * pitch, endFreq: 390 * pitch, duration: 0.11, type: 'sine', gain: 0.13 });
    },
    playDrum(lane = 0, quality = 'perfect', atTime = null) {
      const idx = Math.max(0, Math.min(DRUM_PITCHES.length - 1, lane));
      const p = DRUM_PITCHES[idx];
      const boost = quality === 'perfect' ? 1 : quality === 'good' ? 0.82 : 0.45;
      playTone({
        freq: p.start,
        endFreq: p.end,
        duration: 0.15,
        type: 'sine',
        gain: 0.18 * boost,
        attack: 0.004,
        atTime,
      });
      playTone({
        freq: p.slap,
        endFreq: p.start,
        duration: 0.055,
        type: 'triangle',
        gain: 0.095 * boost,
        attack: 0.003,
        atTime,
      });
    },
    playBeatNote({ freq = 440, duration = 0.14, type = 'triangle', gain = 0.07, atTime = null }) {
      playTone({ freq, duration, type, gain, attack: 0.006, atTime });
    },
    playHurt() {
      playTone({ freq: 235, endFreq: 112, duration: 0.17, type: 'triangle', gain: 0.085 });
      playTone({ freq: 168, endFreq: 90, duration: 0.19, type: 'sine', gain: 0.11, delay: 0.04 });
    },
    playFlip() {
      playTone({ freq: 380, endFreq: 590, duration: 0.07, type: 'sine', gain: 0.1 });
    },
    playMatch(combo = 1) {
      const idx = Math.min(PENTATONIC.length - 2, Math.max(0, combo - 1));
      const a = PENTATONIC[idx];
      const b = PENTATONIC[idx + 1];
      playTone({ freq: a, duration: 0.12, type: 'triangle', gain: 0.14, delay: 0 });
      playTone({ freq: b, duration: 0.18, type: 'sine', gain: 0.15, delay: 0.07 });
    },
    playMismatch() {
      playTone({ freq: 280, endFreq: 220, duration: 0.11, type: 'triangle', gain: 0.1, delay: 0 });
      playTone({ freq: 220, endFreq: 175, duration: 0.14, type: 'triangle', gain: 0.1, delay: 0.09 });
    },
    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        playTone({
          freq: n,
          duration: i === notes.length - 1 ? 0.34 : 0.12,
          type: i === notes.length - 1 ? 'sine' : 'triangle',
          gain: 0.14,
          delay: i * 0.085,
        });
      });
    },
    playGameOver() {
      const notes = [440, 392, 329.63, 261.63];
      notes.forEach((n, i) => {
        playTone({
          freq: n,
          duration: i === notes.length - 1 ? 0.28 : 0.12,
          type: 'triangle',
          gain: 0.11,
          delay: i * 0.09,
        });
      });
    },
    destroy() {
      destroyed = true;
      stopAll();
      if (ctx) {
        try {
          ctx.close();
        } catch {
          // Abaikan
        }
        ctx = null;
      }
    },
  };
}
