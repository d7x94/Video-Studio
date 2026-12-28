"""Song nuoc mien Tay: ghe hang co mui, xuong ba la, cay beo treo hang, ghe xa, bo song nha san, troi tu dem toi rang dong. Dung: from song_nuoc import * sau from kit import *.
  troi(F, g, k)                   k 0 dem, 1 rang tim, 2 mat troi vua len, 3 nang som; so le thi pha. troi(F, g, k, tram=0..1): keo ca khung toi va nhat mau (khoang lang)
  song(F, g, bo=True, lui=0)      mat nuoc phan chieu, bo xa nha san, dua, bui cay
  ghe(F, m, mui=True, den=1)      ghe go mui vom, mat ghe son mui do; san ghe o y = SAN; tra dict diem dat hang
  xuong(F, m)                     xuong ba la nho, san o y = .10
  cay_beo(F, m, cao=3.6, n=5, doan=(.52, .95))   sao tre dung, tra [diem treo] tu duoi len
  treo(F, vat, p, goc, dai, co)   treo vat (khom, bi, dua, bap, chuoi) vao diem p bang day, lac goc radian; tra tam vat
  the_go(F, p, goc, khoa, dong, rong=.5)   the go treo day, chu doc duoc; doi khoa moi noi dung
  ghe_xa(F, g, ds, tat)           ds = vi_tri_xa(n): dan ghe xa co den; tat(i) 0..1: den tat, ghe chim dan
  may_ghe(g, i)                   (len xuong, nghieng) theo song, nhan vao vi tri ghe"""
import math
import numpy as np
from lib import *  # noqa: F401,F403
from props import FROND, NUT, HWALL, HDARK, HROOF, BUSH, TRUNKS, TOPS, board, rope_to

PI = math.pi; SAN = .24
mat('sn_go', 16, '#7a4a28', '#3f2413', rough=.6, spec=.25, scale=6, bump=.3)
mat('sn_san', 1, '#a77c4e', '#6b4827', rough=.65, spec=.2, scale=6, bump=.3)
mat('sn_do', 0, '#a3271c', '#7c1c14', rough=.55, spec=.3, scale=8, bump=.2)
mat('sn_xanh', 0, '#2f6f63', '#1f4d45', rough=.6, spec=.25, scale=8, bump=.2)
mat('sn_trang', 0, '#f2ead6', rough=.5, spec=.3, bump=0)
mat('sn_den', 0, '#141012', rough=.4, spec=.4, bump=0)
mat('sn_mui', 15, '#b9975a', '#77592c', rough=.8, spec=.1, scale=26, bump=.6)
mat('sn_tre', 14, '#c9ab62', '#8d7438', rough=.5, spec=.3, scale=7, bump=0)
mat('sn_khom', 0, '#c98a26', '#7f5a1c', rough=.7, spec=.2, scale=40, bump=.5)
mat('sn_la', 9, '#6f8f4a', '#3f5f2c', rough=.55, spec=.2, scale=3, wrap=.3)
mat('sn_bi', 0, '#c8691f', '#8f4a16', rough=.6, spec=.25, scale=10, bump=.35)
mat('sn_cuong', 0, '#7a7a3c', '#55552a', rough=.8, spec=.1, bump=.3)
mat('sn_bap', 0, '#a9c47c', '#7da055', rough=.6, spec=.2, scale=8, bump=.4)
mat('sn_chuoi', 0, '#d8b638', '#a48a2a', rough=.5, spec=.3, scale=8, bump=.15)
mat('sn_bong', 12, '#ffe2a0', emis=5.)
mat('sn_cuaso', 12, '#ffc56a', emis=1.4)
mat('sn_nuoc', 11, '#3c4f4a', '#26352f', rough=.05, spec=0, scale=1, bump=0)

