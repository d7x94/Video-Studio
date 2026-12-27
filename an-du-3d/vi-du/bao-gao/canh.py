"""Video mau: 100 trieu cat tu la mot bao gao, lam phat la dan mot. Moi canh mot ham (t: giay trong canh, g: giay ca video, F: khung)."""
from kit import *; from vat_ly import *
SACK = Sack()
FLAGPOLE = tube([(0, 0, 0), (0, .5, 0), (0, 1, 0)], .016, 8)

def cab_money(F, t, sc=1., y=.845, tag=None, open_=1., lock=0., money=True):
    cabinet(F, M(T(0, 0, -.55)), open_, lock)
    if money: money_stack(F, M(T(0, y, -.42), Sc(sc)))
    else: money_stack(F, Sc(0))
def cal_card(y, sub): return calendar_card(f'bc_{y}_{sub}', 'NĂM', str(y), sub)
BIGPAGE = quad(1.24, 1.55, 14)
@shot(0)
def s01(t, g, F):
    kit(F, g, chum=True)
    drop = 0.; sq = spring(t - .06, 3.2, 6) * .13
    cabinet(F, T(0, 0, -.55), key(t, [(0, .62), (.34, 1.0, 'qua')]), 0.)
    money_stack(F, M(T(0, .845 + drop, -.42), Sc(1 + sq * .5, 1 - sq, 1 + sq * .5)))
    puff(F, t, .06, (0, .74, -.02), 14, .055, spd=2.6, a=.4); burst(F, t, .06, (0, .86, -.05), 10, 1.3, .014)
    motes(F, g)
    u = clip((t - .55) / 1.3)
    weevil_at(F, lerp(.66, .82, u), lerp(.02, .2, u), .9, .65, walk=u * 5, y=.845, s=1.25 * sm(.45, .7, t) + .0001, carry=True)
    cam_move(F, t, [(0, (.2, 1.52, 4.7)), (.45, (.12, 1.5, 4.55), 'ra'), (2.0, (-.12, 1.44, 4.4))], [(0, (0, 1.12, -.35)), (.45, (0, 1.02, -.3), 'ra')], fov=39, ap=.007, shake=.014 * math.exp(-9 * max(0, t - .2)) * (t > .2))
    F.shadow = (0, 1.0, -.6, 3.4)
@shot('Cứ đà')
def s02(t, g, F):
    kit(F, g, cal=None, clean=True)
    n = key(t, [(0, 0.), (.2, 0.), (1.25, 10., 'em')]); i = int(n); fr = n - i
    Y = 2026 + min(i + (1 if 0 < n < 10 else 0), 10)  # n = 0: chua to nao bay, van la nam nay
    base = T(.36, 1.62, -2.90)
    F.add(rbox(1.36, .12, .09, .02), 'wooddark', T(.36, 2.43, -2.88))
    F.add(rbox(1.34, 1.66, .05, .02), 'white', T(.36, 1.6, -2.945))
    F.add(BIGPAGE, cal_card(Y, 'mười năm sau' if Y == 2036 else 'năm sau nữa' if Y > 2027 else 'năm sau' if Y == 2027 else 'bây giờ'), base, cast=False)
    for k in range(4):  # cac to dang bay
        j = i - k; u = (n - j) / 1.5
        if 0 <= j < 10 and 0 < u < 1:
            s = 1.0
            sd = 1 if j % 2 else -1; e = u ** 1.4
            m = M(base, T(sd * e * 1.5, -e * e * 1.7 + u * .3, .05 + .02 * k + u * .25), Rz(sd * e * 1.6), Rx(-u * 1.5), Sc(1 - .6 * u))
            F.add(BIGPAGE, cal_card(2026 + j, 'bây giờ' if j == 0 else 'năm sau' if j == 1 else 'năm sau nữa'), m, two=True)
        else: F.add(BIGPAGE, cal_card(2026, 'bây giờ'), Sc(0))
    cam_move(F, t, [(0, (-.6, 1.3, 1.4)), (.35, (.3, 1.55, .75), 'ra'), (1.5, (.4, 1.4, .35))], [(0, (.2, 1.3, -2.9)), (.35, (.36, 1.3, -2.9), 'ra')], fov=40, ap=.004)
    F.shadow = (.3, 1.4, -2.2, 2.6)
