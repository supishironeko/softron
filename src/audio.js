export const voiceStyles = [
  { id: 'softron', label: 'Softron' },
  { id: 'tupai', label: 'Tupai' },
  { id: 'gorila', label: 'Gorila' },
  { id: 'robot', label: 'Robot' },
  { id: 'gua', label: 'Gua' },
]
// Playback speed also sets the pitch. `tail` keeps an echo ringing after the clip.
const styles = {
  softron: { rate: 1.33 },
  tupai: { rate: 1.75 },
  gorila: { rate: .72, bass: 7 },
  robot: { rate: 1.2, ring: 55 },
  gua: { rate: 1.25, echo: .17, tail: .8 },
}

// A tone with a quick pitch drop (`bend`), and a short burst of filtered noise.
const thump = (from, to, bend, duration, gain, delay = 0, type = 'sine') => ({ from, to, bend, duration, gain, delay, type })
const puff = (filter, from, to, duration, gain, delay = 0, attack = .004, q = .8) =>
  ({ filter, from, to, duration, gain, delay, attack, q })

// Each note is [start Hz, end Hz, duration, delay, gain, waveform], a thump or a puff.
const effects = {
  bounce: [thump(250, 105, .07, .13, .12), puff('lowpass', 900, 600, .04, .05)],
  kick: [thump(180, 58, .06, .18, .16), puff('lowpass', 1600, 500, .055, .09)],
  header: [thump(360, 185, .035, .11, .12), thump(690, 540, .02, .06, .03), puff('lowpass', 2100, 900, .035, .06)],
  catch: [puff('bandpass', 1300, 800, .07, .09), thump(210, 150, .04, .09, .08), [660, 880, .13, .06, .045]],
  pop: [puff('highpass', 900, 900, .055, .14, 0, .001), thump(560, 130, .04, .08, .1)],
  inflate: [puff('bandpass', 420, 1900, .46, .1, 0, .26, 2), [170, 370, .43, 0, .03, 'triangle']],
  // Drum skin: a fast falling sine plus the slap of a hand.
  bongoLow: [thump(245, 152, .035, .3, .19), thump(390, 300, .02, .09, .035), puff('bandpass', 950, 800, .032, .1, 0, .001, 1.2)],
  bongoHigh: [thump(420, 272, .028, .19, .16), thump(690, 560, .015, .06, .03), puff('bandpass', 1900, 1600, .024, .1, 0, .001, 1.2)],
  squeak: [[880, 1520, .09, 0, .06], [1520, 980, .12, .085, .048]],
  thunder: [puff('lowpass', 260, 60, 2, .26, 0, .1), puff('lowpass', 620, 90, .9, .12, .16, .05), [62, 38, 1.5, .05, .07]],
  // A firework far away: the boom, then its crackle.
  burst: [thump(128, 46, .13, .42, .1), puff('lowpass', 820, 110, .6, .09, 0, .006), puff('bandpass', 3900, 2500, .62, .032, .16, .1)],
  drip: [thump(720, 1560, .05, .1, .07), thump(980, 1900, .03, .06, .022, .09)],
  swish: [puff('bandpass', 550, 2700, .2, .1, 0, .09, 1.4)],
  rumble: [[96, 66, .32, 0, .09, 'triangle'], [118, 78, .27, .24, .08, 'triangle'], puff('lowpass', 280, 170, .55, .07, 0, .15)],
  sneeze: [[410, 540, .18, 0, .045, 'triangle'], puff('bandpass', 2800, 900, .22, .17, .25, .008), thump(640, 220, .1, .19, .08, .25, 'triangle')],
  sticker: [[784, 784, .2, 0, .06], [988, 988, .2, .07, .06], [1319, 1319, .38, .14, .07], [1976, 1976, .42, .17, .024], puff('highpass', 5500, 7000, .3, .025, .14, .03)],
  cheer: [[523, 700, .34, 0, .036, 'triangle'], [659, 880, .34, .035, .032, 'triangle'], [784, 1047, .4, .07, .03, 'triangle'], puff('bandpass', 1300, 2300, .6, .06, 0, .18)],
  tap: [[570, 780, .065, 0, .065]],
  laugh: [[520, 880, .1, 0, .085], [620, 970, .12, .13, .085], [740, 540, .14, .29, .08]],
  wash: [[340, 560, .11, 0, .065], [470, 810, .13, .08, .07], [650, 1120, .14, .23, .06], [500, 830, .11, .36, .055]],
  rinse: [[460, 690, .09, 0, .058], [620, 930, .1, .065, .062], [820, 1240, .12, .13, .062], [1080, 1480, .16, .2, .052]],
  sleep: [[523, 523, .48, 0, .05], [392, 392, .55, .23, .052], [262, 262, .72, .52, .055]],
  wake: [[392, 392, .24, 0, .065], [523, 523, .27, .12, .07], [784, 784, .48, .24, .058]],
  coin: [[990, 990, .12, 0, .08], [1320, 1320, .3, .08, .07]],
  reward: [[523, 523, .27, 0, .078], [659, 659, .27, .09, .078], [784, 784, .3, .18, .08], [1047, 1047, .58, .29, .09], [1568, 1568, .46, .3, .035]],
  buy: [[740, 740, .13, 0, .065], [555, 555, .11, .075, .06], [1110, 1110, .35, .16, .075]],
  dress: [[587, 740, .15, 0, .055], [880, 1175, .21, .085, .06], [1175, 1480, .2, .19, .032]],
  open: [[350, 560, .13, 0, .065], [560, 700, .13, .065, .045]],
  close: [[600, 330, .15, 0, .06]],
  error: [[300, 230, .13, 0, .075, 'triangle'], [245, 165, .18, .14, .075, 'triangle']],
}