# ---------- troi ----------
_TROI = [dict(sun=(-.35, .55, -.45), sunc=(.16, .22, .42), sky=(.055, .080, .17), gnd=(.03, .035, .05), fillc=(.07, .11, .24), exposure=1.55, fog=.018, fogc=(.030, .048, .105), skyt=(.006, .012, .045), skyh=(.050, .075, .165), sat=1.0, vig=.42, bloom=.36),
         dict(sun=(-.60, .24, -.62), sunc=(.95, .50, .46), sky=(.16, .17, .33), gnd=(.08, .06, .08), fillc=(.18, .20, .40), exposure=1.28, fog=.020, fogc=(.24, .17, .27), skyt=(.035, .055, .18), skyh=(.52, .27, .32), sat=1.05, vig=.36, bloom=.30),
         dict(sun=(-.62, .26, -.50), sunc=(3.2, 1.75, .85), sky=(.32, .31, .44), gnd=(.18, .13, .10), fillc=(.34, .30, .42), exposure=1.02, fog=.011, fogc=(.72, .47, .33), skyt=(.13, .22, .47), skyh=(.95, .60, .36), sat=1.06, vig=.30, bloom=.24),
         dict(sun=(-.55, .50, .35), sunc=(3.0, 2.35, 1.6), sky=(.42, .50, .66), gnd=(.24, .21, .14), fillc=(.40, .48, .66), exposure=.92, fog=.007, fogc=(.66, .66, .66), skyt=(.12, .30, .62), skyh=(.75, .74, .72), sat=1.04, vig=.28, bloom=.16)]
def troi(F, g, k, tram=0.):
    k = clip(k, 0, 2.999); i = int(k); u = sm(0, 1, k - i); a, b = _TROI[i], _TROI[i + 1]
    e = {q: tuple(np.array(a[q]) * (1 - u) + np.array(b[q]) * u) if isinstance(a[q], tuple) else a[q] * (1 - u) + b[q] * u for q in a}
    for q in ('sunc', 'sky', 'skyt', 'skyh', 'fogc', 'fillc'): x = np.array(e[q]); e[q] = tuple((x * (1 - .35 * tram) + x.mean() * np.array([.85, 1., 1.25]) * .35 * tram) * (1 - .45 * tram))
    e['sat'] *= 1 - .45 * tram; e['vig'] += .18 * tram
    F.env = dict(e, ngoai=1, refl=1, water_y=0., ript=g * .8, clouds=.22, warm=.0, soft=.10, contrast=.12, lift=.016)

# ---------- song, bo ----------
_NUOC = heightfield(-60, 60, -60, 26, 2, 2)
def _nen(x, z): return -.35 + .75 * np.clip((-z - 21.) / 3., 0, 1) + .18 * np.sin(x * .7) * np.clip((-z - 22) / 3, 0, 1)
_BO = heightfield(-60, 60, -34, -20, 120, 14, _nen)
_COC = merge([tube([(x, -1.4, z), (x, 0, z)], .05, 6) for x in (-1.1, -.4, .4, 1.1) for z in (-.5, .5)])
_CUA = merge([rbox(.40, .32, .04, .01).xf(T(x, .55, .635)) for x in (.2, .8)])
def dua(F, x, y, z, k, t, s=1.):
    b = M(T(x, y, z), Sc(s)); F.add(TRUNKS[k], 'trunk', b, cast=False); d = M(b, T(*TOPS[k], 0))
    for i in range(9): F.add(FROND[i % 3], 'leafdeep' if i % 3 else 'leaf', M(d, Ry(i * 2 * PI / 9 + k), Rx(-.25 + (i % 3) * .38 + math.sin(t * 1.4 + i + x) * .04)), two=True, cast=False, seed=(i * .09) % 1)
    for i in range(4): F.add(NUT, 'coconut', M(d, Ry(i * 1.6), T(.17, -.2, 0)), cast=False)
