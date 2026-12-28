"""Lang que Bac Bo: san gach, nha ngoi ba gian, cong lang, san dinh, ben song, lang xa len den, day phoi, cay da, cay dao, luy tre, den dau.
Don vi: nhan vat cao 1. Dung: from lang_bac import * sau from kit import *.
  troi_lang(F, g, 'sang'|'chieu'|'toi', ten2=None, u=0., water=None)   troi va nang; tron sang ten2 theo u 0..1
  san(F), nha(F, m=None, cua_sang=0.)      san gach va nha ngoi (hien o z = -1,8)
  cong_lang(F, X, z, g, chu='LÀNG', den=0.)     dinh(F, X, g, den=True)     ben_song(F, g, X, cau=False) (troi_lang water=-.12)
  lang_xa(F, X, z=0., n_tat=0)             nha xa len den, tat dan
  day_phoi(F, g, x0, x1, y, z, [(vi tri, anh PIL, rong)]), to_treo(F, p, anh, w)    tranh, giay do du an tu ve
  cay, cay_hoe, cay_da, cay_dao, bui, khom_cham, dai_xanh, ray_rom     cay co
  chieu(F, m), bat(F, m), ghe_don(F, m, cao), ganh(F, m, g), den_long(F, p, g), den_dau(F, p, g, sang)"""
import hashlib, math
import numpy as np
from PIL import Image
from lib import *  # noqa: F401,F403
from props import CROWN, TRUNKT, BUSH, HWALL, HDARK, HROOF, board, bamboo

PI = math.pi
mat('lb_gach', 18, '#8f5a46', '#6a3d30', rough=.82, spec=.10, scale=2.7, bump=.35)
mat('lb_dat', 10, '#8c7350', '#6b5438', rough=.95, spec=0, scale=2.5, bump=.35)
mat('lb_co', 10, '#5d7033', '#3d4a1f', rough=.95, spec=0, scale=3, bump=.6)
mat('lb_voi', 3, '#dcbf84', '#b99a62', rough=.92, spec=0, scale=1.3, bump=.35)
mat('lb_gachxay', 18, '#b0603c', '#8a4228', rough=.85, spec=.08, scale=7., bump=.5)
mat('lb_go', 16, '#6b4024', '#3a2010', rough=.5, spec=.3, scale=6, bump=.3)
mat('lb_gotoi', 16, '#47291a', '#24130a', rough=.45, spec=.35, scale=6, bump=.3)
mat('lb_gosang', 1, '#9a6a3c', '#62401f', rough=.55, spec=.3, scale=7, bump=.3)
mat('lb_ngoi', 0, '#9d4a2e', '#5e2a1b', rough=.75, spec=.12, scale=9, bump=.45)
mat('lb_ngoi2', 0, '#8a3f29', '#4c2417', rough=.75, spec=.12, scale=9, bump=.45)
mat('lb_ngoireu', 0, '#7d5236', '#4a4a26', rough=.85, spec=.06, scale=9, bump=.55)
mat('lb_da', 0, '#9b9284', '#6c6458', rough=.8, spec=.1, scale=8, bump=.45)
mat('lb_tre', 14, '#c7a558', '#8b6c2e', rough=.45, spec=.4, scale=5, bump=1)
mat('lb_day', 14, '#b99a66', '#80633a', rough=.85, spec=.08, scale=30, bump=0)
mat('lb_chieu', 23, '#b39a6c', '#7f673f', rough=.8, spec=.08, scale=62, bump=.45)
mat('lb_vienchieu', 2, '#a63a2a', '#6e2218', rough=.85, spec=.1, scale=60, bump=.35)
mat('lb_gom', 4, '#7a4a2a', '#3a2010', rough=.2, spec=.8, scale=3, bump=.15)
mat('lb_sanh', 4, '#d9d2c0', '#a9a08a', rough=.16, spec=.8, scale=3, bump=.08)
mat('lb_muc_vang', 0, '#d69a1f', '#9c6c10', rough=.35, spec=.45, scale=14, bump=.25)
mat('lb_cham', 9, '#4a7a4a', '#23442c', rough=.55, spec=.25, scale=3, wrap=.3)
mat('lb_hoe', 0, '#e8c83c', '#b89018', rough=.6, spec=.2, scale=30, bump=.2, wrap=.4)
mat('lb_kep', 14, '#cdaa62', '#8a6a30', rough=.5, spec=.3, scale=8, bump=0)
mat('lb_den', 17, '#c2341f', '#a82716', rough=.6, spec=.2, bump=0)
mat('lb_cua', 12, '#ffc56a', emis=1.7)
mat('lb_cuatat', 0, '#1a1714', '#0e0c0a', rough=.7, spec=.1)
mat('lb_vang_kl', 5, '#e5b64e', '#a87c24', rough=.3, spec=1., scale=3, bump=.05)
mat('lb_do_son', 0, '#9a2a1c', '#6a1a10', rough=.4, spec=.5, scale=8, bump=.15)
mat('lb_nuoc', 11, '#3d6a74', '#24454f', rough=.05, spec=0, scale=1, bump=0)
_SAN = heightfield(-6.4, 6.4, -2.4, 5.6, 2, 2)
def _reu():
    r = rng(5); la = []
    for i in range(260):
        x = -6 + 12 * r.random(); z = -2.0 + .25 * r.random() if i < 190 else 3.6 + 1.8 * r.random()
        for j in range(int(3 + 4 * r.random())):
            a = r.random() * 6.28; h = .025 + .05 * r.random()
            la.append(tube([(x + .02 * math.cos(a) * j, 0, z + .02 * math.sin(a) * j), (x + .045 * math.cos(a), h * .7, z + .045 * math.sin(a)), (x + .07 * math.cos(a), h, z + .07 * math.sin(a))], [.006, .004, .001], 4, n=4))
    return merge(la)
