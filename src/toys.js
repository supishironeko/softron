export const toys = [
  { id: 'ball', label: 'Bola' },
  { id: 'balloon', label: 'Balon' },
  { id: 'bongo', label: 'Bongo' },
]

const clamp = (n, min, max) => Math.max(min, Math.min(n, max))
const power = n => clamp(n, 0, 1)

// Leave the center of the screen open for headers. The corners have solid HUD ledges.
function avoidHud(next, hud, halfHeight) {
  if (!hud || next.y >= hud.bottom + halfHeight) return next
  const min = hud.left + next.r, max = hud.right - next.r
  const x = clamp(next.x, min, max)
  if (x === next.x) return next
  if (Math.abs(x - next.x) < hud.bottom + halfHeight - next.y) {
    return { ...next, x, vx: Math.sign(x - next.x) * Math.abs(next.vx) * .8 }
  }
  return { ...next, y: hud.bottom + halfHeight, vy: Math.abs(next.vy) * .5 }
}

// Screen pixels, seconds. Hold freezes the position but keeps the return throw.
export function stepBall(ball, { width, top, floor, gravity, hud }, dt) {
  let { x, y, vx, vy, r, angle, spin, squash, guard, hold, streak } = ball
  squash *= Math.exp(-dt * 15)
  guard = Math.max(0, guard - dt)
  if (hold > 0) return { ...ball, squash, guard, hold: Math.max(0, hold - dt), impact: 0 }

  let impact = 0
  x += vx * dt
  y += (vy + gravity * dt / 2) * dt
  vy += gravity * dt
  if (x < r || x > width - r) {
    x = clamp(x, r, width - r)
    impact = Math.abs(vx)
    vx *= -.82
    spin = vx / r * .6
    squash = -.2 * power(impact / (r * 22))
  }
  if (y < top + r) {
    y = top + r
    vy = Math.abs(vy) * .52
  }
  if (y >= floor - r) {
    y = floor - r
    streak = 0
    if (vy > r * 2.5) {
      impact = Math.max(impact, vy)
      squash = .26 * power(vy / (r * 23))
      vy *= -.74
      vx *= .91
    } else {
      vy = 0
      vx *= Math.exp(-dt * 3.2)
      if (Math.abs(vx) < 3) vx = 0
    }
    spin = vx / r
  }
  angle += spin * dt
  return avoidHud({ x, y, vx, vy, r, angle, spin, squash, guard, hold, streak, impact }, hud, r)
}

// Solve the two halves of the arc so a tap can reach the crown even on short screens.
export function toss(ball, head, { gravity, top }) {
  const peak = Math.min(ball.y, top + ball.r * 1.1)
  const up = Math.sqrt(2 * (ball.y - peak) / gravity)
  const down = Math.sqrt(2 * Math.max(0, head.y - head.r - ball.r - peak) / gravity)
  const vx = (head.x - ball.x) / Math.max(.16, up + down)
  return { ...ball, vx, vy: -up * gravity, spin: vx / ball.r, guard: up, hold: 0 }
}

export function petReturn(ball, hit, { gravity, floor, top, width }) {
  const { r, x, y } = ball
  const { part, side } = hit
  const header = part === 'head', caught = part === 'hand'
  if (!header && !caught && part !== 'foot') return null
  const streak = ball.streak + Number(header)
  // Glancing returns at the edge roll off the ear, away from the next header.
  const glancing = header && Math.min(x, width - x) < 2.75 * r
  const rise = glancing ? r : header ? Math.max(r, y - top - r * 1.3) : (floor - top) * .48
  const vy = -Math.sqrt(2 * gravity * rise)
  const speed = header ? Math.min(4, .85 + streak * .44) : caught ? 7 : 10
  const vx = side * r * speed + (header ? ball.vx * .22 : 0)
  const hold = caught ? .32 : 0
  const guard = hold + (glancing ? -vy / gravity * 2.75 : Math.max(.16, -vy / gravity))
  return {
    event: header ? 'header' : caught ? 'catch' : 'kick',
    ball: { ...ball, vx, vy, spin: vx / r, squash: .19, hold, guard, streak },
  }
}

