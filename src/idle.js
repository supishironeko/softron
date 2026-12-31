// Small things Softron does when nobody touches him. They only add to the pose,
// so a tap can always interrupt them and the pet still counts as idle.
const { PI, sin } = Math
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const hold = (p, rise, fall) => ease(p / rise) * ease((1 - p) / fall)

export const idleActs = {
  scratch: { duration: 2.9, sample(p, t, side) {
    const up = hold(p, .24, .24), itch = up * sin(t * 21)
    const arm = side < 0 ? 'leftArm' : 'rightArm', wrist = side < 0 ? 'leftWrist' : 'rightWrist'
    return { [arm]: up * 1.62 + .07 * itch, [wrist]: up * .5 + .24 * itch,
      headTilt: side * (.13 * up + .012 * itch), headY: 9 * up, yaw: -side * .3 * up, brow: .3 * up,
      face: up > .3 ? 'smile' : null, blink: p > .42 && p < .66 ? 1 : 0 }
  } },
  hum: { duration: 4.6, sample(p, t) {
    const on = hold(p, .16, .2), beat = sin(t * 4.1)
    return { headTilt: .085 * beat * on, chestX: 9 * beat * on, chestTilt: .025 * beat * on, yaw: .22 * beat * on,
      leftArm: (.16 + .1 * beat) * on, rightArm: (.16 - .1 * beat) * on, tail: .07 * sin(t * 4.1 - .9) * on,
      headY: -5 * on * Math.abs(beat), face: on > .3 ? 'smile' : null, blink: on > .55 ? 1 : 0 }
  } },
  peek: { duration: 3.6, sample(p, t, side) {
    const first = ease(p / .16) * ease((.52 - p) / .14), second = ease((p - .44) / .16) * ease((1 - p) / .16)
    const look = side * (first - second), up = first + second
    return { yaw: look * .85, eyeX: look, eyeY: -.2 * up, headX: look * 17, headTilt: look * .06,
      chestX: look * 10, chestTilt: look * .022, brow: .45 * up, headY: -7 * up }
  } },
  sneeze: { duration: 2.1, sample(p) {
    const build = ease(p / .42) * ease((.56 - p) / .06), burst = ease((p - .53) / .035) * ease((.9 - p) / .3)
    const shake = sin((p - .6) * 46) * burst
    return { headY: -20 * build + 30 * burst, pitch: -.65 * build + .8 * burst, headTilt: .03 * shake, yaw: .22 * shake,
      chestY: -10 * build + 20 * burst, leftArm: .2 * build + .42 * burst, rightArm: .2 * build + .42 * burst,
      jaw: .5 * build, brow: .8 * build - .4 * burst, blink: burst > .12 ? 1 : .55 * build,
      face: burst > .12 ? 'wince' : build > .1 ? 'smile' : null, cue: burst > .5 ? 'sneeze' : null }
  } },
  stretch: { duration: 2.7, sample(p, t) {
    const up = hold(p, .3, .3), tremble = up > .9 ? sin(t * 32) * .012 : 0
    return { leftArm: up * 1.5 + tremble, rightArm: up * 1.42 - tremble, leftCurl: -.2 * up, rightCurl: -.2 * up,
      chestY: -20 * up, headY: -13 * up, headTilt: .05 * sin(p * PI * 2) * up, pitch: -.45 * up, puff: .4 * up,
      jaw: .34 * up, blink: up > .7 ? 1 : 0, brow: .3 * up, tail: .12 * up, face: up > .2 ? 'smile' : null }
  } },
  tail: { duration: 2.8, sample(p, t) {
    const look = hold(p, .22, .24)
    return { yaw: .75 * look, eyeX: look, eyeY: .55 * look, headX: 14 * look, headTilt: .07 * look, chestX: 8 * look,
      tail: .16 * sin(t * 7.4) * look, brow: .35 * look, face: p > .52 && p < .8 ? 'laugh' : null }
  } },
}

// Waits for a quiet moment, then picks something he did not just do.
export function createIdle({ random = Math.random } = {}) {
  let next = 0, act = null, recent = ''
  return {
    reset() { next = 0; act = null },
    sample(now, calm, attentive, mood) {
      if (!calm) { next = 0; act = null; return null }
      if (act) {
        const p = (now - act.start) / (idleActs[act.name].duration * 1000)
        if (p < 1) return { name: act.name, ...idleActs[act.name].sample(p, (now - act.start) / 1000, act.side) }
        act = null
        next = 0
      }
      if (!next) next = now + 9000 + random() * 7000
      if (attentive) next = Math.max(next, now + 3500)
      if (now < next) return null
      const names = Object.keys(idleActs).filter(name => name !== recent && (mood !== 'low' || !['hum', 'tail'].includes(name)))
      const name = names[Math.min(names.length - 1, Math.floor(random() * names.length))]
      recent = name
      act = { name, start: now, side: random() < .5 ? -1 : 1 }
      return null
    },
  }
}
