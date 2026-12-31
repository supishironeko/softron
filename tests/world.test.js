import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { festive, rooms, skyAt, weatherAt, roomLight, roomAfter, roomPicture, swipeStep, windowFrame } from '../src/world.js'

test('langit berubah menurut jam lokal, termasuk sesudah tengah malam', () => {
  const sky = (h, m = 0) => skyAt(new Date(2026, 11, 31, h, m))
  assert.equal(sky(4, 59), 'night')
  assert.equal(sky(5), 'morning')
  assert.equal(sky(9, 59), 'morning')
  assert.equal(sky(10), 'day')
  assert.equal(sky(16, 59), 'day')
  assert.equal(sky(17), 'sunset')
  assert.equal(sky(18, 59), 'sunset')
  assert.equal(sky(19), 'night')
  assert.equal(sky(24), 'night')
})

test('kembang api hanya pada malam pergantian tahun', () => {
  assert.equal(festive(new Date(2026, 11, 31, 20)), true)
  assert.equal(festive(new Date(2027, 0, 1, 0, 5)), true)
  assert.equal(festive(new Date(2026, 11, 30, 23, 59)), false)
  assert.equal(festive(new Date(2027, 0, 2)), false)
})

test('cuaca stabil dalam satu periode dan berganti sepanjang hari', () => {
  const seen = new Set()
  for (let minute = 0; minute < 1440; minute += 5) {
    const start = new Date(2026, 11, 31, 0, minute)
    const weather = weatherAt(start)
    assert.equal(weatherAt(new Date(+start + 299999)), weather)
    seen.add(weather)
  }
  assert.deepEqual([...seen].sort(), ['clear', 'cloudy', 'rain'])
})

test('cahaya Softron selalu valid dan bayangan meningkat ketika mendung atau hujan', () => {
  for (const sky of ['morning', 'day', 'sunset', 'night']) {
    const values = ['clear', 'cloudy', 'rain'].map(weather => roomLight(sky, weather))
    for (const { key, fill, amount } of values) {
      assert.match(key, /^#[0-9a-f]{6}$/)
      assert.match(fill, /^#[0-9a-f]{6}$/)
      assert.ok(amount >= 0 && amount <= 1)
    }
    assert.ok(values[0].amount < values[1].amount && values[1].amount < values[2].amount)
  }
})

test('pindah ruang berputar ke dua arah dengan urutan yang sama', () => {
  assert.deepEqual(rooms.map(r => r.id), ['home', 'kitchen', 'bath', 'garden'])
  assert.equal(roomAfter('home', -1), 'garden')
  assert.equal(roomAfter('garden', 1), 'home')
  for (const { id } of rooms) {
    assert.equal(roomAfter(roomAfter(id, 1), -1), id)
    assert.equal(roomAfter(roomAfter(id, -1), 1), id)
  }
})

test('pemilihan gambar malam dan tegak memakai aset yang tepat', () => {
  for (const id of ['kitchen', 'bath', 'garden']) {
    assert.equal(roomPicture(id, 'morning', false), `rooms/${id}.webp`)
    assert.equal(roomPicture(id, 'sunset', true), `rooms/${id}-tall.webp`)
    assert.equal(roomPicture(id, 'night', false), `rooms/${id}-night.webp`)
    assert.equal(roomPicture(id, 'night', true), `rooms/${id}-night-tall.webp`)
  }
  assert.equal(roomPicture('home', 'day', false), null)
  assert.equal(roomPicture('home', 'night', true), null)
})

test('hanya usapan mendatar yang cukup panjang dapat mengganti ruang', () => {
  assert.equal(swipeStep(40, 3, 375), 0)
  assert.equal(swipeStep(65, 0, 1366), 0)
  assert.equal(swipeStep(110, 120, 390), 0)
  assert.equal(swipeStep(0, -215, 844), 0)
  assert.equal(swipeStep(-60, 12, 390), 1)
  assert.equal(swipeStep(123, -10, 1366), -1)
})

test('ukuran setiap latar sesuai rumah awal dan tidak melebihi 260 kB', () => {
  for (const { id } of rooms.slice(1)) {
    for (const sky of ['day', 'night']) {
      for (const tall of [false, true]) {
        const file = roomPicture(id, sky, tall)
        const bytes = readFileSync(new URL('../public/' + file, import.meta.url))
        assert.ok(bytes.length <= 260000, file)
        // These opaque lossy WebPs store width and height in the VP8 frame header.
        assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8 ', file)
        assert.equal(bytes.readUInt16LE(26) & 0x3fff, tall ? 852 : 1672, file)
        assert.equal(bytes.readUInt16LE(28) & 0x3fff, tall ? 1846 : 941, file)
      }
    }
  }
})

test('hujan di dalam rumah berhenti di pagar, di taman bisa mencapai rumput', () => {
  for (const [width, height] of [[390, 844], [375, 667], [844, 390], [1366, 768]]) {
    for (const room of ['home', 'kitchen', 'bath']) {
      const { x, y, w, h } = windowFrame(width, height, room)
      const rail = width < height ? .53 : .47
      assert.ok(x > 0 && x + w < width)
      assert.ok(y + h <= height * (rail + .001))
      assert.ok(y + h > height * .43)
    }
    assert.deepEqual(windowFrame(width, height, 'garden'), { x: 0, y: 0, w: width, h: height })
  }
})
