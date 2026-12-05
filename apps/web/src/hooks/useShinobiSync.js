import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'
import { onChange } from '../lib/sync'

export const POLL_MS = 10_000
const LOST_AFTER = 3 // gagal berturut-turut sebelum pengguna diberi tahu

// Jaga avatar di world sama dengan data shinobi: muat saat siap, polling tiap 10 detik
// (jeda saat tab tersembunyi), dan muat langsung saat tab lain mengabari perubahan.
// Kembalikan status masalah: 'load' (belum pernah berhasil), 'lost' (terputus), atau null.
export default function useShinobiSync(world) {
  const [problem, setProblem] = useState(null)

  useEffect(() => {
    if (!world) return
    let active = true
    let busy = false
    let loaded = false
    let failures = 0

    async function refresh() {
      if (busy || document.hidden) return
      busy = true
      try {
        const list = await apiGet('/shinobis')
        if (!active) return
        world.setShinobis(Array.isArray(list) ? list : [])
        loaded = true
        failures = 0
        setProblem(null)
      } catch {
        if (!active) return
        failures += 1
        if (!loaded) setProblem('load')
        else if (failures >= LOST_AFTER) setProblem('lost')
      } finally {
        busy = false
      }
    }

    const onVisible = () => !document.hidden && refresh()
    refresh()
    const timer = setInterval(refresh, POLL_MS)
    const stopListening = onChange('/shinobis', refresh)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      clearInterval(timer)
      stopListening()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [world])

  return problem
}