// A soft contact, a brush of fur, then one or two voiced syllables.
// Each syllable is [delay, duration, start Hz, middle Hz, end Hz, volume].
const reactions = {
  head:  { tap: 205, brush: .075, calls: [[.038, .19, 240, 425, 312, .078]] },
  hand:  { tap: 260, brush: .11, calls: [[.04, .089, 305, 362, 257, .061], [.145, .115, 277, 350, 300, .051]] },
  foot:  { tap: 128, brush: .075, calls: [[.068, .145, 310, 231, 160, .073]] },
  belly: { tap: 158, brush: .048, calls: [[.035, .11, 260, 180, 205, .082], [.16, .128, 192, 296, 244, .059]] },
  tail:  { tap: 0, brush: .2, calls: [[.108, .207, 228, 315, 424, .059]] },
  pet:   { tap: 0, brush: .19, calls: [[.068, .288, 193, 251, 185, .055]] },
  poke:  { tap: 245, brush: .065, calls: [[.035, .13, 235, 362, 329, .069]] },
  jump:  { tap: 135, brush: .145, calls: [[.055, .218, 204, 414, 368, .069], [.291, .092, 335, 380, 268, .048]] },
  // Individual mouth sounds start on the animation's bite or swallow frame.
  crunch: { tap: 220, brush: .115, crisp: true, calls: [[.046, .1, 254, 136, 107, .036]] },
  bite:   { tap: 170, brush: .083, calls: [[.018, .055, 342, 201, 133, .055], [.075, .1, 148, 179, 123, .039]] },
  sip:    { tap: 0, brush: .215, calls: [[.042, .11, 205, 337, 256, .023], [.16, .075, 245, 567, 409, .039]] },
  gulp:   { tap: 0, brush: .071, calls: [[0, .091, 125, 271, 218, .061], [.083, .125, 220, 132, 94, .067]] },
  full:   { tap: 0, brush: .085, calls: [[.01, .134, 241, 291, 256, .064], [.155, .198, 265, 232, 191, .057]] },
  // Gentle soapy suds and crisp bristle swishes for interactive bath & brushing.
  lather:  { tap: 0, brush: .15, calls: [[.024, .068, 310, 520, 660, .038], [.095, .065, 420, 680, 810, .032]] },
  bristle: { tap: 0, brush: .125, crisp: true, calls: [[.018, .058, 380, 490, 340, .028], [.082, .056, 350, 460, 320, .024]] },
  yawn:    { tap: 0, brush: .22, calls: [[.025, .145, 310, 395, 255, .048], [.155, .155, 255, 215, 165, .042]] },
}

function synthesize(ctx, { tap, brush, calls, crisp }, side, variation) {
  const rate = 22050
  const pitch = .91 + .18 * variation
  const speed = 1.065 - .13 * variation
  const [last, length] = calls.at(-1)
  const buffer = ctx.createBuffer(2, Math.ceil((last + length) * rate / speed), rate)
  const left = buffer.getChannelData(0)
  const right = buffer.getChannelData(1)
  const turn = 2 * Math.PI
  const dt = speed / rate

  // Short low-passed noise with a rounded envelope and a muted, falling tap.
  let noise = 0, filtered = 0, phase = 0
  for (let i = 0; i * dt < brush; i++) {
    const t = i * dt
    noise += .34 * (Math.random() * 2 - 1 - noise)
    filtered += .25 * (noise - filtered)
    left[i] = filtered * .129 * Math.sin(Math.PI * t / brush)
    if (tap) {
      phase += turn * tap * pitch * (.39 + .84 * Math.exp(-38 * t)) / rate
      left[i] += .106 * Math.sin(phase) * Math.sin(Math.PI * Math.min(.5, t * 65)) * Math.exp(-5 * t / brush)
    }
  }

  // Several tiny fractures make crisp fruit sound different from a soft bite.
  // Vary the spacing and soften the high frequencies as the bite trails off.
  if (crisp) {
    for (let at = .002; at < brush; at += .008 + .019 * Math.random()) {
      let grain = 0
      const strength = 1 - .65 * at / brush
      for (let i = Math.ceil(at / dt); i * dt < at + .022; i++) {
        const t = (i * dt - at) / .022
        grain += (.25 + .52 * strength) * (Math.random() * 2 - 1 - grain)
        left[i] += .15 * strength * grain * Math.min(1, 18 * t) * (1 - t) ** 2
      }
    }
  }

  // Glide through each vowel. The upper harmonics open up at its crest.
  for (const [delay, duration, from, middle, to, volume] of calls) {
    let angle = 0
    for (let i = Math.ceil(delay / dt); i * dt < delay + duration; i++) {
      const t = (i * dt - delay) / duration
      const mouth = Math.sin(Math.PI * t)
      const hz = from + (to - from) * t + (middle - (from + to) / 2) * mouth
      const wobble = 1 + .018 * Math.sin(turn * 12 * i * dt)
      angle += turn * hz * pitch * wobble / rate
      const vowel = Math.sin(angle) + .34 * mouth * Math.sin(2 * angle) + .125 * Math.sin(3 * angle)
      left[i] += volume * mouth * vowel
    }
  }
  const pan = side === -1 ? -.17 : side === 1 ? .17 : 0
  for (let i = 0; i < left.length; i++) {
    right[i] = left[i] * (1 + pan)
    left[i] *= 1 - pan
  }
  return buffer
}

