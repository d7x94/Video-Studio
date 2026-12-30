// xe.js - phuong tien goc nghieng cho bo hq: xe dap, xe may, xich lo, xe trau keo, xe day hang, xuong, o to, xe khach, xe tai.
// Goc (0,0) = tren mat dat (xuong: mat nuoc), giua xe. Ve huong sang phai; st.face < 0 thi lat guong.
// Nguoi ngoi tren xe ve bang chinh dang nghieng (st.cuoi, st.tayDen cua nghieng.js) nen chan dat dung ban dap, tay nam dung ghi dong.
// Kich thuoc va toc do chon theo mat (references/phuong-tien.md). Nap sau e.js, chars.js, nghieng.js, con-vat.js.
'use strict';

// rong = nua be ngang (bong); co: xe nguoi lai dap/day thi co theo nguoi (tre em di xe nho); toc = don vi moi giay
const XE_MAU = {
  'xe-dap':   { rong: 180, co: 'nguoi', toc: 260, r: 62, mau: '#3f7fc0' },
  'xe-may':   { rong: 190, co: 'nguoi', toc: 460, r: 54, mau: '#c8403a' },
  'xich-lo':  { rong: 210, co: 1, toc: 180, r: 62, mau: '#2f8f6a' },
  'xe-trau':  { rong: 260, co: 1, toc: 110, r: 92, mau: '#a5713f', con: 'trau' },
  'xe-day':   { rong: 130, co: 'nguoi', toc: 0, r: 40, mau: '#e0a94a', day: 1 },
  xuong:      { rong: 0, co: 1, toc: 130, r: 0, mau: '#8a5a34', nuoc: 1 },
  'o-to':     { rong: 300, co: 1.35, toc: 600, r: 60, mau: '#4a86c8', kin: 1 },
  'xe-khach': { rong: 540, co: 1.25, toc: 480, r: 74, mau: '#e8a23a', kin: 1 },
  'xe-tai':   { rong: 340, co: 1.32, toc: 420, r: 68, mau: '#3f9a7a', kin: 1 }
};
const _XE_DEN = '#2b2a33', _XE_SAT = '#aab2c2';

function XE(ten, o = {}) {
  const m = XE_MAU[ten]; if (!m) throw new Error(`XE: khong co "${ten}" (co: ${Object.keys(XE_MAU).join(', ')})`);
  return { ten, ...m, ...o };
}
// ty le xe theo nguoi lai (ch = NGUOI(...) hoac bo trong)
const coXe = (v, ch) => v.co === 'nguoi' ? (ch ? -NG[ch.age].hip / 196 : 1) : v.co;

// di tu xa den xb trong [ta, tb]: tra san x, quang (de quay banh, ban dap), face, buoc, chong (0..1, chong chan khi dung).
// Xe day thi truyen nguoi day `ch`: chan nguoi theo diNghieng. co = st.s cua xe: quang va buoc chan tinh theo co do, khong thi banh va chan truot.
function diXe(v, t, ta, tb, xa, xb, ch, co = 1) {
  if (co !== 1) { const b = diXe(v, t, ta, tb, xa / co, xb / co, ch); return { ...b, x: b.x * co, s: co }; }
  if (v.day && ch) { const b = diNghieng(ch, t, ta, tb, xa, xb); return { ...b, quang: Math.abs(b.x - xa) }; }
  const L = Math.abs(xb - xa), r = Math.min(.6, (tb - ta) / 3), T = tb - ta, e = clamp(t - ta, 0, T), s = L / (T - r);
  const d = e < r ? s * e * e / (2 * r) : e > T - r ? L - s * (T - e) ** 2 / (2 * r) : s * (e - r / 2), buoc = t > ta && t < tb ? sm(clamp(Math.min(e, T - e) / r)) : 0;
  return { x: xa + d * Math.sign(xb - xa), quang: d, buoc, chong: 1 - buoc, face: xb >= xa ? 1 : -1 };
}
// so giay de di het quang duong theo toc mac dinh cua xe
function giayXe(v, quang) { return Math.abs(quang) / (v.toc || 150); }

// truc giua va goc ban dap: dung chung cho net ve va ban chan nguoi lai, nen khong lech nhau
const _TRUC = { 'xe-dap': [-10, -62], 'xich-lo': [-112, -82] };
const _caoCheo = ch => -236 * (ch ? -NG[ch.age].hip : 196) / 196; // tay cheo xuong: cao theo nguoi, mai cheo ve theo cung so nay
const _gocDap = (v, q, co) => q / (v.r * co * 2) + .6;