// Estimate velocity from a short trail, including the final pointerup sample.
export function throwSpeed(trail, limit) {
  const end = trail.at(-1)
  const start = trail.find(p => end.t - p.t <= 100)
  const seconds = Math.max(.016, (end.t - start.t) / 1000)
  const dx = end.x - start.x, dy = end.y - start.y
  const scale = Math.min(1 / seconds, limit / Math.max(1, Math.hypot(dx, dy)))
  return { vx: dx * scale, vy: dy * scale }
}

export function stepBalloon(ball, { width, floor, top, gravity, hud }, dt, time) {
  const { r } = ball
  let vx = ball.vx * Math.exp(-dt * .85) + Math.sin(time * 2.3) * r * 4 * dt
  let vy = ball.vy * Math.exp(-dt * .8) + gravity * .084 * dt
  const x = clamp(ball.x + vx * dt, r, width - r)
  const y = clamp(ball.y + vy * dt, top + r * 1.25, floor - r * 1.25)
  if (x === r || x === width - r) vx *= -.64
  if (y === top + r * 1.25) vy = Math.abs(vy) * .32
  if (y === floor - r * 1.25) vy = -gravity * .16
  const angle = .13 * Math.sin(time * 2) + clamp(vx / r * .05, -.3, .3)
  return avoidHud({ ...ball, x, y, vx, vy, angle, guard: Math.max(0, ball.guard - dt) }, hud, r * 1.25)
}

// Keep one cooldown across toy switches. A new best can outlive its own rally.
export function toyReports(onPlay, now = () => performance.now()) {
  let last = -Infinity, reported = 0, pending = 0, paused = false, timer

  function flush() {
    clearTimeout(timer)
    if (!pending || paused) return
    const delay = 3000 - (now() - last)
    if (delay > 0) {
      timer = setTimeout(flush, Math.ceil(delay))
      return
    }
    last = now()
    const streak = pending
    pending = 0
    onPlay?.({ kind: 'ball', event: 'header', streak })
  }

  return {
    play(kind, event, streak) {
      if (paused || now() - last < 3000) return
      if (event === 'header') {
        reported = streak
        streak = Math.max(streak, pending)
        pending = 0
      }
      last = now()
      onPlay?.({ kind, event, streak })
    },
    finish(streak) {
      if (streak > reported) pending = Math.max(pending, streak)
      reported = 0
      flush()
    },
    pause(value) { paused = value; flush() },
  }
}

// Paint once at sprite resolution. Only the small button moves during play.
function paint(canvas, id) {
  const c = canvas.getContext('2d')
  const w = canvas.width = id === 'bongo' ? 384 : 256
  const h = canvas.height = id === 'ball' ? 256 : 320
  const image = new Image()
  canvas.dataset.sprite = id
  image.onload = () => {
    if (canvas.dataset.sprite !== id) return
    c.clearRect(0, 0, w, h)
    c.drawImage(image, 0, 0, w, h)
  }
  image.src = './toys/' + id + '.webp'

  // Local fallback while offline or decoding the WebP.
  function oval(x, y, rx, ry, fill) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    c.fillStyle = fill
    c.fill()
  }
  if (id === 'bongo') {
    const wood = c.createLinearGradient(0, 0, w, 0)
    wood.addColorStop(0, '#883000')
    wood.addColorStop(.36, '#ff8c35')
    wood.addColorStop(1, '#702316')
    c.fillStyle = wood
    c.beginPath()
    c.moveTo(0, 66)
    c.lineTo(45, 280)
    c.bezierCurveTo(53, 334, 331, 334, 339, 280)
    c.lineTo(w, 66)
    c.fill()
    oval(192, 78, 192, 70, '#a54b19')
    oval(192, 65, 183, 65, '#ffe1ac')
    return
  }
  const shade = c.createRadialGradient(77, 59, 3, 128, 128, 151)
  shade.addColorStop(0, '#ffb89e')
  shade.addColorStop(.45, '#ff2747')
  shade.addColorStop(1, '#a31150')
  oval(128, h / 2, 128, h / 2, shade)
  if (id === 'ball') {
    for (let i = 0; i < 3; i++) {
      c.beginPath()
      c.moveTo(88, 85)
      c.arc(128, 128, 128, i * 2.094, i * 2.094 + 1.047)
      c.fillStyle = ['#ffe236', '#fff2d8', '#29c9ed'][i]
      c.fill()
    }
    oval(88, 85, 18, 18, '#fff9dd')
  }
  oval(72, 48, 18, 8, '#fffdeecc')
}

