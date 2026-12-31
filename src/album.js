import { stickerList } from './progress.js'
import { icon } from './icons.js'

const art = name => `<i class="art">${icon(name)}</i>`
const bar = (value, goal, label) =>
  `<span class="album-bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${value}"><span style="width:${value / goal * 100}%"></span></span>`

function card(item) {
  const status = item.claimed ? 'owned' : item.done ? 'ready' : 'locked'
  const foot = item.claimed
    ? '<span class="album-mine">✓ Milikmu</span>'
    : item.done
      ? `<button type="button" class="album-claim" data-sticker="${item.id}" aria-label="Ambil stiker ${item.title}, hadiah ${item.coins} koin">${art('coin')}<span>+${item.coins}</span></button>`
      : `${bar(item.value, item.goal, item.title)}<span class="album-count">${item.value} / ${item.goal}</span>`
  return `<li class="album-card ${status}">
    <span class="album-badge">${art(item.icon)}</span>
    <strong>${item.title}</strong>
    <small>${item.hint}</small>
    <span class="album-foot">${foot}</span>
  </li>`
}

// Panel body only; the caller supplies the header and section.
export function albumContent(state) {
  const list = stickerList(state)
  const collected = list.filter(item => item.claimed).length
  const ready = list.filter(item => item.done && !item.claimed)
  // Rewards waiting to be collected come first, so they are never below the fold.
  const ordered = [...ready, ...list.filter(item => !ready.includes(item))]
  const note = ready.length
    ? `${ready.length} stiker menunggu diambil!`
    : collected === list.length ? 'Albummu lengkap. Hebat!' : 'Rawat dan ajak main Softron untuk membuka stiker.'
  return `<div class="album-book">
    <div class="album-total">
      <strong>${collected} dari ${list.length} stiker</strong>
      ${bar(collected, list.length, 'Stiker terkumpul')}
      <small>${note}</small>
    </div>
    <ul class="album-grid">${ordered.map(card).join('')}</ul>
  </div>`
}
