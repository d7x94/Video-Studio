"""Mu bao hiem co tay chan (khong mat). Mat mu huong +z, dat tren mat duong y=0."""
import math, numpy as np
from lib import *
from dong_tac import chan
from vat_ly import khop, dich_tay, tron_khuyu
PI = math.pi

COLORS = ['#f4b913', '#b8382b', '#1f7a78', '#ece3cf', '#27426b', '#8aa878', '#d9879b', '#e7e9ee', '#73777f', '#d9601f', '#2a2c31',
          '#5a4a86', '#9fc3d8', '#8c2f45', '#3f6b3a', '#c9b08a', '#38618c', '#a85b3a', '#dcd2e8', '#6e2a22', '#4c8f9a', '#b9b3a6']
def paint(i):
    return mat(f'mu_{i}', 6, COLORS[i % len(COLORS)], rough=.14, spec=.85, bump=0)
for i in range(22): paint(i)
mat('mu_av', 6, '#19b6e8', rough=.12, spec=.9, bump=0)
mat('mu_trang', 6, '#f7f4ea', rough=.18, spec=.7, bump=0)
mat('mu_vien', 0, '#1c1a1c', '#141214', rough=.55, spec=.35, bump=.15)
mat('mu_lot', 0, '#2b2426', '#1a1517', rough=1, spec=0)
mat('mu_kinh', 6, '#0d1520', rough=.03, spec=1.0, bump=0)
mat('mu_quai', 0, '#2e2a2e', '#201c20', rough=.8, spec=.15)
mat('mu_da', 0, '#3a3038', '#2a2228', rough=.6, spec=.3, bump=.2)
mat('mu_tay', 0, '#f2ead8', '#ddd2bc', rough=.8, spec=.1, bump=.2)
mat('mu_giay', 0, '#4a2e22', '#35201a', rough=.45, spec=.4, bump=.2)
mat('mu_de', 0, '#e8e0cc', '#cfc5ad', rough=.7, spec=.15)
mat('den_tat', 6, '#7a0d0d', rough=.08, spec=.9, bump=0)
mat('den_do', 12, '#ff2313', emis=2.2)
mat('den_do2', 12, '#ff6a3a', emis=2.6)
mat('mu_kim', 5, '#d8dde2', '#aab2ba', rough=.25, spec=.8)
mat('den_xanh', 12, '#3affd0', emis=1.6)

RX, RY, RZ = .205, .228, .245
def _elmin(az):
    """mep duoi: cao o mat truoc (ho mat), thap o sau gay"""
    a = np.abs((az + PI) % (2 * PI) - PI)
    front = np.clip((1.25 - a) / .45, 0, 1); front = front * front * (3 - 2 * front)
    back = np.clip((a - 2.0) / .9, 0, 1)
    return -.20 + front * .72 - back * .16
def _P(az, el, k=1.0):
    ce = np.cos(el)
    zz = RZ * ce * np.cos(az)
    zz = np.where(zz < 0, zz * 1.06, zz)
    return np.stack([RX * k * ce * np.sin(az), RY * k * np.sin(el), zz * k], -1)
def _shell(k=1.0, flip=False, nu=64, nv=26):
    def f(U, V):
        az = U * 2 * PI; lo = _elmin(az); el = lo + (PI / 2 - lo) * V
        return _P(az, el, k)
    return surf(f, nu, nv, flip=flip)
SHELL = _shell(1.0)
LINER = _shell(.93, flip=True, nu=40, nv=14)
_az = np.linspace(0, 2 * PI, 90)
RIM = tube(_P(_az, _elmin(_az), .985), .014, 8, caps=False)
def _stripe(w):
    def f(U, V):
        # dai chay tu tran truoc qua dinh xuong gay
        t = .62 + V * (PI - .62 + .30)
        x = (U - .5) * w
        el = np.where(t <= PI / 2, t, PI - t); az = np.where(t <= PI / 2, 0.0, PI)
        c = np.cos(x / .2)
        P = _P(az, el, 1.012)
        P[..., 0] = x
        P[..., 1] *= c ** .7; P[..., 2] *= c ** .7
        return P
    return surf(f, 6, 48, wrap=False)
STRIPE = _stripe(.075)
def _visor(el0, el1, spread, k):
    def f(U, V):
        az = (U - .5) * 2 * spread
        lo = el0 + .05 * np.abs(az / spread) ** 2; el = lo + (el1 - lo) * V
        P = _P(az, el, k + .02 * (1 - V))
        return P
    return surf(f, 40, 14, wrap=False)
