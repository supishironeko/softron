export const foods = [
  { id: 'banana', label: 'Pisang', price: 0, value: 15, emoji: '🍌' },
  { id: 'apple', label: 'Apel', price: 5, value: 22, emoji: '🍎' },
  { id: 'watermelon', label: 'Semangka', price: 8, value: 26, emoji: '🍉' },
  { id: 'strawberry', label: 'Stroberi', price: 10, value: 30, emoji: '🍓' },
  { id: 'mango', label: 'Mangga', price: 12, value: 35, emoji: '🥭' },
  { id: 'bread', label: 'Roti', price: 15, value: 40, emoji: '🍞' },
  { id: 'pizza', label: 'Piza', price: 24, value: 60, emoji: '🍕' },
  { id: 'icecream', label: 'Es krim', price: 18, value: 45, emoji: '🍦' },
]

export const clothes = [
  { id: 'brown', label: 'Cokelat', slot: 'fur', price: 0, color: '#8b5230' },
  { id: 'black', label: 'Hitam', slot: 'fur', price: 0, color: '#2f2a2c' },
  { id: 'gold', label: 'Emas', slot: 'fur', price: 260, color: '#e8a62c' },
  { id: 'snow', label: 'Salju', slot: 'fur', price: 260, color: '#eef1f6' },
  { id: 'sun', label: 'Mentari', slot: 'shirt', price: 0, color: '#ffb31a' },
  { id: 'mint', label: 'Daun mint', slot: 'shirt', price: 0, color: '#36c99a' },
  { id: 'berry', label: 'Beri', slot: 'shirt', price: 55, color: '#ec5273' },
  { id: 'sky', label: 'Langit', slot: 'shirt', price: 65, color: '#58b9fa' },
  { id: 'stripe', label: 'Pelaut', slot: 'shirt', price: 120, color: '#357bcf' },
  { id: 'batik', label: 'Batik', slot: 'shirt', price: 90, color: '#8a4b24' },
  { id: 'merahputih', label: 'Merah Putih', slot: 'shirt', price: 70, color: '#e23b3b' },
  { id: 'astro', label: 'Astronaut', slot: 'shirt', price: 180, color: '#dfe6f2' },
  { id: 'hero', label: 'Pahlawan', slot: 'shirt', price: 160, color: '#3457d5' },
  { id: 'dino', label: 'Dino', slot: 'shirt', price: 140, color: '#58a944' },
  { id: 'rain', label: 'Jas hujan', slot: 'shirt', price: 110, color: '#ffd23f' },
  { id: 'cap', label: 'Topi merah', slot: 'hat', price: 75, color: '#f45144' },
  { id: 'bucket', label: 'Topi pantai', slot: 'hat', price: 110, color: '#20b9a6' },
  { id: 'crown', label: 'Mahkota', slot: 'hat', price: 350, color: '#ffbf24' },
  { id: 'round', label: 'Kacamata bulat', slot: 'glasses', price: 60, color: '#674133' },
  { id: 'star', label: 'Bintang', slot: 'glasses', price: 155, color: '#fc6599' },
  { id: 'sunny', label: 'Kacamata hitam', slot: 'glasses', price: 95, color: '#253f5c' },
]

const KEY = 'softron.progress.v1'
const minute = 60_000
const decay = { hunger: 5 * minute, fun: 7 * minute, hygiene: 9 * minute, energy: 10 * minute }
// Resting slows down hunger, boredom and dirtiness while energy recovers.
const sleepDecay = { hunger: 7.5 * minute, fun: 14 * minute, hygiene: 18 * minute }
const slots = ['fur', 'shirt', 'hat', 'glasses']
const roomIds = ['home', 'kitchen', 'bath', 'garden']
// `action` is the HUD command behind the "Mulai" button, `icon` a name from icons.js.
const coreMissions = [
  { id: 'eat', title: 'Beri makan Softron', goal: 1, reward: 15, action: 'food', icon: 'food' },
  { id: 'pet', title: 'Elus Softron 3 kali', goal: 3, reward: 20, action: 'petHelp', icon: 'heart' },
  { id: 'game', title: 'Selesaikan 1 permainan', goal: 1, reward: 30, action: 'play', icon: 'play' },
]
const extraMissions = [
  { id: 'wash', title: 'Mandikan Softron', goal: 1, reward: 15, action: 'care', icon: 'wash' },
  { id: 'brush', title: 'Sikat gigi Softron', goal: 1, reward: 15, action: 'care', icon: 'brush' },
  { id: 'dance', title: 'Joget bareng 2 kali', goal: 2, reward: 15, action: 'care', icon: 'star' },
  { id: 'talk', title: 'Ajak bicara 2 kali', goal: 2, reward: 20, action: 'talk', icon: 'mic' },
  { id: 'toy', title: 'Main mainan 10 kali', goal: 10, reward: 20, action: 'toys', icon: 'gift' },
  { id: 'rooms', title: 'Kunjungi 3 ruang', goal: 3, reward: 20, action: 'rooms', icon: 'camera' },
  { id: 'jump', title: 'Lompat 5 kali', goal: 5, reward: 15, action: 'petHelp', icon: 'bolt' },
]
const statKeys = [
  'eat', 'pet', 'punch', 'jump', 'dance', 'wave', 'poke', 'talk', 'wash', 'brush', 'toilet',
  'sleep', 'rested', 'game', 'toy', 'header', 'drum', 'dress', 'buy', 'visit', 'daily', 'quest',
]
const maxCount = 1e9

