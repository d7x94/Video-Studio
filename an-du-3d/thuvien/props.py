import math, numpy as np
from PIL import Image, ImageDraw
from lib import *; from assets import *; from sets import *
from sets import _leafblade
PI = math.pi
# ---------- tien (to tien gia tuong, khong mo phong tien that) ----------
def _note_img():
    im = Image.new('RGB', (512, 256), '#e6b9a0'); d = ImageDraw.Draw(im)
    d.rectangle([14, 14, 498, 242], outline='#8c3b2e', width=8); d.rectangle([28, 28, 484, 228], outline='#8c3b2e', width=3)
    for k in range(9): d.ellipse([256 - 30 - k * 9, 128 - 20 - k * 6, 256 + 30 + k * 9, 128 + 20 + k * 6], outline='#b4705c', width=2)
    d.text((256, 128), 'TIỀN', font=FONT(56, 'Black'), fill='#7a2b20', anchor='mm')
    for x, y in ((70, 62), (442, 194)): d.ellipse([x - 24, y - 24, x + 24, y + 24], fill='#c47a63')
    return im
mat('note', 6, '#ffffff', rough=.75, spec=.1, bump=.2, tex=texture('note', _note_img()))
mat('noteedge', 14, '#f0d3c0', '#bd8a74', rough=.8, spec=.05, scale=34, bump=1)
def _band_img():
    im = Image.new('RGB', (512, 256), '#e8b84a'); d = ImageDraw.Draw(im); d.rectangle([0, 0, 512, 256], outline='#8a5c12', width=14)
    d.text((256, 132), '100 TRIỆU', font=FONT(92, 'Black'), fill='#4a2402', anchor='mm'); return im
mat('band', 6, '#ffffff', rough=.6, spec=.2, bump=.2, tex=texture('band', _band_img()))
mat('bandside', 0, '#e8b84a', '#b7862a', rough=.6, spec=.2)
BODY = rbox(.62, .075, .32, .008)
BODY.UV = np.ascontiguousarray(np.stack([BODY.P[:, 1] + .04, BODY.P[:, 1] + .04], 1), np.float32)
TOP = quad(.6, .3, 6).xf(Rx(-PI / 2))
BANDT = quad(.24, .33, 4).xf(Rx(-PI / 2)); BANDF = quad(.24, .09, 4)
def bundle(F, m, label=True):
    F.add(BODY, 'noteedge', m); F.add(TOP, 'note', M(m, T(0, .039, 0))); F.add(rbox_band, 'bandside', m)
rbox_band = rbox(.235, .086, .328, .006)
STACKPOS = [(x * .66, y * .09, z * .35) for y in range(5) for x in (-.5, .5) for z in (-.5, .5)]
BIGBAND = quad(.66, .26, 4)
def money_stack(F, m, tag=True, seed=2):
    r = rng(seed)
    for i, (x, y, z) in enumerate(STACKPOS):
        bundle(F, M(m, T(x + r.normal(0, .008), y + .045, z + r.normal(0, .008)), Ry(r.normal(0, .035))))
    F.add(BIGBAND, 'band', M(m, T(0, .25, .37)))
    c = m[:3, :3] @ np.array([0, .15, 0]) + m[:3, 3]; F.occ.append((c[0], c[1], c[2], .4 * np.linalg.norm(m[:3, 0])))

# ---------- tu go ----------
mat('cabwood', 16, '#8f5028', '#5c3015', rough=.33, spec=.55, scale=1.0, bump=.1)
mat('cabdark', 1, '#4e2a14', '#2a1408', rough=.6, spec=.2, scale=2.6, bump=.2)
def _cab():
    w, h, d, t = 1.7, 2.0, .8, .08
    body = [rbox(w, t, d, .012).xf(T(0, .16, 0)), rbox(w + .12, t * 1.3, d + .08, .02).xf(T(0, h, 0)), rbox(t, h - .16, d, .012).xf(T(-w / 2 + t / 2, (h + .16) / 2, 0)),
            rbox(t, h - .16, d, .012).xf(T(w / 2 - t / 2, (h + .16) / 2, 0)), rbox(w, .05, d - .06, .01).xf(T(0, .82, 0)), rbox(w, .05, d - .06, .01).xf(T(0, 1.55, 0))]
    body += [rbox(w + .2, .07, d + .14, .025).xf(T(0, h + .1, 0)), rbox(w + .04, .055, d + .02, .015).xf(T(0, h - .12, 0))]
    body += [rbox(.14, .18, .14, .02).xf(T(sx * (w / 2 - .1), .08, sz * (d / 2 - .1))) for sx in (-1, 1) for sz in (-1, 1)]
    back = rbox(w, h - .1, .05, .01).xf(T(0, (h + .16) / 2, -d / 2 + .02))
    dw, dh = w / 2 - .02, h - .28
    door = [rbox(dw, dh, .055, .012), rbox(dw - .2, dh - .24, .03, .012).xf(T(0, 0, .036)), rbox(dw - .32, dh - .36, .03, .012).xf(T(0, 0, .052))]
    return merge(body), back, merge(door)
