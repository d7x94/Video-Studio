// kt.js - bo do dung cho video kien thuc: mau tuoi, mat cho do vat, nhan co mui ten, nen giai thich, kinh soi, so to.
const KT = { ink: '#2a1640' };
// nen "giai thich": mau chu dao + tia toa cham + cham bi mo; co chuyen dong lien tuc
function nenToa(g, t, c0, c1, o = {}) {
  const cx = o.cx ?? W / 2, cy = o.cy ?? 860;
  g.fillStyle = rg(g, cx, cy, 0, 1500, [[0, c0], [1, c1]]); g.fillRect(0, 0, W, H);
  g.save(); g.translate(cx, cy); g.rotate(t * (o.sp ?? .07)); g.globalAlpha = o.a ?? .09; g.fillStyle = o.ray || '#fff';
  for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.beginPath(); g.moveTo(0, 0); g.lineTo(1900, -130); g.lineTo(1900, 130); g.closePath(); g.fill(); }
  g.restore();
  const r = rng(o.seed || 3); g.save(); g.globalAlpha = .16; g.fillStyle = '#fff';
  for (let i = 0; i < 46; i++) { const x = r() * W, y = ((r() * (H + 200) - t * (14 + r() * 26)) % (H + 200) + H + 200) % (H + 200) - 100; E(g, x, y, 4 + r() * 10, 4 + r() * 10, '#fff'); }
  g.restore();
}
// bong do mem duoi vat
function bongVat(g, x, y, rx, a = .32) { E(g, x, y, rx, rx * .2, rg(g, x, y, 0, rx, [[0, rgba('#1a0b2e', a)], [.6, rgba('#1a0b2e', a * .6)], [1, rgba('#1a0b2e', 0)]])); }
// khoi tron / elip co khoi sang toi va vien
function khoiTron(g, x, y, rx, ry, col, o = {}) {
  g.beginPath(); g.ellipse(x, y, rx, ry, o.rot || 0, 0, TAU);
  g.fillStyle = rg(g, x - rx * .35, y - ry * .42, Math.min(rx, ry) * .05, Math.max(rx, ry) * 1.35, [[0, sang(col, .45)], [.35, col], [1, toi(col, .42)]]); g.fill();
  if (o.vien !== false) St(g, o.w || 7, o.vien || toi(col, .6));
  E(g, x - rx * .42, y - ry * .5, rx * .2, ry * .1, rgba('#ffffff', .5), -.6);
}
// mat cho do vat / con vat bat ky. (x,y) giua 2 mat, r = co dau tuong duong. o: {expr: khoa FACE, look:[dx,dy], talk:0..1, seed, iris, gap}
function matVat(g, x, y, r, t, o = {}) {
  const f = FACE[o.expr || 'n'] || FACE.n, seed = o.seed || 1, ph = (t + seed * 1.37) % 3.4, blink = ph < .14 ? Math.sin(ph / .14 * Math.PI) : 0;
  const gap = o.gap ?? r * .42, rx = o.rx ?? r * .2, ry = o.ry ?? r * .26, ch = { iris: o.iris || '#6b3b24' }, look = o.look || f.look || [0, 0];
  g.save(); g.translate(x, y);
  for (const sd of [-1, 1]) { eye(g, sd * gap, 0, rx, ry, ch, f, sd, blink, look);
    line(g, [[sd * gap - rx * .9, -ry * 1.55 + sd * f.b * ry * .7 - (f.bl || 0) * ry * .3], [sd * gap + rx * .9, -ry * 1.55 - sd * f.b * ry * .7 - (f.bl || 0) * ry * .3]], rx * .28, o.brow || INK);
    E(g, sd * (gap + rx * 1.1), ry * 1.25, rx * .8, ry * .38, rgba('#ff5f7a', f.blush ? .55 : .3)); }
  g.translate(0, ry * 1.55); mouth(g, r * (o.mieng || 1), f.m, o.talk || 0, t);
  g.restore();
}
// nhan chu trong vien thuoc, co duong dan toi diem (ax, ay). k = 0..1 hien ra
function nhanDan(g, txt, x, y, k, o = {}) {
  if (k <= 0) return; const s = o.size || 54; g.save(); g.font = FONT(s, 900); const w = g.measureText(txt).width + s * .9, h = s * 1.55;
  if (o.ax !== undefined) { const p = eout(seg(k, 0, .6)); line(g, [[x, y], [lerp(x, o.ax, p), lerp(y, o.ay, p)]], 12, KT.ink); line(g, [[x, y], [lerp(x, o.ax, p), lerp(y, o.ay, p)]], 6, '#fff'); if (p >= 1) { E(g, o.ax, o.ay, 14, 14, '#fff'); St(g, 6, KT.ink); } }
  const b = back(seg(k, 0, 1)); g.translate(x, y); g.scale(b, b); g.rotate(o.rot || 0);
  R(g, -w / 2 + 6, -h / 2 + 9, w, h, h / 2, rgba('#1a0b2e', .28)); R(g, -w / 2, -h / 2, w, h, h / 2, o.bg || '#fff'); St(g, 6, KT.ink);
  g.fillStyle = o.fg || KT.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, s * .04); g.restore();
}
// so / tu khoa that to
function soTo(g, txt, x, y, size, k, o = {}) { if (k <= 0) return; const b = back(seg(k, 0, 1)); chu(g, txt, x, y, size, { s: .4 + .6 * b, fill: o.fill || '#ffd84a', lw: size * .2, stroke: KT.ink, rot: o.rot || 0 }); }
// vong kinh soi: ve noi dung fn(g) ben trong hinh tron tam (x,y) ban kinh r
function kinhSoi(g, x, y, r, fn, o = {}) {
  if (r <= 2) return; g.save(); E(g, x + 10, y + 16, r + 14, r + 14, rgba('#1a0b2e', .3));
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = o.bg || '#fff6e4'; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.translate(x, y); fn(g); g.restore();
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); St(g, 26, KT.ink); g.beginPath(); g.arc(x, y, r, 0, TAU); St(g, 14, o.vien || '#cfd8e8'); g.beginPath(); g.arc(x, y, r - 22, -2.5, -1.7); St(g, 14, 'rgba(255,255,255,.7)'); g.restore();
}
// mui ten dam, ve dan theo k
function muiTen(g, x0, y0, x1, y1, k, col = '#ffd84a', w = 26) {
  if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0), h = w * 1.7;
  const head = () => { g.beginPath(); g.moveTo(x + Math.cos(a) * h, y + Math.sin(a) * h); g.lineTo(x + Math.cos(a + 2.3) * h, y + Math.sin(a + 2.3) * h); g.lineTo(x + Math.cos(a - 2.3) * h, y + Math.sin(a - 2.3) * h); g.closePath(); };
  line(g, [[x0, y0], [x, y]], w + 14, KT.ink); head(); St(g, 16, KT.ink); line(g, [[x0, y0], [x, y]], w, col); head(); g.fillStyle = col; g.fill();
}
