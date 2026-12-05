import { describe, expect, it } from 'vitest'
import { GRID, OBJECTS, RIVER, footprint, isBlocked, tileCenter } from './layout'

const key = (x, z) => `${x},${z}`

function reachableFrom(start) {
  const seen = new Set([key(start.x, start.z)])
  const queue = [start]
  while (queue.length) {
    const { x, z } = queue.shift()
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: x + dx, z: z + dz }
      if (!isBlocked(n.x, n.z) && !seen.has(key(n.x, n.z))) {
        seen.add(key(n.x, n.z))
        queue.push(n)
      }
    }
  }
  return seen
}

describe('layout desa', () => {
  it('memuat bangunan inti desa', () => {
    const types = new Set(OBJECTS.map((o) => o.type))
    for (const t of ['tower', 'gate', 'house', 'tree', 'lantern', 'bridge']) expect(types).toContain(t)
  })

  it('semua objek di dalam grid dan tidak saling tumpang', () => {
    const used = new Map()
    for (const obj of OBJECTS) {
      for (let x = obj.x; x < obj.x + obj.w; x++) {
        for (let z = obj.z; z < obj.z + obj.d; z++) {
          expect(x >= 0 && x < GRID && z >= 0 && z < GRID, `${obj.type} di ${x},${z}`).toBe(true)
          expect(used.get(key(x, z)), `${obj.type} menimpa ${used.get(key(x, z))} di ${x},${z}`).toBeUndefined()
          used.set(key(x, z), obj.type)
        }
      }
    }
  })

  it('sungai hanya bisa dilewati di jembatan', () => {
    const bridge = OBJECTS.find((o) => o.type === 'bridge')
    for (let x = 0; x < GRID; x++) {
      const onBridge = x >= bridge.x && x < bridge.x + bridge.w
      expect(isBlocked(x, RIVER.z), `x=${x}`).toBe(!onBridge)
    }
  })

  it('bangunan dan tiang gerbang menghalangi, celah gerbang tidak', () => {
    const tower = OBJECTS.find((o) => o.type === 'tower')
    expect(isBlocked(tower.x + 1, tower.z + 1)).toBe(true)
    const gate = OBJECTS.find((o) => o.type === 'gate')
    expect(isBlocked(gate.x, gate.z)).toBe(true)
    expect(isBlocked(gate.x + gate.w - 1, gate.z)).toBe(true)
    expect(isBlocked(gate.x + 1, gate.z)).toBe(false)
    expect(footprint(gate)).toHaveLength(2)
  })

  it('di luar grid dianggap terhalang', () => {
    expect(isBlocked(-1, 5)).toBe(true)
    expect(isBlocked(5, GRID)).toBe(true)
  })

  it('semua petak kosong saling terhubung (avatar bisa ke mana saja)', () => {
    let free = 0
    let start
    for (let x = 0; x < GRID; x++) {
      for (let z = 0; z < GRID; z++) {
        if (!isBlocked(x, z)) { free++; start ??= { x, z } }
      }
    }
    expect(reachableFrom(start).size).toBe(free)
  })

  it('tileCenter memusatkan peta di titik 0', () => {
    expect(tileCenter(0, 0)).toEqual({ x: -GRID / 2 + 0.5, z: -GRID / 2 + 0.5 })
    expect(tileCenter(GRID - 1, GRID - 1)).toEqual({ x: GRID / 2 - 0.5, z: GRID / 2 - 0.5 })
  })
})
