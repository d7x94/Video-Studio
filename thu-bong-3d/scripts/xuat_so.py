#!/usr/bin/env python3
"""Doc canh.py cua du an, ghi build/so-<kho>.json: canh, doan may, su kien, vi tri nhan vat tren khung. thu_bong.py goi, khong can goi tay (AN_DU_KHO=doc|ngang)."""
import json, math, os, sys
from pathlib import Path
P, AD = Path(sys.argv[1]).resolve(), Path(sys.argv[2]); os.environ['DU_AN'] = str(P); os.environ.setdefault('AN_DU_TIA', '0')
sys.path[:0] = [str(AD / 'engine'), str(P / 'thuvien'), str(AD / 'thuvien'), str(P)]
import numpy as np
from lib import Frame, NGANG, nz
import kit, canh, hieu_ung, bong
if not hasattr(canh, 'MAY'): sys.exit('[LOI] canh.py chua co MAY = duong_may(doc=[...], ngang=[...])')
def chieu(cam, p):
    a, b = cam[:3].astype(float), cam[3:6].astype(float); f = nz(b - a); r = nz(np.cross(f, [0, 1., 0])); u = np.cross(r, f); ty = math.tan(math.radians(float(cam[6])) / 2); d = np.asarray(p) - a; z = float(d @ f)
    return float((d @ r) / z / (ty * (16 / 9 if NGANG else 9 / 16)) * .5 + .5), float(.5 - (d @ u) / z / ty * .5), z, ty
S = kit.SHOTS; K = []
for i, (n, s, fn) in enumerate(S):
    st = s if i else 0.; en = S[i + 1][1] if i + 1 < len(S) else kit.DUR; nv = []
    for q in (.2, .5, .85):
        g = st + (en - st) * q; F = Frame(); fn(g - st, g, F)
        for ten, p in F.chinh:
            x, y, z, ty = chieu(F.cam, p); nv.append([round(g, 2), ten, round(x, 3), round(y, 3), round(.46 / z / ty * .5, 3) if z > 0 else 0])   # cuoi: chieu cao dau (dau cao .46) theo chieu cao khung
    K.append(dict(id=n, st=round(st, 3), en=round(en, 3), nv=nv))
M = canh.MAY
json.dump(dict(dai=kit.DUR, canh=K, may=[dict(t=round(d.t, 3), co=d.co, vi=d.vi, lao=d.lao, fov=d.f) for d in M.ds], su_kien=hieu_ung.SU_KIEN, dau=bong.CAO_DAU, tieng=kit.N['tieng'], cat=kit.N['cat'], tu=kit.N['tu']),
          open(P / f"build/so-{M.kho}.json", 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
