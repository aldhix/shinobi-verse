import { useEffect, useId, useState } from 'react'
import { apiGet } from '../lib/api'
import { alertClass, btnGhost, btnPrimary, inputClass } from './ui'

const toNumber = (v) => (v === '' ? null : Number(v))

// Form tambah/ubah data master dari konfigurasi masters.js.
export default function MasterForm({ fields, item, onSubmit, onCancel }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, item?.[f.name] ?? f.initial ?? ''])),
  )
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setErrors({})
    setMessage('')
    const body = { ...values }
    fields.filter((f) => f.type === 'number' || f.type === 'select').forEach((f) => (body[f.name] = toNumber(body[f.name])))
    try {
      await onSubmit(body)
    } catch (err) {
      setErrors(err.data?.errors || {})
      if (!err.data?.errors) setMessage(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {fields.map((f) => (
        <Field key={f.name} field={f} value={values[f.name]} error={errors[f.name]?.[0]} onChange={(v) => set(f.name, v)} />
      ))}
      {message && <p role="alert" className={alertClass}>{message}</p>}
      <div className="flex justify-end gap-3 pt-2">
        <button type="button" data-close onClick={onCancel} className={btnGhost}>Batal</button>
        <button type="submit" disabled={busy} className={btnPrimary}>{busy ? 'Menyimpan…' : 'Simpan'}</button>
      </div>
    </form>
  )
}

function Field({ field, value, error, onChange }) {
  const id = useId()
  const props = {
    id,
    value: value ?? '',
    onChange: (e) => onChange(e.target.value),
    required: field.required,
    maxLength: field.maxLength,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': error ? `${id}-err` : undefined,
    className: inputClass,
  }

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm text-kertas/80">{field.label}</label>
      <Control field={field} props={props} value={value} onChange={onChange} />
      {error && <p id={`${id}-err`} className="text-sm text-red-300">{error}</p>}
    </div>
  )
}

function Control({ field, props, value, onChange }) {
  if (field.type === 'textarea') return <textarea rows={3} {...props} />
  if (field.type === 'number') return <input type="number" min={field.min} max={field.max} {...props} />
  if (field.type === 'select') return <SelectControl field={field} props={props} />
  if (field.type === 'color') {
    const valid = /^#[0-9a-f]{6}$/i.test(value || '')
    return (
      <div className="flex gap-2">
        <input type="color" aria-label="Pilih warna" value={valid ? value : '#000000'}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-malam-3 bg-malam p-1" />
        <input type="text" placeholder="#2E86DE" {...props} />
      </div>
    )
  }
  return <input type="text" {...props} />
}

function SelectControl({ field, props }) {
  const [options, setOptions] = useState(null)
  useEffect(() => {
    apiGet(field.options).then(setOptions).catch(() => setOptions([]))
  }, [field.options])

  return (
    <select {...props} disabled={!options}>
      <option value="">{options ? `Pilih ${field.label.toLowerCase()}…` : 'Memuat…'}</option>
      {options?.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
    </select>
  )
}