CAB, CABBACK, DOOR = _cab()
KNOB = ellipsoid(.045, .045, .045, 20, 14)
LOCK = merge([rbox(.17, .14, .07, .03), tube([(-.05, .06, 0), (-.05, .13, 0), (0, .165, 0), (.05, .13, 0), (.05, .06, 0)], .018, 10, n=20)])
def cabinet(F, m, open_=1., lock=0., static=True):
    F.add(CAB, 'cabwood', m, static=static); F.add(CABBACK, 'cabdark', m, static=static)  # tinh: long tu duoc nuong bong khuat theo vi tri o khung dau; tu di chuyen thi static=False
    dw = 1.7 / 2 - .02
    for sg in (-1, 1):
        dm = M(m, T(sg * (1.7 / 2 - .01), 1.08, .41), Ry(sg * open_ * 2.0), T(-sg * dw / 2, 0, 0))
        F.add(DOOR, 'cabwood', dm); F.add(KNOB, 'gold', M(dm, T(-sg * (dw / 2 - .07), 0, .09)))
    if lock > 0: F.add(LOCK, 'gold', M(m, T(0, 1.0 + (1 - lock) * .9, .53), Rz(spring(lock - .99, 2, 3) * .4)))
    else: F.add(LOCK, 'gold', Sc(0))

# ---------- bien, the, khoi ----------
def board(F, m, key_, lines, w=1.0, h=.5, bg='#f3e7c9', fg='#a3241a', weights=None, border=True, frame='wood', cast=True):
    c = np.array([[sx * w / 2, sy * h / 2, .03, 1.] for sx in (-1, 1) for sy in (-1, 1)]) @ m.T
    if np.linalg.norm(m[:3, 0]) > .05: F.bien.append((' '.join(lines), c[:, :3]))
    mt = card(key_, lines, 1024, int(1024 * h / w), bg=bg, fg=fg, border=(fg if isinstance(fg, str) else fg[0]) if border else None, weights=weights)
    k = ('board', round(w, 3), round(h, 3))
    if k not in _BC: _BC[k] = (rbox(w + .07, h + .07, .06, .02), quad(w, h, 6))
    a, b = _BC[k]
    F.add(a, frame, m, cast=cast); F.add(b, mt, M(m, T(0, 0, .033)), cast=False)
_BC = {}
ROPE1 = tube([(0, 0, 0), (0, .5, 0), (0, 1, 0)], .01, 6)
def rope_to(F, a, b): F.add(ROPE1, 'twine', align_y(a, b, 1.), cast=True)
def post(F, x, z, h): F.add(POSTM, 'bamboo', M(T(x, 0, z), Sc(1, h, 1)))
POSTM = tube([(0, 0, 0), (0, .5, 0), (0, 1, 0)], [.035, .033, .03], 12)
BLOCK = rbox(.62, .2, .42, .025)

# ---------- ruong ----------
def _bund_h(x, z):
    return .0 * x
def _ridge(x0, x1, zc, w, hgt, seed=1, nx=200, nz_=30):
    def f(U, V):
        x = x0 + (x1 - x0) * U; q = V * 2 - 1
        P = np.stack([x, np.zeros_like(x), zc - q * w], -1)
        top = np.clip(1 - np.abs(q) ** 3.2, 0, 1)
        P[..., 1] = -.06 + (hgt + .06) * top + (vnoise3(P, 4.0, seed) - .5) * .05 * top + (vnoise3(P, 13., seed + 2) - .5) * .02
        return P
    return surf(f, nx, nz_, wrap=False)
