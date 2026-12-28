import { fruit } from './fruit.js'

// A horizontal swipe scrolls the pantry. Carry a snack toward Softron by
// dragging up, or left if the landscape pantry is beside him.
export function installFeeding(panel, canvas, pet, feed) {
  let hold, ghost, ignoreClick = false
  const finish = () => {
    if (!hold) return
    ghost?.remove()
    hold = ghost = null
    pet.anticipate(null)
  }
  function carry(event) {
    ghost.style.left = event.clientX + 'px'
    ghost.style.top = event.clientY + 'px'
    return pet.anticipate(event, hold.size)
  }
  panel.addEventListener('pointerdown', event => {
    const btn = event.target.closest('[data-eat]')
    if (!btn || hold || !event.isPrimary || event.button !== 0) return
    ignoreClick = false
    hold = { id: btn.dataset.eat, pointer: event.pointerId, x: event.clientX, y: event.clientY }
    pet.prepareFood(hold.id)
    btn.setPointerCapture(event.pointerId)
  })
  panel.addEventListener('pointermove', event => {
    if (!hold || event.pointerId !== hold.pointer) return
    if (!ghost) {
      const dx = event.clientX - hold.x, dy = event.clientY - hold.y
      if (Math.hypot(dx, dy) < 12) return
      const box = canvas.getBoundingClientRect()
      const beside = panel.getBoundingClientRect().left > box.left + box.width / 2
      if (dy > -8 && !(beside && dx < -8)) {
        ignoreClick = true
        return
      }
      ignoreClick = true
      ghost = document.createElement('div')
      ghost.className = 'drag-snack'
      ghost.innerHTML = fruit(hold.id)
      hold.size = Math.max(48, box.width * .14)
      ghost.style.width = hold.size + 'px'
      panel.appendChild(ghost)
    }
    carry(event)
  })
  panel.addEventListener('pointerup', event => {
    if (!hold || event.pointerId !== hold.pointer) return
    const { id } = hold
    const from = ghost && carry(event)
    finish()
    if (from) feed(id, from)
  })
  panel.addEventListener('click', event => {
    if (ignoreClick && event.target.closest('[data-eat]') && event.detail) event.stopPropagation()
    ignoreClick = false
  })
  function cancel(event) {
    if (hold && (event.pointerId == null || event.pointerId === hold.pointer)) {
      ignoreClick = true
      finish()
    }
  }
  panel.addEventListener('pointercancel', cancel)
  panel.addEventListener('lostpointercapture', cancel)
  panel.addEventListener('close', cancel)
  window.addEventListener('blur', cancel)
  window.addEventListener('resize', cancel)
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel({}) })
}
