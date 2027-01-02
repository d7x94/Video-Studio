// chars.js - nhan vat chibi: khop tay 2 doan, buoc khong truot, mat bieu cam, anh sang theo canh.
const INK = '#3b2140';
// ty le: hy = tam dau, sy = vai, hy2 = hong (y am = len tren). Khop voi bang NG cua nghieng.js
const AGE = {
  kid:   { r: 88, hy: -312, sy: -216, hy2: -122, sw: 86, hw: 94, a: 46, b: 44, aw: 25, lw: 29, hand: 20, foot: 26, stride: 140 },
  adult: { r: 88, hy: -436, sy: -336, hy2: -196, sw: 112, hw: 98, a: 76, b: 70, aw: 30, lw: 36, hand: 19, foot: 32, stride: 210 },
  old:   { r: 86, hy: -384, sy: -288, hy2: -166, sw: 106, hw: 102, a: 66, b: 62, aw: 28, lw: 33, hand: 20, foot: 30, stride: 150 },
  teen:  { r: 86, hy: -392, sy: -296, hy2: -172, sw: 98, hw: 96, a: 66, b: 62, aw: 27, lw: 32, hand: 19, foot: 28, stride: 180 }
};
function nv(spec) { const d = Object.assign({ age: 'adult', skin: '#ffd9bd', hair: '#4a2c2a', hairStyle: 'short', shirt: '#4d86d6', shirtType: 'tee', pants: '#3c4668', shoe: '#e8e4ee', iris: '#6b3b24', hatCol: '#e8503a', seed: 1 }, spec); d.D = Object.assign({}, AGE[d.age], spec.D || {}); return d; }

const FACE = {
  n:       { e: 'o', b: 0, bl: 0, m: 'smile' },
  happy:   { e: 'happy', b: -.05, bl: .2, m: 'grin' },
  smile:   { e: 'o', b: -.05, bl: 0, m: 'smile' },
  laugh:   { e: 'happy', b: -.1, bl: .5, m: 'open' },
  surprise:{ e: 'wide', b: -.15, bl: 1, m: 'o' },
  awe:     { e: 'star', b: -.12, bl: .8, m: 'open' },
  sad:     { e: 'o', b: -.35, bl: .2, m: 'frown', look: [0, .5] },
  cry:     { e: 'closed', b: -.45, bl: .1, m: 'wail', tear: 1 },
  oa:      { e: 'squeeze', b: -.55, bl: .15, m: 'bawl', tear: 1 },
  angry:   { e: 'angry', b: .42, bl: -.2, m: 'shout' },
  grumpy:  { e: 'half', b: .28, bl: -.2, m: 'pout' },
  worry:   { e: 'o', b: -.32, bl: .4, m: 'wavy' },
  scared:  { e: 'shock', b: -.35, bl: 1, m: 'wavy' },
  sleep:   { e: 'sleep', b: -.05, bl: -.1, m: 'flat' },
  sleepy:  { e: 'half', b: -.1, bl: -.1, m: 'o' },
  det:     { e: 'o', b: .25, bl: 0, m: 'flat' },
  smug:    { e: 'half', b: .1, bl: .3, m: 'grin' },
  calm:    { e: 'closed', b: -.1, bl: .1, m: 'smile' },
  shy:     { e: 'o', b: -.25, bl: .3, m: 'wavy', blush: 1, look: [.6, .3] },
  tender:  { e: 'soft', b: -.22, bl: 0, m: 'smile', look: [0, .2] },
  flat:    { e: 'o', b: .02, bl: 0, m: 'flat' }
};

// Khoi dau 2.5D: diem tren mat (ban nhin thang) dat len khoi cau det roi xoay theo huong nhin, chieu lai ra 2D.
// turn -1..1 (1 la goc 3/4 nhin sang phai man hinh), nod duong la cui, am la ngang. turn = 0, nod = 0 thi giu nguyen hinh nhin thang.
//   p(x, y, z): vi tri sau khi xoay; z theo don vi r, bo trong thi nam tren mat cau
//   dan(g, x, y, ve, cao): ve mot bo phan quanh goc (0,0) nhu dan tren mat cau, tu hep lai khi quay ra mep; cao la do nho khoi mat cau
function khoiDau(r, turn, nod = 0) {
  const T = Math.sin(clamp(turn, -1, 1) * Math.PI / 2), a = T * .59, b = clamp(nod, -1.4, 1.4) * .25;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const mat = (x, y) => Math.sqrt(Math.max(.03, 1 - x * x - .3 * y * y));
  const xoay = (x, y, z) => { const z1 = z * ca - x * sa; return [(x * ca + z * sa) * r, (y * cb + z1 * sb) * r]; };
  const p = (X, Y, z) => { const x = X / r, y = Y / r; return xoay(x, y, z ?? mat(x, y)); };
  const dan = (g, X, Y, ve, cao = 0) => {
    const x = X / r, y = Y / r, z = mat(x, y), zx = -x / z, zy = -.3 * y / z;
    const xx = ca + zx * sa, xy = zy * sa, yx = (zx * ca - sa) * sb, yy = cb + zy * ca * sb;
    if (xx < .06 || xx * yy - xy * yx < .04) return; // da khuat sau mep mat
    const [px, py] = xoay(x, y, z + cao); g.save(); g.transform(xx, yx, xy, yy, px, py); ve(); g.restore();
  };
  // gan(sd), xa(sd): ben mat sd (-1 trai, 1 phai) dang huong ve nguoi xem hay dang khuat, 0..1
  return { r, T, b, p, dan, gan: sd => Math.max(0, -T * sd), xa: sd => Math.max(0, T * sd) };
}
// vien dau: ben khuat lom o thai duong, phinh o ma; cam lech theo huong nhin
function headPath(g, r, T = 0, J = 0) { const m = T < 0 ? -1 : 1, k = Math.abs(T), X = x => m * x * r;
  g.beginPath(); g.moveTo(0, -r);
  g.bezierCurveTo(X(.62), -r, X(1.05 + .05 * k), -r * .56, X(1.02 - .045 * k), r * .02 * k); g.bezierCurveTo(X(1.06 + .01 * k), r * (.5 + .1 * J), X(.7 + .16 * k + .14 * J), r * (.9 + .02 * k), X(.2 * k), r * (.91 + .015 * k));
  g.bezierCurveTo(X(-.7 + .24 * k - .14 * J), r * .9, X(-1.06 + .02 * k), r * (.5 + .06 * k + .1 * J), X(-1.02 - .02 * k), 0); g.bezierCurveTo(X(-1.05 - .03 * k), -r * .56, X(-.62), -r, 0, -r); g.closePath(); }

function eye(g, x, y, rx, ry, ch, f, side, blink, look) {
  const k = f.e; g.save(); g.translate(x, y);
  const lash = (yy, lift, w) => { g.beginPath(); g.moveTo(-rx * 1.08, yy + lift * .5); g.quadraticCurveTo(0, yy - lift, rx * 1.08, yy + lift * .5); St(g, w, INK); };
  if (k === 'happy') { g.beginPath(); g.moveTo(-rx, ry * .22); g.quadraticCurveTo(0, -ry * .68, rx, ry * .22); St(g, rx * .34, INK); g.restore(); return; }
  if (k === 'squeeze') { line(g, [[-side * rx * -.9, -ry * .34], [-side * rx * .55, ry * .06], [-side * rx * -.9, ry * .42]], rx * .34, INK); g.restore(); return; }
  if (k === 'closed' || k === 'sleep' || blink > .85) { g.beginPath(); g.moveTo(-rx, 0); g.quadraticCurveTo(0, k === 'sleep' ? ry * .28 : ry * .5, rx, 0); St(g, rx * .3, INK); line(g, [[side * rx, 0], [side * rx * 1.35, -ry * .12]], rx * .18, INK); g.restore(); return; }
  let open = 1 - blink; const cut = k === 'half' ? .42 : k === 'soft' ? .2 : k === 'angry' ? .16 : 0;
  const sc = k === 'wide' || k === 'shock' ? 1.1 : 1; g.scale(sc, sc * Math.max(.12, open));
  g.save(); g.beginPath();
  if (k === 'angry') { g.moveTo(-rx * 1.3, side < 0 ? -ry * 1.3 : -ry * .15); g.lineTo(rx * 1.3, side < 0 ? -ry * .15 : -ry * 1.3); g.lineTo(rx * 1.3, ry * 1.3); g.lineTo(-rx * 1.3, ry * 1.3); }
  else g.rect(-rx * 1.3, -ry + cut * 2 * ry, rx * 2.6, ry * 2.4);
  g.clip();
  E(g, 0, 0, rx, ry, lg(g, 0, -ry, 0, ry, [[0, '#d9cfe6'], [.35, '#fff'], [1, '#fff']]));
  const lx = (look[0]) * rx * .24, ly = (look[1]) * ry * .2;
  g.save(); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.clip();
  const ir = k === 'shock' ? .46 : .82, iy = k === 'shock' ? .46 : .84;
  E(g, lx, ly + ry * .06, rx * ir, ry * iy, lg(g, 0, ly - ry * .8, 0, ly + ry * .9, [[0, '#1c0c18'], [.45, toi(ch.iris, .25)], [1, sang(ch.iris, .38)]]));
  E(g, lx, ly + ry * .02, rx * ir * .5, ry * iy * .5, '#180a14');
  E(g, lx, ly + ry * iy * .56, rx * ir * .55, ry * iy * .2, rgba(sang(ch.iris, .65), .75));
  g.restore();
  E(g, lx - rx * .3, ly - ry * .34, rx * .3, ry * .25, '#fff'); E(g, lx + rx * .34, ly + ry * .34, rx * .14, ry * .11, '#fff');
  if (k === 'star') { sao4(g, lx + rx * .2, ly - ry * .2, rx * .42, '#ffffff'); }
  g.restore();
  if (k === 'angry') { line(g, [[-rx * 1.1, side < 0 ? -ry * 1.12 : -ry * .25], [rx * 1.1, side < 0 ? -ry * .25 : -ry * 1.12]], rx * .3, INK); }
  else { const yy = -ry + cut * 2 * ry; lash(yy + (cut ? 0 : ry * .1), cut ? ry * .08 : ry * .28, rx * .3); line(g, [[side * rx * 1.02, yy + ry * .28], [side * rx * 1.36, yy + ry * .02]], rx * .18, INK); }
  g.restore();
}

function mouth(g, r, m, talk, t) {
  const w = r * .17; g.save();
  if (talk > .05) { const o = .3 + talk * .7; g.beginPath(); g.moveTo(-w * .95, -3); g.quadraticCurveTo(0, -1, w * .95, -3); g.bezierCurveTo(w * .7, w * 1.3 * o, -w * .7, w * 1.3 * o, -w * .95, -3); g.fillStyle = '#7a2740'; g.fill(); St(g, 4, INK); g.save(); g.clip(); E(g, 0, w * 1.02 * o, w * .5, w * .42 * o, '#ff8590'); g.restore(); g.restore(); return; }
  g.lineCap = 'round';
  if (m === 'smile') curve(g, -w * .7, -2, 0, w * .62, w * .7, -2, 5.5, INK);
  if (m === 'flat') line(g, [[-w * .5, 3], [w * .5, 3]], 5.5, INK);
  if (m === 'frown') curve(g, -w * .6, 8, 0, -w * .4, w * .6, 8, 5.5, INK);
  if (m === 'pout') { curve(g, -w * .5, 6, 0, -w * .3, w * .5, 6, 6, INK); curve(g, -w * .28, 14, 0, 18, w * .28, 14, 3.5, rgba(INK, .5)); }
  if (m === 'wavy') { g.beginPath(); g.moveTo(-w * .7, 6); g.quadraticCurveTo(-w * .35, -5, 0, 4); g.quadraticCurveTo(w * .35, 12, w * .7, 1); St(g, 5.5, INK); }
  if (m === 'o') { E(g, 0, 7, w * .34, w * .46, '#7a2740'); St(g, 4.5, INK); }
  if (m === 'chew') { const q = Math.sin(t * 13); E(g, q * 5, 5, w * .5, w * (.2 + .18 * Math.abs(q)), '#7a2740'); St(g, 4.5, INK); }
  if (m === 'grin' || m === 'open') { const d = m === 'open' ? 1.35 : .85; g.beginPath(); g.moveTo(-w, -4); g.quadraticCurveTo(0, 1, w, -4); g.bezierCurveTo(w * .8, w * d * 1.3, -w * .8, w * d * 1.3, -w, -4); g.fillStyle = '#7a2740'; g.fill(); St(g, 4.5, INK); g.save(); g.clip(); E(g, 0, w * d * 1.05, w * .55, w * .4, '#ff8590'); g.fillStyle = '#fff'; g.fillRect(-w * .82, -4, w * 1.64, 7); g.restore(); }
  if (m === 'bawl') { const q = 1 + .12 * Math.sin(t * 17); g.beginPath(); g.moveTo(-w * 1.15, w * 1.05 * q); g.quadraticCurveTo(-w, -w * .55, 0, -w * .5); g.quadraticCurveTo(w, -w * .55, w * 1.15, w * 1.05 * q); g.quadraticCurveTo(0, w * .5, -w * 1.15, w * 1.05 * q); g.closePath(); g.fillStyle = '#7a2740'; g.fill(); St(g, 5, INK); g.save(); g.clip(); E(g, 0, w * .75, w * .6, w * .34, '#ff8590'); g.restore(); }
  if (m === 'shout' || m === 'wail') { g.beginPath(); g.moveTo(-w * .8, m === 'wail' ? 10 : 0); g.quadraticCurveTo(0, -12, w * .8, m === 'wail' ? 10 : 0); g.quadraticCurveTo(w * .6, w * 1.5, 0, w * 1.45); g.quadraticCurveTo(-w * .6, w * 1.5, -w * .8, m === 'wail' ? 10 : 0); g.fillStyle = '#7a2740'; g.fill(); St(g, 4.5, INK); g.save(); g.clip(); E(g, 0, w * 1.5, w * .52, w * .45, '#ff8590'); g.restore(); }
  g.restore();
}

