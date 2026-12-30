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
  g.save(); g.translate(ben * r * .66, r * .52); g.rotate(-ben * .12 + sway / r * .5);
  lock(g, [-r * .2, -r * .1, r * .34 * ben, r * .12, ben * r * .3, r * .7, ben * r * .34, r * 1.14, ben * r * .06, r * 1.0, -ben * r * .06, r * 1.12, -ben * r * .2, r * .72, -ben * r * .36, r * .2, -r * .2, -r * .1], h, e);
  curve(g, 0, r * .2, ben * r * .16, r * .5, ben * r * .1, r * .9, 3.5, rgba(e, .6)); curve(g, -ben * r * .1, r * .34, -ben * r * .02, r * .6, -ben * r * .08, r * .84, 3, rgba(e, .45));
  E(g, 0, r * .1, r * .17, r * .1, tie); St(g, 3.5, toi(tie, .5)); g.restore();
}
function maiGiua(g, ch, r, K, h, e) { // chai ngoi giua, hai mai cong om thai duong
  const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(1.0, -.02, .86, -.22); Q(.66, -.56, .1, -.74); g.lineTo(...q(0, -.66)); g.lineTo(...q(-.1, -.74)); Q(-.66, -.56, -.86, -.22); g.quadraticCurveTo(...q(-1.0, -.02), ...tai(-1)); }, { gay: .7 });
  curve(g, v.lui, v.top + 4, ...v.q(.02, -.86), ...v.q(0, -.68), 4, rgba(e, .75));
  for (const sd of [-1, 1]) { curve(g, ...v.q(sd * .1, -.86), ...v.q(sd * .56, -.72), ...v.q(sd * .86, -.34), 3, rgba(e, .45)); curve(g, ...v.q(sd * .14, -.96), ...v.q(sd * .7, -.84), ...v.q(sd * .98, -.4), 3, rgba(sang(ch.hair, .4), .4)); }
}
const TOC = {
  // nam chai re ngoi lech, mai vuot sang mot ben
  reNgoi: { truoc(g, ch, r, K, h, e) {
    const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(1.02, -.06, .88, -.34); Q(.8, -.56, .58, -.5); Q(.2, -.3, -.3, -.36); Q(-.06, -.46, -.02, -.56); Q(-.34, -.54, -.5, -.66); Q(-.56, -.46, -.84, -.34); g.quadraticCurveTo(...q(-.98, -.12), ...tai(-1)); }, { cao: 1.14 });
    curve(g, ...v.q(.46, -.52), ...v.q(.36, -.86), v.lui + r * .3, v.top + 8, 4.5, rgba(e, .8));
    for (const k of [0, 1, 2]) curve(g, ...v.q(.3 - k * .22, -.9 + k * .03), ...v.q(-.24 - k * .2, -.84 + k * .08), ...v.q(-.62 - k * .1, -.5 + k * .08), 3, rgba(e, .42));
    bongToc(g, ch, r); } },
  // dau cua, hui cua: toc sat, chan toc cao
  cua: { truoc(g, ch, r, K, h, e) {
    const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(1.0, -.12, .84, -.38); Q(.76, -.62, .5, -.64); Q(0, -.72, -.5, -.64); Q(-.76, -.62, -.84, -.38); g.quadraticCurveTo(...q(-1.0, -.12), ...tai(-1)); }, { cao: 1.07, gay: .5 });
    g.save(); g.globalAlpha = .35; for (let i = 0; i < 46; i++) { const a = -1 + 2 * hash(i + 3), b = hash(i + 61); const p = v.q(a * .8 * Math.sqrt(1 - b * .3), -.72 - b * .26); line(g, [p, [p[0] + a * 5, p[1] - 6]], 2.6, sang(ch.hair, .3)); } g.restore(); } },
  // toc gao dua: mai bang tron, phu nua tai
  gaoDua: { truoc(g, ch, r, K, h, e) {
    const v = vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(1.06, -.2, .9, -.3); Q(.5, -.4, .26, -.32); g.lineTo(...q(.2, -.42)); g.lineTo(...q(.12, -.31)); Q(-.4, -.34, -.9, -.3); g.quadraticCurveTo(...q(-1.06, -.2), ...tai(-1)); }, { cao: 1.12, gay: .5 });
    for (const x of [-.56, -.2, .48]) curve(g, ...v.q(x * .5, -.86), ...v.q(x * .9, -.62), ...v.q(x, -.38), 3, rgba(e, .4));
    bongToc(g, ch, r); } },
  // be trai nho: dau lam nham, chom toc truoc tran
  chom: { truoc(g, ch, r, K, h, e) {
    const q = (x, y) => K.p(x * r, y * r);
    g.save(); g.globalAlpha = .16; g.beginPath(); g.moveTo(...q(-.98, -.2)); g.bezierCurveTo(-r * 1.02, -r * 1.3, r * 1.02, -r * 1.3, ...q(.98, -.2)); g.quadraticCurveTo(...q(0, -.8), ...q(-.98, -.2)); g.fillStyle = ch.hair; g.fill(); g.restore();
    const [x, y] = q(0, -.82), k = 1;
    lock(g, [x - r * .34 * k, y - r * .14, x - r * .3, y - r * .5, x, y - r * .46, x + r * .34, y - r * .46, x + r * .34 * k, y - r * .14, x + r * .3, y + r * .14, x + r * .14, y + r * .1, x + r * .08, y + r * .34, x - r * .04, y + r * .12, x - r * .2, y + r * .26, x - r * .2, y + r * .02, x - r * .36, y, x - r * .34, y - r * .14], h, e);
    curve(g, x - r * .04, y - r * .36, x + r * .04, y - r * .08, x + r * .06, y + r * .18, 3, rgba(e, .55)); E(g, x - r * .16, y - r * .28, r * .1, r * .045, 'rgba(255,240,220,.45)', -.5); } },
  // nu: re ngoi giua, buoc thap vat qua vai
  buocThap: {
    sau(g, ch, r, sway, K, h, e) { lock(g, [-r * 1.06, -r * .3, -r * 1.2, r * .6, -r * .5, r * .86, 0, r * .9, r * .5, r * .86, r * 1.2, r * .6, r * 1.06, -r * .3, 0, -r * 1.7, -r * 1.06, -r * .3], h, e); },
    truoc(g, ch, r, K, h, e) { maiGiua(g, ch, r, K, h, e); locMai(g, r, K, h, e, .97, .5); bongToc(g, ch, r); } },
  // nu: toc bui sau gay, ngoi giua (me, co, ba)
  buiThap: {
    sau(g, ch, r, sway, K, h, e) { const x = -K.T * r * .5; E(g, x + r * .62, r * .5, r * .42, r * .36, h); St(g, 4, e); E(g, x - r * .62, r * .5, r * .42, r * .36, h); St(g, 4, e); curve(g, x + r * .5, r * .36, x + r * .9, r * .46, x + r * .66, r * .74, 3.5, rgba(e, .65)); curve(g, x - r * .5, r * .36, x - r * .9, r * .46, x - r * .66, r * .74, 3.5, rgba(e, .65)); },
    truoc(g, ch, r, K, h, e) { maiGiua(g, ch, r, K, h, e); bongToc(g, ch, r); } },
  // nu trung nien: toc uon ngan
  uon: {
    sau(g, ch, r, sway, K, h, e) { const ds = [[-1.08, -.2], [-1.14, .22], [-.98, .6], [-.62, .82], [.62, .82], [.98, .6], [1.14, .22], [1.08, -.2]]; for (const [x, y] of ds) { E(g, x * r, y * r, r * .34, r * .32, h); St(g, 5, e); } for (const [x, y] of ds) E(g, x * r * .9, y * r * .9, r * .3, r * .3, h); },
    truoc(g, ch, r, K, h, e) {
      const q = (x, y) => K.p(x * r, y * r), ds = [[-.96, -.34], [-.9, -.68], [-.62, -.94], [-.22, -1.07], [.22, -1.07], [.62, -.94], [.9, -.68], [.96, -.34]];
      for (const [x, y] of ds) { E(g, ...q(x, y), r * .25, r * .24, h); St(g, 5, e); }
      vomToc(g, ch, r, K, h, null, (Q, q2, tai) => { Q(1.0, -.2, .8, -.4); Q(.66, -.34, .5, -.54); Q(.34, -.4, .16, -.6); Q(-.3, -.34, -.62, -.5); Q(-.72, -.3, -.9, -.26); g.quadraticCurveTo(...q2(-1.0, -.1), ...tai(-1)); }, { cao: 1.06, gay: .5 });
      for (const [x, y, a] of [[-.66, -.66, 0], [-.3, -.86, 1], [.14, -.88, 2], [.56, -.72, 3], [-.08, -.62, 1], [.82, -.44, 2], [-.86, -.42, 0], [.34, -.66, 0]]) { const [px, py] = q(x, y); g.beginPath(); g.arc(px, py, r * .13, a * 1.3, a * 1.3 + 3.6); St(g, 3.2, rgba(e, .65)); g.beginPath(); g.arc(px - 2, py - 3, r * .09, 3.6, 5.2); St(g, 3, rgba(sang(ch.hair, .45), .55)); }
    } },
  // nu thieu nien: tet mot bim vat vai
  tet: {
    sau(g, ch, r, sway, K, h, e) { TOC.buocThap.sau(g, ch, r, sway, K, h, e); },
    truoc(g, ch, r, K, h, e) {
      vomToc(g, ch, r, K, h, e, (Q, q, tai) => { Q(.94, -.12, .84, -.34); Q(.6, -.28, .34, -.5); Q(.2, -.26, -.2, -.24); Q(-.1, -.34, -.14, -.44); Q(-.5, -.18, -.84, -.24); g.quadraticCurveTo(...q(-.94, -.06), ...tai(-1)); }, { gay: .7 });
      locMai(g, r, K, h, e, .98, .46); bongToc(g, ch, r); } },
};

