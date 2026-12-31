import { test, expect } from '@playwright/test'

const STORAGE_KEY = 'softron.progress.v1'

const readProgress = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), STORAGE_KEY)

async function start(page, seed) {
  const now = Date.now()
  await page.clock.install({ time: now })
  await page.clock.pauseAt(now + 60_000)
  if (seed) {
    await page.addInitScript(({ key, initial }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(initial))
    }, { key: STORAGE_KEY, initial: seed })
  }
  await page.goto('./')
  await expect(page.locator('#pet.ready')).toBeVisible()
  await page.clock.fastForward(40)
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'idle')
}

async function openFoodTray(page) {
  await page.locator('.dock [data-action="food"]').click()
  await settleFoodTray(page)
}

async function settleFoodTray(page) {
  await expect(page.locator('#panel.food')).toBeVisible()
  await page.evaluate(async () => {
    const els = [document.querySelector('#stage'), document.querySelector('#panel')].filter(Boolean)
    for (const el of els) el.getBoundingClientRect()
    const animations = els.flatMap(el =>
      el.getAnimations().filter(anim => anim.effect?.getComputedTiming().iterations !== Infinity),
    )
    await Promise.all(animations.map(anim => anim.finished.catch(() => {})))
  })
}

async function dragFood(page, id, target, cancel = false) {
  // Use real Chromium touch dispatch. A mouse drag cannot catch the browser
  // turning a horizontal swipe into pantry scrolling and sending pointercancel.
  const cdp = await page.context().newCDPSession(page)
  const send = (type, point) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: point ? [{ ...point, id: 1 }] : [],
  })
  const box = await page.locator('[data-eat="' + id + '"]').boundingBox()
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  try {
    await send('touchStart', { x, y })
    for (let step = 1; step <= 6; step++) {
      await send('touchMove', {
        x: x + (target.x - x) * step / 6,
        y: y + (target.y - y) * step / 6,
      })
      await page.clock.fastForward(45)
    }
    await expect(page.locator('.drag-snack')).toBeVisible()
    await send(cancel ? 'touchCancel' : 'touchEnd')
    await expect(page.locator('.drag-snack')).toHaveCount(0)
  } finally {
    await cdp.detach()
  }
}

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('sekali klik memberi makan sekali, tidak memotong koin dua kali, lalu kembali idle', async ({ page }) => {
  await start(page)
  const before = await readProgress(page)

  await openFoodTray(page)
  // Mouth sounds are one-shot buffers. Room ambience and menu noise loop theirs.
  await page.evaluate(() => {
    const start = AudioBufferSourceNode.prototype.start
    window.bites = []
    AudioBufferSourceNode.prototype.start = function (...args) {
      start.apply(this, args)
      if (!this.loop) window.bites.push(performance.now())
    }
  })
  await page.locator('[data-eat="watermelon"]').click()
  await page.clock.fastForward(32)

  await expect(page.locator('#panel')).toBeHidden()
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'eat')

  const after = await readProgress(page)
  expect(after.coins).toBe(before.coins - 8)
  expect(after.hunger).toBe(before.hunger + 26)
  expect(after.xp).toBe(before.xp + 5)
  expect(after.hygiene).toBe(before.hygiene - 2)
  await expect(page.locator('.bank span')).toHaveText(String(after.coins))

  // Revisit each cue on two frames to catch accidental double playback.
  for (const ms of [600, 58, 514, 71, 810, 73, 750]) await page.clock.fastForward(ms)
  const sounds = await page.evaluate(() => window.bites)
  expect(sounds).toHaveLength(3)
  expect(sounds[1] - sounds[0]).toBeGreaterThan(470)
  expect(sounds[2] - sounds[1]).toBeGreaterThan(750)
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'idle')
  expect((await readProgress(page)).coins).toBe(before.coins - 8)
})

test('saat kenyang 100%, klik makanan berbayar ditolak tanpa mengubah koin, XP, atau kenyang', async ({ page }) => {
  await start(page, { hunger: 100 })
  const before = await readProgress(page)
  expect(before.hunger).toBe(100)

  await openFoodTray(page)
  await page.locator('[data-eat="bread"]').click()
  await page.clock.fastForward(32)

  await expect(page.locator('#panel .notice, #toast').filter({ hasText: 'Aku masih kenyang!' })).toBeVisible()
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'full')

  const after = await readProgress(page)
  expect(after.coins).toBe(before.coins)
  expect(after.xp).toBe(before.xp)
  expect(after.hunger).toBe(100)
  expect(after.hygiene).toBe(before.hygiene)
  expect(after.quests.find(q => q.id === 'eat').progress).toBe(before.quests.find(q => q.id === 'eat').progress)
})

