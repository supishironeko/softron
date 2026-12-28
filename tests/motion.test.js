import test from 'node:test'
import assert from 'node:assert/strict'
import { createMotion } from '../src/motion.js'

const fresh = () => createMotion({ since: 0, random: () => .5 })
const state = { fun: 80, energy: 70, sleeping: false }
const hand = side => ({ part: 'hand', side, variation: .5 })
const foot = side => ({ part: 'foot', side, variation: .5 })

test('tatapan mendahului gerak kepala, mendahulukan makanan dan kembali ke tengah', () => {
  const m = fresh()
  m.look({ x: 1031, y: 375 }, 0)
  const at = m.sample(75, state)
  assert.ok(at.eyeX > .65 && at.headX / 16 < .4)
  m.food({ x: 100, y: 1100 })
  const food = m.sample(275, state)
  assert.equal(food.face, 'gasp')
  assert.ok(food.eyeX < -.85 && food.eyeY > .9 && food.brow > at.brow)
  m.food(null)
  assert.ok(m.sample(475, state).eyeX > .8)
  for (let t = 2800; t <= 4000; t += 40) m.sample(t, state)
  const still = m.sample(4040, state)
  assert.ok(Math.abs(still.eyeX) < .001 && Math.abs(still.headX) < .1)
})

test('kedipan tidak mengganti ekspresi bibir dan volume jeda menutup rahang', () => {
  const m = fresh()
  m.voice('recording', 1900)
  m.level(.85)
  const listening = m.sample(2100, state)
  assert.equal(listening.speech, null)
  assert.ok(listening.headTilt < -.06)
  m.voice('playing', 2120)
  m.level(.25)
  const quiet = m.sample(2280, state)
  m.level(.91)
  const half = m.sample(2432, state)
  const closed = m.sample(2474, state)
  assert.ok(half.blink > 0 && half.blink < 1 && closed.blink === 1)
  assert.equal(closed.face, 'smile')
  assert.ok(closed.speech > quiet.speech && closed.speech > .89)
  m.level(0)
  assert.equal(m.sample(2580, state).blink, 0)
  assert.ok(m.sample(2740, state).speech < .04)
  m.voice('idle', 2750)
  assert.equal(m.sample(2770, state).speech, null)
})

test('arah elusan membalik kemiringan dan mood mengubah cara menyapa', () => {
  const m = fresh()
  m.stroke({ part: 'head', x: 200, y: 190 })
  assert.ok(m.sample(200, state).headTilt < -.075)
  m.stroke({ part: 'head', x: 940, y: 200 })
  const lean = m.sample(400, state)
  assert.equal(lean.face, 'asleep')
  assert.ok(lean.headTilt > .085)
  assert.equal(m.sample(440, { ...state, fun: 15 }).face, 'smile')
  m.stroke(null)
  m.sample(680, state)
  assert.equal(m.sample(890, state).face, 'happy')
  const wave = energy => {
    const m = fresh()
    m.animate('wave', hand(1), 0)
    return m.sample(730, { ...state, energy })
  }
  assert.equal(wave(10).face, 'smile')
  assert.equal(wave(75).face, 'laugh')
  assert.ok(wave(10).rightArm < wave(75).rightArm)
})

test('sendi mempertahankan posisi saat ketukan menyela lompatan atau lambaian', () => {
  for (const name of ['jump', 'wave']) {
    const m = fresh()
    m.animate(name, hand(-1), 0)
    const before = m.sample(510, state)
    if (name === 'jump') assert.ok(before.height > 195)
    else assert.ok(before.leftWrist > before.rightWrist)
    m.animate('punch', foot(1), 510)
    const start = m.sample(510, state)
    for (const k of ['height', 'headTilt', 'leftArm', 'leftWrist', 'tail']) assert.equal(start[k], before[k])
    const raised = m.sample(820, state)
    assert.ok(raised.rightLift > 70 && raised.leftLift === 0)
    const end = m.sample(2810, state)
    assert.equal(end.action, '')
    assert.equal(end.rightLift, 0)
    assert.equal(end.height, 0)
  }
})

test('mode gerakan ringan menjaga ekspresi dan mengurangi ayunan', () => {
  const sample = reduced => {
    const m = fresh()
    m.animate('punch', foot(-1), 0)
    return m.sample(697, state, reduced)
  }
  assert.equal(sample(true).face, 'down')
  assert.ok(sample(true).leftLift < sample(false).leftLift * .2)
  assert.equal(sample(true).rightLift, 0)
})

test('jari merapat saat memeriksa tangan yang disentuh dan terbuka saat melambai', () => {
  for (const side of [-1, 1]) {
    const m = fresh(), near = side === -1 ? 'leftCurl' : 'rightCurl'
    const far = side === -1 ? 'rightCurl' : 'leftCurl'
    m.animate('punch', hand(side), 0)
    const start = m.sample(105, state)
    const tucked = m.sample(620, state)
    assert.ok(start[near] < .4 && tucked[near] > .85)
    assert.ok(tucked[near] > tucked[far] + .25)
    assert.ok(m.sample(2200, state)[near] < .32)
    m.animate('wave', hand(side), 2200)
    assert.ok(m.sample(2700, state)[near] < .25)
  }
})

test('lirikan mengikuti sisi dan tinggi tangan atau kaki yang ditarik', () => {
  for (const side of [-1, 1]) {
    const m = fresh()
    m.animate('punch', hand(side), 0)
    const palm = m.sample(690, state)
    assert.ok(palm.eyeX * side > .85 && palm.eyeY > 1)
    m.animate('punch', foot(side), 2300)
    const toes = m.sample(2990, state)
    assert.ok(toes.eyeY > palm.eyeY && toes.eyeX * side > .4)
    assert.ok(Math.abs(toes.eyeX) < Math.abs(palm.eyeX))
    assert.equal(toes.face, 'down')
  }
})
