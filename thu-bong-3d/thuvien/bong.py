"""Thu bong 3D co long, mac ao, mat it net. Dung: from bong import * (sau from kit import *).
  B = Bong('trau', ao='gach', khan='den')            nhan vat; loai: trau, vit, heo; ao, khan: xem AO, KHAN; non=True doi non la
  B.ve(F, M(T(x, y, z), Ry(goc)), mat='tron', tay='xuoi', dau=(quay, gat, nghieng), sq=0, t=g)
  mat: MAT (ten kieu mat) hoac doi_mat(t, [(0, 'ngu'), (1.2, 'tron')]); tay: TAY, hoac doi_tay(t, [(0, 'xuoi'), (.5, 'gio')]), hoac (dich_trai, dich_phai) toa do trong than
Cao 1 don vi, chan o y = 0, mat nhin ve +z. Moi ham chi phu thuoc giay t."""
import math
import numpy as np
from PIL import Image, ImageDraw
from lib import *  # noqa: F401,F403
from vat_ly import khop

PI = math.pi
Y_DAU, CAO_DAU = .775, .46            # tam dau, ty le dau tren chieu cao (thuoc 1: .40 den .48)

# ---------- chat lieu ----------
def _long(ten, c, c2): mat('bg_' + ten, 0, c, c2, rough=.85, spec=.10, scale=30, bump=0, wrap=.5)
for _t, _c, _d in (('trau', '#6f6a70', '#565159'), ('trau_s', '#a89c98', '#8f827f'), ('trau_x', '#3b353b', '#2b262c'), ('vit', '#f4ead2', '#dccfae'),
                   ('vit_x', '#fff6e2', '#eadfc4'), ('heo', '#e2a091', '#c98272'), ('heo_s', '#efb9ab', '#dd9d8e'), ('heo_x', '#c98272', '#a9604f')): _long(_t, _c, _d)
mat('bg_mat', 0, '#0b0809', rough=.10, spec=1.1, bump=0)
mat('bg_long_den', 0, '#ffffff', rough=.2, spec=.4, bump=0, emis=.7)
mat('bg_mieng', 0, '#1b0d0e', rough=.6, spec=.2, bump=0)
mat('bg_luoi', 0, '#c4606a', rough=.45, spec=.4, bump=0)
mat('bg_sung', 0, '#cfc0a0', '#8c7d66', rough=.45, spec=.4, scale=14, bump=.15)
mat('bg_mong', 0, '#2c2626', rough=.5, spec=.4, bump=.1)
mat('bg_mo', 0, '#e8952c', '#cf7a18', rough=.5, spec=.35, scale=8, bump=.08)
mat('bg_tai', 0, '#b98a88', '#a07473', rough=.8, spec=.1, bump=.1)
mat('bg_quan', 0, '#26221f', '#1b1816', rough=.9, spec=.06, scale=40, bump=.25)
mat('bg_nut', 0, '#efe3c6', rough=.4, spec=.5, bump=0)
mat('bg_non', 0, '#e8d3a0', '#c9ad70', rough=.6, spec=.2, scale=30, bump=.35)
mat('bg_vanh', 0, '#93713a', rough=.6, spec=.2)
AO = dict(gach='#9c3a2a', tim='#6a4a78', nau='#6b4630', nghe='#b98a34', la='#55743c')
for _t, _c in AO.items():
    _h = '#' + ''.join('%02x' % int(int(_c[i:i + 2], 16) * .74) for i in (1, 3, 5)); mat('bg_ao_' + _t, 0, _c, _h, rough=.88, spec=.10, scale=26, bump=.22, wrap=.15)
