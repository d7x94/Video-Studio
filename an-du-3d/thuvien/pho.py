"""Bung binh: mat duong vong, dao co co hoa, via he, nha pho, cay, den duong. Moi luoi dung mot lan."""
import math, numpy as np
from lib import *
from assets import card
PI = math.pi
R_IN, R_OUT = 2.88, 4.34

ENVS = dict(
 sang=dict(sun=(-.50, .60, .52), sunc=(3.0, 2.5, 1.85), sky=(.42, .52, .74), gnd=(.24, .19, .13), fillc=(.45, .56, .86), exposure=.90, fog=.006, fogc=(.62, .72, .84), skyt=(.11, .30, .66), skyh=(.70, .80, .90), clouds=.9, soft=.05, warm=.006, vig=.26, sat=1.05),
 chieu=dict(sun=(-.72, .36, .36), sunc=(3.5, 2.05, .95), sky=(.34, .36, .60), gnd=(.22, .13, .08), fillc=(.40, .48, .88), exposure=.92, fog=.010, fogc=(.80, .56, .44), skyt=(.13, .20, .48), skyh=(.98, .62, .38), clouds=.9, soft=.06, warm=.014, vig=.32, sat=1.08),
 xam=dict(sun=(-.30, .80, .40), sunc=(1.25, 1.25, 1.35), sky=(.40, .46, .58), gnd=(.14, .13, .13), fillc=(.36, .46, .70), exposure=.90, fog=.014, fogc=(.34, .40, .50), skyt=(.13, .17, .26), skyh=(.40, .46, .56), clouds=.8, soft=.22, warm=-.020, vig=.42, sat=.90),
 ngoc=dict(sun=(.55, .62, .48), sunc=(2.9, 2.6, 2.1), sky=(.36, .56, .74), gnd=(.18, .20, .14), fillc=(.40, .70, .80), exposure=.90, fog=.007, fogc=(.56, .76, .82), skyt=(.06, .30, .52), skyh=(.66, .86, .88), clouds=.85, soft=.06, warm=-.004, vig=.28, sat=1.06),
 toi=dict(sun=(-.60, .30, -.20), sunc=(1.35, .72, .42), sky=(.14, .17, .34), gnd=(.07, .05, .06), fillc=(.22, .30, .62), exposure=1.05, fog=.012, fogc=(.16, .13, .24), skyt=(.015, .025, .09), skyh=(.42, .20, .22), clouds=.6, soft=.12, warm=-.006, vig=.46, sat=1.06),
)

# ---------- mat duong ----------
def annulus(r0, r1, y=0.0, seg=200, rings=3, h=None):
    def f(U, V):
        a = U * 2 * PI; r = r0 + (r1 - r0) * (1 - V)
        yy = np.full_like(a, y) if h is None else h(r, a)
        return np.stack([r * np.sin(a), yy, r * np.cos(a)], -1)
    m = surf(f, seg, rings)
    if m.N[:, 1].mean() < 0: m.N = -m.N
    return m
mat('nhua', 10, '#57555a', '#3f3d43', rough=.82, spec=.18, scale=2.4, bump=.35)
mat('vach', 0, '#e9e4d4', '#bdb8a8', rough=.75, spec=.15, bump=.2)
mat('bo_do', 0, '#b8352a', '#8e271f', rough=.6, spec=.25, bump=.25)
mat('bo_trang', 0, '#e8e2d2', '#c4bcaa', rough=.6, spec=.25, bump=.25)
mat('dat_co', 10, '#557a2c', '#3c5c20', rough=1, spec=0, scale=2.0, bump=.6)
mat('via', 18, '#a97a60', '#8d6350', rough=.8, spec=.10, scale=3.4, bump=.3)
mat('nen_xa', 10, '#6d6a63', '#55524c', rough=.95, spec=.05, scale=1.0, bump=.3)
ROAD = annulus(R_IN - .10, R_OUT + .10, 0.0, 240, 8)
LINES = [annulus(R_IN + .09, R_IN + .125, .003, 240), annulus(R_OUT - .125, R_OUT - .09, .003, 240)]
ISLAND = annulus(.001, R_IN - .12, 0, 120, 24, h=lambda r, a: .04 + .22 * np.clip(1 - (r / (R_IN - .12)) ** 2, 0, 1))
SIDE = annulus(R_OUT + .22, 9.6, .07, 200, 6)
FAR = annulus(9.55, 40, .05, 120, 4)
def _curbs(r, n, y):
    ms = [[], []]
    seg = rbox(2 * PI * r / n * .985, .10, .13, .02, .07)
    for i in range(n):
        a = i * 2 * PI / n
        ms[i % 2].append(seg.xf(M(T(r * math.sin(a), y, r * math.cos(a)), Ry(a))))
    return merge(ms[0]), merge(ms[1])
