import test from 'node:test'
import assert from 'node:assert/strict'
import { createAudio, groove, voiceStyles } from '../src/audio.js'
import { createMotion } from '../src/motion.js'

// Stub the native permission prompt, recorder and graph. No microphone or
// real-time waits are required in CI. Each test owns its voice session.
function setup(t) {
  const states = [], errors = [], levels = [], clips = []
  const track = { stopped: false, stop() { this.stopped = true } }
  const stream = { getTracks: () => [track] }
  const page = new EventTarget()
  const device = { getUserMedia: async () => stream }
  const pcm = new Float32Array(8000)
  pcm.fill(.18, 1000, 2000)
  const fake = { signal: .1, now: 0, sources: [], intervals: new Map(), ids: 0 }

  const param = () => ({
    value: 0, setTargetAtTime() {}, setValueAtTime() {},
    linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {},
  })
  const node = () => ({
    context: fake.context,
    connect: target => target,
    disconnect() { this.disconnected = true },
    gain: param(), frequency: param(), Q: param(), pan: param(), delayTime: param(),
    getFloatTimeDomainData: data => data.fill(fake.signal),
  })
  // Scheduled sources remember whether they were given an end.
  const scheduled = () => {
    const source = { ...node(), playbackRate: {}, start() {}, stop(at) { this.stopAt = at ?? 0 } }
    fake.sources.push(source)
    return source
  }
  class Context {
    constructor() { fake.context = this }
    state = 'running'
    currentTime = 0
    createGain = node
    createMediaStreamSource = node
    createOscillator = scheduled
    createBiquadFilter = node
    createStereoPanner = node
    createDelay = node
    createAnalyser = node
    decodeAudioData = async () => ({ sampleRate: 1000, getChannelData: () => pcm })
    createBuffer(count, length, sampleRate) {
      const channels = Array.from({ length: count }, () => new Float32Array(length))
      return { sampleRate, duration: length / sampleRate, getChannelData: i => channels[i] }
    }
    createBufferSource() {
      const source = scheduled()
      source.start = function (...args) {
        // Looping noise belongs to effects and surroundings, not to clips.
        if (!this.loop) clips.push({ args, source: this })
      }
      source.stop = function (at) { this.stopped = true; this.stopAt = at ?? 0 }
      return source
    }
    async close() { this.state = 'closed' }
  }
  class Recorder {
    constructor() { fake.recorder = this }
    start() { this.state = 'recording' }
    stop() {
      this.state = 'inactive'
      queueMicrotask(() => {
        this.ondataavailable?.({ data: new Blob(['fake']) })
        this.onstop?.()
      })
    }
  }
  const override = (key, value) => {
    const desc = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, value })
    t.after(() => desc ? Object.defineProperty(globalThis, key, desc) : delete globalThis[key])
  }
  override('document', page)
  override('AudioContext', Context)
  override('MediaRecorder', Recorder)
  override('navigator', { mediaDevices: device })
  t.mock.method(globalThis, 'setInterval', fn => {
    fake.tick = fn
    fake.intervals.set(++fake.ids, fn)
    return fake.ids
  })
  t.mock.method(globalThis, 'clearInterval', id => { fake.intervals.delete(id) })
  t.mock.method(globalThis, 'setTimeout', (fn, delay) => { fake.deadline = { fn, delay } })
  t.mock.method(performance, 'now', () => fake.now)
  const audio = createAudio()
  t.after(() => audio.dispose())
  const start = () => audio.startVoice({
    onState: s => states.push(s),
    onError: e => errors.push(e),
    onLevel: n => levels.push(n),
  })
  return { fake, audio, device, track, stream, states, errors, levels, clips, page, pcm, start }
}

const settle = () => new Promise(resolve => setImmediate(resolve))

