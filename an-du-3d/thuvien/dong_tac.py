"""Chuyen dong dung chung cho moi nhan vat: chan bam dat (di, chan), lay da va nhun (nhay, dich), quan tinh (theo).
Moi ham chi phu thuoc giay t (khong nho trang thai), nen dung khung nao truoc cung ra mot ket qua.
Dung: from dong_tac import * sau from kit import *. Vi du trong references/ngu-phap-hinh.md, muc "Chuyen dong nhan vat"."""
import math
import numpy as np
from lib import clip

PI = math.pi
# quang duong (truoc khi nhan ty le s) ma than di duoc trong mot buoc de chan tru dung yen tren dat, theo bien do chan cua tung nhan vat
SAI = dict(bao=.40, hat=.26, goi=.28, gan=.26, den=.32, mu=.28)

class Buoc(float):
    """pha buoc (tang 1 moi buoc) kem k: do manh 0..1 (0 la dung han, hai chan chum lai tren dat)"""
    k = 1.
    def __new__(c, w, k=1.): x = super().__new__(c, w); x.k = float(k); return x
def chan(a, k=1.):
    """a: goc pha cua mot chan. Tra (truoc sau -1..1, nhac 0..1). Nua vong tru: lui deu, dung bang than tien nen chan khong truot; nua vong kia nhac len dua ra truoc"""
    u = ((a + PI / 2) / PI) % 2.
    if u >= 1: return (3. - 2 * u) * k, 0.
    return (-1 + 2 * u * u * (3 - 2 * u)) * k, math.sin(PI * u) * k
def manh(walk): return getattr(walk, 'k', 1.)

class Di:
    """x, z, yaw, walk (Buoc), v (toc do), nga (nghieng than ve truoc: tre luc bat dau, chui luc dung), quang (da di bao xa)"""
def di(t, duong, sai, s=1., nhip=3.2, yaw=None, quanh=.12):
    """Di theo duong(t) -> (x, z). sai: SAI['bao'], ... ; s: ty le nhan vat; nhip: buoc/giay khi di cham, nhanh hon thi tu tang nhip.
    yaw: None = mat theo huong di. Bat dau va dung lai em neu duong() em (key voi 'em')."""
    B = 1 / 120; n = max(1, int(math.ceil(max(t, 0) / B))); T = np.linspace(0, max(t, 0), n + 1); P = np.array([duong(float(x)) for x in T], float)
    d = np.hypot(*np.diff(P, axis=0).T); h = max(t, 1e-6) / n; L = sai * s; v = d / h; k = np.clip(v / (nhip * L), 0, 1); w = float(np.sum(np.where(v > 1e-3, d / (L * np.maximum(k, 1e-6)), 0)))
    r = Di(); r.x, r.z = P[-1]; r.quang = float(d.sum()); e = 1e-3
    a, b = np.array(duong(t - e), float), np.array(duong(t + e), float)  # toc do ngay luc t: khong lech khi t = 0
    r.v = float(np.hypot(*(b - a)) / (2 * e)); r.walk = Buoc(w, clip(r.v / (nhip * L)))
    if yaw is None:  # huong di, lam em trong `quanh` giay; dung yen thi giu huong cuoi, chua di thi lay huong sap di
        q = np.array(duong(t + quanh), float) - np.array(duong(max(t - quanh, 0)), float)
        if np.hypot(*q) < 1e-4:
            i = np.nonzero(v > 1e-3)[0]
            if len(i): q = P[i[-1] + 1] - P[max(i[-1] - int(quanh / h), 0)]
            else: q = next((x for x in (np.array(duong(t + j * .1), float) - P[-1] for j in range(1, 40)) if np.hypot(*x) > 1e-3), np.array([0, 1.]))
        yaw = math.atan2(q[0], q[1])
    r.yaw = yaw; f = np.array([math.sin(yaw), math.cos(yaw)]); r.nga = float(np.clip((theo(t, duong, 3.2, .42) - P[-1]) @ f / s * 1.6, -.22, .22)); r.nga += .05 * r.walk.k
    return r

def theo(t, f, hz=3., tat=.35, tre=0.):
    """Quan tinh: vat noi bang lo xo vao f(t) (so hoac vector), bat dau dung yen tai f(0). hz: nhip lac, tat: 1 la het lac. Dung cho day, tua, dau, vat cam tay.
    Vi du do lac: theo(t, f) - f(t)"""
    y = np.array(f(0.), float); v = np.zeros_like(y); n = max(1, int(math.ceil(max(t - tre, 0) * 240))); h = max(t - tre, 0) / n; w = 2 * PI * hz
    for i in range(n):
        v = v + (w * w * (np.array(f((i + 1) * h), float) - y) - 2 * tat * w * v) * h; y = y + v * h
    return y if y.ndim else float(y)

def nhay(t, t0, cao=.5, bay=.45, da=.22, nen=.22):
    """Nhay len tai t0 roi cham dat o t0 + bay. Tra (y, sq): nen xuong lay da `da` giay truoc do, vuon dai khi bay, bep khi cham roi nay tat dan.
    Dua thang vao y va sq cua nhan vat (Sack.draw, bean, pillow, liver, lantern)"""
    u = t - t0
    if u < -da: return 0., 0.
    if u < 0: x = 1 + u / da; return 0., nen * x * x * (3 - 2 * x)
    if u < bay:
        q = u / bay; bung = nen * max(0, 1 - u / .06)  # nha lo xo trong 0,06 giay
        return 4 * cao * q * (1 - q), bung - .16 * abs(1 - 2 * q) * clip(u / .06) * clip((bay - u) / .04)
    w = u - bay; return 0., nen * 1.1 * math.exp(-7 * w) * math.cos(2 * PI * 2.6 * w) * clip(w / .03)

def dich(t, t0, t1, a, b, lui=.10, qua=.08):
    """Dua mot gia tri tu a sang b: lui lai lay da truoc, vuot qua dich mot chut roi ve. lui, qua: phan cua quang duong. Het t1 thi con rung nhe khoang 0,4 giay"""
    a, b = np.asarray(a, float), np.asarray(b, float); D = t1 - t0; x = (t - t0) / D
    if x <= 0: k = 0.
    elif x < .28: k = -lui * math.sin(PI / 2 * x / .28) ** 2
    elif x < 1: y = (x - .28) / .72; k = -lui + (1 + lui) * y * y * (3 - 2 * y)
    else: k = 1.
    if x > .8: w = (x - .8) * D; k += qua * math.exp(-6 * w) * math.sin(2 * PI * 2.4 * w)
    y = a + (b - a) * k; return y if y.ndim else float(y)
