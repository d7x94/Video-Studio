// con-vat.js - con vat goc nghieng cho bo hq: cho, meo, ga, vit, heo, trau, bo. Cung net voi nhan vat (vien dam, khoi sang toi).
// Goc (0,0) = tren mat dat, giua than. Ve huong sang phai; st.face < 0 thi lat guong. Nap sau e.js, chars.js, nghieng.js.
// Ty le, nhip va sai chon theo mat (khong phai so do). Thu tu dat chan cua thu bon chan la di bo thu tu ben
// (sau trai, truoc trai, sau phai, truoc phai); chim giu dau dung roi phong toi (references/con-vat.md).
'use strict';

// sai = quang duong than di trong mot chu ky; tru = phan chu ky mot ban chan cham dat; nhip = chu ky moi giay
// thu: than [x, y tam, rx, ry]; chan [x truoc, x sau, dai, be tren, be duoi]; dau [x, y, r]; chim: them `chim`
const VAT_MAU = {
  cho:     { loai: 'thu', mau: '#d9913f', bung: '#fbe8c8', than: [0, -78, 66, 40], chan: [40, -40, 54, 27, 21], dau: [66, -142, 50], sai: 96, tru: .62, nhip: 1.7, tai: 'cup', mom: 'cho', duoi: 'cong' },
  'cho-con': { loai: 'thu', mau: '#e8b25e', bung: '#fff2da', than: [0, -50, 42, 28], chan: [24, -24, 32, 20, 17], dau: [38, -96, 40], sai: 56, tru: .62, nhip: 2.2, tai: 'cup', mom: 'cho', duoi: 'cong' },
  meo:     { loai: 'thu', mau: '#e39a4a', bung: '#fff0d8', soc: '#a8602a', than: [0, -64, 56, 32], chan: [34, -34, 46, 19, 16], dau: [56, -116, 44], sai: 80, tru: .62, nhip: 1.8, tai: 'nhon', mom: 'meo', duoi: 'dai' },
  heo:     { loai: 'thu', mau: '#f2a9a8', bung: '#ffd3cc', mong: '#8a4a52', than: [0, -92, 92, 60], chan: [52, -54, 46, 32, 25], dau: [92, -128, 52], sai: 84, tru: .66, nhip: 1.3, tai: 'la', mom: 'heo', duoi: 'xoan' },
  trau:    { loai: 'thu', mau: '#6a6678', bung: '#8d8898', mong: '#2e2a36', sung: '#d8ccb0', than: [-8, -176, 142, 84], chan: [88, -100, 112, 46, 32], dau: [160, -232, 66], sai: 170, tru: .66, nhip: .85, tai: 'ngang', mom: 'bo', duoi: 'chom', co: 1 },
  bo:      { loai: 'thu', mau: '#c8793c', bung: '#f0cfa0', mong: '#4a2c1c', sung: '#efe4c8', than: [-8, -176, 130, 76], chan: [80, -92, 120, 40, 27], dau: [146, -244, 60], sai: 170, tru: .66, nhip: .9, tai: 'ngang', mom: 'bo', duoi: 'chom', co: 1 },
  'ga-trong': { loai: 'chim', mau: '#c2521f', canh: '#8f2f16', duoi: '#1f5a48', co: '#f0a02c', than: [-4.2, -72.2, 38.2, 30.8], chan: [6.4, -10.6, 42.5], dau: [36.1, -129.6, 23.4], sai: 65.9, tru: .62, nhip: 1.8, mao: 21.2, nhap: 1 },
  'ga-mai':   { loai: 'chim', mau: '#c98a4a', canh: '#a96a34', duoi: '#8a4e24', than: [-5, -65, 45, 33.8], chan: [7.5, -12.5, 35], dau: [37.5, -115, 25], sai: 60, tru: .62, nhip: 2, mao: 12.5, nhap: 1 },
  'ga-con':   { loai: 'chim', mau: '#ffd84a', canh: '#f5c22c', than: [-2.5, -32.5, 26.2, 22.5], chan: [5, -7.5, 13.8], dau: [15, -60, 21.2], sai: 30, tru: .6, nhip: 3, mao: 0, nhap: 1 },
  vit:        { loai: 'chim', mau: '#f7f3ea', canh: '#e4ddcc', duoi: '#f7f3ea', mo: '#f29a2e', than: [-7.5, -57.5, 57.5, 35], chan: [5, -15, 27.5], dau: [42.5, -125, 27.5], sai: 55, tru: .65, nhip: 1.8, mao: 0, mo_det: 1 },
  'vit-con':  { loai: 'chim', mau: '#ffe05a', canh: '#f5c830', mo: '#f29a2e', than: [-2.5, -30, 30, 21.2], chan: [2.5, -8.8, 12.5], dau: [20, -60, 21.2], sai: 30, tru: .65, nhip: 2.8, mao: 0, mo_det: 1 }
};
const _MAT_DEN = '#2a1420';

