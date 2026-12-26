// props.js - canh vat ve dung chung: troi, may, trang, sao, la, cay, nha, nuoc
function troi(g, stops, y1 = H) { g.fillStyle = lg(g, 0, 0, 0, y1, stops); g.fillRect(0, 0, W, H); }
function saoTroi(g, t, n, y0, y1, seed, dx = 0) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = ((r() * (W + 200) + dx) % (W + 200)) - 100, y = lerp(y0, y1, Math.pow(r(), 1.3)), s = .8 + Math.pow(r(), 3) * 3.4, tw = .55 + .45 * Math.sin(t * (1 + r() * 2.5) + r() * 20); E(g, x, y, s, s, rgba('#f4f1ff', tw * (.4 + .6 * r()))); if (s > 3) { glow(g, x, y, s * 7, '#cfd8ff', tw * .4); sao4(g, x, y, s * 4, '#ffffff', tw * .5); } } }
function trang(g, x, y, r, glowA = .5) {
  glow(g, x, y, r * 6, '#bcd2ff', glowA * .7); glow(g, x, y, r * 2.2, '#fff3d0', glowA);
  E(g, x, y, r, r, rg(g, x - r * .3, y - r * .3, 0, r * 1.5, ['#fffdf0', '#fdf0c8', '#e8cf9a']));
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); const q = rng(4); for (let i = 0; i < 16; i++) { const a = q() * TAU, d = Math.sqrt(q()) * r * .9, rr = r * (.06 + Math.pow(q(), 2) * .2); E(g, x + Math.cos(a) * d, y + Math.sin(a) * d, rr, rr * .85, rg(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 0, rr, [rgba('#c9ab7a', .4), rgba('#c9ab7a', .28), rgba('#c9ab7a', 0)])); } g.restore();
}
// may bong: than may gom nhieu khoi tron, day phang, sang phia tren
const _may = new Map();
function may(g, x, y, s, seed, light = '#fff4e6', shade = '#c99bc4', a = 1) {
  const key = seed + light + shade; let c = _may.get(key);
  if (!c) { c = cv(700, 340); const h = c.getContext('2d'), r = rng(seed * 7 + 3);
    const toiTroi = rgb(light).reduce((p, v) => p + v, 0) < 430;
    const blobs = []; const pk = .3 + r() * .4;
    for (let i = 0; i < 7; i++) { const u = clamp(pk + (i - 3) * .11 + (r() - .5) * .08, .05, .95), rr = 34 + Math.max(0, 1 - Math.abs(u - pk) * 2.2) * (62 + r() * 34); blobs.push([120 + u * 460, 244 - rr * .72, rr, rr * (.82 + r() * .14)]); }
    for (let i = 0; i < 6; i++) { const u = r(); blobs.push([90 + u * 520, 240 - 12 - r() * 16, 46 + r() * 34, 20 + r() * 16]); }
    const path = () => { h.beginPath(); for (const [bx, by, rx, ry] of blobs) { h.moveTo(bx + rx, by); h.ellipse(bx, by, rx, ry, 0, 0, TAU); } h.moveTo(620, 236); h.ellipse(350, 236, 270, 24, 0, 0, TAU); };
    h.save(); path(); h.clip(); h.fillStyle = lg(h, 0, 90, 0, 258, [light, mix(light, shade, .3), shade]); h.fillRect(0, 0, 700, 254);
    for (const [bx, by, rx, ry] of blobs) E(h, bx - rx * .2, by - ry * .3, rx * .8, ry * .7, rg(h, bx - rx * .3, by - ry * .5, 0, rx, [rgba(toiTroi ? sang(light, .25) : '#ffffff', toiTroi ? .3 : .5), rgba(light, 0)]));
    h.restore();
    const out = cv(700, 340), o = out.getContext('2d'); o.filter = 'blur(6px)'; o.drawImage(c, 0, 0); c = out; _may.set(key, c); }
  g.save(); g.globalAlpha *= a * .94; g.drawImage(c, x - 350 * s, y - 200 * s, 700 * s, 340 * s); g.restore();
}
// day nui / doi xa
function doi(g, y, amp, col0, col1, seed, x0 = -600, x1 = 1680, freq = .004, depth = 500) { g.beginPath(); g.moveTo(x0, y + depth); for (let x = x0; x <= x1; x += 20) g.lineTo(x, y - (noise(x * freq, seed) * .7 + noise(x * freq * 3.1, seed + 1) * .22 + .7) * amp); g.lineTo(x1, y + depth); g.closePath(); g.fillStyle = lg(g, 0, y - amp * 1.4, 0, y + 60, [col0, col1]); g.fill(); }
// ---------- la ----------
function la(g, x, y, len, ang, col) { g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .45, -len * .36, len, 0); g.quadraticCurveTo(len * .45, len * .36, 0, 0); g.fillStyle = col; g.fill(); g.restore(); }
// tan cay: 3 lop (toi, vua, sang theo huong nang), la roi tung chiec
function tanLa(g, cx, cy, rx, ry, pal, seed, o = {}) {
  const r = rng(seed), leaf = o.leaf || 26, lx = o.lx ?? -.5, ly = o.ly ?? -.75;
  const clumps = []; const nc = o.clumps || Math.max(5, Math.round(rx * ry / 2600));
  for (let i = 0; i < nc; i++) { const a = r() * TAU, d = Math.sqrt(r()); clumps.push([cx + Math.cos(a) * d * rx * .82, cy + Math.sin(a) * d * ry * .82, Math.min(rx, ry) * (.26 + r() * .2)]); }
  clumps.sort((a, b) => a[1] - b[1]);
  for (const [x, y, rr] of clumps) E(g, x, y + rr * .16, rr * 1.02, rr * .92, rg(g, x, y + rr * .16, 0, rr * 1.05, [[0, pal[0]], [.75, rgba(pal[0], .92)], [1, rgba(pal[0], 0)]]));
  for (const [x, y, rr] of clumps) { const n = Math.round(rr * rr / (leaf * leaf) * 9) + 10;
    for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 1.06, px = x + Math.cos(a) * d * rr, py = y + Math.sin(a) * d * rr * .9; const lit = (Math.cos(a) * lx + Math.sin(a) * ly) * d; const c = lit > .34 ? pal[3] : lit > .0 ? pal[2] : lit > -.4 ? pal[1] : pal[0]; la(g, px, py, leaf * (.7 + r() * .6), a + (r() - .5) * 1.6 + .5, c); } }
}
function cayThan(g, x, y, h, w, col, seed, branches = 4) { const r = rng(seed); g.lineCap = 'round';
  const br = (x0, y0, ang, len, wd, lv) => { const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len, mx = (x0 + x1) / 2 + (r() - .5) * len * .3, my = (y0 + y1) / 2 + (r() - .5) * len * .2; curve(g, x0, y0, mx, my, x1, y1, wd, col); curve(g, x0 - wd * .2, y0, mx - wd * .2, my, x1 - wd * .15, y1, wd * .3, sang(col, .2)); if (lv > 0) for (let i = 0; i < 2; i++) br(x1, y1, ang + (i ? 1 : -1) * (.35 + r() * .45), len * (.62 + r() * .2), wd * .58, lv - 1); };
  P(g, [[x - w * .8, y], [x - w * .42, y - h * .5], [x + w * .42, y - h * .5], [x + w * .8, y]], col); br(x, y - h * .45, -Math.PI / 2 + (r() - .5) * .2, h * .34, w * .8, 2); for (let i = 0; i < branches - 2; i++) br(x, y - h * (.35 + r() * .2), -Math.PI / 2 + (i % 2 ? 1 : -1) * (.7 + r() * .3), h * .24, w * .4, 1); }
