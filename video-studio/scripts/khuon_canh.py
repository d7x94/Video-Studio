#!/usr/bin/env python3
"""Sinh composition chibi tu khuon dung canh: agent chi viet tung canh trong PROJECT/tools/canh.js.

Dung:  python3 khuon_canh.py PROJECT [--kho portrait|landscape] [--que]
       roi chay inject.py nhu thuong (vd inject.py timeline.json build/portrait/index.html --tung-tu)

Can co truoc: timeline.json (tts.py), casting.json (buoc 3b), build/<kho> (new_project.sh ... chibi),
PROJECT/tools/canh.js. Tuy chon PROJECT/tools/do-hoa.js: ham ve rieng cua video (nap truoc canh.js).

Script lay template chibi cua skill, them cho moi canh mot <section id="sc-ID"> gom lop bk (sau nhan vat),
lop fr (truoc nhan vat) va tieu de (on_screen.eyebrow, on_screen.title), nap chu-boi-canh.js va khuon-canh.js,
chen moc tung tu (moc_tu.py) va casting vao khoi ANIMATION, goi K.dungNhanVat(C) trong khoi SETUP.
Trong canh.js co san: K va cac ham m, at, VIS, lop, box, svg, nhan, bongNoi, hien, an, di, nay, rung, bui,
lapLanh, vatLuat, cam, nv, O (xem chu thich dau assets/boi-canh/khuon-canh.js).
--loat: chen thu vien canh khai bao canh-loat.js va kiem truoc moi tu moc, nhan vat (bao het mot lan).
Tieu de (on_screen) chi hien 2 giay dau roi mo; canh sau cung tieu de thi khong hien lai. --giu-tieu-de de giu suot.
--que: tay chan que cho moi nhan vat va tat vien sticker.
Chay lai bao nhieu lan cung duoc: index.html luon sinh lai tu template, nen chi sua canh.js va do-hoa.js.
"""
import argparse
import html
import json
import re
import sys
import unicodedata
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import moc_tu  # noqa: E402

nfc = lambda s: unicodedata.normalize("NFC", s)

HIEN_TIEU_DE = 2.0  # giay tieu de dung tren hinh truoc khi mo

CSS = """
      /* khuon_canh.py: lop nen (sau nhan vat), san khau, lop truoc, tieu de */
      #stage {{ z-index: 5; transform-origin: 0 0; }}
      .scene {{ z-index: auto; padding: 0; }}
      .scene .bk, .scene .fr {{ position: absolute; left: 0; top: 0; width: {w}px; height: {h}px; transform-origin: 0 0; }}
      .scene .bk {{ z-index: 1; }}
      .scene .fr {{ z-index: 10; }}
      .scene .hd {{ position: absolute; left: 0; top: {top}px; width: {w}px; padding: 0 60px; z-index: 20; display: flex; flex-direction: column; align-items: center; gap: 10px; }}
      .scene .eyebrow {{ font-weight: 800; font-size: 44px; color: #1b1b1b; background: #ffe14d; border: 5px solid #1b1b1b; border-radius: 40px; padding: 2px 26px; }}
      .scene .hd .title {{ font-size: {co}px; }}
"""


def thay(src, pat, new, what):
    out, n = re.subn(pat, lambda m: new(m), src, count=1, flags=re.S)
    if not n:
        sys.exit(f"[LOI] Template khong co {what}")
    return out


def casting_js(project):
    f = project / "casting.json"
    if not f.exists():
        return {}
    out = {}
    cj = json.loads(f.read_text(encoding="utf-8"))
    ds = cj if isinstance(cj, list) else (cj.get("vai") or cj.get("roles"))
    if ds is None:
        sys.exit("[LOI] casting.json khong co khoa \"vai\" (hoac \"roles\") la danh sach vai; khoa hien co: " + ", ".join(cj))
    for v in ds:
        ma = v.get("character")
        if not ma:
            continue
        o = {}
        if v.get("skin"):
            o["skin"] = v["skin"]
        if v.get("skin_theo_canh"):
            o["skinTheoCanh"] = v["skin_theo_canh"]
        if v.get("tinh_cach"):
            o["tinhCach"] = v["tinh_cach"]
        out[ma] = o
    return out


