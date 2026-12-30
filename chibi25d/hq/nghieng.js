// nghieng.js - goc nhin nghieng han (st.view = 'side') cho nhan vat hq: dung va di bo.
// Dung chung mat (eye, mouth), ban tay (hand), mau va bo do cua nhan vat. Ve huong sang phai; st.face < 0 thi lat guong.
// Ty le rieng: dau nho hon, chan dai hon goc nhin thang (NG). Chu ky buoc theo buoc nguoi that: got cham, ban phang,
// got nhac, mui day, vung chan.
'use strict';

const NG = {
  kid:   { r: 88, hip: -122, sy: -216, hy: -312, a: 44, b: 42 },
  teen:  { r: 86, hip: -172, sy: -296, hy: -392, a: 62, b: 58 },
  adult: { r: 88, hip: -196, sy: -336, hy: -436, a: 72, b: 66 },
  old:   { r: 86, hip: -166, sy: -288, hy: -384, a: 64, b: 58 }
};
// quang duong than di trong mot chu ky (trai + phai); truyen lam stride cho diBo thi chan khong truot
function buocNghieng(ch) { return -NG[ch.age].hip * .66 / .6; }

// vi tri co chan va do nghieng ban chan theo pha p (0 = got cham dat phia truoc)
function coChan(p, S, L, ah, H) {
  const xoay = (x, pitch) => { const px = x + (pitch > 0 ? .72 * L : -.3 * L), vx = x - px, vy = -ah, c = Math.cos(pitch), s = Math.sin(pitch); return [px + vx * c - vy * s, vx * s + vy * c]; };
  if (p < .6) { const x = S / 2 - S * p / .6, pitch = p < .1 ? -.34 * (1 - p / .1) : p < .4 ? 0 : .62 * sm((p - .4) / .2); return { c: xoay(x, pitch), pitch }; }
  const u = (p - .6) / .4, A = xoay(-S / 2, .62), B = xoay(S / 2, -.34), k = sm(u);
  return { c: [lerp(A[0], B[0], k), lerp(A[1], B[1], u) - H * .085 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 2], pitch: lerp(.62, -.34, sm(Math.min(1, u * 1.2))) };
}

// tam dau (toa do nhan vat, chan o 0,0) de dat bong thoai, thia, anh sang
function dauNghiengViTri(ch, st) { const N = NG[ch.age], huong = (st.face || 0) < 0 ? -1 : 1, H = -N.hip, k = st.walk == null ? 0 : clamp(st.buoc ?? 1, 0, 1), ng = lerp(.02, .075, k) + (ch.age === 'old' ? .11 : 0) + (st.lean || 0);
  const bob = k ? H * (.026 + .03 * Math.cos(st.walk * TAU * 2)) * k : 0, sh = [Math.sin(ng) * -(N.sy - N.hip) - 2, N.sy + bob];
  return [(Math.sin(ng) * (N.sy - N.hy) + sh[0] + 6) * huong, sh[1] + N.hy - N.sy + bob * .2]; }

// ong thuon qua cac diem (vai-khuyu-tay, hong-goi-co chan), vien dam
function ongThuon(g, pts, w0, w1, col, edge, k0 = 0, k1 = 1, vai = false) {
  const N = pts.length - 1, L = [], Rr = [], i0 = Math.round(k0 * N), i1 = Math.round(k1 * N);
  for (let i = i0; i <= i1; i++) { const p = pts[i], q = pts[Math.min(N, i + 1)], r = pts[Math.max(0, i - 1)], dx = q[0] - r[0], dy = q[1] - r[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / N) / 2; L.push([p[0] - dy / d * w, p[1] + dx / d * w]); Rr.push([p[0] + dy / d * w, p[1] - dx / d * w]); }
  const hinh = () => { g.beginPath(); g.moveTo(...L[0]); for (const p of L) g.lineTo(...p); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(...Rr[i]); g.closePath(); };
  const r0 = lerp(w0, w1, i0 / N) / 2; g.lineJoin = 'round';
  if (!vai) { E(g, pts[i0][0], pts[i0][1], r0 + 2.2, r0 + 2.2, edge); hinh(); St(g, 4.5, edge); g.fillStyle = col; g.fill(); E(g, pts[i0][0], pts[i0][1], r0 - 1.5, r0 - 1.5, col); return; }
  // tay: vien bat dau duoi vai mot doan, nen vai lien voi than
  hinh(); g.fillStyle = col; g.fill(); E(g, pts[i0][0], pts[i0][1], r0, r0, col);
  const bo = Math.round((i1 - i0) * .2); line(g, L.slice(bo), 4.5, edge); line(g, Rr.slice(bo), 4.5, edge); line(g, [L[L.length - 1], Rr[Rr.length - 1]], 4.5, edge);
}

