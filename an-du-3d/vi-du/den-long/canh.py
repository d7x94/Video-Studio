from kit import *
from den import *
import sys

END = DUR
RED, GOLD = 'red', 'gold'
# ---------------- tho may, vat lieu dung chung ----------------
AZ = dict(s02=17, s03=-8, s06=-6, s07=-16, s09=14, s10=-12, s11=24, s12=-18, s13=10, s14=-26, s15=22, s16=-20, s17=0, s19=-14,
          s20=8, s21=-24, s22=20, s23=-22, s24=12, s25=0, s26=-10, s27=10, s28=-18, s34=0, s35=18, s36=-20, s37=0, s38=16)
def cam(F, t, D, p0, p1, q0, q1=None, fov=40, ap=.006, punch=.15, hits=(), roll=0., focus=None, lift=.20):
    az = math.radians(AZ.get(sys._getframe(1).f_code.co_name, 0))
    k = clip(t / D); k = k * .6 + .4 * k * k * (3 - 2 * k)
    q1 = q0 if q1 is None else q1
    p = lerp(np.array(p0, float), np.array(p1, float), k); q = lerp(np.array(q0, float), np.array(q1, float), k)
    r = (1 - clip(t / .32)) ** 3
    p = q + (p - q) * (1 + punch * r)
    q = q - V(0, lift, 0)
    if az:
        d = p - q; c, s = math.cos(az), math.sin(az)
        p = q + V(c * d[0] + s * d[2], d[1], -s * d[0] + c * d[2])
    for h in hits:
        u = t - h
        if 0 <= u < .3:
            a = .028 * (1 - u / .3) ** 2
            d = np.array([math.sin(u * 95), math.cos(u * 117), 0]) * a
            p = p + d; q = q + d
    F.camera(p, q, fov=fov, ap=ap * 1.6, focus=q if focus is None else focus, roll=roll)

def L(F, g, x, z=0., t=0., hit=None, **kw):
    """den long co tho, co nhun khi bi tac dong"""
    seed = kw.get('seed', 0)
    sq = kw.pop('sq', 0.) + .022 * math.sin(g * 3.3 + seed * 2)
    if hit is not None: sq += spring(t - hit, 2.8, 6) * .17
    return lantern(F, x, z, g=g, sq=sq, **kw)

def puf(F, t, t0, c, n=14, size=.11, color='#dfc193', life=.7, spd=1.3, seed=3, a=.4):
    if 0 < t - t0 < life: puff(F, t, t0, c, n=n, size=size, color=color, life=life, spd=spd, seed=seed, a=a)
    else:
        for i in range(n): F.soft((0, -9, 0), 0, '#ffffff', 0)

def drop(t, t0, y, h=.45, d=.3):
    k = clip((t - t0) / d)
    return y + h * (1 - k * k) - (abs(spring(t - t0 - d, 2.6, 7)) * .05), spring(t - t0 - d, 2.0, 4) * .13

def vis(t, t0):
    """bien hien dan truoc khi roi vao cho, khong lo ra som"""
    return EASE['ra'](clip((t - t0 + .02) / .16))

def sign(F, t, t0, pos, lines, key_, **kw):
    x, y, z = pos; yy, rot = drop(t, t0, y)
    rot += kw.pop('rot', 0.)
    kw['s'] = kw.get('s', 1.) * vis(t, t0)
    tag(F, (x, yy, z), lines, key_, rot=rot, **kw)

GLQ = quad(.11, .11, 2)
CALW = rbox(.54, .68, .04, .012); CALQ = quad(.50, .625, 6); CALR = rbox(.56, .045, .06, .012)
def calendar(F, pos, key_, top, big, small, rot=0., s=1.):
    mk = calendar_card(key_, top, big, small)
    m = M(T(pos), Rz(rot), Sc(s))
    F.add(CALW, 'capwood', m); F.add(CALQ, mk, M(m, T(0, 0, .023)), cast=False); F.add(CALR, 'trim', M(m, T(0, .335, .01)), cast=False)

STOOL = merge([rbox(.50, .06, .40, .012).xf(T(0, .33, 0))] + [rbox(.055, .32, .055, .01).xf(T(sx * .2, .16, sz * .15)) for sx in (-1, 1) for sz in (-1, 1)])
def stool(F, x, z, s=1.): F.add(STOOL, 'beam', M(T(x, 0, z), Sc(s)))
def block(F, x, z, h, w=.52):
    F.add(rbox(1, 1, 1, .03) if False else UBOX, 'doorwood', M(T(x, h / 2, z), Sc(w, h, .42)))
    F.add(UBOX, 'trim', M(T(x, h - .02, z + .002), Sc(w + .02, .028, .43)), cast=False)
UBOX = rbox(1, 1, 1, .025)
def card_(F, m, txt, key_, w=.34, h=.26):
    board(F, m, key_, [txt], w, h, bg='#f4e4bc', fg='#4a2416', border=True, frame='capwood')

def moths_at_edge(F, g, c, n, seed=0, rad=1.0, s=1.25, glow=.55, **kw):
    swarm(F, g, c, n, rad, s=s, seed=seed, glow=glow, **kw)

def dark(F, k=1.):
    F.env['exposure'] = 1.04 - .22 * k

def V(*a): return np.array(a, float)

# ================= HOOK =================
def duo(F, g, t, rk, gk, hit=None, x=.53, s=.88, rsq=0., gy=0.):
    r = L(F, g, -x, 0, t, hit=hit, color=RED, scale=s, seed=1, yaw=.12, sq=rsq, **rk)
    y = L(F, g, x, 0, t, hit=hit, color=GOLD, scale=s, seed=4, yaw=-.12, hop=gy, **gk)
    return r, y

@shot(0)
def s01(t, g, F):
    court(F, g, bench=False, light=.75)
    lose = sm(.7, .95, t)
    flick = 1 - .5 * lose * (0 if int(t * 24) % 3 else 1) if t < 1.05 else 1
    hop = max(0, math.sin(clip((t - .73) / .34) * PI)) * .20
    bob = abs(spring(t - .02, 2.4, 5)) * .10
    r = L(F, g, -.50, 0, t, hit=.73, color=RED, scale=.86, seed=1, yaw=.14, hop=bob, glow=(.56 - .24 * lose) * flick,
          arms=arm(t, [(0, 'head'), (.73, 'limp')]), lean=(.07 + .05 * lose, .10 + .08 * lose), sq=.05)
    y = L(F, g, .50, 0, t, hit=.73, color=GOLD, scale=.86, seed=4, yaw=-.14, hop=hop + bob, glow=1.12 + .2 * lose,
          arms=arm(t, [(0, 'hipR'), (.73, 'cheer')]))
    tag(F, (-.45, 1.56, .0), ['ĐỌC', '4 LẦN'], 'k_r4', w=.66, h=.45, rot=spring(t, 1.8, 4) * .07, s=.9)
    tag(F, (.45, 1.56, .0), ['ĐỌC', '1 LẦN'], 'k_g1', w=.66, h=.45, rot=-spring(t, 1.8, 4) * .07, s=.9, dark=True)
    sparks(F, t, .78, (.50, 1.2, .25), n=30, seed=5, spd=1.7)
    swarm(F, g, (-.50, .82, .08), 5, .52, s=1.3, seed=2, glow=.5, yk=.6)
    cam(F, t, 1.0, (0, 1.45, 4.85), (0, 1.35, 4.55), (0, .92, 0), fov=40, hits=(.73,), punch=.08)

