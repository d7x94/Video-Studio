#!/usr/bin/env python3
"""mix.py vN : giong + nhac nen + tieng nen + tieng dong -> vN/audio.wav, vN/nhac.json (ghi cong)
Nhac o MOT muc co dinh, thap hon giong 19 dB: khong giam theo loi doc, khong khoang nin (nguoi xem thay nhac
to nho theo giong rat kho chiu)."""
import json, os, sys, subprocess, hashlib
from pathlib import Path
import numpy as np
import soundfile as sf
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import nhac_nen as NN
sys.path.insert(0, str(Path(__file__).resolve().parent))
import nhac as NH
import nhac_ngoai as NG

SR = 48000
ROOT = Path.cwd()
LIB = Path(os.environ.get("HQ_TIENG_DONG") or "tieng-dong")  # thu vien .wav 48 kHz tuy chon
rng = np.random.default_rng(5)

def t_(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * g, len(x))
def fade(x, a=0.01, r=0.05):
    n = len(x); na = min(n, int(a * SR)); nr = min(n, int(r * SR))
    e = np.ones(n); e[:na] = np.linspace(0, 1, na); e[n - nr:] *= np.linspace(1, 0, nr)
    return x * e
def norm(x, peak=0.7): return x * peak / (np.abs(x).max() + 1e-9)
def noise(d): return rng.standard_normal(int(d * SR))

def horn(d=0.28):
    t = t_(d); s = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (415, 523)); return fade(norm(bp(s, 200, 3500), 0.6), 0.008, 0.03)
def beepbeep():
    return np.concatenate([horn(0.16), np.zeros(int(0.09 * SR)), horn(0.26)])
def rev(d=1.3):
    t = t_(d); f = 55 + 120 * np.sin(np.pi * np.clip(t / d, 0, 1) * 0.75); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sign(np.sin(ph)) * 0.5 + np.sin(2 * ph) * 0.3 + noise(d) * 0.18; return fade(norm(bp(s, 60, 1600), 0.6), 0.15, 0.4)
def engine(d):  # may xe nen
    t = t_(d); f = 68 + 4 * np.sin(2 * np.pi * 0.7 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sign(np.sin(3 * ph))) * (0.7 + 0.3 * np.sin(ph / 2)); return fade(norm(bp(s, 40, 700), 0.5), 0.4, 0.4)
def skid():
    d = 0.6; t = t_(d); f = 1500 - 500 * t / d; s = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + 0.6 * bp(noise(d), 20, 90) * 8); s = s + bp(noise(d), 1800, 6000) * 0.8; return fade(norm(s, 0.45), 0.01, 0.2)
def thud():
    d = 0.7; t = t_(d); s = np.sin(2 * np.pi * (80 - 40 * t) * t) * np.exp(-t * 7) + bp(noise(d), 80, 900) * np.exp(-t * 14) * 0.7; return norm(s, 0.9)
def splash():
    d = 0.5; t = t_(d); return fade(norm(bp(noise(d), 700, 7000) * np.exp(-t * 8), 0.5), 0.02, 0.1)
def thunder(d=2.6):
    t = t_(d); s = bp(noise(d), 25, 190) * (np.exp(-((t - 0.25) / 0.2) ** 2) + 0.7 * np.exp(-((t - 0.9) / 0.6) ** 2) + 0.25 * np.exp(-t)); return fade(norm(s, 0.8), 0.05, 0.5)
def rain_amb(d):
    a = bp(noise(d), 900, 7500) * 0.5 + bp(noise(d), 150, 700) * 0.35
    drops = np.zeros(int(d * SR))
    for _ in range(int(d * 40)):
        i = rng.integers(0, len(drops) - 600); f = rng.uniform(900, 3200); tt = t_(0.012); drops[i:i + len(tt)] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 400) * rng.uniform(0.2, 1)
    return fade(norm(a + drops * 0.9, 0.5), 0.8, 1.0)
def crickets(d):
    t = t_(d); s = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 31 * t) > 0.2) * (np.sin(2 * np.pi * 1.7 * t) > 0.1) * 0.6
    s += np.sin(2 * np.pi * 3700 * t + 1) * (np.sin(2 * np.pi * 26 * t) > 0.3) * (np.sin(2 * np.pi * 1.2 * t + 2) > 0.4) * 0.4
    return fade(norm(s + bp(noise(d), 100, 500) * 0.8, 0.3), 0.8, 1.0)
