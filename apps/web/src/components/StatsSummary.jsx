import { alertClass } from './ui'

// Ringkasan desa: total data + tangga peringkat. size 'sm' (panel Dunia) | 'lg' (Dashboard admin).
// stats = hasil GET /stats (null saat memuat); error = muat terakhir gagal (angka lama tetap tampil).
export default function StatsSummary({ stats, error, size = 'sm' }) {
  const lg = size === 'lg'
  if (!stats) {
    return error
      ? <p role="alert" className={alertClass}>Ringkasan gagal dimuat. Kami mencoba lagi otomatis.</p>
      : <p role="status" className="text-sm text-kabut">Memuat ringkasan…</p>
  }
  const { totals, ranks } = stats
  return (
    <div className={lg ? 'space-y-8' : 'space-y-4'}>
      <ul aria-label="Total" className={`grid grid-cols-3 gap-2 border-y border-malam-3 text-center ${lg ? 'py-6' : 'py-3'}`}>
        <Total value={totals.shinobi} label="shinobi" lg={lg} />
        <Total value={totals.villages} label="desa" lg={lg} />
        <Total value={totals.clans} label="klan" lg={lg} />
      </ul>
      <RankLadder ranks={ranks} lg={lg} />
      {error && <p role="alert" className={alertClass}>Gagal memperbarui; angka mungkin belum terbaru.</p>}
    </div>
  )
}

function Total({ value, label, lg }) {
  return (
    <li className="flex flex-col">
      <span className={`font-display font-extrabold leading-none text-kertas ${lg ? 'text-6xl' : 'text-3xl'}`}>{value}</span>
      <span className={`mt-1 text-kabut ${lg ? 'text-base' : 'text-sm'}`}>{label}</span>
    </li>
  )
}

// Jumlah shinobi per peringkat, dari level terendah ke tertinggi; terbanyak disorot lentera.
function RankLadder({ ranks, lg }) {
  if (ranks.length === 0) {
    return <p className="text-sm text-kabut">Belum ada peringkat. Tambahkan di menu Peringkat.</p>
  }
  const max = Math.max(...ranks.map((r) => r.count))
  return (
    <ul aria-label="Shinobi per peringkat" className={lg ? 'space-y-3' : 'space-y-2'}>
      {ranks.map((rank) => (
        <li key={rank.id} className={`grid items-center gap-2 ${lg ? 'grid-cols-[8rem_1fr_3rem] text-base' : 'grid-cols-[5.5rem_1fr_2rem] text-sm'}`}>
          <span className="truncate text-kabut" title={rank.name}>{rank.name}</span>
          <span aria-hidden="true" className={`overflow-hidden rounded-full bg-malam-3 ${lg ? 'h-3' : 'h-2'}`}>
            <span style={{ width: `${max ? (rank.count / max) * 100 : 0}%` }}
              className={`block h-full rounded-full ${rank.count === max && max > 0 ? 'bg-lentera' : 'bg-bara'}`} />
          </span>
          <span className="text-right font-bold tabular-nums text-kertas">{rank.count}</span>
        </li>
      ))}
    </ul>
  )
}
