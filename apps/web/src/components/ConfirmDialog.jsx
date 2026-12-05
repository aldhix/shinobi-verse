import Dialog from './Dialog'
import { alertClass, btnDanger, btnGhost } from './ui'

export default function ConfirmDialog({ title, message, error, busy, onConfirm, onClose }) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p className="text-kabut">{message}</p>
      {error && <p role="alert" className={`mt-4 ${alertClass}`}>{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" data-close onClick={onClose} className={btnGhost}>Batal</button>
        <button type="button" onClick={onConfirm} disabled={busy} className={btnDanger}>
          {busy ? 'Menghapus…' : 'Hapus'}
        </button>
      </div>
    </Dialog>
  )
}
