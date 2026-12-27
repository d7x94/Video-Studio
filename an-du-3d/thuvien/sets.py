import math, numpy as np
from lib import *
from assets import *

# ------------- bep que -------------
MEP = 16 if NGANG else 7  # nua be rong nha: kho 16:9 rong hon de may lia khong lo mep tuong
FLOOR = heightfield(-MEP, MEP, -3.0, 5.5, 230 * MEP // 7, 150)
def _wallpart(x0, x1, y0, y1, z=-3.0, step=.07):
    nu = max(2, int((x1 - x0) / step) + 1); nv = max(2, int((y1 - y0) / step) + 1)
    return surf(lambda U, V: np.stack([x0 + (x1 - x0) * U, y0 + (y1 - y0) * V, np.full(U.shape, z)], -1), nu, nv, wrap=False)
WIN = (-2.25, -.72, 1.12, 2.95)
WALL = merge([_wallpart(-MEP, WIN[0], .60, 7), _wallpart(WIN[1], MEP, .60, 7), _wallpart(WIN[0], WIN[1], .60, WIN[2]), _wallpart(WIN[0], WIN[1], WIN[3], 7)])  # chong 2 cm sau chan tuong: khong ho khe
WALLB = _wallpart(-MEP, MEP, 0, .62, z=-2.995)
def frame_box(x0, x1, y0, y1, t, d, z):
    return merge([rbox(x1 - x0 + 2 * t, t, d, .015).xf(T((x0 + x1) / 2, y1 + t / 2, z)), rbox(x1 - x0 + 2 * t, t * 1.3, d * 1.5, .015).xf(T((x0 + x1) / 2, y0 - t * .65, z + d * .2)),
                  rbox(t, y1 - y0, d, .015).xf(T(x0 - t / 2, (y0 + y1) / 2, z)), rbox(t, y1 - y0, d, .015).xf(T(x1 + t / 2, (y0 + y1) / 2, z))])
WFRAME = frame_box(*WIN, .1, .16, -2.99)
WBARS = merge([tube([(x, WIN[2], -3.03), (x, WIN[3], -3.03)], .022, 8, caps=False) for x in np.linspace(WIN[0], WIN[1], 6)[1:-1]])
def _shutter(w, h):
    m = [rbox(w, h, .05, .012)]
    for k in range(9): m.append(rbox(w - .14, .09, .03, .012).xf(M(T(0, -h / 2 + .14 + k * (h - .28) / 8, .032), Rx(.45))))
    for sx in (-1, 1): m.append(rbox(.075, h, .075, .012).xf(T(sx * (w / 2 - .035), 0, .012)))
    for sy in (-1, 1): m.append(rbox(w, .09, .075, .012).xf(T(0, sy * (h / 2 - .045), .012)))
    return merge(m)
SHUT = _shutter(.72, 1.83)
def _leafblade(L=1., W=.24, bend=.3):
    def f(U, V):
        x = (U - .5) * W * np.sin(np.clip(V * .93 + .05, 0, 1) * math.pi) ** .7; y = V * L; z = -bend * V * V * L + np.abs(U - .5) * W * .35
        return np.stack([x, y, z], -1)
    return surf(f, 7, 9, wrap=False)
LEAF = _leafblade()
LEAFB = _leafblade(1, .5, .45)
def foliage(F, center, rad, n, size, seed, mat_='leaf', sway=0., t=0., cast=False):
    r = rng(seed)
    for i in range(n):
        d = nz(r.normal(0, 1, 3)); p = np.array(center) + d * rad * r.random() ** .33
        a = r.random() * 6.28; b = r.random() * 1.6 - .4 + sway * math.sin(t * 1.7 + i)
        F.add(LEAFB, mat_, M(T(p), Ry(a), Rx(b + .7), Sc(size * (.7 + .6 * r.random()))), cast=cast, two=True, seed=r.random())
def jar(prof, seg=56): return lathe(prof, seg, n=60)
CHUM = jar([(0, .0), (.3, .0), (.36, .03), (.49, .26), (.55, .55), (.53, .78), (.42, .98), (.27, 1.07), (.25, 1.12), (.31, 1.16), (.33, 1.19), (.29, 1.21)])
LID = merge([jar([(.36, 0), (.37, .035), (.3, .065), (.12, .09), (0.001, .095)]), ellipsoid(.07, .05, .07).xf(T(0, .12, 0))])
POT = jar([(0, 0), (.2, 0), (.3, .06), (.34, .18), (.3, .31), (.23, .36), (.25, .41), (.27, .43), (.23, .44), (.21, .36), (.27, .2), (0.001, .08)])
BOWL = lathe([(0, 0), (.075, 0), (.08, .02), (.11, .045), (.16, .11), (.175, .13), (.162, .13), (.15, .11), (.09, .045), (.001, .035)], 48)
def rope(pts, r=.008): return tube(pts, r, 6, n=24)
def _basket():
    m = surf(lambda U, V: np.stack([V * .62 * np.sin(U * 2 * math.pi), V * .62 * np.cos(U * 2 * math.pi), .12 * V ** 3 + .006 * np.sin(U * 2 * math.pi * 40) * V], -1), 97, 18, flip=True, wrap=True)
    m.UV[:, 0] *= 2.4; m.UV[:, 1] *= 1.2
    rim = tube([(.62 * math.sin(a), .62 * math.cos(a), .125) for a in np.linspace(0, 2 * math.pi, 60)], .035, 10, caps=False); rim.UV = rim.UV[:, ::-1].copy()
    return m, rim
BASKET, BRIM = _basket()
GARLIC = lathe([(0, 0), (.05, .008), (.075, .05), (.068, .09), (.03, .125), (.012, .17), (.004, .19)], 24)
_sh = [rbox(1.7, .07, .34, .015).xf(T(0, 0, 0))] + [rbox(.06, .26, .26, .012).xf(T(sx * .7, -.15, -.03)) for sx in (-1, 1)]
SHELF = merge(_sh)
def calendar_card(key_, top, big, small):
    if key_ in MATS: return key_
    im = Image.new('RGB', (512, 640), '#f7f1e1'); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 512, 130], fill='#b3261e'); d.text((256, 70), top, font=FONT(62, 'Black'), fill='#fff4dc', anchor='mm')
    f = FONT(250, 'Black'); px = 250
    while d.textlength(big, font=FONT(px, 'Black')) > 440: px -= 8
    d.text((256, 340), big, font=FONT(px, 'Black'), fill='#b3261e', anchor='mm'); d.text((256, 545), small, font=FONT(58, 'ExtraBold'), fill='#3a2414', anchor='mm')
    for x in range(30, 500, 36): d.ellipse([x, 132, x + 14, 146], fill='#d8ceb4')
    return mat(key_, 6, '#ffffff', rough=.8, spec=.05, bump=.2, tex=texture(key_, im))
