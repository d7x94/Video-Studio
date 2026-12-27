"""The gioi den long: nhan vat den long, ngai dem, san nha co ban dem, dao cu."""
import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from lib import *
from assets import *
from sets import _leafblade, rope, POT
from props import board
from dong_tac import chan, manh
from vat_ly import day, khop, dich_tay, tron_khuyu
PI = math.pi

def dyn(m):
    m.dyn = True; return m

# ---------------- vat lieu ----------------
NR = 16
mat('silk_red', 17, '#ffd07a', '#d01c0c', rough=.6, spec=.06, scale=NR, bump=1.0)
mat('silk_gold', 17, '#fff0b0', '#e88a06', rough=.6, spec=.06, scale=NR, bump=.86)
mat('silk_bg_r', 17, '#ffc070', '#d42414', rough=.6, spec=.05, scale=12, bump=.75)
mat('silk_bg_o', 17, '#ffdf90', '#ee7410', rough=.6, spec=.05, scale=12, bump=.7)
mat('silk_bg_g', 17, '#e8ffc0', '#4d9a50', rough=.6, spec=.05, scale=12, bump=.55)
mat('silk_bg_p', 17, '#ffd8e8', '#b8407c', rough=.6, spec=.05, scale=12, bump=.55)
mat('capwood', 16, '#6b3418', '#34160a', rough=.3, spec=.55, scale=1., bump=.15)
mat('trim', 5, '#e0a93c', '#9a6a1c', rough=.3, spec=.9, scale=4, bump=.05)
mat('limb', 16, '#a9713c', '#6e4220', rough=.45, spec=.35, scale=1., bump=.2)
mat('mitt', 0, '#f0cf9a', '#d8ac72', rough=.55, spec=.25, scale=5, bump=.12, wrap=.3)
mat('slipper', 0, '#2a1a22', '#150c12', rough=.35, spec=.5, scale=4, bump=.08)
mat('thread', 14, '#ffc23a', '#c57a10', rough=.55, spec=.35, scale=1, bump=0, emis=.25)
mat('threadred', 14, '#e2261a', '#8a0f08', rough=.55, spec=.3, scale=1, bump=0, emis=.18)
mat('tile', 18, '#7d5548', '#3f2b2a', rough=.68, spec=.25, scale=1 / .44, bump=.35)
mat('ochre', 3, '#c4913f', '#825a28', rough=.95, spec=0, scale=1.5, bump=.45)
mat('ochrelow', 3, '#86704a', '#474432', rough=.95, spec=0, scale=2.2, bump=.6)
mat('doorwood', 16, '#2f5e58', '#173531', rough=.5, spec=.3, scale=1., bump=.25)
mat('beam', 16, '#4a2a18', '#241108', rough=.55, spec=.25, scale=1., bump=.3)
mat('rooft', 0, '#5e3a2c', '#2e1c16', rough=.7, spec=.2, scale=9, bump=.5)
mat('roofg', 0, '#3d4a36', '#20281c', rough=.8, spec=.1, scale=11, bump=.5)
mat('winglow', 12, '#c07a34', emis=.0)
mat('lens', 12, '#eaf6ff', emis=3.2)
mat('spark', 12, '#ffd56a', emis=3.5)
mat('moon', 12, '#e8f0ff', emis=1.4)
mat('pink', 9, '#e2408c', '#96185a', rough=.55, spec=.15, scale=3, wrap=.45)
mat('potclay', 0, '#9a4e30', '#5a2a18', rough=.7, spec=.15, scale=4, bump=.45)
mat('plant', 9, '#3f7a34', '#173a18', rough=.55, spec=.2, scale=3, wrap=.3)
mat('cover_red', 0, '#9c2a22', '#64140f', rough=.45, spec=.35, scale=5, bump=.2)
mat('cover_blue', 0, '#24466e', '#122640', rough=.45, spec=.35, scale=5, bump=.2)
mat('cover_green', 0, '#35603f', '#1b3822', rough=.45, spec=.35, scale=5, bump=.2)
mat('paperedge', 14, '#efe2c2', '#b9a57c', rough=.85, spec=.05, scale=30, bump=1)
mat('matchhead', 0, '#b8301c', '#6e1408', rough=.5, spec=.3, scale=8, bump=.4)
mat('matchstick', 16, '#e4bd80', '#b98c52', rough=.6, spec=.2, scale=1., bump=.2)
mat('char', 0, '#2a1a12', '#100a06', rough=.8, spec=.1, scale=8, bump=.4)
mat('torchbody', 0, '#1f6f7c', '#0e3c46', rough=.28, spec=.7, scale=5, bump=.05)
mat('mothfur', 14, '#c9a880', '#80603f', rough=.9, spec=.05, scale=1, bump=0, wrap=.5)
mat('mothbody', 0, '#96704c', '#4a3220', rough=.85, spec=.08, scale=30, bump=.6, wrap=.4)
mat('motheye', 0, '#150c08', '#070403', rough=.06, spec=1.0)
mat('mothleg', 0, '#8a6c50', '#5a422e', rough=.6, spec=.2)

# ================= DEN LONG =================
RL, HL = .42, .72
def prof(v):
    return RL * np.clip(np.sin(PI * (np.asarray(v, float) * .84 + .08)), 0, 1) ** .62

def _lantern_surf(nr, nu, nv, puff_=.045):
    u = np.linspace(0, 1, nu); v = np.linspace(0, 1, nv); U, V = np.meshgrid(u, v)
    th = U * 2 * PI
    bulge = 1 + puff_ * (np.abs(np.sin(nr * th / 2)) ** .55 - .62)
    r = prof(V) * bulge
    P = np.stack([r * np.sin(th), (V - .5) * HL, r * np.cos(th)], -1)
    def f(U_, V_): return P
    return surf(f, nu, nv)
BODY_HI = _lantern_surf(NR, 193, 48)
BODY_LO = _lantern_surf(12, 73, 20, .05)

def with_glow(m, lv):
    C_ = np.ones((len(m.P), 4), np.float32); C_[:, 3] = lv; return C_

RT = float(prof(1.0))
def _cap(top):
    p = [(RT * .98, 0), (RT + .030, .004), (RT + .038, .022), (RT + .012, .040), (RT * .84, .052), (RT * .80, .085), (RT * .55, .096), (.001, .098)]
    m = lathe(p, 56)
    if not top: m = m.xf(Sc(1, -1, 1))
    return m
CAPT, CAPB = _cap(True), _cap(False)
def _ring(r, y, rad):
    return tube([(r * math.sin(a), y, r * math.cos(a)) for a in np.linspace(0, 2 * PI, 60)], rad, 8, caps=False)
