import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { createAvatarLayer } from './avatars'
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
    expect(layer.group.children).toEqual([raiden])
    expect(labels(layer)).toEqual(['Raiden Baru'])
    expect(tobiLabel.isConnected).toBe(false) // label avatar yang dihapus ikut hilang dari layar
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
