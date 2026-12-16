#!/usr/bin/env python3
"""Ghi va so chi phi AI cua cac phien lam video.

Dung:  python3 do_chi_phi.py SO_LIEU.json --ten "6 clip 16/12" --video 6 [--so ~/studio/so-chi-phi.json]
       python3 do_chi_phi.py --xem [--so ...]

SO_LIEU.json la so lieu do cua phien (vd ket qua skill explain-usage):
  {"requests": 41, "tokens": {"input": 87, "cacheWrite": 238303, "cacheRead": 11362094, "output": 46439}}
Trong sandbox khong co file nao de script tu doc so token, nen phai dua so lieu vao. Don vi quy doi la UOC TINH theo
he so cua explain-usage (input 1, ghi cache 2, doc cache 0.1, output 5), khong phai tien; chi dung de so phien voi phien.
So khong giu sang cuoc chat khac: muon so lau dai thi luu file so vao tai lieu du an.
"""
import argparse
import json
import sys
from pathlib import Path

HE_SO = {"input": 1.0, "cacheWrite": 2.0, "cacheRead": 0.1, "output": 5.0}


def quy_doi(tokens):
    return {k: tokens[k] * h for k, h in HE_SO.items()}


def bang(so):
    print("phien | video | luot goi | don vi quy doi | moi video | phan doc lai ngu canh")
    for x in so:
        q = quy_doi(x["tokens"])
        tong = sum(q.values())
        print(f"{x['ten']} | {x['video']} | {x['requests']} | {tong:,.0f} | {tong / x['video']:,.0f} | "
              f"{q['cacheRead'] / tong if tong else 0:.0%}")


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
        thieu = [k for k in HE_SO if not isinstance(t.get(k), (int, float))] + ([] if "requests" in d else ["requests"])
        if thieu:
            sys.exit(f"[LOI] so lieu thieu: {', '.join(thieu)}")
        # ghi lai cung ten thi thay, khong cong don
        so = [x for x in so if x["ten"] != a.ten] + [
            {"ten": a.ten, "video": a.video, "requests": d["requests"], "tokens": {k: t[k] for k in HE_SO}}]
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps(so, ensure_ascii=False, indent=1), encoding="utf-8")
    if not so:
        sys.exit("[LOI] so trong")
    bang(so)


if __name__ == "__main__":
    main()
