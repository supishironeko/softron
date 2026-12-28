import { lips } from './meal.js'

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const mix = (from, to, t) => from + (to - from) * t
const pulse = (time, center, span) => ease(1 - Math.abs(time - center) / span)

// Brush coordinates live in head-local space around the lips; wash coordinates
// live in portrait space across Softron's head, torso, and limbs.
export function nearBrushZone(x, y) {
  return Math.hypot((x - lips.x) / 218, (y - lips.y) / 172) <= 1
}

export function nearWashZone(pos, hitPart) {
  if (hitPart) return true
  if (!pos) return false
  return Math.hypot((pos.x - 575) / 315, (pos.y - 635) / 515) <= 1
}

const scrubConfig = {
  wash: { goal: 580, spacing: 28, maxFoam: 44, cueMs: 210, cue: 'lather', rMin: 16, rSpan: 24 },
  brush: { goal: 380, spacing: 20, maxFoam: 28, cueMs: 185, cue: 'bristle', rMin: 10, rSpan: 15 },
}

export function createScrub(mode, { random = Math.random } = {}) {
  const cfg = scrubConfig[mode]
  if (!cfg) throw new Error(`Unknown groom mode: ${mode}`)
  let progress = 0, distance = 0, stepDebt = 0, lastPos = null, tool = null
  let onTarget = false, touched = false, completed = false, lastCueAt = -Infinity
  let nextId = 1
  const foam = []

  function spawn(pos, now, count = 1) {
    for (let i = 0; i < count; i++) {
      const spread = mode === 'brush' ? 38 : 56
      const angle = random() * Math.PI * 2
      const dist = (mode === 'brush' ? 6 : 10) + random() * spread
      foam.push({
        id: nextId++,
        x: pos.x + Math.cos(angle) * dist,
        y: pos.y + Math.sin(angle) * dist * (mode === 'brush' ? .62 : .85),
        r: cfg.rMin + random() * cfg.rSpan,
        born: now,
        life: 2700 + random() * 1400,
        vx: (random() - .5) * (mode === 'brush' ? 14 : 26),
        vy: -(16 + random() * (mode === 'brush' ? 20 : 34)),
        phase: random() * Math.PI * 2,
        tint: random() < .35 ? 1 : 0,
      })
    }
    while (foam.length > cfg.maxFoam) foam.shift()
  }

  function move(pos, targetHit, now = performance.now()) {
    tool = { x: pos.x, y: pos.y }
    onTarget = Boolean(targetHit)
    let cue = null
    if (onTarget) {
      touched = true
      const step = lastPos ? Math.min(120, Math.hypot(pos.x - lastPos.x, pos.y - lastPos.y)) : 0
      distance += step
      stepDebt += step
      progress = clamp(distance / cfg.goal)
      if (foam.length === 0) spawn(pos, now, 2)
      while (stepDebt >= cfg.spacing) {
        stepDebt -= cfg.spacing
        spawn(pos, now, step > 52 ? 2 : 1)
      }
      if (step >= 10 && now - lastCueAt >= cfg.cueMs) {
        lastCueAt = now
        cue = cfg.cue
      }
      lastPos = { x: pos.x, y: pos.y }
      if (progress >= 1) completed = true
    } else {
      lastPos = null
    }
    return { progress, onTarget, touched, completed, cue, foamCount: foam.length }
  }

  function release(now = performance.now()) {
    const alive = foam.filter(b => now - b.born < b.life).map(b => ({ ...b }))
    const commit = completed || onTarget || progress >= .14
    return { commit, from: tool ? { ...tool } : null, progress, foam: alive }
  }

  function sample(now, reduced = false) {
    for (let i = foam.length - 1; i >= 0; i--) {
      if (now - foam[i].born >= foam[i].life) foam.splice(i, 1)
    }
    const bubbles = foam.map(b => {
      const age = (now - b.born) * .001
      const life = b.life * .001
      const popIn = ease(age / .16)
      const fadeOut = ease((life - age) / .45)
      const drift = reduced ? 0 : age
      const wobble = reduced ? 0 : Math.sin(age * 4.2 + b.phase) * 5
      return {
        x: b.x + b.vx * drift * .35 + wobble,
        y: b.y + b.vy * drift * .25,
        r: b.r * (.55 + .45 * popIn),
        alpha: popIn * fadeOut * .92,
        tint: b.tint,
        phase: b.phase,
      }
    })
    const jaw = mode === 'brush' ? (onTarget ? .84 : tool ? .42 : 0) : 0
    return { mode, tool, onTarget, touched, progress, jaw, bubbles }
  }

  return { mode, move, release, sample }
}

