#!/usr/bin/env python3
"""tieng.py - tieng dong hai huoc va tieng nen, tong hop bang numpy (khong dung mau am thanh ngoai).
Dung:  python3 tieng.py                    # in ten cac tieng
       python3 tieng.py --nghe-thu OUT.wav # moi tieng mot lan, cach 0,6 giay
Mot so ham (thud, bang, boing, pop, whoosh, meow, gong, trong, ket, heartbeat, knock, clink) lay tu chibi25d/hq/mix.py cung repo."""
import sys

import numpy as np

SR = 48000
rng = np.random.default_rng(5)


def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def pha(f): return 2 * np.pi * np.cumsum(f) / SR
def norm(x, peak=0.7): return x * peak / (np.abs(x).max() + 1e-9)


def bp(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (lo / np.maximum(f, 1e-3)) ** 4) / (1 + (f / hi) ** 4), len(x))


def fade(x, a=0.01, r=0.05):
    n = len(x)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    e = np.ones(n)
    e[:na] = np.linspace(0, 1, na)
    e[n - nr:] *= np.linspace(1, 0, nr)
    return x * e


def xep(d, ds):  # ds: [(giay, song, he so)]
    out = np.zeros(int(d * SR))
    for a, x, k in ds:
        i = int(a * SR)
        m = min(len(x), len(out) - i)
        if m > 0:
            out[i:i + m] += x[:m] * k
    return out


def thud():
    t = t_(.7)
    return norm(np.sin(2 * np.pi * (80 - 40 * t) * t) * np.exp(-t * 7) + bp(noise(.7), 80, 900) * np.exp(-t * 14) * .7, .9)
def bang():
    t = t_(.4)
    return norm(np.sin(2 * np.pi * 95 * t) * np.exp(-t * 14) + bp(noise(.4), 200, 2600) * np.exp(-t * 40), .95)
def leng():  # vat kim loai nay tren ban
    return norm(xep(.9, [(a, norm(sum(np.sin(2 * np.pi * f * t_(.4)) * np.exp(-t_(.4) * 13) for f in (1850, 2790, 4120, 5230))), k) for a, k in ((0, 1), (.13, .6), (.22, .4), (.28, .25))]), .5)
def knock():
    t = t_(.16)
    return norm(np.sin(2 * np.pi * 210 * t) * np.exp(-t * 35) + bp(noise(.16), 500, 3000) * np.exp(-t * 90), .8)
def boing():
    t = t_(.5)
    return fade(norm(np.sin(pha(190 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4) + 150 * t)) * np.exp(-t * 4), .55), .003, .05)
def pop():
    t = t_(.14)
    return norm(np.sin(pha(300 + 900 * t / .14)) * np.exp(-t * 28), .6)
def poc():  # nut bat, vat bat khoi mieng
    t = t_(.2)
    return norm(np.sin(pha(260 + 1500 * np.clip(t / .05, 0, 1))) * np.exp(-t * 30) + bp(noise(.2), 900, 5000) * np.exp(-t * 90) * .7, .8)
def bep():  # vat mem rot xuong
    t = t_(.35)
    return norm(bp(noise(.35), 150, 1500) * np.exp(-t * 22) + np.sin(pha(170 - 200 * t)) * np.exp(-t * 18), .85)
def o_():  # o hoi
    t = t_(.62)
    p = pha(118 - 42 * t / .62 + 9 * np.sin(2 * np.pi * 23 * t))
    return fade(norm(bp(np.sign(np.sin(p)) * (.65 + .35 * np.sin(2 * np.pi * 31 * t)), 170, 950) * np.sin(np.pi * np.clip(t / .62, 0, 1)) ** .5, .8), .015, .12)
def whoosh():
    t = t_(.4)
    return norm(bp(noise(.4), 500, 3500) * np.sin(np.pi * t / .4) ** 2, .5)
def vu():
    t = t_(.24)
    return fade(norm(bp(noise(.24), 300, 2200) * np.sin(np.pi * t / .24) ** 2, .4), .01, .04)
def meow():
    t = t_(.55)
    p = pha(480 + 330 * np.sin(np.pi * np.clip(t / .55, 0, 1) ** .7))
    return fade(norm(bp(sum(np.sin(p * k) / k ** 1.3 for k in range(1, 6)), 350, 3200) * np.sin(np.pi * t / .55) ** .7, .5), .03, .1)
def ngao():  # meo giat minh, keu xeo
    t = t_(.5)
    p = pha(620 + 700 * np.exp(-t * 5) + 40 * np.sin(2 * np.pi * 34 * t))
    return fade(norm(bp(sum(np.sin(p * k) / k ** .9 for k in range(1, 7)) + noise(.5) * .5, 500, 5200) * np.exp(-t * 3), .6), .01, .15)