@shot(1.0)
def s02(t, g, F):
    court(F, g)
    hop = max(0, math.sin(clip((t - .05) / .42) * PI)) * .22 + max(0, math.sin(clip((t - .7) / .36) * PI)) * .08
    y = L(F, g, .0, 0, t, hit=.47, color=GOLD, hop=hop, glow=1.12, seed=4, yaw=-.28 + .2 * sm(0, 1.4, t),
          arms=arm(t, [(0, 'cheer'), (.75, 'proud')]))
    sign(F, t, -.2, (-.05, 1.72, -.25), ['CHỈ ĐỌC 1 LẦN'], 'k_chi1', w=.92, h=.24, dark=True)
    sparks(F, t, .10, (.0, 1.35, .2), n=34, seed=9, spd=1.9, life=.8)
    puf(F, t, .47, (0, 0, .1))
    r = L(F, g, -1.25, -1.3, t, color=RED, glow=.22, seed=1, yaw=.5, scale=.9, arms=arm(t, [(0, 'limp')]), lean=(.1, .14))
    cam(F, t, 1.5, (.9, .55, 3.7), (.55, .65, 3.35), (0, .88, 0), fov=40, hits=(.47,), ap=.005, focus=(0, .8, .35))

@shot("Nghe ngược đời")
def s03(t, g, F):
    court(F, g)
    tilt = .26 * sm(.1, .5, t)
    r = L(F, g, 0, 0, t, color=RED, glow=.36 + .06 * math.sin(t * 30) * (t < .4), seed=1, yaw=.2, lean=(tilt, .05),
          arms=arm(t, [(0, 'limp'), (.12, 'shrug'), (.6, 'head')]))
    moth(F, (.62 - .28 * sm(0, .7, t), 1.55 - .28 * sm(0, .7, t), .42), head=(-.7, -.25, .2), flap=flap(g, 2, 9), s=1.5, glow=.5)
    moth(F, (-.75, 1.0 + .1 * math.sin(g * 3), .1), head=(.8, .2, .1), flap=flap(g, 5, 8), s=1.3, glow=.4)
    cam(F, t, 1.1, (-.55, 2.5, 3.0), (-.35, 2.25, 2.75), (0, .72, 0), fov=40, ap=.009)

@shot("mà có số đo")
def s04(t, g, F):
    court(F, g, bench=False, strings=False)
    r = L(F, g, -.62, .05, t, color=RED, glow=.55, seed=1, yaw=.45, scale=.8, arms=arm(t, [(0, 'think')]), lean=(-.06, -.14))
    y = L(F, g, .62, .05, t, hit=.9, color=GOLD, glow=.95, seed=4, yaw=-.45, scale=.8, arms=arm(t, [(0, 'hips'), (.9, 'pointL')]), lean=(.0, -.14))
    sign(F, t, .0, (0, 1.82, -.1), ['THÍ NGHIỆM', 'NĂM 2006'], 'k_2006', w=1.12, h=.56)
    moth(F, (-.05 + .12 * math.sin(g * 1.9), 2.33, .1), head=(1, .1, .2), flap=flap(g, 1, 8), s=1.4, glow=.5)
    cam(F, t, 2.0, (.0, .55, 4.9), (.0, .75, 4.45), (0, 1.05, 0), (0, 1.15, 0), fov=40, hits=(.26,), ap=.006)

# ================= VI SAO =================
@shot("Vì sao")
def s05(t, g, F):
    court(F, g, bench=False, plants=False, light=.35, fireflies=.4)
    dark(F, .7)
    op = sm(.05, .55, t)
    r = L(F, g, 0, 0, t, color=RED, glow=.80 - .30 * sm(.3, .9, t), seed=1, arms=arm(t, [(0, 'head')]), halo=.6)
    moth(F, (-.24, 1.08 + .03 * op, .48), head=(.15, .95, -.05), up=(-.25, -.05, 1), flap=.95 - .9 * op + .05 * math.sin(g * 40) * (t > .6), s=1.45, glow=.35)
    cam(F, t, .95, (.20, 1.02, 2.3), (.10, 1.02, 1.95), (0, .95, .4), fov=36, ap=.008, punch=.22, lift=.05)

# ================= AN DU =================
@shot("Hình dung")
def s06(t, g, F):
    court(F, g, bench=False)
    born = sm(.95, 1.35, t); ig = sm(1.15, 1.45, t)
    pop = 1 + spring(t - 1.3, 2.2, 5) * .16
    book_open(F, M(T(0, .03, .62), Rx(.12), Sc(1.5)), 0.)
    s = max(.06, born * pop * .92)
    r = L(F, g, 0, .12, t, color=RED, glow=.03 + 1.05 * ig, scale=s, seed=1, legs=born > .99, y=(1 - born) * -.02,
          arms=arm(t, [(0, 'hold'), (1.4, 'up'), (1.95, 'hips')]), halo=1.)
    sparks(F, t, 1.0, (0, .25, .65), n=40, seed=12, spd=1.5, life=1.0)
    sparks(F, t, 1.25, (0, .9, .4), n=26, seed=22, spd=1.9, life=.8)
    for i, ch in enumerate('ABCDEFGHIKLM'):
        u = clip((t - .15 - .085 * i) / .75); k = u * u * (3 - 2 * u)
        mk = card('gl_' + ch, [ch], 128, 128, bg='#fff0c4', fg='#7a2418', border=None)
        a = i * 2.4 + t * 3
        p = lerp(V((i % 4 - 1.5) * .2, .12, .55 + (i % 3) * .08), V(0, .72, .50), k) + V(math.cos(a) * .42 * math.sin(PI * u), .25 * math.sin(PI * u), 0)
        F.add(GLQ, mk, M(T(p), Ry(math.sin(a) * .5), Rz(math.sin(a) * .4), Sc(1 - .7 * k if 0 < u < 1 else 0)), two=True, cast=False)
    for i in range(14):
        u = (t * .9 + i / 14) % 1
        F.soft((math.sin(i * 2.3 + t * 2) * .24 * (1 - u * .4), .08 + u * .9, .62 - u * .35), .018 * (1 - u) + .004, '#ffd880', .9 * (1 - u) * (1 - ig * .6), add=True, noise=0)
    cam(F, t, 2.45, (0, 1.8, 3.0), (0, 1.05, 3.6), (0, .36, .55), (0, .78, .1), fov=40, hits=(1.3,), punch=.12)

@shot("Đèn còn sáng")
def s07(t, g, F):
    court(F, g)
    st = clip(t / 1.1); x = lerp(-.55, .08, EASE['ra'](st))
    hop = max(0, math.sin(clip((t - 1.15) / .42) * PI)) * .2
    r = L(F, g, x, .1, t, hit=1.57, color=RED, glow=1.12, seed=1, walk=t * 3.4 if t < 1.1 else None, yaw=.55 * (1 - st), hop=hop,
          arms=arm(t, [(0, 'rest'), (.45, 'wave'), (1.15, 'cheer')]))
    sign(F, t, .55, (.02, 1.75, -.2), ['CÒN SÁNG = CÒN NHỚ'], 'k_nho', w=1.2, h=.24)
    puf(F, t, 1.57, (x, 0, .2))
    for k in range(3): puf(F, t, .1 + .3 * k, (lerp(-.55, .08, EASE['ra'](clip((.1 + .3 * k) / 1.1))), 0, .2), n=6, size=.06, life=.4, seed=k + 8)
    cam(F, t, 1.95, (-.5, .45, 4.1), (.25, .6, 3.8), (-.1, .82, 0), (.05, .88, 0), fov=40, hits=(1.57,))