// Eight bars of gently syncopated marimba. Zero is a rest.
const bass = [48, 45, 41, 43, 48, 45, 41, 43]
const melody = [
  [64, 0, 67, 0, 0, 72, 0, 71], [0, 69, 0, 64, 0, 60, 0, 0],
  [65, 0, 0, 69, 0, 67, 0, 64], [62, 0, 0, 0, 67, 0, 0, 0],
  [0, 67, 0, 72, 0, 76, 0, 74], [0, 72, 0, 69, 0, 64, 0, 0],
  [65, 0, 69, 0, 0, 72, 0, 69], [67, 0, 0, 62, 0, 0, 0, 0],
]
const toHz = midi => 440 * 2 ** ((midi - 69) / 12)

// Twelve beats for one dance. His hips swing every .375 s, so the drum lands on each swing.
// The melody has two notes per beat. Zero is a rest.
export const groove = {
  first: .1875, beat: .375,
  low: [48, 43, 48, 43, 41, 45, 43, 47, 48, 43, 48, 36],
  melody: [79, 76, 79, 81, 79, 76, 74, 72, 81, 84, 81, 77, 79, 83, 86, 83, 84, 79, 76, 79, 84, 0, 88, 0],
}
const shaker = puff('highpass', 6400, 6400, .045, .02, 0, .003)
const maxSeconds = 7
const silenceMessage = 'Aku belum dengar suaramu. Coba bicara lebih dekat, ya!'

function tone(bus, time, start, end, duration, delay, gain, type = 'sine') {
  const ctx = bus.context
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  const at = time + delay
  osc.type = type
  osc.frequency.setValueAtTime(start, at)
  osc.frequency.exponentialRampToValueAtTime(end, at + duration)
  // Silent until the note begins. A source may start a frame before its envelope does.
  env.gain.value = 0
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(gain, at + .009)
  env.gain.exponentialRampToValueAtTime(.0001, at + duration)
  osc.connect(env).connect(bus)
  osc.start(at)
  osc.stop(at + duration + .01)
}

