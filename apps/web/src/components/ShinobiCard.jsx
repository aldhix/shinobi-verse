import { Pencil, Trash2 } from 'lucide-react'
import Avatar from './Avatar'
import { iconBtn } from './ui'

// Kartu identitas: pita warna elemen di tepi kiri, cap peringkat di pojok foto.
export default function ShinobiCard({ shinobi, onEdit, onDelete }) {
  const { name, clan, village, rank, elements, signature_jutsu: jutsu } = shinobi
  const origin = [clan?.name, village?.name].filter(Boolean).join(', ')

  return (
    <article className="flex overflow-hidden rounded-lg border border-malam-3 bg-malam-2 hover:border-kabut/60">
      <div aria-hidden="true" className="flex w-1.5 shrink-0 flex-col">
        {(elements.length ? elements : [{ id: 0, color: 'var(--color-malam-3)' }]).map((e) => (
          <span key={e.id} className="flex-1" style={{ backgroundColor: e.color }} />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative">
          <Avatar shinobi={shinobi} className="aspect-[4/5] w-full" />
          {rank && (
            <span className="absolute bottom-3 right-3 -rotate-6 rounded-sm border-2 border-bara bg-malam/85 px-2 py-0.5 font-display text-sm font-extrabold text-bara">
              {rank.name}
            </span>
          )}
        </div>
        <div className="space-y-2 p-4">
          <h2 className="truncate font-display text-xl font-extrabold text-kertas">{name}</h2>
          {origin && <p className="text-sm text-kabut">{origin}</p>}
          {jutsu && <p className="text-sm text-lentera">Jurus: {jutsu}</p>}
          {elements.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Elemen chakra">
              {elements.map((e) => (
                <li key={e.id} className="inline-flex items-center gap-1.5 rounded-full bg-malam px-2 py-0.5 text-xs text-kertas/90">
                  <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: e.color }} />
                  {e.name}
                </li>
              ))}
            </ul>
          )}
          <div className="-mb-2 -mr-2 flex justify-end">
            <button type="button" onClick={() => onEdit(shinobi)} aria-label={`Ubah ${name}`} className={iconBtn}>
              <Pencil aria-hidden="true" className="size-4" />
            </button>
            <button type="button" onClick={() => onDelete(shinobi)} aria-label={`Hapus ${name}`} className={`${iconBtn} hover:text-red-300`}>
              <Trash2 aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