VISOR = _visor(.02, .56, 1.12, 1.045)
_va = np.linspace(-1.12, 1.12, 40)
VRIM = tube(_P(_va, .02 + .05 * (np.abs(_va) / 1.12) ** 2, 1.068), .009, 7)
VTOP = tube(_P(_va, np.full(40, .56), 1.052), .011, 7)
PIVOT = ellipsoid(.018, .03, .03, 14, 10)
def _chin(sg):
    pts = [(sg * .19, -.04, .02), (sg * .15, -.13, .09), (sg * .05, -.17, .12), (0, -.175, .125)]
    return tube(np.array(pts, float), .010, 7, n=14)
CHIN = merge([_chin(1), _chin(-1)])
BUCKLE = rbox(.045, .03, .022, .006)
LENS_BASE = ellipsoid(.064, .045, .022, 20, 12)
LENS = ellipsoid(.052, .033, .024, 20, 12)
SEG = tube([(0, 0, 0), (0, .5, 0), (0, 1, 0)], 1.0, 10, caps=False)
BALL = ellipsoid(1, 1, 1, 12, 9)
SHOE = ellipsoid(.052, .036, .082, 18, 12)
SOLE = ellipsoid(.056, .014, .088, 18, 8)
MITT = ellipsoid(.034, .04, .03, 14, 10)
THUMB = ellipsoid(.013, .024, .013, 8, 6)
ANT = tube([(0, 0, 0), (0, .09, -.02), (0, .17, -.05)], [.008, .006, .005], 8)

def _limb(F, a, b, r, m):
    F.add(SEG, m, align_y(a, b, r), recv=True)
    F.add(BALL, m, M(T(b), Sc(r)))

def _lerp(a, b, k): return np.array(a, float) * (1 - k) + np.array(b, float) * k

# vi tri ban tay (toa do than, sg = +1 tay trai cua mu = phia +x)
POSE = dict(
    chay=None,
    nghi=lambda sg: (sg * .265, -.10, .03),
    hong=lambda sg: (sg * .215, -.07, .02),
    hoang=lambda sg: (sg * .30, .25, .03),
    dau=lambda sg: (sg * .21, .17, .06),
    nhun=lambda sg: (sg * .31, .03, .08),
    do=lambda sg: (sg * .17, .04, .34),      # hai tay chia truoc: giu khoang
    chi=lambda sg: (.36, .15, .16) if sg > 0 else (-.23, -.09, .03),
    vay=lambda sg: (.30, .24, .04) if sg > 0 else (-.24, -.09, .03),
    reo=lambda sg: (sg * .27, .27, .02),
)

