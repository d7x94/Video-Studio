"""Bien, bang LED dat theo toa do man hinh (khong bi cat mep, khong chui xuong phu de), co cot cam xuong dat.
Truyen dung pos, tgt, fov da dua cho may quay o canh do."""
import math, numpy as np
from lib import *
from xe import sign, STICK
from do_dem import bang_led

def _dat(pos, tgt, fov, nx, ny, d, wf):
    """diem man hinh (nx, ny trong -1..1) -> (ma tran quay mat ve may, be rong bang). d: ti le khoang may-dich; wf: be rong theo man hinh 9:16 (kho 16:9 giu nguyen co that, nx tinh theo khung rong)"""
    pos = np.array(pos, float); tgt = np.array(tgt, float)
    f = nz(tgt - pos); r = nz(np.cross(f, [0, 1., 0])); u = np.cross(r, f)
    D = d * np.linalg.norm(tgt - pos); th = math.tan(math.radians(fov) / 2)
    m = np.eye(4); m[:3, 0] = r; m[:3, 1] = u; m[:3, 2] = -f
    m[:3, 3] = pos + D * (f + r * nx * th * RONG_CAO + u * ny * th)
    return m, wf * 2 * D * th * 9 / 16
def _cot(F, m, w, h):
    for sx in (-1, 1):
        q = (m @ np.array([sx * w * .34, -h * .45, -.05, 1.]))[:3]
        if q[1] > .05: F.add(STICK, 'mu_kim', M(T(q[0], 0, q[2]), Sc(.02 + w * .012, q[1], .02 + w * .012)))
def bien_hud(F, pos, tgt, fov, nx, ny, wf, ti, key_, lines, d=1.0, s=1.0, cot=True, **kw):
    """bien chu; ti = cao/rong; s 0..1 de bien bat ra; kw chuyen cho xe.sign (bg, fg, weights)"""
    m, w = _dat(pos, tgt, fov, nx, ny, d, wf); h = w * ti
    sign(F, M(m, Sc(max(s, 1e-4))), key_, lines, w, h, y=0, legs=False, **kw)
    if cot and s > .5: _cot(F, m, w, h)
def led_hud(F, pos, tgt, fov, nx, ny, wf, ti, key_, txt, mau, d=1.0, s=1.0, cot=True):
    """bang so tu sang; mau 'do' | 'xanh' | 'vang'"""
    m, w = _dat(pos, tgt, fov, nx, ny, d, wf); h = w * ti
    bang_led(F, M(m, Sc(max(s, 1e-4))), key_, txt, w, h, mau=mau)
    if cot and s > .5: _cot(F, m, w, h)
