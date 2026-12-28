import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleReflex, reflexDuration, REFLEX_PARTS, REFLEX_FACES } from '../src/reflex.js'

const NUMERIC_KEYS = [
  'headX', 'headY', 'headTilt',
  'chestX', 'chestY', 'chestTilt',
  'leftArm', 'rightArm',
  'leftLeg', 'rightLeg',
  'leftLift', 'rightLift',
  'tail',
]

const EXPECTED_KEYS = ['active', ...NUMERIC_KEYS, 'face'].sort()
const VALID_FACES = new Set(REFLEX_FACES)

const LIMITS = {
  chestX: [-43, 43],
  chestY: [-32, 60],
  chestTilt: [-0.14, 0.14],
  headX: [-42, 42],
  headY: [-26, 26],
  headTilt: [-0.32, 0.32],
  leftArm: [-0.5, 1.1],
  rightArm: [-0.5, 1.1],
  leftLeg: [-0.22, 0.62],
  rightLeg: [-0.22, 0.62],
  leftLift: [0, 95],
  rightLift: [0, 95],
  tail: [-0.55, 0.55],
}

// Max allowable step change per 10ms (dt = 0.01s) to catch discontinuities or snaps.
const MAX_DELTA_10MS = {
  chestX: 12,
  chestY: 16,
  chestTilt: 0.04,
  headX: 14,
  headY: 12,
  headTilt: 0.09,
  leftArm: 0.30,
  rightArm: 0.30,
  leftLeg: 0.16,
  rightLeg: 0.16,
  leftLift: 24,
  rightLift: 24,
  tail: 0.22,
}

function mirrorFace(face) {
  if (face === 'left') return 'right'
  if (face === 'right') return 'left'
  return face
}

function assertRestPose(pose, label = '') {
  assert.equal(pose.active, false, `${label}: active harus false`)
  assert.equal(pose.face, 'happy', `${label}: face harus happy`)
  for (const key of NUMERIC_KEYS) {
    assert.equal(pose[key], 0, `${label}: ${key} harus 0`)
    assert.equal(Object.is(pose[key], -0), false, `${label}: ${key} tidak boleh -0`)
  }
}

function sampleTimeline(part, side, variation = 0, step = 0.01) {
  const frames = []
  for (let i = 0; i <= Math.round(2.4 / step); i++) {
    const t = Math.round(i * step * 10000) / 10000
    frames.push({ t, pose: sampleReflex(part, side, t, variation) })
  }
  return frames
}

function uniqueFaceSequence(frames) {
  const seq = []
  for (const { pose } of frames) {
    if (seq.at(-1) !== pose.face) seq.push(pose.face)
  }
  return seq
}

test('kontrak objek lengkap, validasi input, dan tidak membocorkan mutasi', () => {
  for (const part of REFLEX_PARTS) {
    const pose = sampleReflex(part, -1, 0.25, 0.3)
    assert.deepEqual(Object.keys(pose).sort(), EXPECTED_KEYS)
    assert.equal(pose.active, true)
    assert.ok(VALID_FACES.has(pose.face))
    for (const key of NUMERIC_KEYS) {
      assert.equal(typeof pose[key], 'number')
      assert.ok(Number.isFinite(pose[key]))
    }
  }

  // Invalid inputs & out-of-range timestamps safely return resting pose.
  assertRestPose(sampleReflex('unknown', 1, 0.2), 'unknown part')
  assertRestPose(sampleReflex('', -1, 0.2), 'empty part')
  assertRestPose(sampleReflex('head', 1, -0.01), 'negative time')
  assertRestPose(sampleReflex('head', 1, Number.NaN), 'NaN time')
  assertRestPose(sampleReflex('head', 1, Number.POSITIVE_INFINITY), 'Infinity time')

  // Mutating returned object does not affect subsequent calls.
  const first = sampleReflex('hand', -1, 0.35, 0.4)
  const snapshot = { ...first }
  first.headX = 999
  first.face = 'broken'
  assert.deepEqual(sampleReflex('hand', -1, 0.35, 0.4), snapshot)

  // Variation defaults to 0 and clamps safely outside [0, 1].
  assert.deepEqual(sampleReflex('foot', 1, 0.4), sampleReflex('foot', 1, 0.4, 0))
  assert.deepEqual(sampleReflex('foot', 1, 0.4, -2), sampleReflex('foot', 1, 0.4, 0))
  assert.deepEqual(sampleReflex('foot', 1, 0.4, 5), sampleReflex('foot', 1, 0.4, 1))
  assert.deepEqual(sampleReflex('foot', 1, 0.4, Number.NaN), sampleReflex('foot', 1, 0.4, 0))
})

