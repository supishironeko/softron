import { drawBananaCanvas, drawSoftronCanvas } from '../art.js';

/**
 * Mini-game 2: Lompat Rimba
 * Lari cepat menyusuri jalur hutan tropis, lompat & lompat ganda melewati
 * batang kayu, totem karang, kepiting pantai, dan burung toucan!
 */

const MAX_HEARTS = 3;

export function createJungleJumpGame({ container, audio, actor, onHudUpdate, onRoundEnd }) {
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
    landTimer: 0,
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
    runner.landTimer = 0;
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
        r: 3 + Math.random() * 4.2,
        color,
        life: 0.34 + Math.random() * 0.24,
        maxLife: 0.58,
      });
    }
    if (particles.length > 55) particles.splice(0, particles.length - 55);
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
      runner.landTimer = 0;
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
    if (runner.landTimer > 0) runner.landTimer = Math.max(0, runner.landTimer - dt);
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
      if (wasAirborne) {
        runner.landTimer = 0.14;
        if (runner.vy > 220) {
          runner.scaleX = 1.22;
          runner.scaleY = 0.8;
          spawnDust(runner.x, groundY + 12, '#F4D896', 6);
        }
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
    sky.addColorStop(0, '#53CCF0');
    sky.addColorStop(0.58, '#B8F3E5');
    sky.addColorStop(1, '#FFF0C2');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Matahari + sorotan sinar lembut
    const sunX = width - 84;
    const sunY = 60;
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.fillStyle = 'rgba(255, 245, 195, 0.15)';
    for (let r = 0; r < 5; r++) {
      ctx.save();
      ctx.rotate(-0.55 + r * 0.34);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-16, groundY + 40);
      ctx.lineTo(16, groundY + 40);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    const sunHalo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 56);
    sunHalo.addColorStop(0, 'rgba(255, 245, 175, 0.92)');
    sunHalo.addColorStop(0.45, 'rgba(255, 224, 102, 0.36)');
    sunHalo.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFE36E';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 23, 0, Math.PI * 2);
    ctx.fill();

    // Awan parallax lambat
    for (let c = 0; c < 4; c++) {
      const cx = width - (((distance * 0.06 + c * 260) % (width + 190)) - 95);
      const cy = 46 + (c % 2) * 34;
      ctx.fillStyle = 'rgba(210, 242, 246, 0.5)';
      ctx.beginPath();
      ctx.ellipse(cx + 18, cy + 8, 32, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.arc(cx + 18, cy - 6, 21, 0, Math.PI * 2);
      ctx.arc(cx + 37, cy, 15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pegunungan jauh berkabut (parallax 0.09)
    const ridgeOffset = (distance * 0.09) % 420;
    const ridgeGrad = ctx.createLinearGradient(0, groundY - 170, 0, groundY);
    ridgeGrad.addColorStop(0, '#4AB6B3');
    ridgeGrad.addColorStop(1, '#98E3D9');
    ctx.fillStyle = ridgeGrad;
    ctx.beginPath();
    ctx.moveTo(-420, groundY);
    for (let x = -420; x < width + 420; x += 420) {
      const rx = x - ridgeOffset;
      ctx.lineTo(rx + 85, groundY - 110);
      ctx.lineTo(rx + 185, groundY - 152);
      ctx.lineTo(rx + 295, groundY - 96);
      ctx.lineTo(rx + 420, groundY - 124);
    }
    ctx.lineTo(width + 420, groundY);
    ctx.closePath();
    ctx.fill();

    // Bukit rimba menengah bergradasi (parallax 0.18)
    const hillOffset = (distance * 0.18) % 340;
    const hillGrad = ctx.createLinearGradient(0, groundY - 125, 0, groundY);
    hillGrad.addColorStop(0, '#37BE99');
    hillGrad.addColorStop(1, '#26947A');
    ctx.fillStyle = hillGrad;
    for (let x = -340; x < width + 340; x += 340) {
      ctx.beginPath();
      ctx.arc(x - hillOffset + 170, groundY + 46, 185, Math.PI, 0);
      ctx.fill();
    }

    // Kabut lembah halus untuk memisahkan latar belakang & jalur depan
    const mist = ctx.createLinearGradient(0, groundY - 72, 0, groundY);
    mist.addColorStop(0, 'rgba(225, 252, 240, 0)');
    mist.addColorStop(1, 'rgba(225, 252, 240, 0.45)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, groundY - 72, width, 72);

    // Pohon palem & semak rimba menengah (parallax 0.42)
    const treeOffset = (distance * 0.42) % 240;
    for (let x = -240; x < width + 240; x += 240) {
      const tx = x - treeOffset + 90;
      const topX = tx + 7;
      const topY = groundY - 114;

      // Semak rendah di kaki pohon
      ctx.fillStyle = '#2CA363';
      ctx.beginPath();
      ctx.arc(tx - 16, groundY + 2, 22, Math.PI, 0);
      ctx.arc(tx + 12, groundY + 4, 26, Math.PI, 0);
      ctx.fill();

      // Batang palem dengan bayangan & highlight
      ctx.strokeStyle = '#7F4F2E';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, groundY + 2);
      ctx.quadraticCurveTo(tx - 11, groundY - 58, topX, topY);
      ctx.stroke();

      ctx.strokeStyle = '#B57B4C';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tx + 2, groundY);
      ctx.quadraticCurveTo(tx - 8, groundY - 58, topX + 2, topY);
      ctx.stroke();

      // Mahkota daun palem berlapis
      for (const [a, len, col] of [
        [-2.55, 25, '#25945A'],
        [-1.85, 27, '#2FAF6B'],
        [-0.95, 28, '#47C978'],
        [-0.15, 25, '#37B76E'],
        [0.45, 21, '#25945A'],
      ]) {
        ctx.save();
        ctx.translate(topX, topY);
        ctx.rotate(a);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(len * 0.85, 0, len, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Sulur tanaman gantung di tepi atas (parallax 0.56)
    const vineOffset = (distance * 0.56) % 310;
    const vineSway = reducedMotion() ? 0 : Math.sin(elapsed * 2.4) * 5;
    for (let x = -310; x < width + 310; x += 310) {
      const vx = x - vineOffset + 120;
      const vLen = 46 + (Math.abs(Math.floor(x / 310)) % 2) * 18;
      ctx.strokeStyle = '#2A8F56';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(vx, -4);
      ctx.quadraticCurveTo(vx + vineSway, vLen * 0.55, vx + vineSway * 1.4, vLen);
      ctx.stroke();

      ctx.fillStyle = '#47C978';
      ctx.beginPath();
      ctx.ellipse(vx + vineSway * 0.7 - 6, vLen * 0.55, 7, 3.5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(vx + vineSway * 1.2 + 5, vLen * 0.88, 6.5, 3.2, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tanah jalur rimba berlapis & bertekstur
    const grassGrad = ctx.createLinearGradient(0, groundY, 0, groundY + 18);
    grassGrad.addColorStop(0, '#7EE476');
    grassGrad.addColorStop(0.45, '#4EC062');
    grassGrad.addColorStop(1, '#319248');
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, groundY, width, 17);

    const dirtGrad = ctx.createLinearGradient(0, groundY + 15, 0, height);
    dirtGrad.addColorStop(0, '#E3B268');
    dirtGrad.addColorStop(0.45, '#CA9047');
    dirtGrad.addColorStop(1, '#A66E2E');
    ctx.fillStyle = dirtGrad;
    ctx.fillRect(0, groundY + 15, width, height - groundY - 15);

    // Bayangan tipis di bawah tepi rumput
    ctx.fillStyle = 'rgba(72, 43, 32, 0.14)';
    ctx.fillRect(0, groundY + 15, width, 5);

    // Kerikil & rumpun rumput bergerak
    const trackOffset = distance % 72;
    for (let x = -72; x < width + 72; x += 72) {
      const gx = x - trackOffset;
      // Rumpun rumput kecil
      ctx.fillStyle = '#6BD86F';
      ctx.beginPath();
      ctx.moveTo(gx + 10, groundY + 2);
      ctx.lineTo(gx + 14, groundY - 7);
      ctx.lineTo(gx + 18, groundY + 2);
      ctx.lineTo(gx + 22, groundY - 5);
      ctx.lineTo(gx + 26, groundY + 2);
      ctx.closePath();
      ctx.fill();

      // Batu & kerikil jalur
      ctx.fillStyle = 'rgba(130, 82, 34, 0.45)';
      ctx.beginPath();
      ctx.ellipse(gx + 24, groundY + 34, 11, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 224, 166, 0.35)';
      ctx.beginPath();
      ctx.ellipse(gx + 22, groundY + 33, 6, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(130, 82, 34, 0.32)';
      ctx.beginPath();
      ctx.ellipse(gx + 54, groundY + 49, 7, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawObstacle(obs) {
    // Bayangan kontak di tanah
    ctx.save();
    const shadowW = obs.kind === 'toucan' ? 18 : obs.w * 0.56;
    const shadowAlpha = obs.kind === 'toucan' ? 0.14 : 0.24;
    ctx.fillStyle = `rgba(46, 26, 16, ${shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(obs.x, groundY + 12, shadowW, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    const oy = obs.kind === 'toucan' ? obs.y + Math.sin(obs.phase) * 8 : obs.y;
    ctx.translate(obs.x, oy);

    if (obs.kind === 'log') {
      const logGrad = ctx.createLinearGradient(-obs.w / 2, 0, obs.w / 2, 0);
      logGrad.addColorStop(0, '#B57444');
      logGrad.addColorStop(0.55, '#8F562F');
      logGrad.addColorStop(1, '#683B1F');
      ctx.fillStyle = logGrad;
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

      // Garis serat kulit kayu
      ctx.strokeStyle = 'rgba(72, 43, 32, 0.4)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-7, -4);
      ctx.lineTo(-7, 13);
      ctx.moveTo(6, -1);
      ctx.lineTo(6, 15);
      ctx.stroke();

      // Potongan atas kayu dengan cincin pohon
      const capGrad = ctx.createRadialGradient(-3, -obs.h / 2 + 5, 2, 0, -obs.h / 2 + 6, obs.w * 0.45);
      capGrad.addColorStop(0, '#F1C692');
      capGrad.addColorStop(1, '#C58A52');
      ctx.fillStyle = capGrad;
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -obs.h / 2 + 6, obs.w * 0.42, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Lumut hijau cerah
      ctx.fillStyle = '#56D478';
      ctx.beginPath();
      ctx.arc(-8, 6, 6, 0, Math.PI * 2);
      ctx.arc(-1, 9, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.kind === 'totem') {
      const totemGrad = ctx.createLinearGradient(-obs.w / 2, 0, obs.w / 2, 0);
      totemGrad.addColorStop(0, '#D49A63');
      totemGrad.addColorStop(0.55, '#B27744');
      totemGrad.addColorStop(1, '#814F28');
      ctx.fillStyle = totemGrad;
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

      // Sorotan tepi kiri
      ctx.fillStyle = 'rgba(255, 236, 198, 0.28)';
      ctx.fillRect(-obs.w / 2 + 3, -obs.h / 2 + 6, 5, obs.h - 12);

      // Ukiran tiki lucu
      const bandGrad = ctx.createLinearGradient(-obs.w / 2, -14, obs.w / 2, -4);
      bandGrad.addColorStop(0, '#32DAC6');
      bandGrad.addColorStop(1, '#0F9587');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(-obs.w / 2 + 3, -14, obs.w - 6, 10);

      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      ctx.arc(-6, -22, 4.2, 0, Math.PI * 2);
      ctx.arc(6, -22, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#482b20';
      ctx.beginPath();
      ctx.arc(-6, -22, 1.9, 0, Math.PI * 2);
      ctx.arc(6, -22, 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FF6F59';
      ctx.fillRect(-9, 8, 18, 9);
      ctx.strokeStyle = '#FFF4D8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-4, 9);
      ctx.lineTo(-4, 16);
      ctx.moveTo(4, 9);
      ctx.lineTo(4, 16);
      ctx.stroke();
    } else if (obs.kind === 'crab') {
      const hop = Math.abs(Math.sin(obs.phase)) * 4;
      ctx.translate(0, -hop);
      const crabGrad = ctx.createRadialGradient(-4, -3, 2, 0, 2, 20);
      crabGrad.addColorStop(0, '#FF9680');
      crabGrad.addColorStop(0.55, '#FF5C47');
      crabGrad.addColorStop(1, '#C93224');
      ctx.strokeStyle = '#482b20';
      ctx.lineWidth = 2.4;

      // Capit
      ctx.fillStyle = '#FF6B57';
      ctx.beginPath();
      ctx.arc(-18, -6, 6, 0, Math.PI * 2);
      ctx.arc(18, -6, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cangkang bergradasi
      ctx.fillStyle = crabGrad;
      ctx.beginPath();
      ctx.ellipse(0, 2, 18, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Kilau cangkang
      ctx.fillStyle = 'rgba(255, 240, 230, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-6, -3, 5, 2.6, -0.35, 0, Math.PI * 2);
      ctx.fill();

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
      const wingGrad = ctx.createLinearGradient(0, -14, 10, 6);
      wingGrad.addColorStop(0, '#4E5B70');
      wingGrad.addColorStop(1, '#252B36');
      ctx.fillStyle = wingGrad;
      ctx.beginPath();
      ctx.ellipse(4, -6 + wing * 0.5, 14, 7, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Badan bergradasi
      const bodyGrad = ctx.createRadialGradient(0, -2, 2, 2, 2, 18);
      bodyGrad.addColorStop(0, '#556175');
      bodyGrad.addColorStop(1, '#2A313D');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(2, 2, 17, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Dada kuning cerah
      const chestGrad = ctx.createRadialGradient(-9, 0, 1, -7, 2, 9);
      chestGrad.addColorStop(0, '#FFF08A');
      chestGrad.addColorStop(1, '#F7BD24');
      ctx.fillStyle = chestGrad;
      ctx.beginPath();
      ctx.ellipse(-7, 2, 8.2, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Paruh oranye tropis bergradasi
      const beakGrad = ctx.createLinearGradient(-12, -4, -30, 5);
      beakGrad.addColorStop(0, '#FFB833');
      beakGrad.addColorStop(0.7, '#FF7B24');
      beakGrad.addColorStop(1, '#D6451D');
      ctx.fillStyle = beakGrad;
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
      ctx.fillStyle = '#FFF';
      ctx.beginPath();
      ctx.arc(-8.8, -2.8, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function render() {
    ctx.save();
    if (shakeTime > 0 && !reducedMotion()) {
      const mag = shakeTime * 18;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawBackground();

    // Bayangan Softron mengecil saat tinggi di udara
    const runnerScale = Math.min(1.02, Math.max(0.82, height / 450));
    const shadowScale = clamp(1 + runner.y / 220, 0.35, 1);
    const shadowRx = 26 * runnerScale * shadowScale * (0.75 + 0.25 * runner.scaleX);
    const shadowRy = 7.5 * runnerScale * shadowScale;
    const shadowGrad = ctx.createRadialGradient(runner.x, groundY + 12, 2, runner.x, groundY + 12, shadowRx);
    shadowGrad.addColorStop(0, 'rgba(46, 26, 16, 0.3)');
    shadowGrad.addColorStop(1, 'rgba(46, 26, 16, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(runner.x, groundY + 12, shadowRx, shadowRy, 0, 0, Math.PI * 2);
    ctx.fill();

    // Koleksi pisang
    for (const c of collectibles) {
      const cy = c.y + Math.sin(c.bob) * 4;
      if (c.golden) {
        const aura = ctx.createRadialGradient(c.x, cy, 3, c.x, cy, c.r * 1.6);
        aura.addColorStop(0, 'rgba(255, 232, 110, 0.5)');
        aura.addColorStop(1, 'rgba(255, 232, 110, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(c.x, cy, c.r * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      drawBananaCanvas(ctx, c.x, cy, c.r, c.golden, Math.sin(c.bob) * 0.25);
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
      const pose =
        runner.mood === 'hurt'
          ? 'shock'
          : airborne
            ? 'jump'
            : runner.landTimer > 0
              ? 'land'
              : 'run';
      const runnerDrawY = groundY + runner.y - 22 * runnerScale;
      if (actor) {
        actor.draw(ctx, {
          x: runner.x,
          y: runnerDrawY,
          scale: runnerScale,
          tilt,
          facing: 1,
          pose,
          mood: runner.mood,
          phase: runner.runPhase,
          blink: runner.isBlinking,
          scaleX: runner.scaleX,
          scaleY: runner.scaleY,
          anchor: 'center',
        });
      } else {
        drawSoftronCanvas(ctx, {
          x: runner.x,
          y: runnerDrawY,
          scale: runnerScale,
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
