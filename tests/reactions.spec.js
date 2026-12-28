import { test, expect } from '@playwright/test'

// Coordinate contract: 1600x1720 canvas with 1254px model offset by (+225, +350).
const CANVAS = { width: 1600, height: 1720, offsetX: 225, offsetY: 350 }
const RECOVERY_MS = 2400 // Include the slowest foot recovery and one frame.
const SINGLE_TAP_SETTLE_MS = 360 // > DOUBLE_TAP_MS (270ms) to detect stray deferred single taps.

// Neutral-pose hit targets in model coordinates.
const TARGETS = [
  { label: 'kepala', x: 575, y: 355, part: 'head', side: /^(?:-1|1)$/ },
  { label: 'tangan kiri', x: 292, y: 972, part: 'hand', side: '-1' },
  { label: 'tangan kanan', x: 858, y: 972, part: 'hand', side: '1' },
  { label: 'kaki kiri', x: 410, y: 1186, part: 'foot', side: '-1' },
  { label: 'kaki kanan', x: 740, y: 1186, part: 'foot', side: '1' },
  { label: 'perut', x: 575, y: 820, part: 'belly', side: /^(?:-1|1)$/ },
  { label: 'ekor', x: 1090, y: 764, part: 'tail', side: '1' },
]

// Inside #pet canvas and clear of HUD on both desktop and touch viewports, but outside Softron's body/shadow.
const TRANSPARENT_POINTS = [
  { label: 'kiri atas transparan', x: 40, y: 180 },
  { label: 'kanan atas transparan', x: 1180, y: 180 },
]

const readProgress = page => page.evaluate(() => JSON.parse(localStorage.getItem('softron.progress.v1')))

async function modelToViewport(pet, mx, my) {
  const box = await pet.boundingBox()
  expect(box).not.toBeNull()
  return {
    x: box.x + ((mx + CANVAS.offsetX) / CANVAS.width) * box.width,
    y: box.y + ((my + CANVAS.offsetY) / CANVAS.height) * box.height,
  }
}

async function singleTap(page, point, mode) {
  if (mode === 'touch') await page.touchscreen.tap(point.x, point.y)
  else await page.mouse.click(point.x, point.y)
}

async function doubleTap(page, point, mode) {
  if (mode === 'touch') {
    await page.touchscreen.tap(point.x, point.y)
    await page.touchscreen.tap(point.x, point.y)
  } else {
    await page.mouse.dblclick(point.x, point.y)
  }
}

async function installActionTracker(page) {
  await page.evaluate(() => {
    window.__reactionTracker?.observer.disconnect()
    const pet = document.querySelector('#pet')
    const transitions = []
    const observer = new MutationObserver(records => {
      for (const record of records) {
        const next = pet.getAttribute('data-action')
        if (record.oldValue !== next) transitions.push(next)
      }
    })
    observer.observe(pet, { attributes: true, attributeFilter: ['data-action'], attributeOldValue: true })
    window.__reactionTracker = { observer, transitions }
  })
}

const resetTransitions = page => page.evaluate(() => {
  window.__reactionTracker.transitions.length = 0
})

const getTransitions = page => page.evaluate(() => [...window.__reactionTracker.transitions])

function expectPunchStats(before, after, hits = 1) {
  expect(after.fun).toBe(Math.max(0, before.fun - 5 * hits))
  expect(after.energy).toBe(before.energy)
  expect(after.xp).toBe(before.xp)
  expect(after.hygiene).toBe(before.hygiene)
  expect(after.hunger).toBe(before.hunger)
}

