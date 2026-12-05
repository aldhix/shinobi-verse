# F09 Kartu profil interaktif (panel kanan, avatar disorot, ubah di Dunia)
Kriteria terima:
☐ Klik avatar → panel kanan (HP: dari bawah) berisi foto, peringkat, nama, klan/desa, jurus, elemen; seret kamera tidak membuka panel.
☐ Avatar terpilih berhenti jalan + cincin sorot; tutup (✕, Esc, klik area kosong) → avatar jalan lagi.
☐ Ubah → form dialog di Dunia; simpan → isi panel, label & warna jubah berubah tanpa refresh.
☐ Hapus → konfirmasi → avatar hilang dengan asap, panel tertutup; batal → tidak terjadi apa-apa.
☐ Shinobi terpilih dihapus dari tab lain → panel tertutup sendiri.
Task:
1. `src/world/picker.js`: klik vs seret (< 5 px) + raycast ke avatar → id — test `picker.test.js`.
2. `avatars.js`: `select(id)` (berhenti + cincin sorot), `pick` id dari mesh; `createWorld` ekspos `onPick`/`select` — test `avatars.test.js`.
3. `useShinobiSync` kembalikan `{ problem, list }`; `components/ProfilePanel.jsx` (pakai ulang isi kartu) — test komponen.
4. `WorldPage.jsx`: panel + ShinobiForm dialog + ConfirmDialog, simpan/hapus + notifyChange — test halaman.
