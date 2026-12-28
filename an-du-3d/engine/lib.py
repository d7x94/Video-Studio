import numpy as np, ctypes as C, hashlib, math, os
import chuan_bi
from PIL import ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = lambda s, w='ExtraBold': ImageFont.truetype(str(chuan_bi.FONT_DIR / f'BeVietnamPro-{w}.ttf'), s)
NGANG = os.environ.get('AN_DU_KHO') == 'ngang'  # kho 16:9, chay.py dat; goc nhin doc giu nguyen nen vat cao bang ban 9:16, chi thay them hai ben
RONG_CAO = 16 / 9 if NGANG else 9 / 16
TIA = os.environ.get('AN_DU_TIA') == '1'  # do tia (Embree): render.py dat theo "do_tia" trong scenes.json
lib = C.CDLL(str(chuan_bi.thu_vien(TIA)))
fp = lambda a: a.ctypes.data_as(C.POINTER(C.c_float)) if a is not None else None
ip = lambda a: a.ctypes.data_as(C.POINTER(C.c_int))

# ---------------- toan ----------------
def lerp(a, b, k): return a + (b - a) * k
def clip(x, a=0., b=1.): return max(a, min(b, x))
def sm(a, b, x):
    t = clip((x - a) / (b - a)); return t * t * (3 - 2 * t)
EASE = dict(lin=lambda x: x, em=lambda x: x * x * (3 - 2 * x), ra=lambda x: 1 - (1 - x) ** 3, vao=lambda x: x ** 3,
            manh=lambda x: 8 * x ** 4 if x < .5 else 1 - 8 * (1 - x) ** 4,
            qua=lambda x: 1 + 2.9 * (x - 1) ** 3 + 1.9 * (x - 1) ** 2,
            nay=lambda x: _nay(x), dan=lambda x: x if x in (0, 1) else 1 + 2 ** (-10 * x) * math.sin((x - .075) * 2 * math.pi / .3))  # nay: roi roi nay ba lan; dan: day thun rung quanh dich
def _nay(x):
    # Bounce.out cua Godot (scene/animation/easing_equations.h, MIT)
    for a, b, c in ((1, 0, 0), (2, 1.5, .75), (2.5, 2.25, .9375)):
        if x < a / 2.75: return 7.5625 * (x - b / 2.75) ** 2 + c
    return 7.5625 * (x - 2.625 / 2.75) ** 2 + .984375
def key(t, ks):
    """ks = [(t, v, ease?)] ; v: so hoac tuple"""
    if t <= ks[0][0]: return np.array(ks[0][1], float) if isinstance(ks[0][1], (tuple, list)) else ks[0][1]
    for i in range(1, len(ks)):
        if t < ks[i][0]:
            a, va = ks[i - 1][:2]; b, vb = ks[i][:2]; e = ks[i][2] if len(ks[i]) > 2 else 'em'
            k = EASE[e]((t - a) / (b - a))
            return np.array(va, float) * (1 - k) + np.array(vb, float) * k if isinstance(va, (tuple, list)) else va + (vb - va) * k
    v = ks[-1][1]; return np.array(v, float) if isinstance(v, (tuple, list)) else v
def key_muot(t, ks):
    """nhu key nhung di qua cac moc khong dung lai o tung moc (key giam toc ve 0 o moi moc nen may khung lai). Khong vuot qua gia tri cua moc nao; bo qua kieu 'ra', 'em'... Dung cho duong may dai, vat troi"""
    T = np.array([k[0] for k in ks], float); V = np.array([k[1] for k in ks], float); so = V.ndim == 1; V = V.reshape(len(T), -1)
    if len(T) < 2 or t <= T[0]: r = V[0]
    elif t >= T[-1]: r = V[-1]
    else:
        h = np.diff(T)[:, None]; d = np.diff(V, axis=0) / h; m = np.zeros_like(V)
        if len(T) == 2: m[:] = d[0]
        else:
            a, b = d[:-1], d[1:]; w1, w2 = 2 * h[1:] + h[:-1], h[1:] + 2 * h[:-1]; ok = a * b > 0  # Fritsch-Carlson: doi chieu thi dung, cung chieu thi trung binh dieu hoa
            m[1:-1][ok] = ((w1 + w2) / (w1 / np.where(ok, a, 1) + w2 / np.where(ok, b, 1)))[ok]
            m[0] = np.clip(1.5 * d[0] - .5 * m[1], np.minimum(0, 3 * d[0]), np.maximum(0, 3 * d[0])); m[-1] = np.clip(1.5 * d[-1] - .5 * m[-2], np.minimum(0, 3 * d[-1]), np.maximum(0, 3 * d[-1]))
        i = int(np.searchsorted(T, t, 'right')) - 1; H = h[i, 0]; x = (t - T[i]) / H; y = x - 1
        r = V[i] * (1 + 2 * x) * y * y + H * m[i] * x * y * y + V[i + 1] * x * x * (3 - 2 * x) + H * m[i + 1] * x * x * y
    return float(r[0]) if so else r.copy()
