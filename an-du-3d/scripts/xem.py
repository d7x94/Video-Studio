#!/usr/bin/env python3
"""Ghep khung tu video da dung thanh anh nho de soi (it ton token hon mo tung khung co that).
  xem.py DU_AN xem 0,0.9,12    moi giay mot khung, 6 khung mot hang
  xem.py DU_AN lien 4.97,59.9  moi giay mot hang 10 khung lien tiep (soi chop hinh, chuyen dong la)
Lay renders/final_portrait.mp4 hoac renders/nhap.mp4, tep nao moi hon. Ra build/xem.jpg, build/lien.jpg."""
import sys
from pathlib import Path
import cv2, numpy as np
P = Path(sys.argv[1]).resolve(); kieu = sys.argv[2]
try: ts = [float(x) for x in sys.argv[3].split(',')]
except ValueError: sys.exit(f'[LOI] can cac giay cach nhau dau phay, vi du 0,0.9,12: {sys.argv[3]}')
v = [f for f in (P / 'renders/final_portrait.mp4', P / 'renders/nhap.mp4') if f.exists()]
if not v: sys.exit('[LOI] chua co video: chay nhap hoac cuoi truoc')
v = max(v, key=lambda f: f.stat().st_mtime); c = cv2.VideoCapture(str(v)); fps = c.get(cv2.CAP_PROP_FPS); N = int(c.get(cv2.CAP_PROP_FRAME_COUNT))
xa = [t for t in ts if not 0 <= t <= N / fps]
if xa: sys.exit(f'[LOI] giay {xa} ngoai video {v.name} (0 den {N / fps:.2f})')
def doc(i, w):
    c.set(cv2.CAP_PROP_POS_FRAMES, i); ok, a = c.read()
    if not ok: sys.exit(f'[LOI] khong doc duoc khung {i}')
    a = cv2.resize(a, (w, w * 16 // 9), interpolation=cv2.INTER_AREA)
    for col, th in (((0, 0, 0), 3), ((255, 255, 255), 1)): cv2.putText(a, f'{i / fps:.2f}', (4, 16), 0, .45, col, th)
    return a
i0 = lambda t: min(max(int(round(t * fps)), 0), N - 1)
if kieu == 'lien':
    dau = lambda t: max(min(i0(t) - 4, N - 10), 0)  # sat dau hay cuoi video: doi cua so, khong lap khung (lap khung trong nhu hinh dung)
    ra = [np.hstack([doc(min(dau(t) + k, N - 1), 162) for k in range(10)]) for t in ts]
else:
    o = [doc(i0(t), 270) for t in ts]; o += [np.zeros_like(o[0])] * (-len(o) % min(6, len(o)))
    n = min(6, len(ts)); ra = [np.hstack(o[i:i + n]) for i in range(0, len(o), n)]
f = P / f'build/{kieu}.jpg'; f.parent.mkdir(exist_ok=True); cv2.imwrite(str(f), np.vstack(ra)); print('[OK]', f, '<-', v.name)
