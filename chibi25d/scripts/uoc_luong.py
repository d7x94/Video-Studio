#!/usr/bin/env python3
"""uoc_luong.py: uoc luong thoi luong video tu loi doc TRUOC khi chay TTS (dem am tiet), de khong phai doc lai.

Dung:  python3 uoc_luong.py DU_AN [--muc-tieu 60] [--dung-sai 0.1]
Cach tinh: so am tiet (so tu tach theo khoang trang) / toc do noi + tong pause_before + 0,2 giay moi canh.
Moi canh co the co "voice" va "speed" rieng (nhieu giong): toc do tinh theo giong (RATE_GIONG). Toc do noi do tu 3 video that (giong Hai Dang 0.91, VieNeu, 2026-12-18): 3,9 den 4,0 am tiet moi giay (loi doc, khong tinh pause);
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

RATE_091 = 3.93    # am tiet / giay o speed 0.91 (do tu 3 video that), giong Hai Dang; giong khac xem RATE_GIONG
# Toc do noi o speed 0.91 theo giong (am tiet / giay, ti le thuan voi speed). Thai Son: do 2026-12-19 tren 1 video 60 giay,
# 9 canh ke (176 am tiet, 46,7 giay o speed 1.1; 53,9 giay o speed 0.95) cho 3,43 am tiet/giay moi don vi speed => 3,12 o speed 0.91.
# Giong chua do thi dung toc do cua Hai Dang va in canh bao.
RATE_GIONG = {"Hải Đăng": 3.93, "Thái Sơn": 3.12}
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
    voice0 = sc.get("voice", "Hải Đăng")
    tong_at, tong_pause, tong = 0, 0.0, 0.0
    canh_so = []
    chua_do = set()
    for s in sc["scenes"]:
        n = am_tiet(s["narration"])
        sp = s.get("speed", sp0)
        vo = s.get("voice", voice0)
        if vo not in RATE_GIONG:
            chua_do.add(vo)
        t = n / (RATE_GIONG.get(vo, RATE_091) * sp / 0.91)
        canh_so.append((s["id"], n, t))
        tong_at += n
        tong_pause += s.get("pause_before", 0.0)
        tong += t
        if re.search(r"\d", s["narration"]):
            print(f"[CANH BAO] {s['id']}: co chu so trong narration, viet ra chu de uoc luong dung")
    if chua_do:
        print(f"[CANH BAO] giong chua do toc do: {', '.join(sorted(chua_do))}; tam dung toc do Hai Dang. Do lai sau tts.py (in o duoi)")
    lang = GAP * len(sc["scenes"])
    uoc = tong + tong_pause + lang
    print(f"Uoc luong: {tong_at} am tiet, {tong:.1f} giay loi doc + {tong_pause:.1f} giay pause + {lang:.1f} giay khoang lang giua canh = {uoc:.1f} giay")
    tl = (P / "timeline.json") if P.is_dir() else None
    if tl and tl.exists():
        t = json.loads(tl.read_text(encoding="utf-8"))
        doc = sum(x["duration"] for x in t["scenes"])
        print(f"Thuc te (timeline.json): {t['total']:.1f} giay, toc do noi that {tong_at / doc:.2f} am tiet/giay (hang so dang dung {RATE_091})")
    if a.muc_tieu:
        lech = (uoc - a.muc_tieu) / a.muc_tieu
        rate_tb = tong_at / tong if tong else RATE_091   # toc do trung binh thuc te cua bai nay (da tinh giong va speed tung canh)
        can = round((a.muc_tieu - uoc) * rate_tb)
        if abs(lech) > a.dung_sai:
            print(f"[LOI] lech {lech * 100:+.0f}% so voi muc tieu {a.muc_tieu:.0f} giay: can {'them' if can > 0 else 'bot'} khoang {abs(can)} am tiet")
            sys.exit(1)
        print(f"[OK] lech {lech * 100:+.0f}% so voi muc tieu {a.muc_tieu:.0f} giay")


if __name__ == "__main__":
    main()
