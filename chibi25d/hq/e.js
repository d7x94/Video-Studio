// e.js - loi 2.5D: toan hoc, may quay phoi canh, lop nen co do sau, hau ky, hat, chu. Moi thu la ham thuan cua t.
const W = 1080, H = 1920, F = 1000;
let ASANG = null; // (anh-sang.js) anh sang cua goc dang ve; main.js dat lai truoc moi lan ve goc
for (const fn of ["arc","ellipse"]) { const goc = CanvasRenderingContext2D.prototype[fn]; CanvasRenderingContext2D.prototype[fn] = function (...a) { a[2] = Math.max(0, a[2]); if (fn === "ellipse") a[3] = Math.max(0, a[3]); return goc.apply(this, a); }; }
const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a || 1e-6));
const sm = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const eio = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const eout = k => 1 - Math.pow(1 - clamp(k), 3);
const ein = k => Math.pow(clamp(k), 3);
const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const bat = (t, a, d = .5) => { const k = (t - a) / d; return k > 0 && k < 1 ? Math.sin(Math.PI * k) : 0; };
const nay = (t, a, f = 9, decay = 6) => t < a ? 0 : Math.sin((t - a) * f * 2) * Math.exp(-(t - a) * decay);
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, s = 0) => { const i = Math.floor(x), f = x - i; return lerp(hash(i + s * 57), hash(i + 1 + s * 57), f * f * (3 - 2 * f)) * 2 - 1; };

// ---------- mau ----------
const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => lerp(v, y[i], k))); };
const toi = (c, k) => mix(c, '#2a1638', k);   // toi theo huong tim am, khong xam
const sang = (c, k) => mix(c, '#fff4e0', k);
const rgba = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };

// ---------- ve co ban ----------
function cv(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
function lg(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / (stops.length - 1), s)); return gr; }
function rg(g, x, y, r0, r1, stops, x1 = x, y1 = y) { const gr = g.createRadialGradient(x, y, r0, x1, y1, r1); stops.forEach((s, i) => Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / (stops.length - 1), s)); return gr; }
function E(g, x, y, rx, ry, fill, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } }
function R(g, x, y, w, h, r, fill) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } }
function P(g, pts, fill, close = true) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (close) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } }
function S(g, d, fill) { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } return p; }
function St(g, w, col, cap = 'round') { g.lineWidth = w; g.strokeStyle = col; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(); }
function line(g, pts, w, col) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); St(g, w, col); }
function curve(g, x0, y0, cx, cy, x1, y1, w, col) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); St(g, w, col); }
function glow(g, x, y, r, col, a = 1, op = 'lighter') { if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = op; g.fillStyle = rg(g, x, y, 0, r, [[0, rgba(col, a)], [.25, rgba(col, a * .55)], [.6, rgba(col, a * .15)], [1, rgba(col, 0)]]); g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
// van be mat: cham li ti de mang phang bot "vector"
let _grain;
function grainPat(g) { if (!_grain) { const c = cv(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256), r = rng(9); for (let i = 0; i < d.data.length; i += 4) { const v = r() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 22; } x.putImageData(d, 0, 0); _grain = c; } return g.createPattern(_grain, 'repeat'); }
// mang mau kieu ve tay: nhieu vet tron mo
function dabs(g, x, y, w, h, cols, n, rmin, rmax, seed, a = .35) { const r = rng(seed); g.save(); g.globalAlpha *= a; for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, rr = rmin + r() * (rmax - rmin), c = cols[(r() * cols.length) | 0]; g.fillStyle = rg(g, px, py, 0, rr, [[0, rgba(c, 1)], [.6, rgba(c, .7)], [1, rgba(c, 0)]]); g.fillRect(px - rr, py - rr, rr * 2, rr * 2); } g.restore(); }

// ---------- may quay ----------
const SY0 = 900;
// cam: {x, y: diem the gioi (Z=0) nam giua khung; z: do phong; eye: do cao mat may (am)}
function makeCam(c) { const eye = c.eye ?? -430; const HY = SY0 - (c.y - eye) * c.z; return { x: c.x, y: c.y, z: c.z, eye, HY, roll: c.roll || 0, cz: c.cz || 0 }; }
function proj(C, X, Y, Z = 0) { const s = C.z * F / Math.max(1e-3, F + Z - C.cz); return [W / 2 + (X - C.x) * s, C.HY + (Y - C.eye) * s, s]; }
function at(g, C, X, Y, Z, fn) { if (F + Z - C.cz < 60) return; const [sx, sy, s] = proj(C, X, Y, Z); g.save(); g.translate(sx, sy); g.scale(s, s); fn(g, s); g.restore(); }
function camMix(a, b, k) { return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), eye: lerp(a.eye ?? -430, b.eye ?? -430, k), roll: lerp(a.roll || 0, b.roll || 0, k), cz: lerp(a.cz || 0, b.cz || 0, k) }; }