// mon di chan khai sau cung thang (nhu goc thang: giayFn sau ghi de giayFn truoc)
const giayNghieng = ch => (ch.pkList || []).filter(p => ['dep-le', 'dep-to-ong', 'chan-dat', 'ung'].includes(p)).pop();
function banChanNghieng(g, ch, x, y, pitch, L, toiHon) {
  const t = c => toiHon ? toi(c, .14) : c, da = t(ch.skin), mon = giayNghieng(ch);
  g.save(); g.translate(x, y); g.rotate(pitch); const ah = L * .26;
  const dep = mon === 'dep-le', tran = mon === 'chan-dat' || ch.barefoot;
  if (dep || tran) {
    g.beginPath(); g.moveTo(-L * .26, ah * .72); g.bezierCurveTo(-L * .36, -ah * .2, -L * .1, -ah * .5, L * .08, -ah * .3); g.quadraticCurveTo(L * .4, ah * .1, L * .66, ah * .28); g.quadraticCurveTo(L * .78, ah * .72, L * .62, ah * .8); g.quadraticCurveTo(L * .1, ah * .9, -L * .26, ah * .72); g.closePath(); g.fillStyle = da; g.fill(); St(g, 4, toi(da, .45));
    if (dep) { const c = t(ch.depMau || '#3f8f7a'); R(g, -L * .34, ah * .72, L * 1.12, ah * .42, ah * .2, c); St(g, 3.5, toi(c, .55)); curve(g, L * .44, ah * .76, L * .22, -ah * .02, -L * .02, ah * .2, 6, c); }
  } else {
    const c = t(mon === 'dep-to-ong' ? '#e7dcae' : mon === 'ung' ? ch.ungMau || '#3c4a44' : ch.shoe || '#e8e4ee');
    g.beginPath(); g.moveTo(-L * .3, ah * .9); g.bezierCurveTo(-L * .4, -ah * .1, -L * .18, -ah * .6, L * .1, -ah * .4); g.bezierCurveTo(L * .3, ah * .0, L * .78, ah * .0, L * .76, ah * .9); g.quadraticCurveTo(L * .2, ah * 1.14, -L * .3, ah * .9); g.closePath(); g.fillStyle = c; g.fill(); St(g, 4.5, toi(c, .6));
    line(g, [[-L * .3, ah * .68], [L * .74, ah * .68]], 3, rgba(toi(c, .6), .7));
  }
  g.restore();
}

