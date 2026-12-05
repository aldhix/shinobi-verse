import { describe, expect, it } from 'vitest'
import { createWalker, spawnTiles, updateWalker, walkerPosition } from './walker'
import { PLAZA, isBlocked, tileCenter } from './layout'

// Angka acak deterministik agar test stabil.
function seeded(seed = 1) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

describe('spawnTiles', () => {
  it('memberi petak kosong yang berbeda untuk tiap avatar, dekat alun-alun', () => {
    const tiles = spawnTiles(30)
    expect(tiles).toHaveLength(30)
    expect(new Set(tiles.map((t) => `${t.x},${t.z}`)).size).toBe(30)
    for (const t of tiles) expect(isBlocked(t.x, t.z)).toBe(false)
    const first = tiles[0]
    expect(first.x >= PLAZA.x && first.x < PLAZA.x + PLAZA.w).toBe(true)
    expect(first.z >= PLAZA.z && first.z < PLAZA.z + PLAZA.d).toBe(true)
  })

  it('0 avatar → daftar kosong', () => {
    expect(spawnTiles(0)).toEqual([])
  })
})

describe('walker', () => {
  it('mulai diam di petak awal', () => {
    const w = createWalker({ x: 12, z: 12 }, seeded())
    expect(w.mode).toBe('idle')
    expect(walkerPosition(w)).toEqual(tileCenter(12, 12))
  })

  it('bergantian diam dan berjalan, tidak pernah masuk petak terhalang', () => {
    const rand = seeded(7)
    const w = createWalker({ x: 12, z: 12 }, rand)
    const modes = new Set()
    for (let i = 0; i < 3000; i++) {
      updateWalker(w, 0.05, rand)
      modes.add(w.mode)
      expect(isBlocked(w.tile.x, w.tile.z)).toBe(false)
      if (w.target) {
        expect(isBlocked(w.target.x, w.target.z)).toBe(false)
        expect(Math.abs(w.target.x - w.tile.x) + Math.abs(w.target.z - w.tile.z)).toBe(1)
      }
    }
    expect(modes).toEqual(new Set(['idle', 'walk']))
  })

  it('posisi bergerak halus di antara dua petak dan menghadap arah jalan', () => {
    const rand = seeded(3)
    const w = createWalker({ x: 12, z: 12 }, rand)
    while (w.mode !== 'walk') updateWalker(w, 0.05, rand)
    const { tile, target } = w
    const from = tileCenter(tile.x, tile.z)
    const to = tileCenter(target.x, target.z)
    w.progress = 0.5
    const mid = walkerPosition(w)
    expect(mid.x).toBeCloseTo((from.x + to.x) / 2)
    expect(mid.z).toBeCloseTo((from.z + to.z) / 2)
    expect(w.heading).toBeCloseTo(Math.atan2(to.x - from.x, to.z - from.z))
  })

  it('terkurung tanpa tetangga kosong → tetap diam', () => {
    // Petak di tengah tapak menara: keempat tetangganya terhalang.
    const rand = seeded(5)
    const w = createWalker({ x: 11, z: 3 }, rand) // di dalam tapak menara
    for (let i = 0; i < 500; i++) updateWalker(w, 0.05, rand)
    expect(w.tile).toEqual({ x: 11, z: 3 })
    expect(w.mode).toBe('idle')
  })
})