// ---------- lop nen co do sau (nuong san 1 lan, lam mo theo do sau) ----------
const _layers = new Map();
// box = [x0, y0, x1, y1] toa do the gioi cua lop; paint(g) ve bang toa do the gioi
function layer(g, C, id, Z, box, paint, o = {}) {
  const blur = o.blur ?? asMo(Z), res = o.res || clamp(1.35 * F / (F + Z), .3, 1.6);
  const key = id + '|' + blur + '|' + res + '|' + (o.co || 0) + (ASANG ? '|' + ASANG.ma : '');
  let L = _layers.get(key);
  if (!L) {
    const [x0, y0, x1, y1] = box; const c = cv((x1 - x0) * res, (y1 - y0) * res); const x = c.getContext('2d');
    x.scale(res, res); x.translate(-x0, -y0); paint(x); if (ASANG) asSuong(x, c.width, c.height, Z);
    let out = o.co ? netCo(c, o.co) : c;
    if (blur) { out = cv(c.width, c.height); const y = out.getContext('2d'); y.filter = `blur(${blur * res}px)`; y.drawImage(o.co ? netCo(c, o.co) : c, 0, 0); }
    L = { c: out }; _layers.set(key, L);
  }
  if (F + Z - C.cz < 60) return; const [sx, sy, s] = proj(C, box[0], box[1], Z); if (o.a != null) { g.save(); g.globalAlpha *= o.a; }
  g.drawImage(L.c, sx, sy, (box[2] - box[0]) * s, (box[3] - box[1]) * s); if (o.a != null) g.restore();
}

// ---------- mat dat phoi canh ----------
function dat(g, C, col0, col1, zFar = 12000, y = 0, o = {}) {
  if (ASANG && ASANG.dat !== false && o.kind !== 'phang') return matDatSang(g, C, col0, col1, { y, xa: zFar, ...o });
  const top = proj(C, 0, y, zFar)[1]; if (top > H) return;
  g.fillStyle = lg(g, 0, top, 0, Math.max(top + 10, H), [[0, col0], [.35, mix(col0, col1, .65)], [1, col1]]);
  g.fillRect(0, top, W, H - top + 2);
}
// rai vat nho tren mat dat: fn(g, i, r) ve o goc (0,0), r = so ngau nhien co dinh
const _scat = new Map();
function rai(g, C, id, n, xa, xb, za, zb, fn) {
  let L = _scat.get(id);
  if (!L) { const r = rng(id.length * 977 + n); L = []; for (let i = 0; i < n; i++) L.push([xa + r() * (xb - xa), za + Math.pow(r(), 1.6) * (zb - za), r(), r()]); L.sort((a, b) => b[1] - a[1]); _scat.set(id, L); }
  for (let i = 0; i < L.length; i++) { const [X, Z, r1, r2] = L[i]; const [sx, sy, s] = proj(C, X, 0, Z); if (sx < -80 || sx > W + 80 || sy > H + 80 || s < .08) continue; g.save(); g.translate(sx, sy); g.scale(s, s); fn(g, i, r1, r2, s); g.restore(); }
}
function bong(g, C, X, Z, rx, a = .35, col = '#1a0f2a') { at(g, C, X, 0, Z, x => { x.save(); x.scale(1, .24); E(x, 0, 0, rx * 1.35, rx * 1.35, rg(x, 0, 0, 0, rx * 1.35, [[0, rgba(col, a)], [.55, rgba(col, a * .7)], [1, rgba(col, 0)]])); E(x, 0, 0, rx * .6, rx * .6, rg(x, 0, 0, 0, rx * .6, [rgba(col, a * .6), rgba(col, 0)])); x.restore(); }); }