CURB_IN = _curbs(R_IN - .115, 56, .045)
CURB_OUT = _curbs(R_OUT + .165, 80, .045)

# ---------- la, co, hoa ----------
def _leaf(l, w, curl=.25):
    s = np.array([0, .25, .6, 1.0]); hw = np.array([.03, .5, .38, .0])
    P = []; 
    for k in range(4):
        y = curl * l * s[k] ** 2
        for q in (-1, 0, 1): P.append((q * w * hw[k], y + (abs(q) - .5) * w * .18, l * s[k]))
    P = np.array(P); tt = []
    for k in range(3):
        for q in range(2):
            a = k * 3 + q; tt += [(a, a + 3, a + 4), (a, a + 4, a + 1)]
    uv = np.array([((q + 1) / 2, s[k]) for k in range(4) for q in (-1, 0, 1)])
    return Mesh(P, np.array(tt), UV=uv)
LEAF = _leaf(1.0, .62)
def _tuft(seed, n=26, h=.11, spread=.10):
    r = rng(seed); ms = []
    bl = _leaf(1.0, .16, .5)
    for i in range(n):
        x, z = r.normal(0, spread * .5, 2)
        ms.append(bl.xf(M(T(x, 0, z), Ry(r.random() * 6.28), Rx(-1.45 + r.random() * .55), Sc(h * (.6 + .8 * r.random())))))
    return merge(ms)
TUFTS = [_tuft(s, 22, .065, .10) for s in (1, 2, 3, 4)]
def _flower(seed, n=9):
    r = rng(seed); heads, stems, eyes = [], [], []
    petal = _leaf(1.0, .8, .18)
    for i in range(n):
        x, z = r.normal(0, .09, 2); h = .09 + .09 * r.random()
        stems.append(tube([(x, 0, z), (x + r.normal(0, .01), h * .6, z), (x, h, z)], .0045, 5))
        tl = M(T(x, h, z), Rx(r.normal(0, .25)), Rz(r.normal(0, .25)))
        for k in range(6):
            heads.append(petal.xf(M(tl, Ry(k * PI / 3 + seed), Rx(-.16), Sc(.040))))
        eyes.append(ellipsoid(.012, .008, .012, 8, 6).xf(M(tl, T(0, .006, 0))))
    return merge(heads), merge(stems), merge(eyes)
FLOWERS = [_flower(s) for s in (11, 12, 13)]
mat('canh_do', 0, '#e8452c', '#c02c1c', rough=.6, spec=.2, bump=.1)
mat('canh_vang', 0, '#ffc43a', '#e89a1c', rough=.6, spec=.2, bump=.1)
mat('canh_hong', 0, '#ee7aa0', '#d25580', rough=.6, spec=.2, bump=.1)
mat('canh_trang', 0, '#f6f1e6', '#d9d2c0', rough=.6, spec=.2, bump=.1)
mat('nhuy', 0, '#f3b316', '#c88a0a', rough=.6, spec=.2)
mat('than_cay', 1, '#7a5a3e', '#4a3423', rough=.95, spec=.05, scale=9, bump=.6)
mat('la_a', 9, '#4f8a2a', '#2a5418', rough=.55, spec=.22)
mat('la_b', 9, '#6da332', '#3b6a1c', rough=.55, spec=.22)
mat('la_c', 9, '#3a7030', '#1f4620', rough=.55, spec=.22)

