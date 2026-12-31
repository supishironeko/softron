import { createSoftronActor } from './actor.js';
import { svgGameBanner, svgIcon, svgSoftronMascot } from './art.js';
import { createArcadeAudio } from './audio.js';
import { createBananaCatchGame } from './games/bananaCatch.js';
import { createBananaTossGame } from './games/bananaToss.js';
import { createBongoRhythmGame } from './games/bongoRhythm.js';
import { createFruitMemoryGame } from './games/fruitMemory.js';
import { createJungleJumpGame } from './games/jungleJump.js';
import { createVineSwingGame } from './games/vineSwing.js';
import {
  GAME_CATALOG,
  GAME_IDS,
  MAX_COINS_PER_ROUND,
  MAX_XP_PER_ROUND,
  clampInt,
  computeRoundReward,
  loadRecords,
  saveRoundRecord,
} from './storage.js';
import { ARCADE_CSS } from './styles.js';

const GAME_FACTORIES = {
  [GAME_IDS.BANANA]: createBananaCatchGame,
  [GAME_IDS.JUNGLE]: createJungleJumpGame,
  [GAME_IDS.MEMORY]: createFruitMemoryGame,
  [GAME_IDS.VINE]: createVineSwingGame,
  [GAME_IDS.TOSS]: createBananaTossGame,
  [GAME_IDS.BONGO]: createBongoRhythmGame,
};

/**
 * Titik masuk integrasi modul mini-game Arcade Softron.
 *
 * Kontrak:
 * mountArcade(host, { onExit, onReward, soundEnabled, fur }) => cleanup()
 * - host: elemen DOM full-viewport overlay (position:fixed; inset:0) yang sudah di DOM
 * - onExit(): dipanggil saat pengguna kembali ke rumah
 * - onReward({ coins, xp, game, score }): dipanggil HANYA saat satu ronde selesai
 *   (maksimal 30 koin dan 15 XP per ronde, game bertipe string)
 * - soundEnabled: boolean preferensi awal suara
 * - fur: skin bulu Softron ('brown' bawaan, mengikuti state.outfit.fur)
 * - mengembalikan fungsi cleanup sinkron untuk menghapus DOM, listener, timer, rAF, & audio
 */
