import { createSpring, createTouch } from './warp.js'

// Loose parts trail the skeleton. Everything is driven by how the pose moved since
// the last frame, so every animation gets its follow-through without extra keys.
export function createSoftness() {
  const ears = [
    createSpring({ hertz: 3.1, damping: .2, limit: 36 }),
    createSpring({ hertz: 3.35, damping: .2, limit: 36 }),
  ]
  const hair = createSpring({ hertz: 2.6, damping: .17, limit: 34 })
  const belly = createSpring({ hertz: 3.3, damping: .16, limit: .1 })
  const tail = createSpring({ hertz: 1.7, damping: .3, limit: .13 })
  const touch = createTouch()
  let last = null

  function reset() {
    for (const spring of [...ears, hair, belly, tail]) spring.set(0, 0)
    last = null
  }
  return {
    ears, hair, belly, tail, touch, reset,
    step(pose, dt) {
      const at = {
        x: pose.shift + pose.chestX + pose.headX,
        y: pose.chestY + pose.headY - pose.height,
        tilt: pose.chestTilt + pose.headTilt,
        lift: pose.chestY - pose.height, tail: pose.tail,
      }
      touch.step(dt)
      if (last && dt > 0 && dt < .3) {
        const dx = (at.x - last.x) * .72, dy = (at.y - last.y) * .72, turn = (at.tilt - last.tilt) * .72
        // The same tilt lifts one ear and drops the other.
        ears[0].step(dt, dx + 177 * turn, dy - 403 * turn)
        ears[1].step(dt, dx + 177 * turn, dy + 403 * turn)
        hair.step(dt, dx + 540 * turn, dy * .6)
        belly.step(dt, 0, (at.lift - last.lift) * .0011)
        tail.step(dt, at.tail - last.tail)
      }
      last = at
    },
  }
}