// ---------- toc ----------
function hairGrad(g, ch, r) { return lg(g, -r * .7, -r * 1.2, r * .6, r * .9, [[0, sang(ch.hair, .16)], [.4, ch.hair], [1, toi(ch.hair, .42)]]); }
function lock(g, pts, fill, edge) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); g.closePath(); g.fillStyle = fill; g.fill(); if (edge) St(g, 4, edge); }
// mang toc xoa sau lung (long, raincoat): nhin truoc thi drawBody ve truoc than, khong thi toc trum len co va nguc; nhin tu sau lung, hoac goi thang head, thi ve o head
const TOC_XOA = ['long', 'raincoat'];
const lacToc = (ch, st, r) => (st.sway || 0) + noise(st.t * 1.1 + ch.seed * 7, 3) * r * .03;
function tocXoa(g, ch, r, sway, K) {
  const h = hairGrad(g, ch, r), e = toi(ch.hair, .55);
  g.save(); g.translate(-K.T * r * .1, 0); lock(g, [-r * 1.08, -r * .3, -r * 1.3, r * .9, -r * 1.0 + sway, r * 1.75, -r * .5, r * 1.6, 0, r * 1.95, r * .5, r * 1.6, r * 1.0 + sway, r * 1.75, r * 1.3, r * .9, r * 1.08, -r * .3, 0, -r * 1.75, -r * 1.08, -r * .3], h, e); g.restore();
}
function hairBack(g, ch, r, sway, K) {
  const h = hairGrad(g, ch, r), e = toi(ch.hair, .55), s = ch.hairStyle, T = K.T;
  const M = typeof TOC !== 'undefined' && TOC[s];
  g.save(); g.translate(-T * r * .1, 0);
  if (M && M.sau) M.sau(g, ch, r, sway, K, h, e);
  if (s === 'bob') { lock(g, [-r * 1.12, -r * .3, -r * 1.34, r * .55, -r * 1.02 + sway, r * .98, -r * .6, r * .9, 0, r * .72, r * .6, r * .9, r * 1.02 + sway, r * .98, r * 1.34, r * .55, r * 1.12, -r * .3, 0, -r * 1.8, -r * 1.12, -r * .3], h, e); }
  if (s === 'bun' || s === 'granny') { E(g, 0, -r * 1.02, r * .44, r * .36, h); St(g, 4, e); curve(g, -r * .3, -r * 1.05, 0, -r * 1.3, r * .3, -r * 1.0, 4, rgba(e, .6)); }
  g.restore();
  if (s === 'pigtails') for (const sd of [-1, 1]) bimToc(g, ch, r, sway, K, sd);
  // duoi ngua buoc phia sau: quay sang phai thi vong qua sau dau sang ben trai
  if (s === 'pony') { const k = 1 - 2.2 * Math.max(0, T); g.save(); g.translate(r * .7 * k, -r * .6); g.scale(k, 1); g.rotate(sway / r); lock(g, [0, -r * .2, r * .8, -r * .1, r * .66, r * .8, r * .56, r * 1.2, r * .3, r * .9, r * .1, r * .6, -r * .1, r * .2, -r * .2, 0, 0, -r * .2], h, e); g.restore(); }
}
function bimToc(g, ch, r, sway, K, sd) {
  const h = hairGrad(g, ch, r), e = toi(ch.hair, .55), [x, y] = K.p(sd * r * .9, -r * .28, 0);
  g.save(); g.translate(x + sd * r * .1 * K.gan(sd), y); g.rotate(sd * -.12 + sway / r * .8); lock(g, [0, -r * .12, sd * r * .72, -r * .12, sd * r * .62, r * .62, sd * r * .56, r * .98, sd * r * .3, r * .82, sd * r * .16, r * .9, -sd * r * .04, r * .4, -sd * r * .1, r * .14, 0, -r * .12], h, e); curve(g, sd * r * .18, r * .05, sd * r * .42, r * .3, sd * r * .36, r * .68, 4, rgba(e, .6)); E(g, sd * r * .06, 0, r * .12, r * .17, ch.tie || '#ff6f61', sd * -.5); St(g, 4, toi(ch.tie || '#ff6f61', .5)); g.restore();
}
// mai toc nam tren khoi cau nen chay theo mat; ben gan nguoi xem hien toc sau tai, ben khuat chan toc rut len
function hairFront(g, ch, r, K) {
  const s = ch.hairStyle, h = hairGrad(g, ch, r), e = toi(ch.hair, .55);
  const T = K.T, dai = s === 'bob' || s === 'long' || s === 'raincoat', q = (x, y) => K.p(x * r, y * r);
  const Q = (a, b, c, d) => g.quadraticCurveTo(...q(a, b), ...q(c, d));
  const mep = sd => [sd * r * (1.07 + .03 * K.gan(sd) - .11 * K.xa(sd)), r * (.1 - .25 * K.xa(sd))];           // vom toc gap vien dau
  const tai = sd => K.gan(sd) ? K.p(sd * r * 1.07, r * .1, 0) : mep(sd);                                      // chan toc truoc tai
  const gay = sd => { const k = sm((K.gan(sd) - .2) / .45), m = mep(sd); return [lerp(m[0], sd * r * .8, k), lerp(m[1], r * (dai ? .8 : .6), k)]; }; // toc sau tai
  const G1 = sd => { const m = mep(sd), n = gay(sd); return [lerp(m[0], n[0], .3) + sd * r * .03 * K.gan(sd), lerp(m[1], n[1], .6)]; };
  const G2 = sd => { const a = tai(sd), n = gay(sd); return [lerp(a[0], n[0], .2), lerp(a[1], n[1], .55)]; };
  g.save();
  const M = typeof TOC !== 'undefined' && TOC[s];
  if (M && M.truoc) { M.truoc(g, ch, r, K, h, e); g.restore(); return; }
  if (s === 'bald') {
    for (const sd of [-1, 1]) { const gn = K.gan(sd), n = gay(sd), z = (x, y) => gn ? K.p(sd * x * r, y * r, .3 * (1 - Math.abs(x - .9))) : [sd * r * lerp(x, Math.max(x, 1), K.xa(sd) * .8) * (1 - .03 * K.xa(sd)), y * r];
      const v = [sd * r * lerp(.72, .84, K.xa(sd)), -r * .66], m = mep(sd), k = Math.min(1, gn / .3), t0 = lerp(.12, .1, k), noi = (a, b) => a.map((c, i) => lerp(c, b[i], k));
      lock(g, [...v, sd * r * (1.22 - .04 * gn), -r * .5, sd * r * (1.08 + .02 * gn), r * t0, ...(gn ? [...G1(sd), ...n, ...G2(sd), ...noi(z(1.08, .12), z(.96, .1))] : []), ...noi(z(1.02, .3), z(.93, .08)), ...z(.9, .06), ...z(.98, -.26), ...v], h, e); }
    curve(g, -r * .2 + T * r * .12, -r * .96, 0, -r * 1.16, r * .22 + T * r * .12, -r * 1.0, 6, ch.hair); E(g, -r * .32, -r * .7, r * .24, r * .1, 'rgba(255,255,255,.35)', -.4); g.restore(); return; }
  // mai toc: vom dau + cac lon mai
  const top = -r * 1.09;
  const lui = -T * r * .05; g.beginPath(); g.moveTo(...mep(-1));
  g.bezierCurveTo(-r * 1.22 + lui, -r * .62, -r * .74 + lui, top, lui, top); g.bezierCurveTo(r * .74 + lui, top, r * 1.22 + lui, -r * .62, ...mep(1));
  if (K.gan(1)) { g.quadraticCurveTo(...G1(1), ...gay(1)); g.quadraticCurveTo(...G2(1), ...tai(1)); }
  if (s === 'bob' || s === 'long' || s === 'pigtails' || s === 'raincoat') { // mai ngang re lon
    Q(.9, -.1, .86, -.3); Q(.72, -.18, .56, -.2); Q(.52, -.38, .44, -.46); Q(.3, -.22, .06, -.2); Q(.1, -.36, .04, -.48); Q(-.14, -.2, -.42, -.2); Q(-.38, -.34, -.44, -.46); Q(-.62, -.2, -.84, -.24); g.quadraticCurveTo(...q(-.92, -.06), ...tai(-1));
  } else if (s === 'spiky' || s === 'boy' || s === 'messy') {
    Q(.96, -.14, .8, -.36); Q(.66, -.22, .52, -.2); Q(.5, -.4, .36, -.5); Q(.2, -.28, -.04, -.22); Q(.02, -.42, -.1, -.54); Q(-.3, -.3, -.56, -.24); Q(-.54, -.4, -.62, -.5); Q(-.88, -.28, -.9, -.1); g.quadraticCurveTo(...q(-1.0, -.04), ...tai(-1));
  } else if (s === 'granny' || s === 'bun') { // chai nguoc re giua
    Q(.96, -.3, .62, -.56); Q(.24, -.72, 0, -.76); Q(-.24, -.72, -.62, -.56); g.quadraticCurveTo(...q(-.96, -.3), ...tai(-1));
  } else { // short / adult man
    Q(.98, -.12, .86, -.42); Q(.5, -.66, .2, -.5); Q(-.1, -.34, -.46, -.42); Q(-.3, -.5, -.24, -.62); Q(-.6, -.46, -.86, -.42); g.quadraticCurveTo(...q(-.98, -.12), ...tai(-1));
  }
  if (K.gan(-1)) { g.quadraticCurveTo(...G2(-1), ...gay(-1)); g.quadraticCurveTo(...G1(-1), ...mep(-1)); }
  g.closePath(); g.fillStyle = h; g.fill(); St(g, 4, e);
  if (s === 'spiky' || s === 'messy') { for (const [a, l] of [[-.75, .34], [-.3, .4], [.2, .3], [.66, .36]]) { const x = Math.sin(a) * r * 1.02, y = -Math.cos(a) * r * 1.03; lock(g, [x - r * .2, y + r * .14, x - r * .02, y - r * .06, x + Math.sin(a) * r * l + r * .06, y - r * l * .62, x + r * .16, y - r * .02, x + r * .2, y + r * .16], h, null); curve(g, x - r * .16, y + r * .06, x, y - r * .06, x + Math.sin(a) * r * l + r * .06, y - r * l * .62, 4, e); curve(g, x + Math.sin(a) * r * l + r * .06, y - r * l * .62, x + r * .15, y - r * .04, x + r * .2, y + r * .1, 4, e); } }
  if (s === 'bob' || s === 'long' || s === 'pigtails') {
    for (const sd of [-1, 1]) { const z = (x, y) => K.gan(sd) ? K.p(sd * (x + .04 * Math.min(1, K.gan(sd) / .3)) * r, y * r, 0) : [sd * x * r * (1 - .05 * K.xa(sd)), y * r]; lock(g, [...z(.98, -.4), ...z(1.14, .1), ...z(.98, .52), ...z(.84, .2), ...z(.82, -.24), ...z(.9, -.4), ...z(.98, -.4)], h, null); }
    curve(g, lui, top + 6, ...q(-.1, -.66), ...q(-.2, -.5), 3.5, rgba(e, .55)); curve(g, r * .1 + lui, top + 8, ...q(.46, -.7), ...q(.5, -.46), 3.5, rgba(e, .55)); }
  if (s === 'granny' || s === 'bun') { g.clip(); for (let i = -3; i <= 3; i++) curve(g, ...q(i * .13, -.76), i * r * .3 + T * r * .1, -r * .94, i * r * .16 + lui, -r * 1.06, 3, rgba(e, .4)); }
  // vong sang toc
  g.save(); g.globalAlpha = .34; g.beginPath(); g.moveTo(-r * .72, -r * .62); g.quadraticCurveTo(0, -r * 1.02, r * .66, -r * .66); St(g, r * .1, sang(ch.hair, .55)); g.globalAlpha = .5; g.beginPath(); g.moveTo(-r * .52, -r * .75); g.quadraticCurveTo(-r * .3, -r * .86, -r * .08, -r * .87); St(g, r * .05, '#fff1dd'); g.restore();
  g.restore();
}
function hat(g, ch, r, K) {
  const T = K.T, dx = T * r * .34, cui = Math.sin(K.b) * r * .4; // cui dau thi mu sup xuong tran
  const giuDinh = h => g.scale(1, 1 + Math.max(0, cui) / (r * h)); // keo dai mu khi sup xuong de dinh khong tut (h: chieu cao mu, nho hon thi keo nhieu hon), khong thi chom toc loi len tren mu
  if (ch.hat === 'hood') for (const sd of [-1, 1]) { const k = K.gan(sd); if (k < .02) continue; // mep mu trum ben gan nguoi xem che tai
    const A = (x0, y0, x1, y1) => [sd * r * lerp(x0, x1, k), r * lerp(y0, y1, k)], a = A(.72, -.74, .42, -.94), b = A(1.26, -.1, .74, -.2), c = A(1.02, .5, .66, .55), d = A(.7, .76, .46, .92);
    g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...d); g.lineTo(sd * r * 1.12, r * .96); g.quadraticCurveTo(sd * r * 1.3, -r * .3, sd * r * .72, -r * 1.02); g.closePath(); g.fillStyle = lg(g, -r, -r, r, r, [sang(ch.shirt, .28), ch.shirt, toi(ch.shirt, .4)]); g.fill();
    g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...d); St(g, 5, toi(ch.shirt, .6)); }
  if (ch.hat === 'nonla') { g.save(); g.translate(-dx * .05, -r * .58 + cui); g.rotate(-.04); giuDinh(.6);
    g.beginPath(); g.moveTo(-r * 1.56, r * .06); g.quadraticCurveTo(-r * .7, -r * .3, 0, -r * 1.02); g.quadraticCurveTo(r * .7, -r * .3, r * 1.56, r * .06); g.quadraticCurveTo(0, r * .38, -r * 1.56, r * .06); g.closePath();
    g.fillStyle = lg(g, -r, -r * .8, r, r * .3, ['#fff0c4', '#e9c77e', '#b98f52']); g.fill(); St(g, 5, '#7c5a34');
    g.save(); g.clip(); for (let i = 1; i < 6; i++) curve(g, -r * 1.56 * i / 5.6, -r * 1.02 + i * r * .2, 0, -r * 1.02 + i * r * .27, r * 1.56 * i / 5.6, -r * 1.02 + i * r * .2, 2.5, 'rgba(124,90,52,.5)'); g.restore(); g.restore(); }
  if (ch.hat === 'helmet') { g.save(); g.translate(dx * .2, -r * .46 + cui); giuDinh(.72); g.beginPath(); g.moveTo(-r * 1.14, 0); g.bezierCurveTo(-r * 1.12, -r * .96, r * 1.12, -r * .96, r * 1.14, 0); g.quadraticCurveTo(T * r * .5, -r * .28, -r * 1.14, 0); g.fillStyle = rg(g, -r * .35, -r * .55, 0, r * 1.3, [sang(ch.hatCol, .5), ch.hatCol, toi(ch.hatCol, .35)]); g.fill(); St(g, 5, toi(ch.hatCol, .55)); curve(g, -r * .2, -r * .7, 0, -r * .76, r * .2, -r * .7, 9, toi(ch.hatCol, .25)); E(g, -r * .5, -r * .42, r * .2, r * .08, 'rgba(255,255,255,.6)', -.6); g.restore(); }
  if (ch.hat === 'cap') { g.save(); g.translate(dx * .2, -r * .56 + cui); giuDinh(.6); g.beginPath(); g.moveTo(-r * 1.02, 0); g.bezierCurveTo(-r * .96, -r * .82, r * .96, -r * .82, r * 1.02, 0); g.quadraticCurveTo(0, -r * .2, -r * 1.02, 0); g.fillStyle = lg(g, -r, -r * .6, r, 0, [sang(ch.hatCol, .25), ch.hatCol, toi(ch.hatCol, .35)]); g.fill(); St(g, 4.5, toi(ch.hatCol, .55)); g.beginPath(); const L = K.p(-r * .66, 0, .75)[0], R_ = K.p(r * .66, 0, .75)[0]; g.moveTo(L, -r * .1); g.quadraticCurveTo(K.p(0, 0, 1.9)[0], r * .3, R_, -r * .1); g.quadraticCurveTo((L + R_) / 2, -r * .18, L, -r * .1); g.fillStyle = toi(ch.hatCol, .2); g.fill(); St(g, 4, toi(ch.hatCol, .55)); E(g, 0, -r * .62, r * .09, r * .06, toi(ch.hatCol, .2)); g.restore(); }
  if (ch.hat === 'pot') { g.save(); g.translate(dx * .2, -r * .66 + cui); g.rotate(-.1); R(g, -r * .92, -r * .66, r * 1.84, r * .7, [r * .5, r * .5, 6, 6], lg(g, -r, 0, r, 0, ['#8e99ad', '#f2f5fa', '#aab4c6', '#6c768c'])); St(g, 5, '#3d4459'); R(g, -r * 1.02, -r * .04, r * 2.04, r * .14, r * .06, lg(g, -r, 0, r, 0, ['#b8c0d0', '#fff', '#7a849a'])); St(g, 4, '#3d4459'); for (const sd of [-1, 1]) { R(g, sd * r * .92 * (1 - .25 * K.gan(sd)) - r * .12, -r * .38, r * .24, r * .12, 6, '#3d4459'); } E(g, -r * .4, -r * .44, r * .1, r * .14, 'rgba(255,255,255,.8)', .5); g.restore(); }
}

