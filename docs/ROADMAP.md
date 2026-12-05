# Roadmap

Daftar fitur dari analisis PRD/ide. Diisi Claude, satu baris per fitur, urut prioritas.
- No: `F00` = setup project (selalu baris pertama); fitur aplikasi `F01`, `F02`, …; subfitur `F01a`, `F01b`, …
- Status: `belum` → `sedang` (branch dibuat) → `UAT lokal` (siap diuji owner) → `staging` → `rilis`. `staging`/`rilis` diisi otomatis oleh `scripts/promote.sh`.

| No | Fitur | Estimasi | Status | Branch |
|---|---|---|---|---|
| F00 | Setup project: app `api` (Laravel) + `web` (React+Vite+Tailwind+Three.js), PROJECT.yaml, README, topologi deploy | ±40 menit | staging | feat/F00-setup |
| F01 | Autentikasi: login & logout (API token + halaman login) | ±45 menit | staging | feat/F01-auth |
| F02 | Shell UI bertema shinobi: layout, navigasi, tipografi, ikon | ±60 menit | staging | feat/F02-shell-ui |
| F03 | CRUD data master: desa, klan, peringkat ninja, elemen chakra | ±60 menit | staging | feat/F03-data-master |
| F04 | CRUD shinobi + upload/ganti/hapus foto (disk lokal; relasi ke data master) | ±75 menit | staging | feat/F04-shinobi |
| F05 | Virtual World: map 3D isometrik low-poly bertema desa ninja + kamera zoom/rotasi/geser | ±90 menit | staging | feat/F05-virtual-world |
| F06 | Avatar shinobi: 1 avatar per data, animasi jalan & idle, label nama mengikuti avatar | ±75 menit | staging | feat/F06-avatar |
| F07 | Pergerakan otomatis avatar menghindari bangunan, pohon, penghalang | ±60 menit | staging | feat/F07-avoid-obstacles |
| F08 | Sinkronisasi data ↔ dunia virtual tanpa refresh (tambah/ubah/hapus) | ±45 menit | staging | feat/F08-sync-world |
| F09 | Kartu profil interaktif: klik avatar → foto, info lengkap, edit, hapus + konfirmasi | ±45 menit | staging | feat/F09-profile-card |
| F10 | Dashboard: total shinobi/desa/klan, statistik per peringkat, world sebagai tampilan utama | ±45 menit | staging | feat/F10-dashboard |
| F13 | Dunia publik di halaman home (`/`, tanpa login, kartu profil baca-saja, ringkasan); admin pindah ke `/admin` dengan dashboard ringkasan, menu Dunia dihapus dari admin | ±75 menit | staging | feat/F13-public-world |
| F11 | Storage per environment: Cloudflare R2 (staging/production) + dokumen deploy | ±30 menit | UAT lokal | feat/F11-storage-r2 |
| F12 | Sinkronisasi realtime via WebSocket (Laravel Reverb): broadcast perubahan data, Echo di web, polling jadi cadangan | ±75 menit | batal | |
