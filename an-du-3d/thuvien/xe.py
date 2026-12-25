"""O to do choi (truoc khi hoa thanh mu), bien bao, bang, den giao thong, buom, lich."""
import math, numpy as np
from lib import *
from assets import card
import mu_bh, pho  # noqa: F401 (dang ky chat lieu den_do, den_tat, mu_kim, mu_vien, n_sat)
from PIL import Image, ImageDraw
from lib import FONT
PI = math.pi

# ---------- xe do choi ----------
XE_MAU = ['#e8b01c', '#b8382b', '#1f7a78', '#e6dec8', '#27426b', '#8aa878', '#d9879b', '#dfe2e8', '#73777f', '#d9601f', '#2f3138']
for k, c in enumerate(XE_MAU): mat(f'xe_{k}', 6, c, rough=.16, spec=.8, bump=0)
mat('xe_lop', 0, '#1d1c1f', '#121114', rough=.75, spec=.2, bump=.3)
mat('xe_mam', 5, '#d0d5da', '#98a0a8', rough=.3, spec=.8)
mat('xe_kinh', 6, '#142230', rough=.04, spec=1.0, bump=0)
mat('xe_den', 12, '#fff2c0', emis=.5)
BODY = rbox(.36, .15, .66, .065, .03)
CAB = rbox(.31, .15, .33, .075, .03)
WIN = rbox(.314, .072, .245, .03, .03)
WINF = rbox(.25, .072, .334, .03, .03)
def _wheel(r, w):
    return lathe([(0, -w / 2), (r * .72, -w / 2), (r, -w * .28), (r, w * .28), (r * .72, w / 2), (0, w / 2)], 24).xf(Rz(PI / 2))
WHEEL = _wheel(.085, .072)
HUB = _wheel(.042, .078)
SPOKE = rbox(.081, .014, .066, .005)
HL = ellipsoid(.032, .022, .014, 12, 8)
def toycar(F, m, i, walk=0.0, brake=0.0, scale=1.0, occ=True, t=0.0):
    b = M(m, Sc(scale))
    F.add(BODY, f'xe_{i % 11}', M(b, T(0, .165, 0)))
    F.add(CAB, f'xe_{i % 11}', M(b, T(0, .285, -.04)))
    F.add(WIN, 'xe_kinh', M(b, T(0, .295, -.04)), cast=False)
    F.add(WINF, 'xe_kinh', M(b, T(0, .295, -.04)), cast=False)
    for sx in (-1, 1):
        for sz in (-1, 1):
            w = M(b, T(sx * .185, .085, sz * .21), Rx(walk * .9))
            F.add(WHEEL, 'xe_lop', w); F.add(HUB, 'xe_mam', w); F.add(SPOKE, 'xe_lop', M(w, T(sx * .006, 0, 0)), cast=False)
        F.add(HL, 'xe_den', M(b, T(sx * .11, .18, .332)), cast=False)
        F.add(HL, 'den_do' if brake > .35 else 'den_tat', M(b, T(sx * .11, .18, -.332)), cast=False)
    if occ: F.occ.append((m[0, 3], .16, m[2, 3], .3 * scale))

# ---------- bien ----------
STICK = tube([(0, 0, 0), (0, .5, 0), (0, 1, 0)], 1.0, 10, caps=False)
FRAMES = {}
def sign(F, m, key_, lines, w=1.0, h=.5, y=1.0, bg='#f6f0dd', fg='#a3241a', weights=None, border=True, s=1.0, legs=True, rot=0.0):
    """bien dung tren hai cot sat, tam bang o cao do y; mat huong +z"""
    base = M(m, Sc(max(s, 1e-4)))
    face = M(base, T(0, y, 0), Rz(rot))
    k = (round(w, 3), round(h, 3))
    if k not in FRAMES: FRAMES[k] = (rbox(w + .06, h + .06, .05, .02), quad(w, h, 6))
    a, b = FRAMES[k]
    mt = card(key_, lines, 1024, max(64, int(1024 * h / w)), bg=bg, fg=fg, border=(fg if isinstance(fg, str) else fg[0]) if border else None, weights=weights)
    F.bien.append((' '.join(lines), (np.array([[sx * w / 2, sy * h / 2, .03, 1.] for sx in (-1, 1) for sy in (-1, 1)]) @ face.T)[:, :3]))
    F.add(a, 'n_sat', face); F.add(b, mt, M(face, T(0, 0, .028)), cast=False)
    if legs:
        for sx in (-1, 1):
            F.add(STICK, 'mu_kim', M(base, T(sx * w * .36, 0, -.03), Sc(.018, y - h * .3, .018)))