function dauNghieng(g, ch, st, f, r) {
  const da = ch.skin, ed = toi(da, .45), h = hairGrad(g, ch, r), he = toi(ch.hair, .55), kieu = { long: 'xoaDai', raincoat: 'xoaDai' }[ch.hairStyle] || ch.hairStyle, t = st.t;
  const lac = (st.walk != null ? Math.sin(st.walk * TAU * 2) * r * .03 : 0) + noise(t * 1.1 + ch.seed * 7, 3) * r * .015;
  const ten = ch.pkList || [];
  const hoi = kieu === 'bald', babe = kieu === 'chom';
  // toc phia sau dau: duoi toc, bui
  if (kieu === 'xoaDai') lock(g, [-r * .7, -r * .5, -r * 1.34, -r * .1, -r * 1.12, r * .7, -r * 1.2 - lac * 3, r * 1.5, -r * .86 - lac * 3, r * 1.62, -r * .5 - lac * 2, r * 1.56, -r * .3, r * 1.0, -r * .1, r * .4, -r * .1, -r * .2], h, he);
  if (kieu === 'tet') { for (let i = 0; i < 6; i++) { E(g, -r * .84 - i * r * .02 - lac * i * .5, r * (.62 + i * .2), r * (.2 - i * .016), r * .14, h); St(g, 3.5, he); } E(g, -r * .96 - lac * 3, r * 1.84, r * .1, r * .08, ch.tie || '#d8342c'); St(g, 3, toi(ch.tie || '#d8342c', .5)); }
  if (kieu === 'bob') lock(g, [-r * .7, -r * .5, -r * 1.36, -r * .1, -r * 1.14, r * .6, -r * 1.12 - lac, r * .92, -r * .8 - lac, r * .96, -r * .4, r * 1.02, -r * .1, r * .84, -r * .1, r * .2, -r * .1, -r * .2], h, he);
  if (kieu === 'bun' || kieu === 'granny') { E(g, -r * .44, -r * 1.12, r * .4, r * .34, h); St(g, 4.5, he); curve(g, -r * .7, -r * 1.16, -r * .44, -r * 1.36, -r * .18, -r * 1.12, 3.5, rgba(he, .6)); }
  if (kieu === 'pony' || kieu === 'pigtails' && ch.age !== 'kid') { g.save(); g.translate(-r * .86, r * .1); g.rotate(.34 + lac / r * 3); lock(g, [0, -r * .2, -r * .74, -r * .06, -r * .56, r * .7, -r * .5, r * 1.16, -r * .2, r * .8, r * .14, r * .4, r * .12, -r * .05], h, he); E(g, -r * .02, -r * .08, r * .13, r * .13, ch.tie || '#ff6f61'); St(g, 3.5, toi(ch.tie || '#ff6f61', .5)); g.restore(); }
  if (kieu === 'buiThap' || kieu === 'buocThap') { E(g, -r * .96, r * .46, r * .38, r * .34, h); St(g, 4.5, he); curve(g, -r * 1.2, r * .4, -r * .98, r * .26, -r * .74, r * .5, 3, rgba(he, .7)); if (kieu === 'buocThap') { E(g, -r * .72, r * .34, r * .09, r * .13, ch.tie || '#e8884a', -.6); St(g, 3, toi(ch.tie || '#e8884a', .5)); } }
  if (kieu === 'uon') for (const [x, y, k] of [[-.82, -.5, .34], [-1.02, -.06, .36], [-.94, .4, .34], [-.64, .68, .28]]) { E(g, x * r, y * r, k * r, k * r, h); St(g, 4, he); }
  // hop so va mat nghieng: tran, mui nho, moi, cam
  const mat = () => { g.beginPath(); g.moveTo(0, -r);
    g.bezierCurveTo(r * .56, -r * 1.0, r * .9, -r * .66, r * .9, -r * .18); g.bezierCurveTo(r * .9, -r * .02, r * .87, r * .06, r * .9, r * .1);
    g.bezierCurveTo(r * .98, r * .2, r * 1.09, r * .27, r * 1.02, r * .35); g.bezierCurveTo(r * 1.0, r * .41, r * .92, r * .37, r * .9, r * .43);
    g.bezierCurveTo(r * .93, r * .66, r * .82, r * .9, r * .46, r * .95); g.bezierCurveTo(r * .1, r * 1.0, -r * .2, r * .9, -r * .4, r * .76);
    g.bezierCurveTo(-r * .86, r * .62, -r * 1.02, r * .2, -r * 1.0, -r * .12); g.bezierCurveTo(-r * .98, -r * .66, -r * .58, -r, 0, -r); g.closePath(); };
  const be = ch.age === 'kid';
  const matBe = () => { g.beginPath(); g.moveTo(0, -r);
    g.bezierCurveTo(r * .6, -r * 1.0, r * .94, -r * .62, r * .93, -r * .14); g.bezierCurveTo(r * .93, r * .06, r * .87, r * .12, r * .9, r * .18);
    g.bezierCurveTo(r * .97, r * .24, r * 1.02, r * .34, r * .93, r * .38); g.bezierCurveTo(r * .9, r * .41, r * .91, r * .44, r * .92, r * .48);
    g.bezierCurveTo(r * .95, r * .68, r * .76, r * .86, r * .44, r * .88); g.bezierCurveTo(r * .1, r * .92, -r * .2, r * .9, -r * .4, r * .78);
    g.bezierCurveTo(-r * .86, r * .62, -r * 1.02, r * .2, -r * 1.0, -r * .12); g.bezierCurveTo(-r * .98, -r * .66, -r * .58, -r, 0, -r); g.closePath(); };
  const khuon = be ? matBe : mat;
  khuon(); g.fillStyle = lg(g, -r * .6, -r, r * .8, r, [sang(da, .08), da, toi(da, .08)]); g.fill(); St(g, 5, ed);
  g.save(); khuon(); g.clip(); E(g, r * (be ? .52 : .46), r * (be ? .46 : .42), r * (be ? .28 : .24), r * (be ? .18 : .15), rgba('#ff7d8d', (be ? .34 : .24) + (f.bl || 0))); g.restore();
  // mat, may, mieng
  const chop = st.blink != null ? st.blink : (Math.sin(t * 1.9 + ch.seed * 5) + Math.sin(t * .73 + ch.seed)) > 1.93 ? 1 : 0;
  const mx = r * (be ? .55 : .54), my = r * (be ? .14 : .04);
  eye(g, mx, my, r * (be ? .17 : .125), r * (be ? .245 : .19), ch, f, 1, chop, st.look || [.5, 0]);
  const may = (f.b || 0) * r * .1; const yb = be ? -r * .22 : -r * .28; curve(g, r * .38, yb - may * .4, r * .56, yb - r * .08 - may, r * .74, yb + r * .02 + may * .6, be ? 3.8 : ch.gioi === 'nu' ? 4.5 : 6.5, toi(ch.hair, .3));
  g.save(); g.translate(r * (be ? .7 : .72), r * (be ? .62 : .6)); g.scale(be ? .58 : .66, be ? .74 : .82); mouth(g, r, st.mouth || f.m, st.talk || 0, t); g.restore();
  if (ch.mustache) lock(g, [r * .9, r * .44, r * .66, r * .42, r * .5, r * .62, r * .7, r * .58, r * .94, r * .52], ch.mustache, toi(ch.mustache, .45));
  // toc trum dau
  if (!hoi && !babe) {
    g.beginPath(); g.moveTo(r * .86, -r * .5);
    g.bezierCurveTo(r * .72, -r * 1.08, r * .2, -r * 1.2, -r * .18, -r * 1.16); g.bezierCurveTo(-r * .82, -r * 1.12, -r * 1.14, -r * .6, -r * 1.12, -r * .06);
    g.bezierCurveTo(-r * 1.12, r * .34, -r * .9, r * .62, -r * .56, r * .7); g.quadraticCurveTo(-r * .46, r * .46, -r * .34, r * .34);
    g.bezierCurveTo(-r * .48, -r * .12, -r * .06, -r * .24, r * .06, r * .08); g.quadraticCurveTo(r * .2, -r * .2, r * .2, -r * .46);
    g.quadraticCurveTo(r * .52, -r * .36, r * .86, -r * .5); g.closePath(); g.fillStyle = h; g.fill(); St(g, 4.5, he);
    curve(g, r * .5, -r * .84, -r * .1, -r * 1.02, -r * .74, -r * .6, r * .07, rgba(sang(ch.hair, .45), .45));
    if (be && ch.gioi === 'nu') { g.beginPath(); g.moveTo(-r * .1, -r * .98); g.bezierCurveTo(r * .46, -r * 1.14, r * .96, -r * .74, r * .97, -r * .26); g.quadraticCurveTo(r * .82, -r * .42, r * .72, -r * .48); g.quadraticCurveTo(r * .68, -r * .34, r * .58, -r * .3); g.quadraticCurveTo(r * .52, -r * .46, r * .4, -r * .52); g.quadraticCurveTo(r * .3, -r * .36, r * .12, -r * .32); g.quadraticCurveTo(r * .16, -r * .56, -r * .1, -r * .64); g.closePath(); g.fillStyle = h; g.fill();
      g.beginPath(); g.moveTo(r * .97, -r * .26); g.quadraticCurveTo(r * .82, -r * .42, r * .72, -r * .48); g.quadraticCurveTo(r * .68, -r * .34, r * .58, -r * .3); g.quadraticCurveTo(r * .52, -r * .46, r * .4, -r * .52); g.quadraticCurveTo(r * .3, -r * .36, r * .12, -r * .32); g.quadraticCurveTo(r * .16, -r * .56, -r * .1, -r * .64); St(g, 3.5, he); }
    if (kieu === 'uon') for (const [x, y, k] of [[.5, -.86, .26], [.06, -1.04, .28], [-.44, -.96, .3]]) { E(g, x * r, y * r, k * r, k * r * .8, h); St(g, 3.5, he); }
  }
  if (hoi) { g.beginPath(); g.moveTo(-r * .98, -r * .3); g.bezierCurveTo(-r * 1.14, r * .2, -r * .9, r * .62, -r * .52, r * .66); g.quadraticCurveTo(-r * .5, r * .2, -r * .2, r * .02); g.quadraticCurveTo(-r * .5, -r * .34, -r * .98, -r * .3); g.closePath(); g.fillStyle = h; g.fill(); St(g, 4, he); curve(g, -r * .1, -r, r * .16, -r * 1.14, r * .34, -r * .96, 4, he); }
  if (babe) { g.save(); mat(); g.clip(); E(g, -r * .2, -r * .5, r * .9, r * .62, rgba(ch.hair, .24)); g.restore(); lock(g, [r * .2, -r * .98, r * .3, -r * 1.34, r * .66, -r * 1.22, r * .9, -r * .98, r * .84, -r * .7, r * .66, -r * .84, r * .2, -r * .98], h, he); }
  // tai
  const tk = be ? .84 : 1;
  E(g, -r * .14, r * (be ? .28 : .2), r * .17 * tk, r * .23 * tk, da); St(g, 4.5, ed); curve(g, -r * .1, r * (be ? .18 : .08), -r * .25, r * (be ? .27 : .18), -r * .1, r * (be ? .38 : .3), 3.5, rgba(ed, .8));
  if (kieu === 'pigtails' && be) { g.save(); g.translate(-r * .64, -r * .06); g.rotate(.5 + lac / r * 3); lock(g, [0, -r * .06, -r * .66, -r * .1, -r * .66, r * .56, -r * .6, r * 1.02, -r * .22, r * .84, r * .2, r * .52, r * .14, r * .04], h, he); curve(g, -r * .12, r * .14, -r * .4, r * .36, -r * .38, r * .7, 4, rgba(sang(ch.hair, .4), .4)); E(g, r * .02, -r * .04, r * .15, r * .13, ch.tie || '#ff6f61'); St(g, 3.5, toi(ch.tie || '#ff6f61', .5)); g.restore(); }
  // nep nhan
  if (ch.age === 'old') { curve(g, r * .2, r * .06, r * .26, r * .14, r * .34, r * .06, 2.5, rgba(ed, .6)); curve(g, r * .7, r * .34, r * .62, r * .5, r * .68, r * .66, 2.5, rgba(ed, .55)); }
  if (ch.glasses) { g.beginPath(); g.ellipse(r * .56, r * .05, r * .24, r * .24, 0, 0, TAU); St(g, 4.5, INK); line(g, [[r * .32, r * .02], [-r * .08, r * .1]], 4, INK); }
  if (f.tear || st.tear) { const p = (t * 1.3 + ch.seed * .37) % 1, x = mx - r * .02, y = my + r * (.24 + p * .42); curve(g, x, my + r * .18, x - r * .06, my + r * .42, x, my + r * .66, 8, 'rgba(190,232,255,.55)'); S(g, `M ${x} ${y} q 9 14 0 19 q -9 -5 0 -19`, rgba('#bfe8ff', .95)); }
  if (st.sweat) { const p = (t * .8) % 1, x = r * .66, y = -r * .3 + p * r * .34; g.globalAlpha = 1 - p * p; g.beginPath(); g.moveTo(x, y - r * .14); g.quadraticCurveTo(x + r * .1, y, x, y + r * .06); g.quadraticCurveTo(x - r * .1, y, x, y - r * .14); g.fillStyle = '#b8e6ff'; g.fill(); St(g, 2.5, '#4f8fc0'); g.globalAlpha = 1; }
  // non
  if (ch.hat === 'nonla') { g.save(); g.translate(0, -r * .56); g.rotate(.05);
    g.beginPath(); g.moveTo(-r * 1.5, r * .1); g.quadraticCurveTo(-r * .66, -r * .34, r * .04, -r * 1.02); g.quadraticCurveTo(r * .74, -r * .34, r * 1.56, r * .1); g.quadraticCurveTo(0, r * .3, -r * 1.5, r * .1); g.closePath();
    g.fillStyle = lg(g, -r, -r * .8, r, r * .3, ['#fff0c4', '#e9c77e', '#b98f52']); g.fill(); St(g, 5, '#7c5a34'); g.save(); g.clip(); for (let i = 1; i < 5; i++) curve(g, -r * 1.56 * i / 4.6, -r * 1.02 + i * r * .25, 0, -r * 1.02 + i * r * .32, r * 1.56 * i / 4.6, -r * 1.02 + i * r * .25, 2.5, 'rgba(124,90,52,.5)'); g.restore(); g.restore(); }
  if (ten.includes('tai-beo')) { const c = ch.beoMau || '#7d9160', e = toi(c, .55);
    g.beginPath(); g.moveTo(-r * .94, -r * .54); g.bezierCurveTo(-r * .9, -r * 1.36, r * .76, -r * 1.42, r * .9, -r * .58); g.closePath(); g.fillStyle = c; g.fill(); St(g, 4.5, e);
    g.beginPath(); g.moveTo(-r * 1.3, -r * .3); g.quadraticCurveTo(0, -r * .9, r * 1.34, -r * .42); g.quadraticCurveTo(0, -r * .56, -r * 1.3, -r * .3); g.closePath(); g.fillStyle = toi(c, .1); g.fill(); St(g, 4.5, e); }
  if (ch.hat === 'cap') { const c = ch.hatCol, e = toi(c, .55); g.beginPath(); g.moveTo(-r * 1.04, -r * .44); g.bezierCurveTo(-r * 1.0, -r * 1.4, r * .84, -r * 1.42, r * .92, -r * .56); g.closePath(); g.fillStyle = c; g.fill(); St(g, 4.5, e); g.beginPath(); g.moveTo(r * .8, -r * .62); g.quadraticCurveTo(r * 1.4, -r * .62, r * 1.5, -r * .44); g.quadraticCurveTo(r * 1.1, -r * .46, r * .84, -r * .46); g.closePath(); g.fillStyle = toi(c, .12); g.fill(); St(g, 4, e); }
  doDauNghieng(g, ch, r, ten);
}

