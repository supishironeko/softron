export const rooms = [
  { id: 'home', label: 'Ruang main' },
  { id: 'kitchen', label: 'Dapur' },
  { id: 'bath', label: 'Kamar mandi' },
  { id: 'garden', label: 'Taman' },
]

const lighting = {
  morning: { key: '#ffe2b0', fill: '#91bdff', amount: .14 },
  day: { key: '#fff2ce', fill: '#99cfff', amount: .05 },
  sunset: { key: '#ffb068', fill: '#b18bed', amount: .26 },
  night: { key: '#ffd291', fill: '#7fa8ff', amount: .35 },
}

export function skyAt(date) {
  const hour = date.getHours()
  if (hour < 5 || hour >= 19) return 'night'
  if (hour < 10) return 'morning'
  return hour < 17 ? 'day' : 'sunset'
}

// Stable five-minute spells, even after switching rooms or reloading the game.
export function weatherAt(date) {
  const slot = Math.floor(date.getTime() / 300000)
  const seed = Math.sin(slot * 12.9898) * 43758.5453
  const chance = seed - Math.floor(seed)
  return chance < .16 ? 'rain' : chance < .4 ? 'cloudy' : 'clear'
}

// New Year's Eve and New Year's Day.
export function festive(date) {
  const day = (date.getMonth() + 1) * 100 + date.getDate()
  return day === 1231 || day === 101
}

export function roomLight(sky, weather) {
  const palette = lighting[sky]
  const shade = weather === 'rain' ? .1 : weather === 'cloudy' ? .05 : 0
  return { ...palette, amount: palette.amount + shade }
}

export function roomAfter(id, step) {
  const index = rooms.findIndex(room => room.id === id)
  if (index < 0) return 'home'
  return rooms[(index + step + rooms.length) % rooms.length]?.id ?? id
}

export function roomPicture(id, sky, tall) {
  if (id === 'home') return null
  return `rooms/${id}${sky === 'night' ? '-night' : ''}${tall ? '-tall' : ''}.webp`
}

export function swipeStep(dx, dy, width) {
  if (Math.abs(dx) < Math.max(44, Math.min(90, width * .13)) || Math.abs(dx) < Math.abs(dy) * 1.7) return 0
  return -Math.sign(dx)
}

// Match .room's cover crop, including the short landscape layout's stretch.
export function windowFrame(width, height, room) {
  if (room === 'garden') return { x: 0, y: 0, w: width, h: height }
  const tall = width / height <= .75
  const ratio = tall ? 852 / 1846 : 1672 / 941
  const stretch = width > height && height <= 600
  const w = stretch ? width : Math.max(width, height * ratio)
  const h = stretch ? height : Math.max(height, width / ratio)
  const top = (height - h) * (tall ? .7 : width <= height ? .71 : .73)
  const left = (width - w) / 2
  const edge = tall ? (room === 'kitchen' ? .18 : .11) : (room === 'bath' ? .23 : .29)
  const right = tall ? (room === 'home' ? .89 : .79) : .76
  return { x: left + edge * w, y: top + (tall ? .16 : .09) * h, w: w * (right - edge), h: h * (tall ? .37 : .38) }
}

// Keep anything in the sky inside the arch of the window.
function clipWindow(ctx, { x, y, w, h }) {
  ctx.beginPath()
  ctx.moveTo(x, y + h)
  ctx.bezierCurveTo(x, y + .22 * h, x + .23 * w, y, x + .5 * w, y)
  ctx.bezierCurveTo(x + .87 * w, y, x + w, y + .22 * h, x + w, y + h)
  ctx.clip()
}

