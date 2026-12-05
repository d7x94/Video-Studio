#!/usr/bin/env python3
"""Kieu video "bi nhac": vien bi roi tren tuong, moi lan cham ong la mot not, dung nhip.

Dung:
  python3 bi_nhac.py PROJECT kiem                 # kiem bi-nhac.json, dung duong bi, bao so do
  python3 bi_nhac.py PROJECT khung [--t 1,5,9]    # xuat anh mau: qa/bi-nhac/
  python3 bi_nhac.py PROJECT dung [--ra FILE] [--nhap]   # tieng + render (mac dinh renders/final_portrait.mp4)

Doc PROJECT/bi-nhac.json (xem references/che-do-bi-nhac.md). Ghi:
  timeline.json     (total, scenes: de check_output.py doc)
  qa/bi-nhac/duong.json  (moc cham, vi tri ong)
  audio/bi-nhac.wav (tieng go tong hop bang numpy, khong dung mau ben ngoai)

Cach lam: nhac truoc, hinh sau. Moc moi not co truoc; bi bay theo parabol giua hai moc; ong duoc dat
dung duoi diem cham, theo phap tuyen suy tu doi van toc; ong nao chan duong bi thi lui lai chon cu nay khac.
Can: ffmpeg, numpy, opencv (cv2), soundfile.
"""
import argparse
import json
import math
import random
import subprocess
import sys
from pathlib import Path

try:
    import cv2
    import numpy as np
    import soundfile as sf
except ImportError as e:
    sys.exit(f"[LOI] thieu thu vien ({e}): pip install --break-system-packages numpy opencv-python-headless soundfile")

SR = 48000
FPS = 30
KHO = {"portrait": (1080, 1920), "landscape": (1920, 1080)}
G = 2600.0                  # gia toc roi, px/s^2 (tren khung canh ngan 1080)
R_BI, R_ONG = 44.0, 54.0
BI_Y = 0.48                 # vi tri bi tren man hinh theo chieu doc
DAU, DUOI = 1.2, 1.8        # giay truoc not dau va sau not cuoi
MAX_NOT, MAX_GIAY = 400, 180.0
# bang mau (RGB)
BANG = {
    "den-neon": {"tuong": (96, 96, 106), "ong": (70, 70, 78), "bi": (30, 80, 220),
                 "sang": [(80, 235, 255), (255, 110, 235), (90, 255, 180), (255, 220, 70)]},
    "dem-xanh": {"tuong": (34, 42, 66), "ong": (66, 76, 104), "bi": (240, 140, 40),
                 "sang": [(120, 200, 255), (255, 170, 90), (170, 140, 255), (140, 255, 200)]},
    "giay-am": {"tuong": (206, 192, 170), "ong": (150, 136, 118), "bi": (190, 50, 50),
                "sang": [(255, 150, 60), (60, 170, 160), (230, 90, 120), (120, 140, 230)]},
}
BAC = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}


def loi(msg):
    sys.exit(f"[LOI] {msg}")


def ten_not(s):
    """'C4', 'F#5', 'Bb3' -> so MIDI."""
    try:
        base = BAC[s[0].upper()]
        i = 1
        if s[i] in "#b":
            base += 1 if s[i] == "#" else -1
            i += 1
        midi = 12 * (int(s[i:]) + 1) + base
    except (KeyError, IndexError, ValueError):
        loi(f"ten not khong hop le: {s!r} (vd C4, F#5, Bb3)")
    if not 36 <= midi <= 108:
        loi(f"not ngoai khoang C2..C8: {s}")
    return midi


