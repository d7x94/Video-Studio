#!/usr/bin/env bash
# Cai them cho bo dung canvas (chay sau scripts/setup.sh): playwright va phong Baloo 2, ghim phien ban.
set -euo pipefail
source "${STUDIO_HOME:-$HOME/studio}/chibi25d.env"
PW_VER="1.63.0"; BALOO_VER="5.3.1"
ver() { node -p "require('$STUDIO_TOOLS/node_modules/$1/package.json').version" 2>/dev/null || true; }
if [ "$(ver playwright)" != "$PW_VER" ] || [ "$(ver @fontsource/baloo-2)" != "$BALOO_VER" ]; then
  ( cd "$STUDIO_TOOLS" && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm i --no-audit --no-fund "playwright@$PW_VER" "@fontsource/baloo-2@$BALOO_VER" >/dev/null )
fi
node -e '
const { chromium } = require(process.env.STUDIO_TOOLS + "/node_modules/playwright");
const exe = process.env.HYPERFRAMES_BROWSER_PATH;
chromium.launch().catch((e) => { if (!exe) throw e; return chromium.launch({ executablePath: exe }); }).then((b) => b.close()).catch((e) => { console.error("[LOI] khong mo duoc Chromium:", e.message.split("\n")[0]); process.exit(1); });
'
echo "[OK] canvas: playwright $PW_VER, baloo-2 $BALOO_VER"