const chance = n => { const s = Math.sin(n * 78.233) * 43758.5453; return s - Math.floor(s) }
// Returns the newest burst, so that he can hear it and look up.
function fireworks(ctx, frame, t, outdoors) {
  const { x, y, w } = frame, h = outdoors ? frame.h * .5 : frame.h
  const reach = Math.min(w, h) * .5
  let latest = null
  ctx.save()
  if (!outdoors) clipWindow(ctx, frame)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    const period = 2.9 + i * .71, clock = t + i * 1.37, n = Math.floor(clock / period) * 4 + i
    const p = clock % period / period
    const cx = x + w * (.14 + .72 * chance(n)), cy = y + h * (.17 + .27 * chance(n + 50)), hue = 360 * chance(n + 90)
    if (p < .2) {
      const rise = 1 - (1 - p / .2) ** 2, py = y + h * .95 + (cy - y - h * .95) * rise
      ctx.strokeStyle = `hsla(${hue},100%,85%,${.9 - rise * .4})`
      ctx.lineWidth = Math.max(1.5, reach * .02)
      ctx.beginPath()
      ctx.moveTo(cx, py)
      ctx.lineTo(cx, py + reach * .22 * (1 - rise))
      ctx.stroke()
      continue
    }
    const age = (p - .2) * period
    if (!latest || age < latest.age) latest = { id: n, age, x: cx, y: cy }
    const q = (p - .2) / .8, spread = reach * (.7 + .3 * chance(n + 7)) * (1 - (1 - q) ** 3.4), fade = 1 - q * q
    if (q < .5) {
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach)
      glow.addColorStop(0, `hsla(${hue},100%,78%,${.55 * (1 - q * 2) ** 2})`)
      glow.addColorStop(1, `hsla(${hue},100%,50%,0)`)
      ctx.fillStyle = glow
      ctx.fillRect(cx - reach, cy - reach, reach * 2, reach * 2)
    }
    for (let k = 0; k < 54; k++) {
      const a = k / 54 * Math.PI * 2 + n, ring = [1, .72, .44][k % 3], fall = reach * .26 * q * q
      const dx = Math.cos(a) * spread * ring, dy = Math.sin(a) * spread * ring, tail = 1 - .5 * (1 - q)
      const twinkle = q < .45 ? 1 : .55 + .45 * Math.sin(t * 26 + k * 2.4)
      ctx.strokeStyle = `hsla(${hue + k % 3 * 32},100%,${84 - 20 * q}%,${fade * twinkle})`
      ctx.lineWidth = Math.max(1.4, reach * .025 * (1.15 - q * .6))
      ctx.beginPath()
      ctx.moveTo(cx + dx * tail, cy + dy * tail + fall * .8)
      ctx.lineTo(cx + dx, cy + dy + fall)
      ctx.stroke()
    }
  }
  ctx.restore()
  return latest
}

