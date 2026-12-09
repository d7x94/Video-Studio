# bash tools/snap.sh s01 "t1,t2,t3" ...  -> canh/<id>/snaps
cd ~/studio/quy-luat-90
while [ $# -ge 2 ]; do
  (cd canh/$1/build && rm -rf ../snaps && hyperframes snapshot --at $2 --no-end -o ../snaps 2>&1 | grep -iE "error|fail|warn" | head -5)
  shift 2
done
