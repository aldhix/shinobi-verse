#!/usr/bin/env bash
# docs/ROADMAP.md: resume.sh menampilkan fitur aktif/berikutnya; promote.sh memperbarui status.
source "$(dirname "$0")/lib/assert.sh"
source "$(dirname "$0")/lib/fixture.sh"

make_repo
cd "$REPO" || exit 1
assert_exit 0 "template roadmap kosong → resume tetap sukses" -- scripts/resume.sh
assert_contains "$OUT" "Roadmap: kosong" "roadmap kosong dilaporkan"

cat >> docs/ROADMAP.md <<'T'
| F01 | Kategori | ±2 jam | sedang | feat/F01-kategori |
| F01a | Filter kategori | ±1 jam | belum | - |
| F02 | Laporan | ±3 jam | belum | - |
T
git add -A; git commit -qm roadmap
git checkout -q -b feat/F01-kategori
echo a > a.txt; git add a.txt; git commit -qm a
assert_exit 0 "resume dengan roadmap" -- scripts/resume.sh
assert_contains "$OUT" "Fitur aktif: F01 Kategori (sedang)" "fitur aktif"
assert_contains "$OUT" "Fitur berikutnya: F01a Filter kategori" "fitur berikutnya = baris belum teratas"

assert_exit 0 "ke staging" -- scripts/promote.sh staging
assert_contains "$(git show main:docs/ROADMAP.md)" "| F01 | Kategori | ±2 jam | staging | feat/F01-kategori |" "status staging di main"
assert_contains "$(git show main:docs/ROADMAP.md)" "| F01a | Filter kategori | ±1 jam | belum | - |" "baris lain tidak berubah"
assert_eq "merge: feat/F01-kategori ke main" "$(git log -1 --format=%s main)" "satu commit merge (status ikut di dalamnya)"
assert_eq "" "$(git status --porcelain)" "working tree bersih"

assert_exit 0 "rilis" -- scripts/promote.sh production
assert_contains "$(git show production:docs/ROADMAP.md)" "| F01 | Kategori | ±2 jam | rilis | feat/F01-kategori |" "status rilis di production"

# checkpoint di branch staging (main): hanya docs/ROADMAP.md yang boleh disimpan.
git checkout -q main
echo "| F03 | Ekspor | ±1 jam | belum | - |" >> docs/ROADMAP.md
assert_exit 0 "save di main: hanya ROADMAP → diizinkan" -- scripts/save.sh "roadmap" "fitur berikutnya"
assert_eq "docs: roadmap" "$(git log -1 --format=%s)" "commit docs roadmap"
echo x > lain.txt
assert_exit 2 "save di main: file lain → ditolak" -- scripts/save.sh "campur"
rm lain.txt
git checkout -q production
echo "| F04 | X | ±1 jam | belum | - |" >> docs/ROADMAP.md
assert_exit 2 "save di production: ROADMAP pun ditolak" -- scripts/save.sh "roadmap"
git checkout -q -- docs/ROADMAP.md

# docs/KEPUTUSAN.md: boleh disimpan di branch staging.
git checkout -q main
echo "- 2026-12-05: UAT lokal selalu pakai scripts/dev.sh" >> docs/KEPUTUSAN.md
assert_exit 0 "save di main: hanya KEPUTUSAN → diizinkan" -- scripts/save.sh "keputusan dev.sh"
finish
