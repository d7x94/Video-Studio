#!/usr/bin/env python3
"""uoc_luong.py: uoc luong thoi luong video tu loi doc TRUOC khi chay TTS (dem am tiet), de khong phai doc lai.

Dung:  python3 uoc_luong.py DU_AN [--muc-tieu 60] [--dung-sai 0.1]
Cach tinh: so am tiet (so tu tach theo khoang trang) / toc do noi + tong pause_before + 0,2 giay moi canh.
Toc do noi do tu 3 video that (giong Hai Dang 0.91, VieNeu, 2026-12-18): 3,9 den 4,0 am tiet moi giay (loi doc, khong tinh pause);
sai so uoc luong so voi tong thuc tren 3 video do: xem so in ra khi chay (duoi 2 phan tram). Toc do khac 0.91: ti le thuan voi speed (chua do rieng, xem lai sau tts.py).
Con so viet bang chu so (vd "10") doc thanh nhieu am tiet hon 1: viet ra chu trong narration (muoi) de uoc luong dung.
Thoat 1 neu co --muc-tieu va lech qua --dung-sai (mac dinh 10 phan tram); khong co --muc-tieu thi chi in.
Neu da co timeline.json (sau tts.py) thi in them thoi luong that va toc do noi that de hieu chinh.
"""
import argparse
import json
import re
import sys
from pathlib import Path

RATE_091 = 3.93    # am tiet / giay o speed 0.91 (do tu 3 video that)
GAP = 0.2          # khoang lang them moi canh (giay), do tu 3 video that (ngoai pause_before)


def am_tiet(text):
    return len([w for w in re.split(r"\s+", text) if re.search(r"\w", w)])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("du_an")
    ap.add_argument("--muc-tieu", type=float)
    ap.add_argument("--dung-sai", type=float, default=0.1)
    a = ap.parse_args()
    P = Path(a.du_an).expanduser()
    f = P / "scenes.json" if P.is_dir() else P
    sc = json.loads(f.read_text(encoding="utf-8"))
    sp0 = sc.get("speed", 0.91)
    tong_at, tong_pause, tong = 0, 0.0, 0.0
    canh_so = []
    for s in sc["scenes"]:
        n = am_tiet(s["narration"])
        sp = s.get("speed", sp0)
        t = n / (RATE_091 * sp / 0.91)
        canh_so.append((s["id"], n, t))
        tong_at += n
        tong_pause += s.get("pause_before", 0.0)
        tong += t
        if re.search(r"\d", s["narration"]):
            print(f"[CANH BAO] {s['id']}: co chu so trong narration, viet ra chu de uoc luong dung")
    uoc = tong + tong_pause + GAP * len(sc["scenes"])
    print(f"Uoc luong: {tong_at} am tiet, {tong:.1f} giay loi doc + {tong_pause:.1f} giay pause + {GAP * len(sc["scenes"]):.1f} giay khoang lang giua canh = {uoc:.1f} giay")
    tl = (P / "timeline.json") if P.is_dir() else None
    if tl and tl.exists():
        t = json.loads(tl.read_text(encoding="utf-8"))
        doc = sum(x["duration"] for x in t["scenes"])
        print(f"Thuc te (timeline.json): {t['total']:.1f} giay, toc do noi that {tong_at / doc:.2f} am tiet/giay (hang so dang dung {RATE_091})")
    if a.muc_tieu:
        lech = (uoc - a.muc_tieu) / a.muc_tieu
        can = round((a.muc_tieu - uoc) * RATE_091 * sp0 / 0.91)
        if abs(lech) > a.dung_sai:
            print(f"[LOI] lech {lech * 100:+.0f}% so voi muc tieu {a.muc_tieu:.0f} giay: can {'them' if can > 0 else 'bot'} khoang {abs(can)} am tiet")
            sys.exit(1)
        print(f"[OK] lech {lech * 100:+.0f}% so voi muc tieu {a.muc_tieu:.0f} giay")


if __name__ == "__main__":
    main()