test('determinisme penuh dan variasi 0..1 menghasilkan nuansa berbeda', () => {
  const variations = [0, 0.25, 0.5, 0.75, 1]
  for (const part of REFLEX_PARTS) {
    for (const side of [-1, 1]) {
      for (const v of variations) {
        for (const t of [0, 0.08, 0.25, 0.6, 1.1, 1.7, 2.4]) {
          const a = sampleReflex(part, side, t, v)
          const b = sampleReflex(part, side, t, v)
          assert.deepEqual(a, b, `tidak deterministik untuk ${part} side=${side} t=${t} v=${v}`)
        }
      }
    }

    // Variation 0 vs 1 should meaningfully differ during active motion.
    const frames0 = sampleTimeline(part, 1, 0, 0.02)
    const frames1 = sampleTimeline(part, 1, 1, 0.02)
    let maxDiff = 0
    for (let i = 0; i < frames0.length; i++) {
      for (const key of NUMERIC_KEYS) {
        maxDiff = Math.max(maxDiff, Math.abs(frames0[i].pose[key] - frames1[i].pose[key]))
      }
    }
    assert.ok(maxDiff > 0.02, `${part}: variation 0 dan 1 harus memberi perbedaan gerak yang terasa`)
  }
})

test('gerak cermin presisi antara side -1 (kiri) dan side 1 (kanan) untuk bagian simetris', () => {
  const symmetricParts = ['head', 'hand', 'foot', 'belly']
  for (const part of symmetricParts) {
    for (const v of [0, 0.35, 0.85, 1]) {
      for (let i = 0; i <= 240; i++) {
        const t = i * 0.01
        const left = sampleReflex(part, -1, t, v)
        const right = sampleReflex(part, 1, t, v)

        assert.equal(left.active, right.active)
        assert.equal(left.face, mirrorFace(right.face), `${part} t=${t} v=${v}: face cermin`)

        assert.equal(left.headX, right.headX === 0 ? 0 : -right.headX)
        assert.equal(left.headY, right.headY)
        assert.equal(left.headTilt, right.headTilt === 0 ? 0 : -right.headTilt)

        assert.equal(left.chestX, right.chestX === 0 ? 0 : -right.chestX)
        assert.equal(left.chestY, right.chestY)
        assert.equal(left.chestTilt, right.chestTilt === 0 ? 0 : -right.chestTilt)

        assert.equal(left.leftArm, right.rightArm)
        assert.equal(left.rightArm, right.leftArm)
        assert.equal(left.leftLeg, right.rightLeg)
        assert.equal(left.rightLeg, right.leftLeg)
        assert.equal(left.leftLift, right.rightLift)
        assert.equal(left.rightLift, right.leftLift)
        assert.equal(left.tail, right.tail === 0 ? 0 : -right.tail)
      }
    }
  }
})

test('semua kanal menjaga batas sambungan anatomi dan kaki tumpu tidak pernah terangkat', () => {
  for (const part of REFLEX_PARTS) {
    for (const side of [-1, 1]) {
      for (const v of [0, 0.25, 0.5, 0.75, 1]) {
        const frames = sampleTimeline(part, side, v, 0.005)
        for (const { t, pose } of frames) {
          assert.ok(VALID_FACES.has(pose.face), `${part} t=${t}: face tidak valid ${pose.face}`)
          for (const key of NUMERIC_KEYS) {
            const [min, max] = LIMITS[key]
            assert.ok(
              pose[key] >= min && pose[key] <= max,
              `${part} side=${side} v=${v} t=${t}: ${key}=${pose[key]} di luar [${min}, ${max}]`
            )
            assert.equal(Object.is(pose[key], -0), false, `${part} t=${t}: ${key} adalah -0`)
          }
          // Supporting foot must never lift simultaneously with the other foot.
          assert.equal(
            pose.leftLift > 0 && pose.rightLift > 0,
            false,
            `${part} side=${side} t=${t}: kedua kaki terangkat bersamaan`
          )
          if (part === 'foot') {
            if (side < 0) assert.equal(pose.rightLift, 0, `foot kiri t=${t}: kaki tumpu kanan naik`)
            else assert.equal(pose.leftLift, 0, `foot kanan t=${t}: kaki tumpu kiri naik`)
          } else {
            assert.equal(pose.leftLift, 0)
            assert.equal(pose.rightLift, 0)
          }
        }
      }
    }
  }
})