// ---------- hau ky ----------
let _vig;
function vignette(g, a = .45, col = '#12081f') { g.save(); g.fillStyle = rg(g, W / 2, H * .46, H * .28, H * .68, [[0, rgba(col, 0)], [.6, rgba(col, a * .35)], [1, rgba(col, a)]]); g.fillRect(0, 0, W, H); g.restore(); }
let _bl;
function bloom(g, a = .4, th = .55) {
  a *= .65; if (a <= 0) return;
  if (!_bl) _bl = [cv(270, 480), cv(270, 480)];
  const [c1, c2] = _bl, x = c1.getContext('2d'), y = c2.getContext('2d');
  x.drawImage(g.canvas, 0, 0, 270, 480);
  y.clearRect(0, 0, 270, 480); y.filter = `brightness(${th}) contrast(2.6) blur(7px)`; y.drawImage(c1, 0, 0); y.filter = 'none';
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.drawImage(c2, 0, 0, W, H); g.restore();
}
function phu(g, col, a, op = 'soft-light') { if (a <= 0) return; g.save(); g.globalCompositeOperation = op; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); }
function hatFilm(g) { g.save(); g.globalAlpha = .55; g.fillStyle = grainPat(g); g.fillRect(0, 0, W, H); g.restore(); }

// ---------- hat bay (thuan theo t) ----------
function dom(g, C, t, n, box, seed, col = '#ffe58a', size = 5, amp = 60) { // dom dom / bui sang
  const r = rng(seed); const [x0, y0, x1, y1, z0, z1] = box;
  for (let i = 0; i < n; i++) { const X = lerp(x0, x1, r()), Y = lerp(y0, y1, r()), Z = lerp(z0, z1, r()), p = r() * 100, sp = .2 + r() * .5;
    const [sx, sy, s] = proj(C, X + noise(t * sp + p, 1) * amp, Y + noise(t * sp + p, 2) * amp, Z); const a = .35 + .65 * Math.max(0, Math.sin(t * (1 + sp * 2) + p));
    glow(g, sx, sy, size * 6 * s, col, a * .6); E(g, sx, sy, size * s * .7, size * s * .7, rgba('#fffbe6', a)); }
}
function mua(g, t, n, seed, o = {}) { // mua: 2 lop, co do nghieng
  const r = rng(seed), sl = o.slant ?? .18;
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const near = r(), x = r() * (W + 500) - 250, v = 1700 + near * 1500, len = 40 + near * 90, y = ((r() * 2300 + t * v) % 2300) - 200;
    g.strokeStyle = rgba(o.col || '#cfe0ff', .12 + near * .28); g.lineWidth = 1 + near * 3; g.beginPath(); g.moveTo(x - y * sl * .3, y); g.lineTo(x - (y + len) * sl * .3 - len * sl, y + len); g.stroke(); }
  g.restore();
}
function canhHoa(g, C, t, n, box, seed, col, size = 14, vy = 90, vx = 40) { // canh hoa / la roi
  const r = rng(seed); const [x0, y0, x1, y1, z0, z1] = box;
  for (let i = 0; i < n; i++) { const p = r() * 100, Z = lerp(z0, z1, r()), sp = .6 + r() * .8, h = y1 - y0;
    const Y = y0 + ((r() * h + t * vy * sp) % h), X = x0 + ((r() * (x1 - x0) + t * vx * sp) % (x1 - x0)) + noise(t * .8 + p, 3) * 60;
    const [sx, sy, s] = proj(C, X, Y, Z); g.save(); g.translate(sx, sy); g.rotate(t * sp * 1.7 + p); g.scale(s, s * (.45 + .55 * Math.abs(Math.sin(t * 2.3 * sp + p))));
    g.beginPath(); g.moveTo(-size, 0); g.quadraticCurveTo(0, -size * .9, size, 0); g.quadraticCurveTo(0, size * .7, -size, 0); g.fillStyle = col; g.fill(); g.restore(); }
}
function khoi(g, t, x, y, s, seed, col = '#ffffff', a = .35, n = 9) { // khoi / hoi nuoc bay len tu (x,y) man hinh
  for (let i = 0; i < n; i++) { const k = ((t * .45 + i / n + hash(seed + i)) % 1), px = x + noise(t * .7 + i * 9, seed) * 40 * s * k + Math.sin(i * 2.4) * 18 * s, py = y - k * 230 * s, r = (18 + k * 60) * s;
    E(g, px, py, r, r, rg(g, px, py, 0, r, [rgba(col, a * Math.sin(Math.PI * k)), rgba(col, 0)])); }
}
function tia(g, x, y, r, n, t, col, a) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(t * .05);
  for (let i = 0; i < n; i++) { g.rotate(TAU / n); g.fillStyle = lg(g, 0, 0, r, 0, [rgba(col, a), rgba(col, 0)]); P(g, [[0, 0], [r, -r * .06 * (1 + hash(i))], [r, r * .06 * (1 + hash(i + 9))]], g.fillStyle); } g.restore(); }
