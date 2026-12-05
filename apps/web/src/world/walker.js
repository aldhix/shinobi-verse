import { GRID, PLAZA, isBlocked, tileCenter } from './layout'

// Logika langkah avatar (tanpa three.js): diam sebentar, lalu berjalan 1–3 petak ke tetangga kosong.
// F07 menambah pencarian jalan memutari penghalang di atas logika ini.

const SPEED = 1.1 // petak per detik
const IDLE_MIN = 2
const IDLE_MAX = 5
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]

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

export function createWalker(tile, rand = Math.random) {
  return {
    tile: { ...tile },
    target: null,
    progress: 0,
    mode: 'idle',
    timer: idleTime(rand),
    steps: 0,
    heading: rand() * Math.PI * 2,
    dir: null,
    phase: 0, // fase ayunan langkah/napas untuk animasi
  }
}

// Pilih tetangga kosong; lebih suka lurus, hindari berbalik arah.
function nextTarget(w, rand) {
  const open = DIRS.filter(([dx, dz]) => !isBlocked(w.tile.x + dx, w.tile.z + dz))
  if (!open.length) return null
  const forward = w.dir && open.find(([dx, dz]) => dx === w.dir[0] && dz === w.dir[1])
  if (forward && rand() < 0.6) return forward
  const noBack = open.filter(([dx, dz]) => !w.dir || dx !== -w.dir[0] || dz !== -w.dir[1])
  const pool = noBack.length ? noBack : open
  return pool[Math.floor(rand() * pool.length) % pool.length]
}

function startStep(w, rand) {
  const dir = nextTarget(w, rand)
  if (!dir) {
    w.mode = 'idle'
    w.timer = idleTime(rand)
    return
  }
  w.dir = dir
  w.target = { x: w.tile.x + dir[0], z: w.tile.z + dir[1] }
  w.progress = 0
  w.mode = 'walk'
  w.heading = Math.atan2(dir[0], dir[1])
}

export function updateWalker(w, dt, rand = Math.random) {
  w.phase += dt
  if (w.mode === 'idle') {
    w.timer -= dt
    if (w.timer <= 0) {
      w.steps = 1 + Math.floor(rand() * 3)
      startStep(w, rand)
    }
    return w
  }
  w.progress += dt * SPEED
  if (w.progress >= 1) {
    w.tile = w.target
    w.target = null
    w.progress = 0
    w.steps -= 1
    if (w.steps > 0) startStep(w, rand)
    else {
      w.mode = 'idle'
      w.timer = idleTime(rand)
    }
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
