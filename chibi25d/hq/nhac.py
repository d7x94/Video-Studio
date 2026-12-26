#!/usr/bin/env python3
"""nhac.py - nhac nen choi bang mau nhac cu THU AM THAT (VSCO 2 CE, CC0; danh muc ghim sha256: nhac-cu.json).

  python3 nhac.py tai                 # tai mau (mot lan, ~150 MB) vao ~/studio/.tools/nhac-cu/, kiem sha256
  python3 nhac.py thu KIEU GIAY ra.wav [lat] [dap]

Ban nhac di theo cot truyen chu khong lap mot vong: mo (cu danh + nhip gat day), dan (giai dieu), day (them day, nhip),
LAT (vuot chum choe, trong dinh am, doi mau), nin (chi con dan hac va tram), NGUNG nua giay, MO DAP (ca dan day,
sao, chuong), ket. Moc LAT va DAP lay tu audio() cua vN.js: {moc: {lat: giay, dap: giay}}; thieu thi 0,5 va 0,82."""
import hashlib, json, os, subprocess, sys, urllib.parse, urllib.request
from pathlib import Path
import numpy as np

SR = 48000
L = Path(__file__).resolve().parent
KHO = Path(os.environ.get("STUDIO_HOME") or Path.home() / "studio") / ".tools" / "nhac-cu"
DM = json.loads((L / "nhac-cu.json").read_text(encoding="utf-8"))


def _sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def tai():
    n = 0
    for ds in DM["nhac_cu"].values():
        for e in ds:
            p = KHO / e["f"]
            if p.exists() and p.stat().st_size == e["size"]:
                continue
            p.parent.mkdir(parents=True, exist_ok=True)
            tam = p.with_suffix(".tmp")
            urllib.request.urlretrieve(DM["base"] + urllib.parse.quote(e["f"]), tam)
            if tam.stat().st_size != e["size"] or _sha(tam) != e["sha256"]:
                tam.unlink()
                sys.exit(f"[LOI] mau nhac cu sai kich thuoc hoac sha256: {e['f']}")
            tam.rename(p)
            n += 1
    print(f"Mau nhac cu OK ({n} file moi) tai {KHO}")


def co_mau():
    return all((KHO / e["f"]).exists() for ds in DM["nhac_cu"].values() for e in ds)


_mau = {}


def mau(e):
    """mono float32, bo lang dau, dinh = 1"""
    x = _mau.get(e["f"])
    if x is None:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(KHO / e["f"]), "-ac", "1", "-ar", str(SR), "-t", "9",
                              "-f", "f32le", "-"], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32).astype(np.float64)
        pk = np.abs(x).max() + 1e-9
        i = int(np.argmax(np.abs(x) > pk * 0.06))
        x = _mau[e["f"]] = x[max(0, i - 96):] / pk
    return x


def not_(inst, m, dai=None, a=0.004, r=0.25):
    """mot not: mau gan nhat, doi cao do bang lay mau lai; dai=None thi de ngan tu nhien"""
    e = min(DM["nhac_cu"][inst], key=lambda e: abs(e["m"] - m))
    x = mau(e)
    tl = 2 ** ((m - e["m"]) / 12)
    n = int(len(x) / tl) if dai is None else min(int((dai + r) * SR), int(len(x) / tl))
    y = np.interp(np.arange(n) * tl, np.arange(len(x)), x)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na:
        y[:na] *= np.linspace(0, 1, na)
    if nr:
        y[-nr:] *= np.linspace(1, 0, nr)
    return y


def go(inst, k=0):
    return mau(DM["nhac_cu"][inst][k % len(DM["nhac_cu"][inst])])


def dat(buf, x, at, g, pan=0.0):
    i = int(at * SR)
    if i < 0:
        x, i = x[-i:], 0
    n = min(len(x), buf.shape[1] - i)
    if n <= 0:
        return
    buf[0, i:i + n] += x[:n] * g * min(1, 1 - pan)
    buf[1, i:i + n] += x[:n] * g * min(1, 1 + pan)


