#!/usr/bin/env python3
"""Tach net tu tranh cho canh ve tay: but di theo dung duong net thay vi vet co (tuy chon).

Dung (chay SAU ve_tay_anh.py; chay lai ve_tay_anh.py thi phai chay lai script nay):
  python3 ve_theo_net.py PROJECT [--paper "#efe5d2"] [--only s03]

Canh nao trong scenes.json co truong "net" thi duoc tach net:
  "net": "tranh"   tranh ve co duong vien toi ro; giu ban phac chi cua ve_tay_anh.py
  "net": "anh"     anh chup: tach vat khoi nen (GrabCut), chi lay net tren vat; ban phac duoc
                   ghi de bang chinh cac net do tren mau giay
  "net_khung": [x0, y0, x1, y1]       khung bao vat, ty le 0..1 tren tranh/<id>.jpg (chi "anh")
  "net_khung_doc": [x0, y0, x1, y1]   khung bao tren tranh/<id>-doc.jpg neu co
Ket qua:
  build/<kho>/net.js              window.NET = {"s01": [[[x, y], ...], ...]}
  net-xem/<id>-<kho>.png          anh xem truoc cac net, PHAI mo xem truoc khi dung
Canh khong tach duoc net thi khong co trong NET: vetay.js tu dung vet co nhu cu.
"""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np

SIZES = {"landscape": (1920, 1080), "portrait": (1080, 1920)}
EXTS = (".jpg", ".jpeg", ".png", ".webp")
MAX_NET = 600      # nhieu hon thi bo net ngan nhat (mat na qua nang)
NET_NHIEU = 350    # canh bao: thuong la nen co van (go, vai) bi tach thanh net


def find(folder: Path, stem: str):
    for e in EXTS:
        for p in (folder / (stem + e), folder / (stem + e.upper())):
            if p.exists():
                return p
    return None


def thin(mask):
    """Lam manh ve duong tam (Zhang-Suen), chi dung numpy."""
    a = np.pad((mask > 0).astype(np.uint8), 1)
    while True:
        changed = False
        for step in (0, 1):
            p2, p3, p4 = a[:-2, 1:-1], a[:-2, 2:], a[1:-1, 2:]
            p5, p6, p7 = a[2:, 2:], a[2:, 1:-1], a[2:, :-2]
            p8, p9 = a[1:-1, :-2], a[:-2, :-2]
            ring = (p2, p3, p4, p5, p6, p7, p8, p9, p2)
            n = sum(ring[:8])
            t = sum(((ring[i] == 0) & (ring[i + 1] == 1)).astype(np.uint8) for i in range(8))
            if step == 0:
                c = (p2 & p4 & p6) | (p4 & p6 & p8)
            else:
                c = (p2 & p4 & p8) | (p2 & p6 & p8)
            kill = (a[1:-1, 1:-1] == 1) & (n >= 2) & (n <= 6) & (t == 1) & (c == 0)
            if kill.any():
                a[1:-1, 1:-1][kill] = 0
                changed = True
        if not changed:
            return a[1:-1, 1:-1]


def trace(skel, min_len):
    """Noi cac diem cua duong tam thanh net; o cho giao nhau di theo huong thang nhat."""
    pix = set(zip(*[v.tolist() for v in np.nonzero(skel)]))
    around = ((-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1))

    def nb(p):
        return [(p[0] + a, p[1] + b) for a, b in around if (p[0] + a, p[1] + b) in pix]

    left, strokes = set(pix), []
    for start in sorted(pix, key=lambda p: (len(nb(p)) != 1, p)):
        if start not in left:
            continue
        path = [start]
        left.discard(start)
        while True:
            nxt = [q for q in nb(path[-1]) if q in left]
            if not nxt:
                break
            if len(path) > 5:
                dy, dx = path[-1][0] - path[-6][0], path[-1][1] - path[-6][1]
                y, x = path[-1]
                nxt.sort(key=lambda q: -(dy * (q[0] - y) + dx * (q[1] - x)) / np.hypot(q[0] - y, q[1] - x))
            path.append(nxt[0])
            left.discard(nxt[0])
        if len(path) >= min_len:
            pts = np.array([[x, y] for y, x in path], np.int32)
            strokes.append(cv2.approxPolyDP(pts, 1.5, False)[:, 0].tolist())
    return strokes


