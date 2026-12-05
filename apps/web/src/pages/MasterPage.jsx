import { Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Dialog from '../components/Dialog'
import MasterForm from '../components/MasterForm'
import MasterTable from '../components/MasterTable'
import { alertClass, btnGhost, btnPrimary } from '../components/ui'
import { apiDelete, apiGet, apiPost, apiPut } from '../lib/api'
import { sortRows } from '../lib/masters'

// Halaman CRUD satu data master. page dari navigation.js, master dari masters.js.
export default function MasterPage({ page, master }) {
  const { endpoint, noun, fields, columns, sortBy } = master
  const [rows, setRows] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState(null) // null | {} (baru) | baris
  const [deleting, setDeleting] = useState(null)
  const [deleteState, setDeleteState] = useState({ busy: false, error: '' })

  const load = useCallback(() => {
    setLoadError('')
    setRows(null)
    apiGet(endpoint)
      .then((data) => setRows(Array.isArray(data) ? data : []))
      .catch((err) => setLoadError(err.message))
  }, [endpoint])

  useEffect(load, [load])

  async function save(body) {
    const saved = editing.id ? await apiPut(`${endpoint}/${editing.id}`, body) : await apiPost(endpoint, body)
    setRows((list) => sortRows([...list.filter((r) => r.id !== saved.id), saved], sortBy))
    setEditing(null)
    setNotice(`${page.label} disimpan.`)
  }

  async function remove() {
    setDeleteState({ busy: true, error: '' })
    try {
      await apiDelete(`${endpoint}/${deleting.id}`)
      setRows((list) => list.filter((r) => r.id !== deleting.id))
      setDeleting(null)
      setNotice(`${page.label} dihapus.`)
    } catch (err) {
      setDeleteState({ busy: false, error: err.message })
    }
  }

  function askDelete(row) {
    setDeleteState({ busy: false, error: '' })
    setDeleting(row)
  }

  const closeForm = useCallback(() => setEditing(null), [])
  const closeDelete = useCallback(() => setDeleting(null), [])

  return (
    <section className="max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-wide text-kertas md:text-5xl">{page.label}</h1>
          <p className="mt-3 max-w-prose text-kabut">{page.desc}</p>
        </div>
        <button type="button" onClick={() => setEditing({})} className={`${btnPrimary} inline-flex items-center gap-2`}>
          <Plus aria-hidden="true" className="size-4" strokeWidth={2.5} />
          Tambah {noun}
        </button>
      </header>

      <p role="status" className="mt-6 min-h-6 text-sm text-lentera">{rows === null && !loadError ? 'Memuat…' : notice}</p>

      <div className="mt-2">
        {loadError && (
          <div role="alert" className={`${alertClass} flex flex-wrap items-center justify-between gap-3`}>
            <span>Gagal memuat data: {loadError}</span>
            <button type="button" onClick={load} className={btnGhost}>Coba lagi</button>
          </div>
        )}
        {rows?.length === 0 && (
          <div className="rounded-lg border border-dashed border-malam-3 p-8 text-center">
            <p className="text-kertas">Belum ada {noun}.</p>
            <p className="mt-1 text-sm text-kabut">Tekan “Tambah {noun}” untuk membuat yang pertama.</p>
          </div>
        )}
        {rows?.length > 0 && <MasterTable columns={columns} rows={rows} onEdit={setEditing} onDelete={askDelete} />}
      </div>

      {editing && (
        <Dialog title={`${editing.id ? 'Ubah' : 'Tambah'} ${noun}`} onClose={closeForm}>
          <MasterForm fields={fields} item={editing} onSubmit={save} onCancel={closeForm} />
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog title={`Hapus ${noun}?`} message={`“${deleting.name}” akan dihapus permanen.`}
          busy={deleteState.busy} error={deleteState.error} onConfirm={remove} onClose={closeDelete} />
      )}
    </section>
  )
}