@shot("Còn quên")
def s08(t, g, F):
    court(F, g, bench=False, strings=False)
    F.pts.append((0, 2.5, -1.5, .35, .42, .8, .9))
    r = rng(61).random((11, 4))
    for i in range(11):
        u = clip((t - .05 - .09 * i) / 1.3)
        p0 = V(-1.3 + 2.6 * r[i, 0], 2.66, -2.35)
        p1 = V(-.8 + 1.6 * r[i, 1], 1.0 + 1.1 * r[i, 2], .1 + .9 * r[i, 3])
        k = u * u
        p = lerp(p0, p1, k) + V(math.sin(g * 4 + i) * .09 * u, math.sin(g * 5.3 + i * 2) * .07 * u, 0)
        d = nz(p1 - p0 + V(math.cos(g * 4 + i) * .5, 0, 0))
        moth(F, p, head=d, flap=flap(g, i, 6 + r[i, 0] * 3) if u > 0 else 1.2, s=2.0 + .7 * r[i, 2], glow=.35 + .4 * u, seed=i)
    y = L(F, g, 0, .3, t, color=RED, glow=1., scale=.8, seed=1, arms=arm(t, [(0, 'proud'), (.8, 'shield')]), lean=(0, -.12 * sm(.5, 1.0, t)))
    cam(F, t, 1.75, (.2, .9, 3.5), (0, .95, 3.3), (0, 1.75, -.8), (0, 1.25, -.2), fov=46, ap=.005, focus=(0, 1.4, .3), punch=.08, lift=.05)

@shot("Bạn vừa gấp sách")
def s09(t, g, F):
    court(F, g, bench=False, strings=False)
    cl = sm(.12, .46, t) ** 1.6
    book_open(F, M(T(0, .06, .55), Sc(1.55)), cl)
    r = L(F, g, -.05, -.35, t, hit=.46, color=RED, glow=1., scale=.85, seed=1, arms=arm(t, [(0, 'push'), (.5, 'rest')]))
    puf(F, t, .44, (0, .03, .65), n=26, size=.09, spd=2.0, a=.5, color='#e8d8b0')
    for i in range(9):
        u = t - .46; a = i * .7
        F.add(DUST, 'paperedge', M(T(math.cos(a) * u * 1.2, .15 + .5 * u - 1.5 * u * u if u > 0 else -9, .55 + math.sin(a) * u * .8), Ry(a), Rz(u * 9), Sc(.022 if u > 0 else 0, .002 if u > 0 else 0, .03 if u > 0 else 0)), cast=False)
    cam(F, t, 1.1, (.35, 3.0, 3.5), (.22, 2.75, 3.25), (0, .42, .25), fov=40, hits=(.46,), punch=.12)

@shot("chúng đã tới")
def s10(t, g, F):
    court(F, g)
    fear = sm(.15, .4, t)
    r = L(F, g, 0, -.15, t, color=RED, glow=1.05 - .33 * sm(.5, 1.2, t), seed=1, arms=arm(t, [(0, 'rest'), (.12, 'panic'), (.6, 'shield')]),
          lean=(.03 * math.sin(g * 30) * fear, -.14 * fear), y=0, hop=max(0, math.sin(clip((t - .1) / .3) * PI)) * .13)
    k = EASE['ra'](clip(t / .9))
    swarm(F, g, (0, .84, .0), 6, .66, s=1.3, seed=62, gather=k, glow=.55, spd=1.9, hz=7, yk=.75)
    swarm(F, g, (0, 1.25, -.35), 3, .95, s=1.0, seed=77, gather=k, glow=.45, spd=1.4, hz=6, yk=.5)
    for i, (x0, y0, x1, y1, t0) in enumerate(((-1.5, 2.3, .55, 1.45, .0), (1.6, .5, -.75, 1.05, .22))):
        u = clip((t - t0) / .7); p = lerp(V(x0, y0, 2.3), V(x1, y1, .55), EASE['ra'](u)) + V(math.sin(g * 9 + i) * .05, math.cos(g * 7) * .05, 0)
        moth(F, p, head=nz(V(x1 - x0, (y1 - y0) * .5, -1.2)), up=(.15 * (-1) ** i, 1, .5), flap=flap(g, i, 8), s=1.55, glow=.5, seed=i + 3)
    cam(F, t, 1.3, (0, .9, 4.0), (0, .85, 3.65), (0, .82, 0), fov=40, hits=(.62,), punch=.10, focus=(0, .8, .3))

# ================= EBBINGHAUS =================
@shot("Hơn một trăm")
def s11(t, g, F):
    court(F, g, strings=False)
    books(F, M(T(-.72, 0, .2), Ry(.3), Sc(1.25)), 4)
    stool(F, .12, .42, 1.1)
    book_open(F, M(T(.12, .40, .42), Rx(.2), Sc(.95)), 0.)
    r = L(F, g, .12, -.05, t, color=RED, glow=.95, seed=1, scale=.9, arms=arm(t, [(0, 'read')]), lean=(.0, .16 + .03 * math.sin(t * 5)), y=0)
    sign(F, t, .05, (0, 1.52, -.2), ['EBBINGHAUS', '1880'], 'k_ebb', w=.98, h=.52, dark=True)
    cam(F, t, 1.2, (1.1, 1.6, 4.7), (.85, 1.5, 4.35), (0, .88, 0), fov=40, hits=(.31,))

@shot("có người tự đo")
def s12(t, g, F):
    court(F, g, strings=False)
    stool(F, 0, .3, 1.6)
    ring = sm(.0, .1, t) * (1 - sm(.75, .95, t))
    alarm(F, M(T(0, .53 + .41 * 1.0 + abs(math.sin(t * 40)) * .025 * ring, .3), Sc(1.0)), 0., ring=ring, g=g)
    r = L(F, g, -.62, -.25, t, color=RED, glow=.9, seed=1, scale=.9, yaw=.45, arms=arm(t, [(0, 'rest'), (.3, 'head')]), hop=max(0, math.sin(clip((t - .12) / .34) * PI)) * .18)
    for i in range(10):
        a = i / 10 * 2 * PI; u = (t * 2.6 + i * .1) % 1
        F.soft((math.cos(a) * (.36 + .2 * u), 1.0 + math.sin(a) * (.36 + .2 * u), .36), .012 * (1 - u), '#ffe9a0', ring * (1 - u), add=True, noise=0)
    cam(F, t, 1.45, (.5, 1.35, 3.7), (.3, 1.25, 3.35), (-.2, .92, .1), fov=38, hits=(.02, .2), ap=.010, focus=(0, .94, .35))