BUND = _ridge(-7, 7, .0, .75, .16, 1, 420, 46)
BUND2 = _ridge(-12, 12, -3.4, .42, .12, 3, 300, 18)
BUND3 = _ridge(-14, 14, -7.2, .45, .13, 5, 220, 14)
FARLAND = _ridge(-40, 40, -15.5, 3.2, .34, 7, 240, 26)
WATER = heightfield(-30, 30, -30, 8, 60, 60)
def _blade(L, W, bend, seg=7):
    def f(U, V):
        w = W * (1 - V ** 2.2) + .0015; x = (U - .5) * w; y = V * L * (1 - .25 * bend * V); z = bend * V * V * L * .7 - np.abs(U - .5) * w * .5
        return np.stack([x, y, z], -1)
    return surf(f, 3, seg, wrap=False)
def _tuft(n, L, W, seed, spread=.05, lean=.35):
    r = rng(seed); ms = []
    for i in range(n):
        a = r.random() * 6.28; m = M(T(r.normal(0, spread * .5), 0, r.normal(0, spread * .5)), Ry(a), Rx(r.random() * lean), Sc(.75 + .5 * r.random()))
        ms.append(_blade(L, W, .2 + r.random() * .8).xf(m))
    return merge(ms)
TUFT = [_tuft(16, .42, .024, s, .05, .45) for s in (1, 2, 3)]
GRASS = [_tuft(22, .17, .016, s, .12, 1.0) for s in (4, 5, 6)]
for m_, n_ in [(x, 16) for x in TUFT] + [(x, 22) for x in GRASS]: them_xa(m_, 3, 7, n_, ((0, 1, 2), (0, 6)), ((0, 1, 2), (0, 3, 6)))
def _ears(seed):
    r = rng(seed); ms = []
    for i in range(7):
        a = r.random() * 6.28; L = .40 + .12 * r.random(); pts = [(0, 0, 0), (0, L * .7, .02), (0, L, .07), (0, L * .98, .16), (0, L * .86, .22)]
        m = M(Ry(a), Rx(r.random() * .15)); ms.append(tube(pts, .0045, 4, n=14).xf(m))
        cur = catmull(np.array(pts, float), 40)
        for k in range(20, 40, 2):
            for sg in (-1, 1): ms.append(ellipsoid(.0055, .014, .0055, 6, 5).xf(M(m, T(cur[k] + [sg * .011, -.008, 0]), Rz(sg * .5), Rx(1.2 * (k - 18) / 22))))
    return merge(ms)
EARS = [_ears(s) for s in (8, 9)]
def seedlings(F, t, grow=1., gold=0., flat=0., xs=(-3.2, 3.2), rows=(-1.1, -1.65, -2.25, -2.85, 1.15, 1.75, 2.4), seed=3, wind=1.):
    r = rng(seed)
    for z in rows:
        for x in np.arange(xs[0], xs[1], .40):
            j = r.random(); g = clip(grow * 1.25 - j * .25) if grow < 1 else grow
            sway = math.sin(t * 2.2 + x * 1.7 + z * 2) * .07 * wind
            m = M(T(x + r.normal(0, .03), -.02, z + r.normal(0, .03)), Rz(sway + flat * (1.0 + .4 * j) * (1 if j > .3 else -1)), Rx(sway * .5 + flat * .3), Ry(j * 6.28), Sc(max(.001, g) if g > 0 else 0))
            F.add(TUFT[int(j * 3) % 3], 'leafgold' if gold > j else 'leafyoung', m, two=True, seed=j)
            F.add(EARS[int(j * 7) % 2], 'leafgold', M(m, Sc(clip(gold * 1.5 - j * .5) * 1.0 or 0.0001 * 0)), two=True, seed=j)
def grass(F, z, n, x0=-4, x1=4, w=.55, y=.14, seed=11, t=0):
    r = rng(seed)
    for i in range(n):
        x = x0 + (x1 - x0) * r.random(); q = r.normal(0, 1) ; dz = clip(q * w * .45, -w, w)
        if abs(dz) < .28 and r.random() < .85: dz = math.copysign(.3 + r.random() * .28, dz)
        F.add(GRASS[i % 3], 'leaf', M(T(x, y - .05 - .09 * (abs(dz) / .75) ** 3, z + dz), Rz(math.sin(t * 2 + x * 3) * .05), Ry(r.random() * 6.28), Sc(.45 + .6 * r.random())), two=True, seed=r.random())
