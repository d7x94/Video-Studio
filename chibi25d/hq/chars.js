// chars.js - nhan vat chibi: khop tay 2 doan, buoc khong truot, mat bieu cam, anh sang theo canh.
const INK = '#3b2140';
const AGE = {
  kid:   { r: 106, hy: -276, sy: -178, hy2: -82, sw: 92, hw: 104, a: 56, b: 54, aw: 27, lw: 31, hand: 23, foot: 27, stride: 110 },
  adult: { r: 108, hy: -406, sy: -302, hy2: -142, sw: 122, hw: 108, a: 84, b: 80, aw: 33, lw: 38, hand: 20, foot: 33, stride: 170 },
  old:   { r: 106, hy: -358, sy: -256, hy2: -122, sw: 116, hw: 112, a: 76, b: 70, aw: 31, lw: 35, hand: 22, foot: 31, stride: 120 },
  teen:  { r: 106, hy: -358, sy: -254, hy2: -118, sw: 106, hw: 104, a: 72, b: 68, aw: 29, lw: 34, hand: 21, foot: 29, stride: 140 }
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

function headPath(g, r) { g.beginPath(); g.moveTo(0, -r);
  g.bezierCurveTo(r * .62, -r, r * 1.05, -r * .56, r * 1.02, 0); g.bezierCurveTo(r * 1.06, r * .5, r * .7, r * .9, 0, r * .91);
  g.bezierCurveTo(-r * .7, r * .9, -r * 1.06, r * .5, -r * 1.02, 0); g.bezierCurveTo(-r * 1.05, -r * .56, -r * .62, -r, 0, -r); g.closePath(); }

function eye(g, x, y, rx, ry, ch, f, side, blink, look) {
  const k = f.e; g.save(); g.translate(x, y);
  const lash = (yy, lift, w) => { g.beginPath(); g.moveTo(-rx * 1.08, yy + lift * .5); g.quadraticCurveTo(0, yy - lift, rx * 1.08, yy + lift * .5); St(g, w, INK); };
  if (k === 'happy') { g.beginPath(); g.moveTo(-rx, ry * .22); g.quadraticCurveTo(0, -ry * .68, rx, ry * .22); St(g, rx * .34, INK); g.restore(); return; }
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
  if (m === 'shout' || m === 'wail') { g.beginPath(); g.moveTo(-w * .8, m === 'wail' ? 10 : 0); g.quadraticCurveTo(0, -12, w * .8, m === 'wail' ? 10 : 0); g.quadraticCurveTo(w * .6, w * 1.5, 0, w * 1.45); g.quadraticCurveTo(-w * .6, w * 1.5, -w * .8, m === 'wail' ? 10 : 0); g.fillStyle = '#7a2740'; g.fill(); St(g, 4.5, INK); g.save(); g.clip(); E(g, 0, w * 1.5, w * .52, w * .45, '#ff8590'); g.restore(); }
  g.restore();
}

// ---------- toc ----------
function hairGrad(g, ch, r) { return lg(g, -r * .7, -r * 1.2, r * .6, r * .9, [[0, sang(ch.hair, .16)], [.4, ch.hair], [1, toi(ch.hair, .42)]]); }
function lock(g, pts, fill, edge) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); g.closePath(); g.fillStyle = fill; g.fill(); if (edge) St(g, 4, edge); }
function hairBack(g, ch, r, sway, view) {
  const h = hairGrad(g, ch, r), e = toi(ch.hair, .55), s = ch.hairStyle;
  if (s === 'bob') { lock(g, [-r * 1.12, -r * .3, -r * 1.34, r * .55, -r * 1.02 + sway, r * .98, -r * .6, r * .9, 0, r * .72, r * .6, r * .9, r * 1.02 + sway, r * .98, r * 1.34, r * .55, r * 1.12, -r * .3, 0, -r * 1.8, -r * 1.12, -r * .3], h, e); }
  if (s === 'long' || s === 'raincoat') { lock(g, [-r * 1.08, -r * .3, -r * 1.3, r * .9, -r * 1.0 + sway, r * 1.75, -r * .5, r * 1.6, 0, r * 1.95, r * .5, r * 1.6, r * 1.0 + sway, r * 1.75, r * 1.3, r * .9, r * 1.08, -r * .3, 0, -r * 1.75, -r * 1.08, -r * .3], h, e); }
  if (s === 'pigtails') { for (const sd of [-1, 1]) { g.save(); g.translate(sd * r * .9, -r * .28); g.rotate(sd * -.12 + sway / r * .8); lock(g, [0, -r * .12, sd * r * .72, -r * .12, sd * r * .62, r * .62, sd * r * .56, r * .98, sd * r * .3, r * .82, sd * r * .16, r * .9, -sd * r * .04, r * .4, -sd * r * .1, r * .14, 0, -r * .12], h, e); curve(g, sd * r * .18, r * .05, sd * r * .42, r * .3, sd * r * .36, r * .68, 4, rgba(e, .6)); E(g, sd * r * .06, 0, r * .12, r * .17, ch.tie || '#ff6f61', sd * -.5); St(g, 4, toi(ch.tie || '#ff6f61', .5)); g.restore(); } }
  if (s === 'bun' || s === 'granny') { E(g, 0, -r * 1.02, r * .44, r * .36, h); St(g, 4, e); curve(g, -r * .3, -r * 1.05, 0, -r * 1.3, r * .3, -r * 1.0, 4, rgba(e, .6)); }
  if (s === 'pony') { g.save(); g.translate(r * .7, -r * .6); g.rotate(sway / r); lock(g, [0, -r * .2, r * .8, -r * .1, r * .66, r * .8, r * .56, r * 1.2, r * .3, r * .9, r * .1, r * .6, -r * .1, r * .2, -r * .2, 0, 0, -r * .2], h, e); g.restore(); }
}
function hairFront(g, ch, r, dx) {
  const s = ch.hairStyle, h = hairGrad(g, ch, r), e = toi(ch.hair, .55);
  g.save();
  if (s === 'bald') { for (const sd of [-1, 1]) lock(g, [sd * r * .72, -r * .66, sd * r * 1.22, -r * .5, sd * r * 1.08, r * .12, sd * r * 1.02, r * .3, sd * r * .9, r * .06, sd * r * .98, -r * .26, sd * r * .72, -r * .66], h, e); curve(g, -r * .2 + dx * .4, -r * .96, 0, -r * 1.16, r * .22 + dx * .4, -r * 1.0, 6, ch.hair); E(g, -r * .32, -r * .7, r * .24, r * .1, 'rgba(255,255,255,.35)', -.4); g.restore(); return; }
  // mai toc: vom dau + cac lon mai
  const top = -r * 1.09;
  g.beginPath(); g.moveTo(-r * 1.07, r * .1);
  g.bezierCurveTo(-r * 1.22, -r * .62, -r * .74, top, 0, top); g.bezierCurveTo(r * .74, top, r * 1.22, -r * .62, r * 1.07, r * .1);
  if (s === 'bob' || s === 'long' || s === 'pigtails' || s === 'raincoat') { // mai ngang re lon
    g.quadraticCurveTo(r * .9, -r * .1, r * .86, -r * .3); g.quadraticCurveTo(r * .72 + dx, -r * .18, r * .56 + dx, -r * .2); g.quadraticCurveTo(r * .52 + dx, -r * .38, r * .44 + dx, -r * .46); g.quadraticCurveTo(r * .3 + dx, -r * .22, r * .06 + dx, -r * .2); g.quadraticCurveTo(r * .1 + dx, -r * .36, r * .04 + dx, -r * .48); g.quadraticCurveTo(-r * .14 + dx, -r * .2, -r * .42 + dx, -r * .2); g.quadraticCurveTo(-r * .38 + dx, -r * .34, -r * .44 + dx, -r * .46); g.quadraticCurveTo(-r * .62 + dx, -r * .2, -r * .84, -r * .24); g.quadraticCurveTo(-r * .92, -r * .06, -r * 1.07, r * .1);
  } else if (s === 'spiky' || s === 'boy' || s === 'messy') {
    g.quadraticCurveTo(r * .96, -r * .14, r * .8, -r * .36); g.quadraticCurveTo(r * .66 + dx, -r * .22, r * .52 + dx, -r * .2); g.quadraticCurveTo(r * .5 + dx, -r * .4, r * .36 + dx, -r * .5); g.quadraticCurveTo(r * .2 + dx, -r * .28, -r * .04 + dx, -r * .22); g.quadraticCurveTo(r * .02 + dx, -r * .42, -r * .1 + dx, -r * .54); g.quadraticCurveTo(-r * .3 + dx, -r * .3, -r * .56 + dx, -r * .24); g.quadraticCurveTo(-r * .54 + dx, -r * .4, -r * .62, -r * .5); g.quadraticCurveTo(-r * .88, -r * .28, -r * .9, -r * .1); g.quadraticCurveTo(-r * 1.0, -r * .04, -r * 1.07, r * .1);
  } else if (s === 'granny' || s === 'bun') { // chai nguoc re giua
    g.quadraticCurveTo(r * .96, -r * .3, r * .62, -r * .56); g.quadraticCurveTo(r * .24 + dx, -r * .72, 0 + dx * .6, -r * .76); g.quadraticCurveTo(-r * .24 + dx, -r * .72, -r * .62, -r * .56); g.quadraticCurveTo(-r * .96, -r * .3, -r * 1.07, r * .1);
  } else { // short / adult man
    g.quadraticCurveTo(r * .98, -r * .12, r * .86, -r * .42); g.quadraticCurveTo(r * .5 + dx, -r * .66, r * .2 + dx, -r * .5); g.quadraticCurveTo(-r * .1 + dx, -r * .34, -r * .46 + dx, -r * .42); g.quadraticCurveTo(-r * .3 + dx, -r * .5, -r * .24 + dx, -r * .62); g.quadraticCurveTo(-r * .6, -r * .46, -r * .86, -r * .42); g.quadraticCurveTo(-r * .98, -r * .12, -r * 1.07, r * .1);
  }
  g.closePath(); g.fillStyle = h; g.fill(); St(g, 4, e);
  if (s === 'spiky' || s === 'messy') { for (const [a, l] of [[-.75, .34], [-.3, .4], [.2, .3], [.66, .36]]) { const x = Math.sin(a) * r * 1.02, y = -Math.cos(a) * r * 1.03; lock(g, [x - r * .2, y + r * .14, x - r * .02, y - r * .06, x + Math.sin(a) * r * l + r * .06, y - r * l * .62, x + r * .16, y - r * .02, x + r * .2, y + r * .16], h, null); curve(g, x - r * .16, y + r * .06, x, y - r * .06, x + Math.sin(a) * r * l + r * .06, y - r * l * .62, 4, e); curve(g, x + Math.sin(a) * r * l + r * .06, y - r * l * .62, x + r * .15, y - r * .04, x + r * .2, y + r * .1, 4, e); } }
  if (s === 'bob' || s === 'long' || s === 'pigtails') { for (const sd of [-1, 1]) lock(g, [sd * r * .98, -r * .4, sd * r * 1.14, r * .1, sd * r * .98, r * .52, sd * r * .84, r * .2, sd * r * .82, -r * .24, sd * r * .9, -r * .4, sd * r * .98, -r * .4], h, null); curve(g, dx * .5, top + 6, -r * .1 + dx, -r * .66, -r * .2 + dx, -r * .5, 3.5, rgba(e, .55)); curve(g, r * .1 + dx * .5, top + 8, r * .46 + dx, -r * .7, r * .5 + dx, -r * .46, 3.5, rgba(e, .55)); }
  if (s === 'granny' || s === 'bun') { for (let i = -3; i <= 3; i++) curve(g, i * r * .13 + dx * .5, -r * .76, i * r * .3, -r * .94, i * r * .16, -r * 1.06, 3, rgba(e, .4)); }
  // vong sang toc
  g.save(); g.globalAlpha = .34; g.beginPath(); g.moveTo(-r * .72, -r * .62); g.quadraticCurveTo(0, -r * 1.02, r * .66, -r * .66); St(g, r * .1, sang(ch.hair, .55)); g.globalAlpha = .5; g.beginPath(); g.moveTo(-r * .52, -r * .75); g.quadraticCurveTo(-r * .3, -r * .86, -r * .08, -r * .87); St(g, r * .05, '#fff1dd'); g.restore();
  g.restore();
}
function hat(g, ch, r, dx) {
  if (ch.hat === 'nonla') { g.save(); g.translate(dx * .3, -r * .58); g.rotate(-.04);
    g.beginPath(); g.moveTo(-r * 1.56, r * .06); g.quadraticCurveTo(-r * .7, -r * .3, 0, -r * 1.02); g.quadraticCurveTo(r * .7, -r * .3, r * 1.56, r * .06); g.quadraticCurveTo(0, r * .38, -r * 1.56, r * .06); g.closePath();
    g.fillStyle = lg(g, -r, -r * .8, r, r * .3, ['#fff0c4', '#e9c77e', '#b98f52']); g.fill(); St(g, 5, '#7c5a34');
    g.save(); g.clip(); for (let i = 1; i < 6; i++) curve(g, -r * 1.56 * i / 5.6, -r * 1.02 + i * r * .2, 0, -r * 1.02 + i * r * .27, r * 1.56 * i / 5.6, -r * 1.02 + i * r * .2, 2.5, 'rgba(124,90,52,.5)'); g.restore(); g.restore(); }
  if (ch.hat === 'helmet') { g.save(); g.translate(dx * .3, -r * .46); g.beginPath(); g.moveTo(-r * 1.14, 0); g.bezierCurveTo(-r * 1.12, -r * .96, r * 1.12, -r * .96, r * 1.14, 0); g.quadraticCurveTo(0, -r * .28, -r * 1.14, 0); g.fillStyle = rg(g, -r * .35, -r * .55, 0, r * 1.3, [sang(ch.hatCol, .5), ch.hatCol, toi(ch.hatCol, .35)]); g.fill(); St(g, 5, toi(ch.hatCol, .55)); curve(g, -r * .2, -r * .7, 0, -r * .76, r * .2, -r * .7, 9, toi(ch.hatCol, .25)); E(g, -r * .5, -r * .42, r * .2, r * .08, 'rgba(255,255,255,.6)', -.6); g.restore(); }
  if (ch.hat === 'cap') { g.save(); g.translate(dx * .4, -r * .56); g.beginPath(); g.moveTo(-r * 1.02, 0); g.bezierCurveTo(-r * .96, -r * .82, r * .96, -r * .82, r * 1.02, 0); g.quadraticCurveTo(0, -r * .2, -r * 1.02, 0); g.fillStyle = lg(g, -r, -r * .6, r, 0, [sang(ch.hatCol, .25), ch.hatCol, toi(ch.hatCol, .35)]); g.fill(); St(g, 4.5, toi(ch.hatCol, .55)); g.beginPath(); g.moveTo(-r * .66 + dx, -r * .1); g.quadraticCurveTo(dx * 2, r * .3, r * .66 + dx, -r * .1); g.quadraticCurveTo(dx, -r * .18, -r * .66 + dx, -r * .1); g.fillStyle = toi(ch.hatCol, .2); g.fill(); St(g, 4, toi(ch.hatCol, .55)); E(g, 0, -r * .62, r * .09, r * .06, toi(ch.hatCol, .2)); g.restore(); }
  if (ch.hat === 'pot') { g.save(); g.translate(dx * .3, -r * .66); g.rotate(-.1); R(g, -r * .92, -r * .66, r * 1.84, r * .7, [r * .5, r * .5, 6, 6], lg(g, -r, 0, r, 0, ['#8e99ad', '#f2f5fa', '#aab4c6', '#6c768c'])); St(g, 5, '#3d4459'); R(g, -r * 1.02, -r * .04, r * 2.04, r * .14, r * .06, lg(g, -r, 0, r, 0, ['#b8c0d0', '#fff', '#7a849a'])); St(g, 4, '#3d4459'); for (const sd of [-1, 1]) { R(g, sd * r * .92 - r * .12, -r * .38, r * .24, r * .12, 6, '#3d4459'); } E(g, -r * .4, -r * .44, r * .1, r * .14, 'rgba(255,255,255,.8)', .5); g.restore(); }
}

