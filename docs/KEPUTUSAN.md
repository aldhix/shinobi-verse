# Keputusan project
- Pengguna: hanya admin login; akun dibuat lewat seeder, tanpa halaman daftar.
- Database: MySQL (lokal, staging, production); test otomatis pakai SQLite in-memory.
- Sinkronisasi world: browser pengubah update langsung + polling ±10 detik untuk tab lain; tanpa WebSocket.
- Elemen chakra: shinobi bisa punya beberapa elemen (relasi many-to-many). Jurus andalan: teks bebas.
- Aset 3D: low-poly prosedural dari kode (tanpa file model luar), gaya orisinal terinspirasi desa ninja.
- Topologi deploy: B (dua layanan) — web di Cloudflare Pages (`VITE_API_URL`), API di Laravel Cloud (`CORS_ALLOWED_ORIGINS`).
- Aset berat (mis. font): boleh dari CDN/online (mis. Google Fonts) daripada dibundel ke aplikasi.
