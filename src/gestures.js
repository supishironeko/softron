const DOUBLE_TAP_MS = 270
const HOLD_MS = 450
// Distances are measured in the character's original artwork coordinates.
const STROKE = 90, SWIPE = 270, JITTER = 12

function tapName({ part, y }) {
  if (part === 'hand') return 'wave'
  if (part === 'foot') return 'jump'
  if (part === 'tail') return 'dance'
  return part === 'head' && y < 295 ? 'pet' : 'poke'
}

function samePart(a, b) {
  // A moving hand can travel farther than the gap between two still feet.
  return a.part === b.part && (a.part !== 'hand' && a.part !== 'foot' || a.side === b.side)
}

export function bindGestures(canvas, {
  point, hit, onAction, onLook, onStroke, onPress, onDrag, onRelease, sleeping, now = () => performance.now(),
}) {
  let active = null, pending = null
  const doc = canvas.ownerDocument
  const win = doc?.defaultView
  // Input timestamps preserve the actual gap when the browser delivers events in a batch.
  const time = event => Number.isFinite(event.timeStamp) ? event.timeStamp : now()

  function clearTap() {
    if (!pending) return
    clearTimeout(pending.timer)
    pending = null
  }
  function single() {
    if (!pending) return
    const { target } = pending
    clearTap()
    if (!sleeping()) onAction(tapName(target), target)
  }
  function stroke(press) {
    if (press.asleep || sleeping()) return
    press.stroking = true
    onStroke({ ...press.target, ...press.last })
  }
  function release() {
    const press = active
    active = null
    clearTimeout(press.timer)
    if (canvas.hasPointerCapture?.(press.id)) canvas.releasePointerCapture(press.id)
    if (press.stroking) onStroke(null)
    onRelease?.()
  }
  function cancel() {
    clearTap()
    if (active) release()
    onLook(null)
  }

  function down(event) {
    if (active || event.isPrimary === false || event.button !== 0) return
    const pos = point(event)
    const region = hit(pos)
    if (!region) return
    const target = { ...region, ...pos }
    const started = time(event)
    const asleep = sleeping()
    if (asleep) clearTap()
    if (pending) {
      const gap = started - pending.at
      if (gap >= 0 && gap <= DOUBLE_TAP_MS && pending.type === event.pointerType &&
          samePart(pending.target, target)) {
        // Keep the first tap undecided while the second finger press is down.
        clearTimeout(pending.timer)
      } else single()
    }
    const press = {
      id: event.pointerId, type: event.pointerType, started, target, last: pos, distance: 0, asleep,
    }
    active = press
    canvas.setPointerCapture?.(press.id)
    onLook(pos)
    if (!asleep) {
      onPress?.(target)
      press.timer = setTimeout(() => {
        // Once a drag has started, its movement already decides the gesture.
        if (active !== press || press.distance >= STROKE) return
        press.held = true
        stroke(press)
      }, HOLD_MS)
    }
  }

  function track(press, pos, final = false) {
    const step = Math.hypot(pos.x - press.last.x, pos.y - press.last.y)
    if (final || step >= JITTER) {
      press.distance += step
      press.last = pos
    }
    const rise = press.target.y - pos.y
    const upward = rise > Math.abs(pos.x - press.target.x) && rise > press.distance * .65
    return { upward, rise, moved: step >= JITTER }
  }
  function move(event) {
    if (event.isPrimary === false || active && event.pointerId !== active.id) return
    const pos = point(event)
    onLook(pos)
    if (!active || active.asleep) return
    onDrag?.(pos)
    const { upward, moved } = track(active, pos)
    if (moved && (active.held || active.distance >= STROKE && !upward)) stroke(active)
  }
  function up(event) {
    if (!active || event.pointerId !== active.id) return
    const press = active
    const { target } = press
    // Include the final sample even if no pointermove ran between down and up.
    const { rise, upward } = track(press, point(event), true)
    const ended = time(event)
    release()
    if (press.type === 'touch') onLook(null)
    if (press.asleep || sleeping()) {
      clearTap()
      if (press.asleep && sleeping()) onAction('wake', target)
      return
    }
    const jump = upward && rise >= SWIPE
    if (jump || press.distance >= STROKE || press.held || ended - press.started >= HOLD_MS) {
      single()
      onAction(jump ? 'jump' : 'pet', target)
    } else if (pending) {
      clearTap()
      onAction('punch', target)
    } else {
      pending = { target, type: press.type, at: ended, timer: setTimeout(single, DOUBLE_TAP_MS) }
    }
  }
  function leave(event) {
    if (event.isPrimary !== false && (!active || event.pointerId === active.id)) onLook(null)
  }
  function interrupt(event) {
    // Normal release also fires lostpointercapture, after the tap has been queued.
    if (event.pointerId === active?.id) cancel()
  }
  function key(event) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (event.repeat || active) return
    clearTap()
    onAction(sleeping() ? 'wake' : 'pet', { part: 'head', side: 1, x: 575, y: 210 })
  }
  function visibility() {
    if (doc.hidden) cancel()
  }

  const handlers = {
    pointerdown: down, pointermove: move, pointerup: up, pointerleave: leave,
    pointercancel: interrupt, lostpointercapture: interrupt, keydown: key,
  }
  for (const [type, fn] of Object.entries(handlers)) canvas.addEventListener(type, fn)
  win?.addEventListener('blur', cancel)
  doc?.addEventListener('visibilitychange', visibility)
  function cleanup() {
    for (const [type, fn] of Object.entries(handlers)) canvas.removeEventListener(type, fn)
    win?.removeEventListener('blur', cancel)
    doc?.removeEventListener('visibilitychange', visibility)
    cancel()
  }
  cleanup.cancel = cancel
  return cleanup
}
