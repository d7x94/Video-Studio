#!/usr/bin/env python3
# Sinh chibi25d/hq/tay.js (thu vien ban tay) tu SVG Noto Emoji trong chibi25d/assets/tay-noto/. Chay: python3 tools/build_tay.py
import json, re, xml.etree.ElementTree as ET
from pathlib import Path

GOC = Path(__file__).resolve().parents[1] / "chibi25d"
# ten: (ma emoji, co tay x, y, huong cang tay (do) trong khung SVG 128x128, be rong co tay)
DANG = {
    "xoe": ("270b", 63, 105, 90, 62), "mu": ("1f91a", 63, 105, 90, 62), "nam": ("270a", 63, 106, 90, 68),
    "chi": ("261d", 64, 107, 90, 60), "hai": ("270c", 62, 108, 90, 56), "cai": ("1f44d", 25, 87, 180, 54),
    "kep": ("1f90f", 99, 99, 43, 46), "ngua": ("1faf4", 21, 85, 180, 34), "vay": ("1f44b", 87, 103, 56, 56),
    "up": ("1faf3", 23, 56, 194, 44),
}
VAI = {"#E0BB95": "da", "#D19661": "bong", "#8D542E": "net", "#B0BEC5": None}  # None: net chuyen dong, bo
NS = "{http://www.w3.org/2000/svg}"
XL = "{http://www.w3.org/1999/xlink}href"


def duong(e):
    if e.tag == NS + "polygon":
        n = re.findall(r"-?[\d.]+", e.get("points"))
        return "M" + " L".join(f"{a},{b}" for a, b in zip(n[::2], n[1::2])) + "Z"
    return " ".join(e.get("d").split())


def doc(tep):
    root = ET.parse(tep).getroot()
    ids = {e.get("id"): e for e in root.iter() if e.get("id")}
    cat = {}  # id clipPath -> d
    for c in root.iter(NS + "clipPath"):
        u = c.find(NS + "use")
        cat[c.get("id")] = duong(ids[u.get(XL)[1:]])
    ra = []

    def di(e, clip):
        tag = e.tag
        if tag in (NS + "defs", NS + "clipPath"):
            return
        m = re.search(r"clip-path:\s*url\(#([^)]+)\)", e.get("style", ""))
        clip = cat[m.group(1)] if m else clip
        if tag in (NS + "path", NS + "polygon"):
            mau = re.search(r"fill:\s*(#[0-9A-Fa-f]{6})", e.get("style", ""))
            vai = VAI[mau.group(1).upper()]  # mau la: KeyError, khong doan
            if vai:
                ra.append([vai, duong(e), clip])
        elif tag not in (NS + "svg", NS + "g"):
            raise SystemExit(f"{tep.name}: phan tu chua ho tro {tag}")
        for con in e:
            di(con, clip)

    di(root, None)
    return ra


data = {k: {"co": [x, y, a, w], "p": doc(GOC / "assets/tay-noto" / f"{ma}.svg")} for k, (ma, x, y, a, w) in DANG.items()}
js = """// tay.js - thu vien ban tay (ban TAM, chua chot). SINH TU DONG boi tools/build_tay.py, khong sua tay.
// Hinh: Noto Emoji (Google), Apache 2.0, xem assets/tay-noto/LICENSE; da doi mau theo da nhan vat va gan them cang tay.
const TAY = %s;
const _tayP = new Map(), _tp = d => { let p = _tayP.get(d); if (!p) { p = new Path2D(d); _tayP.set(d, p); } return p; };

// ve mot ban tay, neo o co tay. o: { x, y, s (px moi don vi SVG), goc (radian, huong co tay -> ngon; bo trong = huong goc cua hinh),
//   lat (lat ngang), da, net, vat: (g) => ve do vat SAU ban tay (toa do SVG 128x128), tren: (g) => ve do vat TREN ban tay,
//   canh: { mau, dai, goc (huong cang tay, radian tren man hinh), tayAo: true co bo tay ao } }
function veTay(g, ten, o) {
  const H = TAY[ten]; if (!H) throw new Error('veTay: khong co dang ' + ten + ' (co: ' + Object.keys(TAY).join(', ') + ')');
  const [cx, cy, a, w] = H.co, m = o.lat ? -1 : 1, da = o.da || '#ffd9bd', net = o.net || toi(da, .55);
  const mau = { da, bong: mix(da, '#c0604a', .25), net };
  const huongArm = a * Math.PI / 180, huongLat = o.lat ? Math.PI - huongArm : huongArm, xoay = o.goc === undefined ? 0 : o.goc - (huongLat + Math.PI);
  g.save(); g.translate(o.x, o.y); g.rotate(xoay); g.scale(o.s * m, o.s); g.translate(-cx, -cy);
  if (o.vat) o.vat(g);
  for (const [vai, d, clip] of H.p) { g.save(); if (clip) g.clip(_tp(clip)); g.fillStyle = mau[vai]; g.fill(_tp(d)); g.restore(); }
  if (o.tren) o.tren(g);
  g.restore();
  const c = o.canh; if (!c) return;
  const h = w * o.s / 2, L = c.dai || 300, mc = c.mau || da;
  g.save(); g.translate(o.x, o.y); g.rotate(c.goc === undefined ? xoay + huongLat : c.goc); g.lineJoin = 'round'; g.strokeStyle = c.tayAo ? toi(mc, .55) : net; g.lineWidth = 2.6 * o.s;
  g.beginPath(); g.moveTo(-2, -h * .9); g.quadraticCurveTo(L * .4, -h * 1.1, L, -h * 1.2); g.lineTo(L, h * 1.2); g.quadraticCurveTo(L * .4, h * 1.1, -2, h * .9); g.fillStyle = mc; g.fill(); g.stroke();
  if (c.tayAo) { g.beginPath(); g.roundRect(-3 * o.s, -h - 3 * o.s, 13 * o.s, h * 2 + 6 * o.s, 5 * o.s); g.fillStyle = toi(mc, .14); g.fill(); g.stroke(); }
  g.restore();
}
""" % json.dumps(data, separators=(",", ":"))
(GOC / "hq/tay.js").write_text(js, encoding="utf-8")
print("tay.js", len(js), "byte,", len(data), "dang")
