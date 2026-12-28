const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const pulse = (time, center, span) => ease(1 - Math.abs(time - center) / span)

export function drowsiness(energy) {
  if (!Number.isFinite(energy) || energy >= 30) return 0
  return clamp((30 - energy) / 25)
}

// Gentle sleepy cues when Softron is awake with low energy: heavy eyelids,
// slow head droop, and an occasional cozy yawn when idle.
export function sampleDrowsy(t, energy, reduced = false) {
  const level = drowsiness(energy)
  if (level <= 0) return null
  const cycle = ((t % 8.4) + 8.4) % 8.4
  const yawn = reduced ? 0 : pulse(cycle, 3.05, .85) * (.45 + .55 * level)
  const nod = reduced ? 0 : Math.sin(t * 1.15) * .5 + .5
  // Keep eyelids in portrait.js's half-lid band (0.2..0.75) unless yawning shut.
  const lid = .24 + .34 * level + (reduced ? 0 : .08 * nod * level)
  const blink = Math.max(lid, yawn * .92)
  return {
    level,
    yawn,
    jaw: yawn * .68,
    blink: clamp(blink),
    headY: (12 + 10 * nod) * level - 8 * yawn,
    headTilt: (.055 + .035 * Math.sin(t * .92)) * level - .04 * yawn,
    chestY: 12 * level - 6 * yawn,
    brow: -.3 * level + .46 * yawn,
    armLift: .26 * yawn,
    tailScale: 1 - .55 * level,
  }
}

// Peaceful rhythmic sleep loop with deep breathing and rare soft dream wiggles.
export function sampleSleeping(t, reduced = false) {
  const breath = Math.sin(t * 1.55)
  const cycle = ((t % 10.5) + 10.5) % 10.5
  const dream = reduced ? 0 : Math.sin((cycle - 4.2) * 5.2) * pulse(cycle, 4.9, .75)
  return {
    headX: 5 * dream,
    headY: 38 - breath * 4.5,
    headTilt: .15 + .024 * breath + .032 * dream,
    chestY: 112 - breath * 7.5,
    chestTilt: .012 * breath + .014 * dream,
    armDrift: .032 * breath + .045 * Math.abs(dream),
    curl: .44 + .05 * (1 - breath) * .5,
    tail: .024 * Math.sin(t * .95) + .03 * dream,
  }
}

// Falling asleep: a cozy bedtime yawn and stretch before drifting into slumber.
export function createSleep() {
  const duration = 1.85
  function sample(age, reduced = false) {
    const still = reduced ? 0 : 1
    const yawn = pulse(age, .38, .34) * (.3 + .7 * still)
    const settle = ease((age - .52) / 1.18)
    const rest = .14 * ease(age / .4) + .86 * settle
    const asleep = age >= .84
    // Half-lids during the yawn, then gently closed eyes.
    const blink = asleep ? 0 : Math.max(.34 * ease(age / .3), yawn * .9, ease((age - .58) / .28))
    const cue = age >= .1 && age < .28 ? 'yawn' : null
    return {
      rest,
      asleep,
      jaw: yawn * .72,
      blink: clamp(blink),
      yawn,
      armStretch: .42 * yawn * still,
      headTilt: (-.05 * yawn + .15 * settle) * still + .15 * settle * (1 - still),
      headY: -10 * yawn * still,
      brow: .42 * yawn - .25 * settle,
      cue,
      sound: cue ? 'yawn' : null,
    }
  }
  return { duration, sample }
}

// Waking up: fluttering eyelids, a tall morning stretch, and an upbeat settle.
export function createWake({ energy = 100 } = {}) {
  const duration = 1.65
  const refreshed = energy >= 75
  function sample(age, reduced = false) {
    const still = reduced ? 0 : 1
    const rest = 1 - ease(age / .56)
    const stretch = pulse(age, .82, .44) * (refreshed ? 1 : .72)
    const bounce = refreshed ? pulse(age, 1.32, .24) * still : 0
    // Two soft eyelid flutters as sleep clears.
    const flutter = pulse(age, .22, .12) * .62 + pulse(age, .44, .1) * .92
    const face = age < .18 ? 'asleep'
      : stretch > .42 ? (refreshed ? 'laugh' : 'smile')
      : age > 1.12 ? 'happy' : 'smile'
    return {
      rest,
      face,
      blink: age < .18 ? 0 : clamp(flutter),
      jaw: !refreshed ? stretch * .45 * still : 0,
      stretch,
      height: 28 * bounce,
      chestY: -22 * stretch * still + 10 * bounce,
      headY: -12 * stretch * still,
      headTilt: (-.07 * Math.sin(age * 4.5) * stretch) * still,
      leftArm: 1.24 * stretch * (still ? 1 : .25),
      rightArm: 1.18 * stretch * (still ? 1 : .25),
      curlDrop: .82 * stretch,
      brow: .55 * stretch + .25 * bounce,
      tail: .2 * (stretch + bounce) * Math.sin(age * 11) * still,
    }
  }
  return { duration, sample }
}
