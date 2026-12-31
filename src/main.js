import './style.css'
import './panels.css'
import './world.css'
import './toys.css'
import './album.css'
import { createProgress, clothes } from './progress.js'
import { createAudio, voiceStyles } from './audio.js'
import { createPet } from './pet.js'
import { mountHud, panelContent } from './hud.js'
import { icon } from './icons.js'
import { installFeeding } from './feeding.js'
import { installGrooming } from './grooming.js'
import { mountArcade } from './arcade/index.js'
import { createToys } from './toys.js'
import { createWorld, festive } from './world.js'

const $ = q => document.querySelector(q)
const progress = createProgress()
const { state } = progress
const audio = createAudio()
const opts = { sound: true, music: false, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  haptics: true, sawWardrobe: false, voiceStyle: 'softron' }
const prefsKey = 'softron.options.v1'
try {
  const stored = JSON.parse(localStorage.getItem(prefsKey))
  for (const key in opts) if (typeof stored?.[key] === typeof opts[key]) opts[key] = stored[key]
} catch { /* Gameplay is available even when storage is disabled. */ }
if (!audio.setVoiceStyle(opts.voiceStyle)) opts.voiceStyle = 'softron'
function saveOptions() {
  try { localStorage.setItem(prefsKey, JSON.stringify(opts)) } catch { /* session only */ }
}

