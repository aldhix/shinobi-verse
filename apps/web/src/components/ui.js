// Kelas Tailwind bersama agar tombol/isian seragam di semua halaman.
export const inputClass =
  'w-full rounded-md border border-malam-3 bg-malam px-3 py-2 text-kertas focus:border-bara focus:outline-none aria-[invalid=true]:border-red-400'
export const btnPrimary =
  'rounded-md bg-bara px-4 py-2 font-bold text-malam hover:bg-bara-terang disabled:opacity-60'
export const btnGhost =
  'rounded-md border border-malam-3 px-4 py-2 text-kertas hover:border-kabut disabled:opacity-60'
export const btnDanger =
  'rounded-md bg-red-500 px-4 py-2 font-bold text-malam hover:bg-red-400 disabled:opacity-60'
export const alertClass = 'rounded-md bg-red-950 px-3 py-2 text-sm text-red-300'
export const iconBtn = 'rounded-md p-2 text-kabut hover:bg-malam-3 hover:text-kertas'
// Bingkai halaman Dunia: setinggi layar (HP: dikurangi bar atas 4rem + garis 1px).
export const worldFrame = 'relative h-[calc(100dvh-4rem-1px)] overflow-hidden bg-malam md:h-dvh'
