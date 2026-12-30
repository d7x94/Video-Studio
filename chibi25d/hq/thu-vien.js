// thu-vien.js - boi canh, do vat, vat cam dung lai cho dao-dien.js (chuyen tu vi-du/hq-mau).
// ---------- boi canh ----------
function san(g, C, t, mua_) { // san truoc hien
  troi(g, mua_ ? ['#4a5578', '#7c86a8', '#aab0c4'] : ['#59b7ee', '#ffd9a0', '#ffb07a']);
  may(g, 240 + t * 8, 330, 1.3, 3); may(g, 860 + t * 5, 500, 1, 9);
  layer(g, C, 'doi', 2600, [-2400, -900, 2400, 200], x => { doi(x, -260, 90, '#7fb98a', '#4f8a72', 4, -2400, 2400); });
  layer(g, C, 'nha', 500, [-1100, -1100, 1100, 100], x => { nha(x, -240, 40, 640, 560); raoTre(x, 230, 1000, 20, 150); });
  dat(g, C, '#d9a06a', '#9a5f4a');
  vatSang(g, C, 0, 0, 60, [250, -640, 780, 60], x => { tanLa(x, 520, -420, 190, 150, ['#2f7a55', '#4ea56a', '#8fd07a'], 11); cayThan(x, 520, 40, 380, 46, '#7a4a3a', 5); });
}
function duong(g, C, t, chieu) { // nhin ra duong lang, hang dua; chieu = hoang hon
  troi(g, chieu ? ['#5b3f8c', '#f07a6a', '#ffc46b'] : ['#6cc4f2', '#bfe6f5', '#fff0c8']);
  if (chieu) glow(g, 780, 720 + t * 2 % 40, 420, '#ffd27a', .7);
  may(g, 700 - t * 9, 360, 1.1, 5);
  layer(g, C, 'doi2' + (chieu ? 1 : 0), 2600, [-2400, -900, 2400, 200], x => { doi(x, -230, 70, chieu ? '#7a5a80' : '#8cc79a', chieu ? '#4d3a60' : '#5a9a7a', 8, -2400, 2400); });
  layer(g, C, 'dua', 700, [-1400, -1200, 1400, 60], x => { for (const [px, h] of [[-640, 620], [-330, 520], [380, 580], [690, 660]]) cayDua(x, px, 0, h, px < 0 ? 60 : -60, 7 + px); });
  dat(g, C, chieu ? '#c9855c' : '#e0b074', chieu ? '#7a4652' : '#a96c4c');
  vatSang(g, C, -420, 0, 200, [-230, -160, 230, 20], x => raoTre(x, -200, 200, 0, 130));
  vatSang(g, C, 430, 0, 200, [-230, -160, 230, 20], x => raoTre(x, -200, 200, 0, 130, '#8a6a48', 9));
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
function ghe(g, C, X, s = 1, Y = 0, rot = 0) { vatSang(g, C, X, Y, 0, [-190 * s, -340 * s, 190 * s, 40], x => veGhe(x, s, rot)); }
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
// "anh_sang": "tu-dong" lay theo bang nay; boi canh khac tu them vao DD.sang.ten = o => ten anh sang
Object.assign(DD.sang, { san: o => o.mua ? 'mua' : 'nang', duong: o => o.chieu ? 'chieu' : 'nang', 'trong-nha': () => 'trong-nha', london: o => o.dem ? 'dem' : 'mua', 'xuong-bia': () => 'trong-nha', phong: () => 'trong-nha', 'ngoai-o': () => 'nang' });
// con vat cua con-vat.js: {"vat": "con-vat", "loai": "cho", "x", "z", "di": {"tu", "den", "luc", "dai"}, cac khoa st cua veConVat, "mau", "s"}
const _CON_DA_DUNG = {};
DD.vat['con-vat'] = { canh: (g, C, t, o, u, h) => {
  const khoa = o.loai + '|' + (o.mau || '') + '|' + (o.seed ?? 1), v = _CON_DA_DUNG[khoa] || (_CON_DA_DUNG[khoa] = CON_VAT(o.loai, { seed: o.seed ?? 1, ...(o.mau ? { mau: o.mau } : {}) }));
  const st = { ...o, t };
  if (o.di) { const a = ddMoc(o.di.luc ?? '+0', u.s, h), co = o.s ?? 1, b = diVat(v, t, a, a + (o.di.dai ?? giayVat(v, o.di.den - o.di.tu, co)), o.di.tu, o.di.den, co); Object.assign(st, b, { x: b.x + (o.x ?? 0), face: o.face ?? b.face }); }
  conVat(g, C, v, st);
} };
// phuong tien cua xe.js: {"vat": "xe", "loai": "xe-dap", "x", "z", "lai": "ME", "sau": ["NA"], "di": {"tu", "den", "luc", "dai"}, "mau", "con", "chu", "gio", "s"}
const _XE_DA_DUNG = {};
DD.vat.xe = { canh: (g, C, t, o, u, h, dv) => {
  const rieng = {}; for (const k of ['mau', 'con', 'chu', 'gio']) if (o[k] != null) rieng[k] = o[k];
  const khoa = o.loai + JSON.stringify(rieng), v = _XE_DA_DUNG[khoa] || (_XE_DA_DUNG[khoa] = XE(o.loai, rieng));
  const ai = k => { const ch = dv[k]; if (!ch) throw new Error(`chua khai nhan vat "${k}"`); return ch; }, lai = o.lai && ai(o.lai);
  const st = { ...o, t };
  if (o.di) { const a = ddMoc(o.di.luc ?? '+0', u.s, h), b = diXe(v, t, a, a + (o.di.dai ?? u.d), o.di.tu, o.di.den, lai, o.s ?? 1); Object.assign(st, b, { x: b.x + (o.x ?? 0), face: o.face ?? b.face }); }
  delete st.lai; delete st.sau; delete st.di;
  xe(g, C, v, st, { lai, sau: [].concat(o.sau || []).map(ai) });
} };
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
DD.vat.dep = { hop: [-70, -60, 70, 60], ve: (x, o) => veDep(x, o.rot ?? 0) };
DD.cam.dep = st => { const d = st.ben ?? 1; return { [d > 0 ? 'or' : 'ol']: (x, hx, hy) => { x.save(); x.translate(hx + d * 8, hy - 4); veDep(x, d * -.5); x.restore(); }, nam: { [d > 0 ? 'r' : 'l']: { truc: Math.PI / 2 } } }; };
// vat bay theo cung tu `tu` den `den` ([x, y, z]), xoay khi bay, nam yen o dich
DD.vat.bay = { canh: (g, C, t, o) => { if (t < o.luc) return; const k = seg(t, o.luc, o.luc + o.dai), v = DD.vat[o.cua]; const [x, y, z] = o.p0.map((a, i) => lerp(a, o.p1[i], k)); at(g, C, x, y - o.cao * 4 * k * (1 - k), z, c => v.ve(c, { rot: k < 1 ? k * 11 : .25 }, t)); } };
// om do vat nho truoc nguc bang hai tay
DD.cam['om-dep'] = (st, ch) => ({ hl: [ch.D.sw * .45, 55], hr: [-ch.D.sw * .45, 62], armFront: [-1, 1], or: (x, hx, hy) => { x.save(); x.translate(hx + 26, hy - 14); veDep(x, -.3); x.restore(); } });
// mam com: ban thap va hai chen
DD.vat.mam = { hop: [-160, -170, 160, 20], ve: x => { line(x, [[-80, -70], [-90, 0]], 14, '#8a5230'); line(x, [[80, -70], [90, 0]], 14, '#8a5230'); R(x, -130, -96, 260, 30, 12, '#b9763f'); for (const cx of [-58, 58]) { E(x, cx, -112, 40, 24, '#f4f1ea'); St(x, 5, '#8a8f99'); E(x, cx, -122, 30, 9, '#fffdf2'); } } };

// ---------- chau Au the ky 19 (London) ----------
// mot can nha gach: (x, chan nha y=0), rong w, cao h
function _nhaGach(x, x0, w, h, mau, seed) {
  R(x, x0, -h, w, h, 6, mau); St(x, 6, toi(mau, .4));
  R(x, x0 - 10, -h - 30, w + 20, 36, 6, '#3d3440');
  for (let i = 0; i < 2; i++) R(x, x0 + 40 + i * (w - 130), -h - 90, 44, 66, 6, '#5a3a34');
  for (let r = 0; r < Math.floor((h - 200) / 170); r++) for (let k = 0; k < 2; k++) {
    const wx = x0 + 40 + k * (w - 160), wy = -h + 60 + r * 170, sang_ = (seed + r + k) % 3 === 0;
    R(x, wx, wy, 80, 110, 8, sang_ ? '#ffd98a' : '#27303f'); St(x, 9, '#d9cdb8'); line(x, [[wx + 40, wy], [wx + 40, wy + 110]], 5, '#d9cdb8'); line(x, [[wx, wy + 55], [wx + 80, wy + 55]], 5, '#d9cdb8'); }
  R(x, x0 + w / 2 - 50, -170, 100, 170, 40, '#3a2a30'); St(x, 8, '#d9cdb8'); E(x, x0 + w / 2 + 26, -80, 7, 7, '#e0b84a');
}
DD.boi.london = (g, C, t, o) => {
  troi(g, o.dem ? ['#1c2038', '#3b3d5c', '#6e6478'] : ['#8c9aa8', '#b7bcb4', '#d8ceb0']);
  may(g, 300 + t * 6, 260, 1.2, 4, '#e6e2d8', '#9a98a8', .8);
  layer(g, C, 'ld-xa' + (o.dem ? 1 : 0), 1500, [-2200, -1500, 2200, 60], x => { for (let i = -9; i < 9; i++) { const h = 560 + ((i * 137) % 260 + 260) % 260; R(x, i * 240, -h, 200, h, 4, o.dem ? '#2c2e48' : '#8d8a96'); R(x, i * 240 + 60, -h - 80, 36, 90, 4, o.dem ? '#2c2e48' : '#8d8a96'); } });
  layer(g, C, 'ld-gan', 420, [-1500, -1300, 1500, 60], x => { const M = ['#a8604a', '#8c6a58', '#b07a50', '#7d5a63', '#9a5648']; for (let i = -4; i < 4; i++) _nhaGach(x, i * 340 + 10, 320, 720 + ((i + 4) * 97) % 200, M[(i + 4) % 5], i + 4); });
  dat(g, C, '#8d8478', '#4f4850', undefined, 0, { kind: 'hem' });
  for (let r = 0; r < 6; r++) for (let i = -7; i <= 7; i++) at(g, C, i * 150 + (r % 2) * 75, 0, 260 - r * 80, x => { E(x, 0, 0, 58, 13, rgba('#2e2a34', .22)); });
  if (o.mui) for (let i = 0; i < 9; i++) { const k = (t * .22 + i / 9) % 1; at(g, C, (i * 173) % 900 - 450, -40 - 460 * k, 120, x => { x.globalAlpha = .5 * Math.sin(Math.PI * k); line(x, [[0, 40], [24, 10], [-6, -20], [20, -55]], 18, '#8fae4a'); }); }
};
DD.boi['xuong-bia'] = (g, C, t) => {
  g.fillStyle = lg(g, 0, 0, 0, H, ['#4a2a20', '#7a4630', '#a2653c']); g.fillRect(0, 0, W, H);
  layer(g, C, 'xb', 420, [-1100, -1300, 1100, 80], x => {
    for (let r = 0; r < 18; r++) for (let i = -8; i < 8; i++) R(x, i * 140 + (r % 2) * 70, -r * 66 - 60, 130, 58, 6, r % 3 ? '#8e4f37' : '#9c5a3e');
    for (const [bx, by] of [[-640, -80], [-420, -80], [-530, -270], [430, -80], [650, -80], [540, -270]]) { E(x, bx, by, 108, 100, '#8a5a30'); St(x, 12, '#4a2c1a'); E(x, bx, by, 66, 62, '#a9713e'); St(x, 8, '#3b3f4a'); E(x, bx, by, 14, 14, '#3b2416'); }
    R(x, -180, -760, 360, 330, 160, '#2b3a52'); St(x, 18, '#d9b98a'); line(x, [[0, -760], [0, -430]], 9, '#d9b98a'); line(x, [[-180, -590], [180, -590]], 9, '#d9b98a'); });
  dat(g, C, '#9a6a44', '#5a3628', undefined, 0, { kind: 'hem' });
  glow(g, 540, 620, 560, '#ffc061', .28 + .05 * Math.sin(t * 5));
};
DD.boi.phong = (g, C, t) => { // phong hop op go, cua so cao
  g.fillStyle = lg(g, 0, 0, 0, H, ['#2f2a3c', '#4a3c4c', '#6b4f4a']); g.fillRect(0, 0, W, H);
  layer(g, C, 'phong', 420, [-1100, -1400, 1100, 80], x => {
    for (let i = -6; i < 6; i++) { R(x, i * 200 + 10, -420, 180, 400, 10, '#6a4432'); St(x, 7, '#43291f'); R(x, i * 200 + 40, -380, 120, 320, 8, '#7a5038'); }
    for (const cx of [-360, 360]) { R(x, cx - 110, -1000, 220, 440, 100, '#a9c4d8'); St(x, 18, '#43291f'); line(x, [[cx, -1000], [cx, -560]], 9, '#43291f'); line(x, [[cx - 110, -780], [cx + 110, -780]], 9, '#43291f'); }
    R(x, -90, -900, 180, 240, 10, '#c9a24a'); R(x, -70, -880, 140, 200, 8, '#3b4a5c'); });
  dat(g, C, '#7a5240', '#43291f', undefined, 0, { kind: 'gach' });
};
DD.boi['ngoai-o'] = (g, C, t) => { // Hampstead: doi co, nha da, cay tan tron
  troi(g, ['#7fb8de', '#cfe4e8', '#f6ecc8']); may(g, 260 + t * 9, 300, 1.2, 6); may(g, 820 + t * 6, 480, .9, 2);
  layer(g, C, 'no-doi', 2400, [-2400, -900, 2400, 200], x => { doi(x, -250, 130, '#8fbf7a', '#4f8a5a', 3, -2400, 2400); });
  layer(g, C, 'no-nha', 520, [-1300, -1200, 1300, 80], x => {
    R(x, -520, -420, 420, 420, 6, '#d8c8a8'); St(x, 7, '#8a7a60'); P(x, [[-570, -410], [-310, -640], [-50, -410]], '#6a4a52'); R(x, -360, -200, 100, 200, 30, '#5a3a34');
    for (const wx of [-480, -230]) { R(x, wx, -330, 80, 90, 8, '#2f3a4a'); St(x, 8, '#fff4dc'); }
    for (const [px, r] of [[180, 150], [480, 190], [820, 160], [-820, 180]]) { R(x, px - 22, -260, 44, 270, 10, '#6a4a3a'); E(x, px, -340, r, r * .85, '#4f8f58'); E(x, px - r * .3, -380, r * .5, r * .42, '#6fae66'); }
    for (let i = -12; i < 12; i++) R(x, i * 110, -90, 20, 90, 6, '#e8ddc4'); R(x, -1300, -66, 2600, 14, 6, '#e8ddc4'); });
  dat(g, C, '#9cbf6a', '#5f7f48');
};
// may bom gang: cot den, nap chom, voi nuoc, tay don cong. opts: thao (moc tay don bi thao va roi)
function veBom(x, t, tay, roi = 0) {
  const den = '#23222c', vien = '#0f0e14';
  R(x, -70, -30, 140, 30, 8, den); R(x, -44, -330, 88, 310, 14, den); St(x, 6, vien);
  for (const y of [-300, -200, -60]) R(x, -56, y, 112, 24, 10, '#3a3947');
  R(x, -58, -390, 116, 66, 16, den); E(x, 0, -396, 52, 30, den); E(x, 0, -434, 16, 18, '#c9a24a'); line(x, [[-24, -310], [-24, -90]], 8, rgba('#ffffff', .18));
  line(x, [[-40, -250], [-110, -250], [-118, -214]], 26, den); // voi
  if (tay) { x.save(); x.translate(44 + roi * 90, -340 + roi * roi * 320); x.rotate(roi * 2.4); line(x, [[0, 0], [70, -26], [112, 30], [118, 150]], 20, den); E(x, 118, 160, 18, 22, den); E(x, 0, 0, 20, 20, '#3a3947'); x.restore(); }
  else E(x, 46, -340, 18, 18, '#4a4958');
}
DD.vat['may-bom'] = { canh: (g, C, t, o, u, h) => {
  const a = o.thao != null ? ddMoc(o.thao, u.s, h) : null, roi = a != null ? clamp((t - a) / .7, 0, 1) : 0;
  at(g, C, o.x ?? 0, 0, o.z ?? 40, x => { const s = o.s ?? 1; x.scale(s, s); veBom(x, t, !o.khongTay, roi); if (!o.khongTay && (a == null || t < a)) for (let i = 0; i < 3; i++) { const k = (t * 1.3 + i / 3) % 1; E(x, -118, -200 + k * 190, 8, 14, rgba('#bfe4ff', 1 - k)); } });
} };
DD.vat.thung = { ve: (x) => { R(x, -60, -160, 120, 160, 34, '#8a5a30'); St(x, 7, '#4a2c1a'); for (const y of [-135, -40]) R(x, -64, y, 128, 16, 6, '#3b3f4a'); } };
DD.vat['ban-dai'] = { ve: (x) => { R(x, -330, -170, 660, 46, 12, '#7a4a30'); St(x, 7, '#43291f'); R(x, -300, -126, 600, 126, 6, '#5f3a28'); R(x, -90, -196, 130, 26, 4, '#f4ecd8'); } };
// xe ngua keo tay cho chai nuoc lon
DD.vat['xe-cho'] = { ve: (x, o, t) => { const chai = () => { R(x, -36, -300, 72, 130, 22, '#7fc4c0'); St(x, 6, '#2f5a58'); R(x, -16, -340, 32, 44, 8, '#7fc4c0'); St(x, 6, '#2f5a58'); R(x, -20, -356, 40, 20, 6, '#a9713e'); };
  chai(); R(x, -150, -175, 300, 70, 12, '#9a6436'); St(x, 7, '#4a2c1a'); line(x, [[150, -140], [270, -200]], 14, '#6a4430');
  for (const wx of [-90, 90]) { E(x, wx, -66, 66, 66, null); St(x, 14, '#3b2a20'); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + (o.quay ?? t * 4); line(x, [[wx, -66], [wx + Math.cos(a) * 60, -66 + Math.sin(a) * 60]], 7, '#6a4430'); } E(x, wx, -66, 14, 14, '#c9a24a'); } } };
