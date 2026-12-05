import { GRID, PLAZA, isBlocked, tileCenter } from './layout'
import { findPath, reachableTiles } from './pathfind'

// Logika langkah avatar (tanpa three.js): diam sebentar, pilih tujuan terjangkau ≤ MAX_DIST langkah,
// lalu ikuti jalur yang memutari penghalang. `isOccupied(x, z)` = petak dipakai avatar lain.

const SPEED = 1.1 // petak per detik
const IDLE_MIN = 2
const IDLE_MAX = 5
const MAX_DIST = 10
const WAIT = 1 // detik menunggu bila langkah berikutnya terisi avatar lain
const NOBODY = () => false

const CENTER = { x: PLAZA.x + PLAZA.w / 2 - 0.5, z: PLAZA.z + PLAZA.d / 2 - 0.5 }
const dist2 = (t) => (t.x - CENTER.x) ** 2 + (t.z - CENTER.z) ** 2

// Petak kosong urut dari tengah alun-alun; tiap avatar mendapat petak sendiri.
const FREE_TILES = (() => {
  const tiles = []
  for (let x = 0; x < GRID; x++) for (let z = 0; z < GRID; z++) if (!isBlocked(x, z)) tiles.push({ x, z })
  return tiles.sort((a, b) => dist2(a) - dist2(b) || a.x - b.x || a.z - b.z)
})()

export function spawnTiles(count) {
  // Lebih banyak avatar daripada petak kosong: petak dipakai ulang dari awal.
  return Array.from({ length: count }, (_, i) => ({ ...FREE_TILES[i % FREE_TILES.length] }))
}

const idleTime = (rand) => IDLE_MIN + rand() * (IDLE_MAX - IDLE_MIN)
const pick = (list, rand) => list[Math.floor(rand() * list.length) % list.length]

export function createWalker(tile, rand = Math.random) {
  return {
    tile: { ...tile },
    target: null,
    dest: null, // tujuan akhir; null = tanpa tujuan
    path: [], // petak sisa sesudah target
    progress: 0,
    mode: 'idle',
    timer: idleTime(rand),
    heading: rand() * Math.PI * 2,
    phase: 0, // fase ayunan langkah/napas untuk animasi
  }
}

function rest(w, rand) {
  w.mode = 'idle'
  w.timer = idleTime(rand)
  w.dest = null
  w.path = []
}

// Jalur ke `dest` yang menghindari penghalang dan avatar lain; tanpa petak awal.
function plan(w, dest, isOccupied) {
  const path = findPath(w.tile, dest, (x, z) => isBlocked(x, z) || isOccupied(x, z))
  return path && path.length > 1 ? path.slice(1) : null
}

function chooseDest(w, rand, isOccupied) {
  const options = reachableTiles(w.tile, MAX_DIST, (x, z) => isBlocked(x, z) || isOccupied(x, z))
  if (!options.length) return rest(w, rand)
  w.dest = pick(options, rand)
  w.path = plan(w, w.dest, isOccupied) ?? []
  startStep(w, rand, isOccupied)
}

function startStep(w, rand, isOccupied) {
  const next = w.path[0]
  if (!next) return rest(w, rand)
  if (isOccupied(next.x, next.z)) {
    w.mode = 'idle' // tampil diam selama menunggu, tujuan tetap disimpan
    w.timer = WAIT
    return
  }
  w.path.shift()
  w.target = next
  w.progress = 0
  w.mode = 'walk'
  w.heading = Math.atan2(next.x - w.tile.x, next.z - w.tile.z)
}

export function updateWalker(w, dt, rand = Math.random, isOccupied = NOBODY) {
  w.phase += dt
  if (w.mode === 'idle') {
    w.timer -= dt
    if (w.timer > 0) return w
    if (!w.dest) {
      chooseDest(w, rand, isOccupied)
      return w
    }
    // selesai menunggu: cari jalan lain ke tujuan yang sama, atau menyerah
    const path = plan(w, w.dest, isOccupied)
    if (!path) rest(w, rand)
    else {
      w.path = path
      startStep(w, rand, isOccupied)
    }
    return w
  }
  w.progress += dt * SPEED
  if (w.progress >= 1) {
    w.tile = w.target
    w.target = null
    w.progress = 0
    startStep(w, rand, isOccupied)
  }
  return w
}

// Posisi dunia saat ini (interpolasi antar pusat petak).
export function walkerPosition(w) {
  const from = tileCenter(w.tile.x, w.tile.z)
  if (!w.target) return from
  const to = tileCenter(w.target.x, w.target.z)
  return { x: from.x + (to.x - from.x) * w.progress, z: from.z + (to.z - from.z) * w.progress }
}
