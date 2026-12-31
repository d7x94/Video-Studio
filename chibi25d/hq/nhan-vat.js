// nhan-vat.js - thu vien nhan vat cho truyen gia dinh, mien que: mau nguoi, bo do, phu kien, dep, do cam.
// Goi: const BA = NGUOI('ba', { do: 'ba-ba', pk: ['khan-ran'], mau: { shirt: '#7a5a8c' } });  (references/nhan-vat-hq.md)
// Chi can chars.js. Toc moi nam trong bang TOC, chars.js goi qua do.

// ---------- toc ----------
// khung vom toc chung: tu mep trai vong qua dinh sang mep phai, toc sau tai, roi duong mai do `mai` ve (phai -> trai)
function vomToc(g, ch, r, K, h, e, mai, o = {}) {
  const T = K.T, q = (x, y) => K.p(x * r, y * r), Q = (a, b, c, d) => g.quadraticCurveTo(...q(a, b), ...q(c, d));
  const mep = sd => [sd * r * (1.07 + .03 * K.gan(sd) - .11 * K.xa(sd)), r * (.1 - .25 * K.xa(sd))];
  const tai = sd => K.gan(sd) ? K.p(sd * r * 1.07, r * .1, 0) : mep(sd);
  const gay = sd => { const k = sm((K.gan(sd) - .2) / .45), m = mep(sd); return [lerp(m[0], sd * r * .8, k), lerp(m[1], r * (o.gay ?? .6), k)]; };
  const G1 = sd => { const m = mep(sd), n = gay(sd); return [lerp(m[0], n[0], .3) + sd * r * .03 * K.gan(sd), lerp(m[1], n[1], .6)]; };
  const G2 = sd => { const a = tai(sd), n = gay(sd); return [lerp(a[0], n[0], .2), lerp(a[1], n[1], .55)]; };
  const top = -r * (o.cao ?? 1.09), lui = -T * r * .05;
  g.beginPath(); g.moveTo(...mep(-1));
  g.bezierCurveTo(-r * 1.22 + lui, -r * .62, -r * .74 + lui, top, lui, top); g.bezierCurveTo(r * .74 + lui, top, r * 1.22 + lui, -r * .62, ...mep(1));
  if (K.gan(1)) { g.quadraticCurveTo(...G1(1), ...gay(1)); g.quadraticCurveTo(...G2(1), ...tai(1)); }
  mai(Q, q, tai);
  if (K.gan(-1)) { g.quadraticCurveTo(...G2(-1), ...gay(-1)); g.quadraticCurveTo(...G1(-1), ...mep(-1)); }
  g.closePath(); g.fillStyle = h; g.fill(); St(g, 4, e);
  return { q, lui, top };
}
function bongToc(g, ch, r) { g.save(); g.globalAlpha = .34; g.beginPath(); g.moveTo(-r * .72, -r * .62); g.quadraticCurveTo(0, -r * 1.02, r * .66, -r * .66); St(g, r * .1, sang(ch.hair, .55)); g.globalAlpha = .5; g.beginPath(); g.moveTo(-r * .52, -r * .75); g.quadraticCurveTo(-r * .3, -r * .86, -r * .08, -r * .87); St(g, r * .05, '#fff1dd'); g.restore(); }
// lon toc mai dai om hai ben mat
function locMai(g, r, K, h, e, x0, y1) { for (const sd of [-1, 1]) { const z = (x, y) => K.gan(sd) ? K.p(sd * (x + .04 * Math.min(1, K.gan(sd) / .3)) * r, y * r, 0) : [sd * x * r * (1 - .05 * K.xa(sd)), y * r]; lock(g, [...z(x0, -.4), ...z(x0 + .18, .1), ...z(x0 + .02, y1), ...z(x0 - .1, .2), ...z(x0 - .14, -.24), ...z(x0 - .06, -.4), ...z(x0, -.4)], h, null); curve(g, ...z(x0 - .02, -.16), ...z(x0 + .06, .16), ...z(x0 + .02, y1 - .14), 3, rgba(e, .5)); } }
function duoiThap(g, r, h, e, sway, tie, ben) { // chum toc buoc thap vat qua mot ben vai
  g.save(); g.translate(Math.abs(ben) < .1 ? 0 : ben * r * .66, r * .52); g.rotate(-ben * .12 + sway / r * .5); if (Math.abs(ben) < .1) ben = .25;
  lock(g, [-r * .2, -r * .1, r * .34 * ben, r * .12, ben * r * .3, r * .7, ben * r * .34, r * 1.14, ben * r * .06, r * 1.0, -ben * r * .06, r * 1.12, -ben * r * .2, r * .72, -ben * r * .36, r * .2, -r * .2, -r * .1], h, e);
  curve(g, 0, r * .2, ben * r * .16, r * .5, ben * r * .1, r * .9, 3.5, rgba(e, .6)); curve(g, -ben * r * .1, r * .34, -ben * r * .02, r * .6, -ben * r * .08, r * .84, 3, rgba(e, .45));
  E(g, 0, r * .1, r * .17, r * .1, tie); St(g, 3.5, toi(tie, .5)); g.restore();
}
function maiGiua(g, ch, r, K, h, e) { // chai ngoi giua, hai mai cong om thai duong
  const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(1.0, -.02, .86, -.22); Q(.66, -.56, .1, -.74); g.lineTo(...q(0, -.66)); g.lineTo(...q(-.1, -.74)); Q(-.66, -.56, -.86, -.22); g.quadraticCurveTo(...q(-1.0, -.02), ...tai(-1)); }, { gay: .7 });
  curve(g, v.lui, v.top + 4, ...v.q(.02, -.86), ...v.q(0, -.68), 4, rgba(e, .75));
  for (const sd of [-1, 1]) { curve(g, ...v.q(sd * .1, -.86), ...v.q(sd * .56, -.72), ...v.q(sd * .86, -.34), 3, rgba(e, .45)); curve(g, ...v.q(sd * .14, -.96), ...v.q(sd * .7, -.84), ...v.q(sd * .98, -.4), 3, rgba(sang(ch.hair, .4), .4)); }
}
// khoi toc vien luon song qua cac diem (don vi r): moi doan la mot lon phong ra ngoai
function khoiSong(g, r, P, h, e, phong = .17) {
  const n = P.length, cx = P.reduce((a, p) => a + p[0], 0) / n, cy = P.reduce((a, p) => a + p[1], 0) / n;
  g.beginPath(); g.moveTo(P[0][0] * r, P[0][1] * r);
  for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(mx - cx, my - cy) || 1; g.quadraticCurveTo((mx + (mx - cx) / d * phong) * r, (my + (my - cy) / d * phong) * r, b[0] * r, b[1] * r); }
  g.closePath(); g.fillStyle = h; g.fill(); g.lineJoin = 'round'; St(g, 4.5, e);
}
// bim tet: P = cac diem tam bim tu goc toi duoi (Catmull-Rom), w = nua be ngang o goc, lac(k) = do lech ngang o phan k (0 goc .. 1 duoi).
// mui toc dan cheo so le, thon dan; day buoc roi chum duoi. Goc phai nam duoi dau hoac toc, khong thi thay mep cut
function veBim(g, P, w, mau, tie, lac = () => 0) {
  const C = [P[0], ...P, P[P.length - 1]], M = [], e = toi(mau, .6);
  for (let i = 1; i < C.length - 2; i++) for (let j = 0; j < 12; j++) { const u = j / 12, [a, b, c, d] = [C[i - 1], C[i], C[i + 1], C[i + 2]], f = n => .5 * (2 * b[n] + (c[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * u * u + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * u ** 3); M.push([f(0), f(1)]); }
  M.push(P[P.length - 1]); M.forEach((p, i) => { p[0] += lac(i / (M.length - 1)); });
  const S_ = [0]; for (let i = 1; i < M.length; i++) S_.push(S_[i - 1] + Math.hypot(M[i][0] - M[i - 1][0], M[i][1] - M[i - 1][1]));
  const dai = S_[S_.length - 1], tai = s => { let i = 1; while (i < M.length - 1 && S_[i] < s) i++; const u = (s - S_[i - 1]) / (S_[i] - S_[i - 1] || 1), a = M[i - 1], b = M[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2]; };
  const n = Math.max(4, Math.round(dai / (w * .64))), rong = k => w * (1 - .34 * k);
  for (let i = 0; i < n; i++) { const k = i / n, d = i % 2 ? 1 : -1, W_ = rong(k), h = dai / n; const [x, y, a] = tai(k * dai);
    g.save(); g.translate(x, y); g.rotate(a); g.scale(d, 1);
    g.beginPath(); g.moveTo(-W_ * .5, -h * .35); g.bezierCurveTo(W_ * .3, -h * .75, W_ * 1.12, -h * .3, W_ * .98, h * .5); g.bezierCurveTo(W_ * .9, h * 1.15, W_ * .1, h * 1.5, -W_ * .62, h * 1.62); g.bezierCurveTo(-W_ * .3, h * .9, -W_ * .3, h * .3, -W_ * .5, -h * .35); g.closePath();
    g.fillStyle = lg(g, W_, -h * .4, -W_ * .5, h * 1.4, [sang(mau, .2), mau, toi(mau, .34)]); g.fill(); St(g, 3.2, e);
    curve(g, W_ * .1, -h * .1, W_ * .72, h * .1, W_ * .3, h * .9, 2.2, rgba(e, .5)); curve(g, W_ * .4, -h * .16, W_ * .84, h * .02, W_ * .72, h * .56, 2.8, rgba(sang(mau, .5), .5));
    g.restore(); }
  const [x, y, a] = tai(dai), W_ = rong(1) * 1.2; g.save(); g.translate(x, y); g.rotate(a * .7);
  lock(g, [-W_ * .5, W_ * .5, -W_ * 1.05, W_ * 1.5, -W_ * .42, W_ * 2.5, -W_ * .3, W_ * 2.15, -W_ * .06, W_ * 2.75, W_ * .12, W_ * 2.2, W_ * .42, W_ * 2.4, W_ * .95, W_ * 1.4, W_ * .5, W_ * .5, 0, W_ * .3, -W_ * .5, W_ * .5], lg(g, 0, 0, 0, W_ * 2.6, [mau, toi(mau, .3)]), e);
  curve(g, -W_ * .16, W_ * .9, -W_ * .34, W_ * 1.5, -W_ * .2, W_ * 2.0, 2.2, rgba(e, .6)); curve(g, W_ * .18, W_ * .9, W_ * .36, W_ * 1.4, W_ * .18, W_ * 1.9, 2.2, rgba(sang(mau, .45), .5));
  R(g, -W_ * .72, W_ * .12, W_ * 1.44, W_ * .56, W_ * .26, tie); St(g, 3, toi(tie, .5)); g.restore();
}
// hai bim vat truoc vai, toa do tam dau. vaiX = cho bim nam tren nguc, day = y dau duoi (don vi r); ben khuat xich vao trong khi quay dau
function haiBim(g, r, K, mau, tie, { vaiX = .4, day = 2.1, dx = 0, lac } = {}) {
  for (const sd of [-1, 1].sort((a, b) => K.gan(a) - K.gan(b))) { const X = k => sd * vaiX * k * r + dx;
    veBim(g, [K.p(sd * r * .86, r * .3, 0), [K.p(sd * r * .68, r * .74, 0)[0], r * .74], [X(1.06), r * 1.16], [X(.84), r * lerp(1.16, day, .5)], [X(.92), r * day]], r * .17, mau, tie, lac); }
}
// dung dua: duoi tre sau goc, manh dan ve duoi; di bo thi lac theo nhip buoc
function lacBim(ch, r, st) { const t = st.t || 0; return k => k * k * r * ((st.sway || 0) / r + noise(t * 1.1 + ch.seed * 7 - k * .5, 3) * .09 + (st.walk != null ? Math.sin(st.walk * TAU - k * 1.1) * .09 : 0)); }
const TOC = {
  // nu: hai bim tet dai vat truoc vai. drawBody ve bim (bimFn) truoc dau nen goc nam duoi toc; de len tay buong, nam duoi tay dua vao nguc
  bimDoi: {
    bim(g, ch, o) { const D = ch.D, r = D.r, K = khoiDau(r, o.turn, o.st.nod || 0);
      g.save(); g.translate(o.turn * LECH_DAU + (o.st.headDx || 0), D.hy + (o.sy - D.sy)); if (ch.dang) g.scale(ch.dang[0], ch.dang[1]);
      haiBim(g, r, K, ch.hair, ch.tie || '#e8b63c', { vaiX: D.sw * .43 / r - .1, day: (D.hy2 - D.hy) / r - .72, dx: o.turn * D.sw * .1, lac: lacBim(ch, r, o.st) }); g.restore(); },
    lung(g, ch, r, sway, h, e) { const D = ch.D, day = (D.hy2 - D.hy) / r - .72; for (const sd of [-1, 1]) veBim(g, [[sd * r * .5, r * .5], [sd * r * .46, r * 1.0], [sd * r * .4, r * day]], r * .17, ch.hair, ch.tie || '#e8b63c', k => k * k * sway); },
    sau(g, ch, r, sway, K, h, e) { TOC.buocThap.sau(g, ch, r, sway, K, h, e); },
    truoc(g, ch, r, K, h, e) { TOC.tet.truoc(g, ch, r, K, h, e); } },
  // nam chai re ngoi lech, mai vuot sang mot ben
  reNgoi: { truoc(g, ch, r, K, h, e) {
    const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(1.02, -.06, .88, -.34); Q(.8, -.56, .58, -.5); Q(.2, -.3, -.3, -.36); Q(-.06, -.46, -.02, -.56); Q(-.34, -.54, -.5, -.66); Q(-.56, -.46, -.84, -.34); g.quadraticCurveTo(...q(-.98, -.12), ...tai(-1)); }, { cao: 1.14 });
    curve(g, ...v.q(.46, -.52), ...v.q(.36, -.86), v.lui + r * .3, v.top + 8, 4.5, rgba(e, .8));
    for (const k of [0, 1, 2]) curve(g, ...v.q(.3 - k * .22, -.9 + k * .03), ...v.q(-.24 - k * .2, -.84 + k * .08), ...v.q(-.62 - k * .1, -.5 + k * .08), 3, rgba(e, .42));
    bongToc(g, ch, r); } },
  // dau cua, hui cua: toc sat, chan toc cao
  cua: { truoc(g, ch, r, K, h, e) {
    const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(1.0, -.12, .84, -.38); Q(.76, -.62, .5, -.64); Q(0, -.72, -.5, -.64); Q(-.76, -.62, -.84, -.38); g.quadraticCurveTo(...q(-1.0, -.12), ...tai(-1)); }, { cao: 1.07, gay: .5 });
    g.save(); g.beginPath(); g.ellipse(0, -r * .2, r * .94, r * .82, 0, 0, TAU); g.clip(); g.globalAlpha = .4; for (let i = 0; i < 34; i++) { const a = -1 + 2 * hash(i + 3), b = hash(i + 61); const p = v.q(a * .62 * Math.sqrt(1 - b * .4), -.76 - b * .18); line(g, [p, [p[0] + a * 4, p[1] - 5]], 2.2, sang(ch.hair, .28)); } g.restore(); } },
  // toc gao dua: mai bang tron, phu nua tai
  gaoDua: { truoc(g, ch, r, K, h, e) {
    const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(1.06, -.2, .9, -.3); Q(.5, -.4, .26, -.32); g.lineTo(...q(.2, -.42)); g.lineTo(...q(.12, -.31)); Q(-.4, -.34, -.9, -.3); g.quadraticCurveTo(...q(-1.06, -.2), ...tai(-1)); }, { cao: 1.12, gay: .5 });
    for (const x of [-.56, -.2, .48]) curve(g, ...v.q(x * .5, -.86), ...v.q(x * .9, -.62), ...v.q(x, -.38), 3, rgba(e, .4));
    bongToc(g, ch, r); } },
  // be trai nho: dau lam nham, chom toc truoc tran
  chom: { lungThay: true, lung(g, ch, r, sway, h, e) { g.save(); headPath(g, r * .98, 0, ch.cam || 0); g.clip(); g.globalAlpha = .24; E(g, 0, -r * .42, r * 1.1, r * .8, ch.hair); g.restore(); curve(g, -r * .16, -r * .99, -r * .02, -r * 1.14, r * .18, -r * 1.02, 7, ch.hair); },
    truoc(g, ch, r, K, h, e) {
    g.save(); headPath(g, r * .99, K.T, ch.cam || 0); g.clip();
    const v = vomToc(g, ch, r, K, rgba(ch.hair, .26), null, (Q, q, tai) => { Q(.98, -.3, .8, -.54); Q(.4, -.74, 0, -.74); Q(-.4, -.74, -.8, -.54); g.quadraticCurveTo(...q(-.98, -.3), ...tai(-1)); }, { cao: 1.14, gay: .3 });
    g.restore();
    const [x, y] = v.q(0, -.8);
    g.beginPath(); g.moveTo(x - r * .34, y - r * .08); g.bezierCurveTo(x - r * .3, y - r * .36, x + r * .26, y - r * .42, x + r * .34, y - r * .1);
    g.quadraticCurveTo(x + r * .2, y - r * .02, x + r * .22, y + r * .16); g.quadraticCurveTo(x + r * .08, y + r * .04, x + r * .03, y + r * .24); g.quadraticCurveTo(x - r * .06, y + r * .04, x - r * .14, y + r * .15); g.quadraticCurveTo(x - r * .16, y - r * .02, x - r * .34, y - r * .08); g.closePath(); g.fillStyle = h; g.fill(); St(g, 3.5, e);
    for (const k of [-.14, .04, .18]) curve(g, x + k * r * .4, y - r * .3, x + k * r, y - r * .14, x + k * r * .9, y + r * .06, 2.6, rgba(sang(ch.hair, .4), .5));
  } },
  // nu: re ngoi giua, buoc thap vat qua vai
  buocThap: {
    lung(g, ch, r, sway, h, e) { duoiThap(g, r, h, e, sway, ch.tie || '#e8884a', .001); },
    sau(g, ch, r, sway, K, h, e) { lock(g, [-r * 1.06, -r * .3, -r * 1.2, r * .6, -r * .5, r * .86, 0, r * .9, r * .5, r * .86, r * 1.2, r * .6, r * 1.06, -r * .3, 0, -r * 1.7, -r * 1.06, -r * .3], h, e); },
    truoc(g, ch, r, K, h, e) { maiGiua(g, ch, r, K, h, e); locMai(g, r, K, h, e, .97, .5); bongToc(g, ch, r); } },
  // nu: toc dai thang xoa sau lung, mai thua
  xoaDai: {
    than(g, ch, o) { if (o.back) return; const r = ch.D.r, K = khoiDau(r, clamp(o.st.face || 0, -1, 1)), h = hairGrad(g, ch, r), e = toi(ch.hair, .55), sway = (o.st.sway || 0) + noise(o.st.t * 1.1 + ch.seed * 7, 3) * r * .03;
      g.save(); g.translate(0, o.hipY); g.rotate(o.lean); g.translate(clamp(o.st.face || 0, -1, 1) * LECH_DAU - K.T * r * .1, -o.hipY + ch.D.hy + (o.sy - ch.D.sy));
      lock(g, [-r * 1.06, -r * .3, -r * 1.22, r * .6, -r * 1.04 + sway, r * 1.34, -r * .98 + sway, r * 1.66, -r * .8 + sway, r * 1.46, -r * .62 + sway, r * 1.74, -r * .4, r * 1.4, 0, r * 1.2, r * .4, r * 1.4, r * .62 + sway, r * 1.74, r * .8 + sway, r * 1.46, r * .98 + sway, r * 1.66, r * 1.04 + sway, r * 1.34, r * 1.22, r * .6, r * 1.06, -r * .3, 0, -r * 1.7, -r * 1.06, -r * .3], h, e);
      for (const sd of [-1, 1]) curve(g, sd * r * .96, r * .4, sd * r * .98, r * 1.0, sd * r * .82 + sway, r * 1.44, 3, rgba(sang(ch.hair, .35), .4));
      g.restore(); },
    lung(g, ch, r, sway, h, e) { lock(g, [-r * 1.05, -r * .2, -r * 1.2, r * .7, -r * 1.02 + sway, r * 1.62, -r * .72 + sway, r * 1.46, -r * .46 + sway, r * 1.78, -r * .2 + sway, r * 1.54, 0 + sway, r * 1.8, r * .24 + sway, r * 1.54, r * .5 + sway, r * 1.76, r * .76 + sway, r * 1.46, r * 1.02 + sway, r * 1.62, r * 1.2, r * .7, r * 1.05, -r * .2, 0, r * .3, -r * 1.05, -r * .2], h, e); for (const x of [-.6, -.22, .2, .58]) curve(g, x * r * .5, -r * .7, x * r * 1.2, r * .4, x * r + sway, r * 1.44, 3, rgba(sang(ch.hair, .35), .35)); },
    sau(g, ch, r, sway, K, h, e) { lock(g, [-r * 1.04, -r * .3, -r * 1.14, r * .46, -r * .72, r * .86, 0, r * .8, r * .72, r * .86, r * 1.14, r * .46, r * 1.04, -r * .3, 0, -r * 1.7, -r * 1.04, -r * .3], h, e); },
    truoc(g, ch, r, K, h, e) {
      const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(.98, -.1, .84, -.34); Q(.66, -.56, .3, -.6); Q(.2, -.34, -.14, -.22); Q(-.1, -.34, -.2, -.42); Q(-.4, -.24, -.66, -.2); Q(-.6, -.34, -.66, -.46); Q(-.8, -.3, -.88, -.18); g.quadraticCurveTo(...q(-.98, -.04), ...tai(-1)); }, { gay: .8 });
      curve(g, ...v.q(.32, -.6), ...v.q(.3, -.86), v.lui + r * .2, v.top + 8, 3.5, rgba(e, .7));
      locMai(g, r, K, h, e, .97, .66); bongToc(g, ch, r); } },
  // nu: toc bui sau gay, ngoi giua (me, co, ba)
  buiThap: {
    lung(g, ch, r, sway, h, e) { E(g, 0, r * .56, r * .52, r * .42, h); St(g, 4.5, e); curve(g, -r * .34, r * .46, 0, r * .22, r * .34, r * .5, 3.5, rgba(e, .7)); curve(g, -r * .3, r * .7, r * .04, r * .9, r * .32, r * .6, 3.5, rgba(e, .7)); curve(g, -r * .14, r * .56, r * .04, r * .46, r * .14, r * .62, 3.5, rgba(e, .6)); curve(g, -r * .2, r * .36, 0, r * .28, r * .2, r * .36, 3.5, rgba(sang(ch.hair, .4), .5)); },
    sau(g, ch, r, sway, K, h, e) { const x = -K.T * r * .5; E(g, x + r * .62, r * .5, r * .42, r * .36, h); St(g, 4, e); E(g, x - r * .62, r * .5, r * .42, r * .36, h); St(g, 4, e); curve(g, x + r * .5, r * .36, x + r * .9, r * .46, x + r * .66, r * .74, 3.5, rgba(e, .65)); curve(g, x - r * .5, r * .36, x - r * .9, r * .46, x - r * .66, r * .74, 3.5, rgba(e, .65)); },
    truoc(g, ch, r, K, h, e) { maiGiua(g, ch, r, K, h, e); bongToc(g, ch, r); } },
  // nu trung nien: toc uon ngan
  uon: {
    lungThay: true, lung(g, ch, r, sway, h, e) { khoiSong(g, r, [[-.6, -.92], [-1.1, -.56], [-1.26, -.04], [-1.24, .46], [-1.0, .84], [-.5, .98], [0, .9], [.5, .98], [1.0, .84], [1.24, .46], [1.26, -.04], [1.1, -.56], [.6, -.92], [0, -1.08]], h, e, .14); for (const [x, y, a] of [[-.6, -.5, 0], [0, -.66, 1], [.6, -.46, 2], [-.86, .1, 3], [-.28, -.08, 2], [.34, -.02, 0], [.9, .2, 1], [-.56, .52, 1], [.06, .48, 3], [.62, .6, 2]]) { g.beginPath(); g.arc(x * r, y * r, r * .13, a * 1.5, a * 1.5 + 3.4); St(g, 3.5, rgba(e, .65)); g.beginPath(); g.arc(x * r - 2, y * r - 5, r * .09, 3.6, 5.2); St(g, 3, rgba(sang(ch.hair, .45), .5)); } },
    sau(g, ch, r, sway, K, h, e) { khoiSong(g, r, [[-.6, -.92], [-1.1, -.56], [-1.26, -.04], [-1.24, .46], [-1.0, .84], [-.56, .94], [0, .82], [.56, .94], [1.0, .84], [1.24, .46], [1.26, -.04], [1.1, -.56], [.6, -.92], [0, -1.04]], h, e); },
    truoc(g, ch, r, K, h, e) {
      const q = (x, y) => K.p(x * r, y * r);
      const P0 = [[-1.06, -.02], [-1.1, -.5], [-.86, -.9], [-.46, -1.12], [0, -1.18], [.46, -1.12], [.86, -.9], [1.1, -.5], [1.06, -.02], [.92, -.3], [.62, -.42], [.36, -.62], [.02, -.54], [-.28, -.44], [-.6, -.46], [-.9, -.3]];
      khoiSong(g, r, P0.map(([x, y]) => { const p = q(x, y); return [p[0] / r, p[1] / r]; }), h, e, .1);
      for (const [x, y, a] of [[-.66, -.7, 0], [-.3, -.9, 1], [.16, -.92, 2], [.58, -.76, 3], [-.1, -.72, 1], [.86, -.46, 2], [-.9, -.42, 0], [.3, -.74, 0]]) { const [px, py] = q(x, y); g.beginPath(); g.arc(px, py, r * .1, a * 1.3, a * 1.3 + 3.4); St(g, 3, rgba(e, .6)); g.beginPath(); g.arc(px - 2, py - 4, r * .07, 3.6, 5.3); St(g, 3, rgba(sang(ch.hair, .45), .6)); }
    } },
  // nu thieu nien: tet mot bim vat vai
  tet: {
    lung(g, ch, r, sway, h, e) { const x = sway * .4; for (let i = 0; i < 6; i++) { const y = r * (.52 + i * .19), w = r * (.25 - i * .018); for (const sd of [-1, 1]) { E(g, x * i / 5 + sd * w * .42, y + (sd > 0 ? r * .06 : 0), w * .72, r * .14, h); St(g, 3.5, e); } } E(g, x, r * 1.68, r * .13, r * .09, ch.tie || '#d8342c'); St(g, 3.5, toi(ch.tie || '#d8342c', .5)); lock(g, [x - r * .1, r * 1.73, x - r * .14, r * 1.95, x, r * 2.02, x + r * .14, r * 1.95, x + r * .1, r * 1.73], h, e); },
    sau(g, ch, r, sway, K, h, e) { TOC.buocThap.sau(g, ch, r, sway, K, h, e); },
    truoc(g, ch, r, K, h, e) {
      vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(.94, -.12, .84, -.34); Q(.6, -.28, .34, -.5); Q(.2, -.26, -.2, -.24); Q(-.1, -.34, -.14, -.44); Q(-.5, -.18, -.84, -.24); g.quadraticCurveTo(...q(-.94, -.06), ...tai(-1)); }, { gay: .7 });
      locMai(g, r, K, h, e, .98, .46); bongToc(g, ch, r); } },
};

