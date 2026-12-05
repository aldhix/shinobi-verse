import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'

const STATUS = {
  loading: { text: 'Memeriksa API…', dot: 'bg-kabut' },
  ok: { text: 'API terhubung', dot: 'bg-emerald-400' },
  error: { text: 'API tidak terhubung', dot: 'bg-red-400' },
}

export default function ApiStatus() {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    apiGet('/health')
      .then(() => setStatus('ok'))
      .catch(() => setStatus('error'))
  }, [])

  const s = STATUS[status]
  return (
    <p role="status" className="flex items-center gap-2 text-xs text-kabut">
      <span aria-hidden="true" className={`size-2 rounded-full ${s.dot}`} />
      {s.text}
    </p>
  )
}