def _ran(c, nx, ny):
    """khan ran: ke o nho hai mau, soc deu hai chieu; nx, ny: so o. Bo dung kep UV trong 0..1 nen so o nam ngay trong anh"""
    o = 40; W, H = nx * o, ny * o; im = Image.new('RGB', (W, H), '#efe9dc'); k = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
    for truc in (0, 1):
        lop = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(lop)
        for i in range(0, (W, H)[truc], o): d.rectangle([i, 0, i + o // 2 - 1, H] if truc == 0 else [0, i, W, i + o // 2 - 1], fill=k + (150,))
        im.paste(lop, (0, 0), lop)
    return im
KHAN = dict(den='#1a1718', do='#a3201c', xanh='#1f4a8a')
for _t, _c in KHAN.items():
    for _k, _n in (('v', (42, 9)), ('d', (5, 10))): mat(f'bg_khan_{_k}_{_t}', 6, '#ffffff', rough=.9, spec=.06, bump=.12, tex=texture(f'bg_ran_{_k}_{_t}', _ran(_c, *_n)))

# ---------- long ----------
def long(m, n, dai=.03, rong=.0011, seed=1, ru=.45, chua=(), toe=.28, dam=1., goc=.6):
    """n soi long (moi soi 3 tam giac) rai deu theo dien tich tren luoi m. chua: [(tam, ban kinh)] vung khong moc long (mat, mui). ru: do ru xuong. goc: do toi o chan soi (long ngan mau sang de .9, khong thi lam tam cham den)"""
    r = rng(seed); P, Tt, N = m.P.astype(float), m.T, m.N; a, b, c = P[Tt[:, 0]], P[Tt[:, 1]], P[Tt[:, 2]]
    S = np.linalg.norm(np.cross(b - a, c - a), axis=1); k = r.choice(len(Tt), n, p=S / S.sum()); u = np.sqrt(r.random(n)); v = r.random(n)
    w = np.c_[1 - u, u * (1 - v), u * v][:, :, None]; p = (P[Tt[k]] * w).sum(1); nn = nz((N[Tt[k]] * w).sum(1))
    g = np.ones(n, bool); L = dai * (.6 + .6 * r.random(n)); d = nz(nn + r.normal(0, toe, (n, 3)) + [0, -ru * .5, 0])
    for q, R in chua:
        x = np.linalg.norm(p - np.asarray(q, float), axis=1); g &= x > R; L *= np.clip((x - R) / (dai * 1.6), .25, 1)  # soi sat vung chua ngan lai, khong phu len mat
    p, nn, d, L = p[g], nn[g], d[g], L[g, None]; n = len(p)
    q = p + d * L * .55; e = q + nz(d + [0, -ru, 0]) * L * .45; sd = nz(np.cross(d, r.normal(0, 1, (n, 3)))) * rong
    V = np.stack([p - sd, p + sd, q - sd * .7, q + sd * .7, e], 1).reshape(-1, 3); i = np.arange(n)[:, None] * 5
    F_ = np.stack([i + [0, 1, 2], i + [1, 3, 2], i + [2, 3, 4]], 1).reshape(-1, 3); NN = np.repeat(nz(nn + d * .35), 5, 0)
    t = (.80 + .36 * r.random(n))[:, None] * dam * np.ones((n, 3)); C_ = np.concatenate([np.repeat(t, 5, 0), np.tile([goc, goc, .7 + .3 * goc, .7 + .3 * goc, 1.], n)[:, None]], 1)
    return Mesh(V, F_, NN, None, C_)
def long_xa(m, n, **kw):
    """nhu long(), kem ban it soi, soi to cho luc nhan vat nho trong khung (bo dung tu chon theo khoang cach)"""
    x = long(m, n, **kw); kw2 = {**kw, 'rong': kw.get('rong', .0011) * 2.4}; x.xa = [(.0011, long(m, max(300, n // 6), **kw2))]
    c = (x.P.min(0) + x.P.max(0)) / 2; x.cau = (c.astype(float), float(np.linalg.norm(x.P - c, axis=1).max())); return x
def _tren(rx, ry, rz, x, y, c=(0, 0, 0)):
    """diem tren mat truoc cua elip"""
    q = 1 - ((x - c[0]) / rx) ** 2 - ((y - c[1]) / ry) ** 2; return np.array([x, y, c[2] + rz * math.sqrt(max(q, 0))])

# ---------- than, ao ----------
def _than(rong=1., day=.90):
    """(than ao ba ba, quan, chan, cuc): than hinh coc, vat ao xoe, nep doc"""
    p = np.array([(.0, .175), (.150, .175), (.184, .182), (.176, .25), (.166, .33), (.158, .42), (.128, .52), (.075, .575), (0, .59)]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; q = np.linspace(0, s[-1], 60); R, Y = np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])
    def f(U, V):
        a = U * 2 * PI; i = np.clip((V * 59).round().astype(int), 0, 59); r, y = R[i] * rong, Y[i]; duoi = np.clip((.40 - y) / .22, 0, 1)
        r = r * (1 + duoi * (.030 * np.sin(a * 9 + .6 * np.sin(a * 2)) + .014 * np.sin(a * 17 + 1)) + .010 * np.sin(y * 70 + 3 * np.sin(a * 2)) * (1 - duoi))
        xe = np.exp(-((np.abs(np.sin(a)) - 1) / .012) ** 2) * duoi; r = r * (1 - .07 * xe)  # xe ta hai ben hong
        return np.stack([r * np.sin(a), y + .010 * duoi * np.cos(a * 2), r * np.cos(a) * day], -1)
    ao = surf(f, 145, 60)
    quan = merge([lathe([(0, .055), (.078, .055), (.084, .068), (.076, .15), (.074, .24), (0, .25)], 28, n=18).xf(T(s_ * .078 * rong, 0, .0)) for s_ in (-1, 1)])
    z = lambda y: float(np.interp(y, Y[10:], R[10:])) * day * rong
    cuc = merge([ellipsoid(.0095, .0095, .005, 12, 8).xf(T(0, y, z(y) + .003)) for y in (.48, .425, .37, .315, .26)])
    ne = tube([(0, y, z(y) + .0005) for y in np.linspace(.20, .53, 18)], .0036, 6)
    tui = merge([tube([(s_ * .035, y1, z(y1) * .99), (s_ * .078, y1, z(y1) * .90)], .0032, 6, n=8) for s_ in (-1, 1) for y1 in (.255,)] +
                [tube([(s_ * .035, .255, z(.25) * .99), (s_ * .036, .19, z(.2) * .985), (s_ * .077, .19, z(.2) * .905), (s_ * .078, .255, z(.25) * .90)], .0022, 5, n=24) for s_ in (-1, 1)])
    return ao, quan, cuc, merge([ne, tui])
def _khan(rong=1.):
    """khan ran quan co, hai duoi tha truoc nguc"""
    a = np.linspace(PI, 3 * PI, 60); v = []   # duong noi nam sau gay
    for k, (r, y, d) in enumerate(((.150, .555, .034), (.140, .585, .028))):
        x = tube(np.stack([np.sin(a) * r * rong, y + .012 * np.cos(a + k) - .018 * np.cos(a), np.cos(a) * r * .96], 1), d, 14, caps=False); x.UV = np.ascontiguousarray(x.UV[:, ::-1]); v.append(x)
    v.append(ellipsoid(.036, .032, .030, 18, 12).xf(T(.045, .545, .150)))
    def duoi(x0, x1, L, seed):
        def f(U, V):
            y = .55 - V * L; w = .030 + .020 * V; x = x0 + (x1 - x0) * V + (U - .5) * 2 * w; z = .163 + .024 * np.sin(np.clip(V * 1.4, 0, 1) * PI * .5) + .007 * np.sin(U * 9 + seed + V * 3)
            return np.stack([x, y, z], -1)
        m = surf(f, 14, 20, wrap=False); return m
    return merge(v), [duoi(.035, .010, .17, 0), duoi(.055, .085, .20, 2)]

# ---------- dau tung loai: tam dau la goc toa do ----------
def _dau(loai):
    """tra dict: long = [(luoi long, chat lieu)], cung = [(luoi, chat lieu)], mat = (x, y, z), co mat, mieng = (y, z, rong)"""
    if loai == 'trau':
        S, m0 = (.245, .205, .205), (0, -.068, .120); mm = (.150, .098, .118); so = ellipsoid(*S, 72, 52); mom = ellipsoid(*mm, 56, 40).xf(T(*m0)); e = _tren(*S, .128, .038)
        ch = [((s * e[0], e[1], e[2]), .040) for s in (-1, 1)]; mu = [(s * .058, -.036, _tren(*mm, .058, -.036, m0)[2]) for s in (-1, 1)]
        tai = ellipsoid(.105, .050, .020, 32, 20); tai.P[:, 1] -= .9 * tai.P[:, 0] ** 2 * np.sign(tai.P[:, 0] + .11) * 1.6; tai = Mesh(tai.P, tai.T); tl = [Mesh(tai.P * [.62, .60, .5 * s] + [.004, .002, .0135 * s], tai.T if s > 0 else tai.T[:, ::-1]) for s in (-1, 1)]; CT = [((x, -.9 * x * x * np.sign(x + .11) * 1.6, .019), .027) for x in (-.040, -.012, .016, .044)]; tm = [M(T(s * .310, .035, -.02), Rz(s * -.22), Ry(s * -.35 + (PI if s < 0 else 0))) for s in (-1, 1)]
        L = [(long_xa(so, 52000, dai=.030, chua=ch + [(m0, .118)], seed=2), 'bg_trau'), (long_xa(mom, 26000, dai=.011, rong=.0012, ru=.2, chua=[(q, .020) for q in mu], seed=3, goc=.95, toe=.18), 'bg_trau_s'),
             (merge([long(tai.xf(m), 4200, dai=.022, seed=5 + i, ru=.8, chua=[((m @ [q[0], q[1], q[2] * (2 * i - 1), 1])[:3], r) for q, r in CT]) for i, m in enumerate(tm)]), 'bg_trau')]
        chom = ellipsoid(.075, .030, .055, 20, 14).xf(T(0, .190, .035)); L.append((long(chom, 1700, dai=.085, rong=.0024, ru=.55, toe=.42, seed=9), 'bg_trau_x'))
        sung = [tube([(s * .125, .150, -.02), (s * .180, .195, -.035), (s * .212, .245, -.045), (s * .205, .292, -.050)], [.033, .029, .021, .008], 18, n=26) for s in (-1, 1)]
        C = [(so, 'bg_trau'), (mom, 'bg_trau_s'), (merge([tai.xf(m) for m in tm]), 'bg_trau'), (merge([x.xf(m) for x, m in zip(tl, tm)]), 'bg_tai'),
             (merge(sung), 'bg_sung'), (merge([ellipsoid(.020, .013, .008, 16, 10).xf(M(T(*q), Rz(np.sign(q[0]) * .5))) for q in mu]), 'bg_mieng')]
        return dict(long=L, cung=C, mat=e, co=.034, mieng=(-.108, lambda x, y: _tren(*mm, x, y, m0), .052), dinh=.20)
    if loai == 'vit':
        S = (.225, .215, .205); so = ellipsoid(*S, 72, 52); e = _tren(*S, .108, .045); ch = [((s * e[0], e[1], e[2]), .038) for s in (-1, 1)]; m0 = (0, -.050, .180)
        def mo(U, V):
            a = U * 2 * PI; k = np.sin(np.clip(V, 0, 1) * PI) ** .5; x = np.sin(a); z = np.cos(a); return np.stack([x * .098 * k * (1 + .12 * np.clip(z, 0, 1)), (V - .5) * .058 * (1 - .4 * np.clip(z, 0, 1)) - .010 * np.abs(x) ** 2 + .020 * np.clip(z, 0, 1) ** 3, z * .105 * k], -1)
        ma = lambda x, y: np.array([x, y, .180 + .105 * math.sqrt(max(0, 1 - (x / .104) ** 2))])
        L = [(long_xa(so, 50000, dai=.024, rong=.0012, chua=ch + [((0, -.05, .200), .100)], ru=.35, seed=2), 'bg_vit'), (long(ellipsoid(.030, .020, .030, 12, 8).xf(T(0, .205, 0)), 260, dai=.075, rong=.003, ru=-.4, toe=.35, seed=4), 'bg_vit_x')]
        C = [(so, 'bg_vit'), (surf(mo, 40, 22).xf(T(*m0)), 'bg_mo'), (merge([ellipsoid(.007, .005, .005, 10, 8).xf(T(s * .026, -.022, .225)) for s in (-1, 1)]), 'bg_mieng')]
        return dict(long=L, cung=C, mat=e, co=.031, mieng=(-.064, ma, .070), dinh=.20)
    if loai == 'heo':
        S = (.240, .210, .205); so = ellipsoid(*S, 72, 52); e = _tren(*S, .118, .042); ch = [((s * e[0], e[1], e[2]), .037) for s in (-1, 1)]; m0 = (0, -.040, .185)
        mui = rbox(.150, .105, .080, .038, .02).xf(T(*m0)); mm = (.20, .13, .10)
        tai = ellipsoid(.062, .080, .014, 26, 18); tai.P[:, 2] += 5. * np.clip(tai.P[:, 1], 0, 1) ** 2; tai = Mesh(tai.P, tai.T); tm = [M(T(s * .150, .205, .01), Rz(s * -.42), Rx(.25)) for s in (-1, 1)]
        L = [(long_xa(so, 46000, dai=.017, rong=.0011, chua=ch + [((0, -.04, .200), .078)], seed=2), 'bg_heo'), (merge([long(tai.xf(m), 3600, dai=.013, seed=5 + i) for i, m in enumerate(tm)]), 'bg_heo')]
        C = [(so, 'bg_heo'), (mui, 'bg_heo_s'), (merge([tai.xf(m) for m in tm]), 'bg_heo'), (merge([ellipsoid(.013, .020, .006, 14, 10).xf(T(s * .030, -.040, .224)) for s in (-1, 1)]), 'bg_mieng')]
        return dict(long=L, cung=C, mat=e, co=.031, mieng=(-.118, lambda x, y: _tren(*S, x, y) + [0, 0, .004], .050), dinh=.20)
    raise SystemExit(f"[LOI] chua co loai thu bong '{loai}' (co: trau, vit, heo)")

# ---------- mat: (do mo mat 0..1.3, kieu khep, mieng cong, ha mieng, rong mieng, lech mieng, mi xech, long mat) ----------
# khep: 'mo' hat den; 'cuoi' cung cong len; 'nham' cung cong xuong. cong > 0 la cuoi. mi: nap mi de nua con mat, duong la xech vao trong (luom), am la xech ra (buon)
MAT = dict(tron=dict(mo=1.), tinh=dict(mo=.86, mi=.0, nap=.42), cuoi=dict(khep='cuoi', cong=1., rong=1.2), ha=dict(mo=1.22, ha=1., rong=.9), nham=dict(khep='nham', cong=-.1, rong=.7), buon=dict(mo=.95, cong=-.8, mi=-.35, nap=.30, rong=.8),
           luom=dict(mo=.90, cong=-.25, mi=.38, nap=.45, rong=.9), khep=dict(mo=.75, nap=.62, rong=.8), meo=dict(mo=1., cong=.35, lech=.5, nap=.25), mung=dict(khep='cuoi', ha=.8, rong=1.2), chum=dict(mo=1.15, ha=.45, rong=.42), ngo=dict(mo=1.12, rong=.45))
_G = dict(mo=1., khep='mo', cong=.15, ha=0., rong=1., lech=0., mi=0., nap=0.)
def doi_mat(t, ks):
    """[(giay, ten)]: doi mat trong 0,12 giay, chop mat ngay luc doi; tu chop mat moi khoang 3 giay"""
    i = max([0] + [j for j, (a, _) in enumerate(ks) if a <= t]); x = {**_G, **MAT[ks[i][1]]}; a = ks[i][0]; u = (t - a) / .12
    if i and u < 1:
        y = {**_G, **MAT[ks[i - 1][1]]}
        for k in ('mo', 'cong', 'ha', 'rong', 'lech', 'mi', 'nap'): x[k] = lerp(y[k], x[k], sm(0, 1, u))
        if x['khep'] != y['khep'] and u < .5: x['khep'] = y['khep']
        if x['khep'] == 'mo': x['mo'] *= .12 + .88 * abs(2 * u - 1)
    c = (t * .37 + 1.7 * i) % 1.17
    if x['khep'] == 'mo' and c < .040 and u > 2.5: x['mo'] *= .08 + .92 * abs(c / .020 - 1)
    return x

# ---------- tay: diem dat ban tay trong toa do than, ben phai man hinh (x > 0); ben kia doi dau x ----------
_V = (.140, .485, .020); _L1, _L2 = .125, .120
TAY = dict(xuoi=((.215, .285, .07),) * 2, gio=((.265, .665, .06),) * 2, om=((.075, .335, .235),) * 2, chong=((.185, .300, .05),) * 2, xoe=((.335, .455, .13),) * 2, dua=((.120, .400, .270),) * 2,
           chi_p=((.215, .285, .07), (.340, .560, .13)), chi_t=((.340, .560, .13), (.215, .285, .07)), vay=((.215, .285, .07), (.275, .680, .08)), ma=((.165, .610, .210),) * 2, bam=((.055, .600, .235), (.055, .500, .235)), buong=((.180, .262, .06),) * 2)
CUC = dict(chong=(1, .1, -.6), gio=(.7, -.6, -.2), vay=(.7, -.6, -.2), xoe=(.2, -1, -.3))
def _d(x): return [np.array(p, float) * [s, 1, 1] for p, s in zip(TAY[x], (-1, 1))] if isinstance(x, str) else [None if p is None else np.asarray(p, float) for p in x]
def doi_tay(t, ks, d=.26):
    """[(giay, dang)]: lay da nguoc mot chut roi vuot dich, khong truot deu. dang: ten trong TAY hoac (diem trai, diem phai)"""
    i = max([0] + [j for j, (a, _) in enumerate(ks) if a <= t]); b = _d(ks[i][1]); u = (t - ks[i][0]) / d
    if i == 0 or u > 4: return b
    a = _d(ks[i - 1][1]); k = 1 - math.exp(-5.5 * u) * math.cos(u * 5.2); return [p + (q - p) * k for p, q in zip(a, b)]

_KHO = {}
class Bong:
    def __init__(s, loai='trau', ao='gach', khan='den', non=False, rong=1.):
        s.loai, s.ao, s.khan, s.non = loai, 'bg_ao_' + ao, khan, non; k = (loai, rong)
        if k not in _KHO:
            d = _dau(loai); cung = {}
            _KHO[k] = (d, _than(rong), _khan(rong), long_xa(ellipsoid(.046, .050, .044, 26, 18), 3600, dai=.016, chua=[], seed=7), cung)
        s.d, s.than, s.kh, s.ban, _ = _KHO[k]; s.rong = rong
    def ve(s, F, m, mat='tron', tay='xuoi', dau=(0, 0, 0), sq=0., nga=(0, 0), chan=(0, 0), t=0., co=1., ten=None):
        """m: vi tri, huong (chan o goc). sq > 0: bep xuong, < 0: vuon dai (giu the tich). nga: (truoc sau, ngang) cua than, dau tre theo. chan: goc hai chan khi treo, ngoi. Tra dict diem: dau, dinh, tay, nguc (the gioi)"""
        f = 'bg_' + s.loai; sy = 1 - sq; sx = 1 / math.sqrt(max(.3, sy)); tho = math.sin(t * 2.4) * .006; b = M(m, Sc(co), Rx(nga[0] * .6), Rz(-nga[1] * .6), Sc(sx, sy * (1 + tho), sx))
        ao, quan, cuc, ne = s.than
        F.add(ao, s.ao, b); F.add(ne, s.ao, b, cast=False); F.add(cuc, 'bg_nut', b, cast=False)
        for i, sg in enumerate((-1, 1)):
            c = M(b, T(0, .22, 0), Rx(chan[i]), T(0, -.22, 0))
            if i == 0: F.add(_CHAN[0] if s.rong == 1 else quan, 'bg_quan', c)
            else: F.add(_CHAN[1], 'bg_quan', c)
            F.add(_BAN, 'bg_mo' if s.loai == 'vit' else 'bg_mong', M(c, T(sg * .078 * s.rong, .032, .016)))
        # dau: khong bi bep bang than, tre theo do nga
        md = M(m, Sc(co), Rx(nga[0] * .6), Rz(-nga[1] * .6), T(0, (Y_DAU - .20) * sy * (1 + tho) + .20 * (1 - sq * .35), 0), Rz(-dau[2] - nga[1] * .5), Ry(dau[0]), Rx(dau[1] + nga[0] * .5), Sc(1 + sq * .18, 1 - sq * .18, 1 + sq * .12))
        for i, (x, k) in enumerate(s.d['cung']): F.add(x, k, md, cast=i < 2)   # tai, sung khong do bong len mat: bong gat tren long nhin nhu bi be
        for x, k in s.d['long']: F.add(x, k, md, two=True, cast=False)
        s._mat(F, md, {**_G, **MAT[mat]} if isinstance(mat, str) else mat)
        if s.khan:
            v, du = s.kh; F.add(v, 'bg_khan_v_' + s.khan, b)
            for i, x in enumerate(du):
                a = math.sin(t * 2.1 + i) * .05 + nga[0] * -.5; F.add(x, 'bg_khan_d_' + s.khan, M(b, T(0, .55, .16), Rx(-a), Rz(nga[1] * .5 + math.sin(t * 1.7 + i * 2) * .04), T(0, -.55, -.16)), two=True)
        if s.non: q = M(md, T(0, .150, -.015), Rx(-.12)); F.add(_NON, 'bg_non', q, two=True); F.add(_VANH, 'bg_vanh', q)
        kq = []
        for sg, p, ten_ in zip((-1, 1), _d(tay) if isinstance(tay, str) else tay, ('t', 'p')):
            vai = np.array([sg * _V[0] * s.rong, _V[1], _V[2]]); cu = CUC.get(tay, (.55, -.8, -.35)) if isinstance(tay, str) else (.55, -.7, -.35); kh, bt = khop(vai, p, _L1, _L2, (sg * cu[0], cu[1], cu[2])); co_ = kh + (bt - kh) * .62
            o = tube([vai - [sg * .03, -.008, 0], vai + (kh - vai) * .5, kh, co_], [.052, .050, .047, .054], 16, n=16); o.dyn = True; F.add(o, s.ao, b)
            q = M(b, T(*bt)); F.add(_NAM, f, q); F.add(s.ban, f, q, two=True, cast=False); kq.append((q @ [0, 0, 0, 1])[:3])
        w = lambda a, p: (a @ [*p, 1])[:3]; F.occ.append((*w(m, (0, .05, 0)), .20 * co)); d = w(md, (0, 0, 0))
        if ten: F.nhan_vat(ten, d)
        return dict(dau=d, dinh=w(md, (0, s.d['dinh'], 0)), tay=kq, nguc=w(b, (0, .40, .17)), md=md, than=b)
    def _mat(s, F, md, k):
        e, r = s.d['mat'], s.d['co']; y0, be, rg = s.d['mieng']; f = 'bg_' + s.loai
        for sg in (-1, 1):
            n = np.array([e[0] * .9, e[1] * .6, e[2] * 1.2]); yaw = math.atan2(n[0], n[2]); q = M(md, T(sg * e[0], e[1], e[2]), Ry(sg * yaw), Rx(-.12))
            mo = k['mo'] if k['khep'] == 'mo' else 0.
            F.add(_HAT, 'bg_mat', M(q, Sc(r * min(1.12, .92 + .08 * mo) * (1 if mo else 0), r * max(mo, .05) * (1 if mo else 0), r * .60 * (1 if mo else 0))), cast=False)
            F.add(_HAT, 'bg_long_den', M(q, T(-r * .30, r * .36 * mo, r * .52), Sc(r * .23 * (1 if mo > .4 and k['nap'] < .6 else 0))), cast=False)
            nap = k['nap'] * (1 if mo > .3 else 0)  # nap mi: vom cung mau long de len tren con mat
            F.add(_NAP, f, M(q, Rz(-sg * k['mi']), T(0, r * mo * (1.05 - nap * 1.15), 0), Sc(r * 1.24 * (1 if nap else 0), r * .80 * (1 if nap else 0), r * .86 * (1 if nap else 0))), cast=False)
            for ten, c in (('cuoi', _CONG), ('nham', _XUOI)): F.add(c, 'bg_mat', M(q, T(0, 0, r * .30), Sc(r * 1.12 if k['khep'] == ten else 0)), cast=False)
        w = rg * k['rong']; x = np.linspace(-1, 1, 11); P = []
        for a in x: X = a * w + k['lech'] * .02; Y = y0 + k['cong'] * w * .42 * (a * a - .4) + k['lech'] * .016 * a; P.append(be(X, Y) + [0, 0, .009])
        n = tube(np.array(P), .0058, 8); n.dyn = True; h = k['ha']
        F.add(n, 'bg_mat', M(md, Sc(1 if h < .25 and s.loai != 'vit' else 0)), cast=False)   # vit: mo la mieng, khong ve net rieng
        c = be(0, y0 - .012 * h); on = 1 if h >= .25 else 0; mm = M(md, T(c[0], c[1], c[2] - .004), Rx(.30))
        F.add(_HAT, 'bg_mieng', M(mm, Sc(w * .80 * on, .050 * h * on, .022 * on)), cast=False); F.add(_HAT, 'bg_luoi', M(mm, T(0, -.020 * h, .009), Sc(w * .48 * on, .022 * h * on, .017 * on)), cast=False)
def _cung(s): return tube([(math.cos(a), s * (math.sin(a) - .45), 0) for a in np.linspace(.12, PI - .12, 16)], .20, 10)
_HAT = ellipsoid(1, 1, 1, 28, 20); _CONG, _XUOI = _cung(1.), _cung(-1.); _NAP = ellipsoid(1, 1, 1, 24, 16); _NAM = ellipsoid(.046, .050, .044, 22, 16)
_CHAN = [lathe([(0, .055), (.078, .055), (.084, .068), (.076, .15), (.074, .24), (0, .25)], 28, n=18).xf(T(s * .078, 0, 0)) for s in (-1, 1)]
_BAN = ellipsoid(.074, .034, .090, 26, 16)
_NON = lathe([(0, .235), (.012, .230), (.345, .012), (.356, -.004), (.342, -.004), (0, .200)], 72); _VANH = merge([tube([(math.sin(a) * r, y, math.cos(a) * r) for a in np.linspace(0, 2 * PI, 61)], .0045, 6, caps=False) for r, y in ((.350, .002), (.255, .068), (.165, .127), (.080, .183))])