// ---------- bo do ----------
const hoaTiet = (g, ch, x, y, c, k = 1) => { for (let i = 0; i < 5; i++) E(g, x + Math.cos(i * 1.256) * 6 * k, y + Math.sin(i * 1.256) * 6 * k, 4.6 * k, 4.6 * k, rgba(c, .85)); E(g, x, y, 3 * k, 3 * k, '#ffd24a'); };
const cucAo = (g, x, y0, y1, n, mau) => { for (let i = 0; i < n; i++) { const y = lerp(y0, y1, i / Math.max(1, n - 1)); E(g, x, y, 4.6, 4.6, mau); St(g, 2, rgba('#3b2140', .45)); } };
function quanHoa(g, ch, P, i) { const [a, b, c] = P, n = 6, r = rng(ch.seed + 20 + i); for (let k = 1; k < n; k++) { const p = qpt(a, b, c, k / n); hoaTiet(g, ch, p[0] + (r() - .5) * ch.D.lw * .5, p[1] + (r() - .5) * 8, ch.hoaMau || '#fff3f6', .55); } }
function chanVay(dai, mau) { return Object.assign((g, ch, o) => {
  const D = ch.D, y0 = o.hipY - 14, y1 = Math.min(-16, o.hipY + -D.hy2 * dai + (o.sit > .5 ? -20 : 0)), w0 = D.hw * .5, w1 = D.hw * (.62 + dai * .12), c = mau || ch.pants;
  g.beginPath(); g.moveTo(-w0, y0); g.quadraticCurveTo(-w1 * .9, (y0 + y1) / 2, -w1, y1); g.quadraticCurveTo(0, y1 + 16, w1, y1); g.quadraticCurveTo(w1 * .9, (y0 + y1) / 2, w0, y0); g.closePath();
  g.fillStyle = lg(g, -w1, y0, w1, y1, [sang(c, .14), c, toi(c, .3)]); g.fill(); St(g, 4.5, toi(c, .5));
  for (const k of [-.55, -.18, .2, .56]) curve(g, k * w0, y0 + 16, k * w1 * .95, (y0 + y1) / 2, k * w1 * 1.04, y1 + 6, 3, rgba(toi(c, .55), .55));
}, { dai, mau }); } // dai, mau: nghieng.js doc de ve vay cung co
function coBeTron(g, o, mau, vien) { for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(o.dx, o.sy + 2); g.quadraticCurveTo(o.dx + sd * o.sw * .1, o.sy + 28, o.dx + sd * o.sw * .3, o.sy + 4); g.quadraticCurveTo(o.dx + sd * o.sw * .28, o.sy - 14, o.dx + sd * o.sw * .18, o.sy - 16); g.closePath(); g.fillStyle = mau; g.fill(); St(g, 3.5, vien); } }
function coBe(g, o, mau, vien) { for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(o.dx + sd * 2, o.sy + 4); g.lineTo(o.dx + sd * o.sw * .2, o.sy - 16); g.lineTo(o.dx + sd * o.sw * .36, o.sy + 2); g.lineTo(o.dx + sd * o.sw * .24, o.sy + 24); g.closePath(); g.fillStyle = mau; g.fill(); St(g, 3.5, vien); } }
function daiLung(g, o, ch, mau) { const y = o.hy - 6; g.beginPath(); g.moveTo(-o.bw, y); g.quadraticCurveTo(0, y + 12, o.bw, y); g.lineTo(o.bw, y + 20); g.quadraticCurveTo(0, y + 32, -o.bw, y + 20); g.closePath(); g.fillStyle = mau; g.fill(); St(g, 3.5, toi(mau, .5)); R(g, o.dx - 12, y + 6, 24, 22, 5, '#d9b86a'); St(g, 3, '#7c5a34'); }

