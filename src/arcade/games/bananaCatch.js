import { drawBananaCanvas, drawSoftronCanvas } from '../art.js';

/**
 * Mini-game 1: Tangkap Pisang
 * Geser Softron dengan keranjang anyaman untuk menangkap pisang & buah tropis
 * sambil menghindari kelapa jatuh & durian berduri selama 60 detik.
 */

const ROUND_DURATION = 60;
const MAX_HEARTS = 3;

export function createBananaCatchGame({ container, audio, actor, onHudUpdate, onRoundEnd }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sf-arc-canvas';
  canvas.setAttribute('aria-label', 'Arena permainan Tangkap Pisang');

  const hint = document.createElement('div');
  hint.className = 'sf-arc-hint-chip';
  hint.textContent = 'Geser layar / mouse atau tekan ◀ ▶ untuk bergerak';

  container.innerHTML = '';
  container.appendChild(canvas);
  container.appendChild(hint);

  const ctx = canvas.getContext('2d');

  let width = 800;
  let height = 480;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let destroyed = false;
  let state = 'ready'; // 'ready' | 'playing' | 'paused' | 'ended'
  let roundReported = false;

  // Status permainan
  let score = 0;
  let hearts = MAX_HEARTS;
  let timeLeft = ROUND_DURATION;
  let combo = 0;
  let bestCombo = 0;
  let caughtCount = 0;
  let spawnTimer = 0.5;
  let elapsed = 0;
  let shakeTime = 0;
  let feverNotified = false;

  // Softron
  const player = {
    x: 400,
    vx: 0,
    targetX: null,
    tilt: 0,
    runPhase: 0,
    mood: 'happy',
    moodTimer: 0,
    invulnTimer: 0,
    scaleX: 1,
    scaleY: 1,
    blinkTimer: 2.4,
    isBlinking: false,
  };

  // Input
  const keys = { left: false, right: false };
  let pointerActive = false;
  let activePointerId = null;
  const reducedMotion = () => document.body.classList.contains('reduced');

  // Entitas jatuh, partikel, teks melayang
  let items = [];
  let particles = [];
  let popups = [];

  function resize() {
    if (destroyed) return;
    const rect = container.getBoundingClientRect();
    width = Math.max(300, Math.floor(rect.width || 800));
    height = Math.max(260, Math.floor(rect.height || 480));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    player.x = clamp(player.x, 48, width - 48);
    if (state !== 'playing') {
      render();
    }
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
  }
  window.addEventListener('resize', resize);

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function emitHud() {
    onHudUpdate({
      score,
      hearts,
      maxHearts: MAX_HEARTS,
      timeLeft: Math.ceil(timeLeft),
      combo: combo >= 2 ? combo : 0,
      extraLabel: timeLeft <= 15 && timeLeft > 0 && state === 'playing' ? 'DEMAM PISANG!' : '',
    });
  }

  function resetState() {
    score = 0;
    hearts = MAX_HEARTS;
    timeLeft = ROUND_DURATION;
    combo = 0;
    bestCombo = 0;
    caughtCount = 0;
    spawnTimer = 0.45;
    elapsed = 0;
    shakeTime = 0;
    feverNotified = false;
    roundReported = false;
    items = [];
    particles = [];
    popups = [];
    player.x = width * 0.5;
    player.vx = 0;
    player.targetX = null;
    player.tilt = 0;
    player.mood = 'happy';
    player.moodTimer = 0;
    player.invulnTimer = 0;
    player.scaleX = 1;
    player.scaleY = 1;
    keys.left = false;
    keys.right = false;
    pointerActive = false;
    activePointerId = null;
    emitHud();
  }

  function addPopup(x, y, text, color = '#482b20') {
    popups.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function burstParticles(x, y, color, count = 10, sparkle = false) {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 70 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        r: 3.2 + Math.random() * 3.8,
        color,
        sparkle: sparkle && i % 2 === 0,
        rot: Math.random() * Math.PI,
        life: 0.42 + Math.random() * 0.24,
        maxLife: 0.66,
      });
    }
    if (particles.length > 55) particles.splice(0, particles.length - 55);
  }

  function spawnItem() {
    const isFever = timeLeft <= 15;
    const progress = 1 - timeLeft / ROUND_DURATION;
    const margin = Math.min(54, width * 0.1);
    const span = Math.max(40, width - margin * 2);

    const roll = Math.random();
    let kind = 'banana';
    if (hearts < MAX_HEARTS && roll < 0.055) {
      kind = 'heart';
    } else if (roll < (isFever ? 0.22 : 0.1)) {
      kind = 'golden';
    } else if (roll < (isFever ? 0.4 : 0.28)) {
      kind = 'mango';
    } else if (roll < (isFever ? 0.68 : 0.58)) {
      kind = 'banana';
    } else if (roll < 0.84) {
      kind = 'coconut';
    } else {
      kind = 'spiky';
    }

    // Hindari rintangan jatuh menumpuk tepat di atas buah atau rintangan baru lainnya.
    let x = margin + Math.random() * span;
    for (let tries = 0; tries < 5; tries++) {
      const crowded = items.some((it) => it.y < 95 && Math.abs(it.baseX - x) < 58);
      if (!crowded) break;
      x = margin + Math.random() * span;
    }

    const baseSpeed = height * (0.35 + progress * 0.24 + (isFever ? 0.08 : 0));
    const speedJitter = (Math.random() - 0.3) * height * 0.14;

    items.push({
      kind,
      x,
      y: -26,
      vy: Math.max(150, baseSpeed + speedJitter),
      swayAmp: kind === 'spiky' || kind === 'golden' ? 28 + Math.random() * 24 : 10,
      swayFreq: 2.2 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      baseX: x,
      rot: (Math.random() - 0.5) * 0.6,
      vrot: (Math.random() - 0.5) * 2.6,
      r: kind === 'golden' ? 20 : kind === 'coconut' ? 19 : 18,
    });
  }

  function finishRound(reason) {
    if (roundReported || destroyed) return;
    roundReported = true;
    state = 'ended';
    stopLoop();
    emitHud();

    const stars = score >= 420 ? 3 : score >= 220 ? 2 : score >= 80 ? 1 : 0;
    const won = reason === 'time' && score >= 80;
    if (won) {
      audio.playVictory();
    } else {
      audio.playGameOver();
    }

    const summary =
      reason === 'hearts'
        ? `Softron menangkap ${caughtCount} buah sebelum 3 hati habis (kombo tertinggi x${Math.max(1, bestCombo)}).`
        : `Waktu habis! Softron menangkap ${caughtCount} buah dengan kombo tertinggi x${Math.max(1, bestCombo)}!`;

    onRoundEnd({ score, stars, summary, won });
  }

  function update(dt) {
    elapsed += dt;
    timeLeft = Math.max(0, timeLeft - dt);

    if (timeLeft <= 15 && !feverNotified && timeLeft > 0) {
      feverNotified = true;
      audio.playBonus();
      addPopup(width * 0.5, height * 0.34, 'DEMAM PISANG!', '#CF8710');
    }

    if (timeLeft <= 0) {
      finishRound('time');
      return;
    }

    // Kedipan mata Softron
    player.blinkTimer -= dt;
    if (player.blinkTimer <= 0) {
      player.isBlinking = !player.isBlinking;
      player.blinkTimer = player.isBlinking ? 0.12 : 2.2 + Math.random() * 2.2;
    }

    if (player.moodTimer > 0) {
      player.moodTimer -= dt;
      if (player.moodTimer <= 0) player.mood = 'happy';
    }
    if (player.invulnTimer > 0) {
      player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    }

    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
    }

    // Squash & stretch pulih
    player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 12);
    player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 12);

    // Gerakan Softron (keyboard atau pointer)
    const maxSpeed = Math.max(460, width * 0.85);
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (dir !== 0) {
      player.targetX = null;
      player.vx += (dir * maxSpeed - player.vx) * Math.min(1, dt * 15);
      player.x += player.vx * dt;
    } else if (player.targetX !== null) {
      const diff = player.targetX - player.x;
      const desired = clamp(diff * 14, -maxSpeed * 1.4, maxSpeed * 1.4);
      player.vx += (desired - player.vx) * Math.min(1, dt * 18);
      player.x += player.vx * dt;
      if (Math.abs(diff) < 2 && !pointerActive) {
        player.targetX = null;
      }
    } else {
      player.vx *= Math.max(0, 1 - dt * 14);
      player.x += player.vx * dt;
    }

    const halfW = 46;
    player.x = clamp(player.x, halfW, width - halfW);
    player.tilt = clamp(player.vx / 1400, -0.22, 0.22);
    player.runPhase += (Math.abs(player.vx) * 0.032 + 2.2) * dt;

    // Spawn item
    const isFever = timeLeft <= 15;
    const progress = 1 - timeLeft / ROUND_DURATION;
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnItem();
      const baseInterval = isFever ? 0.36 : 0.72 - progress * 0.24;
      spawnTimer = Math.max(0.28, baseInterval + (Math.random() - 0.5) * 0.18);
    }

    const playerY = height - 66;
    const basketY = playerY + 12;
    const catchRx = 46;
    const catchRy = 30;

    // Update items & kolisi
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;
      it.phase += it.swayFreq * dt;
      it.x = clamp(it.baseX + Math.sin(it.phase) * it.swayAmp, 24, width - 24);
      it.rot += it.vrot * dt;

      const dx = it.x - player.x;
      const dy = it.y - basketY;
      const hit = Math.abs(dx) < catchRx + it.r * 0.45 && Math.abs(dy) < catchRy + it.r * 0.45;

      if (hit) {
        items.splice(i, 1);
        if (it.kind === 'coconut' || it.kind === 'spiky') {
          if (player.invulnTimer > 0) continue;
          hearts = Math.max(0, hearts - 1);
          combo = 0;
          player.invulnTimer = 0.75;
          player.mood = 'hurt';
          player.moodTimer = 0.6;
          player.scaleX = 1.18;
          player.scaleY = 0.82;
          shakeTime = reducedMotion() ? 0 : 0.28;
          audio.playHurt();
          burstParticles(it.x, basketY, '#FF6F59', 12);
          addPopup(player.x, playerY - 46, 'Aduh! -1 Hati', '#D94A36');
          emitHud();
          if (hearts <= 0) {
            finishRound('hearts');
            return;
          }
        } else if (it.kind === 'heart') {
          caughtCount += 1;
          if (hearts < MAX_HEARTS) {
            hearts += 1;
            addPopup(player.x, playerY - 46, '+1 Hati!', '#E6496C');
          } else {
            score += 25;
            addPopup(player.x, playerY - 46, '+25 Bonus!', '#E6496C');
          }
          player.mood = 'excited';
          player.moodTimer = 0.45;
          player.scaleX = 0.88;
          player.scaleY = 1.14;
          audio.playHeal();
          burstParticles(it.x, basketY, '#FF758F', 12);
          emitHud();
        } else {
          caughtCount += 1;
          combo += 1;
          if (combo > bestCombo) bestCombo = combo;
          const mult = Math.min(4, 1 + Math.floor((combo - 1) / 4));
          const basePts = it.kind === 'golden' ? 35 : it.kind === 'mango' ? 20 : 10;
          const gained = basePts * mult;
          score += gained;
          player.mood = 'excited';
          player.moodTimer = 0.35;
          player.scaleX = 1.14;
          player.scaleY = 0.88;

          if (it.kind === 'golden') {
            audio.playBonus();
            burstParticles(it.x, basketY, '#FFD43B', 13, true);
            addPopup(player.x, playerY - 48, `PISANG EMAS +${gained}!`, '#C97B0C');
          } else {
            audio.playCatch(combo);
            burstParticles(it.x, basketY, it.kind === 'mango' ? '#FF9F33' : '#FFE066', 8, combo >= 3);
            const label = mult > 1 ? `+${gained} (x${mult})` : `+${gained}`;
            addPopup(player.x, playerY - 42, label, '#0D8D7F');
          }
          emitHud();
        }
        continue;
      }

      if (it.y > height + 34) {
        if (it.kind === 'banana' || it.kind === 'golden') {
          // Pisang terlewat mereset kombo saja (tidak mengurangi hati agar ramah & seru)
          if (combo >= 2) {
            combo = 0;
            emitHud();
          }
        }
        items.splice(i, 1);
      }
    }

    // Update partikel
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Update popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 48 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    emitHud();
  }

  function drawItem(it) {
    if (it.kind === 'banana' || it.kind === 'golden') {
      ctx.save();
      if (it.kind === 'golden') {
        const aura = ctx.createRadialGradient(it.x, it.y, 4, it.x, it.y, it.r * 1.45);
        aura.addColorStop(0, 'rgba(255, 232, 110, 0.52)');
        aura.addColorStop(1, 'rgba(255, 232, 110, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(it.x, it.y, it.r * 1.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(72, 43, 32, 0.14)';
        ctx.beginPath();
        ctx.ellipse(it.x + 2, it.y + 4, it.r * 0.78, it.r * 0.55, it.rot, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawBananaCanvas(ctx, it.x, it.y, it.r, it.kind === 'golden', it.rot);
      return;
    }

    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.rot);

    // Bayangan halus di belakang buah
    ctx.fillStyle = 'rgba(72, 43, 32, 0.16)';
    ctx.beginPath();
    ctx.ellipse(2.5, 4.5, it.r * 0.85, it.r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    if (it.kind === 'mango') {
      const grad = ctx.createRadialGradient(-5, -5, 2, 1, 2, 18);
      grad.addColorStop(0, '#FFE06B');
      grad.addColorStop(0.45, '#FF9E2C');
      grad.addColorStop(1, '#DF5328');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 2, 13.5, 16.5, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Kilau permukaan mangga
      ctx.fillStyle = 'rgba(255, 250, 215, 0.75)';
      ctx.beginPath();
      ctx.ellipse(-4.5, -3.5, 3.4, 6.5, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Daun mangga bergradasi
      const leafGrad = ctx.createLinearGradient(-1, -18, 12, -10);
      leafGrad.addColorStop(0, '#5BE28D');
      leafGrad.addColorStop(1, '#239A58');
      ctx.fillStyle = leafGrad;
      ctx.beginPath();
      ctx.ellipse(5.5, -14, 7.5, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (it.kind === 'heart') {
      const grad = ctx.createRadialGradient(-5, -6, 2, 0, 1, 19);
      grad.addColorStop(0, '#FFA3B4');
      grad.addColorStop(0.45, '#FF5470');
      grad.addColorStop(1, '#C41D44');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 14.5);
      ctx.bezierCurveTo(-18.5, 2, -16.5, -14.5, -6, -14.5);
      ctx.bezierCurveTo(-1, -14.5, 0, -9, 0, -7);
      ctx.bezierCurveTo(0, -9, 1, -14.5, 6, -14.5);
      ctx.bezierCurveTo(16.5, -14.5, 18.5, 2, 0, 14.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.ellipse(-6.5, -7.2, 3.6, 2.3, -0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (it.kind === 'coconut') {
      const grad = ctx.createRadialGradient(-5, -6, 2, 0, 2, 18);
      grad.addColorStop(0, '#B07043');
      grad.addColorStop(0.55, '#7C4B2C');
      grad.addColorStop(1, '#4C2A16');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Kilau halus & serat kelapa
      ctx.strokeStyle = 'rgba(255, 224, 184, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, -2, 12.5, -2.5, -1.2);
      ctx.stroke();

      ctx.fillStyle = '#3B2013';
      for (const [cx, cy, cr] of [[-5, -4, 2.5], [5, -4, 2.5], [0, 4, 2.7]]) {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 214, 170, 0.35)';
        ctx.beginPath();
        ctx.arc(cx + 0.8, cy + 0.9, cr * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3B2013';
      }
    } else if (it.kind === 'spiky') {
      const grad = ctx.createRadialGradient(-4, -5, 2, 0, 1, 20);
      grad.addColorStop(0, '#B9D652');
      grad.addColorStop(0.55, '#7B9B30');
      grad.addColorStop(1, '#4B6619');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.3;
      const spikes = 10;
      ctx.beginPath();
      for (let s = 0; s < spikes * 2; s++) {
        const rad = s % 2 === 0 ? 19.5 : 12;
        const a = (Math.PI * s) / spikes;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sorotan tengah durian
      ctx.fillStyle = 'rgba(244, 255, 190, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-4, -5, 5, 3.2, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Mata bahaya tegas
      ctx.fillStyle = '#FF5E47';
      ctx.beginPath();
      ctx.arc(-4.2, -0.5, 2.6, 0, Math.PI * 2);
      ctx.arc(4.2, -0.5, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7.5, -4.5);
      ctx.lineTo(-1.8, -2.5);
      ctx.moveTo(7.5, -4.5);
      ctx.lineTo(1.8, -2.5);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPalmCanopy(side, sway) {
    ctx.save();
    if (side === 1) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    // Daun belakang lebih gelap untuk kedalaman
    const backGrad = ctx.createLinearGradient(0, 0, 128, 72);
    backGrad.addColorStop(0, '#1B7F54');
    backGrad.addColorStop(1, '#2BA468');
    ctx.fillStyle = backGrad;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.quadraticCurveTo(68, 2 + sway * 0.7, 132, 34 + sway);
    ctx.quadraticCurveTo(66, 36 + sway * 0.5, -8, 66);
    ctx.closePath();
    ctx.fill();

    // Daun depan cerah terkena matahari
    const frontGrad = ctx.createLinearGradient(0, 0, 108, 56);
    frontGrad.addColorStop(0, '#2EB872');
    frontGrad.addColorStop(1, '#68DC86');
    ctx.fillStyle = frontGrad;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.quadraticCurveTo(54, 14 + sway, 106, 54 + sway * 1.1);
    ctx.quadraticCurveTo(44, 48 + sway * 0.5, -6, 76);
    ctx.closePath();
    ctx.fill();

    // Tulang daun tipis
    ctx.strokeStyle = 'rgba(255, 250, 200, 0.42)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(46, 22 + sway * 0.75, 96, 49 + sway);
    ctx.stroke();

    ctx.restore();
  }

  function drawBackground() {
    const isFever = timeLeft <= 15 && state === 'playing';
    const animT = reducedMotion() ? 0 : elapsed;

    // 1. Langit tropis bergradasi
    const sky = ctx.createLinearGradient(0, 0, 0, height - 90);
    if (isFever) {
      sky.addColorStop(0, '#FFD45C');
      sky.addColorStop(0.52, '#FFE9A8');
      sky.addColorStop(1, '#C5F7E8');
    } else {
      sky.addColorStop(0, '#4ACBF0');
      sky.addColorStop(0.55, '#A7F1EA');
      sky.addColorStop(1, '#FFF1C7');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // 2. Matahari + sorotan sinar lembut
    const sunX = width - 82;
    const sunY = 66;
    ctx.save();
    ctx.translate(sunX, sunY);
    const beamAngle = animT * 0.12;
    ctx.rotate(beamAngle);
    ctx.fillStyle = isFever ? 'rgba(255, 240, 150, 0.22)' : 'rgba(255, 248, 200, 0.16)';
    for (let r = 0; r < 8; r++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-14, 240);
      ctx.lineTo(14, 240);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    const sunHalo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 64);
    sunHalo.addColorStop(0, 'rgba(255, 245, 175, 0.92)');
    sunHalo.addColorStop(0.45, 'rgba(255, 224, 102, 0.38)');
    sunHalo.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFE474';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 25, 0, Math.PI * 2);
    ctx.fill();

    // 3. Awan melayang berlapis
    for (let c = 0; c < 3; c++) {
      const cx = ((animT * (12 + c * 5) + c * 290) % (width + 200)) - 100;
      const cy = 50 + c * 36;
      ctx.fillStyle = 'rgba(210, 242, 246, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx + 19, cy + 9, 34, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Siluet pulau & gunung berapi berkabut di cakrawala
    const seaY = height - 106;
    const islandGrad = ctx.createLinearGradient(0, seaY - 76, 0, seaY);
    islandGrad.addColorStop(0, 'rgba(67, 178, 170, 0.56)');
    islandGrad.addColorStop(1, 'rgba(130, 224, 212, 0.35)');
    ctx.fillStyle = islandGrad;
    ctx.beginPath();
    ctx.moveTo(width * 0.04, seaY + 2);
    ctx.quadraticCurveTo(width * 0.16, seaY - 46, width * 0.25, seaY - 68);
    ctx.quadraticCurveTo(width * 0.33, seaY - 44, width * 0.44, seaY + 2);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width * 0.62, seaY + 2);
    ctx.quadraticCurveTo(width * 0.76, seaY - 44, width * 0.89, seaY - 26);
    ctx.quadraticCurveTo(width * 0.96, seaY - 14, width * 1.02, seaY + 2);
    ctx.closePath();
    ctx.fill();

    // 5. Laguna berkilau dengan gradasi & riak ombak lembut
    const seaGrad = ctx.createLinearGradient(0, seaY, 0, height - 62);
    seaGrad.addColorStop(0, '#1BB0A9');
    seaGrad.addColorStop(0.55, '#33CBBF');
    seaGrad.addColorStop(1, '#77E6DA');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaY, width, 48);

    // Kilau pantulan matahari di permukaan air
    ctx.fillStyle = 'rgba(255, 248, 195, 0.36)';
    for (let s = 0; s < 4; s++) {
      const shimmerW = 34 - s * 5 + Math.sin(animT * 3 + s) * 4;
      ctx.beginPath();
      ctx.ellipse(sunX - 18 + Math.sin(animT * 2 + s) * 6, seaY + 7 + s * 8, shimmerW, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    for (let w = 0; w < 6; w++) {
      const wx = ((w * 165 + animT * 18) % (width + 120)) - 60;
      ctx.beginPath();
      ctx.ellipse(wx, seaY + 13 + (w % 2) * 11, 26, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Buih ombak tipis di tepi pantai
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, height - 68);
    ctx.quadraticCurveTo(width * 0.5, height - 86, width, height - 66);
    ctx.stroke();

    // 6. Pantai pasir hangat bergradasi
    const sandGrad = ctx.createLinearGradient(0, height - 84, 0, height - 30);
    sandGrad.addColorStop(0, '#FCE5A4');
    sandGrad.addColorStop(1, '#E8BE6E');
    ctx.fillStyle = sandGrad;
    ctx.beginPath();
    ctx.moveTo(0, height - 68);
    ctx.quadraticCurveTo(width * 0.5, height - 86, width, height - 66);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // 7. Tepi rumput tropis berlapis
    const backGrass = ctx.createLinearGradient(0, height - 52, 0, height);
    backGrass.addColorStop(0, '#6BD372');
    backGrass.addColorStop(1, '#44AD58');
    ctx.fillStyle = backGrass;
    ctx.beginPath();
    ctx.moveTo(0, height - 42);
    ctx.quadraticCurveTo(width * 0.28, height - 52, width * 0.64, height - 42);
    ctx.quadraticCurveTo(width * 0.86, height - 36, width, height - 45);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    const frontGrass = ctx.createLinearGradient(0, height - 26, 0, height);
    frontGrass.addColorStop(0, '#4AB95D');
    frontGrass.addColorStop(1, '#2F8F45');
    ctx.fillStyle = frontGrass;
    ctx.beginPath();
    ctx.moveTo(0, height - 20);
    ctx.quadraticCurveTo(width * 0.45, height - 28, width, height - 18);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // 8. Kanopi daun palem di sisi kiri & kanan atas
    const sway = Math.sin(animT * 2) * 5.5;
    drawPalmCanopy(-1, sway);
    drawPalmCanopy(1, -sway);
  }

  function render() {
    ctx.save();
    if (shakeTime > 0 && !reducedMotion()) {
      const mag = shakeTime * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();

    // Bayangan kontak lembut Softron yang ikut memipih/memanjang saat squash-stretch
    const playerY = height - 66;
    const playerScale = Math.min(1.06, Math.max(0.84, width / 640));
    const shadowY = playerY + 35 * playerScale;
    const shadowRx = 35 * playerScale * (0.7 + 0.3 * player.scaleX);
    const shadowRy = 9 * playerScale * (0.85 + 0.15 * player.scaleX);
    const shadowGrad = ctx.createRadialGradient(player.x, shadowY, 3, player.x, shadowY, shadowRx);
    shadowGrad.addColorStop(0, 'rgba(46, 26, 16, 0.3)');
    shadowGrad.addColorStop(1, 'rgba(46, 26, 16, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(player.x, shadowY, shadowRx, shadowRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Item jatuh
    for (const it of items) {
      drawItem(it);
    }

    // Softron dengan keranjang (kedip singkat saat masa kebal pasca benturan)
    const invulnFlash = player.invulnTimer > 0 && Math.floor(player.invulnTimer * 14) % 2 === 0;
    if (!invulnFlash) {
      const pose =
        player.mood === 'hurt'
          ? 'shock'
          : player.mood === 'excited'
            ? 'catch'
            : Math.abs(player.vx) > 25
              ? 'run'
              : 'idle';
      if (actor) {
        actor.draw(ctx, {
          x: player.x,
          y: playerY,
          scale: playerScale,
          tilt: player.tilt,
          facing: 1,
          pose,
          mood: player.mood,
          phase: player.runPhase,
          withBasket: true,
          blink: player.isBlinking,
          scaleX: player.scaleX,
          scaleY: player.scaleY,
          anchor: 'center',
        });
      } else {
        drawSoftronCanvas(ctx, {
          x: player.x,
          y: playerY,
          scale: playerScale,
          tilt: player.tilt,
          mood: player.mood,
          withBasket: true,
          runPhase: player.runPhase,
          blink: player.isBlinking,
          scaleX: player.scaleX,
          scaleY: player.scaleY,
        });
      }
    }

    // Partikel
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      if (p.sparkle) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot + elapsed * 4);
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 1.4);
        ctx.lineTo(p.r * 0.45, -p.r * 0.45);
        ctx.lineTo(p.r * 1.4, 0);
        ctx.lineTo(p.r * 0.45, p.r * 0.45);
        ctx.lineTo(0, p.r * 1.4);
        ctx.lineTo(-p.r * 0.45, p.r * 0.45);
        ctx.lineTo(-p.r * 1.4, 0);
        ctx.lineTo(-p.r * 0.45, -p.r * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Popups skor
    ctx.textAlign = 'center';
    ctx.font = "800 18px 'Baloo 2', system-ui, sans-serif";
    for (const pop of popups) {
      ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#FFF9EE';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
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

  function updatePointer(e) {
    if (state !== 'playing') return;
    const rect = canvas.getBoundingClientRect();
    player.targetX = clamp(e.clientX - rect.left, 44, width - 44);
  }

  function onPointerDown(e) {
    if (e.isPrimary === false) return;
    audio.unlock();
    pointerActive = true;
    activePointerId = e.pointerId;
    canvas.setPointerCapture?.(e.pointerId);
    updatePointer(e);
  }

  function onPointerMove(e) {
    if (pointerActive && (activePointerId == null || e.pointerId === activePointerId)) {
      updatePointer(e);
    } else if (!pointerActive && e.pointerType === 'mouse') {
      updatePointer(e);
    }
  }

  function onPointerUp(e) {
    if (activePointerId != null && e?.pointerId != null && e.pointerId !== activePointerId) return;
    pointerActive = false;
    activePointerId = null;
  }

  function clearInputs() {
    keys.left = false;
    keys.right = false;
    pointerActive = false;
    activePointerId = null;
  }

  function onKeyDown(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = true;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = true;
    }
  }

  function onKeyUp(e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = false;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = false;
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
  const unsubActor = actor?.onReady?.(() => {
    if (!destroyed && state !== 'playing') render();
  });

  return {
    start() {
      if (destroyed) return;
      audio.unlock();
      audio.playStart();
      resetState();
      state = 'playing';
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
    },
    pause() {
      if (state === 'playing') {
        state = 'paused';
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
      unsubActor?.();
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