function cayDua(g, x, y, h, lean, seed, col = '#1c3a3a', trunk = '#3a2c35') { const r = rng(seed); const tx = x + lean, ty = y - h;
  g.beginPath(); g.moveTo(x - 20, y); g.quadraticCurveTo(x + lean * .1 - 14, y - h * .55, tx - 9, ty); g.lineTo(tx + 9, ty); g.quadraticCurveTo(x + lean * .1 + 18, y - h * .55, x + 20, y); g.closePath(); g.fillStyle = trunk; g.fill();
  for (let i = 1; i < 14; i++) { const k = i / 14, px = (1 - k) * (1 - k) * x + 2 * (1 - k) * k * (x + lean * .1) + k * k * tx, py = y - h * (2 * (1 - k) * k * .55 + k * k); curve(g, px - 15 * (1 - k * .5), py, px, py + 7, px + 15 * (1 - k * .5), py, 3, rgba('#000', .22)); }
  for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8 * 1.16 - .25 + (r() - .5) * .2, len = h * (.36 + r() * .12); const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * .6 + len * .38; const mx = tx + Math.cos(a) * len * .55, my = ty + Math.sin(a) * len * .62 - len * .08;
    for (let k = .06; k < 1; k += .035) { const px = (1 - k) * (1 - k) * tx + 2 * (1 - k) * k * mx + k * k * ex, py = (1 - k) * (1 - k) * ty + 2 * (1 - k) * k * my + k * k * ey; const d = Math.atan2(2 * (1 - k) * (my - ty) + 2 * k * (ey - my), 2 * (1 - k) * (mx - tx) + 2 * k * (ex - mx)); const l = len * .24 * Math.sin(Math.PI * (k * .86 + .1)); la(g, px, py, l, d + 1.0, col); la(g, px, py, l, d - 1.0, col); }
    curve(g, tx, ty, mx, my, ex, ey, 5, col); }
  for (const [dx, dy] of [[-12, 12], [12, 16], [2, 26]]) E(g, tx + dx, ty + dy, 14, 16, rg(g, tx + dx - 4, ty + dy - 6, 0, 18, ['#8a7a3a', '#3f3a20'])); }
function bui(g, x, y, s, pal, seed) { tanLa(g, x, y - 40 * s, 90 * s, 55 * s, pal, seed, { leaf: 20 * s, clumps: 7 }); }
function co(g, x, y, s, col, t = 0, seed = 0) { const tm = toi(col, .28), sg = sang(col, .22); for (let j = 0; j < 9; j++) { const i = [0, 8, 2, 6, 4, 1, 7, 3, 5][j], b = (i - 4) / 4, a = b * .62 + (hash(seed * 3 + i) - .5) * .34 + noise(t * 1.3 + i + seed, 5) * .09, l = (38 + hash(seed + i) * 40) * s * (1 - Math.abs(b) * .28), x0 = x + b * 13 * s, w = (3.2 + hash(i + seed * 7) * 1.8) * s, ex = x0 + Math.sin(a) * l * 1.15, ey = y - Math.cos(a * 1.25) * l, mx = x0 + Math.sin(a) * l * .28, my = y - l * .62; g.beginPath(); g.moveTo(x0 - w, y + 2 * s); g.quadraticCurveTo(mx - w * .8, my, ex, ey); g.quadraticCurveTo(mx + w * .9, my + 6 * s, x0 + w, y + 2 * s); g.closePath(); g.fillStyle = j < 4 ? tm : j < 7 ? col : sg; g.fill(); } }
// ---------- nha ----------
// nha mai ngoi: goc duoi-giua (x, y); w, h than nha
function nha(g, x, y, w, h, o = {}) {
  const wall = o.wall || '#d8b48c', roof = o.roof || '#8c4a45', trim = o.trim || '#6d4a3a', rh = o.rh || h * .5;
  R(g, x - w / 2, y - h, w, h, 4, lg(g, x - w / 2, 0, x + w / 2, 0, [sang(wall, .12), wall, toi(wall, .22)]));
  g.save(); g.beginPath(); g.rect(x - w / 2, y - h, w, h); g.clip(); dabs(g, x - w / 2, y - h, w, h, [toi(wall, .25), sang(wall, .2)], 40, 10, 60, (o.seed || 1) + 3, .22); g.fillStyle = lg(g, 0, y - h, 0, y - h + 60, [rgba('#1c0f30', .45), rgba('#1c0f30', 0)]); g.fillRect(x - w / 2, y - h, w, 60); g.restore();
  R(g, x - w / 2 - 6, y - 16, w + 12, 18, 3, toi(wall, .35));
  // cua so + cua
  for (const [wx, wy, ww, wh, on] of o.win || []) cuaSo(g, x + wx, y + wy, ww, wh, on, trim);
  if (o.door) { const [dx, dw, dh, on] = o.door; R(g, x + dx - dw / 2 - 8, y - dh - 8, dw + 16, dh + 8, [10, 10, 0, 0], toi(trim, .2)); R(g, x + dx - dw / 2, y - dh, dw, dh, [6, 6, 0, 0], on ? lg(g, 0, y - dh, 0, y, ['#ffd98a', '#e8a552']) : lg(g, x + dx - dw / 2, 0, x + dx + dw / 2, 0, [trim, toi(trim, .3)])); if (!on) { line(g, [[x + dx, y - dh], [x + dx, y]], 4, toi(trim, .45)); E(g, x + dx - 10, y - dh * .46, 5, 5, '#e8c060'); E(g, x + dx + 10, y - dh * .46, 5, 5, '#e8c060'); } R(g, x + dx - dw / 2 - 14, y - 6, dw + 28, 14, 3, toi(wall, .4)); }
  // mai
  const ov = o.over ?? 44;
  g.beginPath(); g.moveTo(x - w / 2 - ov, y - h + 12); g.lineTo(x - w * .36, y - h - rh); g.lineTo(x + w * .36, y - h - rh); g.lineTo(x + w / 2 + ov, y - h + 12); g.closePath(); g.fillStyle = lg(g, x - w / 2, y - h - rh, x + w / 2, y - h, [sang(roof, .16), roof, toi(roof, .3)]); g.fill();
  g.save(); g.clip(); for (let ry_ = y - h - rh + 20, k = 0; ry_ < y - h + 12; ry_ += 24, k++) { for (let rx_ = x - w / 2 - ov + (k % 2) * 15; rx_ < x + w / 2 + ov; rx_ += 30) { curve(g, rx_, ry_ - 6, rx_ + 15, ry_ + 13, rx_ + 30, ry_ - 6, 4, rgba('#1a0c20', .32)); curve(g, rx_ + 4, ry_ - 8, rx_ + 15, ry_ + 6, rx_ + 26, ry_ - 8, 2.5, rgba('#ffe2c0', .14)); } } g.restore();
  R(g, x - w * .36 - 8, y - h - rh - 10, w * .72 + 16, 16, 8, toi(roof, .3));
  R(g, x - w / 2 - ov, y - h + 4, w + ov * 2, 14, 6, toi(roof, .4));
}
function cuaSo(g, x, y, w, h, on, trim = '#6d4a3a') { R(g, x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16, 8, toi(trim, .15));
  R(g, x - w / 2, y - h / 2, w, h, 4, on ? lg(g, 0, y - h / 2, 0, y + h / 2, ['#ffe9a8', '#ffbe5c']) : lg(g, x - w / 2, y - h / 2, x + w / 2, y + h / 2, ['#38406e', '#1b1c3c']));
  if (!on) P(g, [[x - w * .3, y - h / 2], [x - w * .05, y - h / 2], [x - w * .4, y + h / 2], [x - w / 2, y + h / 2], [x - w / 2, y]], 'rgba(190,210,255,.12)');
  line(g, [[x, y - h / 2], [x, y + h / 2]], 5, toi(trim, .1)); line(g, [[x - w / 2, y - h * .08], [x + w / 2, y - h * .08]], 5, toi(trim, .1)); R(g, x - w / 2 - 14, y + h / 2 + 4, w + 28, 12, 4, sang(trim, .15)); }
