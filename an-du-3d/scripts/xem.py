#!/usr/bin/env python3
"""Ghep khung tu video da dung thanh anh nho de soi (it ton token hon mo tung khung co that).
  xem.py DU_AN xem 0,0.9,s07:.5   moi moc mot khung, 6 khung mot hang            -> build/xem.jpg
  xem.py DU_AN lien 4.97,s07:.5   moi moc mot hang 10 khung lien tiep            -> build/lien.jpg
  xem.py DU_AN dai [s01,s07]      moi canh mot hang 7 khung trai deu, 12 canh mot trang -> build/dai_N.jpg
  xem.py DU_AN nhay [s01,s07]     do do lech tung khung so voi hai khung ke, ghep 8 cho lech nhat -> build/nhay.jpg
Moc la giay cua ca video, hoac ma canh kem phan cua canh (s07:.5 la giua canh s07; s07 la s07:.5).
Giay: lay renders/final_portrait.mp4 hoac renders/nhap.mp4, tep nao moi hon. Ma canh: lay tep canh moi nhat trong
build/cuoi, build/nhap, nen soi duoc cac canh da xong khi `cuoi` con dang chay."""
import os, re, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import cv2, numpy as np
NGANG = os.environ.get('AN_DU_KHO') == 'ngang'; D = '_ngang' if NGANG else ''  # them chu ngang vao lenh chay.py de xem ban 16:9
P = Path(sys.argv[1]).resolve(); kieu = sys.argv[2]; arg = sys.argv[3] if len(sys.argv) > 3 else ''
moi = lambda fs: max((f for f in fs if f.exists()), key=lambda f: f.stat().st_mtime, default=None)
def canh_co():
    return sorted({f.stem for t in ('cuoi' + D, 'nhap' + D) for f in (P / 'build' / t).glob('*.mp4') if not f.stem.endswith('.tmp')})
def tep_canh(n):
    f = moi([P / f'build/cuoi{D}/{n}.mp4', P / f'build/nhap{D}/{n}.mp4'])
    return f or sys.exit(f"[LOI] chua dung canh {n}: chay nhap hoac cuoi truoc (da co: {', '.join(canh_co()) or 'khong canh nao'})")
class Phim:
    def __init__(s, f):
        s.f = f; s.c = cv2.VideoCapture(str(f)); s.fps = s.c.get(cv2.CAP_PROP_FPS); s.n = int(s.c.get(cv2.CAP_PROP_FRAME_COUNT)); s.nhan = f.stem + ' ' if f.parent.name in ('cuoi' + D, 'nhap' + D) else ''
    def doc(s, i, w):
        s.c.set(cv2.CAP_PROP_POS_FRAMES, i); ok, a = s.c.read()
        if not ok: sys.exit(f'[LOI] khong doc duoc khung {i} cua {s.f.name}')
        a = cv2.resize(a, (w, w * a.shape[0] // a.shape[1]), interpolation=cv2.INTER_AREA)
        for col, th in (((0, 0, 0), 3), ((255, 255, 255), 1)): cv2.putText(a, f'{s.nhan}{i / s.fps:.2f}', (4, 16), 0, .45, col, th)
        return a
    def lien(s, i, w=162):
        d = max(min(i - 4, s.n - 10), 0)  # sat dau hay cuoi: doi cua so, khong lap khung (lap khung trong nhu hinh dung)
        return np.hstack([s.doc(min(d + k, s.n - 1), w) for k in range(10)])
def moc(x):
    if m := re.fullmatch(r'([a-zA-Z]\w*)(?::([\d.]+))?', x):
        v = Phim(tep_canh(m[1])); q = float(m[2] or .5)
        if not 0 <= q <= 1: sys.exit(f'[LOI] {x}: phan cua canh phai tu 0 den 1')
        return v, min(int(v.n * q), v.n - 1)
    try: t = float(x)
    except ValueError: sys.exit(f'[LOI] can giay hoac ma canh, vi du 0,0.9,s07:.5: {x}')
    f = moi([P / ('renders/final_landscape.mp4' if NGANG else 'renders/final_portrait.mp4'), P / f'renders/nhap{D}.mp4']) or sys.exit('[LOI] chua co video: chay nhap hoac cuoi truoc')
    v = Phim(f)
    if not 0 <= t <= v.n / v.fps: sys.exit(f'[LOI] giay {t} ngoai video {f.name} (0 den {v.n / v.fps:.2f})')
    return v, min(max(int(round(t * v.fps)), 0), v.n - 1)
def ghi(ten, hang):
    f = P / f'build/{ten}{D}.jpg'; f.parent.mkdir(exist_ok=True); cv2.imwrite(str(f), np.vstack(hang)); print('[OK]', f)
def lech(n):
    """khung nao khac han trung binh hai khung ke: chop hinh, vat nhay cho, hoac chi la cu cham manh"""
    v = cv2.VideoCapture(str(tep_canh(n))); G = []
    while True:
        ok, a = v.read()
        if not ok: break
        h = a.shape[0]; G.append(cv2.resize(cv2.cvtColor(a[:int(h * .74)], cv2.COLOR_BGR2GRAY), (480, 200) if NGANG else (270, 355), interpolation=cv2.INTER_AREA).astype(np.float32))  # bo dai phu de
    if len(G) < 3: return n, 0., 0., 0
    d = np.array([np.abs(G[i] - (G[i - 1] + G[i + 1]) / 2).mean() for i in range(1, len(G) - 1)]); return n, float(d.max()), float(np.median(d)), int(d.argmax()) + 1
ds = [x for x in arg.split(',') if x]
if kieu in ('dai', 'nhay'):
    ds = ds or canh_co() or sys.exit('[LOI] chua co canh nao: chay nhap hoac cuoi truoc')
if kieu == 'dai':
    for cu in (P / 'build').glob(f'dai_[0-9]*{D}.jpg' if D else 'dai_[0-9].jpg'): cu.unlink()
    for p in range(0, len(ds), 12):
        ghi(f'dai_{p // 12 + 1}', [np.hstack([v.doc(round((v.n - 1) * k / 6), 180) for k in range(7)]) for v in (Phim(tep_canh(n)) for n in ds[p:p + 12])])
elif kieu == 'nhay':
    with ThreadPoolExecutor(2) as ex: K = sorted(ex.map(lech, ds), key=lambda z: -z[1])
    for n, a, b, i in K[:8]: print(f'{n}: lech nhat {a:.1f} o khung {i}, binh thuong {b:.1f}')
    ghi('nhay', [Phim(tep_canh(n)).lien(i) for n, _, _, i in K[:8]]); print('Lech lon thuong la cu cham, lia may, doi man hinh: nhin anh roi moi ket luan.')
elif not ds: sys.exit(__doc__)
elif kieu == 'lien': ghi('lien', [v.lien(i) for v, i in map(moc, ds)])
else:
    o = [v.doc(i, 270) for v, i in map(moc, ds)]; n = min(6, len(o)); o += [np.zeros_like(o[0])] * (-len(o) % n)
    ghi('xem', [np.hstack(o[i:i + n]) for i in range(0, len(o), n)])
