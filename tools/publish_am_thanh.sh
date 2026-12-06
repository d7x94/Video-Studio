#!/usr/bin/env bash
# Dang am thanh CC0 (Kenney) len GitHub Release theo video-studio/assets/am-thanh/am-thanh-cc0.json.
# Tai tung file tu ban sao GitHub dung commit da ghim, kiem kich thuoc va sha256, roi tao release
# (neu chua co) va tai len nhung file con thieu. Khong ghi de file da co.
# Chay trong GitHub Actions (workflow am-thanh.yml), can GH_TOKEN co quyen contents:write.
# Dung:  bash tools/publish_am_thanh.sh [THU_MUC_TAM] [--chi-tai]   (mac dinh: dist/am-thanh; hai doi so dat theo thu tu nao cung duoc)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MANIFEST="$ROOT/video-studio/assets/am-thanh/am-thanh-cc0.json"
CHI_TAI=0; DIR=""
for x in "$@"; do
  case "$x" in
    --chi-tai) CHI_TAI=1 ;;
    -*) echo "[LOI] co khong ro: $x" >&2; exit 2 ;;
    *) DIR="$x" ;;
  esac
done
OUT="$(realpath -m -- "${DIR:-$ROOT/dist/am-thanh}")"
mkdir -p "$OUT"

python3 - "$MANIFEST" "$OUT" <<'PY'
import hashlib, json, subprocess, sys, urllib.parse
from pathlib import Path
m = json.load(open(sys.argv[1])); out = Path(sys.argv[2])
def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()
for f in m["files"]:
    dest = out / f["asset"]
    if not (dest.exists() and dest.stat().st_size == f["size"] and sha(dest) == f["sha256"]):
        thu_muc = m["goi"][f["goi"]]["thu_muc_nguon"]
        url = m["nguon"]["mau_url"].replace("{thu_muc}", urllib.parse.quote(thu_muc)).replace("{path}", urllib.parse.quote(f["path"]))
        subprocess.run(["curl", "-fsSL", "--retry", "3", "-o", str(dest), url], check=True)
    if dest.stat().st_size != f["size"] or sha(dest) != f["sha256"]:
        sys.exit(f"[LOI] {f['asset']}: kich thuoc hoac sha256 khong khop danh muc")
print(f"[OK] {len(m['files'])} file khop danh muc")
(out / "SHA256SUMS").write_text("".join(f"{f['sha256']}  {f['asset']}\n" for f in m["files"]))
PY
[ "$CHI_TAI" = 1 ] && exit 0

TAG="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['release_tag'])" "$MANIFEST")"
if ! gh release view "$TAG" >/dev/null 2>&1; then
  NOTES="$(python3 - "$MANIFEST" <<'PY'
import json, sys
m = json.load(open(sys.argv[1]))
print("Am thanh CC0 cua Kenney (www.kenney.nl) cho skill video-studio, chep nguyen ban (khong sua) de tai nhanh va khong phu thuoc ban sao ben thu ba.\n")
for k, g in m["goi"].items():
    print(f"- {g['ten']}: {g['trang_goc']}")
print(f"\nGiay phep: Creative Commons CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/), kiem tren trang goc moi goi ngay {m['checked']}.")
print(f"Nguon file: {m['nguon']['kho']} @ {m['nguon']['commit']}.")
print("Ten file: <goi>--<ten goc>, \"/\" thay bang \"--\". Ma kiem tra trong SHA256SUMS, khop video-studio/assets/am-thanh/am-thanh-cc0.json.")
print("Khong xoa hay tao lai release nay: lay_am_thanh.py tro thang vao ten tag.")
PY
)"
  gh release create "$TAG" --title "Am thanh CC0 Kenney ($TAG)" --notes "$NOTES" --latest=false
fi
HAVE="$(gh release view "$TAG" --json assets --jq '.assets[].name')"
# Chi tai len file co trong danh muc va SHA256SUMS, bo qua file khac sot lai trong thu muc tam.
CAN="$(python3 -c "import json,sys; print('\\n'.join(f['asset'] for f in json.load(open(sys.argv[1]))['files']))" "$MANIFEST"; echo SHA256SUMS)"
while IFS= read -r n; do
  if grep -qxF "$n" <<<"$HAVE"; then echo "[CO SAN] $n"; else gh release upload "$TAG" "$OUT/$n"; echo "[TAI LEN] $n"; fi
done <<<"$CAN"