const noises = new WeakMap()
function noiseBuffer(ctx) {
  let buffer = noises.get(ctx)
  if (!buffer) {
    const rate = ctx.sampleRate || 22050
    buffer = ctx.createBuffer(1, rate * 2, rate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    noises.set(ctx, buffer)
  }
  return buffer
}

function filterNode(ctx, type, hz, q = .7) {
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.value = hz
  filter.Q.value = q
  return filter
}

function render(bus, time, part, gain = 1, pitch = 1) {
  if (Array.isArray(part)) {
    const [start, end, duration, delay, volume, type] = part
    return tone(bus, time, start * pitch, end * pitch, duration, delay, volume * gain, type)
  }
  const ctx = bus.context
  const at = time + part.delay
  const env = ctx.createGain()
  env.gain.value = 0
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(part.gain * gain, at + (part.attack ?? .004))
  env.gain.exponentialRampToValueAtTime(.0001, at + part.duration)
  let source, input
  if (part.filter) {
    if (!ctx.createBiquadFilter) return
    source = ctx.createBufferSource()
    source.buffer = noiseBuffer(ctx)
    source.loop = true
    input = filterNode(ctx, part.filter, part.from * pitch, part.q)
    input.frequency.setValueAtTime(part.from * pitch, at)
    input.frequency.exponentialRampToValueAtTime(part.to * pitch, at + part.duration)
    source.connect(input).connect(env)
    source.start(at, Math.random())
  } else {
    source = ctx.createOscillator()
    source.type = part.type
    source.frequency.setValueAtTime(part.from * pitch, at)
    source.frequency.exponentialRampToValueAtTime(part.to * pitch, at + part.bend)
    source.connect(env)
    source.start(at)
  }
  env.connect(bus)
  source.stop(at + part.duration + .01)
}

const between = (min, max) => min + Math.random() * (max - min)

// Build one looping or randomly timed layer of the surroundings at a time.
function ambientScene(ctx, destination, { room, sky, weather }) {
  const rain = /rain|storm|hujan/.test(weather)
  const gusty = /wind|storm|angin/.test(weather)
  const indoor = room === 'kitchen' || room === 'bath'
  // Outdoor sounds arrive muffled and quieter through the walls.
  const outside = indoor ? .28 : room === 'garden' ? 1 : .75
  const out = ctx.createGain()
  out.gain.setValueAtTime(0, ctx.currentTime)
  out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.6)
  out.connect(destination)
  const loops = [], events = []

  const loop = source => {
    source.start(ctx.currentTime)
    loops.push(source)
    return source
  }
  const bed = (type, hz, volume, q) => {
    const source = ctx.createBufferSource()
    source.buffer = noiseBuffer(ctx)
    source.loop = true
    const level = ctx.createGain()
    level.gain.value = volume
    const filter = filterNode(ctx, type, hz, q)
    source.connect(filter).connect(level).connect(out)
    loop(source)
    return { filter, level }
  }
  const sway = (param, hz, depth) => {
    const lfo = ctx.createOscillator()
    const amount = ctx.createGain()
    lfo.frequency.value = hz
    amount.gain.value = depth
    lfo.connect(amount).connect(param)
    loop(lfo)
  }
  const every = (min, max, play) => events.push({ min, max, play, next: ctx.currentTime + Math.random() * max })
  const panned = () => {
    if (!ctx.createStereoPanner) return out
    const panner = ctx.createStereoPanner()
    panner.pan.value = between(-.7, .7)
    panner.connect(out)
    return panner
  }

  // Slowly moving wind under every scene.
  const wind = bed('lowpass', indoor ? 260 : 420, (gusty ? .11 : .065) * (indoor ? .5 : 1))
  sway(wind.filter.frequency, gusty ? .13 : .07, gusty ? 210 : 130)
  sway(wind.level.gain, .05, .025 * outside)

  if (rain) {
    bed('lowpass', indoor ? 1100 : 5200, .042 * outside + .008)
    bed('highpass', 2600, .012 * outside)
    every(.1, .45, at => render(panned(), at, thump(between(900, 2100), between(500, 900), .03, .05, .012 * outside)))
  }

  if (sky === 'morning' || sky === 'day') {
    if (!rain) {
      const [min, max] = sky === 'morning' ? [.9, 3.2] : [2.2, 6.5]
      every(min, max, at => {
        const bus = panned()
        const base = between(2100, 3900)
        const notes = 2 + Math.floor(Math.random() * 4)
        const rise = Math.random() < .5
        let delay = 0
        for (let i = 0; i < notes; i++) {
          const length = between(.045, .13)
          const hz = base * between(.85, 1.2)
          render(bus, at, [hz, hz * (rise ? between(1.08, 1.4) : between(.72, .93)), length, delay, between(.011, .022) * outside])
          delay += length + between(.015, .09)
        }
      })
    }
  } else if (sky === 'sunset') {
    const buzz = bed('bandpass', 5200, .026 * outside * (rain ? .3 : 1), 14)
    sway(buzz.level.gain, 23, .017 * outside * (rain ? .3 : 1))
    if (!rain) every(5, 11, at => render(panned(), at, [2600, 1900, .22, 0, .011 * outside]))
  } else if (sky === 'night') {
    const quiet = rain ? .35 : 1
    for (const hz of [4300, 3750]) {
      const bus = panned()
      every(.55, 1.25, at => {
        for (let i = 0; i < 3; i++) render(bus, at, [hz, hz * .99, .024, i * .036, .012 * outside * quiet])
      })
    }
    if (!rain && !indoor) every(11, 26, at => {
      const bus = panned()
      render(bus, at, [410, 370, .34, 0, .016 * outside])
      render(bus, at, [390, 340, .55, .46, .016 * outside])
    })
  }

  if (room === 'kitchen') {
    // A low stove hum and the crackle of the fire.
    const hum = ctx.createOscillator()
    const level = ctx.createGain()
    hum.frequency.value = 98
    level.gain.value = .011
    hum.connect(level).connect(out)
    loop(hum)
    every(.09, .6, at => render(out, at, puff('highpass', between(1500, 3600), 2000, between(.012, .035), between(.008, .03), 0, .001)))
  } else if (room === 'bath') {
    every(.9, 2.8, at => {
      const hz = between(650, 1100)
      const bus = panned()
      render(bus, at, thump(hz, hz * 2.1, .045, .09, .026))
      render(bus, at, thump(hz, hz * 2.1, .045, .08, .008, .15))
    })
  }

  return {
    update() {
      const now = ctx.currentTime
      for (const event of events) {
        // Never queue a backlog after the context has been suspended.
        if (event.next < now) event.next = now + Math.random() * event.min
        while (event.next < now + .5) {
          event.play(event.next)
          event.next += between(event.min, event.max)
        }
      }
    },
    stop(fade) {
      const now = ctx.currentTime
      out.gain.setTargetAtTime(0, now, fade / 4)
      for (const source of loops) source.stop(now + fade)
      loops[0].onended = () => out.disconnect()
    },
  }
}

