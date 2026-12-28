"""Dao cu vao dung tieng khoa. Moi ham tra ma tran nhan vao sau vi tri dat vat: F.add(vat, 'go', M(T(cho dat), roi(g, t0))).
t0 LA LUC CHAM (hoac luc hien du co), khong phai luc bat dau. Lay t0 = kien('cum tu', 'mo ta'): vua tra giay vua ghi so de lenh cham doi chieu voi tieng dong."""
import math
import numpy as np
from kit import moc
from lib import I, M, Rx, Ry, Rz, Sc, T, sm

SU_KIEN = []   # {'cum', 'giay', 'moc', 'mota'}
def kien(cum, mota, lech=0., lan=1):
    """giay cua tieng khoa + lech; ghi vao so su kien (cham: lech toi da 0,1 giay)"""
    a = moc(cum, lan); SU_KIEN.append(dict(cum=cum, moc=a, giay=a + lech, mota=mota)); return a + lech
PI = math.pi
AN = Sc(0.)
def moc_len(g, t0, d=.22):
    """moc len tu mat dat: cao vot qua co that roi rung ve"""
    u = g - (t0 - d)
    if u <= 0: return AN
    k = u / d; y = sm(0, 1, k) * 1.12 if k < 1 else 1 + .12 * math.exp(-7 * (u - d)) * math.cos((u - d) * 24); return Sc(1 / math.sqrt(max(y, .2)) if y > .2 else y * 2.236, y, 1 / math.sqrt(max(y, .2)) if y > .2 else y * 2.236)
def roi(g, t0, cao=2.5, bep=.22):
    """roi tu tren, cham dat luc t0, bep roi nay"""
    d = math.sqrt(2 * cao / 14.); u = g - t0
    if u < -d: return AN
    if u < 0: return M(T(0, cao - 7. * (u + d) ** 2, 0), Sc(.95, 1.08, .95))
    q = bep * math.exp(-8 * u) * math.cos(u * 26); return Sc(1 + q * .5, 1 - q, 1 + q * .5)
def bay_vao(g, t0, tu=(2, 1, 0), d=.30, xoay=1.):
    """bay vong tu `tu` (lech so voi cho dat) vao cho luc t0"""
    u = (g - t0 + d) / d
    if u <= 0: return AN
    if u >= 1: w = g - t0; return Rz(.22 * math.exp(-6 * w) * math.sin(w * 22))
    k = 1 - (1 - u) ** 2; p = np.array(tu, float) * (1 - k); p[1] += math.sin(PI * u) * .35; return M(T(p), Ry(xoay * 6.28 * (1 - k)), Sc(min(1, u * 4)))
def sup(g, t0, i=0, n=1, trai=.8):
    """vat thu i trong n vat nga, chim lan luot tu t0"""
    u = g - t0 - trai * i / max(n, 1)
    return I() if u <= 0 else M(T(0, -.9 * u * u * 1.6, 0), Rx(min(.9, u * u * 2.)), Rz((i % 3 - 1) * min(.5, u)))
def dung_dua(g, t0=0., bien=.12, hz=.55, pha=0., giat=.5):
    """vat treo day: lac nhe theo gio, them cu giat luc t0 (radian)"""
    u = g - t0; return bien * .35 * math.sin(g * 2 * PI * hz + pha) + (giat * math.exp(-2.2 * u) * math.sin(u * 9.) if u > 0 else 0.)
def so_nhay(g, t0, t1, a, b, buoc=1):
    """so chay tu a toi b, dung han luc t1, cham dan ve cuoi; lam tron theo buoc"""
    if g >= t1: return b
    k = max(0., (g - t0) / (t1 - t0)); k = 1 - (1 - k) ** 2.4; return int(round((a + (b - a) * k) / buoc) * buoc)

