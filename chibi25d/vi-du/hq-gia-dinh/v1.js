// Mau dung thu vien nhan vat (hq/nhan-vat.js): chuyen gia dinh mien que. Canh que ve ngay trong tep: luy tre,
// hang cau, bui chuoi, nha la, ruong lua, lu nuoc. Dieu moi goc co hanh dong va may quay di chuyen.
const NAU = { shirt: '#8c5b44', pants: '#4a3a40', tie: '#5a3a30' };
const ME = NGUOI('me', { them: ['non-la', 'khan-ran'], mau: NAU });
const MEN = NGUOI('me', { them: ['khan-ran'], mau: NAU });
const NA = NGUOI('be-gai', { mau: { shirt: '#f2748c' } });
const BA = NGUOI('ba', { do: 'ba-ba', mau: { shirt: '#8a6d9e', pants: '#4b4056' } });
const CU = NGUOI('ong', { pk: ['tai-beo', 'dep-le'], mau: { shirt: '#8d8676', pants: '#57514a', beoMau: '#8a8560', hair: '#e4e1e6', mustache: null, seed: 41 } });
const KHACH1 = NGUOI('bo');
const KHACH2 = NGUOI('co', { them: ['non-la'] });
const KHACH3 = NGUOI('chu');
const THO = NGUOI('anh'), BAC = NGUOI('bo', { them: ['non-la'], mau: { shirt: '#6a5a48' } });
const XE_DAP = XE('xe-dap'), XE_TRAU = XE('xe-trau');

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
  layer(g, C, 'xa-' + gio, 3000, [-2700, -900, 2700, 140], x => { doi(x, -210, 80, chieu ? '#8d6f92' : '#9cc3c6', chieu ? '#77577c' : '#82afb4', 4, -2700, 2700, .0026); x.save(); x.translate(0, -6); x.scale(1.9, 2.6); hangCayXa(x, 0, 5, chieu ? '#6e5468' : '#6d9a82', chieu ? '#584058' : '#57856e'); x.restore(); const r = rng(19); for (let px = -2600; px <= 2600; px += 190 + r() * 200) { if (r() < .3) cayCau(x, px, -40, 190 + r() * 90, r() * 30 - 15, (px | 0) + 7, .45); else buiTre(x, px, -30, 170 + r() * 110, (px | 0) + 3, .45); } }, { blur: 2 });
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
  for (let k = 0, z = 330; z > -720; k++, z -= dai) {
    for (let X = -620 + (k % 2) * 33; X < 620; X += 66) { const c = r(); if (F + z - dai - C.cz < 120) continue; const q = [[X + 1.5, z - 1.5], [X + 64.5, z - 1.5], [X + 64.5, z - dai + 1.5], [X + 1.5, z - dai + 1.5]].map(([a, b]) => proj(C, a, 0, b).slice(0, 2)); if (q[1][0] < -10 || q[0][0] > W + 10 || q[0][1] > H + 40) continue;
      const nen = chieu ? ['#bb7a5c', '#c08062', '#b47356', '#bd7d5f'] : ['#c4825e', '#c98964', '#bd7b58', '#c78661']; P(g, q, nen[(c * 4) | 0]); line(g, [q[3], q[0], q[1]], Math.max(1, 2.4 * C.z), 'rgba(255,214,170,.28)'); if (c > .9) E(g, lerp(q[0][0], q[2][0], r()), lerp(q[0][1], q[2][1], r()), 14 * C.z, 3 * C.z, 'rgba(70,90,40,.3)'); }
  }
}
const GA = { 2: CON_VAT('ga-mai', { seed: 2 }), 5: CON_VAT('ga-mai', { seed: 5, mau: '#f2e2c4', canh: '#d9c4a0' }) };
const GA_CON = [CON_VAT('ga-con', { seed: 1 }), CON_VAT('ga-con', { seed: 3 }), CON_VAT('ga-con', { seed: 4 })];
const VANG = CON_VAT('cho', { seed: 7 }), MUOP = CON_VAT('meo', { seed: 8, mau: '#9a9aa8', bung: '#ecebf0', soc: '#5f5f70' }), TRAU = CON_VAT('trau', { seed: 9 });
function san(g, C, t, gio = 'sang') { // san nha: nha la, cau, chuoi, lu nuoc, luy tre
  xaQue(g, C, t, gio);
  const mo = gio === 'chieu' ? 0 : .12;
  layer(g, C, 'tre-' + gio, 760, [-1700, -1150, 1700, 30], x => { for (const [px, h, s] of [[-1320, 700, 1], [-950, 820, 2], [-640, 640, 3], [720, 760, 4], [1060, 880, 5], [1420, 660, 6]]) buiTre(x, px, 0, h, s, mo + .08); }, { blur: 1.2 });
  nenDat(g, C, gio, 'san', 470, '#d8ab6e', '#b98258');
  sanGach(g, C, gio); coVien(g, C, 455, -1500, 1500, 52, .85, gio, 61); coVien(g, C, 200, -900, -640, 40, .8, gio, 62); coVien(g, C, 200, 640, 900, 40, .8, gio, 63); coVien(g, C, -90, -900, -650, 46, .9, gio, 64); coVien(g, C, -90, 650, 900, 46, .9, gio, 65);
  layer(g, C, 'nha-' + gio, 470, [-1100, -1150, 1100, 40], x => { cayCau(x, -560, 0, 1000, 40, 21, .05); cayCau(x, -440, 0, 800, -30, 22, .03); nhaLa(x, 10, 0, 660, 560); buiChuoi(x, 500, 0, 1.15, 41); luNuoc(x, -370, 0, 1); luNuoc(x, -470, 6, .72); });
  // ga mai mo thoc, ga con theo duoi me
  for (const [X, Z, sd, h] of [[-420, 150, 2, 1], [430, 120, 5, -1]]) conVat(g, C, GA[sd], { t, x: X, z: Z, face: h, cui: Math.max(0, Math.sin(t * 1.9 + sd)) });
  for (let i = 0; i < 3; i++) conVat(g, C, GA_CON[i], { t, x: -330 + i * 46 + 9 * Math.sin(t * 1.3 + i * 2), z: 96 - i * 14, face: -1, cui: Math.max(0, Math.sin(t * 2.7 + i * 1.8)) });
}
function duongLang(g, C, t, gio = 'trua') { // duong dat dau lang: cay rom, gian hang duoi bong tre, cau ben ruong
  xaQue(g, C, t, gio);
  layer(g, C, 'bo-' + gio, 640, [-1600, -1200, 1600, 30], x => { cayDa(x, -640, 0, 1.05); cayCau(x, 400, 0, 760, 30, 23, .08); cayCau(x, 520, 0, 620, -24, 24, .1); buiChuoi(x, 780, 0, 1.05, 43); });
  nenDat(g, C, gio, 'duong', 640, '#e0b476', '#b78459');
  vetDuong(g, C, 250, 36, gio); vetDuong(g, C, -40, 30, gio); coVien(g, C, 615, -1700, 1700, 40, 1, gio, 71); coVien(g, C, 560, -1700, 1700, 95, .7, gio, 72); coVien(g, C, 118, -900, 900, 260, .55, gio, 73);
  conVat(g, C, TRAU, { t, x: -250, z: 560, pose: 'an' });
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
function laLot(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-104, -2); g.lineTo(-92, -20); g.lineTo(-30, -26); g.lineTo(-22, -20); g.lineTo(-12, -28); g.lineTo(80, -24); g.quadraticCurveTo(112, -12, 100, 4); g.lineTo(44, 8); g.lineTo(34, 2); g.lineTo(24, 9); g.lineTo(-90, 6); g.closePath(); g.fillStyle = lg(g, 0, -28, 0, 9, ['#7cb84a', '#4f8c36']); g.fill(); St(g, 3, '#386b28'); line(g, [[-104, -6], [104, -8]], 4, '#a9d46c'); for (let k = -84; k < 90; k += 17) { line(g, [[k, -7], [k + 12, -24]], 1.8, 'rgba(190,230,130,.6)'); line(g, [[k, -7], [k + 12, 6]], 1.8, 'rgba(190,230,130,.6)'); } g.restore(); }
function cayDa(g, x, y, s) { // cay da dau lang: nhieu than quan vao nhau, re phu, tan day
  const r = rng(52); g.save(); g.translate(x, y); g.scale(s, s);
  for (const [dx, w, l] of [[-70, 54, -40], [-24, 70, -10], [34, 62, 26], [80, 40, 70]]) { g.beginPath(); g.moveTo(dx - w * .9, 6); g.quadraticCurveTo(dx - w * .25, -170, l - w * .3, -430); g.lineTo(l + w * .3, -430); g.quadraticCurveTo(dx + w * .25, -170, dx + w * .9, 6); g.closePath(); g.fillStyle = lg(g, dx - w, 0, dx + w, 0, ['#9a7c60', '#735840', '#54402e']); g.fill(); St(g, 3, '#4a3626'); curve(g, dx - w * .2, -10, dx, -200, l, -400, 3, 'rgba(50,32,20,.45)'); }
  for (const [ax, ay, bx, by] of [[-30, -330, -230, -520], [20, -360, 40, -600], [50, -320, 250, -500]]) curve(g, ax, ay, (ax + bx) / 2, (ay + by) / 2 + 40, bx, by, 26, '#6b5240');
  for (let i = 0; i < 26; i++) { const px = -300 + i * 24 + r() * 14, y0 = -470 + r() * 60, l = 90 + r() * 260; curve(g, px, y0, px + 8 - r() * 16, y0 + l * .5, px + 4 - r() * 8, y0 + l, 2 + r() * 2.4, '#8a6c50'); }
  const la = ['#2f6a3a', '#3f8244', '#55964a', '#6fab52'];
  for (let i = 0; i < 46; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .86; E(g, Math.cos(a) * d * 420, -590 + Math.sin(a) * d * 190, 80 + r() * 40, 58 + r() * 26, i % 3 ? '#2f6a3a' : '#3f8244'); }
  for (let i = 0; i < 520; i++) { const a = r() * TAU, d = Math.sqrt(r()), px = Math.cos(a) * d * 420, py = -590 + Math.sin(a) * d * 200; laNhon(g, px, py, r() * TAU, 34 + r() * 22, 11, la[clamp((-(py + 590) / 200 + 1) * 2 + r() * 1.4 - .7, 0, 3) | 0]); }
  g.restore(); }
