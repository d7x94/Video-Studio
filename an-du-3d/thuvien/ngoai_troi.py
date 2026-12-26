"""Vat ngoai troi dung chung: nguoi lam thuoc do, nuoc ngap, rai nhieu vat khong thanh luoi.
  nguoi(F, x, z, y, cao, ...)          nguoi doi non la, khong mat: dung canh vat de cho thay do cao, ti le
  nuoc_ngap(F, t, x0, x1, z0, z1, y)   mat nuoc gon song, vong song quanh vat ngap, la troi
  rai(n, x0, x1, z0, z1, gap, seed)    vi tri, huong, co cho n vat: xo lech, khong de len nhau
Dung: from ngoai_troi import * sau from kit import *."""
import math
import numpy as np
from lib import *  # noqa: F401,F403 (mat, lathe, tube, ellipsoid, M, T...)

PI = math.pi
mat('nt_da', 0, '#c98d63', '#a86f49', rough=.75, spec=.15, bump=.15)
mat('nt_non', 0, '#e6cf96', '#c2a466', rough=.6, spec=.2, scale=40, bump=.5)
mat('nt_vien', 0, '#8a6a34', rough=.6, spec=.2)
mat('nt_quan', 0, '#35302c', '#221f1c', rough=.9, spec=.05, scale=30, bump=.3)
mat('nt_dep', 6, '#1f5fb0', rough=.35, spec=.5, bump=0)
for _k, _c in (('do', '#b8362b'), ('xanh', '#2f6f9e'), ('luc', '#3f7a4a'), ('nau', '#8a5a44')):
    mat('nt_ao_' + _k, 0, _c, rough=.9, spec=.05, scale=30, bump=.3)

# nguoi cao 1.0 (chan o y = 0): than ao rong o vai, hai ong quan, tay tron, non la che dau
_THAN = lathe([(0, .385), (.092, .39), (.105, .42), (.088, .53), (.098, .66), (.108, .72), (.085, .765), (.032, .79), (0, .795)], 32, n=40).xf(Sc(1, 1, .68))
_CO = lathe([(.028, .77), (.026, .83)], 20)
_DAU = ellipsoid(.068, .078, .068, 28, 18).xf(T(0, .865, 0))
_NON = lathe([(.0, 1.0), (.012, .995), (.175, .888), (.182, .878), (.170, .878), (.0, .965)], 48)
_QUAI = tube([(-.072, .895, .01), (-.05, .835, .045), (0, .79, .062), (.05, .835, .045), (.072, .895, .01)], .004, 8, n=24)
_VIENNON = tube([(math.sin(a) * .179, .882, math.cos(a) * .179) for a in np.linspace(0, 2 * PI, 49)], .004, 6, caps=False)
_CHAN = [tube([(s * .048, .41, 0), (s * .052, .22, .004), (s * .054, .035, 0)], [.050, .040, .030], 14, n=16) for s in (-1, 1)]
_DEP = [ellipsoid(.036, .020, .062, 18, 10).xf(T(s * .056, .020, .018)) for s in (-1, 1)]
_TAY = dict(xuoi=((.125, .57, .008), (.14, .41, .03)), gio=((.19, .66, .02), (.22, .80, .05)),
            chi=((.20, .66, .03), (.33, .69, .06)), ngang=((.15, .58, .08), (.02, .57, .13)))
_CACHE = {}

def _tay(s, dang):
    g = (s, dang)
    if g not in _CACHE:
        kh, bt = _TAY[dang]; vai = (s * .098, .715, 0); khuyu = (s * kh[0], kh[1], kh[2]); ban = (s * bt[0], bt[1], bt[2])
        _CACHE[g] = (tube([vai, khuyu, ban], [.033, .024, .018], 12, n=18), ellipsoid(.022, .028, .018, 14, 10).xf(T(ban)))
    return _CACHE[g]

def nguoi(F, x, z, y=0., cao=1., yaw=0., t=0., ao='do', tay=('xuoi', 'xuoi'), nghieng=0.):
    """nguoi doi non la, chan o y, dinh non o y + cao. tay = (trai, phai) tren man hinh: 'xuoi', 'gio', 'chi', 'ngang'.
    Non che gan het dau: khong co mat (dung kieu cua skill). Tu tho nhe theo t."""
    tho = math.sin(t * 2.3) * .006
    m = M(T(x, y, z), Ry(yaw), Sc(cao)); than = M(m, T(0, .39, 0), Rz(nghieng + math.sin(t * 1.3) * .012), T(0, -.39 + tho, 0))
    for c in _CHAN: F.add(c, 'nt_quan', m)
    for d in _DEP: F.add(d, 'nt_dep', m)
    F.add(_THAN, 'nt_ao_' + ao, than); F.add(_CO, 'nt_da', than); F.add(_DAU, 'nt_da', than)
    dau = M(than, T(0, .865, 0), Rx(.12), T(0, -.865, 0))  # non cup nhe ve truoc
    F.add(_NON, 'nt_non', dau, two=True); F.add(_VIENNON, 'nt_vien', dau); F.add(_QUAI, 'nt_vien', dau)
    for s, dang in zip((-1, 1), tay):
        ong, ban = _tay(s, dang); F.add(ong, 'nt_ao_' + ao, than); F.add(ban, 'nt_da', than)