function CON_VAT(ten, o = {}) {
  const m = VAT_MAU[ten]; if (!m) throw new Error(`CON_VAT: khong co "${ten}" (co: ${Object.keys(VAT_MAU).join(', ')})`);
  return { ten, seed: 1, ...m, ...o };
}
// quang duong than di trong mot chu ky; truyen lam stride cho diBo thi chan khong truot
function buocVat(v) { return v.sai; }
function giayVat(v, quang, s = 1) { return Math.abs(quang) / (v.sai * s) / v.nhip; }
// di tu xa den xb trong [ta, tb]: tra san x, walk, buoc, face, s cho conVat. s = co cua con vat: sai buoc theo co, khong thi chan truot
function diVat(v, t, ta, tb, xa, xb, s = 1) {
  const L = Math.abs(xb - xa), r = Math.min(.3, (tb - ta) / 3), e = clamp(t - ta, 0, tb - ta), T = tb - ta, toc = L / (T - r);
  const d = e < r ? toc * e * e / (2 * r) : e > T - r ? L - toc * (T - e) ** 2 / (2 * r) : toc * (e - r / 2), di = t > ta && t < tb;
  // walk co ca khi dung yen: chan giu nguyen cho dang dat, chi do nhac chan (buoc) tang giam, nen khong truot
  return { x: xa + d * Math.sign(xb - xa), walk: d / (v.sai * s), buoc: di ? sm(clamp(Math.min(e, T - e) / r)) : 0, face: xb >= xa ? 1 : -1, s };
}

