import { Pencil, Trash2, X } from 'lucide-react'
import { useEffect, useId, useRef } from 'react'
import Avatar from './Avatar'
import ElementChips from './ElementChips'
import ElementStripe from './ElementStripe'
import RankStamp from './RankStamp'
import { btnGhost, btnPrimary, iconBtn } from './ui'

// Kartu profil di Dunia: panel kanan (HP: lembar dari bawah) dengan info lengkap + ubah/hapus.
// escape=false saat dialog lain terbuka agar Esc hanya menutup dialog itu.
export default function ProfilePanel({ shinobi, onClose, onEdit, onDelete, escape = true }) {
  const titleId = useId()
  const closeRef = useRef(null)
  const { name, village, clan, rank, elements, signature_jutsu: jutsu, bio } = shinobi

  useEffect(() => closeRef.current?.focus(), [shinobi.id])
  useEffect(() => {
    if (!escape) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [escape, onClose])

  const facts = [
    ['Peringkat', rank?.name],
    ['Desa', village?.name],
    ['Klan', clan?.name],
    ['Jurus andalan', jutsu],
  ].filter(([, value]) => value)

  return (
    <aside aria-labelledby={titleId}
      className="absolute inset-x-0 bottom-0 z-30 flex max-h-[65dvh] animate-panel-in overflow-hidden rounded-t-xl border border-malam-3 bg-malam-2/95 shadow-2xl backdrop-blur md:inset-x-auto md:bottom-auto md:right-6 md:top-6 md:max-h-[calc(100%-3rem)] md:w-[22rem] md:rounded-lg">
      <ElementStripe elements={elements} />
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="flex gap-4 p-4 pb-0 md:block md:p-0">
          <div className="relative shrink-0">
            <Avatar shinobi={shinobi} className="size-20 rounded-md text-2xl md:aspect-[4/3] md:size-auto md:w-full md:rounded-none md:text-5xl" />
            <RankStamp rank={rank} className="hidden md:block" />
          </div>
          <div className="flex min-w-0 flex-1 items-start justify-between gap-2 md:px-5 md:pt-4">
            <h2 id={titleId} className="mt-1 font-display text-2xl font-extrabold leading-tight text-kertas md:text-3xl">{name}</h2>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Tutup profil" className={`${iconBtn} -mr-2 -mt-1 shrink-0`}>
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 md:px-5 md:pb-5">
          {facts.length > 0 && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
              {facts.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-kabut">{label}</dt>
                  <dd className="text-kertas">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <ElementChips elements={elements} />
          {bio && (
            <section>
              <h3 className="text-sm text-kabut">Biografi</h3>
              <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-kertas/90">{bio}</p>
            </section>
          )}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={() => onEdit(shinobi)} className={`${btnPrimary} inline-flex flex-1 items-center justify-center gap-2`}>
              <Pencil aria-hidden="true" className="size-4" /> Ubah
            </button>
            <button type="button" onClick={() => onDelete(shinobi)}
              className={`${btnGhost} inline-flex items-center justify-center gap-2 hover:border-red-400 hover:text-red-300`}>
              <Trash2 aria-hidden="true" className="size-4" /> Hapus
            </button>
          </div>
        </div>
      </div>
    </aside>
  )
}
