// Each note is [start Hz, end Hz, duration, delay, gain, waveform].
const effects = {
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
  env.gain.setValueAtTime(0, at)
  env.gain.linearRampToValueAtTime(gain, at + .009)
  env.gain.exponentialRampToValueAtTime(.0001, at + duration)
  osc.connect(env).connect(bus)
  osc.start(at)
  osc.stop(at + duration + .01)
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
  let ctx, fxBus, musicBus, musicTimer, voice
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

  function unlock() {
    if (disposed) return
    if (!ctx || ctx.state === 'closed') {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Context) return
      try {
        ctx = new Context()
        fxBus = ctx.createGain()
        musicBus = ctx.createGain()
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

  function stopReactions() {
    lastReaction = -Infinity
    for (const source of activeReactions) {
      source.onended = null
      source.stop()
      source.disconnect()
    }
    activeReactions.clear()
  }

  async function react(part, side, variation = Math.random()) {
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
    source.connect(fxBus)
    source.onended = () => {
      activeReactions.delete(source)
      source.disconnect()
    }
    source.start()
    activeReactions.add(source)
  }

  function play(name) {
    if (name === 'punch') return react('belly')
    if (Object.hasOwn(reactions, name)) return react(name)
    if (!canPlay() || !Object.hasOwn(effects, name)) return
    unlock()
    if (ctx) for (const note of effects[name]) tone(fxBus, ctx.currentTime, ...note)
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
      const source = session.source = ctx.createBufferSource()
      source.buffer = buffer
      source.playbackRate.value = 1.33
      // Only the decoded clip reaches the speakers. The live mic is disconnected.
      source.connect(ctx.destination)
      source.onended = () => finish(session)
      const start = ctx.currentTime
      source.start(start, clip.from, clip.duration)
      meterOutput(session, clip, start)
      session.onState?.('playing')
    } catch {
      finish(session, 'Rekamannya belum bisa diputar. Coba bicara lagi, ya!')
    }
  }

  async function startVoice(callbacks = {}) {
    if (disposed) return
    finish(voice)
    stopReactions()
    const session = voice = { ...callbacks }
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
    else if (music) unlock()
    mix()
  }
  page?.addEventListener('visibilitychange', onVisibility)

  return {
    unlock, play, react, startVoice, stopVoice,
    cancelVoice: () => finish(voice),
    setSound(enabled) { sound = !!enabled; if (!sound) stopReactions(); mix() },
    setMusic(enabled) { music = !!enabled; if (music) unlock(); mix() },
    dispose() {
      disposed = true
      music = false
      stopReactions()
      finish(voice)
      clearInterval(musicTimer)
      page?.removeEventListener('visibilitychange', onVisibility)
      if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
    },
  }
}
