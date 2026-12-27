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
  g.save(); g.beginPath(); g.arc(px, py, R_, 0, TAU); g.clip(); const sb = Math.max(Math.min(R_, px) / (W / 2), Math.min(R_, W - px) / (W / 2), Math.min(R_, py) / (H * .45), Math.min(R_, H - py) / (H * .55)); /* vua du phu kin vong tron trong khung; k = 1 thi bang 1 */ g.globalAlpha = seg(k, .06, .34);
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

// ----- bang -----
// hang gai bang moc lan tu x0 sang x1 tren mat dat y, bat dau t0, lan het trong `dai` giay
function gaiBang(g, x0, x1, y, t, t0, dai = .9, cao = 220, n = 26) {
  g.save();
  for (let i = 0; i < n; i++) {
    const at = t0 + i / n * dai, k = seg(t, at, at + .2); if (k <= 0) continue;
    const x = lerp(x0, x1, i / Math.max(1, n - 1)), h = cao * (.4 + .6 * hash(i)) * back(k), lean = (hash(i + 4) - .5) * .7, yy = y + (i % 3) * 16;
    P(g, [[x - h * .17, yy], [x + lean * h, yy - h], [x + h * .17, yy]], 'rgba(205,238,255,.92)'); St(g, 4, 'rgba(80,140,205,.95)'); g.stroke();
    line(g, [[x - h * .04, yy - 6], [x + lean * h * .86, yy - h * .86]], 4, '#fff');
  }
  g.restore();
}
// vet nut toa tu (x, y); k 0..1 dai dan
function nutBang(g, x, y, k, seed = 9, L = 220) {
  if (k <= 0) return; g.save(); g.lineJoin = 'round';
  // moi nhanh mot day so rieng, khuc dang moc dai dan: vet nut da hien khong doi cho khi k tang
  for (let i = 0; i < 9; i++) { const r = rng(seed * 97 + i); let an = i / 9 * TAU + r() * .4, px = x, py = y; const p = [[px, py]], dai = 5 * clamp(k);
    for (let j = 0; j < dai; j++) { const m = Math.min(1, dai - j); an += (r() - .5) * 1.1; px += Math.cos(an) * L / 5 * (.7 + r() * .7) * m; py += Math.sin(an) * L / 5 * .6 * (.7 + r() * .7) * m; p.push([px, py]); }
    if (p.length > 1) { glow(g, px, py, 40, '#bfe8ff', .5); line(g, p, 11, 'rgba(40,110,180,.85)'); line(g, p, 4.5, '#fff'); } }
  g.restore();
}
// manh bang vang ra tu (x, y) luc t0 roi roi xuong
function voBang(g, x, y, t, t0, n = 60, seed = 11, manh = 1, dai = 1.3) {
  const s = t - t0; if (s <= 0 || s > dai) return; const r = rng(seed);
  for (let i = 0; i < n; i++) { const an = -Math.PI * (r() * 1.3 - .15), v = (420 + r() * 1300) * manh, sz = 14 + r() * r() * 70;
    g.save(); g.translate(x + Math.cos(an) * v * s, y + Math.sin(an) * v * s + 1500 * s * s); g.rotate(an + s * (r() - .5) * 18); g.globalAlpha = clamp((dai - s) / .35);
    P(g, [[-sz * .6, -sz * .2], [sz * .1, -sz * .65], [sz * .65, sz * .15], [-sz * .15, sz * .5]], 'rgba(210,240,255,.82)'); St(g, 3.5, 'rgba(90,150,210,.95)'); g.stroke(); g.restore(); }
}
// khoi bang trum len vat: day giua tai (x, y), rong w cao h; k 0..1 dong dan tu duoi len
function khoiBang(g, x, y, w, h, k) {
  if (k <= 0) return; const hh = h * eout(k), d = w * .12, x0 = x - w / 2, x1 = x + w / 2, top = y - hh;
  const duong = [[x0, y], [x0 - d * .3, top + d], [x0 + d, top], [x1 - d * .6, top - d * .3], [x1 + d * .2, top + d], [x1, y]];
  g.save(); P(g, duong, 'rgba(190,230,255,.42)'); St(g, 7, 'rgba(90,150,210,.95)'); g.stroke();
  line(g, [[x0 + d * .7, top + d * 1.6], [x0 + d * .7, y - d * 1.4]], 12, 'rgba(255,255,255,.75)');
  line(g, [[x0 + d * 1.6, top + d * .8], [x + d, top + d * .5]], 8, 'rgba(255,255,255,.7)'); g.restore();
}
// chop sang ca khung tai t0 (ve sau cung)
function chopSang(g, t, t0, dai = .18, al = .85) { const k = (t - t0) / dai; if (k < 0 || k >= 1) return; g.save(); g.fillStyle = `rgba(255,255,255,${al * (1 - k) * (1 - k)})`; g.fillRect(-300, -300, W + 600, H + 600); g.restore(); }
// ----- nhip tim -----
// vong do toa theo tung nhip tu t0; tra ve 0..1 do "dap" de may quay nhoi (z * (1 + .045 * k)). Tieng: sfx 'heartbeat' tai t0 + i * nhip
function nhipTim(g, x, y, t, t0, n = 4, nhip = .84, r = 560) {
  let dap = 0;
  for (let i = 0; i < n; i++) { const a = t0 + i * nhip; songXung(g, x, y, t, a, r, '#ff5a6e'); if (t >= a) dap = Math.max(dap, Math.exp(-(t - a) * 9)); }
  return dap;
}
// ----- cu nhay cua con vat, do vat -----
// vong vuong mien nuoc tai cho roi (x, y) luc t0
function vuongMien(g, x, y, t, t0) {
  const s = t - t0; if (s <= 0 || s > 1.1) return; g.save();
  for (let i = 0; i < 34; i++) { const u = i / 33, an = -Math.PI * (.08 + .84 * u), v = 620 + 520 * hash(i + 2) * (1 - Math.abs(u - .5));
    const px = x + Math.cos(an) * v * s * .8, py = y + Math.sin(an) * v * s + 1500 * s * s; if (py > y + 20) continue;
    const r = 17 * (1 - s / 1.1) * (.6 + hash(i)), goc = Math.atan2(Math.sin(an) * v + 3000 * s, Math.cos(an) * v * .8);
    g.save(); g.translate(px, py); g.rotate(goc); E(g, 0, 0, r * 2.4, r, 'rgba(225,248,255,.95)'); St(g, 2.5, 'rgba(70,150,190,.9)'); g.stroke(); g.restore(); }
  g.restore();
}
// ve vat dang nhay kem bong mo phia sau. ve(g, pose) ve vat goc o chan (0,0); o nhu DT.cung
function veNhay(g, ve, t, t0, o) {
  const p = DT.cung(t, t0, o), mot = (q, al) => { g.save(); g.globalAlpha = al; g.translate(q.x, q.y); g.rotate(q.rot); g.scale(q.sx, q.sy); ve(g, q); g.restore(); };
  if (p.pha === 'bay') for (let i = 3; i >= 1; i--) { const q = DT.cung(t - i * .045, t0, o); if (q.pha === 'bay') mot(q, .12 * (4 - i)); }
  mot(p, 1); return p;
}
// ----- den diem va vat che sang (canh toi) -----
// goi SAU khi ve xong canh, TRUOC khi ve thu tu phat sang (lua, man hinh). Toa do man hinh.
// o: { toi: mau nen khi khong co den (cang toi cang dam), den: [{ x, y, r, col, a }], che: [[[x, y], ...], ...] da giac che sang }
let _denNen, _denMot;
function denDiem(g, o) {
  const q = 4, w = W / q, h = H / q; if (!_denNen) { _denNen = cv(w, h); _denMot = cv(w, h); }
  const n = _denNen.getContext('2d'), m = _denMot.getContext('2d');
  n.setTransform(1, 0, 0, 1, 0, 0); n.globalCompositeOperation = 'source-over'; n.fillStyle = o.toi || '#2a3060'; n.fillRect(0, 0, w, h); n.globalCompositeOperation = 'lighter';
  for (const d of o.den || []) {
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, w, h); m.scale(1 / q, 1 / q);
    const col = d.col || '#ffd9a0', a = clamp(d.a ?? 1), to = () => { m.fillStyle = rg(m, d.x, d.y, 0, d.r, [[0, rgba(col, a)], [.45, rgba(col, a * .6)], [1, rgba(col, 0)]]); m.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r * 2); };
    to();
    // vat xa den truoc, gan den sau: bong vat gan phu duoc len mat vat xa
    const cach = p => Math.hypot(p.reduce((s, v) => s + v[0], 0) / p.length - d.x, p.reduce((s, v) => s + v[1], 0) / p.length - d.y);
    for (const p of [...(o.che || [])].sort((a, b) => cach(b) - cach(a))) {
      // bong: keo tung canh da giac ra xa nguon sang; keo that xa vi den sat vat rong thi hai tia gan nguoc nhau, day cung lot vao trong tam den
      m.globalCompositeOperation = 'destination-out'; m.fillStyle = '#000';
      const xa = ([x, y]) => { const dx = x - d.x, dy = y - d.y, l = Math.hypot(dx, dy) || 1; return [x + dx / l * d.r * 40, y + dy / l * d.r * 40]; };
      for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length], C = xa(B), D = xa(A); m.beginPath(); m.moveTo(...A); m.lineTo(...B); m.lineTo(...C); m.lineTo(...D); m.closePath(); m.fill(); }
      // mat cua vat che van nhan sang
      m.globalCompositeOperation = 'source-over'; m.save(); m.beginPath(); p.forEach((v, i) => i ? m.lineTo(...v) : m.moveTo(...v)); m.closePath(); m.clip(); m.clearRect(d.x - d.r * 3, d.y - d.r * 3, d.r * 6, d.r * 6); to(); m.restore();
    }
    n.drawImage(_denMot, 0, 0);
  }
  g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(_denNen, 0, 0, W, H); g.restore();
}
// khung chu nhat dung tren dat (rong w, cao h don vi the gioi) thanh da giac man hinh cho `che`
function vatChe(C, X, Z, w, h) { return [[X - w / 2, 0], [X - w / 2, -h], [X + w / 2, -h], [X + w / 2, 0]].map(([x, y]) => proj(C, x, y, Z).slice(0, 2)); }
// L cho actor(): vien sang quay ve den gan nhat; (x, y) la cho dung cua dau tren man hinh
function denVien(ds, x, y) {
  let tot = null, manh = 0; for (const d of ds) { const k = (d.a ?? 1) * clamp(1 - Math.hypot(d.x - x, d.y - y) / d.r); if (k > manh) { manh = k; tot = d; } }
  return tot ? { rim: tot.col || '#ffd9a0', ra: clamp(manh * 1.4), dir: tot.x < x ? -1 : 1 } : null;
}
// ----- he hat dung chung -----
// moi hat tinh thang tu tuoi cua no (khong mo phong tung khung). Goc radian: -PI/2 la len tren.
// o: { x, y, t0, n (no mot lan) | moiGiay (phun lien tuc toi `den`), song: giay, goc, xoe, toc: [a, b], trongLuc, can: luc can 1/s,
//      co: [a, b] px, mau: [...], kieu: 'tron'|'la'|'giay'|'tia', lac: bien do du dua px, rong: be ngang cho phun, seed, ve(g, co, mau, u) }
const HAT_MAU = {
  bui: { n: 30, song: .7, goc: -Math.PI / 2, xoe: 3.1, toc: [260, 800], trongLuc: 260, can: 3.5, co: [13, 28], mau: ['#e8cfa8', '#d9b98c', '#f3e2c4'] },
  la: { moiGiay: 4, song: 11, goc: Math.PI / 2, xoe: .5, toc: [130, 230], trongLuc: 25, can: .3, co: [16, 30], mau: ['#c9a23a', '#8fbf5a', '#d9743a'], kieu: 'la', lac: 60, rong: 1100 },
  giay: { n: 90, song: 2.6, goc: -Math.PI / 2, xoe: 1.7, toc: [700, 1600], trongLuc: 900, can: 1.8, co: [12, 22], mau: ['#ff5f7e', '#ffd84a', '#5fd0ff', '#8fe08a'], kieu: 'giay', lac: 18 },
  tiaLua: { moiGiay: 40, song: .55, goc: -Math.PI / 2, xoe: 2.2, toc: [260, 620], trongLuc: 1100, can: 1, co: [3, 7], mau: ['#fff2b0', '#ffb347', '#ff6a3d'], kieu: 'tia' },
};
// trang thai cac hat dang song tai giay t: [{ i, x, y, vx, vy, tuoi, u (0..1 doi hat), co, mau, quay }]
function hatDangSong(t, o) {
  const t0 = o.t0 || 0, song = o.song ?? 1, k = Math.max(.001, o.can ?? 0), ds = [];
  let a = 0, z = (o.n ?? 0) - 1;
  if (o.moiGiay) { a = Math.max(0, Math.floor((t - t0 - song) * o.moiGiay)); z = Math.floor((Math.min(t, o.den ?? Infinity) - t0) * o.moiGiay); }
  for (let i = a; i <= z; i++) {
    const r = rng((o.seed ?? 7) * 7919 + i * 101 + 1); r(); r();
    const sinh = t0 + (o.moiGiay ? i / o.moiGiay : r() * .06), doi = song * (.7 + r() * .6), tuoi = t - sinh; if (tuoi < 0 || tuoi > Math.min(doi, song)) continue;
    const goc = (o.goc ?? -Math.PI / 2) + (r() - .5) * (o.xoe ?? 1), [v0, v1] = o.toc || [100, 300], v = lerp(v0, v1, r()), [c0, c1] = o.co || [6, 14];
    const e = Math.exp(-k * tuoi), tich = (1 - e) / k, g_ = (o.trongLuc ?? 0) / k; // van toc tat dan + roi: cong thuc dong
    const lac = (o.lac || 0) * Math.sin(tuoi * (2 + r() * 2) + r() * TAU);
    ds.push({ i, x: (o.x || 0) + (r() - .5) * (o.rong || 0) + Math.cos(goc) * v * tich + lac, y: (o.y || 0) + Math.sin(goc) * v * tich + g_ * (tuoi - tich), vx: Math.cos(goc) * v * e, vy: Math.sin(goc) * v * e + g_ * (1 - e), tuoi, u: tuoi / Math.min(doi, song), co: lerp(c0, c1, r()), mau: (o.mau || ['#ffffff'])[Math.floor(r() * (o.mau || [1]).length)], quay: r() * TAU + tuoi * (r() - .5) * 9 });
  }
  return ds;
}
// ve he hat: veHat(g, t, 'bui'|'la'|'giay'|'tiaLua', { x, y, t0, ...ghi de }) hoac veHat(g, t, null, o)
function veHat(g, t, ten, o = {}) {
  if (ten && !HAT_MAU[ten]) throw new Error(`khong co loai hat "${ten}": ${Object.keys(HAT_MAU).join(', ')}`);
  const c = { ...(ten ? HAT_MAU[ten] : {}), ...o };
  for (const p of hatDangSong(t, c)) {
    g.save(); g.globalAlpha *= clamp((1 - p.u) / .3) * clamp(p.tuoi / .08);
    if (c.kieu === 'tia') { g.globalCompositeOperation = 'screen'; line(g, [[p.x, p.y], [p.x - p.vx * .04, p.y - p.vy * .04]], p.co, p.mau); }
    else {
      g.translate(p.x, p.y); g.rotate(p.quay);
      if (c.ve) c.ve(g, p.co, p.mau, p.u);
      else if (c.kieu === 'la') { g.beginPath(); g.moveTo(-p.co, 0); g.quadraticCurveTo(0, -p.co * .7, p.co, 0); g.quadraticCurveTo(0, p.co * .7, -p.co, 0); g.fillStyle = p.mau; g.fill(); St(g, 3, toi(p.mau, .4)); }
      else if (c.kieu === 'giay') { g.scale(1, Math.cos(p.quay * 1.7)); R(g, -p.co / 2, -p.co * .8, p.co, p.co * 1.6, 3, p.mau); }
      else E(g, 0, 0, p.co * (1 + p.u), p.co * (1 + p.u) * .8, rgba(p.mau, .85));
    }
    g.restore();
  }
}
