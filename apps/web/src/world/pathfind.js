// Pencarian jalur di grid (BFS 4 arah). `blocked(x, z)` → true bila petak tidak bisa dilewati.

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const key = (x, z) => `${x},${z}`

// Telusuri petak dari `from` sampai `stop(tile, dist)` true atau `maxDist` tercapai.
function explore(from, blocked, maxDist, stop) {
  const prev = new Map([[key(from.x, from.z), null]])
  const queue = [{ x: from.x, z: from.z, dist: 0 }]
  for (let i = 0; i < queue.length; i++) {
    const cur = queue[i]
    if (stop(cur)) return { prev, end: cur, visited: queue }
    if (cur.dist >= maxDist) continue
    for (const [dx, dz] of DIRS) {
      const x = cur.x + dx
      const z = cur.z + dz
      const k = key(x, z)
      if (prev.has(k) || blocked(x, z)) continue
      prev.set(k, cur)
      queue.push({ x, z, dist: cur.dist + 1 })
    }
  }
  return { prev, end: null, visited: queue }
}

// Jalur terpendek [from, …, to] atau null bila tujuan terhalang/tak terjangkau.
export function findPath(from, to, blocked) {
  if (blocked(to.x, to.z)) return null
  const { prev, end } = explore(from, blocked, Infinity, (t) => t.x === to.x && t.z === to.z)
  if (!end) return null
  const path = []
  for (let t = end; t; t = prev.get(key(t.x, t.z))) path.unshift({ x: t.x, z: t.z })
  return path
}

// Semua petak terjangkau dalam ≤ maxDist langkah (tanpa petak awal).
export function reachableTiles(from, maxDist, blocked) {
  return explore(from, blocked, maxDist, () => false)
    .visited.slice(1)
    .map(({ x, z }) => ({ x, z }))
}