def song(F, g, bo=True, den=1.):
    F.add(_NUOC, 'sn_nuoc', cast=False, noreflect=True)
    if not bo: return
    F.add(_BO, 'soilgrass', cast=False); r = rng(31)
    for i in range(46):
        x = -29 + i * 1.3 + r.normal(0, .3); F.add(BUSH[i % 2], 'leafdeep' if i % 3 else 'leaf', M(T(x, -.05, -21.3 + r.normal(0, .5)), Ry(r.random() * 6.28), Sc(.8 + .8 * r.random())), two=True, cast=False, seed=r.random())
    for i, x in enumerate((-19.5, -13.6, -8.4, -3.1, 2.6, 7.4, 12.8, 18.9)):
        m = M(T(x + r.normal(0, .4), 1.05, -20.6 - r.random()), Ry(r.normal(0, .12)), Sc(1.25)); F.add(_COC, 'sn_go', m, cast=False); F.add(HWALL, 'woodteal' if i % 3 == 0 else 'housewall' if i % 3 == 1 else 'wooddark', m, cast=False)
        F.add(HDARK, 'wooddark', m, cast=False); F.add(HROOF, 'tin' if i % 2 else 'rooftile', m, cast=False)
        if den > 0 and i % 4 != 2:
            F.add(_CUA, 'sn_cuaso', M(m, Sc(1. if den > .3 else 0.)), cast=False); p = (m @ [.5, .55, .8, 1])[:3]; F.soft(p, 1.1, '#ffb050', .20 * den, add=True, noise=0)
    for i, (x, z, k, s) in enumerate(((-16.5, -22.4, 0, 1.25), (-10.8, -23.2, 2, 1.2), (-5.6, -22.2, 1, 1.2), (.2, -23.0, 0, 1.35), (5.2, -22.3, 2, 1.1), (10.4, -23.4, 1, 1.4), (15.6, -22.4, 0, 1.2))): dua(F, x, .3, z, k, g, s)

# ---------- ghe ----------
def _vo(L, B, cao, mui_len, day=.0, dai=(-1, 1), nx=56):
    """vo ghe: s doc than -1 (lai) .. 1 (mui), v tu man trai qua day sang man phai"""
    def f(U, V):
        s = dai[0] + (dai[1] - dai[0]) * U; a = (V - .5) * PI; w = B * np.maximum(1 - np.abs(s) ** 3.0, 0) ** .62; top = cao + mui_len * np.abs(s) ** 2.6; bot = -.22 + (top + .22 - .10) * np.abs(s) ** 5
        x = s * L + .22 * s ** 5 * np.cos(a) ** 0; q = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .72; h = np.abs(np.cos(a)) ** .72
        return np.stack([x, top - (top - bot + day) * h, q * w], -1)
    return surf(f, nx, 25, wrap=False)
def _vien(L, B, cao, mui_len, sg, r=.032):
    s = np.linspace(-.995, .995, 60); w = B * np.maximum(1 - np.abs(s) ** 3.0, 0) ** .62; return tube(np.stack([s * L + .22 * s ** 5, cao + mui_len * np.abs(s) ** 2.6, sg * w], 1), r, 8)
def _san(L, B, y, a, b):
    s = np.linspace(a, b, 40)
    def f(U, V): t_ = a + (b - a) * U; w = B * .93 * np.maximum(1 - np.abs(t_) ** 3.0, 0) ** .62; return np.stack([t_ * L, np.full_like(U, y), (.5 - V) * 2 * w], -1)
    m = surf(f, len(s), 5, wrap=False); return m if m.N[:, 1].mean() > 0 else Mesh(m.P, m.T[:, ::-1], -m.N, m.UV)
_GL, _GB, _GC, _GM = 2.35, .66, .42, .46
_VO, _VOM = _vo(_GL, _GB, _GC, _GM), _vo(_GL, _GB * 1.012, _GC + .002, _GM * 1.004, .004, (.60, 1.))
_VIENG = merge([_vien(_GL, _GB, _GC, _GM, s) for s in (-1, 1)]); _SANG = _san(_GL, _GB, SAN, -.88, .84)
_KHOANG = merge([rbox(.05, .10, 1.24, .012, .2).xf(T(x, SAN + .02, 0)) for x in (-.35, .95)])
def _mui(a, b, w, h, day=.0):
    def f(U, V): t_ = (V - .5) * PI * 1.04; return np.stack([a + (b - a) * U, _GC + h * np.maximum(np.cos(t_), 0) ** .8 + day, np.sin(t_) * w], -1)
    return surf(lambda U, V: f(U, V), 24, 33, wrap=False)