def _round_tex(key_, txt, small=None):
    if key_ in MATS: return key_
    n = 512; im = Image.new('RGB', (n, n), '#c32a1e'); d = ImageDraw.Draw(im)
    d.ellipse([62, 62, n - 62, n - 62], fill='#f8f4e8')
    d.text((n / 2, n / 2 - (34 if small else 0)), txt, font=FONT(220, 'Black'), fill='#1d1a18', anchor='mm')
    if small: d.text((n / 2, n / 2 + 108), small, font=FONT(66, 'Black'), fill='#1d1a18', anchor='mm')
    return mat(key_, 6, '#ffffff', rough=.3, spec=.4, bump=0, tex=texture(key_, im))
def _disc(r, seg=72):
    a = np.linspace(0, 2 * PI, seg + 1)
    P = [(0, 0, 0)] + [(r * math.cos(x), r * math.sin(x), 0) for x in a]
    UV = [(.5, .5)] + [(.5 + .5 * math.cos(x), .5 + .5 * math.sin(x)) for x in a]
    Tt = [(0, i, i + 1) for i in range(1, seg + 1)]
    return Mesh(np.array(P), np.array(Tt), np.tile([0, 0, 1.], (len(P), 1)), UV=np.array(UV))
DISC = _disc(1.0)
DBACK = lathe([(0, -.03), (1.04, -.03), (1.04, .0), (0, .0)], 72, smooth=False).xf(Rx(PI / 2))
def round_sign(F, m, key_, txt, r=.3, y=.9, small=None, s=1.0):
    base = M(m, Sc(max(s, 1e-4)))
    face = M(base, T(0, y, 0))
    F.add(DBACK, 'mu_kim', M(face, Sc(r, r, 1)))
    F.add(DISC, _round_tex(key_, txt, small), M(face, T(0, 0, .004), Sc(r)), cast=False)
    F.bien.append((txt, (np.array([[sx * r, sy * r, .02, 1.] for sx in (-1, 1) for sy in (-1, 1)]) @ face.T)[:, :3]))
    F.add(STICK, 'mu_kim', M(base, T(0, 0, -.05), Sc(.022, y, .022)))

mat('denvang', 12, '#ffc21a', emis=1.4)
mat('denxanhla', 12, '#2bd66a', emis=1.2)
HOUSING = rbox(.17, .46, .13, .05)
BULB = ellipsoid(.048, .048, .03, 16, 10)
def traffic_light(F, m, s=1.0, which=0):
    b = M(m, Sc(max(s, 1e-4)))
    F.add(STICK, 'n_sat', M(b, Sc(.032, 1.1, .032)))
    F.add(HOUSING, 'n_sat', M(b, T(0, 1.32, 0)))
    for k, (mm, off) in enumerate((('den_do', 'den_tat'), ('denvang', 'mu_vien'), ('denxanhla', 'mu_vien'))):
        F.add(BULB, mm if k == which else off, M(b, T(0, 1.45 - k * .13, .06)), cast=False)

# ---------- buom ----------
FORE = [(0, .02), (.35, .52), (.78, .86), (1.0, .82), (.98, .55), (.82, .22), (.55, .06), (0, -.02)]
HIND = [(0, .0), (.48, -.04), (.72, -.22), (.68, -.52), (.45, -.68), (.20, -.58), (.05, -.30)]
def _wtex(key_, pts, spots):
    if key_ in MATS: return key_
    n = 512; im = Image.new('RGB', (n, n), '#17100c'); d = ImageDraw.Draw(im)
    xy = lambda p: (p[0] * (n - 1), (1 - (p[1] + 1) / 2) * (n - 1))
    P_ = np.array([xy(p) for p in pts]); c = P_.mean(0)
    d.polygon([tuple(c + (q - c) * .80) for q in P_], fill='#ff9a12')
    d.polygon([tuple(c + (q - c) * .46) for q in P_], fill='#ffc93a')
    root = xy((0, 0))
    for q in P_[::6]: d.line([root, tuple(q)], fill='#17100c', width=9)
    for q in spots:
        x, y = xy(q); d.ellipse([x - 9, y - 9, x + 9, y + 9], fill='#fff6df')
    return mat(key_, 6, '#ffffff', rough=.65, spec=.2, bump=0, tex=texture(key_, im))
def _wmesh(pts, sc):
    P_ = [(0., 0., 0.)] + [(sc * x, 0., sc * z) for x, z in pts]
    UV = [(0., .5)] + [(x, (z + 1) / 2) for x, z in pts]
    Tt = [(0, i + 1, i) for i in range(1, len(pts))]
    return Mesh(np.array(P_), np.array(Tt), np.tile([0, 1., 0], (len(P_), 1)), UV=np.array(UV))
