// A small soft-body pass. Softron is still painted from flat sprites, then the
// portrait and the tail are bent on a grid: the face turns like a volume, and the
// ears, hair, cheeks and tail follow the movement a moment later.
const clamp = (x, a = -1, b = 1) => Math.min(b, Math.max(a, x))
const smooth = x => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t) }
const bell = (x, y, cx, cy, rx, ry) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2)

// Portrait units, with room above for tall hats and beside for swinging ears.
export const headArea = { x: -10, y: -160, w: 1180, h: 870 }
export const tailArea = { x: 609, y: 553, w: 587, h: 550 }
const cols = 40, rows = 30

// How far each point of the face sits in front of the neck. Ears sit behind it.
export function depth(x, y) {
  const r = ((x - 579) / 326) ** 2 + ((y - 388) / 288) ** 2
  const skull = r < 1 ? (1 - r) ** .82 : 0
  const muzzle = .27 * bell(x, y, 580, 505, 128, 88) + .16 * bell(x, y, 586, 441, 48, 36)
  const ears = -.42 * smooth(Math.abs(x - 577) / 96 - 3.25)
  const tuft = .34 * smooth((168 - y) / 120)
  return skull + muzzle + ears + tuft
}

// Fixed weights of the parts that swing on their own springs.
export function limp(x, y) {
  const inEar = bell(x, y, x < 577 ? 172 : 982, 440, 190, 230)
  return {
    left: x < 577 ? smooth((272 - x) / 165) * inEar : 0,
    right: x > 577 ? smooth((x - 882) / 165) * inEar : 0,
    hair: smooth((172 - y) / 165) ** 1.4 * bell(x, 0, 588, 0, 260, 1),
  }
}

// Distance travelled along the curl, from the root (0) to the tip (1).
export function alongTail(x, y) {
  const angle = Math.atan2(y - 841, x - 975) * 180 / Math.PI
  const turned = 150 - (angle < -172 ? angle + 360 : angle)
  return clamp(turned / 268, 0, 1)
}

// A damped spring in screen-independent units. Substeps keep it stable at 15 fps.
export function createSpring({ hertz, damping, limit = Infinity }) {
  const k = (2 * Math.PI * hertz) ** 2, c = 4 * Math.PI * hertz * damping
  const s = { x: 0, y: 0, vx: 0, vy: 0 }
  return {
    get x() { return s.x },
    get y() { return s.y },
    get energy() { return Math.abs(s.x) + Math.abs(s.y) + (Math.abs(s.vx) + Math.abs(s.vy)) * .02 },
    push(vx, vy) { s.vx += vx; s.vy += vy },
    set(x, y) { s.x = x; s.y = y; s.vx = s.vy = 0 },
    // `moved` is how far the anchor travelled, so loose parts stay behind at first.
    step(dt, movedX = 0, movedY = 0, targetX = 0, targetY = 0) {
      s.x -= movedX
      s.y -= movedY
      const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n
      for (let i = 0; i < n; i++) {
        s.vx += (k * (targetX - s.x) - c * s.vx) * h
        s.vy += (k * (targetY - s.y) - c * s.vy) * h
        s.x += s.vx * h
        s.y += s.vy * h
      }
      const length = Math.hypot(s.x, s.y)
      if (length > limit) { s.x *= limit / length; s.y *= limit / length }
    },
  }
}

// Skin sticks to a finger, slips once it is stretched, then wobbles back.
const reach = 46
export function createTouch() {
  const spring = createSpring({ hertz: 4.4, damping: .17, limit: 70 })
  let at = null, held = false, squeeze = 0
  return {
    get active() { return !!at },
    get held() { return held },
    grab(x, y) {
      at = { x, y }
      held = true
      spring.set(0, 0)
    },
    drag(x, y) {
      if (!held) return
      const dx = x - at.x, dy = y - at.y, length = Math.hypot(dx, dy)
      if (length < .01) return
      const pull = reach * Math.tanh(length / reach)
      spring.set(dx / length * pull, dy / length * pull)
      at.x = x - spring.x
      at.y = y - spring.y
    },
    release() { held = false },
    knock(x, y, dx, dy) {
      if (held) return
      at = { x, y }
      spring.push(dx * 26, dy * 26)
    },
    step(dt) {
      if (!at) return
      squeeze += ((held ? 1 : 0) - squeeze) * (1 - Math.exp(-dt / .05))
      if (!held) {
        spring.step(dt)
        if (spring.energy < .6 && squeeze < .02) at = null
      }
    },
    // Displacement of one point of skin.
    bend(x, y, out) {
      if (!at) return
      const dx = x - at.x, dy = y - at.y
      const near = Math.exp(-(dx * dx + dy * dy) / 21000)
      if (near < .01) return
      out.x += spring.x * near - dx * .13 * squeeze * near
      out.y += spring.y * near - dy * .13 * squeeze * near
    },
  }
}

function grid(area) {
  const points = [], index = []
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    points.push({ u: i / cols, v: j / rows, x: area.x + area.w * i / cols, y: area.y + area.h * j / rows })
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * (cols + 1) + i, b = a + cols + 1
    index.push(a, a + 1, b, a + 1, b + 1, b)
  }
  return { area, points, index }
}

