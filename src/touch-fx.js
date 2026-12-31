// Drawn in portrait coordinates after the character. Each gesture replaces the
// previous one, so cancelling a jump also cancels the pending landing puff.
const lifetime = { punch: 560, wave: 1560, jump: 1420, pet: 940 }
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))
const easeOut = t => 1 - (1 - t) ** 2

// A tapered brush stroke with a warm, slightly darker lower edge.
function swoosh(ctx, x, y, angle, length, width) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(length * .5, -width * 1.8, length, -width * .55)
  ctx.quadraticCurveTo(length * .6, width * .25, 0, 0)
  ctx.lineWidth = 3
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#9d461caa'
  ctx.stroke()
  ctx.fillStyle = '#fff4b8'
  ctx.fill()
  ctx.restore()
}

function glint(ctx, x, y, r) {
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  for (const s of [1, -1]) {
    ctx.quadraticCurveTo(x, y, x + r * s * .85, y)
    ctx.quadraticCurveTo(x, y, x, y + r * s)
  }
  ctx.fillStyle = '#fff9d3'
  ctx.fill()
}

// Cartoon stars circle his head. The far half is drawn before the head.
export function orbit(ctx, time, amount, front) {
  for (let i = 0; i < 5; i++) {
    const angle = time * 3.5 + i * Math.PI * .4, z = Math.sin(angle)
    if (z >= 0 !== front) continue
    const size = 39 * (1 + .24 * z) * amount
    if (size < 2) continue
    ctx.save()
    ctx.translate(579 + 318 * Math.cos(angle), 66 + 76 * z)
    ctx.rotate(time * 2 + i)
    ctx.beginPath()
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? size * .48 : size, a = k * Math.PI / 5 - Math.PI / 2
      ctx.lineTo(r * Math.cos(a), r * Math.sin(a))
    }
    ctx.closePath()
    const gold = ctx.createLinearGradient(0, -size, 0, size)
    gold.addColorStop(0, '#fff9a8')
    gold.addColorStop(.5, '#ffd42e')
    gold.addColorStop(1, '#ff9a17')
    ctx.lineJoin = 'round'
    ctx.lineWidth = size * .3
    ctx.strokeStyle = '#8f4a12'
    ctx.stroke()
    ctx.fillStyle = gold
    ctx.fill()
    ctx.restore()
  }
}

function heart(ctx, x, y, size, angle, gold) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.scale(size, size)
  ctx.beginPath()
  ctx.moveTo(0, .94)
  ctx.bezierCurveTo(2.04, -.35, .55, -1.44, 0, -.6)
  ctx.bezierCurveTo(-.55, -1.44, -2.04, -.35, 0, .94)
  const paint = ctx.createLinearGradient(0, -.8, 0, .8)
  paint.addColorStop(0, gold ? '#fff58d' : '#ffb4c9')
  paint.addColorStop(.5, gold ? '#ffce20' : '#ff6292')
  paint.addColorStop(1, gold ? '#ff9221' : '#e62463')
  ctx.fillStyle = paint
  ctx.lineWidth = .1
  ctx.strokeStyle = '#fff2cc'
  ctx.stroke()
  ctx.fill()
  ctx.beginPath()
  ctx.ellipse(-.6, -.55, .18, .105, -.6, 0, Math.PI * 2)
  ctx.fillStyle = '#fffde1'
  ctx.fill()
  ctx.restore()
}

function puff(ctx, x, side, t, size) {
  if (t <= 0 || t >= 1) return
  ctx.save()
  const expansion = easeOut(t)
  ctx.translate(x + side * (22 + 83 * expansion * size), 1235 - 38 * expansion * size)
  ctx.scale(side * size, size)
  ctx.globalAlpha *= .76 * Math.min(1, 8 * t) * (1 - t ** 1.45)
  const r = 12 + 23 * expansion
  ctx.beginPath()
  ctx.moveTo(-1.8 * r, .34 * r)
  ctx.bezierCurveTo(-1.5 * r, -.6 * r, -r, -.4 * r, -.8 * r, -.4 * r)
  ctx.bezierCurveTo(-.6 * r, -1.5 * r, .8 * r, -1.5 * r, .9 * r, -.6 * r)
  ctx.bezierCurveTo(1.8 * r, -.7 * r, 1.8 * r, .4 * r, 1.1 * r, .48 * r)
  ctx.closePath()
  ctx.fillStyle = '#fff2d6'
  ctx.fill()
  ctx.beginPath()
  ctx.arc(r * 1.9, -r * (1 + t), r * .26, 0, 2 * Math.PI)
  ctx.fill()
  ctx.restore()
}