def mu(F, m, i=1, walk=0.0, run=1.0, brake=0.0, pose='chay', pose2=None, pk=0.0, hop=0.0, lean=0.0, tilt=0.0, sq=0.0,
       paint_=None, antenna=0.0, legh=.20, t=0.0, lights=True, scale=1.0, look=0.0, occ=True, chinh=None, tay=None):
    """tay: (tay ben -x, tay ben +x) diem can cham trong the gioi, moi ben None | (x, y, z) | (x, y, z, k 0..1): khuyu tu gap.
    m: ma tran dat chan (mat ve +z). walk: pha buoc (rad). run 0..1: do manh buoc chay. brake 0..1: den do sau gay.
    pose/pose2/pk: tron hai dang tay. Tra ve vi tri the gioi {c (tam mu), top, lamp}"""
    pm = paint_ or f'mu_{i % 22}'
    base = M(m, Sc(max(scale, 1e-3)))
    bob = abs(math.sin(walk)) * .030 * run
    cy = legh + .055 + bob + hop - sq * .05
    body = M(base, T(0, cy, 0), Ry(look), Rx(lean + .06 * run), Rz(tilt + math.sin(walk) * .05 * run), Sc(1 + sq * .45, 1 - sq, 1 + sq * .45))
    F.add(SHELL, pm, body); F.add(LINER, 'mu_lot', body, cast=False); F.add(RIM, 'mu_vien', body)
    F.add(STRIPE, 'mu_trang' if i % 3 != 2 else 'mu_vien', body, cast=False)
    F.add(VISOR, 'mu_kinh', body, two=True, cast=False); F.add(VRIM, 'mu_vien', body); F.add(VTOP, 'mu_vien', body)
    for sg in (-1, 1): F.add(PIVOT, 'mu_kim', M(body, T(sg * .212, .02, .075)))
    F.add(CHIN, 'mu_quai', body); F.add(BUCKLE, 'mu_kim', M(body, T(0, -.175, .132)))
    # den phanh
    on = brake > .35
    lm = M(body, T(0, -.045, -.262), Rx(-.12))
    F.add(LENS_BASE, 'mu_vien', lm)
    F.add(LENS, 'den_do' if on else 'den_tat', M(lm, T(0, 0, -.012), Sc(.95, .8, .7)), cast=False)
    lamp = (body @ np.array([0, -.045, -.30, 1.]))[:3]
    if on and lights:
        F.soft(tuple(lamp), .085 * scale, '#ff2a10', a=.20 * brake, add=True, noise=0)
        F.soft(tuple(lamp), .035 * scale, '#ff8a5a', a=.4 * brake, add=True, noise=0)
        if len(F.pts) < 18:
            p = (body @ np.array([0, -.10, -.40, 1.]))[:3]
            F.pts.append((*p, 1.1 * brake, .07 * brake, .03 * brake, .22))
    if antenna > 0:
        am = M(body, T(0, RY * .985, -.03), Sc(antenna))
        F.add(ANT, 'mu_kim', am)
        F.add(BALL, 'den_xanh', M(am, T(0, .18, -.053), Sc(.022 * (1 + .15 * math.sin(t * 9)))), cast=False)
    # chan
    for sg in (-1, 1):
        ph = walk + (0 if sg > 0 else PI)
        sw, up = chan(ph)
        foot = np.array([sg * .095, .034 + up * .075 * run + hop * .8, sw * .14 * run + .015])
        hipw = (body @ np.array([sg * .09, -.075, -.015, 1.]))
        hip = (np.linalg.inv(base) @ hipw)[:3]
        knee = (hip + foot) / 2 + np.array([sg * .006, .012, .050])
        for a, b, r in ((hip, knee, .027), (knee, foot + [0, .022, -.012], .023)):
            _limb(F, (base @ np.r_[a, 1])[:3], (base @ np.r_[b, 1])[:3], r * scale, 'mu_da')
        fm = M(base, T(foot), Ry(sg * .08), Rx(sw * .35 * run * (1 if up > 0 else .2)))
        F.add(SHOE, 'mu_giay', fm); F.add(SOLE, 'mu_de', M(fm, T(0, -.026, .002)))
    # tay
    hands = []
    for q, sg in enumerate((-1, 1)):
        sw = math.sin(walk + (PI if sg > 0 else 0))
        run_h = np.array([sg * .262, -.07 + .06 * max(0, sw) * run, sw * .16 * run + .02])
        def get(name):
            f = POSE.get(name); return run_h if f is None else np.array(f(sg), float)
        h = get(pose)
        if pose2 and pk > 0: h = _lerp(h, get(pose2), pk)
        if 'vay' in (pose, pose2) and sg > 0: h = h + [math.sin(t * 13) * .05 * (pk if pose2 == 'vay' else 1), 0, 0]
        sh = np.array([sg * .185, -.035, .0])
        el = (sh + h) / 2 + np.array([sg * .05, -.035, -.025])
        if tay is not None and (dich := dich_tay(tay[q], (body @ np.r_[h, 1])[:3])) is not None:
            cu = el; el, h = khop(sh, np.linalg.solve(body[:3, :3], dich - body[:3, 3]), .16, .16, (sg, -.6, -.3)); el = tron_khuyu(tay[q], cu, el)
        S_, E_, H_ = [(body @ np.r_[v, 1])[:3] for v in (sh, el, h)]
        _limb(F, S_, E_, .021 * scale, 'mu_da'); _limb(F, E_, H_, .019 * scale, 'mu_da')
        hm = M(body, T(h))
        F.add(MITT, 'mu_tay', hm); F.add(THUMB, 'mu_tay', M(hm, T(-sg * .028, .01, .012), Rz(sg * .6)))
        hands.append(H_)
    if occ: F.occ.append((base[0, 3], cy * scale, base[2, 3], .24 * scale))
    c = (body @ np.array([0, 0, 0, 1.]))[:3]
    if chinh: F.nhan_vat(chinh, c)  # ten nhan vat chinh, cho soi.py
    return dict(c=c, top=(body @ np.array([0, RY, 0, 1.]))[:3], lamp=lamp, body=body, hands=hands)

# ---------- nhan cong theo vo mu ----------
def _patch(azc, half, el0, el1):
    def f(U, V):
        az = azc + (U - .5) * 2 * half; el = el0 + (el1 - el0) * V
        return _P(az, el, 1.022)
    return surf(f, 16, 8, wrap=False)
PATCH = {'trai': _patch(PI / 2 + .15, .56, -.06, .50), 'phai': _patch(-PI / 2 - .15, .56, -.06, .50), 'sau': _patch(PI, .50, .16, .55)}
def label(F, body, key_, text, where=('trai', 'phai', 'sau'), bg='#fff8e6', fg='#c01f14', s=1.0):
    from assets import card
    m = card(key_, [text], 512, 260, bg=bg, fg=fg, border=fg)
    for w in where:
        F.add(PATCH[w], m, M(body, Sc(1 if s > 0 else 0)), cast=False)
