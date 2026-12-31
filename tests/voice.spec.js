import { test, expect } from '@playwright/test'

// Chromium supplies sound, while its native permission, recording, decoding
// and playback APIs still run. No physical microphone is requested.
test.use({
  launchOptions: { args: ['--use-fake-device-for-media-stream'] },
  permissions: ['microphone'],
})

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const probe = window.voiceProbe = { requests: 0, tracks: [], playbacks: [] }
    const getMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = async options => {
      probe.requests++
      const stream = await getMedia(options)
      probe.tracks.push(...stream.getTracks())
      return stream
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      start.apply(this, args)
      // Room ambience loops its noise. A repeated voice clip plays once.
      if (this.loop) return
      probe.playbacks.push({
        rate: this.playbackRate.value,
        micReleased: probe.tracks.every(track => track.readyState === 'ended'),
      })
    }
  })
  await page.goto('./')
})

const talk = page => page.locator('[data-action="talk"]')
const voice = (page, state) => page.locator(`#home[data-voice="${state}"]`)

async function record(page) {
  await talk(page).click()
  await expect(voice(page, 'recording')).toBeVisible()
  await expect(talk(page)).toContainText('Selesai')
  expect(await page.evaluate(() => window.voiceProbe.tracks.some(t => t.readyState === 'live'))).toBe(true)
}

test.afterEach(async ({ page }) => {
  await expect(voice(page, 'idle')).toBeVisible({ timeout: 8500 })
  await expect(page.locator('#voice')).toBeHidden()
  await expect(talk(page)).toContainText('Bicara')
  expect(await page.evaluate(() => window.voiceProbe.tracks.map(t => t.readyState).filter(s => s !== 'ended'))).toEqual([])
  expect(await page.pageErrors()).toEqual([])
})

test('Softron menutup mikrofon sebelum otomatis menirukan suara bernada tinggi', async ({ page }) => {
  await record(page)
  // Allow the complete recording window and native codec processing.
  await expect(voice(page, 'playing')).toBeVisible({ timeout: 11000 })
  await expect(talk(page)).toContainText('Berhenti')
  const plays = await page.evaluate(() => window.voiceProbe.playbacks)
  expect(plays).toHaveLength(1)
  expect(plays[0].rate).toBeGreaterThan(1)
  expect(plays[0].micReleased).toBe(true)
})

test('kalimat terakhir bisa diulang dengan suara lain tanpa merekam lagi', async ({ page }) => {
  await record(page)
  await expect(voice(page, 'playing')).toBeVisible({ timeout: 11000 })
  const echo = page.locator('#echo')
  await expect(echo).toBeHidden()
  await expect(voice(page, 'idle')).toBeVisible({ timeout: 11000 })
  await expect(echo).toBeVisible()
  const xp = await page.evaluate(() => JSON.parse(localStorage.getItem('softron.progress.v1')).xp)
  await echo.getByRole('button', { name: 'Robot' }).click()
  await expect(voice(page, 'playing')).toBeVisible()
  await expect(echo).toBeHidden()
  await expect(voice(page, 'idle')).toBeVisible({ timeout: 11000 })
  await expect(echo.getByRole('button', { name: 'Robot' })).toHaveAttribute('aria-pressed', 'true')
  const after = await page.evaluate(() => ({
    requests: window.voiceProbe.requests, plays: window.voiceProbe.playbacks.length,
    xp: JSON.parse(localStorage.getItem('softron.progress.v1')).xp,
    style: JSON.parse(localStorage.getItem('softron.options.v1')).voiceStyle,
  }))
  expect(after).toEqual({ requests: 1, plays: 2, xp, style: 'robot' })
})

test('membatalkan rekaman melepas mikrofon tanpa memutar ulang', async ({ page }) => {
  await record(page)
  await page.locator('#voice [data-action="cancel"]').click()
  await expect(voice(page, 'idle')).toBeVisible()
  expect(await page.evaluate(() => window.voiceProbe.playbacks)).toEqual([])
})

test('membatalkan permintaan izin menghentikan track yang datang terlambat', async ({ page }) => {
  await page.evaluate(() => {
    // Hold the browser's real synthetic stream at the permission boundary.
    const request = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    const pending = new Promise(resolve => { window.grantLateMic = resolve })
    navigator.mediaDevices.getUserMedia = async options => {
      const stream = await request(options)
      await pending
      return stream
    }
    window.voiceProbe.recordings = 0
    const start = MediaRecorder.prototype.start
    MediaRecorder.prototype.start = function (...args) {
      window.voiceProbe.recordings++
      return start.apply(this, args)
    }
  })
  const tracks = () => page.evaluate(() => window.voiceProbe.tracks.map(track => track.readyState))
  await talk(page).click()
  await expect(voice(page, 'requesting')).toBeVisible()
  await expect(talk(page)).toContainText('Batal')
  await expect.poll(tracks).toEqual(['live'])
  await talk(page).click()
  await expect(voice(page, 'idle')).toBeVisible()
  await page.evaluate(() => window.grantLateMic())
  await expect.poll(tracks).toEqual(['ended'])
  expect(await page.evaluate(() => window.voiceProbe.recordings)).toBe(0)
  expect(await page.evaluate(() => window.voiceProbe.playbacks)).toEqual([])
  await expect(page.locator('#toast')).toBeHidden()
})

test('tanpa dukungan MediaRecorder tidak membuka mikrofon dan permainan tetap aktif', async ({ page }) => {
  await page.evaluate(() => Object.defineProperty(window, 'MediaRecorder', { value: undefined }))
  await talk(page).click()
  await expect(page.locator('#toast')).toContainText('belum mendukung perekaman')
  expect(await page.evaluate(() => window.voiceProbe.requests)).toBe(0)
  await page.locator('button[data-action="food"]').first().click()
  await expect(page.locator('[data-eat="banana"]')).toBeVisible()
})

test.describe('Izin mikrofon ditolak', () => {
  test.use({ permissions: [] })

  test('menampilkan petunjuk tanpa membuka jalur audio', async ({ page }) => {
    await talk(page).click()
    await expect(page.locator('#toast')).toBeVisible()
    await expect(page.locator('#toast')).toContainText('Izinkan mikrofon')
    expect(await page.evaluate(() => window.voiceProbe)).toEqual({ requests: 1, tracks: [], playbacks: [] })
  })
})