// ---------- than, tay, chan ----------
function ik(sx, sy, tx, ty, a, b, bend) { let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1; const max = a + b - .5; if (d > max) { tx = sx + dx / d * max; ty = sy + dy / d * max; d = max; dx = tx - sx; dy = ty - sy; } d = Math.max(d, Math.abs(a - b) + 1); const ang = Math.atan2(dy, dx) + bend * Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); return [[sx + Math.cos(ang) * a, sy + Math.sin(ang) * a], [tx, ty]]; }
function limb(g, pts, w, col, edge) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.quadraticCurveTo(pts[1][0] * 1.0 + (pts[1][0] - (pts[0][0] + pts[2][0]) / 2) * .55, pts[1][1] + (pts[1][1] - (pts[0][1] + pts[2][1]) / 2) * .55, pts[2][0], pts[2][1]); St(g, w + 8, edge); St(g, w, col); }
function qpt(p0, c, p1, k) { return [(1 - k) * (1 - k) * p0[0] + 2 * (1 - k) * k * c[0] + k * k * p1[0], (1 - k) * (1 - k) * p0[1] + 2 * (1 - k) * k * c[1] + k * k * p1[1]]; }
// ve gop: vien truoc, to mau sau -> mot khoi lien, khong co duong vien ben trong
function capP(g, x0, y0, x1, y1, w) { const a = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.arc(x0, y0, w / 2, a + Math.PI / 2, a - Math.PI / 2); g.arc(x1, y1, w / 2, a - Math.PI / 2, a + Math.PI / 2); g.closePath(); }
function elP(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); }
function gop(g, ds, skin, edge, lw) { for (const d of ds) { d(); St(g, lw * 2, edge); } g.fillStyle = skin; for (const d of ds) { d(); g.fill(); } }
// hand: ban tay gang tron, ngon cai nho om sat long ban tay; +y cua he toa do rieng = huong cang tay ra dau ngon
function hand(g, x, y, ang, r, skin, kind, side) { if (kind === 'cam') { elP(g, x, y, r * .5, r * .5); g.fillStyle = skin; g.fill(); return; } // tay dang cam: namTay ve ca ban tay sau do vat, ve them o day la chong hai ban tay
  g.save(); g.translate(x, y); g.rotate(ang - Math.PI / 2); const edge = toi(skin, .4), lw = Math.max(3.2, r * .12), s = side || 1;
  const ds = [() => elP(g, 0, r * .44, r * .66, r * .76), () => capP(g, -s * r * .34, r * .06, -s * r * .66, r * .5, r * .34)];
  if (kind === 'open') for (const [k, l] of [[-.42, 1.26], [-.14, 1.42], [.14, 1.4], [.42, 1.22]]) ds.push(() => capP(g, k * r, r * .72, k * r * 1.25, r * l, r * .29));
  if (kind === 'point') ds.push(() => capP(g, s * r * .2, r * .6, s * r * .2, r * 1.7, r * .4));
  gop(g, ds, skin, edge, lw);
  R(g, -r * .4, -r * .34, r * .8, r * .62, 0, skin);
  curve(g, -s * r * .2, r * .22, -s * r * .34, r * .5, -s * r * .48, r * .62, lw * .6, edge);
  if (kind === 'open') { for (const k of [-.28, 0, .28]) line(g, [[k * r, r * .96], [k * r * 1.15, r * 1.16]], lw * .55, edge); }
  else if (kind === 'point') { for (const k of [.52, .82]) curve(g, -s * r * .42, r * k, -s * r * .16, r * (k + .2), s * r * .04, r * (k + .04), lw * .6, edge); }
  else { for (const k of [-.1, .22]) curve(g, s * r * k, r * .9, s * r * (k + .05), r * 1.02, s * r * k, r * 1.13, lw * .55, edge); }
  g.restore(); }
// tayCham: canh tay thoat tu ngoai khung vao, dau ngon tro dung (nx, ny) tren man hinh; ang = huong chi, r = co ban tay (px).
// Cho can canh cham mui, chi vao vat khi khong ve ca nguoi
function tayCham(g, nx, ny, ang, r, skin, ao) {
  const cx = Math.cos(ang), cy = Math.sin(ang), wx = nx - cx * r * 1.8 - cy * r * .2, wy = ny - cy * r * 1.8 + cx * r * .2; // ngon tro lech .2r khoi truc ban tay
  const xa = Math.max(17, 2900 / r), vong = d => d < 9 ? d * d * .012 : .972 + (d - 9) * .216; // tay ao dai qua mep khung o moi huong; vong xuong nhe roi thang
  const q = (d, n) => [wx - cx * r * d - cy * r * n, wy - cy * r * d + cx * r * n + r * vong(d)];
  const hinh = (ds, col, net) => { g.beginPath(); ds.forEach(([d, n], i) => { const p = q(d, n); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.lineJoin = 'round'; g.fillStyle = col; g.fill(); St(g, 6, net); };
  hinh([[-.2, -.42], [1.1, -.56], [2.6, -.72], [2.6, .72], [1.1, .56], [-.2, .42]], skin, toi(skin, .4));
  hinh([[2, -.92], [5, -1.08], [9, -1.3], [17, -1.7], [xa, -1.7], [xa, 1.7], [17, 1.7], [9, 1.3], [5, 1.08], [2, .92]], ao, toi(ao, .5));
  hinh([[2, -.96], [2.45, -1], [2.45, 1], [2, .96]], toi(ao, .12), toi(ao, .5));
  hand(g, wx, wy, ang, r, skin, 'point', 1);
}
// namTay: ban tay nam quanh canh do vat. Goc o giua long ban tay; long ban tay o phia -x, bon ngon om sang +x, ngon cai o tren
function namTay(g, x, y, r, rot, m, skin, lw) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(m, 1); const edge = toi(skin, .4); lw = lw || Math.max(3.5, r * .13);
  const ys = [-.42, -.08, .26, .58];
  const ds = [() => elP(g, -r * .3, r * .1, r * .62, r * .74), () => capP(g, -r * .42, -r * .42, r * .1, -r * .86, r * .44)];
  ys.forEach((k, i) => ds.push(() => capP(g, -r * .3, r * k, r * (.62 - (i === 3 ? .16 : i === 0 ? .04 : 0)), r * k, r * .38)));
  gop(g, ds, skin, edge, lw);
  for (const k of [-.25, .09, .42]) line(g, [[r * .08, r * k], [r * (k > .3 ? .56 : .72), r * k]], lw * .7, edge);
  curve(g, -r * .34, -r * .5, -r * .02, -r * .36, r * .18, -r * .6, lw * .7, edge);
  g.restore(); }
// ngonCam: ngon tay om do vat (ve sau do vat). truc = goc cua can/canh dang cam, m = 1: long ban tay ben trai
function ngonCam(g, x, y, truc, r, skin, m, kep) { // mot khoi gon: long ban tay o -x, ngon khep om sang +x, ngon cai ap sat
  g.save(); g.translate(x, y); g.rotate(truc); g.scale(m, 1); const e = toi(skin, .4), R_ = r * (kep ? .9 : 1.08), lw = Math.max(3.5, r * .13);
  gop(g, [() => elP(g, -R_ * .32, R_ * .08, R_ * .6, R_ * .68), () => capP(g, -R_ * .25, R_ * .12, R_ * .56, R_ * .12, R_ * .92), () => capP(g, -R_ * .36, -R_ * .38, R_ * .2, -R_ * .62, R_ * .36)], skin, e, lw);
  for (const k of [-.1, .22]) line(g, [[R_ * .3, R_ * k], [R_ * .88, R_ * k]], lw * .55, e);
  g.restore(); }
// tayUp: mu ban tay up xuong mat phang (vuot, xoa, ap len thung); goc toa do o dau ngon, canh tay ao mau 'ao' di xuong
function tayUp(g, x, y, s, rot, da, ao) {
  g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s); const e = toi(da, .4);
  g.beginPath(); g.moveTo(-34, 150); g.lineTo(34, 150); g.lineTo(62, 520); g.lineTo(-62, 520); g.closePath(); g.fillStyle = ao; g.fill(); St(g, 3, toi(ao, .45));
  const L = [[-30, 18], [-10, 2], [11, 0], [31, 14]];
  gop(g, [() => capP(g, 0, 92, 0, 158, 62), () => elP(g, 0, 88, 42, 46), ...L.map(([px, py]) => () => capP(g, px, 82, px * 1.04, py + 11, 22)), () => capP(g, -28, 112, -58, 62, 24)], da, e, 3.4);
  for (const [a, b] of [[-20, 12], [0, 2], [21, 8]]) line(g, [[a, b + 14], [a * .96, 66]], 2.4, e);
  for (const [px, py] of L) { R(g, px * 1.04 - 6, py + 4, 12, 17, 6, sang(da, .34)); St(g, 1.6, toi(da, .22)); }
  g.save(); g.translate(-57, 63); g.rotate(-.62); R(g, -6, -6, 12, 16, 6, sang(da, .34)); St(g, 1.6, toi(da, .22)); g.restore();
  g.restore(); }
