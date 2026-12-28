import { test, expect } from '@playwright/test'

const STORAGE_KEY = 'softron.progress.v1'
const readProgress = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), STORAGE_KEY)

async function start(page, seed, baseTime = Date.now()) {
  await page.clock.install({ time: baseTime })
  await page.clock.pauseAt(baseTime)
  if (seed) {
    await page.addInitScript(({ key, initial }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(initial))
    }, { key: STORAGE_KEY, initial: seed })
  }
  await page.goto('./')
  await expect(page.locator('#pet.ready')).toBeVisible()
  await page.clock.fastForward(40)
}

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('energi rendah memicu mode kantuk, tidur memulihkan energi hingga penuh dengan suasana malam lalu bangun segar', async ({ page }) => {
  const now = new Date(2026, 5, 10, 21, 0).getTime()
  await start(page, { energy: 15, timers: { hunger: now, fun: now, hygiene: now, energy: now } }, now)

  const pet = page.locator('#pet')
  await expect(pet).toHaveAttribute('data-sleepy', 'drowsy')
  await expect(page.locator('.sleep')).toHaveAttribute('aria-label', /mengantuk/i)

  // Put Softron to sleep: night mode, stars, sleeping-text, and cozy yawn -> asleep transition.
  await page.locator('.side .sleep').click()
  await expect(page.locator('body')).toHaveClass(/night/)
  await expect(pet).toHaveAttribute('data-action', 'rest')
  await expect(pet).toHaveAttribute('data-sleepy', 'asleep')
  await expect(page.locator('#stars i')).toHaveCount(14)

  // Advance through sleep transition and energy recovery to 100%.
  await page.clock.fastForward(2200)
  await expect(pet).toHaveAttribute('data-face', 'asleep')
  // Advance 180 seconds in steps so tick recovers energy from 15 -> 100%.
  for (let i = 0; i < 6; i++) await page.clock.fastForward(30_000)

  const rested = await readProgress(page)
  expect(rested.energy).toBe(100)
  expect(rested.sleeping).toBe(true)
  await expect(page.locator('.sleep')).toHaveClass(/alert/)
  await expect(page.locator('.sleep')).toHaveAttribute('aria-label', /energi sudah penuh/i)
  await expect(page.locator('#toast')).toContainText('Energi sudah penuh')

  // Wake Softron up: morning stretch animation, day mode restored, refreshed message.
  await page.locator('.side .sleep').click()
  await expect(page.locator('body')).not.toHaveClass(/night/)
  await expect(pet).toHaveAttribute('data-action', 'wake')
  await expect(page.locator('#toast')).toContainText('Segar lagi')
  await page.clock.fastForward(1900)
  await expect(pet).toHaveAttribute('data-action', 'idle')
  await expect(pet).toHaveAttribute('data-sleepy', '')
  expect((await readProgress(page)).sleeping).toBe(false)
})

test('kembali bermain setelah tidur luring langsung memulihkan energi penuh dan menyapa pemain', async ({ page }) => {
  const t0 = new Date(2026, 5, 10, 22, 0).getTime()
  const tReturn = t0 + 15 * 60_000 // 15 minutes later
  const saved = {
    name: 'Softron', level: 1, xp: 10, coins: 250, sleeping: true,
    hunger: 80, fun: 80, hygiene: 80, energy: 25,
    timers: { hunger: t0, fun: t0, hygiene: t0, energy: t0 },
  }
  await start(page, saved, tReturn)

  await expect(page.locator('body')).toHaveClass(/night/)
  await expect(page.locator('[data-meter="energy"]')).toHaveAttribute('title', 'Energi 100%')
  await expect(page.locator('.sleep')).toHaveClass(/alert/)
  await expect(page.locator('#toast')).toContainText('Selamat datang kembali')

  const progress = await readProgress(page)
  expect(progress.energy).toBe(100)
  // Sleeping offline decays fun/hygiene slower than awake (15m < 18m hygiene -> 0 loss, 15m/14m fun -> 1 loss).
  expect(progress.hygiene).toBe(80)
  expect(progress.fun).toBe(79)
})
