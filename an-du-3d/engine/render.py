#!/usr/bin/env python3
"""Dung hinh mot du an (DU_AN/canh.py). Goi qua scripts/chay.py, khong can goi tay.
  render.py DU_AN thu [t1,t2 | s01,s07]  build/thu_N.jpg (2 khung moi canh, 8 canh mot trang; canh khong doi lay lai tu cache; ten canh thi ra chon_N.jpg),
                                         hoac PNG co that tai cac giay, hoac chi cac canh neu ten
Vat rieng cua du an dat trong DU_AN/thuvien/*.py (duoc uu tien hon thuvien cua skill, vao khoa cache va goi nguon).
  render.py DU_AN bia RA.png              ham bia(t, g, F) trong canh.py, 1080x1920
  render.py DU_AN video W H fps ss TEN [ma canh...]   build/TEN/<canh>.mp4 roi noi thanh build/TEN.mp4
Canh khong dung lai khi ma nguon cua canh, phan dung chung, loi doc va thong so deu nhu cu (file .khoa). Ma doi ma moi khung van nhu cu
(hinh hoc, chat lieu, anh, may, den, lop phu; file .noidung) thi cung giu; chi ma engine doi moi bat buoc dung lai het."""
import hashlib, inspect, json, os, re, subprocess as sp, sys, time
from pathlib import Path
SK = Path(__file__).resolve().parent.parent
P = Path(sys.argv[1]).resolve(); os.environ['DU_AN'] = str(P)
sys.path[:0] = [str(SK / 'engine'), str(P / 'thuvien'), str(SK / 'thuvien'), str(P)]
os.environ['AN_DU_TIA'] = sys.argv[3] if sys.argv[2] == 'uoc' else '1' if json.loads((P / 'nhip.json').read_text(encoding='utf-8')).get('do_tia') else '0'
import numpy as np, cv2
import lib
from lib import Frame, Renderer, NGANG
KHO = (1920, 1080) if NGANG else (1080, 1920); DUOI = '_ngang' if NGANG else ''  # ban 16:9 nam rieng: build/cuoi_ngang, thu_ngang_N.jpg...
import kit, canh, sub  # noqa: F401 (nap canh de dang ky SHOTS)
(P / 'build').mkdir(exist_ok=True); lib.BAO_HOA = float(kit.N.get('bao_hoa', 1))
if (mp := kit.N.get('mau_phim')) is not None:
    if mp != 'agx' and not isinstance(mp, (int, float)): sys.exit(f'[LOI] mau_phim chi nhan "agx" hoac so tu 0 den 1, dang la {mp!r}')
    lib.AGX = 1. if mp == 'agx' else float(mp)

def spans():
    S = kit.SHOTS
    # canh dau luon phu tu giay 0, khong thi hinh ngan hon tieng va lech het
    return [(n, s if i else 0., S[i + 1][1] if i + 1 < len(S) else kit.DUR, fn) for i, (n, s, fn) in enumerate(S)]

def khoa_het(extra):
    """khoa moi canh, tinh mot luot truoc khi dung: ma da nap tu dau, sua canh.py luc dang dung ma tinh khoa sau thi hinh cu mang khoa moi"""
    return {n: khoa(fn, st, en, extra) for n, st, en, fn in spans()}
def canh_khung(fn, st, g):
    F = Frame(); fn(g - st, g, F); Fp = Frame(); fn(g - st - 1 / 30, g - 1 / 30, Fp)
    return F, Fp
def khung(R, fn, st, g, W, H, ss, noi=False):
    return np.ascontiguousarray(R.render(*canh_khung(fn, st, g), W, H, ss=ss, noi=noi))

def dau_dau(W, H, fps, ss, a, b):
    """dong dau file .noidung: nhung gi ngoai khung anh huong hinh (engine, thong so dung)"""
    h = hashlib.sha256(f'{W} {H} {fps} {ss} {a} {b} {DUOI} {os.environ["AN_DU_TIA"]}'.encode())
    for f in sorted([*(SK / 'engine').glob('*.py'), SK / 'engine/r.cpp']): h.update(f.read_bytes())
    return h.hexdigest()