def chirp(k=0):
    out = np.zeros(int(0.5 * SR))
    for j in range(3 + k % 3):
        tt = t_(0.07); f = 2600 + 1400 * np.sin(np.pi * tt / 0.07) + rng.uniform(-300, 300); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.07) ** 2
        i = int((j * 0.095 + rng.uniform(0, 0.02)) * SR); out[i:i + len(tt)] += s[:len(out) - i]
    return norm(out, 0.4)
def birds_amb(d):
    out = bp(noise(d), 120, 900) * 0.04; t = 0.2
    while t < d - 0.6:
        c = chirp(int(rng.integers(0, 3))) * rng.uniform(0.25, 0.8); i = int(t * SR); out[i:i + len(c)] += c; t += rng.uniform(0.5, 1.9)
    return fade(norm(out, 0.4), 0.6, 1.0)
def wind_amb(d):
    t = t_(d); s = bp(noise(d), 120, 800) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.19 * t)); return fade(norm(s, 0.4), 1.0, 1.0)
def city_amb(d):
    t = t_(d); s = bp(noise(d), 60, 420) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t)); return fade(norm(s, 0.35), 1.0, 1.0)
def room_amb(d):
    return fade(norm(bp(noise(d), 100, 600), 0.18), 0.6, 0.8)
def kids_amb(d):  # xon xao
    out = np.zeros(int(d * SR))
    for _ in range(int(d * 9)):
        dur = rng.uniform(0.08, 0.22); tt = t_(dur); f0 = rng.uniform(260, 620); f = f0 * (1 + 0.15 * np.sin(np.pi * tt / dur)); ph = 2 * np.pi * np.cumsum(f) / SR
        s = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * np.sin(np.pi * tt / dur); i = rng.integers(0, len(out) - len(tt)); out[i:i + len(tt)] += s * rng.uniform(0.2, 1)
    return fade(norm(bp(out, 250, 2400), 0.35), 0.5, 0.8)
def drums(d):  # trong lan
    out = np.zeros(int(d * SR)); beat = 60 / 108; t = 0.0; k = 0
    pat = [1, 0, 1, 1, 1, 0, 1, 0]
    while t < d - 0.4:
        if pat[k % 8]:
            tt = t_(0.35); s = np.sin(2 * np.pi * (110 - 60 * tt) * tt) * np.exp(-tt * 13); i = int(t * SR); out[i:i + len(tt)] += s
        t += beat / 2; k += 1
    return fade(norm(out, 0.35), 0.8, 1.0)
def waves_amb(d):
    t = t_(d); base = bp(noise(d), 60, 900) * (0.35 + 0.65 * np.clip(np.sin(2 * np.pi * t / 4.3), 0, 1) ** 2)
    foam = bp(noise(d), 1200, 6000) * np.clip(np.sin(2 * np.pi * (t - 0.55) / 4.3), 0, 1) ** 4 * 0.55
    return fade(norm(base + foam, 0.45), 0.6, 1.0)
def engine_bus(d):
    t = t_(d); ph = 2 * np.pi * np.cumsum(46 + 3 * np.sin(2 * np.pi * 0.9 * t)) / SR
    return fade(norm(bp((np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.3 * np.sign(np.sin(ph))) * (0.75 + 0.25 * np.sin(ph / 2)) + noise(d) * 0.2, 30, 600), 0.5), 0.3, 0.6)
def click():
    d = 0.08; t = t_(d); return norm(bp(noise(d), 1500, 6000) * np.exp(-t * 90) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 80), 0.7)
def pop_():
    d = 0.14; t = t_(d); return norm(np.sin(2 * np.pi * np.cumsum(300 + 900 * t / d) / SR) * np.exp(-t * 28), 0.55)
def whoosh():
    d = 0.45; t = t_(d); return norm(bp(noise(d), 500, 3500) * np.sin(np.pi * t / d) ** 2, 0.45)
