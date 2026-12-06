#!/usr/bin/env bash
# Dang am thanh CC0 (Kenney) len GitHub Release theo video-studio/assets/am-thanh/am-thanh-cc0.json.
# kenney.nl chan tai tu dong, nen nguon la zip goc tai tay tu trang goc tung goi:
#   - tren may: --zip GOI=FILE.zip
#   - trong Actions: zip cung ten goi[...].zip_goc.ten da dinh kem vao chinh release nay (sua release tren GitHub, keo tha file)
# File co ban_sao=true con lay duoc tu ban sao GitHub ghim commit. Moi file kiem kich thuoc va sha256 truoc khi tai len.
# Tao release (neu chua co) truoc, roi chi tai len file con thieu; khong ghi de file da co.
# Thieu nguon: dinh kem zip goc vao release roi chay lai workflow am-thanh.yml (nut "Run workflow").
# Dung:  bash tools/publish_am_thanh.sh [THU_MUC_TAM] [--chi-tai] [--zip GOI=FILE.zip ...]   (mac dinh: dist/am-thanh)
#        --chi-tai: chi gom va kiem file vao thu muc tam, khong goi GitHub.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MANIFEST="$ROOT/video-studio/assets/am-thanh/am-thanh-cc0.json"
HT="$ROOT/tools/publish_am_thanh_ho_tro.py"
CHI_TAI=0; DIR=""; ZIPS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --chi-tai) CHI_TAI=1 ;;
    --zip) [ $# -ge 2 ] || { echo "[LOI] --zip can GOI=FILE.zip" >&2; exit 2; }; ZIPS+=("$2"); shift ;;
    --zip=*) ZIPS+=("${1#--zip=}") ;;
    -*) echo "[LOI] co khong ro: $1" >&2; exit 2 ;;
    *) DIR="$1" ;;
  esac
  shift
done
OUT="$(realpath -m -- "${DIR:-$ROOT/dist/am-thanh}")"
mkdir -p "$OUT"
TAG="$(python3 "$HT" tag "$MANIFEST")"

HAVE=""
if [ "$CHI_TAI" = 0 ]; then
  if ! gh release view "$TAG" >/dev/null 2>&1; then
    gh release create "$TAG" --title "Am thanh CC0 Kenney ($TAG)" --notes "$(python3 "$HT" notes "$MANIFEST")" --latest=false
  fi
  HAVE="$(gh release view "$TAG" --json assets --jq '.assets[].name')"
  # Zip goc da dinh kem vao release: tai ve lam nguon cho goi chua co --zip
  ZDIR="$(mktemp -d)"
  while IFS=$'\t' read -r g ten; do
    co=0
    for z in "${ZIPS[@]+"${ZIPS[@]}"}"; do [ "${z%%=*}" = "$g" ] && co=1; done
    if [ "$co" = 0 ] && grep -qxF "$ten" <<<"$HAVE"; then
      gh release download "$TAG" -p "$ten" -D "$ZDIR"
      ZIPS+=("$g=$ZDIR/$ten")
    fi
  done < <(python3 "$HT" zips "$MANIFEST")
fi

HAVE="$HAVE" python3 "$HT" gom "$MANIFEST" "$OUT" "$CHI_TAI" "${ZIPS[@]+"${ZIPS[@]}"}"
[ "$CHI_TAI" = 1 ] && exit 0

# SHA256SUMS: tai len neu chua co (danh muc doi thi dat release_tag moi, khong ghi de)
grep -qxF SHA256SUMS <<<"$HAVE" || echo SHA256SUMS >> "$OUT/.can-tai-len"
while IFS= read -r n; do
  [ -n "$n" ] || continue
  gh release upload "$TAG" "$OUT/$n"; echo "[TAI LEN] $n"
done < "$OUT/.can-tai-len"
echo "[OK] release $TAG du file"
