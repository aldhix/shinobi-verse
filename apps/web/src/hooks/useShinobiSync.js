import { useCallback, useEffect, useRef, useState } from 'react'
import { apiGet } from '../lib/api'
import { onChange } from '../lib/sync'

export const POLL_MS = 10_000
const LOST_AFTER = 3 // gagal berturut-turut sebelum pengguna diberi tahu

// Jaga avatar di world sama dengan data shinobi: muat saat siap, polling tiap 10 detik
// (jeda saat tab tersembunyi), dan muat langsung saat tab lain mengabari perubahan.
// Kembalikan { problem, list, refresh }:
// - problem: 'load' (belum pernah berhasil), 'lost' (terputus), atau null
// - list: daftar shinobi terakhir (kartu profil, sinyal ringkasan); null = belum pernah termuat
// - refresh(): muat ulang segera, mis. setelah ubah/hapus di tab ini
export default function useShinobiSync(world) {
  const [problem, setProblem] = useState(null)
  const [list, setList] = useState(null)
  const refreshRef = useRef(null)

  useEffect(() => {
    if (!world) return
    let active = true
    let busy = false
    let again = false // ada permintaan muat ulang saat sedang memuat → ulangi sesudahnya
    let loaded = false
    let failures = 0

    async function refresh() {
      if (document.hidden) return
      if (busy) {
        again = true
        return
      }
      busy = true
      try {
        const data = await apiGet('/public/shinobis')
        if (!active) return
        const rows = Array.isArray(data) ? data : []
        world.setShinobis(rows)
        setList(rows)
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
        if (again && active) {
          again = false
          refresh()
        }
      }
    }

    refreshRef.current = refresh
    const onVisible = () => !document.hidden && refresh()
    refresh()
    const timer = setInterval(refresh, POLL_MS)
    const stopListening = onChange('/shinobis', refresh) // admin di browser yang sama mengubah data
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      refreshRef.current = null
      clearInterval(timer)
      stopListening()
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [world])

  const refresh = useCallback(() => refreshRef.current?.(), [])
  return { problem, list, refresh }
}