// ngonDo: ban tay ngua do day do vat (ve sau do vat). m = phia ngoai (-1|1)
function ngonDo(g, x, y, r, skin, m) { g.save(); g.translate(x, y); g.scale(m, 1); const edge = toi(skin, .4);
  g.beginPath(); g.moveTo(-r * 1.0, r * .02); g.quadraticCurveTo(-r * .7, r * .72, r * .2, r * .66); g.quadraticCurveTo(r * .98, r * .55, r * 1.04, -r * .12); g.quadraticCurveTo(0, r * .3, -r * 1.0, r * .02); g.closePath(); g.fillStyle = skin; g.fill(); St(g, 3.5, edge);
  for (let i = 0; i < 3; i++) { g.save(); g.translate(r * (.98 - i * .34), -r * (.2 - i * .1)); g.rotate(-1.25); R(g, -r * .34, -r * .18, r * .68, r * .36, r * .18, skin); St(g, 3, edge); g.restore(); }
  g.save(); g.translate(-r * .96, -r * .12); g.rotate(1.1); R(g, -r * .38, -r * .2, r * .76, r * .4, r * .2, skin); St(g, 3, edge); g.restore(); g.restore(); }
// khuyu tay: (1) dich gan thi doan tay co ngan (tay dua ve phia nguoi xem), khong choi khuyu thanh chu C
// (2) khuyu uu tien ra ngoai va xuong duoi; chuyen lien tuc, khong giat khi tay di qua vung giua
function khopTay(S0, T, a, b, side, o) {
  const DAI_TAY = .88; // phan tay dung khi gap: bang tay buong ngang hong (.84); voi xa thi dai toi 1
  let dx = T[0] - S0[0], dy = T[1] - S0[1], d = Math.hypot(dx, dy) || 1;
  const full = a + b;
  // duoi: 1 khi dich o duoi vai, 0 khi ngang hoac tren vai. sat: 1 khi dich o canh hay truoc than, 0 khi chech han ra ngoai
  const duoi = sm((dy / d - .1) / .6), sat = duoi * (1 - sm((dx * side / d - .3) / .3));
  // dich duoi vai ma qua gan vai thi dua ban tay ra xa them, khong thu thanh nam dam duoi cam. Sat than (chong hong, chap tay
  // truoc nguc) thi chi day it, ban tay toi dung dich
  // dich nam han duoi vai va xa gan het tay thi coi nhu buong (khuyu khong chia ra), chuyen dan theo dich
  const tha = Math.max(+o.buong || 0, sm((dy / d - .85) / .1) * sm((d / full - .68) / .12));
  const toiThieu = o.chinh ? 0 : full * lerp(.76, .46, sat) * duoi * (1 - tha);
  if (d < toiThieu) { dx *= toiThieu / d; dy *= toiThieu / d; d = toiThieu; }
  // tay dai nhu nhau o moi tu the, dich gan thi gap khuyu chu khong co ngan (co ngan nhin nhu tay cut). Tay buong (o.buong) thi gan thang:
  // khuyu be ra hai ben nhin nhu gu lung
  const sum = clamp(lerp(full * DAI_TAY, Math.max(d * 1.03, full * .84), tha), full * .84, full), k = sum / full; a *= k; b *= k;
  const vx = dx / d || 0, vy = vx || dy ? dy / d : 1;
  d = clamp(d, Math.abs(a - b) + 1, sum - .5);
  const Hd = [S0[0] + vx * d, S0[1] + vy * d];
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const px = -vy, py = vx; // phap tuyen
  let w;
  if (o.bend != null) w = Math.sign(o.bend) || 1;
  else { const diem = px * side * (o.elbowIn ? -1 : 1) + py * .6; w = clamp(diem / .16, -1, 1); }
  return [[S0[0] + vx * x + px * h * w, S0[1] + vy * x + py * h * w], Hd];
}
// duong tay: hai doan thang, bo tron o khuyu
function duongTay(S0, El, Hd, n = 24) {
  const P1 = [lerp(El[0], S0[0], .4), lerp(El[1], S0[1], .4)], P2 = [lerp(El[0], Hd[0], .4), lerp(El[1], Hd[1], .4)];
  const pts = [], m = n / 3;
  for (let i = 0; i < m; i++) pts.push([lerp(S0[0], P1[0], i / m), lerp(S0[1], P1[1], i / m)]);
  for (let i = 0; i < m; i++) pts.push(qpt(P1, El, P2, i / m));
  for (let i = 0; i <= m; i++) pts.push([lerp(P2[0], Hd[0], i / m), lerp(P2[1], Hd[1], i / m)]);
  return pts;
}
// ve ong tay thuon dan tu vai (w0) xuong co tay (w1), doan k0..k1
function ongTay(g, pts, w0, w1, col, k0 = 0, k1 = 1) {
  const N = pts.length - 1;
  for (let i = Math.round(k0 * N); i < Math.round(k1 * N); i++) line(g, [pts[i], pts[i + 1]], lerp(w0, w1, i / N), col);
}
function arm(g, ch, S0, T, side, o) {
  const D = ch.D;
  const [El, Hd] = khopTay(S0, T, D.a, D.b, side, o);
  const long = ch.tayDai ?? (ch.shirtType !== 'tee' && ch.shirtType !== 'dress' && ch.shirtType !== 'tank');
  const sleeve = ch.sleeve || ch.shirt, se = toi(sleeve, .45), ke = toi(ch.skin, .4);
  const nghi = sm(((Hd[1] - S0[1]) / (Math.hypot(Hd[0] - S0[0], Hd[1] - S0[1]) || 1) - .8) / .15) * sm((Math.hypot(Hd[0] - S0[0], Hd[1] - S0[1]) / (D.a + D.b) - .78) / .12), E2 = [lerp(El[0], (S0[0] + Hd[0]) / 2 + side * 9, nghi), lerp(El[1], (S0[1] + Hd[1]) / 2, nghi)];
  const pts = duongTay(S0, E2, Hd), N = pts.length - 1;
  const w0 = D.aw * 1.16, w1 = D.aw * .7;
  // noi = 1 khi tay xuoi: vien ngoai bat dau tu duong vai cua than roi moi xuong tay (lien mot khoi, khong thanh mieng op
  // tron o vai). Chuyen lien tuc ve 0 khi tay gio len
  const noi = o.vai ? 1 - sm(((S0[1] - El[1]) / (Math.hypot(El[0] - S0[0], El[1] - S0[1]) || 1) - .35) / .4) : 0;
  const bien = (k0, k1, a0, a1) => { const L = [], R_ = []; for (let i = Math.round(k0 * N); i <= Math.round(k1 * N); i++) { const p = pts[i], q = pts[Math.min(N, i + 1)], r = pts[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], d = Math.hypot(dx, dy) || 1, w = lerp(a0, a1, i / N) / 2; L.push([p[0] - dy / d * w, p[1] + dx / d * w]); R_.push([p[0] + dy / d * w, p[1] - dx / d * w]); } return [L, R_]; };
  // net vien chi ve phan nam ngoai ong tay: khuyu gap manh thi hai mep trong cat nhau, de nguyen se ra mot hinh tam giac trong khuyu
  const net = (g2, ds, i0, vien, a0, a1, k0, k1) => { const n = ds.length - 1, doan = []; let mo = false; g2.beginPath();
    ds.forEach((p, i) => { if (i < i0) return; const kp = lerp(k0, k1, i / n) * N; let trong = false;
      for (let j = Math.round(k0 * N); j <= Math.round(k1 * N) && !trong; j++) if (Math.abs(j - kp) > 1.5 && Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1]) < lerp(a0, a1, j / N) / 2 - 1.2) trong = true;
      if (trong) mo = false; else if (mo) doan[doan.length - 1].push(p); else { doan.push([p]); mo = true; } });
    // manh vun trong khuyu (ngan hon be ngang tay) thi bo
    doan.forEach(q => { let l = 0; q.forEach((p, i) => { if (i) l += Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]); }); if (doan.length > 1 && l < a1 * .6) return; q.forEach((p, i) => i ? g2.lineTo(...p) : g2.moveTo(...p)); }); St(g2, 4.5, vien); };
  // ngoai = mep noi voi duong vai: tay gio ngang thi la mep tren
  const khoi = (k0, k1, a0, a1, col, vien) => { const goc = k0 === 0, [L, R_] = bien(k0, k1, a0, a1);
    const mL = L[Math.floor(L.length / 2)], mR = R_[Math.floor(R_.length / 2)], gan = (p, q) => Math.hypot(p[0] - o.vai[0], p[1] - o.vai[1]) < Math.hypot(q[0] - o.vai[0], q[1] - o.vai[1]),
      ngoaiL = goc && o.vai ? gan(L[4], R_[4]) : side * mL[0] > side * mR[0], ngoai = ngoaiL ? L : R_, trong = ngoaiL ? R_ : L;
    const n0 = goc ? 5 : 0, A = goc ? [lerp(ngoai[2][0], o.vai ? o.vai[0] : ngoai[2][0], noi), lerp(ngoai[2][1], o.vai ? o.vai[1] : ngoai[2][1], noi)] : ngoai[0];
    const C = goc ? [lerp(ngoai[3][0], ngoai[n0][0] + side * 1.5, noi), lerp(ngoai[3][1], S0[1] - 8, noi)] : null;
    g.beginPath(); g.moveTo(...A); if (goc) g.quadraticCurveTo(...C, ...ngoai[n0]); for (let i = n0; i < ngoai.length; i++) g.lineTo(...ngoai[i]); for (let i = trong.length - 1; i >= 0; i--) g.lineTo(...trong[i]); g.closePath(); g.fillStyle = col; g.fill();
    if (goc) { E(g, pts[0][0], pts[0][1], a0 / 2 - 1, a0 / 2 - 1, col); if (o.coAo) o.coAo(pts, a0 / 2); }
    if (!vien) return;
    g.beginPath(); g.moveTo(...A); if (goc) g.quadraticCurveTo(...C, ...ngoai[n0]); St(g, 4.5, vien); net(g, ngoai, n0, vien, a0, a1, k0, k1);
    net(g, trong, goc ? Math.round(trong.length * .26) : 0, vien, a0, a1, k0, k1); };
  // ong tay ao to cung dai mau voi than (torso), nen cho vai khong thanh mang khac mau
  const vy = S0[1] - 6, ao = lg(g, -D.hw * .52, vy, D.hw * .55, vy + D.hy2 - D.sy + 14, [[0, sang(sleeve, .2)], [.42, sleeve], [1, toi(sleeve, .3)]]);
  if (ch.khongTay) khoi(0, 1, w0 * .86, w1 * .92, ch.skin, ke);
  else if (long) { khoi(0, .9, w0, w1 * 1.08, ao, se); line(g, bien(.9, .9, w1 * 1.1, w1 * 1.1).map(a => a[0]), 9, toi(sleeve, .28)); }
  else { khoi(.3, 1, w0 * .84, w1 * .92, ch.skin, ke); khoi(0, .42, w0 * 1.04, w0 * .94, ao, se); line(g, bien(.42, .42, w0 * .97, w0 * .97).map(a => a[0]), 4, se); }
  const p2 = pts[N - 3]; const ang = Math.atan2(Hd[1] - p2[1], Hd[0] - p2[0]);
  if (o.under) o.under(g, Hd[0], Hd[1], ang);
  hand(g, Hd[0], Hd[1], ang, D.hand, ch.skin, o.kind, side);
  if (o.over) o.over(g, Hd[0], Hd[1], ang);
  return Hd;
}
function shoe(g, x, y, r, col, turn) { const e = toi(col, .55); g.save(); g.translate(x + turn * r * .45, y);
  g.beginPath(); g.moveTo(-r * .86, -r * .1); g.bezierCurveTo(-r * .9, -r * .92, r * .9, -r * .92, r * .86, -r * .1); g.quadraticCurveTo(r * .9, r * .16, r * .5, r * .18); g.lineTo(-r * .5, r * .18); g.quadraticCurveTo(-r * .9, r * .16, -r * .86, -r * .1); g.closePath(); g.fillStyle = lg(g, 0, -r * .7, 0, r * .2, [sang(col, .35), col, toi(col, .2)]); g.fill(); St(g, 4, e); curve(g, -r * .8, 0, 0, r * .08, r * .8, 0, 3, rgba(e, .6)); g.restore(); }