@shot("Ông học chữ")
def s13(t, g, F):
    court(F, g, strings=False)
    stool(F, -.36, .5, 1.05); stool(F, .36, .5, 1.05)
    top = .38
    lands = (.05, .30, .55)
    for i, (w, x, rz) in enumerate((('DAX', -.46, .07), ('BOK', 0, -.05), ('YAT', .46, .06))):
        k = clip((t - lands[i] + .18) / .18)
        y = top + .13 + 2.2 * (1 - k * k) + abs(spring(t - lands[i], 3, 8)) * .12
        fl = sm(1.25 + .12 * i, 1.55 + .12 * i, t)
        card_(F, M(T(x, y, .55), Rz(rz + spring(t - lands[i], 2.2, 5) * .2), Ry(fl * 2 * PI), Rx(-.22)), w, 'w_' + w, w=.34, h=.25)
        puf(F, t, lands[i], (x, top, .55), n=8, size=.05, life=.45, seed=30 + i, color='#d8c090')
    r = L(F, g, 0, -.35, t, color=RED, glow=.95, seed=1, scale=.92, arms=arm(t, [(0, 'think'), (.8, 'hips'), (1.4, 'think')]), lean=(.1 * math.sin(t * 3.2), .10))
    cam(F, t, 2.1, (0, 1.8, 4.15), (-.3, 1.6, 3.9), (0, .66, .2), (0, .70, .2), fov=40, hits=lands, ap=.008, focus=(0, .6, .55))

@shot("Mới hai mươi")
def s14(t, g, F):
    court(F, g, strings=False, bench=False)
    stool(F, 0, .25, 1.55)
    mins = 20 * EASE['qua'](clip((t - .08) / .6))
    alarm(F, M(T(0, .92, .25), Sc(1.0)), mins, ring=sm(.68, .72, t) * (1 - sm(.8, .9, t)), g=g)
    sign(F, t, .28, (0, 1.56, .25), ['SAU 20 PHÚT'], 'k_20p', w=.6, h=.19)
    cam(F, t, .9, (-.45, 1.3, 3.1), (-.3, 1.2, 2.8), (0, 1.12, .25), fov=38, hits=(.68,), ap=.010)

@shot("đèn đã tối")
def s15(t, g, F):
    court(F, g, strings=False, light=1 - .45 * sm(.1, .95, t))
    d = sm(.1, .95, t)
    r = L(F, g, 0, 0, t, color=RED, glow=1.05 - .43 * d, seed=1, arms=arm(t, [(0, 'hips'), (.3, 'panic'), (.95, 'head')]), lean=(.07 * d, .07 * d), sq=.07 * d, hit=.62)
    for i, (dx, dy, sd) in enumerate(((-.42, .18, 0), (.44, -.04, 1), (.30, .34, 2))):
        k = EASE['ra'](clip((t - .1 - .2 * i) / .42))
        tg = V(dx, .74 + dy, .40)
        p = lerp(V(dx * 4.5, 1.9 + dy, 1.2), tg, k) + V(0, .012 * math.sin(g * 17 + i), 0)
        moth(F, p, head=nz(V(-dx, -dy, -.5)), up=(0, .25, 1), flap=flap(g, sd, 8, .55, .35), s=1.6, glow=.3 + .7 * k, seed=sd)
    sign(F, t, .65, (0, 1.72, -.15), ['ĐÃ QUÊN GẦN MỘT NỬA'], 'k_nua', w=1.24, h=.23, dark=True)
    cam(F, t, 1.7, (.3, 1.05, 3.9), (.12, .98, 3.45), (0, .92, 0), fov=40, hits=(.9,), ap=.008, focus=(0, .8, .35))

@shot("Qua một ngày")
def s16(t, g, F):
    court(F, g, bench=False, light=.6)
    x = lerp(.75, .16, clip(t / 1.6))
    r = L(F, g, x, .1, t, color=RED, glow=.60 - .10 * sm(.3, 1.5, t), seed=1, walk=t * 2.1, yaw=-.75, arms=arm(t, [(0, 'limp')]), lean=(.05, .20), scale=.9)
    yy, rot = drop(t, .08, 1.2)
    calendar(F, (-.58, yy, .15), 'cal_1n', 'ĐÃ QUA', '1', 'NGÀY', rot=rot - .04, s=.95)
    swarm(F, g, (x, .9, .1), 4, .66, s=1.25, seed=6, glow=.5)
    cam(F, t, 1.6, (-.1, 1.0, 4.7), (.02, .95, 4.45), (0, .82, 0), fov=40, hits=(.34,))

@shot("một phần ba")
def s17(t, g, F):
    court(F, g, bench=False, strings=False, light=.45)
    r = L(F, g, 0, 0, t, color=RED, glow=.47, seed=1, arms=arm(t, [(0, 'limp'), (.2, 'head')]), lean=(.12, .14), sq=.09, halo=.8)
    sign(F, t, -.05, (.0, 1.66, -.05), ['CÒN CHỪNG 1/3'], 'k_13', w=1.08, h=.30, dark=True)
    swarm(F, g, (0, .8, 0), 6, .62, s=1.3, seed=8, glow=.55)
    cam(F, t, .92, (-1.0, .45, 3.35), (-.8, .50, 3.1), (0, .98, 0), fov=40, hits=(.21,), ap=.008)

@shot("Rơi nhanh nhất")
def s18(t, g, F):
    court(F, g, bench=False, strings=False, plants=False, light=.7)
    cols = ((-.66, .82, 1.05, 'HỌC XONG', 'b0'), (0, .46, .68, '20 PHÚT', 'b1'), (.66, .24, .45, '1 NGÀY', 'b2'))
    hit = []
    for i, (x, h, gl, lab, k_) in enumerate(cols):
        rise = EASE['qua'](clip((t - .05 - .55 * i) / .35))
        hh = max(.04, h * rise)
        block(F, x, 0, hh)
        card_(F, M(T(x, max(.02, hh * .5) if h > .5 else hh * .5, .225), Sc(1, clip(rise * 1.4 - .4, .001, 1), 1)), lab, 'l_' + k_, w=.46, h=.17)
        L(F, g, x, 0, t, hit=.4 + .55 * i, color=RED, y=hh, glow=gl * (.65 + .35 * rise), scale=.60, seed=1 + i * .01,
          arms=arm(t, [(0, ('cheer', 'shrug', 'limp')[i])]), legh=.2, halo=.7)
        hit.append(.33 + .55 * i)
    swarm(F, g, (.62, .75, 0), 4, .42, s=1.0, seed=9, gather=sm(.8, 1.7, t), glow=.5)
    swarm(F, g, (0, .95, 0), 2, .40, s=1.0, seed=19, gather=sm(.6, 1.4, t), glow=.5)
    cam(F, t, 2.45, (-.3, 1.2, 5.5), (.2, 1.1, 5.35), (-.10, .82, 0), (.07, .76, 0), fov=40, hits=hit, ap=.004, punch=.08)