def tu_soan(bpm, giay, seed, giong):
    """Giai dieu goc tu soan: ngu cung, cau 2 nhip lap co bien doi, ket ve chu am."""
    rnd = random.Random(seed)
    goc = ten_not(giong + "4")
    thang = [goc + 12 * o + k for o in (0, 1) for k in (0, 2, 4, 7, 9)]
    phach = 60.0 / bpm
    tong_phach = max(4, int(round((giay - DAU - DUOI) / phach / 4)) * 4)
    mau = [[1, 1, .5, .5, 1], [.5, .5, 1, 1, 1], [1, .5, .5, .5, .5, 1], [1, 1, 1, 1], [.5, .5, .5, .5, 1, 1]]

    def cau():
        i, ra = rnd.randrange(2, 7), []
        for d in rnd.choice(mau) + rnd.choice(mau):
            i = min(len(thang) - 1, max(0, i + rnd.choice([-2, -1, -1, 0, 1, 1, 2])))
            ra.append([thang[i], d])
        return ra

    a, b = cau(), cau()
    ra, dem, k = [], 0.0, 0
    while dem < tong_phach - 1e-6:
        c = [list(x) for x in (a, a, b, a)[k % 4]]
        if k % 4 == 1:
            c[-1][0] = rnd.choice(thang[2:7])
        for midi, d in c:
            if dem >= tong_phach - 1e-6:
                break
            ra.append((midi, min(d, tong_phach - dem)))
            dem += d
        k += 1
    ra[-1] = (goc + 12, ra[-1][1])
    return ra


def doc_diem(chuoi):
    """'E4:1 G4:0.5 x:1 -:1 C5+E5:2' -> [(midi hoac None hoac tuple, so phach)]. x = go thanh go (midi 0)."""
    ra = []
    for tu in chuoi.split():
        if tu == "|":
            continue
        ten, _, d = tu.partition(":")
        try:
            d = float(d or 1)
        except ValueError:
            loi(f"truong do khong hop le: {tu!r}")
        if not 0.2 <= d <= 8:
            loi(f"truong do phai tu 0.2 den 8 phach: {tu!r}")
        if ten == "-":
            ra.append((None, d))
        elif ten == "x":
            ra.append((0, d))
        else:
            m = [ten_not(x) for x in ten.split("+")]
            ra.append((m[0] if len(m) == 1 else tuple(m), d))
    return ra


