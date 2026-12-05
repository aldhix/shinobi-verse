import { useCallback, useEffect, useRef, useState } from 'react'
import WorldControls from '../components/WorldControls'
import WorldLoading from '../components/WorldLoading'
import WorldProfile from '../components/WorldProfile'
import WorldStats from '../components/WorldStats'
import { alertClass, worldFrame } from '../components/ui'
import useShinobiSync from '../hooks/useShinobiSync'
import useStats from '../hooks/useStats'
import { createWorld } from '../world/createWorld'
import { supportsWebGL } from '../world/webgl'

const MESSAGES = {
  unsupported: 'Browser Anda belum mendukung tampilan 3D (WebGL). Coba Chrome, Edge, atau Firefox versi terbaru. Menu lain tetap bisa dipakai.',
  error: 'Peta gagal dimuat. Muat ulang halaman; bila tetap gagal, coba browser lain.',
  load: 'Data shinobi gagal dimuat, jadi avatar belum tampil. Peta tetap bisa dipakai; kami mencoba lagi otomatis.',
  lost: 'Sinkronisasi terputus, mencoba lagi… Avatar yang tampil mungkin belum terbaru.',
}

// Halaman Dunia: peta desa 3D memenuhi area konten (tinggi layar dikurangi bar atas di HP).
export default function WorldPage({ page }) {
  const mapRef = useRef(null)
  const [supported] = useState(supportsWebGL)
  const [status, setStatus] = useState(supported ? 'loading' : 'unsupported')
  const [world, setWorld] = useState(null)
  const [hint, setHint] = useState(true)
  const [selectedId, setSelectedId] = useState(null) // avatar yang kartu profilnya terbuka
  const { problem: syncProblem, list, refresh } = useShinobiSync(world)
  const stats = useStats(list) // ringkasan dimuat ulang tiap daftar shinobi termuat
  const selected = list?.find((s) => s.id === selectedId) ?? null

  useEffect(() => {
    if (!supported) return
    let cancelled = false
    let created = null
    createWorld(mapRef.current, { onPick: setSelectedId }) // klik area kosong → null → kartu tertutup
      .then((w) => {
        if (cancelled) return w.dispose() // halaman sudah ditinggal saat memuat
        created = w
        setWorld(w)
        setStatus('ready')
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
      created?.dispose()
    }
  }, [supported])

  // Sorot avatar terpilih; bila datanya sudah tidak ada (dihapus di tab lain) kartu ikut tertutup.
  const shownId = selected?.id ?? null
  useEffect(() => {
    world?.selectShinobi(shownId)
  }, [world, shownId])

  const closeProfile = useCallback(() => setSelectedId(null), [])
  const hideHint = () => setHint(false)
  const alert = MESSAGES[status] || (status === 'ready' && MESSAGES[syncProblem])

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
          <WorldStats stats={stats.stats} error={stats.error} />
          {selected && <WorldProfile shinobi={selected} onClose={closeProfile} onChanged={refresh} />}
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