test('body reactions have distinct, bounded waveforms with a mild stereo bias', async t => {
  const { audio, fake, clips } = setup(t)
  const durations = new Set()
  const parts = ['head', 'hand', 'foot', 'belly', 'tail']
  for (const part of parts) {
    for (const side of [-1, 1]) {
      fake.now += 250
      await audio.react(part, side, .5)
      const { buffer } = clips.at(-1).source
      durations.add(buffer.duration)
      assert.ok(buffer.duration > .15 && buffer.duration < .45)
      const peak = [0, 1].map(index => {
        const data = buffer.getChannelData(index)
        assert.ok(data.every(Number.isFinite))
        assert.ok(Math.abs(data[0]) < .001 && Math.abs(data.at(-1)) < .001)
        return data.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
      })
      assert.ok(peak.every(value => value > .02 && value < .35))
      assert.equal(Math.sign(peak[1] - peak[0]), side)
    }
  }
  assert.equal(durations.size, parts.length)
  assert.equal(clips.length, 2 * parts.length)
})

test('rapid taps are throttled across parts, and variation is bounded', async t => {
  const { audio, fake, clips } = setup(t)
  await audio.react('head', 1, -20)
  for (let i = 0; i < 25; i++) await audio.react('hand', -1, .4)
  assert.equal(clips.length, 1)
  fake.now += 160
  await audio.react('head', 1, 20)
  const durations = clips.map(clip => clip.source.buffer.duration)
  assert.equal(clips.length, 2)
  assert.ok(durations[0] > .2 && durations[0] < durations[1] && durations[1] < .26)
})

test('meal cues are short, distinct and centered, with extra texture for crisp fruit', async t => {
  const { audio, clips, fake } = setup(t)
  // Repeat the same variation and grain pattern on every run.
  let seed = 17
  t.mock.method(Math, 'random', () => {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  })
  const names = ['crunch', 'bite', 'sip', 'gulp', 'full']
  const lengths = new Set()
  const texture = {}
  for (const name of names) {
    fake.now += 450
    const before = clips.length
    await audio.play(name)
    assert.equal(clips.length, before + 1)
    const { source } = clips.at(-1)
    const { buffer } = source
    const data = buffer.getChannelData(0)
    assert.deepEqual(data, buffer.getChannelData(1))
    assert.ok(data.every(Number.isFinite))
    assert.ok(Math.abs(data[0]) < .001 && Math.abs(data.at(-1)) < .001)
    const peak = data.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
    assert.ok(peak > .025 && peak < .35)
    assert.ok(buffer.duration > .1 && buffer.duration < .4)
    lengths.add(buffer.duration)
    // Compare adjacent-sample changes over the first 50 ms.
    const attack = data.subarray(0, Math.round(buffer.sampleRate * .05))
    texture[name] = attack.reduce((n, x, i) => i ? n + (x - attack[i - 1]) ** 2 : n, 0)
    source.onended()
    assert.equal(source.disconnected, true)
  }
  assert.equal(lengths.size, names.length)
  assert.ok(texture.crunch > texture.bite * 2)
})

test('meal cues stop on mute, recording or hidden tab and never queue for later', async t => {
  const { audio, clips, page, start } = setup(t)
  await audio.play('sip')
  audio.setSound(false)
  await audio.play('bite')
  assert.equal(clips[0].source.stopped, true)
  audio.setSound(true)
  await audio.play('crunch')
  await start()
  assert.equal(clips[1].source.stopped, true)
  await audio.play('gulp')
  audio.cancelVoice()
  await audio.play('full')
  page.hidden = true
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(clips[2].source.stopped, true)
  await audio.play('bite')
  page.hidden = false
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(clips.length, 3)
})

test('groom cues are short, centered and distinct, with crisper texture for toothbrush', async t => {
  const { audio, clips, fake } = setup(t)
  let seed = 29
  t.mock.method(Math, 'random', () => {
    seed = seed * 16807 % 2147483647
    return seed / 2147483647
  })
  const texture = {}
  const durations = {}
  for (const name of ['lather', 'bristle']) {
    fake.now += 450
    await audio.play(name)
    const { source } = clips.at(-1)
    const { buffer } = source
    const data = buffer.getChannelData(0)
    assert.deepEqual(data, buffer.getChannelData(1))
    assert.ok(data.every(Number.isFinite))
    assert.ok(Math.abs(data[0]) < .001 && Math.abs(data.at(-1)) < .001)
    const peak = data.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
    assert.ok(peak > .02 && peak < .35)
    assert.ok(buffer.duration > .1 && buffer.duration < .3)
    durations[name] = buffer.duration
    const attack = data.subarray(0, Math.round(buffer.sampleRate * .05))
    texture[name] = attack.reduce((n, x, i) => i ? n + (x - attack[i - 1]) ** 2 : n, 0)
    source.onended()
    assert.equal(source.disconnected, true)
  }
  assert.notEqual(durations.lather, durations.bristle)
  assert.ok(texture.bristle > texture.lather * 1.5)

  fake.now += 450
  await audio.play('yawn')
  const { buffer: yawnBuf } = clips.at(-1).source
  assert.ok(yawnBuf.duration > .25 && yawnBuf.duration < .42)
  assert.deepEqual(yawnBuf.getChannelData(0), yawnBuf.getChannelData(1))
})

