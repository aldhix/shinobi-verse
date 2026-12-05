# F07 Pergerakan otomatis menghindari penghalang — plan

**Kriteria terima**
- ☐ Menu Dunia: setelah diam sebentar, avatar berjalan ke tempat yang lebih jauh (sampai ±10 petak), tidak hanya mondar-mandir 1–3 petak.
- ☐ Saat berjalan, avatar memutari bangunan, pohon, dan sungai (menyeberang hanya lewat jembatan); tidak pernah menembus penghalang.
- ☐ Dua avatar tidak pernah berdiri/berjalan di petak yang sama; avatar yang jalannya terhalang menunggu sebentar lalu mencari jalan lain atau diam.
- ☐ Animasi idle/jalan, arah hadap, dan label nama tetap seperti F06; tidak ada error di konsol dengan 0 atau banyak shinobi.

**Task**
1. `src/world/pathfind.js`: `findPath(from, to, blocked)` (BFS 4 arah) + `reachableTiles(from, maxDist, blocked)`. Test: jalur memutari objek, menyeberang lewat jembatan, tujuan tak terjangkau → `null`. (20 mnt)
2. `src/world/walker.js`: tujuan acak terjangkau ≤10 petak, ikuti jalur petak demi petak; opsi `isOccupied`. Test: semua petak jalur `!isBlocked`, sampai tujuan, terhalang → tunggu → cari ulang/idle. (25 mnt)
3. `src/world/avatars.js`: penanda petak terisi (petak sekarang + petak tujuan langkah) dibagi ke semua walker. Test: banyak avatar diupdate lama → tidak ada dua avatar di petak sama. (20 mnt)