def sparkle_():
    out = np.zeros(int(0.9 * SR))
    for j, f in enumerate((1568, 2093, 2637, 3136, 3951)):
        tt = t_(0.45); i = int(j * 0.075 * SR); s = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9); out[i:i + len(tt)] += s[:len(out) - i]
    return norm(out, 0.4)
def meow(high=1.0):
    d = 0.55; t = t_(d); f = (480 + 330 * np.sin(np.pi * np.clip(t / d, 0, 1) ** 0.7)) * high; ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(ph * k) / k ** 1.3 for k in range(1, 6)); return fade(norm(bp(s, 350, 3200) * np.sin(np.pi * t / d) ** 0.7, 0.45), 0.03, 0.1)
def kitten():
    return np.concatenate([meow(1.7)[: int(0.3 * SR)], np.zeros(int(0.12 * SR)), meow(1.9)[: int(0.28 * SR)]])
def clink():
    out = np.zeros(int(0.9 * SR))
    for j in range(5):
        tt = t_(0.18); i = int((j * 0.12 + rng.uniform(0, 0.04)) * SR); f = rng.uniform(1900, 3100)
        s = (np.sin(2 * np.pi * f * tt) + 0.6 * np.sin(2 * np.pi * f * 2.31 * tt)) * np.exp(-tt * 28); out[i:i + len(tt)] += s[:len(out) - i]
    return norm(out, 0.55)
def snore():
    d = 1.1; t = t_(d); return fade(norm(bp(noise(d), 90, 700) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 28 * t))) * np.sin(np.pi * t / d) ** 1.5, 0.5), 0.05, 0.2)
def firework():
    d = 1.6; t = t_(d); s = bp(noise(d), 60, 500) * np.exp(-((t - 0.05) / 0.09) ** 2) * 2 + bp(noise(d), 2000, 8000) * np.clip(t - 0.15, 0, 1) * np.exp(-t * 2.6) * 1.6 * (rng.random(len(t)) > 0.6)
    return fade(norm(s, 0.6), 0.005, 0.3)
def moo():
    d = 1.3; t = t_(d); f = 108 - 18 * (t / d) + 3 * np.sin(2 * np.pi * 5 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(ph * k) / k ** 0.8 for k in range(1, 9)); s = bp(s, 120, 900) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6; return fade(norm(s, 0.7), 0.1, 0.3)
def snort():
    d = 0.45; t = t_(d); return fade(norm(bp(noise(d), 200, 1800) * np.abs(np.sin(2 * np.pi * 11 * t)) * np.exp(-t * 4), 0.6), 0.02, 0.1)
def quack():
    out = np.zeros(int(0.5 * SR))
    for j in range(2):
        tt = t_(0.16); f = 420 - 700 * tt; ph = 2 * np.pi * np.cumsum(f) / SR; s = np.sign(np.sin(ph)) * np.sin(np.pi * tt / 0.16) ** 0.5; i = int(j * 0.22 * SR); out[i:i + len(tt)] += s
    return norm(bp(out, 600, 2600), 0.55)
def bang():  # coc coc / ram
    d = 0.35; t = t_(d); s = np.sin(2 * np.pi * 95 * t) * np.exp(-t * 16) + bp(noise(d), 200, 2200) * np.exp(-t * 45) * 0.8; return norm(s, 0.85)
def knock():
    d = 0.16; t = t_(d); s = np.sin(2 * np.pi * 210 * t) * np.exp(-t * 35) + bp(noise(d), 500, 3000) * np.exp(-t * 90); return norm(s, 0.8)
def boing():
    d = 0.5; t = t_(d); f = 190 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4) + 150 * t; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4), 0.55), 0.005, 0.05)
def squeak():
    d = 0.35; t = t_(d); f = 900 + 500 * t / d + 60 * np.sin(2 * np.pi * 30 * t); return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR), 0.3), 0.02, 0.1)
def laugh_kids():
    out = np.zeros(int(1.4 * SR))
    for v in range(7):
        f0 = rng.uniform(330, 620); start = rng.uniform(0, 0.25)
        for j in range(int(rng.integers(3, 6))):
            tt = t_(0.11); ph = 2 * np.pi * np.cumsum(f0 * (1.12 - j * 0.04) * (1 - 0.6 * tt)) / SR; s = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * np.sin(np.pi * tt / 0.11)
            i = int((start + j * 0.17) * SR)
            if i + len(tt) < len(out): out[i:i + len(tt)] += s * rng.uniform(0.4, 1)
    return fade(norm(bp(out, 250, 2800), 0.55), 0.01, 0.3)