// ban chan theo pha p (0 = vua cham dat phia truoc): [x, do nhac]. S = quang duong khi chan cham dat
function _banChanVat(p, S, tru, cao) {
  if (p < tru) return [S / 2 - S * p / tru, 0];
  const u = (p - tru) / (1 - tru); return [lerp(-S / 2, S / 2, sm(u)), Math.sin(Math.PI * u) * cao];
}
// moi diem dat cua dang tai thoi diem st: veConVat ve theo day, tools/kiem_chibi25d_hq.js do theo day
function dangVat(v, st) {
  const t = st.t || 0, chim = v.loai === 'chim', pose = st.pose || 'dung', walk = pose === 'dung' || pose === 'an' ? st.walk : null;
  if (!['dung', 'ngoi', 'nam', 'an'].includes(pose)) throw new Error(`st.pose: khong co "${pose}" (co: dung, ngoi, nam, an)`);
  const w = walk == null ? null : ((walk % 1) + 1) % 1, k = w == null ? 0 : clamp(st.buoc ?? 1, 0, 1), S = v.sai * v.tru;
  const [bx, by, rx, ry] = v.than, dai = v.chan[2];
  const tho = Math.sin(t * 2.6 + v.seed * 2) * (pose === 'nam' ? 2 : 1.2);
  const nhun = w == null ? 0 : Math.abs(Math.sin(w * TAU * (chim ? 1 : 1))) * dai * .06 * k;
  const chan = [];
  if (chim) {
    for (const [i, gan] of [[0, false], [1, true]]) {
      const goc = gan ? v.chan[0] : v.chan[1], [px, up] = w == null ? [0, 0] : _banChanVat((w + i * .5) % 1, S, v.tru, dai * .4);
      const cao = -(by + ry * .6), dich = [goc + px, -up * k], be = Math.max(3.5, rx * .13);
      chan.push({ gan, goc: [goc, -cao], dich, bend: 1, dai: Math.max((cao - be * .5) / 2 * 1.08, Math.hypot(dich[0] - goc, dich[1] - be * .5 + cao) / 2 + .3) });
    }
  } else {
    // thu tu ben: sau xa 0, truoc xa .25, sau gan .5, truoc gan .75
    for (const [gan, truoc, tre] of [[false, false, 0], [false, true, .25], [true, false, .5], [true, true, .75]]) {
      const goc = v.chan[truoc ? 0 : 1] + (gan ? 0 : -v.chan[3] * .55), [px, up] = w == null ? [0, 0] : _banChanVat((w + 1 - tre) % 1, S, v.tru, dai * (v.co ? .15 : .26));
      // hai dot chan dai gan bang quang dung nen khop chi cong nhe; khi buoc xa thi dot dai them cho chan toi duoc dat
      const cao = dai + v.chan[3] * .2, dot = (cao - v.chan[4] * .36) / 2 * (truoc ? 1.012 : 1.045), dich = [goc + px, -up * k];
      chan.push({ gan, truoc, goc: [goc, -cao], dich, bend: truoc ? -1 : 1, dai: Math.max(dot, Math.hypot(dich[0] - goc, dich[1] - v.chan[4] * .36 + cao) / 2 + .3) });
    }
  }
  // than va dau theo tu the
  let than = [bx, by + nhun + tho, rx, ry, 0], dau = [v.dau[0], v.dau[1] + nhun + tho];
  const an = st.cui ?? (pose === 'an' ? 1 : 0);
  if (pose === 'nam' || (chim && pose === 'ngoi')) { const ha = -(by + ry) + (chim ? 0 : 4); than = [bx, by + ha + tho, rx * 1.04, ry, 0]; dau = [dau[0], v.dau[1] + ha * .85 + tho]; }
  if (pose === 'ngoi' && !chim) { than = [bx - rx * .12, by + dai * .34 + tho, rx * .92, ry, -.62]; dau = [v.dau[0] - rx * .2, v.dau[1] - dai * .12 + tho]; }
  if (an > 0) {
    const mo = chim ? Math.max(0, Math.sin(t * 7 + v.seed)) ** 2 : .5 + .5 * Math.sin(t * 2.2 + v.seed);
    const dich = [v.dau[0] + v.dau[2] * (chim ? .5 : .35), -v.dau[2] * (chim ? (v.mo_det ? 1.85 : 1.35) : 1.05) - mo * v.dau[2] * (chim ? -.35 : .06)];
    dau = [lerp(dau[0], dich[0], an), lerp(dau[1], dich[1], an)];
    if (chim) than[4] += .22 * an;
  }
  // chim nhap dau: giu yen so voi mat dat roi phong toi, hai lan moi chu ky (moi buoc mot lan)
  let nhap = 0;
  if (chim && v.nhap && w != null) { const u = (w * 2) % 1, h = .65, D = v.sai / 2 * h; nhap = (u < h ? D / 2 - D * u / h : lerp(-D / 2, D / 2, sm((u - h) / (1 - h)))) * k; dau[0] += nhap; }
  const lac = chim && v.mo_det && w != null ? Math.sin(w * TAU) * .09 * k : 0; than[4] += lac;
  return { t, w, k, S, pose, chim, than, dau, chan, an, lac, huong: (st.face || 0) < 0 ? -1 : 1 };
}
// tam dau (toa do con vat) de dat bong thoai, tim, giot nuoc mat
function dauVat(v, st) { const d = dangVat(v, st); return [d.dau[0] * d.huong, d.dau[1]]; }