// do doi dau con lai o goc nghieng (non la, mu luoi trai, tai beo ve trong dauNghieng)
function doDauNghieng(g, ch, r, ten) {
  const X = (...a) => a.map(v => v * r);
  // vom om dinh dau, mep duoi tu tran vong ra gay
  const vom = (cao, gay = -.1) => { g.beginPath(); g.moveTo(...X(.93, -.5)); g.bezierCurveTo(...X(.98, -cao, -.1, -cao - .06, -.5, -cao + .12)); g.bezierCurveTo(...X(-1.06, -cao + .3, -1.24, -.6, -1.13, gay)); g.quadraticCurveTo(...X(-.1, -.44, .93, -.5)); g.closePath(); };
  if (ch.hat === 'helmet') { const c = ch.hatCol; vom(1.5, -.2); g.fillStyle = rg(g, -r * .2, -r * .95, 0, r * 1.4, [sang(c, .5), c, toi(c, .35)]); g.fill(); St(g, 5, toi(c, .55)); curve(g, ...X(-.5, -1.2, -.2, -1.34, .1, -1.26), 8, toi(c, .25)); E(g, r * .42, -r * .98, r * .2, r * .08, 'rgba(255,255,255,.6)', .6); }
  if (ch.hat === 'pot') { g.save(); g.translate(0, -r * .62); g.rotate(-.06); R(g, -r * .94, -r * .66, r * 1.86, r * .7, [r * .5, r * .5, 6, 6], lg(g, -r, 0, r, 0, ['#8e99ad', '#f2f5fa', '#aab4c6', '#6c768c'])); St(g, 5, '#3d4459'); R(g, -r * 1.04, -r * .04, r * 2.06, r * .14, r * .06, '#b8c0d0'); St(g, 4, '#3d4459'); g.restore(); }
  // trum kin dau, chi ho mat: khan mo qua, mu ao mua
  const trum = (c, vien) => { g.beginPath(); g.moveTo(...X(.9, -.56)); g.bezierCurveTo(...X(.8, -1.24, .1, -1.32, -.3, -1.24)); g.bezierCurveTo(...X(-1.0, -1.16, -1.34, -.5, -1.38, .3)); g.bezierCurveTo(...X(-1.36, .84, -.9, 1.02, -.5, 1.06)); g.quadraticCurveTo(...X(0, 1.16, .4, 1.0)); g.bezierCurveTo(...X(.14, .74, .16, .3, .16, .04)); g.quadraticCurveTo(...X(.2, -.44, .9, -.56)); g.closePath(); g.fillStyle = lg(g, -r, -r, r, r, [sang(c, .16), c, toi(c, .2)]); g.fill(); St(g, 4.5, vien); };
  if (ch.hat === 'hood') trum(ch.shirt, toi(ch.shirt, .6));
  if (ten.includes('khan-mo-qua')) { const c = ch.khanMau || '#2a2134', e = toi(c, .55); trum(c, e); curve(g, ...X(.3, -1.02, -.6, -1.0, -.96, -.1), 3.5, rgba('#8a7c9c', .5));
    lock(g, X(.36, .98, .7, 1.02, .66, 1.3, .5, 1.22, .36, 1.32, .28, 1.12, .3, 1.0), c, e); E(g, r * .38, r * 1.0, r * .11, r * .09, sang(c, .1)); St(g, 3.5, e); }
  if (ten.includes('khan-van')) { const c = ch.khanMau || '#2b2438'; vom(1.44); g.fillStyle = lg(g, -r, -r * 1.3, r, -r * .4, [sang(c, .2), c, toi(c, .3)]); g.fill(); g.save(); g.clip(); for (let i = 0; i < 4; i++) curve(g, ...X(1, -.62 - i * .15, -.1, -.6 - i * .2, -1.3, -.26 - i * .2), 3.5, rgba('#9b8cb4', .6)); g.restore(); vom(1.44); St(g, 4.5, toi(c, .55)); }
  if (ten.includes('khan-ran-dau')) { const soc = rgba(ch.khanMau || '#33405f', .5), e = '#57526a';
    for (const [dx, dy] of [[-.34, .5], [-.06, .64]]) { const dai = () => { g.beginPath(); g.moveTo(...X(-1.1, -.2)); g.quadraticCurveTo(...X(-1.2 + dx, -.04, -1.16 + dx, dy - .2)); g.lineTo(...X(-.94 + dx, dy - .26)); g.quadraticCurveTo(...X(-.96 + dx, 0, -1.1, -.2)); g.closePath(); }; dai(); g.fillStyle = '#efe9df'; g.fill(); g.save(); g.clip(); for (let k = 0; k < 6; k++) line(g, [X(-1.7, -.16 + k * .14), X(-.8, -.22 + k * .14)], r * .04, soc); g.restore(); dai(); St(g, 3.5, e); }
    vom(1.36); g.fillStyle = '#efe9df'; g.fill(); g.save(); g.clip(); for (let i = -8; i <= 8; i++) curve(g, ...X(i * .15, -1.4, i * .18, -.7, i * .16, .2), r * .045, soc); for (let y = -1.3; y < .2; y += .16) curve(g, ...X(1.2, y - .06, 0, y - .1, -1.3, y + .14), r * .045, soc); g.restore(); vom(1.36); St(g, 4.5, e); E(g, -r * 1.1, -r * .2, r * .11, r * .1, '#efe9df'); St(g, 3.5, e); }
  if (ten.includes('no-toc')) { const c = ch.tie || '#ff5f74'; g.save(); g.translate(...X(.12, -.94)); g.rotate(.1); for (const sd of [-1, 1]) lock(g, [0, 0, sd * r * .3, -r * .26, sd * r * .34, -r * .02, sd * r * .36, r * .2, 0, 0], c, toi(c, .5)); E(g, 0, 0, r * .08, r * .09, sang(c, .2)); St(g, 3, toi(c, .5)); g.restore(); }
}

