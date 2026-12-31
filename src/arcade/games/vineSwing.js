import { drawBananaCanvas, drawSoftronCanvas } from '../art.js';

/**
 * Mini-game: Ayun Liana (ayun-liana)
 * Real pendulum physics! Softron swings from vine to vine across a sunlit
 * misty jungle canopy, launching with true tangential momentum to grab
 * curved banana trails and golden high-arc bonuses.
 */

const ROUND_DURATION = 60;
const MAX_HEARTS = 3;
const MAX_PARTICLES = 50;
const DEFAULT_GRAVITY = 1180;
const DEFAULT_DAMPING = 0.08;
const AIR_GRAVITY = 760;
const MAX_PENDULUM_ANGLE = Math.PI * 0.48;
const HAND_OFFSET_AT_SCALE_1 = 32;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Advances a nonlinear pendulum by dt seconds using sub-stepped semi-implicit Euler.
 * theta = 0 hangs straight down; positive theta swings forward (right).
 */
export function stepPendulum(
  { theta = 0, omega = 0, length = 160, gravity = DEFAULT_GRAVITY, damping = DEFAULT_DAMPING, pump = 0 },
  dt
) {
  if (!Number.isFinite(dt) || dt <= 0) {
    return { theta, omega };
  }
  const safeLength = Math.max(20, Number.isFinite(length) ? length : 160);
  const steps = Math.max(1, Math.ceil(dt / 0.016));
  const h = dt / steps;

  let nextTheta = theta;
  let nextOmega = omega;

  for (let i = 0; i < steps; i++) {
    const alpha = -(gravity / safeLength) * Math.sin(nextTheta) - damping * nextOmega + pump;
    nextOmega += alpha * h;
    nextTheta += nextOmega * h;

    if (nextTheta > MAX_PENDULUM_ANGLE) {
      nextTheta = MAX_PENDULUM_ANGLE;
      if (nextOmega > 0) nextOmega = 0;
    } else if (nextTheta < -MAX_PENDULUM_ANGLE) {
      nextTheta = -MAX_PENDULUM_ANGLE;
      if (nextOmega < 0) nextOmega = 0;
    }
  }

  return { theta: nextTheta, omega: nextOmega };
}

/**
 * Computes world position of a pendulum bob hanging from (anchorX, anchorY).
 */
export function pendulumPosition(anchorX, anchorY, length, theta) {
  return {
    x: anchorX + Math.sin(theta) * length,
    y: anchorY + Math.cos(theta) * length,
  };
}

/**
 * Computes linear tangential velocity when letting go of a swinging vine.
 */
export function computeReleaseVelocity({ theta = 0, omega = 0, length = 160, boost = 1.08 }) {
  const tangential = omega * length * boost;
  const vx = Math.cos(theta) * tangential;
  const vy = -Math.sin(theta) * tangential;
  return {
    vx: vx || 0,
    vy: vy || 0,
  };
}

/**
 * Finds the nearest grabbable vine ahead/around Softron within maxRange.
 * Excludes player.lastVineId briefly while lastVineCooldown is unset or > 0.
 */
export function findGrabbableVine(player, vines, maxRange = 175) {
  if (!player || !Array.isArray(vines) || vines.length === 0) return null;

  const px = player.x ?? 0;
  const py = player.y ?? 0;
  const range = Math.max(1, maxRange);
  const excludeLast =
    player.lastVineId !== undefined &&
    player.lastVineId !== null &&
    (player.lastVineCooldown === undefined || player.lastVineCooldown > 0);

  let bestVine = null;
  let bestDist = Infinity;
  let bestGrabX = -Infinity;

  for (let i = 0; i < vines.length; i++) {
    const vine = vines[i];
    if (!vine) continue;
    if (excludeLast && vine.id === player.lastVineId) continue;

    const ax = vine.anchorX ?? vine.x ?? 0;
    const ay = vine.anchorY ?? vine.y ?? 0;
    const len = Math.max(0, vine.length ?? 0);
    const th = vine.theta ?? 0;

    let gx = ax;
    let gy = ay;
    if (len > 0) {
      const tip = pendulumPosition(ax, ay, len, th);
      // Closest point along the lower grabbable 65% of the vine
      const sx = ax + (tip.x - ax) * 0.35;
      const sy = ay + (tip.y - ay) * 0.35;
      const dx = tip.x - sx;
      const dy = tip.y - sy;
      const segLenSq = dx * dx + dy * dy;
      const t = segLenSq > 0.001 ? clamp(((px - sx) * dx + (py - sy) * dy) / segLenSq, 0, 1) : 1;
      gx = sx + dx * t;
      gy = sy + dy * t;
    }

    // Ignore vines far behind Softron
    if (gx < px - range * 0.55) continue;

    const dist = Math.hypot(px - gx, py - gy);
    if (dist > range) continue;

    if (dist < bestDist - 0.5 || (Math.abs(dist - bestDist) <= 0.5 && gx > bestGrabX)) {
      bestDist = dist;
      bestVine = vine;
      bestGrabX = gx;
    }
  }

  return bestVine;
}

