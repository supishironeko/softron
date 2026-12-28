import test from 'node:test'
import assert from 'node:assert/strict'
import { createProgress, foods, clothes } from '../src/progress.js'

const minute = 60_000
const round = { game: 'Tangkap Pisang', score: 12, coins: 12, xp: 8 }

function setup(initial = null) {
  let time = new Date(2026, 0, 12, 12).getTime()
  const storage = {
    getItem() { return initial },
    setItem(key, value) { initial = value },
  }
  const reload = () => createProgress({ storage, now: () => time })
  return {
    ...reload(), reload,
    advance(ms) { time += ms },
    nextDay(days = 1) {
      const date = new Date(time)
      date.setDate(date.getDate() + days)
      time = date.getTime()
    },
  }
}

test('Softron mulai dengan pakaian gratis, kebutuhan terisi, dan koin untuk belanja', () => {
  const { state } = setup()
  assert.equal(state.name, 'Softron')
  assert.equal(state.coins, 250)
  assert.equal(state.level, 1)
  assert.equal(state.xp, 0)
  assert.deepEqual(state.outfit, { shirt: 'sun', hat: null, glasses: null })
  assert.deepEqual(state.owned, clothes.filter(item => !item.price).map(item => item.id))
  assert.equal(state.dailyReady, true)
  assert.equal(state.quests.length, 3)
  assert.ok(state.quests.every(q => !q.claimed && !q.progress))
  assert.equal(foods.length, 8)
  assert.equal(foods.find(food => food.id === 'banana').price, 0)
  assert.equal(new Set(clothes.map(item => item.id)).size, 11)
})

test('makanan dibayar sesuai harga, rasa kenyang dibatasi, pisang selalu terjangkau', () => {
  const { state, act, reload } = setup()
  assert.equal(act('eat', 'unknown').ok, false)
  assert.equal(act('eat', 'pizza').coins, -24)
  assert.equal(state.hunger, 100)
  assert.equal(act('eat', 'apple').ok, false)
  assert.equal(reload().state.coins, 226)
  const broke = setup('{"coins":0}')
  assert.equal(broke.act('eat', 'apple').ok, false)
  assert.equal(broke.act('eat', 'banana').ok, true)
  assert.equal(broke.state.coins, 0)
  assert.equal(broke.state.hunger, 82)
})

test('barang terkunci, pembelian ganda, dan saldo kurang tidak mengubah isi lemari', () => {
  const { state, buy, equip, reload } = setup()
  assert.equal(equip('cap').ok, false)
  assert.equal(buy('crown').ok, false)
  assert.equal(buy('bad').ok, false)
  assert.equal(buy('cap').ok, true)
  assert.equal(buy('cap').ok, false)
  assert.equal(state.outfit.hat, null)
  assert.equal(state.coins, 175)
  assert.equal(equip('cap').ok, true)
  assert.equal(equip('mint').ok, true)
  assert.equal(buy('round').ok, true)
  assert.equal(equip('round').ok, true)
  assert.deepEqual(reload().state.outfit, { shirt: 'mint', hat: 'cap', glasses: 'round' })
  for (const slot of ['hat', 'glasses', 'shirt']) assert.equal(equip('none-' + slot).ok, true)
  assert.deepEqual(reload().state.outfit, { shirt: null, hat: null, glasses: null })
})

test('misi harian menunggu klaim dan hanya bisa dibayar sekali, termasuk setelah memuat ulang', () => {
  const { state, act, claim, reload } = setup()
  assert.equal(claim('eat').ok, false)
  act('eat', 'banana')
  for (let i = 0; i < 5; i++) act('pet')
  act('game', round)
  assert.equal(state.coins, 250 + round.coins)
  for (const quest of state.quests) {
    assert.equal(quest.progress, quest.goal)
    assert.equal(quest.claimed, false)
    const before = state.coins
    const result = claim(quest.id)
    assert.equal(state.coins, before + quest.reward + (result.levelUp ? 50 : 0))
    assert.equal(result.ok, true)
    assert.equal(claim(quest.id).ok, false)
    assert.equal(reload().claim(quest.id).ok, false)
  }
})

test('bonus berganti tepat pada tengah malam lokal dan rentetan berakhir saat melewatkan hari', () => {
  const { state, daily, act, advance, tick, reload, nextDay } = setup()
  act('eat', 'banana')
  assert.equal(daily().coins, 30)
  assert.equal(reload().daily().ok, false)
  advance(720 * minute - 1)
  tick()
  assert.equal(state.dailyReady, false)
  advance(1)
  tick()
  assert.equal(state.dailyReady, true)
  assert.ok(state.quests.every(q => q.progress === 0 && !q.claimed))
  assert.equal(state.dailyReward, 35)
  assert.equal(daily().coins, 35)
  assert.equal(state.streak, 2)
  nextDay(2)
  const returned = reload()
  assert.equal(returned.state.streak, 0)
  assert.equal(returned.daily().coins, 30)
  assert.equal(returned.state.streak, 1)
})

