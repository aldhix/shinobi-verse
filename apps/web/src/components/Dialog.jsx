import { useEffect, useId, useRef } from 'react'

// Dialog modal sederhana: Escape / klik latar menutup.
// Fokus awal: isian pertama; tanpa isian → tombol Batal (aman untuk konfirmasi hapus).
export default function Dialog({ title, onClose, children }) {
  const titleId = useId()
  const ref = useRef(null)

  useEffect(() => {
    ref.current?.querySelector('input, select, textarea, [data-close]')?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-malam/80 p-4 sm:items-center"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId}
        className="w-full max-w-md rounded-xl border border-malam-3 bg-malam-2 p-6 shadow-2xl">
        <h2 id={titleId} className="font-display text-2xl font-extrabold text-kertas">{title}</h2>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  )
}
