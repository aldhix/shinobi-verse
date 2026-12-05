import { Pencil, Trash2 } from 'lucide-react'
import Avatar from './Avatar'
import ElementChips from './ElementChips'
import ElementStripe from './ElementStripe'
import RankStamp from './RankStamp'
import { iconBtn } from './ui'

// Kartu identitas: pita warna elemen di tepi kiri, cap peringkat di pojok foto.
export default function ShinobiCard({ shinobi, onEdit, onDelete }) {
  const { name, clan, village, rank, elements, signature_jutsu: jutsu } = shinobi
  const origin = [clan?.name, village?.name].filter(Boolean).join(', ')

  return (
    <article className="flex overflow-hidden rounded-lg border border-malam-3 bg-malam-2 hover:border-kabut/60">
      <ElementStripe elements={elements} />
      <div className="min-w-0 flex-1">
        <div className="relative">
          <Avatar shinobi={shinobi} className="aspect-[4/5] w-full" />
          <RankStamp rank={rank} />
        </div>
        <div className="space-y-2 p-4">
          <h2 className="truncate font-display text-xl font-extrabold text-kertas">{name}</h2>
          {origin && <p className="text-sm text-kabut">{origin}</p>}
          {jutsu && <p className="text-sm text-lentera">Jurus: {jutsu}</p>}
          <ElementChips elements={elements} />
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
