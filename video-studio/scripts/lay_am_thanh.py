#!/usr/bin/env python3
"""Tai goi am thanh CC0 da ghim (assets/am-thanh/kenney-rpg-audio.json) vao PROJECT/audio/thu-vien/kenney-rpg/.
Dung: python3 lay_am_thanh.py PROJECT [--ten creak1 --ten doorOpen_1 ...] [--danh-sach]
Moi file kiem kich thuoc va sha256 theo danh muc; sai thi xoa va bao loi. Khong tai file nao ngoai danh muc.
Can truy cap raw.githubusercontent.com. Khong commit file am thanh vao repo."""
import argparse, hashlib, json, sys, urllib.request
from pathlib import Path
CAT = Path(__file__).resolve().parent.parent / "assets/am-thanh/kenney-rpg-audio.json"
ap = argparse.ArgumentParser(); ap.add_argument("project", nargs="?"); ap.add_argument("--ten", action="append"); ap.add_argument("--danh-sach", action="store_true")
a = ap.parse_args()
c = json.loads(CAT.read_text(encoding="utf-8")); by = {f["ten"]: f for f in c["file"]}
if a.danh_sach:
    for f in c["file"]: print(f"{f['ten']:<22} {f['giay']:>6.2f}s")
    sys.exit(0)
if not a.project: ap.error("can PROJECT")
ten = a.ten or sorted(by)
bad = [t for t in ten if t not in by]
if bad: sys.exit("[LOI] khong co trong danh muc: " + ", ".join(bad))
out = Path(a.project) / c["thu_muc_dich"]; out.mkdir(parents=True, exist_ok=True)
loi = 0
for t in ten:
    f = by[t]; d = out / (t + ".ogg")
    if d.exists() and hashlib.sha256(d.read_bytes()).hexdigest() == f["sha256"]: continue
    url = c["nguon_tai"]["mau_url"].replace("{ten}", t)
    try:
        b = urllib.request.urlopen(url, timeout=60).read()
    except Exception as e:
        print("[LOI] tai", t, e); loi += 1; continue
    if len(b) != f["bytes"] or hashlib.sha256(b).hexdigest() != f["sha256"]:
        print("[LOI] sai kich thuoc hoac sha256:", t); loi += 1; continue
    d.write_bytes(b)
print(f"Da co {len(ten) - loi}/{len(ten)} file trong {out}")
print("Credits: " + c["goi"] + " cua " + c["tac_gia"] + ", " + c["giay_phep"] + ", " + c["trang_goc"])
sys.exit(1 if loi else 0)
