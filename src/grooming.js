import { icon } from './icons.js'

// Drag soap or toothbrush directly from the care tray onto Softron to scrub
// with live foam, or tap/press Enter for quick one-tap care.
export function installGrooming(panel, canvas, pet, complete, playCue) {
  let hold, ghost, ring, ignoreClick = false
  const finish = (clearPet = true) => {
    if (!hold) return
    ghost?.remove()
    hold = ghost = ring = null
    if (clearPet) pet.cancelGroom()
  }

  function updateGhost(event, result) {
    ghost.style.left = event.clientX + 'px'
    ghost.style.top = event.clientY + 'px'
    const progress = result?.progress ?? 0
    ghost.classList.toggle('active', Boolean(result?.onTarget))
    if (ring) ring.style.strokeDashoffset = String(100 - progress * 100)
  }

  function carry(event) {
    const result = pet.scrubMove(hold.mode, event, hold.size)
    updateGhost(event, result)
    if (result?.cue) playCue?.(result.cue)
    if (result?.completed) {
      const { mode } = hold
      const payload = pet.scrubEnd()
      finish(false)
      if (payload?.commit) complete(mode, payload)
    }
  }

  panel.addEventListener('pointerdown', event => {
    const btn = event.target.closest('[data-groom]')
    if (!btn || hold || !event.isPrimary || event.button !== 0) return
    ignoreClick = false
    hold = { mode: btn.dataset.groom, pointer: event.pointerId, x: event.clientX, y: event.clientY }
    pet.prepareGroom(hold.mode)
    btn.setPointerCapture(event.pointerId)
  })

  panel.addEventListener('pointermove', event => {
    if (!hold || event.pointerId !== hold.pointer) return
    if (!ghost) {
      const dx = event.clientX - hold.x, dy = event.clientY - hold.y
      if (Math.hypot(dx, dy) < 12) return
      const box = canvas.getBoundingClientRect()
      ignoreClick = true
      ghost = document.createElement('div')
      ghost.className = `drag-tool ${hold.mode}`
      ghost.setAttribute('aria-hidden', 'true')
      ghost.innerHTML = `<svg class="scrub-ring" viewBox="0 0 40 40" aria-hidden="true">
        <circle class="track" cx="20" cy="20" r="16"/>
        <circle class="fill" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
      </svg><span class="tool-art">${icon(hold.mode)}</span>`
      ring = ghost.querySelector('.fill')
      hold.size = Math.max(64, box.width * .17)
      ghost.style.width = hold.size + 'px'
      panel.appendChild(ghost)
    }
    carry(event)
  })

  panel.addEventListener('pointerup', event => {
    if (!hold || event.pointerId !== hold.pointer) return
    const { mode } = hold
    const dragging = Boolean(ghost)
    if (dragging) {
      pet.scrubMove(mode, event, hold.size)
      const payload = pet.scrubEnd()
      finish(false)
      if (payload?.commit) complete(mode, payload)
      else pet.cancelGroom()
    } else {
      finish(false)
    }
  })

  panel.addEventListener('click', event => {
    if (ignoreClick && event.target.closest('[data-groom]') && event.detail) event.stopPropagation()
    ignoreClick = false
  })

  function cancel(event) {
    if (hold && (event.pointerId == null || event.pointerId === hold.pointer)) {
      ignoreClick = true
      finish(true)
    }
  }
  panel.addEventListener('pointercancel', cancel)
  panel.addEventListener('lostpointercapture', cancel)
  panel.addEventListener('close', cancel)
  window.addEventListener('blur', cancel)
  window.addEventListener('resize', cancel)
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel({}) })
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && hold && ghost) {
      event.preventDefault()
      event.stopPropagation()
      cancel({})
    }
  }, true)
}
