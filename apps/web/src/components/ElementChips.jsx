// Daftar elemen chakra sebagai chip kecil bertitik warna.
export default function ElementChips({ elements }) {
  if (!elements?.length) return null
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Elemen chakra">
      {elements.map((e) => (
        <li key={e.id} className="inline-flex items-center gap-1.5 rounded-full bg-malam px-2 py-0.5 text-xs text-kertas/90">
          <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: e.color }} />
          {e.name}
        </li>
      ))}
    </ul>
  )
}
