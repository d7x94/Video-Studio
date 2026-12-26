"""Thu vien ca phe va giac ngu: hat ca phe, cai goi, la gan (nhan vat co tay chan, khong mat), ghe nhua do,
den cau treo, boi canh "trong dau" (head), quan via he (cafe, phin_cup), phong ngu (bedroom), do vat nghien cuu.
Dung sau kit: from caphe import *. Vi du: vi-du/caphe/."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from lib import *
from assets import card, hand, SHOE

PI = math.pi

# ---------------- chat lieu ----------------
mat('bean', 0, '#6a3316', '#3c1a0a', rough=.30, spec=.55, scale=6, bump=.10, wrap=.20)
mat('beancrease', 0, '#c98f55', '#8a5530', rough=.55, spec=.25, scale=8, bump=.10)
mat('limbbean', 0, '#4a220f', '#2c1208', rough=.45, spec=.35, scale=5, bump=.08)
mat('limbpil', 2, '#cfd6ea', '#9aa3c4', rough=.85, spec=.08, scale=60, bump=.2, wrap=.35)
mat('piping', 0, '#3c5598', '#24366c', rough=.55, spec=.25, bump=.05)
mat('mask', 2, '#2b2f63', '#171a3c', rough=.75, spec=.2, scale=55, bump=.2, wrap=.2)
mat('maskstar', 12, '#ffe9a0', emis=.5)
mat('mitten', 0, '#f2efe8', '#cfd2de', rough=.8, spec=.1, scale=6, bump=.1, wrap=.3)
mat('glove', 0, '#e9b184', '#c4885a', rough=.6, spec=.2, scale=4, bump=.1, wrap=.35)
mat('sneaker', 4, '#f0ece4', '#cfc8bc', rough=.35, spec=.5, scale=3, bump=.05)
mat('sneakred', 4, '#c8352a', '#8e1d16', rough=.3, spec=.55, scale=3, bump=.05)
mat('liver', 0, '#8e3327', '#56140f', rough=.34, spec=.5, scale=2.4, bump=.16, wrap=.35)
mat('liverlimb', 0, '#7a2c22', '#4a130e', rough=.45, spec=.35, scale=4, bump=.1, wrap=.3)
mat('pred', 4, '#e2342a', '#a81a14', rough=.22, spec=.6, scale=3, bump=.04)
mat('preddark', 4, '#86130f', '#4a0907', rough=.35, spec=.4, scale=3, bump=.04)
mat('shade', 4, '#2f8d86', '#155450', rough=.2, spec=.75, scale=3, bump=.05)
mat('shadein', 0, '#fff0cc', '#f0d9a0', rough=.8, spec=.05, emis=.25)
mat('shadeoff', 0, '#6e6a62', '#4e4b46', rough=.85, spec=.05)
mat('cord', 0, '#26211f', '#141110', rough=.6, spec=.3)
mat('brass', 5, '#c9a24a', '#8a6a24', rough=.3, spec=.9, scale=3, bump=.05)
mat('bulboff', 4, '#4a4e58', '#2c2f38', rough=.08, spec=1.0, scale=2, bump=0)
for _i in range(1, 9):
    mat(f'bulb{_i}', 12, '#ffd078', emis=.05 + 1.55 * _i / 8)
mat('gyri', 0, '#8a3f66', '#4e1f48', rough=.55, spec=.28, scale=1.6, bump=.25, wrap=.5)
mat('gyri2', 0, '#4f2458', '#2a1238', rough=.7, spec=.15, scale=1.4, bump=.2, wrap=.4)
mat('gyri3', 0, '#2d1644', '#180b2a', rough=.8, spec=.08, scale=1.2, bump=.2)
mat('rim', 1, '#8a5a32', '#43260f', rough=.45, spec=.4, scale=5, bump=.3)
mat('nstand', 1, '#7a4a28', '#3a1f0c', rough=.4, spec=.45, scale=6, bump=.25)
mat('blanket', 2, '#2f5f9e', '#1c3c6e', rough=.92, spec=.05, scale=34, bump=.45, wrap=.35)
mat('blanket2', 2, '#d8d2c4', '#aaa393', rough=.9, spec=.05, scale=40, bump=.35, wrap=.35)
mat('plaster', 3, '#46507e', '#343c64', rough=.9, spec=.0, scale=1.5, bump=.3)
mat('plasterwarm', 3, '#e8b960', '#cf9a46', rough=.9, spec=.0, scale=1.6, bump=.35)
mat('inox', 5, '#a7abb3', '#6d727c', rough=.24, spec=.9, scale=9, bump=.025)
mat('cafe', 4, '#3a1a08', '#1c0b03', rough=.04, spec=.9, scale=2, bump=0)
mat('cream', 4, '#f1e8d4', '#d6c7a4', rough=.15, spec=.7, scale=2, bump=.03)
mat('moonm', 12, '#fff3cf', emis=1.25)
mat('nightpane', 12, '#16265a', emis=.55)
mat('dusk', 12, '#ffd08a', emis=.8)
mat('frame', 1, '#d8cbb0', '#9c8a66', rough=.5, spec=.3, scale=6, bump=.2)
mat('steel', 5, '#d8dbe2', '#a8acb6', rough=.18, spec=1.0, scale=6, bump=.02)
mat('paper', 0, '#f3ecd8', '#dcd2b8', rough=.85, spec=.04, scale=7, bump=.12)
mat('cov_a', 0, '#b8452f', '#7e2a1c', rough=.55, spec=.25, bump=.1)
mat('cov_b', 0, '#2f6b72', '#1b444a', rough=.55, spec=.25, bump=.1)
mat('cov_c', 0, '#c9942e', '#8c661c', rough=.55, spec=.25, bump=.1)
mat('cov_d', 0, '#53498a', '#362e60', rough=.55, spec=.25, bump=.1)
mat('devbody', 4, '#d9dde4', '#b6bcc8', rough=.25, spec=.6, bump=.02)
mat('devdark', 4, '#222633', '#12151f', rough=.2, spec=.6, bump=.02)


def _dyn(m):
    m.dyn = True
    return m


def _col(m, c):
    m.C = np.ascontiguousarray(c, np.float32)
    return m


# ---------------- tay chan ----------------
def limb(F, pts, rad, mt, n=14, seg=12):
    F.add(_dyn(tube(pts, rad, seg, n=n)), mt)


def tay_dai(F, sh, hd, side, mt, r=(.040, .032, .028), bend=.07, mitt='glove', mr=.050, rot=None):
    """tay tu vai sh den ban tay hd (toa do the gioi); side +-1: khuyu cong ra phia do"""
    sh, hd = np.asarray(sh, float), np.asarray(hd, float)
    d = hd - sh
    mid = (sh + hd) / 2 + np.array([side * bend, -bend * .7, .01])
    limb(F, [sh, sh * .5 + mid * .5 + [side * bend * .25, 0, 0], mid, mid * .5 + hd * .5, hd], r, mt)
    e = nz(hd - mid)
    y = e
    x = nz(np.cross(y, [0, 0, 1.]) if abs(y[2]) < .9 else np.cross(y, [1., 0, 0]))
    z = np.cross(x, y)
    m = I()
    m[:3, 0] = x; m[:3, 1] = y; m[:3, 2] = z; m[:3, 3] = hd + e * mr * .55
    F.add(MITT, mitt, M(m, Sc(mr / .05)))
    F.add(THUMB, mitt, M(m, T(-side * .042 * mr / .05, -.008, .012), Rz(side * .9), Sc(mr / .05)))


MITT = ellipsoid(.046, .058, .036, 20, 14)
THUMB = ellipsoid(.018, .034, .018, 12, 10)


def leg(F, hip, foot, knee, mt, r=(.048, .036, .030), shoe='sneaker', yaw=0., size=.82, pitch=0.):
    hip, foot, knee = (np.asarray(v, float) for v in (hip, foot, knee))
    limb(F, [hip, hip * .45 + knee * .55, knee, knee * .45 + foot * .55, foot], r, mt)
    F.add(SHOE, shoe, M(T(foot[0], foot[1] - .004, foot[2]), Ry(yaw), Rx(pitch), T(0, 0, .042 * size), Sc(size)))


def shoulders(body, pts):
    return [body[:3, :3] @ np.array(p) + body[:3, 3] for p in pts]


# ---------------- hat ca phe ----------------
def _bean_mesh(nu=96, nv=64):
    W, H, D = .185, .245, .150

    def f(U, V):
        a = U * 2 * PI - PI
        b = (V - .5) * PI
        x = W * np.cos(b) * np.sin(a)
        y = H * np.sin(b)
        z = D * np.cos(b) * np.cos(a)
        front = np.clip((np.cos(a) - .15) / .5, 0, 1)
        cx = .060 * np.sin(y / H * 3.7)
        g = np.exp(-((x - cx) / .017) ** 2) * front * np.clip(1 - (np.abs(y) / H) ** 6, 0, 1)
        lip = np.exp(-((np.abs(x - cx) - .032) / .018) ** 2) * front * np.clip(1 - (np.abs(y) / H) ** 4, 0, 1)
        z = z - .052 * g + .008 * lip
        return np.stack([x, y, z], -1)
    m = surf(f, nu, nv)
    P = m.P
    x, y, z = P[:, 0], P[:, 1], P[:, 2]
    cx = .060 * np.sin(y / H * 3.7)
    g = np.exp(-((x - cx) / .0125) ** 2) * (z > 0) * np.clip(1 - (np.abs(y) / H) ** 6, 0, 1)
    body = Mesh(m.P, m.T, normals(m.P, m.T), m.UV)
    # phap tuyen tren duong khau
    body.N = np.where(np.abs(P[:, 2:3]) < .02, m.N, body.N).astype(np.float32)
    body.N = np.where(np.sum(body.N * m.N, 1, keepdims=True) < 0, -body.N, body.N).astype(np.float32)
    c = np.ones((len(P), 4), np.float32)
    c[:, 0] = 1 + 1.35 * g
    c[:, 1] = 1 + 1.60 * g
    c[:, 2] = 1 + 1.30 * g
    body.C = np.ascontiguousarray(c, np.float32)
    return body


BEAN = _bean_mesh()
BEAN_H = .245


def _crease():
    pts = []
    for y in np.linspace(-.212, .214, 30):
        x = .060 * math.sin(y / .245 * 3.7)
        cbx = math.sqrt(max(0, 1 - (y / .245) ** 2))
        a = math.asin(max(-1, min(1, x / (.185 * cbx))))
        z = .150 * cbx * math.cos(a) - .052 * max(0, 1 - (abs(y) / .245) ** 6) + .0035
        pts.append((x, y, z))
    return tube(pts, [.002, .0085, .0105, .0085, .002], 10, n=60)


CREASE = _crease()


def bean(F, x=0., z=0., y=0., yaw=0., s=1., pose='stand', t=0., hands=None, roll=0., sq=0., tag=None, step=None,
         seed=0., kick=1., occ=True, lean=0.):
    """hat ca phe. y: mat san (stand/walk) hoac mat ghe (sit). hands: (trai, phai) toa do cuc bo quanh than.
    pose: stand | walk | sit. step: pha buoc khi walk. tra ve tam than"""
    root = M(T(x, y, z), Ry(yaw), Sc(s))
    R3 = root[:3, :3]
    at = lambda p: R3 @ np.asarray(p, float) + root[:3, 3]
    legh = .175
    if pose == 'sit':
        cy = BEAN_H * (1 - sq) - .012
        czl = -.02
    else:
        bob = abs(math.sin(step * PI)) * .035 if (pose == 'walk' and step is not None) else math.sin(t * 2.6 + seed * 5) * .006
        cy = legh + BEAN_H * (1 - sq) + bob - .03
        czl = 0.
    body = M(root, T(0, cy, czl), Rz(roll + (math.sin(step * PI) * .09 if pose == 'walk' and step is not None else 0)), Rx(lean))
    bm_ = M(body, Sc(1 + sq * .5, 1 - sq, 1 + sq * .5))
    F.add(BEAN, 'bean', bm_, seed=seed)
    F.add(CREASE, 'beancrease', bm_, cast=False)
    if tag:
        key_, lines, w, h = tag[:4]
        bg = tag[4] if len(tag) > 4 else '#ffd23d'
        mt = card('tag_' + key_, lines, 512, int(512 * h / w), bg=bg, fg='#2a1406', border='#2a1406', noise=4)
        g = _tagquad(w, h)
        F.add(g, mt, M(body, T(0, -.095, .172 * (1 + sq * .5)), Rz(-.05)), cast=False)
        F.bien.append((' '.join(lines), np.array([(body @ np.array([sx * w / 2, -.045 + sy * h / 2, .18, 1.]))[:3] * 1 for sx in (-1, 1) for sy in (-1, 1)]) if s > .05 else np.zeros((4, 3))))
    # vai
    shl = shoulders(body, [(-.155, -.01, .03), (.155, -.01, .03)])
    if hands is None:
        sw = math.sin(t * 3 + seed * 7) * .012
        if pose == 'walk' and step is not None:
            a = math.sin(step * PI)
            hands = ((-.27, -.09, .02 + a * .11), (.27, -.09, .02 - a * .11))
        elif pose == 'sit':
            hands = ((-.235, -.17 + sw, .07), (.235, -.17 - sw, .07))
        else:
            hands = ((-.265, -.11 + sw, .04), (.265, -.11 - sw, .04))
    for k, sg in enumerate((-1, 1)):
        tay_dai(F, shl[k], (body @ np.array([*hands[k], 1.]))[:3], sg, 'limbbean', r=(.030 * s, .024 * s, .021 * s), bend=.055 * s, mr=.042 * s)
    for k, sg in enumerate((-1, 1)):
        if pose == 'sit':
            hip = at((sg * .085, cy - BEAN_H * .72, .02))
            ph = math.sin(t * 4.4 * (1 if kick else 0) + k * 2.6 + seed * 9) * .075 * kick
            knee = at((sg * .115, .03, .235))
            foot = at((sg * .125, -.245 + abs(ph) * .5, .235 + ph))
            leg(F, hip, foot, knee, 'limbbean', r=(.038 * s, .030 * s, .026 * s), yaw=yaw + sg * .15, size=.62 * s, pitch=-ph * 2.5)
        else:
            hip = at((sg * .085, cy - BEAN_H * .80, 0))
            st = 0 if step is None or pose != 'walk' else math.sin(step * PI + k * PI)
            up = 0 if step is None or pose != 'walk' else max(0, math.cos(step * PI + k * PI)) * .085
            foot = at((sg * .115, .033 + up, .005 + st * .13))
            knee = (hip + foot) / 2 + R3 @ np.array([sg * .02, 0, .05])
            leg(F, hip, foot, knee, 'limbbean', r=(.038 * s, .030 * s, .026 * s), yaw=yaw + sg * .22, size=.62 * s, pitch=-up * 3)
    if occ:
        F.occ.append((*at((0, cy, czl)), .15 * s))
    return at((0, cy, czl))


_TQ = {}


def _tagquad(w, h):
    if (w, h) not in _TQ:
        def f(U, V):
            x = (U - .5) * w
            y = (V - .5) * h
            z = -(x * x) / (2 * .16)
            return np.stack([x, y, z], -1)
        _TQ[(w, h)] = surf(f, 16, 4, wrap=False)
    return _TQ[(w, h)]


# ---------------- cai goi ----------------
PW, PH, PD = .46, .42, .22


def _pillow_tex():
    W, H = 768, 704
    r = np.random.default_rng(11)
    base = np.array(Image.new('RGB', (W, H), '#eef0f6'), float)
    n = np.array(Image.fromarray((r.random((H // 8, W // 8)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), float) - 127
    base += (n * .045 + r.normal(0, 2.2, (H, W)))[..., None]
    im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    for x in range(34, W, 88):
        d.rectangle([x, 0, x + 17, H], fill='#8fa6d8')
        d.rectangle([x + 28, 0, x + 33, H], fill='#b9c6e6')
    return im


def _pillow_side(front):
    s = 1 if front else -1

    def f(U, V):
        u = U * 2 - 1
        v = V * 2 - 1
        # du/dv day hon o mep de mep tron
        u = np.sign(u) * (1 - (1 - np.abs(u)) ** 1.5)
        v = np.sign(v) * (1 - (1 - np.abs(v)) ** 1.5)
        puff = np.clip((1 - u ** 4) * (1 - v ** 4), 0, 1) ** .5
        x = PW / 2 * u * (1 - .10 * (1 - v ** 2) * u ** 2)
        y = PH / 2 * v * (1 - .12 * (1 - u ** 2) * v ** 2)
        wr = .010 * np.sin(u * 9 + v * 4) * (np.abs(u) ** 3) + .008 * np.sin(v * 11 - u * 3) * (np.abs(v) ** 3)
        z = s * (PD / 2 * puff + wr * puff * 2 + .004)
        return np.stack([x * (-1 if not front else 1), y, z], -1)
    m = surf(f, 57, 53, wrap=False)
    N = normals(m.P, m.T)
    if np.mean(N[:, 2]) * s < 0:
        N = -N
        m.T = np.ascontiguousarray(m.T[:, ::-1])
    m.N = np.ascontiguousarray(N, np.float32)
    return m


PIL_F = _pillow_side(True)
PIL_B = _pillow_side(False)


def _pillow_edge():
    pts = []
    for k in range(4):
        for q in np.linspace(-1, 1, 24, endpoint=False):
            u, v = [(q, -1), (1, q), (-q, 1), (-1, -q)][k]
            pts.append((PW / 2 * u * (1 - .10 * (1 - v ** 2) * u ** 2), PH / 2 * v * (1 - .12 * (1 - u ** 2) * v ** 2), 0))
    pts.append(pts[0])
    return tube(pts, .0085, 8, caps=False)


PIL_E = _pillow_edge()


def _cap():
    base = np.array([-.075, PH / 2 - .035, .0])
    pts = [base, base + [-.005, .075, 0], base + [-.045, .145, .0], base + [-.125, .165, .012], base + [-.200, .115, .030], base + [-.232, .035, .048]]
    body = tube(pts, [.128, .098, .070, .048, .031, .016], 28, n=40, caps=False)
    cuff = tube([(math.sin(a_) * .128, 0, math.cos(a_) * .100) for a_ in np.linspace(0, 2 * PI, 49)], .024, 12, caps=False).xf(M(T(base + [0, .006, 0]), Rz(.10)))
    stripes = []
    for k, (p_, r_) in enumerate((((-.014, .088, 0), .0935), ((-.085, .163, .004), .060), ((-.180, .137, .022), .0385))):
        d = [(0, 1, 0), (-1, .35, 0), (-.75, -.66, .2)][k]
        q = base + np.array(p_)
        m = align_y(q, q + nz(np.array(d, float)) * .001)
        yv = nz(np.array(d, float)); xv = nz(np.cross(yv, [0, 0, 1.])); zv = np.cross(xv, yv)
        ring = [q + (xv * math.sin(a_) + zv * math.cos(a_)) * r_ for a_ in np.linspace(0, 2 * PI, 41)]
        stripes.append(tube(ring, .010, 8, caps=False))
    return body, cuff, merge(stripes), ellipsoid(.044, .044, .044, 20, 14).xf(T(base + [-.238, .0, .052]))


CAP_B, CAP_C, CAP_S, CAP_P = _cap()


def pillow(F, x=0., z=0., y=0., yaw=0., s=1., pose='stand', t=0., hands=None, roll=0., sq=0., step=None, seed=0.,
           kick=0., occ=True, lean=0., mask=True, legs=True, tag=None):
    """cai goi (con met). y: mat san (stand/walk) hoac mat ghe (sit)."""
    mt = 'tx_pillow' if 'tx_pillow' in MATS else mat('tx_pillow', 6, '#ffffff', rough=.88, spec=.06, bump=.55, tex=texture('tx_pillow', _pillow_tex()), wrap=.3)
    root = M(T(x, y, z), Ry(yaw), Sc(s))
    R3 = root[:3, :3]
    at = lambda p: R3 @ np.asarray(p, float) + root[:3, 3]
    legh = .17
    if pose == 'sit':
        cy = PH / 2 * (1 - sq) - .005
        czl = -.035
    else:
        bob = abs(math.sin(step * PI)) * .045 if (pose == 'walk' and step is not None) else math.sin(t * 2.1 + seed * 6) * .006
        cy = legh + PH / 2 * (1 - sq) + bob - .012
        czl = 0.
    body = M(root, T(0, cy, czl), Rz(roll + (math.sin(step * PI) * .10 if pose == 'walk' and step is not None else 0)), Rx(lean))
    bm = M(body, Sc(1 + sq * .55, 1 - sq, 1 + sq * .4))
    F.add(PIL_F, mt, bm, seed=seed)
    F.add(PIL_B, mt, bm, seed=seed)
    F.add(PIL_E, 'piping', bm)
    if mask:
        cm = M(bm, T(0, 0, .0), T(-.075, PH / 2 - .035, 0), Rz(math.sin(t * 2.3 + seed * 5) * .06), T(.075, -(PH / 2 - .035), 0))
        F.add(CAP_B, 'mask', cm, two=True)
        F.add(CAP_C, 'mitten', cm)
        F.add(CAP_S, 'mitten', cm, cast=False)
        F.add(CAP_P, 'mitten', cm)
    if tag:
        key_, lines, w, h = tag[:4]
        ty = tag[4] if len(tag) > 4 else -.045
        mtt = card('ptag_' + key_, lines, 512, int(512 * h / w), bg='#ffd23d', fg='#2a1406', border='#2a1406', noise=4)
        F.add(_tagquad(w, h), mtt, M(bm, T(0, ty, PD / 2 + .046), Rz(.04)), cast=False)
        F.bien.append((' '.join(lines), np.array([(bm @ np.array([sx * w / 2, ty + sy * h / 2, PD / 2 + .03, 1.]))[:3] for sx in (-1, 1) for sy in (-1, 1)])))
    shl = shoulders(bm, [(-PW * .44, -.035, .02), (PW * .44, -.035, .02)])
    if hands is None:
        sw = math.sin(t * 2.4 + seed * 4) * .012
        if pose == 'walk' and step is not None:
            a = math.sin(step * PI)
            hands = ((-.31, -.12, .02 + a * .12), (.31, -.12, .02 - a * .12))
        elif pose == 'sit':
            hands = ((-.15, -.165, .15), (.15, -.165, .15))
        else:
            hands = ((-.29, -.15 + sw, .03), (.29, -.15 - sw, .03))
    for k, sg in enumerate((-1, 1)):
        tay_dai(F, shl[k], (body @ np.array([*hands[k], 1.]))[:3], sg, 'limbpil', r=(.033 * s, .026 * s, .022 * s), bend=.05 * s, mitt='mitten', mr=.045 * s)
    for k, sg in enumerate((-1, 1)):
        if not legs:
            break
        if pose == 'sit':
            hip = at((sg * .10, .045, .05))
            ph = math.sin(t * 4 + k * 2.4 + seed * 9) * .06 * kick
            knee = at((sg * .12, .035, .235))
            foot = at((sg * .125, -.245 + abs(ph) * .4, .24 + ph))
            leg(F, hip, foot, knee, 'limbpil', r=(.040 * s, .032 * s, .027 * s), shoe='sneakred', yaw=yaw + sg * .15, size=.64 * s)
        else:
            hip = at((sg * .10, cy - PH / 2 * (1 - sq) + .04, 0))
            st = 0 if step is None or pose != 'walk' else math.sin(step * PI + k * PI)
            up = 0 if step is None or pose != 'walk' else max(0, math.cos(step * PI + k * PI)) * .085
            foot = at((sg * .125, .034 + up, .005 + st * .14))
            knee = (hip + foot) / 2 + R3 @ np.array([sg * .015, 0, .045])
            leg(F, hip, foot, knee, 'limbpil', r=(.040 * s, .032 * s, .027 * s), shoe='sneakred', yaw=yaw + sg * .2, size=.64 * s, pitch=-up * 3)
    if occ:
        F.occ.append((*at((0, cy, czl)), .2 * s))
    return at((0, cy, czl))


# ---------------- la gan ----------------
def _liver_mesh():
    def f(U, V):
        a = U * 2 * PI - PI
        b = (V - .5) * PI
        cb = np.cos(b)
        dx = cb * np.sin(a)
        dy = np.sin(b)
        dz = cb * np.cos(a)
        x = .39 * np.sign(dx) * np.abs(dx) ** .9
        # hinh nem: thuy phai day va tron, mep duoi vat cheo len dau thuy trai nhon
        u = np.clip(x / .39, -1, 1)
        k = .5 - .5 * u
        top = .185 - .025 * u - .055 * u ** 2
        bot = -.20 + .27 * ((u + 1) / 2) ** 1.6
        y = (top + bot) / 2 + (top - bot) / 2 * np.sign(dy) * np.abs(dy) ** .75
        z = (.07 + .11 * k) * np.sign(dz) * np.abs(dz) ** .9
        grv = np.exp(-((x - .075 - .12 * y) / .011) ** 2) * np.clip(dz, 0, 1)
        z = z - .034 * grv
        return np.stack([x, y, z], -1)
    m = surf(f, 96, 56)
    N = normals(m.P, m.T)
    N = np.where(np.sum(N * m.N, 1, keepdims=True) < 0, -N, N)
    m.N = np.ascontiguousarray(N, np.float32)
    return m


LIVER = _liver_mesh()


def broom(F, hand_pos, head_pos):
    """choi dot: can tre tu hand_pos xuong head_pos, bo co xoe o dau"""
    a, b = np.asarray(hand_pos, float), np.asarray(head_pos, float)
    d = nz(b - a)
    top = a - d * .22
    F.add(_dyn(tube([top, (top + b) / 2, b], .017, 10, n=8)), 'bamboo')
    F.add(_dyn(tube([b - d * .05, b + d * .01], .034, 10)), 'clothred')
    x = nz(np.cross(d, [0, 0, 1.]))
    y = np.cross(d, x)
    r = rng(5)
    for i in range(70):
        u, v = r.uniform(-1, 1), r.uniform(-1, 1)
        end = b + d * (.17 + .03 * r.random()) + x * u * .13 + y * v * .035
        mid = b + d * .07 + x * u * .045 + y * v * .02
        F.add(_dyn(tube([b + x * u * .015, mid, end], [.0065, .005, .002], 4, n=6)), 'straw', cast=(i % 4 == 0))


def liver(F, x=0., z=0., y=0., yaw=0., s=1., t=0., step=None, sq=0., roll=0., hands=None, sweep=None, tag=True, seed=0., tagtext=None):
    """la gan quet don. sweep: pha quet (rad) thi cam choi; None thi tay khong. tra ve diem dau choi"""
    root = M(T(x, y, z), Ry(yaw), Sc(s))
    R3 = root[:3, :3]
    at = lambda p: R3 @ np.asarray(p, float) + root[:3, 3]
    legh = .20
    bob = abs(math.sin(step * PI)) * .04 if step is not None else math.sin(t * 1.8 + seed * 3) * .008
    cy = legh + .245 * (1 - sq) + bob
    body = M(root, T(0, cy, 0), Rz(roll + (math.sin(step * PI) * .08 if step is not None else 0)))
    bm = M(body, Sc(.90 * (1 + sq * .5), 1.34 * (1 - sq), 1 + sq * .4))
    F.add(LIVER, 'liver', bm, seed=seed)
    if tag:
        lines = tagtext or ['GAN']
        mtt = card('gantag_' + lines[0], lines, 512, 256, bg='#ffd23d', fg='#3a0d08', border='#3a0d08', noise=4)
        F.add(_tagquad(.19, .095), mtt, M(bm, T(-.12, .0, .184), Sc(1.11, .75, 1), Rz(.05)), cast=False)
        F.bien.append((lines[0], np.array([(bm @ np.array([-.11 + sx * .095, -.015 + sy * .047, .2, 1.]))[:3] for sx in (-1, 1) for sy in (-1, 1)])))
    tip = None
    shl = shoulders(bm, [(-.31, -.03, .05), (.27, .07, .04)])
    if sweep is not None:
        sw = math.sin(sweep)
        h1 = at((.40 + sw * .03, cy + .10, .14))
        tip = at((.54 + sw * .22, .19 + max(0, -math.cos(sweep)) * .04, .26))
        d = nz(tip - h1)
        hr = h1 + d * .20
        tay_dai(F, shl[1], h1 + d * .02, 1, 'liverlimb', r=(.036 * s, .028 * s, .024 * s), bend=.10 * s, mr=.047 * s)
        tay_dai(F, (body @ np.array([.18, -.08, .14, 1.]))[:3], hr, 1, 'liverlimb', r=(.034 * s, .026 * s, .022 * s), bend=.05 * s, mr=.047 * s)
        tay_dai(F, shl[0], (body @ np.array([-.44, -.10, .08, 1.]))[:3], -1, 'liverlimb', r=(.036 * s, .028 * s, .024 * s), bend=.08 * s, mr=.047 * s)
        broom(F, h1, tip - d * .17 * s)
    else:
        if hands is None:
            sw = math.sin(t * 2 + seed * 5) * .015
            hands = ((-.45, -.13 + sw, .06), (.43, -.11 - sw, .06))
        for k, sg in enumerate((-1, 1)):
            tay_dai(F, shl[k], (body @ np.array([*hands[k], 1.]))[:3], sg, 'liverlimb', r=(.036 * s, .028 * s, .024 * s), bend=.07 * s, mr=.047 * s)
    for k, sg in enumerate((-1, 1)):
        hip = at((sg * .13, cy - .15 + (.08 if sg > 0 else 0), 0))
        st = 0 if step is None else math.sin(step * PI + k * PI)
        up = 0 if step is None else max(0, math.cos(step * PI + k * PI)) * .08
        foot = at((sg * .165, .036 + up, .01 + st * .13))
        knee = (hip + foot) / 2 + R3 @ np.array([sg * .02, 0, .05])
        leg(F, hip, foot, knee, 'liverlimb', r=(.048 * s, .038 * s, .032 * s), shoe='shoe', yaw=yaw + sg * .25, size=.75 * s)
    F.occ.append((*at((0, cy, 0)), .24 * s))
    return tip


# ---------------- ghe nhua do ----------------
SEAT_Y = .40


def _stool_mesh():
    parts = [rbox(.36, .050, .36, .024).xf(T(0, SEAT_Y - .025, 0)),
             rbox(.33, .040, .33, .015).xf(T(0, SEAT_Y - .065, 0))]
    for sx in (-1, 1):
        for sz in (-1, 1):
            parts.append(tube([(sx * .125, SEAT_Y - .07, sz * .125), (sx * .150, .20, sz * .150), (sx * .172, .022, sz * .172)], [.038, .030, .024], 12, n=8))
    for sx, sz in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        a = np.array([sx * .146 + sz * .146, .17, sz * .146 + sx * .146])
        b = np.array([sx * .146 - sz * .146, .17, sz * .146 - sx * .146])
        parts.append(tube([a, b], .014, 8))
    return merge(parts)


STOOL = _stool_mesh()
HOLE = merge([tube([(math.sin(a) * .055, 0, math.cos(a) * .055) for a in np.linspace(0, 2 * PI, 32)], .006, 6, caps=False)])


def stool(F, x, z, s=1., yaw=0., bounce=0.):
    m = M(T(x, bounce, z), Ry(yaw), Sc(s))
    F.add(STOOL, 'pred', m)
    F.add(HOLE, 'preddark', M(m, T(0, SEAT_Y + .001, 0)), cast=False)


# ---------------- den treo ----------------
SHADE_OUT = lathe([(.205, -.005), (.190, .030), (.140, .085), (.085, .122), (.040, .140), (.030, .185), (.001, .190)], 48)
SHADE_IN = lathe([(.001, .125), (.080, .108), (.135, .074), (.182, .026), (.196, -.004)], 48)
RIM = tube([(math.sin(a) * .204, 0, math.cos(a) * .204) for a in np.linspace(0, 2 * PI, 49)], .009, 8, caps=False)
BULB = ellipsoid(.062, .070, .062, 24, 16)
CAP = lathe([(.001, .0), (.036, .0), (.036, .05), (.02, .06), (.001, .062)], 24)


GLOBE = ellipsoid(.105, .105, .105, 48, 32)
NECK = lathe([(.001, .088), (.052, .090), (.055, .128), (.034, .142), (.016, .175), (.001, .178)], 32)
COLLAR = tube([(math.sin(a) * .054, .094, math.cos(a) * .054) for a in np.linspace(0, 2 * PI, 33)], .007, 8, caps=False)


def lamp(F, x, z, on=1., h=1.22, swing=0., s=1., light=True, cordtop=3.8, power=1.):
    """den cau treo day, on 0..1. h: do cao tam cau"""
    pivot = np.array([x, cordtop, z])
    L = cordtop - h
    c = pivot + np.array([math.sin(swing) * L, -math.cos(swing) * L, 0])
    m = M(T(c), Rz(swing), Sc(s))
    lit = on > .06
    lv = max(1, min(8, int(round(on * 8))))
    F.add(GLOBE, f'bulb{lv}' if lit else 'bulboff', m, cast=False)
    F.add(NECK, 'brass', m, cast=False)
    F.add(COLLAR, 'brass', m, cast=False)
    F.add(_dyn(tube([pivot, (pivot + c) / 2 + [swing * .02, 0, 0], c + np.array([-math.sin(swing) * .17 * s, .17 * s, 0])], .006, 6, n=8)), 'cord', cast=False)
    if lit:
        F.soft((c[0], c[1], c[2] + .11 * s), .20 * s, '#ffc465', .30 * on, add=True, noise=0)
        F.soft((c[0], c[1] - .02 * s, c[2] + .08 * s), .48 * s, '#ff9d3a', .085 * on, add=True, noise=0)
        if light:
            F.pts.append((c[0], c[1] - .16 * s, c[2] + .06, 1.45 * on * power, .92 * on * power, .44 * on * power, .52 * s))


# ---------------- boi canh: trong dau ----------------
def _tile_tex():
    N, n = 2048, 8
    q = N // n
    one = Image.new('RGB', (q * 2, q * 2), '#cdbfa6')
    d = ImageDraw.Draw(one)
    S = q * 2
    C = S // 2
    for cx, cy in ((0, 0), (S, 0), (0, S), (S, S)):
        d.ellipse([cx - S * .40, cy - S * .40, cx + S * .40, cy + S * .40], fill='#2d5b63')
        d.ellipse([cx - S * .30, cy - S * .30, cx + S * .30, cy + S * .30], fill='#d9cbb0')
        d.ellipse([cx - S * .16, cy - S * .16, cx + S * .16, cy + S * .16], fill='#a9452f')
    for a in range(4):
        ang = a * PI / 2
        pts = []
        for t_ in np.linspace(0, 2 * PI, 48):
            rx, ry = S * .20 * math.cos(t_), S * .085 * math.sin(t_)
            px, py = S * .20 + rx, ry
            pts.append((C + px * math.cos(ang) - py * math.sin(ang), C + px * math.sin(ang) + py * math.cos(ang)))
        d.polygon(pts, fill='#2d5b63')
    d.ellipse([C - S * .085, C - S * .085, C + S * .085, C + S * .085], fill='#e0a73e')
    d.ellipse([C - S * .035, C - S * .035, C + S * .035, C + S * .035], fill='#a9452f')
    d.line([(0, 0), (S, 0)], fill='#8d806c', width=5)
    d.line([(0, 0), (0, S)], fill='#8d806c', width=5)
    one = one.resize((q, q), Image.LANCZOS)
    im = Image.new('RGB', (N, N))
    for i in range(n):
        for j in range(n):
            im.paste(one, (i * q, j * q))
    r = np.random.default_rng(4)
    a = np.array(im, float)
    nn = np.array(Image.fromarray((r.random((N // 24, N // 24)) * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC), float) - 127
    a += (nn * .12 + r.normal(0, 3, (N, N)))[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def _floor_quad(w, d, n=2):
    def f(U, V):
        return np.stack([(U - .5) * w, np.zeros_like(U), (.5 - V) * d], -1)
    m = surf(f, n, n, wrap=False)
    m.N = np.ascontiguousarray(np.tile([0, 1., 0], (len(m.P), 1)), np.float32)
    return m


DECK = _floor_quad(5.2, 5.2, 24)
DECKEDGE = rbox(5.3, .10, .12, .035)


def _gyri(seed, z, x0, x1, ys, rad, amp, n=60):
    """nep nao: cac ong nho cuon khuc sat nhau"""
    r = rng(seed)
    parts = []
    for y in ys:
        ph, ph2 = r.random() * 6, r.random() * 6
        s_ = np.linspace(x0, x1, int((x1 - x0) / .09) + 2)
        k = 1 / (rad * 2.1)
        pts = [(x + amp * .85 * math.sin(x * k * 1.7 + ph2), y + amp * math.sin(x * k + ph) + .35 * amp * math.sin(x * k * 2.3 + ph2),
                z + .04 * math.sin(x * 5 + ph)) for x in s_]
        parts.append(tube(pts, rad * (.9 + .2 * r.random()), 12, n=len(s_) * 3))
    return merge(parts)


GY1 = _gyri(2, -2.35, -3.0, 3.0, [.06, .30, .55, .80], .085, .13)
GY2 = _gyri(7, -2.62, -3.6, 3.6, [.96, 1.22, 1.48, 1.74, 2.0, 2.26], .10, .15)
GY3 = _gyri(9, -3.0, -4.2, 4.2, [2.5, 2.8, 3.1, 3.4, 3.7, 4.0, 4.35, 4.7], .12, .17)

HEADENV = dict(sun=(-.45, .66, .60), sunc=(.62, .70, 1.25), sky=(.14, .12, .30), gnd=(.10, .05, .09), filld=(.8, .28, .45),
               fillc=(.55, .25, .60), exposure=1.02, sat=1.05, vig=.46, bloom=.34, warm=.0, soft=.09, contrast=.15, lift=.012,
               skyt=(.006, .006, .030), skyh=(.055, .030, .12), clouds=.25, fog=0., refl=0, ngoai=1)


def head(F, t, dim=0., tint=None, sparks=True):
    """boi canh trong dau: san gach bong, nep nao phia sau, dom than kinh lap lanh. dim 0..1: toi dan (ngu)"""
    F.env = dict(HEADENV)
    k = 1 - .45 * dim
    F.env.update(sunc=tuple(v * k for v in HEADENV['sunc']), sky=tuple(v * k for v in HEADENV['sky']),
                 fillc=tuple(v * (1 - .3 * dim) for v in HEADENV['fillc']))
    if tint:
        F.env.update(tint)
    mt = 'tx_tile' if 'tx_tile' in MATS else mat('tx_tile', 6, '#ffffff', rough=.45, spec=.24, bump=.12, tex=texture('tx_tile', Image.blend(_tile_tex().convert('RGB'), Image.new('RGB', _tile_tex().size, '#8d7a86'), .42)))
    F.add(DECK, mt, T(0, 0, .35), static=True, cast=False)
    F.add(DECKEDGE, 'rim', T(0, -.04, -2.25), static=True, cast=False)
    F.add(GY1, 'gyri', static=True)
    F.add(GY2, 'gyri2', static=True, cast=False)
    F.add(GY3, 'gyri3', static=True, cast=False)
    if sparks:
        r = rng(33).random((46, 5))
        for i in range(46):
            p = ((r[i, 0] - .5) * 6.5, .5 + r[i, 1] * 3.6, -2.0 - r[i, 2] * 1.1)
            a = max(0, math.sin(t * (1.1 + r[i, 3] * 1.7) + i * 2.3)) ** 6
            F.soft(p, .012 + .016 * r[i, 4], '#ff9fd8' if i % 3 else '#9fd2ff', (.12 + .75 * a) * (1 - .5 * dim), add=True, noise=0)
            if i % 5 == 0:
                F.soft(p, .07, '#c870c8', .10 * a, add=True, noise=0)
        # hai quang tim hong xa de tach nen
        F.soft((-1.4, 1.7, -2.9), 1.5, '#6a2a80', .10 * k, add=True, noise=.5, seed=2)
        F.soft((1.6, 2.5, -3.0), 1.7, '#2a3a90', .12 * k, add=True, noise=.5, seed=5)


# vi tri 8 ghe: hang sau (0..3), hang truoc (4..7)
SEATS = [(-.69, -.55), (-.23, -.55), (.23, -.55), (.69, -.55), (-.69, .15), (-.23, .15), (.23, .15), (.69, .15)]


def lamp_h(i):
    return 1.64 if i < 4 else 1.10


# ---------------- quan via he (ba gio chieu) ----------------
CUP = lathe([(.001, 0), (.085, 0), (.095, .012), (.108, .06), (.118, .17), (.122, .19), (.110, .19), (.104, .168), (.001, .165)], 56)
CUPH = tube([(.112, .15, 0), (.175, .145, 0), (.185, .10, 0), (.150, .055, 0), (.103, .05, 0)], .015, 10, n=20)
SAUCER = lathe([(.001, 0), (.11, 0), (.19, .02), (.20, .034), (.18, .032), (.11, .016), (.001, .012)], 56)
COFFEE = lathe([(.001, .158), (.060, .159), (.104, .161)], 48)
PHIN_PLATE = lathe([(.001, 0), (.128, 0), (.134, .008), (.122, .012), (.001, .012)], 64)
PHIN_BODY = lathe([(.001, .012), (.074, .012), (.076, .022), (.078, .138), (.086, .144), (.086, .150), (.074, .150), (.001, .140)], 64)
PHIN_LID = lathe([(.001, .150), (.090, .150), (.090, .158), (.078, .164), (.030, .168), (.014, .172), (.018, .188), (.012, .194), (.001, .195)], 64)
# ly thuy tinh: nhin thay ca phe den (bo ve khong lam trong suot duoc: ve luon cot ca phe, vien ly, de ly)
GLASS_BASE = lathe([(.001, 0), (.078, 0), (.082, .006), (.083, .020), (.001, .020)], 64)
GLASS_COFFEE = lathe([(.001, .020), (.082, .020), (.096, .160), (.001, .160)], 64)
GLASS_FOAM = lathe([(.001, .160), (.096, .160), (.0975, .170), (.001, .172)], 64)
GLASS_RIM = lathe([(.0975, .170), (.100, .196), (.103, .199), (.106, .196), (.102, .170), (.0975, .170)], 64)
mat('foam', 4, '#b9854c', '#8a5a2c', rough=.3, spec=.4, scale=9, bump=.15)
mat('rimglass', 4, '#cfe0e6', '#a9bec8', rough=.03, spec=1.0, scale=2, bump=0)
TABLE_TOP = lathe([(.001, -.025), (.46, -.025), (.475, -.015), (.475, .005), (.462, .012), (.455, 0), (.001, 0)], 72)
TABLE_LEG = tube([(0, -.02, 0), (0, -.52, 0)], .028, 14)
SPOON = merge([tube([(0, 0, 0), (.16, .012, 0), (.24, .045, 0)], [.006, .009, .007], 8, n=12), ellipsoid(.030, .006, .020).xf(T(-.02, 0, 0))])


def phin_cup(F, m, lid=True):
    """ly ca phe den tren dia, lid=True co phin dat tren. Bo dung khong lam trong suot: ly luon ve day ca phe"""
    F.add(SAUCER, 'cream', m)
    g = M(m, T(0, .012, 0))
    F.add(GLASS_BASE, 'rimglass', g)
    F.add(GLASS_COFFEE, 'cafe', g)
    F.add(GLASS_FOAM, 'foam', g, cast=False)
    F.add(GLASS_RIM, 'rimglass', g, cast=False)
    if lid:
        pm = M(m, T(0, .210, 0))
        for geo in (PHIN_PLATE, PHIN_BODY, PHIN_LID):
            F.add(geo, 'inox', pm)


DROP = ellipsoid(.009, .012, .009, 10, 8)
WALLQ = quad(7.0, 4.6, 20)
BRICKLINE = rbox(7.0, .09, .09, .02)


def cafe(F, t, warm=1.):
    """quan ca phe via he luc ba gio chieu: tuong vang, cua so chop, la cay, ban inox tron (mat ban y=.55)"""
    F.env = dict(sun=(-.62, .62, .48), sunc=(3.5 * warm, 2.55 * warm, 1.45 * warm), sky=(.40, .44, .62), gnd=(.34, .21, .12), filld=(.7, .3, -.5),
                 fillc=(.45, .50, .75), exposure=.88, sat=1.06, vig=.36, bloom=.2, warm=.02, soft=.08, contrast=.15, lift=.012,
                 skyt=(.14, .30, .66), skyh=(.80, .74, .66), clouds=.7, fog=0., refl=0, ngoai=1)
    mt = 'tx_tile' if 'tx_tile' in MATS else mat('tx_tile', 6, '#ffffff', rough=.45, spec=.24, bump=.12, tex=texture('tx_tile', Image.blend(_tile_tex().convert('RGB'), Image.new('RGB', _tile_tex().size, '#8d7a86'), .42)))
    F.add(DECK, mt, static=True, cast=False)
    F.add(WALLQ, 'plasterwarm', T(0, 2.3, -1.85), static=True, cast=False)
    F.add(BRICKLINE, 'rim', T(0, .09, -1.80), static=True, cast=False)
    # cua chop xanh
    for k, x in enumerate((-.98, -.52)):
        F.add(rbox(.42, 1.30, .06, .012), 'woodteal', T(x, 1.55, -1.80), static=True)
        for j in range(11):
            F.add(rbox(.33, .055, .03, .008), 'woodteal', M(T(x, 1.02 + j * .105, -1.755), Rx(-.5)), static=True)
    F.add(rbox(1.02, .07, .12, .015), 'wooddark', T(-.75, 2.24, -1.79), static=True)
    F.add(rbox(1.02, .07, .14, .015), 'wooddark', T(-.75, .87, -1.79), static=True)
    F.add(TABLE_TOP, 'inox', T(0, .55, 0))
    F.add(TABLE_LEG, 'steel', T(0, .55, 0))
    stool(F, .66, -.28, .95, .3)
    # chau cay goc phai
    pot = lathe([(.001, 0), (.13, 0), (.19, .30), (.20, .33), (.17, .33), (.001, .30)], 40)
    F.add(pot, 'clay', T(.86, 0, -1.35), static=True)
    r = rng(8)
    for i in range(150):
        a, rr, hh = r.random() * 6.3, math.sqrt(r.random()) * .42, r.random()
        p = (.86 + math.sin(a) * rr * (1 - hh * .3), .42 + hh * 1.0, -1.35 + math.cos(a) * rr * .6)
        F.add(LEAF_, ('leaf', 'leafdeep', 'leafyoung')[i % 3], M(T(p), Ry(a + math.sin(t * 1.5 + i) * .08), Rx(r.uniform(-.6, .6)), Rz(r.uniform(-.7, .7))), two=True, seed=r.random())
    motes_ = rng(12).random((34, 4))
    for i in range(34):
        p = ((motes_[i, 0] - .5) * 2.2 + math.sin(t * .5 + i) * .05, .5 + motes_[i, 1] * 1.6 + math.sin(t * .4 + i * 2) * .04, -.8 + motes_[i, 2])
        F.soft(p, .006 + .006 * motes_[i, 3], '#ffe2a8', .35, add=True, noise=0)


def _leaf():
    def f(U, V):
        u = U * 2 - 1
        w = .045 * np.sin(np.clip(V, 0, 1) * PI) ** .7
        x = u * w
        y = (V - .5) * .16
        z = .016 * np.abs(u) - .02 * (V - .5) ** 2
        return np.stack([x, y, z], -1)
    return surf(f, 7, 12, wrap=False)


LEAF_ = _leaf()


# ---------------- phong ngu ----------------
# giuong nhin tu cuoi giuong: dau giuong o phia sau, goi trang, nguoi nam trum chan (chi lo chom toc), tu dau giuong ben phai
BX = -.24       # tam giuong
BW = 1.04       # be ngang nem


def _quilt_tex():
    W, H = 512, 768
    r = np.random.default_rng(7)
    a = np.zeros((H, W, 3)) + np.array([70, 112, 178.])
    for x in range(0, W, 96):
        a[:, x:x + 30] = a[:, x:x + 30] * .45 + np.array([214, 224, 244.]) * .55
        a[:, x + 46:x + 52] = np.array([233, 176, 84.])
    for y in range(0, H, 96):
        a[y:y + 30] = a[y:y + 30] * .55 + np.array([32, 58, 116.]) * .45
        a[y + 46:y + 52] = a[y + 46:y + 52] * .5 + np.array([233, 176, 84.]) * .5
    a += r.normal(0, 3.5, (H, W))[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def _quilt(turn=0., breathe=0.):
    """chan phu len nguoi nam; turn -1..1: tro minh sang trai / phai"""
    def f(U, V):
        s = U * 2 - 1
        x = BX + s * (BW / 2 + .10)
        z = .86 - V * 1.50                                      # mep tren chan o z = -.64
        xl = x - BX - .08 * turn
        along = np.clip((z + .72) / .22, 0, 1) * np.clip((.55 - z) / .30, 0, 1)
        body = (.17 + .02 * breathe) * np.exp(-(xl / (.23 + .04 * np.abs(turn))) ** 2) * along
        knee = .10 * np.exp(-((z - .02) / .15) ** 2) * np.exp(-((xl - .15 * turn) / .14) ** 2)
        feet = .12 * np.exp(-((z - .50) / .09) ** 2) * (np.exp(-((xl - .11) / .08) ** 2) + np.exp(-((xl + .11) / .08) ** 2))
        wr = .011 * np.sin(x * 13 + z * 6 + turn * 3) * np.sin(z * 8 - x * 4) + .006 * np.sin(z * 23 + x * 9)
        side = -.24 * np.clip((np.abs(s) - .80) / .20, 0, 1) ** 1.4
        foot = -.22 * np.clip((z - .74) / .12, 0, 1) ** 1.4
        y = .455 + body + knee + feet + wr + side + foot
        return np.stack([x, y, z], -1)
    m = surf(f, 80, 100, wrap=False)
    N = normals(m.P, m.T)
    if N[:, 1].mean() < 0:
        N = -N
        m.T = np.ascontiguousarray(m.T[:, ::-1])
    m.N = np.ascontiguousarray(N, np.float32)
    return m


MOON_ = ellipsoid(.16, .16, .03, 40, 24)
HEADPIL = rbox(.62, .15, .30, .07)
mat('skin', 0, '#d79a72', '#b87a55', rough=.6, spec=.2, bump=.05, wrap=.45)
mat('hair', 0, '#22140f', '#120906', rough=.45, spec=.45, scale=14, bump=.5)
mat('pyjama', 2, '#c8566a', '#98384c', rough=.9, spec=.05, scale=30, bump=.3, wrap=.35)
HEAD_ = ellipsoid(.138, .132, .142, 48, 32)
HAIRCAP = ellipsoid(.152, .11, .150, 48, 32)
LOCK = tube([(-.09, .0, 0), (-.02, .04, .03), (.08, -.005, .02)], [.016, .030, .008], 10, n=18)
EAR = ellipsoid(.020, .032, .014, 20, 14)
PALM = ellipsoid(.046, .030, .036, 24, 16)


def bedroom(F, t, lamp_on=0., day=0., turn=0.):
    """phong ngu ban dem, nhin tu cuoi giuong ve dau giuong. day 0..1: trang sang; turn: tro minh"""
    night = dict(sun=(.55, .55, .62), sunc=(.42, .66, 1.35), sky=(.12, .15, .32), gnd=(.07, .05, .07), filld=(-.7, .3, .5),
                 fillc=(.22, .24, .52), exposure=1.08, sat=1.02, vig=.5, bloom=.32, warm=-.01, soft=.10, contrast=.16, lift=.012,
                 skyt=(.01, .015, .06), skyh=(.04, .06, .16), clouds=.0, fog=0., refl=0, ngoai=0)
    if day > 0:
        night.update(sunc=(.42 + 2.9 * day, .66 + 1.8 * day, 1.35 - .2 * day), sky=(.12 + .3 * day, .15 + .3 * day, .32 + .3 * day),
                     fillc=(.22 + .25 * day, .24 + .2 * day, .52 + .1 * day), exposure=1.08 - .16 * day)
    F.env = night
    qt = 'tx_quilt' if 'tx_quilt' in MATS else mat('tx_quilt', 6, '#ffffff', rough=.9, spec=.05, bump=.4, tex=texture('tx_quilt', _quilt_tex()), wrap=.35)
    F.add(quad(7, 4.6, 16), 'plaster', T(0, 1.9, -1.85), static=True, cast=False)
    F.add(_floor_quad(5.2, 5.2, 16), 'floor', static=True, cast=False)
    # khung giuong, nem, dau giuong, chan giuong
    F.add(rbox(BW + .10, .16, 1.92, .03), 'wooddark', T(BX, .20, -.14), static=True)
    F.add(rbox(BW, .17, 1.84, .07), 'blanket2', T(BX, .345, -.16), static=True)
    for sx in (-1, 1):
        F.add(rbox(.10, 1.00, .10, .025), 'nstand', T(BX + sx * (BW / 2 + .05), .50, -1.12), static=True)
        F.add(ellipsoid(.062, .062, .062), 'brass', T(BX + sx * (BW / 2 + .05), 1.05, -1.12), static=True)
        for zz in (-1.05, .76):
            F.add(rbox(.09, .14, .09, .02), 'wooddark', T(BX + sx * (BW / 2), .07, zz), static=True)
    F.add(rbox(BW + .06, .34, .07, .025), 'nstand', T(BX, .73, -1.13), static=True)
    F.add(rbox(BW - .14, .20, .02, .01), 'wooddark', T(BX, .73, -1.09), static=True)
    F.add(HEADPIL, 'cream', T(BX, .50, -.90), static=True)
    # chom toc ngu
    hx = BX + .08 * turn
    head_m = M(T(hx, .66, -.80), Rz(turn * .35), Ry(turn * .5))
    F.add(HEAD_, 'skin', head_m)
    F.add(HAIRCAP, 'hair', M(head_m, T(-.006, .048, -.022), Rz(.10)))
    F.add(LOCK, 'hair', M(head_m, T(-.01, .085, .085), Rz(-.2)), cast=False)
    F.add(EAR, 'skin', M(head_m, T(.122, -.012, .01)))
    q = _quilt(turn, math.sin(t * 2.0))
    q.dyn = True
    F.add(q, qt, two=True)
    w = BW / 2 + .02
    F.add(tube([(BX - w - .06, .36, -.64), (BX - w + .06, .49, -.64), (BX - .2, .52, -.635), (BX + .08 * turn, .632, -.63), (BX + .2, .52, -.635),
                (BX + w - .06, .49, -.64), (BX + w + .06, .36, -.64)], .042, 14, n=48), 'blanket2')
    # cua so
    wx, wy = -.50, 1.62
    F.add(rbox(.70, .86, .02, .005), 'dusk' if day > .5 else 'nightpane', T(wx, wy, -1.84), static=True, cast=False)
    for dx, dy, w_, h in ((0, .44, .80, .06), (0, -.44, .82, .08), (-.37, 0, .06, .94), (.37, 0, .06, .94), (0, 0, .03, .86), (0, .02, .70, .03)):
        F.add(rbox(w_, h, .07, .01), 'frame', T(wx + dx, wy + dy, -1.80), static=True)
    if day < .5:
        F.add(MOON_, 'moonm', T(wx + .16, wy + .20, -1.82), cast=False)
        F.soft((wx + .16, wy + .2, -1.70), .34, '#a8c0ff', .12, add=True, noise=0)
        r = rng(5).random((16, 3))
        for i in range(16):
            F.soft((wx - .32 + r[i, 0] * .64, wy - .38 + r[i, 1] * .76, -1.79), .006, '#dfe8ff', .4 + .5 * abs(math.sin(t * 1.7 + i)), add=True, noise=0)
    # tu dau giuong
    F.add(rbox(.46, .46, .40, .03), 'nstand', T(.66, .23, -.80), static=True)
    F.add(rbox(.36, .09, .02, .01), 'wooddark', T(.66, .33, -.595), static=True)
    F.add(ellipsoid(.018, .018, .018), 'brass', T(.66, .33, -.57), static=True)
    if lamp_on > 0:
        F.pts.append((.80, .95, -.9, 1.5 * lamp_on, .9 * lamp_on, .45 * lamp_on, .55))


FAN_BLADE = rbox(.46, .012, .11, .005)
FAN_HUB = lathe([(.001, -.05), (.06, -.045), (.075, .0), (.06, .045), (.001, .05)], 32)


def fan(F, pos, a):
    p = np.asarray(pos, float)
    F.add(FAN_HUB, 'frame', T(p))
    F.add(tube([(0, 0, 0), (0, .55, 0)], .016, 10), 'steel', T(p), cast=False)
    for k in range(4):
        F.add(FAN_BLADE, 'wood', M(T(p), Ry(a + k * PI / 2), T(.28, -.005, 0), Rx(.18)))


# ---------------- do vat nghien cuu ----------------
BOOK_ = rbox(.40, .040, .30, .008)
BOOKP = rbox(.38, .030, .285, .004)


def booklet(F, m, i):
    F.add(BOOK_, ('cov_a', 'cov_b', 'cov_c', 'cov_d')[i % 4], M(m, T(0, .014, 0), Sc(1, .35, 1)))
    F.add(BOOKP, 'paper', m)
    F.add(BOOK_, ('cov_a', 'cov_b', 'cov_c', 'cov_d')[i % 4], M(m, T(0, -.018, 0), Sc(1, .2, 1)))


def _scissor_blade():
    blade = surf(lambda U, V: np.stack([U * .46, (V - .5) * .058 * (1 - U * .86) + .022 * (1 - U), np.zeros_like(U)], -1), 24, 4, wrap=False)
    shank = tube([(0, .012, 0), (-.13, -.028, 0), (-.19, -.055, 0)], .017, 10, n=10)
    ring = tube([(-.245 + .062 * math.cos(a), -.085 + .044 * math.sin(a), 0) for a in np.linspace(0, 2 * PI, 33)], .017, 10, caps=False)
    return blade, merge([shank]), ring


SC_BLADE, SC_SHANK, SC_RING = _scissor_blade()


def scissors(F, m, open_=.4):
    for sg, dz in ((1, .006), (-1, -.006)):
        # nua duoi: xoay nua vong quanh truc x, khong dung ty le am (lat guong lam nguoc phap tuyen, sai mau)
        mm = M(m, T(0, 0, dz), Rz(sg * open_), Rx(0 if sg > 0 else PI))
        F.add(SC_BLADE, 'steel', mm, two=True)
        F.add(SC_SHANK, 'steel', mm)
        F.add(SC_RING, 'pred', mm)
    F.add(ellipsoid(.018, .018, .018), 'brass', m)