test('reactions respect sound preferences, hidden tabs and the entire voice session', async t => {
  const { audio, page, start, clips } = setup(t)
  audio.setSound(false)
  await audio.react('belly')
  audio.setSound(true)
  page.hidden = true
  await audio.react('tail')
  assert.equal(clips.length, 0)
  page.hidden = false
  const pending = start()
  await audio.react('head')
  await pending
  await audio.react('hand')
  assert.equal(clips.length, 0)
  audio.stopVoice()
  await settle()
  await audio.react('foot')
  assert.equal(clips.length, 1)
  clips[0].source.onended()
  await audio.react('head')
  assert.equal(clips.length, 2)
})

test('a suspended context can resume without playing stale reactions', async t => {
  const { audio, fake, clips } = setup(t)
  audio.unlock()
  fake.context.state = 'suspended'
  const resume = Promise.withResolvers()
  fake.context.resume = () => resume.promise
  const pending = audio.react('foot')
  fake.now += 500
  fake.context.state = 'running'
  resume.resolve()
  await pending
  assert.equal(clips.length, 0)
  fake.context.state = 'suspended'
  fake.context.resume = async () => { fake.context.state = 'running' }
  await audio.react('tail')
  assert.equal(clips.length, 1)
})

test('cues from before the first tap are dropped instead of piling up', async t => {
  const { audio, fake } = setup(t)
  audio.unlock()
  fake.context.state = 'suspended'
  const resume = Promise.withResolvers()
  fake.context.resume = () => resume.promise
  const before = fake.sources.length
  audio.play('sneeze')
  audio.play('swish')
  fake.now += 4000
  audio.play('tap')
  assert.equal(fake.sources.length, before)
  fake.context.state = 'running'
  resume.resolve()
  await new Promise(setImmediate)
  assert.equal(fake.sources.length, before + 1)
})

test('a live reaction cannot bleed into recording or restart after unmuting', async t => {
  const { audio, clips, start, page } = setup(t)
  await audio.react('hand', -1)
  await start()
  assert.equal(clips[0].source.stopped, true)
  assert.equal(clips[0].source.disconnected, true)
  audio.cancelVoice()
  await audio.react('foot', 1)
  audio.setSound(false)
  audio.setSound(true)
  assert.equal(clips[1].source.stopped, true)
  await audio.react('tail')
  page.hidden = true
  page.dispatchEvent(new Event('visibilitychange'))
  assert.equal(clips[2].source.disconnected, true)
})

test('unknown parts and unavailable Web Audio are safe', async t => {
  const { audio, fake, clips } = setup(t)
  await audio.react('unknown')
  assert.equal(fake.context, undefined)
  delete globalThis.AudioContext
  await audio.react('head')
  assert.equal(clips.length, 0)
})

test('stops live microphone before repeating trimmed speech at a higher pitch', async t => {
  const { start, audio, fake, states, clips, track, levels } = setup(t)
  await start()
  fake.tick()
  audio.stopVoice()
  assert.equal(track.stopped, true)
  await settle()
  assert.deepEqual(states, ['requesting', 'recording', 'playing'])
  const { args, source } = clips[0]
  assert.ok(source.playbackRate.value > 1)
  assert.equal(args[1], .88)
  assert.ok(Math.abs(args[2] - 1.28) < .001)
  fake.tick()
  source.onended()
  assert.equal(states.at(-1), 'idle')
  assert.ok(levels[0] > 0 && levels[0] <= 1)
  assert.equal(levels.at(-1), 0)
})