def _leaflet(L, W):
    return _blade(L, W, .35, 6)
def _frond(seed, L=2.2):
    r = rng(seed); ms = []; rib = [(0, 0, 0), (0, .35 * L, .3 * L), (0, .38 * L, .62 * L), (0, .2 * L, .9 * L)]; cur = catmull(np.array(rib, float), 48)
    ms.append(tube(cur, [.03, .022, .006], 6))
    for k in range(4, 47):
        u = k / 47; ln = (.62 * math.sin(math.pi * min(1, u * .92 + .06))) * (L / 2.2) + .05; tg = nz(cur[min(47, k + 1)] - cur[k - 1])
        for sg in (-1, 1):
            d = nz(np.array([sg * 1.0, -.35 - .5 * r.random(), .55]) + tg * .4)
            m = align_y(cur[k], cur[k] + d * ln, 1.); m[:3, 1] = d; m[:3, 0] = nz(np.cross(d, [0, 1, 0])); m[:3, 2] = np.cross(m[:3, 0], d)
            ms.append(_leaflet(ln, .07).xf(m))
    return merge(ms)
FROND = [_frond(s) for s in (1, 2, 3)]
def _trunk(h, lean, seed):
    pts = [(0, 0, 0), (lean * .15, h * .35, 0), (lean * .55, h * .7, 0), (lean, h, 0)]; cur = catmull(np.array(pts, float), 90)
    rad = [(.15 - .06 * (i / 89) + (.012 if i % 4 == 0 else 0) + (.07 if i < 5 else 0) * (1 - i / 5)) for i in range(90)]
    m = tube(cur, rad, 14); m.UV = m.UV * np.array([1, 8], np.float32); return m
TRUNKS = [_trunk(4.2, 1.0, 1), _trunk(3.4, -.6, 2), _trunk(5.0, .5, 3)]
TOPS = [(1.0, 4.2), (-.6, 3.4), (.5, 5.0)]
NUT = ellipsoid(.13, .16, .13, 16, 12)
mat('coconut', 0, '#8a9a35', '#56661c', rough=.45, spec=.4, scale=6, bump=.2)
def palm(F, x, z, k, t, s=1.):
    base = M(T(x, -.05, z), Sc(s)); F.add(TRUNKS[k], 'trunk', base)
    tx, ty = TOPS[k]; top = M(base, T(tx, ty, 0))
    for i in range(11):
        a = i * 2 * PI / 11 + k; el = .25 - (i % 3) * .38; sw = math.sin(t * 1.5 + i + x) * .04
        F.add(FROND[i % 3], 'leaf' if i % 4 else 'leafyoung', M(top, Ry(a), Rx(-el + sw), Sc(.95)), two=True, seed=(i * .09) % 1)
    for i in range(5): F.add(NUT, 'coconut', M(top, Ry(i * 1.3), T(.17, -.2, 0)))
def _clump(seed):
    r = rng(seed); culms = []; leaves = []
    for i in range(13):
        x, z = r.normal(0, .28), r.normal(0, .22); h = 2.6 + 1.9 * r.random(); lx, lz = x * .7 + r.normal(0, .2), z * .5 + r.normal(0, .2)
        pts = [(x, 0, z), (x + lx * .25, h * .45, z + lz * .2), (x + lx * .75, h * .8, z + lz * .6), (x + lx * 1.5, h * .95, z + lz * 1.2)]
        cur = catmull(np.array(pts, float), 30); m = tube(cur, [.035, .028, .007], 7); m.UV = m.UV * np.array([1, 3], np.float32); culms.append(m)
        for j in range(95):
            k = int(8 + r.random() * 21.9); p = cur[k] + r.normal(0, .14, 3)
            leaves.append(_blade(.34, .075, .4, 4).xf(M(T(p), Ry(r.random() * 6.28), Rx(1.6 + r.normal(0, .5)), Sc(.7 + .6 * r.random()))))
    return merge(culms), merge(leaves)