_MUI = _mui(-1.75, -.35, .64, .82); _NEPMUI = merge([tube([(x, _GC + .83 * max(0, math.cos(q)) ** .8, math.sin(q) * .655) for q in np.linspace(-PI / 2, PI / 2, 25)], .018, 6) for x in (-1.75, -1.28, -.82, -.35)])
def _mat_ghe(r1, r2, lech, dx=0.):
    """mat ghe son tren van mui, bam dung mat cong cua vo; hai ben"""
    ms = []
    for sg in (-1, 1):
        def f(U, V):
            a = U * 2 * PI; s = .735 + (V * r1 * np.cos(a) + dx) / _GL; w = _GB * 1.012 * np.maximum(1 - np.abs(s) ** 3., 0) ** .62; top = _GC + .002 + _GM * 1.004 * np.abs(s) ** 2.6; bot = -.22 + (top + .12) * np.abs(s) ** 5
            y = top - .17 + V * r2 * np.sin(a); h = np.clip((top - y) / (top - bot + .004), 0, 1) ** (1 / .72); return np.stack([s * _GL + .22 * s ** 5, y, sg * (w * np.sqrt(np.maximum(1 - h * h, 0)) ** .72 + lech)], -1)
        ms.append(surf(f, 40, 6, wrap=False))
    return merge(ms)
_MATG = [(_mat_ghe(.170, .100, .006), 'sn_trang'), (_mat_ghe(.072, .072, .011, .02), 'sn_den')]
def may_ghe(g, i=0): return .022 * math.sin(g * 1.5 + i * 1.9), .018 * math.sin(g * 1.1 + i * 2.3)
_BONG = ellipsoid(.045, .055, .045, 14, 10)
def den_day(F, p, sang=1., tam=1.6, mau=(1., .62, .26)):
    """bong den tron: vat sang, quang, den diem"""
    F.add(_BONG, 'sn_bong' if sang > .15 else 'sn_trang', T(*p), cast=False); F.soft(p, .26, '#ffb45a', .42 * sang, add=True, noise=0)
    if len(F.pts) < 20: F.pts.append((*p, *(np.array(mau) * 2.6 * sang), tam))
def ghe(F, m, mui=True, den=1., mau='do'):
    F.add(_VO, 'sn_go', m, two=True); F.add(_VOM, 'sn_' + mau, m, two=True); F.add(_VIENG, 'sn_go', m); F.add(_SANG, 'sn_san', m); F.add(_KHOANG, 'sn_go', m)
    for x, k in _MATG: F.add(x, k, m, cast=False, two=True)
    if mui:
        F.add(_MUI, 'sn_mui', m, two=True); F.add(_NEPMUI, 'sn_tre', m)
        if den > 0: den_day(F, (m @ [-.42, _GC + .60, 0, 1])[:3], den)
    return dict(mui=(m @ [1.5, SAN + .1, 0, 1])[:3])
_XL, _XB = 1.25, .40
_XVO, _XVIEN, _XSAN = _vo(_XL, _XB, .20, .26, -.06, nx=40), merge([_vien(_XL, _XB, .20, .26, s, .020) for s in (-1, 1)]), _san(_XL, _XB, .06, -.8, .8)
_CHEO = merge([tube([(0, 0, 0), (0, .75, 0), (0, 1.5, 0)], .018, 8), rbox(.13, .42, .022, .01, .1).xf(T(0, -.12, 0))])
def xuong(F, m): F.add(_XVO, 'sn_go', m, two=True); F.add(_XVIEN, 'sn_san', m); F.add(_XSAN, 'sn_san', m)
def cheo(F, a, b):
    """mai cheo tu ban nuoc a len tay cam b"""
    F.add(_CHEO, 'sn_san', align_y(a, b, 1.) @ Sc(1, 1 / 1.5, 1))

# ---------- cay beo, hang ----------
def _sao(cao):
    x = tube([(0, 0, 0), (.02, cao * .5, 0), (.10, cao, 0)], [.040, .032, .020], 12, n=40); x.UV = x.UV * np.array([1, cao / 1.6], np.float32); return x
