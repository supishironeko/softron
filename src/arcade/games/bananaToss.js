import { drawBananaCanvas, drawSoftronCanvas } from '../art.js';

/**
 * Mini-game: Lempar Pisang (lempar-pisang)
 * Slingshot banana tossing with parabolic physics, shifting tropical wind,
 * moving woven baskets, golden bonus rings, and bouncy branch drum trick shots.
 */

const ROUND_DURATION = 60;
const GRAVITY = 820;
const MAX_PULL = 140;
const POWER_SCALE = 7.4;
const MIN_SPEED = 160;
const MAX_ACTIVE_BANANAS = 2;
const MAX_PARTICLES = 50;
const RELOAD_COOLDOWN = 0.24;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function pointToSegmentDistSq(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const lenSq = abx * abx + aby * aby;
  if (lenSq <= 1e-8) {
    const dx = px - ax;
    const dy = py - ay;
    return dx * dx + dy * dy;
  }
  const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
  const cx = ax + abx * t;
  const cy = ay + aby * t;
  const dx = px - cx;
  const dy = py - cy;
  return dx * dx + dy * dy;
}

/**
 * Pure launch velocity calculation from slingshot drag delta.
 * Pulling down-left (dragDx < 0, dragDy > 0) launches up-right (vx > 0, vy < 0).
 */
export function computeLaunchVelocity(
  dragDx,
  dragDy,
  { maxPull = MAX_PULL, powerScale = POWER_SCALE, minSpeed = MIN_SPEED } = {}
) {
  if (!Number.isFinite(dragDx) || !Number.isFinite(dragDy)) {
    return { vx: 0, vy: 0, power: 0, angle: 0 };
  }
  const dist = Math.hypot(dragDx, dragDy);
  if (dist <= 1e-6 || maxPull <= 0) {
    return { vx: 0, vy: 0, power: 0, angle: 0 };
  }

  const clampedPull = Math.min(dist, maxPull);
  const power = clampedPull / maxPull;
  const speed = Math.max(minSpeed, clampedPull * powerScale);
  const ux = -dragDx / dist;
  const uy = -dragDy / dist;
  const vx = ux * speed;
  const vy = uy * speed;
  const angle = Math.atan2(vy, vx);

  return { vx, vy, power, angle };
}

/**
 * Pure parabolic physics step with constant gravity and horizontal wind acceleration.
 */
export function stepProjectile(proj, { gravity = GRAVITY, windAx = 0 } = {}, dt = 0) {
  const safeDt = Number.isFinite(dt) ? dt : 0;
  const vx0 = Number.isFinite(proj.vx) ? proj.vx : 0;
  const vy0 = Number.isFinite(proj.vy) ? proj.vy : 0;
  const x0 = Number.isFinite(proj.x) ? proj.x : 0;
  const y0 = Number.isFinite(proj.y) ? proj.y : 0;
  const rot0 = Number.isFinite(proj.rot) ? proj.rot : 0;
  const vrot = Number.isFinite(proj.vrot) ? proj.vrot : vx0 < 0 ? -7.2 : 7.2;

  const x = x0 + vx0 * safeDt + 0.5 * windAx * safeDt * safeDt;
  const y = y0 + vy0 * safeDt + 0.5 * gravity * safeDt * safeDt;
  const vx = vx0 + windAx * safeDt;
  const vy = vy0 + gravity * safeDt;
  const rot = rot0 + vrot * safeDt;

  return { x, y, vx, vy, rot };
}

/**
 * Pure trajectory sampler for the dotted aim preview arc.
 */
export function sampleTrajectory({
  x = 0,
  y = 0,
  vx = 0,
  vy = 0,
  gravity = GRAVITY,
  windAx = 0,
  steps = 14,
  stepDt = 0.055,
} = {}) {
  const points = [];
  const count = Math.max(0, Math.floor(steps));
  let cur = { x, y, vx, vy, rot: 0 };

  for (let i = 0; i < count; i++) {
    cur = stepProjectile(cur, { gravity, windAx }, stepDt);
    points.push({ x: cur.x, y: cur.y });
  }
  return points;
}

/**
 * Pure basket entry detector.
 * Detects top-down crossing into the basket mouth ('swish' or 'score')
 * versus hitting the left or right rim posts ('rim').
 */
export function checkBasketEntry(prevPos, currPos, basket) {
  if (!prevPos || !currPos || !basket) return null;

  const bx = basket.x;
  const by = basket.y;
  const halfW = Number.isFinite(basket.mouthHalfW)
    ? basket.mouthHalfW
    : Number.isFinite(basket.halfW)
      ? basket.halfW
      : Number.isFinite(basket.width)
        ? basket.width / 2
        : Number.isFinite(basket.mouthWidth)
          ? basket.mouthWidth / 2
          : Number.isFinite(basket.radius)
            ? basket.radius
            : 42;
  const rimR = Number.isFinite(basket.rimRadius) ? basket.rimRadius : 9;
  const ballR = Number.isFinite(currPos.r)
    ? currPos.r
    : Number.isFinite(prevPos.r)
      ? prevPos.r
      : 0;

  // Check top-down plane crossing at y = by
  if (prevPos.y <= by && currPos.y >= by && currPos.y > prevPos.y) {
    const t = (by - prevPos.y) / (currPos.y - prevPos.y);
    const crossX = prevPos.x + (currPos.x - prevPos.x) * t;
    const dx = Math.abs(crossX - bx);
    const swishHalfW = Math.max(8, halfW - rimR - 8);
    const innerEdge = Math.max(swishHalfW, halfW - rimR * 0.35);

    if (dx <= swishHalfW) {
      return currPos.hitRim ? 'score' : 'swish';
    }
    if (dx <= innerEdge) {
      return 'score';
    }
    if (dx <= halfW + rimR + ballR * 0.5) {
      return 'rim';
    }
  }

  // Check direct contact with left or right rim posts
  const hitRadius = rimR + (ballR > 0 ? ballR * 0.85 : 6);
  const hitRadiusSq = hitRadius * hitRadius;
  const leftDistSq = pointToSegmentDistSq(
    bx - halfW,
    by,
    prevPos.x,
    prevPos.y,
    currPos.x,
    currPos.y
  );
  const rightDistSq = pointToSegmentDistSq(
    bx + halfW,
    by,
    prevPos.x,
    prevPos.y,
    currPos.x,
    currPos.y
  );

  if (leftDistSq <= hitRadiusSq || rightDistSq <= hitRadiusSq) {
    return 'rim';
  }

  return null;
}

