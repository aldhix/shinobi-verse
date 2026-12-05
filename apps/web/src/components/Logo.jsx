// Cap stempel 忍 + nama aplikasi. size: 'sm' (sidebar) | 'lg' (login)
export default function Logo({ size = 'sm', as: Tag = 'p' }) {
  const lg = size === 'lg'
  return (
    <div className={`flex items-center gap-3 ${lg ? 'flex-col' : ''}`}>
      <span aria-hidden="true"
        className={`grid place-items-center rounded-full border-2 border-bara/70 bg-bara font-display font-extrabold text-malam -rotate-6 shadow-[0_0_0_3px_var(--color-malam)] ${lg ? 'size-16 text-4xl' : 'size-10 text-2xl'}`}>
        忍
      </span>
      <Tag className={`whitespace-nowrap font-display font-extrabold tracking-wide text-kertas ${lg ? 'text-3xl' : 'text-lg'}`}>
        Shinobi Verse
      </Tag>
    </div>
  )
}
