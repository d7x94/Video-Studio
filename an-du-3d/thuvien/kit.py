"""Phan dung chung cho canh.py cua moi du an: moc theo loi doc, khai bao canh, tho may, hieu ung hat."""
import math, json, os, numpy as np
import chay_moc
from lib import *; from assets import *; from sets import *; from props import *
from dong_tac import Buoc
PI = math.pi
N = json.load(open(os.path.join(os.environ["DU_AN"], "nhip.json"))); DUR = N["dai"]
A = lambda n: np.array(ARM[n], float)
SHOTS = []
def moc(cum, lan=1):
    """giay bat dau cua cum tu trong loi doc"""
    return chay_moc.tim(N["tu"], cum, lan)[0]
def shot(start, lui=.12):
    """@shot("cum tu") hoac @shot(giay): canh bat dau ngay truoc tieng do"""
    s = max(0., moc(start) - lui) if isinstance(start, str) else float(start)
    def deco(fn): SHOTS.append((fn.__name__, s, fn)); SHOTS.sort(key=lambda x: x[1]); return fn
    return deco

def weevil_at(F, x, z, hx, hz, walk=0., y=0., s=1.0, **kw):
    weevil(F, M(T(x, y, z), Ry(math.atan2(hx, hz))), walk=walk, scale=s, **kw)
    F.occ.append((x, y + .08 * s, z, .14 * s))
def _huong(t, path):
    p = path(t); q = path(t + .05); d = (q[0] - p[0], q[1] - p[1]); L = math.hypot(*d)
    if L < 1e-5:
        q = path(t + .3); d = (q[0] - p[0], q[1] - p[1])
        for i in range(1, 60):  # dung han: giu huong vua di, khong xoay ve phia truoc
            if math.hypot(*d) > 1e-5: break
            q = path(max(t - i * .05, 0)); d = (p[0] - q[0], p[1] - q[1])
    return p, d, L
def walker(F, t, path, s=1., speed=7., rau=False, **kw):
    """con mot di theo path(t) -> (x, z). rau=True: rau vung theo quan tinh; ton them khoang 20 ms moi con moi khung, chi bat cho con o gan may"""
    p, d, L = _huong(t, path); y = kw.get('y', 0.)
    if rau:
        def dat(u): a, h, _ = _huong(u, path); return M(T(a[0], y, a[1]), Ry(math.atan2(h[0], h[1] if abs(h[0]) + abs(h[1]) > 1e-6 else 1)))
        kw['rau'] = (t, dat)
    dist = 0; prev = path(0)
    for i in range(1, 9):
        cur = path(t * i / 8); dist += math.hypot(cur[0] - prev[0], cur[1] - prev[1]); prev = cur
    weevil_at(F, p[0], p[1], d[0] if abs(d[0]) + abs(d[1]) > 1e-6 else 0, d[1] if abs(d[0]) + abs(d[1]) > 1e-6 else 1, walk=Buoc(dist * speed / s, clip(L / .05 * speed / s / 1.2)), s=s, sai=clip(.25 / speed, .02, .075), **kw)

# ---------- hieu ung hat ----------
mat('dust', 0, '#e6c79a', '#c9a476', rough=1, spec=0)
DUST = ellipsoid(1, .8, 1, 8, 6)
def burst(F, t, t0, c, n=46, spd=1.7, size=.035, seed=5, mesh=None, mat_='dust', g=3.5, life=.6, floor=0.):
    r = rng(seed); a = r.random((n, 5))
    for i in range(n):
        u = t - t0; L = life * (.6 + .6 * a[i, 3]); s = 0.
        x, y, z = c
        if 0 < u < L:
            ang = a[i, 0] * 6.28; v = spd * (.35 + a[i, 1]); drag = (1 - math.exp(-3.5 * u)) / 3.5
            x += math.cos(ang) * v * drag; z += math.sin(ang) * v * drag; y += (a[i, 2] * spd) * drag * 1.4 - g * u * u * .25
            y = max(floor + .01, y); s = size * (.5 + a[i, 4]) * min(1, u / .06) * (1 - (u / L) ** 2)
        F.add(mesh or DUST, mat_, M(T(x, y, z), Ry(i + u * 3), Rx(u * 7 + i), Sc(max(s, 0))), cast=False, seed=(i * .13) % 1)
def flying_grains(F, t, t0, src, vel, n=60, spread=.45, rate=.008, floor=.02, seed=7, scale=1., die=9.):
    r = rng(seed); a = r.normal(0, 1, (n, 3)); k = r.random((n, 2))
    for i in range(n):
        u = t - t0 - i * rate; p = np.array(src, float); s = 0
        if u > 0:
            v = np.array(vel, float) + a[i] * spread; g = 6.
            th = (v[1] + math.sqrt(max(0, v[1] ** 2 + 2 * g * (p[1] - floor)))) / g; uu = min(u, th)
            p = p + v * uu; p[1] -= g * uu * uu / 2; s = scale if u < die else 0
        F.add(GRAIN_LO, 'rice', M(T(p), Ry(k[i, 0] * 6.28 + min(u, .6) * 9 * (u > 0)), Rx(k[i, 1] * .5 + max(0, min(u, .5)) * 6), Sc(s)), cast=s > 0, seed=(i * .17) % 1)