const BO_DO = {
  // ba ba: ao xe ta co hai tui, quan ong rong
  'ba-ba': { shirtType: 'baba', tayDai: true, ongRong: true },
  // do bo mac nha: ao va quan cung vai in hoa
  'do-bo': { shirtType: 'tee', tayDai: false, tayGon: true, pattern: 'hoa', quanFn: quanHoa, aoFn(g, ch, o) { if (o.back) return; coBeTron(g, o, sang(ch.shirt, .5), toi(ch.shirt, .5)); cucAo(g, o.dx, o.sy + 36, o.hy - 6, 4, sang(ch.shirt, .7)); } },
  'thun-dui': { shirtType: 'tee', tayGon: true, shorts: true },
  'so-mi': { shirtType: 'somi', tayDai: true, aoFn(g, ch, o) { if (o.back) { curve(g, -o.sw * .24, o.sy - 8, 0, o.sy + 4, o.sw * .24, o.sy - 8, 5, o.e); return; } line(g, [[o.dx, o.sy + 8], [o.dx, o.bot]], 3.5, rgba(o.e, .7)); cucAo(g, o.dx + 8, o.sy + 30, o.hy - 24, 3, '#f6f1e6'); coBe(g, o, sang(ch.shirt, .24), o.e); R(g, o.dx + o.sw * .1, o.sy + 40, o.sw * .2, 30, 4, null); St(g, 3, rgba(o.e, .7)); daiLung(g, o, ch, '#4a3128'); } },
  // dong phuc hoc sinh: so mi trang ngan tay, khan quang do, quan xanh (nu: chan vay)
  'dong-phuc': { shirtType: 'somi', khanQuang: true, tayDai: false, tayGon: true, shirt: '#f4f4f8', pants: '#2c3a6b', aoFn(g, ch, o) {
    if (o.back) { g.beginPath(); g.moveTo(-o.sw * .34, o.sy - 12); g.lineTo(0, o.sy + 40); g.lineTo(o.sw * .34, o.sy - 12); g.closePath(); g.fillStyle = '#d8342c'; g.fill(); St(g, 3.5, '#8a1c1c'); return; }
    line(g, [[o.dx, o.sy + 46], [o.dx, o.bot]], 3, rgba(o.e, .5)); cucAo(g, o.dx + 8, o.sy + 62, o.hy - 14, 2, '#dfe2ee'); coBe(g, o, '#ffffff', rgba(o.e, .9));
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(o.dx + sd * o.sw * .23, o.sy - 10); g.lineTo(o.dx + sd * 3, o.sy + 24); g.lineTo(o.dx + sd * 24, o.sy + 58); g.lineTo(o.dx + sd * 9, o.sy + 62); g.lineTo(o.dx - sd * 7, o.sy + 24); g.closePath(); g.fillStyle = sd < 0 ? '#e23c30' : '#c92f28'; g.fill(); St(g, 3, '#8a1c1c'); }
    E(g, o.dx, o.sy + 24, 11, 9, '#e8473a'); St(g, 3, '#8a1c1c'); } },
  // ao dai: than om, ta dai xe hong, quan ong rong
  'ao-dai': { shirtType: 'aodai', tayDai: true, pants: '#f6f2ee', ongRong: true, aoPath(g, ch, sy, hy, sw, hw) {
    const bot = Math.min(-34, hy + (-ch.D.hy2) * .62), eo = hw * .34;
    g.beginPath(); g.moveTo(-sw * .24, sy - 20); g.quadraticCurveTo(-sw * .56, sy - 10, -sw * .52, sy + 24); g.bezierCurveTo(-sw * .46, sy + 56, -eo, hy - 50, -eo, hy - 26); g.quadraticCurveTo(-eo, hy - 8, -hw * .42, hy + 8); g.quadraticCurveTo(-hw * .27, (hy + bot) / 2, -hw * .31, bot);
    g.quadraticCurveTo(0, bot + 14, hw * .31, bot); g.quadraticCurveTo(hw * .27, (hy + bot) / 2, hw * .42, hy + 8); g.quadraticCurveTo(eo, hy - 8, eo, hy - 26); g.bezierCurveTo(eo, hy - 50, sw * .46, sy + 56, sw * .52, sy + 24); g.quadraticCurveTo(sw * .56, sy - 10, sw * .24, sy - 20); g.closePath(); return [bot, hw]; },
    aoFn(g, ch, o) { R(g, o.dx - o.sw * .2, o.sy - 22, o.sw * .4, 20, 8, ch.shirt); St(g, 3.5, o.e); if (!o.back) { curve(g, o.dx, o.sy - 4, o.dx + o.sw * .2, o.sy + 6, o.sw * .4, o.sy + 40, 3.5, rgba(o.e, .8)); cucAo(g, o.dx + o.sw * .1, o.sy + 2, o.sy + 12, 2, sang(ch.shirt, .6)); }
      for (const sd of [-1, 1]) { curve(g, sd * o.hw * .38, o.hy + 4, sd * o.hw * .2, o.hy + 26, sd * o.hw * .24, o.bot, 3, rgba(o.e, .5)); } curve(g, o.dx - 4, o.hy - 8, o.dx - 12, (o.hy + o.bot) / 2, o.dx - 6, o.bot, 3, rgba(o.e, .35)); } },
  // tu than (Bac Bo): yem, ao nau khoac ngoai buoc vat, vay den, bao luc
  'tu-than': { shirtType: 'tuthan', tayDai: true, shirt: '#7a4a34', pants: '#2a2330', shorts: true, chanFn: chanVay(.8, '#2a2330'), aoNgoai(g, ch, o) {
    if (o.back) return; const y = o.hy - 8, d = o.dx;
    g.beginPath(); g.moveTo(d - o.sw * .26, o.sy - 14); g.lineTo(d + o.sw * .26, o.sy - 14); g.quadraticCurveTo(d + o.sw * .14, o.sy + 40, d + o.sw * .06, y); g.lineTo(d - o.sw * .06, y); g.quadraticCurveTo(d - o.sw * .14, o.sy + 40, d - o.sw * .26, o.sy - 14); g.closePath(); g.fillStyle = ch.yem || '#d8463f'; g.fill(); St(g, 3.5, toi(ch.yem || '#d8463f', .5));
    curve(g, d - o.sw * .2, o.sy - 10, d, o.sy + 14, d + o.sw * .2, o.sy - 10, 6, toi(ch.yem || '#d8463f', .25));
    R(g, -o.bw * .5, y - 4, o.bw, 24, 8, '#3f8a5a'); St(g, 3.5, '#1f4a30');
    for (const [sd, c] of [[-1, '#e9b23c'], [1, '#d85a7a']]) { g.beginPath(); g.moveTo(d + sd * 4, y + 12); g.quadraticCurveTo(d + sd * 30, y + 50, d + sd * 20, y + 96); g.lineTo(d + sd * 40, y + 90); g.quadraticCurveTo(d + sd * 46, y + 44, d + sd * 18, y + 10); g.closePath(); g.fillStyle = c; g.fill(); St(g, 3, toi(c, .45)); } } },
  // ao len khoac ngoai (nguoi gia)
  'ao-len': { shirtType: 'len', tayDai: true, aoFn(g, ch, o) { for (let x = -o.bw; x < o.bw; x += 17) line(g, [[x + o.dx, o.sy + 20], [x * 1.08 + o.dx, o.hy + 14]], 3, rgba(toi(ch.shirt, .5), .28)); R(g, -o.bw, o.hy - 4, o.bw * 2, 22, 0, toi(ch.shirt, .16));
    if (o.back) return; g.beginPath(); g.moveTo(o.dx - o.sw * .2, o.sy - 18); g.lineTo(o.dx, o.sy + 46); g.lineTo(o.dx + o.sw * .2, o.sy - 18); g.closePath(); g.fillStyle = ch.aoTrong || '#f1e6d2'; g.fill(); line(g, [[o.dx - o.sw * .22, o.sy - 16], [o.dx, o.sy + 48], [o.dx + o.sw * .22, o.sy - 16]], 10, toi(ch.shirt, .22)); line(g, [[o.dx, o.sy + 48], [o.dx, o.bot]], 3.5, rgba(o.e, .8)); cucAo(g, o.dx + 10, o.sy + 62, o.hy - 18, 3, '#e9d9b8'); } },
  // ao ba lo (may o) va quan dui: ong o nha
  'ba-lo': { shirtType: 'tank', tayDai: false, khongTay: true, shirt: '#f3f1ea', shorts: true, aoFn(g, ch, o) {
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * o.sw * .6, o.sy - 26); g.lineTo(sd * o.sw * .34, o.sy - 20); g.quadraticCurveTo(sd * o.sw * .26, o.sy + 36, sd * o.sw * .6, o.sy + 50); g.closePath(); g.fillStyle = ch.skin; g.fill(); St(g, 4, rgba(o.e, .8)); }
    curve(g, o.dx - o.sw * .22, o.sy - 18, o.dx, o.sy + (o.back ? 6 : 34), o.dx + o.sw * .22, o.sy - 18, 6, rgba(o.e, .6)); g.beginPath(); g.moveTo(o.dx - o.sw * .21, o.sy - 19); g.quadraticCurveTo(o.dx, o.sy + (o.back ? 2 : 28), o.dx + o.sw * .21, o.sy - 19); g.closePath(); g.fillStyle = ch.skin; g.fill();
    for (let x = -o.bw * .4; x <= o.bw * .4; x += 13) line(g, [[x, o.sy + 50], [x, o.hy + 6]], 2, rgba(o.e, .18)); } },
  'khoac': { shirtType: 'jacket', tayDai: true },
  'vay': { shirtType: 'dress' },
  // ao thun ngan tay, chan vay xep li
  'ao-vay': { shirtType: 'tee', tayDai: false, tayGon: true, shorts: true, chanFn: chanVay(.5), aoFn(g, ch, o) { if (!o.back) coBeTron(g, o, '#fff6f0', toi(ch.shirt, .4)); } },
  'ao-mua': { shirtType: 'raincoat', tayDai: true },
};