export function mountArcade(host, options = {}) {
  if (!host || typeof host.appendChild !== 'function') {
    return () => {};
  }

  const { onExit, onReward, soundEnabled = true, fur = 'brown' } = options || {};
  const audio = createArcadeAudio(soundEnabled !== false);

  let unmounted = false;
  let activeScreen = 'hub'; // 'hub' | 'game'
  let activeGameMeta = null;
  let activeGameCtrl = null;
  let overlayState = 'none'; // 'none' | 'ready' | 'paused' | 'result'
  let mascotTimer = null;

  // Pasang kelas scope unik & style terisolasi di dalam host
  host.classList.add('sf-arc-host');
  host.innerHTML = '';

  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-sf-arc-style', 'true');
  styleEl.textContent = ARCADE_CSS;

  const root = document.createElement('div');
  root.className = 'sf-arc-root';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Taman Bermain Softron');

  const shell = document.createElement('div');
  shell.className = 'sf-arc-shell';

  root.appendChild(shell);
  host.appendChild(styleEl);
  host.appendChild(root);

  function syncFurArt() {
    if (unmounted) return;
    const facesUrl = actor.resolvedSheetUrl('faces');
    const softronUrl = actor.resolvedSheetUrl('softron');
    shell.querySelectorAll('image[data-sf-fur="faces"]').forEach((el) => {
      if (el.getAttribute('href') !== facesUrl) el.setAttribute('href', facesUrl);
    });
    shell.querySelectorAll('image[data-sf-fur="softron"]').forEach((el) => {
      if (el.getAttribute('href') !== softronUrl) el.setAttribute('href', softronUrl);
    });
  }

  const actor = createSoftronActor(fur, { onReady: syncFurArt });

  function mascotMarkup(mood = 'happy', size = 84) {
    return svgSoftronMascot(mood, size, actor.resolvedSheetUrl('faces'));
  }

  function bannerMarkup(gameId) {
    return svgGameBanner(gameId, {
      facesUrl: actor.resolvedSheetUrl('faces'),
      softronUrl: actor.resolvedSheetUrl('softron'),
    });
  }

  function renderStars(count) {
    let html = '<span class="sf-arc-stars" aria-hidden="true">';
    for (let i = 1; i <= 3; i++) {
      html += svgIcon(i <= count ? 'star' : 'star-empty');
    }
    html += '</span>';
    return html;
  }

  function renderHearts(current, max) {
    let html = `<span class="sf-arc-hearts" aria-label="${current} dari ${max} hati">`;
    for (let i = 1; i <= max; i++) {
      html += svgIcon(i <= current ? 'heart' : 'heart-empty');
    }
    html += '</span>';
    return html;
  }

  function soundButtonMarkup() {
    const on = audio.isEnabled();
    return `${svgIcon(on ? 'sound-on' : 'sound-off')}<span>${on ? 'Suara' : 'Bisu'}</span>`;
  }

  function stopActiveGame() {
    if (activeGameCtrl) {
      try {
        activeGameCtrl.destroy();
      } catch {
        // Abaikan error saat membersihkan
      }
      activeGameCtrl = null;
    }
    audio.stopScheduled();
    overlayState = 'none';
  }

  function exitToHome() {
    if (unmounted) return;
    audio.playClick();
    stopActiveGame();
    if (typeof onExit === 'function') {
      onExit();
    }
  }

  // ===================== HUB MENU =====================
  function renderHub() {
    if (unmounted) return;
    stopActiveGame();
    activeScreen = 'hub';
    activeGameMeta = null;

    const records = loadRecords();
    const totalPlays = Object.values(records).reduce((sum, r) => sum + (r.plays || 0), 0);
    const totalStars = Object.values(records).reduce((sum, r) => sum + (r.bestStars || 0), 0);
    const maxStars = GAME_CATALOG.length * 3;

    const cardsHtml = GAME_CATALOG.map((game) => {
      const rec = records[game.id] || { bestScore: 0, plays: 0, bestStars: 0 };
      const ctaClass =
        game.accent === 'teal'
          ? 'sf-arc-btn-teal'
          : game.accent === 'coral'
            ? 'sf-arc-btn-coral'
            : game.accent === 'leaf'
              ? 'sf-arc-btn-leaf'
              : 'sf-arc-btn-primary';

      return `
        <article class="sf-arc-card">
          <div class="sf-arc-card-art-wrap">
            ${bannerMarkup(game.id)}
            <span class="sf-arc-card-tag">${game.tag}</span>
          </div>
          <div class="sf-arc-card-body">
            <div class="sf-arc-card-head">
              <h2 class="sf-arc-card-title">${game.name}</h2>
              ${renderStars(rec.bestStars)}
            </div>
            <p class="sf-arc-card-desc">${game.subtitle}</p>
            <div class="sf-arc-card-record">
              <span>${svgIcon('trophy')} Rekor: <strong>${rec.bestScore}</strong></span>
              <span>Main: ${rec.plays}x</span>
            </div>
            <button type="button" class="sf-arc-btn ${ctaClass} sf-arc-card-cta" data-launch="${game.id}">
              ${svgIcon('play')} Mainkan!
            </button>
          </div>
        </article>
      `;
    }).join('');

    shell.innerHTML = `
      <div class="sf-arc-hub">
        <div class="sf-arc-hub-inner">
          <header class="sf-arc-topbar">
            <div class="sf-arc-brand">
              <button type="button" class="sf-arc-mascot-btn" data-act="boop" aria-label="Sapa Softron">
                ${mascotMarkup('happy', 58)}
              </button>
              <div class="sf-arc-title-wrap">
                <h1 class="sf-arc-title">Taman Bermain Softron</h1>
                <p class="sf-arc-subtitle">Pilih permainan mini seru & kumpulkan koin serta XP!</p>
              </div>
            </div>
            <div class="sf-arc-top-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-act="sound" aria-pressed="${audio.isEnabled()}">
                ${soundButtonMarkup()}
              </button>
              <button type="button" class="sf-arc-btn sf-arc-btn-primary sf-arc-btn-sm" data-act="exit">
                ${svgIcon('home')} Kembali ke Rumah
              </button>
            </div>
          </header>

          <div class="sf-arc-stats-strip">
            <div class="sf-arc-pill-group">
              <span class="sf-arc-pill sf-arc-pill-honey">${svgIcon('star')} ${totalStars} / ${maxStars} Bintang Pulau</span>
              <span class="sf-arc-pill sf-arc-pill-teal">${svgIcon('trophy')} ${totalPlays} Ronde Selesai</span>
            </div>
            <span>Hadiah per ronde: maks ${MAX_COINS_PER_ROUND} koin & ${MAX_XP_PER_ROUND} XP</span>
          </div>

          <section class="sf-arc-grid" aria-label="Daftar permainan mini">
            ${cardsHtml}
          </section>
        </div>
      </div>
    `;

    const soundBtn = shell.querySelector('[data-act="sound"]');
    const exitBtn = shell.querySelector('[data-act="exit"]');
    const mascotBtn = shell.querySelector('[data-act="boop"]');

    soundBtn.addEventListener('click', () => {
      const enabled = audio.toggle();
      soundBtn.setAttribute('aria-pressed', String(enabled));
      soundBtn.innerHTML = soundButtonMarkup();
    });

    exitBtn.addEventListener('click', exitToHome);

    mascotBtn.addEventListener('click', () => {
      audio.unlock();
      audio.playBonus();
      mascotBtn.classList.remove('is-boing');
      void mascotBtn.offsetWidth;
      mascotBtn.classList.add('is-boing');
      mascotBtn.innerHTML = mascotMarkup('cheer', 58);
      if (mascotTimer) clearTimeout(mascotTimer);
      mascotTimer = setTimeout(() => {
        if (!unmounted && activeScreen === 'hub' && mascotBtn.isConnected) {
          mascotBtn.innerHTML = mascotMarkup('happy', 58);
        }
      }, 650);
    });

    shell.querySelectorAll('[data-launch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.unlock();
        audio.playClick();
        const gameId = btn.getAttribute('data-launch');
        launchGame(gameId);
      });
    });

    syncFurArt();
  }

  // ===================== STAGE PERMAINAN =====================
  function launchGame(gameId) {
    if (unmounted) return;
    const meta = GAME_CATALOG.find((g) => g.id === gameId);
    const factory = GAME_FACTORIES[gameId];
    if (!meta || !factory) return;

    stopActiveGame();
    activeScreen = 'game';
    activeGameMeta = meta;

    shell.innerHTML = `
      <div class="sf-arc-stage">
        <header class="sf-arc-hud">
          <div class="sf-arc-hud-left">
            <button type="button" class="sf-arc-btn sf-arc-btn-sm sf-arc-btn-icon" data-act="back-hub" aria-label="Kembali ke pilih permainan">
              ${svgIcon('back')}
            </button>
            <span class="sf-arc-hud-game">${meta.name}</span>
          </div>
          <div class="sf-arc-hud-center" data-hud-metrics></div>
          <div class="sf-arc-hud-right">
            <button type="button" class="sf-arc-btn sf-arc-btn-sm sf-arc-btn-icon" data-act="sound" aria-label="Atur suara" aria-pressed="${audio.isEnabled()}">
              ${svgIcon(audio.isEnabled() ? 'sound-on' : 'sound-off')}
            </button>
            <button type="button" class="sf-arc-btn sf-arc-btn-primary sf-arc-btn-sm" data-act="pause" aria-label="Jeda permainan">
              ${svgIcon('pause')} <span>Jeda</span>
            </button>
          </div>
        </header>
        <main class="sf-arc-playwrap">
          <div data-game-mount style="width:100%;height:100%;position:relative;"></div>
          <div data-overlay-slot></div>
        </main>
      </div>
    `;

    const metricsEl = shell.querySelector('[data-hud-metrics]');
    const gameMountEl = shell.querySelector('[data-game-mount]');
    const overlaySlotEl = shell.querySelector('[data-overlay-slot]');
    const backBtn = shell.querySelector('[data-act="back-hub"]');
    const soundBtn = shell.querySelector('[data-act="sound"]');
    const pauseBtn = shell.querySelector('[data-act="pause"]');

    function updateHud({ score = 0, hearts = null, maxHearts = 0, timeLeft = null, combo = 0, extraLabel = '' }) {
      if (unmounted || !metricsEl.isConnected) return;
      const parts = [];
      parts.push(`<span class="sf-arc-metric sf-arc-metric-score">Skor: ${Math.floor(score)}</span>`);
      if (hearts !== null && maxHearts > 0) {
        parts.push(`<span class="sf-arc-metric">${renderHearts(hearts, maxHearts)}</span>`);
      }
      if (timeLeft !== null && timeLeft !== undefined) {
        parts.push(`<span class="sf-arc-metric">⏱ ${Math.max(0, Math.ceil(timeLeft))}d</span>`);
      }
      if (combo >= 2) {
        parts.push(`<span class="sf-arc-metric sf-arc-metric-combo is-pop">Kombo x${combo}</span>`);
      }
      if (extraLabel) {
        parts.push(`<span class="sf-arc-metric">${extraLabel}</span>`);
      }
      metricsEl.innerHTML = parts.join('');
    }

    function clearOverlay() {
      overlayState = 'none';
      overlaySlotEl.innerHTML = '';
    }

    function showReadyOverlay() {
      overlayState = 'ready';
      const rec = loadRecords()[meta.id] || { bestScore: 0 };
      const rulesHtml = meta.rules.map((r) => `<li>${r}</li>`).join('');
      overlaySlotEl.innerHTML = `
        <div class="sf-arc-overlay">
          <div class="sf-arc-modal" role="dialog" aria-modal="true" aria-label="Aturan ${meta.name}">
            ${mascotMarkup('happy', 76)}
            <h2 class="sf-arc-modal-title">${meta.name}</h2>
            <p class="sf-arc-modal-sub">Rekor terbaikmu: <strong>${rec.bestScore}</strong></p>
            <ol class="sf-arc-rules-list">${rulesHtml}</ol>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="start">
                ${svgIcon('play')} Mulai Main!
              </button>
              <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="hub">
                Pilih Permainan Lain
              </button>
            </div>
          </div>
        </div>
      `;

      overlaySlotEl.querySelector('[data-ov="start"]').addEventListener('click', () => {
        clearOverlay();
        activeGameCtrl?.start();
      });
      overlaySlotEl.querySelector('[data-ov="hub"]').addEventListener('click', () => {
        audio.playClick();
        renderHub();
      });
    }

    function showPauseOverlay() {
      if (!activeGameCtrl || overlayState === 'result' || overlayState === 'ready') return;
      activeGameCtrl.pause();
      overlayState = 'paused';

      overlaySlotEl.innerHTML = `
        <div class="sf-arc-overlay">
          <div class="sf-arc-modal" role="dialog" aria-modal="true" aria-label="Permainan dijeda">
            ${mascotMarkup('happy', 72)}
            <h2 class="sf-arc-modal-title">Permainan Dijeda</h2>
            <p class="sf-arc-modal-sub">Istirahat sebentar di pulau tropis bersama Softron.</p>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="resume">
                ${svgIcon('play')} Lanjutkan
              </button>
              <button type="button" class="sf-arc-btn sf-arc-btn-teal" data-ov="restart">
                Ulangi Ronde
              </button>
              <div class="sf-arc-modal-row">
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="hub">Menu Mini-Game</button>
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="exit">Ke Rumah</button>
              </div>
            </div>
          </div>
        </div>
      `;

      overlaySlotEl.querySelector('[data-ov="resume"]').addEventListener('click', () => {
        audio.playClick();
        clearOverlay();
        activeGameCtrl?.resume();
      });
      overlaySlotEl.querySelector('[data-ov="restart"]').addEventListener('click', () => {
        clearOverlay();
        activeGameCtrl?.restart();
      });
      overlaySlotEl.querySelector('[data-ov="hub"]').addEventListener('click', () => {
        audio.playClick();
        renderHub();
      });
      overlaySlotEl.querySelector('[data-ov="exit"]').addEventListener('click', exitToHome);
    }

    function handleRoundEnd({ score, stars = 0, summary = '', won = false }) {
      if (unmounted || activeScreen !== 'game') return;

      const safeScore = Math.max(0, Math.floor(Number(score) || 0));
      const { record, isNewRecord } = saveRoundRecord(meta.id, safeScore, stars);
      const computed = computeRoundReward(meta.id, safeScore, stars);

      // Penegakan batas keras hadiah per ronde
      const rewardPayload = {
        coins: clampInt(computed.coins, 0, MAX_COINS_PER_ROUND),
        xp: clampInt(computed.xp, 0, MAX_XP_PER_ROUND),
        game: String(meta.name),
        score: safeScore,
      };

      if (typeof onReward === 'function') {
        try {
          onReward(rewardPayload);
        } catch {
          // Jangan biarkan error callback parent menghentikan tampilan hasil
        }
      }

      overlayState = 'result';
      const mascotMood = stars >= 2 || won ? 'cheer' : safeScore > 0 ? 'happy' : 'oops';
      const heading = stars >= 3 ? 'Luar Biasa!' : won || stars >= 1 ? 'Ronde Selesai!' : 'Ayo Coba Lagi!';

      overlaySlotEl.innerHTML = `
        <div class="sf-arc-overlay">
          <div class="sf-arc-modal" role="dialog" aria-modal="true" aria-label="Hasil permainan ${meta.name}">
            ${mascotMarkup(mascotMood, 82)}
            <h2 class="sf-arc-modal-title">${heading}</h2>
            ${renderStars(stars)}
            <div class="sf-arc-result-score">${safeScore}</div>
            ${isNewRecord ? `<span class="sf-arc-record-badge">${svgIcon('trophy')} REKOR BARU!</span>` : `<span class="sf-arc-modal-sub">Rekor terbaik: ${record.bestScore}</span>`}
            <p class="sf-arc-modal-sub">${summary}</p>
            <div class="sf-arc-reward-box" aria-label="Hadiah ronde">
              <div class="sf-arc-reward-item coins">${svgIcon('coin')} +${rewardPayload.coins} Koin</div>
              <div class="sf-arc-reward-item xp">${svgIcon('xp')} +${rewardPayload.xp} XP</div>
            </div>
            <div class="sf-arc-modal-actions">
              <button type="button" class="sf-arc-btn sf-arc-btn-primary" data-ov="replay">
                ${svgIcon('play')} Main Lagi
              </button>
              <div class="sf-arc-modal-row">
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="hub">Pilih Permainan</button>
                <button type="button" class="sf-arc-btn sf-arc-btn-sm" data-ov="exit">Ke Rumah</button>
              </div>
            </div>
          </div>
        </div>
      `;

      overlaySlotEl.querySelector('[data-ov="replay"]').addEventListener('click', () => {
        clearOverlay();
        activeGameCtrl?.restart();
      });
      overlaySlotEl.querySelector('[data-ov="hub"]').addEventListener('click', () => {
        audio.playClick();
        renderHub();
      });
      overlaySlotEl.querySelector('[data-ov="exit"]').addEventListener('click', exitToHome);
    }

    activeGameCtrl = factory({
      container: gameMountEl,
      audio,
      actor,
      fur,
      onHudUpdate: updateHud,
      onRoundEnd: handleRoundEnd,
    });

    backBtn.addEventListener('click', () => {
      audio.playClick();
      renderHub();
    });

    soundBtn.addEventListener('click', () => {
      const enabled = audio.toggle();
      soundBtn.setAttribute('aria-pressed', String(enabled));
      soundBtn.innerHTML = svgIcon(enabled ? 'sound-on' : 'sound-off');
    });

    pauseBtn.addEventListener('click', () => {
      audio.playClick();
      if (overlayState === 'paused') {
        clearOverlay();
        activeGameCtrl?.resume();
      } else if (overlayState === 'none') {
        showPauseOverlay();
      }
    });

    activeGameCtrl._showPause = showPauseOverlay;
    activeGameCtrl._resumeFromKey = () => {
      clearOverlay();
      activeGameCtrl?.resume();
    };
    activeGameCtrl._startFromKey = () => {
      clearOverlay();
      activeGameCtrl?.start();
    };

    showReadyOverlay();
  }

  // ===================== GLOBAL LISTENERS =====================
  function onGlobalKeyDown(e) {
    if (unmounted) return;
    if (e.code === 'Escape') {
      e.preventDefault();
      if (activeScreen === 'hub') {
        exitToHome();
      } else if (overlayState === 'none') {
        activeGameCtrl?._showPause?.();
      } else if (overlayState === 'paused') {
        audio.playClick();
        activeGameCtrl?._resumeFromKey?.();
      } else if (overlayState === 'ready') {
        audio.playClick();
        renderHub();
      }
      return;
    }

    if (e.code === 'KeyP' && activeScreen === 'game') {
      e.preventDefault();
      if (overlayState === 'none') {
        audio.playClick();
        activeGameCtrl?._showPause?.();
      } else if (overlayState === 'paused') {
        audio.playClick();
        activeGameCtrl?._resumeFromKey?.();
      }
      return;
    }

    if ((e.code === 'Enter' || e.code === 'Space') && activeScreen === 'game') {
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'BUTTON') return;
      if (overlayState === 'ready') {
        e.preventDefault();
        activeGameCtrl?._startFromKey?.();
      }
    }
  }

  function onVisibilityChange() {
    if (unmounted) return;
    if (document.hidden && activeScreen === 'game' && overlayState === 'none' && activeGameCtrl?.isPlaying?.()) {
      activeGameCtrl._showPause?.();
    }
  }

  window.addEventListener('keydown', onGlobalKeyDown);
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Mulai di menu pilihan
  renderHub();

  // Fungsi cleanup sinkron & idempoten
  return function cleanup() {
    if (unmounted) return;
    unmounted = true;

    if (mascotTimer) {
      clearTimeout(mascotTimer);
      mascotTimer = null;
    }

    stopActiveGame();
    window.removeEventListener('keydown', onGlobalKeyDown);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    audio.destroy();
    actor.destroy();

    if (root.parentNode === host) {
      host.removeChild(root);
    }
    if (styleEl.parentNode === host) {
      host.removeChild(styleEl);
    }
    host.classList.remove('sf-arc-host');
  };
}

export default mountArcade;
