import { Flame, House, Map, Medal, Shield, Users } from 'lucide-react'

// Satu sumber menu + halaman. fitur = fitur ROADMAP yang akan mengisi halaman.
export const NAV_ITEMS = [
  { to: '/dunia', label: 'Dunia', icon: Map, fitur: 'F05', desc: 'Peta desa 3D tempat semua shinobi berkeliaran.' },
  { to: '/shinobi', label: 'Shinobi', icon: Users, fitur: 'F04', desc: 'Daftar shinobi beserta foto, klan, dan elemen chakra.' },
]

export const MASTER_ITEMS = [
  { to: '/master/desa', label: 'Desa', icon: House, fitur: 'F03', desc: 'Kelola nama desa asal shinobi.' },
  { to: '/master/klan', label: 'Klan', icon: Shield, fitur: 'F03', desc: 'Kelola klan dan desa tempatnya bernaung.' },
  { to: '/master/peringkat', label: 'Peringkat', icon: Medal, fitur: 'F03', desc: 'Kelola peringkat ninja, dari genin sampai kage.' },
  { to: '/master/elemen', label: 'Elemen', icon: Flame, fitur: 'F03', desc: 'Kelola elemen chakra yang bisa dimiliki shinobi.' },
]

export const ALL_PAGES = [...NAV_ITEMS, ...MASTER_ITEMS]
