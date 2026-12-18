#!/usr/bin/env python3
"""kiem_nhanh.py DU_AN: chay lap + kiem-dung (khong chup, khong render), in tom tat ngan.
Chi in LOI va canh bao nang; khong in toan bo log. Thoat 0 neu bo cuc DAT, 1 neu con LOI.
Dung truoc khi chup anh va render de bat loi som voi chi phi thap."""
import json, os, subprocess, sys
from pathlib import Path
from collections import Counter
du_an = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
chay = str(Path(__file__).resolve().parent / "chay.py")
env = os.path.expanduser(os.environ.get("STUDIO_HOME", "~/studio")) + "/chibi2dnew.env"
r = subprocess.run(["bash", "-c", f"source {env} && python3 {chay} {du_an} --tu lap --den kiem-dung --bo-qua ve"],
                   capture_output=True, text=True)
out = r.stdout + r.stderr
if "cu phap" in out and "sai" in out.lower():
    print(out[-800:])
rp = os.path.join(du_an, "qa/bo-cuc-portrait.json")
if not os.path.exists(rp):
    print("Khong co bao cao bo cuc:\n" + out[-800:]); sys.exit(1)
items = json.load(open(rp))["items"]
loi = [i for i in items if i["level"] == "LOI"]
cb = Counter(i["code"] for i in items if i["level"] != "LOI")
print(f"LOI: {len(loi)} | canh bao: {dict(cb)}")
for i in loi:
    print(f"  {i['t']:>6.2f}s {i['code']}: {i['msg']}")
for i in items:
    if i["code"] == "PHU-DE-CHE-MAT":
        print(f"  {i['t']:>6.2f}s phu de che mat ({i['msg']}); goi y: {i.get('goiY')}")
sys.exit(1 if loi else 0)