async function verifyPartPunch(page, target, mode) {
  const pet = page.locator('#pet')
  await expect(pet).toHaveAttribute('data-action', 'idle')

  const before = await readProgress(page)
  await resetTransitions(page)

  const point = await modelToViewport(pet, target.x, target.y)
  await doubleTap(page, point, mode)

  await expect(pet, `${target.label} (${mode}): harus memicu punch`).toHaveAttribute('data-action', 'punch', { timeout: 1500 })
  await expect(pet, `${target.label} (${mode}): data-part`).toHaveAttribute('data-part', target.part)
  await expect(pet, `${target.label} (${mode}): data-side`).toHaveAttribute('data-side', target.side)

  const observedSide = await pet.getAttribute('data-side')
  expectPunchStats(before, await readProgress(page), 1)

  await page.clock.fastForward(690)
  const inspection = { head: 'squint', hand: target.side === '-1' ? 'left' : 'right', foot: 'down', tail: 'right' }
  if (inspection[target.part]) await expect(pet).toHaveAttribute('data-face', inspection[target.part])
  await page.clock.fastForward(RECOVERY_MS - 690)
  await expect(pet, target.label + ' harus pulih dalam 2,4 detik').toHaveAttribute('data-action', 'idle')
  // Retain last part/side attributes after returning to idle until the next interaction.
  await expect(pet, `${target.label} (${mode}): data-part tetap bertahan saat idle`).toHaveAttribute('data-part', target.part)
  await expect(pet, `${target.label} (${mode}): data-side tetap bertahan saat idle`).toHaveAttribute('data-side', observedSide)

  // Confirm no deferred single-tap action (jump/dance/wave/poke/pet) fired.
  expectPunchStats(before, await readProgress(page), 1)
  expect(await getTransitions(page), `${target.label} (${mode}): transisi aksi`).toEqual(['punch', 'idle'])
}

test.beforeEach(async ({ page }) => {
  // Keep the pose fixed while the driver inspects it, even on a slow renderer.
  const now = Date.now()
  await page.clock.install({ time: now })
  await page.clock.pauseAt(now + 60_000)
  await page.goto('./')
  await expect(page.locator('#pet.ready')).toBeVisible()
  await page.clock.fastForward(40)
  await expect(page.locator('#pet')).toHaveAttribute('data-action', 'idle')
  await installActionTracker(page)
})

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
})

test('desktop: ketuk ganda semua bagian tubuh dan kedua sisi memicu refleks lalu kembali idle', async ({ page }) => {
  for (const target of TARGETS) {
    await verifyPartPunch(page, target, 'mouse')
  }
})

test('desktop: ketuk area transparan tidak memicu aksi dan mempertahankan atribut part/side terakhir', async ({ page }) => {
  const pet = page.locator('#pet')
  const tail = TARGETS.find(t => t.part === 'tail')
  await verifyPartPunch(page, tail, 'mouse')

  const before = await readProgress(page)
  for (const area of TRANSPARENT_POINTS) {
    await resetTransitions(page)
    const pt = await modelToViewport(pet, area.x, area.y)

    await singleTap(page, pt, 'mouse')
    await page.clock.fastForward(SINGLE_TAP_SETTLE_MS)
    await doubleTap(page, pt, 'mouse')
    await page.clock.fastForward(SINGLE_TAP_SETTLE_MS)

    expect(await getTransitions(page), `${area.label}: tidak boleh ada transisi aksi`).toEqual([])
    await expect(pet).toHaveAttribute('data-action', 'idle')
    await expect(pet).toHaveAttribute('data-part', 'tail')
    await expect(pet).toHaveAttribute('data-side', '1')
    expectPunchStats(before, await readProgress(page), 0)
  }
})

test('desktop: interaksi berulang pada kaki dan perut tidak memicu lompat tanpa sengaja', async ({ page }) => {
  const pet = page.locator('#pet')
  const leftFoot = TARGETS.find(t => t.part === 'foot' && t.side === '-1')
  const rightFoot = TARGETS.find(t => t.part === 'foot' && t.side === '1')
  const belly = TARGETS.find(t => t.part === 'belly')

  // Repeated neutral-pose double-taps on both feet must never fire single-tap jump.
  const beforeFeet = await readProgress(page)
  for (const target of [leftFoot, rightFoot, leftFoot]) {
    await verifyPartPunch(page, target, 'mouse')
  }
  expectPunchStats(beforeFeet, await readProgress(page), 3)

  // Re-triggering punch mid-reaction on belly must stay punch, avoid jump/poke, and settle cleanly.
  const beforeBelly = await readProgress(page)
  await resetTransitions(page)
  const bellyPt = await modelToViewport(pet, belly.x, belly.y)

  await doubleTap(page, bellyPt, 'mouse')
  await expect(pet).toHaveAttribute('data-action', 'punch', { timeout: 1500 })
  await expect(pet).toHaveAttribute('data-part', 'belly')
  expectPunchStats(beforeBelly, await readProgress(page), 1)

  await page.clock.fastForward(220)
  await doubleTap(page, bellyPt, 'mouse')
  await expect(pet).toHaveAttribute('data-action', 'punch', { timeout: 1500 })
  await expect.poll(async () => (await readProgress(page)).fun, { timeout: 1500 }).toBe(beforeBelly.fun - 10)
  expectPunchStats(beforeBelly, await readProgress(page), 2)

  await page.clock.fastForward(RECOVERY_MS)
  await expect(pet).toHaveAttribute('data-action', 'idle')
  await page.clock.fastForward(SINGLE_TAP_SETTLE_MS)
  await expect(pet).toHaveAttribute('data-action', 'idle')
  await expect(pet).toHaveAttribute('data-part', 'belly')
  expectPunchStats(beforeBelly, await readProgress(page), 2)

  const transitions = await getTransitions(page)
  expect(transitions).toContain('punch')
  expect(transitions.at(-1)).toBe('idle')
  expect(transitions.filter(action => action !== 'punch' && action !== 'idle')).toEqual([])
})