def doc_cau_hinh(project):
    f = project / "bi-nhac.json"
    if not f.is_file():
        loi(f"khong co {f}")
    try:
        c = json.loads(f.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        loi(f"bi-nhac.json sai cu phap: {e}")
    c.setdefault("kho", "portrait")
    c.setdefault("bang_mau", "den-neon")
    c.setdefault("vat_lieu", "ong")
    c.setdefault("tieng", "da" if c["vat_lieu"] == "dan-da" else "marimba")
    c.setdefault("seed", 1)
    c.setdefault("bpm", 100)
    if c["kho"] not in KHO:
        loi(f"kho phai la: {', '.join(KHO)}")
    if c["bang_mau"] not in BANG:
        loi(f"bang_mau phai la: {', '.join(BANG)}")
    if c["vat_lieu"] not in ("ong", "dan-da"):
        loi("vat_lieu phai la ong hoac dan-da")
    if c["tieng"] not in ("marimba", "chuong", "da"):
        loi("tieng phai la marimba, chuong hoac da")
    if not 50 <= c["bpm"] <= 200:
        loi("bpm phai tu 50 den 200")
    if c.get("diem"):
        diem = doc_diem(c["diem"])
    elif c.get("tu_soan"):
        t = c["tu_soan"]
        giay = float(t.get("giay", 25))
        if not 8 <= giay <= MAX_GIAY:
            loi(f"tu_soan.giay phai tu 8 den {MAX_GIAY:.0f}")
        diem = tu_soan(c["bpm"], giay, c["seed"], t.get("giong", "C"))
    else:
        loi("can 'diem' (chuoi not) hoac 'tu_soan'")
    phach, t, moc = 60.0 / c["bpm"], DAU, []
    for midi, d in diem:
        if midi is not None:
            moc.append((t, midi if isinstance(midi, tuple) else (midi,)))
        t += d * phach
    if len(moc) < 4:
        loi("can it nhat 4 not")
    if len(moc) > MAX_NOT:
        loi(f"qua {MAX_NOT} not")
    gan = min(moc[i + 1][0] - moc[i][0] for i in range(len(moc) - 1))
    if gan < 0.14:
        loi(f"hai not cach nhau {gan:.3f}s, toi thieu 0.14s: giam bpm hoac gop thanh hop am (C4+E4)")
    total = moc[-1][0] + DUOI
    if total > MAX_GIAY:
        loi(f"video {total:.0f}s, toi da {MAX_GIAY:.0f}s")
    return c, moc, total


def hinh_vat(cum, nhip, diem, vat_lieu):
    """Vat go tai diem cham: (tam, nua chieu dai, cac hinh tron xap xi, ban kinh). Ong: 1 hinh tron; thanh: chuoi tron."""
    if cum == (0,):
        nua, day = 78.0, 16.0                        # thanh go
    elif vat_lieu == "dan-da":
        cao = min(1.0, max(0.0, (min(cum) - 55) / 30.0))
        nua, day = 98.0 - 38.0 * cao, 28.0           # not tram: phien dai hon
    else:
        tam = diem - nhip * (R_BI + R_ONG)
        return tam, 0.0, tam[None, :], R_ONG
    tam = diem - nhip * (R_BI + day)
    tt = np.array([-nhip[1], nhip[0]])
    k = np.linspace(-(nua - day), nua - day, 5)
    return tam, nua, tam + np.outer(k, tt), day


def dung_duong(moc, seed, rong, vat_lieu="ong"):
    """Chon van toc nay cho tung doan, dat ong duoi moi diem cham (tim kiem co quay lui)."""
    n = len(moc)
    nua = rong * 0.30

    def thu(rnd):
        p = [np.array([0.0, 0.0])]                 # diem cham dau tien
        t0 = moc[0][0]
        v_den = np.array([0.0, G * t0])            # roi tu do tu tren xuong
        ong, mau_bi, doan = [], np.zeros((0, 2)), []
        tron, bk = np.zeros((0, 2)), np.zeros(0)      # cac hinh tron cua vat da dat
        dem_thu = [0] * n
        i, huong = 0, 1
        lich = []
        buoc = 0
        while i < n:
            buoc += 1
            if buoc > 40 * n:
                return None                         # be tac: thu lai voi seed khac
            dem_thu[i] += 1
            if dem_thu[i] > 60:
                dem_thu[i] = 0
                if not lich:
                    return None
                p, v_den, ong, mau_bi, doan, huong, tron, bk = lich.pop()
                i -= 1
                continue
            dt = (moc[i + 1][0] - moc[i][0]) if i + 1 < n else DUOI
            x = p[-1][0]
            h = huong
            if x > nua:
                h = -1
            elif x < -nua:
                h = 1
            elif rnd.random() < 0.18:
                h = -h
            vx = h * rnd.uniform(130, 520 if dt > 0.3 else 800)   # nhip nhanh: di ngang nhieu hon
            lo, hi = (-0.62, 0.12) if dt > 0.45 else (-0.3, 0.6)   # not day: ep bi di xuong cho do chat
            vy = rnd.uniform(lo, hi) * G * min(dt, 0.8)            # am = nay len
            v_ra = np.array([vx, vy])
            dv = v_ra - v_den
            if np.linalg.norm(dv) < 200:
                continue
            nhip = dv / np.linalg.norm(dv)
            tam, dai, vong, rv = hinh_vat(moc[i][1], nhip, p[-1], vat_lieu)
            if len(mau_bi) and np.linalg.norm(mau_bi[:, None, :] - vong[None, :, :], axis=2).min() < R_BI + rv - 3:
                continue                            # vat moi chan duong bi da di
            if len(tron) and (np.linalg.norm(tron[:, None, :] - vong[None, :, :], axis=2)
                              - bk[:, None]).min() < rv + 6:
                continue                            # hai vat chong nhau
            s = np.linspace(0, dt, max(8, int(dt * 120)))[1:]
            qd = p[-1] + np.outer(s, v_ra) + np.outer(0.5 * s * s, [0, G])
            moi = np.vstack([tron, vong])
            ban = np.concatenate([bk, np.full(len(vong), rv)])
            ho = np.linalg.norm(qd[:, None, :] - moi[None, :, :], axis=2) - ban[None, :] - R_BI
            ho[np.ix_(s < 0.05, range(len(tron), len(moi)))] = 1e9   # vua roi vat hien tai
            if ho.min() < -3:
                continue                            # duong moi dam vao vat
            lich.append((list(p), v_den, list(ong), mau_bi, list(doan), huong, tron, bk))
            ong.append(tam)
            tron, bk = moi, ban
            doan.append((moc[i][0], p[-1].copy(), v_ra))
            mau_bi = np.vstack([mau_bi, qd])
            p.append(qd[-1].copy())
            v_den = v_ra + np.array([0, G * dt])
            huong = h
            i += 1
        return ong, doan

    for lan in range(60):
        kq = thu(random.Random(seed * 1000 + lan))
        if kq:
            return kq
    loi("khong dat duoc ong cho ban nhac nay: doi seed hoac giam bpm")


def vi_tri_bi(t, moc, doan):
    t0, p0, _ = doan[0]
    if t < t0:                                       # roi vao diem dau
        return np.array([p0[0], p0[1] - 0.5 * G * (t0 * t0 - t * t)])
    k = 0
    while k + 1 < len(doan) and doan[k + 1][0] <= t:
        k += 1
    tk, pk, vk = doan[k]
    s = t - tk
    return pk + vk * s + np.array([0, 0.5 * G * s * s])


def may_quay(moc, doan, total):
    """Quy dao may quay: trung binh Gauss vi tri bi (muot, khong tre)."""
    n = int(total * FPS) + 1
    bi = np.array([vi_tri_bi(i / FPS, moc, doan) for i in range(n)])
    r = 18
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / 7.0) ** 2)
    k /= k.sum()
    cam = np.stack([np.convolve(np.pad(bi[:, j], r, mode="edge"), k, mode="valid") for j in range(2)], axis=1)
    return bi, cam