def rung(t, t0, manh=.6, tat=.5, hz=9., seed=0):
    """Rung may khi va cham: goc lech (ngang, doc, nghieng) bang radian. Do rung la binh phuong cua do manh con lai nen dau gat, cuoi em; duong rung la nhieu tron, khong lap deu nhu sin"""
    u = t - t0
    if not 0 <= u < tat: return 0., 0., 0.
    k = (manh * (1 - u / tat)) ** 2 * clip(u / .02); r = rng(977 + seed); a = r.uniform(-1, 1, (3, int(tat * hz) + 3)); a[:, 0] = np.where(r.random(3) < .5, -1, 1); i = int(u * hz); x = sm(0, 1, u * hz - i)
    d = a[:, i] * (1 - x) + a[:, i + 1] * x; return .035 * k * d[0], .045 * k * d[1], .03 * k * d[2]
def cam_move(F, t, ks_pos, ks_tgt, fov=36, ap=.006, focus=None, shake=0., roll=0., muot=False, cham=()):
    """muot=True: may troi lien qua cac moc, khong khung lai (key_muot). cham=[(giay, manh)]: rung khi va cham, tu tat trong khoang nua giay, manh 0..1 (xem rung)"""
    k = key_muot if muot else key; p = np.array(k(t, ks_pos), float); q = np.array(k(t, ks_tgt), float)
    for i, (t0, manh_) in enumerate(cham):
        dx, dy, r = rung(t, t0, manh_, seed=i); f = nz(q - p); ngang = nz(np.cross(f, [0, 1., 0])); q = q + (ngang * dx + np.cross(ngang, f) * dy) * np.linalg.norm(q - p); roll += r
    if shake:
        p = p + np.array([math.sin(t * 71), math.cos(t * 83), 0]) * shake; q = q + np.array([math.sin(t * 67 + 1), math.cos(t * 59), 0]) * shake
    F.camera(p, q, fov=fov(t) if callable(fov) else fov, ap=ap, focus=focus, roll=roll)
def lia(F, t, g, ra=.2, vao=.2, goc=.45, huong=1):
    """Chuyen canh lia nhoe (whip pan) qua diem cat: goi sau cam_move. Trong `ra` giay cuoi canh may quay ngoat
    sang mot phia va tang toc; canh sau goi lia(..., vao=...) cung `huong` thi bat dau lech phia nguoc lai va ham
    lai giua khung. Nhoe tu co vi bo dung lay may cua khung truoc. ra=0 hoac vao=0 de tat mot dau.
    huong 1: lia sang phai, -1: sang trai."""
    if NGANG: goc *= 1.3  # khung rong hon: quay them mot chut cho du nhoe
    # SHOTS[1:]: canh dau luon phu tu giay 0 (xem spans trong render.py) du moc cua no tre hon; t am la khung truoc, de nguyen cho co nhoe
    st = g - t; en = next((s for _, s, _ in SHOTS[1:] if s > st + 1e-6), DUR); a = 0.
    if ra and t > (en - st) - ra: a = huong * goc * ((t - (en - st - ra)) / ra) ** 2
    if vao and t < vao: a = -huong * goc * (1 - t / vao) ** 2
    if a and F.cam is not None:
        p = F.cam[:3].astype(float); d = F.cam[3:6] - p; c, s = math.cos(a), math.sin(a)
        F.cam[3:6] = p + np.array([c * d[0] - s * d[2], d[1], s * d[0] + c * d[2]])
def kit(F, g, light='sang', cal=('NĂM', '2026', 'bây giờ'), bars=True, **kw):
    F.env = dict(LIGHT[light]); kitchen(F, g, cal=cal, **kw); gobo(F, F.env['sun'], bars=bars) if light != 'xien' else gobo(F, F.env['sun'], at=(-1.48, 2.03, -3.), dist=3., w=1.5, h=1.62, bars=bars)

# nuoc ban: hat va vong lan tren mat ruong
WAVE = tube([(math.sin(a), 0, math.cos(a)) for a in np.linspace(0, 2 * PI, 48)], .011, 5, caps=False)
def splash_rings(F, t, pts, t0s):
    for i, ((x, z), t0) in enumerate(zip(pts, t0s)):
        burst(F, t, t0, (x, .0, z), 14, .55, .014, seed=200 + i, mat_='splash', g=4.5, life=.4)
        for k in range(2):
            u = t - t0 - k * .12; r = .03 + u * .28 if 0 < u < .55 else 0
            F.add(WAVE, 'splashring', M(T(x, -.002, z), Sc(r, .25 if r else 0, r)), cast=False, noreflect=True)
mat('splash', 4, '#dfe8ee', '#b9ccd8', rough=.1, spec=.8, scale=2, bump=0)
mat('splashring', 4, '#93a6a8', '#6f8588', rough=.1, spec=.8, scale=2, bump=0)
