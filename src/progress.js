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
  { id: 'sun', label: 'Mentari', slot: 'shirt', price: 0, color: '#ffb31a' },
  { id: 'mint', label: 'Daun mint', slot: 'shirt', price: 0, color: '#36c99a' },
  { id: 'berry', label: 'Beri', slot: 'shirt', price: 55, color: '#ec5273' },
  { id: 'sky', label: 'Langit', slot: 'shirt', price: 65, color: '#58b9fa' },
  { id: 'stripe', label: 'Pelaut', slot: 'shirt', price: 120, color: '#357bcf' },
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
const slots = ['shirt', 'hat', 'glasses']
const missions = [
  { id: 'eat', title: 'Beri makan Softron', goal: 1, reward: 15 },
  { id: 'pet', title: 'Elus Softron 3 kali', goal: 3, reward: 20 },
  { id: 'game', title: 'Selesaikan 1 permainan', goal: 1, reward: 30 },
]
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

function questsFrom(saved) {
  return missions.map(mission => {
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
  const outfit = { shirt: 'sun', hat: null, glasses: null }
  for (const slot of slots) {
    const id = data.outfit?.[slot]
    if (id === null || (owned.includes(id) && clothes.some(item => item.id === id && item.slot === slot))) {
      outfit[slot] = id
    }
  }

  const state = {
    name: 'Softron', level, nextXp: nextXp(level), xp: number(data.xp, 0, nextXp(level) - 1),
    coins: number(data.coins, 250), sleeping: data.sleeping === true, owned, outfit,
    hunger: 67, fun: 82, hygiene: 76, energy: 88, timers: {},
    day: today, quests: questsFrom(data.day === today ? data.quests : null),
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

const fail = message => ({ ok: false, message })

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

  function tick() {
    const time = now()
    const today = dayOf(time)
    const energyBefore = state.energy
    const wasFull = energyBefore === 100
    let changed = false
    if (today !== state.day) {
      state.day = today
      state.quests = questsFrom()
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
    if (changed) save()
    const gainedEnergy = Math.max(0, state.energy - energyBefore)
    const restedFull = state.sleeping && !wasFull && state.energy === 100
    return { ok: true, changed, gainedEnergy, restedFull }
  }

  function finish(message, { coins = 0, xp = 0, mission } = {}) {
    const quest = state.quests.find(q => q.id === mission)
    if (quest && quest.progress < quest.goal) quest.progress++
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
    save()
    return { ok: true, message, coins, xp, levelUp }
  }

  function act(type, id) {
    tick()
    if (state.sleeping && type !== 'wake') return fail('Bangunkan aku dulu, ya!')
    if (type === 'sleep' || type === 'wake') {
      if (type === 'wake' && !state.sleeping) return fail('Aku sudah bangun!')
      state.sleeping = type === 'sleep'
      state.timers.energy = now()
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
      return finish(`Seru! +${coins} koin, +${xp} XP`, { coins, xp, mission: 'game' })
    }
    if (!Object.hasOwn(actions, type)) return fail('Aktivitas tidak tersedia.')
    const effect = actions[type]
    let improved = false
    for (const key of Object.keys(decay)) {
      if (!effect[key]) continue
      const value = number(state[key] + effect[key], 0, 100)
      if (value > state[key]) improved = true
      state[key] = value
    }
    return finish(effect.message, { xp: improved ? effect.xp ?? 0 : 0, mission: type })
  }

  function buy(id) {
    tick()
    const item = clothes.find(piece => piece.id === id)
    if (!item) return fail('Barang tidak tersedia.')
    if (state.owned.includes(id)) return fail('Sudah ada di lemari.')
    if (item.price > state.coins) return fail('Koin belum cukup.')
    state.owned.push(id)
    return finish(`${item.label} masuk lemari!`, { coins: -item.price })
  }

  function equip(id) {
    tick()
    const remove = slots.find(slot => id === `none-${slot}`)
    if (remove) {
      state.outfit[remove] = null
      return finish('Sudah dilepas.')
    }
    const item = clothes.find(piece => piece.id === id)
    if (!item || !state.owned.includes(id)) return fail('Beli dulu di lemari.')
    state.outfit[item.slot] = id
    return finish('Cocok, kan?')
  }

  function claim(id) {
    tick()
    const quest = state.quests.find(item => item.id === id)
    if (!quest || quest.progress < quest.goal) return fail('Selesaikan misinya dulu.')
    if (quest.claimed) return fail('Hadiah sudah diambil.')
    quest.claimed = true
    return finish(`Misi selesai! +${quest.reward} koin`, { coins: quest.reward, xp: 10 })
  }

  function daily() {
    tick()
    if (!state.dailyReady) return fail('Kembali lagi besok, ya!')
    state.lastDaily = state.day
    state.streak++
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
    state, tick, act, buy, equip, claim, daily, reset, save,
    restedOffline: Boolean(initial.restedFull),
    gainedOfflineEnergy: initial.gainedEnergy,
  }
}
