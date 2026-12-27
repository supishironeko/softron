import test from 'node:test'
import assert from 'node:assert/strict'
import { createAudio } from '../src/audio.js'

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
  const fake = { signal: .1, now: 0 }

  const node = () => ({
    connect: target => target,
    disconnect() {},
    gain: { setTargetAtTime() {} },
    getFloatTimeDomainData: data => data.fill(fake.signal),
  })
  class Context {
    state = 'running'
    createGain = node
    createMediaStreamSource = node
    createAnalyser = node
    decodeAudioData = async () => ({ sampleRate: 1000, getChannelData: () => pcm })
    createBufferSource() {
      return { ...node(), playbackRate: {}, start(...args) { clips.push({ args, source: this }) }, stop() {} }
    }
    async close() { this.state = 'closed' }
  }
  class Recorder {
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
  t.mock.method(globalThis, 'setInterval', fn => { fake.tick = fn })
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