// ---------- phu kien ----------
function khanRanVai(g, ch, o) { // khan ran quang co, hai dau buong truoc nguc
  const d = o.dx || 0, w = o.sw;
  const o_vuong = (path, x0, y0, x1, y1) => { g.save(); path(); g.fillStyle = '#efeae2'; g.fill(); g.clip(); const c = rgba(ch.khanMau || '#33405f', .62); for (let x = x0; x < x1; x += 15) R(g, x, y0, 7, y1 - y0, 0, c); for (let y = y0; y < y1; y += 15) R(g, x0, y, x1 - x0, 7, 0, c); g.restore(); path(); St(g, 3.5, '#4a4760'); };
  for (const [sd, dai] of [[-1, 98], [1, 80]]) o_vuong(() => { g.beginPath(); g.moveTo(d + sd * w * .28, o.sy - 12); g.quadraticCurveTo(d + sd * w * .36, o.sy + 30, d + sd * w * .28, o.sy + dai); g.lineTo(d + sd * w * .08, o.sy + dai - 4); g.quadraticCurveTo(d + sd * w * .12, o.sy + 30, d + sd * w * .08, o.sy - 2); g.closePath(); }, d - w * .5, o.sy - 20, d + w * .5, o.sy + dai + 4);
  for (const [sd, dai] of [[-1, 98], [1, 80]]) for (let i = 0; i < 4; i++) { const x = d + sd * w * (.1 + i * .056); line(g, [[x, o.sy + dai - 3], [x + sd, o.sy + dai + 10]], 2.5, '#6a6478'); }
  o_vuong(() => { g.beginPath(); g.moveTo(d - w * .34, o.sy - 20); g.quadraticCurveTo(d, o.sy + 16, d + w * .34, o.sy - 20); g.quadraticCurveTo(d + w * .34, o.sy + 4, d, o.sy + 20); g.quadraticCurveTo(d - w * .34, o.sy + 4, d - w * .34, o.sy - 20); g.closePath(); }, d - w * .4, o.sy - 24, d + w * .4, o.sy + 24);
}
function khanDau(g, ch, r, K, o, kieu) { // khan bit dau: ran (soc o vuong, buoc sau), mo qua (den, chom nhon giua tran, buoc duoi cam), van (khan xep)
  const q = (x, y) => K.p(x * r, y * r), T = o.back ? 0 : K.T;
  if (kieu === 'van') { // khan xep: vanh day cuon nhieu nep, giua tran xep chu nhan
    const c = ch.khanMau || '#2b2438', e = toi(c, .55);
    const vanh = () => { g.beginPath(); g.moveTo(-r * 1.06, -r * .34); g.bezierCurveTo(-r * 1.2, -r * 1.2, -r * .6, -r * 1.3, 0, -r * 1.3); g.bezierCurveTo(r * .6, -r * 1.3, r * 1.2, -r * 1.2, r * 1.06, -r * .34); if (o.back) g.quadraticCurveTo(0, -r * .1, -r * 1.06, -r * .34); else { g.quadraticCurveTo(...q(.6, -.66), ...q(0, -.66)); g.quadraticCurveTo(...q(-.6, -.66), -r * 1.06, -r * .34); } g.closePath(); };
    vanh(); g.fillStyle = lg(g, -r, -r * 1.3, r, -r * .4, [sang(c, .2), c, toi(c, .3)]); g.fill(); g.save(); g.clip();
    for (let i = 0; i < 4; i++) { const y = -.74 - i * .14; if (o.back) curve(g, -r * 1.2, r * (y + .34), 0, r * (y - .1), r * 1.2, r * (y + .34), 3.5, rgba('#9b8cb4', .6)); else for (const sd of [-1, 1]) curve(g, sd * r * 1.2, r * (y + .34), ...q(sd * .6, y - .02), ...q(-sd * .1, y + .02 - .0), 3.5, rgba('#9b8cb4', .6)); }
    g.restore(); vanh(); St(g, 4.5, e); return; }
  if (kieu === 'moqua') {
    const c = ch.khanMau || '#2a2134', e = toi(c, .55);
    if (o.back) { g.beginPath(); g.moveTo(-r * 1.12, r * .5); g.bezierCurveTo(-r * 1.3, -r * 1.0, -r * .6, -r * 1.2, 0, -r * 1.2); g.bezierCurveTo(r * .6, -r * 1.2, r * 1.3, -r * 1.0, r * 1.12, r * .5); g.quadraticCurveTo(r * .5, r * .9, 0, r * 1.14); g.quadraticCurveTo(-r * .5, r * .9, -r * 1.12, r * .5); g.closePath(); g.fillStyle = lg(g, -r, -r, r, r, [sang(c, .14), c, toi(c, .2)]); g.fill(); St(g, 4.5, e); curve(g, -r * .5, -r * .7, 0, 0, 0, r * .96, 3, rgba('#8a7c9c', .45)); return; }
    g.beginPath(); g.moveTo(-r * .2, r * 1.02); g.bezierCurveTo(-r * .9, r * .86, -r * 1.2, r * .4, -r * 1.17, -r * .2); g.bezierCurveTo(-r * 1.16, -r * .98, -r * .6, -r * 1.21, 0, -r * 1.21); g.bezierCurveTo(r * .6, -r * 1.21, r * 1.16, -r * .98, r * 1.17, -r * .2); g.bezierCurveTo(r * 1.2, r * .4, r * .9, r * .86, r * .2, r * 1.02);
    g.bezierCurveTo(r * (.74 + .1 * T), r * .74, r * (.98 + .02 * T), r * .3, r * (.93 + .03 * T), -r * .14); g.quadraticCurveTo(...q(.74, -.6), ...q(.16, -.7)); g.lineTo(...q(0, -.45)); g.lineTo(...q(-.16, -.7)); g.quadraticCurveTo(...q(-.74, -.6), -r * (.93 - .03 * T), -r * .14); g.bezierCurveTo(-r * (.98 - .02 * T), r * .3, -r * (.74 - .1 * T), r * .74, -r * .2, r * 1.02); g.closePath();
    g.fillStyle = lg(g, -r, -r, r, r, [sang(c, .16), c, toi(c, .2)]); g.fill(); St(g, 4.5, e); for (const sd of [-1, 1]) curve(g, sd * r * .2, -r * 1.02, sd * r * .9, -r * .86, sd * r * 1.04, -r * .2, 3.5, rgba('#8a7c9c', .5));
    for (const sd of [-1, 1]) lock(g, [sd * r * .06, r * 1.0, sd * r * .34, r * 1.02, sd * r * .4, r * 1.3, sd * r * .26, r * 1.24, sd * r * .14, r * 1.34, sd * r * .06, r * 1.14, 0, r * 1.04], c, e); E(g, 0, r * 1.02, r * .13, r * .09, sang(c, .1)); St(g, 3.5, e); return; }
  // khan ran bit dau: mieng vai mem om dinh dau, gap mep truoc tran, hai dau buoc sau gay ben trai
  const c = '#efe9df', soc = rgba(ch.khanMau || '#33405f', .5), e = '#57526a';
  const than = () => { g.beginPath(); g.moveTo(-r * 1.1, -r * .12); g.bezierCurveTo(-r * 1.22, -r * .98, -r * .66, -r * 1.2, -r * .06, -r * 1.17); g.bezierCurveTo(r * .62, -r * 1.23, r * 1.18, -r * .96, r * 1.1, -r * .12); if (o.back) g.quadraticCurveTo(0, r * .34, -r * 1.1, -r * .12); else { g.quadraticCurveTo(...q(.62, -.62), ...q(-.02, -.6)); g.quadraticCurveTo(...q(-.62, -.6), -r * 1.1, -r * .12); } g.closePath(); };
  than(); g.fillStyle = c; g.fill(); g.save(); g.clip();
  for (let i = -8; i <= 8; i++) curve(g, i * r * .15 - r * .1, -r * 1.3, i * r * .19 + T * r * .14, -r * .72, i * r * .16 + r * .06, r * .3, r * .045, soc);
  for (let y = -1.14; y < .3; y += .16) curve(g, -r * 1.3, r * (y + .16), r * .1, r * (y - .12), r * 1.3, r * (y + .1), r * .045, soc);
  E(g, r * .5, -r * .5, r * .8, r * .6, rg(g, r * .5, -r * .5, 0, r * .8, [rgba('#4a3560', .2), rgba('#4a3560', 0)])); g.restore(); than(); St(g, 4.5, e);
  if (!o.back) { curve(g, -r * 1.06, -r * .26, ...q(-.06, -1.02), r * 1.06, -r * .3, 3.5, rgba(e, .7)); }
  curve(g, -r * .5, -r * 1.06, -r * .2, -r * .94, r * .26, -r * 1.05, 3, rgba(e, .55));
  const bx = o.back ? 0 : -r * 1.08, by = o.back ? r * .06 : -r * .12;
  for (const [dx, dy] of [[-.36, .52], [-.04, .66]]) { g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + r * (dx - .12), by + r * .14, bx + r * (dx - .1), by + r * dy); g.lineTo(bx + r * (dx + .2), by + r * (dy - .08)); g.quadraticCurveTo(bx + r * (dx + .2), by + r * .16, bx, by); g.fillStyle = c; g.fill(); g.save(); g.clip(); for (let k = 0; k < 6; k++) line(g, [[bx - r * .5, by + r * k * .14], [bx + r * .3, by + r * (k * .14 - .06)]], r * .04, soc); line(g, [[bx + r * dx * .5, by], [bx + r * (dx + .02), by + r * dy]], r * .045, soc); g.restore(); St(g, 3.5, e); }
  E(g, bx, by, r * .11, r * .1, c); St(g, 3.5, e);
}
function baLo(g, ch, o) { const D = ch.D, c = ch.baLoMau || '#e0574a', y0 = o.sy - 2, y1 = o.hipY - 2, w = D.sw * .66;
  R(g, -w, y0, w * 2, y1 - y0, 26, lg(g, -w, y0, w, y1, [sang(c, .2), c, toi(c, .32)])); St(g, 5, toi(c, .55));
  if (o.back) { R(g, -w * .7, y0 + (y1 - y0) * .48, w * 1.4, (y1 - y0) * .42, 14, toi(c, .12)); St(g, 3.5, toi(c, .55)); curve(g, -w * .5, y0 + 18, 0, y0 + 6, w * .5, y0 + 18, 5, toi(c, .45)); } }
