// Tata letak desa di grid GRID×GRID petak (1 petak = 1 unit three.js).
// Utara = z kecil (menara), selatan = z besar (gerbang). Dipakai juga oleh F06–F07 (isBlocked).
export const GRID = 24

// Sungai melintang barat–timur; hanya bisa diseberangi lewat jembatan.
export const RIVER = { z: 17, depth: 2 }

// Jalan utama dari menara ke gerbang + alun-alun (hanya cat tanah, tidak menghalangi).
export const ROAD = { x: 11, z: 6, w: 2, d: GRID - 6 }
export const PLAZA = { x: 9, z: 9, w: 6, d: 6 }

const QUARTER = Math.PI / 2
const house = (x, z, rot) => ({ type: 'house', x, z, w: 2, d: 2, rot })
const lantern = (x, z) => ({ type: 'lantern', x, z, w: 1, d: 1, rot: 0 })

const BUILT = [
  { type: 'tower', x: 10, z: 2, w: 4, d: 4, rot: 0 },
  { type: 'gate', x: 10, z: 22, w: 4, d: 1, rot: 0 },
  { type: 'bridge', x: ROAD.x, z: RIVER.z, w: 2, d: RIVER.depth, rot: 0 },
  // rumah barat menghadap timur (ke jalan), rumah timur menghadap barat
  ...[[3, 2], [6, 3], [3, 9], [6, 10], [3, 13], [6, 13], [3, 20], [6, 20]].map(([x, z]) => house(x, z, QUARTER)),
  ...[[16, 3], [19, 2], [16, 10], [19, 9], [16, 13], [19, 13], [16, 20], [19, 20]].map(([x, z]) => house(x, z, -QUARTER)),
  ...[[10, 7], [13, 7], [9, 9], [14, 9], [9, 14], [14, 14], [10, 15], [13, 15], [10, 20], [13, 20]].map(([x, z]) => lantern(x, z)),
]

const inRect = (r, x, z) => x >= r.x && x < r.x + r.w && z >= r.z && z < r.z + r.d
const inRiver = (z) => z >= RIVER.z && z < RIVER.z + RIVER.depth

// Pohon: tepi peta tiap 3 petak + beberapa rumpun di dalam; dibuang bila menimpa bangunan/jalan/sungai.
function trees() {
  const spots = []
  for (let i = 0; i < GRID; i += 3) spots.push([i, 0], [0, i + 2], [GRID - 1, i], [i + 1, GRID - 1])
  spots.push([1, 6], [2, 7], [21, 6], [22, 7], [1, 15], [21, 15], [8, 6], [15, 6], [4, 15], [20, 16])
  return spots
    .filter(([x, z]) => !inRiver(z) && !inRect(ROAD, x, z) && !BUILT.some((o) => inRect(o, x, z)))
    .map(([x, z], i) => ({ type: 'tree', x, z, w: 1, d: 1, rot: (i * 1.7) % (Math.PI * 2) }))
}

export const OBJECTS = [...BUILT, ...trees()]

// Petak yang benar-benar menghalangi. Gerbang: hanya dua tiangnya. Jembatan: bisa dilewati.
export function footprint(obj) {
  if (obj.type === 'bridge') return []
  if (obj.type === 'gate') return [[obj.x, obj.z], [obj.x + obj.w - 1, obj.z]]
  const tiles = []
  for (let x = obj.x; x < obj.x + obj.w; x++) for (let z = obj.z; z < obj.z + obj.d; z++) tiles.push([x, z])
  return tiles
}

const blocked = new Set(OBJECTS.flatMap((o) => footprint(o).map(([x, z]) => `${x},${z}`)))
const bridge = BUILT.find((o) => o.type === 'bridge')

export function isBlocked(x, z) {
  if (x < 0 || z < 0 || x >= GRID || z >= GRID) return true
  if (inRiver(z) && !inRect(bridge, x, z)) return true
  return blocked.has(`${x},${z}`)
}

// Pusat petak (x, z) dalam koordinat dunia; peta berpusat di titik 0.
export function tileCenter(x, z) {
  return { x: x - GRID / 2 + 0.5, z: z - GRID / 2 + 0.5 }
}

// Pusat sebuah objek multi-petak dalam koordinat dunia.
export function objectCenter(obj) {
  return { x: obj.x + obj.w / 2 - GRID / 2, z: obj.z + obj.d / 2 - GRID / 2 }
}
