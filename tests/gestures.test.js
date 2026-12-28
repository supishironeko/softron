import test from 'node:test'
import assert from 'node:assert/strict'
import { bindGestures } from '../src/gestures.js'

const crown = [565, 160], face = [616, 390], belly = [570, 810], tail = [1050, 764]
const hands = [[286, 948], [860, 944]], feet = [[425, 1190], [720, 1190]]

function bind(t) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const win = new EventTarget()
  const doc = Object.assign(new EventTarget(), { defaultView: win, hidden: false })
  const capture = new Set()
  const canvas = Object.assign(new EventTarget(), {
    ownerDocument: doc,
    setPointerCapture: id => capture.add(id),
    hasPointerCapture: id => capture.has(id),
    releasePointerCapture: id => capture.delete(id),
  })
  let ms = 0
  const actions = [], looks = [], strokes = []
  const state = { asleep: false }
  // This fixture only classifies contacts. The moving silhouette is the renderer's job.
  const dispose = bindGestures(canvas, {
    point: event => ({ x: event.clientX, y: event.clientY }),
    hit({ x, y }) {
      if (x < 50) return null
      const part = y < 650 ? 'head' : y > 1050 ? 'foot' : x > 970 ? 'tail'
        : x < 400 || x > 750 ? 'hand' : 'belly'
      return { part, side: x < 575 ? -1 : 1 }
    },
    onLook: pt => looks.push(pt),
    onAction: (action, contact) => actions.push({ action, ...contact }),
    onStroke: pt => strokes.push(pt),
    sleeping: () => state.asleep,
    now: () => ms,
  })
  function emit(type, [clientX, clientY] = face, options = {}) {
    const event = Object.assign(new Event(type, { cancelable: true }), {
      pointerId: 1, button: 0, pointerType: 'touch', isPrimary: true, clientX, clientY, ...options,
    })
    Object.defineProperty(event, 'timeStamp', { value: options.at ?? ms })
    canvas.dispatchEvent(event)
    return event
  }
  function tick(dt) {
    ms += dt
    t.mock.timers.tick(dt)
  }
  function tap(pos, options) {
    emit('pointerdown', pos, options)
    emit('pointerup', pos, options)
  }
  const names = () => actions.map(({ action }) => action)
  t.after(dispose)
  return { emit, tap, tick, dispose, actions, names, strokes, looks, state, capture, doc, win }
}

test('satu ketuk merespons bagian yang dipilih setelah kesempatan ketuk ganda', t => {
  const { tap, tick, names } = bind(t)
  for (const pt of [crown, face, belly, ...hands, ...feet, tail]) {
    const before = names().length
    tap(pt)
    tick(269)
    assert.equal(names().length, before)
    tick(1)
  }
  assert.deepEqual(names(), ['pet', 'poke', 'poke', 'wave', 'wave', 'jump', 'jump', 'dance'])
})

test('ketuk dua kali pada anggota yang sama hanya mengirim punch di lokasi kedua', t => {
  const { tap, tick, emit, actions, strokes } = bind(t)
  for (const [part, pos, side] of [
    ['head', face, 1], ['hand', hands[0], -1], ['hand', hands[1], 1],
    ['foot', feet[0], -1], ['foot', feet[1], 1], ['belly', belly, -1], ['tail', tail, 1],
  ]) {
    const [x, y] = pos
    tap([x - 10, y + 10])
    tick(250)
    emit('pointerdown', pos, { pointerId: 2 })
    tick(60) // The first timer would have fired by now.
    assert.equal(actions.length, 0)
    emit('pointerup', pos, { pointerId: 2 })
    tick(500)
    assert.deepEqual(actions.splice(0), [{ action: 'punch', part, side, x, y }])
  }
  assert.deepEqual(strokes, [])
})

test('ketukan silang, berganti perangkat dan input lambat tetap terpisah', t => {
  const { tap, tick, names } = bind(t)
  tap(hands[0])
  tap(hands[1])
  tap(feet[0])
  tap(feet[1])
  tap(belly)
  tap(belly, { pointerType: 'mouse' })
  tap(belly, { pointerType: 'mouse', at: 350 }) // batched input, no timer tick
  tick(500)
  assert.deepEqual(names(), ['wave', 'wave', 'jump', 'jump', 'poke', 'poke', 'poke'])
})

test('elusan mengikuti jari dan berakhir sekali walau melintasi bagian tubuh', t => {
  const { emit, tick, actions, strokes, looks, capture } = bind(t)
  emit('pointerdown', face)
  assert.equal(capture.has(1), true)
  emit('pointermove', [500, 390])
  emit('pointermove', [405, 410])
  emit('pointermove', [408, 410]) // jitter must not replay the previous sample
  tick(500)
  emit('pointerup', [405, 680])
  assert.deepEqual(strokes, [
    { part: 'head', side: 1, x: 500, y: 390 },
    { part: 'head', side: 1, x: 405, y: 410 },
    null,
  ])
  assert.deepEqual(actions, [{ action: 'pet', part: 'head', side: 1, x: 616, y: 390 }])
  assert.equal(looks.at(-1), null)
  assert.equal(capture.size, 0)
})

