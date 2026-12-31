import { furSheet } from '../skins.js';
import { drawSoftronCanvas } from './art.js';

/**
 * Real 3D-sprite Softron rig for Arcade Canvas games.
 * Assembles Softron from the same sprite sheets as the treehouse pet
 * (softron.webp, parts.webp, faces.webp, reactions.webp, visemes.webp, shirts.webp),
 * pre-rendered onto small offscreen canvases so cheap mobile devices stay at 60 fps.
 * Supports fur skins via furSheet(sheet, fur) with seamless fallback to brown.
 */

const PRE_SCALE = 0.28; // Pre-render at ~28% of 1254px source (~350px tall) for crisp 60fps blits
const MODEL_SCALE = 0.072; // Maps 1254px model coords to ~90px tall at scale = 1
const MODEL_CENTER_X = 575;
const MODEL_CENTER_Y = 710;

// Exact source rects from src/pet.js & src/portrait.js
const PIECES = {
  arm: [75, 65, 492, 512],
  tail: [660, 40, 528, 550],
  leg: [105, 657, 401, 538],
  body: [680, 676, 495, 523],
};

const DESTS = {
  arm: [158, 674, 318, 344],
  tail: [649, 593, 507, 470],
  leg: [297, 889, 271, 363],
  body: [401, 642, 347, 365],
  shirt: [334, 616, 482, 361],
};

const TOPS = ['sun', 'mint', 'berry', 'sky', 'stripe', 'pajamas'];

const FACE_CELLS = [
  [41, 0, 699, 517],
  [755, 0, 697, 517],
  [41, 530, 699, 515],
  [755, 530, 697, 515],
];

const FACE_ATLAS = {
  asleep: ['faces', 0],
  laugh: ['faces', 1],
  smile: ['faces', 2],
  gasp: ['faces', 3],
  wince: ['reactions', 0],
  worry: ['reactions', 1],
  squint: ['reactions', 2],
  pout: ['reactions', 3],
  down: ['visemes', 2],
  left: ['visemes', 3],
  right: ['visemes', 3],
};

const HEAD_FRAME = [76, -5, 986, 683];
const HEAD_BOX_W = 1100;
const HEAD_BOX_H = 695;
const HEAD_OUTLINE_PATH = 'M0 0 H1090 V572 L863 584 L672 651 Q576 679 447 652 L0 598 Z';

function shirtRect(id) {
  const i = TOPS.indexOf(id);
  if (i < 0) return null;
  return [168 + (i % 2) * 655, 5 + Math.floor(i / 2) * 362, 456, 341];
}

function makeCanvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

function loadWithFallback(sheet, fur, onDone) {
  if (typeof Image === 'undefined') return null;
  const primary = sheet === 'shirts' ? './shirts.webp' : furSheet(sheet, fur);
  const fallbackUrl = `./${sheet}.webp`;
  const img = new Image();
  let triedFallback = primary === fallbackUrl;

  img.onload = () => onDone(img, img.getAttribute('src') || primary, true);
  img.onerror = () => {
    if (!triedFallback) {
      triedFallback = true;
      img.src = fallbackUrl;
    } else {
      onDone(null, fallbackUrl, false);
    }
  };
  img.src = primary;
  return img;
}

function mapFace(pose, mood, blink) {
  if (blink) return 'blink';
  if (mood === 'hurt' || mood === 'oops' || pose === 'shock' || pose === 'hurt') return 'wince';
  if (mood === 'cheer' || pose === 'win') return 'laugh';
  if (mood === 'excited' || pose === 'catch' || pose === 'jump') return 'smile';
  if (pose === 'hang') return 'gasp';
  if (pose === 'throw' || mood === 'focus') return 'squint';
  if (pose === 'drum' || pose === 'dance') return 'laugh';
  return 'happy';
}