// ---------- cho ngoi ----------
// vai: 'lai' | 'sau' (i = thu tu). Tra { cuoi, tayDen } theo don vi nhan vat (huong sang phai)
function ngoiXe(v, ch, st, vai, i = 0, co = coXe(v, ch)) {
  const N = NG[ch.age], H = -N.hip, ah = ch.D.foot * 1.72 * .26 + 4, chan = H - ah, q = st.quang || 0, t = st.t || 0;
  const k = p => [p[0] * co, p[1] * co], lai = vai === 'lai';
  const ngoi = (hong, nga, gan, xa, tay, pitch) => ({ cuoi: { hong, nga, chan: { gan, xa: xa || [gan[0] - 14, gan[1]] }, pitch }, tayDen: tay && { gan: tay, xa: [tay[0] + 6, tay[1] - 4] } });
  const thong = (hong, dx, dai) => [hong[0] + dx, hong[1] + chan * dai]; // chan buong
  if (v.ten === 'xe-dap' || (v.ten === 'xich-lo' && lai)) {
    if (lai) {
      const xl = v.ten === 'xich-lo', truc = _TRUC[v.ten], a = _gocDap(v, q, co);
      const chanDap = g => { const p = [truc[0] + 30 * Math.cos(a + g), truc[1] + 30 * Math.sin(a + g)]; return [p[0] * co - 7, p[1] * co - ah + 4]; };
      let gan = chanDap(0); const xa = chanDap(Math.PI);
      const hong = k(xl ? [-158, Math.max(-222, -62 - chan * .93)] : [-46, -188]); // xich lo khong co theo nguoi nen ha yen cho nguoi chan ngan
      if (!xl && st.chong) gan = [lerp(gan[0], hong[0] + 30 * co, st.chong), lerp(gan[1], -ah, st.chong)];
      return ngoi(hong, xl ? .3 : .34, gan, xa, k(xl ? [-64, -262] : [76, -234]));
    }
    const tam = N.a + N.b, hong = [-56 * co - tam * .7, -150 * co]; // nguoi nho thi ngoi sat hon cho tay om toi
    return ngoi(hong, .06, thong(hong, 30 * co, .62), null, [hong[0] + tam * .75, hong[1] + (N.sy - N.hip) * .5]);
  }
  if (v.ten === 'xe-may') {
    if (lai) {
      const hong = k([-28, -170]); let gan = [42 * co, -62 * co - ah];
      if (st.chong) gan = [lerp(gan[0], hong[0] + 40 * co, st.chong), lerp(gan[1], -ah, st.chong)];
      return ngoi(hong, .18, gan, [40 * co, -62 * co - ah], k([78, -236]));
    }
    const tam = N.a + N.b, hong = [-48 * co - tam * .8, -172 * co];
    return ngoi(hong, .08, thong(hong, 44 * co, Math.min(.72, 92 / chan)), null, [hong[0] + tam * .75, hong[1] + (N.sy - N.hip) * .5]);
  }
  if (v.ten === 'xich-lo') { const hong = [62 - i * 40, -122]; return ngoi(hong, -.06, [hong[0] + chan * .72, Math.min(-48 - ah, hong[1] + chan * .5)], null, null); }
  if (v.ten === 'xe-trau') {
    if (lai) { const hong = [-8, -168]; return ngoi(hong, .08, thong(hong, chan * .4, .64), null, [62, -224]); }
    const hong = [-168 - i * 112, -158]; return ngoi(hong, -.04, [hong[0] + chan * .6, -150], null, null);
  }
  if (v.ten === 'xuong') {
    const bob = bobXe(v, t);
    if (lai) {
      const p = ((q / 150 + t * (st.cheo ?? 0)) % 1) * TAU, hong = [-178 + 8 * Math.sin(p), N.hip - 16 + bob], tay = [-112 + 30 * Math.sin(p), _caoCheo(ch) + 10 * Math.cos(p) + bob];
      return ngoi(hong, .14 + .1 * Math.sin(p), [-150, -22 - ah + bob], [-204, -22 - ah + bob], tay);
    }
    const hong = [46 + i * 122, -52 + bob]; return ngoi(hong, -.03, [hong[0] + chan * .72, -30 - ah + bob], null, null);
  }
  if (v.day) return {};
  // xe kin: chi thay dau va vai qua o cua, nen dat hong sao cho tam dau nam giua o cua
  const O = _CUA[v.ten], o = O[lai ? 0 : Math.min(O.length - 1, i + 1)].map(x => x * co), hy = o[1] + (o[3] - o[1]) * .5, hong = [(o[0] + o[2]) / 2 - 2, hy - N.hy + N.hip];
  return { ...ngoi(hong, .03, [hong[0] + chan * .7, hong[1] + chan * .6], null, lai ? [o[2] - 8, o[3] + 24] : null), o };
}
// o cua [x0, y0, x1, y1]; o dau tien la cho nguoi lai
const _CUA = {
  'o-to': [[10, -372, 176, -196], [-200, -372, -10, -196]],
  'xe-khach': [[300, -520, 488, -300], [72, -520, 272, -300], [-156, -520, 44, -300], [-384, -520, -184, -300]],
  'xe-tai': [[128, -390, 294, -196]]
};
const bobXe = (v, t) => v.nuoc ? 4 * Math.sin(t * 1.9) : 0;