@shot('mười năm')
def s03(t, g, F):
    kit(F, g)
    c = moc('bảy mươi') - moc('mười năm') + .12
    tr = math.sin(t * 47) * .008 * clip((t - .5) / .5) * (t < c)
    k = key(t, [(0, 1.), (c - .12, 1.), (c, 1.07, 'em'), (c + .28, .72, 'qua')])
    cabinet(F, T(0, 0, -.55), 1.0, 0.)
    money_stack(F, M(T(tr, .845, -.42), Sc(k, k * (1 - spring(t - c - .25, 3.5, 6) * .15), k)))
    burst(F, t, c + .1, (-.45, .9, -.05), 16, 1.3, .016, seed=9); burst(F, t, c + .1, (.45, .9, -.05), 16, 1.3, .016, seed=10)
    bt = c + .4
    drop = key(t, [(0, 2.2), (bt, 2.2), (bt + .25, 1.80, 'vao')]) - abs(spring(t - bt - .25, 2.6, 5)) * .12
    board(F, M(T(0, drop + (0 if t > bt else 5), .08), Rz(spring(t - bt - .2, 1.8, 3) * .08), Sc(1 if t > bt else 0)), 'sm72', ['SỨC MUA', '72 TRIỆU'], 1.02, .5, bg='#a92518', fg=['#ffe9b0', '#fff6e0'], frame='gold', weights=[.34, .66], border=False)
    cam_move(F, t, [(0, (-.3, 1.45, 4.5)), (c - .05, (.05, 1.45, 4.25)), (c + .3, (.25, 1.55, 4.9), 'ra'), (2.2, (.42, 1.58, 5.0))], [(0, (0, 1.08, -.4)), (bt, (0, 1.14, -.4)), (bt + .3, (0, 1.3, -.3), 'ra')], fov=36, ap=.007, shake=.02 * math.exp(-8 * max(0, t - c - .1)) * (t > c + .1))
    F.shadow = (0, 1.0, -.6, 3.4)
@shot('Không ai')
def s04(t, g, F):
    kit(F, g)
    op = key(t, [(0, 1.0), (.2, 1.0), (.62, 0., 'vao')]) + abs(spring(t - .62, 3, 7)) * .12
    lk = key(t, [(0, 0.), (.85, 0.), (1.13, 1., 'vao')])
    cabinet(F, T(0, 0, -.55), op, lk if t > .84 else 0)
    money_stack(F, M(T(0, .845, -.42), Sc(.72)))
    puff(F, t, .63, (0, .02, .1), 24, .09, spd=2.2, seed=11)
    cam_move(F, t, [(0, (1.3, 1.65, 5.0)), (.6, (.5, 1.4, 4.5), 'ra'), (1.7, (.08, 1.18, 3.3))], [(0, (0, 1.1, -.3)), (1.7, (0, 1.08, -.2))], fov=36, ap=.007, muot=True, cham=[(.62, .8), (1.13, .5)])
    F.shadow = (0, 1.0, -.6, 3.4)
@shot('Vậy hai')
def s05(t, g, F):
    F.env = dict(LIGHT['toi']); kitchen(F, g, cal=('NĂM', '2026', 'bây giờ')); gobo(F, F.env['sun'])
    cabinet(F, T(0, 0, -.55), 0., 1.)
    F.pts.append((1.3, .5, .9, 1.5, 1.0, .55, .8)); F.pts.append((-1.6, .9, .6, .25, .4, 1.0, 1.2))
    x = key(t, [(0, 1.45), (.18, 1.45), (.75, .66, 'ra')])
    turn = key(t, [(0, (-1., .05)), (.75, (-1., .15)), (1.15, (-.25, 1.), 'qua')])
    walk = key(t, [(0, 0.), (.18, 0.), (.75, 3.2, 'ra'), (2.2, 3.2)])
    z = .32
    weevil_at(F, x, z, turn[0], turn[1], walk=walk, s=1.45, rear=key(t, [(0, 0.), (1.2, 0.), (1.55, .55, 'qua')]))
    cam_move(F, t, [(0, (.3, .75, 2.9)), (.5, (.42, .42, 2.15), 'ra'), (2.2, (.45, .5, 2.9))], [(0, (.55, .45, -.1)), (.5, (.6, .27, .25), 'ra')], fov=36, ap=.010, focus=(x, .2, .4))
    F.shadow = (.4, .4, .0, 2.2)
