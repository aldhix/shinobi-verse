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

  it('berjalan ke tujuan yang lebih jauh dari 3 petak lewat jalur, lalu diam di tujuan', () => {
    const rand = seeded(11)
    const w = createWalker({ x: 12, z: 11 }, rand)
    let farthest = 0
    let arrived = 0
    for (let i = 0; i < 4000; i++) {
      const dest = w.dest
      updateWalker(w, 0.05, rand)
      farthest = Math.max(farthest, Math.abs(w.tile.x - 12) + Math.abs(w.tile.z - 11))
      if (dest && !w.dest && w.mode === 'idle') {
        expect(w.tile).toEqual(dest)
        arrived++
      }
    }
    expect(farthest).toBeGreaterThan(3)
    expect(arrived).toBeGreaterThan(2)
  })

  it('tujuan maksimal 10 langkah dari posisi saat memilih', () => {
    const rand = seeded(13)
    const w = createWalker({ x: 12, z: 11 }, rand)
    for (let i = 0; i < 2000; i++) {
      const before = { ...w.tile }
      const hadDest = !!w.dest
      updateWalker(w, 0.05, rand)
      if (!hadDest && w.dest) expect(w.path.length).toBeLessThanOrEqual(10)
      if (!hadDest && w.dest) expect(w.tile).toEqual(before)
    }
  })

  it('tidak pernah melangkah ke petak yang ditempati avatar lain', () => {
    const rand = seeded(17)
    const taken = new Set(['13,11', '12,12', '11,11']) // hanya utara (12,10) terbuka
    const isOccupied = (x, z) => taken.has(`${x},${z}`)
    const w = createWalker({ x: 12, z: 11 }, rand)
    for (let i = 0; i < 3000; i++) {
      updateWalker(w, 0.05, rand, isOccupied)
      expect(isOccupied(w.tile.x, w.tile.z)).toBe(false)
      if (w.target) expect(isOccupied(w.target.x, w.target.z)).toBe(false)
    }
  })

  it('langkah berikutnya tiba-tiba terisi → menunggu sebentar, lalu cari jalan lain atau diam', () => {
    const rand = seeded(19)
    const w = createWalker({ x: 12, z: 11 }, rand)
    while (!(w.mode === 'walk' && w.path.length > 0)) updateWalker(w, 0.05, rand)
    const next = w.path[0]
    const taken = new Set([`${next.x},${next.z}`])
    const isOccupied = (x, z) => taken.has(`${x},${z}`)
    while (w.mode === 'walk' && w.target) updateWalker(w, 0.05, rand, isOccupied) // selesaikan langkah ini
    expect(w.mode).toBe('idle')
    expect(w.timer).toBeLessThanOrEqual(1.5)
    const stuckAt = { ...w.tile }
    for (let i = 0; i < 25; i++) updateWalker(w, 0.05, rand, isOccupied) // 1,25 dtk: lewat masa tunggu, belum sampai petak baru
    // setelah menunggu: memutar lewat jalur lain, atau menyerah dan diam biasa
    if (w.mode === 'walk') expect(w.target).not.toEqual(next)
    else expect(w.dest).toBeNull()
    expect(w.tile).toEqual(stuckAt)
  })
})