// Each sticker reads either a lifetime counter (`stat`) or a value from the state (`check`).
export const stickers = [
  { id: 'blackfur', title: 'Si Hitam Manis', hint: 'Pakai bulu hitam di lemari.', check: state => Number(state.outfit.fur === 'black'), goal: 1, coins: 20, icon: 'shirt' },
  { id: 'hug', title: 'Disayang Banget', hint: 'Elus Softron 25 kali.', stat: 'pet', goal: 25, coins: 40, icon: 'heart' },
  { id: 'chef', title: 'Perut Senang', hint: 'Beri makan 30 kali.', stat: 'eat', goal: 30, coins: 60, icon: 'food' },
  { id: 'level5', title: 'Bintang Lima', hint: 'Capai level 5.', check: state => state.level, goal: 5, coins: 80, icon: 'star' },
  { id: 'header', title: 'Raja Sundul', hint: 'Sundul bola 10 kali beruntun.', check: state => state.bestStreak, goal: 10, coins: 70, icon: 'bolt' },
  { id: 'gamer', title: 'Jagoan Gim', hint: 'Selesaikan 6 permainan.', stat: 'game', goal: 6, coins: 60, icon: 'play' },
  { id: 'explorer', title: 'Penjelajah Rumah', hint: 'Kunjungi semua ruang.', check: state => state.visited.length, goal: 4, coins: 40, icon: 'camera' },
  { id: 'dream', title: 'Tidur Nyenyak', hint: 'Biarkan Softron tidur sampai energinya penuh.', stat: 'rested', goal: 1, coins: 40, icon: 'sleep' },
  { id: 'parrot', title: 'Teman Ngobrol', hint: 'Ajak bicara 10 kali.', stat: 'talk', goal: 10, coins: 50, icon: 'mic' },
  { id: 'bath', title: 'Wangi Sekali', hint: 'Mandikan Softron 10 kali.', stat: 'wash', goal: 10, coins: 40, icon: 'wash' },
  { id: 'teeth', title: 'Gigi Kinclong', hint: 'Sikat gigi 10 kali.', stat: 'brush', goal: 10, coins: 40, icon: 'brush' },
  { id: 'dancer', title: 'Raja Joget', hint: 'Ajak joget 15 kali.', stat: 'dance', goal: 15, coins: 40, icon: 'star' },
  { id: 'jumper', title: 'Lompat Setinggi Langit', hint: 'Lompat 20 kali.', stat: 'jump', goal: 20, coins: 40, icon: 'bolt' },
  { id: 'toys', title: 'Sahabat Mainan', hint: 'Main mainan 50 kali.', stat: 'toy', goal: 50, coins: 50, icon: 'gift' },
  { id: 'drummer', title: 'Anak Band', hint: 'Tabuh bongo 30 kali.', stat: 'drum', goal: 30, coins: 40, icon: 'play' },
  { id: 'collector', title: 'Kolektor Gaya', hint: 'Beli 5 barang di lemari.', check: state => clothes.filter(item => item.price && state.owned.includes(item.id)).length, goal: 5, coins: 100, icon: 'shop' },
  { id: 'regular', title: 'Rajin Mampir', hint: 'Ambil hadiah harian di 3 hari.', stat: 'daily', goal: 3, coins: 60, icon: 'coin' },
  { id: 'missions', title: 'Misi Tuntas', hint: 'Selesaikan 10 misi harian.', stat: 'quest', goal: 10, coins: 80, icon: 'quest' },
]
const stickerIds = stickers.map(sticker => sticker.id)

