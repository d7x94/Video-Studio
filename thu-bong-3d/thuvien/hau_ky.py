"""Phan chong len khung da dung: dong ghi nguon nho. Dung: from hau_ky import * sau from kit import *.
  nguon('cum dau', 'cum cuoi', 'Nguồn: ...')    hien dong nguon tu cum dau toi het cum cuoi + 0,6 giay, chu du doc tren dien thoai"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import chuan_bi
import chay_moc
import lib
import sub
from kit import N, moc

NGUON = []
def nguon(dau, cuoi, chu): NGUON.append((moc(dau), chay_moc.tim(N['tu'], cuoi, 1)[1] + .6, chu)); _anh(chu, 1920 if lib.NGANG else 1080)   # chu qua dai thi bao ngay luc nap
_C = {}
def _anh(chu, W):
    if (chu, W) not in _C:
        px = int(W * (.0285 if not lib.NGANG else .0150)); f = ImageFont.truetype(str(chuan_bi.FONT_DIR / 'BeVietnamPro-ExtraBold.ttf'), px); im = Image.new('RGBA', (W, int(px * 2.2))); d = ImageDraw.Draw(im)
        if d.textlength(chu, font=f) > W * .84: raise SystemExit(f"[LOI] dong nguon dai qua khung: '{chu}'")
        d.text((W / 2, px * 1.1), chu, font=f, fill=(255, 255, 255, 225), anchor='mm', stroke_width=max(2, px // 9), stroke_fill=(20, 14, 10, 215)); _C[(chu, W)] = np.array(im)
    return _C[(chu, W)]
_goc = sub.draw
def _draw(img, t):
    img = _goc(img, t)
    for a, b, chu in NGUON:
        if a <= t < b:
            o = _anh(chu, img.shape[1]); y = int(img.shape[0] * (.815 if not lib.NGANG else .945)); y = min(y, img.shape[0] - o.shape[0]); k = o[..., 3:4] / 255. * min(1, (t - a) / .15, (b - t) / .15); q = img[y:y + o.shape[0]]
            img[y:y + o.shape[0]] = (q * (1 - k) + o[..., :3] * k + .5).astype(np.uint8)
    return img
sub.draw = _draw
