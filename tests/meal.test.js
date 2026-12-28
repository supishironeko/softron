import test from 'node:test'
import assert from 'node:assert/strict'
import { createMeal, lips, nearMouth } from '../src/meal.js'
import { createMotion } from '../src/motion.js'
import { foods } from '../src/progress.js'

const fresh = () => createMotion({ since: 0, random: () => .5 })
const state = { fun: 84, energy: 75, sleeping: false, hunger: 78 }
const from = { x: 466, y: 560, size: 217 }

test('mulut menerima suapan dari kedua sisi, bukan ketukan di mata atau baju', () => {
  for (const dx of [-160, 0, 160]) assert.ok(nearMouth(lips.x + dx, lips.y + 65))
  for (const [x, y] of [[455, 398], [710, 398], [575, 795], [949, 529]]) {
    assert.equal(nearMouth(x, y), false)
  }
})

test('suapan seret mulai tepat pada posisi dan ukuran saat dilepaskan', () => {
  const drag = createMeal({ id: 'banana', from })
  const tap = createMeal({ id: 'banana' })
  for (const reduced of [false, true]) {
    const initial = drag.sample(0, reduced)
    assert.deepEqual(initial.snack, { ...from, notch: 0, angle: 0 })
    assert.ok(initial.jaw > .72)
    assert.ok(drag.sample(.24, reduced).jaw > .72)
    assert.equal(drag.sample(.24, reduced).cue, 'first')
    assert.equal(tap.sample(.24, reduced).cue, null)
  }
  assert.ok(tap.sample(.06).snack.y > tap.sample(.41).snack.y)
  assert.equal(tap.sample(.59).cue, 'first')
  assert.equal(tap.sample(.8).snack, null)
})

test('setiap makanan punya urutan gigitan, kunyahan dan telan yang sesuai', () => {
  for (const { id } of foods) {
    const meal = createMeal({ id })
    const sounds = new Map()
    let maxChew = 0, bitten = false
    for (let t = 0; t < meal.duration; t += 1 / 60) {
      const frame = meal.sample(t)
      if (frame.cue) sounds.set(frame.cue, frame.sound)
      if (frame.snack?.notch === 1) bitten = true
      maxChew = Math.max(maxChew, frame.chew)
      assert.ok(frame.jaw >= 0 && frame.jaw <= 1)
      if (frame.cue === 'gulp') {
        assert.equal(frame.snack, null)
        assert.equal(frame.jaw, 0)
      }
    }
    const hard = ['apple', 'watermelon'].includes(id)
    const twice = hard || ['pizza', 'bread'].includes(id)
    const bite = hard ? 'crunch' : id === 'icecream' ? 'sip' : 'bite'
    assert.deepEqual([...sounds.values()], twice ? [bite, bite, 'gulp'] : [bite, 'gulp'], id)
    assert.equal(bitten, twice, id)
    assert.equal(maxChew > .8, id !== 'icecream', id)
    assert.equal(meal.sample(meal.duration).hands, 0)
  }
})

test('mata dan rahang mengikuti seretan, kenyang menutup mulut tanpa mengunyah', () => {
  const m = fresh()
  m.food({ x: 95, y: 600, near: false })
  assert.ok(m.sample(180, state).eyeX < -.9)
  m.food({ x: 1030, y: 780, near: false })
  const right = m.sample(380, state)
  assert.ok(right.eyeX > .9 && right.eyeY > .9)
  m.food({ ...lips, near: true })
  const ready = m.sample(520, state)
  assert.ok(ready.jaw > .75)
  const full = { ...state, hunger: 100 }
  assert.equal(m.sample(720, full).jaw, 0)
  m.food(null)
  m.animate('full', undefined, 730)
  const no = m.sample(1240, full)
  assert.ok(no.fold > .5 && no.blink > .85)
  assert.equal(no.meal, null)
  assert.equal(no.jaw, 0)
  assert.equal(m.sample(2500, full).fold, 0)
})

test('suapan terakhir membuat tangan ke perut, lalu pose kembali tenang', () => {
  const m = fresh()
  m.animate('eat', { id: 'banana', full: true }, 0)
  const stuffed = m.sample(1810, state)
  assert.ok(stuffed.fold > .55)
  assert.ok(stuffed.meal.satisfied > .9)
  assert.equal(stuffed.meal.snack, null)
  const rest = m.sample(2500, state)
  assert.equal(rest.meal, null)
  assert.equal(rest.fold, 0)
  assert.equal(rest.action, '')
})

test('suara dan sentuhan baru menghentikan sisa suapan tanpa mengulang efek', () => {
  for (const interrupt of ['voice', 'pet']) {
    const m = fresh()
    m.animate('eat', { id: 'apple' }, 0)
    const atBite = m.sample(600, state)
    assert.equal(atBite.meal.cue, 'first')
    if (interrupt === 'voice') m.voice('recording', 620)
    else m.animate('pet', { part: 'head', side: 1 }, 620)
    assert.equal(m.sample(620, state).fold, atBite.fold)
    for (const ms of [790, 1190, 2050]) {
      const pose = m.sample(ms, state)
      assert.equal(pose.meal, null)
      assert.equal(pose.fold, 0)
    }
  }
})