_REU = _reu()
_DATXA = heightfield(-40, 40, -40, -2.4, 2, 2).xf(T(0, -.004, 0))
def _ngoi_vien(w=.105, L=.17, day=.014):
    """mot vien ngoi mui: cong ngang, mui tron o duoi"""
    def f(U, V):
        x = (U - .5) * w; t = V; bo = np.sqrt(np.clip(1 - (2 * U - 1) ** 2, 0, 1))
        z = t * L - (1 - np.clip(t * 4, 0, 1)) * bo * .035; y = day * (1 - (2 * U - 1) ** 2) + .012 * (1 - t)
        return np.stack([x, y, z], -1)
    m = surf(f, 7, 4, wrap=False); return m if m.N[:, 1].mean() > 0 else Mesh(m.P, m.T[:, ::-1], -m.N, m.UV)
def _mai(x0, x1, y_eave, z_eave, y_top, z_top, seed=3):
    """mai ngoi: hang vien xep chong tu mep len noc. tra 3 luoi (3 mau)"""
    r = rng(seed); dz, dy = z_top - z_eave, y_top - y_eave; S = math.hypot(dz, dy); doc = math.atan2(dy, -dz)
    vien = _ngoi_vien(); nhom = [[], [], []]; hang = int(S / .105)
    for i in range(hang):
        k = i / hang; y = y_eave + dy * k; z = z_eave + dz * k
        n = int((x1 - x0) / .108)
        for j in range(n + (i & 1)):
            x = x0 + (j + (0 if i & 1 else .5)) * (x1 - x0) / n
            q = r.random(); g = 2 if q < .10 else 1 if q < .42 else 0
            nhom[g].append(vien.xf(M(T(x + r.normal(0, .003), y + .010, z), Rx(doc - .10), Sc(1, 1, -1), Ry(r.normal(0, .02)))))
    goc = surf(lambda U, V: np.stack([x0 + (x1 - x0) * U, y_eave + dy * V - .012, z_eave + dz * V], -1), 2, 2, wrap=False)
    return [merge(x) for x in nhom], goc
def _noc(x0, x1, y, z):
    ms = [rbox(x1 - x0, .11, .12, .03, .25).xf(T((x0 + x1) / 2, y + .05, z)), rbox(x1 - x0 + .1, .035, .17, .012, .25).xf(T((x0 + x1) / 2, y + .12, z))]
    for s, x in ((-1, x0), (1, x1)):
        ms.append(tube([(x, y + .08, z), (x + s * .14, y + .10, z), (x + s * .26, y + .22, z), (x + s * .24, y + .36, z), (x + s * .15, y + .38, z)], [.065, .060, .045, .030, .018], 10, n=20))
    return merge(ms)
_HIEN = .13
_MAI, _MAIGOC = _mai(-3.3, 3.3, 1.93, -1.72, 3.05, -3.35)
_NOC = _noc(-3.3, 3.3, 3.05, -3.38)
_COT = merge([lathe([(0, _HIEN), (.085, _HIEN), (.085, .5), (.078, 1.2), (.068, 1.93), (0, 1.93)], 24, n=20).xf(T(x, 0, -2.02)) for x in (-2.55, -.95, .95, 2.55)])
_TANG = merge([lathe([(0, _HIEN - .01), (.14, _HIEN), (.145, _HIEN + .03), (.11, _HIEN + .08), (0, _HIEN + .085)], 24).xf(T(x, 0, -2.02)) for x in (-2.55, -.95, .95, 2.55)])
_XA = merge([rbox(6.5, .10, .09, .015, .3).xf(T(0, 1.86, -2.02)), rbox(6.5, .06, .05, .01, .3).xf(T(0, 1.70, -2.02))] +
            [rbox(.06, .09, .62, .012, .2).xf(M(T(x, 1.93, -1.93), Rx(.10))) for x in np.linspace(-3.1, 3.1, 27)])
_NEN = rbox(6.7, _HIEN, 1.55, .012, .5).xf(T(0, _HIEN / 2, -2.55))
_BOVIA = merge([rbox(.42, .06, .12, .014).xf(T(x, _HIEN - .028, -1.775)) for x in np.arange(-3.15, 3.2, .425)])
_TUONG = merge([rbox(1.55, 1.85, .12, .01, .4).xf(T(x, _HIEN + .92, -3.0)) for x in (-2.55, 2.55)])
_CHANTUONG = merge([rbox(1.56, .34, .13, .008, .4).xf(T(x, _HIEN + .17, -2.99)) for x in (-2.55, 2.55)])
def _cua():
    khung, canh, rn = [], [], []
    for x in (-1.78, 1.78): khung.append(rbox(.09, 1.85, .16, .012).xf(T(x, _HIEN + .92, -2.98)))
    khung += [rbox(3.6, .10, .16, .012, .4).xf(T(0, 1.83, -2.98)), rbox(3.6, .07, .18, .01, .4).xf(T(0, _HIEN + .04, -2.96))]
    for i in range(8):
        x = -1.54 + i * .44
        if i in (3, 4): continue
        canh.append(rbox(.42, 1.62, .045, .008, .2).xf(T(x, _HIEN + .88, -3.0)))
        for y, h in ((.48, .5), (1.05, .44)): rn.append(rbox(.30, h, .02, .007, .2).xf(T(x, _HIEN + y, -2.972)))
        for k in range(5): rn.append(rbox(.018, .30, .024, .005).xf(T(x - .12 + k * .06, _HIEN + 1.50, -2.972)))
    return merge(khung), merge(canh), merge(rn)
