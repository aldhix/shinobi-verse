import { initials } from '../lib/shinobi'

// Foto shinobi; tanpa foto → inisial di atas warna elemen pertama.
export default function Avatar({ shinobi, className = '' }) {
  if (shinobi.photo_url) {
    return <img src={shinobi.photo_url} alt={`Foto ${shinobi.name}`} className={`object-cover ${className}`} />
  }
  const color = shinobi.elements?.[0]?.color
  return (
    <div aria-hidden="true" style={color ? { backgroundColor: color } : undefined}
      className={`grid place-items-center bg-malam-3 font-display text-5xl font-extrabold text-malam/80 ${className}`}>
      {initials(shinobi.name)}
    </div>
  )
}
