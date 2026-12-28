import test from 'node:test'
import assert from 'node:assert/strict'
import { createGroom, createScrub, nearBrushZone, nearWashZone } from '../src/groom.js'
import { lips } from '../src/meal.js'
import { createMotion } from '../src/motion.js'

const fresh = () => createMotion({ since: 0, random: () => .5 })
const state = { fun: 84, energy: 75, sleeping: false, hunger: 78, hygiene: 50 }

test('zona mandi dan sikat gigi menerima area yang tepat dan menolak area jauh', () => {
  assert.ok(nearBrushZone(lips.x, lips.y))
  assert.ok(nearBrushZone(lips.x - 140, lips.y + 40))
  assert.equal(nearBrushZone(lips.x, 120), false)
  assert.equal(nearBrushZone(120, lips.y), false)

  assert.ok(nearWashZone({ x: 575, y: 600 }, null))
  assert.ok(nearWashZone({ x: 90, y: 90 }, 'hand'))
  assert.equal(nearWashZone({ x: 80, y: 80 }, null), false)
  assert.equal(nearWashZone({ x: 1120, y: 1180 }, null), false)
})

test('usap sabun membentuk busa, membatasi jumlah busa dan selesai otomatis saat penuh', () => {
  const scrub = createScrub('wash', { random: () => .4 })
  let now = 100
  const cues = []
  let latest
  for (let i = 0; i < 12; i++) {
    now += 120
    latest = scrub.move({ x: 480 + (i % 2 ? 120 : 0), y: 520 + i * 12 }, true, now)
    if (latest.cue) cues.push(latest.cue)
  }
  assert.equal(latest.completed, true)
  assert.equal(latest.progress, 1)
  assert.ok(cues.length >= 2 && cues.every(c => c === 'lather'))
  const snap = scrub.sample(now + 80, false)
  assert.ok(snap.bubbles.length > 0 && snap.bubbles.length <= 44)
  const still = scrub.sample(now + 400, true)
  const stillLater = scrub.sample(now + 900, true)
  assert.equal(still.bubbles[0].x, stillLater.bubbles[0].x)
  const released = scrub.release(now + 100)
  assert.equal(released.commit, true)
  assert.equal(released.progress, 1)
  assert.ok(released.foam.length > 0)
})

test('usap sikat gigi membuka mulut dan batal bersih bila dilepas jauh tanpa menyentuh', () => {
  const miss = createScrub('brush', { random: () => .5 })
  miss.move({ x: 150, y: 120 }, false, 100)
  miss.move({ x: 180, y: 140 }, false, 200)
  const cancelled = miss.release(220)
  assert.equal(cancelled.commit, false)
  assert.equal(cancelled.progress, 0)
  assert.equal(cancelled.foam.length, 0)

  const hit = createScrub('brush', { random: () => .5 })
  const first = hit.move({ x: lips.x - 60, y: lips.y }, true, 100)
  assert.equal(first.onTarget, true)
  assert.ok(hit.sample(120).jaw > .8)
  const second = hit.move({ x: lips.x + 60, y: lips.y }, true, 320)
  assert.equal(second.cue, 'bristle')
  assert.ok(second.progress > .25 && second.progress < 1)
  const done = hit.release(350)
  assert.equal(done.commit, true)
  assert.ok(done.foam.length >= 2)
})

test('animasi mandi dan sikat gigi satu ketuk punya urutan busa, suara dan kilau bilas', () => {
  for (const mode of ['wash', 'brush']) {
    const groom = createGroom({ mode })
    const sounds = new Map()
    let maxBubbles = 0, maxGlints = 0, maxJaw = 0
    for (let t = 0; t <= groom.duration; t += 1 / 60) {
      const f = groom.sample(t, false)
      if (f.cue) sounds.set(f.cue, f.sound)
      maxBubbles = Math.max(maxBubbles, f.bubbles.length)
      maxGlints = Math.max(maxGlints, f.glints.length)
      maxJaw = Math.max(maxJaw, f.jaw)
    }
    const list = [...sounds.values()]
    assert.equal(list.at(-1), 'rinse', mode)
    assert.ok(list.slice(0, -1).every(s => s === (mode === 'brush' ? 'bristle' : 'lather')), mode)
    assert.ok(maxBubbles >= 6, mode)
    assert.ok(maxGlints >= 2, mode)
    assert.equal(maxJaw > .7, mode === 'brush', mode)
    const end = groom.sample(groom.duration, false)
    assert.equal(end.tool, null)
    assert.equal(end.jaw, 0)
  }
})

test('penyelesaian usap penuh langsung membilas busa pemain dengan cepat', () => {
  const carried = [{ x: 540, y: 310, r: 28, vx: 10, vy: -20, tint: 1 }]
  const groom = createGroom({ mode: 'wash', startProgress: 1, foam: carried })
  assert.ok(groom.duration < 1.3)
  const early = groom.sample(.05)
  assert.equal(early.tool, null)
  assert.equal(early.bubbles.length, 1)
  const rinse = groom.sample(.16)
  assert.equal(rinse.cue, 'rinse')
  assert.equal(rinse.sound, 'rinse')
})

test('motion mengikuti sabun dan sikat gigi lalu bersih saat suara atau aksi baru datang', () => {
  const m = fresh()
  m.groom({ mode: 'wash', onTarget: true, progress: .4, jaw: 0, look: { x: 960, y: 660 } })
  const looking = m.sample(220, state)
  assert.ok(looking.eyeX > .7 && looking.eyeY > .4)
  assert.equal(looking.face, 'smile')

  m.groom({ mode: 'brush', onTarget: true, progress: .5, jaw: .84, look: { x: 580, y: 544 } })
  const brushing = m.sample(360, state)
  assert.ok(brushing.jaw > .8)

  m.voice('recording', 400)
  const talking = m.sample(520, state)
  assert.equal(talking.jaw, 0)

  m.voice('idle', 600)
  m.animate('brush', undefined, 620)
  const mid = m.sample(1100, state)
  assert.equal(mid.action, 'brush')
  assert.ok(mid.jaw > .7)
  const settled = m.sample(3200, state)
  assert.equal(settled.action, '')
  assert.equal(settled.jaw, 0)
})
