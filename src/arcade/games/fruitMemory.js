import { MEMORY_FRUITS, svgIcon } from '../art.js';

/**
 * Mini-game 3: Memori Buah
 * Cocokkan pasangan kartu buah tropis sebelum waktu habis.
 * Mendukung 2 ukuran papan (Santai 12 kartu & Tantangan 16 kartu),
 * intip singkat di awal ronde, kombo beruntun, sentuh, mouse, dan keyboard.
 */

const MODES = {
  challenge: { id: 'challenge', label: 'Tantangan 4×4', pairs: 8, cols: 4, duration: 75 },
  relax: { id: 'relax', label: 'Santai 4×3', pairs: 6, cols: 4, duration: 60 },
};

function shuffleArray(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createFruitMemoryGame({ container, audio, actor, onHudUpdate, onRoundEnd }) {
  void actor;
  let currentMode = MODES.challenge;
  let state = 'ready'; // 'ready' | 'peeking' | 'playing' | 'paused' | 'ended'
  let destroyed = false;
  let roundReported = false;

  let cards = [];
  let flippedIndices = [];
  let lockBoard = false;
  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let moves = 0;
  let matchedPairs = 0;
  let timeLeft = currentMode.duration;
  let focusIndex = 0;

  let tickInterval = null;
  const activeTimeouts = new Set();

  function safeTimeout(fn, ms) {
    const id = setTimeout(() => {
      activeTimeouts.delete(id);
      if (!destroyed) fn();
    }, ms);
    activeTimeouts.add(id);
    return id;
  }

  function clearAllTimers() {
    if (tickInterval !== null) {
      clearInterval(tickInterval);
      tickInterval = null;
    }
    for (const id of activeTimeouts) {
      clearTimeout(id);
    }
    activeTimeouts.clear();
  }

  // Struktur DOM
  const wrap = document.createElement('div');
  wrap.className = 'sf-arc-memory-wrap';

  const modeRow = document.createElement('div');
  modeRow.className = 'sf-arc-mode-row';

  const banner = document.createElement('div');
  banner.className = 'sf-arc-memory-banner';
  banner.textContent = 'Siap mengingat buah tropis?';

  const grid = document.createElement('div');
  grid.className = 'sf-arc-memory-grid cols-4';
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-label', 'Papan kartu Memori Buah');

  wrap.appendChild(modeRow);
  wrap.appendChild(banner);
  wrap.appendChild(grid);
  container.innerHTML = '';
  container.appendChild(wrap);

  function renderModeChips() {
    modeRow.innerHTML = '';
    for (const mode of Object.values(MODES)) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sf-arc-mode-chip${mode.id === currentMode.id ? ' is-active' : ''}`;
      btn.textContent = mode.label;
      btn.addEventListener('click', () => {
        if (destroyed) return;
        audio.unlock();
        audio.playClick();
        currentMode = mode;
        renderModeChips();
        if (state === 'playing' || state === 'peeking') {
          startRound();
        } else {
          buildDeck();
          emitHud();
        }
      });
      modeRow.appendChild(btn);
    }
  }

  function emitHud() {
    onHudUpdate({
      score,
      hearts: null,
      maxHearts: 0,
      timeLeft: Math.ceil(timeLeft),
      combo: combo >= 2 ? combo : 0,
      extraLabel: `Langkah: ${moves} · ${matchedPairs}/${currentMode.pairs}`,
    });
  }

  function buildDeck() {
    const selected = shuffleArray(MEMORY_FRUITS).slice(0, currentMode.pairs);
    const doubled = shuffleArray([...selected, ...selected]);
    cards = doubled.map((fruit, idx) => ({
      index: idx,
      fruitId: fruit.id,
      label: fruit.label,
      bg: fruit.bg,
      svg: fruit.svg,
      flipped: false,
      matched: false,
      mismatch: false,
      el: null,
    }));
    flippedIndices = [];
    lockBoard = false;
    score = 0;
    combo = 0;
    bestCombo = 0;
    moves = 0;
    matchedPairs = 0;
    timeLeft = currentMode.duration;
    focusIndex = 0;
    roundReported = false;
    renderBoard();
  }

  function renderBoard() {
    grid.innerHTML = '';
    grid.className = `sf-arc-memory-grid cols-${currentMode.cols}`;

    cards.forEach((card, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sf-arc-card-tile';
      btn.dataset.index = String(idx);
      btn.setAttribute('aria-label', `Kartu ${idx + 1}, tertutup`);
      btn.innerHTML = `
        <span class="sf-arc-tile-inner">
          <span class="sf-arc-tile-face sf-arc-tile-back">
            <span class="sf-arc-tile-back-emblem">${svgIcon('star')}</span>
          </span>
          <span class="sf-arc-tile-face sf-arc-tile-front" style="background:${card.bg}">
            ${card.svg}
            <span class="sf-arc-tile-label">${card.label}</span>
          </span>
        </span>
      `;
      btn.addEventListener('click', () => handleCardSelect(idx));
      card.el = btn;
      grid.appendChild(btn);
    });
    syncCardClasses();
  }

  function syncCardClasses() {
    cards.forEach((card, idx) => {
      if (!card.el) return;
      card.el.classList.toggle('is-flipped', card.flipped);
      card.el.classList.toggle('is-matched', card.matched);
      card.el.classList.toggle('is-mismatch', card.mismatch);
      card.el.classList.toggle('is-focused', idx === focusIndex && state === 'playing');
      card.el.disabled = card.matched;
      const ariaState = card.matched
        ? `${card.label}, sudah cocok`
        : card.flipped
          ? `${card.label}, terbuka`
          : 'tertutup';
      card.el.setAttribute('aria-label', `Kartu ${idx + 1}, ${ariaState}`);
    });
  }

  function startTimer() {
    if (tickInterval !== null) clearInterval(tickInterval);
    tickInterval = setInterval(() => {
      if (destroyed || state !== 'playing') return;
      timeLeft = Math.max(0, timeLeft - 1);
      emitHud();
      if (timeLeft <= 0) {
        finishRound(false);
      }
    }, 1000);
  }

  function finishRound(won) {
    if (roundReported || destroyed) return;
    roundReported = true;
    state = 'ended';
    clearAllTimers();

    if (won) {
      const timeBonus = Math.floor(timeLeft) * 6;
      const efficiencyBonus = Math.max(0, (currentMode.pairs * 3 - moves) * 12);
      score += timeBonus + efficiencyBonus;
      audio.playVictory();
    } else {
      audio.playGameOver();
    }

    emitHud();

    let stars = 0;
    if (won) {
      stars = timeLeft >= Math.floor(currentMode.duration * 0.35) ? 3 : 2;
    } else if (matchedPairs >= Math.ceil(currentMode.pairs / 2)) {
      stars = 1;
    }

    const summary = won
      ? `Semua ${currentMode.pairs} pasang buah cocok dalam ${moves} langkah (sisa ${Math.ceil(timeLeft)} dtk, kombo maks x${Math.max(1, bestCombo)})!`
      : `Waktu habis! Berhasil mencocokkan ${matchedPairs} dari ${currentMode.pairs} pasang buah.`;

    onRoundEnd({ score, stars, summary, won });
  }

  function handleCardSelect(idx) {
    if (destroyed || state !== 'playing' || lockBoard) return;
    const card = cards[idx];
    if (!card || card.flipped || card.matched) return;

    audio.unlock();
    focusIndex = idx;
    card.flipped = true;
    flippedIndices.push(idx);
    audio.playFlip();
    syncCardClasses();

    if (flippedIndices.length < 2) return;

    moves += 1;
    const [firstIdx, secondIdx] = flippedIndices;
    const first = cards[firstIdx];
    const second = cards[secondIdx];

    if (first.fruitId === second.fruitId) {
      first.matched = true;
      second.matched = true;
      flippedIndices = [];
      matchedPairs += 1;
      combo += 1;
      if (combo > bestCombo) bestCombo = combo;

      const gained = 80 + (combo - 1) * 35;
      score += gained;
      audio.playMatch(combo);
      banner.textContent =
        combo >= 2
          ? `Hebat! Kombo x${combo} · +${gained} poin!`
          : `Cocok! ${first.label} · +${gained} poin`;
      syncCardClasses();
      if (!document.body.classList.contains('reduced')) {
        for (const matchedCard of [first, second]) {
          const front = matchedCard.el?.querySelector('.sf-arc-tile-front');
          front?.animate?.(
            [
              { boxShadow: '0 0 0 0 rgba(247, 186, 42, 0.75)' },
              { boxShadow: '0 0 0 8px rgba(22, 181, 163, 0.35)' },
              { boxShadow: '0 0 0 3px rgba(22, 181, 163, 0.25)' },
            ],
            { duration: 380, easing: 'ease-out' }
          );
        }
      }
      emitHud();

      if (matchedPairs >= currentMode.pairs) {
        lockBoard = true;
        // Tetapkan kemenangan sebelum jeda atau batas waktu bisa membatalkannya.
        finishRound(true);
      }
    } else {
      combo = 0;
      lockBoard = true;
      first.mismatch = true;
      second.mismatch = true;
      banner.textContent = 'Belum cocok, ingat posisinya ya!';
      audio.playMismatch();
      syncCardClasses();
      emitHud();

      safeTimeout(() => {
        first.flipped = false;
        second.flipped = false;
        first.mismatch = false;
        second.mismatch = false;
        flippedIndices = [];
        lockBoard = false;
        if (state === 'playing') {
          banner.textContent = 'Temukan pasangan buah yang sama!';
        }
        syncCardClasses();
      }, 650);
    }
  }

  function startRound() {
    if (destroyed) return;
    clearAllTimers();
    audio.unlock();
    audio.playStart();
    buildDeck();

    // Intip singkat 1.5 detik agar langsung seru & strategis
    state = 'peeking';
    lockBoard = true;
    cards.forEach((c) => {
      c.flipped = true;
    });
    banner.textContent = 'Intip sekilas! Ingat posisi buahnya...';
    syncCardClasses();
    emitHud();

    safeTimeout(() => {
      if (state !== 'peeking') return;
      cards.forEach((c) => {
        c.flipped = false;
      });
      lockBoard = false;
      state = 'playing';
      banner.textContent = 'Ayo cari pasangan buah tropis!';
      syncCardClasses();
      startTimer();
    }, 1500);
  }

  function onKeyDown(e) {
    if (state !== 'playing') return;
    const total = cards.length;
    if (!total) return;
    const cols = currentMode.cols;

    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      focusIndex = (focusIndex + 1) % total;
      syncCardClasses();
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      focusIndex = (focusIndex - 1 + total) % total;
      syncCardClasses();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      focusIndex = (focusIndex + cols) % total;
      syncCardClasses();
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      focusIndex = (focusIndex - cols + total) % total;
      syncCardClasses();
    } else if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      handleCardSelect(focusIndex);
    }
  }

  window.addEventListener('keydown', onKeyDown);

  renderModeChips();
  buildDeck();
  emitHud();

  return {
    start() {
      startRound();
    },
    pause() {
      if (state === 'playing' || state === 'peeking') {
        state = 'paused';
        clearAllTimers();
      }
    },
    resume() {
      if (state === 'paused' && !destroyed) {
        // Pastikan tidak terkunci bila dijeda saat peek atau mismatch
        if (cards.every((c) => c.flipped && !c.matched)) {
          cards.forEach((c) => {
            c.flipped = false;
          });
        } else if (flippedIndices.length === 2) {
          for (const idx of flippedIndices) {
            if (cards[idx] && !cards[idx].matched) {
              cards[idx].flipped = false;
              cards[idx].mismatch = false;
            }
          }
          flippedIndices = [];
        }
        lockBoard = false;
        state = 'playing';
        banner.textContent = 'Ayo lanjutkan pencarian buah!';
        syncCardClasses();
        startTimer();
      }
    },
    restart() {
      startRound();
    },
    isPlaying() {
      return state === 'playing' || state === 'peeking';
    },
    destroy() {
      destroyed = true;
      clearAllTimers();
      window.removeEventListener('keydown', onKeyDown);
      container.innerHTML = '';
    },
  };
}
