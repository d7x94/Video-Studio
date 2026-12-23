#!/usr/bin/env python3
"""Tu soi loi ma khong can nhin bang AI.
  soi.py DU_AN          bien bi cat mep hoac nam duoi phu de, canh qua dai (khong dung hinh, vai giay)
  soi.py DU_AN video    them: goi y 6 giay co vung nhap nhay mot khung lon nhat trong renders/final_portrait.mp4
Chi bao cho can nhin lai. Goi y chop khung khong phan biet duoc chop that voi chan vat di nhanh, to lich lat:
phai trich khung o cac giay do ra nhin. Biet dang bay vao hay ra khung co the bi bao oan.
"""
import math, os, sys
from pathlib import Path
SK = Path(__file__).resolve().parent.parent
P = Path(sys.argv[1]).resolve(); os.environ['DU_AN'] = str(P)
sys.path[:0] = [str(SK / 'engine'), str(P / 'thuvien'), str(SK / 'thuvien'), str(P)]
import numpy as np
from lib import Frame, nz
import kit, canh  # noqa: F401 (nap canh de dang ky SHOTS)
Y = float((kit.N.get('phu_de') or {}).get('y', .752))  # tam dong phu de, nhu engine/sub.py

def chieu(cam, pts):
    p, t, fov, roll = cam[:3], cam[3:6], cam[6], cam[7]
    f = nz(t - p); r = nz(np.cross(f, [0, 1., 0])); u = np.cross(r, f)
    if roll: r, u = r * math.cos(roll) + u * math.sin(roll), u * math.cos(roll) - r * math.sin(roll)
    ty = math.tan(math.radians(fov) / 2); d = pts - p; z = d @ f
    return np.stack([(d @ r) / z / (ty * 9 / 16) * .5 + .5, .5 - (d @ u) / z / ty * .5], 1), z

def soi():
    S = kit.SHOTS; loi = []
    for i, (n, st, fn) in enumerate(S):
        en = S[i + 1][1] if i + 1 < len(S) else kit.DUR
        if en - st > 3.4: loi.append(f'{n}: canh dai {en - st:.1f} giay (nen duoi 3,2)')
        seen = {}
        for k in (.55, .75, .95):
            g = st + (en - st) * k; F = Frame(); fn(g - st, g, F)
            coPD = any(c['s'] - .04 <= g < c['e'] + .4 for c in kit.N['cum'])
            for chu, c in F.bien:
                xy, z = chieu(F.cam.astype(float), c)
                if (z <= 0).any(): continue
                x0, y0 = xy.min(0); x1, y1 = xy.max(0)
                if x1 < 0 or x0 > 1 or y1 < 0 or y0 > 1: continue
                w = []
                if x0 < .02 or x1 > .98 or y0 < .02 or y1 > .98: w.append('cat mep hoac sat mep')
                if coPD and y1 > Y - .032 and y0 < Y + .048 and x1 > .2 and x0 < .8: w.append('nam duoi phu de')
                if w: seen.setdefault((chu, ', '.join(w)), []).append(g)
        gop = {}
        for (chu, w), gs in seen.items():
            if len(gs) >= 2: gop.setdefault(w, []).append((chu if len(chu) <= 18 else chu[:17] + '…', gs))
        if gop:  # mot dong moi canh cho gon
            loi.append(f'{n}: ' + '; '.join(f'{w}: ' + ', '.join(f'"{c}"' for c, _ in l) + f' (giay {min(g for _, gs in l for g in gs):.1f}-{max(g for _, gs in l for g in gs):.1f})' for w, l in gop.items()))
    return loi

def chop(f):
    import cv2
    c = cv2.VideoCapture(str(f)); q = []; loi = []; i = 0
    while True:
        ok, a = c.read()
        if not ok: break
        q = (q + [cv2.resize(a, (270, 480), interpolation=cv2.INTER_AREA)])[-3:]
        if len(q) == 3:
            x, y, z = q
            m = ((cv2.absdiff(y, x).max(2) > 40) & (cv2.absdiff(y, z).max(2) > 40) & (cv2.absdiff(x, z).max(2) < 12)).astype(np.uint8)
            s = int(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).sum())
            if s > 500: loi.append((s, (i - 1) / 30))
        i += 1
    return sorted(t for _, t in sorted(loi, reverse=True)[:6])

L = soi()
print('\n'.join('[XEM] ' + x for x in L) if L else '[DAT] khong thay bien cat mep, canh qua dai')
if 'video' in sys.argv[2:]:
    g = chop(P / 'renders/final_portrait.mp4')
    if g: print('[GOI Y] soi tung khung quanh cac giay', ', '.join(f'{x:.2f}' for x in g), '(vat di nhanh cung bi liet ke, khong tinh la loi)')
sys.exit(1 if L else 0)