// ---------- net ve ----------
function _banh(g, x, y, r, goc, day = 11, nan = 8) {
  E(g, x, y, r - day / 2, r - day / 2, null); St(g, day + 5, _XE_DEN); St(g, day, '#484654');
  E(g, x, y, r - day - 3, r - day - 3, null); St(g, 4, _XE_SAT);
  for (let i = 0; i < nan; i++) { const a = goc + i * TAU / nan; line(g, [[x, y], [x + Math.cos(a) * (r - day - 3), y + Math.sin(a) * (r - day - 3)]], 2.6, '#8a92a6'); }
  E(g, x, y, r * .14, r * .14, _XE_SAT); St(g, 4, _XE_DEN);
}
function _banhDac(g, x, y, r, goc) { // banh o to
  E(g, x, y, r, r, _XE_DEN); E(g, x, y, r * .6, r * .6, _XE_SAT); St(g, 4, '#555c6e');
  for (let i = 0; i < 5; i++) { const a = goc + i * TAU / 5; E(g, x + Math.cos(a) * r * .36, y + Math.sin(a) * r * .36, r * .1, r * .1, '#6a7286'); }
  E(g, x, y, r * .14, r * .14, '#e8ecf4');
}
const _ong = (g, pts, w, col) => { line(g, pts, w + 7, toi(col, .55)); line(g, pts, w, col); line(g, pts.map(p => [p[0], p[1] - w * .24]), w * .22, rgba('#ffffff', .35)); };
const _xeDaGiac = (g, pts, col, w = 5) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill(); St(g, w, toi(col, .55)); };
function _danDap(g, truc, a, gan) {
  const p = [truc[0] + 30 * Math.cos(a), truc[1] + 30 * Math.sin(a)];
  line(g, [truc, p], 14, _XE_DEN); line(g, [truc, p], 8, gan ? _XE_SAT : '#7a8194'); R(g, p[0] - 17, p[1] - 6, 34, 12, 5, _XE_DEN);
}

