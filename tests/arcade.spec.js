import { test, expect } from '@playwright/test'

const progress = page =>
  page.evaluate(() => JSON.parse(localStorage.getItem('softron.progress.v1')))
const play = page => page.getByRole('button', { name: 'Main', exact: true })

async function start(page, game) {
  await page.goto('./')
  await play(page).click()
  const card = page.getByRole('article').filter({ hasText: game })
  await card.getByRole('button', { name: 'Mainkan!' }).click()
  const rules = page.getByRole('dialog', { name: 'Aturan ' + game })
  await rules.getByRole('button', { name: 'Mulai Main!' }).click()
  await expect(rules).toBeHidden()
}

async function checkHome(page) {
  await expect(page.getByRole('region', { name: 'Taman Bermain Softron' })).toHaveCount(0)
  await expect(play(page)).toBeVisible()
  expect(await page.pageErrors()).toEqual([])
}

test('Tangkap Pisang menerima input, jeda, lanjut dan keluar tanpa hadiah', async ({ page }) => {
  await start(page, 'Tangkap Pisang')
  const arena = page.getByLabel('Arena permainan Tangkap Pisang')
  await arena.hover({ position: { x: 55, y: 90 } })
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-hud-metrics]')).toContainText(/⏱ 5\d/)
  await page.keyboard.press('p')
  await page.getByRole('button', { name: 'Lanjutkan' }).click()
  await page.getByRole('button', { name: 'Jeda permainan' }).click()
  await page.getByRole('button', { name: 'Ulangi Ronde' }).click()
  await expect(page.locator('[data-hud-metrics]')).toContainText('⏱ 60')
  await page.getByRole('button', { name: 'Kembali ke pilih permainan' }).click()
  await expect(page.getByText('0 Ronde Selesai')).toBeVisible()
  await page.getByRole('button', { name: 'Kembali ke Rumah' }).click()
  await checkHome(page)
  expect((await progress(page)).quests.find(q => q.id === 'game').progress).toBe(0)
})

test.describe('Layar sentuh', () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 667 } })

  test('Lompat Rimba berjalan dengan tombol sentuh dan bisa keluar saat dijeda', async ({ page }) => {
    await start(page, 'Lompat Rimba')
    await page.getByRole('button', { name: 'Lompat', exact: true }).tap()
    await page.getByLabel('Arena permainan Lompat Rimba').tap()
    await page.getByRole('button', { name: 'Turun cepat' }).tap()
    await expect(page.locator('[data-hud-metrics]')).toContainText(/Skor: [1-9]/)
    await page.getByRole('button', { name: 'Jeda permainan' }).tap()
    await page.getByRole('dialog', { name: 'Permainan dijeda' }).getByText('Ke Rumah').tap()
    await checkHome(page)
  })

  test('Memori Buah tetap utuh saat diputar dan membayar satu hadiah untuk delapan pasangan', async ({ page }) => {
    await start(page, 'Memori Buah')
    // Catat hanya kartu yang diperlihatkan ke pemain saat intip awal.
    const board = page.getByRole('grid', { name: 'Papan kartu Memori Buah' })
    const cards = board.getByRole('button')
    const names = await cards.evaluateAll(items =>
      items.map(card => card.getAttribute('aria-label').split(', ')[1]))
    expect(new Set(names).size).toBe(8)
    const before = await progress(page)
    await expect(board.getByRole('button', { name: /tertutup/ })).toHaveCount(16)
    for (const viewport of [{ width: 375, height: 667 }, { width: 667, height: 375 }]) {
      await page.setViewportSize(viewport)
      // Bagian visual kartu juga harus berukuran penuh dan di dalam papan.
      const faces = board.locator('.sf-arc-tile-inner')
      await expect(faces).toHaveCount(16)
      await expect.poll(() => faces.evaluateAll(nodes => nodes.every(node => {
        const box = node.getBoundingClientRect()
        return box.width >= 44 && box.height >= 44
      }))).toBe(true)
      await expect(faces.first()).toBeInViewport({ ratio: 1 })
      await expect(faces.last()).toBeInViewport({ ratio: 1 })
    }
    for (const name of new Set(names)) {
      await cards.nth(names.indexOf(name)).tap()
      await cards.nth(names.lastIndexOf(name)).tap()
    }
    // Jeda saat pasangan terakhir terbuka tidak boleh membatalkan kemenangan.
    await page.keyboard.press('p')
    const result = page.getByRole('dialog', { name: 'Hasil permainan Memori Buah' })
    await expect(result).toContainText('Semua 8 pasang buah cocok dalam 8 langkah')
    await expect(result).toContainText('+30 Koin')
    await expect(result).toContainText('+15 XP')
    await result.getByRole('button', { name: 'Pilih Permainan' }).tap()
    await expect(page.getByText('1 Ronde Selesai')).toBeVisible()
    await page.getByRole('button', { name: 'Kembali ke Rumah' }).tap()
    await checkHome(page)
    await page.reload()
    await expect(play(page)).toBeVisible()
    const saved = await progress(page)
    expect(saved.coins).toBe(before.coins + 30)
    expect(saved.xp).toBe(before.xp + 15)
    expect(saved.quests.find(q => q.id === 'game').progress).toBe(1)
  })
})