// hang rao tre
function raoTre(g, x0, x1, y, h, col = '#8a6a48', seed = 2) { const r = rng(seed); for (const ry_ of [.35, .75]) curve(g, x0, y - h * ry_, (x0 + x1) / 2, y - h * ry_ + 6, x1, y - h * ry_, 9, toi(col, .25)); for (let x = x0; x <= x1; x += 34) { const hh = h * (.88 + r() * .2), lx = (r() - .5) * 6; line(g, [[x, y], [x + lx, y - hh]], 13, toi(col, .35)); line(g, [[x - 2, y], [x + lx - 2, y - hh]], 7, col); E(g, x + lx, y - hh, 6, 4, sang(col, .25)); } }
// ---------- nuoc ----------
// mat bien tu duong chan troi y0 xuong y1; vet trang tai mx
function bien(g, t, y0, y1, mx, o = {}) {
  g.fillStyle = lg(g, 0, y0, 0, y1, o.cols || ['#35508c', '#1d2f63', '#122048']); g.fillRect(-20, y0, W + 40, y1 - y0);
  const r = rng(o.seed || 12);
  for (let i = 0; i < 420; i++) { const k = Math.pow(r(), 1.7), y = y0 + 3 + k * (y1 - y0 - 6), len = 8 + k * 120 * (.4 + r()), x = ((r() * (W + 300) + t * (6 + k * 34) * (r() < .5 ? 1 : -.6)) % (W + 300) + (W + 300)) % (W + 300) - 150; const ph = Math.sin(t * (1.2 + r() * 1.6) + r() * 40); if (ph < -.3) continue; line(g, [[x, y], [x + len * (.5 + .5 * ph), y]], 1 + k * 3.2, rgba(r() < .55 ? '#7fa0e0' : '#0b1536', (.16 + k * .2) * (.5 + .5 * ph))); }
  if (mx != null) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lg(g, 0, y0, 0, y1, [rgba('#b9c8ff', .28), rgba('#b9c8ff', 0)]); P(g, [[mx - 26, y0], [mx + 26, y0], [mx + 230, y1], [mx - 230, y1]], g.fillStyle);
    const q = rng(33); for (let i = 0; i < 260; i++) { const k = Math.pow(q(), 1.3), y = y0 + 3 + k * (y1 - y0 - 8), spread = 26 + k * 190, x = mx + (q() - .5) * (q() + .3) * spread * 2 + Math.sin(t * 2.2 + i) * (3 + k * 14), ph = .35 + .65 * Math.max(0, Math.sin(t * (2 + q() * 3) + q() * 40)), len = (16 + k * 80) * (.4 + q()) * ph; line(g, [[x - len / 2, y], [x + len / 2, y]], 2 + k * 6, rgba(i % 4 ? '#fff0c4' : '#ffffff', .8 * ph)); } g.restore(); }
  line(g, [[-20, y0 + 1], [W + 20, y0 + 1]], 2, 'rgba(200,215,255,.45)');
}
// mep song: bot trang tran len roi rut xuong quanh do cao y
function song(g, t, y, amp = 34, period = 4.3) {
  const run = k => Math.sin(((t / period + k) % 1) * TAU) * amp;
  for (const [k, a, th] of [[.0, .95, 13], [.5, .45, 7]]) { const off = run(k); const edge = []; for (let x = -40; x <= W + 40; x += 18) edge.push([x, y + off + noise(x * .011 + t * .35, 8 + k * 2) * 20 + noise(x * .047 - t * .8, 9) * 6]);
    if (k === 0) { g.beginPath(); g.moveTo(-40, y - amp - 40); for (const p of edge) g.lineTo(p[0], p[1]); g.lineTo(W + 40, y - amp - 40); g.closePath(); g.fillStyle = lg(g, 0, y - amp - 40, 0, y + amp, [rgba('#2c4478', 0), rgba('#38589a', .85), rgba('#6f8fc8', .5)]); g.fill(); }
    line(g, edge, th, rgba('#e8f1ff', a * .8)); line(g, edge.map(p => [p[0], p[1] - th * 1.6]), th * .45, rgba('#e8f1ff', a * .3)); const r = rng(5 + k * 10); for (let i = 0; i < 140; i++) { const p = edge[(r() * edge.length) | 0]; const rr = 1.5 + r() * 5; E(g, p[0] + (r() - .5) * 30, p[1] - r() * 22, rr, rr * .7, rgba('#f2f7ff', a * (.25 + r() * .5))); } }
}
// ---------- den ----------
function bongDen(g, x, y, r, on) { if (on) { glow(g, x, y, r * 16, '#ffb347', .5 * on); glow(g, x, y, r * 5, '#ffe9a8', .9 * on); } E(g, x, y, r, r * 1.2, on ? '#fff6cc' : '#8b8fa8'); R(g, x - r * .5, y - r * 1.9, r, r * .8, 3, '#3a3348'); }
function bongSang(g, x, y, r, col, a) { E(g, x, y, r, r * .3, rg(g, x, y, 0, r, [rgba(col, a), rgba(col, a * .4), rgba(col, 0)])); }
function vungSang(g, C, X, Z, rx, col, a) { if (a <= 0) return; at(g, C, X, 0, Z, x => { x.save(); x.globalCompositeOperation = 'lighter'; x.scale(1, .28); E(x, 0, 0, rx, rx, rg(x, 0, 0, 0, rx, [rgba(col, a), rgba(col, a * .45), rgba(col, 0)])); x.restore(); }); }

