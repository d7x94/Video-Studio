// Mau dung thu vien nhan vat (hq/nhan-vat.js): chuyen gia dinh mien que. Canh que ve ngay trong tep: luy tre,
// hang cau, bui chuoi, nha la, ruong lua, lu nuoc. Dieu moi goc co hanh dong va may quay di chuyen.
const ME = NGUOI('me', { them: ['non-la'] });
const MEN = NGUOI('me');
const NA = NGUOI('be-gai', { mau: { shirt: '#f2748c' } });
const BA = NGUOI('ba', { do: 'ba-ba', mau: { shirt: '#8a6d9e' } });
const CU = NGUOI('ong', { pk: ['tai-beo', 'dep-le'], mau: { shirt: '#8d8676', pants: '#57514a', beoMau: '#8a8560', hair: '#e4e1e6', mustache: null, seed: 41 } });
const KHACH1 = NGUOI('bo');
const KHACH2 = NGUOI('co', { them: ['non-la'] });
const KHACH3 = NGUOI('chu');

// ---------- cay coi ----------
// la nhon: hai cung cong tu goc toi ngon
function laNhon(g, x, y, goc, dai, rong, mau) { const c = Math.cos(goc), s = Math.sin(goc), X = x + c * dai, Y = y + s * dai; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + c * dai * .45 - s * rong, y + s * dai * .45 + c * rong, X, Y); g.quadraticCurveTo(x + c * dai * .45 + s * rong, y + s * dai * .45 - c * rong, x, y); g.fillStyle = mau; g.fill(); }
// bui tre: than cong vuon ra hai phia, mat tre, chum la nho rai doc nua tren
function buiTre(g, x, y, h, seed, mo = 0) {
  const r = rng(seed), mau = c => mo ? mix(c, '#b9d6d2', mo) : c;
  const chum = (cx, cy, k) => { for (let i = 0; i < 9; i++) { const a = .25 + r() * 2.64, d = (34 + r() * 44) * k; laNhon(g, cx + (r() - .5) * 34 * k, cy + (r() - .5) * 26 * k, a, d, 7.5 * k, mau(['#4f8a3c', '#68a646', '#86bd55', '#3c7236'][(r() * 4) | 0])); } };
  const than = [];
  for (let i = 0; i < 11; i++) { const lech = (i - 5) / 5 + (r() - .5) * .35, cao = h * (.66 + r() * .4) * (1 - Math.abs(lech) * .16); than.push({ x0: x + lech * h * .09 + (r() - .5) * 14, cx: x + lech * h * .12, cy: y - cao * .72, x1: x + lech * h * .46 + (r() - .5) * 40, y1: y - cao }); }
  for (const b of than) { // than cay
    const P = k => [(1 - k) * (1 - k) * b.x0 + 2 * (1 - k) * k * b.cx + k * k * b.x1, (1 - k) * (1 - k) * y + 2 * (1 - k) * k * b.cy + k * k * b.y1];
    for (let j = 0; j < 9; j++) { const a = P(j / 9), c = P((j + .93) / 9), w = h * .022 * (1 - j / 12); line(g, [a, c], w, mau(j % 2 ? '#8ea23f' : '#9db04a')); line(g, [[a[0] - w * .22, a[1]], [c[0] - w * .22, c[1]]], w * .24, mau('#c3cf74')); line(g, [[c[0] - w * .62, c[1]], [c[0] + w * .62, c[1]]], 3, mau('#5f6e2a')); }
    b.P = P; }
  for (const b of than) for (const k of [.56, .7, .82, .92, 1]) { const [px, py] = b.P(k); chum(px, py + 6, h / 620 * (k === 1 ? .9 : 1)); }
}
// cay cau: than thang nho co dot, be xanh, tan la long chim
function cayCau(g, x, y, h, lech, seed, mo = 0) {
  const r = rng(seed), mau = c => mo ? mix(c, '#b9d6d2', mo) : c, tx = x + lech, ty = y - h;
  const w = h * .034; g.beginPath(); g.moveTo(x - w / 2 - 3, y); g.quadraticCurveTo(x + lech * .25 - w * .42, y - h * .5, tx - w * .34, ty); g.lineTo(tx + w * .34, ty); g.quadraticCurveTo(x + lech * .25 + w * .42, y - h * .5, x + w / 2 + 3, y); g.closePath();
  g.fillStyle = lg(g, x - w, 0, x + w * 1.2, 0, [mau('#b9b3a0'), mau('#948d7c'), mau('#6d675c')]); g.fill();
  for (let k = .05; k < .97; k += .052) { const px = (1 - k) * (1 - k) * x + 2 * (1 - k) * k * (x + lech * .25) + k * k * tx, py = y - h * k; curve(g, px - w * .5, py, px, py + 5, px + w * .5, py, 2.5, mau('#6d675c')); }
  R(g, tx - w * .46, ty - h * .1, w * .92, h * .11, w * .4, lg(g, tx - w, 0, tx + w, 0, [mau('#a9cf6a'), mau('#6f9c3e')]));
  const goc = [-3.05, -2.55, -2.05, -1.55, -1.1, -.6, -.1, -2.8, -.35];
  goc.forEach((a, i) => { const d = h * (.27 + r() * .07), sx = tx, sy = ty - h * .09, ex = sx + Math.cos(a) * d, ey = sy + Math.sin(a) * d * .62 + d * .34, cx = sx + Math.cos(a) * d * .62, cy = sy + Math.sin(a) * d * .9 - d * .12;
    const P = k => [(1 - k) * (1 - k) * sx + 2 * (1 - k) * k * cx + k * k * ex, (1 - k) * (1 - k) * sy + 2 * (1 - k) * k * cy + k * k * ey];
    const la = mau(i % 3 === 0 ? '#3f7d3a' : i % 3 === 1 ? '#55973f' : '#6aab48');
    for (let k = .1; k < 1; k += .055) { const p = P(k), q = P(Math.min(1, k + .02)), ang = Math.atan2(q[1] - p[1], q[0] - p[0]), dai = d * .26 * Math.sin(Math.PI * (k * .8 + .12)); for (const sd of [-1, 1]) laNhon(g, p[0], p[1], ang + sd * .85 + (sd * Math.cos(ang) < 0 ? -.12 : .12) * sd, dai, dai * .1, la); }
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(cx, cy, ex, ey); St(g, 4.5, mau('#86a64a')); });
  for (let i = 0; i < 16; i++) E(g, tx + (r() - .5) * w * 2.6, ty + h * .02 + r() * h * .045, w * .24, w * .3, mau(i % 3 ? '#7fae3c' : '#d99a32'));
}
// bui chuoi: than gia, la lon co gan giua, gan phu va vet rach
function laChuoi(g, x, y, goc, dai, rong, mau, seed, ru = .45) {
  const r = rng(seed), c = Math.cos(goc), s = Math.sin(goc), ex = x + c * dai, ey = y + s * dai + dai * ru * .5, cx = x + c * dai * .52, cy = y + s * dai * .7 - dai * .1;
  const P = k => [(1 - k) * (1 - k) * x + 2 * (1 - k) * k * cx + k * k * ex, (1 - k) * (1 - k) * y + 2 * (1 - k) * k * cy + k * k * ey];
  const N = 14, tren = [], duoi = [];
  for (let i = 0; i <= N; i++) { const k = i / N, p = P(k), q = P(Math.min(1, k + .01)), o = P(Math.max(0, k - .01)), dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, w = rong * Math.pow(Math.sin(Math.PI * clamp(k * .93 + .05)), .65) * (k < .12 ? k / .12 : 1);
    tren.push([p[0] + dy / d * w, p[1] - dx / d * w, p]); duoi.push([p[0] - dy / d * w, p[1] + dx / d * w, p]); }
  for (const [ds, sac] of [[tren, sang(mau, .12)], [duoi, mau]]) { g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= N; i++) { g.lineTo(ds[i][0], ds[i][1]); if (i > 3 && i < N - 1 && r() < .22) { const p = ds[i][2]; g.lineTo(lerp(p[0], ds[i][0], .22), lerp(p[1], ds[i][1], .22)); g.lineTo((ds[i][0] + ds[i + 1][0]) / 2, (ds[i][1] + ds[i + 1][1]) / 2); } } for (let i = N; i >= 0; i--) g.lineTo(...P(i / N)); g.closePath(); g.fillStyle = sac; g.fill(); }
  for (let i = 2; i < N; i++) for (const ds of [tren, duoi]) { const p = P((i - 1.4) / N); curve(g, p[0], p[1], lerp(p[0], ds[i][0], .5), lerp(p[1], ds[i][1], .42), lerp(p[0], ds[i][0], .92), lerp(p[1], ds[i][1], .92), 2, rgba(toi(mau, .3), .35)); }
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(cx, cy, ex, ey); St(g, Math.max(4, rong * .09), sang(mau, .42));
}
function buiChuoi(g, x, y, s, seed) {
  const r = rng(seed);
  for (const [dx, h] of [[-44, 210], [8, 270], [52, 180]]) { R(g, x + dx * s - 13 * s, y - h * s, 26 * s, h * s + 4, 9 * s, lg(g, x + dx * s - 14 * s, 0, x + dx * s + 14 * s, 0, ['#a9b060', '#8a8c48', '#66703a'])); for (let k = .2; k < .9; k += .23) curve(g, x + dx * s - 12 * s, y - h * s * k, x + dx * s, y - h * s * k - 16 * s, x + dx * s + 12 * s, y - h * s * k + 6 * s, 3, '#6d5a34'); }
  [[-44, -210, -2.75, 250, 58, '#4f9140'], [-44, -212, -1.95, 220, 52, '#6aaa45'], [8, -268, -2.35, 270, 66, '#5a9e42'], [8, -270, -1.35, 250, 60, '#78b84c'], [8, -266, -.45, 280, 66, '#549a42'], [52, -180, -.9, 230, 54, '#66a844'], [52, -178, .05, 210, 48, '#478a3c'], [-44, -200, 3.05, 190, 44, '#43843a']]
    .forEach(([dx, dy, a, d, w, m], i) => laChuoi(g, x + dx * s, y + dy * s, a + (r() - .5) * .2, d * s, w * s, m, seed + i));
}
// nha la ba gian: vach go, cua, cua so, cot, mai tranh nhieu lop
function nhaLa(g, x, y, w, h) {
  const r = rng(31), x0 = x - w / 2, mai = y - h * .56;
  R(g, x0 - 18, y - 14, w + 36, 22, 6, '#8d7a62');
  R(g, x0, mai, w, y - 12 - mai, 0, lg(g, 0, mai, 0, y, ['#8a5a36', '#b98050']));
  for (let px = x0 + 26; px < x0 + w - 10; px += 30) line(g, [[px, mai + 8], [px + (r() - .5) * 4, y - 16]], 2.5, 'rgba(70,40,22,.45)');
  R(g, x - w * .11, mai + h * .09, w * .22, y - 12 - mai - h * .09, 4, '#3c2418'); R(g, x - w * .11, mai + h * .09, w * .075, y - 12 - mai - h * .09, 3, '#7a4a2a'); R(g, x + w * .035, mai + h * .09, w * .075, y - 12 - mai - h * .09, 3, '#8a5630');
  for (const sd of [-1, 1]) { const cx = x + sd * w * .3; R(g, cx - w * .085, mai + h * .14, w * .17, h * .19, 4, '#3c2418'); for (let k = -2; k <= 2; k++) line(g, [[cx + k * w * .03, mai + h * .14], [cx + k * w * .03, mai + h * .33]], 5, '#b98a52'); R(g, cx - w * .095, mai + h * .325, w * .19, 10, 4, '#6a4228'); }
  for (const px of [x0 + 6, x - w * .17, x + w * .17, x0 + w - 6]) { R(g, px - 9, mai - 6, 18, y - 8 - mai, 5, lg(g, px - 9, 0, px + 9, 0, ['#a56c3e', '#6a4026'])); R(g, px - 14, y - 16, 28, 14, 4, '#9b8a74'); }
  g.fillStyle = 'rgba(30,14,10,.32)'; g.fillRect(x0, mai, w, h * .09);
  const dinh = y - h, hep = w * .34;
  for (let tang = 0; tang < 5; tang++) { const k0 = tang / 5, k1 = (tang + 1) / 5 + .06, y0 = lerp(dinh, mai, k0), y1 = lerp(dinh, mai, k1), w0 = lerp(hep, w / 2 + 70, k0), w1 = lerp(hep, w / 2 + 70, k1);
    g.beginPath(); g.moveTo(x - w0, y0); g.lineTo(x + w0, y0); g.lineTo(x + w1, y1); for (let px = w1; px > -w1; px -= 17) { g.lineTo(x + px - 8, y1 + 8 + r() * 13); g.lineTo(x + px - 17, y1 - r() * 4); } g.closePath();
    g.fillStyle = lg(g, 0, y0, 0, y1 + 16, ['#e3bf72', '#b98c48', '#8a6434']); g.fill();
    for (let i = 0; i < w1 / 4; i++) { const u = r() * 2 - 1, a = x + u * w0, b = x + u * w1; line(g, [[a, y0 + 4], [b + (r() - .5) * 8, y1 + r() * 10]], 1.8, r() < .5 ? 'rgba(110,76,34,.55)' : 'rgba(245,214,140,.5)'); } }
  R(g, x - hep - 14, dinh - 12, hep * 2 + 28, 22, 10, '#8a6434'); for (let px = -hep; px <= hep; px += 46) line(g, [[x + px - 10, dinh - 16], [x + px + 10, dinh + 14]], 7, '#6e4e28');
}
function luNuoc(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-42, -148); g.bezierCurveTo(-104, -122, -96, -20, -50, 0); g.lineTo(50, 0); g.bezierCurveTo(96, -20, 104, -122, 42, -148); g.closePath(); g.fillStyle = rg(g, -30, -100, 10, 130, ['#b98258', '#8a5636', '#54301f']); g.fill(); St(g, 4, '#3f2416'); R(g, -52, -166, 104, 24, 10, '#9a6440'); St(g, 4, '#3f2416'); curve(g, -76, -96, 0, -76, 76, -96, 5, 'rgba(255,220,180,.25)'); E(g, -36, -108, 12, 26, 'rgba(255,240,220,.22)', .5);
  line(g, [[-20, -168], [62, -214]], 9, '#7c5a2c'); E(g, -22, -168, 30, 14, '#c79c5a'); St(g, 4, '#6e4a22'); g.restore(); }