_SAO = {}
def cay_beo(F, m, cao=3.6, n=5, doan=(.52, .95)):
    K = (cao, n, doan); ys = np.linspace(cao * doan[0], cao * doan[1], n)
    if K not in _SAO: _SAO[K] = (_sao(cao), merge([tube([(.10 * (y / cao) ** 2 - .30, y + .02, 0), (.10 * (y / cao) ** 2 + .34, y, 0)], .013, 7) for y in ys]))
    s, ngang = _SAO[K]; F.add(s, 'sn_tre', m); F.add(ngang, 'sn_tre', m)
    return [(m @ [.10 * (y / cao) ** 2 + sg * .28, y, 0, 1])[:3] for y in ys for sg in (-1, 1)]
def _khom():
    q = ellipsoid(.115, .165, .115, 34, 26); P = q.P; a = np.arctan2(P[:, 0], P[:, 2]); k = 1 + .085 * np.abs(np.sin(a * 5 + P[:, 1] * 38) * np.sin(a * 5 - P[:, 1] * 38)); qua = Mesh(P * np.c_[k, np.ones(len(P)), k], q.T); r = rng(3); la = []
    for i in range(26):
        L = .10 + .15 * (i / 26); a = i * 2.4; e = .35 + 1.05 * i / 26; pts = [(0, .150, 0), (math.cos(a) * math.cos(e) * L * .6, .150 + math.sin(e) * L * .7, math.sin(a) * math.cos(e) * L * .6), (math.cos(a) * math.cos(e) * L * 1.25, .150 + math.sin(e) * L * 1.05 + r.normal(0, .006), math.sin(a) * math.cos(e) * L * 1.25)]
        la.append(tube(pts, [.015, .012, .002], 5, n=7))
    return [(qua, 'sn_khom'), (merge(la), 'sn_la')], .32
def _bi():
    def f(U, V): a = U * 2 * PI; b = (V - .5) * PI; k = 1 - .13 * np.abs(np.cos(a * 4.5)) ** .6 * np.cos(b); return np.stack([.170 * k * np.cos(b) * np.sin(a), .115 * np.sin(b) * (1 - .22 * np.cos(b) ** 0 * np.abs(np.sin(b)) ** 6), .170 * k * np.cos(b) * np.cos(a)], -1)
    return [(surf(f, 82, 26), 'sn_bi'), (tube([(0, .085, 0), (.01, .13, 0), (.035, .165, .01)], [.026, .017, .015], 8, n=8), 'sn_cuong')], .15
def _bap():
    q = ellipsoid(.135, .115, .135, 30, 20); P = q.P; a = np.arctan2(P[:, 0], P[:, 2]); k = 1 + .035 * np.sin(a * 6 + P[:, 1] * 20); return [(Mesh(P * k[:, None], q.T), 'sn_bap')], .12
def _chuoi(): return [(merge([tube([(math.cos(a) * .03, .0, math.sin(a) * .03), (math.cos(a) * .11, -.07 - .05 * j, math.sin(a) * .11), (math.cos(a) * .125, .02 - .05 * j, math.sin(a) * .125)], [.012, .026, .008], 8, n=10) for j in range(3) for a in np.linspace(0, 2 * PI, 9)[:-1] + j * .4]), 'sn_chuoi')], .05
HANG = dict(khom=_khom(), bi=_bi(), bap=_bap(), chuoi=_chuoi(), dua=([(NUT, 'coconut')], .16))
def hang(F, vat, m, **kw):
    for x, k in HANG[vat][0]: F.add(x, k, m, two=k == 'sn_la', **kw)
def dong(F, vat, m, n=14, rong=.5, tang=3, seed=1, co=1.):
    """dong hang xep tren san ghe"""
    r = rng(seed); i = 0
    for t_ in range(tang):
        k = max(1, int(n * (1 - t_ / tang) ** 1.3 / 1.6))
        for j in range(k): a = j * 2.4 + t_; q = rong * (1 - t_ / tang) * math.sqrt((j + .5) / k); hang(F, vat, M(m, T(math.cos(a) * q, .11 * co + t_ * .17 * co, math.sin(a) * q * .8), Ry(r.random() * 6.28), Rz(r.normal(0, .35)), Sc(co)), seed=(i * .13) % 1); i += 1