// ---------- pho: nha ong hai tang co ban cong, mai hien; goc duoi-giua (x, 0) ----------
function nhaPho(g, x, y, w, h, o = {}) {
  const wall = o.wall || '#d9a066', trim = o.trim || '#5b3a3a', seed = o.seed || 1, r = rng(seed * 91);
  R(g, x - w / 2, y - h, w, h, 3, lg(g, x - w / 2, 0, x + w / 2, 0, [sang(wall, .1), wall, toi(wall, .2)]));
  g.save(); g.beginPath(); g.rect(x - w / 2, y - h, w, h); g.clip(); dabs(g, x - w / 2, y - h, w, h, [toi(wall, .3), sang(wall, .22)], 50, 10, 70, seed, .2); for (let i = 0; i < 6; i++) { const px = x - w / 2 + r() * w; g.fillStyle = lg(g, 0, y - h, 0, y - h + 150 + r() * 200, [rgba('#24102c', .22), rgba('#24102c', 0)]); g.fillRect(px, y - h, 8 + r() * 26, 360); } g.restore();
  R(g, x - w / 2 - 10, y - h - 24, w + 20, 30, 4, toi(wall, .3)); R(g, x - w / 2 - 16, y - h - 34, w + 32, 14, 4, sang(trim, .1));
  // tang tren: cua chop + ban cong
  const uy = y - h + (o.tall ? h * .2 : h * .16), ww = w * .24;
  for (const sd of [-1, 1]) { const cx = x + sd * w * .22, lit_ = o.lit && o.lit[sd < 0 ? 0 : 1];
    cuaSo(g, cx, uy + 70, ww, 130, lit_, trim);
    for (const s2 of [-1, 1]) { const sx0 = cx + s2 * (ww / 2 + 8) + (s2 < 0 ? -ww * .42 : 0); R(g, sx0, uy + 2, ww * .42, 140, 3, o.shutter || '#3f7a70'); for (let k = 0; k < 9; k++) line(g, [[sx0 + 5, uy + 16 + k * 14], [sx0 + ww * .42 - 5, uy + 12 + k * 14]], 3, 'rgba(0,0,0,.3)'); } }
  const by = uy + 176; R(g, x - w * .46, by, w * .92, 18, 4, toi(trim, .1)); line(g, [[x - w * .46, by - 62], [x + w * .46, by - 62]], 8, toi(trim, .25)); for (let px = x - w * .45; px <= x + w * .45; px += 26) line(g, [[px, by - 62], [px, by]], 5, toi(trim, .25));
  if (o.plant !== false) for (let i = 0; i < 3; i++) { const px = x - w * .36 + i * w * .34 + r() * 30; R(g, px - 18, by - 30, 36, 30, 4, '#a85a44'); tanLa(g, px, by - 48, 34, 26, ['#1f4a40', '#2f6a50', '#4a8a5c', '#80b074'], seed * 7 + i, { leaf: 13, clumps: 4 }); }
  // tang tret
  const gy = y - (o.tall ? 270 : 240);
  if (o.shop) { R(g, x - w * .4, gy + 30, w * .8, y - gy - 30, 6, o.open ? lg(g, 0, gy, 0, y, ['#ffdc8c', '#b86a3c']) : lg(g, 0, gy, 0, y, ['#4a3f62', '#2c2442'])); if (!o.open) for (let yy = gy + 44; yy < y; yy += 18) line(g, [[x - w * .4, yy], [x + w * .4, yy]], 3, 'rgba(0,0,0,.35)'); else { for (let i = 0; i < 3; i++) { const sy_ = gy + 90 + i * 55; line(g, [[x - w * .36, sy_], [x + w * .36, sy_]], 7, '#6a3c2c'); for (let px = x - w * .32; px < x + w * .32; px += 30 + r() * 14) R(g, px, sy_ - 30 - r() * 10, 18, 30, 5, ['#e8556a', '#4aa0b8', '#f0c048', '#7ab060'][(r() * 4) | 0]); } } }
  else { R(g, x - 70, gy + 20, 140, y - gy - 20, [8, 8, 0, 0], lg(g, x - 70, 0, x + 70, 0, [sang(trim, .1), toi(trim, .3)])); for (let i = 1; i < 4; i++) line(g, [[x - 70 + i * 35, gy + 24], [x - 70 + i * 35, y]], 3, 'rgba(0,0,0,.35)'); cuaSo(g, x - w * .32, gy + 90, w * .18, 90, o.win, trim); cuaSo(g, x + w * .32, gy + 90, w * .18, 90, false, trim); }
  if (o.awn) { const [c1, c2] = o.awn; const ay = gy + 4, n = 9, sw = (w * .96) / n; for (let i = 0; i < n; i++) { const x0 = x - w * .48 + i * sw; P(g, [[x0 + sw * .1, ay - 36], [x0 + sw * 1.1 - sw * .1, ay - 36], [x0 + sw, ay + 34], [x0, ay + 34]], i % 2 ? c1 : c2); E(g, x0 + sw / 2, ay + 34, sw / 2, 13, i % 2 ? c1 : c2); } line(g, [[x - w * .48, ay - 36], [x + w * .48, ay - 36]], 8, toi(c1, .4)); }
  if (o.sign) { R(g, x - w * .34, gy - 74, w * .68, 56, 8, o.signBg || '#b8323c'); St(g, 5, '#3a1420'); chu(g, o.sign, x, gy - 45, 34, { fill: '#fff0c0', lw: 0 }); }
  R(g, x - w / 2 - 4, y - 14, w + 8, 16, 3, toi(wall, .42));
}
function cotDien(g, x, y, h, seed = 1) { R(g, x - 10, y - h, 20, h, 4, lg(g, x - 10, 0, x + 10, 0, ['#6a5a6a', '#3a2e48'])); for (let i = 0; i < 3; i++) { R(g, x - 60, y - h + 20 + i * 36, 120, 10, 3, '#3a2e48'); } const r = rng(seed); for (let i = 0; i < 7; i++) { const yy = y - h + 24 + (i % 3) * 36; curve(g, x - 56 + r() * 30, yy, x + 420, yy + 60 + r() * 100, x + 900, yy + r() * 60 - 20, 2.5, '#1c1430'); curve(g, x + 30, yy, x - 400, yy + 70 + r() * 90, x - 900, yy + r() * 60 - 20, 2.5, '#1c1430'); } R(g, x - 26, y - h + 140, 52, 70, 8, '#4a4060'); }
function denDuong(g, x, y, h, on = 1, dir = 1) { line(g, [[x, y], [x, y - h]], 14, '#2a2440'); curve(g, x, y - h, x + dir * 20, y - h - 50, x + dir * 90, y - h - 30, 10, '#2a2440'); const lx = x + dir * 96, ly = y - h - 22; P(g, [[lx - 34, ly + 6], [lx - 14, ly - 16], [lx + 14, ly - 16], [lx + 34, ly + 6]], '#3a3256'); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lg(g, 0, ly, 0, y, [rgba('#ffd990', .3 * on), rgba('#ffd990', 0)]); P(g, [[lx - 24, ly + 8], [lx + 24, ly + 8], [lx + 230, y], [lx - 230, y]], g.fillStyle); g.restore(); glow(g, lx, ly + 10, 130, '#ffcf80', .8 * on); E(g, lx, ly + 8, 22, 10, '#fff6d8'); } }

// ---------- ban tay lon (can canh): goc = dau ngon tro, huong len; sleeve = mau tay ao ----------
function tayTro(g, x, y, rot, skin, sleeve, s = 1, o = {}) { const e = toi(skin, .42); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  R(g, -92, 420, 184, 900, 80, lg(g, -92, 0, 92, 0, [sang(sleeve, .15), sleeve, toi(sleeve, .28)])); St(g, 8, toi(sleeve, .55)); if (o.stripe) for (let i = -2; i <= 2; i++) line(g, [[i * 32, 430], [i * 32, 1300]], 10, rgba('#ffffff', .5)); R(g, -100, 405, 200, 70, 30, toi(sleeve, .08)); St(g, 8, toi(sleeve, .55));
  g.beginPath(); g.moveTo(-70, 170); g.bezierCurveTo(-130, 210, -120, 380, -66, 420); g.lineTo(84, 420); g.bezierCurveTo(150, 360, 150, 210, 96, 180); g.quadraticCurveTo(10, 130, -70, 170); g.fillStyle = rg(g, -30, 240, 30, 260, [sang(skin, .2), skin, toi(skin, .18)]); g.fill(); St(g, 8, e);
  for (let i = 0; i < 3; i++) { R(g, 6 + i * 42, 140 + i * 30, 62, 130, 31, lg(g, 6 + i * 42, 0, 68 + i * 42, 0, [sang(skin, .1), skin, toi(skin, .2)])); St(g, 7, e); }
  R(g, -52, -16, 96, 290, 48, lg(g, -52, 0, 44, 0, [sang(skin, .2), skin, toi(skin, .16)])); St(g, 8, e); R(g, -30, -4, 52, 62, 24, 'rgba(255,235,222,.85)'); curve(g, -34, 130, -4, 142, 26, 130, 5, rgba(e, .55));
  g.save(); g.translate(-78, 270); g.rotate(.62); R(g, -40, -70, 80, 190, 40, lg(g, -40, 0, 40, 0, [sang(skin, .1), skin, toi(skin, .2)])); St(g, 8, e); g.restore(); g.restore(); }