function veNghieng(g, ch, st) {
  const N = NG[ch.age], D = ch.D, t = st.t, huong = (st.face || 0) < 0 ? -1 : 1, H = -N.hip;
  const f = typeof st.expr === 'string' ? FACE[st.expr] : (st.expr || FACE.n);
  const walk = st.walk, w = walk == null ? null : ((walk % 1) + 1) % 1, S = H * .66, Lc = D.foot * 1.72, ah = Lc * .26 + 4;
  const br = Math.sin(t * 2.4 + ch.seed * 2), k = w == null ? 0 : clamp(st.buoc ?? 1, 0, 1);
  const bob = w == null ? 0 : H * (.026 + .03 * Math.cos(w * TAU * 2)) * k;
  const nghieng = lerp(.02, .075, k) + (ch.age === 'old' ? .11 : 0) + (st.lean || 0);
  const hip = [0, N.hip + bob], nguoi = ch.age === 'kid' ? 1.06 : 1;
  const len = N.sy - N.hip, sh = [Math.sin(nghieng) * -len - 2, hip[1] + len + br * 1.4];
  const day = D.hw * .56 * nguoi; // be day than nhin nghieng
  g.save(); g.scale(huong, 1);
  // chan: gan = chan phia nguoi xem
  const long = ch.tayDai ?? (ch.shirtType !== 'tee' && ch.shirtType !== 'dress' && ch.shirtType !== 'tank');
  // vay, ta ao dai qua hong: { dai (theo chieu cao chan), c (mau), nep }
  const lien = ch.shirtType === 'dress', ta = lien ? { dai: .36, c: ch.shirt, nep: 1 } : ch.shirtType === 'raincoat' ? { dai: .62, c: ch.shirt } : ch.shorts && ch.chanFn ? { dai: ch.chanFn.dai || .5, c: ch.chanFn.mau || ch.pants, nep: 1 } : null, vayRa = !!ta;
  const chan = gan => {
    const dung = [gan ? 13 : -15, -ah], b = w == null ? { c: dung, pitch: 0 } : coChan((w + (gan ? 0 : .5)) % 1, S, Lc, ah, H);
    const o = { c: [lerp(dung[0], b.c[0], k), lerp(dung[1], b.c[1], k)], pitch: b.pitch * k };
    const dai = (H - ah + 2) / 2, hx = hip[0] + (gan ? 3 : -3), [goi, co] = ik(hx, hip[1], o.c[0], o.c[1], dai, dai, -1); // bend -1: goi gap ra truoc
    const pts = duongTay([hx, hip[1]], goi, co), tran = ch.shorts || lien, col = tran ? ch.skin : ch.pants, c = gan ? col : toi(col, .14), e = toi(col, .55);
    banChanNghieng(g, ch, co[0], co[1], o.pitch, Lc, !gan);
    const lw = D.lw * (ch.ongRong ? 1.04 : .86);
    ongThuon(g, pts, lw * 1.08, lw * (ch.ongRong ? .94 : tran ? .62 : .72), c, e);
    if (ch.quanFn) ch.quanFn(g, ch, [[hx, hip[1]], goi, co], gan ? 1 : 0);
    if (giayNghieng(ch) === 'ung') { const u = ch.ungMau || '#3c4a44'; ongThuon(g, pts, lw * 1.3, lw * 1.2, gan ? u : toi(u, .14), toi(u, .55), .74, 1); }
    if (tran && !vayRa) { const q = gan ? ch.pants : toi(ch.pants, .14); ongThuon(g, pts, lw * 1.34, lw * 1.2, q, toi(ch.pants, .55), 0, .42); }
  };
  // tay
  // gan = tay phia nguoi xem (hr/or/nam.r), xa = hl. Co st.hr/hl thi dua tay toi do (x theo man hinh, nhu goc thang)
  const tay = gan => {
    const ten2 = gan ? 'r' : 'l', q0 = gan && st.ganh ? [46 * huong, 4] : st['h' + ten2], q = typeof q0 === 'function' ? q0(t) : q0, nam = st.nam && st.nam[ten2];
    const pha = w == null ? 0 : Math.cos(w * TAU) * (gan ? -1 : 1);
    const phi = lerp((gan ? .05 : -.04) + br * .008, pha * (pha > 0 ? .5 : .38) + .03, k);
    const psi = phi + lerp(.14, .2 + .34 * Math.max(0, pha), k);
    const S0 = [sh[0] + (gan ? -3 : 6), sh[1] + 20];
    let El = [S0[0] + Math.sin(phi) * N.a, S0[1] + Math.cos(phi) * N.a], Hd = [El[0] + Math.sin(psi) * N.b, El[1] + Math.cos(psi) * N.b], goc = psi;
    if (q) { const k2 = (N.a + N.b) / 150; [El, Hd] = ik(S0[0], S0[1], S0[0] + q[0] * huong * k2, S0[1] + q[1] * k2, N.a, N.b, 1); goc = Math.atan2(Hd[0] - El[0], Hd[1] - El[1]); }
    const pts = duongTay(S0, El, Hd), sleeve = ch.sleeve || ch.shirt, m = c => gan ? c : toi(c, .16), w0 = D.aw * .98, w1 = D.aw * .66;
    const hx = Hd[0] + Math.sin(goc) * 4, hy = Hd[1] + Math.cos(goc) * 4, ang = Math.PI / 2 - goc, duoi = st['u' + ten2], tren = st['o' + ten2];
    if (duoi) duoi(g, hx, hy, ang);
    hand(g, hx, hy, ang, D.hand * .92, m(ch.skin), nam ? 'cam' : st['k' + ten2] || 'nghi', 1);
    if (tren) tren(g, hx, hy, ang);
    if (tren && nam) { if (nam.do) ngonDo(g, hx, hy, D.hand * .92, ch.skin, nam.m || 1); else ngonCam(g, hx, hy, nam.truc || 0, D.hand * .92, ch.skin, nam.m || -1, nam.kep); }
    if (ch.khongTay) ongThuon(g, pts, w0 * .86, w1, m(ch.skin), toi(ch.skin, .45), 0, 1, true);
    else if (long && q) { // tay gap sau: bap tay va cang tay ve rieng, khong thi vien tu cat nhau thanh chu X o khuyu
      const doan = (a, b) => Array.from({ length: 13 }, (_, i) => [lerp(a[0], b[0], i / 12), lerp(a[1], b[1], i / 12)]), co = [lerp(El[0], Hd[0], .9), lerp(El[1], Hd[1], .9)];
      ongThuon(g, doan(S0, El), w0, w0 * .86, m(sleeve), toi(sleeve, .5), 0, 1, true); ongThuon(g, doan(El, co), w0 * .86, w1 * 1.14, m(sleeve), toi(sleeve, .5)); }
    else if (long) { ongThuon(g, pts, w0, w1 * 1.14, m(sleeve), toi(sleeve, .5), 0, .93, true); }
    else { ongThuon(g, pts, w0 * .8, w1, m(ch.skin), toi(ch.skin, .45), .3, 1); ongThuon(g, pts, w0 * 1.08, w0 * .98, m(sleeve), toi(sleeve, .5), 0, .42, true); }
    return [Hd[0] * huong, Hd[1]];
  };
  const hands = {};
  hands.l = tay(false);
  chan(false); chan(true);
  // than: nghieng quanh hong
  g.save(); g.translate(hip[0], hip[1]); g.rotate(nghieng); g.translate(-hip[0], -hip[1]);
  const y0 = hip[1] + len + br * 1.4, y1 = hip[1] + (ch.shirtType === 'baba' || ch.shirtType === 'pajama' ? 20 : 12), e = toi(ch.shirt, .5);
  const ten = ch.pkList || [];
  if (ten.includes('ba-lo')) { const c = ch.baLoMau || '#e0574a'; R(g, -day * 1.16, y0 + 8, day * .9, (y1 - y0) * .76, [30, 8, 8, 26], c); St(g, 4.5, toi(c, .55)); }
  R(g, -D.r * .14, y0 - 30, D.r * .28, 44, 10, toi(ch.skin, .1)); St(g, 4, toi(ch.skin, .45));
  const aoDai = ch.shirtType === 'aodai';
  const than = () => { g.beginPath(); g.moveTo(-day * .24, y0 - 6);
    g.bezierCurveTo(-day * .66, y0 + 4, -day * .66, lerp(y0, y1, .42), -day * .46, lerp(y0, y1, .66)); g.quadraticCurveTo(-day * .5, y1 - 14, -day * .56, y1);
    g.quadraticCurveTo(0, y1 + 10, day * .5, y1 - 2); g.quadraticCurveTo(day * .44, lerp(y0, y1, .66), day * .54, lerp(y0, y1, .34)); g.bezierCurveTo(day * .52, y0 + 8, day * .34, y0 - 6, day * .14, y0 - 8); g.closePath(); };
  than(); g.fillStyle = lg(g, -day, y0, day, y1, [[0, toi(ch.shirt, .14)], [.45, ch.shirt], [1, sang(ch.shirt, .14)]]); g.fill(); St(g, 5, e);
  g.save(); than(); g.clip();
  if (ch.pattern === 'hoa') { const r = rng(ch.seed + 3); for (let i = 0; i < 12; i++) { const x = (r() - .5) * day, y = y0 + r() * (y1 - y0); for (let k = 0; k < 5; k++) E(g, x + Math.cos(k * 1.256) * 5, y + Math.sin(k * 1.256) * 5, 4, 4, rgba('#fff3f6', .75)); E(g, x, y, 2.6, 2.6, '#ffd24a'); } }
  if (ch.shirtType !== 'tee' && ch.shirtType !== 'tank') curve(g, day * .2, y0 - 4, day * .42, lerp(y0, y1, .45), day * .3, y1 + 6, 3, rgba(e, .75));
  if (ch.shirtType === 'len') { for (let x = -day; x < day; x += 13) line(g, [[x, y0 + 16], [x, y1 + 10]], 2.5, rgba(toi(ch.shirt, .5), .28)); R(g, -day, y1 - 16, day * 2, 30, 0, toi(ch.shirt, .16)); }
  if (ch.shirtType === 'somi' && ch.tayDai) { R(g, -day, y1 - 14, day * 2, 24, 0, '#4a3128'); R(g, day * .3, y1 - 14, day, 18, 3, '#d9b86a'); }
  if (ch.shirtType === 'tuthan') { const y = ch.yem || '#d8463f'; P(g, [[day * .1, y0 - 12], [day * .7, y0 - 12], [day * .7, y1 - 16], [day * .36, y1 - 16]], y); line(g, [[day * .1, y0 - 12], [day * .36, y1 - 16]], 3.5, toi(y, .5)); R(g, -day, y1 - 16, day * 2, 30, 0, '#3f8a5a'); line(g, [[-day, y1 - 16], [day, y1 - 16]], 3.5, '#1f4a30'); }
  if (ch.apron) { const c = ch.apron; P(g, [[day * .16, y0 + 34], [day, y0 + 34], [day, y1 + 20], [-day * .1, y1 + 20]], c); line(g, [[day, y0 + 34], [day * .16, y0 + 34], [-day * .1, y1 + 20]], 4, toi(c, .5)); line(g, [[day * .2, y0 + 34], [-day * .04, y0 - 8]], 7, toi(c, .2)); line(g, [[-day * .04, y1 - 22], [-day, y1 - 18]], 6, toi(c, .2)); }
  g.restore();
  if (aoDai) { g.beginPath(); g.moveTo(-day * .5, y1 - 10); g.quadraticCurveTo(-day * .7, y1 + H * .4, -day * .5, y1 + H * .58); g.lineTo(day * .5, y1 + H * .56); g.quadraticCurveTo(day * .6, y1 + H * .3, day * .44, y1 - 12); g.fillStyle = ch.shirt; g.fill(); St(g, 4.5, e); }
  if (ten.includes('ba-lo')) { const c = ch.baLoMau || '#e0574a'; curve(g, -day * .24, y0, day * .36, y0 + 16, day * .06, lerp(y0, y1, .66), 11, toi(c, .1)); }
  if (ten.includes('khan-ran')) { g.beginPath(); g.moveTo(-day * .3, y0 - 8); g.quadraticCurveTo(day * .1, y0 + 14, day * .4, y0 - 6); g.quadraticCurveTo(day * .62, y0 + 40, day * .46, y0 + 78); g.lineTo(day * .2, y0 + 74); g.quadraticCurveTo(day * .3, y0 + 36, day * .12, y0 + 22); g.quadraticCurveTo(-day * .24, y0 + 14, -day * .3, y0 - 8); g.closePath(); g.fillStyle = '#efeae2'; g.fill(); g.save(); g.clip(); for (let x = -day; x < day; x += 13) R(g, x, y0 - 14, 6, 110, 0, rgba(ch.khanMau || '#33405f', .5)); for (let y = y0 - 8; y < y0 + 90; y += 13) R(g, -day, y, day * 2, 6, 0, rgba(ch.khanMau || '#33405f', .5)); g.restore(); g.beginPath(); g.moveTo(-day * .3, y0 - 8); g.quadraticCurveTo(day * .1, y0 + 14, day * .4, y0 - 6); g.quadraticCurveTo(day * .62, y0 + 40, day * .46, y0 + 78); g.lineTo(day * .2, y0 + 74); g.quadraticCurveTo(day * .3, y0 + 36, day * .12, y0 + 22); g.quadraticCurveTo(-day * .24, y0 + 14, -day * .3, y0 - 8); g.closePath(); St(g, 3.5, '#57526a'); }
  if (ta) { const c = ta.c, yb = hip[1] + H * ta.dai, w = Math.max(day * .84, day * .34 + 14 + S * .5 * ta.dai * k); // du rong de chan dang buoc khong tho ra
    g.beginPath(); g.moveTo(-day * .5, y1 - 8); g.quadraticCurveTo(-w * .92, lerp(y1, yb, .7), -w, yb); g.quadraticCurveTo(0, yb + H * .06, w * .96, yb - H * .02); g.quadraticCurveTo(w * .76, lerp(y1, yb, .4), day * .46, y1 - 10); g.closePath(); g.fillStyle = c; g.fill(); St(g, 4.5, toi(c, .5)); if (ta.nep) for (const q of [-.35, .1, .52]) line(g, [[day * q * .6, y1 - 2], [w * q, yb]], 3, rgba(toi(c, .5), .6)); }
  if (ch.shirtType === 'tuthan') { P(g, [[day * .3, y1 - 2], [day * .52, y1 - 2], [day * .86, y1 + H * .34], [day * .5, y1 + H * .36]], '#e9b23c'); St(g, 3, '#80621f'); }
  if (ch.khanQuang) { const v = '#8a1c1c'; P(g, [[-day * .3, y0 - 8], [day * .34, y0 - 4], [day * .42, y0 + 12], [-day * .1, y0 + 14]], '#d8342c'); St(g, 3, v); P(g, [[day * .3, y0 + 6], [day * .5, y0 + 6], [day * .7, y0 + 50], [day * .4, y0 + 46]], '#e23c30'); St(g, 3, v); E(g, day * .4, y0 + 8, 8, 8, '#e8473a'); St(g, 3, v); }
  g.restore();
  // quang ganh nhin nghieng: don doc theo huong di, mot thung truoc mot thung sau
  if (st.ganh) { const k2 = (N.a + N.b) / 164, W = D.sw * 1.5, nhun = w == null ? 0 : Math.sin(w * TAU * 2) * k, y = sh[1] + 2, dau = 14 + nhun * 9;
    for (const sd of [-1, 1]) veThung(g, sh[0] + sd * W, y + dau + 150 * k2 * .9 - 2, k2 * .9, st.ganh.hang, sd);
    for (const [beRong, c] of [[17, '#5e3d1a'], [10, '#c99a52']]) { g.beginPath(); g.moveTo(sh[0] - W - 14, y + dau); g.quadraticCurveTo(sh[0], y - 22, sh[0] + W + 14, y + dau); St(g, beRong * k2, c); } }
  // dau
  g.save(); g.translate(Math.sin(nghieng) * (N.sy - N.hy) + sh[0] + 6, sh[1] + (N.hy - N.sy) + bob * .2); g.rotate((st.tilt || 0) + (st.nod || 0) * .25 + (ch.age === 'old' ? .06 : 0));
  dauNghieng(g, ch, st, f, N.r); g.restore();
  // tay gan: cung nghieng theo than
  hands.r = tay(true);
  g.restore();
  return hands;
}
