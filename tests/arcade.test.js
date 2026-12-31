import test from 'node:test'
import assert from 'node:assert/strict'
import { createArcadeAudio } from '../src/arcade/audio.js'
import {
  GAME_CATALOG,
  GAME_IDS,
  MAX_COINS_PER_ROUND,
  MAX_XP_PER_ROUND,
  STORAGE_KEY,
  computeRoundReward,
  loadRecords,
  saveRoundRecord,
} from '../src/arcade/storage.js'
import {
  computeReleaseVelocity,
  findGrabbableVine,
  pendulumPosition,
  stepPendulum,
} from '../src/arcade/games/vineSwing.js'
import {
  checkBasketEntry,
  computeLaunchVelocity,
  sampleTrajectory,
  stepProjectile,
} from '../src/arcade/games/bananaToss.js'
import {
  JUDGEMENT_WINDOWS,
  buildSongChart,
  computeHitPoints,
  judgeNoteTiming,
} from '../src/arcade/games/bongoRhythm.js'

test('hadiah semua 6 permainan mini adil, monoton, dan selalu patuh batas keras 30 koin / 15 XP', () => {
  assert.equal(GAME_CATALOG.length, 6)
  for (const id of Object.values(GAME_IDS)) {
    assert.deepEqual(computeRoundReward(id, 0, 0), { coins: 0, xp: 0, score: 0 })
    assert.deepEqual(computeRoundReward(id, -50, 3), { coins: 0, xp: 0, score: 0 })

    const low = computeRoundReward(id, 60, 0)
    const mid = computeRoundReward(id, 280, 2)
    const high = computeRoundReward(id, 5500, 3)
    const extreme = computeRoundReward(id, 999_999, 3)

    assert.ok(low.coins >= 1 && low.xp >= 1, id)
    assert.ok(mid.coins >= low.coins && mid.xp >= low.xp, id)
    assert.ok(high.coins >= mid.coins && high.xp >= mid.xp, id)
    assert.equal(extreme.coins, MAX_COINS_PER_ROUND, id)
    assert.equal(extreme.xp, MAX_XP_PER_ROUND, id)
  }
})

test('rekor lama di softron_arcade_records_v1 tetap terbaca bersama 3 gim baru dan aman bila rusak', t => {
  const store = new Map()
  const prevWindow = globalThis.window
  globalThis.window = {
    localStorage: {
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
    },
  }
  t.after(() => { globalThis.window = prevWindow })

  // Simulasi simpanan lama v1 yang hanya berisi 3 gim awal
  store.set(STORAGE_KEY, JSON.stringify({
    'tangkap-pisang': { bestScore: 310, plays: 4, bestStars: 2 },
    'lompat-rimba': { bestScore: 540, plays: 3, bestStars: 3 },
    'memori-buah': { bestScore: 820, plays: 2, bestStars: 2 },
  }))

  const loaded = loadRecords()
  assert.deepEqual(loaded[GAME_IDS.BANANA], { bestScore: 310, plays: 4, bestStars: 2 })
  assert.deepEqual(loaded[GAME_IDS.JUNGLE], { bestScore: 540, plays: 3, bestStars: 3 })
  assert.deepEqual(loaded[GAME_IDS.MEMORY], { bestScore: 820, plays: 2, bestStars: 2 })
  assert.deepEqual(loaded[GAME_IDS.VINE], { bestScore: 0, plays: 0, bestStars: 0 })
  assert.deepEqual(loaded[GAME_IDS.TOSS], { bestScore: 0, plays: 0, bestStars: 0 })
  assert.deepEqual(loaded[GAME_IDS.BONGO], { bestScore: 0, plays: 0, bestStars: 0 })

  const first = saveRoundRecord(GAME_IDS.VINE, 260, 2)
  assert.equal(first.isNewRecord, true)
  assert.deepEqual(first.record, { bestScore: 260, plays: 1, bestStars: 2 })

  const lower = saveRoundRecord(GAME_IDS.VINE, 120, 1)
  assert.equal(lower.isNewRecord, false)
  assert.deepEqual(lower.record, { bestScore: 260, plays: 2, bestStars: 2 })

  store.set(STORAGE_KEY, '{broken')
  assert.equal(loadRecords()[GAME_IDS.JUNGLE].bestScore, 0)
  assert.equal(loadRecords()[GAME_IDS.BONGO].bestScore, 0)
})

