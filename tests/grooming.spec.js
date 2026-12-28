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

async function openCareTray(page) {
  await page.locator('.dock [data-action="care"]').click()
  await expect(page.locator('#panel.care')).toBeVisible()
  await page.evaluate(async () => {
    const els = [document.querySelector('#stage'), document.querySelector('#panel')].filter(Boolean)
    for (const el of els) el.getBoundingClientRect()
    const anims = els.flatMap(el =>
      el.getAnimations().filter(a => a.effect?.getComputedTiming().iterations !== Infinity),
    )
    await Promise.all(anims.map(a => a.finished.catch(() => {})))
  })
}

async function touchScrub(page, mode, points, cancel = false) {
  const cdp = await page.context().newCDPSession(page)
  const send = (type, point) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: point ? [{ ...point, id: 1 }] : [],
  })
  const box = await page.locator(`[data-groom="${mode}"]`).boundingBox()
  const sx = box.x + box.width / 2, sy = box.y + box.height / 2
  try {
    await send('touchStart', { x: sx, y: sy })
    let prev = { x: sx, y: sy }
    for (const pt of points) {
      for (let s = 1; s <= 4; s++) {
        await send('touchMove', {
          x: prev.x + (pt.x - prev.x) * s / 4,
          y: prev.y + (pt.y - prev.y) * s / 4,
        })
        await page.clock.fastForward(40)
      }
      prev = pt
    }
    await send(cancel ? 'touchCancel' : 'touchEnd')
    await page.clock.fastForward(40)
  } finally {
    await cdp.detach()
  }
}

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('mandi dan sikat gigi satu ketuk memberi hadiah sekali, beranimasi lalu kembali idle', async ({ page }) => {
  await start(page, { hygiene: 30 })
  const before = await readProgress(page)

  await openCareTray(page)
  await page.locator('[data-action="brush"]').click()
  await page.clock.fastForward(40)
  await expect(page.locator('#panel')).toBeHidden()
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'brush')
  await expect(page.locator('#toast')).toContainText('Gigiku bersih!')

  const afterBrush = await readProgress(page)
  expect(afterBrush.hygiene).toBe(before.hygiene + 16)
  expect(afterBrush.xp).toBe(before.xp + 3)

  for (const ms of [400, 600, 700, 900]) await page.clock.fastForward(ms)
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'idle')

  await openCareTray(page)
  await page.locator('[data-action="wash"]').click()
  await page.clock.fastForward(40)
  await expect(page.locator('#panel')).toBeHidden()
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'wash')
  await expect(page.locator('#toast')).toContainText('Segar sekali!')

  const afterWash = await readProgress(page)
  expect(afterWash.hygiene).toBe(afterBrush.hygiene + 40)
  expect(afterWash.xp).toBe(afterBrush.xp + 6)

  for (const ms of [500, 600, 700, 900]) await page.clock.fastForward(ms)
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'idle')
})

test('aksesibilitas: navigasi keyboard penuh, pemulihan fokus, atribut ARIA, dan mode kurangi gerakan', async ({ page }) => {
  await start(page, { hygiene: 40 })

  // Every interactive button on the home screen must have an accessible name.
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll('#home button')].filter(btn => {
      const label = (btn.getAttribute('aria-label') || btn.textContent || '').trim()
      return !label
    }).length,
  )
  expect(unnamed).toBe(0)

  const pet = page.locator('#pet')
  await expect(pet).toHaveAttribute('role', 'button')
  await expect(pet).toHaveAttribute('tabindex', '0')
  await expect(pet).toHaveAttribute('aria-label', /Softron/)

  // Live status region attributes on toast.
  await expect(page.locator('#toast')).toHaveAttribute('role', 'status')
  await expect(page.locator('#toast')).toHaveAttribute('aria-live', 'polite')

  // Keyboard open -> verify dialog semantics -> Escape restores focus to opener.
  const careBtn = page.locator('.dock [data-action="care"]')
  await careBtn.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#panel.care')).toBeVisible()
  await expect(page.locator('#panel')).toHaveAttribute('aria-labelledby', 'panel-name')
  await expect(page.locator('#panel-name')).toHaveText('Rawat Softron')
  await expect(page.locator('[data-groom="wash"]')).toHaveAttribute('aria-describedby', 'care-hint')
  await expect(page.locator('[data-groom="brush"]')).toHaveAttribute('aria-describedby', 'care-hint')

  await page.keyboard.press('Escape')
  await expect(page.locator('#panel')).toBeHidden()
  await expect(careBtn).toBeFocused()

  // Keyboard activation of Sikat gigi applies hygiene once and restores focus.
  await page.keyboard.press('Enter')
  await expect(page.locator('#panel.care')).toBeVisible()
  const brushBtn = page.locator('[data-action="brush"]')
  await brushBtn.focus()
  await expect(brushBtn).toBeFocused()
  await page.keyboard.press('Space')
  await page.clock.fastForward(40)
  await expect(page.locator('#panel')).toBeHidden()
  await expect(careBtn).toBeFocused()
  expect((await readProgress(page)).hygiene).toBe(56)

  // Reduced motion: toggle on, verify wash works cleanly without DOM bubble burst.
  await page.locator('[data-action="settings"]').click()
  await page.locator('[data-switch="reduced"]').click()
  await expect(page.locator('body')).toHaveClass(/reduced/)
  await page.locator('[data-action="close"]').click()

  await openCareTray(page)
  await page.locator('[data-action="wash"]').click()
  for (const ms of [300, 600, 800, 1000]) await page.clock.fastForward(ms)
  expect((await readProgress(page)).hygiene).toBe(96)
  await expect(page.locator('#particles span')).toHaveCount(0)
  await expect(pet).toHaveAttribute('data-action', 'idle')
})

