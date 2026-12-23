#!/usr/bin/env python3
"""Nhac nen va tieng dong tong hop bang code (khong dung mau am thanh ngoai), tron voi loi doc.

Dung:  python3 am_thanh.py DU_AN     doc nhip.json (moc tieng, nhac, dai) va voiceover.wav, ghi build/am.wav
Tieng: vut, bop, cop, buc, giot, nuoc, xeng, rac, vong, dang, rit, ding (chuong hai not kieu thang may), tich (lat so, tich tac). Moi muc [kieu, "cum tu trong loi", lech_giay, to, dai?].
Nhac: {"bpm":92,"tone":57,"to":0.5,"kieu":"tuoi|cang","cat":[["cum tu", lech, dai], ...]}; "cat" la khoang tat nhac truoc cu lat.
"""
import json, sys
from pathlib import Path
import numpy as np, scipy.io.wavfile as W, scipy.signal as S
SR = 48000
def bp(x, a, b): return S.sosfilt(S.butter(2, [a, b], "band", fs=SR, output="sos"), x)
def tt(d): return np.arange(int(d * SR)) / SR
def tieng(k, R, d=None):
    n = lambda t: R.standard_normal(len(t))
    if k == "vut": t = tt(d or .38); e = np.sin(np.pi * t / t[-1]) ** 2; x = n(t); return (bp(x, 300, 1400) * (1 - t / t[-1]) + bp(x, 1200, 5000) * t / t[-1]) * e * 1.1
    if k == "bop": t = tt(.42); f = 46 + 95 * np.exp(-t * 26); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * .95 + bp(n(t), 200, 2200) * np.exp(-t * 45) * .7
    if k == "cop": t = tt(.16); return (np.sin(2 * np.pi * 720 * t) * np.exp(-t * 55) + .6 * np.sin(2 * np.pi * 1130 * t) * np.exp(-t * 75)) * .7 + bp(n(t), 800, 4000) * np.exp(-t * 160) * .5
    if k == "buc": t = tt(.14); f = 300 + 900 * np.minimum(t / .05, 1); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 34) * .9 + bp(n(t), 1000, 5000) * np.exp(-t * 120) * .5
    if k == "giot": t = tt(.2); f = 620 + 1500 * (t / .2) ** 1.6; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24) * .7
    if k == "nuoc":
        d = d or 1.5; t = tt(d); m = np.interp(t, np.arange(0, d + .05, .04), .55 + .45 * R.random(len(np.arange(0, d + .05, .04)))); x = (bp(n(t), 500, 2400) + .4 * bp(n(t), 2500, 7000)) * m * .55
        for _ in range(int(d * 16)): p = int(R.random() * (len(t) - 5000)) if len(t) > 5200 else 0; g = tieng("giot", R)[:4000] * .22 * R.random(); x[p:p + len(g)] += g[:len(x) - p]
        return x * np.minimum(1, np.minimum(t / .08, (d - t) / .25 + .001))
    if k == "xeng": t = tt(.5); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * q) for f, a, q in ((2637, .4, 9), (3951, .35, 11), (5274, .2, 14), (7040, .1, 20)))
    if k == "rac": t = tt(.25); x = n(t) * np.exp(-t * 14) * (R.random(len(t)) > .985) * 5; return bp(x, 700, 6000) * 1.6 + bp(n(t), 900, 3500) * np.exp(-t * 60) * .5
    if k == "vong": t = tt(1.6); return (np.sin(2 * np.pi * 52 * t) + .5 * np.sin(2 * np.pi * 78.5 * t)) * np.exp(-t * 2.6) * .8 + bp(n(t), 60, 400) * np.exp(-t * 6) * .8
    if k == "dang": t = tt(d or .9); return bp(n(t), 400, 3500) * (t / t[-1]) ** 2.5 * .7
    if k == "rit": t = tt(.5); f = 340 + 160 * np.sin(t * 9); return S.sawtooth(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / .5) * .12
    if k == "ding":
        def chuong(f, d): t = tt(d); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * q) for r, a, q in ((1, .6, 3.2), (2.76, .18, 7), (5.4, .07, 12))) * np.minimum(1, t * 400)
        x = np.zeros(int(1.9 * SR)); a = chuong(1318.5, 1.4); b = chuong(1046.5, 1.6); x[:len(a)] += a; p = int(.32 * SR); x[p:p + len(b)] += b[:len(x) - p]; return x * .8
    if k == "tich": t = tt(.09); return (bp(n(t), 1800, 6500) * np.exp(-t * 90) + np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 120) * .5) * .8
    raise SystemExit(f"[LOI] khong co tieng '{k}'")
