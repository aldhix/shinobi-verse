// Cap peringkat miring di pojok foto.
export default function RankStamp({ rank, className = '' }) {
  if (!rank) return null
  return (
    <span className={`absolute bottom-3 right-3 -rotate-6 rounded-sm border-2 border-bara bg-malam/85 px-2 py-0.5 font-display text-sm font-extrabold text-bara ${className}`}>
      {rank.name}
    </span>
  )
}
