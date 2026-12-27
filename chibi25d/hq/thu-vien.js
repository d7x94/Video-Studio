// thu-vien.js - boi canh, do vat, vat cam dung lai cho dao-dien.js (chuyen tu vi-du/hq-mau).
// ---------- boi canh ----------
function san(g, C, t, mua_) { // san truoc hien
  troi(g, mua_ ? ['#4a5578', '#7c86a8', '#aab0c4'] : ['#59b7ee', '#ffd9a0', '#ffb07a']);
  may(g, 240 + t * 8, 330, 1.3, 3); may(g, 860 + t * 5, 500, 1, 9);
  layer(g, C, 'doi', 2600, [-2400, -900, 2400, 200], x => { doi(x, -260, 90, '#7fb98a', '#4f8a72', 4, -2400, 2400); });
  layer(g, C, 'nha', 500, [-1100, -1100, 1100, 100], x => { nha(x, -240, 40, 640, 560); raoTre(x, 230, 1000, 20, 150); });
  dat(g, C, '#d9a06a', '#9a5f4a');
  at(g, C, 0, 0, 60, x => { tanLa(x, 520, -420, 190, 150, ['#2f7a55', '#4ea56a', '#8fd07a'], 11); cayThan(x, 520, 40, 380, 46, '#7a4a3a', 5); });
}
function duong(g, C, t, chieu) { // nhin ra duong lang, hang dua; chieu = hoang hon
  troi(g, chieu ? ['#5b3f8c', '#f07a6a', '#ffc46b'] : ['#6cc4f2', '#bfe6f5', '#fff0c8']);
  if (chieu) glow(g, 780, 720 + t * 2 % 40, 420, '#ffd27a', .7);
  may(g, 700 - t * 9, 360, 1.1, 5);
  layer(g, C, 'doi2' + (chieu ? 1 : 0), 2600, [-2400, -900, 2400, 200], x => { doi(x, -230, 70, chieu ? '#7a5a80' : '#8cc79a', chieu ? '#4d3a60' : '#5a9a7a', 8, -2400, 2400); });
  layer(g, C, 'dua', 700, [-1400, -1200, 1400, 60], x => { for (const [px, h] of [[-640, 620], [-330, 520], [380, 580], [690, 660]]) cayDua(x, px, 0, h, px < 0 ? 60 : -60, 7 + px); });
  dat(g, C, chieu ? '#c9855c' : '#e0b074', chieu ? '#7a4652' : '#a96c4c');
  at(g, C, -420, 0, 200, x => raoTre(x, -200, 200, 0, 130));
  at(g, C, 430, 0, 200, x => raoTre(x, -200, 200, 0, 130, '#8a6a48', 9));
}
function xuong(g, t) { // trong nha: tuong go, cua so, den dau
  g.fillStyle = lg(g, 0, 0, 0, H, ['#3a2433', '#6e4336', '#9a6444']); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) R(g, i * 135 - 20, 0, 6, 1320, 3, rgba('#1d0f16', .35));
  cuaSo(g, 250, 560, 240, 300, true);
  R(g, 640, 430, 320, 26, 8, '#4a2c24'); for (let i = 0; i < 4; i++) R(g, 670 + i * 70, 456, 18, 120 - i * 14, 6, i % 2 ? '#9aa0b0' : '#b9773e');
  R(g, 0, 1320, W, 600, 0, '#5a3428');
  glow(g, 540, 700, 520, '#ffb45c', .3 + .06 * Math.sin(t * 6));
}
// ---------- do vat ----------
function ghe(g, C, X, s = 1, Y = 0, rot = 0) { at(g, C, X, Y, 0, x => veGhe(x, s, rot)); }
function veGhe(x, s = 1, rot = 0) { x.save(); x.rotate(rot); x.scale(s, s); const go = '#d6803a', v = toi(go, .5);
  for (const px of [-70, 52]) { R(x, px, -120, 20, 120, 8, go); St(x, 6, v); }
  R(x, -88, -148, 180, 40, 14, sang(go, .12)); St(x, 7, v); R(x, -84, -300, 22, 160, 8, go); St(x, 6, v); R(x, -84, -300, 130, 44, 14, go); St(x, 6, v); x.restore(); }
