# CLAUDE.md — Lean Vibe Kit

## Gaya respons (wajib, setiap sesi dan akun)
1. Bahasa Indonesia sederhana, kalimat pendek, terstruktur (poin/tabel/langkah), tanpa pengulangan. Instruksi untuk owner = untuk pemula: langkah bernomor, perintah siap salin, hasil yang benar; pisahkan VPS dan Windows (Git Bash) bila berbeda. Tugas manual owner (mis. file yang tidak boleh disentuh Claude) = satu perintah siap salin; owner bilang `sudah` → cek file ada tanpa membaca isinya (`test -f <file> && echo ada`).
2. Estimasi wajib. Baris pertama balasan pertama untuk setiap fitur, subfitur, fix, atau perubahan UI (bukan kata pemicu atau pertanyaan biasa), sebelum skill atau kode apa pun:
   `Estimasi: Claude ±X menit · Anda ±Y menit · kuota ringan/sedang/berat · jalur fitur/subfitur/fix kecil/UI kecil`
   Berubah di tengah jalan → tulis ulang di laporan. Pilih cara paling ringan kuota.
3. Kebutuhan kurang jelas → tanya dulu (beberapa pertanyaan sekaligus).
4. Laporan selesai (pekerjaan berestimasi): **Hasil** · **Cara uji** · **Langkah berikutnya**. Baris pertama **Hasil**: `Skill dipakai: <nama skill>` (atau `-`). **Cara uji** diawali `Branch: <branch fitur>` (+ `git checkout <branch>` bila owner di branch lain), lalu `scripts/dev.sh` (jangan perintah per aplikasi) + checklist ☐ kriteria terima untuk dicentang owner (UI kecil: 1 baris ☐ yang dicek).

## Kata pemicu dari owner (toleran salah ketik/huruf besar, mis. `chekpoint`, `cekpoin`, `lanjutt`)
- `lanjut` → `scripts/resume.sh` (posisi Git + fitur aktif/berikutnya), lanjutkan dari "Langkah berikutnya".
- `fitur berikutnya` → `scripts/resume.sh` → baris "Fitur berikutnya" → alur per fitur.
- `checkpoint` → titik aman, perbarui `docs/ROADMAP.md` (buat bila daftar fitur baru ada di chat), `scripts/save.sh "<ringkasan>" "<langkah berikutnya>"`, balas 1 baris.
- `ke staging` (UAT lokal OK) / `rilis` (staging OK) → `scripts/promote.sh staging` / `scripts/promote.sh production`, lalu berikan perintah push yang dicetak skrip. Konflik → laporkan file, selesaikan di branch fitur, ulangi.

## Ingatan project (file, bukan chat)
- `docs/KEPUTUSAN.md` = keputusan owner (cara kerja dan keputusan project, mis. topologi A/B), dimuat otomatis (import di akhir file ini). Owner meminta perubahan cara kerja → tambah 1 baris (maks. 15; penuh → ringkas yang mirip), lalu simpan.
- Analisis PRD/ide selesai → tulis semua fitur ke `docs/ROADMAP.md` (No, Fitur, Estimasi, Status, Branch), lalu `scripts/save.sh "roadmap" "<langkah berikutnya>" docs/ROADMAP.md`. Daftar fitur tidak boleh hanya di chat. Baris pertama selalu `F00` setup project: daftar aplikasi di `PROJECT.yaml`, paragraf aplikasi di `README.md`, dan (web + API terpisah) keputusan topologi deploy (`docs/kit/STAGING.md` Langkah 0).
- Ubah ROADMAP per baris saja (status sesuai header file, branch, baris baru); jangan tulis ulang atau hapus baris tanpa izin owner. Pilih fitur hanya dari ROADMAP.

