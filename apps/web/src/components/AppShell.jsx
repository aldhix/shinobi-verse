import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import Logo from './Logo'
import Sidebar from './Sidebar'

export default function AppShell({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      {/* desktop: sidebar tetap */}
      <aside className="sticky top-0 hidden h-screen border-r border-malam-3 md:block">
        <Sidebar user={user} onLogout={onLogout} />
      </aside>

      {/* HP: bar atas + laci */}
      <header className="flex items-center justify-between border-b border-malam-3 bg-malam-2 px-4 py-3 md:hidden">
        <Logo />
        <button onClick={() => setOpen(true)} aria-label="Buka menu" aria-expanded={open}
          className="rounded-md p-2 text-kertas hover:bg-malam-3">
          <Menu aria-hidden="true" className="size-5" />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div aria-hidden="true" onClick={close} className="absolute inset-0 bg-malam/70" />
          <div role="dialog" aria-modal="true" aria-label="Menu"
            className="absolute inset-y-0 left-0 w-72 max-w-[85vw] border-r border-malam-3 shadow-2xl">
            <button onClick={close} aria-label="Tutup menu" autoFocus
              className="absolute right-3 top-5 z-10 rounded-md p-1.5 text-kabut hover:bg-malam-3 hover:text-kertas">
              <X aria-hidden="true" className="size-5" />
            </button>
            <Sidebar user={user} onLogout={onLogout} onNavigate={close} />
          </div>
        </div>
      )}

      <main className="min-w-0">
        <Outlet />
      </main>
    </div>
  )
}