def treo(F, vat, p, goc=0., dai=.22, co=1., them=None):
    p = np.asarray(p, float); m = M(T(*p), Rz(goc), T(0, -dai - HANG[vat][1] * co, 0)); q = m[:3, 3]
    if abs(np.linalg.det(them[:3, :3] if them is not None else np.eye(3))) < 1e-9: return q
    rope_to(F, p, (M(T(*p), Rz(goc)) @ [0, -dai, 0, 1])[:3]); hang(F, vat, M(m, them if them is not None else I(), Sc(co))); return q
def the_go(F, p, goc, khoa, dong_, rong=.5, cao=None, dai=.16, huong=0., bg='#ecd9ab', fg='#5a1d12', k=1., weights=None):
    """the go treo hai day; mat chu huong +z xoay them `huong`"""
    cao = cao or rong * .5; p = np.asarray(p, float); m = M(T(*p), Ry(huong), Rz(goc)); c = M(m, T(0, -dai - cao / 2, 0), Sc(k))
    for s in (-1, 1): rope_to(F, p, (c @ [s * rong * .38, cao / 2, 0, 1])[:3])
    board(F, c, khoa, dong_, rong, cao, bg=bg, fg=fg, border=False, frame='sn_go', weights=weights); return c[:3, 3]

# ---------- ghe xa ----------
_XA = [(_vo(1.5, .42, .30, .32, nx=14), 'sn_go'), (_vo(1.5, .43, .302, .325, .003, (.6, 1.), nx=6), 'sn_do'), (merge([Mesh(x.P * np.array([.62, .66, .62], np.float32), x.T, x.N, x.UV) for x in (_mui(-1.75, -.35, .64, .82),)]), 'sn_mui'), (tube([(.35, .1, 0), (.40, 2.3, 0)], .022, 5), 'sn_tre')]
_XHANG = merge([ellipsoid(.13, .13, .13, 8, 6).xf(T(.40 + s * .16, y, 0)) for s, y in ((-1, 1.35), (1, 1.5), (-1, 1.72), (1, 1.9), (0, 2.08))])
def vi_tri_xa(n, x=(-13, 13), z=(-18.5, -4.2), gap=1.55, seed=4, tranh=()):
    r = rng(seed); ds = []
    for _ in range(n * 80):
        if len(ds) >= n: break
        a, b = x[0] + (x[1] - x[0]) * r.random(), z[0] + (z[1] - z[0]) * r.random()
        if all(((a - p[0]) / 1.9) ** 2 + (b - p[1]) ** 2 > gap ** 2 * .55 for p in ds) and all(math.hypot(a - u, b - v) > q for u, v, q in tranh): ds.append((a, b, r.normal(0, .35) + (PI if r.random() < .5 else 0), .85 + .3 * r.random(), int(r.random() * 4), r.random()))
    return ds
def ghe_xa(F, g, ds, tat=lambda i: 0., den=1., quang=1.):
    """quang: quang sang quanh den. Quang ve sau buoc xoa phong nen bi cat canh sac theo vat mo dung truoc: dat 0 khi nen dang mo (MAY.mo(g))"""
    for i, (x, z, yaw, s, h, u) in enumerate(ds):
        k = clip(tat(i)); d, ng = may_ghe(g, i + 3); an = 0. if k >= 1 else 1.; m = M(T(x, d - 2.9 * s * sm(.25, 1, k) ** 1.5, z), Ry(yaw), Rz(ng + .22 * sm(.2, 1, k)), Sc(s * an))
        for q, k_ in _XA: F.add(q, k_, m, two=True, cast=False)
        F.add(_XHANG, ('sn_khom', 'sn_bi', 'sn_bap', 'sn_chuoi')[h], m, cast=False)
        a = den * max(0., 1 - k * 4.); p = (m @ [-.25, .62, 0, 1])[:3]; F.add(_BONG, 'sn_bong', M(T(*p), Sc((1.3 if quang > .5 else 1.7) if a > .1 else 0.)), cast=False)
        if a > .02 and quang > .5: F.soft(p, .34 * s, '#ffb258', .17 * a, add=True, noise=0); F.soft((p[0], .02, p[2] + .5), .42, '#ff9a40', .10 * a, add=True, noise=0)