function presetFoam(mode) {
  if (mode === 'brush') {
    return [
      { at: .14, x: lips.x - 56, y: lips.y - 24, r: 16, vx: -46, vy: -34, tint: 0 },
      { at: .26, x: lips.x - 16, y: lips.y - 32, r: 21, vx: -12, vy: -48, tint: 1 },
      { at: .38, x: lips.x + 34, y: lips.y - 26, r: 18, vx: 38, vy: -36, tint: 0 },
      { at: .52, x: lips.x + 64, y: lips.y - 12, r: 15, vx: 58, vy: -24, tint: 1 },
      { at: .68, x: lips.x - 42, y: lips.y - 6, r: 19, vx: -52, vy: -18, tint: 0 },
      { at: .84, x: lips.x + 8, y: lips.y - 14, r: 23, vx: 6, vy: -52, tint: 1 },
      { at: 1.02, x: lips.x + 48, y: lips.y - 34, r: 16, vx: 42, vy: -44, tint: 0 },
      { at: 1.18, x: lips.x - 24, y: lips.y - 38, r: 17, vx: -28, vy: -50, tint: 1 },
    ]
  }
  return [
    { at: .12, x: 486, y: 274, r: 30, vx: -62, vy: -64, tint: 0 },
    { at: .24, x: 642, y: 266, r: 34, vx: 58, vy: -68, tint: 1 },
    { at: .36, x: 562, y: 232, r: 38, vx: -8, vy: -80, tint: 0 },
    { at: .48, x: 454, y: 394, r: 27, vx: -78, vy: -42, tint: 1 },
    { at: .6, x: 694, y: 392, r: 29, vx: 76, vy: -46, tint: 0 },
    { at: .72, x: 530, y: 690, r: 34, vx: -46, vy: -54, tint: 1 },
    { at: .86, x: 632, y: 716, r: 36, vx: 52, vy: -58, tint: 0 },
    { at: 1.0, x: 576, y: 642, r: 40, vx: 10, vy: -70, tint: 1 },
    { at: 1.14, x: 468, y: 764, r: 28, vx: -64, vy: -38, tint: 0 },
    { at: 1.28, x: 678, y: 768, r: 30, vx: 66, vy: -42, tint: 1 },
  ]
}

const washGlints = [
  { x: 432, y: 248, delay: .04, size: 32 },
  { x: 724, y: 276, delay: .14, size: 36 },
  { x: 574, y: 636, delay: .22, size: 34 },
  { x: 448, y: 742, delay: .32, size: 28 },
]

const brushGlints = [
  { x: lips.x - 58, y: lips.y - 34, delay: .04, size: 24 },
  { x: lips.x + 56, y: lips.y - 28, delay: .14, size: 28 },
  { x: lips.x + 2, y: lips.y - 44, delay: .22, size: 22 },
]