def dau_mot(F, Fp, g, W, H, nho):
    """dau mot khung: hai Frame (khung truoc cho nhoe) va lop phu (phu de, dong nguon) do tren nen den va nen trang"""
    h = hashlib.sha256(lib.dau_khung(F, nho) + lib.dau_khung(Fp, nho))
    for nen in (0, 255): h.update(np.ascontiguousarray(sub.draw(np.full((H, W, 3), nen, np.uint8), g)).tobytes())
    return h.hexdigest()
def nhu_cu(f, fn, st, W, H, fps, ss, a, b):
    """True khi moi khung cua canh giong het lan dung truoc; dung ngay o khung dau tien khac"""
    cu = f.read_text().split() if f.exists() else []
    if len(cu) != b - a + 1 or cu[0] != dau_dau(W, H, fps, ss, a, b): return False
    nho = {}
    return all(dau_mot(*canh_khung(fn, st, i / fps), i / fps, W, H, nho) == cu[1 + i - a] for i in range(a, b))

def khoa(fn, st, en, extra):
    goc = (P / 'canh.py').read_text(encoding='utf-8'); src = inspect.getsource(fn)
    b = getattr(canh, 'bia', None)  # anh bia dung rieng: sua bia() khong duoc lam moi canh phai dung lai, tru khi ma khac co goi no
    if inspect.isfunction(b) and not re.search(r'\bbia\s*\(', goc.replace(inspect.getsource(b), '')): goc = goc.replace(inspect.getsource(b), '')
    for _, _, f in kit.SHOTS: goc = goc.replace(inspect.getsource(f), '')
    tia = 'tia' if os.environ['AN_DU_TIA'] == '1' else ''
    h = hashlib.sha256((goc + src + tia + f'{st:.3f} {en:.3f} {extra} {kit.N.get("phu_de") or {}}{DUOI}{sub.PD if NGANG else ""}{kit.N.get("bao_hoa", "")}{kit.N.get("mau_phim", "")}').encode())
    for f in sorted([*(SK / 'engine').glob('*.py'), SK / 'engine/r.cpp', *(SK / 'thuvien').glob('*.py'), *(P / 'thuvien').glob('*.py')]): h.update(f.read_bytes())
    for c in kit.N['cum']:
        if c['e'] > st - .5 and c['s'] < en + .5: h.update(repr(c).encode())
    return h.hexdigest()

