#!/usr/bin/env python3
"""Ghi va so chi phi AI cua cac phien lam video.

Dung:  python3 do_chi_phi.py SO_LIEU.json --ten "6 clip 16/12" --video 6 [--so ~/studio/so-chi-phi.json]
       python3 do_chi_phi.py --xem [--so ...]

SO_LIEU.json la so token cua phien, do nguoi dung dua vao (lay o noi ho xem duoc muc dung cua tai khoan):
  {"requests": 41, "tokens": {"input": 87, "cacheWrite": 238303, "cacheRead": 11362094, "output": 46439}}
Trong sandbox khong co file nao de script tu doc so token, nen phai dua so lieu vao. Script chi cong so token tho, KHONG
quy ra tien hay don vi gia: gia moi loai token tuy mo hinh va goi dich vu, chua kiem chung nen khong ghi o day.
So khong giu sang cuoc chat khac: muon so lau dai thi luu file so vao tai lieu du an.
"""
import argparse
import json
import sys
from pathlib import Path

LOAI = ("input", "cacheWrite", "cacheRead", "output")


def bang(so):
    print("phien | video | luot goi | input | ghi cache | doc cache | output | tong token | moi video | ti le doc cache")
    for x in so:
        t = x["tokens"]
        tong = sum(t[k] for k in LOAI)
        print(f"{x['ten']} | {x['video']} | {x['requests']} | " + " | ".join(f"{t[k]:,}" for k in LOAI)
              + f" | {tong:,} | {tong / x['video']:,.0f} | {t['cacheRead'] / tong if tong else 0:.0%}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("so_lieu", nargs="?")
    ap.add_argument("--ten")
    ap.add_argument("--video", type=int)
    ap.add_argument("--so", default=str(Path.home() / "studio" / "so-chi-phi.json"))
    ap.add_argument("--xem", action="store_true")
    a = ap.parse_args()
    f = Path(a.so).expanduser()
    so = json.loads(f.read_text(encoding="utf-8")) if f.exists() else []
    if not a.xem:
        if not a.so_lieu or not a.ten or not a.video or a.video < 1:
            ap.error("can SO_LIEU.json, --ten va --video >= 1")
        d = json.loads(Path(a.so_lieu).read_text(encoding="utf-8"))
        t = d.get("tokens") or {}
        thieu = [k for k in LOAI if not isinstance(t.get(k), int)] + ([] if "requests" in d else ["requests"])
        if thieu:
            sys.exit(f"[LOI] so lieu thieu: {', '.join(thieu)}")
        # ghi lai cung ten thi thay, khong cong don
        so = [x for x in so if x["ten"] != a.ten] + [
            {"ten": a.ten, "video": a.video, "requests": d["requests"], "tokens": {k: t[k] for k in LOAI}}]
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(so, ensure_ascii=False, indent=1), encoding="utf-8")
    if not so:
        sys.exit("[LOI] so trong")
    bang(so)


if __name__ == "__main__":
    main()
