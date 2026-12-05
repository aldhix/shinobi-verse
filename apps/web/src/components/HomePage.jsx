import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'

const STATUS = {
  loading: { text: 'Memeriksa API…', className: 'text-stone-400' },
  ok: { text: 'API terhubung', className: 'text-emerald-400' },
  error: { text: 'API tidak terhubung', className: 'text-red-400' },
}

export default function HomePage({ user, onLogout }) {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    apiGet('/health')
      .then(() => setStatus('ok'))
      .catch(() => setStatus('error'))
  }, [])

  const s = STATUS[status]

  return (
    <main className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center gap-4">
      <h1 className="text-5xl font-bold tracking-wide text-orange-500">Shinobi Verse</h1>
      <p className="text-stone-300">Halo, {user.name}</p>
      <p role="status" className={s.className}>{s.text}</p>
      <button onClick={onLogout}
        className="rounded-md border border-stone-700 px-4 py-2 text-sm hover:border-orange-500 hover:text-orange-400">
        Keluar
      </button>
    </main>
  )
}
