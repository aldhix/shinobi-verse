# Panduan Lean Vibe Kit

Kerangka kerja hemat kuota untuk membuat aplikasi bersama Claude Code. Ditulis untuk pemula.
File ini diperbarui oleh `scripts/upgrade-kit.sh`; jangan diedit (catatan project tulis di `README.md` atau `docs/KEPUTUSAN.md`).

## Daftar isi

1. [Apa ini?](#1-apa-ini)
2. [Persiapan komputer (sekali)](#2-persiapan-komputer-sekali)
3. [Project baru](#3-project-baru)
4. [Project lama (adopsi)](#4-project-lama-adopsi)
5. [Kerja sehari-hari](#5-kerja-sehari-hari)
6. [Kalau ada masalah](#6-kalau-ada-masalah)
7. [Isi folder](#7-isi-folder)

## 1. Apa ini?

| Masalah | Solusi kit |
|---|---|
| Kuota Claude Pro cepat habis | Claude hanya membaca `CLAUDE.md` pendek. Kerja rutin dikerjakan skrip (tanpa kuota). |
| Sesi putus karena limit | Ketik `checkpoint` sebelum limit habis, `lanjut` di sesi baru. Pekerjaan juga disimpan otomatis tiap langkah. |
| Push ke `production` = rilis | Claude tidak bisa push, deploy, atau commit kode ke `main`/`production` (hanya `docs/ROADMAP.md`/`KEPUTUSAN.md` lewat `save.sh`). Push hanya Anda. |
| Secret bocor | Setiap commit diperiksa otomatis. Claude tidak bisa membaca/menulis `.env` berisi secret; `.env.example` (tanpa secret) boleh. |
| Kualitas kode | Tiap fitur punya kriteria terima + test, review ringan (termasuk keamanan dan migrasi DB), lalu `scripts/check.sh` (test + lint + build). |

**Istilah:**

| Istilah | Arti |
|---|---|
| Terminal | Tempat mengetik perintah. Ubuntu: *Terminal*/SSH. Windows: **Git Bash**. |
| Branch | Jalur kerja terpisah (lihat "Alur branch" di bawah). |
| Commit / Push / Merge | Simpan di Git / kirim ke GitHub / gabungkan branch. |
| Hook | Pemeriksaan otomatis Git saat commit. |
| UAT | Anda mencoba hasilnya sendiri. |

**Alur branch:**

| Tahap | Branch | Siapa yang menguji |
|---|---|---|
| Lokal | branch fitur, mis. `feat/F01-login` | Anda, di komputer sendiri (`scripts/dev.sh`) |
| Staging | branch staging (bawaan `main`) | Anda, di URL staging |
| Production | `production` | Pengguna aplikasi |

1. Uji lokal selalu di branch fitur. Claude menulis branch-nya di awal "Cara uji".
2. Push ke staging atau `production` = deploy otomatis.
3. Arahnya satu: fitur → `main` → `production`. Langkahnya: bagian 5 "Alur rilis".
4. Nama branch dibaca dari `PROJECT.yaml` (`staging_branch`, `default_branch`), jadi project lama dengan nama lain tetap jalan.

## 2. Persiapan komputer (sekali)

Pakai VPS dan laptop? Kerjakan 2A di VPS **dan** 2B di laptop.

### 2A. VPS / Linux Ubuntu

Buka terminal (atau SSH ke VPS), lalu jalankan perintah di bawah **satu blok per langkah**.

**Langkah 1 — pasang Git, curl, dan GitHub CLI**

```bash
sudo apt update
sudo apt install -y git curl gh
```

Hasil yang benar: perintah selesai tanpa tulisan `E:` (error).

**Langkah 2 — pasang `yq` versi 4**

> Penting: jangan memakai `sudo apt install yq`, karena paket itu versi lain yang **tidak cocok**.

```bash
sudo curl -sSfL -o /usr/local/bin/yq https://github.com/mikefarah/yq/releases/latest/download/yq_linux_amd64
sudo chmod +x /usr/local/bin/yq
yq --version
```

Hasil yang benar: `yq (https://github.com/mikefarah/yq/) version v4.…`

**Langkah 3 — pasang `gitleaks`**

```bash
GL=8.21.2
curl -sSfL https://github.com/gitleaks/gitleaks/releases/download/v$GL/gitleaks_${GL}_linux_x64.tar.gz | sudo tar xz -C /usr/local/bin gitleaks
gitleaks version
```

Hasil yang benar: `8.21.2` (atau versi lain yang Anda pasang). Versi terbaru ada di [halaman rilis gitleaks](https://github.com/gitleaks/gitleaks/releases).

**Langkah 4 — pasang Claude Code**

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

Tutup lalu buka lagi terminal, kemudian cek:

```bash
claude --version
```

Hasil yang benar: muncul nomor versi. Panduan resmi bila ada kendala: <https://code.claude.com/docs/en/setup>.

**Langkah 5 — login GitHub** (supaya bisa mengambil repo private)

```bash
gh auth login
```

Pilih: `GitHub.com` → `HTTPS` → `Yes` (authenticate Git) → `Login with a web browser`. Salin kode yang muncul, buka link yang diberikan, tempel kodenya.

Hasil yang benar: `✓ Logged in as aldhix`.

Lanjut ke [bagian 3](#3-project-baru) atau [bagian 4](#4-project-lama-adopsi).

### 2B. Laptop Windows (Git Bash)

**Langkah 1 — pasang Git for Windows**

Unduh dari <https://git-scm.com/download/win> dan pasang dengan pilihan bawaan (cukup klik *Next*). Ini juga memasang aplikasi **Git Bash**.

Mulai sekarang, **semua perintah dijalankan di Git Bash**, bukan di PowerShell atau Command Prompt. Buka dari menu Start → ketik *Git Bash*.

**Langkah 2 — siapkan folder alat `~/bin`**

`~` adalah folder pengguna Anda (`C:\Users\<nama-anda>`). Jalankan di Git Bash:

```bash
mkdir -p ~/bin
echo 'export PATH="$HOME/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

Hasil yang benar: tidak ada pesan apa pun.

**Langkah 3 — pasang `yq` versi 4**

```bash
curl -sSfL -o ~/bin/yq.exe https://github.com/mikefarah/yq/releases/latest/download/yq_windows_amd64.exe
yq --version
```

Hasil yang benar: `yq (https://github.com/mikefarah/yq/) version v4.…`

**Langkah 4 — pasang `gitleaks`**

```bash
GL=8.21.2
curl -sSfL -o ~/gitleaks.zip https://github.com/gitleaks/gitleaks/releases/download/v$GL/gitleaks_${GL}_windows_x64.zip
powershell -NoProfile -Command "Expand-Archive -Force \"$HOME\\gitleaks.zip\" \"$HOME\\bin\""
rm ~/gitleaks.zip
gitleaks version
```

Hasil yang benar: `8.21.2`.

**Langkah 5 — pasang Claude Code**

Buka **PowerShell** (hanya untuk langkah ini), lalu jalankan:

```powershell
irm https://claude.ai/install.ps1 | iex
```

Tutup PowerShell, kembali ke **Git Bash**, lalu cek:

```bash
claude --version
```

Hasil yang benar: muncul nomor versi. Panduan resmi: <https://code.claude.com/docs/en/setup>.

**Langkah 6 — login GitHub**

Git for Windows akan membuka jendela login GitHub otomatis saat pertama kali Anda mengambil repo private . Ikuti saja jendela tersebut.

### 2C. Pasang plugin Claude Code (VPS dan Windows sama)

1. Jalankan `claude`.
2. Ketik:
   ```text
   /plugin install superpowers@claude-plugins-official
   /plugin install frontend-design@claude-plugins-official
   ```
3. Keluar dengan `/exit`, lalu cek dari folder kit:
   ```bash
   scripts/check-plugins.sh
   ```
   Hasil yang benar: `✓ superpowers` dan `✓ frontend-design`.

## 3. Project baru

| # | Langkah | Hasil yang benar | Waktu |
|---|---|---|---|
| 1 | GitHub: buka repo kit → **Use this template** → **Create a new repository** → *Private*. | Repo baru muncul. | 2 menit |
| 2 | Clone (ganti `NAMA-REPO`): `git clone https://github.com/aldhix/NAMA-REPO.git` lalu `cd NAMA-REPO` | Tanpa tulisan `fatal:`. | 1 menit |
| 3 | `scripts/install-hooks.sh` | `✓ pre-commit` | 1 menit |
| 4 | `scripts/preflight.sh` | Baris terakhir `Hasil: SIAP (… WARN)`. WARN `project.id`/`project.name` masih placeholder dan `belum ada aplikasi` itu wajar: diisi Claude di F00. | 1 menit |
| 5 | `claude` → ceritakan aplikasi yang ingin dibuat. | Claude bertanya singkat, lalu menulis daftar fitur + estimasi ke `docs/ROADMAP.md`. | 10 menit |
| 6 | Ketik `fitur berikutnya`. | Claude memulai F00 (setup project) dari `docs/ROADMAP.md`. Aplikasi yang disebut di plan F00 didaftarkan di `PROJECT.yaml` setelah Anda `setuju`. Fitur aplikasi mulai F01. | — |
| 7 | Setup staging (sekali): ketik `bantu setup staging`. | Claude memandu sesuai [docs/kit/STAGING.md](STAGING.md). | 15–30 menit |

Setelah itu, lanjut ke [bagian 5](#5-kerja-sehari-hari).

## 4. Project lama (adopsi)

1. Ambil kit ke folder sementara:
   ```bash
   git clone https://github.com/aldhix/lean-vibe-kit.git ~/lean-kit-tmp
   ```
2. Masuk ke project lama (ganti dengan lokasi folder Anda; Windows Git Bash mis. `/c/Users/NAMA/projects/NAMA-PROJECT`), buat branch:
   ```bash
   cd ~/projects/NAMA-PROJECT
   git checkout -b chore/pasang-lean-kit
   ```
3. Salin file kit. File milik project (mis. `docs/DEPLOYMENT.md`, `.claude/settings.json`) **tidak ditimpa**:
   ```bash
   mkdir -p scripts .githooks .claude/hooks docs/kit docs/plans .kit/templates
   cp -R ~/lean-kit-tmp/scripts/. scripts/ && cp -R ~/lean-kit-tmp/.githooks/. .githooks/
   cp -R ~/lean-kit-tmp/.claude/hooks/. .claude/hooks/ && cp -R ~/lean-kit-tmp/docs/kit/. docs/kit/ && cp -R ~/lean-kit-tmp/.kit/templates/. .kit/templates/
   for f in PROJECT.yaml .claude/settings.json docs/ROADMAP.md docs/KEPUTUSAN.md docs/DEPLOYMENT.md; do if [ -e "$f" ]; then echo "lewati $f (sudah ada)"; else cp ~/lean-kit-tmp/"$f" "$f" && echo "+ $f"; fi; done
   ```
   Hasil yang benar: tanpa tulisan `No such file`. Ada `lewati .claude/settings.json`? Minta Claude: `gabungkan .claude/settings.json dengan ~/lean-kit-tmp/.claude/settings.json` (aturan pelindung `.env`).
4. `CLAUDE.md`:
   - Project belum punya → `cp ~/lean-kit-tmp/CLAUDE.md .`
   - Sudah punya → minta Claude: `gabungkan CLAUDE.md lama dengan ~/lean-kit-tmp/CLAUDE.md`.
5. Pasang hook dan cek:
   ```bash
   scripts/install-hooks.sh
   scripts/preflight.sh
   ```
   Hasil yang benar: `✓ pre-commit`. `WARN` placeholder di `PROJECT.yaml` wajar sampai langkah 6.
6. Jalankan `claude`, ketik: `isi PROJECT.yaml dari project ini` (termasuk perintah `test`, `dev`, `lint`, `build` tiap app). Pastikan `staging_branch` dan `default_branch` sesuai project (lihat "Alur branch" di bagian 1).
7. Ulangi `scripts/preflight.sh`. Hasil yang benar: `Hasil: SIAP`. Ada `WARN`? Ikuti petunjuk di barisnya (mis. isi email Git).
8. Simpan dan push branch:
   ```bash
   git add -A
   git commit -m "chore: pasang lean vibe kit"
   git push -u origin chore/pasang-lean-kit
   ```
9. Merge lewat Pull Request di GitHub. Hapus folder sementara: `rm -rf ~/lean-kit-tmp`.

### Upgrade kit (project yang sudah memakai kit)

Satu perintah, ±3 menit. VPS dan Git Bash sama. Folder kit dan project boleh di mana saja.

> **Contoh path:** `~/lean-vibe-kit` dan `~/projects/NAMA-PROJECT` hanya contoh. Ganti dengan lokasi folder Anda. Windows (Git Bash): mis. `/c/Users/NAMA/projects/NAMA-PROJECT`. Cek lokasi folder saat ini: `pwd`.

1. Pertama kali saja, ambil kit (lewati bila sudah punya folder kit):
   ```bash
   git clone https://github.com/aldhix/lean-vibe-kit.git ~/lean-vibe-kit
   ```
2. Masuk ke folder project, lalu jalankan skrip dari folder kit:
   ```bash
   cd ~/projects/NAMA-PROJECT
   ~/lean-vibe-kit/scripts/upgrade-kit.sh
   ```
   Hasil yang benar: ada baris `✓ Kit v<versi> ter-commit di branch chore/upgrade-kit-<versi> (lokal, belum di-push).` (`<versi>` = versi kit terbaru, mis. `1.1.4`).

   Upgrade berikutnya cukup `scripts/upgrade-kit.sh` dari folder project (lokasi kit diingat).
3. Jalankan `claude`, ketik `ke staging`, lalu push sesuai perintah dari Claude.

Yang dilakukan skrip: ambil kit terbaru (`git pull`), buat branch dari branch staging, salin `scripts/`, `.githooks/`, `.claude/hooks/`, `.kit/templates/`, `docs/kit/` (panduan kit; salinan lama `docs/STAGING.md`, `docs/KIT-GUIDE.md`, dan `templates/PROJECT.example.yaml` dihapus), dan `CLAUDE.md`. Di `.claude/settings.json` hanya aturan `.env` yang diganti; aturan Anda yang lain tetap. `docs/ROADMAP.md` dan `docs/KEPUTUSAN.md` hanya dibuat bila belum ada; di ROADMAP lama hanya baris keterangan `- No:` yang disamakan (baris fitur tidak disentuh). `PROJECT.yaml` tidak ditimpa (hanya `kit_version` dan komentar path contoh). Lalu `preflight.sh` dan commit. Tidak push.

| Pesan | Artinya |
|---|---|
| `ada perubahan belum di-commit` | Simpan pekerjaan dulu (ketik `checkpoint` ke Claude), ulangi. |
| `CLAUDE.md project bukan versi kit` | `CLAUDE.md` Anda punya aturan sendiri. Ketik ke Claude: `gabungkan CLAUDE.md dengan <folder-kit>/CLAUDE.md` (mis. `~/lean-vibe-kit/CLAUDE.md`). |
| `lokasi kit belum diketahui` | Jalankan dari folder kit seperti langkah 2: `<folder-kit>/scripts/upgrade-kit.sh`. |
| `app '…' belum punya: commands.dev …` | Ketik ke Claude: `lengkapi commands di PROJECT.yaml`. |
| Project dibuat dari template sebelum v1.1.1 punya `tests/`, `CHANGELOG.md`, dan `README.md` milik kit | Boleh dihapus (bukan milik aplikasi Anda; panduan kini di `docs/kit/KIT-GUIDE.md`). Perintah ini hanya menghapus file kit, test aplikasi tetap: `git rm -r -q tests/run-all.sh tests/lib tests/sim tests/test_*.sh CHANGELOG.md`. Lalu ketik ke Claude: `tulis README.md untuk aplikasi ini`. |

## 5. Kerja sehari-hari

### Yang Anda ketik ke Claude

| Ketik | Claude melakukan |
|---|---|
| Kebutuhan bebas, mis. `tambah tombol logout` | Baris `Estimasi: Claude ±X menit · Anda ±Y menit · kuota ... · jalur ...` (jalur = fitur/subfitur/fix kecil/UI kecil) → alur per fitur di branch → laporan **Hasil · Cara uji · Langkah berikutnya**. |
| `checkpoint` | Simpan pekerjaan + langkah berikutnya, balas 1 baris. Pakai saat limit hampir habis. |
| `lanjut` | Baca posisi kerja dari Git + fitur aktif/berikutnya, lanjutkan. Pakai di sesi atau akun baru. |
| `fitur berikutnya` | Ambil fitur teratas berstatus `belum` di `docs/ROADMAP.md` **versi branch staging** (`main`), lalu mulai alur fitur. Bila Anda masih di branch fitur yang sudah di staging, Claude bilang: mulai dari `main`. |
| Perubahan UI kecil + nama file/halaman, mis. `rapikan tombol Simpan di halaman Shinobi (frontend/src/pages/Shinobi.jsx)` | Jalur ringan: langsung edit maks. 2 file, tanpa brainstorming/plan. Sebut file atau URL halaman agar cepat dan hemat kuota. Screenshot? Crop ke bagian yang diubah. |

**Yang Anda alami per fitur** (aturannya untuk Claude ada di `CLAUDE.md`):

| Saat | Yang Anda lakukan |
|---|---|
| Fitur baru (F00 setup, lalu F01, F02, …) | Jawab maks. 3 pertanyaan, baca rencana + kriteria terima, ketik `setuju`. Subfitur / fix kecil / UI kecil: langsung dikerjakan. Jalur yang dipilih Claude terlihat di baris Estimasi. |
| F00 project web + API | Pilih A (satu domain) atau B (dua layanan). Detail: `docs/kit/STAGING.md` Langkah 0. |
| Fitur butuh fitur lain yang belum di staging | Biasanya diminta UAT + `ke staging` fitur itu dulu. |
| Ada variabel env baru | Buat `.env` sekali dengan perintah dari Claude (`cp .env.example .env`), isi nilainya, ketik `sudah`. Daftar variabel: tabel `docs/DEPLOYMENT.md`. |
| Laporan selesai | UAT lokal: lihat Alur rilis di bawah. |

**Cek skill benar-benar dipakai:** di layar Claude Code muncul baris seperti `Skill(superpowers:brainstorming)`, dan laporan Claude diawali `Skill dipakai: ...`. Bila tidak muncul, ketik: `ikuti alur per fitur di CLAUDE.md`.

### Alur rilis (Claude menyiapkan, Anda push)

| # | Anda ketik ke Claude | Claude melakukan | Anda menjalankan |
|---|---|---|---|
| 1 | — | Laporan + "Cara uji" (diawali `Branch: feat/...`). | Pastikan di branch itu (`git branch --show-current`; bila beda, `git checkout <branch>`), lalu `scripts/dev.sh` (semua app menyala; Ctrl+C untuk berhenti) dan centang checklist kriteria terima. |
| 2 | `ke staging` | `scripts/promote.sh staging`: merge branch fitur ke `main` (lokal). | Perintah push dari Claude, mis. `git push origin main`. Tunggu deploy, uji di URL staging. |
| 3 | `rilis` | `scripts/promote.sh production`: merge `main` ke `production` (lokal). Rilis pertama: branch `production` dibuat otomatis. | Perintah push dari Claude, mis. `git push origin production`. Cek production. |

Hasil yang benar setelah push: tidak ada tulisan `rejected`.

Skrip berhenti aman bila ada perubahan belum disimpan atau konflik; tidak ada yang berubah. Bila branch kerja lain yang belum di staging mengubah file yang sama, `promote.sh` (dan `preflight.sh`) menampilkan `WARN <file> juga diubah di <branch>`.

## 6. Kalau ada masalah

| Pesan / gejala | Solusi |
|---|---|
| `✗ superpowers` / `✗ frontend-design` | Pasang plugin: bagian 2C. |
| `yq tidak ditemukan` / `bukan yq v4` | Ulangi pemasangan `yq` (2A langkah 2 / 2B langkah 3). Ubuntu: `sudo apt remove yq` dulu. |
| `Git hooks belum terpasang` | `scripts/install-hooks.sh` |
| `gitleaks tidak ditemukan` (WARN) | Boleh diabaikan sementara. Sebaiknya pasang (2A langkah 3 / 2B langkah 4). |
| `Permission denied` saat `scripts/...` | `chmod +x scripts/*.sh .githooks/* .claude/hooks/*` |
| `file berakhiran baris Windows (CRLF)` | `git checkout -- .githooks scripts .claude/hooks` |
| `Commit ditolak: terdeteksi kemungkinan secret` | Hapus secret dari file. Simpan di `.env` (tidak ikut commit). |
| `⚠ Ada perubahan migrasi database` (dari `promote.sh`) | Struktur database berubah saat deploy. Saat `rilis`: backup database production dulu, lalu push. |
| `composer.lock butuh PHP ≥ …` (WARN preflight) | Ketik ke Claude: `samakan versi PHP di composer.json`. |
| `CONFLICT` saat `git merge` / `promote.sh` | Ketik ke Claude: `bantu selesaikan konflik merge`. |
| `env() dipakai di luar config/` / `variabel belum ada di .env.example` (WARN preflight) | Ketik ke Claude: `rapikan konfigurasi env sesuai standar`. |
| `WARN <file> juga diubah di <branch>` | Dua branch mengubah file yang sama. Promosikan satu per satu; branch kedua di-UAT lokal ulang sebelum `ke staging`. |
| `command not found` (`yq`, `claude`) | Tutup lalu buka lagi terminal / Git Bash. |

## 7. Isi folder

| Path | Isi |
|---|---|
| `README.md` | Tentang aplikasi Anda (diisi Claude di F00 setup project). |
| `CLAUDE.md` | Aturan Claude (dibaca otomatis tiap sesi). |
| `PROJECT.yaml` | Daftar aplikasi dan perintah test. |
| `scripts/` | Skrip kerja kit. Rincian: tabel di bawah. |
| `.githooks/` | Secret scan saat commit. |
| `.claude/` | Pengaman Claude Code (blokir push, deploy, commit/merge langsung di `main`/`production`, baca/tulis `.env` berisi secret). |
| `docs/` | Dokumen project Anda: `ROADMAP.md` (daftar fitur + status), `KEPUTUSAN.md` (keputusan/preferensi Anda, dimuat otomatis oleh `CLAUDE.md`), `DEPLOYMENT.md`, `plans/`. |
| `docs/kit/` | Panduan kit: `KIT-GUIDE.md` (panduan ini) dan `STAGING.md`. Diperbarui `upgrade-kit.sh`; jangan diedit. |
| `apps/` | Kode aplikasi Anda, satu folder per aplikasi (mis. `apps/api`). Dibuat Claude di F00 dan dicatat di `PROJECT.yaml`. |
| `.kit/` | Bahan kit: contoh `PROJECT.yaml` lengkap (`.kit/templates/`), test, `CHANGELOG.md`, cara menguji kit di `.kit/README.md`. Bukan bagian aplikasi Anda; boleh diabaikan. |

### Isi `scripts/`

Sehari-hari Anda cukup ingat `dev.sh` (uji lokal). `upgrade-kit.sh` hanya saat upgrade kit. Tiga skrip ditandai "Anda (sekali)" dipakai saat persiapan (bagian 2–4). Sisanya dijalankan Claude lewat kata pemicu atau alur per fitur.

| Skrip | Gunanya | Siapa yang menjalankan |
|---|---|---|
| `dev.sh` | Menyalakan semua aplikasi sekaligus untuk uji lokal (Ctrl+C untuk berhenti). | Anda |
| `upgrade-kit.sh` | Memperbarui kit di project ke versi terbaru (tanpa push). | Anda |
| `install-hooks.sh` | Memasang pemeriksaan otomatis saat commit (secret scan). | Anda (sekali) |
| `preflight.sh` | Cek kesiapan: alat, hooks, `PROJECT.yaml`, konfigurasi env, versi kit. | Anda (sekali), lalu Claude tiap fitur |
| `check-plugins.sh` | Cek plugin Superpowers dan Frontend Design terpasang. | Anda (sekali) |
| `save.sh` | Simpan pekerjaan + langkah berikutnya sebagai commit. | Claude (`checkpoint`, tiap task) |
| `resume.sh` | Ringkasan posisi kerja + fitur aktif/berikutnya. | Claude (`lanjut`, `fitur berikutnya`) |
| `promote.sh` | Merge lokal ke staging atau production, lalu mencetak perintah push. | Claude (`ke staging`, `rilis`) |
| `check.sh` | Test + lint + build aplikasi yang berubah, sebelum UAT lokal. | Claude |
| `run.sh` | Menjalankan perintah satu aplikasi dari `PROJECT.yaml`, mis. `scripts/run.sh web test`. | Claude |
| `VERSION` | Nomor versi kit terpasang (`scripts/VERSION`, tampil di `preflight.sh` dan `resume.sh`). | — (dibaca skrip) |
| `lib/` | Fungsi bersama (`common.sh`, `roadmap.sh`), dipakai skrip lain. | — (tidak dijalankan langsung) |
