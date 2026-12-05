import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { FADE_TIME, createAvatarLayer } from './avatars'
import { GRID } from './layout'

const shinobi = (id, name, villageId = 1) => ({ id, name, village: { id: villageId, name: 'Desa' } })
const labels = (layer) => layer.group.children.map((a) => a.getObjectByName('label').element.textContent)

describe('createAvatarLayer', () => {
  it('satu avatar + label nama per shinobi', () => {
    const scene = new THREE.Scene()
    const layer = createAvatarLayer(scene)
    layer.set([shinobi(1, 'Raiden'), shinobi(2, 'Sakura Kaze'), shinobi(3, 'Tobi', null)])
    expect(scene.children).toContain(layer.group)
    expect(layer.group.children).toHaveLength(3)
    expect(labels(layer)).toEqual(['Raiden', 'Sakura Kaze', 'Tobi'])
  })

  it('daftar kosong → tanpa avatar, tanpa error', () => {
    const layer = createAvatarLayer(new THREE.Scene())
    layer.set([])
    layer.update(0.1)
    expect(layer.group.children).toHaveLength(0)
  })

  it('ganti daftar: yang hilang dihapus, nama berubah diperbarui, avatar lama tetap di tempatnya', () => {
    const layer = createAvatarLayer(new THREE.Scene())
    layer.set([shinobi(1, 'Raiden'), shinobi(2, 'Tobi')])
    const raiden = layer.group.children[0]
    const tobiLabel = layer.group.children[1].getObjectByName('label').element
    document.body.append(tobiLabel)

    layer.set([shinobi(1, 'Raiden Baru')])
    const tobi = layer.group.children[1]
    expect(tobi.getObjectByName('label').visible).toBe(false) // nama langsung disembunyikan
    layer.update(FADE_TIME / 2)
    expect(tobi.scale.x).toBeLessThan(1) // sedang mengecil

    layer.update(FADE_TIME)
    expect(layer.group.children).toEqual([raiden])
    expect(labels(layer)).toEqual(['Raiden Baru'])
    expect(tobiLabel.isConnected).toBe(false) // label avatar yang dihapus ikut hilang dari layar
  })

  it('data pertama tampil langsung; avatar baru sesudahnya muncul dengan kepulan asap', () => {
    const scene = new THREE.Scene()
    const layer = createAvatarLayer(scene)
    const puffs = scene.getObjectByName('puffs')
    layer.set([shinobi(1, 'Raiden')])
    expect(layer.group.children[0].scale.x).toBe(1)
    expect(puffs.children).toHaveLength(0)

    layer.set([shinobi(1, 'Raiden'), shinobi(2, 'Tobi')])
    const tobi = layer.group.children[1]
    expect(tobi.scale.x).toBeLessThan(0.01)
    expect(puffs.children).toHaveLength(1)
    layer.update(FADE_TIME / 2)
    expect(tobi.scale.x).toBeGreaterThan(0.5)
    layer.update(FADE_TIME)
    expect(tobi.scale.x).toBe(1)
    expect(puffs.children).toHaveLength(0) // asap sudah selesai dan dilepas
  })

  it('avatar yang sedang menghilang tidak berjalan', () => {
    const layer = createAvatarLayer(new THREE.Scene(), () => 0.5)
    layer.set([shinobi(1, 'Raiden')])
    const avatar = layer.group.children[0]
    layer.set([])
    const start = avatar.position.clone()
    layer.update(FADE_TIME * 0.9)
    expect(avatar.position.distanceTo(start)).toBe(0)
  })

  it('update menggerakkan avatar dari waktu ke waktu', () => {
    const layer = createAvatarLayer(new THREE.Scene(), () => 0.5)
    layer.set([shinobi(1, 'Raiden')])
    const avatar = layer.group.children[0]
    const start = avatar.position.clone()
    for (let i = 0; i < 200; i++) layer.update(0.05)
    expect(avatar.position.distanceTo(start)).toBeGreaterThan(0.5)
  })

  it('banyak avatar bergerak lama: tidak pernah dua avatar di petak yang sama', () => {
    let s = 42
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647)
    const layer = createAvatarLayer(new THREE.Scene(), rand)
    layer.set(Array.from({ length: 25 }, (_, i) => shinobi(i + 1, `S${i}`)))
    const tileOf = (p) => `${Math.round(p.x + GRID / 2 - 0.5)},${Math.round(p.z + GRID / 2 - 0.5)}`
    for (let i = 0; i < 2000; i++) {
      layer.update(0.05)
      const tiles = layer.group.children.map((a) => tileOf(a.position))
      expect(new Set(tiles).size).toBe(tiles.length)
    }
  })

  it('avatar baru tidak muncul di petak yang sedang dipakai avatar lama', () => {
    const layer = createAvatarLayer(new THREE.Scene(), () => 0.3)
    layer.set([shinobi(1, 'A')])
    for (let i = 0; i < 400; i++) layer.update(0.05) // A sudah berpindah dari petak awalnya
    layer.set([shinobi(1, 'A'), shinobi(2, 'B'), shinobi(3, 'C')])
    const tiles = layer.group.children.map((a) => `${a.position.x},${a.position.z}`)
    expect(new Set(tiles).size).toBe(3)
  })

  it('tiap avatar membawa id shinobi + area klik tak terlihat', () => {
    const layer = createAvatarLayer(new THREE.Scene())
    layer.set([shinobi(4, 'Raiden')])
    const avatar = layer.group.children[0]
    expect(avatar.userData.shinobiId).toBe(4)
    expect(avatar.getObjectByName('hit').material.visible).toBe(false)
  })

  it('select: avatar berhenti + cincin sorot; select(null) → jalan lagi', () => {
    const scene = new THREE.Scene()
    const layer = createAvatarLayer(scene, () => 0.5)
    layer.set([shinobi(1, 'Raiden')])
    const avatar = layer.group.children[0]
    const ring = scene.getObjectByName('selection')
    expect(ring.visible).toBe(false)

    layer.select(1)
    const start = avatar.position.clone()
    for (let i = 0; i < 200; i++) layer.update(0.05)
    expect(avatar.position.distanceTo(start)).toBe(0)
    expect(ring.visible).toBe(true)
    expect(ring.position.x).toBe(avatar.position.x)
    expect(ring.position.z).toBe(avatar.position.z)

    layer.select(null)
    for (let i = 0; i < 200; i++) layer.update(0.05)
    expect(ring.visible).toBe(false)
    expect(avatar.position.distanceTo(start)).toBeGreaterThan(0.5)
  })

  it('avatar terpilih dihapus → cincin sorot ikut hilang', () => {
    const scene = new THREE.Scene()
    const layer = createAvatarLayer(scene)
    layer.set([shinobi(1, 'Raiden')])
    layer.select(1)
    layer.set([])
    layer.update(FADE_TIME * 2)
    expect(scene.getObjectByName('selection').visible).toBe(false)
  })

  it('dispose membersihkan avatar dari scene', () => {
    const scene = new THREE.Scene()
    const layer = createAvatarLayer(scene)
    layer.set([shinobi(1, 'Raiden')])
    const robe = layer.group.getObjectByName('robe').material
    const spy = vi.spyOn(robe, 'dispose')
    layer.dispose()
    expect(scene.children).not.toContain(layer.group)
    expect(spy).toHaveBeenCalled()
  })
})