def heartbeat():
    out = np.zeros(int(1.0 * SR))
    for off, a in ((0, 1), (0.22, 0.7)):
        tt = t_(0.18); s = np.sin(2 * np.pi * 58 * tt) * np.exp(-tt * 22) * a; i = int(off * SR); out[i:i + len(tt)] += s
    return norm(out, 0.9)

def space_amb(d):
    t = t_(d); s = sum(np.sin(2 * np.pi * f * t + p) * (0.6 + 0.4 * np.sin(2 * np.pi * m * t + p)) for f, m, p in ((55, .05, 0), (82.5, .07, 1), (110.3, .04, 2), (165, .09, 3), (220.6, .06, 4))); return fade(norm(s + bp(noise(d), 80, 400) * 0.6, 0.3), 1.0, 1.0)
def rocket():
    d = 3.2; t = t_(d); return fade(norm(bp(noise(d), 30, 700) * np.clip(t / 0.5, 0, 1) * np.exp(-np.clip(t - 1.6, 0, 9) * 0.9) + bp(noise(d), 700, 3500) * 0.35 * np.clip(t / 0.4, 0, 1) * np.exp(-t * 0.8), 0.8), 0.2, 0.8)
def bip():
    out = np.zeros(int(0.42 * SR))
    for j, f in enumerate((1318, 1760)):
        tt = t_(0.16); i = int(j * 0.15 * SR); out[i:i + len(tt)] += np.sin(2 * np.pi * f * tt) * np.minimum(1, (0.16 - tt) * 20) * np.minimum(1, tt * 200)
    return norm(out, 0.5)
def gong():
    d = 2.4; t = t_(d); s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * a for f, k, a in ((98, 1.3, 1), (147, 1.8, .6), (211, 2.4, .5), (316, 3.4, .35), (452, 4.4, .2))); return fade(norm(s, 0.7), 0.004, 0.5)
def trong():
    d = 0.7; t = t_(d); s = np.sin(2 * np.pi * (88 - 30 * t) * t) * np.exp(-t * 7) + bp(noise(d), 150, 1200) * np.exp(-t * 40) * 0.6; return norm(s, 0.95)
def ket():
    d = 0.5; t = t_(d); f = 170 + 60 * np.sin(2 * np.pi * 3 * t); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(2 * np.pi * 34 * t) > 0); return fade(norm(bp(s, 300, 2600), 0.4), 0.02, 0.1)
def vu():
    d = 0.32; t = t_(d); return fade(norm(bp(noise(d), 180, 1400) * np.sin(np.pi * t / d) ** 2, 0.4), 0.02, 0.05)
def fanfare():
    out = np.zeros(int(1.6 * SR))
    for j, (f, st, dd) in enumerate(((392, 0, .2), (523, .2, .2), (659, .4, .2), (784, .6, .9))):
        tt = t_(dd); s = sum(np.sin(2 * np.pi * f * k * tt) / k for k in (1, 2, 3, 4)) * np.minimum(1, tt * 40) * np.exp(-tt * 1.6); i = int(st * SR); out[i:i + len(tt)] += s
    return norm(out, 0.4)
def snap():
    d = 0.2; t = t_(d); return norm(bp(noise(d), 900, 7000) * np.exp(-t * 60) + np.sin(2 * np.pi * 340 * t) * np.exp(-t * 40) * 0.6, 0.7)
def gram():
    d = 1.3; t = t_(d); f = 92 + 26 * np.sin(np.pi * t / d); ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(ph * k + 0.4 * np.sin(2 * np.pi * 27 * t)) / k ** 0.6 for k in range(1, 9)) * (0.65 + 0.35 * np.sin(2 * np.pi * 31 * t)) + noise(d) * 0.8; return fade(norm(bp(s, 80, 1500) * np.sin(np.pi * t / d) ** 0.6, 0.85), 0.05, 0.3)
