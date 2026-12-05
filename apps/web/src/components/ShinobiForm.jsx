import { useEffect, useState } from 'react'
import { apiGet } from '../lib/api'
import { fieldError, toFormData } from '../lib/shinobi'
import FormField from './FormField'
import ShinobiPhotoField from './ShinobiPhotoField'
import { alertClass, btnGhost, btnPrimary, inputClass } from './ui'

const OPTION_ENDPOINTS = ['villages', 'clans', 'ranks', 'elements']
const idOf = (v) => (v == null ? '' : String(v))

// Form tambah/ubah shinobi. onSubmit(FormData) menyimpan; onRemovePhoto() menghapus foto tersimpan.
export default function ShinobiForm({ item, onSubmit, onRemovePhoto, onCancel }) {
  const [opts, setOpts] = useState(null)
  const [values, setValues] = useState(() => ({
    name: item.name ?? '',
    village_id: idOf(item.village?.id),
    clan_id: idOf(item.clan?.id),
    rank_id: idOf(item.rank?.id),
    element_ids: item.elements?.map((e) => e.id) ?? [],
    signature_jutsu: item.signature_jutsu ?? '',
    bio: item.bio ?? '',
  }))
  const [savedUrl, setSavedUrl] = useState(item.photo_url ?? null)
  const [photo, setPhoto] = useState(null)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    Promise.all(OPTION_ENDPOINTS.map((e) => apiGet(`/${e}`)))
      .then(([villages, clans, ranks, elements]) => setOpts({ villages, clans, ranks, elements }))
      .catch((err) => setMessage(`Gagal memuat pilihan: ${err.message}`))
  }, [])

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))
  const clans = opts?.clans.filter((c) => idOf(c.village_id) === values.village_id) ?? []

  function setVillage(villageId) {
    setValues((v) => {
      const keepClan = opts?.clans.some((c) => idOf(c.id) === v.clan_id && idOf(c.village_id) === villageId)
      return { ...v, village_id: villageId, clan_id: keepClan ? v.clan_id : '' }
    })
  }

  function toggleElement(id) {
    set('element_ids', values.element_ids.includes(id) ? values.element_ids.filter((x) => x !== id) : [...values.element_ids, id])
  }

  async function removeSavedPhoto() {
    await onRemovePhoto()
    setSavedUrl(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    setMessage('')
    try {
      await onSubmit(toFormData(values, photo, Boolean(item.id)))
    } catch (err) {
      setErrors(err.data?.errors || {})
      if (!err.data?.errors) setMessage(err.message)
      setBusy(false)
    }
  }

  const err = (name) => fieldError(errors, name)
  const input = (name) => (aria) => (
    <input type="text" {...aria} value={values[name]} onChange={(e) => set(name, e.target.value)} className={inputClass} />
  )
  const select = (name, list, placeholder, onChange = (v) => set(name, v)) => (aria) => (
    <select {...aria} value={values[name]} onChange={(e) => onChange(e.target.value)} disabled={!opts} className={inputClass}>
      <option value="">{opts ? placeholder : 'Memuat…'}</option>
      {list?.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </select>
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <ShinobiPhotoField savedUrl={savedUrl} file={photo} onFile={setPhoto} error={err('photo')}
        onRemoveSaved={item.id ? removeSavedPhoto : null} />
      <FormField label="Nama" error={err('name')}>{input('name')}</FormField>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField label="Desa" error={err('village_id')}>{select('village_id', opts?.villages, 'Pilih desa…', setVillage)}</FormField>
        <FormField label="Klan (opsional)" error={err('clan_id')}>
          {select('clan_id', clans, values.village_id ? 'Tanpa klan' : 'Pilih desa dulu')}
        </FormField>
        <FormField label="Peringkat" error={err('rank_id')}>{select('rank_id', opts?.ranks, 'Pilih peringkat…')}</FormField>
      </div>
      <fieldset className="space-y-2">
        <legend className="text-sm text-kertas/80">Elemen chakra</legend>
        <div className="flex flex-wrap gap-2">
          {opts?.elements.map((el) => (
            <label key={el.id} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-malam-3 px-3 py-1 text-sm has-[:checked]:border-kertas has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-lentera">
              <input type="checkbox" className="sr-only" checked={values.element_ids.includes(el.id)} onChange={() => toggleElement(el.id)} />
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: el.color }} />
              {el.name}
            </label>
          ))}
          {opts?.elements.length === 0 && <p className="text-sm text-kabut">Belum ada data elemen.</p>}
        </div>
        {err('element_ids') && <p className="text-sm text-red-300">{err('element_ids')}</p>}
      </fieldset>
      <FormField label="Jurus andalan (opsional)" error={err('signature_jutsu')}>{input('signature_jutsu')}</FormField>
      <FormField label="Bio singkat (opsional)" error={err('bio')}>
        {(aria) => <textarea rows={3} {...aria} value={values.bio} onChange={(e) => set('bio', e.target.value)} className={inputClass} />}
      </FormField>
      {message && <p role="alert" className={alertClass}>{message}</p>}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" data-close onClick={onCancel} className={btnGhost}>Batal</button>
        <button type="submit" disabled={busy} className={btnPrimary}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
      </div>
    </form>
  )
}
