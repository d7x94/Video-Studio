import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from lib import *
from dong_tac import chan, manh
from vat_ly import day, ve_day, khop, dich_tay, tron_khuyu

PI = math.pi
# ------------- vat lieu -------------
mat('floor', 1, '#a8713f', '#5b3418', rough=.46, spec=.55, scale=2.3, bump=.35)
mat('wall', 3, '#e9c987', '#cfa668', rough=.92, spec=.0, scale=1.6, bump=.35)
mat('wallband', 3, '#7f9f8f', '#5f7f72', rough=.85, spec=.05, scale=1.8, bump=.3)
mat('wood', 1, '#8a5a32', '#43260f', rough=.55, spec=.3, scale=5.5, bump=.3)
mat('wooddark', 1, '#6a3f22', '#321b0c', rough=.45, spec=.4, scale=6.5, bump=.3)
mat('woodteal', 1, '#4f8076', '#284a45', rough=.6, spec=.25, scale=6.5, bump=.35)
mat('burlap', 2, '#c59a5e', '#7d582c', rough=.95, spec=.03, scale=40, bump=.42, wrap=.35)
mat('burlapin', 2, '#8f6b3e', '#4e3317', rough=.95, spec=.0, scale=40, bump=.5, wrap=.3)
mat('cloth', 2, '#8d5a34', '#5b3317', rough=.9, spec=.08, scale=46, bump=.35, wrap=.4)
mat('clothred', 2, '#b13b2a', '#741c14', rough=.9, spec=.08, scale=46, bump=.35, wrap=.4)
mat('skinclay', 0, '#c98a5a', '#a86a3e', rough=.62, spec=.18, scale=4, bump=.16, wrap=.35)
mat('shoe', 0, '#4a2718', '#2d150c', rough=.35, spec=.5, scale=4, bump=.1)
mat('twine', 14, '#d8b573', '#96713a', rough=.85, spec=.08, scale=1, bump=0)
mat('rice', 7, '#f4e2b4', '#d2b06c', rough=.35, spec=.35, scale=30, wrap=.55)
mat('ricebed', 0, '#e9ddb8', '#c6af7a', rough=.5, spec=.2, scale=14, bump=.6, wrap=.5)
mat('chitin', 8, '#6b2a12', '#1e0a04', rough=.34, spec=.65, scale=9, bump=.45, wrap=.2)
mat('chitindark', 8, '#3f180c', '#160703', rough=.3, spec=.7, scale=5, bump=.25, wrap=.2)
mat('eye', 0, '#0c0705', '#050302', rough=.08, spec=1.0, scale=1, bump=0)
mat('tin', 5, '#b7b6b0', '#94908a', rough=.18, spec=1.0, scale=5, bump=.08)
mat('glaze', 4, '#8a5a2b', '#3d2110', rough=.18, spec=.85, scale=2.2, bump=.15)
mat('glazegreen', 4, '#4f7f68', '#1f3d33', rough=.15, spec=.85, scale=2.6, bump=.12)
mat('porcelain', 4, '#e8ecee', '#c5d0d8', rough=.12, spec=.8, scale=2, bump=.04)
mat('clay', 0, '#b0603a', '#7c3d22', rough=.85, spec=.08, scale=3, bump=.5, wrap=.2)
mat('claypot', 0, '#6e3a26', '#2e170e', rough=.5, spec=.35, scale=4, bump=.45, wrap=.2)
mat('bamboo', 14, '#cdaa62', '#8a6a30', rough=.45, spec=.4, scale=2.5, bump=1)
mat('bamboogreen', 14, '#7d9a3e', '#4a6322', rough=.4, spec=.45, scale=2.2, bump=1)
mat('basket', 15, '#cfa45e', '#6d4a20', rough=.6, spec=.2, scale=26, bump=.6, wrap=.2)
mat('mud', 10, '#6b4a2c', '#3b2613', rough=.55, spec=.25, scale=2.2, bump=.55)
mat('soilgrass', 10, '#5f6e2a', '#3b3a17', rough=.9, spec=.05, scale=3, bump=.6)
mat('water', 11, '#4a5538', '#333c26', rough=.05, spec=0, scale=1, bump=0)
mat('leaf', 9, '#6fa02c', '#2e5914', rough=.5, spec=.25, scale=3, wrap=.3)
mat('leafdeep', 9, '#4d7a2a', '#1f3f12', rough=.6, spec=.15, scale=3, wrap=.35)
mat('leafyoung', 9, '#a6d23c', '#4f8a1c', rough=.45, spec=.25, scale=3, wrap=.35)
mat('leafgold', 9, '#c7a43e', '#77691f', rough=.45, spec=.25, scale=3, wrap=.35)
mat('leafdry', 9, '#a89058', '#6a5630', rough=.7, spec=.1, scale=3, wrap=.3)
mat('trunk', 14, '#8d7a5c', '#54442e', rough=.85, spec=.1, scale=9, bump=1)
mat('black', 0, '#1a1210', '#0c0807', rough=.8, spec=.1)
mat('gold', 5, '#f2c35a', '#b9842a', rough=.25, spec=1, scale=3, bump=.05)
mat('ember', 12, '#ff7a20', emis=3.5)
mat('flame', 12, '#ffc050', emis=4.5)
mat('glow', 12, '#fff1cf', emis=.9)
mat('white', 0, '#efe6d2', '#d8ccb2', rough=.7, spec=.15, scale=5, bump=.1)
mat('red', 0, '#b8291c', '#8a170d', rough=.4, spec=.45, scale=4, bump=.1)
mat('straw', 14, '#d9b45c', '#98732c', rough=.7, spec=.2, scale=3, bump=0)

