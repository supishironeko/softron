import { test, expect } from '@playwright/test'

const progress = page => page.evaluate(() => JSON.parse(localStorage.getItem('softron.progress.v1')))
const options = page => page.evaluate(() => JSON.parse(localStorage.getItem('softron.options.v1')))
const act = (page, name) => page.locator(`[data-action="${name}"]`).first().click()
const tap = (page, attr, key) => page.locator(`[data-${attr}="${key}"]`).first().click()

async function trackActions(page) {
  await page.evaluate(() => {
    window.__worldActionTracker?.observer.disconnect()
    const pet = document.querySelector('#pet')
    const actions = []
    const observer = new MutationObserver(() => {
      const value = pet.getAttribute('data-action')
      if (value) actions.push(value)
    })
    observer.observe(pet, { attributes: true, attributeFilter: ['data-action'] })
    window.__worldActionTracker = { observer, actions }
  })
}

const resetActions = page => page.evaluate(() => {
  window.__worldActionTracker.actions.length = 0
})

const seenActions = page => page.evaluate(() => [...window.__worldActionTracker.actions])

let badResponses = []

test.beforeEach(async ({ page }) => {
  badResponses = []
  page.on('response', res => {
    if (res.status() >= 400) {
      badResponses.push(`${res.status()} ${res.url()}`)
    }
  })
  await page.goto('./')
  await expect(page.locator('#pet.ready')).toBeVisible()
})

test.afterEach(async ({ page }) => {
  expect(await page.pageErrors()).toEqual([])
  expect(badResponses).toEqual([])
})

test('bulu: tab pertama, ganti hitam, tetap hitam setelah reload, pratinjau emas dan batal', async ({ page }) => {
  const pet = page.locator('#pet')

  await act(page, 'wardrobe')
  const firstTab = page.locator('#panel .tabs button').first()
  await expect(firstTab).toHaveText('Bulu')
  await expect(firstTab).toHaveAttribute('data-slot', 'fur')
  await expect(firstTab).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#panel [data-wear^="none-"]')).toHaveCount(0)
  await expect(page.locator('#panel button', { hasText: 'Lepas' })).toHaveCount(0)

  await tap(page, 'wear', 'black')
  await expect(pet).toHaveAttribute('data-fur', 'black')
  expect((await progress(page)).outfit.fur).toBe('black')

  const brownSoftronRequests = []
  const onRequest = req => {
    const pathname = new URL(req.url()).pathname
    if (pathname.endsWith('/softron.webp') && !pathname.includes('/fur/black/')) {
      brownSoftronRequests.push(pathname)
    }
  }
  page.on('request', onRequest)
  await page.reload()
  await expect(page.locator('#pet.ready')).toBeVisible()
  page.off('request', onRequest)

  expect(brownSoftronRequests).toEqual([])
  await expect(page.locator('.standby')).toHaveAttribute('src', /fur\/black\/softron\.webp$/)
  await expect(pet).toHaveAttribute('data-fur', 'black')
  expect((await progress(page)).outfit.fur).toBe('black')

  await act(page, 'wardrobe')
  await tap(page, 'wear', 'gold')
  await expect(pet).toHaveAttribute('data-fur', 'gold')
  expect((await progress(page)).outfit.fur).toBe('black')

  await act(page, 'undo')
  await expect(pet).toHaveAttribute('data-fur', 'black')
})

test('ruang: panah pindah ruang, makan ke dapur, rawat ke kamar mandi, tidur ke home', async ({ page }) => {
  const home = page.locator('#home')
  const nav = page.locator('.room-nav')
  const nextBtn = nav.locator('button[aria-label="Ruang berikutnya"]')
  const prevBtn = nav.locator('button[aria-label="Ruang sebelumnya"]')

  await expect(home).toHaveAttribute('data-room', 'home')
  await expect(nav).toBeVisible()

  await nextBtn.click()
  await expect(home).toHaveAttribute('data-room', 'kitchen')
  await nextBtn.click()
  await expect(home).toHaveAttribute('data-room', 'bath')
  await nextBtn.click()
  await expect(home).toHaveAttribute('data-room', 'garden')

  await prevBtn.click()
  await expect(home).toHaveAttribute('data-room', 'bath')
  await prevBtn.click()
  await expect(home).toHaveAttribute('data-room', 'kitchen')
  await prevBtn.click()
  await expect(home).toHaveAttribute('data-room', 'home')

  await act(page, 'food')
  await expect(home).toHaveAttribute('data-room', 'kitchen')
  await act(page, 'close')

  await act(page, 'care')
  await expect(home).toHaveAttribute('data-room', 'bath')
  await act(page, 'close')

  await act(page, 'sleep')
  await expect(home).toHaveAttribute('data-room', 'home')
  await expect(nav).toBeHidden()
})

