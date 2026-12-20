"""chibipy_ve.py: ve nhan vat chibi 2D (12 nhan vat khoa cua dan roster) va boi canh bang Python, ra chuoi SVG.

Dung boi tools/build_chibipy.py de ghi video-studio/assets/chibipy/chibipy.js (khong sua tay file build) va boi
chibipy_ve.py (chay truc tiep: python3 chibipy_ve.py DU_AN) de ve them bien the luc lam video (cung nhan vat, doi tuoi va trang phuc).
chibi25d: ban sua cua chibipy_ve.py de them do khoi 2.5D (KHOI = 2: tô màu bằng gradient theo hộp bao, sáng tối cel, bóng tiếp đất hai lớp; KHOI = 0 ra hình phẳng như chibi2dnew). Không dùng filter hay clipPath.
Toa do cuc bo: chan o (0,0), huong len la y am, nguoi lon cao khoang 260 don vi, dau o (0,-190).
Bo phan quay duoc (data-p) co nhom ngoai dat tai khop va nhom trong ".r" ma player.js xoay.
Mat (data-e) va mieng (data-m) la cac bien the hien/an. Dan nhan vat va mau da toc theo roster.ts va LOOKS cua rig.ts.
"""
import json, math, os, sys
from pathlib import Path

OUT = "#4a2c22"
SW = 4.6
BUILD = {"adult": (1.0, 1.0), "elder": (0.97, 1.0), "child": (0.68, 0.9)}   # (than, dau)