test.describe('Ponsel 390x844: usap mandi & sikat gigi', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('usap sabun di tubuh Softron memicu busa dan mandi sekali, lepas jauh membatalkan', async ({ page }) => {
    await start(page, { hygiene: 35 })
    await openCareTray(page)

    // Verify every care tile meets accessible 44x44px touch target size.
    const boxes = await page.locator('#panel.care .tile').evaluateAll(els =>
      els.map(el => {
        const r = el.getBoundingClientRect()
        return { w: r.width, h: r.height }
      }),
    )
    for (const r of boxes) {
      expect(r.w).toBeGreaterThanOrEqual(44)
      expect(r.h).toBeGreaterThanOrEqual(44)
    }

    // Drag soap far away from Softron -> cancels without state change.
    await touchScrub(page, 'wash', [{ x: 24, y: 78 }])
    await expect(page.locator('.drag-tool')).toHaveCount(0)
    await expect(page.locator('#panel.care')).toBeVisible()
    expect((await readProgress(page)).hygiene).toBe(35)

    // Scrub soap back and forth across Softron's head and tummy -> completes once.
    const petBox = await page.locator('#pet').boundingBox()
    const cx = petBox.x + petBox.width * .5
    const cy = petBox.y + petBox.height * .48
    await touchScrub(page, 'wash', [
      { x: cx - 50, y: cy - 30 },
      { x: cx + 55, y: cy - 20 },
      { x: cx - 45, y: cy + 45 },
      { x: cx + 55, y: cy + 50 },
    ])
    await expect(page.locator('.drag-tool')).toHaveCount(0)
    await expect(page.locator('#panel')).toBeHidden()
    await expect(page.locator('#pet')).toHaveAttribute('data-action', 'wash')
    await expect(page.locator('#toast')).toContainText('Segar sekali!')
    expect((await readProgress(page)).hygiene).toBe(75)
  })

  test('usap sikat gigi di mulut Softron menyelesaikan sikat gigi sekali', async ({ page }) => {
    await start(page, { hygiene: 40 })
    await openCareTray(page)
    const petBox = await page.locator('#pet').boundingBox()
    const mx = petBox.x + petBox.width * .5
    const my = petBox.y + petBox.height * .51
    await touchScrub(page, 'brush', [
      { x: mx - 35, y: my },
      { x: mx + 35, y: my },
      { x: mx - 30, y: my + 4 },
      { x: mx + 30, y: my - 4 },
    ])
    await expect(page.locator('.drag-tool')).toHaveCount(0)
    await expect(page.locator('#panel')).toBeHidden()
    await expect(page.locator('#pet')).toHaveAttribute('data-action', 'brush')
    await expect(page.locator('#toast')).toContainText('Gigiku bersih!')
    expect((await readProgress(page)).hygiene).toBe(56)
  })
})

test.describe('Ponsel mendatar: panel rawat', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })

  test('semua tombol rawat muat tanpa gulir dan sabun bisa diseret ke kiri', async ({ page }) => {
    await start(page, { hygiene: 30 })
    await openCareTray(page)
    const tray = page.locator('.care-list')
    expect(await tray.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true)

    const petBox = await page.locator('#pet').boundingBox()
    const cx = petBox.x + petBox.width * .5
    const cy = petBox.y + petBox.height * .5
    await touchScrub(page, 'wash', [
      { x: cx + 10, y: cy },
    ], true)
    await expect(page.locator('#panel.care')).toBeVisible()
    await expect(page.locator('.drag-tool')).toHaveCount(0)
    expect((await readProgress(page)).hygiene).toBe(30)

    await touchScrub(page, 'wash', [
      { x: cx - 40, y: cy - 10 },
      { x: cx + 40, y: cy + 10 },
      { x: cx - 35, y: cy + 20 },
      { x: cx + 35, y: cy - 5 },
    ])
    await expect(page.locator('#panel')).toBeHidden()
    await expect(page.locator('#pet')).toHaveAttribute('data-action', 'wash')
    expect((await readProgress(page)).hygiene).toBe(70)
  })

  test('ganti orientasi saat sedang menyeret sabun membatalkan seretan dengan bersih', async ({ page }) => {
    await start(page, { hygiene: 35 })
    await openCareTray(page)
    const box = await page.locator('[data-groom="wash"]').boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x - 45, box.y - 30, { steps: 4 })
    await expect(page.locator('.drag-tool.wash')).toBeVisible()
    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.locator('.drag-tool')).toHaveCount(0)
    await expect(page.locator('#panel.care')).toBeVisible()
    await page.mouse.up()
    expect((await readProgress(page)).hygiene).toBe(35)
  })
})