CLUMP = [_clump(s) for s in (1, 2)]
for _, m_ in CLUMP: them_xa(m_, 3, 4, 13 * 95, ((0, 1, 2), (0, 3)))
def _bush(seed):
    r = rng(seed); ms = []
    for i in range(380):
        d = nz(r.normal(0, 1, 3)); p = d * r.random() ** .3 * np.array([1.1, .7, .6]) + [0, .55, 0]
        ms.append(_blade(.34, .17, .4, 4).xf(M(T(p), Ry(r.random() * 6.28), Rx(r.random() * 2.2), Sc(.7 + .6 * r.random()))))
    return merge(ms)
BUSH = [_bush(s) for s in (3, 4)]
for m_ in BUSH: them_xa(m_, 3, 4, 380, ((0, 1, 2), (0, 3)))
def _crown(seed, n=2600):
    r = rng(seed)
    lf = _leafblade(1., .55, .15)
    clumps = [((0, 1.55, 0), .72)]
    for k in range(9):
        a = r.random() * 6.28; el = r.random()
        clumps.append(((math.cos(a) * (.45 + .45 * r.random()), .95 + 1.3 * el, math.sin(a) * (.35 + .35 * r.random())), .28 + .24 * r.random()))
    ms = []; tot = sum(c[1] ** 2 for c in clumps)
    for c, rad in clumps:
        m_ = int(n * rad ** 2 / tot)
        for i in range(m_):
            v = r.normal(0, 1, 3); v /= np.linalg.norm(v)
            p = np.array(c) + v * rad * (.72 + .36 * r.random())
            shade = .55 + .6 * clip((v[1] + 1) / 2) + .1 * r.random()
            lm = lf.xf(M(T(p), Ry(r.random() * 6.28), Rz(r.normal(0, .5)), Sc(.13 + .07 * r.random())))
            ms.append(lm.tint((shade, shade, shade)))
    core = [ellipsoid(rad * .66, rad * .6, rad * .66, 12, 8).xf(T(c)).tint((.45, .45, .45)) for c, rad in clumps]
    return them_xa(merge(ms + core), 7, 9, len(ms), ((0, 3, 6), (0, 4, 8)), ((0, 3, 6), (0, 2, 4, 6, 8)), ((0, 1, 3, 5, 6), (0, 1, 2, 4, 6, 7, 8)))
CROWN = [_crown(s) for s in (31, 32, 33)]
TRUNKT = tube([(0, 0, 0), (.03, .5, 0), (0, 1.2, 0)], [.11, .08, .06], 8)
def _house():
    wall = rbox(2.4, 1.0, 1.2, .02).xf(T(0, .5, 0))
    door = rbox(.42, .72, .04, .01).xf(T(-.5, .36, .61))
    win = merge([rbox(.42, .34, .04, .01).xf(T(x, .55, .61)) for x in (.2, .8)])
    roof = merge([rbox(2.8, .06, .95, .02).xf(M(T(0, 1.24, sg * .38), Rx(sg * .55))) for sg in (-1, 1)])
    ridge = tube([(-1.45, 1.5, 0), (0, 1.5, 0), (1.45, 1.5, 0)], .05, 8)
    return wall, merge([door, win]), merge([roof, ridge])
HWALL, HDARK, HROOF = _house()
mat('rooftile', 14, '#a5482c', '#6e2a18', rough=.7, spec=.1, scale=9, bump=1)
mat('housewall', 3, '#e6d3a8', '#c7ad7c', rough=.9, spec=0, scale=1.2, bump=.2)
def treeline(F, t, z=-15.0):
    r = rng(21)
    m = M(T(-1.6, .05, -14.2), Ry(.28), Sc(1.15))
    F.add(HWALL, 'housewall', m, cast=False); F.add(HDARK, 'wooddark', m, cast=False); F.add(HROOF, 'rooftile', m, cast=False)
    for row, (zz, n, s0, step, y) in enumerate(((z - .6, 26, .95, 1.25, .0), (z - 3.2, 24, 1.35, 1.6, .0), (z - 7.5, 20, 1.9, 2.4, -.2))):
        for i in range(n):
            x = -n * step / 2 + i * step + r.normal(0, .35); s = s0 * (.65 + .65 * r.random())
            if row == 0 and -3.4 < x < .4: s *= .4; zz_ = z - 1.6
            else: zz_ = zz + r.normal(0, .6)
            mm = M(T(x, y, zz_), Ry(r.random() * 6.28), Sc(s), Rz(math.sin(t * 1.1 + i) * .008))
            F.add(TRUNKT, 'trunk', mm, cast=False)
            F.add(CROWN[(i + row) % 3], ('leaf', 'leafdeep', 'leafyoung')[(i * 2 + row) % 3] if row == 0 else 'leafdeep' if i % 2 else 'leaf', mm, two=True, cast=False, seed=r.random())
    for i in range(34):
        x = -17 + i * 1.02 + r.normal(0, .25)
        F.add(BUSH[i % 2], 'leaf' if i % 3 else 'leafyoung', M(T(x, .05, z + .9 + r.normal(0, .3)), Ry(r.random() * 6.28), Sc(.3 + .3 * r.random())), two=True, cast=False, seed=r.random())