XA_LA = (((0, 1, 2), (0, 1, 3)),)  # muc gian luoc cua LEAF (3x4 dinh): giu hang 1 la cho la rong nhat, bo thi la con mot soi chi
def _tree(seed, n_leaf=4200):
    """than che nhanh hai cap, la moc thanh chum o dau canh: tan thoang, vien khong tron"""
    r = rng(seed); wood = []; tips = []
    trunk_top = np.array([r.normal(0, .06), 1.05 + .2 * r.random(), r.normal(0, .06)])
    wood.append(tube([(0, 0, 0), (r.normal(0, .04), .5, r.normal(0, .04)), trunk_top], [.13, .095, .078], 12, n=12))
    wood.append(tube([(0, -.02, 0), (0, .12, 0)], [.19, .11], 12, n=6))
    nb = 6
    for i in range(nb):
        a = i * 2 * PI / nb + r.normal(0, .35); up = .5 + .65 * r.random(); ln = .55 + .35 * r.random()
        end = trunk_top + np.array([math.cos(a) * ln, up, math.sin(a) * ln])
        mid = (trunk_top + end) / 2 + [0, .16, 0]
        cur = catmull(np.array([trunk_top, mid, end]), 12)
        wood.append(tube(cur, [.055, .034, .016], 8))
        tips.append(end)
        for j in range(4):
            b = cur[3 + j * 2]; d = nz(r.normal(0, 1, 3) + [math.cos(a), .5, math.sin(a)]); e = b + d * (.28 + .25 * r.random())
            wood.append(tube([b, (b + e) / 2 + [0, .05, 0], e], [.018, .011, .005], 6, n=6))
            tips.append(e)
    tips.append(trunk_top + [0, 1.25, 0]); wood.append(tube([trunk_top, trunk_top + [.04, .7, -.03], trunk_top + [0, 1.25, 0]], [.05, .03, .012], 8, n=10))
    groups = [[], [], []]
    per = n_leaf // len(tips)
    for k, p in enumerate(tips):
        rad = .24 + .16 * r.random(); g = int(r.integers(0, 3))
        for i in range(per):
            d = r.normal(0, 1, 3); d /= np.linalg.norm(d)
            q = p + d * rad * r.random() ** .45 * np.array([1.15, .72, 1.15])
            m = M(T(q), Ry(r.random() * 6.28), Rx(r.normal(.15, .55)), Rz(r.normal(0, .5)), Sc(.085 + .05 * r.random()))
            sh = .72 + .4 * np.clip(d[1] * .5 + .5, 0, 1)
            groups[g].append(LEAF.xf(m).tint((sh, sh, sh)))
    return merge(wood), [them_xa(merge(x), 3, 4, len(x), *XA_LA) for x in groups]
TREES = [_tree(s) for s in (5, 9, 23, 31)]
def _bush(seed, n=520):
    r = rng(seed); ms = []
    for i in range(n):
        d = nz(r.normal(0, 1, 3)); d[1] = abs(d[1]); q = d * r.random() ** .25 * np.array([.34, .28, .30])
        sh = .7 + .45 * d[1]
        ms.append(LEAF.xf(M(T(q), Ry(r.random() * 6.28), Rx(r.normal(-.2, .6)), Sc(.07 + .045 * r.random()))).tint((sh, sh, sh)))
    return them_xa(merge(ms), 3, 4, n, *XA_LA)
BUSHES = [_bush(s) for s in (41, 42, 43)]

