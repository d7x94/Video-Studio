"""Video mau ngan cho thu vien caphe: trong dau co mot day ghe, moi ghe mot ngon den. Con met la cai goi, ca phe la
hat ngoi chiem ghe ma khong tat den, la gan quet don. Ket kieu khep vong hinh: khong dat cau hoi, khong chon phe.
Moi canh mot ham (t: giay trong canh, g: giay ca video, F: khung)."""
from kit import *
from do_dem import *
from den import alarm  # chi lay alarm: den.arm khac caphe.tay_dai
from caphe import *

TAG15 = ('t15', ['3 GIỜ', 'CHIỀU'], .235, .146)
MET = ('met', ['CƠN MỆT'], .25, .09, .06)


def hang(F, x, y, z, w):
    for sx in (-w, w):
        F.add(tube([(x + sx, y, z), (x + sx, 3.9, z)], .005, 6), 'cord', cast=False)


def seat_row(F, t, lamps=None, beans=None, pillows=None):
    """8 ghe va den. lamps: {i: do sang} (khong co thi 1); beans, pillows: {i: tham so them}"""
    for i, (x, z) in enumerate(SEATS):
        stool(F, x, z)
        lamp(F, x, z + .02, on=(lamps or {}).get(i, 1.), h=lamp_h(i), swing=math.sin(t * 1.3 + i * 1.9) * .012, s=.70)
    for ve, ds in ((bean, beans or {}), (pillow, pillows or {})):
        for i, kw in ds.items():
            x, z = SEATS[i]
            d = dict(y=SEAT_Y, pose='sit', t=t, seed=i * .137)
            d.update(kw)
            ve(F, x, z, **d)


def hero(F, t):
    """khung 0: hat ca phe ngoi duoi den sang, goi dung cho"""
    head(F, t)
    stool(F, -.17, .10, 1.02)
    lamp(F, -.17, .10, on=1., h=1.17, s=.84, cordtop=1.9, swing=math.sin(t * 1.2) * .018, power=1.1)
    bean(F, -.17, .10, y=SEAT_Y + .02, pose='sit', t=t, yaw=.24, tag=TAG15, hands=((-.25, .06, -.02), (.25, .06, -.02)), lean=-.06)
    pillow(F, .29, .28, t=t, s=.9, yaw=-.42, seed=.4, tag=MET, lean=.06, roll=-.05)
    board(F, T(.0, 1.53, .16), 'kl', ['23 GIỜ, LY 3 GIỜ CHIỀU', 'VẪN CHƯA VỀ'], .84, .32, bg='#f6ecd2',
          fg=['#2a1406', '#a3241a'], weights=[.42, .58], frame='wooddark')
    hang(F, 0, 1.69, .15, .34)


def quan(F, t, g, chu):
    cafe(F, t)
    phin_cup(F, T(-.10, .55, .02))
    F.add(SPOON, 'steel', M(T(.16, .556, .25), Ry(.5)))
    bang_led(F, T(.02, 1.36, -.55), 'clk', chu, .50, .20, mau='vang', sang=1.35)
    hang(F, .02, 1.46, -.56, .18)


@shot(0)
def s01(t, g, F):
    hero(F, t)
    zzz_ = [(0, (.34, 1.34, 3.95)), (.45, (.22, 1.30, 3.62), 'ra'), (3.6, (.02, 1.24, 3.25))]
    cam_move(F, t, zzz_, [(0, (.04, .78, .0))], fov=36, ap=.010, focus=(-.05, .7, .25))
    F.shadow = (0, .7, 0, 1.8)


@shot('Trong đầu')
def s02(t, g, F):
    head(F, t)
    seat_row(F, t)
    cam_move(F, t, [(0, (-.45, 2.05, 4.1)), (.6, (.0, 1.85, 4.7), 'ra'), (2.4, (.18, 1.80, 4.9))],
             [(0, (0, .92, -.2))], fov=36, ap=.008, focus=(0, .7, 0))
    F.shadow = (0, .7, -.2, 2.4)


@shot('Cà phê ngồi')
def s03(t, g, F):
    head(F, t)
    seat_row(F, t, beans={i: dict(yaw=.2 - .1 * i) for i in (4, 5, 6)}, pillows={0: dict(), 1: dict()})
    cam_move(F, t, [(0, (1.15, 2.55, 5.2)), (.5, (.55, 2.45, 5.0), 'ra'), (2.6, (-.25, 2.35, 4.75))],
             [(0, (0, .98, -.2))], fov=34, ap=.006, focus=(0, .7, 0))
    F.shadow = (0, .7, -.2, 2.4)


@shot('Lá gan')
def s04(t, g, F):
    head(F, t)
    seat_row(F, t, beans={i: dict() for i in range(8)})
    liver(F, -.15, .95, yaw=.35, s=.9, t=t, sweep=t * 5)
    cam_move(F, t, [(0, (.55, 1.25, 3.9)), (.45, (.35, 1.2, 3.6), 'ra'), (2.0, (.05, 1.18, 3.5))],
             [(0, (-.05, .55, .7))], fov=38, ap=.011, focus=(-.1, .55, .95))
    F.shadow = (0, .6, .3, 2.0)


@shot('Chừng năm')
def s05(t, g, F):
    nua = t > 1.3
    head(F, t)
    seat_row(F, t, beans={i: dict() for i in (range(4) if nua else range(8))})
    bang_led(F, M(T(0, 1.95, -.55)), 'n', '4' if nua else '8', .36, .24, mau='xanh', sang=1.35)
    hang(F, 0, 2.07, -.56, .12)
    cam_move(F, t, [(0, (.3, 2.35, 4.9)), (2.4, (-.1, 2.25, 4.6))], [(0, (0, .98, -.2))], fov=36, ap=.006, focus=(0, .7, 0))
    F.shadow = (0, .7, -.2, 2.4)


@shot('Bạn lên')
def s06(t, g, F):
    bedroom(F, t, lamp_on=0., turn=sm(.6, 1.4, t) * .8)
    alarm(F, M(T(.58, .83, -.72), Ry(-.28)), (23 * 60 - 600) % 720, 0., g)
    cam_move(F, t, [(0, (-.30, 2.25, 2.55)), (.5, (-.20, 2.05, 2.25), 'ra'), (2.6, (-.05, 1.8, 1.95))],
             [(0, (.1, .68, -.6))], fov=48, ap=.008, focus=(.3, .7, -.7))
    F.shadow = (0, .6, -.4, 2.0)


@shot('Còn cái ly')
def s07(t, g, F):
    """khep vong hinh: quay lai quan luc chieu toi, ly da nguoi, hat ca phe van dung canh do"""
    cafe(F, t, warm=.8)
    F.add(SPOON, 'steel', M(T(.16, .556, .25), Ry(.5)))
    phin_cup(F, T(-.16, .55, .0))
    bean(F, .17, .10, y=.55, t=t, s=.66, yaw=-.15, tag=TAG15)
    cam_move(F, t, [(0, (-.30, 1.28, 2.2)), (3.6, (.12, 1.16, 1.85))], [(0, (.02, .86, .0))], fov=38, ap=.012, focus=(.05, .75, .06))
    F.shadow = (0, .7, -.2, 1.8)


def bia(t, g, F):
    hero(F, t)
    cam_move(F, 0, [(0, (.12, 1.27, 3.48))], [(0, (.04, .85, .0))], fov=38, ap=.006, focus=(-.05, .7, .25))
    F.shadow = (0, .7, 0, 1.8)
