/**
 * CSS terisolasi (scoped via kelas unik .sf-arc-root / .sf-arc-host) untuk modul Arcade Softron.
 * Tema: pulau tropis cerah, panel creamy ivory, teks coklat gelap #482b20,
 * aksen hijau toska & kuning madu, tipografi Baloo 2 & Nunito.
 */

export const ARCADE_CSS = `
.sf-arc-host {
  box-sizing: border-box;
  overflow: hidden;
  user-select: none;
  -webkit-user-select: none;
}

.sf-arc-root,
.sf-arc-root *,
.sf-arc-root *::before,
.sf-arc-root *::after {
  box-sizing: border-box;
}

.sf-arc-root {
  --sf-ivory: #fff9ee;
  --sf-ivory-soft: #fff2db;
  --sf-border: #e5cfa9;
  --sf-ink: #482b20;
  --sf-ink-muted: #7b5645;
  --sf-teal: #16b5a3;
  --sf-teal-dark: #0d8d7f;
  --sf-teal-light: #d7f7f2;
  --sf-honey: #f7ba2a;
  --sf-honey-dark: #cf8710;
  --sf-honey-light: #fff0bf;
  --sf-coral: #ff6f59;
  --sf-coral-dark: #d94a36;
  --sf-leaf: #46be68;
  --sf-shadow: 0 12px 28px rgba(72, 43, 32, 0.14);
  --sf-font-display: 'Baloo 2', 'Fredoka', cursive, system-ui, sans-serif;
  --sf-font-body: 'Nunito', system-ui, -apple-system, sans-serif;

  position: relative;
  width: 100%;
  height: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  font-family: var(--sf-font-body);
  color: var(--sf-ink);
  background:
    radial-gradient(circle at 12% 14%, rgba(255, 241, 173, 0.85) 0%, rgba(255, 241, 173, 0) 32%),
    radial-gradient(circle at 88% 12%, rgba(255, 255, 255, 0.65) 0%, rgba(255, 255, 255, 0) 28%),
    linear-gradient(180deg, #6ee1f5 0%, #a9f2e6 52%, #f9e6b3 100%);
  overflow: hidden;
  padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
}

/* Dekorasi pulau tropis latar belakang */
.sf-arc-root::before,
.sf-arc-root::after {
  content: '';
  position: absolute;
  pointer-events: none;
  z-index: 0;
}

.sf-arc-root::before {
  bottom: -90px;
  left: -10%;
  width: 120%;
  height: 220px;
  border-radius: 50% 50% 0 0;
  background: linear-gradient(180deg, #56c971 0%, #37a55b 100%);
  opacity: 0.35;
}

.sf-arc-root::after {
  top: -40px;
  right: -40px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 224, 102, 0.7) 0%, rgba(255, 224, 102, 0) 70%);
}

.sf-arc-shell {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Tombol orisinal bulat & taktil */
.sf-arc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 2.5px solid var(--sf-ink);
  border-radius: 999px;
  padding: 10px 18px;
  font-family: var(--sf-font-display);
  font-weight: 700;
  font-size: 1rem;
  line-height: 1.1;
  color: var(--sf-ink);
  background: var(--sf-ivory);
  box-shadow: 0 4px 0 var(--sf-ink);
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.15s ease;
  touch-action: manipulation;
  min-height: 44px;
}

.sf-arc-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 5px 0 var(--sf-ink);
}

.sf-arc-btn:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 var(--sf-ink);
}

.sf-arc-btn:focus-visible {
  outline: 3px solid var(--sf-honey);
  outline-offset: 2px;
}

.sf-arc-btn-primary {
  background: linear-gradient(180deg, #ffd661 0%, var(--sf-honey) 100%);
  color: var(--sf-ink);
}

.sf-arc-btn-teal {
  background: linear-gradient(180deg, #32d1be 0%, var(--sf-teal) 100%);
  color: #ffffff;
  text-shadow: 0 1px 0 rgba(72, 43, 32, 0.35);
}

.sf-arc-btn-coral {
  background: linear-gradient(180deg, #ff8c78 0%, var(--sf-coral) 100%);
  color: #ffffff;
  text-shadow: 0 1px 0 rgba(72, 43, 32, 0.3);
}

.sf-arc-btn-leaf {
  background: linear-gradient(180deg, #5ed980 0%, #2eb05d 100%);
  color: #ffffff;
  text-shadow: 0 1px 0 rgba(72, 43, 32, 0.32);
}

.sf-arc-btn-icon {
  padding: 9px 12px;
  min-width: 44px;
}

.sf-arc-btn-sm {
  padding: 7px 14px;
  font-size: 0.92rem;
  min-height: 44px;
}

/* ================= HUB MENU ================= */
.sf-arc-hub {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
  padding: 16px 16px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.sf-arc-hub-inner {
  width: 100%;
  max-width: 1080px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sf-arc-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: var(--sf-ivory);
  border: 2.5px solid var(--sf-ink);
  border-radius: 24px;
  padding: 12px 16px;
  box-shadow: 0 6px 0 rgba(72, 43, 32, 0.16);
}

.sf-arc-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.sf-arc-mascot-btn {
  border: none;
  background: linear-gradient(180deg, #d7f7f2 0%, #fff2c4 100%);
  border: 2px solid var(--sf-ink);
  border-radius: 20px;
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  padding: 2px;
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.sf-arc-mascot-btn:hover {
  transform: scale(1.06) rotate(-3deg);
}

.sf-arc-mascot-btn.is-boing {
  animation: sfArcBounce 0.48s ease;
}

.sf-arc-title-wrap {
  min-width: 0;
}

.sf-arc-title {
  margin: 0;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: clamp(1.25rem, 2.5vw, 1.8rem);
  line-height: 1.1;
  color: var(--sf-ink);
}

.sf-arc-subtitle {
  margin: 2px 0 0;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--sf-ink-muted);
}

.sf-arc-top-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.sf-arc-stats-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 18px;
  background: rgba(255, 249, 238, 0.88);
  border: 2px solid var(--sf-border);
  font-weight: 700;
  font-size: 0.92rem;
}

.sf-arc-pill-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.sf-arc-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--sf-ivory);
  border: 1.8px solid var(--sf-border);
  font-weight: 800;
  font-size: 0.86rem;
  color: var(--sf-ink);
}

.sf-arc-pill-teal {
  background: var(--sf-teal-light);
  border-color: var(--sf-teal);
  color: #0b6b61;
}

.sf-arc-pill-honey {
  background: var(--sf-honey-light);
  border-color: var(--sf-honey);
  color: #7c4d04;
}

.sf-arc-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.sf-arc-card {
  display: flex;
  flex-direction: column;
  background: var(--sf-ivory);
  border: 2.5px solid var(--sf-ink);
  border-radius: 26px;
  padding: 14px;
  box-shadow: 0 7px 0 rgba(72, 43, 32, 0.16);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.sf-arc-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 11px 0 rgba(72, 43, 32, 0.18);
}

.sf-arc-card-art-wrap {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  border: 2px solid var(--sf-ink);
  background: #d8f8ee;
  aspect-ratio: 2 / 1;
}

.sf-arc-card-art {
  width: 100%;
  height: 100%;
  display: block;
}

.sf-arc-card-tag {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 3px 10px;
  border-radius: 999px;
  font-family: var(--sf-font-display);
  font-weight: 700;
  font-size: 0.78rem;
  background: var(--sf-ivory);
  border: 2px solid var(--sf-ink);
  color: var(--sf-ink);
}

.sf-arc-card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 12px 4px 4px;
  gap: 8px;
}

.sf-arc-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sf-arc-card-title {
  margin: 0;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.3rem;
  line-height: 1.15;
}

.sf-arc-stars {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.sf-arc-card-desc {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.4;
  color: var(--sf-ink-muted);
  font-weight: 700;
  flex: 1;
}

.sf-arc-card-record {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--sf-ivory-soft);
  border: 1.8px dashed var(--sf-border);
  border-radius: 14px;
  padding: 8px 11px;
  font-size: 0.85rem;
  font-weight: 800;
}

.sf-arc-card-record span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.sf-arc-card-cta {
  width: 100%;
  margin-top: 4px;
  font-size: 1.05rem;
}

/* ================= STAGE PERMAINAN ================= */
.sf-arc-stage {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 10px 14px 14px;
  gap: 10px;
  overflow: hidden;
}

.sf-arc-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--sf-ivory);
  border: 2.5px solid var(--sf-ink);
  border-radius: 20px;
  padding: 8px 12px;
  box-shadow: 0 5px 0 rgba(72, 43, 32, 0.14);
  flex-shrink: 0;
}

.sf-arc-hud-left,
.sf-arc-hud-center,
.sf-arc-hud-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sf-arc-hud-center {
  flex-wrap: wrap;
  justify-content: center;
}

.sf-arc-hud-game {
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.08rem;
  white-space: nowrap;
}

.sf-arc-metric {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: var(--sf-ivory-soft);
  border: 2px solid var(--sf-border);
  border-radius: 999px;
  padding: 4px 12px;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 0.98rem;
  min-height: 36px;
}

.sf-arc-metric-score {
  background: var(--sf-honey-light);
  border-color: var(--sf-honey);
}

.sf-arc-metric-combo {
  background: var(--sf-teal-light);
  border-color: var(--sf-teal);
  color: #0b6b61;
  transition: transform 0.15s ease;
}

.sf-arc-metric-combo.is-pop {
  transform: scale(1.12);
}

.sf-arc-hearts {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.sf-arc-playwrap {
  position: relative;
  flex: 1;
  min-height: 0;
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  border-radius: 26px;
  border: 3px solid var(--sf-ink);
  background: var(--sf-ivory);
  box-shadow: var(--sf-shadow);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sf-arc-canvas {
  width: 100%;
  height: 100%;
  display: block;
  touch-action: none;
  cursor: pointer;
}

/* Kontrol bantu sentuh untuk aksi */
.sf-arc-touch-bar {
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
  z-index: 4;
}

.sf-arc-touch-pad {
  pointer-events: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 58px;
  min-height: 52px;
  padding: 0 18px;
  border-radius: 999px;
  border: 2.5px solid var(--sf-ink);
  background: rgba(255, 249, 238, 0.88);
  color: var(--sf-ink);
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1rem;
  box-shadow: 0 4px 0 rgba(72, 43, 32, 0.35);
  touch-action: none;
  cursor: pointer;
}

.sf-arc-touch-pad:active {
  transform: translateY(2px);
  background: var(--sf-honey-light);
}

.sf-arc-hint-chip {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: none;
  z-index: 3;
  background: rgba(255, 249, 238, 0.88);
  border: 1.8px solid var(--sf-border);
  border-radius: 999px;
  padding: 4px 12px;
  font-size: 0.78rem;
  font-weight: 800;
  color: var(--sf-ink-muted);
  white-space: nowrap;
  max-width: calc(100% - 12px);
}

/* ================= MEMORI BUAH ================= */
.sf-arc-memory-wrap {
  width: 100%;
  height: 100%;
  container-type: size;
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  justify-items: center;
  padding: 14px;
  gap: 10px;
  background:
    radial-gradient(circle at 18% 18%, rgba(255, 235, 166, 0.7), transparent 40%),
    linear-gradient(180deg, #dcf8f0 0%, #fff7e6 100%);
  overflow: hidden;
}

.sf-arc-memory-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 30px;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.02rem;
  color: #0b756a;
  text-align: center;
  line-height: 1.12;
}

.sf-arc-memory-grid {
  width: 100%;
  height: 100%;
  max-width: min(540px, 115cqh - 100px);
  max-height: min(540px, 100cqw);
  display: grid;
  gap: 10px;
  grid-auto-rows: minmax(0, 1fr);
  place-items: center;
}

.sf-arc-memory-grid.cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.sf-arc-card-tile {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 0;
  max-height: 140px;
  perspective: 800px;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
  touch-action: manipulation;
  outline: none;
}

.sf-arc-card-tile:focus-visible .sf-arc-tile-inner,
.sf-arc-card-tile.is-focused .sf-arc-tile-inner {
  box-shadow: 0 0 0 4px var(--sf-honey), 0 6px 14px rgba(72, 43, 32, 0.16);
}

.sf-arc-tile-inner {
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 18px;
  transform-style: preserve-3d;
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.sf-arc-card-tile.is-flipped .sf-arc-tile-inner,
.sf-arc-card-tile.is-matched .sf-arc-tile-inner {
  transform: rotateY(180deg);
}

.sf-arc-card-tile.is-mismatch .sf-arc-tile-inner {
  animation: sfArcShake 0.38s ease;
}

.sf-arc-card-tile.is-matched .sf-arc-tile-front {
  border-color: var(--sf-teal);
  box-shadow: 0 0 0 3px rgba(22, 181, 163, 0.25);
  animation: sfArcPop 0.35s ease;
}

.sf-arc-tile-face {
  position: absolute;
  inset: 0;
  border-radius: 18px;
  border: 2.5px solid var(--sf-ink);
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 6px;
}

.sf-arc-tile-back {
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.25), transparent 55%),
    linear-gradient(155deg, #24c6b3 0%, #0e9488 100%);
  box-shadow: inset 0 -4px 0 rgba(72, 43, 32, 0.16);
}

.sf-arc-tile-back-emblem {
  width: 54%;
  height: 54%;
  border-radius: 50%;
  background: rgba(255, 249, 238, 0.22);
  border: 2px dashed rgba(255, 249, 238, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sf-arc-tile-front {
  transform: rotateY(180deg);
  background: var(--sf-ivory);
  gap: 2px;
}

.sf-arc-tile-front svg {
  width: 68%;
  height: 68%;
  display: block;
}

.sf-arc-tile-label {
  font-family: var(--sf-font-display);
  font-weight: 700;
  font-size: clamp(0.66rem, 1.5vw, 0.82rem);
  line-height: 1;
  color: var(--sf-ink);
}

.sf-arc-mode-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.sf-arc-mode-chip {
  border: 2px solid var(--sf-ink);
  border-radius: 999px;
  padding: 6px 14px;
  background: var(--sf-ivory);
  color: var(--sf-ink);
  font-family: var(--sf-font-display);
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
}

.sf-arc-mode-chip.is-active {
  background: var(--sf-teal);
  color: #ffffff;
}

/* ================= MODAL / OVERLAY ================= */
.sf-arc-overlay {
  position: absolute;
  inset: 0;
  z-index: 12;
  background: rgba(45, 26, 18, 0.48);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  animation: sfArcFadeIn 0.18s ease;
}

.sf-arc-modal {
  width: 100%;
  max-width: 440px;
  max-height: 100%;
  overflow-y: auto;
  background: var(--sf-ivory);
  border: 3px solid var(--sf-ink);
  border-radius: 28px;
  padding: 20px 22px;
  box-shadow: 0 14px 34px rgba(45, 26, 18, 0.28);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.sf-arc-modal-title {
  margin: 0;
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.55rem;
  line-height: 1.15;
}

.sf-arc-modal-sub {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--sf-ink-muted);
}

.sf-arc-rules-list {
  width: 100%;
  margin: 0;
  padding: 12px 14px 12px 28px;
  text-align: left;
  background: var(--sf-ivory-soft);
  border: 2px solid var(--sf-border);
  border-radius: 18px;
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.45;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sf-arc-result-score {
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 2.3rem;
  line-height: 1;
  color: var(--sf-ink);
}

.sf-arc-record-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  border-radius: 999px;
  background: linear-gradient(180deg, #ffe270 0%, #f7ba2a 100%);
  border: 2px solid var(--sf-ink);
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 0.86rem;
  animation: sfArcBounce 0.55s ease;
}

.sf-arc-reward-box {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.sf-arc-reward-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 18px;
  border: 2px solid var(--sf-border);
  background: var(--sf-ivory-soft);
  font-family: var(--sf-font-display);
  font-weight: 800;
  font-size: 1.12rem;
}

.sf-arc-reward-item.coins {
  background: var(--sf-honey-light);
  border-color: var(--sf-honey);
}

.sf-arc-reward-item.xp {
  background: var(--sf-teal-light);
  border-color: var(--sf-teal);
  color: #0b6b61;
}

.sf-arc-modal-actions {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-top: 4px;
}

.sf-arc-modal-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
}

@keyframes sfArcBounce {
  0% { transform: scale(0.92); }
  45% { transform: scale(1.08); }
  100% { transform: scale(1); }
}

@keyframes sfArcPop {
  0% { transform: rotateY(180deg) scale(1); }
  50% { transform: rotateY(180deg) scale(1.08); }
  100% { transform: rotateY(180deg) scale(1); }
}

@keyframes sfArcShake {
  0%, 100% { transform: rotateY(180deg) translateX(0); }
  25% { transform: rotateY(180deg) translateX(-6px); }
  75% { transform: rotateY(180deg) translateX(6px); }
}

@keyframes sfArcFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* ================= RESPONSIVE ================= */
@media (max-width: 900px) {
  .sf-arc-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .sf-arc-hub {
    padding: 12px 12px 24px;
  }
  .sf-arc-topbar {
    flex-wrap: wrap;
    padding: 10px 12px;
  }
  .sf-arc-top-actions {
    width: 100%;
    justify-content: flex-end;
  }
  .sf-arc-mascot-btn {
    width: 52px;
    height: 52px;
  }
  .sf-arc-grid {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .sf-arc-stage {
    padding: 8px 8px 10px;
    gap: 8px;
  }
  .sf-arc-hud {
    flex-wrap: wrap;
    padding: 7px 10px;
    gap: 8px;
  }
  .sf-arc-hud-center {
    order: 3;
    flex-basis: 100%;
    gap: 4px;
  }
  .sf-arc-metric {
    padding: 3px 7px;
    font-size: 0.88rem;
    min-height: 32px;
  }
  .sf-arc-memory-grid {
    gap: 7px;
  }
  .sf-arc-tile-face {
    border-radius: 14px;
    padding: 4px;
  }
  .sf-arc-hint-chip {
    font-size: 0.72rem;
    padding: 3px 9px;
  }
  .sf-arc-modal {
    padding: 16px;
    border-radius: 22px;
  }
}

@media (max-width: 380px) {
  .sf-arc-hud-game { font-size: 0.91rem; }
  .sf-arc-hud [data-act="pause"] span { display: none; }
  .sf-arc-memory-wrap { padding: 10px; }
  .sf-arc-mode-chip { padding: 6px 9px; }
}

@media (max-width: 900px) {
  .sf-arc-stage:has(.sf-arc-memory-wrap) .sf-arc-metric-combo { display: none; }
  .sf-arc-hint-chip:has(+ .sf-arc-touch-bar) {
    top: 10px;
    bottom: auto;
    width: max-content;
    white-space: normal;
    text-align: center;
  }
}

@media (max-height: 500px) and (orientation: landscape) {
  .sf-arc-hub { padding: 10px 12px 20px; }
  .sf-arc-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  .sf-arc-card { padding: 10px; border-radius: 20px; }
  .sf-arc-card-title { font-size: 1.08rem; }
  .sf-arc-card-desc { font-size: 0.82rem; }
  .sf-arc-stage { padding: 6px; gap: 6px; }
  .sf-arc-hud { padding: 4px 8px; gap: 4px; }
  .sf-arc-hud-game,
  .sf-arc-hud [data-act="pause"] span { display: none; }
  .sf-arc-hud-center { order: 0; flex-basis: auto; gap: 4px; }
  .sf-arc-metric { padding: 3px 6px; font-size: .82rem; min-height: 30px; }
  .sf-arc-touch-bar { bottom: 6px; }
  .sf-arc-touch-pad { min-height: 42px; padding: 0 12px; }
  .sf-arc-hint-chip { display: none; }
  .sf-arc-memory-wrap {
    grid-template-columns: minmax(140px, 30%) 1fr;
    grid-template-rows: 1fr 1fr;
    padding: 8px;
  }
  .sf-arc-mode-row { align-self: end; }
  .sf-arc-memory-banner { align-self: start; font-size: .9rem; }
  .sf-arc-memory-grid {
    grid-column: 2;
    grid-row: 1 / 3;
    max-width: min(100%, 140cqh);
    max-height: 100%;
    gap: 6px;
  }
  .sf-arc-tile-face { padding: 2px; border-radius: 12px; }
  .sf-arc-tile-label { display: none; }
  .sf-arc-tile-front svg { width: 90%; height: 90%; }
}

body.reduced .sf-arc-root *,
body.reduced .sf-arc-root *::before,
body.reduced .sf-arc-root *::after {
  animation-duration: 0.001ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.001ms !important;
}
`;
