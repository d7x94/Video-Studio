#!/usr/bin/env bash
# Dong goi skill thu-bong-3d thanh zip de tai len claude.ai (Settings > Skills).
# Dung:  bash tools/package_thu_bong_3d.sh [OUT.zip]   (mac dinh: dist/thu-bong-3d.zip)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$(realpath -m "${1:-$ROOT/dist/thu-bong-3d.zip}")"
mkdir -p "$(dirname "$OUT")"; rm -f "$OUT"
VER="$(tr -d '[:space:]' < "$ROOT/thu-bong-3d/VERSION")"
[[ "$VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "VERSION khong dung dinh dang X.Y.Z: $VER"; exit 1; }
grep -qF "Phiên bản skill: $VER " "$ROOT/thu-bong-3d/SKILL.md" || { echo "SKILL.md khong co dong 'Phiên bản skill: $VER'"; exit 1; }
grep -qF "## [$VER]" "$ROOT/thu-bong-3d/CHANGELOG.md" || { echo "thu-bong-3d/CHANGELOG.md thieu muc [$VER]"; exit 1; }
python3 -m py_compile "$ROOT"/thu-bong-3d/scripts/*.py "$ROOT"/thu-bong-3d/thuvien/*.py "$ROOT"/thu-bong-3d/vi-du/*/*.py
python3 -I - "$ROOT/thu-bong-3d/SKILL.md" <<'PY'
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
( cd "$ROOT" && zip -9 -qrD "$OUT" thu-bong-3d -x '*/__pycache__/*' '*/.ruff_cache/*' '*.pyc' '*/.DS_Store' )
N="$(unzip -Z1 "$OUT" | wc -l)"
[ "$N" -le 200 ] || { echo "Zip co $N file, vuot gioi han 200 cua claude.ai"; exit 1; }
unzip -Z1 "$OUT" | grep -v '^thu-bong-3d/' && { echo "Zip co file ngoai thu muc skill"; exit 1; } || true
echo "So file trong zip: $N/200"
echo "Da dong goi: $OUT ($(du -h "$OUT" | cut -f1))"
