#!/usr/bin/env python3
"""kiem_trung.py DU_AN SO.md [--ngong 0.45] [--cam-mo-dau "cum"]: so tien de, cu lat, thong diep va tieu de cua video voi so video da lam.

SO.md la ban sao file so (vd claude/so-video-da-lam.md, doc bang cong cu Projects roi ghi ra file tam). Cac cot theo mau so:
Ngay | Ten | Da dang | Tien de | Luat chia khoa | Thang leo | Cu lat | Thong diep | Nhan vat, boi canh | Kieu hinh | So xem.
Lay tien de, cu lat, thong diep tu scenes.json muc meta (tien_de, cu_lat, thong_diep); thieu thi dung tieu de va loi doc cua canh dau.
Do giong = ti le tu chung (Jaccard tren tu co do dai tren 2 ky tu, bo dau); chi la bo loc nhanh, nguoi/Claude van doc cac dong gan nhat.
--cam-mo-dau: bao loi neu loi doc canh dau mo dau bang cum do (vd quy dinh du an). Thoat 1 neu co dong giong >= --ngong hoac vi pham cam mo dau.
"""
import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path


def tu(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").replace("đ", "d")
    return {w for w in re.findall(r"[a-z0-9]+", s) if len(w) > 2}


def jac(a, b):
    return len(a & b) / len(a | b) if a and b else 0.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("du_an")
    ap.add_argument("so")
    ap.add_argument("--ngong", type=float, default=0.45)
    ap.add_argument("--cam-mo-dau", action="append", default=[])
    a = ap.parse_args()
    P = Path(a.du_an).expanduser()
    sc = json.loads((P / "scenes.json").read_text(encoding="utf-8"))
    m = sc.get("meta", {})
    s1 = sc["scenes"][0]["narration"]
    moi = {"tien de": m.get("tien_de") or (sc.get("title", "") + " " + s1), "cu lat": m.get("cu_lat", ""), "thong diep": m.get("thong_diep", "")}
    hang = []
    for l in Path(a.so).expanduser().read_text(encoding="utf-8").splitlines():
        c = [x.strip() for x in l.strip().strip("|").split("|")]
        if l.startswith("|") and len(c) >= 8 and re.match(r"\d{2}/\d{2}/\d{4}", c[0]):
            hang.append(c)
    xau = 0
    for ten, cot in (("tien de", 3), ("cu lat", 6), ("thong diep", 7)):
        if not moi[ten].strip():
            print(f"[CANH BAO] thieu meta.{ten.replace(' ', '_')} trong scenes.json: khong so duoc {ten}")
            continue
        t = tu(moi[ten])
        gan = sorted(((jac(t, tu(h[cot])), h[1]) for h in hang), reverse=True)[:3]
        for j, ten_v in gan:
            co = j >= a.ngong
            xau += co
            print(f"{'[GIONG]' if co else '       '} {ten}: {j:.2f} voi \"{ten_v[:60]}\"")
    for cum in a.cam_mo_dau:
        if s1.strip().lower().startswith(cum.lower()):
            print(f"[LOI] canh dau mo dau bang cum bi cam: \"{cum}\"")
            xau += 1
    print(f"So voi {len(hang)} video trong so: {'CO muc giong, can doi y' if xau else 'khong thay muc trung'}")
    sys.exit(1 if xau else 0)


if __name__ == "__main__":
    main()