PAGE = quad(.62, .775, 12, .0)
STOVE = merge([rbox(.9, .42, .7, .06).xf(T(0, .21, 0))])
mat('leafnight', 9, '#16261c', '#08120f', rough=.6, spec=.1, scale=3, wrap=.3)
def kitchen(F, t=0., cal=('NĂM', '2025', '+3,31%'), light='sang', sunk=1., chum=True, steam=False, clean=False, night=False):
    F.add(FLOOR, 'floor', static=True, cast=False)
    F.add(WALL, 'wall', static=True, cast=False); F.add(WALLB, 'wallband', static=True, cast=False)
    F.add(WFRAME, 'woodteal', static=True, cast=False)
    F.add(WBARS, 'wooddark', static=True, cast=False)
    for sg, x in ((-1, WIN[0]), (1, WIN[1])):
        if clean and sg > 0: continue
        F.add(SHUT, 'woodteal', M(T(x, (WIN[2] + WIN[3]) / 2, -2.93), Ry(-sg * .22), T(sg * .46, 0, 0)), static=True, cast=False)
    foliage(F, (-2.3, 1.7, -4.6), .9, 90, .55, 11, 'leafnight' if night else 'leaf', .06, t); foliage(F, (-.9, 1.25, -5.0), .9, 80, .6, 12, 'leafnight' if night else 'leafyoung', .06, t); foliage(F, (-1.6, 3.2, -4.4), .8, 40, .5, 13, 'leafnight' if night else 'leaf', .08, t)
    # chum sanh va nap go
    if chum:
        F.add(CHUM, 'glaze', M(T(-1.72, 0, -2.05), Sc(1.02)), static=True); F.add(LID, 'wood', T(-1.72, 1.235, -2.05), static=True)
        F.add(CHUM, 'glazegreen', M(T(-2.55, 0, -1.55), Sc(.68)), static=True); F.add(LID, 'wooddark', M(T(-2.55, .82, -1.55), Sc(.68)), static=True)
    if not clean:
        # ke va bat dia
        F.add(SHELF, 'wooddark', T(1.72, 1.9, -2.83), static=True)
        for k, (x, mt) in enumerate(((1.09, 'porcelain'), (1.42, 'glazegreen'), (2.32, 'porcelain'))):
            for j in range(3 if k != 1 else 2): F.add(BOWL, mt, T(x, 1.94 + j * .055, -2.8), static=True, recv=False)
        F.add(POT, 'clay', M(T(1.87, 1.94, -2.8), Sc(.8)), static=True)
        # ro tre treo tuong
        F.add(BASKET, 'basket', M(T(.78, 2.82, -2.98), Sc(.9)), static=True, two=True); F.add(BRIM, 'bamboo', M(T(.78, 2.82, -2.98), Sc(.9)), static=True)
        # chum toi
        r = rng(5)
        F.add(rope_g, 'twine', static=True)
        for i in range(14): F.add(GARLIC, 'white', M(T(2.55 + r.normal(0, .06), 1.55 + i * .055, -2.85 + r.random() * .08), Rz(r.normal(0, .7)), Rx(r.normal(0, .5))), static=True, recv=False)
    # bep cui ben phai
    F.add(STOVE, 'clay', T(2.35, 0, -2.3), static=True); F.add(POT, 'black', M(T(2.35, .42, -2.3), Sc(.9)), static=True)
    F.add(EMBER, 'black', T(2.35, .15, -1.955), static=True)
    fl = .8 + .2 * math.sin(t * 11) * math.sin(t * 7.3)
    flames(F, (2.35, .06, -1.93), t, .055, .2, 4, .26, 3)
    F.pts.append((2.3, .3, -1.7, 1.2 * fl, .45 * fl, .12 * fl, .9))
    # lich treo
    if cal:
        key_ = 'cal_' + ''.join(cal)
        F.add(PAGE, calendar_card(key_, *cal), T(.36, 1.5, -2.95), static=True, cast=False)
        F.add(rbox(.7, .07, .05, .015), 'wooddark', T(.36, 1.92, -2.94), static=True)
    F.pts.append((-1.5, 2.1, -2.6, .55, .68, .95, 1.6) if not night else (-1.5, 2.1, -2.6, .12, .2, .5, 1.0))