@shot('Hình dung')
def s06(t, g, F):
    kit(F, g, light='xien'); motes(F, g)  # nang xien qua cua so luc bao gao hien ra; vung bong phai trum ca cua so
    pop = moc('bao gạo') - moc('Hình dung') + .12; land = pop + .44
    drop = max(0, .28 - t) ** 2 * 18; sq = spring(t - .28, 3, 6) * .16 + key(t, [(0, 0.), (pop - .42, 0.), (pop, .42, 'vao')])
    wob = math.sin(t * 34) * .09 * clip((t - pop + .5) / .5)
    money_stack(F, M(T(0, drop, .1), Rz(wob), Sc((1 + sq * .6) * .72, (1 - sq) * .72, (1 + sq * .6) * .72) if t < pop else Sc(0)))
    burst(F, t, .28, (0, .05, .3), 30, 1.2, .018)
    burst(F, t, pop, (0, .3, .25), 70, 2.8, .045, seed=13, g=1.5, life=.34)
    hat(F, t, pop, (0, .5, .1), 34, v=(0, 2.4, .5), toa=1.1, mesh=GRAIN_LO, mat_='rice', co=.9, song=3, r=.02, vat=[('san', 0)], seed=14)  # gao vang ra, nay tren san roi nam lai
    vis = t >= pop
    def than(a):  # than bao theo giay canh: hai dau day buoc co vung theo cu nhay va cu xoay
        u = a - pop; hien = u >= 0
        return dict(y=max(0, math.sin(clip(u / (land - pop)) * PI)) * .55 if hien else 0, yaw=(1 - EASE['ra'](clip(u / .42))) * -5.0 if hien else 0,
                    sq=spring(a - land, 2.8, 5) * .2 - (.14 if 0 < u < .2 else 0), scale=key(u, [(0, .25), (.26, 1.0, 'qua')]) if hien else 0.0001)
    arms = pose(t, [(0, 'rest'), (pop, 'cheer'), (land + .3, 'hips')])
    SACK.draw(F, x=0, z=.1, f=1.0, arms=arms, occ=vis, **than(t), lac=(t, than))
    cam_move(F, t, [(0, (.0, 1.5, 3.7)), (pop - .1, (-.25, 1.2, 3.3)), (pop + .3, (.2, 1.35, 4.9), 'ra'), (2.2, (.42, 1.32, 4.55))], [(0, (0, .4, 0)), (pop - .1, (0, .42, 0)), (pop + .35, (0, .92, 0), 'ra')], fov=36, ap=.007, shake=.03 * math.exp(-8 * max(0, t - pop)) * (t > pop))
    F.shadow = (0, 1., -1., 3.6)
@shot('Mỗi lon')
def s07(t, g, F):
    kit(F, g)
    SACK.draw(F, x=-.25, z=-.55, f=1.0, yaw=.22, arms=pose(t, [(0, 'hips'), (.15, 'pointR'), (1.3, 'proud')]), sq=spring(t - .2, 2.5, 5) * .06, lean=(.05 * sm(0, .4, t), .05 * sm(0, .4, t)))
    cx, cz = .34, .95
    k = key(t, [(0, 0.), (.12, 0.), (.55, 1., 'ra')])
    px = lerp(-.15, cx, k); pz = lerp(-.1, cz, k); hop = math.sin(clip(k) * PI) * .55
    sc = 1.9 * (k > 0) + 0.0001
    F.add(CAN, 'tin', M(T(px, hop, pz), Rz((1 - k) * -.7), Sc(sc)), recv=False)
    F.add(HEAPS[0], 'rice', M(T(px, hop, pz), Rz((1 - k) * -.7), Sc(sc)), cast=False)
    burst(F, t, .56, (cx, .02, cz), 24, .9, .022, seed=17)
    F.occ.append((px, hop + .12, pz, .22))
    for i, (x, z, d) in enumerate(((-.62, .72, .95), (-.28, .5, 1.08), (.78, .42, 1.2))):
        s = key(t, [(0, 0.), (d, 0.), (d + .22, 1.3, 'qua')])
        F.add(CAN, 'tin', M(T(x, 0, z), Sc(max(s, 0.0001))), recv=False); F.add(HEAPS[i], 'rice', M(T(x, 0, z), Sc(max(s, 0.0001))), cast=False)
    bt = .62
    b = key(t, [(0, 0.), (bt, 0.), (bt + .28, 1., 'qua')])
    board(F, M(T(.35, .62, .78), Ry(-.1), Rz(spring(t - bt, 2, 4) * .12), Sc(max(.0001, b))), 'lon1', ['1 LON', '= 1 TRIỆU'], .46, .27, weights=[.56, .44])
    cam_move(F, t, [(0, (.3, 1.6, 4.3)), (.55, (.55, 1.25, 3.55), 'ra'), (1.8, (.4, 1.18, 3.2))], [(0, (.0, .8, 0)), (.55, (.16, .56, .5), 'ra')], fov=38, ap=.009, focus=(.3, .45, .95))
    F.shadow = (0, .6, .1, 2.8)