function torsoPath(g, ch, sy, hy, sw, hw) { const t = ch.shirtType;
  if (ch.aoPath) return ch.aoPath(g, ch, sy, hy, sw, hw);
  const bot = t === 'dress' ? hy + (hy - sy) * .42 : t === 'raincoat' ? hy + (hy - sy) * .82 : t === 'baba' || t === 'pajama' ? hy + 22 : hy + 14;
  const bw = t === 'dress' ? hw * 1.42 : t === 'raincoat' ? hw * 1.75 : hw;
  g.beginPath(); g.moveTo(-sw * .2, sy - 22); g.bezierCurveTo(-sw * .46, sy - 18, -sw * .57, sy - 6, -sw * .55, sy + 26); g.quadraticCurveTo(-bw * .42, (sy + bot) / 2, -bw * .5, bot - 8); g.quadraticCurveTo(0, bot + 12, bw * .5, bot - 8); g.quadraticCurveTo(bw * .42, (sy + bot) / 2, sw * .55, sy + 26); g.bezierCurveTo(sw * .57, sy - 6, sw * .46, sy - 18, sw * .2, sy - 22); g.closePath(); return [bot, bw]; }
function torso(g, ch, sy, hy, turn, back) {
  const D = ch.D, sw = D.sw * (1 - Math.abs(turn) * .14), hw = D.hw * (1 - Math.abs(turn) * .14), t = ch.shirtType, e = toi(ch.shirt, .5), dx = turn * sw * .18;
  const [bot, bw] = torsoPath(g, ch, sy, hy, sw, hw);
  g.fillStyle = lg(g, -bw * .5, sy, bw * .55, bot, [[0, sang(ch.shirt, .2)], [.42, ch.shirt], [1, toi(ch.shirt, .3)]]); g.fill(); St(g, 5, e);
  g.save(); torsoPath(g, ch, sy, hy, sw, hw); g.clip();
  E(g, 0, sy - 34, sw * .34, 24, rgba(toi(ch.shirt, .6), .3)); // bong cam
  if (t === 'pajama') { for (let i = -3; i <= 3; i++) line(g, [[i * sw * .17 + dx, sy - 20], [i * hw * .19 + dx, bot + 10]], 7, rgba('#ffffff', .6)); }
  if (ch.pattern === 'dots') { const r = rng(ch.seed + 3); for (let i = 0; i < 26; i++) E(g, (r() - .5) * bw, sy + r() * (bot - sy), 5, 5, rgba('#fff', .55)); }
  if (ch.pattern === 'hoa') { const r = rng(ch.seed + 3); for (let i = 0; i < 16; i++) { const x = (r() - .5) * bw, y = sy + r() * (bot - sy); for (let k = 0; k < 5; k++) E(g, x + Math.cos(k * 1.256) * 6, y + Math.sin(k * 1.256) * 6, 4.5, 4.5, rgba('#fff3f6', .75)); E(g, x, y, 3, 3, '#ffd24a'); } }
  if (ch.pattern === 'stripe') for (let y = sy + 16; y < bot; y += 34) line(g, [[-bw, y], [bw, y]], 13, rgba('#fff', .7));
  if (!back) {
    if (t === 'tee' || t === 'tank') { curve(g, -sw * .2 + dx, sy - 12, dx, sy + 16, sw * .2 + dx, sy - 12, 8, sang(ch.shirt, .35)); curve(g, -bw * .2, bot - 26, -bw * .05, bot - 36, bw * .1, bot - 30, 4, rgba(e, .4)); }
    if (t === 'baba' || t === 'pajama' || t === 'jacket') { line(g, [[-sw * .2 + dx, sy - 16], [dx, sy + 24], [sw * .2 + dx, sy - 16]], 6, e); line(g, [[dx, sy + 24], [dx, bot]], 4, rgba(e, .8)); for (let i = 0; i < 4; i++) E(g, dx + 9, sy + 44 + i * (bot - sy - 60) / 3.4, 5, 5, sang(ch.shirt, .65)); for (const sd of [-1, 1]) R(g, sd * bw * .25 - bw * .11 + dx * .5, bot - 48, bw * .22, 30, 4, null), St(g, 3.5, rgba(e, .7)); }
    if (t === 'dress') { curve(g, -sw * .24 + dx, sy - 12, -sw * .12 + dx, sy + 24, dx, sy + 2, 14, '#fff6f0'); curve(g, sw * .24 + dx, sy - 12, sw * .12 + dx, sy + 24, dx, sy + 2, 14, '#fff6f0'); curve(g, -hw * .5, hy - 6, 0, hy + 6, hw * .5, hy - 6, 9, toi(ch.shirt, .22)); for (const sd of [-1, 0, 1]) line(g, [[sd * hw * .22, hy + 4], [sd * hw * .34, bot]], 3.5, rgba(e, .45)); }
    if (t === 'worker') { R(g, -bw * .6, sy + 30, bw * 1.2, 24, 0, '#f4f7a8'); R(g, -bw * .6, sy + 36, bw * 1.2, 9, 0, '#dfe6ee'); line(g, [[dx, sy - 10], [dx, bot]], 5, e); R(g, -sw * .34 + dx, sy + 66, sw * .24, 30, 6, rgba('#000', .13)); }
    if (t === 'raincoat') { line(g, [[dx, sy + 4], [dx, bot]], 5, rgba('#cfd8ff', .25)); for (let i = 0; i < 4; i++) E(g, dx + 14, sy + 36 + i * 48, 6, 6, rgba('#cfd8ff', .5)); for (const [x0, x1] of [[-.3, -.42], [.26, .4], [-.1, -.16]]) curve(g, x0 * bw, sy + 30, x0 * bw * 1.3, (sy + bot) / 2, x1 * bw, bot, 7, 'rgba(160,180,255,.16)'); curve(g, -sw * .46, sy + 16, -sw * .4, sy + 70, -sw * .48, hy, 12, 'rgba(210,225,255,.2)'); }
    if (ch.scarf) { for (const sd of [-1, 1]) { g.save(); g.translate(sd * sw * .16 + dx, sy + 18); g.rotate(sd * .16); R(g, -14, -34, 28, 96, 10, '#f2eee8'); for (let y = -30; y < 60; y += 14) line(g, [[-14, y], [14, y]], 4, rgba('#3b4a6b', .7)); for (let x = -8; x < 12; x += 10) line(g, [[x, -34], [x, 62]], 3, rgba('#3b4a6b', .5)); R(g, -14, -34, 28, 96, 10, null); St(g, 4, '#4a4760'); g.restore(); } }
    if (ch.apron) { g.beginPath(); g.moveTo(-sw * .28 + dx, sy + 30); g.lineTo(sw * .28 + dx, sy + 30); g.lineTo(bw * .42 + dx, bot + 6); g.lineTo(-bw * .42 + dx, bot + 6); g.closePath(); g.fillStyle = lg(g, -sw * .4, sy, sw * .4, bot, [sang(ch.apron, .2), ch.apron, toi(ch.apron, .25)]); g.fill(); St(g, 4, toi(ch.apron, .5)); line(g, [[-sw * .26 + dx, sy + 32], [-sw * .34, sy - 14]], 7, toi(ch.apron, .2)); line(g, [[sw * .26 + dx, sy + 32], [sw * .34, sy - 14]], 7, toi(ch.apron, .2)); R(g, -sw * .2 + dx, sy + (bot - sy) * .52, sw * .4, 34, 8, null); St(g, 3.5, rgba(toi(ch.apron, .5), .8)); }
  } else if (t === 'worker') { R(g, -bw * .6, sy + 36, bw * 1.2, 22, 0, '#f4f7a8'); }
  if (ch.aoFn) ch.aoFn(g, ch, { sy, hy, bot, bw, sw, hw, dx, back, e });
  g.restore();
  if (ch.aoNgoai) ch.aoNgoai(g, ch, { sy, hy, bot, bw, sw, hw, dx, back, e, turn });
}