function muoi(g, hx, hy, goc, dai = 74, day = 0) { const bx = hx + Math.cos(goc) * dai, by = hy + Math.sin(goc) * dai; line(g, [[hx - Math.cos(goc) * 14, hy - Math.sin(goc) * 14], [bx, by]], 10, '#8a92a6'); line(g, [[hx - Math.cos(goc) * 14, hy - Math.sin(goc) * 14], [bx, by]], 4, '#e6eaf2'); g.beginPath(); g.arc(bx, by, 20, 0, Math.PI); g.closePath(); g.fillStyle = '#c3cad8'; g.fill(); St(g, 3.5, '#5a6488'); if (day) E(g, bx, by, 18, 6, '#8a3b34'); }
function thiaMen(g, x0, y0, x1, y1, day = true) { line(g, [[x0, y0], [x1, y1]], 9, '#8a92a6'); line(g, [[x0, y0], [x1, y1]], 4, '#eef1f6'); E(g, x1, y1, 15, 9, '#f3ead6', Math.atan2(y1 - y0, x1 - x0)); St(g, 3, '#8a92a6'); if (day) E(g, x1, y1 - 3, 8, 5, '#8a3b34'); }
function mamNho(g, x, y, h) { for (const sd of [-1, 1]) line(g, [[x + sd * 30, y - h + 6], [x + sd * 42, y]], 12, '#7a4a2a'); E(g, x, y - h, 74, 18, '#b9773e'); St(g, 4, '#5a3418'); E(g, x, y - h - 4, 66, 13, '#cf9250'); }
function chongTre(g, x, y, w) { // chong tre thap: mat nan y-72, bon chan, thanh giang
  for (const px of [x - w / 2 + 22, x + w / 2 - 22]) { line(g, [[px, y - 58], [px, y + 2]], 22, '#7a5a24'); line(g, [[px - 3, y - 58], [px - 3, y]], 12, '#c2a04c'); line(g, [[px - 12, y - 24], [px + 12, y - 24]], 4, '#6a4c1c'); }
  line(g, [[x - w / 2 + 22, y - 24], [x + w / 2 - 22, y - 24]], 10, '#9a7a34');
  R(g, x - w / 2, y - 78, w, 30, 9, lg(g, 0, y - 78, 0, y - 48, ['#e0c268', '#a88634'])); St(g, 4, '#6a4c1c');
  for (let px = x - w / 2 + 30; px < x + w / 2 - 14; px += 30) line(g, [[px, y - 75], [px, y - 51]], 3, 'rgba(100,70,24,.6)'); line(g, [[x - w / 2 + 6, y - 70], [x + w / 2 - 6, y - 70]], 3, 'rgba(255,240,180,.7)');
}
function ghe(g, x, y, h) { for (const sd of [-1, 1]) line(g, [[x + sd * 44, y - h + 10], [x + sd * 56, y]], 15, '#7a4a2a'); R(g, x - 70, y - h - 6, 140, 22, 8, '#b9773e'); St(g, 4, '#5a3418'); }
function noiChe(g, x, y, s, t, day = 1, coMuoi = true) { g.save(); g.translate(x, y); g.scale(s, s); R(g, -78, -104, 156, 104, [14, 14, 46, 46], lg(g, -78, 0, 78, 0, ['#8a93a6', '#f0f3f8', '#b3bccd', '#707a90'])); St(g, 4.5, '#444b62'); E(g, 0, -104, 80, 22, '#dfe4ee'); St(g, 4.5, '#444b62'); E(g, 0, -103, 66, 15, '#5c4a44'); if (day > .1) E(g, 0, -103 + (1 - day) * 10, 62 * (.5 + day * .5), 12, '#e9dcc4');
  for (let i = 0; i < 3; i++) { const k = (t * .55 + i / 3) % 1; g.beginPath(); g.moveTo(-28 + i * 28, -112); g.quadraticCurveTo(-48 + i * 28 + Math.sin(t * 2 + i) * 14, -140 - k * 50, -22 + i * 28, -170 - k * 70); St(g, 8, `rgba(255,255,255,${.42 * Math.sin(Math.PI * k)})`); }
  if (coMuoi) line(g, [[46, -100], [104, -176]], 10, '#8a92a6'); g.restore(); }
