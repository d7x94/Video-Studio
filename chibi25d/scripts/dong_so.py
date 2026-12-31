#!/usr/bin/env python3
"""dong_so.py DU_AN: in san dong de dan vao claude/so-video-da-lam.md tu scenes.json, chay.json, timeline.json.
Cac cot can nguoi viet (tien de, cu lat, thong diep) de trong dau ... de dien nhanh."""
import json, os, sys, datetime
d = os.path.abspath(sys.argv[1]); L = lambda f: json.load(open(os.path.join(d, f), encoding="utf-8"))
s, t = L("scenes.json"), L("timeline.json")
try: c = L("chay.json")
except Exception: c = {}
# giong va toc do lay tu timeline.json (tts.py luon ghi; scenes.json co the bo trong)
# khoi meta trong scenes.json (tien_de, luat_chia_khoa, thang_leo, cu_lat, thong_diep, nhan_vat) dien san cac cot; thieu thi de ...
def nhac_hq():
    """du an bo hq (co nhac.json) mac dinh khong nhac; luong chay.py thi nhac tu tao bang ma"""
    if not os.path.exists(os.path.join(d, "nhac.json")): return "tu tao"
    n = s.get("nhac")
    return "khong co" if n in (None, "", "khong") else "tu tao" if n == "tu-tao" else n
m = s.get("meta", {}); g = lambda k, mac="...": m.get(k) or mac
print("| {} | {} | chua dang | {} | {} | {} | {} | {} | {} | chibi25d, {} {}, {:.1f} giay, 9:16, nhac {} | chua co |".format(
    datetime.date.today().strftime("%d/%m/%Y"), s.get("title", os.path.basename(d)) + ("" if m.get("tien_de") else " (...)"),
    g("tien_de"), g("luat_chia_khoa", "khong ap dung"), g("thang_leo"), g("cu_lat"), g("thong_diep"), g("nhan_vat"),
    t["voice"], t["speed"], t["total"], c.get("kieu_nhac") or nhac_hq()))