MAJOR, MINOR = [0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]
# giai dieu: moi o nhip 4 phach, (bac, so phach); None la nghi
A1 = [[(4, .5), (2, .5), (0, 1), (2, .5), (4, .5), (5, 1)], [(4, 1.5), (2, .5), (1, 2)],
      [(3, .5), (4, .5), (5, 1), (7, .5), (5, .5), (4, 1)], [(2, 1.5), (1, .5), (0, 2)]]
A2 = [[(0, 1), (4, 1), (5, .5), (4, .5), (2, 1)], [(3, 1.5), (4, .5), (5, 2)],
      [(7, 1), (6, .5), (5, .5), (4, 1), (2, 1)], [(3, .5), (2, .5), (1, 1), (4, 2)]]
# giai dieu mo dap: rong, len cao
B1 = [[(7, 2), (4, 1), (5, 1)], [(9, 2), (7, 2)], [(8, 1), (7, 1), (5, 1), (6, 1)], [(7, 4)]]
KIEU = {
    "vui":       dict(bpm=108, key=60, thang=MAJOR, giai=A1, dan="marimba", nhip="vpizz", prog=[0, 4, 5, 3], lac=1),
    "nhe-nhang": dict(bpm=84, key=65, thang=MAJOR, giai=A2, dan="piano", nhip="harp", prog=[0, 3, 5, 4], lac=0),
    "ke-chuyen": dict(bpm=92, key=62, thang=MAJOR, giai=A2, dan="flute", nhip="vpizz", prog=[0, 5, 3, 4], lac=1),
    "hoi-hop":   dict(bpm=96, key=57, thang=MINOR, giai=A1, dan="piano", nhip="vpizz", prog=[0, 5, 3, 4], lac=0),
}


