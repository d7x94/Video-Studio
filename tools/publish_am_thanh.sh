#!/usr/bin/env bash
# Dang am thanh CC0 (Kenney) len GitHub Release theo video-studio/assets/am-thanh/am-thanh-cc0.json.
# File nao release chua co thi lay tu: zip goc Kenney (--zip GOI=FILE.zip, tai tay tu trang goc vi kenney.nl chan tai
# tu dong), hoac ban sao GitHub ghim commit neu file co ban_sao=true. Moi file kiem kich thuoc va sha256 truoc khi tai len.
# Tao release (neu chua co) va chi tai len file con thieu; khong ghi de file da co.
# Trong GitHub Actions (am-thanh.yml) khong co zip goc: file khong co ban_sao ma release chua co thi bao loi,
# nguoi bao tri chay lenh nay mot lan tren may co zip goc va GH_TOKEN quyen contents:write.
# Dung:  bash tools/publish_am_thanh.sh [THU_MUC_TAM] [--chi-tai] [--zip GOI=FILE.zip ...]   (mac dinh: dist/am-thanh)
#        --chi-tai: chi gom va kiem file vao thu muc tam, khong goi GitHub.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MANIFEST="$ROOT/video-studio/assets/am-thanh/am-thanh-cc0.json"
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

TAG="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['release_tag'])" "$MANIFEST")"
CO_RELEASE=0; HAVE=""
if [ "$CHI_TAI" = 0 ] && gh release view "$TAG" >/dev/null 2>&1; then
  CO_RELEASE=1; HAVE="$(gh release view "$TAG" --json assets --jq '.assets[].name')"
fi

# Gom file con thieu vao OUT, kiem sha256. Ghi danh sach can tai len vao OUT/.can-tai-len
HAVE="$HAVE" TOOLS="$ROOT/tools" python3 - "$MANIFEST" "$OUT" "$CHI_TAI" "${ZIPS[@]}" <<'PY'
import hashlib, json, os, subprocess, sys, urllib.parse
from pathlib import Path
sys.path.insert(0, os.environ["TOOLS"])
from kiem_kenney_goc import doc_zip  # doc ca zip bi cut (chi file CRC khop)
m = json.load(open(sys.argv[1])); out = Path(sys.argv[2]); chi_tai = sys.argv[3] == "1"
zips = {}
for x in sys.argv[4:]:
    g, _, p = x.partition("=")
    if g not in m["goi"] or not p:
        sys.exit(f"[LOI] --zip {x}: can GOI=FILE.zip, GOI thuoc {', '.join(m['goi'])}")
    zips[g] = doc_zip(p)[0]
have = set(os.environ.get("HAVE", "").split())
def sha(b): return hashlib.sha256(b).hexdigest()
can, thieu = [], []
for f in m["files"]:
    if not chi_tai and f["asset"] in have:
        continue
    dest = out / f["asset"]
    b = dest.read_bytes() if dest.exists() else b""
    if not (len(b) == f["size"] and sha(b) == f["sha256"]):
        b = b""
        if f["goi"] in zips:  # tim theo sha256 (ten trong zip goc co the khac ten trong danh muc)
            b = next((x for x in zips[f["goi"]].values() if hashlib.sha256(x).hexdigest() == f["sha256"]), b"")
        elif f.get("ban_sao"):
            url = m["nguon"]["mau_url"].replace("{thu_muc}", urllib.parse.quote(m["goi"][f["goi"]]["thu_muc_nguon"])).replace("{path}", urllib.parse.quote(f["path"]))
            b = subprocess.run(["curl", "-fsSL", "--retry", "3", url], check=True, capture_output=True).stdout
        if not b:
            thieu.append(f["asset"]); continue
        if len(b) != f["size"] or sha(b) != f["sha256"]:
            sys.exit(f"[LOI] {f['asset']}: kich thuoc hoac sha256 khong khop danh muc")
        dest.write_bytes(b)
    can.append(f["asset"])
if thieu:
    goi = sorted({a.split("--", 1)[0] for a in thieu})
    sys.exit(f"[LOI] {len(thieu)} file chua co tren release va khong lay duoc (goi: {', '.join(goi)}). "
             "Tai zip goc tu trang goc tung goi roi chay: bash tools/publish_am_thanh.sh --zip GOI=FILE.zip ...")
(out / "SHA256SUMS").write_text("".join(f"{f['sha256']}  {f['asset']}\n" for f in m["files"]))
(out / ".can-tai-len").write_text("".join(a + "\n" for a in can))
print(f"[OK] {len(can)} file can tai len khop danh muc; {len(m['files']) - len(can)} file release da co")
PY
[ "$CHI_TAI" = 1 ] && exit 0

if [ "$CO_RELEASE" = 0 ]; then
  NOTES="$(python3 - "$MANIFEST" <<'PY'
import json, sys
m = json.load(open(sys.argv[1]))
print("Am thanh CC0 cua Kenney (www.kenney.nl) cho skill video-studio, chep nguyen ban (khong sua) tu zip chinh thuc tren trang goc moi goi.\n")
for k, g in m["goi"].items():
    z = g.get("zip_goc")
    print(f"- {g['ten']}: {g['trang_goc']}" + (f" (zip {z['ten']}, sha256 {z['sha256']}, doi chieu {z['ngay_doi_chieu']})" if z else ""))
print(f"\nGiay phep: Creative Commons CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/), kiem tren trang goc moi goi ngay {m['checked']} va trong License.txt cua zip.")
print("Ten file: <goi>--<ten goc>, \"/\" thay bang \"--\". Ma kiem tra trong SHA256SUMS, khop video-studio/assets/am-thanh/am-thanh-cc0.json.")
print("Khong xoa hay tao lai release nay: lay_am_thanh.py tro thang vao ten tag.")
PY
)"
  gh release create "$TAG" --title "Am thanh CC0 Kenney ($TAG)" --notes "$NOTES" --latest=false
fi
# SHA256SUMS: tai len neu chua co (danh muc doi thi dat release_tag moi, khong ghi de)
grep -qxF SHA256SUMS <<<"$HAVE" || echo SHA256SUMS >> "$OUT/.can-tai-len"
while IFS= read -r n; do
  [ -n "$n" ] || continue
  gh release upload "$TAG" "$OUT/$n"; echo "[TAI LEN] $n"
done < "$OUT/.can-tai-len"
echo "[OK] release $TAG du file"
