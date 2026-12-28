// Coordinates are local to the portrait. The snack, lips and gaze share a
// moving reference point even as the pantry closes or the head tilts.
export const lips = { x: 580, y: 544 }
const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
const mix = (from, to, t) => from + (to - from) * t
const pulse = (time, center, span) => ease(1 - Math.abs(time - center) / span)

export function nearMouth(x, y) {
  return Math.hypot((x - lips.x) / 204, (y - lips.y) / 159) <= 1
}

export function createMeal({ id, from, full = false }) {
  const crisp = id === 'apple' || id === 'watermelon'
  const cold = id === 'icecream'
  const twoBites = crisp || id === 'bread' || id === 'pizza'
  const bite = from ? .24 : .59
  const lastBite = bite + (twoBites ? .56 : 0)
  const swallow = lastBite + (cold ? .56 : crisp ? .87 : .76)
  const duration = swallow + (full ? .99 : .71)
  const size = id === 'strawberry' ? 163 : 213
  const sound = cold ? 'sip' : crisp ? 'crunch' : 'bite'

  function sample(age, reduced = false) {
    const first = age - bite, last = age - lastBite, gulp = age - swallow
    const approach = ease(age / bite)
    const retreat = twoBites ? pulse(first, .28, .28) : 0
    const gone = ease((last + .035) / (cold ? .32 : .19))
    const tilt = reduced ? 0 : 1
    const origin = from || { x: lips.x, y: lips.y + 47 + 310 * tilt, size: 0 }
    const snack = gone === 1 ? null : {
      x: mix(origin.x, lips.x, approach) + tilt * (32 * retreat - 18 * Math.sin(approach * Math.PI)),
      y: mix(origin.y, lips.y + 45, approach) + 101 * retreat * tilt - 42 * gone,
      size: mix(origin.size, size, ease(age / (from ? bite : .16))) * (1 - gone),
      angle: tilt * (.24 * retreat - (from ? 0 : .34) * (1 - approach)),
      notch: twoBites ? ease(first / .095) : 0,
    }

    // A lifted jaw closes on contact. Subsequent chews slow and get smaller.
    const open = t => ease((t + .29) / .2) * (1 - ease((t + .01) / (cold ? .34 : .15)))
    const biteOpen = Math.max(open(first), open(last), from ? 1 - ease(age / .14) : 0)
    const chew = cold ? 0 : pulse(last, .24, .113) + .78 * pulse(last, .455, .126)
      + (crisp ? .56 * pulse(last, .675, .126) : 0) + .7 * retreat
    const nod = pulse(first, .069, .13) + (twoBites ? pulse(last, .069, .13) : 0)
    const savor = pulse(gulp, .16, .33)
    const satisfied = full ? pulse(gulp, .46, .5) : 0
    const hands = ease(age / (from ? .24 : .49)) * (1 - ease((last - .08) / .49))
    const cue = t => t >= 0 && t < .2
    return {
      snack,
      jaw: (cold ? .48 : .84) * biteOpen + .16 * chew,
      chew, nod, savor, satisfied, hands,
      blink: Math.max(.86 * nod, savor, cold ? pulse(last, .32, .21) : 0),
      // Each crossing gets its own key, even for a second bite of the same food.
      cue: cue(gulp) ? 'gulp' : cue(first) ? 'first' : twoBites && cue(last) ? 'second' : null,
      sound: gulp >= 0 ? 'gulp' : sound,
    }
  }
  return { duration, sample }
}