test('Ayun Liana: fisika bandul, posisi bob, momentum lepas, dan pemilihan liana terdekat', () => {
  // Bandul dari sudut negatif harus berakselerasi ke arah positif (tengah)
  const swung = stepPendulum({ theta: -0.7, omega: 0, length: 160, gravity: 1180, damping: 0.05 }, 0.1)
  assert.ok(swung.omega > 0, 'omega harus positif saat berayun dari kiri ke tengah')
  assert.ok(swung.theta > -0.7, 'sudut harus bergerak mendekati 0')

  // Posisi ujung tali pada theta = 0 tepat di bawah jangkar
  const bottom = pendulumPosition(200, 40, 150, 0)
  assert.equal(Math.round(bottom.x), 200)
  assert.equal(Math.round(bottom.y), 190)

  // Saat dilepas di ayunan depan (theta > 0, omega > 0), Softron melaju ke kanan dan ke atas (vy < 0)
  const vel = computeReleaseVelocity({ theta: 0.55, omega: 3.2, length: 160, boost: 1.08 })
  assert.ok(vel.vx > 0, 'vx harus maju ke kanan')
  assert.ok(vel.vy < 0, 'vy harus terangkat ke atas pada ayunan maju')

  // Mencari liana terdekat dalam jangkauan tanpa langsung menangkap liana terakhir saat cooldown aktif
  const vines = [
    { id: 1, anchorX: 100, anchorY: 20, length: 150, theta: 0 },
    { id: 2, anchorX: 210, anchorY: 20, length: 150, theta: 0 },
    { id: 3, anchorX: 520, anchorY: 20, length: 150, theta: 0 },
  ]
  const grabbed = findGrabbableVine({ x: 140, y: 150, lastVineId: 1, lastVineCooldown: 0.2 }, vines, 160)
  assert.equal(grabbed?.id, 2)
  const none = findGrabbableVine({ x: 100, y: 150, lastVineId: 1, lastVineCooldown: 0.2 }, [vines[2]], 100)
  assert.equal(none, null)
})

test('Lempar Pisang: kecepatan ketapel, lintasan parabola dengan angin, dan deteksi masuk keranjang', () => {
  // Tarik ke kiri bawah -> meluncur ke kanan atas
  const launch = computeLaunchVelocity(-90, 70, { maxPull: 140, powerScale: 7.4, minSpeed: 160 })
  assert.ok(launch.vx > 0 && launch.vy < 0)
  assert.ok(launch.power > 0.5 && launch.power <= 1)

  // Tarikan berlebihan dibatasi pada power = 1
  const capped = computeLaunchVelocity(-500, 400, { maxPull: 140, powerScale: 7.4 })
  assert.equal(capped.power, 1)

  // Lintasan parabola dipengaruhi gravitasi (turun) dan angin horizontal
  const calm = sampleTrajectory({ x: 100, y: 300, vx: 420, vy: -520, gravity: 820, windAx: 0, steps: 12, stepDt: 0.05 })
  const headwind = sampleTrajectory({ x: 100, y: 300, vx: 420, vy: -520, gravity: 820, windAx: -180, steps: 12, stepDt: 0.05 })
  assert.equal(calm.length, 12)
  assert.ok(headwind[11].x < calm[11].x, 'angin berlawanan harus menahan jarak horizontal')

  const next = stepProjectile({ x: 0, y: 0, vx: 200, vy: -100, rot: 0 }, { gravity: 800, windAx: 100 }, 0.5)
  assert.ok(Math.abs(next.x - 112.5) < 0.01)
  assert.ok(Math.abs(next.y - 50) < 0.01)
  assert.equal(next.vx, 250)
  assert.equal(next.vy, 300)

  // Deteksi masuk keranjang: tepat tengah -> swish, pinggir -> rim
  const basket = { x: 500, y: 260, rimWidth: 84, rimRadius: 7 }
  assert.equal(checkBasketEntry({ x: 500, y: 245 }, { x: 500, y: 272 }, basket), 'swish')
  assert.equal(checkBasketEntry({ x: 458, y: 248 }, { x: 458, y: 264 }, basket), 'rim')
  assert.equal(checkBasketEntry({ x: 500, y: 280 }, { x: 500, y: 240 }, basket), null)
})