def compose(kieu, total, lat=None, dap=None, seed=0):
    K = KIEU.get(kieu, KIEU["vui"])
    rng = np.random.default_rng(seed)
    beat = 60.0 / K["bpm"]
    bar = 4 * beat
    lat = lat if lat is not None else total * 0.5
    dap = dap if dap is not None else total * 0.82
    lat, dap = float(np.clip(lat, 6, total - 8)), float(np.clip(dap, lat + 6, total - 3))
    buf = np.zeros((2, int((total + 4) * SR)))
    key = K["key"]

    def deg(d, o=0, th=None):
        th = th or K["thang"]
        return key + 12 * o + th[d % 7] + 12 * (d // 7)

    def hop(d, th=None, lo=55):
        """hop am 3 not xep gan nhau tu `lo` tro len"""
        return sorted((deg(d + k, 0, th) - lo) % 12 + lo for k in (0, 2, 4))

    def hum():  # lech nhe nhu nguoi choi
        return float(rng.normal(0, 0.008))

    def tremoroll(at, dai, g):  # trong dinh am lan len
        x = go("timproll", 0)[: int(dai * SR)].copy()
        x *= np.linspace(0.05, 1, len(x)) ** 2
        dat(buf, x, at, g)

    def vuot(at, g=0.5):  # chum choe day len dung diem `at`
        x = go("cymroll", 1)
        n = min(len(x), int(2.2 * SR))
        dat(buf, x[:n] * np.linspace(0, 1, n) ** 3, at - n / SR, g)

    def dap_trong(at, g=1.0):
        dat(buf, go("timp", 1), at, 0.55 * g)
        dat(buf, go("bdrum"), at, 0.5 * g)

    # ---- mo (0 .. 1 o nhip): cu danh, day gat don, day duoi
    dap_trong(0.0, 0.8)
    for i, x in enumerate(hop(0) + [deg(0, 1)]):
        dat(buf, not_("harp", x + 12), 0.05 + i * 0.07, 0.34, -0.3 + i * 0.2)

    def nen(t0, d, day=0.0, th=None, ostinato=True, bass=True, lac=True, het=1e9):
        """mot o nhip nen: day keo, bass gat, hinh nhip"""
        c = hop(d, th)
        dur = min(bar, het - t0)
        if dur <= 0.2:
            return
        if day:
            dat(buf, not_("cello", deg(d, -2, th), dur, 0.25, 0.35), t0, 0.20 * day, -0.2)
            for j, x in enumerate(c[1:]):
                dat(buf, not_("violin", x, dur, 0.35, 0.4), t0, 0.085 * day, 0.35 - j * 0.3)
        for b in range(4):
            t = t0 + b * beat
            if t >= het:
                break
            if bass and b in (0, 2):
                dat(buf, not_("bass", deg(d + (4 if b else 0), -2, th), None), t + hum(), 0.42)
            if ostinato:
                for h in range(2):
                    x = c[(b * 2 + h) % 3] + (12 if K["nhip"] == "harp" else 0)
                    if t + h * beat / 2 < het:
                        dat(buf, not_(K["nhip"], x, beat * 0.9, 0.004, 0.2), t + h * beat / 2 + hum(),
                            (0.20 if h == 0 else 0.13), 0.45 if h else -0.45)
            if lac and K["lac"]:
                for h in range(2):
                    if t + h * beat / 2 < het:
                        dat(buf, go("shaker", h), t + h * beat / 2 + hum(), 0.035 if h else 0.06, 0.5)
                if b in (1, 3):
                    dat(buf, go("wood"), t + hum(), 0.07, -0.35)

    def giai(t0, nhip, inst, o=0, g=0.3, th=None, het=1e9, pan=0.1, giu=False):
        t = t0
        for d, ph in nhip:
            dai = ph * beat
            if t >= het:
                break
            if d is not None:
                dat(buf, not_(inst, deg(d, o, th), dai if giu else max(dai, 0.5), 0.06 if giu else 0.004,
                              0.3 if giu else 0.35), t + hum(), g, pan)
            t += dai

    # ---- dan + day: tu 0 den LAT
    n1 = max(1, int(round((lat - 0.3) / bar)))
    for i in range(n1):
        t0 = i * (lat - 0.3) / n1
        d = K["prog"][i % 4]
        nua = i >= n1 // 2
        nen(t0, d, day=0.55 if nua else 0.0, lac=nua or i > 0, het=lat - 0.35)
        if i:
            giai(t0, K["giai"][(i - 1) % 4], K["dan"], 1, 0.30 if K["dan"] != "marimba" else 0.36, het=lat - 0.35)
            if nua and i % 2 == 0:
                giai(t0, K["giai"][(i - 1) % 4], "glock", 2, 0.06, het=lat - 0.35, pan=0.4)
    # ---- LAT
    vuot(lat, 0.42)
    dap_trong(lat, 1.0)
    for j, x in enumerate(hop(5, MINOR if K["thang"] == MAJOR else MAJOR, 52)):
        dat(buf, not_("violin", x + 12, 2.2, 0.02, 1.2), lat, 0.13, -0.4 + 0.4 * j)
    # ---- nin: dan hac thua, tram ngan, cang dan; NGUNG truoc DAP
    ng = 0.55
    n2 = max(1, int(round((dap - ng - lat - 0.9) / bar)))
    b2 = (dap - ng - lat - 0.9) / n2
    for i in range(n2):
        t0 = lat + 0.9 + i * b2
        d = [5, 3, 1, 4][i % 4]
        cang = (i + 1) / n2
        c = hop(d)
        dat(buf, not_("cello", deg(d, -2), min(b2, bar), 0.5, 0.4), t0, 0.16 + 0.10 * cang)
        for k in range(8):
            t = t0 + k * b2 / 8
            if k % 2 == 0 or cang > 0.5:
                dat(buf, not_("harp", c[k % 3] + 12, None), t + hum(), 0.17 + 0.06 * cang, -0.35 if k % 2 else 0.35)
        if cang > 0.6:
            for k in range(4):
                dat(buf, not_("vpizz", c[k % 3], beat * 0.8), t0 + k * b2 / 4 + hum(), 0.10 + 0.08 * cang, 0.2)
        if i % 2 == 0:
            giai(t0, K["giai"][i % 4][:3], "piano", 1, 0.20, pan=-0.1)
    tremoroll(dap - ng - 2.0, 2.0, 0.55)
    cat0, cat1 = int((dap - ng) * SR), int((dap - 0.02) * SR)
    f = int(0.14 * SR)
    buf[:, cat0:cat0 + f] *= np.linspace(1, 0, f)
    buf[:, cat0 + f:cat1] = 0
    # ---- MO DAP: ca dan, giai dieu rong
    dap_trong(dap, 1.1)
    dat(buf, go("crash"), dap, 0.20)
    for k, m in enumerate((0, 2, 4, 7, 9, 11, 14)):
        dat(buf, not_("glock", deg(m, 2, MAJOR)), dap + k * 0.06, 0.09, -0.5 + k * 0.17)
    con = total - dap
    n3 = max(1, int(round(con / bar)))
    b3 = con / n3
    for i in range(n3):
        t0 = dap + i * b3
        cuoi = i == n3 - 1
        d = 0 if cuoi else [0, 3, 4, 0][i % 4]
        nen(t0, d, day=1.0, th=MAJOR, ostinato=not cuoi, lac=not cuoi)
        giai(t0, B1[3] if cuoi else B1[i % 3], "violin", 1, 0.20, MAJOR, giu=True, pan=-0.2)
        giai(t0, B1[3] if cuoi else B1[i % 3], "flute", 1, 0.13, MAJOR, giu=True, pan=0.3)
    for i, x in enumerate(hop(0, MAJOR) + [deg(0, 1, MAJOR), deg(2, 1, MAJOR)]):
        dat(buf, not_("harp", x + 12), total - 1.6 + i * 0.09, 0.30, -0.4 + i * 0.2)

    buf = buf[:, : int(total * SR)]
    import nhac_nen as NN
    buf = NN.reverb(buf, rng, 1.6, 0.16)
    buf[:, int((dap - ng + 0.14) * SR):int((dap - 0.02) * SR)] *= 0.12  # giu khoang nin truoc dap
    n = int(1.6 * SR)
    buf[:, -n:] *= np.linspace(1, 0, n)
    buf *= 10 ** (-18 / 20) / (np.sqrt(np.mean(buf ** 2)) + 1e-9)
    buf = np.tanh(buf / 0.8) * 0.8  # bo dinh mem cho cu danh
    return buf, {"key": kieu, "bpm": K["bpm"], "lat": round(lat, 2), "dap": round(dap, 2), "mau": "VSCO 2 CE (CC0)"}


# tieng dong tu nhac cu that
def riser():
    x = go("cymroll", 1)[: int(1.8 * SR)]
    y = x * np.linspace(0, 1, len(x)) ** 2
    return y / (np.abs(y).max() + 1e-9) * 0.7


def impact():
    a, b = go("timp", 2), go("bdrum")
    n = max(len(a), len(b))
    y = np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b)))
    return y[: int(2.0 * SR)] / (np.abs(y).max() + 1e-9) * 0.9


def lung_linh():
    y = np.zeros(int(1.4 * SR))
    for k, m in enumerate((84, 88, 91, 96, 100)):
        x = not_("glock", m)[: int(1.0 * SR)]
        i = int(k * 0.08 * SR)
        n = min(len(x), len(y) - i)
        y[i:i + n] += x[:n]
    return y / (np.abs(y).max() + 1e-9) * 0.5


def gay_day():
    y = not_("vpizz", 74)
    return y / (np.abs(y).max() + 1e-9) * 0.6


SFX = {"riser": riser, "impact": impact, "lung_linh": lung_linh, "gay_day": gay_day}

if __name__ == "__main__":
    a = sys.argv[1:] or ["tai"]
    if a[0] == "tai":
        tai()
    elif a[0] == "thu":
        sys.path.insert(0, str(L.parent / "scripts"))
        import soundfile as sf
        m, info = compose(a[1], float(a[2]), *[float(x) for x in a[4:6]])
        sf.write(a[3], m.T.astype(np.float32), SR)
        print(info)
    else:
        sys.exit(__doc__)
