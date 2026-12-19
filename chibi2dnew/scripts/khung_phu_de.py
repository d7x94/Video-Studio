#!/usr/bin/env python3
"""khung_phu_de.py DU_AN: ve phu de cum ngan trong khung nen toi bo tron, chu thuong nho, cum tu khoa to hon va bat len.

Chay sau lap.py (lap.py sinh lai index.html nen khung phai ap lai; chay.py tu goi sau buoc lap, tru khi chay.json co "khung": false). Chay lai nhieu lan khong doi them gi (danh dau KHUNG2).
chay.json: "khung": true (mac dinh) hoac {"cum": 62, "nhan": 96, "mau_nhan": "#ffd23f", "pop": 1.15, "pop_giay": 0.15, "nen": "rgba(10,16,46,.58)"}
  cum        co chu (px) cua cum thuong; nhan = co chu cum co tu khoa; pop = he so phong luc cum nhan hien (1 = tat)
Tu khoa: truong "tu_khoa" cua canh trong scenes.json (viet nhu trong phu de, vd ["ma troi"]); inject.py to mau, script nay chi doi co chu va them pop.
Pop dung tl.fromTo cua GSAP theo moc cap (khong dung CSS animation: render theo tung khung se khong khop).
"""
import json
import re
import sys
from pathlib import Path

MAC_DINH = {"cum": 62, "nhan": 96, "mau_nhan": "#ffd23f", "pop": 1.15, "pop_giay": 0.15, "nen": "rgba(10,16,46,.58)"}


def ap_khung(du_an, cfg):
    p = Path(du_an) / "build/portrait/index.html"
    s = p.read_text(encoding="utf-8")
    if "/*KHUNG2*/" in s:
        print("khung: da ap, giu nguyen")
        return
    i = s.find('<div id="cap-')
    if i < 0:
        sys.exit("[LOI] khung: khong thay phu de (cap-...) trong index.html: chay lap truoc")
    css = (f'<style>/*KHUNG2*/.cap span{{font-size:{cfg["cum"]}px!important;display:inline-block;background:{cfg["nen"]};'
           'border:3px solid rgba(255,255,255,.22);border-radius:26px;padding:6px 26px 11px}'
           f'.cap span:has(b.k){{font-size:{cfg["nhan"]}px!important;border-radius:34px;padding:8px 34px 14px}}'
           f'.cap b.k{{color:{cfg["mau_nhan"]}!important}}</style>\n      ')
    s = s[:i] + css + s[i:]
    if cfg["pop"] and cfg["pop"] != 1:
        js = ('// KHUNG2 pop\n      document.querySelectorAll(".cap").forEach((c) => { const sp = c.querySelector("span");\n'
              '        if (sp && sp.querySelector("b.k")) { tl.fromTo(sp, { scale: %s }, { scale: 1, duration: %s, ease: "power2.out" }, +c.dataset.start); } });\n      '
              % (cfg["pop"], cfg["pop_giay"]))
        m = re.search(r'window\.__timelines\["main"\]\s*=\s*tl;', s)
        if not m:
            sys.exit("[LOI] khung: khong thay dong dang ky timeline")
        s = s[:m.start()] + js + s[m.start():]
    p.write_text(s, encoding="utf-8")
    n = len(re.findall(r'<span>[^<]*<b class="k">', s))
    print(f"khung ok: chu thuong {cfg['cum']}px, cum nhan {cfg['nhan']}px ({n} dong co tu khoa)")


def doc_cfg(du_an):
    f = Path(du_an) / "chay.json"
    k = json.loads(f.read_text(encoding="utf-8")).get("khung") if f.exists() else None
    cfg = dict(MAC_DINH)
    if isinstance(k, dict):
        cfg.update(k)
    return cfg


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    ap_khung(sys.argv[1], doc_cfg(sys.argv[1]))