# ================= DOC LAI = DEN PIN =================
@shot("Bạn hoảng")
def s19(t, g, F):
    court(F, g)
    run = sm(.62, 1.55, t)
    x = lerp(-.35, .30, run); sh = math.sin(g * 34) * .028 * (1 - sm(.55, .7, t))
    r = L(F, g, x + sh, -.1, t, color=RED, glow=.47 + .08 * math.sin(g * 40) * (t < .6), seed=1, walk=t * 5 if run > 0 and run < 1 else None,
          yaw=.6 * sm(.55, .75, t) * (1 - sm(1.4, 1.65, t)), arms=arm(t, [(0, 'panic'), (.65, 'rest'), (1.3, 'push')]),
          hop=max(0, math.sin(clip(t / .3) * PI)) * .16)
    book_open(F, M(T(.45, .03, .75), Ry(-.15), Sc(1.3)), 1 - sm(1.3, 1.62, t))
    swarm(F, g, (x, .9, -.1), 6, .60, s=1.25, seed=8, spd=1.7, glow=.55)
    for i in range(4):
        u = t - .08 - .1 * i
        F.soft((x - .45 + .9 * (i % 2) + (i - 1.5) * .05, 1.2 - u * .6 if 0 < u < .6 else -9, .4), .022, '#a8dcff', .9 if 0 < u < .6 else 0, noise=0)
    puf(F, t, 1.55, (.45, .03, .8), color='#e8d8b0', seed=44)
    cam(F, t, 1.9, (-.5, 1.3, 3.9), (.25, 1.55, 3.6), (-.15, .80, 0), (.22, .55, .25), fov=40, hits=(.02, 1.55), punch=.14)

def torch_rig(F, g, t, on, tgt=(.34, .80, .15)):
    books(F, M(T(-.62, 0, .45), Ry(.25), Sc(1.15)), 4)
    torch(F, (-.57, .47, .48), tgt, on=on, s=1.1)

@shot("Đọc lại, giống")
def s20(t, g, F):
    court(F, g, bench=False, light=.6); dark(F, .35)
    on = 1. if t >= .9 else 0.
    if .9 <= t < 1.1: on = 1. if int((t - .9) * 30) % 2 == 0 else .25
    book_open(F, M(T(.42, .03, .72), Ry(-.15), Sc(1.15)), 0.)
    torch_rig(F, g, t, on)
    r = L(F, g, .38, 0, t, hit=1.1, color=RED, glow=.47 + .85 * sm(1.05, 1.3, t), seed=1, scale=.9, yaw=-.35 * sm(.9, 1.3, t),
          arms=arm(t, [(0, 'read'), (1.1, 'shield'), (1.75, 'proud')]), lean=(0, .16 * (1 - sm(.9, 1.2, t))))
    swarm(F, g, (.38, .9, 0), 4, .65, s=1.2, seed=8, glow=.5, away=(1.6 * sm(1.0, 1.9, t), .9 * sm(1.0, 1.9, t), 0))
    sign(F, t, 1.25, (.02, 1.73, -.2), ['ĐỌC LẠI = RỌI ĐÈN PIN'], 'k_pin', w=1.22, h=.23)
    cam(F, t, 2.6, (.1, 1.2, 4.3), (-.1, 1.1, 3.85), (-.05, .76, .15), (0, .82, .1), fov=40, hits=(.9, 1.05), ap=.006, punch=.10)

@shot("Sáng choang")
def s21(t, g, F):
    court(F, g, light=.8)
    hop = max(0, math.sin(clip((t - .02) / .42) * PI)) * .3
    r = L(F, g, 0, 0, t, hit=.44, color=RED, glow=1.08, seed=1, hop=hop, yaw=math.sin(t * 7) * .2, arms=arm(t, [(0, 'cheer')]))
    torch(F, (-1.05, 1.5, 1.0), r['c'], on=.22, s=1.0, beam=True, light=False)
    F.soft((0, .8 + hop, .55), .8, '#fff0d0', .0, add=True, noise=0)
    sparks(F, t, .05, (0, 1.3, .3), n=40, seed=31, spd=2.2, life=.8)
    puf(F, t, .44, (0, 0, .15))
    cam(F, t, .9, (.45, .35, 3.6), (.28, .42, 3.3), (0, .98, 0), fov=42, hits=(.02, .44), punch=.2)

@shot("Nhưng ánh sáng")
def s22(t, g, F):
    court(F, g, bench=False, light=.55); dark(F, .35 + .25 * sm(.92, 1.0, t))
    off = .92
    on = 0. if t >= off else 1.
    if off - .16 <= t < off: on = 1. if int(t * 30) % 2 == 0 else .2
    torch_rig(F, g, t, on)
    lost = sm(off, off + .25, t)
    r = L(F, g, .38, 0, t, hit=off + .1, color=RED, glow=1.2 - .80 * lost, seed=1, scale=.9, yaw=-.3,
          arms=arm(t, [(0, 'proud'), (off, 'rest'), (off + .25, 'limp'), (1.75, 'think')]), lean=(.09 * lost, .12 * lost), halo=.8)
    swarm(F, g, (.38, .85, 0), 7, .6, s=1.25, seed=8, glow=.55, gather=sm(off, off + 1.0, t))
    cam(F, t, 2.3, (.95, 1.0, 3.9), (.55, .95, 3.3), (0, .74, .1), (.18, .76, 0), fov=40, hits=(off,), punch=.08)

# ================= TU HOI = QUET DIEM =================
def striker(F, t, g, r, k_strike, lit, burnt=0., fs=1.):
    """hop diem o tay trai man hinh, que diem o tay phai; k_strike 0..1 quet qua hop"""
    bx = r['hl'] + V(.02, .0, .06)
    matchbox(F, M(T(bx), Rz(.28), Ry(.15), Sc(1.15)))
    start = bx + V(-.06, -.09, .09); end = bx + V(.24, .11, .11)
    tip = lerp(start, end, k_strike)
    d = nz(V(-.55, .8, .1))
    base = tip - d * .34
    if lit > 0: tip2 = lerp(end, r['hr'] + V(-.04, .28, .12), sm(0, .3, lit)); base = tip2 - nz(V(.05, 1, .05)) * .34; d = nz(V(.05, 1, .05))
    tp = match(F, base, d, burnt)
    fire(F, tp + V(0, .02, .02), g, k=clip(lit * 4) if lit > 0 else 0, s=fs)
    return bx, tp

@shot("Còn tự hỏi")
def s23(t, g, F):
    court(F, g, bench=False)
    x = lerp(.75, 0, EASE['ra'](clip(t / .7)))
    r = L(F, g, x, 0, t, hit=.72, color=GOLD, glow=.40, seed=4, walk=t * 4 if t < .7 else None, yaw=-.5 * (1 - sm(.5, .75, t)),
          arms=arm(t, [(0, 'rest'), (.7, 'think'), (1.05, 'strike')]), halo=.6)
    striker(F, t, g, r, 0., 0.)
    books(F, M(T(-.85, 0, .1), Ry(.2)), 3)
    cam(F, t, 1.4, (-.35, 1.2, 4.0), (-.15, 1.05, 3.5), (0, .76, 0), fov=40, hits=(.72,))

@shot("tự quẹt diêm")
def s24(t, g, F):
    court(F, g, bench=False, strings=False, plants=False, light=.35); dark(F, .45)
    r = L(F, g, 0, 0, t, color=GOLD, glow=.36 + .2 * sm(.45, .9, t), seed=4, arms=arm(0, [(0, 'strike')]), halo=.3)
    ks = EASE['vao'](clip((t - .12) / .2))
    lit = max(0, t - .32)
    bx, tp = striker(F, t, g, r, ks, lit, fs=1.15)
    sparks(F, t, .26, bx + V(.16, .08, .14), n=46, seed=41, spd=1.5, life=.6)
    cam(F, t, 1.1, (.30, .80, 2.3), (.20, .74, 1.95), (.02, .50, .55), (.04, .56, .55), fov=34, hits=(.3,), ap=.014, punch=.12, lift=.06)

