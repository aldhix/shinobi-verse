import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { PUFF_TIME, createPuffLayer } from './puff'

describe('createPuffLayer', () => {
  it('kepulan muncul di titik, mengembang + memudar, lalu dilepas', () => {
    const scene = new THREE.Scene()
    const puffs = createPuffLayer(scene, () => 0.5)
    puffs.spawn(2, -3)
    expect(puffs.group.children).toHaveLength(1)
    const root = puffs.group.children[0]
    expect(root.position.x).toBe(2)
    expect(root.position.z).toBe(-3)
    const material = root.children[0].material
    const startOpacity = material.opacity

    puffs.update(PUFF_TIME / 2)
    expect(material.opacity).toBeLessThan(startOpacity)
    expect(root.children[0].position.length()).toBeGreaterThan(0)

    puffs.update(PUFF_TIME)
    expect(puffs.group.children).toHaveLength(0)
  })

  it('dispose melepas grup dari scene', () => {
    const scene = new THREE.Scene()
    const puffs = createPuffLayer(scene)
    puffs.spawn(0, 0)
    puffs.dispose()
    expect(scene.children).not.toContain(puffs.group)
  })
})
