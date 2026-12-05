import { alertClass, btnGhost } from './ui'

// Baris status (memuat/pesan), error muat + coba lagi, dan ajakan saat kosong.
export default function ListStatus({ list, noun }) {
  const { rows, loadError, load, notice } = list
  return (
    <>
      <p role="status" className="mt-6 min-h-6 text-sm text-lentera">{rows === null && !loadError ? 'Memuat…' : notice}</p>
      {loadError && (
        <div role="alert" className={`${alertClass} mt-2 flex flex-wrap items-center justify-between gap-3`}>
          <span>Gagal memuat data: {loadError}</span>
          <button type="button" onClick={load} className={btnGhost}>Coba lagi</button>
        </div>
      )}
      {rows?.length === 0 && (
        <div className="mt-2 rounded-lg border border-dashed border-malam-3 p-8 text-center">
          <p className="text-kertas">Belum ada {noun}.</p>
          <p className="mt-1 text-sm text-kabut">Tekan “Tambah {noun}” untuk membuat yang pertama.</p>
        </div>
      )}
    </>
  )
}