// ---------- bo do ----------
const hoaTiet = (g, ch, x, y, c, k = 1) => { for (let i = 0; i < 5; i++) E(g, x + Math.cos(i * 1.256) * 6 * k, y + Math.sin(i * 1.256) * 6 * k, 4.6 * k, 4.6 * k, rgba(c, .85)); E(g, x, y, 3 * k, 3 * k, '#ffd24a'); };
const cucAo = (g, x, y0, y1, n, mau) => { for (let i = 0; i < n; i++) { const y = lerp(y0, y1, i / Math.max(1, n - 1)); E(g, x, y, 4.6, 4.6, mau); St(g, 2, rgba('#3b2140', .45)); } };
function quanHoa(g, ch, P, i) { const [a, b, c] = P, n = 6, r = rng(ch.seed + 20 + i); for (let k = 1; k < n; k++) { const p = qpt(a, b, c, k / n); hoaTiet(g, ch, p[0] + (r() - .5) * ch.D.lw * .5, p[1] + (r() - .5) * 8, ch.hoaMau || '#fff3f6', .55); } }
function chanVay(dai, mau) { return (g, ch, o) => {
  const D = ch.D, y0 = o.hipY - 14, y1 = Math.min(-16, o.hipY + -D.hy2 * dai + (o.sit > .5 ? -20 : 0)), w0 = D.hw * .5, w1 = D.hw * (.62 + dai * .12), c = mau || ch.pants;
  g.beginPath(); g.moveTo(-w0, y0); g.quadraticCurveTo(-w1 * .9, (y0 + y1) / 2, -w1, y1); g.quadraticCurveTo(0, y1 + 16, w1, y1); g.quadraticCurveTo(w1 * .9, (y0 + y1) / 2, w0, y0); g.closePath();
  g.fillStyle = lg(g, -w1, y0, w1, y1, [sang(c, .14), c, toi(c, .3)]); g.fill(); St(g, 4.5, toi(c, .5));
  for (const k of [-.55, -.18, .2, .56]) curve(g, k * w0, y0 + 16, k * w1 * .95, (y0 + y1) / 2, k * w1 * 1.04, y1 + 6, 3, rgba(toi(c, .55), .55));
}; }
function coBeTron(g, o, mau, vien) { for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(o.dx, o.sy + 2); g.quadraticCurveTo(o.dx + sd * o.sw * .1, o.sy + 28, o.dx + sd * o.sw * .3, o.sy + 4); g.quadraticCurveTo(o.dx + sd * o.sw * .28, o.sy - 14, o.dx + sd * o.sw * .18, o.sy - 16); g.closePath(); g.fillStyle = mau; g.fill(); St(g, 3.5, vien); } }
function coBe(g, o, mau, vien) { for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(o.dx + sd * 2, o.sy + 4); g.lineTo(o.dx + sd * o.sw * .2, o.sy - 16); g.lineTo(o.dx + sd * o.sw * .36, o.sy + 2); g.lineTo(o.dx + sd * o.sw * .24, o.sy + 24); g.closePath(); g.fillStyle = mau; g.fill(); St(g, 3.5, vien); } }
function daiLung(g, o, ch, mau) { const y = o.hy - 6; g.beginPath(); g.moveTo(-o.bw, y); g.quadraticCurveTo(0, y + 12, o.bw, y); g.lineTo(o.bw, y + 20); g.quadraticCurveTo(0, y + 32, -o.bw, y + 20); g.closePath(); g.fillStyle = mau; g.fill(); St(g, 3.5, toi(mau, .5)); R(g, o.dx - 12, y + 6, 24, 22, 5, '#d9b86a'); St(g, 3, '#7c5a34'); }