@shot("Khó hơn")
def s25(t, g, F):
    court(F, g, bench=False); dark(F, .35)
    ks = 0.
    for t0 in (.10, .55, 1.0): 
        if t0 <= t < t0 + .3: ks = EASE['vao'](clip((t - t0) / .14))
    strain = max(0, math.sin(t * 2 * PI / .45))
    r = L(F, g, 0, 0, t, color=GOLD, glow=.42, seed=4, arms=arm(0, [(0, 'strike')]), sq=.09 * strain, lean=(0, .14), halo=.6)
    bx, tp = striker(F, t, g, r, ks, 0.)
    for i, t0 in enumerate((.22, .67)): sparks(F, t, t0, bx + V(.14, .06, .12), n=12, seed=50 + i, spd=.8, life=.35)
    sparks(F, t, 1.12, bx + V(.14, .06, .12), n=26, seed=55, spd=1.2, life=.4)
    for i in range(3):
        u = (t * 1.1 + i * .33) % 1
        F.soft((.36 + .1 * i * (-1) ** i, 1.12 - u * .45, .42), .022 * (1 - u * .5), '#bfe4ff', .85 * (1 - u), noise=0)
    swarm(F, g, (0, .85, 0), 5, .72, s=1.2, seed=12, glow=.5)
    cam(F, t, 1.38, (-1.0, 1.5, 3.3), (-.75, 1.35, 3.05), (0, .70, .2), fov=40, hits=(.22, .67, 1.12), ap=.008)

@shot("nhưng lửa là")
def s26(t, g, F):
    court(F, g, bench=False, light=.6); dark(F, .3)
    lit = max(0, t - .12)
    glow = .42 + .80 * sm(.45, .75, t)
    r = L(F, g, 0, 0, t, hit=.55, color=GOLD, glow=glow, seed=4, arms=arm(t, [(0, 'strike'), (.55, 'strike2')]), halo=1.0, y=0,
          hop=max(0, math.sin(clip((t - .55) / .4) * PI)) * .14)
    bx, tp = striker(F, t, g, r, EASE['vao'](clip(t / .12)), lit, fs=1.2)
    sparks(F, t, .08, bx + V(.16, .08, .14), n=40, seed=42, spd=1.6, life=.6)
    sparks(F, t, .55, (0, 1.2, .3), n=34, seed=43, spd=2.0, life=.7)
    swarm(F, g, (0, .85, 0), 7, .72, s=1.2, seed=12, glow=.5, away=(1.8 * sm(.55, 1.2, t), 1.1 * sm(.55, 1.2, t), 0))
    cam(F, t, 1.3, (.2, .7, 3.2), (.1, .85, 3.9), (0, .82, 0), (0, .88, 0), fov=40, hits=(.1, .55), punch=.08)

@shot("Mỗi lần quẹt")
def s27(t, g, F):
    court(F, g, strings=False)
    lit1 = max(0, t - .24)
    r = L(F, g, 0, 0, t, hit=.3, color=GOLD, glow=1.0 + .28 * sm(.3, .55, t), seed=4, yaw=.25, arms=arm(t, [(0, 'strike')]), halo=1.0)
    striker(F, t, g, r, EASE['vao'](clip((t - .1) / .14)), lit1, fs=1.45)
    sparks(F, t, .2, r['hl'] + V(.16, .08, .14), n=36, seed=47, spd=1.6, life=.6)
    cam(F, t, 1.13, (1.5, 1.35, 2.9), (1.25, 1.25, 2.7), (0, .80, .15), fov=40, hits=(.24,), ap=.009)

@shot("lửa lại bền")
def s28(t, g, F):
    court(F, g, bench=False)
    r = L(F, g, 0, 0, t, hit=.9, color=GOLD, glow=1.18, seed=4, arms=arm(t, [(0, 'proud'), (.9, 'pointR')]))
    fire(F, r['top'] + V(0, -.02, .02), g, k=.45 + .55 * sm(.1, 1.3, t), s=1.5)
    swarm(F, g, (0, .85, 0), 7, 1.25, s=1.15, seed=13, glow=.4, spd=.8, yk=.6)
    sign(F, t, .55, (0, 1.78, -.25), ['LỬA CỦA MÌNH'], 'k_lua', w=.92, h=.23, dark=True)
    cam(F, t, 1.85, (0, .5, 3.9), (0, .75, 4.6), (0, .98, 0), fov=40, hits=(.81,), punch=.08)

# ================= THI NGHIEM =================
@shot("Người ta thử")
def s29(t, g, F):
    court(F, g, bench=False, strings=False)
    a = EASE['ra'](clip(t / .55))
    r = L(F, g, lerp(-.95, -.56, a), 0, t, hit=.6, color=RED, scale=.84, glow=.8, seed=1, walk=t * 4.5 if t < .55 else None, yaw=.75 * (1 - sm(.4, .6, t)) + .1, arms=arm(t, [(0, 'rest'), (.6, 'hipL')]))
    y = L(F, g, lerp(.95, .56, a), 0, t, hit=.6, color=GOLD, scale=.84, glow=.8, seed=4, walk=t * 4.5 if t < .55 else None, yaw=-.75 * (1 - sm(.4, .6, t)) - .1, arms=arm(t, [(0, 'rest'), (.6, 'hipR')]))
    sign(F, t, .25, (-.48, 1.55, .0), ['ĐỌC 4 LẦN'], 'k_nr', w=.74, h=.34, s=.92)
    sign(F, t, .42, (.48, 1.55, .0), ['ĐỌC 1 LẦN', 'TỰ NHỚ 3 LẦN'], 'k_ng', w=.76, h=.44, s=.92, dark=True)
    cam(F, t, 1.0, (0, 1.6, 5.45), (0, 1.45, 5.15), (0, .86, 0), fov=40, hits=(.51, .68))

def scoreboard(F, t, t0, x, val, key_, darkk=False, s=1.):
    yy, rot = drop(t, t0, 1.62)
    tag(F, (x, yy, .05), [val], key_, w=.64, h=.40, rot=rot, s=s * vis(t, t0), dark=darkk)

@shot("Sau năm phút")
def s30(t, g, F):
    court(F, g, bench=False, strings=False)
    on = 1. if t > .55 else 0.
    torch(F, (-1.25, 1.35, 1.0), (-.56, .75, .1), on=on, s=.95, light=True)
    r = L(F, g, -.56, 0, t, hit=.95, color=RED, scale=.84, glow=.75 + .55 * sm(.6, .8, t), seed=1, yaw=.1, hop=max(0, math.sin(clip((t - .8) / .4) * PI)) * .24, arms=arm(t, [(0, 'hipL'), (.8, 'cheer')]))
    y = L(F, g, .56, 0, t, color=GOLD, scale=.84, glow=.78, seed=4, yaw=-.1, arms=arm(t, [(0, 'hipR'), (1.0, 'think')]))
    yy, rot = drop(t, .05, 1.64)
    calendar(F, (0, yy + .06, -.15), 'cal_5p', 'SAU', '5', 'PHÚT', rot=rot, s=.82)
    sparks(F, t, .85, (-.56, 1.25, .3), n=26, seed=61, spd=1.6)
    cam(F, t, 1.8, (.2, 1.3, 5.2), (.05, 1.25, 4.9), (0, .90, 0), fov=40, hits=(.31, .6), punch=.08)

