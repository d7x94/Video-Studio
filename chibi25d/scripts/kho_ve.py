#!/usr/bin/env python3
"""kho_ve.py: kho hinh ve bang Python cho chibi25d (nhan vat moi, con vat, do vat, boi canh), ra SVG.

Chay:  python3 kho_ve.py DU_AN [--vai DU_AN/vai-moi.json]
Ghi:   DU_AN/build/portrait/bien-the.js  (window.CHIBIPY_BIEN_THE = nhan vat moi; window.MOI = do vat va boi canh)
       DU_AN/qa/art/*.svg                (ban xem nhanh tung phan; xem bang rsvg-convert neu muon)
Nhan vat moi khai bao trong vai-moi.json (xem vi-du/con-cho-cap-vi/vai-moi.json): moi muc {"spec": {...}, "look": {...}, "toc_do": 94}.
spec va look la tham so cua chibipy_ve.character(). Khong dung hinh, nhac, nhan vat cua ben thu ba; moi hinh la mot ham ve SVG o day.
Ghi chu cho nguoi sua: ham ve nam o kho nay; them do vat moi thi them ham, dua vao dict moi trong main(), va xem them
canh2d.js neu can hieu ung cho no.
"""
import json
import random
import re
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SKILL / "scripts"))
import chibipy_ve as cv  # noqa: E402

OUT = cv.OUT
sh, shade, lite = cv.sh, cv.shade, cv.lite
GROUND = 1560          # mat dat dưới chân nhân vật (toa do the gioi)
BW = 1200              # chieu rong mot "gach" boi canh xa


def S(tag, attrs, fill, sw=4.2):
    return sh(tag, attrs, fill, sw=sw)


# ======================================================================= NHAN VAT MOI
# do cam trong tay duoc ve lai cho nguoi ban ca (xo xanh) va ba ban rau (gio rau); ganh cam co cam trong thung
_CUR = {"col": None}


def prop_hand_moi(kind, col):
    col = col or _CUR["col"]
    if kind == "basket" and col == "#4a90b8":      # xo ca
        return (S("path", 'd="M -34 6 H 34 L 28 56 H -28 Z"', "#4a90b8") +
                '<path d="M -30 22 H 30" stroke="#2f6585" stroke-width="3.5"/>' +
                S("path", 'd="M -26 8 Q 0 -26 26 8"', "none", sw=4) +
                # duoi ca thò ra khoi xo
                S("path", 'd="M -14 8 L -26 -10 L -8 -6 Z"', "#cfd8dc", sw=3) + S("path", 'd="M 12 8 L 26 -12 L 6 -6 Z"', "#cfd8dc", sw=3))
    if kind == "basket" and col == "#6aa84f":      # gio rau
        return (S("path", 'd="M -34 12 H 34 L 28 54 H -28 Z"', "#d9b06a") +
                '<path d="M -30 28 H 30 M -28 40 H 28" stroke="#a97d3c" stroke-width="3"/>' +
                S("path", 'd="M -26 14 Q -30 -14 -12 -10 Q -8 -26 4 -12 Q 18 -24 24 -4 Q 34 6 26 14 Z"', "#6aa84f", sw=3.6) +
                '<path d="M -10 10 L -8 -6 M 4 10 L 4 -8 M 16 10 L 18 -4" stroke="#3f7a35" stroke-width="3" stroke-linecap="round"/>')
    return _orig_prop_hand(kind, col)


def prop_front_moi(kind, col):
    if kind == "ganh":      # ganh cam: hai thung day cam
        def bk(x):
            cam = "".join(S("circle", f'cx="{x+dx}" cy="{-66+dy}" r="13"', "#f29a2e", sw=3) for dx, dy in ((-18, 0), (0, -4), (18, 0), (-9, -16), (9, -16)))
            return (f'<path d="M {x} -118 L {x-26} -62 M {x} -118 L {x+26} -62" stroke="{OUT}" stroke-width="3.4"/>'
                    + S("path", f'd="M {x-34} -62 H {x+34} Q {x+30} -36 {x} -34 Q {x-30} -36 {x-34} -62 Z"', "#d9b06a") + cam)
        return (f'<path d="M -112 -122 Q 0 -134 112 -122" fill="none" stroke="{OUT}" stroke-width="9" stroke-linecap="round"/>'
                f'<path d="M -112 -122 Q 0 -134 112 -122" fill="none" stroke="#c9a06a" stroke-width="4.5" stroke-linecap="round"/>' + bk(-96) + bk(96))
    return _orig_prop_front(kind, col)


_orig_prop_hand, _orig_prop_front = cv.prop_hand, cv.prop_front_body
cv.prop_hand, cv.prop_front_body = prop_hand_moi, prop_front_moi

NEW = []   # nap tu vai-moi.json trong main()


def nhan_vat_moi():
    out = {}
    for spec, look, speed in NEW:
        _CUR["col"] = spec.get("propColor")
        out[spec["id"]] = cv.character(spec, look)
        if speed:
            out[spec["id"]]["meta"]["speed"] = speed
    return out


# ======================================================================= BOI CANH XA (gach rong 1200, lap duoc)
PASTEL = ["#f6d8a8", "#eaa994", "#b8d8c4", "#f2e3b4", "#c3d4ea", "#f1c2c2", "#d9c9ea", "#f4cf9a"]
AWN = [("#e8503a", "#fff6e6"), ("#2f8f6b", "#fff6e6"), ("#2f6fa8", "#fff6e6"), ("#e0a02c", "#fff6e6")]


def window(x, y, w, h, shutter="#6b8f7a"):
    return (S("rect", f'x="{x}" y="{y}" width="{w}" height="{h}" rx="6"', "#8fb6cf", sw=3.2) +
            f'<path d="M {x+w/2} {y} V {y+h} M {x} {y+h/2} H {x+w}" stroke="{OUT}" stroke-width="2.6"/>' +
            S("rect", f'x="{x-14}" y="{y}" width="12" height="{h}" rx="3"', shutter, sw=2.8) +
            S("rect", f'x="{x+w+2}" y="{y}" width="12" height="{h}" rx="3"', shutter, sw=2.8))