// vat cam tren tay: ve bang `or` (bam theo ban tay) hoac `cam` (hai tay om), khong dat theo toa do canh
const KHAN = { nam: { r: { truc: Math.PI / 2 } }, or: (x, hx, hy) => { x.save(); x.translate(hx, hy + 12); R(x, -36, -16, 72, 32, 12, '#f4f0e6'); St(x, 5, '#8a7f70'); line(x, [[-20, 2], [20, 2]], 4, '#e0564a'); x.restore(); } };
const bua = goc => ({ nam: { r: { truc: goc } }, or: (x, hx, hy) => { x.save(); x.translate(hx, hy); x.rotate(goc); R(x, -6, -72, 12, 96, 4, '#b9773e'); R(x, -32, -96, 64, 30, 8, '#8e93a3'); St(x, 5, '#4a4d5a'); x.restore(); } });
const omGhe = (ch, face, dy = 0) => ({ hl: tayToi(ch, -1, -56, -142 + dy, face), hr: tayToi(ch, 1, 58, -142 + dy, face), armFront: [-1, 1], cam: { l: { truc: Math.PI / 2, m: -1 }, r: { truc: Math.PI / 2 }, ve: x => { x.save(); x.translate(0, -62 + dy); veGhe(x, .62); x.restore(); } } });
function bui_(g, C, X, t, t0) { const k = seg(t, t0, t0 + .6); if (k <= 0 || k >= 1) return; for (let i = -3; i <= 3; i++) at(g, C, X + i * (30 + 90 * k), -20 - 30 * k * (3 - Math.abs(i)), -10, x => { x.globalAlpha = 1 - k; E(x, 0, 0, 26, 20, '#ecd2ac'); }); }
function sao(g, C, t, X, Y, n = 6) { for (let i = 0; i < n; i++) { const a = i * TAU / n + t * 1.4, [sx, sy] = proj(C, X + Math.cos(a) * 150, Y + Math.sin(a) * 110, 0); glow(g, sx, sy, 34 + 20 * Math.sin(t * 6 + i), '#fff1a8', .8); } }

// ---------- dang ky ----------
DD.boi.san = (g, C, t, o) => san(g, C, t, o.mua);
DD.boi.duong = (g, C, t, o) => duong(g, C, t, o.chieu);
DD.boi['trong-nha'] = (g, C, t) => xuong(g, t);
DD.vat.ghe = { canh: (g, C, t, o) => ghe(g, C, o.x ?? 0, o.s ?? 1, o.y ?? 0, o.rot ?? 0) };
DD.vat.bui = { canh: (g, C, t, o, u, h) => bui_(g, C, o.x ?? 0, t, ddMoc(o.luc ?? '+0', u.s, h)) };
DD.vat.sao = { canh: (g, C, t, o) => sao(g, C, t, o.x ?? 0, o.y ?? -200, o.n ?? 6) };
DD.vat.bang_ten = { ve: (x, o) => { R(x, -70, -16, 140, 32, 8, '#fff0d0'); chu(x, o.chu, 0, 1, 24, { fill: '#7a3b1f', lw: 0 }); } };
DD.vat.dom_bay = { canh: (g, C, t) => { for (let i = 0; i < 9; i++) { const k = (t * .12 + i * .37) % 1; glow(g, (i * 173 + t * 40) % W, 1300 - k * 900, 16, '#ffd27a', .7 * Math.sin(Math.PI * k)); } } };
DD.cam.khan = () => KHAN;
DD.cam.bua = st => bua(st.goc ?? 1.7);
DD.cam['om-ghe'] = (st, ch) => omGhe(ch, st.face ?? 0, st.xoc ?? 0);
// do vat va vat cam theo huong tay (ben: 1 tay phai, -1 tay trai)
function veDep(x, rot = 0) { x.save(); x.rotate(rot); E(x, 0, 0, 46, 19, '#2f9e7a'); St(x, 6, '#14503c'); E(x, 0, -3, 36, 11, '#4cc49c'); line(x, [[-4, -2], [14, -16]], 7, '#ffd84a'); line(x, [[-4, -2], [16, 8]], 7, '#ffd84a'); x.restore(); }
DD.vat.dep = { ve: (x, o) => veDep(x, o.rot ?? 0) };
DD.cam.dep = st => { const d = st.ben ?? 1; return { [d > 0 ? 'or' : 'ol']: (x, hx, hy) => { x.save(); x.translate(hx + d * 8, hy - 4); veDep(x, d * -.5); x.restore(); }, nam: { [d > 0 ? 'r' : 'l']: { truc: Math.PI / 2 } } }; };
// vat bay theo cung tu `tu` den `den` ([x, y, z]), xoay khi bay, nam yen o dich
DD.vat.bay = { canh: (g, C, t, o) => { if (t < o.luc) return; const k = seg(t, o.luc, o.luc + o.dai), v = DD.vat[o.cua]; const [x, y, z] = o.p0.map((a, i) => lerp(a, o.p1[i], k)); at(g, C, x, y - o.cao * 4 * k * (1 - k), z, c => v.ve(c, { rot: k < 1 ? k * 11 : .25 }, t)); } };
// om do vat nho truoc nguc bang hai tay
DD.cam['om-dep'] = (st, ch) => ({ hl: [ch.D.sw * .45, 55], hr: [-ch.D.sw * .45, 62], armFront: [-1, 1], or: (x, hx, hy) => { x.save(); x.translate(hx + 26, hy - 14); veDep(x, -.3); x.restore(); } });
// mam com: ban thap va hai chen
DD.vat.mam = { ve: x => { line(x, [[-80, -70], [-90, 0]], 14, '#8a5230'); line(x, [[80, -70], [90, 0]], 14, '#8a5230'); R(x, -130, -96, 260, 30, 12, '#b9763f'); for (const cx of [-58, 58]) { E(x, cx, -112, 40, 24, '#f4f1ea'); St(x, 5, '#8a8f99'); E(x, cx, -122, 30, 9, '#fffdf2'); } } };
