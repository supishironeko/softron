import test from 'node:test'
import assert from 'node:assert/strict'
import { createSleep, createWake, drowsiness, sampleDrowsy, sampleMoodIdle, sampleSleeping } from '../src/rest.js'
import { createMotion } from '../src/motion.js'

const fresh = () => createMotion({ since: 0, random: () => .5 })

test('drowsiness skala halus di bawah energi 30 dan nol di atasnya', () => {
  assert.equal(drowsiness(100), 0)
  assert.equal(drowsiness(30), 0)
  assert.ok(drowsiness(20) > 0 && drowsiness(20) < 1)
  assert.equal(drowsiness(5), 1)
  assert.equal(drowsiness(0), 1)
  assert.equal(sampleDrowsy(3, 50), null)
})

test('rasa kantuk menampilkan kelopak setengah tertutup dan menguap berkala, tenang saat reduced', () => {
  const peak = sampleDrowsy(3.05, 8, false)
  assert.ok(peak.level > .8)
  assert.ok(peak.jaw > .5)
  assert.ok(peak.blink > .75)

  const calm = sampleDrowsy(0.5, 10, false)
  assert.ok(calm.blink >= .24 && calm.blink <= .75)
  assert.equal(calm.jaw, 0)

  const reduced = sampleDrowsy(3.05, 8, true)
  assert.equal(reduced.jaw, 0)
  assert.ok(reduced.blink >= .24 && reduced.blink <= .75)
})

test('animasi tidur menguap dulu dengan cue suara lalu tenang tertidur', () => {
  const sleep = createSleep()
  const yawnCue = sleep.sample(.18)
  assert.equal(yawnCue.cue, 'yawn')
  assert.equal(yawnCue.sound, 'yawn')
  const midYawn = sleep.sample(.38)
  assert.ok(midYawn.jaw > .65)
  assert.equal(midYawn.asleep, false)
  const settled = sleep.sample(1.6)
  assert.equal(settled.asleep, true)
  assert.equal(settled.jaw, 0)
  assert.ok(settled.rest > .9)
})

test('animasi bangun menggeliat dengan lengan terangkat, beda saat segar vs masih mengantuk', () => {
  const rested = createWake({ energy: 100 })
  const groggy = createWake({ energy: 35 })

  const early = rested.sample(.1)
  assert.equal(early.face, 'asleep')
  const stretch = rested.sample(.82)
  assert.equal(stretch.face, 'laugh')
  assert.ok(stretch.leftArm > 1.0 && stretch.rightArm > 1.0)
  assert.equal(stretch.jaw, 0)
  const bounce = rested.sample(1.32)
  assert.ok(bounce.height > 20)

  const groggyStretch = groggy.sample(.82)
  assert.equal(groggyStretch.face, 'smile')
  assert.ok(groggyStretch.jaw > .3)
  assert.ok(groggyStretch.leftArm < stretch.leftArm)
  assert.equal(groggy.sample(1.32).height, 0)
})

test('tidur dalam punya napas pelan dan gerakan mimpi lembut tanpa melompat', () => {
  const a = sampleSleeping(1.0, false)
  const b = sampleSleeping(2.8, false)
  assert.notEqual(a.chestY, b.chestY)
  assert.ok(a.headTilt > .1 && a.headTilt < .24)
  const still = sampleSleeping(4.9, true)
  assert.equal(still.headX, 0)
})

test('motion menampilkan kantuk saat energi rendah, tidur penuh dan geliat bangun yang mulus', () => {
  const m = fresh()
  const drowsyPose = m.sample(3050, { fun: 80, energy: 10, sleeping: false })
  assert.equal(drowsyPose.face, 'smile')
  assert.ok(drowsyPose.jaw > .5)
  assert.ok(drowsyPose.blink > .7)

  m.animate('sleep', undefined, 3200)
  const yawning = m.sample(3580, { fun: 80, energy: 10, sleeping: true })
  assert.equal(yawning.action, 'sleep')
  assert.ok(yawning.jaw > .5)
  const snoozing = m.sample(5500, { fun: 80, energy: 100, sleeping: true })
  assert.equal(snoozing.face, 'asleep')
  assert.equal(snoozing.action, '')

  m.animate('wake', { energy: 100 }, 5600)
  const waking = m.sample(6420, { fun: 80, energy: 100, sleeping: false })
  assert.equal(waking.action, 'wake')
  assert.equal(waking.face, 'laugh')
  assert.ok(waking.leftArm > .7)
  const awake = m.sample(7600, { fun: 80, energy: 100, sleeping: false })
  assert.equal(awake.action, '')
  assert.equal(awake.face, 'happy')
})

test('perilaku tenang alami menyesuaikan kondisi lapar, kotor, dan bugar tanpa gerak berlebih saat reduced', () => {
  const hungry = sampleMoodIdle(4.1, { hunger: 12, hygiene: 80, fun: 80, energy: 80, sleeping: false }, false)
  assert.equal(hungry.kind, 'hungry')
  assert.ok(hungry.fold > .3 && hungry.eyeY > .4)

  const dirty = sampleMoodIdle(4.6, { hunger: 80, hygiene: 15, fun: 80, energy: 80, sleeping: false }, false)
  assert.equal(dirty.kind, 'dirty')
  assert.ok(dirty.brow > .2)

  const thriving = sampleMoodIdle(5.2, { hunger: 90, hygiene: 90, fun: 90, energy: 90, sleeping: false }, false)
  assert.equal(thriving.kind, 'thriving')
  assert.ok(thriving.brow > .15)

  assert.equal(sampleMoodIdle(4.1, { hunger: 12, hygiene: 80, fun: 80, energy: 80, sleeping: false }, true), null)
  assert.equal(sampleMoodIdle(4.1, { hunger: 12, hygiene: 80, fun: 80, energy: 10, sleeping: false }, false), null)
})