def bamboo(F, x, z, k, t, s=1., yaw=0.):
    m = M(T(x, -.05, z), Ry(yaw), Sc(s), Rz(math.sin(t * 1.3 + x) * .012))
    F.add(CLUMP[k][0], 'bamboogreen', m); F.add(CLUMP[k][1], 'leaf', m, two=True, seed=(x * .13) % 1)

PADDY = dict(sang=dict(sun=(-.55, .62, .56), sunc=(3.1, 2.55, 1.8), sky=(.40, .52, .78), gnd=(.20, .20, .10), fillc=(.45, .58, .9), exposure=.88, fog=.009, fogc=(.56, .66, .76), skyt=(.10, .27, .62), skyh=(.62, .73, .85), clouds=.95, refl=1, water_y=0., vig=.28, warm=.008, soft=.08, sat=.90),
             bao=dict(sun=(-.3, .8, .45), sunc=(.75, .8, .92), sky=(.20, .24, .30), gnd=(.09, .09, .07), fillc=(.3, .38, .55), exposure=.98, fog=.06, fogc=(.17, .20, .25), skyt=(.06, .08, .12), skyh=(.20, .23, .28), clouds=.55, refl=1, sat=.82, warm=-.035, vig=.45, soft=.3))
def paddy(F, t, weather='sang', grow=1., gold=0., flat=0., rows=None, seeds=True):
    F.env = dict(PADDY[weather], ngoai=1); F.env['ript'] = t * (1.0 if weather == 'sang' else 3.5)
    F.add(WATER, 'water', cast=False, noreflect=True)
    F.add(BUND, 'mud', static=True); F.add(BUND2, 'soilgrass', static=True); F.add(BUND3, 'soilgrass', static=True); F.add(FARLAND, 'soilgrass', static=True, cast=False)
    wind = 1 if weather == 'sang' else 3.5
    grass(F, 0, 170, -4, 4, .72, .15, 11, t * wind); grass(F, -3.4, 200, -7, 7, .34, .12, 12, t * wind); grass(F, -7.2, 160, -10, 10, .36, .13, 13, t * wind)
    if seeds:
        kw = {} if rows is None else dict(rows=rows)
        seedlings(F, t, grow, gold, flat, wind=wind, **kw)
        seedlings(F, t, 1., gold * .5, flat, xs=(-6, 6), rows=(-4.4, -4.9, -5.5, -6.2), seed=9, wind=wind)
    treeline(F, t)
    if weather == 'sang': mist(F, t)
    palm(F, -3.9, -12.5, 0, t * wind, 1.15); palm(F, 3.4, -13.5, 1, t * wind, 1.3); palm(F, -1.9, -18.5, 2, t * wind, 1.05); palm(F, -6.8, -13.5, 2, t * wind, 1.0); palm(F, 7.5, -12, 0, t * wind, .95); palm(F, -10.5, -13, 1, t * wind, 1.1)
    F.shadow = (0, .3, -.8, 4.8)
RAIN = tube([(0, 0, 0), (0, .5, 0), (0, 1, 0)], .002, 4, caps=False)
mat('raindrop', 12, '#8797ad', emis=0.)
def rain(F, t, n=700, seed=4):
    r = rng(seed); a = r.random((n, 4))
    for i in range(n):
        x = -3.5 + 7 * a[i, 0]; z = -3.5 + 5.0 * a[i, 1]; y = 4.5 - ((t * (8 + a[i, 3] * 3) + a[i, 2] * 4.6) % 4.6)
        F.add(RAIN, 'raindrop', M(T(x + (4.5 - y) * .18, y, z), Rz(.18), Sc(1, .22, 1)), cast=False)
