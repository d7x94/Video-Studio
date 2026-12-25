"""Dao cu phu cua thu vien caphe: chu Z bay, dau hoi, giuong ti hon, cot gio ngu, vach thoi gian, mat ban."""
import math
import numpy as np
from lib import *
from assets import card
from caphe import _floor_quad, _dyn  # dung sau caphe

PI = math.pi
mat('zed', 12, '#bcd4ff', emis=1.1)
mat('qmark', 12, '#ffd23d', emis=.75)
mat('seg', 4, '#8fb4f0', '#5e82c8', rough=.3, spec=.45, scale=3, bump=.03)
mat('segdeep', 4, '#3c4fa8', '#27306e', rough=.3, spec=.45, scale=3, bump=.03)
mat('segline', 4, '#f4f1ea', '#d8d3c8', rough=.4, spec=.3, bump=0)
mat('desk', 1, '#8a5a34', '#4a2a12', rough=.35, spec=.45, scale=3.2, bump=.2)
mat('deskwall', 3, '#3e5a57', '#2a413f', rough=.9, spec=.0, scale=1.6, bump=.35)
mat('tickm', 4, '#f4f1ea', '#d8d3c8', rough=.4, spec=.3, bump=0)
mat('mini', 0, '#a5673a', '#6b3d1e', rough=.45, spec=.35, scale=5, bump=.15)

ZED = tube([(-.5, .5, 0), (.5, .5, 0), (-.5, -.5, 0), (.5, -.5, 0)], .12, 8, caps=True)


def zzz(F, t, pos, n=3, s=.07, seed=0):
    for i in range(n):
        u = (t * .55 + i / n + seed * .37) % 1
        p = (pos[0] + .10 * u + .035 * math.sin(u * 7 + i), pos[1] + .34 * u, pos[2])
        k = s * (.5 + .8 * u) * min(1, u * 6) * (1 - u ** 4)
        F.add(ZED, 'zed', M(T(p), Rz(-.2), Sc(max(k, 1e-5))), cast=False, noshadow=True)


QM = merge([tube([(-.20, .28, 0), (-.17, .41, 0), (0, .48, 0), (.18, .41, 0), (.20, .27, 0), (.10, .16, 0), (.01, .08, 0), (0, -.06, 0)], .055, 16, n=44),
            ellipsoid(.068, .068, .06, 24, 16).xf(T(0, -.23, 0))])


def qmark(F, m):
    F.add(QM, 'qmark', m)


# ---- ban ----
TOP = _floor_quad(4.0, 3.4, 8)
WALLD = quad(6.0, 4.4, 14)


def desk(F, t, key_tint=None):
    F.env = dict(sun=(-.55, .70, .45), sunc=(2.5, 2.0, 1.45), sky=(.24, .28, .46), gnd=(.16, .10, .08), filld=(.7, .3, -.5),
                 fillc=(.30, .36, .66), exposure=.90, sat=1.04, vig=.52, bloom=.24, warm=.01, soft=.11, contrast=.15, lift=.012,
                 skyt=(.02, .03, .07), skyh=(.07, .08, .13), clouds=0., fog=0., refl=0, ngoai=0)
    F.add(TOP, 'desk', static=True, cast=False)
    F.add(WALLD, 'deskwall', T(0, 2.2, -1.45), static=True, cast=False)
    F.add(rbox(4.0, .07, .10, .02), 'wooddark', T(0, .035, -1.42), static=True, cast=False)
    r = rng(17).random((26, 4))
    for i in range(26):
        p = ((r[i, 0] - .5) * 2.4 + math.sin(t * .4 + i) * .05, .15 + r[i, 1] * 1.7 + math.sin(t * .33 + i * 2) * .04, -.6 + r[i, 2])
        F.soft(p, .005 + .006 * r[i, 3], '#ffe2a8', .30, add=True, noise=0)


# ---- giuong ti hon ----
def minibed(F, x, z, i, pop=1.):
    if pop <= .001:
        pop = 1e-4
    m = M(T(x, 0, z), Sc(pop))
    F.add(rbox(.24, .07, .36, .02), 'mini', M(m, T(0, .075, 0)))
    F.add(rbox(.26, .16, .035, .012), 'mini', M(m, T(0, .10, -.19)))
    for sx in (-1, 1):
        for sz in (-1, 1):
            F.add(rbox(.03, .06, .03, .008), 'mini', M(m, T(sx * .10, .03, sz * .15)))
    F.add(rbox(.215, .045, .33, .02), 'blanket2', M(m, T(0, .12, 0)))
    F.add(rbox(.15, .045, .08, .022), 'porcelain', M(m, T(0, .155, -.11)))
    F.add(ellipsoid(.045, .040, .042, 20, 14), 'skin', M(m, T(0, .20, -.11)))
    F.add(ellipsoid(.049, .030, .045, 20, 14), 'hair', M(m, T(0, .222, -.118)))
    F.add(rbox(.228, .05, .20, .022), ('blanket', 'cov_a', 'cov_b', 'cov_d')[i % 4], M(m, T(0, .148, .068)))


# ---- cot gio ngu ----
def segment(F, m, h, deep=False, w=.46, d=.30, label=None):
    F.add(rbox(w, max(.008, h - .014), d, .028), 'segdeep' if deep else 'seg', M(m, T(0, h / 2, 0)))


def vline(F, a, b, mt='tickm', r=.008):
    F.add(_dyn(tube([a, ((np.asarray(a) + np.asarray(b)) / 2).tolist(), b], r, 8, n=4)), mt)