TRIMT = merge([_ring(RT + .037, .022, .011), _ring(RT * .82, .060, .007)])
TRIMB = TRIMT.xf(Sc(1, -1, 1))
RIMRIB = merge([_ring(RT * 1.0, 0, .009)])
HANGER = tube([(-.07, 0, 0), (-.085, .07, 0), (-.045, .135, 0), (0, .15, 0), (.045, .135, 0), (.085, .07, 0), (.07, 0, 0)], .014, 8, n=28)
BALL = ellipsoid(1, 1, 1, 18, 14)
def _tassel(seed, n=46, L=.19, r0=.0042):
    r = rng(seed); ms = []
    for i in range(n):
        a = r.random() * 6.283; q = math.sqrt(r.random()); x, z = math.cos(a) * q, math.sin(a) * q; l = L * (.82 + .3 * r.random())
        ms.append(tube([(x * .018, 0, z * .018), (x * .034, -l * .45, z * .034), (x * .045 + r.normal(0, .006), -l, z * .045 + r.normal(0, .006))], [r0, r0 * .8, r0 * .5], 5, n=7, caps=False))
    return merge(ms)
TAS = [_tassel(3), _tassel(4, 26, .24, .0036)]
SHOE2 = SHOE.xf(Sc(.82, .9, .82))
PALM2 = ellipsoid(.052, .060, .040, 20, 14)
THUMB = tube([(0, 0, 0), (0, .035, .004), (0, .055, .012)], [.022, .020, .018], 10, n=6)

# huong tay (x = ra ngoai theo ben, y = len, z = truoc)
A_ = dict(hipL=((.42, -.52, .42), (.10, -.99, .06)), hipR=((.10, -.99, .06), (.42, -.52, .42)), rest=((.55, -.80, .22),) * 2, hips=((.42, -.52, .42),) * 2, up=((.55, .82, .12),) * 2,
          panic=((.85, .55, .2),) * 2, shrug=((.92, .15, .35),) * 2, hold=((-.05, -.25, .9),) * 2,
          head=((-.12, .80, .45),) * 2, hug=((-.45, -.15, .80),) * 2, proud=((.62, -.35, .25),) * 2,
          limp=((.18, -.97, .08),) * 2, push=((-.05, .05, .98),) * 2, cheer=((.66, .74, .1),) * 2,
          shield=((.05, .55, .75),) * 2, think=((.35, -.75, .3), (-.30, .25, .80)),
          pointR=((.35, -.8, .2), (.95, .2, .25)), pointL=((.95, .2, .25), (.35, -.8, .2)),
          wave=((.35, -.8, .2), (.6, .75, .2)), strike=((-.42, -.62, .70), (-.34, -.66, .70)),
          strike2=((-.42, -.62, .70), (.55, .15, .75)), offerR=((.35, -.8, .2), (.55, .0, .75)), offerL=((.55, .0, .75), (.35, -.8, .2)),
          read=((-.25, -.35, .85),) * 2, torch=((.35, -.8, .2), (.80, .45, .35)))
def arm(t, ks):
    """ks=[(t,'ten')] noi suy co vuot dich"""
    i = 0
    while i + 1 < len(ks) and ks[i + 1][0] <= t: i += 1
    B = np.array(A_[ks[i][1]], float)
    if i == 0: return B
    A = np.array(A_[ks[i - 1][1]], float); k = EASE['qua'](clip((t - ks[i][0]) / .34))
    return A + (B - A) * k

