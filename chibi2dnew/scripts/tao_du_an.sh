#!/usr/bin/env bash
# Tao thu muc du an chibi2dnew (chi kho doc 9:16, kieu chibipy).
# Dung:  bash tao_du_an.sh DU_AN        (vd ~/studio/con-cho-cap-vi)
# Ra: DU_AN/build/portrait/{index.html, chibipy.js, gsap.min.js, fonts, speech.js, bien-the.js, tinh-cach.js, ...}, tools/, qa/, renders/
# Khong ghi de index.html da co (FORCE=1 de tao lai tu template: mat canh da lap).
set -euo pipefail
source "${STUDIO_HOME:-$HOME/studio}/chibi2dnew.env"
P="$1"; OUT="$P/build/portrait"
if [ -f "$OUT/index.html" ] && [ "${FORCE:-0}" != 1 ]; then echo "[LOI] $OUT/index.html da co. Tao lai: FORCE=1 bash $0 $*"; exit 1; fi
mkdir -p "$OUT/fonts/files" "$OUT/assets" "$P/tools" "$P/qa" "$P/renders" "$P/audio"
cp "$STUDIO_SKILL/templates/portrait-chibipy.html" "$OUT/index.html"
cp "$STUDIO_SKILL/assets/chibipy/chibipy.js" "$OUT/"
echo "window.SPEECH = { fps: 30, env: [] };" > "$OUT/speech.js"
echo "window.CHIBIPY_BIEN_THE = {}; window.CHIBIPY_TINH_CACH = {};" > "$OUT/bien-the.js"
echo "window.TINH_CACH = {};" > "$OUT/tinh-cach.js"
cp "$STUDIO_TOOLS/node_modules/gsap/dist/gsap.min.js" "$OUT/"
FS="$STUDIO_TOOLS/node_modules/@fontsource/be-vietnam-pro"
cp "$FS"/400.css "$FS"/600.css "$FS"/800.css "$OUT/fonts/"
cp "$FS"/files/be-vietnam-pro-{vietnamese,latin,latin-ext}-{400,600,800}-normal.woff* "$OUT/fonts/files/"
NAME="$(basename "$P")-portrait"
echo "{ \"name\": \"$NAME\", \"private\": true, \"type\": \"module\" }" > "$OUT/package.json"
echo '{ "paths": { "blocks": "compositions", "components": "compositions/components", "assets": "assets" }, "media": { "autoProxy": true } }' > "$OUT/hyperframes.json"
echo "{ \"id\": \"$NAME\", \"name\": \"$NAME\" }" > "$OUT/meta.json"
echo "$OUT"