function sao4(g, x, y, r, col = '#fff7c2', a = 1) { if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * TAU / 8 - Math.PI / 2, rr = i % 2 ? r * .22 : r; g.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); } g.closePath(); g.fillStyle = col; g.fill(); g.restore(); glow(g, x, y, r * 1.8, col, a * .5); }

// ---------- chu ----------
const FONT = (s, w = 900) => `${w} ${s}px BVP, sans-serif`;
function chu(g, txt, x, y, size, o = {}) {
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); if (o.s != null) g.scale(o.s, o.s); g.font = FONT(size, o.w || 900); g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = 'rgba(10,4,20,.45)'; g.shadowBlur = 14; g.shadowOffsetY = 7;
  g.strokeStyle = o.stroke || '#231338'; const lw = o.lw ?? size * .2; if (lw > 0) { g.lineWidth = lw; g.strokeText(txt, 0, 0); }
  g.shadowColor = 'transparent'; g.fillStyle = o.fill || '#fff'; g.fillText(txt, 0, 0); g.restore();
}
// chu tieng dong bat ra
function sfxChu(g, txt, x, y, t, a, dur = 1.1, o = {}) { if (t < a || t > a + dur) return; const k = seg(t, a, a + .22), out = seg(t, a + dur - .25, a + dur); g.save(); g.globalAlpha = 1 - out; chu(g, txt, x + nay(t, a, 16, 7) * 10, y - out * 30, o.size || 90, { s: back(k), rot: o.rot ?? -.08, fill: o.fill || '#ffd84a', stroke: o.stroke || '#4a1d3c' }); g.restore(); }
function camXuc(g, x, y, kieu, k, s = 1) { // dau cam xuc noi tren dau
  if (k <= 0 || k >= 1) return; const a = back(seg(k, 0, .2)) * (1 - seg(k, .85, 1)); g.save(); g.translate(x, y); g.scale(a * s, a * s);
  if (kieu === '!' || kieu === '?') chu(g, kieu, 0, 0, 120, { fill: kieu === '!' ? '#ff5a4d' : '#ffd84a', rot: .12 + Math.sin(k * 20) * .05 });
  if (kieu === 'gian') { g.rotate(Math.sin(k * 30) * .06); for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); curve(g, 14, 44, 20, 20, 44, 14, 20, '#5a1028'); curve(g, 14, 44, 20, 20, 44, 14, 12, '#ff4a50'); g.restore(); } }
  if (kieu === 'mohoi') { g.translate(0, k * 40); S(g, 'M0 -44 C 20 -10 30 6 30 20 A30 30 0 1 1 -30 20 C -30 6 -20 -10 0 -44Z', '#8fd4ff'); g.lineWidth = 7; g.strokeStyle = '#2a5a8a'; g.stroke(new Path2D('M0 -44 C 20 -10 30 6 30 20 A30 30 0 1 1 -30 20 C -30 6 -20 -10 0 -44Z')); E(g, -10, 18, 7, 12, '#fff'); }
  if (kieu === 'tim') { S(g, 'M0 34 C -60 -6 -46 -52 -20 -46 C -8 -44 0 -32 0 -26 C 0 -32 8 -44 20 -46 C 46 -52 60 -6 0 34Z', '#ff5d7d'); E(g, -22, -26, 8, 6, '#ffd0da', -.6); }
  if (kieu === 'soc') { for (let i = -2; i <= 2; i++) { const q = i * .45 - Math.PI / 2; line(g, [[Math.cos(q) * 40, Math.sin(q) * 40], [Math.cos(q) * 95, Math.sin(q) * 95]], 14, '#ffe25a'); } }
  if (kieu === 'zzz') { for (let i = 0; i < 3; i++) { const p = (k * 3 + i / 3) % 1; g.globalAlpha = Math.sin(Math.PI * p); chu(g, 'z', p * 90, -p * 130, 40 + p * 50, { fill: '#cfe3ff' }); } g.globalAlpha = 1; }
  g.restore();
}
