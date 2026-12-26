// fx.js - canh "o": lao vao vat nho, vat bung manh, the gioi loang ra, rung may, song xung, vet toc. Ham thuan cua k/t.
// veA, veB la ham (g) => {} ve ca khung 1080x1920.
let _fxA, _fxB;
function _khung(i, ve) { let c = i ? _fxB : _fxA; if (!c) { c = cv(W, H); if (i) _fxB = c; else _fxA = c; } const x = c.getContext('2d'); x.save(); x.clearRect(0, 0, W, H); ve(x); x.restore(); return c; }
// lao tu canh ngoai (veA) vao mot diem (cx, cy, ban kinh r) roi the gioi ben trong (veB) no ra day khung; k 0..1
function zoomXuyen(g, k, veA, veB, cx, cy, r = 60) {
  if (k <= 0) return veA(g); if (k >= 1) return veB(g);
  const e = eio(k), to = Math.pow(1300 / r, e), a = _khung(0, veA), b = _khung(1, veB);
  const px = lerp(cx, W / 2, sm(k)), py = lerp(cy, H * .45, sm(k)), R_ = r * to;
  g.save(); g.translate(px, py); g.scale(to, to); g.translate(-cx, -cy); g.drawImage(a, 0, 0); g.restore();
  g.save(); g.beginPath(); g.arc(px, py, R_, 0, TAU); g.clip(); const sb = clamp(R_ / 1100, .12, 1); g.globalAlpha = seg(k, .06, .34);
  g.translate(px, py); g.scale(sb, sb); g.drawImage(b, -W / 2, -H * .45); g.restore();
  g.save(); g.globalAlpha = 1 - seg(k, .75, 1); g.beginPath(); g.arc(px, py, R_, 0, TAU); St(g, 8 + 16 * e, '#fff6d8'); g.restore();
  vetToc(g, px, py, Math.sin(Math.PI * k), k * 7);
}
// vat ve boi `ve(g)` (goc 0,0, nam trong box [x0,y0,x1,y1]) vo thanh luoi manh bay ra roi ghep lai; k 0 nguyen, 1 bung het
function boTung(g, x, y, ve, box, k, o = {}) {
  const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0;
  if (k <= .001) { g.save(); g.translate(x, y); ve(g); g.restore(); return; }
  const id = o.id || 'bt' + box.join('_'), c = tx(id, w, h, z => { z.translate(-x0, -y0); ve(z); });
  const nx = o.nx || 4, ny = o.ny || 4, cw = w / nx, ch_ = h / ny, rd = rng(o.seed || 5), e = eout(clamp(k)), xa = o.xa || 320;
  const P_ = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P_.push([i * cw + (i % nx ? (rd() - .5) * cw * .7 : 0), j * ch_ + (j % ny ? (rd() - .5) * ch_ * .7 : 0)]);
  const at_ = (i, j) => P_[j * (nx + 1) + i];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const tri of [[at_(i, j), at_(i + 1, j), at_(i + 1, j + 1)], [at_(i, j), at_(i + 1, j + 1), at_(i, j + 1)]]) {
    const mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, dx = mx - w / 2, dy = my - h / 2, d = Math.hypot(dx, dy) || 1, v = .55 + rd() * .9;
    g.save(); g.translate(x + x0 + mx + dx / d * xa * v * e, y + y0 + my + dy / d * xa * v * e + 130 * e * e * (rd() - .3)); g.rotate((rd() - .5) * 3.4 * e); g.translate(-mx, -my);
    g.beginPath(); tri.forEach((p, n) => n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.save(); g.clip(); g.drawImage(c, 0, 0, w, h); g.restore(); g.restore();
  }
}
// the gioi veB loang ra tu (cx, cy) de len veA, mep song mem co vien sang; k 0..1
function lanMau(g, k, veA, veB, cx, cy) {
  veA(g); if (k <= 0) return; const b = _khung(1, veB), R_ = eio(clamp(k)) * 2300;
  const duong = () => { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = R_ * (1 + .07 * Math.sin(a * 7 + k * 11) + .04 * Math.sin(a * 13 - k * 17)); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); };
  g.save(); duong(); g.clip(); g.drawImage(b, 0, 0); g.restore();
  if (k < 1) { g.save(); g.globalCompositeOperation = 'screen'; duong(); St(g, 26, rgba('#fff2b0', .75 * (1 - k))); duong(); St(g, 8, rgba('#ffffff', 1 - k)); g.restore(); }
}
// rung may sau cu danh: goi truoc khi ve, trong g.save()/restore()
function rung(g, t, t0, manh = 30, tat = 7) { const a = t - t0; if (a < 0 || a > 1) return; const m = manh * Math.exp(-a * tat); g.translate(W / 2, H / 2); g.scale(1 + m / 500, 1 + m / 500); g.translate(-W / 2 + m * Math.sin(a * 83), -H / 2 + m * Math.cos(a * 71)); }
// vong song xung tu (x, y)
function songXung(g, x, y, t, t0, r = 620, col = '#ffffff') { const k = seg(t, t0, t0 + .55); if (k <= 0 || k >= 1) return; g.save(); g.globalCompositeOperation = 'screen'; for (const [m, w] of [[1, 34], [.72, 14]]) { g.beginPath(); g.arc(x, y, r * m * eout(k), 0, TAU); St(g, w * (1 - k) + 2, rgba(col, 1 - k)); } g.restore(); }
// vet toc do toa tu (x, y); a 0..1
function vetToc(g, x, y, a, t, col = '#ffffff') { if (a <= .02) return; const r = rng(31 + Math.floor(t * 12)); g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 44; i++) { const g_ = r() * TAU, r0 = 340 + r() * 420, r1 = r0 + 260 + r() * 500; line(g, [[x + Math.cos(g_) * r0, y + Math.sin(g_) * r0], [x + Math.cos(g_) * r1, y + Math.sin(g_) * r1]], 2 + r() * 6, rgba(col, a * (.15 + r() * .35))); } g.restore(); }