def spring(t, f=3., d=5.): return 0. if t <= 0 else math.exp(-d * t) * math.sin(t * f * 6.2832)
def rng(seed): return np.random.default_rng(seed)

def I(): return np.eye(4)
def T(x, y=None, z=None):
    if y is None: x, y, z = x
    m = I(); m[:3, 3] = x, y, z; return m
def Sc(x, y=None, z=None):
    y = x if y is None else y; z = x if z is None else z; m = I(); m[0, 0], m[1, 1], m[2, 2] = x, y, z; return m
def Rx(a): c, s = math.cos(a), math.sin(a); m = I(); m[1, 1], m[1, 2], m[2, 1], m[2, 2] = c, -s, s, c; return m
def Ry(a): c, s = math.cos(a), math.sin(a); m = I(); m[0, 0], m[0, 2], m[2, 0], m[2, 2] = c, s, -s, c; return m
def Rz(a): c, s = math.cos(a), math.sin(a); m = I(); m[0, 0], m[0, 1], m[1, 0], m[1, 1] = c, -s, s, c; return m
def M(*ms):
    r = I()
    for m in ms: r = r @ m
    return r
def nz(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def align_y(a, b, r=1.):
    """ma tran dua doan don vi (0..1 theo y, ban kinh 1) vao doan a->b"""
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; L = np.linalg.norm(d) + 1e-9; y = d / L
    x = np.cross(y, [0, 0, 1.]) if abs(y[2]) < .95 else np.cross(y, [1., 0, 0]); x /= np.linalg.norm(x); z = np.cross(x, y)
    m = I(); m[:3, 0] = x * r; m[:3, 1] = y * L; m[:3, 2] = z * r; m[:3, 3] = a; return m

# ---------------- hinh khoi ----------------
class Mesh:
    def __init__(s, P, T_, N=None, UV=None, C_=None, dyn=False):
        s.P = np.ascontiguousarray(P, np.float32); s.T = np.ascontiguousarray(T_, np.int32)
        s.N = np.ascontiguousarray(N if N is not None else normals(s.P, s.T), np.float32)
        s.UV = None if UV is None else np.ascontiguousarray(UV, np.float32)
        s.C = None if C_ is None else np.ascontiguousarray(C_, np.float32); s.dyn = dyn
    def xf(s, m):
        P = s.P @ m[:3, :3].T + m[:3, 3]; cof = np.linalg.inv(m[:3, :3]).T; N = nz(s.N @ cof.T)
        T_ = s.T[:, ::-1] if np.linalg.det(m[:3, :3]) < 0 else s.T
        return Mesh(P, T_, N, s.UV, s.C)
    def tint(s, rgb, ao=1.):
        s.C = np.tile(np.array([*rgb, ao], np.float32), (len(s.P), 1)); return s
def normals(P, T_):
    N = np.zeros_like(P); a, b, c = P[T_[:, 0]], P[T_[:, 1]], P[T_[:, 2]]; fn = np.cross(b - a, c - a)
    for i in range(3): np.add.at(N, T_[:, i], fn)
    return nz(N)
def merge(ms):
    P, N, UV, Cc, Tt = [], [], [], [], []; o = 0
    for m in ms:
        P.append(m.P); N.append(m.N); UV.append(m.UV if m.UV is not None else np.zeros((len(m.P), 2), np.float32))
        Cc.append(m.C if m.C is not None else np.ones((len(m.P), 4), np.float32)); Tt.append(m.T + o); o += len(m.P)
    return Mesh(np.vstack(P), np.vstack(Tt), np.vstack(N), np.vstack(UV), np.vstack(Cc))
def them_xa(m, nu, nv, n, *muc):
    """Gan luoi gian luoc cho dam la: n la dau cua m deu la luoi nu x nv dinh, phan con lai (than, loi tan) giu nguyen.
    muc: [(cac cot giu, cac hang giu)], tu tho den min. Bo dung chi lay ban tho khi do lech cua no nho hon mot diem anh (xem Renderer._chon)"""
    P = m.P[:n * nu * nv].reshape(n, nv, nu, 3); con = np.arange(n * nu * nv, len(m.P)); tc = m.T[(m.T >= n * nu * nv).all(1)]; m.xa = []
    for cot, hang in muc:
        cot, hang = np.array(cot), np.array(hang); Q = P[:, hang][:, :, cot]  # noi suy lai tu cac dinh giu, do lech xa nhat voi dinh goc
        iv = np.clip(np.searchsorted(hang, np.arange(nv), 'right') - 1, 0, len(hang) - 2); b = ((np.arange(nv) - hang[iv]) / (hang[iv + 1] - hang[iv]))[None, :, None, None]
        iu = np.clip(np.searchsorted(cot, np.arange(nu), 'right') - 1, 0, len(cot) - 2); a = ((np.arange(nu) - cot[iu]) / (cot[iu + 1] - cot[iu]))[None, None, :, None]
        R = Q[:, iv] * (1 - b) + Q[:, iv + 1] * b; R = R[:, :, iu] * (1 - a) + R[:, :, iu + 1] * a; lech = float(np.linalg.norm(R - P, axis=-1).max())
        giu = np.r_[(np.arange(n)[:, None, None] * nu * nv + hang[None, :, None] * nu + cot[None, None, :]).ravel(), con]
        t = gridT(len(cot), len(hang)); k = len(cot) * len(hang); T_ = np.vstack([(np.arange(n)[:, None, None] * k + t[None]).reshape(-1, 3), tc - n * nu * nv + n * k])
        m.xa.append((lech, Mesh(m.P[giu], T_, m.N[giu], None if m.UV is None else m.UV[giu], None if m.C is None else m.C[giu])))
    c = (m.P.min(0) + m.P.max(0)) / 2; m.cau = (c.astype(float), float(np.linalg.norm(m.P - c, axis=1).max())); return m
def gridT(nu, nv, flip=False):
    i = np.arange(nv - 1)[:, None] * nu + np.arange(nu - 1)[None, :]; i = i.ravel()
    a = np.stack([i, i + 1, i + nu + 1], 1); b = np.stack([i, i + nu + 1, i + nu], 1); t = np.vstack([a, b])
    return t[:, ::-1] if flip else t
def surf(f, nu, nv, flip=False, wrap=True):
    """f(U,V)->(...,3) voi U,V trong [0,1]; phap tuyen tinh tu luoi, khau mep neu wrap"""
    u = np.linspace(0, 1, nu); v = np.linspace(0, 1, nv); U, V = np.meshgrid(u, v); P = f(U, V)
    T_ = gridT(nu, nv, flip); du = np.gradient(P, axis=1); dv = np.gradient(P, axis=0)
    if wrap:
        du[:, 0] = du[:, -1] = (P[:, 1] - P[:, -2]) / 2
    N = np.cross(du, dv); N = nz(N) * (-1 if flip else 1)
    # cuc: phap tuyen suy bien
    for row in (0, nv - 1):
        if np.ptp(P[row], axis=0).max() < 1e-4:
            d = P[row, 0] - P.reshape(-1, 3).mean(0); N[row] = nz(d * np.array([0, 1, 0.]) + 1e-9)
    return Mesh(P.reshape(-1, 3), T_, N.reshape(-1, 3), np.stack([U, V], -1).reshape(-1, 2))
def ellipsoid(rx, ry, rz, nu=24, nv=16):
    def f(U, V):
        a = U * 2 * math.pi; b = (V - .5) * math.pi
        return np.stack([rx * np.cos(b) * np.sin(a), ry * np.sin(b), rz * np.cos(b) * np.cos(a)], -1)
    return surf(f, nu, nv)
def lathe(profile, nu=48, n=None, smooth=True):
    """profile = [(r,y)...] tu duoi len"""
    p = np.array(profile, float)
    if n:
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; s = np.linspace(0, d[-1], n)
        p = np.stack([np.interp(s, d, p[:, 0]), np.interp(s, d, p[:, 1])], 1)
    nv = len(p)
    def f(U, V):
        a = U * 2 * math.pi; r = p[:, 0][:, None]; y = p[:, 1][:, None]
        return np.stack([r * np.sin(a), y * np.ones_like(a), r * np.cos(a)], -1)
    return surf(f, nu, nv)
def tube(pts, rad, seg=10, n=None, caps=True):
    pts = np.array(pts, float)
    if n: pts = catmull(pts, n)
    n = len(pts); rad = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(np.atleast_1d(rad))), np.atleast_1d(rad)) if np.atleast_1d(rad).size > 1 else np.full(n, rad)
    tg = nz(np.gradient(pts, axis=0)); up = np.array([0, 1., 0]) if abs(tg[0][1]) < .9 else np.array([1., 0, 0])
    x = nz(np.cross(up, tg[0])); X = []
    for i in range(n):
        x = nz(x - tg[i] * np.dot(x, tg[i])); X.append(x)
    X = np.array(X); Y = np.cross(tg, X)
    if caps:
        k = 3; ang = np.linspace(math.pi / 2, 0, k + 1)[:-1]
        pre = [(pts[0] - tg[0] * rad[0] * math.sin(a), rad[0] * math.cos(a) + 1e-5, X[0], Y[0]) for a in ang]
        post = [(pts[-1] + tg[-1] * rad[-1] * math.sin(a), rad[-1] * math.cos(a) + 1e-5, X[-1], Y[-1]) for a in ang[::-1]]
        rings = pre + [(pts[i], rad[i], X[i], Y[i]) for i in range(n)] + post
    else: rings = [(pts[i], rad[i], X[i], Y[i]) for i in range(n)]
    a = np.linspace(0, 2 * math.pi, seg + 1); ca, sa = np.cos(a)[:, None], np.sin(a)[:, None]
    P = np.array([c + r * (ca * xx + sa * yy) for c, r, xx, yy in rings]); nv, nu = P.shape[:2]
    cen = np.array([c for c, _, _, _ in rings])[:, None, :]; N = P - cen
    if caps:
        N[:3] = P[:3] - pts[0]; N[-3:] = P[-3:] - pts[-1]
    U, V = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv))
    return Mesh(P.reshape(-1, 3), gridT(nu, nv), nz(N).reshape(-1, 3), np.stack([U, V], -1).reshape(-1, 2))
