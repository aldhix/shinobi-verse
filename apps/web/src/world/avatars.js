import * as THREE from 'three'
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { createAvatarKit, poseAvatar } from './avatar'
import { createPuffLayer } from './puff'
import { createSelectionRing } from './selection'
import { createWalker, spawnTiles, updateWalker, walkerPosition } from './walker'

// Kelompok avatar shinobi di dunia: satu avatar + label nama per data, digerakkan walker.
const LABEL_CLASS =
  'pointer-events-none select-none whitespace-nowrap rounded-full bg-malam/80 px-2 py-0.5 ' +
  'text-xs font-medium text-kertas shadow ring-1 ring-kertas/15'
const LABEL_HEIGHT = 1.12
export const FADE_TIME = 0.5 // lama efek muncul/hilang (detik)

// Muncul: membesar dengan sedikit memantul; hilang: mengecil makin cepat.
const appearScale = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2
const leaveScale = (t) => 1 - t * t

function createLabel(name) {
  const el = document.createElement('div')
  el.className = LABEL_CLASS
  el.textContent = name
  const label = new CSS2DObject(el)
  label.name = 'label'
  label.position.y = LABEL_HEIGHT
  return label
}

export function createAvatarLayer(scene, rand = Math.random) {
  const kit = createAvatarKit()
  const group = new THREE.Group()
  group.name = 'avatars'
  scene.add(group)
  const puffs = createPuffLayer(scene, rand)
  const ring = createSelectionRing(scene)
  let selected = null // id shinobi yang kartunya terbuka: berhenti jalan + disorot
  let clock = 0
  const entries = new Map() // id → { villageId, model, label, walker, appear, leave }
  let first = true // data pertama: avatar langsung tampil tanpa efek

  // Petak yang dipakai avatar lain: petak sekarang + petak tujuan langkahnya.
  const holds = (w, x, z) => (w.tile.x === x && w.tile.z === z) || (w.target?.x === x && w.target?.z === z)
  const occupiedFor = (self) => (x, z) => {
    for (const { walker } of entries.values()) if (walker !== self && holds(walker, x, z)) return true
    return false
  }

  // Petak awal untuk avatar baru: urutan spawnTiles, lewati yang sedang dipakai.
  function freeSpawns(count) {
    const busy = occupiedFor(null)
    return spawnTiles(count + entries.size).filter((t) => !busy(t.x, t.z))
  }

  function place(entry) {
    const { x, z } = walkerPosition(entry.walker)
    entry.model.position.set(x, 0, z)
    entry.model.rotation.y = entry.walker.heading
  }

  function remove(id) {
    const { model, label } = entries.get(id)
    group.remove(model)
    label.element.remove() // label ada di dalam model, jadi tidak ikut dilepas otomatis
    entries.delete(id)
  }

  function puffAt(entry) {
    puffs.spawn(entry.model.position.x, entry.model.position.z)
  }

  // Mulai efek menghilang; avatar dilepas di update() setelah FADE_TIME.
  function leave(id) {
    const entry = entries.get(id)
    if (entry.leave != null) return
    entry.leave = 0
    entry.appear = null
    entry.label.visible = false
    puffAt(entry)
  }

  function animate(entry, dt) {
    if (entry.leave != null) {
      entry.leave += dt
      entry.model.scale.setScalar(Math.max(leaveScale(Math.min(entry.leave / FADE_TIME, 1)), 0.001))
      return entry.leave < FADE_TIME
    }
    if (entry.appear != null) {
      entry.appear += dt
      const t = Math.min(entry.appear / FADE_TIME, 1)
      entry.model.scale.setScalar(Math.max(appearScale(t), 0.001))
      if (t === 1) entry.appear = null
    }
    return true
  }

  // Sinkronkan dengan daftar shinobi; avatar yang tetap ada tidak dipindah.
  function set(list) {
    const effects = !first
    first = false
    const ids = new Set(list.map((s) => s.id))
    for (const id of [...entries.keys()]) if (!ids.has(id)) leave(id)

    const tiles = freeSpawns(list.length)
    let nextTile = 0
    list.forEach((s) => {
      const villageId = s.village?.id ?? null
      const old = entries.get(s.id)
      // ganti desa → warna jubah baru; sedang menghilang tapi muncul lagi → buat ulang
      if (old && (old.villageId !== villageId || old.leave != null)) remove(s.id)
      const entry = entries.get(s.id)
      if (entry) {
        entry.label.element.textContent = s.name
        return
      }
      const model = kit.create(villageId)
      model.userData.shinobiId = s.id
      const label = createLabel(s.name)
      model.add(label)
      const walker = old?.walker ?? createWalker(tiles[nextTile++], rand)
      const created = { villageId, model, label, walker, appear: effects ? 0 : null, leave: null }
      entries.set(s.id, created)
      group.add(model)
      place(created)
      if (effects) {
        model.scale.setScalar(0.001)
        puffAt(created)
      }
    })
  }

  function select(id) {
    selected = id
  }

  function update(dt) {
    clock += dt
    puffs.update(dt)
    for (const [id, entry] of [...entries]) {
      if (!animate(entry, dt)) {
        remove(id)
        continue
      }
      if (entry.leave != null) continue // yang sedang menghilang berhenti di tempat
      if (id === selected) {
        poseAvatar(entry.model, 'idle', entry.walker.phase) // diam menunggu selama kartunya terbuka
        continue
      }
      updateWalker(entry.walker, dt, rand, occupiedFor(entry.walker))
      poseAvatar(entry.model, entry.walker.mode, entry.walker.phase)
      place(entry)
    }
    const target = entries.get(selected)
    ring.follow(target && target.leave == null ? target.model.position : null, clock)
  }

  function dispose() {
    for (const id of [...entries.keys()]) remove(id)
    scene.remove(group)
    puffs.dispose()
    ring.dispose()
    kit.dispose()
  }

  return { group, set, select, update, dispose }
}
