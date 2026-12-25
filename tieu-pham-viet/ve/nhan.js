// nhan.js - nhan vat dau to: mat, toc, tay chan, trang phuc. Goc toa do: diem dat chan, y am la len. Nguoi cao ~785 don vi, dau ~400.
// ---- bieu cam: so de noi suy, chu de doi han ----
const MAT0 = { mo: 1, mi: 0, duoi: 0, trong: 1, lx: 0, ly: 0, may: 0, mayG: 0, mw: 42, mm: 0, mc: .25, ml: 0, rang: 1, do: .25, mohoi: 0, xam: 0, gan: 0, le: 0, run: 0, lechMi: 0, kieu: 'thuong' };
const MAT = {
  thuong: {}, vui: { mc: 1, mw: 62, mm: .35, do: .6, duoi: .25, may: .3 }, cuoi: { kieu: 'cung', mc: 1, mw: 74, mm: .75, do: .7, may: .5 },
  gian: { mo: .82, mi: -.55, trong: .62, may: -.55, mayG: 1, mw: 58, mm: .15, mc: -.7, gan: 1, do: .5 },
  gao: { mo: 1.05, mi: -.6, trong: .42, may: -.4, mayG: 1.15, mw: 84, mm: .9, mc: -.35, gan: 1, do: .7, run: .4 },
  so: { mo: 1.28, trong: .36, may: .7, mayG: -.8, mw: 58, mm: .3, mc: -.9, xam: .75, mohoi: 1, run: .8, do: 0 },
  soc: { mo: 1.42, trong: .2, may: 1, mayG: -.3, mw: 40, mm: .85, mc: -.1, xam: .3, mohoi: .5, do: 0, rang: 0 },
  nghi: { mo: .62, mi: -.15, lx: .7, may: -.1, mayG: .35, lechMi: .8, mw: 34, mc: -.35, ml: .5, trong: .85 },
  khinh: { mo: .42, may: -.1, mayG: 0, mw: 46, mc: -.12, trong: .85, do: 0 },
  guong: { mo: 1, lx: -.9, ly: -.2, trong: .5, may: .7, mayG: -.65, mw: 72, mm: .24, mc: .85, mohoi: 1, do: .9 },
  dacy: { mo: .55, mi: .1, mc: .9, ml: .45, mw: 56, may: .2, mayG: .4, do: .4 },
  buon: { mo: .8, mi: .45, may: .2, mayG: -.9, mw: 36, mc: -.8, ly: .4, le: .5 }, khoc: { kieu: 'nham', may: .2, mayG: -1, mw: 78, mm: .95, mc: -.5, le: 1, do: .8, run: .5 },
  nham: { kieu: 'nham', mc: .1, mw: 36 }, tinh: { mo: .5, mc: .05, mw: 26, trong: .95, do: 0 }, laodao: { kieu: 'xoay', mm: .4, mw: 44, mc: -.3 },
};
const layMat = m => typeof m === 'string' ? { ...MAT0, ...(MAT[m] || (() => { throw new Error('khong co bieu cam ' + m); })()) } : { ...MAT0, ...(m.goc ? MAT[m.goc] : {}), ...m };
const tron = (a, b, k) => { const r = {}; for (const i in b) r[i] = typeof b[i] === 'number' ? lerp(a[i] ?? 0, b[i], k) : (k < .5 ? a[i] ?? b[i] : b[i]); return r; };

// ---- mat, long may, mieng ----
function mat1(g, x, y, s, M, o) {
  const { rx = 47, ry = 60, tron: ir = 34, mau: mi = '#5b2f16', day = 11, mi2 = 0, khe = 0 } = o, side = s;
  g.save(); g.translate(x, y); g.scale(o.hep || 1, 1);
  if (M.kieu === 'cung' || M.kieu === 'nham') { const d = M.kieu === 'cung' ? -1 : 1; net(g, dt(`M${-rx} ${8 * d * -1} Q0 ${d * 44} ${rx} ${8 * d * -1}`), day); if (mi2) net(g, dt(`M${side * rx} ${-6 * d} l${side * 14} ${-10}`), day * .7); g.restore(); return; }
  if (M.kieu === 'xoay') { to(g, el(0, 0, rx, rx), '#fff'); net(g, el(0, 0, rx, rx), 5); const p = new Path2D(); for (let i = 0; i < 40; i++) { const a = i * .42 + (M.t || 0) * 9, r = i; i ? p.lineTo(Math.cos(a) * r, Math.sin(a) * r) : p.moveTo(0, 0); } net(g, p, 5); g.restore(); return; }
  const mo = clamp(M.mo * (M.chop ?? 1), .04, 1.6), R0 = ry * Math.max(1, mo), top = -ry * mo - (mo > 1 ? 2 : 0), bot = ry * (1 - .45 * M.duoi) * (mo < 1 ? lerp(.62, 1, mo) : 1 + (mo - 1) * .3);
  const ng = M.mi * 26 * side, le = M.lechMi && side > 0 ? -M.lechMi * 16 : 0;  // nghieng mi tren: am = xech vao trong (gian)
  const yT = side > 0 ? top - ng + le : top + 0 + le, inn = -side * rx, out = side * rx, yIn = top * .35 + M.mi * -62 + le, yOut = top * .35 + M.mi * 20 + le;
  const p = new Path2D(); p.moveTo(inn, yIn * .5 + 4); p.bezierCurveTo(inn * .9, top * 1.12 - M.mi * 76 + le, out * .75, top * 1.12 + M.mi * 10 + le, out, yOut * .6 + 4); p.bezierCurveTo(out * .98, bot * .9, out * .5, bot * 1.05, 0, bot * 1.05); p.bezierCurveTo(inn * .5, bot * 1.05, inn * .98, bot * .9, inn, yIn * .5 + 4); p.closePath();
  to(g, p, '#fffdf6'); g.save(); g.clip(p);
  const k = M.trong, ix = M.lx * rx * .42, iy = M.ly * ry * .35 + (mo < .7 ? 4 : 0), r = ir * lerp(.5, 1, clamp(k)) * (k > 1 ? k : 1) * (k < .5 ? k / .5 * .75 + .25 : 1);
  if (khe) { to(g, el(ix, iy, r * 1.25, r * 1.25), rg(g, ix, iy + r * .4, 0, r * 1.4, [sang(mi, .5), mi, toi(mi, .5)])); net(g, el(ix, iy, r * 1.25, r * 1.25), 3); to(g, el(ix, iy, r * lerp(.9, .24, clamp(khe)), r * 1.02), '#140b10'); }
  else { to(g, el(ix, iy, r, r * 1.12), rg(g, ix, iy + r * .5, 0, r * 1.5, [sang(mi, .35), mi, toi(mi, .55)])); net(g, el(ix, iy, r, r * 1.12), 3.5); to(g, el(ix, iy, r * .56, r * .64), '#140b10'); }
  to(g, el(ix - r * .34, iy - r * .42, r * .32, r * .36), '#fff'); to(g, el(ix + r * .36, iy + r * .4, r * .16, r * .16), 'rgba(255,255,255,.8)');
  g.globalCompositeOperation = 'multiply'; g.fillStyle = lg(g, 0, top, 0, top + ry * .9, ['rgba(120,90,130,.65)', 'rgba(120,90,130,0)']); g.fillRect(-rx * 1.2, top * 1.2 + le, rx * 2.4, ry * 1.2); g.restore();
  net(g, p, 4.5);
  const m = new Path2D(); m.moveTo(inn, yIn * .5 + 4); m.bezierCurveTo(inn * .9, top * 1.12 - M.mi * 76 + le, out * .75, top * 1.12 + M.mi * 10 + le, out, yOut * .6 + 4); net(g, m, day);
  if (mi2) for (const [a, b, c, d] of [[.98, .45, 20, -12], [.82, .75, 14, -20]]) net(g, dt(`M${out * a} ${(yOut * .6) * b * 1.2} l${side * c} ${d}`), day * .62);
  if (mo < .75) net(g, dt(`M${inn * .7} ${top - 14 + le} Q0 ${top - 24 + le} ${out * .8} ${top - 12 + le}`), 4, rgba(NET, .55));
  g.restore();
}
function long1(g, x, y, s, M, o) { const w = o.mayW || 50, d = o.mayD || 15, a = -M.mayG * .4 * s, le = M.lechMi && s > 0 ? -M.lechMi * 26 : 0; g.save(); g.translate(x + (M.mayG > 0 ? -s * 9 * M.mayG : 0), y - M.may * 26 + le + (M.mayG > .6 ? 10 * M.mayG : 0)); g.rotate(a); g.scale(s, 1);
  const p = dt(`M${-w} ${d * .5} C${-w * .6} ${-d * 1.3} ${w * .4} ${-d * 1.5} ${w} ${d * .1} C${w * .4} ${-d * .3} ${-w * .5} ${d * .2} ${-w} ${d * .5} Z`); net(g, p, 7, o.mayM || NET); to(g, p, o.mayM || NET); g.restore(); }