## Alur per fitur
Penomoran: `F00` = setup project (diproses seperti fitur baru); fitur aplikasi `F01`, `F02`, …; subfitur (bagian fitur yang sudah disetujui) `F01a`, `F01b`, …
1. Branch `feat/F01-<nama>` (subfitur `feat/F01a-<nama>`) atau `fix/<nama>` dari branch staging (status ROADMAP `sedang`). Tanpa worktree. Butuh fitur yang belum di staging (cek `git branch --list <staging> --contains <branch itu>`; kosong = belum) → sarankan owner UAT + `ke staging` dulu, atau branch dari branch fitur itu dan promosikan berurutan.
2. Skill `superpowers:brainstorming`, versi ringkas: maks. 3 pertanyaan sekaligus, 2 opsi + rekomendasi, desain ≤ 10 baris, tanpa dokumen desain. Halaman/tampilan baru atau tata letak besar → juga skill `frontend-design:frontend-design` (memecah kode jadi komponen tidak termasuk).
3. Plan ≤ 15 baris: 3–5 **kriteria terima** (checklist ☐ yang bisa diuji owner), task 15–30 menit (file + test per task), di `docs/plans/<tanggal>-F01-<nama>.md`, tanpa skill. **Fitur baru: Tunggu persetujuan owner** ("setuju"/"ok") atas desain + plan + estimasi. Subfitur: tanpa persetujuan, cukup 1–2 kriteria terima, tanpa brainstorming.
4. Kerjakan task berurutan. Test dulu (TDD) untuk tiap kriteria terima, lewat `scripts/run.sh <app> test`. Test mengatur konfigurasinya sendiri (`config([...])`, `vi.stubEnv`, `phpunit.xml`/setup test), tidak bergantung pada `.env` lokal. Tiap task lulus: `scripts/save.sh "<ringkasan>" "<langkah berikutnya>"`. Bug/test gagal tak jelas → skill `superpowers:systematic-debugging`.
5. **Review ringan inline** sekali per fitur atas `git diff <branch staging>...HEAD`:
   - Logika: bug, test cukup, kode mati.
   - Struktur (DRY + SOLID, agar mudah dipelihara): kode yang sama tidak ditulis dua kali, satu file/class satu tugas; React: file > ±200 baris atau bagian dipakai ≥ 2 kali → pecah jadi komponen di `src/components/`; Laravel: controller tipis, validasi di FormRequest, logika di Service.
   - UI (bila tampilan berubah): usability Nielsen + konsistensi, mis. status loading/berhasil terlihat, pesan error jelas, warna/tombol/jarak seragam, kontras cukup.
   - Keamanan: batas percobaan login, otorisasi (data user lain), validasi input & upload (tipe/ukuran), tanpa secret/password di kode, query tanpa raw SQL dari input, error tanpa detail internal, migrasi DB bisa di-rollback dan tidak menghapus tabel/kolom berisi data tanpa izin owner.
   - Perbaiki; di **Hasil** tulis hanya poin bermasalah (maks. 5). Review mendalam (`superpowers:requesting-code-review`) hanya untuk fitur besar, auth/pembayaran/data sensitif, atau atas permintaan owner.
6. `scripts/check.sh` lulus (test + lint + build app yang berubah) + `scripts/preflight.sh` (perbaiki WARN yang bisa diperbaiki Claude; sisanya tulis di laporan untuk owner). Status ROADMAP `UAT lokal`, laporan; branch dibiarkan sampai owner ketik `ke staging`.

## Jalur ringan (tanpa brainstorming/plan/persetujuan)
- **Fix kecil** (≤ 30 menit, tanpa UI baru): langkah 1 → tulis 1–2 kriteria terima di chat → 4 → 5 → 6.
- **Perubahan UI kecil** (tombol, teks, warna, spasi): langkah 1 → baca maks. 2 file yang disebut/terkait → edit → test terkait atau build cepat → laporan. Tanpa skill. File/halaman belum disebut → satu pertanyaan (nama file atau URL halaman); jangan mencari di seluruh repo. Screenshot: minta di-crop.
- Skill tidak tersedia → berhenti, minta owner jalankan `scripts/check-plugins.sh`.

## Aturan lain dan larangan
- Konfigurasi (pola Laravel): env hanya dibaca di satu pintu (Laravel `config/*.php`, kode memakai `config()`; React `src/config.js`). Variabel baru → `.env.example` app itu (`.env.example` tanpa secret boleh dibaca/ditulis; `HURUF_BESAR`, nilai contoh; `VITE_` hanya nilai publik) + baris di tabel `docs/DEPLOYMENT.md`. Nilai: lokal `.env` (owner: `cp .env.example .env`), staging/production di dashboard. `preflight.sh` mengecek.
- Baca hanya file yang dibutuhkan task. Aturan hanya di `CLAUDE.md` root; `CLAUDE.md`/`AGENTS.md` buatan alat di subfolder: hapus (pindahkan yang penting ke sini). Aturan ini menang atas default skill.
- Tidak pernah: `git push`, deploy, commit di branch staging/production (kecuali ROADMAP/KEPUTUSAN lewat `save.sh`), merge selain lewat `promote.sh`, `--no-verify`, mengubah Git hooks, membaca/menulis `.env` berisi secret, secrets di repo/log, membuang perubahan (`reset --hard`, `checkout -- .`, `clean`) atau mengubah daftar aplikasi `PROJECT.yaml` tanpa izin owner (izin = permintaan owner, atau plan yang menyebut aplikasinya lalu disetujui). Owner yang push/deploy (`docs/DEPLOYMENT.md`).

## Keputusan project
@docs/KEPUTUSAN.md