# ---------- tran danh ----------
def _giong(f, d, rung):
    t = t_(d); ph = 2 * np.pi * np.cumsum(f * (1 + rung * np.sin(2 * np.pi * 5 * t + rng.uniform(0, 6)))) / SR
    return sum(np.sin(k * ph) / k ** .8 for k in range(1, 14))
def trong_tran():  # trong lon, mot tieng
    d = 1.1; t = t_(d); ph = 2 * np.pi * np.cumsum(68 * (1 + .7 * np.exp(-t * 30))) / SR
    return fade(norm((np.sin(ph) + .4 * np.sin(1.6 * ph)) * np.exp(-t * 6) + bp(noise(d), 60, 700) * np.exp(-t * 22) * .8 + bp(noise(d), 1500, 5000) * np.exp(-t * 90) * .4, .9), .002, .1)
def tu_va():
    d = 2.0; t = t_(d); f = 146 * (1 + .05 * np.clip(t / .4, 0, 1)); return fade(norm(bp(_giong(f, d, .006) + .6 * _giong(f * 1.5, d, .006), 120, 1500), .7), .25, .6)
def ho_reo():  # ca doan quan ho
    d = 2.4; out = np.zeros(int(d * SR))
    for _ in range(60):
        dd = rng.uniform(.5, d * .8); t = t_(dd); f = rng.uniform(130, 300) * (1 + .35 * np.sin(np.pi * np.clip(t / dd, 0, 1)))
        x = bp(_giong(f, dd, .03), rng.uniform(400, 700), rng.uniform(1100, 2400)) * np.sin(np.pi * t / dd) ** .6
        i = int(rng.uniform(0, d - dd) * SR); out[i:i + len(x)] += x[:len(out) - i] * rng.uniform(.3, 1)
    return fade(norm(out + bp(noise(d), 500, 2500) * np.sin(np.pi * t_(d) / d) * out.std() * .7, .8), .1, .4)
def guom():  # vu khi cham nhau
    t = t_(.9); return fade(norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * r) for f, r in ((2110, 7), (2955, 9), (4380, 12), (5620, 16))) + bp(noise(.9), 2000, 8000) * np.exp(-t * 45) * 2, .6), .001, .15)
def loat_ten():
    d = 1.6; out = np.zeros(int(d * SR))
    for _ in range(30):
        dd = rng.uniform(.18, .4); t = t_(dd); x = bp(noise(dd), rng.uniform(1500, 2500), rng.uniform(4000, 7000)) * np.sin(np.pi * t / dd) ** 3
        k = int(rng.uniform(0, d - dd) * SR); out[k:k + len(x)] += x * rng.uniform(.3, 1)
    return fade(norm(out, .55), .02, .2)
def go_gay():
    d = 1.0; out = bp(noise(d), 200, 4000) * np.exp(-t_(d) * 14)
    for _ in range(22):
        k = int(rng.uniform(0, .55) * SR); tt = t_(.04); x = bp(noise(.04), 600, 6000) * np.exp(-tt * 130) * rng.uniform(.3, 1.2); out[k:k + len(x)] += x
    return fade(norm(out, .9), .001, .2)
def va_manh():  # va cham nang: cong do, thuyen dam
    d = 1.6; t = t_(d); return fade(norm(np.sin(2 * np.pi * (55 - 18 * t) * t) * np.exp(-t * 3.2) * 1.3 + bp(noise(d), 40, 600) * np.exp(-t * 5) + bp(noise(d), 1200, 6000) * np.exp(-t * 24) * .5, .95), .002, .3)
def nuoc_lon():
    d = 1.8; t = t_(d); return fade(norm(bp(noise(d), 300, 7000) * (np.exp(-t * 3.5) + .4 * np.exp(-((t - .55) / .25) ** 2)) * np.clip(t / .02, 0, 1), .75), .01, .4)
def voi_rong():  # voi rong: ken dong khan, vut len roi rung
    d = 1.7; t = t_(d); f = 260 + 330 * np.clip(t / .35, 0, 1) - 120 * np.clip((t - 1.0) / .7, 0, 1)
    x = bp(_giong(f, d, .045) + .5 * _giong(f * 1.02, d, .06), 300, 3200) + bp(noise(d), 900, 3000) * .5
    return fade(norm(x * (1 + .3 * np.sin(2 * np.pi * 23 * t)), .8), .08, .5)