mat('nt_ngap', 6, '#6f8f7a', rough=.07, spec=1.0, bump=.12, scale=3)
mat('nt_bot', 6, '#dfeee4', rough=.4, spec=.4, bump=0, emis=.08)
mat('nt_la', 6, '#8a9a34', rough=.5, spec=.3, bump=.2)
_LA = ellipsoid(.045, .003, .022, 16, 8)
_VONG = tube([(math.cos(a), 0, math.sin(a)) for a in np.linspace(0, 2 * PI, 49)], .02, 6, caps=False)

def nuoc_ngap(F, t, x0, x1, z0, z1, y, quanh=(), la=14, day=.02, seed=5):
    """mat nuoc ngap (mau phu sa) tu x0..x1, z0 (xa) .. z1 (gan may), cao y; day: be day mep truoc de thay muc nuoc.
    quanh: [(x, z)] vat dang ngap (vong song lan ra). Vat chim duoi y tu bi nuoc che."""
    nx, nz_ = 90, 60; X, Z = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(z1, z0, nz_))
    q1, q2 = 17 * X + 11 * Z + 2.6 * t, -9 * X + 23 * Z + 3.4 * t
    Y = y + .0032 * np.sin(q1) + .0022 * np.sin(q2)
    N = np.stack([-(.0032 * 17 * np.cos(q1) - .0022 * 9 * np.cos(q2)), np.ones_like(X), -(.0032 * 11 * np.cos(q1) + .0022 * 23 * np.cos(q2))], -1).reshape(-1, 3)
    P = np.stack([X, Y, Z], -1).reshape(-1, 3); tri = gridT(nx, nz_)
    if np.cross(P[tri[0, 1]] - P[tri[0, 0]], P[tri[0, 2]] - P[tri[0, 0]])[1] < 0: tri = tri[:, ::-1]
    mt = Mesh(P, tri, nz(N), np.zeros((len(P), 2))); mt.dyn = True
    F.add(mt, 'nt_ngap', cast=False, noreflect=True)
    if day > 0:  # mep truoc: mot dai dung theo dung duong song
        top = P[:nx]; duoi = top - [0, day, 0]; Q = np.vstack([duoi, top]); tt = gridT(nx, 2)
        if np.cross(Q[tt[0, 1]] - Q[tt[0, 0]], Q[tt[0, 2]] - Q[tt[0, 0]])[2] < 0: tt = tt[:, ::-1]
        mm = Mesh(Q, tt, np.tile([0, 0, 1.], (len(Q), 1)), np.zeros((len(Q), 2))); mm.dyn = True
        F.add(mm, 'nt_ngap', cast=False, noreflect=True)
        F.add(tube(top + [0, .001, 0], .0022, 6, caps=False), 'nt_bot', cast=False, noreflect=True)
    for i, (vx, vz) in enumerate(quanh):
        for k in range(3):
            u = (t * .55 + k / 3 + i * .17) % 1.; r = .035 + .17 * u
            F.add(_VONG, 'nt_bot', M(T(vx, y + .006, vz), Sc(r, .25 * (1 - u) + .02, r)), cast=False, noreflect=True)
    for x, z, yw, s, i in rai(la, x0, x1, z0, z1, .09, seed):
        F.add(_LA, 'nt_la', M(T(x + .02 * math.sin(t * .7 + i), y + .006, z), Ry(yw + .25 * math.sin(t * .5 + i)), Sc(s)), cast=False, noreflect=True)

def rai(n, x0, x1, z0, z1, gap, seed=1):
    """[(x, z, yaw, co, thu tu)]: rai ngau nhien co dinh theo seed, hai vat cach nhau it nhat `gap`.
    Cho dam dong vat lap (ho, hop, cuc muoi): xo lech vi tri, huong, co de khong thanh luoi. Cho hep thi tra it hon n."""
    r = rng(seed); ds = []
    for _ in range(n * 40):
        if len(ds) >= n: break
        x = x0 + (x1 - x0) * r.random(); z = z0 + (z1 - z0) * r.random()
        if all((x - a) ** 2 + (z - b) ** 2 >= gap ** 2 for a, b, *_ in ds):
            ds.append((x, z, (r.random() - .5) * 1.2, .8 + .4 * r.random(), len(ds)))
    return ds