function rms(samples) {
  let energy = 0
  for (const x of samples) energy += x * x
  return Math.sqrt(energy / samples.length)
}

// Analyze 20 ms frames once. The level envelope stays in memory only for playback.
const speechFloor = .008
function analyzeSpeech(buffer) {
  const pcm = buffer.getChannelData(0)
  const rate = buffer.sampleRate
  const end = Math.min(pcm.length, rate * maxSeconds)
  const window = Math.round(rate * .02)
  const levels = []
  let first, last
  for (let pos = 0; pos < end; pos += window) {
    const level = rms(pcm.subarray(pos, Math.min(pos + window, end)))
    levels.push(level)
    if (level < speechFloor) continue
    first ??= pos
    last = pos + window
  }
  if (first == null) return null
  // A quiet voice should still animate, but a single loud pop shouldn't set
  // the scale for the whole clip. Leave room for consonants at both ends.
  const voiced = levels.filter(n => n >= speechFloor).sort((a, b) => a - b)
  const reference = Math.max(.018, voiced[Math.floor((voiced.length - 1) * .9)] * 1.15)
  const from = Math.max(0, first / rate - .12)
  const until = Math.min(end / rate, last / rate + .16)
  return { from, duration: until - from, levels, step: window / rate, reference }
}

function microphoneMessage(error) {
  switch (error.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Izinkan mikrofon di pengaturan situs, lalu coba lagi.'
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'Mikrofon tidak ditemukan. Coba sambungkan dulu, ya!'
    case 'NotReadableError':
    case 'AbortError':
      return 'Mikrofon sedang bermasalah. Tutup aplikasi lain yang memakainya, lalu coba lagi.'
    default:
      return 'Mikrofon belum bisa dipakai. Ketuk lagi untuk mencoba.'
  }
}

