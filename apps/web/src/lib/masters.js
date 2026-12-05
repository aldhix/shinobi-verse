// Konfigurasi halaman data master, kunci = rute di navigation.js.
// field.type: text | textarea | number | color | select (options = endpoint sumber pilihan)
// column.type: text (bawaan) | level | color; key boleh bertitik, mis. 'village.name'
const name = { name: 'name', label: 'Nama', type: 'text', required: true, maxLength: 100 }
const description = { name: 'description', label: 'Deskripsi', type: 'textarea', maxLength: 1000 }
const nameCol = { key: 'name', label: 'Nama', primary: true }
const descCol = { key: 'description', label: 'Deskripsi', muted: true }

export const MASTERS = {
  '/admin/master/desa': {
    endpoint: '/villages',
    noun: 'desa',
    fields: [name, description],
    columns: [nameCol, descCol],
  },
  '/admin/master/klan': {
    endpoint: '/clans',
    noun: 'klan',
    fields: [name, { name: 'village_id', label: 'Desa', type: 'select', options: '/villages', required: true }, description],
    columns: [nameCol, { key: 'village.name', label: 'Desa' }, descCol],
  },
  '/admin/master/peringkat': {
    endpoint: '/ranks',
    noun: 'peringkat',
    sortBy: 'level',
    fields: [{ name: 'level', label: 'Tingkat', type: 'number', required: true, min: 1, max: 255 }, name],
    columns: [{ key: 'level', label: 'Tingkat', type: 'level' }, nameCol],
  },
  '/admin/master/elemen': {
    endpoint: '/elements',
    noun: 'elemen',
    fields: [name, { name: 'color', label: 'Warna (hex)', type: 'color', required: true, initial: '#E8772E' }],
    columns: [{ key: 'color', label: 'Warna', type: 'color' }, nameCol],
  },
}

export const getPath = (obj, key) => key.split('.').reduce((v, k) => v?.[k], obj)

export function sortRows(rows, sortBy = 'name') {
  return [...rows].sort((a, b) =>
    sortBy === 'name' ? String(a.name).localeCompare(String(b.name), 'id') : a[sortBy] - b[sortBy],
  )
}
