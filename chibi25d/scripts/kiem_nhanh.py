#!/usr/bin/env python3
"""kiem_nhanh.py DU_AN: chay lap + kiem-dung (khong chup, khong render), in tom tat ngan.
Chi in LOI va canh bao nang; khong in toan bo log. Thoat 0 neu bo cuc DAT, 1 neu con LOI.
Dung truoc khi chup anh va render de bat loi som voi chi phi thap."""
import json, os, shlex, subprocess, sys
from pathlib import Path
from collections import Counter
du_an = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")
chay = str(Path(__file__).resolve().parent / "chay.py")
env = os.path.expanduser(os.environ.get("STUDIO_HOME", "~/studio")) + "/chibi25d.env"
rp = os.path.join(du_an, "qa/bo-cuc-portrait.json")
if os.path.exists(rp):
    os.remove(rp)   # bao cao cu khong duoc tinh la ket qua lan nay
cmd = " ".join(["source", shlex.quote(env), "&&", "python3", shlex.quote(chay), shlex.quote(du_an),
                "--tu", "lap", "--den", "kiem-dung", "--bo-qua", "ve"])
r = subprocess.run(["bash", "-c", cmd], capture_output=True, text=True)
out = r.stdout + r.stderr
if not os.path.exists(rp):
    # lap, cu phap JS hoac hyperframes check that bai truoc khi kiem bo cuc
    print("Khong co bao cao bo cuc (buoc truoc that bai):\n" + out[-800:]); sys.exit(1)
items = json.load(open(rp, encoding="utf-8"))["items"]
loi = [i for i in items if i["level"] == "LOI"]
cb = Counter(i["code"] for i in items if i["level"] != "LOI")
print(f"LOI: {len(loi)} | canh bao: {dict(cb)}")
for i in loi:
    them = sorted(x for x in i.get("ts", []) if x != i["t"])
    print(f"  {i['t']:>6.2f}s {i['code']}: {i['msg']}" + (f" | cung loi o: {', '.join(f'{x:g}s' for x in them)}" if them else ""))
for i in items:
    if i["code"] == "PHU-DE-CHE-MAT":
        print(f"  {i['t']:>6.2f}s phu de che mat ({i['msg']}); goi y: {i.get('goiY')}")
sys.exit(1 if loi else 0)
