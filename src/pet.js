import { accessory } from './accessories.js'
import { createScrub, nearBrushZone, nearWashZone } from './groom.js'
import { nearMouth } from './meal.js'
import { drowsiness } from './rest.js'
import { fruit } from './fruit.js'
import { icon } from './icons.js'
import { screenArt } from './privacy.js'
import { createAnatomy, maskFor } from './anatomy.js'
import { bindGestures } from './gestures.js'
import { createMotion } from './motion.js'
import { drawPortrait, grime } from './portrait.js'
import { furs, furSheet, furSheets } from './skins.js'
import { createSoftness } from './softness.js'
import { createTouchFX, orbit } from './touch-fx.js'
import { createWarp } from './warp.js'

// The rig uses the original 1254px model's joint coordinates. Leave headroom for jumps.
const W = 1600, H = 1720, X = 225, Y = 350
const pieces = {
  arm: [75, 65, 492, 512], tail: [660, 40, 528, 550],
  leg: [105, 657, 401, 538], body: [680, 676, 495, 523],
}
// Two sheets with the same layout. The second one is fetched when it is needed.
const tops = {
  shirts: ['sun', 'mint', 'berry', 'sky', 'stripe', 'pajamas'],
  shirts2: ['batik', 'merahputih', 'astro', 'hero', 'dino', 'rain'],
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const source = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
function load(url, priority = 'auto') {
  const image = new Image()
  image.fetchPriority = priority
  image.src = url
  return image
}

export const shirtSheet = id => tops.shirts2.includes(id) ? 'shirts2' : 'shirts'
export const shirtFrame = id => {
  const i = Math.max(0, tops[shirtSheet(id)].indexOf(id))
  return [168 + (i % 2) * 655, 5 + Math.floor(i / 2) * 362, 456, 341]
}
export function itemArt(id) {
  if (furs.includes(id)) {
    // Match the box to the cell, or the next face peeks in from the side.
    return `<svg viewBox="0 0 693 516" style="width:auto;aspect-ratio:693/516" aria-hidden="true"><image href="${furSheet('faces', id)}" x="-41" y="-530" width="1494" height="1052"/></svg>`
  }
  if (tops.shirts.includes(id) || tops.shirts2.includes(id)) {
    const [x, y, w, h] = shirtFrame(id)
    return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><image href="./${shirtSheet(id)}.webp" x="-${x}" y="-${y}" width="1448" height="1086"/></svg>`
  }
  const viewBox = ['round', 'star', 'sunny'].includes(id) ? '190 200 780 400' : '130 -160 890 520'
  return `<svg viewBox="${viewBox}" aria-hidden="true"><image href="${source(accessory(id))}" x="0" y="-150" width="1254" height="850"/></svg>`
}

export function createPet(canvas, state, { onAction, reducedMotion, onMealCue, onGroomCue, onRestCue, onIdleCue }) {
  const ctx = canvas.getContext('2d')
  // Only the current and the previous fur stay decoded, about 30 MB each.
  const coats = new Map()
  let images = null, wearing = ''
  function coat(kind) {
    if (coats.has(kind)) return coats.get(kind)
    const later = ['reactions', 'visemes']
    const set = { ready: false }
    set.images = Object.fromEntries(furSheets.map(name => [name, load(furSheet(name, kind), later.includes(name) ? 'low' : 'auto')]))
    coats.set(kind, set)
    set.loading = Promise.all(['softron', 'faces', 'parts'].map(name =>
      // Cache silhouettes once so the first tap never pays for pixel readback.
      set.images[name].decode().then(() => maskFor(set.images[name])))).then(() => { set.ready = true })
    // Secondary expressions may arrive after the first playable frame.
    for (const name of later) {
      const image = set.images[name]
      image.addEventListener('load', () => maskFor(image), { once: true })
    }
    set.loading.catch(() => { set.failed = performance.now() })
    return set
  }
  function dress(kind) {
    if (kind === wearing) return
    const next = coat(kind)
    if (!next.ready) {
      // Offline, or a broken download: stay dressed and try again later.
      if (next.failed && performance.now() - next.failed > 9000) coats.delete(kind)
      return
    }
    for (const old of [...coats.keys()]) if (old !== wearing && old !== kind) coats.delete(old)
    images = next.images
    wearing = canvas.dataset.fur = kind
  }
  const cloths = {}
  let shirt = ''
  const cloth = id => cloths[shirtSheet(id)] ??= load(`./${shirtSheet(id)}.webp`)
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
  const motion = createMotion()
  const soft = createSoftness()
  const fx = createTouchFX()
  // Bending needs WebGL. Without it, or on a slow device, the flat rig still plays.
  let warp = createWarp(), rebuilds = 5, quality = 1, cost = 7, dirt = 0, light = null
  const { begin, mark, hit } = createAnatomy(ctx)
  let paused = false, ready = false, lastDraw = -Infinity, lastPose = 0, contact, food, headFrame
  let lastCue, lastGroomCue, lastRestCue, lastIdleCue = null, scrub = null, voice = 'idle'

  function animate(name, detail) {
    const now = performance.now()
    scrub = null
    motion.groom(null)
    contact = detail?.part ? detail : null
    if (contact) {
      canvas.dataset.part = contact.part
      canvas.dataset.side = contact.side
    }
    motion.animate(name, detail, now)
    lastCue = null
    lastGroomCue = null
    lastRestCue = null
    if (name === 'eat') {
      food = 'food-' + detail.id
      prop(food)
    }
    if (['brush', 'wash', 'toilet'].includes(name)) prop(name)
    if (!reducedMotion()) {
      fx.trigger(name, contact, now)
      if (name === 'punch') knock(contact, (575 - contact.x) * .11, 9)
      else if (name === 'poke') knock(contact, 0, 7)
    }
    if (ready) draw(now)
  }
  function toHead({ x, y }) {
    const pixel = new DOMPoint((x + X) * canvas.width / W, (y + Y) * canvas.height / H)
    return pixel.matrixTransform(headFrame.inverse())
  }
  // Skin and fur ripple away from an impact.
  function knock(at, dx, dy) {
    if (!at || !headFrame) return
    const force = Math.min(1, 34 / Math.max(1, Math.hypot(dx, dy)))
    if (at.part === 'head') {
      const { x, y } = toHead(at)
      soft.touch.knock(x, y, dx * force, dy * force)
    } else if (at.part === 'belly') soft.belly.push(0, 1.9)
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

  function mirror(side) {
    if (side === 1) { ctx.translate(1150, 0); ctx.scale(-1, 1) }
  }
  function layer(part, side, image, source, dest, clip) {
    ctx.drawImage(image, ...source, ...dest)
    mark(part, side, image, source, dest, clip)
  }

  // The rounded palm can swing after the forearm. Overlap at the wrist
  // keeps the joint continuous during a wave without stretching the artwork.
  const upper = new Path2D('M0 0 H600 V1200 L0 600 Z')
  const palm = new Path2D('M0 568 L600 1168 V1300 H0 Z')
  // The three fingertips share a knuckle axis. Their projected length shortens
  // as they curl toward the viewer. Draw the palm and thumb over the seam.
  const fingers = new Path2D('M0 750 L600 1260 V1300 H0 Z')
  const pad = new Path2D('M0 568 L600 1168 V1275 L0 765 Z')
  // Keep the upper arm behind the sleeve. A round cap covers the elbow as
  // the forearm swings forward in front of the shirt to cradle a snack.
  const shoulder = new Path2D('M0 0 H600 V1092 L0 492 Z')
  const forearm = new Path2D('M0 490 L600 1090 V1300 H0 Z')
  // The cap is centred on the arm's own axis, so the elbow stays round.
  const elbow = [343.5, 833.5], cap = 52.5
  forearm.moveTo(elbow[0] + cap, elbow[1])
  forearm.arc(...elbow, cap, 0, Math.PI * 2)
  function arm(side, angle, wrist, curl, fold, front = false) {
    ctx.save()
    mirror(side)
    pivot(414, 744, angle, () => {
      const dest = [158, 674, 318, 344]
      if (fold > .01) {
        if (!front) {
          ctx.clip(shoulder)
          return layer('hand', side, images.parts, pieces.arm, dest, (x, y) => y - x <= 492)
        }
        ctx.translate(...elbow)
        ctx.rotate(-2.68 * fold)
        ctx.translate(-elbow[0], -elbow[1])
        ctx.clip(forearm)
      }
      ctx.save()
      ctx.clip(upper)
      layer('hand', side, images.parts, pieces.arm, dest, (x, y) =>
        y - x <= 600 && (!front || y - x >= 490 || Math.hypot(x - elbow[0], y - elbow[1]) <= cap))
      ctx.restore()
      pivot(286, 868, wrist, () => {
        if (curl < .16) {
          ctx.clip(palm)
          return layer('hand', side, images.parts, pieces.arm, dest, (x, y) => y - x >= 568)
        }
        ctx.save()
        ctx.translate(228, 947)
        ctx.rotate(.705)
        ctx.scale(1, Math.cos(curl))
        ctx.rotate(-.705)
        ctx.translate(-228, -947)
        ctx.clip(fingers)
        layer('hand', side, images.parts, pieces.arm, dest, (x, y) => y - .85 * x >= 750)
        ctx.restore()
        ctx.clip(pad)
        layer('hand', side, images.parts, pieces.arm, dest, (x, y) => y - x >= 568 && y - .85 * x <= 765)
      })
    })
    ctx.restore()
  }
  function leg(side, angle, lift, pose) {
    ctx.save()
    mirror(side)
    // Transfer weight into the supporting leg while its toes stay planted.
    const free = Math.min(1, (pose.height + lift) / 24)
    const lean = -side * pose.chestX / 390
    // Roll the pivot off the toes into the hip instead of switching hinges in one frame.
    const angleAtToe = lean + angle * .24
    ctx.translate(-side * pose.chestX * .68 * free, -lift)
    pivot(430 + 48 * free, 1214 - 252 * free, angleAtToe + (angle - angleAtToe) * free, () =>
      layer('foot', side, images.parts, pieces.leg, [297, 889, 271, 363]))
    ctx.restore()
  }
  // The ribs widen on every breath, and the belly wobbles after a landing.
  function breathing(pose, draw) {
    const jelly = clamp(soft.belly.y, -.1, .1)
    ctx.save()
    ctx.translate(575, 936)
    ctx.scale(1 + .012 * pose.swell + .8 * jelly, 1 + .008 * pose.swell - jelly)
    ctx.translate(-575, -936)
    draw()
    ctx.restore()
  }
  function portrait(pose, outfit) {
    const scale = canvas.width / W * quality
    if (!warp?.alive || reducedMotion()) return drawPortrait(ctx, images, pose, outfit, contact, prop, mark)
    const { ears, hair, touch } = soft
    warp.head(ctx, scale, { yaw: pose.yaw, pitch: pose.pitch, puff: pose.puff, ears, hair, hat: !!outfit.hat }, [touch],
      paint => drawPortrait(paint, images, pose, outfit, contact, prop, mark))
  }
  function chest(pose, outfit, live) {
    ctx.save()
    ctx.translate(pose.chestX, pose.chestY)
    pivot(575, 928, pose.chestTilt, () => {
      breathing(pose, () => layer('belly', 0, images.parts, pieces.body, [401, 642, 347, 365]))
      arm(-1, pose.leftArm, pose.leftWrist, pose.leftCurl, pose.fold)
      arm(1, pose.rightArm, pose.rightWrist, pose.rightCurl, pose.fold)
      if (shirt) breathing(pose, () => {
        layer('belly', 0, cloth(shirt), shirtFrame(shirt), [334, 616, 482, 361])
        grime(ctx, pose.grime, true)
      })
      if (pose.fold > .01) {
        arm(-1, pose.leftArm, pose.leftWrist, pose.leftCurl, pose.fold, true)
        arm(1, pose.rightArm, pose.rightWrist, pose.rightCurl, pose.fold, true)
      }
      shadow(573 + pose.headX * .4, 647 + pose.headY * .48, 216, 80, .55)
      ctx.translate(pose.headX, pose.headY)
      pivot(575, 617, pose.headTilt, () => {
        headFrame = ctx.getTransform()
        if (pose.daze) orbit(ctx, pose.age, pose.daze, false)
        portrait(pose, outfit)
        if (pose.daze) orbit(ctx, pose.age, pose.daze, true)
        // Food and brushes keep touching the mouth while the face turns.
        ctx.translate(pose.yaw * 42, pose.pitch * 31)
        if (pose.meal?.snack) serve(pose.meal.snack)
        if (pose.groom?.mode === 'brush') {
          drawFoam(pose.groom.bubbles, 'brush')
          if (pose.groom.tool) drawTool('brush', pose.groom.tool)
          drawGlints(pose.groom.glints)
        } else if (live?.mode === 'brush') {
          drawFoam(live.bubbles, 'brush')
        }
      })
    })
    ctx.restore()
  }

  function serve({ x, y, size, angle, notch }) {
    const sprite = prop(food)
    if (!sprite || size < 1) return
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(size / 100, size / 100)
    if (notch > 0) {
      // Bite marks stay with the snack when it moves away from the lips.
      ctx.beginPath()
      ctx.rect(-50, -50, 100, 100)
      ctx.moveTo(-30, -50)
      ctx.bezierCurveTo(-31, -50 + 29 * notch, -16, -50 + 36 * notch, -9, -50 + 32 * notch)
      ctx.quadraticCurveTo(3, -50 + 49 * notch, 14, -50 + 29 * notch)
      ctx.quadraticCurveTo(35, -50 + 30 * notch, 34, -50)
      ctx.closePath()
      ctx.clip('evenodd')
    }
    ctx.drawImage(sprite, -50, -50, 100, 100)
    ctx.restore()
  }
  function drawFoam(bubbles, mode) {
    if (!bubbles?.length) return
    const mint = mode === 'brush'
    ctx.save()
    for (const b of bubbles) {
      if (b.alpha <= .01 || b.r < 2) continue
      ctx.save()
      ctx.globalAlpha = b.alpha
      const grad = ctx.createRadialGradient(b.x - b.r * .28, b.y - b.r * .28, b.r * .1, b.x, b.y, b.r)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(.58, mint ? (b.tint ? '#e3fff9' : '#f2fffd') : (b.tint ? '#e7f8ff' : '#fff5fa'))
      grad.addColorStop(1, mint ? '#9bf0dfcc' : '#8fdfffcc')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
      ctx.fill()
      ctx.lineWidth = Math.max(1.6, b.r * .09)
      ctx.strokeStyle = mint ? '#ffffffdd' : '#ffffffec'
      ctx.stroke()
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.ellipse(b.x - b.r * .3, b.y - b.r * .32, b.r * .26, b.r * .16, -.55, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.restore()
  }
  function drawGlints(glints) {
    if (!glints?.length) return
    ctx.save()
    for (const g of glints) {
      if (g.size < 2) continue
      ctx.save()
      ctx.globalAlpha = g.alpha
      ctx.translate(g.x, g.y)
      const r = g.size
      ctx.beginPath()
      ctx.moveTo(0, -r)
      for (const s of [1, -1]) {
        ctx.quadraticCurveTo(0, 0, r * s * .85, 0)
        ctx.quadraticCurveTo(0, 0, 0, r * s)
      }
      ctx.fillStyle = '#fffef0'
      ctx.shadowColor = '#6beeff'
      ctx.shadowBlur = 10
      ctx.fill()
      ctx.restore()
    }
    ctx.restore()
  }
  function drawTool(mode, { x, y, size, angle = 0 }) {
    const sprite = prop(mode)
    if (!sprite || size < 2) return
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.drawImage(sprite, -size / 2, -size / 2, size, size)
    ctx.restore()
  }
  function flies(t, amount) {
    ctx.save()
    ctx.globalAlpha = amount
    for (let i = 0; i < 3; i++) {
      const a = t * (1.5 + i * .37) + i * 2.1
      ctx.save()
      ctx.translate(575 + (350 + 42 * i) * Math.cos(a), 230 + 105 * i + 82 * Math.sin(a * 1.7) + 9 * Math.sin(t * 23 + i))
      ctx.fillStyle = '#e9f6ffb8'
      for (const s of [-1, 1]) {
        ctx.beginPath()
        ctx.ellipse(s * 8, -8, 10, 5 + 3 * Math.sin(t * 90 + i), s * -.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = '#33291f'
      ctx.beginPath()
      ctx.ellipse(0, 0, 9, 6.5, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.restore()
  }
  // The room's light falls on the sprites only. The background stays untouched.
  function ambience() {
    const { width, height } = canvas
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-atop'
    const glow = ctx.createLinearGradient(width * .24, height * .16, width * .78, height * .9)
    glow.addColorStop(0, light.key)
    glow.addColorStop(1, light.fill)
    ctx.globalAlpha = Math.min(.24, light.amount * .55)
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, width, height)
    ctx.restore()
  }
  function draw(now) {
    const still = reducedMotion()
    const live = scrub ? scrub.sample(now, still) : null
    const pose = motion.sample(now, state, still)
    const started = performance.now(), dt = clamp((now - lastPose) / 1000, 0, .3)
    lastPose = now
    if (still) soft.reset()
    else soft.step(pose, dt)
    if (still) pose.swell = 0
    dirt += (clamp((38 - state.hygiene) / 30) - dirt) * (1 - Math.exp(-dt / .7))
    pose.grime = dirt
    if (pose.meal?.cue && pose.meal.cue !== lastCue) {
      lastCue = pose.meal.cue
      onMealCue?.(pose.meal.sound)
    }
    if (pose.groom?.cue && pose.groom.cue !== lastGroomCue) {
      lastGroomCue = pose.groom.cue
      onGroomCue?.(pose.groom.sound)
    }
    if (pose.restCue && pose.restCue !== lastRestCue) {
      lastRestCue = pose.restCue
      onRestCue?.(pose.restSound)
    }
    if (pose.cue !== lastIdleCue) {
      lastIdleCue = pose.cue
      if (pose.cue) onIdleCue?.(pose.cue)
    }
    const { fur = 'brown' } = state.outfit
    const outfit = state.sleeping ? { fur, shirt: 'pajamas' } : state.outfit
    dress(fur)
    if (!outfit.shirt) shirt = ''
    else if (cloth(outfit.shirt).naturalWidth) shirt = outfit.shirt
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    ctx.clearRect(0, 0, W, H)
    ctx.translate(X, Y)
    begin()
    shadow(617, 1226, 500, 88, .52 - pose.height / 800)
    for (const side of [-1, 1]) {
      const lift = pose.height + (side === -1 ? pose.leftLift : pose.rightLift)
      shadow(575 + side * 144 + pose.shift, 1231, 165, 38, .72 * Math.max(0, 1 - lift / 65))
    }
    ctx.save()
    ctx.translate(pose.shift, -pose.height)
    pivot(700, 949, pose.tail, () => {
      const dest = [649, 593, 507, 470]
      ctx.translate(pose.chestX * .6, pose.chestY * .6)
      if (warp?.alive && !still) {
        // A slow wave runs to the tip, and the curl lags behind each swing.
        warp.tail(ctx, canvas.width / W * quality, images.parts, pieces.tail, dest,
          clamp(soft.tail.x * 1.3, -.15, .15), state.sleeping ? 4 : 9, now * .001)
      } else ctx.drawImage(images.parts, ...pieces.tail, ...dest)
      mark('tail', 1, images.parts, pieces.tail, dest)
    })
    leg(-1, pose.leftLeg, pose.leftLift, pose)
    leg(1, pose.rightLeg, pose.rightLift, pose)
    chest(pose, outfit, live)
    if (pose.groom?.mode === 'wash') {
      drawFoam(pose.groom.bubbles, 'wash')
      if (pose.groom.tool) drawTool('wash', pose.groom.tool)
      drawGlints(pose.groom.glints)
    } else if (live?.mode === 'wash') {
      drawFoam(live.bubbles, 'wash')
    }
    if (pose.action === 'toilet') {
      const screen = prop('toilet')
      if (screen) {
        ctx.globalAlpha = Math.min(1, Math.sin(pose.p * Math.PI) * 5)
        ctx.drawImage(screen, 15, 646, 1120, 630)
      }
    }
    ctx.restore()
    if (!still) {
      if (dirt > .6 && !state.sleeping) flies(now * .001, clamp((dirt - .6) * 3.5))
      fx.draw(ctx, now)
    }
    if (light?.amount > .06 && !state.sleeping) ambience()
    // Trade sharpness first, then the bending itself, for a steady frame rate.
    cost += (performance.now() - started - cost) * .03
    if (cost > 21 && warp) {
      cost = 7
      if (quality > .6) quality = .55
      else warp = null
    }
    const action = pose.action === 'sleep' ? 'rest' : pose.action || 'idle'
    if (canvas.dataset.action !== action) canvas.dataset.action = action
    if (canvas.dataset.face !== pose.face) canvas.dataset.face = pose.face
    const groomMode = live ? live.mode : ''
    const groomPct = live ? String(Math.round(live.progress * 100)) : ''
    const sleepy = state.sleeping ? 'asleep' : drowsiness(state.energy) > 0 ? 'drowsy' : ''
    if (canvas.dataset.groom !== groomMode) canvas.dataset.groom = groomMode
    if (canvas.dataset.groomProgress !== groomPct) canvas.dataset.groomProgress = groomPct
    if (canvas.dataset.sleepy !== sleepy) canvas.dataset.sleepy = sleepy
    const pastime = pose.pastime || ''
    if (canvas.dataset.pastime !== pastime) canvas.dataset.pastime = pastime
  }
  function loop(now) {
    requestAnimationFrame(loop)
    const idle = voice === 'idle' && !scrub && !soft.touch.active && canvas.dataset.action === 'idle'
    const delay = idle ? (reducedMotion() ? 65 : 30) : 15
    if (!ready || paused || document.hidden || now - lastDraw < delay) return
    lastDraw = now
    // Phones may drop graphics memory in the background. Build the grid again on return.
    if (warp && !warp.alive) warp = rebuilds-- > 0 ? createWarp() : null
    draw(now)
  }
  function resize() {
    const width = Math.min(1600, Math.max(480, Math.ceil(canvas.clientWidth * Math.max(devicePixelRatio, 1.4))))
    const height = Math.round(width * H / W)
    if (canvas.width === width && canvas.height === height) return
    canvas.width = width
    canvas.height = height
    if (ready) draw(performance.now())
  }
  new ResizeObserver(resize).observe(canvas)
  const first = state.outfit.fur || 'brown', firstShirt = state.sleeping ? 'pajamas' : state.outfit.shirt
  Promise.all([
    // A fur that cannot be fetched must not keep Softron away.
    coat(first).loading.catch(() => coat('brown').loading),
    firstShirt && cloth(firstShirt).decode().then(() => maskFor(cloth(firstShirt))),
  ]).then(() => {
    dress(coat(first).ready ? first : 'brown')
    shirt = firstShirt || ''
    cloth('pajamas')
    ready = true
    resize()
    canvas.parentElement.firstElementChild.hidden = true
    canvas.classList.add('ready')
    requestAnimationFrame(loop)
  }).catch(() => canvas.classList.add('fallback'))

  function point(event, b = canvas.getBoundingClientRect()) {
    return { x: (event.clientX - b.left) / b.width * W - X, y: (event.clientY - b.top) / b.height * H - Y }
  }
  const gestures = bindGestures(canvas, {
    point, hit, sleeping: () => state.sleeping,
    onAction(name, target) { onAction(name, { ...target, variation: Math.random() }) },
    onLook(pos) { motion.look(pos, performance.now()) },
    onStroke(pos) { if (voice === 'idle') motion.stroke(pos) },
    onPress(target) {
      if (!headFrame || reducedMotion()) return
      if (target.part === 'belly') return soft.belly.push(0, .7)
      if (target.part !== 'head') return
      const { x, y } = toHead(target)
      soft.touch.grab(x, y)
    },
    onDrag(pos) {
      if (!soft.touch.held) return
      const { x, y } = toHead(pos)
      soft.touch.drag(x, y)
    },
    onRelease: soft.touch.release,
  })
  let trackingFood = false
  const over = (x, y) => point({ clientX: x, clientY: y })
  return {
    animate,
    cancelGesture: gestures.cancel,
    // Toys live in the page, so these take and return client pixels.
    hitAt: (x, y) => ready ? hit(over(x, y)) : null,
    box() {
      const b = canvas.getBoundingClientRect(), unit = b.width / W
      const at = (x, y) => ({ x: b.left + (x + X) * unit, y: b.top + (y + Y) * b.height / H })
      return {
        head: { ...at(579, 330), r: 290 * unit }, belly: { ...at(575, 800), r: 165 * unit },
        feet: { left: at(410, 1190), right: at(740, 1190) }, floorY: at(0, 1236).y, unit,
      }
    },
    lookAt(x, y) { motion.look(over(x, y), performance.now()) },
    react(kind, { side = -1, power = .7 } = {}) {
      if (!ready || voice !== 'idle' || scrub || state.sleeping) return
      contact = null
      motion.animate(kind, { side, power }, performance.now())
    },
    nudge(x, y, dx, dy) {
      const pos = over(x, y), region = hit(pos)
      const scale = W / canvas.getBoundingClientRect().width
      if (region && !reducedMotion()) knock({ ...region, ...pos }, dx * scale, dy * scale)
    },
    stance: motion.stance,
    light(value) { light = value },
    preview(kind) { coat(kind) },
    prepareFood(id) { prop('food-' + id) },
    prepareGroom(mode) { prop(mode) },
    scrubMove(mode, event) {
      if (!headFrame) return null
      const now = performance.now()
      if (!scrub || scrub.mode !== mode) {
        motion.animate('', null, now)
        fx.clear()
        scrub = createScrub(mode)
      }
      const box = canvas.getBoundingClientRect()
      const pos = point(event, box)
      let targetPos = pos, onTarget = false
      if (mode === 'brush') {
        const pixel = new DOMPoint((event.clientX - box.left) * canvas.width / box.width,
          (event.clientY - box.top) * canvas.height / box.height)
        const { x, y } = pixel.matrixTransform(headFrame.inverse())
        targetPos = { x, y }
        onTarget = nearBrushZone(x, y)
      } else {
        onTarget = nearWashZone(pos, hit(pos)?.part)
      }
      const result = scrub.move(targetPos, onTarget, now)
      motion.groom({
        mode, onTarget, progress: result.progress,
        jaw: mode === 'brush' ? (onTarget ? .84 : .42) : 0,
        look: pos,
      })
      if (ready) draw(now)
      return result
    },
    scrubEnd() {
      if (!scrub) return null
      const payload = scrub.release(performance.now())
      scrub = null
      motion.groom(null)
      if (ready) draw(performance.now())
      return { commit: payload.commit, from: payload.from, foam: payload.foam, startProgress: payload.progress }
    },
    cancelGroom() {
      if (!scrub) return
      scrub = null
      motion.groom(null)
      if (ready) draw(performance.now())
    },
    anticipate(event, size) {
      if (!event) {
        trackingFood = false
        return motion.food(null)
      }
      if (!headFrame) return null
      if (!trackingFood) {
        // A new offering interrupts any previous food still on screen.
        motion.animate('', null, performance.now())
        fx.clear()
        trackingFood = true
      }
      const box = canvas.getBoundingClientRect()
      const pos = point(event, box)
      const pixel = new DOMPoint((event.clientX - box.left) * canvas.width / box.width,
        (event.clientY - box.top) * canvas.height / box.height)
      const { x, y } = pixel.matrixTransform(headFrame.inverse())
      const near = nearMouth(x, y)
      motion.food({ ...pos, near })
      return near ? { x, y, size: size * W / box.width } : null
    },
    setVoice(value) {
      voice = value
      if (value !== 'idle') {
        scrub = null
        motion.groom(null)
        gestures.cancel()
        fx.clear()
      }
      motion.voice(value, performance.now())
    },
    level: motion.level,
    pause(value) {
      paused = value
      if (value) {
        scrub = null
        motion.groom(null)
        gestures.cancel()
      }
    },
  }
}