const vertex = `attribute vec4 a; varying highp vec2 v;
void main() { v = a.zw; gl_Position = vec4(a.x * 2. - 1., 1. - a.y * 2., 0., 1.); }`
const fragment = `precision mediump float; varying highp vec2 v; uniform sampler2D t;
void main() { gl_FragColor = texture2D(t, v); }`

export function createWarp() {
  const canvas = document.createElement('canvas')
  let gl
  try {
    gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  } catch { /* The flat portrait is a complete fallback. */ }
  if (!gl) return null
  let alive = true
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.clearColor(0, 0, 0, 0)
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); alive = false })

  function texture() {
    const id = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, id)
    for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value)
    return id
  }
  const elements = gl.createBuffer()
  const vertices = gl.createBuffer()
  const slot = gl.getAttribLocation(program, 'a')
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices)
  gl.enableVertexAttribArray(slot)
  gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 0, 0)

  const head = grid(headArea), tail = grid(tailArea)
  for (const p of head.points) Object.assign(p, { z: depth(p.x, p.y) }, limp(p.x, p.y))
  for (const p of tail.points) p.s = alongTail(p.x, p.y)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(head.index), gl.STATIC_DRAW)
  const data = new Float32Array(head.points.length * 4)
  const faceTexture = texture(), tailTexture = texture()
  const layer = document.createElement('canvas')
  const paint = layer.getContext('2d')
  const strip = document.createElement('canvas')
  let tailKey = ''

  function plot(mesh, bend) {
    const { area, points } = mesh
    const out = { x: 0, y: 0 }
    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      out.x = out.y = 0
      bend(p, out)
      data[i * 4] = p.u + out.x / area.w
      data[i * 4 + 1] = p.v + out.y / area.h
      data[i * 4 + 2] = p.u
      data[i * 4 + 3] = p.v
    }
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_SHORT, 0)
  }
  function place(ctx, area, w, h) {
    ctx.drawImage(canvas, 0, canvas.height - h, w, h, area.x, area.y, area.w, area.h)
  }
  function fit(w, h) {
    if (canvas.width < w) canvas.width = w
    if (canvas.height < h) canvas.height = h
    gl.viewport(0, 0, w, h)
  }

  return {
    get alive() { return alive },
    // `draw(ctx)` paints the flat portrait. The result lands in the current transform.
    head(ctx, scale, pose, touches, draw) {
      const size = Math.min(1, scale)
      const w = Math.round(headArea.w * size), h = Math.round(headArea.h * size)
      if (layer.width !== w || layer.height !== h) { layer.width = w; layer.height = h }
      paint.setTransform(1, 0, 0, 1, 0, 0)
      paint.clearRect(0, 0, w, h)
      paint.setTransform(w / headArea.w, 0, 0, h / headArea.h, -headArea.x * w / headArea.w, -headArea.y * h / headArea.h)
      draw(paint)
      fit(w, h)
      gl.bindTexture(gl.TEXTURE_2D, faceTexture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, layer)
      const { yaw, pitch, puff, ears, hair, hat } = pose
      const tuft = hat ? .22 : 1
      const busy = touches.filter(touch => touch.active)
      plot(head, (p, out) => {
        out.x = yaw * 45 * p.z + ears[0].x * p.left + ears[1].x * p.right + hair.x * p.hair * tuft
        out.y = pitch * 33 * p.z + ears[0].y * p.left + ears[1].y * p.right + hair.y * p.hair * tuft
        if (puff) {
          // Cheeks fill out from the muzzle for laughs, chewing and deep breaths.
          const cheek = bell(p.x, p.y, p.x < 579 ? 400 : 758, 520, 120, 90)
          out.x += puff * cheek * (p.x < 579 ? -13 : 13)
          out.y += puff * cheek * 5
        }
        for (const touch of busy) touch.bend(p.x, p.y, out)
      })
      place(ctx, headArea, w, h)
    },
    // The tail artwork never changes, so it is uploaded once per fur and size.
    tail(ctx, scale, image, source, dest, bend, wave, time) {
      const size = Math.min(1, scale)
      const w = Math.round(tailArea.w * size), h = Math.round(tailArea.h * size)
      const key = image.src + w
      fit(w, h)
      gl.bindTexture(gl.TEXTURE_2D, tailTexture)
      if (key !== tailKey) {
        strip.width = w
        strip.height = h
        const c = strip.getContext('2d')
        c.imageSmoothingQuality = 'high'
        c.drawImage(image, ...source, (dest[0] - tailArea.x) * size, (dest[1] - tailArea.y) * size, dest[2] * size, dest[3] * size)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, strip)
        tailKey = key
      }
      plot(tail, (p, out) => {
        const angle = bend * p.s * p.s
        const x = p.x - 700, y = p.y - 985
        const ripple = wave * p.s * Math.sin(time * 2.3 - p.s * 3.6)
        const cx = p.x - 975, cy = p.y - 841, r = Math.max(60, Math.hypot(cx, cy))
        out.x = x * (Math.cos(angle) - 1) - y * Math.sin(angle) + cx / r * ripple
        out.y = x * Math.sin(angle) + y * (Math.cos(angle) - 1) + cy / r * ripple
      })
      place(ctx, tailArea, w, h)
    },
  }
}
