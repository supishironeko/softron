import { fruit } from './fruit.js'

// Horizontal movement scrolls the pantry. Drag upward to carry a snack.
export function installFeeding(panel, canvas, pet, feed) {
  let hold, ghost, ignoreClick = false
  const finish = () => {
    ghost?.remove()
    hold = ghost = null
    pet.anticipate(false)
  }
  panel.addEventListener('pointerdown', event => {
    const btn = event.target.closest('[data-eat]')
    if (!btn || !event.isPrimary || event.button !== 0) return
    ignoreClick = false
    hold = { id: btn.dataset.eat, x: event.clientX, y: event.clientY }
    btn.setPointerCapture(event.pointerId)
  })
  panel.addEventListener('pointermove', event => {
    if (!hold || !event.isPrimary) return
    if (!ghost) {
      const dx = event.clientX - hold.x, dy = event.clientY - hold.y
      if (Math.hypot(dx, dy) < 12) return
      if (dy > -8 && canvas.getBoundingClientRect().width > window.innerWidth * .7) return
      ghost = document.createElement('div')
      ghost.className = 'drag-snack'
      ghost.innerHTML = fruit(hold.id)
      panel.appendChild(ghost)
      pet.anticipate(true)
    }
    ghost.style.left = event.clientX + 'px'
    ghost.style.top = event.clientY + 'px'
  })
  panel.addEventListener('pointerup', event => {
    if (!hold || !event.isPrimary) return
    if (ghost) {
      ignoreClick = true
      const box = canvas.getBoundingClientRect()
      const distance = Math.hypot(event.clientX - (box.left + box.width * .5),
        event.clientY - (box.top + box.height * .51))
      if (distance < box.width * .21) feed(hold.id)
    }
    finish()
  })
  panel.addEventListener('click', event => {
    if (ignoreClick && event.target.closest('[data-eat]') && event.detail) event.stopPropagation()
    ignoreClick = false
  })
  panel.addEventListener('pointercancel', finish)
  panel.addEventListener('close', finish)
}