export function createBananaTossGame({ container, audio, actor, onHudUpdate, onRoundEnd }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sf-arc-canvas';
  canvas.style.touchAction = 'none';
  canvas.setAttribute('aria-label', 'Arena permainan Lempar Pisang');

  const hint = document.createElement('div');
  hint.className = 'sf-arc-hint-chip';
  hint.textContent = 'Tarik ke belakang, bidik, lalu lepas! Atau pakai panah + Spasi';

  container.innerHTML = '';
  container.appendChild(canvas);
  container.appendChild(hint);

  const ctx = canvas.getContext('2d');
  const reducedMotion = () =>
    typeof document !== 'undefined' && document.body?.classList?.contains('reduced');

  let width = 800;
  let height = 480;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let destroyed = false;
  let state = 'ready'; // 'ready' | 'playing' | 'paused' | 'ended'
  let roundReported = false;

  // Layout anchors updated on resize
  let deckY = 374;
  let groundY = 456;
  let softronX = 112;
  let actorScale = 0.92;
  let launchOrigin = { x: 136, y: 324 };

  // Round state
  let score = 0;
  let timeLeft = ROUND_DURATION;
  let elapsed = 0;
  let combo = 0;
  let bestCombo = 0;
  let scoredCount = 0;
  let swishCount = 0;
  let trickCount = 0;
  let reloadTimer = 0;
  let shakeTime = 0;
  let lastHudKey = '';

  // Wind state
  let windAx = 0;
  let targetWindAx = 0;
  let windTimer = 8;

  // Softron visual state
  const softron = {
    pose: 'idle',
    mood: 'happy',
    moodTimer: 0,
    phase: 0,
    throwProgress: 0,
    releaseDecay: 0,
    scaleX: 1,
    scaleY: 1,
    blinkTimer: 2.3,
    isBlinking: false,
  };

  // Pointer slingshot state
  let dragging = false;
  let activePointerId = null;
  let dragStart = { x: 0, y: 0 };
  let dragCurr = { x: 0, y: 0 };
  let lastStretchTick = -1;

  // Keyboard aim state
  const keys = { left: false, right: false, up: false, down: false };
  let keyboardAimActive = false;
  let kbAngle = -0.82; // radians (-47 deg, up-right)
  let kbPower = 0.68;

  // Moving hanging woven basket
  const basket = {
    anchorX: 580,
    anchorY: 250,
    targetAnchorX: 580,
    targetAnchorY: 250,
    x: 580,
    y: 250,
    mouthHalfW: 44,
    rimRadius: 9,
    depth: 50,
    swayPhase: 0,
    swayVel: 0,
    swayOffset: 0,
    bounceY: 0,
    scaleX: 1,
    scaleY: 1,
    golden: false,
    goldenTimer: 0,
    nextGoldenCooldown: 26,
  };

  // Bouncy tropical branch/drum bumper
  const bumper = {
    active: false,
    x: 380,
    y: 220,
    targetY: 220,
    r: 25,
    hitPulse: 0,
    phase: 0,
  };

  // Entities
  let bananas = [];
  let particles = [];
  let popups = [];
  let windLeaves = [];

  function updateLayout() {
    deckY = Math.floor(height * 0.78);
    groundY = height - 20;
    actorScale = clamp(Math.min(width / 760, height / 450), 0.72, 1.02);
    softronX = clamp(Math.floor(width * 0.155), 58, 134);
    launchOrigin = {
      x: softronX + 26 * actorScale,
      y: deckY - 52 * actorScale,
    };

    const baseHalfW = clamp(width * 0.064, 34, 48);
    const progress = clamp(1 - timeLeft / ROUND_DURATION, 0, 1);
    basket.mouthHalfW = baseHalfW * (1 - progress * 0.14);
    basket.depth = Math.round(basket.mouthHalfW * 1.15);

    const minBx = Math.max(softronX + 165, width * 0.56);
    const maxBx = Math.max(minBx + 10, width - basket.mouthHalfW - 34);
    basket.anchorX = clamp(basket.anchorX, minBx, maxBx);
    basket.targetAnchorX = clamp(basket.targetAnchorX, minBx, maxBx);
    basket.anchorY = clamp(basket.anchorY, height * 0.34, deckY - 58);
    basket.targetAnchorY = clamp(basket.targetAnchorY, height * 0.34, deckY - 58);
    basket.x = clamp(basket.x, minBx - 24, maxBx + 18);
    basket.y = clamp(basket.y, height * 0.28, deckY - 52);

    bumper.x = clamp((softronX + basket.targetAnchorX) * 0.5 + 10, softronX + 105, width * 0.54);
    bumper.targetY = clamp(height * 0.44, 128, deckY - 125);
    bumper.y = clamp(bumper.y, 118, deckY - 115);
    bumper.r = clamp(Math.min(width, height) * 0.05, 20, 27);
  }

  function initWindLeaves() {
    windLeaves = [];
    for (let i = 0; i < 7; i++) {
      windLeaves.push({
        x: Math.random() * width,
        y: 55 + Math.random() * Math.max(120, deckY - 90),
        size: 5 + Math.random() * 4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.75 + Math.random() * 0.6,
        hue: i % 2 === 0 ? '#4FD37A' : '#8BE56C',
      });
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
    updateLayout();
    if (windLeaves.length === 0) initWindLeaves();
    if (state !== 'playing') render();
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
  }
  window.addEventListener('resize', resize);

  const unsubscribeActorReady = actor?.onReady?.(() => {
    if (!destroyed && state !== 'playing') {
      render();
    }
  });

  function emitHud(force = false) {
    const secs = Math.ceil(timeLeft);
    const key = `${score}|${secs}|${combo}|${scoredCount}`;
    if (!force && key === lastHudKey) return;
    lastHudKey = key;
    onHudUpdate({
      score,
      hearts: null,
      maxHearts: 0,
      timeLeft: secs,
      combo,
      extraLabel: `🎯 ${scoredCount}`,
    });
  }

  function pickNextBasketTarget(initial = false) {
    const minBx = Math.max(softronX + 165, width * 0.57);
    const maxBx = Math.max(minBx + 14, width - basket.mouthHalfW - 36);
    const minBy = Math.max(122, height * 0.34);
    const maxBy = Math.max(minBy + 24, deckY - 64);

    if (initial) {
      basket.targetAnchorX = minBx + (maxBx - minBx) * 0.48;
      basket.targetAnchorY = minBy + (maxBy - minBy) * 0.58;
      basket.anchorX = basket.targetAnchorX;
      basket.anchorY = basket.targetAnchorY;
      basket.x = basket.anchorX;
      basket.y = basket.anchorY;
      return;
    }

    // Pick a fresh spot noticeably shifted from the previous one
    let nextX = minBx + Math.random() * (maxBx - minBx);
    let nextY = minBy + Math.random() * (maxBy - minBy);
    for (let i = 0; i < 4; i++) {
      if (Math.hypot(nextX - basket.anchorX, nextY - basket.anchorY) > 55) break;
      nextX = minBx + Math.random() * (maxBx - minBx);
      nextY = minBy + Math.random() * (maxBy - minBy);
    }
    basket.targetAnchorX = nextX;
    basket.targetAnchorY = nextY;

    // Place bumper cleanly so direct parabolic arcs stay open
    const midX = (softronX + nextX) * 0.5 + 8;
    bumper.x = clamp(midX, softronX + 108, width * 0.54);
    bumper.targetY = clamp(
      nextY > height * 0.52 ? height * 0.36 : height * 0.56,
      126,
      deckY - 110
    );
  }

  function resetState() {
    score = 0;
    timeLeft = ROUND_DURATION;
    elapsed = 0;
    combo = 0;
    bestCombo = 0;
    scoredCount = 0;
    swishCount = 0;
    trickCount = 0;
    reloadTimer = 0;
    shakeTime = 0;
    roundReported = false;
    lastHudKey = '';

    windAx = 0;
    targetWindAx = 0;
    windTimer = 8.5;

    softron.pose = 'idle';
    softron.mood = 'happy';
    softron.moodTimer = 0;
    softron.phase = 0;
    softron.throwProgress = 0;
    softron.releaseDecay = 0;
    softron.scaleX = 1;
    softron.scaleY = 1;

    dragging = false;
    activePointerId = null;
    lastStretchTick = -1;
    keyboardAimActive = false;
    kbAngle = -0.82;
    kbPower = 0.68;
    keys.left = false;
    keys.right = false;
    keys.up = false;
    keys.down = false;

    bananas = [];
    particles = [];
    popups = [];

    basket.swayPhase = 0;
    basket.swayVel = 0;
    basket.swayOffset = 0;
    basket.bounceY = 0;
    basket.scaleX = 1;
    basket.scaleY = 1;
    basket.golden = false;
    basket.goldenTimer = 0;
    basket.nextGoldenCooldown = 28;

    bumper.active = false;
    bumper.hitPulse = 0;
    bumper.phase = 0;

    updateLayout();
    pickNextBasketTarget(true);
    initWindLeaves();
    emitHud(true);
  }

  function addPopup(x, y, text, color = '#0D8D7F', scale = 1) {
    popups.push({ x, y, text, color, scale, life: 1.05, maxLife: 1.05 });
    if (popups.length > 10) popups.shift();
  }

  function burstParticles(x, y, colors, count = 10) {
    if (reducedMotion()) return;
    const list = Array.isArray(colors) ? colors : [colors];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.45;
      const spd = 65 + Math.random() * 145;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 45,
        r: 3 + Math.random() * 3.8,
        color: list[i % list.length],
        life: 0.42 + Math.random() * 0.25,
        maxLife: 0.67,
      });
    }
    if (particles.length > MAX_PARTICLES) {
      particles.splice(0, particles.length - MAX_PARTICLES);
    }
  }

  function getCurrentAimLaunch() {
    if (dragging) {
      const dx = dragCurr.x - dragStart.x;
      const dy = dragCurr.y - dragStart.y;
      if (Math.hypot(dx, dy) < 10) return null;
      return computeLaunchVelocity(dx, dy, {
        maxPull: MAX_PULL,
        powerScale: POWER_SCALE,
        minSpeed: MIN_SPEED,
      });
    }
    if (keyboardAimActive) {
      const pull = kbPower * MAX_PULL;
      const dx = -Math.cos(kbAngle) * pull;
      const dy = -Math.sin(kbAngle) * pull;
      return computeLaunchVelocity(dx, dy, {
        maxPull: MAX_PULL,
        powerScale: POWER_SCALE,
        minSpeed: MIN_SPEED,
      });
    }
    return null;
  }

  function launchBanana(launch) {
    if (!launch || launch.power <= 0.05) return false;
    if (reloadTimer > 0) return false;
    const activeFlying = bananas.filter((b) => !b.scored && b.groundBounces === 0).length;
    if (activeFlying >= MAX_ACTIVE_BANANAS) return false;

    const bananaR = clamp(Math.min(width, height) * 0.028, 12, 16);
    bananas.push({
      x: launchOrigin.x,
      y: launchOrigin.y,
      vx: launch.vx,
      vy: launch.vy,
      rot: launch.angle * 0.35,
      vrot: (launch.vx >= 0 ? 1 : -1) * (6.2 + launch.power * 4.5),
      r: bananaR,
      golden: basket.golden,
      scored: false,
      hitRim: false,
      bouncedBumper: false,
      rimCooldown: 0,
      bumperCooldown: 0,
      groundBounces: 0,
      fadeTimer: 0,
      maxFade: 0.55,
      inBasketOffsetX: 0,
      inBasketDropY: 0,
      trail: [],
      trailTick: 0,
    });

    reloadTimer = RELOAD_COOLDOWN;
    softron.pose = 'throw';
    softron.throwProgress = 0.9;
    softron.releaseDecay = 0.36;
    softron.scaleX = 1.13;
    softron.scaleY = 0.89;
    audio?.playSwish?.(0.86 + launch.power * 0.42);
    return true;
  }

  function handleBasketScore(b, kind) {
    b.scored = true;
    b.inBasketOffsetX = clamp(b.x - basket.x, -basket.mouthHalfW * 0.5, basket.mouthHalfW * 0.5);
    b.inBasketDropY = 4;
    b.fadeTimer = 0.52;
    b.maxFade = 0.52;

    scoredCount += 1;
    combo += 1;
    if (combo > bestCombo) bestCombo = combo;
    if (kind === 'swish') swishCount += 1;
    if (b.bouncedBumper) trickCount += 1;

    const isGolden = basket.golden;
    const basePts = kind === 'swish' ? 30 : 25;
    const goldenMult = isGolden ? 2 : 1;
    const swishBonus = kind === 'swish' ? 15 : 0;
    const trickBonus = b.bouncedBumper ? 25 : 0;
    const comboBonus = combo >= 2 ? Math.min(25, (combo - 1) * 5) : 0;
    const gained = basePts * goldenMult + swishBonus + trickBonus + comboBonus;
    score += gained;

    // Basket squash & bounce feedback
    basket.bounceY = 13;
    basket.scaleX = 1.16;
    basket.scaleY = 0.85;
    basket.swayVel += clamp(b.vx * 0.0025, -2.4, 2.4);

    // Softron celebrates
    softron.pose = 'win';
    softron.mood = 'excited';
    softron.moodTimer = 0.72;
    softron.scaleX = 0.9;
    softron.scaleY = 1.14;

    if (!reducedMotion() && (isGolden || b.bouncedBumper || kind === 'swish')) {
      shakeTime = 0.14;
    }

    // Audio & celebratory popups
    if (isGolden || b.bouncedBumper) {
      audio?.playBonus?.();
    } else {
      audio?.playCatch?.(combo);
    }

    if (b.bouncedBumper) {
      burstParticles(basket.x, basket.y, ['#FFD43B', '#4CD482', '#FF9F33'], 14);
      addPopup(basket.x, basket.y - 46, `PANTUL +25!`, '#C97B0C', 1.12);
      addPopup(basket.x, basket.y - 22, `+${gained}`, '#0D8D7F', 1);
    } else if (isGolden) {
      burstParticles(basket.x, basket.y, ['#FFE45E', '#FFF6B8', '#F7B728'], 15);
      addPopup(basket.x, basket.y - 42, `KERANJANG EMAS +${gained}!`, '#C97B0C', 1.1);
    } else if (kind === 'swish') {
      burstParticles(basket.x, basket.y, ['#FFE066', '#47D7C5', '#FFF7C2'], 12);
      addPopup(basket.x, basket.y - 38, `SWISH! +${gained}`, '#0D8D7F', 1.08);
    } else {
      burstParticles(basket.x, basket.y, ['#FFE066', '#6ED16B'], 9);
      addPopup(basket.x, basket.y - 34, `PAS MASUK! +${gained}`, '#0D8D7F', 1);
    }

    if (combo >= 3) {
      addPopup(basket.x, basket.y - 68, `KOMBO x${combo}!`, '#E25B3A', 1.06);
    }

    if (isGolden) {
      basket.golden = false;
      basket.goldenTimer = 0;
      basket.nextGoldenCooldown = 14 + Math.random() * 6;
    }

    // Unlock bumper early if player scores 2 times
    if (!bumper.active && scoredCount >= 2) {
      bumper.active = true;
      bumper.hitPulse = 0.6;
    }

    pickNextBasketTarget(false);
    emitHud(true);
  }

  function bounceOffRim(b) {
    const leftX = basket.x - basket.mouthHalfW;
    const rightX = basket.x + basket.mouthHalfW;
    const leftDist = Math.hypot(b.x - leftX, b.y - basket.y);
    const rightDist = Math.hypot(b.x - rightX, b.y - basket.y);
    const postX = leftDist <= rightDist ? leftX : rightX;
    const postY = basket.y;

    let nx = b.x - postX;
    let ny = b.y - postY;
    const dist = Math.hypot(nx, ny);
    if (dist < 1e-4) {
      nx = 0;
      ny = -1;
    } else {
      nx /= dist;
      ny /= dist;
    }

    const minSep = basket.rimRadius + b.r * 0.85;
    b.x = postX + nx * minSep;
    b.y = postY + ny * minSep;

    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      const restitution = 0.56;
      b.vx -= (1 + restitution) * vn * nx;
      b.vy -= (1 + restitution) * vn * ny;
      b.vrot = clamp((b.vx * 0.025) + (Math.random() - 0.5) * 4, -14, 14);
    }

    b.hitRim = true;
    b.rimCooldown = 0.09;
    basket.swayVel += (postX === leftX ? 1.5 : -1.5);
    audio?.playBounce?.(0.96);
    burstParticles(postX, postY, ['#F5BA5B', '#FFF3C4'], 5);
    if (softron.moodTimer <= 0.1) {
      softron.mood = 'oops';
      softron.moodTimer = 0.35;
    }
  }

  function bounceOffBumper(b) {
    let nx = b.x - bumper.x;
    let ny = b.y - bumper.y;
    const dist = Math.hypot(nx, ny);
    if (dist < 1e-4) {
      nx = 0.5;
      ny = -0.86;
    } else {
      nx /= dist;
      ny /= dist;
    }

    const minSep = bumper.r + b.r * 0.9;
    b.x = bumper.x + nx * minSep;
    b.y = bumper.y + ny * minSep;

    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      const restitution = 0.92;
      b.vx -= (1 + restitution) * vn * nx;
      b.vy -= (1 + restitution) * vn * ny;
      // Gentle helpful lift so banked trick shots curve nicely toward the basket
      b.vy -= 52;
      if (b.vx < 120 && bumper.x < basket.x) {
        b.vx += 85;
      }
      b.vrot = clamp(b.vx * 0.03, -15, 15);
    }

    b.bouncedBumper = true;
    b.bumperCooldown = 0.15;
    bumper.hitPulse = 1;
    audio?.playBounce?.(1.22);
    burstParticles(bumper.x + nx * bumper.r, bumper.y + ny * bumper.r, ['#4CD482', '#FFE066', '#D7A06A'], 8);
    addPopup(bumper.x, bumper.y - bumper.r - 12, 'PANTUL!', '#CF8710', 0.95);
  }

  function finishRound() {
    if (roundReported || destroyed) return;
    roundReported = true;
    state = 'ended';
    dragging = false;
    activePointerId = null;
    stopLoop();
    emitHud(true);

    const stars = score >= 420 ? 3 : score >= 220 ? 2 : score >= 90 ? 1 : 0;
    const won = score >= 90;
    if (won) {
      audio?.playVictory?.();
    } else {
      audio?.playGameOver?.();
    }

    const trickNote = trickCount > 0 ? `, ${trickCount} pantul` : '';
    const summary =
      scoredCount > 0
        ? `Waktu habis! Softron memasukkan ${scoredCount} pisang (${swishCount} swish${trickNote}, kombo tertinggi x${Math.max(1, bestCombo)})!`
        : 'Waktu habis! Ayo coba bidik lagi dan perhatikan arah angin tropisnya!';

    onRoundEnd({ score, stars, summary, won });
  }

  function update(dt) {
    elapsed += dt;
    timeLeft = Math.max(0, timeLeft - dt);
    const progress = clamp(1 - timeLeft / ROUND_DURATION, 0, 1);

    if (timeLeft <= 0) {
      finishRound();
      return;
    }

    if (reloadTimer > 0) reloadTimer = Math.max(0, reloadTimer - dt);
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    // Keyboard aim adjustments
    const aimDeltaAngle = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    const aimDeltaPower = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (aimDeltaAngle !== 0 || aimDeltaPower !== 0) {
      keyboardAimActive = true;
      kbAngle = clamp(kbAngle + aimDeltaAngle * 1.15 * dt, -1.42, -0.18);
      kbPower = clamp(kbPower + aimDeltaPower * 0.72 * dt, 0.24, 1);
    }

    // Wind progression: calm early, shifting mid-round, livelier late-round
    windTimer -= dt;
    if (windTimer <= 0) {
      if (elapsed < 12) {
        targetWindAx = (Math.random() - 0.5) * 45;
        windTimer = 6.5;
      } else if (elapsed < 38) {
        const dir = targetWindAx > 15 ? -1 : targetWindAx < -15 ? 1 : Math.random() < 0.5 ? -1 : 1;
        targetWindAx = dir * (85 + Math.random() * 95);
        windTimer = 8.5 + Math.random() * 3.5;
      } else {
        const dir = targetWindAx > 15 ? -1 : targetWindAx < -15 ? 1 : Math.random() < 0.5 ? -1 : 1;
        targetWindAx = dir * (120 + Math.random() * 115);
        windTimer = 6.5 + Math.random() * 2.5;
      }
    }
    windAx += (targetWindAx - windAx) * Math.min(1, dt * 1.6);

    // Activate tropical bumper mid-round
    if (!bumper.active && elapsed >= 14) {
      bumper.active = true;
      bumper.hitPulse = 0.75;
      addPopup(bumper.x, bumper.y - 34, 'DRUM PANTUL +25!', '#CF8710', 0.96);
    }
    if (bumper.active) {
      bumper.phase += dt * 2.2;
      bumper.y += (bumper.targetY + Math.sin(bumper.phase) * 14 - bumper.y) * Math.min(1, dt * 4);
      if (bumper.hitPulse > 0) bumper.hitPulse = Math.max(0, bumper.hitPulse - dt * 3.2);
    }

    // Golden Basket bonus windows in mid/late round
    if (basket.golden) {
      basket.goldenTimer -= dt;
      if (basket.goldenTimer <= 0) {
        basket.golden = false;
        basket.nextGoldenCooldown = 12 + Math.random() * 5;
      }
    } else if (elapsed >= 22) {
      basket.nextGoldenCooldown -= dt;
      if (basket.nextGoldenCooldown <= 0) {
        basket.golden = true;
        basket.goldenTimer = 9.5;
        audio?.playBonus?.();
        addPopup(basket.x, basket.y - 44, 'KERANJANG EMAS x2!', '#C97B0C', 1.05);
      }
    }

    // Basket size gently tightens over the round
    const baseHalfW = clamp(width * 0.064, 34, 48);
    basket.mouthHalfW = baseHalfW * (1 - progress * 0.14);

    // Smooth basket movement & gentle pendulum sway
    basket.anchorX += (basket.targetAnchorX - basket.anchorX) * Math.min(1, dt * 3.4);
    basket.anchorY += (basket.targetAnchorY - basket.anchorY) * Math.min(1, dt * 3.4);

    const moveSpeed = 1.0 + progress * 1.15;
    basket.swayPhase += dt * moveSpeed;
    const ampX = elapsed < 12 ? 16 : 24 + progress * 34;
    const ampY = elapsed < 15 ? 7 : 14 + progress * 24;

    basket.swayVel += (-basket.swayOffset * 18 - basket.swayVel * 4.5) * dt;
    basket.swayOffset += basket.swayVel * dt;
    basket.bounceY *= Math.max(0, 1 - dt * 10);
    basket.scaleX += (1 - basket.scaleX) * Math.min(1, dt * 11);
    basket.scaleY += (1 - basket.scaleY) * Math.min(1, dt * 11);

    const minBx = Math.max(softronX + 150, width * 0.54);
    const maxBx = Math.max(minBx + 10, width - basket.mouthHalfW - 24);
    basket.x = clamp(
      basket.anchorX + Math.sin(basket.swayPhase) * ampX + basket.swayOffset * 10,
      minBx,
      maxBx
    );
    basket.y = clamp(
      basket.anchorY + Math.cos(basket.swayPhase * 1.35) * ampY + basket.bounceY,
      height * 0.28,
      deckY - 52
    );

    // Softron animations
    softron.phase += dt * 3.2;
    softron.blinkTimer -= dt;
    if (softron.blinkTimer <= 0) {
      softron.isBlinking = !softron.isBlinking;
      softron.blinkTimer = softron.isBlinking ? 0.12 : 2.1 + Math.random() * 2.2;
    }
    softron.scaleX += (1 - softron.scaleX) * Math.min(1, dt * 11);
    softron.scaleY += (1 - softron.scaleY) * Math.min(1, dt * 11);

    if (softron.moodTimer > 0) {
      softron.moodTimer -= dt;
      if (softron.moodTimer <= 0) {
        softron.mood = 'happy';
        if (softron.pose === 'win') softron.pose = 'idle';
      }
    }

    const activeAim = getCurrentAimLaunch();
    if (dragging && activeAim) {
      softron.pose = 'throw';
      softron.throwProgress = -activeAim.power;
      softron.releaseDecay = 0;
    } else if (softron.releaseDecay > 0) {
      softron.releaseDecay = Math.max(0, softron.releaseDecay - dt);
      softron.pose = 'throw';
      softron.throwProgress = (softron.releaseDecay / 0.36) * 0.9;
      if (softron.releaseDecay <= 0 && softron.moodTimer <= 0) {
        softron.pose = 'idle';
      }
    } else if (keyboardAimActive && activeAim && softron.pose !== 'win') {
      softron.pose = 'throw';
      softron.throwProgress = -activeAim.power * 0.72;
    } else if (softron.pose !== 'win') {
      softron.pose = 'idle';
      softron.throwProgress = 0;
    }

    // Wind leaves drift
    for (const lf of windLeaves) {
      lf.phase += dt * 2.6 * lf.speed;
      const vx = windAx * 0.42 + (Math.abs(windAx) < 18 ? 14 : 0);
      lf.x += vx * lf.speed * dt;
      lf.y += Math.sin(lf.phase) * 14 * dt;
      if (lf.x > width + 24) lf.x = -20;
      if (lf.x < -24) lf.x = width + 20;
      if (lf.y < 44) lf.y = deckY - 60;
      if (lf.y > deckY - 20) lf.y = 64;
    }

    // Update flying bananas
    for (let i = bananas.length - 1; i >= 0; i--) {
      const b = bananas[i];

      if (b.scored) {
        b.inBasketDropY = Math.min(basket.depth * 0.55, b.inBasketDropY + 120 * dt);
        b.x = basket.x + b.inBasketOffsetX;
        b.y = basket.y + b.inBasketDropY;
        b.rot += 2.5 * dt;
        b.fadeTimer -= dt;
        if (b.fadeTimer <= 0) {
          bananas.splice(i, 1);
        }
        continue;
      }

      if (b.rimCooldown > 0) b.rimCooldown = Math.max(0, b.rimCooldown - dt);
      if (b.bumperCooldown > 0) b.bumperCooldown = Math.max(0, b.bumperCooldown - dt);

      const prevPos = { x: b.x, y: b.y, r: b.r, hitRim: b.hitRim };
      const stepped = stepProjectile(b, { gravity: GRAVITY, windAx }, dt);
      b.x = stepped.x;
      b.y = stepped.y;
      b.vx = stepped.vx;
      b.vy = stepped.vy;
      b.rot = stepped.rot;

      // Record lightweight motion trail
      b.trailTick += dt;
      if (b.trailTick >= 0.032) {
        b.trailTick = 0;
        b.trail.push({ x: b.x, y: b.y });
        if (b.trail.length > 6) b.trail.shift();
      }

      // Check bumper bounce
      if (bumper.active && b.bumperCooldown <= 0) {
        const distSq = pointToSegmentDistSq(
          bumper.x,
          bumper.y,
          prevPos.x,
          prevPos.y,
          b.x,
          b.y
        );
        const minR = bumper.r + b.r * 0.85;
        if (distSq <= minR * minR) {
          bounceOffBumper(b);
        }
      }

      // Check basket mouth / rim interaction
      if (b.rimCooldown <= 0) {
        const entry = checkBasketEntry(
          prevPos,
          { x: b.x, y: b.y, r: b.r, hitRim: b.hitRim },
          basket
        );
        if (entry === 'swish' || entry === 'score') {
          handleBasketScore(b, entry);
          continue;
        }
        if (entry === 'rim') {
          bounceOffRim(b);
        }
      }

      // Outer woven basket body collision (below mouth) so bananas bounce physically off sides
      const bodyTop = basket.y + 8;
      const bodyBot = basket.y + basket.depth;
      const bodyHalfW = basket.mouthHalfW * 0.86;
      if (
        b.y + b.r > bodyTop &&
        b.y - b.r < bodyBot &&
        Math.abs(b.x - basket.x) < bodyHalfW + b.r
      ) {
        if (b.y > bodyBot - 10 && b.vy < 0) {
          b.y = bodyBot + b.r;
          b.vy = Math.abs(b.vy) * 0.45;
          audio?.playBounce?.(0.76);
        } else if (prevPos.x <= basket.x - bodyHalfW) {
          b.x = basket.x - bodyHalfW - b.r;
          b.vx = -Math.abs(b.vx) * 0.48;
          audio?.playBounce?.(0.78);
        } else if (prevPos.x >= basket.x + bodyHalfW) {
          b.x = basket.x + bodyHalfW + b.r;
          b.vx = Math.abs(b.vx) * 0.48;
          audio?.playBounce?.(0.78);
        }
      }

      // Ground / treehouse deck bounce
      const floorY = b.x < softronX + 56 ? deckY : groundY;
      if (b.y + b.r >= floorY) {
        b.y = floorY - b.r;
        if (Math.abs(b.vy) > 95) {
          b.vy = -b.vy * 0.46;
          b.vx *= 0.76;
          b.vrot *= 0.65;
          if (b.groundBounces === 0) {
            audio?.playBounce?.(0.62);
            burstParticles(b.x, floorY, ['#E6C480', '#73C86A'], 5);
          }
          b.groundBounces += 1;
        } else {
          b.vy = 0;
          b.vx *= 0.84;
          b.vrot *= 0.8;
          b.groundBounces = Math.max(2, b.groundBounces);
        }
      }

      if (b.groundBounces >= 2) {
        if (b.fadeTimer <= 0) b.fadeTimer = b.maxFade;
        b.fadeTimer -= dt;
      }

      const outOfBounds = b.x < -70 || b.x > width + 70 || b.y > height + 80;
      if (outOfBounds || (b.groundBounces >= 2 && b.fadeTimer <= 0)) {
        if (!b.scored) {
          if (combo >= 2) {
            combo = 0;
            audio?.playMismatch?.();
            emitHud(true);
          } else {
            combo = 0;
          }
          if (b.hitRim && softron.moodTimer <= 0) {
            softron.mood = 'oops';
            softron.moodTimer = 0.45;
          }
        }
        bananas.splice(i, 1);
      }
    }

    // Update particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update floating popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 44 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    emitHud(false);
  }

  function drawBackground() {
    // Warm sunlit tropical clearing sky
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#62D6F5');
    sky.addColorStop(0.54, '#C5F5E4');
    sky.addColorStop(1, '#FCE7AF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Warm tropical sun
    const sunX = width * 0.84;
    const sunY = 66;
    ctx.fillStyle = 'rgba(255, 228, 120, 0.34)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44 + Math.sin(elapsed * 2) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
    ctx.fill();

    // Soft drifting clouds (move gently with wind)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let c = 0; c < 3; c++) {
      const drift = elapsed * (10 + c * 4 + windAx * 0.08);
      const cx = (((drift + c * 280) % (width + 180)) + (width + 180)) % (width + 180) - 90;
      const cy = 54 + c * 32;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant jungle hills
    ctx.fillStyle = '#53C7A9';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.quadraticCurveTo(width * 0.22, height * 0.62, width * 0.48, height * 0.76);
    ctx.quadraticCurveTo(width * 0.76, height * 0.58, width, height * 0.74);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#3BAF78';
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.quadraticCurveTo(width * 0.34, height * 0.74, width * 0.65, height * 0.84);
    ctx.quadraticCurveTo(width * 0.86, height * 0.72, width, height * 0.82);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Mossy clearing ground
    ctx.fillStyle = '#5AC469';
    ctx.fillRect(0, groundY - 10, width, height - groundY + 10);
    ctx.fillStyle = '#7CE075';
    ctx.fillRect(0, groundY - 10, width, 6);

    // Top corner palm fronds swaying with wind
    const windSway = clamp(windAx * 0.06, -14, 14) + Math.sin(elapsed * 2.2) * 5;
    ctx.fillStyle = '#2CA86B';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(56, 12 + windSway * 0.4, 114 + windSway, 44);
    ctx.quadraticCurveTo(48, 38, 0, 62);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, 0);
    ctx.quadraticCurveTo(width - 58, 12 - windSway * 0.4, width - 110 + windSway, 46);
    ctx.quadraticCurveTo(width - 48, 38, width, 64);
    ctx.closePath();
    ctx.fill();

    // Ambient wind leaves
    for (const lf of windLeaves) {
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(Math.sin(lf.phase) * 0.7 + (windAx >= 0 ? 0.3 : -0.3));
      ctx.fillStyle = lf.hue;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.size, lf.size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawTreehouseDeck() {
    const deckEnd = softronX + 58;

    // Support stilts under the deck
    ctx.fillStyle = '#7A4728';
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2.4;
    for (const px of [18, deckEnd - 28]) {
      ctx.fillRect(px, deckY + 12, 16, height - deckY);
      ctx.strokeRect(px, deckY + 12, 16, height - deckY);
    }

    // Main timber deck surface
    ctx.fillStyle = '#B97843';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(-8, deckY, deckEnd + 8, 22, 8);
    } else {
      ctx.rect(-8, deckY, deckEnd + 8, 22);
    }
    ctx.fill();
    ctx.stroke();

    // Deck plank highlight
    ctx.fillStyle = '#D99E62';
    ctx.fillRect(0, deckY + 3, deckEnd - 6, 5);

    // Wind pennant pole at the left edge of the deck
    const poleX = Math.max(20, softronX - 54);
    const poleTop = deckY - 96;
    ctx.strokeStyle = '#6E4427';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(poleX, deckY + 2);
    ctx.lineTo(poleX, poleTop);
    ctx.stroke();

    // Animated pennant fluttering in wind direction
    const windRatio = clamp(windAx / 210, -1, 1);
    const dir = Math.abs(windRatio) < 0.08 ? 1 : Math.sign(windRatio);
    const len = 14 + Math.abs(windRatio) * 28;
    const flutter = Math.sin(elapsed * (5 + Math.abs(windRatio) * 9)) * (2.5 + Math.abs(windRatio) * 4);
    const droop = (1 - Math.abs(windRatio)) * 11;

    ctx.fillStyle = '#FF6F59';
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(poleX, poleTop + 2);
    ctx.quadraticCurveTo(
      poleX + dir * len * 0.55,
      poleTop + 5 + droop * 0.5 + flutter * 0.6,
      poleX + dir * len,
      poleTop + 9 + droop + flutter
    );
    ctx.lineTo(poleX, poleTop + 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pole finial knob
    ctx.fillStyle = '#F7BA2A';
    ctx.beginPath();
    ctx.arc(poleX, poleTop, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawBumper() {
    if (!bumper.active) return;

    const pulse = 1 + bumper.hitPulse * 0.22;
    ctx.save();
    ctx.translate(bumper.x, bumper.y);

    // Hanging vine from upper canopy
    ctx.strokeStyle = '#2F8F54';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -bumper.r);
    ctx.quadraticCurveTo(-8, -bumper.y * 0.45, 0, -bumper.y);
    ctx.stroke();

    ctx.scale(pulse, pulse);

    // Outer bouncy ring glow
    if (bumper.hitPulse > 0.05) {
      ctx.strokeStyle = `rgba(255, 212, 59, ${clamp(bumper.hitPulse, 0, 1)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, bumper.r + 7 + (1 - bumper.hitPulse) * 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Wooden drum shell
    ctx.fillStyle = '#C97B3A';
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, bumper.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Springy cream drumhead
    ctx.fillStyle = '#FFF1C7';
    ctx.beginPath();
    ctx.arc(0, 0, bumper.r * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tribal teal target dot
    ctx.fillStyle = '#16B5A3';
    ctx.beginPath();
    ctx.arc(0, 0, bumper.r * 0.34, 0, Math.PI * 2);
    ctx.fill();

    // Leaf accents on top
    ctx.fillStyle = '#45C773';
    ctx.beginPath();
    ctx.ellipse(-9, -bumper.r + 2, 8, 4.2, -0.4, 0, Math.PI * 2);
    ctx.ellipse(9, -bumper.r + 2, 8, 4.2, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Compact "+25" tag below drum
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = "800 11px 'Baloo 2', system-ui, sans-serif";
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FFF9EE';
    ctx.strokeText('PANTUL +25', bumper.x, bumper.y + bumper.r + 15);
    ctx.fillStyle = '#A85D12';
    ctx.fillText('PANTUL +25', bumper.x, bumper.y + bumper.r + 15);
    ctx.restore();
  }

  function drawBasketBack() {
    const bx = basket.x;
    const by = basket.y;
    const hw = basket.mouthHalfW;

    // Hanging bamboo rope rig from top beam
    ctx.save();
    ctx.strokeStyle = '#8C6239';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(basket.anchorX, 0);
    ctx.lineTo(bx - hw * 0.72, by - 2);
    ctx.moveTo(basket.anchorX, 0);
    ctx.lineTo(bx + hw * 0.72, by - 2);
    ctx.stroke();

    // Pulley knot at top
    ctx.fillStyle = '#D99E62';
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(basket.anchorX, 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Golden pulsing bonus target ring behind mouth
    if (basket.golden) {
      const pulse = 1 + Math.sin(elapsed * 7) * 0.08;
      ctx.save();
      ctx.translate(bx, by);
      ctx.strokeStyle = '#FFD43B';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.ellipse(0, 0, (hw + 14) * pulse, 15 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Back interior cavity of woven basket
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(basket.scaleX, basket.scaleY);
    ctx.fillStyle = basket.golden ? '#B87814' : '#7D471B';
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, hw, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawBasketFront() {
    const bx = basket.x;
    const by = basket.y;
    const hw = basket.mouthHalfW;
    const botW = hw * 0.72;
    const h = basket.depth;

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(basket.scaleX, basket.scaleY);

    // Front woven basket body
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (basket.golden) {
      grad.addColorStop(0, '#FFE46B');
      grad.addColorStop(0.55, '#F2B224');
      grad.addColorStop(1, '#C47E0E');
    } else {
      grad.addColorStop(0, '#F5BA5B');
      grad.addColorStop(0.55, '#DC8D32');
      grad.addColorStop(1, '#A65B17');
    }

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2.8;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-hw, 2);
    ctx.lineTo(-botW, h);
    ctx.quadraticCurveTo(0, h + 7, botW, h);
    ctx.lineTo(hw, 2);
    ctx.quadraticCurveTo(0, 11, -hw, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Woven cross-hatch lines
    ctx.strokeStyle = basket.golden ? 'rgba(138, 82, 8, 0.5)' : 'rgba(92, 46, 14, 0.48)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.9, h * 0.36);
    ctx.quadraticCurveTo(0, h * 0.44, hw * 0.9, h * 0.36);
    ctx.moveTo(-hw * 0.82, h * 0.68);
    ctx.quadraticCurveTo(0, h * 0.76, hw * 0.82, h * 0.68);
    for (const frac of [-0.5, 0, 0.5]) {
      ctx.moveTo(hw * frac, 6);
      ctx.lineTo(botW * frac, h + 1);
    }
    ctx.stroke();

    // Front rim lip + rim posts highlight
    ctx.strokeStyle = basket.golden ? '#FFF09E' : '#FAD080';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-hw + 2, 2);
    ctx.quadraticCurveTo(0, 11, hw - 2, 2);
    ctx.stroke();

    // Left and right rim post dots (matching physics rim posts)
    ctx.fillStyle = basket.golden ? '#FFE45E' : '#E59A3E';
    ctx.strokeStyle = '#482b20';
    ctx.lineWidth = 2.2;
    for (const rx of [-hw, hw]) {
      ctx.beginPath();
      ctx.arc(rx, 0, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    if (basket.golden) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = "800 12px 'Baloo 2', system-ui, sans-serif";
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#FFF9EE';
      ctx.strokeText('EMAS x2', bx, by - 18);
      ctx.fillStyle = '#C97B0C';
      ctx.fillText('EMAS x2', bx, by - 18);
      ctx.restore();
    }
  }

  function drawAimPreview() {
    const launch = getCurrentAimLaunch();
    if (!launch || launch.power <= 0.05) return;

    // Slingshot pull cue around Softron launch origin
    const pullLen = launch.power * 52;
    const pullX = launchOrigin.x - Math.cos(launch.angle) * pullLen;
    const pullY = launchOrigin.y - Math.sin(launch.angle) * pullLen;

    ctx.save();
    ctx.strokeStyle = 'rgba(72, 43, 32, 0.45)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(launchOrigin.x, launchOrigin.y);
    ctx.lineTo(pullX, pullY);
    ctx.stroke();

    // Dotted parabolic preview trajectory (with gravity & wind)
    const pts = sampleTrajectory({
      x: launchOrigin.x,
      y: launchOrigin.y,
      vx: launch.vx,
      vy: launch.vy,
      gravity: GRAVITY,
      windAx,
      steps: 14,
      stepDt: 0.055,
    });

    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.y > groundY + 12 || p.x < -20 || p.x > width + 20) break;
      const frac = 1 - i / pts.length;
      const r = 2.6 + frac * 3.4;
      ctx.globalAlpha = 0.22 + frac * 0.72;
      ctx.fillStyle = basket.golden ? '#FFE066' : '#FFF9EE';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Subtle pointer drag anchor guide where finger/mouse started
    if (dragging) {
      const dx = dragCurr.x - dragStart.x;
      const dy = dragCurr.y - dragStart.y;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, MAX_PULL);
      const endX = dist > 1 ? dragStart.x + (dx / dist) * clamped : dragStart.x;
      const endY = dist > 1 ? dragStart.y + (dy / dist) * clamped : dragStart.y;

      ctx.strokeStyle = 'rgba(255, 249, 238, 0.72)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(dragStart.x, dragStart.y);
      ctx.lineTo(endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(255, 249, 238, 0.35)';
      ctx.strokeStyle = 'rgba(72, 43, 32, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dragStart.x, dragStart.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFD13B';
      ctx.beginPath();
      ctx.arc(endX, endY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (keyboardAimActive) {
      // Compact keyboard power gauge above Softron
      const gx = softronX - 28;
      const gy = deckY - 104 * actorScale;
      const gw = 56;
      const gh = 8;
      ctx.fillStyle = 'rgba(72, 43, 32, 0.28)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(gx, gy, gw, gh, 4);
      } else {
        ctx.rect(gx, gy, gw, gh);
      }
      ctx.fill();

      ctx.fillStyle = launch.power > 0.8 ? '#FF6F59' : '#FFD13B';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(gx, gy, gw * launch.power, gh, 4);
      } else {
        ctx.rect(gx, gy, gw * launch.power, gh);
      }
      ctx.fill();
    }

    // Banana held in hand while aiming
    drawBananaCanvas(ctx, pullX, pullY, 13, basket.golden, launch.angle * 0.4);
    ctx.restore();
  }

  function drawWindBadge() {
    const absW = Math.abs(windAx);
    const label =
      absW < 22
        ? 'Angin Tenang'
        : windAx > 0
          ? absW > 135
            ? 'Angin Kanan ++'
            : 'Angin Kanan'
          : absW > 135
            ? 'Angin Kiri ++'
            : 'Angin Kiri';

    const pillW = 148;
    const pillH = 30;
    const px = clamp(width * 0.5 - pillW * 0.5, 12, width - pillW - 12);
    const py = 12;

    ctx.save();
    ctx.fillStyle = 'rgba(255, 249, 238, 0.88)';
    ctx.strokeStyle = 'rgba(72, 43, 32, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(px, py, pillW, pillH, 15);
    } else {
      ctx.rect(px, py, pillW, pillH);
    }
    ctx.fill();
    ctx.stroke();

    // Direction arrow
    const arrowCx = px + 22;
    const arrowCy = py + pillH * 0.5;
    if (absW < 22) {
      ctx.fillStyle = '#16B5A3';
      ctx.beginPath();
      ctx.arc(arrowCx, arrowCy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const dir = windAx > 0 ? 1 : -1;
      const len = 7 + clamp(absW / 220, 0, 1) * 5;
      ctx.strokeStyle = absW > 135 ? '#E25B3A' : '#0D8D7F';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(arrowCx - dir * len * 0.7, arrowCy);
      ctx.lineTo(arrowCx + dir * len * 0.7, arrowCy);
      ctx.moveTo(arrowCx + dir * (len * 0.7 - 4.5), arrowCy - 4.5);
      ctx.lineTo(arrowCx + dir * len * 0.7, arrowCy);
      ctx.lineTo(arrowCx + dir * (len * 0.7 - 4.5), arrowCy + 4.5);
      ctx.stroke();
    }

    ctx.fillStyle = '#482b20';
    ctx.font = "700 12.5px 'Baloo 2', system-ui, sans-serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, px + 38, py + pillH * 0.5 + 0.5);
    ctx.restore();
  }

  function drawSoftron() {
    // Ground shadow on deck
    ctx.fillStyle = 'rgba(72, 43, 32, 0.2)';
    ctx.beginPath();
    ctx.ellipse(softronX, deckY + 2, 28 * actorScale, 7 * actorScale, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawOpts = {
      x: softronX,
      y: deckY + 2,
      scale: actorScale,
      tilt: softron.pose === 'throw' ? softron.throwProgress * 0.08 : 0,
      facing: 1,
      pose: softron.pose,
      mood: softron.mood,
      phase: softron.phase,
      throwProgress: softron.throwProgress,
      anchor: 'feet',
      blink: softron.isBlinking,
      scaleX: softron.scaleX,
      scaleY: softron.scaleY,
    };

    if (actor && typeof actor.draw === 'function') {
      actor.draw(ctx, drawOpts);
    } else {
      drawSoftronCanvas(ctx, {
        x: drawOpts.x,
        y: drawOpts.y - 36 * actorScale,
        scale: actorScale,
        tilt: drawOpts.tilt,
        mood: softron.mood === 'oops' ? 'hurt' : softron.mood,
        withBasket: false,
        runPhase: softron.phase,
        facing: 1,
        blink: softron.isBlinking,
        scaleX: softron.scaleX,
        scaleY: softron.scaleY,
      });
    }

    // Show ready banana next to Softron when idle and able to toss
    const activeFlying = bananas.filter((b) => !b.scored && b.groundBounces === 0).length;
    if (!dragging && !keyboardAimActive && reloadTimer <= 0 && activeFlying < MAX_ACTIVE_BANANAS) {
      const bob = Math.sin(softron.phase * 1.4) * 3;
      drawBananaCanvas(ctx, launchOrigin.x + 2, launchOrigin.y + 8 + bob, 12.5, basket.golden, -0.3);
    }
  }

  function drawBananas(scoredOnly) {
    for (const b of bananas) {
      if (Boolean(b.scored) !== scoredOnly) continue;

      const alpha =
        b.scored
          ? clamp(b.fadeTimer / b.maxFade, 0, 1)
          : b.groundBounces >= 2 && b.fadeTimer > 0
            ? clamp(b.fadeTimer / b.maxFade, 0, 1)
            : 1;

      // Crisp dotted motion trail (no blur filters)
      if (!b.scored && b.trail.length > 0) {
        for (let t = 0; t < b.trail.length; t++) {
          const pt = b.trail[t];
          const frac = (t + 1) / (b.trail.length + 1);
          ctx.globalAlpha = frac * 0.42 * alpha;
          ctx.fillStyle = b.bouncedBumper ? '#4CD482' : b.golden ? '#FFE45E' : '#FFF4B5';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.2 + frac * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = alpha;
      drawBananaCanvas(ctx, b.x, b.y, b.r, b.golden, b.rot);
      ctx.globalAlpha = 1;
    }
  }

  function render() {
    ctx.save();
    if (shakeTime > 0 && !reducedMotion()) {
      const mag = shakeTime * 22;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();
    drawTreehouseDeck();
    drawBumper();
    drawBasketBack();

    // Scored bananas drop behind the front basket weave
    drawBananas(true);
    drawBasketFront();

    drawSoftron();
    if (state === 'playing') {
      drawAimPreview();
    }
    drawBananas(false);

    // Particles
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Floating popups
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const pop of popups) {
      const alpha = clamp(pop.life / pop.maxLife, 0, 1);
      const fontSize = Math.round(18 * pop.scale);
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${fontSize}px 'Baloo 2', system-ui, sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFF9EE';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;

    drawWindBadge();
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

  function getCanvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  function onPointerDown(e) {
    if (state !== 'playing' || e.isPrimary === false) return;
    e.preventDefault();
    audio?.unlock?.();
    keyboardAimActive = false;
    dragging = true;
    activePointerId = e.pointerId;
    canvas.setPointerCapture?.(e.pointerId);
    const pt = getCanvasPoint(e);
    dragStart = pt;
    dragCurr = pt;
    lastStretchTick = 0;
  }

  function onPointerMove(e) {
    if (!dragging || state !== 'playing') return;
    if (activePointerId != null && e.pointerId !== activePointerId) return;
    dragCurr = getCanvasPoint(e);

    const dx = dragCurr.x - dragStart.x;
    const dy = dragCurr.y - dragStart.y;
    const ratio = clamp(Math.hypot(dx, dy) / MAX_PULL, 0, 1);
    const bucket = Math.floor(ratio * 4);
    if (bucket > 0 && bucket !== lastStretchTick) {
      lastStretchTick = bucket;
      audio?.playStretch?.(ratio);
    }
  }

  function onPointerUp(e) {
    if (!dragging) return;
    if (activePointerId != null && e?.pointerId != null && e.pointerId !== activePointerId) return;
    if (e && typeof e.clientX === 'number') {
      dragCurr = getCanvasPoint(e);
    }
    const launch = getCurrentAimLaunch();
    dragging = false;
    activePointerId = null;
    lastStretchTick = -1;

    if (state === 'playing' && launch) {
      launchBanana(launch);
    }
  }

  function clearInputs() {
    dragging = false;
    activePointerId = null;
    lastStretchTick = -1;
    keys.left = false;
    keys.right = false;
    keys.up = false;
    keys.down = false;
  }

  function onKeyDown(e) {
    if (state !== 'playing') return;
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      keys.left = true;
      keyboardAimActive = true;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      keys.right = true;
      keyboardAimActive = true;
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      keys.up = true;
      keyboardAimActive = true;
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      keys.down = true;
      keyboardAimActive = true;
    } else if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      if (!e.repeat) {
        audio?.unlock?.();
        keyboardAimActive = true;
        const launch = getCurrentAimLaunch();
        if (launch) launchBanana(launch);
      }
    }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = false;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = false;
    } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
      keys.up = false;
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      keys.down = false;
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('blur', clearInputs);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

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
        clearInputs();
        stopLoop();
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
      clearInputs();
      if (typeof unsubscribeActorReady === 'function') unsubscribeActorReady();
      if (resizeObserver) resizeObserver.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('blur', clearInputs);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      container.innerHTML = '';
    },
  };
}