function mieng(g, M, o = {}) { // tam tai (0,0)
  const noi = M.noi || 0, nh = M.nhip || 0, mm = noi > .04 ? Math.max(M.mm * .45, .16 + noi * .85) : M.mm, w = M.mw * (noi > .04 ? 1 - .2 * nh : 1), c = M.mc, cy = -c * 15, sk = M.ml * 16, si = o.s || 1; g.save(); g.scale(si, si);
  if (mm < .07) { const p = dt(`M${-w} ${cy + sk} Q0 ${-cy * 1.7} ${w} ${cy - sk}`); net(g, p, 10); if (Math.abs(c) > .5) for (const s of [-1, 1]) net(g, dt(`M${s * w - s * 3} ${cy - s * sk - 7} q${s * 9} 4 ${s * 5} 13`), 6); g.restore(); return; }
  const tr = c >= 0 ? cy + 12 * c : cy - 34 * -c - mm * 14, d = cy + mm * 104, bw = c >= 0 ? .82 : 1.02;
  const p = new Path2D(); p.moveTo(-w, cy + sk); p.bezierCurveTo(-w * .55, tr + sk * .5, w * .55, tr - sk * .5, w, cy - sk); p.bezierCurveTo(w * bw, d * .92, w * .4, d, 0, d); p.bezierCurveTo(-w * .4, d, -w * bw, d * .92, -w, cy + sk); p.closePath();
  khoi(g, p, lg(g, 0, tr, 0, d, ['#3d0b18', '#7a1526']), { vien: 5.5, trong: g => { to(g, el(0, d + 4, w * .66, (d - tr) * .42), '#e8606b'); to(g, el(0, d - 4, w * .3, (d - tr) * .22), '#f58b90');
    if (M.rang > .4) { const h = Math.min(20, (d - tr) * .3); const q = new Path2D(); q.moveTo(-w, cy + sk - 20); q.lineTo(w, cy - sk - 20); q.lineTo(w * .92, tr + h + 6 + (c >= 0 ? 0 : 14)); q.quadraticCurveTo(0, tr + h + 12, -w * .92, tr + h + 6 + (c >= 0 ? 0 : 14)); q.closePath(); to(g, q, '#fffaf0'); net(g, q, 3, rgba(NET, .5)); if (o.sun) { to(g, hop(4, tr - 4, 17, h + 12, 3), '#3d0b18'); }
      if (M.gao > .5 || (c < 0 && mm > .7)) to(g, hop(-w * .6, d - 15, w * 1.2, 24, 8), '#fff6ea'); } } });
  g.restore();
}
// dau hieu truyen tranh tren mat
function giotMoHoi(g, x, y, s, a = 1) { g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s); khoi(g, dt('M0 -30 C16 -8 21 4 21 13 A21 21 0 0 1 -21 13 C-21 4 -16 -8 0 -30 Z'), lg(g, 0, -30, 0, 34, ['#eafaff', '#7cc8ee']), { vien: 5 }); to(g, el(-7, 14, 5, 8), '#fff'); g.restore(); }
function ganGian(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); for (const [w, c] of [[17, NET], [9, '#ff4a3a']]) for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4 + .3); net(g, dt('M9 26 Q9 9 26 9'), w, c); g.restore(); } g.restore(); }
function xamMat(g, p, a, x, y0, y1) { g.save(); g.clip(p); g.globalAlpha *= a; g.globalCompositeOperation = 'multiply'; g.fillStyle = lg(g, 0, y0, 0, y1, ['#54607f', '#7e88a6', '#ffffff']); g.fillRect(x - 320, y0 - 50, 640, y1 - y0 + 50); g.globalCompositeOperation = 'source-over'; for (let i = -7; i <= 7; i++) { const d = (.45 + .5 * hash(i + 40)) * (y1 - y0); net(g, dt(`M${x + i * 26} ${y0} v${d}`), 4, 'rgba(40,40,74,.55)'); } g.restore(); }

// ---- ban tay ----
// goc (0,0) la co tay, truc x chi ra dau ngon, ngon cai o phia y am. Rieng 'cam': truc x la can do vat, cac ngon quan ngang can.
function banTay(g, x, y, kieu, goc, c, s = 1, side = 1) {
  g.save(); g.translate(x, y); g.rotate(goc); g.scale(s, s * side); const f = lg(g, -10, -30, 20, 34, [sang(c, .16), c, toi(c, .14)]);
  const ng = (x, y, a, d, r) => { const p = new Path2D(), q = new Path2D(); q.roundRect(-r, -r, d + r * 2, r * 2, r); p.addPath(q, new DOMMatrix().translate(x, y).rotate(a * 180 / Math.PI)); return p; };
  if (kieu === 'xoe') { gop(g, [hop(-10, -25, 52, 50, 20), ng(34, -18, -.3, 24, 8.5), ng(38, -6, -.09, 31, 9), ng(38, 7, .12, 28, 9), ng(33, 18, .36, 19, 8), ng(10, -16, -.95, 27, 9.5)], f); net(g, dt('M14 -14 Q24 0 14 16'), 3, rgba(toi(c, .5), .55)); }
  else if (kieu === 'cam') { gop(g, [hop(-27, -26, 54, 52, 20)], f); for (let i = 0; i < 4; i++) khoi(g, hop(-27 + i * 13.5, -9 - (i === 1 || i === 2 ? 3 : 0), 13.5, 36, 6.7), f, { vien: 1.8 }); khoi(g, ng(-8, -17, .12, 24, 8.5), f, { vien: 2 }); }
  else { const chi = kieu === 'chi', n = chi ? 3 : 4; gop(g, [hop(-10, -25, 50, 50, 19), ...(chi ? [ng(26, -14, -.03, 47, 9.5)] : [])], f); for (let i = 0; i < n; i++) khoi(g, hop(22, (chi ? -5 : -25) + i * (chi ? 10.5 : 12.5), 21, chi ? 10.5 : 12.5, 5.4), f, { vien: 1.8 }); khoi(g, ng(6, -12, .42, 23, 8), f, { vien: 2 }); }
  g.restore(); }
