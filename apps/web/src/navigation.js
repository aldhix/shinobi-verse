import { Flame, House, Map, Medal, Shield, Users } from 'lucide-react'

// Satu sumber menu + halaman.
export const NAV_ITEMS = [
  { to: '/dunia', label: 'Dunia', icon: Map, desc: 'Peta desa 3D tempat semua shinobi berkeliaran.' },
  { to: '/shinobi', label: 'Shinobi', icon: Users, desc: 'Daftar shinobi beserta foto, klan, dan elemen chakra.' },
]

export const MASTER_ITEMS = [
  { to: '/master/desa', label: 'Desa', icon: House, desc: 'Kelola nama desa asal shinobi.' },
  { to: '/master/klan', label: 'Klan', icon: Shield, desc: 'Kelola klan dan desa tempatnya bernaung.' },
  { to: '/master/peringkat', label: 'Peringkat', icon: Medal, desc: 'Kelola peringkat ninja, dari genin sampai kage.' },
  { to: '/master/elemen', label: 'Elemen', icon: Flame, desc: 'Kelola elemen chakra yang bisa dimiliki shinobi.' },
]

export const ALL_PAGES = [...NAV_ITEMS, ...MASTER_ITEMS]
