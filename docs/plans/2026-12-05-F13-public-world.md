# F13 Dunia publik — plan

Desain: `/` = Dunia publik tanpa login (kartu profil baca-saja tanpa bio, panel ringkasan, tombol "Masuk admin"); `/login`; `/admin` = dashboard ringkasan + menu Shinobi & master. Menu Dunia (dan ubah/hapus dari peta) dihapus dari admin. API publik `GET /api/public/shinobis` + `GET /api/public/stats`, dibatasi 120 permintaan/menit per IP.

**Kriteria terima**
- ☐ Tanpa login, `/` menampilkan peta, avatar, dan ringkasan; klik avatar → kartu profil tanpa bio dan tanpa tombol ubah/hapus.
- ☐ `/api/public/shinobis` tidak mengirim bio; endpoint admin tetap wajib login.
- ☐ "Masuk admin" → login → `/admin` (dashboard ringkasan); keluar → kembali ke `/`.
- ☐ `/admin/...` tanpa login → diarahkan ke halaman login; menu admin tanpa Dunia.
- ☐ Ubah data di admin → Dunia publik ikut berubah ≤ ±10 detik.

**Task**
1. API: `PublicShinobiResource`, route publik + rate limiter `public` — test `tests/Feature/PublicWorldTest.php`.
2. Web: hook sync/stats menerima endpoint; `ProfilePanel` tanpa aksi bila tak diberi `onEdit/onDelete` — test hook + panel.
3. Web: routing `/`, `/login`, `/admin/*`, `navigation.js` tanpa Dunia, hapus `WorldProfile` — test `App.test.jsx`.
4. Web: `PublicWorldPage` (dari WorldPage) + header "Masuk admin" — test halaman.
5. Web: `DashboardPage` admin (ringkasan besar) — test halaman.
