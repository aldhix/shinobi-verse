# F05 Virtual World — plan

**Kriteria terima**
- ☐ Menu Dunia menampilkan peta desa 3D low-poly saat senja, sudut isometrik: gerbang, menara, rumah, pohon, sungai + jembatan, alun-alun, lentera menyala.
- ☐ Seret = putar, klik kanan/dua jari = geser, scroll/cubit = zoom; sudut & zoom dibatasi (tidak tembus tanah, tidak keluar jauh dari peta).
- ☐ Tombol ＋ / − / putar / reset berfungsi, bisa dipakai dengan keyboard, ada label.
- ☐ Selama memuat tampil "Menyiapkan desa…"; browser tanpa WebGL tampil pesan jelas dan menu lain tetap jalan.
- ☐ Ubah ukuran jendela → peta menyesuaikan tanpa gepeng; pindah menu lalu kembali ke Dunia tanpa error.

**Task**
1. `src/world/layout.js`: grid 24×24, daftar objek (jenis, posisi, rotasi), `isBlocked(x, z)` untuk F07. Test: objek di dalam grid, tidak saling tumpang, sungai hanya bisa dilewati di jembatan. (20 mnt)
2. `src/world/models.js` (rumah, menara, gerbang, pohon, lentera, jembatan, tanah, sungai) + `src/world/buildScene.js` (cahaya senja, kabut). Test: jumlah objek scene sesuai layout, `dispose` membersihkan geometri. (30 mnt)
3. `src/world/cameraRig.js`: OrbitControls + batas sudut/zoom/geser, `zoomBy`/`rotateBy`/`reset`. Test: batas & reset. (20 mnt)
4. `WorldPage` + `WorldControls` (rute `/dunia` lazy-load agar three.js tidak membebani halaman lain), cek WebGL, resize, bersih saat keluar. Test: memuat, tanpa WebGL, tombol memanggil rig. (30 mnt)
