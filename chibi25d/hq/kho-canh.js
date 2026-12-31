// kho-canh.js - do vat, trang phuc, dam dong, boi canh TAI SU DUNG, goi qua KHO.ten(...). Goc: video Ada Anderson (di bo duong
// truong 1878). Danh sach: python3 hq/hq.py api kho-canh.js. Cach dung va vi du: references/canh-vat-hq.md; xem thu: node hq/xem_kho.js kho.jpg.
const KHO = (() => {
const MUC = '#2a1420';
let nhinX = null; // nguoi xem quay mat ve x nay (nhin theo nhan vat)

// ---------- mu, toc (goi trong dauFn / dauNghiengFn, toa do tam dau, r = ch.D.r) ----------
function muCao(g, ch, r, mau = '#1f1820', bang) { R(g, -r * .62, -r * 1.86, r * 1.24, r * 1.06, [14, 14, 2, 2], mau); St(g, 5, '#0d080e'); if (bang) R(g, -r * .62, -r * 1.08, r * 1.24, r * .17, 0, bang); E(g, 0, -r * .8, r * 1.1, r * .16, mau); St(g, 5, '#0d080e'); }
function muQua(g, ch, r, mau = '#3a2a22') { g.beginPath(); g.moveTo(-r * .86, -r * .72); g.bezierCurveTo(-r * .8, -r * 1.68, r * .8, -r * 1.68, r * .86, -r * .72); g.closePath(); g.fillStyle = mau; g.fill(); St(g, 5, '#190f0a'); E(g, 0, -r * .72, r * 1.14, r * .14, mau); St(g, 5, '#190f0a'); }
function muBonnet(g, ch, r, mau = '#8a4a58') { g.beginPath(); g.moveTo(-r * 1.08, -r * .2); g.bezierCurveTo(-r * 1.3, -r * 1.5, r * 1.3, -r * 1.5, r * 1.08, -r * .2); g.bezierCurveTo(r * .9, -r * .94, -r * .9, -r * .94, -r * 1.08, -r * .2); g.closePath(); g.fillStyle = sang(mau, .2); g.fill(); St(g, 4.5, toi(mau, .5)); curve(g, -r * 1.06, -r * .2, -r * .86, r * .6, -r * .2, r * 1.04, 9, sang(mau, .45)); curve(g, r * 1.06, -r * .2, r * .86, r * .6, r * .2, r * 1.04, 9, sang(mau, .45)); }
function muKep(g, ch, r, mau = '#46677a') { E(g, -r * .1, -r * 1.02, r * .78, r * .3, sang(mau, .1), -.12); St(g, 4.5, toi(mau, .5)); E(g, r * .34, -r * 1.22, r * .2, r * .2, '#e8d9b0'); St(g, 3, '#7c6a40'); E(g, -r * .56, -r * 1.18, r * .34, r * .14, '#efe6d4', .7); St(g, 3, '#a89878'); }
// hai bim toc dai truoc vai cho toc co san (goi trong dauFn, ve sau dau): cat theo vien mat de goc bim nam sau ham.
// Nhan vat moi thi dung hairStyle: 'bimDoi' (nhan-vat.js): bim nam duoi tay, co goc nghieng va sau lung. o: { t, cam: ch.cam, vaiX, day }
function bimToc(g, r, T = 0, mau = '#3a2218', no = '#e8b63c', o = {}) {
  const K = khoiDau(r, Math.asin(clamp(T, -1, 1)) * 2 / Math.PI), t = o.t || 0;
  g.save(); g.beginPath(); g.rect(-r * 3, -r * 2, r * 6, r * 7);
  headPath({ beginPath() {}, moveTo: (...a) => g.moveTo(...a), bezierCurveTo: (...a) => g.bezierCurveTo(...a), closePath: () => g.closePath() }, r * 1.02, T, o.cam || 0); g.clip('evenodd');
  haiBim(g, r, K, mau, no, { vaiX: .42, day: 2.0, ...o, lac: k => k * k * r * .09 * noise(t * 1.1 - k * .5, 3) }); g.restore();
}
function muTrum(g, r, nghieng, T = 0, c = '#3d1622') { // mu trum dinh dau, chom tua buong mot ben
  const x = T * r * .3;
  g.beginPath();
  if (nghieng) { g.moveTo(r * .9, -r * .66); g.bezierCurveTo(r * .72, -r * 1.42, -r * .62, -r * 1.5, -r * 1.08, -r * .66); g.quadraticCurveTo(-r * .1, -r * 1.02, r * .9, -r * .66); }
  else { g.moveTo(-r * .94 + x, -r * .7); g.bezierCurveTo(-r * .7 + x, -r * 1.5, r * .7 + x, -r * 1.5, r * .94 + x, -r * .7); g.quadraticCurveTo(x, -r * 1.06, -r * .94 + x, -r * .7); }
  g.closePath(); g.fillStyle = lg(g, -r, -r * 1.4, r, -r * .6, [sang(c, .16), c]); g.fill(); St(g, 4.5, '#1c0a12');
  for (let i = -2; i <= 2; i++) curve(g, i * r * .26 + x - (nghieng ? r * .1 : 0), -r * 1.3 + Math.abs(i) * r * .08, i * r * .36 + x, -r * 1.05, i * r * .4 + x, -r * .86, r * .03, 'rgba(255,200,200,.16)');
  g.beginPath(); if (nghieng) { g.moveTo(-r * 1.08, -r * .68); g.quadraticCurveTo(-r * .1, -r * 1.04, r * .9, -r * .68); } else { g.moveTo(-r * .94 + x, -r * .72); g.quadraticCurveTo(x, -r * 1.08, r * .94 + x, -r * .72); } St(g, r * .1, '#8a5a24');
  const sx = nghieng ? -r * .62 : r * .66 + x, sy = -r * 1.24;
  curve(g, sx, sy, sx + (nghieng ? -r * .55 : r * .45), sy - r * .08, sx + (nghieng ? -r * .6 : r * .48), sy + r * .46, r * .06, '#3d1622');
  const tx = sx + (nghieng ? -r * .6 : r * .48), ty = sy + r * .5; E(g, tx, ty, r * .1, r * .09, '#c8902c'); St(g, 3, '#5a3a10'); for (let i = -2; i <= 2; i++) line(g, [[tx + i * r * .03, ty + r * .06], [tx + i * r * .065, ty + r * .34]], r * .035, '#5a2030');
}

// ---------- dam dong thoi xua (ve san thanh sprite) ----------
const KIEU_MU = ['cao', 'qua', 'bonnet', 'cao', 'kep', 'bonnet', 'qua', 'cao'];
const MAU_NGUOI = [
  ['ong', 'khoac', '#3b3350', '#2a2438'], ['chi', 'vay', '#8a4a58', '#4a2a38'], ['anh', 'khoac', '#4a5a48', '#2f3a30'], ['bo', 'khoac', '#2f3f5c', '#232c40'],
  ['co', 'vay', '#46677a', '#2a3c4a'], ['ba', 'vay', '#6a4a7a', '#3c2a48'], ['chu', 'khoac', '#6e5038', '#453222'], ['me', 'vay', '#a06a3c', '#5a3a24'],
  ['anh', 'khoac', '#5c3444', '#38202c'], ['cau-be', 'khoac', '#7a6a3c', '#4a3e24'], ['co-be', 'vay', '#3c7a6a', '#244a40'], ['chu', 'khoac', '#454a54', '#2c3038'],
];
const _sp = new Map();
function khanGia(i, tuThe, huong = 0, toiK = 0) {
  const key = i + '|' + tuThe + '|' + huong + '|' + toiK; let c = _sp.get(key); if (c) return c;
  const [ten, bo, ao, quan] = MAU_NGUOI[i % MAU_NGUOI.length], nu = bo === 'vay';
  const ch = NGUOI(ten, { do: bo, pk: [], mau: { shirt: ao, pants: quan, shoe: '#1d141c', seed: 40 + i * 7, mustache: !nu && i % 3 === 0 ? '#3a2418' : undefined, hairStyle: nu ? ['bun', 'buocThap', 'bob'][i % 3] : ['reNgoi', 'short', 'cua'][i % 3] } });
  c = cv(460, 700); const x = c.getContext('2d'); x.translate(230, 670);
  const reo = tuThe === 1;
  drawBody(x, ch, { t: i * 1.7 + tuThe * .9, face: huong * (.55 + (i % 3) * .14) + ((i % 3) - 1) * .1, expr: reo ? (i % 2 ? 'laugh' : 'surprise') : ['smile', 'awe', 'happy', 'n'][i % 4], blink: 0,
    hl: reo ? (i % 3 === 0 ? [-70, -80] : [20, 36]) : undefined, hr: reo ? (i % 3 === 1 ? [70, -84] : [-20, 36]) : (i % 4 === 0 ? [-30, 40] : undefined) });
  // mu theo thoi 1870
  const r = ch.D.r, kieu = nu ? (i % 2 ? 'bonnet' : 'kep') : KIEU_MU[i % KIEU_MU.length];
  x.save(); x.translate((huong * (.55 + (i % 3) * .14) + ((i % 3) - 1) * .1) * LECH_DAU, ch.D.hy);
  if (kieu === 'cao') muCao(x, ch, r, '#1f1820', ao); else if (kieu === 'qua') muQua(x, ch, r); else if (kieu === 'bonnet') muBonnet(x, ch, r, ao); else muKep(x, ch, r, ao);
  x.restore();
  if (toiK) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(78,30,48,${toiK})`; x.fillRect(0, 0, 460, 700); }
  _sp.set(key, c); return c;
}
function veKG(g, C, t, i, X, Z, reo = 0, o = {}) {
  if (F + Z - C.cz < 60) return; const [sx, sy, s] = proj(C, X, o.y || 0, Z); if (sx < -260 * s || sx > W + 260 * s) return;
  const p = t * (1.7 + (i % 4) * .2) + i * .63, k = reo > .5 ? (Math.sin(p * TAU) > -.1 ? 1 : 0) : (i % 9 === 4 && Math.sin(p * 2) > .8 ? 1 : 0);
  const nhay = reo * Math.max(0, Math.sin(p * TAU)) * 22 + Math.sin(p * 2.1) * 2.5;
  const huong = nhinX == null ? (i % 3) - 1 : clamp(Math.round((nhinX - X) / 260), -1, 1), cao = .9 + hash(X * .013 + Z) * .2;
  g.drawImage(khanGia(i, k, huong, o.toi ?? (Z > 900 ? .4 : Z > 500 ? .34 : Z > 250 ? .18 : 0)), sx - 230 * s * cao, sy - (670 + nhay) * s * cao, 460 * s * cao, 700 * s * cao);
}
function hangKG(g, C, t, Z, x0, x1, buoc, seed, reo, o = {}) {
  const n = Math.ceil((x1 - x0) / buoc);
  for (let k = 0; k <= n; k++) { const h = hash(seed * 31 + k), X = x0 + k * buoc + (h - .5) * buoc * .45; if (o.tranh && Math.abs(X - o.tranh[0]) < o.tranh[1]) continue; veKG(g, C, t, Math.floor(hash(seed + k * 7.3) * 12), X, Z + (hash(k + seed * 3) - .5) * 60, reo, o); }
}
function suongMan(g, C, Z, col, a) { const y = proj(C, 0, 0, Z)[1]; g.fillStyle = lg(g, 0, y - 700 * C.z, 0, y, [rgba(col, 0), rgba(col, a)]); g.fillRect(0, y - 700 * C.z, W, 700 * C.z); }

// ---------- hoi truong the ky 19 co duong dua di bo ----------
function denGas(x, X, Y, s = 1) { line(x, [[X, Y - 70 * s], [X, Y]], 7 * s, '#7a5a20'); for (const d of [-1, 0, 1]) { curve(x, X, Y - 8 * s, X + d * 30 * s, Y + 26 * s, X + d * 46 * s, Y - 6 * s, 6 * s, '#b9912f'); E(x, X + d * 46 * s, Y - 22 * s, 13 * s, 17 * s, '#fff2bd'); St(x, 3 * s, '#c9952f'); E(x, X + d * 46 * s, Y - 25 * s, 5 * s, 9 * s, '#fffdf0'); } }
function vongHoa(x, x0, x1, y, vong = 90) { for (let a = x0; a < x1; a += 420) { const m = a + 210; x.beginPath(); x.moveTo(a, y); x.quadraticCurveTo(m, y + vong * 2, a + 420, y); St(x, 34, '#24533a'); for (let k = 1; k < 14; k++) { const p = k / 14, px = a + 420 * p, py = y + vong * 4 * p * (1 - p); E(x, px, py, 22, 14, k % 2 ? '#2f7048' : '#1d4630', p * 2 - 1); if (k % 3 === 0) { E(x, px, py + 6, 7, 7, '#d8342c'); E(x, px - 2, py + 4, 2, 2, '#ffc0b8'); } } E(x, a, y, 24, 24, '#c92f2a'); St(x, 4, '#6e1410'); P(x, [[a - 6, y + 12], [a - 30, y + 70], [a - 6, y + 56]], '#c92f2a'); P(x, [[a + 6, y + 12], [a + 30, y + 70], [a + 6, y + 56]], '#c92f2a'); } }
function tranhNen(x, X, Y, w, h, seed) { // phong ve canh duong que (theo bai viet: san khau trang tri canh dong que)
  R(x, X - w / 2 - 18, Y - 18, w + 36, h + 36, 10, '#c99a3c'); St(x, 7, '#6e4a14'); R(x, X - w / 2, Y, w, h, 0, lg(x, 0, Y, 0, Y + h, ['#86b8d0', '#e8dcb4']));
  x.save(); x.beginPath(); x.rect(X - w / 2, Y, w, h); x.clip(); const r = rng(seed);
  for (let i = 0; i < 3; i++) E(x, X - w / 2 + r() * w, Y + h * .2 + r() * 30, 60 + r() * 40, 20, 'rgba(255,250,235,.8)');
  E(x, X - w * .3, Y + h * .86, w * .55, h * .34, '#8aa66a'); E(x, X + w * .32, Y + h * .92, w * .6, h * .36, '#6e8f56'); E(x, X, Y + h * 1.16, w * .8, h * .42, '#a9b66a');
  P(x, [[X - 24, Y + h * .66], [X + 4, Y + h * .66], [X + w * .24, Y + h], [X - w * .2, Y + h]], '#d8c08c');
  for (let i = 0; i < 6; i++) { const px = X - w / 2 + 30 + r() * (w - 60), py = Y + h * (.62 + r() * .12), s = .7 + r() * .6; R(x, px - 4 * s, py - 30 * s, 8 * s, 34 * s, 2, '#5a4030'); for (const [dx, dy, rr] of [[0, -52, 24], [-16, -40, 17], [17, -40, 18]]) E(x, px + dx * s, py + dy * s, rr * s, rr * s * .9, i % 2 ? '#4f7a48' : '#5e8a50'); }
  for (let a = -w / 2 + 20; a < -w * .12; a += 26) line(x, [[X + a, Y + h * .84], [X + a, Y + h * .95]], 5, '#7a5a3a'); line(x, [[X - w / 2 + 20, Y + h * .87], [X - w * .13, Y + h * .87]], 5, '#7a5a3a');
  const loai = seed % 4, bx = X + w * .2, by = Y + h * .66;
  if (loai === 0) { R(x, bx - 50, by - 46, 100, 56, 2, '#b2553a'); P(x, [[bx - 62, by - 44], [bx, by - 90], [bx + 62, by - 44]], '#5a3a3a'); R(x, bx - 14, by - 24, 28, 34, [12, 12, 0, 0], '#3a2420'); }
  else if (loai === 1) { R(x, bx - 30, by - 60, 60, 70, 2, '#eee4cc'); P(x, [[bx - 38, by - 58], [bx, by - 92], [bx + 38, by - 58]], '#8a4a3a'); R(x, bx - 11, by - 150, 22, 70, 2, '#eee4cc'); P(x, [[bx - 15, by - 148], [bx, by - 186], [bx + 15, by - 148]], '#4a4a5a'); }
  else if (loai === 2) { E(x, bx - 20, by + 40, 100, 30, '#7fb0c8'); for (const k of [-50, 10]) curve(x, bx + k - 20, by + 40, bx + k, by + 34, bx + k + 30, by + 40, 4, 'rgba(255,255,255,.7)'); for (const k of [0, 46]) { E(x, bx - 40 + k, by + 30, 14, 9, '#f6f2e8'); E(x, bx - 28 + k, by + 20, 7, 7, '#f6f2e8'); } }
  else { P(x, [[bx - 24, by + 10], [bx - 12, by - 90], [bx + 12, by - 90], [bx + 24, by + 10]], '#c9b490'); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + .5; line(x, [[bx, by - 92], [bx + Math.cos(a) * 80, by - 92 + Math.sin(a) * 80]], 9, '#6a4a30'); line(x, [[bx + Math.cos(a) * 24, by - 92 + Math.sin(a) * 24], [bx + Math.cos(a) * 80, by - 92 + Math.sin(a) * 80]], 20, 'rgba(240,230,205,.85)'); } }
  x.restore(); R(x, X - w / 2, Y, w, h, 0, null); St(x, 5, '#6e4a14');
}
function hoiTruong(g, C, t, o = {}) {
  if (o.xem !== undefined) nhinX = o.xem;
  g.fillStyle = lg(g, 0, 0, 0, H, ['#2a1220', '#6e2f2e', '#8a4a34']); g.fillRect(0, 0, W, H);
  layer(g, C, 'tuong', 1500, [-2600, -2000, 5200, 120], x => {
    R(x, -2600, -2000, 7800, 2120, 0, lg(x, 0, -2000, 0, 0, ['#3a1826', '#7c3430', '#a2573a']));
    for (let a = -2600; a < 5200; a += 130) line(x, [[a, -2000], [a, -330]], 30, 'rgba(60,18,24,.22)');
    for (let k = 0; k < 13; k++) { const X = -2500 + k * 620;
      R(x, X - 46, -1420, 92, 1100, 8, '#c98f56'); St(x, 7, '#5a2a1c'); for (const d of [-18, 6]) line(x, [[X + d, -1400], [X + d, -340]], 8, '#a86a3e'); R(x, X - 66, -1460, 132, 56, 10, '#e8bc6a'); St(x, 6, '#6e4a14'); R(x, X - 66, -340, 132, 40, 6, '#e8bc6a'); St(x, 6, '#6e4a14');
      tranhNen(x, X + 310, -800, 430, 430, 12 + k);
      // cua so vom cao tren ban cong, troi dem tuyet
      x.beginPath(); x.moveTo(X + 190, -1180); x.lineTo(X + 190, -1420); x.arc(X + 310, -1420, 120, Math.PI, 0); x.lineTo(X + 430, -1180); x.closePath(); x.fillStyle = lg(x, 0, -1540, 0, -1180, ['#141a3c', '#35406e']); x.fill(); St(x, 16, '#e8bc6a');
      line(x, [[X + 310, -1540], [X + 310, -1180]], 9, '#c98f56'); line(x, [[X + 190, -1340], [X + 430, -1340]], 9, '#c98f56'); const r = rng(k + 3); for (let i = 0; i < 16; i++) E(x, X + 205 + r() * 210, -1470 + r() * 270, 4, 4, 'rgba(235,240,255,.85)'); }
    vongHoa(x, -2600, 5200, -1660, 70);
  }, { blur: 3 });
  // ban cong co nguoi
  const reo = o.reo || 0;
  if (o.khan !== false) hangKG(g, C, t, 1150, -1900, 3600, o.vang ? 520 : 150, 5, reo * .7, { y: -930 });
  layer(g, C, 'bancong', 1140, [-2600, -1100, 5200, -700], x => {
    R(x, -2600, -1045, 7800, 34, 8, '#e8bc6a'); St(x, 6, '#6e4a14');
    for (let a = -2600; a < 5200; a += 52) { x.beginPath(); x.moveTo(a - 7, -1010); x.quadraticCurveTo(a - 19, -948, a - 7, -900); x.lineTo(a + 7, -900); x.quadraticCurveTo(a + 19, -948, a + 7, -1010); x.closePath(); x.fillStyle = '#c98f56'; x.fill(); St(x, 4, '#5a2a1c'); }
    R(x, -2600, -902, 7800, 66, 8, '#7c3430'); St(x, 6, '#3a1418'); R(x, -2600, -886, 7800, 8, 0, '#e8bc6a');
    for (let a = -2400; a < 5200; a += 390) { x.beginPath(); x.moveTo(a - 110, -836); x.quadraticCurveTo(a, -700, a + 110, -836); x.closePath(); x.fillStyle = '#b32d34'; x.fill(); St(x, 5, '#5a1018'); x.beginPath(); x.moveTo(a - 74, -836); x.quadraticCurveTo(a, -750, a + 74, -836); St(x, 14, '#f4ead4'); x.beginPath(); x.moveTo(a - 36, -836); x.quadraticCurveTo(a, -796, a + 36, -836); St(x, 14, '#2f4a80'); }
  }, { blur: 2 });
  suongMan(g, C, 900, '#c9764a', .2);
  layer(g, C, 'den', 900, [-2600, -1500, 5200, -700], x => { for (let X = -2300; X < 5200; X += 640) { line(x, [[X, -1500], [X, -1080]], 5, '#5a4418'); denGas(x, X, -1010, 1.25); } }, { blur: 0 });
  for (let X = -2300; X < 5200; X += 640) { const [sx, sy, s] = proj(C, X, -1030, 900); if (sx > -400 && sx < 1480) glow(g, sx, sy, 330 * s, '#ffb656', .34 + .03 * Math.sin(t * 9 + X)); }
  // san go lot van, phoi canh
  sanGo(g, C);
  if (o.khan !== false) { hangKG(g, C, t, 620, -1900, 3600, o.vang ? 430 : 132, 11, reo); suongMan(g, C, 620, '#a8603c', .24); hangKG(g, C, t, 370, -1600, 3300, o.vang ? 520 : 165, 23, reo); }
  duongDua(g, C, t);
  hangRao(g, C, 210, -1900, 3600);
}
function sanGo(g, C) {
  const y0 = proj(C, 0, 0, 1100)[1]; g.fillStyle = lg(g, 0, y0, 0, H, ['#6e3c28', '#a86c40', '#7c4a2c']); g.fillRect(0, y0, W, H - y0);
  for (let Z = 900; Z > -620; Z -= 62) { const [, y] = proj(C, 0, 0, Z); if (y > H + 20 || y < y0) continue; const s = proj(C, 0, 0, Z)[2]; line(g, [[0, y], [W, y]], 2.5 * s, 'rgba(48,20,10,.45)'); line(g, [[0, y + 3 * s], [W, y + 3 * s]], 1.5 * s, 'rgba(255,214,150,.14)');
    const b = 420, a = Math.floor((C.x - 1400) / b); for (let i = a; i < a + 9; i++) { const X = i * b + hash(i * 3 + Z) * b; const [x1, y1, s1] = proj(C, X, 0, Z), [x2, y2] = proj(C, X, 0, Z - 62); line(g, [[x1, y1], [x2, y2]], 2.5 * s1, 'rgba(48,20,10,.45)'); E(g, x1 - 9 * s1, (y1 + y2) / 2, 2.5 * s1, 2.5 * s1, 'rgba(40,16,8,.6)'); } }
}
function duongDua(g, C, t) { // duong di rai vo cay (tanbark), rong khoang 1 m, co hat vun
  const y = Z => proj(C, 0, 0, Z)[1], y0 = y(170), y1 = y(-150);
  g.fillStyle = lg(g, 0, y0, 0, y1, ['#7a3f26', '#9a5632', '#86462a']); g.fillRect(0, y0, W, y1 - y0);
  line(g, [[0, y0], [W, y0]], 7 * C.z, '#d8b07a'); line(g, [[0, y1], [W, y1]], 9 * C.z, '#d8b07a');
  const cot = 46, a = Math.floor((C.x - 1500) / cot);
  for (let i = a; i < a + 70; i++) for (let j = 0; j < 7; j++) { const h = hash(i * 13.7 + j * 71.3), [sx, sy, s] = proj(C, i * cot + h * cot, 0, -135 + j * 43 + hash(i + j * 9.1) * 30); if (sx < -20 || sx > W + 20) continue; E(g, sx, sy, (5 + h * 8) * s, (2 + h * 3) * s, h > .5 ? 'rgba(206,140,88,.75)' : 'rgba(80,36,20,.6)', (h - .5) * 2.4); }
}
function hangRao(g, C, Z, x0, x1) { // rao day thung va cot go sau duong di
  const buoc = 340; for (let X = x0; X < x1; X += buoc) {
    const [sx, sy, s] = proj(C, X, 0, Z); if (sx < -400 * s || sx > W + 400 * s) continue;
    g.save(); g.translate(sx, sy); g.scale(s, s);
    g.beginPath(); g.moveTo(0, -150); g.quadraticCurveTo(buoc / 2, -96, buoc, -150); St(g, 13, '#7c2430'); g.beginPath(); g.moveTo(0, -153); g.quadraticCurveTo(buoc / 2, -99, buoc, -153); St(g, 4, '#c9505c');
    R(g, -11, -168, 22, 172, 7, '#d8a456'); St(g, 5, '#5a3a14'); E(g, 0, -174, 17, 17, '#f0c870'); St(g, 5, '#5a3a14'); line(g, [[-4, -150], [-4, -10]], 5, 'rgba(255,240,200,.45)');
    g.restore();
  }
}
function dauTienCanh(g, C, t, x0, x1, buoc = 900) {
  for (let k = 0, X = x0; X < x1; X += buoc, k++) { const [sx, , s] = proj(C, X, 0, -420); if (sx < -300 || sx > W + 300) continue;
    const y = 1790 + Math.sin(t * 3 + k * 2) * 8; g.save(); g.translate(sx, y); g.scale(1.5, 1.5); const c = '#1c0c16';
    E(g, 0, 150, 150, 120, c); E(g, 0, 0, 74, 82, c); if (k % 2) { R(g, -54, -176, 108, 110, [12, 12, 0, 0], c); E(g, 0, -68, 98, 15, c); } else { E(g, 0, -52, 96, 40, c); curve(g, 40, -70, 130, -150, 116, -40, 18, c); }
    curve(g, -60, -40, -80, 0, -56, 40, 5, 'rgba(255,176,96,.55)'); g.restore(); }
}

// ---------- duong pho dem dong ----------
function tuyet(g, t, n, seed, s = 1) { const r = rng(seed); g.save(); for (let i = 0; i < n; i++) { const z = .5 + r() * .9, x = ((r() * 1180 + t * (18 + r() * 26) + Math.sin(t * 1.3 + i) * 22) % 1180) - 50, y = (r() * 1960 + t * (90 * z)) % 1960 - 20; E(g, x, y, 4.2 * z * s, 4.2 * z * s, `rgba(240,245,255,${.35 + .4 * z / 1.4})`); } g.restore(); }
function phoTuyet(g, C, t, bang = 'MOZART GARDEN') {
  g.fillStyle = lg(g, 0, 0, 0, H, ['#0d1230', '#27305c', '#55507a']); g.fillRect(0, 0, W, H);
  layer(g, C, 'pho-xa', 1600, [-2600, -1600, 2600, 100], x => { const r = rng(4); for (let X = -2500; X < 2500; X += 300) { const h = 520 + r() * 520; R(x, X, -h, 280, h + 100, 0, '#262a52'); P(x, [[X - 8, -h], [X + 140, -h - 80 * r()], [X + 288, -h]], '#c9d4ee'); for (let yy = -h + 60; yy < -160; yy += 130) for (let xx = X + 40; xx < X + 240; xx += 90) { R(x, xx, yy, 46, 70, [20, 20, 2, 2], r() > .5 ? '#f2c468' : '#151838'); } R(x, X + 200, -h - 90, 34, 90, 3, '#1a1d3e'); } }, { blur: 3 });
  nenTuyet(g, C);
  layer(g, C, 'hang-xom', 520, [-1700, -1400, 1700, 60], x => {
    for (const [X, w, h, col] of [[-1500, 380, 900, '#4a3050'], [-1100, 400, 1040, '#5a3440'], [720, 380, 980, '#3c3a5c'], [1110, 400, 860, '#56323c']]) {
      R(x, X, -h, w, h + 20, 0, col); for (let yy = -h; yy < 0; yy += 46) line(x, [[X, yy], [X + w, yy]], 3, 'rgba(16,8,24,.3)');
      R(x, X - 14, -h - 36, w + 28, 40, 8, '#2c1e30'); R(x, X - 10, -h - 56, w + 20, 26, 13, '#e6ecfc');
      const r = rng(Math.abs(X)); for (let yy = -h + 90; yy < -300; yy += 210) for (let xx = X + 50; xx < X + w - 80; xx += 140) { const sang_ = r() > .4; R(x, xx, yy, 84, 130, [6, 6, 2, 2], sang_ ? '#f0c060' : '#1c1a36'); St(x, 9, '#c9b69a'); line(x, [[xx + 42, yy], [xx + 42, yy + 130]], 6, '#c9b69a'); line(x, [[xx, yy + 62], [xx + 84, yy + 62]], 6, '#c9b69a'); R(x, xx - 12, yy + 128, 108, 18, 8, '#eef2ff'); }
      R(x, X + 30, -230, w - 60, 40, 6, '#8a2c30'); for (let k = 0; k < 7; k++) E(x, X + 50 + k * (w - 100) / 6, -190, (w - 100) / 13, 16, k % 2 ? '#e9dcc0' : '#8a2c30'); R(x, X + 60, -170, w - 120, 150, 6, '#2a1c2c'); R(x, X + 76, -156, w - 152, 100, 4, '#c98a48'); R(x, X - 4, -16, w + 8, 34, 16, '#eef2ff');
    }
  }, { blur: 1.5 });
  layer(g, C, 'rap-' + bang, 420, [-1200, -1500, 1200, 60], x => {
    // mat tien Mozart Garden: gach do, cua vom, bang hieu, den
    R(x, -640, -1240, 1280, 1250, 0, '#7a2f2c'); for (let yy = -1220; yy < 0; yy += 42) { line(x, [[-640, yy], [640, yy]], 3, 'rgba(40,10,14,.35)'); for (let xx = -640 + ((yy / 42) % 2 ? 0 : 45); xx < 640; xx += 90) line(x, [[xx, yy], [xx, yy + 42]], 3, 'rgba(40,10,14,.3)'); }
    R(x, -680, -1300, 1360, 74, 10, '#e9dcc0'); St(x, 7, '#5a4430'); R(x, -660, -1330, 1320, 40, 20, '#f4f7ff'); for (let xx = -640; xx < 640; xx += 74) E(x, xx, -1292, 30, 16, '#eef2ff'); for (let xx = -650; xx < 660; xx += 58) P(x, [[xx, -1228], [xx + 14, -1228], [xx + 7, -1190 - (xx & 31)]], '#dfe8ff');
    for (const X of [-430, -145, 145, 430]) { x.beginPath(); x.moveTo(X - 90, -800); x.lineTo(X - 90, -1030); x.arc(X, -1030, 90, Math.PI, 0); x.lineTo(X + 90, -800); x.closePath(); x.fillStyle = lg(x, 0, -1120, 0, -800, ['#ffe39a', '#e89a44']); x.fill(); St(x, 16, '#e9dcc0'); line(x, [[X, -1120], [X, -800]], 8, '#6e3a24'); line(x, [[X - 90, -960], [X + 90, -960]], 8, '#6e3a24'); R(x, X - 108, -800, 216, 26, 6, '#f4f7ff'); for (let k = -90; k <= 90; k += 36) { E(x, X + k, -776, 7, 12 + Math.abs(k % 24), '#dfe8ff'); }
      for (const d of [-40, 34]) { E(x, X + d, -856, 24, 26, 'rgba(70,30,30,.75)'); R(x, X + d - 28, -838, 56, 40, 14, 'rgba(70,30,30,.75)'); R(x, X + d - 18, -912, 36, 36, 4, 'rgba(70,30,30,.75)'); } }
    R(x, -520, -740, 1040, 190, 16, '#1f3a30'); St(x, 14, '#e8bc6a'); R(x, -494, -716, 988, 142, 8, null); St(x, 4, '#e8bc6a');
    chu(x, bang, 0, -646, Math.min(104, 1000 / Math.max(1, bang.length) * 1.4), { fill: '#ffe7a8', lw: 12, stroke: '#3a2408' });
    R(x, -250, -470, 500, 480, [200, 200, 0, 0], lg(x, 0, -470, 0, 0, ['#ffdf8e', '#f0913c'])); St(x, 22, '#e9dcc0'); line(x, [[0, -470], [0, 0]], 8, 'rgba(120,60,20,.6)');
    for (const X of [-330, 330]) { line(x, [[X, -520], [X, -430]], 8, '#2a1a10'); R(x, X - 34, -440, 68, 92, 12, '#ffe9a8'); St(x, 8, '#2a1a10'); }
    vongHoa(x, -630, 640, -500, 26);
  }, { blur: 0 });
  for (const [X, Y, r] of [[-330, -394, 260], [330, -394, 260], [0, -230, 520]]) { const [sx, sy, s] = proj(C, X, Y, 420); glow(g, sx, sy, r * s, '#ffb656', .36 + .03 * Math.sin(t * 11 + X)); }
}
function nenTuyet(g, C) { // mat duong phu tuyet: ong min, vet banh xe, dau chan
  const y0 = proj(C, 0, 0, 900)[1]; g.fillStyle = lg(g, 0, y0 - 40, 0, H, ['#8c96c4', '#cdd6f0', '#b4bede']); g.fillRect(0, y0, W, H - y0);
  const r = rng(21);
  for (let i = 0; i < 46; i++) { const X = -1500 + r() * 3000, Z = -500 + r() * 900; const [sx, sy, s] = proj(C, X, 0, Z); if (sy > H + 40) continue; E(g, sx, sy, (90 + r() * 160) * s, (10 + r() * 16) * s, r() > .5 ? 'rgba(248,251,255,.5)' : 'rgba(122,134,184,.22)'); }
  for (const Z of [60, -110]) { g.beginPath(); for (let X = -1400; X <= 1400; X += 100) { const [sx, sy] = proj(C, X, 0, Z + 14 * Math.sin(X / 260)); X > -1400 ? g.lineTo(sx, sy) : g.moveTo(sx, sy); } St(g, 22 * C.z, 'rgba(110,120,170,.3)'); }
  for (let i = 0; i < 60; i++) { const k = i / 60, X = -700 + 760 * k + (i % 2) * 34 + r() * 20, Z = -260 + 620 * k; const [sx, sy, s] = proj(C, X, 0, Z); E(g, sx, sy, 17 * s, 8 * s, 'rgba(96,104,156,.45)'); }
}
function cotDenPho(g, C, t, X, Z) { at(g, C, X, 0, Z, x => { R(x, -10, -620, 20, 620, 6, '#161a30'); R(x, -34, -30, 68, 32, 8, '#161a30'); P(x, [[-42, -720], [42, -720], [30, -620], [-30, -620]], '#ffe39a'); St(x, 9, '#161a30'); P(x, [[-56, -720], [0, -768], [56, -720]], '#161a30'); }); const [sx, sy, s] = proj(C, X, -668, Z); glow(g, sx, sy, 250 * s, '#ffc66a', .5 + .04 * Math.sin(t * 8 + X)); }

// ---------- cua ra pho: trong nha ben trai X, dem tuyet ben phai. Thu tu: cuaRa, khungCua, nhan vat, tuyetNgoai ----------
function cuaRa(g, C, t, X) { // ranh gioi trong nha / ngoai pho: ben phai cua la troi dem tuyet
  const [sx, ysan, s] = proj(C, X, 0, 200), W_ = W - sx;
  g.save(); g.beginPath(); g.rect(sx, 0, W_ + 10, H); g.clip();
  g.fillStyle = lg(g, 0, 0, 0, ysan, ['#0d1230', '#2a3264', '#6a6c98']); g.fillRect(sx, 0, W_, ysan);
  for (const [dx, w, h] of [[40, 190, 620], [240, 160, 820], [410, 200, 540]]) { R(g, sx + dx * s, ysan - h * s, w * s, h * s, 0, '#2a2e58'); R(g, sx + dx * s - 6, ysan - h * s - 20 * s, w * s + 12, 24 * s, 10, '#dfe6fa'); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) R(g, sx + (dx + 30 + j * 80) * s, ysan - (h - 60 - i * 130) * s, 46 * s, 70 * s, 6, (i + j + dx) % 3 ? '#f2c468' : '#151838'); }
  g.fillStyle = lg(g, 0, ysan, 0, H, ['#c3cce8', '#e2e8fa', '#aab4da']); g.fillRect(sx, ysan, W_, H - ysan);
  const r = rng(31); for (let i = 0; i < 30; i++) E(g, sx + r() * W_, ysan + 30 + r() * (H - ysan), 40 + r() * 90, 7 + r() * 9, r() > .5 ? 'rgba(248,251,255,.7)' : 'rgba(110,122,176,.2)');
  g.restore();
}
function tuyetNgoai(g, C, t, X) { const [sx] = proj(C, X, 0, 200); g.save(); g.beginPath(); g.rect(sx + 30, 0, W, H); g.clip(); tuyet(g, t, 150, 13, 1.3); g.restore(); }
function khungCua(g, C, X, bang = 'LỐI RA') { // khung cua va hai canh mo, dung sau lung nguoi khieng
  const [sx, ysan, s] = proj(C, X, 0, 200);
  R(g, sx - 60 * s, -10, 120 * s, ysan + 18, 6, '#8a4a2c'); St(g, 7, '#3a1c10'); for (let y = ysan - 90 * s; y > -40; y -= 90 * s) line(g, [[sx - 60 * s, y], [sx + 60 * s, y]], 4, 'rgba(40,16,8,.55)'); R(g, sx - 76 * s, ysan - 40 * s, 152 * s, 48 * s, 8, '#c98f56'); St(g, 6, '#4a2414'); R(g, sx - 76 * s, ysan - 800 * s, 152 * s, 56 * s, 8, '#e8bc6a'); St(g, 6, '#6e4a14');
  P(g, [[sx - 34 * s, ysan + 6], [sx - 34 * s, ysan - 760 * s], [sx - 170 * s, ysan - 800 * s], [sx - 170 * s, ysan + 40 * s]], '#a86a3e'); St(g, 7, '#3a1c10');
  for (const [a, b] of [[700, 430], [380, 90]]) { R(g, sx - 146 * s, ysan - a * s, 92 * s, (a - b) * s, 8, '#8a4a2c'); St(g, 4, '#4a2414'); }
  E(g, sx - 56 * s, ysan - 390 * s, 14 * s, 14 * s, '#f0c870'); St(g, 3, '#6e4a14');
  R(g, sx - 300 * s, ysan - 960 * s, 250 * s, 86 * s, 14, '#f6e8c6'); St(g, 6, '#5a3418'); chu(g, bang, sx - 176 * s, ysan - 915 * s, 50 * s, { fill: '#4a2012', lw: 0 });
  P(g, [[sx - 34 * s, ysan], [sx + 34 * s, ysan], [sx + 80 * s, ysan + 140 * s], [sx - 90 * s, ysan + 140 * s]], '#d8b07a'); St(g, 5, '#6e4a14');
}

// ---------- do vat, chu, hieu ung ----------
function bienChu(g, txt, x, y, size, t, t0, o = {}) { // bang chu giay bat vao
  if (t < t0) return; const k = back(seg(t, t0, t0 + .28)); g.save(); g.translate(x, y); g.rotate(o.rot ?? -.03); g.scale(k, k); g.font = FONT(size, 900); const w = Math.max(...txt.split('|').map(l => g.measureText(l).width)) + size * .9, n = txt.split('|').length, h = n * size * 1.2 + size * .4;
  R(g, -w / 2 + 8, -h / 2 + 12, w, h, 18, 'rgba(20,6,10,.4)'); R(g, -w / 2, -h / 2, w, h, 18, o.bg || '#f6e8c6'); St(g, 6, o.vien || '#5a3418'); R(g, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 10, null); St(g, 3, o.vien || '#5a3418');
  txt.split('|').forEach((l, i) => chu(g, l, 0, (i - (n - 1) / 2) * size * 1.2, size, { fill: o.fg || '#4a2012', lw: 0 }));
  g.restore();
}
function dongHo(g, x, y, r, phut, o = {}) { // dong ho treo tuong, to do phan 15 phut da troi
  E(g, x + 8, y + 14, r * 1.12, r * 1.12, 'rgba(20,6,10,.4)'); E(g, x, y, r * 1.12, r * 1.12, '#b9812f'); St(g, 8, '#4a2c0c'); E(g, x, y, r * .98, r * .98, '#fff6e2'); St(g, 5, '#4a2c0c');
  if (o.quat !== false) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .9, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, (o.quat ?? 15) / 60)); g.closePath(); g.fillStyle = 'rgba(216,62,52,.34)'; g.fill(); }
  const RM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; line(g, [[x + Math.sin(a) * r * .9, y - Math.cos(a) * r * .9], [x + Math.sin(a) * r * (i % 5 ? .86 : .81), y - Math.cos(a) * r * (i % 5 ? .86 : .81)]], i % 5 ? 2.5 : 6, '#3a1c10'); }
  RM.forEach((s, i) => { const a = i / 12 * TAU; chu(g, s, x + Math.sin(a) * r * .66, y - Math.cos(a) * r * .66, r * .13, { fill: '#3a1c10', lw: 0 }); });
  const am = phut / 60 * TAU, ah = (phut / 720 + (o.gio ?? 8) / 12) * TAU;
  line(g, [[x, y], [x + Math.sin(ah) * r * .46, y - Math.cos(ah) * r * .46]], r * .07, '#2a1008'); line(g, [[x - Math.sin(am) * r * .14, y + Math.cos(am) * r * .14], [x + Math.sin(am) * r * .76, y - Math.cos(am) * r * .76]], r * .045, '#b32d24'); E(g, x, y, r * .08, r * .08, '#b9812f'); St(g, 4, '#4a2c0c');
}
function chuong(g, x, y, s, t, t0) { // chuong dong, rung khi reo
  const k = t >= t0 && t < t0 + 1.1 ? Math.sin((t - t0) * 34) * Math.exp(-(t - t0) * 2.4) : 0;
  g.save(); g.translate(x, y); g.scale(s, s); line(g, [[-90, -150], [90, -150]], 20, '#5a3418'); g.translate(0, -140); g.rotate(k * .55);
  g.beginPath(); g.moveTo(-34, 0); g.bezierCurveTo(-70, 20, -60, 110, -112, 160); g.lineTo(112, 160); g.bezierCurveTo(60, 110, 70, 20, 34, 0); g.closePath(); g.fillStyle = lg(g, -100, 0, 100, 0, ['#a86a1c', '#ffd86a', '#c8862a', '#7c4a10']); g.fill(); St(g, 8, '#3a2208'); R(g, -124, 152, 248, 28, 14, '#e8a838'); St(g, 7, '#3a2208'); E(g, -k * 46, 196, 24, 24, '#7c4a10'); St(g, 6, '#3a2208'); g.restore();
  if (k) for (const d of [-1, 1]) for (let i = 0; i < 3; i++) curve(g, x + d * (150 + i * 40) * s, y - (40 - i * 4) * s, x + d * (190 + i * 46) * s, y + 30 * s, x + d * (150 + i * 40) * s, y + (100 + i * 4) * s, 10 * s, rgba('#fff2b8', Math.abs(k) * (1 - i * .25)));
}
function bangLat(g, x, y, w, h, gia, k) { // bang lat gia ve: nua tren lat xuong
  R(g, x - w / 2 - 20, y - h / 2 - 20, w + 40, h + 40, 24, '#3a2410'); R(g, x - w / 2, y - h / 2, w, h, 12, '#f6e8c6');
  g.save(); g.translate(x, y); g.scale(1, k < 1 ? Math.abs(Math.cos(k * Math.PI)) * .9 + .1 : 1); chu(g, gia, 0, 6, h * .56, { fill: '#7c1c14', lw: 0 }); g.restore(); line(g, [[x - w / 2, y], [x + w / 2, y]], 5, 'rgba(58,36,16,.45)');
}
function veVe(g, x, y, s, rot = 0, tren = 'VÉ VÀO XEM', duoi = '15 XU') { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); R(g, -230 + 10, -110 + 14, 460, 220, 14, 'rgba(20,6,10,.4)'); R(g, -230, -110, 460, 220, 14, '#f6dfa8'); St(g, 7, '#6e3a14'); R(g, -208, -88, 416, 176, 6, null); St(g, 4, '#a2562a'); for (let i = -90; i <= 90; i += 30) E(g, -230, i, 9, 9, '#3a1826'); chu(g, tren, 0, -46, 44, { fill: '#6e1c14', lw: 0 }); chu(g, duoi, 0, 36, 82, { fill: '#6e1c14', lw: 0 }); g.restore(); }
function tuiTien(g, x, y, s, ky = '$') { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(-40, -96); g.bezierCurveTo(-140, -20, -150, 110, 0, 112); g.bezierCurveTo(150, 110, 140, -20, 40, -96); g.closePath(); g.fillStyle = lg(g, -120, -60, 120, 100, ['#e8c478', '#b9852f']); g.fill(); St(g, 8, '#4a300c'); P(g, [[-40, -98], [-74, -150], [-20, -128], [0, -158], [24, -128], [76, -148], [40, -98]], '#d8ac58'); St(g, 7, '#4a300c'); R(g, -52, -108, 104, 26, 12, '#a2342a'); St(g, 5, '#4a100c'); chu(g, ky, 0, 16, 130, { fill: '#4a300c', lw: 0 }); g.restore(); }
function xu(g, t, t0, x, y, n, ky = '$') { for (let i = 0; i < n; i++) { const k = seg(t, t0 + i * .035, t0 + .9 + i * .035); if (k <= 0 || k >= 1) continue; const a = -Math.PI / 2 + (hash(i + 3) - .5) * 2.4, v = 420 + hash(i + 9) * 380, px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k + 900 * k * k; g.save(); g.translate(px, py); g.scale(Math.cos(t * 11 + i), 1); E(g, 0, 0, 30, 30, '#ffd04a'); St(g, 5, '#8a5a10'); chu(g, ky, 0, 2, 34, { fill: '#8a5a10', lw: 0 }); g.restore(); } }
function notNhac(g, x, y, s, col, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); E(g, -14, 30, 20, 15, col, -.4); St(g, 4, MUC); line(g, [[4, 26], [4, -44]], 8, col); curve(g, 4, -44, 40, -28, 30, 4, 9, col); g.restore(); }
function phaoGiay(g, t, t0) { const a = t - t0; if (a < 0) return; for (let i = 0; i < 110; i++) { const x = hash(i) * W + Math.sin(a * 3 + i) * 30, y = -60 - hash(i + 5) * 900 + a * (420 + hash(i + 8) * 320); if (y > H || y < -20) continue; g.save(); g.translate(x, y); g.rotate(a * 5 + i); g.scale(1, Math.cos(a * 8 + i)); R(g, -12, -7, 24, 14, 2, ['#ffd84a', '#ff5f5f', '#4fc3f7', '#8fd07a', '#fbf4e6'][i % 5]); g.restore(); } }
function zzz(g, x, y, t) { for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; chu(g, 'z', x + k * 150 + 14 * Math.sin(k * 7), y - k * 220, 50 + k * 60, { fill: rgba('#ffffff', 1 - k * k), lw: 9, stroke: rgba('#24103c', 1 - k * k) }); } }
function troiNho(g, x, y, dem, t) { // mat troi co tia, trang luoi liem
  if (dem > .5) { glow(g, x, y, 220, '#b8c8ff', .5); g.beginPath(); g.arc(x, y, 72, .55, TAU - 1.55); g.bezierCurveTo(x - 20, y - 40, x - 10, y + 40, x + 61, y + 38); g.closePath(); g.fillStyle = '#eef2ff'; g.fill(); St(g, 6, MUC); for (const [dx, dy] of [[-150, -30], [40, -140], [130, 60]]) chu(g, '✦', x + dx, y + dy, 40, { fill: '#eef2ff', lw: 5 }); return; }
  glow(g, x, y, 240, '#ffd86a', .55); g.save(); g.translate(x, y); g.rotate(t * .5); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; P(g, [[Math.cos(a - .17) * 82, Math.sin(a - .17) * 82], [Math.cos(a) * 122, Math.sin(a) * 122], [Math.cos(a + .17) * 82, Math.sin(a + .17) * 82]], '#ffc83a'); St(g, 5, MUC); } g.restore(); E(g, x, y, 68, 68, lg(g, x - 60, y - 60, x + 60, y + 60, ['#fff0a0', '#ffc030'])); St(g, 6, MUC);
}
// to lich lat tu ngay dau: k 0..1 di qua soNgay ngay; thang = so ngay cua thang dau (de sang thang ke)
function toLich(g, x, y, k, o = {}) { const { ngayDau = 1, thangDau = 1, soNgayThang = 31, soNgay = 28 } = o, p_ = k * (soNgay - .001), d = ngayDau + Math.floor(p_), qua = d > soNgayThang, th = qua ? thangDau % 12 + 1 : thangDau, dd = qua ? d - soNgayThang : d, lat = p_ % 1;
  g.save(); g.translate(x, y); g.rotate(-.05); R(g, -142, -138, 300, 320, 16, 'rgba(10,4,10,.45)'); R(g, -150, -150, 300, 320, 16, '#f8f0dc'); St(g, 7, MUC); R(g, -150, -150, 300, 80, [16, 16, 0, 0], '#b32d24'); St(g, 6, MUC); chu(g, 'THÁNG ' + th, 0, -108, 48, { fill: '#fff', lw: 0 }); chu(g, String(dd), 0, 50, 160, { fill: MUC, lw: 0 });
  for (const a of [-80, 80]) R(g, a - 9, -176, 18, 52, 9, '#c9ced8');
  if (k < 1 && lat > .7) { const p = (lat - .7) / .3; g.save(); g.translate(0, -68); g.scale(1, Math.cos(p * Math.PI)); R(g, -146, 0, 292, 230, 6, p < .5 ? '#f8f0dc' : '#e6d8b8'); St(g, 4, '#a89878'); if (p < .5) chu(g, String(dd), 0, 118, 160, { fill: MUC, lw: 0 }); g.restore(); }
  g.restore(); }
// kinh lup: phong to mot chi tiet, co duong chi tu (px, py). ve(g, t) ve noi dung quanh goc (0, 0), ban kinh 232
function kinhLup(g, px, py, t, k, ve = chanSung, o = {}) { // phong to co chan sung ep trong bot chat
  if (k <= 0) return; const { x = 800, y = 760, nen = '#e9b98c', nen2 = '#7c4a34' } = o, r = 232 * k;
  line(g, [[px + 30, py - 20], [x - r * .55, y + r * .82]], 12, '#f6e8c6');
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = nen; g.fill(); g.clip(); g.fillStyle = nen2; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.translate(x, y); g.scale(k, k);
  ve(g, t);
  g.restore(); g.beginPath(); g.arc(x, y, r, 0, TAU); St(g, 20, '#e8b63c'); g.beginPath(); g.arc(x, y, r + 11, 0, TAU); St(g, 6, '#5a3418');
}
function chanSung(g, t) { // co chan sung trong bot buoc day
  const dap = 1 + .03 * Math.sin(t * 7);
  const chan_ = () => { g.beginPath(); g.moveTo(-70, -250); g.lineTo(62, -250); g.bezierCurveTo(56, -110, 50, -70, 104 * dap, -10); g.bezierCurveTo(132 * dap, 34, 100, 62, 70, 66); g.lineTo(-80, 66); g.bezierCurveTo(-116, 60, -136 * dap, 20, -104 * dap, -16); g.bezierCurveTo(-60, -70, -62, -130, -70, -250); g.closePath(); };
  chan_(); g.fillStyle = '#f4efe4'; g.fill(); St(g, 8, '#5a3a30'); g.save(); chan_(); g.clip(); for (const [a, b_, rr] of [[72, 14, 112], [-84, 18, 92]]) { const gr = g.createRadialGradient(a, b_, 4, a, b_, rr); gr.addColorStop(0, 'rgba(222,52,46,.9)'); gr.addColorStop(.6, 'rgba(232,90,76,.55)'); gr.addColorStop(1, 'rgba(232,90,76,0)'); g.fillStyle = gr; g.fillRect(a - rr, b_ - rr, 2 * rr, 2 * rr); } g.restore();
  g.beginPath(); g.moveTo(-84, 52); g.quadraticCurveTo(0, 26, 74, 52); g.bezierCurveTo(110, 90, 200, 96, 196, 152); g.quadraticCurveTo(190, 196, 120, 192); g.lineTo(-90, 192); g.quadraticCurveTo(-118, 130, -84, 52); g.closePath(); g.fillStyle = '#2c1c26'; g.fill(); St(g, 8, '#0d080e');
  for (let i = 0; i < 3; i++) { line(g, [[-40, 70 + i * 34], [30, 86 + i * 34]], 7, '#c9a06a'); line(g, [[30, 70 + i * 34], [-40, 86 + i * 34]], 7, '#c9a06a'); }
  for (const [a, b_, d] of [[132, -50, 1], [-138, -44, -1], [150, 20, 1]]) curve(g, a, b_, a + d * 30, b_ - 10, a + d * 44, b_ - 46, 11, '#ff6a4a');
}

// ---------- hai nguoi khieng mot nguoi quan chan, di that bang dang 'nang' ----------
function boChan(x, t, dau) { // Ada quan kin trong chan: mot boc lien tu co toi got, vong xuong giua hai dau nam tay
  const c = '#8d3b34', e = '#3a120e', L = [-238, 28], R_ = [256, 28], lac = 4 * Math.sin(t * 5);
  x.beginPath(); x.ellipse(-160, -20, 72, 40, -.3, 0, TAU); x.fillStyle = '#e8dcc0'; x.fill(); St(x, 6, '#8a7a58');
  x.save(); x.translate(-146, -62 + lac * .3); x.rotate(-.3 + .02 * Math.sin(t * 5)); dau(x, t); x.restore();
  // mui bot tho ra tu mep chan o phia chan
  for (const [dx, dy, a] of [[170, -6, -.75], [196, 6, -.5]]) { x.save(); x.translate(dx, dy); x.rotate(a); x.beginPath(); x.moveTo(-20, -20); x.bezierCurveTo(26, -24, 30, -4, 52, -2); x.quadraticCurveTo(68, 8, 54, 20); x.lineTo(-20, 20); x.closePath(); x.fillStyle = '#241820'; x.fill(); St(x, 5, '#0d080e'); x.restore(); }
  const boc = () => { x.beginPath(); x.moveTo(...L); x.bezierCurveTo(-206, 6, -160, 8, -118, -4); x.bezierCurveTo(-92, -44, -34, -52, 6, -30); x.bezierCurveTo(40, -44, 76, -30, 100, -16); x.bezierCurveTo(128, -30, 160, -6, 176, 8); x.quadraticCurveTo(216, 22, ...R_); x.bezierCurveTo(214, 88 + lac, 120, 128 + lac, 0, 132 + lac); x.bezierCurveTo(-120, 130 + lac, -200, 92 + lac, ...L); x.closePath(); };
  boc(); x.fillStyle = lg(x, 0, -48, 0, 132, ['#c4604e', c, '#4e1a20']); x.fill();
  x.save(); boc(); x.clip(); for (let k = -300; k < 320; k += 66) { line(x, [[k, -80], [k + 52, 170]], 16, 'rgba(240,210,150,.3)'); line(x, [[k + 26, -80], [k + 78, 170]], 5, 'rgba(30,40,80,.4)'); } for (const k of [26, 82]) curve(x, -250, k - 14, 0, k + 44, 270, k - 22, 10, 'rgba(240,210,150,.24)'); x.restore();
  boc(); St(x, 7, e);
  // mep chan gap cheo duoi cam, nep don ve hai dau, tua
  x.beginPath(); x.moveTo(-132, -8); x.bezierCurveTo(-108, -34, -90, 20, -40, 36); x.bezierCurveTo(30, 56, 110, 30, 180, 10); St(x, 19, '#e3cfa4'); St(x, 3, '#8a7040');
  curve(x, -20, -30, 10, 0, -6, 44, 6, rgba(e, .5)); curve(x, 100, -14, 84, 8, 96, 36, 6, rgba(e, .45));
  for (const [P0, d] of [[L, 1], [R_, -1]]) { for (const [dx, dy] of [[88, 34], [70, 62]]) curve(x, P0[0] + d * 14, P0[1] + 6, P0[0] + d * dx * .6, P0[1] + dy * .5, P0[0] + d * dx, P0[1] + dy, 6, rgba(e, .55));
    x.beginPath(); x.moveTo(P0[0], P0[1] - 12); x.lineTo(P0[0] - d * 40, P0[1] + 2 + lac); x.lineTo(P0[0] - d * 30, P0[1] + 46 + lac); x.lineTo(P0[0], P0[1] + 14); x.closePath(); x.fillStyle = c; x.fill(); St(x, 6, e); for (let k = 0; k < 4; k++) line(x, [[P0[0] - d * (39 - k * 3), P0[1] + 8 + k * 12 + lac], [P0[0] - d * (58 - k * 3), P0[1] + 14 + k * 13 + lac * 1.6]], 5, '#e3cfa4'); }
}
// o: { nguoi: [sau, truoc] (nhan vat), nam: nhan vat duoc khieng, giay: T0 (giay x = 0), giayGiay: mau giay nguoi nam, da: mau tay }
function khieng(g, C, t, T0, o) {
  const [P0, P1] = o.nguoi, da = o.da || '#f0bd96', S0 = buocNghieng(P0, 'nang'), xg = (t - T0) * S0 * nhipDi(P0, 'nang') / 120; nhinX = xg;
  // hai nguoi cung dang di, lech pha nua nhip nen khong nhu soi guong
  const nguoi = (ch, dx, pha) => { const S_ = buocNghieng(ch, 'nang'); return { t, view: 'side', x: xg + dx, walk: (xg + pha * S_) / S_, buoc: 1, sai: 1, dang: 'nang', face: 1, expr: 'det' }; };
  const Yb = -214 + Math.sin((xg / S0) * TAU * 2) * 4;
  // chan ve truoc, nguoi khieng ve sau: canh tay phia may quay hien ro tu vai toi nam tay
  const dau = (x, t_) => { const ch = o.nam, r = ch.D.r; x.save(); x.translate(0, -ch.D.hy); x.beginPath(); x.rect(-r * 2, ch.D.hy - r * 2.2, r * 4, r * 3.15); x.clip(); drawBody(x, ch, { t: t_, face: 0, expr: 'sleep', blink: 1 }); x.restore(); };
  at(g, C, xg, Yb, -10, x => boChan(x, t, o.dau || dau));
  actor(g, C, P1, { ...nguoi(P1, 310, .25), tayDen: { gan: [-54, Yb + 30], xa: [-46, Yb + 16] } });
  actor(g, C, P0, { ...nguoi(P0, -300, 0), tayDen: { gan: [62, Yb + 30], xa: [68, Yb + 16] } });
  for (const [X, lat] of [[-238, 1], [256, -1]]) at(g, C, xg + X, Yb + 30, -12, x => { R(x, -19, -18, 38, 36, 16, da); St(x, 4.5, '#8a5438'); for (let i = -1; i <= 1; i++) curve(x, -17 * lat, i * 10 - 2, -2 * lat, i * 10 + 3, 9 * lat, i * 10, 3, '#8a5438'); });
  return xg;
}

// ---------- buu dien, toa thu, tau hoi nuoc, cau go, hem nui tuyet, nha ga (goc: video be gai gui buu dien 1914) ----------
// May Pierstorff, 1914: be gai duoc gui qua buu dien
const DO = '#b8324a', GIAY = '#f6ecd4', GO = '#8a5634', GO2 = '#5d3624';
function veTem(g, x, y, w, rot = 0, o = {}) { // tem buu kien: rang cua, khung do son, hinh tau nho
  const h = w * .78; g.save(); g.translate(x, y); g.rotate(rot);
  R(g, -w / 2, -h / 2, w, h, w * .04, '#fdf6e6'); St(g, Math.max(1.5, w * .025), '#7a5a48');
  const n = 7, r = w * .034; for (let i = 0; i <= n; i++) { const px = -w / 2 + w * i / n; E(g, px, -h / 2, r, r, o.nen || '#8a6a5a'); E(g, px, h / 2, r, r, o.nen || '#8a6a5a'); }
  for (let i = 1; i < 6; i++) { const py = -h / 2 + h * i / 6; E(g, -w / 2, py, r, r, o.nen || '#8a6a5a'); E(g, w / 2, py, r, r, o.nen || '#8a6a5a'); }
  R(g, -w * .42, -h * .4, w * .84, h * .8, w * .03, DO);
  R(g, -w * .34, -h * .24, w * .68, h * .46, w * .02, '#f3d9d2');
  { const u = w / 100; g.fillStyle = DO; R(g, -24 * u, -7 * u, 30 * u, 14 * u, 6 * u, DO); R(g, 4 * u, -15 * u, 19 * u, 23 * u, 2 * u, DO); R(g, 9 * u, -11 * u, 9 * u, 8 * u, u, '#f3d9d2'); R(g, -19 * u, -17 * u, 7 * u, 12 * u, u, DO); R(g, -21 * u, -20 * u, 11 * u, 4 * u, u, DO); P(g, [[-24 * u, 1 * u], [-33 * u, 13 * u], [-22 * u, 13 * u]], DO);
    for (const [px, r] of [[-15, 5.5], [0, 5.5], [15, 7.5]]) { E(g, px * u, 12 * u, r * u, r * u, DO); E(g, px * u, 12 * u, r * .4 * u, r * .4 * u, '#f3d9d2'); }
    E(g, -17 * u, -24 * u, 4 * u, 3 * u, DO); E(g, -9 * u, -26 * u, 5 * u, 3.5 * u, DO); }
  if (w > 90) { chu(g, 'U.S. PARCEL POST', 0, -h * .32, w * .072, { fill: '#fdf6e6', lw: 0 }); chu(g, 'POSTAGE', 0, h * .31, w * .072, { fill: '#fdf6e6', lw: 0 }); }
  g.restore();
}
function muLen(g, r, c) { g.beginPath(); g.moveTo(-r * 1.1, -r * .42); g.bezierCurveTo(-r * 1.2, -r * 1.22, -r * .5, -r * 1.42, 0, -r * 1.42); g.bezierCurveTo(r * .55, -r * 1.42, r * 1.22, -r * 1.2, r * 1.1, -r * .42); g.quadraticCurveTo(0, -r * .82, -r * 1.1, -r * .42); g.closePath(); g.fillStyle = lg(g, -r, -r * 1.3, r, -r * .4, [sang(c, .2), c, toi(c, .25)]); g.fill(); St(g, 4.5, toi(c, .55));
  g.beginPath(); g.moveTo(-r * 1.14, -r * .34); g.quadraticCurveTo(0, -r * .78, r * 1.14, -r * .34); g.lineTo(r * 1.08, -r * .58); g.quadraticCurveTo(0, -r * 1.02, -r * 1.08, -r * .58); g.closePath(); g.fillStyle = toi(c, .14); g.fill(); St(g, 4, toi(c, .55)); for (let i = -6; i <= 6; i++) line(g, [[i * r * .15, -r * (.9 - i * i * .006)], [i * r * .16, -r * (.62 - i * i * .008)]], 2.5, toi(c, .4)); E(g, 0, -r * 1.47, r * .2, r * .18, sang(c, .3)); St(g, 3.5, toi(c, .5)); }
const CHO_TEM = [[-44, -6, -.14], [34, 10, .12], [-8, -14, .05], [52, -18, -.1], [-50, 24, .09]];
function veVali(g, x, y, n, k = 1, rot = 0) { // va li da nho, tam (x, y); tem dan len mat truoc
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  curve(g, -62, -52, 0, -96, 62, -52, 14, '#5d3818');
  R(g, -86, -54, 172, 108, 16, lg(g, -86, -54, 86, 54, ['#b47c48', '#96602f', '#7a4a22'])); St(g, 6, '#3f2412');
  for (const px of [-62, 62]) { R(g, px - 7, -54, 14, 108, 3, '#5d3818'); R(g, px - 10, -12, 20, 16, 3, '#d9a93a'); St(g, 3, '#6a4a10'); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { g.beginPath(); g.moveTo(sx * 86, sy * 30); g.quadraticCurveTo(sx * 84, sy * 53, sx * 62, sy * 54); g.lineTo(sx * 86, sy * 54); g.closePath(); g.fillStyle = '#4a2814'; g.fill(); }
  for (let i = 0; i < n; i++) { const [px, py, r] = CHO_TEM[i]; veTem(g, px, py, 40, r, { nen: '#8a5a30' }); }
  g.restore(); }
// cam quai va li bang hai tay truoc bung
const VY = ch => ch.D.sy + 138;
function omVali(ch, face, n) { const y = VY(ch); return { hl: tayToi(ch, -1, -34, y - 68, face), hr: tayToi(ch, 1, 34, y - 68, face), armFront: [-1, 1], cam: { l: { truc: Math.PI / 2, m: -1 }, r: { truc: Math.PI / 2 }, ve: g => veVali(g, 0, y, n, .92) } }; }
const xachVali = (n, k = .62) => ({ hr: [46, 128], nam: { r: { truc: Math.PI / 2 } }, or: (g, x, y) => veVali(g, x, y + 54 * k + 8, n, k) });
function nhan(g, x, y, txt, cao = 64, bg = GIAY, fg = '#3a2418') { g.save(); g.font = FONT(cao); const w = g.measureText(txt).width + cao; g.restore(); R(g, x - w / 2, y - cao * .82, w, cao * 1.64, cao * .26, bg); St(g, 6, '#3a2418'); chu(g, txt, x, y + cao * .04, cao, { fill: fg, lw: 0 }); }
function tiaNo(g, sx, sy, k, r) { if (k <= 0 || k >= 1) return; for (let j = 0; j < 8; j++) { const q = j * TAU / 8 + .4, r0 = r + 45 * k; line(g, [[sx + Math.cos(q) * r0, sy + Math.sin(q) * r0], [sx + Math.cos(q) * (r0 + 34 * (1 - k)), sy + Math.sin(q) * (r0 + 34 * (1 - k))]], 8, '#ffe05a'); } }
function baoThu(g, x, y, s, rot = 0, mau = GIAY) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); R(g, -44, -28, 88, 56, 5, mau); St(g, 3.5, '#7a5a40'); line(g, [[-42, -24], [0, 6], [42, -24]], 3.5, '#a08060'); R(g, 20, -22, 17, 14, 2, DO); g.restore(); }
function baoBo(g, x, y, s = 1, seed = 1) { // bao thu vai bo co soc, co buoc day
  g.save(); g.translate(x, y); g.scale(s, s); const k = (hash(seed) - .5) * .14; g.rotate(k);
  g.beginPath(); g.moveTo(-34, -168); g.bezierCurveTo(-60, -140, -108, -104, -100, -40); g.bezierCurveTo(-98, -4, -70, 0, 0, 0); g.bezierCurveTo(72, 0, 100, -6, 102, -44); g.bezierCurveTo(108, -104, 62, -142, 34, -168); g.closePath();
  g.fillStyle = lg(g, -100, -160, 100, 0, ['#d9c49a', '#b99d6e', '#8d7350']); g.fill(); St(g, 5, '#59452c');
  g.save(); g.clip(); R(g, -120, -76, 240, 14, 0, '#3f5578'); R(g, -120, -54, 240, 7, 0, '#3f5578'); g.restore();
  g.beginPath(); g.moveTo(-34, -166); g.lineTo(-52, -206); g.quadraticCurveTo(-20, -190, 0, -212); g.quadraticCurveTo(22, -188, 52, -202); g.lineTo(34, -166); g.closePath(); g.fillStyle = '#c4aa7c'; g.fill(); St(g, 5, '#59452c');
  R(g, -40, -176, 80, 18, 8, '#6a4a2c'); chu(g, 'U.S. MAIL', 0, -106, 30, { fill: '#4a3520', lw: 0 });
  curve(g, -46, -140, -62, -96, -54, -88, 4, rgba('#59452c', .5)); curve(g, 44, -136, 66, -100, 60, -90, 4, rgba('#59452c', .5));
  g.restore(); }
function vanSan(g, C, x0, x1, c0 = '#a8713f', c1 = '#6a4026', xa = 420) { // san van go theo phoi canh; xa = Z chan tuong (san dung o do, khong de len tuong)
  dat(g, C, c0, c1, xa, 0, { kind: 'phang', rai: false });
  for (let X = x0; X <= x1; X += 150) { const a = proj(C, X, 0, xa), b = proj(C, X, 0, C.cz - F + 100); line(g, [[a[0], a[1]], [b[0], b[1]]], 3, rgba('#3a1f10', .35)); }
}
// buu cuc: tuong van, o chia thu, quay go
function buuCuc(g, C, t, o = {}) {
  g.fillStyle = lg(g, 0, 0, 0, H, ['#caa874', '#e3c795', '#c59a68']); g.fillRect(0, 0, W, H);
  at(g, C, 0, 0, 380, x => {
    for (let i = -14; i <= 14; i++) R(x, i * 90, -1500, 3, 1180, 1, rgba('#7a4a28', .25));
    R(x, -1300, -330, 2600, 330, 0, lg(x, 0, -330, 0, 0, ['#7d4c2e', '#5a3320'])); R(x, -1300, -350, 2600, 34, 6, '#9a6440'); St(x, 4, '#4a2a18');
    for (let i = -8; i <= 8; i++) { R(x, i * 170 + 14, -290, 142, 250, 8, '#6d4028'); St(x, 4, '#4a2a18'); }
    // o chia thu
    R(x, -640, -930, 520, 470, 10, '#6a3f26'); St(x, 7, '#3f2414');
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const X = -622 + i * 98, Y = -912 + j * 110; R(x, X, Y, 86, 98, 4, '#3a2114'); const h = hash(i * 7 + j * 3 + 1); if (h > .25) baoThu(x, X + 43, Y + 74 - h * 10, .72, (h - .6) * .7, h > .7 ? '#e9d2a2' : GIAY); R(x, X + 30, Y + 88, 26, 8, 2, '#d9a94a'); }
    // cua so nhin tuyet
    R(x, 160, -900, 330, 400, 12, '#7b4b2c'); St(x, 7, '#3f2414'); R(x, 185, -875, 280, 350, 4, lg(x, 0, -875, 0, -525, ['#a8c8e4', '#e8eef6']));
    x.save(); x.beginPath(); x.rect(185, -875, 280, 350); x.clip(); doiTuyet(x, 185, -600, 280, 90, 3); for (let i = 0; i < 26; i++) { const k = (t * (.12 + hash(i) * .08) + hash(i + 9)) % 1; E(x, 185 + hash(i + 4) * 280 + Math.sin(t + i) * 8, -880 + k * 360, 5, 5, '#ffffff'); } x.restore();
    R(x, 318, -875, 14, 350, 3, '#7b4b2c'); R(x, 185, -708, 280, 14, 3, '#7b4b2c');
    nhan(x, -380, -1010, o.bang ?? 'BƯU ĐIỆN', 56, '#2f5348', '#f6ecd4');
    dongHo(x, 40, -860, 74, 560 + t * .4);
  });
  vanSan(g, C, -1500, 1500, undefined, undefined, 380);
}
function quay(g, C, X, Z) { at(g, C, X, 0, Z, x => { R(x, -230, -205, 460, 205, 10, lg(x, -230, 0, 230, 0, ['#8a5432', '#a8693e', '#74442a'])); St(x, 7, '#3f2414'); for (let i = 0; i < 3; i++) { R(x, -205 + i * 142, -170, 122, 140, 8, rgba('#3f2414', .22)); St(x, 4, '#4a2a18'); } R(x, -255, -234, 510, 36, 9, '#b9784a'); St(x, 6, '#3f2414'); }); }
function canBan(g, C, X, Z, kg) { // can ban: mat san, cot, don can co qua can
  at(g, C, X, 0, Z, x => {
    R(x, 96, -430, 22, 430, 7, lg(x, 96, 0, 118, 0, ['#4a4f58', '#7a828c', '#3c4048'])); St(x, 4, '#23262c');
    x.save(); x.translate(107, -430); const k = kg < 0 ? 0 : clamp(kg / 22, 0, 1.2); x.rotate(lerp(.22, 0, Math.min(1, k)) + (k >= 1 ? (kg - 22) * .03 : 0));
    R(x, -190, -10, 260, 20, 8, '#c9a24a'); St(x, 4, '#6a4e18'); for (let i = 0; i < 12; i++) R(x, -176 + i * 16, -10, 3, i % 3 ? 7 : 12, 0, '#6a4e18');
    const q = lerp(-20, -150, Math.min(1, k)); R(x, q - 16, -20, 32, 52, 8, '#5a606a'); St(x, 4, '#23262c'); x.restore();
    E(x, 107, -430, 17, 17, '#c9a24a'); St(x, 4, '#6a4e18');
    R(x, -118, -34, 240, 34, 9, lg(x, 0, -34, 0, 0, ['#8a929c', '#4a4f58'])); St(x, 6, '#23262c'); R(x, -106, -48, 190, 18, 5, '#6a7078'); St(x, 4, '#23262c');
  });
}
function vanPhong(g, C, t) { // phong lam viec: tuong ep go, cua so, co My 48 sao
  g.fillStyle = lg(g, 0, 0, 0, H, ['#3f5a4c', '#5f7a66', '#3a4a3e']); g.fillRect(0, 0, W, H);
  at(g, C, 0, 0, 340, x => {
    for (let i = -8; i <= 8; i++) { R(x, i * 170 - 72, -420, 144, 400, 8, '#6a4430'); St(x, 5, '#3f2414'); } R(x, -1400, -450, 2800, 34, 6, '#8a5c3c');
    R(x, 180, -950, 300, 420, 10, '#6a4430'); St(x, 7, '#3f2414'); R(x, 204, -926, 252, 372, 4, lg(x, 0, -926, 0, -554, ['#a8c8e4', '#e8eef6'])); R(x, 323, -926, 14, 372, 2, '#6a4430'); R(x, 204, -748, 252, 14, 2, '#6a4430');
    R(x, -452, -1000, 16, 990, 6, '#c9a24a'); R(x, -494, -22, 100, 22, 8, '#5d3624'); St(x, 4, '#3f2414'); E(x, -444, -1004, 16, 16, '#c9a24a'); const W_ = 300, Hc = 190, y0 = -980, X0 = -436;
    for (let i = 0; i < 13; i++) R(x, X0, y0 + i * Hc / 13, W_, Hc / 13 + .6, 0, i % 2 ? '#f2eee4' : '#a8323e');
    R(x, X0, y0, W_ * .44, Hc * 7 / 13, 0, '#2c3a6b'); for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) E(x, X0 + 10 + c * 16, y0 + 10 + r * 16, 3.2, 3.2, '#f2eee4');
  });
  vanSan(g, C, -1500, 1500, '#7a4c2c', '#4a2a18', 340);
}
function doiTuyet(x, x0, y, w, cao, seed) { const R_ = rng(seed); x.beginPath(); x.moveTo(x0, y + 300); x.lineTo(x0, y); const d = []; for (let i = 1; i <= 6; i++) d.push([x0 + w * i / 6, y - (i % 2 ? cao * (.7 + R_() * .5) : cao * R_() * .3)]); for (const p of d) x.lineTo(...p); x.lineTo(x0 + w, y + 300); x.closePath(); x.fillStyle = '#e6eef8'; x.fill(); St(x, 4, '#8ea2c0'); }
function nuiXa(x, y, amp, col, tuyet, seed, x0, x1) { // song nui khong deu, co chop tuyet va suon bong
  const R_ = rng(seed), P_ = [[x0, y - amp * .3]]; let X = x0, i = 0; while (X < x1) { const buoc = 110 + R_() * 300; X += buoc; const h = i++ % 2 ? amp * R_() * .4 : amp * (.35 + R_() * .8); const [px, py] = P_[P_.length - 1];
    for (let k = 1; k < 3; k++) P_.push([lerp(px, X, k / 3), lerp(py, y - h, k / 3) + (R_() - .5) * amp * .2]); P_.push([X, y - h]); }
  P(x, [[x0, y + 900], ...P_, [X, y + 900]], col);
  for (let k = 3; k < P_.length - 3; k += 3) { const [a, b] = P_[k]; if (b > y - amp * .55) continue; const L = P_[k - 1], L2 = P_[k - 2], Rr = P_[k + 1], R2 = P_[k + 2];
    P(x, [[a, b], Rr, R2, [lerp(a, R2[0], .7), R2[1] + amp * .05], [lerp(a, Rr[0], .6), Rr[1] - amp * .06], [a + amp * .04, Rr[1] + amp * .12], [lerp(a, L[0], .5), L[1] - amp * .05], [lerp(a, L2[0], .72), L2[1] + amp * .04], L2, L], tuyet);
    P(x, [[a, b], Rr, R2, P_[k + 3], [a + amp * .3, b + amp * .55], [a + amp * .06, b + amp * .2]], 'rgba(40,60,100,.14)'); }
}
function thong(x, px, py, h, seed, tuyet = true) { // cay thong: tang canh lech nhau, co tuyet
  R(x, px - h * .025, py - h * .16, h * .05, h * .18, 2, '#5a3b2a');
  for (let i = 0; i < 5; i++) { const k = i / 5, y = py - h * (.12 + k * .74), w = h * (.25 - k * .19) * (.9 + hash(seed + i) * .25), c = h * .24 * (1 - k * .3);
    x.beginPath(); x.moveTo(px - w, y); x.quadraticCurveTo(px - w * .4, y - c * .35, px + (hash(seed * 3 + i) - .5) * h * .02, y - c); x.quadraticCurveTo(px + w * .45, y - c * .35, px + w, y + h * .008);
    x.quadraticCurveTo(px + w * .5, y - h * .02, px + w * .2, y + h * .012); x.quadraticCurveTo(px - w * .1, y - h * .025, px - w * .45, y + h * .014); x.quadraticCurveTo(px - w * .7, y - h * .02, px - w, y); x.closePath();
    x.fillStyle = i % 2 ? '#2f5a52' : '#356459'; x.fill();
    if (tuyet) { curve(x, px - w * .78, y - h * .012, px - w * .3, y - c * .42, px - w * .04, y - c * .82, h * .016, '#eef4fc'); curve(x, px + w * .1, y - c * .7, px + w * .34, y - c * .34, px + w * .7, y - h * .014, h * .012, '#dce8f6'); } }
}
function troiDong(g, t, chieu) { troi(g, chieu ? ['#4c4a86', '#c87f8e', '#f6c592'] : ['#7fb2e0', '#bcd8ee', '#f4ead8']); glow(g, 820, chieu ? 760 : 520, 340, chieu ? '#ffcf8a' : '#fff6d8', .65); may(g, 240 + t * 9, 330, 1.2, 3, '#fdf8ee', '#b9c4da'); may(g, 900 + t * 5, 520, .8, 9, '#fdf8ee', '#b9c4da'); }
function tuyetRoi(g, t, n, seed, s = 1) { for (let i = 0; i < n; i++) { const k = (t * (.07 + hash(i + seed) * .09) + hash(i * 3 + seed)) % 1, x = (hash(i * 7 + seed) * 1200 + Math.sin(t * 1.3 + i) * 26 - t * 18) % 1140; E(g, x < -30 ? x + 1140 : x, k * 1960 - 20, (3 + hash(i) * 4) * s, (3 + hash(i) * 4) * s, 'rgba(255,255,255,.85)'); } }
function nhaVan(x, X, w, h, mau, mai, sang_ = '#ffd98a') { // nha van kieu My: mai doc, vach van ngang, hien
  R(x, X - w / 2, -h, w, h, 4, mau); for (let y = -h + 24; y < 0; y += 24) line(x, [[X - w / 2, y], [X + w / 2, y]], 2.5, rgba('#3a2a30', .25)); R(x, X - w / 2, -h, w, h, 4, null); St(x, 6, '#4a3038');
  R(x, X + w * .2, -h - w * .34, 40, 90, 4, '#8a4a3a'); St(x, 5, '#4a2a22');
  P(x, [[X - w * .6, -h + 8], [X, -h - w * .36], [X + w * .6, -h + 8]], mai); St(x, 6, '#3a2430'); line(x, [[X - w * .6, -h + 8], [X, -h - w * .36], [X + w * .6, -h + 8]], 22, '#eef4fc');
  for (const d of [-.3, .3]) { const wx = X + w * d; R(x, wx - 40, -h * .72, 80, 92, 6, '#f6ecd4'); St(x, 5, '#4a3038'); R(x, wx - 32, -h * .72 + 8, 64, 76, 3, sang_); R(x, wx - 3, -h * .72 + 8, 6, 76, 1, '#f6ecd4'); R(x, wx - 32, -h * .72 + 42, 64, 6, 1, '#f6ecd4'); }
}
function datTuyet(g, C) { dat(g, C, '#dfe9f6', '#b7c6de', undefined, 0, { kind: 'phang', rai: false }); }
function ngoaiTroi(g, C, t, o = {}) {
  troiDong(g, t, o.chieu);
  layer(g, C, 'nui' + (o.chieu ? 1 : 0), 2400, [-2600, -1100, 2600, 100], x => { nuiXa(x, -230, 390, o.chieu ? '#8a6a92' : '#8aa4c6', '#f2f6fc', 4, -2600, 2600); });
  layer(g, C, 'doi' + (o.chieu ? 1 : 0), 1200, [-2000, -700, 2000, 100], x => { nuiXa(x, -90, 170, o.chieu ? '#66507a' : '#6c88a8', '#dde8f6', 11, -2000, 2000); for (let i = 0; i < 34; i++) thong(x, -1900 + i * 113 + hash(i) * 70, -20 - hash(i + 2) * 60, 150 + hash(i + 5) * 110, i); });
  datTuyet(g, C); chiTietTuyet(g, C);
}
function chiTietTuyet(g, C) { // go tuyet, hang rao, co kho, vet chan: nen tuyet khong phang
  for (const [X, Z, w] of [[-620, 420, 420], [520, 560, 500], [-80, 700, 600], [380, 130, 300], [-460, -60, 280], [520, -190, 260]]) at(g, C, X, 0, Z, x => { E(x, 0, 4, w * .5, w * .075, 'rgba(120,145,190,.22)'); E(x, -w * .05, -6, w * .46, w * .062, '#eaf1fb'); });
  at(g, C, 0, 0, 430, x => { for (let X = -900; X <= 900; X += 118) { if (Math.abs(X - 60) < 150) continue; R(x, X - 9, -96, 18, 100, 3, '#7a5a44'); St(x, 3.5, '#4a3224'); E(x, X, -98, 14, 7, '#f4f8fd'); } for (const y of [-72, -36]) { R(x, -910, y, 850, 10, 3, '#8a6a50'); R(x, 210, y, 700, 10, 3, '#8a6a50'); } });
  const R_ = rng(77); for (let i = 0; i < 20; i++) { const X = R_() * 1600 - 800, Z = R_() * 620 - 260, k = i; at(g, C, X, 0, Z, x => { for (let j = -2; j <= 2; j++) curve(x, j * 4, 2, j * 8, -12, j * (12 + hash(k + j) * 8), -12 - hash(k * 3 + j) * 12, 2.6, '#a89a7e'); E(x, 0, 2, 20, 5, '#eaf1fb'); }); }
  for (let i = 0; i < 9; i++) at(g, C, -540 + i * 62 + (i % 2) * 14, 0, 210 - i * 20 + (i % 2) * 34, x => E(x, 0, 0, 17, 7, 'rgba(110,135,180,.3)'));
}
function banh(x, X, Y, r, a, dac) { E(x, X, Y, r, r, '#1f1a22'); E(x, X, Y, r * .84, r * .84, dac ? '#4a3a44' : '#8a3a34'); if (!dac) for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10; line(x, [[X, Y], [X + Math.cos(q) * r * .82, Y + Math.sin(q) * r * .82]], r * .07, '#2a1c24'); } E(x, X, Y, r * .24, r * .24, '#c9a24a'); St(x, 3, '#3a2a18'); }
function dauMay(x, t, a) { // goc (0,0) = ray, giua noi hoi; dai ~620
  R(x, -270, -130, 560, 34, 6, '#2a242e'); St(x, 4, '#141016');
  P(x, [[-270, -110], [-356, -14], [-262, -14], [-238, -96]], '#8a3a34'); St(x, 5, '#3a1a18'); for (let i = 1; i < 5; i++) line(x, [[-270 - i * 2, -106], [-356 + i * 22, -16]], 4, '#3a1a18');
  R(x, -268, -262, 350, 136, 62, lg(x, 0, -262, 0, -126, ['#5a5666', '#2c2834', '#17141d'])); St(x, 6, '#0f0c14');
  E(x, -256, -194, 34, 66, '#24202c'); St(x, 5, '#0f0c14'); for (const X of [-190, -96, -6]) R(x, X, -262, 13, 136, 3, '#c9a24a');
  R(x, -218, -340, 42, 88, 6, '#2c2834'); P(x, [[-240, -376], [-154, -376], [-172, -336], [-222, -336]], '#3c3846'); St(x, 5, '#0f0c14'); R(x, -244, -390, 94, 18, 6, '#24202c');
  R(x, -112, -298, 58, 44, 24, '#c9a24a'); St(x, 4, '#6a4e18'); R(x, -20, -290, 40, 34, 16, '#c9a24a'); St(x, 4, '#6a4e18');
  R(x, -302, -322, 46, 46, 10, '#2c2834'); St(x, 5, '#0f0c14'); E(x, -302, -299, 13, 19, '#ffe9a8'); glow(x, -310, -299, 80, '#ffe9a8', .5);
  R(x, 76, -346, 210, 226, 8, lg(x, 76, 0, 286, 0, ['#35303f', '#24202c'])); St(x, 6, '#0f0c14'); R(x, 58, -368, 250, 30, 10, '#4a4454'); St(x, 5, '#0f0c14');
  R(x, 104, -312, 66, 80, 8, '#ffd98a'); St(x, 4, '#0f0c14'); R(x, 190, -312, 66, 80, 8, '#ffd98a'); St(x, 4, '#0f0c14'); R(x, 90, -186, 182, 10, 3, '#c9a24a');
  banh(x, -224, -38, 38, a * 2, false); banh(x, -130, -38, 38, a * 2, false);
  for (const X of [-24, 92, 208]) banh(x, X, -62, 62, a, false);
  const cx = Math.cos(a) * 30, cy = Math.sin(a) * 30; line(x, [[-24 + cx, -62 + cy], [208 + cx, -62 + cy]], 15, '#b9bec8'); line(x, [[-190, -82], [92 + cx, -62 + cy]], 12, '#d5d9e0'); R(x, -226, -112, 80, 48, 12, '#3c3846'); St(x, 4, '#0f0c14');
  for (const X of [-24, 92, 208]) E(x, X + cx, -62 + cy, 9, 9, '#4a4f58');
}
function toaThan(x, a) { R(x, -110, -200, 220, 110, 8, '#2c2834'); St(x, 6, '#0f0c14'); x.beginPath(); x.moveTo(-96, -200); x.quadraticCurveTo(-30, -250, 20, -216); x.quadraticCurveTo(60, -240, 98, -200); x.closePath(); x.fillStyle = '#18141c'; x.fill(); R(x, -114, -106, 228, 26, 6, '#1c1822'); for (const X of [-64, 64]) banh(x, X, -38, 36, a * 2, true); }
function toaThu(x, a, o = {}) { // toa thu: go sam xanh, cua lua giua, chu vang
  R(x, -300, -316, 600, 236, 14, lg(x, 0, -316, 0, -80, ['#3f6a52', '#2c4c3c'])); St(x, 6, '#14261c');
  R(x, -318, -346, 636, 42, 20, '#4a4454'); St(x, 5, '#14101a'); R(x, -280, -366, 560, 26, 12, '#5a5464'); St(x, 4, '#14101a');
  R(x, -300, -286, 600, 8, 2, '#d9b45a'); R(x, -300, -130, 600, 8, 2, '#d9b45a');
  chu(x, 'UNITED STATES MAIL', 0, -298, 21, { fill: '#f0d37a', lw: 0 }); chu(x, 'RAILWAY', -193, -106, 23, { fill: '#f0d37a', lw: 0 }); chu(x, 'POST OFFICE', 193, -106, 23, { fill: '#f0d37a', lw: 0 }); // hai ben cua lua, khong bi cua che
  for (const X of [-250, -170, 130, 210]) { R(x, X, -262, 52, 86, 7, '#ffe2a0'); St(x, 5, '#14261c'); line(x, [[X + 26, -262], [X + 26, -176]], 4, '#14261c'); }
  if (o.may) { x.save(); x.beginPath(); x.rect(-172, -262, 52, 86); x.clip(); x.translate(-144, -172); x.scale(.22, .22); E(x, 0, -250, 100, 96, '#7a4526'); E(x, 0, -232, 80, 76, '#ffd9bd'); E(x, -30, -236, 11, 14, '#2a1a20'); E(x, 30, -236, 11, 14, '#2a1a20'); curve(x, -30, -200, 0, -176, 30, -200, 9, '#8a3a3a'); curve(x, -96, -276, 0, -384, 96, -276, 44, '#a83a48'); E(x, 88 + Math.sin(a * .7) * 26, -190, 30, 30, '#ffd9bd'); x.restore(); }
  R(x, -62, -272, 124, 180, 6, '#24392e'); St(x, 5, '#14261c'); line(x, [[0, -272], [0, -92]], 5, '#14261c'); for (const sd of [-1, 1]) R(x, sd * 36 - 17, -250, 34, 54, 5, '#ffe2a0');
  R(x, -310, -82, 620, 20, 5, '#1c1822'); for (const X of [-240, -172, 172, 240]) banh(x, X, -34, 34, a * 2, true);
}
function khoiTau(x, X, Y, t, n = 9) { for (let i = n - 1; i >= 0; i--) { const k = (t * 1.3 + i / n) % 1; x.globalAlpha = .9 * (1 - k); E(x, X + k * 520 + Math.sin(i * 3 + t) * 16, Y - 40 - k * 130 - Math.sin(k * 5) * 16, 24 + k * 74, 20 + k * 58, i % 2 ? '#f4f1f6' : '#dcd8e4'); } x.globalAlpha = 1; }
function doanTau(x, t, o = {}) { // goc = dau may, ray y=0
  const a = -t * 9; dauMay(x, t, a); x.save(); x.translate(408, 0); toaThan(x, a); x.restore(); x.save(); x.translate(830, 0); toaThu(x, a, o); x.restore();
  for (const X of [292, 524]) R(x, X - 14, -104, 34, 14, 4, '#1c1822');
  khoiTau(x, -197, -390, t);
}
// cau go cao (trestle) trong hem nui: tru xien, giang cheo nhieu tang
function cauGo(x, x0, x1, day) {
  for (let X = x0; X <= x1; X += 330) {
    const w = y => lerp(52, 128, y / day);
    for (let y = 40; y < day; y += 230) { const y2 = Math.min(day, y + 230); for (const [a, b] of [[-1, 1], [1, -1]]) line(x, [[X + a * w(y), y], [X + b * w(y2), y2]], 13, '#8a5c3a'); line(x, [[X - w(y2), y2], [X + w(y2), y2]], 19, '#a0704a'); }
    for (const sd of [-1, 1]) { line(x, [[X + sd * 52, 30], [X + sd * 128, day]], 30, '#5d3c26'); line(x, [[X + sd * 52 - 7, 30], [X + sd * 128 - 7, day]], 9, '#8e6442'); line(x, [[X + sd * 16, 30], [X + sd * 40, day]], 16, '#6e4a30');
      E(x, X + sd * 128, day + 12, 52, 26, '#77727f'); E(x, X + sd * 128 - 8, day + 1, 38, 13, '#eef4fc'); }
  }
  R(x, x0 - 100, 2, x1 - x0 + 200, 46, 4, '#7d5638'); St(x, 4, '#3f2818'); for (let X = x0 - 90; X < x1 + 90; X += 44) R(x, X, -6, 24, 14, 2, '#5a3b28'); R(x, x0 - 100, -12, x1 - x0 + 200, 9, 2, '#9aa0ac');
}
// hem nui Lapwai ve theo toa do man hinh: day nui xa, hai suon hem co da va rung thong, suoi duoi day
function suonHem(g, ds, c0, c1, seed, cay, hMin, hMax, mu = true) {
  g.save(); g.beginPath(); g.moveTo(...ds[0]); for (let i = 1; i < ds.length; i++) g.lineTo(...ds[i]); g.closePath(); g.fillStyle = lg(g, 0, 700, 0, 1900, [c0, c1]); g.fill(); g.clip();
  const R_ = rng(seed);
  for (let i = 0; i < 16; i++) { const x = R_() * 1100 - 10, y = 640 + R_() * 1200, w = 60 + R_() * 130; // mang da lo co van dung va tuyet tren go
    P(g, [[x - w, y + 70], [x - w * .72, y - 8], [x - w * .2, y - 34 - R_() * 30], [x + w * .16, y - 6], [x + w * .62, y - 40], [x + w, y + 50], [x + w * .66, y + 120], [x - w * .46, y + 108]], '#6f6a78');
    for (let k = 0; k < 5; k++) line(g, [[x - w * .66 + k * w * .32, y + 4], [x - w * .74 + k * w * .34, y + 46 + R_() * 50]], 7, k % 2 ? '#57536a' : '#8a8490');
    line(g, [[x - w * .72, y - 8], [x - w * .2, y - 40], [x + w * .16, y - 8], [x + w * .62, y - 40]], 15, '#eef4fc'); }
  g.restore();
  if (mu) line(g, ds.slice(0, -2), 12, '#f4f8fd');
  const P_ = []; for (const [x0, y0, x1, y1, n] of cay) for (let i = 0; i < n; i++) P_.push([lerp(x0, x1, R_()), lerp(y0, y1, R_()), hMin + R_() * (hMax - hMin), seed + i]);
  for (const [x, y, h, i] of P_.sort((a, b) => a[1] - b[1])) thong(g, x, y, h, i);
}
function hemNui(g, C, t, gan = 0) {
  troiDong(g, t, false);
  nuiXa(g, -60, 700, 260, '#93a8c6', '#f4f8fd', 7, -60, 1140);
  // suon xa (ben kia hem)
  suonHem(g, [[-20, 760], [200, 700], [430, 850], [620, 800], [860, 690], [1100, 760], [1100, 1920], [-20, 1920]], '#a9bcd8', '#c6d4ea', 17, [[0, 800, 1080, 1100, 60]], 55, 100, false);
  // suon trai va suon phai do xuong suoi
  suonHem(g, [[-20, 900], [130, 980], [300, 1180], [470, 1420], [600, 1700], [620, 1920], [-20, 1920]], '#cddaee', '#aebfdc', 23, [[0, 1080, 260, 1330, 9], [80, 1400, 420, 1660, 9]], 110, 190);
  suonHem(g, [[1100, 860], [960, 960], [830, 1150], [760, 1360], [640, 1600], [560, 1920], [1100, 1920]], '#c2d1e9', '#9fb1d2', 31, [[860, 1100, 1080, 1340, 9], [700, 1420, 1060, 1700, 10]], 120, 200);
  curve(g, 610, 1440, 700, 1640, 560, 1920, 70, '#5f9cc0'); curve(g, 596, 1452, 670, 1640, 540, 1920, 18, '#cfe8f4');
}
function hemTruoc(g) { // thong va mom da tien canh che chan cau
  P(g, [[-20, 1690], [120, 1660], [260, 1740], [380, 1920], [-20, 1920]], '#e4edf8'); P(g, [[1100, 1650], [940, 1640], [800, 1760], [740, 1920], [1100, 1920]], '#dce7f6');
  for (const [x, y, h, i] of [[30, 1850, 520, 3], [170, 1900, 340, 8], [1050, 1840, 560, 5], [900, 1910, 330, 9]]) thong(g, x, y, h, i);
}
// trong toa thu: ngan chia thu, gia bao, cua so canh chay
function trongToa(g, C, t) {
  g.fillStyle = lg(g, 0, 0, 0, H, ['#3c2a22', '#8a5c3a', '#6a4028']); g.fillRect(0, 0, W, H);
  const lac = Math.sin(t * 7.4) * 2.2;
  at(g, C, 0, lac, 300, x => {
    for (let i = -16; i <= 16; i++) R(x, i * 80, -1500, 4, 1500, 1, rgba('#3a1f10', .35));
    for (let X = -760; X <= 760; X += 380) curve(x, X - 190, -1000, X, -1150, X + 190, -1000, 26, '#5a3622'); R(x, -1100, -1010, 2200, 30, 4, '#5a3622');
    // cua so
    R(x, -20, -860, 400, 330, 26, '#4a2c1c'); x.save(); x.beginPath(); x.roundRect(10, -830, 340, 270, 16); x.clip();
    x.fillStyle = lg(x, 0, -830, 0, -560, ['#9fc4e8', '#eef2f8']); x.fillRect(10, -830, 340, 270);
    for (const [v, y, cao, col] of [[30, -640, 130, '#9ab0cc'], [90, -590, 80, '#e6eef8']]) { const d = (t * v) % 340; for (let k = -1; k < 2; k++) { const X = 10 + k * 340 + d; P(x, [[X, -540], [X, y], [X + 90, y - cao], [X + 190, y - 20], [X + 260, y - cao * .6], [X + 340, y], [X + 340, -540]], col); } }
    for (let i = 0; i < 4; i++) { const X = ((i * 120 + t * 420) % 480) - 60; thong(x, X, -555 + (i % 2) * 14, 130, i + 3); }
    x.restore(); x.beginPath(); x.roundRect(10, -830, 340, 270, 16); St(x, 10, '#2e1a10'); R(x, 174, -830, 12, 270, 3, '#4a2c1c');
    // den treo
    const dl = Math.sin(t * 3.7) * .07; x.save(); x.translate(-60, -1000); x.rotate(dl); line(x, [[0, 0], [0, 70]], 6, '#2a2028'); P(x, [[-34, 66], [34, 66], [50, 100], [-50, 100]], '#c9a24a'); St(x, 4, '#6a4e18'); E(x, 0, 112, 30, 22, '#fff1b8'); glow(x, 0, 120, 330, '#ffd27a', .45); x.restore();
    // ngan chia thu
    R(x, -640, -900, 420, 500, 8, '#7a4a2c'); St(x, 7, '#3a2012');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const X = -625 + i * 101, Y = -885 + j * 94; R(x, X, Y, 90, 82, 3, '#38200f'); const h = hash(i * 5 + j * 11 + 2); if (h > .2) baoThu(x, X + 45, Y + 58 - h * 8, .76, (h - .5) * .6, h > .66 ? '#e9d2a2' : GIAY); }
    R(x, -660, -400, 460, 34, 8, '#9a6440'); St(x, 5, '#3a2012');
    // gia treo bao
    R(x, 420, -520, 560, 18, 8, '#4a4f58'); for (const X of [440, 960]) R(x, X - 8, -520, 16, 520, 5, '#4a4f58');
    for (let i = 0; i < 3; i++) baoBo(x, 530 + i * 170, -310 + Math.sin(t * 7.4 + i) * 3, .95, i + 5);
  });
  vanSan(g, C, -1400, 1400, '#7a4c2c', '#4a2a18', 300);
}
function trongNha(g, C, t) {
  g.fillStyle = lg(g, 0, 0, 0, H, ['#7d8f7a', '#a9b49a', '#8a7a5c']); g.fillRect(0, 0, W, H);
  at(g, C, 0, 0, 330, x => {
    for (let i = -12; i <= 12; i++) for (let j = 0; j < 12; j++) { const X = i * 110 + (j % 2) * 55, Y = -1350 + j * 90; E(x, X, Y, 8, 8, rgba('#f2e8cc', .35)); for (let k = 0; k < 4; k++) E(x, X + Math.cos(k * TAU / 4) * 13, Y + Math.sin(k * TAU / 4) * 13, 6, 6, rgba('#f2e8cc', .25)); }
    R(x, -1200, -300, 2400, 300, 0, '#6f4a34'); R(x, -1200, -318, 2400, 26, 6, '#8a6044');
    R(x, -520, -840, 300, 330, 12, '#f2e8d0'); St(x, 7, '#5a3a28'); R(x, -496, -816, 252, 282, 4, lg(x, 0, -816, 0, -534, ['#93b8dc', '#e8eef6'])); x.save(); x.beginPath(); x.rect(-496, -816, 252, 282); x.clip(); doiTuyet(x, -496, -620, 252, 80, 8); for (let i = 0; i < 18; i++) { const k = (t * (.14 + hash(i) * .08) + hash(i + 2)) % 1; E(x, -496 + hash(i + 7) * 252, -820 + k * 300, 4.5, 4.5, '#fff'); } x.restore(); R(x, -376, -816, 12, 282, 3, '#f2e8d0'); R(x, -496, -682, 252, 12, 3, '#f2e8d0');
    for (const sd of [-1, 1]) { x.beginPath(); x.moveTo(-370 + sd * 170, -860); x.quadraticCurveTo(-370 + sd * 90, -700, -370 + sd * 160, -520); x.lineTo(-370 + sd * 196, -520); x.lineTo(-370 + sd * 200, -860); x.closePath(); x.fillStyle = '#b85a4a'; x.fill(); St(x, 4, '#6a2a22'); }
    // lo sui sat
    R(x, 380, -330, 190, 290, 22, '#2f2a32'); St(x, 7, '#141018'); R(x, 360, -360, 230, 40, 8, '#453f4a'); R(x, 448, -900, 46, 550, 6, '#2f2a32'); R(x, 414, -230, 120, 90, 14, '#1a1418'); glow(x, 474, -180, 110, '#ff9a3a', .65 + .15 * Math.sin(t * 9)); E(x, 474, -168, 40, 24 + 6 * Math.sin(t * 13), '#ffb84a'); for (const X of [396, 554]) R(x, X - 10, -40, 20, 40, 4, '#2f2a32');
  });
  vanSan(g, C, -1500, 1500, undefined, undefined, 330);
}
function banAn(g, C, X, Z) { at(g, C, X, 0, Z, x => { for (const px of [-170, 150]) { R(x, px, -170, 24, 170, 7, '#7a4a2c'); St(x, 5, '#3f2414'); } R(x, -210, -196, 420, 34, 9, '#a86c40'); St(x, 6, '#3f2414'); }); }
function dongXu(x, X, Y, r = 17) { E(x, X, Y, r, r * .5, '#d9a93a'); St(x, 3, '#7a5a12'); E(x, X, Y - 3, r * .62, r * .26, '#f2cc66'); }
function sanGa(g, C, t) { ngoaiTroi(g, C, t); at(g, C, 0, 0, 640, x => { R(x, -1500, -18, 3000, 14, 3, '#7a7f8c'); for (let X = -1500; X < 1500; X += 60) R(x, X, -6, 34, 12, 2, '#5a3b28'); }); }
function toaGa(g, C, X, Z, k, o = {}) { const mo = o.mo ?? 1; // toa thu dung o ga, cua lua mo; k = den trong toa
  at(g, C, X, 0, Z, x => {
    x.save(); x.scale(1.9, 1.9); toaThu(x, 0);
    R(x, -86, -286, 172, 214, 6, '#1a1410'); St(x, 6, '#14261c');
    x.save(); x.beginPath(); x.rect(-82, -282, 164, 206); x.clip(); x.globalAlpha = k; R(x, -82, -282, 164, 206, 0, '#c98a50'); glow(x, 0, -250, 150, '#ffe0a0', .8); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { R(x, -76 + i * 30, -268 + j * 30, 26, 26, 2, '#6a3c20'); if ((i + j) % 2 === 0) baoThu(x, -63 + i * 30, -250 + j * 30, .26, .1); } baoBo(x, 46, -76, .42, 3); x.restore();
    for (const sd of [-1, 1]) { const c = sd * lerp(43, 130, mo); R(x, c - 43, -290, 86, 222, 5, '#2f5040'); St(x, 5, '#14261c'); line(x, [[c - 30, -278], [c + 30, -82]], 6, '#1f3a2c'); line(x, [[c + 30, -278], [c - 30, -82]], 6, '#1f3a2c'); E(x, c - sd * 30, -178, 6, 9, '#d9b45a'); }
    R(x, -96, -74, 192, 16, 4, '#8a6040'); St(x, 4, '#3f2818'); x.restore();
  });
}
function conDau(x, X, Y, s, xuong) { x.save(); x.translate(X, Y + xuong); x.scale(s, s); E(x, 0, -190, 52, 46, '#8a4a2c'); St(x, 6, '#3f2414'); R(x, -24, -160, 48, 80, 10, '#a86438'); St(x, 6, '#3f2414'); R(x, -120, -86, 240, 56, 14, '#5d3624'); St(x, 7, '#2a160c'); R(x, -112, -30, 224, 30, 6, '#8a2c34'); St(x, 5, '#4a1418'); x.restore(); }

return { muCao, muQua, muBonnet, muKep, bimToc, muTrum, khanGia, veKG, hangKG, suongMan, denGas, vongHoa, tranhNen, hoiTruong, sanGo, duongDua, hangRao, dauTienCanh, tuyet, phoTuyet, nenTuyet, cotDenPho, cuaRa, tuyetNgoai, khungCua, bienChu, dongHo, chuong, bangLat, veVe, tuiTien, xu, notNhac, phaoGiay, zzz, troiNho, toLich, kinhLup, chanSung, boChan, khieng, veTem, muLen, veVali, omVali, xachVali, nhan, tiaNo, baoThu, baoBo, vanSan, buuCuc, quay, canBan, vanPhong, doiTuyet, nuiXa, thong, troiDong, tuyetRoi, nhaVan, datTuyet, ngoaiTroi, chiTietTuyet, banh, dauMay, toaThan, toaThu, khoiTau, doanTau, cauGo, suonHem, hemNui, hemTruoc, trongToa, trongNha, banAn, dongXu, sanGa, toaGa, conDau };
})();