const DO = {
  // ba ba: ao xe ta co hai tui, quan ong rong
  'ba-ba': { shirtType: 'baba', tayDai: true },
  // do bo mac nha: ao va quan cung vai in hoa
  'do-bo': { shirtType: 'tee', tayDai: false, pattern: 'hoa', quanFn: quanHoa, aoFn(g, ch, o) { if (o.back) return; coBeTron(g, o, sang(ch.shirt, .5), toi(ch.shirt, .5)); cucAo(g, o.dx, o.sy + 36, o.hy - 6, 4, sang(ch.shirt, .7)); } },
  'thun-dui': { shirtType: 'tee', shorts: true },
  'so-mi': { shirtType: 'somi', tayDai: true, aoFn(g, ch, o) { if (o.back) { curve(g, -o.sw * .24, o.sy - 8, 0, o.sy + 4, o.sw * .24, o.sy - 8, 5, o.e); return; } line(g, [[o.dx, o.sy + 8], [o.dx, o.bot]], 3.5, rgba(o.e, .7)); cucAo(g, o.dx + 8, o.sy + 30, o.hy - 24, 3, '#f6f1e6'); coBe(g, o, sang(ch.shirt, .24), o.e); R(g, o.dx + o.sw * .1, o.sy + 40, o.sw * .2, 30, 4, null); St(g, 3, rgba(o.e, .7)); daiLung(g, o, ch, '#4a3128'); } },
  // dong phuc hoc sinh: so mi trang ngan tay, khan quang do, quan xanh (nu: chan vay)
  'dong-phuc': { shirtType: 'somi', tayDai: false, shirt: '#f4f4f8', pants: '#2c3a6b', aoFn(g, ch, o) {
    if (o.back) { g.beginPath(); g.moveTo(-o.sw * .34, o.sy - 12); g.lineTo(0, o.sy + 40); g.lineTo(o.sw * .34, o.sy - 12); g.closePath(); g.fillStyle = '#d8342c'; g.fill(); St(g, 3.5, '#8a1c1c'); return; }
    line(g, [[o.dx, o.sy + 46], [o.dx, o.bot]], 3, rgba(o.e, .5)); cucAo(g, o.dx + 8, o.sy + 62, o.hy - 14, 2, '#dfe2ee'); coBe(g, o, '#ffffff', rgba(o.e, .9));
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(o.dx + sd * o.sw * .23, o.sy - 10); g.lineTo(o.dx + sd * 3, o.sy + 24); g.lineTo(o.dx + sd * 24, o.sy + 58); g.lineTo(o.dx + sd * 9, o.sy + 62); g.lineTo(o.dx - sd * 7, o.sy + 24); g.closePath(); g.fillStyle = sd < 0 ? '#e23c30' : '#c92f28'; g.fill(); St(g, 3, '#8a1c1c'); }
    E(g, o.dx, o.sy + 24, 11, 9, '#e8473a'); St(g, 3, '#8a1c1c'); } },
  // ao dai: than om, ta dai xe hong, quan ong rong
  'ao-dai': { shirtType: 'aodai', tayDai: true, pants: '#f6f2ee', aoPath(g, ch, sy, hy, sw, hw) {
    const bot = Math.min(-34, hy + (-ch.D.hy2) * .66), eo = hw * .36;
    g.beginPath(); g.moveTo(-sw * .24, sy - 20); g.quadraticCurveTo(-sw * .56, sy - 10, -sw * .52, sy + 24); g.bezierCurveTo(-sw * .46, sy + 56, -eo, hy - 50, -eo, hy - 26); g.quadraticCurveTo(-eo, hy - 8, -hw * .5, hy + 6); g.quadraticCurveTo(-hw * .4, (hy + bot) / 2, -hw * .44, bot);
    g.quadraticCurveTo(0, bot + 16, hw * .44, bot); g.quadraticCurveTo(hw * .4, (hy + bot) / 2, hw * .5, hy + 6); g.quadraticCurveTo(eo, hy - 8, eo, hy - 26); g.bezierCurveTo(eo, hy - 50, sw * .46, sy + 56, sw * .52, sy + 24); g.quadraticCurveTo(sw * .56, sy - 10, sw * .24, sy - 20); g.closePath(); return [bot, hw]; },
    aoFn(g, ch, o) { R(g, o.dx - o.sw * .2, o.sy - 22, o.sw * .4, 20, 8, ch.shirt); St(g, 3.5, o.e); if (!o.back) { curve(g, o.dx, o.sy - 4, o.dx + o.sw * .2, o.sy + 6, o.sw * .4, o.sy + 40, 3.5, rgba(o.e, .8)); cucAo(g, o.dx + o.sw * .1, o.sy + 2, o.sy + 12, 2, sang(ch.shirt, .6)); }
      for (const sd of [-1, 1]) { curve(g, sd * o.hw * .46, o.hy - 4, sd * o.hw * .3, o.hy + 20, sd * o.hw * .34, o.bot, 3, rgba(o.e, .5)); } curve(g, o.dx - 4, o.hy - 8, o.dx - 12, (o.hy + o.bot) / 2, o.dx - 6, o.bot, 3, rgba(o.e, .35)); } },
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
  'ba-lo': { shirtType: 'tank', tayDai: false, shirt: '#f3f1ea', shorts: true, aoFn(g, ch, o) {
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * o.sw * .6, o.sy - 26); g.lineTo(sd * o.sw * .34, o.sy - 20); g.quadraticCurveTo(sd * o.sw * .26, o.sy + 36, sd * o.sw * .6, o.sy + 50); g.closePath(); g.fillStyle = ch.skin; g.fill(); St(g, 4, rgba(o.e, .8)); }
    curve(g, o.dx - o.sw * .22, o.sy - 18, o.dx, o.sy + (o.back ? 6 : 34), o.dx + o.sw * .22, o.sy - 18, 6, rgba(o.e, .6)); g.beginPath(); g.moveTo(o.dx - o.sw * .21, o.sy - 19); g.quadraticCurveTo(o.dx, o.sy + (o.back ? 2 : 28), o.dx + o.sw * .21, o.sy - 19); g.closePath(); g.fillStyle = ch.skin; g.fill();
    for (let x = -o.bw * .4; x <= o.bw * .4; x += 13) line(g, [[x, o.sy + 50], [x, o.hy + 6]], 2, rgba(o.e, .18)); } },
  'khoac': { shirtType: 'jacket', tayDai: true },
  'vay': { shirtType: 'dress' },
  // ao thun ngan tay, chan vay xep li
  'ao-vay': { shirtType: 'tee', tayDai: false, shorts: true, chanFn: chanVay(.5), aoFn(g, ch, o) { if (!o.back) coBeTron(g, o, '#fff6f0', toi(ch.shirt, .4)); } },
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
function khanDau(g, ch, r, K, o, kieu) { // khan bit dau: ran (soc o vuong), mo qua (den, chom nhon giua tran), van (cuon vong)
  const q = (x, y) => K.p(x * r, y * r), c = kieu === 'ran' ? '#efeae2' : (ch.khanMau || (kieu === 'van' ? '#2b2438' : '#241c2c')), e = toi(c, .5);
  if (kieu === 'van') { // khan van / khan xep: vong day quanh dau
    for (let i = 0; i < 3; i++) { const y = -.56 - i * .16, w = 1.12 - i * .07; g.beginPath(); g.moveTo(-r * w, r * (y + .04)); g.quadraticCurveTo(0, r * (y - .34), r * w, r * (y + .04)); St(g, r * .2 + 7, toi(c, .45)); g.beginPath(); g.moveTo(-r * w, r * (y + .04)); g.quadraticCurveTo(0, r * (y - .34), r * w, r * (y + .04)); St(g, r * .2, mix(c, '#ffffff', i * .07)); }
    return; }
  const dinh = o.back ? null : true;
  const path = () => { g.beginPath(); g.moveTo(-r * 1.1, r * .06); g.bezierCurveTo(-r * 1.28, -r * 1.02, -r * .6, -r * 1.2, 0, -r * 1.2); g.bezierCurveTo(r * .6, -r * 1.2, r * 1.28, -r * 1.02, r * 1.1, r * .06);
    if (dinh) { if (kieu === 'moqua') { g.quadraticCurveTo(...q(.86, -.5), ...q(.2, -.66)); g.lineTo(...q(0, -.4)); g.lineTo(...q(-.2, -.66)); g.quadraticCurveTo(...q(-.86, -.5), -r * 1.1, r * .06); } else { g.quadraticCurveTo(...q(.82, -.68), ...q(0, -.64)); g.quadraticCurveTo(...q(-.82, -.68), -r * 1.1, r * .06); } } else g.quadraticCurveTo(0, r * .5, -r * 1.1, r * .06); g.closePath(); };
  g.save(); path(); g.fillStyle = lg(g, -r, -r * 1.2, r, 0, [sang(c, .12), c, toi(c, .25)]); g.fill(); g.clip();
  if (kieu === 'ran') { const s = rgba(ch.khanMau || '#33405f', .6); for (let i = -9; i <= 9; i++) curve(g, i * r * .15, -r * 1.25, i * r * .19 + K.T * r * .2, -r * .7, i * r * .17, r * .2, r * .05, s); for (let y = -1.1; y < .2; y += .17) curve(g, -r * 1.3, r * y + r * .1, 0, r * y - r * .14, r * 1.3, r * y + r * .1, r * .05, s); }
  g.restore(); path(); St(g, 4.5, kieu === 'ran' ? '#4a4760' : toi(c, .6));
  if (kieu === 'moqua') curve(g, ...q(-.7, -.76), ...q(0, -1.02), ...q(.7, -.76), 4, rgba('#8a7c9c', .55));
  // nut buoc: moqua duoi cam, ran sau gay ben trai
  if (kieu === 'ran') { const [x, y] = [-r * 1.06 + K.T * -r * .1, -r * .02]; lock(g, [x, y, x - r * .42, y - r * .06, x - r * .4, y + r * .3, x - r * .24, y + r * .16, x - r * .04, y + r * .46, x + r * .06, y + r * .14, x, y], '#efeae2', '#4a4760'); for (const k of [.1, .22]) line(g, [[x - r * .34, y + r * k], [x - r * .04, y + r * (k - .06)]], 5, rgba(ch.khanMau || '#33405f', .6)); E(g, x + r * .02, y + r * .04, r * .11, r * .14, '#e4ded4', .4); St(g, 3, '#4a4760'); }
}
function baLo(g, ch, o) { const D = ch.D, c = ch.baLoMau || '#e0574a', y0 = o.sy - 2, y1 = o.hipY - 2, w = D.sw * .66;
  R(g, -w, y0, w * 2, y1 - y0, 26, lg(g, -w, y0, w, y1, [sang(c, .2), c, toi(c, .32)])); St(g, 5, toi(c, .55));
  if (o.back) { R(g, -w * .7, y0 + (y1 - y0) * .48, w * 1.4, (y1 - y0) * .42, 14, toi(c, .12)); St(g, 3.5, toi(c, .55)); curve(g, -w * .5, y0 + 18, 0, y0 + 6, w * .5, y0 + 18, 5, toi(c, .45)); } }