function head(g, ch, st, f, r, turn) {
  const skin = ch.skin, e = toi(skin, .42), t = st.t;
  const sway = lacToc(ch, st, r);
  const back = st.view === 'back', K = khoiDau(r, back ? 0 : turn, back ? 0 : st.nod || 0), T = K.T;
  if (!st.daXoaToc && ch.hat !== 'hood' && TOC_XOA.includes(ch.hairStyle)) tocXoa(g, ch, r, sway, K);
  if (ch.hat !== 'hood') hairBack(g, ch, r, sway, K);
  if (ch.hat === 'hood') { g.save(); g.translate(-T * r * .06, 0); g.beginPath(); g.moveTo(-r * 1.28, r * 1.02); g.bezierCurveTo(-r * 1.55, -r * .5, -r * .9, -r * 1.42, 0, -r * 1.42); g.bezierCurveTo(r * .9, -r * 1.42, r * 1.55, -r * .5, r * 1.28, r * 1.02); g.closePath(); g.fillStyle = lg(g, -r, -r, r, r, [sang(ch.shirt, .28), ch.shirt, toi(ch.shirt, .4)]); g.fill(); St(g, 5, toi(ch.shirt, .6)); g.restore(); }
  // tai
  if (ch.hat !== 'hood') for (const sd of [-1, 1]) { const [ex, ey] = K.p(sd * r, r * .14, 0); E(g, ex, ey, r * .16, r * .21, skin); St(g, 4.5, e); curve(g, ex - sd * r * .02, ey - r * .08, ex + sd * r * .09, ey, ex - sd * r * .02, ey + r * .09, 3.5, rgba(e, .6)); }
  const J = ch.cam || 0; headPath(g, r, T, J); g.fillStyle = rg(g, -r * .3, -r * .2, r * .2, r * 1.5, [[0, sang(skin, .28)], [.5, skin], [1, mix(skin, '#e0788a', .42)]], -r * .15, -r * .05); g.fill(); St(g, 4.5, e);
  if (back) { const hg = hairGrad(g, ch, r), e2 = toi(ch.hair, .55);
    if (typeof TOC !== 'undefined' && TOC[ch.hairStyle] && TOC[ch.hairStyle].lungThay) {}
    else if (ch.hairStyle === 'bald') { g.beginPath(); g.moveTo(-r * 1.04, -r * .1); g.quadraticCurveTo(0, r * .34, r * 1.04, -r * .1); g.bezierCurveTo(r * 1.04, r * .52, r * .6, r * .82, 0, r * .84); g.bezierCurveTo(-r * .6, r * .82, -r * 1.04, r * .52, -r * 1.04, -r * .1); g.fillStyle = hg; g.fill(); St(g, 4, e2); E(g, -r * .3, -r * .6, r * .3, r * .14, 'rgba(255,255,255,.35)', -.4); }
    else { g.beginPath(); g.moveTo(-r * 1.06, -r * .2); g.bezierCurveTo(-r * 1.12, -r * 1.34, r * 1.12, -r * 1.34, r * 1.06, -r * .2); g.bezierCurveTo(r * 1.08, r * .5, r * .66, r * .86, r * .26, r * .8); g.quadraticCurveTo(r * .1, r * .96, 0, r * .82); g.quadraticCurveTo(-r * .14, r * .97, -r * .28, r * .8); g.bezierCurveTo(-r * .66, r * .86, -r * 1.08, r * .5, -r * 1.06, -r * .2); g.closePath(); g.fillStyle = hg; g.fill(); St(g, 4.5, e2);
      curve(g, 0, -r * .92, r * .08, -r * .3, 0, r * .46, 3.5, rgba(e2, .8)); for (const sd of [-1, 1]) { curve(g, sd * r * .1, -r * .9, sd * r * .66, -r * .5, sd * r * .86, r * .16, 3, rgba(e2, .6)); curve(g, sd * r * .06, -r * .5, sd * r * .34, -r * .06, sd * r * .56, r * .56, 2.5, rgba(e2, .45)); curve(g, sd * r * .26, -r * .76, sd * r * .66, -r * .46, sd * r * .78, -r * .04, 7, rgba(sang(ch.hair, .35), .35)); } }
    const M = typeof TOC !== 'undefined' && TOC[ch.hairStyle]; if (M && M.lung) M.lung(g, ch, r, sway, hg, e2);
    hat(g, ch, r, K); if (ch.dauFn) ch.dauFn(g, ch, r, K, { back: true, sway, t }); return; }
  g.save(); headPath(g, r * .99, T, J); g.clip();
  if (ch.hairStyle !== 'bald') { g.save(); g.translate(0, r * .11); g.beginPath(); g.rect(-r * 1.2, -r * 1.2, r * 2.4, r * .78); g.fillStyle = lg(g, 0, -r * 1.0, 0, -r * .42, [rgba('#a8436a', .26), rgba('#a8436a', .16), rgba('#a8436a', 0)]); g.fill(); g.restore(); }
  if (ch.hat === 'nonla' || ch.hat === 'cap' || ch.hat === 'helmet' || ch.hat === 'hood' || ch.hat === 'pot') { R(g, -r * 1.2, -r * 1.1, r * 2.4, r * (ch.hat === 'nonla' ? .92 : .8), r * .5, rgba('#5b2450', .22)); }
  if (st.gloom) E(g, 0, -r * .5, r * 1.5, r * .9, rg(g, 0, -r * .7, 0, r * 1.4, [rgba('#2a1d5a', .7 * st.gloom), rgba('#2a1d5a', 0)]));
  g.restore();
  if (ch.hat === 'hood') { g.save(); headPath(g, r * .99, T, J); g.clip(); hairFront(g, ch, r, K); g.restore(); } else hairFront(g, ch, r, K);
  // tai ben gan nguoi xem nam tren toc; toc dai thi che tai
  const phuTai = ch.hat === 'hood' || ['bob', 'long', 'raincoat'].includes(ch.hairStyle);
  for (const sd of [-1, 1]) { const k = sm(K.gan(sd) / .3); if (!k || phuTai) continue; const [x, y] = K.p(sd * r, r * .14, 0);
    g.save(); g.globalAlpha *= k; E(g, x, y, r * .15, r * .2, skin); g.beginPath(); g.ellipse(x, y, r * .15, r * .2, 0, sd < 0 ? Math.PI * .4 : Math.PI * 1.35, sd < 0 ? Math.PI * 1.65 : Math.PI * 2.6); St(g, 4.5, e); curve(g, x - sd * r * .03, y - r * .09, x + sd * r * .1, y, x - sd * r * .03, y + r * .1, 3.5, rgba(e, .6)); g.restore(); }
  // mat: moi bo phan dan len khoi cau (K.dan), toa do ben duoi la toa do luc nhin thang
  // net rieng (tuy chon, mac dinh nhu cu): cachMat, mui 'to'|'tet'|'cao', mieng (co), tanNhang, notRuoi
  const fy = r * .17, ex = r * .43 * (ch.cachMat || 1);
  const blinkT = (t + ch.seed * 1.37) % 3.4, blink = st.blink != null ? st.blink : (blinkT < .16 ? Math.sin(Math.PI * blinkT / .16) : 0);
  const look = st.look || f.look || [noise(t * .7 + ch.seed, 1) * .25 + T * .3, 0];
  const erx = r * (ch.age === 'kid' ? .185 : .165) * (ch.matTo || 1), ery = r * (ch.age === 'kid' ? .235 : ch.age === 'old' ? .175 : .205) * (ch.matTo || 1);
  // ma (cat theo vien mat)
  const bl = .3 + (f.blush ? .25 : 0) + (st.blush || 0) * .4;
  g.save(); headPath(g, r * .98, T, J); g.clip();
  for (const sd of [-1, 1]) K.dan(g, sd * r * .66, fy + r * .31, () => { E(g, 0, 0, r * .2, r * .13, rg(g, 0, 0, 0, r * .2, [rgba('#ff5f7e', bl), rgba('#ff5f7e', 0)])); if (f.blush || st.blush > .5) for (let k = -1; k <= 1; k++) line(g, [[k * 13 + 4, -6], [k * 13 - 4, 7]], 2.5, rgba('#d9466a', .7)); });
  if (ch.stubble === 'bong') K.dan(g, 0, fy + r * .56, () => { g.scale(1, .5); E(g, 0, 0, r * .6, r * .6, rg(g, 0, 0, 0, r * .6, [rgba('#6a5060', .2), rgba('#6a5060', .12), rgba('#6a5060', 0)])); });
  else if (ch.stubble) for (let i = 0; i < 70; i++) { const a = hash(i) * 2 - 1, b = hash(i + 40); E(g, ...K.p(a * r * .55, r * .55 + b * r * .28 - a * a * r * .12), 1.6, 1.6, rgba('#3b2430', .32)); }
  g.restore();
  for (const sd of [-1, 1]) K.dan(g, sd * ex, fy, () => eye(g, 0, 0, erx, ery, ch, f, sd, blink, look));
  if (ch.gioi === 'nu' && blink < .5 && !['happy', 'closed', 'sleep'].includes(f.e)) for (const sd of [-1, 1]) K.dan(g, sd * ex, fy, () => { for (const [a, b] of [[.98, -.5], [.74, -.82]]) curve(g, sd * erx * a, ery * b, sd * erx * (a + .2), ery * (b - .08), sd * erx * (a + .34), ery * (b - .28), erx * .15, INK); });
  if (ch.glasses) {
    for (const sd of [-1, 1]) { K.dan(g, sd * ex, fy, () => { R(g, -erx * 1.55, -ery * 1.2, erx * 3.1, ery * 2.45, erx, rgba('#d8ecff', .14)); St(g, 5.5, '#4a3350'); line(g, [[-erx * .8, -ery * .5], [-erx * .2, -ery * .9]], 5, 'rgba(255,255,255,.7)'); });
      const k = sm(K.gan(sd) / .3); if (k && !phuTai) { g.save(); g.globalAlpha *= k; line(g, [K.p(sd * (ex + erx * 1.55), fy - r * .02), K.p(sd * r, r * .06, .06)], 5.5, '#4a3350'); g.restore(); } } // gong kinh toi tai
    curve(g, ...K.p(-ex * .28, fy - 4), ...K.p(0, fy - 14), ...K.p(ex * .28, fy - 4), 5, '#4a3350'); }
  // long may
  const bc = ch.brow || (ch.age === 'old' ? ch.hair : toi(ch.hair, .25)), by = fy - ery - r * .13 - (f.bl || 0) * r * .06 - (st.browUp || 0) * r * .08;
  for (const sd of [-1, 1]) K.dan(g, sd * ex, by, () => { const a = f.b || 0; g.beginPath(); g.moveTo(-sd * erx * .95, a * r * .25); g.quadraticCurveTo(0, -r * .05, sd * erx * .95, -a * r * .12); St(g, ch.mayDay || (ch.age === 'old' ? 9 : 6.5), bc); });
  // mui: nho ra khoi mat nen lech nhieu hon mat, mieng
  K.dan(g, 0, fy + r * .25, () => {
    if (ch.mui === 'to') { E(g, T * r * .05, r * .02, r * .085, r * .062, sang(skin, .06)); g.beginPath(); g.ellipse(T * r * .05, r * .02, r * .085, r * .062, 0, .1, Math.PI - .1); St(g, 4, rgba(e, .85)); }
    else if (ch.mui === 'tet') { E(g, 0, r * .015, r * .11, r * .048, sang(skin, .04)); for (const k of [-1, 1]) curve(g, k * r * .11, 0, k * r * .1, r * .07, k * r * .03, r * .055, 4, rgba(e, .85)); }
    else if (ch.mui === 'cao') { line(g, [[-r * .02, -r * .11], [r * .05 + T * r * .08, r * .04], [-r * .015, r * .052]], 4, rgba(e, .85)); }
    else curve(g, -r * .035, 0, r * .015 + T * r * .08, r * .04, r * .045, -r * .005, 4, rgba(e, .85));
  }, .1 * Math.abs(T));
  if (ch.tanNhang) for (const sd of [-1, 1]) K.dan(g, sd * r * .56, fy + r * .24, () => { for (let i = 0; i < 6; i++) E(g, (hash(i + (sd > 0 ? 9 : 0)) - .5) * r * .24, (hash(i + 31) - .5) * r * .1, r * .013, r * .013, rgba('#9a5a38', .7)); });
  if (ch.notRuoi) K.dan(g, r * .26, fy + r * .46, () => E(g, 0, 0, r * .024, r * .024, '#4a2a22'));
  if (ch.age === 'old') {
    for (const sd of [-1, 1]) { K.dan(g, sd * r * .73, fy + r * .05, () => { curve(g, -sd * r * .07, -r * .07, sd * r * .01, -r * .03, sd * r * .07, -r * .06, 3, rgba(e, .55)); curve(g, -sd * r * .07, r * .01, 0, r * .06, sd * r * .04, r * .07, 3, rgba(e, .45)); });
      K.dan(g, sd * r * .24, fy + r * .36, () => curve(g, -sd * r * .04, -r * .08, sd * r * .04, 0, sd * r * .03, r * .1, 3, rgba(e, .4))); }
    K.dan(g, 0, -r * .42, () => curve(g, -r * .16, 0, 0, -r * .04, r * .16, 0, 3, rgba(e, .4))); }
  // mieng
  K.dan(g, 0, fy + r * (ch.mustache ? .53 : .43), () => { if (ch.mieng) g.scale(ch.mieng, 1); mouth(g, r, st.mouth || f.m, st.talk || 0, t);
    if (ch.moi && !(st.talk > .05) && (st.mouth || f.m) === 'smile') E(g, 0, r * .075, r * .06, r * .024, rgba(ch.moi, .75)); });
  if (ch.mustache) K.dan(g, 0, fy + r * .345, () => { for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * r * .18, -r * .07, sd * r * .34, r * .1); g.quadraticCurveTo(sd * r * .14, r * .1, 0, r * .06); g.fillStyle = ch.mustache; g.fill(); St(g, 2.5, toi(ch.mustache, .3)); } }, .04 * Math.abs(T));
  if (f.tear || st.tear) for (const sd of [-1, 1]) K.dan(g, sd * (ex + erx * .3), fy, () => { const k = (t * 1.3 + (sd > 0 ? .5 : 0)) % 1; S(g, `M 0 ${ery * .7 + k * r * .42} q 9 14 0 19 q -9 -5 0 -19`, rgba('#bfe8ff', .95)); g.beginPath(); g.moveTo(-4, ery * .5); g.quadraticCurveTo(sd * 10, r * .3, sd * 4, r * .45); St(g, 8, 'rgba(190,232,255,.55)'); });
  if (st.sweat) { const x = r * .8, y = -r * .35 + Math.sin(t * 2) * 4; S(g, `M ${x} ${y - 22} C ${x + 8} ${y - 6} ${x + 14} ${y + 2} ${x + 14} ${y + 8} a 14 14 0 1 1 -28 0 C ${x - 14} ${y + 2} ${x - 8} ${y - 6} ${x} ${y - 22} Z`, rgba('#a9ddff', .95)); g.lineWidth = 3.5; g.strokeStyle = '#3f7ca8'; g.stroke(); E(g, x - 5, y + 6, 3, 6, '#fff'); }
  if (st.bites) for (let i = 0; i < st.bites; i++) { const x = [-.62, .58, -.25, .72, .1][i % 5] * r, y = [.34, .18, .62, .46, -.3][i % 5] * r; K.dan(g, x, y, () => { E(g, 0, 0, 17, 15, rg(g, 0, 0, 0, 18, ['#ff3d5e', '#ff7d8c', rgba('#ff7d8c', 0)])); E(g, -4, -4, 3.5, 3, '#ffd0d6'); }); }
  if (ch.hairStyle === 'pigtails' && ch.hat !== 'hood') for (const sd of [-1, 1]) { const k = sm(K.gan(sd) / .4); if (k) { g.save(); g.globalAlpha *= k; bimToc(g, ch, r, sway, K, sd); g.restore(); } } // bim ben gan nam truoc dau
  hat(g, ch, r, K);
  if (ch.dauFn) ch.dauFn(g, ch, r, K, { back: false, sway, t });
}

