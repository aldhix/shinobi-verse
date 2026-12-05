import { NavLink } from 'react-router-dom'

const base = 'group relative flex items-center gap-3 rounded-md py-2 pl-4 pr-3 text-sm transition-colors'

// end: hanya aktif di alamat persis (mis. Dashboard '/admin' tidak ikut aktif di '/admin/shinobi')
export default function NavItem({ to, label, icon: Icon, end, onNavigate }) {
  return (
    <NavLink to={to} end={end} onClick={onNavigate}
      className={({ isActive }) => `${base} ${isActive ? 'bg-malam-3/70 text-kertas' : 'text-kabut hover:bg-malam-3/40 hover:text-kertas'}`}>
      {({ isActive }) => (
        <>
          {/* garis lentera di sisi kiri menu aktif */}
          <span aria-hidden="true"
            className={`absolute inset-y-1.5 left-0 w-1 rounded-full bg-lentera transition-opacity ${isActive ? 'opacity-100 shadow-[0_0_10px_2px_rgb(242_193_78/0.55)]' : 'opacity-0'}`} />
          <Icon aria-hidden="true" className={`size-4.5 shrink-0 ${isActive ? 'text-lentera' : ''}`} strokeWidth={1.75} />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  )
}