// ---------- than, tay, chan ----------
function ik(sx, sy, tx, ty, a, b, bend) { let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy) || 1; const max = a + b - .5; if (d > max) { tx = sx + dx / d * max; ty = sy + dy / d * max; d = max; dx = tx - sx; dy = ty - sy; } d = Math.max(d, Math.abs(a - b) + 1); const ang = Math.atan2(dy, dx) + bend * Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); return [[sx + Math.cos(ang) * a, sy + Math.sin(ang) * a], [tx, ty]]; }
function limb(g, pts, w, col, edge) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.quadraticCurveTo(pts[1][0] * 1.0 + (pts[1][0] - (pts[0][0] + pts[2][0]) / 2) * .55, pts[1][1] + (pts[1][1] - (pts[0][1] + pts[2][1]) / 2) * .55, pts[2][0], pts[2][1]); St(g, w + 8, edge); St(g, w, col); }
function qpt(p0, c, p1, k) { return [(1 - k) * (1 - k) * p0[0] + 2 * (1 - k) * k * c[0] + k * k * p1[0], (1 - k) * (1 - k) * p0[1] + 2 * (1 - k) * k * c[1] + k * k * p1[1]]; }
// ve gop: vien truoc, to mau sau -> mot khoi lien, khong co duong vien ben trong
function capP(g, x0, y0, x1, y1, w) { const a = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.arc(x0, y0, w / 2, a + Math.PI / 2, a - Math.PI / 2); g.arc(x1, y1, w / 2, a - Math.PI / 2, a + Math.PI / 2); g.closePath(); }
function elP(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); }
function gop(g, ds, skin, edge, lw) { for (const d of ds) { d(); St(g, lw * 2, edge); } g.fillStyle = skin; for (const d of ds) { d(); g.fill(); } }
function hand(g, x, y, ang, r, skin, kind, side) { g.save(); g.translate(x, y); g.rotate(ang - Math.PI / 2); const edge = toi(skin, .4), lw = Math.max(3.5, r * .13);
  const ds = [() => elP(g, 0, r * .42, r * .7, r * .7), () => capP(g, -side * r * .42, r * .08, -side * r * .86, r * .62, r * .42)];
  if (kind === 'open') for (const k of [-1.5, -.5, .5, 1.5]) ds.push(() => capP(g, k * r * .28, r * .7, k * r * .38, r * (1.36 - Math.abs(k) * .09), r * .34));
  if (kind === 'point') ds.push(() => capP(g, side * r * .18, r * .7, side * r * .18, r * 1.62, r * .42));
  gop(g, ds, skin, edge, lw);
  R(g, -r * .42, -r * .34, r * .84, r * .62, 0, skin);
  if (kind === 'open') { for (const k of [-1, 0, 1]) line(g, [[k * r * .3, r * .9], [k * r * .345, r * 1.14]], lw * .6, edge); }
  else { curve(g, -side * r * .36, r * .34, -side * r * .5, r * .66, -side * r * .66, r * .74, lw * .65, edge); for (const k of [.06, .36]) curve(g, side * r * k, r * .82, side * r * (k + .03), r * .94, side * r * k, r * 1.06, lw * .6, edge); }
  g.restore(); }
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
function ngonCam(g, x, y, truc, r, skin, m, kep) { namTay(g, x, y, r * (kep ? .86 : 1.04), truc, m, skin); }
// ngonDo: ban tay ngua do day do vat (ve sau do vat). m = phia ngoai (-1|1)
function ngonDo(g, x, y, r, skin, m) { g.save(); g.translate(x, y); g.scale(m, 1); const edge = toi(skin, .4);
  g.beginPath(); g.moveTo(-r * 1.0, r * .02); g.quadraticCurveTo(-r * .7, r * .72, r * .2, r * .66); g.quadraticCurveTo(r * .98, r * .55, r * 1.04, -r * .12); g.quadraticCurveTo(0, r * .3, -r * 1.0, r * .02); g.closePath(); g.fillStyle = skin; g.fill(); St(g, 3.5, edge);
  for (let i = 0; i < 3; i++) { g.save(); g.translate(r * (.98 - i * .34), -r * (.2 - i * .1)); g.rotate(-1.25); R(g, -r * .34, -r * .18, r * .68, r * .36, r * .18, skin); St(g, 3, edge); g.restore(); }
  g.save(); g.translate(-r * .96, -r * .12); g.rotate(1.1); R(g, -r * .38, -r * .2, r * .76, r * .4, r * .2, skin); St(g, 3, edge); g.restore(); g.restore(); }
