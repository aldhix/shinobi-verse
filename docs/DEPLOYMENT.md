# Deployment

Diisi Claude per project. Owner yang menjalankan; Claude tidak pernah deploy.

Satu-satunya catatan deploy per aplikasi (platform + URL). Staging = push branch staging, production = push `production`.

| Aplikasi | Platform | URL staging | URL production |
|---|---|---|---|
| web | Cloudflare Pages | _(isi setelah dibuat)_ | _(isi setelah dibuat)_ |
| api | Laravel Cloud | _(isi setelah dibuat)_ | _(isi setelah dibuat)_ |

## Alamat dan variabel

Topologi web + API (A satu domain / B dua layanan): dicatat di `docs/KEPUTUSAN.md`.

Satu-satunya daftar variabel project. Setiap variabel baru: tambah di `.env.example` app + satu baris di sini.

| Variabel | App | Secret? | Diisi di (staging/production) | Staging | Production |
|---|---|---|---|---|---|
| `VITE_API_URL` | web | tidak (publik) | Cloudflare Pages → Variables | URL API staging | URL API production |
| `CORS_ALLOWED_ORIGINS` | api | tidak | Laravel Cloud → Environment variables | URL web staging | URL web production |
| `ADMIN_NAME`, `ADMIN_EMAIL` | api | tidak | Laravel Cloud → Environment variables (lalu jalankan `php artisan db:seed --force`) | email admin staging | email admin production |
| `ADMIN_PASSWORD` | api | **ya** | Laravel Cloud → Environment variables | _(jangan ditulis)_ | _(jangan ditulis)_ |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` | api | tidak | Laravel Cloud (otomatis dari database MySQL) | otomatis | otomatis |
| `DB_PASSWORD` | api | **ya** | Laravel Cloud (otomatis) | _(jangan ditulis)_ | _(jangan ditulis)_ |
| `APP_KEY` | api | **ya** | Laravel Cloud (otomatis) | _(jangan ditulis)_ | _(jangan ditulis)_ |
| `SHINOBI_DISK` | api | tidak | Laravel Cloud → Environment variables | `s3` | `s3` |
| `AWS_BUCKET`, `AWS_DEFAULT_REGION`, `AWS_URL`, `AWS_ENDPOINT`, `AWS_USE_PATH_STYLE_ENDPOINT`, `AWS_ACCESS_KEY_ID` | api | tidak | Laravel Cloud (otomatis dari bucket yang di-attach, disk `s3`) | otomatis | otomatis |
| `AWS_SECRET_ACCESS_KEY` | api | **ya** | Laravel Cloud (otomatis dari bucket) | _(jangan ditulis)_ | _(jangan ditulis)_ |

Lokal: `.env` di folder app, dibuat owner sekali: `cp .env.example .env` (lalu isi nilainya). Nilai secret tidak pernah ditulis di sini atau di repo.

## Langkah manual (bila ada)

Tulis hanya langkah yang tidak otomatis, mis. migrasi database sekali jalan.
Format: langkah bernomor, perintah siap salin, hasil yang benar.

Setup staging: lihat `docs/kit/STAGING.md`.

### Bucket foto shinobi (F11, sekali per environment)

Foto lokal tetap di disk `public`. Staging dan production memakai bucket Laravel Cloud (berbasis Cloudflare R2), satu bucket per environment.

1. Laravel Cloud → **Resources / Object Storage** → **Create bucket**.
   - Nama: `shinobi-staging` (production: `shinobi-production`).
   - Visibility: **Public** (foto tampil di dunia publik tanpa login).
2. Buka environment (staging / production) → **Attach** bucket tadi.
   - Disk name: `s3`.
   - Hasil benar: variabel `AWS_*` terisi otomatis (tidak perlu diketik).
3. Environment variables → isi `SHINOBI_DISK=s3` → **Save** → **Deploy** ulang.
4. Cek: login admin → ubah satu shinobi → unggah foto → foto tampil. Klik kanan foto → buka di tab baru: alamatnya domain bucket (bukan `/storage/...`).

Catatan: foto lama yang terunggah sebelum langkah ini (di disk `public` server) tidak ikut pindah. Unggah ulang bila perlu.
