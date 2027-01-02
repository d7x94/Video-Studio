// kho-vat.js - con vat, do vat, xe, cay, nen rut tu cac lo video da giao (2026-12-30, 31, 2027-01-01, 01-02). Goi qua VAT.ten(...).
// Chu ky: python3 hq/hq.py api kho-vat.js. Nhin thu: node hq/xem_vat.js vat.jpg. Ma goc giu nguyen, tru cho sua ghi trong CHANGELOG 0.28.0.
const VAT = (() => {
const M = {};

// ---------- thamCo, coMoTienCanh, cayLa, xaNui, lapLanh  (nguon: _nguon-chibi25d-2026-12-31/src/chung.js) ----------
(() => {
const BO_NHO = {};
function nho(key, w, h, ve) { if (!BO_NHO[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; ve(c.getContext('2d')); BO_NHO[key] = c; } return BO_NHO[key]; }
function thamCo(g, C, t, o = {}) {
  const c0 = o.xa || '#b9d67a', c1 = o.gan || '#5c9a4a', la = o.la || ['#6fae4c', '#88c45a', '#4f8c42'], seed = o.seed || 1;
  const hy = proj(C, 0, 0, 14000)[1];
  g.fillStyle = lg(g, 0, hy, 0, Math.max(H, hy + 200), [c0, mix(c0, c1, .55), c1]); g.fillRect(0, hy, W, H - hy + 40);
  const r0 = rng(seed * 7);
  for (let i = 0; i < 14; i++) { const [sx, sy, s] = proj(C, -1500 + r0() * 3000, 0, -150 + r0() * 1600); if (sy < H + 100) E(g, sx, sy, (160 + r0() * 240) * s, (20 + r0() * 30) * s, i % 2 ? '#ffffff14' : '#1c3a1a1c'); }
  for (const Z of [1700, 1000, 620, 380, 210, 80, -40, -130, -220]) {
    const r = rng(seed * 100 + (Z + 300)), span = Z > 700 ? 3400 : 1700, n = Z > 700 ? 60 : 34;
    const paths = la.map(() => new Path2D()); let lw = 1; const hoas = [];
    for (let i = 0; i < n; i++) {
      const X = -span / 2 + r() * span, ZZ = Z + (r() - .5) * 90, [sx, sy, s] = proj(C, X, 0, ZZ), h = 14 + r() * 24, k = (r() * la.length) | 0, hoa = r();
      if (sx < -60 || sx > W + 60 || sy > H + 60 || s <= 0) continue;
      const sw = Math.sin(t * 1.6 + X * .012) * 5 * s, p = paths[k]; lw = Math.max(1.2, 4.2 * s);
      for (const d of [-2, -1, 0, 1, 2]) { p.moveTo(sx + d * 4 * s, sy); p.quadraticCurveTo(sx + d * 7 * s, sy - h * s * .6, sx + d * 12 * s + sw, sy - h * s * (1 - Math.abs(d) * .18)); }
      if (o.hoa !== false && hoa < .07) hoas.push([sx, sy, s, h, sw, hoa < .035, la[k]]);
    }
    g.lineCap = 'round'; g.lineWidth = lw; paths.forEach((p, k) => { g.strokeStyle = la[k]; g.stroke(p); });
    for (const [sx, sy, s, h, sw, tr, col] of hoas) { const fy = sy - (h + 10) * s, fx = sx + sw; line(g, [[sx, sy], [fx, fy]], 2.5 * s, col); const mau = tr ? '#fff6e6' : (o.hoaMau || '#ffd24a'); for (let k = 0; k < 5; k++) { const a = k * TAU / 5; E(g, fx + Math.cos(a) * 7 * s, fy + Math.sin(a) * 6 * s, 6 * s, 5 * s, mau); } E(g, fx, fy, 4.5 * s, 4.5 * s, '#e08a2a'); }
  }
}
function tienCanh_(g, t, o = {}) { // co mo o hai goc duoi: ve mot lan, lac nhe
  const la = o.la || ['#3f7f38', '#57963f', '#35702f'], seed = o.seed || 3;
  for (const trai of [true, false]) {
    const c = nho('tc' + seed + trai + la[0], 420, 460, x => { x.filter = 'blur(9px)'; const r = rng(seed + (trai ? 1 : 2)); for (let i = 0; i < 13; i++) { const bx = 20 + r() * 230, h = 90 + r() * 240 * (1 - bx / 420), lean = (r() - .3) * 130, X = trai ? bx : 420 - bx, L = trai ? lean : -lean; x.beginPath(); x.moveTo(X - 18, 470); x.quadraticCurveTo(X + L * .2 - 4, 440 - h * .6, X + L, 440 - h); x.quadraticCurveTo(X + L * .2 + 16, 440 - h * .55, X + 20, 470); x.fillStyle = la[i % 3]; x.fill(); } });
    g.save(); g.translate(trai ? -40 : W + 40, H + 10); g.rotate(Math.sin(t * 1.4 + (trai ? 0 : 2)) * .025); g.drawImage(c, trai ? 0 : -420, -460); g.restore();
  }
}
function cayLa(x, X, Y, h, pal, seed = 1) { // cay tan tron nhieu khoi
  const r = rng(seed); P(x, [[X - h * .045, Y], [X - h * .022, Y - h * .5], [X + h * .022, Y - h * .5], [X + h * .05, Y]], '#6a4632');
  const cum = [[0, -.72, .27], [-.2, -.6, .2], [.21, -.62, .2], [-.11, -.85, .19], [.13, -.84, .18], [0, -.55, .19]];
  for (const [dx, dy, rr] of cum) E(x, X + dx * h, Y + dy * h + 6, rr * h, rr * h * .9, pal[0]);
  for (const [dx, dy, rr] of cum) E(x, X + dx * h - rr * h * .14, Y + dy * h - rr * h * .14, rr * h * .8, rr * h * .7, pal[1]);
  for (let i = 0; i < 34; i++) { const [dx, dy, rr] = cum[i % cum.length], a = r() * TAU, k = Math.sqrt(r()); E(x, X + (dx + Math.cos(a) * rr * k * .8 - rr * .15) * h, Y + (dy + Math.sin(a) * rr * k * .7 - rr * .18) * h, h * .028, h * .017, pal[2], -.5); }
}
function xaNui(g, C, t, id, o = {}) { // 3 lop: nui xa, doi co rung, hang cay gan chan troi
  const c = o.c || ['#9dbdd8', '#7fa9bd', '#6fa876', '#4f8a5c'];
  layer(g, C, 'n1' + id, 5200, [-5200, -2200, 5200, 400], x => { doi(x, -620, 300, c[0], c[1], 5, -5200, 5200); }, { blur: 4 });
  layer(g, C, 'n2' + id, 2600, [-3400, -1300, 3400, 400], x => { doi(x, -300, 140, c[2], c[3], 11, -3400, 3400); const r = rng(15); for (let i = 0; i < 90; i++) { const px = -3300 + r() * 6600; cayLa(x, px, -170 + r() * 130, 150 + r() * 130, o.cay ? o.cay[i % o.cay.length] : [toi(c[3], .12), c[3], c[2]], i); } }, { blur: 2.2 });
  layer(g, C, 'n3' + id, 1300, [-2200, -900, 2200, 200], x => { const r = rng(29); for (let i = 0; i < 26; i++) { const px = -2100 + r() * 4200; if (Math.abs(px - (o.trong || 0)) < 480) continue; cayLa(x, px, 10, 250 + r() * 260, o.cay ? o.cay[i % o.cay.length] : ['#356b3e', '#4d8c4a', '#86ba5e'], i + 40); } }, { blur: .8 });
}
function lapS(x, X, Y, r, col = '#fffbe0') { if (r <= 0) return; P(x, [[X, Y - r], [X + r * .22, Y - r * .22], [X + r, Y], [X + r * .22, Y + r * .22], [X, Y + r], [X - r * .22, Y + r * .22], [X - r, Y], [X - r * .22, Y - r * .22]], col); }
Object.assign(M, { thamCo, coMoTienCanh: tienCanh_, cayLa, xaNui, lapLanh: lapS });
})();

// ---------- boCau, antena, manSong, huyChuong, vuNo  (nguon: _nguon-chibi25d-2026-12-31/src/v1.js) ----------
(() => {
function chim(x, X, Y, s, o = {}) {
  const t = o.t || 0, f = o.face || 1, fly = o.fly || 0, pk = o.peck ? Math.max(0, Math.sin(t * 7 + (o.p || 0))) : 0, v = '#3b3550';
  x.save(); x.translate(X, Y); x.scale(s * f, s);
  if (!fly) for (const px of [-10, 12]) { line(x, [[px, -22], [px + 2, 0]], 6, '#d9706a'); line(x, [[px + 2, 0], [px + 16, 0]], 5, '#d9706a'); }
  P(x, [[-38, -52], [-92, -40], [-96, -26], [-40, -28]], '#6d7593'); St(x, 4, v); line(x, [[-86, -38], [-90, -27]], 8, '#3f4560');
  E(x, -8, -46, 48, 33, '#a3acc4', -.12); St(x, 4.5, v); E(x, 6, -36, 30, 20, '#c3c9da', -.1);
  const nx = 26 + pk * 16, ny = -80 + pk * 56;
  P(x, [[4, -66], [nx - 14, ny - 6], [nx + 14, ny + 6], [36, -40]], '#7d86a6'); E(x, (22 + nx) / 2, (-58 + ny) / 2 + 4, 14, 11, '#6fae9c', -.6); E(x, (22 + nx) / 2 - 2, (-58 + ny) / 2 - 5, 12, 8, '#9a7ab8', -.6);
  E(x, nx + 3, ny - 8, 23, 21, '#8d96b3'); St(x, 4.5, v);
  P(x, [[nx + 23, ny - 12], [nx + 43, ny - 4], [nx + 23, ny + 1]], '#4a4356'); E(x, nx + 24, ny - 13, 7, 5, '#eeeaf2');
  E(x, nx + 10, ny - 11, 9, 9, '#fff'); E(x, nx + 11, ny - 11, 6.5, 6.5, '#e8892e'); E(x, nx + 12, ny - 11, 3.6, 3.6, '#1a1220'); E(x, nx + 14, ny - 13, 1.6, 1.6, '#fff');
  if (o.halo) { x.beginPath(); x.ellipse(nx + 3, ny - 42, 24, 7, 0, 0, TAU); St(x, 6, '#ffd84a'); }
  const fa = fly ? Math.sin(t * 17 + (o.p || 0)) : 0;
  if (fly) { P(x, [[14, -58], [-24, -58 - 78 * fa], [-66, -54 - 56 * fa], [-30, -40]], '#8a93b0'); St(x, 4.5, v); line(x, [[-34, -54 - 44 * fa], [-52, -52 - 36 * fa]], 8, '#3f4560'); }
  else { x.beginPath(); x.moveTo(22, -58); x.quadraticCurveTo(-6, -22, -70, -38); x.quadraticCurveTo(-30, -72, 22, -58); x.fillStyle = '#8a93b0'; x.fill(); St(x, 4, v); line(x, [[-34, -52], [-42, -36]], 7, '#3f4560'); line(x, [[-18, -56], [-24, -34]], 7, '#3f4560'); }
  x.restore();
}
const phan = (x, X, Y, s, seed) => { const r = rng(seed); x.save(); x.translate(X, Y); x.scale(s, s); E(x, 0, 0, 30, 10, '#f4f2ea'); for (let i = 0; i < 7; i++) E(x, -34 + r() * 68, -8 + r() * 18, 4 + r() * 9, 3 + r() * 5, i % 3 ? '#f4f2ea' : '#c9c8b4'); x.restore(); };
function antena(x, o = {}) {
  const t = o.t || 0, k = o.quay == null ? 1 : o.quay, sach = o.sach || 0;
  x.save(); x.scale(k, 1);
  // vanh ray va khung do
  E(x, 40, 4, 430, 44, '#6b6473'); E(x, 40, -4, 410, 34, '#8d8794'); E(x, 40, -6, 380, 26, '#75705f');
  for (const px of [-300, -110, 150, 350]) { R(x, px - 16, -100, 32, 100, 8, '#565264'); E(x, px, 0, 30, 30, '#3f3b4c'); E(x, px, 0, 11, 11, '#a9a5b5'); }
  for (const [a, b] of [[-300, -110], [-110, 150], [150, 350]]) { line(x, [[a, -96], [b, -16]], 12, '#6a667a'); line(x, [[a, -16], [b, -96]], 12, '#6a667a'); }
  R(x, -330, -122, 700, 30, 10, '#77738a'); St(x, 5, '#423e52');
  // cabin o dau nho
  R(x, -400, -300, 170, 180, 14, '#c9b79a'); St(x, 6, '#5a4a40'); R(x, -372, -268, 66, 60, 8, '#ffe2a0'); St(x, 5, '#5a4a40'); R(x, -288, -240, 40, 120, 8, '#8a6a55');
  P(x, [[-418, -300], [-315, -352], [-212, -300]], '#9a4f43'); St(x, 6, '#5a2f2a');
  // than phieu: nho ben trai, loe dan len ben phai
  const g0 = lg(x, 0, -720, 0, -200, ['#eef1f6', '#b9c0ce', '#8b91a6']);
  P(x, [[-262, -250], [230, -720], [452, -560], [-250, -178]], g0); St(x, 8, '#4a4a62');
  P(x, [[-250, -178], [452, -560], [430, -250], [-216, -142]], '#848aa0'); St(x, 8, '#4a4a62');
  for (let i = 1; i < 8; i++) { const u = i / 8; line(x, [[lerp(-262, 230, u), lerp(-250, -720, u)], [lerp(-250, 452, u), lerp(-178, -560, u)]], 5, '#8f95aa'); line(x, [[lerp(-250, 452, u), lerp(-178, -560, u)], [lerp(-216, 430, u), lerp(-142, -250, u)]], 5, '#6d7288'); }
  line(x, [[-200, -283], [214, -682]], 10, '#ffffffaa');
  // mieng phieu
  P(x, [[230, -720], [520, -660], [520, -300], [430, -250], [452, -560]], '#c6ccd9'); St(x, 8, '#4a4a62');
  P(x, [[262, -690], [492, -640], [492, -332], [448, -306], [466, -562]], lg(x, 0, -690, 0, -310, ['#201a30', '#4a4560'])); St(x, 5, '#4a4a62');
  line(x, [[60, -140], [200, -430]], 22, '#5d596e'); line(x, [[330, -130], [300, -300]], 22, '#5d596e');
  if (!sach) { phan(x, 300, -600, .8, 3); phan(x, 40, -470, .7, 9); }
  else for (let i = 0; i < 6; i++) { const a = (t * .7 + i * .17) % 1; if (a < .5) lap(x, [-120, 60, 190, 330, 420, 500][i], [-330, -440, -640, -420, -560, -600][i], 30 * Math.sin(a * 2 * Math.PI)); }
  x.restore();
}
function lap(x, X, Y, r) { if (r <= 0) return; P(x, [[X, Y - r], [X + r * .22, Y - r * .22], [X + r, Y], [X + r * .22, Y + r * .22], [X, Y + r], [X - r * .22, Y + r * .22], [X - r, Y], [X - r * .22, Y - r * .22]], '#fffbe0'); }
function manSong(x, X, Y, w, t, o = {}) {
  x.save(); x.translate(X, Y); R(x, -w / 2 - 26, -w * .34 - 26, w + 52, w * .68 + 80, 24, '#6a5c6e'); St(x, 7, '#322a3c');
  R(x, -w / 2, -w * .34, w, w * .68, 14, '#0f2a24'); x.save(); x.beginPath(); x.rect(-w / 2, -w * .34, w, w * .68); x.clip();
  for (let i = 1; i < 5; i++) line(x, [[-w / 2 + i * w / 5, -w * .34], [-w / 2 + i * w / 5, w * .34]], 2, '#1f4a3e');
  for (const [col, lw] of [['#54ffb055', 14], ['#a8ffd0', 4]]) { const p = []; for (let i = 0; i <= 60; i++) { const u = i / 60; p.push([-w / 2 + 8 + u * (w - 16), noise(i * .83 + t * 23, 3) * .5 * w * .34 * (o.manh || 1) + Math.sin(i * 2.4 + t * 40) * w * .03]); } line(x, p, lw, col); } x.restore();
  for (let i = 0; i < 3; i++) { E(x, -w / 4 + i * w / 4, w * .34 + 26, 13, 13, i === 1 ? '#e0564a' : '#d8d2c0'); St(x, 4, '#322a3c'); }
  x.restore();
}
const huyChuong = (g, x, y, r, t) => { g.save(); g.translate(x, y); P(g, [[-r * .8, -r * 2.2], [-r * .15, -r * .4], [r * .2, -r * .7], [-r * .3, -r * 2.2]], '#3f6fd0'); P(g, [[r * .8, -r * 2.2], [r * .15, -r * .4], [-r * .2, -r * .7], [r * .3, -r * 2.2]], '#e0564a'); E(g, 0, 0, r, r, '#ffd23f'); St(g, r * .12, '#9a6a18'); E(g, 0, 0, r * .66, r * .66, '#ffe58a'); chu(g, '★', 0, 3, r, { fill: '#c98a18', lw: 0 }); glow(g, -r * .3, -r * .3, r * .8, '#fff', .5 + .3 * Math.sin(t * 6)); g.restore(); };
function vuNo(g, t, k, cx, cy) { // vu no lon: quang sang + song lan
  g.fillStyle = '#0a0824'; g.fillRect(0, 0, W, H); saoTroi(g, t, 240, 0, H, 11);
  glow(g, cx, cy, 90 + 900 * k, '#ff7a3a', .9 * (1 - k * .5)); glow(g, cx, cy, 60 + 520 * k, '#ffd27a', .95 * (1 - k * .4)); glow(g, cx, cy, 160, '#ffffff', 1 - k * .7);
  for (let i = 0; i < 7; i++) { const u = (k * 1.6 + i / 7) % 1; g.save(); g.globalAlpha = (1 - u) * .8; g.beginPath(); g.arc(cx, cy, 60 + u * 1300, 0, TAU); g.lineWidth = 16 - 10 * u; g.strokeStyle = i % 2 ? '#ffd27a' : '#8fd0ff'; g.stroke(); g.restore(); }
  const r = rng(5); for (let i = 0; i < 220; i++) { const a = r() * TAU, v = .15 + r(), d = v * k * 1100 + 20; const s = 2 + r() * 6 * v; E(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, s, ['#fff', '#ffd27a', '#ff8a5a', '#8fd0ff'][i % 4]); }
}
Object.assign(M, { boCau: chim, antena, manSong, huyChuong, vuNo });
})();

// ---------- haiLy, du, thungGo, mayBay, thong, leu, cayTao, conLa  (nguon: _nguon-chibi25d-2026-12-31/src/v2.js) ----------
(() => {
function haiLy(x, X, Y, s, o = {}) {
  const t = o.t || 0, mat = o.mat || 'n', v = '#4a2a1c', than = o.mau || '#a9683c', sang_ = o.sang || '#c98a55', bung = '#e9c29a', f = o.face || 1;
  x.save(); x.translate(X, Y); x.rotate(o.rot || 0); x.scale(s * f * (o.sx || 1), s * (o.sy || 1));
  // duoi det
  x.save(); x.translate(-44, -26); x.rotate(.18 + .16 * Math.sin(t * (o.vay || 3) + (o.p || 0))); E(x, -62, 0, 68, 34, '#5a4038', -.12); St(x, 5, v); x.clip(); for (let i = -5; i <= 5; i++) { line(x, [[-140 + i * 24, -40], [-90 + i * 24, 40]], 3, '#3d2a26'); line(x, [[-90 + i * 24, -40], [-140 + i * 24, 40]], 3, '#3d2a26'); } x.restore();
  for (const px of [-30, 34]) { E(x, px, -6, 26, 14, '#5a3a2a'); St(x, 4, v); }
  E(x, 0, -66, 62, 64, than); St(x, 5.5, v); E(x, 8, -54, 38, 46, bung);
  const tay = o.tay || 'om';
  for (const d of [-1, 1]) { const hx = tay === 'len' ? d * 82 : d * 26 + 8, hy = tay === 'len' ? -150 + 12 * Math.sin(t * 14 + d) : -68; line(x, [[d * 46, -84], [hx, hy]], 27, v); line(x, [[d * 46, -84], [hx, hy]], 19, than); E(x, hx, hy, 14, 13, '#6a4434'); St(x, 4, v); }
  // dau
  x.save(); x.translate(8, -168); x.rotate(o.tilt || 0);
  for (const d of [-1, 1]) { E(x, d * 58, -48, 22, 22, than); St(x, 5, v); E(x, d * 58, -48, 11, 11, '#d98a78'); }
  E(x, 0, 0, 78, 68, than); St(x, 5.5, v); E(x, -16, -26, 40, 26, sang_);
  E(x, 0, 24, 48, 33, bung);
  for (const d of [-1, 1]) {
    const ex = d * 31, ey = -12;
    if (mat === 'vui') { x.beginPath(); x.arc(ex, ey + 4, 12, Math.PI * 1.1, Math.PI * 1.9); St(x, 7, '#1c0f0c'); }
    else if (mat === 'chong') { x.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .55 + t * 6 * d, r = i * .6; x.lineTo(ex + Math.cos(a) * r, ey + Math.sin(a) * r); } St(x, 3.5, '#1c0f0c'); }
    else if (mat === 'so') { E(x, ex, ey, 18, 20, '#fff'); St(x, 4, v); E(x, ex, ey, 6, 6, '#1c0f0c'); }
    else { const nham = (t * .7 + (o.p || 0)) % 3 < .12; if (nham) line(x, [[ex - 10, ey], [ex + 10, ey]], 5, '#1c0f0c'); else { E(x, ex, ey, 11, 14, '#1c0f0c'); E(x, ex + 4, ey - 5, 4.5, 4.5, '#fff'); E(x, ex - 3, ey + 6, 2, 2, '#fff'); } }
    E(x, d * 50, 14, 13, 8, '#e8816e88');
  }
  if (mat === 'gian') for (const d of [-1, 1]) line(x, [[d * 46, -36], [d * 16, -26]], 7, '#1c0f0c');
  E(x, 0, 8, 17, 12, '#3a2018'); E(x, -4, 4, 6, 3, '#8a6a60');
  const mo = mat === 'so' || o.talk ? 14 * (o.talk == null ? 1 : o.talk) : 0;
  if (mo > 1) E(x, 0, 36 + mo / 2, 16, mo, '#5a1c1c');
  R(x, -15, 28, 14, 24, 3, '#fffdf2'); St(x, 3.5, v); R(x, 1, 28, 14, 24, 3, '#fffdf2'); St(x, 3.5, v);
  for (const d of [-1, 1]) for (const k of [0, 1]) line(x, [[d * 34, 20 + k * 10], [d * 74, 12 + k * 20]], 2.5, '#f4dcc0');
  if (o.phi) { R(x, -76, -66, 152, 26, 13, '#7a4a2a'); St(x, 4, v); for (const d of [-1, 1]) { E(x, d * 30, -53, 24, 19, '#bfe8ff'); St(x, 7, '#c9a24a'); E(x, d * 30 - 8, -60, 6, 4, '#fff'); } }
  x.restore();
  if (o.khan) { P(x, [[-46, -112], [58, -116], [34, -98], [-26, -96]], '#d0453a'); St(x, 4, '#7a2a24'); const w = 8 * Math.sin(t * 9); P(x, [[-30, -104], [-92, -96 + w], [-84, -78 + w]], '#d0453a'); St(x, 4, '#7a2a24'); }
  x.restore();
}
function du(x, X, Y, s, t, col = '#f2ead8', soc = '#d9574a') { // du: goc o diem treo
  x.save(); x.translate(X, Y); x.rotate(.09 * Math.sin(t * 2.1 + X * .01)); x.scale(s, s);
  for (const px of [-190, -100, 0, 100, 190]) line(x, [[0, 0], [px, -250]], 3.5, '#6a5a50');
  x.beginPath(); x.moveTo(-200, -250); x.bezierCurveTo(-190, -470, 190, -470, 200, -250);
  for (let i = 4; i >= 0; i--) { const a = -200 + i * 80; x.quadraticCurveTo(a + 40, -296 + 6 * Math.sin(t * 7 + i), a, -250); }
  x.fillStyle = col; x.fill(); x.save(); x.clip(); for (const [a, w] of [[-130, 60], [70, 60]]) P(x, [[0, -430], [a, -240], [a + w, -240]], soc); E(x, 110, -330, 150, 170, '#00000018'); E(x, -80, -390, 80, 36, '#ffffff55', -.4); x.restore();
  x.beginPath(); x.moveTo(-200, -250); x.bezierCurveTo(-190, -470, 190, -470, 200, -250); for (let i = 4; i >= 0; i--) { const a = -200 + i * 80; x.quadraticCurveTo(a + 40, -296 + 6 * Math.sin(t * 7 + i), a, -250); } x.closePath();
  St(x, 6, '#6a4a42'); x.restore();
}
function hop(x, X, Y, s, mo = 0) { // hop go hai nua, mo ra nhu va li
  x.save(); x.translate(X, Y); x.scale(s, s); const v = '#4a2f20';
  const nua = (d) => { x.save(); x.translate(d * 2, 0); x.translate(d * 110, 0); x.rotate(d * mo * 1.45); x.translate(-d * 110, 0); R(x, d < 0 ? -110 : 0, -120, 110, 120, 6, d < 0 ? '#c99256' : '#b98348'); St(x, 6, v); for (let i = 0; i < 3; i++) line(x, [[d < 0 ? -102 : 8, -92 + i * 30], [d < 0 ? -8 : 102, -92 + i * 30]], 4, '#8a5a30'); for (let i = 0; i < 4; i++) E(x, d * (18 + i * 24), -108, 5, 5, '#3a2a20'); x.restore(); };
  nua(-1); nua(1); if (mo < .05) { line(x, [[-30, -122], [-20, 0]], 8, '#efe0b8'); line(x, [[30, -122], [20, 0]], 8, '#efe0b8'); }
  x.restore();
}
function mayBay(x, X, Y, s, t, rot = 0) {
  x.save(); x.translate(X, Y); x.rotate(rot); x.scale(s, s); const v = '#3a3044';
  P(x, [[-330, -40], [-420, -150], [-360, -150], [-270, -46]], '#d9574a'); St(x, 6, v); E(x, -350, -30, 90, 18, '#c74a40'); St(x, 5, v);
  x.beginPath(); x.moveTo(230, -70); x.bezierCurveTo(120, -120, -120, -100, -380, -40); x.bezierCurveTo(-200, 20, 80, 80, 230, 56); x.closePath(); x.fillStyle = lg(x, 0, -110, 0, 70, ['#ffe7a8', '#f2b84a', '#c98528']); x.fill(); St(x, 7, v);
  line(x, [[-250, -30], [220, -6]], 16, '#d9574a');
  for (const px of [-10, 70]) { R(x, px, -72, 62, 46, 12, '#bfe8ff'); St(x, 5, v); line(x, [[px + 12, -64], [px + 26, -40]], 5, '#fff'); }
  R(x, -96, -40, 60, 76, 8, '#5a3a30'); St(x, 5, v);
  R(x, -130, -156, 340, 42, 20, '#d9574a'); St(x, 7, v); line(x, [[-20, -114], [0, -74]], 12, v); line(x, [[130, -114], [120, -76]], 12, v);
  E(x, 236, -8, 46, 68, '#9aa0b0'); St(x, 6, v); E(x, 290, -8, 20, 24, '#4a4458');
  const q = Math.cos(t * 41); E(x, 292, -8, 12, 130 * Math.abs(q) + 14, '#e8e4f088'); E(x, 292, -8, 9, 120 * Math.abs(Math.sin(t * 41)), '#ffffff55');
  for (const px of [30, 170]) { line(x, [[px, 40], [px + 14, 120]], 10, v); E(x, px + 16, 132, 34, 34, '#2c2838'); E(x, px + 16, 132, 12, 12, '#8a86a0'); }
  x.restore();
}
function thong(x, X, Y, h, c1, c2) { R(x, X - h * .035, Y - h * .2, h * .07, h * .22, 4, '#5a3c2c'); for (let j = 0; j < 4; j++) { const w = h * (.28 - j * .048), y = Y - h * .14 - j * h * .2; P(x, [[X - w, y], [X, y - h * .34], [X + w, y]], c1); P(x, [[X, y - h * .34], [X + w, y], [X + w * .15, y]], c2); } }
function leu(x, X, Y, s) { x.save(); x.translate(X, Y); x.scale(s, s); const r = rng(8); x.beginPath(); x.moveTo(-150, 0); x.quadraticCurveTo(-120, -190, 0, -200); x.quadraticCurveTo(130, -190, 160, 0); x.closePath(); x.fillStyle = '#8a6038'; x.fill(); St(x, 6, '#4a3020'); for (let i = 0; i < 40; i++) { const px = -110 + r() * 220, py = -170 + r() * 150; line(x, [[px, py], [px + 50 * (r() - .5), py + 26]], 9, i % 2 ? '#6a4628' : '#b07f4c'); } E(x, 0, -46, 34, 40, '#2c1c14'); x.restore(); }
function cayTao(x, X, gay) { x.save(); x.translate(X, 0); x.rotate(gay * 1.35); R(x, -16, -150, 32, 150, 8, '#7a5236'); St(x, 5, '#4a2f20'); tanLa(x, 0, -230, 130, 110, ['#3d7a3f', '#57a04c', '#8fcb62', '#c4ea8c'], X); for (let i = 0; i < 7; i++) E(x, -80 + i * 28, -230 + 46 * Math.sin(i * 2.4), 15, 15, '#e0483c'); x.restore(); }
function conLa(x, t) { // con la: chan dai, tai dai, di cham
  const v = '#3f2c24', c = '#8d6a50', toiC = '#72533f', w = t * 3.4;
  const chan = (px, pha, col) => { const a = Math.sin(w + pha) * .3, nhac = Math.max(0, Math.cos(w + pha)) * 16; const gx = px + Math.sin(a) * 66, gy = -74 - nhac * .4; line(x, [[px, -140], [gx, gy], [gx + Math.sin(a) * 30, -12 - nhac]], 30, v); line(x, [[px, -140], [gx, gy], [gx + Math.sin(a) * 30, -12 - nhac]], 21, col); R(x, gx + Math.sin(a) * 30 - 15, -18 - nhac, 30, 20, 7, '#2f221c'); };
  chan(-74, Math.PI, toiC); chan(76, 0, toiC);
  x.beginPath(); x.moveTo(-128, -190); x.quadraticCurveTo(-168 + 8 * Math.sin(t * 3), -150, -154, -90); St(x, 12, v); E(x, -154, -80, 15, 28, '#3f2c24');
  E(x, -8, -172, 132, 66, c); St(x, 7, v); E(x, -4, -140, 100, 30, '#c9a685');
  chan(-92, 0, c); chan(64, Math.PI, c);
  const nod = 7 * Math.sin(w * 2);
  P(x, [[68, -212], [130, -296 + nod], [176, -268 + nod], [122, -150]], c); St(x, 7, v); line(x, [[76, -222], [138, -300 + nod]], 20, '#3f2c24');
  for (const [dx, a] of [[132, -.35], [160, .12]]) { x.save(); x.translate(dx, -300 + nod); x.rotate(a + .06 * Math.sin(t * 2 + dx)); E(x, 0, -40, 15, 46, c); St(x, 6, v); E(x, 0, -38, 6, 30, '#d99a88'); x.restore(); }
  x.save(); x.translate(168, -270 + nod); x.rotate(.42); E(x, 8, 0, 54, 40, c); St(x, 7, v); E(x, 48, 10, 32, 29, '#d9bfa4'); St(x, 6, v); E(x, 56, 4, 5, 7, v); E(x, 4, -12, 10, 12, '#fff'); E(x, 6, -10, 6.5, 8, '#1c0f0c'); line(x, [[-9, -28], [18, -20]], 6, v); x.restore();
  R(x, -70, -250, 130, 20, 8, '#c0453a'); St(x, 4, v); line(x, [[-40, -236], [-30, -112]], 8, '#c0453a');
}
Object.assign(M, { haiLy, du, thungGo: hop, mayBay, thong, leu, cayTao, conLa });
})();

// ---------- dauSenBien, thanSenBien, rongBien, sanHo, bongBong  (nguon: _nguon-chibi25d-2026-12-31/src/v3.js) ----------
(() => {
const VIEN = '#14351f';
function dauSen(x, X, Y, s, o = {}) {
  const t = o.t || 0, mat = o.mat || 'n', f = o.face || 1;
  x.save(); x.translate(X, Y); x.rotate(o.rot || 0); x.scale(s * f, s * (1 + .03 * Math.sin(t * 3 + (o.p || 0))));
  for (const d of [-1, 1]) { const sw = 8 * Math.sin(t * 2.6 + d); x.beginPath(); x.moveTo(d * 34, -88); x.quadraticCurveTo(d * 56 + sw, -160, d * 92 + sw, -168); x.quadraticCurveTo(d * 70 + sw, -130, d * 66, -74); x.closePath(); x.fillStyle = '#8fd45a'; x.fill(); St(x, 6, VIEN); E(x, d * 90 + sw, -166, 10, 10, '#2a1a2c'); E(x, d * 72 + sw * .6, -138, 6, 6, '#eaffd0'); }
  E(x, 0, -52, 96, 74, '#9ade5e'); St(x, 7, VIEN);
  E(x, -22, -84, 46, 24, '#c6f58a'); for (const [a, b, r] of [[-56, -34, 7], [52, -82, 6], [66, -40, 8], [-8, -108, 5], [30, -100, 7], [-66, -70, 5]]) E(x, a, b, r, r, '#e9ffd2');
  for (const d of [-1, 1]) {
    const ex = d * 36, ey = -52;
    if (mat === 'vui') { x.beginPath(); x.arc(ex, ey + 5, 17, Math.PI * 1.1, Math.PI * 1.9); St(x, 8, '#13231a'); }
    else if (mat === 'chong') { line(x, [[ex - 13, ey - 13], [ex + 13, ey + 13]], 7, '#13231a'); line(x, [[ex + 13, ey - 13], [ex - 13, ey + 13]], 7, '#13231a'); }
    else { const to = mat === 'so' ? 1.25 : 1, nham = (t * .8 + (o.p || 0)) % 3.1 < .12; if (nham) line(x, [[ex - 14, ey], [ex + 14, ey]], 6, '#13231a'); else { E(x, ex, ey, 20 * to, 25 * to, '#fff'); St(x, 4, VIEN); E(x, ex + 3, ey + 3, 14 * to, 18 * to, '#1a1220'); E(x, ex + 9, ey - 6, 6, 7, '#fff'); E(x, ex - 3, ey + 11, 3, 3, '#fff'); } }
    E(x, d * 68, -20, 15, 9, '#ff8f8f99');
  }
  const k = o.talk || 0;
  if (mat === 'so') E(x, 0, -8, 13, 16, '#5a1c2a'); else if (mat === 'gam') E(x, 0, -10, 14, 6 + 10 * Math.abs(Math.sin(t * 12)), '#5a1c2a'); else { x.beginPath(); x.arc(0, -20, 18 + k * 4, .2 * Math.PI, .8 * Math.PI); St(x, 6, '#13231a'); }
  x.restore();
}
function thanSen(x, X, Y, s, o = {}) { // goc o co (dau noi vao ben phai)
  const t = o.t || 0, k = o.moc == null ? 1 : o.moc, nhat = o.nhat || 0;
  if (k <= 0) return;
  x.save(); x.translate(X, Y); x.scale(s * k, s * (.4 + .6 * k)); x.rotate(o.rot || 0);
  const c = mix('#86cc52', '#cfd3a8', nhat), c2 = mix('#b4ec78', '#e4e6c6', nhat);
  const bo = i => 16 * Math.sin(t * 3 + i * .9) * (o.dong == null ? 1 : o.dong);
  // hai canh la (parapodia) co vien den cam
  for (const [dy, a, mau] of [[-34, -1, '#69aa40'], [14, 1, c]]) {
    x.beginPath(); x.moveTo(20, dy - a * 8);
    const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([10 - 320 * u, dy + a * (Math.sin(Math.PI * Math.min(1, u * 1.05)) * 118) + bo(i) * u]); }
    for (let i = 1; i < pts.length; i++) x.quadraticCurveTo(pts[i - 1][0] - 12, pts[i - 1][1] + a * 26, pts[i][0], pts[i][1]);
    x.quadraticCurveTo(-180, dy - a * 12, 20, dy - a * 8); x.closePath(); x.fillStyle = mau; x.fill(); St(x, 7, VIEN);
    for (let i = 2; i < 10; i += 1) { E(x, pts[i][0] + 8, pts[i][1] - a * 10, 9, 9, mix('#ff9a3c', '#d8c8a0', nhat)); E(x, pts[i][0] + 30, pts[i][1] - a * 42, 6, 6, '#eaffd0'); }
  }
  E(x, -130, -8, 170, 40, c2); St(x, 5, VIEN);
  for (let i = 0; i < 5; i++) line(x, [[-60 - i * 46, -8], [-94 - i * 46, -40 - 4 * (i % 2)]], 5, '#5d9a3a'), line(x, [[-60 - i * 46, -8], [-94 - i * 46, 24]], 5, '#5d9a3a');
  line(x, [[-4, -8], [-270, -4]], 6, '#5d9a3a');
  if (o.tim) { const p = 1 + .18 * Math.pow(Math.abs(Math.sin(t * 4)), 6); x.save(); x.translate(-60, -16); x.scale(o.tim * p, o.tim * p); glow(x, 0, 0, 90, '#ff6a7a', .55); tim_(x, 0, 0, 30); x.restore(); }
  x.restore();
}
function tim_(x, X, Y, r) { x.beginPath(); x.moveTo(X, Y + r); x.bezierCurveTo(X - r * 1.7, Y - r * .1, X - r * .9, Y - r * 1.4, X, Y - r * .45); x.bezierCurveTo(X + r * .9, Y - r * 1.4, X + r * 1.7, Y - r * .1, X, Y + r); x.fillStyle = '#ff5468'; x.fill(); St(x, 5, '#7a1c2c'); E(x, X - r * .5, Y - r * .5, r * .22, r * .16, '#ffd0d6'); }
function tao(x, X, Y, h, t, seed = 1, col = '#3f9a5c') { const r = rng(seed); for (let k = 0; k < 4; k++) { const bx = X + (r() - .5) * h * .45, hh = h * (.6 + r() * .4); let px = bx, py = Y; for (let i = 1; i <= 9; i++) { const u = i / 9, nx = bx + Math.sin(t * 1.4 + u * 3 + k + seed) * 30 * u, ny = Y - hh * u; line(x, [[px, py], [nx, ny]], 16 * (1 - u) + 6, col); E(x, nx + (i % 2 ? 18 : -18) * (1 - u * .5), ny, 20 * (1 - u * .4), 9, mix(col, '#c4f58a', .35), i % 2 ? -.6 : .6); px = nx; py = ny; } } }
function sanHo(x, X, Y, s, col, seed) { const r = rng(seed); x.save(); x.translate(X, Y); x.scale(s, s); const nhanh = (ax, ay, a, L, w, d) => { const bx = ax + Math.cos(a) * L, by = ay + Math.sin(a) * L; line(x, [[ax, ay], [bx, by]], w, col); if (d > 0) { nhanh(bx, by, a - .45 - r() * .3, L * .72, w * .72, d - 1); nhanh(bx, by, a + .4 + r() * .3, L * .7, w * .72, d - 1); } else E(x, bx, by, w * .75, w * .75, mix(col, '#ffffff', .3)); }; for (let i = -1; i <= 1; i++) nhanh(i * 40, 0, -Math.PI / 2 + i * .4, 90, 34, 2); x.restore(); }
function bong_(g, t, n, seed, y0 = H, col = '#ffffff') { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, v = 90 + r() * 160, y = (((r() * H - t * v) % H) + H) % H, rr = 5 + r() * 14; g.save(); g.globalAlpha = .5; g.beginPath(); g.arc(x + 14 * Math.sin(t * 2 + i), y, rr, 0, TAU); g.lineWidth = 3; g.strokeStyle = col; g.stroke(); E(g, x + 14 * Math.sin(t * 2 + i) - rr * .35, y - rr * .35, rr * .22, rr * .22, col); g.restore(); } }
Object.assign(M, { dauSenBien: dauSen, thanSenBien: thanSen, rongBien: tao, sanHo, bongBong: bong_ });
})();

// ---------- oToCo, gieng, bui_duong  (nguon: _nguon-chibi25d-2026-12-31/src/v4.js) ----------
(() => {
const V = '#3a2a24';
function oto(x, X, Y, s, t, o = {}) { // xe hoi mui tran doi 1904, quay phai
  x.save(); x.translate(X, Y + (o.rung || 0) * Math.sin(t * 31) * 4); x.scale(s, s);
  if (o.sau !== false) { R(x, -190, -250, 190, 100, 34, '#7a2f2a'); St(x, 7, V); }
  if (o.nguoi) o.nguoi(x);
  x.beginPath(); x.moveTo(-230, -170); x.lineTo(40, -170); x.quadraticCurveTo(60, -210, 100, -200); x.lineTo(230, -175); x.quadraticCurveTo(262, -160, 250, -90); x.lineTo(-215, -80); x.quadraticCurveTo(-250, -110, -230, -170); x.fillStyle = lg(x, 0, -200, 0, -80, ['#d0483c', '#9a2c28']); x.fill(); St(x, 7, V);
  line(x, [[-210, -140], [230, -140]], 7, '#e8c46a'); for (let i = 0; i < 4; i++) line(x, [[140 + i * 24, -172], [140 + i * 24, -100]], 6, '#7a2420');
  E(x, 246, -200, 26, 30, '#e8c46a'); St(x, 6, V); E(x, 252, -202, 13, 17, '#fff6c8');
  line(x, [[86, -186], [108, -176]], 9, V);
  for (const px of [-140, 170]) { x.save(); x.translate(px, -68); E(x, 0, 0, 84, 84, '#2c2420'); E(x, 0, 0, 64, 64, '#d8b06a'); E(x, 0, 0, 52, 52, '#8a3a30'); x.rotate(o.quay ? t * o.quay : 0); for (let i = 0; i < 10; i++) line(x, [[0, 0], [62 * Math.cos(i * TAU / 10), 62 * Math.sin(i * TAU / 10)]], 8, '#d8b06a'); E(x, 0, 0, 16, 16, '#e8c46a'); St(x, 4, V); x.restore(); }
  x.restore();
}
function gieng(x, X, Y, s) { x.save(); x.translate(X, Y); x.scale(s, s); for (const px of [-100, 86]) R(x, px, -330, 14, 250, 4, '#7a5236'); P(x, [[-150, -310], [0, -400], [150, -310]], '#9a4f3a'); St(x, 7, V); line(x, [[-92, -250], [92, -250]], 12, '#5a3c28'); line(x, [[10, -248], [10, -160]], 4, '#d8c8a0'); R(x, -16, -164, 52, 44, 8, '#a87444'); St(x, 5, V); R(x, -130, -110, 260, 112, 24, '#a89a8a'); St(x, 7, V); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { R(x, -124 + i * 52 + (j % 2) * 20, -104 + j * 36, 44, 28, 8, ['#c0b2a0', '#9a8c7c'][(i + j) % 2]); } E(x, 0, -108, 118, 18, '#2a3a4a'); x.restore(); }
function bui(g, C, t, X, n = 8, z = 0, a = .8) { for (let i = 0; i < n; i++) { const q = (t * 2.2 + i / n) % 1, [sx, sy, s] = proj(C, X - 40 - 260 * q, -20 - 80 * q - 30 * Math.sin(i), z); g.save(); g.globalAlpha = a * (1 - q); E(g, sx, sy, (20 + 60 * q) * s, (16 + 44 * q) * s, '#ead2a8'); g.restore(); } }
Object.assign(M, { oToCo: oto, gieng, bui_duong: bui });
})();

// ---------- binhCaPhe, tachCaPhe, mayTinh, webcam, nguoiMua  (nguon: _nguon-chibi25d-2026-12-31/src/v5.js) ----------
(() => {
const V = '#3a2a34';
function binh(x, X, Y, s, muc, t, o = {}) { // may pha + binh thuy tinh, muc 0..1
  x.save(); x.translate(X, Y); x.scale(s, s);
  if (!o.khongMay) { R(x, -110, -330, 220, 60, 18, '#4a4658'); St(x, 7, V); R(x, 70, -280, 40, 280, 10, '#5a566a'); St(x, 7, V); R(x, -120, -16, 240, 34, 12, '#3a3648'); St(x, 7, V); R(x, -40, -278, 80, 26, 8, '#2e2a38'); E(x, 90, -300, 11, 11, '#ff5a4a'); if (muc > .1) E(x, 0, -250 + ((t * 90) % 40), 5, 8, '#6a3a1a'); }
  const than = () => { x.beginPath(); x.moveTo(-52, -232); x.bezierCurveTo(-130, -190, -110, -30, -64, -20); x.lineTo(64, -20); x.bezierCurveTo(110, -30, 130, -190, 52, -232); x.closePath(); };
  than(); x.fillStyle = 'rgba(210,235,250,.55)'; x.fill();
  if (muc > 0) { x.save(); than(); x.clip(); const y = -22 - 180 * muc, sh = 5 * Math.sin(t * 4); x.beginPath(); x.moveTo(-130, 0); x.lineTo(-130, y + sh); x.quadraticCurveTo(0, y - sh * 2, 130, y - sh); x.lineTo(130, 0); x.fillStyle = lg(x, 0, y, 0, -20, ['#8a4a1e', '#3f1f0c']); x.fill(); E(x, 0, y - sh * .5, 100, 9, '#b9783a'); x.restore(); }
  than(); St(x, 8, V); x.beginPath(); x.moveTo(-80, -190); x.quadraticCurveTo(-96, -110, -66, -48); St(x, 13, '#ffffffaa');
  R(x, -60, -254, 120, 26, 10, '#2e2a38'); x.beginPath(); x.moveTo(-90, -186); x.bezierCurveTo(-175, -200, -175, -50, -94, -62); St(x, 22, '#2e2a38');
  if (o.mat) matVat(x, 14, -120, 52, t, { expr: o.mat });
  if (muc > .1 && !o.khongKhoi) khoi(x, t, 0, -350, .9, 7, '#ffffff', .4, 7);
  x.restore();
}
const tach = (x, X, Y, s, day = true) => { x.save(); x.translate(X, Y); x.scale(s, s); x.beginPath(); x.arc(30, -30, 20, -1.3, 1.5); St(x, 11, '#f4f0e8'); R(x, -34, -62, 68, 66, 16, '#f4f0e8'); St(x, 6, V); E(x, 0, -58, 30, 8, day ? '#6a3a1a' : '#c8c0b4'); x.restore(); };
function nguoiMua(g, t, x0, y0, s, da, ao, toc, gio, bao) { g.save(); g.translate(x0, y0); g.scale(s, s); E(g, 0, 70, 110, 130, ao); St(g, 7, V); E(g, 0, -90, 82, 80, da); St(g, 7, V); g.beginPath(); g.ellipse(0, -112, 86, 62, 0, Math.PI, TAU); g.fillStyle = toc; g.fill(); if (gio > 0) { const hy = lerp(20, -230, gio); line(g, [[70, 20], [118, hy]], 34, ao); E(g, 118, hy, 22, 22, da); if (bao) { g.save(); g.translate(118, hy - 70); g.rotate(.12); R(g, -90, -70, 180, 130, 8, '#f4f0e4'); St(g, 6, V); chu(g, 'ZEITUNG', 0, -38, 34, { fill: '#222', lw: 0 }); for (let i = 0; i < 4; i++) R(g, -72, -8 + i * 16, 144, 7, 2, '#8a8a8a'); g.restore(); } else { E(g, 118, hy - 66, 50, 50, '#f4ead0'); St(g, 7, V); chu(g, '7', 118, hy - 62, 46, { fill: '#8a2c28', lw: 0 }); } } g.restore(); }
function mayTinh(x, X, Y, s, ve, o = {}) { x.save(); x.translate(X, Y); x.scale(s, s); R(x, -200, -360, 400, 300, 26, '#d8d0bc'); St(x, 7, V); R(x, -170, -332, 340, 236, 14, '#202838'); x.save(); x.beginPath(); x.rect(-166, -328, 332, 228); x.clip(); if (ve) ve(x); for (let y = -328; y < -100; y += 8) R(x, -170, y, 340, 2, 0, '#00000030'); x.restore(); R(x, -60, -60, 120, 30, 6, '#c4bca8'); R(x, -130, -32, 260, 34, 10, '#d8d0bc'); St(x, 6, V); E(x, 160, -78, 7, 7, '#54e07a'); x.restore(); }
function mayQuay(x, X, Y, s, t, tat = false) { x.save(); x.translate(X, Y); x.scale(s, s); R(x, -90, -12, 180, 22, 8, '#4a4a55'); R(x, -8, -250, 16, 244, 5, '#8a8a98'); St(x, 4, V); R(x, -8, -236, 90, 14, 5, '#8a8a98'); x.save(); x.translate(90, -224); R(x, -40, -40, 110, 74, 14, '#3a3848'); St(x, 6, V); R(x, 66, -28, 34, 50, 8, '#2a2834'); St(x, 5, V); E(x, 100, -3, 17, 27, '#55506a'); St(x, 5, V); E(x, 102, -3, 11, 19, tat ? '#2a3040' : '#3f7ab8'); E(x, 99, -11, 4, 7, '#dff4ff'); E(x, -18, -18, 9, 9, tat ? '#4a3a3a' : (t * 2) % 1 < .5 ? '#ff4a3a' : '#a0342c'); if (!tat && (t * 2) % 1 < .5) glow(x, -18, -18, 34, '#ff4a3a', .8); x.restore(); x.restore(); }
Object.assign(M, { binhCaPhe: binh, tachCaPhe: tach, mayTinh, webcam: mayQuay, nguoiMua });
})();

// ---------- quaiVat, gauBong, chanQuai  (nguon: _nguon-chibi25d-2026-12-31/src/v6.js) ----------
(() => {
const { lapLanh: lapS } = M;
const V = '#241238';
function quai(x, X, Y, s, o = {}) { // quai vat long xu, goc giua hai chan
  const t = o.t || 0, mat = o.mat || 'n', toi_ = o.toi || 0, f = o.face || 1;
  const c = mix(o.mau || '#9a6ae0', '#140a26', toi_), c2 = mix(o.sang || '#c9a0ff', '#1c1032', toi_), vien = mix(V, '#05020c', toi_);
  x.save(); x.translate(X, Y); x.rotate(o.rot || 0); x.scale(s * f * (o.sx || 1), s * (o.sy || 1));
  // duoi: cong len, chop tron (den)
  const sw = Math.sin(t * 2.4 + (o.p || 0)) * 14 * (o.run ? 3 : 1);
  const tip = o.tip || [-158 + sw, -188];
  x.beginPath(); x.moveTo(-70, -40); x.bezierCurveTo(-170, -10, -210 + sw, -110, tip[0], tip[1]); x.lineCap = 'round'; x.lineWidth = 30; x.strokeStyle = vien; x.stroke(); x.lineWidth = 20; x.strokeStyle = c; x.stroke();
  const den = o.den || 0; if (den > 0) glow(x, tip[0], tip[1], 190 * den, '#ffe27a', .85 * den);
  E(x, tip[0], tip[1], 30, 32, mix(mix('#8a78a8', '#140a26', toi_), '#fff0a0', den)); St(x, 6, vien); if (den > .2) E(x, tip[0] - 8, tip[1] - 9, 9, 11, '#ffffff');
  for (const px of [-48, 48]) { E(x, px, -8, 34, 17, c); St(x, 5, vien); }
  // than long: vien rang cua mem
  const tho = 1 + .025 * Math.sin(t * 3.2 + (o.p || 0)) + (o.run ? .02 * Math.sin(t * 40) : 0);
  x.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, a2 = (i - .5) / 26 * TAU, rx = 112 * tho, ry = 116 / tho; const p = [Math.cos(a) * rx, -118 + Math.sin(a) * ry], q = [Math.cos(a2) * rx * 1.13, -118 + Math.sin(a2) * ry * 1.13]; i ? x.quadraticCurveTo(q[0], q[1], p[0], p[1]) : x.moveTo(p[0], p[1]); }
  x.closePath(); x.fillStyle = c; x.fill(); St(x, 6, vien);
  if (toi_ < .6) { E(x, -26, -168, 62, 42, c2 + '99'); E(x, 0, -66, 66, 46, mix(c2, '#ffffff', .25) + 'aa'); }
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 38, -222); x.quadraticCurveTo(d * 52, -272, d * 86, -276); x.quadraticCurveTo(d * 78, -244, d * 76, -208); x.closePath(); x.fillStyle = mix('#ffe2b0', '#1c1032', toi_); x.fill(); St(x, 5, vien); }
  // mat
  for (const d of [-1, 1]) {
    const ex = d * 40, ey = -136, nham = (t * .75 + (o.p || 0)) % 3.3 < .12 && mat !== 'so';
    if (toi_ > .6) { if (!nham) { glow(x, ex, ey, 44, '#fff3b0', .7); E(x, ex, ey, 17, 21 * (mat === 'so' ? 1.2 : 1), '#fff8d0'); E(x, ex + 3 + (o.nhin || 0), ey + 2, 8, 11, '#2a1a10'); } continue; }
    if (mat === 'vui') { x.beginPath(); x.arc(ex, ey + 8, 22, Math.PI * 1.1, Math.PI * 1.9); St(x, 9, vien); continue; }
    if (mat === 'xiu') { line(x, [[ex - 16, ey - 16], [ex + 16, ey + 16]], 9, vien); line(x, [[ex + 16, ey - 16], [ex - 16, ey + 16]], 9, vien); continue; }
    if (nham) { line(x, [[ex - 20, ey], [ex + 20, ey]], 8, vien); continue; }
    const to = mat === 'so' ? 1.18 : 1; E(x, ex, ey, 30 * to, 35 * to, '#fff'); St(x, 5, vien); E(x, ex + (o.nhin || 0), ey + 3, (mat === 'so' ? 13 : 20) * to, (mat === 'so' ? 15 : 25) * to, '#2a1440'); E(x, ex + 8 + (o.nhin || 0), ey - 8, 8, 10, '#fff'); E(x, ex - 6 + (o.nhin || 0), ey + 13, 4, 4, '#fff');
  }
  if (toi_ < .6) { for (const d of [-1, 1]) E(x, d * 72, -94, 20, 12, '#ff7ab088');
    const k = o.talk || 0;
    if (mat === 'so' || mat === 'xiu' || k > .05) { E(x, 0, -80, 18 + k * 4, 12 + 16 * Math.max(k, mat === 'so' ? .8 : .3), '#4a1030'); St(x, 4, vien); P(x, [[-12, -92], [-4, -92], [-8, -80]], '#fff'); P(x, [[12, -92], [4, -92], [8, -80]], '#fff'); }
    else { x.beginPath(); x.arc(0, -98, 30, .18 * Math.PI, .82 * Math.PI); St(x, 7, vien); P(x, [[-18, -73], [-6, -69], [-13, -56]], '#fff'); P(x, [[18, -73], [6, -69], [13, -56]], '#fff'); } }
  const om = o.om;
  for (const d of [-1, 1]) { const hx = om ? d * 36 : d * 112, hy = om ? -52 : -70 + 6 * Math.sin(t * 3 + d); line(x, [[d * 90, -100], [hx, hy]], 32, vien); line(x, [[d * 90, -100], [hx, hy]], 22, c); E(x, hx, hy, 18, 17, c); St(x, 5, vien); }
  if (o.kep) { x.save(); x.translate(56, -214); x.rotate(.3); for (const d of [-1, 1]) { P(x, [[0, 0], [d * 36, -20], [d * 36, 20]], '#ff6a9a'); St(x, 4, vien); } E(x, 0, 0, 10, 10, '#ff9ac0'); x.restore(); }
  x.restore();
}
function gau(x, X, Y, s, rot = 0) { x.save(); x.translate(X, Y); x.rotate(rot); x.scale(s, s); const c = '#c8905a', v = '#4a2a1a';
  for (const d of [-1, 1]) { E(x, d * 52, -18, 30, 26, c); St(x, 5, v); E(x, d * 52, -18, 14, 13, '#f0d0a0'); E(x, d * 58, -92, 22, 34, c, d * .6); St(x, 5, v); }
  E(x, 0, -72, 56, 62, c); St(x, 6, v); E(x, 0, -62, 32, 38, '#f0d0a0');
  for (const d of [-1, 1]) { E(x, d * 44, -198, 24, 24, c); St(x, 5, v); E(x, d * 44, -198, 11, 11, '#f0a0a0'); }
  E(x, 0, -160, 62, 54, c); St(x, 6, v); E(x, 0, -142, 30, 23, '#f0d0a0'); E(x, 0, -150, 10, 7, v); line(x, [[0, -144], [0, -134]], 4, v); for (const d of [-1, 1]) { E(x, d * 23, -168, 8, 9, '#1c0f0c'); E(x, d * 23 + 3, -171, 3, 3, '#fff'); }
  P(x, [[-12, -112], [-40, -128], [-40, -96]], '#e0485a'); P(x, [[12, -112], [40, -128], [40, -96]], '#e0485a'); E(x, 0, -112, 12, 12, '#ff6a7a'); x.restore(); }
function chanTo(x, X, Y, s, o = {}) { x.save(); x.translate(X, Y); x.scale(s, s); const toi_ = o.toi || 0; if (toi_ > 0) x.filter = `brightness(${1 - toi_})`; x.beginPath(); x.moveTo(-120, -1900); x.bezierCurveTo(-150, -900, -40, -760, -76, -110); x.lineTo(76, -110); x.bezierCurveTo(120, -700, 70, -900, 170, -1900); x.closePath(); x.fillStyle = lg(x, -120, 0, 150, 0, ['#d97f9e', '#f6adc2', '#e890ac']); x.fill(); St(x, 9, V); for (const [y, w] of [[-560, 70], [-250, 62], [-205, 54]]) { x.beginPath(); x.moveTo(-w, y); x.quadraticCurveTo(0, y + 34, w - 20, y - 8); St(x, 6, '#b96482'); } for (let i = 0; i < 14; i++) lapS(x, (i % 2 ? 30 : -26) + (i % 3) * 8, -1300 + i * 82, 16, '#fff2c0'); R(x, -82, -140, 164, 60, 24, '#fff4f8'); St(x, 8, V); E(x, 8, -56, 116, 72, '#fff4f8'); St(x, 9, V); for (const d of [-1, 1]) { E(x, 8 + d * 70, -106, 28, 46, '#fff4f8', d * .5); St(x, 7, V); E(x, 8 + d * 70, -104, 12, 28, '#ffb0c8', d * .5); E(x, 8 + d * 28, -66, 9, 11, V); } E(x, 8, -40, 12, 8, '#ff7aa0'); x.filter = 'none'; x.restore(); }
Object.assign(M, { quaiVat: quai, gauBong: gau, chanQuai: chanTo });
})();

// ---------- dongHoTreo, lichTreo  (nguon: _nguon-chibi25d-2026-12-30/v1.js) ----------
(() => {
function disc(x, cx, cy, rx, ry, fill) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fillStyle = fill; x.fill(); }
function ln(x, pts, w, col, cap = 'round') { x.lineCap = cap; x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
function dongHo(x, cx, cy, r, h) { disc(x, cx + 5, cy + 8, r + 10, r + 10, 'rgba(0,0,0,.25)'); disc(x, cx, cy, r + 10, r + 10, '#6b3f2a'); disc(x, cx, cy, r, r, '#f6efdc');
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ln(x, [[cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8], [cx + Math.cos(a) * r * .92, cy + Math.sin(a) * r * .92]], 4, '#3a2a22'); }
  const a1 = h * TAU / 12 - Math.PI / 2, a2 = h * TAU - Math.PI / 2; ln(x, [[cx, cy], [cx + Math.cos(a1) * r * .5, cy + Math.sin(a1) * r * .5]], 8, '#2a1c16'); ln(x, [[cx, cy], [cx + Math.cos(a2) * r * .74, cy + Math.sin(a2) * r * .74]], 5, '#2a1c16'); disc(x, cx, cy, 6, 6, '#b5462f'); }
function lich(g, x, y, so, lat) { // cuon lich lat
  R(g, x - 95, y - 110, 190, 220, 16, '#f7f2e4'); R(g, x - 95, y - 110, 190, 62, 16, '#c8483a'); chu(g, 'NĂM', x, y - 78, 34, { fill: '#fff', lw: 0 }); chu(g, String(so), x, y + 30, 64, { fill: '#33231f', lw: 0 });
  if (lat > 0 && lat < 1) { g.save(); g.translate(x, y - 48); g.scale(1, 1 - lat); g.globalAlpha = 1 - lat * .6; R(g, -95, 0, 190, 158, 8, '#efe6d0'); g.restore(); } }
Object.assign(M, { dongHoTreo: dongHo, lichTreo: lich });
})();

// ---------- doChoiTam, tauThuy, hopQua  (nguon: _nguon-chibi25d-2026-12-30/v2.js) ----------
(() => {
function disc(x, cx, cy, rx, ry, fill) { x.beginPath(); x.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), 0, 0, TAU); x.fillStyle = fill; x.fill(); }
function ln(x, pts, w, col, cap = 'round') { x.lineCap = cap; x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
function path(x, f, fill, stroke, lw) { x.beginPath(); f(x); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } }
function poly(x, pts, fill, stroke, lw) { path(x, p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); }, fill, stroke, lw); }
function rgrad(x, cx, cy, r, c0, c1) { const q = x.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r * 1.15); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; }
const MAU = [['#ffe34d', '#ffc21a', '#c98a00'], ['#f0604a', '#cf3a2c', '#8a1c14'], ['#56a8f0', '#2a72c8', '#154a8a'], ['#7ad85a', '#3faa3a', '#1f7022']];
function thu(x, px, py, s, kieu = 0, o = {}) {
  const f = o.phai || 0; const C = MAU[kieu].map((c, i) => mix(c, ['#f6f2e8', '#e4ded0', '#b4ac9c'][i], f));
  x.save(); x.translate(px, py); x.rotate(o.rot || 0); x.scale(s * (o.flip ? -1 : 1), s);
  const body = (cx, cy, rx, ry) => disc(x, cx, cy, rx, ry, rgrad(x, cx, cy, rx, C[0], C[2]));
  if (kieu === 0) { path(x, p => { p.moveTo(-62, -18); p.bezierCurveTo(-92, -26, -96, -62, -84, -70); p.bezierCurveTo(-66, -44, -40, -52, -30, -54); p.bezierCurveTo(10, -64, 66, -50, 66, -16); p.bezierCurveTo(66, 24, 20, 30, -8, 28); p.bezierCurveTo(-50, 28, -62, 8, -62, -18); }, rgrad(x, -4, -20, 76, C[0], C[2]));
    path(x, p => { p.moveTo(-40, -22); p.bezierCurveTo(-18, -40, 24, -28, 20, -6); p.bezierCurveTo(0, 8, -30, 4, -40, -22); }, C[1]);
    body(34, -72, 40, 38); path(x, p => { p.moveTo(64, -72); p.bezierCurveTo(90, -74, 104, -66, 100, -60); p.bezierCurveTo(90, -48, 74, -52, 62, -56); p.closePath(); }, '#ff8a1e'); ln(x, [[68, -61], [97, -62]], 3.5, '#b4500a');
    disc(x, 46, -82, 7, 9, '#1a1210'); disc(x, 44, -85, 2.6, 3, '#fff'); disc(x, 34, -62, 9, 5, 'rgba(255,110,90,.45)'); disc(x, 18, -92, 11, 7, 'rgba(255,255,255,.6)'); }
  else if (kieu === 1) { path(x, p => { p.ellipse(-70, -2, 34, 17, -.5, 0, TAU); }, C[2]); for (let i = 0; i < 3; i++) ln(x, [[-92 + i * 14, -2 + i * -6], [-64 + i * 14, 12 - i * 8]], 3, 'rgba(0,0,0,.25)');
    body(-8, -16, 62, 44); body(40, -62, 40, 38); body(14, -94, 13, 13); body(64, -94, 13, 13); disc(x, 56, -50, 22, 17, mix('#f6d9b8', '#f6f2e8', f)); disc(x, 64, -58, 9, 7, '#2a1410'); R(x, 56, -44, 9, 13, 2, '#fff'); R(x, 66, -44, 9, 13, 2, '#fff'); for (const ex of [40, 66]) { disc(x, ex, -72, 6, 8, '#1a1210'); disc(x, ex - 2, -75, 2.2, 2.4, '#fff'); } disc(x, 22, -10, 20, 13, C[1]); }
  else if (kieu === 2) { for (const sd of [-48, 34]) path(x, p => p.ellipse(sd, 10, 24, 12, sd < 0 ? -.4 : .4, 0, TAU), mix('#9ee0a0', '#f0ece0', f * .5));
    path(x, p => { p.moveTo(-68, 2); p.bezierCurveTo(-60, -76, 50, -76, 58, 2); p.quadraticCurveTo(-5, 22, -68, 2); }, rgrad(x, -10, -30, 72, C[0], C[2]), C[2], 4);
    for (const [a, b, r] of [[-34, -28, 16], [2, -42, 18], [34, -22, 14], [-6, -12, 15]]) { x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 4; x.beginPath(); x.arc(a, b, r, 0, TAU); x.stroke(); }
    const sk = [mix('#9ee0a0', '#f0ece0', f * .5), mix('#4fa860', '#c8c0b0', f * .5)]; disc(x, 76, -30, 30, 28, rgrad(x, 76, -30, 32, sk[0], sk[1])); disc(x, 84, -38, 6, 8, '#1a1210'); disc(x, 82, -41, 2, 2.4, '#fff'); ln(x, [[80, -18], [94, -22]], 3, '#1a4a22'); }
  else { body(0, -14, 58, 42); for (const sd of [-50, 48]) body(sd, 6, 22, 15); body(2, -56, 48, 34); for (const ex of [-20, 30]) { body(ex, -86, 19, 19); disc(x, ex + 3, -88, 12, 13, '#fff'); disc(x, ex + 5, -87, 7, 8, '#1a1210'); disc(x, ex + 2, -91, 2.5, 2.5, '#fff'); } x.lineWidth = 4; x.strokeStyle = '#14501a'; x.beginPath(); x.arc(6, -58, 22, .35, Math.PI - .35); x.stroke(); disc(x, -26, -48, 9, 5, 'rgba(255,110,120,.5)'); disc(x, 38, -48, 9, 5, 'rgba(255,110,120,.5)'); disc(x, -14, -20, 12, 8, 'rgba(255,255,255,.35)'); }
  x.restore();
}
const CCOL = ['#c8443a', '#2f7ab8', '#e0a030', '#3c8a5a', '#7a4a9a', '#d8d2c4'];
function thung(x, px, py, w, h, col, rot = 0) { x.save(); x.translate(px, py); x.rotate(rot); R(x, -w / 2, -h / 2, w, h, 6, lg(x, 0, -h / 2, 0, h / 2, [sang(col, .18), toi(col, .25)])); x.strokeStyle = toi(col, .45); x.lineWidth = 4; x.strokeRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6); for (let i = 1; i < 9; i++) ln(x, [[-w / 2 + i * w / 9, -h / 2 + 9], [-w / 2 + i * w / 9, h / 2 - 9]], 5, 'rgba(0,0,0,.18)', 'butt'); x.restore(); }
function tau(x, t, bo_ = 0) {
  for (let c = 0; c < 6; c++) for (let r = 0; r < 3; r++) { if (bo_ && c === 5 && r === 2) continue; thung(x, -300 + c * 112, -150 - r * 66, 106, 62, CCOL[(c * 2 + r * 3 + 1) % 6]); }
  R(x, -470, -350, 100, 240, 8, '#f0ece0'); for (let i = 0; i < 4; i++) R(x, -456, -332 + i * 46, 72, 22, 4, '#2a4a68'); R(x, -440, -420, 38, 76, 4, '#c8443a'); R(x, -444, -430, 46, 16, 4, '#222'); for (let i = 0; i < 5; i++) { const k = (t * .5 + i * .2) % 1; disc(x, -420 - 130 * k, -450 - 50 * k + 10 * Math.sin(i + t), 16 + 34 * k, 14 + 26 * k, `rgba(90,95,120,${.55 * (1 - k)})`); }
  poly(x, [[-500, -116], [440, -116], [520, -150], [430, 30], [-440, 30]], lg(x, 0, -116, 0, 30, ['#27405e', '#14243a']), '#0c1626', 6); poly(x, [[-458, -30], [462, -30], [430, 30], [-440, 30]], '#8a2a24'); ln(x, [[-495, -114], [440, -114]], 8, '#e8e4d8');
  chu(x, 'EVER LAUREL', 110, -68, 40, { fill: '#f0ece0', lw: 0 });
}
function hopQua(x, px, py, s, rot) { x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s); R(x, -40, -30, 80, 60, 6, '#c8985a'); ln(x, [[-40, 0], [40, 0]], 4, '#8a6030'); x.restore(); }
Object.assign(M, { doChoiTam: thu, tauThuy: tau, hopQua });
})();

// ---------- tayMay, banhRang, muBaGoc, vuongMien, muHaiGoc  (nguon: _nguon-chibi25d-2026-12-30/v3.js) ----------
(() => {
function disc(x, cx, cy, rx, ry, fill) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fillStyle = fill; x.fill(); }
function ln(x, pts, w, col, cap = 'round') { x.lineCap = cap; x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
function path(x, f, fill, stroke, lw) { x.beginPath(); f(x); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } }
function poly(x, pts, fill, stroke, lw) { path(x, p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); }, fill, stroke, lw); }
function tayMay(x, t, T) { // tay phai cua may vuon ra ban co
  const S = [-112, -548], E_ = [lerp(S[0], T[0], .45) - 80, lerp(S[1], T[1], .5) + 6];
  ln(x, [S, E_, T], 48, '#8a2a3a'); ln(x, [S, E_, T], 32, '#a83848'); for (let i = 0; i < 9; i++) { const k = .72 + i * .028; disc(x, lerp(E_[0], T[0], k), lerp(E_[1], T[1], k), 14, 13, i % 2 ? '#e9ddc6' : '#cbbb9a'); }
  disc(x, T[0], T[1], 22, 17, '#d9a874'); for (let i = 0; i < 4; i++) ln(x, [[T[0] - 8 + i * 8, T[1] + 4], [T[0] - 4 + i * 10, T[1] + 24]], 9, '#d9a874'); ln(x, [[T[0] + 16, T[1] - 4], [T[0] + 30, T[1] + 14]], 10, '#c9955f');
}
function banhRang(x, cx, cy, r, a, col) { x.save(); x.translate(cx, cy); x.rotate(a); const n = Math.max(8, Math.round(r / 5)); x.fillStyle = col; x.beginPath(); for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r : r * .82, a0 = i * Math.PI / n - .06, a1 = (i + 1) * Math.PI / n - .14; x.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); x.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr); } x.closePath(); x.fill();
  disc(x, 0, 0, r * .62, r * .62, '#2a1a10'); for (let i = 0; i < 4; i++) ln(x, [[0, 0], [Math.cos(i * TAU / 4) * r * .66, Math.sin(i * TAU / 4) * r * .66]], r * .13, col); disc(x, 0, 0, r * .2, r * .2, '#e8c06a'); x.restore(); }
function tricorne(x, hx, hy, s) { x.save(); x.translate(hx, hy); x.scale(s, s);
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { disc(x, sd * (96 - i * 3), 58 + i * 25, 19 - i * 2, 14, '#eceaf2'); ln(x, [[sd * (84 - i * 3), 60 + i * 25], [sd * (108 - i * 3), 56 + i * 25]], 3, '#b4aec4'); }
  poly(x, [[78, 118], [132, 104], [122, 140]], '#16141c'); poly(x, [[78, 118], [108, 166], [130, 136]], '#16141c');
  path(x, p => { p.moveTo(-128, 6); p.quadraticCurveTo(-96, -52, -46, -76); p.quadraticCurveTo(0, -96, 46, -76); p.quadraticCurveTo(96, -52, 128, 6); p.quadraticCurveTo(60, -14, 0, 14); p.quadraticCurveTo(-60, -14, -128, 6); }, '#1c1a26', '#000', 5);
  ln(x, [[-120, 3], [-58, -12], [0, 9], [58, -12], [120, 3]], 7, '#e8c06a'); x.restore(); }
function vuongMien(g, hx, hy, s) { g.save(); g.translate(hx, hy - 70 * s); g.scale(s, s); poly(g, [[-52, 0], [-64, -58], [-30, -30], [0, -76], [30, -30], [64, -58], [52, 0]], lg(g, 0, -76, 0, 0, ['#fff0a8', '#d9a02c']), '#8a5e10', 4); for (const [px, py] of [[-64, -58], [0, -76], [64, -58]]) disc(g, px, py, 9, 9, '#e8405a'); disc(g, 0, -20, 10, 13, '#48b8e8'); g.restore(); }
function bicorne(x, hx, hy, s, rot = 0) { x.save(); x.translate(hx, hy); x.rotate(rot); x.scale(s, s); path(x, p => { p.moveTo(-150, 10); p.bezierCurveTo(-120, -90, -50, -112, 0, -112); p.bezierCurveTo(50, -112, 120, -90, 150, 10); p.bezierCurveTo(70, -28, -70, -28, -150, 10); }, '#16141c', '#000', 5); ln(x, [[-138, 6], [-60, -20], [60, -20], [138, 6]], 7, '#e8c06a'); disc(x, 34, -56, 22, 22, '#2b4fb0'); disc(x, 34, -56, 15, 15, '#fff'); disc(x, 34, -56, 8, 8, '#d0342c'); x.restore(); }
Object.assign(M, { tayMay, banhRang, muBaGoc: tricorne, vuongMien, muHaiGoc: bicorne });
})();

// ---------- echGo, thongDen, laRung, nhietKe  (nguon: _nguon-chibi25d-2026-12-30/v4.js) ----------
(() => {
function disc(x, cx, cy, rx, ry, fill, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, TAU); x.fillStyle = fill; x.fill(); }
function ln(x, pts, w, col, cap = 'round') { x.lineCap = cap; x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
function path(x, f, fill, stroke, lw) { x.beginPath(); f(x); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } }
function poly(x, pts, fill, stroke, lw) { path(x, p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); }, fill, stroke, lw); }
function taper(x, pts, w0, w1, col) { // ong thuon qua cac diem
  const L = [], R_ = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (pts.length - 1)) / 2; L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R_.unshift([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]); }
  poly(x, L.concat(R_), col); disc(x, pts[0][0], pts[0][1], w0 / 2, w0 / 2, col); const e = pts[pts.length - 1]; disc(x, e[0], e[1], w1 / 2, w1 / 2, col); }
function tim(x, cx, cy, s, col = '#e8384a') { path(x, p => { p.moveTo(cx, cy + 26 * s); p.bezierCurveTo(cx - 44 * s, cy - 4 * s, cx - 30 * s, cy - 36 * s, cx, cy - 14 * s); p.bezierCurveTo(cx + 30 * s, cy - 36 * s, cx + 44 * s, cy - 4 * s, cx, cy + 26 * s); }, col, '#8a1220', 3 * s); disc(x, cx - 13 * s, cy - 12 * s, 6 * s, 4 * s, 'rgba(255,255,255,.7)'); }
function ech(x, t, o = {}) {
  const f = o.bang || 0; const M = c => mix(c, '#bfe2f4', f * .72);
  const da = M('#b87a42'), sam = M('#6e421e'), sang_ = M('#e6bc7e'), bung = M('#f0ddb4'), toiM = M('#2e1a0e');
  const tho = (o.tho ?? 1) * Math.sin(t * 7) * 5;
  const co = o.co ?? f * .85; x.save(); x.scale(1 + .03 * co, 1 - .16 * co);
  // chan sau (xa)
  taper(x, [[-118, -86], [-30, -34], [-140, -16]], 52, 24, sam);
  // than
  path(x, p => { p.moveTo(-170, -52); p.bezierCurveTo(-166, -124, -70, -176, 20, -184); p.bezierCurveTo(70, -214, 150, -206, 196, -156); p.bezierCurveTo(214, -140, 214, -128, 196, -118); p.bezierCurveTo(160, -90 + tho, 128, -52 + tho, 90, -36); p.bezierCurveTo(30, -14, -90, -10, -140, -24); p.quadraticCurveTo(-166, -34, -170, -52); }, lg(x, 0, -200, 0, -20, [M('#c98a4e'), da, M('#8a5a30')]), toiM, 6);
  // bung sang
  path(x, p => { p.moveTo(196, -126); p.bezierCurveTo(150, -84 + tho, 110, -30 + tho, 40, -24); p.bezierCurveTo(-20, -16, -90, -18, -120, -32); p.bezierCurveTo(-40, -50, 40, -54, 90, -88); p.bezierCurveTo(120, -110, 160, -126, 196, -126); }, bung);
  // hai song lung sang (dac trung)
  ln(x, [[72, -184], [30, -166], [-40, -150], [-104, -112], [-148, -74]], 13, sang_); ln(x, [[74, -180], [32, -161], [-38, -144], [-100, -108]], 3, 'rgba(70,40,15,.45)');
  const r = rng(5); for (let i = 0; i < 26; i++) { const px = -135 + r() * 190, py = -135 + r() * 80; if (py > -150 + Math.abs(px + 40) * .55) disc(x, px, py, 4 + r() * 8, 3 + r() * 6, `rgba(70,38,14,${.55 * (1 - f * .5)})`, r() * 3); }
  // moi trang
  ln(x, [[204, -130], [170, -122], [120, -106], [80, -100]], 9, M('#fff2d4')); ln(x, [[204, -121], [168, -111], [122, -96], [92, -92]], 4, toiM);
  // mat na toi qua mat toi mang nhi
  path(x, p => { p.moveTo(208, -144); p.bezierCurveTo(180, -168, 140, -178, 100, -168); p.bezierCurveTo(70, -160, 48, -140, 38, -122); p.bezierCurveTo(68, -114, 110, -112, 140, -124); p.bezierCurveTo(166, -132, 190, -136, 208, -144); }, M('#3c2210'));
  disc(x, 76, -137, 22, 22, M('#5a3620')); x.lineWidth = 4; x.strokeStyle = M('#8a6038'); x.beginPath(); x.arc(76, -137, 15, 0, TAU); x.stroke();
  disc(x, 196, -150, 5, 4, toiM);
  // mat loi
  disc(x, 126, -184, 42, 40, da); x.lineWidth = 5; x.strokeStyle = toiM; x.beginPath(); x.arc(126, -184, 42, Math.PI * .95, Math.PI * 2.02); x.stroke();
  let mm = o.mat || 'mo'; if (mm === 'mo' && ((t + .7) % 2.7) > 2.56) mm = 'nham';
  if (mm === 'nham') { x.strokeStyle = toiM; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(100, -180); x.quadraticCurveTo(130, -160, 162, -184); x.stroke(); x.strokeStyle = M('#e6bc7e'); x.lineWidth = 5; x.beginPath(); x.moveTo(104, -196); x.quadraticCurveTo(130, -212, 158, -198); x.stroke(); }
  else { disc(x, 130, -182, 30, 29, mm === 'duc' ? '#eef6fa' : M('#e8b83a')); if (mm === 'duc') disc(x, 132, -181, 17, 16, 'rgba(160,190,210,.6)'); else { disc(x, 134, -181, 19, 17, '#140a04'); disc(x, 126, -190, 8, 7, '#fff'); disc(x, 142, -174, 3, 3, '#fff'); } x.lineWidth = 4; x.strokeStyle = toiM; x.beginPath(); x.arc(130, -182, 30, 0, TAU); x.stroke(); }
  { const ph = (o.tho ?? 1) * Math.max(0, Math.sin(t * 15)); if (ph > 0) disc(x, 158, -92, 20 + 16 * ph, 12 + 14 * ph, M('#f6e6c2'), -.5); }
  // chan truoc
  taper(x, [[66, -76], [96, -38], [92, -6]], 34, 16, da); for (const [a, b] of [[60, 4], [86, 14], [116, 12], [136, 2]]) { ln(x, [[92, -8], [a, b]], 9, da); disc(x, a, b, 6, 5, sang_); }
  // chan sau gan: dui, ong, ban co van
  const k = o.chan || 0; const goi = [lerp(-4, -190, k), lerp(-84, -40, k)], got = [lerp(-150, -300, k), lerp(-30, -20, k)], ngon = [lerp(-24, -380, k), lerp(0, 0, k)];
  taper(x, [[-118, -80], [lerp(-55, -160, k), lerp(-106, -62, k)], goi], 104, 52, da); taper(x, [goi, got], 42, 26, M('#a86c38')); taper(x, [got, [(got[0] + ngon[0]) / 2, -8], ngon], 24, 12, da);
  for (const d of [[-30, 12], [6, 14], [30, 4]]) ln(x, [ngon, [ngon[0] + d[0], ngon[1] + d[1]]], 7, da);
  x.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = .25 + i * .24, px = lerp(-118, goi[0], u), py = lerp(-80, goi[1], u) - 24 * Math.sin(Math.PI * u) * (1 - k); ln(x, [[px - 10, py - 24], [px + 12, py + 22]], 11, `rgba(62,34,12,${.7 * (1 - f * .4)})`); }
  if (f > .2) { x.save(); x.globalAlpha = f; const rr = rng(8); for (let i = 0; i < 60; i++) { const px = -160 + rr() * 350, py = -200 + rr() * 185; disc(x, px, py, 2 + rr() * 4, 2 + rr() * 4, 'rgba(255,255,255,.85)'); } ln(x, [[-90, -142], [10, -178], [90, -205]], 8, 'rgba(255,255,255,.6)'); x.restore(); }
  if (o.lung > 0) { x.save(); x.globalAlpha = o.lung; const ph = 1 + .09 * Math.sin((o.thoLung ?? t) * 5); for (const [px, sc] of [[-6, 1], [44, .85]]) { disc(x, px, -92, 30 * sc * ph, 42 * sc * ph, 'rgba(255,150,170,.85)', .7); ln(x, [[px - 10, -112], [px, -90], [px + 14, -82]], 3, '#c85a70'); } x.restore(); }
  if (o.tim > 0) { x.save(); x.globalAlpha = o.tim; const b = o.dap ?? 0; glow(x, 62, -78, 90 + 60 * b, '#ff5a6a', .5 * b + .25); tim(x, 62, -78, .95 + .28 * b, f > .6 ? '#9ab8d8' : '#e8384a'); x.restore(); }
  x.restore();
}
function thongDen(g, px, py, h, col, seed) { const r = rng(seed); R(g, px - h * .012, py - h, h * .024, h, 2, col); for (let y = py - h; y < py - h * .08; y += h * .034) { const w = (y - (py - h)) / h * h * .13 + 5; for (const s of [-1, 1]) { const ww = w * (.55 + r() * .75); poly(g, [[px, y - h * .02], [px + s * ww, y + h * .03 + r() * 6], [px + s * ww * .45, y + h * .022], [px, y + h * .03]], col); } } }
function laRung(g, px, py, s, col, rot) { g.save(); g.translate(px, py); g.rotate(rot); g.scale(s, s); path(g, p => { p.moveTo(-60, 0); p.quadraticCurveTo(-30, -38, 10, -28); p.quadraticCurveTo(40, -26, 64, 0); p.quadraticCurveTo(36, 24, 8, 26); p.quadraticCurveTo(-34, 34, -60, 0); }, col, toi(col, .35), 3); ln(g, [[-56, 0], [56, 0]], 3.5, toi(col, .3)); for (const k of [-30, -4, 22]) { ln(g, [[k, 0], [k + 16, -18]], 2, toi(col, .25)); ln(g, [[k, 0], [k + 16, 17]], 2, toi(col, .25)); } g.restore(); }
function nhietKe(g, px, py, v) { R(g, px - 38, py - 250, 76, 300, 38, '#f4f8ff'); disc(g, px, py + 60, 62, 62, '#f4f8ff'); const k = clamp((v + 50) / 70); R(g, px - 13, py + 50 - 30 - 250 * k, 26, 40 + 250 * k, 13, v > 0 ? '#e8483c' : '#3a8ae8'); disc(g, px, py + 60, 42, 42, v > 0 ? '#e8483c' : '#3a8ae8'); for (let i = 0; i < 8; i++) ln(g, [[px + 18, py - 220 + i * 32], [px + 34, py - 220 + i * 32]], 4, '#7a8aa0'); chu(g, Math.round(v) + '°C', px, py + 170, 64, { fill: '#fff', lw: 16 }); }
Object.assign(M, { echGo: ech, thongDen, laRung, nhietKe });
})();

// ---------- chimChiMat, baobab, savan, ongBay, sapOng, bepThan, khoi, loa  (nguon: _nguon-chibi25d-2026-12-30/v5.js) ----------
(() => {
function disc(x, cx, cy, rx, ry, fill, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, TAU); x.fillStyle = fill; x.fill(); }
function ln(x, pts, w, col, cap = 'round') { x.lineCap = cap; x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
function path(x, f, fill, stroke, lw) { x.beginPath(); f(x); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } }
function poly(x, pts, fill, stroke, lw) { path(x, p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); }, fill, stroke, lw); }
function chim(x, px, py, s, t, o = {}) {
  x.save(); x.translate(px, py); x.scale(s * (o.flip ? -1 : 1), s); if (o.rot) x.rotate(o.rot);
  const bay = o.bay != null; const f = bay ? Math.sin(o.bay * TAU) : 0;
  const nau = '#6e5540', toiN = '#3c2c20', sang_ = '#f2ead8';
  // duoi
  x.save(); x.translate(-58, -52); x.rotate(bay ? -.12 : .42 + .05 * Math.sin(t * 5)); poly(x, [[8, -16], [-92, -16], [-98, 4], [-88, 18], [6, 16]], toiN); poly(x, [[-92, -16], [-98, 4], [-48, -2], [-44, -14]], sang_); poly(x, [[-88, 18], [-80, 5], [-30, 8], [-28, 18]], sang_); ln(x, [[-90, 0], [-10, 0]], 4, '#241a12'); x.restore();
  // canh xa
  if (bay) { x.save(); x.translate(-10, -78); x.rotate(-.9 * f - .25); path(x, p => { p.moveTo(-24, 0); p.quadraticCurveTo(-60, -90, -26, -130); p.quadraticCurveTo(16, -80, 26, -4); p.closePath(); }, toiN); x.restore(); }
  // than
  path(x, p => { p.moveTo(-70, -52); p.bezierCurveTo(-60, -112, 14, -128, 52, -116); p.bezierCurveTo(86, -96, 76, -46, 38, -30); p.bezierCurveTo(0, -18, -46, -26, -70, -52); }, lg(x, 0, -120, 0, -20, ['#8a6c50', nau, '#584232']), toiN, 4);
  path(x, p => { p.moveTo(62, -104); p.bezierCurveTo(82, -76, 66, -38, 32, -31); p.bezierCurveTo(4, -24, -26, -30, -40, -40); p.bezierCurveTo(-4, -46, 30, -62, 46, -104); p.closePath(); }, sang_);
  // dau
  x.save(); x.translate(50, -128); if (o.quay) x.scale(-1, 1); x.rotate(!bay && Math.sin(t * 1.9) > .55 ? -.2 : (!bay && Math.sin(t * 2.7) < -.8 ? .14 : 0)); x.translate(-50, 128);
  disc(x, 50, -128, 36, 33, '#75604a'); path(x, p => { p.moveTo(84, -122); p.quadraticCurveTo(70, -88, 44, -92); p.quadraticCurveTo(50, -110, 66, -116); }, '#221810'); disc(x, 42, -115, 17, 11, '#fbf6ea', -.2);
  disc(x, 58, -136, 9, 10, '#1a100a'); disc(x, 55, -140, 3, 3.4, '#fff');
  const mo = (o.mo || 0) * .35; x.save(); x.translate(82, -130); x.save(); x.rotate(-mo); poly(x, [[-4, -10], [20, -1], [-2, 4]], '#e89a8a', '#9a4a42', 2.5); x.restore(); x.save(); x.rotate(mo); poly(x, [[-4, 3], [15, 5], [-4, 11]], '#c87a6c', '#9a4a42', 2.5); x.restore(); x.restore(); x.restore();
  // canh gan
  if (bay) { x.save(); x.translate(-4, -82); x.rotate(1.15 * f - .15); path(x, p => { p.moveTo(-34, 4); p.quadraticCurveTo(-86, -64, -62, -124); p.quadraticCurveTo(-8, -92, 30, -10); p.quadraticCurveTo(4, 18, -34, 4); }, lg(x, 0, -120, 0, 0, ['#4a382a', '#7a5e46']), toiN, 4); for (let i = 0; i < 4; i++) ln(x, [[-50 + i * 12, -104 + i * 10], [-18 + i * 10, -30]], 3, 'rgba(30,20,12,.5)'); disc(x, -4, -6, 13, 8, '#f2c83a'); x.restore(); }
  else { path(x, p => { p.moveTo(30, -100); p.bezierCurveTo(-10, -112, -56, -84, -88, -36); p.bezierCurveTo(-48, -36, 4, -46, 30, -68); p.quadraticCurveTo(44, -90, 30, -100); }, '#5c4634', toiN, 4); for (let i = 0; i < 4; i++) ln(x, [[14 - i * 6, -90 + i * 10], [-62 + i * 14, -44 - i * 2]], 3, '#d8c8a8'); disc(x, 20, -94, 13, 7, '#f2c83a', -.4); }
  if (!bay) for (const px_ of [-4, 22]) { ln(x, [[px_, -30], [px_ + 3, -2]], 6, '#8a7a70'); ln(x, [[px_ - 8, 2], [px_ + 3, -2], [px_ + 16, 2]], 5, '#8a7a70'); }
  x.restore();
}
const TROI = { sang: ['#5a78c8', '#f2a87a', '#ffd89a'], trua: ['#3f9ae0', '#a8d8f4', '#f4ecd0'], chieu: ['#4a3478', '#e2604a', '#ffb45a'] };
function keo(g, px, py, s, col, seed, tan) { // cay keo tan phang
  const r = rng(seed); ln(g, [[px, py], [px - 8 * s, py - 90 * s], [px - 70 * s, py - 190 * s]], 18 * s, col); ln(g, [[px - 8 * s, py - 90 * s], [px + 40 * s, py - 150 * s], [px + 90 * s, py - 200 * s]], 13 * s, col); ln(g, [[px - 6 * s, py - 110 * s], [px, py - 205 * s]], 9 * s, col);
  for (const [ox, oy, rx, ry] of [[-80, -205, 90, 26], [80, -212, 100, 28], [0, -235, 120, 34]]) { for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()); disc(g, px + (ox + Math.cos(a) * rx * d) * s, py + (oy + Math.sin(a) * ry * d * .7) * s, (18 + r() * 16) * s, (9 + r() * 7) * s, tan); } disc(g, px + ox * s, py + (oy + 6) * s, rx * .9 * s, ry * .55 * s, tan); }
}
function baobab(g, px, py, s, col, seed = 3) { const r = rng(seed); poly(g, [[px - 70 * s, py], [px - 52 * s, py - 60 * s], [px - 46 * s, py - 260 * s], [px - 20 * s, py - 290 * s], [px + 24 * s, py - 288 * s], [px + 48 * s, py - 250 * s], [px + 54 * s, py - 60 * s], [px + 78 * s, py]], col); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.08 + .84 * i / 8), L = (80 + r() * 70) * s, bx = px + Math.cos(a) * 30 * s, by = py - 280 * s, ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L * .8; ln(g, [[bx, by], [ex, ey]], (14 - r() * 5) * s, col); ln(g, [[ex, ey], [ex + (r() - .5) * 50 * s, ey - 34 * s]], 6 * s, col); for (let j = 0; j < 5; j++) disc(g, ex + (r() - .5) * 60 * s, ey - 26 * s + (r() - .5) * 40 * s, 17 * s, 11 * s, mix(col, '#6a9a3a', .55)); } }
function co_(g, y0, y1, n, seed, t, c0, c1, h = 46) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * 1200 - 60, k = r(), y = lerp(y0, y1, k), hh = h * (.4 + r()) * (.6 + k), sw = 7 * Math.sin(t * 1.6 + x * .01 + i); g.strokeStyle = mix(c0, c1, r()); g.lineWidth = 2.5 + 3 * k; g.lineCap = 'round'; for (let j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(x + j * 5, y); g.quadraticCurveTo(x + j * 9 + sw * .5, y - hh * .6, x + j * 18 + sw, y - hh * (1 - Math.abs(j) * .22)); g.stroke(); } } }
function savan(g, t, o = {}) { // o: {mua: 'sang'|'trua'|'chieu', pan: troi ngang px, san: y chan troi}
  const m = o.mua || 'sang', hz = o.hz || 1000, pan = o.pan || 0;
  g.fillStyle = lg(g, 0, 0, 0, hz, TROI[m]); g.fillRect(0, 0, W, H);
  const sx = m === 'chieu' ? 790 : 260, sy = m === 'trua' ? 330 : hz - 230; glow(g, sx, sy, 430, '#fff0b0', .7); disc(g, sx, sy, 84, 84, '#fff6cc');
  for (const [cx, cy, sc] of [[180, 300, 1], [760, 210, .7], [520, 470, .55]]) { const x = ((cx + t * 9 * sc - pan * .05) % 1400 + 1400) % 1400 - 160; const rc = rng(Math.round(cy)); g.globalAlpha = .7; const col_ = mix('#ffffff', TROI[m][1], .3); g.fillStyle = col_; g.beginPath(); for (let i = 0; i < 11; i++) { const dx = -130 + i * 26 + (rc() - .5) * 30, rr = 18 + 46 * Math.sin(Math.PI * (i + .5) / 11) * (.55 + rc() * .7); g.moveTo(x + (dx + rr) * sc, cy - rr * .5 * sc); g.arc(x + dx * sc, cy - rr * .5 * sc, rr * sc, 0, TAU); } g.moveTo(x + 170 * sc, cy); g.ellipse(x, cy, 170 * sc, 22 * sc, 0, 0, TAU); g.fill(); g.globalAlpha = 1; }
  const lap = (v, w) => ((v % w) + w) % w;
  const day = (y, amp, col, k, seed) => { const off = pan * k; path(g, p => { p.moveTo(-20, H); for (let x = -20; x <= 1100; x += 20) p.lineTo(x, y - amp * (noise((x + off) * .004, seed) + .4 * noise((x + off) * .013, seed + 3))); p.lineTo(1100, H); }, col); };
  day(hz - 70, 90, mix('#8a7aa8', TROI[m][1], .35), .1, 4); day(hz - 20, 60, mix('#6a7a58', TROI[m][1], .3), .2, 9);
  for (let i = 0; i < 9; i++) { const x = lap(i * 190 + (i * 77) % 90 - pan * .3, 1700) - 250; keo(g, x, hz + 6, .42 + (i % 3) * .08, mix('#4a3a30', TROI[m][1], .35), i + 2, mix('#4a6a34', TROI[m][1], .3)); }
  day(hz + 8, 14, lg(g, 0, hz, 0, H, ['#d8a84a', '#a86e30', '#6a4020']), .4, 2);
  co_(g, hz + 20, hz + 240, 150, 8, t, '#e8c060', '#b8862c', 34);
  for (let i = 0; i < 3; i++) { const x = lap(i * 620 + 90 - pan * .65, 1860) - 380; if (i % 2) baobab(g, x, hz + 90, 1.25, '#7a5a48', i + 5); else keo(g, x, hz + 110, 1.5, '#4c3626', i + 31, '#566e2c'); }
}
function ongBay(g, cx, cy, n, t, rad, seed = 2) { for (let i = 0; i < n; i++) { const r = rng(seed + i), a = t * (2 + r() * 3) * (i % 2 ? 1 : -1) + r() * 7, d = rad * (.3 + r() * .8), x = cx + Math.cos(a) * d, y = cy + Math.sin(a * 1.3) * d * .7; disc(g, x - 4, y - 9, 9, 6, 'rgba(255,255,255,.75)', -.5); disc(g, x + 6, y - 9, 9, 6, 'rgba(255,255,255,.75)', .5); disc(g, x, y, 12, 9, '#f6bc20'); ln(g, [[x - 2, y - 8], [x - 2, y + 8]], 4, '#2a1a08', 'butt'); ln(g, [[x + 6, y - 7], [x + 6, y + 7]], 4, '#2a1a08', 'butt'); } }
function sapOng(g, px, py, s, mat = 1) { g.save(); g.translate(px, py); g.scale(s, s); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 44 + (j % 2) * 22, y = (j - 2) * 38; if (Math.hypot(x / 1.05, y) > 108) continue; const H6 = []; for (let k = 0; k < 6; k++) H6.push([x + 25 * Math.sin(k * TAU / 6), y + 25 * Math.cos(k * TAU / 6)]); poly(g, H6, mat && (i + j) % 3 ? '#f0a418' : '#ffd860', '#b87810', 5); disc(g, x - 7, y - 8, 6, 4, 'rgba(255,255,255,.65)'); } g.restore(); }
function than(g, px, py, w, h, open_ = 0, hy = null) { // than cay co thu co hoc to
  const yo = hy ?? py - h * .55; const r = rng(12); const L = [], R_ = [];
  for (let i = 0; i <= 16; i++) { const k = i / 16, y = py - 90 - k * (h - 90), bung = .5 - .06 * k + .05 * Math.sin(k * 11 + 1) + (r() - .5) * .05; L.push([px - w * bung, y]); R_.unshift([px + w * (.5 - .07 * k + .05 * Math.sin(k * 9 + 4) + (r() - .5) * .05), y]); }
  const vien = [[px - w * .92, py + 26], [px - w * .66, py - 16], ...L, ...R_, [px + w * .68, py - 24], [px + w * .96, py + 30], [px + w * .5, py + 4], [px + w * .34, py + 46], [px + w * .1, py + 6], [px - w * .24, py + 40], [px - w * .46, py + 4]];
  poly(g, vien, lg(g, px - w / 2, 0, px + w / 2, 0, ['#3c2618', '#94684a', '#7a5436', '#2e1c10']), '#2a180c', 6);
  g.save(); path(g, p => { p.moveTo(vien[0][0], vien[0][1]); for (const v of vien) p.lineTo(v[0], v[1]); p.closePath(); }); g.clip();
  for (let i = 0; i < 70; i++) { const x = px - w * .48 + r() * w * .96, y = py - r() * h, l = 60 + r() * 150; ln(g, [[x, y], [x + (r() - .5) * 26, y - l * .5], [x + (r() - .5) * 30, y - l]], 4 + r() * 7, 'rgba(36,18,8,.5)'); ln(g, [[x + 9, y], [x + 9 + (r() - .5) * 20, y - l * .7]], 3, 'rgba(255,214,160,.22)'); }
  for (let i = 0; i < 4; i++) { const x = px + (r() - .5) * w * .7, y = py - 90 - r() * h * .8; disc(g, x, y, 26 + r() * 18, 36 + r() * 20, 'rgba(46,24,12,.55)'); disc(g, x, y, 12, 18, 'rgba(20,10,4,.6)'); }
  g.restore();
  if (open_ > 0) { const Q_ = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, q = 1 + (r() - .5) * .2; Q_.push([px + Math.cos(a) * w * .25 * open_ * q, yo + Math.sin(a) * w * .34 * open_ * q]); } poly(g, Q_, '#1c0f08', '#c89460', 14); g.save(); path(g, p => p.ellipse(px, yo, w * .22 * open_, w * .31 * open_, 0, 0, TAU)); g.clip(); sapOng(g, px, yo + 14, w / 340, 1); g.restore(); }
  for (let i = 0; i < 46; i++) { const x = px - w + r() * w * 2, y = py + 6 + r() * 52; for (let j = -1; j <= 1; j++) ln(g, [[x + j * 6, y + 16], [x + j * 16, y - 26 - r() * 40]], 5, ['#a87a28', '#c8983a', '#7a5a1c'][i % 3]); }
}
function khoi(g, x, y, r, a) { const q = g.createRadialGradient(x, y, r * .1, x, y, r); q.addColorStop(0, `rgba(238,236,230,${a})`); q.addColorStop(.6, `rgba(224,222,218,${a * .55})`); q.addColorStop(1, 'rgba(220,218,214,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
function loa(g, px, py, s) { g.save(); g.translate(px, py); g.scale(s, s); R(g, -60, -76, 120, 150, 22, '#2e3440'); disc(g, 0, 18, 42, 42, '#161a22'); disc(g, 0, 18, 28, 28, '#4a5264'); disc(g, 0, 18, 9, 9, '#c8d0e0'); disc(g, 0, -46, 17, 17, '#161a22'); g.restore(); }
Object.assign(M, { chimChiMat: chim, baobab, savan, ongBay, sapOng, bepThan: than, khoi, loa });
})();

// ---------- toaThap, nhaTho, dienThoai  (nguon: _nguon-chibi25d-2026-12-30/v6.js) ----------
(() => {
function disc(x, cx, cy, rx, ry, fill, rot = 0) { x.beginPath(); x.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rot, 0, TAU); x.fillStyle = fill; x.fill(); }
function ln(x, pts, w, col, cap = 'round') { x.lineCap = cap; x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); x.stroke(); }
function path(x, f, fill, stroke, lw) { x.beginPath(); f(x); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.lineJoin = 'round'; x.stroke(); } }
function poly(x, pts, fill, stroke, lw) { path(x, p => { p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); p.closePath(); }, fill, stroke, lw); }
const MAU = {
  chieu: { troi: ['#2c2a68', '#c85a78', '#ffb070'], xa: '#5a4478', gan: '#342a52', den: .55, mat: ['#e8e2ec', '#b8b0c8'], kinh: '#3a3a68', hong: ['#9a92b0', '#6a648a'] },
  ngay: { troi: ['#3f92e0', '#9ccdf4', '#e4f4ff'], xa: '#8aa4c8', gan: '#5a7098', den: 0, mat: ['#f4f6fa', '#c4ccd8'], kinh: '#3c5a80', hong: ['#a8b2c4', '#76809a'] },
  dem: { troi: ['#050a22', '#122254', '#2c3f74'], xa: '#1a2450', gan: '#10173a', den: 1, mat: ['#8a92b4', '#565e86'], kinh: '#141c3c', hong: ['#4e5678', '#303756'] },
  bao: { troi: ['#141828', '#323a52', '#646c84'], xa: '#2c3248', gan: '#1a1e30', den: .7, mat: ['#a0a8bc', '#6a728a'], kinh: '#232a40', hong: ['#666e88', '#444a64'] },
};
function thap(x, t, o = {}) {
  const M = MAU[o.m || 'chieu']; const DAY = -330, DINH = -1360; const L = -190, Rr = 150, S = 262;
  // long duoi: loi thang may
  R(x, -60, DAY, 120, -DAY, 0, toi(M.hong[1], .25));
  // cot xa va cot ben
  R(x, S - 70, DAY - 40, 46, -DAY + 14, 4, M.hong[1]); R(x, -46 + 190, DAY - 30, 30, -DAY + 6, 0, toi(M.hong[1], .2));
  // cot giua mat truoc
  R(x, L + 118, DAY - 10, 104, -DAY + 10, 6, lg(x, L + 118, 0, L + 222, 0, [M.mat[0], M.mat[1]])); for (let i = 1; i < 4; i++) ln(x, [[L + 118 + i * 26, DAY + 6], [L + 118 + i * 26, -8]], 3, 'rgba(40,40,70,.25)');
  x.save(); const lac = o.lac || 0; x.translate(0, DAY); x.rotate(lac); x.translate(0, -DAY);
  // mat ben phai
  poly(x, [[Rr, DAY], [S, DAY - 60], [S, DINH - 60], [Rr, DINH]], lg(x, Rr, 0, S, 0, M.hong));
  // mat truoc
  R(x, L, DINH, Rr - L, DAY - DINH, 0, lg(x, L, 0, Rr, 0, [M.mat[0], M.mat[1]]));
  const r = rng(61); for (let y = DINH + 16; y < DAY - 22; y += 34) { R(x, L + 6, y, Rr - L - 12, 17, 0, M.kinh); poly(x, [[Rr + 4, y - 2], [S - 4, y - 58], [S - 4, y - 42], [Rr + 4, y + 14]], toi(M.kinh, .3));
    for (let wx = L + 10; wx < Rr - 30; wx += 34) { const q = r(); if (q < .45 * M.den) R(x, wx, y + 2, 26, 13, 1, q < .15 ? '#ffe8a8' : '#e8a850'); else if (M.den < .3 && q < .25) R(x, wx, y + 2, 26, 6, 1, 'rgba(200,230,255,.45)'); } }
  R(x, L, DAY - 24, Rr - L, 28, 0, M.mat[1]); poly(x, [[Rr, DAY + 4], [S, DAY - 56], [S, DAY - 84], [Rr, DAY - 24]], M.hong[1]);
  // mai vat 45 do
  poly(x, [[L, DINH], [Rr, DINH - 220], [Rr, DINH]], lg(x, L, DINH, Rr, DINH - 220, [M.mat[1], M.mat[0]])); poly(x, [[Rr, DINH - 220], [S, DINH - 280], [S, DINH - 60], [Rr, DINH]], M.hong[0]); for (let i = 1; i < 6; i++) { const y = DINH - i * 36; ln(x, [[L + (Rr - L) * (i * 36 / 220), y], [Rr, y]], 3, 'rgba(50,50,90,.22)'); }
  ln(x, [[L, DINH], [Rr, DINH - 220], [S, DINH - 280]], 7, '#ffffff'); ln(x, [[Rr, DINH - 220], [Rr, DAY]], 4, 'rgba(255,255,255,.45)');
  if (o.xray > 0) { x.save(); x.globalAlpha = o.xray; R(x, L, DINH, Rr - L, DAY - DINH, 0, 'rgba(8,16,44,.88)');
    const cx = (L + Rr) / 2, tang = (DAY - DINH) / 6; ln(x, [[cx, DAY], [cx, DINH]], 12, '#7ad8ff');
    for (let i = 0; i < 6; i++) { const y0 = DAY - i * tang, y1 = y0 - tang; ln(x, [[L + 8, y0 - 8], [cx, y1 + 8], [Rr - 8, y0 - 8]], 11, '#7ad8ff'); ln(x, [[L + 8, y1 + 8], [Rr - 8, y1 + 8]], 5, 'rgba(122,216,255,.55)');
      for (const [px, py] of [[L + 10, y0 - 10], [cx, y1 + 10], [Rr - 10, y0 - 10]]) { const d = o.noiDo || 0; disc(x, px, py, 14 + 6 * d, 14 + 6 * d, mix('#bfeaff', '#ff3a2a', d)); if (d > .2) glow(x, px, py, 46 + 26 * d * Math.abs(Math.sin(t * 9 + i)), '#ff3a2a', d); } } x.restore(); }
  if (o.han != null) { for (let i = 0; i < 6; i++) { const rr = rng(i + 77), t0 = o.han + i * .45; if (t < t0) continue; const px = L + 40 + rr() * (Rr - L - 80), py = DAY - 90 - i * 160 - rr() * 40; const nhay = .5 + .5 * Math.abs(Math.sin(t * 23 + i * 5)); R(x, px - 46, py - 22, 92, 36, 4, '#ffdf90'); glow(x, px, py, 110 * nhay, '#9ad8ff', .9);
        for (let k = 0; k < 16; k++) { const u = (t * 1.5 + k / 16 + i * .3) % 1, q = rng(k * 3 + i), vx = (q() - .5) * 190; disc(x, px + vx * u, py + 12 + 250 * u * u - 40 * u, 5 * (1 - u) + 1, 5 * (1 - u) + 1, u < .3 ? '#ffffff' : '#ffc040'); } } }
  x.restore();
}
function nhaTho(x, px, m = 'chieu') { const d = MAU[m].den; poly(x, [[px - 120, 0], [px - 120, -92], [px + 10, -190], [px + 120, -120], [px + 120, 0]], lg(x, px - 120, 0, px + 120, 0, ['#b89a80', '#7a6458'])); poly(x, [[px - 134, -88], [px + 10, -204], [px + 134, -116], [px + 130, -102], [px + 10, -184], [px - 128, -76]], '#5a3a34'); poly(x, [[px - 34, 0], [px - 34, -62], [px - 8, -92], [px + 18, -62], [px + 18, 0]], '#3a2420'); for (const ox of [-86, 56]) R(x, px + ox, -76, 30, 46, 14, d > .3 ? '#ffcf70' : '#8ab0d8'); ln(x, [[px + 10, -204], [px + 10, -252]], 7, '#e8d0a0'); ln(x, [[px - 8, -236], [px + 28, -236]], 7, '#e8d0a0'); }
function dt(x, px, py, s, rot = 0) { x.save(); x.translate(px, py); x.rotate(rot); x.scale(s, s); R(x, -16, -52, 32, 104, 16, '#c8383c'); disc(x, 0, -42, 24, 18, '#c8383c'); disc(x, 0, 42, 24, 18, '#c8383c'); x.restore(); }
Object.assign(M, { toaThap: thap, nhaTho, dienThoai: dt });
})();

// ---------- cuu, vit, gaTrong, longLieu, khinhCau, cungDien  (nguon: lo 6 video 2027-01-01, cuu bay khinh khi cau 1783) ----------
(() => {
const NAU = '#5a3418';
// ---------- con vat ve rieng ----------
function chum(g, x, y, r, n, col, vien, seed = 3) { const R_ = rng(seed); for (let i = 0; i < n; i++) { const a = i / n * 6.283, rr = r * (.78 + .2 * R_()); E(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr * .72, r * .34, r * .3, vien); } E(g, x, y, r * .98, r * .74, vien); for (let i = 0; i < n; i++) { const a = i / n * 6.283; E(g, x + Math.cos(a) * r * .78, y + Math.sin(a) * r * .56, r * .29, r * .26, col); } E(g, x, y, r * .9, r * .66, col); }
function matTron(g, x, y, r, mo = 1) { if (mo < .25) { curve(g, x - r, y, x, y + r * .5, x + r, y, r * .45, '#241408'); return; } E(g, x, y, r, r * 1.15 * mo, '#241408'); E(g, x - r * .3, y - r * .4, r * .36, r * .36, '#fff'); }
// cuu: goc (x,y) giua than duoi chan; quay phai
function cuu(g, x, y, s, t, o = {}) {
  const chop = ((t * .9 + (o.p || 0)) % 3.1) < .12 ? .1 : 1, da = o.da || 0, an = o.an || 0;
  g.save(); g.translate(x, y); g.scale(s * (o.lat ? -1 : 1), s);
  const chan = (cx, dy, goc, toi_) => { g.save(); g.translate(cx, -78); g.rotate(goc); R(g, -11, 0, 22, 74 + dy, 9, toi_ ? '#b88a62' : '#d9ab80'); St(g, 4, NAU); R(g, -12, 62 + dy, 24, 18, 6, '#4a3020'); g.restore(); };
  chan(-58, 0, -da * .25, true); chan(36, 0, 0, true); if (da > .05) { g.save(); g.translate(-42, -104); g.rotate(da * 1.62); R(g, -14, 0, 28, 58 + 44 * da, 12, '#d9ab80'); St(g, 4, NAU); R(g, -16, 52 + 44 * da, 32, 22, 7, '#4a3020'); g.restore(); }
  chum(g, -64 - 8 * da, -128, 26, 8, '#f3e9d4', '#8a6c4c', 9);
  chum(g, -8, -118, 82, 20, '#fbf3e0', '#8a6c4c', 4);
  for (const [a, b] of [[-44, -138], [-6, -150], [28, -128], [-28, -100], [6, -96]]) curve(g, a - 13, b, a, b - 14, a + 13, b, 4, '#dccaa6');
  if (da <= .05) chan(-34, 0, da, false); chan(52, 0, 0, false);
  g.save(); g.translate(62 + an * 58, -168 + an * 104); g.rotate(an * .22 + .03 * Math.sin(t * 2));
  for (const sd of [-1, 1]) { g.save(); g.translate(sd * 46, -10); g.rotate(sd * (.5 + .08 * Math.sin(t * 3 + sd))); E(g, sd * 18, 0, 30, 15, '#c99870'); g.beginPath(); g.ellipse(sd * 18, 0, 30, 15, 0, 0, 6.29); St(g, 4, NAU); E(g, sd * 19, 1, 17, 7, '#f2b9a8'); g.restore(); }
  g.beginPath(); g.ellipse(0, 6, 50, 58, 0, 0, 6.29); g.fillStyle = lg(g, 0, -50, 0, 64, ['#e8bc90', '#cf9a6e']); g.fill(); St(g, 5, NAU);
  chum(g, 0, -46, 36, 11, '#fbf3e0', '#8a6c4c', 12);
  matTron(g, -19, -4, 8.5, chop); matTron(g, 19, -4, 8.5, chop);
  E(g, 0, 36, 25, 19, '#e8c0a0'); E(g, -7, 30, 3.5, 4.5, NAU); E(g, 7, 30, 3.5, 4.5, NAU);
  const nhai = o.nhai ? Math.abs(Math.sin(t * 9)) * 5 : 0; curve(g, -10, 42, 0, 50 + nhai, 10, 42, 3.5, NAU); if (o.tu_dac) { curve(g, -30, -22, -18, -28, -8, -20, 4.5, NAU); curve(g, 30, -22, 18, -28, 8, -20, 4.5, NAU); }
  if (o.co) { for (const dx of [-12, -2, 8]) line(g, [[dx, 46], [dx - 14 + 4 * Math.sin(t * 9 + dx), 68]], 4.5, '#4f9a3c'); }
  g.restore();
  if (o.huy) { line(g, [[36, -112], [62, -46]], 11, '#2b5aa8'); line(g, [[96, -116], [62, -46]], 11, '#2b5aa8'); E(g, 62, -36, 24, 24, '#ffd24a'); g.beginPath(); g.arc(62, -36, 24, 0, 6.29); St(g, 4, '#8a6410'); E(g, 62, -36, 10, 10, '#f0b020'); }
  g.restore();
}
function vit(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s * (o.lat ? -1 : 1), s);
  for (const dx of [-14, 18]) { line(g, [[dx, -30], [dx, -6]], 8, '#e8881c'); g.beginPath(); g.moveTo(dx - 8, -10); g.lineTo(dx + 26, 2); g.lineTo(dx - 8, 2); g.closePath(); g.fillStyle = '#f29a26'; g.fill(); St(g, 3, '#8a5008'); }
  g.beginPath(); g.moveTo(-86, -78); g.bezierCurveTo(-60, -90, -20, -104, 22, -96); g.bezierCurveTo(70, -86, 66, -24, 6, -22); g.bezierCurveTo(-46, -20, -70, -44, -86, -78); g.closePath(); g.fillStyle = lg(g, 0, -100, 0, -22, ['#fffdf4', '#e6dcc4']); g.fill(); St(g, 4.5, '#7a6448');
  g.beginPath(); g.moveTo(-40, -70); g.bezierCurveTo(0, -88, 36, -60, 4, -44); g.bezierCurveTo(-18, -34, -44, -50, -58, -62); g.closePath(); g.fillStyle = '#efe6d0'; g.fill(); St(g, 3.5, '#9a8464');
  const nh = 3 * Math.sin(t * 3 + 1);
  curve(g, 26, -84, 50, -96, 42, -118 + nh, 40, '#7a6448'); curve(g, 26, -82, 50, -96, 42, -118 + nh, 33, '#fbf6e8');
  E(g, 46, -128 + nh, 32, 29, '#fffdf4'); g.beginPath(); g.ellipse(46, -128 + nh, 32, 29, 0, 0, 6.29); St(g, 4, '#7a6448');
  g.beginPath(); g.moveTo(68, -136 + nh); g.quadraticCurveTo(116, -128 + nh, 112, -116 + nh); g.quadraticCurveTo(92, -112 + nh, 70, -116 + nh); g.closePath(); g.fillStyle = '#f7a128'; g.fill(); St(g, 3.5, '#8a5008'); line(g, [[74, -123 + nh], [108, -120 + nh]], 2.5, '#8a5008');
  matTron(g, 52, -134 + nh, 6, ((t + 1) % 2.7) < .12 ? .1 : 1);
  g.restore();
}
function ga(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s * (o.lat ? -1 : 1), s);
  for (const dx of [-8, 20]) { line(g, [[dx, -48], [dx, -6]], 7, '#d99a20'); for (const a of [-14, 2, 18]) line(g, [[dx, -6], [dx + a, 1]], 5, '#d99a20'); }
  [['#1d5c4c', -92, -168, 20], ['#2a7a52', -114, -140, 18], ['#163f4a', -122, -104, 17], ['#8a2c18', -108, -82, 14]].forEach(([c, ex, ey, w], i) => curve(g, -30, -80, -74 + i * 4, ey - 24, ex + 4 * Math.sin(t * 2 + i), ey + 22, w, c));
  g.beginPath(); g.moveTo(-50, -88); g.bezierCurveTo(-20, -108, 24, -124, 38, -100); g.bezierCurveTo(66, -52, 18, -34, -14, -40); g.bezierCurveTo(-42, -46, -54, -66, -50, -88); g.closePath(); g.fillStyle = lg(g, 0, -120, 0, -36, ['#d8661e', '#8e3414']); g.fill(); St(g, 4.5, NAU);
  if (o.dau) { g.save(); g.translate(-6, -82); g.rotate(.55); E(g, -6, 24, 40, 19, '#a8441a'); g.beginPath(); g.ellipse(-6, 24, 40, 19, 0, 0, 6.29); St(g, 4, NAU); R(g, -26, 12, 26, 26, 5, '#fff'); St(g, 3, '#8a857a'); line(g, [[-24, 14], [-2, 36]], 3, '#c8402c'); g.restore(); }
  else { const dap = o.vo ? Math.sin(t * 26) * .8 : 0; g.save(); g.translate(-4, -84); g.rotate(.15 - dap); E(g, -16, 8, 40, 21, '#a8441a'); g.beginPath(); g.ellipse(-16, 8, 40, 21, 0, 0, 6.29); St(g, 4, NAU); for (let i = 0; i < 3; i++) curve(g, -40, 2 + i * 8, -16, 8 + i * 9, 12, 4 + i * 7, 3, '#5e230c'); g.restore(); }
  const nh = o.gat ? Math.max(0, Math.sin(t * 7)) * 8 : 2 * Math.sin(t * 2.4);
  g.save(); g.translate(30, -132 + nh);
  for (const [a, b, r] of [[-10, -32, 11], [6, -36, 13], [20, -28, 10]]) { E(g, a, b, r, r, '#d92e22'); g.beginPath(); g.arc(a, b, r, 0, 6.29); St(g, 3.5, '#7a1208'); }
  E(g, 4, -4, 29, 30, '#e8862a'); g.beginPath(); g.ellipse(4, -4, 29, 30, 0, 0, 6.29); St(g, 4.5, NAU); curve(g, -18, 8, 0, 44, 22, 14, 20, '#e8862a');
  g.beginPath(); g.moveTo(28, -14); g.lineTo(56, -4); g.lineTo(28, 6); g.closePath(); g.fillStyle = '#ffc62a'; g.fill(); St(g, 3.5, '#8a5008');
  E(g, 27, 16, 8, 14, '#d92e22');
  if (o.dau) { curve(g, 4, -16, 12, -10, 22, -18, 4.5, '#241408'); E(g, 6, 8, 4, 7, '#8fd8ff'); } else matTron(g, 12, -10, 6.5);
  g.restore(); g.restore();
}
function long_(g, x, y, w, h, o = {}) { // long lieu gai; (x,y) giua day. o.truoc: chi ve lan thanh truoc
  if (!o.truoc) { R(g, x - w / 2, y - h, w, h, 14, rgba('#8a5a28', .25)); R(g, x - w / 2 - 14, y - 26, w + 28, 40, 12, '#a8742e'); St(g, 5, NAU); }
  for (let i = 0; i <= 6; i++) { const px = x - w / 2 + i * w / 6; R(g, px - 6, y - h, 12, h - 12, 5, '#c9963e'); St(g, 3, '#7a5418'); }
  for (const yy of [y - h, y - h * .52, y - 22]) { R(g, x - w / 2 - 10, yy - 11, w + 20, 24, 11, '#b98532'); St(g, 4, '#6e4a14'); for (let i = 0; i < Math.floor(w / 34); i++) line(g, [[x - w / 2 + i * 34, yy - 9], [x - w / 2 + i * 34 + 20, yy + 11]], 4, rgba('#6e4a14', .55)); }
}
// ---------- qua bong ----------
function bongBay(g, x, y, r, t, o = {}) { // tam (x,y), ban kinh ngang r
  const c = o.cang ?? 1, rx = r * lerp(.55, 1, c), ry = r * 1.16 * lerp(.6, 1, c);
  const hinh = () => { g.beginPath(); g.moveTo(x, y - ry); g.bezierCurveTo(x + rx * .72, y - ry, x + rx, y - ry * .46, x + rx, y - ry * .04); g.bezierCurveTo(x + rx, y + ry * .46, x + rx * .42, y + ry * .74, x + rx * .2, y + ry); g.lineTo(x - rx * .2, y + ry); g.bezierCurveTo(x - rx * .42, y + ry * .74, x - rx, y + ry * .46, x - rx, y - ry * .04); g.bezierCurveTo(x - rx, y - ry * .46, x - rx * .72, y - ry, x, y - ry); g.closePath(); };
  hinh(); g.fillStyle = rg(g, x - rx * .35, y - ry * .4, r * .1, r * 1.5, ['#bfe8fb', '#5fb4e4', '#2f7fb8', '#20587f']); g.fill();
  g.save(); hinh(); g.clip();
  for (const k of [-.66, -.3, .3, .66]) curve(g, x, y - ry, x + k * rx * 2.05, y - ry * .1, x + k * rx * .3, y + ry, r * .012, rgba('#10405f', .55));
  const dai = (yy, h) => { g.beginPath(); g.moveTo(x - rx * 1.1, yy - h); g.quadraticCurveTo(x, yy + r * .2 - h, x + rx * 1.1, yy - h); g.lineTo(x + rx * 1.1, yy + h); g.quadraticCurveTo(x, yy + r * .2 + h, x - rx * 1.1, yy + h); g.closePath(); g.fillStyle = lg(g, x - rx, 0, x + rx, 0, ['#c89420', '#ffe27a', '#d9a52c', '#9a6c10']); g.fill(); St(g, r * .012, '#7a5008'); };
  dai(y - ry * .56, r * .035); dai(y + ry * .34, r * .05);
  for (let i = -3; i <= 3; i++) { const px = x + i * rx * .34, py = y + ry * .34 + r * .1 * (1 - (i / 3) ** 2); curve(g, px - rx * .17, py + r * .03, px, py + r * .24, px + rx * .17, py + r * .03, r * .028, '#f2c545'); E(g, px, py + r * .2, r * .03, r * .045, '#ffe27a'); }
  // huy hieu tron vang: chu L long nhau
  const hy = y - ry * .08; E(g, x, hy, r * .25, r * .29, '#f2c545'); g.beginPath(); g.ellipse(x, hy, r * .25, r * .29, 0, 0, 6.29); St(g, r * .022, '#8a5c0a'); E(g, x, hy, r * .18, r * .22, '#2b6fa8');
  for (const sd of [-1, 1]) { curve(g, x + sd * r * .09, hy - r * .11, x - sd * r * .01, hy - r * .15, x - sd * r * .02, hy + r * .12, r * .026, '#ffe27a'); curve(g, x - sd * r * .02, hy + r * .12, x + sd * r * .04, hy + r * .06, x + sd * r * .11, hy + r * .12, r * .026, '#ffe27a'); } g.beginPath(); g.moveTo(x - r * .14, y - ry * .08 - r * .27); for (const [a, b] of [[-.17, -.4], [-.07, -.34], [0, -.44], [.07, -.34], [.17, -.4], [.14, -.27]]) g.lineTo(x + r * a, hy + r * b); g.closePath(); g.fillStyle = '#ffd24a'; g.fill(); St(g, r * .014, '#8a5c0a');
  for (let i = 0; i < 12; i++) { const a = i * .5236; E(g, x + Math.cos(a) * r * .34, hy + Math.sin(a) * r * .38, r * .025, r * .025, '#ffe27a'); }
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const px = x + sd * rx * (.52 + .11 * i), py = y - ry * .2 + i * r * .11; E(g, px, py, r * .045, r * .022, '#f2c545', sd * (.6 + i * .2)); }
  if (o.rach) { const k = o.rach, px = x + rx * .34, py = y - ry * .46, q = r * k; const d = pts => { g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(px + q * a, py + q * b) : g.moveTo(px + q * a, py + q * b)); g.closePath(); };
    d([[-.06, -.34], [.07, -.17], [.25, -.2], [.15, -.02], [.29, .15], [.08, .13], [.03, .34], [-.09, .12], [-.27, .15], [-.15, -.03], [-.24, -.2], [-.06, -.13]]); g.fillStyle = rg(g, px, py, 2, q * .3, ['#061016', '#1e3a4c']); g.fill(); St(g, r * .02, '#e8f6ff');
    d([[.25, -.2], [.15, -.02], [.29, .15], [.36, .02]]); g.fillStyle = '#7cc0e8'; g.fill(); St(g, r * .012, '#163f5c'); d([[-.27, .15], [-.09, .12], [.03, .34], [-.17, .36]]); g.fillStyle = '#4a94c4'; g.fill(); St(g, r * .012, '#163f5c'); }
  g.restore();
  hinh(); St(g, Math.max(3, r * .018), '#163f5c');
  g.beginPath(); g.ellipse(x - rx * .42, y - ry * .5, rx * .12, ry * .2, .6, 0, 6.29); g.fillStyle = rgba('#ffffff', .35); g.fill();
  R(g, x - rx * .22, y + ry - 6, rx * .44, r * .1, 6, '#b98532'); St(g, 4, '#6e4a14');
}
function cungDien(g, x, y, s) { // chan giua o (x,y)
  g.save(); g.translate(x, y); g.scale(s, s);
  const khoiNha = (cx, w, h, sau_) => { R(g, cx - w / 2, -h, w, h, 3, lg(g, 0, -h, 0, 0, sau_ ? ['#d9b47a', '#c29a62'] : ['#f0d39a', '#d9b276'])); St(g, 3, '#8a6838');
    g.beginPath(); g.moveTo(cx - w / 2 - 8, -h); g.lineTo(cx - w / 2 + 22, -h - 52); g.lineTo(cx + w / 2 - 22, -h - 52); g.lineTo(cx + w / 2 + 8, -h); g.closePath(); g.fillStyle = '#5a6c84'; g.fill(); St(g, 3, '#38465a');
    R(g, cx - w / 2 - 6, -h - 4, w + 12, 9, 2, '#fbeac4'); R(g, cx - w / 2, -h * .42, w, 7, 2, '#fbeac4');
    for (let px = cx - w / 2 + 16; px < cx + w / 2 - 14; px += 34) { for (const [yy, hh] of [[-h + 18, h * .34], [-h * .36, h * .28]]) { R(g, px, yy, 17, hh, 8, '#4a5a72'); St(g, 2.5, '#fbeac4'); line(g, [[px + 8.5, yy + 4], [px + 8.5, yy + hh - 2]], 1.5, '#cfe0f0'); } R(g, px + 24, -h + 8, 4, h - 16, 2, rgba('#fbeac4', .8)); }
    for (let px = cx - w / 2 + 40; px < cx + w / 2 - 30; px += 90) { R(g, px - 8, -h - 34, 16, 20, 4, '#fbeac4'); E(g, px, -h - 24, 5, 5, '#38465a'); } };
  khoiNha(-470, 300, 210, true); khoiNha(470, 300, 210, true); khoiNha(0, 460, 250);
  g.beginPath(); g.moveTo(-110, -250); g.lineTo(0, -330); g.lineTo(110, -250); g.closePath(); g.fillStyle = '#f0d39a'; g.fill(); St(g, 4, '#8a6838'); E(g, 0, -278, 17, 17, '#fff'); g.beginPath(); g.arc(0, -278, 17, 0, 6.29); St(g, 4, '#c89420'); line(g, [[0, -278], [0, -290]], 3, '#333'); line(g, [[0, -278], [9, -274]], 3, '#333');
  for (let px = -590; px <= 590; px += 30) { line(g, [[px, -50], [px, 4]], 5, '#8a6410'); E(g, px, -54, 4.5, 8, '#ffd24a'); } line(g, [[-600, -34], [600, -34]], 5, '#c89420'); line(g, [[-600, -6], [600, -6]], 5, '#c89420');
  g.restore();
}
function day(g, x0, y0, x1, y1) { line(g, [[x0, y0], [x1, y1]], 6, '#6e4a14'); }
Object.assign(M, { cuu, vit, gaTrong: ga, longLieu: long_, khinhCau: bongBay, cungDien });
})();

// ---------- senXanh, taoChum, lucLap  (nguon: lo 6 video 2027-01-01, sen bien Elysia) ----------
(() => {
const LOP_ = [];
let SAU_ = 0;
function locc(g, f, fn) { // ve ca lop ra canvas phu roi loc MOT lan (loc tung net rat cham)
  const C0 = g.canvas, i = SAU_++; let c = LOP_[i]; if (!c || c.width !== C0.width || c.height !== C0.height) c = LOP_[i] = cv(C0.width, C0.height);
  const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(g.getTransform()); x.lineCap = g.lineCap; x.lineJoin = g.lineJoin; fn(x); SAU_--;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = f; g.drawImage(c, 0, 0); g.restore(); }
function tao(g, x, y, s, t, sd, o = {}) {
  const r = rng(sd);
  for (let b = 0; b < (o.n || 6); b++) { let px = x + (r() - .5) * 90 * s, py = y + (r() - .5) * 18 * s, a = -1.57 + (b - 2.5) * .26 + (r() - .5) * .3; const len = 4 + (r() * 4 | 0);
    for (let k = 0; k < len; k++) { a += (r() - .5) * .45 + .05 * Math.sin(t * 1.2 + b + k * .5); const d = 46 * s; const nx = px + Math.cos(a) * d, ny = py + Math.sin(a) * d; const c = ['#2f7f45', '#46a052', '#6cbd55', '#8fd063'][(r() * 4) | 0];
      E(g, nx, ny, 30 * s, 24 * s, c, a); g.beginPath(); g.ellipse(nx, ny, 30 * s, 24 * s, a, 0, 6.29); St(g, 2.5, '#1f5a36'); E(g, nx - 8 * s, ny - 8 * s, 11 * s, 7 * s, rgba('#d9ff9a', .35), a); px = nx; py = ny; } }
}
// vat lung xep nep: duong vien luon song
function nep(g, pts, amp, t, pha) { const out = []; for (let i = 0; i <= 140; i++) { const k = i / 140, p = bez(pts, k), q = bez(pts, Math.min(1, k + .01)), o = bez(pts, Math.max(0, k - .01)), dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1, w = (Math.sin(k * 24 + pha + Math.sin(t * 2.2 + k * 8) * .7) + .1 * Math.sin(k * 51 + pha * 2 + t * 1.4)) * amp * Math.sin(Math.PI * clamp(k * .9 + .05)); out.push([p[0] + dy / d * w + Math.cos(k * 17 + t * 1.5) * amp * .25, p[1] - dx / d * w]); } return out; }
function bez(p, k) { const u = 1 - k; return [u * u * u * p[0][0] + 3 * u * u * k * p[1][0] + 3 * u * k * k * p[2][0] + k * k * k * p[3][0], u * u * u * p[0][1] + 3 * u * u * k * p[1][1] + 3 * u * k * k * p[2][1] + k * k * k * p[3][1]]; }
function duong(g, pts) { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); }
const CHAM = (() => { const r = rng(12); return Array.from({ length: 70 }, () => [r(), r(), r()]); })();
const DA = ['#eef0b4', '#cdd489', '#9fae5c'];
// THAN: goc (0,0) = cho co (noi voi dau), keo dai sang trai
function than(g, t, o = {}) {
  const k = o.moc ?? 1; if (k <= .01) return; // do dai khi moc lai
  if (!o.daLoc) { const f = o.xam ? `saturate(${1 - o.xam * .75}) brightness(${1 - o.xam * .22})` : k < .97 ? 'brightness(1.16) saturate(1.3)' : ''; if (f) return locc(g, f, x => than(x, t, { ...o, daLoc: true })); }
  g.save(); g.scale((.25 + .75 * k) * 1.07, (.2 + .8 * eout(k)) * .82);
  const L = 560, sq = Math.sin(t * 2.4) * 8;
  const sau = nep(g, [[-L + 90, -50], [-L * .7, -270 - sq], [-L * .28, -300 + sq], [10, -130]], 17 * (.25 + .75 * k), t, 2.1);
  duong(g, sau); g.lineTo(0, -40); g.lineTo(-L + 90, -20); g.closePath(); g.fillStyle = lg(g, 0, -300, 0, 0, ['#c3cd78', '#86944a']); g.fill(); duong(g, sau); St(g, 17, '#2a2418'); duong(g, sau); St(g, 8, '#e88a24');
  // than bo: phan truoc cao bang co, duoi thon nhon
  const bung = () => { g.beginPath(); g.moveTo(10, -124); g.bezierCurveTo(-80, -160, -250, -170, -390, -116); g.bezierCurveTo(-490, -78, -560, -30, -L - 70, 6); g.bezierCurveTo(-540, 24, -420, 30, -250, 30); g.bezierCurveTo(-130, 28, -50, 22, 10, 12); };
  bung(); g.closePath(); g.fillStyle = lg(g, 0, -160, 0, 30, DA); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 70; i++) { const [a, b, c] = CHAM[i], x = -L + a * L, y = -170 + b * 195; E(g, x, y, 3 + c * 7, 3 + c * 6, c < .55 ? '#27230f' : '#fbfff0'); }
  E(g, -240, 40, 320, 40, rgba('#6e7a34', .45)); g.restore();
  bung(); St(g, 6, '#59622c');
  const lung = [[-L + 40, -26], [-L * .68, -235 - sq], [-L * .26, -262 + sq], [10, -118]];
  const truoc = nep(g, lung, 21 * (.25 + .75 * k), t, 0);
  const la = () => { duong(g, truoc); g.bezierCurveTo(-70, -52, -340, -30, -L + 40, -26); g.closePath(); };
  la(); g.fillStyle = lg(g, 0, -260, 0, -30, ['#eef0ac', '#bcc675']); g.fill();
  g.save(); la(); g.clip(); for (let i = 0; i < 56; i++) { const [a, b, c] = CHAM[i], x = -L + b * L * .98, y = -250 + a * 215; E(g, x, y, 3 + c * 6, 3 + c * 5, i % 3 ? '#2b2712' : '#ffffff'); } g.restore();
  duong(g, truoc); St(g, 20, '#2a2418'); duong(g, truoc); St(g, 9, '#f5a52c'); g.save(); g.translate(0, -3); duong(g, truoc); St(g, 2.5, rgba('#ffe7a0', .8)); g.restore();
  g.beginPath(); g.moveTo(-L - 50, 6); g.bezierCurveTo(-420, 40, -160, 40, 8, 16); St(g, 7, rgba('#f4f6cc', .85));
  g.restore();
}
function tim(g, x, y, s, t, a = 1) { const nhip = 1 + .14 * Math.pow(Math.max(0, Math.sin(t * 7.5)), 6); g.save(); g.globalAlpha *= a; glow(g, x, y, 150 * s * nhip, '#ff5a6e', .7); g.translate(x, y); g.scale(s * nhip, s * nhip); g.beginPath(); g.moveTo(0, 36); g.bezierCurveTo(-64, -4, -50, -50, -20, -44); g.bezierCurveTo(-8, -41, 0, -30, 0, -22); g.bezierCurveTo(0, -30, 8, -41, 20, -44); g.bezierCurveTo(50, -50, 64, -4, 0, 36); g.closePath(); g.fillStyle = rg(g, -14, -22, 2, 70, ['#ffb0b4', '#f0405c', '#a81438']); g.fill(); St(g, 6, '#6e0c28'); E(g, -22, -26, 9, 6, rgba('#ffffff', .75), -.6); g.restore(); }
// DAU: goc (0,0) = cho co, mat quay sang phai
function dau(g, t, o = {}) {
  g.save(); const sq = Math.sin(t * 2.6) * 5;
  const rau = (bx, by, dx, dy, sau) => { // rhinophore: ong thuon, dau cuon lai
    const ex = bx + dx * .86 + 10 * Math.sin(t * 1.7 + sau), ey = by + dy * .86 + 7 * Math.cos(t * 2.1 + sau);
    const pts = []; for (let k = 0; k <= 12; k++) pts.push(bez([[bx, by], [bx - 6, by + dy * .5], [bx + dx * .34, ey - 8], [ex, ey]], k / 12));
    for (let k = 0; k <= 12; k++) { const a = -2.2 + k / 12 * 4.6, rr = 30 * (1 - k / 17); pts.push([ex + 20 + Math.cos(a) * rr, ey + 24 + Math.sin(a) * rr]); }
    const n = pts.length, w = k => k < 13 ? 40 - k * 1.7 : 19 - (k - 13) * .7; g.lineCap = 'round';
    for (const [them, mau] of [[11, () => '#59622c'], [0, k => k > 17 ? '#f7931e' : k > 15 ? '#fbc04a' : sau ? '#c3cc7c' : '#eef2b4']]) for (let k = 0; k < n - 1; k++) line(g, [pts[k], pts[k + 1]], w(k) + them, mau(k));
    curve(g, bx + 2, by - 14, bx + dx * .2, by + dy * .7, ex - 6, ey + 2, 3.5, rgba('#59622c', .55)); };
  rau(96, -142, 108, -152, 1);
  const dinh = () => { g.beginPath(); g.moveTo(-8, -122); g.bezierCurveTo(34, -138, 70, -170, 140, -166); g.bezierCurveTo(216, -160, 252, -112 + sq, 258, -62); g.bezierCurveTo(262, -18, 226, 12, 170, 16); g.bezierCurveTo(110, 22, 40, 18, -8, 12); };
  dinh(); g.bezierCurveTo(-30, -20, -32, -90, -8, -122); g.closePath();
  g.fillStyle = rg(g, 130, -115, 10, 250, ['#fbfdd2', '#dde498', '#a2af5e']); g.fill();
  g.save(); g.clip(); for (let i = 0; i < 34; i++) { const [a, b, c] = CHAM[i + 30], x = -20 + a * 190, y = -170 + b * 195; if (Math.hypot(x - 170, y + 85) < 75) continue; E(g, x, y, 3 + c * 6, 3 + c * 5, c < .5 ? '#27230f' : '#ffffff'); } g.restore();
  dinh(); St(g, 6, '#59622c');
  // xuc tu mieng
  g.beginPath(); g.moveTo(232, -2); g.quadraticCurveTo(268, 4 + sq, 282, 26); St(g, 20, '#59622c'); g.beginPath(); g.moveTo(232, -2); g.quadraticCurveTo(268, 4 + sq, 282, 26); St(g, 11, '#e8eca8'); E(g, 282, 26, 8, 8, '#f09a2e');
  rau(160, -152, 136, -136, 0);
  // mat
  const nham = o.mat === 'nham' || (t % 3.7) < .12;
  for (const [ex, ey, r] of [[146, -92, 21], [214, -86, 17]]) { if (nham) curve(g, ex - r, ey, ex, ey + r * .8, ex + r, ey, 7, '#241c10'); else { E(g, ex, ey, r, r * 1.12, '#241c10'); E(g, ex + r * .3, ey - r * .38, r * .38, r * .38, '#ffffff'); E(g, ex - r * .3, ey + r * .42, r * .18, r * .18, '#ffffff'); } if (o.mat === 'ngac') curve(g, ex - r, ey - r * 1.7, ex, ey - r * 2.4, ex + r, ey - r * 1.7, 6, '#4d5424'); }
  E(g, 122, -50, 22, 12, rgba('#ff8a78', .5)); E(g, 236, -50, 14, 10, rgba('#ff8a78', .5));
  if (o.mat === 'an') { const m = 10 + 9 * Math.abs(Math.sin(t * 9)); E(g, 184, -36, 14, m, '#4a2618'); }
  else if (o.mat === 'ngac') E(g, 176, -38, 11, 15, '#4a2618'); else if (o.mat === 'buon') curve(g, 160, -30, 178, -48, 196, -30, 7, '#4a2618'); else curve(g, 158, -46, 178, -24, 198, -46, 7, '#4a2618');
  if (o.cutCo) { g.beginPath(); g.moveTo(-8, -122); g.bezierCurveTo(-44, -96, -12, -74, -36, -52); g.bezierCurveTo(-10, -34, -40, -10, -8, 12); St(g, 6, '#59622c'); }
  g.restore();
}
function sen(g, x, y, s, t, o = {}) { g.save(); g.translate(x, y); g.scale((o.flip ? -1 : 1) * s, s); const tach = o.tach || 0, moc = o.moc ?? 1;
  E(g, -240 * moc, 40, 340 * moc + 60, 30, 'rgba(20,40,50,.28)');
  if (!o.khongThan) { g.save(); g.translate(-tach / 2, 0); than(g, t, { moc, xam: o.xam }); if (o.tim !== false && moc > .6) tim(g, -210, -84, .9, t, o.timA ?? .95); if (tach > 6) { g.beginPath(); g.moveTo(10, -124); g.bezierCurveTo(46, -98, 12, -76, 38, -54); g.bezierCurveTo(14, -34, 44, -12, 10, 12); g.lineTo(4, -50); g.closePath(); g.fillStyle = '#dfe59e'; g.fill(); St(g, 6, '#59622c'); } g.restore(); }
  if (!o.khongDau) { g.save(); g.translate(tach / 2 + (o.dauX || 0), o.dauY || 0); if (tach > 0 && tach < 90) for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(4, -86 + i * 27); g.quadraticCurveTo(-tach / 2, -80 + i * 27 + 14 * Math.sin(i), -tach - 4, -86 + i * 27); St(g, 16 * (1 - tach / 90) + 2, '#d5dc90'); } dau(g, t, { mat: o.mat, cutCo: tach >= 90 || o.cutCo }); g.restore(); }
  if (o.that > 0 && tach === 0) { const k = o.that; for (const [y0, d] of [[-128, 1], [16, -1]]) { g.beginPath(); g.moveTo(-40, y0 - 3 * d); g.quadraticCurveTo(0, y0 + d * 120 * k, 40, y0 - 3 * d); g.quadraticCurveTo(0, y0 - d * 16, -40, y0 - 3 * d); g.fillStyle = o.nen || '#2f86a8'; g.fill(); curve(g, -40, y0 - 3 * d, 0, y0 + d * 120 * k, 40, y0 - 3 * d, 7, '#59622c'); } for (let i = 0; i < 3; i++) curve(g, -18 + i * 18, -128 + 66 * k, -10 + i * 14, -55, -18 + i * 18, 16 - 66 * k, 4, rgba('#59622c', .7 * k)); }
  g.restore(); }
function lucLap(g, x, y, r, rot, sang_ = 0) { g.save(); g.translate(x, y); g.rotate(rot); if (sang_) glow(g, 0, 0, r * 2.4, '#c8ff70', .6 * sang_); E(g, 0, 0, r * 1.5, r, rg(g, -r * .4, -r * .4, 2, r * 1.8, ['#c4f56a', '#5bb83a', '#27702c'])); g.beginPath(); g.ellipse(0, 0, r * 1.5, r, 0, 0, 6.29); St(g, 5, '#14461f'); for (let i = -2; i <= 2; i++) for (let j = 0; j < 3; j++) E(g, i * r * .48, -r * .28 + j * r * .28, r * .19, r * .09, '#1f6b2a'); g.restore(); }
Object.assign(M, { senXanh: sen, taoChum: tao, lucLap });
})();

// ---------- caLoc, banhMiNuaO  (nguon: lo 6 video 2027-01-01, ca loc mien que) ----------
(() => {
function banhMi(g, x, y, s, rot = 0, o = {}) { // nua o banh mi: vo vang, ruot trang o mat cat
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath(); g.moveTo(-60, -34); g.bezierCurveTo(-140, -38, -150, 34, -66, 36); g.lineTo(56, 34); g.lineTo(56, -32); g.closePath(); g.fillStyle = lg(g, 0, -36, 0, 36, ['#f2b85a', '#d98c2e', '#a86218']); g.fill(); St(g, 6, '#7a4210');
  E(g, 56, 1, 18, 33, '#fdeec4'); g.beginPath(); g.ellipse(56, 1, 18, 33, 0, 0, 6.29); St(g, 5, '#b9741f'); for (const [a, b, r] of [[52, -14, 3.5], [60, 4, 4.5], [53, 18, 3], [58, -2, 2]]) E(g, a, b, r, r * .8, '#e2c27c');
  for (let i = 0; i < 3; i++) curve(g, -82 + i * 40, -22, -66 + i * 40, -34, -52 + i * 40, -28, 6, '#ffe0a0');
  if (o.giay) { g.beginPath(); g.moveTo(-118, -14); g.lineTo(-6, -44); g.lineTo(2, 44); g.lineTo(-108, 30); g.closePath(); g.fillStyle = '#f4f1e8'; g.fill(); St(g, 5, '#8a857a'); line(g, [[-84, -14], [-30, -26]], 3, '#b9b4a8'); line(g, [[-86, 6], [-26, -2]], 3, '#b9b4a8'); }
  g.restore();
}
function caLoc(g, x, y, s, goc, t, o = {}) { // nhin tu tren hoi nghieng; dai ~ 300*s
  g.save(); g.translate(x, y); g.rotate(goc); g.scale(s, s * (o.lat ? -1 : 1));
  const N = 26, P_ = i => { const k = i / N, x = 150 - 300 * k; return [x, Math.sin(k * 4.2 - t * (o.nhanh || 6)) * 22 * k * k]; };
  const R_ = k => k < .12 ? 26 + k * 100 : k < .42 ? 38 : 38 * Math.max(.2, 1 - (k - .42) * 1.45);
  const tren = [], duoi = []; for (let i = 0; i <= N; i++) { const p = P_(i), r = R_(i / N); tren.push([p[0], p[1] - r]); duoi.push([p[0], p[1] + r]); }
  // vay lung, vay hau dai; duoi tron
  const vay = (ds, sd, a, b, h) => { g.beginPath(); g.moveTo(...ds[a]); for (let i = a; i <= b; i++) g.lineTo(ds[i][0] - 10, ds[i][1] + sd * h * Math.sin(Math.PI * (i - a + 1) / (b - a + 2))); for (let i = b; i >= a; i--) g.lineTo(...ds[i]); g.closePath(); g.fillStyle = rgba('#5f6b34', .92); g.fill(); St(g, 2.5, '#2c3214'); for (let i = a + 1; i < b; i += 2) line(g, [ds[i], [ds[i][0] - 10, ds[i][1] + sd * h * .8 * Math.sin(Math.PI * (i - a + 1) / (b - a + 2))]], 2, rgba('#22270e', .7)); };
  vay(tren, -1, 8, 24, 26); vay(duoi, 1, 13, 24, 22);
  const e = P_(N); g.save(); g.translate(e[0], e[1]); g.rotate(Math.sin(-t * (o.nhanh || 6) + 4) * .3); g.beginPath(); g.moveTo(8, -8); g.bezierCurveTo(-30, -36, -66, -22, -68, 0); g.bezierCurveTo(-66, 22, -30, 36, 8, 8); g.closePath(); g.fillStyle = '#55602e'; g.fill(); St(g, 2.5, '#22270e'); for (let i = -2; i <= 2; i++) line(g, [[0, i * 4], [-60, i * 11]], 2, rgba('#22270e', .65)); g.restore();
  const than = () => { g.beginPath(); g.moveTo(182, 2); g.bezierCurveTo(176, -20, 160, -28, ...tren[0]); for (const p of tren) g.lineTo(...p); for (let i = N; i >= 0; i--) g.lineTo(...duoi[i]); g.bezierCurveTo(162, 30, 178, 20, 182, 2); g.closePath(); };
  than(); g.fillStyle = lg(g, 0, -40, 0, 42, ['#2f3a18', '#56652a', '#9a9450', '#efe4b0']); g.fill();
  g.save(); than(); g.clip(); for (let i = 3; i < N - 1; i += 3) { const p = P_(i); line(g, [[p[0] + 14, p[1] - 30], [p[0] - 6, p[1] + 2], [p[0] + 12, p[1] + 34]], 10, rgba('#1c220b', .72)); } for (let i = 0; i < 30; i++) E(g, 130 - (i * 47) % 250, ((i * 31) % 50) - 14, 2.5, 2, rgba('#141806', .6)); g.restore();
  than(); St(g, 3.5, '#1c220b');
  curve(g, 112, -30, 92, 2, 110, 32, 4, rgba('#1c220b', .8)); curve(g, 182, 2, 160, 12, 138, 8, 4, '#1c220b');
  if (o.ha) { g.beginPath(); g.moveTo(186, -2); g.lineTo(140, 8); g.lineTo(182, 24); g.closePath(); g.fillStyle = '#a84a3c'; g.fill(); St(g, 3, '#1c220b'); } g.save(); g.translate(98, 20); g.rotate(.5 + .25 * Math.sin(t * 9)); E(g, -20, 0, 28, 12, rgba('#8a8a44', .9)); g.restore();
  E(g, 146, -12, 13, 13, '#f2d36a'); E(g, 148, -12, 7, 7, '#14140c'); E(g, 151, -15, 2.6, 2.6, '#fff');
  g.restore();
}
Object.assign(M, { caLoc, banhMiNuaO: banhMi });
})();

// ---------- khoaDienBao, pinUot, tiaDien, cucQuang, matTroiVet, cotDien  (nguon: lo 6 video 2027-01-01, dien bao 1859) ----------
(() => {
function go(g, x, y, w, h) { R(g, x, y, w, h, 10, lg(g, 0, y, 0, y + h, ['#9a6434', '#6a3e1c'])); St(g, 5, '#3a2008'); for (let i = 1; i < 6; i++) curve(g, x + 12, y + i * h / 6, x + w / 2, y + i * h / 6 - 8, x + w - 12, y + i * h / 6 + 3, 2.5, rgba('#2a1404', .4)); }
function khaMa(g, x, y, s, t, o = {}) { // khoa go dien bao (key) tren de go; (x,y) day de
  g.save(); g.translate(x, y); g.scale(s, s); const an = o.go ? (Math.sin(t * 19) + Math.sin(t * 31) > .3 ? 1 : 0) : 0;
  R(g, -120, -30, 240, 32, 8, '#6a3e1c'); St(g, 4, '#2a1404');
  for (const dx of [-92, 92]) { R(g, dx - 14, -52, 28, 24, 5, '#d9a52c'); St(g, 3, '#7a5008'); }
  g.save(); g.translate(-10, -62); g.rotate(an ? .075 : -.02); R(g, -96, -10, 200, 18, 9, lg(g, 0, -10, 0, 8, ['#ffe07a', '#c08a18'])); St(g, 3.5, '#7a5008'); R(g, 80, -36, 16, 26, 4, '#c08a18'); E(g, 88, -42, 27, 14, '#241c20'); g.restore();
  R(g, -28, -62, 36, 34, 5, '#c89420'); St(g, 3, '#7a5008'); if (an) VAT.lapLanh(g, 74, -40, 18, '#bfe8ff'); g.restore();
}
function pin(g, x, y, s, o = {}) { // binh pin uot: lo thuy tinh, hai tam kim loai, dung dich
  g.save(); g.translate(x, y); g.scale(s, s);
  R(g, -46, -130, 92, 130, 14, rgba('#cfe8f4', .55)); R(g, -42, -92, 84, 88, 10, rgba('#3f7fd0', .75)); R(g, -28, -148, 16, 122, 3, '#c0762c'); R(g, 12, -148, 16, 122, 3, '#8a929c'); g.beginPath(); g.roundRect(-46, -130, 92, 130, 14); St(g, 5, '#3a5060'); line(g, [[-34, -118], [-34, -18]], 7, rgba('#fff', .55));
  E(g, -20, -150, 10, 10, '#d9a52c'); E(g, 20, -150, 10, 10, '#d9a52c'); g.restore();
}
function tiaDien(g, x0, y0, x1, y1, t, seed = 1, w = 9) { const r = rng(seed + Math.floor(t * 14)); const p = [[x0, y0]]; for (let i = 1; i < 7; i++) p.push([lerp(x0, x1, i / 7) + (r() - .5) * 70, lerp(y0, y1, i / 7) + (r() - .5) * 70]); p.push([x1, y1]); line(g, p, w * 2.4, rgba('#6fc8ff', .45)); line(g, p, w, '#dff6ff'); line(g, p, w * .4, '#fff'); }
function matTroi(g, x, y, r, t, o = {}) { glow(g, x, y, r * 1.55, '#ff9a20', .55); g.save(); g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fillStyle = rg(g, x - r * .3, y - r * .3, r * .1, r * 1.25, ['#fff6b0', '#ffd23a', '#ff8a18']); g.fill(); g.clip();
  const rr = rng(4); for (let i = 0; i < 260; i++) { const a = rr() * 6.283, d = Math.sqrt(rr()) * r; E(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * .018, r * .016, rgba(i % 2 ? '#fff4a0' : '#e8741a', .45)); }
  for (const [dx, dy, s] of [[-.22, -.12, .15], [-.04, -.04, .09], [.34, .2, .11], [.22, .3, .06], [-.4, .3, .05]]) { E(g, x + dx * r, y + dy * r, s * r, s * r * .8, rgba('#b8500c', .9)); E(g, x + dx * r, y + dy * r, s * r * .55, s * r * .45, '#4a1c06'); }
  g.restore(); g.beginPath(); g.arc(x, y, r, 0, 6.29); St(g, 5, '#c8620c');
  if (o.loa) { const k = o.loa; for (const [dx, dy] of [[-.3, -.17], [.02, -.02]]) { glow(g, x + dx * r, y + dy * r, r * .5 * k, '#ffffff', .95 * k); E(g, x + dx * r, y + dy * r, r * .09 * k, r * .045 * k, '#fff'); } } }
function cucQuang(g, t, a = 1, y0 = 200) { g.save(); g.globalAlpha *= a; const cols = [['#ff3050', 0], ['#ff6070', 1], ['#d02878', 2], ['#40e8a0', 3]]; for (const [c, k] of cols) for (let i = 0; i < 26; i++) { const x = i * 46 - 40 + 30 * Math.sin(t * .8 + i * .5 + k), h = 320 + 190 * Math.sin(i * .7 + k * 2 + t * .9), top = y0 + k * 90 + 90 * Math.sin(i * .33 + t * .6 + k); const gr = g.createLinearGradient(0, top, 0, top + h); gr.addColorStop(0, rgba(c, 0)); gr.addColorStop(.6, rgba(c, k === 3 ? .16 : .25)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - 30, top, 60, h); } g.restore(); }
function cotDien(g, x, y, h) { R(g, x - 10, y - h, 20, h, 5, '#4a2c18'); R(g, x - 62, y - h + 20, 124, 16, 5, '#4a2c18'); for (const dx of [-52, -22, 22, 52]) E(g, x + dx, y - h + 16, 9, 12, '#8ad0c0'); }
Object.assign(M, { khoaDienBao: khaMa, pinUot: pin, tiaDien, cucQuang, matTroiVet: matTroi, cotDien });
})();

// ---------- tauGemini, banhKep, phiCong  (nguon: lo 6 video 2027-01-01, Gemini 3 nam 1965) ----------
(() => {
function tauGemini(g, x, y, s, rot, t, o = {}) { // tau Gemini: non cut den, mui tru, than trang phia sau
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (o.lua) for (let i = 0; i < 3; i++) lua2(g, -250, (i - 1) * 60, t + i);
  g.beginPath(); g.moveTo(-240, -150); g.lineTo(-110, -125); g.lineTo(-110, 125); g.lineTo(-240, 150); g.closePath(); g.fillStyle = lg(g, 0, -150, 0, 150, ['#ffffff', '#cfd4de', '#8a92a4']); g.fill(); St(g, 6, '#3a4054'); for (let i = 1; i < 6; i++) line(g, [[-232, -150 + i * 50], [-112, -126 + i * 42]], 3, '#9aa2b4');
  g.beginPath(); g.moveTo(-110, -125); g.lineTo(120, -62); g.lineTo(120, 62); g.lineTo(-110, 125); g.closePath(); g.fillStyle = lg(g, 0, -125, 0, 125, ['#6a6c7a', '#2c2e3a', '#14141c']); g.fill(); St(g, 6, '#0a0a10'); for (let i = -2; i <= 2; i++) line(g, [[-108, i * 46], [118, i * 23]], 2.5, rgba('#b8bccc', .35));
  R(g, 120, -46, 66, 92, 8, lg(g, 0, -46, 0, 46, ['#5a5c6a', '#22242e'])); St(g, 5, '#0a0a10'); R(g, 186, -34, 40, 68, 14, '#3a3c48'); St(g, 4, '#0a0a10');
  g.beginPath(); g.moveTo(-30, -86); g.lineTo(52, -68); g.lineTo(38, -38); g.lineTo(-32, -48); g.closePath(); g.fillStyle = rg(g, 0, -70, 4, 60, ['#ffe9a0', '#d8943c']); g.fill(); St(g, 7, '#c8ccd8');
  R(g, -72, 30, 110, 40, 8, '#e8eaf0'); chu(g, 'UNITED STATES', -17, 50, 14, { fill: '#c0202c', lw: 0 }); g.restore(); }
function lua2(g, x, y, t) { const l = 90 + 30 * Math.sin(t * 30); g.beginPath(); g.moveTo(x, y - 18); g.quadraticCurveTo(x - l, y, x, y + 18); g.closePath(); g.fillStyle = lg(g, x - l, 0, x, 0, [rgba('#ff7a20', 0), '#ffb040', '#fff2b0']); g.fill(); }
function banhKep(g, x, y, s, rot = 0, o = {}) { // banh mi lua mach den kep thit bo muoi
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (o.can) for (const [a, b, r] of [[120, -48, 40], [130, -2, 54], [112, 50, 42]]) { const p = new Path2D(); p.rect(-400, -300, 800, 600); p.moveTo(a + r, b); p.arc(a, b, r, 0, TAU); g.clip(p, 'evenodd'); } // cat tung vet: gop chung thi cho hai vet chong nhau lai hien ra
  const lat = (yy, cat) => { g.beginPath(); g.moveTo(-118, yy + 16); g.bezierCurveTo(-130, yy - 6, -112, yy - 30, -60, yy - 34); g.quadraticCurveTo(0, yy - 44, 60, yy - 34); g.bezierCurveTo(112, yy - 30, 130, yy - 6, 118, yy + 16); g.quadraticCurveTo(0, yy + 30, -118, yy + 16); g.closePath(); g.fillStyle = lg(g, 0, yy - 40, 0, yy + 26, ['#d89a54', '#b06a2c', '#7a4418']); g.fill(); St(g, 5, '#4a2608'); g.beginPath(); g.moveTo(-108, yy + 12); g.quadraticCurveTo(0, yy + 26, 108, yy + 12); g.quadraticCurveTo(0, yy + 2, -108, yy + 12); g.fillStyle = '#ecd2a0'; g.fill(); };
  lat(52, true);
  const rr = rng(5); for (let k = 0; k < 3; k++) { g.beginPath(); const yy = 30 - k * 15; g.moveTo(-126, yy); for (let i = 0; i <= 10; i++) g.lineTo(-126 + i * 25.2, yy - 8 + Math.sin(i * 1.9 + k * 2) * 8); for (let i = 10; i >= 0; i--) g.lineTo(-126 + i * 25.2, yy + 10 + Math.sin(i * 2.3 + k) * 7); g.closePath(); g.fillStyle = ['#a83c44', '#c85860', '#b84850'][k]; g.fill(); St(g, 3.5, '#5a1820'); for (let i = 0; i < 7; i++) curve(g, -100 + i * 32 + rr() * 10, yy, -92 + i * 32, yy - 5, -80 + i * 32, yy + 2, 2.5, rgba('#f4d0c8', .8)); }
  lat(-30); const r2 = rng(17); for (let i = 0; i < 34; i++) E(g, -92 + r2() * 184, -62 + r2() * 30, 3.5, 1.8, '#f4deb0', r2() * 3);
    g.restore(); }
function phiCong(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y + 5 * Math.sin(t * 1.7 + x * .01)); g.scale(s * (o.lat ? -1 : 1), s); g.rotate(.015 * Math.sin(t * 1.3 + x * .01));
  const bac = ['#f4f6fa', '#c4cad6', '#8a92a4'];
  g.beginPath(); g.moveTo(-160, 300); g.bezierCurveTo(-176, 90, -130, -6, -56, -14); g.lineTo(56, -14); g.bezierCurveTo(130, -6, 176, 90, 160, 300); g.closePath(); g.fillStyle = lg(g, -170, 0, 170, 0, [bac[2], bac[0], bac[1], bac[2]]); g.fill(); St(g, 6, '#3a4054');
  for (const sd of [-1, 1]) { curve(g, sd * 70, 0, sd * 58, 120, sd * 82, 290, 6, '#9aa2b4'); E(g, sd * 56, 96, 16, 16, sd < 0 ? '#3a7ad0' : '#d0442c'); g.beginPath(); g.arc(sd * 56, 96, 16, 0, 6.29); St(g, 4, '#2a3040'); curve(g, sd * 56, 112, sd * 110, 190, sd * 40, 290, 18, sd < 0 ? '#2a5aa8' : '#a83420'); }
  R(g, -72, 26, 144, 46, 8, '#fff'); St(g, 4, '#2a3040'); g.save(); g.scale(o.lat ? -1 : 1, 1); chu(g, o.toc === '#b8783c' ? 'YOUNG' : 'GRISSOM', 0, 50, o.toc === '#b8783c' ? 32 : 28, { fill: '#14182c', lw: 0 }); g.restore(); R(g, -68, -34, 136, 40, 18, '#7a8296'); St(g, 5, '#3a4054');
  g.save(); g.translate(0, -128); g.rotate((o.nghieng || 0) + .02 * Math.sin(t * 2));
  E(g, 0, 0, 132, 130, rg(g, -40, -50, 10, 170, ['#ffffff', '#e4e8f0', '#a8b0c0'])); g.beginPath(); g.ellipse(0, 0, 132, 130, 0, 0, 6.29); St(g, 6, '#3a4054');
  g.beginPath(); g.ellipse(0, 14, 94, 92, 0, 0, 6.29); St(g, 16, '#8a92a4'); g.beginPath(); g.ellipse(0, 14, 90, 88, 0, 0, 6.29); g.fillStyle = '#f7cfa8'; g.fill(); g.save(); g.clip();
  g.fillStyle = o.toc || '#6a4020'; g.beginPath(); g.moveTo(-100, -20); g.quadraticCurveTo(-60, -96, 10, -86); g.quadraticCurveTo(80, -84, 100, -20); g.lineTo(100, -90); g.lineTo(-100, -90); g.closePath(); g.fill();
  const chop = ((t + x * .01) % 3.3) < .12; const ex = (o.nhin || 0) * 12;
  for (const sd of [-1, 1]) { if (o.mat === 'cuoi') curve(g, sd * 36 - 14 + ex, 8, sd * 36 + ex, -8, sd * 36 + 14 + ex, 8, 7, '#241408'); else if (chop) line(g, [[sd * 36 - 12 + ex, 6], [sd * 36 + 12 + ex, 6]], 6, '#241408'); else { E(g, sd * 36 + ex, 6, 12, o.mat === 'ngac' ? 18 : 15, '#241408'); E(g, sd * 36 + ex - 4, 0, 4.5, 4.5, '#fff'); } const may_ = o.mat === 'ngac' ? -14 : 0; curve(g, sd * 56, -20 + may_ + (o.mat === 'lo' ? 8 : 0), sd * 36, -30 + may_, sd * 16, -20 + may_ - (o.mat === 'lo' ? 8 : 0), 6, '#4a2a10'); E(g, sd * 56, 36, 15, 9, rgba('#f08078', .55)); }
  if (o.talk) E(g, ex, 56, 17, 6 + 14 * Math.abs(Math.sin(t * 11)), '#7a2a20'); else if (o.mat === 'ngac' || o.mat === 'ha') E(g, ex, 58, 16, 20, '#7a2a20'); else if (o.mat === 'nham') E(g, ex, 54 + 3 * Math.sin(t * 9), 20, 9, '#7a2a20'); else if (o.mat === 'lo') curve(g, ex - 18, 62, ex, 48, ex + 18, 62, 6, '#9a3a30'); else curve(g, ex - 22, 48, ex, 70, ex + 22, 48, 6, '#9a3a30');
  g.restore(); curve(g, -78, -28, -50, -80, 6, -70, 12, rgba('#ffffff', .65));
  g.beginPath(); g.arc(0, 0, 132, -2.2, -.95); St(g, 14, '#c8ced8'); R(g, -14, -142, 28, 40, 8, '#d0442c');
  g.restore();
  // tay
  for (const sd of [-1, 1]) { const h = (sd < 0 ? o.tl : o.tr) || [sd * 120, 260]; const ex_ = sd * 188, ey = (h[1] + 60) / 2 + 40; curve(g, sd * 118, 48, ex_, ey, h[0], h[1], 82, '#3a4054'); curve(g, sd * 118, 48, ex_, ey, h[0], h[1], 71, '#cfd4de'); curve(g, sd * 112, 44, ex_ - sd * 14, ey - 8, h[0] - sd * 4, h[1] - 8, 20, '#eef0f6'); E(g, h[0], h[1], 40, 37, '#e4e8f0'); g.beginPath(); g.arc(h[0], h[1], 38, 0, 6.29); St(g, 6, '#3a4054'); curve(g, h[0] - sd * 26, h[1] - 24, h[0] - sd * 48, h[1] - 4, h[0] - sd * 28, h[1] + 8, 18, '#c4cad6'); }
  g.restore(); }
Object.assign(M, { tauGemini, banhKep, phiCong });
})();

// ---------- hatChaLa, cayChaLa, buongChaLa, tauLa, masada  (nguon: lo 6 video 2027-01-01, hat cha la Masada) ----------
(() => {
function hatCha(g, x, y, s, rot = 0, o = {}) { // hat cha la: thuon dai, nau, ranh doc sau
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * 1.04, s * .82);
  const hinh = () => { g.beginPath(); g.moveTo(-110, 0); g.bezierCurveTo(-106, -36, -60, -50, 0, -50); g.bezierCurveTo(66, -50, 108, -32, 112, 0); g.bezierCurveTo(108, 34, 62, 50, 0, 50); g.bezierCurveTo(-62, 50, -106, 34, -110, 0); g.closePath(); };
  hinh(); g.fillStyle = rg(g, -30, -24, 8, 140, ['#d8a468', '#a86c34', '#6a3c18']); g.fill(); St(g, 5, '#3a1c06');
  g.save(); hinh(); g.clip(); const r = rng(8); for (let i = 0; i < 26; i++) { const x0 = -100 + r() * 170, y0 = -38 + r() * 76; curve(g, x0, y0, x0 + 18, y0 - 3 + y0 * .03, x0 + 36 + r() * 14, y0 + y0 * .02, 1.4, rgba(i % 3 ? '#3a1c06' : '#f4cc94', .28)); } g.restore();
  curve(g, -92, 2, 0, 16, 96, -2, 11, '#3a1c06'); curve(g, -84, -5, 0, 7, 88, -9, 4, '#e8bc80'); curve(g, -66, -30, 0, -44, 60, -30, 6, rgba('#fff2d0', .45));
  if (o.ngu) { for (const sd of [-1, 1]) curve(g, sd * 34 - 14, -22, sd * 34, -12, sd * 34 + 14, -22, 5, '#2a1404'); curve(g, -9, 30, 0, 36, 9, 30, 4, '#2a1404'); E(g, -58, 20, 12, 7, rgba('#f07850', .5)); E(g, 58, 20, 12, 7, rgba('#f07850', .5)); }
  if (o.nut) { line(g, [[92, -10], [70, 2], [84, 14], [62, 24]], 6 * o.nut, '#2a1404'); }
  g.restore(); }
function la(g, x, y, a, len, rong, col, t = 0, ru = .5) { // mot tau la cha la: song la cong, la chet hai ben
  const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push([x + Math.cos(a) * len * k, y + Math.sin(a) * len * k + ru * len * k * k + 6 * Math.sin(t * 1.6 + a * 3) * k]); }
  for (let i = 1; i < 14; i++) { const [px, py] = pts[i], [qx, qy] = pts[i + 1]; const d = Math.atan2(qy - py, qx - px), l = rong * (1 - Math.abs(i / 14 - .45) * 1.1); for (const sd of [-1, 1]) { const b = d + sd * .62; const ex = px + Math.cos(b) * l, ey = py + Math.sin(b) * l + l * .16; g.beginPath(); g.moveTo(px - 4, py); g.quadraticCurveTo((px + ex) / 2 + 6, (py + ey) / 2 - 7, ex, ey); g.quadraticCurveTo((px + ex) / 2, (py + ey) / 2 + 5, px + 6, py + 2); g.fillStyle = sd < 0 ? col : toi(col, .16); g.fill(); } }
  line(g, pts, Math.max(3, len * .018), '#8a8a3a'); }
function buong(g, x, y, s, t, k = 1, seed = 7) { // buong cha la: cuong cam, qua thuon; seed co dinh, khong lay theo x (x dung dua thi qua nhay cho)
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(.03 * Math.sin(t * 1.5 + seed)); const r = rng(seed);
  curve(g, 0, -20, 10, 40, 0, 90, 14, '#d89a2a');
  for (let i = 0; i < 11; i++) curve(g, 0, 40 + i * 5, (i - 5) * 18, 70 + i * 4, (i - 5) * 17, 130 + (i % 3) * 30, 5, '#e0a832');
  const n = Math.floor(80 * k); for (let i = 0; i < n; i++) { const hang = r(), x0 = (r() - .5) * (60 + 130 * Math.sin(Math.PI * hang * .85 + .2)), y0 = 75 + hang * 190; const c = ['#c8742a', '#a85418', '#d89434', '#8a3c10'][i % 4]; E(g, x0, y0, 12, 18, c, (r() - .5) * .5); E(g, x0 - 4, y0 - 6, 3.5, 6, rgba('#fff0c0', .55)); }
  g.restore(); }
function cay(g, x, y, s, t, o = {}) { // cay cha la; (x,y) goc; o.lon 0..1, o.qua 0..1
  const k = o.lon ?? 1, cao = 620 * s * lerp(.18, 1, k), r = s * lerp(.4, 1, k);
  const tx = x + 8 * Math.sin(t * .8), ty = y - cao;
  { g.beginPath(); g.moveTo(x - 46 * r, y); g.quadraticCurveTo(x - 30 * r, y - cao * .5, tx - 30 * r, ty); g.lineTo(tx + 30 * r, ty); g.quadraticCurveTo(x + 30 * r, y - cao * .5, x + 46 * r, y); g.closePath(); g.fillStyle = lg(g, x - 40 * r, 0, x + 40 * r, 0, ['#a8825a', '#8a6440', '#5a3c24']); g.fill(); St(g, 4, '#3a2410');
    const hang = Math.floor(cao / (26 * r)); for (let i = 0; i < hang; i++) { const yy = y - i * 26 * r - 14 * r, w = lerp(44, 30, i / hang) * r; for (const d of [-.62, 0, .62]) { const xx = lerp(x, tx, (i / hang) ** 2) + (d + (i % 2 ? .3 : -.3)) * w; g.beginPath(); g.moveTo(xx - 13 * r, yy); g.lineTo(xx, yy - 12 * r); g.lineTo(xx + 13 * r, yy); g.lineTo(xx, yy + 8 * r); g.closePath(); g.fillStyle = '#b8926a'; g.fill(); St(g, 2, '#4a301a'); } } }
  const cols = ['#5a8a54', '#6c9c60', '#82ae70']; const n = 13; for (let i = 0; i < n; i++) { const a = -Math.PI * 1.08 + i / (n - 1) * Math.PI * 1.16 + (i % 2) * .08; la(g, tx, ty, a, (290 + (i % 3) * 45) * r, 110 * r, cols[i % 3], t, .42 + .1 * (i % 2)); }
  if (o.qua > 0) for (const [dx, dy, q] of [[-120, 20, 1], [110, 40, .95], [-30, 60, 1.05]]) curve(g, tx, ty, tx + dx * r * .9, ty - 40 * r, tx + dx * r, ty + dy * r - 14 * r * q, 13 * r, '#c88a1e');
  if (o.qua > 0) for (const [dx, dy, q] of [[-120, 20, 1], [110, 40, .95], [-30, 60, 1.05]]) buong(g, tx + dx * r, ty + dy * r, r * q * eout(o.qua), t, o.qua, 7 + dx + 200);
  for (let i = 0; i < 5; i++) la(g, tx, ty, -2.5 + i * .46, 220 * r, 80 * r, '#74a666', t, .1);
  E(g, tx, ty, 34 * r, 30 * r, '#8a7a40'); }
function troiSa(g, t, chieu) { g.fillStyle = lg(g, 0, 0, 0, 1300, chieu ? ['#5a4a8a', '#d87a6a', '#ffd098'] : ['#4a94d0', '#a8d4ec', '#f4e4c0']); g.fillRect(0, 0, W, H); glow(g, 860, 420, 320, chieu ? '#ffb060' : '#fff4c0', .7); E(g, 860, 420, 80, 80, '#fff2b8'); for (let i = 0; i < 4; i++) may(g, (i * 330 + t * 10) % 1450 - 180, 260 + (i * 143) % 400, .55, i + 2); }
function datCat(g, y, o = {}) { g.fillStyle = lg(g, 0, y, 0, H, ['#e8c488', '#b08048']); g.fillRect(0, y, W, H - y); const r = rng(27); for (let i = 0; i < 300; i++) { const k = r(), py = y + 8 + k * k * (H - y); E(g, r() * W, py, 2 + k * 9, 1.5 + k * 5, r() < .5 ? rgba('#7a5428', .4) : rgba('#fff0cc', .5)); } }
function masada(g, t, dx = 0) { // cao nguyen dinh bang, vach dung; Bien Chet phia sau
  troiSa(g, t);
  g.beginPath(); g.moveTo(-20, 960); for (let i = 0; i <= 12; i++) g.lineTo(i * 100 - 20, 900 + Math.sin(i * 1.3) * 34 + (i % 2) * 16); g.lineTo(1100, 1100); g.lineTo(-20, 1100); g.fillStyle = '#c89c94'; g.fill();
  g.fillStyle = lg(g, 0, 1000, 0, 1190, ['#5ab0c8', '#2a7894']); g.fillRect(0, 1000, W, 200); for (let i = 0; i < 40; i++) { const x = (i * 173 + t * 14) % W, y = 1015 + (i * 47) % 150; line(g, [[x, y], [x + 40 + (i % 3) * 20, y]], 4, rgba('#eaffff', .55)); }
  g.save(); g.translate(540 + dx, 0); g.scale(1.2, 1); g.translate(-540, 0); g.beginPath(); g.moveTo(90, 1500); g.lineTo(200, 1100); g.lineTo(235, 800); g.lineTo(300, 705); g.lineTo(470, 682); g.lineTo(700, 690); g.lineTo(850, 718); g.lineTo(900, 830); g.lineTo(950, 1110); g.lineTo(1090, 1500); g.closePath(); g.fillStyle = lg(g, 200, 0, 950, 0, ['#e8b878', '#c8905c', '#8a5a3c']); g.fill(); St(g, 5, '#5a3420');
  const r = rng(3); for (let i = 0; i < 40; i++) { const x = 250 + r() * 650, y = 730 + r() * 560; line(g, [[x, y], [x + (r() - .5) * 30, y + 60 + r() * 150]], 3 + r() * 7, rgba('#6a3c20', .3)); } for (const y of [800, 910, 1050]) curve(g, 215, y + 30, 560, y - 16, 930, y + 40, 6, rgba('#7a4628', .35));
  for (const [x, w, h] of [[300, 90, 40], [430, 130, 52], [600, 80, 34], [720, 100, 46]]) { R(g, x, 690 - h, w, h + 6, 2, '#e8cc9c'); St(g, 3, '#8a6840'); for (let i = 0; i < w / 26; i++) { R(g, x + 8 + i * 26, 690 - h - 8, 14, 10, 1, '#e8cc9c'); R(g, x + 10 + i * 26, 690 - h + 14, 9, 16, 3, '#6a4a30'); } }
  curve(g, 910, 1400, 700, 1180, 860, 1000, 9, '#f0d8a8'); curve(g, 860, 1000, 930, 880, 800, 730, 8, '#f0d8a8'); g.restore();
  datCat(g, 1400); }
Object.assign(M, { hatChaLa: hatCha, cayChaLa: cay, buongChaLa: buong, tauLa: la, masada });
})();

// ---------- sa mac: troiSaMac, cayKeo, lacDa, tuareg, xeTaiCu, cotSatTuong, longDatRe  (nguon: _nguon-chibi25d-2027-01-01/v1.js, ban sua-1) ----------
(() => {
const K = { nau: '#6b4a34', toi_: '#3d2a20', cat1: '#e9b878', cat2: '#b9743f' };
const cam2 = (g, c, fn) => { g.save(); g.translate(540, 900); g.scale(c.z, c.z); g.translate(-c.x, -c.y); fn(g); g.restore(); };
const pr = (c, X, Y) => [540 + (X - c.x) * c.z, 900 + (Y - c.y) * c.z];
const CC = c => makeCam({ x: c.x, y: c.y, z: c.z });
const HZ = -190; // duong chan troi

// ---------- troi, cat ----------
const TROI = {
  ngay: ['#b9a7c4', '#e7c3c2', '#f6dcc0'], nang: ['#6fa7d6', '#bfd4da', '#f8e2bd'], chieu: ['#4a3a72', '#d9727a', '#ffc27a'],
  dem: ['#070b26', '#18214a', '#3b3a66'], sang: ['#f08a6a', '#ffc08a', '#ffe7b8'],
};
const CAT = { ngay: ['#dfae79', '#c98a4f', '#a8663a'], nang: ['#eec283', '#d5944f', '#b06c36'], chieu: ['#c77a63', '#a15448', '#6d3538'], dem: ['#3f3b62', '#2b2748', '#171530'], sang: ['#e9ac74', '#c98252', '#96573c'] };
function troiCat(g, c, m, t, o = {}) {
  const hy = 900 + (HZ - c.y) * c.z;
  g.fillStyle = lg(g, 0, hy - 1300, 0, hy, TROI[m]); g.fillRect(0, 0, W, Math.max(0, hy + 4));
  if (m === 'dem') saoTroi(g, t, 150, 0, Math.max(100, hy - 60), 7);
  const [sx, sy] = o.sun || [800, hy - 520];
  if (m === 'dem') trang(g, sx, sy, 46, .5);
  else { glow(g, sx, sy, 330, '#fff0c8', .55); E(g, sx, sy, 58, 58, m === 'chieu' ? '#ffe0a0' : '#fffaf0'); }
  // bui mo o chan troi
  g.fillStyle = lg(g, 0, hy - 200, 0, hy, [rgba(TROI[m][2], 0), rgba(TROI[m][2], .95)]); g.fillRect(0, hy - 200, W, 202);
  // dai doi cat xa (hai lop, di cham hon)
  for (const [p, h, a, sd] of [[.12, 46, .35, 3], [.25, 30, .6, 11]]) {
    g.beginPath(); g.moveTo(-10, hy + 2);
    for (let x = -10; x <= 1100; x += 18) g.lineTo(x, hy - h * Math.pow(noise((x + c.x * p * c.z) * .004, sd), 2) - 2);
    g.lineTo(1100, hy + 2); g.closePath(); g.fillStyle = rgba(mix(CAT[m][0], TROI[m][2], .45), a + .3); g.fill();
  }
  const C_ = CAT[m];
  g.fillStyle = lg(g, 0, hy, 0, H, [[0, mix(C_[0], TROI[m][2], .35)], [.12, C_[0]], [.55, C_[1]], [1, C_[2]]]); g.fillRect(0, hy, W, H - hy + 2);
  for (const [dy, amp, sd, a] of [[70, 34, 21, .22], [330, 60, 31, .2]]) { // dai cat thap o giua
    const y0 = 900 + (HZ + dy - c.y) * c.z; g.beginPath(); g.moveTo(-10, H);
    for (let x = -10; x <= 1100; x += 24) g.lineTo(x, y0 - amp * c.z * noise((x - 540 + c.x * c.z * (dy > 200 ? .8 : .5)) * .003 / c.z, sd));
    g.lineTo(1100, H); g.closePath(); g.fillStyle = lg(g, 0, y0 - amp * c.z, 0, y0 + 260 * c.z, [[0, rgba(C_[2], a)], [1, rgba(C_[2], 0)]]); g.fill();
    g.beginPath(); for (let x = -10; x <= 1100; x += 24) { const y = y0 - amp * c.z * noise((x - 540 + c.x * c.z * (dy > 200 ? .8 : .5)) * .003 / c.z, sd) - 2; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } St(g, 2, rgba('#ffe6bd', m === 'dem' ? .05 : .16));
  }
  // gon cat theo phoi canh: manh, thua dan ve xa
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const k = (i + 1) / 26, wy = HZ + 8 + 900 * k * k, sy2 = 900 + (wy - c.y) * c.z; if (sy2 > H + 40) break;
    const r = rng(i * 13 + 5), len = (30 + 190 * k) * c.z;
    for (let j = 0; j < 8; j++) {
      const span = 2600, wx = ((r() * span - c.x * (.25 + .75 * k)) % span + span) % span - span / 2, sx2 = 540 + wx * c.z * (.4 + .6 * k);
      if (sx2 < -250 || sx2 > 1330) { r(); continue; }
      const yy = sy2 + (r() - .5) * 20 * k;
      curve(g, sx2 - len / 2, yy, sx2, yy - len * .07, sx2 + len / 2, yy + 2, (1 + 4 * k) * c.z * .8, rgba(C_[2], .24 + .2 * k));
      curve(g, sx2 - len / 2, yy + 5 * k * c.z, sx2, yy - len * .07 + 5 * k * c.z, sx2 + len / 2, yy + 2 + 5 * k * c.z, (1 + 3 * k) * c.z * .7, rgba('#ffe6bd', m === 'dem' ? .04 : m === 'chieu' ? .07 : .22));
    }
  }
  // soi nho
  const r = rng(77);
  for (let i = 0; i < 150; i++) { const k = r(), wx = r() * 2600 - 1300, wy = HZ + 20 + 1000 * k * k, sx2 = 540 + (wx - c.x) * c.z, sy2 = 900 + (wy - c.y) * c.z, s = (1.5 + 6 * k * r()) * c.z; if (sy2 > H || sx2 < 0 || sx2 > W) continue; E(g, sx2, sy2, s, s * .55, rgba(C_[2], .55)); E(g, sx2 - s * .2, sy2 - s * .2, s * .6, s * .3, rgba('#ffe6bd', m === 'dem' ? .08 : .4)); }
  g.restore();
}

// ---------- cay keo tan du (ve truoc mot lan) ----------
const _tree = new Map();
function thanCay(x, pts, w0, w1, col) { // than thon dan, day vien toi
  const n = pts.length - 1, ds = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < 10; j++) { const a = pts[Math.max(0, i - 1)], b = pts[i], cc = pts[i + 1], d = pts[Math.min(n, i + 2)], u = j / 10, u2 = u * u, u3 = u2 * u;
    const f = k => .5 * (2 * b[k] + (cc[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * cc[k] - d[k]) * u2 + (3 * b[k] - a[k] - 3 * cc[k] + d[k]) * u3); ds.push([f(0), f(1)]); }
  ds.push(pts[n]);
  for (const [dx, ex, c_] of [[0, 5, '#2e1f17'], [0, 0, col], [-.22, -.52, sang(col, .16)]]) for (let i = 0; i < ds.length - 1; i++) { const w = lerp(w0, w1, i / (ds.length - 1)); line(x, [[ds[i][0] + dx * w, ds[i][1]], [ds[i + 1][0] + dx * w, ds[i + 1][1]]], Math.max(1.5, ex < -.1 ? w * .28 : w + ex), c_); }
  const r = rng(ds.length * 7 | 0); for (let i = 2; i < ds.length - 2; i += 2) { const w = lerp(w0, w1, i / ds.length); if (w > 16) line(x, [[ds[i][0] + (r() - .5) * w * .6, ds[i][1] - 8], [ds[i + 1][0] + (r() - .5) * w * .6, ds[i + 1][1] + 8]], 2.5, rgba('#2e1f17', .55)); }
}
function tanLa2(x, cx, cy, rx, ry, seed, n) { // mot tang tan det: vom tren, day phang rach
  const r = rng(seed), pals = ['#3f4a22', '#56602a', '#727a33', '#90933f', '#ada64e'];
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r(), ex = cx + Math.cos(a) * rx * .86 * d, up = Math.sin(a) < 0; const ey = cy + (up ? Math.sin(a) * ry * d : Math.sin(a) * ry * .25 * d); line(x, [[cx + (ex - cx) * .35, cy + ry * .45], [ex, ey]], 4 + 3 * r(), '#4a3424'); }
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, dome = Math.sqrt(1 - u * u), v = r();
    const top = cy - ry * dome * (.85 + .3 * noise(u * 7, seed)), bot = cy + ry * (.16 + .22 * noise(u * 11, seed + 3)) * (dome * .7 + .3);
    const px = cx + u * rx + (r() - .5) * 26, py = lerp(top, bot, v);
    const lv = clamp(Math.floor((1 - v) * 4.2 + r() * 1.3), 0, 4), ang = r() * 1.2 - .6;
    E(x, px, py, 7 + 8 * r(), 3 + 3 * r(), pals[lv], ang);
    if (r() < .1) line(x, [[px, py], [px + (r() - .5) * 44, py - r() * 20]], 2, '#4a4a26');
  }
}
function veCay(kieu) { // kieu: 'hai' (hai than), 'mot' (con mot than, co goc gay), 'thannaked' (than khong tan)
  let c = _tree.get(kieu); if (c) return c;
  c = cv(1500, 1500); const x = c.getContext('2d'); x.translate(750, 1420); x.scale(1.25, 1.25);
  const col = '#7a5238';
  // re noi
  for (const [dx, w] of [[-90, 14], [84, 18], [46, 10]]) curve(x, 0, -18, dx * .5, -14, dx, 4, w, '#5a3b28');
  if (kieu === 'hai') { thanCay(x, [[-16, 2], [-70, -130], [-105, -290], [-175, -430], [-215, -600], [-250, -700]], 40, 12, mix(col, '#000000', .08)); thanCay(x, [[-105, -290], [-80, -450], [-60, -620]], 22, 8, col); tanLa2(x, -240, -712, 270, 112, 5, 1500); }
  else { thanCay(x, [[-16, 2], [-52, -90], [-60, -120]], 34, 22, col); P(x, [[-78, -118], [-72, -150], [-62, -128], [-54, -158], [-48, -124], [-40, -134], [-42, -112]], '#d9a56a'); St(x, 4, '#2e1f17'); }
  thanCay(x, [[4, 2], [-6, -110], [48, -230], [62, -330], [34, -440], [66, -540]], 62, 34, col);
  thanCay(x, [[66, -540], [30, -640], [-40, -710], [-110, -745]], 30, 8, col);
  thanCay(x, [[66, -540], [140, -630], [230, -695], [330, -725]], 32, 8, col);
  thanCay(x, [[40, -480], [70, -640], [60, -760], [90, -820]], 20, 6, col);
  if (kieu !== 'tru') {
    tanLa2(x, 330, -730, 250, 100, 21, 1300); tanLa2(x, -80, -752, 260, 108, 9, 1400); tanLa2(x, 110, -820, 330, 132, 13, 2100);
  }
  _tree.set(kieu, c); return c;
}
// ve cay tai (X,Y) the gioi trong khoi cam2; gio lac nhe phan tren; s = co
function cay(g, kieu, X, Y, s, t, o = {}) {
  const c = veCay(kieu);
  g.save(); g.translate(X, Y); if (!o.khongBong) { const gr = g.createRadialGradient(60 * s, 6 * s, 10, 60 * s, 6 * s, 420 * s); gr.addColorStop(0, rgba('#3a1c10', .42)); gr.addColorStop(1, rgba('#3a1c10', 0)); g.save(); g.scale(1, .13); g.fillStyle = gr; g.fillRect(-380 * s, -420 * s * 1, 900 * s, 880 * s); g.restore(); }
  g.scale(s, s); g.transform(1, 0, -Math.sin(t * 1.3) * .006, 1, 0, 0); if (o.rot) g.rotate(o.rot); g.drawImage(c, -750, -1420); g.restore();
}
function cayNga(g, X, Y, s) { // than nam ngang, tan xep dep tren cat
  cam_(g, X, Y, s, x => { E(x, -200, 22, 480, 40, rgba('#3a1c10', .3));
    thanCay(x, [[40, -14], [-90, -40], [-190, -22], [-300, -40]], 56, 30, '#7a5238');
    thanCay(x, [[-300, -40], [-380, -110], [-450, -130]], 22, 6, '#7a5238'); thanCay(x, [[-300, -40], [-400, -8], [-500, -20]], 24, 6, '#7a5238'); thanCay(x, [[-160, -28], [-210, -100], [-280, -150]], 18, 6, '#7a5238');
    tanLa2(x, -470, -60, 190, 78, 31, 800); tanLa2(x, -290, -120, 130, 55, 32, 380); P(x, [[34, -44], [78, -40], [56, -22], [86, -8], [60, 0], [76, 16], [34, 12]], '#dca96c'); St(x, 4, '#2e1f17'); });
}
function gocGay(g, X, Y, s) { cam_(g, X, Y, s, x => { thanCay(x, [[5, 2], [-7, -137], [16, -180]], 78, 58, '#7a5238'); P(x, [[-16, -178], [-10, -232], [2, -196], [14, -250], [24, -192], [38, -214], [46, -172], [16, -160]], '#dca96c'); St(x, 5, '#2e1f17'); thanCay(x, [[-20, 2], [-65, -112], [-75, -150]], 42, 28, '#6f4a33'); P(x, [[-96, -146], [-88, -182], [-78, -158], [-68, -188], [-60, -150]], '#dca96c'); St(x, 4, '#2e1f17'); }); }
const cam_ = (g, X, Y, s, fn) => { g.save(); g.translate(X, Y); g.scale(s, s); fn(g); g.restore(); };

// ---------- lac da mot buou, quay phai ----------
function lacDa(g, X, Y, s, ph, o = {}) { // ph: pha buoc (vong); o.cui 0..1 vuon co len la; o.hang: mang tui
  const than = '#d9ab70', toi1 = '#b98650', vien = '#6a4526', sangL = '#ecc78e';
  g.save(); g.translate(X, Y); g.scale(s * (o.flip ? -1 : 1), s);
  E(g, 0, 4, 190, 22, rgba('#3a1c10', .28));
  const chan = (hx, hy, off, xa) => { const u = ((ph + off) % 1 + 1) % 1, st = o.dung ? 0 : 1; const swing = u > .62, k = swing ? (u - .62) / .38 : u / .62;
    const fx = hx + st * (swing ? lerp(-52, 52, sm(k)) : lerp(52, -52, k)), fy = swing && st ? -36 * Math.sin(Math.PI * k) : 0;
    const kx = (hx + fx) / 2 + (hx > 0 ? 8 : -20) + (swing && st ? (hx > 0 ? 24 : 8) * Math.sin(Math.PI * k) : 0), ky = (hy + fy) / 2 + 4;
    const c_ = xa ? toi1 : than;
    const thon = (ax, ay, bx, by, wa, wb, cc) => { const L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L; P(g, [[ax + nx * wa, ay + ny * wa], [bx + nx * wb, by + ny * wb], [bx - nx * wb, by - ny * wb], [ax - nx * wa, ay - ny * wa]], cc); St(g, 6, vien); P(g, [[ax + nx * wa, ay + ny * wa], [bx + nx * wb, by + ny * wb], [bx - nx * wb, by - ny * wb], [ax - nx * wa, ay - ny * wa]], cc); };
    thon(hx, hy - 10, kx, ky, 27, 10, c_); thon(kx, ky, fx, fy - 10, 10, 7, c_);
    E(g, kx, ky, 12, 14, c_); curve(g, kx - 8, ky + 6, kx, ky + 14, kx + 8, ky + 6, 3, vien); E(g, fx + 7, fy - 6, 25, 11, vien); E(g, fx + 7, fy - 8, 20, 8, xa ? '#8a6038' : '#a87646'); };
  const nh = o.dung ? 0 : 6 * Math.sin(ph * TAU * 2);
  chan(-100, -232 + nh, .5, true); chan(112, -232 + nh, .75, true);
  g.save(); g.translate(0, nh);
  // duoi
  curve(g, -158, -300, -204, -280, -196, -200, 14, vien); curve(g, -158, -300, -204, -280, -196, -200, 8, than); E(g, -196, -192, 10, 20, vien);
  // than + buou
  g.beginPath(); g.moveTo(-164, -292); g.bezierCurveTo(-160, -352, -100, -356, -72, -372); g.bezierCurveTo(-36, -456, 40, -456, 66, -372); g.bezierCurveTo(96, -350, 140, -358, 166, -322); g.bezierCurveTo(188, -262, 150, -214, 92, -208); g.bezierCurveTo(30, -188, -60, -196, -104, -214); g.bezierCurveTo(-150, -222, -168, -252, -164, -292); g.closePath();
  g.fillStyle = lg(g, 0, -450, 0, -200, [sangL, than, toi1]); g.fill(); St(g, 7, vien);
  // co va dau
  const cu = o.cui || 0, hx = lerp(262, 300, cu), hy = lerp(-458, -560, cu);
  g.beginPath(); g.moveTo(128, -340); g.bezierCurveTo(206, -272, 246, -300, hx - 42, hy + 8); g.lineTo(hx + 2, hy + 30); g.bezierCurveTo(262, -268, 240, -208, 150, -236); g.closePath(); g.fillStyle = than; g.fill(); St(g, 7, vien);
  g.save(); g.translate(hx, hy); g.rotate(lerp(.08, -.3, cu));
  g.beginPath(); g.moveTo(-46, 4); g.bezierCurveTo(-44, -34, -8, -40, 16, -26); g.bezierCurveTo(46, -16, 74, -8, 72, 14); g.bezierCurveTo(72, 34, 46, 36, 22, 32); g.bezierCurveTo(-2, 38, -40, 30, -46, 4); g.closePath(); g.fillStyle = than; g.fill(); St(g, 6, vien);
  E(g, -30, -32, 9, 18, vien, -.5); E(g, -30, -32, 5, 12, '#c98e6a', -.5);
  E(g, -2, -8, 8, 9, '#2a1810'); E(g, 1, -11, 2.6, 2.6, '#fff'); curve(g, -14, -18, -2, -26, 12, -18, 5, vien);
  E(g, 58, 4, 4, 6, vien, .4); curve(g, 30, 22, 52, 30, 68, 18, 4, vien);
  line(g, [[34, 8], [30, 33]], 5, '#5a3a20'); g.restore();
  if (o.hang !== false) { // yen, chan, tui
    P(g, [[-92, -366], [-52, -398], [62, -396], [96, -354], [86, -262], [-84, -266]], '#9d3b32'); St(g, 6, '#4a1c1a');
    for (const [y, c_] of [[-352, '#e0b04a'], [-318, '#2f5d6e'], [-290, '#e8dcc0']]) line(g, [[-84, y], [84, y + 2]], 10, c_);
    for (let i = 0; i < 9; i++) line(g, [[-80 + i * 20, -264], [-82 + i * 20, -238 + 4 * Math.sin(ph * 12 + i)]], 5, '#e0b04a');
    E(g, -46, -268, 44, 52, '#c99a5c'); St(g, 5, '#5a3a20'); E(g, 40, -262, 40, 46, '#8a5a36'); St(g, 5, '#3d2414'); line(g, [[-70, -300], [-22, -300]], 7, '#5a3a20');
    line(g, [[-24, -396], [-34, -452]], 11, '#5a3620'); line(g, [[38, -396], [50, -448]], 11, '#5a3620'); E(g, -34, -456, 9, 9, '#e0b04a'); E(g, 50, -452, 9, 9, '#e0b04a');
  }
  g.restore();
  chan(-128, -236 + nh, 0, false); chan(82, -232 + nh, .25, false);
  g.restore();
}
// day thung vong giua hai lac da
const day = (g, x0, y0, x1, y1) => curve(g, x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + 60, x1, y1, 5, '#5a3a20');

// ---------- nguoi ----------
// Nguoi Tuareg ve nguyen hinh: khan tagelmoust la MOT khoi lien tu dinh dau xuong nguc, chi chua khe mat
function tuareg(x, o) {
  const col = o.col, dk = toi(col, .42), lt = sang(col, .2), da = '#c68d64', vien = '#5a331c', f = clamp(o.face || 0, -1, 1), t = o.t || 0;
  const ngoi = !!o.sit, di = o.walk != null, pha = di ? o.walk * TAU : 0, nh = di ? 5 * Math.abs(Math.sin(pha)) : 2.2 * Math.sin(t * 2.1);
  const dy = (ngoi ? 72 : 0) - nh, vaiY = -232 + dy, dauY = -322 + dy;
  E(x, 0, 2, ngoi ? 158 : 104, ngoi ? 20 : 16, rgba('#2a1408', .34));
  if (!ngoi) for (const sd of [-1, 1]) { const b = di ? Math.sin(pha + (sd > 0 ? Math.PI : 0)) : 0; E(x, sd * 34 + b * 20 + f * 10, -9 - Math.max(0, b) * 10, 28, 13, '#5a3a24'); line(x, [[sd * 34 + b * 20 - 10, -14 - Math.max(0, b) * 10], [sd * 34 + b * 20 + 16, -14 - Math.max(0, b) * 10]], 5, '#2e1c10'); }
  // ao choang
  const w = ngoi ? 150 : 100, lac = di ? 10 * Math.sin(pha) : 0, day_ = ngoi ? -2 : -16;
  x.beginPath(); x.moveTo(-52, vaiY - 22); x.bezierCurveTo(-88, vaiY - 6, -78, (vaiY + day_) / 2, -w + lac, day_); x.quadraticCurveTo(0, day_ + 22, w + lac, day_); x.bezierCurveTo(78, (vaiY + day_) / 2, 88, vaiY - 6, 52, vaiY - 22); x.closePath(); x.fillStyle = lg(x, 0, vaiY, 0, day_, [lt, col, dk]); x.fill(); St(x, 6, '#10111f');
  for (const [a_, b_] of [[-.5, -.66], [-.14, -.2], [.18, .26], [.52, .68]]) curve(x, a_ * 60, vaiY + 60, a_ * 85, (vaiY + day_) / 2 + 20, b_ * w + lac, day_ + 2, 5, rgba('#05060f', .34));
  // tay: ong tay rong noi lien vao vai, ban tay thoi ra o cua tay
  const tay = (sd, off) => { const S0 = [sd * 56, vaiY + 6]; let hx = sd * 82, hy = vaiY + (ngoi ? 112 : 132);
    if (off) { hx = sd * 56 + off[0]; hy = vaiY + 6 + off[1]; }
    const dx = hx - S0[0], dyy = hy - S0[1], L = Math.hypot(dx, dyy) || 1, k = Math.min(1, 152 / L); hx = S0[0] + dx * k; hy = S0[1] + dyy * k;
    const ux = (hx - S0[0]) / (L * k || 1), uy = (hy - S0[1]) / (L * k || 1); let nx = -uy, ny = ux; if (ny < 0) { nx = -nx; ny = -ny; } // phap tuyen huong xuong
    const C1 = [hx - ux * 16, hy - uy * 16];
    const ve = () => { x.beginPath(); x.moveTo(S0[0] - nx * 22, S0[1] - ny * 22); x.quadraticCurveTo((S0[0] + C1[0]) / 2 - nx * 24, (S0[1] + C1[1]) / 2 - ny * 24, C1[0] - nx * 22, C1[1] - ny * 22); x.lineTo(C1[0] + nx * 30, C1[1] + ny * 30); x.quadraticCurveTo((S0[0] + C1[0]) / 2 + nx * 46, (S0[1] + C1[1]) / 2 + ny * 46, S0[0] + nx * 30, S0[1] + ny * 30); x.closePath(); };
    x.save(); x.translate(hx, hy); x.rotate(Math.atan2(uy, ux)); x.beginPath(); x.ellipse(2, 0, 21, 16, 0, 0, TAU); x.fillStyle = da; x.fill(); St(x, 4.5, vien); x.beginPath(); x.ellipse(2, -10 * (ux >= 0 ? 1 : -1), 10, 7, .4, 0, TAU); x.fillStyle = da; x.fill(); x.beginPath(); x.arc(2, -10 * (ux >= 0 ? 1 : -1), 8, ux >= 0 ? 3.4 : .3, ux >= 0 ? 6.0 : 2.9); St(x, 3, vien); for (const y of [-5, 5]) line(x, [[10, y], [21, y]], 2.6, vien); x.restore();
    ve(); x.fillStyle = sang(col, .09); x.fill(); St(x, 6, '#10111f');
    curve(x, S0[0], S0[1] + 4, (S0[0] + C1[0]) / 2 + nx * 8, (S0[1] + C1[1]) / 2 + ny * 8, C1[0] + nx * 4, C1[1] + ny * 4, 4, rgba('#05060f', .38));
    line(x, [[C1[0] - nx * 19, C1[1] - ny * 19], [C1[0] + nx * 27, C1[1] + ny * 27]], 7, '#b8975a'); };
  tay(-1, o.hl); tay(1, o.hr);
  // dau: khan lien khoi
  x.save(); x.translate(f * 8, dauY); x.rotate((o.nod || 0) * .09);
  x.beginPath(); x.moveTo(0, -122); x.bezierCurveTo(72, -124, 112, -78, 108, -16); x.bezierCurveTo(110, 40, 92, 76, 68, 98); x.bezierCurveTo(52, 122, 22, 140, 0, 142); x.bezierCurveTo(-22, 140, -52, 122, -68, 98); x.bezierCurveTo(-92, 76, -110, 40, -108, -16); x.bezierCurveTo(-112, -78, -72, -124, 0, -122); x.closePath();
  x.fillStyle = lg(x, -40, -110, 40, 130, [lt, col, dk]); x.fill(); St(x, 7, '#10111f');
  // khe mat
  const m = f * 24;
  const khe = () => { x.beginPath(); x.moveTo(-76 + m * .5, -4); x.bezierCurveTo(-56 + m, -44, 56 + m, -44, 76 + m * .5, -4); x.bezierCurveTo(48 + m, 24, -48 + m, 24, -76 + m * .5, -4); x.closePath(); };
  khe(); x.fillStyle = da; x.fill();
  x.save(); khe(); x.clip(); x.fillStyle = rgba('#6a3a1c', .28); x.fillRect(-90, -50, 180, 20);
  const vui = o.expr === 'happy', lo = o.expr === 'worry';
  for (const sd of [-1, 1]) { const ex = sd * 31 + m, ey = -6;
    line(x, [[ex - 17, ey - 21 + (lo ? sd * 5 : 0)], [ex, ey - 25], [ex + 17, ey - 21 - (lo ? sd * 5 : 0)]], 6.5, '#1d100a');
    const chop = Math.sin(t * 1.7 + 1) > .985;
    if (vui || chop) curve(x, ex - 14, ey + 3, ex, ey - 13, ex + 14, ey + 3, 6, '#2a160c');
    else { E(x, ex, ey, 14, 13, '#fffaf4'); E(x, ex + f * 4, ey + 1, 9.5, 11, '#5a3018'); E(x, ex + f * 4, ey + 1, 5, 6, '#140a05'); E(x, ex + f * 4 - 3.5, ey - 4, 3.6, 3.6, '#fff'); curve(x, ex - 15, ey - 5, ex, ey - 17, ex + 15, ey - 5, 4.5, '#2a160c'); } }
  curve(x, m - 5, 2, m, 10, m + 6, 3, 4, rgba(vien, .6));
  x.restore(); khe(); St(x, 5, '#10111f');
  // nep khan quan tren va nep che mat duoi
  for (const [y0, y1] of [[-52, -66], [-74, -92], [-96, -112]]) { curve(x, -102 + (y0 + 52) * -.5, y0 + 20, m * .5 - 20, y1 - 8, 100 - (52 + y0) * -.5, y0 - 2, 6, dk); curve(x, -96 + (y0 + 52) * -.4, y0 + 13, m * .5 - 20, y1 - 15, 90, y0 - 10, 3.5, lt); }
  for (const [y, hw] of [[34, 96], [62, 84], [90, 62]]) { curve(x, -hw, y - 16, m * .6, y + 30, hw, y - 22, 6, dk); curve(x, -hw + 6, y - 24, m * .6, y + 20, hw - 6, y - 30, 3.5, lt); }
  x.restore();
}
function tu(g, C, ch, st, col) { cam2(g, C, x => { x.translate(st.x, st.y || 0); x.scale(st.s || 1, st.s || 1); tuareg(x, { ...st, col: ch.shirt }); }); }
// mu coi
function muCoi(g, r, face) { const [hx, hy] = r.head, s = r.s; g.save(); g.translate(hx + face * 8 * s, hy - 62 * s); g.beginPath(); g.ellipse(0, -6 * s, 92 * s, 78 * s, 0, Math.PI, TAU); g.fillStyle = '#d9c89a'; g.fill(); St(g, 6 * s, '#6a5630'); E(g, 0, -6 * s, 138 * s, 20 * s, '#cbb784'); St(g, 5 * s, '#6a5630'); line(g, [[-88 * s, -18 * s], [88 * s, -18 * s]], 12 * s, '#8a6a42'); g.restore(); }

// ---------- gieng, xe tai, tuong sat, bao tang ----------
function gieng2(g, X, Y, s) { cam_(g, X, Y, s, x => { E(x, 0, 6, 120, 16, rgba('#3a1c10', .3)); R(x, -90, -62, 180, 66, 10, '#b9a287'); St(x, 6, '#6a5844'); E(x, 0, -62, 90, 20, '#d8c4a8'); St(x, 6, '#6a5844'); E(x, 0, -62, 66, 12, '#2b1d14'); for (let i = -2; i <= 2; i++) line(x, [[i * 36, -40], [i * 36, -6]], 4, rgba('#6a5844', .6)); }); }
function banhXe(x, cx, cy, r, a) { E(x, cx, cy, r, r, '#221a17'); E(x, cx, cy, r * .66, r * .66, '#3a302a'); E(x, cx, cy, r * .46, r * .46, '#8f8a6a'); for (let i = 0; i < 6; i++) { const q = a + i * TAU / 6; E(x, cx + Math.cos(q) * r * .28, cy + Math.sin(q) * r * .28, r * .07, r * .07, '#3a302a'); } E(x, cx, cy, r * .12, r * .12, '#4a4436'); for (let i = 0; i < 14; i++) { const q = a + i * TAU / 14; line(x, [[cx + Math.cos(q) * r * .84, cy + Math.sin(q) * r * .84], [cx + Math.cos(q) * r * .98, cy + Math.sin(q) * r * .98]], 7, '#3d332e'); } }
// xe tai mui dai cu, mui quay phai; goc (0,0) = giua day banh
function xeTai(g, X, Y, s, t, o = {}) {
  g.save(); g.translate(X, Y); g.scale(s * (o.flip ? -1 : 1), s);
  const quay = o.quay ?? 0, nh = o.chay ? 5 * Math.sin(t * 17) : 0, [sonC, sonT, sonS] = o.son || ['#8b8b52', '#5f5f36', '#a8a86a'];
  E(g, 0, 4, 500, 30, rgba('#3a1c10', .32));
  g.save(); g.translate(0, nh);
  R(g, -430, -150, 850, 40, 8, '#3a3226');
  // thung go co nan
  R(g, -470, -300, 510, 160, 10, sonT); St(g, 8, '#2f2c18');
  for (let i = 0; i <= 8; i++) { R(g, -462 + i * 60, -338, 18, 196, 5, sonC); St(g, 5, '#2f2c18'); }
  for (const y of [-310, -246, -176]) { R(g, -474, y, 520, 22, 6, sonC); St(g, 5, '#2f2c18'); }
  // hang duoi bat
  if (o.than) { g.save(); g.translate(-220, -370); thanCay(g, [[-230, 20], [-60, -14], [90, 6], [240, -20]], 70, 40, '#7a5238'); thanCay(g, [[60, 0], [150, -80], [210, -96]], 34, 10, '#7a5238'); g.restore(); for (const px of [-380, -120]) line(g, [[px, -420], [px + 16, -300]], 9, '#d9c89a'); }
  else { g.beginPath(); g.moveTo(-440, -336); g.bezierCurveTo(-420, -470, -320, -440, -260, -462); g.bezierCurveTo(-180, -500, -90, -430, -10, -440); g.lineTo(20, -336); g.closePath(); g.fillStyle = lg(g, 0, -480, 0, -340, ['#c9b48a', '#93805e']); g.fill(); St(g, 7, '#54462c'); for (const px of [-360, -240, -120]) curve(g, px, -338, px + 20, -420, px + 8, -456, 8, '#54462c'); E(g, -60, -392, 38, 44, '#6a4a30'); St(g, 5, '#3d2a18'); }
  // cabin
  g.beginPath(); g.moveTo(56, -140); g.lineTo(56, -420); g.quadraticCurveTo(62, -446, 92, -448); g.lineTo(218, -448); g.quadraticCurveTo(244, -444, 252, -416); g.lineTo(272, -302); g.lineTo(272, -140); g.closePath(); g.fillStyle = lg(g, 0, -448, 0, -140, [sonS, sonC, sonT]); g.fill(); St(g, 8, '#2f2c18');
  g.beginPath(); g.moveTo(86, -416); g.lineTo(212, -416); g.quadraticCurveTo(226, -414, 230, -398); g.lineTo(244, -312); g.lineTo(86, -312); g.closePath(); g.fillStyle = '#bfe0e4'; g.fill(); St(g, 7, '#2f2c18');
  if (o.lai) { g.save(); g.clip(); o.lai(g, 162, -326); g.restore(); }
  g.save(); g.globalAlpha = .45; line(g, [[100, -328], [150, -404]], 10, '#fff'); line(g, [[130, -328], [166, -382]], 6, '#fff'); g.restore();
  R(g, 100, -260, 40, 10, 4, '#2f2c18'); line(g, [[250, -300], [292, -330]], 6, '#2f2c18'); R(g, 282, -368, 22, 44, 6, '#3a3a24');
  // mui dai + luoi tan nhiet
  g.beginPath(); g.moveTo(272, -282); g.quadraticCurveTo(380, -288, 436, -266); g.quadraticCurveTo(452, -258, 452, -236); g.lineTo(452, -150); g.lineTo(272, -150); g.closePath(); g.fillStyle = lg(g, 0, -290, 0, -150, [sonS, sonC, sonT]); g.fill(); St(g, 8, '#2f2c18');
  R(g, 424, -250, 40, 104, 8, '#4a4a30'); for (let i = 0; i < 5; i++) line(g, [[430, -236 + i * 19], [458, -236 + i * 19]], 5, '#c8c4a0');
  for (let i = 0; i < 4; i++) line(g, [[318 + i * 20, -250], [318 + i * 20, -206]], 5, '#3a3a22');
  E(g, 412, -192, 24, 26, '#f7eec2'); St(g, 7, '#2f2c18'); R(g, 420, -146, 62, 30, 10, '#54503a'); St(g, 5, '#2f2c18');
  // chan bun
  for (const [cx, w] of [[-300, 130], [350, 120]]) { g.beginPath(); g.arc(cx, -84, w, Math.PI * 1.02, Math.PI * 1.98); St(g, 30, '#2f2c18'); g.beginPath(); g.arc(cx, -84, w, Math.PI * 1.04, Math.PI * 1.96); St(g, 18, sonC); }
  // ang ten
  curve(g, 60, -440, 40 - (o.chay ? 30 : 0), -600, 14 - (o.chay ? 74 + 14 * Math.sin(t * 9) : 0), -720, 5, '#2a2620');
  g.restore();
  for (const cx of [-360, -232, 350]) banhXe(g, cx, -82, 84, quay);
  g.restore();
}
function cayKhac(g, X, Y, s, t) { // cot sat gi voi nhanh cut va sat vun
  cam_(g, X, Y, s, x => { E(x, 40, 6, 190, 18, rgba('#3a1c10', .35)); const sat = '#8a4f34', vien = '#33190f', sg = '#c08660';
    const ong = (pts, w0, w1) => { for (let i = 0; i < pts.length - 1; i++) { const w = lerp(w0, w1, i / (pts.length - 1)); line(x, [pts[i], pts[i + 1]], w + 6, vien); line(x, [pts[i], pts[i + 1]], w, sat); line(x, [[pts[i][0] - w * .2, pts[i][1]], [pts[i + 1][0] - w * .2, pts[i + 1][1]]], w * .24, sg); } };
    ong([[0, 0], [5, -250], [-4, -520], [6, -760], [0, -900]], 24, 11);
    for (const p of [[[1, -470], [-66, -512], [-92, -566]], [[-1, -590], [78, -622], [96, -676]], [[3, -700], [-58, -748], [-62, -800]], [[5, -780], [56, -820], [88, -818]], [[0, -880], [-34, -936]], [[2, -860], [30, -930], [24, -962]]]) ong(p, 11, 6);
    const q = rng(5); for (const [px, py, w] of [[-94, -578, 34], [98, -690, 40], [-62, -814, 28], [92, -818, 30], [-36, -944, 24], [24, -970, 22], [40, -640, 20]]) { x.save(); x.translate(px, py); x.rotate((q() - .5) + Math.sin(t * 2.4 + px) * .07); P(x, [[-w * .6, -w * .2], [-w * .1, -w * .65], [w * .55, -w * .3], [w * .4, w * .45], [-w * .35, w * .55]], ['#6e3a24', '#9a6a3a', '#5a4038', '#a8542e'][(w / 6 | 0) % 4]); St(x, 4, vien); E(x, 0, 0, 4, 4, vien); x.restore(); }
    for (const [dx, h] of [[-70, 14], [10, 22], [66, 12]]) { E(x, dx, -4, 38, h, '#7a5a46'); St(x, 4, vien); } });
}
function baoTang(g, X, Y, t) { // nha dat + mai che than cay
  cam_(g, X, Y, 1, x => { const tuong = '#c98452', v = '#6a3e22';
    R(x, -640, -560, 420, 560, 4, tuong); St(x, 7, v); for (let i = 0; i < 6; i++) P(x, [[-640 + i * 76, -560], [-620 + i * 76, -606], [-600 + i * 76, -560]], tuong), St(x, 6, v);
    R(x, -500, -230, 110, 230, 50, '#4a2a18'); St(x, 7, v); for (const px of [-600, -340]) { R(x, px, -420, 60, 80, 24, '#4a2a18'); St(x, 6, v); } line(x, [[-634, -480], [-226, -480]], 14, '#e8c9a0');
    // mai che
    for (const px of [-190, 390]) { R(x, px, -520, 30, 520, 6, '#7a5a3a'); St(x, 6, v); }
    R(x, -230, -30, 690, 40, 8, '#b9a287'); St(x, 6, v);
    thanCay(x, [[60, -30], [46, -170], [112, -280], [96, -380]], 70, 40, '#8a6a4e'); thanCay(x, [[96, -370], [20, -440], [-60, -456]], 30, 12, '#8a6a4e'); thanCay(x, [[100, -370], [190, -430], [276, -446]], 32, 12, '#8a6a4e'); thanCay(x, [[112, -290], [200, -340], [220, -380]], 20, 8, '#8a6a4e');
    P(x, [[-280, -520], [120, -660], [500, -520]], '#a4553a'); St(x, 8, v); for (let i = 1; i < 8; i++) line(x, [[120, -652], [-280 + i * 97, -524]], 5, rgba('#5a2a1a', .6));
    R(x, -40, -18 - 14, 300, 42, 8, '#f0e0bc'); St(x, 5, v); chu(x, 'NIAMEY', 110, -10, 34, { fill: '#5a2a14', lw: 0 }); });
}
function bui2(g, X, Y, t, t0, n = 16, R0 = 300, col = '#e6bd8a') { const k = seg(t, t0, t0 + 1.6); if (t < t0 || k >= 1) return; const r = rng(5 + n); for (let i = 0; i < n; i++) { const a = Math.PI + r() * Math.PI, d = (60 + r() * R0) * eout(k), rr = (30 + r() * 60) * (.5 + k); E(g, X + Math.cos(a) * d * 1.5, Y + Math.sin(a) * d * .55 - rr * .3, rr, rr * .75, rgba(col, (1 - k) * .75)); } }
const nhan = (g, txt, x, y, size, k, o = {}) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(back(clamp(k)), back(clamp(k))); g.font = FONT(size, 900); const w = g.measureText(txt).width + size; R(g, -w / 2, -size * .78, w, size * 1.56, size * .4, o.bg || '#fff3d6'); St(g, 6, o.vien || '#4a2a18'); chu(g, txt, 0, size * .03, size, { fill: o.fg || '#4a2a18', lw: 0 }); g.restore(); };
const gachX = (g, x, y, r, k) => { if (k <= 0) return; line(g, [[x - r, y - r], [x - r + 2 * r * clamp(k * 2), y - r + 2 * r * clamp(k * 2)]], 14, '#d8402f'); if (k > .5) line(g, [[x + r, y - r], [x + r - 2 * r * clamp(k * 2 - 1), y - r + 2 * r * clamp(k * 2 - 1)]], 14, '#d8402f'); };

// ---------- long dat ----------
// re: dung san bang de quy; moi doan biet khoang cach tu goc de moc dan
let _re;
function taoRe() {
  const ds = [], r = rng(44);
  const moc = (x0, y0, ang, len, w, d0, cap) => { let x = x0, y = y0, a = ang, d = d0; const n = Math.max(3, Math.round(len / 34));
    for (let i = 0; i < n; i++) { a += (r() - .5) * .7 + (Math.PI / 2 - a) * (cap ? .06 : .16); const L = len / n, nx = x + Math.cos(a) * L, ny = y + Math.sin(a) * L, ww = w * (1 - .75 * i / n);
      ds.push([x, y, nx, ny, ww, w * (1 - .75 * (i + 1) / n), d, d + L]); d += L; x = nx; y = ny;
      if (cap < 2 && i > 0 && r() < (cap ? .35 : .5)) moc(x, y, a + (r() < .5 ? -1 : 1) * (.6 + r() * .6), len * (cap ? .25 : .2 + r() * .22), ww * .5, d, cap + 1);
      if (r() < .6) { const q = a + (r() < .5 ? -1.4 : 1.4); ds.push([x, y, x + Math.cos(q) * (8 + 18 * r()), y + Math.sin(q) * (8 + 18 * r()) + 10, 2.5, 1, d, d + 30]); } } };
  moc(-118, 6, Math.PI / 2 + .05, 1830, 52, 0, 0); moc(-122, 10, Math.PI - .45, 560, 20, 0, 1); moc(-112, 12, .5, 520, 18, 0, 1);
  return ds;
}
function veRe(x, moRe) {
  const ds = _re || (_re = taoRe()), D = 2000 * moRe; x.save(); x.lineCap = 'round';
  for (const lop of [0, 1, 2]) for (const [x0, y0, x1, y1, w0, w1, d0, d1] of ds) { if (d0 >= D) continue; const k = clamp((D - d0) / (d1 - d0)), p = [[x0, y0], [lerp(x0, x1, k), lerp(y0, y1, k)]], w = (w0 + w1) / 2;
    if (lop === 0) line(x, p, w + 7, '#33190f'); else if (lop === 1) line(x, p, w, '#c89260'); else if (w > 9) line(x, [[p[0][0] - w * .22, p[0][1]], [p[1][0] - w * .22, p[1][1]]], w * .26, '#eabd88'); }
  x.restore();
}
function longDat(g, c, t, moRe) { // mat dat o Y=0, nuoc o Y=1750
  cam2(g, c, x => {
    const lop = [[0, 260, '#d99a5c'], [260, 620, '#b9744a'], [620, 1040, '#8f5a42'], [1040, 1420, '#6e4a44'], [1420, 1720, '#574046']];
    for (const [a, b, col] of lop) { x.beginPath(); x.moveTo(-1400, a + 4); for (let i = -1400; i <= 1400; i += 80) x.lineTo(i, a + 26 * noise(i * .006, a)); x.lineTo(1400, b + 60); x.lineTo(-1400, b + 60); x.closePath(); x.fillStyle = col; x.fill(); }
    const r = rng(12); for (let i = 0; i < 260; i++) { const px = r() * 2000 - 1000, py = 40 + r() * 1650, s = 4 + r() * r() * 30; E(x, px, py, s, s * .7, rgba('#2a1712', .3)); E(x, px - s * .2, py - s * .2, s * .6, s * .35, rgba('#ffd9b0', .22)); }
    // nuoc ngam
    x.beginPath(); x.moveTo(-1400, 2400); for (let i = -1400; i <= 1400; i += 60) x.lineTo(i, 1740 + 16 * Math.sin(i * .013 + t * 2.2)); x.lineTo(1400, 2400); x.closePath(); x.fillStyle = lg(x, 0, 1720, 0, 2100, ['#5fd0e0', '#2a7fae', '#174a72']); x.fill();
    { const q = rng(91); for (let i = 0; i < 230; i++) { const px = q() * 2200 - 1100, py = 1762 + q() * q() * 520, s_ = 8 + q() * 30; E(x, px, py, s_, s_ * .66, rgba(q() < .5 ? '#8a6a52' : '#b89a72', .85)); E(x, px - s_ * .25, py - s_ * .22, s_ * .45, s_ * .24, rgba('#e8f6ff', .35)); } }
    for (let i = 0; i < 14; i++) { const px = ((i * 211 + t * 38) % 2000) - 1000; curve(x, px, 1790 + (i % 4) * 60, px + 40, 1776 + (i % 4) * 60, px + 84, 1790 + (i % 4) * 60, 7, rgba('#d8fbff', .55)); }
    // gieng ben canh
    R(x, 310, -10, 170, 1800, 0, '#26140e'); for (let y = 20; y < 1760; y += 74) { R(x, 292, y, 22, 60, 5, '#b9a287'); R(x, 476, y, 22, 60, 5, '#b9a287'); }
    R(x, 314, 1750, 162, 60, 0, rgba('#5fd0e0', .9));
    line(x, [[395, -60], [395, 1660 * clamp(moRe * 1.2)]], 7, '#d9c89a'); R(x, 364, 1660 * clamp(moRe * 1.2) - 10, 62, 60, 10, '#8a5a36'); St(x, 5, '#3d2414');
    veRe(x, moRe);
    // mat dat va cay tren cung
    R(x, -1400, -14, 2800, 36, 10, '#eab675'); cay(x, 'hai', -120, 0, .62, t, { khongBong: true }); gieng2(x, 395, 2, 1);
  });
}

// ---------- canh dung chung ----------
const chenh = (t, a, b) => eio(seg(t, a, b));
const camK = (u, a, b) => ({ x: lerp(a[0], b[0], eio(u.k)), y: lerp(a[1], b[1], eio(u.k)), z: lerp(a[2], b[2], eio(u.k)) });
function doanLacDa(g, x0, t, s = 1, dung = false) { // 3 con, con dau o x0
  for (let i = 2; i >= 1; i--) { const x = x0 - i * 500 * s; day(g, x + 250 * s, -440 * s - 4, x + 420 * s, -300 * s); }
  for (let i = 2; i >= 0; i--) lacDa(g, x0 - i * 500 * s, -6, s, t * .62 + i * .31, { dung });
}
const tuaregKho = (x, X, Y, s, o = {}) => { x.save(); x.translate(X, Y); x.scale(s, s); tuareg(x, { col: '#1d2450', ...o }); x.restore(); };
Object.assign(M, { troiSaMac: troiCat, cayKeo: cay, cayKeoNga: cayNga, gocCayGay: gocGay, lacDa, doanLacDa, tuareg: tuaregKho, muCoi, xeTaiCu: xeTai, cotSatTuong: cayKhac, nhaBaoTang: baoTang, longDatRe: longDat });
})();

// ---------- nam nhay: cucNhay, yenMach, ongNhay, diaTokyo, mangNhay, banDoTau, tauDien, phongThiNghiem, banGo  (nguon: .../v2.js) ----------
(() => {
const Y_ = { vang: '#ffd51f', sang_: '#fff07a', dam: '#d99a00', vien: '#8a5a00' };
const cam2 = (g, c, fn) => { g.save(); g.translate(540, 900); g.scale(c.z, c.z); g.translate(-c.x, -c.y); fn(g); g.restore(); };
const pr = (c, X, Y) => [540 + (X - c.x) * c.z, 900 + (Y - c.y) * c.z];
const camK = (u, a, b) => ({ x: lerp(a[0], b[0], eio(u.k)), y: lerp(a[1], b[1], eio(u.k)), z: lerp(a[2], b[2], eio(u.k)) });
const CC = c => makeCam({ x: c.x, y: c.y, z: c.z });
const nhan = (g, txt, x, y, size, k, o = {}) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(back(clamp(k)), back(clamp(k))); g.font = FONT(size, 900); const w = g.measureText(txt).width + size; R(g, -w / 2, -size * .78, w, size * 1.56, size * .4, o.bg || '#fff3d6'); St(g, 6, o.vien || '#1d2a3a'); chu(g, txt, 0, size * .03, size, { fill: o.fg || '#1d2a3a', lw: 0 }); g.restore(); };
const gachX = (g, x, y, r, k) => { if (k <= 0) return; line(g, [[x - r, y - r], [x - r + 2 * r * clamp(k * 2), y - r + 2 * r * clamp(k * 2)]], 18, '#e0443a'); if (k > .5) line(g, [[x + r, y - r], [x + r - 2 * r * clamp(k * 2 - 1), y - r + 2 * r * clamp(k * 2 - 1)]], 18, '#e0443a'); };

// ---------- ban do vung Tokyo (ve lai theo hinh dang that: vinh Tokyo, ban dao Boso, bo Thai Binh Duong) ----------
const BO = [[560, -620], [470, -480], [446, -330], [408, -250], [420, -150], [456, -60], [520, 20], [430, 46], [384, 96], [330, 190], [318, 290], [276, 372], [180, 410], [96, 470], [60, 440], [118, 392], [98, 330], [150, 292], [112, 236], [150, 196], [198, 132], [170, 86], [106, 60], [92, 100], [46, 128], [30, 196], [-6, 226], [20, 268], [-22, 300], [10, 352], [-40, 372], [-84, 300], [-130, 262], [-214, 288], [-268, 350], [-340, 338], [-420, 396], [-470, 470], [-620, 500]];
const TOKYO = [10, 30];
const TP = [[-455, -455], [-330, -385], [-150, -480], [55, -430], [250, -455], [395, -340], [-470, -250], [-300, -215], [-160, -300], [15, -275], [175, -300], [330, -190], [-400, -80], [-225, -100], [-95, -150], [60, -125], [215, -135], [425, -45], [-305, 20], [-150, -30], [-62, -52], [95, -48], [285, 25], [-455, 140], [-245, 140], [-128, 62], [-80, 150], [150, 55], [248, 150], [-415, 330], [-285, 255], [-175, 215], [-55, 238], [-140, 125], [215, 275], [140, 372]];
const DIEM = [TOKYO, ...TP]; // 1 + 36
const nuoc = (x, y) => { // diem nam ngoai dat lien
  let trong = false; const da = [[-700, -700], ...BO.map(p => p), [-700, 500]]; for (let i = 0, j = da.length - 1; i < da.length; j = i++) { const [a, b] = da[i], [c, d] = da[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) trong = !trong; } return !trong; };
// duong cong veo giua hai diem
const ziczac = (a, b, seed, bien = .09) => { const r = rng(seed), ds = [a], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; const n = Math.max(3, Math.round(L / 34)); let o = 0; for (let i = 1; i < n; i++) { const k = i / n; o = o * .5 + (r() - .5) * L * bien; ds.push([a[0] + dx * k - dy / L * o, a[1] + dy * k + dx / L * o]); } ds.push(b); return ds; };
// mang luoi: do thi Gabriel tren cac diem (giong mang ong thuc), bo canh bang qua nuoc
let _mang;
function mang() {
  if (_mang) return _mang; const E_ = [];
  for (let i = 0; i < DIEM.length; i++) for (let j = i + 1; j < DIEM.length; j++) { const a = DIEM[i], b = DIEM[j], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, r2 = ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) / 4; if (r2 > 130 * 130) continue;
    if (DIEM.some((p, k) => k !== i && k !== j && (p[0] - mx) ** 2 + (p[1] - my) ** 2 < r2 * .92)) continue;
    const rng_ = DIEM.some((p, k) => k !== i && k !== j && Math.max((p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2, (p[0] - b[0]) ** 2 + (p[1] - b[1]) ** 2) < 4 * r2 * .98); if (rng_ && (i * 7 + j * 3) % 5 > 1) continue; if ([.25, .4, .5, .6, .75].some(k => nuoc(lerp(a[0], b[0], k), lerp(a[1], b[1], k)))) continue; E_.push([i, j]); }
  // khoang cach toi Tokyo (theo canh) de dat do day
  const D = DIEM.map(() => 1e9); D[0] = 0; for (let it = 0; it < 40; it++) for (const [i, j] of E_) { const L = Math.hypot(DIEM[i][0] - DIEM[j][0], DIEM[i][1] - DIEM[j][1]); if (D[i] + L < D[j]) D[j] = D[i] + L; if (D[j] + L < D[i]) D[i] = D[j] + L; }
  _mang = E_.map(([i, j], n) => ({ i, j, p: ziczac(DIEM[i], DIEM[j], 100 + n, .2), w: clamp(17 - (D[i] + D[j]) / 2 / 55, 6, 17), d: Math.max(D[i], D[j]) }));
  return _mang;
}
// gan (mach nhanh re quat): mo rong tu Tokyo bang chiem khong gian
let _gan;
function gan() {
  if (_gan) return _gan; const r = rng(8), hut = []; while (hut.length < 1500) { const x = r() * 1000 - 500, y = r() * 960 - 500; if (!nuoc(x, y)) hut.push([x, y]); }
  const nut = [{ x: TOKYO[0], y: TOKYO[1], cha: -1, d: 0, con: 0 }];
  for (let it = 0; it < 120 && hut.length; it++) {
    const keo = new Map();
    for (const h of hut) { let best = -1, bd = 120 * 120; for (let i = 0; i < nut.length; i++) { const dx = h[0] - nut[i].x, dy = h[1] - nut[i].y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } } if (best >= 0) { const L = Math.sqrt(bd) || 1, v = keo.get(best) || [0, 0]; v[0] += (h[0] - nut[best].x) / L; v[1] += (h[1] - nut[best].y) / L; keo.set(best, v); } }
    if (!keo.size) break;
    for (const [i, [vx, vy]] of keo) { const L = Math.hypot(vx, vy) || 1, n = nut[i], x = n.x + vx / L * 15 + (r() - .5) * 6, y = n.y + vy / L * 15 + (r() - .5) * 6; if (!nuoc(x, y) && n.con < 3) { nut.push({ x, y, cha: i, d: n.d + 15, con: 0 }); n.con++; } }
    for (let k = hut.length - 1; k >= 0; k--) if (nut.some(n => (n.x - hut[k][0]) ** 2 + (n.y - hut[k][1]) ** 2 < 18 * 18)) hut.splice(k, 1);
  }
  const nang = nut.map(() => 1); for (let i = nut.length - 1; i > 0; i--) nang[nut[i].cha] += nang[i];
  nut.forEach((n, i) => n.w = Math.min(17, 1.6 + Math.sqrt(nang[i]) * .55)); _gan = nut; return nut;
}
// mieng cuc nhay (mieng khong deu, co quang bong)
function cuc(g, x, y, r, t, seed, o = {}) {
  const q = rng(seed), n = 22; const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (.72 + .5 * q() + .05 * Math.sin(t * 3 + i * 1.7)); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * (o.det || 1)]); }
  const ve = () => { g.beginPath(); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (!i) g.moveTo((pts[n - 1][0] + a[0]) / 2, (pts[n - 1][1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], mx, my); } g.closePath(); };
  ve(); g.fillStyle = rg(g, x - r * .25, y - r * .3, 0, r * 1.5, [Y_.sang_, Y_.vang, Y_.dam]); g.fill(); St(g, Math.max(2, r * .05), rgba(Y_.vien, .7));
  for (let i = 0; i < 16; i++) { const a = q() * TAU, d = Math.sqrt(q()) * r * .7, s = r * (.04 + q() * .09); E(g, x + Math.cos(a) * d, y + Math.sin(a) * d * (o.det || 1), s, s * .8, rgba(q() < .5 ? '#fff9b8' : '#c98a00', .75)); }
}
function phien(g, x, y, rx, ry, rot, seed) { const r = rng(seed); g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); const n = 16; const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = .86 + .26 * r(); pts.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); }
  g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2); for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2); g.closePath();
  g.fillStyle = rg(g, -rx * .2, -ry * .25, 1, rx * 1.2, ['#f4e6c4', '#dfc695', '#c2a26c']); g.fill(); St(g, 1.4, '#8c7046'); for (let i = 0; i < 16; i++) E(g, (r() - .5) * rx * 1.5, (r() - .5) * ry * 1.4, .8 + 1.4 * r(), .6 + r(), rgba(r() < .55 ? '#9a7844' : '#fffaea', .75)); curve(g, -rx * .7, ry * (r() - .5) * .4, 0, ry * (r() - .5) * .7, rx * .68, ry * (r() - .5) * .4, 1.8, rgba('#a8885a', .8)); g.restore(); }
function yenMach(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const sd = Math.round(Math.abs(rot) * 97) + 5, v = sd % 3; E(g, 3, 6, 25, 17, rgba('#000', .28)); phien(g, 0, 0, [25, 22, 27][v], [17, 19, 14][v], 0, sd); if (v === 1) phien(g, 10, 8, 15, 10, .9, sd + 2); g.restore(); }
const muot = (g, ds, w, col) => { if (ds.length < 2) return; g.beginPath(); g.moveTo(ds[0][0], ds[0][1]); for (let i = 1; i < ds.length - 1; i++) g.quadraticCurveTo(ds[i][0], ds[i][1], (ds[i][0] + ds[i + 1][0]) / 2, (ds[i][1] + ds[i + 1][1]) / 2); g.lineTo(ds[ds.length - 1][0], ds[ds.length - 1][1]); St(g, w, col); };
const ongVe = (g, ds, w, col = Y_.vang) => { muot(g, ds, w + 5, rgba(Y_.vien, .75)); muot(g, ds, w, col); if (w > 5) muot(g, ds.map(p => [p[0] - w * .18, p[1] - w * .18]), w * .28, rgba('#fffbd0', .85)); };
const chamTren = (ds, k) => { const n = ds.length - 1, m = clamp(k) * n, i = Math.min(n - 1, m | 0); return [lerp(ds[i][0], ds[i + 1][0], m - i), lerp(ds[i][1], ds[i + 1][1], m - i)]; };
const cat = (ds, k) => { const n = ds.length - 1, m = clamp(k) * n, out = ds.slice(0, (m | 0) + 1); if (m < n) out.push(chamTren(ds, k)); return out; };
// dong chay trong ong
function dongChay(g, t, loc, a = 1) { for (const [n, e] of mang().entries()) { if (loc && !loc(e, n)) continue; for (let i = 0; i < 2; i++) { const k = (t * (.5 + (n % 3) * .12) + i * .5 + n * .37) % 1; const [x, y] = chamTren(e.p, n % 2 ? k : 1 - k); E(g, x, y, e.w * .22, e.w * .22, rgba('#fffef0', .95 * a)); } } }

// ---------- dia thi nghiem ----------
let _gel;
function gel() { // nen thach xam xanh co hat, ve mot lan
  if (_gel) return _gel; const c = cv(1800, 2600), x = c.getContext('2d'); x.translate(900, 1300);
  x.fillStyle = rg(x, -120, -200, 40, 900, ['#46607a', '#2a3d55', '#1a283b']); x.fillRect(-900, -1300, 1800, 2600);
  const r = rng(3); for (let i = 0; i < 5600; i++) { const px = r() * 1800 - 900, py = r() * 2600 - 1300, s = .8 + r() * r() * 5; E(x, px, py, s, s, rgba(r() < .5 ? '#a9c6dc' : '#0a1220', .05 + r() * .13)); }
  _gel = c; return c;
}
const duongBO = g => { g.moveTo(BO[0][0], BO[0][1]); for (let i = 1; i < BO.length - 1; i++) { const a = BO[i], b = BO[i + 1]; g.quadraticCurveTo(a[0], a[1], (a[0] * 2 + b[0]) / 3 + (b[0] - a[0]) / 6, (a[1] * 2 + b[1]) / 3 + (b[1] - a[1]) / 6); } g.lineTo(BO[BO.length - 1][0], BO[BO.length - 1][1]); };
const veBien_ = (g, mau, a = 1) => { g.save(); g.beginPath(); duongBO(g); g.lineTo(-700, 760); g.lineTo(700, 760); g.lineTo(700, -620); g.closePath(); g.fillStyle = rgba(mau, a); g.fill(); g.restore(); };
function dia(g, o = {}) { // nen dia: gel, bien, bo bien, vien hop nhua
  g.save(); R(g, -546, -586, 1092, 1172, 70, '#0d1522'); g.beginPath(); g.roundRect(-526, -566, 1052, 1132, 56); g.clip(); g.drawImage(gel(), -900, -1300);
  if (o.bando !== false) { const k = o.bandoK ?? 1; veBien_(g, '#0a2f55', .78 * k); if (k > 0) { g.save(); g.beginPath(); g.rect(-700, -700, 1400, k >= 1 ? 1400 : 200 + 1200 * k); g.clip(); g.beginPath(); duongBO(g); St(g, 16, rgba('#5fb4e6', .28)); g.beginPath(); duongBO(g); St(g, 4.5, rgba('#d5ecfa', .85)); g.restore();
    if (o.ten !== false && k >= 1) { chu(g, 'Vịnh Tokyo', 35, 345, 30, { fill: '#a9d6f2', lw: 5, stroke: '#08203c' }); chu(g, 'Thái Bình Dương', 385, 352, 26, { fill: '#a9d6f2', lw: 5, stroke: '#08203c' }); } } }
  g.restore();
  g.beginPath(); g.roundRect(-526, -566, 1052, 1132, 56); St(g, 10, rgba('#dcefff', .75)); g.beginPath(); g.roundRect(-546, -586, 1092, 1172, 70); St(g, 5, rgba('#dcefff', .35)); curve(g, -500, -300, -516, -540, -250, -546, 14, rgba('#fff', .35));
}
function nenPhong(g, t, mau = ['#123046', '#1d5160', '#2c6f6a']) { // phong thi nghiem mo: tuong, ke, binh
  g.fillStyle = lg(g, 0, 0, 0, H, mau); g.fillRect(0, 0, W, H);
  g.save(); g.filter = 'blur(7px)';
  for (const y of [360, 620]) { R(g, -20, y, W + 40, 18, 4, '#0c2030'); for (let i = 0; i < 9; i++) { const x = 60 + i * 128 + (y % 7) * 5, h = 70 + (i * 37 + y) % 90, c_ = ['#7fd0c0', '#e0b35a', '#8fb6e0', '#c98ab0'][(i + y) % 4]; R(g, x, y - h, 56, h, 12, rgba(c_, .35)); R(g, x + 14, y - h - 26, 28, 30, 5, rgba('#cfe8ff', .3)); } }
  g.restore();
  g.fillStyle = lg(g, 0, 1520, 0, H, ['#3a2a20', '#1c130e']); g.fillRect(0, 1540, W, H - 1540); R(g, -20, 1528, W + 40, 18, 6, '#8a6648'); for (let i = 0; i < 4; i++) curve(g, -20, 1600 + i * 80, 540, 1580 + i * 80, 1100, 1614 + i * 80, 4, rgba('#c89a70', .14));
}
function mang_(g, t, k = 1, o = {}) { // mang ong da hoan thien
  const E_ = mang(); for (const [n, e] of E_.entries()) { if (o.bo && o.bo(e, n)) continue; const ww = e.w * (o.w || 1); ongVe(g, e.p, ww, o.col ? o.col(n) : Y_.vang); }
  if (o.nut !== false) for (const [i, p] of DIEM.entries()) { if (o.nutBo && o.nutBo(p)) { yenMach(g, p[0], p[1], .9, i * 1.3); continue; } yenMach(g, p[0], p[1], i ? .9 : 1.5, i * 1.3); cuc(g, p[0], p[1], i ? 17 : 44, t, 200 + i, { det: .85 }); }
}
// quat loang: gan moc den quang duong D
function quat(g, t, D, a = 1) {
  const N = gan(); g.save(); g.globalAlpha *= a;
  const front = N.filter(n => n.d <= D && n.d > D - 90); for (const n of front) E(g, n.x, n.y, 24, 24, rgba('#e8b800', .16));
  for (const n of N) if (n.cha >= 0 && n.d <= D) E(g, n.x, n.y, 11, 11, rgba('#d8a800', .1));
  for (const lop of [0, 1]) for (const n of N) { if (n.cha < 0 || n.d - 15 > D) continue; const p = N[n.cha], k = clamp((D - (n.d - 15)) / 15), q = [[p.x, p.y], [lerp(p.x, n.x, k), lerp(p.y, n.y, k)]]; if (!lop) line(g, q, n.w + 4, rgba(Y_.vien, .6)); else line(g, q, n.w, n.w > 5 ? Y_.vang : '#f2d64a'); }
  for (const n of front) if (n.con === 0) E(g, n.x, n.y, 5, 5, Y_.sang_);
  if (D > 0) cuc(g, TOKYO[0], TOKYO[1], 52, t, 201, { det: .85 });
  g.restore();
}
function ban(g, y) { R(g, -40, y, W + 80, 900, 10, lg(g, 0, y, 0, y + 600, ['#b98758', '#6e4a30'])); R(g, -40, y, W + 80, 22, 6, '#e0b584'); for (let i = 0; i < 6; i++) curve(g, -20, y + 70 + i * 95, 540, y + 50 + i * 95, 1100, y + 84 + i * 95, 4, rgba('#4a2c18', .35)); }
// dia nho dat tren ban (nghieng)
function diaNghieng(g, x, y, s, t, ve) { g.save(); g.translate(x, y); g.scale(s, s * .42); E(g, 0, 34, 520, 520, rgba('#000', .3)); ve(g); g.restore(); }
// mui ten chi duong dut
const muiTenDut = (g, a, b, k, col, t) => { if (k <= 0) return; const p = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; g.save(); g.setLineDash([26, 20]); g.lineDashOffset = -t * 70; line(g, [a, p], 13, col); g.restore(); const q = Math.atan2(b[1] - a[1], b[0] - a[0]); P(g, [[p[0] + Math.cos(q) * 30, p[1] + Math.sin(q) * 30], [p[0] + Math.cos(q + 2.5) * 30, p[1] + Math.sin(q + 2.5) * 30], [p[0] + Math.cos(q - 2.5) * 30, p[1] + Math.sin(q - 2.5) * 30]], col); };
// ban do tau dien: cac tuyen mau di theo mang
const MAU_TUYEN = ['#3fbf5f', '#3f8fe8', '#e8533f', '#ff9a2a', '#b46ae0', '#27c3c9'];
let _tau;
function tuyen() { // duong vong quanh trung tam + cac tuyen toa tia + vai tuyen noi: so do rieng, khong chep mang nam
  if (_tau) return _tau; const I = i => DIEM[i + 1];
  const vong = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; vong.push([10 + Math.cos(a) * 104, -6 + Math.sin(a) * 92]); }
  _tau = [{ m: '#3fbf5f', p: vong }, { m: '#ff9a2a', p: [[-86, -40], I(13), I(12), I(6), I(0)] }, { m: '#3f8fe8', p: [[-20, -95], I(8), I(2), I(1)] }, { m: '#e8533f', p: [[52, -90], I(10), I(3), I(4)] }, { m: '#b46ae0', p: [[98, -44], I(16), I(11), I(5)] },
    { m: '#27c3c9', p: [[112, 6], I(22), I(19)] }, { m: '#f2c52e', p: [[75, 72], I(27), I(28), I(34), I(35)] }, { m: '#e86aa8', p: [[10, 86], I(32), I(31)] }, { m: '#8a9a3a', p: [[-72, 60], I(33), I(25), I(30), I(29)] }, { m: '#3f8fe8', p: [[-94, 0], I(18), I(17), I(23), I(24)] },
    { m: '#9aa4ae', p: [I(6), I(7), I(8), I(9), I(10), I(11)] }, { m: '#9aa4ae', p: [I(24), I(29)] }, { m: '#9aa4ae', p: [I(16), I(21), I(22), I(27)] }];
  return _tau;
}
function gapKhuc(p) { const ds = [p[0]]; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1]; if (Math.hypot(dx, dy) > 60) ds.push(Math.abs(dx) > Math.abs(dy) ? [b[0] - Math.sign(dx) * Math.abs(dy), a[1]] : [a[0], b[1] - Math.sign(dy) * Math.abs(dx)]); ds.push(b); } return ds; }
function banDoTau(g, t, k) {
  for (const [n, l] of tuyen().entries()) { const kk = clamp(k * 1.5 - n * .03); if (kk <= 0) continue; const ds = n ? gapKhuc(l.p) : l.p; line(g, cat(ds, kk), 21, '#fff'); line(g, cat(ds, kk), 13, l.m); }
  if (k > .6) for (const [n, l] of tuyen().entries()) { if (!n) continue; for (const p of l.p) { E(g, p[0], p[1], 11, 11, '#fff'); g.beginPath(); g.arc(p[0], p[1], 11, 0, TAU); St(g, 4.5, '#1d2a3a'); } }
  if (k > .3) { R(g, -26, -26, 72, 34, 16, '#fff'); St(g, 5, '#1d2a3a'); }
}
function tauNho(g, ds, k, s, mau) { const [x, y] = chamTren(ds, k), [x2, y2] = chamTren(ds, Math.min(1, k + .06)), a = Math.atan2(y2 - y, x2 - x || .001); g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); R(g, -46, -15, 92, 30, 13, '#e8eef2'); St(g, 4, '#1d2a3a'); R(g, -44, 3, 88, 7, 3, mau); for (let i = 0; i < 4; i++) R(g, -34 + i * 18, -10, 12, 10, 2, '#2a4a6a'); R(g, 34, -10, 8, 18, 3, '#2a4a6a'); g.restore(); }
Object.assign(M, { cucNhay: cuc, yenMach, ongNhay: ongVe, diaTokyo: dia, mangNhay: mang_, banDoTau, tauDien: tauNho, phongThiNghiem: nenPhong, banGo: ban });
})();
// ---------- do gui tu que: hop com, nap hop, thung carton, bang keo ghi chu, ben xe que, san trong nha, ghe cho, mai, tu lanh, quat  (video 'Hop thu muoi lam', 2027-01-02) ----------
(() => {
const CHU_TAY = 'BVP, sans-serif'; // phong duy nhat render.js nhung san
// ---------- hop thuc an: nhua trong, nap mau co 2 khoa cai, nhan bang keo ----------
const MON = [['#8a4a24', '#c98a3c'], ['#3f7a3a', '#88b04a'], ['#c8542e', '#f0a04a'], ['#d9c27a', '#f2e3a8']];
function bangKeoGhi(x, cx, cy, w, h, txt, o = {}) {
  x.save(); x.translate(cx, cy); x.rotate(o.rot || 0);
  x.beginPath(); x.moveTo(-w / 2, -h / 2 + 3); x.lineTo(-w / 2 + 6, 0); x.lineTo(-w / 2, h / 2 - 2); x.lineTo(w / 2 - 3, h / 2); x.lineTo(w / 2 + 3, h * .1); x.lineTo(w / 2 - 4, -h / 2); x.closePath();
  x.fillStyle = '#eddcab'; x.fill(); x.strokeStyle = rgba('#8a6f3a', .55); x.lineWidth = Math.max(1.5, h * .035); x.stroke();
  if (txt) { const dong = txt.split('|'), fs = o.fs || h * (dong.length > 1 ? .34 : .6); x.fillStyle = '#23347a'; x.font = `700 ${fs}px ${CHU_TAY}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const n = o.k === undefined ? 1e3 : Math.floor(o.k * txt.length); let da = 0;
    dong.forEach((d, i) => { const s = d.slice(0, Math.max(0, n - da)); da += d.length; const tw = x.measureText(d).width; x.textAlign = 'left'; x.fillText(s, -tw / 2, (i - (dong.length - 1) / 2) * fs * 1.15 + fs * .04); }); }
  x.restore();
}
// hop nhin nghieng hoi tu tren, goc (0,0) o tam than hop; r = nua be ngang
function hopCom(x, X, Y, r, o = {}) {
  const m = MON[(o.i || 0) % 4], nap = o.nap || ['#d94f3d', '#3f9a66', '#3b7fc4', '#e09a2c'][(o.i || 0) % 4], h = r * 1.15, vien = '#5a4a4a';
  x.save(); x.translate(X, Y); x.rotate(o.rot || 0);
  const than = () => { x.beginPath(); x.moveTo(-r * .94, -h * .42); x.lineTo(-r * .78, h * .4); x.quadraticCurveTo(0, h * .62, r * .78, h * .4); x.lineTo(r * .94, -h * .42); x.closePath(); };
  than(); x.fillStyle = o.rong ? rgba('#e4f1f8', .82) : rgba('#eef4f6', .92); x.fill();
  if (!o.rong) { x.save(); than(); x.clip(); x.fillStyle = m[0]; x.fillRect(-r, -h * .16, r * 2, h); const rd = rng(7 + (o.i || 0)); for (let i = 0; i < 9; i++) E(x, (rd() - .5) * r * 1.4, -h * .05 + rd() * h * .42, r * (.14 + rd() * .1), r * (.1 + rd() * .07), i % 2 ? m[1] : toi(m[0], .15)); x.restore(); }
  than(); St(x, Math.max(2, r * .055), vien);
  line(x, [[-r * .68, -h * .3], [-r * .56, h * .32]], r * .11, rgba('#ffffff', .65));
  if (!o.mo) { // nap
    R(x, -r * 1.07, -h * .66, r * 2.14, h * .25, h * .1, nap); St(x, Math.max(2, r * .055), vien);
    E(x, 0, -h * .66, r * 1.02, r * .2, sang(nap, .18)); 
    for (const s of [-1, 1]) { R(x, s * r * 1.05 - r * .13, -h * .6, r * .26, h * .34, r * .08, toi(nap, .18)); St(x, Math.max(1.5, r * .04), vien); }
    if (o.nhan !== undefined) bangKeoGhi(x, 0, -h * .53, r * 1.3, r * .4, o.nhan, { rot: -.04 });
  } else { E(x, 0, -h * .42, r * .94, r * .16, rgba('#ffffff', .8)); St(x, Math.max(2, r * .05), vien); }
  x.restore();
}
// nap hop nhin tu tren xuong (bang ten ngay)
function napHop(x, X, Y, r, i, txt, o = {}) {
  const c = ['#d94f3d', '#3f9a66', '#3b7fc4', '#e09a2c'][i % 4];
  x.save(); x.translate(X, Y); x.rotate(o.rot || 0);
  E(x, 5, 9, r * 1.04, r * 1.04, rgba('#1a0d08', .28));
  for (const s of [-1, 1]) { R(x, s * r * .99 - r * .15, -r * .3, r * .3, r * .6, r * .09, toi(c, .2)); St(x, 3, '#4a3434'); }
  E(x, 0, 0, r, r, c); St(x, 4, '#4a3434'); E(x, 0, 0, r * .82, r * .82, sang(c, .16)); E(x, 0, 0, r * .74, r * .74, c);
  x.beginPath(); x.arc(0, 0, r * .9, -2.6, -1.4); x.strokeStyle = rgba('#fff', .6); x.lineWidth = r * .07; x.lineCap = 'round'; x.stroke();
  bangKeoGhi(x, 0, 0, r * 1.75, r * .6, txt, { rot: -.06 + (i % 3) * .04, k: o.k });
  x.restore();
}
// ---------- thung carton: goc (0,0) o giua day ----------
const BIA = '#c08d52', BIA2 = '#a8763f';
function thungGui(x, o = {}) {
  const w = o.w || 260, h = o.h || 200, v = '#6a4526', mo = o.mo || 0, bung = o.bung || 0;
  x.save(); x.translate(o.x || 0, o.y || 0); x.rotate(o.rot || 0);
  if (mo) { x.fillStyle = '#6e4a2a'; x.fillRect(-w / 2, -h - 14, w, 22); 
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * w / 2, -h); x.lineTo(s * (w / 2 + 46 * mo), -h - 30 * mo); x.lineTo(s * (w / 2 + 16 * mo), -h - 58 * mo); x.lineTo(s * w * .12, -h - 30 * mo); x.closePath(); x.fillStyle = sang(BIA, .1); x.fill(); St(x, 5, v); } }
  if (o.trong) o.trong(x, w, h);
  x.fillStyle = lg(x, -w / 2, 0, w / 2, 0, [sang(BIA, .14), BIA, BIA2]); x.fillRect(-w / 2, -h, w, h); x.strokeStyle = v; x.lineWidth = 6; x.strokeRect(-w / 2, -h, w, h);
  if (mo) { R(x, -w / 2 + 8, -h - 20, w - 16, 26, 6, '#f7fbfd'); St(x, 4, '#9fb4c0'); }
  const rd = rng(5); for (let i = 0; i < 70; i++) { x.fillStyle = rgba('#5a3818', .16); x.fillRect(-w / 2 + rd() * w, -h + rd() * h, 2 + rd() * 7, 2); }
  x.fillStyle = rgba('#d9b978', .85); x.fillRect(-22, -h, 44, h * .42); line(x, [[-22, -h], [-22, -h * .58], [-8, -h * .55], [6, -h * .6], [22, -h * .56], [22, -h]], 3, rgba('#8a6a34', .6));
  if (!mo) { x.fillStyle = rgba('#d9b978', .9); x.fillRect(-w / 2, -h - 3, w, 20); }
  if (o.day !== false) { line(x, [[-w / 2 - 2, -h * .5], [w / 2 + 2, -h * .48]], 6, '#d9473a'); line(x, [[w * .2, -h - 2], [w * .2, 0]], 6, '#d9473a'); E(x, w * .2, -h * .49, 9, 9, '#b93328'); line(x, [[w * .2, -h * .49], [w * .2 + 22, -h * .36]], 4, '#d9473a'); }
  bangKeoGhi(x, -w * .2, -h * .72, w * .42, h * .2, o.nhan || 'Gửi con', { rot: -.05 });
  chu(x, '↑↑', -w * .3, -h * .25, 40, { fill: '#6a4526', lw: 0 });
  if (bung) { x.fillStyle = '#3f2814'; x.fillRect(-w / 2 + 8, -26 * bung, w - 16, 28 * bung); for (const s of [-1, 1]) { x.save(); x.translate(s * w / 2, 0); const dx = -s * w * .48 * (1 - bung) + s * w * .16 * bung, dy = w * .46 * bung; x.beginPath(); x.moveTo(0, 0); x.lineTo(-s * w * .46, 0); x.lineTo(-s * w * .46 + dx * .9 + s * w * .22 * bung, dy * .9); x.lineTo(dx * .9, dy); x.closePath(); x.fillStyle = BIA2; x.fill(); St(x, 5, v); x.restore(); } }
  x.restore();
}
function sanTrongNha(g, C, c1, c2, vach) { // san gach trong nha theo may quay, tu chan tuong z=240 ra truoc
  const y0 = proj(C, 0, 0, 240)[1] - 2; g.fillStyle = lg(g, 0, y0, 0, H, [c1, c2]); g.fillRect(0, y0, W, H - y0);
  for (let i = -14; i <= 14; i++) { const a = proj(C, i * 150, 0, 240), b = proj(C, i * 150, 0, -230); line(g, [[a[0], a[1]], [b[0], b[1]]], 3, vach); }
  for (const z of [170, 90, 0, -90, -170]) { const y = proj(C, 0, 0, z)[1]; line(g, [[0, y], [W, y]], 3, vach); }
}
function benXeQue(g, C, t, opt = {}) {
  troi(g, ['#69bdee', '#bfe4f4', '#ffeec6']); may(g, (260 + t * 9) % 1400 - 120, 300, 1.1, 4); may(g, (900 + t * 6) % 1400 - 120, 470, .85, 8);
  layer(g, C, 'benxa', 2200, [-2600, -1300, 2600, 900], x => { doi(x, -230, 90, '#9cc6a0', '#6f9f86', 4, -2600, 2600, .004, 1200); // keo dai xuong duoi mep san, khong ho dai troi
   
    const r = rng(3); for (let i = -13; i < 14; i++) { const px = i * 190 + r() * 60, w = 150 + r() * 60, h = 90 + r() * 50; R(x, px, -h - 50, w, h + 50, 4, ['#f2e2c4', '#f0d0a8', '#dfe6d8'][(i + 13) % 3]); x.beginPath(); x.moveTo(px - 22, -h - 50); x.lineTo(px + w / 2, -h - 125); x.lineTo(px + w + 22, -h - 50); x.closePath(); x.fillStyle = '#c4664a'; x.fill(); R(x, px + w * .38, -95, w * .24, 95, 3, '#7a5a48'); }
    for (let i = -9; i < 10; i++) cayDua(x, i * 270 + 90, -30, 330 + ((i * 7) % 5) * 45, i % 2 ? 60 : -60, 20 + i); }, { blur: 2.2 });
  layer(g, C, 'benmai' + (opt.khongBien ? '|-' : '|+' + (opt.bien || '')), 620, [-1500, -1300, 1500, 100], x => {
    for (const px of [-1050, -350, 350, 1050]) { R(x, px - 14, -640, 28, 640, 6, '#7a8794'); line(x, [[px - 6, -620], [px - 6, -20]], 6, rgba('#fff', .35)); }
    x.beginPath(); x.moveTo(-1500, -640); x.lineTo(1500, -640); x.lineTo(1440, -760); x.lineTo(-1440, -760); x.closePath(); x.fillStyle = '#3f7f86'; x.fill(); St(x, 7, '#24525a');
    for (let i = -28; i < 29; i++) line(x, [[i * 52, -752], [i * 52 + 4, -648]], 7, rgba('#0e3a40', .22));
    if (!opt.khongBien) { R(x, -300, -632, 600, 110, 14, '#fdf3da'); St(x, 7, '#24525a'); } if (!opt.khongBien) chu(x, opt.bien || 'BẾN XE QUÊ NHÀ', 0, -577, 54, { fill: '#c8362c', lw: 0 });
    for (const px of [-620, -480, 500, 660, -900, 900]) { line(x, [[px, -645], [px, -600]], 4, '#5a2a1a'); E(x, px, -555, 40, 48, '#e03a2c'); St(x, 5, '#8a1a14'); for (const d of [-16, 0, 16]) curve(x, px + d, -600, px + d * 2.1, -555, px + d, -510, 3, rgba('#ffd27a', .7)); R(x, px - 18, -610, 36, 12, 4, '#ffcf4a'); R(x, px - 18, -512, 36, 12, 4, '#ffcf4a'); line(x, [[px, -500], [px, -468]], 6, '#ffcf4a'); }
  });
  { const y0 = proj(C, 0, 0, 620)[1] - 2; g.fillStyle = lg(g, 0, y0, 0, y0 + 700, ['#c9c3b8', '#a49d94']); g.fillRect(0, y0, W, H - y0); line(g, [[0, y0 + 5], [W, y0 + 5]], 8, '#8d867e'); }
  layer(g, C, 'bensan', 0, [-1600, -6, 1600, 150], x => { for (let i = -16; i < 17; i++) line(x, [[i * 110, 12], [i * 130, 140]], 3, rgba('#4a4448', .2)); for (const y of [22, 62, 122]) line(x, [[-1600, y], [1600, y]], 3, rgba('#4a4448', .16)); const r = rng(9); for (let i = 0; i < 60; i++) E(x, -1500 + r() * 3000, 14 + r() * 125, 5 + r() * 6, 3, ['#e8c32a', '#c8362c', '#8a8280'][i % 3]); });
}
function gheCho(x) { for (const px of [-230, -10, 210]) { line(x, [[px, -88], [px - 8, 0]], 12, '#4a5660'); line(x, [[px + 14, -88], [px + 22, 0]], 12, '#4a5660'); }
  for (let i = 0; i < 4; i++) { R(x, -250 + i * 126, -236, 112, 120, 22, '#2f8f86'); St(x, 5, '#1d5a56'); R(x, -250 + i * 126, -108, 112, 30, 12, '#3aa79c'); St(x, 5, '#1d5a56'); } }
function chauMai(x, s = 1) { R(x, -44 * s, -70 * s, 88 * s, 70 * s, 12, '#a8503a'); St(x, 5, '#5a2418'); const r = rng(12); line(x, [[0, -60 * s], [-6 * s, -170 * s], [10 * s, -260 * s]], 12 * s, '#6a4430'); for (let i = 0; i < 12; i++) { const px = (r() - .5) * 190 * s, py = -(110 + r() * 180) * s; curve(x, 0, -150 * s, px * .5, py - 10, px, py, 5 * s, '#6a4430'); for (let k = 0; k < 4; k++) { const qx = px + (r() - .5) * 46 * s, qy = py + (r() - .5) * 40 * s; for (let a = 0; a < 5; a++) E(x, qx + Math.cos(a * 1.256) * 8 * s, qy + Math.sin(a * 1.256) * 8 * s, 7 * s, 7 * s, '#ffd21f'); E(x, qx, qy, 4 * s, 4 * s, '#d9711f'); } } }
function tuLanhMini(x, mo = 0) {
  if (mo === 2) { tuLanhMini(x, 1); R(x, -96, -318, 192, 100, 8, '#bfe2f0'); R(x, -96, -196, 192, 180, 8, '#dff2fa'); for (const y of [-135, -75]) line(x, [[-92, y], [92, y]], 6, '#8c9aa2'); glow(x, 0, -150, 260, '#cfeeff', .55); return; } // tu lanh mini co ngan da o tren
  R(x, -110, -330, 220, 330, 18, '#e9eef0'); St(x, 7, '#5a6a72'); line(x, [[-110, -205], [110, -205]], 7, '#5a6a72'); R(x, 66, -185, 16, 90, 8, '#8c9aa2');
  if (mo) { R(x, -96, -318, 192, 100, 8, '#bfe2f0'); for (let i = 0; i < 4; i++) hopCom(x, -66 + i * 44, -250, 21, { i }); x.beginPath(); x.moveTo(-110, -330); x.lineTo(-210, -350); x.lineTo(-210, -222); x.lineTo(-110, -205); x.closePath(); x.fillStyle = '#d5dee2'; x.fill(); St(x, 6, '#5a6a72'); glow(x, 0, -268, 120, '#cfeeff', .5); }
  else R(x, 66, -295, 16, 60, 8, '#8c9aa2');
}
function quatCay(x, t) { line(x, [[0, -10], [0, -190]], 16, '#6a7680'); E(x, 0, -6, 60, 14, '#6a7680'); E(x, 0, -250, 78, 78, rgba('#cfe0e8', .35)); for (let i = 0; i < 3; i++) { x.save(); x.translate(0, -250); x.rotate(t * 13 + i * 2.094); E(x, 0, -36, 20, 38, '#6fc0d4'); x.restore(); } E(x, 0, -250, 18, 18, '#3a6a7a'); x.beginPath(); x.arc(0, -250, 80, 0, TAU); x.strokeStyle = '#6a7680'; x.lineWidth = 7; x.stroke(); for (let a = 0; a < 10; a++) line(x, [[0, -250], [Math.cos(a * .628) * 80, -250 + Math.sin(a * .628) * 80]], 2, rgba('#5a666e', .7)); }
Object.assign(M, { bangKeoGhi, hopCom, napHop, thungGui, sanTrongNha, benXeQue, gheCho, chauMai, tuLanhMini, quatCay });
})();

// ---------- oc, ho, nha xua, ngua, sao la, dao  (nguon: lo 2027-01-02, src/chung.js) ----------
(() => {
const TG = (g, C, fn) => at(g, C, 0, 0, 0, x => fn(x)); // ve theo toa do the gioi
// dua co ba la
function duaCay(g, x, y, h, lean, seed, t, o = {}) {
  const r = rng(seed), tx = x + lean, ty = y - h; g.beginPath(); g.moveTo(x - 24, y); g.quadraticCurveTo(x - 8 + lean * .1, y - h * .55, tx - 12, ty); g.lineTo(tx + 12, ty); g.quadraticCurveTo(x + 22 + lean * .16, y - h * .55, x + 26, y); g.closePath(); g.fillStyle = lg(g, x - 30, 0, x + 30, 0, ['#6d4c38', '#a67c58', '#5c4030']); g.fill();
  for (let i = 1; i < 16; i++) { const k = i / 16, q = 1 - k, px = q * q * x + 2 * q * k * (x + lean * .12) + k * k * tx, py = y - h * k; curve(g, px - 20 + k * 9, py, px, py + 10, px + 20 - k * 9, py, 4, 'rgba(50,28,18,.5)'); }
  const sw = Math.sin(t * 1.3 + seed) * .06;
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * .62 + (r() - .5) * .2 + sw, L = h * (.42 + r() * .12), ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .6 + L * .42 * Math.abs(Math.cos(a)), mx = tx + Math.cos(a) * L * .55, my = ty + Math.sin(a) * L * .75 - L * .12, col = o.col || (i % 2 ? '#2f8a4e' : '#46a85a');
    for (let j = 1; j < 15; j++) { const k = j / 15, q = 1 - k, px = q * q * tx + 2 * q * k * mx + k * k * ex, py = q * q * ty + 2 * q * k * my + k * k * ey, ll = L * .22 * Math.sin(Math.PI * (k * .85 + .1)), dx = 2 * q * (mx - tx) + 2 * k * (ex - mx), dy = 2 * q * (my - ty) + 2 * k * (ey - my), an = Math.atan2(dy, dx); for (const sd of [-1, 1]) { const b = an + sd * 1.0; curve(g, px, py, px + Math.cos(b) * ll * .6, py + Math.sin(b) * ll * .6, px + Math.cos(b) * ll, py + Math.sin(b) * ll + ll * .35, 7, col); } }
    curve(g, tx, ty, mx, my, ex, ey, 7, '#7da34a'); }
  E(g, tx - 14, ty + 14, 20, 24, '#7a5a30'); E(g, tx + 16, ty + 16, 19, 23, '#8a6a38');
}
// bui co
function coBui(g, x, y, s, col, t, seed = 1) { const r = rng(seed); for (let i = 0; i < 9; i++) { const dx = (i - 4) * 8 * s + (r() - .5) * 8, hh = (34 + r() * 40) * s, w = Math.sin(t * 1.7 + i + seed) * 5 * s; curve(g, x + dx * .5, y, x + dx, y - hh * .6, x + dx * 1.6 + w, y - hh, (4 + r() * 3) * s, col); } }
// da (hon da co mat sang toi)
function tang(g, x, y, rx, ry, seed, col) { const r = rng(seed), p = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, k = .82 + r() * .26; p.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } P(g, p, col); P(g, [p[6], p[7], p[8], p[9], [x, y - ry * .15]], sang(col, .16)); P(g, [p[1], p[2], p[3], [x, y + ry * .2]], toi(col, .18)); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); St(g, 5, toi(col, .45)); }
const VIEN = '#3a2418';
// vien dong: path -> to mau + vien
const PD = (g, d, fill, lw = 5, vien = VIEN) => { const p = new Path2D(d); g.fillStyle = fill; g.fill(p); if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = vien; g.stroke(p); } return p; };
// vo oc xoan: goc (0,0) o day vo; mieng vo huong sang phai; rong ~260*s
function voOc(g, x, y, s, seed = 1, rot = 0, o = {}) {
  const pal = [['#e9b98a', '#c4784e', '#f7dcb8'], ['#d9c2a0', '#9a6b52', '#efe2c8'], ['#f0a878', '#c0603e', '#ffd2ae'], ['#c9b0c8', '#86628a', '#e8d8e8'], ['#e6cf7a', '#b08a34', '#f8e8ae'], ['#a9c0b0', '#5f8574', '#d4e6da']];
  const [c, d, l] = o.col || pal[seed % pal.length];
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (!o.khongBong) E(g, -6, 2, 140, 16, 'rgba(70,40,20,.28)');
  // cac vong xoan (dinh o phia tren ben trai)
  const vong = [[-132, -176, 20, 18], [-112, -160, 34, 30], [-84, -140, 54, 46], [-46, -112, 80, 70]];
  for (const [vx, vy, rx, ry] of vong) {
    g.beginPath(); g.ellipse(vx, vy, rx, ry, -.5, 0, TAU); g.fillStyle = rg(g, vx - rx * .3, vy - ry * .4, 3, rx * 1.4, [[0, l], [.55, c], [1, d]]); g.fill(); g.lineWidth = 5; g.strokeStyle = VIEN; g.stroke();
    g.beginPath(); g.ellipse(vx + rx * .06, vy + ry * .1, rx * .7, ry * .68, -.5, Math.PI * 1.05, Math.PI * 1.95); St(g, 4, toi(c, .22));
  }
  // vong than lon
  const than = new Path2D('M-112 -62 C-112 -142 -40 -170 24 -158 C96 -146 132 -96 128 -50 C126 -14 98 0 56 0 C14 0 -30 -2 -64 -10 C-96 -18 -112 -36 -112 -62Z');
  g.fillStyle = rg(g, -20, -128, 8, 190, [[0, l], [.45, c], [1, d]]); g.fill(than); g.lineWidth = 6; g.strokeStyle = VIEN; g.stroke(than);
  g.save(); g.clip(than);
  for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(-52, -96, 52 + i * 30, 44 + i * 25, -.35, -.75, 1.85); St(g, i % 2 ? 9 : 4, rgba(d, i % 2 ? .45 : .8)); }
  const r = rng(seed * 7 + 3); for (let i = 0; i < 50; i++) E(g, -100 + r() * 220, -150 + r() * 140, 2 + r() * 3.4, 2 + r() * 2.6, r() > .5 ? rgba(d, .55) : rgba('#fff6e0', .5));
  curve(g, -86, -104, -30, -150, 50, -138, 10, 'rgba(255,250,235,.5)');
  g.restore();
  // mieng vo
  g.beginPath(); g.ellipse(82, -48, 46, 50, .25, 0, TAU); g.fillStyle = l; g.fill(); g.lineWidth = 5; g.strokeStyle = VIEN; g.stroke();
  g.beginPath(); g.ellipse(86, -46, 33, 39, .25, 0, TAU); g.fillStyle = rg(g, 74, -52, 4, 44, [[0, '#2c140e'], [.7, '#5a2c1e'], [1, '#a8603e']]); g.fill();
  if (o.nut) line(g, [[-40, -150], [-22, -122], [-38, -104], [-18, -84]], 4, VIEN);
  g.restore();
}
// than truoc oc muon hon (dau, cang, chan, mat cuong): goc o mieng vo tren mat dat; quay phai
function ocThan(g, x, y, s, t, o = {}) {
  const w = o.di ? t * 13 : 0, ra = o.ra ?? 1, ph = o.ph || 0, col = o.col || '#c7563c', dam = toi(col, .3), tim = o.tim || '#8a4a86';
  g.save(); g.translate(x, y); g.scale(s, s);
  const chan = (hx, hy, kx, ky, fx, fy, lw, mau) => { line(g, [[hx, hy], [kx, ky], [fx, fy]], lw + 7, VIEN); line(g, [[hx, hy], [kx, ky]], lw, mau); line(g, [[kx, ky], [fx, fy]], lw * .72, mau); E(g, kx, ky, lw * .42, lw * .42, sang(mau, .18)); };
  const nhip = k => [Math.sin(w + k + ph) * 12, Math.max(0, Math.cos(w + k + ph)) * -14];
  // chan xa
  for (let i = 0; i < 2; i++) { const [dx, dy] = nhip(i * 2.6 + 1.3); chan(22 + i * 14, -46, 70 + i * 40 + dx, -82 + dy, 88 + i * 52 + dx * 1.6, -2 + dy, 12, dam); }
  // than mem lo ra
  if (o.tran) { PD(g, 'M20 -66 C-30 -84 -96 -66 -100 -34 C-102 -8 -70 -2 -58 -18 C-48 -30 -62 -40 -72 -32 C-62 -54 -20 -40 14 -30Z', '#d9a6a0'); for (let i = 0; i < 4; i++) curve(g, -20 - i * 18, -68 + i * 4, -30 - i * 18, -50 + i * 4, -22 - i * 18, -36, 3, 'rgba(120,60,60,.6)'); }
  // dau + giap
  PD(g, 'M-6 -30 C-10 -84 44 -104 78 -82 C96 -70 100 -44 84 -30 C60 -14 14 -14 -6 -30Z', rg(g, 34, -82, 4, 80, [[0, sang(col, .24)], [1, col]]));
  curve(g, 14, -78, 40, -92, 66, -78, 4, rgba('#fff', .4)); for (let i = 0; i < 6; i++) E(g, 12 + i * 12, -50 + (i % 2) * 12, 3, 3, dam);
  // mat cuong dai
  const m = o.mat || 0, lac = Math.sin(t * 2.3 + ph) * 4;
  for (const [i, ex] of [[0, 48], [1, 78]]) { const tx = ex + 22 + i * 10 + lac + m * 10, ty = (-150 + i * 8) * ra + (1 - ra) * -70 + Math.sin(t * 3 + i + ph) * 3; line(g, [[ex, -78], [tx, ty]], 17, VIEN); line(g, [[ex, -78], [tx, ty]], 10, '#e0805a'); E(g, tx, ty, 13, 17, '#fff6ea', .3); St(g, 4, VIEN); const nh = o.nham || (Math.sin(t * 1.7 + ph * 3) > .98 ? 1 : 0); if (nh) line(g, [[tx - 10, ty], [tx + 10, ty]], 5, VIEN); else { E(g, tx + 3 + (o.nhin || 0), ty + (o.nhinY || 0), 7.5, 10, '#1c1020'); E(g, tx + (o.nhin || 0), ty - 5, 2.6, 2.6, '#fff'); }
    if (o.gian) line(g, [[tx - 16, ty - 28 + i * 8], [tx + 12, ty - 18 - i * 4]], 6, VIEN);
    if (o.lo) line(g, [[tx - 14, ty - 22 - i * 6], [tx + 14, ty - 30 + i * 8]], 5, VIEN); }
  // rau
  curve(g, 88, -66, 140, -120 + lac * 3, 176, -100 + Math.sin(t * 5 + ph) * 10, 4, '#e8934a'); curve(g, 90, -58, 150, -70, 182, -42 + Math.sin(t * 4 + ph) * 8, 3, '#e8934a');
  // mieng
  if (o.cuoi) curve(g, 68, -44, 80, -34, 92, -46, 5, VIEN); else line(g, [[74, -40], [90, -42]], 5, VIEN);
  // chan gan
  for (let i = 0; i < 2; i++) { const [dx, dy] = nhip(i * 2.6); chan(40 + i * 10, -34, 92 + i * 44 + dx, -60 + dy, 112 + i * 56 + dx * 1.6, 2 + dy, 14, col); }
  // cang: cang trai to mau tim
  const giu = o.cang || 0, cy = -30 - 40 * giu + Math.sin(t * 2 + ph) * 2;
  chan(24, -36, 52, -6, 82, cy, 17, col);
  g.save(); g.translate(86, cy); g.rotate(-.15 - giu * .5);
  PD(g, 'M-10 -22 C14 -40 62 -34 74 -12 C58 -12 40 -10 30 -4 C44 0 60 2 72 8 C56 28 12 28 -8 14 C-20 4 -20 -12 -10 -22Z', rg(g, 16, -20, 4, 60, [[0, sang(tim, .28)], [1, tim]]));
  for (let i = 0; i < 4; i++) E(g, 4 + i * 12, -18 + i * 2, 3, 3, sang(tim, .4));
  g.restore();
  g.restore();
}
// oc muon hon tron ven: vo + than
function ocMuon(g, x, y, s, t, o = {}) {
  const b = o.di ? Math.abs(Math.sin(t * 13 + (o.ph || 0))) * -6 : Math.sin(t * 2 + (o.ph || 0)) * 1.5;
  g.save(); g.translate(x, y); if (o.quay) g.scale(-1, 1);
  if (o.chui) { // chui tron vao vo: chi thay mat thap tho
    voOc(g, 0, b * s, o.vs || s, o.vo || 1, o.rot || 0);
    const vs = o.vs || s, mx = 88 * vs, my = (b * s) - 46 * vs;
    for (const i of [0, 1]) { const ex = mx - 6 * vs + i * 24 * vs, ey = my - 6 * vs + Math.sin(t * 3 + i) * 2; E(g, ex, ey, 11 * s, 14 * s, '#fff6ea'); St(g, 3, VIEN); E(g, ex + 2 * s + (o.nhin || 0) * s, ey + (o.nhinY || 0) * s, 6 * s, 8 * s, '#1c1020'); E(g, ex, ey - 4 * s, 2 * s, 2 * s, '#fff'); }
  } else {
    if (!o.khongVo) voOc(g, 0, b * s, o.vs || s, o.vo || 1, (o.rot || 0) + (o.di ? Math.sin(t * 13 + (o.ph || 0)) * .025 : 0));
    else E(g, 20 * s, 2, 100 * s, 14 * s, 'rgba(70,40,20,.28)');
    ocThan(g, 62 * (o.vs || s), b * s * .6 + (o.nhay || 0), s, t, { ...o, tran: o.khongVo });
  }
  g.restore();
}
// bai cat nhin thap: troi, bien co song, cat co gon, vo so. toa do man hinh (k = lop thi sai)
function baiBien(g, C, t, o = {}) {
  const hoang = o.hoang, mt = o.mt ?? 780;
  g.fillStyle = lg(g, 0, 0, 0, 900, hoang ? ['#6c5aa8', '#f0907a', '#ffd08a'] : ['#4fb4ee', '#a8e0f6', '#fff1cc']); g.fillRect(-10, -10, W + 20, 960);
  PB(g, C, .12, x => { glow(x, mt, hoang ? 640 : 300, 300, '#fff2b0', .6); E(x, mt, hoang ? 640 : 300, 62, 62, '#fff6c8'); for (let i = 0; i < 4; i++) may(x, ((i * 420 + t * 9 * (1 + i % 2)) % 1700) - 300, 250 + i * 90 % 260, .8 + (i % 3) * .25, i + 2); });
  PB(g, C, .3, x => {
    x.fillStyle = lg(x, 0, 640, 0, 900, hoang ? ['#6a62a8', '#d98a86'] : ['#1e7fc0', '#5fd0d0']); x.fillRect(-900, 660, 2900, 300);
    // dao xa co dua
    PD(x, 'M60 664 C130 622 250 618 330 664Z', hoang ? '#574a78' : '#3f8a6c', 0); for (const [px, h] of [[150, 90], [200, 120], [246, 84]]) duaCay(x, px, 645, h, (px - 200) * .4, px, t, { col: hoang ? '#4c3f6a' : '#2f7a55' });
    for (let j = 0; j < 7; j++) for (let i = 0; i < 16; i++) { const yy = 682 + j * j * 4.4 + j * 8, xx = ((i * 190 + hash(i + j * 17) * 160 + t * (12 + j * 7)) % 2900) - 900; curve(x, xx, yy, xx + 22 + j * 5, yy - 5 - j, xx + 46 + j * 10, yy, 2 + j * .6, rgba('#ffffff', .35 + .3 * Math.sin(t * 2 + i + j))); }
    if (hoang) for (let i = 0; i < 12; i++) R(x, mt - 90 + hash(i) * 120 + Math.sin(t * 3 + i) * 12, 676 + i * 17, 70 - i * 3, 5, 3, rgba('#ffe2a0', .75));
  });
  // bot song + cat
  PB(g, C, .55, x => {
    const ebb = Math.sin(t * 1.1) * 14;
    const mep = yy => { x.beginPath(); x.moveTo(-1000, yy); for (let i = -1000; i <= 2100; i += 100) x.quadraticCurveTo(i + 50, yy + 26 * Math.sin(i * .013 + t), i + 100, yy + 8 * Math.sin(i * .007)); x.lineTo(2100, 2600); x.lineTo(-1000, 2600); x.closePath(); };
    mep(862 + ebb); x.fillStyle = '#f6fbf8'; x.fill(); mep(888 + ebb); x.fillStyle = hoang ? '#b8846a' : '#c9a878'; x.fill(); mep(916 + ebb * .4);
    x.fillStyle = lg(x, 0, 900, 0, 1900, hoang ? ['#e0a478', '#c98660', '#9a5c48'] : ['#f6dda4', '#eec684', '#cf9c62']); x.fill();
  });
}
// cat can canh trong toa do the gioi (mat dat y=0 keo xuong)
function catGan(g, t, x0, x1, seed = 3, o = {}) {
  const r = rng(seed);
  for (let i = 0; i < (o.n || 520); i++) { const px = lerp(x0, x1, r()), py = -70 + Math.pow(r(), 1.3) * 620, sz = 2 + r() * 4 + Math.max(0, py) * .008; E(g, px, py, sz, sz * .55, ['rgba(255,244,210,.8)', 'rgba(150,100,60,.4)', 'rgba(255,255,255,.6)', 'rgba(190,130,90,.45)'][i % 4]); }
  for (let i = 0; i < 26; i++) { const px = lerp(x0, x1, r()), py = (i % 2 ? 60 : -55) + r() * (i % 2 ? 420 : 20); curve(g, px - 60, py, px, py - 9, px + 60, py, 4, 'rgba(160,108,66,.35)'); }
  for (let i = 0; i < (o.so ?? 11); i++) { const px = lerp(x0, x1, r()), py = 55 + r() * 460, k = .5 + r() * .7; if (i % 3 === 0) voOc(g, px, py, .17 * k, i + 1, r() - .5); else if (i % 3 === 1) { g.save(); g.translate(px, py); g.rotate(r() - .5); g.scale(k, k); PD(g, 'M-22 6 C-24 -20 24 -20 22 6 L0 12Z', '#f3d3c0', 3, '#9a6a54'); for (let j = -2; j <= 2; j++) line(g, [[0, 10], [j * 9, -10]], 2, '#c98e76'); g.restore(); } else tang(g, px, py, 16 * k, 9 * k, i, '#b8a894'); }
}
// dong ho mat troi nho / mui ten
function muiTenTo(g, x0, y0, x1, y1, k, col = '#ff5a3c', lw = 20, cong = -120) { if (k <= 0) return; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + cong, P_ = q => [(1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * mx + q * q * x1, (1 - q) * (1 - q) * y0 + 2 * (1 - q) * q * my + q * q * y1]; const pts = []; for (let i = 0; i <= 24; i++) pts.push(P_(i / 24 * k)); line(g, pts, lw + 10, '#2a1a34'); line(g, pts, lw, col); const [ax, ay] = P_(k), [bx, by] = P_(Math.max(0, k - .06)), an = Math.atan2(ay - by, ax - bx); g.save(); g.translate(ax, ay); g.rotate(an); P(g, [[34, 0], [-14, -30], [-14, 30]], col); g.beginPath(); g.moveTo(34, 0); g.lineTo(-14, -30); g.lineTo(-14, 30); g.closePath(); St(g, 7, '#2a1a34'); g.restore(); }
// lop nen theo toa do man hinh, thi sai k (camera nhin quanh y = -250)
const PB = (g, C, k, fn) => { const z = 1 + (C.z - 1.2) * k * .6; g.save(); g.translate(540, 900); g.scale(Math.max(1, z), Math.max(1, z)); g.translate(-540 - C.x * k * .6, -900 - (C.y + 250) * k * .6); fn(g); g.restore(); };
// rau muong bien (bien bo): day la hai thuy, hoa tim; goc man hinh tien canh
function rauMuongBien(g, x, y, s, t, seed = 1, o = {}) { const r = rng(seed); g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < 4; i++) curve(g, -40 + i * 30, 120, -120 + i * 90 + r() * 40, -20, -170 + i * 120, -40 - r() * 70, 12, '#8a6a3a');
  for (let i = 0; i < 12; i++) { const px = -180 + r() * 360, py = -100 + r() * 130, a = (r() - .5) * 1.4 + Math.sin(t * 1.5 + i) * .05; g.save(); g.translate(px, py); g.rotate(a); PD(g, 'M0 34 C-56 26 -64 -34 -26 -40 C-12 -42 -4 -30 0 -20 C4 -30 12 -42 26 -40 C64 -34 56 26 0 34Z', i % 2 ? '#3f9a52' : '#57b25c', 4, '#1f5a30'); line(g, [[0, 30], [0, -18]], 3, 'rgba(230,255,200,.6)'); g.restore(); }
  for (let i = 0; i < 3; i++) { const px = -110 + i * 105 + r() * 30, py = -110 - r() * 40 + Math.sin(t * 2 + i) * 4; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; E(g, px + Math.cos(a) * 20, py + Math.sin(a) * 18, 19, 17, '#c25ac0'); } E(g, px, py, 16, 15, '#e28ae0'); E(g, px, py, 7, 7, '#7a2a80'); }
  g.restore(); }
// ---- ho, gian khoan, sa lan, tau keo, cay bach (cypress) co reu Tay Ban Nha, co trang ----
function cayBach(g, x, y, h, seed, t, o = {}) {
  const r = rng(seed), w = h * .1;
  PD(g, `M${x - w * 2.2} ${y} C ${x - w * .7} ${y - h * .08} ${x - w * .6} ${y - h * .3} ${x - w * .35} ${y - h * .78} L ${x + w * .35} ${y - h * .78} C ${x + w * .6} ${y - h * .3} ${x + w * .7} ${y - h * .08} ${x + w * 2.2} ${y}Z`, o.than || '#8a6a58', 4, '#4a3228');
  for (let i = -2; i <= 2; i++) curve(g, x + i * w * .3, y - h * .75, x + i * w * .5, y - h * .3, x + i * w * .85, y - 4, 4, 'rgba(60,40,28,.5)');
  for (const [bx, by] of [[-1.9, -.04], [2.1, -.02], [-2.9, 0]]) PD(g, `M${x + bx * w - 9} ${y + 4} Q ${x + bx * w} ${y - 40} ${x + bx * w + 9} ${y + 4}Z`, '#7a5a48', 3, '#4a3228'); // re tho
  const sw = Math.sin(t * 1.1 + seed) * 5, mau = o.la || ['#3f7a52', '#589a60', '#2f6446'];
  for (let i = 0; i < 12; i++) { const k = r(), px = x + (r() - .5) * h * .62 * (1 - k * .55) + sw * k, py = y - h * (.68 + k * .34); E(g, px, py, h * .13 * (1.1 - k * .5), h * .052, mau[i % 3]); for (let j = 0; j < 6; j++) E(g, px + (r() - .5) * h * .2, py + (r() - .5) * h * .06, h * .022, h * .012, mau[(i + 1) % 3]); }
  for (let i = 0; i < 11; i++) { const px = x + (r() - .5) * h * .5, py = y - h * (.66 + r() * .2), L = h * (.07 + r() * .12); for (let j = 0; j < 3; j++) curve(g, px + j * 5, py, px + j * 5 + sw * 1.4 + (r() - .5) * 14, py + L * .5, px + j * 4 + sw * 2, py + L * (.7 + r() * .3), 3.2, j % 2 ? '#aab8a0' : '#c3cdb4'); }
}
function coTrang(g, x, y, s, t, o = {}) { // dien diem / co: bay hoac dung
  g.save(); g.translate(x, y); g.scale(s * (o.face || 1), s); const f = o.bay ? Math.sin(t * 7 + (o.ph || 0)) : 0;
  if (!o.bay) { line(g, [[-4, 0], [-8, -44], [0, -70]], 6, '#3a2a1a'); line(g, [[14, 0], [12, -44], [8, -70]], 6, '#3a2a1a'); }
  if (o.bay) { PD(g, `M-10 -84 C-40 ${-130 - f * 50} -90 ${-130 - f * 70} -124 ${-100 - f * 70} C-90 -90 -50 -80 -30 -70Z`, '#e8eef4', 3, '#6a7080'); line(g, [[-40, -76], [-96, -58]], 5, '#3a2a1a'); }
  PD(g, 'M-42 -86 C-30 -112 30 -112 40 -86 C30 -66 -10 -62 -42 -86Z', '#fdfdf8', 4, '#6a7080');
  curve(g, 30, -90, 66, -96, 44, -134, 14, '#6a7080'); curve(g, 30, -90, 66, -96, 44, -134, 9, '#fdfdf8'); E(g, 48, -138, 16, 11, '#fdfdf8'); P(g, [[60, -142], [104, -132], [60, -132]], '#e8a93a'); E(g, 52, -140, 3, 3, '#222');
  if (o.bay) PD(g, `M-6 -88 C-10 ${-150 - f * 40} 30 ${-180 - f * 70} 80 ${-150 - f * 80} C44 -130 30 -104 24 -86Z`, '#fdfdf8', 3, '#6a7080');
  g.restore();
}
function gianKhoan(g, x, y, s, t, o = {}) { // thap khoan tren phao; (x,y) mat nuoc
  g.save(); g.translate(x, y); g.rotate(o.nghieng || 0); g.scale(s, s);
  PD(g, 'M-240 -20 L240 -20 L208 46 L-208 46Z', '#6a7684', 6, '#2a323c'); R(g, -240, -38, 480, 22, 4, '#d9a23a'); St(g, 5, '#6a4a10'); for (let i = -200; i <= 200; i += 58) E(g, i, 14, 8, 8, '#3a444e');
  R(g, 96, -108, 118, 72, 8, '#c8553d'); St(g, 5, '#5a1f14'); R(g, 112, -94, 34, 30, 4, '#bfe4f4'); R(g, 162, -94, 34, 30, 4, '#bfe4f4'); P(g, [[88, -108], [155, -134], [222, -108]], '#8a3a2a');
  const H_ = 430; for (const sd of [-1, 1]) line(g, [[sd * 84, -38], [sd * 24, -H_]], 14, '#3a444e'); for (const sd of [-1, 1]) line(g, [[sd * 84, -38], [sd * 24, -H_]], 7, '#aab8c6');
  for (let i = 0; i < 7; i++) { const k0 = i / 7, k1 = (i + 1) / 7, w0 = lerp(84, 24, k0), w1 = lerp(84, 24, k1), y0 = lerp(-38, -H_, k0), y1 = lerp(-38, -H_, k1); line(g, [[-w0, y0], [w1, y1]], 5, '#8090a0'); line(g, [[w0, y0], [-w1, y1]], 5, '#8090a0'); line(g, [[-w1, y1], [w1, y1]], 6, '#8090a0'); }
  R(g, -34, -H_ - 28, 68, 28, 6, '#d2402f'); St(g, 4, '#5a1f14'); line(g, [[0, -H_ - 28], [0, -H_ - 70]], 4, '#3a444e'); P(g, [[0, -H_ - 70], [34, -H_ - 60], [0, -H_ - 50]], '#ffd84a');
  const my = -120 - 40 * (o.quay ? Math.abs(Math.sin(t * 3)) : 0); line(g, [[0, -H_], [0, my]], 3, '#222'); R(g, -18, my, 36, 52, 6, '#e8b33a'); St(g, 4, '#6a4a10'); line(g, [[0, my + 52], [0, 60]], 10, '#555f6a'); if (o.quay) for (let i = 0; i < 4; i++) line(g, [[-6, ((t * 140 + i * 22) % 90) - 38], [6, ((t * 140 + i * 22) % 90) - 30]], 3, '#ffd');
  g.restore();
}
function saLan(g, x, y, s, rot, o = {}) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); PD(g, 'M-130 -34 L130 -34 L104 30 L-104 30Z', o.col || '#9a5a44', 6, '#3a1c10'); R(g, -130, -46, 260, 14, 4, '#6a7684'); for (let i = -90; i <= 90; i += 45) line(g, [[i, -30], [i, 24]], 4, 'rgba(40,16,8,.45)'); for (let i = 0; i < 3; i++) PD(g, `M${-100 + i * 72} -46 q 30 ${-36 - i * 6} 62 0Z`, ['#c9b48a', '#a8927a', '#d8c49a'][i], 4, '#5a4a30'); g.restore(); }
function tauKeo(g, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); PD(g, 'M-120 -30 L90 -30 C130 -30 150 -12 156 -4 L110 34 L-104 34Z', '#2f5a8a', 6, '#12223c'); R(g, -80, -96, 110, 66, 10, '#f4efe0'); St(g, 5, '#3a2a1a'); for (const i of [0, 1, 2]) R(g, -68 + i * 32, -82, 22, 22, 4, '#7fc0e0'); R(g, -46, -132, 34, 38, 4, '#d2402f'); St(g, 5, '#5a1f14'); for (let i = 0; i < 4; i++) E(g, -74 + i * 56, 16, 13, 13, '#333'); g.restore(); }
function xoayNuoc(g, cx, cy, rx, ry, t, o = {}) { // xoay nuoc nhin xeo: dia xoan
  g.save(); g.translate(cx, cy);
  E(g, 0, 0, rx, ry, o.nen || '#1f6f88'); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.clip();
  for (let a = 0; a < 7; a++) { const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40, th = a * TAU / 7 + k * 5.2 - t * 2.6, r = 1.02 - k * .96; pts.push([Math.cos(th) * rx * r, Math.sin(th) * ry * r + k * ry * .18]); } line(g, pts, 13, a % 2 ? 'rgba(190,240,245,.75)' : 'rgba(16,66,92,.65)'); }
  E(g, 0, ry * .2, rx * .17, ry * .19, '#0a2a3c'); E(g, 0, ry * .24, rx * .09, ry * .11, '#041620');
  g.restore(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); St(g, 8, 'rgba(230,250,255,.8)');
}
function muiKhoanHoa(g, x, y, t) { P(g, [[x - 20, y], [x + 20, y], [x + 12, y + 30], [x, y + 58], [x - 12, y + 30]], '#b8c2cc'); g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + 20, y); g.lineTo(x + 12, y + 30); g.lineTo(x, y + 58); g.lineTo(x - 12, y + 30); g.closePath(); St(g, 5, '#333c46'); for (let i = 0; i < 3; i++) line(g, [[x - 16 + ((t * 60 + i * 12) % 14), y + 8 + i * 13], [x + 12, y + 16 + i * 12]], 4, '#5a6672'); }
// luc binh va co lac tien canh (goc man hinh duoi)
function lucBinh(g, x, y, s, t, seed = 1) { const r = rng(seed); g.save(); g.translate(x, y + Math.sin(t * 1.6 + seed) * 7); g.scale(s, s); E(g, 0, 60, 230, 40, 'rgba(8,40,56,.3)'); for (let i = 0; i < 13; i++) { const px = -170 + r() * 340, py = -10 + r() * 60; curve(g, px, py + 50, px + (r() - .5) * 20, py + 20, px, py, 12, '#4a8a46'); g.save(); g.translate(px, py); g.rotate((r() - .5) * .9); PD(g, 'M0 14 C-46 8 -40 -42 0 -40 C40 -42 46 8 0 14Z', i % 2 ? '#3f9a52' : '#5cb860', 4, '#1f5a30'); line(g, [[0, 10], [0, -30]], 3, 'rgba(220,255,200,.55)'); g.restore(); }
  for (const [px, py] of [[-70, -80], [80, -55]]) { line(g, [[px, 30], [px, py]], 8, '#5a9a4a'); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; E(g, px + Math.cos(a) * 24, py + Math.sin(a) * 20 - 6, 18, 15, '#a98ae0'); } E(g, px, py - 6, 10, 9, '#ffe06a'); } g.restore(); }
function lau(g, x, y, s, t, seed = 1) { const r = rng(seed); g.save(); g.translate(x, y); g.scale(s, s); for (let i = 0; i < 12; i++) { const dx = -90 + r() * 180, h = 180 + r() * 220, w = Math.sin(t * 1.4 + i + seed) * 12; curve(g, dx, 60, dx + (r() - .5) * 40, -h * .6, dx + (r() - .5) * 90 + w, -h, 9 + r() * 5, i % 2 ? '#4f8a44' : '#3a6e3a'); if (i % 4 === 0) E(g, dx + w, -h - 6, 11, 40, '#8a5a34'); } g.restore(); }
// ---- nha thap nien 1930-1950: giay dan tuong hoa, lo suoi than, cuc bot, hop bot mau, ti vi, dien thoai ban ----
function giayHoa(g, x0, y0, w, h, seed = 2, o = {}) {
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  g.fillStyle = o.nen || '#f3e3c3'; g.fillRect(x0, y0, w, h);
  for (let x = x0; x < x0 + w + 140; x += 140) { g.fillStyle = 'rgba(190,150,110,.18)'; g.fillRect(x, y0, 34, h); line(g, [[x + 52, y0], [x + 52, y0 + h]], 3, 'rgba(150,110,80,.25)'); }
  for (let j = 0; j * 130 < h + 130; j++) for (let i = 0; i * 140 < w + 140; i++) { const px = x0 + i * 140 + 95 + (j % 2) * 6, py = y0 + j * 130 + (i % 2) * 65 + 20;
    curve(g, px - 20, py + 38, px, py + 20, px, py + 6, 4, '#7a9a66'); E(g, px - 20, py + 30, 15, 7, '#8aac74', -.7); E(g, px + 17, py + 26, 14, 7, '#7a9a66', .7);
    for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - 1.57; E(g, px + Math.cos(a) * 13, py + Math.sin(a) * 13, 11, 11, (i + j) % 2 ? '#e08a86' : '#d9697a'); } E(g, px, py, 8, 8, '#f6d46a'); }
  g.restore();
}
function muoiThan(g, x0, y0, w, h, a = 1, seed = 4) { // lop bo hong tren tuong
  g.save(); g.globalAlpha = a; g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = 'rgba(52,38,34,.62)'; g.fillRect(x0, y0, w, h);
  const r = rng(seed); for (let i = 0; i < 180; i++) { const px = x0 + r() * w, py = y0 + r() * h; glow(g, px, py, 20 + r() * 90, '#140c0a', .16 + r() * .18, 'source-over'); }
  for (let i = 0; i < 500; i++) E(g, x0 + r() * w, y0 + r() * h, 1.5 + r() * 3, 1.5 + r() * 3, 'rgba(15,8,6,.6)');
  g.restore();
}
function loThan(g, x, y, s, t, o = {}) { // lo suoi than gang
  g.save(); g.translate(x, y); g.scale(s, s);
  E(g, 0, 6, 190, 18, 'rgba(30,14,8,.35)');
  R(g, -36, -640, 72, 330, 8, '#34343c'); St(g, 6, '#14141a'); R(g, -46, -420, 92, 24, 6, '#4a4a54');
  for (const d of [-110, 110]) PD(g, `M${d - 18} -40 C${d - 40} -20 ${d - 30} 0 ${d - 44} 6 L${d + 4} 6 C${d - 4} -14 ${d + 24} -26 ${d + 18} -40Z`, '#2a2a32', 5, '#101016');
  PD(g, 'M-140 -300 L140 -300 C170 -200 170 -110 134 -40 L-134 -40 C-170 -110 -170 -200 -140 -300Z', rg(g, -50, -230, 20, 250, [[0, '#6a6a76'], [1, '#25252d']]), 7, '#101016');
  R(g, -160, -330, 320, 36, 14, '#4a4a54'); St(g, 6, '#101016'); R(g, -76, -240, 152, 120, 18, '#17171d'); St(g, 5, '#6a6a76');
  const fl = o.tat ? 0 : 1; if (fl) { for (let i = 0; i < 5; i++) { const px = -52 + i * 26, h = 40 + 26 * Math.abs(Math.sin(t * 7 + i * 2)); PD(g, `M${px - 14} -132 Q ${px - 20} ${-132 - h * .6} ${px} ${-132 - h} Q ${px + 20} ${-132 - h * .5} ${px + 14} -132Z`, i % 2 ? '#ffb03a' : '#ff6a2a', 0); } glow(g, 0, -170, 200, '#ff9a3a', .55 + .1 * Math.sin(t * 11)); }
  for (let i = -2; i <= 2; i++) line(g, [[i * 30, -238], [i * 30, -124]], 7, '#2a2a32');
  for (let i = 0; i < 6; i++) E(g, -100 + i * 40, -315, 5, 5, '#aaa');
  g.restore();
}
function khoiDen(g, x, y, t, n = 10, o = {}) { for (let i = 0; i < n; i++) { const k = (t * (o.v || .35) + i / n) % 1; const px = x + Math.sin(i * 7 + k * 5) * 40 + (o.gio || 0) * k, py = y - k * (o.h || 420); g.save(); g.globalAlpha = .72 * (1 - k) * Math.min(1, k * 6); for (const [dx, dy, r] of [[0, 0, 1], [24, 10, .7], [-22, 8, .65]]) E(g, px + dx * (1 + k), py + dy * (1 + k), (22 + 60 * k) * r, (20 + 52 * k) * r, i % 2 ? '#3a3036' : '#4a4046'); g.restore(); } }
function cucBot(g, x, y, r, rot, o = {}) { // cuc bot nhao
  g.save(); g.translate(x, y); g.rotate(rot); const p = new Path2D(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, k = 1 + .09 * Math.sin(a * 3 + 1) + .05 * Math.cos(a * 5); const px = Math.cos(a) * r * k, py = Math.sin(a) * r * k * .92; i ? p.lineTo(px, py) : p.moveTo(px, py); } p.closePath();
  g.fillStyle = rg(g, -r * .35, -r * .4, 3, r * 1.5, [[0, o.sang || '#fff0d0'], [1, o.col || '#e0b878']]); g.fill(p); g.lineWidth = 5; g.strokeStyle = o.vien || '#8a6234'; g.stroke(p);
  curve(g, -r * .55, -r * .1, -r * .3, -r * .65, r * .25, -r * .6, r * .09, 'rgba(255,255,255,.65)'); curve(g, -r * .2, r * .25, r * .1, r * .05, r * .45, r * .3, r * .05, rgba('#8a6234', .55));
  if (o.ban) for (let i = 0; i < 26; i++) E(g, (hash(i) - .5) * r * 1.4, (hash(i + 31) - .2) * r * 1.2, 3 + hash(i + 7) * 7, 3 + hash(i + 9) * 5, rgba('#241612', .7 * o.ban));
  g.restore();
}
function hopBot(g, x, y, s, col, o = {}) { // hop tron dung bot nan (khong nhan hieu); goc o day
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(s, s);
  E(g, 0, 4, 74, 12, 'rgba(30,14,8,.25)');
  PD(g, 'M-60 -128 L60 -128 L58 -6 C40 10 -40 10 -58 -6Z', '#f2c648', 6, '#7a5210'); PD(g, 'M-60 -100 L60 -100 L59 -36 C30 -24 -30 -24 -59 -36Z', '#fdf6e2', 3, '#7a5210'); E(g, 0, -66, 24, 22, col); St(g, 4, '#7a5210');
  if (o.mo) { E(g, 0, -128, 60, 16, '#c99a28'); St(g, 5, '#7a5210'); cucBot(g, 0, -138, 42, 0, { col, sang: sang(col, .35), vien: toi(col, .4) }); }
  else { PD(g, 'M-68 -150 L68 -150 L66 -126 C30 -112 -30 -112 -66 -126Z', col, 6, toi(col, .45)); E(g, 0, -150, 68, 17, sang(col, .15)); St(g, 5, toi(col, .45)); }
  line(g, [[-44, -112], [-44, -20]], 8, 'rgba(255,255,255,.35)'); g.restore();
}
function ngoiSaoBot(g, x, y, r, col, rot = 0, n = 5) { g.save(); g.translate(x, y); g.rotate(rot); const p = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - Math.PI / 2, rr = i % 2 ? r * .48 : r; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = col; g.fill(); g.lineJoin = 'round'; St(g, 9, toi(col, .35)); E(g, -r * .18, -r * .22, r * .14, r * .1, 'rgba(255,255,255,.7)'); g.restore(); }
function timBot(g, x, y, r, col, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(r / 50, r / 50); PD(g, 'M0 42 C-60 6 -58 -44 -26 -44 C-10 -44 -2 -32 0 -22 C2 -32 10 -44 26 -44 C58 -44 60 6 0 42Z', col, 7, toi(col, .35)); E(g, -24, -26, 10, 7, 'rgba(255,255,255,.65)'); g.restore(); }
function banGo(g, x, y, w, h, col = '#b9773e') { R(g, x - w / 2 + 40, y + 10, w - 80, h - 6, 10, toi(col, .08)); St(g, 6, toi(col, .45)); line(g, [[x - w / 2 + 70, y + h * .45], [x + w / 2 - 70, y + h * .45]], 4, toi(col, .3)); R(g, x - w / 2, y - 26, w, 44, 12, col); St(g, 7, toi(col, .45)); for (const d of [-w / 2 + 40, w / 2 - 70]) { R(g, x + d, y + 18, 30, h, 8, toi(col, .15)); St(g, 6, toi(col, .45)); } curve(g, x - w / 2 + 30, y - 12, x, y - 20, x + w / 2 - 40, y - 10, 4, 'rgba(255,230,190,.4)'); }
function dienThoaiBan(g, x, y, s, t, o = {}) { g.save(); g.translate(x + (o.reo ? Math.sin(t * 70) * 5 : 0), y); g.rotate(o.reo ? Math.sin(t * 55) * .04 : 0); g.scale(s, s); PD(g, 'M-80 0 L80 0 L56 -74 L-56 -74Z', '#2a2a34', 6, '#0c0c12'); E(g, 0, -36, 30, 30, '#d8d8e0'); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; E(g, Math.cos(a) * 18, -36 + Math.sin(a) * 18, 5, 5, '#2a2a34'); } if (!o.nhac) { curve(g, -74, -96, 0, -142, 74, -96, 24, '#1c1c26'); E(g, -76, -94, 26, 18, '#2a2a34'); E(g, 76, -94, 26, 18, '#2a2a34'); } g.restore(); }
// ---- ngua (nhin nghieng, dau co the quay ve nguoi xem), go mong; khan gia thoi 1900 ----
function ngua(g, x, y, s, t, o = {}) {
  const f = o.face || 1, col = o.col || '#6a4030', toiC = toi(col, .28), sangC = sang(col, .16), vien = '#241410', bom = o.bom || '#231412';
  g.save(); g.translate(x, y); g.scale(s * f, s);
  E(g, -10, 4, 250, 22, 'rgba(40,20,10,.28)');
  const W_ = 11;
  const union = (ds, fill) => { for (const d of ds) { g.lineWidth = W_; g.lineJoin = 'round'; g.strokeStyle = vien; g.stroke(new Path2D(d)); } for (const d of ds) { g.fillStyle = fill; g.fill(new Path2D(d)); } };
  // chan thon: dui -> goi -> co chan; nang 0..1 go mong
  const chan = (hx, hy, sau, nang) => { const kx = hx + (sau ? -16 : 6) + 50 * nang, ky = hy + 74 - 14 * nang, cx = hx + (sau ? 6 : 2) + 26 * nang, cy = -22 - 60 * nang;
    const d = sau ? `M${hx - 44} ${hy - 30} C${hx - 50} ${hy + 20} ${kx - 22} ${ky - 30} ${kx - 14} ${ky} L${cx - 11} ${cy} L${cx + 13} ${cy} L${kx + 14} ${ky + 4} C${kx + 24} ${ky - 30} ${hx + 44} ${hy + 20} ${hx + 40} ${hy - 30}Z` : `M${hx - 30} ${hy - 24} C${hx - 30} ${hy + 22} ${kx - 14} ${ky - 30} ${kx - 14} ${ky} L${cx - 11} ${cy} L${cx + 12} ${cy} L${kx + 15} ${ky} C${kx + 16} ${ky - 30} ${hx + 34} ${hy + 18} ${hx + 32} ${hy - 24}Z`;
    return { d, cx, cy, kx, ky, nang }; };
  const mong = ({ cx, cy, nang }) => { g.save(); g.translate(cx, cy); g.rotate(.4 * nang); PD(g, 'M-14 -4 L14 -4 L23 24 L-20 24Z', '#1a1210', 5, vien); R(g, -15, -12, 30, 13, 5, o.vo ? '#d8cfc4' : toiC); g.restore(); };
  const duoi = Math.sin(t * 2.1) * 14;
  const dt = `M-188 -250 C-252 -262 ${-292 + duoi} -206 ${-284 + duoi * 1.5} -118 C${-280 + duoi * 1.5} -86 ${-262 + duoi * 1.7} -62 ${-244 + duoi * 1.7} -58 C${-250 + duoi} -110 -232 -190 -182 -212Z`;
  union([dt], bom); for (let i = 0; i < 3; i++) curve(g, -206, -238 + i * 9, -268 + duoi + i * 8, -190, -254 + duoi * 1.5 + i * 8, -90, 4, sang(bom, .28));
  const xa = [chan(-132, -156, true, 0), chan(100, -160, false, 0)]; union(xa.map(c => c.d), toiC); xa.forEach(mong);
  // than + co lien khoi
  g.save();
  const than = 'M-200 -214 C-208 -268 -146 -288 -94 -270 C-48 -254 18 -250 66 -270 C100 -290 150 -366 200 -420 L262 -386 C246 -334 232 -268 200 -220 C192 -160 170 -128 126 -122 C70 -108 -50 -108 -108 -126 C-170 -128 -198 -166 -200 -214Z';
  const gan = [chan(-164, -158, true, 0), chan(146, -162, false, o.tap || 0)];
  union([than, ...gan.map(c => c.d)], rg(g, -10, -280, 20, 360, [[0, sangC], [.55, col], [1, toiC]]));
  g.restore();
  curve(g, -164, -258, -50, -228, 60, -256, 12, 'rgba(255,225,195,.28)'); curve(g, 140, -320, 180, -370, 206, -396, 10, 'rgba(255,225,195,.22)');
  curve(g, 112, -148, 100, -216, 140, -256, 5, rgba(vien, .3)); curve(g, -150, -162, -96, -206, -120, -256, 5, rgba(vien, .3));
  gan.forEach(mong);
  for (const c of gan) curve(g, c.kx - 4, c.ky - 20, c.kx - 6, c.ky, c.kx - 3, c.ky + 24, 6, 'rgba(255,225,195,.22)');
  // bom
  for (let i = 0; i < 13; i++) { const k = i / 12, px = lerp(206, 76, k), py = lerp(-418, -272, k) - 12 * Math.sin(k * 3), w = Math.sin(t * 3 + i) * 4;
    union([`M${px + 8} ${py - 2} C${px - 24} ${py - 8} ${px - 46 + w} ${py + 18} ${px - 44 + w * 1.5} ${py + 52} C${px - 26 + w} ${py + 30} ${px - 10} ${py + 26} ${px - 2} ${py + 18}Z`], bom); }
  // dau
  g.save(); g.translate(228, -402 + (o.cui || 0) * 60); g.rotate((o.cui || 0) * .55 + (o.nod || 0) + Math.sin(t * 1.6) * .015);
  for (const [ex, c2] of [[-22, toiC], [12, col]]) union([`M${ex - 14} -24 C${ex - 18} -64 ${ex - 6} -86 ${ex} -94 C${ex + 16} -74 ${ex + 20} -52 ${ex + 14} -24Z`], c2);
  union(['M-38 -14 C-36 -52 14 -56 40 -34 C66 -8 100 26 116 52 C132 76 118 104 88 104 C62 104 46 82 24 66 C-8 58 -40 34 -38 -14Z'], rg(g, 10, -20, 10, 150, [[0, sangC], [.6, col], [1, toiC]]));
  PD(g, 'M76 50 C100 44 124 62 122 80 C118 102 94 106 78 94 C62 82 60 58 76 50Z', '#a27a6c', 0); E(g, 100, 66, 6, 9, vien, -.5); curve(g, 72, 86, 90, 98, 112, 90, 4, vien);
  PD(g, 'M-4 -44 C12 -30 30 -6 66 30 C44 26 14 8 -2 -12Z', '#f2e8da', 0);
  curve(g, -26, -30, -2, -50, 22, -44, 9, bom); // bom tran
  if (!o.bit) { E(g, 0, -6, 15, 17, '#fff4e8', -.3); St(g, 4, vien); E(g, 4 + (o.nhin || 0), -4, 10, 12, '#1c1008'); E(g, (o.nhin || 0), -10, 3.4, 3.4, '#fff'); if (o.nham || Math.sin(t * 1.3) > .985) { E(g, 0, -6, 16, 18, col, -.3); curve(g, -16, -6, 0, 4, 16, -8, 5, vien); } else curve(g, -18, -18, 0, -32, 18, -18, 5, vien); }
  line(g, [[-28, 8], [72, 50]], 8, '#b07040'); line(g, [[-30, -24], [-22, 30]], 7, '#b07040'); line(g, [[72, 50], [64, 94]], 7, '#b07040'); E(g, 72, 50, 8, 8, '#e8c04a');
  if (o.bit) { PD(g, 'M-46 -34 C-20 -52 32 -36 44 -12 L32 20 C2 22 -34 10 -46 -4Z', '#3a2a24', 5, vien); line(g, [[-40, -24], [30, -2]], 4, '#6a4a3a'); }
  g.restore();
  g.restore();
}
function muPhot(g, x, y, s, col = '#2a2430') { g.save(); g.translate(x, y); g.scale(s, s); PD(g, 'M-62 0 C-62 -14 62 -14 62 0 C40 14 -40 14 -62 0Z', col, 4, '#0e0a12'); PD(g, 'M-40 -4 C-42 -62 42 -62 40 -4Z', col, 4, '#0e0a12'); R(g, -39, -20, 78, 12, 3, toi(col, .2)); g.restore(); }
function muPhuNu(g, x, y, s, col, hoa) { g.save(); g.translate(x, y); g.scale(s, s); E(g, 0, 0, 108, 24, col); St(g, 5, toi(col, .45)); PD(g, 'M-52 -2 C-54 -54 54 -54 52 -2Z', col, 5, toi(col, .45)); for (let i = 0; i < 4; i++) { E(g, -30 + i * 20, -22 - (i % 2) * 10, 16, 14, hoa); E(g, -30 + i * 20, -22 - (i % 2) * 10, 5, 5, '#fff2a0'); } curve(g, 40, -20, 84, -64, 104, -40, 10, '#e8e0d0'); g.restore(); }
// ---- sao la: long nau hat de, sung dai thang hoi xoe ra sau, vet trang tren mat, ma, vai cuoi duoi den trang, chan co dom trang ----
function sungSaoLa(g, x, y, len, ang, col = '#2a1c14') { const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, nx = -Math.sin(ang), ny = Math.cos(ang); const mx = (x + ex) / 2 - nx * len * .045, my = (y + ey) / 2 - ny * len * .045; g.beginPath(); g.moveTo(x - nx * 11, y - ny * 11); g.quadraticCurveTo(mx - nx * 7, my - ny * 7, ex, ey); g.quadraticCurveTo(mx + nx * 7, my + ny * 7, x + nx * 11, y + ny * 11); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = '#120a06'; g.stroke(); for (let i = 1; i < 6; i++) { const k = i / 11; const px = x + (ex - x) * k - nx * len * .045 * 2 * k * (1 - k), py = y + (ey - y) * k - ny * len * .045 * 2 * k * (1 - k); line(g, [[px - nx * 9 * (1 - k), py - ny * 9 * (1 - k)], [px + nx * 9 * (1 - k), py + ny * 9 * (1 - k)]], 3, '#6a4a38'); } curve(g, x + 2, y - 10, mx, my, ex - Math.cos(ang) * len * .2, ey - Math.sin(ang) * len * .2, 3, 'rgba(255,230,200,.35)'); }
function saoLa(g, x, y, s, t, o = {}) {
  if (o.a != null && o.a < .999) { if (o.a <= .001) return; const cv = saoLa._cv || (saoLa._cv = document.createElement('canvas')); cv.width = g.canvas.width; cv.height = g.canvas.height; const k = cv.getContext('2d'); k.setTransform(g.getTransform()); saoLa(k, x, y, s, t, { ...o, a: 1 }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= o.a; g.drawImage(cv, 0, 0); g.restore(); return; } // nhin nghieng quay phai (face -1 quay trai), chan o y=0
  const f = o.face || 1, col = o.col || '#7a3f22', toiC = toi(col, .3), sangC = sang(col, .14), vien = '#1e100a', di = o.di ? t * 5 : 0;
  g.save(); g.translate(x, y); g.scale(s * f, s); E(g, 0, 4, 190, 18, 'rgba(10,20,10,.3)');
  const union = (ds, fill) => { for (const d of ds) { g.lineWidth = 11; g.lineJoin = 'round'; g.strokeStyle = vien; g.stroke(new Path2D(d)); } for (const d of ds) { g.fillStyle = fill; g.fill(new Path2D(d)); } };
  const chan = (hx, hy, sau, ph) => { const a = o.di ? Math.sin(di + ph) * 26 : 0, up = o.di ? Math.max(0, Math.cos(di + ph)) * 20 : 0, kx = hx + (sau ? -18 : 2) + a * .5, ky = hy + 62, cx = hx + (sau ? 2 : 0) + a, cy = -18 - up;
    return { d: sau ? `M${hx - 30} ${hy - 26} C${hx - 36} ${hy + 14} ${kx - 16} ${ky - 24} ${kx - 9} ${ky} L${cx - 8} ${cy} L${cx + 9} ${cy} L${kx + 10} ${ky + 3} C${kx + 18} ${ky - 24} ${hx + 30} ${hy + 14} ${hx + 28} ${hy - 26}Z` : `M${hx - 22} ${hy - 20} C${hx - 20} ${hy + 18} ${kx - 10} ${ky - 24} ${kx - 10} ${ky} L${cx - 8} ${cy} L${cx + 9} ${cy} L${kx + 10} ${ky} C${kx + 12} ${ky - 24} ${hx + 24} ${hy + 14} ${hx + 24} ${hy - 20}Z`, cx, cy }; };
  const chanTo = c => { g.save(); g.translate(c.cx, c.cy); PD(g, 'M-10 -2 L10 -2 L15 19 L-13 19Z', '#140c08', 4, vien); E(g, 2, -12, 7, 11, '#f3ead8'); g.restore(); };
  const xa = [chan(-96, -128, true, Math.PI), chan(74, -130, false, 0)]; union(xa.map(c => c.d), toiC); xa.forEach(chanTo);
  union([`M-144 -198 C-176 -190 -184 -150 -178 -108 C-168 -118 -152 -150 -140 -172Z`], '#1a100a'); line(g, [[-170, -150], [-176, -114]], 9, '#f3ead8');
  const gan = [chan(-118, -132, true, 0), chan(100, -132, false, Math.PI)];
  union(['M-146 -172 C-148 -218 -100 -232 -56 -220 C-20 -212 20 -216 54 -226 C84 -244 100 -282 128 -312 L182 -286 C172 -250 166 -200 142 -166 C132 -130 108 -108 70 -104 C30 -94 -40 -94 -76 -106 C-126 -108 -146 -138 -146 -172Z', ...gan.map(c => c.d)], rg(g, -10, -240, 20, 280, [[0, sangC], [.55, col], [1, toiC]]));
  gan.forEach(chanTo);
  curve(g, -130, -196, -132, -150, -112, -118, 10, '#f3ead8'); curve(g, -142, -192, -146, -150, -126, -116, 8, '#1a100a'); // vach mong
  curve(g, -100, -214, -10, -196, 60, -214, 9, 'rgba(255,220,190,.22)'); curve(g, -60, -104, 10, -88, 80, -108, 6, 'rgba(255,235,210,.2)');
  curve(g, -40, -226, 30, -226, 66, -238, 10, '#3a1e10'); // song lung toi
  // dau
  g.save(); g.translate(152, -306 + (o.cui || 0) * 70); g.rotate((o.cui || 0) * .7 + (o.nod || 0) + Math.sin(t * 1.4) * .02);
  sungSaoLa(g, -4, -34, o.sungDai || 200, -2.22, '#1c110b'); sungSaoLa(g, 24, -38, o.sungDai || 200, -2.0, '#2e1f16');
  union(['M-20 -16 C-58 -30 -78 -20 -88 2 C-62 12 -36 8 -16 4Z'], col); E(g, -54, -8, 20, 7, '#d8b8a0', -.2);
  union(['M-30 -8 C-26 -46 26 -52 50 -28 C72 -6 104 20 116 38 C128 58 110 74 92 72 C66 70 44 56 22 48 C-8 40 -30 22 -30 -8Z'], rg(g, 10, -20, 10, 130, [[0, sangC], [.65, col], [1, toiC]]));
  PD(g, 'M92 40 C108 34 122 46 120 58 C116 72 98 74 90 64 C82 54 82 44 92 40Z', '#1a100a', 0); E(g, 106, 48, 4, 6, '#6a4a40', -.4);
  // vet trang dac trung: chan may, ma, mom
  curve(g, -6, -30, 20, -46, 46, -22, 11, '#f7efdf'); curve(g, 40, 2, 58, 12, 74, 28, 7, '#f7efdf'); E(g, 18, 26, 8, 6, '#f7efdf'); E(g, 44, 38, 7, 5, '#f7efdf'); curve(g, 78, 42, 86, 52, 88, 66, 6, '#f7efdf');
  curve(g, 38, -10, 66, 14, 96, 32, 9, '#2a1408');
  if (o.nham || Math.sin(t * 1.1 + 1) > .98) curve(g, 2, -10, 14, -4, 28, -12, 5, vien); else { E(g, 16, -10, 11, 12, '#140a06'); E(g, 12, -15, 3.6, 3.6, '#fff'); curve(g, 2, -18, 16, -26, 30, -16, 4, vien); }
  g.restore();
  g.restore();
}
function hopSoSung(g, x, y, s, o = {}) { // so treo tren vach co hai sung
  g.save(); g.translate(x, y); g.scale(s, s); PD(g, 'M-80 -30 L80 -30 L62 104 C20 128 -20 128 -62 104Z', '#6a4428', 6, '#2a160a');
  sungSaoLa(g, -24, -10, 300, -1.88, '#1c110b'); sungSaoLa(g, 24, -10, 300, -1.26, '#2a1a12');
  PD(g, 'M-50 -16 C-52 -46 52 -46 50 -16 C50 4 30 16 24 42 C18 70 14 92 0 94 C-14 92 -18 70 -24 42 C-30 16 -50 4 -50 -16Z', '#efe2c4', 6, '#6a5434');
  E(g, -24, -4, 14, 17, '#3a2a1a', .4); E(g, 24, -4, 14, 17, '#3a2a1a', -.4); P(g, [[-7, 58], [7, 58], [0, 76]], '#5a4430'); line(g, [[0, -34], [0, 30]], 3, 'rgba(110,90,60,.6)'); g.restore();
}
function rungGia(g, C, t, o = {}) { // rung thuong xanh co suong: 3 lop
  g.fillStyle = lg(g, 0, 0, 0, H, o.dem ? ['#101c38', '#1c3a44', '#10261e'] : ['#a8d8d0', '#dcefd8', '#7fb08a']); g.fillRect(-10, -10, W + 20, H + 20);
  PB(g, C, .12, x => { for (const [yy, c, n, s] of [[760, o.dem ? '#1a3440' : '#94bfae', 5, 1], [900, o.dem ? '#163038' : '#6fa48a', 8, 2]]) { x.fillStyle = c; x.beginPath(); x.moveTo(-200, 2000); x.lineTo(-200, yy); for (let i = -200; i <= 1300; i += 90) x.quadraticCurveTo(i + 45, yy - 110 - hash(i + s) * 90, i + 90, yy - hash(i + s * 3) * 40); x.lineTo(1300, 2000); x.closePath(); x.fill(); }
    x.save(); x.globalAlpha = o.dem ? .15 : .5; for (let i = 0; i < 6; i++) E(x, ((i * 300 + t * (14 + i * 3)) % 1700) - 300, 800 + i * 60, 260, 50, '#eef8f0'); x.restore(); });
  TG(g, C, x => {
    const than = (px, w, c) => { PD(x, `M${px - w} 20 C${px - w * .45} -200 ${px - w * .5} -900 ${px - w * .3} -2000 L${px + w * .3} -2000 C${px + w * .55} -900 ${px + w * .5} -200 ${px + w * 1.2} 20Z`, c, 5, toi(c, .45)); for (let i = 0; i < 9; i++) curve(x, px - w * .2 + hash(px + i) * w * .4, -120 - i * 190, px + hash(i + px) * 20 - 10, -160 - i * 190, px - w * .1 + hash(i * 3 + px) * w * .3, -230 - i * 190, 4, 'rgba(30,20,12,.4)'); curve(x, px + w * .2, -40, px - w * .5, -300, px + w * .15, -640, 6, '#4f7a3a'); for (let i = 0; i < 14; i++) E(x, px + Math.sin(i * 1.7) * w * .35, -50 - i * 44, 12, 7, '#5f944a', Math.sin(i)); };
    for (const [px, w, c] of [[-760, 70, '#6a5442'], [-470, 40, '#7a6450'], [520, 50, '#75604c'], [820, 80, '#6a5442']]) than(px, w, o.dem ? toi(c, .4) : c);
    x.fillStyle = lg(x, 0, -40, 0, 900, o.dem ? ['#1e3a28', '#0e1c14'] : ['#5a8a44', '#33552c']); x.beginPath(); x.moveTo(-1600, -10); for (let i = -1600; i < 1600; i += 200) x.quadraticCurveTo(i + 100, -50 - hash(i) * 30, i + 200, -10); x.lineTo(1600, 1500); x.lineTo(-1600, 1500); x.fill();
    const r = rng(9); for (let i = 0; i < 300; i++) { const px = -900 + r() * 1800, py = -10 + Math.pow(r(), 1.2) * 700; const a = r() * 3; E(x, px, py, 14 + py * .012, 6 + py * .005, ['#6a9a48', '#8a6a38', '#3f6a30', '#a08040'][i % 4], a); }
    for (const [px, py, sz] of [[-620, 20, 1.3], [600, 40, 1.5], [-330, -20, .8], [300, -30, .9]]) duongXi(x, px, py, sz, t, Math.abs(px));
    // canh la tren cao
    for (let i = 0; i < 24; i++) { const px = -850 + hash(i) * 1700, py = -1500 + hash(i + 5) * 380 + Math.sin(t + i) * 8; for (let j = 0; j < 7; j++) E(x, px + (hash(i * 7 + j) - .5) * 190, py + (hash(i * 3 + j) - .5) * 90, 52, 22, o.dem ? ['#12281e', '#163426'][j % 2] : ['#3f7a44', '#55925a', '#2f6238'][j % 3], (hash(j + i) - .5) * 2); }
  });
}
function duongXi(g, x, y, s, t, seed = 1) { const r = rng(seed); g.save(); g.translate(x, y); g.scale(s, s); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .42 + Math.sin(t * 1.2 + i) * .03, L = 150 + r() * 80, ex = Math.cos(a) * L, ey = Math.sin(a) * L * .65 + Math.abs(Math.cos(a)) * 40, mx = Math.cos(a) * L * .5, my = Math.sin(a) * L * .85; curve(g, 0, 0, mx, my, ex, ey, 6, '#3f7a3a'); for (let j = 2; j < 12; j++) { const k = j / 12, q = 1 - k, px = 2 * q * k * mx + k * k * ex, py = 2 * q * k * my + k * k * ey, l = 34 * (1 - k) + 7; for (const sd of [-1, 1]) E(g, px + Math.cos(a + sd * 1.35) * l * .6, py + Math.sin(a + sd * 1.35) * l * .6 + 3, l * .7, 6, i % 2 ? '#55a04a' : '#6cb858', a + sd * 1.35); } } g.restore(); }
function nhaGo(g, t, o = {}) { // trong nha go mien nui: vach van, cua, bep lua
  g.fillStyle = lg(g, 0, -1500, 0, 0, ['#3a2418', '#7a4e30']); g.fillRect(-1400, -1600, 2800, 1600);
  for (let i = -10; i <= 10; i++) { line(g, [[i * 110, -1600], [i * 110, 0]], 7, 'rgba(25,12,6,.55)'); for (let k = 0; k < 4; k++) curve(g, i * 110 + 30 + hash(i * 9 + k) * 50, -1500 + k * 380, i * 110 + 50, -1420 + k * 380, i * 110 + 36 + hash(i + k) * 40, -1300 + k * 380, 3, 'rgba(40,20,8,.35)'); }
  R(g, -1400, -1180, 2800, 44, 0, '#4a2c18'); R(g, -1400, -80, 2800, 30, 0, '#4a2c18');
  g.fillStyle = lg(g, 0, -50, 0, 900, ['#8a6038', '#4a2e1c']); g.fillRect(-1400, -50, 2800, 1300); for (let i = 0; i < 12; i++) line(g, [[-1400, -30 + i * i * 7 + i * 20], [1400, -30 + i * i * 7 + i * 20]], 4, 'rgba(30,14,6,.5)');
  // cua so nhin ra rung
  R(g, 190, -860, 320, 360, 8, '#4a2c18'); g.fillStyle = lg(g, 0, -840, 0, -520, ['#c8e8e0', '#7fb89a']); g.fillRect(214, -836, 272, 312); g.save(); g.beginPath(); g.rect(214, -836, 272, 312); g.clip(); for (let i = 0; i < 5; i++) E(g, 240 + i * 58, -560 - hash(i) * 50, 46, 60, '#4f8a5a'); g.restore(); line(g, [[350, -836], [350, -524]], 12, '#4a2c18');
  // gio may, chum ngo
  for (let i = 0; i < 6; i++) { const px = -420 + i * 38; line(g, [[px, -1140], [px, -1070]], 3, '#caa86a'); E(g, px, -1030 + Math.sin(t + i) * 3, 15, 48, '#e8b43a'); for (let k = 0; k < 4; k++) line(g, [[px - 10, -1055 + k * 16], [px + 10, -1055 + k * 16]], 2, '#a87a1a'); }
}
function mayBayAnh(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); R(g, -14, -90, 28, 180, 6, '#6a4a38'); R(g, -60, -56, 120, 112, 14, '#4a5a3a'); St(g, 7, '#1e2a16'); E(g, 0, -10, 30, 30, '#1a1a22'); E(g, -8, -18, 8, 8, '#8ac8ff'); E(g, 30, 34, 8, 8, Math.sin(t * 4) > 0 ? '#ff4a3a' : '#6a2a20'); R(g, -44, 22, 34, 20, 4, '#222'); g.restore(); }
// ---- dao Thai Binh Duong: nha fale, xuong co canh, tau buom-hoi nuoc 1890s, to lich, ban do ----
function fale(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s);
  E(g, 0, 8, 330, 34, 'rgba(60,40,20,.3)'); PD(g, 'M-280 0 C-260 -34 260 -34 280 0 L270 22 C120 44 -120 44 -270 22Z', '#8a8478', 6, '#3a342c'); for (let i = -7; i <= 7; i++) E(g, i * 36, 12 + Math.abs(i % 2) * 7, 17, 11, ['#9a9488', '#7a746a'][Math.abs(i) % 2]);
  for (const px of [-200, -120, 0, 120, 200]) { R(g, px - 11, -250, 22, 244, 8, '#8a5a34'); St(g, 5, '#3a2210'); for (let k = 0; k < 4; k++) line(g, [[px - 11, -40 - k * 12], [px + 11, -44 - k * 12]], 4, '#d8b87a'); }
  R(g, -250, -262, 500, 30, 10, '#6a4226'); St(g, 5, '#3a2210');
  PD(g, 'M-300 -244 C-280 -400 -140 -500 0 -506 C140 -500 280 -400 300 -244 C200 -266 100 -272 0 -272 C-100 -272 -200 -266 -300 -244Z', rg(g, -60, -440, 30, 330, [[0, '#e0b870'], [1, '#9a6a34']]), 7, '#4a2a10');
  for (let i = 1; i < 6; i++) { const yy = -506 + i * 42, w = 120 + i * 34; curve(g, -w, yy + 24, 0, yy - 14, w, yy + 24, 5, 'rgba(90,55,20,.55)'); for (let k = -w; k < w; k += 22) line(g, [[k, yy + 4], [k - 5, yy + 28]], 3, 'rgba(90,55,20,.5)'); }
  g.restore(); }
function xuongCanh(g, x, y, s, t) { g.save(); g.translate(x, y + Math.sin(t * 2 + x) * 5); g.scale(s, s); line(g, [[-40, -8], [-56, 44]], 9, '#5a3a20'); line(g, [[60, -8], [46, 44]], 9, '#5a3a20'); PD(g, 'M-120 42 L110 42 C100 62 -100 62 -120 42Z', '#8a5a34', 5, '#3a2210'); PD(g, 'M-170 -26 C-100 14 110 14 180 -34 C150 24 -130 32 -170 -26Z', '#a06a3a', 6, '#3a2210'); line(g, [[-130, -4], [140, -6]], 5, '#e8d0a0'); g.restore(); }
function tauBuom(g, x, y, s, t, o = {}) { // tau buon buom lai hoi nuoc thap nien 1890
  g.save(); g.translate(x, y + Math.sin(t * 1.4 + x * .01) * 7); g.rotate(Math.sin(t * 1.2 + x) * .012); g.scale(s * (o.face || 1), s);
  for (const [mx, h] of [[-170, 430], [20, 500], [190, 390]]) { line(g, [[mx, -40], [mx, -h]], 14, '#5a3a20'); for (let i = 0; i < 3; i++) { const yy = -h + 40 + i * (h - 120) / 3, w = 74 + i * 20, hh = (h - 150) / 3.2; line(g, [[mx - w - 8, yy], [mx + w + 8, yy]], 8, '#5a3a20'); PD(g, `M${mx - w} ${yy} C${mx - w + 26} ${yy + hh * .45} ${mx - w + 20} ${yy + hh * .8} ${mx - w + 6} ${yy + hh} C${mx - 20} ${yy + hh + 16} ${mx + 20} ${yy + hh + 16} ${mx + w - 6} ${yy + hh} C${mx + w + 14} ${yy + hh * .7} ${mx + w + 12} ${yy + hh * .35} ${mx + w} ${yy}Z`, '#f4ead2', 4, '#8a7450'); curve(g, mx - w * .4, yy + 8, mx - w * .25, yy + hh * .6, mx - w * .4, yy + hh, 3, 'rgba(138,116,80,.5)'); } line(g, [[mx, -h], [mx - 190, -50]], 3, '#3a2a1a'); line(g, [[mx, -h], [mx + 190, -50]], 3, '#3a2a1a'); if (o.co !== false) { const fl = Math.sin(t * 6 + mx) * 8; P(g, [[mx, -h - 40], [mx + 70, -h - 30 + fl], [mx, -h - 10]], mx === 20 ? '#c83a2e' : '#f4ead2'); line(g, [[mx, -h], [mx, -h - 40]], 5, '#5a3a20'); } }
  R(g, -60, -150, 56, 110, 6, '#2a2a34'); R(g, -60, -150, 56, 30, 4, '#c83a2e'); for (let i = 0; i < 5; i++) { const k = (t * .4 + i / 5) % 1; E(g, -32 - k * 160, -170 - k * 110, 22 + k * 44, 18 + k * 36, rgba('#5a5a66', .6 * (1 - k))); }
  PD(g, 'M-330 -70 L250 -70 L350 -104 L300 30 C200 60 -200 60 -270 30Z', '#3a2c2c', 7, '#16100c'); R(g, -312, -58, 590, 18, 4, '#f4ead2'); for (let i = -250; i <= 230; i += 60) E(g, i, -2, 13, 13, '#f2c648'); line(g, [[-296, 26], [310, 26]], 10, '#8a2a20');
  g.restore(); }
function toLich(g, x, y, w, so, thu, o = {}) { // to lich boc: x,y tam
  const h = w * 1.18; g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.scale(o.s ?? 1, o.s ?? 1); g.globalAlpha = o.a ?? 1; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 24; g.shadowOffsetY = 10; R(g, -w / 2, -h / 2, w, h, w * .08, '#fffdf4'); g.shadowColor = 'transparent'; St(g, 8, '#2a1a34'); R(g, -w / 2, -h / 2, w, h * .25, w * .08, o.mau || '#d2402f'); let co = w * .13; g.font = FONT(co, 900); const rong = g.measureText(thu).width; if (rong > w * .86) co *= w * .86 / rong; chu(g, thu, 0, -h * .372, co, { fill: '#fff', lw: 0 }); chu(g, String(so), 0, h * .07, w * .52, { fill: o.mauSo || '#2a1a34', lw: 0 }); if (o.duoi) chu(g, o.duoi, 0, h * .38, w * .11, { fill: '#6a5a60', lw: 0 }); for (const dx of [-w * .28, w * .28]) R(g, dx - w * .025, -h / 2 - w * .08, w * .05, w * .16, w * .025, '#8a939c'); g.restore(); }
// goc khac cua san trong: tuong gach day leo, cua chuong ngua, cay doan, den khi
function sanGach(g, C, t, o = {}) {
  g.fillStyle = lg(g, 0, 0, 0, 900, o.toi ? ['#4a4a7a', '#e8a078'] : ['#8ecdf0', '#fdf0d4']); g.fillRect(-10, -10, W + 20, H + 20);
  PB(g, C, .14, x => { may(x, ((t * 12) % 1500) - 200, 220, 1.0, 3); may(x, ((t * 8 + 700) % 1500) - 200, 380, .7, 8); for (const [px, py, w] of [[-60, 760, 300], [420, 700, 260], [900, 780, 320]]) { R(x, px, py, w, 400, 0, '#9a8aa0'); P(x, [[px - 14, py], [px + w / 2, py - 90], [px + w + 14, py]], '#7a6a84'); R(x, px + w * .7, py - 110, 28, 70, 2, '#7a6a84'); } });
  TG(g, C, x => {
    const day = -520; x.fillStyle = lg(x, 0, day, 0, 0, o.toi ? ['#7a4a4a', '#9a5a48'] : ['#b8684c', '#c97a56']); x.fillRect(-1600, day, 3200, 560); R(x, -1600, day - 26, 3200, 34, 4, '#d8c4a8'); St(x, 5, '#6a4a34');
    for (let j = 0; j < 15; j++) { const y = day + 12 + j * 36; line(x, [[-1600, y], [1600, y]], 3, 'rgba(90,40,25,.35)'); for (let i = -14; i < 14; i++) line(x, [[i * 120 + (j % 2) * 60, y], [i * 120 + (j % 2) * 60, y + 36]], 3, 'rgba(90,40,25,.35)'); }
    // cua chuong
    for (const dx of [-560]) { PD(x, `M${dx - 150} 0 L${dx - 150} -290 C${dx - 150} -420 ${dx + 150} -420 ${dx + 150} -290 L${dx + 150} 0Z`, '#3a241c', 10, '#1c0e08'); PD(x, `M${dx - 130} 0 L${dx - 130} -190 L${dx + 130} -190 L${dx + 130} 0Z`, '#6a4a30', 6, '#2a1a10'); line(x, [[dx - 130, -190], [dx + 130, 0]], 14, '#4a3020'); line(x, [[dx + 130, -190], [dx - 130, 0]], 14, '#4a3020'); for (let i = 0; i < 40; i++) line(x, [[dx - 110 + hash(i) * 220, -196], [dx - 110 + hash(i) * 220 + (hash(i + 3) - .5) * 60, -230 - hash(i + 5) * 40]], 4, '#e8c060'); }
    // cay doan
    PD(x, 'M500 10 C530 -200 516 -420 540 -600 L580 -600 C596 -420 590 -200 620 10Z', '#6a4a36', 6, '#2a1a10'); curve(x, 556, -420, 480, -520, 440, -620, 20, '#6a4a36'); curve(x, 560, -470, 640, -560, 700, -640, 18, '#6a4a36');
    const r = rng(12); for (let i = 0; i < 130; i++) { const a = r() * TAU, d = Math.sqrt(r()), px = 560 + Math.cos(a) * d * 300 + Math.sin(t * 1.3 + i) * 4, py = -720 + Math.sin(a) * d * 190; E(x, px, py, 38, 28, ['#4f8a44', '#6aa652', '#3a7038'][i % 3], r()); }
    // day leo
    for (let i = 0; i < 90; i++) { const px = -330 + r() * 180 + Math.sin(i) * 20, py = day + 10 + r() * r() * 420; E(x, px, py, 15, 12, i % 2 ? '#4f8a44' : '#6aa652', r() * 3); }
    // den khi
    line(x, [[300, 0], [300, -430]], 14, '#2a2a34'); PD(x, 'M272 -430 L328 -430 L342 -500 L258 -500Z', '#ffe9a0', 6, '#2a2a34'); PD(x, 'M252 -500 L348 -500 L300 -534Z', '#2a2a34', 4, '#14141a'); if (o.toi) glow(x, 300, -466, 180, '#ffd27a', .6);
    x.fillStyle = lg(x, 0, 0, 0, 900, ['#a89a8a', '#6a5a54']); x.fillRect(-1600, 0, 3200, 1600);
    for (let j = 0; j < 20; j++) { const y = 18 + j * j * 1.9 + j * 16, w = 50 + j * 4; for (let i = -Math.ceil(900 / w); i < 900 / w; i++) E(x, i * w + (j % 2) * w / 2, y, w * .43, 7 + j * .8, ['#bcae9c', '#9a8c80', '#a89684'][(i + j * 2 + 60) % 3]); }
  });
}
Object.assign(M, { duaCay, coBui, tang, voOc, ocThan, ocMuon, baiBien, catGan, muiTenTo, rauMuongBien, cayBach, coTrang, gianKhoan, saLan, tauKeo, xoayNuoc, muiKhoanHoa, lucBinh, lau, giayHoa, muoiThan, loThan, khoiDen, cucBot, hopBot, ngoiSaoBot, timBot, dienThoaiBan, ngua, muPhot, muPhuNu, sungSaoLa, saoLa, hopSoSung, rungGia, duongXi, nhaGo, mayBayAnh, fale, xuongCanh, tauBuom, toLich, sanGach, banGoTruoc: banGo });
})();

return M;
})();