// ---- canh tay: hai doan xuong, khuyu that ----
const TREN = 116, DUOI = 112, VOI = 232;                      // dai canh tay tren, cang tay, tam voi toi da tinh tu vai
// b: khuyu gap ve ben nao (-1..1). Chon mot lan cho moi tu the roi noi suy, nen khuyu khong nhay ben giua chung
function xuong(sx, sy, hx, hy, b) { let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1; if (d > VOI) { dx *= VOI / d; dy *= VOI / d; d = VOI; } const m = clamp((TREN * TREN - DUOI * DUOI + d * d) / (2 * d), -TREN, TREN), h = Math.min(Math.sqrt(Math.max(0, TREN * TREN - m * m)), 92) * b, ux = dx / d, uy = dy / d, tr = Math.min(m, d * .75); return { e: [sx + ux * tr - uy * h, sy + uy * tr + ux * h], h: [sx + dx, sy + dy] }; }
function chonKhuyu(r, s) { const sx = s * 88, sy = -343; let tot = -1e9, kq = 1; for (const b of [-1, 1]) { const { e, h } = xuong(sx, sy, r.x, r.y, b), f = Math.atan2(h[1] - e[1], h[0] - e[0]), d = (r.k === 'cam' ? 0 : Math.cos(r.a - f)) + (e[0] - sx) * s * .009 + (e[1] - sy) * .004; if (d > tot) { tot = d; kq = b; } } return kq; }
function duongTay(v, e, h) { const c = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], p = c(v, e, .5), q = c(e, h, .5), r = []; for (let i = 0; i < 7; i++) r.push(c(v, p, i / 7)); for (let i = 0; i <= 10; i++) r.push(duong([p, e, q], i / 10)); for (let i = 1; i <= 7; i++) r.push(c(q, h, i / 7)); return r; }
const lechGoc = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
// tay ao: ong vai co gau phang, khong phai vien thuoc
function ongAo(g, pts, w0, w1, den, c, o = {}) {
  const n = 18, q = []; for (let i = 0; i <= n; i++) q.push(duong(pts, lerp(o.tu || 0, den, i / n))); const p = cong(q, false), w = (w0 + w1) / 2, [x1, y1] = q[n], [x0, y0] = q[n - 2], a = Math.atan2(y1 - y0, x1 - x0);
  const ve = (m, W, dx = 0, dy = 0, cap = 'butt') => { g.save(); g.translate(dx, dy); g.lineWidth = W; g.strokeStyle = m; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(p); g.restore(); };
  ve(NET, w + VIEN * 2); to(g, el(...q[0], w / 2 + VIEN, w / 2 + VIEN), NET); to(g, el(...q[0], w / 2, w / 2), c); ve(toi(c, .24), w); ve(c, w * .78, -w * .1, -w * .07); ve(sang(c, .16), w * .16, -w * .25, -w * .14);
  if (o.hoa) o.hoa(g, u => duong(pts, u), den);
  if (o.khongGau) return; g.save(); g.translate(x1, y1); g.rotate(a); khoi(g, hop(-9, -w * .54, 17, w * 1.08, 6), toi(c, .08), { bong: [0, -10, .4] }); g.restore(); }
// vi tri tay dat san: [x, y, kieu ban tay, goc]; s = -1 tay ben trai man hinh, 1 ben phai. Vai o (s*88, -343), voi toi da 232
const TAY = { buong: s => [s * 142, -140, 'nam', Math.PI / 2 - s * .02], hong: s => [s * 122, -222, 'nam', Math.PI / 2 + s * .75], gio: s => [s * 238, -505, 'xoe', -Math.PI / 2 + s * .3], chiPhai: s => [265 + (s < 0 ? -60 : 0), -372, 'chi', -.05], chiTrai: s => [-265 + (s > 0 ? 60 : 0), -372, 'chi', Math.PI + .05],
  chiLen: s => [s * 236, -500, 'chi', -Math.PI / 2 + s * .08], chiXuong: s => [s * 205, -195, 'chi', Math.PI / 2 - s * .4], chongCam: s => [s * 92, -372, 'nam', -Math.PI / 2 - s * .5], omMa: s => [s * 172, -468, 'xoe', -Math.PI / 2 - s * .4], thuTruoc: s => [s * 74, -262, 'nam', Math.PI / 2 + s * 1.3], xoeNgang: s => [s * 258, -330, 'xoe', s > 0 ? -.4 : Math.PI + .4], tuVe: s => [s * 122, -372, 'xoe', -Math.PI / 2 + s * .12], ban: s => [s * 172, -232, 'xoe', Math.PI / 2 - s * .35], chamKhan: s => [s * 84, -386, 'nam', -Math.PI / 2 - s * .85] };
const layTay = (v, s) => { if (!v) v = 'buong'; if (v.x !== undefined) return v; const r = typeof v === 'string' ? (TAY[v] || (() => { throw new Error('khong co tu the tay ' + v); })())(s) : v, h = { x: r[0], y: r[1], k: r[2] || 'nam', a: r[3] ?? 0 }; h.b = chonKhuyu(h, s); return h; };

// ---- hoa van vai ----
function hoaVan(g, seed, c, c2, box, n = 26, r = 13) { const q = rng(seed); for (let i = 0; i < n; i++) { const x = box[0] + q() * (box[2] - box[0]), y = box[1] + q() * (box[3] - box[1]), a = q() * 6, k = r * (.75 + q() * .5); for (let j = 0; j < 5; j++) to(g, el(x + Math.cos(a + j * TAU / 5) * k * .62, y + Math.sin(a + j * TAU / 5) * k * .62, k * .42, k * .42), c); to(g, el(x, y, k * .3, k * .3), c2); } }
function khanRan(g, w = 700, o = 24) { g.fillStyle = '#f4efe4'; g.fillRect(-w, -w, w * 2, w * 2); g.fillStyle = 'rgba(28,24,34,.62)'; for (let i = -w; i < w; i += o) { g.fillRect(i, -w, o / 2, w * 2); g.fillRect(-w, i, w * 2, o / 2); } }

