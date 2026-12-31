import { createGroom } from './groom.js'
import { createMeal } from './meal.js'
import { reflexDuration, sampleReflex } from './reflex.js'
import { createSleep, createWake, sampleDrowsy, sampleMoodIdle, sampleSleeping } from './rest.js'

const durations = {
  pet: 1.35, poke: .82, jump: 1.18, full: 1.55, wash: 2.3, sleep: 1.85,
  wake: 1.65, dance: 4.5, toilet: 2, brush: 2.2, dress: 1.05, wave: 1.78, reward: 1.45,
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const { PI, sin } = Math
const follow = (x, target, dt, lag) => target + (x - target) * Math.exp(-dt / lag)
const joints = ['headX','headY','headTilt','chestX','chestY','chestTilt','leftArm','rightArm',
  'leftWrist','rightWrist','fold','leftCurl','rightCurl','leftLeg','rightLeg','leftLift','rightLift','tail','height','shift']

// Time-based, so that easing has the same feel at 20 and 120 frames per second.
export function createMotion({ random = Math.random, since = performance.now() } = {}) {
  let action = '', contact, start = since, duration = 0, previous, last, lastTime = since
  let meal, groom, restAnim, liveGroom, stroke, look, lookAt = -Infinity, food, volume = 0, voice = 'idle'
  let eyeX = 0, eyeY = 0, turn = 0, nod = 0, talk = 0, listen = 0, touch = 0
  let caress = 0, blinkAt = since + 2400, secondBlink = false
  function animate(name, detail, now) {
    previous = last
    action = name
    start = now
    contact = detail
    meal = name === 'eat' ? createMeal(detail) : null
    groom = name === 'wash' || name === 'brush' ? createGroom({ mode: name, ...(detail || {}) }) : null
    restAnim = name === 'sleep' ? createSleep() : name === 'wake' ? createWake(detail || {}) : null
    liveGroom = null
    duration = name === 'punch' ? reflexDuration(detail.part, detail.variation)
      : meal?.duration || groom?.duration || restAnim?.duration || durations[name] || 0
  }

  function sample(now, state, reduced) {
    const t = (now - since) * .001, dt = clamp((now - lastTime) * .001, 0, .2)
    lastTime = now
    const age = Math.max(0, (now - start) * .001)
    const a = age < duration ? action : ''
    const p = a ? age / duration : 0
    const wave = sin(p * PI), ripple = sin(p * PI * 4) * wave
    const side = contact?.side || -1
    const sleeping = state.sleeping
    const sleepFrame = a === 'sleep' && restAnim ? restAnim.sample(age, reduced) : null
    const wakeFrame = a === 'wake' && restAnim ? restAnim.sample(age, reduced) : null
    const slumber = sleeping && !sleepFrame ? sampleSleeping(t, reduced) : null
    const drowsy = !sleeping && !a && !food && !liveGroom && !stroke && voice === 'idle'
      ? sampleDrowsy(t, state.energy, reduced) : null
    const moodIdle = !sleeping && !a && !food && !liveGroom && !stroke && voice === 'idle' && !drowsy
      ? sampleMoodIdle(t, state, reduced) : null
    const rest = sleeping ? (sleepFrame ? sleepFrame.rest : 1) : (wakeFrame ? wakeFrame.rest : 0)
    const breathe = sin(t * (sleeping ? 1.55 : drowsy ? 1.9 : 2.45)) + .17 * sin(t * (sleeping ? 3.1 : 4.7))
    const reflex = a === 'punch' ? sampleReflex(contact.part, side, age, contact.variation) : null
    const eating = a === 'eat' ? meal.sample(age, reduced) : null
    const grooming = (a === 'wash' || a === 'brush') && groom ? groom.sample(age, reduced) : null
    const groomTarget = liveGroom?.look || (grooming?.tool
      ? (grooming.mode === 'brush' ? { x: 580, y: 544 } : grooming.tool) : null)
    const target = food || groomTarget || stroke || (eating ? eating.snack : now - lookAt < 2800 ? look : null)
    const x = target ? clamp((target.x - 575) / 456, -1, 1) : 0
    const y = target ? clamp((target.y - 375) / (eating || food || groomTarget ? 295 : 515), -1, 1) : 0
    const moving = !sleeping && !reflex
    const glanceAtHand = contact?.part === 'hand' && (reflex?.face === 'left' || reflex?.face === 'right')
    const glanceAtFoot = contact?.part === 'foot' && reflex?.face === 'down'
    const glanceX = glanceAtHand ? side : glanceAtFoot ? side * .5 : 0
    const glanceY = glanceAtHand ? 1.24 : glanceAtFoot ? 1.85 : 0
    const strokeSide = stroke ? clamp((stroke.x - 575) / 330, -1, 1) : side
    caress = follow(caress, strokeSide, dt, .115)
    eyeX = follow(eyeX, moving ? x : glanceX, dt, .062)
    eyeY = follow(eyeY, moving ? y : glanceY, dt, .071)
    turn = follow(turn, moving ? x : 0, dt, .19)
    nod = follow(nod, moving ? y : 0, dt, .21)
    touch = follow(touch, stroke ? 1 : 0, dt, .11)
    listen = follow(listen, voice === 'recording' || voice === 'requesting' ? 1 : 0, dt, .18)
    const level = voice === 'playing' ? volume : 0
    talk = follow(talk, level, dt, level > talk ? .026 : .071)

    const pose = {
      action: a, p, age, rest, height: 0, shift: 0, fold: 0, meal: eating, groom: grooming,
      restCue: sleepFrame?.cue || null, restSound: sleepFrame?.sound || null, jaw: 0,
      headX: turn * 16 + (slumber?.headX || 0),
      headY: slumber ? slumber.headY : -breathe * 5 + nod * 11 + rest * 38,
      headTilt: slumber ? slumber.headTilt : .022 * sin(t * 1.37) + turn * .082 + rest * .14,
      chestX: 3 * sin(t * 1.05),
      chestY: slumber ? slumber.chestY : -breathe * 6 + rest * 112,
      chestTilt: slumber ? slumber.chestTilt : .008 * sin(t * 1.31),
      leftArm: -.235 + (slumber ? slumber.armDrift : .04 * sin(t * 2.45 - 1)),
      rightArm: -.235 + (slumber ? slumber.armDrift : .04 * sin(t * 2.45 + 1)),
      leftWrist: .04 * sin(t * 2.45 - 1.4), rightWrist: .04 * sin(t * 2.45 + .65),
      leftCurl: slumber ? .23 + slumber.curl : .23 + .08 * sin(t * 2.45 - 1.8) + .39 * rest,
      rightCurl: slumber ? .23 + slumber.curl : .23 + .08 * sin(t * 2.45 + .3) + .39 * rest,
      leftLeg: rest * .07, rightLeg: rest * .07, leftLift: 0, rightLift: 0,
      tail: slumber ? slumber.tail : (sin(t * 1.85) * .087 + .025 * sin(t * 3.22)) * (drowsy ? drowsy.tailScale : 1),
      face: 'happy', eyeX, eyeY, blink: 0, speech: voice === 'playing' ? talk : null,
      brow: .17 * sin(t * 1.9) + .36 * listen + .28 * Math.abs(eyeX),
    }
    if (reflex) {
      for (const k of joints) pose[k] += reflex[k] || 0
      pose.face = reflex.face
      // Hands settle after the shoulder. The supporting hand stays quieter.
      const jerk = sin(age * 22) * Math.exp(-age * 3.8)
      pose.leftWrist += .28 * reflex.leftArm + (side < 0 ? .43 : .2) * jerk
      pose.rightWrist += .28 * reflex.rightArm + (side > 0 ? .43 : .2) * jerk
      // Open the fingers at contact, then cup the startled hand as it comes back.
      const tuck = smooth((age - .14) / .19) * smooth((.78 - p) / .27)
      for (const dir of [-1, 1]) {
        const hurt = contact.part === 'hand' && dir === side
        const curl = dir < 0 ? 'leftCurl' : 'rightCurl'
        pose[curl] += tuck * (hurt ? .79 : contact.part === 'foot' ? -.13 : .32) - .13 * Math.max(0, jerk)
      }
    } else if (a === 'wave') {
      const shy = state.fun < 30 || state.energy < 20
      const w = sin(p * PI * (shy ? 5 : 7))
      const reach = smooth(p / .2) * smooth((1 - p) / .26) * (shy ? .74 : 1)
      pose[side < 0 ? 'leftArm' : 'rightArm'] += reach * (1.36 + .23 * w)
      pose[side < 0 ? 'leftWrist' : 'rightWrist'] += reach * (.28 + .28 * sin(p * PI * 7 - .82))
      pose[side < 0 ? 'leftCurl' : 'rightCurl'] = .15 + .33 * (1 - reach) + .1 * sin(p * PI * 7 - 1.34)
      pose.chestX -= side * 17 * wave
      pose.headTilt += side * .12 * wave
      pose.brow += .8 * wave
      pose.face = shy ? 'smile' : p > .34 && p < .53 ? 'laugh' : 'happy'
    } else if (a === 'pet' || touch > .03) {
      const pressure = Math.max(wave, touch)
      const lean = caress
      pose.face = state.fun < 30 ? 'smile' : (p > .64 || stroke?.part === 'head' ? 'asleep' : 'laugh')
      pose.headTilt += lean * .145 * pressure + .042 * ripple
      pose.headX += lean * pressure * 14
      pose.headY += pressure * (stroke?.part === 'head' ? 21 : -8)
      pose.chestY += pressure * 9
      pose.leftArm += pressure * (lean < 0 ? .42 : .2)
      pose.rightArm += pressure * (lean > 0 ? .42 : .2)
      pose.tail += .2 * pressure * sin(t * 7)
    } else if (a === 'poke') {
      pose.face = p < .48 ? 'gasp' : 'laugh'
      pose.headTilt -= .12 * side * wave
      pose.chestY += 20 * ripple
      pose.leftArm += .23 * wave
      pose.rightArm += .23 * wave
    } else if (a === 'jump' || a === 'reward') {
      // Compress, launch, free flight, then let the knees absorb the landing.
      const flight = clamp((p - .145) / .64)
      const loft = 4 * flight * (1 - flight)
      const squat = sin(PI * clamp(p / .145)) + .82 * sin(PI * clamp((p - .785) / .215))
      pose.height = (a === 'jump' ? 202 : 101) * loft
      pose.chestY += squat * 38
      pose.headY += squat * 14 - loft * 6
      pose.leftArm += loft * 1.47
      pose.rightArm += loft * 1.32
      pose.leftCurl *= 1 - .85 * loft
      pose.rightCurl *= 1 - .85 * loft
      pose.leftLeg += .31 * loft
      pose.rightLeg += .42 * loft
      pose.tail += .17 * ripple
      pose.face = loft > .28 ? 'laugh' : p < .145 ? 'smile' : 'happy'
    } else if (wakeFrame) {
      pose.face = wakeFrame.face
      pose.blink = wakeFrame.blink
      pose.jaw = wakeFrame.jaw
      pose.height = wakeFrame.height
      pose.chestY += wakeFrame.chestY
      pose.headY += wakeFrame.headY
      pose.headTilt += wakeFrame.headTilt
      pose.leftArm += wakeFrame.leftArm
      pose.rightArm += wakeFrame.rightArm
      pose.leftCurl *= 1 - wakeFrame.curlDrop
      pose.rightCurl *= 1 - wakeFrame.curlDrop
      pose.brow += wakeFrame.brow
      pose.tail += wakeFrame.tail
    } else if (sleepFrame) {
      pose.face = sleepFrame.asleep ? 'asleep' : 'smile'
      pose.jaw = sleepFrame.jaw
      pose.blink = sleepFrame.blink
      pose.headY += sleepFrame.headY
      pose.headTilt = sleepFrame.headTilt
      pose.leftArm += sleepFrame.armStretch
      pose.rightArm += sleepFrame.armStretch
      pose.brow += sleepFrame.brow
    } else if (a === 'dance') {
      const beat = sin(p * PI * 12) * wave
      pose.shift = 44 * beat
      pose.height = 38 * beat ** 2
      pose.headTilt += .16 * beat
      pose.chestTilt += .08 * beat
      pose.leftArm += wave - .68 * beat
      pose.rightArm += wave + .68 * beat
      pose.leftLeg += .42 * Math.max(0, -beat)
      pose.rightLeg += .42 * Math.max(0, beat)
      pose.tail -= .15 * beat
      if (beat > .2) pose.face = 'laugh'
    } else if (eating) {
      const { jaw, chew, hands, nod, savor, satisfied, blink } = eating
      pose.face = 'smile'
      pose.jaw = jaw
      pose.blink = blink
      pose.brow += .66 * jaw - .26 * savor
      pose.headY += 15 * nod - 9 * chew - 15 * savor + 9 * satisfied
      pose.headTilt += .038 * chew * sin(age * 13) + .078 * satisfied
      pose.chestY += 10 * nod - 8 * savor + 11 * satisfied
      pose.tail += .15 * wave * sin(age * 6)
      pose.fold = hands * .98 + satisfied * .61
      pose.leftWrist += .09 * chew
      pose.rightWrist -= .09 * chew
      pose.leftCurl += .4 * hands + .24 * satisfied
      pose.rightCurl += .4 * hands + .24 * satisfied
    } else if (a === 'full') {
      // A gentle shake of the head and both palms on a full tummy.
      pose.face = 'smile'
      pose.blink = smooth((p - .18) / .1) * smooth((.5 - p) / .12)
      pose.fold = .63 * smooth(p / .31) * smooth((1 - p) / .35)
      pose.headX += 29 * ripple
      pose.headTilt += .105 * ripple
      pose.headY += 14 * wave
      pose.chestY += 11 * wave
      pose.brow += .46 * wave
      pose.tail -= .11 * wave
    } else if (grooming) {
      const { mode, scrub, rinse, wiggle, jaw, blink } = grooming
      pose.jaw = jaw
      pose.blink = Math.max(pose.blink, blink)
      if (mode === 'brush') {
        pose.face = rinse > .12 ? 'laugh' : scrub > .05 ? 'smile' : 'happy'
        pose.headTilt += .06 * wiggle
        pose.headY += 8 * scrub - 10 * rinse
        pose.brow += .35 * scrub + .5 * rinse
        pose.leftArm += .28 * scrub + .55 * rinse
        pose.rightArm += .28 * scrub + .55 * rinse
        pose.tail += .14 * rinse * sin(age * 11)
      } else {
        pose.face = rinse > .15 ? 'laugh' : scrub > .25 ? 'smile' : 'happy'
        pose.headTilt += .11 * wiggle
        pose.headX += 14 * wiggle
        pose.headY += 10 * scrub - 12 * rinse
        pose.chestTilt += .05 * wiggle
        pose.chestY += 8 * scrub - 8 * rinse
        pose.leftArm += .34 * scrub + .62 * rinse + .22 * wiggle
        pose.rightArm += .34 * scrub + .62 * rinse - .22 * wiggle
        pose.tail += .18 * (scrub + rinse) * sin(age * 10)
      }
    } else if (a === 'toilet') {
      pose.face = 'smile'
      pose.chestY += 90 * wave
    } else if (a === 'dress') {
      pose.headTilt += .13 * ripple
      pose.chestTilt -= .08 * ripple
      pose.leftArm += .5 * wave
      pose.rightArm += .5 * wave
    }
    if (listen > .001) {
      pose.headTilt -= .135 * listen
      pose.headY += (4 + 9 * volume) * listen
      pose.leftArm += .35 * listen
      pose.tail -= .08 * listen
    }
    if (voice === 'recording' || voice === 'requesting') pose.face = 'smile'
    if (voice === 'playing') {
      pose.face = 'smile'
      pose.headY -= 15 * talk
      pose.headTilt += .045 * sin(t * 7) * talk
      pose.brow += .6 * talk
      pose.leftArm += .23 * talk
      pose.rightArm += .32 * talk
    }
    if (food) {
      const hungry = state.hunger !== 100
      pose.face = hungry && !food.near ? 'gasp' : 'smile'
      pose.jaw = hungry && food.near ? .8 : 0
      pose.brow += hungry ? .42 : .16
      pose.headY += hungry && food.near ? 9 : 0
    }
    if (liveGroom && !sleeping) {
      const active = liveGroom.onTarget ? 1 : 0
      const sway = sin(t * (liveGroom.mode === 'brush' ? 14 : 9)) * active
      if (liveGroom.mode === 'brush') {
        pose.face = 'smile'
        pose.jaw = Math.max(pose.jaw, liveGroom.jaw)
        pose.brow += .32 * active + .15
        pose.headY += 6 * active
        pose.headTilt += .045 * sway
        pose.leftArm += .22 * active
        pose.rightArm += .22 * active
      } else {
        pose.face = active ? (liveGroom.progress > .55 ? 'laugh' : 'smile') : 'happy'
        pose.headTilt += .09 * sway
        pose.headX += 10 * sway
        pose.chestTilt += .04 * sway
        pose.leftArm += .35 * active + .16 * sway
        pose.rightArm += .35 * active - .16 * sway
        pose.tail += .16 * active * sin(t * 9)
        pose.brow += .35 * active
      }
    }
    if (drowsy) {
      pose.face = 'smile'
      pose.jaw = Math.max(pose.jaw, drowsy.jaw)
      pose.blink = Math.max(pose.blink, drowsy.blink)
      pose.headY += drowsy.headY
      pose.headTilt += drowsy.headTilt
      pose.chestY += drowsy.chestY
      pose.brow += drowsy.brow
      pose.leftArm += drowsy.armLift
      pose.rightArm += drowsy.armLift
    } else if (moodIdle) {
      if (moodIdle.face) pose.face = moodIdle.face
      pose.fold = Math.max(pose.fold, moodIdle.fold)
      pose.headY += moodIdle.headY
      pose.headTilt += moodIdle.headTilt
      pose.eyeY = clamp(pose.eyeY + moodIdle.eyeY, -1, 1.2)
      pose.brow += moodIdle.brow
      pose.tail += moodIdle.tail
    }
    if (sleeping && !sleepFrame) pose.face = 'asleep'

    if (now > blinkAt + 165) {
      secondBlink = !secondBlink && random() < .13
      blinkAt = now + (secondBlink ? 115 : 2100 + random() * 3400)
    }
    const blink = now - blinkAt
    if (blink >= 0 && blink < 165 && !reflex && !sleeping) {
      pose.blink = Math.max(pose.blink, smooth(blink / 64) * smooth((165 - blink) / 84))
    }

    // Blend from the last displayed pose when another action interrupts this one.
    const blend = previous ? smooth(age / (reflex ? .094 : .14)) : 1
    if (blend === 1) previous = null
    for (const k of joints) {
      if (reduced) {
        const restValue = k.endsWith('Arm') ? -.235 : k === 'chestY' ? rest * 112 : 0
        pose[k] = restValue + (pose[k] - restValue) * .13
      }
      if (previous) pose[k] = previous[k] + blend * (pose[k] - previous[k])
    }
    last = pose
    return pose
  }

  return {
    animate, sample,
    stroke(value) { stroke = value },
    look(value, now) { look = value; lookAt = now },
    food(value) { food = value },
    groom(value) { liveGroom = value },
    voice(value, now) {
      voice = value
      if (value !== 'idle') {
        liveGroom = null
        animate('', null, now)
      }
      if (value === 'idle') volume = 0
    },
    level(value) { volume = clamp(value) },
  }
}