function rain(ctx, frame, t, outdoors, flash) {
  const { x, y, w, h } = frame
  ctx.save()
  if (!outdoors) clipWindow(ctx, frame)
  if (flash > 0) {
    ctx.fillStyle = `rgba(228,241,255,${flash})`
    ctx.fillRect(x, y, w, h)
  }
  for (let depth = 0; depth < 2; depth++) {
    ctx.beginPath()
    const speed = (depth ? 1.47 : 1.12) * (outdoors ? 1 : 2)
    const length = h * (depth ? .046 : .026) * (outdoors ? 1 : 1.6)
    for (let i = 0; i < (outdoors ? 60 : 38); i++) {
      const progress = (i * .413 + speed * t + depth * .37) % 1
      const px = x + w * ((i * .7549 + .14 * (1 - progress) + depth * .5) % 1)
      const py = y + progress * (h + length) - length
      ctx.moveTo(px, py)
      ctx.lineTo(px - length * .19, py + length)
    }
    ctx.strokeStyle = depth ? '#ebffffa6' : '#c2ebff66'
    ctx.lineWidth = depth ? 1.2 : .8
    ctx.stroke()
  }
  ctx.restore()
  if (!outdoors) return
  for (let i = 1; i <= 8; i++) {
    const p = (t * 1.8 + i * .37) % 1
    ctx.beginPath()
    ctx.ellipse(w * (i * .618 % 1), h * (.63 + .3 * (i * .37 % 1)), 10 * p, 3 * p, 0, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(224,255,255,${.65 * (1 - p)})`
    ctx.stroke()
  }
}

function wildlife(ctx, t, night, outdoors) {
  const { width: w, height: h } = ctx.canvas
  const size = Math.min(w, h) * .018
  if (night) {
    for (let i = 0; i < 10; i++) {
      const x = w * (.09 + (i * .617 % .82) + .05 * Math.sin(i + t * .7))
      const y = h * (.28 + (i * .313 % .38) + .06 * Math.cos(i * 4 + t * .47))
      const r = size * (1 + .64 * Math.sin(t * 2.1 + i * 4))
      const halo = ctx.createRadialGradient(x, y, 0, x, y, r)
      halo.addColorStop(0, '#fffde0')
      halo.addColorStop(.19, '#ffff88')
      halo.addColorStop(.4, '#e4ff4477')
      halo.addColorStop(1, '#eaff3000')
      ctx.fillStyle = halo
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
    return
  }
  for (let i = 0; i < 4; i++) {
    const p = (t * .07 + i * .37) % 1
    const a = t * 1.6 + i * 4
    ctx.save()
    ctx.translate(w * ((i % 2 ? .8 : .04) + .16 * p + .05 * Math.sin(a)), h * (p - .06))
    ctx.rotate(Math.sin(a) * 1.3)
    ctx.scale(size, size * (.6 + .36 * Math.cos(a)))
    ctx.globalAlpha = Math.min(.86, (1 - p) * 5)
    ctx.fillStyle = i % 2 ? '#99c43c' : '#66992c'
    ctx.beginPath()
    ctx.moveTo(-1.4, 0)
    ctx.quadraticCurveTo(.4, -1.75, 1.4, 0)
    ctx.quadraticCurveTo(-.4, 1.75, -1.4, 0)
    ctx.fill()
    ctx.fillStyle = '#dbed6777'
    ctx.beginPath()
    ctx.moveTo(-1.4, 0)
    ctx.quadraticCurveTo(.4, -1.75, 1.4, 0)
    ctx.fill()
    ctx.restore()
  }
  if (!outdoors) return
  for (let i = 0; i < 2; i++) {
    const a = t * .68 + i * Math.PI + .9
    ctx.save()
    ctx.translate(w * (.5 + .35 * Math.sin(a)), h * (.38 + .14 * Math.sin(a * 1.6) + .03 * Math.sin(t * 5)))
    ctx.rotate(.5 * Math.cos(a))
    ctx.scale(size * (.65 + .42 * Math.sin(t * 18 + i)), size)
    for (const s of [-1, 1]) {
      ctx.fillStyle = i ? '#ff9141' : '#14c4e1'
      ctx.beginPath()
      ctx.ellipse(s, -.45, .8, 1.42, s * .75, 0, 2 * Math.PI)
      ctx.ellipse(s * .66, .72, .61, .78, -s * .6, 0, 2 * Math.PI)
      ctx.fill()
    }
    ctx.fillStyle = '#49312b'
    ctx.fillRect(-.18, -.7, .36, 1.65)
    ctx.restore()
  }
}

function roomNav() {
  const nav = document.createElement('nav')
  nav.className = 'room-nav'
  nav.setAttribute('aria-label', 'Pindah ruang')
  const arrow = (label, step) => `<button type="button" data-step="${step}" aria-label="${label}" title="${label}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
  </button>`
  nav.innerHTML = arrow('Ruang sebelumnya', -1) +
    `<span role="status" aria-atomic="true"><b></b><span class="room-dots" aria-hidden="true">${rooms.map(room =>
      `<i data-room="${room.id}"></i>`).join('')}</span></span>` + arrow('Ruang berikutnya', 1)
  return nav
}

export function createWorld(home, {
  reduced = () => false, sound, onRoom, onSky, onBurst, hitAt, now = () => new Date(), weather,
} = {}) {
  const day = home.querySelector('.room')
  const night = home.querySelector('.moonlight')
  const pet = home.querySelector('#pet')
  const tall = matchMedia('(max-aspect-ratio: 3/4)')
  const control = new AbortController()
  const { signal } = control
  const layer = document.createElement('div')
  layer.className = 'world-layer'
  layer.setAttribute('aria-hidden', 'true')
  layer.innerHTML = '<div class="world-scene"></div><div class="world-light"></div><div class="world-cloud"></div>'
  const scene = layer.firstElementChild
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  layer.append(canvas)
  home.insertBefore(layer, home.querySelector('#glow'))
  const nav = roomNav()
  home.append(nav)
  let room = 'home', requested = room, image = null, revision = 0
  let paused = false, sleeping = false, swipe = null, animations = []
  let sky, conditions, light, clock, party = false
  let width, height, aperture, frame, lastPaint = 0, elapsed = 0, storm = 0, lastBurst = 0, quietUntil = 3
  let lookX = 0, lookY = 0, shift = '', tilt

  function updateSky() {
    const date = new Date(typeof now === 'function' ? now() : now)
    const nextSky = skyAt(date)
    const nextWeather = (typeof weather === 'function' ? weather(date) : weather) ?? weatherAt(date)
    if (nextSky === sky && nextWeather === conditions) return
    const changePicture = (sky === 'night') !== (nextSky === 'night')
    party = nextSky === 'night' && festive(date)
    sky = home.dataset.sky = nextSky
    conditions = home.dataset.weather = nextWeather
    storm = elapsed + 14 + Math.random() * 24
    light = roomLight(sky, conditions)
    onSky?.({ sky, weather: conditions, light })
    if (changePicture && requested === room && room !== 'home') go(room)
  }

  function markRoom() {
    home.dataset.room = room
    resize()
    nav.querySelector('b').textContent = rooms.find(item => item.id === room).label
    for (const dot of nav.querySelectorAll('i')) {
      if (dot.dataset.room === room) dot.setAttribute('aria-current', 'location')
      else dot.removeAttribute('aria-current')
    }
  }

  function photoSource() {
    if (!sleeping && image) return image
    return (sleeping || sky === 'night') && night?.naturalWidth ? night : day
  }

  function stopSlide() {
    for (const motion of animations) {
      motion.onfinish = null
      motion.cancel()
    }
    animations = []
    for (const old of [...scene.children]) if (old !== image) old.remove()
  }

  function show(incoming, step, instant) {
    stopSlide()
    const from = photoSource()
    image = incoming
    if (image) scene.append(image)
    const to = photoSource()
    if (instant || paused || sleeping || document.hidden || reduced() || !to.animate) return stopSlide()
    // Keep the rear plane mostly still as the nearer room slides past it.
    const slide = (node, a, b) => node.animate(
      [a, b].map(offset => ({ transform: `translateX(${offset * step}%)` })),
      { duration: 440, easing: 'cubic-bezier(.22,.72,.2,1)', fill: 'both' },
    )
    animations = step
      ? [slide(from, 0, image ? -16 : -100), slide(to, image ? 100 : 16, 0)]
      : [to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1800, easing: 'ease-in-out' })]
    animations[0].onfinish = stopSlide
  }

  function source(id) {
    const path = roomPicture(id, sky, tall.matches)
    return path && new URL(path, day.src).href
  }
  async function go(id, { instant = false, byUser = false } = {}) {
    if (signal.aborted || !rooms.some(item => item.id === id)) return false
    const ticket = ++revision
    requested = id
    let incoming = null, failed = false
    // A pending visit owns its callback even if the sky or viewport changes.
    for (let src = source(id); src && image?.src !== src; src = source(id)) {
      incoming = new Image()
      incoming.className = 'room'
      incoming.alt = ''
      incoming.decoding = 'async'
      incoming.src = src
      try {
        await incoming.decode()
      } catch {
        incoming = null
      }
      if (ticket !== revision || signal.aborted) return false
      if (src !== source(id)) {
        incoming = null
        continue
      }
      if (!incoming) {
        failed = true
        requested = id = 'home'
      }
      break
    }
    const changed = room !== id
    const step = roomAfter(room, -1) === id ? -1 : 1
    if (changed || incoming) show(incoming, changed ? step : 0, instant)
    if (changed) {
      room = id
      markRoom()
      if (!instant && !paused && !sleeping && !document.hidden) sound?.('swish', { gain: .55 })
      onRoom?.(id, byUser && !failed)
    }
    return !failed
  }

  function blocked() {
    return paused || sleeping || document.hidden || home.hasAttribute('data-playing')
  }
  function next(step) {
    return blocked() ? false : go(roomAfter(requested, step), { byUser: true })
  }
  function activateArrow(event) {
    const button = event.target.closest('button')
    if (!button) return
    // After a fast swipe some mobile browsers suppress the next synthetic click.
    if (event.type === 'touchend') {
      if (!event.cancelable || event.touches.length) return
      event.preventDefault()
      const { clientX, clientY } = event.changedTouches[0]
      if (!button.contains(document.elementFromPoint(clientX, clientY))) return
    }
    next(Number(button.dataset.step))
  }
  nav.addEventListener('touchend', activateArrow, { signal, passive: false })
  nav.addEventListener('click', activateArrow, { signal })
  nav.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    next(event.key === 'ArrowLeft' ? -1 : 1)
  }, { signal })
  home.addEventListener('pointerdown', event => {
    if (blocked() || !event.isPrimary || event.button !== 0) return
    const { target, clientX: x, clientY: y, pointerId: id } = event
    if (target !== home && (target !== pet || !hitAt || hitAt(x, y))) return
    swipe = { x, y, id }
  }, { signal })
  window.addEventListener('pointerup', event => {
    if (event.pointerId !== swipe?.id) return
    const step = swipeStep(event.clientX - swipe.x, event.clientY - swipe.y, home.clientWidth)
    swipe = null
    if (step) next(step)
  }, { signal })
  const cancelSwipe = () => { swipe = null }
  window.addEventListener('blur', cancelSwipe, { signal })
  window.addEventListener('pointercancel', cancelSwipe, { signal })
  tall.addEventListener('change', () => {
    if (requested === room && room !== 'home') go(room, { instant: true })
  }, { signal })

  function resize() {
    width = Math.max(1, home.clientWidth)
    height = Math.max(1, home.clientHeight)
    const scale = Math.min(1, 760 / Math.max(width, height))
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    const { x, y, w, h } = windowFrame(width, height, room)
    aperture = { x: x * scale, y: y * scale, w: w * scale, h: h * scale }
    tilt = null
  }
  window.addEventListener('resize', resize, { signal })
  home.addEventListener('pointermove', event => {
    if (!frame || !event.isPrimary) return
    lookX = 1 - event.clientX / width * 2
    lookY = 1 - event.clientY / height * 2
  }, { signal, passive: true })
  window.addEventListener('deviceorientation', event => {
    if (!frame || event.gamma == null || event.beta == null) return
    tilt ??= { gamma: event.gamma, beta: event.beta }
    const clamp = v => Math.max(-1, Math.min(1, v / 18))
    const x = clamp(tilt.gamma - event.gamma), y = clamp(tilt.beta - event.beta)
    const angle = (screen.orientation?.angle || 0) * Math.PI / 180
    lookX = x * Math.cos(angle) + y * Math.sin(angle)
    lookY = y * Math.cos(angle) - x * Math.sin(angle)
  }, { signal, passive: true })

  function parallax(offset) {
    if (offset === shift) return
    shift = offset
    for (const node of [day, night, layer]) if (node) node.style.translate = shift
  }
  function paint(ts) {
    frame = requestAnimationFrame(paint)
    const wet = conditions === 'rain'
    if (ts - lastPaint < (wet || party ? 30 : 60)) return
    elapsed += Math.min(.1, (ts - lastPaint) / 1000)
    lastPaint = ts
    const dx = Math.round(lookX * Math.min(9, width * .007))
    const dy = Math.round(lookY * Math.min(4, height * .004))
    parallax(`${dx}px ${dy}px`)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (animations.length) return
    if (party) {
      const burst = fireworks(ctx, aperture, elapsed, room === 'garden')
      if (burst && burst.id !== lastBurst && burst.age < .15 && elapsed > quietUntil) {
        lastBurst = burst.id
        quietUntil = elapsed + 2.2 + Math.random() * 2.6
        const x = burst.x / canvas.width, box = home.getBoundingClientRect()
        sound?.('burst', { gain: .6, pan: x * 1.4 - .7 })
        onBurst?.(box.left + x * box.width, box.top + burst.y / canvas.height * box.height)
      }
    }
    if (!wet) return wildlife(ctx, elapsed, sky === 'night', room === 'garden')
    // A single slow pulse, followed by a distant rumble.
    const p = (elapsed - storm) / .8
    if (p >= 1) {
      sound?.('thunder', { gain: .3 })
      storm = elapsed + 24 + Math.random() * 35
    }
    rain(ctx, aperture, elapsed, room === 'garden', p > 0 && p < 1 ? .21 * Math.sin(p * Math.PI) : 0)
  }
  function updateMotion() {
    const active = !paused && !document.hidden && !sleeping && !reduced()
    if (active && !frame) frame = requestAnimationFrame(paint)
    if (!active && frame) {
      cancelAnimationFrame(frame)
      frame = null
      tilt = null
      if (reduced()) {
        parallax('')
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    }
  }
  function sync() {
    if (signal.aborted) return
    cancelSwipe()
    clearInterval(clock)
    nav.hidden = sleeping || paused
    layer.classList.toggle('world-asleep', sleeping)
    if (paused || document.hidden || sleeping) stopSlide()
    updateMotion()
    if (!sky || (!paused && !document.hidden)) updateSky()
    if (!paused && !document.hidden) {
      clock = setInterval(() => {
        updateSky()
        updateMotion()
      }, 1000)
    }
  }
  document.addEventListener('visibilitychange', sync, { signal })
  sync()
  markRoom()

  return {
    get room() { return room },
    get sky() { return sky },
    get weather() { return conditions },
    get light() { return light },
    go, next, photoSource,
    // Warm the cache while nothing else is loading, so a swipe feels instant.
    prefetch() {
      for (const { id } of rooms) {
        const src = source(id)
        // Read the whole body, so that the browser and the offline worker can keep it.
        if (src && src !== image?.src) fetch(src, { priority: 'low' }).then(file => file.blob()).catch(() => { /* Loaded on the first visit instead. */ })
      }
    },
    setSleeping(value) { if (sleeping !== value) { sleeping = value; sync() } },
    pause(value) { if (paused !== value) { paused = value; sync() } },
    destroy() {
      control.abort()
      clearInterval(clock)
      cancelAnimationFrame(frame)
      parallax('')
      stopSlide()
      layer.remove()
      nav.remove()
      delete home.dataset.room
      delete home.dataset.sky
      delete home.dataset.weather
    },
  }
}
