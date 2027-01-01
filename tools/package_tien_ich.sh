#!/usr/bin/env bash
# Dong goi skill tien ich (phu-de-video, tai-media-mxh) thanh zip de tai len claude.ai (Settings > Skills).
# Dung:  bash tools/package_tien_ich.sh TEN_SKILL [OUT.zip]   (mac dinh: dist/TEN_SKILL.zip)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TEN="${1:?thieu ten skill}"
OUT="$(realpath -m "${2:-$ROOT/dist/$TEN.zip}")"
mkdir -p "$(dirname "$OUT")"; rm -f "$OUT"
VER="$(tr -d '[:space:]' < "$ROOT/$TEN/VERSION")"
[[ "$VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "VERSION khong dung dinh dang X.Y.Z: $VER"; exit 1; }
grep -qF "Phiên bản skill: $VER " "$ROOT/$TEN/SKILL.md" || { echo "SKILL.md khong co dong 'Phiên bản skill: $VER'"; exit 1; }
grep -qF "## [$VER]" "$ROOT/$TEN/CHANGELOG.md" || { echo "$TEN/CHANGELOG.md thieu muc [$VER]"; exit 1; }
python3 -m py_compile "$ROOT/$TEN"/scripts/*.py
python3 -I - "$ROOT/$TEN/SKILL.md" <<'PY'
import re, sys
t = open(sys.argv[1], encoding="utf-8").read()
m = re.search(r'^description:\s*"((?:[^"\\]|\\.)*)"\s*$', t, re.M)
if not m:
    sys.exit("SKILL.md: khong doc duoc dong description")
n = len(m.group(1))
if n > 1024:
    sys.exit(f"SKILL.md: description dai {n} ky tu, vuot gioi han 1024")
print(f"[OK] description {n}/1024 ky tu")
PY
( cd "$ROOT" && zip -9 -qrD "$OUT" "$TEN" -x '*/__pycache__/*' '*.pyc' '*/.DS_Store' )
unzip -Z1 "$OUT" | grep -v "^$TEN/" && { echo "Zip co file ngoai thu muc skill"; exit 1; } || true
echo "Da dong goi: $OUT ($(du -h "$OUT" | cut -f1))"