@shot('Còn lạm')
def s08(t, g, F):
    F.env = dict(LIGHT['sang']); F.env.update(sunc=(2.3, 1.85, 1.4), sky=(.30, .36, .55), exposure=.88, vig=.46)
    kitchen(F, g); gobo(F, F.env['sun'])
    SACK.draw(F, x=.55, z=-1.45, f=1.0, yaw=-.25, arms=pose(t, [(0, 'proud'), (.5, 'panic'), (1.2, 'head')]), sq=spring(t - .5, 3, 5) * .14, y=max(0, math.sin(clip((t - .5) / .35) * PI)) * .22)
    lead = lambda u: (-.2 + .06 * u, -.45 + 1.0 * EASE['ra'](clip(u / 1.5)))
    walker(F, t, lead, s=1.75, speed=4.5, carry=False, rear=.45 * sm(.3, .6, t), rau=True)
    p = lead(t)
    up = key(t, [(0, .2), (.35, .2), (.65, 1., 'qua')])
    top = np.array([p[0] + .06, .34 + .48 * up, p[1] + .2])
    F.add(FLAGPOLE, 'bamboo', align_y((p[0] + .1, .2, p[1] + .3), top, 1.))
    board(F, M(T(top + [0, .08, 0]), Ry(.05 + math.sin(t * 9) * .08), Rz((1 - up) * -.9 + math.sin(t * 7) * .04)), 'lp', ['LẠM PHÁT'], .6, .22, bg='#8f1a10', fg='#ffe6b8', border=False, frame='wooddark')
    for i, (x0, z0, d) in enumerate(((-1.0, -.9, .0), (.55, -.75, .1), (-.75, -1.7, .05), (1.1, -.35, .25), (-1.35, -.2, .15), (.05, -1.5, .2), (.95, -1.2, 0), (-.5, -2.2, .1), (1.5, -.9, .2))):
        walker(F, t, lambda u, x0=x0, z0=z0, d=d: (x0 * (1 - .08 * u), z0 + .75 * max(0, u - d * .5) + .1 * u), s=1.25 + .2 * (i % 3), speed=4.5, carry=False)
    cam_move(F, t, [(0, (-.45, .42, 3.2)), (.45, (-.12, .5, 2.55), 'ra'), (2.0, (.0, .62, 2.35))], [(0, (-.1, .5, -.3)), (.45, (0, .55, -.2), 'ra')], fov=46, ap=.011, focus=(p[0], .3, p[1] + .2))
    lia(F, t, g, ra=.22, vao=0)  # bep sang ruong: lia nhoe qua diem cat
    F.shadow = (0, .5, -.4, 2.8)
@shot('Giữ gạo')
def s28(t, g, F):
    paddy(F, g, 'sang', grow=key(t, [(0, .25), (1.5, .62)]))
    F.env.update(sunc=(3.4, 2.3, 1.2), sun=(-.75, .38 - .06 * t, .45), skyt=(.16, .24, .52), skyh=(.85, .66, .52), fogc=(.70, .55, .46), sky=(.42, .40, .58))
    SACK.draw(F, x=0, z=.0, y=-.02, yaw=-.55, f=.85, legh=.19, arms=pose(t, [(0, 'think')]), lean=(math.sin(t * 2) * .02, .07), stance=1.25)
    cam_move(F, t, [(0, (-3.3, .9, 3.4)), (.4, (-2.6, .95, 3.4), 'ra'), (1.6, (-2.2, 1.0, 3.5))], [(0, (0, .66, .12)), (1.6, (0, .68, .12))], fov=42, ap=.007, focus=(0, .7, .3))
    lia(F, t, g, ra=0, vao=.18)
