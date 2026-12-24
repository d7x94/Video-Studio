#!/usr/bin/env python3
"""sfx.py DU_AN: tong hop tieng dong bang numpy theo audio/sfx.json (do render.js xuat) -> audio/tieng-dong.wav."""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def noise(d):
    return rng.standard_normal(int(d * SR))


def band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 4) / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * g, len(x))


def norm(x, p=1.0):
    return x / (np.max(np.abs(x)) + 1e-9) * p


def env(n, a=0.005, r=0.05):
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def sweep(f0, f1, d, curve=1.0):
    t = t_(d)
    f = f0 + (f1 - f0) * (t / d) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def bell_tone(f, d, decay=4.0, parts=((1, 1), (2.01, .45), (3.0, .2), (4.2, .1))):
    t = t_(d)
    y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-decay * (1 + 0.5 * i) * t) for i, (k, a) in enumerate(parts))
    return y * env(len(t), 0.002, 0.02)


def place(out, x, at, vol=1.0):
    i = int(at * SR)
    if i < 0:
        x, i = x[-i:], 0
    j = min(len(out), i + len(x))
    if j > i:
        out[i:j] += x[: j - i] * vol


def seq(parts, total):
    y = np.zeros(int(total * SR))
    for at, x, v in parts:
        place(y, x, at, v)
    return y


def buzz(d, f0=560.0, depth=0.14):
    t = t_(d)
    f = f0 * (1 + depth * np.sin(2 * np.pi * 2.3 * t) + 0.05 * np.sin(2 * np.pi * 7.1 * t + 1))
    ph = np.cumsum(f) / SR
    y = sum(np.sin(2 * np.pi * ph * k) / k for k in (1, 2, 3, 4, 5, 6))
    am = 0.75 + 0.25 * np.sin(2 * np.pi * 31 * t)
    loud = 0.55 + 0.45 * np.sin(2 * np.pi * 1.1 * t + 0.6) ** 2   # xa gan
    return norm(band(y * am * loud, 300, 4500), 0.5) * env(len(t), 0.15, 0.2)