def gong():
    t = t_(2.2)
    return fade(norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * a for f, k, a in ((98, 1.3, 1), (147, 1.8, .6), (211, 2.4, .5), (316, 3.4, .35), (452, 4.4, .2))), .7), .003, .5)
def trong():
    t = t_(.7)
    return norm(np.sin(2 * np.pi * (88 - 30 * t) * t) * np.exp(-t * 7) + bp(noise(.7), 150, 1200) * np.exp(-t * 40) * .6, .95)
def mo():  # go mo mot tieng
    t = t_(.3)
    return norm((np.sin(2 * np.pi * 620 * t) + .5 * np.sin(2 * np.pi * 930 * t)) * np.exp(-t * 26), .7)
def ting():
    t = t_(1.0)
    return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * a for f, k, a in ((2093, 5, 1), (4190, 8, .4), (6280, 12, .2))), .5)
def ket():
    t = t_(.5)
    return fade(norm(bp(np.sign(np.sin(pha(170 + 60 * np.sin(2 * np.pi * 3 * t)))) * (np.sin(2 * np.pi * 34 * t) > 0), 300, 2600), .4), .02, .1)
def truot():  # coi truot xuong
    t = t_(.7)
    return fade(norm(np.sin(pha(1500 - 1150 * (t / .7) ** .8 + 18 * np.sin(2 * np.pi * 7 * t))), .35), .02, .08)
def tim():
    return norm(xep(.5, [(a, np.sin(2 * np.pi * 58 * t_(.18)) * np.exp(-t_(.18) * 22), k) for a, k in ((0, 1), (.2, .7))]), .9)
def clink():
    return norm(xep(.7, [(j * .11, (np.sin(2 * np.pi * f * t_(.18)) + .6 * np.sin(2 * np.pi * f * 2.31 * t_(.18))) * np.exp(-t_(.18) * 28), 1 - j * .2) for j, f in enumerate((2300, 2900, 2050, 3050))]), .5)
def lan():  # vat tron lan tren go
    t = t_(.9)
    return fade(norm(bp(noise(.9), 90, 520) * (.55 + .45 * np.sin(pha(13 - 7 * t / .9))) * np.exp(-t * 1.6), .6), .02, .2)
def chay():  # chan nho chay lach bach
    return norm(xep(.9, [(j * .062, bp(noise(.05), 300, 2600) * np.exp(-t_(.05) * 70), .6 + .4 * (j % 2)) for j in range(14)]), .6)
def giat():  # hop am giat minh
    t = t_(.9)
    return fade(norm(sum(np.sign(np.sin(2 * np.pi * f * t)) * .5 + np.sin(2 * np.pi * f * t) for f in (220, 311, 415, 622)) * np.exp(-t * 4.5), .5), .003, .2)
def cuoi():  # kem truot "wa wa"
    return norm(xep(1.6, [(j * .3, bp(np.sign(np.sin(pha(np.full(int(d * SR), f) * (1 + .012 * np.sin(2 * np.pi * 6 * t_(d)))))), 200, 1500) * np.sin(np.pi * t_(d) / d) ** .4, 1) for j, (f, d) in enumerate(((311, .26), (294, .26), (277, .26), (262, .7)))]), .45)


def room(d): return fade(norm(bp(noise(d), 100, 600), .1), .3, .4)
def chim(d):
    ds = []
    a = .3
    while a < d - .6:
        for j in range(int(rng.integers(2, 5))):
            u = t_(.07)
            ds.append((a + j * .09, np.sin(pha(2700 + 1300 * np.sin(np.pi * u / .07))) * np.sin(np.pi * u / .07) ** 2, rng.uniform(.2, .7)))
        a += rng.uniform(.8, 2.4)
    return fade(xep(d, ds) * .3 + norm(bp(noise(d), 120, 900), .05), .5, .6)
def de(d):
    t = t_(d)
    return fade(norm(np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 31 * t) > .2) * (np.sin(2 * np.pi * 1.7 * t) > .1), .16), .5, .6)
def pho(d): return fade(norm(bp(noise(d), 60, 420), .3), .5, .6)


TIENG = dict(thud=thud, bang=bang, leng=leng, knock=knock, boing=boing, pop=pop, poc=poc, bep=bep, o=o_, whoosh=whoosh, vu=vu, meow=meow, ngao=ngao, gong=gong,
             trong=trong, mo=mo, ting=ting, ket=ket, truot=truot, tim=tim, clink=clink, lan=lan, chay=chay, giat=giat, cuoi=cuoi)
NEN = dict(room=room, chim=chim, de=de, pho=pho)

if __name__ == "__main__":
    if sys.argv[1:2] == ["--nghe-thu"]:
        import soundfile as sf
        sf.write(sys.argv[2], np.concatenate([np.concatenate([f(), np.zeros(int(.6 * SR))]) for f in TIENG.values()]).astype(np.float32), SR)
    print("tieng:", ", ".join(TIENG), "\nnen:", ", ".join(NEN))