// ---- nguoi ----
// N: ho so nhan vat {da, toc, mat, nguoi:{...}, ve:{tocSau, tocTruoc, ao, dau, tay}}; T: tu the dang noi suy
function veNguoi(g, N, T, t) {
  const s = (T.s || 1) * (N.co || 1), M = { ...T.mat, noi: T.noi || 0, nhip: T.nhip || 0, chop: T.chop ?? 1, t }, L = T.sang ?? -1; // L=-1: nguon sang ben trai
  const run = M.run ? Math.sin(t * 75 + (N.seed || 0)) * 3.2 * M.run : 0, nen = T.nen || 0, tho = Math.sin(t * 2.3 + (N.seed || 0)) * .008;
  g.save(); g.translate(T.x, T.y); g.scale(s, s);
  if (!T.khongBong) { const h = T.nhay || 0; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(40,16,50,.75)'], [.55, 'rgba(40,16,50,.45)'], [1, 'rgba(40,16,50,0)']]); g.translate(12 * -L, 4); g.scale(190 * (1 - h / 900), 34 * (1 - h / 900)); g.fill(el(0, 0, 1, 1)); g.restore(); }
  VIEN = 9 / Math.pow(Math.max(.3, s * (g.getTransform().a / Math.max(.01, s) || 1)), .35); VIEN = clamp(VIEN, 6.5, 12);
  g.translate(run, -(T.nhay || 0)); g.rotate((T.nghieng || 0)); g.scale(1 + nen * .5, 1 - nen + tho);
  const B = N.nguoi, q = clamp(T.quay || 0, -1, 1), bx = q * 14, yC = -185, yV = -385, tl = layTay(T.tayT, -1), tr = layTay(T.tayP, 1), bong = [L * 26, -16, .55], ria = [-L * 9, 7, .5];
  const S = { q, M, bong, ria, L, tre: T.tre || 0, treY: T.treY || 0, t, T };
  const vai = si => [si * (B.vai || 88) + bx, yV + 42];
  const tay = (h, si) => { const v = vai(si), X = xuong(v[0], v[1], h.x, h.y, h.b), pts = duongTay(v, X.e, X.h), day = B.day || 1, f = Math.atan2(X.h[1] - X.e[1], X.h[0] - X.e[0]), cam = T.cam && T.cam.tay === (si < 0 ? 'T' : 'P');
    // co tay gap co muc; ngon cai huong len khi tay ngang, huong vao nguoi khi tay doc
    const goc = h.k === 'cam' ? h.a : f + clamp(lechGoc(h.a, f), -.95, .95), cx = Math.cos(goc), mat = Math.abs(cx) > .7 ? Math.sign(cx) : (Math.sin(goc) < 0 ? si : -si);
    if (cam) { g.save(); g.translate(...X.h); if (T.cam.sau) T.cam.sau(g, h); else { g.rotate(goc); T.cam.ve(g); } g.restore(); }
    const ban = () => banTay(g, X.h[0], X.h[1], h.k, goc, N.da, .96 + (day - 1) * .5, mat), da1 = (o = {}) => ong(g, pts, 46 * day, 36 * day, N.da, o);
    if (!B.tayAo) { da1(); ban(); return; }
    // vai ao lien voi than: phan ong tay nam trong than, sat vai, khong ve (bo vien tron noi tren nguc)
    const w0 = (B.rongTay || 66) * .94, w1 = (B.rongTay2 || 62) * .94, ngoai = new Path2D(LON), hoa = N.ve.vanTay, gap = Math.hypot(X.h[0] - v[0], X.h[1] - v[1]) < 120, dai = B.tayAo > .6; ngoai.addPath(el(v[0] - si * 8, v[1], w0 / 2 + VIEN + 10, w0 / 2 + VIEN + 3));
    const khoet = fn => { if ((X.e[0] - v[0]) * si < -40) { fn(); return; } for (const trong of [0, 1]) { g.save(); if (trong) { g.clip(than); g.clip(ngoai, 'evenodd'); } else { const q = new Path2D(LON); q.addPath(than); g.clip(q, 'evenodd'); } fn(); g.restore(); } };
    if (!gap) { khoet(da1); ban(); khoet(() => ongAo(g, pts, w0, w1, B.tayAo, B.ao, { hoa })); return; }
    // tay gap sat vai: cang tay va ban tay nam truoc canh tay tren
    khoet(() => ongAo(g, pts, w0, w1, dai ? .52 : B.tayAo, B.ao, { hoa, khongGau: dai })); da1({ tu: .5 }); ban(); if (dai) ongAo(g, pts, w0, w1, B.tayAo, B.ao, { hoa, tu: .47 }); };
  const dauY = -572 + (T.gat || 0) * 16, dauX = bx * 1.6 + (T.dauX || 0);
  const trongDau = fn => { const c = (N.mat.ry || 182) * 1.03, k = N.mat.k ?? .84; g.save(); g.translate(dauX, dauY + 150); g.rotate((T.ngoeo || 0)); g.translate(0, c - 150); g.scale(k, k); g.translate(0, -c); fn(); g.restore(); };
  if (N.ve.tocSau) trongDau(() => N.ve.tocSau(g, N, S));
  // chan
  if (!T.giauChan) for (const si of [-1, 1]) { const cx = si * (B.chan || 58), nhac = (si < 0 ? T.chanT : T.chanP) || [0, 0]; const pc = [cx * 1.06 + nhac[0], -18 - nhac[1]]; ong(g, [[cx * .8 + bx * .5, yC - 8], [cx + nhac[0] * .4 + si * 4, -96 - nhac[1] * .6], pc], 62, 46, N.da); if (B.quan) ong(g, [[cx * .8 + bx * .5, yC - 8], [cx + nhac[0] * .4 + si * 4, -96 - nhac[1] * .6], pc], B.rongQuan || 82, B.rongQuan2 || 78, B.quan, { den: B.daiQuan || .5, cap: 'round' });
    khoi(g, dt(`M${pc[0] - 40 + q * 10} ${pc[1] + 20} q-4 -30 26 -36 q34 -6 ${46 + q * 12} 12 q12 14 4 24 z`), N.da, { bong }); khoi(g, hop(pc[0] - 46 + q * 12, pc[1] + 12, 96, 14, 7), B.dep || '#3f6fb0'); net(g, dt(`M${pc[0] - 22 + q * 12} ${pc[1] + 10} Q${pc[0] + 4 + q * 14} ${pc[1] - 26} ${pc[0] + 34 + q * 14} ${pc[1] + 10}`), 9, B.dep || '#3f6fb0'); }
  // than
  const w0 = B.vaiR || 104, w1 = B.hong || 128, bung = B.bung || 0;
  const than = dt(`M${-w0 + 26 + bx} ${yV} C${-w0 - 14 + bx} ${yV + 14} ${-w1 - 8 - bung + bx * .6} ${yC - 96} ${-w1} ${yC + (B.daiAo || 12)} Q0 ${yC + 26 + (B.daiAo || 12)} ${w1} ${yC + (B.daiAo || 12)} C${w1 + 8 + bung + bx * .6} ${yC - 96} ${w0 + 14 + bx} ${yV + 14} ${w0 - 26 + bx} ${yV} Z`);
  if (B.quan) khoi(g, hop(-w1 * .82, yC - 24, w1 * 1.64, 70, 30), B.quan, { bong });
  khoi(g, than, lg(g, 0, yV, 0, yC + 20, [sang(B.ao, .14), B.ao, toi(B.ao, .2)]), { bong, ria, trong: g => { if (N.ve.vanAo) N.ve.vanAo(g, S, yV, yC); g.globalCompositeOperation = 'multiply'; g.fillStyle = rg(g, 0, yV + 6, 20, 150, [[0, 'rgba(60,20,60,.6)'], [1, 'rgba(60,20,60,0)']]); g.fillRect(-170, yV, 340, 170); } });
  if (N.ve.ao) N.ve.ao(g, N, S, yV, yC);
  // tay cham cam, mat thi ve truoc dau; tay vat ngang nguc thi ve tren khan choang
  const lop = h => h.truoc || h.y < -365 ? 2 : Math.abs(h.x) < 110 ? 1 : 0, veTay = k => { if (lop(tl) === k) tay(tl, -1); if (lop(tr) === k) tay(tr, 1); }; veTay(0);
  if (N.ve.khoac) N.ve.khoac(g, N, S, yV, yC); veTay(1);
  trongDau(() => veDau(g, N, S));
  veTay(2);
  g.restore();
}
function duongMat(F) { const { rx = 200, ry = 182, ma = 1.03, cam = .5 } = F; return dt(`M0 ${-ry} C${rx * .62} ${-ry} ${rx} ${-ry * .62} ${rx} ${-ry * .06} C${rx * 1.02} ${ry * .3} ${rx * ma} ${ry * .62} ${rx * (cam + .16)} ${ry * .86} Q${rx * cam * .55} ${ry * 1.03} 0 ${ry * 1.03} Q${-rx * cam * .55} ${ry * 1.03} ${-rx * (cam + .16)} ${ry * .86} C${-rx * ma} ${ry * .62} ${-rx * 1.02} ${ry * .3} ${-rx} ${-ry * .06} C${-rx} ${-ry * .62} ${-rx * .62} ${-ry} 0 ${-ry} Z`); }
function veDau(g, N, S) {
  const F = N.mat, { q, M, bong, ria, T } = S, rx = F.rx || 200, ry = F.ry || 182, fx = q * 56, fy = 14 + (T.gat || 0) * 20, d = N.da, mt = duongMat(F);
  for (const si of [-1, 1]) if (q * si < .72) { const ex = si * (rx - 4) - q * 26; khoi(g, el(ex, 18, 30, 40), lg(g, 0, -20, 0, 60, [d, toi(d, .18)]), { bong }); net(g, dt(`M${ex + si * 10} 4 q${si * -18} 10 ${si * -6} 28`), 5, rgba(toi(d, .6), .8)); }
  khoi(g, mt, lg(g, 0, -ry, 0, ry, [sang(d, .12), d, toi(d, .1)]), { bong, ria, trong: g => {
    g.fillStyle = rg(g, fx * .6 - S.L * -60, -10, 10, 210, [[0, rgba(sang(d, .5), .55)], [1, rgba(d, 0)]]); g.fillRect(-260, -220, 520, 440);
    for (const si of [-1, 1]) { const a = .3 + .5 * M.do; g.fillStyle = rg(g, fx + si * 118, 78, 4, 62, [[0, rgba('#f0614f', a)], [1, rgba('#f0614f', 0)]]); g.fillRect(fx + si * 118 - 70, 8, 140, 140); }
    if (N.ve.bongToc) { g.save(); g.globalCompositeOperation = 'multiply'; g.translate(0, 22); g.fillStyle = 'rgba(150,80,90,.5)'; g.fill(N.ve.bongToc(S)); g.restore(); } } });
  if (N.ve.nepDa) N.ve.nepDa(g, N, S, fx, fy);
  if (M.xam > .02) xamMat(g, mt, clamp(M.xam), fx, -ry, 50);
  if (N.ve.duoiMat) N.ve.duoiMat(g, N, S, fx, fy);
  // mui, mieng
  const my = fy + 92 + (F.miengY || 0); 
  g.save(); g.translate(fx * 1.12, my); mieng(g, M, { sun: F.sun }); g.restore();
  if (F.mui === 'to') { khoi(g, dt(`M${fx * 1.35 - 26} ${fy + 58} C${fx * 1.35 - 40} ${fy + 34} ${fx * 1.35 - 12} ${fy + 34} ${fx * 1.35 - 6} ${fy + 6} C${fx * 1.35 + 14} ${fy + 28} ${fx * 1.35 + 42} ${fy + 34} ${fx * 1.35 + 28} ${fy + 58} Q${fx * 1.35} ${fy + 70} ${fx * 1.35 - 26} ${fy + 58} Z`), sang(d, .05), { vien: 0, bong: [S.L * 10, -7, .5] }); net(g, dt(`M${fx * 1.35 - 28} ${fy + 56} q-10 -16 8 -22 M${fx * 1.35 + 30} ${fy + 56} q10 -16 -8 -22 M${fx * 1.35 - 24} ${fy + 60} Q${fx * 1.35} ${fy + 72} ${fx * 1.35 + 26} ${fy + 60}`), 6); }
  else net(g, dt(`M${fx * 1.35 - 13} ${fy + 46} q13 13 26 0`), 7, toi(d, .72));
  if (N.ve.truocMieng) N.ve.truocMieng(g, N, S, fx * 1.2, my);
  const O = { ...F.con, mi2: F.miCong ? 1 : 0 };
  for (const si of [-1, 1]) { const xa = q * si > 0 ? 1 - .3 * Math.abs(q) : 1, x = fx + si * (F.cach || 84) * (1 - .1 * Math.abs(q)) * (q * si > 0 ? .93 : 1); mat1(g, x, fy + (F.matY || 0), si, M, { ...O, hep: xa }); long1(g, x + si * 2, fy - 82 + (F.matY || 0) - (M.mo > 1 ? (M.mo - 1) * 36 : 0), si, M, { mayM: N.mayM || N.toc, mayW: (F.mayW || 48) * xa, mayD: F.mayD }); if (M.le > .2) { const lx = x + si * 14, k = (S.t * 1.6 + (si > 0 ? .4 : 0)) % 1; if (M.le > .7) { g.fillStyle = 'rgba(140,214,250,.85)'; g.fillRect(lx - 11, fy + 30, 22, 110); } giotMoHoi(g, lx, fy + 50 + k * 90, .62, 1 - k * .4); } }
  if (N.ve.kinh) N.ve.kinh(g, N, S, fx, fy);
  N.ve.tocTruoc(g, N, S);
  if (M.gan > .3) { const k = clamp(M.gan) * (1 + .12 * Math.sin(S.t * 14)); ganGian(g, 128 + fx * .3, -118, 1.25 * k); }
  if (M.mohoi > .2) { const k = (S.t * .9) % 1; giotMoHoi(g, -178 + fx * .3, -60 + k * 90, 1.05 * M.mohoi, 1 - Math.pow(k, 3)); if (M.mohoi > .8) giotMoHoi(g, 186 + fx * .3, -96 + ((S.t * .9 + .45) % 1) * 80, .8, 1); }
}

// ---- toc: mang + soi ----
function soi(g, p, c, ds, w = 4, a = .5) { g.save(); g.clip(p); for (const d of ds) net(g, dt(d), w, rgba(c, a)); g.restore(); }
const mangToc = (g, p, c, S, o = {}) => khoi(g, p, lg(g, 0, -230, 0, 60, [sang(c, .22), c, toi(c, .35)]), { bong: S.bong, ria: S.ria, ...o });

const VAI = {
  // Ba ngoai: bui toc bac, kinh gong tron, ao ba ba hoa, khan ran vat vai
  baNgoai: (o = {}) => ({ ten: 'bà ngoại', seed: 3, da: '#eab48c', toc: '#cfc9d2', mayM: '#8d8593', co: .95, mat: { rx: 198, ry: 180, ma: 1.1, cam: .56, cach: 82, con: { mau: '#4a2a18', rx: 44, ry: 52 }, mayW: 44, mayD: 14, matY: -4 },
    nguoi: { ao: o.ao || '#7b3f78', quan: '#2a2230', daiQuan: .86, rongQuan: 92, rongQuan2: 88, tayAo: .86, rongTay: 70, rongTay2: 74, hong: 146, vaiR: 104, daiAo: 40, dep: '#8a4b2a' },
    ve: {
      tocSau: (g, N, S) => { const x = -S.q * 40 - S.tre * .8; khoi(g, el(x, -222 + S.treY * .3, 74, 62), lg(g, 0, -290, 0, -160, [sang(N.toc, .4), N.toc, toi(N.toc, .3)]), { bong: S.bong, ria: S.ria }); soi(g, el(x, -222, 74, 62), toi(N.toc, .5), [`M${x - 60} -230 q50 -40 110 0`, `M${x - 56} -212 q56 -30 112 4`, `M${x - 40} -258 q40 -20 80 4`], 5); net(g, dt(`M${x - 104} -240 L${x + 100} -206`), 17); net(g, dt(`M${x - 104} -240 L${x + 100} -206`), 8, '#c98a3a'); to(g, el(x - 106, -241, 11, 11), '#3fa071'); },
      bongToc: S => dt(`M-230 -230 H230 V-20 C190 -60 150 -120 ${40 + S.q * 60} -150 C-60 -140 -170 -90 -212 0 L-240 0 Z`),
      tocTruoc: (g, N, S) => { const a = S.q * 60; const p = dt(`M-206 18 C-232 -120 -150 -218 0 -218 C150 -218 232 -120 206 18 C196 -40 176 -92 ${70 + a} -148 Q${a} -168 ${-70 + a} -146 C-176 -92 -196 -40 -206 18 Z`); mangToc(g, p, N.toc, S); soi(g, p, toi(N.toc, .55), [`M${a} -156 Q${a * .6} -190 0 -220`, `M${40 + a} -150 Q130 -160 176 -96`, `M${-40 + a} -150 Q-130 -160 -176 -96`, `M${66 + a} -146 Q160 -130 196 -40`, `M${-66 + a} -146 Q-160 -130 -196 -40`, `M${20 + a} -156 Q80 -200 130 -178`, `M${-20 + a} -156 Q-80 -200 -130 -178`], 4.5, .55); net(g, dt(`M-196 -10 q${-20 - S.tre} 30 ${-6 - S.tre * 1.4} 58 M196 -10 q${20 - S.tre} 30 ${6 - S.tre * 1.4} 58`), 7, toi(N.toc, .3)); },
      nepDa: (g, N, S, fx, fy) => { const c = rgba('#7a3a2a', .6); for (const s of [-1, 1]) { net(g, dt(`M${fx + s * 40} ${fy + 62} q${s * 34} 22 ${s * 30} 56`), 5, c); net(g, dt(`M${fx + s * 134} ${fy - 2} l${s * 20} -10 M${fx + s * 136} ${fy + 10} l${s * 22} 2 M${fx + s * 132} ${fy + 22} l${s * 18} 12`), 4, c); } net(g, dt(`M${fx - 44} ${fy - 122} q44 -12 88 0`), 4, c); },
      kinh: (g, N, S, fx, fy) => { if (o.kinh === false) return; for (const s of [-1, 1]) { const xa = S.q * s > 0 ? 1 - .3 * Math.abs(S.q) : 1, x = fx + s * 82 * (S.q * s > 0 ? .86 : 1), p = el(x, fy + 4, 66 * xa, 70); g.save(); g.globalAlpha = .16; to(g, p, '#dff4ff'); g.restore(); net(g, p, 15); net(g, p, 7, '#d9a441'); net(g, dt(`M${x - 40 * xa} ${fy - 22} l${26 * xa} -24`), 7, 'rgba(255,255,255,.75)'); } net(g, dt(`M${fx - 16} ${fy - 4} q16 -13 32 0`), 13); net(g, dt(`M${fx - 16} ${fy - 4} q16 -13 32 0`), 6, '#d9a441'); },
      vanAo: g => hoaVan(g, 5, '#f3b7cf', '#ffe08a', [-190, -400, 190, -120], 34, 14), vanTay: (g, f, d) => { for (const u of [.24, .46, .68]) { const [x, y] = f(u * d); hoaVan(g, 1, '#f3b7cf', '#ffe08a', [x - 6, y - 6, x + 6, y + 6], 1, 14); } },
      ao: (g, N, S, yV, yC) => { const x = S.q * 26; net(g, dt(`M${x} ${yV + 30} Q${x + 5} ${yC - 60} ${x - 2} ${yC + 60}`), 5); for (let i = 0; i < 4; i++) khoi(g, el(x + 2, yV + 78 + i * 42, 6.5, 6.5), '#fff2d8', { vien: 4 }); },
      khoac: (g, N, S, yV) => { const x = S.q * 20, tr = S.tre; for (const [s, L] of [[-1, 176], [1, 142]]) { const p = dt(`M${x + s * 84} ${yV - 2} C${x + s * 118} ${yV + 40} ${x + s * 80 - tr} ${yV + 90} ${x + s * 84 - tr * 1.6} ${yV + L} L${x + s * 26 - tr * 1.6} ${yV + L + 6} C${x + s * 28 - tr} ${yV + 90} ${x + s * 44} ${yV + 40} ${x + s * 24} ${yV + 14} Z`); khoi(g, p, '#f4efe4', { bong: S.bong, trong: g => { g.save(); g.translate(x + s * 60, yV); g.rotate(s * .08); khanRan(g, 260, 25); g.restore(); if (s > 0 && S.T.phongKhan) { } } }); for (let i = 0; i < 6; i++) net(g, dt(`M${x + s * 28 - tr * 1.6 + s * i * 11} ${yV + L + 6} v16`), 5); if (s > 0 && S.T.phongKhan) { khoi(g, el(x + 62 - tr, yV + 86, 43, 34), '#f4efe4', { bong: S.bong, trong: g => { g.save(); g.translate(x + 60, yV + 80); g.rotate(.2); khanRan(g, 100, 25); g.restore(); } }); } } khoi(g, dt(`M${x - 92} ${yV + 6} Q${x} ${yV + 62} ${x + 92} ${yV + 6} L${x + 74} ${yV - 26} Q${x} ${yV + 6} ${x - 74} ${yV - 26} Z`), '#f4efe4', { bong: S.bong, trong: g => { g.save(); g.translate(x, yV); khanRan(g, 260, 25); g.restore(); } }); },
    } }),
  // Ba: ao thun ba lo, bung bia, ria mep, toc bu
  ba: (o = {}) => ({ ten: 'ba', seed: 11, da: '#c98656', toc: '#251a1e', co: 1.08, mat: { rx: 192, ry: 188, ma: 1.06, cam: .72, cach: 80, mui: 'to', con: { mau: '#3f2414', rx: 40, ry: 50 }, mayW: 52, mayD: 24, miengY: 18, matY: -8 },
    nguoi: { ao: o.ao || '#f2ece0', quan: o.quan || '#3d6ea8', daiQuan: .42, rongQuan: 100, rongQuan2: 104, tayAo: 0, day: 1.18, hong: 134, vaiR: 112, vai: 104, bung: 26, daiAo: 4, dep: '#d7a23c' },
    ve: {
      bongToc: S => dt(`M-230 -230 H230 V-60 L170 -100 L${120 + S.q * 50} -84 L${70 + S.q * 60} -120 L${10 + S.q * 60} -88 L${-50 + S.q * 60} -122 L${-110 + S.q * 50} -84 L-170 -110 L-230 -50 Z`),
      tocTruoc: (g, N, S) => { const a = S.q * 50, l = -S.tre; const p = dt(`M-196 0 C-226 -60 -222 -130 -190 -168 L-206 -206 L-150 -196 C-120 -232 -70 -240 -40 -232 L${-30 + l} -268 L10 -236 L${50 + l} -262 L62 -230 C120 -226 160 -200 182 -160 L214 -170 L200 -124 C222 -80 212 -40 196 0 C190 -40 182 -70 164 -104 L${118 + a} -84 L${76 + a} -126 L${16 + a} -88 L${-44 + a} -128 L${-104 + a} -86 L-164 -112 C-184 -70 -190 -40 -196 0 Z`); mangToc(g, p, N.toc, S); soi(g, p, sang(N.toc, .45), ['M-150 -170 q50 -40 100 -34', 'M-10 -200 q60 -16 110 14', 'M110 -170 q40 10 60 50'], 6, .45); },
      truocMieng: (g, N, S, x, y) => { const k = S.M.noi * 8; khoi(g, dt(`M${x} ${y - 28 - k} C${x + 24} ${y - 46 - k} ${x + 62} ${y - 34 - k} ${x + 84} ${y - 6} C${x + 56} ${y - 14 - k} ${x + 24} ${y - 14 - k} ${x} ${y - 18 - k} C${x - 24} ${y - 14 - k} ${x - 56} ${y - 14 - k} ${x - 84} ${y - 6} C${x - 62} ${y - 34 - k} ${x - 24} ${y - 46 - k} ${x} ${y - 28 - k} Z`), N.toc, { vien: 3 }); },
      nepDa: (g, N, S, fx) => { const r = rng(8); g.save(); g.clip(duongMat(N.mat)); g.fillStyle = 'rgba(50,34,44,.5)'; for (let i = 0; i < 90; i++) { const a = r() * Math.PI, d = .74 + r() * .24; g.fillRect(fx * .5 + Math.cos(a) * 184 * d, 30 + Math.sin(a) * 152 * d, 3.5, 6); } g.restore(); },
      vanAo: (g, S, yV, yC) => { for (let i = -7; i < 8; i++) { g.fillStyle = 'rgba(150,130,140,.16)'; g.fillRect(i * 22 + S.q * 10, yV, 5, 260); } g.fillStyle = 'rgba(170,120,60,.32)'; g.fill(el(46, yC - 40, 24, 16)); },
      ao: (g, N, S, yV) => { const x = S.q * 14, d = lg(g, 0, yV, 0, yV + 90, [toi(N.da, .22), N.da]); for (const s of [-1, 1]) khoi(g, dt(`M${x + s * 118} ${yV + 8} Q${x + s * 78} ${yV + 6} ${x + s * 76} ${yV + 30} Q${x + s * 80} ${yV + 92} ${x + s * 138} ${yV + 108} Z`), d, { vien: 0 }); for (const s of [-1, 1]) net(g, dt(`M${x + s * 80} ${yV + 4} Q${x + s * 74} ${yV + 88} ${x + s * 134} ${yV + 108}`), 7); khoi(g, dt(`M${x - 54} ${yV - 6} Q${x} ${yV + 104} ${x + 54} ${yV - 6} Z`), d, { vien: 6 }); },
    } }),
  // Ti: toc dua lom chom, bang ca nhan, sun rang
  ti: (o = {}) => ({ ten: 'thằng Tí', seed: 21, da: '#e6a673', toc: '#1f171c', co: .8, mat: { rx: 206, ry: 180, ma: 1.1, cam: .46, cach: 88, sun: true, con: { mau: '#5a2f12', rx: 50, ry: 62, tron: 37 }, mayW: 42, mayD: 15, matY: 2 },
    nguoi: { ao: o.ao || '#e8552f', quan: '#3a4a72', daiQuan: .5, rongQuan: 88, rongQuan2: 92, tayAo: .42, rongTay: 68, rongTay2: 74, hong: 112, vaiR: 92, vai: 76, daiAo: 22, day: .84, dep: '#2f9e8f' },
    ve: {
      bongToc: S => dt(`M-240 -230 H240 V-70 C160 -110 ${90 + S.q * 40} -128 ${S.q * 50} -122 C-90 -128 -160 -110 -240 -70 Z`),
      tocTruoc: (g, N, S) => { const a = S.q * 40, l = -S.tre * 1.2, ly = S.treY * .5; let d = 'M-204 -10'; const n = 13; for (let i = 0; i < n; i++) { const u = i / (n - 1), th = Math.PI * (1.04 - u * 1.08), R1 = 206, R2 = 252 + 22 * hash(i + 3), am = Math.PI * 1.08 / (n - 1) / 2; d += ` L${Math.cos(th) * R1} ${-Math.sin(th) * R1 * .96 - 14}`; if (i < n - 1) d += ` L${Math.cos(th - am * 1.25) * R2 + l * Math.sin(th - am)} ${-Math.sin(th - am * 1.25) * R2 * .96 - 14 + ly}`; } d += ` L204 -10 C196 -60 168 -104 ${120 + a} -116 L${84 + a} -96 L${46 + a} -128 L${6 + a} -98 L${-34 + a} -130 L${-78 + a} -98 L${-120 + a} -118 C-168 -104 -196 -60 -204 -10 Z`; const p = dt(d); mangToc(g, p, N.toc, S); soi(g, p, sang(N.toc, .5), ['M-130 -170 q60 -44 120 -40', 'M30 -206 q60 6 100 44'], 8, .4); },
      truocMieng: (g, N, S, x) => { g.save(); g.translate(S.q * 40 + 124, 92); g.rotate(-.5); khoi(g, hop(-34, -13, 68, 26, 13), '#f1cf9c', { vien: 4 }); to(g, hop(-12, -11, 24, 22, 4), '#dcae72'); g.restore(); },
      vanAo: (g, S, yV) => { g.fillStyle = '#ffd35c'; for (const y of [58, 92]) g.fillRect(-170, yV + y, 340, 17); },
      ao: (g, N, S, yV) => { const x = S.q * 14; khoi(g, dt(`M${x - 48} ${yV - 4} Q${x} ${yV + 40} ${x + 48} ${yV - 4} Z`), toi(N.da, .2), { vien: 6 }); },
    } }),
  // Ma: do bo hoa, toc kep cang cua
  ma: (o = {}) => ({ ten: 'má', seed: 31, da: '#efbb92', toc: '#3a2024', co: .98, mat: { k: .79, rx: 194, ry: 178, ma: 1.05, cam: .44, cach: 84, miCong: true, con: { mau: '#5b2f16', rx: 47, ry: 58 }, mayW: 44, mayD: 11 },
    nguoi: { ao: o.ao || '#2f9a8c', quan: o.ao || '#2f9a8c', daiQuan: .8, rongQuan: 84, rongQuan2: 86, tayAo: .46, rongTay: 70, rongTay2: 78, hong: 132, vaiR: 100, daiAo: 34, day: .92, dep: '#d9577e' },
    ve: {
      tocSau: (g, N, S) => { const x = -S.q * 36 - S.tre; khoi(g, dt(`M${x - 84} -170 C${x - 110} -260 ${x - 40} -300 ${x + 6} -286 L${x + 46 - S.tre} -330 L${x + 54} -280 C${x + 110} -270 ${x + 110} -200 ${x + 84} -170 Z`), lg(g, 0, -300, 0, -170, [sang(N.toc, .3), N.toc]), { bong: S.bong }); khoi(g, dt(`M${x - 72} -214 q-22 -50 18 -66 q14 24 8 60 M${x + 72} -214 q22 -50 -18 -66 q-14 24 -8 60 M${x - 72} -214 q72 -30 144 0 q-10 30 -72 30 q-62 0 -72 -30 Z`), '#e0457a', { vien: 6 }); },
      bongToc: S => dt(`M-240 -230 H240 V20 C200 -40 150 -100 ${-40 + S.q * 60} -140 C-120 -120 -200 -60 -210 40 L-240 40 Z`),
      tocTruoc: (g, N, S) => { const a = S.q * 56, l = S.tre; const p = dt(`M-204 40 C-240 -110 -150 -222 0 -222 C150 -222 240 -110 204 40 C${206 - l} 90 ${190 - l * 1.4} 116 ${178 - l * 1.6} 134 C182 60 186 0 160 -52 C110 -70 20 -100 ${-46 + a} -150 C-90 -90 -160 -60 -172 0 C-180 50 ${-176 - l} 90 ${-182 - l * 1.6} 128 C${-206 - l} 100 -206 70 -204 40 Z`); mangToc(g, p, N.toc, S); soi(g, p, sang(N.toc, .5), [`M${-46 + a} -154 Q0 -200 60 -212`, `M${-20 + a} -134 Q80 -150 160 -96`, `M${-60 + a} -140 Q-120 -160 -170 -80`], 5, .4); },
      vanAo: g => hoaVan(g, 15, '#ffe9a8', '#ff8a5c', [-190, -400, 190, -120], 30, 17), vanTay: (g, f, d) => { for (const u of [.3, .7]) { const [x, y] = f(u * d); hoaVan(g, 1, '#ffe9a8', '#ff8a5c', [x - 5, y - 5, x + 5, y + 5], 1, 15); } },
      ao: (g, N, S, yV, yC) => { const x = S.q * 20; khoi(g, dt(`M${x - 50} ${yV - 4} Q${x} ${yV + 62} ${x + 50} ${yV - 4} Z`), toi(N.da, .16), { vien: 6 }); net(g, dt(`M${x} ${yV + 30} V${yC + 48}`), 4.5); for (let i = 0; i < 3; i++) khoi(g, el(x, yV + 66 + i * 50, 7, 7), '#fff', { vien: 4 }); },
    } }),
  // Na: hai bim, dam vang
  na: (o = {}) => ({ ten: 'bé Na', seed: 41, da: '#f0b98c', toc: '#2b1a1e', co: .7, mat: { rx: 206, ry: 180, ma: 1.1, cam: .42, cach: 88, miCong: true, con: { mau: '#643414', rx: 51, ry: 64, tron: 39 }, mayW: 36, mayD: 10 },
    nguoi: { ao: o.ao || '#f2b632', quan: 0, tayAo: .34, rongTay: 74, rongTay2: 80, hong: 150, vaiR: 88, vai: 72, daiAo: 74, day: .8, dep: '#e0457a' },
    ve: {
      tocSau: (g, N, S) => { for (const s of [-1, 1]) { const l = S.tre * 1.5; ong(g, [[s * 170 - S.q * 20, 10], [s * 236 - l * .6, 60], [s * 214 - l * 1.4, 160 + S.treY]], 74, 40, N.toc); khoi(g, el(s * 214 - l * 1.2, 142 + S.treY, 27, 17), '#e0457a'); } },
      bongToc: S => dt(`M-240 -230 H240 V-10 C200 -60 190 -80 150 -78 Q${S.q * 40} -104 -150 -78 C-190 -80 -200 -60 -240 -10 Z`),
      tocTruoc: (g, N, S) => { const a = S.q * 36; const p = dt(`M-206 34 C-240 -110 -150 -222 0 -222 C150 -222 240 -110 206 34 C204 -20 190 -60 160 -84 L${110 + a} -66 L${96 + a} -94 L${44 + a} -70 L${30 + a} -98 L${-26 + a} -70 L${-44 + a} -98 L${-94 + a} -68 L${-112 + a} -92 L-160 -76 C-190 -60 -204 -20 -206 34 Z`); mangToc(g, p, N.toc, S); soi(g, p, sang(N.toc, .5), ['M0 -222 V-150', 'M-140 -150 q50 -46 110 -46', 'M50 -196 q60 6 96 50'], 6, .4); },
      vanAo: g => { const r = rng(4); for (let i = 0; i < 40; i++) to(g, el(-190 + r() * 380, -400 + r() * 300, 9, 9), '#fff6dc'); },
      ao: (g, N, S, yV) => { const x = S.q * 14; khoi(g, dt(`M${x - 62} ${yV - 6} Q${x - 70} ${yV + 38} ${x} ${yV + 30} Q${x + 70} ${yV + 38} ${x + 62} ${yV - 6} Q${x} ${yV + 24} ${x - 62} ${yV - 6} Z`), '#fff8ea', { vien: 6 }); },
    } }),
  // Muop: meo van khoang, ma tron, mat lo do
  muop: (o = {}) => ({ ten: 'con Mướp', loai: 'meo', seed: 51, da: o.mau || '#e0a35c', van: o.van || '#8a5128', co: 1 }),
};

// ---- meo ----
function veMeo(g, N, T, t) {
  const s = (T.s || 1) * N.co, M = { ...T.mat, noi: T.noi || 0, nhip: T.nhip || 0, chop: T.chop ?? 1, t }, L = T.sang ?? -1, q = clamp(T.quay || 0, -1, 1), nen = T.nen || 0, ph = T.phong || 0, c = N.da, v = N.van, bong = [L * 20, -14, .5], ria = [-L * 8, 6, .55], kem = '#fdeccb', tre = T.tre || 0;
  g.save(); g.translate(T.x, T.y); g.scale(s, s);
  if (!T.khongBong) { g.save(); g.globalCompositeOperation = 'multiply'; g.translate(-L * 8, 2); g.scale(150, 24); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, 'rgba(40,16,50,.75)'], [1, 'rgba(40,16,50,0)']]); g.fill(el(0, 0, 1, 1)); g.restore(); }
  VIEN = 8.5; g.translate(M.run ? Math.sin(t * 75) * 3 * M.run : 0, -(T.nhay || 0)); g.rotate(T.nghieng || 0); g.scale(1 + nen * .5, 1 - nen + Math.sin(t * 2.2) * .008);
  const ve = Math.sin(t * 2.4) * 26 + tre * 1.5, d = T.duoi || 0; ong(g, [[70, -34], [190, -20 - d * 60], [190 + ve, -160 - d * 90]], 46, 34, c); const du = [[70, -34], [190, -20 - d * 60], [190 + ve, -160 - d * 90]]; ong(g, du, 46, 34, v, { tu: .78, vien: 0, ria: 0 }); for (const u of [.4, .6]) ong(g, du, 46, 40, v, { tu: u, den: u + .08, vien: 0, ria: 0, cap: 'butt' });
  const than = dt(`M-62 -178 C-128 -120 -136 -20 -104 -4 Q0 12 104 -4 C136 -20 128 -120 62 -178 Z`);
  khoi(g, than, lg(g, 0, -180, 0, 0, [c, toi(c, .16)]), { bong, ria, trong: g => { for (const si of [-1, 1]) for (let i = 0; i < 3; i++) net(g, dt(`M${si * 140} ${-126 + i * 38} q${-si * 34} -6 ${-si * 54} 12`), 14, v); to(g, el(q * 14, -62, 58, 74), kem); } });
  const chanT = [-1, 1].map(si => si < 0 ? T.tayT : T.tayP);
  [-1, 1].forEach((si, i) => { const h = chanT[i]; if (!h) { khoi(g, dt(`M${si * 48 - 30} -96 C${si * 48 - 34} -40 ${si * 48 - 38} -4 ${si * 48 - 30} 2 Q${si * 48} 10 ${si * 48 + 30} 2 C${si * 48 + 38} -4 ${si * 48 + 34} -40 ${si * 48 + 30} -96`), lg(g, 0, -90, 0, 6, [c, c, kem]), { bong }); net(g, dt(`M${si * 48 - 10} 2 v-14 M${si * 48 + 10} 2 v-14`), 4.5); } });
  const hx = q * 16 + (T.dauX || 0), hy = -250 + (T.gat || 0) * 14; g.save(); g.translate(hx, hy + 90); g.rotate(T.ngoeo || 0); g.translate(0, -90);
  for (const si of [-1, 1]) { const e = T.tai || 0; khoi(g, dt(`M${si * 134} -30 L${si * (138 + e * 34)} ${-164 + e * 70} Q${si * 96} ${-150 + e * 20} ${si * 40} -96 Z`), lg(g, 0, -164, 0, -40, [v, c]), { bong, ria }); to(g, dt(`M${si * 120} -62 L${si * (124 + e * 28)} ${-136 + e * 62} Q${si * 98} ${-122 + e * 18} ${si * 70} -92 Z`), '#f39a93'); }
  const p2 = ph * 58, dau = dt(`M0 -118 C90 -118 146 -74 ${150 + p2 * .4} -6 C${156 + p2 * 1.5} 60 ${104 + p2} 96 0 98 C${-104 - p2} 96 ${-156 - p2 * 1.5} 60 ${-150 - p2 * .4} -6 C-146 -74 -90 -118 0 -118 Z`);
  khoi(g, dau, lg(g, 0, -120, 0, 100, [sang(c, .14), c, toi(c, .08)]), { bong, ria, trong: g => { for (const x of [-34, 0, 34]) net(g, dt(`M${x + q * 30} -130 L${x * .72 + q * 30} ${x ? -72 : -58}`), 15, v); for (const si of [-1, 1]) net(g, dt(`M${si * 190} 6 q${-si * 40} -2 ${-si * 62} 10 M${si * 190} 42 q${-si * 36} -4 ${-si * 54} 0`), 12, v); g.globalAlpha = .96; to(g, el(q * 34 - 34 - p2 * .7, 52, 50 + p2 * .9, 38 + p2 * .5), kem); to(g, el(q * 34 + 34 + p2 * .7, 52, 50 + p2 * .9, 38 + p2 * .5), kem); } });
  const fx = q * 34; if (ph > .3) for (const si of [-1, 1]) net(g, dt(`M${fx + si * (84 + p2 * .9)} ${28 - p2 * .3} q${si * 26} 18 ${si * 10} 46`), 5, rgba(NET, .7));
  if (M.xam > .02) xamMat(g, dau, M.xam, fx, -118, 30);
  for (const si of [-1, 1]) mat1(g, fx + si * 62, -4, si, M, { rx: 40, ry: 44, tron: 31, mau: '#8fae2e', khe: clamp(M.trong * .9), day: 10, hep: q * si > 0 ? 1 - .25 * Math.abs(q) : 1 });
  for (const si of [-1, 1]) if (M.mayG || M.may > .4) long1(g, fx + si * 62, -66 - (M.mo > 1 ? 14 : 0), si, M, { mayM: v, mayW: 30, mayD: 11 });
  khoi(g, dt(`M${fx - 14} 28 Q${fx} 22 ${fx + 14} 28 Q${fx + 8} 42 ${fx} 43 Q${fx - 8} 42 ${fx - 14} 28 Z`), '#e8737a', { vien: 3.5 });
  const mm = Math.max(M.mm, M.noi); if (mm > .1) { g.save(); g.translate(fx, 54); mieng(g, { ...M, mw: Math.min(M.mw, 34), mc: Math.max(M.mc, .2) }, { s: .85 }); g.restore(); } else net(g, dt(`M${fx} 43 v9 M${fx - 32} ${50 - M.mc * 6} Q${fx - 18} 70 ${fx} 52 Q${fx + 18} 70 ${fx + 32} ${50 - M.mc * 6}`), 6.5);
  for (const si of [-1, 1]) for (const [y, a] of [[44, -.06], [58, .1]]) net(g, dt(`M${fx + si * (78 + p2)} ${y} q${si * 50} ${a * 90 - 6} ${si * 96} ${a * 200}`), 4, rgba('#fff8ea', .95));
  if (M.mohoi > .2) giotMoHoi(g, -128 + fx, -70 + ((t * .9) % 1) * 50, .8 * M.mohoi); if (M.gan > .3) ganGian(g, 96, -84, .8);
  g.restore();
  [-1, 1].forEach((si, i) => { const h = chanT[i]; if (h) { const a = [si * 58, -128], b = [h[0], h[1]], m = [(a[0] + b[0]) / 2 + si * 26, (a[1] + b[1]) / 2 + 22]; ong(g, [a, m, b], 48, 46, c); ong(g, [a, m, b], 48, 40, v, { tu: .42, den: .52, vien: 0, ria: 0, cap: 'butt' }); const goc = Math.atan2(b[1] - m[1], b[0] - m[0]); g.save(); g.translate(...b); g.rotate(goc); khoi(g, el(10, 0, 34, 31), kem, { bong: [0, -6, .4] }); if (h[2] === 'dem') { to(g, el(12, 0, 13, 15), '#ef8f8c'); for (const j of [-1, 0, 1]) to(g, el(32 - Math.abs(j) * 6, j * 15, 6.5, 6), '#ef8f8c'); } else net(g, dt('M34 -9 h-16 M34 9 h-16'), 4.5); g.restore(); } });
  g.restore();
}
// mat gan len do vat biet noi: tam (x, y), co s
function matVat(g, x, y, s, T, t, o = {}) { const M = { ...T.mat, noi: T.noi || 0, nhip: T.nhip || 0, chop: T.chop ?? 1, t }; g.save(); g.translate(x, y); g.scale(s, s); const q = (T.quay || 0) * 24; for (const si of [-1, 1]) { mat1(g, q + si * 66, 0, si, M, { rx: 42, ry: 54, ...o }); long1(g, q + si * 66, -78, si, M, { mayW: 40, mayD: 13 }); } g.translate(q, 82); mieng(g, M); g.restore(); if (T.mat.mohoi > .2) giotMoHoi(g, x - 130 * s, y - 40 * s, s); }
const veVai = (g, N, T, t) => N.loai === 'meo' ? veMeo(g, N, T, t) : N.loai === 'vat' ? N.ve(g, T, t) : veNguoi(g, N, T, t);
