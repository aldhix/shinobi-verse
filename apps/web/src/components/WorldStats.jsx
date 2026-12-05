import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { alertClass } from './ui'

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
      {open && <StatsBody stats={stats} error={error} />}
    </aside>
  )
}

function StatsBody({ stats, error }) {
  if (!stats) {
    return error
      ? <p role="alert" className={`mx-4 mb-4 ${alertClass}`}>Ringkasan gagal dimuat. Kami mencoba lagi otomatis.</p>
      : <p role="status" className="px-4 pb-4 text-sm text-kabut">Memuat ringkasan…</p>
  }
  const { totals, ranks } = stats
  return (
    <div className="space-y-4 px-4 pb-4">
      <ul aria-label="Total" className="grid grid-cols-3 gap-2 border-y border-malam-3 py-3 text-center">
        <Total value={totals.shinobi} label="shinobi" />
        <Total value={totals.villages} label="desa" />
        <Total value={totals.clans} label="klan" />
      </ul>
      <RankLadder ranks={ranks} />
      {error && <p role="alert" className={alertClass}>Gagal memperbarui; angka mungkin belum terbaru.</p>}
    </div>
  )
}

function Total({ value, label }) {
  return (
    <li className="flex flex-col">
      <span className="font-display text-3xl font-extrabold leading-none text-kertas">{value}</span>
      <span className="mt-1 text-sm text-kabut">{label}</span>
    </li>
  )
}

// Jumlah shinobi per peringkat, dari level terendah ke tertinggi; terbanyak disorot lentera.
function RankLadder({ ranks }) {
  if (ranks.length === 0) {
    return <p className="text-sm text-kabut">Belum ada peringkat. Tambahkan di menu Peringkat.</p>
  }
  const max = Math.max(...ranks.map((r) => r.count))
  return (
    <ul aria-label="Shinobi per peringkat" className="space-y-2">
      {ranks.map((rank) => (
        <li key={rank.id} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-2 text-sm">
          <span className="truncate text-kabut" title={rank.name}>{rank.name}</span>
          <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-malam-3">
            <span style={{ width: `${max ? (rank.count / max) * 100 : 0}%` }}
              className={`block h-full rounded-full ${rank.count === max && max > 0 ? 'bg-lentera' : 'bg-bara'}`} />
          </span>
          <span className="text-right font-bold tabular-nums text-kertas">{rank.count}</span>
        </li>
      ))}
    </ul>
  )
}
