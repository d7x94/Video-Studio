// loi.js - toan hoc, mau, net ve, may quay nhieu lop. Moi thu la ham thuan cua t (khung nao ve cung ra dung mot hinh).
const KHO = window.DATA.kho, DOC = KHO === 'doc', W = DOC ? 1080 : 1920, H = DOC ? 1920 : 1080;
const K = (doc, ngang) => DOC ? doc : ngang;               // hai bo cuc rieng: K(gia tri kho doc, gia tri kho ngang)
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a || 1e-6));
const sm = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const eout = k => 1 - Math.pow(1 - clamp(k), 3);
const ein = k => Math.pow(clamp(k), 3);
const back = (k, c = 1.7) => { k = clamp(k); return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i; return lerp(hash(i + s * 57), hash(i + 1 + s * 57), f * f * (3 - 2 * f)) * 2 - 1; };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// mau
const NET = '#1a0f14';                                       // mau vien chung: nau den am
const _rgb = {};
const rgb = h => _rgb[h] || (_rgb[h] = [1, 3, 5].map(i => parseInt((h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h).substr(i, 2), 16)));
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mau = (a, b, k) => hex(rgb(a).map((v, i) => lerp(v, rgb(b)[i], k)));
const toi = (c, k) => mau(c, '#2b1030', k), sang = (c, k) => mau(c, '#fff3d6', k);
const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };

