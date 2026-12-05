import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'

// Ringkasan desa dari GET /stats (admin) atau /public/stats (Dunia publik). Dimuat ulang setiap `signal` berganti
// (mis. daftar baru dari useShinobiSync), jadi ikut ritme sinkronisasi Dunia.
// error: muat terakhir gagal; angka lama tetap ditampilkan.
export default function useStats(signal, endpoint = '/stats') {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!signal) return
    let current = true // jawaban permintaan yang sudah tergantikan diabaikan
    apiGet(endpoint)
      .then((data) => {
        if (!current) return
        setStats(data)
        setError(false)
      })
      .catch(() => current && setError(true))
    return () => {
      current = false
    }
  }, [signal, endpoint])

  return { stats, error }
}
