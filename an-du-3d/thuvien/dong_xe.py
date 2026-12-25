"""Dong xe tren vong: 22 chiec, song dung-chay la mot "o cham" di nguoc chieu. Ham thuan cua dong ho mo phong."""
import math, numpy as np
N = 22
R = 3.6
C = 2 * math.pi * R
V0 = .95          # toc do chay deu (don vi/giay)
CW = -.62         # song lui
DMIN = .64        # khoang toi thieu giua hai tam mu
DT = 1 / 60

def _sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def _bump(u):  # vao gap (phanh manh), ra tu tu; u > 0 la phia truoc theo chieu xe
    return _sm(-1.55, -.55, u) * (1 - _sm(.7, 2.5, u))
def _wrap(u): return (u + C / 2) % C - C / 2

class Run:
    """t0..t1: khoang dong ho; amp(tau) 0..1; w0: vi tri tam song tai tau=tw; x0: pha ban dau cua xe 0"""
    def __init__(s, t0, t1, amp, w0=0., tw=0., x0=0., av=None, pre=0.):
        n = int((t1 - t0 + pre) / DT) + 2
        x = x0 + np.arange(N) * C / N      # xe i+1 o phia truoc xe i
        X = np.zeros((n, N)); W = np.zeros(n); A = np.zeros(n)
        for k in range(n):
            tau = t0 - pre + k * DT
            a = amp(tau); w = w0 + CW * (tau - tw)
            X[k] = x; W[k] = w; A[k] = a
            u = _wrap(x - w)
            v = V0 * (1 - .985 * a * _bump(u))
            gap = (np.roll(x, -1) - x) % C
            # khong song: keo ve gian deu
            gt = np.full(N, C / N)
            if av and tau >= av[1]:
                q = float(_sm(av[1], av[1] + 2.0, tau)); gt[:] = C / N - q * (av[2] - C / N) / (N - 1); gt[av[0]] = C / N + q * (av[2] - C / N)
                v = v + q * (1 - a * .5) * .55 * (gap - gt)
            v = v + (1 - a) * .55 * (gap - gt)
            v = np.clip(v, 0, V0 * 1.7)
            v = np.minimum(v, np.maximum(gap - DMIN, 0) / DT * .12)
            x = x + v * DT
        s.t0 = t0 - pre; s.X = X; s.W = W; s.A = A
        V = np.gradient(X, DT, axis=0)
        k = np.ones(9) / 9
        s.V = np.stack([np.convolve(np.pad(V[:, i], 4, 'edge'), k, 'valid') for i in range(N)], 1)
        s.Acc = np.gradient(s.V, DT, axis=0)
        s.n = n
    def _i(s, tau):
        f = min(max((tau - s.t0) / DT, 0), s.n - 1.001); i = int(f); return i, f - i
    def pos(s, tau):
        i, f = s._i(tau); return s.X[i] * (1 - f) + s.X[i + 1] * f
    def vel(s, tau):
        i, f = s._i(tau); return s.V[i] * (1 - f) + s.V[i + 1] * f
    def acc(s, tau):
        i, f = s._i(tau); return s.Acc[i] * (1 - f) + s.Acc[i + 1] * f
    def brake(s, tau):
        """0..1: den phanh. Sang khi giam toc hoac dang dung; muot de khong nhap nhay"""
        out = np.zeros(N)
        for d in (-.06, 0., .06):
            v = s.vel(tau + d); a = s.acc(tau + d)
            out += np.maximum(_sm(.06, .2, -a), _sm(.34, .14, v) * (s.A[s._i(tau)[0]] > .15))
        return out / 3
    def wave(s, tau):
        i, f = s._i(tau); return s.W[i]

def ang(x):
    """vi tri cung -> goc tren vong (xe chay nguoc kim dong ho nhin tu tren)"""
    return x / R
def xy(x, r=R):
    a = x / r if False else x / R
    return (r * math.sin(a), r * math.cos(a))
def yaw(x):
    a = x / R
    return math.atan2(math.cos(a), -math.sin(a))

class Deu:
    """dong chay deu, khong song"""
    def __init__(s, x0=0.): s.x0 = x0
    def pos(s, tau): return s.x0 + np.arange(N) * C / N + V0 * tau
    def vel(s, tau): return np.full(N, V0)
    def brake(s, tau): return np.zeros(N)
