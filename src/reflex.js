// Procedural body-reflex animations for Softron (pure JS, zero dependencies).
// Coordinate space: 1254x1254 asset coordinates, +x right, +y down, angles in radians.
// Head offsets are relative to the chest transform; limbs rotate around shoulder/hip
// hinges where positive always opens away from the torso and negative closes inward.

export const REFLEX_PARTS = Object.freeze(['head', 'hand', 'foot', 'belly', 'tail'])

export const REFLEX_FACES = Object.freeze([
  'happy', 'smile', 'gasp', 'wince', 'worry', 'squint', 'pout', 'down', 'left', 'right',
])

const BASE_DURATIONS = Object.freeze({
  head: 1.74,
  hand: 1.66,
  foot: 2.06,
  belly: 1.84,
  tail: 1.70,
})

const LIMITS = Object.freeze({
  chestX: [-43, 43],
  chestY: [-32, 60],
  chestTilt: [-0.14, 0.14],
  headX: [-42, 42],
  headY: [-26, 26],
  headTilt: [-0.32, 0.32],
  leftArm: [-0.5, 1.1],
  rightArm: [-0.5, 1.1],
  leftLeg: [-0.22, 0.62],
  rightLeg: [-0.22, 0.62],
  leftLift: [0, 95],
  rightLift: [0, 95],
  tail: [-0.55, 0.55],
})

const clamp = (value, min, max) => value < min ? min : value > max ? max : value
const clean = value => Math.abs(value) < 1e-12 ? 0 : value
const bound = (value, [min, max]) => clean(clamp(value, min, max))

function restPose() {
  return {
    active: false,
    headX: 0,
    headY: 0,
    headTilt: 0,
    chestX: 0,
    chestY: 0,
    chestTilt: 0,
    leftArm: 0,
    rightArm: 0,
    leftLeg: 0,
    rightLeg: 0,
    leftLift: 0,
    rightLift: 0,
    tail: 0,
    face: 'happy',
  }
}

function ease(s, kind = 'io') {
  if (s <= 0) return 0
  if (s >= 1) return 1
  if (kind === 'snap') {
    // Crisp contact acceleration that still begins continuously from zero.
    const inv = 1 - s
    return 1 - inv * inv * inv
  }
  if (kind === 'out') {
    const inv = 1 - s
    return 1 - inv * inv
  }
  if (kind === 'in') return s * s * s
  if (kind === 'soft') return s * s * (3 - 2 * s)
  // Default quintic smoothstep: zero slope at both ends for silky recovery.
  return s * s * s * (s * (s * 6 - 15) + 10)
}

function track(u, keys) {
  if (u <= keys[0][0]) return keys[0][1]
  const last = keys.length - 1
  if (u >= keys[last][0]) return keys[last][1]
  for (let i = 0; i < last; i++) {
    const [u0, v0] = keys[i]
    const [u1, v1, kind] = keys[i + 1]
    if (u <= u1) {
      const span = u1 - u0
      const s = span > 0 ? (u - u0) / span : 1
      return v0 + (v1 - v0) * ease(s, kind)
    }
  }
  return keys[last][1]
}

// Smoothly windowed damped oscillation (C1 zero at both start and end).
function flutter(u, start, end, cycles, decay = 2.1, phase = 0) {
  if (u <= start || u >= end) return 0
  const s = (u - start) / (end - start)
  const bell = Math.sin(s * Math.PI)
  return Math.sin(s * cycles * Math.PI * 2 + phase) * bell * bell * Math.exp(-s * decay)
}

function pickFace(u, cues) {
  for (let i = 0; i < cues.length; i++) {
    if (u < cues[i][0]) return cues[i][1]
  }
  return 'happy'
}

function normalizeVariation(variation) {
  return typeof variation === 'number' && Number.isFinite(variation) ? clamp(variation, 0, 1) : 0
}

export function reflexDuration(part, variation = 0) {
  const base = BASE_DURATIONS[part]
  if (!base) return 0
  const v = normalizeVariation(variation)
  const scale = 0.96 + v * 0.08
  return Math.min(2.4, Math.round(base * scale * 1000) / 1000)
}