test('silence after speaking stops the recording automatically', async t => {
  const { start, fake, states } = setup(t)
  await start()
  for (let i = 0; i < 4; i++) fake.tick()
  fake.signal = 0
  fake.now = 1100
  fake.tick()
  await settle()
  assert.equal(states.at(-1), 'playing')
})

test('sustained quiet speech can trigger auto-stop without mistaking a rustle for a phrase', async t => {
  const { start, fake, states, track } = setup(t)
  await start()
  const samples = (rms, frames) => {
    fake.signal = rms
    for (let i = 0; i < frames; i++) {
      fake.now += 32
      fake.tick()
    }
  }
  samples(.012, 2)
  samples(.004, 31)
  assert.equal(track.stopped, false)
  samples(.012, 8)
  samples(.004, 31)
  assert.equal(track.stopped, true)
  await settle()
  assert.equal(states.at(-1), 'playing')
})

test('input meter ignores the noise floor and preserves loudness differences', async t => {
  const { start, fake, levels } = setup(t)
  await start()
  for (const rms of [.005, .012, .18, .4]) {
    fake.signal = rms
    fake.tick()
  }
  assert.equal(levels[0], 0)
  assert.ok(levels[1] > 0 && levels[1] < levels[2])
  assert.ok(levels[2] < levels[3] && levels[3] < 1)
})

test('playback lips follow quiet and loud syllables at the actual output time', async t => {
  const { start, audio, fake, pcm, clips, levels } = setup(t)
  pcm.fill(.005)
  pcm.fill(.016, 1000, 1400)
  pcm.fill(.18, 1800, 2060)
  pcm.fill(.4, 2060, 2300)
  await start()
  fake.context.currentTime = 50
  audio.stopVoice()
  await settle()
  const { args: [at, offset], source } = clips[0]
  const setPosition = seconds => {
    const contextTime = at + (seconds - offset) / source.playbackRate.value
    fake.context.getOutputTimestamp = () => ({ contextTime })
    fake.context.currentTime = contextTime + .3
    fake.tick()
    return levels.at(-1)
  }
  assert.equal(setPosition(.93), 0)
  const quiet = setPosition(1.18)
  assert.ok(quiet > .1 && quiet < .4)
  assert.equal(setPosition(1.67), 0)
  const loud = setPosition(1.93)
  assert.ok(loud > quiet && loud < .9)
  assert.ok(setPosition(2.15) > loud)
  const release = setPosition(2.32)
  assert.ok(release > 0 && release < loud)
  audio.cancelVoice()
  assert.equal(source.stopped, true)
  assert.equal(source.disconnected, true)
  assert.equal(source.onended, null)
  assert.equal(setPosition(2.33), 0)
})

test('quiet speech still opens the mouth and a single noise spike does not set the scale', async t => {
  const { start, audio, fake, pcm, levels } = setup(t)
  pcm.fill(.012, 1000, 2000)
  pcm.fill(.98, 1600, 1620)
  await start()
  audio.stopVoice()
  await settle()
  fake.context.currentTime = .3
  fake.tick()
  assert.ok(levels.at(-1) > .5 && levels.at(-1) < .8)
})

test('a recorder that throws while stopping still releases the microphone', async t => {
  const { start, audio, fake, states, errors, track, clips } = setup(t)
  await start()
  fake.recorder.stop = () => { throw new DOMException('interrupted', 'InvalidStateError') }
  audio.stopVoice()
  assert.equal(track.stopped, true)
  assert.equal(states.at(-1), 'idle')
  assert.match(errors[0], /terhenti/)
  assert.equal(clips.length, 0)
})

test('cancelling during decoding discards the late result and leaves playback idle', async t => {
  const { start, audio, fake, states, track, clips } = setup(t)
  await start()
  const decoding = Promise.withResolvers()
  fake.context.decodeAudioData = () => decoding.promise
  audio.stopVoice()
  await settle()
  audio.cancelVoice()
  decoding.resolve(null)
  await settle()
  assert.equal(track.stopped, true)
  assert.deepEqual(states, ['requesting', 'recording', 'idle'])
  assert.equal(clips.length, 0)
})