test('kontinuitas gerak mulus dari t=0 hingga pulih sempurna ke nol', () => {
  const dt = 0.01
  for (const part of REFLEX_PARTS) {
    for (const side of [-1, 1]) {
      for (const v of [0, 0.5, 1]) {
        const dur = reflexDuration(part, v)
        assert.ok(dur > 1.0 && dur <= 2.4, `${part} v=${v}: durasi ${dur} di luar (1.0, 2.4]`)

        // At t = 0: active is true and numeric offsets start cleanly from 0 (no jump from rest).
        const startPose = sampleReflex(part, side, 0, v)
        assert.equal(startPose.active, true)
        for (const key of NUMERIC_KEYS) {
          assert.equal(startPose[key], 0, `${part}: t=0 harus mulai dari 0 untuk ${key}`)
        }

        // Dense continuity check across [-0.01 .. 2.42]
        let prev = sampleReflex(part, side, -dt, v)
        for (let i = 0; i <= 242; i++) {
          const t = Math.round(i * dt * 10000) / 10000
          const cur = sampleReflex(part, side, t, v)
          for (const key of NUMERIC_KEYS) {
            const delta = Math.abs(cur[key] - prev[key])
            assert.ok(
              delta <= MAX_DELTA_10MS[key],
              `${part} side=${side} v=${v} t=${t}: lonjakan ${key} sebesar ${delta} > ${MAX_DELTA_10MS[key]}`
            )
          }
          prev = cur
        }

        // Just before duration: still active and close to zero (smooth ease-out).
        const almostDone = sampleReflex(part, side, dur - 0.01, v)
        assert.equal(almostDone.active, true)
        for (const key of NUMERIC_KEYS) {
          assert.ok(
            Math.abs(almostDone[key]) < 1.5,
            `${part} v=${v}: ${key}=${almostDone[key]} belum mendekati 0 menjelang akhir`
          )
        }

        // At duration and at 2.4s: strictly inactive rest pose.
        assertRestPose(sampleReflex(part, side, dur, v), `${part} v=${v} at duration`)
        assertRestPose(sampleReflex(part, side, 2.4, v), `${part} v=${v} at 2.4s`)
      }
    }
  }
})

