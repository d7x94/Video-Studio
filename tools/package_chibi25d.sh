#!/usr/bin/env bash
# Dong goi skill chibi25d thanh zip de tai len claude.ai (Settings > Skills).
# Dung:  bash tools/package_chibi25d.sh [OUT.zip]   (mac dinh: dist/chibi25d.zip)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$(realpath -m "${1:-$ROOT/dist/chibi25d.zip}")"
mkdir -p "$(dirname "$OUT")"; rm -f "$OUT"
VER="$(tr -d '[:space:]' < "$ROOT/chibi25d/VERSION")"
[[ "$VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "VERSION khong dung dinh dang X.Y.Z: $VER"; exit 1; }
grep -qF "Phiên bản skill: $VER " "$ROOT/chibi25d/SKILL.md" || { echo "SKILL.md khong co dong 'Phiên bản skill: $VER'"; exit 1; }
grep -qF "## [$VER]" "$ROOT/chibi25d/CHANGELOG.md" || { echo "chibi25d/CHANGELOG.md thieu muc [$VER]"; exit 1; }
for f in "$ROOT"/chibi25d/scripts/*.sh; do bash -n "$f"; done
python3 -m py_compile "$ROOT"/chibi25d/scripts/*.py "$ROOT"/chibi25d/canvas/*.py "$ROOT"/chibi25d/hq/*.py
for f in "$ROOT"/chibi25d/canvas/*.sh; do bash -n "$f"; done
python3 "$ROOT/tools/kiem_hq_kich_ban.py"
if command -v node >/dev/null; then for f in "$ROOT"/chibi25d/canvas/*.js "$ROOT"/chibi25d/canvas/engine/*.js "$ROOT"/chibi25d/vi-du/canvas-*/scene.js "$ROOT"/chibi25d/hq/*.js "$ROOT"/chibi25d/vi-du/hq-mau/v1.js "$ROOT"/chibi25d/vi-du/hq-tran/v1.js "$ROOT"/chibi25d/vi-du/hq-thoai/v1.js; do node --check "$f"; done; node "$ROOT/tools/kiem_chibi25d_hq.js"; node "$ROOT/tools/kiem_dao_dien.js"; fi
python3 -I - "$ROOT/chibi25d/SKILL.md" <<'PY'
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
( cd "$ROOT" && zip -9 -qrD "$OUT" chibi25d -x '*/__pycache__/*' '*.pyc' '*/.DS_Store' )
N="$(unzip -Z1 "$OUT" | wc -l)"
[ "$N" -le 200 ] || { echo "Zip co $N file, vuot gioi han 200 cua claude.ai"; exit 1; }
unzip -Z1 "$OUT" | grep -v '^chibi25d/' && { echo "Zip co file ngoai thu muc skill"; exit 1; } || true
echo "So file trong zip: $N/200"
echo "Da dong goi: $OUT ($(du -h "$OUT" | cut -f1))"