function tuongGoNen(g, on) { g.fillStyle = lg(g, 0, 0, W, H, on ? ['#c29272', '#9a6c5a', '#6c4a4c'] : ['#48426e', '#302b56', '#1c1840']); g.fillRect(0, 0, W, H);
  for (let i = 0, x = 90; x < W; i++, x += 210) { line(g, [[x, 0], [x, H]], 10, 'rgba(35,16,42,.45)'); line(g, [[x + 11, 0], [x + 11, H]], 4, `rgba(255,224,192,${on ? .2 : .06})`); const r = rng(i + 4); for (let k = 0; k < 10; k++) { const y = r() * H, xx = x - 180 + r() * 140; curve(g, xx, y, xx + 14 + r() * 20, y + 110, xx + 3, y + 250 + r() * 120, 3.5, 'rgba(58,28,48,.24)'); } E(g, x - 100, 200 + r() * 1400, 16, 30, 'rgba(58,28,48,.3)'); } }
function congTacTo(g, x, y, s, on) { g.save(); g.translate(x, y); g.scale(s, s); R(g, -110, -156, 220, 312, 34, 'rgba(20,8,20,.3)'); R(g, -116, -166, 220, 312, 34, lg(g, -110, -160, 110, 150, ['#fbf4e8', '#d8ccbc'])); St(g, 9, '#54404a'); R(g, -54, -86, 96, 152, 16, '#4a3b48'); R(g, -46, on ? -78 : -6, 80, 64, 12, on ? '#fff3d0' : '#c4bab2'); for (const yy of [-134, 114]) { E(g, -6, yy, 13, 13, '#9a8a90'); line(g, [[-15, yy], [3, yy]], 4, '#54404a'); } g.restore(); }

// ---------- meo: goc duoi-giua; kieu 'loaf' | 'ngoi' | 'lung' (quay lung) | 'dung' ----------
function meo(g, x, y, s, t, o = {}) {
  const c = o.col || '#c58a52', st = o.stripe || '#7a4a30', e = toi(c, .6), bl = o.blink != null ? o.blink : ((t + 1.3) % 3.1 < .14 ? 1 : 0), pose = o.pose || 'ngoi';
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s);
  const tailW = Math.sin(t * (o.tail || 2.4)) * 16;
  const tail = (x0, y0, x1, y1, x2, y2) => { curve(g, x0, y0, x1, y1, x2, y2, 30, e); curve(g, x0, y0, x1, y1, x2, y2, 22, c); E(g, x2, y2, 11, 11, st); };
  const body = () => { g.fillStyle = lg(g, -70, -130, 70, 0, [sang(c, .25), c, toi(c, .25)]); };
  if (pose === 'loaf') { tail(58, -20, 120, -6, 96 + tailW, -50); body(); g.beginPath(); g.moveTo(-86, 0); g.bezierCurveTo(-96, -80, -40, -104, 10, -100); g.bezierCurveTo(70, -96, 96, -50, 84, 0); g.closePath(); g.fill(); St(g, 5, e); for (let i = 0; i < 4; i++) curve(g, -10 + i * 24, -99 + i * 5, -2 + i * 24, -74, -14 + i * 24, -56, 8, st); for (const px of [-58, -20]) { E(g, px, -5, 20, 12, sang(c, .4)); St(g, 4, e); } }
  else if (pose === 'dung') { tail(56, -90, 116, -110, 92 + tailW, -190); for (const px of [-46, -14, 30, 58]) { R(g, px - 12, -54, 24, 54, 11, px % 2 ? c : toi(c, .1)); St(g, 4, e); } body(); E(g, 6, -84, 72, 42, g.fillStyle); St(g, 5, e); for (let i = 0; i < 4; i++) curve(g, -14 + i * 22, -124 + Math.abs(i - 1.5) * 4, -8 + i * 22, -104, -18 + i * 22, -90, 8, st); }
  else { tail(40, -16, 120, 4, 100 + tailW, -44); body(); g.beginPath(); g.moveTo(-58, 0); g.bezierCurveTo(-70, -70, -36, -126, 0, -126); g.bezierCurveTo(36, -126, 70, -70, 58, 0); g.closePath(); g.fill(); St(g, 5, e); if (pose === 'lung') { for (let i = 0; i < 4; i++) curve(g, -30, -100 + i * 24, 0, -86 + i * 24, 30, -100 + i * 24, 9, st); line(g, [[0, -122], [0, -20]], 9, st); tail(0, -10, 80 + tailW, 8, 92, -24); } else { E(g, 0, -50, 30, 46, sang(c, .45)); for (const px of [-22, 22]) { R(g, px - 13, -52, 26, 52, 12, sang(c, .2)); St(g, 4, e); for (const k of [-5, 5]) line(g, [[px + k, -10], [px + k, 0]], 2.5, e); } } }
  // dau
  const hx = pose === 'loaf' ? -34 : pose === 'dung' ? -62 : 0, hy = pose === 'loaf' ? -100 : pose === 'dung' ? -134 : -152;
  g.translate(hx, hy + (o.headDy || 0)); g.rotate((o.tilt || 0) + noise(t * .8, 6) * .05);
  for (const sd of [-1, 1]) { const tw = o.ear === sd ? Math.sin(t * 22) * 5 : 0; P(g, [[sd * 20, -40], [sd * 56 + tw, -82], [sd * 62, -18]], c); St(g, 5, e); if (pose !== 'lung') P(g, [[sd * 32, -40], [sd * 52 + tw, -67], [sd * 54, -26]], '#ef9aa0'); }
  g.beginPath(); g.moveTo(0, -52); g.bezierCurveTo(46, -52, 68, -26, 66, 2); g.bezierCurveTo(68, 36, 34, 50, 0, 50); g.bezierCurveTo(-34, 50, -68, 36, -66, 2); g.bezierCurveTo(-68, -26, -46, -52, 0, -52); g.fillStyle = rg(g, -20, -20, 10, 90, [sang(c, .25), c, toi(c, .22)]); g.fill(); St(g, 5, e);
  for (const k of [-1, 0, 1]) curve(g, k * 16, -50 + Math.abs(k) * 3, k * 14, -38, k * 12, -28 - (k ? 0 : -4), 7, st);
  if (pose !== 'lung') {
    E(g, 0, 22, 34, 24, sang(c, .5));
    const mood = o.mood || 'n';
    for (const sd of [-1, 1]) { const ex = sd * 26, ey = -4;
      if (bl || mood === 'happy') curve(g, ex - 12, ey + 2, ex, ey - (mood === 'happy' ? 12 : -8), ex + 12, ey + 2, 6, '#3a2030');
      else { E(g, ex, ey, 14, mood === 'wide' ? 17 : 14, '#d9e86a'); St(g, 4, '#3a2030'); E(g, ex + (o.lx || 0) * 4, ey, mood === 'wide' ? 9 : 4.5, 12, '#2a1420'); E(g, ex - 5, ey - 6, 3.6, 3.6, '#fff'); if (mood === 'grumpy') { g.fillStyle = c; g.beginPath(); g.moveTo(ex - 17, ey - 19); g.lineTo(ex + 17, ey - 19); g.lineTo(ex + 17, ey - 5 - sd * 6); g.lineTo(ex - 17, ey - 5 + sd * 6); g.fill(); line(g, [[ex - 15, ey - 5 + sd * 6], [ex + 15, ey - 5 - sd * 6]], 5, '#3a2030'); } } }
    P(g, [[-7, 13], [7, 13], [0, 20]], '#e8707c'); if (mood === 'meow') { E(g, 0, 31, 11, 13, '#7a2740'); St(g, 3.5, '#3a2030'); } else if (mood === 'grumpy') curve(g, -14, 33, 0, 24, 14, 33, 4, '#3a2030'); else { curve(g, 0, 20, -4, 32, -14, 27, 4, '#3a2030'); curve(g, 0, 20, 4, 32, 14, 27, 4, '#3a2030'); }
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) line(g, [[sd * 30, 18 + k * 7], [sd * 78, 10 + k * 12 + Math.sin(t * 3 + k) * 2]], 2, 'rgba(255,245,230,.75)');
  }
  g.restore();
}
function banhBao(g, x, y, r, o = {}) { // goc duoi-giua
  const bx = x + r * .86, by = y - r * 1.12, br = r * .66;
  g.save(); if (o.bite) { g.beginPath(); g.rect(x - r * 3, y - r * 3, r * 6, r * 4); for (let i = 0; i < 5; i++) { const q = 1.5 + i * .62; g.moveTo(bx + Math.cos(q) * br * .78 + br * .36, by + Math.sin(q) * br * .78); g.arc(bx + Math.cos(q) * br * .78, by + Math.sin(q) * br * .78, br * .36, 0, TAU); } g.moveTo(bx + br * .9, by); g.arc(bx, by, br * .9, 0, TAU); g.clip('evenodd'); }
  g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.1, y - r * .9, x - r * .5, y - r * 1.45, x, y - r * 1.5); g.bezierCurveTo(x + r * .5, y - r * 1.45, x + r * 1.1, y - r * .9, x + r, y); g.quadraticCurveTo(x, y + r * .25, x - r, y); g.closePath();
  g.fillStyle = rg(g, x - r * .35, y - r * 1.0, r * .1, r * 1.7, ['#fffdf6', '#f6ead6', '#d9bd98']); g.fill(); St(g, Math.max(2, r * .07), '#8a6248');
  for (let i = -2; i <= 2; i++) curve(g, x + i * r * .3, y - r * (1.05 - Math.abs(i) * .1), x + i * r * .16, y - r * 1.34, x + i * r * .03, y - r * 1.48, r * .05, 'rgba(150,105,75,.65)');
  g.restore();
  if (o.bite) { g.save(); g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 1.1, y - r * .9, x - r * .5, y - r * 1.45, x, y - r * 1.5); g.bezierCurveTo(x + r * .5, y - r * 1.45, x + r * 1.1, y - r * .9, x + r, y); g.closePath(); g.clip(); g.beginPath(); g.arc(bx, by, br * 1.02, 0, TAU); St(g, r * .2, '#a85a3a'); g.beginPath(); g.arc(bx, by, br * 1.18, 0, TAU); St(g, r * .08, '#fff3dc'); g.restore(); }
}

