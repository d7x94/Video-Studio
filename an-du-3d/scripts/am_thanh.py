#!/usr/bin/env python3
"""Nhac nen va tieng dong tong hop bang code (khong dung mau am thanh ngoai), tron voi loi doc.

Dung:  python3 am_thanh.py DU_AN     doc nhip.json (moc tieng, nhac, dai) va voiceover.wav, ghi build/am.wav
Tieng: vut, bop, cop, buc, giot, nuoc, xeng, rac, vong, dang, rit, ding (chuong hai not kieu thang may), tich (lat so, tich tac), chat (dao xuong thot), kien (chan con trung lach tach), la (la, vai sot soat), lat (rut day roi khit),
       giay (xe giay), reng (dien thoai rung), pip, dia (cham dia su), lenday (thang am di len). Moi muc [kieu, "cum tu trong loi", lech_giay, to, dai?].
Nhac: {"bpm":92,"tone":57,"to":0.5,"kieu":"tuoi|cang","cat":[["cum tu", lech, dai], ...]}; "cat" la khoang tat nhac truoc cu lat.
      Them "doan":[["cum tu" hoac giay, "tuoi|len|cang|am|nghi"], ...] thi dung ban phoi nhieu doan (dan tranh, go, trong com, nen day), "het": giay vao hop am ket.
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
    if k == "chat": t = tt(.22); return bp(n(t), 1500, 7000) * np.exp(-t * 70) * .8 + (np.sin(2 * np.pi * 180 * t) + .6 * np.sin(2 * np.pi * 415 * t)) * np.exp(-t * 32) * .8   # dao xuong thot
    if k == "kien":   # chan kien lach tach tren go
        d = d or 1.4; t = tt(d); x = np.zeros(len(t))
        for _ in range(int(d * 46)):
            p = int(R.random() * max(1, len(t) - 700)); q = tt(.012); f = R.uniform(2400, 5200); x[p:p + len(q)] += np.sin(2 * np.pi * f * q) * np.exp(-q * 420) * R.uniform(.15, .6)
        return x * np.minimum(1, np.minimum(t / .15, (d - t) / .3)) * .7
    if k == "la": d = d or .5; t = tt(d); return bp(n(t) * (R.random(len(t)) > .72), 1400, 8000) * np.sin(np.pi * np.minimum(1, t / d) ** .6) * (.6 + .4 * np.sin(2 * np.pi * 17 * t)) * .8   # la sot soat
    if k == "lat": t = tt(.34); f = 160 + 900 * (t / .34) ** 2; return bp(n(t), 700, 3600) * (np.sin(2 * np.pi * np.cumsum(f) / SR * .5) > 0) * (t / .34) * .55 + np.r_[np.zeros(len(t) - 1500), bp(n(tt(1500 / SR)), 500, 4000) * np.exp(-tt(1500 / SR) * 60)] * 1.2   # rut lat roi khit
    if k == "giay": d = .32; t = tt(d); return bp(n(t) * (R.random(len(t)) > .5), 900, 6500) * (np.exp(-t * 9) + .5 * np.exp(-((t - .2) / .03) ** 2)) * .8   # xe giay
    if k == "reng":   # chuong dien thoai rung
        d = d or 1.0; t = tt(d); g = (np.sin(2 * np.pi * 1480 * t) + .6 * np.sin(2 * np.pi * 1975 * t) + .25 * np.sin(2 * np.pi * 4100 * t)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 22 * t))); return g * ((t % .52) < .40) * np.minimum(1, (d - t) / .06) * .30 + np.sin(2 * np.pi * 74 * t) * ((t % .52) < .40) * .35
    if k == "pip": t = tt(.13); return (np.sin(2 * np.pi * 1568 * t) + .4 * np.sin(2 * np.pi * 2349 * t)) * np.exp(-t * 26) * np.minimum(1, t * 900) * .5
    if k == "dia": t = tt(.6); return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * q) for f, a, q in ((1870, .35, 11), (3120, .3, 14), (4890, .2, 19), (640, .3, 30))) + bp(n(t), 1500, 6000) * np.exp(-t * 130) * .4   # cham dia su
    if k == "lenday": d = d or .8; t = tt(d); f = 330 * 2 ** (np.floor(t / d * 7) * 2 / 12); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-(t % (d / 7)) * 16) * .5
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
def day(f, d, R, sang=.7, tat=1.6, ruou=0., rung=0.):
    """day gay kieu dan tranh: Karplus co nhan day (ruou, nua cung) va rung cuoi not"""
    N = max(8, int(SR / f)); x = R.uniform(-1, 1, N); x = S.lfilter([sang, 1 - sang], 1, x); x -= x.mean(); m = int((d + .1) * SR); y = np.zeros(m); y[:N] = x; y = S.lfilter([1], np.r_[1, np.zeros(N - 1), -.4985, -.4985], y)
    t = tt(d); c = ruou * np.exp(-t * 14) + rung * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .18) / .3, 0, 1); p = np.cumsum(2 ** (c / 12)); return np.interp(p, np.arange(m), y) * np.exp(-t * tat) * np.minimum(1, (d - t) / .03)
def go(f, d): t = tt(d); return (np.sin(2 * np.pi * f * t) + .28 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 18) + .08 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)) * np.exp(-t * 6.5) * np.minimum(1, t * 700)
def nen(fs, d): 
    t = tt(d); x = sum(S.sawtooth(2 * np.pi * f * k * t + i) for i, f in enumerate(fs) for k in (.997, 1.003)); x = S.sosfilt(S.butter(2, 850, fs=SR, output="sos"), x); return x / len(fs) * np.minimum(1, np.minimum(t / .5, (d - t) / .6)) * .3
# mot cau 4 o nhip, moi o 8 moc don; so = bac thang ngu cung, None = nghi
CAU = {"tuoi": ([4, None, 5, 4, 2, None, 4, None, 5, None, 7, 5, 4, None, 2, None, 4, None, 5, 7, 9, None, 7, 5, 4, 2, None, 4, 5, None, None, None], [0, -3, 5, 7]),
       "len": ([0, None, None, 2, None, None, 1, None, 0, None, None, None, -1, None, 0, None, 0, None, None, 2, None, 3, None, 2, 1, None, None, 0, None, None, None, None], [0, 0, -4, -5]),
       "cang": ([0, None, 3, None, 0, None, 4, None, 0, None, 3, None, 5, 4, 3, None, 0, None, 3, None, 0, None, 4, None, 6, None, 5, None, 4, None, 3, None], [0, 0, 3, -2]),
       "am": ([2, None, None, 4, 5, None, None, None, 4, None, None, 2, 0, None, None, None, 2, None, None, 4, 7, None, 5, None, 4, None, None, None, None, None, None, None], [5, 0, -3, 7]),
       "nghi": ([4, None, None, None, 2, None, None, 0, 1, None, None, None, None, None, None, None, 4, None, None, None, 5, None, None, 4, 2, None, None, None, None, None, None, None], [-3, 5, 0, 7])}
def nhac2(o, dai, R, doan, het):
    """doan: [[giay, kieu], ...]. Dan tranh gay chinh, go moc, trong com nho, song loan, nen day am."""
    b = 60 / o.get("bpm", 96); g0 = o.get("tone", 57); x = np.zeros((int((dai + 4) * SR), 2)); w = x.copy(); hz = lambda m: 440 * 2 ** ((m - 69) / 12); TR, TH = [0, 2, 4, 7, 9], [0, 3, 5, 7, 10]
    def dat(s, t, g, pan=0, vang=.3): p = int(t * SR); s = s[:max(0, len(x) - p)]; a = np.stack([s * g * np.cos((pan + 1) * np.pi / 4), s * g * np.sin((pan + 1) * np.pi / 4)], 1) * 1.3; x[p:p + len(s)] += a; w[p:p + len(s)] += a * vang
    n8 = int(dai / (b / 2)); dau = 0; kieu = None
    for i in range(n8):
        t = i * b / 2 + (b / 2 * .10 if i % 2 else 0); ki = [k for a, k in doan if a <= t + .2][-1]
        if ki != kieu: kieu = ki; dau = i - i % 2
        j = (i - dau) % 32; o_ = j // 8; k = j % 8; mel, bac = CAU[kieu]; th = TH if kieu in ("len", "cang") else TR; goc = g0 + bac[o_]; h = R.normal(0, .004)
        if t > het: break
        nt = mel[j]
        if nt is not None:
            m = g0 + 12 + 12 * (nt // 5) + th[nt % 5]
            if kieu in ("tuoi", "am"): dat(day(hz(m), 1.5, R, .75, 1.7, -1.2 if k == 0 or R.random() < .2 else 0, .22 if k in (0, 4) else 0), t + max(0, h), .34, -.25, .45); dat(go(hz(m + (12 if kieu == "tuoi" else 0)), .5), t, .10, .35, .3)
            elif kieu == "nghi": dat(go(hz(m + 12), .9), t, .20, .2, .6); dat(day(hz(m), 1.6, R, .55, 1.6), t, .16, -.3, .5)
            else: dat(day(hz(m - 12), .30, R, .45, 11), t, .62, -.15, .25); dat(go(hz(m), .3), t, .11, .3, .3)
        if kieu == "tuoi" and k in (2, 5): dat(day(hz(goc + 12 + (4 if o_ < 1 else 0)), .5, R, .5, 5), t, .16, .45, .3)
        if k in ((0, 4, 5) if kieu == "tuoi" else (0, 4) if kieu == "cang" else (0,)): q = tt(b * (1.1 if kieu != "am" else 3)); f = hz(goc - 24 if goc - 24 > 30 else goc - 12); dat((np.sin(2 * np.pi * f * q) + .35 * np.sin(4 * np.pi * f * q) + .12 * np.sin(6 * np.pi * f * q)) * np.exp(-q * (3.2 if kieu != "am" else 1.2)) * np.minimum(1, q * 90) * np.minimum(1, (q[-1] - q) / .03), t, .34 if k == 0 else .22, 0, .05)
        if k == 0 and kieu in ("am", "nghi", "tuoi"): tri = [0, 4, 7] if bac[o_] in (0, 5, 7) else [0, 3, 7]; dat(nen([hz(goc + z) for z in tri], b * 4.3), t, .13 if kieu != "tuoi" else .07, 0, .6)
        if kieu in ("tuoi", "cang"):
            q = tt(.05); dat(bp(R.standard_normal(len(q)), 6000, 13000) * np.exp(-q * 80), t, .10 if k % 2 else .05, .5, .15)
            if k in ((0, 3, 6) if kieu == "tuoi" else (0, 2, 4, 6)): q = tt(.25); f = 92 + 60 * np.exp(-q * 30); dat(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q * 15), t, .30, -.1, .15)
        if kieu in ("tuoi", "len") and k == 4: dat(tieng("cop", R), t, .16 if kieu == "tuoi" else .22, -.5, .5)
        if kieu == "len" and k == 7: dat(tieng("cop", R), t, .10, .5, .5)
    # hop am ket
    if het < dai:
        for q_, m in enumerate((0, 7, 12, 16, 19, 24)): dat(day(hz(g0 + m), 2.6, R, .7, 1.1, 0, .2 if q_ == 5 else 0), het + q_ * .055, .30, -.4 + q_ * .16, .6)
    q = tt(1.5); vg = np.stack([R.standard_normal(len(q)), R.standard_normal(len(q))], 1) * np.exp(-q * 4.2)[:, None]; vg = S.sosfilt(S.butter(2, [250, 5200], "band", fs=SR, output="sos"), vg, axis=0); vg /= np.sqrt((vg ** 2).sum(0)); v = x + S.fftconvolve(w, vg, axes=0)[:len(x)] * .55; return v / np.percentile(np.abs(v), 99.95)
def main():
    P = Path(sys.argv[1]); N = json.loads((P / "nhip.json").read_text(encoding="utf-8")); sr, g = W.read(P / "voiceover.wav"); g = g.astype(np.float32) / (32768 if g.dtype == np.int16 else 1); g = g if g.ndim == 1 else g.mean(1)
    if sr != SR: g = S.resample_poly(g, SR, sr)
    n = int(N["dai"] * SR); g = np.pad(g, (0, max(0, n - len(g))))[:n]; g *= .22 / (np.sqrt(np.mean(g[np.abs(g) > .02] ** 2)) + 1e-9); R = np.random.default_rng(N.get("seed", 8)); o = N.get("nhac") or {}
    m = (nhac2(o, N["dai"], R, o["doan"], o.get("het", N["dai"] - 2.2)) if o.get("doan") else nhac(o, N["dai"], R))[:n] * o.get("to", .5) * .55; e = np.sqrt(S.sosfiltfilt(S.butter(1, 4, fs=SR, output="sos"), g ** 2).clip(0)); m *= (1 - .55 * np.clip(e / .12, 0, 1))[:, None]; mo = np.ones(n)
    for a, b in N.get("cat", []): i, j = max(0, int(a * SR)), min(n, int(b * SR)); r = int(.05 * SR); mo[i:j] = 0; mo[max(0, i - r):i] = np.linspace(1, 0, i - max(0, i - r)); k = min(n, j + r) - j; mo[j:j + k] = np.linspace(0, 1, r)[:k]
    m *= mo[:, None]; f = int(1.2 * SR); m[-f:] *= np.linspace(1, .0, f)[:, None]; fx = np.zeros((n, 2))
    for c in N.get("tieng", []): s = tieng(c["k"], R, c.get("d")); s = s * min(1, 1.6 / (np.abs(s).max() + 1e-9)); p = int(max(0, c["t"] - (len(s) / SR * .55 if c["k"] == "vut" else c.get("d") or .9 if c["k"] == "dang" else 0)) * SR); s = s[:max(0, n - p)]; q = c.get("pan", 0); fx[p:p + len(s), 0] += s * c["g"] * .4 * (1 - q * .4); fx[p:p + len(s), 1] += s * c["g"] * .4 * (1 + q * .4)
    db = lambda z: 20 * np.log10(np.sqrt((z ** 2).mean()) + 1e-9); co = np.abs(g) > .02; print(f"[do] loi {db(g[co]):.1f} dB, nhac duoi loi {db(m[co]):.1f}, nhac luc ngung {db(m[e < .01]):.1f}, dinh loi {np.abs(g).max():.2f} nhac {np.abs(m).max():.2f} tieng {np.abs(fx).max():.2f}")
    y = g[:, None] + m + fx; y *= .5; tran = .86; from scipy.ndimage import minimum_filter1d, uniform_filter1d
    gl = np.minimum(1, tran / (np.abs(y).max(1) + 1e-9)); gl = uniform_filter1d(minimum_filter1d(gl, 480), 480); print(f"[do] gioi han dinh: giam toi da {-20 * np.log10(gl.min()):.1f} dB"); y = np.clip(y * gl[:, None], -.95, .95); W.write(P / "build/am.wav", SR, (y * 32767).astype(np.int16)); print(f"[OK] am.wav {N['dai']:.1f} giay, {len(N.get('tieng', []))} tieng dong, {len(N.get('cat', []))} khoang tat nhac")
if __name__ == "__main__": main()