function punch(ctx, hit, elapsed) {
  const { part, side, variation } = hit
  let { x, y } = hit
  let angle = -.54 + .35 * (variation - .5)
  if (part === 'head') {
    if (y < 215) angle -= .6
    else x = side < 0 ? Math.min(x, 265) : Math.max(x, 885)
  }
  if (part === 'hand') angle -= .25
  if (part === 'tail') angle -= .55
  if (part === 'foot') {
    angle -= .12
    puff(ctx, 575 + side * 205, side, elapsed / lifetime.punch, .77)
  }
  ctx.save()
  ctx.translate(clamp(x, 165, 1089), clamp(y, 165, 1194))
  ctx.scale(side, 1)
  for (let i = 0; i < 3; i++) {
    const t = (elapsed - i * 24) / 335
    if (t <= 0 || t >= 1) continue
    ctx.save()
    ctx.rotate(angle + .54 * (i - 1))
    const pulse = Math.sin(Math.PI * t)
    const distance = 14 + 70 * easeOut(t)
    ctx.globalAlpha *= Math.min(1, 5 * pulse) * (1 - t * t)
    swoosh(ctx, distance, 0, .08, (i === 1 ? 65 : 45) * pulse, 10 * pulse)
    if (i === 1) glint(ctx, distance + 66, -30, 22 * pulse)
    ctx.restore()
  }
  ctx.restore()
}

function pet(ctx, hit, elapsed) {
  const { side, variation } = hit
  // Leave the eyes and muzzle clear even for a stroke across the face.
  let x = hit.x
  if (hit.y > 200 && hit.y < 860) x = side < 0 ? Math.min(260, x) : Math.max(890, x)
  x = clamp(x, 155, 1090)
  const y = clamp(hit.y, 190, 1190)
  for (let i = 0; i < 2; i++) {
    const t = (elapsed - i * 140) / 800
    if (t <= 0 || t >= 1) continue
    const pulse = Math.min(1, t * 5, (1 - t) * 2.5)
    const drift = Math.sin(Math.PI * 1.45 * t + variation) * 20
    const cx = x + side * (drift + 64 * i + 33 * t)
    const cy = y - easeOut(t) * (132 - i * 26)
    ctx.save()
    ctx.globalAlpha *= pulse
    heart(ctx, cx, cy, (i ? 25 : 38) * Math.sqrt(pulse), side * (.18 + .23 * t), i === 1)
    if (!i) glint(ctx, cx - 42 * side, cy - 39, 17 * pulse)
    ctx.restore()
  }
}

function wave(ctx, side, elapsed) {
  // Three swishes at the outer edge of the waving hand.
  const phase = (elapsed - 350) / 405
  if (phase <= 0) return
  const pulse = Math.sin((phase % 1) * Math.PI)
  const arc = Math.sin(Math.PI * phase)
  ctx.translate(575 + side * 469, 633 - 37 * arc)
  ctx.scale(side, 1)
  ctx.globalAlpha *= pulse
  swoosh(ctx, 8, 0, -1.37, 96 * pulse, 13)
  swoosh(ctx, 44, -9, -1.23, 57 * pulse, 9)
}

export function createTouchFX() {
  let active
  function clear() { active = null }
  function trigger(action, contact, now) {
    if (!Object.hasOwn(lifetime, action)) return clear()
    const side = contact?.side === 1 ? 1 : -1
    active = {
      action, start: now, side,
      x: contact?.x ?? 575 + side * 310,
      y: contact?.y ?? 229,
      part: contact?.part ?? 'head',
      variation: contact?.variation ?? .5,
    }
  }
  function draw(ctx, now) {
    if (!active || now < active.start) return
    const { action, side, start } = active
    const elapsed = now - start
    if (elapsed >= lifetime[action]) return clear()
    ctx.save()
    if (action === 'punch') punch(ctx, active, elapsed)
    if (action === 'pet') pet(ctx, active, elapsed)
    if (action === 'wave') wave(ctx, side, elapsed)
    if (action === 'jump') {
      const t = (elapsed - 930) / 490
      for (const direction of [-1, 1]) puff(ctx, 575 + direction * 241, direction, t, 1)
    }
    ctx.restore()
  }
  return { trigger, draw, clear }
}
