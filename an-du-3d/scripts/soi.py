#!/usr/bin/env python3
"""Tu soi loi ma khong can nhin bang AI.
  soi.py DU_AN          bien bi cat mep hoac nam duoi phu de, canh qua dai (khong dung hinh, vai giay)
  soi.py DU_AN video    them: goi y 6 giay co vung nhap nhay mot khung lon nhat trong ban cuoi
  them chu ngang vao cuoi lenh de soi ban 16:9
Chi bao cho can nhin lai. Goi y chop khung khong phan biet duoc chop that voi chan vat di nhanh, to lich lat:
phai trich khung o cac giay do ra nhin. Biet dang bay vao hay ra khung co the bi bao oan.
"""
import json, math, os, sys
from pathlib import Path
SK = Path(__file__).resolve().parent.parent
P = Path(sys.argv[1]).resolve(); os.environ['DU_AN'] = str(P)
if sys.argv[-1] in ('ngang', 'doc'): os.environ['AN_DU_KHO'] = sys.argv.pop()
elif (P / 'scenes.json').exists(): os.environ.setdefault('AN_DU_KHO', json.loads((P / 'scenes.json').read_text(encoding='utf-8')).get('kho', 'doc'))
sys.path[:0] = [str(SK / 'engine'), str(P / 'thuvien'), str(SK / 'thuvien'), str(P)]
import numpy as np
from lib import Frame, nz, NGANG, RONG_CAO
import kit, canh  # noqa: F401 (nap canh de dang ky SHOTS)
Y = float((kit.N.get('phu_de_ngang' if NGANG else 'phu_de') or {}).get('y', .875 if NGANG else .752))  # tam dong phu de, nhu engine/sub.py

def chieu(cam, pts):
    p, t, fov, roll = cam[:3], cam[3:6], cam[6], cam[7]
    f = nz(t - p); r = nz(np.cross(f, [0, 1., 0])); u = np.cross(r, f)
    if roll: r, u = r * math.cos(roll) + u * math.sin(roll), u * math.cos(roll) - r * math.sin(roll)
    ty = math.tan(math.radians(fov) / 2); d = pts - p; z = d @ f
    return np.stack([(d @ r) / z / (ty * RONG_CAO) * .5 + .5, .5 - (d @ u) / z / ty * .5], 1), z

def soi():
    S = kit.SHOTS; loi = []; may = []
    for i, (n, st, fn) in enumerate(S):
        en = S[i + 1][1] if i + 1 < len(S) else kit.DUR
        if en - st > 3.4: loi.append(f'{n}: canh dai {en - st:.1f} giay (nen duoi 3,2)')
        seen = {}; de = {}
        for k in (.55, .75, .95):
            g = st + (en - st) * k; F = Frame(); fn(g - st, g, F)
            coPD = any(c['s'] - .04 <= g < c['e'] + .4 for c in kit.N['cum'])
            if k == .55: may.append((n, F.cam[:7].astype(float)))
            for ten, c in F.chinh:  # tam nhan vat roi vao dai phu de (chi che chan thi khong tinh)
                xy, z = chieu(F.cam.astype(float), c[None])
                x, y = xy[0]
                if coPD and z[0] > 0 and .2 < x < .8 and Y - .045 < y < Y + .06: de.setdefault(ten, []).append(g)
            for chu, c in F.bien:
                xy, z = chieu(F.cam.astype(float), c)
                if (z <= 0).any(): continue
                x0, y0 = xy.min(0); x1, y1 = xy.max(0)
                if x1 < 0 or x0 > 1 or y1 < 0 or y0 > 1: continue
                w = []
                if x0 < .02 or x1 > .98 or y0 < .02 or y1 > .98: w.append('cat mep hoac sat mep')
                if coPD and y1 > Y - .032 and y0 < Y + .048 and x1 > .2 and x0 < .8: w.append('nam duoi phu de')
                if w: seen.setdefault((chu, ', '.join(w)), []).append(g)
        for ten, gs in de.items():
            if len(gs) >= 2: loi.append(f'{n}: phu de de len {ten} (giay {min(gs):.1f}-{max(gs):.1f})')
        gop = {}
        for (chu, w), gs in seen.items():
            if len(gs) >= 2: gop.setdefault(w, []).append((chu if len(chu) <= 18 else chu[:17] + '…', gs))
        if gop:  # mot dong moi canh cho gon
            loi.append(f'{n}: ' + '; '.join(f'{w}: ' + ', '.join(f'"{c}"' for c, _ in l) + f' (giay {min(g for _, gs in l for g in gs):.1f}-{max(g for _, gs in l for g in gs):.1f})' for w, l in gop.items()))
    for nang, x in lap_goc(may):
        if nang: loi.append(x)
        else: print('[GOI Y] ' + x)  # goi y, khong tinh la loi: canh mau cung co the trung
    return loi

def lap_goc(may):
    """tra [(nang, loi nhac)]; nang: tu mot phan ba so canh tro len (video tu 9 canh). may: [(ten canh, [vi tri 3, dich 3, fov])]. Gop cac canh cung co canh va goc cui, khong xet phuong vi (boi canh tron quay quanh van ra hinh nhu nhau)"""
    def ta(c):
        d = c[3:6] - c[:3]; L = np.linalg.norm(d)
        return L * math.tan(math.radians(c[6]) / 2), math.asin(max(-1, min(1, -d[1] / L)))
    nhom = []
    for n, c in may:
        co, cui = ta(c)
        for g in nhom:
            co0, cui0 = g[0]
            if abs(cui - cui0) < .12 and abs(math.log(co / co0)) < .22: g[1].append(n); break
        else: nhom.append(((co, cui), [n]))
    nguong = max(4, len(may) // 5)
    return [(len(may) >= 9 and len(g[1]) * 3 >= len(may), f'cung co canh va goc cui {len(g[1])}/{len(may)} canh (nen doi bot): {", ".join(g[1])}') for g in nhom if len(g[1]) >= nguong]

def chop(f):
    import cv2
    c = cv2.VideoCapture(str(f)); q = []; loi = []; i = 0
    while True:
        ok, a = c.read()
        if not ok: break
        q = (q + [cv2.resize(a, (480, 270) if NGANG else (270, 480), interpolation=cv2.INTER_AREA)])[-3:]
        if len(q) == 3:
            x, y, z = q
            m = ((cv2.absdiff(y, x).max(2) > 40) & (cv2.absdiff(y, z).max(2) > 40) & (cv2.absdiff(x, z).max(2) < 12)).astype(np.uint8)
            s = int(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).sum())
            if s > 500: loi.append((s, (i - 1) / 30))
        i += 1
    return sorted(t for _, t in sorted(loi, reverse=True)[:6])

L = soi()
print('\n'.join('[XEM] ' + x for x in L) if L else '[DAT] khong thay bien cat mep, phu de de nhan vat, canh qua dai')
if 'video' in sys.argv[2:]:
    g = chop(P / ('renders/final_landscape.mp4' if NGANG else 'renders/final_portrait.mp4'))
    if g: print('[GOI Y] soi tung khung quanh cac giay', ', '.join(f'{x:.2f}' for x in g), '(vat di nhanh cung bi liet ke, khong tinh la loi)')
sys.exit(1 if L else 0)