export function createGroom({ mode = 'wash', from = null, foam = [], startProgress = 0 } = {}) {
  const isBrush = mode === 'brush'
  const progress = clamp(startProgress)
  const fullScrub = isBrush ? 1.52 : 1.56
  // Completed interactive scrubbing jumps cleanly into a snappy rinse finale.
  const scrubTime = progress >= .85 ? .14 : fullScrub * (1 - progress * .68)
  const rinseTime = isBrush ? .88 : .96
  const duration = scrubTime + rinseTime
  const carried = Array.isArray(foam) ? foam.map((b, i) => ({
    x: b.x, y: b.y, r: b.r || (isBrush ? 16 : 28),
    vx: Number.isFinite(b.vx) ? b.vx * 2.2 : ((i % 2 ? 1 : -1) * 44),
    vy: Number.isFinite(b.vy) ? b.vy * 2.1 : -(42 + (i % 3) * 16),
    tint: b.tint || 0,
  })) : []
  const scripted = progress >= .85 ? [] : presetFoam(mode)
  const cues = progress >= .85
    ? [{ id: 'rinse', at: .14, sound: 'rinse' }]
    : isBrush
      ? [
          { id: 's1', at: .14, sound: 'bristle' },
          ...(scrubTime > .75 ? [{ id: 's2', at: scrubTime * .46, sound: 'bristle' }] : []),
          ...(scrubTime > 1.15 ? [{ id: 's3', at: scrubTime * .78, sound: 'bristle' }] : []),
          { id: 'rinse', at: scrubTime + .02, sound: 'rinse' },
        ]
      : [
          { id: 's1', at: .14, sound: 'lather' },
          ...(scrubTime > .75 ? [{ id: 's2', at: scrubTime * .48, sound: 'lather' }] : []),
          ...(scrubTime > 1.15 ? [{ id: 's3', at: scrubTime * .8, sound: 'lather' }] : []),
          { id: 'rinse', at: scrubTime + .02, sound: 'rinse' },
        ]

  function sample(age, reduced = false) {
    const still = reduced ? 0 : 1
    const inScrub = age < scrubTime
    const scrubP = scrubTime > 0 ? clamp(age / scrubTime) : 1
    const rinseP = clamp((age - scrubTime) / rinseTime)
    const scrub = inScrub ? ease(scrubP / .18) * (1 - ease((scrubP - .82) / .18)) : 0
    const rinse = age >= scrubTime ? Math.sin(rinseP * Math.PI) : 0
    const sparkle = age >= scrubTime ? ease(rinseP / .25) * (1 - ease((rinseP - .55) / .45)) : 0

    let tool = null
    if (age < scrubTime + .16 && progress < .85) {
      const enter = ease(age / .18)
      const leave = 1 - ease((age - scrubTime + .12) / .24)
      const scale = Math.min(enter, leave)
      if (scale > .02) {
        if (isBrush) {
          const sway = Math.sin(age * 16.5) * (74 * still + 16 * (1 - still))
          const bob = Math.cos(age * 33) * 9 * still
          const targetX = lips.x + 12 + sway
          const targetY = lips.y - 6 + bob
          const blend = from ? ease(age / .22) : 1
          tool = {
            x: from ? mix(from.x, targetX, blend) : targetX,
            y: from ? mix(from.y, targetY, blend) : targetY,
            size: 196 * scale,
            angle: (-.18 + .11 * Math.sin(age * 16.5)) * still,
          }
        } else {
          // Sweep from the head down across Softron's torso in a smooth figure-8.
          const sweepX = 575 + 165 * Math.sin(age * 6.2) * (still ? 1 : .25)
          const sweepY = mix(295, 710, ease(scrubP)) + 52 * Math.sin(age * 12.4) * still
          const blend = from ? ease(age / .22) : 1
          tool = {
            x: from ? mix(from.x, sweepX, blend) : sweepX,
            y: from ? mix(from.y, sweepY, blend) : sweepY,
            size: 214 * scale,
            angle: .16 * Math.cos(age * 6.2) * still,
          }
        }
      }
    }

    const bubbles = []
    const burst = ease(rinseP)
    const addBubble = (b, appear) => {
      if (appear <= 0) return
      const fade = age >= scrubTime ? 1 - ease((rinseP - .1) / .76) : 1
      if (fade <= .01) return
      const travel = still * burst
      bubbles.push({
        x: b.x + b.vx * travel * 1.45,
        y: b.y + b.vy * travel * 1.55,
        r: b.r * (.55 + .45 * appear) * (1 + .22 * burst * still),
        alpha: appear * fade * .92,
        tint: b.tint,
      })
    }
    for (const b of carried) addBubble(b, 1)
    for (const b of scripted) {
      const scaledAt = b.at * (scrubTime / fullScrub)
      if (age >= scaledAt) addBubble(b, ease((age - scaledAt) / .18))
    }

    const glints = (isBrush ? brushGlints : washGlints).map(g => {
      const t = (rinseP - g.delay) / .56
      const power = t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0
      return { x: g.x, y: g.y, size: g.size * power, alpha: power }
    }).filter(g => g.alpha > .02)

    let cue = null, sound = null
    for (const item of cues) {
      if (age >= item.at && age < item.at + .18) {
        cue = item.id
        sound = item.sound
      }
    }

    const jaw = isBrush
      ? ease(age / .16) * (1 - ease((age - scrubTime + .08) / .24)) * (progress >= .85 ? .35 : .85)
      : 0
    const wiggle = age >= scrubTime
      ? Math.sin(rinseP * Math.PI * (isBrush ? 2 : 5)) * rinse * still
      : Math.sin(age * (isBrush ? 14 : 9)) * scrub * still
    const blink = age >= scrubTime
      ? pulse(rinseP, .24, .22) * .9
      : isBrush ? 0 : .42 * scrub * Math.max(0, Math.sin(age * 6))

    return {
      mode, tool, scrub, rinse, sparkle, jaw, blink, wiggle, bubbles, glints, cue, sound,
    }
  }

  return { mode, duration, scrubTime, sample }
}
