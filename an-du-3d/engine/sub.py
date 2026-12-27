import json, numpy as np, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import chuan_bi
N = json.load(open(os.path.join(os.environ['DU_AN'], 'nhip.json')))
NGANG = os.environ.get('AN_DU_KHO') == 'ngang'; BW = 1920 if NGANG else 1080
def F(px): return ImageFont.truetype(str(chuan_bi.FONT_DIR / 'BeVietnamPro-Black.ttf'), px)
COL = {'': (255, 255, 255), 'v': (255, 210, 63), 'd': (255, 82, 62)}
CUM = N['cum']; C = {}
# phu_de trong scenes.json: co (px chu o khung 1080x1920, mac dinh 72), y (tam dong chu theo chieu cao, mac dinh 0,752), rong (px toi da mot dong, mac dinh 900)
# kho 16:9 doc phu_de_ngang: mac dinh co 60, y 0,875, rong 1500 (tinh theo khung 1920x1080)
PD = N.get('phu_de_ngang' if NGANG else 'phu_de') or {}; CO = int(PD.get('co', 60 if NGANG else 72)); Y = float(PD.get('y', .875 if NGANG else .752)); RONG = int(PD.get('rong', 1500 if NGANG else 900))
def _layout(i):
    words = [w['w'].upper() for w in CUM[i]['tu']]; px = CO
    d = ImageDraw.Draw(Image.new('L', (1, 1)))
    while True:
        f = F(px); sp = d.textlength(' ', font=f) + 6; ws = [d.textlength(w, font=f) for w in words]
        total = sum(ws) + sp * (len(ws) - 1)
        if total <= RONG: lines = [list(range(len(ws)))]; break
        best = min(range(1, len(ws)), key=lambda k: max(sum(ws[:k]) + sp * (k - 1), sum(ws[k:]) + sp * (len(ws) - k - 1))) if len(ws) > 1 else 0
        if best and max(sum(ws[:best]) + sp * (best - 1), sum(ws[best:]) + sp * (len(ws) - best - 1)) <= RONG: lines = [list(range(best)), list(range(best, len(ws)))]; break
        px -= 4
    return words, f, px, ws, sp, lines
def _image(i, cur):
    if (i, cur) in C: return C[(i, cur)]
    words, f, px, ws, sp, lines = _layout(i)
    lh = int(px * 1.55); H = lh * len(lines) + 60
    text = Image.new('RGBA', (BW, H)); sh = Image.new('L', (BW, H)); d = ImageDraw.Draw(text); ds = ImageDraw.Draw(sh)
    for li, ln in enumerate(lines):
        x = (BW - (sum(ws[k] for k in ln) + sp * (len(ln) - 1))) / 2; y = 30 + li * lh + lh / 2
        for k in ln:
            kind = CUM[i]['tu'][k].get('k', ''); col = COL[kind]
            if k == cur:
                pad = px * .17
                box = [x - pad, y - px * .72, x + ws[k] + pad, y + px * .70]
                ds.rounded_rectangle(box, radius=px * .24, fill=190)
                d.rounded_rectangle(box, radius=px * .24, fill=col + (255,))
                d.text((x, y), words[k], font=f, fill=(34, 18, 10, 255) if kind != 'd' else (255, 255, 255, 255), anchor='lm')
            else:
                a = 255 if k < cur else 205
                c = col if k < cur or kind else (236, 232, 224)
                ds.text((x, y), words[k], font=f, fill=255, anchor='lm', stroke_width=max(3, px // 11), stroke_fill=255)
                d.text((x, y), words[k], font=f, fill=c + (a,), anchor='lm', stroke_width=max(3, px // 14), stroke_fill=(42, 22, 10, 255))
            x += ws[k] + sp
    sh = sh.filter(ImageFilter.GaussianBlur(9))
    base = Image.new('RGBA', (BW, H), (20, 8, 2, 0)); base.putalpha(sh.point(lambda v: int(v * .62)))
    base.alpha_composite(text)
    C[(i, cur)] = np.array(base); return C[(i, cur)]
def state(t):
    for i, c in enumerate(CUM):
        end = CUM[i + 1]['s'] if i + 1 < len(CUM) else N['dai']
        end = min(end, c['e'] + .45)
        if c['s'] - .04 <= t < end - .04:
            cur = 0
            for k, w in enumerate(c['tu']):
                if t >= w['s'] - .04: cur = k
            return i, cur
    return None
def draw(img, t):
    """img: RGB uint8 (h,w,3), sua tai cho"""
    s = state(t)
    if not s: return img
    o = _image(*s); W = img.shape[1]; k = W / BW
    age = t - (CUM[s[0]]['s'] - .04); pop = min(1, age / .12); scale = k * (.9 + .1 * (1 - (1 - pop) ** 3))
    if abs(scale - 1) > 1e-3:
        import cv2
        o = cv2.resize(o, (max(2, int(o.shape[1] * scale)), max(2, int(o.shape[0] * scale))), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR)
    h, w = o.shape[:2]; y0 = max(0, min(int(img.shape[0] * Y - h / 2), img.shape[0] - h)); x0 = (W - w) // 2
    a = o[..., 3:4].astype(np.uint16); roi = img[y0:y0 + h, x0:x0 + w].astype(np.uint16)
    img[y0:y0 + h, x0:x0 + w] = ((roi * (255 - a) + o[..., :3].astype(np.uint16) * a + 127) // 255).astype(np.uint8)
    return img