// net ve
function cv(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
const _nap = (gr, st) => { st.forEach((s, i) => Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / (st.length - 1), s)); return gr; };
const lg = (g, x0, y0, x1, y1, st) => _nap(g.createLinearGradient(x0, y0, x1, y1), st);
const rg = (g, x, y, r0, r1, st) => _nap(g.createRadialGradient(x, y, r0, x, y, r1), st);
const el = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.01, Math.abs(rx)), Math.max(.01, Math.abs(ry)), rot, 0, TAU); return p; };
const hop = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
const da = (pts, kin = true) => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (kin) p.closePath(); return p; };
// duong cong mem qua cac diem (Catmull-Rom)
function cong(pts, kin = true) {
  const p = new Path2D(), n = pts.length, a = i => kin ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  p.moveTo(...pts[0]);
  for (let i = 0; i < (kin ? n : n - 1); i++) { const [p0, p1, p2, p3] = [a(i - 1), a(i), a(i + 1), a(i + 2)];
    p.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
  if (kin) p.closePath(); return p;
}
const dt = d => new Path2D(d);
function to(g, p, c) { g.fillStyle = c; g.fill(p); }
function net(g, p, w, c = NET) { g.lineWidth = w; g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; g.stroke(p); }
const LON = (() => { const p = new Path2D(); p.rect(-6000, -6000, 12000, 12000); return p; })();
// VIEN: do day vien theo don vi cua hinh dang ve; dien vien dat theo ty le tren man hinh
let VIEN = 9;
// khoi: mot mang co khoi. fill: mau hoac gradient; bong: [dx, dy, do dam] mang toi phia doi dien nguon sang; ria: vet sang; trong(g): ve them trong khuon
function khoi(g, p, fill, o = {}) {
  if (o.vien !== 0) net(g, p, (o.vien || VIEN) * 2, o.net || NET);
  to(g, p, fill);
  if (o.bong || o.ria || o.trong) {
    g.save(); g.clip(p);
    if (o.trong) o.trong(g);
    for (const [ds, m, che] of [[o.bong, o.mauBong || '#4a1440', 'multiply'], [o.ria, o.mauRia || '#fff0c4', 'screen']]) if (ds) {
      const [dx, dy, a] = ds; g.globalCompositeOperation = che;
      for (const [k, h] of [[1, .55], [.55, .45]]) { const q = new Path2D(LON); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx * k, dy * k])); g.fillStyle = rgba(m, a * h); g.fill(q, 'evenodd'); }
    }
    g.restore();
  }
}
// nhieu mang chung mot vien ngoai (ban tay, chum toc)
function gop(g, ps, fill, o = {}) { for (const p of ps) net(g, p, (o.vien || VIEN) * 2, NET); for (const p of ps) khoi(g, p, fill, { ...o, vien: 0 }); }
// ong mem: tay, chan, duoi. pts da cong; w0 -> w1
function ong(g, pts, w0, w1, c, o = {}) {
  const q = []; for (let i = 0; i <= 14; i++) q.push(duong(pts, i / 14));
  const den = o.den ?? 1, n = Math.max(1, Math.round(14 * den)), tu = Math.round(14 * (o.tu ?? 0));
  const ve = (them, m, dx = 0, dy = 0, he = 1) => { g.strokeStyle = m; g.lineCap = o.cap || 'round'; g.lineJoin = 'round';
    for (let i = tu; i < n; i++) { g.lineWidth = lerp(w0, w1, (i + .5) / 14) * he + them; g.beginPath(); g.moveTo(q[i][0] + dx, q[i][1] + dy); g.lineTo(q[i + 1][0] + dx, q[i + 1][1] + dy); g.stroke(); } };
  if (o.vien !== 0) ve((o.vien || VIEN) * 2, NET); ve(0, toi(c, .24)); const w = (w0 + w1) / 2; ve(0, c, -w * .1, -w * .07, .78); if (o.ria !== 0) ve(0, sang(c, .22), -w * .2, -w * .12, .3);
}
function duong(p, u) { if (p.length === 3) { const a = 1 - u; return [a * a * p[0][0] + 2 * a * u * p[1][0] + u * u * p[2][0], a * a * p[0][1] + 2 * a * u * p[1][1] + u * u * p[2][1]]; } const n = p.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return [lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f)]; }
function sangTron(g, x, y, r, c, a = 1) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = rg(g, x, y, 0, r, [[0, rgba(c, a)], [.3, rgba(c, a * .5)], [.65, rgba(c, a * .13)], [1, rgba(c, 0)]]); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
function loang(g, x, y, w, h, cs, n, r0, r1, seed, a = .3) { const r = rng(seed); g.save(); g.globalAlpha *= a; for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, rr = r0 + r() * (r1 - r0), c = cs[(r() * cs.length) | 0]; g.fillStyle = rg(g, px, py, 0, rr, [[0, rgba(c, 1)], [.6, rgba(c, .6)], [1, rgba(c, 0)]]); g.fillRect(px - rr, py - rr, rr * 2, rr * 2); } g.restore(); }
// van go: soi dai, mat go
function vanGo(g, x, y, w, h, c, seed, doc = false) { const r = rng(seed); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const n = Math.round((doc ? w : h) / 7);
  for (let i = 0; i < n; i++) { const u = r(), m = r() < .6 ? toi(c, .15 + r() * .35) : sang(c, .1 + r() * .2); g.strokeStyle = rgba(m, .25 + r() * .3); g.lineWidth = 1 + r() * 3; g.beginPath(); const am = 2 + r() * 7, f = r() * 6;
    for (let k = 0; k <= 12; k++) { const q = k / 12, d = Math.sin(q * 5 + f) * am; const X = doc ? x + u * w + d : x + q * w, Y = doc ? y + q * h : y + u * h + d; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } g.restore(); }

// ---- may quay nhieu lop ----
// cam {x, y: diem the gioi o giua khung; z: phong; roll; mo: do nhoe hau canh}. Lop co p (0 xa vo cuc, 1 ngang nhan vat, >1 tien canh)
function vaoLop(g, C, p, fn) { g.save(); g.translate(W / 2 + (C.rx || 0), H / 2 + (C.ry || 0)); if (C.roll) g.rotate(C.roll); g.scale(C.z, C.z); g.translate(-C.x * p, -C.y * (p > 1 ? 1 + (p - 1) * .5 : 1)); fn(g); g.restore(); }
const _lop = new Map();
// nuong san mot lop: hop [x0,y0,x1,y1] theo toa do the gioi, ty le res, nhoe theo diem anh the gioi
function nuong(id, box, res, mo, ve) { const key = id + '|' + mo; let L = _lop.get(key); if (L) return L;
  let goc = _lop.get(id + '|0'); if (!goc) { const c = cv((box[2] - box[0]) * res, (box[3] - box[1]) * res), x = c.getContext('2d'); x.scale(res, res); x.translate(-box[0], -box[1]); ve(x); goc = { c, box }; _lop.set(id + '|0', goc); }
  if (!mo) return goc; const q = .4, c = cv(goc.c.width * q, goc.c.height * q), x = c.getContext('2d'); x.filter = `blur(${mo * res * q}px)`; x.drawImage(goc.c, 0, 0, c.width, c.height); L = { c, box }; _lop.set(key, L); return L; }
function dan(g, L, dx = 0) { const b = L.box; g.drawImage(L.c, b[0] + dx, b[1], b[2] - b[0], b[3] - b[1]); }

// ---- chu ----
const FONT = (s, w = 900) => `${w} ${s}px BVP`;
function chu(g, s, x, y, co, o = {}) { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.xien) g.transform(1, 0, -o.xien, 1, 0, 0); const k = o.s ?? 1; g.scale(k, k); g.font = FONT(co, o.w || 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const lw = o.lw ?? co * .24; g.save(); g.translate(0, co * .07); g.lineWidth = lw; g.strokeStyle = rgba('#000000', .55); g.strokeText(s, 0, 0); g.restore();
  if (o.lw2) { g.lineWidth = lw + o.lw2; g.strokeStyle = o.net2 || '#ffffff'; g.strokeText(s, 0, 0); }
  g.lineWidth = lw; g.strokeStyle = o.net || NET; g.strokeText(s, 0, 0); g.fillStyle = o.c2 ? lg(g, 0, -co * .4, 0, co * .4, [o.c, o.c2]) : o.c; g.fillText(s, 0, 0); g.restore(); }