def lantern(F, x=0., z=0., y=0., yaw=0., glow=1., color='red', sq=0., lean=(0., 0.), arms=None, walk=None, legs=True,
            scale=1., hop=0., g=0., light=1., halo=1., legh=.27, hang=False, seed=0, tay=None, lac=None):
    """y: mat san. tra ve dict vi tri the gioi: c (tam den), hl, hr (ban tay), top.
    tay: (tay ben -x, tay ben +x) diem can cham trong the gioi, moi ben None | (x, y, z) | (x, y, z, k 0..1): khuyu tu gap.
    lac: (t, f) voi f(giay) -> dict(x=, z=, y=, hop=, yaw=, sq=, lean=) theo thoi gian: tua den vung theo quan tinh"""
    arms = arms if arms is not None else np.array(A_['rest'], float)
    bob = 0 if walk is None else abs(math.sin(walk * PI)) * .045 * manh(walk)
    root = M(T(x, y + hop, z), Ry(yaw), Sc(scale))
    cy = legh + .09 + HL / 2
    body = M(root, T(0, cy + bob - max(0, sq) * .14, 0), Rz(lean[0] + (0 if walk is None else math.sin(walk * PI) * .06 * manh(walk))), Rx(lean[1]), Sc(1 + sq * .55, 1 - sq, 1 + sq * .55))
    flick = 1 + .035 * math.sin(g * 11.3 + seed) + .025 * math.sin(g * 23.7 + seed * 2) + .02 * math.sin(g * 5.1)
    glow = max(.02, glow) ** 2.3 if glow < 1 else glow
    lv = glow * flick
    m = Mesh(BODY_HI.P, BODY_HI.T, BODY_HI.N, BODY_HI.UV, with_glow(BODY_HI, lv), dyn=True)
    F.add(m, 'silk_' + color, body, seed=.13 * seed % 1)
    for sg, cap, trim in ((1, CAPT, TRIMT), (-1, CAPB, TRIMB)):
        cm = M(body, T(0, sg * HL / 2, 0))
        F.add(cap, 'capwood', cm); F.add(trim, 'trim', cm, cast=False)
        F.add(RIMRIB, 'capwood', cm, cast=False)
    top = M(body, T(0, HL / 2 + .09, 0))
    F.add(HANGER, 'trim', top)
    F.add(BALL, 'threadred', M(top, T(0, .165, 0), Sc(.032)))
    sw = math.sin(g * 2.3 + seed) * .07 + lean[0] * -.8 + (0 if walk is None else math.sin(walk * PI + 1) * .18 * manh(walk))
    bot = M(body, T(0, -HL / 2 - .095, 0))
    F.add(BALL, 'trim', M(bot, T(0, -.012, 0), Sc(.030)))
    if lac is None: q0 = q1 = None
    else:
        nen = dict(x=x, z=z, y=y, hop=hop, yaw=yaw, sq=sq, lean=lean)
        def treo(u):
            a = {**nen, **lac[1](u)}; sq_ = a['sq']; le = a['lean']
            return (M(T(a['x'], a['y'] + a['hop'], a['z']), Ry(a['yaw']), Sc(scale), T(0, cy + bob - max(0, sq_) * .14, 0), Rz(le[0]), Rx(le[1]), Sc(1 + sq_ * .55, 1 - sq_, 1 + sq_ * .55)) @ np.array([0, -HL / 2 - .115, 0, 1.]))[:3]
        def quay(P):  # dat tua theo huong day, giu huong mat cua den
            yy = nz(P[0] - P[1]); xx = nz(np.cross(yy, [math.sin(yaw), 0, math.cos(yaw)])); r_ = I(); r_[:3, 0], r_[:3, 1], r_[:3, 2] = xx, yy, np.cross(xx, yy); return r_
        q0, q1 = (quay(day(lac[0], treo, dai=dd * scale, n=1, can=3.5)) for dd in (.20, .13))
    gt = M(T((M(bot, T(0, -.02, 0)))[:3, 3])); lay = Rx(math.sin(g * 1.7) * .05)
    F.add(TAS[0], 'threadred', M(bot, T(0, -.02, 0), Rz(sw), lay) if q0 is None else M(gt, q0, lay, Sc(scale)), seed=.2)
    F.add(TAS[1], 'thread', M(bot, T(0, -.02, 0), Rz(sw * 1.35), Sc(.8)) if q1 is None else M(gt, q1, Sc(.8 * scale)), seed=.6)
    # tay
    hands = []
    for q, sg in enumerate((-1, 1)):
        v = .56; rr = float(prof(v)); shl = np.array([sg * rr * .97, (v - .5) * HL, .10])
        sh = (body @ np.r_[shl, 1])[:3]; h = arms[q]; L = .56 * scale
        R_ = body[:3, :3] / np.linalg.norm(body[:3, :3], axis=0)
        d = R_ @ np.array([h[0] * sg, h[1], h[2]])
        out = R_ @ np.array([sg, 0, 0])
        end = sh + d * L
        front = R_ @ np.array([0, 0, 1.])
        end = end + front * max(0, -h[0]) * .22 * scale
        mid = (sh + end) / 2 + out * (.11 + max(0, -h[0]) * .2) * scale + np.array([0, -.045 * scale, 0]) + front * max(0, -h[0]) * .2 * scale
        if tay is not None and (dich := dich_tay(tay[q], end + nz(end - mid) * .075 * scale)) is not None:
            cu = mid; mid, ban = khop(sh, dich, .30 * scale, .365 * scale, out - R_ @ np.array([0, .5, .1])); mid = tron_khuyu(tay[q], cu, mid); end = ban - nz(ban - mid) * .075 * scale
        F.add(dyn(tube([sh, mid, end], [.030 * scale, .024 * scale, .020 * scale], 10, n=16)), 'limb', I())
        F.add(BALL, 'capwood', M(T(sh), Sc(.040 * scale)), cast=False)
        F.add(BALL, 'trim', M(T(mid), Sc(.028 * scale)), cast=False)
        e = nz(end - mid)
        xx = nz(np.cross(e, [0, 0, 1.]) if abs(e[2]) < .9 else np.cross(e, [1., 0, 0])); zz = np.cross(xx, e)
        hm = I(); hm[:3, 0] = xx * scale; hm[:3, 1] = e * scale; hm[:3, 2] = zz * scale; hm[:3, 3] = end + e * .045 * scale
        F.add(PALM2, 'mitt', hm)
        F.add(BALL, 'trim', M(T(end), Sc(.026 * scale)), cast=False)
        F.add(THUMB, 'mitt', M(hm, T(-sg * .042, -.01, .01), Rz(sg * .9)))
        hands.append(end + e * .075 * scale)
    # chan
    for q, sg in enumerate((-1, 1)):
        if legs:
            hip = (body @ np.array([sg * .11, -HL / 2 - .07, .0, 1.]))[:3]
            step, up = (0, 0) if walk is None else chan(walk * PI + q * PI, manh(walk)); up *= .10
            foot = (root @ np.array([sg * .19, .05 + up, .05 + step * .16, 1.]))[:3]
            if hop > 0: foot = foot + np.array([0, 0, 0])
            front = root[:3, :3] @ np.array([0, 0, 1.]) / scale
            knee = (hip + foot) / 2 + front * (.05 + max(0, sq) * .12) * scale
            F.add(dyn(tube([hip, knee, foot], [.036 * scale, .028 * scale, .026 * scale], 10, n=12)), 'limb', I())
            F.add(BALL, 'trim', M(T(knee), Sc(.034 * scale)), cast=False)
            F.add(SHOE2, 'slipper', M(root, T(sg * .19, .012 + up, .10 + step * .16), Ry(sg * .2), Rx(-up * 2.5)))
        else:
            F.add(BALL, 'trim', Sc(0)); F.add(BALL, 'trim', Sc(0)); F.add(SHOE2, 'slipper', Sc(0))
    c = body[:3, 3].copy()
    k = max(0, min(1.3, glow)) * light * flick
    hue = dict(red=(2.3, .92, .30), gold=(2.5, 1.55, .42))[color]
    F.pts.append((c[0], c[1] - .12 * scale, c[2] + .50 * scale, hue[0] * k * .46, hue[1] * k * .46, hue[2] * k * .46, .62 * scale))
    F.pts.append((c[0], y + .10, c[2] + .12, hue[0] * k * .34, hue[1] * k * .34, hue[2] * k * .34, .55 * scale))
    if halo > 0:
        F.soft((c[0], c[1], c[2]), .95 * scale, '#ff7a22' if color == 'red' else '#ffb030', .040 * k * halo, add=True, noise=0)
    F.occ.append((x, y + .05, z, .28 * scale))
    return dict(c=c, hl=hands[0], hr=hands[1], top=(body @ np.array([0, HL / 2 + .26, 0, 1.]))[:3])

# den treo o phong sau
def bg_lantern(F, x, y, z, s, kind, g, lv=1., seed=0, cord=1.0):
    sw = math.sin(g * 1.1 + seed * 2.3) * .045
    m = M(T(x, y + cord * s, z), Rz(sw), T(0, -cord * s, 0), Sc(s))
    mesh = Mesh(BODY_LO.P, BODY_LO.T, BODY_LO.N, BODY_LO.UV, with_glow(BODY_LO, lv * (1 + .05 * math.sin(g * 9 + seed))), dyn=True)
    F.add(mesh, 'silk_bg_' + kind, m, cast=False, seed=(seed * .17) % 1)
    for sg, cap in ((1, CAPT), (-1, CAPB)): F.add(cap, 'capwood', M(m, T(0, sg * HL / 2, 0)), cast=False)
    F.add(TAS[1], 'thread' if kind in 'og' else 'threadred', M(m, T(0, -HL / 2 - .09, 0), Rz(sw * 2)), cast=False)
    F.add(CORD, 'beam', M(m, T(0, HL / 2 + .08, 0), Sc(1, cord - .2, 1)), cast=False)
    F.soft((x, y, z + .1), s * .9, dict(r='#ff5a20', o='#ff9a28', g='#80d070', p='#ff70b0')[kind], .035 * lv, add=True, noise=0)
CORD = tube([(0, 0, 0), (0, .5, 0), (0, 1, 0)], .012, 6, caps=False)