def ngua_hi():
    d = 1.3; t = t_(d); f = (900 - 420 * t) * (1 + .09 * np.sin(2 * np.pi * 11 * t))
    return fade(norm(bp(_giong(np.maximum(f, 250), d, .01), 500, 3800) * np.sin(np.pi * t / d) ** .5 + bp(noise(d), 1500, 5000) * .12, .6), .03, .25)
def vo_ngua_amb(d):  # nhieu ngua phi: cum ba tieng mong
    out = np.zeros(int(d * SR))
    for _ in range(int(d * 14)):
        k0 = rng.uniform(0, max(.01, d - .3)); a = rng.uniform(.4, 1)
        for lech in (0, .09, .17):
            k = int((k0 + lech) * SR); tt = t_(.07); x = bp(noise(.07), 90, 900) * np.exp(-tt * 70) * a + np.sin(2 * np.pi * rng.uniform(90, 160) * tt) * np.exp(-tt * 55) * a * .7
            x = x[:max(0, len(out) - k)]; out[k:k + len(x)] += x
    return fade(norm(out, .65), min(.4, d / 3), min(.8, d / 3))
def lua_amb(d):
    t = t_(d); out = bp(noise(d), 70, 900) * (1 + .35 * np.sin(2 * np.pi * 2.3 * t) + .25 * np.sin(2 * np.pi * 5.7 * t)) * .6
    for _ in range(int(d * 30)):
        k = int(rng.uniform(0, max(.01, d - .03)) * SR); tt = t_(.018); x = bp(noise(.018), 1200, 8000) * np.exp(-tt * 260) * rng.uniform(1, 4); out[k:k + len(x)] += x[:len(out) - k]
    return fade(norm(out, .6), min(.5, d / 3), min(.9, d / 3))

SYN = dict(voi_rong=voi_rong, ngua_hi=ngua_hi, trong_tran=trong_tran, tu_va=tu_va, ho_reo=ho_reo, guom=guom, loat_ten=loat_ten, go_gay=go_gay, va_manh=va_manh, nuoc_lon=nuoc_lon, snap=snap, gram=gram, rocket=rocket, bip=bip, gong=gong, trong=trong, ket=ket, vu=vu, fanfare=fanfare, click=click, pop=pop_, whoosh=whoosh, sparkle=sparkle_, meow=meow, kitten=kitten, clink=clink, snore=snore, firework=firework, horn=horn, beepbeep=beepbeep, rev=rev, skid=skid, thud=thud, splash=splash, thunder=thunder, moo=moo, snort=snort, quack=quack, bang=bang, knock=knock, boing=boing, squeak=squeak, laugh_kids=laugh_kids, heartbeat=heartbeat, chirp=chirp)
AMB = dict(vo_ngua=vo_ngua_amb, lua=lua_amb, space=space_amb, waves=waves_amb, bus=engine_bus, rain=rain_amb, engine=engine, crickets=crickets, birds=birds_amb, wind=wind_amb, city=city_amb, room=room_amb, kids=kids_amb, drums=drums)

def lib(name):
    x, sr = sf.read(LIB / f"{name}.wav", dtype="float32")
    if x.ndim > 1: x = x.mean(1)
    assert sr == SR
    return norm(x, 0.6)

