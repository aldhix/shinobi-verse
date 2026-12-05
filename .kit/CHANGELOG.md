# Changelog

## 1.1.4 — 2026-12-05

Perbaikan dari audit akhir v1.1.3 (permintaan owner). Tidak ada aturan `CLAUDE.md` yang berubah.

- Adopsi project lama (`docs/kit/KIT-GUIDE.md` bagian 4 langkah 3): perintah salin tidak lagi menimpa file milik project (`PROJECT.yaml`, `.claude/settings.json`, `docs/ROADMAP.md`, `docs/KEPUTUSAN.md`, `docs/DEPLOYMENT.md`); yang sudah ada dilewati dan dilaporkan.
- `upgrade-kit.sh`: versi lama dibaca dari project (sebelumnya tampil `v1.1.3 → v1.1.3`); `templates/PROJECT.example.yaml` lama dihapus (folder `templates/` ikut hilang bila kosong) dan komentar path contoh di `PROJECT.yaml` diarahkan ke `.kit/templates/`; di `docs/ROADMAP.md` lama hanya baris keterangan `- No:` disamakan (F00 = setup).
- `resume.sh`: di branch staging yang sudah masuk production, langkah berikutnya `sudah rilis, ketik: fitur berikutnya` (bukan lagi "ketik rilis").
- KIT-GUIDE: hasil `preflight.sh` project baru = `SIAP (… WARN)`, WARN placeholder wajar sampai F00; contoh hasil upgrade tanpa nomor versi tetap.

## 1.1.3 — 2026-12-05

Root project lebih bersih (permintaan owner): bahan kit tidak tercampur dengan milik project.

- `templates/` → `.kit/templates/` (contoh `PROJECT.yaml`).
- Panduan kit `docs/KIT-GUIDE.md` + `docs/STAGING.md` → `docs/kit/`. Sisa `docs/` = dokumen project (ROADMAP, KEPUTUSAN, DEPLOYMENT, plans).
- `upgrade-kit.sh`: salin ke `docs/kit/` dan `.kit/templates/`, hapus salinan lama `docs/STAGING.md`/`docs/KIT-GUIDE.md` (milik kit). `templates/` dan `apps/` lama tidak disentuh.
- `apps/` tetap ada (keputusan owner), kini dengan `apps/README.md` 1 baris (pengganti `.gitkeep`) yang menjelaskan fungsinya.

## 1.1.2 — 2026-12-05

Penomoran: setup project = `F00`, fitur aplikasi mulai `F01` (permintaan owner).

- `CLAUDE.md` + header `docs/ROADMAP.md`: baris pertama ROADMAP selalu `F00` setup project (daftar aplikasi `PROJECT.yaml`, paragraf `README.md`, topologi A/B bila web + API terpisah). Diproses seperti fitur baru (perlu `setuju`).
- `docs/kit/STAGING.md` Langkah 0, `docs/kit/KIT-GUIDE.md`, `README.md`: F01 → F00 untuk setup. Project lama tidak diubah.

## 1.1.1 — 2026-12-05

Audit aturan dengan mata baru (permintaan owner): 8 perbaikan, tanpa skrip baru.

