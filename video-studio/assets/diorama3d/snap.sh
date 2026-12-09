#!/usr/bin/env bash
# Dung: bash snap.sh PROJECT s01 "1,2.5" [s02 "0.4,3"] ...   -> PROJECT/canh/<id>/snaps (anh chup khung)
P="$1"; shift
source "${STUDIO_HOME:-$HOME/studio}/studio.env"
while [ $# -ge 2 ]; do
  (cd "$P/canh/$1/build" && rm -rf ../snaps && hyperframes snapshot --at "$2" --no-end -o ../snaps 2>&1 | grep -iE "error|fail" | head -5)
  shift 2
done
