import './style.css'
import './panels.css'
import { createProgress, clothes } from './progress.js'
import { createAudio } from './audio.js'
import { createPet } from './pet.js'
import { mountHud, panelContent } from './hud.js'
import { icon } from './icons.js'
import { installFeeding } from './feeding.js'
import { installGrooming } from './grooming.js'
import { mountArcade } from './arcade/index.js'

const $ = q => document.querySelector(q)
const progress = createProgress()
const { state } = progress
const audio = createAudio()
const opts = { sound: true, music: false, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches }
const prefsKey = 'softron.options.v1'
try {
  const stored = JSON.parse(localStorage.getItem(prefsKey))
  for (const key in opts) if (typeof stored?.[key] === 'boolean') opts[key] = stored[key]
} catch { /* Gameplay is available even when storage is disabled. */ }

const home = $('#home'), panel = $('#panel'), arcade = $('#arcade')
const update = mountHud($('#hud'), state)
let view = '', tab = 'shirt', preview = null, voice = 'idle', cleanupGame, opener = null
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
})
installFeeding(panel, $('#pet'), pet, (id, from) => interact('eat', id, from))
installGrooming(panel, $('#pet'), pet, (mode, detail) => interact(mode, detail), cue => audio.play(cue))
function syncOptions() {
  document.body.classList.toggle('reduced', opts.reduced)
  audio.setSound(opts.sound)
  audio.setMusic(opts.music)
}
syncOptions()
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
  const tray = ['care', 'wardrobe', 'food'].includes(view)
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
  tab = 'shirt'
  view = name
  render(false)
  if (view === 'photo') photo()
}
function photo() {
  const picture = $('#picture'), ctx = picture.getContext('2d')
  const moonlight = $('.moonlight')
  const room = state.sleeping && moonlight.naturalWidth ? moonlight : $('.room')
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
  }
  return true
}
function interact(type, id, from) {
  if (state.sleeping) type = 'wake'
  if (type === 'sleep') pet.cancelGesture()
  audio.cancelVoice()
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
  if (type === 'punch') audio.react(id.part, id.side, id.variation)
  else if (type !== 'wash' && type !== 'brush') audio.play(({ dance: 'laugh', wave: 'pet', toilet: 'wash' })[type] ?? type)
  if (type === 'dance') particles('star')
  if (type === 'punch') {
    const reply = {
      head: 'Aduh, kepalaku!', hand: 'Aduh! Tos pelan saja, ya.',
      foot: 'Aduh, kakiku!', belly: 'Aduh, perutku!', tail: 'Aduh! Itu ekorku!'
    }
    notify(reply[id.part] || result.message, 1150)
  }
  if (['wash','toilet','brush','dance','wake'].includes(type) && !result.levelUp) notify(result.message)
  if (result.levelUp) notify(result.message, 2600)
}

function setVoice(next) {
  voice = next
  pet.setVoice(next)
  const widget = $('#voice')
  widget.hidden = next === 'idle'
  $('#home').dataset.voice = next
  $('.talk b').textContent = ({ idle: 'Bicara', requesting: 'Batal', recording: 'Selesai', playing: 'Berhenti' })[next]
  $('#voice span').textContent = ({ recording: 'Aku dengarkan…', playing: 'Giliranku!', requesting: 'Izinkan mikrofon…' })[next] || ''
  if (next === 'playing') {
    const result = progress.act('talk')
    if (feedback(result) && result.levelUp) notify(result.message, 2600)
  }
}
function talk() {
  if (voice === 'recording') return audio.stopVoice()
  if (voice !== 'idle') return audio.cancelVoice()
  $('#toast').hidden = true
  pet.cancelGesture()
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
  close(false)
  audio.cancelVoice()
  audio.setMusic(false)
  home.inert = true
  pet.pause(true)
  arcade.hidden = false
  let prize
  cleanupGame = mountArcade(arcade, {
    soundEnabled: opts.sound,
    onReward(result) { prize = progress.act('game', result); update() },
    onExit() {
      cleanupGame?.()
      cleanupGame = undefined
      home.inert = false
      arcade.hidden = true
      pet.pause(false)
      audio.setMusic(opts.music)
      if (prize?.ok) {
        notify(prize.message)
        pet.animate('reward')
        particles('coin')
        audio.play('reward')
      }
      $('.dock .play').focus({ preventScroll: true })
    },
  })
}
function wear(id) {
  const piece = clothes.find(c => c.id === id)
  if (piece && !state.owned.includes(id)) {
    preview = piece
    audio.play('tap')
  } else {
    preview = null
    feedback(progress.equip(id))
    audio.play('dress')
    pet.animate('dress')
  }
  render()
}
function handle(cmd) {
  if (cmd !== 'talk') audio.cancelVoice()
  if (state.sleeping && ['sleep','food','care','play','talk','wardrobe','petHelp'].includes(cmd)) {
    interact('wake')
    if (cmd === 'sleep') return
  }
  switch (cmd) {
    case 'play': play(); break
    case 'talk': talk(); break
    case 'cancel': break
    case 'sleep': if (view) close(); interact('sleep'); break
    case 'wash': case 'brush': case 'toilet': case 'dance': interact(cmd); break
    case 'petHelp': close(); notify('Usap kepala Softron tiga kali!'); break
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
  else if (data.claim) {
    const result = progress.claim(data.claim)
    if (feedback(result)) { render(); notify(result.message); audio.play('reward') }
  } else if (data.switch) {
    opts[data.switch] = !opts[data.switch]
    try { localStorage.setItem(prefsKey, JSON.stringify(opts)) } catch { /* session only */ }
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
    if (['quest', 'daily', 'profile'].includes(view)) render()
    if (result.restedFull && !document.hidden && !view && !cleanupGame && voice === 'idle') {
      notify('Energi sudah penuh! Ketuk untuk membangunkanku.', 3200)
    }
  }
}
function needHint() {
  if (state.sleeping || view || cleanupGame || voice !== 'idle' || document.hidden || !$('#toast').hidden) return
  const needs = { hunger: 'Aku lapar. Ada pisang?', hygiene: 'Aku ingin mandi!', energy: 'Aku mengantuk…', fun: 'Ayo main bersama!' }
  const key = Object.keys(needs).sort((a, b) => state[a] - state[b])[0]
  if (state[key] < 25) notify(needs[key], 3500)
}
setTimeout(needHint, 4800)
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