// ---------- canh dao: goc = goc canh; h cao ----------
function hoaDao(g, x, y, r, rot, col = '#ff8fb0') { g.save(); g.translate(x, y); g.rotate(rot); for (let k = 0; k < 5; k++) { g.rotate(TAU / 5); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .9, -r * .35, -r * .66, -r * 1.2, -r * .14, -r); g.lineTo(0, -r * .86); g.lineTo(r * .14, -r); g.bezierCurveTo(r * .66, -r * 1.2, r * .9, -r * .35, 0, 0); g.fillStyle = col; g.fill(); } E(g, 0, 0, r * .52, r * .52, rg(g, 0, 0, 0, r * .55, ['#d8386a', rgba('#d8386a', 0)])); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .3; line(g, [[0, 0], [Math.cos(a) * r * .38, Math.sin(a) * r * .38]], r * .06, '#c92a5a'); E(g, Math.cos(a) * r * .42, Math.sin(a) * r * .42, r * .08, r * .08, '#ffe27a'); } g.restore(); }
function nuDao(g, x, y, r) { E(g, x, y, r * .8, r, rg(g, x - r * .3, y - r * .3, 0, r * 1.2, ['#ffb0c8', '#e8507e'])); P(g, [[x - r * .7, y + r * .3], [x, y + r * 1.25], [x + r * .7, y + r * .3], [x, y + r * .7]], '#7a4a3a'); }
const _dao = new Map();
// sinh canh mot lan: danh sach doan canh + hoa
function sinhDao(seed) { let D = _dao.get(seed); if (D) return D; const r = rng(seed); const canh = [], hoa = [];
  const br = (x, y, a, len, w, lv) => { const mx = x + Math.cos(a) * len * .5 + (r() - .5) * len * .3, my = y + Math.sin(a) * len * .5 + (r() - .5) * len * .2, x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len; canh.push([x, y, mx, my, x1, y1, w]); for (let i = 0; i < 9; i++) { const k = .15 + r() * .9, px = (1 - k) * (1 - k) * x + 2 * (1 - k) * k * mx + k * k * x1, py = (1 - k) * (1 - k) * y + 2 * (1 - k) * k * my + k * k * y1; if (lv < 3) hoa.push([px + (r() - .5) * 34, py + (r() - .5) * 34, r(), r() * TAU, r()]); } if (lv > 0) { const n = lv > 1 ? 3 : 2; for (let i = 0; i < n; i++) { const k = .35 + i * .28; br((1 - k) * (1 - k) * x + 2 * (1 - k) * k * mx + k * k * x1, (1 - k) * (1 - k) * y + 2 * (1 - k) * k * my + k * k * y1, a + (i % 2 ? 1 : -1) * (.5 + r() * .5) , len * (.52 + r() * .16), w * .56, lv - 1); } br(x1, y1, a + (r() - .5) * .5, len * .62, w * .62, lv - 1); } };
  br(0, 0, -Math.PI / 2 + .06, 190, 26, 3); br(0, -40, -Math.PI / 2 - .7, 130, 15, 2); br(0, -90, -Math.PI / 2 + .68, 150, 15, 2); D = { canh, hoa }; _dao.set(seed, D); return D; }
function canhDao(g, x, y, s, t, o = {}) {
  const D = sinhDao(o.seed || 7); g.save(); g.translate(x, y); g.rotate((o.rot || 0) + Math.sin(t * 1.3) * .012 + (o.lac || 0)); g.scale(s, s);
  for (const [x0, y0, mx, my, x1, y1, w] of D.canh) { curve(g, x0, y0, mx, my, x1, y1, w + 3, '#3c1f22'); curve(g, x0, y0, mx, my, x1, y1, w, '#6e4038'); curve(g, x0 - w * .2, y0, mx - w * .2, my, x1 - w * .15, y1, w * .28, '#a8705a'); }
  D.hoa.forEach(([hx, hy, a, rot, b], i) => { if (i % 4 === 0) return; if (b < .2) nuDao(g, hx, hy, 7 + a * 4); else if (b < .3) la(g, hx, hy, 26 + a * 12, rot, '#7aa850'); else hoaDao(g, hx, hy, (11 + a * 10) * (o.hoa || 1), rot, a > .66 ? '#ffc4d6' : a > .3 ? '#ff93b4' : '#f86d9a'); });
  g.restore();
}
function cayQuat(g, x, y, s, seed, chau = '#c9684a') { const r = rng(seed); g.save(); g.translate(x, y); g.scale(s, s);
  P(g, [[-74, -100], [74, -100], [56, 0], [-56, 0]], lg(g, -74, 0, 74, 0, [sang(chau, .3), chau, toi(chau, .35)])); St(g, 5, toi(chau, .6)); R(g, -82, -114, 164, 22, 8, sang(chau, .12)); St(g, 4, toi(chau, .6)); R(g, -22, -70, 44, 44, 6, '#e83a3a'); chu(g, 'Lộc', 0, -48, 24, { fill: '#ffe27a', lw: 0 });
  line(g, [[0, -110], [0, -170]], 16, '#6a4430');
  const P_ = ['#16402c', '#23603a', '#368048', '#62a85c'];
  tanLa(g, 0, -200, 108, 62, P_, seed, { leaf: 18, clumps: 9 }); tanLa(g, 0, -284, 82, 58, P_, seed + 1, { leaf: 17, clumps: 8 }); tanLa(g, 0, -356, 48, 46, P_, seed + 2, { leaf: 15, clumps: 6 });
  for (let i = 0; i < 46; i++) { const k = r(), yy = -160 - k * 220, ww = lerp(104, 24, k), xx = (r() * 2 - 1) * ww; E(g, xx, yy, 10, 10, rg(g, xx - 3, yy - 3, 0, 13, ['#ffe27a', '#ff9a1a', '#d8660a'])); E(g, xx - 3, yy - 3, 2.6, 2.6, 'rgba(255,255,255,.8)'); }
  g.restore(); }
