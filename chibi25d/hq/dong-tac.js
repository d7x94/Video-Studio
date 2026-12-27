// dong-tac.js - dong tac dung lai cho actor: moi ham tra ve mot manh `st` de trai vao actor(g, C, A, {t, x, ..., ...DT.x(t, t0)}).
// Moi dong tac co lay da -> hanh dong -> vuot da -> yen; sx/sy co gian quanh ban chan, sway cho toc tre theo. Ham thuan cua t.
const _easeVuot = (k, v = 1.9) => { const p = clamp(k) - 1; return 1 + p * p * ((v + 1) * p + v); };
// noi tay: tu vi tri [x, y] cua ban tay trai (guong sang phai) nay sang vi tri kia, de tay khong nhay cho trong mot khung.
// _BUONG: tay buong thang khi actor khong co hl/hr
const _BUONG = [-12, 130];
// di theo cung quanh vai (goc + ban kinh): di thang thi ban tay chui qua vai, khuyu bat va tay quat vong
const _noi = (p, q, k) => { const a = Math.atan2(p[1], p[0]); let d = Math.atan2(q[1], q[0]) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const r = lerp(Math.hypot(p[0], p[1]), Math.hypot(q[0], q[1]), k); return [Math.cos(a + d * k) * r, Math.sin(a + d * k) * r]; };
const _haiTay = p => ({ hl: p, hr: [-p[0], p[1]] });

// ----- lo xo (chuyen dong phu) -----
// tich chap tin hieu qua khu voi dap ung xung cua lo xo tat dan: van la ham thuan cua t, dung song song tung doan khong lech.
// f(t) tra ve mang so; loXoTre() tra ve do lech (lo xo - dich) tung phan tu. o: { tanso: Hz, tat: 0..1 (nho thi nay lau), tu: khong lay mau truoc giay nay }
function loXoTre(f, t, o = {}) {
  const w = TAU * (o.tanso ?? 2.2), z = clamp(o.tat ?? .3, .05, .95), wd = w * Math.sqrt(1 - z * z), buoc = 1 / 60, n = Math.ceil(4.6 / (z * w) / buoc), tu = o.tu ?? -Infinity;
  const dich = f(t), tong = dich.map(() => 0); let chuan = 0;
  for (let i = 0; i < n; i++) { const a = (i + .5) * buoc, h = Math.exp(-z * w * a) * Math.sin(wd * a), q = f(Math.max(tu, t - a)); chuan += h; q.forEach((v, j) => { tong[j] += h * v; }); }
  return tong.map((v, j) => v / chuan - dich[j]);
}
// may quay bam muot: f(t) tra ve { x, y, z, ... } (cam de dua vao makeCam). Lo xo gan toi han nen khong nay; vung: [dx, dy] la vung chet,
// chu the di trong do thi may dung yen. tu: giay dau goc (bat buoc dung goc cua minh: may khong keo theo vi tri cua goc truoc)
function camTre(f, t, o = {}) {
  const buoc = 1 / 60, tu = o.tu ?? 0, [vx, vy] = o.vung || [0, 0], n = Math.max(0, Math.ceil((t - tu) / buoc - 1e-6)), ds = [];
  let x, y;
  for (let i = 0; i <= n; i++) { const c = f(Math.min(t, tu + i * buoc)); x = i ? clamp(x, c.x - vx, c.x + vx) : c.x; y = i ? clamp(y, c.y - vy, c.y + vy) : c.y; ds.push([x, y, c.z]); }
  const lay = tt => { const p = clamp((tt - tu) / buoc, 0, n), i = Math.floor(p), a = ds[i], b = ds[Math.min(n, i + 1)]; return a.map((v, j) => lerp(v, b[j], p - i)); };
  const dich = lay(t), lech = loXoTre(lay, t, { tanso: o.tanso ?? 1.4, tat: o.tat ?? .85, tu });
  return { ...f(t), x: dich[0] + lech[0], y: dich[1] + lech[1], z: dich[2] + lech[2] };
}
// vi tri dau suy tu st (don vi than nhan vat): di chuyen, nhay, cui, nga nguoi, quay mat, nhun theo buoc
const _dauTu = st => { const s = st.s || 1, nhun = st.walk != null ? -Math.abs(Math.sin(st.walk * TAU)) * 9 * (st.run ? 2.2 : 1) : 0;
  return [(st.x || 0) / s + (st.lean || 0) * 250 + (st.headDx || 0) + clamp(st.face || 0, -1, 1) * 14, (st.y || 0) / s + (st.crouch || 0) * 70 + (st.sit || 0) * 90 + nhun + (st.headDy || 0)]; };