function quaiBaLo(g, ch, o) { if (o.back) return; const c = ch.baLoMau || '#e0574a'; for (const sd of [-1, 1]) { const d = o.dx; curve(g, d + sd * o.sw * .34, o.sy - 18, d + sd * o.sw * .42, o.sy + 30, d + sd * o.sw * .34, o.hy - 6, 17, toi(c, .5)); curve(g, d + sd * o.sw * .34, o.sy - 18, d + sd * o.sw * .42, o.sy + 30, d + sd * o.sw * .34, o.hy - 6, 11, c); } }
const PHU_KIEN = {
  'non-la': { hat: 'nonla', quaiNon: true },
  'non-luoi-trai': { hat: 'cap' },
  'non-bao-hiem': { hat: 'helmet' },
  'kinh': { glasses: true },
  'khan-ran': { _ao(g, ch, o) { if (!o.back) khanRanVai(g, ch, o); else curve(g, -o.sw * .3, o.sy - 14, 0, o.sy + 4, o.sw * .3, o.sy - 14, 16, '#c9c6cf'); } },
  'khan-ran-dau': { hat: null, _dau(g, ch, r, K, o) { khanDau(g, ch, r, K, o, 'ran'); } },
  'khan-mo-qua': { hat: null, _dau(g, ch, r, K, o) { khanDau(g, ch, r, K, o, 'moqua'); } },
  'khan-van': { _dau(g, ch, r, K, o) { khanDau(g, ch, r, K, o, 'van'); } },
  'tai-beo': { _dau(g, ch, r, K) { const c = ch.beoMau || '#7d9160', e = toi(c, .55), d = K.T * r * .08;
    g.beginPath(); g.moveTo(-r * .94 + d, -r * .6); g.bezierCurveTo(-r * .9 + d, -r * 1.34, -r * .4 + d, -r * 1.4, d, -r * 1.34); g.bezierCurveTo(r * .46 + d, -r * 1.42, r * .9 + d, -r * 1.3, r * .94 + d, -r * .6); g.closePath(); g.fillStyle = lg(g, -r, -r * 1.3, r, -r * .5, [sang(c, .22), c, toi(c, .22)]); g.fill(); St(g, 4.5, e);
    g.beginPath(); g.moveTo(-r * .96 + d, -r * .74); g.bezierCurveTo(-r * 1.22, -r * .68, -r * 1.34, -r * .42, -r * 1.42, -r * .12); g.quadraticCurveTo(-r * 1.18, -r * .22, -r * .98, -r * .36); g.quadraticCurveTo(-r * .72, -r * .46, -r * .46 + d, -r * .5); g.quadraticCurveTo(-r * .2 + d, -r * .64, d, -r * .52); g.quadraticCurveTo(r * .24 + d, -r * .42, r * .5 + d, -r * .52); g.quadraticCurveTo(r * .74, -r * .48, r * .98, -r * .36); g.quadraticCurveTo(r * 1.18, -r * .22, r * 1.42, -r * .12); g.bezierCurveTo(r * 1.34, -r * .42, r * 1.22, -r * .68, r * .96 + d, -r * .74); g.quadraticCurveTo(d, -r * .9, -r * .96 + d, -r * .74); g.closePath(); g.fillStyle = lg(g, 0, -r * .9, 0, -r * .2, [c, toi(c, .12)]); g.fill(); St(g, 4.5, e);
    curve(g, -r * 1.14, -r * .42, d, -r * .84, r * 1.14, -r * .42, 2.5, rgba(sang(c, .5), .55)); curve(g, -r * .9 + d, -r * .78, d, -r * .92, r * .9 + d, -r * .78, 7, toi(c, .2)); } },
  'no-toc': { _dau(g, ch, r, K, o) { if (o.back) return; const [x, y] = K.p(r * .62, -r * .76), c = ch.tie || '#ff5f74'; g.save(); g.translate(x, y); g.rotate(.4); for (const sd of [-1, 1]) lock(g, [0, 0, sd * r * .3, -r * .26, sd * r * .34, -r * .02, sd * r * .36, r * .2, 0, 0], c, toi(c, .5)); E(g, 0, 0, r * .08, r * .09, sang(c, .2)); St(g, 3, toi(c, .5)); g.restore(); } },
  'khan-quang': { khanQuang: true, _ao(g, ch, o) { if (o.back) return; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(o.dx + sd * o.sw * .23, o.sy - 10); g.lineTo(o.dx + sd * 3, o.sy + 24); g.lineTo(o.dx + sd * 24, o.sy + 56); g.lineTo(o.dx - sd * 6, o.sy + 22); g.closePath(); g.fillStyle = '#d8342c'; g.fill(); St(g, 3, '#8a1c1c'); } E(g, o.dx, o.sy + 23, 10, 8, '#e8473a'); St(g, 3, '#8a1c1c'); } },
  'ba-lo': { _sau(g, ch, o) { if (!o.back) baLo(g, ch, o); }, _truoc(g, ch, o) { if (o.back) baLo(g, ch, o); }, _ao: quaiBaLo },
  'tap-de': { apron: '#8fb8a8' },
  // dep, chan
  'dep-le': { giayFn(g, ch, x, y, r, turn) { chanTran(g, ch, x, y, r, turn); const c = ch.depMau || '#3f8f7a', X = x + turn * r * .5; R(g, X - r * .84, y - r * .02, r * 1.68, r * .26, r * .13, c); St(g, 3.5, toi(c, .55)); curve(g, X - r * .52, y, X - r * .18, y - r * .5, X, y - r * .54, 6, c); curve(g, X + r * .52, y, X + r * .18, y - r * .5, X, y - r * .54, 6, c); } },
  'dep-to-ong': { giayFn(g, ch, x, y, r, turn) { const X = x + turn * r * .45, c = '#e7dcae'; chanTran(g, ch, x, y - r * .1, r * .9, turn); g.beginPath(); g.moveTo(X - r * .9, y + r * .1); g.bezierCurveTo(X - r * .96, y - r * .66, X + r * .96, y - r * .66, X + r * .9, y + r * .1); g.quadraticCurveTo(X, y + r * .3, X - r * .9, y + r * .1); g.closePath(); g.fillStyle = c; g.fill(); St(g, 4, toi(c, .5)); for (const [a, b] of [[-.42, -.14], [0, -.22], [.42, -.14], [-.22, -.34], [.22, -.34], [-.6, .04], [.6, .04]]) E(g, X + a * r, y + b * r, r * .08, r * .07, toi(c, .28)); } },
  'chan-dat': { giayFn: chanTran },
  'ung': { giayFn(g, ch, x, y, r, turn) { const c = ch.ungMau || '#3c4a44'; R(g, x - ch.D.lw * .72, y - r * 1.7, ch.D.lw * 1.44, r * 1.5, 7, lg(g, x - r, 0, x + r, 0, [sang(c, .2), c, toi(c, .3)])); St(g, 4, toi(c, .55)); shoe(g, x, y, r * 1.04, c, turn); } },
};
function chanTran(g, ch, x, y, r, turn) { const e = toi(ch.skin, .42), X = x + turn * r * .5; g.beginPath(); g.moveTo(X - r * .72, y); g.bezierCurveTo(X - r * .76, y - r * .72, X + r * .76, y - r * .72, X + r * .72, y); g.quadraticCurveTo(X + r * .6, y + r * .16, X, y + r * .14); g.quadraticCurveTo(X - r * .6, y + r * .16, X - r * .72, y); g.closePath(); g.fillStyle = ch.skin; g.fill(); St(g, 4, e); for (const k of [-.3, 0, .3]) curve(g, X + k * r, y + r * .12, X + k * r * 1.05, y - r * .02, X + k * r, y - r * .14, 2.6, rgba(e, .8)); }