test('seven-second limit handles entirely silent clips without playback', async t => {
  const { start, fake, states, pcm, errors, clips, track } = setup(t)
  pcm.fill(0)
  await start()
  assert.equal(fake.deadline.delay, 7000)
  fake.deadline.fn()
  await settle()
  assert.equal(track.stopped, true)
  assert.equal(states.at(-1), 'idle')
  assert.match(errors[0], /belum dengar/)
  assert.equal(clips.length, 0)
})

test('cancelling a pending permission prompt releases a late stream', async t => {
  const { start, device, stream, audio, track, states } = setup(t)
  const permission = Promise.withResolvers()
  device.getUserMedia = () => permission.promise
  const pending = start()
  audio.cancelVoice()
  permission.resolve(stream)
  await pending
  assert.equal(track.stopped, true)
  assert.deepEqual(states, ['requesting', 'idle'])
})

test('when permission is denied, returns to idle with an actionable message', async t => {
  const { start, device, states, errors } = setup(t)
  device.getUserMedia = async () => { throw new DOMException('Denied', 'NotAllowedError') }
  await start()
  assert.deepEqual(states, ['requesting', 'idle'])
  assert.match(errors[0], /Izinkan mikrofon/)
})

test('new voice requests discard older results and hiding the page cancels capture', async t => {
  const { start, audio, page, states, clips, track } = setup(t)
  await start()
  audio.stopVoice()
  await start()
  await settle()
  assert.equal(clips.length, 0)
  assert.equal(states.at(-1), 'recording')
  track.stopped = false
  page.hidden = true
  page.dispatchEvent(new Event('visibilitychange'))
  await settle()
  assert.equal(track.stopped, true)
  assert.equal(states.at(-1), 'idle')
  assert.equal(clips.length, 0)
})

const newSounds = ['bounce', 'kick', 'header', 'catch', 'pop', 'inflate', 'bongoLow', 'bongoHigh', 'squeak',
  'thunder', 'drip', 'swish', 'rumble', 'sneeze', 'sticker', 'cheer']

test('every new sound is short, bounded and respects mute', async t => {
  const { audio, fake } = setup(t)
  for (const name of newSounds) {
    const before = fake.sources.length
    await audio.play(name, { gain: .8, pan: -.5, pitch: 1.2 })
    const made = fake.sources.slice(before)
    assert.ok(made.length >= 1 && made.length <= 8, name)
    assert.ok(made.every(source => source.stopAt > 0 && source.stopAt < 2.2), name)
  }
  const count = fake.sources.length
  audio.setSound(false)
  for (const name of newSounds) await audio.play(name)
  await audio.play('nothing')
  assert.equal(fake.sources.length, count)
})

test('the dance groove lands on his hips, stays bounded and stops with the band', async t => {
  const { audio, fake } = setup(t)
  const motion = createMotion({ since: 0, random: () => .5 })
  motion.animate('dance', null, 0)
  const state = { fun: 80, energy: 70, sleeping: false }
  for (let i = 1; i < groove.low.length - 1; i++) {
    const beat = 1000 * (groove.first + i * groove.beat)
    const [before, on, after] = [beat - 90, beat, beat + 90].map(at => motion.sample(at, state).shift)
    assert.equal(Math.sign(on), i % 2 ? -1 : 1)
    assert.ok(Math.abs(on) > Math.abs(before) && Math.abs(on) > Math.abs(after), `beat ${i}: ${before} ${on} ${after}`)
  }
  assert.equal(groove.melody.length, groove.low.length * 2)

  audio.dance()
  const made = fake.sources.length
  assert.ok(made > 100 && made < 200)
  assert.ok(fake.sources.every(source => source.stopAt > 0 && source.stopAt < 5.2))
  audio.dance(false)
  assert.equal(fake.sources.length, made)
  audio.setSound(false)
  audio.dance()
  assert.equal(fake.sources.length, made)
})

