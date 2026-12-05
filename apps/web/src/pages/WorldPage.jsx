import { useEffect, useRef, useState } from 'react'
import WorldControls from '../components/WorldControls'
import WorldLoading from '../components/WorldLoading'
import { alertClass, worldFrame } from '../components/ui'
import { apiGet } from '../lib/api'
import { createWorld } from '../world/createWorld'
import { supportsWebGL } from '../world/webgl'

const MESSAGES = {
  unsupported: 'Browser Anda belum mendukung tampilan 3D (WebGL). Coba Chrome, Edge, atau Firefox versi terbaru. Menu lain tetap bisa dipakai.',
  error: 'Peta gagal dimuat. Muat ulang halaman; bila tetap gagal, coba browser lain.',
  shinobiError: 'Data shinobi gagal dimuat, jadi avatar belum tampil. Peta tetap bisa dipakai; muat ulang halaman untuk mencoba lagi.',
}

// Halaman Dunia: peta desa 3D memenuhi area konten (tinggi layar dikurangi bar atas di HP).
export default function WorldPage({ page }) {
  const mapRef = useRef(null)
  const [supported] = useState(supportsWebGL)
  const [status, setStatus] = useState(supported ? 'loading' : 'unsupported')
  const [world, setWorld] = useState(null)
  const [hint, setHint] = useState(true)
  const [shinobiError, setShinobiError] = useState(false)

  useEffect(() => {
    if (!supported) return
    let cancelled = false
    let created = null
    createWorld(mapRef.current)
      .then((w) => {
        if (cancelled) return w.dispose() // halaman sudah ditinggal saat memuat
        created = w
        setWorld(w)
        setStatus('ready')
        return apiGet('/shinobis').then(
          (list) => !cancelled && w.setShinobis(Array.isArray(list) ? list : []),
          () => !cancelled && setShinobiError(true),
        )
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
      created?.dispose()
    }
  }, [supported])

  const hideHint = () => setHint(false)
  const alert = MESSAGES[status] || (status === 'ready' && shinobiError && MESSAGES.shinobiError)

  return (
    <section className={worldFrame}>
      <div ref={mapRef} role="region" aria-label="Peta desa" onPointerDown={hideHint} onWheel={hideHint}
        className="absolute inset-0" />

      <header className="pointer-events-none absolute left-6 top-6 max-w-sm md:left-10 md:top-8">
        <h1 className="font-display text-4xl font-extrabold tracking-wide text-kertas drop-shadow-[0_2px_8px_rgb(0_0_0/0.6)] md:text-5xl">
          {page.label}
        </h1>
        <p className="mt-2 text-kabut drop-shadow-[0_1px_4px_rgb(0_0_0/0.8)]">{page.desc}</p>
      </header>

      {status === 'loading' && <WorldLoading />}

      {alert && (
        <div className="absolute inset-x-6 top-40 max-w-prose md:left-10">
          <p role="alert" className={alertClass}>{alert}</p>
        </div>
      )}

      {status === 'ready' && (
        <>
          <WorldControls world={world} />
          {hint && (
            <p className="pointer-events-none absolute bottom-6 left-6 right-24 text-sm text-kabut md:bottom-8 md:left-10">
              <span className="pointer-coarse:hidden">Seret untuk memutar, klik kanan untuk menggeser, scroll untuk zoom.</span>
              <span className="hidden pointer-coarse:inline">Seret untuk memutar, dua jari untuk menggeser dan zoom.</span>
            </p>
          )}
        </>
      )}
    </section>
  )
}