// khuyu tay: (1) dich gan thi doan tay co ngan (tay dua ve phia nguoi xem), khong choi khuyu thanh chu C
// (2) khuyu uu tien ra ngoai va xuong duoi; chuyen lien tuc, khong giat khi tay di qua vung giua
function khopTay(S0, T, a, b, side, o) {
  let dx = T[0] - S0[0], dy = T[1] - S0[1], d = Math.hypot(dx, dy) || 1;
  const full = a + b;
  // duoi: 1 khi dich o duoi vai, 0 khi ngang hoac tren vai. sat: 1 khi dich o canh hay truoc than, 0 khi chech han ra ngoai
  const duoi = sm((dy / d - .1) / .6), sat = duoi * (1 - sm((dx * side / d - .3) / .3));
  // dich duoi vai ma qua gan vai thi dua ban tay ra xa them, khong thu thanh nam dam duoi cam. Sat than (chong hong, chap tay
  // truoc nguc) thi chi day it, ban tay toi dung dich
  const tha = +o.buong || 0;
  const toiThieu = o.chinh ? 0 : full * lerp(.76, .46, sat) * duoi * (1 - tha);
  if (d < toiThieu) { dx *= toiThieu / d; dy *= toiThieu / d; d = toiThieu; }
  // sat than thi giu doan tay gan du dai de khuyu gap ra ngoai; cho khac dich gan thi co ngan. Tay buong (o.buong) thi gan thang:
  // khuyu be ra hai ben nhin nhu gu lung
  const sum = clamp(lerp(Math.max(d * 1.2, full * .84 * sat), d * 1.03, tha), full * .5, full), k = sum / full; a *= k; b *= k;
  const vx = dx / d || 0, vy = vx || dy ? dy / d : 1;
  d = clamp(d, Math.abs(a - b) + 1, sum - .5);
  const Hd = [S0[0] + vx * d, S0[1] + vy * d];
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const px = -vy, py = vx; // phap tuyen
  let w;
  if (o.bend != null) w = Math.sign(o.bend) || 1;
  else { const diem = px * side * (o.elbowIn ? -1 : 1) + py * .6; w = clamp(diem / .35, -1, 1); }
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
  const long = ch.shirtType !== 'tee' && ch.shirtType !== 'dress' && ch.shirtType !== 'tank';
  const sleeve = ch.sleeve || ch.shirt, se = toi(sleeve, .45), ke = toi(ch.skin, .4);
  const pts = duongTay(S0, El, Hd), N = pts.length - 1;
  const w0 = D.aw * 1.1, w1 = D.aw * .84;
  // vien bat dau duoi vai mot chut, nen tay lien voi than (khong thanh ong roi dan len ao)
  if (long) {
    ongTay(g, pts, w0 + 8, w1 + 8, se, .24); ongTay(g, pts, w0, w1, sleeve);
    ongTay(g, pts, w1 * .96, w1 * .96, toi(sleeve, .18), .88, .96);
  } else {
    ongTay(g, pts, w0 * .82 + 8, w1 * .8 + 8, ke, .3); ongTay(g, pts, w0 * .82, w1 * .8, ch.skin);
    ongTay(g, pts, w0 + 9, w0 + 4, se, .2, .42); ongTay(g, pts, w0 + 1, w0 - 4, sleeve, 0, .4);
  }
  g.save(); g.globalAlpha = .22; g.beginPath();
  for (let i = Math.round(N * .2); i <= Math.round(N * .86); i++) { const p = pts[i]; i === Math.round(N * .2) ? g.moveTo(p[0] + D.aw * .2, p[1] + D.aw * .08) : g.lineTo(p[0] + D.aw * .2, p[1] + D.aw * .08); }
  St(g, D.aw * .22, toi(long ? sleeve : ch.skin, .35)); g.restore();
  const p2 = pts[N - 3]; const ang = Math.atan2(Hd[1] - p2[1], Hd[0] - p2[0]);
  if (o.under) o.under(g, Hd[0], Hd[1], ang);
  hand(g, Hd[0], Hd[1], ang, D.hand, ch.skin, o.kind, side);
  if (o.over) o.over(g, Hd[0], Hd[1], ang);
  return Hd;
}
function shoe(g, x, y, r, col, turn) { const e = toi(col, .55); g.save(); g.translate(x + turn * r * .45, y);
  g.beginPath(); g.moveTo(-r * .86, -r * .1); g.bezierCurveTo(-r * .9, -r * .92, r * .9, -r * .92, r * .86, -r * .1); g.quadraticCurveTo(r * .9, r * .16, r * .5, r * .18); g.lineTo(-r * .5, r * .18); g.quadraticCurveTo(-r * .9, r * .16, -r * .86, -r * .1); g.closePath(); g.fillStyle = lg(g, 0, -r * .7, 0, r * .2, [sang(col, .35), col, toi(col, .2)]); g.fill(); St(g, 4, e); curve(g, -r * .8, 0, 0, r * .08, r * .8, 0, 3, rgba(e, .6)); g.restore(); }

