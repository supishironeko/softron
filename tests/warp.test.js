import assert from 'node:assert/strict'
import test from 'node:test'
import { existsSync } from 'node:fs'
import { alongTail, createSpring, createTouch, depth, limp } from '../src/warp.js'
import { createSoftness } from '../src/softness.js'
import { createIdle, idleActs } from '../src/idle.js'
import { createMotion } from '../src/motion.js'
import { furs, furSheet, furSheets } from '../src/skins.js'

const awake = { sleeping: false, fun: 80, hunger: 80, hygiene: 80, energy: 80 }
const still = { shift: 0, chestX: 0, chestY: 0, chestTilt: 0, headX: 0, headY: 0, headTilt: 0, height: 0, tail: 0 }

test('hidung maju, telinga mundur saat kepala menoleh', () => {
  assert.ok(depth(580, 441) > depth(420, 400))
  assert.ok(depth(420, 400) > depth(300, 420))
  assert.ok(depth(150, 440) < 0 && depth(1010, 440) < 0)
  // Both sides of the face must turn by the same amount.
  for (const dx of [80, 190, 330, 430]) {
    assert.ok(Math.abs(depth(578 - dx, 400) - depth(578 + dx, 400)) < .06, String(dx))
  }
})

test('hanya telinga dan jambul yang lentur, wajah tetap', () => {
  assert.ok(limp(130, 440).left > .7 && limp(130, 440).right === 0)
  assert.ok(limp(1030, 440).right > .7 && limp(1030, 440).left === 0)
  assert.ok(limp(590, 20).hair > .7)
  const face = limp(577, 430)
  assert.ok(face.left + face.right + face.hair < .001)
})

test('ujung ekor paling jauh dari pangkalnya', () => {
  const path = [[820, 985], [985, 985], [1110, 900], [1130, 760], [1000, 660], [890, 700]].map(([x, y]) => alongTail(x, y))
  for (let i = 1; i < path.length; i++) assert.ok(path[i] > path[i - 1], path.join())
})

test('pegas stabil pada frame lambat dan kembali diam', () => {
  for (const dt of [1 / 120, 1 / 30, 1 / 8]) {
    const spring = createSpring({ hertz: 3.2, damping: .2, limit: 36 })
    spring.step(dt, 400, -300)
    assert.ok(Math.hypot(spring.x, spring.y) <= 36.001)
    for (let t = 0; t < 6; t += dt) spring.step(dt)
    assert.ok(spring.energy < .1, `${dt} ${spring.energy}`)
  }
})

test('kulit ikut jari lalu lepas, tidak pernah melar tanpa batas', () => {
  const touch = createTouch(), out = { x: 0, y: 0 }
  touch.bend(400, 400, out)
  assert.deepEqual(out, { x: 0, y: 0 })
  touch.grab(400, 400)
  for (let i = 1; i <= 60; i++) { touch.drag(400 + i * 10, 400); touch.step(1 / 60) }
  out.x = out.y = 0
  touch.bend(1000, 400, out)
  assert.ok(out.x > 20 && out.x <= 46, String(out.x))
  touch.release()
  for (let i = 0; i < 240; i++) touch.step(1 / 60)
  assert.equal(touch.active, false)
})

test('telinga tertinggal berlawanan arah gerak kepala', () => {
  const soft = createSoftness()
  soft.step(still, 0)
  soft.step({ ...still, headX: 22 }, 1 / 60)
  assert.ok(soft.ears[0].x < 0 && soft.ears[1].x < 0 && soft.hair.x < 0)
  soft.reset()
  soft.step(still, 0)
  soft.step({ ...still, headTilt: .05 }, 1 / 60)
  assert.ok(soft.ears[0].y * soft.ears[1].y < 0, 'miring mengangkat satu telinga dan menurunkan yang lain')
  soft.reset()
  assert.equal(soft.ears[0].energy, 0)
})

test('tingkah kecil muncul hanya saat tenang dan selalu bisa dipotong', () => {
  let seed = 0
  const idle = createIdle({ random: () => (seed = (seed + .37) % 1) })
  assert.equal(idle.sample(0, true, false, ''), null)
  assert.equal(idle.sample(8900, true, false, ''), null)
  const seen = new Set()
  for (let now = 8900; now < 240000; now += 50) {
    const act = idle.sample(now, true, false, '')
    if (act) seen.add(act.name)
  }
  assert.ok(seen.size >= 4, [...seen].join())
  assert.equal(idle.sample(240050, false, false, ''), null)
  assert.equal(idle.sample(240100, true, false, ''), null)
})

test('awal dan akhir tiap tingkah menyambung ke pose diam', () => {
  for (const [name, act] of Object.entries(idleActs)) {
    for (const p of [0, 1]) {
      const pose = act.sample(p, p * act.duration, 1)
      for (const [key, value] of Object.entries(pose)) {
        if (typeof value === 'number') assert.ok(Math.abs(value) < .02, `${name} ${p} ${key} ${value}`)
      }
    }
  }
})

test('reaksi mainan bergerak lalu kembali diam', () => {
  for (const kind of ['header', 'kick', 'catch', 'cheer', 'drum', 'startle']) {
    const motion = createMotion({ since: 0, random: () => .5 })
    motion.sample(16, awake, false)
    if (kind === 'drum') motion.stance('bongo')
    motion.animate(kind, { side: 1, power: .8 }, 20)
    let moved = 0
    for (let now = 36; now < 420; now += 16) {
      const pose = motion.sample(now, awake, false)
      assert.equal(pose.action, kind)
      moved = Math.max(moved, pose.height, pose.rightLift, Math.abs(pose.rightArm + .235) * 60, pose.fold * 60)
      assert.ok(Math.abs(pose.yaw) <= 1.15 && Math.abs(pose.pitch) <= 1.1)
    }
    assert.ok(moved > 20, `${kind} ${moved}`)
    assert.equal(motion.sample(2600, awake, false).action, '')
  }
})

test('setiap bulu punya lembar gambar lengkap', () => {
  assert.deepEqual(furs, ['brown', 'black', 'gold', 'snow'])
  for (const fur of furs) for (const sheet of furSheets) {
    assert.ok(existsSync(new URL('../public/' + furSheet(sheet, fur), import.meta.url)), `${fur} ${sheet}`)
  }
  assert.equal(furSheet('faces', '../../jahat'), './faces.webp')
})