// A sticker stays reached once announced, even if the outfit changes afterwards.
export function stickerList(state) {
  return stickers.map(sticker => {
    const raw = sticker.stat ? state.stats[sticker.stat] : sticker.check(state)
    const claimed = state.stickers.includes(sticker.id)
    const done = claimed || state.announced.includes(sticker.id) || raw >= sticker.goal
    return { ...sticker, value: done ? sticker.goal : Math.min(sticker.goal, raw), done, claimed }
  })
}

const toyLines = {
  ball: ['Sundul terus!', 'Kepalaku jago, kan?', 'Hup! Kena!'],
  balloon: ['Balonnya melayang!', 'Jangan pecah, ya!', 'Naik lagi!'],
  bongo: ['Dung tak dung!', 'Goyang, yuk!', 'Aku anak band!'],
}
const actions = {
  pet: { fun: 5, xp: 3, message: 'Hehe, geli!' },
  poke: { fun: 1, message: 'Cilukba!' },
  wave: { fun: 2, message: 'Hai juga!' },
  punch: { fun: -5, message: 'Aduh! Elus saja, ya.' },
  jump: { fun: 6, energy: -2, xp: 2, message: 'Hup! Tinggi sekali!' },
  talk: { fun: 8, xp: 4, message: 'Aku bisa menirukanmu!' },
  wash: { hygiene: 40, xp: 6, message: 'Segar sekali!' },
  dance: { fun: 16, energy: -4, hygiene: -3, xp: 5, message: 'Ayo joget bareng!' },
  toilet: { hygiene: 10, xp: 2, message: 'Lega sekali!' },
  brush: { hygiene: 16, xp: 3, message: 'Gigiku bersih!' },
}

function number(value, fallback, max = Number.MAX_SAFE_INTEGER) {
  return Number.isFinite(value) ? Math.min(max, Math.max(0, Math.floor(value))) : fallback
}

// Count local calendar days independently of timezone offsets and daylight saving.
function dayOf(time) {
  const date = new Date(time)
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000
}

// Three fixed missions plus two that rotate with the calendar day.
function missionsFor(day) {
  const pick = offset => extraMissions[(((day * 2 + offset) % extraMissions.length) + extraMissions.length) % extraMissions.length]
  return [...coreMissions, pick(0), pick(1)]
}

const unique = (list, allowed) => Array.isArray(list) ? allowed.filter(id => list.includes(id)) : []

function questsFrom(day, saved) {
  return missionsFor(day).map(mission => {
    const old = Array.isArray(saved) && saved.find(item => item?.id === mission.id)
    const progress = number(old?.progress, 0, mission.goal)
    return { ...mission, progress, claimed: progress === mission.goal && old?.claimed === true }
  })
}

function nextXp(level) {
  return 60 + (level - 1) * 20
}

function restore(time, data = {}) {
  const level = Math.max(1, number(data.level, 1, 100_000))
  const today = dayOf(time)
  const owned = clothes.filter(item => item.price === 0 ||
    (Array.isArray(data.owned) && data.owned.includes(item.id))).map(item => item.id)
  const outfit = { fur: 'brown', shirt: 'sun', hat: null, glasses: null }
  for (const slot of slots) {
    const id = data.outfit?.[slot]
    if ((id === null && slot !== 'fur') || (owned.includes(id) && clothes.some(item => item.id === id && item.slot === slot))) {
      outfit[slot] = id
    }
  }

  const state = {
    name: 'Softron', level, nextXp: nextXp(level), xp: number(data.xp, 0, nextXp(level) - 1),
    coins: number(data.coins, 250), sleeping: data.sleeping === true, owned, outfit,
    hunger: 67, fun: 82, hygiene: 76, energy: 88, timers: {},
    day: today, quests: questsFrom(today, data.day === today ? data.quests : null),
    stats: Object.fromEntries(statKeys.map(key => [key, number(data.stats?.[key], 0, maxCount)])),
    stickers: unique(data.stickers, stickerIds), announced: unique(data.announced, stickerIds),
    visited: unique(data.visited, roomIds),
    todayRooms: data.day === today ? unique(data.todayRooms, roomIds) : [],
    bestStreak: number(data.bestStreak, 0, 100_000),
    lastDaily: number(data.lastDaily, null, today), streak: number(data.streak, 0),
    persistent: false,
  }
  for (const key of Object.keys(decay)) {
    state[key] = number(data[key], state[key], 100)
    state.timers[key] = number(data.timers?.[key], time, time)
  }
  updateDaily(state)
  return state
}

function updateDaily(state) {
  state.dailyReady = state.lastDaily !== state.day
  if (state.lastDaily === null || state.day - state.lastDaily > 1) state.streak = 0
  const daysBeforeClaim = state.dailyReady ? state.streak : Math.max(0, state.streak - 1)
  state.dailyReward = 30 + Math.min(daysBeforeClaim, 6) * 5
}