def put(buf, x, at, gain):
    i = int(max(0, at) * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += x[:n] * gain

def nen_canh(ds, total, N):
    """cong cac tieng nen (audio() cua vN.js: amb); ten la thi canh bao roi bo qua nhu sfx"""
    fx = np.zeros(N)
    for t0, t1, name, gain in ds:
        if name not in AMB:
            print(f"[CANH BAO] khong co tieng nen '{name}' (ten co san: {', '.join(sorted(AMB))})"); continue
        t1 = min(t1, total)
        if t1 - t0 > 0.3: put(fx, AMB[name](t1 - t0), t0, gain)
    return fx

NHAC_DUOI_GIONG = 19  # dB
MUC_TIENG_DONG = 0.3  # co dinh, bang muc cu luc dang doc

def muc_nhac(mus, voice, noi, N):
    """cat/bu cho du N mau, bot 40% dai 300-3500 Hz cho giong ro, dat muc co dinh duoi giong"""
    mus = np.asarray(mus, dtype=np.float64)[:, :N]
    mus = np.pad(mus, ((0, 0), (0, N - mus.shape[1])))
    mus = mus - 0.4 * np.stack([bp(m, 300, 3500) for m in mus])
    rms = lambda x: np.sqrt(np.mean(x ** 2))
    if not noi.any(): noi = np.ones(N, bool)
    return mus * (rms(voice[noi]) * 10 ** (-NHAC_DUOI_GIONG / 20) / (rms(mus[:, noi]) + 1e-9))

def main(v):
    d = ROOT / v
    tl = json.loads((d / "timeline.json").read_text())
    ev = json.loads((d / "sfx.json").read_text())
    total = ev["total"]
    N = int(total * SR)
    voice = np.zeros(N)
    for s in tl["scenes"]:
        x, sr = sf.read(d / s["audio"], dtype="float64")
        if x.ndim > 1: x = x.mean(1)
        assert sr == SR
        put(voice, x, s["start"], 1.0)
    voice *= 10 ** (-17 / 20) / (np.sqrt(np.mean(voice[np.abs(voice) > 0.01] ** 2)) + 1e-9)
    # cho co loi doc: chi de DO muc nhac, khong dung de ha nhac
    hop = SR // 100
    noi = np.repeat([np.abs(voice[i:i + hop]).max() > 0.04 for i in range(0, N, hop)], hop)[:N]
    sc = json.loads((d / "scenes.json").read_text(encoding="utf-8"))
    nhac, ten = NG.chon(sc.get("nhac")), None
    that = NH.co_mau()
    if nhac == "khong":
        mus, info = np.zeros((2, N)), {"key": "khong nhac", "bpm": ""}
    elif nhac == "tu-tao":
        seed = int(hashlib.sha256((v + ev.get("music", "")).encode()).hexdigest()[:6], 16)
        if that:
            moc = ev.get("moc") or {}
            mus, info = NH.compose(ev["music"], total, moc.get("lat"), moc.get("dap"), seed)
        else:
            print("[CANH BAO] chua co mau nhac cu that (chay: python3 hq/nhac.py tai) -> dung nhac tong hop song sin")
            mus, info = NN.compose(ev["music"], total, seed)
        mus = muc_nhac(mus, voice, noi, N)
    else:
        ten, info = nhac, {"key": nhac, "bpm": "CC BY 4.0"}
        mus = muc_nhac(NG.doc(ten, total), voice, noi, N)
    (d / "nhac.json").write_text(json.dumps({"ten": ten, "ghi_cong": NG.ghi_cong(ten) if ten else None}, ensure_ascii=False), encoding="utf-8")
    if ev.get("silence"):
        print("[CANH BAO] bo qua 'silence': nhac giu mot muc, khong khoang nin")
    fx = nen_canh(ev.get("amb", []), total, N)
    cache = {}
    for t, name, gain in ev.get("sfx", []):
        if name in NH.SFX and that: x = NH.SFX[name]()
        elif name in SYN: x = SYN[name]()
        else:
            if not (LIB / f"{name}.wav").exists():
                print(f"[CANH BAO] khong co tieng dong '{name}' (ten co san: {', '.join(sorted(SYN))})"); continue
            x = cache.setdefault(name, lib(name))
        put(fx, x, t, gain)
    out = np.stack([voice + mus[0] + fx * MUC_TIENG_DONG, voice + mus[1] + fx * MUC_TIENG_DONG], axis=1)
    peak = np.abs(out).max()
    if not np.isfinite(peak) or peak < 1e-3: sys.exit(f"[LOI] {v}: am thanh hong (NaN, Inf) hoac cam, dinh {peak}")
    if peak > 0.97: out *= 0.97 / peak
    sf.write(d / "audio.wav", out.astype(np.float32), SR)
    print(v, "am thanh", round(total, 2), "s", info["key"], info["bpm"])

if __name__ == "__main__":
    for v in sys.argv[1:]: main(v)
