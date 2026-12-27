"""Mau ngan cho bo giao thong: mu_bh (mu bao hiem co tay chan), pho (bung binh), dong_xe (mo phong song ket), hud (bien theo man hinh)."""
from kit import *
from mu_bh import *
from pho import *
from hud import *
from xe import butterfly
import dong_xe as dx

HERO, S = 0, 1.22
T_PHANH = moc('Chỉ cần') + .4
SONG = dx.Run(0., DUR + .2, lambda u: sm(T_PHANH, T_PHANH + 2.5, u), w0=float(dx.Deu().pos(T_PHANH)[HERO]), tw=T_PHANH)

def P(x, o=0., y=0.):
    a = x / dx.R; r = dx.R + o
    return np.array([r * math.sin(a), y, r * math.cos(a)])
def truoc(x): a = x / dx.R; return np.array([math.cos(a), 0, -math.sin(a)])

def dan(F, g, tau, pos, env='sang'):
    city(F, g, env, cam_az=math.atan2(pos[0], pos[2]) if math.hypot(pos[0], pos[2]) > 3.9 else None)
    x = SONG.pos(tau); v = SONG.vel(tau); b = SONG.brake(tau)
    for i in range(dx.N):
        p = P(x[i])
        r = mu(F, M(T(p[0], 0, p[2]), Ry(dx.yaw(x[i]))), i=i, walk=x[i] / .082 + i * 1.7, run=float(clip(v[i] / .7)), brake=float(b[i]), scale=S, t=g,
               chinh='mu vang' if i == HERO else None)
        if i == HERO: label(F, r['body'], 'nhan_ban', 'BẠN')
    return x

def may(F, pos, tgt, fov=40):
    F.shadow = (float(tgt[0]), .2, float(tgt[2]), 3.5)
    F.camera(pos, tgt, fov=fov, ap=.006)

def theo(t, g, tau, sau, ngang, cao):
    """vi tri may va dich bam theo mu vang"""
    x = SONG.pos(tau)[HERO]; h = P(x)
    return h - truoc(x) * sau + P(x, ngang) - h + np.array([0, cao, 0]), h + truoc(x) * .6 + np.array([0, .45, 0])

@shot(0)
def s01(t, g, F):
    pos, tgt = theo(t, g, g, 2.6 - .25 * t, 1.4, 2.4)
    dan(F, g, g, pos); may(F, pos, tgt)
    bien_hud(F, pos, tgt, 40, 0., .56, .80, .50, 'b_mo', ['KHÔNG TAI NẠN', 'VẪN KẸT CỨNG'])

@shot('Chỉ cần')
def s02(t, g, F):
    x = SONG.pos(g)[HERO]; h = P(x)
    pos = P(x - .2, 2.6, 1.25); tgt = h + np.array([0, .42, 0])
    dan(F, g, g, pos); may(F, pos, tgt, 40)
    butterfly(F, P(x + .15, .2, .92), g, yaw=.8, s=1.3)

@shot('Cục kẹt')
def s03(t, g, F):
    pos = np.array([0., 11.5, 8.5]); tgt = np.array([0., 0., .6])
    dan(F, g, g, pos); may(F, pos, tgt, 46)
    led_hud(F, pos, tgt, 46, 0., .62, .62, .34, 'b_lui', '20 KM/H', 'do', s=sm(.4, .7, t))

@shot('Bạn đang')
def s04(t, g, F):
    pos, tgt = theo(t, g, g, 2.8, 1.2, 2.1)
    dan(F, g, g, pos, 'chieu'); may(F, pos, tgt)
    nx = .27 if NGANG else .45  # kho ngang: keo hai bien vao giua, ngoai .45 cot den che chu
    bien_hud(F, pos, tgt, 40, -nx, .50, .42, .7, 'b_di', ['TRUYỀN', 'SÓNG ĐI?'], bg='#c32a1e', fg=['#ffffff', '#ffe48a'])
    bien_hud(F, pos, tgt, 40, nx, .50, .42, .7, 'b_do', ['ĐỠ SÓNG', 'LẠI?'], bg='#1f7a46', fg=['#ffffff', '#ffe48a'], s=sm(1.0, 1.3, t))

def bia(t, g, F):
    pos, tgt = theo(0., 0., 0., 2.6, 1.4, 2.6)
    dan(F, 0., 0., pos); may(F, pos, tgt)
    bien_hud(F, pos, tgt, 40, 0., .52, .82, .52, 'b_bia', ['KẸT XE', 'TỪ ĐÂU RA?'])