// ---------- mau nguoi ----------
const NGUOI_NU = { gioi: 'nu', moi: '#d9637a', D: { sw: 101, hw: 102, aw: 26, lw: 33 } };
const NGUOI_MAU = {
  'be-trai': { age: 'kid', hairStyle: 'chom', hair: '#2e1d1c', shirt: '#ffb13d', pants: '#3f6fb0', do: 'thun-dui', pk: ['chan-dat'], dang: [1.05, .95], matTo: 1.08, seed: 11 },
  'be-gai': { age: 'kid', gioi: 'nu', hairStyle: 'pigtails', hair: '#35201c', shirt: '#f2748c', pants: '#b84a6a', do: 'ao-vay', pk: ['dep-le'], dang: [1.03, .97], cam: .12, matTo: 1.06, seed: 12 },
  'cau-be': { age: 'teen', hairStyle: 'gaoDua', hair: '#2a1b1d', do: 'dong-phuc', pk: ['ba-lo'], baLoMau: '#3d7fc4', dang: [.99, 1.0], cam: .1, mayDay: 7.5, seed: 13 },
  'co-be': { age: 'teen', gioi: 'nu', moi: '#d9637a', D: { sw: 92, hw: 93, aw: 25, lw: 30 }, hairStyle: 'tet', hair: '#2b1a1a', do: 'dong-phuc', pk: [], dang: [.97, 1.0], cam: -.18, matTo: 1.04, mayDay: 5, seed: 14 },
  'anh': { age: 'adult', hairStyle: 'reNgoi', hair: '#2a1a1a', shirt: '#4d86c8', pants: '#343d5e', do: 'so-mi', D: { sw: 118, hw: 96 }, dang: [.96, 1.03], cam: .22, matTo: .9, mayDay: 8.5, seed: 15 },
  'chi': { age: 'adult', ...NGUOI_NU, hairStyle: 'xoaDai', hair: '#2a1718', shirt: '#7ec4c0', do: 'ao-dai', dang: [.95, 1.02], cam: -.25, matTo: .98, mayDay: 5, seed: 16 },
  'bo': { age: 'adult', hairStyle: 'cua', hair: '#231a1c', skin: '#eab892', shirt: '#6d7a52', pants: '#3a3430', do: 'ba-ba', stubble: 'bong', pk: ['khan-ran', 'dep-le'], D: { sw: 125, hw: 104, aw: 33, lw: 39 }, dang: [1.02, 1.0], cam: .55, matTo: .84, mayDay: 10, seed: 17 },
  'me': { age: 'adult', ...NGUOI_NU, hairStyle: 'buocThap', hair: '#2b1918', tie: '#e8884a', shirt: '#c9577a', pants: '#3d2f4a', do: 'ba-ba', pk: ['dep-le'], dang: [.98, 1.0], cam: -.08, matTo: .92, mayDay: 5.5, seed: 18 },
  'chu': { age: 'adult', hairStyle: 'bald', hair: '#3a2c2a', skin: '#e3ab84', pants: '#4a5a46', do: 'ba-lo', mustache: '#3a2c2a', pk: ['dep-to-ong'], D: { sw: 120, hw: 115, aw: 32, lw: 38 }, dang: [1.08, .95], cam: .5, matTo: .8, mayDay: 9, seed: 19 },
  'co': { age: 'adult', ...NGUOI_NU, D: { sw: 107, hw: 113, aw: 28, lw: 35 }, hairStyle: 'uon', hair: '#3a2220', shirt: '#7a5ab0', do: 'do-bo', pk: ['dep-to-ong'], dang: [1.06, .96], cam: .2, matTo: .88, mayDay: 5.5, seed: 20 },
  'ong': { age: 'old', hairStyle: 'reNgoi', hair: '#d9d5de', skin: '#eec09c', shirt: '#8a6a4a', pants: '#3a3038', do: 'ba-ba', mustache: '#d9d5de', pk: ['dep-le'], dang: [.96, 1.02], cam: .18, matTo: .86, seed: 21 },
  'ba': { age: 'old', gioi: 'nu', D: { sw: 98, hw: 104, aw: 26, lw: 32 }, hairStyle: 'buiThap', hair: '#cfcad4', skin: '#f3c9a8', shirt: '#6a7fa8', pants: '#35303e', do: 'ba-ba', pk: ['dep-le'], dang: [1.01, .97], cam: -.1, matTo: .86, seed: 22 },
};

