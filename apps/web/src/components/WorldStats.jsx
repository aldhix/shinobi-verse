import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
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
      className="absolute right-6 top-6 w-64 rounded-lg border border-malam-3 bg-malam-2/90 shadow-lg backdrop-blur md:right-8 md:top-8 md:w-72">
      <button type="button" onClick={toggle} aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left font-display text-lg font-bold text-kertas hover:text-lentera">
        Ringkasan desa
        <Chevron aria-hidden="true" className="size-5 text-kabut" strokeWidth={1.75} />
      </button>
      {open && <div className="px-4 pb-4"><StatsSummary stats={stats} error={error} /></div>}
    </aside>
  )
}
