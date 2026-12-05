import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { buildScene } from './buildScene'
import { OBJECTS } from './layout'

const countType = (type) => OBJECTS.filter((o) => o.type === type).length

function byType(scene, type) {
  const found = []
  scene.traverse((o) => o.userData.type === type && found.push(o))
  return found
}

describe('buildScene', () => {
  it('membuat satu model untuk tiap bangunan di layout', () => {
    const { scene } = buildScene()
    for (const type of ['house', 'tower', 'gate', 'lantern', 'bridge']) {
      expect(byType(scene, type), type).toHaveLength(countType(type))
    }
  })

  it('pohon digambar dengan instancing sebanyak pohon di layout', () => {
    const { scene } = buildScene()
    const meshes = byType(scene, 'tree')
    expect(meshes.length).toBeGreaterThan(0)
    for (const mesh of meshes) {
      expect(mesh).toBeInstanceOf(THREE.InstancedMesh)
      expect(mesh.count).toBe(countType('tree'))
    }
  })

  it('suasana senja: kabut, cahaya, dan lentera menyala', () => {
    const { scene } = buildScene()
    expect(scene.fog).toBeTruthy()
    expect(byType(scene, 'sun')[0]).toBeInstanceOf(THREE.DirectionalLight)
    const glow = byType(scene, 'lantern')[0].getObjectByName('lantern-glow')
    expect(glow.material.emissiveIntensity).toBeGreaterThan(0)
  })

  it('dispose membersihkan semua geometri dan material', () => {
    const { scene, dispose } = buildScene()
    const spies = []
    scene.traverse((o) => {
      if (o.geometry) spies.push(vi.spyOn(o.geometry, 'dispose'))
      if (o.material) spies.push(vi.spyOn(o.material, 'dispose'))
    })
    expect(spies.length).toBeGreaterThan(10)
    dispose()
    for (const spy of spies) expect(spy).toHaveBeenCalled()
  })
})