test('surroundings wait for audio, change smoothly and stop for arcade, mic, mute and hidden tabs', async t => {
  const { audio, fake, page, start } = setup(t)
  const running = () => fake.sources.filter(source => source.stopAt === undefined)
  audio.setAmbience({ room: 'home', sky: 'day', weather: 'clear' })
  assert.equal(fake.context, undefined)
  audio.unlock()
  const first = running()
  assert.ok(first.length >= 2)
  assert.equal(fake.intervals.size, 1)

  audio.setAmbience({ room: 'home', sky: 'day', weather: 'clear' })
  assert.deepEqual(running(), first)
  audio.setAmbience({ room: 'garden', sky: 'night', weather: 'rain' })
  assert.ok(first.every(source => source.stopAt > 0))
  assert.ok(running().length >= 2)
  assert.equal(fake.intervals.size, 1)

  const silent = () => {
    assert.equal(running().length, 0)
    assert.equal(fake.intervals.size, 0)
  }
  audio.setAmbient(false)
  silent()
  audio.setAmbient(true)
  assert.ok(running().length)
  audio.setSound(false)
  silent()
  audio.setSound(true)
  await start()
  assert.equal(fake.intervals.size, 1, 'only the microphone meter remains')
  assert.equal(running().length, 0)
  audio.cancelVoice()
  assert.ok(running().length)
  page.hidden = true
  page.dispatchEvent(new Event('visibilitychange'))
  silent()
  page.hidden = false
  page.dispatchEvent(new Event('visibilitychange'))
  assert.ok(running().length)
  audio.dispose()
  silent()
})

test('each surrounding schedules only a bounded number of short sounds', t => {
  const { audio, fake } = setup(t)
  audio.unlock()
  for (const room of ['home', 'kitchen', 'bath', 'garden']) {
    for (const sky of ['morning', 'day', 'sunset', 'night']) {
      for (const weather of ['clear', 'rain']) {
        audio.setAmbience({ room, sky, weather })
        const before = fake.sources.length
        const [update] = fake.intervals.values()
        for (let i = 0; i < 40; i++) {
          fake.context.currentTime += .25
          update()
        }
        const made = fake.sources.slice(before)
        assert.ok(made.length < 250, [room, sky, weather, made.length].join(' '))
        assert.ok(made.every(source => source.stopAt < fake.context.currentTime + 4))
      }
    }
  }
  assert.equal(fake.intervals.size, 1)
})

test('voice styles change playback speed and the last recording can be replayed', async t => {
  const { audio, fake, start, clips, states, levels } = setup(t)
  assert.deepEqual(voiceStyles.map(style => style.id), ['softron', 'tupai', 'gorila', 'robot', 'gua'])
  assert.equal(audio.replayVoice(), false)
  assert.equal(audio.setVoiceStyle('naga'), false)
  await start()
  audio.stopVoice()
  await settle()
  assert.equal(clips[0].source.playbackRate.value, 1.33)
  clips[0].source.onended()
  assert.equal(states.at(-1), 'idle')

  const rates = {}
  for (const { id } of voiceStyles) {
    assert.equal(audio.setVoiceStyle(id), true)
    assert.equal(audio.replayVoice(), true)
    const { source, args } = clips.at(-1)
    rates[id] = source.playbackRate.value
    assert.equal(args[1], clips[0].args[1])
    assert.equal(states.at(-1), 'playing')
    fake.context.currentTime += .2
    fake.tick()
    assert.ok(levels.at(-1) >= 0 && levels.at(-1) <= 1)
    audio.cancelVoice()
    assert.equal(source.disconnected, true)
    assert.equal(states.at(-1), 'idle')
  }
  assert.ok(rates.tupai > 1.7 && rates.gorila < .75 && rates.softron === 1.33)
})

test('the cave echo keeps ringing briefly before returning to idle', async t => {
  const { audio, fake, start, clips, states } = setup(t)
  audio.setVoiceStyle('gua')
  await start()
  audio.stopVoice()
  await settle()
  clips[0].source.onended()
  assert.equal(states.at(-1), 'playing')
  assert.equal(fake.deadline.delay, 800)
  fake.deadline.fn()
  assert.equal(states.at(-1), 'idle')
})
