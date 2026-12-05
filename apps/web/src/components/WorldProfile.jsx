import { useCallback, useState } from 'react'
import ConfirmDialog from './ConfirmDialog'
import Dialog from './Dialog'
import ProfilePanel from './ProfilePanel'
import ShinobiForm from './ShinobiForm'
import { apiDelete, apiPost } from '../lib/api'
import { notifyChange } from '../lib/sync'

const ENDPOINT = '/shinobis'

// Kartu profil di Dunia + form ubah + konfirmasi hapus.
// Setelah tersimpan/terhapus: tab lain dikabari dan onChanged() memuat ulang dunia di tab ini.
export default function WorldProfile({ shinobi, onClose, onChanged }) {
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteState, setDeleteState] = useState({ busy: false, error: '' })

  function changed() {
    notifyChange(ENDPOINT)
    onChanged()
  }

  async function save(form) {
    await apiPost(`${ENDPOINT}/${shinobi.id}`, form)
    changed()
    setEditing(false)
  }

  async function removePhoto() {
    await apiDelete(`${ENDPOINT}/${shinobi.id}/photo`)
    changed()
  }

  function askDelete() {
    setDeleteState({ busy: false, error: '' })
    setDeleting(true)
  }

  async function remove() {
    setDeleteState({ busy: true, error: '' })
    try {
      await apiDelete(`${ENDPOINT}/${shinobi.id}`)
      changed()
      onClose()
    } catch (err) {
      setDeleteState({ busy: false, error: err.message })
    }
  }

  const closeForm = useCallback(() => setEditing(false), [])
  const closeDelete = useCallback(() => setDeleting(false), [])

  return (
    <>
      <ProfilePanel shinobi={shinobi} onClose={onClose} onEdit={() => setEditing(true)} onDelete={askDelete}
        escape={!editing && !deleting} />
      {editing && (
        <Dialog wide title="Ubah shinobi" onClose={closeForm}>
          <ShinobiForm item={shinobi} onSubmit={save} onRemovePhoto={removePhoto} onCancel={closeForm} />
        </Dialog>
      )}
      {deleting && (
        <ConfirmDialog title="Hapus shinobi?" message={`“${shinobi.name}” beserta fotonya akan dihapus permanen.`}
          busy={deleteState.busy} error={deleteState.error} onConfirm={remove} onClose={closeDelete} />
      )}
    </>
  )
}