function longDen(g, x, y, r, t, seed = 0, on = 1) { const sw = Math.sin(t * 1.6 + seed) * .08; g.save(); g.translate(x, y); g.rotate(sw); line(g, [[0, -r * 1.7], [0, -r]], 3, '#3a1c24'); if (on) glow(g, 0, 0, r * 4, '#ff8a4a', .5 * on); E(g, 0, 0, r * 1.15, r, rg(g, -r * .3, -r * .3, r * .1, r * 1.3, on ? ['#ffd08a', '#f8503a', '#b82030'] : ['#e8605a', '#c9303a', '#7a1a28'])); for (const k of [-.66, -.3, .3, .66]) { g.beginPath(); g.ellipse(0, 0, Math.abs(k) * r * 1.15, r, 0, k < 0 ? Math.PI / 2 : -Math.PI / 2, k < 0 ? Math.PI * 1.5 : Math.PI / 2); St(g, 2, 'rgba(90,10,20,.4)'); } R(g, -r * .5, -r * 1.1, r, r * .24, 3, '#e8b840'); R(g, -r * .5, r * .9, r, r * .24, 3, '#e8b840'); for (let i = -2; i <= 2; i++) line(g, [[i * r * .12, r * 1.14], [i * r * .18, r * 1.9]], 2.5, '#e8b840'); g.restore(); }

// ---------- dong tac dung lai duoc (0.10.0) ----------
// ngon tay thuon theo duong cong: p = [goc, giua, dau] (toa do dang ve), w0 be goc, w1 be dau; o.mong ve mong, o.nep:false bo nep khop (dung cho cang chan, cang tay)
function ngonTay(g, p, w0, w1, skin, edge, o = {}) {
  const [a, b, c] = p, c1 = [2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2], L = [], Rr = [];
  for (let i = 0; i <= 14; i++) { const k = i / 14, m = 1 - k, x = m * m * a[0] + 2 * m * k * c1[0] + k * k * c[0], y = m * m * a[1] + 2 * m * k * c1[1] + k * k * c[1];
    const tx_ = 2 * m * (c1[0] - a[0]) + 2 * k * (c[0] - c1[0]), ty = 2 * m * (c1[1] - a[1]) + 2 * k * (c[1] - c1[1]), n = Math.hypot(tx_, ty) || 1;
    const w = (lerp(w0, w1, k) * (1 + .07 * Math.sin(Math.PI * clamp((k - .3) / .4)))) / 2; L.push([x - ty / n * w, y + tx_ / n * w]); Rr.push([x + ty / n * w, y - tx_ / n * w]); }
  const goc = Math.atan2(c[1] - c1[1], c[0] - c1[0]), goc0 = Math.atan2(c1[1] - a[1], c1[0] - a[0]);
  g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (const q of L) g.lineTo(q[0], q[1]);
  g.arc(c[0], c[1], w1 / 2, goc + Math.PI / 2, goc - Math.PI / 2, true);
  for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]);
  g.arc(a[0], a[1], w0 / 2, goc0 - Math.PI / 2, goc0 + Math.PI / 2, true); g.closePath();
  g.fillStyle = lg(g, L[7][0], L[7][1], Rr[7][0], Rr[7][1], [sang(skin, .32), skin, mix(skin, '#c8705a', .38)]); g.fill(); St(g, Math.max(3, w0 * .065), edge);
  if (o.nep === false) return;
  // nep khop
  const q = 7, nx = Rr[q][0] - L[q][0], ny = Rr[q][1] - L[q][1];
  for (const d of [-.05, .05]) { const x = L[q][0] + nx * .2 + Math.cos(goc) * w0 * d, y = L[q][1] + ny * .2 + Math.sin(goc) * w0 * d; curve(g, x, y, x + nx * .2 + Math.cos(goc) * w0 * .09, y + ny * .2 + Math.sin(goc) * w0 * .09, x + nx * .42, y + ny * .42, Math.max(2, w0 * .04), rgba(edge, .45)); }
  if (o.mong) E(g, c[0] - Math.cos(goc) * w1 * .12, c[1] - Math.sin(goc) * w1 * .12, w1 * .36, w1 * .27, mix(skin, '#ff8f8f', .38), goc);
}
// hai khuc xuong tu a toi b, khop gap ve phia 'ben' (-1|1)
function xuong2(a, b, l1, l2, ben) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1, l1 + l2 - .5), th = Math.atan2(dy, dx), al = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * ben; return [[a[0] + Math.cos(th + al) * l1, a[1] + Math.sin(th + al) * l1], [a[0] + Math.cos(th) * d, a[1] + Math.sin(th) * d]]; }
// bo truon (nhin ngang, mat quay phai). Nhip lay tu x nen khuyu, goi cham dat khong truot.
// o = { x, z, s, nhip: quang duong mot chu ky (260), cam: (g) => vat cam trong tay truoc, goc (0,0) la ban tay }
function boTruon(g, C, A, t, o) {
  const X = o.x, Z = o.z || 0, T = o.nhip || 260, BAM = .62, buoc = T * BAM;
  const pha = ((X / T) % 1 + 1) % 1;
  const moc = d => { const p = (pha + d) % 1; return p < BAM ? [buoc / 2 - buoc * p / BAM, 0] : [-buoc / 2 + buoc * sm((p - BAM) / (1 - BAM)), Math.sin(Math.PI * (p - BAM) / (1 - BAM))]; };
  const sk = A.skin, e = toi(sk, .45), quan = A.pants, ao = A.shirt, xa = toi(sk, .18);
  bong(g, C, X, Z, 280, .45);
  at(g, C, X, 0, Z, c => {
    if (o.s) c.scale(o.s, o.s);
    const nhun = -Math.abs(Math.sin(pha * TAU)) * 12, lac = Math.sin(pha * TAU) * .03;
    const chan = (d, mau, hx) => { const [dx, len] = moc(d), goi = [hx - 50 + dx, -20 - len * 34], co = [goi[0] - 84, -30 - len * 46];
      limb(c, [[hx, -86 + nhun], goi, co], 44, mau, e); limb(c, [[hx, -86 + nhun], [lerp(hx, goi[0], .5), lerp(-86 + nhun, goi[1], .5)], [lerp(hx, goi[0], .82), lerp(-86 + nhun, goi[1], .82)]], 60, quan, toi(quan, .5)); shoe(c, co[0] - 6, co[1] + 8, 34, A.shoe, -1); };
    const tay_ = (d, mau, hx, cam) => { const [dx, len] = moc(d), khuyu = [hx + 26 + dx, -18 - len * 40], ban = [khuyu[0] + 84, -30 - len * 26];
      limb(c, [[hx, -122 + nhun], khuyu, ban], 40, mau, e); if (cam && o.cam) { c.save(); c.translate(ban[0] + 14, ban[1] - 8); o.cam(c); c.restore(); }
      E(c, ban[0], ban[1], 27, 23, mau); St(c, 5, e); for (let i = 0; i < 3; i++) ngonTay(c, [[ban[0] + 6, ban[1] - 14 + i * 13], [ban[0] + 20, ban[1] - 13 + i * 13], [ban[0] + 32, ban[1] - 9 + i * 13]], 14, 11, mau, e); };
    chan(.5, xa, -70); tay_(0, xa, 62, false);
    c.save(); c.translate(0, nhun); c.rotate(lac);
    c.beginPath(); c.moveTo(-134, -96); c.bezierCurveTo(-124, -168, -40, -150, 16, -156); c.bezierCurveTo(82, -178, 126, -150, 118, -110); c.bezierCurveTo(110, -58, 40, -52, -10, -48); c.bezierCurveTo(-70, -36, -140, -42, -134, -96); c.closePath();
    c.fillStyle = lg(c, 0, -170, 0, -40, [sang(ao, .25), ao, toi(ao, .28)]); c.fill(); St(c, 6, toi(ao, .55));
    c.save(); c.clip(); R(c, -160, -190, 112, 190, 0, lg(c, 0, -170, 0, -40, [sang(quan, .15), quan, toi(quan, .3)])); line(c, [[-48, -190], [-48, 0]], 6, toi(quan, .5)); c.restore();
    curve(c, -20, -122, 30, -104, 78, -118, 6, rgba('#000000', .12));
    c.restore();
    chan(0, sk, -90);
    c.save(); c.translate(150, -212 + nhun * .8 - Math.abs(lac) * 90); c.rotate(.03 + lac); (A.headFn || head)(c, A, { t, face: .55, expr: 'det', gio: 1.4 }, FACE.det, A.D.r, .55); c.restore();
    tay_(.5, sk, 82, true);
  });
}
// doi chan buoc qua (can canh tu hong xuong). o = { trai: [X,Y], phai: [X,Y] (vi tri co chan), hong: [X,Y], z, dai: khuc xuong (250) }
function chanBuoc(g, C, A, o) {
  const Z = o.z || 0, L = o.dai || 250, [hx, hy] = o.hong, sk = A.skin, e = toi(sk, .45), quan = A.pants, ao = A.shirt;
  for (const k of ['trai', 'phai']) { const [fx, fy] = o[k]; if (fy > -60) bong(g, C, fx + 20, Z, 90, .4 * (1 + fy / 60)); }
  at(g, C, 0, 0, Z, c => {
    for (const [k, sd, mau] of [['trai', -1, toi(sk, .14)], ['phai', 1, sk]]) {
      const hong = [hx + sd * 46, hy], [goi, co] = xuong2(hong, o[k], L, L, -1);
      limb(c, [hong, [(hong[0] + goi[0]) / 2, (hong[1] + goi[1]) / 2], goi], 80, mau, e); ngonTay(c, [goi, [lerp(goi[0], co[0], .45) - 10, lerp(goi[1], co[1], .45)], co], 84, 46, mau, e, { nep: false });
      limb(c, [hong, [lerp(hong[0], goi[0], .45), lerp(hong[1], goi[1], .45)], [lerp(hong[0], goi[0], .8), lerp(hong[1], goi[1], .8)]], 100, k === 'trai' ? toi(quan, .14) : quan, toi(quan, .5));
      shoe(c, co[0] + 22, co[1] + 16, 62, A.shoe, 1);
    }
    R(c, hx - 104, hy - 62, 208, 100, 40, quan); St(c, 6, toi(quan, .5));
    c.beginPath(); c.moveTo(hx - 108, hy - 40); c.quadraticCurveTo(hx - 140, hy - 300, hx - 130, hy - 700); c.lineTo(hx + 130, hy - 700); c.quadraticCurveTo(hx + 140, hy - 300, hx + 108, hy - 40); c.quadraticCurveTo(hx, hy - 16, hx - 108, hy - 40); c.closePath(); c.fillStyle = lg(c, hx - 140, 0, hx + 140, 0, [toi(ao, .22), sang(ao, .2), toi(ao, .12)]); c.fill(); St(c, 6, toi(ao, .55));
  });
}