function computePoseRig(opts) {
  const {
    pose = 'idle',
    phase = 0,
    throwProgress = 0,
    drumSide = 0,
    drumHit = 0,
    withBasket = false,
  } = opts;

  // Defaults (model units & radians)
  const rig = {
    bodyX: 0,
    bodyY: 0,
    bodyTilt: 0,
    headX: 0,
    headY: 0,
    headTilt: 0,
    tailAngle: Math.sin(phase * 1.4) * 0.22,
    leftLeg: 0,
    rightLeg: 0,
    leftLift: 0,
    rightLift: 0,
    leftArm: 0.08,
    rightArm: 0.08,
    armOffsetY: 0,
    armScaleY: 1,
    drawArmsInFront: false,
  };

  switch (pose) {
    case 'run': {
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      rig.bodyY = -Math.abs(s) * 28;
      rig.bodyTilt = 0.09 + c * 0.04;
      rig.headTilt = -0.05 + c * 0.04;
      rig.leftLeg = s * 0.58;
      rig.rightLeg = -s * 0.58;
      rig.leftLift = Math.max(0, s) * 58;
      rig.rightLift = Math.max(0, -s) * 58;
      rig.leftArm = -s * 0.52 + 0.12;
      rig.rightArm = s * 0.52 + 0.12;
      rig.tailAngle = Math.sin(phase * 2) * 0.34 - 0.12;
      break;
    }
    case 'jump': {
      rig.bodyTilt = -0.08;
      rig.headTilt = -0.08;
      rig.leftLeg = -0.45;
      rig.rightLeg = 0.55;
      rig.leftLift = 65;
      rig.rightLift = 35;
      rig.leftArm = 1.65;
      rig.rightArm = 1.85;
      rig.tailAngle = -0.45;
      break;
    }
    case 'land': {
      rig.bodyY = 48;
      rig.bodyTilt = 0.08;
      rig.headY = 24;
      rig.leftLeg = 0.28;
      rig.rightLeg = 0.28;
      rig.leftArm = 0.65;
      rig.rightArm = 0.65;
      rig.tailAngle = 0.35;
      break;
    }
    case 'catch': {
      rig.bodyY = -16;
      rig.headTilt = Math.sin(phase * 2) * 0.06;
      rig.leftArm = 0.72;
      rig.rightArm = 0.72;
      rig.leftLeg = -0.12;
      rig.rightLeg = 0.12;
      rig.tailAngle = Math.sin(phase * 3) * 0.35;
      break;
    }
    case 'shock':
    case 'hurt': {
      rig.bodyTilt = -0.16;
      rig.headTilt = -0.14;
      rig.headY = -16;
      rig.leftArm = 1.45;
      rig.rightArm = 1.55;
      rig.leftLeg = -0.35;
      rig.rightLeg = -0.25;
      rig.leftLift = 35;
      rig.rightLift = 20;
      rig.tailAngle = 0.55;
      break;
    }
    case 'win': {
      const bounce = Math.abs(Math.sin(phase * 2.2));
      rig.bodyY = -bounce * 46;
      rig.headTilt = Math.sin(phase * 2.2) * 0.12;
      rig.leftArm = 2.05 + Math.sin(phase * 4) * 0.22;
      rig.rightArm = 2.05 - Math.sin(phase * 4) * 0.22;
      rig.leftLeg = -0.22 * bounce;
      rig.rightLeg = 0.22 * bounce;
      rig.leftLift = bounce * 40;
      rig.rightLift = bounce * 40;
      rig.tailAngle = Math.sin(phase * 5) * 0.4;
      break;
    }
    case 'hang': {
      // Arms raised high holding the vine, legs tucked/dangling with swing phase
      const sway = Math.sin(phase);
      rig.bodyY = 45;
      rig.headY = 25;
      rig.headTilt = sway * 0.12;
      rig.armOffsetY = -145;
      rig.armScaleY = 1.15;
      rig.leftArm = 2.38 + sway * 0.08;
      rig.rightArm = 2.38 - sway * 0.08;
      rig.leftLeg = 0.32 + sway * 0.28;
      rig.rightLeg = -0.22 + sway * 0.28;
      rig.leftLift = 55;
      rig.rightLift = 35;
      rig.tailAngle = sway * 0.45 - 0.18;
      break;
    }
    case 'throw': {
      // throwProgress: -1 = aiming/pulling back, 0 = ready, +1 = follow-through release
      const p = Math.max(-1, Math.min(1, throwProgress));
      rig.bodyTilt = p * 0.22;
      rig.headTilt = p * 0.1;
      rig.leftArm = 0.45 - p * 0.3;
      // Right arm cocks back (-1) then whips forward (+1)
      rig.rightArm = p < 0 ? 0.4 + (-p) * 1.65 : 0.4 + p * 1.1;
      rig.leftLeg = -0.24 * p;
      rig.rightLeg = 0.28 * p;
      rig.tailAngle = -p * 0.42;
      rig.drawArmsInFront = p > 0.15;
      break;
    }
    case 'drum': {
      const groove = Math.sin(phase);
      const hit = Math.max(0, Math.min(1, drumHit));
      rig.bodyY = Math.abs(groove) * 16 + hit * 18;
      rig.bodyTilt = groove * 0.07 + drumSide * hit * 0.1;
      rig.headTilt = -groove * 0.09 + drumSide * hit * 0.08;
      rig.leftArm = 0.55 + (drumSide <= 0 ? hit * 0.95 : -hit * 0.15);
      rig.rightArm = 0.55 + (drumSide >= 0 ? hit * 0.95 : -hit * 0.15);
      rig.leftLeg = groove * 0.14;
      rig.rightLeg = -groove * 0.14;
      rig.tailAngle = groove * 0.38;
      rig.drawArmsInFront = true;
      break;
    }
    case 'dance': {
      const g = Math.sin(phase);
      rig.bodyY = -Math.abs(g) * 24;
      rig.bodyTilt = g * 0.12;
      rig.headTilt = -g * 0.12;
      rig.leftArm = 1.25 + g * 0.65;
      rig.rightArm = 1.25 - g * 0.65;
      rig.leftLeg = g * 0.32;
      rig.rightLeg = -g * 0.32;
      rig.leftLift = Math.max(0, g) * 38;
      rig.rightLift = Math.max(0, -g) * 38;
      rig.tailAngle = Math.sin(phase * 2) * 0.45;
      break;
    }
    default: {
      // 'idle'
      const breath = Math.sin(phase);
      rig.bodyY = breath * 8;
      rig.headTilt = breath * 0.03;
      rig.leftArm = 0.12 + breath * 0.06;
      rig.rightArm = 0.12 - breath * 0.06;
      break;
    }
  }

  if (withBasket) {
    rig.leftArm = 0.42;
    rig.rightArm = 0.42;
  }

  return rig;
}