# ---------- nha pho ----------
for k, c, c2 in (('t_vang', '#e3b462', '#c6964a'), ('t_ngoc', '#7fb8a6', '#639c8c'), ('t_hong', '#dc9886', '#bd7c6c'), ('t_kem', '#e9dcbc', '#cbbd9a'), ('t_xanh', '#8fb0cc', '#7392ae'), ('t_gach', '#c4765a', '#a65e45')):
    mat(k, 3, c, c2, rough=.92, spec=.05, scale=1.6, bump=.3)
WALLS = ['t_vang', 't_ngoc', 't_hong', 't_kem', 't_xanh', 't_gach']
mat('n_chi', 0, '#f1ead8', '#d6cdb6', rough=.75, spec=.12, bump=.2)
mat('n_kinh', 6, '#1b2a38', rough=.06, spec=.95, bump=0)
mat('n_kinh_sang', 12, '#ffcf7a', emis=.55)
mat('n_go', 1, '#2f6a63', '#1f4a45', rough=.6, spec=.2, scale=9, bump=.3)
mat('n_cua', 0, '#8d949a', '#6e757c', rough=.45, spec=.45, bump=.15)
mat('n_sat', 0, '#2c2a2c', '#1d1b1d', rough=.45, spec=.4)
mat('n_mai', 0, '#a2452f', '#7c3222', rough=.75, spec=.12, bump=.5, scale=4)
mat('hien_do', 0, '#c2402e', '#a03222', rough=.8, spec=.1, bump=.2)
mat('hien_xanh', 0, '#2e6f8e', '#215672', rough=.8, spec=.1, bump=.2)
mat('hien_la', 0, '#4c7f45', '#376234', rough=.8, spec=.1, bump=.2)
mat('hien_soc', 0, '#efe6cf', '#d8ceb4', rough=.8, spec=.1, bump=.2)
mat('chau', 0, '#b4603a', '#8f482a', rough=.75, spec=.12, bump=.3)
SIGNS = [('PHỞ BÒ', '#a3241a', '#ffe9b0'), ('CÀ PHÊ', '#4a2c1a', '#f6e3c0'), ('BÁNH MÌ', '#e4a21c', '#5a2a08'), ('TẠP HÓA', '#1f5c4a', '#f1f0dc'), ('HỚT TÓC', '#23466e', '#eef3ff'), ('TIỆM MAY', '#7a2f52', '#ffe4ef'), ('CƠM TẤM', '#c24a1c', '#fff0d0'), ('SỬA XE', '#2d2d30', '#ffd23d')]
def _house(v):
    r = rng(100 + v)
    w = [1.55, 1.35, 1.75, 1.45, 1.6, 1.3][v]; fl = [2, 3, 2, 3, 2, 3][v]
    fh = .82; h = .95 + fh * (fl - 1) + .18
    P = {}
    def add(k, m): P.setdefault(k, []).append(m)
    wall = WALLS[v]
    add(wall, rbox(w, h, .9, .015, .3).xf(T(0, h / 2, -.45)))
    add('n_chi', rbox(w + .06, .07, 1.0, .012, .3).xf(T(0, h + .03, -.45)))
    add(wall, rbox(w - .14, .22, .08, .012, .3).xf(T(0, h + .17, -.06)))
    add('n_chi', rbox(w - .08, .05, .12, .01, .3).xf(T(0, h + .30, -.06)))
    if v % 2 == 0:
        add('n_mai', rbox(w - .1, .06, .75, .01, .3).xf(M(T(0, h + .30, -.52), Rx(.36))))
    else:
        add('n_cua', lathe([(0, 0), (.16, 0), (.17, .04), (.17, .30), (.12, .35), (0, .37)], 28).xf(T(w * .18, h + .08, -.55)))
    # tang tret: cua cuon
    dw = w - .28
    add('n_sat', rbox(dw + .06, .66, .05, .008, .3).xf(T(0, .33, .0)))
    if v in (1, 4):
        add('n_kinh_sang', rbox(dw, .60, .04, .006, .3).xf(T(0, .31, .012)))
        for k in range(-1, 2): add('n_go', rbox(.035, .62, .04, .006, .3).xf(T(k * dw / 3, .31, .03)))
    else:
        for k in range(9): add('n_cua', rbox(dw, .062, .035, .012, .3).xf(T(0, .045 + k * .066, .022)))
    add('n_chi', rbox(w + .04, .07, .14, .012, .3).xf(T(0, .93, .02)))
    # mai hien vai
    aw = ['hien_do', 'hien_xanh', 'hien_la'][v % 3]
    n = 11
    for k in range(n):
        x = -w * .47 + (k + .5) * w * .94 / n
        add(aw if k % 2 == 0 else 'hien_soc', rbox(w * .94 / n, .02, .42, .006, .3).xf(M(T(x, .84, .20), Rx(.36))))
        add(aw if k % 2 == 0 else 'hien_soc', ellipsoid(w * .47 / n, .045, .010, 10, 8).xf(T(x, .755, .405)))
    # tang lau
    for f in range(1, fl):
        y0 = .95 + fh * (f - 1)
        balc = (f + v) % 2 == 0
        cols = (-w * .22, w * .22) if (v + f) % 3 else (0.0,)
        ww = .36 if len(cols) == 2 else .72
        for cx in cols:
            add('n_chi', rbox(ww + .08, .60 if balc else .50, .04, .01, .3).xf(T(cx, y0 + (.34 if balc else .42), .005)))
            add('n_kinh', rbox(ww, .53 if balc else .43, .03, .006, .3).xf(T(cx, y0 + (.34 if balc else .42), .022)))
            add('n_go', rbox(.022, .53 if balc else .43, .02, .004, .3).xf(T(cx, y0 + (.34 if balc else .42), .042)))
            if not balc:
                for sg in (-1, 1):
                    for q in range(6): add('n_go', rbox(.10, .052, .022, .008, .3).xf(M(T(cx + sg * (ww / 2 + .085), y0 + .235 + q * .074, .03), Rx(.3))))
                add('n_chi', rbox(ww + .14, .04, .10, .008, .3).xf(T(cx, y0 + .17, .05)))
                add('chau', lathe([(0, 0), (.04, 0), (.055, .07), (0.001, .07)], 14).xf(T(cx + ww * .25, y0 + .19, .09)))
                add('la_b', BUSHES[v % 3].xf(M(T(cx + ww * .25, y0 + .27, .09), Sc(.22))))
        if balc:
            add('n_chi', rbox(w * .9, .06, .30, .012, .3).xf(T(0, y0 + .04, .14)))
            add('n_sat', tube([(-w * .44, y0 + .32, .27), (w * .44, y0 + .32, .27)], .013, 8))
            for k in range(int(w * 9)):
                x = -w * .43 + k * (w * .86) / (int(w * 9) - 1)
                add('n_sat', tube([(x, y0 + .06, .27), (x, y0 + .32, .27)], .006, 5, caps=False))
            for sg in (-1, 1):
                add('chau', lathe([(0, 0), (.06, 0), (.08, .11), (0.001, .11)], 16).xf(T(sg * w * .34, y0 + .07, .13)))
                add('la_c' if sg < 0 else 'la_a', BUSHES[(v + sg) % 3].xf(M(T(sg * w * .34, y0 + .19, .13), Sc(.36))))
    if fl == 3 or v == 0:
        add('n_chi', rbox(.26, .18, .12, .02, .3).xf(T(-w * .36, .95 + fh + .10 if fl == 3 else h - .2, .06)))
    out = []
    for k, ms in P.items():
        m = merge(ms) if len(ms) > 1 else ms[0]
        out.append((k, m))
    return w, h, out
