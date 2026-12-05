import { describe, expect, it } from 'vitest'
import { findPath, reachableTiles } from './pathfind'
import { RIVER, isBlocked } from './layout'

const adjacent = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.z - b.z) === 1

function expectValidPath(path, from, to) {
  expect(path[0]).toEqual(from)
  expect(path.at(-1)).toEqual(to)
  path.forEach((t, i) => {
    expect(isBlocked(t.x, t.z)).toBe(false)
    if (i) expect(adjacent(path[i - 1], t)).toBe(true)
  })
}

describe('findPath', () => {
  it('jalur terpendek di tempat terbuka', () => {
    const path = findPath({ x: 10, z: 11 }, { x: 13, z: 11 }, isBlocked)
    expect(path).toHaveLength(4)
    expectValidPath(path, { x: 10, z: 11 }, { x: 13, z: 11 })
  })

  it('memutari menara (tapak 10–13 × 2–5)', () => {
    const from = { x: 9, z: 3 }
    const to = { x: 14, z: 3 }
    const path = findPath(from, to, isBlocked)
    expectValidPath(path, from, to)
    expect(path.length).toBeGreaterThan(6) // garis lurus menembus menara hanya 6 petak
  })

  it('menyeberang sungai hanya lewat jembatan', () => {
    const from = { x: 5, z: 16 }
    const to = { x: 5, z: 19 }
    const path = findPath(from, to, isBlocked)
    expectValidPath(path, from, to)
    const crossing = path.filter((t) => t.z >= RIVER.z && t.z < RIVER.z + RIVER.depth)
    expect(crossing.length).toBeGreaterThan(0)
    for (const t of crossing) expect(t.x === 11 || t.x === 12).toBe(true)
  })

  it('tujuan terhalang atau tak terjangkau → null', () => {
    expect(findPath({ x: 12, z: 11 }, { x: 11, z: 3 }, isBlocked)).toBeNull()
    const boxed = (x, z) => isBlocked(x, z) || x === 14 // dinding penuh di x=14 memotong peta
    expect(findPath({ x: 12, z: 11 }, { x: 16, z: 11 }, boxed)).toBeNull()
  })

  it('dari = tujuan → jalur 1 petak', () => {
    expect(findPath({ x: 12, z: 11 }, { x: 12, z: 11 }, isBlocked)).toEqual([{ x: 12, z: 11 }])
  })
})

describe('reachableTiles', () => {
  it('hanya petak kosong yang terjangkau dalam jarak langkah maksimal, tanpa petak awal', () => {
    const from = { x: 12, z: 11 }
    const tiles = reachableTiles(from, 3, isBlocked)
    expect(tiles.length).toBeGreaterThan(0)
    expect(tiles).not.toContainEqual(from)
    for (const t of tiles) {
      expect(isBlocked(t.x, t.z)).toBe(false)
      expect(findPath(from, t, isBlocked).length - 1).toBeLessThanOrEqual(3)
    }
  })

  it('terkurung → daftar kosong', () => {
    expect(reachableTiles({ x: 11, z: 3 }, 10, isBlocked)).toEqual([])
  })
})