def house(x, w, h, color, rnd):
    base = 1010
    top = base - h
    p = [S("rect", f'x="{x}" y="{top}" width="{w}" height="{h}"', color, sw=4)]
    roof = rnd.choice(["#b5523b", "#8f4a3a", "#6e7f8f"])
    p.append(S("path", f'd="M {x-8} {top} L {x+w+8} {top} L {x+w-14} {top-34} L {x+14} {top-34} Z"', roof, sw=4))
    p.append(f'<rect x="{x+w*0.76:.0f}" y="{top}" width="{w*0.24:.0f}" height="{h}" fill="#000" opacity=".08"/>'        # mat phai toi
             f'<rect x="{x}" y="{top}" width="{w}" height="16" fill="#000" opacity=".13"/>'                          # bong duoi mai
             f'<path d="M {x-4} {top-2} L {x+w+4} {top-2} L {x+w-6} {top-22} L {x+6} {top-22} Z" fill="#fff" opacity=".12"/>')   # mat mai doc sang
    rows = max(2, int(h // 150))
    for r in range(rows):
        wy = top + 40 + r * 140
        if wy + 90 > base - 20:
            break
        p.append(window(x + w * 0.5 - 26, wy, 52, 80, shutter=rnd.choice(["#5f8f6b", "#c0714a", "#4f7aa0"])))
        if r == 1 and w > 170:
            p.append(S("rect", f'x="{x+w*0.5-60}" y="{wy+82}" width="120" height="12" rx="4"', "#3d3a36", sw=3))   # lan can
    return "".join(p)


def stripe_awning(x, y, w, h, c1, c2, n=8):
    seg = w / n
    p = [f'<path d="M {x} {y} H {x+w} L {x+w+10} {y+h} H {x-10} Z" fill="{c2}" stroke="{OUT}" stroke-width="4" stroke-linejoin="round"/>']
    for i in range(0, n, 2):
        x0 = x + seg * i
        p.append(f'<path d="M {x0:.1f} {y} h {seg:.1f} l {seg*0.2+ (10 if i==n-1 else 0):.1f} {h} h {-seg*1.0:.1f} Z" fill="{c1}" opacity="1"/>')
    for i in range(n):
        x0 = x - 10 + (w + 20) * i / n
        p.append(f'<path d="M {x0:.1f} {y+h} q {(w+20)/n/2:.1f} 22 {(w+20)/n:.1f} 0" fill="{c1 if i%2==0 else c2}" stroke="{OUT}" stroke-width="3.2"/>')
    return "".join(p)


def bg_tile():
    rnd = random.Random(11)
    d = []
    d.append('<defs><linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ef"/><stop offset=".55" stop-color="#d7ecf0"/><stop offset="1" stop-color="#ffe7bd"/></linearGradient></defs>')
    d.append(f'<rect x="0" y="-900" width="{BW}" height="900" fill="#8fd0ef"/><rect x="0" y="0" width="{BW}" height="1100" fill="url(#skyg)"/>')
    # may
    for cx, cy, s in ((180, 230, 1.0), (700, 330, 1.3), (1010, 160, 0.8)):
        d.append(f'<g transform="translate({cx},{cy}) scale({s})" fill="#fff" opacity=".92"><ellipse cx="0" cy="0" rx="80" ry="26"/><ellipse cx="-40" cy="-16" rx="42" ry="26"/><ellipse cx="22" cy="-26" rx="50" ry="30"/></g>')
    # cay xa
    for cx in (60, 420, 800, 1130):
        d.append(f'<ellipse cx="{cx}" cy="820" rx="150" ry="120" fill="#8fb87a"/><ellipse cx="{cx+60}" cy="760" rx="110" ry="90" fill="#a3c98a"/>')
    # day nha xa
    x = 0
    hs = [(190, 560), (160, 700), (200, 600), (150, 520), (180, 740), (170, 640), (150, 560)]
    for i, (w, h) in enumerate(hs):
        if i == len(hs) - 1:
            w = BW - x
        d.append(house(x, w, h, PASTEL[i % len(PASTEL)], rnd))
        x += w
    # day cho (cua hang) o hang trong: nen toi, mai hien, bien
    shops = [(0, 300, "TẠP HÓA", 0), (300, 270, "BÚN RIÊU", 1), (570, 330, "RAU CỦ QUẢ", 2), (900, 300, "CÀ PHÊ", 3)]
    d.append(f'<rect x="0" y="1010" width="{BW}" height="480" fill="#e6d6b8"/>')
    for sx, sw_, name, k in shops:
        c1, c2 = AWN[k]
        d.append(S("rect", f'x="{sx+14}" y="1040" width="{sw_-28}" height="450" rx="4"', "#fbf1d9", sw=3.6))
        d.append(S("rect", f'x="{sx+34}" y="1190" width="{sw_-68}" height="300"', "#5a4636", sw=3.4))     # cua tiem toi
        # ke hang trong tiem
        for j in range(3):
            d.append(f'<rect x="{sx+44}" y="{1230+j*70}" width="{sw_-88}" height="9" fill="#7a5d44"/>')
            for q in range(4):
                d.append(f'<rect x="{sx+54+q*((sw_-110)/4):.0f}" y="{1198+j*70}" width="26" height="30" rx="5" fill="{rnd.choice(["#e8503a","#f2b535","#6fae5f","#4f86a8"])}" stroke="{OUT}" stroke-width="2.4"/>')
        d.append(stripe_awning(sx + 10, 1120, sw_ - 20, 78, c1, c2, n=6 if sw_ < 300 else 8))
        d.append(S("rect", f'x="{sx+30}" y="1040" width="{sw_-60}" height="62" rx="8"', "#fff6e6", sw=3.6))
        d.append(f'<text x="{sx+sw_/2}" y="1085" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="36" fill="{c1}" stroke="{OUT}" stroke-width="0.8">{name}</text>')
    # via he va long duong
    d.append(f'<rect x="0" y="1480" width="{BW}" height="1100" fill="#d6c4a2"/>')
    d.append(f'<rect x="0" y="1480" width="{BW}" height="16" fill="#b79f7a"/>')
    d.append(f'<path d="M0 1496 H{BW}" stroke="{OUT}" stroke-width="3" opacity=".6"/>')
    # day co tren cao (tuan hoan: diem dau cuoi cung do cao)
    d.append(f'<path d="M0 640 Q150 700 300 640 T600 640 T900 640 T{BW} 640" fill="none" stroke="{OUT}" stroke-width="3.4"/>')
    cols = ["#e8503a", "#f2b535", "#2f8f6b", "#2f6fa8"]
    for i in range(20):
        px = 30 + i * 58.5
        # y theo duong cong gan dung
        t = (px % 300) / 300
        py = 640 + 60 * 4 * t * (1 - t)
        d.append(f'<path d="M {px-14:.1f} {py:.1f} L {px+14:.1f} {py:.1f} L {px:.1f} {py+34:.1f} Z" fill="{cols[i%4]}" stroke="{OUT}" stroke-width="2.6" stroke-linejoin="round"/>')
    # den long treo
    for lx in (150, 560, 980):
        d.append(f'<path d="M {lx} 940 V 990" stroke="{OUT}" stroke-width="3"/>')
        d.append(S("ellipse", f'cx="{lx}" cy="1020" rx="26" ry="32"', "#e8503a", sw=3.6))
        d.append(f'<path d="M {lx-14} 1005 Q {lx} 1030 {lx+14} 1005" fill="none" stroke="#f2b535" stroke-width="3"/>')
    return "<g>" + "".join(d) + "</g>"


# ======================================================================= PHONG NHIEU LOP (2.5D)
# Cung toa do the gioi voi bg_tile (mat dat cua lop k=0.5 o y=1480); moi lop la mot gach rong BW, ghep lien tuc.
# He so thi sai (canh2d.js K.nenLop): xa 0.2, giua 0.5, gan 0.75, tien canh 1.35. Khong dung filter: xa hon thi phu suong (lop mau mo) va net nhat hon.
HAZE = "#e4f2f6"
GAN_DY = 41            # lop gan (k=0.75) dat cao hon lop 0.5 de mat dat gap nhau o may quay mac dinh (cy=1125, z=1): 1395 + 165*k


def bg_xa():
    d = ['<defs><linearGradient id="skyx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ef"/><stop offset=".55" stop-color="#d7ecf0"/><stop offset="1" stop-color="#ffe7bd"/></linearGradient></defs>',
         f'<rect x="0" y="-1400" width="{BW}" height="1400" fill="#8fd0ef"/><rect x="0" y="0" width="{BW}" height="1100" fill="url(#skyx)"/><rect x="0" y="1100" width="{BW}" height="900" fill="#ffe7bd"/>']
    for cx, cy, s in ((180, 230, 1.0), (700, 330, 1.3), (1010, 160, 0.8)):
        d.append(f'<g transform="translate({cx},{cy}) scale({s})" fill="#fff" opacity=".92"><ellipse cx="0" cy="0" rx="80" ry="26"/><ellipse cx="-40" cy="-16" rx="42" ry="26"/><ellipse cx="22" cy="-26" rx="50" ry="30"/>'
                 f'<ellipse cx="6" cy="14" rx="62" ry="12" fill="#cfe3ee" opacity=".7"/></g>')
    # doi xa (mep lap lai o dau va cuoi gach)
    d.append(f'<path d="M 0 860 Q 150 760 300 840 T 600 830 T 900 810 T {BW} 860 V 1100 H 0 Z" fill="#a9cfa0"/>')
    for cx in (60, 420, 800, 1130):
        d.append(f'<ellipse cx="{cx}" cy="880" rx="150" ry="120" fill="#8fb87a"/><ellipse cx="{cx+60}" cy="820" rx="110" ry="90" fill="#a3c98a"/>'
                 f'<ellipse cx="{cx-40}" cy="800" rx="46" ry="30" fill="#c2dcae" opacity=".7"/>')
    d.append(f'<rect x="0" y="700" width="{BW}" height="500" fill="{HAZE}" opacity=".32"/>')
    return "<g>" + "".join(d) + "</g>"


def bg_giua():
    rnd = random.Random(11)
    d = []
    x = 0
    hs = [(190, 560), (160, 700), (200, 600), (150, 520), (180, 740), (170, 640), (150, 560)]
    for i, (w, h) in enumerate(hs):
        if i == len(hs) - 1:
            w = BW - x
        d.append(house(x, w, h, PASTEL[i % len(PASTEL)], rnd))
        x += w
    d.append(f'<rect x="0" y="150" width="{BW}" height="860" fill="{HAZE}" opacity=".14"/>')   # suong nhe tren day nha
    d.append(f'<rect x="0" y="1010" width="{BW}" height="900" fill="#e6d6b8"/>')              # nen tuong sau day cua hang (chong ho khi may quay lech)
    return "<g>" + "".join(d) + "</g>"


def bg_gan():
    """Day cua hang, co, den long, via he: lop gan (k=0.75). Toan bo dich xuong GAN_DY."""
    rnd = random.Random(23)
    d = []
    shops = [(0, 300, 0), (300, 270, 1), (570, 330, 2), (900, 300, 3)]
    for sx, sw_, k in shops:
        c1, c2 = AWN[k]
        d.append(S("rect", f'x="{sx+14}" y="1040" width="{sw_-28}" height="450" rx="4"', "#fbf1d9", sw=3.6))
        d.append(S("rect", f'x="{sx+34}" y="1190" width="{sw_-68}" height="300"', "#5a4636", sw=3.4))
        d.append(f'<rect x="{sx+34}" y="1190" width="{sw_-68}" height="300" fill="#000" opacity=".22"/>')           # long tiem toi hon
        for j in range(3):
            d.append(f'<rect x="{sx+44}" y="{1230+j*70}" width="{sw_-88}" height="9" fill="#7a5d44"/>')
            for q in range(4):
                d.append(f'<rect x="{sx+54+q*((sw_-110)/4):.0f}" y="{1198+j*70}" width="26" height="30" rx="5" fill="{rnd.choice(["#e8503a","#f2b535","#6fae5f","#4f86a8"])}" stroke="{OUT}" stroke-width="2.4"/>')
        d.append(stripe_awning(sx + 10, 1120, sw_ - 20, 78, c1, c2, n=6 if sw_ < 300 else 8))
        d.append(f'<rect x="{sx+16}" y="1200" width="{sw_-32}" height="26" fill="#000" opacity=".16"/>')             # bong duoi mai che
        d.append(S("rect", f'x="{sx+30}" y="1040" width="{sw_-60}" height="62" rx="8"', "#fff6e6", sw=3.6))
        d.append(f'<rect x="{sx+16}" y="1470" width="{sw_-32}" height="20" fill="#000" opacity=".1"/>')              # chan tuong
    d.append(f'<rect x="0" y="1480" width="{BW}" height="1300" fill="#d6c4a2"/><rect x="0" y="1480" width="{BW}" height="16" fill="#b79f7a"/>')
    d.append(f'<path d="M0 1496 H{BW}" stroke="{OUT}" stroke-width="3" opacity=".6"/>')
    d.append(f'<rect x="0" y="1496" width="{BW}" height="26" fill="#000" opacity=".07"/>')
    d.append(f'<path d="M0 640 Q150 700 300 640 T600 640 T900 640 T{BW} 640" fill="none" stroke="{OUT}" stroke-width="3.4"/>')
    cols = ["#e8503a", "#f2b535", "#2f8f6b", "#2f6fa8"]
    for i in range(20):
        px = 30 + i * 58.5
        tt = (px % 300) / 300
        py = 640 + 60 * 4 * tt * (1 - tt)
        d.append(f'<path d="M {px-14:.1f} {py:.1f} L {px+14:.1f} {py:.1f} L {px:.1f} {py+34:.1f} Z" fill="{cols[i%4]}" stroke="{OUT}" stroke-width="2.6" stroke-linejoin="round"/>'
                 f'<path d="M {px+2:.1f} {py:.1f} L {px+14:.1f} {py:.1f} L {px:.1f} {py+34:.1f} Z" fill="#000" opacity=".12"/>')
    for lx in (150, 560, 980):
        d.append(f'<path d="M {lx} 940 V 990" stroke="{OUT}" stroke-width="3"/>')
        d.append(S("ellipse", f'cx="{lx}" cy="1020" rx="26" ry="32"', "#e8503a", sw=3.6))
        d.append(f'<ellipse cx="{lx-8}" cy="1010" rx="7" ry="12" fill="#fff" opacity=".3"/><path d="M {lx-14} 1005 Q {lx} 1030 {lx+14} 1005" fill="none" stroke="#f2b535" stroke-width="3"/>')
    return f'<g transform="translate(0,{GAN_DY})">' + "".join(d) + "</g>"


TC_W = 2400


def tien_canh():
    """Tien canh (k=1.35, dung truoc nhan vat): canh la rũ tu mep tren khung, hai cum moi gach. Toi, trong, khong vien de khoi che mat."""
    rnd = random.Random(5)
    d = []
    for bx, sgn in ((520, 1), (1700, -1)):
        d.append(f'<path d="M {bx-340*sgn} 90 Q {bx} 190 {bx+300*sgn} 120" fill="none" stroke="#3a2a1e" stroke-width="16" stroke-linecap="round" opacity=".92"/>')
        for i in range(9):
            lx = bx + sgn * (-300 + i * 70) + rnd.uniform(-12, 12)
            ly = 150 - 30 * (1 - abs(i - 4) / 4) + rnd.uniform(-8, 8)
            ln = rnd.uniform(200, 320)
            tilt = rnd.uniform(-14, 14)
            d.append(f'<g transform="translate({lx:.0f},{ly:.0f}) rotate({tilt:.1f})">'
                     f'<path d="M 0 0 C 36 {ln*0.35:.0f} 30 {ln*0.8:.0f} 0 {ln:.0f} C -30 {ln*0.8:.0f} -36 {ln*0.35:.0f} 0 0 Z" fill="#244f38" opacity=".94"/>'
                     f'<path d="M 0 0 C 22 {ln*0.35:.0f} 18 {ln*0.8:.0f} 0 {ln:.0f} C 8 {ln*0.6:.0f} 6 {ln*0.3:.0f} 0 0 Z" fill="#3f7d58" opacity=".7"/>'
                     f'<path d="M 0 8 V {ln*0.85:.0f}" stroke="#16382a" stroke-width="3" opacity=".6"/></g>')
    return "<g>" + "".join(d) + "</g>"


# ======================================================================= QUAY HANG (lop giua, k=1), goc (0,0) = tam duoi mat dat
def stall(kind):
    pal = {0: ("#e08a2c", "#f6a23c", "#2a8f8a"), 1: ("#3f8f55", "#6ab85c", "#c0714a"), 2: ("#3f7fb0", "#8fc3df", "#d9e6ee"), 3: ("#d65a86", "#f08ab0", "#6fae5f")}[kind]
    ca, cb, ct = pal
    d = []
    # cot ô và mai che
    d.append(S("rect", 'x="-214" y="-470" width="14" height="470" rx="5"', "#8a6a46", sw=3.6))
    d.append(S("rect", 'x="200" y="-470" width="14" height="470" rx="5"', "#8a6a46", sw=3.6))
    d.append(stripe_awning(-236, -520, 472, 92, ca, "#fff6e6", n=8))
    # ban
    d.append(S("rect", 'x="-190" y="-236" width="380" height="236" rx="6"', ct, sw=4))
    d.append(f'<path d="M -190 -176 H 190" stroke="{OUT}" stroke-width="3" opacity=".5"/>')
    d.append(S("rect", 'x="-204" y="-250" width="408" height="26" rx="8"', "#c79a68", sw=4))
    if kind == 0:     # kim tu thap cam
        for row, (n_, y) in enumerate(((5, -280), (4, -318), (3, -356), (2, -394))):
            for i in range(n_):
                x = (i - (n_ - 1) / 2) * 52
                d.append(S("circle", f'cx="{x:.0f}" cy="{y}" r="27"', "#f29a2e", sw=3.2))
                d.append(f'<circle cx="{x-8:.0f}" cy="{y-9}" r="7" fill="#ffd28a" opacity=".85"/>')
                d.append(f'<path d="M {x:.0f} {y-27} q 6 -10 14 -8" stroke="#3f7a35" stroke-width="3" fill="none" stroke-linecap="round"/>')
    elif kind == 1:   # bo rau xanh
        for i, x in enumerate((-140, -70, 0, 70, 140)):
            d.append(S("path", f'd="M {x-30} -250 Q {x-40} -310 {x-18} -330 Q {x-10} -366 {x+6} -336 Q {x+30} -362 {x+34} -318 Q {x+44} -280 {x+30} -250 Z"', cb, sw=3.6))
            d.append(f'<path d="M {x} -252 V -320 M {x-14} -254 L {x-18} -308 M {x+14} -254 L {x+20} -306" stroke="{shade(cb, .3)}" stroke-width="3" stroke-linecap="round"/>')
            d.append(S("rect", f'x="{x-30}" y="-262" width="60" height="12" rx="4"', "#c0714a", sw=2.8))
    elif kind == 2:   # khay ca
        d.append(S("rect", 'x="-170" y="-296" width="340" height="50" rx="14"', "#d9e6ee", sw=3.8))
        for i, x in enumerate((-120, -40, 40, 120)):
            fy = -306 - (i % 2) * 6
            d.append(S("ellipse", f'cx="{x}" cy="{fy}" rx="40" ry="17"', "#aeb9c2", sw=3.2))
            d.append(S("path", f'd="M {x+36} {fy} l 28 -16 v 32 Z"', "#8f9ba5", sw=3.2))
            d.append(f'<circle cx="{x-24}" cy="{fy-3}" r="4.2" fill="#2b1b17"/>')
    else:             # xo hoa
        for i, (x, c) in enumerate(((-130, "#ff7aa8"), (-45, "#ffd23a"), (40, "#ff8a3a"), (125, "#c07aff"))):
            d.append(S("path", f'd="M {x-30} -250 L {x-24} -300 H {x+24} L {x+30} -250 Z"', "#4a90b8", sw=3.2))
            for q in range(5):
                a = q * 1.256
                import math
                d.append(S("circle", f'cx="{x+math.cos(a)*18:.0f}" cy="{-338+math.sin(a)*14:.0f}" r="14"', c, sw=2.8))
            d.append(S("circle", f'cx="{x}" cy="-338" r="9"', "#fff2a8", sw=2.4))
            d.append(f'<path d="M {x} -300 V -330" stroke="#3f7a35" stroke-width="4"/>')
    # den treo duoi mai
    d.append(f'<path d="M 0 -428 V -392" stroke="{OUT}" stroke-width="3"/>' + S("circle", 'cx="0" cy="-380" r="14"', "#ffd23a", sw=3))
    return "<g>" + "".join(d) + "</g>"


def ground_tile(period=280):
    d = [f'<path d="M 0 {GROUND+54} H {period}" stroke="#a88f68" stroke-width="5" opacity=".55"/>']
    d.append(f'<path d="M 0 {GROUND+150} H {period}" stroke="#a88f68" stroke-width="5" opacity=".4"/>')
    d.append(f'<path d="M 0 {GROUND+300} H {period}" stroke="#a88f68" stroke-width="6" opacity=".3"/>')
    d.append(f'<path d="M 60 {GROUND+54} V {GROUND+150} M 200 {GROUND+150} V {GROUND+300}" stroke="#a88f68" stroke-width="5" opacity=".5"/>')
    d.append(f'<ellipse cx="150" cy="{GROUND+90}" rx="30" ry="7" fill="#c9b690" opacity=".8"/>')
    return "<g>" + "".join(d) + "</g>"


# ======================================================================= DO VAT
def wallet():
    return ("<g>" + S("rect", 'x="-24" y="-16" width="48" height="32" rx="7"', "#8a4f2a", sw=3.6) +
            '<path d="M -18 -6 H 18" stroke="#c98a4b" stroke-width="2.6" stroke-dasharray="5 4"/>' +
            S("rect", 'x="8" y="-8" width="12" height="16" rx="3"', "#f1c453", sw=2.6) + "</g>")


def orange():
    return "<g>" + S("circle", 'r="24"', "#f29a2e", sw=3.6) + '<circle cx="-8" cy="-9" r="7" fill="#ffd28a" opacity=".9"/><path d="M 0 -24 q 6 -10 14 -8" stroke="#3f7a35" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>'


def peel():
    return "<g>" + S("path", 'd="M -26 0 Q -10 -16 6 -6 Q 22 -14 28 2 Q 10 10 -4 4 Q -16 12 -26 0 Z"', "#f2b535", sw=3) + "</g>"


def fish():
    return ("<g>" + S("ellipse", 'cx="0" cy="0" rx="42" ry="17"', "#b9c4cc", sw=3.4) + S("path", 'd="M 38 0 l 26 -18 v 36 Z"', "#8f9ba5", sw=3.2) +
            '<circle cx="-24" cy="-3" r="4.4" fill="#2b1b17"/><path d="M -6 -14 Q 4 0 -6 14" fill="none" stroke="#8f9ba5" stroke-width="3"/></g>')


def veg():
    return ("<g>" + S("path", 'd="M -28 14 Q -38 -30 -14 -36 Q -4 -64 12 -38 Q 38 -56 38 -14 Q 44 8 30 14 Z"', "#6ab85c", sw=3.6) +
            '<path d="M 0 14 V -34 M -16 12 L -20 -26 M 16 12 L 22 -24" stroke="#3f8f55" stroke-width="3" stroke-linecap="round"/>' +
            S("rect", 'x="-30" y="6" width="60" height="12" rx="4"', "#c0714a", sw=2.8) + "</g>")


def heart():
    return "<g>" + S("path", 'd="M 0 12 C -30 -10 -16 -34 0 -16 C 16 -34 30 -10 0 12 Z"', "#ff6f91", sw=3) + "</g>"


def sweat():
    return "<g>" + S("path", 'd="M 0 -14 C 12 2 10 14 0 14 C -10 14 -12 2 0 -14 Z"', "#8fd0ef", sw=2.8) + "</g>"


def puff():
    return '<circle r="22" fill="#efe3c8" stroke="#b79f7a" stroke-width="3"/>'


# ---- xe buyt (huong ve +x), goc = giua than xe, duoi banh = 0
def bus():
    d = []
    # bong
    d.append('<ellipse cx="0" cy="4" rx="300" ry="14" fill="#000" opacity=".18"/>')
    body = "#f7efe0"
    d.append(S("path", 'd="M -310 -28 V -270 Q -310 -330 -250 -330 H 250 Q 312 -330 316 -262 L 320 -60 Q 320 -28 290 -28 Z"', body, sw=5))
    d.append(f'<path d="M -310 -96 H 318 V -64 H -310 Z" fill="#2f8f6b" stroke="{OUT}" stroke-width="3.6"/>')
    # cua so + hanh khach
    for i in range(5):
        x = -270 + i * 100
        d.append(S("rect", f'x="{x}" y="-290" width="84" height="104" rx="14"', "#a8d3e8", sw=3.8))
        d.append(S("circle", f'cx="{x+42}" cy="-236" r="20"', ["#efcfb4", "#e2b896", "#f6d6bf", "#e8be9c", "#f1d0b6"][i], sw=3))
        d.append(f'<path d="M {x+16} -190 Q {x+42} -226 {x+68} -190" fill="{["#5f8fa6","#d65a86","#6aa84f","#c0714a","#7a6aa0"][i]}" stroke="{OUT}" stroke-width="3"/>')
    d.append(S("path", 'd="M 262 -290 H 304 L 308 -190 H 262 Z"', "#a8d3e8", sw=3.8))           # kinh chan gio
    d.append(S("rect", 'x="236" y="-188" width="46" height="150" rx="8"', "#d6e8ee", sw=3.6))       # cua len xuong
    d.append(f'<path d="M 259 -184 V -42" stroke="{OUT}" stroke-width="3"/>')
    # den, bien so dich
    d.append(S("circle", 'cx="306" cy="-80" r="14"', "#ffe27a", sw=3.4))
    d.append(S("rect", 'x="190" y="-322" width="110" height="30" rx="6"', "#1c1c20", sw=3.4))
    d.append('<text x="245" y="-299" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="20" fill="#ffb02e">07 BẾN XE</text>')
    # banh
    for wx in (-190, 170):
        d.append(f'<g data-wheel="1" transform="translate({wx},-44)">' + S("circle", 'r="44"', "#2b2b30", sw=4.6) + S("circle", 'r="20"', "#cfd5da", sw=3.4) +
                 f'<path d="M -20 0 H 20 M 0 -20 V 20" stroke="{OUT}" stroke-width="3"/></g>')
    d.append(S("rect", 'x="-318" y="-70" width="14" height="40" rx="5"', "#8f9ba5", sw=3))   # can sau
    return "<g>" + "".join(d) + "</g>"


def busstop():
    d = []
    d.append('<ellipse cx="0" cy="4" rx="230" ry="12" fill="#000" opacity=".15"/>')
    # mai che
    d.append(S("rect", 'x="-230" y="-500" width="460" height="22" rx="10"', "#3f7fb0", sw=4.4))
    d.append(S("rect", 'x="-218" y="-480" width="14" height="480" rx="5"', "#8f9ba5", sw=3.6))
    d.append(S("rect", 'x="204" y="-480" width="14" height="480" rx="5"', "#8f9ba5", sw=3.6))
    d.append(S("rect", 'x="-196" y="-470" width="388" height="300" rx="8"', "#cfe7f2", sw=3.4))
    d.append('<path d="M -150 -470 L -190 -380 M -90 -470 L -190 -260 M -30 -470 L -150 -200" stroke="#fff" stroke-width="10" opacity=".6" stroke-linecap="round"/>')
    # bang gio (clock)
    d.append(S("rect", 'x="-120" y="-466" width="240" height="62" rx="10"', "#18181c", sw=4))
    d.append('<text data-clock="1" x="0" y="-418" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="50" fill="#ff4b3e">07:12</text>')
    # ghe ngoi
    d.append(S("rect", 'x="-150" y="-62" width="300" height="18" rx="8"', "#c79a68", sw=4))
    d.append(S("rect", 'x="-130" y="-46" width="14" height="46" rx="5"', "#6b4a32", sw=3.4))
    d.append(S("rect", 'x="116" y="-46" width="14" height="46" rx="5"', "#6b4a32", sw=3.4))
    # cot bien
    d.append(S("rect", 'x="-320" y="-560" width="16" height="560" rx="6"', "#8f9ba5", sw=3.6))
    d.append(S("circle", 'cx="-312" cy="-590" r="58"', "#3f7fb0", sw=4.4))
    d.append('<text x="-312" y="-572" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="52" fill="#fff">07</text>')
    return "<g>" + "".join(d) + "</g>"


def gate():
    d = []
    d.append('<ellipse cx="0" cy="4" rx="320" ry="12" fill="#000" opacity=".15"/>')
    for x in (-280, 232):
        d.append(S("rect", f'x="{x}" y="-560" width="48" height="560" rx="6"', "#c0714a", sw=4.4))
        d.append(S("rect", f'x="{x-10}" y="-580" width="68" height="28" rx="6"', "#8f4a3a", sw=4))
    d.append(S("path", 'd="M -300 -520 H 300 L 280 -640 H -280 Z"', "#e8503a", sw=4.6))
    d.append(S("rect", 'x="-236" y="-620" width="472" height="84" rx="12"', "#fff6e6", sw=4))
    d.append('<text x="0" y="-558" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="62" fill="#c0392b" stroke="#4a2c22" stroke-width="1">CHỢ SÁNG</text>')
    for lx in (-180, 180):
        d.append(f'<path d="M {lx} -520 V -470" stroke="{OUT}" stroke-width="3"/>' + S("ellipse", f'cx="{lx}" cy="-440" rx="26" ry="32"', "#e8503a", sw=3.6))
    return "<g>" + "".join(d) + "</g>"


def lamp():
    return ("<g>" + '<ellipse cx="0" cy="4" rx="46" ry="9" fill="#000" opacity=".16"/>' + S("rect", 'x="-11" y="-640" width="22" height="640" rx="7"', "#6b7b8c", sw=4) +
            f'<path d="M 0 -626 Q 70 -668 130 -644" fill="none" stroke="{OUT}" stroke-width="12" stroke-linecap="round"/><path d="M 0 -626 Q 70 -668 130 -644" fill="none" stroke="#6b7b8c" stroke-width="6" stroke-linecap="round"/>' +
            S("rect", 'x="100" y="-650" width="64" height="26" rx="12"', "#8f9ba5", sw=4) + '<ellipse cx="132" cy="-616" rx="26" ry="9" fill="#fff3b0"/></g>')


# ======================================================================= CHO (ve rieng, huong ve +x), goc = giua bung, duoi chan = 0
def dog():
    BR, BR2, BR3 = "#c98a4b", "#a86f3a", "#8a5a2c"
    leg = lambda x, c: S("rect", f'x="{x-9}" y="-52" width="18" height="50" rx="9"', c, sw=4) + S("ellipse", f'cx="{x+5}" cy="-4" rx="14" ry="8"', lite(c, .35), sw=3.4)
    tail = S("path", 'd="M 0 0 C -26 -10 -30 -50 -10 -70 C -2 -76 8 -68 4 -58 C -2 -44 -4 -26 6 -10 Z"', BR2, sw=4)
    ear = S("path", 'd="M -14 0 C -26 8 -30 40 -18 56 C -6 62 8 50 10 28 C 12 14 6 4 -14 0 Z"', BR3, sw=4)
    body = (S("ellipse", 'cx="0" cy="-64" rx="62" ry="38"', BR, sw=4.6) +
            '<ellipse cx="8" cy="-48" rx="44" ry="19" fill="#ecc994" opacity=".95"/>' +
            '<path d="M -20 -92 Q 0 -102 22 -92" fill="none" stroke="#a86f3a" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    head = (S("ellipse", 'cx="0" cy="0" rx="40" ry="35"', BR, sw=4.6) +
            S("ellipse", 'cx="30" cy="10" rx="25" ry="18"', "#f0d3a6", sw=4) +
            S("ellipse", 'cx="50" cy="3" rx="8" ry="6"', "#2b1b17", sw=3) +
            '<ellipse cx="-4" cy="-10" rx="8" ry="10" fill="#2b1b17"/><circle cx="-1" cy="-14" r="3.4" fill="#fff"/>' +
            '<ellipse cx="6" cy="18" rx="12" ry="6" fill="#ff8f8f" opacity=".5"/>' +
            '<path d="M 14 -28 Q 22 -40 30 -34" fill="none" stroke="#a86f3a" stroke-width="5" stroke-linecap="round"/>')
    mouth_closed = '<path d="M 26 22 Q 40 28 52 20" fill="none" stroke="#4a2c22" stroke-width="3.6" stroke-linecap="round"/>'
    mouth_open = ('<path d="M 24 20 Q 38 40 56 22 Q 40 26 24 20 Z" fill="#7a2f2f" stroke="#4a2c22" stroke-width="3.4" stroke-linejoin="round"/>'
                  '<ellipse cx="42" cy="32" rx="9" ry="6" fill="#ff8aa0"/>')
    collar = S("path", 'd="M -20 -86 Q -4 -76 -14 -40 L 8 -38 Q 18 -74 8 -90 Z"', "#e8503a", sw=3.6) + S("circle", 'cx="-2" cy="-34" r="7"', "#f1c453", sw=2.8)
    run = (f'<g data-d="tail" transform="translate(-58,-70)"><g class="r">{tail}</g></g>'
           f'<g data-d="legBF" transform="translate(-34,-52)"><g class="r"><g transform="translate(34,52)">{leg(-34, BR2)}</g></g></g>'
           f'<g data-d="legBN" transform="translate(40,-52)"><g class="r"><g transform="translate(-40,52)">{leg(40, BR2)}</g></g></g>'
           f'<g data-d="body">{body}'
           f'<g data-d="head" transform="translate(66,-100)"><g class="r">{head}'
           f'<g data-d="mc">{mouth_closed}</g><g data-d="mo" style="display:none">{mouth_open}</g><g data-d="wl" style="display:none" transform="translate(46,30) rotate(-14) scale(.8)">{wallet()}</g>'
           f'<g data-d="ear" transform="translate(-6,-20)"><g class="r">{ear}</g></g></g></g>{collar}</g>'
           f'<g data-d="legFF" transform="translate(-34,-52)"><g class="r"><g transform="translate(34,52)">{leg(-34, BR)}</g></g></g>'
           f'<g data-d="legFN" transform="translate(40,-52)"><g class="r"><g transform="translate(-40,52)">{leg(40, BR)}</g></g></g>')
    # tu the ngoi (rieng): than dung, dau cao, duoi quet dat
    sit = ('<g data-d="stail" transform="translate(-52,-12)"><g class="r">' + S("path", 'd="M 0 0 C -30 -4 -50 -20 -44 -40 C -40 -50 -30 -44 -32 -36 C -34 -22 -20 -12 6 -8 Z"', BR2, sw=4) + '</g></g>' +
           S("ellipse", 'cx="-34" cy="-34" rx="40" ry="34"', BR, sw=4.6) +                       # dui sau
           S("path", 'd="M -50 -60 Q -30 -140 20 -150 Q 54 -146 58 -100 Q 62 -50 40 -22 Z"', BR, sw=4.6) +   # than dung
           '<path d="M 6 -70 Q 34 -90 46 -60 Q 40 -30 18 -22 Z" fill="#ecc994"/>' +
           S("rect", 'x="26" y="-70" width="18" height="68" rx="9"', BR2, sw=4) + S("ellipse", 'cx="40" cy="-4" rx="16" ry="8"', lite(BR2, .35), sw=3.4) +       # chan truoc
           S("ellipse", 'cx="-12" cy="-8" rx="30" ry="10"', lite(BR, .2), sw=3.8) +                # ban chan sau
           S("path", 'd="M 0 -122 Q 16 -118 24 -96 L 4 -86 Z"', "#e8503a", sw=3.4) +                  # vong co
           f'<g data-d="shead" transform="translate(26,-170)"><g class="r">{head}<g data-d="smc">{mouth_closed}</g><g data-d="smo" style="display:none">{mouth_open}</g><g data-d="wl" style="display:none" transform="translate(46,30) rotate(-14) scale(.8)">{wallet()}</g>'
           f'<g data-d="sear" transform="translate(-6,-20)"><g class="r">{ear}</g></g></g></g>')
    return {"run": f'<g data-d="runroot">{run}</g>', "sit": f'<g data-d="sitroot" style="display:none">{sit}</g>'}


# ======================================================================= XUAT
# ---- do vat bo sung (dua hau, bong, rao, bui, cong truong, sap dua, to giay, buom, sao)
def dua():
    return ("<g>" + S("ellipse", 'rx="46" ry="38"', "#4f9a4a", sw=4) +
            '<path d="M -10 -37 Q -20 0 -10 37 M 14 -36 Q 24 0 14 36 M -34 -22 Q -40 0 -34 22 M 36 -20 Q 42 0 36 20" fill="none" stroke="#2f6d35" stroke-width="6" stroke-linecap="round"/>'
            '<ellipse cx="-16" cy="-16" rx="12" ry="7" fill="#8fd08a" opacity=".7"/></g>')

def dua_cat():
    return ("<g>" + S("path", 'd="M -46 0 A 46 46 0 0 0 46 0 Z"', "#e8503a", sw=4) +
            '<path d="M -46 0 H 46" stroke="#4f9a4a" stroke-width="8"/>' +
            "".join(f'<ellipse cx="{x}" cy="{y}" rx="3.4" ry="6" fill="#2a1b17"/>' for x, y in ((-24, 14), (0, 22), (24, 14), (-10, 8), (12, 8))) + "</g>")

def bong():
    return ("<g>" + S("circle", 'r="30"', "#fdfdfc", sw=4) +
            '<path d="M 0 -12 L 12 -4 L 8 10 L -8 10 L -12 -4 Z" fill="#2b2b2b"/>'
            '<path d="M 0 -12 V -30 M 12 -4 L 28 -10 M 8 10 L 18 24 M -8 10 L -18 24 M -12 -4 L -28 -10" stroke="#2b2b2b" stroke-width="3.4" fill="none"/></g>')

def rao():
    d = ['<ellipse cx="0" cy="4" rx="360" ry="10" fill="#000" opacity=".14"/>']
    for i in range(-6, 7):
        x = i * 52
        d.append(S("path", f'd="M {x-18} 0 V -250 L {x} -280 L {x+18} -250 V 0 Z"', "#e9d9b0" if i % 2 else "#f4e8c8", sw=3.6))
    d.append(f'<path d="M -340 -90 H 340 M -340 -190 H 340" stroke="{OUT}" stroke-width="12" stroke-linecap="round"/><path d="M -340 -90 H 340 M -340 -190 H 340" stroke="#b5833d" stroke-width="6" stroke-linecap="round"/>')
    return "<g>" + "".join(d) + "</g>"

def bui():
    d = ['<ellipse cx="0" cy="4" rx="190" ry="12" fill="#000" opacity=".15"/>']
    d.append(S("path", 'd="M -180 0 Q -200 -150 -120 -230 Q -90 -330 0 -310 Q 90 -340 130 -240 Q 210 -160 180 0 Z"', "#3f9a55", sw=5))
    for x, y, r in ((-90, -150, 26), (20, -230, 30), (100, -120, 24), (-30, -90, 22), (70, -250, 20)):
        d.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#5fba70" opacity=".8"/>')
    for x, y in ((-60, -200), (60, -170), (-120, -90), (120, -60)):
        d.append(f'<circle cx="{x}" cy="{y}" r="9" fill="#ff7a8a" stroke="{OUT}" stroke-width="2.4"/>')
    return "<g>" + "".join(d) + "</g>"

def truong():
    return gate().replace("CHỢ SÁNG", "TRƯỜNG VUI")

def buom():
    return ("<g>" + S("ellipse", 'cx="-16" cy="-8" rx="18" ry="12"', "#ff9ec4", sw=3) + S("ellipse", 'cx="16" cy="-8" rx="18" ry="12"', "#ff9ec4", sw=3) +
            S("ellipse", 'cx="-12" cy="10" rx="11" ry="8"', "#ffc6dd", sw=3) + S("ellipse", 'cx="12" cy="10" rx="11" ry="8"', "#ffc6dd", sw=3) +
            S("rect", 'x="-3" y="-16" width="6" height="34" rx="3"', "#4a2c22", sw=2) + "</g>")

def sap_dua():
    d = []
    d.append(S("rect", 'x="-214" y="-470" width="14" height="470" rx="5"', "#8a6a46", sw=3.6))
    d.append(S("rect", 'x="200" y="-470" width="14" height="470" rx="5"', "#8a6a46", sw=3.6))
    d.append(stripe_awning(-236, -520, 472, 92, "#2f9a4f", "#fff6e6", n=8))
    d.append(S("rect", 'x="-190" y="-236" width="380" height="236" rx="6"', "#b9824f", sw=4))
    d.append(f'<path d="M -190 -176 H 190" stroke="{OUT}" stroke-width="3" opacity=".5"/>')
    d.append(S("rect", 'x="-204" y="-250" width="408" height="26" rx="8"', "#d9b27a", sw=4))
    return "<g>" + "".join(d) + "</g>"

def to_giay():
    return ("<g>" + S("rect", 'x="-34" y="-44" width="68" height="88" rx="5"', "#fffdf4", sw=3.4) +
            f'<path d="M -20 -26 H 20 M -20 -10 H 20 M -20 6 H 12 M -20 22 H 16" stroke="{OUT}" stroke-width="3" stroke-linecap="round"/></g>')

def sao():
    return "<g>" + S("path", 'd="M 0 -26 L 8 -8 L 28 -8 L 12 4 L 18 24 L 0 12 L -18 24 L -12 4 L -28 -8 L -8 -8 Z"', "#ffd23a", sw=3.2) + "</g>"

# ======================================================================= DO VAT RIENG CHO SERIES "TO LUAT BA DEM"
def to_luat():
    return ("<g>" + S("rect", 'x="-46" y="-62" width="92" height="124" rx="6"', "#fffdf4", sw=3.6) +
            S("rect", 'x="-46" y="-62" width="92" height="26" rx="6"', "#d63a2e", sw=3.6) +
            f'<path d="M -30 -14 H 30 M -30 6 H 30 M -30 26 H 14" stroke="{OUT}" stroke-width="4" stroke-linecap="round"/>' +
            S("circle", 'cx="0" cy="-74" r="6"', "#8a8f96", sw=2.4) + "</g>")


def xe_xoi():
    d = ['<ellipse cx="0" cy="4" rx="190" ry="10" fill="#000" opacity=".15"/>']
    d.append(S("rect", 'x="-150" y="-210" width="300" height="130" rx="14"', "#e8c46a", sw=4.4))
    d.append(S("rect", 'x="-168" y="-232" width="336" height="30" rx="10"', "#c0714a", sw=4.4))
    d.append(S("path", 'd="M -120 -232 Q -100 -290 -60 -300 Q -20 -310 20 -296 Q 70 -290 100 -232 Z"', "#f6e3a6", sw=4))
    for i in range(4):
        x = -70 + i * 46
        d.append(f'<path d="M {x} -236 Q {x-8} -262 {x+6} -280" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>')
    for wx in (-100, 100):
        d.append(S("circle", f'cx="{wx}" cy="-40" r="40"', "#5b4a3a", sw=4.6) + S("circle", f'cx="{wx}" cy="-40" r="12"', "#c9b690", sw=3))
    d.append(S("rect", 'x="146" y="-170" width="70" height="12" rx="6"', "#8a6a46", sw=3.6))
    return "<g>" + "".join(d) + "</g>"


def xe_om():
    d = ['<ellipse cx="0" cy="4" rx="150" ry="9" fill="#000" opacity=".16"/>']
    for wx in (-96, 96):
        d.append(S("circle", f'cx="{wx}" cy="-46" r="46"', "#2c3138", sw=4.6) + S("circle", f'cx="{wx}" cy="-46" r="16"', "#aeb9c2", sw=3))
    d.append(S("path", 'd="M -96 -46 L -40 -112 H 40 L 96 -46 L 30 -52 Z"', "#c0392b", sw=4.4))
    d.append(S("rect", 'x="-70" y="-130" width="96" height="28" rx="12"', "#2c3138", sw=4))
    d.append(f'<path d="M 66 -118 L 92 -150 M 76 -150 H 112" stroke="{OUT}" stroke-width="9" stroke-linecap="round"/><path d="M 66 -118 L 92 -150 M 76 -150 H 112" stroke="#8f9ba5" stroke-width="4.4" stroke-linecap="round"/>')
    d.append(S("circle", 'cx="102" cy="-118" r="12"', "#ffd23a", sw=3))
    return "<g>" + "".join(d) + "</g>"


def cau(n=9):
    d = [S("rect", 'x="-380" y="-60" width="760" height="16" rx="6"', "#6b4a2e", sw=4)]
    for i in range(n):
        x = -360 + i * (720 / (n - 1))
        d.append(f'<g data-plank="{i}">' + S("rect", f'x="{x-38:.0f}" y="-66" width="76" height="22" rx="4"', "#c79a68" if i % 2 else "#b9824f", sw=3.6) + "</g>")
    for x in (-380, 380):
        d.append(S("rect", f'x="{x-9}" y="-170" width="18" height="120" rx="6"', "#8a6a46", sw=3.6))
    d.append(f'<path d="M -380 -154 H 380" stroke="{OUT}" stroke-width="12" stroke-linecap="round"/><path d="M -380 -154 H 380" stroke="#c9a06a" stroke-width="6" stroke-linecap="round"/>')
    return "<g>" + "".join(d) + "</g>"


def ga():
    d = ['<ellipse cx="0" cy="2" rx="46" ry="7" fill="#000" opacity=".14"/>']
    d.append(S("path", 'd="M -40 -40 Q -52 -70 -30 -78 Q -10 -90 20 -76 Q 46 -66 40 -40 Q 30 -14 0 -12 Q -30 -12 -40 -40 Z"', "#f3e6cf", sw=3.8))
    d.append(S("path", 'd="M -36 -52 Q -66 -70 -56 -92 Q -34 -78 -26 -62 Z"', "#e9d3a8", sw=3.4))
    d.append(S("circle", 'cx="30" cy="-84" r="17"', "#f3e6cf", sw=3.6))
    d.append(S("path", 'd="M 22 -98 Q 28 -116 36 -100 Q 42 -118 46 -98 Z"', "#d63a2e", sw=3))
    d.append(S("path", 'd="M 44 -84 L 62 -80 L 44 -76 Z"', "#f2a12b", sw=3))
    d.append('<circle cx="34" cy="-88" r="3.4" fill="#2b2b2b"/>')
    d.append('<path d="M -8 -12 V 2 M 12 -12 V 2" stroke="#f2a12b" stroke-width="5" stroke-linecap="round"/>')
    return "<g>" + "".join(d) + "</g>"


def thung():
    d = ['<ellipse cx="0" cy="4" rx="190" ry="12" fill="#000" opacity=".15"/>']
    d.append(S("path", 'd="M -170 -250 Q -190 -60 -120 0 H 120 Q 190 -60 170 -250 Z"', "#d9b06a", sw=4.6))
    for y in (-190, -130, -70):
        d.append(f'<path d="M {-176+(-y-190)*-0.1:.0f} {y} Q 0 {y+16} {176-(-y-190)*-0.1:.0f} {y}" fill="none" stroke="#a9792f" stroke-width="5" opacity=".75"/>')
    for x in (-110, -40, 40, 110):
        d.append(f'<path d="M {x} -244 V -8" stroke="#a9792f" stroke-width="3.4" opacity=".5"/>')
    d.append(S("ellipse", 'cx="0" cy="-250" rx="172" ry="26"', "#b98a45", sw=4.6))
    return "<g>" + "".join(d) + "</g>"


def bun():
    return ('<g><ellipse cx="0" cy="0" rx="150" ry="14" fill="#6b4a2e" stroke="' + OUT + '" stroke-width="3.4"/>'
            '<ellipse cx="-60" cy="-6" rx="34" ry="7" fill="#7d5a38"/><ellipse cx="70" cy="-3" rx="26" ry="6" fill="#7d5a38"/></g>')


def bao_cat():
    return "<g>" + S("path", 'd="M -50 0 Q -64 -34 -40 -50 Q 0 -62 40 -50 Q 64 -34 50 0 Z"', "#cdb98a", sw=4) + f'<path d="M -20 -48 Q 0 -30 20 -48" fill="none" stroke="{OUT}" stroke-width="3.4"/></g>'


def de():
    d = [S("path", 'd="M -520 0 L -440 -230 H 440 L 520 0 Z"', "#8a7a5a", sw=4.6)]
    d.append(S("rect", 'x="-440" y="-250" width="880" height="26" rx="8"', "#b6a67e", sw=4.4))
    for x in range(-380, 400, 120):
        d.append(f'<path d="M {x} -224 L {x-30} -10 M {x+40} -224 L {x+30} -10" stroke="{OUT}" stroke-width="3" opacity=".25"/>')
    return "<g>" + "".join(d) + "</g>"


def lo():
    d = [S("path", 'd="M -70 -10 Q -84 -62 -40 -84 Q 0 -108 44 -82 Q 86 -56 66 -6 Q 20 22 -30 14 Z"', "#16212e", sw=5)]
    d.append('<path d="M -30 -50 Q 0 -66 30 -48" fill="none" stroke="#5aa3c4" stroke-width="5" opacity=".7"/>')
    return "<g>" + "".join(d) + "</g>"


def nuoc():
    d = [S("rect", 'x="-520" y="0" width="1040" height="900" rx="0"', "#2f6f8c", sw=0)]
    for i in range(6):
        x = -480 + i * 180
        d.append(f'<path d="M {x} {30+(i%2)*40} q 30 -18 60 0 t 60 0" fill="none" stroke="#bfe3f0" stroke-width="6" stroke-linecap="round"/>')
    return "<g>" + "".join(d) + "</g>"


def la():
    return "<g>" + S("path", 'd="M 0 0 Q -34 -30 -22 -66 Q 10 -50 0 0 Z"', "#4f9a4b", sw=3.2) + S("path", 'd="M 0 0 Q 34 -30 22 -66 Q -10 -50 0 0 Z"', "#6ab85a", sw=3.2) + "</g>"


def main():
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("du_an")
    ap.add_argument("--vai", help="file vai-moi.json (mac dinh DU_AN/vai-moi.json)")
    a = ap.parse_args()
    du_an = Path(a.du_an).expanduser()
    vf = Path(a.vai) if a.vai else du_an / "vai-moi.json"
    if not vf.exists():
        sys.exit(f"[LOI] Thieu {vf}: khai bao nhan vat moi (mau: vi-du/con-cho-cap-vi/vai-moi.json)")
    for m in json.loads(vf.read_text(encoding="utf-8")):
        NEW.append((m["spec"], m["look"], m.get("toc_do")))
    chars = nhan_vat_moi()
    dg = dog()
    moi = {
        "bg": bg_tile(), "bgW": BW, "bgXa": bg_xa(), "bgGiua": bg_giua(), "bgGan": bg_gan(), "tienCanh": tien_canh(), "tienCanhW": TC_W, "ground": ground_tile(), "groundW": 280,
        "stall": [stall(i) for i in range(4)],
        "wallet": wallet(), "orange": orange(), "peel": peel(), "fish": fish(), "veg": veg(), "heart": heart(), "sweat": sweat(), "puff": puff(),
        "bus": bus(), "busstop": busstop(), "gate": gate(), "lamp": lamp(), "dog": dg,
    }
    # chu tren bien hieu cua nen (vd "CA PHE") bi hyperframes bao text_box_overflow khi bi mep khung cat: bo chu khoi nen
    moi["bg"] = re.sub(r"<text[^>]*>[^<]*</text>", "", moi["bg"])
    for k_ in ("bgXa", "bgGiua", "bgGan", "tienCanh"):
        moi[k_] = re.sub(r"<text[^>]*>[^<]*</text>", "", moi[k_])
    moi.update({"dua": dua(), "dua_cat": dua_cat(), "bong": bong(), "rao": rao(), "bui": bui(), "truong": truong(), "sao": sao(),
                "sap_dua": sap_dua(), "to_giay": to_giay(), "buom": buom(),
                "to_luat": to_luat(), "xe_xoi": xe_xoi(), "xe_om": xe_om(), "cau": cau(), "ga": ga(), "thung": thung(), "bun": bun(), "bao_cat": bao_cat(), "de": de(), "lo": lo(), "nuoc": nuoc(), "la": la()})
    # do ve rieng cua video: DU_AN/tools/art.py co ham build() tra ve {ten: svg}, goi trong canh qua M.<ten>
    af = du_an / "tools" / "art.py"
    if af.exists():
        import importlib.util
        sp = importlib.util.spec_from_file_location("art_video", af)
        art = importlib.util.module_from_spec(sp)
        sys.modules[sp.name] = art
        sys.path.insert(0, str(Path(__file__).resolve().parent))   # art.py import duoc kho_ve, chibipy_ve
        sys.modules.setdefault("kho_ve", sys.modules[__name__])
        sp.loader.exec_module(art)
        moi.update(art.build())
    js = "window.CHIBIPY_BIEN_THE = " + json.dumps(chars, ensure_ascii=False, separators=(",", ":")) + ";\n"
    js += "window.CHIBIPY_TINH_CACH = {};\n"
    js += "window.MOI = " + json.dumps(moi, ensure_ascii=False, separators=(",", ":")) + ";\n"
    dest = du_an / "build" / "portrait" / "bien-the.js"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(js, encoding="utf-8")
    art = du_an / "qa" / "art"
    art.mkdir(parents=True, exist_ok=True)
    pv = lambda name, w, h, inner, ox=0, oy=0: (art / f"{name}.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{ox} {oy} {w} {h}"><rect x="{ox}" y="{oy}" width="{w}" height="{h}" fill="#ffe9c4"/>{inner}</svg>', encoding="utf-8")
    pv("bg", BW, 1920, moi["bg"])
    # ban xem nen 2.5D o may quay mac dinh (z=1, cy=1125, cx=540): moi lop dat theo he so cua no
    lop = lambda k, svg, w=BW: "".join(f'<g transform="translate({i*w},0)">{svg}</g>' for i in range(-1, 3))
    comp = lambda k, svg, w=BW: f'<g transform="translate({540-(540)*1.0},{960-(960+165*k)})">{lop(k, svg, w)}</g>'
    pv("bg25", 1080, 1920, comp(0.2, moi["bgXa"]) + comp(0.5, moi["bgGiua"]) + comp(0.75, moi["bgGan"]) + comp(1.35, moi["tienCanh"], TC_W))
    pv("stalls", 2000, 620, "".join(f'<g transform="translate({250+i*500},560)">{s}</g>' for i, s in enumerate(moi["stall"])), 0, 0)
    pv("props", 900, 300, f'<g transform="translate(60,100)">{moi["wallet"]}</g><g transform="translate(160,100)">{moi["orange"]}</g><g transform="translate(260,100)">{moi["peel"]}</g>'
       f'<g transform="translate(400,100)">{moi["fish"]}</g><g transform="translate(560,110)">{moi["veg"]}</g><g transform="translate(680,100)">{moi["heart"]}</g><g transform="translate(760,100)">{moi["sweat"]}</g>')
    pv("bus", 760, 420, f'<g transform="translate(380,380)">{moi["bus"]}</g>')
    pv("busstop", 800, 700, f'<g transform="translate(400,660)">{moi["busstop"]}</g>')
    pv("gate", 700, 700, f'<g transform="translate(350,660)">{moi["gate"]}</g>')
    pv("dog", 700, 330, f'<g transform="translate(150,300)">{dg["run"]}</g><g transform="translate(480,300)">{dg["sit"].replace(chr(34)+"display:none"+chr(34), chr(34)+chr(34))}</g>')
    pv("them", 1900, 760, "".join(f'<g transform="translate({90+i*170},180)">{moi[k]}</g>' for i, k in enumerate(("dua", "dua_cat", "bong", "sao", "buom")))
       + f'<g transform="translate(300,650) scale(.8)">{moi["rao"]}</g><g transform="translate(900,650)">{moi["bui"]}</g><g transform="translate(1500,700) scale(.7)">{moi["truong"]}</g>')
    pv("nhan-vat", 1500, 700, "".join(f'<g transform="translate({140+i*340},640) scale(1.1)">{c["svg"]}</g>' for i, c in enumerate(chars.values())))
    print(f"[OK] {dest.name}: {len(chars)} nhan vat moi ({', '.join(chars)}), {len(js)//1024} KB")


if __name__ == "__main__":
    main()
