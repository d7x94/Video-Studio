#!/usr/bin/env bash
# Tao mot composition HyperFrames tu template cua skill.
# Dung:  bash new_project.sh PROJECT_DIR portrait|landscape [3d|lineart|chibi|chibipy|vetay|venet]
#   them "3d" de dung canh co nhan vat 3D (Three.js + thu vien sim3d.js)
#   them "lineart" de dung canh co nhan vat net muc (SVG + thu vien lineart.js, dan nhan vat da khoa)
#   them "chibi" de dung canh co nhan vat chibi nhin chinh dien (SVG + thu vien chibi.js, cung dan nhan vat)
#   them "chibipy" de dung canh chibi ve bang Python (SVG ve san + chibipy.js, cung dan 12 nhan vat, nen ve ro net; xem references/nhan-vat-chibi-py.md)
#   them "vetay" de dung canh ve tay: tranh hien dan theo vet co, co ban tay cam but (thu vien vetay.js)
#   them "dio" de dung canh 3D diorama tron voi chibi va ve net, dung tung canh (xem references/canh-3d-ba-kieu.md): chi kho doc; chep three, thu vien diorama3d, chibi.js, venet.js; index.html chep tu template chi de giu cho, assets/diorama3d/build_mau.py ghi index.html rieng tung canh
#   them "venet" de dung canh ve net: but ve tung net that (vong tron, tia sang, gach cheo, chu viet ra), khong can anh (thu vien venet.js)
# Ket qua: PROJECT_DIR/build/<format>/ voi index.html, gsap.min.js, fonts/ san sang.
set -euo pipefail
source "${STUDIO_HOME:-$HOME/studio}/studio.env"

PROJECT="$1"; FORMAT="$2"; MODE="${3:-2d}"
case "$FORMAT" in portrait|landscape) ;; *) echo "FORMAT phai la portrait hoac landscape"; exit 1;; esac
case "$MODE" in 2d|3d|lineart|chibi|chibipy|vetay|venet|dio) ;; *) echo "Tham so thu ba chi nhan 3d, lineart, chibi, chibipy, vetay, venet hoac dio"; exit 1;; esac
[ "$MODE" != dio ] || [ "$FORMAT" = portrait ] || { echo "[LOI] Kieu dio hien chi co kho doc (portrait): build_mau.py dung trang 1080x1920"; exit 1; }

OUT="$PROJECT/build/$FORMAT"
# Khong ghi de composition da dung: chay lai lenh nay se xoa het canh agent da viet.
if [ -f "$OUT/index.html" ] && [ "${FORCE:-0}" != 1 ]; then
  echo "[LOI] $OUT/index.html da ton tai. Muon tao lai tu template: FORCE=1 bash $0 $*"; exit 1
fi
mkdir -p "$OUT/fonts" "$OUT/assets"
NAME="$(basename "$PROJECT")-$FORMAT"

if [ "$MODE" = 3d ]; then
  cp "$STUDIO_SKILL/templates/$FORMAT-3d.html" "$OUT/index.html"
  TH="$STUDIO_TOOLS/node_modules/three"
  [ -d "$TH" ] || { echo "[LOI] Chua cai three. Chay lai setup.sh"; exit 1; }
  cp "$TH/build/three.module.js" "$TH/build/three.core.js" "$OUT/"
  mkdir -p "$OUT/jsm/loaders" "$OUT/jsm/utils"
  cp "$TH/examples/jsm/loaders/GLTFLoader.js" "$OUT/jsm/loaders/"
  cp "$TH/examples/jsm/utils/BufferGeometryUtils.js" "$TH/examples/jsm/utils/SkeletonUtils.js" "$OUT/jsm/utils/"
  cp "$STUDIO_SKILL/assets/sim3d/sim3d.js" "$OUT/"
  echo "window.SPEECH = { fps: 30, env: [] };" > "$OUT/speech.js"
elif [ "$MODE" = lineart ]; then
  cp "$STUDIO_SKILL/templates/$FORMAT-lineart.html" "$OUT/index.html"
  cp "$STUDIO_SKILL/assets/lineart/lineart.js" "$OUT/"
  echo "window.SPEECH = { fps: 30, env: [] };" > "$OUT/speech.js"
  echo "window.TINH_CACH = {};" > "$OUT/tinh-cach.js"   # inject.py ghi lai tu thu vien tinh cach
elif [ "$MODE" = chibi ]; then
  cp "$STUDIO_SKILL/templates/$FORMAT-chibi.html" "$OUT/index.html"
  cp "$STUDIO_SKILL/assets/chibi/chibi.js" "$OUT/"
  echo "window.SPEECH = { fps: 30, env: [] };" > "$OUT/speech.js"
  echo "window.TINH_CACH = {};" > "$OUT/tinh-cach.js"   # inject.py ghi lai tu thu vien tinh cach
