// dong-tac.js - dong tac dung lai cho actor: moi ham tra ve mot manh `st` de trai vao actor(g, C, A, {t, x, ..., ...DT.x(t, t0)}).
// Moi dong tac co lay da -> hanh dong -> vuot da -> yen; sx/sy co gian quanh ban chan, sway cho toc tre theo. Ham thuan cua t.
const _easeVuot = (k, v = 1.9) => { const p = clamp(k) - 1; return 1 + p * p * ((v + 1) * p + v); };
const DT = {
  // dung tho, doi trong tam, lac dau nhe: trai vao moi nhan vat dang "cho"
  dung: (t, seed = 0) => { const p = t * 2.3 + seed * 1.7; return { sy: 1 + .014 * Math.sin(p), sx: 1 - .008 * Math.sin(p), lean: .025 * Math.sin(t * .9 + seed), tilt: .05 * Math.sin(t * 1.3 + seed * 2), sway: 4 * Math.sin(t * 1.3 + seed) }; },
  // nhay: ngoi lay da .18 s, bay .5 s, cham dat nhun .2 s
  nhay: (t, t0, h = 130) => {
    const a = t - t0; if (a < 0 || a > 1.15) return {};
    if (a < .18) { const k = sm(a / .18); return { crouch: .55 * k, sy: 1 - .1 * k, sx: 1 + .08 * k, hl: [-70, 20], hr: [70, 20] }; }
    if (a < .68) { const k = (a - .18) / .5, v = 1 - 2 * k; return { y: -h * 4 * k * (1 - k), sy: 1 + .13 * Math.abs(v), sx: 1 - .08 * Math.abs(v), hl: [-95, -110], hr: [95, -110], sway: 16 * v }; }
    const k = (a - .68) / .47, d = Math.exp(-k * 4.5) * Math.cos(k * 10);
    return { sy: 1 - .16 * d, sx: 1 + .12 * d, crouch: .4 * Math.max(0, d), sway: -18 * d };
  },
  // giat minh: nay len, tay bung ra, mat tron, run nhe roi chung lai
  giatMinh: (t, t0) => {
    const a = t - t0; if (a < 0 || a > 1.1) return {};
    const k = _easeVuot(a / .16), r = 1 - sm(seg(a, .6, 1.1)), run = Math.sin(a * 55) * Math.exp(-a * 5);
    return { y: -46 * bat(a, 0, .3), sy: 1 + .12 * Math.exp(-a * 7), sx: 1 - .07 * Math.exp(-a * 7), lean: -.12 * k * r + run * .03, hl: [-110 * k * r - 30, -60 * k * r + 20], hr: [110 * k * r + 30, -60 * k * r + 20], expr: a < .75 ? 'scared' : 'surprise', sway: 20 * run };
  },
  // nga ngua ngoi bet: chon von .35 s roi roi, nhun khi cham dat
  nga: (t, t0, dir = -1) => {
    const a = t - t0; if (a < 0) return {};
    if (a < .35) { const k = a / .35, w = Math.sin(a * 34); return { lean: dir * (.1 + .25 * k * k) + .05 * w, hl: [-100, -80 + 60 * w], hr: [100, -80 - 60 * w], expr: 'scared' }; }
    const k = seg(a, .35, .62), d = Math.exp(-(a - .62) * 6) * Math.cos((a - .62) * 16) * (a > .62);
    return { rot: dir * .22 * ein(k) * (1 - .5 * seg(a, .9, 1.4)), sit: ein(k), sy: 1 - .14 * d, sx: 1 + .1 * d, hl: [-90, 30], hr: [90, 30], expr: a < 1.3 ? 'worry' : 'grumpy', sway: -14 * d };
  },
  // reo mung: nhun roi bat len hai lan, tay gio cao
  reo: (t, t0) => {
    const a = t - t0; if (a < 0) return {};
    const k = _easeVuot(a / .3), p = a * 7.5, len = Math.max(0, Math.sin(p)) * Math.exp(-a * .35);
    return { y: -60 * len, sy: 1 + .07 * Math.sin(p * 2), sx: 1 - .05 * Math.sin(p * 2), hl: [-90, 20 - 140 * k + 14 * Math.sin(p)], hr: [90, 20 - 140 * k - 14 * Math.sin(p)], kl: 'open', kr: 'open', expr: 'grin', sway: 14 * Math.cos(p) };
  },
  // chi tay: keo nguoc lay da roi duoi vuot da toi dich (dx, dy tinh tu vai); ben = 'r'|'l'
  chi: (t, t0, dx = 130, dy = -20, ben = 'r') => {
    const a = t - t0; if (a < 0) return {};
    const lui = bat(a, 0, .2), k = _easeVuot(seg(a, .16, .46), 2.6), s = ben === 'r' ? 1 : -1;
    const h = [lerp(s * 40, dx, k) - s * 46 * lui, lerp(60, dy, k)];
    return { ['h' + ben]: h, ['k' + ben]: 'point', lean: (dx > 0 ? .1 : -.1) * k - (dx > 0 ? .08 : -.08) * lui, sway: -10 * bat(a, .16, .4) };
  },
  // di tu xa den xb trong [ta, tb]: nhun theo buoc, nga nguoi ve phia di, khung lai co quan tinh
  di: (t, ta, tb, xa, xb, stride = 95) => {
    const k = seg(t, ta, tb), x = lerp(xa, xb, sm(k)), dang = t > ta && t < tb, pha = Math.abs(x - xa) / stride, dir = Math.sign(xb - xa) || 1;
    const hop = dang ? Math.abs(Math.sin(pha * Math.PI)) : 0, phanh = nay(t, tb, 7, 5);
    return { x, walk: dang ? pha : null, y: -9 * hop, sy: 1 + .03 * hop - .05 * Math.abs(phanh), lean: (dang ? .07 * dir : .09 * dir * phanh), sway: dang ? -12 * dir : 16 * dir * phanh };
  },
};
