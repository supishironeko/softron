import test from 'node:test'
import assert from 'node:assert/strict'
import { stepBall, stepBalloon, toss, throwSpeed, petReturn, toyReports } from '../src/toys.js'

const field = { width: 390, top: 17, floor: 606, gravity: 2200 }
const ball = Object.freeze({
  x: 65, y: 300, r: 30, vx: 0, vy: 0, angle: 0, spin: 0, hold: 0, guard: 0, squash: 0, streak: 0,
})
const dt = 1 / 120

test('gravity and rotation use seconds, independent of render cadence', () => {
  const start = Object.freeze({ ...ball, vx: 50, vy: -125, spin: 4 })
  const end = stepBall(start, field, .1)
  assert.equal(end.x, 70)
  assert.equal(end.y, 298.5)
  assert.equal(end.vy, 95)
  assert.equal(end.angle, .4)
  let many = start
  for (let i = 0; i < 12; i++) many = stepBall(many, field, dt)
  for (const k of ['x', 'y', 'vx', 'vy', 'angle']) assert.ok(Math.abs(many[k] - end[k]) < 1e-8)
})

test('wall and floor contacts dissipate energy, squash on impact, then settle', () => {
  const wall = stepBall({ ...ball, x: 359, vx: 650, streak: 2 }, field, dt)
  assert.equal(wall.x, 360)
  assert.ok(wall.vx < 0 && wall.vx > -650 && wall.squash < 0)
  assert.equal(wall.streak, 2)
  let next = stepBall({ ...wall, y: 575, vy: 700 }, field, dt)
  assert.equal(next.y, 576)
  assert.equal(next.streak, 0)
  assert.ok(next.vy < 0 && next.vy > -700 && next.squash > 0)
  for (let i = 0; i < 1200; i++) {
    next = stepBall(next, field, dt)
    assert.ok(next.x >= ball.r && next.x <= field.width - ball.r)
    assert.ok(next.y >= field.top + ball.r && next.y <= field.floor - ball.r)
  }
  assert.equal(next.vy, 0)
  assert.equal(next.vx, 0)
  assert.equal(next.y, field.floor - ball.r)
})

test('the gear corner deflects toys without lowering the central ceiling', () => {
  const phone = { ...field, hud: { left: 0, right: 319, bottom: 70 } }
  const flying = { ...ball, x: 355, y: 100, vy: -250 }
  const impact = stepBall(flying, phone, dt)
  assert.ok(impact.y >= 100 && impact.vy > 0)
  const center = stepBall({ ...flying, x: 175 }, phone, dt)
  assert.ok(center.y < 100 && center.vy < 0)
  const balloon = stepBalloon({ ...flying, x: 289, y: 56, vx: 80 }, phone, dt, 1)
  assert.ok(balloon.x <= 289 && balloon.vx < 0)
})

test('a throw uses recent finger speed, caps extreme flicks and permits a stationary drop', () => {
  const same = { x: 0, y: 0, t: 0 }
  const end = { x: 30, y: -40, t: 200 }
  assert.deepEqual(throwSpeed([same, { ...same, t: 150 }, end], 1400), { vx: 600, vy: -800 })
  assert.deepEqual(throwSpeed([same, { ...end, t: 0 }], 500), { vx: 300, vy: -400 })
  assert.deepEqual(throwSpeed([same, end], 1000), { vx: 0, vy: 0 })
})

test('only a hand holds the ball before returning it and a foot kicks it away', () => {
  const caught = petReturn(ball, { part: 'hand', side: -1 }, field)
  assert.equal(caught.event, 'catch')
  let next = caught.ball
  for (let i = 0; i < 30; i++) next = stepBall(next, field, dt)
  assert.equal(next.y, ball.y)
  assert.equal(next.x, ball.x)
  for (let i = 0; i < 12; i++) next = stepBall(next, field, dt)
  assert.ok(next.y < ball.y && next.x < ball.x)
  const kicked = petReturn(ball, { part: 'foot', side: 1 }, field)
  assert.equal(kicked.event, 'kick')
  assert.ok(kicked.ball.vy < 0 && kicked.ball.vx > 0 && !kicked.ball.hold)
  assert.equal(petReturn(ball, { part: 'belly', side: 1 }, field), null)
})

test('midair assists can build ten headers on short, tall and landscape stages', () => {
  for (const [width, top, floor, headY, radius, r] of [
    [375, 17, 479, 229, 98, 30], [390, 17, 606, 346, 102, 31],
    [844, 13, 292, 136, 61, 24], [1366, 28, 584, 260, 127, 39],
  ]) {
    const scene = { width, top, floor, gravity: (floor - top) * 3.8 }
    const head = { x: width / 2, y: headY, r: radius }
    let current = toss({ ...ball, x: head.x - head.r - 2 * r, y: floor - r, r }, head, scene)
    for (let n = 1; n <= 10; n++) {
      for (let i = 0; i < 200; i++) {
        current = stepBall(current, scene, dt)
        if (!current.guard && Math.hypot(current.x - head.x, current.y - head.y) <= head.r + r * .91) break
      }
      assert.ok(current.y < head.y && current.vy >= 0, 'reaches head on ' + width)
      const side = current.x < head.x ? -1 : 1
      const response = petReturn(current, { part: 'head', side }, scene)
      assert.equal(response.event, 'header')
      assert.equal(response.ball.streak, n)
      current = response.ball
      assert.ok(current.vy < 0)
      while (current.vy < 0) current = stepBall(current, scene, dt)
      current = toss(current, head, scene)
    }
  }
})

test('a balloon rises, drifts, and eventually descends more slowly than a ball', () => {
  let next = { ...ball, vy: -field.gravity * .18 }
  next = stepBalloon(next, field, dt, 0)
  assert.ok(next.y < ball.y)
  for (let i = 1; i < 1200; i++) {
    next = stepBalloon(next, field, dt, dt * i)
    assert.ok(next.y >= field.top + 1.25 * ball.r && next.y <= field.floor - 1.25 * ball.r)
    assert.ok(next.vy < 250)
  }
  assert.notEqual(next.x, ball.x)
  assert.ok(next.y > field.top + 1.25 * ball.r)
})

test('an improved rally survives a toy switch and pause without extra progress in the cooldown', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const log = []
  let now = 0
  const reports = toyReports(event => log.push(event), () => now)
  const tick = ms => { now += ms; t.mock.timers.tick(ms) }
  reports.play('ball', 'header', 1)
  tick(400)
  reports.play('ball', 'header', 6)
  reports.finish(10)
  reports.play('bongo', 'drum', 1)
  tick(2599)
  assert.equal(log.length, 1)
  reports.pause(true)
  tick(5000)
  assert.equal(log.length, 1)
  reports.pause(false)
  assert.deepEqual(log.at(-1), { kind: 'ball', event: 'header', streak: 10 })
  reports.play('balloon', 'pop', 0)
  tick(3000)
  reports.play('bongo', 'drum', 2)
  assert.equal(log.length, 3)
  assert.deepEqual(log.at(-1), { kind: 'bongo', event: 'drum', streak: 2 })
})

test('a final header is delivered at three seconds, except when already reported', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const log = []
  let now = 0
  const reports = toyReports(e => log.push(e.streak), () => now)
  reports.play('ball', 'header', 1)
  reports.finish(2)
  now = 3000
  t.mock.timers.tick(now)
  assert.deepEqual(log, [1, 2])
  now += 3000
  reports.play('ball', 'header', 7)
  reports.finish(7)
  now += 3000
  t.mock.timers.tick(6000)
  assert.deepEqual(log, [1, 2, 7])
})