const home = $('#home'), panel = $('#panel'), arcade = $('#arcade')
const paintHud = mountHud($('#hud'), state)
let view = '', tab = 'fur', preview = null, voice = 'idle', cleanupGame, opener = null
let world, knocks = [], lastRumble = -Infinity, echoing = false, echoTimer
const scene = { room: 'home', sky: 'day', weather: 'clear' }
function update() {
  paintHud()
  world?.setSleeping(state.sleeping)
  $('.dock .wardrobe').classList.toggle('alert', !opts.sawWardrobe)
}
const display = Object.create(state, {
  outfit: { get: () => preview ? { ...state.outfit, [tab]: preview.id } : state.outfit },
})
const pet = createPet($('#pet'), display, {
  onAction: interact, reducedMotion: () => opts.reduced,
  onMealCue(sound) {
    audio.play(sound)
    if (sound === 'gulp') particles('heart', 3)
  },
  onGroomCue(sound) {
    audio.play(sound)
    if (sound === 'rinse') particles('bubble', 20)
  },
  onRestCue(sound) {
    audio.play(sound)
  },
  onIdleCue(sound) {
    if (view || cleanupGame || voice !== 'idle') return
    const now = performance.now()
    if (sound === 'rumble' && now - lastRumble < 32000) return
    if (sound === 'rumble') lastRumble = now
    audio.play(sound, { gain: .7 })
    if (sound === 'sneeze') notify('Hatciii! Hehe, maaf.', 1500)
  },
})
installFeeding(panel, $('#pet'), pet, (id, from) => interact('eat', id, from))
installGrooming(panel, $('#pet'), pet, (mode, detail) => interact(mode, detail), cue => audio.play(cue))
function syncOptions() {
  document.body.classList.toggle('reduced', opts.reduced)
  audio.setSound(opts.sound)
  audio.setMusic(opts.music)
}
syncOptions()
// A short buzz on phones when something touches him or bursts.
const buzzes = { punch: 22, header: 13, kick: 17, pop: 26, bongoLow: 15, bongoHigh: 8, thunder: [16, 70, 28] }
function buzz(name) {
  if (opts.haptics && buzzes[name] && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(buzzes[name])
}
function effect(name, detail) {
  audio.play(name, detail)
  buzz(name)
  // Thunder startles him, wherever he is standing.
  if (name === 'thunder' && !view && !home.dataset.playing) {
    setTimeout(() => pet.react('startle', { side: Math.random() < .5 ? -1 : 1, power: 1 }), 260)
  }
}
const greetings = {
  home: 'Pulang ke rumah pohon!', kitchen: 'Dapur! Ada camilan apa?',
  bath: 'Waktunya bersih-bersih!', garden: 'Udara segar! Ayo main bola!',
}
world = createWorld(home, {
  reduced: () => opts.reduced, sound: effect, hitAt: (x, y) => pet.hitAt(x, y),
  onSky({ sky, weather, light }) {
    Object.assign(scene, { sky, weather })
    audio.setAmbience(scene)
    pet.light(light)
  },
  onBurst(x, y) {
    if (!view && !cleanupGame && voice === 'idle' && !home.dataset.playing) pet.lookAt(x, y)
  },
  onRoom(room, byUser) {
    scene.room = room
    audio.setAmbience(scene)
    const result = progress.visit(room)
    update()
    if (byUser && !view) notify(greetings[room], 1500)
    celebrate(result)
  },
})
const toys = createToys(home, {
  pet, reduced: () => opts.reduced, sound: effect,
  onPlay(info) {
    const result = progress.act('toy', info)
    if (!result.ok) return
    update()
    if (info.event === 'header' && info.streak >= 5) {
      notify(`Hebat! ${info.streak} sundulan beruntun!`, 1500)
      particles('star', 6)
    }
    if (!result.levelUp) return celebrate(result)
    feedback(result)
    notify(result.message, 2600)
  },
})
update()
document.addEventListener('pointerdown', () => audio.unlock(), { passive: true })
document.addEventListener('keydown', () => audio.unlock())

let noteTimer
function notify(text, delay = 1900) {
  const el = panel.open ? $('#panel .notice') : $('#toast')
  el.textContent = text
  el.hidden = false
  clearTimeout(noteTimer)
  noteTimer = setTimeout(() => { el.hidden = true }, delay)
}
const motes = $('#motes')
for (let i = 0; i < 20; i++) {
  const mote = document.createElement('i')
  mote.style.cssText = `left:${Math.random()*96}%;top:${12+Math.random()*63}%;animation-delay:-${Math.random()*11}s;animation-duration:${6+Math.random()*6}s`
  motes.append(mote)
}
const stars = $('#stars')
if (stars) {
  for (let i = 0; i < 14; i++) {
    const star = document.createElement('i')
    const size = 2.6 + (i % 3) * 1.1
    star.style.cssText = `left:${14 + (i * 29) % 72}%;top:${7 + (i * 19) % 36}%;width:${size}px;height:${size}px;animation-delay:-${(i * .7) % 4}s;animation-duration:${2.6 + (i % 4) * .7}s`
    stars.append(star)
  }
}

// Announce new stickers after the message of the action that earned them.
function celebrate(result) {
  const found = result?.unlocked?.[0]
  if (!found) return
  setTimeout(() => {
    audio.play('sticker')
    particles('star', 10)
    notify(`Stiker baru: ${found.title}! Ambil hadiahnya di Album.`, 3000)
  }, 1500)
}

function particles(kind, count = 8) {
  if (opts.reduced) return
  const host = $('#particles')
  for (let i = 0; i < count; i++) {
    while (host.childElementCount >= 45) host.firstElementChild?.remove()
    const spark = document.createElement('span')
    const side = Math.random() > .5 ? 1 : -1
    const bubble = kind === 'bubble'
    spark.className = bubble ? 'bubble' : ''
    if (!bubble) spark.innerHTML = icon(kind)
    const r = Math.random()
    spark.style.cssText = `--dx:${side * (40 + r * 105)}%;left:${50 + side * (4 + Math.random() * 20)}%;top:${(bubble ? 60 : 40) + Math.random() * 13}%;width:${3 + Math.random() * 4}%;animation-delay:${i * (bubble ? 59 : 48)}ms`
    host.append(spark)
    setTimeout(() => spark.remove(), 1400 + i * 65)
  }
}
function close(restoreFocus = true) {
  const trigger = opener
  opener = null
  panel.close()
  view = ''
  preview = null
  panel.innerHTML = ''
  document.body.classList.remove('tray-open')
  if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true })
}
function render(keepScroll = true) {
  const scrolled = keepScroll && panel.querySelector('.choices')?.scrollLeft
  const old = panel.querySelector(':focus')?.dataset
  const tray = ['care', 'wardrobe', 'food', 'toybox'].includes(view)
  panel.className = tray ? `tray ${view}` : `card ${view}`
  panel.innerHTML = panelContent(view, state, opts, tab, preview) + '<div class="notice" role="status" aria-live="polite" aria-atomic="true" hidden></div>'
  document.body.classList.toggle('tray-open', tray)
  if (!panel.open) panel.showModal()
  if (scrolled) panel.querySelector('.choices').scrollLeft = scrolled
  if (old) {
    const [key] = Object.keys(old)
    if (key) panel.querySelector(`[data-${key}="${old[key]}"]`)?.focus({ preventScroll: true })
  }
}
function open(name) {
  pet.cancelGesture()
  audio.cancelVoice()
  audio.play('open')
  $('#toast').hidden = true
  if (!panel.open && document.activeElement instanceof HTMLElement && !panel.contains(document.activeElement)) {
    opener = document.activeElement
  }
  preview = null
  tab = 'fur'
  view = name
  hideEcho()
  toys.show(null)
  if (name === 'food') world.go('kitchen')
  else if (name === 'care') world.go('bath')
  else if (name === 'wardrobe' && !opts.sawWardrobe) {
    opts.sawWardrobe = true
    saveOptions()
    update()
  }
  render(false)
  if (view === 'photo') photo()
}
function photo() {
  const picture = $('#picture'), ctx = picture.getContext('2d')
  const room = world.photoSource()
  const size = picture.width
  ctx.fillStyle = state.sleeping ? '#131b4d' : '#27978a'
  ctx.fillRect(0, 0, size, size)
  if (room.naturalWidth && room.naturalHeight) {
    const dim = Math.min(room.naturalWidth, room.naturalHeight)
    ctx.drawImage(room, (room.naturalWidth - dim) / 2, (room.naturalHeight - dim) * .65, dim, dim, 0, 0, size, size)
  }
  const petCanvas = $('#pet')
  const standby = $('.standby')
  if (petCanvas.classList.contains('ready')) ctx.drawImage(petCanvas, 86, -75, 908, 976)
  else if (standby?.naturalWidth) ctx.drawImage(standby, 203, 122, 700, 700)
}