def thu(arg):
    R = Renderer(); only = []
    if arg and re.fullmatch(r'[\d.,]+', arg):
        for g in [float(x) for x in arg.split(',')]:
            if not 0 <= g < kit.DUR: sys.exit(f'[LOI] giay {g} ngoai video (0 den {kit.DUR})')
            n, st, en, fn = next(x for x in spans() if x[1] <= g < x[2]); R.reset()
            cv2.imwrite(str(P / f'build/at{DUOI}_{g:.2f}.png'), sub.draw(khung(R, fn, st, g, *KHO, 20), g)[:, :, ::-1]); print(n, P / f'build/at{DUOI}_{g:.2f}.png')
        return
    if arg:
        only = arg.split(','); la = set(only) - {x[0] for x in spans()}
        if la: sys.exit(f'[LOI] khong co canh {sorted(la)}')
    cache = P / f'build/thu{DUOI}'; cache.mkdir(exist_ok=True); tiles = []; K = khoa_het('thu')
    for n, st, en, fn in spans():
        if only and n not in only: continue
        f, fk = cache / f'{n}.png', cache / f'{n}.khoa'; k = K[n]
        if not only and f.exists() and fk.exists() and fk.read_text() == k: tiles.append(cv2.imread(str(f))); continue
        R.reset(); hai = []
        for q in (.3, .85):
            g = st + (en - st) * q; a = cv2.resize(sub.draw(khung(R, fn, st, g, KHO[0] // 2, KHO[1] // 2, 20), g)[:, :, ::-1], (KHO[0] // 3, KHO[1] // 3), interpolation=cv2.INTER_AREA)
            for col, th in (((0, 0, 0), 4), ((255, 255, 255), 1)): cv2.putText(a, f'{n} {g:.1f}', (8, 22), 0, .65, col, th)
            hai.append(a)
        hang = np.hstack(hai); cv2.imwrite(str(f), hang); fk.write_text(k); tiles.append(hang); print(n, flush=True)
    ten = ('chon' if only else 'thu') + DUOI  # thu vai canh: khong xoa cac trang cua lan thu ca video
    for cu in (P / 'build').glob(f'{ten}_[0-9]*.jpg'): cu.unlink()
    for p in range(0, len(tiles), 8):
        o = tiles[p:p + 8]; n = 2 if NGANG else 4; o += [np.zeros_like(tiles[0])] * (-len(o) % n)
        ra = P / f'build/{ten}_{p // 8 + 1}.jpg'; cv2.imwrite(str(ra), np.vstack([np.hstack(o[i:i + n]) for i in range(0, len(o), n)])); print('[OK]', ra)

def video(W, H, fps, ss, ten, only):
    out = P / 'build' / ten; out.mkdir(exist_ok=True); R = Renderer()
    K = khoa_het((W, H, fps, ss))
    for n, st, en, fn in spans():
        a, b = round(st * fps), round(en * fps); f_mp4 = out / f'{n}.mp4'; f_k = out / f'{n}.khoa'; k = K[n]
        if n not in only and f_mp4.exists() and f_k.exists() and f_k.read_text() == k: continue
        f_nd = out / f'{n}.noidung'
        if n not in only and f_mp4.exists() and nhu_cu(f_nd, fn, st, W, H, fps, ss, a, b):
            f_k.write_text(k); print(n, 'khung khong doi, giu hinh cu', flush=True); continue
        f_nd.unlink(missing_ok=True); R.reset(); t0 = time.time(); tmp = out / f'{n}.tmp.mp4'; dau = [dau_dau(W, H, fps, ss, a, b)]; nho = {}
        p = sp.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
                      '-vf', f'scale={KHO[0]}:{KHO[1]}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', *(('-preset', 'medium', '-crf', '16') if min(W, H) >= 1080 else ('-preset', 'veryfast', '-crf', '19')),
                      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', str(tmp)], stdin=sp.PIPE)
        for i in range(a, b):
            g = i / fps; F, Fp = canh_khung(fn, st, g); dau.append(dau_mot(F, Fp, g, W, H, nho))
            p.stdin.write(sub.draw(np.ascontiguousarray(R.render(F, Fp, W, H, ss=ss, noi=i > a)), g).tobytes())
        p.stdin.close()
        if p.wait(): sys.exit(f'[LOI] ffmpeg canh {n}')
        os.replace(tmp, f_mp4); f_nd.write_text('\n'.join(dau)); f_k.write_text(k); print(n, b - a, f'khung, {(time.time() - t0) / max(1, b - a):.2f} giay/khung', flush=True)
    (out / 'list.txt').write_text(''.join(f"file '{n}.mp4'\n" for n, *_ in spans()))
    sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(out / 'list.txt'), '-c', 'copy', str(P / 'build' / f'{ten}.mp4')], check=True)

def bia(ra, ss=30):
    """ham bia(t, g, F) trong canh.py: khung dung rieng cho anh bia, khong phu de"""
    if not callable(getattr(canh, 'bia', None)): sys.exit('[LOI] canh.py chua co ham bia(t, g, F)')
    cv2.imwrite(ra, khung(Renderer(), canh.bia, 0., 0., *KHO, ss)[:, :, ::-1]); print('[OK]', ra)

def uoc():
    """giay/khung cua ban cuoi, do tren 3 canh trai deu (moi canh mot khung lam nong, mot khung tinh gio)"""
    R = Renderer(); S = spans(); ts = []
    for k in sorted({len(S) // 6, len(S) // 2, len(S) * 5 // 6}):
        n, st, en, fn = S[k]; R.reset(); g = st + (en - st) * .5; khung(R, fn, st, g, *KHO, 20)
        t0 = time.time(); sub.draw(khung(R, fn, st, g + 1 / 30, *KHO, 20, noi=True), g + 1 / 30); ts.append(time.time() - t0)
    print(f'UOC {sum(ts) / len(ts):.2f}')

if sys.argv[2] == 'uoc': uoc()
elif sys.argv[2] == 'bia': bia(sys.argv[3])
elif sys.argv[2] == 'thu': thu(sys.argv[3] if len(sys.argv) > 3 else None)
else: video(int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6]), sys.argv[7], sys.argv[8:])
