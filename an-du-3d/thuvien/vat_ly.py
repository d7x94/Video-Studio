"""Vat ly nho cho canh ngan: day mem (day, ve_day), tay hai khop (khop), hat co gio xoay va va cham (bay, hat).
Cach lam theo SpringBoneSimulator3D, TwoBoneIK3D, ParticleProcessMaterial cua Godot Engine 4.8, viet lai cho bo dung nay.
Moi ham tinh lai tu dau canh theo buoc co dinh 1/120 giay nen chi phu thuoc giay t: dung khung nao truoc cung ra mot ket qua.
Dung: from vat_ly import * sau from kit import *. Vi du trong references/ngu-phap-hinh.md, muc "Day, tay cham vat, hat"."""
import math
import numpy as np
from lib import M, T, Sc, Rx, Ry, nz, rng, tube

__all__ = ['day', 've_day', 'khop', 'dich_tay', 'tron_khuyu', 'xoay_khi', 'bay', 'hat']
B = 1 / 120  # buoc mo phong, khong doi theo khung hinh

# ---------- vat can: ('cau', tam, ban kinh) | ('nang', dau, cuoi, ban kinh) | ('hop', goc nho, goc lon) | ('san', cao do) ----------
def _ra(X, r, vat):
    """day cac diem X (..., 3) ban kinh r ra khoi vat can. Tra (X moi, phap tuyen; 0 la khong cham)"""
    X = X.copy(); N = np.zeros_like(X)
    for v in vat:
        k = v[0]
        if k == 'san': d = X[..., 1] - v[1] - r; n = np.broadcast_to([0., 1., 0.], X.shape)
        elif k in ('cau', 'nang'):
            a = np.asarray(v[1], float); c = a; R = v[-1]
            if k == 'nang':
                p = np.asarray(v[2], float) - a; c = a + np.clip(((X - a) @ p) / max(p @ p, 1e-12), 0, 1)[..., None] * p
            q = X - c; l = np.sqrt((q * q).sum(-1)); n = np.where((l > 1e-9)[..., None], q / np.maximum(l, 1e-9)[..., None], [0., 1., 0.]); d = l - R - r
        elif k == 'hop':
            a, b = np.asarray(v[1], float) - r, np.asarray(v[2], float) + r; e = np.concatenate([a - X, X - b], -1); i = e.argmax(-1); d = e.max(-1)
            n = np.concatenate([-np.eye(3), np.eye(3)])[i]  # mat gan nhat
        else: raise ValueError(f"vat can khong ro: {k!r} (co: cau, nang, hop, san)")
        tr = d < 0
        if tr.any(): X[tr] -= (n * d[..., None])[tr]; N[tr] = n[tr]
    return X, N

# ---------- day mem ----------
def day(t, f, dai=None, n=6, hz=0., tat=.25, can=1.2, nang=9.8, vat=(), r=.012):
    """Day, rau, tua noi vao vat dang chay. Tra cac diem (..., n + 1, 3) o giay t; diem dau luon dinh vao vat.
    f(s): dang nghi cua day o giay s, toa do the gioi, mang (..., n + 1, 3); hoac chi diem treo (3 so) kem dai= chieu dai: day tha thang xuong.
    hz: do cung, nhip keo ve dang nghi (0 = day mem chi co trong luc; rau, que mem 3 den 6). tat: 1 la khong rung. Co hz thi nen dat nang=0 de dung yen dung dang nghi.
    can: suc can khong khi. vat: vat can, hoac ham vat(s) neu vat can chay; r: ban kinh day."""
    if dai is not None:
        g = f; tha = np.stack([np.zeros(n + 1), -np.linspace(0, dai, n + 1), np.zeros(n + 1)], 1)
        def f(s): return np.asarray(g(s), float) + tha
    goc = np.asarray(f(t), float)
    V = vat if callable(vat) else (lambda s: vat)
    if t <= 0 and not len(V(0.)): return goc
    w = 2 * math.pi * hz; h2 = B * B; giu = math.exp(-(can + 2 * tat * w) * B); keo = w * w * h2; roi = np.array([0, -nang * h2, 0])
    lech = np.array([.012, 0, .008]) * nang * h2  # chi khi co vat can: day roi thang dung xuong mat phang khong co huong nao de nga nen dung nguoc len, lech mot chut thi nam xuong
    def buoc(X, Xc, s):
        Q = np.asarray(f(s), float); Y = X + (X - Xc) * giu + roi + ((Q - X) * keo if hz else 0); vc = V(s)
        if len(vc): Y = Y + lech
        L = np.sqrt((np.diff(Q, axis=-2) ** 2).sum(-1)); Y[..., 0, :] = Q[..., 0, :]; bu = np.zeros_like(Y)
        for lan in range(2 if len(vc) else 1):
            if len(vc): Y[..., 1:, :] = _ra(Y[..., 1:, :], r, vc)[0]
            for i in range(L.shape[-1]):
                d = Y[..., i + 1, :] - Y[..., i, :]; e = d * (L[..., i] / np.maximum(np.sqrt((d * d).sum(-1)), 1e-9) - 1)[..., None]; Y[..., i + 1, :] += e; bu[..., i, :] += e
        return Y, X + bu * .9  # keo dot sau thi dot truoc bi giat nguoc lai: khong bu thi day tu sinh nang luong, lac mai
    X = Xc = np.asarray(f(0.), float)
    if len(V(0.)):  # vat can de len day ngay tu dau: cho day nam yen truoc khi canh bat dau
        if _ra(X[..., 1:, :], r, V(0.))[1].any():  # dang nghi xuyen vat can: uon nhe de cac dot bi day ra khong don vao mot cho
            X = Xc = X + np.arange(X.shape[-2])[:, None] * np.sqrt((np.diff(X, axis=-2) ** 2).sum(-1)).mean() * [.15, 0, .1]
        for _ in range(240): Y, _x = buoc(X, Xc, 0.); X, Xc = Y, Y - (Y - X) * .9
        Xc = X
    if t <= 0: return X + (goc[..., :1, :] - X[..., :1, :])
    k = int(t / B)
    for i in range(1, k + 2): truoc = X; X, Xc = buoc(X, Xc, i * B)
    P = truoc + (X - truoc) * (t / B - k); return P + (goc[..., :1, :] - P[..., :1, :])

