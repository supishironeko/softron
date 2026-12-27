import { accessory } from './accessories.js'
import { fruit } from './fruit.js'
import { icon } from './icons.js'
import { screenArt } from './privacy.js'

// The rig uses the original 1254px model's joint coordinates. Leave headroom for jumps.
const W = 1600, H = 1720, X = 225, Y = 350
const pi = Math.PI, sin = Math.sin
const frames = {
  asleep: [41, 0, 688, 516], laugh: [753, 0, 698, 516],
  smile: [41, 530, 688, 515], gasp: [753, 530, 698, 515],
}
const pieces = {
  arm: [75, 65, 492, 512], tail: [660, 40, 528, 550],
  leg: [105, 657, 401, 538], body: [680, 676, 495, 523],
}
const tops = ['sun', 'mint', 'berry', 'sky', 'stripe', 'pajamas']
const duration = { pet: 1.3, poke: .7, punch: 1.35, jump: .96, eat: 1.7, wash: 2.3,
  wake: 1.5, dance: 4.5, toilet: 2, brush: 2.2, dress: 1.1, wave: 1.9, reward: 1.45 }
const source = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
function load(url) {
  const image = new Image()
  image.src = url
  return image
}

export const shirtFrame = id => {
  const i = tops.indexOf(id)
  return [168 + (i % 2) * 655, 5 + Math.floor(i / 2) * 362, 456, 341]
}
export function itemArt(id) {
  if (tops.includes(id)) {
    const [x, y, w, h] = shirtFrame(id)
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><image href="./shirts.webp" x="-${x}" y="-${y}" width="1448" height="1086"/></svg>`
  }
  const viewBox = ['round', 'star', 'sunny'].includes(id) ? '190 200 780 400' : '130 -160 890 520'
  return `<svg viewBox="${viewBox}" aria-hidden="true"><image href="${source(accessory(id))}" x="0" y="-150" width="1254" height="850"/></svg>`
}

export function createPet(canvas, state, { onAction, reducedMotion }) {
  const ctx = canvas.getContext('2d')
  const images = Object.fromEntries(['softron', 'faces', 'shirts', 'parts'].map(id => [id, load('./' + id + '.webp')]))
  const props = {}
  function prop(id) {
    if (!props[id]) {
      let markup = id.startsWith('food-') ? fruit(id.slice(5)) : id === 'toilet' ? screenArt()
        : ['brush', 'wash'].includes(id) ? icon(id) : accessory(id)
      if (!markup.includes('xmlns=')) markup = markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
      props[id] = load(source(markup))
    }
    const img = props[id]
    return img.complete && img.naturalWidth ? img : null
  }
  let start = 0, action = '', food = '', lastDraw = -Infinity, blinkAt = 2.4
  let voice = 'idle', volume = 0, paused = false, ready = false, looking = 0, gaze = 0, hungry = false
  const since = performance.now()
  function animate(name, id) {
    start = performance.now()
    action = name
    if (name === 'eat') food = id
    if (name === 'eat') prop('food-' + id)
    else if (['brush', 'wash', 'toilet'].includes(name)) prop(name)
  }
  function pivot(x, y, angle, draw) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.translate(-x, -y)
    draw()
    ctx.restore()
  }
  function shadow(x, y, width, height, alpha) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(width, height)
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    grad.addColorStop(0, `rgba(40,17,8,${alpha})`)
    grad.addColorStop(1, 'rgba(28,16,5,0)')
    ctx.fillStyle = grad
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  function head(face, outfit) {
    if (face === 'happy') {
      ctx.save()
      ctx.clip(new Path2D('M0 0 H1100 V577 L864 584 L666 655 Q589 674 461 658 L0 603 Z'))
      ctx.drawImage(images.softron, 0, 0)
      ctx.restore()
    } else ctx.drawImage(images.faces, ...frames[face], 79, -7, 979, 683)
    for (const id of [outfit.glasses, outfit.hat]) {
      const layer = id && prop(id)
      if (layer) ctx.drawImage(layer, 0, -150, 1254, 850)
    }
  }
  function draw(now) {
    const t = (now - since) / 1000, elapsed = (now - start) / 1000
    const still = reducedMotion()
    const a = elapsed < duration[action] ? action : ''
    const p = a ? Math.max(0, elapsed / duration[a]) : 0
    const wave = sin(p * pi), ripple = sin(p * 4 * pi) * wave
    const sleep = state.sleeping, dance = a === 'dance', jump = a === 'jump'
    const pet = a === 'pet', surprised = a === 'punch' || a === 'poke'
    const bounce = sin(t * (sleep ? 1.7 : 2.6))
    const beat = dance ? sin(p * pi * 12) * wave : 0
    const lift = jump ? 220 * 4 * p * (1 - p) : a === 'reward' || a === 'wake' ? 100 * wave ** 2 : 0
    const move = still ? .12 : 1
    const height = (lift + Math.abs(beat) * 55) * move
    const sway = (beat * 63 + ripple * (a === 'punch' ? 42 : 10)) * move
    const bob = (bounce * 6 + (a === 'eat' ? -16 * Math.abs(ripple) : 0)) * move
    const outfit = sleep ? { shirt: 'pajamas' } : state.outfit
    if (t > blinkAt + .135) blinkAt = t + 2.6 + Math.random() * 3
    let face = t > blinkAt ? 'laugh' : 'happy'
    if (voice === 'recording' || voice === 'requesting') face = 'smile'
    if (voice === 'playing') face = volume < .14 ? 'smile' : volume > .48 ? 'happy' : 'gasp'
    if (a === 'eat') face = p < .4 ? 'gasp' : p < .82 ? Math.floor(p * 11) % 2 ? 'asleep' : 'smile' : 'laugh'
    if (pet || dance && beat > .2 || a === 'wash' || a === 'reward' || jump && p < .7) face = 'laugh'
    if (surprised) face = a === 'punch' && p > .6 ? 'asleep' : 'gasp'
    if (a === 'toilet') face = 'smile'
    if (hungry) face = 'gasp'
    if (sleep) face = 'asleep'
    gaze += (looking - gaze) * .08
    let tilt = .024 * sin(t * 1.44) + gaze * .055 + beat * .2
    if (pet) tilt += wave * -.17 + ripple * .09
    if (surprised) tilt += sin(p * 19) * (1 - p) * .25
    if (voice === 'recording' || a === 'wave') tilt -= .12
    if (voice === 'playing') tilt += .07 * sin(t * 8)
    if (sleep) tilt = .145 + .018 * bounce
    const crouch = sleep ? 112 : a === 'toilet' ? 93 * wave : 0
    const feet = 1244
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    ctx.clearRect(0, 0, W, H)
    ctx.translate(X, Y)
    shadow(617, feet - 18, 500, 88, .52 - height / 800)
    for (const side of [-1, 1]) shadow(575 + side * 144, feet - 13, 165, 38, .72 * Math.max(0, 1 - height / 60))
    ctx.translate(sway, -height)
    const swish = sin(t * 2.06) * (sleep ? .012 : .083) + (pet ? .17 * ripple : beat * .08)
    pivot(700, 949, swish * move, () => ctx.drawImage(images.parts, ...pieces.tail, 649, 593 + crouch * .6, 507, 470))
    for (const side of [-1, 1]) {
      ctx.save()
      if (side === 1) { ctx.translate(1150, 0); ctx.scale(-1, 1) }
      const angle = (jump ? .38 * wave : Math.max(0, side * beat) * .5) * move
      pivot(478, 962, angle + crouch * .001, () => ctx.drawImage(images.parts, ...pieces.leg, 297, 889, 271, 363))
      ctx.restore()
    }
    ctx.translate(0, -bob + crouch)
    ctx.drawImage(images.parts, ...pieces.body, 401, 642, 347, 365)
    for (const side of [-1, 1]) {
      ctx.save()
      if (side === 1) { ctx.translate(1150, 0); ctx.scale(-1, 1) }
      let angle = -.235 + .048 * sin(t * 2.6 + side)
      if (jump || a === 'reward' || pet) angle += wave * (pet ? .62 : 1.53)
      if (dance) angle += wave * (1.02 + side * .78 * sin(p * pi * 12))
      if (a === 'wave' && side === -1) angle += wave * 1.65 + ripple * .3
      if (a === 'eat' || a === 'brush') angle -= wave * .53
      if (a === 'wash') angle += .47 * ripple + .45 * wave
      if (sleep) angle = -.2
      pivot(414, 744, angle * (still ? .5 : 1), () => ctx.drawImage(images.parts, ...pieces.arm, 158, 674, 318, 344))
      ctx.restore()
    }
    if (outfit.shirt) ctx.drawImage(images.shirts, ...shirtFrame(outfit.shirt), 334, 616, 482, 361)
    shadow(573, 647, 216, 80, .55)
    ctx.translate(0, -bob * .85 + (sleep ? 43 : 0) + (voice === 'playing' ? -volume * 19 : 0))
    pivot(575, 617, tilt * move, () => head(face, outfit))
    if (a === 'toilet') {
      const screen = prop('toilet')
      if (screen) {
        ctx.globalAlpha = Math.min(1, wave * 5)
        ctx.drawImage(screen, 15, 646 - crouch, 1120, 630)
        ctx.globalAlpha = 1
      }
    }
    if (a === 'eat' || a === 'brush' || a === 'wash') {
      const sprite = prop(a === 'eat' ? 'food-' + food : a)
      const size = a === 'eat' ? 212 * Math.min(1, p * 7, Math.max(0, 1.87 - p * 2.9)) : 222 * Math.min(1, wave * 3)
      const x = a === 'brush' ? 626 + sin(p * 40) * 92 : a === 'wash' ? 584 + 239 * sin(p * 12) : 575
      const y = a === 'brush' ? 554 : a === 'wash' ? 290 + 80 * sin(p * 24) : 545 + 368 * Math.max(0, 1 - p * 2.5)
      if (sprite && size > 0) ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size)
    }
  }
  function loop(now) {
    requestAnimationFrame(loop)
    if (!ready || paused || now - lastDraw < (reducedMotion() && voice === 'idle' ? 84 : 27)) return
    lastDraw = now
    draw(now)
  }
  function resize() {
    const width = Math.min(1600, Math.max(480, Math.ceil(canvas.clientWidth * Math.max(devicePixelRatio, 1.4))))
    canvas.width = width
    canvas.height = Math.round(width * H / W)
    if (ready) draw(performance.now())
  }
  new ResizeObserver(resize).observe(canvas)
  Promise.all(Object.values(images).map(img => img.decode())).then(() => {
    ready = true
    resize()
    canvas.previousElementSibling.hidden = true
    canvas.classList.add('ready')
    requestAnimationFrame(loop)
  }).catch(() => canvas.classList.add('fallback'))

  let gesture, lastTap = -1000
  function point(event) {
    const b = canvas.getBoundingClientRect()
    return { x: (event.clientX - b.left) / b.width * W - X, y: (event.clientY - b.top) / b.height * H - Y }
  }
  canvas.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return
    const { x, y } = point(event)
    if (x < 45 || x > 1200 || y < -60 || y > 1280) return
    gesture = { x, y, last: point(event), distance: 0, time: event.timeStamp }
    canvas.setPointerCapture(event.pointerId)
  }
  canvas.onpointermove = event => {
    if (!event.isPrimary) return
    const pt = point(event)
    looking = Math.max(-1, Math.min(1, (pt.x - 575) / 440))
    if (!gesture) return
    gesture.distance += Math.hypot(pt.x - gesture.last.x, pt.y - gesture.last.y)
    gesture.last = pt
    if (gesture.distance > 320 && !state.sleeping && voice === 'idle') animate('pet')
  }
  canvas.onpointerleave = () => { looking = 0 }
  canvas.onpointercancel = () => { gesture = null }
  canvas.onpointerup = event => {
    if (!gesture || !event.isPrimary) return
    const { x, y, distance, time } = gesture
    gesture = null
    const now = event.timeStamp
    const dx = point(event).x - x, dy = point(event).y - y
    let name = 'poke'
    // A continuous upward stroke works even on devices with a low frame rate.
    if (dy < -270 && -dy > Math.abs(dx) && -dy > distance * .65) name = 'jump'
    else if (distance > 90 || now - time > 450) name = 'pet'
    else if (now - lastTap < 320) name = 'punch'
    else if (y > 1030) name = 'jump'
    else if (x > 910 && y > 650) name = 'dance'
    else if (y < 295) name = 'pet'
    lastTap = name === 'poke' || name === 'pet' && distance <= 90 ? now : -1000
    onAction(name)
  }
  canvas.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onAction('pet') }
  }
  return {
    animate,
    anticipate(value) { hungry = value },
    setVoice(value) { voice = value; action = '' },
    level(value) { volume = value },
    pause(value) { paused = value },
  }
}