// ban do khu Soho ve cach dieu: cham ca benh hien dan quanh may bom; xa: moc cham o Hampstead nhay len; noi: moc ke duong noi
DD.vat['ban-do'] = { canh: (g, C, t, o, u, h) => {
  const a = ddMoc(o.cham ?? '+0', u.s, h), xa = o.xa != null ? ddMoc(o.xa, u.s, h) : null, noi_ = o.noi != null ? ddMoc(o.noi, u.s, h) : null;
  g.fillStyle = '#4a3428'; g.fillRect(0, 0, W, H);
  at(g, C, 0, 0, 0, x => {
    R(x, -520, -900, 1040, 1040, 24, '#eddcb4'); St(x, 12, '#8a6a40');
    x.save(); x.beginPath(); x.rect(-510, -890, 1020, 1020); x.clip();
    for (let i = -4; i <= 4; i++) { line(x, [[i * 150 - 60, -900], [i * 150 + 70, 140]], 26, '#fbf3da'); line(x, [[-520, i * 135 - 380 + 30], [520, i * 135 - 380 - 40]], i === 0 ? 46 : 24, '#fbf3da'); }
    const R_ = rng(1854); for (let i = 0; i < 46; i++) { const g_ = R_() * TAU, r = 40 + 330 * Math.pow(R_(), 1.6), cx = Math.cos(g_) * r, cy = -380 + Math.sin(g_) * r * .8, k = seg(t, a + i * (o.moi ?? .05), a + i * (o.moi ?? .05) + .25); if (k > 0) { E(x, cx, cy, 17 * back(k), 17 * back(k), '#c0342c'); St(x, 4, '#6e1712'); } }
    x.restore();
    chu(x, 'BROAD ST', 250, -420, 44, { fill: '#6a4a28', lw: 0 });
    R(x, -28, -420, 56, 80, 10, '#23222c'); E(x, 0, -426, 30, 20, '#23222c'); line(x, [[20, -400], [52, -394], [54, -350]], 10, '#23222c');
    const q = 1 + .12 * Math.sin(t * 5); E(x, 0, -380, 74 * q, 74 * q, null); St(x, 9, '#1d5f9a');
    if (xa != null && t >= xa) { const k = back(seg(t, xa, xa + .4)); E(x, -330, -790, 30 * k, 30 * k, '#c0342c'); St(x, 7, '#6e1712'); E(x, -330, -790, 62 * q * k, 62 * q * k, null); St(x, 7, '#c0342c'); chu(x, 'HAMPSTEAD', -190, -850, 46, { fill: '#6e1712', lw: 0 }); }
    if (noi_ != null) { const k = seg(t, noi_, noi_ + 1); if (k > 0) { x.setLineDash([26, 20]); line(x, [[0, -380], [lerp(0, -330, k), lerp(-380, -790, k)]], 12, '#1d5f9a'); x.setLineDash([]); } }
  });
} };
DD.cam.coc = st => ({ nam: { r: { truc: Math.PI / 2 } }, or: (x, hx, hy) => { x.save(); x.translate(hx + 8, hy - 18); R(x, -24, -30, 48, 64, 8, '#e2a93a'); St(x, 5, '#7a5418'); E(x, 0, -32, 30, 14, '#fff8e8'); line(x, [[24, -14], [42, -4], [24, 14]], 8, '#7a5418'); x.restore(); } });
DD.cam['om-bao'] = (st, ch) => ({ hl: [ch.D.sw * .45, 55], hr: [-ch.D.sw * .45, 62], armFront: [-1, 1], or: (x, hx, hy) => { x.save(); x.translate(hx + 34, hy - 10); E(x, 0, 0, 52, 44, '#b98a5a'); St(x, 6, '#6a4a2a'); E(x, 0, -44, 16, 14, '#b98a5a'); St(x, 5, '#6a4a2a'); x.restore(); } });
DD.cam.ly = () => ({ nam: { r: { truc: Math.PI / 2 } }, or: (x, hx, hy) => { x.save(); x.translate(hx + 6, hy - 18); R(x, -20, -30, 40, 62, 7, rgba('#dff4ff', .85)); St(x, 5, '#4a6a80'); R(x, -15, -8, 30, 35, 4, '#8fd0ee'); x.restore(); } });