test('ketuk ulang tepat di tangan melambai dan kaki yang sudah terangkat', async ({ page }) => {
  const pet = page.locator('#pet')
  for (const side of [-1, 1]) {
    const position = (x, y) => modelToViewport(pet, side < 0 ? x : 1150 - x, y)
    await singleTap(page, await position(292, 972), 'mouse')
    await page.clock.fastForward(300)
    await expect(pet).toHaveAttribute('data-action', 'wave')
    await page.clock.fastForward(535)
    await doubleTap(page, await position(155, 647), 'mouse')
    await expect(pet).toHaveAttribute('data-action', 'punch')
    await expect(pet).toHaveAttribute('data-part', 'hand')
    await expect(pet).toHaveAttribute('data-side', String(side))
    await page.clock.fastForward(RECOVERY_MS)
    const before = await readProgress(page)
    await doubleTap(page, await position(410, 1186), 'mouse')
    await page.clock.fastForward(690)
    await expect(pet).toHaveAttribute('data-face', 'down')
    await doubleTap(page, await position(331, 1079), 'mouse')
    await expect(pet).toHaveAttribute('data-part', 'foot')
    await expect(pet).toHaveAttribute('data-side', String(side))
    expectPunchStats(before, await readProgress(page), 2)
    await page.clock.fastForward(RECOVERY_MS)
  }
})

test.describe('Emulasi sentuh', () => {
  // Portrait touch viewport where the full #pet canvas and all 7 targets stay clear of HUD controls.
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 768, height: 1024 } })

  test('sentuh: ketuk ganda cepat semua bagian tubuh dan kedua sisi memicu refleks tanpa aksi tunggal', async ({ page }) => {
    for (const target of TARGETS) {
      await verifyPartPunch(page, target, 'touch')
    }
  })

  test('ponsel 390px: kedua sisi dan ujung ekor bisa disentuh tanpa menekan tombol', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.clock.fastForward(350)
    for (const target of TARGETS) {
      const point = await modelToViewport(page.locator('#pet'), target.x, target.y)
      const top = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, point)
      expect(top, target.label).toBe('pet')
      await verifyPartPunch(page, target, 'touch')
    }
  })

  test('sentuh: area transparan diabaikan dan ketuk ganda berulang di kedua kaki tidak melompat', async ({ page }) => {
    const pet = page.locator('#pet')
    const leftFoot = TARGETS.find(t => t.part === 'foot' && t.side === '-1')
    const rightFoot = TARGETS.find(t => t.part === 'foot' && t.side === '1')

    const beforeTransparent = await readProgress(page)
    for (const area of TRANSPARENT_POINTS) {
      await resetTransitions(page)
      const pt = await modelToViewport(pet, area.x, area.y)

      await singleTap(page, pt, 'touch')
      await page.clock.fastForward(SINGLE_TAP_SETTLE_MS)
      await doubleTap(page, pt, 'touch')
      await page.clock.fastForward(SINGLE_TAP_SETTLE_MS)

      expect(await getTransitions(page), `${area.label} (touch): tidak boleh ada transisi aksi`).toEqual([])
      await expect(pet).toHaveAttribute('data-action', 'idle')
      expectPunchStats(beforeTransparent, await readProgress(page), 0)
    }

    const beforeFeet = await readProgress(page)
    for (const target of [leftFoot, rightFoot, leftFoot]) {
      await verifyPartPunch(page, target, 'touch')
    }
    expectPunchStats(beforeFeet, await readProgress(page), 3)
  })
})