def gay(f, d, R, sang=.5):
    N = int(SR / f); x = R.uniform(-1, 1, N); x = S.lfilter([1 - sang * .5, sang * .5], 1, x); y = np.zeros(int(d * SR)); y[:N] = x
    return S.lfilter([1], np.r_[1, np.zeros(N - 1), -.498, -.498], y) * np.exp(-tt(d) * 1.6)
def nhac(o, dai, R):
    x = np.zeros((int((dai + 1.5) * SR), 2)); b = 60 / o.get("bpm", 92); g0 = o.get("tone", 57); cang = o.get("kieu") == "cang"
    thang = [0, 3, 5, 7, 10, 12, 15, 17] if cang else [0, 2, 4, 7, 9, 12, 14, 16]; bac = [0, -4, 3, -2] if cang else [0, -3, 5, -5]; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def dat(s, t, g, pan=0): p = int(t * SR); s = s[:max(0, len(x) - p)]; x[p:p + len(s), 0] += s * g * (1 - pan * .5); x[p:p + len(s), 1] += s * g * (1 + pan * .5)
    i = 0; cu = 3
    while i * b / 2 < dai:
        t = i * b / 2; o_ = i // 16; goc = g0 + bac[o_ % 4]; k = i % 8
        if k == 0: tt_ = tt(b * 3.2); dat(np.sin(2 * np.pi * hz(goc - 24) * tt_) * np.exp(-tt_ * 1.5) * np.minimum(1, tt_ * 80), t, .5)
        if k == 5 and i % 16 > 8: tt_ = tt(b); dat(np.sin(2 * np.pi * hz(goc - 17) * tt_) * np.exp(-tt_ * 3) * np.minimum(1, tt_ * 80), t, .35)
        if k in (0, 3, 6) or R.random() < .34: cu = int(np.clip(cu + R.integers(-2, 3), 0, 7)); dat(gay(hz(g0 + thang[cu] + 12), 1.4, R), t + R.random() * .008, .33 if k else .42, R.uniform(-.7, .7))
        if k in (2, 6): q = tt(.07); dat(bp(R.standard_normal(len(q)), 5000, 11000) * np.exp(-q * 60), t, .12, .4)
        if k == 4: dat(tieng("cop", R), t, .1, -.4)
        i += 1
    d = int(.031 * SR); v = x.copy(); v[d:] += x[:-d, ::-1] * .22; v[3 * d:] += x[:-3 * d] * .12; return v / np.abs(v).max()
def main():
    P = Path(sys.argv[1]); N = json.loads((P / "nhip.json").read_text(encoding="utf-8")); sr, g = W.read(P / "voiceover.wav"); g = g.astype(np.float32) / (32768 if g.dtype == np.int16 else 1); g = g if g.ndim == 1 else g.mean(1)
    if sr != SR: g = S.resample_poly(g, SR, sr)
    n = int(N["dai"] * SR); g = np.pad(g, (0, max(0, n - len(g))))[:n]; g *= .22 / (np.sqrt(np.mean(g[np.abs(g) > .02] ** 2)) + 1e-9); R = np.random.default_rng(N.get("seed", 8)); o = N.get("nhac") or {}
    m = nhac(o, N["dai"], R)[:n] * o.get("to", .5) * .55; e = np.sqrt(S.sosfiltfilt(S.butter(1, 4, fs=SR, output="sos"), g ** 2).clip(0)); m *= (1 - .55 * np.clip(e / .12, 0, 1))[:, None]; mo = np.ones(n)
    for a, b in N.get("cat", []): i, j = max(0, int(a * SR)), min(n, int(b * SR)); r = int(.05 * SR); mo[i:j] = 0; mo[max(0, i - r):i] = np.linspace(1, 0, i - max(0, i - r)); k = min(n, j + r) - j; mo[j:j + k] = np.linspace(0, 1, r)[:k]
    m *= mo[:, None]; f = int(1.2 * SR); m[-f:] *= np.linspace(1, .0, f)[:, None]; fx = np.zeros((n, 2))
    for c in N.get("tieng", []): s = tieng(c["k"], R, c.get("d")); p = int(max(0, c["t"] - (len(s) / SR * .55 if c["k"] == "vut" else c.get("d") or .9 if c["k"] == "dang" else 0)) * SR); s = s[:max(0, n - p)]; q = c.get("pan", 0); fx[p:p + len(s), 0] += s * c["g"] * .4 * (1 - q * .4); fx[p:p + len(s), 1] += s * c["g"] * .4 * (1 + q * .4)
    y = g[:, None] + m + fx; y = np.tanh(y * 1.05) * .92; W.write(P / "build/am.wav", SR, (y * 32767).astype(np.int16)); print(f"[OK] am.wav {N['dai']:.1f} giay, {len(N.get('tieng', []))} tieng dong, {len(N.get('cat', []))} khoang tat nhac")
if __name__ == "__main__": main()
