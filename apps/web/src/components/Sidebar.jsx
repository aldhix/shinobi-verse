import { Globe, LogOut } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MASTER_ITEMS, NAV_ITEMS } from '../navigation'
import ApiStatus from './ApiStatus'
import Logo from './Logo'
import NavItem from './NavItem'

export default function Sidebar({ user, onLogout, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-malam-2 px-3 py-5">
      <div className="px-2"><Logo /></div>

      <nav aria-label="Menu utama" className="mt-8 flex-1 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => <NavItem key={item.to} {...item} onNavigate={onNavigate} />)}

        <p className="px-4 pb-1 pt-6 font-display text-sm font-semibold text-kertas/70">Data Master</p>
        {MASTER_ITEMS.map((item) => <NavItem key={item.to} {...item} onNavigate={onNavigate} />)}
      </nav>

      <Link to="/" onClick={onNavigate}
        className="mb-3 flex items-center gap-2 rounded-md px-4 py-2 text-sm text-kabut hover:bg-malam-3/40 hover:text-kertas">
        <Globe aria-hidden="true" className="size-4" strokeWidth={1.75} />
        Lihat Dunia publik
      </Link>

      <div className="space-y-3 border-t border-malam-3 px-2 pt-4">
        <div>
          <p className="text-sm font-medium text-kertas">{user.name}</p>
          <ApiStatus />
        </div>
        <button onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-md border border-malam-3 px-3 py-2 text-sm text-kabut hover:border-bara hover:text-bara">
          <LogOut aria-hidden="true" className="size-4" strokeWidth={1.75} />
          Keluar
        </button>
      </div>
    </div>
  )
}
