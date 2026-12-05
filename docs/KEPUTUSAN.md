# Keputusan project
- Pengguna: hanya admin login; akun dibuat lewat seeder, tanpa halaman daftar.
- Database: MySQL (staging/production); test otomatis pakai SQLite in-memory.
- Sinkronisasi world: browser pengubah update langsung + polling ±10 detik untuk tab lain; tanpa WebSocket.
- Elemen chakra: shinobi bisa punya beberapa elemen (relasi many-to-many). Jurus andalan: teks bebas.
- Aset 3D: low-poly prosedural dari kode (tanpa file model luar), gaya orisinal terinspirasi desa ninja.
