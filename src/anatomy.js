// Record each layer's pose while drawing it. A tap goes through the inverse
// transform into the source artwork, so a lifted foot remains a foot.
const masks = new WeakMap()
export function maskFor(image) {
  let mask = masks.get(image)
  if (mask) return mask
  const buffer = document.createElement('canvas')
  const w = buffer.width = Math.ceil(image.naturalWidth / 4)
  const h = buffer.height = Math.ceil(image.naturalHeight / 4)
  const ctx = buffer.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, 0, 0, w, h)
  const rgba = ctx.getImageData(0, 0, w, h).data
  mask = { bits: new Uint8Array(w * h), w, sx: w / image.naturalWidth, sy: h / image.naturalHeight }
  for (let i = 0; i < mask.bits.length; i++) mask.bits[i] = rgba[i * 4 + 3] > 88
  masks.set(image, mask)
  return mask
}

export function createAnatomy(ctx) {
  const layers = []
  let frame
  function begin() {
    frame = ctx.getTransform()
    layers.length = 0
  }
  function mark(part, side, image, source, dest, clip) {
    layers.push({ part, side, image, source, dest, clip, transform: ctx.getTransform() })
  }
  function find(x, y) {
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i]
      const { part, side, image, source, dest, clip } = layer
      // Invert only on a touch, not for every sprite on every animation frame.
      const m = layer.inverse ??= layer.transform.inverse().multiply(frame)
      const lx = m.a * x + m.c * y + m.e
      const ly = m.b * x + m.d * y + m.f
      const dx = (lx - dest[0]) / dest[2], dy = (ly - dest[1]) / dest[3]
      if (dx < 0 || dx >= 1 || dy < 0 || dy >= 1 || (clip && !clip(lx, ly))) continue
      const { bits, w, sx, sy } = maskFor(image)
      const u = Math.floor((source[0] + dx * source[2]) * sx)
      const v = Math.floor((source[1] + dy * source[3]) * sy)
      if (bits[v * w + u]) return { part, side: side || (lx < 575 ? -1 : 1) }
    }
    return null
  }
  function hit({ x, y }) {
    const exact = find(x, y)
    if (exact) return exact
    // A small edge tolerance helps fingers reach the narrow hands on phones.
    for (const [dx, dy] of [[-12, 0], [12, 0], [0, -12], [0, 12]]) {
      const near = find(x + dx, y + dy)
      if (near) return near
    }
    return null
  }
  return { begin, mark, hit }
}