def ve_day(F, P, day_, mat_, seg=8, n=None, m=None, **kw):
    """ve day qua cac diem P (n + 1, 3); day_: ban kinh, hoac [goc, ..., ngon]"""
    x = tube(P, day_, seg, n=n or 3 * len(P)); x.dyn = True; F.add(x, mat_, m, **kw)

# ---------- tay hai khop ----------
def khop(vai, tay, l1, l2, cuc=(0, -1, 0)):
    """Vai co dinh, ban tay dat dung diem `tay`, khuyu tu gap ve phia vecto `cuc`; do dai hai doan khong doi.
    Qua tam voi thi tay duoi thang het co ve phia do. Tra (khuyu, ban tay that)"""
    vai, tay, cuc = (np.asarray(v, float) for v in (vai, tay, cuc)); d = tay - vai; D = float(np.linalg.norm(d)); u = d / D if D > 1e-6 else np.array([0, -1., 0])
    D = min(max(D, abs(l1 - l2) + 1e-4), (l1 + l2) * .999); a = (D * D + l1 * l1 - l2 * l2) / (2 * D); h = math.sqrt(max(l1 * l1 - a * a, 0))
    p = cuc - u * (cuc @ u)
    if p @ p < 1e-8: p = np.cross(u, [1., 0, 0] if abs(u[0]) < .9 else [0, 0, 1.])
    return vai + u * a + nz(p) * h, vai + u * D

def dich_tay(x, mac_dinh):
    """x: None | (x, y, z) | (x, y, z, k); k 0..1 tron tu dang san `mac_dinh` toi diem can cham"""
    if x is None: return None
    x = np.asarray(x, float); k = 1. if len(x) == 3 else float(np.clip(x[3], 0, 1))
    return None if k <= 0 else np.asarray(mac_dinh, float) * (1 - k) + x[:3] * k

def tron_khuyu(x, cu, moi):
    """khuyu di dan tu cho cu (dang san) sang cho moi (khop) trong nua dau cua k, khong nhay ngay khi k vua khac 0"""
    k = 1. if len(x) == 3 else min(1., 2 * float(x[3])); k = k * k * (3 - 2 * k); return cu * (1 - k) + moi * k

# ---------- hat ----------
def xoay_khi(P, s, day_=4.):
    """gio xoay khong nguon (rot cua mot the song sin, nen hat khong don cuc), do lon co 1"""
    x, y, z = (P * day_).T; a = s * .9; O = np.zeros_like(P)
    for k, (c, q) in enumerate(((1., 0.), (2.1, 1.7))):
        b = 1 / (1 + k)
        O[:, 0] += b * (np.cos(c * y + q + a) - np.sin(c * z - a * 1.3 + q)); O[:, 1] += b * (np.cos(c * z + q * 2 - a) - np.sin(c * x + a + q)); O[:, 2] += b * (np.cos(c * x - q + a * 1.1) - np.sin(c * y - a * .7 - q))
    return O * .6