rope_g = tube([(2.55, 2.6, -2.97), (2.56, 1.9, -2.84), (2.55, 1.5, -2.85)], .012, 6, n=20)
EMBER = rbox(.42, .22, .02, .05)

def gobo(F, sun, at=(0, .6, 0), dist=5.5, w=3.6, h=4.6, bars=True):
    """khung cua so vo hinh chi do bong: tao mang nang tren san khau"""
    s = nz(np.array(sun, float)); c = np.array(at, float) + s * dist
    x = nz(np.cross([0, 1., 0], s)); y = np.cross(s, x)
    m = I(); m[:3, 0] = x; m[:3, 1] = y; m[:3, 2] = s; m[:3, 3] = c
    F.add(_gobo(w, h, bars), 'black', m, shadow_only=True)
_GC = {}
def _gobo(w, h, bars):
    k = (w, h, bars)
    if k not in _GC:
        big = 14.; t = .03
        ms = [rbox((big - w) / 2, big, t, .001, 3, 4).xf(T(sx * (w / 2 + (big - w) / 4), 0, 0)) for sx in (-1, 1)]
        ms += [rbox(w, (big - h) / 2, t, .001, 3, 4).xf(T(0, sy * (h / 2 + (big - h) / 4), 0)) for sy in (-1, 1)]
        if bars: ms += [rbox(.11, h, t, .001, 1, 8).xf(T(-w * .27, 0, 0)), rbox(.11, h, t, .001, 1, 8).xf(T(w * .31, 0, 0)), rbox(w, .11, t, .001, 1, 8).xf(T(0, h * .28, 0))]
        _GC[k] = merge(ms)
    return _GC[k]

LIGHT = dict(
    sang=dict(sun=(-.55, .68, .50), sunc=(3.0, 2.45, 1.75), sky=(.38, .47, .66), gnd=(.30, .19, .11), fillc=(.40, .50, .80), exposure=.86, warm=.01, sat=.85),
    toi=dict(sun=(-.62, .50, .40), sunc=(1.45, 1.45, 1.9), sky=(.16, .20, .36), gnd=(.12, .08, .08), fillc=(.35, .42, .85), exposure=.95, warm=-.03, sat=.86, vig=.5),
    # nang xien tu cua so that o phia sau vao, thay ro vet nang trong bui: nhan vat dung quay lung ve nang nen phan truoc sang bang filld, fillc
    xien=dict(sun=(-.36, .50, -.79), sunc=(6., 4., 2.1), sky=(.17, .18, .27), gnd=(.20, .11, .07), filld=(.35, .35, .87), fillc=(.50, .44, .48), exposure=.95, warm=.02, sat=.86, vig=.46, suong=.022, suong_g=.35),
    vang=dict(sun=(-.70, .48, .48), sunc=(3.6, 2.35, 1.25), sky=(.42, .42, .55), gnd=(.36, .19, .10), fillc=(.55, .45, .7), exposure=.9, warm=.035, sat=.84),
)
from PIL import Image, ImageDraw