// NGUOI(ten, o): o.do = bo do, o.pk = danh sach phu kien (thay danh sach cua mau), o.them = phu kien them vao, o.mau = ghi de bat ky thuoc tinh nv
function NGUOI(ten, o = {}) {
  const M = NGUOI_MAU[ten]; if (!M) throw new Error(`NGUOI: khong co mau "${ten}" (co: ${Object.keys(NGUOI_MAU).join(', ')})`);
  const tenDo = o.do || M.do, bo = BO_DO[tenDo]; if (!bo) throw new Error(`NGUOI: khong co bo do "${tenDo}" (co: ${Object.keys(BO_DO).join(', ')})`);
  const pk = [...(o.pk || M.pk || []), ...(o.them || [])];
  const spec = Object.assign({}, M);
  if (o.do && o.do !== M.do) delete spec.shorts;
  const macDinh = Object.assign({}, bo); for (const k of ['shirt', 'pants']) if (o.do !== tenDo && M[k]) delete macDinh[k]; // mau rieng cua mau nguoi giu nguyen voi bo do goc
  Object.assign(spec, macDinh);
  if (tenDo === 'dong-phuc' && spec.gioi === 'nu') Object.assign(spec, { shorts: true, chanFn: chanVay(.52, '#2c3a6b') });
  const lop = { _ao: [], _dau: [], _sau: [], _truoc: [] };
  for (const p of pk) { const q = PHU_KIEN[p]; if (!q) throw new Error(`NGUOI: khong co phu kien "${p}" (co: ${Object.keys(PHU_KIEN).join(', ')})`);
    for (const k in q) if (lop[k]) lop[k].push(q[k]); else spec[k] = q[k]; }
  Object.assign(spec, o.mau || {});
  delete spec.do; delete spec.pk; spec.pkList = pk;
  const T = TOC[spec.hairStyle]; if (T && T.than) lop._sau.unshift(T.than); if (T && T.bim) spec.bimFn = T.bim;
  const noi = (ds, goc) => ds.length || goc ? (...a) => { if (goc) goc(...a); for (const f of ds) f(...a); } : undefined;
  spec.aoFn = noi(lop._ao, spec.aoFn); spec.dauFn = noi(lop._dau, spec.dauFn); spec.sauFn = noi(lop._sau, spec.sauFn); spec.truocFn = noi(lop._truoc, spec.truocFn);
  spec.D = Object.assign({}, M.D || {}, (o.mau || {}).D || {});
  const ch = nv(spec); ch.ten = ten;
  return ch;
}