function feedback(result) {
  update()
  if (!result.ok) { audio.play('error'); notify(result.message); return false }
  if (result.levelUp) {
    audio.play('reward')
    particles('coin', 14)
    setTimeout(cheer, 900)
  }
  celebrate(result)
  return true
}
// Let the current action finish, then jump for joy.
function cheer(tries = 12) {
  if (view || cleanupGame || state.sleeping || voice !== 'idle') return
  if ($('#pet').dataset.action === 'idle') {
    pet.react('cheer', { power: 1 })
    audio.play('cheer')
    particles('star', 12)
  } else if (tries > 0) setTimeout(cheer, 400, tries - 1)
}
// Four knocks on the head in a row, and he sees stars.
function seesStars() {
  const now = performance.now()
  knocks = [...knocks.filter(time => now - time < 6500), now]
  if (knocks.length < 4) return false
  knocks = []
  return true
}
function interact(type, id, from) {
  if (state.sleeping) type = 'wake'
  if (type === 'sleep') {
    pet.cancelGesture()
    toys.show(null)
    world.go('home')
  }
  hideEcho()
  audio.cancelVoice()
  audio.dance(false)
  const result = progress.act(type, id)
  const full = type === 'eat' && state.hunger === 100
  if (!result.ok && full) {
    update()
    notify(result.message)
    pet.animate('full')
    audio.play('full')
    return
  }
  if (!feedback(result)) return
  if (view) close()
  pet.animate(type, type === 'eat' ? { id, from, full } : type === 'wake' ? { energy: state.energy } : id)
  if (type === 'eat') {
    notify(result.levelUp ? result.message : full ? 'Nyam! Sekarang aku kenyang.' : result.message, result.levelUp ? 2600 : 1900)
    return
  }
  if (type === 'punch') {
    audio.react(id.part, id.side, id.variation)
    buzz('punch')
  }
  else if (type !== 'wash' && type !== 'brush') audio.play(({ dance: 'laugh', wave: 'pet', toilet: 'wash' })[type] ?? type)
  if (type === 'dance') {
    audio.dance()
    particles('star')
    if (!opts.reduced) sway()
  }
  if (type === 'punch' && id.part === 'head' && seesStars()) {
    pet.animate('dizzy')
    for (const [i, wait] of [420, 1150, 1900, 2500].entries()) {
      setTimeout(() => { if ($('#pet').dataset.action === 'dizzy') audio.play('squeak', { pitch: 1.5 + .12 * i, gain: .7 }) }, wait)
    }
    notify('Waduh… bintangnya banyak sekali!', 2800)
  } else if (type === 'punch') {
    const reply = {
      head: 'Aduh, kepalaku!', hand: 'Aduh! Tos pelan saja, ya.',
      foot: 'Aduh, kakiku!', belly: 'Aduh, perutku!', tail: 'Aduh! Itu ekorku!'
    }
    notify(reply[id.part] || result.message, 1150)
  }
  if (['wash','toilet','brush','dance','wake'].includes(type) && !result.levelUp) notify(result.message)
  if (result.levelUp) notify(result.message, 2600)
}

