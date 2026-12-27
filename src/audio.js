// Each note is [start Hz, end Hz, duration, delay, gain, waveform].
const effects = {
  tap: [[570, 780, .065, 0, .065]],
  pet: [[440, 645, .16, 0, .07], [660, 850, .22, .12, .06]],
  poke: [[480, 165, .13, 0, .11], [820, 350, .075, 0, .04]],
  punch: [[180, 45, .17, 0, .14, 'triangle'], [325, 80, .09, 0, .07]],
  jump: [[245, 950, .23, 0, .085, 'triangle'], [490, 1900, .19, .02, .028]],
  laugh: [[520, 880, .1, 0, .085], [620, 970, .12, .13, .085], [740, 540, .14, .29, .08]],
  eat: [[230, 90, .11, 0, .12, 'triangle'], [390, 190, .08, .12, .08, 'triangle'], [240, 480, .18, .21, .07]],
  wash: [[340, 560, .11, 0, .065], [470, 810, .13, .08, .07], [650, 1120, .14, .23, .06], [500, 830, .11, .36, .055]],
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

// Leave room for consonants at both ends, skipping the wait before/after speech.
function speechRange(buffer) {
  const pcm = buffer.getChannelData(0)
  const rate = buffer.sampleRate
  const end = Math.min(pcm.length, rate * maxSeconds)
  const window = Math.round(rate * .02)
  let first, last
  for (let pos = 0; pos < end; pos += window) {
    if (rms(pcm.subarray(pos, Math.min(pos + window, end))) < .008) continue
    first ??= pos
    last = pos + window
  }
  if (first == null) return null
  const from = Math.max(0, first / rate - .12)
  const until = Math.min(end / rate, last / rate + .16)
  return [from, until - from]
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
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }

  function play(name) {
    if (!sound || voice || disposed || page?.hidden || !Object.hasOwn(effects, name)) return
    unlock()
    if (ctx) for (const note of effects[name]) tone(fxBus, ctx.currentTime, ...note)
  }

  function releaseMic(session) {
    clearTimeout(session.deadline)
    clearInterval(session.meter)
    session.input?.disconnect()
    session.input = null
    for (const track of session.stream?.getTracks() ?? []) track.stop()
    session.stream = null
  }

  function finish(session, error) {
    if (!session || session !== voice) return
    voice = null
    const rec = session.recorder
    if (rec) {
      rec.ondataavailable = rec.onstop = rec.onerror = null
      if (rec.state !== 'inactive') rec.stop()
    }
    releaseMic(session)
    if (session.source) {
      session.source.onended = null
      session.source.stop()
      session.source.disconnect()
    }
    session.analyser?.disconnect()
    mix()
    session.onLevel?.(0)
    session.onState?.('idle')
    if (error) session.onError?.(error)
  }

  function meter(session) {
    const samples = new Float32Array(session.analyser.fftSize)
    let spoken = false
    let loudFrames = 0
    let lastSound = performance.now()
    session.meter = setInterval(() => {
      session.analyser.getFloatTimeDomainData(samples)
      const intensity = rms(samples)
      session.onLevel?.(Math.min(1, Math.sqrt(intensity * 6)))
      if (!session.recording) return
      const now = performance.now()
      if (intensity > (spoken ? .012 : .021)) {
        lastSound = now
        if (++loudFrames >= 3) spoken = true
      } else {
        loudFrames = 0
        if (spoken && now - lastSound >= 950) stopVoice()
      }
    }, 32)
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
      const range = speechRange(buffer)
      if (!range) return finish(session, silenceMessage)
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
      source.connect(session.analyser).connect(ctx.destination)
      source.onended = () => finish(session)
      source.start(0, ...range)
      meter(session)
      session.onState?.('playing')
    } catch {
      finish(session, 'Rekamannya belum bisa diputar. Coba bicara lagi, ya!')
    }
  }

  async function startVoice(callbacks = {}) {
    if (disposed) return
    finish(voice)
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
      meter(session)
      session.onState?.('recording')
    } catch (error) {
      finish(session, microphoneMessage(error))
    }
  }

  function stopVoice() {
    if (!voice?.recording) return
    voice.recording = false
    if (voice.recorder.state !== 'inactive') voice.recorder.stop()
    releaseMic(voice)
    voice.onLevel?.(0)
  }

  function onVisibility() {
    if (page.hidden) finish(voice)
    else if (music) unlock()
    mix()
  }
  page?.addEventListener('visibilitychange', onVisibility)

  return {
    unlock, play, startVoice, stopVoice,
    cancelVoice: () => finish(voice),
    setSound(enabled) { sound = !!enabled; mix() },
    setMusic(enabled) { music = !!enabled; if (music) unlock(); mix() },
    dispose() {
      disposed = true
      music = false
      finish(voice)
      clearInterval(musicTimer)
      page?.removeEventListener('visibilitychange', onVisibility)
      if (ctx && ctx.state !== 'closed') ctx.close().catch(() => {})
    },
  }
}
