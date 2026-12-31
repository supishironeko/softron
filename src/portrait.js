// Registration points are the nose and both ear roots. All expressions share
// the same neck joint and accessories, including when glancing to the right.
const cells = [
  [41, 0, 699, 517], [755, 0, 697, 517], [41, 530, 699, 515], [755, 530, 697, 515],
]
const atlas = {
  asleep: ['faces', 0], laugh: ['faces', 1], smile: ['faces', 2], gasp: ['faces', 3],
  wince: ['reactions', 0], worry: ['reactions', 1], squint: ['reactions', 2], pout: ['reactions', 3],
  down: ['visemes', 2],
  left: ['visemes', 3], right: ['visemes', 3],
}
const fallback = { wince:'asleep', worry:'gasp', squint:'smile', pout:'smile',
  down:'gasp', left:'smile', right:'smile' }
const headFrame = [76, -5, 986, 683]
const headCrop = [0, 0, 1254, 1254]
const outline = new Path2D('M0 0 H1090 V572 L863 584 L672 651 Q576 679 447 652 L0 598 Z')
const socket = new Path2D('M366 439 C358 390 378 342 417 326 C480 301 531 348 530 405 Q530 443 499 451 Q417 471 366 439 Z')

const handSocket = new Path2D('M358 426 C341 370 388 311 439 321 C490 319 530 360 530 404 Q530 462 458 460 Q373 462 358 426 Z')
const footSocket = new Path2D('M369 434 C348 379 391 330 443 332 C492 330 536 370 533 411 Q532 468 451 465 Q384 464 369 434 Z')

// Match the inner corners of the eyes across different expressions.
const features = {
  happy: { x: 0, y: 0, height: 1, browY: 250 },
  smile: { x: 4, y: 4, height: .91, browY: 264 },
  gasp: { x: 3, y: 0, height: 1, browY: 240 },
}
function drawCell(ctx, images, sheet, index, dy = 0) {
  const [x, y, w, h] = headFrame
  ctx.drawImage(images[sheet], ...cells[index], x, y + dy, w, h)
}

function expression(ctx, images, pose, face) {
  const { x, y, height, browY } = features[face]
  ctx.save()
  ctx.translate(x, 450 + y)
  ctx.scale(1, height)
  ctx.translate(0, -450)
  // Close the eyes independently so blinking never changes the jaw or hair.
  if (pose.blink > .2) {
    const half = pose.blink < .75 && images.visemes.naturalWidth
    ctx.save()
    ctx.beginPath()
    for (const cx of [448, 710]) {
      ctx.moveTo(cx + 110, 383)
      ctx.ellipse(cx, 383, 110, 92, 0, 0, 2 * Math.PI)
    }
    ctx.clip()
    drawCell(ctx, images, half ? 'visemes' : 'faces', 0, 5)
    ctx.restore()
  } else {
    eyes(ctx, images.softron, pose.eyeX, pose.eyeY)
  }
  ctx.restore()
  for (const side of [-1, 1]) {
    const rise = Math.round(pose.brow * 9 + side * pose.eyeX * 4 - pose.blink * 3)
    if (!rise) continue
    const cx = 579 + x + side * 146
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(cx, browY, 61, 42, .4 * side, 0, 2 * Math.PI)
    ctx.clip()
    if (face === 'happy') ctx.drawImage(images.softron, 0, -rise)
    else drawCell(ctx, images, ...atlas[face], -rise)
    ctx.restore()
  }
}

// A pair of eye sockets clips the irises, so the catchlights stay on the
// curved cornea and the eye whites remain visible on the opposite side.
function eyes(ctx, original, x, y, aperture = socket, mirrorX = 1158) {
  if (aperture === socket && Math.hypot(x, y) < .07) return
  ctx.save()
  for (const side of [-1, 1]) {
    ctx.save()
    if (side === 1) { ctx.translate(mirrorX, 0); ctx.scale(-1, 1) }
    ctx.clip(aperture)
    const white = ctx.createRadialGradient(446, 404, 20, 446, 401, 102)
    white.addColorStop(0, '#fffefe')
    white.addColorStop(.62, '#fff5f0')
    white.addColorStop(.83, '#dea99a')
    white.addColorStop(1, '#773f33')
    ctx.fillStyle = white
    ctx.fillRect(345, 290, 210, 180)
    const center = 462 - side * x * 32, height = 400 + y * 22
    ctx.save()
    ctx.translate(center, height)
    ctx.scale(1 - .085 * x ** 2, 1 - .04 * Math.min(1, y ** 2))
    ctx.beginPath()
    ctx.ellipse(0, 0, 65, 67, 0, 0, 2 * Math.PI)
    ctx.clip()
    if (side === 1) ctx.scale(-1, 1)
    ctx.drawImage(original, side === 1 ? 631 : 395, 330, 137, 138, -68, -69, 137, 138)
    ctx.restore()
    const shade = ctx.createLinearGradient(0, 312, 0, 363)
    shade.addColorStop(0, '#3e1513a6')
    shade.addColorStop(1, '#441d1800')
    ctx.fillStyle = shade
    ctx.fillRect(345, 311, 210, 55)
    ctx.restore()
  }
  ctx.restore()
}

