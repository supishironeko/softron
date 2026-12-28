import { drawBananaCanvas, drawSoftronCanvas } from '../art.js';

/**
 * Mini-game 1: Tangkap Pisang
 * Geser Softron dengan keranjang anyaman untuk menangkap pisang & buah tropis
 * sambil menghindari kelapa jatuh & durian berduri selama 60 detik.
 */

const ROUND_DURATION = 60;
const MAX_HEARTS = 3;

export function createBananaCatchGame({ container, audio, onHudUpdate, onRoundEnd }) {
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

  function burstParticles(x, y, color, count = 10) {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const speed = 70 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        r: 3.5 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
      });
    }
    if (particles.length > 70) particles.splice(0, particles.length - 70);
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
            burstParticles(it.x, basketY, '#FFD43B', 15);
            addPopup(player.x, playerY - 48, `PISANG EMAS +${gained}!`, '#C97B0C');
          } else {
            audio.playCatch(combo);
            burstParticles(it.x, basketY, it.kind === 'mango' ? '#FF9F33' : '#FFE066', 9);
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
      drawBananaCanvas(ctx, it.x, it.y, it.r, it.kind === 'golden', it.rot);
      return;
    }

    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.rot);

    if (it.kind === 'mango') {
      ctx.fillStyle = '#FF9B30';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 16, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE07A';
      ctx.beginPath();
      ctx.ellipse(-4, -3, 3.5, 6, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#35C47C';
      ctx.beginPath();
      ctx.ellipse(5, -14, 7, 3.8, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (it.kind === 'heart') {
      ctx.fillStyle = '#FF5D73';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.bezierCurveTo(-18, 2, -16, -14, -6, -14);
      ctx.bezierCurveTo(-1, -14, 0, -9, 0, -7);
      ctx.bezierCurveTo(0, -9, 1, -14, 6, -14);
      ctx.bezierCurveTo(16, -14, 18, 2, 0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(-6, -7, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (it.kind === 'coconut') {
      ctx.fillStyle = '#7C4B2C';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#482b20';
      ctx.beginPath();
      ctx.arc(-5, -4, 2.4, 0, Math.PI * 2);
      ctx.arc(5, -4, 2.4, 0, Math.PI * 2);
      ctx.arc(0, 4, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (it.kind === 'spiky') {
      ctx.fillStyle = '#7E9E34';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.3;
      const spikes = 10;
      ctx.beginPath();
      for (let s = 0; s < spikes * 2; s++) {
        const rad = s % 2 === 0 ? 19 : 12;
        const a = (Math.PI * s) / spikes;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FF6F59';
      ctx.beginPath();
      ctx.arc(-4, -1, 2.4, 0, Math.PI * 2);
      ctx.arc(4, -1, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBackground() {
    const isFever = timeLeft <= 15 && state === 'playing';
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    if (isFever) {
      sky.addColorStop(0, '#FFE37A');
      sky.addColorStop(0.55, '#B4F5E4');
      sky.addColorStop(1, '#F9DF9F');
    } else {
      sky.addColorStop(0, '#6CE0F7');
      sky.addColorStop(0.6, '#C4F7EA');
      sky.addColorStop(1, '#F9E3A9');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Matahari tropis
    const sunX = width - 78;
    const sunY = 64;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.fillStyle = 'rgba(255, 224, 102, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, 44 + Math.sin(elapsed * 2.5) * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Awan melayang
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    for (let c = 0; c < 3; c++) {
      const cx = ((elapsed * (14 + c * 6) + c * 290) % (width + 180)) - 90;
      const cy = 54 + c * 38;
      ctx.beginPath();
      ctx.arc(cx, cy, 19, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy, 17, 0, Math.PI * 2);
      ctx.fill();
    }

    // Laut laguna jauh
    const seaY = height - 102;
    ctx.fillStyle = '#2EC4B6';
    ctx.fillRect(0, seaY, width, 42);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    for (let w = 0; w < 6; w++) {
      const wx = ((w * 170 + elapsed * 18) % (width + 120)) - 60;
      ctx.beginPath();
      ctx.ellipse(wx, seaY + 14 + (w % 2) * 10, 28, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pantai pasir & rumput
    ctx.fillStyle = '#F6D78E';
    ctx.beginPath();
    ctx.moveTo(0, height - 70);
    ctx.quadraticCurveTo(width * 0.5, height - 88, width, height - 68);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#5AC469';
    ctx.beginPath();
    ctx.moveTo(0, height - 38);
    ctx.quadraticCurveTo(width * 0.3, height - 48, width * 0.65, height - 38);
    ctx.quadraticCurveTo(width * 0.85, height - 32, width, height - 42);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Daun palem kiri & kanan atas
    const sway = Math.sin(elapsed * 2) * 6;
    ctx.fillStyle = '#2FB373';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(55, 8 + sway, 102, 42 + sway);
    ctx.quadraticCurveTo(45, 36 + sway * 0.5, 0, 56);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(width, 0);
    ctx.quadraticCurveTo(width - 55, 10 - sway, width - 102, 44 - sway);
    ctx.quadraticCurveTo(width - 45, 38 - sway * 0.5, width, 58);
    ctx.closePath();
    ctx.fill();
  }

  function render() {
    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeTime * 22;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();

    // Bayangan Softron
    const playerY = height - 66;
    ctx.fillStyle = 'rgba(72, 43, 32, 0.18)';
    ctx.beginPath();
    ctx.ellipse(player.x, playerY + 33, 34, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Item jatuh
    for (const it of items) {
      drawItem(it);
    }

    // Softron dengan keranjang (kedip singkat saat masa kebal pasca benturan)
    const invulnFlash = player.invulnTimer > 0 && Math.floor(player.invulnTimer * 14) % 2 === 0;
    if (!invulnFlash) {
      drawSoftronCanvas(ctx, {
        x: player.x,
        y: playerY,
        scale: Math.min(1.06, Math.max(0.84, width / 640)),
        tilt: player.tilt,
        mood: player.mood,
        withBasket: true,
        runPhase: player.runPhase,
        blink: player.isBlinking,
        scaleX: player.scaleX,
        scaleY: player.scaleY,
      });
    }

    // Partikel
    for (const p of particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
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