_NHO = {}
def bay(t, p0, v0, sinh=0., can=1.2, nang=9.8, xoay=0., day_=4., vat=(), nay=.35, r=.02, ma_sat=.5):
    """Hat bay, tra (vi tri (n, 3), tuoi (n,)); tuoi am la chua sinh. p0, v0: vi tri, van toc dau (n, 3); sinh: giay sinh tung hat.
    xoay: van toc gio xoay (m/giay; khoi, bui .5 den 1.5), can phai du lon thi hat moi theo gio. vat: vat can dung yen; nay: do nay; ma_sat: mat bao nhieu toc do ngang moi lan cham."""
    p0 = np.asarray(p0, float); v0 = np.broadcast_to(np.asarray(v0, float), p0.shape); sinh = np.broadcast_to(np.asarray(sinh, float), p0.shape[:1]); vat = tuple(vat)
    K = (p0.tobytes(), v0.tobytes(), sinh.tobytes(), can, nang, xoay, day_, repr(vat), nay, r, ma_sat); k = max(0, int(t / B))
    if K not in _NHO:
        if len(_NHO) > 40: _NHO.clear()
        _NHO[K] = ([p0.astype(np.float32)], [p0.copy(), v0.copy()])
    L, S = _NHO[K]
    while len(L) < k + 2:  # nho cac buoc da tinh: khung sau chi tinh them phan moi
        s = len(L) * B; P, V = S; h = np.clip(s - sinh, 0, B)[:, None]  # hat sinh giua buoc thi chi di phan con lai
        gio = xoay_khi(P, s, day_) * xoay if xoay else 0.
        V = V + ((gio - V) * can + [0, -nang, 0]) * h; P = P + V * h
        if vat:
            P, N = _ra(P, r, vat); vn = (V * N).sum(1, keepdims=True); cham = vn < 0
            if cham.any():
                doc = N * vn; bat = np.where(vn < -.35, -nay, 0.); V = np.where(cham, (V - doc) * np.where(vn < -.35, 1 - ma_sat, math.exp(-8 * ma_sat * B * 2)) + doc * bat, V)
        S[:] = [P, V]; L.append(P.astype(np.float32))
    x = t / B - k if t > 0 else 0.; return L[k] * (1 - x) + L[k + 1] * x, t - sinh

def hat(F, t, t0, c, n=40, v=(0, 2., 0), toa=1., rong=.05, keo=0., co=.03, song=1.2, mesh=None, mat_='dust', mau=None, a=.4, no=1.5, seed=5, **kw):
    """Phun n hat tu c luc t0. v: huong phun, toa: do toe (m/giay), rong: be rong mieng phun, keo: phun keo dai bao nhieu giay, co: co hat, song: giay song.
    mesh, mat_: hat cung (gao, manh vo, la). mau='#...' : hat mem (khoi, bui, hoi nuoc), no dan `no` lan, dam a. Con lai (can, nang, xoay, vat, nay...) nhu bay().
    Gao roi nay tren ban: vat=[('hop', (-.5, .7, -.3), (.5, .8, .3)), ('san', 0)]. Khoi: mau='#8a8580', nang=-.6, can=3, xoay=.8"""
    q = rng(seed); z = q.normal(0, 1, (n, 3)); w = q.random((n, 4)); p0 = np.asarray(c, float) + z * rong * [1, .4, 1]; v0 = np.asarray(v, float) + q.normal(0, 1, (n, 3)) * toa
    kw.setdefault('r', co * .5); P, tuoi = bay(t - t0, p0, v0, w[:, 0] * keo, **kw)
    if mau is None and mesh is None: from kit import DUST as mesh
    for i in range(n):
        u = tuoi[i] / (song * (.7 + .6 * w[i, 1])); vis = t > t0 and 0 < u < 1; s = co * (.6 + .8 * w[i, 2])
        if mau is not None:
            if vis: F.soft(tuple(P[i]), s * (1 + (no - 1) * u), mau, a * min(1, u / .08) * (1 - u) ** 1.1, noise=.7, seed=i * .31)
            continue
        s = s * min(1, (1 - u) / .15) * min(1, tuoi[i] / .05) if vis else 0.; q_ = min(tuoi[i], .9) * (3 + 6 * w[i, 3])
        F.add(mesh, mat_, M(T(P[i]), Ry(i + q_), Rx(i * .7 + q_ * 1.3), Sc(max(s, 0.))), cast=False, seed=(i * .13) % 1)