// ----- tron dong tac -----
const _CONG = ['y', 'rot', 'lean', 'tilt', 'sway', 'headDx', 'headDy', 'crouch', 'nod'], _NHAN = ['sx', 'sy'];
// chuyen muot tu st a sang st b (k 0..1): so noi suy, ban tay di theo cung quanh vai, bieu cam va dang chan doi o giua
function _chuyen(a, b, k) {
  if (k <= 0) return a; if (k >= 1) return b;
  const r = { ...(k < .5 ? a : b) };
  for (const key of [..._CONG, ..._NHAN, 'sit', 'face', 'x', 's']) { if (a[key] == null && b[key] == null) continue; const d = _NHAN.includes(key) || key === 's' ? 1 : 0; r[key] = lerp(a[key] ?? d, b[key] ?? d, k); }
  for (const [key, sd] of [['hl', 1], ['hr', -1]]) { if (!a[key] && !b[key]) continue; const nghi = [sd * _BUONG[0], _BUONG[1]]; r[key] = _noi(a[key] || nghi, b[key] || nghi, k); }
  return r;
}
const DT = {
  // cong dong tac phu len dong tac nen: do nghieng, nhun, lac cong don, co gian nhan voi nhau; tay, mat, chan lay lop sau
  cong: (...lop) => lop.reduce((r, l) => { const o = { ...r, ...l }; for (const k of _CONG) if (r[k] != null && l[k] != null) o[k] = r[k] + l[k]; for (const k of _NHAN) if (r[k] != null && l[k] != null) o[k] = r[k] * l[k]; return o; }, {}),
  // noi tiep cac dong tac, moi lan doi thi chuyen muot trong `dai` giay. ds: [[giay bat dau, t => st], ...] theo thu tu thoi gian
  // dong tac khong khai x thi dung tai x cua dong tac khai x gan nhat truoc no (lay luc no ket thuc)
  chuoi: (t, ds, dai = .25) => {
    let i = 0; while (i + 1 < ds.length && t >= ds[i + 1][0]) i++;
    const lay = n => {
      const st = ds[n][1](t); if (st.x != null) return st;
      for (let j = n - 1; j >= 0; j--) { const p = ds[j][1](ds[j + 1][0]); if (p.x != null) return { ...st, x: p.x }; }
      return st;
    };
    // doi tiep khi lan truoc chua xong (cach nhau duoi `dai`): tron tu the dang tron do, khong tu dong tac goc, neu khong thi giat
    const tron = n => { const moi = lay(n), k = n ? sm(seg(t, ds[n][0], ds[n][0] + dai)) : 1; return k >= 1 ? moi : _chuyen(tron(n - 1), moi, k); };
    return tron(i);
  },
  // toc, dau tre va nay theo than. f(t) tra ve ca st cua actor tai giay t (ham thuan); o: { manh: 1, tanso, tat, tu: dau goc }
  loXo: (f, t, o = {}) => {
    const st = f(t), [lx, ly] = loXoTre(tt => _dauTu(f(tt)), t, o), m = o.manh ?? 1;
    const x = 40 * Math.tanh(lx / 40) * m, y = 24 * Math.tanh(ly / 55) * m; /* kep mem: khong khung dot ngot */
    return { ...st, t: st.t ?? t, sway: (st.sway || 0) + x * 1.2, headDx: (st.headDx || 0) + x * .18, headDy: (st.headDy || 0) + y * .35, tilt: (st.tilt || 0) + x * .0028 };
  },
  // dung tho, doi trong tam, lac dau nhe: trai vao moi nhan vat dang "cho"
  dung: (t, seed = 0) => { const p = t * 2.3 + seed * 1.7; return { sy: 1 + .014 * Math.sin(p), sx: 1 - .008 * Math.sin(p), lean: .025 * Math.sin(t * .9 + seed), tilt: .05 * Math.sin(t * 1.3 + seed * 2), sway: 4 * Math.sin(t * 1.3 + seed) }; },
  // nhay: ngoi lay da .18 s, bay .5 s, cham dat nhun .2 s
  nhay: (t, t0, h = 130) => {
    const a = t - t0; if (a < 0 || a > 1.15) return {};
    if (a < .18) { const k = sm(a / .18); return { crouch: .55 * k, sy: 1 - .1 * k, sx: 1 + .08 * k, ..._haiTay(_noi(_BUONG, [-70, 20], k)) }; }
    if (a < .68) { const k = (a - .18) / .5, v = 1 - 2 * k, vung = sm(k / .6); return { y: -h * 4 * k * (1 - k), sy: 1 + .13 * Math.abs(v), sx: 1 - .08 * Math.abs(v), crouch: .55 * (1 - vung), ..._haiTay(_noi([-70, 20], [-95, -110], vung)), sway: 16 * v }; }
    const k = (a - .68) / .47, d = Math.exp(-k * 4.5) * Math.cos(k * 10);
    return { sy: 1 - .16 * d, sx: 1 + .12 * d, crouch: .4 * Math.max(0, d), ..._haiTay(_noi([-95, -110], _BUONG, sm(k / .75))), sway: -18 * d };
  },
  // giat minh: nay len, tay bung ra, mat tron, run nhe roi chung lai
  giatMinh: (t, t0) => {
    const a = t - t0; if (a < 0 || a > 1.1) return {};
    const k = _easeVuot(a / .16), r = 1 - sm(seg(a, .6, 1.1)), run = Math.sin(a * 55) * Math.exp(-a * 5), w = sm(a / .22) * (1 - sm(seg(a, .75, 1.1)));
    return { y: -46 * bat(a, 0, .3), sy: 1 + .12 * Math.exp(-a * 7), sx: 1 - .07 * Math.exp(-a * 7), lean: -.12 * k * r + run * .03, ..._haiTay(_noi(_BUONG, [-110 * k * r - 30, -60 * k * r + 20], w)), expr: a < .75 ? 'scared' : 'surprise', sway: 20 * run };
  },
  // nga ngua ngoi bet: chon von .35 s roi roi, nhun khi cham dat
  nga: (t, t0, dir = -1) => {
    const a = t - t0; if (a < 0) return {};
    const vay = a => { const w = Math.sin(a * 9), k = sm(a / .35); return { lean: dir * (.1 * k + .25 * (a / .35) ** 2) + .05 * w, l: _noi(_BUONG, [-100, -80 + 45 * w], k), r: _noi([-_BUONG[0], _BUONG[1]], [100, -80 - 60 * w], k) }; };
    if (a < .35) { const v = vay(a); return { lean: v.lean, hl: v.l, hr: v.r, expr: 'scared' }; }
    const cu = vay(.35), ha = sm(seg(a, .35, .6));
    const k = seg(a, .35, .62), d = Math.exp(-(a - .62) * 6) * Math.cos((a - .62) * 16) * (a > .62);
    return { rot: dir * .22 * ein(k) * (1 - .5 * seg(a, .9, 1.4)), sit: ein(k), sy: 1 - .14 * d, sx: 1 + .1 * d, lean: cu.lean * (1 - ha), hl: _noi(cu.l, [-90, 30], ha), hr: _noi(cu.r, [90, 30], ha), expr: a < 1.3 ? 'worry' : 'grumpy', sway: -14 * d };
  },
  // reo mung: nhun roi bat len hai lan, tay gio cao
  reo: (t, t0) => {
    const a = t - t0; if (a < 0) return {};
    const k = _easeVuot(a / .65, 1.2), p = Math.min(a * 6.5, 4 * Math.PI), len = Math.max(0, Math.sin(p)) * Math.exp(-a * .35), w = sm(a / .6);
    return { y: -60 * len, sy: 1 + .07 * Math.sin(p * 2), sx: 1 - .05 * Math.sin(p * 2), hl: _noi(_BUONG, [-90, 20 - 140 * k + 14 * Math.sin(p)], w), hr: _noi([-_BUONG[0], _BUONG[1]], [90, 20 - 140 * k - 14 * Math.sin(p)], w), kl: 'open', kr: 'open', expr: 'laugh', sway: 14 * Math.cos(p) };
  },
  // chi tay: keo nguoc lay da roi duoi vuot da toi dich (dx, dy tinh tu vai); ben = 'r'|'l'
  chi: (t, t0, dx = 130, dy = -20, ben = 'r') => {
    const a = t - t0; if (a < 0) return {};
    const lui = bat(a, 0, .2), k = _easeVuot(seg(a, .16, .46), 2.6), s = ben === 'r' ? 1 : -1;
    const [bx, by] = _noi([-s * _BUONG[0], _BUONG[1]], [s * 40, 60], sm(a / .16));
    const h = [lerp(bx, dx, k) - s * 46 * lui, lerp(by, dy, k)];
    return { ['h' + ben]: h, ['k' + ben]: 'point', lean: (dx > 0 ? .1 : -.1) * k - (dx > 0 ? .08 : -.08) * lui, sway: -10 * bat(a, .16, .4) };
  },
  // nhay theo cung cho con vat, do vat (khong phai actor): lay da .6 s truoc t0, bay `bay` giay (cham o dinh), nhun khi cham.
  // o: { x0, y0, x1, y1, cao, bay }. Tra ve { x, y, rot, sx, sy, pha: 'cho'|'layda'|'bay'|'dap', k }; ve voi goc o chan.
  cung: (t, t0, o) => {
    const { x0, y0, x1, y1, cao = 420, bay = 1 } = o, a = t - t0, huong = Math.sign(x1 - x0);
    const pos = q => [lerp(x0, x1, q), lerp(y0, y1, q) - Math.sin(clamp(q) * Math.PI) * cao];
    // goc theo huong bay; nhay sang trai khong lat nguoc; nhay thang dung thi khong nghieng
    const nghieng = k => { const [ax, ay] = pos(k - .02), [bx, by] = pos(k + .02); return huong ? .6 * huong * Math.atan2(by - ay, Math.abs(bx - ax)) : 0; };
    if (a < 0) { const g = eio(seg(a, -.6, -.06)); return { x: x0, y: y0, rot: -.12 * g * huong, sx: 1 + .17 * g, sy: 1 - .25 * g, pha: g > 0 ? 'layda' : 'cho', k: 0 }; }
    if (a < bay) {
      const raw = a / bay, k = raw + Math.sin(TAU * raw) / TAU * .72;
      const [x, y] = pos(k), st = 1 + .22 * Math.abs(Math.cos(k * Math.PI));
      return { x, y, rot: lerp(-.12 * huong, nghieng(k), sm(raw / .12)), sx: st, sy: 1 / Math.sqrt(st), pha: 'bay', k };
    }
    const s = a - bay, d = Math.exp(-s * 6) * Math.cos(s * 14);
    return { x: x1, y: y1, rot: nghieng(1) * Math.exp(-s * 16), sx: 1 + .18 * d, sy: 1 - .22 * d, pha: 'dap', k: 1 };
  },
  // di tu xa den xb trong [ta, tb]: nhun theo buoc, nga nguoi ve phia di, khung lai co quan tinh
  di: (t, ta, tb, xa, xb, stride = 95) => {
    const k = seg(t, ta, tb), x = lerp(xa, xb, sm(k)), dang = t > ta && t < tb, pha = Math.abs(x - xa) / stride, dir = Math.sign(xb - xa) || 1;
    const hop = dang ? Math.abs(Math.sin(pha * Math.PI)) : 0, phanh = nay(t, tb, 7, 5);
    return { x, walk: dang ? pha : null, y: -9 * hop, sy: 1 + .03 * hop - .05 * Math.abs(phanh), lean: (dang ? .07 * dir : .09 * dir * phanh), sway: dang ? -12 * dir : 16 * dir * phanh };
  },
};
