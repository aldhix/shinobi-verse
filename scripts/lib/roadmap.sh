#!/usr/bin/env bash
# Fungsi docs/ROADMAP.md. Di-source oleh resume.sh dan promote.sh.
# Baris fitur: | No | Fitur | Estimasi | Status | Branch |   (No diawali F, mis. F01, F01a)

ROADMAP_FILE="docs/ROADMAP.md"

# roadmap_rows [ref] → baris "no<TAB>fitur<TAB>estimasi<TAB>status<TAB>branch"
#   tanpa ref: file di working tree; dengan ref (mis. main): isi file di branch itu (git show).
roadmap_rows() {
  local parse='/^\|[[:space:]]*F[0-9]/ {
    for (i = 2; i <= 6; i++) { gsub(/^[[:space:]]+|[[:space:]]+$/, "", $i) }
    print $2 "\t" $3 "\t" $4 "\t" $5 "\t" $6 }'
  if [ -n "${1:-}" ]; then
    git show "$1:$ROADMAP_FILE" 2>/dev/null | awk -F'|' "$parse"
  else
    [ -f "$ROADMAP_FILE" ] || return 0
    awk -F'|' "$parse" "$ROADMAP_FILE"
  fi
}

# roadmap_has <ref> → 0 bila ROADMAP ada di branch itu.
roadmap_has() { git cat-file -e "$1:$ROADMAP_FILE" 2>/dev/null; }

# roadmap_set_status <mode> <nilai> <status-baru>
#   mode=branch : ubah baris dengan Branch = nilai
#   mode=status : ubah semua baris dengan Status = nilai
# Mengembalikan 0 bila file berubah.
roadmap_set_status() {
  [ -f "$ROADMAP_FILE" ] || return 1
  local tmp; tmp="$(mktemp)"
  awk -F'|' -v OFS='|' -v mode="$1" -v val="$2" -v new="$3" '
    /^\|[[:space:]]*F[0-9]/ {
      b = $6; s = $5; gsub(/^[[:space:]]+|[[:space:]]+$/, "", b); gsub(/^[[:space:]]+|[[:space:]]+$/, "", s)
      if ((mode == "branch" && b == val) || (mode == "status" && s == val)) { $5 = " " new " " }
    } { print }' "$ROADMAP_FILE" > "$tmp"
  if cmp -s "$tmp" "$ROADMAP_FILE"; then rm -f "$tmp"; return 1; fi
  cat "$tmp" > "$ROADMAP_FILE"; rm -f "$tmp"; return 0
}