def _sach(s):
    return re.sub(r"\.+$", "", re.sub(r"[^\w.]+", "", nfc(s).lower()))


def kiem_loat(js, W, cast_ids):
    """Canh khai bao (--loat): gom MOI tu moc khong co trong loi doc va nhan vat khong co trong casting.
    Chi thay tu moc viet truc tiep: t("..."), luc2:"...", doi:["..."], nhan:[["CHU", y, "tu"]]."""
    loi = []
    alias = dict(re.findall(r'\b([A-Z][A-Z0-9]?)\s*=\s*"([a-z][a-z-]+)"', js))
    for k in re.split(r'(?=\bcanh\(\s*")', js)[1:]:
        sid = re.match(r'canh\(\s*"([^"]+)"', k).group(1)
        if sid not in W:
            loi.append(f"{sid}: khong co canh nay trong timeline.json")
            continue
        ws = [w for w in (_sach(x[0]) for x in W[sid]) if w]
        may = [u for d in re.findall(r'\bmay:\s*\[((?:\s*\[[^\]]*\]\s*,?)+)\s*\]', k) for u in re.findall(r'\[\s*"([^"]+)"', d)]
        may += [u for d in re.findall(r'\blia:\s*\[([^\]]*)\]', k) for u in re.findall(r'"([^"]+)"', d)]
        tu = (may + re.findall(r'\b[tM]\("([^"]+)"\)', k) + re.findall(r'(?:doi:\s*\[|luc2:\s*)"([^"]+)"', k)
              + re.findall(r'\["(?:[^"\\]|\\.)*",\s*\d+,\s*"([^"]+)"', k))
        for u in tu:
            cum, _, lan = u.partition("#")
            q = [_sach(x) for x in cum.split()]
            if sum(ws[i:i + len(q)] == q for i in range(len(ws))) < int(lan or 1):
                loi.append(f'{sid}: khong thay tu moc "{u}" trong: ' + " ".join(x[0] for x in W[sid]))
        ma = re.findall(r'\[\s*"([a-z]+(?:-[a-z]+)+)",\s*-?\d', k)
        ma += [v for a, v in alias.items() if re.search(r'\[\s*' + a + r'\s*,', k)]
        for x in sorted(set(ma) - set(cast_ids)):
            loi.append(f"{sid}: nhan vat {x} khong co trong casting.json")
    return loi


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("--kho", default="portrait", choices=["portrait", "landscape"])
    ap.add_argument("--giu-tieu-de", action="store_true", help="giu tieu de tren moi canh (mac dinh chi hien luc dau)")
    ap.add_argument("--que", action="store_true", help="tay chan que, tat vien sticker")
    ap.add_argument("--loat", action="store_true", help="canh.js viet bang canh() cua assets/boi-canh/canh-loat.js (chi kho doc)")
    a = ap.parse_args()
    if a.loat and a.kho != "portrait":
        sys.exit("[LOI] --loat chi dung cho kho portrait")
    P = Path(a.project).expanduser().resolve()
    build = P / "build" / a.kho
    canh = P / "tools" / "canh.js"
    for f, why in ((P / "timeline.json", "chay tts.py truoc"), (build, f"chay new_project.sh {P} {a.kho} chibi truoc"),
                   (canh, "viet tools/canh.js truoc")):
        if not f.exists():
            sys.exit(f"[LOI] Thieu {f}: {why}")
    doc = a.kho == "portrait"
    w, h = (1080, 1920) if doc else (1920, 1080)

    scenes = json.loads((P / "scenes.json").read_text(encoding="utf-8"))["scenes"]
    tm = {s["id"]: s for s in json.loads((P / "timeline.json").read_text(encoding="utf-8"))["scenes"]}
    moc = {s["id"]: s["sub"] for s in moc_tu.load_or_build(P)["scenes"]}
    W = {i: [[nfc(x.get("w", x.get("tu", ""))), round(x["s"] - tm[i]["visual_start"], 2)] for x in moc.get(i, [])] for i in tm}
    cast = casting_js(P)
    if a.que:
        for o in cast.values():
            o["limbs"] = "que"

    src = (SKILL / "templates" / f"{a.kho}-chibi.html").read_text(encoding="utf-8")
    secs, tat, truoc = [], [], None
    for s in scenes:
        o = s.get("on_screen") or {}
        dau = (o.get("eyebrow"), o.get("title"))
        if not a.giu_tieu_de:
            if dau == truoc:     # tieu de lap lai: khong hien nua
                o = {}
            elif any(dau):       # tieu de moi: hien HIEN_TIEU_DE giay roi mo
                tat.append(s["id"])
        truoc = dau
        eb = f'<div class="eyebrow">{html.escape(o["eyebrow"])}</div>' if o.get("eyebrow") else ""
        tt = f'<div class="title">{html.escape(o["title"])}</div>' if o.get("title") else ""
        secs.append(f'      <section id="sc-{s["id"]}" class="clip scene" data-start="0" data-duration="1">'
                    f'<div class="bk"></div><div class="fr"></div><div class="hd">{eb}{tt}</div></section>')
    src = src.replace("    </style>", CSS.format(w=w, h=h, top=150 if doc else 60, co=80 if doc else 64) + "    </style>", 1)
    src = thay(src, r'<script src="gsap\.min\.js"></script>',
               lambda m: m.group(0) + '\n    <script src="chu-boi-canh.js"></script>\n    <script src="khuon-canh.js"></script>', "gsap.min.js")
    if a.que:
        src = thay(src, r"(createChibiStage\(.*?height: \d+)( \})", lambda m: m.group(1) + ", sticker: 0" + m.group(2), "createChibiStage")
    src = thay(src, r"(<!-- SCENES:BEGIN -->).*?(<!-- SCENES:END -->)",
               lambda m: m.group(1) + "\n" + "\n".join(secs) + "\n      " + m.group(2), "SCENES:BEGIN/END")
    src = thay(src, r"(// SETUP:BEGIN\n).*?(// SETUP:END)", lambda m: m.group(1) + "        K.dungNhanVat(C);\n        " + m.group(2), "SETUP:BEGIN/END")
    js = ("const W = " + json.dumps(W, ensure_ascii=False) + ";\n"
          "const CASTING = " + json.dumps(cast, ensure_ascii=False) + ";\n"
          f"const K = KhuonCanh.tao({{ tl, T, DUR, W, CASTING, rong: {w}, cao: {h} }});\n"
          "const { m, at, VIS, lop, box, svg, nhan, bongNoi, hien, an, di, nay, rung, bui, lapLanh, vatLuat, cam, nv, O } = K;\n")
    if a.loat:
        sai = kiem_loat(canh.read_text(encoding="utf-8"), W, cast)
        if sai:
            sys.exit("[LOI] canh.js:\n  " + "\n  ".join(sai))
        js += (SKILL / "assets" / "boi-canh" / "canh-loat.js").read_text(encoding="utf-8") + "\n"
    dh = P / "tools" / "do-hoa.js"
    if dh.exists():
        js += dh.read_text(encoding="utf-8") + "\n"
    js += canh.read_text(encoding="utf-8") + "\n"
    for i in tat:
        js += f'an(lop("{i}").hd, at("{i}", {HIEN_TIEU_DE}), 0.35);\n'
    src = thay(src, r"(// ANIMATION:BEGIN\n).*?(// ANIMATION:END)", lambda m: m.group(1) + js + "      " + m.group(2), "ANIMATION:BEGIN/END")
    (build / "index.html").write_text(nfc(src), encoding="utf-8")
    kc = SKILL / "assets" / "boi-canh" / "khuon-canh.js"
    (build / "khuon-canh.js").write_text(kc.read_text(encoding="utf-8"), encoding="utf-8")
    print(f"Da sinh {build / 'index.html'}: {len(secs)} canh, {len(cast)} nhan vat. Tiep theo: inject.py")


if __name__ == "__main__":
    main()
