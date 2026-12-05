import { useCallback, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Dialog from '../components/Dialog'
import ListStatus from '../components/ListStatus'
import MasterForm from '../components/MasterForm'
import MasterTable from '../components/MasterTable'
import PageHeader from '../components/PageHeader'
import useCrudList from '../hooks/useCrudList'
import { apiPost, apiPut } from '../lib/api'

// Halaman CRUD satu data master. page dari navigation.js, master dari masters.js.
export default function MasterPage({ page, master }) {
  const { endpoint, noun, fields, columns, sortBy } = master
  const list = useCrudList(endpoint, { label: page.label, sortBy })
  const [editing, setEditing] = useState(null) // null | {} (baru) | baris

  async function save(body) {
    const row = editing.id ? await apiPut(`${endpoint}/${editing.id}`, body) : await apiPost(endpoint, body)
    list.saved(row)
    setEditing(null)
  }

  const closeForm = useCallback(() => setEditing(null), [])

  return (
    <section className="max-w-5xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader page={page} noun={noun} onAdd={() => setEditing({})} />
      <ListStatus list={list} noun={noun} />
      {list.rows?.length > 0 && (
        <div className="mt-2">
          <MasterTable columns={columns} rows={list.rows} onEdit={setEditing} onDelete={list.askDelete} />
        </div>
      )}

      {editing && (
        <Dialog title={`${editing.id ? 'Ubah' : 'Tambah'} ${noun}`} onClose={closeForm}>
          <MasterForm fields={fields} item={editing} onSubmit={save} onCancel={closeForm} />
        </Dialog>
      )}
      {list.deleting && (
        <ConfirmDialog title={`Hapus ${noun}?`} message={`“${list.deleting.name}” akan dihapus permanen.`}
          busy={list.deleteState.busy} error={list.deleteState.error} onConfirm={list.remove} onClose={list.closeDelete} />
      )}
    </section>
  )
}
