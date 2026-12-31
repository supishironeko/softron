import test from 'node:test'
import assert from 'node:assert/strict'
import { createProgress, stickers } from '../src/progress.js'
import { albumContent } from '../src/album.js'

const count = (html, pattern) => (html.match(pattern) ?? []).length

test('album awal menampilkan semua stiker terkunci dengan petunjuk dan bilah kemajuan', () => {
  const { state } = createProgress({ storage: null })
  const html = albumContent(state)
  assert.equal(count(html, /class="album-card locked"/g), stickers.length)
  assert.equal(count(html, /data-sticker=/g), 0)
  assert.equal(count(html, /role="progressbar"/g), stickers.length + 1)
  assert.ok(html.includes(`0 dari ${stickers.length} stiker`))
  for (const { title, hint } of stickers) assert.ok(html.includes(title) && html.includes(hint))
  assert.ok(!html.includes('undefined') && !html.includes('NaN'))
})

test('stiker siap diklaim tampil paling depan dengan tombol koin, lalu menjadi milik', () => {
  const game = createProgress({ storage: null })
  game.equip('black')
  let html = albumContent(game.state)
  assert.equal(count(html, /data-sticker="blackfur"/g), 1)
  assert.ok(html.includes('+20'))
  assert.ok(html.indexOf('album-card ready') < html.indexOf('album-card locked'))
  assert.equal(game.sticker('blackfur').ok, true)
  html = albumContent(game.state)
  assert.equal(count(html, /data-sticker=/g), 0)
  assert.equal(count(html, /class="album-card owned"/g), 1)
  assert.ok(html.includes(`1 dari ${stickers.length} stiker`))
})

test('setiap ikon stiker tersedia', () => {
  const html = albumContent(createProgress({ storage: null }).state)
  assert.equal(count(html, /<svg /g), stickers.length)
})