@shot("Tám mươi ba")
def s31(t, g, F):
    court(F, g, bench=False, strings=False)
    r = L(F, g, -.56, 0, t, color=RED, scale=.84, glow=1.2, seed=1, yaw=.1, arms=arm(t, [(0, 'cheer'), (1.4, 'proud')]), hop=abs(math.sin(t * 6)) * .06 * (1 - sm(1.2, 1.6, t)))
    y = L(F, g, .56, 0, t, hit=.95, color=GOLD, scale=.84, glow=.86, seed=4, yaw=-.1, arms=arm(t, [(0, 'think'), (.9, 'shrug')]))
    scoreboard(F, t, .0, -.52, '83%', 'n83')
    scoreboard(F, t, .82, .52, '71%', 'n71', True)
    swarm(F, g, (.56, .85, 0), 2, .5, s=1.0, seed=22, glow=.4)
    cam(F, t, 2.44, (-.3, 1.25, 4.6), (.1, 1.3, 4.95), (-.08, 1.02, 0), (0, .95, 0), fov=40, hits=(.26, 1.08), punch=.08)

@shot("Một tuần sau")
def s32(t, g, F):
    court(F, g, bench=False, strings=False, light=1 - .55 * sm(.2, .8, t)); dark(F, .4 * sm(.2, .8, t))
    out = sm(1.03, 1.3, t)
    r = L(F, g, -.56, 0, t, hit=1.12, color=RED, scale=.84, glow=1.15 - .9 * out, seed=1, yaw=.1, arms=arm(t, [(0, 'proud'), (1.05, 'limp')]), lean=(.1 * out, .12 * out))
    y = L(F, g, .56, 0, t, hit=1.45, color=GOLD, scale=.84, glow=.85 + .25 * out, seed=4, yaw=-.1, arms=arm(t, [(0, 'think'), (1.4, 'proud')]))
    fire(F, y['top'] + V(0, -.03, .02), g, k=.6 * out, s=1.1)
    # lich lat tung ngay
    day = min(7, 1 + int(clip((t - .12) / .75) * 6.99))
    yy, rot = drop(t, -.1, 1.66)
    calendar(F, (0, yy, -.05), 'cal_d%d' % day, 'NGÀY', str(day), 'sau khi học', rot=rot, s=.9)
    for i in range(6):
        u = t - .12 - .107 * (i + 1)
        F.add(CALQ, 'paperedge', M(T(.0 + u * .9 * (-1) ** i, 1.66 - u * u * 3 if 0 < u < .7 else -9, .06), Rz(u * 5 * (-1) ** i), Rx(u * 4), Sc(.28 * (0 < u < .7))), two=True, cast=False)
    swarm(F, g, (-.56, .85, 0), 6, .55, s=1.15, seed=23, glow=.55, gather=sm(.3, 1.3, t))
    cam(F, t, 1.87, (0, 1.2, 5.0), (0, 1.1, 4.5), (0, .95, 0), (0, .90, 0), fov=40, hits=(1.05,), punch=.06)

@shot("Bốn mươi")
def s33(t, g, F):
    court(F, g, bench=False, strings=False, light=.65); dark(F, .25)
    r = L(F, g, -.56, 0, t, color=RED, scale=.84, glow=.50, seed=1, yaw=.1, arms=arm(t, [(0, 'limp'), (.3, 'head')]), lean=(.12, .14), sq=.08)
    y = L(F, g, .56, 0, t, hit=1.0, color=GOLD, scale=.84, glow=1.18, seed=4, yaw=-.1, arms=arm(t, [(0, 'hipR'), (.95, 'cheer')]), hop=max(0, math.sin(clip((t - .95) / .42) * PI)) * .22)
    fire(F, y['top'] + V(0, -.03, .02), g, k=.7, s=1.15)
    scoreboard(F, t, .0, -.52, '40%', 'n40')
    scoreboard(F, t, .7, .52, '61%', 'n61', True)
    swarm(F, g, (-.56, .85, 0), 5, .52, s=1.15, seed=23, glow=.55)
    sparks(F, t, .98, (.56, 1.25, .3), n=34, seed=63, spd=1.8)
    cam(F, t, 2.2, (-.3, 1.2, 4.6), (.1, 1.28, 4.95), (-.08, 1.0, 0), (0, .95, 0), fov=40, hits=(.26, .96), punch=.10)

@shot("Trớ trêu")
def s34(t, g, F):
    court(F, g, strings=False, light=.6); dark(F, .25)
    chin = sm(.3, .7, t)
    r = L(F, g, 0, 0, t, hit=.75, color=RED, glow=.45, seed=1, yaw=-.3 + .3 * sm(0, 1.2, t), arms=arm(t, [(0, 'rest'), (.3, 'hips'), (1.0, 'cheer'), (1.45, 'proud')]), lean=(0, -.14 * chin))
    moth(F, r['top'] + V(.02, .02 + .5 * (1 - sm(.6, 1.2, t)), .0), head=(.4, .1, 1), flap=flap(g, 3, 9, .7 * (1 - sm(1.1, 1.3, t)) + .08, .25), s=1.5, glow=.6)
    swarm(F, g, (0, .8, 0), 6, .66, s=1.2, seed=24, glow=.55)
    cam(F, t, 1.6, (.7, .35, 3.3), (.45, .42, 3.05), (0, .98, 0), fov=42, ap=.008, punch=.1)

@shot("còn tin mình")
def s35(t, g, F):
    court(F, g, bench=False, strings=False, light=.55); dark(F, .25)
    r = L(F, g, -.12, 0, t, color=RED, glow=.45, seed=1, yaw=.18, arms=arm(t, [(0, 'proud'), (.6, 'pointR')]), lean=(0, -.12))
    moth(F, r['top'] + V(.02, .02, .0), head=(.4, .1, 1), flap=flap(g, 3, 2, .1, .3), s=1.5, glow=.6)
    sign(F, t, .42, (.12, 1.76, -.1), ['TỰ TIN NHẤT!'], 'k_tin', w=.96, h=.27)
    swarm(F, g, (-.12, .8, 0), 6, .66, s=1.2, seed=24, glow=.55)
    cam(F, t, 1.85, (-.3, 1.05, 3.8), (-.1, 1.0, 4.2), (0, .98, 0), fov=40, hits=(.68,), punch=.08)

# ================= LOI KHUYEN DUOI DANG VIEC LAM =================
@shot("Nên đọc xong")
def s36(t, g, F):
    court(F, g)
    cl = sm(.72, 1.0, t)
    book_open(F, M(T(.0, .03, .72), Sc(1.35)), cl)
    fl = sm(1.55, 1.75, t)
    r = L(F, g, 0, -.1, t, hit=1.0, color=GOLD, glow=.4 + .75 * fl, seed=4, arms=arm(t, [(0, 'read'), (.7, 'push'), (1.12, 'think'), (1.55, 'cheer')]), lean=(.06 * math.sin(t * 4) * (1 - fl), .15 * (1 - sm(1.0, 1.2, t))))
    puf(F, t, 1.0, (0, .03, .8), color='#e8d8b0', n=20, seed=71)
    sign(F, t, 1.3, (0, 1.72, -.2), ['GẤP SÁCH, TỰ HỎI'], 'k_gap', w=1.08, h=.24, dark=True)
    sparks(F, t, 1.6, (0, 1.2, .3), n=34, seed=73, spd=1.9)
    cam(F, t, 2.35, (.55, 1.9, 3.6), (0, 1.2, 4.0), (0, .50, .25), (0, .86, 0), fov=40, hits=(1.0, 1.56), punch=.1)