test('aktivasi keyboard pada tombol makanan tetap memberi makan sekali dan menutup panel', async ({ page }) => {
  await start(page)
  const before = await readProgress(page)

  const trigger = page.locator('.dock [data-action="food"]')
  await trigger.focus()
  await page.keyboard.press('Enter')
  await settleFoodTray(page)

  const snack = page.locator('[data-eat="strawberry"]')
  await snack.focus()
  await expect(snack).toBeFocused()
  await page.keyboard.press('Enter')
  await page.clock.fastForward(32)

  await expect(page.locator('#panel')).toBeHidden()
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'eat')

  const after = await readProgress(page)
  expect(after.coins).toBe(before.coins - 10)
  expect(after.hunger).toBe(before.hunger + 30)
  expect(after.xp).toBe(before.xp + 5)
})

test.describe('Ponsel 390x844: seret makanan', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('setelah satu ketukan membuat kenyang, seretan berikutnya tidak ditagih', async ({ page }) => {
    await start(page, { hunger: 88 })
    await openFoodTray(page)
    await page.locator('[data-eat="banana"]').tap()
    const full = await readProgress(page)
    expect(full.hunger).toBe(100)
    await expect(page.locator('#toast')).toContainText('Sekarang aku kenyang')
    await openFoodTray(page)
    const pet = page.locator('#pet')
    const box = await pet.boundingBox()
    await dragFood(page, 'apple', { x: box.x + box.width * .5, y: box.y + box.height * .51 })
    await expect(pet).toHaveAttribute('data-action', 'full')
    await expect(page.locator('#panel .notice')).toHaveText('Aku masih kenyang!')
    expect(await readProgress(page)).toMatchObject({ coins: full.coins, xp: full.xp, hunger: 100, hygiene: full.hygiene })
    await page.clock.fastForward(1700)
    await expect(pet).toHaveAttribute('data-action', 'idle')
  })

  test('seret dilepas jauh dari mulut membatalkan makan, panel tetap terbuka dan ghost hilang', async ({ page }) => {
    await start(page)
    const before = await readProgress(page)

    await openFoodTray(page)
    const petBox = await page.locator('#pet').boundingBox()
    expect(petBox).not.toBeNull()
    const farFromMouth = {
      x: Math.max(28, petBox.x + petBox.width * 0.12),
      y: Math.max(88, petBox.y + petBox.height * 0.06),
    }

    await dragFood(page, 'watermelon', farFromMouth)
    await page.clock.fastForward(32)

    await expect(page.locator('.drag-snack')).toHaveCount(0)
    await expect(page.locator('#panel.food')).toBeVisible()
    await expect(page.locator('#pet')).toHaveAttribute('data-action', 'idle')

    const after = await readProgress(page)
    expect(after.coins).toBe(before.coins)
    expect(after.hunger).toBe(before.hunger)
    expect(after.xp).toBe(before.xp)
  })

  test('seret ke dekat mulut berhasil memberi makan, menutup panel dan hanya memotong koin sekali', async ({ page }) => {
    await start(page)
    const before = await readProgress(page)

    await openFoodTray(page)
    const petBox = await page.locator('#pet').boundingBox()
    expect(petBox).not.toBeNull()
    const nearMouth = {
      x: petBox.x + petBox.width * 0.52,
      y: petBox.y + petBox.height * 0.50,
    }

    await dragFood(page, 'apple', nearMouth)
    await page.clock.fastForward(32)

    await expect(page.locator('.drag-snack')).toHaveCount(0)
    await expect(page.locator('#panel')).toBeHidden()
    await expect(page.locator('#pet')).toHaveAttribute('data-action', 'eat')

    const after = await readProgress(page)
    expect(after.coins).toBe(before.coins - 5)
    expect(after.hunger).toBe(before.hunger + 22)
    expect(after.xp).toBe(before.xp + 5)
  })
})

test.describe('Ponsel mendatar', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })

  test('geser langsung ke kiri bisa dibatalkan lalu diulang tanpa menggulir makanan', async ({ page }) => {
    await start(page)
    await openFoodTray(page)
    const before = await readProgress(page)
    const tray = page.locator('.food-list')
    expect(await tray.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
    const box = await page.locator('#pet').boundingBox()
    const mouth = { x: box.x + box.width * .5, y: box.y + box.height * .51 }
    await dragFood(page, 'apple', mouth, true)
    await page.clock.fastForward(320)
    await expect(page.locator('#panel.food')).toBeVisible()
    await expect(page.locator('#pet')).toHaveAttribute('data-action', 'idle')
    expect((await readProgress(page)).coins).toBe(before.coins)
    await dragFood(page, 'apple', mouth)
    await expect(page.locator('#pet')).toHaveAttribute('data-action', 'eat')
    await expect(page.locator('#panel')).toBeHidden()
    expect((await readProgress(page)).coins).toBe(before.coins - 5)
  })
})