def catmull(p, n):
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); m = len(p) - 3; s = np.linspace(0, m - 1e-9, n); i = s.astype(int); t = (s - i)[:, None]
    p0, p1, p2, p3 = p[i], p[i + 1], p[i + 2], p[i + 3]
    return .5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
def rbox(sx, sy, sz, r=.03, step=.06, maxn=64):
    h = np.array([sx, sy, sz]) / 2; r = min(r, h.min() * .98); faces = []
    for ax in range(3):
        for sg in (-1, 1):
            a, b = [(1, 2), (2, 0), (0, 1)][ax]
            def coords(ha):
                inner = ha - r; n = int(clip(2 * inner / step, 1, maxn)) + 1; e = np.linspace(-inner, inner, n)
                c = np.array([1, .7, .35]) * r + inner
                return np.unique(np.r_[-c, e, c[::-1]])
            u, v = coords(h[a]), coords(h[b]); U, V = np.meshgrid(u, v); P = np.zeros(U.shape + (3,)); P[..., a] = U; P[..., b] = V; P[..., ax] = sg * h[ax]
            Q = np.clip(P, -(h - r), h - r); d = nz(P - Q); P = Q + d * r
            faces.append(Mesh(P.reshape(-1, 3), gridT(len(u), len(v), sg < 0), d.reshape(-1, 3), np.stack([(U / (2 * h[a]) + .5), (V / (2 * h[b]) + .5)], -1).reshape(-1, 2)))
    return merge(faces)