function quaiBaLo(g, ch, o) { if (o.back) return; const c = ch.baLoMau || '#e0574a'; for (const sd of [-1, 1]) { const d = o.dx; curve(g, d + sd * o.sw * .34, o.sy - 18, d + sd * o.sw * .42, o.sy + 30, d + sd * o.sw * .34, o.hy - 6, 17, toi(c, .5)); curve(g, d + sd * o.sw * .34, o.sy - 18, d + sd * o.sw * .42, o.sy + 30, d + sd * o.sw * .34, o.hy - 6, 11, c); } }
const PK = {
  'non-la': { hat: 'nonla', quaiNon: true },
  'non-luoi-trai': { hat: 'cap' },
  'non-bao-hiem': { hat: 'helmet' },
  'kinh': { glasses: true },
  'khan-ran': { _ao(g, ch, o) { if (!o.back) khanRanVai(g, ch, o); else curve(g, -o.sw * .3, o.sy - 14, 0, o.sy + 4, o.sw * .3, o.sy - 14, 16, '#c9c6cf'); } },
  'khan-ran-dau': { hat: null, _dau(g, ch, r, K, o) { khanDau(g, ch, r, K, o, 'ran'); } },
  'khan-mo-qua': { hat: null, _dau(g, ch, r, K, o) { khanDau(g, ch, r, K, o, 'moqua'); } },
  'khan-van': { _dau(g, ch, r, K, o) { khanDau(g, ch, r, K, o, 'van'); } },
  'tai-beo': { _dau(g, ch, r, K) { const c = ch.hatCol || '#6f8a4a', d = K.T * r * .06;
    g.beginPath(); g.moveTo(-r * .92 + d, -r * .62); g.bezierCurveTo(-r * .8 + d, -r * 1.44, r * .8 + d, -r * 1.44, r * .92 + d, -r * .62); g.closePath(); g.fillStyle = lg(g, -r, -r * 1.3, r, -r * .5, [sang(c, .2), c, toi(c, .25)]); g.fill(); St(g, 4.5, toi(c, .55));
    g.beginPath(); g.moveTo(-r * 1.34 + d, -r * .44); g.quadraticCurveTo(-r * .8 + d, -r * .84, d, -r * .84); g.quadraticCurveTo(r * .8 + d, -r * .84, r * 1.34 + d, -r * .44); g.quadraticCurveTo(r * .7 + d, -r * .5, d, -r * .5); g.quadraticCurveTo(-r * .7 + d, -r * .5, -r * 1.34 + d, -r * .44); g.closePath(); g.fillStyle = toi(c, .1); g.fill(); St(g, 4.5, toi(c, .55)); curve(g, -r * .98 + d, -r * .56, d, -r * .78, r * .98 + d, -r * .56, 2.5, rgba(sang(c, .5), .6)); } },
  'no-toc': { _dau(g, ch, r, K, o) { if (o.back) return; const [x, y] = K.p(r * .62, -r * .76), c = ch.tie || '#ff5f74'; g.save(); g.translate(x, y); g.rotate(.4); for (const sd of [-1, 1]) lock(g, [0, 0, sd * r * .3, -r * .26, sd * r * .34, -r * .02, sd * r * .36, r * .2, 0, 0], c, toi(c, .5)); E(g, 0, 0, r * .08, r * .09, sang(c, .2)); St(g, 3, toi(c, .5)); g.restore(); } },
  'khan-quang': { _ao(g, ch, o) { if (o.back) return; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(o.dx + sd * o.sw * .23, o.sy - 10); g.lineTo(o.dx + sd * 3, o.sy + 24); g.lineTo(o.dx + sd * 24, o.sy + 56); g.lineTo(o.dx - sd * 6, o.sy + 22); g.closePath(); g.fillStyle = '#d8342c'; g.fill(); St(g, 3, '#8a1c1c'); } E(g, o.dx, o.sy + 23, 10, 8, '#e8473a'); St(g, 3, '#8a1c1c'); } },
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
const NU = { gioi: 'nu', moi: '#d9637a', D: { sw: 110, hw: 112, aw: 29, lw: 35 } };
const MAU = {
  'be-trai': { age: 'kid', hairStyle: 'chom', hair: '#2e1d1c', shirt: '#ffb13d', pants: '#3f6fb0', do: 'thun-dui', pk: ['chan-dat'], seed: 11 },
  'be-gai': { age: 'kid', gioi: 'nu', hairStyle: 'pigtails', hair: '#35201c', shirt: '#f2748c', pants: '#b84a6a', do: 'ao-vay', pk: ['dep-le'], seed: 12 },
  'cau-be': { age: 'teen', hairStyle: 'gaoDua', hair: '#2a1b1d', do: 'dong-phuc', pk: ['ba-lo'], baLoMau: '#3d7fc4', seed: 13 },
  'co-be': { age: 'teen', gioi: 'nu', moi: '#d9637a', D: { sw: 100, hw: 102, aw: 27, lw: 32 }, hairStyle: 'tet', hair: '#2b1a1a', do: 'dong-phuc', pk: [], seed: 14 },
  'anh': { age: 'adult', hairStyle: 'reNgoi', hair: '#2a1a1a', shirt: '#4d86c8', pants: '#343d5e', do: 'so-mi', D: { sw: 128, hw: 106 }, seed: 15 },
  'chi': { age: 'adult', ...NU, hairStyle: 'long', hair: '#2a1718', shirt: '#7ec4c0', do: 'ao-dai', seed: 16 },
  'bo': { age: 'adult', hairStyle: 'cua', hair: '#231a1c', skin: '#eab892', shirt: '#6d7a52', pants: '#3a3430', do: 'ba-ba', stubble: true, pk: ['khan-ran', 'dep-le'], D: { sw: 136, hw: 114, aw: 36, lw: 41 }, seed: 17 },
  'me': { age: 'adult', ...NU, hairStyle: 'buocThap', hair: '#2b1918', tie: '#e8884a', shirt: '#c9577a', pants: '#3d2f4a', do: 'ba-ba', pk: ['dep-le'], seed: 18 },
  'chu': { age: 'adult', hairStyle: 'bald', hair: '#3a2c2a', skin: '#e3ab84', pants: '#4a5a46', do: 'ba-lo', mustache: '#3a2c2a', pk: ['dep-to-ong'], D: { sw: 130, hw: 126, aw: 35, lw: 40 }, seed: 19 },
  'co': { age: 'adult', ...NU, D: { sw: 116, hw: 124, aw: 31, lw: 37 }, hairStyle: 'uon', hair: '#3a2220', shirt: '#7a5ab0', do: 'do-bo', pk: ['dep-to-ong'], seed: 20 },
  'ong': { age: 'old', hairStyle: 'short', hair: '#d9d5de', skin: '#eec09c', shirt: '#8a6a4a', pants: '#3a3038', do: 'ba-ba', mustache: '#d9d5de', pk: ['dep-le'], seed: 21 },
  'ba': { age: 'old', gioi: 'nu', D: { sw: 106, hw: 114, aw: 29, lw: 34 }, hairStyle: 'buiThap', hair: '#cfcad4', skin: '#f3c9a8', shirt: '#6a7fa8', pants: '#35303e', do: 'ba-ba', pk: ['dep-le'], seed: 22 },
};