elif [ "$MODE" = chibipy ]; then
  cp "$STUDIO_SKILL/templates/$FORMAT-chibipy.html" "$OUT/index.html"
  cp "$STUDIO_SKILL/assets/chibipy/chibipy.js" "$OUT/"
  echo "window.SPEECH = { fps: 30, env: [] };" > "$OUT/speech.js"
  echo "window.CHIBIPY_BIEN_THE = {}; window.CHIBIPY_TINH_CACH = {};" > "$OUT/bien-the.js"
  echo "window.TINH_CACH = {};" > "$OUT/tinh-cach.js"   # inject.py ghi lai tu thu vien tinh cach
  # chibipy_ve.py ghi lai bien-the.js khi co bien the (doi tuoi, trang phuc) hoac tinh cach mac dinh theo vai
elif [ "$MODE" = vetay ]; then
  cp "$STUDIO_SKILL/templates/$FORMAT-vetay.html" "$OUT/index.html"
  cp "$STUDIO_SKILL/assets/vetay/vetay.js" "$OUT/"
  mkdir -p "$OUT/img"
  echo "window.NET = {};" > "$OUT/net.js"   # ve_theo_net.py ghi lai khi canh co truong "net"
  mkdir -p "$OUT/assets"
  cp "$STUDIO_SKILL/assets/venet/hand.png" "$STUDIO_SKILL/assets/venet/hand-shadow.png" "$OUT/assets/"   # chung ban tay voi ve-net
elif [ "$MODE" = dio ]; then
  cp "$STUDIO_SKILL/templates/$FORMAT.html" "$OUT/index.html"   # cho co file; build_mau.py ghi index.html rieng cua tung canh
  TH="$STUDIO_TOOLS/node_modules/three"
  [ -d "$TH" ] || { echo "[LOI] Chua cai three. Chay lai setup.sh"; exit 1; }
  cp "$TH/build/three.module.js" "$TH/build/three.core.js" "$OUT/"
  cp "$STUDIO_SKILL"/assets/diorama3d/*.js "$STUDIO_SKILL/assets/diorama3d/tay.json" "$OUT/"
  cp "$STUDIO_SKILL/assets/chibi/chibi.js" "$STUDIO_SKILL/assets/venet/venet.js" "$STUDIO_SKILL/assets/venet/venet-chu.js" "$OUT/"
  echo "window.SPEECH = { fps: 30, env: [] };" > "$OUT/speech.js"
  echo "window.TINH_CACH = {};" > "$OUT/tinh-cach.js"
  cp "$STUDIO_SKILL/assets/venet/hand.png" "$STUDIO_SKILL/assets/venet/hand-shadow.png" "$OUT/assets/"
elif [ "$MODE" = venet ]; then
  cp "$STUDIO_SKILL/templates/$FORMAT-venet.html" "$OUT/index.html"
  cp "$STUDIO_SKILL/assets/venet/venet.js" "$OUT/"
  cp "$STUDIO_SKILL/assets/venet/venet-chu.js" "$OUT/"   # net chu viet tay cho S.write (venet.js nap file nay)
  mkdir -p "$OUT/assets"
  cp "$STUDIO_SKILL/assets/venet/hand.png" "$STUDIO_SKILL/assets/venet/hand-shadow.png" "$OUT/assets/"   # anh ban tay cam but (venet.js nap theo duong dan assets/hand.png)
else
  cp "$STUDIO_SKILL/templates/$FORMAT.html" "$OUT/index.html"
fi
cp "$STUDIO_TOOLS/node_modules/gsap/dist/gsap.min.js" "$OUT/"
# Chu trong boi canh (bien, man hinh so, tit bao): chi dung khi agent them <script src="chu-boi-canh.js"> sau gsap
cp "$STUDIO_SKILL/assets/boi-canh/chu-boi-canh.js" "$OUT/"
# Khuon dung canh (bien the quy luat ky la, kieu chibi): scripts/khuon_canh.py tu nap vao index.html
cp "$STUDIO_SKILL/assets/boi-canh/khuon-canh.js" "$OUT/"
FS="$STUDIO_TOOLS/node_modules/@fontsource/be-vietnam-pro"
cp "$FS"/400.css "$FS"/600.css "$FS"/800.css "$OUT/fonts/"
mkdir -p "$OUT/fonts/files"
cp "$FS"/files/be-vietnam-pro-{vietnamese,latin,latin-ext}-{400,600,800}-normal.woff* "$OUT/fonts/files/"

cat > "$OUT/package.json" <<EOF
{ "name": "$NAME", "private": true, "type": "module" }
EOF
cat > "$OUT/hyperframes.json" <<'EOF'
{ "paths": { "blocks": "compositions", "components": "compositions/components", "assets": "assets" },
  "media": { "autoProxy": true } }
EOF
cat > "$OUT/meta.json" <<EOF
{ "id": "$NAME", "name": "$NAME" }
EOF
echo "$OUT"