@shot("Bí chỗ nào")
def s37(t, g, F):
    court(F, g, strings=False)
    op = sm(.62, .9, t) * (1 - sm(1.72, 2.0, t))
    book_open(F, M(T(.1, .03, .7), Ry(-.1), Sc(1.35)), 1 - op)
    r = L(F, g, -.05, -.1, t, hit=2.0, color=GOLD, glow=.95, seed=4, arms=arm(t, [(0, 'head'), (.6, 'read'), (1.6, 'push'), (2.1, 'proud')]),
          lean=(.12 * sm(0, .3, t) * (1 - sm(.6, .8, t)), .14 * op))
    yy, rot = drop(t, .0, 1.66)
    tag(F, (.5, yy - .24 + 2.5 * sm(.8, 1.15, t), -.1), ['?'], 'k_hoi', w=.30, h=.34, rot=rot, s=vis(t, 0.) )
    puf(F, t, 2.0, (.1, .03, .8), color='#e8d8b0', n=20, seed=72)
    cam(F, t, 2.65, (-1.1, 1.7, 3.3), (-.6, 1.55, 3.3), (0, .55, .3), (0, .70, .1), fov=40, hits=(2.0,), punch=.1)

@shot("Mai hỏi lại")
def s38(t, g, F):
    court(F, g, bench=False, strings=False)
    second = t > .92
    r = L(F, g, .28, 0, t, hit=.45 if not second else 1.35, color=GOLD, glow=.9 + .18 * sm(.3, .5, t) + .2 * sm(1.2, 1.4, t), seed=4, yaw=-.15,
          arms=arm(t, [(0, 'think'), (.35, 'cheer'), (.9, 'think'), (1.25, 'cheer'), (1.95, 'proud')]))
    fire(F, r['top'] + V(0, -.03, .02), g, k=.45 * sm(.3, .5, t) + .55 * sm(1.2, 1.4, t), s=1.45)
    y1, r1 = drop(t, .02, 1.18); y2, r2 = drop(t, .9, 1.18)
    calendar(F, (-.66, y1 - 3 * sm(.86, 1.05, t), .1), 'cal_mai', 'HỎI LẠI', 'MAI', 'lần 1', rot=r1, s=.92 * vis(t, .02))
    calendar(F, (-.66, y2, .14), 'cal_3n', 'HỎI LẠI', '+3', 'ngày', rot=r2, s=.92 * vis(t, .94))
    sparks(F, t, .4, (.28, 1.4, .25), n=24, seed=81, spd=1.5)
    sparks(F, t, 1.3, (.28, 1.45, .25), n=34, seed=82, spd=1.9)
    swarm(F, g, (.28, .9, 0), 5, 1.15, s=1.05, seed=25, glow=.35, away=(0, 0, -.2), yk=.6)
    cam(F, t, 2.6, (.25, 1.1, 4.6), (-.15, 1.2, 4.2), (-.1, .92, 0), fov=40, hits=(.28, 1.16), punch=.08)

# ================= HAI LUA CHON =================
T_DOC, T_GAP = moc('Tối nay'), moc('hay gấp sách')  # theo loi doc, khong ghi cung giay: long tieng lai thi van khop
def choices(F, t, g, hl, hr):
    court(F, g, bench=False, light=.5); dark(F, .25)
    books(F, M(T(-1.02, 0, .15), Ry(.3)), 3)
    torch(F, (-1.0, .38, .2), (-.52, .80, .05), on=.45 + .55 * hl, s=.9, light=False)
    r = L(F, g, -.52, 0, t, color=RED, scale=.84, glow=.68 + .45 * hl, seed=1, yaw=.16, arms=arm(g, [(0, 'hipL'), (T_DOC + .05, 'offerL'), (T_GAP, 'hipL')]))
    y = L(F, g, .52, 0, t, color=GOLD, scale=.84, glow=.68 + .5 * hr, seed=4, yaw=-.16, arms=arm(g, [(0, 'hipR'), (T_GAP, 'offerR')]), hop=max(0, math.sin(clip((g - T_GAP) / .42) * PI)) * .18)
    match(F, y['hr'] + V(.0, -.12, .05), (.05, 1, 0), 0.)
    fire(F, y['hr'] + V(.015, .24, .06), g, k=.35 + .65 * hr, s=1.0)
    ly, lr = drop(g, T_DOC, 1.58); ry, rr = drop(g, T_DOC, 1.58)
    tag(F, (-.5, ly, .05), ['ĐỌC THÊM', 'LẦN NỮA?'], 'k_them', w=.82, h=.50, rot=lr, s=.95)
    tag(F, (.5, ry, .05), ['GẤP SÁCH', 'TỰ HỎI?'], 'k_tuhoi', w=.82, h=.50, rot=rr, s=.95, dark=True)
    for i, (mx, mz) in enumerate(((-1.25, -.5), (-.2, -.9), (1.2, -.6), (.3, -1.1), (-1.0, .4), (1.05, .45))):
        moth(F, (mx + math.sin(g * 1.3 + i) * .12, 1.15 + .5 * math.sin(i * 2.1) + math.sin(g * 2 + i) * .08, mz), head=(-mx, .1, .3), flap=flap(g, i, 5), s=1.15, glow=.5, seed=i)

@shot("Tối nay")
def s39(t, g, F):
    hl = sm(T_DOC + .05, T_DOC + .55, g) * (1 - .5 * sm(T_GAP - .1, T_GAP + .3, g)); hr = sm(T_GAP - .1, T_GAP + .25, g)
    global moth
    m0 = moth
    def lui_ngai(F_, p, **kw):  # con ngai so 4 che chu tren bien: day ra sau
        m0(F_, (p[0] - .15, p[1], p[2] - 1.2) if kw.get('seed') == 4 else p, **kw)
    moth = lui_ngai
    try:
        choices(F, t, g, hl, hr)
    finally:
        moth = m0
    cam(F, t, 1.9, (-.3, 1.2, 4.9), (0, 1.3, 5.35), (-.12, .95, 0), (0, .92, 0), fov=40, hits=(.29,), punch=.1)

@shot("hay gấp sách")
def s40(t, g, F):
    global moth
    m0 = moth
    def lui_ngai(F_, p, **kw):  # con ngai so 4 che chu tren bien: day ra sau
        m0(F_, (p[0] - .15, p[1], p[2] - 1.2) if kw.get('seed') == 4 else p, **kw)
    moth = lui_ngai
    try:
        choices(F, t, g, 1 - .5 * sm(T_GAP - .1, T_GAP + .3, g), sm(T_GAP - .1, T_GAP + .25, g))
    finally:
        moth = m0
    sparks(F, g, T_GAP + .1, (.62, 1.05, .3), n=30, seed=91, spd=1.6, life=.8)
    cam(F, t, 2.2, (.75, .75, 4.75), (.2, .95, 5.1), (.04, .98, 0), (0, .95, 0), fov=40, hits=(.12,), punch=.1)