def quad(w, h, n=8, bend=0.):
    """mat phang dung huong +z, co UV; bend: cong quanh truc y"""
    def f(U, V):
        x = (U - .5) * w; y = (V - .5) * h; z = -bend * (2 * U - 1) ** 2
        return np.stack([x, y, z], -1)
    return surf(f, n, n, wrap=False)
def heightfield(x0, x1, z0, z1, nx, nz_, h=None):
    def f(U, V):
        x = x0 + (x1 - x0) * U; z = z1 + (z0 - z1) * V
        return np.stack([x, np.zeros_like(x) if h is None else h(x, z), z], -1)
    return surf(f, nx, nz_, wrap=False)
def vnoise3(P, sc, seed=0):
    Q = P * sc + seed * 17.31; i = np.floor(Q).astype(np.int64); f = Q - i; f = f * f * (3 - 2 * f)
    def h(a, b, c): 
        n = (a * 374761393 + b * 668265263 + c * 1274126177) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return (n ^ (n >> 16)) / 4294967296.
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
                r = r + w * h(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz)
    return r

# ---------------- vat lieu ----------------
def rgb(h): return tuple(((int(h[i:i + 2], 16) / 255) / 12.92 if int(h[i:i + 2], 16) / 255 <= .04045 else ((int(h[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4) for i in (1, 3, 5))
MATS = {}; TEXN = [0]; TEXC = {}
MATD = []; TEXD = []   # dau noi dung theo so thu tu chat lieu, anh: dau_khung so noi dung, khong so so thu tu
def mat(name, type_=0, c='#888888', c2=None, rough=.8, spec=.2, scale=1., bump=.3, tex=-1, emis=0., wrap=0.):
    if name in MATS: return name
    col = rgb(c); col2 = rgb(c2) if c2 else tuple(x * .55 for x in col)
    i = len(MATS); MATS[name] = i
    a = np.array([type_, *col, *col2, rough, spec, scale, bump, tex, emis, wrap], np.float32); lib.r_mat(i, fp(a))
    b = a.copy(); b[11] = min(tex, 0); MATD.append(hashlib.sha256(b.tobytes() + (TEXD[int(tex)] if tex >= 0 else b'')).digest()); return name
def texture(key_, img):
    if key_ in TEXC: return TEXC[key_]
    a = np.ascontiguousarray(np.asarray(img.convert('RGB'), np.uint8)); i = TEXN[0]; TEXN[0] += 1
    lib.r_tex(i, a.shape[1], a.shape[0], a.ctypes.data_as(C.POINTER(C.c_uint8))); TEXD.append(hashlib.sha256(repr(a.shape).encode() + a.tobytes()).digest()); TEXC[key_] = i; return i

# ---------------- khung va may ----------------
class Frame:
    def __init__(s): s.it = []; s.occ = []; s.pts = []; s.cam = None; s.shadow = (0, .5, 0, 4.5); s.env = {}; s.mem = []; s.bien = []; s.chinh = []; s.decal = []
    def soft(s, pos, r, color, a=.5, add=False, noise=.6, seed=0.):
        """hat mem (lua, khoi, bui, hoi nuoc): dom tron mo co nhieu, bi vat gan hon che. add=True: cong sang"""
        if a > 0 and r > 0: s.mem.append((*pos, r, *rgb(color), a, 1. if add else 0., noise, seed))
    def add(s, mesh, mat_, m=None, cast=True, static=False, two=False, noshadow=False, recv=True, seed=0., shadow_only=False, noreflect=False, tag=None, nhandan=True):
        fl = (1 if cast else 0) | (2 if two else 0) | (4 if noshadow else 0) | (16 if static else 0) | (0 if recv else 64) | (128 if shadow_only else 0) | (32 if noreflect else 0) | (0 if nhandan else 256)
        s.it.append((mesh, MATS[mat_], fl, seed, np.eye(4) if m is None else m))
    def dan(s, m, khoa, anh, a=1., rough=None):
        """Dan anh (PIL RGBA) len moi be mat nam trong hop don vi cua m (x, y tu -.5 den .5; chieu theo -z cua m, sau -.5 den .5): vet ban, vet nut, chu tren mat cong.
        khoa: ten anh, moi anh mot khoa. rough: do nham moi cho cho dan. Vat khong nhan: F.add(..., nhandan=False). Toi da 16"""
        if abs(np.linalg.det(m[:3, :3])) < 1e-14: return  # ty le 0: dang an
        im = anh.convert('RGBA')
        do = im.getchannel('A').point([round(255 * (12.92 * x if x <= .0031308 else 1.055 * x ** (1 / 2.4) - .055)) for x in np.arange(256) / 255])  # r_tex doi moi anh tu sRGB: ma hoa truoc de do mo giu dung, 50% van la 50%
        s.decal.append((np.linalg.inv(m), texture('dc_' + khoa, im), texture('da_' + khoa, do), a, -1. if rough is None else rough))
    def nhan_vat(s, ten, tam):
        """danh dau nhan vat chinh (tam the gioi) de soi.py bao khi tam nam duoi phu de; khong anh huong hinh"""
        s.chinh.append((ten, np.asarray(tam, float)))
    def camera(s, pos, tgt, fov=36, focus=None, ap=.0, roll=0.):
        pos = np.asarray(pos, float); tgt = np.asarray(tgt, float)
        if focus is None: focus = np.linalg.norm(tgt - pos)
        elif not np.isscalar(focus): focus = float(np.dot(np.asarray(focus) - pos, nz(tgt - pos)))
        s.cam = np.array([*pos, *tgt, fov, roll, focus, ap, .32, 0], np.float32)

ENV = dict(sun=(-.5, .72, .45), sunc=(3.1, 2.55, 1.85), sky=(.42, .50, .66), gnd=(.30, .19, .11), filld=(.7, .35, -.55), fillc=(.45, .55, .8), fogc=(.55, .6, .65), fog=0.,
           soft=.10, exposure=.95, sat=1.04, vig=.34, bloom=.16, warm=.015, skyt=(.12, .30, .62), skyh=(.62, .72, .82), clouds=.8, water_y=0., ript=0., refl=0, contrast=.14, lift=.012, ngoai=0,
           suong=0., suong_g=.25, suong_cao=0., suong_nang=1., suong_den=1., bong_den=0, agx=0.)

AGX = None  # so 0..1: ep agx cho moi canh; render.py dat theo "mau_phim": "agx" trong scenes.json
BAO_HOA = 1.  # nhan vao env sat cua moi canh; render.py dat theo "bao_hoa" trong scenes.json
XA_PX = 1.  # do lech cho phep cua luoi gian luoc, tinh bang diem anh cua khung xuat
DIEM = Mesh([[0, 0, 0], [1e-4, 0, 0], [0, 1e-4, 0]], [[0, 1, 2]], [[0, 0, 1.]] * 3)
def _dau_luoi(m, nho):
    """dau noi dung mot luoi. nho: cache theo id cho luoi tinh, giu luoi song de id khong bi dung lai; xoa moi canh nhu Renderer.reset"""
    if not m.dyn and id(m) in nho: return nho[id(m)][1]
    h = hashlib.sha256(bytes([bool(m.dyn)]))
    for a in (m.P, m.T, m.N, m.UV, m.C):
        h.update(b'-' if a is None else repr(a.shape).encode()); h.update(b'' if a is None else np.ascontiguousarray(a).tobytes())
    for e, x in getattr(m, 'xa', None) or (): h.update(repr(float(e)).encode() + _dau_luoi(x, nho))
    d = h.digest()
    if not m.dyn: nho[id(m)] = (m, d)
    return d
def dau_khung(F, nho):
    """dau cua moi thu trong Frame ma Renderer.render doc. Them dau vao cho render thi them vao day, khong thi dem render giu nham hinh cu"""
    h = hashlib.sha256(); e = dict(ENV); e.update(F.env)
    if AGX is not None: e['agx'] = AGX
    for k in sorted(e): h.update(k.encode() + np.asarray(e[k], np.float64).tobytes())
    h.update(repr((float(BAO_HOA), float(XA_PX), len(F.it), len(F.pts), len(F.occ), len(F.mem), len(F.decal))).encode())
    for a in (F.pts, F.occ, F.mem, F.cam, F.shadow): h.update(np.asarray(a, np.float32).tobytes())
    for q in F.decal[:16]: h.update(np.asarray(q[0], np.float32).tobytes() + TEXD[q[1]] + TEXD[q[2]] + np.asarray(q[3:], np.float32).tobytes())
    for mesh, mi, fl, seed, m in F.it: h.update(_dau_luoi(mesh, nho) + MATD[mi] + np.array([fl, seed, *np.asarray(m)[:3].ravel()], np.float32).tobytes())
    return h.digest()
class Renderer:
    def __init__(s): s.reg = {}; s.dynP = {}; s.baked = False
    def reset(s): s.reg = {}; s.dynP = {}; s.baked = False
    def _mesh(s, i, m, PP=None):
        lib.r_mesh(i, len(m.P), len(m.T), fp(m.P), fp(m.N), fp(m.C) if m.C is not None else None, fp(m.UV) if m.UV is not None else None, ip(m.T), fp(PP) if PP is not None else None)
    def _chon(s, mesh, m, cam, H):
        """luoi gian luoc cho vat o xa: ban tho nhat co do lech chieu len khung duoi XA_PX diem anh"""
        ty = np.linalg.norm(m[:3, :3], axis=0).max(); c, r = mesh.cau; d = np.linalg.norm(m[:3, :3] @ c + m[:3, 3] - cam[:3]) - r * ty
        if d <= .1: return mesh
        px = ty * H / (2 * math.tan(math.radians(cam[6]) / 2) * d)
        return next((x for e, x in mesh.xa if e * px < XA_PX), mesh)
    def items(s, F, Fp, H=1920):
        rows = np.zeros((len(F.it), 28), np.float32); lan = {}  # lan thu may luoi tinh nay xuat hien trong khung: khoa theo no, khong theo so thu tu vat, de them bot vat khac giua canh khong mat phan da nuong
        for k, (mesh, mi, fl, seed, m) in enumerate(F.it):
            if getattr(mesh, 'xa', None) and not fl & 16: mesh = s._chon(mesh, m, F.cam, H)
            if not fl & 16 and not mesh.dyn and abs(np.linalg.det(m[:3, :3])) < 1e-14: mesh = DIEM  # vat dang an (ty le 0): khoi chieu ca luoi
            pm, pM = (Fp.it[k][0], Fp.it[k][4]) if Fp is not None and len(Fp.it) == len(F.it) else (mesh, m)
            if pM is not m and abs(np.linalg.det(pM[:3, :3])) < 1e-6 * abs(np.linalg.det(m[:3, :3])): pM = m  # khung truoc con an (ty le 0): khong nhoe tu mot diem ra
            if mesh.dyn:
                i = 16000 + k; PP = pm.P if pm.P.shape == mesh.P.shape else None; s._mesh(i, mesh, PP)
            else:
                key_ = id(mesh)
                if fl & 16 and not fl & 64: lan[key_] = lan.get(key_, -1) + 1; key_ = (key_, lan[key_])
                if key_ not in s.reg:
                    s.reg[key_] = (len(s.reg), mesh); s._mesh(s.reg[key_][0], mesh)
                i = s.reg[key_][0]
            rows[k, :4] = i, mi, fl, seed; rows[k, 4:16] = m[:3].ravel(); rows[k, 16:28] = pM[:3].ravel()
        return rows
    def render(s, F, Fp, W, H, ss=15, shres=2560, noi=False):
        """noi=True: khung nay noi tiep khung vua dung (cung canh, cach mot nhip), ban do tia dung lai anh sang doi cua khung truoc"""
        if TIA: lib.r_noi(int(noi))
        e = dict(ENV); e.update(F.env)
        if AGX is not None: e['agx'] = AGX
        ev = np.array([*e['sun'], *e['sunc'], *e['sky'], *e['gnd'], *e['filld'], *e['fillc'], *e['fogc'], e['fog'], e['soft'], e['exposure'], e['sat'] * BAO_HOA, e['vig'], e['bloom'], e['warm'], *e['skyt'], *e['skyh'], e['clouds'], e['water_y'], e['ript'], e['refl'], e['contrast'], e['lift'], e['ngoai'], e['suong'], e['suong_g'], e['suong_cao'], e['suong_nang'], e['suong_den'], e['bong_den'], e['agx']], np.float32)
        pts = np.array(F.pts or [[0] * 7], np.float32).ravel(); occ = np.array(F.occ or [[0] * 4], np.float32).ravel()
        lib.r_env(fp(ev), fp(pts), len(F.pts), fp(occ), len(F.occ))
        rows = s.items(F, Fp, H)
        mem = np.array(F.mem or [[0] * 11], np.float32); lib.r_soft(len(F.mem), fp(mem))
        dc = np.array([[*q[0][:3].ravel(), *q[1:]] for q in F.decal[:16]] or [[0] * 16], np.float32); lib.r_dan(min(16, len(F.decal)), fp(dc))
        if not TIA and not s.baked:
            sun = np.array(nz(np.array(e['sun'], float)), np.float32); lib.r_bake(fp(rows), len(rows), fp(sun), fp(np.array(e['sunc'], np.float32)), fp(np.array(e['sky'], np.float32)), 96, C.c_float(.7)); s.baked = True
        out = np.zeros((H, W, 3), np.uint8); shc = np.array(F.shadow, np.float32)
        cam = F.cam; camp = Fp.cam if Fp is not None else F.cam
        lib.r_frame(fp(rows), len(rows), fp(cam), fp(camp), W, H, ss, fp(shc), shres, out.ctypes.data_as(C.POINTER(C.c_uint8)))
        return out
