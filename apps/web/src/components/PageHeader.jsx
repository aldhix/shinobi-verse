import { Plus } from 'lucide-react'
import { btnPrimary } from './ui'

// Judul halaman + deskripsi + tombol tambah.
export default function PageHeader({ page, noun, onAdd, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-4xl font-extrabold tracking-wide text-kertas md:text-5xl">{page.label}</h1>
        <p className="mt-3 max-w-prose text-kabut">{page.desc}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {children}
        <button type="button" onClick={onAdd} className={`${btnPrimary} inline-flex items-center gap-2`}>
          <Plus aria-hidden="true" className="size-4" strokeWidth={2.5} />
          Tambah {noun}
        </button>
      </div>
    </header>
  )
}