def n(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return s if s and s != "-0" else "0"


def shade(color, amount=0.18):
    c = color.lstrip("#")
    r, g, b = (int(c[i:i + 2], 16) for i in (0, 2, 4))
    k = 1 - amount
    return "#%02x%02x%02x" % (min(255, int(r * k)), min(255, int(g * k)), min(255, int(b * k)))


def lite(color, amount=0.2):
    c = color.lstrip("#")
    r, g, b = (int(c[i:i + 2], 16) for i in (0, 2, 4))
    return "#%02x%02x%02x" % tuple(int(v + (255 - v) * amount) for v in (r, g, b))


KHOI = int(os.environ.get("CHIBI25D_KHOI", "2"))   # (bien moi truong chi de so sanh A/B luc thu; mac dinh 2) 0 = phang (nhu chibi2dnew); 2 = 2.5D. Doi gia tri nay roi build lai (python3 tools/build_chibi25d.py) de so sanh.
_GR, _USED = {}, set()


def vol(color, kind="v"):
    """Mau to hinh co khoi. KHOI < 2: tra nguyen mau. Nguoc lai tra url(#gradient) theo hop bao (objectBoundingBox), khong filter.
    kind: 'h' cau sang tren-trai (giay), 's' nhu 'h' nhung toi dan ve do dao (da: dau, ban tay), 'v' tru ngang sang trai toi phai (than, tay, chan), 't' doc sang tren toi duoi (toc)."""
    if KHOI < 2 or not color.startswith("#"):
        return color
    key = f"k{kind}{color.lstrip('#')}"
    if key not in _GR:
        if kind == "s":   # da: toi dan ve phia am (do dao) thay vi xam, de mat khong bi bẩn
            g = (f'<radialGradient id="{key}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="{lite(color, .1)}"/>'
                 f'<stop offset=".55" stop-color="{color}"/><stop offset="1" stop-color="{mix(color, "#d4735c", .3)}"/></radialGradient>')
        elif kind == "h":
            g = (f'<radialGradient id="{key}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="{lite(color, .22)}"/>'
                 f'<stop offset=".5" stop-color="{color}"/><stop offset="1" stop-color="{shade(color, .17)}"/></radialGradient>')
        elif kind == "t":
            g = (f'<linearGradient id="{key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{lite(color, .12)}"/>'
                 f'<stop offset=".6" stop-color="{color}"/><stop offset="1" stop-color="{shade(color, .18)}"/></linearGradient>')
        else:
            g = (f'<linearGradient id="{key}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{lite(color, .16)}"/>'
                 f'<stop offset=".42" stop-color="{color}"/><stop offset="1" stop-color="{shade(color, .22)}"/></linearGradient>')
        _GR[key] = g
    _USED.add(key)
    return f"url(#{key})"


def sh(tag, attrs, fill, sw=SW, stroke=True):
    st = f'stroke="{OUT}" stroke-width="{n(sw)}" stroke-linejoin="round" stroke-linecap="round"' if stroke else 'stroke="none"'
    return f'<{tag} {attrs} fill="{fill}" {st}/>'


def pivot(name, px, py, content):
    return (f'<g data-p="{name}" transform="translate({n(px)},{n(py)})"><g class="r">'
            f'<g transform="translate({n(-px)},{n(-py)})">{content}</g></g></g>')


# ------------------------------------------------------------------ mat, mieng
def eye_sets():
    dk = "#2a1a16"
    def open_(cx):
        return (f'<g transform="translate({cx},-184)"><ellipse rx="10" ry="15" fill="{dk}"/>'
                f'<ellipse cx="-3.5" cy="-6" rx="4.6" ry="5" fill="#fff"/><circle cx="3.5" cy="6" r="2.4" fill="#fff"/></g>')
    wide = lambda cx: (f'<g transform="translate({cx},-184)"><circle r="17" fill="#fff" stroke="{OUT}" stroke-width="3.4"/>'
                       f'<circle r="8" fill="{dk}"/><circle cx="-2.5" cy="-3" r="3" fill="#fff"/></g>')
    arc = lambda cx, up: (f'<path d="M {cx-12} -182 Q {cx} {-182 + (-17 if up else 13)} {cx+12} -182" fill="none" '
                          f'stroke="{OUT}" stroke-width="5" stroke-linecap="round"/>')
    flat = lambda cx: f'<path d="M {cx-12} -182 H {cx+12}" stroke="{OUT}" stroke-width="6" stroke-linecap="round"/>' \
                      f'<path d="M {cx-12} -190 H {cx+12}" stroke="{OUT}" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>'
    return {"open": open_(-31) + open_(31), "wide": wide(-31) + wide(31), "happy": arc(-31, True) + arc(31, True),
            "closed": arc(-31, False) + arc(31, False), "flat": flat(-31) + flat(31),
            "wink": open_(-31) + arc(31, True)}


def mouth_sets():
    d = "#6b2323"
    return {
        "closed": f'<path d="M -9 0 Q 0 5 9 0" fill="none" stroke="{OUT}" stroke-width="4.4" stroke-linecap="round"/>',
        "smile": f'<path d="M -15 -2 Q 0 17 15 -2 Z" fill="{d}" stroke="{OUT}" stroke-width="4" stroke-linejoin="round"/>'
                 f'<path d="M -9 6 Q 0 14 9 6 Q 0 3 -9 6 Z" fill="#ff8a8a"/>',
        "A": f'<ellipse cx="0" cy="3" rx="12" ry="13" fill="{d}" stroke="{OUT}" stroke-width="4"/><ellipse cx="0" cy="10" rx="7.5" ry="5" fill="#ff8a8a"/>',
        "O": f'<ellipse cx="0" cy="2" rx="7" ry="9" fill="{d}" stroke="{OUT}" stroke-width="4"/>',
        "E": f'<path d="M -14 -1 Q 0 -4 14 -1 Q 10 9 0 9 Q -10 9 -14 -1 Z" fill="{d}" stroke="{OUT}" stroke-width="4" stroke-linejoin="round"/>',
        "sad": f'<path d="M -10 5 Q 0 -5 10 5" fill="none" stroke="{OUT}" stroke-width="4.4" stroke-linecap="round"/>',
        "smirk": f'<path d="M -10 2 Q 4 4 12 -4" fill="none" stroke="{OUT}" stroke-width="4.4" stroke-linecap="round"/>',
    }


# ------------------------------------------------------------------ toc
def hair_back(style, c):
    if style == "long":
        return sh("path", 'd="M -90 -196 C -102 -130 -94 -98 -66 -96 L 66 -96 C 94 -98 102 -130 90 -196 Z"', vol(c, "t"))
    if style == "bun":
        return sh("circle", 'cx="0" cy="-270" r="25"', c)
    if style == "ponytail":
        return sh("path", 'd="M -70 -232 C -120 -230 -118 -150 -84 -112 C -96 -150 -80 -190 -60 -214 Z"', c)
    if style == "pigtails":
        return sh("circle", 'cx="-86" cy="-176" r="22"', c) + sh("circle", 'cx="86" cy="-176" r="22"', c)
    return ""


def hair_front(style, c):
    if style == "none":
        return ""
    hi = lite(c, 0.28)
    if style in ("short", "bun", "ponytail", "pigtails"):
        d = ('M -84 -192 C -96 -276 96 -276 84 -192 C 74 -214 52 -224 28 -218 C 12 -232 -18 -230 -30 -216 C -52 -226 -72 -214 -84 -192 Z')
    elif style == "side":   # ngoi rẽ lệch
        d = ('M -84 -192 C -98 -278 98 -278 84 -192 C 78 -222 40 -238 -6 -226 C -36 -222 -64 -214 -84 -192 Z')
    else:   # long: mai bang
        d = ('M -86 -190 C -100 -280 100 -280 86 -190 C 80 -206 62 -216 40 -214 C 14 -226 -22 -226 -42 -214 C -64 -216 -80 -206 -86 -190 Z')
    gl = (f'<path d="M -50 -238 Q -20 -252 12 -246" fill="none" stroke="{hi}" stroke-width="6" stroke-linecap="round" opacity=".5"/>'
          + (f'<path d="M 34 -243 Q 52 -236 62 -222" fill="none" stroke="{hi}" stroke-width="4" stroke-linecap="round" opacity=".32"/>' if KHOI >= 2 else ""))
    return sh("path", f'd="{d}"', vol(c, "t")) + gl


def hat_svg(kind, col):
    if kind == "officer":
        dk = shade(col, .25)
        return (sh("path", 'd="M -66 -232 L -60 -270 Q 0 -284 60 -270 L 66 -232 Q 0 -218 -66 -232 Z"', col) +
                sh("path", 'd="M -72 -231 Q 0 -212 72 -231 Q 78 -222 70 -220 Q 0 -203 -70 -220 Q -78 -222 -72 -231 Z"', dk) +
                sh("circle", 'cx="0" cy="-252" r="9"', "#f1c453", sw=3.2))
    if kind == "cap":
        dk = shade(col, .28)
        return (sh("path", 'd="M -80 -214 C -86 -280 86 -280 80 -214 C 50 -230 -50 -230 -80 -214 Z"', col) +
                sh("path", 'd="M 6 -222 Q 70 -226 104 -206 Q 98 -196 70 -198 Q 38 -206 6 -208 Z"', dk))
    if kind == "hardhat":
        dk = shade(col, .22)
        return (sh("path", 'd="M -84 -216 C -90 -296 90 -296 84 -216 Z"', col) +
                sh("rect", 'x="-94" y="-222" width="188" height="14" rx="7"', dk) +
                sh("rect", 'x="-12" y="-290" width="24" height="70" rx="8"', dk, sw=3.6))
    if kind == "nurse":
        return (sh("path", 'd="M -58 -236 Q -52 -274 0 -274 Q 52 -274 58 -236 Q 0 -222 -58 -236 Z"', col) +
                '<path d="M -8 -262 H 8 M 0 -270 V -254" stroke="#e1534a" stroke-width="6" stroke-linecap="round"/>')
    if kind == "nonla":
        dk = shade(col, .2)
        return (sh("path", 'd="M -150 -214 Q 0 -340 150 -214 Q 0 -190 -150 -214 Z"', col) +
                f'<path d="M -100 -224 Q 0 -300 100 -224 M -60 -218 Q 0 -280 60 -218" fill="none" stroke="{dk}" stroke-width="3" opacity=".6"/>'
                f'<path d="M -70 -206 Q 0 -168 70 -206" fill="none" stroke="#c0392b" stroke-width="5" opacity=".0"/>')
    return ""


def glasses():
    return (f'<g fill="rgba(255,255,255,.25)" stroke="{OUT}" stroke-width="4"><circle cx="-31" cy="-184" r="22"/><circle cx="31" cy="-184" r="22"/></g>'
            f'<path d="M -9 -184 Q 0 -190 9 -184" fill="none" stroke="{OUT}" stroke-width="4"/>')


def mask_svg():
    return (f'<path d="M -60 -176 Q 0 -150 60 -176" fill="none" stroke="{OUT}" stroke-width="3"/>'
            + sh("path", 'd="M -56 -170 Q 0 -148 56 -170 L 54 -134 Q 0 -108 -54 -134 Z"', "#eef7fa") +
            '<path d="M -40 -156 Q 0 -142 40 -156 M -42 -142 Q 0 -128 42 -142" fill="none" stroke="#bfd6dd" stroke-width="3"/>')


# ------------------------------------------------------------------ do cam tay / do vat (ve theo truc tay: huong xuong +y, tay cam o (0,0))
def prop_hand(kind, col):
    if kind == "clipboard":
        return (sh("rect", 'x="-24" y="-8" width="48" height="62" rx="5"', "#b98a5a") +
                sh("rect", 'x="-19" y="0" width="38" height="49" rx="2"', "#fffdf6", sw=2.6) +
                '<path d="M -12 12 L 12 12 M -12 22 L 12 22 M -12 32 L 6 32" stroke="#9aa7ad" stroke-width="3" stroke-linecap="round"/>'
                + sh("rect", 'x="-9" y="-13" width="18" height="12" rx="3"', "#7b8791", sw=3))
    if kind == "books":
        return (sh("rect", 'x="-26" y="-4" width="52" height="16" rx="3"', "#c0643c") + sh("rect", 'x="-24" y="12" width="48" height="14" rx="3"', "#3f7fb0")
                + sh("rect", 'x="-26" y="26" width="52" height="16" rx="3"', "#e0b24a"))
    if kind == "briefcase":
        return (sh("rect", 'x="-30" y="10" width="60" height="44" rx="6"', "#6b4a32") + sh("rect", 'x="-9" y="2" width="18" height="12" rx="4"', "none", sw=4)
                + sh("rect", 'x="-6" y="28" width="12" height="8" rx="2"', "#e0b24a", sw=2.6))
    if kind == "basket":
        return (sh("path", 'd="M -30 14 H 30 L 24 52 H -24 Z"', "#d9b06a") + '<path d="M -26 28 H 26 M -24 40 H 24" stroke="#a97d3c" stroke-width="3"/>'
                + sh("path", 'd="M -26 14 Q 0 -22 26 14"', "none", sw=4))
    if kind == "cane":
        return sh("path", 'd="M 0 -4 L 0 62"', "none", sw=6) + sh("path", 'd="M -12 -10 Q 0 -22 8 -8"', "none", sw=6) + '<path d="M 0 -2 L 0 60" stroke="#c9a06a" stroke-width="3" stroke-linecap="round"/>'
    return ""


def prop_behind(kind, col):
    """Do vat o phia sau than, toa do nhan vat (huong ve -x la phia sau)."""
    if kind == "suitcase":
        c = col or "#d96f4a"
        body = (sh("rect", 'x="-34" y="-96" width="68" height="86" rx="12"', c) +
                f'<path d="M -34 -64 H 34 M -34 -42 H 34" stroke="{shade(c, .25)}" stroke-width="4"/>'
                + sh("rect", 'x="-26" y="-80" width="52" height="12" rx="3"', "#f1c453", sw=3))
        wheels = sh("circle", 'cx="-22" cy="-6" r="7"', "#444", sw=3) + sh("circle", 'cx="22" cy="-6" r="7"', "#444", sw=3)
        handle = f'<path d="M 0 -96 L 0 -108 M -12 -108 L 12 -108" stroke="{OUT}" stroke-width="5" stroke-linecap="round"/>'
        return f'<g data-p="case" transform="translate(-100,0)"><g class="r">{wheels}{body}{handle}</g></g>'
    if kind == "backpack":
        c = col or "#3f6ea8"
        return sh("rect", 'x="-52" y="-124" width="70" height="78" rx="18"', c) + sh("rect", 'x="-46" y="-96" width="34" height="30" rx="8"', shade(c, .2), sw=3.2)
    return ""


def prop_front_body(kind, col):
    """Do vat ve de len than (vai, tren nguoi)."""
    if kind == "backpack":
        c = col or "#3f6ea8"
        return f'<path d="M -22 -126 Q -30 -96 -24 -62 M 22 -126 Q 30 -96 24 -62" fill="none" stroke="{shade(c, .25)}" stroke-width="7" stroke-linecap="round"/>'
    if kind == "ganh":
        bk = lambda x: (f'<path d="M {x} -118 L {x-26} -62 M {x} -118 L {x+26} -62" stroke="{OUT}" stroke-width="3.4"/>'
                        + sh("path", f'd="M {x-34} -62 H {x+34} Q {x+30} -36 {x} -34 Q {x-30} -36 {x-34} -62 Z"', "#d9b06a"))
        return (f'<path d="M -112 -122 Q 0 -134 112 -122" fill="none" stroke="{OUT}" stroke-width="9" stroke-linecap="round"/>'
                f'<path d="M -112 -122 Q 0 -134 112 -122" fill="none" stroke="#c9a06a" stroke-width="4.5" stroke-linecap="round"/>' + bk(-96) + bk(96))
    return ""


# ------------------------------------------------------------------ than
def torso_paths(top):
    """(duong vien than, chieu cao hong ao)"""
    if top == "coat":
        return "M -40 -34 Q -46 -90 -35 -121 Q 0 -131 35 -121 Q 46 -90 40 -34 Q 0 -26 -40 -34 Z"
    if top == "aodai":
        return "M -36 -20 Q -44 -88 -35 -121 Q 0 -131 35 -121 Q 44 -88 36 -20 Q 0 -12 -36 -20 Z"
    if top == "dress":
        return "M -52 -44 Q -42 -86 -35 -121 Q 0 -131 35 -121 Q 42 -86 52 -44 Q 0 -34 -52 -44 Z"
    return "M -38 -50 Q -43 -90 -35 -121 Q 0 -131 35 -121 Q 43 -90 38 -50 Q 0 -43 -38 -50 Z"


def torso_svg(spec, skin, extras):
    top, tc = spec["top"], spec["topColor"]
    d = torso_paths(top)
    out = f'<path d="{d}" fill="{vol(tc, "v")}" stroke="{OUT}" stroke-width="{SW}" stroke-linejoin="round"/>'
    if KHOI < 2:
        # mang toi ben phai (khong dung clipPath): hinh chu nhat cat bang duong cong
        out += '<path d="M 10 -124 Q 40 -122 42 -90 L 40 -44 Q 20 -40 8 -42 Q 16 -80 10 -124 Z" fill="#000" opacity=".1"/>'
    else:
        rim = {"coat": "M -35 -38 Q -40 -90 -30 -118", "aodai": "M -31 -24 Q -38 -88 -30 -118", "dress": "M -46 -46 Q -37 -86 -30 -118"}.get(top, "M -33 -54 Q -37 -90 -30 -118")
        out += (f'<path d="{rim}" fill="none" stroke="{lite(tc, .5)}" stroke-width="5" stroke-linecap="round" opacity=".5"/>'
                f'<path d="M -12 -84 Q -4 -72 -9 -58 M 14 -92 Q 20 -76 15 -62" fill="none" stroke="{shade(tc, .35)}" stroke-width="3" stroke-linecap="round" opacity=".2"/>'
                '<ellipse cx="0" cy="-112" rx="31" ry="9" fill="#000" opacity=".2"/>')   # bong cam do len ngực
    collar = "#ffffff" if top in ("shirt", "jacket", "coat") else shade(tc, .18)
    if top == "scrubs":
        out += f'<path d="M -16 -127 L 0 -102 L 16 -127" fill="{shade(tc, .15)}" stroke="{OUT}" stroke-width="3.4" stroke-linejoin="round"/>' \
               f'<rect x="10" y="-92" width="18" height="16" rx="3" fill="{shade(tc, .12)}" stroke="{OUT}" stroke-width="2.6"/>'
    elif top == "coat":
        out += (f'<path d="M 0 -122 L 0 -30" stroke="{OUT}" stroke-width="3.4"/>'
                f'<path d="M -17 -127 L 0 -100 L 17 -127" fill="{collar}" stroke="{OUT}" stroke-width="3.4" stroke-linejoin="round"/>'
                f'<rect x="12" y="-92" width="20" height="18" rx="3" fill="none" stroke="{OUT}" stroke-width="2.6"/>'
                f'<circle cx="-4" cy="-76" r="2.6" fill="{OUT}"/><circle cx="-4" cy="-56" r="2.6" fill="{OUT}"/>')
    elif top == "aodai":
        out += (f'<path d="M 0 -121 V -14" stroke="{shade(tc, .25)}" stroke-width="3"/>'
                f'<path d="M -14 -126 Q 0 -112 14 -126" fill="none" stroke="{OUT}" stroke-width="3.4"/>'
                f'<path d="M -26 -20 Q 0 -4 26 -20" fill="none" stroke="{shade(tc, .25)}" stroke-width="3"/>')
    elif top == "baba":
        out += (f'<path d="M 0 -122 V -48" stroke="{OUT}" stroke-width="3"/><path d="M -14 -126 L 0 -112 L 14 -126" fill="none" stroke="{OUT}" stroke-width="3.4"/>'
                + "".join(f'<circle cx="0" cy="{y}" r="3.2" fill="#f4e6c8" stroke="{OUT}" stroke-width="1.8"/>' for y in (-104, -88, -72, -58)))
    elif top == "dress":
        out += (f'<path d="M -35 -96 Q 0 -86 35 -96" fill="none" stroke="{shade(tc, .22)}" stroke-width="5"/>'
                f'<path d="M -14 -126 Q 0 -112 14 -126" fill="none" stroke="{OUT}" stroke-width="3.4"/>')
    elif top == "jacket":
        out += (f'<path d="M 0 -122 V -48" stroke="{OUT}" stroke-width="3.4"/>'
                f'<path d="M -17 -127 L -2 -108 M 17 -127 L 2 -108" stroke="{OUT}" stroke-width="3.4" stroke-linecap="round"/>'
                f'<rect x="12" y="-84" width="20" height="14" rx="3" fill="none" stroke="{OUT}" stroke-width="2.6"/>')
    elif top == "tee":   # ao thun co tron, khong co ve ao
        out += (f'<path d="M -17 -127 Q 0 -108 17 -127" fill="{shade(tc, .2)}" stroke="{OUT}" stroke-width="3.4" stroke-linejoin="round"/>')
    else:   # shirt
        out += (f'<path d="M -16 -127 L 0 -106 L 16 -127" fill="{collar}" stroke="{OUT}" stroke-width="3.4" stroke-linejoin="round"/>'
                f'<path d="M 0 -106 V -50" stroke="{OUT}" stroke-width="2.6" opacity=".6"/>')
    bottom = spec["bottom"]
    if top not in ("coat", "aodai", "dress", "scrubs") and bottom in ("trousers", "wide", "shorts"):
        out += f'<path d="M -40 -62 Q 0 -54 40 -62 L 39 -50 Q 0 -43 -38 -50 Z" fill="{shade(spec["bottomColor"], .05)}" stroke="{OUT}" stroke-width="3"/>'
    if "vest" in extras:
        out += (sh("path", 'd="M -36 -122 L -12 -126 L -6 -50 Q -22 -46 -38 -50 Z"', "#f08a24", sw=3.6) + sh("path", 'd="M 36 -122 L 12 -126 L 6 -50 Q 22 -46 38 -50 Z"', "#f08a24", sw=3.6)
                + '<path d="M -38 -88 H -6 M 38 -88 H 6 M -37 -68 H -6 M 37 -68 H 6" stroke="#f3f0c8" stroke-width="6"/>')
    if "tie" in extras:
        out += sh("path", 'd="M -6 -108 L 6 -108 L 9 -66 L 0 -58 L -9 -66 Z"', "#c0392b", sw=3.2)
    if "stethoscope" in extras:
        out += ('<path d="M -18 -126 C -26 -96 -10 -84 0 -82 C 10 -84 26 -96 18 -126" fill="none" stroke="#3a3f47" stroke-width="5" stroke-linecap="round"/>'
                + sh("circle", 'cx="0" cy="-78" r="8" ', "#aab4bd", sw=3.4))
    if "lanyard" in extras:
        out += ('<path d="M -12 -126 L -6 -98 M 12 -126 L 6 -98" stroke="#e1534a" stroke-width="3.4"/>'
                + sh("rect", 'x="-16" y="-98" width="22" height="28" rx="3"', "#ffffff", sw=2.8) + '<rect x="-12" y="-93" width="9" height="9" rx="2" fill="#7fc4d8"/>'
                '<path d="M -12 -78 H 2 M -12 -73 H -6" stroke="#9aa7ad" stroke-width="2.4"/>')
    if "redscarf" in extras:
        out += (sh("path", 'd="M -22 -126 Q 0 -108 22 -126 L 16 -112 Q 0 -98 -16 -112 Z"', "#d6322e", sw=3.4) + sh("path", 'd="M -4 -108 L 12 -80 L 2 -84 L -6 -70 Z"', "#d6322e", sw=3.2))
    out += prop_front_body(spec.get("prop", "none"), spec.get("propColor"))
    return out


def arm_svg(spec, skin, side, holds):
    sx = -41 if side == "B" else 41
    sleeve = spec["sleeve"]; tc = spec["topColor"]
    if spec["top"] == "coat" or "vest" in spec.get("extras", []):
        tc = spec["topColor"]
    arm = sh("rect", 'x="-9.5" y="-8" width="19" height="58" rx="9.5"', vol(skin if sleeve == "short" else tc, "v"))
    if sleeve == "short":
        arm += sh("rect", 'x="-10.5" y="-9" width="21" height="28" rx="9"', vol(tc, "v"))
    hand = sh("circle", 'cx="0" cy="52" r="10.5"', vol(skin, "s"), sw=4)
    prop = ""
    if side == "B" and holds in ("clipboard", "books", "briefcase", "basket", "cane"):
        counter = '<g transform="translate(0,52) rotate(50)">' if holds in ("clipboard", "books") else '<g transform="translate(0,52)">'
        prop = counter + prop_hand(holds, None) + "</g>"
    return f'<g transform="translate({sx},-112)">{arm}{hand}{prop}</g>'


# ------------------------------------------------------------------ lop tuoi (trang diem tuoi tac len khuon mat goc)
TUOI = {
    "tre": {},
    "trung-nien": dict(toc=("#9a948a", .35), blush=.5, nep=("mui",)),
    "gia": dict(toc=("#d3cec4", .85), blush=.42, nep=("tran", "duoi-mat", "mui", "bong"), khom=6, than="elder", cao=.97),
}


def mix(c1, c2, t):
    a, b = c1.lstrip("#"), c2.lstrip("#")
    return "#" + "".join("%02x" % round(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (0, 2, 4))


def tuoi_svg(nep):
    """net nhan, quang mat: ve duoi mat, duoi toc mai; mo (opacity) de khong lam doi khuon mat."""
    st = f'fill="none" stroke="{OUT}" stroke-width="2.6" stroke-linecap="round" opacity="{{o}}"'
    out = ""
    for sg in (-1, 1):
        if "tran" in nep:
            out += f'<path d="M {sg*36} -228 Q {sg*23} -233 {sg*10} -228" {st.format(o=.32)}/>'
        if "duoi-mat" in nep:
            out += (f'<path d="M {sg*47} -192 L {sg*61} -197 M {sg*48} -185 L {sg*63} -185 M {sg*47} -178 L {sg*61} -173" {st.format(o=.4)}/>'
                    f'<path d="M {sg*42} -165 Q {sg*31} -159 {sg*20} -165" {st.format(o=.3)}/>')
        if "mui" in nep:
            out += f'<path d="M {sg*21} -166 Q {sg*33} -155 {sg*29} -139" {st.format(o=.38)}/>'
        if "bong" in nep:
            out += f'<path d="M {sg*62} -174 Q {sg*60} -150 {sg*50} -136" {st.format(o=.18)}/>'
    return out


def ap_bien_the(spec, look, trang_phuc=None, tuoi=None, ma=None):
    """Tra ve (spec, look) moi: cung khuon mat, doi trang phuc va/hoac tuoi. Khong sua spec goc."""
    s = dict(spec); lk = dict(look)
    if trang_phuc:
        keep = [e for e in spec.get("extras", []) if e in ("glasses",)]   # kinh la nhan dang, khong phai quan ao
        for k in ("top", "topColor", "sleeve", "bottom", "bottomColor", "shoeColor", "hat", "hatColor", "prop", "propColor"):
            if k in trang_phuc:
                s[k] = trang_phuc[k]
        s["extras"] = keep + [e for e in trang_phuc.get("extras", []) if e not in keep]
    if tuoi and tuoi != "tre":
        t = TUOI.get(tuoi)
        if t is None:
            raise ValueError(f"tuoi '{tuoi}' khong co ({', '.join(TUOI)})")
        if spec["build"] == "child":
            raise ValueError("nhan vat tre em khong co lop tuoi trung-nien, gia")
        c, k = t["toc"]
        s["hairColor"] = mix(spec.get("hairColor") or look["hair"], c, k)
        lk["blush"] = t["blush"]
        s["stoop"] = max(spec.get("stoop", 0), t.get("khom", 0))
        if t.get("than") and spec["build"] == "adult":
            s["build"] = t["than"]; s["height"] = spec.get("height", 1.0) * t.get("cao", 1)
        s["tuoi"] = tuoi
    if ma:
        s["id"] = ma
    return s, lk


def character(spec, look):
    _USED.clear()
    skin, hair_c = look["skin"], spec.get("hairColor") or look["hair"]
    blush = look.get("blush", 0.55)
    bk, hk = BUILD[spec["build"]]
    h = spec.get("height", 1.0)
    bk, hk = bk * h, hk * h
    extras = spec.get("extras", [])
    holds = spec.get("prop", "none")
    skd = shade(skin, .1)
    bottom, bc = spec["bottom"], spec["bottomColor"]
    shoe = spec.get("shoeColor", "#3b2a22")
    top = spec["top"]

    def leg(side):
        x = -15 if side == "L" else 15
        if top in ("aodai", "dress", "scrubs") and bottom == "plain":
            body = sh("rect", f'x="{x-9}" y="-56" width="18" height="46" rx="9"', vol(bc, "v"))
        elif bottom == "shorts":
            body = sh("rect", f'x="{x-9}" y="-44" width="18" height="34" rx="9"', vol(skin, "v"), sw=4) + sh("rect", f'x="{x-11}" y="-58" width="22" height="26" rx="8"', vol(bc, "v"))
        elif bottom == "wide":
            body = sh("path", f'd="M {x-13} -56 H {x+13} L {x+16} -8 H {x-16} Z"', vol(bc, "v"))
        else:
            body = sh("rect", f'x="{x-9}" y="-56" width="18" height="46" rx="9"', vol(bc, "v"))
        return pivot("leg" + side, x, -52, body + sh("ellipse", f'cx="{x+5}" cy="-7" rx="17" ry="9"', vol(shoe, "h")))

    armB = pivot("armB", -41, -112, arm_svg(spec, skin, "B", holds))
    armF = pivot("armF", 41, -112, arm_svg(spec, skin, "F", "none"))
    eyes, mouths = eye_sets(), mouth_sets()
    head_inner = (
        hair_back(spec["hair"], hair_c) +
        sh("ellipse", 'cx="-80" cy="-186" rx="11" ry="14"', skd, sw=4) + sh("ellipse", 'cx="80" cy="-186" rx="11" ry="14"', skd, sw=4) +
        f'<path d="M -80 -190 C -80 -262 80 -262 80 -190 C 80 -142 42 -114 0 -114 C -42 -114 -80 -142 -80 -190 Z" fill="{vol(skin, "s")}" stroke="{OUT}" stroke-width="{SW}" stroke-linejoin="round"/>'
        + (f'<path d="M -72 -216 Q 0 -190 72 -216 L 72 -200 Q 0 -176 -72 -200 Z" fill="{shade(skin, .3)}" opacity=".16"/>'
           '<ellipse cx="-33" cy="-208" rx="15" ry="6.5" fill="#fff" opacity=".22" transform="rotate(-16 -33 -208)"/>' if KHOI >= 2 else "")
        + '<path d="M 52 -150 C 64 -166 70 -180 70 -196" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="14" stroke-linecap="round"/>'
        f'<ellipse cx="-52" cy="-158" rx="14" ry="8.5" fill="#ff8f8f" opacity="{blush}"/><ellipse cx="52" cy="-158" rx="14" ry="8.5" fill="#ff8f8f" opacity="{blush}"/>'
        f'<path d="M -2 -166 Q 0 -163 2 -166" fill="none" stroke="{OUT}" stroke-width="3" stroke-linecap="round"/>'
        + tuoi_svg(TUOI.get(spec.get("tuoi"), {}).get("nep", ()))
        + "".join(f'<g data-e="{k}" style="display:none">{v}</g>' for k, v in eyes.items())
        + f'<path data-p="brL" d="M -44 -214 Q -31 -220 -18 -214" fill="none" stroke="{OUT}" stroke-width="5" stroke-linecap="round"/>'
          f'<path data-p="brR" d="M 18 -214 Q 31 -220 44 -214" fill="none" stroke="{OUT}" stroke-width="5" stroke-linecap="round"/>'
        + '<g data-p="mouth" transform="translate(0,-148)">' + "".join(f'<g data-m="{k}" style="display:none">{v}</g>' for k, v in mouths.items()) + '</g>'
        + (f'<g data-p="mask">{mask_svg()}</g>' if "mask" in extras else "")
        + (glasses() if "glasses" in extras else "")
        + hair_front(spec["hair"], hair_c) + hat_svg(spec.get("hat"), spec.get("hatColor", "#2f4a6b")))
    head = pivot("head", 0, -118, head_inner)
    head_w = f'<g data-dau="" transform="translate(0,{n(-118 * bk)}) scale({n(hk)}) translate(0,118)">{head}</g>'
    arm_front = holds in ("clipboard", "books")
    body = (f'<g transform="scale({n(bk)})">{leg("L")}{leg("R")}'
            + (f'<g>{torso_svg(spec, skin, extras)}</g>{armB}' if arm_front else f'{armB}<g>{torso_svg(spec, skin, extras)}</g>')
            + f'{armF}</g>')
    # than (co chuyen dong tho): cung nhom de nghieng nguoi khi cui chao
    if KHOI >= 2:   # bong mem lech phai (anh sang tu tren-trai) + bong tiep dat dam; player.js ha va tat ca hai lop
        shadow = (f'<ellipse cx="0" cy="2" rx="{n(74 * bk)}" ry="13" fill="#000" opacity=".12" data-op=".12" data-dx="{n(10 * bk)}"/>'
                  f'<ellipse cx="0" cy="3" rx="{n(44 * bk)}" ry="7" fill="#000" opacity=".26" data-op=".26"/>')
    else:
        shadow = f'<ellipse cx="0" cy="2" rx="{n(62 * bk)}" ry="12" fill="#000" opacity=".16"/>'
    defs = "<defs>" + "".join(_GR[k] for k in sorted(_USED)) + "</defs>" if _USED else ""
    svg = (f'<g data-nhan-vat="{spec["id"]}">{defs}{shadow}'
           f'<g data-p="lean" transform="translate(0,{n(-52 * bk)})"><g class="r"><g transform="translate(0,{n(52 * bk)})">'
           f'<g transform="scale({n(bk)})">{prop_behind(holds, spec.get("propColor"))}</g>{body}{head_w}</g></g></g></g>')
    stoop = spec.get("stoop", 0) * 0.6
    restB = -50 if arm_front else (72 if holds == "suitcase" else 7)
    meta = {"id": spec["id"], "k": bk, "stoop": stoop, "restF": -7, "restB": restB, "mask": "mask" in extras,
            "stride": 62, "speed": 95 * (0.62 if spec["build"] == "elder" else 0.9 if spec["build"] == "child" else 1) *
                                    (spec.get("gait", {}).get("stride", 24) / 24 if spec.get("gait") else 1),
            "holdsLow": holds in ("briefcase", "basket", "cane", "ganh", "suitcase"), "headY": -190 * bk}
    return {"svg": svg, "meta": meta}


# ------------------------------------------------------------------ boi canh
def _grad(i, a, b, vertical=True):
    x2, y2 = ("0", "1") if vertical else ("1", "0")
    return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'


def bg_phong(W, H, ov=110):
    hz = int(H * 0.69)
    x0, x1, y0, y1 = -ov, W + ov, -ov, H + ov
    s = ['<defs>' + _grad("pw", "#cfe6df", "#e8f2ec") + _grad("pf", "#e7d3b3", "#cfb48c") + _grad("psk", "#9fd3f0", "#e6f4fb") + '</defs>',
         f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{hz-y0}" fill="url(#pw)"/>',
         f'<rect x="{x0}" y="{hz-210}" width="{x1-x0}" height="210" fill="#b9d8cf"/><rect x="{x0}" y="{hz-216}" width="{x1-x0}" height="10" fill="#fff" opacity=".7"/>',
         f'<rect x="{x0}" y="{hz}" width="{x1-x0}" height="{y1-hz}" fill="url(#pf)"/>']
    for i in range(-6, int(W / 130) + 8):
        x = i * 130
        s.append(f'<path d="M {x} {hz} L {x - 260 + (i - 4) * 60} {y1}" stroke="#b79a72" stroke-width="3" opacity=".45"/>')
    s.append(f'<rect x="{x0}" y="{hz}" width="{x1-x0}" height="14" fill="#a98a62" opacity=".55"/>')
    wx, wy, ww, wh = int(W * 0.065), int(H * 0.17), 420, 420
    s.append(sh("rect", f'x="{wx-14}" y="{wy-14}" width="{ww+28}" height="{wh+28}" rx="14"', "#f7fbfa", sw=5))
    s.append(f'<clipPath id="pwin"><rect x="{wx}" y="{wy}" width="{ww}" height="{wh}" rx="6"/></clipPath>'
             f'<g clip-path="url(#pwin)"><rect x="{wx}" y="{wy}" width="{ww}" height="{wh}" fill="url(#psk)"/>'
             f'<ellipse cx="{wx+90}" cy="{wy+90}" rx="64" ry="22" fill="#fff" opacity=".9"/><ellipse cx="{wx+150}" cy="{wy+78}" rx="50" ry="20" fill="#fff" opacity=".9"/>'
             f'<rect x="{wx}" y="{wy+250}" width="{ww}" height="{wh-250}" fill="#6fb5d6"/>'
             f'<path d="M {wx+210} {wy+250} L {wx+236} {wy+292} H {wx+400} L {wx+380} {wy+250} Z" fill="#e8574d" stroke="{OUT}" stroke-width="4" stroke-linejoin="round"/>'
             f'<rect x="{wx+246}" y="{wy+218}" width="96" height="32" fill="#f4f4f4" stroke="{OUT}" stroke-width="4"/>'
             f'<path d="M {wx+40} {wy+250} V {wy+130} H {wx+150} M {wx+70} {wy+130} V {wy+250} M {wx+150} {wy+130} V {wy+170}" stroke="#4d6b80" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
             f'<path d="M {wx+ww//2} {wy} V {wy+wh} M {wx} {wy+wh//2} H {wx+ww}" stroke="#f7fbfa" stroke-width="12"/>')
    cx, cy, r = int(W * 0.74), int(H * 0.235), 78
    s.append(sh("circle", f'cx="{cx}" cy="{cy}" r="{r}"', "#fffdf6", sw=6))
    for i in range(12):
        a = i * math.pi / 6
        s.append(f'<path d="M {n(cx+math.sin(a)*(r-16))} {n(cy-math.cos(a)*(r-16))} L {n(cx+math.sin(a)*(r-7))} {n(cy-math.cos(a)*(r-7))}" stroke="{OUT}" stroke-width="4" stroke-linecap="round"/>')
    s.append(f'<g data-bg="clk-h" data-cx="{cx}" data-cy="{cy}"><path d="M {cx} {cy} L {cx} {cy-34}" stroke="{OUT}" stroke-width="7" stroke-linecap="round"/></g>'
             f'<g data-bg="clk-m" data-cx="{cx}" data-cy="{cy}"><path d="M {cx} {cy} L {cx} {cy-52}" stroke="{OUT}" stroke-width="5" stroke-linecap="round"/></g>'
             f'<circle cx="{cx}" cy="{cy}" r="6" fill="#e8574d" stroke="{OUT}" stroke-width="3"/>')
    sx = W // 2
    s.append(sh("rect", f'x="{sx-270}" y="{int(H*0.045)}" width="540" height="92" rx="16"', "#2f6f9f", sw=5)
             + f'<text x="{sx}" y="{int(H*0.045)+64}" text-anchor="middle" font-family="Be Vietnam Pro, sans-serif" font-weight="800" font-size="46" fill="#fff" letter-spacing="2">KHU KIỂM DỊCH Y TẾ</text>')
    px, py = int(W * 0.905), hz + 22
    leaf = lambda dx, dy: (f'<path d="M {px} {py-80} Q {px+dx} {py-80+dy} {px+dx*1.6} {py-80+dy*1.5} Q {px+dx*0.3} {py-80+dy*0.2} {px} {py-80} Z" fill="#5aa469" stroke="{OUT}" stroke-width="4" stroke-linejoin="round"/>')
    s.append(leaf(-70, -120) + leaf(60, -150) + leaf(-20, -170) + leaf(90, -80) + leaf(-90, -50) + sh("path", f'd="M {px-52} {py-80} H {px+52} L {px+40} {py} H {px-40} Z"', "#c9744a", sw=5))
    return "".join(s)


def bg_pho(W, H, ov=110):
    hz = int(H * 0.72)
    x0, x1, y0, y1 = -ov, W + ov, -ov, H + ov
    s = ['<defs>' + _grad("ks", "#a6d8f2", "#f3ead0") + '</defs>',
         f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{hz-y0}" fill="url(#ks)"/>']
    cols = ["#f0b98d", "#9fcfc3", "#f2d98a", "#d9a1b5", "#9db8e0", "#e8a08a"]
    bw = 300
    for i, xx in enumerate(range(x0, x1, bw)):
        c = cols[i % len(cols)]
        top = int(H * 0.16) + (i * 97 % 160)
        s.append(sh("rect", f'x="{xx}" y="{top}" width="{bw-12}" height="{hz-top}" rx="8"', c, sw=5))
        for r_ in range(2):
            for c_ in range(2):
                wx = xx + 30 + c_ * 130; wy = top + 36 + r_ * 130
                if wy + 90 < hz - 260:
                    s.append(sh("rect", f'x="{wx}" y="{wy}" width="90" height="100" rx="6"', "#e6f4fb", sw=4) + f'<path d="M {wx+45} {wy} V {wy+100}" stroke="{OUT}" stroke-width="3"/>')
        aw = hz - 250
        s.append(sh("path", f'd="M {xx-6} {aw} H {xx+bw+6} L {xx+bw-12} {aw+56} H {xx+12} Z"', ["#d6322e", "#2f6f9f", "#e0b24a"][i % 3], sw=5))
        s.append(sh("rect", f'x="{xx+30}" y="{aw+56}" width="{bw-72}" height="{hz-aw-56}" rx="4"', "#fdf3dc", sw=4))
    s.append(f'<rect x="{x0}" y="{hz}" width="{x1-x0}" height="26" fill="#cfcabd"/><rect x="{x0}" y="{hz+26}" width="{x1-x0}" height="{y1-hz-26}" fill="#8e969f"/>')
    for i in range(-2, int(W / 200) + 3):
        s.append(f'<rect x="{i*200}" y="{hz+170}" width="110" height="12" rx="6" fill="#f4f1e6" opacity=".85"/>')
    return "".join(s)


BACKGROUNDS = {"phong-kiem-dich": bg_phong, "pho": bg_pho}

# ------------------------------------------------------------------ dan nhan vat khoa (khop assets/lineart/src/cast/roster.ts) va mau da toc (LOOKS trong chibi/src/rig.ts)
ROSTER = [
    dict(id="bac-si-minh", build="adult", top="coat", topColor="#fdfdfc", sleeve="long", bottom="trousers", bottomColor="#4a4f57", hair="side", extras=["stethoscope", "glasses"], prop="none"),
    dict(id="dieu-duong-lan", build="adult", height=0.95, top="scrubs", topColor="#7fb3c6", sleeve="short", bottom="plain", bottomColor="#7fb3c6", hair="bun", hat="nurse", hatColor="#fdfdfc", extras=["mask"], prop="none", shoeColor="#fdfdfc"),
    dict(id="can-bo-thu", build="adult", height=0.95, top="shirt", topColor="#c3d6e8", sleeve="long", bottom="trousers", bottomColor="#2c3b52", hair="ponytail", hat="officer", hatColor="#2c3b52", extras=["lanyard"], prop="clipboard"),
    dict(id="co-giao-hoa", build="adult", height=0.95, top="aodai", topColor="#7fa3c7", sleeve="long", bottom="plain", bottomColor="#fdfdfc", hair="long", prop="books"),
    dict(id="chi-nam", build="adult", height=0.94, top="baba", topColor="#a9573f", sleeve="long", bottom="wide", bottomColor="#2b2b2b", hair="bun", hat="nonla", hatColor="#e9d7a3", prop="ganh", gait={"stride": 20}),
    dict(id="ba-sau", build="elder", height=0.9, stoop=6, top="baba", topColor="#6e5a86", sleeve="long", bottom="wide", bottomColor="#2b2b2b", hair="bun", hairColor="#b8b2a6", prop="basket"),
    dict(id="anh-tuan", build="adult", top="shirt", topColor="#5c7896", sleeve="long", bottom="trousers", bottomColor="#39414d", hair="short", hat="hardhat", hatColor="#e5b53a", extras=["vest"], prop="none"),
    dict(id="anh-khoa", build="adult", top="jacket", topColor="#5f7a66", sleeve="long", bottom="trousers", bottomColor="#3d4f6b", hair="short", hat="cap", hatColor="#2b2b2b", extras=["mask"], prop="suitcase", propColor="#2f5d6b"),
    dict(id="anh-duc", build="adult", top="shirt", topColor="#ece6d6", sleeve="long", bottom="trousers", bottomColor="#2f3540", hair="side", extras=["tie"], prop="briefcase"),
    dict(id="ong-bay", build="elder", height=0.97, stoop=9, top="shirt", topColor="#d8cfb5", sleeve="long", bottom="trousers", bottomColor="#6b6455", hair="short", hairColor="#c9c4ba", extras=["glasses"], prop="cane"),
    dict(id="be-an", build="child", top="shirt", topColor="#fdfdfc", sleeve="short", bottom="shorts", bottomColor="#2f4466", hair="short", extras=["redscarf"], prop="backpack", propColor="#3f6ea8"),
    dict(id="be-mai", build="child", top="dress", topColor="#d9826e", sleeve="short", bottom="plain", bottomColor="#fdfdfc", hair="pigtails", prop="none", shoeColor="#a33a2e"),
]
LOOKS = {
    "bac-si-minh": dict(skin="#f3d3bb", hair="#2b211e"), "dieu-duong-lan": dict(skin="#f7dcc9", hair="#2e211d"),
    "can-bo-thu": dict(skin="#f7dcc9", hair="#3a2420"), "co-giao-hoa": dict(skin="#f8dfcd", hair="#241a18"),
    "anh-duc": dict(skin="#f1d0b6", hair="#2b211e"), "anh-tuan": dict(skin="#e2b896", hair="#2b211e"),
    "chi-nam": dict(skin="#e8be9c", hair="#2b211e"), "anh-khoa": dict(skin="#efcfb4", hair="#2e2420"),
    "ong-bay": dict(skin="#e9c4a6", hair="#c9c4ba", blush=0.45), "ba-sau": dict(skin="#efcdb2", hair="#b8b2a6", blush=0.5),
    "be-an": dict(skin="#f6d6bf", hair="#2b211e"), "be-mai": dict(skin="#f8dccb", hair="#3a2621"),
}


def all_art():
    chars = {s["id"]: character(s, LOOKS[s["id"]]) for s in ROSTER}
    bgs = {k: {"portrait": f(1080, 1920), "landscape": f(1920, 1080)} for k, f in BACKGROUNDS.items()}
    return chars, bgs


# ------------------------------------------------------------------ bien the (dong lenh)
# chibipy_ve.py: ve them nhan vat bien the (cung nhan vat khoa, doi tuoi va trang phuc) cho video chibipy.
# 
# Dung:  python3 chibipy_ve.py DU_AN            (doc DU_AN/casting.json va DU_AN/bien-the.json, ghi build/<kho>/bien-the.js)
#        python3 chibipy_ve.py --danh-sach      (in trang phuc, bien the, muc tuoi trong thu vien)
# 
# DU_AN/bien-the.json:
# {
#   "trang_phuc": { "<ma>": { top, topColor, sleeve, bottom, bottomColor, shoeColor, hat, hatColor, extras, prop, propColor } },
#   "bien_the":   [ { "ma": "ong-tuan-gia", "goc": "anh-tuan", "tuoi": "gia", "trang_phuc": "ao-thun-do-quan-ngan-den" } ]
# }
# Doi do giua video: vai co "scenes" va "bien_the_theo_canh": {"s01": {ma, tuoi, trang_phuc}, "s03": {...}} (canh khac chi ghi ma).
# Vai trong casting.json co truong "bien_the": {"ma", "tuoi", "trang_phuc"} (character la nhan vat goc) cung duoc ve:
# casting.json la nguon chot, bien-the.json chi can khi khai trang phuc rieng cua du an hoac bien the ngoai casting.
# Ma trang_phuc tim trong bien-the.json truoc, roi trong assets/chibipy/thu-vien.json. Bien the da co ten trong thu vien
# (muc "bien_the") dung lai chi can liet ke {"ma": "..."}. Trong canh dung C.add("<ma>", ...) nhu nhan vat thuong.
# Giu bien-the.json trong du an (du-an-nguon.zip) de video sau tai su dung; muon dung ben vung thi dua vao thu-vien.json qua PR.
SKILL = Path(__file__).resolve().parent.parent
LIB = SKILL / "assets" / "chibipy" / "thu-vien.json"
TOP = {"shirt", "jacket", "coat", "scrubs", "aodai", "baba", "dress", "tee"}
BOTTOM = {"trousers", "shorts", "wide", "plain"}
KHOA = {"ten", "top", "topColor", "sleeve", "bottom", "bottomColor", "shoeColor", "hat", "hatColor", "extras", "prop", "propColor"}


def kiem_trang_phuc(ma, t):
    sai = set(t) - KHOA
    if sai:
        raise SystemExit(f"[LOI] trang phuc '{ma}': truong la {sorted(sai)}")
    if "top" in t and t["top"] not in TOP:
        raise SystemExit(f"[LOI] trang phuc '{ma}': top '{t['top']}' khong co ({sorted(TOP)})")
    if "bottom" in t and t["bottom"] not in BOTTOM:
        raise SystemExit(f"[LOI] trang phuc '{ma}': bottom '{t['bottom']}' khong co ({sorted(BOTTOM)})")


def ve_bien_the(b, lib, tp_du_an, goc_ids):
    ma = b["ma"]
    if "goc" not in b and ma in lib["bien_the"]:
        b = {**lib["bien_the"][ma], **b}
    goc = b.get("goc")
    if goc not in goc_ids:
        raise SystemExit(f"[LOI] bien the '{ma}': nhan vat goc '{goc}' khong co trong dan ({', '.join(goc_ids)})")
    if ma in goc_ids:
        raise SystemExit(f"[LOI] bien the '{ma}': ma trung voi nhan vat khoa, dat ma khac")
    tpm = b.get("trang_phuc")
    tp = None
    if tpm:
        tp = tp_du_an.get(tpm) or lib["trang_phuc"].get(tpm)
        if tp is None:
            raise SystemExit(f"[LOI] bien the '{ma}': trang phuc '{tpm}' khong co (bien-the.json hoac thu-vien.json)")
        kiem_trang_phuc(tpm, tp)
    tuoi = b.get("tuoi")
    if not tp and not tuoi:
        raise SystemExit(f"[LOI] bien the '{ma}': can it nhat tuoi hoac trang_phuc")
    spec = next(s for s in ROSTER if s["id"] == goc)
    try:
        s2, lk2 = ap_bien_the(spec, LOOKS[goc], tp, tuoi, ma)
    except ValueError as e:
        raise SystemExit(f"[LOI] bien the '{ma}': {e}")
    return character(s2, lk2)


def bien_the_theo_canh(m):
    """casting.json bien_the_theo_canh {canh: {ma, tuoi?, trang_phuc?} | ma} -> ({canh: ma}, {ma: khai bao})."""
    defs, per = {}, {}
    for sc, v in m.items():
        if isinstance(v, dict):
            if not v.get("ma"):
                raise ValueError(f"bien_the_theo_canh.{sc}: thieu `ma`")
            if v["ma"] in defs and defs[v["ma"]] != v:
                raise ValueError(f"bien the `{v['ma']}` khai hai lan khac nhau")
            defs[v["ma"]] = v
    for sc, v in m.items():
        ma = v["ma"] if isinstance(v, dict) else v
        if ma not in defs:
            raise ValueError(f"bien_the_theo_canh.{sc}: `{ma}` chua duoc khai (ghi day du {{ma, tuoi, trang_phuc}} o mot canh)")
        per[sc] = ma
    return per, defs


def bien_the_main(argv):
    lib = json.loads(LIB.read_text(encoding="utf-8"))
    lib.setdefault("trang_phuc", {}); lib.setdefault("bien_the", {})
    if "--danh-sach" in argv:
        print("Trang phuc:", ", ".join(f"{k} ({v.get('ten', '')})" for k, v in lib["trang_phuc"].items()) or "(chua co)")
        print("Bien the:", ", ".join(lib["bien_the"]) or "(chua co)")
        print("Muc tuoi:", ", ".join(TUOI))
        return
    args = [a for a in argv if not a.startswith("-")]
    if not args:
        raise SystemExit("Dung: python3 chibipy_ve.py DU_AN | --danh-sach (xem mo ta o muc bien the trong file)")
    du_an = Path(args[0]).expanduser()
    cfg_p, cast_p = du_an / "bien-the.json", du_an / "casting.json"
    cfg = json.loads(cfg_p.read_text(encoding="utf-8")) if cfg_p.exists() else {}
    ds = list(cfg.get("bien_the", []))
    tc_vai = {}   # ma nhan vat hoac bien the -> tinh cach mac dinh cua vai (casting.json), C.add khong can ghi tinhCach
    if cast_p.exists():
        data = json.loads(cast_p.read_text(encoding="utf-8"))
        roles = data if isinstance(data, list) else data.get("roles") or data.get("vai") or []
        for r in roles:
            bt = r.get("bien_the")
            if bt and r.get("character"):
                ds.append({"goc": r["character"], **bt})
            if r.get("bien_the_theo_canh") and r.get("character"):
                try:
                    _, defs = bien_the_theo_canh(r["bien_the_theo_canh"])
                except ValueError as e:
                    raise SystemExit(f"[LOI] {r.get('role') or r['character']}: {e}")
                for ma, d in defs.items():
                    ds.append({"goc": r["character"], **d})
                    if r.get("tinh_cach"):
                        tc_vai[ma] = r["tinh_cach"]
            if r.get("tinh_cach") and r.get("character"):
                tc_vai[(bt or {}).get("ma") or r["character"]] = r["tinh_cach"]
    if not ds and not tc_vai:
        raise SystemExit(f"[LOI] khong co bien the hay tinh cach: them vai co `bien_the` hoac `tinh_cach` vao {cast_p.name} (hoac khai bien the trong {cfg_p.name})")
    goc_ids = [s["id"] for s in ROSTER]
    out = {}
    for b in ds:
        if b["ma"] not in out:
            out[b["ma"]] = ve_bien_the(b, lib, cfg.get("trang_phuc", {}), goc_ids)
    js = "window.CHIBIPY_BIEN_THE = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    js += "window.CHIBIPY_TINH_CACH = " + json.dumps(tc_vai, ensure_ascii=False, separators=(",", ":")) + ";\n"
    dich = [p for p in sorted((du_an / "build").glob("*")) if (p / "chibipy.js").exists()]
    if not dich:
        raise SystemExit("[LOI] chua co build/<kho>/chibipy.js: chay new_project.sh ... chibipy truoc")
    for p in dich:
        (p / "bien-the.js").write_text(js, encoding="utf-8")
        print(f"[OK] {p.name}: {len(out)} bien the ({', '.join(out) or '-'}), {len(tc_vai)} tinh cach mac dinh")




if __name__ == "__main__":
    bien_the_main(sys.argv[1:])