export function createToys(home, { pet, reduced = () => false, sound, onPlay }) {
  const layer = document.createElement('div')
  layer.className = 'toys'
  layer.hidden = true
  layer.innerHTML = `
    <div class="toy-tools">
      <span role="status" aria-atomic="true"></span>
      <button type="button" aria-label="Simpan mainan" title="Simpan mainan (Esc)">×</button>
    </div>
    <i class="toy-shadow" aria-hidden="true"></i>
    <button type="button" class="toy-piece" aria-label="Mainan"><canvas aria-hidden="true"></canvas></button>
    <div class="toy-drums">
      <button type="button" aria-label="Bongo rendah, F" aria-keyshortcuts="F"><canvas aria-hidden="true"></canvas></button>
      <button type="button" aria-label="Bongo tinggi, J" aria-keyshortcuts="J"><canvas aria-hidden="true"></canvas></button>
    </div>`
  home.insertBefore(layer, home.querySelector('#hud'))
  const tools = layer.querySelector('.toy-tools')
  const hint = tools.firstElementChild
  const shadow = layer.querySelector('.toy-shadow')
  const piece = layer.querySelector('.toy-piece')
  const sprite = piece.firstElementChild
  const drums = layer.querySelector('.toy-drums')
  const stage = home.querySelector('#stage')
  let time = 0, popped = 0, lastBeat = -Infinity, beats = 0
  let active = null, paused = false, frame = 0, last = 0
  let field, ball, drag, playing = false
  const running = () => active && !document.hidden && !paused
  const reports = toyReports(onPlay)
  const play = (event, streak) => reports.play(active, event, streak)

  function finishRally(streak) {
    playing = false
    reports.finish(streak)
  }

  function layout() {
    if (!active) return
    const { head, floorY, unit } = pet.box()
    const width = home.clientWidth
    const dock = home.querySelector('.dock')?.getBoundingClientRect()
    const gap = (dock?.top ?? home.clientHeight) - floorY
    const beside = dock && width > home.clientHeight && dock.left >= 90
    tools.style.maxWidth = (beside ? dock.left - 16 : width - 20) + 'px'
    tools.style.left = (beside ? dock.left / 2 : width / 2) + 'px'
    tools.style.top = (beside ? (dock.top + dock.bottom) / 2 : floorY + Math.max(20, gap / 2)) + 'px'
    const bar = home.querySelector('.top')?.getBoundingClientRect()
    const top = (bar?.top ?? 0) + 3
    field = { width, top, floor: floorY, gravity: (floorY - top) * 3.8 }
    if (active === 'bongo') {
      drums.style.width = clamp(unit * 880, 135, Math.min(width * .72, 385)) + 'px'
      drums.style.top = floorY + 'px'
      return
    }
    if (bar) {
      const portrait = width <= home.clientHeight
      const right = home.querySelector(portrait ? '.gear' : '.top-right')?.getBoundingClientRect()
      const profile = home.querySelector('.profile')?.getBoundingClientRect()
      field.hud = {
        left: portrait || !profile ? 0 : profile.right + 12,
        right: right ? right.left - (portrait ? 11 : 25) : width,
        bottom: bar.bottom + 13,
      }
    }
    const r = active === 'balloon' ? clamp(unit * 126, 28, 62) : clamp(unit * 104, 24, 54)
    const x = clamp(head.x - head.r - 2 * r, r + 12, width - r)
    ball = { x, y: floorY - 4 * r, vx: 0, vy: 0, r, angle: 0, spin: 0, guard: 0, squash: 0, hold: 0, streak: 0 }
    if (active === 'balloon') {
      ball.vy = -field.gravity * .18
      ball.vx = r * 2
    } else if (reduced()) ball.y = floorY - r
    piece.style.width = 2 * r + 'px'
    shadow.style.top = floorY + 'px'
    shadow.style.width = 2.6 * r + 'px'
    draw()
  }

  function draw() {
    const { x, y, r, angle, squash } = ball
    const lift = power((field.floor - r - y) / (field.floor - field.top))
    const squeeze = reduced() ? 0 : clamp(squash, 22 / r - 1, 1 - 22 / r)
    const halfHeight = active === 'balloon' ? r * 1.25 : r
    piece.style.translate = `${x - r}px ${y - halfHeight + Math.max(0, squeeze) * r}px`
    piece.style.scale = `${1 + squeeze} ${1 - squeeze}`
    const rotation = reduced() ? '0rad' : angle + 'rad'
    sprite.style.rotate = active === 'ball' ? rotation : '0rad'
    piece.style.rotate = active === 'balloon' ? rotation : '0rad'
    shadow.style.translate = `${x - 1.3 * r}px -50%`
    shadow.style.scale = String(1 - .68 * lift)
    shadow.style.opacity = 1 - .75 * lift
    if (running() && !popped) pet.lookAt(x, y)
  }

  function swat(side) {
    ball.vy = -field.gravity * .195
    ball.vx = side * ball.r * 3.8
    ball.guard = .7
    sound?.('squeak', { pan: side * .3 })
  }

  function pop() {
    release()
    popped = .72
    piece.classList.add('popped')
    piece.classList.toggle('toy-still', reduced())
    sound?.('pop')
    pet.react('startle', { side: ball.x < field.width / 2 ? -1 : 1, power: .65 })
    play('pop', 0)
  }

  function float(dt) {
    if (popped > 0) {
      popped = Math.max(0, popped - dt)
      if (!popped) {
        piece.classList.remove('popped')
        sound?.('inflate')
        layout()
      }
    } else if (drag) {
      drag.held = drag.moved ? 0 : drag.held + dt
      piece.style.setProperty('--held', Math.min(1, drag.held / .68) + 'turn')
      if (drag.held >= .68) pop()
    } else {
      ball = stepBalloon(ball, field, dt, time)
      if (ball.guard || ball.vy < 0) return
      const hit = pet.hitAt(ball.x, ball.y + ball.r) || pet.hitAt(ball.x, ball.y)
      if (hit?.part === 'hand' || hit?.part === 'head') {
        swat(hit.side)
        pet.react(hit.part === 'hand' ? 'catch' : 'cheer', { side: hit.side, power: .58 })
      }
    }
  }

  function contact() {
    const { x, y, r, vx, vy, guard } = ball
    if (guard || !playing) return
    const speed = Math.hypot(vx, vy)
    const reach = r * .91 / Math.max(1, speed)
    const center = pet.hitAt(x, y)
    const touchX = center ? x : x + vx * reach, touchY = center ? y : y + vy * reach
    const hit = center || pet.hitAt(touchX, touchY)
    if (!hit) return
    const response = petReturn(ball, hit, field)
    if (!response) return
    const strength = clamp(speed / field.gravity, .35, 1)
    const { event } = response
    ball = response.ball
    sound?.(event, { pan: hit.side * .42 })
    pet.react(event, { side: hit.side, power: strength })
    if (!reduced()) pet.nudge(touchX, touchY, vx * .014, vy * .014)
    if (event === 'header') {
      hint.textContent = 'Sundulan × ' + ball.streak
      play('header', ball.streak)
    } else if (!ball.streak) play(event, 0)
  }

  function animate(ts) {
    frame = 0
    if (!running()) return
    let remaining = last ? Math.min(.06, (ts - last) / 1000) : 0
    last = ts
    time += remaining
    if (active === 'balloon') {
      float(remaining)
      draw()
      start()
      return
    }
    while (!drag && remaining > 0) {
      const dt = Math.min(1 / 120, remaining)
      remaining -= dt
      const streak = ball.streak
      ball = stepBall(ball, field, dt)
      if (ball.impact > ball.r * 4) {
        sound?.('bounce', { pan: ball.x / field.width * 2 - 1, gain: power(ball.impact / (ball.r * 24)) })
      }
      if (playing && ball.y >= field.floor - ball.r && !ball.hold) {
        if (!streak && ball.impact > ball.r * 4) play('bounce', 0)
        finishRally(streak)
      } else contact()
    }
    draw()
    if (drag || ball.y < field.floor - ball.r || ball.vx || ball.vy || Math.abs(ball.squash) > .001) start()
    else last = 0
  }

  function start() {
    if (!frame && running() && active !== 'bongo') frame = requestAnimationFrame(animate)
  }

  function release() {
    const id = drag?.id
    drag = null
    piece.style.removeProperty('--held')
    if (id != null && piece.hasPointerCapture(id)) piece.releasePointerCapture(id)
  }

  function launch() {
    if (active === 'balloon') {
      swat(ball.x < field.width / 2 ? 1 : -1)
      play('tap', 0)
      return
    }
    playing = true
    if (!ball.streak) hint.textContent = 'Ketuk lagi di udara'
    ball = toss(ball, pet.box().head, field)
    sound?.('swish')
    start()
  }

  function sample(e) {
    const { startX, startY, x, y, trail } = drag
    const dx = e.clientX - startX, dy = e.clientY - startY
    drag.moved ||= Math.hypot(dx, dy) > 6
    if (drag.moved) {
      ball.x = clamp(x + dx, ball.r, field.width - ball.r)
      const halfHeight = active === 'balloon' ? ball.r * 1.25 : ball.r
      ball.y = clamp(y + dy, field.top + halfHeight, field.floor - halfHeight)
      ball = avoidHud(ball, field.hud, halfHeight)
    }
    trail.push({ x: e.clientX, y: e.clientY, t: e.timeStamp })
    if (trail.length > 32) trail.shift()
  }

  piece.addEventListener('pointerdown', e => {
    if (!running() || drag || popped || e.button !== 0) return
    piece.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, x: ball.x, y: ball.y, trail: [], held: 0 }
    ball = { ...ball, hold: 0, guard: 0, vx: 0, vy: 0, spin: 0, squash: 0 }
    sample(e)
    start()
  })
  piece.addEventListener('pointermove', e => {
    if (drag?.id === e.pointerId) sample(e)
  })
  piece.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return
    sample(e)
    const { moved, trail } = drag
    release()
    if (!moved || active === 'balloon') return launch()
    const { vx, vy } = throwSpeed(trail, field.gravity * .85)
    ball = { ...ball, vx, vy, spin: vx / ball.r }
    if (!ball.streak) hint.textContent = 'Ketuk lagi di udara'
    playing = true
    contact()
    start()
  })
  for (const name of ['pointercancel', 'lostpointercapture']) {
    piece.addEventListener(name, e => { if (drag?.id === e.pointerId) release() })
  }
  piece.addEventListener('click', e => {
    if (running() && !drag && !popped && e.detail === 0) launch()
  })
  piece.addEventListener('contextmenu', e => e.preventDefault())

  function drum(side) {
    if (!running() || active !== 'bongo') return
    const now = performance.now()
    beats = now - lastBeat < 850 ? beats + 1 : 1
    lastBeat = now
    const button = drums.children[side < 0 ? 0 : 1]
    const rim = button.getBoundingClientRect()
    pet.lookAt(rim.left + rim.width / 2, rim.top + rim.height * .18)
    sound?.(side < 0 ? 'bongoLow' : 'bongoHigh', { pan: side * .35 })
    pet.react('drum', { side, power: beats % 4 === 1 ? 1 : .72 })
    if (!reduced()) {
      const skin = button.firstElementChild
      skin.getAnimations().forEach(a => a.cancel())
      skin.animate([
        { transform: 'scale(1.06,.87)', filter: 'brightness(1.35)' },
        { transform: 'scale(.98,1.04)', filter: 'brightness(1.08)' },
        { transform: 'scale(1)', filter: 'brightness(1)' },
      ], { duration: 175, easing: 'ease-out' })
    }
    hint.textContent = 'Ketukan × ' + beats
    play('drum', beats)
  }
  for (const [index, button] of Array.from(drums.children).entries()) {
    const side = index ? 1 : -1
    button.addEventListener('pointerdown', e => { if (e.button === 0) drum(side) })
    button.addEventListener('click', e => { if (!e.detail) drum(side) })
  }

  function sync() {
    reports.pause(paused || document.hidden)
    last = 0
    cancelAnimationFrame(frame)
    frame = 0
    if (running()) return start()
    release()
    drums.getAnimations({ subtree: true }).forEach(a => a.cancel())
  }

  function show(id) {
    if (active === 'ball') finishRally(ball.streak)
    if (running() && (!id || id === 'bongo')) {
      const { head } = pet.box()
      pet.lookAt(head.x, head.y)
    }
    active = toys.find(t => t.id === id)?.id ?? null
    pet.stance?.(active)
    release()
    playing = false
    popped = 0
    lastBeat = -Infinity
    layer.hidden = !active
    if (active) {
      home.dataset.playing = active
      drums.hidden = active !== 'bongo'
      piece.hidden = shadow.hidden = !drums.hidden
      piece.classList.remove('popped')
      if (drums.hidden) {
        const balloon = active === 'balloon'
        hint.textContent = balloon ? 'Ketuk atau tahan' : 'Seret dan lempar bola'
        piece.setAttribute('aria-label', balloon
          ? 'Balon. Ketuk untuk menepuk, tahan atau tekan Delete untuk meletuskan.'
          : 'Bola. Seret dan lempar atau ketuk untuk mengoper ke Softron.')
        paint(sprite, active)
        if (balloon) sound?.('inflate')
      } else {
        hint.textContent = 'Ketuk atau tekan F/J'
        drums.querySelectorAll('canvas').forEach(c => paint(c, active))
      }
      layout()
      const target = drums.hidden ? piece : drums.firstElementChild
      target.focus({ preventScroll: true })
    } else {
      delete home.dataset.playing
    }
    sync()
  }

  function close() {
    show(null)
    home.querySelector('.dock .play')?.focus({ preventScroll: true })
  }
  function key(e) {
    if (!running() || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
    if (e.target.closest?.('dialog,input,textarea,select,[contenteditable]')) return
    if (e.key === 'Escape') return close()
    if (active === 'balloon' && !popped && e.target === piece && e.key === 'Delete') pop()
    if (active !== 'bongo' || !/^[fj]$/i.test(e.key)) return
    e.preventDefault()
    drum(e.key.toLowerCase() === 'f' ? -1 : 1)
  }
  function resize(e) {
    if (!active || e.type === 'transitionend' && (e.target !== stage || e.propertyName !== 'width')) return
    if (active === 'ball') finishRally(ball.streak)
    release()
    layout()
    start()
  }
  tools.lastElementChild.addEventListener('click', close)
  document.addEventListener('keydown', key)
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('resize', resize)
  stage?.addEventListener('transitionend', resize)
  return {
    get active() { return active },
    show,
    pause(value) { paused = value; sync() },
    destroy() {
      paused = true
      reports.pause(true)
      show(null)
      document.removeEventListener('keydown', key)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('resize', resize)
      stage?.removeEventListener('transitionend', resize)
      layer.remove()
    },
  }
}