def length(s):
    return float(np.sum(np.linalg.norm(np.diff(np.array(s, float), axis=0), axis=1))) if len(s) > 1 else 0.0


def nearest_order(strokes, pen):
    """Xep net: luon ve tiep net co dau gan ngoi but nhat (co the ve nguoc chieu)."""
    if not strokes:
        return [], pen
    heads = np.array([s[0] for s in strokes], float)
    tails = np.array([s[-1] for s in strokes], float)
    free = np.ones(len(strokes), bool)
    out = []
    for _ in strokes:
        dh = np.where(free, np.hypot(*(heads - pen).T), np.inf)
        dt = np.where(free, np.hypot(*(tails - pen).T), np.inf)
        i, j = int(dh.argmin()), int(dt.argmin())
        s = strokes[i] if dh[i] <= dt[j] else strokes[j][::-1]
        free[i if dh[i] <= dt[j] else j] = False
        out.append(s)
        pen = np.array(s[-1], float)
    return out, pen


def net_tranh(img):
    """Tranh ve: net manh toi (black-hat) va vien cac mang toi dac."""
    g = cv2.GaussianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), (0, 0), 1.0)
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    m = (cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, k) > 35).astype(np.uint8)
    _, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    keep = st[:, cv2.CC_STAT_AREA] >= 40
    keep[0] = False
    m = cv2.morphologyEx(keep[lab].astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    strokes = trace(thin(m), 12)
    dark = cv2.morphologyEx((g < 95).astype(np.uint8), cv2.MORPH_OPEN,
                            cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    for c in cv2.findContours(dark, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)[0]:
        if len(c) >= 12:
            a = cv2.approxPolyDP(c, 1.5, True)[:, 0].tolist()
            strokes.append(a + a[:1])
    # Gom theo vat (vung lien thong da no), vat nhieu net ve truoc
    _, lab = cv2.connectedComponents(cv2.dilate(m | dark, np.ones((9, 9), np.uint8)))
    groups = {}
    for s in strokes:
        groups.setdefault(int(lab[s[0][1], s[0][0]]), []).append(s)
    out, pen = [], np.zeros(2)
    for gr in sorted(groups.values(), key=lambda gr: -sum(map(length, gr))):
        done, pen = nearest_order(gr, pen)
        out += done
    return out


def net_anh(img, box):
    """Anh chup: tach vat trong khung bao, ve vien ngoai truoc roi den net ben trong."""
    H, W = img.shape[:2]
    x0, y0 = max(int(box[0]), 1), max(int(box[1]), 1)
    x1, y1 = min(int(box[2]), W - 1), min(int(box[3]), H - 1)
    if x1 - x0 < 20 or y1 - y0 < 20:
        return []
    mask = np.zeros((H, W), np.uint8)
    cv2.setRNGSeed(1)
    cv2.grabCut(img, mask, (x0, y0, x1 - x0, y1 - y0), np.zeros((1, 65)), np.zeros((1, 65)), 6,
                cv2.GC_INIT_WITH_RECT)
    obj = np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(obj)
    if n < 2:
        return []
    obj = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
    obj = cv2.morphologyEx(obj, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    g = cv2.createCLAHE(3.0, (8, 8)).apply(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY))
    e = cv2.Canny(cv2.bilateralFilter(g, 9, 45, 7), 40, 110, L2gradient=True)
    e[cv2.erode(obj, np.ones((7, 7), np.uint8)) == 0] = 0
    e = cv2.morphologyEx(e, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    c = max(cv2.findContours(obj, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=len)
    outline = cv2.approxPolyDP(c, 2, True)[:, 0].tolist()
    outline.append(outline[0])
    inner, _ = nearest_order(trace(thin(e), 22), np.array(outline[-1], float))
    return [outline] + inner


def to_frame(box, src_w, src_h, W, H, focus):
    """Doi khung bao tu ty le tren tranh goc sang toa do khung (cung phep cat voi ve_tay_anh.cover)."""
    s = max(W / src_w, H / src_h)
    w, h = round(src_w * s), round(src_h * s)
    x = round(min(max(focus * w - W / 2, 0), w - W))
    y = round((h - H) / 2)
    return [box[0] * w - x, box[1] * h - y, box[2] * w - x, box[3] * h - y]


def draw_lines(strokes, W, H, paper_bgr, ink_bgr, width):
    out = np.full((H, W, 3), paper_bgr, np.uint8)
    for s in strokes:
        cv2.polylines(out, [np.array(s, np.int32)], False, ink_bgr, width, cv2.LINE_AA)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--paper", default="#efe5d2")
    ap.add_argument("--only")
    a = ap.parse_args()
    proj = Path(a.project).expanduser()
    paper = tuple(int(a.paper.lstrip("#")[i:i + 2], 16) for i in (4, 2, 0))
    ink = (0x20, 0x26, 0x3b)
    scenes = json.loads((proj / "scenes.json").read_text(encoding="utf-8"))["scenes"]
    formats = [f for f in SIZES if (proj / "build" / f / "index.html").exists()]
    if not formats:
        raise SystemExit("Chua co build/portrait hay build/landscape: chay new_project.sh ... vetay truoc")
    chosen = [s for s in scenes if s.get("net") and (not a.only or s["id"] == a.only)]
    if not chosen:
        print("Khong canh nao co truong \"net\" trong scenes.json: khong lam gi.")
        return
    bad = [s["id"] for s in chosen if s["net"] not in ("tranh", "anh")]
    if bad:
        raise SystemExit("Truong net chi nhan \"tranh\" hoac \"anh\": " + ", ".join(bad))
    xem = proj / "net-xem"
    xem.mkdir(exist_ok=True)
    for f in formats:
        W, H = SIZES[f]
        build = proj / "build" / f
        js = build / "net.js"
        nets = {}
        if js.exists():
            nets = json.loads(js.read_text(encoding="utf-8").split("=", 1)[1].strip().rstrip(";"))
        for sc in chosen:
            sid = sc["id"]
            nets.pop(sid, None)
            img = cv2.imread(str(build / "img" / f"{sid}.jpg"))
            if img is None:
                print(f"[THIEU] {sid} ({f}): chua co img/{sid}.jpg, chay ve_tay_anh.py truoc")
                continue
            if sc["net"] == "tranh":
                strokes = net_tranh(img)
            else:
                doc = find(proj / "tranh", sid + "-doc") if f == "portrait" else None
                src = cv2.imread(str(doc or find(proj / "tranh", sid)))
                box = sc.get("net_khung_doc" if doc else "net_khung")
                if not box:
                    box = [0.08, 0.05, 0.92, 0.95]
                    print(f"[CANH BAO] {sid} ({f}): thieu {'net_khung_doc' if doc else 'net_khung'}, "
                          "dung khung gan ca anh, de lan nen")
                focus = 0.5 if doc else float(sc.get("focus", 0.5))
                strokes = net_anh(img, to_frame(box, src.shape[1], src.shape[0], W, H, focus))
            if not strokes:
                print(f"[CANH BAO] {sid} ({f}): khong tach duoc net, canh nay dung vet co")
                continue
            if len(strokes) > MAX_NET:
                keep = set(sorted(range(len(strokes)), key=lambda i: -length(strokes[i]))[:MAX_NET])
                strokes = [s for i, s in enumerate(strokes) if i in keep]
            nets[sid] = strokes
            if sc["net"] == "anh":
                cv2.imwrite(str(build / "img" / f"{sid}-sketch.jpg"), draw_lines(strokes, W, H, paper, ink, 3),
                            [cv2.IMWRITE_JPEG_QUALITY, 92])
            cv2.imwrite(str(xem / f"{sid}-{f}.png"), draw_lines(strokes, W, H, (255, 255, 255), (0, 0, 0), 2))
            print(f"[OK] {sid} ({f}): {len(strokes)} net -> {xem.name}/{sid}-{f}.png")
            if len(strokes) > NET_NHIEU:
                print(f"[CANH BAO] {sid} ({f}): nhieu net, xem anh xem truoc; nen co van thi dung \"net\": \"anh\"")
        js.write_text("window.NET = " + json.dumps(nets, separators=(",", ":")) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
