"""Thiet bi dem va nhan: so nam tren vat that (rut tu clip mau "ghe 38 tuoi", xem references/phan-tich-mau-2.md).
  bang_led(F, m, key_, chu, ...)          bang so phat sang kieu thang may, quay so thu tu
  lich_lat(F, m, cu, moi, k, ...)         lich bloc: to cu lat len quanh mep tren, lo to moi (k 0 den 1)
  nhan_dan(F, m, key_, dong, ...)         nhan dan mong tren than nhan vat (ly lich: tuoi, tham nien, thanh tich)
Dung: from do_dem import * sau from kit import *. key_ khac nhau cho moi noi dung (vat lieu luu theo key_)."""
import math
import numpy as np
from PIL import Image, ImageDraw
from lib import *  # noqa: F401,F403 (FONT, MATS, mat, texture, quad, rbox, M, T...)
from assets import card
from sets import calendar_card

mat('led_vo', 0, '#1d1f22', '#0d0e10', rough=.35, spec=.6, bump=0)
LED = dict(do=('#ff3b2f', '#3a0d0a'), xanh=('#3dff7a', '#0b2a14'), vang=('#ffc53d', '#2e2108'))
_BL = {}

def _led_img(chu, mau, w, h):
    sang, toi = LED[mau]; im = Image.new('RGB', (w, h), '#0b0b0c'); d = ImageDraw.Draw(im)
    px = int(h * .78)
    while px > 10 and d.textlength(chu, font=FONT(px, 'Black')) > w * .86: px -= 4
    f = FONT(px, 'Black')
    d.text((w / 2, h / 2), '8' * len(chu) if chu.isdigit() else chu, font=f, fill=toi, anchor='mm')  # vet so tat, nhu bang that
    d.text((w / 2, h / 2), chu, font=f, fill=sang, anchor='mm')
    return im

def bang_led(F, m, key_, chu, w=.5, h=.26, mau='do', sang=1.6):
    """bang so LED: chu ngan (so tang, so thu tu). m dat tam mat bang, mat bang huong +z. sang: do phat sang"""
    k = f'led_{key_}_{mau}_{chu}'  # moi so mot vat lieu: so nhay theo thoi gian thi doi vat lieu
    if k not in MATS: mat(k, 6, '#ffffff', rough=.3, spec=.5, bump=0, emis=sang, tex=texture(k, _led_img(chu, mau, 512, int(512 * h / w))))
    c = np.array([[sx * w / 2, sy * h / 2, .03, 1.] for sx in (-1, 1) for sy in (-1, 1)]) @ m.T
    if np.linalg.norm(m[:3, 0]) > .05: F.bien.append((chu, c[:, :3]))
    g = (round(w, 3), round(h, 3))
    if g not in _BL: _BL[g] = (rbox(w + .06, h + .06, .05, .015), quad(w, h, 4))
    vo, mat_ = _BL[g]
    F.add(vo, 'led_vo', m); F.add(mat_, k, M(m, T(0, 0, .027)), cast=False)

LICH_TO = quad(.62, .775, 12, .0)
mat('lich_lung', 0, '#e9e1cd', '#d8ceb4', rough=.8, spec=.05, bump=.2)
mat('lich_bia', 0, '#7a1712', '#4a0d0a', rough=.6, spec=.15, bump=.2)
LICH_BIA = rbox(.7, .88, .05, .015)

def lich_lat(F, m, cu, moi, k, key_='lich'):
    """lich bloc treo tuong: cu, moi = (dong tren, so lon, dong duoi). k 0: con to cu, 1: to cu da lat het.
    To cu xoay quanh mep tren ra truoc, lat len roi rut het o mep tren; muon roi xuong thi tu them vat roi."""
    F.add(LICH_BIA, 'lich_bia', M(m, T(0, .02, -.03)))
    F.add(LICH_TO, calendar_card(f'{key_}_moi_{"_".join(moi)}', *moi), M(m, T(0, 0, .001)), cast=False)
    F.bien.append((' '.join(moi), (np.array([[sx * .31, sy * .39, 0, 1.] for sx in (-1, 1) for sy in (-1, 1)]) @ m.T)[:, :3]))
    k = clip(k)
    a = -math.pi * .92 * (k ** 1.6); top = .3875
    # to giay rut dan ve mep tren, truoc khi dung dung len (mat sau thieu sang, nhin nhu mang nau) thi gan het; van them vat (co 0) vi so vat phai khong doi giua hai khung, khong thi mat nhoe ca khung
    to = M(m, T(0, top, .009 + .01 * k), Rx(a), Sc(1, 1 - sm(.3, .8, k), 1), T(0, -top, 0))
    F.add(LICH_TO, calendar_card(f'{key_}_cu_{"_".join(cu)}', *cu), to, cast=False)
    F.add(LICH_TO, 'lich_lung', M(to, T(0, 0, -.004), Ry(math.pi)), cast=False)  # mat sau khong in chu; lui 4 mm de hai mat khong tranh nhau do sau

def nhan_dan(F, m, key_, dong, w=.22, h=.11, bg='#ffd23d', fg='#2a1a0c', vien=True, xoay=0.):
    """nhan dan mong (sticker) tren than vat: dong la 1 den 3 dong chu ngan. m dat tam nhan, nhan huong +z.
    Dan nhieu nhan khac mau, xoay lech vai do, de nhan vat mang ly lich cua minh."""
    mt = card(f'nhan_{key_}', dong, 512, int(512 * h / w), bg=bg, fg=fg, border=fg if vien else None, noise=4)
    g = ('nhan', round(w, 3), round(h, 3))
    if g not in _BL: _BL[g] = quad(w, h, 3)
    F.add(_BL[g], mt, M(m, Rz(xoay), T(0, 0, .004)), cast=False)
