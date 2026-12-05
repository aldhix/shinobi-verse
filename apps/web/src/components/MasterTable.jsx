import { Pencil, Trash2 } from 'lucide-react'
import { getPath } from '../lib/masters'

const iconBtn = 'rounded-md p-2 text-kabut hover:bg-malam-3 hover:text-kertas'

export default function MasterTable({ columns, rows, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-malam-3">
      <table className="w-full text-left">
        <thead className="bg-malam-2 text-sm text-kabut">
          <tr>
            {columns.map((c) => <th key={c.key} scope="col" className="px-4 py-3 font-medium">{c.label}</th>)}
            <th scope="col" className="px-4 py-3"><span className="sr-only">Aksi</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-malam-3">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-malam-2/60">
              {columns.map((c) => <td key={c.key} className="px-4 py-3 align-middle"><Cell column={c} row={row} /></td>)}
              <td className="w-px whitespace-nowrap px-2 py-2 text-right">
                <button type="button" onClick={() => onEdit(row)} aria-label={`Ubah ${row.name}`} className={iconBtn}>
                  <Pencil aria-hidden="true" className="size-4" />
                </button>
                <button type="button" onClick={() => onDelete(row)} aria-label={`Hapus ${row.name}`}
                  className={`${iconBtn} hover:text-red-300`}>
                  <Trash2 aria-hidden="true" className="size-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Cell({ column, row }) {
  const value = getPath(row, column.key)
  if (column.type === 'level') {
    return <span className="font-display text-2xl font-extrabold text-lentera">{value}</span>
  }
  if (column.type === 'color') {
    return (
      <span className="inline-flex items-center gap-3">
        <span aria-hidden="true" className="size-7 rounded-full ring-2 ring-malam-3" style={{ backgroundColor: value }} />
        <span className="font-sans text-sm text-kabut">{value}</span>
      </span>
    )
  }
  if (column.primary) return <span className="font-medium text-kertas">{value}</span>
  return <span className={`line-clamp-2 max-w-prose ${column.muted ? 'text-sm text-kabut' : 'text-kertas/90'}`}>{value || '—'}</span>
}