- `CLAUDE.md` Estimasi + laporan hanya untuk fitur, subfitur, fix, dan perubahan UI; tidak untuk kata pemicu (`checkpoint` tetap 1 baris) atau pertanyaan biasa. UI kecil: Cara uji cukup 1 baris ☐.
- Baris Estimasi menyebut jalur (`fitur/subfitur/fix kecil/UI kecil`) agar owner melihat pilihan Claude. Subfitur tanpa brainstorming.
- Izin mengubah daftar aplikasi `PROJECT.yaml` = permintaan owner atau plan yang menyebut aplikasinya lalu disetujui (F01 tidak lagi bentrok).
- Info deploy (platform + URL) hanya di tabel `docs/DEPLOYMENT.md`; field `deploy` dihapus dari template, `STAGING.md` Langkah 3 mencatat ke `DEPLOYMENT.md`.
- Topologi A/B hanya di `docs/KEPUTUSAN.md` (tujuannya kini cara kerja + keputusan project); `DEPLOYMENT.md` hanya merujuk.
- Langkah 6: WARN `preflight.sh` yang hanya bisa diperbaiki owner ditulis di laporan, tidak dicoba terus.
- Review ringan dipecah jadi 5 sub-poin (isi sama); aturan `src/components/` berlabel React.
- README: tabel "Isi `scripts/`" (gunanya + siapa yang menjalankan; owner sehari-hari cukup `dev.sh`), permintaan owner.
- Test kit dipindah `tests/` → `.kit/tests/` (permintaan owner): tidak terlihat seperti test aplikasi dan tidak bentrok dengan `tests/` Laravel di root. `upgrade-kit.sh`/adopsi tetap tidak menyalinnya. README: cara menghapus `tests/` kit di project lama dari template.
- File khusus kit tidak lagi tercampur di project (permintaan owner): `CHANGELOG.md` → `.kit/CHANGELOG.md`; panduan pemakaian `README.md` → `docs/kit/KIT-GUIDE.md` (ikut diperbarui `upgrade-kit.sh`); bagian "Menguji kit" → `.kit/README.md`. `README.md` root kini ringkas (nama project + tautan panduan) dan diisi Claude di F01 (`CLAUDE.md`). Rujukan "lihat README" di skrip/hook/`STAGING.md` → `docs/kit/KIT-GUIDE.md`.
- README: teks usang diperbarui (contoh versi upgrade, "alur Superpowers", larangan commit ke `main` menyebut pengecualian ROADMAP/KEPUTUSAN).

## 1.1.0 — 2026-12-05

Perbaikan dari sesi nyata Laravel API + React/Vite (F02 → F03 → fix api-url).

- `.claude/settings.json`: deny `.env` spesifik (`.env`, `.env.local`, `.env.*.local`, `.env.staging`, `.env.production`, `.env.prod`, `.env.backup`) untuk Read dan Edit, di semua folder. `.env.example` boleh dibuat/dibaca. `upgrade-kit.sh` mengganti aturan `.env` lama di project (aturan lain tetap). `CLAUDE.md`: larangan `.env` mengecualikan `.env.example`.
- `resume.sh`: ROADMAP dibaca dari branch staging (status branch fitur aktif tetap dari working tree). Branch fitur yang sudah di-merge: `sudah di staging, mulai fitur berikutnya dari <staging>`. `fitur berikutnya` memakai output ini.
- `CLAUDE.md` langkah 1: fitur yang butuh fitur belum di staging → cek `git branch --contains`, sarankan `ke staging` dulu (atau branch dari branch fitur itu, promosi berurutan).
- `promote.sh staging` + `preflight.sh`: `WARN <file> juga diubah di <branch>` bila branch kerja lain yang belum di staging mengubah file yang sama, dengan saran urutan promosi.
- `docs/kit/STAGING.md` Langkah 0: keputusan topologi web + API (A satu domain / B dua layanan) di F01, lalu `VITE_API_URL`, CORS dari env, `.env.example`, SPA fallback, `DEPLOYMENT.md` terisi. `DEPLOYMENT.md`: tabel alamat dan variabel.
- `CLAUDE.md` gaya respons: tugas manual owner = satu perintah + cek file ada tanpa membaca isi.
- `CLAUDE.md` langkah 4: test mengatur konfigurasi sendiri, tidak bergantung pada `.env` lokal.
- Standar konfigurasi (pola Laravel, permintaan owner): env hanya dibaca di `config/*.php` (Laravel) / `src/config.js` (React); variabel baru wajib di `.env.example` app + tabel `docs/DEPLOYMENT.md` (kolom App dan Secret?); nilai lokal `.env` (`cp .env.example .env`), staging/production di dashboard. `preflight.sh` bagian "Konfigurasi env": WARN `env()` di luar `config/`, `VITE_` di luar `src/config.js`, `.env.example` belum ada, atau variabel kode yang belum ada di `.env.example`.
- `CLAUDE.md` review ringan: struktur kode DRY + SOLID (permintaan owner, agar mudah dipelihara): satu file/class satu tugas, file > ±200 baris atau bagian dipakai ≥ 2 kali → komponen; Laravel: controller tipis, FormRequest, Service. Tanpa langkah baru.
- `CLAUDE.md` review ringan: UI (hanya bila tampilan berubah) = usability Nielsen + konsistensi (status loading/berhasil terlihat, pesan error jelas, warna/tombol/jarak seragam, kontras cukup). Estetika tetap lewat frontend-design.
- Audit aturan (permintaan owner, satu informasi di satu tempat): estimasi hanya di Gaya respons; tugas manual digabung ke Gaya respons 1; status ROADMAP didefinisikan di header `docs/ROADMAP.md`; langkah 6 tidak mengulang larangan merge/push; `.env.example` hanya di aturan Konfigurasi; `fitur berikutnya` tidak menjelaskan isi `resume.sh`; `docs/KEPUTUSAN.md` bawaan kosong (aturan `dev.sh` sudah di CLAUDE.md). Bentrokan diperbaiki: memecah kode jadi komponen tidak memicu frontend-design. README: pola branch dijelaskan sekali ("Alur branch"), bagian 5 jadi tabel "Yang Anda alami per fitur"; `STAGING.md` Langkah 1 & 4 merujuk README.
- `tests/test_settings.sh` baru (pola izin `.env` dicek dengan `git check-ignore`).

