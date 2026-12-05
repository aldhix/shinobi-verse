import { useState } from 'react'
import { ChartColumn, ChevronDown, ChevronUp } from 'lucide-react'
import StatsSummary from './StatsSummary'

export const STORAGE_KEY = 'shinobi-verse:world-stats'

// Pilihan terakhir pengguna; belum pernah memilih → terbuka, kecuali layar sempit (HP) agar judul peta tidak tertutup.
function initialOpen() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) return saved === 'open'
  return !window.matchMedia?.('(max-width: 767px)').matches
}

// Ringkasan desa di pojok kanan atas Dunia: total data + tangga peringkat.
// stats = hasil GET /stats (null saat memuat); error = muat terakhir gagal.
export default function WorldStats({ stats, error }) {
  const [open, setOpen] = useState(initialOpen)

  function toggle() {
    localStorage.setItem(STORAGE_KEY, open ? 'closed' : 'open')
    setOpen(!open)
  }

  const Chevron = open ? ChevronUp : ChevronDown
  return (
    <aside aria-label="Ringkasan desa"
      className={`absolute right-6 top-6 rounded-lg border border-malam-3 bg-malam-2/90 shadow-lg backdrop-blur md:right-8 md:top-8 md:w-72 ${open ? 'w-64' : 'w-auto'}`}>
      {/* HP + ciut: hanya ikon, agar logo dan tombol Masuk admin tidak tertutup */}
      <button type="button" onClick={toggle} aria-expanded={open} title="Ringkasan desa"
        className={`flex w-full items-center justify-between gap-3 rounded-lg py-3 text-left font-display text-lg font-bold text-kertas hover:text-lentera ${open ? 'px-4' : 'px-3 md:px-4'}`}>
        {!open && <ChartColumn aria-hidden="true" className="size-5 md:hidden" strokeWidth={1.75} />}
        <span className={open ? '' : 'sr-only md:not-sr-only'}>Ringkasan desa</span>
        <Chevron aria-hidden="true" className={`size-5 text-kabut ${open ? '' : 'hidden md:block'}`} strokeWidth={1.75} />
      </button>
      {open && <div className="px-4 pb-4"><StatsSummary stats={stats} error={error} /></div>}
    </aside>
  )
}