test('setiap bagian tubuh punya siluet gerak dan urutan ekspresi yang khas dan masuk akal', () => {
  // 1. Head (hit from screen-left => recoils right +x, ducks down, counter-sways, gasp -> wince -> squint)
  const headFrames = sampleTimeline('head', -1, 0.2)
  const headFaces = uniqueFaceSequence(headFrames)
  assert.ok(headFaces.indexOf('gasp') === 0)
  assert.ok(headFaces.indexOf('wince') > headFaces.indexOf('gasp'))
  assert.ok(headFaces.indexOf('squint') > headFaces.indexOf('wince'))
  assert.equal(headFaces.at(-1), 'happy')
  assert.ok(Math.max(...headFrames.map(f => f.pose.headX)) > 28, 'head harus memantul menjauh')
  assert.ok(Math.min(...headFrames.map(f => f.pose.headX)) < -8, 'head punya follow-through balik')
  assert.ok(Math.max(...headFrames.map(f => f.pose.headY)) > 16, 'head menunduk flinch')

  // 2. Hand (hit screen-left => leftArm snatches open then tucks inward, head turns & looks 'left')
  const handLeft = sampleTimeline('hand', -1, 0.2)
  const handFaces = uniqueFaceSequence(handLeft)
  assert.ok(handFaces.indexOf('gasp') === 0)
  assert.ok(handFaces.includes('wince'))
  assert.ok(handFaces.includes('left'), 'tangan kiri harus menengok ke kiri')
  assert.ok(handFaces.indexOf('left') > handFaces.indexOf('wince'))
  assert.ok(Math.max(...handLeft.map(f => f.pose.leftArm)) > 0.78, 'tangan kiri sentak buka')
  assert.ok(Math.min(...handLeft.map(f => f.pose.leftArm)) < -0.25, 'tangan kiri tarik ke badan')
  assert.ok(
    Math.max(...handLeft.map(f => f.pose.leftArm)) > Math.max(...handLeft.map(f => f.pose.rightArm)) + 0.3,
    'tangan yang kena bergerak jauh lebih kuat dari tangan satunya'
  )
  assert.ok(Math.min(...handLeft.map(f => f.pose.headX)) < -12, 'kepala menoleh ke sisi tangan kiri')

  const handRight = sampleTimeline('hand', 1, 0.2)
  assert.ok(uniqueFaceSequence(handRight).includes('right'), 'tangan kanan harus menengok ke kanan')

  // 3. Foot (hit screen-left => leftLift high, rightLift strictly 0, weight shifts right +chestX, looks 'down')
  const footLeft = sampleTimeline('foot', -1, 0.2)
  const footFaces = uniqueFaceSequence(footLeft)
  assert.ok(footFaces.indexOf('gasp') === 0)
  assert.ok(footFaces.includes('wince'))
  assert.ok(footFaces.includes('down'), 'kaki kena harus menatap ke bawah')
  assert.ok(Math.max(...footLeft.map(f => f.pose.leftLift)) > 70, 'kaki kiri terangkat jelas')
  assert.ok(footLeft.every(f => f.pose.rightLift === 0), 'kaki tumpu kanan tetap menapak')
  assert.ok(Math.max(...footLeft.map(f => f.pose.chestX)) > 30, 'beban tubuh pindah ke sisi tumpu')
  assert.ok(Math.max(...footLeft.map(f => f.pose.leftLeg)) > 0.4, 'kaki kiri membuka saat terangkat')
  assert.ok(Math.max(...footLeft.map(f => f.pose.rightArm)) > 0.55, 'tangan membuka untuk keseimbangan')

  // 4. Belly (deep downward crouch chestY > 42, BOTH arms fold inward < -0.35, grounded)
  const belly = sampleTimeline('belly', -1, 0.2)
  const bellyFaces = uniqueFaceSequence(belly)
  assert.ok(bellyFaces.indexOf('gasp') === 0)
  assert.ok(bellyFaces.includes('wince'))
  assert.ok(bellyFaces.includes('down'))
  assert.ok(Math.max(...belly.map(f => f.pose.chestY)) > 44, 'perut membungkuk dalam')
  assert.ok(Math.min(...belly.map(f => f.pose.leftArm)) < -0.35, 'tangan kiri memeluk perut')
  assert.ok(Math.min(...belly.map(f => f.pose.rightArm)) < -0.35, 'tangan kanan memeluk perut')

  // 5. Tail (tall upward arch chestY < -20, big tail whip both directions, looks 'right' at tail)
  for (const side of [-1, 1]) {
    const tail = sampleTimeline('tail', side, 0.2)
    const tailFaces = uniqueFaceSequence(tail)
    assert.ok(tailFaces.indexOf('gasp') === 0)
    assert.ok(tailFaces.includes('right'), 'ekor di sisi kanan layar harus ditengok ke kanan')
    assert.ok(Math.min(...tail.map(f => f.pose.chestY)) < -20, 'ekor memicu lengkung kaget ke atas')
    assert.ok(Math.min(...tail.map(f => f.pose.tail)) < -0.35, 'ekor menyentak melingkar ke atas')
    assert.ok(Math.max(...tail.map(f => f.pose.tail)) > 0.24, 'ekor memantul keluar')
    assert.ok(Math.max(...tail.map(f => f.pose.headX)) > 20, 'kepala menoleh ke kanan melihat ekor')
  }
})