# ================= NGAI DEM =================
def _wing_img(hind=False):
    W, H = 512, 384
    r = np.random.default_rng(8 if hind else 5)
    yy, xx = np.mgrid[0:H, 0:W].astype(float); u = xx / W; v = 1 - yy / H
    base = np.zeros((H, W, 3)) + (np.array([224, 186, 138]) if not hind else np.array([238, 188, 126]))
    def blend(mask, col, a=1.):
        k = np.clip(mask, 0, 1)[..., None] * a; base[:] = base * (1 - k) + np.array(col, float) * k
    n = np.array(Image.fromarray((r.random((48, 64)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), float) / 255 - .5
    base += n[..., None] * 55
    blend(1 - u * 3.2, [104, 62, 36], .9)
    for c0, wd, col, a in ((.38, .035, [96, 70, 58], .85), (.47, .02, [232, 214, 188], .8), (.72, .05, [116, 84, 66], .8), (.82, .016, [236, 220, 196], .9)):
        wav = c0 + .025 * np.sin(v * 19 + c0 * 40) + .06 * (v - .5) ** 2
        blend(np.exp(-((u - wav) / wd) ** 2), col, a)
    blend((u - .88) * 14, [74, 52, 44], .9)
    cx, cy, rr = (.60, .52, .105) if not hind else (.55, .50, .16)
    d = np.sqrt(((u - cx) / 1.0) ** 2 + ((v - cy) / 1.35) ** 2)
    blend((rr - d) * 60, [44, 26, 22]); blend((rr * .74 - d) * 60, [222, 150, 58]); blend((rr * .42 - d) * 60, [30, 18, 26]); blend((rr * .13 - np.sqrt((u - cx - .025) ** 2 + (v - cy - .06) ** 2)) * 90, [240, 244, 255])
    for k in range(7):
        ang = (k - 3) * .16
        line = np.abs((v - .5) - np.tan(ang) * u * 1.0)
        blend((0.006 - line) * 300 * (u > .05), [84, 60, 48], .5)
    grain = r.normal(0, 14, (H, W)); base += grain[..., None]
    return Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
mat('wingF', 6, '#ffffff', rough=.8, spec=.08, bump=.1, tex=texture('wingF', _wing_img()), wrap=.55)
mat('wingH', 6, '#ffffff', rough=.8, spec=.08, bump=.1, tex=texture('wingH', _wing_img(True)), wrap=.55)

def _wing(root_z, L, lead, trail, camber=.012):
    def f(U, V):
        tipk = np.sqrt(np.clip(1 - U ** 6, 0, 1))
        zl = lead(U); zt = trail(U); zm = (zl + zt) / 2
        zz = zm + (V - .5) * (zl - zt) * np.clip(tipk, .12, 1)
        scal = .004 * np.abs(np.sin(V * 22)) * np.clip((U - .85) / .15, 0, 1)
        x = .008 + L * U - scal
        y = camber * np.sin(PI * U) * (1 - .5 * (V - .5) ** 2) + .002 * np.sin(V * 25) * U
        return np.stack([x, y, root_z + zz], -1)
    return surf(f, 25, 17, wrap=False)
FORE0 = _wing(.022, .185, lambda u: .020 + .062 * u + .030 * np.sin(PI * u), lambda u: -.022 - .042 * np.sin(PI * u * .92) + .075 * u ** 2)
HIND0 = _wing(-.012, .122, lambda u: .004 - .028 * u + .030 * np.sin(PI * u), lambda u: -.026 - .050 * u - .056 * np.sin(PI * u))
FORE = FORE0.xf(Sc(1.22, 1, 1.3)); HIND = HIND0.xf(Sc(1.22, 1, 1.3))
FOREL = FORE.xf(Sc(-1, 1, 1)); HINDL = HIND.xf(Sc(-1, 1, 1))
def _mbody():
    thor = ellipsoid(.024, .023, .034, 24, 18)
    abd = tube([(0, -.002, -.025), (0, -.008, -.055), (0, -.013, -.085), (0, -.018, -.112)], [.021, .022, .017, .006], 18, n=28)
    seg = .72 + .28 * (np.sin(abd.P[:, 2] * 330) > -.35)
    C_ = np.ones((len(abd.P), 4), np.float32); C_[:, :3] *= seg[:, None]; abd.C = np.ascontiguousarray(C_, np.float32)
    head = ellipsoid(.017, .016, .016, 18, 14).xf(T(0, .002, .042))
    body = merge([thor, abd, head])
    r = rng(12); hairs = []
    for i in range(1100):
        d = nz(r.normal(0, 1, 3)); part = r.random()
        if part < .62: p = d * [.022, .021, .032]
        elif part < .78: p = d * [.016, .015, .015] + [0, .002, .042]
        else: p = d * [.019, .018, .045] + [0, -.010, -.065]
        d2 = nz(d + [0, 0, -.6])
        hairs.append(tube([p, p + d2 * .0045, p + d2 * .0085], [.00065, .00045, .0002], 3, caps=False))
    eyes = merge([ellipsoid(.0095, .0095, .0095, 14, 10).xf(T(sg * .014, .003, .047)) for sg in (-1, 1)])
    ant = []
    for sg in (-1, 1):
        pts = catmull(np.array([(sg * .008, .014, .052), (sg * .024, .040, .072), (sg * .045, .056, .096), (sg * .066, .058, .118)], float), 26)
        ant.append(tube(pts, [.0022, .0016, .001], 6))
        for k in range(3, 24, 1):
            tg = nz(pts[k + 1] - pts[k - 1]); side = nz(np.cross(tg, [0, 1, 0]))
            ln = .011 * math.sin(PI * k / 25) + .003
            for s2 in (-1, 1): ant.append(tube([pts[k], pts[k] + side * s2 * ln + tg * ln * .4], [.0008, .0004], 4, caps=False))
    legs = []
    for sg in (-1, 1):
        for zz, dz in ((.022, .035), (.0, .004), (-.022, -.035)):
            legs.append(tube([(sg * .014, -.014, zz), (sg * .040, -.018, zz + dz * .6), (sg * .046, -.050, zz + dz), (sg * .058, -.056, zz + dz * 1.25)], [.004, .0033, .0026, .002], 6, n=14))
    return body, merge(hairs), eyes, merge(ant), merge(legs)
MBODY, MHAIR, MEYE, MANT, MLEG = _mbody()

def moth(F, pos, head=(0, 0, 1), flap=0., up=(0, 1, 0), s=1.6, glow=0., seed=0):
    """pos: tam than; head: huong dau; flap: goc canh (rad, duong = gio len)"""
    f = nz(np.array(head, float)); u = np.array(up, float); u = nz(u - f * np.dot(u, f))
    r = np.cross(u, f)
    m = I(); m[:3, 0] = r * s; m[:3, 1] = u * s; m[:3, 2] = f * s; m[:3, 3] = pos
    F.add(MBODY, 'mothbody', m, seed=seed * .1 % 1); F.add(MHAIR, 'mothfur', m, cast=False, seed=seed * .3 % 1)
    F.add(MEYE, 'motheye', m, cast=False); F.add(MANT, 'mothleg', m, cast=False); F.add(MLEG, 'mothleg', m)
    for sg, fo, hi in ((1, FORE, HIND), (-1, FOREL, HINDL)):
        F.add(fo, 'wingF', M(m, T(sg * .008, .012, 0), Rz(sg * flap), T(-sg * .008, 0, 0)), two=True, seed=seed * .1 % 1)
        F.add(hi, 'wingH', M(m, T(sg * .008, .008, 0), Rz(sg * flap * .82), T(-sg * .008, 0, 0)), two=True, seed=seed * .2 % 1)
    if glow > 0:
        c = (m @ np.array([0, .01, -.05, 1.]))[:3]
        F.soft(c, .045 * s, '#ffb347', .34 * glow, add=True, noise=0)

def flap(g, seed=0, hz=7.0, amp=.75, mid=.22):
    return mid + amp * math.sin(g * 2 * PI * hz + seed * 1.7)

def swarm(F, g, c, n=5, rad=.75, s=1.45, spd=1.0, gather=1., seed=0, glow=.6, away=None, hz=4.4, yk=.42):
    """dan ngai bay quanh diem c. gather 0..1: tu xa bay vao. away: vector bay di (0..1, nhan voi khoang)"""
    r = rng(seed + 20).random((n, 6))
    for i in range(n):
        def p(tt):
            a = r[i, 0] * 6.283 + i * 6.283 / n + tt * spd * (1.1 + .5 * r[i, 1]) * (1 if i % 3 else -1)
            rr = rad * (.82 + .36 * r[i, 2]) * (1 + (1 - gather) * 2.6)
            return np.array([c[0] + math.cos(a) * rr, c[1] + (r[i, 3] - .5) * rad * 2 * yk + math.sin(tt * 2.6 + i * 2) * .07 + (1 - gather) * (.6 + r[i, 4]), c[2] + math.sin(a) * rr * .62])
        q = p(g); q2 = p(g + .05)
        if away is not None: q = q + np.asarray(away, float) * (1 + r[i, 4]); q2 = q2 + np.asarray(away, float) * (1 + r[i, 4])
        d = q2 - q; d = nz(np.array([d[0], d[1] * .4, d[2]]))
        moth(F, q, head=d, flap=flap(g, i * 3 + seed, hz + r[i, 5]), up=(0, 1, .12), s=s * (.85 + .3 * r[i, 5]), glow=glow, seed=i + seed)

# ================= DAO CU =================
def _page_img(seed, title):
    im = Image.new('RGB', (512, 660), '#f3e8cc'); d = ImageDraw.Draw(im); r = np.random.default_rng(seed)
    if title: d.text((256, 70), title, font=FONT(46, 'Black'), fill='#7a2418', anchor='mm')
    y = 130 if title else 50
    while y < 610:
        x = 44
        while x < 450:
            w = int(r.integers(22, 70)); w = min(w, 468 - x)
            d.rounded_rectangle([x, y, x + w, y + 11], radius=5, fill='#4a3a30'); x += w + 14
        y += 38
    return im
mat('pageL', 6, '#ffffff', rough=.8, spec=.04, bump=.15, tex=texture('pageL', _page_img(1, 'BÀI HỌC')))
mat('pageR', 6, '#ffffff', rough=.8, spec=.04, bump=.15, tex=texture('pageR', _page_img(2, '')))
def _page(sg):
    def f(U, V):
        x = U * .30; y = .030 * np.sin(PI * np.clip(U * 1.15, 0, 1)) * (1 - .3 * U) + .012 * (1 - U)
        return np.stack([sg * x if sg > 0 else -(.30 - x) if False else sg * x, y, (.5 - V) * .40], -1)
    m = surf(f, 21, 3, wrap=False)
    if m.N[:, 1].mean() < 0: m.N = -m.N
    if sg < 0:
        uv = m.UV.copy(); uv[:, 0] = 1 - uv[:, 0]; m.UV = np.ascontiguousarray(uv, np.float32)
    return m
PGL, PGR = _page(-1), _page(1)
COVER = rbox(.66, .022, .43, .008)
BLOCKP = rbox(.30, .020, .40, .004)
def book_open(F, m, close=0.):
    """sach mo; close 0..1 gap lai"""
    if close < .99:
        a = close * 1.45
        for sg, pg, mt in ((-1, PGL, 'pageL'), (1, PGR, 'pageR')):
            hm = M(m, Rz(sg * a))
            F.add(rbox_half, 'cover_red', M(hm, T(sg * .165, -.004, 0)))
            F.add(BLOCKP, 'paperedge', M(hm, T(sg * .152, .008, 0)))
            F.add(pg, mt, M(hm, T(sg * .002, .020, 0)), two=True, cast=False)
    else:
        for sg in (-1, 1): F.add(rbox_half, 'cover_red', Sc(0)); F.add(BLOCKP, 'paperedge', Sc(0)); F.add(PGL, 'pageL', Sc(0))
    if close >= .99:
        F.add(COVER_C, 'cover_red', M(m, T(.15, .030, 0))); F.add(PAGES_C, 'paperedge', M(m, T(.155, .030, 0)))
    else: F.add(COVER_C, 'cover_red', Sc(0)); F.add(PAGES_C, 'paperedge', Sc(0))
rbox_half = rbox(.33, .020, .43, .008)
COVER_C = merge([rbox(.34, .018, .44, .007).xf(T(0, .028, 0)), rbox(.34, .018, .44, .007).xf(T(0, -.028, 0)), rbox(.02, .074, .44, .008).xf(T(-.165, 0, 0))])
PAGES_C = rbox(.315, .042, .42, .004)
def books(F, m, n=3, static=False):
    r = rng(17)
    for i in range(n):
        mm = M(m, T(r.normal(0, .02), .040 + i * .078, r.normal(0, .02)), Ry(r.normal(0, .22)))
        F.add(COVER_C, ('cover_blue', 'cover_green', 'cover_red')[i % 3], mm, static=static); F.add(PAGES_C, 'paperedge', M(mm, T(.012, 0, 0)), static=static)

TORCH = merge([lathe([(.001, -.20), (.052, -.19), (.055, -.17), (.052, .08), (.058, .10), (.092, .155), (.096, .20), (.084, .205), (.080, .19)], 32), tube([(0, -.06, .055), (0, .01, .058)], .014, 8)])
TORCHRING = merge([_ring(.094, .185, .011), _ring(.056, -.15, .008), _ring(.057, .09, .008)])
LENS = lathe([(.001, .200), (.040, .197), (.080, .19)], 32)
def torch(F, pos, aim, on=1., s=1.0, beam=True, light=True):
    """den pin: pos = tam than, aim = diem chieu toi"""
    pos = np.asarray(pos, float); aim = np.asarray(aim, float); d = nz(aim - pos)
    x = nz(np.cross(d, [0, 0, 1.]) if abs(d[2]) < .9 else np.cross(d, [1., 0, 0])); z = np.cross(x, d)
    m = I(); m[:3, 0] = x * s; m[:3, 1] = d * s; m[:3, 2] = z * s; m[:3, 3] = pos
    F.add(TORCH, 'torchbody', m); F.add(TORCHRING, 'trim', m, cast=False)
    F.add(LENS, 'lens' if on > .05 else 'tin', m, cast=False)
    mouth = pos + d * .21 * s; L = np.linalg.norm(aim - mouth)
    if on > .02 and beam:
        for i in range(26):
            k = (i + .5) / 26
            F.soft(mouth + d * L * k, .05 + .24 * k, '#cfe6ff', .032 * on * (1 - .55 * k), add=True, noise=.25, seed=i * .21)
        F.soft(mouth, .09, '#ffffff', .55 * on, add=True, noise=0)
    else:
        for i in range(27): F.soft((0, -9, 0), 0, '#ffffff', 0)
    if light and on > .02:
        p = aim - d * .55
        F.pts.append((p[0], p[1], p[2] + .15, .75 * on, 1.0 * on, 1.35 * on, .65))

MSTICK = rbox(.024, .34, .024, .006)
MHEAD = ellipsoid(.028, .040, .028, 16, 12)
def _box_img():
    im = Image.new('RGB', (512, 300), '#e8c24a'); d = ImageDraw.Draw(im); d.rectangle([14, 14, 498, 286], outline='#8a1c10', width=14)
    d.text((256, 150), 'DIÊM', font=FONT(130, 'Black'), fill='#8a1c10', anchor='mm'); return im
mat('boxlabel', 6, '#ffffff', rough=.6, spec=.2, bump=.15, tex=texture('boxlabel', _box_img()))
MBOX = rbox(.22, .13, .08, .006)
MBOXL = quad(.20, .11, 4)
MSTRIP = rbox(.20, .09, .004, .001)
def matchbox(F, m):
    F.add(MBOX, 'cover_blue', m); F.add(MBOXL, 'boxlabel', M(m, T(0, 0, .0415)), cast=False); F.add(MSTRIP, 'char', M(m, T(0, 0, -.042)), cast=False)
def match(F, base, direc, burnt=0.):
    base = np.asarray(base, float); d = nz(np.asarray(direc, float)); tip = base + d * .34
    m = align_y(base, tip, 1.);
    x = nz(np.cross(d, [0, 0, 1.]) if abs(d[2]) < .9 else np.cross(d, [1., 0, 0])); z = np.cross(x, d)
    mm = I(); mm[:3, 0] = x; mm[:3, 1] = d; mm[:3, 2] = z; mm[:3, 3] = (base + tip) / 2
    F.add(MSTICK, 'matchstick', mm)
    hm = mm.copy(); hm[:3, 3] = tip
    F.add(MHEAD, 'matchhead' if burnt < .5 else 'char', hm)
    return tip

def fire(F, pos, g, k=1., s=1.):
    """ngon lua dung: nhieu hat cong sang hinh giot"""
    if k <= .01:
        for i in range(22): F.soft((0, -9, 0), 0, '#ffffff', 0)
        return
    p = np.asarray(pos, float)
    for i in range(16):
        u = (g * 2.4 + i / 16) % 1
        sway = math.sin(g * 13 + i * 2.2) * .016 * u * s
        col = '#fff2b0' if u < .22 else '#ffb42c' if u < .55 else '#ff5a10'
        F.soft((p[0] + sway, p[1] + (.015 + u * .20 * s * k), p[2] + .02), (.055 * (1 - u * .75) + .006) * s * k, col, .50 * (1 - u) ** .7, add=True, noise=.55, seed=i * .29)
    F.soft((p[0], p[1] + .05 * s, p[2] + .03), .030 * s * k, '#ffffff', .8, add=True, noise=0)
    F.soft((p[0], p[1] + .07 * s, p[2]), .28 * s * k, '#ff8a20', .09 * k, add=True, noise=0)
    for i in range(4): F.soft((0, -9, 0), 0, '#ffffff', 0)
    F.pts.append((p[0], p[1] + .10, p[2] + .18, 2.2 * k, 1.25 * k, .45 * k, .75 * s))

def sparks(F, t, t0, c, n=26, seed=3, spd=1.6, life=.55, col='#ffd060'):
    r = rng(seed).random((n, 4)); u = t - t0
    for i in range(n):
        L = life * (.5 + .5 * r[i, 3])
        if 0 < u < L:
            a = r[i, 0] * 6.283; el = r[i, 1] * 1.8 - .4; v = spd * (.4 + r[i, 2])
            d = (1 - math.exp(-4 * u)) / 4
            p = (c[0] + math.cos(a) * v * d, c[1] + el * v * d - 1.6 * u * u, c[2] + math.sin(a) * v * d * .5 + .05)
            F.soft(p, .016 * (1 - u / L) + .004, col, 1 - (u / L) ** 2, add=True, noise=0)
        else: F.soft((0, -9, 0), 0, '#ffffff', 0)

def tag(F, pos, lines, key_, w=.62, h=.30, rot=0., s=1., cord=True, dark=False, big=None):
    """the go treo: chi dung vat that de ghi so"""
    m = M(T(pos), Rz(rot), Sc(s if s > 0 else 0))
    if dark: board(F, m, key_, lines, w, h, bg='#7c1a12', fg='#ffe6a8', border=True, frame='capwood', weights=big)
    else: board(F, m, key_, lines, w, h, bg='#f4e4bc', fg='#7a1d12', border=True, frame='capwood', weights=big)
    if cord:
        for sg in (-1, 1):
            a = (m @ np.array([sg * w * .32, h / 2 + .03, 0, 1.]))[:3]
            F.add(CORD, 'twine', align_y(a, a + np.array([-sg * w * .06, 1.6, 0]), .55), cast=False)

# ---------------- dong ho bao thuc ----------------
def _face_img():
    im = Image.new('RGB', (512, 512), '#f6ecd0'); d = ImageDraw.Draw(im)
    for i in range(60):
        a = i / 60 * 2 * PI; r0 = 205 if i % 5 else 186
        d.line([(256 + math.sin(a) * r0, 256 - math.cos(a) * r0), (256 + math.sin(a) * 228, 256 - math.cos(a) * 228)], fill='#2a1a10', width=4 if i % 5 else 11)
    for i in range(1, 13):
        a = i / 12 * 2 * PI
        d.text((256 + math.sin(a) * 150, 256 - math.cos(a) * 150), str(i), font=FONT(46, 'Black'), fill='#2a1a10', anchor='mm')
    return im
mat('clockface', 6, '#ffffff', rough=.4, spec=.3, bump=.05, tex=texture('clockface', _face_img()), emis=.12)
def _disc(r, n=64):
    def f(U, V):
        a = U * 2 * PI; q = 1 - V
        return np.stack([r * q * np.sin(a), r * q * np.cos(a), np.zeros_like(a)], -1)
    m = surf(f, n, 6); m.N[:] = (0, 0, 1)
    uv = np.stack([m.P[:, 0] / (2 * r) + .5, m.P[:, 1] / (2 * r) + .5], 1); m.UV = np.ascontiguousarray(uv, np.float32)
    return m
FACE = _disc(.25)
CASE = lathe([(.001, -.09), (.25, -.085), (.295, -.06), (.30, .04), (.275, .065), (.255, .06), (.25, .03)], 56).xf(Rx(PI / 2))
BELL = lathe([(.11, 0), (.105, .04), (.075, .085), (.03, .10), (.001, .103)], 32)
HAND_H = rbox(.022, .13, .012, .005).xf(T(0, .055, 0)); HAND_M = rbox(.015, .19, .012, .004).xf(T(0, .085, 0))
FOOT = tube([(0, 0, 0), (0, .03, 0), (0, .09, 0)], [.022, .018, .015], 8)
def alarm(F, m, minutes, ring=0., g=0.):
    """dong ho bao thuc: minutes = so phut tren mat"""
    m = M(m, Rz(math.sin(g * 70) * .06 * ring))
    F.add(CASE, 'cover_red', m); F.add(FACE, 'clockface', M(m, T(0, 0, .036)), cast=False)
    for sg in (-1, 1):
        F.add(BELL, 'trim', M(m, T(sg * .17, .255, -.01), Rz(-sg * .6)))
        F.add(FOOT, 'trim', M(m, T(sg * .16, -.34, -.02), Rz(-sg * .45)))
    F.add(BALL, 'trim', M(m, T(0, .355, 0), Sc(.03)))
    F.add(HAND_H, 'char', M(m, T(0, 0, .05), Rz(-(10 + minutes / 60) / 12 * 2 * PI)), cast=False)
    F.add(HAND_M, 'char', M(m, T(0, 0, .065), Rz(-(minutes % 60) / 60 * 2 * PI)), cast=False)
    F.add(BALL, 'trim', M(m, T(0, 0, .072), Sc(.024)), cast=False)

# ================= SAN NHA CO BAN DEM =================
FLOORN = heightfield(-6, 6, -2.75, 5.5, 220, 160)
def _wall(x0, x1, y0, y1, z, step=.08):
    nu = max(2, int((x1 - x0) / step) + 1); nv = max(2, int((y1 - y0) / step) + 1)
    return surf(lambda U, V: np.stack([x0 + (x1 - x0) * U, y0 + (y1 - y0) * V, np.full(U.shape, z)], -1), nu, nv, wrap=False)
WZ = -2.75
WALLN = _wall(-5, 5, .5, 4.4, WZ); WALLLO = _wall(-5, 5, 0, .5, WZ + .012, .05)
LEDGE = rbox(10, .045, .07, .012)
def _door():
    w, h = .56, 1.95
    ms = [rbox(w, h, .05, .008)]
    for k in range(4): ms.append(rbox(w / 4 - .02, h - .1, .025, .008).xf(T(-w / 2 + w / 8 + k * w / 4, 0, .035)))
    for yy in (-.72, -.1, .62): ms.append(rbox(w - .03, .09, .03, .008).xf(T(0, yy, .055)))
    return merge(ms)
DOORN = _door()
STUDS = merge([ellipsoid(.022, .022, .016, 10, 8).xf(T(x, yy, .075)) for x in (-.18, -.06, .06, .18) for yy in (-.72, -.1, .62)])
DFRAME = merge([rbox(1.38, .11, .14, .012).xf(T(0, 2.06, 0)), rbox(.11, 2.06, .14, .012).xf(T(-.63, 1.03, 0)), rbox(.11, 2.06, .14, .012).xf(T(.63, 1.03, 0)), rbox(1.5, .09, .24, .012).xf(T(0, .02, .05))])
def _window():
    fr = [rbox(.92, .08, .12, .012).xf(T(0, .50, 0)), rbox(1.0, .09, .18, .012).xf(T(0, -.50, .03)), rbox(.08, 1.0, .12, .012).xf(T(-.44, 0, 0)), rbox(.08, 1.0, .12, .012).xf(T(.44, 0, 0))]
    bars = [tube([(x, -.47, .03), (x, .47, .03)], .022, 8, caps=False) for x in np.linspace(-.29, .29, 5)] + [rbox(.84, .035, .03, .006).xf(T(0, .16, .03))]
    return merge(fr), merge(bars)
WFR, WBR = _window()
WPANE = _wall(-.42, .42, -.47, .47, 0, .1)
def _roof():
    """mai ngoi am duong: hang ong ngoi doc theo doc mai, dua ra truoc tuong"""
    tiles, ridges, caps = [], [], []
    n = 34
    for i in range(n):
        x = -4.0 + i * 8.0 / (n - 1)
        for k in range(5):
            z0 = k * .15; y0 = .20 - k * .058
            ridges.append(tube([(x, y0 + .05, z0), (x, y0 - .012, z0 + .19)], [.052, .062], 12, caps=False))
            tiles.append(tube([(x + .117, y0 - .005, z0), (x + .117, y0 - .06, z0 + .19)], [.050, .058], 10, caps=False))
        caps.append(ellipsoid(.062, .062, .025, 14, 10).xf(T(x, -.09, .79)))
    board_ = rbox(8.2, .06, .80, .01).xf(M(T(0, -.03, .36), Rx(.37)))
    raf = [rbox(.09, .10, .82, .012).xf(M(T(x, -.12, .34), Rx(.37))) for x in np.linspace(-3.8, 3.8, 15)]
    return merge(ridges), merge(tiles + [board_]), merge(caps), merge(raf)
ROOFA, ROOFB, ROOFC, RAFT = _roof()
def _bougain(seed, n_leaf, n_fl):
    r = rng(seed); leaves, flw, stems = [], [], []
    lf = _leafblade(1., .62, .25)
    for k in range(9):
        x = r.normal(0, .25); L = .25 + .75 * r.random() ** 1.5
        pts = [(x, 0, 0), (x + r.normal(0, .08), -L * .4, r.normal(0, .08) + .08), (x + r.normal(0, .15), -L * .75, r.normal(0, .1) + .12), (x + r.normal(0, .2), -L, .10)]
        cur = catmull(np.array(pts, float), 24); stems.append(tube(cur, [.014, .007, .003], 5))
        for j in range(int(n_leaf / 9)):
            p = cur[int(r.random() * 23.9)] + r.normal(0, .07, 3)
            leaves.append(lf.xf(M(T(p), Ry(r.normal(0, 1.2)), Rz(r.random() * 6.28), Rx(r.normal(.2, .5)), Sc(.075 + .05 * r.random()))))
        for c in range(int(n_fl / 9 / 3)):
            p = cur[int(6 + r.random() * 17.9)] + r.normal(0, .06, 3) + [0, 0, .03]
            a0 = r.random() * 6.28
            for q in range(3):
                flw.append(lf.xf(M(T(p), Ry(r.normal(0, .5)), Rz(a0 + q * 2.09), Rx(.35), Sc(.055 + .02 * r.random()))))
    return merge(leaves), merge(flw), merge(stems)
BOUG = [_bougain(41, 420, 320), _bougain(77, 260, 190)]
def _pot_plant(seed):
    r = rng(seed); lf = _leafblade(1., .34, .55); ms = []
    for i in range(70):
        a = r.random() * 6.283; el = r.random()
        ms.append(lf.xf(M(T(math.cos(a) * .05 * r.random(), .40 + el * .06, math.sin(a) * .05), Ry(a), Rx(.25 + r.random() * 1.0), Sc(.20 + .22 * r.random()))))
    return merge(ms)
PLANTS = [_pot_plant(s) for s in (5, 6)]
BIGPOT = lathe([(0, 0), (.13, 0), (.17, .04), (.22, .18), (.24, .36), (.22, .40), (.26, .42), (.255, .455), (.21, .455), (.20, .40), (.001, .39)], 40)
MOON = ellipsoid(1, 1, 1, 32, 24)
BENCH = merge([rbox(1.15, .07, .44, .014).xf(T(0, .46, 0))] + [rbox(.07, .44, .07, .012).xf(T(sx * .50, .22, sz * .15)) for sx in (-1, 1) for sz in (-1, 1)] + [rbox(.98, .04, .03, .006).xf(T(0, .20, sz * .15)) for sz in (-1, 1)])
CUP = lathe([(0, 0), (.035, 0), (.038, .012), (.058, .03), (.062, .09), (.054, .09), (.05, .032), (.001, .022)], 32)

NIGHT = dict(sun=(-.42, .72, .56), sunc=(.20, .40, 1.00), sky=(.050, .075, .20), gnd=(.035, .024, .030), filld=(.75, .3, -.5), fillc=(.16, .22, .62),
             exposure=1.00, sat=1.02, vig=.46, bloom=.34, warm=.0, soft=.09, contrast=.16, lift=.014, skyt=(.008, .014, .050), skyh=(.045, .070, .17), clouds=.35, fog=0., refl=0, bong_den=6)

def court(F, g, side=True, bench=True, strings=True, plants=True, light=1., fireflies=1.):
    F.env = dict(NIGHT, ngoai=1)
    F.add(FLOORN, 'tile', static=True, cast=False)
    F.add(WALLN, 'ochre', static=True, cast=False); F.add(WALLLO, 'ochrelow', static=True, cast=False)
    F.add(LEDGE, 'ochrelow', T(0, .50, WZ + .02), static=True, cast=False)
    # cua go ben trai
    dm = T(-.92, 0, WZ + .06)
    F.add(DFRAME, 'beam', dm, static=True)
    for sg in (-1, 1):
        F.add(DOORN, 'doorwood', M(dm, T(sg * .29, 1.02, -.01)), static=True, cast=False)
        F.add(STUDS, 'trim', M(dm, T(sg * .29, 1.02, -.01)), static=True, cast=False)
    # cua so sang den ben phai
    wm = T(.98, 1.48, WZ + .07)
    F.add(WPANE, 'winglow', M(wm, T(0, 0, -.05)), static=True, cast=False)
    F.add(WFR, 'beam', wm, static=True); F.add(WBR, 'beam', wm, static=True, cast=False)
    F.pts.append((.98, 1.45, WZ + .65, .24 * light, .12 * light, .04 * light, .7))
    # mai
    rm = T(0, 2.90, WZ - .02)
    F.add(ROOFA, 'rooft', rm, static=True, seed=.2); F.add(ROOFB, 'roofg', rm, static=True, seed=.5); F.add(ROOFC, 'rooft', rm, static=True, cast=False); F.add(RAFT, 'beam', rm, static=True)
    # hoa giay ru
    for k, (x, y, z, s) in enumerate(((-1.72, 2.86, -1.92, 1.05), (1.80, 2.92, -2.0, .9), (-.35, 3.02, -2.0, .55))):
        lv, fl, st = BOUG[k % 2]; sw = Rz(math.sin(g * .9 + k * 2) * .016)
        bm = M(T(x, y, z), sw, Sc(s))
        F.add(lv, 'plant', bm, two=True, seed=.3, cast=False); F.add(fl, 'pink', bm, two=True, seed=.7, cast=False); F.add(st, 'beam', bm, cast=False)
    if strings:
        for x, y, z, s, kind, sd in ((-1.25, 2.42, -1.95, .34, 'r', 1), (-.55, 2.55, -2.3, .30, 'o', 2), (.30, 2.47, -2.05, .36, 'r', 3), (1.02, 2.56, -2.35, .28, 'g', 4), (1.55, 2.34, -1.9, .32, 'o', 5), (-1.9, 2.2, -1.5, .28, 'p', 6)):
            bg_lantern(F, x, y, z, s, kind, g, light, sd)
        F.pts.append((-1.0, 2.2, -1.9, .50 * light, .14 * light, .06 * light, .7)); F.pts.append((.8, 2.25, -2.0, .50 * light, .24 * light, .06 * light, .7))
    if plants:
        for k, (x, z, s) in enumerate(((-1.55, -1.75, 1.15), (1.62, -1.9, 1.0), (1.95, -1.15, .75))):
            pm = M(T(x, 0, z), Sc(s))
            F.add(BIGPOT, 'potclay', pm, static=True)
            F.add(PLANTS[k % 2], 'plant', M(pm, Rz(math.sin(g * 1.4 + k) * .012)), two=True, seed=k * .31)
    if bench:
        bm = T(.95, 0, -2.25)
        F.add(BENCH, 'beam', bm, static=True)
        books(F, M(bm, T(-.22, .495, 0)), 3, static=True)
        F.add(POT, 'glazegreen', M(bm, T(.22, .495, -.02), Sc(.55)), static=True); F.add(CUP, 'porcelain', M(bm, T(.44, .495, .08)), static=True)
    else:
        F.add(BENCH, 'beam', Sc(0), static=True)
    # trang
    F.add(MOON, 'moon', M(T(2.6, 7.2, -16), Sc(.55)), cast=False)
    # dom dom
    r = rng(91).random((16, 5))
    for i in range(16):
        p = (-1.7 + 3.4 * r[i, 0] + math.sin(g * .5 + i) * .14, .25 + 2.0 * r[i, 1] + math.sin(g * .8 + i * 2) * .09, -2.4 + 2.2 * r[i, 2])
        tw = max(0, math.sin(g * (1.3 + r[i, 3]) + i * 2.6))
        F.soft(p, .011 + .008 * r[i, 4], '#d8ff90', .8 * tw * fireflies, add=True, noise=0)
        F.soft(p, .06, '#a8e060', .07 * tw * fireflies, add=True, noise=0)
    F.shadow = (0, .5, -.3, 3.3)