const _mauKhoi = (g, x, y, rx, ry, col) => rg(g, x - rx * .3, y - ry * .5, Math.min(rx, ry) * .1, Math.max(rx, ry) * 1.3, [[0, sang(col, .22)], [.55, col], [1, toi(col, .24)]]);
function _khoi(g, x, y, rx, ry, col, rot = 0, w = 5) { E(g, x, y, rx, ry, _mauKhoi(g, x, y, rx, ry, col), rot); St(g, w, toi(col, .6)); }
function _matVatCanh(g, v, x, y, r, st, t) {
  const mood = st.mood || 'n', ph = (t + v.seed * 1.7) % 3.6, nham = mood === 'ngu' || ph < .13 || st.blink === 1;
  if (mood === 'vui') curve(g, x - r, y + r * .25, x, y - r, x + r, y + r * .25, r * .42, _MAT_DEN);
  else if (nham) curve(g, x - r, y, x, y + r * .7, x + r, y, r * .4, _MAT_DEN);
  else {
    if (mood === 'so') { E(g, x, y, r * 1.35, r * 1.45, '#ffffff'); St(g, r * .25, _MAT_DEN); E(g, x + r * .15, y, r * .6, r * .7, _MAT_DEN); }
    else E(g, x, y, r * .86, r * 1.05, _MAT_DEN);
    E(g, x + r * .22, y - r * .38, r * .34, r * .34, '#ffffff');
  }
  if (mood === 'gian') line(g, [[x - r * 1.2, y - r * 1.9], [x + r * 1.1, y - r * 1.15]], r * .42, _MAT_DEN);
  if (mood === 'buon') line(g, [[x - r * 1.2, y - r * 1.15], [x + r * 1.1, y - r * 1.9]], r * .38, _MAT_DEN);
}
function _chanThu(g, v, c, nen) {
  const [, , , w0, w1] = v.chan, col = c.gan ? nen || v.mau : toi(v.mau, .16), e = toi(v.mau, .6), dai = c.dai;
  const [goi, co] = ik(c.goc[0], c.goc[1], c.dich[0], c.dich[1] - w1 * .36, dai, dai, c.bend);
  ongThuon(g, duongTay(c.goc, goi, co), w0, w1, col, e, 0, 1, true);
  if (v.mong) { R(g, co[0] - w1 * .56, co[1] - w1 * .12, w1 * 1.18, w1 * .52, [w1 * .16, w1 * .16, w1 * .1, w1 * .1], c.gan ? v.mong : toi(v.mong, .2)); St(g, 4, e); }
  else _khoi(g, co[0] + w1 * .14, co[1] + w1 * .06, w1 * .66, w1 * .4, c.gan ? sang(v.mau, .25) : toi(v.mau, .16), 0, 4);
}
function _duoiThu(g, v, x, y, t, st) {
  const e = toi(v.mau, .6), vay = st.vay ?? (st.mood === 'vui' ? 1 : .25), l = Math.sin(t * (4 + 9 * vay) + v.seed) * (5 + 14 * vay), s = v.than[3] / 40;
  if (v.duoi === 'xoan') { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 36, y - 6 + l * .2, x - 34, y - 34, x - 16, y - 24); g.bezierCurveTo(x - 6, y - 14, x - 30, y - 6, x - 36, y - 26 + l * .3); St(g, 10, e); St(g, 5, v.mau); return; }
  if (v.duoi === 'chom') { const ex = x - 26 * s + l * .5, ey = Math.min(y + 74 * s, -16 * s); curve(g, x, y, x - 36 * s, y + 10, ex, ey, 11, e); curve(g, x, y, x - 36 * s, y + 10, ex, ey, 6, v.mau); _khoi(g, ex, ey + 10, 9 * s, 16 * s, v.mong, .2, 3); return; }
  const dai = v.duoi === 'dai', cx = x - (dai ? 54 : 34) * s, cy = y - (dai ? 6 : 26) * s, ex = x - (dai ? 36 : 14) * s + l, ey = y - (dai ? 74 : 52) * s;
  const be = (dai ? 17 : 22) * s;
  curve(g, x, y, cx, cy, ex, ey, be + 9, e); curve(g, x, y, cx, cy, ex, ey, be, v.mau);
  E(g, ex, ey, be * .5, be * .5, v.soc || v.bung);
}
function _dauThu(g, v, d, st) {
  const [, , r] = v.dau, t = d.t, e = toi(v.mau, .6), keu = st.talk || 0, vay = Math.sin(t * 2.1 + v.seed) * .03;
  g.save(); g.translate(d.dau[0], d.dau[1]); g.rotate((st.nod || 0) * .3 + (st.tilt || 0) + d.an * .42 + vay);
  const tai = (gan) => {
    const x = gan ? -r * .5 : r * .28, c = gan ? v.mau : toi(v.mau, .2);
    if (v.tai === 'nhon') { g.beginPath(); g.moveTo(x - r * .4, -r * .55); g.quadraticCurveTo(x - r * .3, -r * 1.3, x - r * .06, -r * 1.36); g.quadraticCurveTo(x + r * .34, -r * 1.02, x + r * .42, -r * .66); g.closePath(); g.fillStyle = c; g.fill(); St(g, 4.5, e); P(g, [[x - r * .2, -r * .72], [x - r * .07, -r * 1.14], [x + r * .2, -r * .76]], '#f09aa4'); }
    else if (v.tai === 'cup' && gan) { g.save(); g.translate(x, -r * .62); g.rotate(.34 + Math.sin(t * 3 + v.seed) * .05); _khoi(g, -r * .06, r * .42, r * .3, r * .56, toi(v.mau, .2)); g.restore(); }
    else if (v.tai === 'cup') _khoi(g, r * .06, -r * .84, r * .26, r * .3, toi(v.mau, .24), -.2);
    else if (v.tai === 'la') { g.beginPath(); g.moveTo(x - r * .34, -r * .66); g.quadraticCurveTo(x - r * .2, -r * 1.34, x + r * .42, -r * 1.16); g.quadraticCurveTo(x + r * .5, -r * .82, x + r * .24, -r * .72); g.closePath(); g.fillStyle = c; g.fill(); St(g, 4.5, e); }
    else if (v.tai === 'ngang') _khoi(g, gan ? -r * .78 : r * .1, -r * .44 + Math.sin(t * 2.3 + v.seed) * 2, r * .42, r * .2, c, gan ? -.25 : -.5);
  };
  const sung = gan => { // sung thon dan tu chan toi mui: trau cong rong ra sau, bo ngan va cong len
    if (!v.sung) return; const trau = v.ten === 'trau';
    const [a, b, c, w] = trau ? (gan ? [[-r * .08, -r * .66], [-r * .7, -r * 1.56], [-r * 1.52, -r * 1.08], r * .4] : [[r * .34, -r * .7], [r * .26, -r * 1.6], [-r * .5, -r * 1.52], r * .32])
      : (gan ? [[-r * .1, -r * .72], [-r * .62, -r * .92], [-r * .48, -r * 1.34], r * .34] : [[r * .34, -r * .72], [r * .74, -r * .9], [r * .66, -r * 1.28], r * .28]);
    g.beginPath(); g.moveTo(a[0] - w / 2, a[1]); g.quadraticCurveTo(b[0] - w * .25, b[1] - w * .3, c[0], c[1]); g.quadraticCurveTo(b[0] + w * .25, b[1] + w * .4, a[0] + w / 2, a[1] + w * .1); g.closePath();
    g.fillStyle = gan ? v.sung : toi(v.sung, .2); g.fill(); St(g, 4.5, toi(v.sung, .62));
  };
  tai(false); sung(false);
  _khoi(g, 0, 0, r, r * .92, v.mau);
  if (v.soc) for (const q of [-.3, 0, .3]) curve(g, r * q, -r * .9, r * (q - .02), -r * .72, r * (q - .06), -r * .56, r * .09, v.soc);
  // mom
  const ha = keu * r * .26;
  const mieng = (x, y, w) => { if (keu > .12) { E(g, x, y + ha * .5, w * .7, ha * .6 + 2, '#7a2740'); St(g, 3.5, e); E(g, x, y + ha * .75, w * .42, ha * .25, '#f07a88'); } else curve(g, x - w, y - 2, x, y + w * .7, x + w, y - 3, 3.6, e); };
  if (v.mom === 'cho') { _khoi(g, r * .66, r * .3, r * .56, r * .4, v.bung, 0, 4.5); mieng(r * .68, r * .46, r * .26); E(g, r * 1.1, r * .12, r * .2, r * .16, _MAT_DEN); E(g, r * 1.05, r * .06, r * .06, r * .045, '#ffffff'); }
  if (v.mom === 'meo') { E(g, r * .56, r * .34, r * .42, r * .3, v.bung); P(g, [[r * .7, r * .1], [r * .98, r * .1], [r * .84, r * .25]], '#e8707c'); mieng(r * .76, r * .4, r * .18); for (const k of [-1, 0, 1]) line(g, [[r * .9, r * (.3 + k * .11)], [r * 1.5, r * (.24 + k * .24) + Math.sin(t * 3 + k) * 2]], 2.4, rgba('#6a4434', .8)); }
  if (v.mom === 'heo') { mieng(r * .58, r * .56, r * .26); _khoi(g, r * .94, r * .18, r * .3, r * .4, sang(v.mau, .1), -.1, 5); for (const k of [-1, 1]) E(g, r * (.92 + k * .09), r * .2, r * .055, r * .11, toi(v.mau, .55)); }
  if (v.mom === 'bo') { _khoi(g, r * .6, r * .46, r * .66, r * .46, v.bung, .12, 5); for (const k of [0, 1]) E(g, r * (.86 + k * .24), r * (.32 + k * .1), r * .07, r * .09, _MAT_DEN); mieng(r * .72, r * .7, r * .24); }
  const mx = v.mom === 'bo' ? r * .2 : v.mom === 'heo' ? r * .34 : r * .42, my = -r * .18;
  _matVatCanh(g, v, mx, my, r * .14, st, t);
  if (v.mom !== 'bo') _matVatCanh(g, v, mx + r * .46, my - r * .02, r * .11, st, t);
  E(g, mx - r * .14, my + r * .42, r * .19, r * .11, rgba('#ff5f7a', st.mood === 'vui' ? .5 : .28));
  tai(true); sung(true);
  g.restore();
}
function _veThu(g, v, d, st) {
  const [x, y, rx, ry, rot] = d.than, e = toi(v.mau, .6), dai = v.chan[2], w0 = v.chan[3], nam = d.pose === 'nam', ngoi = d.pose === 'ngoi';
  const cuoi = (gan) => d.chan.filter(c => c.gan === gan);
  if (!nam) for (const c of cuoi(false)) if (!ngoi || c.truoc) _chanThu(g, v, c);
  const nen = _mauKhoi(g, x, y, rx, ry, v.mau);
  const duoiGoc = [x - Math.cos(rot) * rx * .9, y - Math.sin(rot) * rx * .9 - ry * .2];
  if (nam || ngoi) duoiGoc[1] = Math.min(duoiGoc[1], -ry * .5);
  _duoiThu(g, v, duoiGoc[0], duoiGoc[1], d.t, st);
  // co: noi than voi dau
  const vai = [x + Math.cos(rot) * rx * .52, y + Math.sin(rot) * rx * .52 - ry * .15], co = [d.dau[0] - v.dau[2] * .3, d.dau[1] + v.dau[2] * .2];
  const be = v.co ? ry * .92 : Math.min(ry * 1.25, v.dau[2] * 1.05);
  line(g, [vai, co], be + 10, e);
  _khoi(g, x, y, rx, ry, v.mau, rot);
  line(g, [vai, co], be, nen);
  g.save(); g.beginPath(); g.ellipse(x, y, rx - 3, ry - 3, rot, 0, TAU); g.clip();
  E(g, x + Math.cos(rot) * rx * .18, y + ry * .78, rx * .72, ry * .5, v.bung, rot);
  if (v.soc) for (let i = -2; i <= 1; i++) curve(g, x + i * rx * .3, y - ry * 1.1, x + i * rx * .3 + rx * .06, y - ry * .5, x + i * rx * .3 - rx * .04, y - ry * .18, ry * .2, v.soc);
  g.restore();
  if (ngoi) { // dui sau gap, ban chan sau dat truoc dui
    for (const [dx, c] of [[-rx * .2, toi(v.mau, .16)], [0, v.mau]]) { const hx = v.chan[1] + rx * .22 + dx; _khoi(g, hx, -dai * .5, dai * .56, dai * .5, c, -.3); _khoi(g, hx + dai * .34, -w0 * .26, w0 * .68, w0 * .3, sang(c, .2), 0, 4); }
    for (const c of cuoi(true)) if (c.truoc) _chanThu(g, v, c, nen);
  } else if (nam) { // chan gap duoi than, chi lo ban chan
    for (const [i, c] of d.chan.entries()) { const px = c.truoc ? v.chan[0] + rx * .2 + (c.gan ? 6 : -10) : v.chan[1] + (c.gan ? 6 : -12); _khoi(g, px, -w0 * .28, w0 * (c.truoc ? .82 : .66), w0 * .3, c.gan ? (v.mong && c.truoc ? v.mau : sang(v.mau, .2)) : toi(v.mau, .16), 0, 4); }
  } else for (const c of cuoi(true)) _chanThu(g, v, c, nen);
  _dauThu(g, v, d, st);
}
function _chanChim(g, v, c) {
  const col = '#e59a2c', e = '#8a5414', be = Math.max(3.5, v.than[2] * .13), dai = c.dai;
  const [goi, co] = ik(c.goc[0], c.goc[1], c.dich[0], c.dich[1] - be * .5, dai, dai, c.bend);
  line(g, [c.goc, goi, co], be + 4, e); line(g, [c.goc, goi, co], be, c.gan ? col : toi(col, .15));
  if (v.mo_det) { P(g, [[co[0] - be, co[1] - 2], [co[0] + be * 3.4, co[1] + be * .5], [co[0] - be * .6, co[1] + be * .6]], col); St(g, 3.5, e); }
  else for (const [dx, dy] of [[2.8, .5], [1.8, -.4], [-1.6, .4]]) { line(g, [co, [co[0] + be * dx, co[1] + be * dy]], be * .66 + 3, e); line(g, [co, [co[0] + be * dx, co[1] + be * dy]], be * .66, col); }
}
function _veChim(g, v, d, st) {
  const [x, y, rx, ry, rot] = d.than, e = toi(v.mau, .55), [, , r] = v.dau, t = d.t, nam = d.pose === 'nam', ngoi = d.pose === 'ngoi';
  if (!nam && !ngoi) _chanChim(g, v, d.chan[0]);
  const P_ = (px, py) => [x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)];
  // duoi
  if (v.duoi) {
    if (v.ten === 'ga-trong') for (const [i, c] of [[0, v.duoi], [1, toi(v.duoi, .25)], [2, v.canh]]) { const [ax, ay] = P_(-rx * .7, -ry * .3), lac = Math.sin(t * 2.4 + i) * 3; g.beginPath(); g.moveTo(ax, ay); g.bezierCurveTo(ax - rx * .5, ay - ry * (2.2 - i * .4), ax - rx * (1.5 - i * .1), ay - ry * (1.6 - i * .5) + lac, ax - rx * (1.2 - i * .12), ay + ry * (.1 + i * .3) + lac); g.bezierCurveTo(ax - rx * .9, ay - ry * (.7 - i * .2), ax - rx * .4, ay - ry * .5, ax, ay + ry * .4); g.closePath(); g.fillStyle = c; g.fill(); St(g, 4, toi(c, .5)); }
    else { g.beginPath(); g.moveTo(...P_(-rx * .6, -ry * .55)); g.quadraticCurveTo(...P_(-rx * 1.2, -ry * .8), ...P_(-rx * (v.mo_det ? 1.34 : 1.3), -ry * (v.mo_det ? .72 : 1.25))); g.quadraticCurveTo(...P_(-rx * 1.16, -ry * .1), ...P_(-rx * .7, ry * .35)); g.closePath(); g.fillStyle = v.duoi; g.fill(); St(g, 4, toi(v.duoi, .5)); }
  }
  // co
  const vai = P_(rx * .5, -ry * .25), be = v.mo_det ? r * .95 : r * 1.25, co = [d.dau[0] - r * .25, d.dau[1] + r * .35];
  const giua = [lerp(vai[0], co[0], .5) + (v.mo_det ? r * .4 : r * .15), lerp(vai[1], co[1], .5)];
  const veCo = (w, c) => curve(g, vai[0], vai[1], giua[0], giua[1], co[0], co[1], w, c);
  veCo(be + 8, e);
  _khoi(g, x, y, rx, ry, v.mau, rot, 4.5);
  veCo(be, v.co || _mauKhoi(g, x, y, rx, ry, v.mau));
  // canh
  const vo = st.vo ? Math.sin(t * 24) * .7 * st.vo : 0;
  g.save(); g.translate(...P_(rx * .12, -ry * .18)); g.rotate(rot + .08 + vo);
  g.beginPath(); g.moveTo(rx * .3, -ry * .2); g.bezierCurveTo(rx * .2, -ry * .62, -rx * .5, -ry * .5, -rx * .86, ry * .06); g.bezierCurveTo(-rx * .5, ry * .16, -rx * .5, ry * .5, -rx * .26, ry * .42); g.bezierCurveTo(-rx * .1, ry * .66, rx * .3, ry * .46, rx * .3, -ry * .2); g.closePath(); g.fillStyle = v.canh; g.fill(); St(g, 4, toi(v.canh, .5));
  curve(g, rx * .12, ry * .08, -rx * .2, ry * .12, -rx * .56, ry * .06, 3, rgba(toi(v.canh, .5), .7)); g.restore();
  if (nam || ngoi) { for (const q of [-.35, .25]) curve(g, x + rx * q - 8, -3, x + rx * q, 2, x + rx * q + 10, -3, 5, '#e59a2c'); }
  else _chanChim(g, v, d.chan[1]);
  // dau
  const keu = st.talk || 0, mo = v.mo || '#f2b02e';
  g.save(); g.translate(d.dau[0], d.dau[1]); g.rotate((st.nod || 0) * .3 + (st.tilt || 0) + d.an * .7);
  if (v.mao) for (const [dx, dy, s] of [[-.5, -.86, .72], [.05, -1.06, 1], [.55, -.86, .8]]) _khoi(g, r * dx, r * dy, v.mao * .36 * s, v.mao * .5 * s, '#e0392c', 0, 3.5);
  _khoi(g, 0, 0, r, r, v.co && !v.mo_det ? v.mau : v.mau, 0, 4.5);
  const ha = keu * r * .4;
  if (v.mo_det) { g.beginPath(); g.moveTo(r * .66, -r * .12); g.bezierCurveTo(r * 1.5, -r * .06, r * 2.0, r * .14, r * 1.94, r * .32); g.bezierCurveTo(r * 1.5, r * .46, r * 1.0, r * .42, r * .62, r * .36); g.closePath(); g.fillStyle = mo; g.fill(); St(g, 3.5, '#8a5414'); if (ha > 1) { P(g, [[r * .66, r * .4], [r * 1.66, r * .46 + ha], [r * .7, r * .6 + ha * .5]], toi(mo, .12)); St(g, 3, '#8a5414'); } else line(g, [[r * .72, r * .22], [r * 1.84, r * .26]], 2.6, '#8a5414'); E(g, r * 1.24, r * .03, r * .08, r * .05, '#8a5414'); }
  else { P(g, [[r * .76, -r * .2], [r * 1.66, r * .12 - ha * .3], [r * .8, r * .26]], mo); St(g, 3.5, '#8a5414'); if (ha > 1) { P(g, [[r * .8, r * .3], [r * 1.4, r * .34 + ha], [r * .7, r * .46]], toi(mo, .15)); St(g, 3, '#8a5414'); } if (v.mao) _khoi(g, r * .76, r * .66, v.mao * .24, v.mao * .42, '#e0392c', 0, 3); }
  _matVatCanh(g, v, r * .3, -r * .14, r * .2, st, t);
  E(g, r * .2, r * .34, r * .2, r * .12, rgba('#ff5f7a', .35));
  g.restore();
}
// ve con vat tai goc (0,0) = tren mat dat. st: t, walk, buoc, face, pose ('dung'|'ngoi'|'nam'|'an'), mood ('n'|'vui'|'ngu'|'so'|'gian'|'buon'),
// talk 0..1 (keu), vay 0..1 (vay duoi), vo 0..1 (vo canh), cui 0..1 (cui dau dan dan), nod, tilt, blink
function veConVat(g, v, st) {
  const d = dangVat(v, st);
  g.save(); g.scale(d.huong, 1); g.lineCap = 'round'; g.lineJoin = 'round';
  (d.chim ? _veChim : _veThu)(g, v, d, st);
  g.restore();
}
// dat con vat vao canh nhu actor: st.x, st.z, st.y, st.s; tra { head, s, sx, sy } theo man hinh
function conVat(g, C, v, st) {
  const X = st.x || 0, Z = st.z || 0, Y = st.y || 0;
  if (F + Z - C.cz < 60) return { head: [0, 0], s: 0, sx: 0, sy: 0 };
  if (!st.noShadow) bong(g, C, X, Z, v.than[2] * .9 * (st.s || 1), .4);
  const [sx, sy, s0] = proj(C, X, Y, Z), s = s0 * (st.s || 1), [hx, hy] = dauVat(v, st);
  g.save(); g.translate(sx, sy); g.scale(s, s); veConVat(g, v, st); g.restore();
  return { head: [sx + hx * s, sy + hy * s], s, sx, sy };
}