_KHUNG, _CANH, _RN = _cua()
_TRONG = rbox(6.6, 2.1, .02, .005).xf(T(0, 1.1, -3.55))
_HOI = merge([surf(lambda U, V, s=s: np.stack([np.full_like(U, s), 1.93 + V * 1.12 * (1 - np.abs(U * 2 - 1)), -1.75 - U * 3.2], -1), 40, 8, wrap=False) for s in (-3.3, 3.3)])
def _hoa_hoe(seed, n=520):
    r = rng(seed); ms = []
    nu = ellipsoid(.014, .020, .014, 6, 4)
    for k in range(34):
        v = r.normal(0, 1, 3); v /= np.linalg.norm(v)
        if v[1] < -.25: v[1] = -v[1]
        c = np.array((0, 1.55, 0)) + v * np.array((1.0, .72, .82)) * (.86 + .2 * r.random())
        for i in range(n // 34):
            d = r.normal(0, 1, 3) * np.array((.045, .06, .045)); ms.append(nu.xf(T(*(c + d))))
    return merge(ms)
_HOA = _hoa_hoe(9)
def cay_hoe(F, x, z, g, s=1.):
    m = M(T(x, -.03, z), Sc(s), Rz(math.sin(g * 1.1 + x) * .008))
    F.add(TRUNKT, 'trunk', m); F.add(CROWN[1], 'leaf', m, two=True, seed=.3); F.add(_HOA, 'lb_hoe', m, cast=False)
def cay(F, x, z, g, s=1., k=0, la='leafdeep'):
    m = M(T(x, -.03, z), Sc(s), Ry(k * 2.1 + x), Rz(math.sin(g * 1.1 + x) * .008))
    F.add(TRUNKT, 'trunk', m); F.add(CROWN[k % 3], la, m, two=True, seed=(x * .17) % 1)
def bui(F, x, z, s, k=0, la='leafyoung'): F.add(BUSH[k % 2], la, M(T(x, .02, z), Ry(x * 3.1), Sc(s)), two=True, seed=(x * .31) % 1)
def khom_cham(F, m):
    """khom cham: than mem, la bau nhon xanh sam"""
    F.add(_CHAM_T, 'lb_cham', m); F.add(_CHAM_L, 'lb_cham', m, two=True)
def _la(L, W, cup=.25, n=9):
    def f(U, V):
        t = V; w = W * np.sin(np.clip(t, 0, 1) * PI) ** .8 * (1 - .35 * t); x = (U - .5) * 2 * w
        return np.stack([x, cup * (x * x) / max(W, 1e-3) - .25 * L * t * t, t * L], -1)
    return surf(f, 5, n, wrap=False)
def _cham():
    r = rng(12); than, la = [], []; l = _la(.15, .05)
    for i in range(9):
        a = r.random() * 6.28; R = .03 + .10 * r.random(); H = .22 + .2 * r.random(); p1 = (math.cos(a) * R, H, math.sin(a) * R)
        than.append(tube([(0, 0, 0), (p1[0] * .4, H * .6, p1[2] * .4), p1], [.009, .007, .004], 5, n=8))
        for j in range(8):
            u = .35 + .65 * j / 8; la.append(l.xf(M(T(p1[0] * u, H * u, p1[2] * u), Ry(j * 2.4 + i), Rx(-.35), Sc(.8 + .4 * r.random()))))
    return merge(than), merge(la)
_CHAM_T, _CHAM_L = _cham()
_KEP = merge([rbox(.022, .085, .016, .005).xf(T(0, -.012, s * .012)) for s in (-1, 1)] + [rbox(.030, .014, .044, .004).xf(T(0, -.012, 0))])
_TOQ = {}
def _toq(w, h):
    k = (round(w, 3), round(h, 3))
    if k not in _TOQ:
        def f(U, V):
            x = (U - .5) * w; y = (V - 1) * h; z = .014 * np.sin((U - .5) * PI * 1.3) * (1 - V * .7) + .020 * (1 - V) ** 2
            return np.stack([x, y, z], -1)
        _TOQ[k] = surf(f, 14, 14, wrap=False)
    return _TOQ[k]
_CHIEU = rbox(2.5, .022, 1.55, .008, .5).xf(T(0, .011, 0))
_VIENCH = merge([rbox(.10, .026, 1.56, .008, .5).xf(T(s * 1.2, .012, 0)) for s in (-1, 1)])
def chieu(F, m): F.add(_CHIEU, 'lb_chieu', m); F.add(_VIENCH, 'lb_vienchieu', m)
_BAT = lathe([(0, 0), (.055, 0), (.062, .012), (.095, .05), (.112, .085), (.118, .09), (.108, .094), (.090, .065), (.055, .030), (0, .025)], 40)
def bat(F, m, loai='sanh'): F.add(_BAT, 'lb_' + loai, m)
def ghe_don(F, m, cao=.20):
    F.add(rbox(.36, .04, .28, .012, .1), 'lb_gosang', M(m, T(0, cao - .02, 0)))
    for sx in (-1, 1):
        for sz in (-1, 1): F.add(tube([(sx * .12, 0, sz * .09), (sx * .12, cao - .035, sz * .09)], [.022, .019], 10), 'lb_go', m)
        F.add(rbox(.022, .03, .17, .006), 'lb_go', M(m, T(sx * .12, cao * .36, 0)))
def _co(x0, x1, seed, n=420):
    r = rng(seed); la = []
    for i in range(n):
        x = x0 + (x1 - x0) * r.random(); z = -1.42 + .25 * r.random() ** 2
        if i % 3 == 0: x = x0 + (x1 - x0) * r.random(); z = 1.5 + 3.5 * r.random(); x = x if abs(x - (x0 + x1) / 2) > 1.1 else x + 1.4
        for j in range(4):
            a = r.random() * 6.28; h = .05 + .11 * r.random()
            la.append(tube([(x, 0, z), (x + .03 * math.cos(a), h * .75, z + .03 * math.sin(a)), (x + .08 * math.cos(a), h, z + .08 * math.sin(a))], [.008, .005, .001], 4, n=4))
    return merge(la)
def _rom():
    r = rng(6); ms = [lathe([(0, 0), (.36, .02), (.40, .22), (.33, .48), (.17, .70), (.05, .78), (0, .80)], 40)]
    for i in range(900):
        v = r.random(); a = r.random() * 6.28; R = float(np.interp(v * .78, [0, .22, .48, .70, .80], [.37, .41, .34, .18, .03])); y = v * .78
        ms.append(tube([(R * math.cos(a), y, R * math.sin(a)), ((R + .045) * math.cos(a + .05), y - .07, (R + .045) * math.sin(a + .05)), ((R + .055) * math.cos(a + .07), y - .15, (R + .055) * math.sin(a + .07))], [.005, .004, .001], 3, n=3))
    return merge(ms)
_ROM = _rom()
def ray_rom(F, x, z):
    """cay rom"""
    F.add(_ROM, 'straw', T(x, 0, z), two=True); F.add(tube([(0, .7, 0), (0, 1.02, 0)], .018, 8), 'lb_tre', T(x, 0, z))
_CMAI, _CGOC = _mai(-1.0, 1.0, 1.92, .30, 2.22, -.02, seed=8)
_CMAI2, _CGOC2 = _mai(-1.0, 1.0, 1.92, -.34, 2.22, -.02, seed=9)
_CNOC = _noc(-1.0, 1.0, 2.20, -.02)
_TRU = merge([rbox(.34, 1.62, .34, .02, .2).xf(T(s * .78, .81, 0)) for s in (-1, 1)])
_CHANTRU = merge([rbox(.42, .22, .42, .02, .1).xf(T(s * .78, .11, 0)) for s in (-1, 1)] + [rbox(.42, .08, .42, .015, .1).xf(T(s * .78, 1.64, 0)) for s in (-1, 1)])
_LINTO = rbox(1.90, .28, .30, .02, .2).xf(T(0, 1.80, 0))
_TUONGC = merge([rbox(.85, .72, .16, .012, .2).xf(T(s * 1.37, .36, 0)) for s in (-1, 1)])
_MUTUONG = merge([rbox(.92, .06, .22, .015, .2).xf(T(s * 1.37, .745, 0)) for s in (-1, 1)])
_NHA_O = [(-3.6, -10.9), (-2.7, -11.8), (-1.8, -10.7), (-.9, -11.9), (.0, -10.8), (.9, -12.0), (1.8, -10.9), (2.7, -11.7), (3.6, -10.8), (-4.4, -12.1), (4.4, -12.2), (.45, -13.4)]
_TATTHU = (0, 8, 3, 6, 1, 10, 5, 9, 11)
_CUAS = rbox(.26, .24, .03, .006)
_DMAI, _DGOC = _mai(-3.1, 3.1, 1.72, -1.55, 2.95, -3.2, seed=15)
_DNOC = _noc(-3.1, 3.1, 2.95, -3.22)
def _dao():
    """bon goc mai dao cong vut"""
    ms = []
    for s in (-1, 1):
        ms.append(tube([(s * 2.7, 1.74, -1.62), (s * 3.15, 1.74, -1.45), (s * 3.45, 1.90, -1.35), (s * 3.55, 2.18, -1.32), (s * 3.42, 2.32, -1.32)], [.085, .075, .055, .035, .018], 12, n=30))
        ms.append(tube([(s * 3.1, 1.76, -1.55), (s * 3.1, 2.40, -2.35), (s * 3.1, 2.98, -3.2)], .06, 10, n=16))
    return merge(ms)
_DAO = _dao()
_DCOT = merge([lathe([(0, .16), (.11, .16), (.11, .9), (.095, 1.76), (0, 1.76)], 24, n=12).xf(T(x, 0, -1.85)) for x in (-2.7, -1.35, 0, 1.35, 2.7)] + [lathe([(0, 0), (.19, .02), (.17, .14), (0, .18)], 24).xf(T(x, 0, -1.85)) for x in (-2.7, -1.35, 0, 1.35, 2.7)])
_DNEN = merge([rbox(6.6, .12, 1.9, .012, .5).xf(T(0, .06, -2.6))])
_DXA = merge([rbox(6.3, .14, .12, .02, .3).xf(T(0, 1.68, -1.85))])
_DVACH = merge([rbox(.62, 1.5, .06, .01, .2).xf(T(x, .87, -3.3)) for x in np.arange(-2.9, 3.0, .68)])
_DTRONG = rbox(6.04, 1.62, .02, .005).xf(T(-.18, .93, -3.36))   # nen toi sau vach: khong thi thay troi, den lang xa qua khe van
_DANH = ellipsoid(.15, .17, .15, 24, 16)
_DAI = rbox(.14, .035, .14, .01)
def den_long(F, p, g, pha=0.):
    q = M(T(*p), Rz(math.sin(g * 1.6 + pha) * .07))
    F.add(tube([(0, .34, 0), (0, .17, 0)], .005, 5), 'lb_day', q)
    F.add(_DANH, 'lb_den', q, cast=False); F.add(_DAI, 'lb_vang_kl', M(q, T(0, .17, 0))); F.add(_DAI, 'lb_vang_kl', M(q, T(0, -.17, 0)))
    for i in range(7): F.add(tube([(0, -.18, 0), (math.cos(i) * .02, -.30, math.sin(i) * .02)], .004, 4), 'lb_muc_vang', q)
    F.soft(p, .34, '#ff7a30', .20, add=True, noise=0)
def _bo_noc():
    """mat nguyet giua noc dinh va hai dau dao cuon (theo anh dinh tren dsvh.gov.vn)"""
    ms = [lathe([(0, 0), (.16, .01), (.17, .03), (0, .06)], 32).xf(M(T(0, 3.30, -3.22), Rx(PI / 2)))]
    for a in range(9):
        t = PI * (a / 8 - .5) * 1.7; c, q = math.sin(t), math.cos(t)
        ms.append(tube([(c * .18, 3.30 + q * .18, -3.2), (c * .26 + .03, 3.30 + q * .26, -3.2), (c * .29, 3.30 + q * .32, -3.2)], [.022, .014, .003], 6, n=8))
    for s in (-1, 1):
        for x0 in (.42, 2.75):
            ms.append(tube([(s * x0, 3.0, -3.2), (s * (x0 + .22), 3.12, -3.2), (s * (x0 + .34), 3.34, -3.2), (s * (x0 + .20), 3.42, -3.2), (s * (x0 + .14), 3.30, -3.2)], [.075, .06, .04, .025, .008], 10, n=28))
    return merge(ms)
_BONOC = _bo_noc()
def _re_da():
    r = rng(31); ms = [tube([(math.cos(a) * .13, 0, math.sin(a) * .1), (math.cos(a) * .07, .5, math.sin(a) * .05), (math.cos(a) * .12, 1.15, math.sin(a) * .08)], [.11, .06, .05], 8, n=12) for a in np.arange(0, 6.28, 1.05)]
    for i in range(30):
        a, R = r.random() * 6.28, .3 + .75 * r.random(); x, z = math.cos(a) * R, math.sin(a) * R * .6; lo = .25 + 1.0 * r.random()
        ms.append(tube([(x, 1.75, z), (x + r.normal(0, .03), (1.75 + lo) / 2, z), (x + r.normal(0, .05), lo, z)], [.012, .007, .002], 5, n=10))
    return merge(ms)
_REDA = _re_da()
def cay_da(F, x, z, g, s=1.):
    m = M(T(x, -.02, z), Sc(s)); F.add(_REDA, 'trunk', M(m, Rz(math.sin(g * 1.1) * .006)))
    for dx, dy, dz, k, sc in ((0, .25, 0, 0, 1.0), (-.6, .05, .1, 1, .7), (.6, 0, .15, 2, .72)):
        F.add(CROWN[k], 'leafdeep', M(m, T(dx, dy, dz), Ry(k * 2.), Sc(sc), Rz(math.sin(g * 1.2 + k) * .008)), two=True, seed=.2 * k)
def _hoa(seed, n=420):
    r = rng(seed); ms, canh = [], []
    goc = [((0, 0, 0), (.02, .45, 0), (-.02, .80, .02))]
    canh.append(tube([(0, 0, 0), (.02, .45, 0), (-.02, .80, .02)], [.055, .040, .028], 10, n=16))
    hoa = ellipsoid(.020, .020, .012, 8, 6)
    for i in range(16):
        a = r.random() * 6.28; y0 = .45 + .4 * r.random(); L = .35 + .45 * r.random(); up = .25 + .55 * r.random()
        p0 = np.array((0, y0, 0)); p1 = p0 + np.array((math.cos(a) * L * .5, up * L, math.sin(a) * L * .35)); p2 = p0 + np.array((math.cos(a) * L, up * L * 1.3, math.sin(a) * L * .7))
        canh.append(tube([p0, p1, p2], [.022, .012, .004], 6, n=10))
        for j in range(n // 16):
            u = .25 + .75 * r.random(); p = (p1 + (p2 - p1) * (u * 2 - 1)) if u > .5 else (p0 + (p1 - p0) * u * 2)
            ms.append(hoa.xf(M(T(*(p + r.normal(0, .022, 3))), Ry(r.random() * 6.28), Sc(.7 + .7 * r.random()))))
    return merge(canh), merge(ms)
_DC, _DH = _hoa(14)
mat('lb_dao', 0, '#ee8a9a', '#d4607a', rough=.6, spec=.2, scale=30, bump=.1, wrap=.45)
def cay_dao(F, x, z, g, s=1.):
    m = M(T(x, 0, z), Sc(s), Rz(math.sin(g * 1.2 + x) * .012)); F.add(_DC, 'trunk', m); F.add(_DH, 'lb_dao', m, cast=False)
_DON = tube([(-.62, -.02, 0), (-.30, .012, 0), (0, .02, 0), (.30, .012, 0), (.62, -.02, 0)], [.014, .020, .022, .020, .014], 10, n=30)
_DEDEN = lathe([(0, 0), (.075, .0), (.07, .018), (.028, .04), (.024, .085), (.062, .12), (.066, .15), (.04, .175), (.022, .185), (0, .19)], 32)
_BC = ellipsoid(.020, .048, .020, 14, 10)
mat('lb_lua', 12, '#ffc860', emis=4.2)
def den_dau(F, p, g, sang=1.):
    x, y, z = p; F.add(_DEDEN, 'lb_vang_kl', T(x, y, z))
    f = 1 + .08 * math.sin(g * 13) + .05 * math.sin(g * 31)
    F.add(_BC, 'lb_lua', M(T(x, y + .228, z), Sc(1, f, 1)), cast=False)
    F.soft((x, y + .235, z), .20, '#ffb050', .30 * sang, add=True, noise=0)
    F.pts.append((x, y + .30, z + .06, 1.15 * sang * f, .66 * sang * f, .28 * sang * f, 1.7))
mat('lb_gon', 0, '#cfe4e2', rough=.2, spec=.8, bump=0, emis=.12)
mat('lb_beo', 9, '#6d9a35', '#3f6a20', rough=.6, spec=.2, scale=3, wrap=.35)
def _gon(n, x0, x1, z0, z1, seed):
    """vet gon sang: doan cong mong nam sat mat nuoc"""
    r = rng(seed); ms = []
    for i in range(n):
        x = x0 + (x1 - x0) * r.random(); z = z0 + (z1 - z0) * r.random() ** 1.3; L = .10 + .30 * r.random()
        ms.append(tube([(x - L, 0, z), (x, 0, z + .025), (x + L, 0, z)], [.001, .0055, .001], 4, n=10))
    return merge(ms)
_GON = [_gon(90, -10, 10, -8.5, -1.9, s) for s in (21, 22, 23)]
def _beo(n, seed):
    r = rng(seed); la = ellipsoid(.035, .006, .028, 10, 6); ms = []
    for c in range(7):
        cx, cz = -3.5 + 7 * r.random(), -1.7 - 1.3 * r.random()
        if abs(cx) < .9: cx += 1.6
        for i in range(n): ms.append(la.xf(M(T(cx + r.normal(0, .10), 0, cz + r.normal(0, .06)), Ry(r.random() * 6.3))))
    return merge(ms)
_BEO = _beo(22, 5)
def gon_nuoc(F, g, X):
    for i, m in enumerate(_GON):
        F.add(m, 'lb_gon', T(X + .10 * math.sin(g * .9 + i * 2.1), -.1185, .05 * math.sin(g * .7 + i)), cast=False, noreflect=True)
    F.add(_BEO, 'lb_beo', T(X + .06 * math.sin(g * .5), -.112, 0), cast=False, noreflect=True)
def dai_xanh(F, g, xs, lui=0.):
    """luy tre va cay lap khoang trong giua hai khu, thay duoc luc may lao"""
    for i, x in enumerate(xs):
        if i % 2: bamboo(F, x, -2.9 - lui - .4 * (i % 3), i % 2, g, .95)
        else: cay(F, x, -3.3 - lui, g, 1.35, i, 'leaf' if i % 4 else 'leafdeep')
# mat nen ben song, san dinh: dung quanh goc toa do roi doi theo X
_NUOC = heightfield(-30, 30, -40, -1.45, 2, 2).xf(T(0, -.12, 0))
_BOGAN = heightfield(-5.5, 5.5, -1.45, 6.5, 2, 2)
def _ke(x0, x1, z, seed):
    r = rng(seed); ms = [rbox(x1 - x0, .28, .16, .03, .5).xf(T((x0 + x1) / 2, -.145, z - .02))]
    for i in range(int((x1 - x0) * 5)):
        x = x0 + (x1 - x0) * r.random(); ms.append(ellipsoid(.06 + .08 * r.random(), .04 + .04 * r.random(), .06 + .05 * r.random(), 10, 7).xf(M(T(x, -.09 - .03 * r.random(), z - .08), Ry(r.random() * 3))))
    return merge(ms)
_KE = _ke(-5.5, 5.5, -1.45, 3)
_CO = _co(-5., 5., 7)
_XABO = heightfield(-24, 24, -40, -9.5, 80, 4, lambda x, z: -.20 + .55 * np.clip((-z - 9.5) / .8, 0, 1) + .08 * np.sin(x * 1.3))
_DSAN = heightfield(-5.5, 6., -2.4, 6., 2, 2)
_DDAT = heightfield(-17, 18, -40, -2.4, 2, 2)
_NGOI = ('lb_ngoi', 'lb_ngoi2', 'lb_ngoireu')
mat('lb_giay', 0, '#e9d9ad', '#cdb77f', rough=.8, spec=.05, scale=40, bump=.15)

# ---------- troi ----------
_TROI = dict(
    sang=dict(sun=(-.50, .52, .46), sunc=(2.75, 2.40, 1.90), sky=(.42, .52, .74), gnd=(.24, .17, .12), fillc=(.42, .52, .78), exposure=.88, fog=.008, fogc=(.72, .68, .60), skyt=(.16, .34, .62), skyh=(.90, .80, .64), sat=.95, vig=.30, bloom=.16, clouds=.5),
    chieu=dict(sun=(-.68, .34, .30), sunc=(3.6, 2.1, 1.0), sky=(.36, .34, .50), gnd=(.30, .16, .09), fillc=(.45, .36, .55), exposure=.92, fog=.012, fogc=(.85, .52, .32), skyt=(.16, .22, .46), skyh=(1.05, .62, .34), sat=1.06, vig=.36, bloom=.26, clouds=.55),
    toi=dict(sun=(-.45, .55, -.35), sunc=(.22, .34, .70), sky=(.045, .075, .17), gnd=(.02, .022, .035), fillc=(.06, .10, .25), exposure=1.05, fog=.018, fogc=(.022, .040, .10), skyt=(.004, .009, .035), skyh=(.035, .06, .14), sat=.85, vig=.52, bloom=.40, clouds=.18),
)
def troi_lang(F, g, ten='sang', ten2=None, u=0., water=None):
    a = _TROI[ten]; e = dict(a)
    if ten2 and u > 0:
        b = _TROI[ten2]; u = min(1, u)
        e = {q: tuple(np.array(a[q]) * (1 - u) + np.array(b[q]) * u) if isinstance(a[q], tuple) else a[q] * (1 - u) + b[q] * u for q in a}
    F.env = dict(e, ngoai=1, refl=1 if water is not None else 0, water_y=water if water is not None else -9., ript=g * .8, warm=.0, soft=.09, contrast=.10, lift=.012)

# ---------- san, nha ----------
def san(F):
    """san gach co reu, dat bao quanh phia sau; tam o goc toa do"""
    F.add(_SAN, 'lb_gach', cast=False); F.add(_REU, 'lb_co', two=True, cast=False); F.add(_DATXA, 'lb_dat', cast=False)
def nha(F, m=None, cua_sang=0.):
    """nha ngoi ba gian; mac dinh hien nha o z = -1.8, sau san. cua_sang 0..1: den hat ra tu cua giua"""
    m = I() if m is None else m
    for x, k in zip(_MAI, _NGOI): F.add(x, k, m, two=True)
    F.add(_MAIGOC, 'lb_ngoi2', m, two=True); F.add(_NOC, 'lb_ngoi2', m); F.add(_HOI, 'lb_voi', m, two=True)
    for x, k in ((_COT, 'lb_go'), (_TANG, 'lb_da'), (_XA, 'lb_gotoi'), (_NEN, 'lb_gachxay'), (_BOVIA, 'lb_da'), (_TUONG, 'lb_voi'), (_CHANTUONG, 'lb_gachxay'), (_KHUNG, 'lb_go'), (_CANH, 'lb_gotoi'), (_RN, 'lb_go')): F.add(x, k, m)
    F.add(_TRONG, 'lb_cuatat', m, cast=False)
    if cua_sang > 0: F.pts.append((*(m @ [0, 1.2, -3.25, 1])[:3], 2.2 * cua_sang, 1.25 * cua_sang, .45 * cua_sang, 2.2))

# ---------- to giay, day phoi ----------
def _to(anh):
    """chat lieu cho anh PIL cua du an (tranh, giay, bang chu); None = giay trong"""
    if anh is None: return 'lb_giay'
    ten = 'lb_to_' + hashlib.sha1(anh.tobytes()).hexdigest()[:12]
    if ten not in MATS: mat(ten, 6, '#ffffff', rough=.82, spec=.06, bump=.18, tex=texture(ten, anh.convert('RGB').resize((800, 600), Image.LANCZOS)))
    return ten
def to_treo(F, p, anh=None, w=.40, goc=0., xoay=0., nghieng=0.):
    """to giay treo bang hai kep tre, ti le 4:3; p la diem tren day (giua mep tren)"""
    m = M(T(*p), Ry(xoay), Rz(goc), Rx(nghieng)); F.add(_toq(w, w * .75), _to(anh), m, two=True, seed=.2)
    for s in (-1, 1): F.add(_KEP, 'lb_kep', M(m, T(s * w * .36, .0, .004)))
def day_phoi(F, g, x0, x1, y, z, ds, vong=.09, cot=True, gio=1.):
    """day phoi giua hai coc tre; ds = [(vi tri 0..1, anh PIL hoac None, be rong)]; tra ham diem tren day"""
    P = lambda u: np.array((x0 + (x1 - x0) * u, y - vong * 4 * u * (1 - u), z))
    F.add(tube([P(u) for u in np.linspace(0, 1, 25)], .006, 6), 'lb_day')
    if cot:
        for x in (x0, x1):
            F.add(tube([(x, -.05, z), (x, y * .5, z), (x, y + .13, z)], [.033, .030, .026], 10), 'lb_tre')
            F.add(rbox(.14, .05, .14, .012).xf(T(x, .02, z)), 'lb_da')
    for i, (u, anh, w) in enumerate(ds):
        to_treo(F, P(u), anh, w, goc=math.sin(g * 1.9 + i * 1.7 + x0) * .035 * gio, nghieng=math.sin(g * 1.3 + i * 2.3) * .06 * gio)
    return P

# ---------- cong lang ----------
def cong_lang(F, X, z, g, chu='LÀNG', den=0.):
    """cong lang co mai, rong khoang 3,6; chu: bien tren linh to; den 0..1: anh den duoi cong"""
    m = T(X, 0, z)
    for x, k in ((_TRU, 'lb_voi'), (_CHANTRU, 'lb_gachxay'), (_LINTO, 'lb_voi'), (_TUONGC, 'lb_gachxay'), (_MUTUONG, 'lb_ngoi2')): F.add(x, k, m)
    for mai_ in (_CMAI, _CMAI2):
        for x, k in zip(mai_, _NGOI): F.add(x, k, m, two=True)
    F.add(_CGOC, 'lb_ngoi2', m, two=True); F.add(_CNOC, 'lb_ngoi2', m)
    board(F, M(m, T(0, 1.80, .175)), 'lb_cong_' + chu, [chu], 1.04, .21, bg='#7a1e14', fg='#f3d98e', frame='lb_gotoi', border=True)
    if den: F.pts.append((X, 1.45, z + .45, 1.0 * den, .62 * den, .3 * den, 2.0))

# ---------- lang ben kia ----------
def lang_xa(F, X, z=0., n_tat=0):
    """12 nha nho phia xa (quanh z - 11), cua sang den; n_tat: so nha da tat den (0..9). Dung ban dem"""
    tat = set(_TATTHU[:n_tat])
    for i, (dx, zz) in enumerate(_NHA_O):
        m = M(T(X + dx * .82, .34 + .07 * math.sin(i * 1.7), z + zz), Ry(math.sin(i * 2.3) * .34), Sc(.56 + .08 * math.sin(i * 3.1), .58 + .14 * math.sin(i * 2.7 + 1), .60))
        F.add(HWALL, 'lb_voi', m); F.add(HDARK, 'lb_gotoi', m, cast=False); F.add(HROOF, 'lb_ngoi2' if i % 2 else 'lb_ngoi', m, cast=False)
        on = i not in tat
        for x in (.2, .8): F.add(_CUAS, 'lb_cua' if on else 'lb_cuatat', M(m, T(x, .55, .65), Sc(1.6, 1.4, 1)), cast=False)
        if on:
            F.soft((m @ [.5, .55, .8, 1])[:3], .18, '#ffac48', .10, add=True, noise=0)
            if len(F.pts) < 17: F.pts.append((*(m @ [.4, .4, 1.3, 1])[:3], 1.3, .75, .32, 1.1))

# ---------- ben song ----------
def ben_song(F, g, X, cau=False):
    """bo dat (x tu X-5,5 den X+5,5, z > -1,45), song phia sau, bo ben kia co bui va cay; cau=True: them cau go ra nuoc.
    troi_lang phai goi voi water=-.12 de mat nuoc phan chieu"""
    o = T(X, 0, 0)
    F.add(_NUOC, 'lb_nuoc', o, cast=False, noreflect=True); F.add(_BOGAN, 'lb_dat', o, cast=False); F.add(_KE, 'lb_da', o); F.add(_CO, 'lb_co', o, two=True, cast=False)
    F.add(_XABO, 'lb_co', o, cast=False); r = rng(41)
    for i in range(52):
        x = -20 + i * .78 + r.normal(0, .2)
        F.add(BUSH[i % 2], 'leafdeep' if i % 3 else 'leaf', M(T(X + x, .10, -10.2 - .5 * r.random()), Ry(r.random() * 6.28), Sc((.45 + .5 * r.random()) * (.30 if abs(x) < 5.5 else 1.))), two=True, cast=False, seed=r.random())
    for i in range(22): cay(F, X - 19 + i * 1.8 + r.normal(0, .4), -13.5 - 2.5 * r.random(), g, 1.1 + .7 * r.random(), i)
    bamboo(F, X - 2.4, -.7, 1, g, .85, 1.); bamboo(F, X + 2.5, -.8, 0, g, .8, 3.); cay(F, X - 4.3, -1.0, g, 1.25, 1, 'leaf'); cay(F, X + 4.2, .2, g, 1.1, 0)
    for x, z, s, k in ((-1.6, -1.1, .4, 1), (1.9, -1.15, .45, 0), (2.2, .8, .3, 1)): bui(F, X + x, z, s, k)
    if cau:
        for i in range(7): F.add(rbox(.20, .05, .62, .01), 'lb_gosang', T(X - .55 + i * .21, -.01, -1.45))
        for x in (-.6, .7):
            for z in (-1.7, -1.2): F.add(tube([(X + x, -.6, z), (X + x, .09, z)], .03, 8), 'lb_tre')
    gon_nuoc(F, g, X)

# ---------- dinh ----------
def dinh(F, X, g, den=True):
    """san dinh: nha dinh bon goc dao cong, cot son, den long, cay da ben trai; san gach rong X-5,5 den X+6"""
    m = M(T(X, 0, -2.0), Sc(.72, .80, .72), T(0, 0, 2.0))
    F.add(_DSAN, 'lb_gach', T(X, 0, 0), cast=False); F.add(_DDAT, 'lb_dat', T(X, -.004, 0), cast=False)
    for x, k in zip(_DMAI, _NGOI): F.add(x, k, m, two=True)
    F.add(_DGOC, 'lb_ngoi2', m, two=True)
    for x, k in ((_DNOC, 'lb_ngoi2'), (_DAO, 'lb_ngoi2'), (_BONOC, 'lb_ngoireu'), (_DCOT, 'lb_do_son'), (_DNEN, 'lb_gachxay'), (_DXA, 'lb_gotoi'), (_DVACH, 'lb_gotoi')): F.add(x, k, m)
    F.add(_DTRONG, 'lb_cuatat', m, cast=False)
    if den:
        for i, x in enumerate((-2.0, -.68, .68, 2.0)): den_long(F, (X + x * .72, 1.16, -1.74), g, i * 1.7)
    cay_da(F, X - 2.45, -1.5, g, 1.15); cay(F, X + 2.9, -2.6, g, 1.55, 0); cay(F, X - 1.0, -5.0, g, 2.1, 1, 'leaf'); cay(F, X + 1.3, -5.4, g, 2.0, 2)
    bamboo(F, X - 3.9, -2.6, 0, g, .9); bamboo(F, X + 4.0, -3.0, 1, g, .95, 2.)

# ---------- ganh ----------
def ganh(F, m, g):
    """don ganh tren vai, hai dau treo me go; m: giua don; tra ham ma tran me hai ben (s = -1, 1) de chat hang"""
    F.add(_DON, 'lb_tre', m); ra = {}
    for s in (-1, 1):
        q = M(m, T(s * .58, -.015, 0), Rz(math.sin(g * 8 + s) * .07))
        for d in (-.09, .09): F.add(tube([(0, 0, 0), (d, -.27, 0)], .0045, 5), 'lb_day', q)
        F.add(rbox(.26, .035, .18, .008), 'lb_gosang', M(q, T(0, -.29, 0))); ra[s] = M(q, T(0, -.27, 0))
    return ra
