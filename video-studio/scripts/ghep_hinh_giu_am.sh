#!/usr/bin/env bash
# Ghep hinh moi voi tieng cua ban cuoi cu, khi chi doi lop hinh (vd phu de) con am thanh khong doi.
# Dung:  bash ghep_hinh_giu_am.sh HINH_MOI.mp4 AM_CU.mp4 OUT.mp4
#   HINH_MOI: ban render moi (thuong la ban khong nhac, vd renders/final_portrait.khong-nhac.mp4); chi lay luong hinh.
#   AM_CU:    ban cuoi da tron nhac va chuan am (renders/final_portrait.mp4); chi lay luong tieng.
#   OUT:      khac HINH_MOI va AM_CU (khong ghi de tai cho).
# Hinh va tieng deu copy, khong ma hoa lai, nen am luong giu nguyen. Lech do dai qua 0,3 giay thi bao [CANH BAO]
# (thoi luong hinh phai khong doi so voi ban cu; neu doi kich ban hay loi doc thi phai tron va chuan am lai).
# Sau khi ghep nen chay check_output.py --chuan-am nhu moi ban cuoi.
set -euo pipefail
LC_ALL=C; export LC_ALL
die() { echo "[LOI] ghep_hinh_giu_am.sh: $*" >&2; exit 1; }

V="${1:-}"; A="${2:-}"; OUT="${3:-}"
[ -n "$V" ] && [ -n "$A" ] && [ -n "$OUT" ] || die "dung: bash ghep_hinh_giu_am.sh HINH_MOI.mp4 AM_CU.mp4 OUT.mp4"
command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null || die "can ffmpeg va ffprobe"
[ -f "$V" ] || die "khong thay file hinh: $V"
[ -f "$A" ] || die "khong thay file am: $A"
[ "$(realpath -m "$OUT")" != "$(realpath "$V")" ] && [ "$(realpath -m "$OUT")" != "$(realpath "$A")" ] || die "OUT phai khac hai file vao"
[ -n "$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_type -of csv=p=0 "$V")" ] || die "$V khong co luong hinh"
[ -n "$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_type -of csv=p=0 "$A")" ] || die "$A khong co luong tieng"

dv=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$V")
da=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 "$A")
case "$dv$da" in *N/A*|'') dv=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); da=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$A") ;; esac
lech=$(awk -v a="$dv" -v b="$da" 'BEGIN{d=a-b; if(d<0)d=-d; printf "%.3f", d}')
if awk -v l="$lech" 'BEGIN{exit !(l>0.3)}'; then
  echo "[CANH BAO] hinh ${dv}s, tieng ${da}s, lech ${lech}s: hinh moi co khop ban cu khong? Neu doi loi doc hay thoi luong, hay tron va chuan am lai."
fi

mkdir -p "$(dirname "$(realpath -m "$OUT")")"
TMP="$(dirname "$(realpath -m "$OUT")")/.dang-ghep-$(basename "$OUT")"
trap 'rm -f "$TMP"' EXIT
ffmpeg -v error -y -i "$V" -i "$A" -map 0:v:0 -map 1:a:0 -c copy -movflags +faststart -f mp4 "$TMP" || die "ffmpeg ghep that bai"
[ -s "$TMP" ] || die "khong tao ra file"
mv -f "$TMP" "$OUT"
echo "Da ghep hinh $(basename "$V") voi tieng $(basename "$A") -> $OUT (hinh ${dv}s, tieng ${da}s)"
