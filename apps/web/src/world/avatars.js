import * as THREE from 'three'
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import { createAvatarKit, poseAvatar } from './avatar'
import { createWalker, spawnTiles, updateWalker, walkerPosition } from './walker'

// Kelompok avatar shinobi di dunia: satu avatar + label nama per data, digerakkan walker.
const LABEL_CLASS =
  'pointer-events-none select-none whitespace-nowrap rounded-full bg-malam/80 px-2 py-0.5 ' +
  'text-xs font-medium text-kertas shadow ring-1 ring-kertas/15'
const LABEL_HEIGHT = 1.12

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
  const entries = new Map() // id → { villageId, model, label, walker }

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

  // Sinkronkan dengan daftar shinobi; avatar yang tetap ada tidak dipindah.
  function set(list) {
    const ids = new Set(list.map((s) => s.id))
    for (const id of [...entries.keys()]) if (!ids.has(id)) remove(id)

    const tiles = freeSpawns(list.length)
    let nextTile = 0
    list.forEach((s) => {
      const villageId = s.village?.id ?? null
      const old = entries.get(s.id)
      if (old && old.villageId !== villageId) remove(s.id) // ganti desa → warna jubah baru
      const entry = entries.get(s.id)
      if (entry) {
        entry.label.element.textContent = s.name
        return
      }
      const model = kit.create(villageId)
      const label = createLabel(s.name)
      model.add(label)
      const walker = old?.walker ?? createWalker(tiles[nextTile++], rand)
      const created = { villageId, model, label, walker }
      entries.set(s.id, created)
      group.add(model)
      place(created)
    })
  }

  function update(dt) {
    for (const entry of entries.values()) {
      updateWalker(entry.walker, dt, rand, occupiedFor(entry.walker))
      poseAvatar(entry.model, entry.walker.mode, entry.walker.phase)
      place(entry)
    }
  }

  function dispose() {
    for (const id of [...entries.keys()]) remove(id)
    scene.remove(group)
    kit.dispose()
  }

  return { group, set, update, dispose }
}