// ruong lua: mot hang cum lua tren mat dat (dat trong layer o do sau Z), ngon tru bong
function hangLua(g, x0, x1, buoc, cao, mau, seed, chin = 0) { const r = rng(seed); for (let x = x0; x <= x1; x += buoc) { const px = x + (r() - .5) * buoc * .5, h = cao * (.75 + r() * .45);
  for (let i = 0; i < 9; i++) { const a = (i - 4) * .14 + (r() - .5) * .14, ex = px + Math.sin(a) * h * 1.05, ey = -Math.cos(a) * h; g.beginPath(); g.moveTo(px + (i - 4) * 2.4, 2); g.quadraticCurveTo(px + Math.sin(a) * h * .45, ey * .9, ex, ey + Math.abs(a) * h * .5); St(g, 4.2, i % 3 ? mau : sang(mau, .25)); if (chin && i % 2) E(g, ex, ey + Math.abs(a) * h * .5 + 4, 3.4, 8, '#e8c25a', a); } } }
function hangCayXa(g, y, seed, c0, c1) { const r = rng(seed); for (let x = -2600; x <= 2600; x += 74) { const k = 1 + r() * .9, cy = y - 34 * k - r() * 30; for (let i = 0; i < 6; i++) E(g, x + (r() - .5) * 110, cy + (r() - .3) * 56, 36 * k * (.6 + r() * .5), 30 * k * (.6 + r() * .5), i < 3 ? c1 : c0); E(g, x, y - 8, 70, 30, c1); } }