export function createAudio() {
  let ctx, fxBus, musicBus, musicTimer, voice, band
  let ambienceBus, ambienceTimer, scene, sceneKey, place
  let ambient = true
  let style = 'softron'
  // The latest recording only lives in memory for the current session.
  let lastClip
  let lastReaction = -Infinity
  const activeReactions = new Set()
  let sound = true
  let music = false
  let disposed = false
  const page = globalThis.document

  function mix() {
    if (!ctx || ctx.state === 'closed') return
    const quiet = voice || page?.hidden
    fxBus.gain.setTargetAtTime(sound && !quiet ? 1 : 0, ctx.currentTime, .012)
    musicBus.gain.setTargetAtTime(music && !quiet ? 1 : 0, ctx.currentTime, .04)
    mixAmbience(!quiet)
    if (!music || page?.hidden) {
      clearInterval(musicTimer)
      musicTimer = undefined
    } else if (musicTimer == null) {
      let step = 0
      let next = ctx.currentTime
      const schedule = () => {
        // Never queue a backlog of notes after a tab has been suspended.
        next = Math.max(next, ctx.currentTime)
        while (next < ctx.currentTime + .18) {
          const bar = Math.floor(step / 8)
          const beat = step % 8
          const note = melody[bar][beat]
          if (beat === 0 || beat === 4) {
            const low = toHz(bass[bar] + (beat === 4 ? 7 : 0))
            tone(musicBus, next, low, low, 1.2, 0, .053)
          }
          if (note) {
            const key = toHz(note)
            tone(musicBus, next, key, key, .84, 0, .042)
            tone(musicBus, next, key * 3, key * 3, .19, 0, .008)
          }
          step = (step + 1) % 64
          next += 30 / 88
        }
      }
      schedule()
      musicTimer = setInterval(schedule, 100)
    }
  }

  function mixAmbience(audible) {
    const live = audible && ambient && sound && !disposed && !!place && !!ctx.createBiquadFilter
    ambienceBus.gain.setTargetAtTime(live ? 1 : 0, ctx.currentTime, live ? .3 : .02)
    if (!live) return stopAmbience(.12)
    const key = [place.room, place.sky, place.weather].join()
    if (key !== sceneKey) {
      scene?.stop(1.6)
      scene = ambientScene(ctx, ambienceBus, place)
      sceneKey = key
    }
    ambienceTimer ??= setInterval(() => {
      if (ctx.state === 'running') scene?.update()
    }, 250) ?? 0
  }

  function stopAmbience(fade) {
    clearInterval(ambienceTimer)
    ambienceTimer = undefined
    scene?.stop(fade)
    scene = sceneKey = undefined
  }

  function unlock() {
    if (disposed) return
    if (!ctx || ctx.state === 'closed') {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Context) return
      try {
        ctx = new Context()
        fxBus = ctx.createGain()
        musicBus = ctx.createGain()
        ambienceBus = ctx.createGain()
        ambienceBus.connect(ctx.destination)
        scene = sceneKey = undefined
        fxBus.connect(ctx.destination)
        musicBus.connect(ctx.destination)
        mix()
      } catch {
        ctx = undefined
        return
      }
    }
    if (ctx.state !== 'running') return ctx.resume?.().catch(() => {})
  }

  const canPlay = () => sound && !voice && !disposed && !page?.hidden

  // Browsers hold audio back until the first tap. Drop older cues instead of playing them all at once.
  function whenAwake(start) {
    const resumed = unlock()
    if (!ctx) return
    if (!resumed) return start()
    const asked = performance.now()
    resumed.then(() => {
      if (canPlay() && ctx?.state === 'running' && performance.now() - asked < 300) start()
    })
  }

  // Bongo, shaker, bass and marimba for the length of one dance. Any other action stops the band.
  function dance(playing = true) {
    if (band) {
      band.gain.setTargetAtTime(0, ctx.currentTime, .03)
      band = undefined
      musicBus.gain.cancelScheduledValues?.(ctx.currentTime)
      mix()
    }
    if (!playing || !canPlay()) return
    whenAwake(() => {
      const bus = band = ctx.createGain()
      bus.connect(fxBus)
      const { first, beat, low, melody } = groove, from = ctx.currentTime
      // The background tune steps aside.
      musicBus.gain.setTargetAtTime(0, from, .04)
      musicBus.gain.setTargetAtTime(music ? 1 : 0, from + first + beat * low.length, .3)
      for (const [i, note] of low.entries()) {
        const at = from + first + i * beat, hz = toHz(note)
        tone(bus, at, hz, hz, .3, 0, .075, 'triangle')
        for (const part of effects.bongoLow) render(bus, at, part, i % 4 ? .5 : .7)
        if (i < low.length - 1) for (const part of effects.bongoHigh) render(bus, at + beat / 2, part, .42, i % 2 ? 1.12 : 1)
        for (const half of [0, .5]) {
          render(bus, at + half * beat, shaker, half ? 1.3 : .8)
          const key = melody[i * 2 + half * 2]
          if (!key) continue
          tone(bus, at + half * beat, toHz(key), toHz(key), .34, 0, .046)
          tone(bus, at + half * beat, toHz(key) * 3, toHz(key) * 3, .09, 0, .012)
        }
      }
    })
  }

  function stopReactions() {
    dance(false)
    lastReaction = -Infinity
    for (const source of activeReactions) {
      source.onended = null
      source.stop()
      source.disconnect()
    }
    activeReactions.clear()
  }

  async function react(part, side, variation = Math.random(), { gain = 1, pitch = 1 } = {}) {
    if (!canPlay() || !Object.hasOwn(reactions, part)) return
    const now = performance.now()
    if (now - lastReaction < 145) return
    const resumed = unlock()
    if (!ctx?.createBuffer || !ctx.createBufferSource) return
    lastReaction = now
    // Discard stale taps instead of replaying a burst when audio resumes.
    if (resumed) await resumed
    if (!canPlay() || ctx?.state !== 'running' || lastReaction !== now || performance.now() - now > 200) return
    const amount = Number.isFinite(variation) ? Math.min(1, Math.max(0, variation)) : .5
    const source = ctx.createBufferSource()
    source.buffer = synthesize(ctx, reactions[part], side, amount)
    if (pitch !== 1 && source.playbackRate) source.playbackRate.value = pitch
    if (gain !== 1) {
      const level = ctx.createGain()
      level.gain.value = gain
      source.connect(level).connect(fxBus)
    } else source.connect(fxBus)
    source.onended = () => {
      activeReactions.delete(source)
      source.disconnect()
    }
    source.start()
    activeReactions.add(source)
  }

  const within = (value, min, max, fallback) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback

  function play(name, options = {}) {
    const gain = within(options.gain, 0, 2, 1)
    const pitch = within(options.pitch, .25, 4, 1)
    const pan = within(options.pan, -1, 1, 0)
    const part = name === 'punch' ? 'belly' : name
    if (Object.hasOwn(reactions, part)) return react(part, Math.sign(pan), undefined, { gain, pitch })
    if (!canPlay() || !Object.hasOwn(effects, name)) return
    whenAwake(() => {
      let bus = fxBus
      if (pan && ctx.createStereoPanner) {
        bus = ctx.createStereoPanner()
        bus.pan.value = pan
        bus.connect(fxBus)
      }
      for (const note of effects[name]) render(bus, ctx.currentTime, note, gain, pitch)
    })
  }

  function releaseMic(session) {
    clearTimeout(session.deadline)
    clearInterval(session.meter)
    session.input?.disconnect()
    session.input = null
    session.analyser?.disconnect()
    session.analyser = null
    for (const track of session.stream?.getTracks() ?? []) track.stop()
    session.stream = null
  }

  function finish(session, error) {
    if (!session || session !== voice) return
    voice = null
    const rec = session.recorder
    if (rec) {
      rec.ondataavailable = rec.onstop = rec.onerror = null
      // A device disappearing during a stop can make the native recorder throw.
      // Always continue to release the stream in that case.
      if (rec.state !== 'inactive') {
        try { rec.stop() } catch { /* already interrupted */ }
      }
    }
    releaseMic(session)
    clearTimeout(session.tail)
    for (const node of session.nodes ?? []) {
      node.stop?.()
      node.disconnect()
    }
    if (session.source) {
      session.source.onended = null
      try { session.source.stop() } catch { /* playback failed before it started */ }
      session.source.disconnect()
    }
    mix()
    session.onLevel?.(0)
    session.onState?.('idle')
    if (error) session.onError?.(error)
  }

  function meterInput(session) {
    const samples = new Float32Array(session.analyser.fftSize)
    let spoken = false
    let voicedFrames = 0
    let lastSound = performance.now()
    session.meter = setInterval(() => {
      if (session !== voice || !session.recording) return
      session.analyser.getFloatTimeDomainData(samples)
      const intensity = rms(samples)
      const signal = Math.max(0, intensity - speechFloor)
      session.onLevel?.(Math.sqrt(signal / (signal + .07)))
      const now = performance.now()
      if (intensity > (spoken ? speechFloor : .01)) {
        lastSound = now
        // A sustained soft voice can end the recording too. Require more
        // evidence near the noise floor to avoid stopping on a brief rustle.
        voicedFrames += intensity > .021 ? 2 : 1
        if (voicedFrames >= 6) spoken = true
      } else {
        voicedFrames = 0
        if (spoken && now - lastSound >= 950) stopVoice()
      }
    }, 32)
  }

  function meterOutput(session, clip, start) {
    if (!session.onLevel) return
    let previous = start, level = 0
    session.meter = setInterval(() => {
      if (session !== voice) return
      // Follow actual audio playout, including pitch speed and delayed frames.
      const time = ctx.getOutputTimestamp?.().contextTime ?? ctx.currentTime
      if (time <= previous) return
      const pos = (clip.from + (time - start) * session.source.playbackRate.value) / clip.step - .5
      const index = Math.floor(pos)
      const mix = pos - index
      const rmsNow = (1 - mix) * (clip.levels[index] ?? 0) + mix * (clip.levels[index + 1] ?? 0)
      const normalized = Math.max(0, rmsNow - speechFloor) / (clip.reference - speechFloor)
      const target = Math.sqrt(Math.min(1, normalized))
      // Open briskly on each syllable and let the jaw settle during pauses.
      const tau = target > level ? .014 : .036
      level += (target - level) * (1 - Math.exp(-(time - previous) / tau))
      previous = time
      session.onLevel(level < .015 ? 0 : level)
    }, 20)
  }

  function connectStyle(session, source, { bass, ring, echo }) {
    const nodes = session.nodes = []
    const add = node => (nodes.push(node), node)
    const output = ctx.destination
    if (bass && ctx.createBiquadFilter) {
      const shelf = add(filterNode(ctx, 'lowshelf', 240))
      shelf.gain.value = bass
      source.connect(shelf).connect(output)
    } else if (ring && ctx.createOscillator) {
      // Blend a ring modulated copy with the dry voice so words stay clear.
      const dry = add(ctx.createGain())
      const modulated = add(ctx.createGain())
      const carrier = add(ctx.createOscillator())
      dry.gain.value = .5
      modulated.gain.value = 0
      carrier.frequency.value = ring
      carrier.connect(modulated.gain)
      source.connect(dry).connect(output)
      source.connect(modulated).connect(output)
      carrier.start()
    } else if (echo && ctx.createDelay) {
      const delay = add(ctx.createDelay(1))
      const feedback = add(ctx.createGain())
      const wet = add(ctx.createGain())
      delay.delayTime.value = echo
      feedback.gain.value = .34
      wet.gain.value = .45
      source.connect(output)
      source.connect(delay).connect(feedback).connect(delay)
      delay.connect(wet).connect(output)
    } else source.connect(output)
  }

  // Only the decoded clip reaches the speakers. The live mic is disconnected.
  function playClip(session, buffer, clip) {
    const effect = styles[style]
    const source = session.source = ctx.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = effect.rate
    connectStyle(session, source, effect)
    source.onended = () => {
      if (effect.tail && session === voice) session.tail = setTimeout(() => finish(session), effect.tail * 1000)
      else finish(session)
    }
    const start = ctx.currentTime
    source.start(start, clip.from, clip.duration)
    meterOutput(session, clip, start)
    session.onState?.('playing')
  }

  function replayVoice(callbacks = lastClip?.callbacks) {
    if (disposed || !lastClip || page?.hidden) return false
    finish(voice)
    stopReactions()
    unlock()
    if (!ctx?.createBufferSource) return false
    const session = voice = { ...callbacks }
    mix()
    try {
      playClip(session, lastClip.buffer, lastClip.clip)
    } catch {
      finish(session, 'Rekamannya belum bisa diputar. Coba bicara lagi, ya!')
      return false
    }
    return true
  }

  async function repeat(session, chunks) {
    if (voice !== session) return
    session.recording = false
    releaseMic(session)
    try {
      const data = await new Blob(chunks, { type: session.recorder.mimeType }).arrayBuffer()
      if (voice !== session) return
      const buffer = await ctx.decodeAudioData(data)
      if (voice !== session) return
      const clip = analyzeSpeech(buffer)
      if (!clip) return finish(session, silenceMessage)
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => {})
        await new Promise(resolve => setTimeout(resolve, 200))
        if (voice !== session) return
        if (ctx.state !== 'running') return finish(session, 'Ketuk mikrofon lagi untuk mengaktifkan suara.')
      }
      lastClip = { buffer, clip, callbacks: session.callbacks }
      playClip(session, buffer, clip)
    } catch {
      finish(session, 'Rekamannya belum bisa diputar. Coba bicara lagi, ya!')
    }
  }

  async function startVoice(callbacks = {}) {
    if (disposed) return
    finish(voice)
    stopReactions()
    const session = voice = { ...callbacks, callbacks }
    // Silence effects and surroundings before the microphone opens.
    mix()
    session.onState?.('requesting')
    if (globalThis.isSecureContext === false) return finish(session, 'Buka Softron lewat HTTPS agar mikrofon bisa dipakai.')
    unlock()
    if (!ctx || !globalThis.navigator?.mediaDevices?.getUserMedia || !globalThis.MediaRecorder) {
      return finish(session, 'Peramban ini belum mendukung perekaman suara.')
    }
    mix()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      // Cancellation can happen while a native permission prompt is open.
      if (voice !== session) {
        for (const track of stream.getTracks()) track.stop()
        return
      }
      session.stream = stream
      const rec = session.recorder = new MediaRecorder(stream)
      const chunks = []
      rec.ondataavailable = event => { if (event.data.size) chunks.push(event.data) }
      rec.onstop = () => repeat(session, chunks)
      rec.onerror = () => finish(session, 'Rekaman terhenti. Coba nyalakan mikrofon lagi.')
      session.input = ctx.createMediaStreamSource(stream)
      session.analyser = ctx.createAnalyser()
      session.analyser.fftSize = 2048
      session.input.connect(session.analyser)
      rec.start()
      session.recording = true
      session.deadline = setTimeout(stopVoice, 1000 * maxSeconds)
      meterInput(session)
      session.onState?.('recording')
    } catch (error) {
      finish(session, microphoneMessage(error))
    }
  }

  function stopVoice() {
    if (!voice?.recording) return
    voice.recording = false
    try {
      if (voice.recorder.state !== 'inactive') voice.recorder.stop()
    } catch {
      return finish(voice, 'Rekaman terhenti. Coba nyalakan mikrofon lagi.')
    }
    releaseMic(voice)
    voice.onLevel?.(0)
  }

  function onVisibility() {
    if (page.hidden) {
      stopReactions()
      finish(voice)
    }
    else if (music || (ctx && place)) unlock()
    mix()
  }
  page?.addEventListener('visibilitychange', onVisibility)

  return {
    unlock, play, react, dance, startVoice, stopVoice, replayVoice,
    setAmbience({ room = 'home', sky = 'day', weather = 'clear' } = {}) {
      place = { room: String(room), sky: String(sky), weather: String(weather) }
      mix()
    },
    setAmbient(enabled) { ambient = !!enabled; mix() },
    setVoiceStyle(id) {
      if (!Object.hasOwn(styles, id)) return false
      style = id
      return true
    },
    cancelVoice: () => finish(voice),
    setSound(enabled) { sound = !!enabled; if (!sound) stopReactions(); mix() },
    setMusic(enabled) { music = !!enabled; if (music) unlock(); mix() },
    dispose() {
      disposed = true
      music = false
      stopReactions()
      finish(voice)
      if (ctx) stopAmbience(.05)
      lastClip = undefined
      clearInterval(musicTimer)
      page?.removeEventListener('visibilitychange', onVisibility)
      if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
    },
  }
}