// ---------- do cam ----------
// CAM_DO(ch, loai, o) tra ve cac khoa st cho actor: actor(g, C, BA, { t, ...CAM_DO(BA, 'gio') }). Tay trai la hl, tay phai hr.
function veGio(g, x, y, s, t, o) { // gio tre / lan cho co quai, rau thoi ra
  g.save(); g.translate(x, y); g.rotate(o.lac || 0); g.scale(s, s);
  for (const [dx, a] of [[-30, -.5], [-8, -.15], [18, .3]]) { g.save(); g.translate(dx, 56); g.rotate(a); E(g, 0, -18, 13, 30, lg(g, 0, -44, 0, 6, ['#9fd45c', '#4f8f36'])); St(g, 3.5, '#2f5a24'); line(g, [[0, 4], [0, -38]], 2.5, '#cdebA0'); g.restore(); }
  g.beginPath(); g.moveTo(-44, 58); g.bezierCurveTo(-52, -16, 52, -16, 44, 58); St(g, 13, '#7c5327'); g.beginPath(); g.moveTo(-44, 58); g.bezierCurveTo(-52, -16, 52, -16, 44, 58); St(g, 7, '#c99850');
  const than = () => { g.beginPath(); g.moveTo(-60, 54); g.lineTo(60, 54); g.quadraticCurveTo(54, 122, 30, 126); g.lineTo(-30, 126); g.quadraticCurveTo(-54, 122, -60, 54); g.closePath(); };
  than(); g.fillStyle = lg(g, -60, 54, 60, 126, ['#e8bd72', '#c28e48', '#8d602e']); g.fill(); g.save(); g.clip(); for (let y = 66; y < 130; y += 13) curve(g, -64, y, 0, y + 9, 64, y, 3, rgba('#6e4a22', .6)); for (let x = -52; x < 60; x += 13) line(g, [[x, 54], [x * .7, 128]], 2.5, rgba('#6e4a22', .45)); g.restore(); than(); St(g, 4.5, '#6e4a22');
  R(g, -64, 48, 128, 14, 7, '#b98544'); St(g, 4, '#6e4a22'); g.restore();
}
function veThung(g, x, y, s, hang, sd) { // hang: 'qua' | 'che' (mot ben noi, mot ben chong bat) | false // thung tre tron cua quang ganh, ba sang day
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const k of [-1, 0, 1]) line(g, [[0, -150], [k * 54, -6]], 3.5, '#6e4a22');
  if (hang === 'che' && sd < 0) { R(g, -42, -56, 84, 56, [12, 12, 26, 26], lg(g, -42, 0, 42, 0, ['#8e99ad', '#eef1f6', '#8b95a8'])); St(g, 4, '#4a5066'); R(g, -48, -66, 96, 14, 7, '#c3cad8'); St(g, 4, '#4a5066'); E(g, 0, -70, 10, 7, '#6c768c'); St(g, 3, '#3d4459'); }
  if (hang === 'che' && sd > 0) for (let i = 0; i < 3; i++) { const y = -12 - i * 13; g.beginPath(); g.moveTo(-32, y - 10); g.quadraticCurveTo(-24, y + 10, 0, y + 10); g.quadraticCurveTo(24, y + 10, 32, y - 10); g.closePath(); g.fillStyle = '#f6f3ea'; g.fill(); St(g, 3.5, '#5a6488'); curve(g, -28, y - 3, 0, y + 4, 28, y - 3, 3, '#4a72b8'); }
  if (hang === 'qua') for (const [dx, dy, c] of [[-26, -14, '#e8552f'], [2, -22, '#f2a33a'], [28, -12, '#8cc247'], [-6, -6, '#f2a33a']]) { E(g, dx, dy, 19, 17, rg(g, dx - 6, dy - 6, 2, 22, [sang(c, .45), c, toi(c, .25)])); St(g, 3, toi(c, .5)); }
  const than = () => { g.beginPath(); g.moveTo(-64, -6); g.lineTo(64, -6); g.quadraticCurveTo(56, 42, 0, 46); g.quadraticCurveTo(-56, 42, -64, -6); g.closePath(); };
  than(); g.fillStyle = lg(g, -64, -6, 64, 46, ['#e3b56a', '#b98544', '#80552a']); g.fill(); g.save(); g.clip(); for (let y = 4; y < 48; y += 10) curve(g, -66, y, 0, y + 9, 66, y, 2.5, rgba('#6e4a22', .6)); g.restore(); than(); St(g, 4.5, '#6e4a22');
  g.beginPath(); g.moveTo(-64, -6); g.quadraticCurveTo(0, 6, 64, -6); St(g, 9, '#8d602e'); g.restore();
}
function veBat(g, x, y, r) { // bat com tron, do trang men lam: vat mac dinh cua CAM_DO 'bung'
  g.save(); g.translate(x, y + r * .2); g.scale(r / 42, r / 42); g.beginPath(); g.moveTo(-48, -32); g.bezierCurveTo(-44, 4, -28, 16, 0, 16); g.bezierCurveTo(28, 16, 44, 4, 48, -32); g.closePath(); g.fillStyle = lg(g, -48, 0, 48, 0, ['#ffffff', '#eef0f2', '#b9c2d2']); g.fill(); St(g, 3.5, '#5a6488');
  curve(g, -43, -12, 0, 6, 43, -12, 5, '#3f6db8'); E(g, 0, -32, 48, 17, '#fffdf4'); St(g, 4, '#5a6488'); g.restore(); }
function CAM_DO(ch, loai, o = {}) {
  const D = ch.D, k = (D.a + D.b) / 164, t = o.t || 0;
  if (loai === 'gio') return { hr: o.tay || [34, 96], nam: { r: { truc: Math.PI / 2, m: 1 } }, or: (g, x, y) => veGio(g, x, y - 4, k * .92, t, o) };
  if (loai === 'gay') { const X = y => y; return { gay: true, hr: o.tay || [46, 84], nam: { r: { truc: .1, m: 1 } }, or: (g, x, y, a, them) => { const [cx, goc] = them ? them.mui : [x + 20, -2]; for (const [w, c] of [[15, '#4e2f1c'], [8, '#a9713f']]) { g.beginPath(); g.moveTo(cx, goc); g.lineTo(x, y); g.quadraticCurveTo(x - 6, y - 34, x - 30, y - 22); St(g, w * Math.max(.8, k), c); } } }; }
  if (loai === 'quat') { const vay = Math.sin((o.t || 0) * 10) * (o.yen ? 0 : .34); return { hr: o.tay || [52, 40], armFront: [1], nam: { r: { truc: .25, m: 1 } }, or: (g, x, y) => { g.save(); g.translate(x, y); g.rotate(.34 + vay); g.scale(k, k);
    // quat mo: be mo cau phang, be ngang, goc det lam can, gan chay doc
    const mo = () => { g.beginPath(); g.moveTo(-9, 34); g.lineTo(-10, -14); g.bezierCurveTo(-34, -30, -70, -52, -68, -98); g.bezierCurveTo(-66, -140, -34, -152, 2, -150); g.bezierCurveTo(44, -150, 70, -132, 70, -94); g.bezierCurveTo(68, -50, 34, -30, 11, -14); g.lineTo(9, 34); g.closePath(); };
    mo(); g.fillStyle = lg(g, -68, -150, 70, -10, ['#f3e3b4', '#dcc084', '#b7945a']); g.fill(); g.save(); mo(); g.clip();
    for (let i = -5; i <= 5; i++) curve(g, i * 1.6, 30, i * 9, -50, i * 14 + 3, -156, 2.6, rgba('#8d6a34', i % 2 ? .5 : .3));
    for (let i = 0; i < 9; i++) E(g, -44 + (i * 37) % 92, -128 + (i * 53) % 86, 5, 2.4, rgba('#8d6a34', .3));
    g.restore(); mo(); St(g, 5, '#76562a'); curve(g, -9, -13, 0, -22, 10, -13, 3, '#76562a'); g.restore(); } }; }
  if (loai === 'ganh') { // quang ganh: don tre vat ngang vai, hai thung hai ben nhun theo buoc
    const nhun = o.walk != null ? Math.sin(o.walk * TAU * 2) : 0, W = D.sw * 1.55;
    return { ganh: { hang: o.hang === undefined ? 'qua' : o.hang }, hr: [D.sw * .52, -6], armFront: [1], nam: { r: { truc: Math.PI / 2, m: 1 } },
      back: (g, ch_, sy) => { const y = sy - 6, dau = 16 + nhun * 9;
        for (const sd of [-1, 1]) veThung(g, sd * W, y + dau + 150 * k * .9 - 2, k * .9, o.hang === undefined ? 'qua' : o.hang, sd);
        for (const [w, c] of [[17, '#5e3d1a'], [10, '#c99a52']]) { g.beginPath(); g.moveTo(-W - 14, y + dau); g.quadraticCurveTo(0, y - 24, W + 14, y + dau); St(g, w * k, c); } } };
  }
  if (loai === 'bung') { // hai tay om hai thanh bat, to: o.ve(g, x, y) ve vat; (x, y) = diem giua hai ban tay, y tinh tu vai xuong; rong = nua be ngang vat
    const face = o.face || 0, x = (o.x || 0) + clamp(face, -1, 1) * D.sw * .16, y = o.y ?? (D.a + D.b) * .56, r = o.rong ?? 42, d = o.doc ?? .4;
    return { hl: tayToi(ch, -1, x - r, D.sy + y, face), hr: tayToi(ch, 1, x + r, D.sy + y, face), armFront: [-1, 1], cam: { l: { truc: -d, m: 1, kep: true }, r: { truc: d, m: -1, kep: true }, ve: (g, sy) => (o.ve || veBat)(g, x, sy + y, r) } }; }
  throw new Error(`CAM_DO: khong co "${loai}" (co: gio, gay, quat, ganh, bung)`);
}