// ---------- boi canh ----------
const TROI = { sang: ['#6fb6e8', '#cfe9ee', '#ffe9c4'], trua: ['#3f9fe0', '#a9dcf0', '#eef6d8'], chieu: ['#6b5a9c', '#f09a78', '#ffd08a'] };
function xaQue(g, C, t, gio) { // troi, rang cay xa, ruong: dung chung cho san va duong lang
  const chieu = gio === 'chieu';
  troi(g, TROI[gio], 1100);
  if (chieu) { glow(g, 800, 640, 380, '#ffd58a', .75); E(g, 800, 640, 58, 58, '#fff0c0'); }
  may(g, (260 + t * 7) % 1500 - 160, 330, 1.15, 3, chieu ? '#ffd9b8' : '#fff8ee', chieu ? '#c9789a' : '#b9cfe6'); may(g, (900 + t * 4) % 1500 - 160, 520, .75, 9, chieu ? '#ffd9b8' : '#fff8ee', chieu ? '#c9789a' : '#b9cfe6');
  layer(g, C, 'xa-' + gio, 3000, [-2700, -900, 2700, 140], x => { doi(x, -210, 80, chieu ? '#8d6f92' : '#9cc3c6', chieu ? '#77577c' : '#82afb4', 4, -2700, 2700, .0026); x.save(); x.translate(0, -60); x.scale(1.9, 2.6); hangCayXa(x, 0, 5, chieu ? '#6e5468' : '#6d9a82', chieu ? '#584058' : '#57856e'); x.restore(); }, { blur: 2 });
  dat(g, C, chieu ? '#c0a850' : '#a9c455', chieu ? '#8a6a38' : '#7a9a3a');
  const lua = chieu ? ['#b0a046', '#c2a23c', '#a0903a', '#c9a83e'] : ['#93c048', '#7fb038', '#9cc84a', '#6ea232'];
  [[2300, 30, 30, 0], [1800, 32, 40, 1], [1450, 34, 50, 2], [1150, 36, 58, 3], [900, 40, 66, 1]].forEach(([Z, buoc, cao, m], i) => {
    const w = Z * 1.15; layer(g, C, 'lua' + i + '-' + gio, Z, [-w, -150, w, 40], x => { R(x, -w, -4, w * 2, 12, 4, chieu ? '#8a6440' : '#9c8250'); hangLua(x, -w, w, buoc, cao, lua[m], 11 + i, chieu && i > 1 ? 1 : 0); }, { blur: i < 2 ? 1.6 : .6 });
  });
}
function nenDat(g, C, gio, id, z0, c0, c1) { // nen dat tu do sau z0 ra truoc: dom dat, soi, soi sang, bui co
  const chieu = gio === 'chieu', [, yXa] = proj(C, 0, 0, z0);
  g.fillStyle = lg(g, 0, yXa, 0, H, [chieu ? '#dca874' : c0, chieu ? '#ae7454' : c1]); g.beginPath(); g.moveTo(0, yXa); for (let x = 0; x <= W; x += 60) g.lineTo(x, yXa + noise((x / C.z + C.x) * .012, 3) * 7 * C.z); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
  const r = rng(77);
  for (let i = 0; i < 60; i++) { const X = (r() - .5) * 2600, Z = lerp(-330, z0 - 40, r()); if (F + Z - C.cz < 120) continue; const [sx, sy, s] = proj(C, X, 0, Z); const rx = (60 + r() * 130) * s; if (sx < -rx || sx > W + rx || sy > H + 60) continue; g.save(); g.translate(sx, sy); g.scale(1, .2); E(g, 0, 0, rx, rx, rg(g, 0, 0, 0, rx, [[0, r() < .5 ? 'rgba(120,70,40,.26)' : 'rgba(255,226,180,.3)'], [1, 'rgba(160,110,70,0)']])); g.restore(); }
  for (let i = 0; i < 620; i++) { const X = (r() - .5) * 2600, Z = lerp(-330, z0 - 30, r()); if (F + Z - C.cz < 120) continue; const [sx, sy, s] = proj(C, X, 0, Z); if (sx < -20 || sx > W + 20 || sy > H + 20) continue; const k = r(), a = (2 + r() * r() * 9) * s; E(g, sx, sy + a * .25, a, a * .45, 'rgba(92,52,32,.34)'); E(g, sx, sy - a * .08, a * .9, a * .36, k < .5 ? '#b98a64' : '#e9c79a'); }
}
function vetDuong(g, C, z, rong, gio) { // vet banh xe chay ngang duong lang
  const tr = [], du = []; for (let X = -1700; X <= 1700; X += 100) { const w = noise(X * .006, z) * 14; tr.push(proj(C, X, 0, z + rong + w).slice(0, 2)); du.push(proj(C, X, 0, z - rong + w).slice(0, 2)); }
  P(g, [...tr, ...du.reverse()], gio === 'chieu' ? 'rgba(96,52,40,.2)' : 'rgba(120,76,44,.17)');
}
function coVien(g, C, z, x0, x1, buoc, s0, gio, seed) { const r = rng(seed); for (let X = x0; X <= x1; X += buoc) { const Z = z + (r() - .5) * 60, XX = X + (r() - .5) * buoc * .8; if (F + Z - C.cz < 120) continue; const [sx, sy, s] = proj(C, XX, 0, Z); if (sx < -90 || sx > W + 90) continue; co(g, sx, sy, s * s0 * (.7 + r() * .7), gio === 'chieu' ? (r() < .5 ? '#8a8a36' : '#a89040') : (r() < .5 ? '#5f9636' : '#7fb040'), 0, seed + X); } }
function sanGach(g, C, gio) { // san gach tau truoc nha: hang gach so le theo phoi canh
  const r = rng(13), chieu = gio === 'chieu', dai = 46;
  for (let k = 0, z = 330; z > -440; k++, z -= dai) {
    for (let X = -620 + (k % 2) * 33; X < 620; X += 66) { const c = r(); if (F + z - dai - C.cz < 120) continue; const q = [[X + 1.5, z - 1.5], [X + 64.5, z - 1.5], [X + 64.5, z - dai + 1.5], [X + 1.5, z - dai + 1.5]].map(([a, b]) => proj(C, a, 0, b).slice(0, 2)); if (q[1][0] < -10 || q[0][0] > W + 10 || q[0][1] > H + 40) continue;
      const nen = chieu ? ['#bb7a5c', '#c08062', '#b47356', '#bd7d5f'] : ['#c4825e', '#c98964', '#bd7b58', '#c78661']; P(g, q, nen[(c * 4) | 0]); line(g, [q[3], q[0], q[1]], Math.max(1, 2.4 * C.z), 'rgba(255,214,170,.28)'); if (c > .9) E(g, lerp(q[0][0], q[2][0], r()), lerp(q[0][1], q[2][1], r()), 14 * C.z, 3 * C.z, 'rgba(70,90,40,.3)'); }
  }
}
function san(g, C, t, gio = 'sang') { // san nha: nha la, cau, chuoi, lu nuoc, luy tre
  xaQue(g, C, t, gio);
  const mo = gio === 'chieu' ? 0 : .12;
  layer(g, C, 'tre-' + gio, 760, [-1700, -1150, 1700, 30], x => { for (const [px, h, s] of [[-1320, 700, 1], [-950, 820, 2], [-640, 640, 3], [720, 760, 4], [1060, 880, 5], [1420, 660, 6]]) buiTre(x, px, 0, h, s, mo + .08); }, { blur: 1.2 });
  nenDat(g, C, gio, 'san', 470, '#d8ab6e', '#b98258');
  sanGach(g, C, gio); coVien(g, C, 455, -1500, 1500, 52, .85, gio, 61); coVien(g, C, 200, -900, -640, 40, .8, gio, 62); coVien(g, C, 200, 640, 900, 40, .8, gio, 63); coVien(g, C, -90, -900, -650, 46, .9, gio, 64); coVien(g, C, -90, 650, 900, 46, .9, gio, 65);
  layer(g, C, 'nha-' + gio, 470, [-1100, -1150, 1100, 40], x => { cayCau(x, -560, 0, 1000, 40, 21, .05); cayCau(x, -440, 0, 800, -30, 22, .03); nhaLa(x, 10, 0, 660, 560); buiChuoi(x, 500, 0, 1.15, 41); luNuoc(x, -370, 0, 1); luNuoc(x, -470, 6, .72); });
}
function duongLang(g, C, t, gio = 'trua') { // duong dat dau lang: cay rom, gian hang duoi bong tre, cau ben ruong
  xaQue(g, C, t, gio);
  layer(g, C, 'bo-' + gio, 640, [-1600, -1200, 1600, 30], x => { buiTre(x, -760, 0, 860, 8, .06); cayCau(x, 400, 0, 760, 30, 23, .08); cayCau(x, 520, 0, 620, -24, 24, .1); buiChuoi(x, 780, 0, 1.05, 43); });
  nenDat(g, C, gio, 'duong', 640, '#e0b476', '#b78459');
  vetDuong(g, C, 250, 36, gio); vetDuong(g, C, -40, 30, gio); coVien(g, C, 615, -1700, 1700, 40, 1, gio, 71); coVien(g, C, 560, -1700, 1700, 95, .7, gio, 72); coVien(g, C, 118, -900, 900, 260, .55, gio, 73);
}
function bep(g, t) { // goc bep: vach go, gieng nang som qua cua so, bep cui
  g.fillStyle = lg(g, 0, 0, 0, H, ['#3b2418', '#6c4229', '#8a5734']); g.fillRect(0, 0, W, H);
  const r = rng(5); for (let x = 0; x < W; x += 118) { g.fillStyle = rgba(r() < .5 ? '#000000' : '#ffd9a8', .05); g.fillRect(x, 0, 116, 1300); line(g, [[x, 0], [x, 1300]], 4, 'rgba(30,14,8,.5)'); for (let i = 0; i < 5; i++) curve(g, x + 20 + r() * 80, r() * 1200, x + 40 + r() * 50, r() * 1200 + 60, x + 20 + r() * 80, r() * 1200 + 130, 2, 'rgba(40,18,8,.28)'); }
  R(g, 110, 420, 330, 380, 12, lg(g, 0, 420, 0, 800, ['#cfeaf6', '#ffe9b8'])); g.save(); g.beginPath(); g.rect(110, 420, 330, 380); g.clip(); buiChuoi(g, 330, 830, .8, 44); g.restore();
  for (const x of [190, 275, 360]) line(g, [[x, 420], [x, 800]], 12, '#6a4228'); R(g, 110, 420, 330, 380, 12, null); St(g, 18, '#8a5a32');
  glow(g, 275, 610, 620, '#ffe0a0', .3);
  R(g, 0, 1300, W, 620, 0, lg(g, 0, 1300, 0, 1920, ['#8a5c3e', '#4e2f20'])); line(g, [[0, 1300], [W, 1300]], 6, '#3b2418');
  R(g, 600, 448, 420, 24, 8, '#4a2c1c');
  const ro = (x, y, s) => { line(g, [[x, 470], [x, y - 66 * s]], 3, '#2a180e'); E(g, x, y, 70 * s, 70 * s, rg(g, x - 16, y - 16, 8, 90 * s, ['#e6bd74', '#b98544', '#7c5329'])); St(g, 9 * s, '#8d602e'); g.save(); g.beginPath(); g.arc(x, y, 58 * s, 0, TAU); g.clip(); for (let k = -60; k <= 60; k += 14) { line(g, [[x + k * s, y - 62 * s], [x + k * s, y + 62 * s]], 2.5, 'rgba(100,64,30,.6)'); line(g, [[x - 62 * s, y + k * s], [x + 62 * s, y + k * s]], 2.5, 'rgba(255,224,160,.45)'); } g.restore(); };
  ro(685, 660, 1.1); ro(850, 640, .85);
  line(g, [[975, 470], [975, 560]], 3, '#2a180e'); for (let i = 0; i < 9; i++) { const x = 975 + (i % 2 ? 17 : -17), y = 560 + i * 22; E(g, x, y, 20, 17, '#efe4d4'); St(g, 3, '#9a8a78'); curve(g, x - 8, y - 8, x, y + 4, x + 2, y + 14, 2, '#b9a890'); }
  for (let i = 0; i < 7; i++) line(g, [[880 + i * 28, 1300], [990 - i * 12, 1130 + (i % 3) * 18]], 20, i % 2 ? '#7a4a2a' : '#5e361e');
}
// ---------- do vat ----------
function batChe(g, x, y, s, day = 1, thia = false, khoi = 0, t = 0) { // bat su men lam, che dau do nuoc cot dua
  g.save(); g.translate(x, y); g.scale(s, s);
  if (day > 0) { E(g, 0, -30, 44, 17, '#f3ead6'); g.save(); g.beginPath(); g.ellipse(0, -30, 42, 15, 0, 0, TAU); g.clip(); const r = rng(9); for (let i = 0; i < 26 * day; i++) E(g, (r() - .5) * 74, -30 + (r() - .5) * 22, 7, 5, r() < .6 ? '#8a3b34' : r() < .5 ? '#7fae5a' : '#e8b85a'); curve(g, -30, -34, -4, -20, 30, -32, 6, 'rgba(255,252,240,.85)'); g.restore(); }
  g.beginPath(); g.moveTo(-48, -32); g.bezierCurveTo(-44, 4, -28, 16, 0, 16); g.bezierCurveTo(28, 16, 44, 4, 48, -32); g.quadraticCurveTo(0, -10, -48, -32); g.closePath(); g.fillStyle = lg(g, -48, 0, 48, 0, ['#ffffff', '#eef0f2', '#b9c2d2']); g.fill(); St(g, 3.5, '#5a6488');
  curve(g, -43, -14, 0, 4, 43, -14, 5, '#3f6db8'); for (const k of [-24, 0, 24]) E(g, k, -1 - Math.abs(k) * .16, 4, 4, '#3f6db8'); R(g, -20, 14, 40, 8, 3, '#e4e7ee'); St(g, 3, '#5a6488');
  g.beginPath(); g.ellipse(0, -32, 48, 18, 0, 0, TAU); St(g, 4, '#5a6488');
  if (thia) { line(g, [[10, -32], [58, -70]], 9, '#8a92a6'); line(g, [[10, -32], [58, -70]], 4, '#e6eaf2'); }
  g.restore();
}
function napDay(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); E(g, 0, 0, 52, 14, '#eef0f2'); St(g, 3.5, '#5a6488'); curve(g, -40, -1, 0, 9, 40, -1, 4, '#3f6db8'); E(g, 0, -4, 30, 8, '#ffffff'); St(g, 3, '#5a6488'); E(g, 0, -10, 9, 5, '#3f6db8'); g.restore(); }
function laLot(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, .34 * s); E(g, 0, 0, 84, 84, '#5d9a40'); St(g, 6, '#3f7230'); for (let i = 0; i < 12; i++) line(g, [[0, 0], [Math.cos(i * .52) * 76, Math.sin(i * .52) * 76]], 4, '#8fc25c'); g.restore(); }
function chongTre(g, x, y, w) { // chong tre thap: mat nan y-72, bon chan, thanh giang
  for (const px of [x - w / 2 + 22, x + w / 2 - 22]) { line(g, [[px, y - 58], [px, y + 2]], 22, '#7a5a24'); line(g, [[px - 3, y - 58], [px - 3, y]], 12, '#c2a04c'); line(g, [[px - 12, y - 24], [px + 12, y - 24]], 4, '#6a4c1c'); }
  line(g, [[x - w / 2 + 22, y - 24], [x + w / 2 - 22, y - 24]], 10, '#9a7a34');
  R(g, x - w / 2, y - 78, w, 30, 9, lg(g, 0, y - 78, 0, y - 48, ['#e0c268', '#a88634'])); St(g, 4, '#6a4c1c');
  for (let px = x - w / 2 + 30; px < x + w / 2 - 14; px += 30) line(g, [[px, y - 75], [px, y - 51]], 3, 'rgba(100,70,24,.6)'); line(g, [[x - w / 2 + 6, y - 70], [x + w / 2 - 6, y - 70]], 3, 'rgba(255,240,180,.7)');
}
function ghe(g, x, y, h) { for (const sd of [-1, 1]) line(g, [[x + sd * 44, y - h + 10], [x + sd * 56, y]], 15, '#7a4a2a'); R(g, x - 70, y - h - 6, 140, 22, 8, '#b9773e'); St(g, 4, '#5a3418'); }
function noiChe(g, x, y, s, t, day = 1) { g.save(); g.translate(x, y); g.scale(s, s); R(g, -78, -104, 156, 104, [14, 14, 46, 46], lg(g, -78, 0, 78, 0, ['#8a93a6', '#f0f3f8', '#b3bccd', '#707a90'])); St(g, 4.5, '#444b62'); E(g, 0, -104, 80, 22, '#dfe4ee'); St(g, 4.5, '#444b62'); E(g, 0, -103, 66, 15, '#5c4a44'); if (day > .1) E(g, 0, -103 + (1 - day) * 10, 62 * (.5 + day * .5), 12, '#e9dcc4');
  for (let i = 0; i < 3; i++) { const k = (t * .55 + i / 3) % 1; g.beginPath(); g.moveTo(-28 + i * 28, -112); g.quadraticCurveTo(-48 + i * 28 + Math.sin(t * 2 + i) * 14, -140 - k * 50, -22 + i * 28, -170 - k * 70); St(g, 8, `rgba(255,255,255,${.42 * Math.sin(Math.PI * k)})`); }
  line(g, [[46, -100], [104, -176]], 10, '#8a92a6'); g.restore(); }