## 1.0.13 — 2026-12-05

Alur branch jelas untuk owner.

- `CLAUDE.md`: **Cara uji** diawali `Branch: <branch fitur>` (+ `git checkout <branch>` bila owner di branch lain).
- README: bagian "Alur branch" (lokal = branch fitur, staging = `main`, production = `production`; 3 aturan) dan UAT lokal mengecek branch aktif.

## 1.0.12 — 2026-12-05

Perbaikan: versi kit yang terpasang tidak terlihat (crud-produk tertulis 1.0.2 padahal file kit 1.0.7). Menutup K6.

- `scripts/VERSION` baru: versi kit yang benar-benar terpasang, ikut tersalin saat upgrade.
- `preflight.sh`: judul `Preflight Lean Vibe Kit v1.0.x`; WARN bila `toolkit.kit_version` di `PROJECT.yaml` berbeda (dengan saran perbaikan).
- `resume.sh`: baris pertama menampilkan versi kit.
- `scripts/upgrade-kit.sh` baru: upgrade kit satu perintah dari folder project (pull kit, branch `chore/upgrade-kit-<versi>` dari staging, salin file kit, ROADMAP/KEPUTUSAN hanya bila belum ada, `PROJECT.yaml` hanya `kit_version`, WARN `commands` kosong, install-hooks + preflight, commit; tanpa push). `CLAUDE.md` buatan project sendiri tidak ditimpa. Tanpa path tetap (`~/projects`): lokasi kit = folder skrip itu sendiri, atau argumen, lalu diingat di `.git/config` project (`lean.kitPath`). README "Upgrade kit" jadi satu perintah.
- `tests/test_readme_sync.sh`: `scripts/VERSION` = `kit_version` = entri teratas CHANGELOG.

## 1.0.11 — 2026-12-05

Audit ulang (hemat kuota, efektif, efisien, kualitas). Kerja pindah ke skrip.

- `scripts/check.sh` baru: test + lint + build hanya untuk app yang berubah dibanding branch staging (`--all` = semua app aktif). Langkah 6 alur fitur memakainya. Tidak dijalankan otomatis oleh `promote.sh` (test penuh project besar bisa lama).
- Migrasi DB aman: poin review (bisa di-rollback, tanpa hapus tabel/kolom berisi data tanpa izin). `promote.sh` menampilkan file migrasi yang ikut; saat rilis menyarankan backup database production.
- `preflight.sh`: cek versi PHP per app (composer.json vs composer.lock vs PHP lokal). Temuan di uji crud-shinobi & crud-produk.
- `CLAUDE.md`: fix kecil menulis 1–2 kriteria terima di chat (sebelumnya merujuk langkah 3 yang dilewati).
- README dilengkapi (kriteria terima, kualitas kode, `lint:`/`build:`, WARN versi PHP) + aturan pengembangan kit: perubahan perilaku wajib memperbarui README dan CHANGELOG.
- `tests/test_readme_sync.sh` baru: gagal bila README tidak menyebut skrip/kata pemicu/jumlah test, atau versi CHANGELOG ≠ `kit_version`.

## 1.0.10 — 2026-12-05

Kualitas dengan biaya kuota minimal (hanya aturan di `CLAUDE.md`, tanpa skill/skrip baru).