function drawBasketOverlay(ctx) {
  // Drawn in model coordinates over the belly/hands area
  ctx.save();
  ctx.translate(MODEL_CENTER_X, 900);
  const wTop = 445;
  const wBot = 335;
  const h = 230;

  // Woven body gradient
  const grad = ctx.createLinearGradient(0, -55, 0, h - 55);
  grad.addColorStop(0, '#F6BA59');
  grad.addColorStop(0.55, '#DC8D32');
  grad.addColorStop(1, '#A95E17');

  ctx.fillStyle = grad;
  ctx.strokeStyle = '#482b20';
  ctx.lineWidth = 28;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-wTop, -55);
  ctx.lineTo(wTop, -55);
  ctx.lineTo(wBot, h - 55);
  ctx.lineTo(-wBot, h - 55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Weave lines
  ctx.strokeStyle = 'rgba(92, 46, 14, 0.55)';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(-wTop * 0.87, 32);
  ctx.lineTo(wTop * 0.87, 32);
  ctx.moveTo(-wTop * 0.8, 105);
  ctx.lineTo(wTop * 0.8, 105);
  for (const frac of [-0.55, -0.2, 0.2, 0.55]) {
    ctx.moveTo(wTop * frac, -42);
    ctx.lineTo(wBot * frac, h - 62);
  }
  ctx.stroke();

  // Rim
  const rimGrad = ctx.createLinearGradient(0, -110, 0, -25);
  rimGrad.addColorStop(0, '#FFE08A');
  rimGrad.addColorStop(1, '#E69B38');
  ctx.fillStyle = rimGrad;
  ctx.strokeStyle = '#482b20';
  ctx.lineWidth = 26;
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(-wTop - 32, -108, (wTop + 32) * 2, 82, 40);
  } else {
    ctx.rect(-wTop - 32, -108, (wTop + 32) * 2, 82);
  }
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function createSoftronActor(initialFur = 'brown', { shirt = null, onReady = null } = {}) {
  let fur = initialFur || 'brown';
  let activeShirt = shirt;
  let destroyed = false;
  let generation = 0;

  const rawImages = {};
  const resolvedUrls = {};
  const cache = {
    parts: {},
    heads: {},
    shirts: {},
  };

  let coreReady = false;
  const readyCallbacks = new Set();
  if (typeof onReady === 'function') readyCallbacks.add(onReady);

  function notifyReady() {
    for (const cb of readyCallbacks) {
      try {
        cb();
      } catch {
        // Ignore callback errors
      }
    }
  }

  function bakePart(key) {
    const img = rawImages.parts;
    if (!img || !img.naturalWidth) return;
    const src = PIECES[key];
    const dst = DESTS[key];
    const c = makeCanvas(dst[2] * PRE_SCALE, dst[3] * PRE_SCALE);
    if (!c) return;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, src[0], src[1], src[2], src[3], 0, 0, c.width, c.height);
    cache.parts[key] = c;
  }

  function bakeShirt(id) {
    const img = rawImages.shirts;
    const src = shirtRect(id);
    if (!img || !img.naturalWidth || !src) return null;
    const dst = DESTS.shirt;
    const c = makeCanvas(dst[2] * PRE_SCALE, dst[3] * PRE_SCALE);
    if (!c) return null;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, src[0], src[1], src[2], src[3], 0, 0, c.width, c.height);
    cache.shirts[id] = c;
    return c;
  }

  function bakeHead(faceName) {
    const c = makeCanvas(HEAD_BOX_W * PRE_SCALE, HEAD_BOX_H * PRE_SCALE);
    if (!c) return;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.scale(PRE_SCALE, PRE_SCALE);
    g.translate(0, 6);

    if (faceName === 'happy' || faceName === 'blink') {
      const base = rawImages.softron;
      if (!base || !base.naturalWidth) return;
      g.save();
      if (typeof Path2D !== 'undefined') {
        g.clip(new Path2D(HEAD_OUTLINE_PATH));
      } else {
        g.beginPath();
        g.rect(0, 0, 1090, 675);
        g.clip();
      }
      g.drawImage(base, 0, 0);
      g.restore();

      if (faceName === 'blink' && rawImages.faces?.naturalWidth) {
        g.save();
        g.beginPath();
        for (const cx of [448, 710]) {
          g.moveTo(cx + 110, 383);
          g.ellipse(cx, 383, 110, 92, 0, 0, Math.PI * 2);
        }
        g.clip();
        const [sx, sy, sw, sh] = FACE_CELLS[0];
        const [dx, dy, dw, dh] = HEAD_FRAME;
        g.drawImage(rawImages.faces, sx, sy, sw, sh, dx, dy + 5, dw, dh);
        g.restore();
      }
      cache.heads[faceName] = c;
      return;
    }

    const entry = FACE_ATLAS[faceName];
    if (!entry) return;
    const [sheet, idx] = entry;
    const img = rawImages[sheet];
    if (!img || !img.naturalWidth) return;
    const [sx, sy, sw, sh] = FACE_CELLS[idx];
    const [dx, dy, dw, dh] = HEAD_FRAME;
    g.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    cache.heads[faceName] = c;
  }

  function bakeAvailable() {
    if (rawImages.parts?.naturalWidth) {
      for (const k of Object.keys(PIECES)) bakePart(k);
    }
    if (rawImages.softron?.naturalWidth) {
      bakeHead('happy');
      if (rawImages.faces?.naturalWidth) bakeHead('blink');
    }
    if (rawImages.faces?.naturalWidth) {
      for (const f of ['asleep', 'laugh', 'smile', 'gasp']) bakeHead(f);
    }
    if (rawImages.reactions?.naturalWidth) {
      for (const f of ['wince', 'worry', 'squint', 'pout']) bakeHead(f);
    }
    if (rawImages.visemes?.naturalWidth) {
      for (const f of ['down', 'left', 'right']) bakeHead(f);
    }
    if (rawImages.shirts?.naturalWidth && activeShirt) {
      bakeShirt(activeShirt);
    }
    const wasReady = coreReady;
    coreReady = Boolean(cache.parts.body && cache.parts.arm && cache.parts.leg && cache.parts.tail && cache.heads.happy);
    if (coreReady && !wasReady) {
      notifyReady();
    } else if (coreReady) {
      notifyReady();
    }
  }

  function loadAll(targetFur) {
    const gen = ++generation;
    coreReady = false;
    cache.parts = {};
    cache.heads = {};
    cache.shirts = {};
    for (const k of Object.keys(rawImages)) delete rawImages[k];

    const sheets = ['softron', 'parts', 'faces', 'reactions', 'visemes', 'shirts'];
    for (const sheet of sheets) {
      resolvedUrls[sheet] = sheet === 'shirts' ? './shirts.webp' : furSheet(sheet, targetFur);
      loadWithFallback(sheet, targetFur, (img, usedUrl, ok) => {
        if (destroyed || gen !== generation) return;
        resolvedUrls[sheet] = usedUrl;
        if (ok && img) {
          rawImages[sheet] = img;
          bakeAvailable();
        }
      });
    }
  }

  function pivot(ctx, x, y, angle, fn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.translate(-x, -y);
    fn();
    ctx.restore();
  }

  function drawArm(ctx, side, angle, offsetY, scaleY) {
    const sprite = cache.parts.arm;
    if (!sprite) return;
    const dst = DESTS.arm;
    ctx.save();
    if (side === 1) {
      ctx.translate(1150, 0);
      ctx.scale(-1, 1);
    }
    ctx.translate(0, offsetY);
    pivot(ctx, 414, 744, angle, () => {
      if (scaleY !== 1) {
        ctx.translate(414, 744);
        ctx.scale(1, scaleY);
        ctx.translate(-414, -744);
      }
      ctx.drawImage(sprite, dst[0], dst[1], dst[2], dst[3]);
    });
    ctx.restore();
  }

  function drawLeg(ctx, side, angle, lift) {
    const sprite = cache.parts.leg;
    if (!sprite) return;
    const dst = DESTS.leg;
    ctx.save();
    if (side === 1) {
      ctx.translate(1150, 0);
      ctx.scale(-1, 1);
    }
    const free = Math.min(1, lift / 28);
    ctx.translate(0, -lift);
    pivot(ctx, 430 + 48 * free, 1214 - 252 * free, angle, () => {
      ctx.drawImage(sprite, dst[0], dst[1], dst[2], dst[3]);
    });
    ctx.restore();
  }

  function resolveHeadCanvas(faceName) {
    if (cache.heads[faceName]) return cache.heads[faceName];
    const fallbacks = {
      wince: 'gasp',
      worry: 'gasp',
      squint: 'smile',
      pout: 'smile',
      blink: 'asleep',
      laugh: 'smile',
      smile: 'happy',
      gasp: 'happy',
      asleep: 'happy',
    };
    const next = fallbacks[faceName];
    if (next && cache.heads[next]) return cache.heads[next];
    return cache.heads.happy || null;
  }

  function draw(ctx, opts = {}) {
    if (!ctx) return;
    const {
      x = 0,
      y = 0,
      scale = 1,
      tilt = 0,
      facing = 1,
      pose = 'idle',
      mood = null,
      phase = 0,
      runPhase = undefined,
      airborne = false,
      withBasket = false,
      blink = false,
      scaleX = 1,
      scaleY = 1,
      anchor = 'center', // 'center' | 'feet' | 'hands'
      shirt: overrideShirt = undefined,
    } = opts;

    const animPhase = runPhase !== undefined ? runPhase : phase;
    const effectivePose = pose === 'idle' && airborne ? 'jump' : pose;

    // Fallback to vector canvas while webp sprites are still loading or in headless/Node
    if (!coreReady) {
      drawSoftronCanvas(ctx, {
        x,
        y: anchor === 'feet' ? y - 37 * scale : anchor === 'hands' ? y + 42 * scale : y,
        scale,
        tilt,
        mood: mood || (effectivePose === 'shock' || effectivePose === 'hurt' ? 'hurt' : effectivePose === 'win' || effectivePose === 'catch' ? 'excited' : 'happy'),
        withBasket,
        runPhase: animPhase,
        airborne: airborne || effectivePose === 'jump' || effectivePose === 'hang',
        facing,
        blink,
        scaleX,
        scaleY,
      });
      return;
    }

    const rig = computePoseRig({ ...opts, pose: effectivePose, phase: animPhase });
    const faceKey = mapFace(effectivePose, mood, blink);
    const headCanvas = resolveHeadCanvas(faceKey);
    const shirtId = overrideShirt !== undefined ? overrideShirt : activeShirt;
    let shirtCanvas = null;
    if (shirtId) {
      shirtCanvas = cache.shirts[shirtId] || bakeShirt(shirtId);
    }

    const s = MODEL_SCALE * scale;
    const anchorY =
      anchor === 'feet' ? 1245 : anchor === 'hands' ? 260 : MODEL_CENTER_Y;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(facing * s * scaleX, s * scaleY);
    ctx.translate(-MODEL_CENTER_X, -anchorY);

    // 1. Ekor (Tail)
    if (cache.parts.tail) {
      const dst = DESTS.tail;
      pivot(ctx, 700, 949, rig.tailAngle, () => {
        ctx.drawImage(
          cache.parts.tail,
          dst[0] + rig.bodyX * 0.5,
          dst[1] + rig.bodyY * 0.5,
          dst[2],
          dst[3]
        );
      });
    }

    // 2. Kaki (Legs)
    drawLeg(ctx, -1, rig.leftLeg, rig.leftLift);
    drawLeg(ctx, 1, rig.rightLeg, rig.rightLift);

    // 3. Badan + Lengan + Kaus + Kepala
    ctx.save();
    ctx.translate(rig.bodyX, rig.bodyY);
    pivot(ctx, 575, 928, rig.bodyTilt, () => {
      // Badan (Body)
      if (cache.parts.body) {
        const dst = DESTS.body;
        ctx.drawImage(cache.parts.body, dst[0], dst[1], dst[2], dst[3]);
      }

      // Lengan di belakang kaus (default)
      if (!rig.drawArmsInFront) {
        drawArm(ctx, -1, rig.leftArm, rig.armOffsetY, rig.armScaleY);
        drawArm(ctx, 1, rig.rightArm, rig.armOffsetY, rig.armScaleY);
      }

      // Kaus (Shirt)
      if (shirtCanvas) {
        const dst = DESTS.shirt;
        ctx.drawImage(shirtCanvas, dst[0], dst[1], dst[2], dst[3]);
      }

      // Lengan di depan untuk lempar/bongo agar tangan terlihat jelas
      if (rig.drawArmsInFront) {
        drawArm(ctx, -1, rig.leftArm, rig.armOffsetY, rig.armScaleY);
        drawArm(ctx, 1, rig.rightArm, rig.armOffsetY, rig.armScaleY);
      }

      // Keranjang anyaman untuk Tangkap Pisang
      if (withBasket) {
        drawBasketOverlay(ctx);
      }

      // Bayangan leher halus di bawah dagu
      ctx.save();
      ctx.translate(573 + rig.headX * 0.4, 648 + rig.headY * 0.48);
      ctx.scale(210, 74);
      const neckShadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      neckShadow.addColorStop(0, 'rgba(40, 17, 8, 0.42)');
      neckShadow.addColorStop(1, 'rgba(28, 16, 5, 0)');
      ctx.fillStyle = neckShadow;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();

      // Kepala (Head)
      if (headCanvas) {
        ctx.save();
        ctx.translate(rig.headX, rig.headY);
        pivot(ctx, 575, 617, rig.headTilt, () => {
          ctx.drawImage(headCanvas, 0, -6, HEAD_BOX_W, HEAD_BOX_H);
        });
        ctx.restore();
      }
    });
    ctx.restore();

    ctx.restore();
  }

  function drawHead(ctx, x, y, size = 64, face = 'happy', { tilt = 0, facing = 1 } = {}) {
    if (!ctx) return;
    const headCanvas = resolveHeadCanvas(face);
    if (!headCanvas) {
      drawSoftronCanvas(ctx, { x, y, scale: size / 84, tilt, facing });
      return;
    }
    const drawW = size * 1.38;
    const drawH = drawW * (HEAD_BOX_H / HEAD_BOX_W);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(facing, 1);
    ctx.drawImage(headCanvas, -drawW * 0.52, -drawH * 0.54, drawW, drawH);
    ctx.restore();
  }

  loadAll(fur);

  return {
    get fur() {
      return fur;
    },
    get ready() {
      return coreReady;
    },
    setFur(nextFur) {
      const normalized = nextFur || 'brown';
      if (normalized === fur) return;
      fur = normalized;
      loadAll(fur);
    },
    setShirt(shirtId) {
      activeShirt = shirtId || null;
      if (activeShirt && rawImages.shirts?.naturalWidth && !cache.shirts[activeShirt]) {
        bakeShirt(activeShirt);
      }
    },
    resolvedSheetUrl(sheet) {
      return resolvedUrls[sheet] || (sheet === 'shirts' ? './shirts.webp' : furSheet(sheet, fur));
    },
    onReady(cb) {
      if (typeof cb !== 'function') return () => {};
      readyCallbacks.add(cb);
      if (coreReady) cb();
      return () => readyCallbacks.delete(cb);
    },
    draw,
    drawHead,
    destroy() {
      destroyed = true;
      readyCallbacks.clear();
      cache.parts = {};
      cache.heads = {};
      cache.shirts = {};
    },
  };
}