function torsoPath(g, ch, sy, hy, sw, hw) { const t = ch.shirtType;
  const bot = t === 'dress' ? hy + (hy - sy) * .42 : t === 'raincoat' ? hy + (hy - sy) * .82 : t === 'baba' || t === 'pajama' ? hy + 22 : hy + 14;
  const bw = t === 'dress' ? hw * 1.42 : t === 'raincoat' ? hw * 1.75 : hw;
  g.beginPath(); g.moveTo(-sw * .3, sy - 14); g.quadraticCurveTo(-sw * .56, sy - 8, -sw * .54, sy + 22); g.quadraticCurveTo(-bw * .48, (sy + bot) / 2, -bw * .52, bot - 8); g.quadraticCurveTo(0, bot + 14, bw * .52, bot - 8); g.quadraticCurveTo(bw * .48, (sy + bot) / 2, sw * .54, sy + 22); g.quadraticCurveTo(sw * .56, sy - 8, sw * .3, sy - 14); g.closePath(); return [bot, bw]; }
function torso(g, ch, sy, hy, turn, back) {
  const D = ch.D, sw = D.sw * (1 - Math.abs(turn) * .14), hw = D.hw * (1 - Math.abs(turn) * .14), t = ch.shirtType, e = toi(ch.shirt, .5), dx = turn * sw * .18;
  const [bot, bw] = torsoPath(g, ch, sy, hy, sw, hw);
  g.fillStyle = lg(g, -bw * .5, sy, bw * .55, bot, [[0, sang(ch.shirt, .2)], [.42, ch.shirt], [1, toi(ch.shirt, .3)]]); g.fill(); St(g, 5, e);
  g.save(); torsoPath(g, ch, sy, hy, sw, hw); g.clip();
  E(g, 0, sy - 22, sw * .62, 40, rgba(toi(ch.shirt, .6), .38)); // bong cam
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
  g.restore();
}