// lop: 'sau' (truoc khi ve nguoi), 'giua' (giua chan xa va chan gan), 'truoc' (sau nguoi)
const _VE_XE = {
  'xe-dap'(g, v, st, lop, a, ga) {
    const R_ = [-108, -62], F_ = [116, -62], truc = _TRUC['xe-dap'], c = v.mau;
    if (lop === 'sau') { _danDap(g, truc, a + Math.PI, false); return; }
    if (lop === 'giua') {
      _banh(g, ...R_, v.r, ga); _banh(g, ...F_, v.r, ga);
      for (const p of [R_, F_]) { g.beginPath(); g.arc(p[0], p[1], v.r + 10, Math.PI * 1.08, Math.PI * 1.86); St(g, 12, toi(c, .5)); St(g, 6, c); }
      _ong(g, [R_, truc, [-44, -164], R_], 9, c); _ong(g, [truc, [86, -168], [-40, -156]], 10, c); _ong(g, [[82, -186], [92, -150], F_], 10, c);
      _ong(g, [[82, -186], [76, -236]], 8, _XE_SAT); _ong(g, [[76, -236], [56, -238]], 8, _XE_SAT); R(g, 44, -246, 30, 17, 8, _XE_DEN);
      g.beginPath(); g.moveTo(-76, -176); g.quadraticCurveTo(-52, -188, -18, -172); g.quadraticCurveTo(-40, -158, -72, -162); g.closePath(); g.fillStyle = '#5a3a28'; g.fill(); St(g, 5, '#2a1810'); _ong(g, [[-44, -166], [-44, -156]], 8, _XE_SAT);
      R(g, -172, -142, 96, 10, 4, _XE_SAT); St(g, 4, _XE_DEN); line(g, [[-160, -134], R_], 6, _XE_DEN);
      E(g, truc[0], truc[1], 17, 17, _XE_SAT); St(g, 5, _XE_DEN);
      return;
    }
    _danDap(g, truc, a, true);
    if (v.gio !== false) { // gio truoc ghi dong
      _xeDaGiac(g, [[94, -214], [160, -214], [150, -168], [102, -168]], '#c99a52'); for (let x = 108; x < 152; x += 14) line(g, [[x, -212], [x - 2, -170]], 3, '#8a6a30');
    }
  },
  'xe-may'(g, v, st, lop, a, ga) {
    const c = v.mau, R_ = [-116, -54], F_ = [126, -54];
    if (lop === 'sau') { R(g, -10, -70, 82, 12, 5, _XE_DEN); return; }
    if (lop === 'giua') {
      _banh(g, ...R_, v.r, ga, 18, 6); _banh(g, ...F_, v.r, ga, 18, 6);
      _ong(g, [[-168, -40], [-60, -48]], 14, _XE_SAT);
      R(g, -62, -110, 92, 66, 22, '#8a92a6'); St(g, 5, _XE_DEN); E(g, -18, -76, 24, 24, _XE_SAT); St(g, 4, _XE_DEN);
      _ong(g, [[F_[0], F_[1]], [94, -168]], 14, _XE_SAT);
      return;
    }
    // vo xe: duoi, yem truoc, de chan, ghi dong
    _xeDaGiac(g, [[-182, -118], [-168, -150], [-6, -148], [20, -96], [10, -74], [-70, -82], [-86, -112]], c);
    curve(g, -164, -132, -90, -140, -20, -130, 6, rgba('#ffffff', .4));
    g.beginPath(); g.moveTo(-168, -152); g.quadraticCurveTo(-100, -178, -6, -160); g.quadraticCurveTo(10, -150, -4, -146); g.lineTo(-166, -146); g.closePath(); g.fillStyle = _XE_DEN; g.fill(); St(g, 4, '#15141a');
    _xeDaGiac(g, [[0, -96], [34, -74], [74, -74], [96, -186], [120, -184], [118, -92], [92, -58], [22, -56]], c);
    g.beginPath(); g.arc(F_[0], F_[1], v.r + 9, Math.PI * 1.1, Math.PI * 1.85); St(g, 17, toi(c, .55)); St(g, 10, c);
    _xeDaGiac(g, [[76, -228], [112, -226], [124, -194], [92, -184]], c); E(g, 120, -207, 9, 13, '#fff3c0'); St(g, 4, '#8a7430');
    _ong(g, [[92, -224], [76, -236]], 8, _XE_SAT); R(g, 58, -245, 30, 17, 8, _XE_DEN);
    R(g, -192, -140, 14, 20, 5, '#e8473a'); St(g, 3, '#701a14');
  },
  'xich-lo'(g, v, st, lop, a, ga) {
    const c = v.mau, sau = [-184, -66], truoc = [118, -58], truc = _TRUC['xich-lo'];
    if (lop === 'sau') { _danDap(g, truc, a + Math.PI, false); _banh(g, truoc[0] - 18, truoc[1] - 6, 56, ga); return; }
    if (lop === 'giua') {
      _banh(g, ...sau, 66, ga); _ong(g, [sau, truc, [-152, -200], sau], 9, c); _ong(g, [truc, [-4, -96]], 11, c);
      _ong(g, [[-152, -200], [-62, -186], [-12, -110]], 9, c); g.beginPath(); g.moveTo(-182, -214); g.quadraticCurveTo(-156, -224, -128, -208); g.quadraticCurveTo(-152, -196, -180, -200); g.closePath(); g.fillStyle = '#5a3a28'; g.fill(); St(g, 5, '#2a1810');
      _ong(g, [[-62, -186], [-64, -262]], 8, _XE_SAT); R(g, -80, -270, 30, 17, 8, _XE_DEN);
      _xeDaGiac(g, [[-8, -230], [22, -232], [40, -124], [0, -110]], toi(c, .15)); // lung ghe
      return;
    }
    _danDap(g, truc, a, true);
    _xeDaGiac(g, [[-4, -124], [104, -122], [112, -96], [-2, -96]], '#d8c49a'); // nem ghe
    _xeDaGiac(g, [[-10, -100], [116, -98], [184, -56], [190, -36], [0, -44]], c);
    curve(g, 4, -84, 90, -86, 150, -56, 7, rgba('#ffffff', .35));
    _banh(g, ...truoc, 58, ga);
    g.beginPath(); g.arc(truoc[0], truoc[1], 68, Math.PI * 1.1, Math.PI * 1.9); St(g, 16, toi(c, .55)); St(g, 9, c);
  },
  'xe-trau'(g, v, st, lop, a, ga, con) {
    const c = v.mau, wx = -118;
    if (lop === 'sau') {
      E(g, wx + 30, -92, 76, 76, null); St(g, 17, '#2f2c38');
      if (con) { g.save(); g.translate(290, 0); veConVat(g, con, { t: st.t, walk: (st.quang || 0) / con.sai, buoc: st.buoc || 0, seed: 2 }); g.restore(); }
      R(g, -336, -206, 350, 16, 6, toi(c, .25)); St(g, 4, toi(c, .6)); return;
    }
    if (lop === 'giua') { _ong(g, [[-10, -132], [150, -150], [352, -214]], 13, c); return; }
    // thanh xe truoc che hong va chan, banh go, day cuong
    _xeDaGiac(g, [[-342, -184], [6, -184], [6, -128], [-342, -128]], c);
    for (const y of [-165, -146]) line(g, [[-338, y], [2, y]], 4, rgba(toi(c, .5), .8)); for (const x of [-340, -226, -112, 2]) _ong(g, [[x, -204], [x, -126]], 9, toi(c, .12));
    _banh(g, wx, -v.r, v.r, ga, 20, 12);
    if (con) curve(g, 62, -224, 250, -160, 290 + con.dau[0] + 34, con.dau[1] + 30, 5, '#4a3424');
    curve(g, 310, -262, 344, -200, 376, -250, 15, '#3a2414'); curve(g, 310, -262, 344, -200, 376, -250, 8, '#b98a52'); // ach
  },
  'xe-day'(g, v, st, lop, a, ga) {
    if (lop !== 'truoc') return;
    const c = v.mau;
    _ong(g, [[76, -228], [112, -206], [122, -150]], 9, _XE_SAT); R(g, 62, -238, 30, 17, 8, _XE_DEN);
    _ong(g, [[132, -240], [132, -340]], 7, _XE_SAT); _ong(g, [[310, -240], [310, -340]], 7, _XE_SAT);
    R(g, 130, -318, 182, 82, 8, 'rgba(214,240,255,.55)'); St(g, 5, '#5a7a94');
    for (let i = 0; i < 5; i++) { E(g, 154 + i * 34, -258, 17, 13, '#e9b765'); St(g, 3.5, '#8a5a24'); if (i < 4) { E(g, 171 + i * 34, -276, 16, 12, '#efc47c'); St(g, 3.5, '#8a5a24'); } }
    g.beginPath(); g.moveTo(104, -334); g.lineTo(130, -380); g.lineTo(312, -380); g.lineTo(338, -334); g.closePath(); g.fillStyle = '#d8453a'; g.fill(); St(g, 5, '#701a14');
    for (let i = 0; i < 6; i++) E(g, 124 + i * 39, -334, 20, 12, i % 2 ? '#fff0d8' : '#d8453a');
    R(g, 116, -238, 212, 160, 16, c); St(g, 5.5, toi(c, .55)); R(g, 130, -216, 184, 62, 10, '#fff2d4'); St(g, 3.5, toi(c, .45));
    if (v.chu) { g.save(); g.translate(222, -185); g.scale((st.face || 0) < 0 ? -1 : 1, 1); chu(g, v.chu, 0, 0, 30, { fill: '#8a2a1c', lw: 0 }); g.restore(); }
    _banh(g, 166, -v.r, v.r, ga, 12, 6); _banh(g, 278, -v.r, v.r, ga, 12, 6);
  },
  xuong(g, v, st, lop) {
    const c = v.mau, t = st.t, bob = bobXe(v, t), p = (((st.quang || 0) / 150 + t * (st.cheo ?? 0)) % 1) * TAU;
    if (lop === 'sau') { g.save(); g.translate(0, bob); _xeDaGiac(g, [[-300, -92], [-200, -70], [230, -70], [318, -104], [250, -40], [-240, -40]], toi(c, .3)); g.restore(); return; }
    if (lop === 'giua') return;
    g.save(); g.translate(0, bob);
    // than xuong che chan
    g.beginPath(); g.moveTo(-318, -100); g.quadraticCurveTo(-230, -62, -120, -58); g.lineTo(160, -60); g.quadraticCurveTo(280, -68, 344, -122); g.quadraticCurveTo(300, -8, 190, 14); g.lineTo(-190, 14); g.quadraticCurveTo(-286, -6, -318, -100); g.closePath();
    g.fillStyle = lg(g, 0, -90, 0, 20, [sang(c, .12), c, toi(c, .25)]); g.fill(); St(g, 6, toi(c, .6));
    for (const y of [-38, -14]) curve(g, -268, y - 12, 0, y + 6, 290, y - 22, 3.5, rgba(toi(c, .55), .8));
    if (st.cheoVe !== false) { const tay = [-112 + 30 * Math.sin(p), _caoCheo(st.nguoiCheo) + 8 + 10 * Math.cos(p)], mai = [tay[0] - 168 - 36 * Math.sin(p), 18 - 10 * Math.max(0, Math.cos(p))];
      const tren = [tay[0] + (tay[0] - mai[0]) * .1, tay[1] + (tay[1] - mai[1]) * .1];
      _ong(g, [tren, mai], 9, '#c99a58'); g.save(); g.translate(...mai); g.rotate(Math.atan2(mai[1] - tren[1], mai[0] - tren[0])); E(g, 14, 0, 42, 14, '#c99a58'); St(g, 4.5, '#6a4a24'); g.restore(); }
    g.restore();
    // nuoc che day xuong va gon song
    g.fillStyle = 'rgba(64,140,170,.78)'; g.beginPath(); g.moveTo(-390, 2); for (let x = -390; x <= 390; x += 30) g.lineTo(x, 2 + Math.sin(x * .06 + t * 2.4) * 4); g.quadraticCurveTo(0, 62, -390, 2); g.fill();
    for (let i = 0; i < 6; i++) { const x = -330 + ((i * 130 - (st.quang || 0) * .9 - t * 18) % 660 + 660) % 660; curve(g, x - 24, 14 + (i % 3) * 8, x, 8 + (i % 3) * 8, x + 24, 14 + (i % 3) * 8, 4, 'rgba(230,250,255,.7)'); }
  },
  'o-to'(g, v, st, lop, a, ga) {
    const than = () => { g.moveTo(-290, -76); g.quadraticCurveTo(-296, -196, -250, -208); g.lineTo(-222, -372); g.quadraticCurveTo(-214, -402, -170, -402); g.lineTo(118, -402); g.quadraticCurveTo(166, -400, 196, -360); g.lineTo(232, -222); g.quadraticCurveTo(300, -210, 306, -160); g.lineTo(306, -76); g.quadraticCurveTo(304, -58, 280, -58); g.lineTo(-268, -58); g.quadraticCurveTo(-290, -58, -290, -76); g.closePath(); };
    _veXeKin(g, v, lop, ga, than, [[-176, v.r], [184, v.r]]);
    if (lop === 'truoc') { E(g, 292, -160, 12, 18, '#fff3c0'); St(g, 4, '#8a7430'); R(g, -294, -176, 16, 34, 6, '#e8473a'); St(g, 3, '#701a14'); line(g, [[0, -192], [0, -76]], 3.5, rgba(toi(v.mau, .55), .8)); for (const x of [-60, 120]) R(g, x, -172, 34, 9, 4, toi(v.mau, .4)); }
  },
  'xe-khach'(g, v, st, lop, a, ga) {
    const than = () => { g.moveTo(-520, -86); g.lineTo(-520, -540); g.quadraticCurveTo(-516, -572, -480, -574); g.lineTo(478, -574); g.quadraticCurveTo(530, -570, 536, -500); g.lineTo(546, -96); g.quadraticCurveTo(544, -68, 516, -68); g.lineTo(-496, -68); g.quadraticCurveTo(-520, -68, -520, -86); g.closePath(); };
    _veXeKin(g, v, lop, ga, than, [[-350, v.r], [368, v.r]]);
    if (lop === 'truoc') { R(g, -520, -250, 1062, 46, 0, '#fff0d0'); line(g, [[-518, -184], [544, -184]], 14, '#d8453a'); E(g, 530, -130, 12, 22, '#fff3c0'); St(g, 4, '#8a7430'); R(g, -524, -170, 16, 40, 6, '#e8473a'); St(g, 3, '#701a14'); }
  },
  'xe-tai'(g, v, st, lop, a, ga) {
    const than = () => { g.moveTo(92, -82); g.lineTo(92, -394); g.quadraticCurveTo(96, -418, 122, -418); g.lineTo(268, -418); g.quadraticCurveTo(312, -414, 322, -372); g.lineTo(352, -228); g.quadraticCurveTo(360, -210, 360, -180); g.lineTo(360, -82); g.quadraticCurveTo(358, -66, 336, -66); g.lineTo(112, -66); g.quadraticCurveTo(92, -66, 92, -82); g.closePath(); };
    if (lop === 'sau') { // thung hang
      R(g, -360, -150, 440, 56, 6, toi(v.mau, .3)); St(g, 5, toi(v.mau, .6));
      for (const [x, y, w, h, c] of [[-336, -290, 150, 142, '#c9a26a'], [-176, -252, 120, 104, '#d8b47c'], [-48, -306, 110, 158, '#b98d56']]) { R(g, x, y, w, h, 8, c); St(g, 4.5, toi(c, .55)); line(g, [[x + w / 2, y], [x + w / 2, y + h]], 9, rgba(toi(c, .35), .7)); }
    }
    _veXeKin(g, v, lop, ga, than, [[-244, v.r], [-96, v.r], [262, v.r]]);
    if (lop === 'truoc') { _xeDaGiac(g, [[-368, -214], [80, -214], [80, -122], [-368, -122]], toi(v.mau, .08)); for (const x of [-250, -140, -30]) line(g, [[x, -208], [x, -128]], 5, rgba(toi(v.mau, .55), .8)); E(g, 346, -152, 11, 18, '#fff3c0'); St(g, 4, '#8a7430'); }
  }
};
// xe kin: 'sau' = long xe sau lung nguoi; 'truoc' = vo xe khoet o cua roi toi kinh, banh
function _veXeKin(g, v, lop, ga, than, banh) {
  const c = v.mau, cua = _CUA[v.ten];
  if (lop === 'sau') { for (const [x0, y0, x1, y1] of cua) { R(g, x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8, 26, '#4a4658'); R(g, x0 + 12, y0 + (y1 - y0) * .5, (x1 - x0) * .3, (y1 - y0) * .5, [22, 22, 0, 0], '#6a5a58'); } return; }
  if (lop !== 'truoc') return;
  const lo = () => { g.beginPath(); than(); for (const [x0, y0, x1, y1] of cua) { g.moveTo(x0 + 24, y0); g.lineTo(x1 - 24, y0); g.quadraticCurveTo(x1, y0, x1, y0 + 24); g.lineTo(x1, y1 - 14); g.quadraticCurveTo(x1, y1, x1 - 14, y1); g.lineTo(x0 + 14, y1); g.quadraticCurveTo(x0, y1, x0, y1 - 14); g.lineTo(x0, y0 + 24); g.quadraticCurveTo(x0, y0, x0 + 24, y0); g.closePath(); } };
  lo(); g.fillStyle = lg(g, 0, -460, 0, -40, [sang(c, .2), c, toi(c, .2)]); g.fill('evenodd'); lo(); St(g, 6, toi(c, .6));
  for (const [x0, y0, x1, y1] of cua) { const w = x1 - x0, h = y1 - y0; line(g, [[x0 + w * .62, y0 + 12], [x0 + w * .38, y1 - 14]], 12, 'rgba(255,255,255,.18)'); line(g, [[x0 + w * .8, y0 + 12], [x0 + w * .56, y1 - 14]], 6, 'rgba(255,255,255,.18)'); }
  for (const [x, r] of banh) { g.beginPath(); g.arc(x, -r, r + 12, Math.PI, TAU); g.fillStyle = toi(c, .65); g.fill(); _banhDac(g, x, -r, r, ga); }
}

