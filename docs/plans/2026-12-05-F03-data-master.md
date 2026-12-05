# F03 CRUD data master — plan

**Kriteria terima**
- ☐ Menu Desa, Klan, Peringkat, Elemen menampilkan daftar data; data contoh orisinal sudah ada setelah seeder.
- ☐ Tambah & ubah lewat form; isian salah (nama kosong/duplikat, warna tidak valid) tampil pesan jelas di bawah kolom.
- ☐ Hapus minta konfirmasi; data yang masih dipakai ditolak dengan pesan jelas (mis. "Desa ini masih dipakai 2 klan.").
- ☐ Klan memilih desa dari daftar; Peringkat urut menurut tingkat; Elemen menampilkan contoh warnanya.
- ☐ API data master menolak akses tanpa login (401).

**Task**
1. API: migrasi `villages`, `clans` (FK desa, restrict), `ranks` (level unik), `elements` (warna hex) + model + `MasterDataSeeder` (idempoten). Test: seeder & rollback. (20 mnt)
2. API: `apiResource` ×4 (controller tipis dari base `MasterDataController`, FormRequest per data, `MasterDataService::delete` tolak bila dipakai → 409). Test: `MasterDataTest` CRUD, validasi, 401, 409. (30 mnt)
3. Web: `apiPut/apiDelete`, `masters.js` (konfigurasi kolom), `MasterPage` + `MasterForm` + `ConfirmDialog`, ganti ComingSoon di rute master. Test: `MasterPage.test.jsx` daftar, simpan, error validasi, tolak hapus. (30 mnt)