// Head bonk: quick lateral recoil, turtle-duck flinch into shoulders, one weighted
// cobweb-clearing counter-sway, then smooth recovery.
function sampleHead(u, v) {
  const amp = 0.92 + v * 0.14
  const duck = 0.92 + (1 - v) * 0.14
  const sway = 0.85 + v * 0.30

  const headAway = track(u, [
    [0, 0],
    [0.024, -4 * amp, 'out'],     // micro contact anticipation
    [0.088, 35 * amp, 'snap'],    // snappy recoil away from bonk
    [0.24, 18 * amp, 'soft'],     // hold during turtle-duck
    [0.44, -12 * sway, 'io'],     // single weighted counter-sway
    [0.64, 5 * sway, 'io'],       // gentle damped settle
    [0.82, -1.5, 'io'],
    [1, 0, 'io'],
  ])

  const headY = track(u, [
    [0, 0],
    [0.058, -8 * amp, 'snap'],    // brief upward jolt on contact
    [0.20, 21 * duck, 'soft'],    // tuck chin down into shoulders
    [0.40, 16 * duck, 'io'],
    [0.60, -4, 'io'],             // lift chin as eyes reopen
    [0.80, 2, 'io'],
    [1, 0, 'io'],
  ])

  const headTiltAway = track(u, [
    [0, 0],
    [0.024, -0.03, 'out'],
    [0.095, 0.26 * amp, 'snap'],
    [0.26, 0.19 * duck, 'soft'],
    [0.46, -0.11 * sway, 'io'],
    [0.68, 0.045 * sway, 'io'],
    [1, 0, 'io'],
  ])

  // Chest lags ~40ms behind head impact for organic follow-through.
  const chestAway = track(u, [
    [0, 0],
    [0.04, 3, 'out'],
    [0.125, 22 * amp, 'snap'],
    [0.32, 13 * duck, 'soft'],
    [0.54, -5 * sway, 'io'],
    [0.78, 2, 'io'],
    [1, 0, 'io'],
  ])

  const chestY = track(u, [
    [0, 0],
    [0.045, -4, 'out'],
    [0.18, 24 * duck, 'soft'],    // shoulders hunch/squash beneath bonk
    [0.38, 19 * duck, 'io'],
    [0.64, -3, 'io'],
    [1, 0, 'io'],
  ])

  const chestTiltAway = track(u, [
    [0, 0],
    [0.12, 0.088 * amp, 'snap'],
    [0.34, 0.058 * duck, 'soft'],
    [0.56, -0.025 * sway, 'io'],
    [1, 0, 'io'],
  ])

  // Hit-side arm flinches up briefly then guards near chest; far arm balances.
  const hitArm = track(u, [
    [0, 0],
    [0.095, 0.72 * amp, 'snap'],
    [0.28, -0.22 * duck, 'soft'],
    [0.54, -0.10, 'io'],
    [0.78, 0.06, 'io'],
    [1, 0, 'io'],
  ])

  const otherArm = track(u, [
    [0, 0],
    [0.11, 0.46 * amp, 'snap'],
    [0.34, 0.16, 'soft'],
    [0.62, -0.06, 'io'],
    [1, 0, 'io'],
  ])

  // Grounded wide stance brace, both feet remain on floor.
  const hitLeg = track(u, [
    [0, 0],
    [0.14, 0.10 * amp, 'soft'],
    [0.45, 0.07, 'io'],
    [1, 0, 'io'],
  ])

  const otherLeg = track(u, [
    [0, 0],
    [0.16, 0.13 * amp, 'soft'],
    [0.48, 0.08, 'io'],
    [1, 0, 'io'],
  ])

  const tailAway = track(u, [
    [0, 0],
    [0.13, 0.24 * amp, 'snap'],
    [0.36, -0.14 * sway, 'soft'],
    [0.62, 0.09, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.15, 0.78, 1.5, 2.4) * 0.06

  const recoveryFace = v < 0.62 ? 'pout' : 'worry'
  const face = pickFace(u, [
    [0.10, 'gasp'],
    [0.31, 'wince'],
    [0.53, 'squint'],
    [0.76, recoveryFace],
    [0.90, 'smile'],
  ])

  return {
    headAway, headY, headTiltAway,
    chestAway, chestY, chestTiltAway,
    hitArm, otherArm,
    hitLeg, otherLeg,
    hitLift: 0, otherLift: 0,
    tailAway, face,
  }
}

// Hand slap/tap: sharp snatch back up & away, quick inward tuck with stung flutter,
// head turns and tilts directly to inspect the hit hand, then pouty settle.
function sampleHand(u, v) {
  const amp = 0.93 + v * 0.12
  const flutterAmp = 0.12 + v * 0.07
  const flutterCycles = 2.0 + v * 0.6

  // Hit arm: tiny contact kick -> sharp snatch back -> tuck inward & shake sting off.
  const hitArm = track(u, [
    [0, 0],
    [0.032, -0.10, 'out'],         // brief anticipation / contact give
    [0.115, 0.90 * amp, 'snap'],   // yanks hand sharply up/away
    [0.27, -0.34 * amp, 'soft'],   // pulls hand inward to nurse & look at it
    [0.58, -0.30, 'io'],
    [0.78, -0.12, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.22, 0.64, flutterCycles, 1.9) * flutterAmp

  const otherArm = track(u, [
    [0, 0],
    [0.11, 0.42 * amp, 'snap'],    // counterbalance flare
    [0.34, -0.12, 'soft'],         // empathetic tuck
    [0.68, -0.06, 'io'],
    [1, 0, 'io'],
  ])

  const chestAway = track(u, [
    [0, 0],
    [0.11, 24 * amp, 'snap'],      // torso pulls back from tapped side
    [0.34, 11, 'soft'],
    [0.64, 5, 'io'],
    [1, 0, 'io'],
  ])

  const chestY = track(u, [
    [0, 0],
    [0.095, -10 * amp, 'snap'],    // crisp startle lift
    [0.32, 9, 'soft'],             // leans slightly over inspected hand
    [0.66, 6, 'io'],
    [1, 0, 'io'],
  ])

  const chestTiltAway = track(u, [
    [0, 0],
    [0.11, 0.082 * amp, 'snap'],
    [0.36, -0.032, 'soft'],        // slight lean back toward hand to inspect it
    [0.68, -0.020, 'io'],
    [1, 0, 'io'],
  ])

  // Head first recoils away in startle, then turns clearly TOWARD the hit hand.
  const headAway = track(u, [
    [0, 0],
    [0.09, 13 * amp, 'snap'],      // startled pull away
    [0.28, -18 * amp, 'soft'],     // leans toward hit hand (-away = hit side)
    [0.62, -16 * amp, 'io'],       // inspects hand
    [0.82, -5, 'io'],
    [1, 0, 'io'],
  ])

  const headY = track(u, [
    [0, 0],
    [0.085, -8 * amp, 'snap'],
    [0.29, 13, 'soft'],            // pitches down toward hand
    [0.64, 11, 'io'],
    [0.84, 3, 'io'],
    [1, 0, 'io'],
  ])

  const headTiltAway = track(u, [
    [0, 0],
    [0.09, 0.11 * amp, 'snap'],
    [0.29, -0.19 * amp, 'soft'],   // tilts toward hit hand
    [0.63, -0.17 * amp, 'io'],
    [0.84, -0.04, 'io'],
    [1, 0, 'io'],
  ])

  const hitLeg = track(u, [
    [0, 0],
    [0.13, 0.09, 'soft'],
    [0.52, 0.04, 'io'],
    [1, 0, 'io'],
  ])

  const otherLeg = track(u, [
    [0, 0],
    [0.14, 0.05, 'soft'],
    [0.52, 0.02, 'io'],
    [1, 0, 'io'],
  ])

  const tailAway = track(u, [
    [0, 0],
    [0.12, 0.21 * amp, 'snap'],
    [0.42, -0.13, 'soft'],
    [0.74, 0.05, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.24, 0.72, 1.5, 2.2) * 0.05

  const afterInspect = v < 0.62 ? 'pout' : 'squint'
  const face = pickFace(u, [
    [0.10, 'gasp'],
    [0.24, 'wince'],
    [0.62, 'hitSide'],             // looks directly left or right at the hurt hand
    [0.82, afterInspect],
    [0.92, 'smile'],
  ])

  return {
    headAway, headY, headTiltAway,
    chestAway, chestY, chestTiltAway,
    hitArm, otherArm,
    hitLeg, otherLeg,
    hitLift: 0, otherLift: 0,
    tailAway, face,
  }
}

// Foot tap/stomp: sharp upward lift of the hit foot while the supporting foot stays
// firmly planted (lift strictly 0), full weight transfer onto the standing leg, wide
// arms for balance, downward look at the foot, then a cautious step back down.
function sampleFoot(u, v) {
  const amp = 0.93 + v * 0.11
  const balancePhase = v * 0.7

  // Hit foot lifts cleanly off the ground, hovers with a small balance bob, then sets down.
  const hitLift = Math.max(0, track(u, [
    [0, 0],
    [0.032, 0, 'soft'],            // planted during micro weight-shift anticipation
    [0.135, 82 * amp, 'snap'],     // yanks hurt foot high
    [0.34, 72 * amp, 'soft'],      // holds up while balancing
    [0.56, 62 * amp, 'io'],        // inspecting foot
    [0.74, 24, 'io'],              // cautiously lowering
    [0.86, 0, 'soft'],             // foot safely back on rug
    [1, 0, 'io'],
  ]) + flutter(u, 0.16, 0.68, 2.0, 1.7, balancePhase) * 6.5)

  // Hit leg swings outward while raised; supporting leg stays solidly planted.
  const hitLeg = track(u, [
    [0, 0],
    [0.032, -0.03, 'out'],
    [0.145, 0.49 * amp, 'snap'],
    [0.42, 0.42 * amp, 'soft'],
    [0.68, 0.24, 'io'],
    [0.86, 0.03, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.18, 0.64, 2.0, 2.0, balancePhase) * 0.055

  const otherLeg = track(u, [
    [0, 0],
    [0.16, -0.04, 'soft'],         // slight inward brace under shifted weight
    [0.64, -0.03, 'io'],
    [0.86, 0.02, 'io'],
    [1, 0, 'io'],
  ])

  // Full torso weight transfer onto the supporting leg (away = -side).
  const chestAway = track(u, [
    [0, 0],
    [0.13, 36 * amp, 'snap'],
    [0.46, 33 * amp, 'soft'],
    [0.72, 20, 'io'],
    [0.88, 4, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.20, 0.72, 1.5, 1.9, balancePhase) * 2.5

  // Anticipation dip -> slight lift over standing leg -> gentle landing cushion.
  const chestY = track(u, [
    [0, 0],
    [0.048, 12, 'out'],            // quick anticipation dip
    [0.16, -11 * amp, 'snap'],     // rises slightly on standing leg
    [0.48, -6, 'soft'],
    [0.83, 8, 'io'],               // soft weight-transfer cushion on touch-down
    [1, 0, 'io'],
  ])

  const chestTiltAway = track(u, [
    [0, 0],
    [0.14, 0.105 * amp, 'snap'],   // leans over supporting foot
    [0.48, 0.085 * amp, 'soft'],
    [0.76, 0.04, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.20, 0.72, 1.5, 1.9, balancePhase) * 0.014

  // Arms spread wide like a tightrope walker, with counter-phased balance motion.
  const hitArm = track(u, [
    [0, 0],
    [0.125, 0.84 * amp, 'snap'],
    [0.46, 0.62 * amp, 'soft'],
    [0.76, 0.22, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.18, 0.74, 2.0, 1.8, balancePhase) * 0.13

  const otherArm = track(u, [
    [0, 0],
    [0.135, 0.70 * amp, 'snap'],
    [0.48, 0.52 * amp, 'soft'],
    [0.78, 0.16, 'io'],
    [1, 0, 'io'],
  ]) - flutter(u, 0.18, 0.74, 2.0, 1.8, balancePhase) * 0.12

  // Head pitches forward/down and peeks slightly toward the lifted hurt foot.
  const headAway = track(u, [
    [0, 0],
    [0.12, 8, 'snap'],
    [0.34, -14 * amp, 'soft'],     // peeks back toward lifted foot
    [0.64, -12 * amp, 'io'],
    [0.86, -2, 'io'],
    [1, 0, 'io'],
  ])

  const headY = track(u, [
    [0, 0],
    [0.10, -7, 'snap'],
    [0.30, 19 * amp, 'soft'],      // looking down at the hurt foot
    [0.64, 17 * amp, 'io'],
    [0.86, 4, 'io'],
    [1, 0, 'io'],
  ])

  const headTiltAway = track(u, [
    [0, 0],
    [0.11, 0.08, 'snap'],
    [0.32, -0.15 * amp, 'soft'],
    [0.64, -0.13 * amp, 'io'],
    [0.86, -0.02, 'io'],
    [1, 0, 'io'],
  ])

  const tailAway = track(u, [
    [0, 0],
    [0.15, 0.30 * amp, 'snap'],    // tail acts as natural monkey counterbalance
    [0.50, 0.20, 'soft'],
    [0.80, -0.06, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.20, 0.76, 1.75, 1.8, balancePhase) * 0.09

  const lateFace = v < 0.5 ? 'pout' : 'smile'
  const face = pickFace(u, [
    [0.09, 'gasp'],
    [0.28, 'wince'],
    [0.64, 'down'],                // staring down at the lifted foot
    [0.79, 'worry'],               // testing the floor
    [0.91, lateFace],
  ])

  return {
    headAway, headY, headTiltAway,
    chestAway, chestY, chestTiltAway,
    hitArm, otherArm,
    hitLeg, otherLeg,
    hitLift,
    otherLift: 0,                  // supporting foot NEVER lifts
    tailAway, face,
  }
}

// Belly poke/bop: brief upward startle pop, then deep vertical "oof!" hunch with
// both arms folding inward to hug the tummy, a breath-catching sigh, and smooth uncurl.
function sampleBelly(u, v) {
  const amp = 0.93 + v * 0.11
  const bias = 0.85 + v * 0.30

  const chestY = track(u, [
    [0, 0],
    [0.036, -9 * amp, 'snap'],     // crisp contact startle pop
    [0.17, 50 * amp, 'soft'],      // deep vertical belly-fold crouch
    [0.38, 44 * amp, 'io'],        // holding tummy
    [0.56, 20, 'io'],              // inhaling recovery breath
    [0.68, 25, 'io'],              // soft exhale settle
    [0.86, -5, 'io'],              // subtle relief straighten-up
    [1, 0, 'io'],
  ])

  const chestAway = track(u, [
    [0, 0],
    [0.16, 12 * bias, 'soft'],
    [0.48, 7 * bias, 'io'],
    [0.78, -2, 'io'],
    [1, 0, 'io'],
  ])

  const chestTiltAway = track(u, [
    [0, 0],
    [0.17, 0.052 * bias, 'soft'],
    [0.50, 0.028 * bias, 'io'],
    [1, 0, 'io'],
  ])

  // Both arms flare briefly on contact, then wrap strongly inward to hug the belly.
  const hitArm = track(u, [
    [0, 0],
    [0.042, 0.26 * amp, 'snap'],
    [0.17, -0.45 * amp, 'soft'],
    [0.44, -0.40 * amp, 'io'],
    [0.68, -0.18, 'io'],
    [0.86, 0.09, 'io'],
    [1, 0, 'io'],
  ])

  const otherArm = track(u, [
    [0, 0],
    [0.048, 0.22 * amp, 'snap'],
    [0.19, -0.41 * amp, 'soft'],
    [0.46, -0.36 * amp, 'io'],
    [0.70, -0.15, 'io'],
    [0.86, 0.08, 'io'],
    [1, 0, 'io'],
  ])

  // Head lags slightly upward during the sudden hunch, then tucks down to inspect belly.
  const headY = track(u, [
    [0, 0],
    [0.055, -10 * amp, 'snap'],    // inertial lag as chest drops
    [0.21, 21 * amp, 'soft'],      // chin tucks toward tummy
    [0.52, 17 * amp, 'io'],
    [0.78, -3, 'io'],
    [1, 0, 'io'],
  ])

  const headAway = track(u, [
    [0, 0],
    [0.19, -9 * bias, 'soft'],
    [0.54, -6 * bias, 'io'],
    [1, 0, 'io'],
  ])

  const headTiltAway = track(u, [
    [0, 0],
    [0.19, -0.09 * bias, 'soft'],
    [0.54, -0.06 * bias, 'io'],
    [0.82, 0.02, 'io'],
    [1, 0, 'io'],
  ])

  // Grounded wide squat legs; feet stay firmly on the ground.
  const hitLeg = track(u, [
    [0, 0],
    [0.18, 0.17 * amp, 'soft'],
    [0.50, 0.14, 'io'],
    [1, 0, 'io'],
  ])

  const otherLeg = track(u, [
    [0, 0],
    [0.19, 0.15 * amp, 'soft'],
    [0.50, 0.13, 'io'],
    [1, 0, 'io'],
  ])

  const tailAway = track(u, [
    [0, 0],
    [0.14, -0.22 * amp, 'snap'],
    [0.44, 0.12, 'soft'],
    [0.76, -0.05, 'io'],
    [1, 0, 'io'],
  ])

  const lateFace = v < 0.5 ? 'pout' : 'smile'
  const face = pickFace(u, [
    [0.13, 'gasp'],
    [0.39, 'wince'],
    [0.60, 'down'],
    [0.77, 'worry'],
    [0.91, lateFace],
  ])

  return {
    headAway, headY, headTiltAway,
    chestAway, chestY, chestTiltAway,
    hitArm, otherArm,
    hitLeg, otherLeg,
    hitLift: 0, otherLift: 0,
    tailAway, face,
  }
}

// Tail tweak/bop: anatomically anchored to Softron's right-side tail. Instant upward
// spine arch ("eek!"), sharp tail curl-whip & annoyed flutter, head whips right to
// glare at his own tail, then a sassy settle back to neutral.
function sampleTail(u, dir, v) {
  const amp = 0.93 + v * 0.11
  // Subtle whip nuance from side while keeping anatomical right-side orientation.
  const whipBias = dir < 0 ? 0.92 : 1.04

  const tail = track(u, [
    [0, 0],
    [0.075, -0.44 * amp * whipBias, 'snap'], // snaps sharply up/inward (CCW)
    [0.20, 0.32 * amp, 'soft'],              // elastic whip outward (CW)
    [0.36, -0.22 * amp, 'io'],               // indignant curl back
    [0.56, 0.14, 'io'],                      // sassy swish
    [0.76, -0.08, 'io'],
    [1, 0, 'io'],
  ]) + flutter(u, 0.14, 0.72, 2.5, 2.2) * 0.08

  // Tall startled arch UPWARD (distinct contrast to belly's crouch).
  const chestY = track(u, [
    [0, 0],
    [0.095, -27 * amp, 'snap'],    // arches up in surprise
    [0.28, -15 * amp, 'soft'],
    [0.58, 4, 'io'],               // settles into slight indignant stance
    [0.82, 2, 'io'],
    [1, 0, 'io'],
  ])

  // Torso scoots slightly left (away from the right-side tail).
  const chestX = track(u, [
    [0, 0],
    [0.10, -22 * amp, 'snap'],
    [0.36, -15, 'soft'],
    [0.68, -7, 'io'],
    [1, 0, 'io'],
  ])

  const chestTilt = track(u, [
    [0, 0],
    [0.10, -0.092 * amp, 'snap'],
    [0.38, -0.045, 'soft'],
    [0.72, -0.015, 'io'],
    [1, 0, 'io'],
  ])

  // Head pops up then turns sharply RIGHT to check his tail.
  const headX = track(u, [
    [0, 0],
    [0.075, -9, 'snap'],           // brief shock pull left
    [0.24, 26 * amp, 'soft'],      // glances right over shoulder at tail
    [0.60, 22 * amp, 'io'],
    [0.84, 6, 'io'],
    [1, 0, 'io'],
  ])

  const headY = track(u, [
    [0, 0],
    [0.085, -18 * amp, 'snap'],    // startled lift
    [0.28, 9, 'soft'],             // drops chin slightly to look at tail
    [0.62, 7, 'io'],
    [1, 0, 'io'],
  ])

  const headTilt = track(u, [
    [0, 0],
    [0.08, -0.08, 'snap'],
    [0.26, 0.21 * amp, 'soft'],    // tilts right toward tail
    [0.62, 0.17 * amp, 'io'],
    [0.84, 0.04, 'io'],
    [1, 0, 'io'],
  ])

  // Right arm (tail side) flares startled then dips protectively back; left arm balances.
  const rightArm = track(u, [
    [0, 0],
    [0.10, 0.84 * amp, 'snap'],
    [0.34, -0.25, 'soft'],
    [0.66, -0.16, 'io'],
    [1, 0, 'io'],
  ])

  const leftArm = track(u, [
    [0, 0],
    [0.11, 0.60 * amp, 'snap'],
    [0.38, 0.18, 'soft'],
    [0.72, 0.05, 'io'],
    [1, 0, 'io'],
  ])

  const leftLeg = track(u, [
    [0, 0],
    [0.12, 0.10, 'soft'],
    [0.54, 0.05, 'io'],
    [1, 0, 'io'],
  ])

  const rightLeg = track(u, [
    [0, 0],
    [0.12, 0.17 * amp, 'soft'],
    [0.54, 0.08, 'io'],
    [1, 0, 'io'],
  ])

  const glareFace = v < 0.55 ? 'squint' : 'pout'
  const face = pickFace(u, [
    [0.12, 'gasp'],
    [0.25, 'wince'],
    [0.62, 'right'],               // looks right at his tail
    [0.82, glareFace],
    [0.92, 'smile'],
  ])

  return {
    active: true,
    headX: bound(headX, LIMITS.headX),
    headY: bound(headY, LIMITS.headY),
    headTilt: bound(headTilt, LIMITS.headTilt),
    chestX: bound(chestX, LIMITS.chestX),
    chestY: bound(chestY, LIMITS.chestY),
    chestTilt: bound(chestTilt, LIMITS.chestTilt),
    leftArm: bound(leftArm, LIMITS.leftArm),
    rightArm: bound(rightArm, LIMITS.rightArm),
    leftLeg: bound(leftLeg, LIMITS.leftLeg),
    rightLeg: bound(rightLeg, LIMITS.rightLeg),
    leftLift: 0,
    rightLift: 0,
    tail: bound(tail, LIMITS.tail),
    face,
  }
}

function resolveFace(token, dir) {
  if (token === 'hitSide') return dir < 0 ? 'left' : 'right'
  if (token === 'awaySide') return dir < 0 ? 'right' : 'left'
  return token
}

function mirrorToPose(local, dir) {
  const away = -dir
  const leftHit = dir < 0
  return {
    active: true,
    headX: bound(away * local.headAway, LIMITS.headX),
    headY: bound(local.headY, LIMITS.headY),
    headTilt: bound(away * local.headTiltAway, LIMITS.headTilt),
    chestX: bound(away * local.chestAway, LIMITS.chestX),
    chestY: bound(local.chestY, LIMITS.chestY),
    chestTilt: bound(away * local.chestTiltAway, LIMITS.chestTilt),
    leftArm: bound(leftHit ? local.hitArm : local.otherArm, LIMITS.leftArm),
    rightArm: bound(leftHit ? local.otherArm : local.hitArm, LIMITS.rightArm),
    leftLeg: bound(leftHit ? local.hitLeg : local.otherLeg, LIMITS.leftLeg),
    rightLeg: bound(leftHit ? local.otherLeg : local.hitLeg, LIMITS.rightLeg),
    leftLift: bound(leftHit ? local.hitLift : local.otherLift, LIMITS.leftLift),
    rightLift: bound(leftHit ? local.otherLift : local.hitLift, LIMITS.rightLift),
    tail: bound(away * local.tailAway, LIMITS.tail),
    face: resolveFace(local.face, dir),
  }
}

export function sampleReflex(part, side, seconds, variation = 0) {
  const duration = reflexDuration(part, variation)
  if (!duration || typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0 || seconds >= duration) {
    return restPose()
  }
  const dir = side < 0 ? -1 : 1
  const v = normalizeVariation(variation)
  const u = seconds / duration

  if (part === 'tail') return sampleTail(u, dir, v)
  if (part === 'head') return mirrorToPose(sampleHead(u, v), dir)
  if (part === 'hand') return mirrorToPose(sampleHand(u, v), dir)
  if (part === 'foot') return mirrorToPose(sampleFoot(u, v), dir)
  return mirrorToPose(sampleBelly(u, v), dir)
}