export function createVineSwingGame({ container, audio, actor, onHudUpdate, onRoundEnd }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sf-arc-canvas';
  canvas.setAttribute('aria-label', 'Arena permainan Ayun Liana');

  const hint = document.createElement('div');
  hint.className = 'sf-arc-hint-chip';
  hint.textContent = 'Tahan layar / Spasi untuk pegang liana, lepas untuk meluncur!';

  const touchBar = document.createElement('div');
  touchBar.className = 'sf-arc-touch-bar';
  touchBar.style.justifyContent = 'flex-end';
  touchBar.style.bottom = '44px';
  touchBar.innerHTML = `
    <button type="button" class="sf-arc-touch-pad" data-act="grab" aria-label="Tahan untuk pegang liana">🌿 Pegang</button>
  `;

  container.innerHTML = '';
  container.appendChild(canvas);
  container.appendChild(hint);
  container.appendChild(touchBar);

  const ctx = canvas.getContext('2d');
  const grabBtn = touchBar.querySelector('[data-act="grab"]');

  let width = 800;
  let height = 460;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let destroyed = false;
  let state = 'ready'; // 'ready' | 'playing' | 'paused' | 'ended'
  let roundReported = false;

  // Round state
  let score = 0;
  let hearts = MAX_HEARTS;
  let timeLeft = ROUND_DURATION;
  let combo = 0;
  let bestCombo = 0;
  let bananas = 0;
  let vinesGrabbed = 0;
  let elapsed = 0;
  let shakeTime = 0;
  let cameraX = 0;
  let nextVineId = 1;

  // Cached HUD values to avoid unnecessary DOM writes every frame
  let lastHudKey = '';

  // Input flags tracked independently to avoid stuck states across devices
  let canvasHeld = false;
  let btnHeld = false;
  let keyHeld = false;
  let activePointerId = null;
  let btnPointerId = null;
  let autoHoldOnVine = true;

  const isInputHeld = () => canvasHeld || btnHeld || keyHeld;
  const reducedMotion = () =>
    typeof document !== 'undefined' && Boolean(document.body?.classList?.contains('reduced'));

  // World entities
  let vines = [];
  let collectibles = [];
  let particles = [];
  let popups = [];
  let trail = [];

  // Softron physics & animation state
  const player = {
    x: 240,
    y: 220,
    vx: 0,
    vy: 0,
    facing: 1,
    attachedVine: null,
    ropeLength: 165,
    lastVineId: null,
    lastVineCooldown: 0,
    invulnTimer: 0,
    hurtTimer: 0,
    mood: 'happy',
    moodTimer: 0,
    swingPhase: 0,
    scaleX: 1,
    scaleY: 1,
    blinkTimer: 2.3,
    isBlinking: false,
  };

  function actorScale() {
    return clamp(height / 470, 0.72, 0.96);
  }

  function grabRange() {
    return clamp(Math.min(width, height) * 0.34, 118, 168);
  }

  function syncGrabButtonVisual() {
    if (!grabBtn) return;
    const active = isInputHeld();
    grabBtn.style.background = active ? '#FFE08A' : '';
    grabBtn.textContent = active ? '🌿 Lepas!' : '🌿 Pegang';
  }

  function emitHud(force = false) {
    const roundedTime = Math.max(0, Math.ceil(timeLeft));
    const key = `${score}|${hearts}|${roundedTime}|${combo}|${bananas}`;
    if (!force && key === lastHudKey) return;
    lastHudKey = key;
    onHudUpdate({
      score,
      hearts,
      maxHearts: MAX_HEARTS,
      timeLeft: roundedTime,
      combo,
      extraLabel: `🍌 ${bananas}`,
    });
  }

  function addPopup(x, y, text, color = '#0D8D7F') {
    popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
    if (popups.length > 16) popups.shift();
  }

  function spawnParticles(x, y, color, count = 8, spread = 130) {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_PARTICLES) particles.shift();
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
      const spd = 45 + Math.random() * spread;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        r: 2.8 + Math.random() * 3.6,
        color,
        life: 0.35 + Math.random() * 0.28,
        maxLife: 0.63,
      });
    }
  }

  function makeVine(anchorX, difficulty) {
    const id = nextVineId++;
    const baseLen = height * (0.41 - difficulty * 0.06);
    const lengthJitter = (Math.random() - 0.5) * height * 0.08;
    const length = clamp(baseLen + lengthJitter, Math.max(105, height * 0.29), Math.min(225, height * 0.45));
    const anchorY = clamp(height * (0.04 + Math.random() * 0.06), 14, 48);

    const canMove = id > 4 && Math.random() < 0.22 + difficulty * 0.26;
    const moveAmp = canMove ? 18 + Math.random() * (14 + difficulty * 12) : 0;
    const moveFreq = canMove ? 1.15 + Math.random() * 0.65 : 0;

    return {
      id,
      baseAnchorX: anchorX,
      anchorX,
      anchorY,
      length,
      theta: (Math.random() - 0.5) * 0.22,
      omega: 0,
      swayAmp: 0.08 + Math.random() * (0.1 + difficulty * 0.08),
      swayFreq: 1.3 + Math.random() * 0.65,
      swayPhase: Math.random() * Math.PI * 2,
      moveAmp,
      moveFreq,
      movePhase: Math.random() * Math.PI * 2,
      grabbedBefore: false,
      leafOffsets: [0.22, 0.48, 0.72, 0.88].map((t, idx) => ({
        t,
        side: idx % 2 === 0 ? 1 : -1,
        size: 6 + (idx % 2) * 2.5,
      })),
    };
  }

  function spawnBananaArc(prevVine, nextVine, difficulty) {
    const startX = prevVine.baseAnchorX + 52;
    const endX = nextVine.baseAnchorX - 48;
    const span = endX - startX;
    if (span < 65) return;

    const count = span > 175 ? 4 : 3;
    const baseY = clamp(
      (prevVine.anchorY + prevVine.length + nextVine.anchorY + nextVine.length) * 0.5 - height * 0.05,
      height * 0.28,
      height * 0.62
    );
    const arcLift = clamp(height * (0.12 + difficulty * 0.06), 38, 86);
    const goldenArc = Math.random() < 0.28 + difficulty * 0.14;

    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0.5 : i / (count - 1);
      const parabola = 4 * frac * (1 - frac); // 0 at ends, 1 at center
      const isCenter = i === Math.floor(count / 2);
      const golden = goldenArc && isCenter;
      collectibles.push({
        x: startX + span * frac,
        y: clamp(baseY - parabola * arcLift - (golden ? 16 : 0), 58, height - 86),
        r: golden ? 18 : 14,
        golden,
        bob: i * 0.75 + Math.random(),
      });
    }

    // Extra high-arc golden banana to reward big upswing launches
    if (!goldenArc && Math.random() < 0.22 + difficulty * 0.16) {
      collectibles.push({
        x: (prevVine.baseAnchorX + nextVine.baseAnchorX) * 0.5,
        y: clamp(height * 0.22, 54, height * 0.34),
        r: 18,
        golden: true,
        bob: Math.random() * Math.PI * 2,
      });
    }
  }

  function ensureVinesAhead() {
    const progress = clamp(1 - timeLeft / ROUND_DURATION, 0, 1);
    const scaleW = clamp(width / 640, 0.78, 1.08);
    const horizon = cameraX + width * 1.75;

    while (vines.length === 0 || vines[vines.length - 1].baseAnchorX < horizon) {
      const prev = vines[vines.length - 1];
      const spacingMin = (205 + progress * 48) * scaleW;
      const spacingMax = (255 + progress * 68) * scaleW;
      const nextX = prev
        ? prev.baseAnchorX + spacingMin + Math.random() * (spacingMax - spacingMin)
        : Math.max(150, width * 0.34);

      const vine = makeVine(nextX, progress);
      vines.push(vine);
      if (prev) {
        spawnBananaArc(prev, vine, progress);
      }
    }

    // Prune far-behind vines & collectibles
    const cutoff = cameraX - 320;
    while (vines.length > 4 && vines[0].baseAnchorX < cutoff && vines[0] !== player.attachedVine) {
      vines.shift();
    }
    for (let i = collectibles.length - 1; i >= 0; i--) {
      if (collectibles[i].x < cutoff) collectibles.splice(i, 1);
    }
  }

  function syncPlayerToAttachedVine() {
    const v = player.attachedVine;
    if (!v) return;
    const grip = pendulumPosition(v.anchorX, v.anchorY, player.ropeLength, v.theta);
    const offset = HAND_OFFSET_AT_SCALE_1 * actorScale();
    player.x = grip.x + Math.sin(v.theta) * offset;
    player.y = grip.y + Math.cos(v.theta) * offset;
  }

  function resetState() {
    score = 0;
    hearts = MAX_HEARTS;
    timeLeft = ROUND_DURATION;
    combo = 0;
    bestCombo = 0;
    bananas = 0;
    vinesGrabbed = 0;
    elapsed = 0;
    shakeTime = 0;
    nextVineId = 1;
    roundReported = false;
    lastHudKey = '';

    canvasHeld = false;
    btnHeld = false;
    keyHeld = false;
    activePointerId = null;
    btnPointerId = null;
    autoHoldOnVine = true;

    vines = [];
    collectibles = [];
    particles = [];
    popups = [];
    trail = [];

    // Create first vine right in view so the player feels the swing immediately
    const firstX = clamp(width * 0.34, 130, 290);
    const firstVine = makeVine(firstX, 0);
    firstVine.anchorY = clamp(height * 0.06, 18, 36);
    firstVine.length = clamp(height * 0.4, 126, 192);
    firstVine.moveAmp = 0;
    firstVine.theta = -0.56;
    firstVine.omega = 1.58;
    firstVine.grabbedBefore = true;
    vines.push(firstVine);

    cameraX = Math.max(0, firstX - width * 0.34);

    player.attachedVine = firstVine;
    player.ropeLength = firstVine.length;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.lastVineId = null;
    player.lastVineCooldown = 0;
    player.invulnTimer = 0;
    player.hurtTimer = 0;
    player.mood = 'happy';
    player.moodTimer = 0;
    player.swingPhase = 0;
    player.scaleX = 1;
    player.scaleY = 1;

    syncPlayerToAttachedVine();
    ensureVinesAhead();
    syncGrabButtonVisual();
    emitHud(true);
  }

  function grabVine(vine) {
    if (!vine) return;
    const handOffset = HAND_OFFSET_AT_SCALE_1 * actorScale();
    const handX = player.x;
    const handY = player.y - handOffset;
    const dx = handX - vine.anchorX;
    const dy = Math.max(24, handY - vine.anchorY);
    const minLen = Math.max(68, vine.length * 0.52);
    const ropeLen = clamp(Math.hypot(dx, dy), minLen, vine.length);
    const theta = clamp(Math.atan2(dx, dy), -1.32, 1.32);

    // Project linear velocity onto pendulum tangent for true momentum transfer
    const vTan = player.vx * Math.cos(theta) - player.vy * Math.sin(theta);
    let omega = clamp(vTan / ropeLen, -3.4, 3.6);
    if (omega < 0.75 && theta < 0.25) {
      omega = Math.max(omega, 1.25);
    }

    vine.theta = theta;
    vine.omega = omega;
    player.attachedVine = vine;
    player.ropeLength = ropeLen;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.scaleX = 0.86;
    player.scaleY = 1.15;
    autoHoldOnVine = false;

    const grip = pendulumPosition(vine.anchorX, vine.anchorY, ropeLen, theta);
    syncPlayerToAttachedVine();

    audio?.playGrab?.();
    spawnParticles(grip.x, grip.y, '#8AE06C', 8, 95);

    if (!vine.grabbedBefore) {
      vine.grabbedBefore = true;
      vinesGrabbed += 1;
      combo += 1;
      if (combo > bestCombo) bestCombo = combo;
      const pts = 15 + Math.min(35, (combo - 1) * 5);
      score += pts;
      player.mood = combo >= 3 ? 'excited' : 'happy';
      player.moodTimer = 0.45;
      const label = combo >= 3 ? `Kombo x${combo}! +${pts}` : `Ayun! +${pts}`;
      addPopup(grip.x, grip.y - 24, label, combo >= 3 ? '#CF8710' : '#0D8D7F');
      emitHud();
    }
  }

  function releaseVine() {
    const v = player.attachedVine;
    if (!v) return;

    const forwardUpswing = v.theta > 0.06 && v.omega > 0.3;
    const boost = forwardUpswing ? 1.18 : 1.08;
    const vel = computeReleaseVelocity({
      theta: v.theta,
      omega: v.omega,
      length: player.ropeLength,
      boost,
    });

    let vx = vel.vx;
    let vy = vel.vy;

    // Joyful forward upswing lift so arcs feel generous and heroic
    if (v.omega > 0.25 && v.theta > -0.22) {
      vx = Math.max(vx, 225);
      if (v.theta > 0.04) {
        vy = Math.min(vy, -150);
      }
    }

    player.vx = clamp(vx, -420, 680);
    player.vy = clamp(vy, -540, 520);
    player.facing = player.vx < -140 ? -1 : 1;
    player.lastVineId = v.id;
    player.lastVineCooldown = 0.32;
    player.attachedVine = null;
    autoHoldOnVine = false;
    player.scaleX = 1.16;
    player.scaleY = 0.86;

    const pitch = clamp(0.88 + Math.abs(v.omega) * 0.16, 0.85, 1.35);
    audio?.playSwish?.(pitch);
    spawnParticles(player.x, player.y, '#FFF2B2', 7, 110);
  }

  function rescuePlayer() {
    hearts = Math.max(0, hearts - 1);
    combo = 0;
    audio?.playHurt?.();
    shakeTime = reducedMotion() ? 0 : 0.32;
    spawnParticles(player.x, height - 18, '#5AD17A', 12, 150);
    emitHud(true);

    if (hearts <= 0) {
      finishRound('hearts');
      return;
    }

    // Pick the nearest vine ahead of Softron (or create a fresh one)
    let rescueVine = null;
    for (let i = 0; i < vines.length; i++) {
      const v = vines[i];
      if (v.baseAnchorX >= player.x - 40) {
        rescueVine = v;
        break;
      }
    }
    if (!rescueVine) {
      rescueVine = makeVine(player.x + 110, clamp(1 - timeLeft / ROUND_DURATION, 0, 1));
      vines.push(rescueVine);
    }

    rescueVine.grabbedBefore = true;
    rescueVine.theta = -0.48;
    rescueVine.omega = 1.48;
    player.attachedVine = rescueVine;
    player.ropeLength = rescueVine.length;
    player.vx = 0;
    player.vy = 0;
    player.facing = 1;
    player.lastVineId = null;
    player.lastVineCooldown = 0;
    player.invulnTimer = 1.5;
    player.hurtTimer = 0.65;
    player.mood = 'hurt';
    player.moodTimer = 0.65;
    player.scaleX = 1.15;
    player.scaleY = 0.85;
    // Stay safely hanging until player presses & releases (if not currently holding)
    autoHoldOnVine = !isInputHeld();
    trail = [];

    syncPlayerToAttachedVine();
    addPopup(player.x, player.y - 44, 'Hati-hati! -1 Hati', '#D94A36');
  }

  function finishRound(reason) {
    if (roundReported || destroyed) return;
    roundReported = true;
    state = 'ended';
    stopLoop();
    emitHud(true);

    const stars = score >= 450 ? 3 : score >= 240 ? 2 : score >= 90 ? 1 : 0;
    const won = reason === 'time' && stars >= 1;
    if (won) {
      audio?.playVictory?.();
    } else {
      audio?.playGameOver?.();
    }

    const summary =
      reason === 'hearts'
        ? `Softron berayun ${vinesGrabbed} liana dan memetik ${bananas} pisang (kombo terbaik x${Math.max(1, bestCombo)}).`
        : `Waktu habis! Softron berayun ${vinesGrabbed} liana dan memetik ${bananas} pisang (kombo terbaik x${Math.max(1, bestCombo)})!`;

    onRoundEnd({ score, stars, summary, won });
  }

  function onHoldStart() {
    if (state !== 'playing') return;
    audio?.unlock?.();
    syncGrabButtonVisual();
    if (player.attachedVine) {
      autoHoldOnVine = false;
      return;
    }
    const candidate = findGrabbableVine(player, vines, grabRange());
    if (candidate) {
      grabVine(candidate);
    }
  }

  function onHoldEnd() {
    syncGrabButtonVisual();
    if (state !== 'playing') return;
    if (player.attachedVine && !autoHoldOnVine) {
      releaseVine();
    }
  }

  function update(dt) {
    elapsed += dt;
    timeLeft = Math.max(0, timeLeft - dt);
    if (timeLeft <= 0) {
      finishRound('time');
      return;
    }

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.hurtTimer > 0) player.hurtTimer = Math.max(0, player.hurtTimer - dt);
    if (player.lastVineCooldown > 0) player.lastVineCooldown = Math.max(0, player.lastVineCooldown - dt);

    if (player.moodTimer > 0) {
      player.moodTimer -= dt;
      if (player.moodTimer <= 0) player.mood = 'happy';
    }

    // Blink cycle
    player.blinkTimer -= dt;
    if (player.blinkTimer <= 0) {
      player.isBlinking = !player.isBlinking;
      player.blinkTimer = player.isBlinking ? 0.12 : 2.2 + Math.random() * 2.1;
    }

    // Recover squash & stretch smoothly
    player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 11);
    player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 11);

    // Update all vines (gliding anchors + gentle idle sway)
    for (let i = 0; i < vines.length; i++) {
      const v = vines[i];
      if (v.moveAmp > 0) {
        v.anchorX = v.baseAnchorX + Math.sin(elapsed * v.moveFreq + v.movePhase) * v.moveAmp;
      } else {
        v.anchorX = v.baseAnchorX;
      }
      if (v !== player.attachedVine) {
        const targetIdle = Math.sin(elapsed * v.swayFreq + v.swayPhase) * v.swayAmp;
        // Blend smoothly back toward gentle breeze sway after Softron lets go
        const stepped = stepPendulum(
          { theta: v.theta, omega: v.omega, length: v.length, gravity: DEFAULT_GRAVITY * 0.65, damping: 1.4, pump: 0 },
          dt
        );
        v.theta = stepped.theta + (targetIdle - stepped.theta) * Math.min(1, dt * 2.4);
        v.omega = stepped.omega * Math.max(0, 1 - dt * 1.5);
      }
    }

    // Update Softron pendulum or airborne flight
    if (player.attachedVine) {
      const v = player.attachedVine;
      let pump = 0;
      const activelyHolding = isInputHeld();
      if (Math.abs(v.omega) < 0.55 && Math.abs(v.theta) < 0.25) {
        pump = 2.2;
      } else if (v.omega >= 0 && v.theta < 1.05) {
        pump = activelyHolding ? 1.55 : 0.95;
      } else if (v.omega < 0 && v.theta > -0.92) {
        pump = activelyHolding ? -0.9 : -0.75;
      }

      const stepped = stepPendulum(
        {
          theta: v.theta,
          omega: v.omega,
          length: player.ropeLength,
          gravity: DEFAULT_GRAVITY,
          damping: DEFAULT_DAMPING,
          pump,
        },
        dt
      );
      v.theta = stepped.theta;
      v.omega = stepped.omega;

      // Gently slide hands slightly toward the full vine length for extra reach
      if (player.ropeLength < v.length) {
        player.ropeLength = Math.min(v.length, player.ropeLength + (v.length - player.ropeLength) * Math.min(1, dt * 1.5));
      }

      player.swingPhase += dt * (3.2 + Math.abs(v.omega) * 1.4);
      syncPlayerToAttachedVine();

      // Release automatically if no longer holding and not in auto-hold safety
      if (!activelyHolding && !autoHoldOnVine) {
        releaseVine();
      }
    } else {
      player.vy += AIR_GRAVITY * dt;
      player.vx *= Math.max(0, 1 - dt * 0.14);
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      player.swingPhase += dt * 4.5;

      // Soft top canopy cushion
      if (player.y < 28) {
        player.y = 28;
        if (player.vy < 0) player.vy *= -0.2;
      }
      // Keep Softron inside left camera edge
      if (player.x < cameraX + 26) {
        player.x = cameraX + 26;
        if (player.vx < 0) player.vx = 0;
      }

      // Record light motion trail when flying fast
      if (!reducedMotion() && Math.hypot(player.vx, player.vy) > 220) {
        trail.push({ x: player.x, y: player.y, life: 0.22, maxLife: 0.22 });
        if (trail.length > 8) trail.shift();
      }

      // Hold-to-grab snags the nearest reachable vine immediately
      if (isInputHeld()) {
        const candidate = findGrabbableVine(player, vines, grabRange());
        if (candidate) {
          grabVine(candidate);
        }
      }

      // Check fall below misty canopy
      if (!player.attachedVine && player.y > height + 38) {
        rescuePlayer();
        if (state !== 'playing') return;
      }
    }

    // Smooth camera tracking with forward lookahead
    const lead = player.attachedVine ? 24 : clamp(player.vx * 0.14, 0, 96);
    const targetCamX = Math.max(0, player.x - width * 0.28 + lead);
    cameraX += (targetCamX - cameraX) * Math.min(1, dt * 6.5);

    ensureVinesAhead();

    // Banana collection
    const hitRadius = 38 * actorScale();
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const c = collectibles[i];
      c.bob += dt * 4.8;
      const cy = c.y + Math.sin(c.bob) * 4.5;
      const dx = player.x - c.x;
      const dy = player.y - cy;
      if (dx * dx + dy * dy < (hitRadius + c.r * 0.55) * (hitRadius + c.r * 0.55)) {
        bananas += 1;
        const pts = c.golden ? 45 : 15 + Math.min(15, Math.floor(combo / 2) * 5);
        score += pts;
        player.mood = 'excited';
        player.moodTimer = c.golden ? 0.6 : 0.35;
        if (c.golden) {
          audio?.playBonus?.();
          spawnParticles(c.x, cy, '#FFE45E', 12, 145);
          addPopup(c.x, cy - 18, `EMAS +${pts}!`, '#CF8710');
        } else {
          audio?.playCatch?.(Math.min(8, combo + 1));
          spawnParticles(c.x, cy, '#FFD13B', 6, 95);
          addPopup(c.x, cy - 14, `+${pts}`, '#0D8D7F');
        }
        collectibles.splice(i, 1);
      }
    }

    // Update trail, particles, popups
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= dt;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 42 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    emitHud();
  }

  function drawBackground() {
    // Golden-teal tropical canopy sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#1D9FA8');
    sky.addColorStop(0.42, '#5ED9C5');
    sky.addColorStop(0.78, '#CFF4C0');
    sky.addColorStop(1, '#FDE9A3');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Warm tropical sun
    const sunX = width * 0.84;
    const sunY = Math.max(46, height * 0.14);
    ctx.fillStyle = 'rgba(255, 236, 150, 0.28)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF0A0';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 27, 0, Math.PI * 2);
    ctx.fill();

    // Soft diagonal sunbeams
    const beamOffset = (cameraX * 0.06) % 280;
    ctx.fillStyle = 'rgba(255, 249, 210, 0.13)';
    for (let x = -280; x < width + 280; x += 280) {
      const bx = x - beamOffset + 120;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 76, 0);
      ctx.lineTo(bx - 64, height);
      ctx.lineTo(bx - 130, height);
      ctx.closePath();
      ctx.fill();
    }

    // Distant misty mountains (parallax 0.10)
    const mtnOff = (cameraX * 0.1) % 360;
    ctx.fillStyle = 'rgba(34, 148, 138, 0.36)';
    ctx.beginPath();
    ctx.moveTo(-360, height);
    for (let x = -360; x <= width + 360; x += 180) {
      const peakX = x - mtnOff;
      const peakY = height * 0.52 + ((Math.round(x / 180) % 2) * 32);
      ctx.lineTo(peakX, peakY);
    }
    ctx.lineTo(width + 360, height);
    ctx.closePath();
    ctx.fill();

    // Closer misty ridge (parallax 0.16)
    const ridgeOff = (cameraX * 0.16) % 300;
    ctx.fillStyle = 'rgba(30, 128, 108, 0.42)';
    for (let x = -300; x < width + 300; x += 300) {
      ctx.beginPath();
      ctx.arc(x - ridgeOff + 150, height * 0.94, 185, Math.PI, 0);
      ctx.fill();
    }

    // Mid-ground sunlit jungle tree trunks & crowns (parallax 0.28)
    const treeSpan = 230;
    const treeOff = (cameraX * 0.28) % treeSpan;
    for (let x = -treeSpan; x < width + treeSpan; x += treeSpan) {
      const tx = x - treeOff + 90;
      const trunkW = 24;
      ctx.fillStyle = 'rgba(92, 58, 36, 0.42)';
      ctx.fillRect(tx - trunkW * 0.5, 0, trunkW, height);
      ctx.fillStyle = 'rgba(155, 108, 62, 0.28)';
      ctx.fillRect(tx + 2, 0, 6, height);

      // Background hanging liana silhouette
      ctx.strokeStyle = 'rgba(33, 122, 78, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx + 46, 0);
      ctx.quadraticCurveTo(tx + 34, height * 0.24, tx + 52, height * 0.42);
      ctx.stroke();

      // Sunlit canopy cluster at top
      ctx.fillStyle = 'rgba(34, 146, 92, 0.42)';
      ctx.beginPath();
      ctx.arc(tx, 18, 66, 0, Math.PI * 2);
      ctx.arc(tx + 54, 12, 52, 0, Math.PI * 2);
      ctx.fill();
    }

    // Deep lush foliage floor & mist (parallax 0.50)
    const bushSpan = 160;
    const bushOff = (cameraX * 0.5) % bushSpan;
    ctx.fillStyle = '#238C5C';
    for (let x = -bushSpan; x < width + bushSpan; x += bushSpan) {
      ctx.beginPath();
      ctx.arc(x - bushOff + 80, height + 18, 72, Math.PI, 0);
      ctx.fill();
    }

    const mist = ctx.createLinearGradient(0, height - 92, 0, height);
    mist.addColorStop(0, 'rgba(214, 248, 224, 0)');
    mist.addColorStop(0.55, 'rgba(202, 244, 214, 0.34)');
    mist.addColorStop(1, 'rgba(25, 102, 74, 0.52)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, height - 92, width, 92);

    const fgBushSpan = 128;
    const fgBushOff = (cameraX * 0.72) % fgBushSpan;
    ctx.fillStyle = '#1C734B';
    for (let x = -fgBushSpan; x < width + fgBushSpan; x += fgBushSpan) {
      ctx.beginPath();
      ctx.arc(x - fgBushOff + 64, height + 24, 48, Math.PI, 0);
      ctx.fill();
    }
  }

  function drawForegroundTopLeaves() {
    const leafSpan = 170;
    const off = (cameraX * 0.88) % leafSpan;
    const breeze = Math.sin(elapsed * 2.1) * 4;
    for (let x = -leafSpan; x < width + leafSpan; x += leafSpan) {
      const lx = x - off + 50;
      ctx.fillStyle = '#299F5E';
      ctx.beginPath();
      ctx.ellipse(lx, 6, 44, 16, 0.14 + breeze * 0.01, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#48C46F';
      ctx.beginPath();
      ctx.ellipse(lx + 42, 4, 34, 13, -0.18 - breeze * 0.01, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawVine(v, isTarget, isNextPreview) {
    const ax = v.anchorX - cameraX;
    const ay = v.anchorY;
    if (ax < -180 || ax > width + 180) return;

    const isAttached = v === player.attachedVine;
    const tipWorld = pendulumPosition(v.anchorX, v.anchorY, v.length, v.theta);
    const tipX = tipWorld.x - cameraX;
    const tipY = tipWorld.y;

    // Moving anchor wooden rail indicator
    if (v.moveAmp > 0) {
      const railLeft = v.baseAnchorX - v.moveAmp - cameraX;
      const railRight = v.baseAnchorX + v.moveAmp - cameraX;
      ctx.strokeStyle = '#6E4427';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(railLeft, ay);
      ctx.lineTo(railRight, ay);
      ctx.stroke();

      ctx.fillStyle = '#F7BA2A';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ax, ay, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Compute natural curve control point (slack when idle, slightly bowed taut when held)
    const midX = (ax + tipX) * 0.5;
    const midY = (ay + tipY) * 0.5;
    const perpX = Math.cos(v.theta);
    const perpY = -Math.sin(v.theta);
    const slack = isAttached
      ? clamp(-v.omega * 4.5, -10, 10)
      : Math.sin(elapsed * v.swayFreq + v.swayPhase + 0.9) * 14;
    const ctrlX = midX + perpX * slack;
    const ctrlY = midY + perpY * slack;

    // Vine outline
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3C2719';
    ctx.lineWidth = isAttached ? 8 : 7;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Vine core
    ctx.strokeStyle = isAttached ? '#5BC44F' : '#46A340';
    ctx.lineWidth = isAttached ? 4.8 : 4.2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Vine sunlit highlight
    ctx.strokeStyle = '#97EA75';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(ctrlX + 1.2, ctrlY, tipX, tipY);
    ctx.stroke();

    // Decorative tropical leaves along the quadratic Bezier curve
    for (let i = 0; i < v.leafOffsets.length; i++) {
      const leaf = v.leafOffsets[i];
      const t = leaf.t;
      const omt = 1 - t;
      const lx = omt * omt * ax + 2 * omt * t * ctrlX + t * t * tipX;
      const ly = omt * omt * ay + 2 * omt * t * ctrlY + t * t * tipY;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(-v.theta + leaf.side * 0.65);
      ctx.fillStyle = i % 2 === 0 ? '#4FD068' : '#2EB05C';
      ctx.strokeStyle = '#2F5C30';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(leaf.side * leaf.size, 0, leaf.size, leaf.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Knotted vine grip loop at tip
    ctx.fillStyle = '#7C4B2C';
    ctx.strokeStyle = '#3C2719';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Target grab-ring indicator when reachable
    if (isTarget && !isAttached) {
      const pulse = 1 + Math.sin(elapsed * 10) * 0.12;
      const ringR = 26 * pulse;

      ctx.save();
      ctx.strokeStyle = '#FFE45E';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(tipX, tipY, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = 'rgba(22, 181, 163, 0.9)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 17, 0, Math.PI * 2);
      ctx.stroke();

      if (vinesGrabbed < 3) {
        ctx.font = "800 12px 'Baloo 2', system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#FFF9EE';
        ctx.strokeText('TAHAN!', tipX, tipY + ringR + 14);
        ctx.fillStyle = '#0D8D7F';
        ctx.fillText('TAHAN!', tipX, tipY + ringR + 14);
      }
      ctx.restore();
    } else if (isNextPreview && !isAttached) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 240, 150, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSoftron() {
    const invulnFlash = player.invulnTimer > 0 && Math.floor(player.invulnTimer * 14) % 2 === 0;
    if (invulnFlash) return;

    const scale = actorScale();
    const isHurt = player.hurtTimer > 0;
    const effectiveMood = isHurt
      ? 'hurt'
      : player.moodTimer > 0
        ? player.mood
        : combo >= 3
          ? 'excited'
          : 'happy';

    let drawX;
    let drawY;
    let tilt;
    let pose;
    let anchor;

    if (player.attachedVine) {
      const v = player.attachedVine;
      const grip = pendulumPosition(v.anchorX, v.anchorY, player.ropeLength, v.theta);
      drawX = grip.x - cameraX;
      drawY = grip.y;
      tilt = -v.theta;
      pose = isHurt ? 'shock' : 'hang';
      anchor = 'hands';
    } else {
      drawX = player.x - cameraX;
      drawY = player.y;
      tilt = clamp(player.vy / 1100, -0.42, 0.42) * player.facing;
      pose = isHurt ? 'shock' : 'jump';
      anchor = 'center';
    }

    const opts = {
      x: drawX,
      y: drawY,
      scale,
      tilt,
      facing: player.facing,
      pose,
      mood: effectiveMood,
      phase: player.swingPhase,
      anchor,
      blink: player.isBlinking,
      scaleX: player.scaleX,
      scaleY: player.scaleY,
    };

    if (actor && typeof actor.draw === 'function') {
      actor.draw(ctx, opts);
    } else {
      drawSoftronCanvas(ctx, {
        ...opts,
        y: anchor === 'hands' ? drawY + 40 * scale : drawY,
        airborne: true,
        runPhase: player.swingPhase,
      });
    }
  }

  function render() {
    ctx.save();
    if (shakeTime > 0 && !reducedMotion()) {
      const mag = shakeTime * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();

    // Determine highlighted grabbable vine (or next preview vine while swinging)
    const targetVine = !player.attachedVine ? findGrabbableVine(player, vines, grabRange()) : null;
    let previewVine = null;
    if (!targetVine) {
      const refX = player.attachedVine ? player.attachedVine.anchorX + 30 : player.x + 10;
      for (let i = 0; i < vines.length; i++) {
        if (vines[i] !== player.attachedVine && vines[i].anchorX > refX) {
          previewVine = vines[i];
          break;
        }
      }
    }

    // Vines
    for (let i = 0; i < vines.length; i++) {
      const v = vines[i];
      drawVine(v, v === targetVine, v === previewVine);
    }

    // Bananas & golden bananas
    for (let i = 0; i < collectibles.length; i++) {
      const c = collectibles[i];
      const sx = c.x - cameraX;
      if (sx < -40 || sx > width + 40) continue;
      const sy = c.y + Math.sin(c.bob) * 4.5;
      if (c.golden) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(elapsed * 2.4 + c.bob);
        ctx.strokeStyle = 'rgba(255, 245, 165, 0.85)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(22, 0);
        ctx.moveTo(0, -22);
        ctx.lineTo(0, 22);
        ctx.stroke();
        ctx.restore();
      }
      drawBananaCanvas(ctx, sx, sy, c.r, c.golden, Math.sin(c.bob) * 0.22);
    }

    // Subtle airborne wind trail
    if (!reducedMotion() && trail.length > 0) {
      for (let i = 0; i < trail.length; i++) {
        const t = trail[i];
        const alpha = clamp(t.life / t.maxLife, 0, 1) * 0.35;
        ctx.fillStyle = `rgba(255, 246, 198, ${alpha})`;
        ctx.beginPath();
        ctx.arc(t.x - cameraX, t.y, 6 + (i / trail.length) * 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Softron
    drawSoftron();

    // Opening prompt pill before first launch
    if (state === 'playing' && autoHoldOnVine && vinesGrabbed === 0 && player.attachedVine) {
      const sx = clamp(player.x - cameraX, 110, width - 110);
      const sy = clamp(player.y + 62, 110, height - 88);
      ctx.save();
      ctx.font = "800 14px 'Baloo 2', system-ui, sans-serif";
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFF9EE';
      ctx.strokeText('Tahan lalu lepas untuk meluncur!', sx, sy);
      ctx.fillStyle = '#482b20';
      ctx.fillText('Tahan lalu lepas untuk meluncur!', sx, sy);
      ctx.restore();
    }

    // Foreground top canopy framing
    drawForegroundTopLeaves();

    // Particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - cameraX, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Score & combo popups
    ctx.textAlign = 'center';
    ctx.font = "800 18px 'Baloo 2', system-ui, sans-serif";
    for (let i = 0; i < popups.length; i++) {
      const pop = popups[i];
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFF9EE';
      ctx.strokeText(pop.text, pop.x - cameraX, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x - cameraX, pop.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  function loop(ts) {
    if (destroyed || state !== 'playing') return;
    if (!lastTime) lastTime = ts;
    const dt = Math.min(0.05, Math.max(0, (ts - lastTime) / 1000));
    lastTime = ts;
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
    lastTime = 0;
  }

  function resize() {
    if (destroyed) return;
    const rect = container.getBoundingClientRect();
    width = Math.max(300, Math.floor(rect.width || 800));
    height = Math.max(260, Math.floor(rect.height || 460));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (state === 'ready' && player.attachedVine) {
      syncPlayerToAttachedVine();
    }
    if (state !== 'playing') render();
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
  }
  window.addEventListener('resize', resize);

  const unsubActorReady =
    actor && typeof actor.onReady === 'function'
      ? actor.onReady(() => {
          if (!destroyed && state !== 'playing') render();
        })
      : () => {};

  function onCanvasPointerDown(e) {
    if (e.isPrimary === false) return;
    e.preventDefault();
    const wasHeld = isInputHeld();
    canvasHeld = true;
    activePointerId = e.pointerId;
    canvas.setPointerCapture?.(e.pointerId);
    if (!wasHeld) onHoldStart();
  }

  function onCanvasPointerUp(e) {
    if (!canvasHeld) return;
    if (activePointerId != null && e?.pointerId != null && e.pointerId !== activePointerId) return;
    canvasHeld = false;
    activePointerId = null;
    if (!isInputHeld()) onHoldEnd();
  }

  function onGrabBtnDown(e) {
    e.preventDefault();
    e.stopPropagation();
    const wasHeld = isInputHeld();
    btnHeld = true;
    btnPointerId = e.pointerId;
    grabBtn.setPointerCapture?.(e.pointerId);
    if (!wasHeld) onHoldStart();
  }

  function onGrabBtnUp(e) {
    if (!btnHeld) return;
    if (btnPointerId != null && e?.pointerId != null && e.pointerId !== btnPointerId) return;
    btnHeld = false;
    btnPointerId = null;
    if (!isInputHeld()) onHoldEnd();
  }

  function onKeyDown(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (state === 'playing') e.preventDefault();
      if (e.repeat) return;
      const wasHeld = isInputHeld();
      keyHeld = true;
      if (!wasHeld) onHoldStart();
    }
  }

  function onKeyUp(e) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (!keyHeld) return;
      keyHeld = false;
      if (!isInputHeld()) onHoldEnd();
    }
  }

  function clearInputs() {
    canvasHeld = false;
    btnHeld = false;
    keyHeld = false;
    activePointerId = null;
    btnPointerId = null;
    if (player.attachedVine) {
      autoHoldOnVine = true;
    }
    syncGrabButtonVisual();
  }

  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  window.addEventListener('pointerup', onCanvasPointerUp);
  window.addEventListener('pointercancel', onCanvasPointerUp);
  grabBtn.addEventListener('pointerdown', onGrabBtnDown);
  window.addEventListener('pointerup', onGrabBtnUp);
  window.addEventListener('pointercancel', onGrabBtnUp);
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
      audio?.playStart?.();
      resetState();
      state = 'playing';
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
    },
    pause() {
      if (state === 'playing') {
        state = 'paused';
        stopLoop();
        clearInputs();
      }
    },
    resume() {
      if (state === 'paused' && !destroyed) {
        state = 'playing';
        lastTime = 0;
        rafId = requestAnimationFrame(loop);
      }
    },
    restart() {
      this.start();
    },
    isPlaying() {
      return state === 'playing';
    },
    destroy() {
      destroyed = true;
      stopLoop();
      unsubActorReady();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      window.removeEventListener('pointerup', onCanvasPointerUp);
      window.removeEventListener('pointercancel', onCanvasPointerUp);
      grabBtn.removeEventListener('pointerdown', onGrabBtnDown);
      window.removeEventListener('pointerup', onGrabBtnUp);
      window.removeEventListener('pointercancel', onGrabBtnUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      container.innerHTML = '';
    },
  };
}