# ------------- anh chu -------------
def card(key_, lines, w=1024, h=512, bg='#f3e7c9', fg='#a3241a', border='#a3241a', stitch=False, weights=None, noise=10, sub=None):
    if key_ in MATS: return key_
    r = np.random.default_rng(len(key_) + w)
    base = np.array(Image.new('RGB', (w, h), bg), float)
    n = np.array(Image.fromarray((r.random((h // 6, w // 6)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), float) - 127
    fine = r.normal(0, 1, (h, w)); base += (n * .08 + fine * noise * .4)[..., None]
    im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); m = int(h * .06)
    if border:
        if stitch:
            for x in range(m, w - m, 46): d.line([(x, m), (x + 26, m)], fill=border, width=10); d.line([(x, h - m), (x + 26, h - m)], fill=border, width=10)
            for y in range(m, h - m, 46): d.line([(m, y), (m, y + 26)], fill=border, width=10); d.line([(w - m, y), (w - m, y + 26)], fill=border, width=10)
        else: d.rectangle([m, m, w - m, h - m], outline=border, width=max(6, h // 40))
    ws = weights or ([1] if len(lines) == 1 else [.64, .36] if len(lines) == 2 else [1 / len(lines)] * len(lines))
    y = h * .10; S = h * .80
    for i, ln in enumerate(lines):
        px = int(S * ws[i] * (.86 if len(lines) == 1 else .70)); f = FONT(px, 'Black')
        tw = d.textlength(ln, font=f)
        if tw > w * .84: px = int(px * w * .84 / tw); f = FONT(px, 'Black')
        col = fg if not isinstance(fg, list) else fg[i]
        d.text((w / 2, y + S * ws[i] / 2), ln, font=f, fill=col, anchor='mm'); y += S * ws[i]
    return mat(key_, 6, '#ffffff', rough=.75, spec=.1, bump=.25, tex=texture(key_, im))

# ------------- hat gao -------------
GRAIN = ellipsoid(.021, .019, .052, 18, 14)
GRAIN_LO = ellipsoid(.024, .02, .055, 8, 6)
def grains(F, pts, yaws, tilts, scale=1., mesh=None, cast=True, mat_='rice'):
    for i, (p, a, b) in enumerate(zip(pts, yaws, tilts)):
        F.add(mesh or GRAIN_LO, mat_, M(T(p), Ry(a), Rx(b), Sc(scale)), cast=cast, seed=(i * .137) % 1)

# ------------- bao gao -------------
ARM = dict(rest=((.32, -.86, .12), (.32, -.86, .12)), hips=((.20, -.66, .25), (.20, -.66, .25)), up=((.55, .80, .15), (.55, .80, .15)),
           panic=((.92, .38, .2), (.92, .38, .2)), shrug=((.88, .10, .42), (.88, .10, .42)), hold=((.02, -.30, .82), (.02, -.30, .82)),
           head=((.06, .62, .42), (.06, .62, .42)), pointR=((.3, -.75, .2), (.95, .22, .25)), pointL=((.95, .22, .25), (.3, -.75, .2)),
           hug=((-.35, -.18, .72), (-.35, -.18, .72)), proud=((.62, -.35, .2), (.62, -.35, .2)), limp=((.2, -.96, .1), (.2, -.96, .1)),
           push=((-.1, .02, .95), (-.1, .02, .95)), scoop=((.0, -.75, .65), (.45, .15, .75)), fling=((.0, -.75, .65), (.9, .55, .35)),
           wave=((.25, -.8, .2), (.6, .72, .2)), offerL=((.62, .05, .55), (.3, -.75, .2)), offerR=((.3, -.75, .2), (.62, .05, .55)), think=((.25, -.7, .3), (-.12, .30, .66)), cheer=((.72, .66, .1), (.72, .66, .1)), shield=((.1, .5, .65), (.1, .5, .65)))
def pose(t, ks):
    """ks=[(t,'ten')] : noi suy co vuot dich 0.3s"""
    i = 0
    while i + 1 < len(ks) and ks[i + 1][0] <= t: i += 1
    B = np.array(ARM[ks[i][1]], float)
    if i == 0: return B
    A = np.array(ARM[ks[i - 1][1]], float); k = EASE['qua'](clip((t - ks[i][0]) / .32))
    return A + (B - A) * k

class Sack:
    R = .50
    def __init__(s, label='100 TRIỆU', sub=None, key_='lb100'):
        s.label = card(key_, [label] if not sub else [label, sub], 1024, 520, bg='#cdb888', fg='#5c0303', border='#5a0806', stitch=True)
        r = rng(3); n = 420
        s.g_a = r.random(n) * 2 * PI; s.g_r = np.sqrt(r.random(n)); s.g_y = r.random(n); s.g_yaw = r.random(n) * 2 * PI; s.g_tl = r.normal(0, .5, n)
    def H(s, f): return .72 + .56 * f
    def radius(s, h, th, f):
        R = s.R
        hs = [0, .03, .09, .22, .40, .60, .76, .87, .94, 1.0]
        full = [.0, .66, .93, 1.05, 1.02, .93, .80, .68, .70, .80]
        empty = [.0, .74, 1.05, 1.14, .98, .72, .58, .52, .60, .76]
        k = clip((f - .3) / .7)
        r = np.interp(h, hs, np.array(empty) * (1 - k) + np.array(full) * k) * R
        r *= 1 + .035 * np.cos(4 * th) * np.clip(1 - h, 0, 1) + .02 * np.sin(2 * th + 1.3)
        win = np.exp(-((h - .66) / .2) ** 2); r += R * (.035 + .085 * (1 - k)) * win * np.sin(th * 9 + 2.4 * np.sin(h * 7 + th * 2)) * (.6 + .4 * np.sin(th * 3))
        r += R * .03 * np.exp(-((h - .16) / .09) ** 2) * np.sin(th * 13 + h * 30)
        r += R * .025 * np.exp(-((h - .9) / .05) ** 2) * np.sin(th * 15)
        return r
    def deform(s, P, f, sq, lean, H):
        y = P[..., 1]; u = np.clip(y / H, 0, 1.2)
        out = P.copy()
        out[..., 0] = P[..., 0] * (1 + sq * .55) + lean[0] * u ** 1.8 * H
        out[..., 2] = P[..., 2] * (1 + sq * .55) + lean[1] * u ** 1.8 * H
        out[..., 1] = y * (1 - sq) - (abs(lean[0]) + abs(lean[1])) * .28 * u ** 2.2 * H
        return out
    def point(s, h, th, f, H, off=0.):
        r = s.radius(h, th, f) + off
        return np.stack([r * np.sin(th), h * H + 0 * th, r * np.cos(th)], -1)
    def draw(s, F, x=0, z=0, y=0, yaw=0, f=1., sq=0., lean=(0, 0), arms=None, walk=None, legh=.24, scale=1., roll=0., rice=True, legs=True, label=True, stance=1.0, level=None, occ=True, hk=1.0, tay=None, lac=None):
        """tay: (tay ben -x, tay ben +x) diem can cham trong the gioi, moi ben None | (x, y, z) | (x, y, z, k): khuyu tu gap, qua tam voi thi tay duoi thang. Vi tri tay that o s.hands.
        lac: (t, f) voi f(giay) -> dict(x=, z=, y=, yaw=, sq=, lean=, roll=, walk=, scale=) cua than theo thoi gian: hai dau day buoc co vung theo quan tinh"""
        H = s.H(f) * hk; arms = arms if arms is not None else np.array(ARM['rest'], float)
        ks = 0 if walk is None else manh(walk); bob = 0 if walk is None else abs(math.sin(walk * PI)) * .05 * ks
        root = M(T(x, y, z), Ry(yaw), Sc(scale)); body = M(root, T(0, legh + bob - max(0, sq) * .12, 0), Rz(roll + (0 if walk is None else math.sin(walk * PI) * .07 * ks)))
        def B(P): return s.deform(P, f, sq, lean, H)
        def fn(U, V):
            th = U * 2 * PI - PI; h = V
            return B(s.point(h, th, f, H))
        hs = np.r_[0, .008, .018, .03, .05, .075, .1, np.linspace(.13, .97, 40), .985, 1.0]
        def fn2(U, V): return fn(U, np.broadcast_to(hs[:, None], U.shape))
        m = surf(fn2, 97, len(hs)); m.UV[:, 0] *= 2 * PI * s.R; m.UV[:, 1] = np.repeat(hs, 97) * H; m.dyn = True
        F.add(m, 'burlap', body)
        # mep cuon
        th = np.linspace(-PI, PI, 73); rim = s.point(np.ones_like(th) * 1.0, th, f, H, .006); rim[:, 1] += .012 * np.sin(th * 5) + .006 * np.sin(th * 11)
        cuff = tube(B(rim), .052, 10, caps=False); cuff.UV = cuff.UV * np.array([2 * PI * .05, 2.4], np.float32); cuff.UV = cuff.UV[:, ::-1].copy(); cuff.dyn = True
        F.add(cuff, 'burlap', body)
        # thanh trong
        ry = H - .07 - (1 - f) * .42 * (H / 1.28) if level is None else H * level
        def inner(U, V):
            th = U * 2 * PI - PI; h = 1.0 + (ry / H - .06 - 1.0) * V
            return B(s.point(h, th, f, H, -.035))
        mi = surf(inner, 73, 10, flip=True); mi.UV[:, 0] *= 2 * PI * s.R; mi.UV[:, 1] *= .4; mi.dyn = True
        F.add(mi, 'burlapin', body, cast=False, two=True)
        rr = float(s.radius(np.array(ry / H), np.array(0.), f)) - .035
        if rice:
            def bed(U, V):
                th = U * 2 * PI - PI; q = 1 - V
                r = (s.radius(np.full(th.shape, ry / H), th, f) - .03) * q
                P = np.stack([r * np.sin(th), ry + .09 * f * (1 - q ** 2) - .012 + .012 * np.sin(th * 3 + q * 9) * q + 0 * th, r * np.cos(th)], -1)
                return B(P)
            mb = surf(bed, 49, 10, flip=False); mb.N = np.abs(mb.N) * [0, 1, 0] + mb.N * [1, 0, 1]; mb.N = np.ascontiguousarray(nz(mb.N), np.float32); mb.dyn = True
            F.add(mb, 'ricebed', body, two=True)
            q = s.g_r * .96; r = s.radius(np.full(q.shape, ry / H), s.g_a - PI, f) * q - .03 * q
            P = np.stack([r * np.sin(s.g_a - PI), ry + .09 * f * (1 - q ** 2) - .006 + s.g_y * .022, r * np.cos(s.g_a - PI)], -1); P = B(P)
            grains(F, (body[:3, :3] @ P.T).T + body[:3, 3], s.g_yaw + yaw, s.g_tl, .95 * scale)
        # nhan khau
        if label:
            def lb(U, V):
                th = (U - .5) * 1.5; h = .30 + V * .36
                return B(s.point(h, th, f, H, .012))
            ml = surf(lb, 33, 17, wrap=False); ml.dyn = True
            F.add(ml, s.label, body)
            for h0 in (.30, .66):
                th = np.linspace(-.75, .75, 40); F.add(Mesh_dyn(tube(B(s.point(np.full(40, h0), th, f, H, .016)), .007, 6)), 'twine', body, cast=False)
        # day buoc co
        th = np.linspace(-PI, PI, 60); F.add(Mesh_dyn(tube(B(s.point(np.full(60, .835), th, f, H, .016)), .014, 8, caps=False)), 'twine', body)
        for sg in (-1, 1):
            p0 = B(s.point(np.array(.835), np.array(.55), f, H, .025))
            tail = [p0, p0 + [sg * .05, -.02, .05], p0 + [sg * .085, -.12, .06], p0 + [sg * .09, -.2, .045]]
            if lac is None: F.add(Mesh_dyn(tube(tail, [.012, .01, .009], 6, n=12)), 'twine', body)
        if lac is not None:
            nen = dict(x=x, z=z, y=y, yaw=yaw, sq=sq, lean=lean, roll=roll, walk=walk, scale=scale); goc = s.point(np.full(2, .835), np.array([.55, .55]), f, H, .025)
            cong = catmull(np.array([(0, 0, 0), (.05, -.02, .05), (.085, -.12, .06), (.09, -.2, .045)]), 6); cong = np.stack([cong * [-1, 1, 1], cong])
            def nghi(u):
                a = {**nen, **lac[1](u)}; wk = a['walk']; kk = 0 if wk is None else manh(wk); bb = 0 if wk is None else abs(math.sin(wk * PI)) * .05 * kk
                m_ = M(T(a['x'], a['y'], a['z']), Ry(a['yaw']), Sc(a['scale']), T(0, legh + bb - max(0, a['sq']) * .12, 0), Rz(a['roll'] + (0 if wk is None else math.sin(wk * PI) * .07 * kk)))
                return (s.deform(goc, f, a['sq'], a['lean'], H)[:, None] + cong) @ m_[:3, :3].T + m_[:3, 3]
            for q in day(lac[0], nghi, hz=2.4, tat=.16, can=.6, nang=0): ve_day(F, q, [.012 * scale, .01 * scale, .009 * scale], 'twine', 6, n=12)
        # tay
        s.hands = []
        for q, sg in enumerate((-1, 1)):
            sh = B(s.point(np.array(.60), np.array(sg * 1.45), f, H, -.04)); h = arms[q]; L = .60
            end = sh + np.array([h[0] * sg, h[1], h[2]]) * L
            end[1] = max(end[1], -legh + .07)
            d = end - sh; mid = (sh + end) / 2; slack = max(0, L * 1.04 - np.linalg.norm(d))
            mid = mid + np.array([sg * (slack * .7 + .08), -slack * .35, -slack * .1 + .02])
            pts = [sh, sh * .55 + mid * .45 + [sg * .03, 0, 0], mid, mid * .45 + end * .55, end]
            if tay is not None and (dich := dich_tay(tay[q], body[:3, :3] @ (end + nz(end - mid) * .07) + body[:3, 3])) is not None:
                cu = mid; mid, ban = khop(sh, np.linalg.solve(body[:3, :3], dich - body[:3, 3]), .31, .37, (sg, -.55, -.15)); mid = tron_khuyu(tay[q], cu, mid); end = ban - nz(ban - mid) * .07
                pts = [sh, sh * .55 + mid * .45 + [sg * .03, 0, 0], mid, mid * .45 + end * .55, end]
            F.add(Mesh_dyn(tube(pts, [.078, .064, .058, .052, .047], 12, n=18)), 'cloth', body)
            e = nz(end - mid); hand(F, body, end, e, sg)
            s.hands.append(body[:3, :3] @ (end + e * .07) + body[:3, 3])
        # chan
        if legs:
            for q, sg in enumerate((-1, 1)):
                hip = np.array([sg * .21, legh + bob + .09 - max(0, sq) * .12, .02])
                step, up = (0, 0) if walk is None else chan(walk * PI + q * PI, ks); up *= .12
                foot = np.array([sg * .27 * stance, .055 + up, .10 + step * .2])
                knee = (hip + foot) / 2 + [sg * .045, 0, .075]
                F.add(Mesh_dyn(tube([hip, knee, foot], [.085, .066, .056], 12, n=12)), 'cloth', root)
                F.add(SHOE, 'shoe', M(root, T(foot[0], foot[1] - .008, foot[2] + .055), Ry(sg * .22), Rx(-up * 2)))
        for yy in ((.25, .75, 1.2) if occ else ()):
            c = root[:3, :3] @ np.array([0, yy * H / 1.28, 0]) + root[:3, 3]; F.occ.append((c[0], c[1], c[2], .42 * scale))
def Mesh_dyn(m): m.dyn = True; return m
SHOE = surf(lambda U, V: np.stack([.095 * np.cos((V - .5) * PI) * np.sin(U * 2 * PI), np.where(np.sin((V - .5) * PI) > 0, .075 * np.sin((V - .5) * PI), .05 * np.sin((V - .5) * PI)) + .0, .145 * np.cos((V - .5) * PI) * np.cos(U * 2 * PI)], -1), 28, 17)
PALM = ellipsoid(.062, .074, .045, 20, 14)
FINGER = tube([(0, 0, 0), (0, .055, .006), (0, .085, .018)], [.026, .024, .022], 10, n=6)
def hand(F, body, end, e, sg):
    y = e; x = nz(np.cross(y, [0, 0, 1.]) if abs(y[2]) < .9 else np.cross(y, [1., 0, 0])); z = np.cross(x, y)
    m = I(); m[:3, 0] = x; m[:3, 1] = y; m[:3, 2] = z; m[:3, 3] = end + e * .05; B_ = body @ m
    F.add(PALM, 'skinclay', B_)
    for a in (-.34, 0, .34): F.add(FINGER, 'skinclay', M(B_, T(math.sin(a) * .045, .042, 0), Rz(-a * .7)))
    F.add(FINGER, 'skinclay', M(B_, T(sg * -.045 * (1 if x[0] > 0 else -1), -.005, .012), Rz(sg * .95 * (1 if x[0] > 0 else -1)), Sc(.95)))

# ------------- mot -------------
def _weevil_body():
    def elytra(U, V):
        th = U * 2 * PI; ph = (V - .5) * PI  # truc dai theo z
        rz = .155; cr = np.cos(ph)
        g = 1 - .045 * np.clip(np.cos(th * 22), 0, 1) ** .6 * np.clip(cr * 2 - .4, 0, 1)
        seam = 1 - .07 * np.exp(-(((th - PI + PI) % (2 * PI) - PI) / .09) ** 2)
        taper = 1 - .10 * np.clip(-np.sin(ph), 0, 1) ** 2
        x = .098 * cr * np.sin(th) * g * taper; y = .082 * cr * np.cos(th) * g * seam
        z = rz * np.sin(ph)
        return np.stack([x, y, z], -1)
    ab = surf(elytra, 133, 44)
    if np.mean(np.sum(ab.N * ab.P, 1)) < 0: ab.N = -ab.N
    P = ab.P; spot = 0
    for sx in (-1, 1):
        for zz, rr in ((.052, .03), (-.078, .026)):
            d = np.sqrt((P[:, 0] - sx * .05) ** 2 + (P[:, 2] - zz) ** 2 * .7); spot = np.maximum(spot, np.clip((rr - d) / .012, 0, 1) * (P[:, 1] > 0))
    C = np.ones((len(P), 4), np.float32); C[:, :3] *= (1 + spot[:, None] * np.array([2.2, 2.0, .6])); ab.C = np.ascontiguousarray(C, np.float32)
    parts = [ab.xf(M(T(0, .138, -.098), Rx(-.14)))]
    parts.append(tube([(0, .138, .028), (0, .146, .07), (0, .146, .12), (0, .14, .152)], [.05, .068, .056, .038], 28, n=18))
    parts.append(ellipsoid(.042, .04, .044, 24, 18).xf(T(0, .136, .17)))
    parts.append(tube([(0, .136, .2), (0, .134, .262), (0, .112, .315), (0, .08, .34)], [.021, .0145, .0125, .0135], 12, n=20))
    rau = []
    for sg in (-1, 1):
        rau.append(tube([(sg * .012, .14, .248), (sg * .072, .17, .262)], .0055, 8))
        rau.append(tube([(sg * .072, .17, .262), (sg * .088, .13, .322)], .0048, 8))
        rau.append(ellipsoid(.01, .01, .019, 10, 8).xf(M(T(sg * .092, .122, .334), Rx(.6))))
    return merge(parts + rau), merge(parts)
WBODY, WTHAN = _weevil_body()  # WTHAN: than khong rau, dung khi rau vung theo quan tinh
WRAU = np.array([(.012, .14, .248), (.042, .158, .257), (.072, .17, .262), (.080, .152, .292), (.088, .13, .322), (.095, .115, .345)])
WEYE = merge([ellipsoid(.015, .017, .015, 14, 10).xf(T(sg * .037, .148, .19)) for sg in (-1, 1)])
WGLINT = merge([ellipsoid(.0038, .0038, .0038, 8, 6).xf(T(sg * .047, .157, .198)) for sg in (-1, 1)])
SEG = tube([(0, 0, 0), (0, .18, 0), (0, .55, 0), (0, .85, 0), (0, 1, 0)], [.92, 1.02, 1.08, .9, .86], 12, caps=False, n=10)
BEAD = ellipsoid(1, 1, 1, 10, 8)
TEAR = lathe([(.001, 0), (.55, .08), (.66, .24), (.5, .46), (.24, .72), (.07, .9), (.001, 1.0)], 14)
mat('flameo', 12, '#ff6a10', emis=2.6)
mat('flamey', 12, '#ffd24a', emis=4.0)
def flames(F, pos, t, w=.06, h=.2, n=5, spread=.2, seed=0):
    """lua: loi nho sac + quang mem cong sang + tan lua bay"""
    for i in range(n):
        a = math.sin(t * (9.3 + i * 1.7) + i * 2.1 + seed); b = math.sin(t * (13.1 + i) + i)
        x = pos[0] + (i / max(1, n - 1) - .5) * spread; k = 1 - .35 * abs(i / max(1, n - 1) - .5) * 2
        hh = h * k * (.82 + .3 * abs(a))
        F.add(TEAR, 'flamey', M(T(x, pos[1], pos[2] + w * .5), Rz(a * .2), Sc(w * .26 * (1 + .3 * b), hh * (.22 + .12 * abs(b)), w * .3)), cast=False, noreflect=True)
        for j in range(6):
            u = (t * (1.7 + .2 * i) + j / 6 + i * .37) % 1
            F.soft((x + math.sin(t * 8 + j * 2 + i) * w * .5 * u, pos[1] + w * .7 + u * hh * 1.25, pos[2] + w), w * (1.05 - u * .72), '#ffb030' if u < .45 else '#ff5a10', .46 * (1 - u) ** .8, add=True, noise=.9, seed=(i * 7 + j) * .13)
    F.soft((pos[0], pos[1] + h * .5, pos[2] + .1), spread * 1.6, '#ff7a20', .06, add=True, noise=0)
    for j in range(5):
        u = (t * .9 + j * .21) % 1
        F.soft((pos[0] + math.sin(j * 5 + t * 3) * spread * .5, pos[1] + h + u * h * 2, pos[2] + .08), .008, '#ffc060', (1 - u), add=True, noise=0)
def puff(F, t, t0, c, n=14, size=.12, color='#dfc193', life=.7, spd=1.4, seed=3, a=.5):
    """dam bui mem khi vat cham san"""
    u = t - t0
    if not 0 < u < life: return
    r = rng(seed).random((n, 4)); k = u / life; d = (1 - math.exp(-5 * u)) / 5
    for i in range(n):
        ang = r[i, 0] * 6.283; v = spd * (.4 + r[i, 1])
        F.soft((c[0] + math.cos(ang) * v * d, c[1] + size * .35 + r[i, 2] * u * .35, c[2] + math.sin(ang) * v * d), size * (.5 + r[i, 3]) * (.5 + k), color, a * min(1, u / .05) * (1 - k) ** 1.1, noise=.7, seed=i * .31)
def motes(F, t, center=(-.6, 1.5, -.6), box=(2.2, 2.0, 1.6), n=60, seed=9, color='#ffe2a8', a=.5):
    """hat bui lo lung trong vet nang"""
    r = rng(seed).random((n, 5))
    for i in range(n):
        p = [center[j] + (r[i, j] - .5) * box[j] + math.sin(t * (.4 + r[i, 3]) + i * 1.7 + j * 2) * .06 for j in range(3)]
        F.soft(p, .006 + .008 * r[i, 4], color, a * (.4 + .6 * abs(math.sin(t * 1.3 + i))), add=True, noise=0)
def mist(F, t, z=-6.0, n=16, y=.25, color='#dfe8ee', a=.16, width=14.0, seed=2):
    """suong mong tren mat ruong"""
    r = rng(seed).random((n, 4))
    for i in range(n):
        x = ((r[i, 0] * width + t * (.08 + .1 * r[i, 1])) % width) - width / 2
        F.soft((x, y * (.6 + r[i, 2]), z + (r[i, 3] - .5) * 3), .7 + .6 * r[i, 1], color, a, noise=.7, seed=i * .17)
def weevil(F, m, walk=0., carry=True, rear=0., head=0., scale=1., sai=.055, rau=None):
    """m: vi tri, huong (mat ve +z). walk: pha buoc (tang lien tuc). rear: dung bang 2 chan sau (0..1).
    sai: nua quang chan quet; moi vong walk than di 4 * sai * scale thi chan khong truot (walker tu tinh).
    rau: (t, f) voi f(giay) -> ma tran m theo thoi gian: hai rau vung theo quan tinh (walker(..., rau=True) tu tinh)"""
    m = m @ Sc(scale)
    body = M(m, T(0, .03 + .012 * abs(math.sin(walk * PI * 2)), 0), T(0, .1, -.06), Rx(-rear * .85), T(0, -.1, .06), Rz(math.sin(walk * PI * 2) * .045))
    if rau is not None:
        tr = np.linalg.inv(m) @ body; R0 = np.stack([WRAU * [-1, 1, 1], WRAU]) @ tr[:3, :3].T + tr[:3, 3]
        def nghi(u): a = rau[1](u) @ Sc(scale); return R0 @ a[:3, :3].T + a[:3, 3]
        for q in day(rau[0], nghi, hz=4.2, tat=.13, can=.5, nang=0):
            ve_day(F, q[:-1], [.0055 * scale, .0048 * scale], 'chitin', 7, n=13); F.add(BEAD, 'chitin', M(align_y(q[-2], q[-1]), T(0, .5, 0), Sc(.01 * scale, .85, .01 * scale)))
    F.add(WBODY if rau is None else WTHAN, 'chitin', body); F.add(WEYE, 'eye', body, cast=False); F.add(WGLINT, 'glow', body, cast=False)
    for i, (hz, fz, fx) in enumerate(((.07, .21, .2), (.01, .0, .24), (-.06, -.22, .2))):
        for sg in (-1, 1):
            ph = walk * PI * 2 + (i % 2) * PI + (0 if sg > 0 else PI)
            front = i == 0 and (carry or rear > 0)
            hip = body[:3, :3] @ np.array([sg * .058, .105, hz]) + body[:3, 3]
            if front:
                F.add(SEG, 'chitindark', Sc(0))
                foot = body[:3, :3] @ np.array([sg * .055, .085 + .1 * rear, .26]) + body[:3, 3]
                knee = body[:3, :3] @ np.array([sg * .15, .12, .17]) + body[:3, 3]
            else:
                st, up = chan(ph, manh(walk)) if walk != 0 else (math.sin(ph), 0); lf = np.array([sg * fx * .9, .014 + up * .05, fz * .92 + st * sai])
                foot = m[:3, :3] @ lf + m[:3, 3]
                knee = hip * .45 + foot * .55 + m[:3, :3] @ np.array([sg * .042, .085, 0])
                toe = foot + m[:3, :3] @ np.array([sg * .038, -.011, .018 * (1 if fz > 0 else -1)])
                F.add(SEG, 'chitindark', align_y(foot, toe, .011 * scale))
            r = .019 * scale
            F.add(SEG, 'chitindark', align_y(hip, knee, r)); F.add(SEG, 'chitindark', align_y(knee, foot, r * .82))
            F.add(BEAD, 'chitindark', M(T(knee), Sc(r * .9)), cast=False)
            F.add(BEAD, 'chitindark', M(T(hip), Sc(r * .9)), cast=False); F.add(BEAD, 'chitindark', M(T(foot), Sc(r * .72)), cast=False)
    if carry: F.add(GRAIN, 'rice', M(body, T(0, .09 + .09 * rear, .305), Ry(PI / 2), Sc(1.25)), seed=.3)

# ------------- lon gao -------------
def _can():
    prof = [(0.001, .012), (.074, .012), (.084, .002), (.09, .008), (.086, .018)]
    for k in range(5):
        y = .03 + k * .03; prof += [(.086, y), (.0892, y + .007), (.086, y + .014)]
    prof += [(.086, .182), (.092, .188), (.092, .197), (.087, .2), (.0815, .196), (.0815, .03), (.001, .03)]
    return lathe(prof, 48)
CAN = _can()
def _heap(rad, y, h, n, seed):
    r = rng(seed); a = r.random(n) * 2 * PI; q = np.sqrt(r.random(n)); P = np.stack([rad * q * np.sin(a), y + h * (1 - q ** 1.6) + r.random(n) * .008, rad * q * np.cos(a)], 1)
    ms = [GRAIN_LO.xf(M(T(p), Ry(r.random() * 6.28), Rx(r.normal(0, .35)), Sc(.52))) for p in P]
    dome = surf(lambda U, V: np.stack([rad * (1 - V) * np.sin(U * 2 * PI), y - .006 + h * (1 - (1 - V) ** 1.6), rad * (1 - V) * np.cos(U * 2 * PI)], -1), 33, 8)
    dome.N = np.ascontiguousarray(nz(dome.N * [1, 0, 1] + np.abs(dome.N) * [0, 1, 0]), np.float32)
    return merge(ms + [dome])
HEAPS = [_heap(.079, .172, .032, 90, s) for s in (1, 2, 3)]
def can(F, x, y, z, fill=1., yaw=0., seed=0, static=False):
    F.add(CAN, 'tin', M(T(x, y, z), Ry(yaw)), static=static, recv=False, seed=seed % 7 * .11)
    if fill > .02:
        F.add(HEAPS[seed % 3], 'rice', M(T(x, y - (1 - fill) * .14, z), Ry(yaw * 1.7 + seed)), cast=False, seed=seed % 5 * .17)
    else: F.add(HEAPS[0], 'rice', Sc(0), cast=False)
