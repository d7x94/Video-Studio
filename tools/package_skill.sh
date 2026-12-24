#!/usr/bin/env bash
# Dong goi skill thanh zip de tai len claude.ai (Settings > Skills).
# Dung:  bash tools/package_skill.sh [OUT.zip]   (mac dinh: dist/video-studio.zip)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$(realpath -m "${1:-$ROOT/dist/video-studio.zip}")"
mkdir -p "$(dirname "$OUT")"; rm -f "$OUT"
# So phien ban: file VERSION phai dung dinh dang X.Y.Z va khop dong "Phien ban skill" trong SKILL.md
VER="$(tr -d '[:space:]' < "$ROOT/video-studio/VERSION")"
[[ "$VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "VERSION khong dung dinh dang X.Y.Z: $VER"; exit 1; }
grep -qF "Phiên bản skill: $VER " "$ROOT/video-studio/SKILL.md" || { echo "SKILL.md khong co dong 'Phiên bản skill: $VER'"; exit 1; }
grep -qF "## [$VER]" "$ROOT/CHANGELOG.md" || { echo "CHANGELOG.md thieu muc [$VER]"; exit 1; }
# claude.ai tu choi skill co description dai hon 1024 ky tu; bao som khi con duoi 64 ky tu du phong
python3 -I - "$ROOT/video-studio/SKILL.md" <<'PY'
import re, sys
t = open(sys.argv[1], encoding="utf-8").read()
m = re.search(r'^description:\s*"((?:[^"\\]|\\.)*)"\s*$', t, re.M)
if not m:
    sys.exit("SKILL.md: khong doc duoc dong description (phai la chuoi trong ngoac kep tren mot dong)")
n = len(m.group(1).replace('\\"', '"'))
if n > 1024:
    sys.exit(f"SKILL.md: description dai {n} ky tu, vuot gioi han 1024 cua claude.ai")
print(f"[{'CANH BAO' if n > 960 else 'OK'}] description {n}/1024 ky tu")
PY
# SKILL.md nap o moi job: chan phinh lai. Can them chu thi dua chi tiet sang references/ (doi chieu bang tools/doi_chieu_skill.py)
KB_MAX=57000; KB="$(wc -c < "$ROOT/video-studio/SKILL.md")"
[ "$KB" -le "$KB_MAX" ] || { echo "SKILL.md dai $KB byte, vuot muc $KB_MAX: chuyen bot chi tiet sang references/"; exit 1; }
echo "[OK] SKILL.md $KB/$KB_MAX byte"
bash "$ROOT/tools/build_lineart.sh" --check
bash "$ROOT/tools/build_chibi.sh" --check
python3 "$ROOT/tools/build_chibipy.py" --check
python3 "$ROOT/video-studio/scripts/vai.py" kiem   # ho so vai phai hop le truoc khi dong goi
# Nguon build (assets/lineart/src, assets/chibi/src) chi dung khi sua repo, khong dung luc chay skill: bo khoi zip
# de khong vuot gioi han 200 file cua claude.ai. Khong tao muc thu muc (-D) vi chung cung co the bi dem.
( cd "$ROOT" && zip -9 -qrD "$OUT" video-studio -x '*/__pycache__/*' '*.pyc' '*/.DS_Store' \
    'video-studio/assets/lineart/src/*' 'video-studio/assets/chibi/src/*' )
N="$(unzip -Z1 "$OUT" | wc -l)"
[ "$N" -le 200 ] || { echo "Zip co $N file, vuot gioi han 200 cua claude.ai"; exit 1; }
echo "So file trong zip: $N/200"
echo "Da dong goi: $OUT ($(du -h "$OUT" | cut -f1))"