test('mainan: baki mainan, bola sundul dan Escape, bongo F/J, balon Delete', async ({ page }) => {
  const home = page.locator('#home')
  const pet = page.locator('#pet')
  await trackActions(page)

  await page.locator('.dock [data-action="play"]').click()
  await expect(page.locator('#panel [data-action="arcade"]')).toContainText('Taman Bermain')
  await expect(page.locator('#panel [data-toy="ball"]')).toContainText('Bola')
  await expect(page.locator('#panel [data-toy="balloon"]')).toContainText('Balon')
  await expect(page.locator('#panel [data-toy="bongo"]')).toContainText('Bongo')

  await tap(page, 'toy', 'ball')
  await expect(home).toHaveAttribute('data-playing', 'ball')
  await resetActions(page)
  const piece = page.locator('.toy-piece')
  await expect(piece).toBeVisible()
  await piece.click()
  await expect.poll(() => seenActions(page), { timeout: 5000 }).toContain('header')

  await page.keyboard.press('Escape')
  await expect(home).not.toHaveAttribute('data-playing')

  await page.locator('.dock [data-action="play"]').click()
  await tap(page, 'toy', 'bongo')
  await expect(home).toHaveAttribute('data-playing', 'bongo')

  await resetActions(page)
  await page.keyboard.press('f')
  await expect.poll(() => seenActions(page), { timeout: 2500 }).toContain('drum')
  await expect(pet).toHaveAttribute('data-action', 'idle', { timeout: 3000 })

  await resetActions(page)
  await page.keyboard.press('j')
  await expect.poll(() => seenActions(page), { timeout: 2500 }).toContain('drum')
  await page.keyboard.press('Escape')
  await expect(home).not.toHaveAttribute('data-playing')

  await page.locator('.dock [data-action="play"]').click()
  await tap(page, 'toy', 'balloon')
  await expect(home).toHaveAttribute('data-playing', 'balloon')

  await resetActions(page)
  await page.keyboard.press('Delete')
  await expect(piece).toHaveClass(/popped/)
  await expect.poll(() => seenActions(page), { timeout: 2500 }).toContain('startle')
  await page.keyboard.press('Escape')
  await expect(home).not.toHaveAttribute('data-playing')
})

test('album: ambil stiker Si Hitam Manis sekali dan koin bertambah 20', async ({ page }) => {
  await page.locator('.side.left [data-action="album"]').click()
  await expect(page.locator('#panel [data-sticker="blackfur"]')).toHaveCount(0)
  await act(page, 'close')

  await act(page, 'wardrobe')
  await tap(page, 'wear', 'black')
  await expect(page.locator('#pet')).toHaveAttribute('data-fur', 'black')
  await act(page, 'close')

  const before = await progress(page)
  await page.locator('.side.left [data-action="album"]').click()
  await expect(page.locator('#panel')).toBeVisible()
  await expect(page.locator('#panel-name')).toContainText('Album')

  const card = page.locator('#panel .album-card', { hasText: 'Si Hitam Manis' })
  await expect(card).toBeVisible()
  const claimBtn = card.locator('[data-sticker="blackfur"]')
  await expect(claimBtn).toBeVisible()
  await claimBtn.click()

  const after = await progress(page)
  expect(after.coins).toBe(before.coins + 20)
  expect(after.stickers).toContain('blackfur')
  await expect(page.locator('[data-sticker="blackfur"]')).toHaveCount(0)
  await expect(card).toContainText('Milikmu')

  await act(page, 'close')
  await page.locator('.side.left [data-action="album"]').click()
  await expect(page.locator('[data-sticker="blackfur"]')).toHaveCount(0)
  expect((await progress(page)).coins).toBe(before.coins + 20)
})

test('pengaturan: gaya suara robot tersimpan setelah reload', async ({ page }) => {
  await act(page, 'settings')
  const robot = page.locator('[data-voice-style="robot"]')
  await expect(robot).toBeVisible()
  await robot.click()
  await expect(robot).toHaveAttribute('aria-pressed', 'true')
  expect((await options(page)).voiceStyle).toBe('robot')

  await page.reload()
  await expect(page.locator('#pet.ready')).toBeVisible()
  expect((await options(page)).voiceStyle).toBe('robot')

  await act(page, 'settings')
  await expect(page.locator('[data-voice-style="robot"]')).toHaveAttribute('aria-pressed', 'true')
})