TRAY = merge([rbox(.8, .09, .5, .02).xf(T(0, .045, 0))] + [rbox(.84, .05, .04, .012).xf(T(0, .1, sz * .25)) for sz in (-1, 1)] + [rbox(.04, .05, .5, .012).xf(T(sx * .4, .1, 0)) for sx in (-1, 1)])
@shot('hay đem')
def s31(t, g, F):
    kit(F, g, light='vang', cal=None)
    L = .5; R_ = moc('đem đi') - moc('hay đem') + .12; E_ = R_ + .8
    yaw = key(t, [(0, 0.), (L, 0.), (L + .3, -.45, 'qua'), (R_ - .1, -.45), (R_ + .2, .45, 'qua'), (E_, .45), (E_ + .3, 0, 'qua')])
    arms = pose(t, [(0, 'hips'), (L, 'offerL'), (R_, 'offerR'), (E_, 'proud')])
    SACK.draw(F, x=0, z=-.1, f=.9, arms=arms, yaw=yaw, sq=spring(t - E_, 2.6, 4) * .08, roll=math.sin(t * 2) * .015,
              tay=((-.6, .44, -.13, sm(L, L + .3, t)), (.6, .44, -.13, sm(R_, R_ + .3, t))))  # moi tay nam mot coc bien
    a = key(t, [(0, 0.), (L - .1, 0.), (L + .25, 1., 'qua')]); b = key(t, [(0, 0.), (R_ - .1, 0.), (R_ + .25, 1., 'qua')])
    board(F, M(T(-.45, 1.86, -.15), Ry(.16), Rz(spring(t - L, 2, 4) * .1 + .03), Sc(max(.0001, a))), 'giu', ['GIỮ', 'TRONG BAO'], .74, .47, bg='#f6ecd2', fg='#5a2a10', weights=[.6, .4])
    board(F, M(T(.45, 1.86, -.15), Ry(-.16), Rz(spring(t - R_, 2, 4) * -.1 - .03), Sc(max(.0001, b))), 'gieo', ['ĐEM', 'ĐI GIEO?'], .74, .47, bg='#2f6b32', fg='#fff3cf', weights=[.6, .4])
    for sx, sc in ((-.6, a), (.6, b)): F.add(FLAGPOLE, 'bamboo', align_y((sx, 0, -.19), (sx, 1.72, -.19), 1.8 if sc > .5 else 0))
    F.add(CHUM, 'glaze', M(T(-1.05, 0, -.55), Sc(.52))); F.add(LID, 'wood', M(T(-1.05, .63, -.55), Sc(.52)))
    F.add(TRAY, 'wooddark', T(.72, 0, .42)); F.add(rbox(.74, .04, .44, .01), 'mud', T(.72, .09, .42)); F.add(rbox(.73, .012, .43, .002), 'splashring', T(.72, .115, .42), cast=False)
    r = rng(121)
    for i in range(22):
        F.add(TUFT[i % 3], 'leafyoung', M(T(.42 + (i % 6) * .12 + r.normal(0, .015), .11, .27 + (i // 6) * .1), Ry(i), Sc(.55 + .2 * r.random()), Rz(math.sin(t * 2 + i) * .05)), two=True, seed=r.random())
    can(F, -.74, 0, .45, 1., seed=5); can(F, -.54, 0, .66, 1., seed=6)
    walker(F, t, lambda u: (-.58 + .07 * min(u, 3.4), 1.02), s=.8, speed=5)
    cam_move(F, t, [(0, (.0, 1.5, 3.7)), (L, (-.12, 1.5, 4.6), 'ra'), (R_ + .2, (.1, 1.5, 4.6)), (3.82, (0, 1.45, 4.3))], [(0, (0, .85, 0)), (L, (0, 1.0, 0), 'ra')], fov=40, ap=.005, focus=(0, .9, .4))
    F.shadow = (0, .7, -.2, 3.0)

def bia(t, g, F):
    """Anh bia (chay.py DU_AN bia): khung dung rieng, khong phu de. Mot bien chu lon va hai vat doi chieu"""
    kit(F, 0, cal=None, clean=True)
    SACK.draw(F, x=-.05, z=-.35, f=.72, yaw=-.12, arms=pose(1, [(0, 'panic')]), sq=.03)
    F.add(FLAGPOLE, 'bamboo', M(T(0, 0, -.80), Sc(1.6, 2.1, 1.6)))
    board(F, M(T(0, 2.02, -.75), Rz(-.03)), 'bia', ['100 TRIỆU', 'CÒN 72?'], 1.75, .78, weights=[.5, .5])
    for i, (x, z, hx) in enumerate(((-.62, .62, .6), (.60, .70, -.7), (.02, 1.0, .2))): weevil_at(F, x, z, hx, .6, walk=i * .7, s=1.55, carry=i != 1)
    cam_move(F, 0, [(0, (.12, 1.35, 4.9))], [(0, (0, 1.05, -.1))], fov=41, ap=.006, focus=(0, .8, 0))
    F.shadow = (0, .9, -.1, 2.8)