// NGUOI(ten, o): o.do = bo do, o.pk = danh sach phu kien (thay danh sach cua mau), o.them = phu kien them vao, o.mau = ghi de bat ky thuoc tinh nv
function NGUOI(ten, o = {}) {
  const M = MAU[ten]; if (!M) throw new Error(`NGUOI: khong co mau "${ten}" (co: ${Object.keys(MAU).join(', ')})`);
  const tenDo = o.do || M.do, bo = DO[tenDo]; if (!bo) throw new Error(`NGUOI: khong co bo do "${tenDo}" (co: ${Object.keys(DO).join(', ')})`);
  const pk = [...(o.pk || M.pk || []), ...(o.them || [])];
  const spec = Object.assign({}, M);
  if (o.do && o.do !== M.do) delete spec.shorts;
  const macDinh = Object.assign({}, bo); for (const k of ['shirt', 'pants']) if (o.do !== tenDo && M[k]) delete macDinh[k]; // mau rieng cua mau nguoi giu nguyen voi bo do goc
  Object.assign(spec, macDinh);
  if (tenDo === 'dong-phuc' && spec.gioi === 'nu') Object.assign(spec, { shorts: true, chanFn: chanVay(.52, '#2c3a6b') });
  const lop = { _ao: [], _dau: [], _sau: [], _truoc: [] };
  for (const p of pk) { const q = PK[p]; if (!q) throw new Error(`NGUOI: khong co phu kien "${p}" (co: ${Object.keys(PK).join(', ')})`);
    for (const k in q) if (lop[k]) lop[k].push(q[k]); else spec[k] = q[k]; }
  Object.assign(spec, o.mau || {});
  delete spec.do; delete spec.pk;
  const noi = (ds, goc) => ds.length || goc ? (...a) => { if (goc) goc(...a); for (const f of ds) f(...a); } : undefined;
  spec.aoFn = noi(lop._ao, spec.aoFn); spec.dauFn = noi(lop._dau, spec.dauFn); spec.sauFn = noi(lop._sau, spec.sauFn); spec.truocFn = noi(lop._truoc, spec.truocFn);
  spec.D = Object.assign({}, M.D || {}, (o.mau || {}).D || {});
  const ch = nv(spec); ch.ten = ten;
  return ch;
}