const bung = (ch, o = {}) => ({ hl: o.hl || [12, 58], hr: o.hr || [-12, 58], armFront: [-1, 1], cam: { l: { truc: .5, m: -1, kep: true }, r: { truc: -.5, kep: true }, ve: (g, sy) => batChe(g, o.x || 0, sy + (o.y ?? 88), o.s || .92, o.day ?? 1, o.thia) } });

const VIDEO = {
  title: 'BÁT CHÈ|CUỐI GÁNH', accent: '#ffd84a', titleY: 300, titleSize: 112, subY: 1500, music: 'nhe-nhang', anhSang: 'nang', anhSangBia: 'nang',
  shots: (Q, QE, SC) => {
    const goc = (t0, cam, bg, ve, o = {}) => ({ t: t0, ...o, draw(g, t, u) { const C = makeCam(cam(u, t)); bg(g, C, t); ve(g, C, t, u); vignette(g, .34); } });
    const SAN = (g, C, t) => san(g, C, t), SANC = (g, C, t) => san(g, C, t, 'chieu'), DUONG = (g, C, t) => duongLang(g, C, t), CHIEU = (g, C, t) => duongLang(g, C, t, 'chieu'), BEP = (g, C, t) => bep(g, t);
    const may_ = (x0, x1, y0, y1, z0, z1) => u => ({ x: lerp(x0, x1, eio(u.k)), y: lerp(y0, y1, eio(u.k)), z: lerp(z0, z1, eio(u.k)) });
    // nhan vat o (X, Z) tren mat dat
    const dv = (g, C, ch, t, o) => actor(g, C, ch, { t, ...o });
    const vat = (g, C, X, Y, Z, fn) => at(g, C, X, Y, Z, fn);
    const hang = (g, C, t, day, bat = 3) => { // gian che cua me: ban thap, noi, chong bat
      vat(g, C, 0, 0, -20, x => { R(x, -170, -96, 340, 26, 8, '#b9773e'); St(x, 4, '#5a3418'); for (const px of [-146, 130]) R(x, px, -72, 18, 74, 5, '#8a5630'); noiChe(x, -64, -96, .86, t, day); for (let i = 0; i < bat; i++) batChe(x, 92, -116 - i * 24, .7, 0); }); };
    return [
      // 1. me ganh che ra khoi san, Na chay theo
      goc(0, may_(-60, 90, -330, -330, 1.18, 1.34), SAN, (g, C, t, u) => {
        const b = diBo(t, 0, 2.5, -190, 80, 140), n = diBo(t, .3, 2.55, -420, -130, 110);
        dv(g, C, ME, t, { x: b.x, face: .75, walk: b.walk, expr: 'happy', ...CAM_DO(ME, 'ganh', { walk: b.walk, hang: 'che' }) });
        dv(g, C, NA, t, { x: n.x, z: -40, face: .9, walk: n.walk, run: true, expr: 'surprise', hr: [70, -20] });
      }),
      // Na niu ao me
      goc(Q(1, 'Bé') - .15, may_(-20, -5, -255, -265, 2.15, 2.4), SAN, (g, C, t) => {
        const noi_ = noi(t, 1), giat = 6 * Math.sin(t * 11);
        dv(g, C, ME, t, { x: 95, z: 40, face: -.55, nod: .55, expr: 'tender', hl: [-30, 60] });
        dv(g, C, NA, t, { x: -80 + giat * .4, face: .55, nod: -.5, expr: noi_ > 0 ? 'happy' : 'worry', talk: noi_, lean: -.06, hr: [96, -18 + giat], hl: [-16, 70] });
      }, { in: 'whip' }),
      goc(Q(1, 'để') - .1, may_(40, 46, -380, -385, 2.45, 2.55), SAN, (g, C, t, u) => {
        dv(g, C, ME, t, { x: 40, face: -.35, expr: 'smile', nod: .25 + .35 * Math.sin(u.a * 9) * (1 - seg(u.a, .4, .8)) });
      }),
      // 2. gian hang dong khach
      goc(SC(2), may_(-20, 10, -300, -290, 1.16, 1.26), DUONG, (g, C, t, u) => {
        dv(g, C, ME, t, { x: -10, z: 90, face: -.5 + .9 * sm(seg(u.a, 1.4, 1.9)), sit: 1, seat: 55, dui: true, expr: 'happy', hr: [60, 20 + 30 * Math.sin(t * 5)] });
        dv(g, C, KHACH2, t, { x: -330, z: 60, face: .8, expr: 'laugh', ...bung(KHACH2, { y: 90, s: .9 }) });
        dv(g, C, KHACH3, t, { x: 175, z: 260, face: -.55, expr: 'happy', nod: .12 * Math.sin(t * 4), hr: [34, 8 + 26 * sm(seg(u.a, .6, 1.1))] });
        hang(g, C, t, 1 - .6 * u.k);
        dv(g, C, KHACH1, t, { x: 340, z: -30, face: -.8, expr: 'happy', ...bung(KHACH1, { y: 90, s: .95, thia: true }), tilt: .06 * Math.sin(t * 5) });
        dv(g, C, NA, t, { x: -175, z: -200, face: .65, sit: 1, seat: 34, dui: true, expr: 'awe', tilt: .08 * Math.sin(t * 2.2) });
      }, { in: 'whip' }),
      goc(Q(2, 'ngồi') - .2, may_(-20, -10, -215, -210, 2.1, 2.35), DUONG, (g, C, t) => {
        const t0 = Q(2, 'đếm'), dem = t < t0 ? 0 : Math.min(3, 1 + Math.floor((t - t0) / .45));
        vat(g, C, 0, 0, -20, x => { R(x, -185, -96, 345, 26, 8, '#b9773e'); St(x, 4, '#5a3418'); for (const px of [-165, 120]) R(x, px, -72, 18, 74, 5, '#8a5630'); noiChe(x, 108, -96, .7, t, .25); for (let i = 0; i < 3; i++) batChe(x, -90 + i * 70, -114 - (i + 1 === dem ? 10 : 0), .66, 1); if (dem) chu(x, String(dem), -90 + (dem - 1) * 70, -186, 46, { fill: '#ffd84a', lw: 10 }); });
        dv(g, C, NA, t, { x: -150, z: -60, face: .75, expr: t > Q(2, 'hồi') ? 'awe' : 'det', nod: .12 + .1 * Math.sin(t * 6), lean: .05, hr: [72, dem ? -2 + 7 * Math.sin(t * 14) : 30], kr: 'point', hl: [-20, 56] });
      }),
      // 3. cu gia la toi
      goc(SC(3), may_(70, 40, -300, -310, 1.34, 1.46), DUONG, (g, C, t, u) => {
        const b = diBo(t, u.s + .2, Q(3, 'tới.') + .2, 520, 225, 70);
        dv(g, C, ME, t, { x: -140, z: 80, face: .7 * sm(seg(u.a, .6, 1.2)), sit: 1, seat: 55, dui: true, expr: t > Q(3, 'một', 2) ? 'surprise' : 'smile' });
        vat(g, C, -30, 0, 0, x => { R(x, -110, -96, 220, 26, 8, '#b9773e'); St(x, 4, '#5a3418'); for (const px of [-90, 74]) R(x, px, -72, 18, 74, 5, '#8a5630'); noiChe(x, -34, -96, .72, t, .12); batChe(x, 66, -118, .86, 1, true); });
        dv(g, C, NA, t, { x: -270, z: -70, face: .8, sit: 1, seat: 40, dui: true, expr: t > Q(3, 'một', 2) ? 'worry' : 'happy' });
        dv(g, C, CU, t, { x: b.x, face: -.75, walk: b.walk == null ? null : b.walk, lean: -.07, nod: .25, expr: 'sleepy', ...CAM_DO(CU, 'gay', { tay: [-52, 84] }) });
      }, { in: 'dissolve' }),
      goc(Q(3, 'Cụ', 1) - .1, may_(200, 195, -350, -352, 2.5, 2.75), DUONG, (g, C, t, u) => {
        dv(g, C, CU, t, { x: 205, face: -.5, expr: 'sad', nod: .2, tilt: .05 * Math.sin(t * 3), talk: t > Q(3, 'bảo') && t < QE(3, 'bụng.') ? .25 + .25 * Math.sin(t * 17) : 0, hl: [34 + 6 * Math.sin(t * 4), 44], armFront: [-1] });
      }),
      // 4. me nhin Na
      goc(SC(4), may_(-10, 5, -340, -335, 2.2, 2.35), DUONG, (g, C, t, u) => {
        const quay = sm(seg(t, Q(4, 'rồi', 1) - .1, Q(4, 'rồi', 1) + .3));
        dv(g, C, ME, t, { x: 55, z: 30, face: lerp(-.85, .6, quay), expr: quay < .5 ? 'worry' : 'tender', nod: lerp(.4, .1, quay) });
        dv(g, C, NA, t, { x: -125, face: .7, nod: -.35, expr: 'worry', hl: [-8, 52], hr: [20, 40] });
      }),
      goc(Q(4, 'múc') - .1, may_(70, 90, -300, -300, 1.9, 2.05), DUONG, (g, C, t) => {
        const dua = eio(seg(t, Q(4, 'đưa') - .2, Q(4, 'đưa') + .5));
        dv(g, C, ME, t, { x: -60, face: .85, expr: 'smile', lean: .12 * dua, ...bung(ME, { hl: [lerp(20, 66, dua), 36], hr: [lerp(10, 84, dua), 38], x: lerp(10, 76, dua), y: 84 }) });
        dv(g, C, CU, t, { x: 200, face: -.8, expr: t > Q(4, 'lấy') ? 'happy' : 'surprise', nod: .2 + .2 * Math.sin(t * 7) * seg(t, Q(4, 'lấy'), Q(4, 'lấy') + .2), hl: [-84, 36], hr: [-40, 40], armFront: [-1] });
      }),
      goc(Q(4, 'Na', 2) - .1, may_(0, 4, -240, -235, 2.9, 3.25), DUONG, (g, C, t) => {
        const r = 4 * Math.sin(t * 26);
        dv(g, C, NA, t, { x: r, face: .15, nod: -.2, expr: 'cry', talk: noi(t, 4), hl: [-26, -44 + r], hr: [26, -44 - r], armFront: [-1, 1], squash: .03 * Math.sin(t * 13) });
      }, { in: 'flash' }),
      // 5. duong ve: Na di truoc, me theo sau
      goc(SC(5), may_(-80, 90, -300, -300, 1.3, 1.36), CHIEU, (g, C, t, u) => {
        const n = diBo(t, u.s, u.e, -120, 170, 105), m = diBo(t, u.s, u.e, -430, -170, 135);
        dv(g, C, ME, t, { x: m.x, z: 60, face: .8, walk: m.walk, expr: 'sad', nod: .2, ...CAM_DO(ME, 'ganh', { walk: m.walk, hang: false }) });
        dv(g, C, NA, t, { x: n.x, z: -50, face: .95, walk: n.walk, expr: 'grumpy', nod: .25, hl: [-6, 66], hr: [-30, 40], armFront: [-1, 1] });
      }, { in: 'whip' }),
      goc(Q(5, 'Vừa') - .1, may_(-90, -40, -260, -270, 1.75, 1.95), SANC, (g, C, t) => {
        const dung = Q(5, 'bỗng'), b = diBo(t, Q(5, 'Vừa') - .1, dung, -430, -150, 105), st = t >= dung;
        vat(g, C, 130, 0, 0, x => { chongTre(x, 0, 0, 300); laLot(x, -10, -78, 1); batChe(x, -10, -96, 1.05, 1, true); napDay(x, 92, -80, .85); });
        dv(g, C, NA, t, { x: b.x, face: st ? .7 : .9, walk: st ? null : b.walk, expr: st ? 'surprise' : 'grumpy', y: -34 * bat(t, dung, .28), nod: st ? -.1 : .25, hl: [lerp(-6, -62, eio(seg(t, dung, dung + .35))), lerp(56, -4, eio(seg(t, dung, dung + .35)))], hr: [lerp(6, 62, eio(seg(t, dung, dung + .35))), lerp(56, -4, eio(seg(t, dung, dung + .35)))] });
        if (t > dung) camXuc(g, ...proj(C, -60, -440, 0).slice(0, 2), '!', seg(t, dung, dung + 1.6));
      }, { in: 'dissolve' }),
      goc(Q(5, 'trên') - .05, may_(128, 122, -115, -110, 3.3, 4.0), SANC, (g, C, t) => {
        vat(g, C, 130, 0, 0, x => { chongTre(x, 0, 0, 300); laLot(x, -10, -78, 1); batChe(x, -10, -96, 1.05, 1, true); napDay(x, 92, -80, .85);
          for (let i = 0; i < 2; i++) { const k = (t * .5 + i / 2) % 1; x.beginPath(); x.moveTo(-26 + i * 28, -136); x.quadraticCurveTo(-44 + i * 28 + Math.sin(t * 2 + i) * 10, -158 - k * 24, -22 + i * 28, -180 - k * 36); St(x, 6, `rgba(255,255,255,${.5 * Math.sin(Math.PI * k)})`); } });
        const [sx, sy] = proj(C, 120, -120, 0); glow(g, sx, sy, 210, '#ffe9a8', .22 + .08 * Math.sin(t * 6));
      }),
      // 6. ba quat mo, roi hoi tuong buoi sang
      goc(SC(6), may_(50, 30, -225, -235, 2.0, 2.25), SANC, (g, C, t) => {
        vat(g, C, 40, 0, 10, x => chongTre(x, 0, 0, 430));
        vat(g, C, -80, -78, 0, x => batChe(x, 0, -18, 1.05, 1, true));
        dv(g, C, BA, t, { x: 110, face: -.55, sit: 1, seat: 66, dui: true, expr: 'happy', nod: .06 * Math.sin(t * 3), ...CAM_DO(BA, 'quat', { t }) });
      }, { in: 'fade' }),
      goc(Q(6, 'Thì') - .1, may_(-10, 10, -285, -290, 1.9, 2.1), BEP, (g, C, t) => {
        const muc = .5 + .5 * Math.sin((t - Q(6, 'múc')) * 5);
        vat(g, C, 100, 0, 0, x => { R(x, -150, -140, 300, 26, 8, '#a96c3c'); St(x, 4, '#4a2a14'); for (const px of [-126, 108]) R(x, px, -116, 18, 118, 5, '#7a4a2a'); noiChe(x, 46, -140, .92, t, .8); batChe(x, -84, -162, .95, seg(t, Q(6, 'múc'), Q(6, 'riêng') + .6), false); });
        dv(g, C, BA, t, { x: -125, face: .75, nod: .3, expr: t > Q(6, 'phần') ? 'happy' : 'calm', hr: [104 + 16 * muc, 16 - 20 * muc], hl: [66, 56] });
      }, { in: 'dissolve' }),
      // 7. Na dua thia dau cho me
      goc(SC(7), may_(-20, -10, -230, -235, 2.55, 2.75), SANC, (g, C, t) => {
        const ngam = t < Q(7, 'Con');
        dv(g, C, NA, t, { x: -10, face: ngam ? .05 : .7 * sm(seg(t, Q(7, 'Con'), Q(7, 'Con') + .4)), nod: ngam ? .35 : -.1, expr: ngam ? 'tender' : 'smile', tilt: .09 * Math.sin((t - SC(7)) * 2.6), lean: .03 * Math.sin((t - SC(7)) * 2.6), y: -5 * Math.abs(Math.sin((t - SC(7)) * 2.6)), ...bung(NA, { y: 76, s: .86, thia: true }) });
      }, { in: 'whip' }),
      goc(Q(7, 'đưa') - .15, may_(20, 30, -290, -300, 2.05, 2.25), SANC, (g, C, t) => {
        const k = eio(seg(t, Q(7, 'đưa'), Q(7, 'thìa') + .4));
        const me = dv(g, C, MEN, t, { x: 120, face: -.75, crouch: .72, nod: .15, expr: t > Q(7, 'mẹ.') ? 'cry' : 'surprise', hl: [-44, 60], hr: [-6, 66] });
        const na = dv(g, C, NA, t, { x: -70, face: .75, nod: -.25, expr: 'happy', hr: [lerp(40, 112, k), lerp(20, -34, k)], hl: [30, 40], armFront: [-1, 1], nam: { r: { truc: 1.1, m: 1, kep: true } }, or: (x, hx, hy) => { line(x, [[hx - 4, hy + 6], [hx + 54, hy - 20]], 10, '#8a92a6'); line(x, [[hx - 4, hy + 6], [hx + 54, hy - 20]], 4, '#e6eaf2'); E(x, hx + 58, hy - 22, 16, 10, '#f3ead6', -.4); St(x, 3, '#8a92a6'); E(x, hx + 57, hy - 25, 8, 5, '#8a3b34'); } });
        vat(g, C, -215, 0, -30, x => { ghe(x, 0, 0, 82); batChe(x, 0, -102, .85, 1); });
      }),
      // 8. duoi hang cau, hai me con an chung
      goc(SC(8), may_(75, 60, -255, -250, 1.72, 1.86), SANC, (g, C, t) => {
        vat(g, C, -10, 0, 30, x => chongTre(x, 0, 0, 440));
        dv(g, C, MEN, t, { x: 55, z: 10, face: -.65, sit: 1, seat: 66, dui: true, expr: 'laugh', tilt: -.08 + .03 * Math.sin(t * 2), hl: [-52, 40] });
        dv(g, C, NA, t, { x: -105, z: -10, face: .6, sit: 1, seat: 60, dui: true, expr: 'happy', tilt: .1 * Math.sin(t * 2.4), ...bung(NA, { y: 68, s: .86, thia: true, day: .6 }) });
        dv(g, C, BA, t, { x: 230, z: -30, face: -.75, sit: 1, seat: 60, dui: true, expr: 'happy', ...CAM_DO(BA, 'quat', { t }) });
      }, { in: 'dissolve' }),
      goc(Q(8, 'Bà') - .1, may_(60, 55, -255, -300, 1.86, 1.42), SANC, (g, C, t) => {
        vat(g, C, -10, 0, 30, x => chongTre(x, 0, 0, 440));
        dv(g, C, MEN, t, { x: 55, z: 10, face: -.65, sit: 1, seat: 66, dui: true, expr: 'happy', tilt: -.08, hl: [-52, 40] });
        dv(g, C, NA, t, { x: -105, z: -10, face: .55, sit: 1, seat: 60, dui: true, expr: 'laugh', tilt: .1 * Math.sin(t * 3), hr: [70, -30 + 16 * Math.sin(t * 6)], hl: [-4, 56] });
        dv(g, C, BA, t, { x: 230, z: -30, face: -.6, sit: 1, seat: 60, dui: true, expr: 'laugh', nod: .08 * Math.sin(t * 4), ...CAM_DO(BA, 'quat', { t }) });
        camXuc(g, ...proj(C, -20, -560, 0).slice(0, 2), 'tim', seg(t, Q(8, 'cười') - .2, Q(8, 'cười') + 1.4));
      }),
    ];
  },
  audio: (Q, QE, SC) => ({ amb: [[0, SC(2), 'birds', .5], [SC(2), SC(5), 'kids', .18], [SC(5), SC(6), 'wind', .35], [SC(6), 999, 'birds', .3], [SC(8), 999, 'crickets', .35]], sfx: [[Q(1, 'nhé!') + .3, 'pop', .35], [Q(3, 'chống'), 'knock', .25], [Q(4, 'Na', 2) - .1, 'whoosh', .35], [Q(5, 'bỗng'), 'pop', .5], [Q(5, 'trên'), 'sparkle', .45], [Q(8, 'cười'), 'chirp', .3]], silence: [] }),
  cover(g) {
    const C = makeCam({ x: 0, y: -320, z: 1.95 }); san(g, C, 0, 'chieu');
    at(g, C, 10, 0, 60, x => chongTre(x, 0, 0, 430));
    actor(g, C, NA, { t: .4, x: -110, face: .5, expr: 'cry', hl: [-24, -40], hr: [24, -40], armFront: [-1, 1] });
    actor(g, C, CU, { t: .4, x: 140, face: -.55, expr: 'happy', ...bung(CU, { y: 90, x: -30, hl: [-50, 40], hr: [0, 40] }) });
    vignette(g, .3);
    chu(g, 'MẸ HỨA', 540, 380, 150, { fill: '#fff', lw: 30 }); chu(g, 'MÀ!', 540, 560, 190, { fill: '#ffd84a', lw: 36 });
    chu(g, 'Bát chè cuối gánh đi đâu?', 540, 1570, 64, { fill: '#fff', lw: 16 });
  },
};
