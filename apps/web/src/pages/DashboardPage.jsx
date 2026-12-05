import { Globe, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatsSummary from '../components/StatsSummary'
import useStats from '../hooks/useStats'

const linkClass =
  'flex items-center gap-3 rounded-lg border border-malam-3 bg-malam-2 px-4 py-3 text-kertas hover:border-bara hover:text-bara'

// Beranda admin: ringkasan desa versi besar + jalan pintas.
export default function DashboardPage({ page }) {
  const { stats, error } = useStats(true) // dimuat sekali saat halaman dibuka

  return (
    <section className="max-w-6xl px-6 py-10 md:px-10 md:py-14">
      <header>
        <h1 className="font-display text-4xl font-extrabold tracking-wide text-kertas md:text-5xl">{page.label}</h1>
        <p className="mt-3 max-w-prose text-kabut">{page.desc}</p>
      </header>

      <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_16rem]">
        <section aria-labelledby="ringkasan" className="rounded-xl border border-malam-3 bg-malam-2 p-6 md:p-8">
          <h2 id="ringkasan" className="mb-6 font-display text-2xl font-bold text-kertas">Ringkasan desa</h2>
          <StatsSummary stats={stats} error={error} size="lg" />
        </section>

        <nav aria-label="Jalan pintas" className="space-y-3">
          <Link to="/admin/shinobi" className={linkClass}>
            <Users aria-hidden="true" className="size-5" strokeWidth={1.75} /> Kelola shinobi
          </Link>
          <Link to="/" className={linkClass}>
            <Globe aria-hidden="true" className="size-5" strokeWidth={1.75} /> Lihat Dunia publik
          </Link>
        </nav>
      </div>
    </section>
  )
}