// ve mot lop xe tai goc (0, 0); st.quang quay banh. con = CON_VAT keo xe (xe-trau)
function veXe(g, v, st, lop, co = v.co === 'nguoi' ? 1 : v.co, con = v.con && (v._con || (v._con = CON_VAT(v.con, { seed: 5 })))) {
  const q = st.quang || 0, r = (v.r || 60) * co, a = v.r ? _gocDap(v, q, co) : 0;
  g.save(); g.scale(((st.face || 0) < 0 ? -1 : 1) * co, co); g.lineCap = 'round'; g.lineJoin = 'round';
  _VE_XE[v.ten](g, v, st, lop, a, q / r, con);
  g.restore();
}
// thu tu ve xe kem nguoi. lop(ten, nguoiCheo): ve mot lop xe; veNguoi(ch, o, cua): ve mot nguoi (cua = o cua can cat, xe kin)
function xepXe(v, st, nguoi, lop, veNguoi) {
  const huong = (st.face || 0) < 0 ? -1 : 1, mot = p => p && (p.ch ? p : { ch: p }), lai = mot(nguoi.lai), co = coXe(v, lai?.ch), kq = { lai: null, sau: [] };
  const sau = (Array.isArray(nguoi.sau) ? nguoi.sau : nguoi.sau ? [nguoi.sau] : []).map(mot);
  const ve = (p, vai, i, nua) => {
    const { ch, ...them } = p, ngoi = ngoiXe(v, ch, st, vai, i, co), day = v.day && vai === 'lai';
    const o = day ? { t: st.t, view: 'side', walk: st.walk, buoc: st.buoc, sai: st.sai, face: huong, tayDen: { gan: [78 * co, -228 * co], xa: [84 * co, -232 * co] } }
      : { t: st.t, view: 'side', face: huong, cuoi: ngoi.cuoi, tayDen: ngoi.tayDen };
    const r = veNguoi(ch, { ...o, ...them, nua }, ngoi.o);
    if (nua !== 'xa') { if (vai === 'lai') kq.lai = r; else kq.sau[i] = r; }
  };
  lop('sau');
  sau.forEach((p, i) => ve(p, 'sau', i)); // nguoi ngoi sau ve truoc, nguoi lai che
  if (lai) ve(lai, 'lai', 0, 'xa'); // tay chan xa -> khung xe -> phan con lai
  lop('giua');
  if (lai) ve(lai, 'lai', 0, 'gan');
  lop('truoc', lai?.ch);
  return kq;
}
// xe kem nguoi trong canh. nguoi: { lai: ch | { ch, ...st }, sau: ch | {...} | [..] }. Tra { s, sx, sy, dau: { lai, sau: [] } }
function xe(g, C, v, st, nguoi = {}) {
  const X = st.x || 0, Z = st.z || 0, Y = st.y || 0;
  if (F + Z - C.cz < 60) return { dau: { lai: null, sau: [] }, s: 0, sx: 0, sy: 0 };
  const huong = (st.face || 0) < 0 ? -1 : 1, co = coXe(v, nguoi.lai?.ch || nguoi.lai), [sx, sy, s0] = proj(C, X, Y, Z), s = s0 * (st.s || 1);
  if (!v.nuoc && !st.noShadow) bong(g, C, X + (v.day ? 220 * huong * co : v.con ? 90 * huong : 0), Z, v.rong * co * (st.s || 1) * (v.con ? 1.3 : 1), .4);
  const dau = xepXe(v, st, nguoi, (ten, nguoiCheo) => { g.save(); g.translate(sx, sy); g.scale(s, s); veXe(g, v, { ...st, nguoiCheo }, ten, co); g.restore(); }, (ch, o, cua) => {
    const h = o.cuoi?.hong || [0, 0], hx = h[0] * huong, hy = o.cuoi ? Math.min(0, h[1] - NG[ch.age].hip) : 0; // khung anh sang (lit) di theo cho ngoi, khong thi nguoi xa giua xe bi cat
    const them = { box: [hx - 340, hy - 720, hx + 340, 60], x: X, z: Z, y: Y, s: st.s, noShadow: v.day ? o.noShadow : true, nen: st.nen };
    if (cua) { const [x0, y0, x1, y1] = cua; g.save(); g.beginPath(); g.rect(sx + (huong > 0 ? x0 : -x1) * s, sy + y0 * s, (x1 - x0) * s, (y1 - y0) * s); g.clip(); }
    const r = actor(g, C, ch, { ...o, ...them });
    if (cua) g.restore();
    return r.head;
  });
  return { dau, s, sx, sy };
}
// xe kem nguoi ve tai goc (0, 0), khong can may quay (danh_muc.js, hoac khi da tu translate)
function veXeNguoi(g, v, st, nguoi = {}) {
  const huong = (st.face || 0) < 0 ? -1 : 1, co = coXe(v, nguoi.lai?.ch || nguoi.lai);
  xepXe(v, st, nguoi, (ten, nguoiCheo) => veXe(g, v, { ...st, nguoiCheo }, ten, co), (ch, o, cua) => {
    g.save();
    if (cua) { const [x0, y0, x1, y1] = cua; g.beginPath(); g.rect(huong > 0 ? x0 : -x1, y0, x1 - x0, y1 - y0); g.clip(); }
    drawBody(g, ch, o); g.restore();
  });
}