const bung = (ch, o = {}) => { const s = o.s || .92; return CAM_DO(ch, 'bung', { ...o, rong: 42 * s, ve: (g, x, y) => batChe(g, x, y + 10 * s, s, o.day ?? 1, o.thia) }); };

const VIDEO = {
  title: 'BÁT CHÈ|CUỐI GÁNH', accent: '#ffd84a', titleY: 300, titleSize: 112, subY: 1545, music: 'nhe-nhang', anhSang: 'nang', anhSangBia: 'nang',
  shots: (Q, QE, SC) => {
    const goc = (t0, cam, bg, ve, o = {}) => ({ t: t0, ...o, draw(g, t, u) { const C = makeCam(cam(u, t)); bg(g, C, t); ve(g, C, t, u); vignette(g, .34); } });
    const SAN = (g, C, t) => san(g, C, t), SANC = (g, C, t) => san(g, C, t, 'chieu'), DUONG = (g, C, t) => duongLang(g, C, t), CHIEU = (g, C, t) => duongLang(g, C, t, 'chieu'), BEP = (g, C, t) => bep(g, t);
    const may_ = (x0, x1, y0, y1, z0, z1) => u => ({ x: lerp(x0, x1, eio(u.k)), y: lerp(y0, y1, eio(u.k)), z: lerp(z0, z1, eio(u.k)) });
    const dv = (g, C, ch, t, o) => actor(g, C, ch, { t, ...o });
    const vat = (g, C, X, Y, Z, fn) => at(g, C, X, Y, Z, fn);
    const di = (t, ta, tb, xa, xb, stride) => { const b = diBo(t, ta, tb, xa, xb, stride); return { x: b.x, walk: b.walk, chuky: stride }; }; // chan bam dat
    const hang = (g, C, t, day, bat = 3) => vat(g, C, 0, 0, -20, x => { R(x, -170, -96, 340, 26, 8, '#b9773e'); St(x, 4, '#5a3418'); for (const px of [-146, 130]) R(x, px, -72, 18, 74, 5, '#8a5630'); noiChe(x, -64, -96, .86, t, day, false); for (let i = 0; i < bat; i++) batChe(x, 92, -116 - i * 24, .7, 0); });
    const chongSan = (g, C) => vat(g, C, 130, 0, 0, x => { chongTre(x, 0, 0, 340); laLot(x, -40, -76, 1.05); batChe(x, -40, -98, 1.05, 1, true); napDay(x, 88, -80, .8); });
    const hoi = (x, t, x0, y0) => { for (let i = 0; i < 2; i++) { const k = (t * .5 + i / 2) % 1; x.beginPath(); x.moveTo(x0 + i * 28, y0); x.quadraticCurveTo(x0 - 18 + i * 28 + Math.sin(t * 2 + i) * 10, y0 - 22 - k * 24, x0 + 4 + i * 28, y0 - 44 - k * 36); St(x, 6, `rgba(255,255,255,${.5 * Math.sin(Math.PI * k)})`); } };
    const hoaCau = (g, t, n, seed) => { const r = rng(seed); for (let i = 0; i < n; i++) { const k = (t * (.05 + r() * .05) + r()) % 1, x = (r() * W + Math.sin(t * 1.4 + i) * 40 + W) % W, y = -40 + k * 1500; g.globalAlpha = .9 * Math.sin(Math.PI * clamp(k * 1.1)); E(g, x, y, 7, 4.5, i % 3 ? '#fff0b8' : '#f6d878', t * 2 + i); g.globalAlpha = 1; } };
    return [
      // 1. me ganh che ra dau lang, Na lon ton theo sau
      goc(0, may_(-165, 30, -325, -325, 1.12, 1.2), SAN, (g, C, t) => {
        const b = diNghieng(ME, t, -.4, 3.2, -330, 290, 'nang'), n = diNghieng(NA, t, -.4, 3.2, -590, -130);
        dv(g, C, ME, t, { ...b, expr: 'smile', ...CAM_DO(ME, 'ganh', { walk: b.walk, hang: 'che' }) });
        dv(g, C, NA, t, { ...n, z: -30, expr: 'happy' });
        conVat(g, C, VANG, { t, ...diVat(VANG, t, -.4, 3.2, -420, 40), z: -110, mood: 'vui' });
      }),
      // Na niu ta ao me
      goc(Q(1, 'Bé') - .15, may_(-5, 0, -255, -260, 1.95, 2.1), SAN, (g, C, t) => {
        const giat = 9 * Math.sin(t * 11);
        dv(g, C, ME, t, { x: 92, z: 30, face: -.6, nod: .5, expr: 'tender' });
        dv(g, C, NA, t, { x: -88 + giat * .3, face: .75, nod: -.45, expr: 'worry', lean: -.05, hr: [118 + giat, 42],
          or: (x, hx, hy) => { x.beginPath(); x.moveTo(hx - 4, hy - 7); x.quadraticCurveTo(hx + 20, hy - 14, hx + 52, hy - 36); x.lineTo(hx + 56, hy + 26); x.quadraticCurveTo(hx + 22, hy + 8, hx - 4, hy + 9); x.closePath(); x.fillStyle = ME.shirt; x.fill(); curve(x, hx - 4, hy - 7, hx + 20, hy - 14, hx + 50, hy - 34, 3.5, toi(ME.shirt, .5)); curve(x, hx - 4, hy + 9, hx + 22, hy + 8, hx + 54, hy + 25, 3.5, toi(ME.shirt, .5)); }, nam: { r: { truc: 1.35, m: 1 } } });
      }, { in: 'whip' }),
      // Na dan: mieng nhep theo loi
      goc(Q(1, 'nhớ') - .3, may_(-30, -38, -240, -242, 2.3, 2.5), SAN, (g, C, t) => {
        dv(g, C, ME, t, { x: 140, z: 90, face: -.65, nod: .35 + .25 * Math.sin(t * 8) * seg(t, Q(1, 'nhé!'), Q(1, 'nhé!') + .2), crouch: .5, expr: t > Q(1, 'nhé!') ? 'happy' : 'tender' });
        dv(g, C, NA, t, { x: -105, face: .55, nod: -.3, expr: 'awe', talk: noi(t, 1), tilt: .06 * Math.sin(t * 4), hr: [82, -30 + 5 * Math.sin(t * 9)], kr: 'open' });
      }),
      // 2. khach ghe dong, moi nguoi mot viec
      goc(SC(2), may_(-20, 10, -300, -290, 1.16, 1.26), DUONG, (g, C, t, u) => {
        xe(g, C, XE_DAP, { t, ...diXe(XE_DAP, t, u.s - .6, u.s + 5, -760, 760), z: 440, nen: true }, { lai: THO });
        const muc = .5 - .5 * Math.cos((t - SC(2)) * 2.5);
        dv(g, C, ME, t, { x: 0, z: 90, face: -.45, sit: 1, seat: 55, dui: true, expr: 'happy', hr: [lerp(-6, 66, muc), lerp(30, -8, muc)], armFront: [1], nam: { r: { truc: -.6, m: 1 } }, or: (x, hx, hy) => muoi(x, hx, hy, lerp(2.2, .9, muc), 66, muc > .5 ? 1 : 0) });
        const an = .5 - .5 * Math.cos(t * 3), T = (sd, x, y) => tayToi(KHACH2, sd, x, KHACH2.D.sy + y, .75); // tay trai do bat, tay phai mot thia tu bat len mieng
        const coT = { x: -370, z: 60, face: .75, expr: an > .7 ? 'calm' : 'happy', mouth: an > .7 ? 'o' : 'chew', hl: T(-1, 2, 84), hr: T(1, lerp(72, 86, an), lerp(44, 8, an)), armFront: [-1, 1], nam: { l: { do: true, m: -1 }, r: { truc: .9, m: 1, kep: true } },
          ol: (x, hx, hy) => batChe(x, hx + 2, hy - 14, .8, .8), or: (x, hx, hy) => thiaMen(x, hx, hy, lerp(8, 34, an), KHACH2.D.sy + lerp(46, -34, an), an > .1) };
        dv(g, C, KHACH2, t, coT);
        const tra = sm(seg(u.a, 1.0, 1.7));
        dv(g, C, KHACH3, t, { x: 190, z: 240, face: -.6, expr: 'smile', nod: .1 * Math.sin(t * 4), hl: [lerp(-46, -112, tra), lerp(88, 22, tra)], ol: (x, hx, hy) => { R(x, hx - 22, hy - 12, 40, 22, 4, '#7fbf8a'); St(x, 3, '#2f6a3a'); E(x, hx - 2, hy - 1, 7, 7, '#e8f4d8'); } });
        hang(g, C, t, 1 - .6 * u.k);
        dv(g, C, KHACH1, t, { x: 340, z: -30, face: -.8, expr: 'calm', mouth: 'chew', nod: .15 + .1 * Math.sin(t * 2.5), ...bung(KHACH1, { face: -.8, s: .95, thia: true }) });
        vat(g, C, -150, 0, -196, x => ghe(x, 0, 0, 40));
        dv(g, C, NA, t, { x: -150, z: -200, face: .65, sit: 1, seat: 34, dui: true, expr: 'awe', tilt: .08 * Math.sin(t * 2.2), hr: [22, 116], hl: [6, 118] });
      }, { in: 'whip' }),
      // Na dem: bat cu voi dan 3, 2, 1
      goc(Q(2, 'ngồi') - .2, may_(-25, -15, -215, -210, 2.1, 2.35), DUONG, (g, C, t) => {
        const moc = [Q(2, 'đếm'), Q(2, 'hồi') - .25, Q(2, 'chờ') + .05], lay = moc.map((m, i) => i ? sm(seg(t, m - .25, m + .15)) : 0);
        const con = t > moc[2] ? 1 : t > moc[1] ? 2 : 3;
        vat(g, C, 0, 0, -20, x => { R(x, -185, -96, 345, 26, 8, '#b9773e'); St(x, 4, '#5a3418'); for (const px of [-165, 120]) R(x, px, -72, 18, 74, 5, '#8a5630'); noiChe(x, 108, -96, .7, t, .1 + .1 * con, false);
          for (let i = 0; i < 3; i++) { const m = i === 2 ? moc[1] : i === 1 ? moc[2] : 1e9, vao = sm(seg(t, m - .4, m - .08)), ra = eio(seg(t, m - .08, m + .34)), bx = -52 + i * 62, X = bx + ra * 420, Y = -114 - Math.sin(Math.PI * Math.min(1, ra * 1.6)) * 26;
            if (ra < 1) { batChe(x, X, Y, .62, 1); if (vao > 0) { const hx = lerp(bx + 420, X + 30, vao); limb(x, [[hx + 300, Y - 40], [hx + 120, Y + 4], [hx + 10, Y + 2]], 30, '#5f7f5a', '#34482f'); E(x, hx, Y + 2, 20, 16, '#eab892'); St(x, 4, '#8a5a44'); } } } });
        dv(g, C, NA, t, { x: -160, z: -60, face: .75, expr: con < 3 ? 'worry' : 'det', nod: .12 + .08 * Math.sin(t * 7), lean: .06, kr: con > 1 ? 'point' : undefined, hr: [lerp(128, -4, lay[2]), lerp(40 + 7 * Math.sin(t * 14) * (1 - lay[2]), 22, lay[2])], hl: lay[2] ? [lerp(-30, 40, lay[2]), lerp(138, 22, lay[2])] : undefined, armFront: lay[2] > .4 ? [-1, 1] : undefined });
        if (t > moc[0]) vat(g, C, 36, -212, -20, x => chu(x, String(con), 0, 0, 60, { fill: '#ffd84a', lw: 11 }));
      }),
      // 3. cu gia chong gay di toi
      goc(SC(3), may_(90, 55, -295, -305, 1.34, 1.48), DUONG, (g, C, t, u) => {
        const b = diNghieng(CU, t, u.s - .2, Q(3, 'tới.') + .5, 500, 175, 'tha');
        dv(g, C, ME, t, { x: -140, z: 80, face: .7 * sm(seg(u.a, .6, 1.2)), sit: 1, seat: 55, dui: true, expr: t > Q(3, 'một', 2) ? 'surprise' : 'smile' });
        vat(g, C, -30, 0, 0, x => { R(x, -110, -96, 220, 26, 8, '#b9773e'); St(x, 4, '#5a3418'); for (const px of [-90, 74]) R(x, px, -72, 18, 74, 5, '#8a5630'); noiChe(x, -34, -96, .72, t, .12); batChe(x, 66, -118, .86, 1, true); });
        dv(g, C, NA, t, { x: -225, z: -70, face: .8, sit: 1, seat: 40, dui: true, expr: t > Q(3, 'một', 2) ? 'worry' : 'happy' });
        dv(g, C, CU, t, { ...b, nod: .28, expr: 'sleepy', sweat: true, ...CAM_DO(CU, 'gay', { tay: [-52, 84] }) });
      }, { in: 'dissolve' }),
      goc(Q(3, 'Cụ', 1) - .1, may_(215, 208, -285, -290, 2.0, 2.2), DUONG, (g, C, t) => {
        const xoa = Math.sin(t * 5);
        dv(g, C, CU, t, { x: 215, face: -.45, expr: t > Q(3, 'chưa') ? 'sad' : 'sleepy', nod: .24 + .05 * Math.sin(t * 2), lean: -.1 + .02 * Math.sin(t * 2.2), talk: t > Q(3, 'bảo') && t < QE(3, 'bụng.') ? .2 + .2 * Math.sin(t * 17) : 0, sweat: true, hr: [6 + 16 * xoa, 62 + 8 * Math.cos(t * 5)], kr: 'open', armFront: [1], ...(() => { const c = CAM_DO(CU, 'gay', { tay: [-60, 74] }); return { hl: c.hr, nam: { l: c.nam.r, r: undefined }, ol: c.or }; })() });
      }),
      // 4. me nhin Na
      goc(SC(4), may_(-10, 5, -340, -335, 2.2, 2.35), DUONG, (g, C, t) => {
        const quay = sm(seg(t, Q(4, 'rồi', 1) - .1, Q(4, 'rồi', 1) + .3));
        dv(g, C, ME, t, { x: 75, z: 30, face: lerp(-.85, .6, quay), expr: quay < .5 ? 'worry' : 'tender', nod: lerp(.4, .1, quay) });
        dv(g, C, NA, t, { x: -135, face: .75, nod: -.35, expr: 'worry' });
      }),
      // trao bat cho cu, Na dung truoc nhin theo
      goc(Q(4, 'múc') - .1, may_(30, 55, -295, -295, 1.62, 1.75), DUONG, (g, C, t) => {
        const dua = eio(seg(t, Q(4, 'đưa') - .2, Q(4, 'đưa') + .5));
        dv(g, C, ME, t, { x: -40, z: 30, face: .85, expr: 'smile', lean: .12 * dua, ...bung(ME, { face: .85, x: lerp(0, 70, dua), y: lerp(80, 62, dua) }) });
        dv(g, C, CU, t, { x: 230, face: -.8, expr: t > Q(4, 'lấy') ? 'happy' : 'surprise', nod: .2 + .2 * Math.sin(t * 7) * seg(t, Q(4, 'lấy'), Q(4, 'lấy') + .2), hl: [lerp(-60, -92, dua), lerp(50, 34, dua)], hr: [lerp(-70, -112, dua), lerp(58, 52, dua)], armFront: [1, -1] });
        dv(g, C, NA, t, { x: -190, z: -110, face: .85, nod: -.2 - .15 * dua, expr: dua > .6 ? 'scared' : 'surprise', hr: dua ? [lerp(40, 78, dua), lerp(134, -4, dua)] : undefined, kr: dua > .3 ? 'open' : undefined });
      }),
      // Na khoc oa
      goc(Q(4, 'Na', 2) - .1, may_(0, 2, -240, -232, 2.75, 3.3), DUONG, (g, C, t) => {
        const r = 5 * Math.sin(t * 24), nac = Math.abs(Math.sin(t * 8));
        const a = dv(g, C, NA, t, { x: r, face: 0, nod: -.12, tilt: .07 * Math.sin(t * 6), expr: 'oa', hl: [-50, 58 - 12 * nac], hr: [50, 58 - 12 * nac], squash: .045 * nac });
        const [hx, hy] = a.head, k = C.z * .97;
        for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const p = (t * 1.5 + i / 4 + (sd > 0 ? .12 : 0)) % 1, x = hx + sd * (56 + p * 80) * k, y = hy + (26 - 90 * p + 190 * p * p) * k, s = (9 - 2 * p) * k * .55; g.globalAlpha = 1 - p * p; g.beginPath(); g.moveTo(x - sd * s * 1.2, y - s * 2.6); g.quadraticCurveTo(x + s, y - s * .6, x + s, y); g.arc(x, y, s, 0, Math.PI); g.quadraticCurveTo(x - s, y - s * .6, x - sd * s * 1.2, y - s * 2.6); g.fillStyle = '#b8e6ff'; g.fill(); St(g, 2.5, '#4f8fc0'); g.globalAlpha = 1; }
      }, { in: 'flash' }),
      // 5. duong ve: Na di truoc, me ganh theo sau
      goc(SC(5), may_(-160, 180, -300, -300, 1.3, 1.36), CHIEU, (g, C, t, u) => {
        xe(g, C, XE_TRAU, { t, ...diXe(XE_TRAU, t, u.s - 1, u.s + 6, 230, 640), z: 430, nen: true }, { lai: BAC });
        const n = diNghieng(NA, t, u.s - .3, u.e + .5, -170, 370), m = diNghieng(ME, t, u.s - .3, u.e + .5, -540, 0, 'nang');
        dv(g, C, ME, t, { ...m, z: 60, expr: 'worry', nod: .24, ...CAM_DO(ME, 'ganh', { walk: m.walk, hang: 'che' }) });
        dv(g, C, NA, t, { ...n, z: -50, expr: 'grumpy', nod: .7, hr: [34, 34], hl: [26, 40] });
        conVat(g, C, VANG, { t, ...diVat(VANG, t, u.s - .3, u.e + .5, -40, 520), z: -120 });
      }, { in: 'whip' }),
      goc(Q(5, 'Vừa') - .1, may_(-80, -30, -255, -262, 1.75, 1.95), SANC, (g, C, t) => {
        const dung = Q(5, 'bỗng'), b = diNghieng(NA, t, Q(5, 'Vừa') - .2, dung, -285, -150), st = t >= dung, k = eio(seg(t, dung, dung + .35));
        chongSan(g, C);
        dv(g, C, NA, t, { x: b.x, view: st ? undefined : 'side', walk: st ? null : b.walk, buoc: b.buoc, sai: b.sai, face: st ? .75 : 1, expr: st ? 'surprise' : 'grumpy', y: -34 * bat(t, dung, .28), nod: st ? -.1 + .02 * Math.sin(t * 5) : .25, ...(st ? { hl: [lerp(-6, -86, k), lerp(56, 6, k)], hr: [lerp(6, 86, k), lerp(56, 6, k)], kl: 'open', kr: 'open' } : {}) });
      }, { in: 'dissolve' }),
      goc(Q(5, 'trên') - .05, may_(112, 106, -118, -112, 2.9, 3.35), SANC, (g, C, t) => {
        chongSan(g, C); vat(g, C, 90, 0, 0, x => hoi(x, t, -26, -138));
        const [sx, sy] = proj(C, 90, -122, 0); glow(g, sx, sy, 210, '#ffe9a8', .2 + .08 * Math.sin(t * 6));
      }),
      // 6. ba ngoi chong quat mo
      goc(SC(6), may_(50, 30, -225, -235, 2.0, 2.25), SANC, (g, C, t) => {
        vat(g, C, 40, 0, 10, x => chongTre(x, 0, 0, 430));
        vat(g, C, -80, -78, 0, x => { laLot(x, 0, 2, .9); batChe(x, 0, -18, 1.05, 1, true); });
        conVat(g, C, MUOP, { t, x: -150, z: -90, pose: 'nam', mood: t > SC(6) + 1.4 ? 'ngu' : 'n' });
        dv(g, C, BA, t, { x: 110, face: -.55, sit: 1, seat: 66, dui: true, expr: 'happy', nod: .06 * Math.sin(t * 3), tilt: .03 * Math.sin(t * 2.3), ...CAM_DO(BA, 'quat', { t }) });
      }, { in: 'fade' }),
      // buoi sang: ba muc che vao bat de danh
      goc(Q(6, 'Thì') - .1, may_(-10, 10, -285, -290, 1.9, 2.1), BEP, (g, C, t) => {
        const t0 = Q(6, 'Thì') - .1, p = ((t - t0) * .72) % 1, len = p < .5 ? eio(p * 2) : eio(2 - p * 2), day = clamp((t - t0 - .7) / 2.6);
        vat(g, C, 100, 0, 0, x => { R(x, -170, -140, 320, 26, 8, '#a96c3c'); St(x, 4, '#4a2a14'); for (const px of [-146, 108]) R(x, px, -116, 18, 118, 5, '#7a4a2a'); noiChe(x, 66, -140, .92, t, .8, false); batChe(x, -74, -162, .95, day, false);
          if (p > .7 && p < .98) line(x, [[-70, -232], [-72, -196]], 11, '#8a3b34'); });
        dv(g, C, BA, t, { x: -130, face: .75, nod: .3, expr: t > Q(6, 'phần') ? 'happy' : 'calm', hr: [lerp(112, 62, len), lerp(14, -26, len)], armFront: [1], nam: { r: { truc: -.5, m: 1 } }, or: (x, hx, hy) => muoi(x, hx, hy, lerp(.75, -.25, len), 72, p > .15 && p < .9 ? 1 : 0) });
      }, { in: 'dissolve' }),
      // 7. Na ngam bat che
      goc(SC(7), may_(-20, -12, -228, -232, 2.55, 2.75), SANC, (g, C, t) => {
        const k = t - SC(7);
        dv(g, C, NA, t, { x: -10, face: 0, nod: .34 + .05 * Math.sin(k * 2), expr: 'tender', tilt: .09 * Math.sin(k * 2.4), y: -5 * Math.abs(Math.sin(k * 2.4)), ...bung(NA, { s: .86, thia: true }) });
        vat(g, C, -10, 0, -40, x => hoi(x, t, -14, -172));
      }, { in: 'whip' }),
      // dut thia dau cho me
      goc(Q(7, 'Con') - .1, may_(5, 10, -250, -256, 1.9, 2.02), SANC, (g, C, t) => {
        const k = eio(seg(t, Q(7, 'đưa') - .1, Q(7, 'thìa') + .45)), toi_ = t > Q(7, 'cho');
        vat(g, C, -250, 0, -20, x => { ghe(x, 0, 0, 82); batChe(x, 0, -102, .85, .7); });
        const me = dv(g, C, MEN, t, { x: 160, face: -.9, crouch: .95, lean: -.12 * k, nod: .12, expr: toi_ ? 'calm' : 'surprise', mouth: k > .7 && !toi_ ? 'o' : undefined, tear: t > Q(7, 'mẹ.') });
        const mieng = [me.head[0] - 42 * me.s, me.head[1] + 70 * me.s];
        const stNa = { x: -140, face: .75, nod: -.12, expr: 'happy', lean: .1 * k, hr: [lerp(44, 140, k), lerp(30, -2, k)], armFront: [1], nam: { r: { truc: 1.2, m: 1 } } }, dich = vaoThan(C, NA, stNa, ...mieng);
        stNa.or = (x, hx, hy) => thiaMen(x, hx - 6, hy + 4, lerp(hx + 70, dich[0], k), lerp(hy - 20, dich[1], k), !toi_);
        dv(g, C, NA, t, stNa);
      }),
      // 8. duoi hang cau, hai me con an chung mot bat
      goc(SC(8), may_(74, 74, -262, -262, 1.34, 1.42), SANC, (g, C, t) => anChung(g, C, t), { in: 'dissolve' }),
      goc(Q(8, 'Bà') - .1, may_(74, 74, -262, -305, 1.42, 1.28), SANC, (g, C, t) => anChung(g, C, t)),
    ];
    function anChung(g, C, t) {
      vat(g, C, -470, 0, 260, x => cayCau(x, 0, 0, 720, 30, 91)); vat(g, C, 430, 0, 250, x => cayCau(x, 0, 0, 660, -26, 92)); vat(g, C, -360, 0, 300, x => cayCau(x, 0, 0, 600, -10, 93));
      vat(g, C, 0, 0, 40, x => chongTre(x, 0, 0, 470));
      // moi nguoi mot thia, thay nhau: k = 0 la xuong bat, 1 la len mieng
      const pha = lech => { const p = ((t - SC(8)) * .55 + lech) % 1; return p < .5 ? eio(clamp(p * 2.6)) : 1 - eio(clamp((p - .62) * 2.6)); };
      const a = pha(0), b = pha(.5);
      const thia = (ch, st, sd, k, h0, h1) => { // thia nam trong nam tay: dau thia di tu bat len mieng cua chinh nguoi do
        const bat = vaoThan(C, ch, st, ...proj(C, 4, -130, -70)), d0 = tamDau(ch, { ...st, lean: 0 }), mieng = [d0[0] + sd * 34, d0[1] + 74], tay = sd > 0 ? 'r' : 'l';
        // thia xoay quanh nam tay, dai khong doi giua duong (noi thang hai diem dich thi thia co ngan lai khi tay di ngang)
        const D = ch.D, s0 = viTriVai(D, sd, st.face, D.sy - D.hy2 - st.seat), tu = (m, d) => { const e = [d[0] - s0[0] - m[0] * (D.a + D.b) / 150, d[1] - s0[1] - m[1] * (D.a + D.b) / 150]; return [Math.hypot(e[0], e[1]), Math.atan2(e[1], sd * e[0])]; };
        const [l0, g0] = tu(h0, bat), [l1, g1] = tu(h1, mieng), l = lerp(l0, l1, k), a = lerp(g0, g1 < 0 ? g1 + TAU : g1, k);
        st[sd > 0 ? 'hr' : 'hl'] = [lerp(h0[0], h1[0], k), lerp(h0[1], h1[1], k)];
        st['o' + tay] = (x, hx, hy) => thiaMen(x, hx, hy, hx + sd * Math.cos(a) * l, hy + Math.sin(a) * l, k > .05 && k < .97); st.nam = { [tay]: { truc: sd * .9, m: sd, kep: true } }; return dv(g, C, ch, t, st); };
      thia(MEN, { x: 140, z: 10, face: -.55, sit: 1, seat: 66, dui: true, expr: b > .85 ? 'calm' : 'happy', mouth: b > .85 ? 'chew' : undefined, nod: .16 * (1 - b), hr: [-14, 128], armFront: [-1] }, -1, b, [-70, 20], [-50, 8]);
      thia(NA, { x: -135, z: 0, face: .6, sit: 1, seat: 60, dui: true, expr: a > .85 ? 'calm' : 'laugh', mouth: a > .85 ? 'chew' : undefined, nod: .16 * (1 - a), tilt: .05 * Math.sin(t * 2.4), hl: [6, 118], armFront: [1] }, 1, a, [92, -14], [74, 8]);
      vat(g, C, -8, 0, -70, x => { mamNho(x, 0, 0, 84); batChe(x, 0, -104, .92, .8); hoi(x, t, -18, -140); });
      dv(g, C, BA, t, { x: 300, z: -20, face: -.7, sit: 1, seat: 60, dui: true, expr: t > Q(8, 'cười') - .2 ? 'laugh' : 'happy', nod: .07 * Math.sin(t * 4), ...CAM_DO(BA, 'quat', { t }) });
      hoaCau(g, t, 22, 5);
    }
  },
  audio: (Q, QE, SC) => ({ amb: [[0, SC(2), 'birds', .5], [SC(2), SC(5), 'kids', .18], [SC(5), SC(6), 'wind', .35], [SC(6), 999, 'birds', .3], [SC(8), 999, 'crickets', .35]], sfx: [[Q(1, 'nhé!') + .3, 'pop', .35], [Q(3, 'chống'), 'knock', .25], [Q(4, 'Na', 2) - .1, 'whoosh', .35], [Q(5, 'bỗng'), 'pop', .5], [Q(5, 'trên'), 'sparkle', .45], [Q(8, 'cười'), 'chirp', .3]], silence: [] }),
  cover(g) {
    const C = makeCam({ x: 0, y: -320, z: 1.95 }); san(g, C, 0, 'chieu');
    at(g, C, 10, 0, 60, x => chongTre(x, 0, 0, 430));
    actor(g, C, NA, { t: .4, x: -130, face: 0, nod: -.1, tilt: -.06, expr: 'oa', hl: [-46, -2], hr: [46, -2] });
    actor(g, C, CU, { t: .4, x: 140, face: -.55, expr: 'tender', ...bung(CU, { face: -.55, x: -14 }) });
    vignette(g, .3);
    chu(g, 'MẸ HỨA', 540, 380, 150, { fill: '#fff', lw: 30 }); chu(g, 'MÀ!', 540, 560, 190, { fill: '#ffd84a', lw: 36 });
    chu(g, 'Bát chè cuối gánh đi đâu?', 540, 1570, 64, { fill: '#fff', lw: 16 });
  },
};