test('sampel terakhir yang melewati ambang usap tidak menjadi ketukan', t => {
  const { emit, tick, names } = bind(t)
  emit('pointerdown', face)
  emit('pointermove', [701, 390])
  emit('pointerup', [707, 390])
  tick(500)
  assert.deepEqual(names(), ['pet'])
})

test('sapuan ke atas tetap melompat ketika hanya posisi akhir diterima', t => {
  const { emit, tick, names, strokes } = bind(t)
  emit('pointerdown', belly)
  emit('pointerup', face, { at: 890 })
  tick(1500)
  assert.deepEqual(names(), ['jump'])
  assert.deepEqual(strokes, [])
})

test('sapuan ke atas yang lambat tidak memulai elusan saat melewati batas tahan', t => {
  const { emit, tick, names, strokes } = bind(t)
  emit('pointerdown', belly)
  emit('pointermove', [570, 650])
  tick(470)
  emit('pointermove', [570, 480])
  emit('pointerup', [570, 420])
  assert.deepEqual(names(), ['jump'])
  assert.deepEqual(strokes, [])
})

test('ketuk lalu tahan tetap dua gestur, tanpa pukulan atau elusan ganda', t => {
  const { tap, emit, tick, strokes, names } = bind(t)
  tap(hands[0])
  tick(100)
  emit('pointerdown', hands[0])
  tick(449)
  assert.equal(strokes.length, 0)
  tick(1)
  assert.deepEqual(strokes, [{ part: 'hand', side: -1, x: 286, y: 948 }])
  emit('pointerup', hands[0])
  tick(1000)
  assert.deepEqual(names(), ['wave', 'pet'])
  assert.equal(strokes.at(-1), null)
})

test('area kosong, klik kanan dan sentuhan kedua tidak merebut kendali', t => {
  const { tap, emit, tick, capture, names, looks } = bind(t)
  tap([0, 100])
  tap(belly, { button: 2 })
  emit('pointerdown', hands[1])
  tap(feet[0], { isPrimary: false, pointerId: 2 })
  emit('pointermove', feet[0], { isPrimary: false, pointerId: 2 })
  emit('pointercancel', feet[0], { pointerId: 2 })
  assert.deepEqual([...capture], [1])
  assert.deepEqual(looks, [{ x: 860, y: 944 }])
  emit('pointerup', hands[1])
  emit('lostpointercapture', hands[1])
  tick(500)
  assert.deepEqual(names(), ['wave'])
})

test('kehilangan capture, blur, tab tersembunyi dan panel membersihkan gestur', t => {
  const { tap, emit, tick, dispose, win, doc, capture, names, strokes } = bind(t)
  for (const cancel of [
    () => emit('lostpointercapture'), () => emit('pointercancel'),
    () => win.dispatchEvent(new Event('blur')), dispose.cancel,
    () => { doc.hidden = true; doc.dispatchEvent(new Event('visibilitychange')); doc.hidden = false },
  ]) {
    tap(face)
    emit('pointerdown', face)
    tick(470)
    cancel()
    emit('pointerup', face)
    tick(600)
    assert.equal(capture.size, 0)
    assert.equal(strokes.at(-1), null)
  }
  tap(face)
  dispose.cancel()
  tick(400)
  assert.deepEqual(names(), [])
  tap(feet[0])
  tick(350)
  assert.deepEqual(names(), ['jump'])
})

test('tidur langsung dibangunkan dan tidak meninggalkan ketuk pertama', t => {
  const { tap, state, names, tick, emit } = bind(t)
  state.asleep = true
  tap(face)
  assert.deepEqual(names(), ['wake'])
  state.asleep = false
  tap(face)
  tick(300)
  assert.deepEqual(names(), ['wake', 'poke'])
  assert.equal(emit('keydown', face, { key: ' ' }).defaultPrevented, true)
  emit('keydown', face, { key: ' ', repeat: true })
  state.asleep = true
  emit('keydown', face, { key: 'Enter' })
  assert.deepEqual(names(), ['wake', 'poke', 'pet', 'wake'])
})

test('cleanup melepas listener, capture dan timer yang tertunda', t => {
  const { dispose, tap, emit, tick, win, capture, strokes, names, looks } = bind(t)
  tap(belly)
  emit('pointerdown', belly)
  dispose()
  const count = looks.length
  win.dispatchEvent(new Event('blur'))
  emit('pointerup', belly)
  tap(face)
  emit('keydown', face, { key: 'Enter' })
  tick(1500)
  assert.equal(capture.size, 0)
  assert.equal(looks.length, count)
  assert.deepEqual(names(), [])
  assert.deepEqual(strokes, [])
})
