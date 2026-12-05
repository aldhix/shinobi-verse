// Pita warna elemen chakra di tepi kiri kartu/panel (tanpa elemen → abu malam).
export default function ElementStripe({ elements }) {
  const bands = elements?.length ? elements : [{ id: 0, color: 'var(--color-malam-3)' }]
  return (
    <div aria-hidden="true" className="flex w-1.5 shrink-0 flex-col">
      {bands.map((e) => <span key={e.id} className="flex-1" style={{ backgroundColor: e.color }} />)}
    </div>
  )
}