def make(name, d=None):
    if name == "buzz":
        return buzz(d or 1.5)
    if name == "swarm":
        d = d or 2.5
        y = sum(buzz(d, f, 0.2) * g for f, g in ((430, .7), (505, .6), (610, .8), (688, .5), (770, .4)))
        return norm(y, 0.55) * np.minimum(1, t_(d) / (d * 0.6) + 0.15)[: int(d * SR)]
    if name == "slap":
        x = band(noise(0.18), 700, 7000) * np.exp(-t_(0.18) * 38)
        body = np.sin(2 * np.pi * 180 * t_(0.18)) * np.exp(-t_(0.18) * 30)
        return norm(norm(x) + 0.6 * body, 0.95)
    if name == "boom":
        t = t_(0.8)
        return norm(sweep(120, 36, 0.8, 0.4) * np.exp(-t * 5) + 0.25 * band(noise(0.8), 20, 300) * np.exp(-t * 9), 0.85)
    if name == "whoosh":
        d = d or 0.42
        t = t_(d)
        lo = band(noise(d), 250, 1200)
        hi = band(noise(d), 1200, 6500)
        u = t / d
        y = norm(lo) * np.sin(np.pi * u) ** 2 * (1 - u) + norm(hi) * np.sin(np.pi * u) ** 3 * u * 1.3
        return norm(y, 0.55)
    if name == "pop":
        t = t_(0.12)
        return norm(sweep(280, 900, 0.12, 0.6) * np.exp(-t * 28), 0.7)
    if name == "plip":
        t = t_(0.18)
        return norm(sweep(900, 1500, 0.18) * np.exp(-t * 24), 0.5)
    if name == "drip":
        t = t_(0.25)
        return norm(sweep(600, 1400, 0.25, 0.35) * np.exp(-t * 17), 0.6)
    if name == "splash":
        t = t_(0.7)
        x = band(noise(0.7), 600, 6000) * np.exp(-t * 7)
        return norm(norm(x) + 0.5 * seq([(0.05, make("drip"), 1), (0.16, make("plip"), .8), (0.3, make("drip"), .5)], 0.7), 0.75)
    if name == "rain":
        d = d or 5
        x = band(noise(d), 900, 9000) * 0.5 + band(noise(d), 150, 900) * 0.35
        x = norm(x, 0.3)
        drops = np.zeros_like(x)
        for at in rng.uniform(0, d - 0.1, int(d * 28)):
            place(drops, sweep(rng.uniform(1500, 3500), rng.uniform(900, 2000), 0.02) * np.exp(-t_(0.02) * 200), at, rng.uniform(.03, .12))
        return (x + drops) * env(len(x), 0.6, 0.8)
    if name == "thunder":
        t = t_(2.6)
        x = band(noise(2.6), 25, 260) * (np.exp(-t * 1.5) + 0.6 * np.exp(-((t - 0.7) ** 2) * 14))
        c = band(noise(0.25), 500, 5000) * np.exp(-t_(0.25) * 20)
        return norm(norm(x) + seq([(0, norm(c), .5)], 2.6), 0.9) * env(len(t), 0.01, 0.4)
    if name == "wind":
        d = d or 4
        t = t_(d)
        x = band(noise(d), 180, 900)
        return norm(x * (0.55 + 0.45 * np.sin(2 * np.pi * 0.33 * t) ** 2), 0.35) * env(len(t), 0.7, 0.9)
    if name == "waves":
        d = d or 5
        t = t_(d)
        x = band(noise(d), 120, 2400)
        return norm(x * (0.25 + 0.75 * np.clip(np.sin(2 * np.pi * t / 3.1 - 1), 0, 1) ** 2), 0.42) * env(len(t), 0.6, 0.8)
    if name == "stream":
        d = d or 3
        y = np.zeros(int(d * SR))
        for at in rng.uniform(0, d - 0.15, int(d * 22)):
            f = rng.uniform(500, 1500)
            place(y, sweep(f, f * 1.5, 0.08) * np.exp(-t_(0.08) * 45), at, rng.uniform(.1, .4))
        return norm(y + 0.4 * norm(band(noise(d), 700, 3500), 0.3), 0.35) * env(len(y), 0.3, 0.4)
    if name == "crickets":
        d = d or 2.6
        y = np.zeros(int(d * SR))
        for k in np.arange(0.1, d - 0.4, 0.62):
            for j in range(4):
                place(y, np.sin(2 * np.pi * 4300 * t_(0.04)) * env(int(0.04 * SR), 0.008, 0.015), k + j * 0.062, 0.22)
        return y
    if name == "click":
        return norm(band(noise(0.04), 1500, 8000) * np.exp(-t_(0.04) * 130), 0.8)
    if name == "clank":
        return norm(bell_tone(523, 0.9, 5, ((1, 1), (1.47, .8), (2.09, .6), (2.56, .5), (3.9, .3))) + 0.3 * seq([(0, make("click"), 1)], 0.9), 0.75)
    if name == "bell":
        return norm(bell_tone(392, 2.2, 1.9, ((1, 1), (2.0, .5), (2.4, .35), (3.0, .25))), 0.6)
    if name == "ding":
        return norm(bell_tone(1318, 1.0, 4.5), 0.55)
    if name == "chime":
        return norm(seq([(i * 0.09, bell_tone(f, 1.4, 3.2), 1) for i, f in enumerate((784, 988, 1175, 1568))], 1.8), 0.55)
    if name == "sparkle":
        return norm(seq([(i * 0.055, bell_tone(f, 0.5, 9), 0.8) for i, f in enumerate((1568, 2093, 2637, 1976, 3136))], 0.9), 0.4)
    if name == "fanfare":
        notes = [(0, 523, .16), (.14, 659, .16), (.28, 784, .16), (.42, 1047, .7)]
        def brass(f, d):
            t = t_(d)
            y = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.1 for k in range(1, 7))
            return y * env(len(t), 0.02, d * 0.5)
        return norm(seq([(a, brass(f, dd), 1) for a, f, dd in notes], 1.3), 0.5)
    if name == "sting":
        t = t_(1.0)
        y = sum(np.sin(2 * np.pi * f * t) for f in (311, 330, 466, 622)) * np.exp(-t * 3.2)
        return norm(y * env(len(t), 0.004, 0.2), 0.5)
    if name == "trombone":
        def wah(f, d, bend=0.0):
            t = t_(d)
            ff = f * (1 - bend * (t / d) ** 2) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
            ph = np.cumsum(ff) / SR
            return sum(np.sin(2 * np.pi * ph * k) / k for k in range(1, 8)) * env(len(t), 0.04, 0.08)
        return norm(band(seq([(0, wah(294, .28), 1), (.3, wah(277, .28), 1), (.6, wah(262, .8, .09), 1)], 1.45), 80, 2200), 0.6)
    if name == "giggle":
        return norm(seq([(i * 0.11, sweep(900 + 70 * (i % 2), 1350 + 70 * (i % 2), 0.075) * env(int(0.075 * SR), 0.01, 0.03), 1 - i * 0.08) for i in range(6)], 0.75), 0.4)
    if name == "boing":
        t = t_(0.55)
        f = 190 + 260 * np.exp(-t * 4) * np.abs(np.sin(2 * np.pi * 6.5 * t)) + 120 * t
        return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5), 0.65)
    if name == "drum":
        hit = sweep(150, 60, 0.3, 0.5) * np.exp(-t_(0.3) * 11)
        roll = seq([(i * 0.07, band(noise(0.06), 120, 1800) * np.exp(-t_(0.06) * 60), 0.12 + i * 0.05) for i in range(8)], 0.62)
        return norm(seq([(0, roll, 1), (0.6, hit, 2.2)], 0.95), 0.75)
    if name == "zap":
        t = t_(0.6)
        y = np.sign(np.sin(2 * np.pi * np.cumsum(120 + 900 * (rng.random(len(t)) > 0.985).cumsum() % 700) / SR))
        return norm(band(y * 0.5 + noise(0.6), 900, 9000) * np.exp(-t * 6) * (0.5 + 0.5 * (rng.random(len(t)) > 0.3)), 0.8)
    if name == "sizzle":
        t = t_(0.9)
        return norm(band(noise(0.9), 3500, 11000) * np.exp(-t * 3.5) * (rng.random(len(t)) > 0.5), 0.35)
    if name == "slurp":
        t = t_(0.8)
        x = band(noise(0.8), 500, 2600) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(14 + 30 * t) / SR))
        return norm(x + 0.3 * sweep(350, 900, 0.8) * np.abs(noise(0.8)) * 0.3, 0.5) * env(len(t), 0.1, 0.08)
    if name == "burp":
        t = t_(0.45)
        f = 110 - 45 * t / 0.45
        y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
        return norm(band(y, 90, 900), 0.55) * env(len(t), 0.02, 0.1)
    if name == "tick":
        d = d or 2
        return seq([(k, make("click"), 0.6 if i % 2 else 0.9) for i, k in enumerate(np.arange(0, d, 0.25))], d)
    if name == "heartbeat":
        d = d or 2.5
        th = sweep(75, 40, 0.17) * np.exp(-t_(0.17) * 22)
        return norm(seq([(k + o, th, v) for k in np.arange(0, d - 0.4, 0.72) for o, v in ((0, 1), (0.2, .65))], d), 0.9)
    if name == "knock":
        def k():
            t = t_(0.16)
            return norm(np.sin(2 * np.pi * 172 * t) * np.exp(-t * 34) + 0.5 * np.sin(2 * np.pi * 410 * t) * np.exp(-t * 55) + 0.35 * band(noise(0.16), 300, 2500) * np.exp(-t * 90))
        return k() * 0.95
    if name == "creak":
        d = d or 0.9
        t = t_(d)
        f = 190 + 90 * np.sin(2 * np.pi * 0.9 * t) + 25 * np.cumsum(rng.standard_normal(len(t))) / np.sqrt(SR)
        y = (np.cumsum(f) / SR % 1) - 0.5
        y *= (np.sin(2 * np.pi * np.cumsum(24 + 12 * t) / SR) > -0.2)
        return norm(band(y, 300, 3200), 0.35) * env(len(t), 0.08, 0.15)
    if name == "meow":
        d = d or 0.75
        t = t_(d)
        u = t / d
        f = 520 + 300 * np.sin(np.pi * np.minimum(1, u * 1.3)) - 140 * u
        ph = np.cumsum(f * (1 + 0.01 * np.sin(2 * np.pi * 9 * t))) / SR
        form = 900 + 1100 * np.sin(np.pi * u)
        y = sum(np.sin(2 * np.pi * ph * k) * np.exp(-((f * k - form) / 650) ** 2) + 0.25 * np.sin(2 * np.pi * ph * k) / k for k in range(1, 8))
        return norm(y, 0.55) * env(len(t), 0.07, 0.22)
    if name == "purr":
        d = d or 2
        t = t_(d)
        x = band(noise(d), 40, 420) * np.clip(np.sin(2 * np.pi * 25 * t), 0, 1) ** 2
        return norm(x * (0.6 + 0.4 * np.sin(2 * np.pi * 1.4 * t)), 0.55) * env(len(t), 0.2, 0.3)
    if name == "hiss":
        t = t_(0.8)
        return norm(band(noise(0.8), 2200, 9000), 0.45) * env(len(t), 0.05, 0.4)
    if name == "step":
        t = t_(0.12)
        return norm(np.sin(2 * np.pi * 110 * t) * np.exp(-t * 45) + 0.4 * band(noise(0.12), 200, 1500) * np.exp(-t * 60), 0.5)
    if name == "roar":
        t = t_(1.3)
        f = 95 + 45 * np.sin(np.pi * t / 1.3)
        y = (np.cumsum(f * (1 + 0.04 * np.sin(2 * np.pi * 33 * t))) / SR % 1) - 0.5
        return norm(band(y + 0.6 * noise(1.3), 80, 900), 0.8) * env(len(t), 0.1, 0.4)
    if name == "rumble":
        d = d or 2.5
        t = t_(d)
        return norm(band(noise(d), 25, 160) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t)), 0.8) * env(len(t), 0.4, 0.6)
    if name == "chop":
        t = t_(0.2)
        return norm(np.sin(2 * np.pi * 150 * t) * np.exp(-t * 30) + band(noise(0.2), 800, 4000) * np.exp(-t * 55) * 0.5, 0.75)
    if name == "bird":
        return norm(seq([(i * 0.16, sweep(2600 + 300 * (i % 2), 3600 - 500 * (i % 2), 0.09) * env(int(0.09 * SR), 0.01, 0.04), 1) for i in range(4)], 0.75), 0.25)
    if name == "swish":
        t = t_(0.25)
        return norm(band(noise(0.25), 1800, 8000) * np.sin(np.pi * t / 0.25) ** 3, 0.4)
    if name == "squeak":
        return norm(sweep(1500, 2300, 0.14, 0.5) * env(int(0.14 * SR), 0.02, 0.05), 0.35)
    if name == "gong":
        return norm(bell_tone(98, 3.0, 1.1, ((1, 1), (2.03, .7), (2.76, .5), (4.07, .35), (5.2, .2))), 0.7)
    raise SystemExit(f"[LOI] khong co tieng '{name}'")


def main():
    p = Path(sys.argv[1])
    data = json.loads((p / "audio/sfx.json").read_text())
    total = json.loads((p / "timeline.json").read_text())["total"]
    out = np.zeros(int(total * SR) + SR)
    cues = list(data["sfx"])
    have = [c[0] for c in cues if c[1] == "whoosh"]
    for t0, tr in data["shots"]:
        if tr in ("whip", "iris") and not any(abs(t0 - h) < 0.3 for h in have):
            cues.append([t0 - 0.08, "whoosh", 0.55])
    for c in cues:
        at, name, vol = c[0], c[1], c[2] if len(c) > 2 else 1.0
        d = c[3] if len(c) > 3 else None
        place(out, make(name, d), at, vol)
    out = out[: int(total * SR)]
    out = np.tanh(out * 0.55) * 0.8   # nen mem, dinh khoang -4 dBFS
    sf.write(p / "audio/tieng-dong.wav", np.stack([out, out], 1).astype(np.float32), SR, subtype="PCM_16")
    print(f"[OK] tieng-dong.wav: {len(cues)} tieng, dinh {np.max(np.abs(out)):.2f}")


if __name__ == "__main__":
    main()