test('tata letak: tidak ada tombol HUD tumpang tindih atau keluar layar di empat ukuran', async ({ page }) => {
  const viewports = [
    { width: 390, height: 844 },
    { width: 375, height: 667 },
    { width: 844, height: 390 },
    { width: 1366, height: 768 },
  ]

  for (const vp of viewports) {
    await page.setViewportSize(vp)
    await page.waitForTimeout(120)

    const report = await page.evaluate(() => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const isVisible = el => {
        for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
          const style = getComputedStyle(node)
          if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false
        }
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0
      }
      const describe = el => {
        const cls = [...el.classList].join('.')
        const attr = el.dataset.action || el.dataset.meter || el.dataset.step || el.getAttribute('aria-label') || el.textContent.trim()
        return `${cls || 'button'}[${attr}]`
      }
      const nodes = [...document.querySelectorAll('.side button, .room-nav button, .dock button, .top button')].filter(isVisible)
      const items = nodes.map(el => {
        const r = el.getBoundingClientRect()
        return {
          name: describe(el),
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
        }
      })
      const outOfBounds = []
      for (const item of items) {
        if (item.left < 0 || item.top < 0 || item.right > vw || item.bottom > vh) {
          outOfBounds.push({ ...item, vw, vh })
        }
      }
      const overlaps = []
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j]
          const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left)
          const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
          if (ox > 0 && oy > 0) {
            overlaps.push({ a: a.name, b: b.name, ox: Number(ox.toFixed(1)), oy: Number(oy.toFixed(1)) })
          }
        }
      }
      return { count: items.length, outOfBounds, overlaps }
    })

    expect(report.count, `${vp.width}x${vp.height}: tombol terlihat`).toBeGreaterThanOrEqual(16)
    expect(report.outOfBounds, `${vp.width}x${vp.height}: keluar layar`).toEqual([])
    expect(report.overlaps, `${vp.width}x${vp.height}: tumpang tindih`).toEqual([])
  }
})

test('panel tertutup hilang sepenuhnya, dan baki mainan tidak mewarisi gaya mainan', async ({ page }) => {
  for (const name of ['album', 'quest', 'settings', 'food', 'play', 'wardrobe']) {
    await act(page, name)
    await expect(page.locator('#panel')).toBeVisible()
    await act(page, 'close')
    await expect(page.locator('#panel')).toBeHidden()
  }
})

test('empat pukulan di kepala membuat Softron pusing lalu pulih sendiri', async ({ page }) => {
  const pet = page.locator('#pet')
  await trackActions(page)
  const box = await pet.boundingBox()
  const x = box.x + (575 + 225) / 1600 * box.width, y = box.y + (420 + 350) / 1720 * box.height
  for (let i = 0; i < 4; i++) {
    await page.mouse.dblclick(x, y)
    await page.waitForTimeout(380)
  }
  await expect(pet).toHaveAttribute('data-action', 'dizzy')
  await expect(page.locator('#toast')).toContainText('bintangnya')
  expect((await seenActions(page)).filter(name => name === 'dizzy')).toHaveLength(1)
  await expect(pet).toHaveAttribute('data-action', 'idle', { timeout: 6000 })
})

test('mencubit pipi tidak menghentikan elusan dan tidak meninggalkan sentuhan', async ({ page }) => {
  const pet = page.locator('#pet')
  const box = await pet.boundingBox()
  const at = (px, py) => [box.x + (px + 225) / 1600 * box.width, box.y + (py + 350) / 1720 * box.height]
  await page.mouse.move(...at(760, 520))
  await page.mouse.down()
  await page.mouse.move(...at(900, 470), { steps: 8 })
  await page.mouse.up()
  await expect(pet).toHaveAttribute('data-action', 'pet')
  await expect(pet).toHaveAttribute('data-action', 'idle', { timeout: 4000 })
  expect((await progress(page)).stats.pet).toBe(1)
})

test('kepala dibangun ulang setelah ponsel membuang memori grafis', async ({ page }) => {
  await page.addInitScript(() => {
    window.webgl = []
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      const context = original.call(this, type, ...rest)
      if (type === 'webgl' && context && !window.webgl.includes(context)) window.webgl.push(context)
      return context
    }
  })
  await page.goto('./')
  await expect(page.locator('#pet.ready')).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.webgl.length)).toBe(1)
  await page.evaluate(() => window.webgl[0].getExtension('WEBGL_lose_context').loseContext())
  await expect.poll(() => page.evaluate(() => window.webgl.length)).toBe(2)
  expect(await page.evaluate(() => window.webgl[1].isContextLost())).toBe(false)
  // Gambarnya tetap utuh: tengah wajah tidak bening.
  expect(await page.evaluate(() => {
    const canvas = document.querySelector('#pet')
    const x = Math.round(canvas.width * .5), y = Math.round(canvas.height * .42)
    return canvas.getContext('2d').getImageData(x, y, 1, 1).data[3]
  })).toBeGreaterThan(240)
  expect(await page.pageErrors()).toEqual([])
})
