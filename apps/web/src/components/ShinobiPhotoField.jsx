import { useEffect, useId, useMemo, useState } from 'react'
import { photoError } from '../lib/shinobi'
import { btnGhost } from './ui'

// Pilih foto + pratinjau. Foto tersimpan bisa dihapus langsung (onRemoveSaved).
export default function ShinobiPhotoField({ savedUrl, file, onFile, onRemoveSaved, error }) {
  const id = useId()
  const [localError, setLocalError] = useState('')
  const [busy, setBusy] = useState(false)

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file])
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview])

  function choose(e) {
    const picked = e.target.files?.[0]
    e.target.value = ''
    if (!picked) return
    const msg = photoError(picked)
    setLocalError(msg)
    onFile(msg ? null : picked)
  }

  async function removeSaved() {
    setBusy(true)
    setLocalError('')
    try {
      await onRemoveSaved()
    } catch (err) {
      setLocalError(err.message)
    }
    setBusy(false)
  }

  const shown = preview || savedUrl
  const message = localError || error
  return (
    <div className="flex items-start gap-4">
      <div className="grid aspect-[4/5] w-24 shrink-0 place-items-center overflow-hidden rounded-md border border-dashed border-malam-3 bg-malam text-xs text-kabut">
        {shown ? <img src={shown} alt="Pratinjau foto" className="size-full object-cover" /> : 'Belum ada foto'}
      </div>
      <div className="min-w-0 space-y-2">
        <label htmlFor={id} className="block text-sm text-kertas/80">Foto</label>
        <input id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose}
          aria-invalid={message ? 'true' : undefined} aria-describedby={`${id}-hint`}
          className="block w-full text-sm text-kabut file:mr-3 file:rounded-md file:border-0 file:bg-malam-3 file:px-3 file:py-2 file:text-kertas hover:file:bg-kabut/40" />
        <p id={`${id}-hint`} className={`text-sm ${message ? 'text-red-300' : 'text-kabut'}`}>
          {message || 'JPG, PNG, atau WebP, maks. 2 MB.'}
        </p>
        {file && <button type="button" onClick={() => onFile(null)} className={btnGhost}>Batalkan foto baru</button>}
        {!file && savedUrl && onRemoveSaved && (
          <button type="button" onClick={removeSaved} disabled={busy} className={btnGhost}>
            {busy ? 'Menghapus…' : 'Hapus foto'}
          </button>
        )}
      </div>
    </div>
  )
}
