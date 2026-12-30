#!/usr/bin/env bash
# Build libtinyasr.so va gom mo hinh tinyasr theo video-studio/assets/tinyasr.json, dang len Release rieng.
# Dung:  bash tools/publish_tinyasr.sh build     # chi build, in size va sha256 thu vien
#        bash tools/publish_tinyasr.sh publish   # build, kiem khop danh muc, dang release (can GH_TOKEN)
# Chay trong image ghi o truong "image" cua danh muc de ket qua build giong nhau giua cac lan.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MF="$ROOT/video-studio/assets/tinyasr.json"
W=/tmp/tinyasr-build
OUT=/tmp/tinyasr-assets
j() { python3 -c "import json,sys; m=json.load(open(sys.argv[1])); print(eval(sys.argv[2]))" "$MF" "$1"; }

rm -rf "$W" "$OUT"; mkdir -p "$OUT"
git init -q "$W"
git -C "$W" fetch -q --depth 1 "$(j 'm["repo"]')" "$(j 'm["commit"]')"
git -C "$W" checkout -q FETCH_HEAD
(cd "$W" && RUSTFLAGS="--remap-path-prefix=$W=/src" CARGO_TARGET_DIR="$W/target" \
  cargo rustc --release --features c-api --lib --crate-type cdylib)
SO="$OUT/$(j 'm["thu_vien"]["asset"]')"
cp "$W/target/release/libtinyasr.so" "$SO"
SIZE="$(stat -c%s "$SO")"; SHA="$(sha256sum "$SO" | cut -d' ' -f1)"
echo "::notice title=libtinyasr::size=$SIZE sha256=$SHA"
[ "${1:-build}" = "publish" ] || exit 0

[ "$SHA" = "$(j 'm["thu_vien"]["sha256"]')" ] || { echo "[LOI] sha256 thu vien khong khop danh muc"; exit 1; }
python3 - "$MF" "$W" "$OUT" <<'PY'
import hashlib, json, shutil, sys
from pathlib import Path
m, w, out = json.load(open(sys.argv[1])), Path(sys.argv[2]), Path(sys.argv[3])
for muc in [m["vad"], *m["mo_hinh"].values()]:
    b = (w / muc["path"]).read_bytes()
    if len(b) != muc["size"] or hashlib.sha256(b).hexdigest() != muc["sha256"]:
        sys.exit(f"[LOI] {muc['path']} khong khop danh muc")
    shutil.copy(w / muc["path"], out)
shutil.copy(w / "LICENSE", out / "LICENSE-tinyasr.txt")
(out / "SHA256SUMS").write_text("".join(
    f"{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}\n" for p in sorted(out.iterdir()) if p.name != "SHA256SUMS"))
PY
TAG="$(j 'm["release_tag"]')"
NOTES="tinyasr ($(j 'm["repo"]') @ $(j 'm["commit"]'), Apache-2.0 theo LICENSE goc) cho che do dich cua skill video-studio: thu vien build san Linux x86_64 va mo hinh chep nguyen ban. VAD: Silero (MIT). Khong xoa hay tao lai release nay."
gh release view "$TAG" >/dev/null 2>&1 || gh release create "$TAG" --title "tinyasr ($TAG)" --notes "$NOTES" --latest=false
gh release upload "$TAG" "$OUT"/* --clobber