- **Kriteria terima**: plan fitur baru memuat 3–5 kriteria (checklist ☐) yang bisa diuji owner; subfitur/fix 1–2. Test ditulis untuk tiap kriteria. **Cara uji** = `scripts/dev.sh` + checklist kriteria yang sama.
- **Checklist keamanan** di review ringan: batas percobaan login, otorisasi, validasi input & upload, tanpa secret di kode, query tanpa raw SQL dari input, error tanpa detail internal. Laporan hanya poin bermasalah.

## 1.0.9 — 2026-12-05

Audit hemat kuota (opsi "tengah" dipilih owner). Skill yang dimuat per fitur adalah beban terbesar; di uji crud-produk plan tidak dipakai.

- `CLAUDE.md` diringkas (54 → 41 baris, ±20% lebih pendek). Alur per fitur 9 → 6 langkah.
- Skill tetap: `superpowers:brainstorming` (ringkas), `frontend-design` (UI besar), `systematic-debugging` (bug sulit), `requesting-code-review` (review mendalam).
- Diganti aturan singkat tanpa skill: `writing-plans` (plan ≤ 15 baris), `executing-plans`, `test-driven-development` ("test dulu"), `verification-before-completion` (test + preflight).
- `save.sh`: bisa menyimpan file tertentu saja (`scripts/save.sh "<ringkasan>" "<next>" <file...>`) dan menampilkan file yang disimpan. Mencegah kode ikut ke commit roadmap.
- `promote.sh`: commit merge berisi "Langkah berikutnya"; `resume.sh` di branch ter-deploy menampilkannya (tidak basi lagi).

## 1.0.8 — 2026-12-05

Pemeriksaan akhir setelah rangkaian perubahan 1.0.3–1.0.7.

- README: bagian "Upgrade kit" untuk project yang sudah memakai kit (`PROJECT.yaml` tidak ditimpa).
- README adopsi: cek `staging_branch`/`default_branch` sesuai project.
- README project baru: langkah 6 memakai `fitur berikutnya`.
- `CLAUDE.md`: review ringan atas `git diff <branch staging>...HEAD`; langkah 1 menyebut pengecualian ROADMAP.
- `scripts/dev.sh`: satu perintah UAT lokal; menjalankan `commands.dev` semua app aktif sekaligus (label `[id]`), Ctrl+C menghentikan semua. Template berisi contoh `dev:`; preflight WARN bila app api/web aktif belum punya `commands.dev`. "Cara uji" wajib memakai `scripts/dev.sh`.
- `docs/KEPUTUSAN.md`: keputusan owner per project (maks. 15 baris), dimuat otomatis lewat `@docs/KEPUTUSAN.md` di akhir `CLAUDE.md` (tanpa langkah baca tambahan). Tidak ditimpa saat upgrade kit. Boleh disimpan di branch staging seperti ROADMAP. Alasan: keputusan yang hanya ada di chat hilang setelah banyak sesi.

## 1.0.7 — 2026-12-05

Uji nyata: Claude bingung memilih fitur berikutnya karena daftar fitur hanya ada di chat.

- `docs/ROADMAP.md` (template): tabel No/Fitur/Estimasi/Status/Branch. Wajib diisi setelah analisis PRD/ide.
- `resume.sh`: tampilkan fitur aktif + berikutnya.
- `promote.sh`: status `staging`/`rilis` ikut di commit merge.
- `CLAUDE.md`: bagian "Roadmap" + kata pemicu `fitur berikutnya`; `checkpoint` memperbarui ROADMAP; ROADMAP diubah per baris saja; kata pemicu toleran salah ketik.
- `save.sh`: di branch staging boleh menyimpan perubahan yang hanya menyentuh `docs/ROADMAP.md` (commit `docs: roadmap — …`).

## 1.0.6 — 2026-12-05

Owner masih mengetik urutan git sendiri untuk promosi ke staging/production.

- `scripts/promote.sh staging|production`: fetch, siapkan branch target (dibuat dari production bila belum ada), merge `--no-ff` dengan pesan standar, kembali ke branch awal, cetak satu perintah push. Tolak bila ada perubahan belum di-commit; konflik → merge dibatalkan. Tidak push. Nama branch dari `PROJECT.yaml`.
- `CLAUDE.md`: kata pemicu `ke staging` dan `rilis`. Merge ke staging/production hanya lewat `promote.sh`.
- README + `docs/kit/STAGING.md`: alur rilis baru (Claude menyiapkan, owner push).
- Bawaan branch baru (pola owner): `main` = staging, `production` = rilis (`staging_branch: main`, `default_branch: production`). Branch `production` dibuat otomatis saat `rilis` pertama. Guard, preflight, `resume.sh`, docs ikut. Project lama tetap memakai nilai di `PROJECT.yaml`-nya.

