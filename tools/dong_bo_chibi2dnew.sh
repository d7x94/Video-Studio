#!/usr/bin/env bash
# Chep ban chup cac file nen cua video-studio sang chibi2dnew/ de skill chibi2dnew chay doc lap (khong goi sang video-studio luc chay).
# Dung:  bash tools/dong_bo_chibi2dnew.sh   (chay lai khi muon lay ban sua moi tu video-studio; file chi co o chibi2dnew/ khong bi dong den)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/video-studio"; DST="$ROOT/chibi2dnew"
SCRIPTS="setup.sh tts.py moc_tu.py inject.py trang_thai.py vai.py render.sh chuan_am.sh check_output.py kiem_bo_cuc.py anh_bia.py nhac_nen.py package.py khoa_kich_ban.py ma_khang_dinh.py chibipy_ve.py"
mkdir -p "$DST/scripts" "$DST/assets/chibipy" "$DST/templates" "$DST/references"
for f in $SCRIPTS; do cp "$SRC/scripts/$f" "$DST/scripts/$f"; done
cp "$SRC/assets/voice-models.json" "$DST/assets/"
cp "$SRC/assets/chibipy/chibipy.js" "$SRC/assets/chibipy/thu-vien.json" "$DST/assets/chibipy/"
cp "$SRC/templates/portrait-chibipy.html" "$DST/templates/"
cp "$SRC/references/giong-doc.md" "$SRC/references/anh-bia-tiktok.md" "$SRC/references/nhac-nen.md" "$SRC/references/nhan-vat-chibi-py.md" "$DST/references/"
rm -rf "$DST/vai" "$DST/tinh-cach"; cp -r "$SRC/vai" "$SRC/tinh-cach" "$DST/"
cp "$SRC/VERSION" "$DST/VERSION.goc"
# Tep moi truong rieng (chibi2dnew.env) de cai chibi2dnew khong ghi de STUDIO_SKILL cua video-studio trong studio.env
for f in setup.sh anh_bia.py kiem_bo_cuc.py render.sh; do sed -i 's/studio\.env/chibi2dnew.env/g' "$DST/scripts/$f"; done
echo "Da dong bo chibi2dnew tu video-studio $(tr -d '[:space:]' < "$SRC/VERSION")"
