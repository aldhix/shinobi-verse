import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { createAvatarLayer } from './avatars'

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