def bgr(c, he=1.0):
    return tuple(int(min(255, max(0, v * he))) for v in (c[2], c[1], c[0]))


class Canh:
    def __init__(self, c, moc, doan, ong, total):
        self.W, self.H = KHO[c["kho"]]
        self.mau = BANG[c["bang_mau"]]
        self.moc, self.doan, self.ong = moc, doan, ong
        self.diem = [d[1] for d in doan]
        self.vat_lieu = c["vat_lieu"]
        self.bi, self.cam = may_quay(moc, doan, total)
        self.S = min(self.W, self.H) / 1080.0
        yy = np.linspace(1.08, 0.76, self.H)[:, None]
        xx = 1.0 - 0.10 * np.linspace(-1, 1, self.W)[None, :] ** 2
        nen = np.array(bgr(self.mau["tuong"]), np.float32)
        self.nen = np.clip((yy * xx)[..., None] * nen, 0, 255).astype(np.uint8)
        self.chu = c.get("tieu_de", "")
        if self.chu and any(ord(ch) > 126 for ch in self.chu):
            loi("tieu_de chi ho tro chu khong dau (cv2); chu co dau thi them bang cong cu dang bai")

    def man(self, p, f):
        cam = self.cam[f]
        return np.array([(p[0] - cam[0]) * self.S + self.W / 2, (p[1] - cam[1]) * self.S + self.H * BI_Y])

    def ve(self, f):
        t, S, W, H = f / FPS, self.S, self.W, self.H
        im = self.nen.copy()
        r = int(R_ONG * S)
        nhin = []
        for i, tam in enumerate(self.ong):
            q = self.man(tam, f)
            if -300 < q[0] < W + 300 and -300 < q[1] < H + 300:
                tuoi = t - self.moc[i][0]
                # chan ong tren tuong: lech theo phoi canh, nhin tu tam khung
                chan = q + (np.array([W / 2, H * BI_Y]) - q) * 0.16 + np.array([14, -30]) * S
                nhin.append((i, q, chan, tuoi))
        bong = np.zeros((H // 4, W // 4), np.uint8)
        for _, q, chan, _ in nhin:
            a = (chan / 4).astype(int)
            b = ((chan + np.array([-110, 330]) * S) / 4).astype(int)
            cv2.line(bong, tuple(a), tuple(b), 120, max(1, r // 2), cv2.LINE_AA)
        bong = cv2.resize(cv2.GaussianBlur(bong, (0, 0), 6), (W, H))
        im = (im * (1.0 - bong[..., None] / 400.0)).astype(np.uint8)
        quang = np.zeros((H // 4, W // 4, 3), np.uint8)
        for i, q, chan, tuoi in nhin:
            sang = tuoi >= 0
            mau = self.mau["sang"][self.moc[i][1][0] % 12 % len(self.mau["sang"])] if sang else self.mau["ong"]
            nay = math.exp(-tuoi * 9) if sang else 0.0
            rr = r * (1 + 0.14 * nay)
            if self.moc[i][1] == (0,):
                self.ve_thanh(im, i, q, chan, sang, nay)
                continue
            if self.vat_lieu == "dan-da":
                self.ve_da(im, quang, i, q, chan, sang, nay, mau)
                continue
            u = q - chan
            L = max(1.0, float(np.linalg.norm(u)))
            nx, ny = -u[1] / L, u[0] / L
            # than ong: nhieu dai doc tao khoi tron
            for k in range(7, 0, -1):
                w = rr * k / 7
                he = 0.62 + 0.55 * (1 - k / 7) + 0.5 * nay
                tu = np.array([[chan[0] + nx * w, chan[1] + ny * w], [q[0] + nx * w, q[1] + ny * w],
                               [q[0] - nx * w, q[1] - ny * w], [chan[0] - nx * w, chan[1] - ny * w]]).astype(np.int32)
                cv2.fillConvexPoly(im, tu, bgr(mau, he), cv2.LINE_AA)
                cv2.circle(im, (int(chan[0]), int(chan[1])), int(w), bgr(mau, he), -1, cv2.LINE_AA)
            tam = (int(q[0]), int(q[1]))
            cv2.circle(im, tam, int(rr), bgr(mau, 1.05 if sang else 0.9), -1, cv2.LINE_AA)
            cv2.circle(im, tam, int(rr * 0.82), bgr(mau, 0.55 if sang else 0.35), max(2, int(4 * S)), cv2.LINE_AA)
            if sang:
                cv2.circle(im, tam, int(rr * 0.78), bgr(mau, 1.2 + 0.8 * nay), -1, cv2.LINE_AA)
                cv2.line(quang, tuple((chan / 4).astype(int)), tuple((q / 4).astype(int)),
                         bgr(mau, 0.35 + 0.65 * nay), int(rr * 0.65), cv2.LINE_AA)
                if tuoi < 0.35:
                    cv2.circle(im, tam, int(r * (1.15 + tuoi * 3.2)), bgr(mau, 1.1),
                               max(1, int(6 * S * (1 - tuoi / 0.35))), cv2.LINE_AA)
        quang = cv2.resize(cv2.GaussianBlur(quang, (0, 0), 9), (W, H))
        im = cv2.add(im, (quang * 0.8).astype(np.uint8))
        self.ve_bi(im, f)
        if self.chu and t < 3.0:
            font, cx = cv2.FONT_HERSHEY_DUPLEX, 2.0 * S
            (tw, _), _b = cv2.getTextSize(self.chu, font, cx, 3)
            cv2.putText(im, self.chu, ((W - tw) // 2, int(H * 0.17)), font, cx, (245, 245, 245), 3, cv2.LINE_AA)
        return im

    def ve_thanh(self, im, i, q, chan, sang, nay):
        """Thanh go: tiep tuyen voi diem cham, co chot gan vao tuong."""
        S = self.S
        v = self.diem[i] - self.ong[i]
        v = v / np.linalg.norm(v)
        tt = np.array([-v[1], v[0]])
        mat = q + v * (R_ONG - 14) * S                # tam thanh nam sat duoi bi
        dau, cuoi = mat - tt * 78 * S, mat + tt * 78 * S
        mau = (230, 176, 100) if sang else (122, 104, 88)
        cv2.line(im, (int(chan[0]), int(chan[1])), (int(mat[0]), int(mat[1])), (30, 30, 34),
                 max(2, int(9 * S)), cv2.LINE_AA)
        cv2.line(im, tuple(dau.astype(int)), tuple(cuoi.astype(int)), bgr(mau, 1 + 0.35 * nay),
                 max(4, int(28 * S * (1 + 0.25 * nay))), cv2.LINE_AA)

    def ve_da(self, im, quang, i, q, chan, sang, nay, mau):
        """Phien da deo: da giac go ghe, co canh ben va vet deo; sang len theo mau not."""
        S = self.S
        nhip = self.diem[i] - self.ong[i]
        nhip = nhip / np.linalg.norm(nhip)
        tt = np.array([-nhip[1], nhip[0]])
        nua = hinh_vat(self.moc[i][1], nhip, self.diem[i], "dan-da")[1]
        rnd = random.Random(i * 7919 + 13)           # hinh co dinh cho tung phien
        k = np.linspace(-1, 1, 9)
        day = [28 * (0.62 + 0.38 * math.sqrt(max(0.0, 1 - x * x))) for x in k]
        tren = [(x * nua, d * rnd.uniform(0.82, 1.0)) for x, d in zip(k, day)]       # mat huong ve bi
        duoi = [(x * nua, -d * rnd.uniform(0.85, 1.2)) for x, d in zip(k, day)]
        da = np.array([q + (tt * x + nhip * y) * S * (1 + 0.08 * nay) for x, y in tren + duoi[::-1]])
        goc = np.array(mau if sang else (128, 124, 118), np.float32)
        nen_da = np.array((150, 140, 128), np.float32)
        than = goc * 0.45 + nen_da * 0.55 if sang else goc
        than = np.clip(than * (1 + 0.5 * nay), 0, 255)
        cv2.line(im, (int(chan[0]), int(chan[1])), (int(q[0]), int(q[1])), (30, 30, 34), max(2, int(10 * S)), cv2.LINE_AA)
        lech = (chan - q) / max(1.0, float(np.linalg.norm(chan - q))) * 16 * S
        cv2.fillPoly(im, [(da + lech).astype(np.int32)], bgr(than, 0.52), cv2.LINE_AA)
        cv2.fillPoly(im, [da.astype(np.int32)], bgr(than), cv2.LINE_AA)
        for _ in range(14):                          # vet deo
            x, y = rnd.uniform(-0.8, 0.8) * nua, rnd.uniform(-15, 12)
            p0 = q + (tt * x + nhip * y) * S
            p1 = p0 + (tt * rnd.uniform(5, 18) + nhip * rnd.uniform(-5, 5)) * S
            cv2.line(im, tuple(p0.astype(int)), tuple(p1.astype(int)), bgr(than, rnd.choice((0.74, 1.18))),
                     max(1, int(3 * S)), cv2.LINE_AA)
        cv2.polylines(im, [da.astype(np.int32)], True, bgr(mau if sang else than, 1.1 if sang else 0.6),
                      max(2, int(3 * S)), cv2.LINE_AA)
        if sang:
            cv2.polylines(quang, [(da / 4).astype(np.int32)], True, bgr(mau, 0.35 + 0.65 * nay),
                          max(3, int(7 * S)), cv2.LINE_AA)

    def ve_bi(self, im, f):
        q = self.man(self.bi[f], f)
        r = R_BI * self.S
        n = int(2 * r) + 4
        x0, y0 = int(q[0]) - n // 2, int(q[1]) - n // 2
        if x0 < 0 or y0 < 0 or x0 + n > self.W or y0 + n > self.H:
            return
        yy, xx = np.mgrid[y0:y0 + n, x0:x0 + n].astype(np.float32)
        dx, dy = (xx - q[0]) / r, (yy - q[1]) / r
        d = np.sqrt(dx * dx + dy * dy)
        nz = np.sqrt(np.clip(1 - d * d, 0, 1))
        sang = np.clip(-0.45 * dx - 0.55 * dy + 0.70 * nz, 0, 1)
        goc = self.bi[f][0] / R_BI                   # bi lan theo quang duong ngang
        vach = (np.abs(dx * math.sin(goc) - dy * math.cos(goc)) < 0.13)
        mau = np.where(vach[..., None], np.array([240, 240, 240], np.float32),
                       np.array(bgr(self.mau["bi"]), np.float32))
        mau = mau * (0.35 + 0.85 * sang[..., None]) + 255 * (sang[..., None] ** 18) * 0.8
        a = np.clip((1 - d) * r, 0, 1)[..., None]
        vung = im[y0:y0 + n, x0:x0 + n]
        vung[:] = np.clip(vung * (1 - a) + mau * a, 0, 255).astype(np.uint8)


def tieng(moc, total, loai):
    """Tong hop tieng go (marimba) hoac chuong bang cong cac bo phan tat dan."""
    ra = np.zeros(int(total * SR) + SR, np.float64)
    bo = {"marimba": [(1, 1.0, 5.0), (3.93, 0.28, 16.0), (9.2, 0.08, 30.0)],
          "chuong": [(1, 1.0, 2.6), (2.76, 0.45, 5.0), (5.40, 0.2, 9.0)],
          # da: boi am cua thanh dao dong tu do, tat nhanh hon chuong, hai tan so sat nhau cho tieng "leng keng"
          "da": [(1, 1.0, 6.5), (1.006, 0.35, 8.0), (2.76, 0.55, 13.0), (5.40, 0.3, 26.0)]}[loai]
    s = np.arange(int(1.4 * SR)) / SR
    go = np.random.default_rng(0).standard_normal(len(s))
    for t, cum in moc:
        for midi in cum:
            if midi == 0:                           # go thanh go: nhieu ngan + am tram
                w = (0.5 * go * np.exp(-s * 160) + np.sin(2 * np.pi * 820 * s) * np.exp(-s * 45))
                w *= np.minimum(1, s / 0.001)
                i = int(round(t * SR))
                j = min(len(ra), i + len(w))
                ra[i:j] += w[:j - i]
                continue
            f0 = 440.0 * 2 ** ((midi - 69) / 12)
            w = sum(a * np.sin(2 * np.pi * f0 * h * s) * np.exp(-s * d) for h, a, d in bo if f0 * h < SR / 2.2)
            if loai == "da":
                w = w + 0.35 * go * np.exp(-s * 420)   # tieng dui cham da
            w *= np.minimum(1, s / 0.002) * np.minimum(1, (s[-1] - s) / 0.05)
            i = int(round(t * SR))
            j = min(len(ra), i + len(w))
            ra[i:j] += w[:j - i] / math.sqrt(len(cum))
    ra = ra[:int(total * SR)]
    dinh = np.max(np.abs(ra)) or 1.0
    ra *= 0.7 / dinh
    return np.stack([ra, ra], axis=1).astype(np.float32)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project")
    ap.add_argument("lenh", choices=["kiem", "khung", "dung"])
    ap.add_argument("--t", help="cac moc giay cho lenh khung, cach nhau bang dau phay")
    ap.add_argument("--ra")
    ap.add_argument("--nhap", action="store_true", help="ban nhap: nua do phan giai")
    a = ap.parse_args()
    project = Path(a.project).expanduser()
    c, moc, total = doc_cau_hinh(project)
    ong, doan = dung_duong(moc, c["seed"], KHO[c["kho"]][0] / (min(KHO[c["kho"]]) / 1080.0), c["vat_lieu"])
    qa = project / "qa" / "bi-nhac"
    qa.mkdir(parents=True, exist_ok=True)
    (qa / "duong.json").write_text(json.dumps(
        [{"t": round(m[0], 4), "midi": list(m[1]), "ong": [round(float(v), 1) for v in o]}
         for m, o in zip(moc, ong)]), encoding="utf-8")
    print(f"[OK] {len(moc)} not, {len(ong)} ong, {total:.1f}s, {c['bpm']} bpm, seed {c['seed']}")
    if a.lenh == "kiem":
        return
    canh = Canh(c, moc, doan, ong, total)
    nf = int(total * FPS)
    if a.lenh == "khung":
        ts = [float(x) for x in a.t.split(",")] if a.t else [moc[0][0] + k * (total - DAU - DUOI) / 5 + 0.05
                                                             for k in range(6)]
        for t in ts:
            f = qa / f"t{t:06.2f}.png"
            cv2.imwrite(str(f), canh.ve(min(nf - 1, max(0, int(t * FPS)))))
            print(f)
        return
    (project / "audio").mkdir(exist_ok=True)
    wav = project / "audio" / "bi-nhac.wav"
    sf.write(str(wav), tieng(moc, total, c["tieng"]), SR)
    ra = Path(a.ra) if a.ra else project / "renders" / f"final_{c['kho']}.mp4"
    ra.parent.mkdir(parents=True, exist_ok=True)
    W, H = canh.W, canh.H
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-i", str(wav)]
    if a.nhap:
        cmd += ["-vf", f"scale={W // 2}:{H // 2}"]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
            "-t", f"{nf / FPS:.4f}", "-movflags", "+faststart", str(ra)]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    try:
        for f in range(nf):
            p.stdin.write(canh.ve(f).tobytes())
        p.stdin.close()
    except BrokenPipeError:
        pass
    if p.wait() != 0:
        loi("ffmpeg loi")
    (project / "timeline.json").write_text(json.dumps(
        {"total": nf / FPS, "scenes": [{"id": "s01", "visual_start": 0, "visual_duration": nf / FPS}]}),
        encoding="utf-8")
    print(f"[OK] {ra}")


if __name__ == "__main__":
    main()