mat('than_buom', 0, '#241610', rough=.7, spec=.2)
def _muot(P, n=6):
    Q = []
    for i in range(len(P)):
        p0, p1, p2, p3 = (np.array(P[(i + j - 1) % len(P)]) for j in range(4))
        for u in np.linspace(0, 1, n, endpoint=False):
            Q.append(tuple(.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u ** 3)))
    return Q
FORE, HIND = _muot(FORE), _muot(HIND)
W1, W2 = _wmesh(FORE, .15), _wmesh(HIND, .15)
def butterfly(F, pos, g, yaw=0.0, s=1.0, pitch=0.0):
    m1 = _wtex('wing_f', FORE, [(.86, .76), (.93, .66), (.92, .54), (.72, .76), (.84, .40)])
    m2 = _wtex('wing_h', HIND, [(.62, -.44), (.50, -.58), (.66, -.28), (.34, -.58)])
    fl = .15 + .75 * abs(math.sin(g * 15))
    m = M(T(pos), Ry(yaw), Rx(pitch), Sc(s))
    F.add(BODY_B, 'than_buom', m)
    F.add(HEAD_B, 'than_buom', M(m, T(0, 0, .085)))
    for sg in (-1, 1):
        w = M(m, Sc(sg, 1, 1), Rz(fl))
        F.add(W1, m1, M(w, T(.008, .001, .02)), two=True, cast=False)
        F.add(W2, m2, M(w, T(.008, -.001, -.01)), two=True, cast=False)
        F.add(ANT_B, 'than_buom', M(m, T(sg * .012, .004, .09), Ry(sg * .45), Rx(-.35)), cast=False)
BODY_B = ellipsoid(.016, .016, .085, 12, 10)
HEAD_B = ellipsoid(.018, .018, .018, 10, 8)
ANT_B = tube([(0, 0, 0), (0, .012, .04), (0, .03, .075)], .0035, 6)

# ---------- thuoc day vong tron ----------
mat('thuoc', 0, '#ffd21f', '#e6b60c', rough=.45, spec=.35, bump=.1)
mat('thuoc_vach', 0, '#201a12', rough=.6, spec=.1)
def _arc(r0, r1, a0, a1, y, n=8):
    def f(U, V):
        a = a0 + (a1 - a0) * U; r = r0 + (r1 - r0) * (1 - V)
        return np.stack([r * np.sin(a), np.full_like(a, y), r * np.cos(a)], -1)
    m = surf(f, n, 2, wrap=False); m.N = np.tile(np.array([0, 1., 0], np.float32), (len(m.P), 1)); return m
NT = 92
TAPE = [_arc(3.02, 3.17, k * 2 * PI / NT, (k + 1.02) * 2 * PI / NT, .010) for k in range(NT)]
TICK = [_arc(3.02, 3.12 if k % 4 == 0 else 3.07, k * 2 * PI / NT, k * 2 * PI / NT + .006, .012, 2) for k in range(NT)]
def tape(F, k, a0=0.0):
    """k 0..1: phan vong da keo thuoc"""
    n = int(round(k * NT))
    for i in range(NT):
        m = Ry(a0) if i < n else Sc(0)
        F.add(TAPE[i], 'thuoc', m, cast=False); F.add(TICK[i], 'thuoc_vach', m, cast=False)

# mui ten son tren mat duong
def _arrow_arc(a0, a1, r, w, y=.008, head=.09):
    ms = [_arc(r - w / 2, r + w / 2, a0, a1 - np.sign(a1 - a0) * head, y, 40)]
    s = np.sign(a1 - a0); b = a1 - s * head
    P = [((r - w * 1.3) * math.sin(b), y, (r - w * 1.3) * math.cos(b)), ((r + w * 1.3) * math.sin(b), y, (r + w * 1.3) * math.cos(b)), (r * math.sin(a1), y, r * math.cos(a1))]
    tri = [(0, 1, 2)] if s < 0 else [(0, 2, 1)]
    ms.append(Mesh(np.array(P), np.array(tri), np.tile([0, 1., 0], (3, 1)), UV=np.zeros((3, 2))))
    return merge(ms)
ARROW_FWD = _arrow_arc(-.55, .55, 3.10, .12)
ARROW_BACK = _arrow_arc(.55, -.55, 4.08, .12)
mat('son_xanh', 12, '#35d977', emis=.35)
mat('son_do', 12, '#ff3b28', emis=.55)