// The room's lamps join in while he dances.
function sway() {
  home.classList.add('party')
  setTimeout(() => home.classList.remove('party'), 4500)
}
function hideEcho() {
  clearTimeout(echoTimer)
  $('#echo').hidden = true
  delete home.dataset.echo
}
// Offer the last sentence again in another voice for a few seconds.
function offerEcho() {
  $('#echo').hidden = false
  home.dataset.echo = ''
  for (const btn of $('#echo').children) btn.setAttribute('aria-pressed', btn.dataset.echo === opts.voiceStyle)
  clearTimeout(echoTimer)
  echoTimer = setTimeout(hideEcho, 9000)
}
function setVoice(next) {
  const spoke = voice === 'playing' && next === 'idle'
  voice = next
  pet.setVoice(next)
  const widget = $('#voice')
  widget.hidden = next === 'idle'
  $('#home').dataset.voice = next
  $('.talk b').textContent = ({ idle: 'Bicara', requesting: 'Batal', recording: 'Selesai', playing: 'Berhenti' })[next]
  $('#voice span').textContent = ({ recording: 'Aku dengarkan…', playing: 'Giliranku!', requesting: 'Izinkan mikrofon…' })[next] || ''
  if (next === 'playing' && !echoing) {
    const result = progress.act('talk')
    if (feedback(result) && result.levelUp) notify(result.message, 2600)
  }
  if (next === 'idle') {
    echoing = false
    if (spoke && !state.sleeping && !view && !cleanupGame) offerEcho()
  } else hideEcho()
}
function pickVoice(id) {
  if (!audio.setVoiceStyle(id)) return
  opts.voiceStyle = id
  saveOptions()
}
function talk() {
  if (voice === 'recording') return audio.stopVoice()
  if (voice !== 'idle') return audio.cancelVoice()
  $('#toast').hidden = true
  pet.cancelGesture()
  toys.show(null)
  audio.startVoice({
    onState: setVoice,
    onLevel: volume => {
      pet.level(volume)
      $('#voice').style.setProperty('--volume', volume)
    },
    onError: message => notify(message, 4400),
  })
}
function play() {
  if (view) close(false)
  hideEcho()
  audio.cancelVoice()
  audio.dance(false)
  audio.setMusic(false)
  audio.setAmbient(false)
  toys.show(null)
  world.pause(true)
  home.inert = true
  pet.pause(true)
  arcade.hidden = false
  let prize
  cleanupGame = mountArcade(arcade, {
    soundEnabled: opts.sound,
    fur: state.outfit.fur,
    onReward(result) {
      const next = progress.act('game', result)
      // Several rounds may finish before going home. Keep every surprise.
      if (prize?.ok && next.ok) {
        next.unlocked = [...prize.unlocked, ...next.unlocked]
        next.levelUp ||= prize.levelUp
      }
      prize = next
      update()
    },
    onExit() {
      cleanupGame?.()
      cleanupGame = undefined
      home.inert = false
      arcade.hidden = true
      pet.pause(false)
      world.pause(false)
      audio.setMusic(opts.music)
      audio.setAmbient(true)
      if (prize?.ok) {
        celebrate(prize)
        if (prize.levelUp) setTimeout(cheer, 1600)
        notify(prize.message)
        pet.animate('reward')
        particles('coin')
        audio.play('reward')
      }
      $('.dock .play').focus({ preventScroll: true })
    },
  })
}
const coats = {
  brown: 'Cokelat klasik! Ini aku banget.', black: 'Keren! Buluku hitam mengilap!',
  gold: 'Wah, aku berkilau seperti emas!', snow: 'Brrr! Putih seperti salju!',
}
function wear(id) {
  const piece = clothes.find(c => c.id === id)
  if (piece && !state.owned.includes(id)) {
    preview = piece
    audio.play('tap')
  } else {
    const changed = piece?.slot === 'fur' && state.outfit.fur !== id
    preview = null
    feedback(progress.equip(id))
    audio.play('dress')
    pet.animate('dress')
    render()
    if (changed) {
      particles('star', 12)
      notify(coats[id], 2200)
    }
    return
  }
  render()
}
function chooseToy(kind) {
  close(false)
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  // Let the stage grow back to full size, and do not hold the ball for a slow download.
  const scenery = kind === 'bongo' ? null : Promise.race([world.go('garden'), wait(1200)])
  Promise.all([wait(opts.reduced ? 30 : 300), scenery]).then(() => {
    if (!view && !cleanupGame && voice === 'idle' && !state.sleeping) toys.show(kind)
  })
}
function handle(cmd) {
  if (cmd !== 'talk') audio.cancelVoice()
  if (state.sleeping && ['sleep','food','care','play','toys','arcade','rooms','talk','wardrobe','petHelp','jumpHelp'].includes(cmd)) {
    interact('wake')
    if (cmd === 'sleep') return
  }
  switch (cmd) {
    case 'arcade': play(); break
    case 'play': case 'toys': open('toybox'); break
    case 'talk': talk(); break
    case 'cancel': break
    case 'sleep': if (view) close(); interact('sleep'); break
    case 'wash': case 'brush': case 'toilet': case 'dance': interact(cmd); break
    case 'petHelp': close(); notify('Usap kepala Softron tiga kali!'); break
    case 'jumpHelp': close(); notify('Ketuk kakinya atau geser ke atas supaya Softron melompat!', 2600); break
    case 'rooms': close(); world.next(1).then(() => notify('Geser latar ke samping untuk pindah ruang.', 2600)); break
    case 'close': audio.play('close'); close(); break
    case 'undo': preview = null; render(); break
    case 'buy':
      if (preview && feedback(progress.buy(preview.id))) {
        wear(preview.id)
        audio.play('buy')
        particles('star')
      }
      break
    case 'claimDaily':
      if (feedback(progress.daily())) { close(); audio.play('reward'); particles('coin'); notify(`+${state.dailyReward} koin!`) }
      break
    case 'reset':
      try { localStorage.removeItem('softron_arcade_records_v1') } catch { /* session only */ }
      progress.reset()
      close()
      toys.show(null)
      world.go('home')
      update()
      pet.animate('wave')
      break
    case 'savePhoto': {
      const a = document.createElement('a')
      a.download = 'Softron-' + new Date().toISOString().slice(0,10) + '.png'
      a.href = $('#picture').toDataURL('image/png')
      a.click()
      audio.play('tap')
      break
    }
    default: open(cmd)
  }
}
document.addEventListener('click', event => {
  if (cleanupGame) return
  const btn = event.target.closest('button')
  if (!btn) return
  const data = btn.dataset
  if (data.action) handle(data.action)
  else if (data.eat) interact('eat', data.eat)
  else if (data.slot) { tab = data.slot; preview = null; audio.play('tap'); render(false) }
  else if (data.wear) wear(data.wear)
  else if (data.toy) chooseToy(data.toy)
  else if (data.echo) {
    pickVoice(data.echo)
    echoing = true
    if (!audio.replayVoice()) { echoing = false; hideEcho() }
  } else if (data.voiceStyle) {
    pickVoice(data.voiceStyle)
    audio.play('tap')
    render()
  } else if (data.sticker) {
    const result = progress.sticker(data.sticker)
    if (feedback(result)) { render(); notify(result.message); audio.play('sticker') }
  }
  else if (data.claim) {
    const result = progress.claim(data.claim)
    if (feedback(result)) { render(); notify(result.message); audio.play('reward') }
  } else if (data.switch) {
    opts[data.switch] = !opts[data.switch]
    saveOptions()
    syncOptions()
    audio.play('tap')
    btn.setAttribute('aria-checked', opts[data.switch])
  }
})
panel.addEventListener('click', e => {
  if (e.target !== panel) return
  const b = panel.getBoundingClientRect()
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) close()
})
panel.addEventListener('cancel', e => { e.preventDefault(); close() })
document.addEventListener('keydown', e => { if (e.key === 'Escape') audio.cancelVoice() })
function tick() {
  const result = progress.tick()
  if (result.changed) {
    update()
    if (['quest', 'daily', 'profile', 'album'].includes(view)) render()
    if (result.restedFull && !document.hidden && !view && !cleanupGame && voice === 'idle') {
      notify('Energi sudah penuh! Ketuk untuk membangunkanku.', 3200)
    }
  }
}
function needHint() {
  if (state.sleeping || view || cleanupGame || voice !== 'idle' || document.hidden || !$('#toast').hidden || home.dataset.playing) return
  const needs = { hunger: 'Aku lapar. Ada pisang?', hygiene: 'Aku ingin mandi!', energy: 'Aku mengantuk…', fun: 'Ayo main bersama!' }
  const key = Object.keys(needs).sort((a, b) => state[a] - state[b])[0]
  if (state[key] < 25) notify(needs[key], 3500)
}
// Welcome returning players in step with their clock.
function hello() {
  if (!opts.sawWardrobe || view || cleanupGame || voice !== 'idle' || state.sleeping || home.dataset.playing) return
  if (!$('#toast').hidden || $('#pet').dataset.action !== 'idle') return
  const hour = new Date().getHours()
  notify(hour < 4 ? 'Belum tidur? Aku temani, ya.' : hour < 11 ? 'Selamat pagi! Hari ini main apa?'
    : hour < 15 ? 'Selamat siang! Aku kangen.' : hour < 19 ? 'Selamat sore! Senang kamu datang.'
      : 'Selamat malam! Main sebentar, yuk.', 2600)
  pet.animate('wave')
}
setTimeout(hello, 1300)
function furHint() {
  if (opts.sawWardrobe || state.outfit.fur !== 'brown' || view || cleanupGame || voice !== 'idle' || state.sleeping || home.dataset.playing) return
  if (!$('#toast').hidden) return setTimeout(furHint, 1500)
  notify('Baru! Coba bulu hitam di menu Baju.', 3600)
}
setTimeout(furHint, 2400)
function newYear() {
  const today = new Date()
  if (!festive(today) || view || cleanupGame || voice !== 'idle' || state.sleeping || home.dataset.playing) return
  if (!$('#toast').hidden) return setTimeout(newYear, 1500)
  notify(`Selamat tahun baru ${today.getFullYear() + (today.getMonth() ? 1 : 0)}! Terima kasih sudah menemaniku.`, 4200)
  pet.react('cheer', { power: 1 })
  particles('star', 14)
}
setTimeout(newYear, 11000)
// Fetch the other rooms ahead, and again once the offline worker takes over on the first visit.
const scout = () => { if (!navigator.connection?.saveData) world.prefetch() }
setTimeout(scout, 5200)
navigator.serviceWorker?.addEventListener('controllerchange', scout)
setTimeout(needHint, 6800)
setInterval(needHint, 90000)
setInterval(tick, 1800)
document.addEventListener('visibilitychange', tick)
window.addEventListener('focus', tick)
window.addEventListener('pageshow', tick)
if (!state.persistent) notify('Penyimpanan diblokir. Progres hanya tersimpan selama sesi ini.', 5000)
else if (progress.restedOffline) notify('Selamat datang kembali! Energi Softron sudah penuh.', 3400)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Finish loading the room before fetching nonessential scenes for offline play.
  const install = () => navigator.serviceWorker.register('./sw.js').catch(() => { /* Online mode is still playable. */ })
  if (document.readyState === 'complete') install()
  else window.addEventListener('load', install, { once: true })
}