HOUSES = [_house(v) for v in range(6)]
def _sign_mat(i):
    t, bg, fg = SIGNS[i]
    return card(f'bang_{i}', [t], 768, 192, bg=bg, fg=fg, border=fg)
SIGN_MESH = quad(1.0, .25, 4)
def _ring():
    r = rng(77); out = []; a = 0.0; R = 9.3; i = 0
    while a < 2 * PI - .12:
        v = (i * 5 + 1) % 6; w = HOUSES[v][0]; da = (w + .02) / R
        out.append((a + da / 2, v, R + r.normal(0, .05), i)); a += da; i += 1
    return out
RING = _ring()

# ---------- den duong, cot ----------
POLE = tube([(0, 0, 0), (0, 1.0, 0), (0, 1.9, 0), (-.0, 2.05, .12), (0, 2.08, .32)], [.035, .028, .024, .022, .020], 10, n=20)
POLE_BASE = lathe([(0, 0), (.09, 0), (.085, .06), (.05, .14), (0.001, .14)], 20)
LAMP = lathe([(0, -.02), (.085, -.02), (.075, .03), (.04, .075), (0.001, .08)], 20)
LAMP_GLASS = ellipsoid(.05, .035, .05, 14, 10)
mat('den_pho', 12, '#ffd899', emis=.8)

