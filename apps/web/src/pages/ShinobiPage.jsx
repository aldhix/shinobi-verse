import { Search } from 'lucide-react'
import { useCallback, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import Dialog from '../components/Dialog'
import ListStatus from '../components/ListStatus'
import PageHeader from '../components/PageHeader'
import ShinobiCard from '../components/ShinobiCard'
import ShinobiForm from '../components/ShinobiForm'
import { inputClass } from '../components/ui'
import useCrudList from '../hooks/useCrudList'
import { apiDelete, apiPost } from '../lib/api'
import { matchesName } from '../lib/shinobi'

const NOUN = 'shinobi'

// Daftar shinobi sebagai grid kartu + cari nama + form dialog.
export default function ShinobiPage({ page }) {
  const list = useCrudList('/shinobis', { label: page.label })
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null) // null | {} (baru) | baris

  async function save(form) {
    list.saved(await apiPost(editing.id ? `/shinobis/${editing.id}` : '/shinobis', form))
    setEditing(null)
  }

  async function removePhoto() {
    list.upsert(await apiDelete(`/shinobis/${editing.id}/photo`))
  }

  const closeForm = useCallback(() => setEditing(null), [])
  const shown = list.rows?.filter((s) => matchesName(s, query)) ?? []

  return (
    <section className="max-w-6xl px-6 py-10 md:px-10 md:py-14">
      <PageHeader page={page} noun={NOUN} onAdd={() => setEditing({})}>
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-kabut" />
          <input type="search" aria-label="Cari nama" placeholder="Cari nama…" value={query}
            onChange={(e) => setQuery(e.target.value)} className={`${inputClass} w-56 pl-9`} />
        </div>
      </PageHeader>
      <ListStatus list={list} noun={NOUN} />

      {list.rows?.length > 0 && shown.length === 0 && (
        <p className="mt-2 text-kabut">Tidak ada shinobi bernama “{query}”.</p>
      )}
      {shown.length > 0 && (
        <div className="mt-2 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((s) => <ShinobiCard key={s.id} shinobi={s} onEdit={setEditing} onDelete={list.askDelete} />)}
        </div>
      )}

      {editing && (
        <Dialog wide title={`${editing.id ? 'Ubah' : 'Tambah'} ${NOUN}`} onClose={closeForm}>
          <ShinobiForm item={editing} onSubmit={save} onRemovePhoto={removePhoto} onCancel={closeForm} />
        </Dialog>
      )}
      {list.deleting && (
        <ConfirmDialog title={`Hapus ${NOUN}?`} message={`“${list.deleting.name}” beserta fotonya akan dihapus permanen.`}
          busy={list.deleteState.busy} error={list.deleteState.error} onConfirm={list.remove} onClose={list.closeDelete} />
      )}
    </section>
  )
}