test('Irama Bongo: penilaian Pas/Bagus/Lewat, kombo, dan bagan lagu terurut', () => {
  assert.equal(judgeNoteTiming(-0.35), null)
  assert.equal(judgeNoteTiming(0), 'pas')
  assert.equal(judgeNoteTiming(JUDGEMENT_WINDOWS.pas), 'pas')
  assert.equal(judgeNoteTiming(-0.09), 'bagus')
  assert.equal(judgeNoteTiming(JUDGEMENT_WINDOWS.bagus), 'bagus')
  assert.equal(judgeNoteTiming(0.18), 'lewat')

  assert.equal(computeHitPoints('lewat', 20), 0)
  assert.ok(computeHitPoints('pas', 0) > computeHitPoints('bagus', 0))
  assert.ok(computeHitPoints('pas', 20) > computeHitPoints('pas', 0))

  const chart = buildSongChart()
  assert.ok(chart.duration >= 45 && chart.duration <= 90, 'durasi lagu 45-90 detik')
  assert.ok(chart.notes.length >= 60, 'cukup not untuk satu ronde penuh')
  assert.ok(chart.backing.length >= 100, 'ada iringan musik')
  for (let i = 1; i < chart.notes.length; i++) {
    assert.ok(chart.notes[i].time >= chart.notes[i - 1].time, 'not harus terurut waktu')
    assert.ok(chart.notes[i].lane >= 0 && chart.notes[i].lane <= 2, 'jalur 0..2')
  }
})

test('audio arcade bebas gelombang kasar, langsung diam saat dibisukan/tersembunyi, dan waktu selaras AudioContext', t => {
  const oscs = []
  class FakeAudioContext {
    currentTime = 12.5
    state = 'running'
    destination = {}
    createOscillator() {
      const osc = {
        type: 'sine',
        stopped: false,
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        disconnect() {},
        start() {},
        stop() { this.stopped = true },
      }
      oscs.push(osc)
      return osc
    }
    createGain() {
      return {
        gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect() {},
        disconnect() {},
      }
    }
    close() {}
  }
  const prevWindow = globalThis.window
  const prevDoc = globalThis.document
  globalThis.window = { AudioContext: FakeAudioContext }
  globalThis.document = { hidden: false }
  t.after(() => {
    globalThis.window = prevWindow
    globalThis.document = prevDoc
  })

  const audio = createArcadeAudio(true)
  const audioClock = audio.getAudioTime()
  assert.equal(audioClock.fromAudio, true)
  assert.equal(audioClock.time, 12.5)

  audio.playHurt()
  audio.playDrum(1, 'pas')
  assert.equal(oscs.length, 4)
  assert.ok(oscs.every(o => o.type !== 'sawtooth'))

  audio.setEnabled(false)
  assert.ok(oscs.every(o => o.stopped))
  assert.equal(audio.getAudioTime().fromAudio, false)

  audio.playVictory()
  assert.equal(oscs.length, 4)

  audio.setEnabled(true)
  globalThis.document.hidden = true
  audio.playCatch(2)
  assert.equal(oscs.length, 4)
  audio.destroy()
})