# xep san vi tri co hoa tren dao
def _garden():
    r = rng(55); tufts = []; fl = []; bush = []
    for i in range(640):
        a = r.random() * 6.28; q = math.sqrt(r.random()) * (R_IN - .28)
        tufts.append((q * math.sin(a), q * math.cos(a), int(r.integers(0, 4)), .7 + .8 * r.random(), r.random() * 6.28))
    for k in range(34):
        a = k * 2 * PI / 34 + r.normal(0, .02); q = R_IN - .42 + r.normal(0, .04)
        fl.append((q * math.sin(a), q * math.cos(a), k % 3, ['canh_do', 'canh_vang', 'canh_hong', 'canh_trang'][(k // 3) % 4], r.random() * 6.28, 1.0 + .3 * r.random()))
    for k in range(20):
        a = r.random() * 6.28; q = .55 + r.random() * 1.0
        fl.append((q * math.sin(a), q * math.cos(a), k % 3, ['canh_vang', 'canh_trang', 'canh_do'][k % 3], r.random() * 6.28, .9))
    for k in range(9):
        a = k * 2 * PI / 9 + .2; q = 1.75 + r.normal(0, .08)
        bush.append((q * math.sin(a), q * math.cos(a), k % 3, .62 + .3 * r.random(), r.random() * 6.28))
    return tufts, fl, bush
GARDEN = _garden()
def iy(x, z):
    return .04 + .22 * max(0, 1 - (x * x + z * z) / (R_IN - .12) ** 2)

def _angdiff(a, b): return (a - b + PI) % (2 * PI) - PI

def city(F, g, env='sang', cam_az=None, clear=0.62, trees=True, houses=True, wind=1.0, garden=True, lamps_on=None):
    """cam_az: goc phuong vi cua may (atan2(x,z)): bo cay, den o phia may de khong che vong duong"""
    F.env = dict(ENVS[env], ngoai=1)
    F.add(ROAD, 'nhua', cast=False)
    for m in LINES: F.add(m, 'vach', cast=False)
    for i, m in enumerate(CURB_IN): F.add(m, ('bo_do', 'bo_trang')[i])
    for i, m in enumerate(CURB_OUT): F.add(m, ('bo_do', 'bo_trang')[i])
    F.add(ISLAND, 'dat_co', cast=False)
    F.add(SIDE, 'via', cast=False); F.add(FAR, 'nen_xa', cast=False)
    if garden:
        for x, z, k, s, rot in GARDEN[0]:
            sway = math.sin(g * 2.0 + x * 3 + z * 2) * .045 * wind
            F.add(TUFTS[k], 'la_b' if k % 2 else 'la_a', M(T(x, iy(x, z), z), Ry(rot), Rz(sway), Sc(s)), two=True, cast=False, seed=(k * .2) % 1)
        for x, z, k, col, rot, s in GARDEN[1]:
            m = M(T(x, iy(x, z), z), Ry(rot), Rz(math.sin(g * 1.7 + x * 5) * .035 * wind), Sc(s))
            h, st, e = FLOWERS[k]
            F.add(h, col, m, two=True); F.add(st, 'la_c', m, cast=False); F.add(e, 'nhuy', m, cast=False)
        for x, z, k, s, rot in GARDEN[2]:
            F.add(BUSHES[k], ['la_c', 'la_a', 'la_b'][k], M(T(x, iy(x, z) - .04, z), Ry(rot), Rz(math.sin(g * 1.3 + x) * .012 * wind), Sc(s)), two=True, seed=(k * .31) % 1)
    def clear_of(a, extra=0.0):
        return cam_az is None or abs(_angdiff(a, cam_az)) > clear + extra
    if trees:
        for i in range(17):
            a = i * 2 * PI / 17 + .11 + .08 * math.sin(i * 7.1)
            if not clear_of(a): continue
            rr = 5.55 + .35 * math.sin(i * 3.3); k = i % 4; s = .82 + .28 * ((i * 37 % 11) / 11)
            m = M(T(rr * math.sin(a), .07, rr * math.cos(a)), Ry(i * 2.4), Sc(s))
            wood, leaves = TREES[k]
            F.add(wood, 'than_cay', m)
            sway = math.sin(g * 1.25 + i * 1.7) * .016 * wind
            for j, lm in enumerate(leaves):
                mm = M(m, T(0, 1.4, 0), Rz(sway * (1 + .5 * j)), Rx(math.sin(g * 1.6 + i + j * 2) * .010 * wind), T(0, -1.4, 0))
                F.add(lm, ('la_a', 'la_b', 'la_c')[(j + i) % 3], mm, two=True, seed=(i * .13 + j * .3) % 1)
    for i in range(10):
        a = i * 2 * PI / 10 + .42
        if not clear_of(a, -.15): continue
        x, z = 4.72 * math.sin(a), 4.72 * math.cos(a)
        m = M(T(x, .07, z), Ry(a + PI))
        F.add(POLE, 'n_sat', m); F.add(POLE_BASE, 'n_sat', m)
        F.add(LAMP, 'n_sat', M(m, T(0, 2.06, .34)))
        lit = lamps_on if lamps_on is not None else env == 'toi'
        F.add(LAMP_GLASS, 'den_pho' if lit else 'n_kinh', M(m, T(0, 2.035, .34)), cast=False)
        if lit:
            p = (m @ np.array([0, 1.98, .34, 1.]))[:3]
            F.soft(tuple(p), .22, '#ffc060', a=.30, add=True, noise=0)
    if houses:
        for a, v, rr, i in RING:
            if not clear_of(a, -.32): continue
            w, h, parts = HOUSES[v]
            m = M(T(rr * math.sin(a), .06, rr * math.cos(a)), Ry(a + PI), Sc(1, 1 + .08 * math.sin(i * 2.7), 1))
            for k, mesh in parts: F.add(mesh, k, m)
            F.add(SIGN_MESH, _sign_mat((i * 3 + v) % len(SIGNS)), M(m, T(0, .95, .14), Sc(w * .86, 1, 1)), cast=False)
        # lop nha xa
        r = rng(91)
        for i in range(46):
            a = i * 2 * PI / 46 + r.normal(0, .03); rr = 15.5 + r.normal(0, 1.2)
            hh = 2.6 + r.random() * 3.6; ww = 1.3 + r.random()
            if not clear_of(a, -.3): continue
            F.add(FARBOX, WALLS[(i * 5) % 6], M(T(rr * math.sin(a), hh / 2, rr * math.cos(a)), Ry(a), Sc(ww, hh, 1.2)), cast=False)
            for q in range(int(hh / .7)):
                F.add(FARBAND, 'n_kinh', M(T((rr - .62) * math.sin(a), .55 + q * .7, (rr - .62) * math.cos(a)), Ry(a + PI), Sc(ww * .78, 1, 1)), cast=False)
FARBOX = rbox(1, 1, 1, .004, .5)
FARBAND = quad(1.0, .30, 3)