test('hadiah permainan dibatasi, XP berlebih terbawa, dan bonus level diterima sekali', () => {
  const { state, act, reload } = setup()
  assert.equal(act('game').ok, false)
  act('pet')
  const capped = act('game', { ...round, xp: 999, coins: 999 })
  assert.equal(capped.xp, 15)
  assert.equal(capped.coins, 30)
  for (let i = 0; i < 2; i++) act('game', { ...round, xp: 15 })
  const result = act('game', { ...round, xp: 15 })
  assert.equal(result.levelUp, true)
  assert.equal(result.coins, round.coins + 50)
  assert.equal(state.level, 2)
  assert.equal(state.xp, 3)
  assert.ok(state.nextXp > 60)
  assert.equal(reload().state.coins, 250 + 30 + 3 * round.coins + 50)
})

test('interaksi menjaga batas statistik dan pukulan tidak memberi imbalan', () => {
  const { state, act } = setup()
  for (let i = 0; i < 50; i++) act('punch')
  assert.equal(state.xp, 0)
  assert.equal(state.coins, 250)
  assert.equal(state.fun, 0)
  assert.ok(state.quests.every(quest => !quest.progress))
  for (const type of ['pet', 'poke', 'jump', 'talk', 'wash', 'dance', 'toilet', 'brush']) {
    assert.equal(act(type).ok, true)
  }
  for (let i = 0; i < 50; i++) act('dance')
  assert.equal(state.hygiene, 0)
  assert.equal(state.energy, 0)
  assert.equal(state.fun, 100)
  assert.equal(act('__proto__').ok, false)
})

test('tidur memulihkan energi saat luring, menolak aksi lain dan berakhir saat dibangunkan', () => {
  const { state, act, advance, tick, reload } = setup()
  advance(4 * minute)
  act('sleep')
  assert.equal(act('eat', 'pizza').ok, false)
  advance(4000)
  tick()
  assert.equal(state.energy, 90)
  advance(60_000)
  const game = reload()
  assert.equal(game.state.energy, 100)
  assert.equal(game.state.sleeping, true)
  assert.equal(game.restedOffline, true)
  assert.equal(game.gainedOfflineEnergy, 10)
  const woken = game.act('wake')
  assert.equal(woken.ok, true)
  assert.match(woken.message, /Segar/)
  advance(10 * minute)
  game.tick()
  assert.equal(game.state.energy, 99)
})

test('saat tidur luring kebutuhan lain turun lebih pelan dan timer energi penuh tidak basi', () => {
  const { state, act, advance, reload } = setup()
  state.energy = 40
  const startFun = state.fun
  const startHygiene = state.hygiene
  act('sleep')
  // 2 hours offline while sleeping: energy recovers to 100, fun/hygiene decay at half speed.
  advance(120 * minute)
  const back = reload()
  assert.equal(back.state.energy, 100)
  assert.equal(back.restedOffline, true)
  assert.equal(back.state.fun, startFun - Math.floor(120 / 14))
  assert.equal(back.state.hygiene, startHygiene - Math.floor(120 / 18))
  // Stay sleeping another 2 hours at 100%: no extra offline flag and energy stays 100 on wake.
  advance(120 * minute)
  const still = reload()
  assert.equal(still.state.energy, 100)
  assert.equal(still.restedOffline, false)
  assert.equal(still.act('wake').ok, true)
  assert.equal(still.tick().changed, false)
  assert.equal(still.state.energy, 100)
})

test('waktu parsial tersimpan dan kebutuhan turun maksimal enam jam saat lama tidak bermain', () => {
  const { state, advance, tick, reload } = setup()
  const hunger = state.hunger
  advance(5 * minute - 1)
  tick()
  assert.equal(state.hunger, hunger)
  const game = reload()
  advance(1)
  game.tick()
  assert.equal(game.state.hunger, hunger - 1)
  advance(7 * 24 * 60 * minute)
  const offline = reload()
  assert.equal(offline.state.energy, state.energy - 36)
  assert.equal(offline.state.fun, state.fun - 51)
  assert.equal(offline.state.hunger, 0)
  assert.equal(offline.tick().changed, false)
})

test('progres rusak dibersihkan dan penyimpanan yang diblokir tetap bisa dimainkan', () => {
  assert.equal(setup('{').state.coins, 250)
  const broken = setup(JSON.stringify({
    name: 'Lain', coins: -42, hunger: 400, xp: -1, level: 0, hygiene: 'abc',
    outfit: { hat: 'mint', shirt: 'berry' }, owned: ['mint', 'mint', 'bad'],
  }))
  assert.equal(broken.state.name, 'Softron')
  assert.equal(broken.state.coins, 0)
  assert.equal(broken.state.level, 1)
  assert.equal(broken.state.hunger, 100)
  assert.equal(broken.state.hygiene, 76)
  assert.equal(broken.state.outfit.hat, null)
  assert.equal(broken.state.outfit.shirt, 'sun')
  const blocked = createProgress({ storage: {
    getItem() { throw Error('blocked') },
    setItem() { throw Error('blocked') },
  } })
  assert.equal(blocked.state.persistent, false)
  assert.equal(blocked.act('pet').ok, true)
  assert.equal(blocked.save().ok, false)
  assert.equal(createProgress({ storage: null }).daily().ok, true)
})

test('reset mempertahankan referensi state dan memulai simpanan baru', () => {
  const game = setup()
  const { state } = game
  game.daily()
  game.buy('cap')
  game.act('sleep')
  game.reset()
  assert.equal(state, game.state)
  assert.equal(state.coins, 250)
  assert.equal(state.sleeping, false)
  assert.equal(game.reload().state.dailyReady, true)
  assert.ok(!game.reload().state.owned.includes('cap'))
})
