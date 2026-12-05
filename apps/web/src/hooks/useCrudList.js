import { useCallback, useEffect, useState } from 'react'
import { apiDelete, apiGet } from '../lib/api'
import { sortRows } from '../lib/masters'

// Status daftar CRUD bersama: muat, sisipkan/ganti baris, konfirmasi + hapus.
export default function useCrudList(endpoint, { label, sortBy } = {}) {
  const [rows, setRows] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [notice, setNotice] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [deleteState, setDeleteState] = useState({ busy: false, error: '' })

  const fetchRows = useCallback(
    () =>
      apiGet(endpoint)
        .then((data) => setRows(Array.isArray(data) ? data : []))
        .catch((err) => setLoadError(err.message)),
    [endpoint],
  )

  useEffect(() => {
    fetchRows()
  }, [fetchRows])

  // Coba lagi (dari tombol): kosongkan status lalu muat ulang.
  function load() {
    setLoadError('')
    setRows(null)
    fetchRows()
  }

  const upsert = useCallback(
    (row) => setRows((list) => sortRows([...(list || []).filter((r) => r.id !== row.id), row], sortBy)),
    [sortBy],
  )

  function saved(row) {
    upsert(row)
    setNotice(`${label} disimpan.`)
  }

  function askDelete(row) {
    setDeleteState({ busy: false, error: '' })
    setDeleting(row)
  }

  const closeDelete = useCallback(() => setDeleting(null), [])

  async function remove() {
    setDeleteState({ busy: true, error: '' })
    try {
      await apiDelete(`${endpoint}/${deleting.id}`)
      setRows((list) => list.filter((r) => r.id !== deleting.id))
      setDeleting(null)
      setNotice(`${label} dihapus.`)
    } catch (err) {
      setDeleteState({ busy: false, error: err.message })
    }
  }

  return { rows, loadError, load, notice, upsert, saved, deleting, deleteState, askDelete, closeDelete, remove }
}