## 1.0.5 — 2026-12-05

Hemat kuota: merapikan tombol saja sempat lama dan boros kuota.

- `CLAUDE.md`: jalur "Perubahan UI kecil" (tombol, teks, warna, spasi): maks. 2 file, edit langsung, test terkait/build cepat saja, tanpa skill. Tanya file/halaman bila belum disebut.
- `frontend-design` hanya untuk halaman/komponen baru atau perubahan tata letak besar.
- Review ringan inline dengan checklist kit (tanpa subagen); `requesting-code-review` hanya untuk review mendalam.
- Skill `finishing-a-development-branch` dihapus dari alur; diganti aturan "biarkan branch, tanpa merge/push/PR".

## 1.0.4 — 2026-12-05

Temuan uji crud-shinobi: Claude tidak menulis estimasi waktu; owner ingin menyetujui tiap fitur baru.

- `CLAUDE.md`: estimasi wajib di baris pertama balasan pertama tiap fitur/fix, format tetap `Estimasi: Claude ±X menit · Anda ±Y menit · kuota ...`; jadi langkah 1 "Alur per fitur". Tulis ulang di laporan bila berubah.
- `CLAUDE.md`: penomoran fitur `F01`/subfitur `F01a` (branch + nama plan). Fitur baru wajib persetujuan owner setelah desain + plan, sebelum coding; subfitur dan fix kecil tidak.

## 1.0.3 — 2026-12-05

Temuan uji crud-shinobi: Claude tidak memakai skill Superpowers maupun Frontend Design.

- `CLAUDE.md`: "Alur per fitur" wajib Superpowers (brainstorming → writing-plans → executing-plans + TDD → requesting-code-review → verification → finishing branch tanpa push). Versi ringkas demi kuota Pro.
- `CLAUDE.md`: `frontend-design:frontend-design` wajib untuk setiap perubahan tampilan.
- `CLAUDE.md`: laporan diawali `Skill dipakai: ...` agar owner bisa mengecek.
- `check-plugins.sh`: Frontend Design kini wajib (exit 1 bila tidak ada).
- Test baru `tests/test_claude_md.sh`.

## 1.0.2 — 2026-12-04

Temuan uji nyata di project crud-shinobi.

- `preflight.sh` bagian "Git": WARN bila `user.email` kosong, branch staging belum ada, atau ada folder kosong di aplikasi (tidak ikut ke Git, test bisa gagal di clone baru).
- `CLAUDE.md`: review ringan wajib sekali per fitur (sebelum UAT lokal); review mendalam hanya untuk fitur besar/sensitif.
- `CLAUDE.md`: jalankan preflight sebelum laporan selesai; aturan hanya di `CLAUDE.md` root (hapus `CLAUDE.md`/`AGENTS.md` bawaan framework).

## 1.0.1 — 2026-12-04

- `scripts/check-plugins.sh`: cek Superpowers (wajib) dan Frontend Design (✓/✗ + cara pasang). Dipanggil `preflight.sh` dan `tests/run-all.sh`.
- Sandbox simulasi: test demo gagal bila `calc.sh` error atau fungsi belum ada.

## 1.0.0 — 2026-12-04

Rilis pertama Lean Vibe Coding Kit (PRD Lean v1.0). Ditulis ulang dari Vibe Coding Starter Kit.

- `CLAUDE.md` 29 baris: gaya respons, kata pemicu `lanjut`/`checkpoint`, cara kerja, larangan.
- `scripts/save.sh` dan `scripts/resume.sh`: simpan dan pulihkan posisi kerja dari Git.
- Guard Claude Code: blokir push, deploy, `--no-verify`, ubah hook, commit/merge di `main`/`staging`.
- Hook `pre-commit`: secret scan.
- `docs/kit/STAGING.md`: setup staging Laravel Cloud, Cloud Run, Cloudflare Pages.
- Tanpa gate approval, HANDOVER, atau status MVP.
