import { drawBananaCanvas, drawSoftronCanvas } from '../art.js';

/**
 * Mini-game 2: Lompat Rimba
 * Lari cepat menyusuri jalur hutan tropis, lompat & lompat ganda melewati
 * batang kayu, totem karang, kepiting pantai, dan burung toucan!
 */

const MAX_HEARTS = 3;

export function createJungleJumpGame({ container, audio, onHudUpdate, onRoundEnd }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'sf-arc-canvas';
  canvas.setAttribute('aria-label', 'Arena permainan Lompat Rimba');

  const touchBar = document.createElement('div');
  touchBar.className = 'sf-arc-touch-bar';
  touchBar.innerHTML = `
    <button type="button" class="sf-arc-touch-pad" data-act="drop" aria-label="Turun cepat">⬇ Turun</button>
    <button type="button" class="sf-arc-touch-pad" data-act="jump" aria-label="Lompat">⬆ Lompat!</button>
  `;

  const hint = document.createElement('div');
  hint.className = 'sf-arc-hint-chip';
  hint.textContent = 'Ketuk / Spasi untuk lompat (2x lompat ganda) · ⬇ turun cepat';

  container.innerHTML = '';
  container.appendChild(canvas);
  container.appendChild(hint);
  container.appendChild(touchBar);

  const ctx = canvas.getContext('2d');
  const jumpBtn = touchBar.querySelector('[data-act="jump"]');
  const dropBtn = touchBar.querySelector('[data-act="drop"]');

  let width = 800;
  let height = 460;
  let groundY = 365;
  let dpr = 1;
  let rafId = null;
  let lastTime = 0;
  let destroyed = false;
  let state = 'ready';
  let roundReported = false;

  // Status ronde
  let score = 0;
  let distanceScore = 0;
  let bonusScore = 0;
  let hearts = MAX_HEARTS;
  let bananasCollected = 0;
  let speed = 310;
  let distance = 0;
  let elapsed = 0;
  let spawnObstacleTimer = 1.1;
  let shakeTime = 0;

  // Fisika Softron
  const runner = {
    x: 130,
    y: 0, // offset dari groundY (0 = di tanah, negatif = di udara)
    vy: 0,
    jumpsLeft: 2,
    coyoteTimer: 0,
    jumpBuffer: 0,
    invulnTimer: 0,
    spinAngle: 0,
    tilt: 0.08,
    runPhase: 0,
    scaleX: 1,
    scaleY: 1,
    mood: 'happy',
    moodTimer: 0,
    blinkTimer: 2.2,
    isBlinking: false,
  };
  const reducedMotion = () => document.body.classList.contains('reduced');

  let obstacles = [];
  let collectibles = [];
  let particles = [];
  let popups = [];

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function resize() {
    if (destroyed) return;
    const rect = container.getBoundingClientRect();
    width = Math.max(300, Math.floor(rect.width || 800));
    height = Math.max(260, Math.floor(rect.height || 460));
    groundY = Math.floor(height * 0.78);
    runner.x = clamp(Math.floor(width * 0.19), 72, 165);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (state !== 'playing') render();
  }

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
  }
  window.addEventListener('resize', resize);

  function emitHud() {
    onHudUpdate({
      score,
      hearts,
      maxHearts: MAX_HEARTS,
      timeLeft: null,
      combo: 0,
      extraLabel: `🍌 ${bananasCollected}`,
    });
  }

  function resetState() {
    score = 0;
    distanceScore = 0;
    bonusScore = 0;
    hearts = MAX_HEARTS;
    bananasCollected = 0;
    speed = 310;
    distance = 0;
    elapsed = 0;
    spawnObstacleTimer = 1.05;
    shakeTime = 0;
    roundReported = false;
    obstacles = [];
    collectibles = [];
    particles = [];
    popups = [];

    runner.y = 0;
    runner.vy = 0;
    runner.jumpsLeft = 2;
    runner.coyoteTimer = 0.09;
    runner.jumpBuffer = 0;
    runner.invulnTimer = 0;
    runner.spinAngle = 0;
    runner.tilt = 0.08;
    runner.scaleX = 1;
    runner.scaleY = 1;
    runner.mood = 'happy';
    runner.moodTimer = 0;

    emitHud();
  }

  function addPopup(x, y, text, color = '#0D8D7F') {
    popups.push({ x, y, text, color, life: 0.85, maxLife: 0.85 });
  }

  function spawnDust(x, y, color = '#FFF6DF', count = 7) {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 8,
        vx: -40 - Math.random() * 110,
        vy: -30 - Math.random() * 90,
        r: 3 + Math.random() * 4.5,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
      });
    }
    if (particles.length > 70) particles.splice(0, particles.length - 70);
  }

  function triggerJump() {
    if (state !== 'playing') return;
    audio.unlock();
    runner.jumpBuffer = 0.12;
  }

  function executeJump() {
    const canGroundJump = runner.y >= -2 || runner.coyoteTimer > 0;
    if (canGroundJump) {
      runner.vy = -590;
      runner.jumpsLeft = 1;
      runner.coyoteTimer = 0;
      runner.jumpBuffer = 0;
      runner.scaleX = 0.82;
      runner.scaleY = 1.22;
      audio.playJump(false);
      spawnDust(runner.x, groundY + 12, '#FFF3D4', 8);
      return true;
    }
    if (runner.jumpsLeft > 0) {
      runner.vy = -530;
      runner.jumpsLeft = 0;
      runner.jumpBuffer = 0;
      runner.spinAngle = Math.PI * 2;
      runner.scaleX = 0.85;
      runner.scaleY = 1.18;
      audio.playJump(true);
      spawnDust(runner.x, groundY + runner.y + 12, '#47D7C5', 10);
      return true;
    }
    return false;
  }

  function triggerFastFall() {
    if (state !== 'playing') return;
    if (runner.y < -10) {
      runner.vy = Math.max(runner.vy, 680);
    }
  }

  function spawnObstacleAndFruits() {
    const startX = width + 60;
    const minClearance = Math.max(240, speed * 0.58);
    const rightmost = obstacles.reduce((best, o) => (!best || o.x > best.x ? o : best), null);
    if (rightmost && startX - rightmost.x < minClearance) {
      spawnObstacleTimer = 0.22;
      return;
    }

    const progress = Math.min(1, distance / 9000);
    const roll = Math.random();
    let kind = 'log';
    if (roll < 0.36) {
      kind = 'log';
    } else if (roll < 0.62) {
      kind = 'crab';
    } else if (roll < 0.84) {
      kind = 'totem';
    } else if (distance > 650) {
      kind = 'toucan';
    }
    // Cegah rintangan cepat (toucan/kepiting) menyalip totem di depan dan menumpuk mustahil.
    if ((kind === 'toucan' || kind === 'crab') && rightmost && (rightmost.kind === 'totem' || rightmost.kind === 'log') && startX - rightmost.x < minClearance * 1.45) {
      kind = 'log';
    }

    let obs;
    if (kind === 'log') {
      obs = { kind, x: startX, y: groundY - 22, w: 38, h: 42, passed: false, phase: 0 };
    } else if (kind === 'totem') {
      obs = { kind, x: startX, y: groundY - 38, w: 34, h: 74, passed: false, phase: 0 };
    } else if (kind === 'crab') {
      obs = { kind, x: startX, y: groundY - 16, w: 40, h: 30, passed: false, phase: Math.random() * 6 };
    } else {
      // Toucan terbang di ketinggian menengah (bisa tetap di tanah atau lompat ganda tinggi!)
      obs = { kind, x: startX, y: groundY - 96, w: 46, h: 28, passed: false, phase: Math.random() * 6 };
    }
    obstacles.push(obs);

    // Tambah busur pisang yang menuntun lompatan!
    if (Math.random() < 0.8) {
      const golden = Math.random() < 0.18;
      if (kind === 'toucan') {
        // Pisang rendah di bawah toucan untuk memandu tetap merunduk/lari
        for (let k = -1; k <= 1; k++) {
          collectibles.push({
            x: startX + k * 34,
            y: groundY - 24,
            r: 14,
            golden: golden && k === 0,
            bob: k * 0.7,
          });
        }
      } else {
        const arcHeight = kind === 'totem' ? 128 : 96;
        for (let k = -1; k <= 1; k++) {
          collectibles.push({
            x: startX + k * 38,
            y: groundY - arcHeight + Math.abs(k) * 26,
            r: 14,
            golden: golden && k === 0,
            bob: k * 0.8,
          });
        }
      }
    }

    const minGap = 1.25 - progress * 0.42;
    spawnObstacleTimer = Math.max(0.76, minGap + Math.random() * 0.58);
  }

  function finishRound() {
    if (roundReported || destroyed) return;
    roundReported = true;
    state = 'ended';
    stopLoop();
    emitHud();

    const stars = score >= 520 ? 3 : score >= 260 ? 2 : score >= 100 ? 1 : 0;
    const won = stars >= 1;
    if (stars >= 2) {
      audio.playVictory();
    } else {
      audio.playGameOver();
    }

    const meters = Math.floor(distance / 14);
    const summary = `Softron berlari sejauh ${meters}m dan mengumpulkan ${bananasCollected} pisang hutan!`;
    onRoundEnd({ score, stars, summary, won });
  }

  function update(dt) {
    elapsed += dt;
    speed = Math.min(540, 310 + elapsed * 5.2);
    distance += speed * dt;
    distanceScore = Math.floor(distance / 18);
    score = distanceScore + bonusScore;

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (runner.invulnTimer > 0) runner.invulnTimer = Math.max(0, runner.invulnTimer - dt);
    if (runner.moodTimer > 0) {
      runner.moodTimer -= dt;
      if (runner.moodTimer <= 0) runner.mood = 'happy';
    }

    runner.blinkTimer -= dt;
    if (runner.blinkTimer <= 0) {
      runner.isBlinking = !runner.isBlinking;
      runner.blinkTimer = runner.isBlinking ? 0.12 : 2.1 + Math.random() * 2.2;
    }

    runner.scaleX += (1 - runner.scaleX) * Math.min(1, dt * 11);
    runner.scaleY += (1 - runner.scaleY) * Math.min(1, dt * 11);
    if (runner.spinAngle > 0) {
      runner.spinAngle = Math.max(0, runner.spinAngle - dt * 16);
    }
    const targetTilt = runner.y < -4 ? clamp(runner.vy / 1900, -0.32, 0.28) : 0.08;
    runner.tilt += (targetTilt - runner.tilt) * Math.min(1, dt * 14);

    const wasAirborne = runner.y < -1;
    if (!wasAirborne) {
      runner.coyoteTimer = 0.095;
      runner.jumpsLeft = 2;
      runner.runPhase += speed * 0.045 * dt;
    } else {
      runner.coyoteTimer = Math.max(0, runner.coyoteTimer - dt);
    }

    if (runner.jumpBuffer > 0) {
      runner.jumpBuffer = Math.max(0, runner.jumpBuffer - dt);
      executeJump();
    }

    // Gravitasi
    const gravity = 1580;
    runner.vy += gravity * dt;
    runner.y += runner.vy * dt;

    if (runner.y >= 0) {
      if (wasAirborne && runner.vy > 220) {
        runner.scaleX = 1.22;
        runner.scaleY = 0.8;
        spawnDust(runner.x, groundY + 12, '#F4D896', 6);
      }
      runner.y = 0;
      runner.vy = 0;
      runner.jumpsLeft = 2;
    }

    // Spawn rintangan
    spawnObstacleTimer -= dt;
    if (spawnObstacleTimer <= 0) {
      spawnObstacleAndFruits();
    }

    const playerCenterY = groundY + runner.y - 18;
    const playerHalfW = 16;
    const playerHalfH = 22;

    // Update rintangan & kolisi
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obs = obstacles[i];
      obs.phase += dt * 7;
      const extraSpeed = obs.kind === 'crab' ? 45 : obs.kind === 'toucan' ? 75 : 0;
      obs.x -= (speed + extraSpeed) * dt;

      const obsY = obs.kind === 'toucan' ? obs.y + Math.sin(obs.phase) * 8 : obs.y;

      if (runner.invulnTimer <= 0) {
        const hitX = Math.abs(runner.x - obs.x) < playerHalfW + obs.w * 0.42;
        const hitY = Math.abs(playerCenterY - obsY) < playerHalfH + obs.h * 0.42;
        if (hitX && hitY) {
          hearts = Math.max(0, hearts - 1);
          runner.invulnTimer = 1.3;
          runner.mood = 'hurt';
          runner.moodTimer = 0.7;
          runner.vy = -290;
          shakeTime = reducedMotion() ? 0 : 0.3;
          audio.playHurt();
          spawnDust(runner.x, playerCenterY, '#FF6F59', 12);
          addPopup(runner.x, playerCenterY - 34, 'Aduh! -1 Hati', '#D94A36');
          emitHud();
          if (hearts <= 0) {
            finishRound();
            return;
          }
        }
      }

      if (obs.x < -80) obstacles.splice(i, 1);
    }

    // Update pisang koleksi
    for (let i = collectibles.length - 1; i >= 0; i--) {
      const c = collectibles[i];
      c.x -= speed * dt;
      c.bob += dt * 5;
      const cy = c.y + Math.sin(c.bob) * 4;

      const dx = runner.x - c.x;
      const dy = playerCenterY - cy;
      if (dx * dx + dy * dy < 34 * 34) {
        bananasCollected += 1;
        const pts = c.golden ? 40 : 15;
        bonusScore += pts;
        score = distanceScore + bonusScore;
        runner.mood = 'excited';
        runner.moodTimer = 0.32;
        if (c.golden) {
          audio.playBonus();
          spawnDust(c.x, cy, '#FFD43B', 12);
          addPopup(c.x, cy - 18, `EMAS +${pts}!`, '#C97B0C');
        } else {
          audio.playCatch(Math.min(8, 1 + (bananasCollected % 6)));
          spawnDust(c.x, cy, '#FFE066', 7);
          addPopup(c.x, cy - 16, `+${pts}`, '#0D8D7F');
        }
        collectibles.splice(i, 1);
        continue;
      }

      if (c.x < -50) collectibles.splice(i, 1);
    }

    // Partikel & popups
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
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#69D8F5');
    sky.addColorStop(0.65, '#C4F7E6');
    sky.addColorStop(1, '#FFF1C5');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Matahari
    ctx.fillStyle = 'rgba(255, 224, 102, 0.32)';
    ctx.beginPath();
    ctx.arc(width - 84, 62, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(width - 84, 62, 24, 0, Math.PI * 2);
    ctx.fill();

    // Awan parallax lambat
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    for (let c = 0; c < 4; c++) {
      const cx = width - (((distance * 0.08 + c * 260) % (width + 180)) - 90);
      const cy = 48 + (c % 2) * 34;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 22, 0, Math.PI * 2);
      ctx.arc(cx + 38, cy, 16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bukit tropis jauh
    const hillOffset = (distance * 0.16) % 340;
    ctx.fillStyle = '#47C7B2';
    for (let x = -340; x < width + 340; x += 340) {
      ctx.beginPath();
      ctx.arc(x - hillOffset + 170, groundY + 40, 190, Math.PI, 0);
      ctx.fill();
    }

    // Semak & pohon palem menengah
    const treeOffset = (distance * 0.42) % 240;
    for (let x = -240; x < width + 240; x += 240) {
      const tx = x - treeOffset + 90;
      ctx.strokeStyle = '#9D6942';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, groundY);
      ctx.quadraticCurveTo(tx - 10, groundY - 58, tx + 6, groundY - 108);
      ctx.stroke();

      ctx.fillStyle = '#33B46F';
      for (const a of [-2.4, -1.6, -0.6, 0.25]) {
        ctx.save();
        ctx.translate(tx + 6, groundY - 108);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(22, 0, 24, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Tanah jalur rimba
    ctx.fillStyle = '#53BE63';
    ctx.fillRect(0, groundY, width, 16);
    ctx.fillStyle = '#7CE075';
    ctx.fillRect(0, groundY, width, 6);
    ctx.fillStyle = '#E0AE66';
    ctx.fillRect(0, groundY + 14, width, height - groundY - 14);

    // Tekstur batu & rumput bergerak
    const trackOffset = distance % 68;
    ctx.fillStyle = '#C9934C';
    for (let x = -68; x < width + 68; x += 68) {
      ctx.beginPath();
      ctx.ellipse(x - trackOffset + 20, groundY + 34, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawObstacle(obs) {
    ctx.save();
    const oy = obs.kind === 'toucan' ? obs.y + Math.sin(obs.phase) * 8 : obs.y;
    ctx.translate(obs.x, oy);

    if (obs.kind === 'log') {
      ctx.fillStyle = '#9B6037';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-obs.w / 2, -obs.h / 2, obs.w, obs.h, 10);
      } else {
        ctx.rect(-obs.w / 2, -obs.h / 2, obs.w, obs.h);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#D7A06A';
      ctx.beginPath();
      ctx.ellipse(0, -obs.h / 2 + 6, obs.w * 0.42, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Lumut hijau
      ctx.fillStyle = '#49C46D';
      ctx.beginPath();
      ctx.arc(-8, 6, 6, 0, Math.PI * 2);
      ctx.arc(0, 9, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.kind === 'totem') {
      ctx.fillStyle = '#B87E4E';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-obs.w / 2, -obs.h / 2, obs.w, obs.h, 9);
      } else {
        ctx.rect(-obs.w / 2, -obs.h / 2, obs.w, obs.h);
      }
      ctx.fill();
      ctx.stroke();

      // Ukiran tiki lucu
      ctx.fillStyle = '#16B5A3';
      ctx.fillRect(-obs.w / 2 + 4, -14, obs.w - 8, 10);
      ctx.fillStyle = '#FFD15C';
      ctx.beginPath();
      ctx.arc(-6, -22, 4, 0, Math.PI * 2);
      ctx.arc(6, -22, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#482b20';
      ctx.beginPath();
      ctx.arc(-6, -22, 1.8, 0, Math.PI * 2);
      ctx.arc(6, -22, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF6F59';
      ctx.fillRect(-9, 8, 18, 8);
    } else if (obs.kind === 'crab') {
      const hop = Math.abs(Math.sin(obs.phase)) * 4;
      ctx.translate(0, -hop);
      ctx.fillStyle = '#FF6B57';
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.4;
      // Capit
      ctx.beginPath();
      ctx.arc(-18, -6, 6, 0, Math.PI * 2);
      ctx.arc(18, -6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cangkang
      ctx.beginPath();
      ctx.ellipse(0, 2, 18, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Mata
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(-6, -10, 4.2, 0, Math.PI * 2);
      ctx.arc(6, -10, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#482b20';
      ctx.beginPath();
      ctx.arc(-6, -10, 2, 0, Math.PI * 2);
      ctx.arc(6, -10, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.kind === 'toucan') {
      const wing = Math.sin(obs.phase * 1.8) * 10;
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.3;
      // Sayap
      ctx.fillStyle = '#313742';
      ctx.beginPath();
      ctx.ellipse(4, -6 + wing * 0.5, 14, 7, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Badan
      ctx.fillStyle = '#3E4654';
      ctx.beginPath();
      ctx.ellipse(2, 2, 17, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Dada kuning
      ctx.fillStyle = '#FFD43B';
      ctx.beginPath();
      ctx.ellipse(-7, 2, 8, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Paruh oranye besar menghadap kiri
      ctx.fillStyle = '#FF8C32';
      ctx.beginPath();
      ctx.moveTo(-12, -4);
      ctx.quadraticCurveTo(-28, -4, -30, 4);
      ctx.lineTo(-12, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mata
      ctx.fillStyle = '#482b20';
      ctx.beginPath();
      ctx.arc(-8, -2, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function render() {
    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeTime * 20;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();

    // Bayangan Softron mengecil saat tinggi di udara
    const shadowScale = clamp(1 + runner.y / 220, 0.35, 1);
    ctx.fillStyle = 'rgba(72, 43, 32, 0.2)';
    ctx.beginPath();
    ctx.ellipse(runner.x, groundY + 12, 24 * shadowScale, 7 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Koleksi pisang
    for (const c of collectibles) {
      drawBananaCanvas(ctx, c.x, c.y + Math.sin(c.bob) * 4, c.r, c.golden, Math.sin(c.bob) * 0.25);
    }

    // Rintangan
    for (const obs of obstacles) {
      drawObstacle(obs);
    }

    // Softron pelari
    const blinkInvuln = runner.invulnTimer > 0 && Math.floor(runner.invulnTimer * 14) % 2 === 0;
    if (!blinkInvuln) {
      const airborne = runner.y < -4;
      const tilt = runner.tilt + (reducedMotion() ? 0 : runner.spinAngle);
      drawSoftronCanvas(ctx, {
        x: runner.x,
        y: groundY + runner.y - 16,
        scale: Math.min(0.95, Math.max(0.76, height / 470)),
        tilt,
        mood: runner.mood,
        withBasket: false,
        runPhase: runner.runPhase,
        airborne,
        facing: 1,
        blink: runner.isBlinking,
        scaleX: runner.scaleX,
        scaleY: runner.scaleY,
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

    // Popups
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

  function onCanvasPointerDown(e) {
    e.preventDefault();
    triggerJump();
  }

  function onJumpBtnDown(e) {
    e.preventDefault();
    e.stopPropagation();
    triggerJump();
  }

  function onDropBtnDown(e) {
    e.preventDefault();
    e.stopPropagation();
    triggerFastFall();
  }

  function onKeyDown(e) {
    if (state !== 'playing') return;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (!e.repeat) triggerJump();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      triggerFastFall();
    }
  }

  function onJumpBtnClick(e) {
    if (e.detail === 0) triggerJump();
  }

  function onDropBtnClick(e) {
    if (e.detail === 0) triggerFastFall();
  }

  function clearInputs() {
    runner.jumpBuffer = 0;
  }

  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  jumpBtn.addEventListener('pointerdown', onJumpBtnDown);
  jumpBtn.addEventListener('click', onJumpBtnClick);
  dropBtn.addEventListener('pointerdown', onDropBtnDown);
  dropBtn.addEventListener('click', onDropBtnClick);
  window.addEventListener('blur', clearInputs);
  window.addEventListener('keydown', onKeyDown);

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
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      jumpBtn.removeEventListener('pointerdown', onJumpBtnDown);
      jumpBtn.removeEventListener('click', onJumpBtnClick);
      dropBtn.removeEventListener('pointerdown', onDropBtnDown);
      dropBtn.removeEventListener('click', onDropBtnClick);
      window.removeEventListener('blur', clearInputs);
      window.removeEventListener('keydown', onKeyDown);
      container.innerHTML = '';
    },
  };
}