function head(g, ch, st, f, r, turn) {
  const skin = ch.skin, e = toi(skin, .42), dx = turn * r * .34, t = st.t;
  const sway = (st.sway || 0) + noise(t * 1.1 + ch.seed * 7, 3) * r * .03;
  const back = st.view === 'back';
  if (ch.hat !== 'hood') hairBack(g, ch, r, sway, st.view);
  if (ch.hat === 'hood') { g.beginPath(); g.moveTo(-r * 1.28, r * 1.02); g.bezierCurveTo(-r * 1.55, -r * .5, -r * .9, -r * 1.42, 0, -r * 1.42); g.bezierCurveTo(r * .9, -r * 1.42, r * 1.55, -r * .5, r * 1.28, r * 1.02); g.closePath(); g.fillStyle = lg(g, -r, -r, r, r, [sang(ch.shirt, .28), ch.shirt, toi(ch.shirt, .4)]); g.fill(); St(g, 5, toi(ch.shirt, .6)); }
  // tai
  if (ch.hat !== 'hood') for (const sd of [-1, 1]) { if (turn * sd > .45) continue; const ex = sd * r * 1.0 - dx * .5, ey = r * .14; E(g, ex, ey, r * .16, r * .21, skin); St(g, 4.5, e); curve(g, ex - sd * r * .02, ey - r * .08, ex + sd * r * .09, ey, ex - sd * r * .02, ey + r * .09, 3.5, rgba(e, .6)); }
  headPath(g, r); g.fillStyle = rg(g, -r * .3, -r * .2, r * .2, r * 1.5, [[0, sang(skin, .28)], [.5, skin], [1, mix(skin, '#e0788a', .42)]], -r * .15, -r * .05); g.fill(); St(g, 4.5, e);
  if (back) { const hg = hairGrad(g, ch, r), e2 = toi(ch.hair, .55);
    if (ch.hairStyle === 'bald') { g.beginPath(); g.moveTo(-r * 1.04, -r * .1); g.quadraticCurveTo(0, r * .34, r * 1.04, -r * .1); g.bezierCurveTo(r * 1.04, r * .52, r * .6, r * .82, 0, r * .84); g.bezierCurveTo(-r * .6, r * .82, -r * 1.04, r * .52, -r * 1.04, -r * .1); g.fillStyle = hg; g.fill(); St(g, 4, e2); E(g, -r * .3, -r * .6, r * .3, r * .14, 'rgba(255,255,255,.35)', -.4); }
    else { g.beginPath(); g.moveTo(-r * 1.06, -r * .2); g.bezierCurveTo(-r * 1.12, -r * 1.34, r * 1.12, -r * 1.34, r * 1.06, -r * .2); g.bezierCurveTo(r * 1.08, r * .5, r * .66, r * .86, r * .26, r * .8); g.quadraticCurveTo(r * .1, r * .96, 0, r * .82); g.quadraticCurveTo(-r * .14, r * .97, -r * .28, r * .8); g.bezierCurveTo(-r * .66, r * .86, -r * 1.08, r * .5, -r * 1.06, -r * .2); g.closePath(); g.fillStyle = hg; g.fill(); St(g, 4.5, e2);
      curve(g, 0, -r * .92, r * .08, -r * .3, 0, r * .46, 3.5, rgba(e2, .8)); for (const sd of [-1, 1]) { curve(g, sd * r * .1, -r * .9, sd * r * .66, -r * .5, sd * r * .86, r * .16, 3, rgba(e2, .6)); curve(g, sd * r * .06, -r * .5, sd * r * .34, -r * .06, sd * r * .56, r * .56, 2.5, rgba(e2, .45)); curve(g, sd * r * .26, -r * .76, sd * r * .66, -r * .46, sd * r * .78, -r * .04, 7, rgba(sang(ch.hair, .35), .35)); } }
    hat(g, ch, r, 0); return; }
  g.save(); headPath(g, r * .99); g.clip();
  if (ch.hairStyle !== 'bald') { g.save(); g.translate(0, r * .11); g.beginPath(); g.rect(-r * 1.2, -r * 1.2, r * 2.4, r * .78); g.fillStyle = lg(g, 0, -r * 1.0, 0, -r * .42, [rgba('#a8436a', .26), rgba('#a8436a', .16), rgba('#a8436a', 0)]); g.fill(); g.restore(); }
  if (ch.hat === 'nonla' || ch.hat === 'cap' || ch.hat === 'helmet' || ch.hat === 'hood' || ch.hat === 'pot') { R(g, -r * 1.2, -r * 1.1, r * 2.4, r * (ch.hat === 'nonla' ? .92 : .8), r * .5, rgba('#5b2450', .22)); }
  if (st.gloom) E(g, 0, -r * .5, r * 1.5, r * .9, rg(g, 0, -r * .7, 0, r * 1.4, [rgba('#2a1d5a', .7 * st.gloom), rgba('#2a1d5a', 0)]));
  g.restore();
  if (ch.hat === 'hood') { g.save(); headPath(g, r * .99); g.clip(); hairFront(g, ch, r, dx * .6); g.restore(); } else hairFront(g, ch, r, dx * .6);
  // mat
  const fy = r * .17 + (st.nod || 0) * r * .18, ex = r * .43, comp = sd => 1 - Math.max(0, turn * sd) * .3;
  const blinkT = (t + ch.seed * 1.37) % 3.4, blink = st.blink != null ? st.blink : (blinkT < .16 ? Math.sin(Math.PI * blinkT / .16) : 0);
  const look = st.look || f.look || [noise(t * .7 + ch.seed, 1) * .25, 0];
  const erx = r * (ch.age === 'kid' ? .185 : .165), ery = r * (ch.age === 'kid' ? .235 : ch.age === 'old' ? .175 : .205);
  for (const sd of [-1, 1]) eye(g, sd * ex * comp(sd) + dx, fy, erx * comp(sd), ery, ch, f, sd, blink, look);
  if (ch.glasses) { for (const sd of [-1, 1]) { R(g, sd * ex * comp(sd) + dx - erx * 1.55 * comp(sd), fy - ery * 1.2, erx * 3.1 * comp(sd), ery * 2.45, erx, rgba('#d8ecff', .14)); St(g, 5.5, '#4a3350'); line(g, [[sd * ex * comp(sd) + dx - erx * .8, fy - ery * .5], [sd * ex * comp(sd) + dx - erx * .2, fy - ery * .9]], 5, 'rgba(255,255,255,.7)'); } curve(g, dx - ex * .28, fy - 4, dx, fy - 14, dx + ex * .28, fy - 4, 5, '#4a3350'); }
  // long may
  const bc = ch.brow || (ch.age === 'old' ? ch.hair : toi(ch.hair, .25)), by = fy - ery - r * .13 - (f.bl || 0) * r * .06 - (st.browUp || 0) * r * .08;
  for (const sd of [-1, 1]) { const x = sd * ex * comp(sd) + dx, a = f.b || 0, in_ = x - sd * erx * .95, out = x + sd * erx * .95; g.beginPath(); g.moveTo(in_, by + a * r * .25); g.quadraticCurveTo(x, by - r * .05, out, by - a * r * .12); St(g, ch.age === 'old' ? 9 : 6.5, bc); }
  // mui
  curve(g, dx * 1.15 - r * .035, fy + r * .25, dx * 1.15 + r * .015 + turn * r * .08, fy + r * .29, dx * 1.15 + r * .045, fy + r * .245, 4, rgba(e, .85));
  // ma
  const bl = .3 + (f.blush ? .25 : 0) + (st.blush || 0) * .4;
  for (const sd of [-1, 1]) { const x = sd * r * .66 * comp(sd) + dx * .8, y = fy + r * .31; E(g, x, y, r * .2, r * .13, rg(g, x, y, 0, r * .2, [rgba('#ff5f7e', bl), rgba('#ff5f7e', 0)])); if (f.blush || st.blush > .5) for (let k = -1; k <= 1; k++) line(g, [[x + k * 13 + 4, y - 6], [x + k * 13 - 4, y + 7]], 2.5, rgba('#d9466a', .7)); }
  if (ch.age === 'old') { for (const sd of [-1, 1]) { curve(g, sd * r * .66 + dx, fy - r * .02, sd * r * .74 + dx, fy + r * .02, sd * r * .8 + dx, fy - r * .01, 3, rgba(e, .55)); curve(g, sd * r * .66 + dx, fy + r * .06, sd * r * .73 + dx, fy + r * .11, sd * r * .77 + dx, fy + r * .12, 3, rgba(e, .45)); curve(g, sd * r * .2 + dx, fy + r * .28, sd * r * .28 + dx, fy + r * .36, sd * r * .27 + dx, fy + r * .46, 3, rgba(e, .4)); } curve(g, -r * .16 + dx, -r * .42, dx, -r * .46, r * .16 + dx, -r * .42, 3, rgba(e, .4)); }
  // mieng
  g.save(); g.translate(dx * 1.1, fy + r * (ch.mustache ? .53 : .43));
  mouth(g, r, st.mouth || f.m, st.talk || 0, t);
  g.restore();
  if (ch.mustache) { g.save(); g.translate(dx * 1.1, fy + r * .345); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * r * .18, -r * .07, sd * r * .34, r * .1); g.quadraticCurveTo(sd * r * .14, r * .1, 0, r * .06); g.fillStyle = ch.mustache; g.fill(); St(g, 2.5, toi(ch.mustache, .3)); } g.restore(); }
  if (ch.stubble) for (let i = 0; i < 70; i++) { const a = hash(i) * 2 - 1, b = hash(i + 40); E(g, a * r * .55 + dx, r * .55 + b * r * .28 - a * a * r * .12, 1.6, 1.6, rgba('#3b2430', .32)); }
  if (f.tear || st.tear) { for (const sd of [-1, 1]) { const x = sd * ex + dx + sd * erx * .3, k = ((t * 1.3 + (sd > 0 ? .5 : 0)) % 1); S(g, `M ${x} ${fy + ery * .7 + k * r * .42} q 9 14 0 19 q -9 -5 0 -19`, rgba('#bfe8ff', .95)); g.beginPath(); g.moveTo(x - 4, fy + ery * .5); g.quadraticCurveTo(x + sd * 10, fy + r * .3, x + sd * 4, fy + r * .45); St(g, 8, 'rgba(190,232,255,.55)'); } }
  if (st.sweat) { const x = r * .8, y = -r * .35 + Math.sin(t * 2) * 4; S(g, `M ${x} ${y - 22} C ${x + 8} ${y - 6} ${x + 14} ${y + 2} ${x + 14} ${y + 8} a 14 14 0 1 1 -28 0 C ${x - 14} ${y + 2} ${x - 8} ${y - 6} ${x} ${y - 22} Z`, rgba('#a9ddff', .95)); g.lineWidth = 3.5; g.strokeStyle = '#3f7ca8'; g.stroke(); E(g, x - 5, y + 6, 3, 6, '#fff'); }
  if (st.bites) for (let i = 0; i < st.bites; i++) { const x = [-.62, .58, -.25, .72, .1][i % 5] * r, y = [.34, .18, .62, .46, -.3][i % 5] * r; E(g, x, y, 17, 15, rg(g, x, y, 0, 18, ['#ff3d5e', '#ff7d8c', rgba('#ff7d8c', 0)])); E(g, x - 4, y - 4, 3.5, 3, '#ffd0d6'); }
  hat(g, ch, r, dx);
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
// ve toan than tai goc (0,0) = giua hai ban chan
function drawBody(g, ch, st) {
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
    else if (sit > .5) { x = sd * D.hw * .34 + turn * 34; }
    return [x, y];
  });
  const legCol = ch.shorts || ch.shirtType === 'dress' ? ch.skin : ch.pants;
  const drawLegs = () => { [-1, 1].forEach((sd, i) => {
    const [fx, fy] = feet[i], hx = sd * D.hw * (walk != null && Math.abs(turn) > .3 ? .08 : .22), ly = hipY + bob - 4;
    let knee = [(hx + fx) / 2 + sd * crouch * 9 + (st.view === "back" ? 0 : turn * crouch * 24) + Math.sign(turn || sd) * (walk != null ? -fy * .5 : 0), (ly + fy - 14) / 2];
    if (sit > .5) knee = [sd * D.hw * .42 + turn * 46, hipY + 20];
    limb(g, [[hx, ly], knee, [fx, fy - 15]], D.lw, legCol, toi(legCol, .5));
    if (ch.shorts) limb(g, [[hx, ly], [(hx * 2 + knee[0]) / 3, (ly * 2 + knee[1]) / 3], [lerp(hx, knee[0], .7), lerp(ly, knee[1], .9)]], D.lw + 9, ch.pants, toi(ch.pants, .5));
    if (ch.barefoot || (st.noShoe === sd) || (st.noShoe === 2)) { E(g, fx + turn * 12, fy - 7, D.foot * .72, D.foot * .4, ch.skin); St(g, 4, toi(ch.skin, .4)); }
    else shoe(g, fx, fy - 5, D.foot, ch.shoe, turn);
  }); };
  // tay
  const lean = gocNghieng(st);
  const shoulder = sd => [sd * D.sw * .47 * (1 - Math.abs(turn) * .3) + turn * 6, sy + 14];
  const hands = {};
  const armTarget = sd => { const h = sd < 0 ? st.hl : st.hr, S0 = shoulder(sd);
    if (h) { const q = typeof h === 'function' ? h(t) : h; return [S0[0] + q[0] * (D.a + D.b) / 150, S0[1] + q[1] * (D.a + D.b) / 150]; }
    // khong cho hl/hr: ban tay buong ngang hong moi lua tuoi (dai theo tay thi em be cham goi)
    let x = S0[0] + sd * 10 + turn * 10, y = S0[1] + Math.min(D.hy2 - D.sy - 4, D.a + D.b - 6) + br * 2;
    if (walk != null) { const g = st.vung ?? 1, sw = Math.cos(walk * TAU) * sd * g; x += sw * (Math.abs(turn) > .3 ? Math.sign(turn) * 28 * (st.run ? 1.4 : 1) : 6); /* tay nguoc chan cung ben */ y -= st.run ? 24 * g : Math.abs(sw) * 8; }
    return [x, y]; };
  const doArm = sd => { const o = { kind: sd < 0 ? st.kl : st.kr, under: sd < 0 ? st.ul : st.ur, over: sd < 0 ? st.ol : st.or, elbowIn: sd < 0 ? st.inl : st.inr, buong: (sd < 0 ? st.tl : st.tr) ?? +(!(sd < 0 ? st.hl : st.hr) && !st.run) };
    const c = st.cam && st.cam[sd < 0 ? 'l' : 'r']; if (c) { o.chinh = 1; o.kind = 'cam'; o.over = null; o.buong = 0; }
    // st.nam = { l|r: { truc, kep, do, m, luon } }: ngon tay om len do vat ve bang ol/or (do vat van bam theo tay)
    const n = st.nam && st.nam[sd < 0 ? 'l' : 'r']; if (n && (o.over || n.luon)) { const goc = o.over; o.kind = 'cam'; o.over = (gg, x, y, a) => { if (goc) goc(gg, x, y, a); if (n.do) ngonDo(gg, x, y, ch.D.hand, ch.skin, n.m || sd); else ngonCam(gg, x, y, n.truc || 0, ch.D.hand, ch.skin, n.m || -sd, n.kep); }; } hands[sd < 0 ? 'l' : 'r'] = arm(g, ch, shoulder(sd), armTarget(sd), sd, o); };
  const behind = st.behind || (Math.abs(turn) > .55 ? [turn > 0 ? -1 : 1] : []);
  if (ch.tailFn) ch.tailFn(g, ch, st, hipY + bob, turn);
  drawLegs();
  g.save(); g.translate(0, hipY); g.rotate(lean); g.translate(0, -hipY);
  behind.forEach(doArm);
  if (st.back) st.back(g, ch, sy);
  if (back) { [-1, 1].forEach(sd => { if (!behind.includes(sd)) doArm(sd); }); }
  R(g, -D.r * .2, sy - 40, D.r * .4, 46, 14, toi(ch.skin, .12));
  torso(g, ch, sy, hipY + bob, turn, back);
  if (st.mid) st.mid(g, ch, sy);
  const front = st.armFront || [];
  if (!back) [-1, 1].forEach(sd => { if (!behind.includes(sd) && !front.includes(sd)) doArm(sd); });
  if (st.chest) st.chest(g, ch, sy);
  // dau
  g.save(); const hy = D.hy + drop + br * 2.6 + bob * 1.3; g.translate(turn * 14 + (st.headDx || 0), hy + D.r * .8); g.rotate((st.tilt || 0) + noise(t * .5 + ch.seed * 3, 2) * .025); g.translate(0, -D.r * .8 + (st.headDy || 0));
  (ch.headFn || head)(g, ch, st, f, D.r, turn); g.restore();
  front.forEach(sd => { if (!behind.includes(sd)) doArm(sd); });
  if (st.front) st.front(g, ch, sy, hands);
  if (st.cam) { st.cam.ve(g, sy); for (const k of ['l', 'r']) { const c = st.cam[k]; if (c && hands[k]) ngonCam(g, hands[k][0], hands[k][1], c.truc || 0, D.hand, ch.skin, c.m || (k === 'l' ? 1 : -1), c.kep); } }
  g.restore(); g.restore();
  const ra = {}; for (const k in hands) ra[k] = raNgoaiThan(hands[k], ch, st); return ra;
}