const fail = message => ({ ok: false, message, unlocked: [] })

export function createProgress({ storage, now = Date.now } = {}) {
  let data
  try {
    if (storage === undefined) storage = globalThis.localStorage
    data = JSON.parse(storage?.getItem(KEY) ?? 'null')
  } catch {
    // Private browsing or an unreadable save must not prevent playing.
  }
  const state = restore(now(), data ?? {})

  function save() {
    try {
      state.persistent = true
      storage.setItem(KEY, JSON.stringify(state))
      return { ok: true, message: 'Progres tersimpan.' }
    } catch {
      state.persistent = false
      return fail('Progres hanya tersimpan selama sesi ini.')
    }
  }

  function count(key) {
    state.stats[key] = Math.min(maxCount, state.stats[key] + 1)
  }

  function advance(id, amount = 1) {
    const quest = state.quests.find(q => q.id === id)
    if (quest) quest.progress = Math.min(quest.goal, quest.progress + amount)
  }

  // Report every newly reached sticker exactly once.
  function unlock() {
    const fresh = stickerList(state).filter(item => item.done && !item.claimed && !state.announced.includes(item.id))
    state.announced.push(...fresh.map(item => item.id))
    return fresh
  }

  function tick() {
    const time = now()
    const today = dayOf(time)
    const energyBefore = state.energy
    const wasFull = energyBefore === 100
    let changed = false
    if (today !== state.day) {
      state.day = today
      state.quests = questsFrom(today)
      state.todayRooms = []
      updateDaily(state)
      changed = true
    }
    for (const [key, interval] of Object.entries(decay)) {
      const resting = key === 'energy' && state.sleeping
      if (resting && state.energy === 100) {
        if (state.timers[key] < time) state.timers[key] = time
        continue
      }
      const period = resting ? 2000 : state.sleeping ? sleepDecay[key] : interval
      // Never charge more than six hours of care for a long absence.
      const elapsed = Math.min(360 * minute, time - state.timers[key])
      if (elapsed < 0) {
        state.timers[key] = time
        changed = true
      }
      if (elapsed < period) continue
      const steps = Math.floor(elapsed / period)
      state.timers[key] = time - elapsed % period
      state[key] = resting ? Math.min(100, state[key] + steps) : Math.max(0, state[key] - steps)
      changed = true
    }
    const gainedEnergy = Math.max(0, state.energy - energyBefore)
    const restedFull = state.sleeping && !wasFull && state.energy === 100
    if (restedFull) count('rested')
    if (changed) save()
    return { ok: true, changed, gainedEnergy, restedFull }
  }

  function finish(message, { coins = 0, xp = 0, mission } = {}) {
    advance(mission)
    state.xp += xp
    const levelUp = state.xp >= state.nextXp
    if (levelUp) {
      state.xp -= state.nextXp
      state.level++
      state.nextXp = nextXp(state.level)
      coins += 50
      message = `Naik ke level ${state.level}! +50 koin`
    }
    state.coins += coins
    const unlocked = unlock()
    save()
    return { ok: true, message, coins, xp, levelUp, unlocked }
  }

  function act(type, id) {
    tick()
    if (state.sleeping && type !== 'wake') return fail('Bangunkan aku dulu, ya!')
    if (type === 'sleep' || type === 'wake') {
      if (type === 'wake' && !state.sleeping) return fail('Aku sudah bangun!')
      state.sleeping = type === 'sleep'
      state.timers.energy = now()
      if (state.sleeping) count('sleep')
      const msg = state.sleeping
        ? 'Selamat tidur, Softron!'
        : state.energy >= 90 ? 'Segar lagi! Ayo main!' : 'Aku sudah bangun!'
      return finish(msg)
    }
    if (type === 'eat') {
      const item = foods.find(food => food.id === id)
      if (!item) return fail('Pilih makanan dulu.')
      if (state.hunger === 100) return fail('Aku masih kenyang!')
      if (item.price > state.coins) return fail('Koin belum cukup. Coba pisang gratis!')
      state.hunger = Math.min(100, state.hunger + item.value)
      state.hygiene = Math.max(0, state.hygiene - 2)
      count('eat')
      return finish(`Nyam! ${item.label} enak!`, { mission: 'eat', coins: 0 - item.price, xp: 5 })
    }
    if (type === 'game') {
      if (!id || typeof id.game !== 'string' || !Number.isFinite(id.score)) return fail('Hasil permainan tidak valid.')
      const coins = number(id.coins, 0, 30)
      const xp = number(id.xp, 0, 15)
      state.fun = Math.min(100, state.fun + 25)
      state.hygiene = Math.max(0, state.hygiene - 4)
      state.energy = Math.max(0, state.energy - 6)
      state.hunger = Math.max(0, state.hunger - 5)
      count('game')
      return finish(`Seru! +${coins} koin, +${xp} XP`, { coins, xp, mission: 'game' })
    }
    if (type === 'toy') return toy(id)
    if (!Object.hasOwn(actions, type)) return fail('Aktivitas tidak tersedia.')
    const effect = actions[type]
    let improved = false
    for (const key of Object.keys(decay)) {
      if (!effect[key]) continue
      const value = number(state[key] + effect[key], 0, 100)
      if (value > state[key]) improved = true
      state[key] = value
    }
    count(type)
    return finish(effect.message, { xp: improved ? effect.xp ?? 0 : 0, mission: type })
  }

  function toy(play) {
    if (!play || !Object.hasOwn(toyLines, play.kind)) return fail('Mainannya belum ada.')
    const improved = state.fun < 100
    state.fun = Math.min(100, state.fun + 4)
    state.energy = Math.max(0, state.energy - 1)
    const lines = toyLines[play.kind]
    const message = lines[state.stats.toy % lines.length]
    count('toy')
    if (play.event === 'header') count('header')
    if (play.kind === 'bongo') count('drum')
    if (play.kind === 'ball') state.bestStreak = Math.max(state.bestStreak, number(play.streak, 0, 100_000))
    return finish(message, { xp: improved ? 1 : 0, mission: 'toy' })
  }

  function visit(room) {
    tick()
    if (!roomIds.includes(room)) return fail('Ruangan tidak ditemukan.')
    const first = !state.visited.includes(room)
    if (first) state.visited.push(room)
    if (!state.todayRooms.includes(room)) {
      state.todayRooms.push(room)
      advance('rooms')
    }
    count('visit')
    return { ...finish(''), first }
  }

  function sticker(id) {
    tick()
    const item = stickerList(state).find(entry => entry.id === id)
    if (!item) return fail('Stiker tidak ditemukan.')
    if (item.claimed) return fail('Stiker ini sudah diambil.')
    if (!item.done) return fail('Stiker ini masih terkunci.')
    state.stickers.push(id)
    return finish(`Stiker ${item.title}! +${item.coins} koin`, { coins: item.coins })
  }

  function buy(id) {
    tick()
    const item = clothes.find(piece => piece.id === id)
    if (!item) return fail('Barang tidak tersedia.')
    if (state.owned.includes(id)) return fail('Sudah ada di lemari.')
    if (item.price > state.coins) return fail('Koin belum cukup.')
    state.owned.push(id)
    count('buy')
    return finish(`${item.label} masuk lemari!`, { coins: -item.price })
  }

  function equip(id) {
    tick()
    const remove = slots.find(slot => id === `none-${slot}`)
    if (remove === 'fur') return fail('Bulu Softron tidak bisa dilepas, hehe!')
    if (remove) {
      if (state.outfit[remove] !== null) count('dress')
      state.outfit[remove] = null
      return finish('Sudah dilepas.')
    }
    const item = clothes.find(piece => piece.id === id)
    if (!item || !state.owned.includes(id)) return fail('Beli dulu di lemari.')
    if (state.outfit[item.slot] !== id) count('dress')
    state.outfit[item.slot] = id
    return finish('Cocok, kan?')
  }

  function claim(id) {
    tick()
    const quest = state.quests.find(item => item.id === id)
    if (!quest || quest.progress < quest.goal) return fail('Selesaikan misinya dulu.')
    if (quest.claimed) return fail('Hadiah sudah diambil.')
    quest.claimed = true
    count('quest')
    return finish(`Misi selesai! +${quest.reward} koin`, { coins: quest.reward, xp: 10 })
  }

  function daily() {
    tick()
    if (!state.dailyReady) return fail('Kembali lagi besok, ya!')
    state.lastDaily = state.day
    state.streak++
    count('daily')
    updateDaily(state)
    return finish(`Hari ke-${state.streak}! +${state.dailyReward} koin`, { coins: state.dailyReward })
  }

  function reset() {
    Object.assign(state, restore(now()))
    return finish('Mulai lagi bersama Softron!')
  }

  const initial = tick()
  if (!initial.changed) save()
  return {
    state, tick, act, buy, equip, claim, daily, reset, save, visit, sticker,
    stickerList: () => stickerList(state),
    restedOffline: Boolean(initial.restedFull),
    gainedOfflineEnergy: initial.gainedEnergy,
  }
}
