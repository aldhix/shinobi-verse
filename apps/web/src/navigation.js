import { Flame, House, LayoutDashboard, Medal, Shield, Users } from 'lucide-react'

// Satu sumber menu + halaman admin (Dunia publik ada di '/', di luar menu ini).
export const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, desc: 'Ringkasan jumlah shinobi, desa, klan, dan peringkat.', end: true },
  { to: '/admin/shinobi', label: 'Shinobi', icon: Users, desc: 'Daftar shinobi beserta foto, klan, dan elemen chakra.' },
]

export const MASTER_ITEMS = [
  { to: '/admin/master/desa', label: 'Desa', icon: House, desc: 'Kelola nama desa asal shinobi.' },
  { to: '/admin/master/klan', label: 'Klan', icon: Shield, desc: 'Kelola klan dan desa tempatnya bernaung.' },
  { to: '/admin/master/peringkat', label: 'Peringkat', icon: Medal, desc: 'Kelola peringkat ninja, dari genin sampai kage.' },
  { to: '/admin/master/elemen', label: 'Elemen', icon: Flame, desc: 'Kelola elemen chakra yang bisa dimiliki shinobi.' },
]

export const ALL_PAGES = [...NAV_ITEMS, ...MASTER_ITEMS]