// ---------- anh sang: ve ra dem, nhuom mau moi truong + vien sang ----------
const _pool = [];
function pool(i, w, h) { let c = _pool[i]; if (!c) c = _pool[i] = cv(w, h); if (c.width < w || c.height < h) { c.width = Math.max(c.width, Math.ceil(w)); c.height = Math.max(c.height, Math.ceil(h)); } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.filter = 'none'; x.clearRect(0, 0, c.width, c.height); return [c, x]; }
// L = { amb:'#..', a: do dam nhuom tren, b: duoi, rim:'#..', ra: do dam vien, dir: -1 (sang tu trai) | 1 }
function lit(g, sx, sy, s, box, L, draw) {
  if (!L) { g.save(); g.translate(sx, sy); g.scale(s, s); draw(g); g.restore(); return; }
  let x0 = sx + box[0] * s, y0 = sy + box[1] * s, x1 = sx + box[2] * s, y1 = sy + box[3] * s;
  x0 = Math.max(-60, Math.floor(x0)); y0 = Math.max(-60, Math.floor(y0)); x1 = Math.min(W + 60, Math.ceil(x1)); y1 = Math.min(H + 60, Math.ceil(y1));
  const w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
  const [c, x] = pool(0, w, h);
  x.save(); x.translate(sx - x0, sy - y0); x.scale(s, s); draw(x); x.restore();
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
// ve nhan vat tai the gioi (X, Z), y do cao so voi dat
function actor(g, C, ch, st, L) {
  const X = st.x, Z = st.z || 0, Y = st.y || 0;
  if (!st.noShadow) bong(g, C, X, Z, ch.D.hw * (st.lie ? 1.8 : .9) * (st.s || 1), (L && L.shadow) ?? .4);
  if (F + Z - C.cz < 60) return { hands: { l: [0, 0], r: [0, 0] }, head: [0, 0], s: 0, sx: 0, sy: 0 };
  const [sx, sy, s0] = proj(C, X, Y, Z); const s = s0 * (st.s || 1); let hands = {};
  lit(g, sx, sy, s, st.box || [-340, -720, 340, 60], L, c => { c.save(); if (st.rot) c.rotate(st.rot); if (st.flip) c.scale(-1, 1); if (st.sx || st.sy) c.scale(st.sx || 1, st.sy || 1); /* co gian quanh ban chan (dong-tac.js) */ hands = drawBody(c, ch, st) || {}; c.restore(); });
  const D = ch.D, q = st.sit || 0, kh = st.crouch || 0, man = p => { const [x, y] = raManHinh(p, st); return [sx + x * s, sy + y * s]; };
  const scr = {}; for (const k in hands) scr[k] = man(hands[k]);
  const headP = man(raNgoaiThan([(st.face || 0) * 14, D.hy + q * (-D.hy2 - (st.seat ?? 26)) + kh * -D.hy2 * .55], ch, st));
  if (!scr.l) scr.l = headP; if (!scr.r) scr.r = headP; // ngoai khung hinh: lit() bo qua, van tra toa do hop le
  return { hands: scr, head: headP, s, sx, sy };
}
// di bo tu xa den xb trong [ta, tb]: tra x, walk, dang di
function diBo(t, ta, tb, xa, xb, stride) { const k = seg(t, ta, tb), x = lerp(xa, xb, k), moving = t > ta && t < tb; return { x, walk: moving ? Math.abs(x - xa) / stride : null, moving }; }

// tayToi: diem (X, Y) theo toa do than nhan vat -> gia tri hl/hr (dung khi diem cam nam tren do vat)
function tayToi(ch, sd, X, Y, face = 0) { const D = ch.D, turn = clamp(face, -1, 1), sx = sd * D.sw * .47 * (1 - Math.abs(turn) * .3) + turn * 6, k = 150 / (D.a + D.b);
  return [(X - sx) * k, (Y - (D.sy + 14)) * k]; }