// ban tay mot khoi (can canh): moi phan chung mot duong vien nen khong ra thanh ong roi.
// phan: {p:[goc,giua,dau], w:[rong_goc,rong_dau]} hoac {e:[x,y,rx,ry,xoay]}; o = { ke:[[i,j]] vach ngan hai ngon ap nhau, lw, truoc: (g) => ve de len truoc vach }
function banTay(g, phan, skin, o = {}) {
  const edge = toi(skin, .36), lw = o.lw || 8, qp = ([a, b, c], k) => { const c1 = [2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2], m = 1 - k; return [m * m * a[0] + 2 * m * k * c1[0] + k * k * c[0], m * m * a[1] + 2 * m * k * c1[1] + k * k * c[1]]; };
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const bao = (x, y, r) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
  const hinh = phan.map(q => { const P2 = new Path2D(); if (q.e) { const [x, y, rx, ry, a = 0] = q.e; P2.ellipse(x, y, rx, ry, a, 0, TAU); bao(x, y, Math.max(rx, ry)); return P2; }
    const L = [], Rr = [];
    for (let i = 0; i <= 16; i++) { const k = i / 16, A = qp(q.p, Math.max(0, k - .02)), B = qp(q.p, Math.min(1, k + .02)), M = qp(q.p, k), tx_ = B[0] - A[0], ty = B[1] - A[1], n = Math.hypot(tx_, ty) || 1, w = lerp(q.w[0], q.w[1], k) / 2; L.push([M[0] - ty / n * w, M[1] + tx_ / n * w]); Rr.push([M[0] + ty / n * w, M[1] - tx_ / n * w]); bao(M[0], M[1], w); }
    const [a, , c] = q.p, d1 = qp(q.p, .98), d0 = qp(q.p, .02), g1 = Math.atan2(c[1] - d1[1], c[0] - d1[0]), g0 = Math.atan2(d0[1] - a[1], d0[0] - a[0]);
    P2.moveTo(L[0][0], L[0][1]); for (const s of L) P2.lineTo(s[0], s[1]); P2.arc(c[0], c[1], q.w[1] / 2, g1 + Math.PI / 2, g1 - Math.PI / 2, true); for (let i = 16; i >= 0; i--) P2.lineTo(Rr[i][0], Rr[i][1]); P2.arc(a[0], a[1], q.w[0] / 2, g0 - Math.PI / 2, g0 + Math.PI / 2, true); P2.closePath(); return P2; });
  g.save(); g.lineJoin = 'round'; g.strokeStyle = edge; g.lineWidth = lw * 2; for (const h of hinh) g.stroke(h);
  g.fillStyle = lg(g, x0, y0, x1, y1, [sang(skin, .2), skin, mix(skin, '#d0806a', .22)]); for (const h of hinh) g.fill(h);
  g.lineCap = 'round'; g.strokeStyle = rgba(edge, .75); g.lineWidth = lw * .6;
  for (const [i, j] of o.ke || []) { const A = phan[i], B = phan[j]; let ve = false; g.beginPath();
    for (let k = .3; k <= 1.001; k += .05) { const a = qp(A.p, k), b = qp(B.p, k), d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > (lerp(A.w[0], A.w[1], k) + lerp(B.w[0], B.w[1], k)) / 2) break; const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; ve ? g.lineTo(x, y) : g.moveTo(x, y); ve = true; }
    g.stroke(); }
  g.restore();
}
