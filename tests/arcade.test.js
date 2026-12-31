import test from 'node:test'
import assert from 'node:assert/strict'
import { createArcadeAudio } from '../src/arcade/audio.js'
import {
  GAME_IDS,
  MAX_COINS_PER_ROUND,
  MAX_XP_PER_ROUND,
  computeRoundReward,
  loadRecords,
  saveRoundRecord,
} from '../src/arcade/storage.js'

test('hadiah permainan mini adil, monoton, dan selalu patuh batas keras 30 koin / 15 XP', () => {
  for (const id of Object.values(GAME_IDS)) {
    assert.deepEqual(computeRoundReward(id, 0, 0), { coins: 0, xp: 0, score: 0 })
    assert.deepEqual(computeRoundReward(id, -50, 3), { coins: 0, xp: 0, score: 0 })

    const low = computeRoundReward(id, 60, 0)
    const mid = computeRoundReward(id, 280, 2)
    const high = computeRoundReward(id, 1200, 3)
    const extreme = computeRoundReward(id, 999_999, 3)

    assert.ok(low.coins >= 1 && low.xp >= 1, id)
    assert.ok(mid.coins >= low.coins && mid.xp >= low.xp, id)
    assert.ok(high.coins >= mid.coins && high.xp >= mid.xp, id)
    assert.equal(extreme.coins, MAX_COINS_PER_ROUND, id)
    assert.equal(extreme.xp, MAX_XP_PER_ROUND, id)
  }
})

test('rekor lokal aman saat penyimpanan tidak tersedia atau rusak dan menyimpan skor tertinggi', t => {
  const store = new Map()
  const prevWindow = globalThis.window
  globalThis.window = {
    localStorage: {
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
    },
  }
  t.after(() => { globalThis.window = prevWindow })

  assert.equal(loadRecords()[GAME_IDS.BANANA].plays, 0)
  const first = saveRoundRecord(GAME_IDS.BANANA, 240, 2)
  assert.equal(first.isNewRecord, true)
  assert.deepEqual(first.record, { bestScore: 240, plays: 1, bestStars: 2 })

  const lower = saveRoundRecord(GAME_IDS.BANANA, 120, 1)
  assert.equal(lower.isNewRecord, false)
  assert.deepEqual(lower.record, { bestScore: 240, plays: 2, bestStars: 2 })

  store.set('softron_arcade_records_v1', '{broken')
  assert.equal(loadRecords()[GAME_IDS.JUNGLE].bestScore, 0)
})

test('audio arcade bebas gelombang kasar, langsung diam saat dibisukan atau tab tersembunyi', t => {
  const oscs = []
  class FakeAudioContext {
    currentTime = 0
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
  audio.playHurt()
  assert.equal(oscs.length, 2)
  assert.ok(oscs.every(o => o.type !== 'sawtooth'))

  audio.setEnabled(false)
  assert.ok(oscs.every(o => o.stopped))

  audio.playVictory()
  assert.equal(oscs.length, 2)

  audio.setEnabled(true)
  globalThis.document.hidden = true
  audio.playCatch(2)
  assert.equal(oscs.length, 2)
  audio.destroy()
})
