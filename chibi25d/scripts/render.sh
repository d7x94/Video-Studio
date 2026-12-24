#!/usr/bin/env bash
# Kiem tra va render mot composition.
# Dung:  bash render.sh BUILD_DIR preview|final OUT.mp4
#   Canh 3D: khoang 13 giay render cho moi giay video o CA HAI che do (ban nhap khong nhanh hon).
#   Video 3D dai hon khoang 40 giay se vuot 10 phut: chay lenh nay o che do nen.
#   preview: chat luong nhap, nhanh, de duyet
#   final:   chat luong mac dinh cua HyperFrames ("looks", CRF 16)
set -euo pipefail
source "${STUDIO_HOME:-$HOME/studio}/chibi25d.env"

BUILD="$(cd "$1" && pwd)"; MODE="$2"; OUT="$(realpath -m "$3")"
mkdir -p "$(dirname "$OUT")"
cd "$BUILD"

# Tranh render lap: neu OUT da co va moi hon moi file cua composition thi dung lai ban do.
# (Agent dung canh da render nhap; dieu phoi vien goi lai lenh nay se khong ton them thoi gian.)
# Ep render lai: FORCE=1 bash render.sh ...
if [ "${FORCE:-0}" != 1 ] && [ -s "$OUT" ] && \
   [ -z "$(find . -type f -newer "$OUT" -not -path './.hyperframes/*' -not -path './snaps/*' -print -quit)" ]; then
  echo "Bo qua render: $OUT con moi hon composition (FORCE=1 de render lai)"
  exit 0
fi

# Mot du an chi co dung mot index.html goc. File .html khac o thu muc nay co data-composition-id (vd ban sao luu
# index.tung-tu.html) lam lint bao multiple_root_compositions va render dung. De ban sao luu ngoai build/.
THUA="$(grep -l 'data-composition-id' ./*.html 2>/dev/null | grep -v '^\./index\.html$' || true)"
if [ -n "$THUA" ]; then
  echo "[LOI] $BUILD co file .html goc thua (lam lint bao multiple_root_compositions):"
  echo "$THUA"
  echo "Chuyen ra ngoai build/ (vd qa/) roi chay lai."
  exit 1
fi

# Lint truoc: loi cu phap composition thi dung som, khoi ton thoi gian render
hyperframes lint || { echo "[LOI] Lint that bai, sua composition truoc khi render"; exit 1; }

case "$MODE" in
  preview) QUALITY=draft ;;
  final)   QUALITY=looks ;;
  *) echo "MODE phai la preview hoac final"; exit 1 ;;
esac

# Render ra file tam canh OUT, xong moi doi ten: lenh bi cat giua chung (vd qua 10 phut)
# thi khong de lai OUT do dang ma lan chay sau tuong la da xong.
PART="$(dirname "$OUT")/.dang-render-$(basename "$OUT")"
rm -f "$PART"
trap 'rm -f "$PART"' EXIT
START=$(date +%s)
# May tu 4 nhan: 2 worker (mac dinh "auto" chi chay 1 worker tren may 4 nhan da do). May it nhan giu auto. Ep so khac: HF_WORKERS=N.
W="${HF_WORKERS:-}"
[ -n "$W" ] || { [ "$(nproc 2>/dev/null || echo 1)" -ge 4 ] && W=2; }
hyperframes render -o "$PART" -q "$QUALITY" --quiet ${W:+-w "$W"}
[ -s "$PART" ] || { echo "[LOI] Render khong tao ra file: $PART"; exit 1; }
mv -f "$PART" "$OUT"
echo "Render $MODE xong sau $(( $(date +%s) - START ))s: $OUT"
# Ghi trang thai du an (im lang, khong bao gio lam render that bai): ban nhap xong = buoc 5, ban cuoi dang lam = buoc 7.
PROJ="$(cd "$BUILD/../.." 2>/dev/null && pwd || true)"
if [ -n "$PROJ" ]; then
  if [ "$MODE" = preview ]; then TB=5; TS=xong; else TB=7; TS=dang-lam; fi
  python3 "$(dirname "${BASH_SOURCE[0]}")/trang_thai.py" tu-dong "$PROJ" "$TB" "$TS" \
    --ghi-chu "render $MODE $(basename "$BUILD") $(( $(date +%s) - START ))s" >/dev/null 2>&1 || true
fi