// Animate the jaw inside a stationary muzzle. The upper teeth stay against
// the top lip while the lower lip and tongue follow the recorded syllable.
function mouth(ctx, amplitude, chew = 0) {
  if (amplitude < .047) return
  const open = Math.min(1, amplitude * 1.28)
  const width = 79 + 13 * open
  const depth = 14 + 100 * open
  ctx.save()
  ctx.translate(580 + 4 * chew, 501)
  ctx.beginPath()
  ctx.moveTo(-width, -9)
  ctx.bezierCurveTo(-width * .67, 13, width * .67, 13, width, -9)
  ctx.bezierCurveTo(width * .85, depth * .72, width * .49, depth, 9 * chew, depth)
  ctx.bezierCurveTo(-width * .49, depth, -width * .85, depth * .72, -width, -9)
  ctx.closePath()
  ctx.shadowColor = '#a63c2b9e'
  ctx.shadowBlur = 4
  ctx.strokeStyle = '#8d3522'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.shadowBlur = 0
  ctx.clip()
  const inside = ctx.createLinearGradient(0, 2, 0, depth)
  inside.addColorStop(0, '#33080a')
  inside.addColorStop(.55, '#5a080f')
  inside.addColorStop(1, '#ba3234')
  ctx.fillStyle = inside
  ctx.fillRect(-100, -10, 210, 140)
  const tongue = ctx.createRadialGradient(0, depth - 12, 0, 0, depth, 65)
  tongue.addColorStop(0, '#ff8788')
  tongue.addColorStop(1, '#be2336')
  ctx.fillStyle = tongue
  ctx.beginPath()
  ctx.ellipse(0, depth + 3, 58, 8 + open * 46, 0, 0, 2 * Math.PI)
  ctx.fill()
  const teeth = ctx.createLinearGradient(0, 3, 0, 22)
  teeth.addColorStop(0, '#b58a7b')
  teeth.addColorStop(1, '#fff7ec')
  ctx.fillStyle = teeth
  for (const s of [-1, 1]) {
    ctx.beginPath()
    ctx.roundRect(s < 0 ? -37 : 1, -12, 36, 34, 11)
    ctx.fill()
  }
  ctx.restore()
}

// Mud builds up when he skips his bath, first on the cheeks and then the belly.
const smudges = [[322, 552, 62, 27, -.5], [842, 316, 50, 25, .62], [716, 574, 44, 19, .2], [452, 232, 52, 22, -.25]]
const stains = [[492, 768, 58, 33, .4], [664, 852, 66, 31, -.5], [566, 922, 48, 22, .1]]
export function grime(ctx, amount, body) {
  if (amount < .03) return
  for (const [x, y, rx, ry, angle] of body ? stains : smudges) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    // Three overlapping dabs read as a smear instead of a soft shadow.
    for (const [dx, dy, size] of [[0, 0, 1], [.72, .3, .5], [-.68, -.34, .42]]) {
      ctx.save()
      ctx.translate(dx * rx, dy * ry)
      ctx.scale(rx * size, ry * size)
      const mud = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
      mud.addColorStop(0, `rgba(88,55,26,${.6 * amount})`)
      mud.addColorStop(.7, `rgba(97,63,31,${.44 * amount})`)
      mud.addColorStop(1, 'rgba(97,63,31,0)')
      ctx.fillStyle = mud
      ctx.fillRect(-1, -1, 2, 2)
      ctx.restore()
    }
    ctx.restore()
  }
}

export function drawPortrait(ctx, images, pose, outfit, contact, prop, mark) {
  let face = pose.face
  if (face !== 'happy') {
    const img = images[atlas[face][0]]
    if (!img?.complete || !img.naturalWidth) face = fallback[face] ?? 'smile'
  }
  if (face === 'happy') {
    ctx.save()
    ctx.clip(outline)
    ctx.drawImage(images.softron, 0, 0)
    ctx.restore()
    mark('head', 0, images.softron, headCrop, headCrop, (x, y) => y < 665 && (y < 578 || x < 864))
  } else {
    const [sheet, n] = atlas[face]
    drawCell(ctx, images, sheet, n)
    mark('head', 0, images[sheet], cells[n], headFrame)
    if ((face === 'left' || face === 'right') && contact?.part === 'hand') {
      eyes(ctx, images.softron, pose.eyeX, pose.eyeY, handSocket, 1152)
    } else if (face === 'down' && contact?.part === 'foot') {
      eyes(ctx, images.softron, pose.eyeX, pose.eyeY, footSocket, 1165)
    } else if (face === 'right' || (face === 'squint' && contact?.side === 1)) {
      // Mirror just the expression, never the hair parting, key light or hit map.
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(338, 217, 480, 256, 87)
      ctx.clip()
      ctx.translate(1156, 0)
      ctx.scale(-1, 1)
      drawCell(ctx, images, sheet, n)
      ctx.restore()
    }
  }
  if (features[face]) expression(ctx, images, pose, face)
  if (pose.speech !== null) mouth(ctx, pose.speech)
  else if (pose.jaw > 0) mouth(ctx, pose.jaw, pose.meal?.chew)
  grime(ctx, pose.grime || 0, false)
  for (const id of [outfit.glasses, outfit.hat]) {
    const layer = id && prop(id)
    if (!layer) continue
    const isHat = id === outfit.hat
    // Subtle vertical follow-through on hats during jumps/bounces, and slight
    // eye alignment offset on glasses matching smiling/gasping expressions.
    const dx = !isHat && features[face] ? features[face].x * .5 : 0
    const dy = isHat ? -Math.min(18, (pose.height || 0) * .065) : (features[face] ? features[face].y * .5 : 0)
    ctx.drawImage(layer, dx, -150 + dy, 1254, 850)
    if (isHat) mark('head', 0, layer, [0, 0, 1254, 850], [dx, -150 + dy, 1254, 850])
  }
}
