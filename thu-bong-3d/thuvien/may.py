"""May quay mot mach: khong cat, giua hai doan la mot cu lao co nhoe, trong doan thi troi cham.
  MAY = duong_may(doc=[D(...), ...], ngang=[D(...), ...])      hai kho khai rieng, thieu mot kho thi dung lai
  D(luc, co, pos, tgt, pos2, tgt2, fov, vi='ly do ke chuyen', lao=.36, vong=(0, 0, 0), net=(x, y, z), ap=.01)
    luc: "cum tu" trong loi doc, giay, hoac ("cum tu", lech giay): giua cu lao vao doan nay. Doan dau dat 0
    co: 'can' | 'trung' | 'toan' | 'dai'; pos, tgt -> pos2, tgt2: dau va cuoi doan troi (bo trong thi troi tu nhien 3% ve phia tgt)
    vong: uon duong lao (m) de may khong di xuyen vat; vi: BAT BUOC, vi sao may toi day
  MAY.dat(F, g): goi mot lan moi khung, sau khi dung canh. MAY.lao(g): 0..1 dang lao manh co nao
  rung=[(giay, manh)]: rung khi va cham."""
import math
import numpy as np
from kit import DUR, moc, rung as _rung
from lib import NGANG, nz

CO = ('can', 'trung', 'toan', 'dai')
def luc_(x):
    if isinstance(x, str): return moc(x)
    return moc(x[0]) + x[1] if isinstance(x, tuple) else float(x)
class D:
    def __init__(s, luc, co, pos, tgt, pos2=None, tgt2=None, fov=34, vi='', lao=.36, vong=(0, 0, 0), net=None, ap=.008, fov2=None):
        if co not in CO: raise SystemExit(f"[LOI] may quay: co canh '{co}' (co: {', '.join(CO)})")
        if not vi.strip(): raise SystemExit(f"[LOI] may quay: doan luc {luc!r} thieu vi= (ly do ke chuyen)")
        s.t, s.co, s.vi, s.lao, s.vong, s.net, s.ap = luc_(luc), co, vi, lao, np.array(vong, float), net, ap; p, q = np.array(pos, float), np.array(tgt, float)
        s.p, s.q = p, q; s.p2 = np.array(pos2, float) if pos2 is not None else p + (q - p) * .03; s.q2 = np.array(tgt2, float) if tgt2 is not None else q; s.f, s.f2 = fov, fov2 or fov
def _em(x): x = min(1, max(0, x)); return x * x * x * (x * (6 * x - 15) + 10)
class May:
    def __init__(s, kho, ds, rung=()):
        s.kho, s.ds, s.cham = kho, sorted(ds, key=lambda d: d.t), list(rung); s.ds[0].t = 0.
        for a, b in zip(s.ds, s.ds[1:]):
            if b.t - a.t < (a.lao + b.lao) / 2 + .2: raise SystemExit(f"[LOI] may quay {kho}: hai cu lao o {a.t:.2f} va {b.t:.2f} giay sat nhau qua")
    def _doan(s, i, g):
        """tu the may cua doan i luc g; ngoai doan thi troi tiep cung toc do nen luc lao khong bi khung"""
        d = s.ds[i]; e = s.ds[i + 1].t if i + 1 < len(s.ds) else DUR; k = (g - d.t) / max(e - d.t, .1); k = min(1.25, max(-.25, k)); f = lambda a, b: a + (b - a) * k
        return f(d.p, d.p2), f(d.q, d.q2), f(d.f, d.f2), d
    def tu_the(s, g):
        i = max(j for j, d in enumerate(s.ds) if d.t <= max(g, 0)); a = s._doan(i, g)
        for j in (i, i + 1):  # dang trong cu lao vao doan j
            if 0 < j < len(s.ds) and abs(g - s.ds[j].t) < s.ds[j].lao / 2:
                d = s.ds[j]; x, y = s._doan(j - 1, g), s._doan(j, g); k = _em((g - d.t) / d.lao + .5); f = lambda u, v: u + (v - u) * k
                return f(x[0], y[0]) + d.vong * math.sin(math.pi * k), f(x[1], y[1]), f(x[2], y[2]), y[3] if k > .5 else x[3]
        return a
    def lao(s, g): return max([0.] + [1 - abs(g - d.t) / (d.lao / 2) for d in s.ds[1:] if abs(g - d.t) < d.lao / 2])
    def mo(s, g): return s.tu_the(g)[3].ap > .005   # doan nay xoa phong (nen mo)
    def dat(s, F, g, net=None):
        p, q, f, d = s.tu_the(g); roll = 0.
        for i, (t0, manh) in enumerate(s.cham):
            dx, dy, r = _rung(g, t0, manh, seed=i); h = nz(q - p); n = nz(np.cross(h, [0, 1., 0])); q = q + (n * dx + np.cross(n, h) * dy) * np.linalg.norm(q - p); roll += r
        n = net if net is not None else d.net; F.camera(p, q, fov=f, ap=d.ap * (1 - s.lao(g)), focus=n, roll=roll)
def duong_may(doc, ngang, rung=()):
    if not doc or not ngang: raise SystemExit('[LOI] may quay: phai khai rieng ca doc (9:16) va ngang (16:9)')
    for a in doc:
        for b in ngang:
            if a.t == b.t and np.allclose(a.p, b.p) and np.allclose(a.q, b.q) and a.f == b.f: raise SystemExit(f'[LOI] may quay: doan luc {a.t:.2f} hai kho giong het nhau, phai bo cuc rieng')
    hai = {'doc': May('doc', doc, rung), 'ngang': May('ngang', ngang, rung)}; m = hai['ngang' if NGANG else 'doc']; m.hai = hai; return m