// ba ham duoi phai khop thu tu bien doi trong drawBody (lean quanh hong, squash) va actor (rot, flip, sx/sy): diem tra ve cho
// vN.js phai trung cho da ve, khong thi vat ve theo hands roi khoi tay khi nguoi nghieng hay xoay
const _quay = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
function gocNghieng(st) { return (st.lean || 0) + (st.walk != null && st.run ? clamp(st.face || 0, -1, 1) * .12 : 0); }
function raNgoaiThan(p, ch, st) { const D = ch.D, hong = D.hy2 + (st.sit || 0) * (-D.hy2 - (st.seat ?? 26)) + (st.crouch || 0) * -D.hy2 * .55, q = st.squash || 0, [x, y] = _quay([p[0], p[1] - hong], gocNghieng(st)); return [x * (1 + q * .1), (y + hong) * (1 - q * .1)]; }
function raManHinh(p, st) { return _quay([p[0] * (st.sx || 1) * (st.flip ? -1 : 1), p[1] * (st.sy || 1)], st.rot || 0); }

// vi tri mot ban chan trong chu ky buoc (khi co st.chuky = quang duong than di trong MOT chu ky trai + phai).
// Cham dat (p < s): chan lui dung bang quang than tien, nen dung yen tren mat dat. Nhac (p >= s): vung ra truoc.
// Di: cham dat 60% chu ky; chay: 35% (co luc ca hai chan tren khong). Buoc qua dai so voi chan thi giam s, khong duoi chan.
function buocChan(walk, sd, L, chay, chan) {
  const p = ((walk + (sd > 0 ? .5 : 0)) % 1 + 1) % 1, s = Math.min(chay ? .35 : .6, chan * (chay ? 1.2 : 1.1) / L), nua = s * L / 2;
  if (p < s) return { off: nua - p * L, nhac: 0, s };
  const u = (p - s) / (1 - s);
  return { off: -nua + 2 * nua * sm(u), nhac: Math.sin(u * Math.PI) * chan * (chay ? .36 : .18), s };
}
// goc tay o vai: drawBody va tayToi phai dung chung, lech la tay khong toi dung do vat
function viTriVai(D, sd, turn, sy) { return [sd * D.sw * .43 * (1 - Math.abs(turn) * .14) + turn * 2, sy + 6]; }
const LECH_DAU = 7; // dau lech theo huong nhin (nhan voi turn)
// ve toan than tai goc (0,0) = giua hai ban chan
function drawBody(g, ch, st) {
  // goc nghieng han (nghieng.js): moi co dung va di bo
  if (st.view === 'side') return veNghieng(g, ch, st);
  const D = ch.D, t = st.t, turn = clamp(st.face || 0, -1, 1), back = st.view === 'back';
  const f = typeof st.expr === 'string' ? FACE[st.expr] : (st.expr || FACE.n);
  const br = Math.sin(t * 2.4 + ch.seed * 2) * (st.still ? .3 : 1);
  const sit = st.sit || 0, crouch = st.crouch || 0;
  const drop = sit * (-D.hy2 - (st.seat ?? 26)) + crouch * -D.hy2 * .55;
  let bob = 0; const walk = st.walk;
  // cao nhat khi than di qua chan tru (di) hoac luc bay (chay)
  if (walk != null) bob = -Math.abs(Math.sin((walk - (st.chuky && st.run ? buocChan(0, -1, st.chuky, 1, -D.hy2).s / 2 : 0)) * TAU)) * 9 * (st.run ? 2.2 : 1) + 5;
  const squash = st.squash || 0;
  g.save(); g.scale(1 + squash * .1, 1 - squash * .1);
  const hipY = D.hy2 + drop, sy = D.sy + drop + br * 1.6 + bob;
  // chan
  const feet = [-1, 1].map(sd => {
    let x = sd * D.hw * .25 + turn * 4, y = 0;
    if (walk != null) { const p = ((walk + (sd > 0 ? .5 : 0)) % 1 + 1) % 1, L = D.stride * (st.run ? 1.35 : 1), side = Math.abs(turn) > .3;
      const off = p < .5 ? .25 - p : p - .75, lift = p < .5 ? 0 : Math.sin((p - .5) * 2 * Math.PI) * (st.run ? 46 : 24);
      if (side) { x = sd * D.hw * .1 + Math.sign(turn) * off * L; y = -lift; } else y = -lift; }
    if (walk != null && st.chuky && Math.abs(turn) > .3) { const b = buocChan(walk, sd, st.chuky / (st.s || 1), st.run, -D.hy2); x = sd * D.hw * .1 + Math.sign(turn) * b.off; y = -b.nhac; }
    const o = sd < 0 ? st.fl : st.fr; if (o) { x = o[0]; y = o[1]; }
    else if (sit > .5) { x = st.dui ? sd * D.hw * .27 + turn * 44 : sd * D.hw * .34 + turn * 34; }
    return [x, y];
  });
  const legCol = ch.shorts || ch.shirtType === 'dress' ? ch.skin : ch.pants;
  const drawLegs = () => { [-1, 1].forEach((sd, i) => {
    const [fx, fy] = feet[i], hx = sd * D.hw * (walk != null && Math.abs(turn) > .3 ? .08 : .22), ly = hipY + bob - 4;
    let knee = [(hx + fx) / 2 + sd * crouch * 9 + (st.view === "back" ? 0 : turn * crouch * 24) + Math.sign(turn || sd) * (walk != null ? -fy * .5 : 0), (ly + fy - 14) / 2];
    if (sit > .5) knee = st.dui ? [sd * D.hw * .27 + turn * 46, hipY + 22] : [sd * D.hw * .42 + turn * 46, hipY + 20];
    limb(g, st.dui && sit > .5 ? [knee, [(knee[0] + fx) / 2, (knee[1] + fy - 15) / 2], [fx, fy - 15]] : [[hx, ly], knee, [fx, fy - 15]], D.lw, legCol, toi(legCol, .5));
    if (ch.ongRong) { const w = D.lw * .5, k = D.lw * .92, ay = fy - 6; g.beginPath(); g.moveTo(hx - w, ly); g.quadraticCurveTo(knee[0] - w - 2, knee[1], fx - k, ay); g.quadraticCurveTo(fx, ay + 9, fx + k, ay); g.quadraticCurveTo(knee[0] + w + 2, knee[1], hx + w, ly); g.closePath(); g.fillStyle = legCol; g.fill(); St(g, 4, toi(legCol, .4)); line(g, [[knee[0], knee[1]], [fx + sd * 3, ay]], 2.5, rgba(toi(legCol, .4), .45)); }
    if (ch.quanFn) ch.quanFn(g, ch, [[hx, ly], knee, [fx, fy - 15]], i);
    if (ch.shorts) limb(g, [[hx, ly], [(hx * 2 + knee[0]) / 3, (ly * 2 + knee[1]) / 3], [lerp(hx, knee[0], .7), lerp(ly, knee[1], .9)]], D.lw + 9, ch.pants, toi(ch.pants, .5));
    if (ch.barefoot || (st.noShoe === sd) || (st.noShoe === 2)) { E(g, fx + turn * 12, fy - 7, D.foot * .72, D.foot * .4, ch.skin); St(g, 4, toi(ch.skin, .4)); }
    else if (ch.giayFn) ch.giayFn(g, ch, fx, fy - 5, D.foot, turn, sd);
    else shoe(g, fx, fy - 5, D.foot, ch.shoe, turn);
  }); if (ch.chanFn) ch.chanFn(g, ch, { hipY: hipY + bob, sy, feet, turn, sit, back }); };
  // tay
  const lean = gocNghieng(st);
  const shoulder = sd => viTriVai(D, sd, turn, sy);
  const hands = {};
  const armTarget = sd => { const h = sd < 0 ? st.hl : st.hr, S0 = shoulder(sd);
    if (h) { const q = typeof h === 'function' ? h(t) : h; return [S0[0] + q[0] * (D.a + D.b) / 150, S0[1] + q[1] * (D.a + D.b) / 150]; }
    // khong cho hl/hr: ban tay buong ngang hong moi lua tuoi (dai theo tay thi em be cham goi)
    let x = S0[0] + sd * 24 + turn * 8, y = S0[1] + Math.min(D.hy2 - D.sy - 4, D.a + D.b - 6) + br * 2;
    if (walk != null) { const g = st.vung ?? 1, sw = Math.cos(walk * TAU) * sd * g; x += sw * (Math.abs(turn) > .3 ? Math.sign(turn) * 28 * (st.run ? 1.4 : 1) : 6); /* tay nguoc chan cung ben */ y -= st.run ? 24 * g : Math.abs(sw) * 8; }
    return [x, y]; };
  // chom vai to sau than nen de len co ao, khan: ve lai than trong phan chom vai lan vao giua nguc. Cang tay vat qua vai thi thoi
  const coAo = (pts, r) => { const [x, y] = pts[0], w = D.sw * .36, dx = turn * D.sw * .16, m = D.sw * .45 * (1 - Math.abs(turn) * .14); // m: khong cham net vien suon ao
    if (Math.abs(x - dx) - r > w || pts.some((p, i) => i > pts.length * .45 && Math.hypot(p[0] - x, p[1] - y) < r * 2)) return;
    g.save(); g.beginPath(); g.rect(Math.max(dx - w, -m), sy - 14, Math.min(dx + w, m) - Math.max(dx - w, -m), 90); g.clip(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); torso(g, ch, sy, hipY + bob, turn, back); g.restore(); };
  const doArm = sd => { const o = { vai: behind.includes(sd) || back ? null : [sd * D.sw * (1 - Math.abs(turn) * .14) * .43, sy - 12], kind: sd < 0 ? st.kl : st.kr, under: sd < 0 ? st.ul : st.ur, over: sd < 0 ? st.ol : st.or, elbowIn: sd < 0 ? st.inl : st.inr, coAo: back || behind.includes(sd) ? null : coAo, buong: (sd < 0 ? st.tl : st.tr) ?? +(!(sd < 0 ? st.hl : st.hr) && !st.run) };
    const c = st.cam && st.cam[sd < 0 ? 'l' : 'r']; if (c) { o.chinh = 1; o.kind = 'cam'; o.over = null; o.buong = 0; }
    // st.nam = { l|r: { truc, kep, do, m, luon } }: ngon tay om len do vat ve bang ol/or (do vat van bam theo tay)
    const n = st.nam && st.nam[sd < 0 ? 'l' : 'r']; if (n && (o.over || n.luon)) { const goc = o.over; if (!n.do) o.kind = 'cam'; o.over = (gg, x, y, a) => { if (goc) goc(gg, x, y, a); if (n.do) ngonDo(gg, x, y, ch.D.hand, ch.skin, n.m || sd); else ngonCam(gg, x, y, n.truc || 0, ch.D.hand, ch.skin, n.m || -sd, n.kep); }; } hands[sd < 0 ? 'l' : 'r'] = arm(g, ch, shoulder(sd), armTarget(sd), sd, o); };
  // khong tu giau tay nao: quay sang phai thi vai trai la vai GAN nguoi xem, giau di la nhan vat cut tay. Muon khuat thi khai st.behind
  const behind = st.behind || [];
  if (ch.tailFn) ch.tailFn(g, ch, st, hipY + bob, turn);
  if (ch.sauFn) ch.sauFn(g, ch, { st, sy, hipY: hipY + bob, turn, back, lean, sit });
  const vaoDau = () => { const hy = D.hy + drop + br * 2.6 + bob * 1.3; g.translate(turn * LECH_DAU + (st.headDx || 0), hy + D.r * .8); g.rotate((st.tilt || 0) + noise(t * .5 + ch.seed * 3, 2) * .025); g.translate(0, -D.r * .8 + (st.headDy || 0)); if (ch.dang) g.scale(ch.dang[0], ch.dang[1]); };
  const daXoaToc = !back && !ch.headFn && ch.hat !== 'hood' && TOC_XOA.includes(ch.hairStyle);
  if (daXoaToc) { g.save(); g.translate(0, hipY); g.rotate(lean); g.translate(0, -hipY); vaoDau(); tocXoa(g, ch, D.r, lacToc(ch, st, D.r), khoiDau(D.r, turn, st.nod || 0)); g.restore(); }
  drawLegs();
  g.save(); g.translate(0, hipY); g.rotate(lean); g.translate(0, -hipY);
  behind.forEach(doArm);
  if (st.back) st.back(g, ch, sy);
  if (back) { [-1, 1].forEach(sd => { if (!behind.includes(sd)) doArm(sd); }); }
  R(g, -D.r * .2, sy - 40, D.r * .4, 46, 14, toi(ch.skin, .12));
  torso(g, ch, sy, hipY + bob, turn, back);
  // st.dui: ngoi nhin truoc thi ve khoi dui nam ngang tu hong ra dau goi, che dinh cang chan
  if (st.dui && sit > .5 && !back) { const vay = ch.shirtType === 'dress', col = ch.dui || (vay ? ch.shirt : ch.shorts ? ch.pants : legCol), y = hipY + bob, dx = turn * 46, w = D.hw * .27 + D.lw * .62;
    g.beginPath(); g.moveTo(-D.hw * .44 + turn * 4, y - 16); g.quadraticCurveTo(-w - 8 + dx, y - 2, -w + dx, y + 24); g.quadraticCurveTo(-w * .5 + dx, y + 40, dx, y + 27); g.quadraticCurveTo(w * .5 + dx, y + 40, w + dx, y + 24); g.quadraticCurveTo(w + 8 + dx, y - 2, D.hw * .44 + turn * 4, y - 16); g.closePath();
    g.fillStyle = lg(g, 0, y - 16, 0, y + 38, [toi(col, .1), sang(col, .05), sang(col, .2)]); g.fill(); St(g, 4.5, toi(col, .5)); curve(g, turn * 8, y - 4, dx * .7, y + 12, dx, y + 27, 3, rgba(toi(col, .5), .6)); }
  if (ch.truocFn) ch.truocFn(g, ch, { st, sy, hipY: hipY + bob, turn, back, sit });
  if (st.mid) st.mid(g, ch, sy);
  // tay dua vao vung mat ma khong khai armFront: ve sau dau thi mat ban tay, nen ve de len truoc.
  // Nhin tu sau lung thi khong: tay da ve truoc than, mat o phia ben kia dau
  const front = st.armFront || (back ? [] : [-1, 1]).filter(sd => { if (!(sd < 0 ? st.hl : st.hr)) return false; const T = armTarget(sd);
    return Math.hypot(T[0] - turn * LECH_DAU - (st.headDx || 0), T[1] - (D.hy + drop)) < D.r * 1.25; });
  // bim toc (bimFn) vat truoc vai: de len tay buong, chong hong; tay dua vao truoc nguc thi de len bim
  const vaoNguc = sd => { if (!ch.bimFn || !(sd < 0 ? st.hl : st.hr)) return false; const T = armTarget(sd); return T[0] * sd < D.sw * .43 + D.hand && T[1] < hipY + bob; };
  const veTay = loc => { if (!back) [-1, 1].forEach(sd => { if (!behind.includes(sd) && !front.includes(sd) && loc(sd)) doArm(sd); }); };
  veTay(sd => !vaoNguc(sd));
  if (ch.bimFn && !back) ch.bimFn(g, ch, { st, sy, turn });
  veTay(vaoNguc);
  // tay ve sau bim thi chom vai de dut bim: ve lai doan bim qua chom vai, chua phan dau ra. Ban tay dang o ngang vai thi thoi
  const noiBim = sd => { if (!ch.bimFn || behind.includes(sd)) return; const [x, y] = shoulder(sd), T = armTarget(sd), a = D.aw, dx = turn * LECH_DAU + (st.headDx || 0), hy = D.hy + drop + br * 2.6 + bob * 1.3;
    if (Math.hypot(T[0] - x, T[1] - y) < a * 1.6 || (T[1] > y - a && T[1] < y + a * 1.5 && T[0] * sd < x * sd + D.hand)) return;
    g.save(); g.beginPath(); g.rect(sd < 0 ? x - a : 0, y - a * .8, Math.abs(x) + a, a * 1.5); g.clip(); g.beginPath(); g.rect(-D.sw * 2, y - 200, D.sw * 4, 400);
    headPath({ beginPath() {}, moveTo: (p, q) => g.moveTo(p + dx, q + hy), bezierCurveTo: (...p) => g.bezierCurveTo(...p.map((v, i) => v + (i % 2 ? hy : dx))), closePath: () => g.closePath() }, D.r * 1.04, khoiDau(D.r, turn).T, ch.cam || 0); g.clip('evenodd');
    ch.bimFn(g, ch, { st, sy, turn }); g.restore(); };
  if (!back) [-1, 1].forEach(sd => { if (!front.includes(sd) && vaoNguc(sd)) noiBim(sd); });
  if (st.chest) st.chest(g, ch, sy);
  // dau
  g.save(); vaoDau();
  (ch.headFn || head)(g, ch, daXoaToc ? { ...st, daXoaToc } : st, f, D.r, turn); g.restore();
  front.forEach(sd => { if (!behind.includes(sd)) doArm(sd); });
  front.forEach(noiBim);
  if (st.front) st.front(g, ch, sy, hands);
  if (st.cam) { st.cam.ve(g, sy); for (const k of ['l', 'r']) { const c = st.cam[k]; if (c && hands[k]) ngonCam(g, hands[k][0], hands[k][1], c.truc || 0, D.hand, ch.skin, c.m || (k === 'l' ? 1 : -1), c.kep); } }
  g.restore(); g.restore();
  const ra = {}; for (const k in hands) ra[k] = raNgoaiThan(hands[k], ch, st); return ra;
}

// ---------- anh sang: ve ra dem, nhuom mau moi truong + vien sang ----------
const _pool = [];
function pool(i, w, h) { let c = _pool[i]; if (!c) c = _pool[i] = cv(w, h); if (c.width < w || c.height < h) { c.width = Math.max(c.width, Math.ceil(w)); c.height = Math.max(c.height, Math.ceil(h)); } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.filter = 'none'; x.clearRect(0, 0, c.width, c.height); return [c, x]; }
// L = { amb:'#..', a: do dam nhuom tren, b: duoi, rim:'#..', ra: do dam vien, dir: -1 (sang tu trai) | 1 }
function lit(g, sx, sy, s, box, L, draw, as) { // as: {dau: [x, y, rx, ry] theo toa do hinh, dat: y mat dat tren man hinh} cho anh-sang.js
  if (!L && !(as && ASANG)) { g.save(); g.translate(sx, sy); g.scale(s, s); draw(g); g.restore(); return; }
  let x0 = sx + box[0] * s, y0 = sy + box[1] * s, x1 = sx + box[2] * s, y1 = sy + box[3] * s;
  const le = as && ASANG ? Math.ceil(60 + 60 * s) : 60; // anh sang lam mo hinh: can le rong, khong thi mep khung hinh bi to toi nham
  x0 = Math.max(-le, Math.floor(x0)); y0 = Math.max(-le, Math.floor(y0)); x1 = Math.min(W + le, Math.ceil(x1)); y1 = Math.min(H + le, Math.ceil(y1));
  const w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
  const [c, x] = pool(0, w, h);
  x.save(); x.translate(sx - x0, sy - y0); x.scale(s, s); draw(x); x.restore();
  if (as && ASANG) chieuSang(g, c, x, w, h, s, as.dau && [sx - x0 + as.dau[0] * s, sy - y0 + as.dau[1] * s, as.dau[2] * s, as.dau[3] * s], sx - x0, as.dat == null ? null : as.dat - y0, x0, y0);
  L = L || {};
  if (L.amb) { const [m, z] = pool(2, w, h); z.drawImage(c, 0, 0, w, h, 0, 0, w, h); const top = sy + box[1] * s * .7 - y0, bot = sy - y0;
    x.globalCompositeOperation = 'multiply'; x.fillStyle = lg(x, 0, top, 0, bot, [mix('#ffffff', L.amb, clamp((L.a ?? .2) * 1.25)), mix('#ffffff', L.amb, clamp((L.b ?? .34) * 1.25))]); x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(m, 0, 0, w, h, 0, 0, w, h); }
  if (L.side) { x.globalCompositeOperation = 'source-atop'; const d = L.dir || -1; x.fillStyle = lg(x, sx - x0 + d * 220 * s, 0, sx - x0 - d * 220 * s, 0, [rgba(L.side, (L.sa ?? .25) * .55), rgba(L.side, 0)]); x.fillRect(0, 0, w, h); }
  if (L.rim) {
    const [r, y] = pool(1, w, h); const d = L.dir || -1, off = (L.w || 5.5) * .8 * s;
    y.drawImage(c, 0, 0, w, h, 0, 0, w, h); y.globalCompositeOperation = 'destination-out'; y.drawImage(c, 0, 0, w, h, -d * off, off * .45, w, h);
    y.globalCompositeOperation = 'source-in'; y.fillStyle = L.rim; y.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-atop'; x.globalAlpha = (L.ra ?? .75) * .6; x.drawImage(r, 0, 0, w, h, 0, 0, w, h); x.globalAlpha = 1;
  }
  g.save(); if (L.blur) g.filter = `blur(${L.blur}px)`; g.drawImage(c, 0, 0, w, h, x0, y0, w, h); g.restore();
}
// vaoThan: diem (px, py) tren man hinh -> toa do than cua nhan vat dang ve voi st nay (nguoc cua raNgoaiThan + actor), de ol/or ve do vat
// tu ban tay toi mot diem tren man hinh (thia toi mieng nguoi khac). Bo qua squash, flip, rot
function vaoThan(C, ch, st, px, py) { const [sx, sy, s0] = proj(C, st.x || 0, st.y || 0, st.z || 0), s = s0 * (st.s || 1), D = ch.D, hong = D.hy2 + (st.sit || 0) * (-D.hy2 - (st.seat ?? 26)) + (st.crouch || 0) * -D.hy2 * .55;
  const [x, y] = _quay([(px - sx) / s, (py - sy) / s - hong], -gocNghieng(st)); return [x, y + hong]; }
// tam dau theo toa do than, da tinh ngoi, khuyu, nghieng
function tamDau(ch, st) { if (st.view === 'side') return dauNghiengViTri(ch, st); const D = ch.D; return raNgoaiThan([clamp(st.face || 0, -1, 1) * LECH_DAU, D.hy + (st.sit || 0) * (-D.hy2 - (st.seat ?? 26)) + (st.crouch || 0) * -D.hy2 * .55], ch, st); }
function dauSang(ch, st) { const [x, y] = raManHinh(tamDau(ch, st), st), r = ch.D.r; return [x, y, r * 1.22 * (st.sx || 1), r * 1.08 * (st.sy || 1)]; } // hop dau cho anh-sang.js
// ve nhan vat tai the gioi (X, Z), y do cao so voi dat
function actor(g, C, ch, st, L) {
  const X = st.x, Z = st.z || 0, Y = st.y || 0;
  if (!st.noShadow) bong(g, C, X, Z, ch.D.hw * (st.lie ? 1.8 : ASANG ? .62 : .9) * (st.s || 1), (L && L.shadow) ?? (ASANG ? .5 : .4));
  if (F + Z - C.cz < 60) return { hands: { l: [0, 0], r: [0, 0] }, head: [0, 0], s: 0, sx: 0, sy: 0 };
  const [sx, sy, s0] = proj(C, X, Y, Z); const s = s0 * (st.s || 1); let hands = {};
  const as = ASANG && st.anhSang !== false ? { dau: dauSang(ch, st), dat: st.noShadow ? null : proj(C, X, 0, Z)[1] } : null;
  lit(g, sx, sy, s, st.box || [-340, -720, 340, 60], L, c => { c.save(); if (st.rot) c.rotate(st.rot); if (st.flip) c.scale(-1, 1); if (st.sx || st.sy) c.scale(st.sx || 1, st.sy || 1); /* co gian quanh ban chan (dong-tac.js) */ hands = drawBody(c, ch, st) || {}; c.restore(); }, as);
  const man = p => { const [x, y] = raManHinh(p, st); return [sx + x * s, sy + y * s]; };
  const scr = {}; for (const k in hands) scr[k] = man(hands[k]);
  const headP = man(tamDau(ch, st));
  if (!scr.l) scr.l = headP; if (!scr.r) scr.r = headP; // ngoai khung hinh: lit() bo qua, van tra toa do hop le
  return { hands: scr, head: headP, s, sx, sy };
}
// di bo tu xa den xb trong [ta, tb]: tra x, walk, dang di
function diBo(t, ta, tb, xa, xb, stride) { const k = seg(t, ta, tb), x = lerp(xa, xb, k), moving = t > ta && t < tb; return { x, walk: moving ? Math.abs(x - xa) / stride : null, moving }; }

// tayToi: diem (X, Y) theo toa do than nhan vat -> gia tri hl/hr (dung khi diem cam nam tren do vat)
function tayToi(ch, sd, X, Y, face = 0) { const D = ch.D, [sx, sy] = viTriVai(D, sd, clamp(face, -1, 1), D.sy), k = 150 / (D.a + D.b);
  return [(X - sx) * k, (Y - sy) * k]; }
