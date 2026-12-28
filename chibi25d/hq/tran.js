// tran.js - bo canh chien tran (thuy chien va tran bo), goi qua TR.*. Cach dung: references/tran-danh.md
// Moi thu la ham thuan cua t (tru bo dem sprite). Toa do man hinh 1080x1920, tru khi co CAM/P3.
const TR = (() => {
const PI = Math.PI;
const H2 = (a, b = 0) => hash(a * 127.1 + b * 311.7 + 7.3);
const KV = (k, a, b) => sm(seg(k, a, b));
const fr = v => v - Math.floor(v);

// ---------- may quay ----------
const CAM = o => ({ x: 0, y: 700, z: 0, hy: 760, f: 1350, ...o });
const P3 = (C, X, Y, Z) => { const d = Math.max(60, Z - C.z), s = C.f / d; return [540 + (X - C.x) * s, C.hy + (C.y - Y) * s, s]; };

// ---------- bang mau ----------
const MOOD = {
  bao:  { troi: ['#232a3a', '#46566b', '#8b8a86', '#d8b98a'], sun: [800, 90, '#ffd9a0', .55], may: ['#2a3040', '#565f73', '#a39a8e'], nui: ['#8d929b', '#5a6470', '#333d46'], nuoc: ['#9aa4a4', '#4d6a70', '#1c3540'], song: '#d9e2e0', glit: '#f2d6a2' },
  sang: { troi: ['#2f6fae', '#77b4d8', '#f3d9a4', '#ffcf8a'], sun: [250, 170, '#fff1c0', .9], may: ['#c98a6a', '#ffe0b8', '#fff6e4'], nui: ['#b3bfc4', '#6f8f86', '#38584a'], nuoc: ['#e9d3a0', '#6fa39a', '#1f4c58'], song: '#fff3cf', glit: '#ffe9a8' },
  chieu:{ troi: ['#3a2450', '#a64a4a', '#f08a3c', '#ffd27a'], sun: [760, 60, '#ffe1a0', 1], may: ['#4a2440', '#b8513f', '#ffb35c'], nui: ['#b8735f', '#6e3f48', '#34222f'], nuoc: ['#ffb45c', '#8a4a4a', '#2a1c34'], song: '#ffd9a0', glit: '#ffe08a' },
  lua:  { troi: ['#0e0a18', '#3a1220', '#a0301c', '#ff8a2a'], sun: [540, 20, '#ff9a3c', .8], may: ['#140a12', '#4a141c', '#c2481e'], nui: ['#5e1e1c', '#341018', '#160910'], nuoc: ['#ff7a24', '#5a1a18', '#12081a'], song: '#ffae55', glit: '#ffc25a' },
  yen:  { troi: ['#1d3a5c', '#3f7f95', '#a9cfc0', '#f6dfae'], sun: [300, 80, '#fff0c4', .7], may: ['#35576a', '#8fb4b0', '#f1e6c8'], nui: ['#93b0ae', '#4f766f', '#25463f'], nuoc: ['#cfe0c0', '#3f7c7a', '#0f3440'], song: '#e8f6e4', glit: '#fff0b8' },
  nay:  { troi: ['#5b7fb8', '#c99bb0', '#ffc9a0', '#ffe6b8'], sun: [540, 30, '#fff3c8', 1], may: ['#8a6a96', '#f0b0a0', '#fff0dc'], nui: ['#c7a9b4', '#80708c', '#463c5a'], nuoc: ['#ffd9b0', '#9a7a98', '#2e2c4c'], song: '#fff2dc', glit: '#fff0b0' },
};

// ---------- may (sprite) ----------
const _spr = new Map();
function spr(id, w, h, ve) { let c = _spr.get(id); if (!c) { c = cv(w, h); ve(c.getContext('2d'), w, h); _spr.set(id, c); } return c; }
function mayCum(mood, seed) {
  const M = MOOD[mood];
  return spr('may2' + mood + seed, 900, 300, g => {
    const r = rng(seed * 97 + 3);
    // giu vet tron trong sprite: tran ra ngoai thi lo mep cat thang
    const bong = (x, y, rx, ry, col, a) => { x = clamp(x, rx, 900 - rx); g.save(); g.translate(x, y); g.scale(rx, ry); g.fillStyle = rg(g, 0, 0, 0, 1, [[0, rgba(col, a)], [.55, rgba(col, a * .72)], [1, rgba(col, 0)]]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); };
    for (let i = 0; i < 26; i++) { const u = r(); bong(120 + u * 660, 188 + (r() - .5) * 26, 70 + r() * 130, 16 + r() * 22, M.may[0], .55); }
    for (let i = 0; i < 60; i++) { const u = r(), cao = Math.pow(Math.sin(PI * u), 1.4) * (.3 + .7 * noise(u * 5, seed)+.35); bong(130 + u * 640, 178 - r() * 92 * Math.max(.2, cao), 30 + r() * 66, 16 + r() * 30, M.may[1], .5); }
    for (let i = 0; i < 40; i++) { const u = r(); bong(160 + u * 580, 165 - r() * 96 * Math.pow(Math.sin(PI * u), 1.2), 18 + r() * 44, 8 + r() * 17, M.may[2], .48); }
    for (let i = 0; i < 9; i++) bong(100 + r() * 700, 196 + r() * 40, 90 + r() * 150, 3 + r() * 6, M.may[1], .6);
  });
}
function troiS(g, C, mood, t) {
  const M = MOOD[mood], hy = C.hy;
  g.fillStyle = lg(g, 0, hy - 900, 0, hy + 10, M.troi); g.fillRect(-60, -200, W + 120, hy + 220);
  const [sx, sdy, sc, a] = M.sun, sX = sx - C.x * .03, sY = hy - sdy - 60;
  glow(g, sX, sY, 620, sc, .42 * a); glow(g, sX, sY, 190, sc, .65 * a); if (mood !== 'bao' && mood !== 'lua') E(g, sX, sY, 62, 62, rgba('#fff8e0', .9));
  for (let i = 0; i < 9; i++) {
    const c = mayCum(mood, i % 4), sp = 6 + (i % 3) * 5, w = 620 + H2(i, 2) * 620;
    const x = fr((H2(i, 1) * 2200 + t * sp - C.x * .05) / 2200) * 2200 - 560, y = hy - 860 + H2(i, 3) * 540 + (i % 2) * 60;
    g.globalAlpha = .55 + .4 * H2(i, 4); g.drawImage(c, x - w / 2, y - w * .17, w, w * .333); g.globalAlpha = 1;
  }
}

// ---------- nui da voi ----------
function nuiLop(mood, lop) {
  const M = MOOD[mood];
  return spr('nui' + mood + lop, 3000, 620, g => {
    const r = rng(lop * 53 + 11), base = 600, col = M.nui[lop];
    let x = -100;
    while (x < 3050) {
      const w = 110 + r() * (lop === 2 ? 260 : 200), h = (lop === 0 ? 170 : lop === 1 ? 230 : 180) * (.45 + r() * (r() < .25 ? 1.5 : .8));
      if (lop === 2 && x > 1150 && x < 1750) { x += w; continue; } // cua song thoang
      const pts = [[x - w * .25, base + 20]]; const n = 22;
      for (let i = 0; i <= n; i++) { const u = i / n, prof = Math.pow(Math.sin(PI * Math.min(.98, Math.max(.02, u))), .42); pts.push([x + u * w, base - h * prof + (noise(u * 9, lop * 7 + x) - .5) * h * .22 + (i % 2) * r() * 9]); }
      pts.push([x + w * 1.25, base + 20]);
      g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
      g.fillStyle = lg(g, x, base - h, x + w, base, [sang(col, .16), col, toi(col, .18)]); g.fill(); g.clip();
      for (let i = 0; i < w / 6; i++) { const vx = x + r() * w, vy = base - h + r() * h * .8; line(g, [[vx, vy], [vx + (r() - .5) * 14, vy + 20 + r() * 90]], 2 + r() * 5, rgba(r() < .5 ? sang(col, .3) : toi(col, .4), .28)); }
      for (let i = 0; i < w / 3.5; i++) { const u = r(), vx = x + u * w, top = base - h * Math.pow(Math.sin(PI * Math.min(.98, Math.max(.02, u))), .42); const vy = top + Math.pow(r(), 2.2) * h * .7; E(g, vx, vy + 3, 5 + r() * 11, 4 + r() * 7, rgba(toi(col, .28 + r() * .2), .75)); if (r() < .4) E(g, vx - 3, vy - 1, 4, 3, rgba(sang(col, .25), .5)); }
      g.restore();
      x += w * (.62 + r() * .5);
    }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(g, 0, base - 170, 0, base + 10, [rgba(M.troi[3], 0), rgba(M.troi[3], lop === 0 ? .7 : lop === 1 ? .42 : .14)]); g.fillRect(0, 0, 3000, 620);
  });
}
function nuiS(g, C, mood, lopMax = 2) {
  for (let l = 0; l <= lopMax; l++) {
    const px = [.04, .09, .17][l], k = [.62, .72, .86][l];
    g.drawImage(nuiLop(mood, l), 540 - 1500 * k - C.x * px, C.hy - 600 * k + [0, 4, 9][l], 3000 * k, 620 * k);
  }
}

// ---------- mat song ----------
function songS(g, C, mood, t, o = {}) {
  const M = MOOD[mood], hy = C.hy, dong = o.dong == null ? 40 : o.dong, dg = o.dong_manh || 1;
  g.fillStyle = lg(g, 0, hy, 0, H, [[0, M.nuoc[0]], [.14, M.nuoc[1]], [1, M.nuoc[2]]]); g.fillRect(-60, hy, W + 120, H - hy + 60);
  // bong nui
  g.save(); g.globalAlpha = .3; g.translate(0, 2 * hy); g.scale(1, -1); nuiS(g, C, mood); g.restore();
  g.fillStyle = lg(g, 0, hy, 0, hy + 170, [rgba(M.nuoc[0], .5), rgba(M.nuoc[0], 0)]); g.fillRect(-60, hy, W + 120, 170);
  const sunx = M.sun[0] - C.x * .03;
  for (let i = 0; i < 30; i++) {
    const d = 320 * Math.pow(1.13, i), s = C.f / d, y = hy + C.y * s; if (y > H + 120) continue;
    const span = 1700, x = fr((H2(i, 71) * span + dong * s * t * .7 - C.x * s * .9 + Math.sin(t * .5 + i) * 30) / span) * span - 310, rx = 190 + 300 * H2(i, 72), ry = Math.max(3, 26 * s * dg * (1 + .6 * H2(i, 73)));
    g.save(); g.translate(x, y + Math.sin(t * 1.4 + i * 2) * 8 * s); g.scale(rx, ry); const sang_ = i % 2; g.fillStyle = rg(g, 0, 0, 0, 1, [[0, rgba(sang_ ? M.nuoc[0] : M.nuoc[2], sang_ ? .3 : .42)], [1, rgba(sang_ ? M.nuoc[0] : M.nuoc[2], 0)]]); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore();
  }
  for (let i = 0; i < 17; i++) { const d = 300 * Math.pow(1.24, i), s = C.f / d, y = hy + C.y * s; if (y > H + 60) continue; const A = 22 * s * dg, pts = [], pha = t * (1.3 + (i % 3) * .35) + i * 2.1;
    for (let x = -60; x <= W + 60; x += 36) { const X = (x - 540) / s + C.x; pts.push([x, y + Math.sin(X / 260 + pha) * A + Math.sin(X / 97 - pha * 1.7) * A * .45]); }
    g.beginPath(); pts.forEach((p, j) => j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineTo(W + 60, y + 60 * s + 20); g.lineTo(-60, y + 60 * s + 20); g.closePath(); g.fillStyle = lg(g, 0, y - A, 0, y + 60 * s + 20, [rgba(M.nuoc[2], .22), rgba(M.nuoc[2], 0)]); g.fill();
    line(g, pts, clamp(7 * s, 1, 6), rgba(M.song, .13)); }
  for (let i = 0; i < 46; i++) { const u = H2(i, 75), y = hy + 8 + u * u * (H - hy), w = 20 + (y - hy) * .22, f = Math.sin(t * (2 + 3 * H2(i, 76)) + i * 4); if (f <= 0) continue; line(g, [[sunx + (H2(i, 77) - .5) * (80 + (y - hy) * .5) - w * f / 2, y], [sunx + (H2(i, 77) - .5) * (80 + (y - hy) * .5) + w * f / 2, y]], 2 + (y - hy) * .006, rgba(M.glit, .62 * f * M.sun[3])); }
  g.lineCap = 'round';
  for (let i = 0; i < 74; i++) {
    const d = 260 * Math.pow(1.066, i), Z = C.z + d, s = C.f / d, y = hy + C.y * s; if (y > H + 40) continue;
    const cell = 210 + d * .035, half = 640 / s + cell, drift = dong * t * (1 + (i % 5) * .08);
    const i0 = Math.floor((C.x - half - drift) / cell), i1 = Math.ceil((C.x + half - drift) / cell);
    for (let j = i0; j <= i1; j++) {
      const h = H2(j, i), h2 = H2(j + 91, i), X = j * cell + drift + h * cell * .8, sx = 540 + (X - C.x) * s;
      const bob = Math.sin(t * (1.6 + h2 * 1.8) + h * 20), wd = (40 + h2 * 130) * s * (1 + .15 * bob) * dg, yy = y + bob * 7 * s * dg + (h2 - .5) * 30 * s;
      const gl = Math.abs(sx - sunx) < 60 + (y - hy) * .28;
      const lw = clamp((4 + h * 8) * s * dg, 1, 12);
      if (h2 > .16) { g.strokeStyle = rgba(gl && h > .35 ? M.glit : M.song, (gl ? .8 : .26) * (.45 + .55 * Math.abs(bob))); g.lineWidth = lw * (gl ? 1 : .7); g.beginPath(); g.moveTo(sx - wd / 2, yy); g.quadraticCurveTo(sx, yy - wd * .13, sx + wd / 2, yy); g.stroke(); }
      g.strokeStyle = rgba(M.nuoc[2], .42); g.lineWidth = lw; g.beginPath(); g.moveTo(sx - wd / 2, yy + lw * 1.2); g.quadraticCurveTo(sx, yy + wd * .06, sx + wd / 2, yy + lw * 1.2); g.stroke();
    }
  }
}
function canhSong(g, C, mood, t, o = {}) { troiS(g, C, mood, t); nuiS(g, C, mood); songS(g, C, mood, t, o); }

// bot song quanh mot vat (toa do man hinh)
function botNuoc(g, x, y, w, s, t, seed = 1, a = 1) {
  for (let i = 0; i < Math.max(8, w / 22); i++) {
    const h = H2(seed, i), h2 = H2(seed + 5, i), px = x - w / 2 + (i + h) / Math.max(8, w / 22) * w, b = Math.sin(t * (4 + h2 * 4) + h * 30);
    E(g, px, y + (h2 - .5) * 12 * s + b * 3 * s, (10 + h * 26) * s * (1 + .2 * b), (4 + h2 * 9) * s * (1 + .2 * b), rgba('#f3f7f2', a * (.4 + .45 * h2)));
  }
}
// cot nuoc ban: k = tuoi (giay)
function toeNuoc(g, x, y, k, s, seed = 1, col = '#eef6f4') {
  if (k < 0 || k > 1.3) return;
  const a = clamp(1.25 - k, 0, 1), sp = puff('#e6f2f0');
  // cot nuoc trung tam: cac tia nhon
  g.save(); g.lineCap = 'round';
  const len = Math.sin(PI * clamp(k * 1.25, 0, 1));
  for (let i = 0; i < 22; i++) {
    const h = H2(seed + 9, i), u = (i + .5) / 22 - .5, bx = x + u * 300 * s, H_ = (150 + 420 * h) * s * len * (1 - Math.abs(u) * 1.2), nga = u * (260 + 300 * k) * s, w = (20 + 30 * H2(seed + 4, i)) * s;
    if (H_ < 4) continue;
    g.fillStyle = lg(g, bx, y, bx + nga, y - H_, [rgba('#f4fbfa', a * .9), rgba('#cfe6e6', a * .55)]);
    g.beginPath(); g.moveTo(bx - w / 2, y); g.quadraticCurveTo(bx + nga * .25 - w * .3, y - H_ * .8, bx + nga, y - H_); g.quadraticCurveTo(bx + nga * .45 + w * .3, y - H_ * .7, bx + w / 2, y); g.closePath(); g.fill();
  }
  for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 - .5, r = (70 + 50 * H2(seed, i + 7)) * s * (.7 + k); g.globalAlpha = a * .85; g.drawImage(sp, x + u * 380 * s * (.5 + k) - r, y - r * .9, r * 2, r * 1.3); }
  g.globalAlpha = 1;
  for (let i = 0; i < 70; i++) {
    const h = H2(seed, i), h2 = H2(seed + 1, i), vx = (h - .5) * 700, vy = 340 + h2 * 700, px = x + vx * k * s, py = y - (vy * k - 850 * k * k) * s;
    if (py > y + 8) continue;
    const r = (3 + 9 * H2(seed + 2, i)) * s * (1 - k * .4);
    E(g, px, py, r * .65, r * (1.2 + Math.abs(vy - 1700 * k) / 500), rgba(col, a * .92), Math.atan2(vx, -(vy - 1700 * k) + .01) );
  }
  g.strokeStyle = rgba(col, a * .6); g.lineWidth = 7 * s; g.beginPath(); g.ellipse(x, y, (90 + 500 * k) * s, (20 + 86 * k) * s, 0, 0, TAU); g.stroke();
  g.restore();
}
// ---------- khoi, lua, tan lua ----------
function puff(col) { return spr('puff' + col, 160, 160, g => { const r = rng(9); for (let i = 0; i < 16; i++) { const x = 80 + (r() - .5) * 70, y = 80 + (r() - .5) * 70, rr = 22 + r() * 30; g.fillStyle = rg(g, x, y, 0, rr, [rgba(col, .55), rgba(col, 0)]); g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill(); } }); }
function khoiCot(g, x, y, s, t, o = {}) {
  const n = o.n || 14, cao = o.cao || 900, col = o.col || '#24181c', a = o.a == null ? .8 : o.a, gio = o.gio == null ? 260 : o.gio, sp = puff(col);
  for (let i = 0; i < n; i++) {
    const k = fr(t * (o.v || .16) + i / n + H2(o.seed || 1, i) * .06), r = (70 + 330 * Math.pow(k, .8)) * s;
    const px = x + (gio * k * k + Math.sin(k * 7 + i) * 40 * k) * s, py = y - cao * k * s;
    g.globalAlpha = a * Math.min(1, k * 7) * (1 - k); g.drawImage(sp, px - r, py - r, 2 * r, 2 * r);
  }
  g.globalAlpha = 1;
}
function luaLuoi(g, x, y, w, h, t, seed, col) {
  const n = 9, trai = [], phai = [], sw = Math.sin(t * 4.1 + seed) * .12;
  const c = h * (.72 + .28 * noise(t * 3.2, seed));
  for (let i = 0; i <= n; i++) { const u = i / n, rong = w * .56 * Math.pow(Math.sin(PI * (.16 + .84 * u)), 1.1) * (1 - u * .35), lech = (noise(u * 3.6 - t * 5.5, seed + 1) - .5) * w * .7 * u + sw * w * u * 2.2;
    const gon = (noise(u * 7 - t * 9, seed + 4) - .5) * w * .34 * Math.sin(PI * u), gon2 = (noise(u * 7 - t * 9, seed + 8) - .5) * w * .34 * Math.sin(PI * u);
    trai.push([x + lech - rong - gon, y - u * c]); phai.push([x + lech + rong + gon2, y - u * c]); }
  g.fillStyle = Array.isArray(col) ? lg(g, 0, y, 0, y - c, col) : col; g.beginPath(); g.moveTo(trai[0][0], trai[0][1]); for (const p of trai) g.lineTo(p[0], p[1]); for (let i = n; i >= 0; i--) g.lineTo(phai[i][0], phai[i][1]); g.quadraticCurveTo(x, y + w * .24, trai[0][0], trai[0][1]); g.fill();
  if (noise(t * 6, seed + 12) > .5) { const q = fr(t * 2.2 + seed * .37); E(g, x + sw * w * 2 + (H2(seed, 3) - .5) * w * .6, y - c * (1.02 + q * .35), w * .1 * (1 - q), w * .2 * (1 - q), Array.isArray(col) ? col[1] : col); }
}
function dongLua(g, x, y, w, h, t, seed = 1, a = 1) {
  if (a <= 0) return;
  glow(g, x, y - h * .35, Math.max(w, h) * 1.1, '#ff7a1a', .5 * a);
  g.save(); g.globalAlpha = a;
  const n = Math.max(4, Math.round(w / h * 7));
  for (const [kw, kh, col, off, che] of [[1.05, 1, ['rgba(214,52,8,.85)', 'rgba(168,30,8,.62)', 'rgba(90,12,8,.12)'], 0, 'source-over'], [.8, .82, ['rgba(255,140,20,.9)', 'rgba(238,78,10,.74)', 'rgba(190,36,8,.18)'], 17, 'source-over'], [.54, .58, ['rgba(255,214,90,.9)', 'rgba(255,150,28,.74)', 'rgba(244,92,14,.12)'], 31, 'lighter'], [.3, .34, ['rgba(255,250,214,.95)', 'rgba(255,212,100,.66)', 'rgba(255,170,40,.05)'], 47, 'lighter']]) {
    g.globalCompositeOperation = che;
    for (let i = 0; i < n; i++) { const u = (i + .5) / n + (H2(seed + off, i + 2) - .5) / n, hh = h * kh * (.4 + .85 * H2(seed + off, i)) * (.5 + .5 * Math.sin(PI * u)); luaLuoi(g, x - w / 2 + u * w, y + H2(seed, i + 3) * 8, w / n * 2.3 * kw, hh, t, seed * 7 + i + off, col); } }
  g.restore();
  g.save(); g.translate(x, y - h * .04); g.scale(1, .3); glow(g, 0, 0, w * .62, '#ffe0a0', .55 * a); g.restore();
  if (h > 150) { const sp = puff('#1c0e0c'); for (let i = 0; i < 4; i++) { const k = fr(t * .45 + i / 4 + H2(seed, i + 80)), r = w * (.14 + .22 * k); g.globalAlpha = .55 * a * Math.sin(PI * k); g.drawImage(sp, x + (H2(seed, i + 81) - .5) * w * .6 + k * 50 - r, y - h * (.85 + .7 * k) - r, 2 * r, 2 * r); } g.globalAlpha = 1; }
  for (let i = 0; i < 16; i++) { const k = fr(t * (.5 + .5 * H2(seed, i + 40)) + H2(seed, i + 50)); const px = x + (H2(seed, i + 60) - .5) * w + Math.sin(k * 9 + i) * 30 + k * 60, py = y - k * h * 2.1; E(g, px, py, 4 * (1 - k) + 1, 6 * (1 - k) + 1, rgba('#ffcf5a', a * (1 - k))); }
}
function tanLuaKhung(g, t, n = 90, a = 1) { for (let i = 0; i < n; i++) { const k = fr(t * (.12 + .2 * H2(i, 7)) + H2(i, 8)), x = fr(H2(i, 9) + t * .03 + Math.sin(k * 6 + i) * .02) * 1180 - 50, y = 1900 - k * 1900; const r = 2 + 5 * H2(i, 10); E(g, x, y, r * .7, r, rgba(i % 3 ? '#ffb23c' : '#fff0b0', a * Math.sin(PI * k))); } }

// ---------- mua, chop ----------
function muaRoi(g, t, a = 1, n = 210) { g.lineCap = 'round'; for (let i = 0; i < n; i++) { const h = H2(i, 21), k = fr(t * (1.5 + h) + H2(i, 22)), x = H2(i, 23) * 1400 - 100 - k * 220, y = k * 2100 - 120; line(g, [[x, y], [x - 9 - h * 5, y + 62 + h * 40]], 1.5 + h * 1.6, rgba('#d5e2ee', a * (.18 + .25 * h))); } }
function rungMay(t, t0, manh = 34) { const a = t - t0; if (a < 0 || a > .7) return [0, 0]; const k = manh * Math.exp(-a * 6); return [Math.sin(a * 71) * k, Math.cos(a * 57) * k * .8]; }

// ---------- go ----------
function manhGo(g, x, y, k, s, seed, n = 18) {
  if (k < 0 || k > 1.6) return;
  for (let i = 0; i < n; i++) {
    const h = H2(seed, i), h2 = H2(seed + 1, i), vx = (h - .5) * 1100, vy = 200 + h2 * 800, px = x + vx * k * s, py = y - (vy * k - 800 * k * k) * s;
    g.save(); g.translate(px, py); g.rotate(h * 6 + k * (h2 - .5) * 16); const L = (30 + 80 * H2(seed + 2, i)) * s, w = (7 + 9 * h) * s;
    P(g, [[-L / 2, -w / 2], [L * .2, -w * .7], [L / 2, 0], [L * .1, w / 2], [-L / 2, w * .3]], i % 2 ? '#a5683a' : '#5f3620'); line(g, [[-L * .35, 0], [L * .3, -w * .1]], Math.max(1, w * .22), '#d7a06a'); g.restore();
  }
}

// ---------- ten ----------
function muiTenBay(g, x, y, ang, L, fire, t, seed) {
  g.save(); g.translate(x, y); g.rotate(ang);
  line(g, [[-L, 0], [0, 0]], Math.max(3, L * .065), '#160c08'); line(g, [[-L, 0], [-L * .05, 0]], Math.max(1, L * .022), '#c49a68');
  P(g, [[L * .16, 0], [-L * .04, -L * .07], [-L * .04, L * .07]], '#cfd4da');
  P(g, [[-L, 0], [-L * 1.12, -L * .1], [-L * .84, 0], [-L * 1.12, L * .1]], '#b4573a');
  if (fire) { glow(g, 0, 0, L * .42, '#ff8a1e', .75); const f = Math.sin(t * 34 + seed) * L * .05; P(g, [[L * .14, 0], [0, -L * .09], [-L * .55 - f, f * .4], [0, L * .09]], '#ff6a14'); P(g, [[L * .1, 0], [0, -L * .05], [-L * .28 + f, 0], [0, L * .05]], '#ffe27a'); }
  g.restore();
}
// mot loat ten bay vong cung tu vung A sang vung B; a = [x, y, rong, cao]
function loatTen(g, t, t0, o) {
  const n = o.n || 40, dai = o.dai || 1.3;
  for (let i = 0; i < n; i++) {
    const k = (t - t0 - H2(i, 31) * (o.gian || .8)) / (dai * (.85 + .3 * H2(i, 32))); if (k < 0 || k > 1) continue;
    const x0 = o.a[0] + H2(i, 33) * o.a[2], y0 = o.a[1] + H2(i, 34) * o.a[3], x1 = o.b[0] + H2(i, 35) * o.b[2], y1 = o.b[1] + H2(i, 36) * o.b[3], cao = (o.vong || 520) * (.7 + .6 * H2(i, 37));
    const at_ = u => [lerp(x0, x1, u), lerp(y0, y1, u) - cao * 4 * u * (1 - u)];
    const p = at_(k), q = at_(Math.min(1, k + .02)), pr = at_(Math.max(0, k - .09));
    if (o.lua) { const xa = at_(Math.max(0, k - .2)), mid = at_(Math.max(0, k - .1)); line(g, [xa, mid], 3, rgba('#ff7a1a', .22)); line(g, [mid, p], 6, rgba('#ffa030', .5)); } else line(g, [pr, p], 3, rgba('#e8e4da', .18));
    muiTenBay(g, p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0] + 1e-4), o.L || 62, o.lua, t, i);
  }
}

// ---------- co ----------
function laCo(g, x, y, w, h, t, seed, col, vien = '#f2d34a', dir = 1) {
  const n = 9, tren = [], duoi = [];
  for (let i = 0; i <= n; i++) { const u = i / n, sh = Math.sin(t * 6.5 - u * 5 + seed) * h * .16 * u; tren.push([x + dir * u * w, y + sh + u * u * h * .06]); duoi.push([x + dir * u * w, y + h * (1 - u * .35) + sh]); }
  const pts = [...tren, [x + dir * w * .84, y + h * .42 + Math.sin(t * 6.5 - 4.2 + seed) * h * .14], ...duoi.reverse()];
  P(g, pts, col); g.lineJoin = 'round'; St(g, Math.max(2, h * .07), vien);
  for (let i = 2; i < n; i += 2) line(g, [tren[i], duoi[n - i]], h * .12, rgba('#000000', .12 + .1 * Math.sin(t * 6.5 - i + seed)));
}

// ---------- linh ----------
// phe: { ao (null = coi tran), ao2, quan, da, giap, mu: 'khan'|'khanDo'|'sat'|'chop', vay (mau ta ao), that }. Them phe: TR.PHE.ten = {...}
const PHE = {
  ta:       { ao: '#b83a24', ao2: '#8c2718', quan: '#43281f', da: '#d99b6b', giap: '#6d2a1c', mu: 'khan', that: '#f0c24a' },
  taTran:   { ao: null, quan: '#8c2f20', da: '#cf8f60', mu: 'khan', khien: true },
  giacLuc:  { ao: '#5f6b3d', ao2: '#454f2a', quan: '#2c2a22', da: '#e0a877', giap: '#8a7a4a', mu: 'sat', vayCa: true },
  giacCham: { ao: '#2f5c9c', ao2: '#1f3f70', quan: '#222838', da: '#dca272', giap: '#3c414e', mu: 'chop', muCol: '#2c4a7c', vay: '#e6ddc8', vayCa: true },
  dan:      { ao: null, quan: '#4a3326', da: '#c9854f', mu: 'khanDo', khan: '#d93a28' },
};
// moi nguoi mot khac (o.seed): da, ao dam nhat, rau
function _khac(c, seed) {
  const k = H2(seed, 201), k2 = H2(seed, 202);
  const da = mix(c.da, k < .5 ? '#a5603c' : '#f2c092', Math.abs(k - .5) * .7), ao = c.ao && mix(c.ao, k2 < .5 ? '#2a1638' : '#ffd8a0', Math.abs(k2 - .5) * .42);
  return Object.assign({}, c, { da, ao, ao2: c.ao2 && ao && mix(c.ao2, k2 < .5 ? '#2a1638' : '#ffd8a0', Math.abs(k2 - .5) * .42), quan: mix(c.quan, '#8a6a50', H2(seed, 203) * .3) });
}
const VIEN = '#1c0f12';
function khuc(g, pts, w, col, vw) { line(g, pts, w + vw * 2, VIEN); line(g, pts, w, col); }
// chi thon: rong o goc, nho o ngon, co khoi sang toi
function chi(g, a, b, c, wa, wb, wc, col, vw) {
  const doan = (p, q, w0, w1) => { const an = Math.atan2(q[1] - p[1], q[0] - p[0]), sn = Math.sin(an), cs = Math.cos(an);
    g.beginPath(); g.moveTo(p[0] - sn * w0 / 2, p[1] + cs * w0 / 2); g.lineTo(q[0] - sn * w1 / 2, q[1] + cs * w1 / 2); g.arc(q[0], q[1], w1 / 2, an + PI / 2, an - PI / 2, true); g.lineTo(p[0] + sn * w0 / 2, p[1] - cs * w0 / 2); g.arc(p[0], p[1], w0 / 2, an - PI / 2, an + PI / 2, true); g.closePath(); };
  g.strokeStyle = VIEN; g.lineWidth = vw * 2; g.lineJoin = 'round';
  doan(a, b, wa, wb); g.stroke(); doan(b, c, wb, wc); g.stroke();
  g.fillStyle = col; doan(a, b, wa, wb); g.fill(); doan(b, c, wb, wc); g.fill();
  if (wa > 8) { line(g, [[a[0] + wa * .16, a[1] - wa * .1], [b[0] + wb * .16, b[1] - wb * .1], [c[0] + wc * .14, c[1] - wc * .08]], wc * .24, rgba('#ffe6c8', .22)); line(g, [[a[0] - wa * .2, a[1] + wa * .12], [b[0] - wb * .2, b[1] + wb * .12]], wb * .24, rgba('#1a0808', .2)); }
}
// linh. (x,y): chan; h: chieu cao. o: { phe (ten hoac doi tuong), kieu: dung|di|cheo|dam|chem|thu|reo|nga|vo|cung|quy, ph (pha), dir, vk: 'giao'|'kiem'|'riu'|'vo'|'cung'|null, khien, seed, rot, mat: 'rau' }
function linh(g, x, y, h, o = {}) {
  const c0 = typeof o.phe === 'object' ? o.phe : PHE[o.phe || 'ta']; if (!c0) throw new Error(`khong co phe '${o.phe}' (co: ${Object.keys(PHE).join(', ')}; them: TR.PHE.ten = {...})`);
  const c = o.seed == null ? c0 : _khac(c0, o.seed), rau = o.mat === 'rau' || (o.seed != null && H2(o.seed, 204) > .8), d = o.dir || 1, kieu = o.kieu || 'dung', ph = o.ph || 0, vw = Math.max(1, h * .016);
  g.save(); g.translate(x, y); g.scale(d, 1); if (o.rot) { g.translate(0, -h * .4); g.rotate(o.rot); g.translate(0, h * .4); }
  const da = c.da, ao = c.ao || da;
  let lean = 0, hongY = -h * .3, chanT = [-h * .15, 0], chanP = [h * .14, 0], tay1, tay2, vk = o.vk === undefined ? 'giao' : o.vk, gocVk = -PI / 2, vkAt = null, mieng = false;
  const s = Math.sin(ph), tt = kieu === 'cuoi' ? { giu: 'dung', dam: 'dam', chem: 'chem', cung: 'cung', reo: 'reo' }[o.tu || 'giu'] : kieu;
  if (tt === 'di') { const b = Math.cos(ph); hongY = -h * (.3 + .012 * Math.abs(b)); chanT = [-h * .02 - h * .16 * s, -Math.max(0, b) * h * .08]; chanP = [h * .02 + h * .16 * s, -Math.max(0, -b) * h * .08]; lean = .1; tay1 = [-h * .2 + h * .08 * s, -h * .34]; tay2 = [h * .2, -h * .42]; vkAt = tay2; gocVk = -PI / 2 + .22; }
  else if (tt === 'thu') { lean = .2; hongY = -h * .25; chanT = [-h * .24, 0]; chanP = [h * .22, 0]; tay1 = [h * .24, -h * .42 + s * h * .012]; tay2 = [-h * .08, -h * .5]; vkAt = tay2; gocVk = -.35; vk = o.vk === undefined ? 'kiem' : vk; }
  else if (tt === 'dung') { tay1 = [-h * .2, -h * .34]; tay2 = [h * .22, -h * .42]; vkAt = tay2; gocVk = -PI / 2 + .08 * s; }
  else if (tt === 'cheo') { lean = .25 + .2 * s; hongY = -h * .22; chanT = [-h * .2, 0]; chanP = [h * .2, -h * .02]; tay1 = [h * (.18 + .16 * s), -h * .36]; tay2 = [h * (.3 + .16 * s), -h * .46]; vk = 'mai'; }
  else if (tt === 'dam') { const k = Math.max(0, s); lean = .18 + .2 * k; chanT = [-h * .26, 0]; chanP = [h * .24, 0]; tay1 = [h * (.0 + .2 * k), -h * .45]; tay2 = [h * (.24 + .24 * k), -h * .48]; vkAt = tay2; gocVk = -.08 + .05 * s; mieng = k > .2; }
  else if (tt === 'chem') { const k = .5 + .5 * s; lean = lerp(.3, -.12, k); chanT = [-h * .22, 0]; chanP = [h * .2, 0]; tay2 = [lerp(h * .36, -h * .02, k), lerp(-h * .36, -h * .9, k)]; tay1 = [-h * .2, -h * .36]; vkAt = tay2; gocVk = lerp(.35, -2.1, k); vk = o.vk === undefined ? 'kiem' : vk; mieng = true; }
  else if (tt === 'reo') { const k = Math.abs(s); hongY = -h * (.3 + .05 * k); tay1 = [-h * .28, -h * (.74 + .1 * k)]; tay2 = [h * .28, -h * (.8 + .1 * k)]; vkAt = tay2; gocVk = -PI / 2 + .3 * s; mieng = true; }
  else if (tt === 'nga') { tay1 = [-h * (.34 + .05 * s), -h * (.7 - .1 * s)]; tay2 = [h * (.36 - .05 * s), -h * (.64 + .12 * s)]; chanT = [-h * .24, -h * .1 * (1 + s)]; chanP = [h * .28, -h * .05]; vk = null; mieng = true; }
  else if (tt === 'vo') { const k = o.k == null ? .5 + .5 * s : o.k; lean = lerp(.42, -.18, k); chanT = [-h * .2, 0]; chanP = [h * .2, 0]; const vo = Math.sin(PI * k) * h * .36; tay1 = [lerp(h * .26, -h * .08, k) + vo, lerp(-h * .34, -h * .92, k)]; tay2 = [lerp(h * .36, h * .02, k) + vo, lerp(-h * .36, -h * .97, k)]; vk = 'vo'; vkAt = tay2; gocVk = lerp(.5, -2.0, k); mieng = k < .35; }
  else if (tt === 'cung') { lean = -.08; chanT = [-h * .2, 0]; chanP = [h * .18, 0]; tay2 = [h * .34, -h * .66]; tay1 = [h * (.06 - .1 * (o.keo == null ? .8 : o.keo)), -h * .63]; vk = 'cung'; vkAt = tay2; }
  else if (tt === 'quy') { hongY = -h * .2; chanT = [-h * .24, 0]; chanP = [h * .12, 0]; lean = .16; tay1 = [-h * .1, -h * .24]; tay2 = [-h * .02, -h * .22]; vk = null; }
  if (kieu === 'cuoi') { hongY = -h * .3; chanP = [h * .1, -h * .06]; lean = o.tu === 'dam' ? .3 : o.tu === 'cung' ? -.05 : .1; if (o.vk !== undefined) vk = o.vk; }
  const hong = [0, hongY], vai = [hong[0] + Math.sin(lean) * h * .32, hong[1] - Math.cos(lean) * h * .32], dau = [vai[0] + Math.sin(lean) * h * .19, vai[1] - Math.cos(lean) * h * .2];
  const vaiT = [vai[0] - h * .09, vai[1] + h * .04], vaiP = [vai[0] + h * .09, vai[1] + h * .04];
  const khuyu = (a, b, ben) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, sag = Math.sqrt(Math.max(0, (h * .17) ** 2 - (L / 2) ** 2)); return [mx - dy / L * sag * ben, my + dx / L * sag * ben]; };
  const tayVe = (v, t2) => { const e = khuyu(v, t2, 1); chi(g, v, e, t2, h * .11, h * .08, h * .058, da, vw);
    if (c.ao2) { const m = [lerp(v[0], e[0], .72), lerp(v[1], e[1], .72)]; khuc(g, [v, m], h * .106, c.ao2, vw); line(g, [[m[0] - (e[1] - v[1]) * .25, m[1] + (e[0] - v[0]) * .25], [m[0] + (e[1] - v[1]) * .25, m[1] - (e[0] - v[0]) * .25]], h * .014, rgba('#000000', .3)); const c1 = [lerp(e[0], t2[0], .45), lerp(e[1], t2[1], .45)], c2 = [lerp(e[0], t2[0], .75), lerp(e[1], t2[1], .75)]; line(g, [c1, c2], h * .068, '#3a2418'); }
    E(g, t2[0], t2[1], h * .048, h * .046, VIEN); E(g, t2[0], t2[1], h * .037, h * .035, da); if (h > 150) for (let i = 0; i < 3; i++) line(g, [[t2[0] - h * .018 + i * h * .016, t2[1] + h * .004], [t2[0] - h * .014 + i * h * .016, t2[1] + h * .028]], Math.max(1, h * .005), rgba('#4a1c10', .55)); };
  // tay sau
  tayVe(vaiT, tay1);
  // chan
  for (const [ch, ben] of kieu === 'cuoi' ? [[chanP, 1]] : [[chanT, -1], [chanP, 1]]) {
    const g0 = [hong[0] + ben * h * .065, hong[1]], goi = kieu === 'cuoi' ? [h * .2, -h * .22] : kieu === 'quy' && ben < 0 ? [h * .02, -h * .02] : [(g0[0] + ch[0]) / 2 + h * .045, (g0[1] + ch[1]) / 2], mat = [ch[0], ch[1] - h * .035];
    chi(g, g0, goi, mat, h * .135, h * .098, h * .07, c.ao ? c.quan : da, vw);
    const m1 = [lerp(goi[0], mat[0], .42), lerp(goi[1], mat[1], .42)], m2 = [lerp(goi[0], mat[0], .9), lerp(goi[1], mat[1], .9)];
    if (c.ao) { khuc(g, [m1, m2], h * .074, '#33211a', vw * .7); for (const q of [.2, .55, .85]) line(g, [[lerp(m1[0], m2[0], q) - h * .035, lerp(m1[1], m2[1], q) - h * .006], [lerp(m1[0], m2[0], q) + h * .035, lerp(m1[1], m2[1], q) + h * .012]], h * .012, '#8a6a44'); }
    else line(g, [m1, m2], h * .06, da);
    g.beginPath(); g.moveTo(ch[0] - h * .04, ch[1] - h * .045); g.quadraticCurveTo(ch[0] + h * .1, ch[1] - h * .04, ch[0] + h * .1, ch[1]); g.lineTo(ch[0] - h * .045, ch[1]); g.closePath(); g.fillStyle = c.ao ? '#2a1a16' : da; g.fill(); g.strokeStyle = VIEN; g.lineWidth = vw * 1.6; g.stroke();
  }
  // than
  const ux = vai[0] - hong[0], uy = vai[1] - hong[1];
  const thanDuong = () => { g.beginPath(); g.moveTo(vai[0] - h * .125, vai[1] + h * .02); g.quadraticCurveTo(vai[0], vai[1] - h * .05, vai[0] + h * .125, vai[1] + h * .02); g.quadraticCurveTo(hong[0] + ux * .45 + h * .14, hong[1] + uy * .45, hong[0] + h * .11, hong[1] + h * .05); g.quadraticCurveTo(hong[0], hong[1] + h * .08, hong[0] - h * .11, hong[1] + h * .05); g.quadraticCurveTo(hong[0] + ux * .45 - h * .13, hong[1] + uy * .45, vai[0] - h * .125, vai[1] + h * .02); g.closePath(); };
  // co
  chi(g, vai, [(vai[0] + dau[0]) / 2, (vai[1] + dau[1]) / 2], [lerp(vai[0], dau[0], .8), lerp(vai[1], dau[1], .8)], h * .09, h * .08, h * .08, da, vw);
  thanDuong(); g.lineJoin = 'round'; g.strokeStyle = VIEN; g.lineWidth = vw * 2; g.stroke(); g.fillStyle = ao; g.fill();
  g.save(); thanDuong(); g.clip();
  g.fillStyle = lg(g, vai[0] - h * .14, 0, vai[0] + h * .14, 0, [rgba('#000000', .32), rgba('#000000', 0), rgba('#ffd8b0', .16)]); g.fillRect(vai[0] - h * .4, vai[1] - h * .1, h * .8, h * .5);
  if (c.ao) {
    if (c.vayCa) { for (let r = 0; r < 5; r++) for (let i = -3; i <= 3; i++) { const u = (r + .4) / 5, cx = lerp(vai[0], hong[0], u) + (i + (r % 2) * .5) * h * .044, cy = lerp(vai[1], hong[1], u); E(g, cx, cy + h * .032, h * .023, h * .028, toi(c.giap, .45)); E(g, cx, cy + h * .024, h * .02, h * .024, (r + i) & 1 ? c.giap : toi(c.giap, .15)); if (h > 200) E(g, cx, cy + h * .016, h * .005, h * .005, sang(c.giap, .5)); } }
    else { line(g, [[vai[0] - h * .07, vai[1]], [vai[0] + h * .07, lerp(vai[1], hong[1], .75)]], h * .022, c.ao2); line(g, [[vai[0] + h * .07, vai[1]], [vai[0] + h * .02, lerp(vai[1], hong[1], .3)]], h * .022, c.ao2); if (h > 150) for (let i = 0; i < 3; i++) curve(g, hong[0] - h * .08 + i * h * .07, hong[1], hong[0] - h * .06 + i * h * .06, hong[1] - h * .1, vai[0] - h * .08 + i * h * .08, vai[1] + h * .15, h * .008, rgba('#000000', .22)); }
  } else {
    // co nguc, bung
    const mx = lerp(vai[0], hong[0], .3), my = lerp(vai[1], hong[1], .3);
    for (const d2 of [-1, 1]) { g.strokeStyle = rgba('#7a3418', .55); g.lineWidth = h * .011; g.beginPath(); g.ellipse(mx + d2 * h * .05, my - h * .012, h * .052, h * .036, d2 * .15, .25, PI - .25); g.stroke(); }
    line(g, [[mx, my], [lerp(vai[0], hong[0], .78), lerp(vai[1], hong[1], .78)]], h * .008, rgba('#7a3418', .45));
    for (const u of [.52, .68]) line(g, [[lerp(vai[0], hong[0], u) - h * .04, lerp(vai[1], hong[1], u)], [lerp(vai[0], hong[0], u) + h * .04, lerp(vai[1], hong[1], u)]], h * .007, rgba('#7a3418', .35));
  }
  g.restore();
  const eo = c.that || (c.ao ? '#2a1a16' : '#8c2f20');
  if (c.ao) { // ta ao va that lung
    P(g, [[hong[0] - h * .115, hong[1]], [hong[0] + h * .115, hong[1]], [hong[0] + h * .15, hong[1] + h * .13], [hong[0] + h * .03, hong[1] + h * .11], [hong[0], hong[1] + h * .14], [hong[0] - h * .03, hong[1] + h * .11], [hong[0] - h * .15, hong[1] + h * .13]], c.vay || c.ao2); St(g, vw * 1.6, VIEN);
    line(g, [[hong[0] - h * .11, hong[1] - h * .006], [hong[0] + h * .11, hong[1] - h * .006]], h * .052, eo); line(g, [[hong[0] + h * .04, hong[1]], [hong[0] + h * .06 + s * h * .012, hong[1] + h * .11]], h * .028, eo);
  } else {
    P(g, [[hong[0] - h * .115, hong[1] - h * .01], [hong[0] + h * .115, hong[1] - h * .01], [hong[0] + h * .1, hong[1] + h * .1], [hong[0] - h * .1, hong[1] + h * .1]], c.quan); St(g, vw * 1.6, VIEN);
    line(g, [[hong[0] - h * .11, hong[1] - h * .008], [hong[0] + h * .11, hong[1] - h * .008]], h * .046, eo);
    if (!c.ao && c.mu === 'khan') { P(g, [[hong[0] - h * .035, hong[1] + h * .01], [hong[0] + h * .05, hong[1] + h * .01], [hong[0] + h * .035 + s * h * .012, hong[1] + h * .19], [hong[0] - h * .025 + s * h * .012, hong[1] + h * .17]], c.quan); St(g, vw * 1.4, VIEN); }
  }
  // dau
  const r = h * .15;
  E(g, dau[0], dau[1], r * .97 + vw, r * 1.02 + vw, VIEN); E(g, dau[0], dau[1], r * .97, r * 1.02, da); E(g, dau[0] - r * .25, dau[1] + r * .2, r * .62, r * .7, rgba('#8a3a2a', .12)); E(g, dau[0] + r * .5, dau[1] + r * .34, r * .2, r * .13, rgba('#e0604a', .28));
  E(g, dau[0] - r * .72, dau[1] + r * .12, r * .19 + vw * .7, r * .25 + vw * .7, VIEN); E(g, dau[0] - r * .72, dau[1] + r * .12, r * .19, r * .25, da); E(g, dau[0] - r * .7, dau[1] + r * .13, r * .07, r * .12, rgba('#8a3a2a', .5));
  if (h > 120) curve(g, dau[0] + r * .62, dau[1] + r * .02, dau[0] + r * .86, dau[1] + r * .24, dau[0] + r * .66, dau[1] + r * .29, Math.max(1, r * .07), rgba('#6a2a1a', .8));
  const ex = dau[0] + r * .28;
  if (h > 46) {
    for (const k of [0, 1]) { const mx = ex + k * r * .48; if (h > 200) { E(g, mx, dau[1] + r * .04, r * .15, r * .13, '#fbf4ea'); E(g, mx + r * .03, dau[1] + r * .06, r * .085, r * .11, VIEN); E(g, mx + r * .06, dau[1] + r * .02, r * .028, r * .028, '#fff'); line(g, [[mx - r * .15, dau[1] - r * .06], [mx + r * .15, dau[1] - r * .08]], r * .055, VIEN); } else E(g, mx, dau[1] + r * .06, r * .09, r * .13, VIEN); }
    if (h > 90) { line(g, [[ex - r * .18, dau[1] - r * .2], [ex + r * .12, dau[1] - r * .1]], r * .1, VIEN); line(g, [[ex + r * .4, dau[1] - r * .1], [ex + r * .72, dau[1] - r * .2]], r * .1, VIEN); }
    if (mieng) E(g, ex + r * .2, dau[1] + r * .52, r * .17, r * .2, '#5a1a14'); else line(g, [[ex + r * .04, dau[1] + r * .48], [ex + r * .4, dau[1] + r * .46]], r * .1, '#5a1a14');
    if (rau) { line(g, [[ex - r * .1, dau[1] + r * .36], [ex + r * .22, dau[1] + r * .3], [ex + r * .55, dau[1] + r * .36]], r * .13, VIEN); }
  }
  if (c.mu === 'chop') {
    for (const b of [-1, 1]) { P(g, [[dau[0] + b * r * .72, dau[1] - r * .3], [dau[0] + b * r * 1.2, dau[1] - r * .2], [dau[0] + b * r * 1.28, dau[1] + r * .85], [dau[0] + b * r * .78, dau[1] + r * .62]], c.muCol || c.giap); St(g, vw * 1.4, VIEN); }
    line(g, [[dau[0], dau[1] - r * 1.4], [dau[0], dau[1] - r * 2.0]], r * .14, VIEN);
    P(g, [[dau[0] - r * 1.05, dau[1] - r * .24], [dau[0] - r * .55, dau[1] - r * 1.05], [dau[0], dau[1] - r * 1.5], [dau[0] + r * .55, dau[1] - r * 1.05], [dau[0] + r * 1.05, dau[1] - r * .24]], c.giap); St(g, vw * 1.6, VIEN);
    line(g, [[dau[0] - r * 1.1, dau[1] - r * .28], [dau[0] + r * 1.1, dau[1] - r * .28]], r * .34, '#4a3022'); line(g, [[dau[0], dau[1] - r * 1.45], [dau[0] - r * .6 - s * r * .2, dau[1] - r * 1.75]], r * .24, '#d93a28');
  } else if (c.mu === 'sat') {
    g.beginPath(); g.ellipse(dau[0], dau[1] - r * .22, r * 1.06, r * .95, 0, PI, TAU); g.closePath(); g.fillStyle = '#4b505c'; g.fill(); St(g, vw * 1.6, VIEN);
    line(g, [[dau[0] - r * 1.3, dau[1] - r * .22], [dau[0] + r * 1.3, dau[1] - r * .22]], r * .24, '#6b7180'); E(g, dau[0], dau[1] - r * 1.24, r * .16, r * .22, '#c8a23c'); E(g, dau[0] - r * .35, dau[1] - r * .7, r * .2, r * .12, rgba('#ffffff', .4), -.6);
  } else if (c.mu !== 'khanDo') { // khan toi boc toc, that no sau (tham khao hinh tren gom hoa nau thoi Tran)
    P(g, [[dau[0] - r * .7, dau[1] - r * .55], [dau[0] - r * 1.16, dau[1] - r * .1], [dau[0] - r * 1.24, dau[1] + r * .78], [dau[0] - r * .74, dau[1] + r * .7], [dau[0] - r * .55, dau[1] - r * .1]], '#23202e'); St(g, vw * 1.4, VIEN);
    g.beginPath(); g.ellipse(dau[0], dau[1] - r * .24, r * 1.05, r * .96, 0, PI * 1.01, TAU * .998); g.quadraticCurveTo(dau[0], dau[1] - r * .62, dau[0] - r * 1.04, dau[1] - r * .26); g.closePath(); g.fillStyle = '#2b2838'; g.fill(); St(g, vw * 1.5, VIEN);
    line(g, [[dau[0] - r * .98, dau[1] - r * .36], [dau[0], dau[1] - r * .6], [dau[0] + r * .98, dau[1] - r * .36]], r * .16, '#4a4660');
    for (const [dx, dy] of [[-1.75, -.95], [-1.85, -.35]]) { P(g, [[dau[0] - r * .9, dau[1] - r * .5], [dau[0] + r * dx, dau[1] + r * (dy + .12 * Math.sin(ph))], [dau[0] + r * (dx + .25), dau[1] + r * (dy + .42)]], '#2b2838'); St(g, vw * 1.2, VIEN); }
  } else {
    g.beginPath(); g.ellipse(dau[0], dau[1] - r * .18, r * 1.02, r * .9, 0, PI * 1.02, TAU * .995); g.closePath(); g.fillStyle = '#20141a'; g.fill();
    line(g, [[dau[0] - r * .98, dau[1] - r * .36], [dau[0], dau[1] - r * .56], [dau[0] + r * .98, dau[1] - r * .36]], r * .36, c.khan);
    line(g, [[dau[0] - r * .95, dau[1] - r * .36], [dau[0] - r * 1.55, dau[1] - r * (.2 + .25 * Math.sin(ph * 1.3))]], r * .2, c.khan); E(g, dau[0] - r * .25, dau[1] - r * 1.05, r * .34, r * .26, '#20141a');
    if (h > 150) { for (let i = 0; i < 5; i++) curve(g, dau[0] - r * .7 + i * r * .32, dau[1] - r * .62, dau[0] - r * .55 + i * r * .3, dau[1] - r * .98, dau[0] - r * .3 + i * r * .22, dau[1] - r * .95, r * .045, rgba('#7a5a64', .7)); line(g, [[dau[0] - r * .7, dau[1] - r * .1], [dau[0] - r * .66, dau[1] - r * .42]], r * .14, '#20141a'); }
  }
  // vu khi
  if (vk === 'mai') { const a = [tay2[0] + h * .08, tay2[1] - h * .12], b = [tay1[0] + h * (.14 - .22 * s), h * .18]; khuc(g, [a, b], h * .03, '#8a5a32', vw); E(g, b[0], b[1], h * .05, h * .11, '#7a4a28', Math.atan2(b[0] - a[0], a[1] - b[1])); }
  if ((o.khien == null ? c.khien && (kieu === 'dam' || kieu === 'chem') : o.khien) && vk !== 'cung' && kieu !== 'nga') { const [kx, ky] = tay1; E(g, kx, ky, h * .165, h * .19, VIEN); E(g, kx, ky, h * .148, h * .173, '#8a5a30'); E(g, kx, ky, h * .1, h * .118, '#a8763f'); E(g, kx, ky, h * .035, h * .04, '#d9b25a'); for (let k = 0; k < 8; k++) E(g, kx + Math.cos(k * TAU / 8) * h * .125, ky + Math.sin(k * TAU / 8) * h * .148, h * .009, h * .009, '#e8d29a'); }
  tayVe(vaiP, tay2);
  if (vkAt) {
    const [hx, hy] = vkAt, cx = Math.cos(gocVk), cy = Math.sin(gocVk), p = (a, b = 0) => [hx + cx * a * h - cy * b * h, hy + cy * a * h + cx * b * h];
    if (vk === 'giao') { khuc(g, [p(-.4), p(.62)], h * .028, '#8a5a32', vw); P(g, [p(.82), p(.6, .055), p(.6, -.055)], '#dfe4ea'); St(g, vw * 1.4, VIEN); line(g, [p(.58), p(.5, .09 + .02 * s)], h * .026, '#e8452c'); }
    else if (vk === 'kiem') { P(g, [p(.04, .02), p(.35, .05), p(.56, -.01), p(.34, -.028), p(.04, -.02)], '#e3e8ee'); St(g, vw * 1.4, VIEN); line(g, [p(.04, .06), p(.04, -.06)], h * .03, '#c8a23c'); khuc(g, [p(-.08), p(.03)], h * .032, '#3a241a', vw); }
    else if (vk === 'riu') { khuc(g, [p(-.14), p(.42)], h * .035, '#8a5a32', vw); P(g, [p(.3, .02), p(.28, .17), p(.5, .15), p(.44, .02)], '#8a909a'); St(g, vw * 1.6, VIEN); line(g, [p(.3, .16), p(.49, .14)], h * .012, '#e8eef4'); }
    else if (vk === 'moc') { khuc(g, [p(-.1), p(.34)], h * .026, '#8a5a32', vw); curve(g, ...p(.34), ...p(.46, .02), ...p(.4, .13), h * .03 + vw * 2, VIEN); curve(g, ...p(.34), ...p(.46, .02), ...p(.4, .13), h * .03, '#aab2be'); }
    else if (vk === 'vo') { khuc(g, [p(-.08), p(.4)], h * .04, '#8a5a32', vw); khuc(g, [p(.4, -.11), p(.4, .11)], h * .14, '#a06c3e', vw); line(g, [p(.36, -.09), p(.36, .09)], h * .02, '#d9a86c'); }
    else if (vk === 'cung') { g.strokeStyle = '#4a2a18'; g.lineWidth = h * .035; g.beginPath(); g.moveTo(hx - h * .02, hy - h * .3); g.quadraticCurveTo(hx + h * .17, hy, hx - h * .02, hy + h * .3); g.stroke(); line(g, [[hx - h * .02, hy - h * .3], tay1, [hx - h * .02, hy + h * .3]], Math.max(1, h * .004), rgba('#e8dcc0', .85)); line(g, [tay1, [hx + h * .2, hy]], h * .018, '#c49a68'); }
    E(g, hx, hy, h * .034, h * .034, da);
  }
  g.restore();
}

// ---------- thuyen lon cua giac ----------
const THUYEN = {
  nau: { phe: 'giacLuc', go: '#7a3a22', go2: '#4a2016', son: '#b8542c', buom: '#c99a55', buom2: '#a2773a', co: '#d9b13a', vien: '#8c2a1c' },
  sam: { phe: 'giacCham', go: '#5a3422', go2: '#2e1a14', son: '#8a5a30', buom: '#a8603a', buom2: '#824428', co: '#2f5c9c', vien: '#e8e2cc' },
};
const SW = 3000, SH = 900, SS = .72; // sprite than: x -1500..1500, y -760..140
function thanSpr(loai) {
  const c = THUYEN[loai];
  return spr('than' + loai, SW * SS, SH * SS, g => {
    g.scale(SS, SS); g.translate(1500, 760); g.lineJoin = 'round';
    const tren = [[-1300, -620], [-1020, -600], [-930, -400], [-300, -330], [500, -340], [950, -420], [1400, -600]];
    const hull = () => { g.beginPath(); g.moveTo(-1300, -620); g.lineTo(-1020, -600); g.lineTo(-930, -400); g.quadraticCurveTo(-200, -300, 500, -340); g.quadraticCurveTo(1100, -400, 1420, -620); g.quadraticCurveTo(1350, -260, 1050, 90); g.quadraticCurveTo(0, 170, -1000, 110); g.quadraticCurveTo(-1230, -200, -1300, -620); g.closePath(); };
    hull(); g.fillStyle = lg(g, 0, -600, 0, 120, [sang(c.go, .12), c.go, c.go2]); g.fill();
    g.save(); hull(); g.clip();
    for (let i = 0; i < 12; i++) { const y = -520 + i * 62; g.strokeStyle = rgba('#140804', .55); g.lineWidth = 9; g.beginPath(); g.moveTo(-1400, y - 60); g.quadraticCurveTo(0, y + 80, 1460, y - 170); g.stroke(); g.strokeStyle = rgba('#ffd0a0', .14); g.lineWidth = 6; g.beginPath(); g.moveTo(-1400, y - 49); g.quadraticCurveTo(0, y + 91, 1460, y - 159); g.stroke(); }
    const r = rng(41); for (let i = 0; i < 420; i++) { const x = -1350 + r() * 2750, y = -600 + r() * 700; line(g, [[x, y], [x + 20 + r() * 70, y + (r() - .5) * 9]], 3, rgba(r() < .5 ? '#1a0a04' : '#e8b080', .22)); E(g, x, y, 4, 4, rgba('#120804', .3)); }
    g.fillStyle = lg(g, 0, -60, 0, 140, [rgba('#06121a', 0), rgba('#06121a', .65)]); g.fillRect(-1500, -60, 3000, 220);
    g.restore();
    hull(); St(g, 16, VIEN);
    // man thuyen son + lan can
    g.strokeStyle = c.son; g.lineWidth = 58; g.beginPath(); g.moveTo(-930, -370); g.quadraticCurveTo(-200, -270, 500, -310); g.quadraticCurveTo(1100, -370, 1390, -580); g.stroke();
    g.strokeStyle = rgba('#ffdca0', .35); g.lineWidth = 8; g.beginPath(); g.moveTo(-930, -394); g.quadraticCurveTo(-200, -294, 500, -334); g.quadraticCurveTo(1100, -394, 1390, -604); g.stroke();
    for (let x = -860; x < 1300; x += 118) { const y = x < 500 ? -330 + Math.pow((x + 0) / 930, 2) * -30 + 24 : -335 - Math.pow((x - 500) / 900, 2) * 250 + 26; E(g, x, y, 46, 46, VIEN); E(g, x, y, 38, 38, c.co); E(g, x, y, 26, 26, toi(c.co, .28)); E(g, x, y, 11, 11, '#d9c690'); }
    // lau lai
    R(g, -1220, -760 + 0, 0, 0, 0, c.go);
    const lau = (x0, y0, w, h) => { R(g, x0, y0 - h, w, h, 6, c.go2); St(g, 12, VIEN); R(g, x0 + 16, y0 - h + 16, w - 32, h - 26, 4, c.go);
      for (let x = x0 + 44; x < x0 + w - 60; x += 100) { R(g, x, y0 - h + 36, 62, h - 68, 8, '#1a0c08'); line(g, [[x + 31, y0 - h + 40], [x + 31, y0 - 36]], 7, c.son); line(g, [[x + 4, y0 - h / 2], [x + 58, y0 - h / 2]], 7, c.son); }
      P(g, [[x0 - 70, y0 - h + 6], [x0 + 20, y0 - h - 60], [x0 + w - 20, y0 - h - 60], [x0 + w + 70, y0 - h + 6], [x0 + w - 10, y0 - h - 6], [x0 + 10, y0 - h - 6]], c.vien === '#8c2a1c' ? '#3c4a3a' : '#2c3344'); St(g, 11, VIEN);
      for (let x = x0 + 20; x < x0 + w; x += 44) line(g, [[x, y0 - h - 54], [x - 12, y0 - h - 8]], 7, rgba('#000000', .35)); };
    lau(-1140, -470, 470, 210);
    for (let x = -920; x < -300; x += 74) line(g, [[x, -380], [x, -455]], 16, VIEN), line(g, [[x, -382], [x, -453]], 9, c.son);
    line(g, [[-930, -455], [-300, -425]], 18, VIEN); line(g, [[-930, -455], [-300, -425]], 10, c.son);
    // mat thuyen o mui
    E(g, 1180, -330, 66, 46, '#efe6d2', -.35); E(g, 1196, -336, 28, 28, VIEN); E(g, 1206, -346, 8, 8, '#fff'); line(g, [[1100, -380], [1210, -420], [1270, -390]], 18, VIEN);
  });
}
// buom canh doi co nep; goc o chan cot
function buomSpr(loai, i) {
  const c = THUYEN[loai], hs = [1500, 1150, 900][i], ws = [760, 560, 470][i];
  return spr('buom2' + loai + i, 1000, hs * .62 + 40, g => {
    g.scale(.62, .62); g.translate(700, hs + 30); g.lineJoin = 'round';
    line(g, [[0, 0], [0, -hs]], 44, VIEN); line(g, [[0, 0], [0, -hs]], 28, '#5a3a24'); line(g, [[-7, 0], [-7, -hs]], 7, '#9a6c44');
    const n = 7, top = -hs + 70, bot = -hs * .3, L = [], Rr = [];
    for (let k = 0; k <= n; k++) { const u = k / n, y = lerp(top, bot, u); L.push([-ws * (.6 + .16 * u), y + 70 * (1 - u) * .4 + 20]); Rr.push([ws * (.26 + .2 * Math.sin(PI * (.15 + u * .55))), y - 46]); }
    for (let k = 0; k < n; k++) {
      const a = L[k], b = Rr[k], cc = Rr[k + 1], d = L[k + 1];
      g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 24, b[0], b[1]); g.lineTo(cc[0], cc[1]); g.quadraticCurveTo((cc[0] + d[0]) / 2, (cc[1] + d[1]) / 2 + 24, d[0], d[1]); g.quadraticCurveTo(d[0] - 12, (a[1] + d[1]) / 2, a[0], a[1]); g.closePath();
      g.fillStyle = lg(g, a[0], a[1], cc[0], cc[1], [toi(c.buom, .08), sang(c.buom, .14), k % 2 ? c.buom : c.buom2]); g.fill(); St(g, 7, VIEN);
      g.save(); g.clip(); for (const q of [.2, .42, .64, .84]) { line(g, [[lerp(a[0], b[0], q), lerp(a[1], b[1], q) - 30], [lerp(d[0], cc[0], q), lerp(d[1], cc[1], q) + 30]], 7, rgba('#3a1c08', .3)); line(g, [[lerp(a[0], b[0], q) + 9, lerp(a[1], b[1], q) - 30], [lerp(d[0], cc[0], q) + 9, lerp(d[1], cc[1], q) + 30]], 4, rgba('#ffe4b0', .22)); } g.fillStyle = lg(g, 0, b[1], 0, cc[1], [rgba('#2a1000', .34), rgba('#2a1000', 0), rgba('#fff0c8', .14)]); g.fillRect(-700, b[1] - 60, 1200, d[1] - b[1] + 160); for (let j = 0; j < 26; j++) { const x = a[0] + H2(k, j) * (b[0] - a[0]), y = a[1] + H2(k + 9, j) * (d[1] - a[1]); line(g, [[x, y], [x + 6, y + 34]], 3, rgba('#2a1208', .2)); } if (H2(k, 99 + i) > .6) R(g, a[0] * .5, a[1] + 16, 96, 70, 8, rgba('#e8cfa0', .45)); g.restore();
    }
    for (let k = 0; k <= n; k++) { const a = L[k], b = Rr[k]; g.strokeStyle = VIEN; g.lineWidth = 19; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 24, b[0], b[1]); g.stroke(); g.strokeStyle = '#8a5c34'; g.lineWidth = 9; g.stroke(); line(g, [b, [b[0] + 40, b[1] + 140]], 4, rgba('#20100a', .55)); }
    line(g, [[0, top - 50], [Rr[0][0], Rr[0][1]]], 5, '#20100a'); line(g, [[0, top - 40], [L[0][0], L[0][1]]], 5, '#20100a');
  });
}
const DECK = x => x < -930 ? -470 : x < 500 ? -330 - 40 * Math.pow((x - 0) / 930, 2) : -340 - 260 * Math.pow((x - 500) / 920, 2);
// o: { X, Z, dir, loai, tilt, sink, gay: [a0,a1,a2], linh, kieu, chay: 0..1, thung: [[x,y]], t, seed, nho }
function thuyen(g, C, o) {
  const t = o.t, seed = o.seed || 1, [sx, wy, s] = P3(C, o.X, 0, o.Z), d = o.dir || 1, loai = o.loai || 'nau';
  if (sx + 1900 * s < 0 || sx - 1900 * s > W) return;
  const bob = Math.sin(t * 1.7 + seed * 2.3) * 14, tilt = (o.tilt || 0) + Math.sin(t * 1.3 + seed) * .018, sink = (o.sink || 0);
  const than = thanSpr(loai);
  // bong duoi nuoc
  g.save(); g.globalAlpha = .26; g.translate(sx, wy); g.scale(s * d, -s * .62);
  for (let i = 0; i < 9; i++) { const y0 = -620 + i * 72; g.drawImage(than, 0, (y0 + 760) * SS, SW * SS, 74 * SS, -1500 + Math.sin(t * 2.4 + i * 1.7) * (10 + i * 5), y0 + bob - sink, SW, 80); }
  g.restore();
  g.save(); g.beginPath(); g.rect(-200, -400, W + 400, wy + 400 + 16 * s); g.clip();
  g.translate(sx, wy + (bob + sink) * s); g.scale(s * d, s); g.rotate(tilt);
  if (o.gayDoi > 0) veGayDoi(g, o); else veThan(g, o);
  g.restore();
  botNuoc(g, sx + 30 * s * d, wy + 12 * s, 2500 * s, s, t, seed * 3);
  if (o.chay > .3) { khoiCot(g, sx, wy - 900 * s, s * 1.4, t, { seed, cao: 1300, a: .72 * Math.min(1, o.chay) }); glow(g, sx, wy + 120 * s, 900 * s, '#ff6a14', .35 * o.chay); }
}

// lo thung: khe toac theo van van, dam go gay chia ra
function loThung(g, x, y, r) {
  const n = 9, tren = [], duoi = [];
  for (let i = 0; i <= n; i++) { const u = i / n, m = Math.pow(Math.sin(PI * u), .6); const px = x - r * 1.25 + u * r * 2.5; tren.push([px + (H2(x, i) - .5) * r * .2, y - r * m * (.25 + .5 * H2(y, i)) - (i % 2) * r * .1]); duoi.push([px + (H2(x + 3, i) - .5) * r * .2, y + r * m * (.25 + .5 * H2(y + 3, i)) + (i % 2) * r * .1]); }
  g.lineJoin = 'miter'; P(g, [...tren, ...duoi.reverse()], '#170b06'); St(g, 9, '#2a140a');
  for (let i = 0; i < 11; i++) { const tr = i % 2, u = .1 + .8 * H2(x + i, 7), bx = x - r * 1.2 + u * r * 2.4, by = y + (tr ? 1 : -1) * r * (.3 + .25 * H2(i, y)) * Math.sin(PI * u), L = r * (.45 + .6 * H2(i, x + 1)), an = (H2(i, y + 5) - .5) * 1.1 + (u < .5 ? 0 : PI);
    const ex = bx + Math.cos(an) * L, ey = by + Math.sin(an) * L * .55; P(g, [[bx, by - 13], [ex, ey], [bx, by + 13]], i % 3 ? '#b97c46' : '#8a5028'); line(g, [[bx, by - 13], [ex, ey]], 4, '#e8b880'); }
}

function veThan(g, o) {
  const t = o.t, seed = o.seed || 1, loai = o.loai || 'nau';
  const coVe = [[100, 0, 1], [820, 1, .85], [-700, 2, .75]];
  for (const [x, i] of coVe) {
    const hs = [1500, 1150, 900][i], ws = [760, 560, 470][i], goc = (o.gay && o.gay[i]) || 0;
    g.save(); g.translate(x, DECK(x) + 40); g.rotate(goc + Math.sin(t * 1.1 + i + seed) * .008); const bs = buomSpr(loai, i); const flap = 1 + .025 * Math.sin(t * 3 + i * 2 + seed);
    g.drawImage(bs, -700, -hs - 30, 1000 / .62, bs.height / .62);
    if (o.chay > 0) {
      const q = clamp(o.chay * 1.35 - .1 * i, 0, 1);
      for (let k = 0; k < 7; k++) { const cx = -ws * .45 + H2(seed + k, i + 3) * ws * .72, cy = -hs * (.34 + .34 * H2(i + k, seed + 9) * q + .1 * k / 7), rr = ws * (.16 + .22 * H2(k, i + seed)) * q; if (rr < 8) continue; g.fillStyle = rg(g, cx, cy, rr * .15, rr, [[0, rgba('#0c0503', .92)], [.55, rgba('#1c0a04', .7)], [.8, rgba('#7a2408', .35 * q)], [1, rgba('#7a2408', 0)]]); g.beginPath(); g.ellipse(cx, cy, rr, rr * .8, 0, 0, TAU); g.fill(); }
      if (q > .12) { g.save(); g.translate(-ws * .22 + H2(seed, i + 8) * ws * .3, -hs * (.3 + .12 * q)); dongLua(g, 0, 0, ws * (.5 + .4 * q), hs * (.2 + .42 * q), t, seed * 3 + i, .94); g.restore(); }
      if (q > .55) dongLua(g, ws * .18, -hs * .55, ws * .42, hs * .3 * q, t, seed + i + 40, .85);
    }
    if (o.cam) for (let k = 0; k < 7; k++) if (H2(seed + k, i + 40) < o.cam) muiTenBay(g, -ws * .5 + H2(k, i + seed) * ws * .8, -hs * (.32 + .55 * H2(i, k + seed)), .35 + H2(k, seed) * .5, 150, false, t, k);
    laCo(g, 0, -hs - 90, 300 * flap, 90, t, seed + i * 3, THUYEN[loai].co, THUYEN[loai].vien, -1); line(g, [[0, -hs], [0, -hs - 100]], 14, VIEN);
    g.restore();
  }
  // linh tren boong (sau man)
  const nl = o.linh == null ? 11 : o.linh, phe = o.phe || THUYEN[loai].phe;
  for (let i = 0; i < nl; i++) {
    const u = (i + .5) / nl, x = lerp(-880, 1180, u) + (H2(seed, i) - .5) * 90, kieu = o.kieu || (i % 3 === 0 ? 'cung' : 'dung'), nga = o.nga && H2(seed + 3, i) < o.nga;
    if (nga) { const k = fr(t * .7 + H2(seed, i + 7)); linh(g, x + (k * 200) * (i % 2 ? 1 : -1), DECK(x) + 30 - 260 * k + 900 * k * k, 270, { phe, kieu: 'nga', ph: t * 14 + i, rot: k * 5 * (i % 2 ? 1 : -1), dir: i % 2 ? 1 : -1 }); }
    else linh(g, x, DECK(x) + 40, 262 + H2(seed, i + 2) * 30, { phe, kieu, seed: seed * 41 + i, ph: t * (kieu === 'dung' ? 2 : 7) + i * 1.9, dir: o.quay || (H2(seed, i + 4) < .25 ? -1 : 1) });
  }
  g.drawImage(thanSpr(loai), -1500, -760, SW, SH);
  if (o.cam) for (let k = 0; k < 16; k++) if (H2(seed + 11, k) < o.cam) muiTenBay(g, -900 + H2(seed, k + 60) * 2100, -300 + H2(k, seed + 2) * 230, .5 + H2(k, 3) * .5, 140, false, t, k);
  if (o.tuong) o.tuong(g);
  for (const [hx, hyy, r = 130] of (o.thung || [])) loThung(g, hx, hyy, r);
  if (o.chay > 0) { const k = o.chay; for (const [fx, fy, fw, fh, q] of [[-800, -470, 520, 520, 0], [180, -330, 560, 640, .15], [900, -430, 420, 460, .3], [60, -900, 420, 520, .45], [760, -900, 320, 380, .6], [-620, -820, 300, 360, .55]]) if (k > q) dongLua(g, fx, fy + 40, fw * Math.min(1, (k - q) * 2.4), fh * Math.min(1, (k - q) * 2), t, seed + fx, 1); }
}
// gay doi: hai nua xoay ra hai phia quanh cho gay
function veGayDoi(g, o) {
  const k = clamp(o.gayDoi, 0, 1), x0 = o.gayX == null ? 80 : o.gayX, rang = [];
  for (let i = 0; i <= 20; i++) rang.push([x0 + (i % 2 ? 95 : -75) * (.5 + H2(i, x0 + 5)), 260 - i * 140]);
  for (const ben of [-1, 1]) {
    g.save(); g.translate(x0 + ben * 260 * k, 120 * k); g.rotate(-ben * .42 * k); g.translate(-x0, -0);
    g.beginPath(); g.moveTo(x0 + ben * 3200, 420); for (const p of rang) g.lineTo(p[0], p[1]); g.lineTo(x0 + ben * 3200, -2700); g.closePath(); g.clip();
    veThan(g, o);
    for (let i = 0; i < 8; i++) { const yy = -40 - i * 52, bx = x0 + (i % 2 ? 60 : -50); P(g, [[bx - ben * 30, yy], [bx + ben * (90 + 120 * H2(i, ben + 4)), yy - 14 - 30 * H2(i, 9)], [bx - ben * 30, yy + 30]], i % 2 ? '#b97c46' : '#7a4422'); St(g, 7, '#20100a'); }
    g.restore();
  }
}

// ---------- thuyen nhe cua ta ----------
function thuyenNhe(g, C, o) {
  const t = o.t || 0, seed = o.seed || 1, [sx, wy, s] = P3(C, o.X, 0, o.Z), d = o.dir || 1;
  if (sx + 700 * s < 0 || sx - 700 * s > W) return;
  const bob = Math.sin(t * 2.3 + seed * 1.7) * 9, n = o.n || 5, kieu = o.kieu || 'cheo', phe = o.phe || 'ta', phe2 = o.phe2 === undefined ? 'taTran' : o.phe2;
  g.save(); g.translate(sx, wy + bob * s); g.scale(s * d, s); g.rotate((o.tilt || 0) + Math.sin(t * 1.9 + seed) * .025); g.lineJoin = 'round';
  E(g, 0, 40, 560, 30, rgba('#06141c', .28));
  if (o.co !== false) { line(g, [[-430, -60], [-430, -520]], 22, VIEN); line(g, [[-430, -60], [-430, -520]], 12, '#8a5a32'); laCo(g, -430, -515, 230, 150, t, seed, o.mauCo || '#d4301e', '#f4d35a', -1); }
  for (let i = 0; i < n; i++) { const x = -300 + i * (640 / Math.max(1, n - 1)); const k = typeof kieu === 'function' ? kieu(i) : kieu; linh(g, x, -46, 236, { phe: phe2 && i % 4 === 3 ? phe2 : phe, seed: seed * 53 + i, kieu: k, ph: t * (k === 'cheo' ? 6.5 : 7.5) + (k === 'cheo' ? i * .25 : i * 2.1) + seed, vk: k === 'dam' || k === 'dung' || k === 'reo' ? (i % 2 ? 'giao' : 'kiem') : undefined }); }
  const hull = () => { g.beginPath(); g.moveTo(-620, -150); g.quadraticCurveTo(-500, -70, -360, -72); g.lineTo(420, -72); g.quadraticCurveTo(580, -80, 690, -170); g.quadraticCurveTo(600, 10, 420, 26); g.lineTo(-380, 26); g.quadraticCurveTo(-540, 6, -620, -150); g.closePath(); };
  hull(); g.fillStyle = lg(g, 0, -90, 0, 30, ['#9a5a2e', '#6a3418', '#3a1a0e']); g.fill(); St(g, 14, VIEN);
  line(g, [[-520, -82], [-360, -56], [420, -56], [590, -98]], 14, '#d9933c'); line(g, [[-440, -20], [520, -22]], 7, rgba('#140804', .6));
  E(g, 570, -70, 22, 16, '#f0e6cc'); E(g, 575, -72, 9, 9, VIEN);
  g.restore();
  botNuoc(g, sx - 40 * s * d, wy + 26 * s, 1150 * s, s, t, seed * 5);
  for (let i = 0; i < 9; i++) { const k = fr(t * 1.2 + i / 9); E(g, sx - d * (560 + k * 620) * s, wy + (20 + (i % 2 ? 1 : -1) * k * 60) * s, (30 + 50 * k) * s, (9 + 8 * k) * s, rgba('#f1f6f0', .5 * (1 - k) * (o.wake == null ? 1 : o.wake))); }
}

// ---------- coc go bit sat ----------
function cocVe(g, x, y, len, wid, goc, seed, o = {}) { // goc 0 = thang dung; (x,y) la chan; vẽ len tren
  g.save(); g.translate(x, y); g.rotate(goc); g.lineJoin = 'round';
  const tipL = o.xua ? wid * .7 : wid * 1.75, n = 9, L = [], Rr = [];
  for (let i = 0; i <= n; i++) { const u = i / n, yy = -u * (len - tipL), wob = (noise(u * 2.6, seed) - .5) * wid * .24 + Math.sin(u * 2.2 + seed) * wid * .06, w = wid * (1.05 - .3 * u) * (1 + (noise(u * 7, seed + 9) - .5) * .25); L.push([wob - w / 2, yy]); Rr.push([wob + w / 2, yy]); }
  const tx = (L[n][0] + Rr[n][0]) / 2, than = [...L, [tx - wid * .12, -len + wid * .5], [tx, -len], [tx + wid * .12, -len + wid * .5], ...Rr.slice().reverse()];
  P(g, than, o.xua ? '#1c130e' : '#3b2618'); St(g, Math.max(2, wid * .1), VIEN);
  g.save(); P(g, than, o.xua ? '#2b1f17' : '#4a3020'); g.clip();
  g.fillStyle = lg(g, -wid / 2, 0, wid / 2, 0, [rgba('#c8905c', .55), rgba('#8a5a38', .2), rgba('#000000', .55)]); g.fillRect(-wid, -len - 4, wid * 2, len + 8);
  for (let i = 0; i < 16; i++) { const vx = (H2(seed, i) - .5) * wid * .9, vy = -H2(seed + 2, i) * len * .85, ll = wid * (.8 + 2.4 * H2(seed + 3, i)); line(g, [[vx, vy], [vx + (H2(seed + 4, i) - .5) * wid * .14, vy - ll]], Math.max(1, wid * .045), rgba(i % 3 ? '#140a04' : '#d8a878', .55)); }
  if (wid > 24) { const ky = -len * (.3 + .2 * H2(seed, 30)); E(g, wid * .12, ky, wid * .1, wid * .17, '#2a180c'); g.strokeStyle = rgba('#140a04', .5); g.lineWidth = wid * .035; for (const m of [1.8, 2.7]) { g.beginPath(); g.ellipse(wid * .12, ky, wid * .1 * m, wid * .17 * m, 0, -1.2, 2.4); g.stroke(); } }
  g.restore();
  if (o.xua) { // coc khai quat: go den, dau mon nut, khong con sat bong
    const top = [[L[n][0], L[n][1]], [tx - wid * .22, -len + wid * .15], [tx - wid * .05, -len + wid * .42], [tx + wid * .14, -len], [Rr[n][0], Rr[n][1]]];
    P(g, top, '#2a1c14'); St(g, Math.max(2, wid * .08), VIEN); line(g, [[tx - wid * .05, -len + wid * .42], [tx, L[n][1] + wid * .5]], Math.max(1, wid * .05), '#0e0805'); line(g, [top[2], top[3]], Math.max(1, wid * .05), '#8a6a4a');
  } else {
    const sat = [[L[n][0] - wid * .03, L[n][1] + wid * .3], [tx - wid * .2, -len + wid * .55], [tx, -len - wid * .12], [tx + wid * .2, -len + wid * .55], [Rr[n][0] + wid * .03, Rr[n][1] + wid * .3], [tx, L[n][1] + wid * .08]];
    P(g, sat, '#3f4248'); St(g, Math.max(2, wid * .09), VIEN);
    P(g, [sat[0], sat[1], sat[2], [tx - wid * .02, L[n][1] + wid * .1]], '#6d727c');
    line(g, [sat[1], sat[2]], Math.max(1, wid * .05), '#c3c9d2');
    for (let i = 0; i < 7; i++) E(g, tx + (H2(seed, i + 40) - .5) * wid * .5, L[n][1] - H2(seed, i + 41) * tipL * .55, wid * (.02 + .05 * H2(seed, i + 42)), wid * .03, rgba(i % 2 ? '#9a5a30' : '#15161a', .7));
    for (const k of [-.26, 0, .26]) { E(g, tx + k * wid, L[n][1] + wid * .14 + Math.abs(k) * wid * .4, wid * .055, wid * .055, '#14151a'); E(g, tx + k * wid - wid * .012, L[n][1] + wid * .128 + Math.abs(k) * wid * .4, wid * .022, wid * .022, '#aeb4bd'); }
  }
  if (o.loe > 0) glow(g, tx, -len, wid * 2.4, '#fff6d8', o.loe);
  g.restore();
}
// coc trong the gioi: top = do cao mui coc tren mat nuoc
function coc(g, C, X, Z, top, seed, t, o = {}) {
  if (top <= 4) return;
  const [sx, wy, s] = P3(C, X, 0, Z); if (sx < -200 || sx > W + 200) return;
  const lean = o.lean == null ? -.17 + (H2(seed, 61) - .5) * .24 : o.lean, wid = (o.wid || 95) * (.55 + .95 * H2(seed, 62));
  g.save(); g.beginPath(); g.rect(-100, -200, W + 200, wy + 200); g.clip();
  cocVe(g, sx, wy + 70 * s, (top + 70) * s / Math.cos(lean), wid * s, lean, seed, o);
  g.restore();
  g.save(); g.strokeStyle = rgba('#eef6f2', .6); g.lineWidth = Math.max(1.5, 7 * s);
  for (let i = 0; i < 2; i++) { const k = fr(t * .8 + H2(seed, i + 70)); g.globalAlpha = (1 - k) * .8; g.beginPath(); g.ellipse(sx, wy + 2 * s, (wid * .6 + k * 130) * s, (wid * .14 + k * 28) * s, 0, 0, TAU); g.stroke(); }
  g.restore();
  botNuoc(g, sx, wy + 4 * s, wid * 1.7 * s, s * .8, t, seed * 11, .9);
}

// ---------- ve the gioi theo thu tu xa -> gan ----------
function xep(list) { list.sort((a, b) => b[0] - a[0]); for (const [, f] of list) f(); }

// ---------- the chu ----------
function theNam(g, txt, t, t0, dai = 2.6, y = 330) {
  const k = seg(t, t0, t0 + .3), o = seg(t, t0 + dai - .3, t0 + dai); if (k <= 0 || o >= 1) return;
  g.save(); g.globalAlpha = 1 - o; g.translate(540, y); const s = 1 + .5 * (1 - eout(k)); g.scale(s, s);
  g.fillStyle = lg(g, -440, 0, 440, 0, [rgba('#1a0a0a', 0), rgba('#1a0a0a', .72), rgba('#1a0a0a', .72), rgba('#1a0a0a', 0)]); g.fillRect(-440, -74, 880, 148);
  line(g, [[-300 * eout(k), -70], [300 * eout(k), -70]], 5, '#e8b84a'); line(g, [[-300 * eout(k), 70], [300 * eout(k), 70]], 5, '#e8b84a');
  g.font = FONT(96, 900); chu(g, txt, 0, 2, Math.min(96, 96 * 860 / g.measureText(txt).width), { fill: '#ffdf7a', lw: 18, stroke: '#3a0f08' }); g.restore();
}
function bangTen(g, ten, phu, t, t0, dai = 2.4, y = 1250, x = 540) {
  const k = eout(seg(t, t0, t0 + .28)), o = seg(t, t0 + dai - .25, t0 + dai); if (k <= 0 || o >= 1) return;
  g.save(); g.globalAlpha = (1 - o) * k; g.translate(x - (1 - k) * 200, y); g.font = FONT(58, 900); const w = Math.max(g.measureText(ten).width, 380) + 90;
  P(g, [[-w / 2, -62], [w / 2 + 26, -62], [w / 2, 62], [-w / 2 - 26, 62]], rgba('#8c1f14', .94)); St(g, 6, '#f0c24a');
  chu(g, ten, 0, phu ? -14 : 0, 56, { fill: '#fff6dc', lw: 0 }); if (phu) chu(g, phu, 0, 36, 30, { fill: '#ffd87a', lw: 0, w: 800 }); g.restore();
}

// ---------- canh moi (luot sua sau khi nguoi cham) ----------
// vach da voi mot ben song, co ngan nuoc cu
function vachDa(g, ben, wl0, wl, seed) {
  g.save(); if (ben > 0) { g.translate(W, 0); g.scale(-1, 1); } g.translate(-95, 0); g.scale(.85, 1);
  const pts = [[-60, 320]]; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([70 + 150 * Math.pow(u, .7) + (H2(seed, i) - .5) * 90, 330 + u * 1250]); } pts.push([-60, 1600]);
  P(g, pts, '#5a5552'); St(g, 10, VIEN);
  g.save(); P(g, pts, '#5a5552'); g.clip();
  g.fillStyle = lg(g, -60, 0, 300, 0, [rgba('#000000', .45), rgba('#000000', 0), rgba('#ffe8c0', .22)]); g.fillRect(-60, 300, 420, 1320);
  for (let i = 0; i < 70; i++) { const x = H2(seed + 1, i) * 260 - 30, y = 340 + H2(seed + 2, i) * 1200; line(g, [[x, y], [x + (H2(seed + 3, i) - .5) * 30, y + 30 + 110 * H2(seed + 4, i)]], 3 + 6 * H2(seed + 5, i), rgba(i % 2 ? '#2c2826' : '#a8a098', .4)); }
  // vet uot: tu ngan cu xuong mat nuoc
  if (wl > wl0) { g.fillStyle = rgba('#171008', .58); g.fillRect(-60, wl0, 420, wl - wl0 + 20); for (let i = 0; i < 40; i++) E(g, H2(seed + 7, i) * 280 - 20, wl0 + H2(seed + 8, i) * (wl - wl0), 5 + 8 * H2(i, seed), 3 + 4 * H2(i, seed), rgba('#6f7a42', .85)); }
  line(g, [[-60, wl0], [340, wl0 - 6]], 9, rgba('#e8dcc0', .9));
  g.restore();
  for (let i = 0; i < 9; i++) { const x = 30 + H2(seed + 9, i) * 130, y = 330 + H2(seed + 10, i) * 240; E(g, x, y, 34 + 30 * H2(i, 3), 22 + 16 * H2(i, 4), '#33481f'); E(g, x - 8, y - 9, 20, 12, '#587230'); }
  g.restore();
}

// canh trieu rut: may dung yen, mat nuoc ha, coc lo dan, thuyen ha theo roi mac
function trieuRut(g, t, u, o = {}) {
  o = Object.assign({ mood: 'chieu' }, o);
  const k = eio(seg(t, u.s + .15, u.e - .2)), wl0 = 920, wl = lerp(wl0, 1290, k);
  const C = CAM({ y: 300, hy: 880 }); troiS(g, C, o.mood, t); nuiS(g, C, o.mood);
  const M = MOOD[o.mood];
  g.fillStyle = lg(g, 0, 880, 0, wl, [M.nuoc[0], M.nuoc[1]]); g.fillRect(-60, 880, W + 120, wl - 880 + 4);
  // thuyen ha theo nuoc roi nghieng
  for (const [x, s, d, i] of [[690, .42, -1, 3], [260, .27, 1, 5]]) { const mac = seg(k, .55, 1); g.save(); g.translate(x, lerp(wl0 - 6, wl - (i === 3 ? 150 : 120), k)); g.rotate(d * .16 * mac * (i === 3 ? 1 : -1)); g.scale(s * d, s); veThan(g, { loai: o.loai, t, seed: i, linh: 10 }); g.restore(); }
  // mat nuoc va long song (toi)
  g.fillStyle = lg(g, 0, wl, 0, H, [M.nuoc[1], M.nuoc[2]]); g.fillRect(-60, wl, W + 120, H - wl + 60);
  for (let i = 0; i < 60; i++) { const q = H2(i, 2), y = wl + 14 + q * q * (H - wl), x = fr(H2(i, 3) + t * (.05 + .1 * q)) * 1300 - 110, wdt = 24 + 120 * q; line(g, [[x, y], [x + wdt, y + Math.sin(t * 3 + i) * 4]], 2 + 6 * q, rgba(M.song, .3 + .2 * Math.sin(t * 2 + i))); }
  // coc: chan co dinh duoi day, dinh lo dan khi nuoc ha
  for (let i = 0; i < 13; i++) { const x = 130 + i * 72 + (H2(i, 5) - .5) * 44, top = 960 + H2(i, 6) * 200 + (i % 3) * 30, wid = 40 + 44 * H2(i, 7); if (top >= wl) continue; g.save(); g.beginPath(); g.rect(-60, 0, W + 120, wl); g.clip(); cocVe(g, x, 1560, 1560 - top, wid, -.13 + (H2(i, 8) - .5) * .2, 300 + i); g.restore(); botNuoc(g, x + (1560 - wl) * -.11, wl, wid * 2.6, .6, t, i + 40); }
  // bai bun nho len
  g.save(); g.beginPath(); g.rect(-60, 0, W + 120, wl); g.clip(); P(g, [[W + 60, 1010], [860, 1100], [700, 1190], [520, 1260], [330, 1330], [-60, 1420], [-60, H], [W + 60, H]], '#4c3628'); line(g, [[W + 60, 1010], [860, 1100], [700, 1190], [520, 1260], [330, 1330]], 12, '#8a6a48'); for (let i = 0; i < 40; i++) E(g, 340 + H2(i, 9) * 760, 1320 - H2(i, 9) * 260 + H2(i, 10) * 80, 8 + 22 * H2(i, 11), 4 + 8 * H2(i, 12), rgba(i % 2 ? '#2a1c12' : '#a8845c', .7)); g.restore();
  line(g, [[-60, wl], [W + 60, wl]], 9, rgba('#eafaf4', .85));
  vachDa(g, -1, wl0, wl, 3); vachDa(g, 1, wl0, wl, 17);
  // thuoc do nuoc: mui ten
  muiTen_(g, 100, lerp(wl0 + 60, wl - 60, k), t, seg(t, u.s + .15, u.s + .35), true);
}

// ban do bay: nhin tu tren xuong
function thuyenTren(g, x, y, s, goc, col, buom, ph) {
  g.save(); g.translate(x, y); g.rotate(goc); g.scale(s, s);
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) line(g, [[-20 + i * 26, d * 22], [-34 + i * 26 + Math.sin(ph) * 16, d * 66]], 6, '#3a2416');
  g.beginPath(); g.moveTo(96, 0); g.quadraticCurveTo(40, -36, -70, -26); g.lineTo(-84, 0); g.lineTo(-70, 26); g.quadraticCurveTo(40, 36, 96, 0); g.closePath(); g.fillStyle = col; g.fill(); St(g, 7, VIEN);
  if (buom) { R(g, -82, -20, 36, 40, 6, '#4a2016'); St(g, 4, VIEN); for (const [bx, hw] of [[-20, 50], [40, 40]]) { g.beginPath(); g.moveTo(bx - 8, -hw); g.quadraticCurveTo(bx + 34, 0, bx - 8, hw); g.quadraticCurveTo(bx + 8, 0, bx - 8, -hw); g.closePath(); g.fillStyle = buom; g.fill(); St(g, 5, VIEN); for (const q of [-.5, 0, .5]) line(g, [[bx - 2, q * hw], [bx + 14 - Math.abs(q) * 10, q * hw]], 3, '#7a4a20'); E(g, bx - 4, 0, 7, 7, '#2a140a'); } }
  else for (let i = 0; i < 4; i++) { E(g, -42 + i * 27, 0, 12, 12, '#e8452c'); St(g, 3, VIEN); E(g, -42 + i * 27, 0, 5, 5, '#20141a'); }
  g.restore();
}

// xa ten tu cung: (x,y) day cung, bay thang theo goc roi cong xuong
function tenBan(g, x, y, ang, v, k, L, lua, t, seed) {
  if (k <= 0 || k > .9) return;
  const pos = q => [x + Math.cos(ang) * v * q, y + Math.sin(ang) * v * q + 900 * q * q], p = pos(k), r = pos(k + .02), s = 1 - .55 * k;
  line(g, [pos(Math.max(0, k - .09)), p], 5 * s, rgba(lua ? '#ffa030' : '#f4eee0', .4));
  muiTenBay(g, p[0], p[1], Math.atan2(r[1] - p[1], r[0] - p[0]), L * s, lua, t, seed);
}

// hang cung thu tien canh: keo - buong - ten roi cung
function cungThu(g, t, t0, o = {}) {
  o = Object.assign({ x: 120, y: 1640, n: 5, dx: 200, h: 400 }, o);
  for (let i = 0; i < o.n; i++) {
    const chu_ky = 1.15, q = (t - t0) / chu_ky + i * .29 + .35, pha = fr(q), keo = pha < .62 ? eio(pha / .62) : pha < .7 ? 1 : pha < .74 ? 0 : 0;
    const x = o.x + i * o.dx + (i % 2) * 20, y = o.y + (i % 2) * 80, h = o.h + (i % 2) * 70, rot = o.rot || -.34;
    const giat = pha >= .7 && pha < .85 ? -12 * Math.sin(PI * (pha - .7) / .15) : 0;
    linh(g, x + giat, y, h, { phe: i % 2 ? (o.phe2 || 'taTran') : (o.phe || 'ta'), seed: i + 7, kieu: 'cung', keo: pha < .7 ? keo : 0, ph: t * 5 + i, rot, dir: 1 });
    // vi tri cung (tay truoc) sau khi xoay quanh hong
    const lx = h * .28, ly = -h * .62 + h * .4, bx = x + lx * Math.cos(rot) - ly * Math.sin(rot), by = y - h * .4 + lx * Math.sin(rot) + ly * Math.cos(rot);
    if (o.lua && pha > .1 && pha < .7) dongLua(g, bx + Math.cos(rot) * h * .1, by + Math.sin(rot) * h * .1 + 14, h * .09, h * .13, t, i + 3, .95);
    // j = 0: ten cua chu ky nay, 1: ten chu ky truoc con dang bay; chi ve ten ban ra sau t0
    for (let j = 0; j < 2; j++) { const tuoi = (pha - .7 + j) * chu_ky; if (Math.floor(q) - j + .7 >= i * .29 + .35) tenBan(g, bx, by, rot - .06 + H2(i, j) * .08, 1500, tuoi, h * .2, o.lua, t, i * 3 + j); }
  }
}

// mat ho chibi (mu va giap vai)
function veDauHo(g, x, y, r, col) {
  for (const d of [-1, 1]) { E(g, x + d * r * .72, y - r * .68, r * .34, r * .34, VIEN); E(g, x + d * r * .72, y - r * .68, r * .24, r * .24, col); }
  E(g, x, y, r * 1.04, r * .92, VIEN); E(g, x, y, r * .94, r * .82, col);
  for (const d of [-1, 1]) { line(g, [[x + d * r * .12, y - r * .28], [x + d * r * .62, y - r * .46]], r * .13, VIEN); E(g, x + d * r * .36, y - r * .12, r * .17, r * .14, '#fff3c8'); E(g, x + d * r * .34, y - r * .11, r * .07, r * .11, VIEN); line(g, [[x + d * r * .4, y - r * .72], [x + d * r * .7, y - r * .52]], r * .1, toi(col, .4)); }
  E(g, x, y + r * .14, r * .16, r * .11, VIEN);
  E(g, x, y + r * .48, r * .52, r * .24, '#7a1c14'); for (const d of [-1, 1]) P(g, [[x + d * r * .38, y + r * .3], [x + d * r * .24, y + r * .62], [x + d * r * .14, y + r * .3]], '#fff6e0');
}

// ---------- khung canh dung chung ----------
// lan can / boong thuyen o tien canh (y: mep tren)
function lanCan(g, y, t, col = '#6a3420') {
  R(g, -40, y + 60, W + 80, H - y, 0, lg(g, 0, y + 60, 0, H, [col, toi(col, .6)]));
  for (let i = 0; i < 9; i++) { const yy = y + 110 + i * 70; line(g, [[-20, yy], [W + 20, yy + Math.sin(i) * 6]], 7, rgba('#120603', .6)); for (let j = 0; j < 9; j++) line(g, [[H2(i, j) * W, yy + 14 + H2(j, i) * 40], [H2(i, j) * W + 60 + H2(i + j, 3) * 130, yy + 16 + H2(j, i) * 40]], 3, rgba('#ffcf9a', .16)); }
  for (let x = 30; x < W + 100; x += 190) { R(g, x - 24, y - 20, 48, 110, 10, col); St(g, 8, VIEN); R(g, x - 14, y - 12, 12, 92, 6, rgba('#ffd0a0', .22)); E(g, x, y - 26, 34, 22, toi(col, .2)); St(g, 7, VIEN); }
  line(g, [[-30, y + 8], [W + 30, y + 8]], 46, VIEN); line(g, [[-30, y + 8], [W + 30, y + 8]], 32, sang(col, .08)); line(g, [[-30, y - 1], [W + 30, y - 1]], 7, rgba('#ffd9a8', .4));
}

function bui_lau(g, x, y, h, t, seed, col = '#6f7a34') {
  for (let i = 0; i < 34; i++) { const hh = H2(seed, i), dx = (hh - .5) * 300, L = h * (.55 + .45 * H2(seed + 1, i)), sw = Math.sin(t * 2 + i * .7 + seed) * 18 + (H2(seed + 2, i) - .5) * 90; curve(g, x + dx, y, x + dx + sw * .2, y - L * .6, x + dx + sw, y - L, 5 + 7 * H2(seed + 3, i), i % 3 ? col : toi(col, .3)); if (i % 5 === 0) E(g, x + dx + sw, y - L - 14, 9, 30, '#d8c39a', sw * .006); }
}

function mayBay(g, t, n = 7, y = 520) { for (let i = 0; i < n; i++) { const x = fr(H2(i, 80) + t * .025) * 1300 - 100, yy = y + H2(i, 81) * 220 + Math.sin(t * 2 + i) * 10, w = 14 + 16 * H2(i, 82), f = Math.sin(t * 8 + i * 2) * w * .5; line(g, [[x - w, yy - f], [x, yy + 3], [x + w, yy - f]], 4, rgba('#241820', .75)); } }

// ---------- mat cat long song ----------
// o: { mood, wl: y mat nuoc, camx, thuyen: [{x, loai, s, dir, tilt, dy}], tip: do cao coc (y dinh coc), dam: 0..1, seed }
function matCat(g, t, o = {}) {
  o = Object.assign({ mood: 'chieu', wl: 900, thuyen: [], tip: 1000 }, o);
  const M = MOOD[o.mood], wl = o.wl, cx = o.camx || 0, bed = 1640;
  const C = CAM({ x: cx * .5, y: 300, hy: wl - 36 });
  troiS(g, C, o.mood, t); nuiS(g, C, o.mood);
  // song phia sau mat cat
  g.fillStyle = lg(g, 0, wl - 36, 0, wl, [M.nuoc[0], M.nuoc[1]]); g.fillRect(-60, wl - 36, W + 120, 36);
  // nuoc (nen)
  g.fillStyle = lg(g, 0, wl, 0, bed, [mix(M.nuoc[1], '#2a8a80', .45), mix(M.nuoc[2], '#0c3c48', .5), '#07202c']); g.fillRect(-60, wl, W + 120, bed - wl + 40);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const x = fr(H2(i, 5) + t * .012) * 1500 - 200 - cx * .2, w = 30 + 90 * H2(i, 6); P(g, [[x, wl], [x + w, wl], [x + w - 180, bed], [x - 260, bed]], lg(g, 0, wl, 0, bed, [rgba('#bdf0d8', .11 + .05 * Math.sin(t + i)), rgba('#bdf0d8', 0)])); }
  g.restore();
  // day bun
  const nen_ = () => { const pts = [[-60, H + 40]]; for (let i = 0; i <= 24; i++) { const x = -60 + i * 50; pts.push([x, bed + (noise((x + cx) / 130, 3) - .5) * 60]); } pts.push([W + 60, H + 40]); return pts; };
  // coc phia sau (mo)
  const tip = o.tip;
  g.save(); g.globalAlpha = .45;
  for (let i = 0; i < 14; i++) { const x = fr((i * 131 + H2(i, 90) * 80 - cx * .6) / 1500) * 1500 - 210; cocVe(g, x, bed + 10, (bed - tip) * (.55 + .12 * H2(i, 91)), 42, -.1 + (H2(i, 92) - .5) * .18, 200 + i); }
  g.restore();
  P(g, nen_().map(p => [p[0], p[1] - 40]), rgba('#10333a', .5));
  // thuyen (than ngap mot phan)
  for (const th_ of (o.thuyen || [])) {
    const th = Object.assign({ loai: 'nau' }, th_);
    const s = th.s || .5, x = th.x - cx, y = wl + 70 * s / .5 + (th.dy || 0) + Math.sin(t * 2 + th.x) * 5, d = th.dir || 1;
    g.save(); g.translate(x, y); g.scale(s * d, s); g.rotate(th.tilt || 0);
    for (const [bx, i] of [[100, 0], [820, 1], [-700, 2]]) { const hs = [1500, 1150, 900][i], bs = buomSpr(th.loai, i); g.save(); g.translate(bx, DECK(bx) + 40); g.rotate((th.gay || 0) * (i === 0 ? 1 : .5)); g.drawImage(bs, -700, -hs - 30, 1000 / .62, bs.height / .62); laCo(g, 0, -hs - 90, 300, 90, t, i, THUYEN[th.loai].co, THUYEN[th.loai].vien, -1); g.restore(); }
    for (let i = 0; i < 10; i++) { const lx = -860 + i * 205; linh(g, lx, DECK(lx) + 40, 265, { phe: th.phe || THUYEN[th.loai].phe, kieu: th.nga ? 'nga' : i % 3 ? 'dung' : 'cung', ph: t * (th.nga ? 13 : 2) + i, dir: i % 4 ? 1 : -1 }); }
    g.drawImage(thanSpr(th.loai), -1500, -760, SW, SH);
    for (const [hx, hyy, r = 130] of (th.thung || [])) loThung(g, hx, hyy, r);
    g.restore();
  }
  // mau nuoc phu len phan chim
  g.fillStyle = lg(g, 0, wl, 0, wl + 320, [rgba('#3fa89a', .3), rgba('#0d4048', .18)]); g.fillRect(-60, wl, W + 120, 320);
  // coc chinh
  const xs = o.xs || [90, 300, 500, 700, 905, 1120, 1330];
  xs.forEach((x0, i) => { const x = x0 - cx; if (x < -120 || x > W + 120) return; const top = tip + [20, -10, 45, 0, 30, -25, 15][i % 7]; cocVe(g, x, bed + 50, bed + 50 - top, 74 + 20 * H2(i, 93), -.11 + (H2(i, 94) - .5) * .14, 100 + i, { loe: o.loe ? o.loe * (.5 + .5 * Math.sin(t * 3 + i * 1.7)) : 0 }); });
  P(g, nen_(), lg(g, 0, bed - 20, 0, H, ['#3a2c22', '#140d0c'])); line(g, nen_().slice(1, -1), 8, '#5c4632');
  for (let i = 0; i < 40; i++) E(g, fr((H2(i, 95) * 1400 - cx) / 1400) * 1400 - 160, bed + 26 + H2(i, 96) * 200, 6 + H2(i, 97) * 26, 4 + H2(i, 98) * 12, rgba(i % 2 ? '#6a543c' : '#20140e', .8));
  // bot khi, can lo lung
  for (let i = 0; i < 60; i++) { const k = fr(H2(i, 41) - t * (.02 + .05 * H2(i, 42))), x = fr((H2(i, 43) * 1300 + Math.sin(t + i) * 14 - cx) / 1300) * 1300 - 110, y = wl + 14 + k * (bed - wl - 30); E(g, x, y, 2 + 3 * H2(i, 44), 2 + 3 * H2(i, 44), rgba('#cff4ea', .34)); }
  // mat nuoc
  const mn = [], n = 44; for (let i = 0; i <= n; i++) { const x = -60 + i * (W + 120) / n; mn.push([x, wl + Math.sin(i * .9 + t * 3.2) * 7 + Math.sin(i * .37 - t * 2.1) * 9]); }
  line(g, mn, 12, rgba('#d8fff2', .8)); line(g, mn.map(p => [p[0], p[1] + 16]), 6, rgba('#d8fff2', .26));
  for (let i = 0; i < 30; i++) E(g, fr(H2(i, 46) + t * .03) * 1180 - 50, wl - 6 + H2(i, 47) * 12, 8 + H2(i, 48) * 22, 2.5 + H2(i, 49) * 4, rgba('#f2fff8', .6));
}

// ---------- ham thuyen giac thanh doi hinh (tra ve danh sach [Z, ve]: TR.xep(TR.hamDoi(g, C, t, o))) ----------
function hamDoi(g, C, t, o = {}) {
  const ds = [], n = o.n || 12;
  for (let i = 0; i < n; i++) { const cot = i % 3, hang = Math.floor(i / 3); const X = (o.x || 0) + cot * 2600 - 2600 + (H2(i, 11) - .5) * 900 + hang * (o.lech || 900) + (o.v || 0) * (t - (o.t0 || 0)), Z = (o.z0 || 4200) + hang * (o.dz || 2300) + cot * 520 + H2(i, 12) * 600; ds.push([Z, () => thuyen(g, C, { X, Z, dir: o.dir || -1, loai: o.loai || 'nau', t, seed: i + 2, linh: i < 4 ? 11 : 6, nho: true })]); }
  return ds;
}

// mui ten chi muc nuoc len / xuong
function muiTen_(g, x, y, t, a, xuong = false) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y + Math.sin(t * 7) * 12); if (xuong) g.scale(1, -1);
  P(g, [[0, -96], [56, -26], [22, -26], [22, 60], [-22, 60], [-22, -26], [-56, -26]], '#ffd23f'); St(g, 10, '#2a1420'); g.restore();
}

function beLua(g, C, X, Z, t, seed) {
  const [sx, wy, s] = P3(C, X, 0, Z); if (sx < -500 * s - 100 || sx > W + 500 * s + 100) return;
  const bob = Math.sin(t * 2 + seed) * 8 * s;
  g.save(); g.translate(sx, wy + bob); g.scale(s, s);
  P(g, [[-430, -110], [-340, 20], [340, 20], [440, -130], [260, -60], [-270, -60]], '#4a2614'); St(g, 16, VIEN);
  for (let i = 0; i < 46; i++) { const x = -290 + H2(seed, i) * 580, y = -70 - H2(seed + 1, i) * 120 * (1 - Math.abs(x) / 420); line(g, [[x, y], [x + (H2(seed + 2, i) - .5) * 190, y - 30 - H2(seed + 3, i) * 70]], 11, i % 3 ? '#c99a3c' : '#8a6426'); }
  g.restore();
  g.save(); g.globalAlpha = .4; dongLua(g, sx, wy + 30 * s, 520 * s, -190 * s, t, seed + 9, .5); g.restore();
  dongLua(g, sx, wy - 70 * s + bob, 560 * s, 500 * s, t, seed, 1);
  khoiCot(g, sx, wy - 360 * s, s * 1.1, t, { seed, cao: 900, a: .6, gio: -420, n: 9 });
  botNuoc(g, sx, wy + 16 * s, 900 * s, s, t, seed * 7, .7);
}

function khoiNen(g, t, a) { const sp = puff('#1c1014'); for (let i = 0; i < 12; i++) { const k = fr(t * .05 + i / 12), x = fr(H2(i, 66) + t * .02) * 1500 - 210, y = 640 - k * 520 + H2(i, 67) * 120, r = 220 + 260 * k; g.globalAlpha = a * Math.sin(PI * k) * .7; g.drawImage(sp, x - r, y - r, 2 * r, 2 * r); } g.globalAlpha = 1; }

// ban do tran nhin tu tren xuong. o: { coc: true|false, ta: {n, y0, y1, mau}, giac: {n, y0, y1, mau, buom}, nhan: [[x, y, 'CHU', mauNen, giayTre]] }
function banDo(g, t, u, o = {}) {
  const k = seg(t, u.s, u.e), z = 1.04 + .14 * k; g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-540, -960);
  g.fillStyle = '#4e6b33'; g.fillRect(-100, -100, W + 200, H + 200);
  for (let i = 0; i < 260; i++) { const x = H2(i, 1) * W, y = H2(i, 2) * H, r = 14 + 34 * H2(i, 3); E(g, x, y + 6, r, r * .8, rgba('#1a2a10', .55)); E(g, x, y, r, r * .8, i % 3 ? '#3f5c28' : '#638640'); E(g, x - r * .3, y - r * .3, r * .4, r * .3, rgba('#b8d078', .35)); }
  const bo = [[250, -100], [300, 260], [210, 620], [160, 960], [230, 1330], [180, 1700], [260, 2020]], bo2 = [[830, -100], [780, 300], [880, 660], [940, 1000], [850, 1380], [900, 1720], [820, 2020]];
  const song = [...bo, ...bo2.slice().reverse()];
  P(g, song, '#c9b07a'); St(g, 56, '#c9b07a'); P(g, song, '#2f7280'); St(g, 10, '#173b44');
  g.save(); P(g, song, '#2f7280'); g.clip(); for (let i = 0; i < 150; i++) { const x = 120 + H2(i, 4) * 840, y = fr(H2(i, 5) + t * .09) * 2100 - 100; line(g, [[x, y], [x + 8, y + 40 + 40 * H2(i, 6)]], 5, rgba('#bfe8e4', .3)); } g.restore();
  // bai coc
  if (o.coc !== false) {
  const p = .5 + .5 * Math.sin(t * 6);
  for (let hang = 0; hang < 4; hang++) for (let i = 0; i < 9; i++) { const x = 250 + i * 72 + (hang % 2) * 36 + (H2(i, hang) - .5) * 26, y = 1010 + hang * 74 + (H2(hang, i) - .5) * 30; E(g, x + 9, y + 9, 16, 11, rgba('#04181c', .6)); E(g, x, y, 14, 14, '#5a3a22'); St(g, 5, VIEN); P(g, [[x, y - 12], [x + 8, y + 4], [x - 8, y + 4]], '#cfd4da'); }
  g.strokeStyle = rgba('#ffd23f', .6 + .4 * p); g.lineWidth = 9; g.setLineDash([30, 20]); g.strokeRect(214, 955, 668, 350); g.setLineDash([]); }
  const ta = Object.assign({ n: 5, y0: 760, y1: 420, mau: '#a8522a' }, o.ta), giac = Object.assign({ n: 4, y0: 1900, y1: 1110, mau: '#7a3a22', buom: '#d9b068' }, o.giac);
  for (let i = 0; i < ta.n; i++) { const x = 380 + (i % 3) * 150 + (i > 2 ? 70 : 0), y = lerp(ta.y0, ta.y1, eio(k)) + Math.floor(i / 3) * 170; thuyenTren(g, x, y, .9, -PI / 2 + Math.sin(t * 2 + i) * .06, ta.mau, null, t * 9 + i); for (const d of [-14, 14]) line(g, [[x + d, y + 90], [x + d * 2.1, y + 200]], 7, rgba('#eef8f4', .5)); }
  for (let i = 0; i < giac.n; i++) { const x = 390 + (i % 2) * 280 + (i > 1 ? -40 : 0), y = lerp(giac.y0, giac.y1, eio(k)) + Math.floor(i / 2) * 240; thuyenTren(g, x, y, 1.3, -PI / 2 + Math.sin(t * 1.6 + i) * .04, giac.mau, giac.buom, t * 5 + i); for (const d of [-30, 30]) line(g, [[x + d, y + 160], [x + d * 2.2, y + 330]], 9, rgba('#eef8f4', .45)); }
  g.restore();
  const nhan = (x, y, txt, col, a) => { const q = seg(t, u.s + a, u.s + a + .2); if (q <= 0) return; g.save(); g.translate(x, y); g.scale(back(q), back(q)); g.font = FONT(56, 900); const w = g.measureText(txt).width + 60; R(g, -w / 2, -48, w, 96, 22, col); St(g, 7, '#1a0c08'); chu(g, txt, 0, 2, 56, { fill: '#fff6dc', lw: 0 }); g.restore(); };
  for (const [x, y, txt, col, tre] of o.nhan || []) nhan(x, y, txt, col || '#8c1f14', tre || .2);
}

// ve tuong nua nguoi; y: chan nhan vat tren man hinh, s: co (3 = can canh)
function _veTuong(g, Tg, t, o = {}) {
  const z = o.z || 2.2, x = o.x || 540, C = makeCam({ x: 0, y: -(o.cao || 250), z });
  const st = { t, x: (x - 540) / z + Math.sin(t * 1.9 + z) * 2.2, face: o.face || 0, expr: o.expr || Tg.expr, talk: o.talk || 0, nod: (o.nod || 0) + Math.sin(t * 2.6) * .12, tilt: (o.tilt || 0) + Math.sin(t * 1.4) * .025, hl: o.hl, hr: o.hr, kl: o.kl, kr: o.kr };
  // do hinh hoc truoc (ve ngoai khung) de dat ao choang phia sau
  const ghi = window._ghi; window._ghi = null; g.save(); g.translate(-5000, 0); const m = actor(g, C, Tg.nv, st); g.restore(); window._ghi = ghi;
  const hx = m.head[0] + 5000 - 5000, hy = m.head[1], s = m.s;
  const X = a => hx + a * s, Y = b => hy + b * s;
  const gio = i => Math.sin(t * 3.1 + i) * 9;
  // ao choang
  P(g, [[X(-62), Y(95)], [X(62), Y(95)], [X(150 + gio(1)), Y(230)], [X(185 + gio(2)), Y(470)], [X(60 + gio(3)), Y(440)], [X(-40 + gio(4)), Y(480)], [X(-175 + gio(5)), Y(450)], [X(-145 + gio(6)), Y(230)]], lg(g, 0, Y(90), 0, Y(470), Tg.choang)); St(g, 2.6 * s, VIEN);
  for (const k of [-90, -20, 55, 115]) line(g, [[X(k * .45), Y(120)], [X(k * 1.15 + gio(k)), Y(430)]], 9 * s, rgba('#000000', .16));
  // mo che gay sau tai
  P(g, [[X(-108), Y(-42)], [X(-138), Y(30)], [X(-128 + gio(7) * .3), Y(78)], [X(-78), Y(66)], [X(-86), Y(-20)]], Tg.mu[1]); St(g, 2.4 * s, VIEN);
  P(g, [[X(108), Y(-42)], [X(138), Y(30)], [X(128 + gio(8) * .3), Y(78)], [X(78), Y(66)], [X(86), Y(-20)]], Tg.mu[1]); St(g, 2.4 * s, VIEN);
  const r = actor(g, C, Tg.nv, st);
  // giap nguc
  const nguc = [[X(-52), Y(112)], [X(0), Y(126)], [X(52), Y(112)], [X(60), Y(200)], [X(46), Y(232)], [X(-46), Y(232)], [X(-60), Y(200)]];
  P(g, nguc, Tg.giap); St(g, 2.6 * s, VIEN);
  g.save(); P(g, nguc, Tg.giap); g.clip();
  for (let row = 0; row < 8; row++) for (let i = -5; i <= 5; i++) { const cx = X(i * 14 + (row % 2) * 7), cy = Y(124 + row * 15); E(g, cx, cy + 6 * s, 7.6 * s, 9 * s, toi(Tg.giap, .4)); E(g, cx, cy + 4 * s, 6.6 * s, 7.6 * s, (row + i) % 3 ? sang(Tg.giap, .08) : sang(Tg.giap, .18)); E(g, cx, cy + 1 * s, 1.6 * s, 1.6 * s, Tg.giap2); }
  g.fillStyle = lg(g, X(-60), 0, X(60), 0, [rgba('#ffffff', .12), rgba('#000000', 0), rgba('#000000', .34)]); g.fillRect(X(-70), Y(100), 140 * s, 150 * s);
  g.restore();
  for (const [mx, mr] of Tg.minhQuang ? [[-25, 21], [25, 21]] : [[0, 20]]) { E(g, X(mx), Y(158), mr * s, mr * s, VIEN); E(g, X(mx), Y(158), (mr - 3) * s, (mr - 3) * s, Tg.giap2); E(g, X(mx), Y(158), (mr - 8) * s, (mr - 8) * s, sang(Tg.giap2, .25)); E(g, X(mx - 5), Y(152), 5 * s, 3.5 * s, '#fff6d8'); for (let k = 0; k < 10; k++) E(g, X(mx + Math.cos(k * TAU / 10) * (mr - 5.5)), Y(158 + Math.sin(k * TAU / 10) * (mr - 5.5)), 1.5 * s, 1.5 * s, toi(Tg.giap2, .4)); }
  if (Tg.vay) for (const d of [-1, 1]) { const ta_ = [[X(d * 4), Y(232)], [X(d * 58), Y(232)], [X(d * 78), Y(318)], [X(d * 10), Y(326)]]; P(g, ta_, Tg.giap); St(g, 2.6 * s, VIEN); g.save(); P(g, ta_, Tg.giap); g.clip(); for (let row = 0; row < 7; row++) for (let i = 0; i < 7; i++) { const cx = X(d * (6 + i * 12 + (row % 2) * 6)), cy = Y(242 + row * 13); E(g, cx, cy + 4 * s, 6 * s, 8 * s, toi(Tg.giap, .4)); E(g, cx, cy + 2 * s, 5 * s, 6.4 * s, sang(Tg.giap, .1)); } g.restore(); line(g, [[X(d * 10), Y(322)], [X(d * 78), Y(314)]], 9 * s, Tg.giap2); }
  line(g, [[X(-58), Y(234)], [X(58), Y(234)]], 22 * s, VIEN); line(g, [[X(-58), Y(234)], [X(58), Y(234)]], 17 * s, Tg.giap2); R(g, X(-13), Y(222), 26 * s, 26 * s, 5 * s, Tg.tua); St(g, 2 * s, VIEN);
  for (const d of [-1, 1]) for (let i = 2; i >= 0; i--) { g.beginPath(); g.ellipse(X(d * (60 + i * 5)), Y(118 + i * 17), 33 * s, 19 * s, d * (.45 + i * .06), PI, TAU); g.quadraticCurveTo(X(d * (60 + i * 5)), Y(118 + i * 17 + 14), X(d * (60 + i * 5)) - Math.cos(d * (.45 + i * .06)) * 33 * s, Y(118 + i * 17) - Math.sin(d * (.45 + i * .06)) * 33 * s); g.fillStyle = i === 0 ? Tg.giap2 : Tg.giap; g.fill(); St(g, 2.4 * s, VIEN); }
  if (Tg.minhQuang) for (const d of [-1, 1]) veDauHo(g, X(d * 74), Y(128), 24 * s, Tg.giap2);
  // mu
  const dinh = -188;
  g.beginPath(); g.moveTo(X(-112), Y(-44)); g.bezierCurveTo(X(-112), Y(-128), X(-52), Y(-142), X(0), Y(-146)); g.bezierCurveTo(X(52), Y(-142), X(112), Y(-128), X(112), Y(-44)); g.quadraticCurveTo(X(0), Y(-70), X(-112), Y(-44)); g.closePath();
  g.fillStyle = lg(g, X(-112), Y(-140), X(112), Y(-40), [sang(Tg.mu[0], .25), Tg.mu[0], Tg.mu[1]]); g.fill(); St(g, 3 * s, VIEN);
  for (const k of [-58, 0, 58]) line(g, [[X(k), Y(-64)], [X(k * .62), Y(-126)]], 4 * s, rgba('#000000', .25));
  g.beginPath(); g.moveTo(X(-118), Y(-42)); g.quadraticCurveTo(X(0), Y(-76), X(118), Y(-42)); g.strokeStyle = VIEN; g.lineWidth = 17 * s; g.lineCap = 'round'; g.stroke(); g.strokeStyle = Tg.giap2; g.lineWidth = 11 * s; g.stroke();
  if (Tg.dauHo) veDauHo(g, X(0), Y(-98), 34 * s, sang(Tg.giap2, .08));
  else { P(g, [[X(0), Y(-118)], [X(19), Y(-86)], [X(0), Y(-62)], [X(-19), Y(-86)]], Tg.tua); St(g, 2.4 * s, VIEN); E(g, X(-5), Y(-92), 4 * s, 6 * s, '#fff0d0'); }
  if (Tg.chop) { P(g, [[X(-30), Y(-138)], [X(-7), Y(-182)], [X(0), Y(-214)], [X(7), Y(-182)], [X(30), Y(-138)]], Tg.mu[0]); St(g, 2.6 * s, VIEN); line(g, [[X(-5), Y(-178)], [X(-20), Y(-142)]], 4 * s, rgba('#ffffff', .5)); }
  if (Tg.long) { line(g, [[X(-108), Y(-48)], [X(0), Y(-78)], [X(108), Y(-48)]], 20 * s, '#5a3c28'); for (let i = -10; i <= 10; i++) line(g, [[X(i * 10.5), Y(-60 - 16 * Math.cos(i / 10 * 1.4))], [X(i * 11.4), Y(-78 - 16 * Math.cos(i / 10 * 1.4) + (i % 2) * 5)]], 3 * s, '#7a5438'); }
  line(g, [[X(0), Y(-140)], [X(0), Y(dinh)]], 9 * s, VIEN); line(g, [[X(0), Y(-140)], [X(0), Y(dinh)]], 5 * s, Tg.giap2);
  for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * .22 + Math.sin(t * 4 + i) * .06; curve(g, X(0), Y(dinh), X(Math.cos(a) * 26 + 10), Y(dinh + Math.sin(a) * 30), X(Math.cos(a) * 52 + 22 + gio(i) * .6), Y(dinh + Math.sin(a) * 26 + 22), 7 * s, i % 2 ? Tg.tua : toi(Tg.tua, .2)); }
  if (Tg.rau) { for (let i = -3; i <= 3; i++) curve(g, X(i * 8), Y(68 + Math.abs(i) * -1), X(i * 11 + gio(i) * .3), Y(100), X(i * 7), Y(128 - Math.abs(i) * 8), 6 * s, Tg.rau); }
  return r;
}

// ===================== dat lien =====================
// troi, nui, dat: nen cho tran bo. o: { dat: [mau xa, mau giua, mau gan] }
function canhDat(g, C, mood, t, o = {}) {
  troiS(g, C, mood, t); nuiS(g, C, mood);
  const M = MOOD[mood], hy = C.hy, d = o.dat || [mix(M.nui[1], '#b08a55', .55), '#8a6238', '#3a2416'];
  g.fillStyle = lg(g, 0, hy - 14, 0, H, [[0, d[0]], [.25, d[1]], [1, d[2]]]); g.fillRect(-60, hy - 8, W + 120, H - hy + 70);
  for (let i = 0; i < 200; i++) {
    const k = H2(i, 301), y = hy + 6 + k * k * (H - hy), x = fr(H2(i, 302) - C.x * (.0002 + k * k * .0012)) * 1300 - 110, w = 6 + 80 * k * H2(i, 303);
    E(g, x, y, w, 2 + 9 * k * H2(i, 304), i % 3 ? rgba('#ffe2b0', .13) : rgba('#140a06', .26));
    if (i % 4 === 0 && k > .06) for (let j = -2; j <= 2; j++) curve(g, x + j * 5 * k, y, x + j * 9 * k, y - 16 * k, x + j * 15 * k + Math.sin(t * 2 + i) * 4 * k, y - (26 + 30 * H2(i, j + 9)) * k, 1 + 3.5 * k, i % 8 ? '#4d5a26' : '#6d6a2c');
    else if (i % 7 === 0) E(g, x, y, 5 + 14 * k, 3 + 8 * k, mix(d[2], '#8a7a6a', .5));
  }
}
// bui dat do chan nguoi chay, ngua phi, thanh do
function buiMu(g, x, y, w, t, a = .8, seed = 1) {
  const sp = puff('#d8b98a');
  for (let i = 0; i < 14; i++) { const k = fr(t * (.5 + .3 * H2(seed, i)) + i / 14), r = (40 + 90 * k) * (w / 700), px = x + (H2(seed + 1, i) - .5) * w, py = y - k * 110 * (w / 700); g.globalAlpha = a * Math.sin(PI * k); g.drawImage(sp, px - r, py - r * .8, r * 2, r * 1.6); }
  g.globalAlpha = 1;
}
// bong lua/do vat loang tren mat nuoc: vet dut doan duoi nguon sang
function anhNuoc(g, x, y, w, len, col, t, a = .7, seed = 1) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const u = (i + .5) / 26, yy = y + u * len, ww = w * (.25 + .75 * H2(seed, i)) * (1 - u * .5), dx = Math.sin(t * (2 + H2(seed + 1, i) * 2) + i * 1.7) * (8 + 34 * u); line(g, [[x - ww / 2 + dx, yy], [x + ww / 2 + dx, yy]], 3 + 8 * u, rgba(col, a * (1 - u) * (.55 + .45 * Math.sin(t * 5 + i * 2.3)))); }
  g.restore();
}

// ===================== ngua va voi =====================
// khop hai doan cung chieu dai L tu goc a den chan b; ben = 1/-1 chon huong gap
function _khop(a, b, L, ben) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; if (d > 2 * L * .995) { const k = 2 * L * .995 / d; dx *= k; dy *= k; d *= k; b = [a[0] + dx, a[1] + dy]; }
  const s = Math.sqrt(Math.max(0, L * L - d * d / 4)); return [[a[0] + dx / 2 + dy / d * s * ben, a[1] + dy / 2 - dx / d * s * ben], b];
}
const NGUA = { nau: ['#8a4a26', '#2a1610'], den: ['#3a2a2c', '#150e12'], trang: ['#e6ddcc', '#9a8c7c'], hong: ['#a8542a', '#e8c48a'], xam: ['#8d8a90', '#3c3840'] };
// ngua (kem ky si). (x,y): giua bung cham dat; h: chieu cao NGUOI cung ty le (lung ngua ~ .6h).
// o: { dir, kieu: 'dung'|'di'|'phi'|'chom'|'nga', k (0..1 cho 'nga'), ph (giay * toc do, mac dinh theo o.t), t, mau: ten trong NGUA, ky: { phe, tu: 'giu'|'dam'|'chem'|'cung'|'reo', vk } | null, seed }
function ngua(g, x, y, h, o = {}) {
  const kieu = o.kieu || 'dung', seed = o.seed || 1, t = o.t || 0, d = o.dir || 1, ph = o.ph == null ? t * (kieu === 'phi' ? 2.2 : 1.1) + H2(seed, 3) : o.ph;
  const [long_, bom] = NGUA[o.mau] || NGUA[Object.keys(NGUA)[Math.floor(H2(seed, 301) * 5)]], H_ = h * .62, vw = Math.max(1, h * .016);
  const phi = kieu === 'phi', di = kieu === 'di', k = clamp(o.k == null ? 1 : o.k, 0, 1), nem = kieu === 'nga' ? k : 0;
  const ky = o.ky === null ? null : Object.assign({ phe: 'ta' }, o.ky);
  const nhun = phi ? Math.sin(TAU * ph) * H_ * .07 : di ? Math.abs(Math.sin(TAU * ph)) * H_ * .025 : Math.sin(t * 2 + seed) * H_ * .008;
  const doc = phi ? Math.sin(TAU * ph + 1.3) * .08 : kieu === 'chom' ? -.55 - .06 * Math.sin(t * 6) : kieu === 'nga' ? .42 * Math.sin(PI * k) + .05 * k : 0;
  g.save(); g.translate(x, y); g.scale(d, 1); g.lineJoin = 'round';
  E(g, 0, 0, H_ * .95, H_ * .09, rgba('#140a06', .3));
  if (kieu === 'chom') { g.translate(-H_ * .5, 0); g.rotate(doc); g.translate(H_ * .5, 0); }
  if (kieu === 'nga') { g.translate(H_ * .3, H_ * .4 * k); g.rotate(doc); g.translate(-H_ * .3, 0); } // k = 1: nam sap, bung cham dat
  const lung = -H_ + nhun, mong = [-H_ * .46, lung + H_ * .3], vaiN = [H_ * .42, lung + H_ * .3], L = H_ * (kieu === 'dung' ? .335 : .37);
  // chan: [goc, lech pha, ben gap (truoc gap goi ra truoc, sau gap khoeo ra sau), xa]
  const chanVe = (goc, off, truoc, xa) => {
    let bx = goc[0] + (truoc ? H_ * .04 : -H_ * .06), by = 0;
    if (phi || di) { const q = TAU * (ph + off), amp = H_ * (phi ? .46 : .2); bx += Math.cos(q) * amp; by = -Math.max(0, -Math.sin(q)) * H_ * (phi ? .36 : .12); }
    if (kieu === 'chom' && truoc) { bx = goc[0] + H_ * (.2 + .12 * Math.sin(t * 9 + off * 9)); by = -H_ * (.28 + .1 * Math.cos(t * 9 + off * 9)); }
    if (kieu === 'nga') { bx = goc[0] + (truoc ? H_ * .56 : -H_ * .5) * k; by = -(H_ * .4 * k + (bx - H_ * .3) * Math.sin(doc)) / Math.cos(doc); } // vo o dung mat dat du than dang nghieng
    const mau = xa ? toi(long_, .3) : long_, [goi, chan] = _khop(goc, [bx + (xa ? H_ * .08 : 0), by - H_ * .06], L, truoc ? 1 : -1);
    chi(g, goc, goi, chan, H_ * .19, H_ * .1, H_ * .075, mau, vw);
    P(g, [[chan[0] - H_ * .05, chan[1]], [chan[0] + H_ * .05, chan[1]], [chan[0] + H_ * .08, chan[1] + H_ * .08], [chan[0] - H_ * .06, chan[1] + H_ * .08]], '#241812'); St(g, vw * 1.4, VIEN);
  };
  g.save(); g.translate(0, 0);
  chanVe(mong, phi ? .12 : .5, false, true); chanVe(vaiN, phi ? .62 : .75, true, true);
  // than va co quay quanh giua bung khi phi
  const xoay = fn => { g.save(); g.translate(0, lung + H_ * .25); g.rotate(phi ? doc : 0); g.translate(0, -(lung + H_ * .25)); fn(); g.restore(); };
  xoay(() => {
    // duoi
    for (const [j, col] of [[0, VIEN], [1, bom]]) { const vg = Math.sin(t * (phi ? 11 : 3) + seed) * H_ * (phi ? .1 : .04), w = H_ * .17 - j * vw * 2; curve(g, -H_ * .68, lung + H_ * .12, -H_ * .98, lung + H_ * (phi ? .02 : .2) + vg, -H_ * (phi ? 1.28 : .9), lung + H_ * (phi ? .28 : kieu === 'nga' ? .74 - .28 * k : .74) - vg, w, col); }
    const than = () => { g.beginPath(); g.moveTo(-H_ * .7, lung + H_ * .14); g.bezierCurveTo(-H_ * .62, lung - H_ * .1, -H_ * .28, lung + H_ * .06, 0, lung + H_ * .06); g.bezierCurveTo(H_ * .2, lung + H_ * .06, H_ * .36, lung - H_ * .06, H_ * .46, lung - H_ * .06); g.bezierCurveTo(H_ * .74, lung + H_ * .1, H_ * .72, lung + H_ * .42, H_ * .48, lung + H_ * .5); g.bezierCurveTo(H_ * .2, lung + H_ * .56, -H_ * .18, lung + H_ * .56, -H_ * .46, lung + H_ * .5); g.bezierCurveTo(-H_ * .74, lung + H_ * .46, -H_ * .78, lung + H_ * .28, -H_ * .7, lung + H_ * .14); g.closePath(); };
    than(); g.strokeStyle = VIEN; g.lineWidth = vw * 2.4; g.stroke(); g.fillStyle = long_; g.fill();
    g.save(); than(); g.clip(); g.fillStyle = lg(g, 0, lung, 0, lung + H_ * .55, [rgba('#ffe0b0', .22), rgba('#000000', 0), rgba('#000000', .34)]); g.fillRect(-H_, lung - H_ * .2, H_ * 2, H_); g.restore();
    // co va dau
    const gat = phi ? Math.sin(TAU * ph + 2.4) * H_ * .05 : Math.sin(t * 1.7 + seed) * H_ * .025, cui = kieu === 'nga' ? k : 0, dx = H_ * ((phi ? .98 : .84) + .2 * cui), dy = lung - H_ * ((phi ? .32 : .5) - .46 * cui) + gat;
    const co = () => { g.beginPath(); g.moveTo(H_ * .3, lung + H_ * .02); g.quadraticCurveTo(H_ * .56, dy + H_ * .02, dx - H_ * .06, dy - H_ * .12); g.lineTo(dx + H_ * .1, dy + H_ * .06); g.quadraticCurveTo(H_ * .78, lung + H_ * .04, H_ * .64, lung + H_ * .34); g.closePath(); };
    co(); g.strokeStyle = VIEN; g.lineWidth = vw * 2.4; g.stroke(); g.fillStyle = long_; g.fill();
    // bom
    for (let i = 0; i < 7; i++) { const q = i / 7, bx = lerp(H_ * .3, dx - H_ * .08, q), by = lerp(lung + H_ * .02, dy - H_ * .13, q) - Math.sin(PI * q) * H_ * .05, vg = Math.sin(t * (phi ? 12 : 4) + i) * H_ * .03; curve(g, bx + H_ * .04, by + H_ * .02, bx - H_ * .08, by, bx - H_ * (phi ? .24 : .12), by + H_ * (phi ? .02 : .14) + vg, H_ * .08, bom); }
    // dau
    g.save(); g.translate(dx, dy); g.rotate(phi ? .35 : .6);
    for (const [ex, col] of [[-H_ * .02, toi(long_, .3)], [H_ * .07, long_]]) { P(g, [[ex - H_ * .06, -H_ * .1], [ex - H_ * .02, -H_ * .28], [ex + H_ * .05, -H_ * .11]], col); St(g, vw * 1.4, VIEN); }
    g.beginPath(); g.moveTo(-H_ * .12, -H_ * .1); g.quadraticCurveTo(H_ * .12, -H_ * .17, H_ * .36, -H_ * .06); g.quadraticCurveTo(H_ * .45, H_ * .03, H_ * .38, H_ * .1); g.quadraticCurveTo(H_ * .2, H_ * .12, H_ * .02, H_ * .14); g.quadraticCurveTo(-H_ * .16, H_ * .12, -H_ * .12, -H_ * .1); g.closePath(); g.strokeStyle = VIEN; g.lineWidth = vw * 2.4; g.stroke(); g.fillStyle = long_; g.fill();
    E(g, H_ * .34, H_ * .03, H_ * .09, H_ * .075, rgba('#1a0806', .35)); E(g, H_ * .37, 0, H_ * .018, H_ * .014, VIEN);
    E(g, H_ * .06, -H_ * .035, H_ * .034, H_ * .03, VIEN); E(g, H_ * .07, -H_ * .045, H_ * .011, H_ * .011, '#ffffff');
    line(g, [[H_ * .22, -H_ * .12], [H_ * .2, H_ * .12]], H_ * .035, '#b8862a'); line(g, [[-H_ * .04, -H_ * .1], [-H_ * .02, H_ * .13]], H_ * .035, '#b8862a'); line(g, [[-H_ * .02, H_ * .02], [H_ * .21, H_ * .02]], H_ * .03, '#b8862a');
    g.restore();
    // day cuong
    if (o.ky !== null) curve(g, dx + H_ * .1, dy + H_ * .2, H_ * .5, lung + H_ * .14, H_ * .1, lung - H_ * (nem ? -.04 : .1), H_ * .022, '#3a2416');
    // tam lot, yen
    const pc = ky && (typeof ky.phe === 'object' ? ky.phe : PHE[ky.phe]);
    if (ky) { const mau = pc.ao || pc.quan; P(g, [[-H_ * .3, lung + H_ * .03], [H_ * .24, lung + H_ * .03], [H_ * .3, lung + H_ * .34], [-H_ * .36, lung + H_ * .34]], mau); St(g, vw * 1.6, VIEN); line(g, [[-H_ * .34, lung + H_ * .3], [H_ * .28, lung + H_ * .3]], H_ * .035, '#e8b83a'); R(g, -H_ * .2, lung - H_ * .03, H_ * .36, H_ * .11, H_ * .05, '#5a2c16'); St(g, vw * 1.4, VIEN); }
    if (ky && !nem) linh(g, -H_ * .03, lung + h * .3 - H_ * .02 + (phi ? nhun * .3 : 0), h, { phe: ky.phe, kieu: 'cuoi', tu: ky.tu || 'giu', vk: ky.vk, seed: seed * 3 + 1, ph: t * 7 + seed, keo: ky.keo });
  });
  chanVe(mong, phi ? 0 : 0, false, false); chanVe(vaiN, phi ? .5 : .25, true, false);
  g.restore(); g.restore();
  // ky si vang khoi yen: ve theo mat dat (khong theo khung xoay cua ngua), roi tay vu khi, k = 1 thi nam dai truoc mat ngua
  if (ky && nem) {
    const hx = lerp(-H_ * .03, H_ * 1.05, nem), hy = lerp(lung - H_ * .02, -h * .12, nem * nem) - Math.sin(PI * nem) * H_ * .25;
    g.save(); g.translate(x, y); g.scale(d, 1); E(g, hx + h * .15 * nem, 0, h * .45, h * .05, rgba('#140a06', .3 * nem));
    g.translate(hx, hy); g.rotate(PI / 2 * nem); linh(g, 0, h * .3, h, { phe: ky.phe, kieu: 'nga', seed: seed * 3 + 1, ph: seed + nem * 5 }); g.restore();
  }
}
// doi ky binh. o: { x, y, h, cot, hang, dx, dir, kieu, tu (ten hoac mang), phe, tien, co, seed }
function hangKy(g, t, o) {
  const h = o.h || 220, cot = o.cot || 4, hang = o.hang || 2, dx = o.dx || h * 1.05, d = o.dir || 1, seed = o.seed || 7, tu_ = o.tu || ['giu', 'dam'];
  for (let r = hang - 1; r >= 0; r--) {
    const s = Math.pow(.8, r), y = o.y - r * h * .3;
    for (let i = 0; i < cot; i++) {
      const id = r * 31 + i, x = o.x + ((i - (cot - 1) / 2) * dx + (H2(seed, id) - .5) * dx * .25 + (r % 2) * dx * .5) * s + d * (o.tien || 0) * s;
      const tu = Array.isArray(tu_) ? tu_[Math.floor(H2(seed + 5, id) * tu_.length)] : tu_;
      if (o.co && i % (o.coMoi || 3) === 1) { const cx = x - d * h * .2 * s; line(g, [[cx, y - h * .6 * s], [cx, y - h * 1.75 * s]], h * .034 * s, VIEN); line(g, [[cx, y - h * .6 * s], [cx, y - h * 1.75 * s]], h * .018 * s, '#8a5a32'); laCo(g, cx, y - h * 1.75 * s, h * .55 * s, h * .36 * s, t, id, o.co, '#f4d35a', -d); }
      ngua(g, x, y + (H2(seed + 1, id) - .5) * h * .06, h * s * (.94 + .12 * H2(seed + 2, id)), { dir: d, kieu: o.kieu || 'phi', t, seed: seed * 11 + id, ky: { phe: o.phe || 'ta', tu } });
    }
  }
}
// voi chien (kem quan tuong va banh). (x,y): giua bung cham dat; h: chieu cao NGUOI cung ty le (vai voi ~ 1.15h).
// o: { dir, kieu: 'dung'|'di'|'xong'|'rong', t, seed, phe, banh: true, long: true (long che), linh: so linh tren banh (0..2), quanTuong: true }
function voi(g, x, y, h, o = {}) {
  const kieu = o.kieu || 'dung', t = o.t || 0, seed = o.seed || 2, d = o.dir || 1, V = h * 1.15, vw = Math.max(1, h * .018);
  const di = kieu === 'di' || kieu === 'xong', ph = t * (kieu === 'xong' ? 1.25 : .7) + H2(seed, 4), rong = kieu === 'rong' ? 1 : 0;
  const da = mix('#7c7178', '#8a6f62', H2(seed, 401)), phe = o.phe || 'ta', pc = typeof phe === 'object' ? phe : PHE[phe], mau = pc.ao || pc.quan;
  const nhun = di ? Math.abs(Math.sin(TAU * ph)) * V * (kieu === 'xong' ? .045 : .025) : Math.sin(t * 1.4 + seed) * V * .008, lung = -V + nhun;
  g.save(); g.translate(x, y); g.scale(d, 1); g.lineJoin = 'round';
  E(g, 0, 0, V * 1.0, V * .1, rgba('#140a06', .32));
  const chan = (hx, off, xa) => {
    const q = TAU * (ph + off), amp = V * (kieu === 'xong' ? .2 : .12), bx = hx + (di ? Math.cos(q) * amp : 0), by = di ? -Math.max(0, -Math.sin(q)) * V * (kieu === 'xong' ? .17 : .09) : 0;
    const col = xa ? toi(da, .28) : da, goc = [hx, lung + V * .5], goi = [(hx + bx) / 2 + V * .03, (goc[1] + by) / 2], cuoi = [bx, by - V * .12];
    chi(g, goc, goi, cuoi, V * .34, V * .24, V * .23, col, vw);
    g.beginPath(); g.ellipse(bx, by - V * .09, V * .135, V * .085, 0, 0, TAU); g.fillStyle = col; g.fill();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(bx - V * .06 + i * V * .07, by - V * .04, V * .032, V * .04, 0, PI, TAU); g.fillStyle = '#e8dcc4'; g.fill(); g.strokeStyle = VIEN; g.lineWidth = vw; g.stroke(); }
    line(g, [[bx - V * .13, by - V * .02], [bx + V * .14, by - V * .02]], vw * 1.8, VIEN);
  };
  chan(-V * .44, .5, true); chan(V * .34, .75, true);
  // duoi
  const vd = Math.sin(t * 3 + seed) * V * .06;
  curve(g, -V * .76, lung + V * .24, -V * .92, lung + V * .42, -V * .88 + vd, lung + V * .7, V * .055 + vw * 2, VIEN); curve(g, -V * .76, lung + V * .24, -V * .92, lung + V * .42, -V * .88 + vd, lung + V * .7, V * .055, da); E(g, -V * .88 + vd, lung + V * .73, V * .04, V * .08, '#2a1c18');
  const than = () => { g.beginPath(); g.moveTo(-V * .78, lung + V * .34); g.bezierCurveTo(-V * .78, lung - V * .04, -V * .34, lung - V * .06, 0, lung + V * .02); g.bezierCurveTo(V * .34, lung - V * .08, V * .64, lung + V * .06, V * .62, lung + V * .36); g.bezierCurveTo(V * .6, lung + V * .68, V * .3, lung + V * .72, 0, lung + V * .7); g.bezierCurveTo(-V * .36, lung + V * .74, -V * .78, lung + V * .68, -V * .78, lung + V * .34); g.closePath(); };
  than(); g.strokeStyle = VIEN; g.lineWidth = vw * 2.6; g.stroke(); g.fillStyle = da; g.fill();
  g.save(); than(); g.clip(); g.fillStyle = lg(g, 0, lung, 0, lung + V * .72, [rgba('#ffe4c0', .2), rgba('#000000', 0), rgba('#000000', .36)]); g.fillRect(-V, lung - V * .2, V * 2, V); g.restore();
  chan(-V * .56, 0, false); chan(V * .46, .25, false);
  // tam phu va banh
  if (o.banh !== false) {
    P(g, [[-V * .46, lung + V * .02], [V * .24, lung + V * .02], [V * .3, lung + V * .46], [-V * .52, lung + V * .46]], mau); St(g, vw * 2, VIEN);
    line(g, [[-V * .5, lung + V * .4], [V * .28, lung + V * .4]], V * .045, '#e8b83a');
    for (let i = 0; i < 9; i++) { const tx = -V * .48 + i * V * .092; line(g, [[tx, lung + V * .46], [tx + Math.sin(t * 5 + i) * V * .012, lung + V * .55]], V * .022, '#e8b83a'); }
    const n = o.linh == null ? 2 : o.linh;
    if (o.long !== false) { const lx = -V * .34, ly = lung - V * .86; line(g, [[lx, lung], [lx, ly]], V * .045 + vw, VIEN); line(g, [[lx, lung], [lx, ly]], V * .045, '#8a5a32');
      P(g, [[lx - V * .34, ly + V * .1], [lx, ly - V * .1], [lx + V * .34, ly + V * .1]], '#e0a828'); St(g, vw * 2, VIEN); for (let i = 0; i < 7; i++) line(g, [[lx - V * .3 + i * V * .1, ly + V * .1], [lx - V * .3 + i * V * .1 + Math.sin(t * 6 + i) * V * .015, ly + V * .2]], V * .03, mau); E(g, lx, ly - V * .12, V * .035, V * .045, '#c8301c'); }
    for (let i = 0; i < n; i++) linh(g, -V * .24 + i * V * .26, lung - h * .02, h * .72, { phe, kieu: i ? 'cung' : 'dam', seed: seed * 9 + i, ph: t * 6 + i * 2, keo: .5 + .5 * Math.sin(t * 2 + i) });
    R(g, -V * .48, lung - V * .2, V * .72, V * .24, V * .03, '#7a3e1c'); St(g, vw * 2.2, VIEN);
    for (let i = 0; i < 6; i++) line(g, [[-V * .42 + i * V * .12, lung - V * .18], [-V * .42 + i * V * .12, lung + V * .02]], V * .028, '#4a220c');
    line(g, [[-V * .5, lung - V * .2], [V * .26, lung - V * .2]], V * .05, '#c8972e');
  }
  // dau
  const lac = di ? Math.sin(TAU * ph) * .05 : Math.sin(t * 1.1 + seed) * .03;
  g.save(); g.translate(V * .56, lung + V * .2); g.rotate(lac - rong * .18);
  // voi: chuoi dot thon dan
  const voiPt = []; let px = V * .24, py = V * .08, an = PI / 2 - .25;
  for (let i = 0; i <= 12; i++) { voiPt.push([px, py]); const u = i / 12; an += rong ? -.26 - .02 * Math.sin(t * 9) : (u > .62 ? -.3 : .02) + Math.sin(t * 2.2 + seed + i * .5) * .045; px += Math.cos(an) * V * .072; py += Math.sin(an) * V * .072; }
  const nga_ = (dx, col) => { for (const [w, c] of [[V * .085 + vw * 2, VIEN], [V * .085, col]]) { g.beginPath(); g.moveTo(V * .22 + dx, V * .18); g.quadraticCurveTo(V * .42 + dx, V * .5, V * .66 + dx, V * .34); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); } E(g, V * .66 + dx, V * .34, V * .022, V * .022, '#c8972e'); };
  nga_(V * .09, '#cfc2a4');
  g.beginPath(); g.moveTo(-V * .16, -V * .2); g.bezierCurveTo(V * .06, -V * .38, V * .34, -V * .26, V * .36, -V * .04); g.bezierCurveTo(V * .4, V * .14, V * .34, V * .24, V * .22, V * .26); g.bezierCurveTo(V * .06, V * .34, -V * .16, V * .26, -V * .16, -V * .2); g.closePath(); g.strokeStyle = VIEN; g.lineWidth = vw * 2.6; g.stroke(); g.fillStyle = da; g.fill();
  for (let i = 0; i < voiPt.length - 1; i++) { const w = V * lerp(.2, .07, i / 12); line(g, [voiPt[i], voiPt[i + 1]], w + vw * 2.4, VIEN); }
  for (let i = 0; i < voiPt.length - 1; i++) { const w = V * lerp(.2, .07, i / 12); line(g, [voiPt[i], voiPt[i + 1]], w, da); if (i > 2 && i % 2) { const [a, b] = [voiPt[i], voiPt[i + 1]], q = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2; line(g, [[a[0] - Math.cos(q) * w * .36, a[1] - Math.sin(q) * w * .36], [a[0] + Math.cos(q) * w * .36, a[1] + Math.sin(q) * w * .36]], vw, rgba('#2a1a1e', .45)); } }
  nga_(0, '#f2e8d0');
  // mat
  E(g, V * .18, -V * .08, V * .045, V * .036, '#f4ece0'); E(g, V * .19, -V * .075, V * .024, V * .028, VIEN); line(g, [[V * .11, -V * .15], [V * .26, -V * .11]], vw * 2.4, VIEN);
  // tai
  const vy = Math.sin(t * (kieu === 'xong' ? 9 : 2.6) + seed) * .14 + rong * .2;
  g.save(); g.translate(-V * .04, -V * .16); g.rotate(vy);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-V * .4, -V * .08, -V * .42, V * .4, -V * .14, V * .52); g.bezierCurveTo(V * .02, V * .46, V * .08, V * .24, 0, 0); g.closePath(); g.strokeStyle = VIEN; g.lineWidth = vw * 2.4; g.stroke(); g.fillStyle = toi(da, .1); g.fill();
  g.beginPath(); g.moveTo(-V * .03, V * .06); g.bezierCurveTo(-V * .28, V * .04, -V * .3, V * .32, -V * .13, V * .42); g.strokeStyle = rgba('#b0707a', .5); g.lineWidth = V * .05; g.stroke(); g.restore();
  g.restore();
  // quan tuong ngoi co, cam moc dieu khien
  if (o.quanTuong !== false) linh(g, V * .4, lung + V * .04 + h * .17, h * .72, { phe, kieu: 'cuoi', tu: rong ? 'reo' : 'chem', vk: 'moc', seed: seed * 5 + 3, ph: t * 4 + seed });
  g.restore();
}

// ===================== doi hinh va giap la ca =====================
// khoi quan xep hang. o: { x, y (chan hang truoc), h, cot, hang, dx, phe, phe2 (cu 4 nguoi mot), dir, kieu (ten hoac mang ten de tron), khien, tien (px da tien), co, seed }
function hangQuan(g, t, o) {
  const h = o.h || 260, cot = o.cot || 7, hang = o.hang || 3, dx = o.dx || h * .42, d = o.dir || 1, seed = o.seed || 3, kieu_ = o.kieu || 'dung';
  for (let r = hang - 1; r >= 0; r--) {
    const s = Math.pow(.86, r), y = o.y - r * h * .24;
    for (let i = 0; i < cot; i++) {
      const hh = H2(seed + r, i), x = o.x + ((i - (cot - 1) / 2) * dx + (hh - .5) * dx * .3 + (r % 2) * dx * .45) * s + d * (o.tien || 0) * s;
      const kieu = Array.isArray(kieu_) ? kieu_[Math.floor(H2(seed + 7, r * 29 + i) * kieu_.length)] : kieu_;
      const ph = t * (kieu === 'di' ? 7 : kieu === 'dung' ? 2 : 7.5) + (kieu === 'di' ? i * .5 + r : hh * TAU);
      if (o.co && i % (o.coMoi || 4) === 1 && r % 2 === 0) { line(g, [[x - d * h * .1 * s, y - h * .2 * s], [x - d * h * .1 * s, y - h * 1.5 * s]], h * .034 * s, VIEN); line(g, [[x - d * h * .1 * s, y - h * .2 * s], [x - d * h * .1 * s, y - h * 1.5 * s]], h * .018 * s, '#8a5a32'); laCo(g, x - d * h * .1 * s, y - h * 1.5 * s, h * .55 * s, h * .38 * s, t, i + r * 7, o.co, '#f4d35a', -d); }
      linh(g, x, y + (hh - .5) * h * .05, h * s * (.93 + .14 * H2(i, seed + r)), { phe: o.phe2 && (i + r) % 4 === 3 ? o.phe2 : o.phe, kieu, ph, dir: d, seed: seed * 31 + r * 13 + i, khien: o.khien });
    }
  }
}
// giap la ca co TIEN TRIEN: tung cap danh nhau, ben thua nga va nam lai, ben thang lan toi. Khong lap vong.
// u: {k, s, e, d} cua goc quay. o: { x0, x1 (mat tran di tu dau den dau), y, h, ta, ta2, giac, thang: 'ta'|'giac', ha: ti le bi ha (0..1), n: so cap moi hang, hang, cham: [giay tia lua], seed }
function giapLaCa(g, t, u, o) {
  const h = o.h || 300, n = o.n || 4, hang = o.hang || 3, seed = o.seed || 5, thang = o.thang || 'ta', ha = o.ha == null ? .55 : o.ha;
  const mat = lerp(o.x0 == null ? 440 : o.x0, o.x1 == null ? 640 : o.x1, eio(u.k));  // ta danh tu trai sang
  const phe = (ben, i) => ben === 'ta' ? (o.ta2 && i % 3 === 2 ? o.ta2 : o.ta || 'ta') : o.giac || 'giacCham';
  for (let r = hang - 1; r >= 0; r--) {
    const s = Math.pow(.82, r), y = (o.y || 1500) - r * h * .36, hs = h * s;
    for (let i = 0; i < n; i++) {
      const id = r * 17 + i, x = mat + ((i - (n - 1) / 2) * h * .95 + (r % 2) * h * .45 + (H2(seed, id) - .5) * h * .25) * s;
      const bi = H2(seed + 1, id) < ha, tn = u.s + (.18 + .66 * H2(seed + 2, id)) * u.d, q = bi ? t - tn : -1;
      const ben = { ta: -1, giac: 1 }, thua = thang === 'ta' ? 'giac' : 'ta', hon = thang === 'ta' ? 'ta' : 'giac';
      for (const b of ['giac', 'ta']) {
        const d = -ben[b], px = x + ben[b] * hs * .33, nhip = t * (6.5 + 2 * H2(seed + 3, id)) + id * 2.1 + (b === 'ta' ? 0 : 2.4);
        const opt = { phe: phe(b, i), dir: d, seed: seed * 7 + id * 2 + (b === 'ta' ? 0 : 1), ph: nhip };
        if (b === thua && q >= 0) {
          const w = clamp(q / .6, 0, 1), nx = px - d * hs * (.55 * eout(w)), ny = y - Math.sin(PI * w) * hs * .3;
          linh(g, nx, ny + (w >= 1 ? hs * .06 : 0), hs, Object.assign(opt, w < 1 ? { kieu: 'nga', ph: t * 14 + id, rot: -w * 1.45 } : { kieu: 'nga', ph: 1.1, rot: -1.45 }));
        } else if (b === hon && q >= 0) {
          const toi_ = d * hs * .4 * sm(clamp((q - .45) / .8, 0, 1));
          linh(g, px + toi_, y, hs, Object.assign(opt, q < .45 ? { kieu: 'reo' } : { kieu: 'dam', khien: true }));
        } else {
          const lun = Math.sin(t * 3 + id) * hs * .05;
          linh(g, px + lun, y, hs, Object.assign(opt, { kieu: Math.sin(t * 1.7 + id + (b === 'ta' ? 0 : PI)) > 0 ? 'chem' : (i + r) % 2 ? 'thu' : 'dam', khien: (i + r) % 2 === 0 }));
        }
      }
      if (q >= 0 && q < .3) tiaLua(g, x, y - hs * .45, hs * .5, q / .3, id);
    }
  }
  for (const [j, c] of (o.cham || []).entries()) { const a = t - c; if (a >= 0 && a < .3) tiaLua(g, mat + (H2(j, 5) - .5) * h * 2, (o.y || 1500) - h * (.4 + .5 * H2(j, 6)), h * .75, a / .3, j); }
}
// tia lua khi vu khi cham nhau; k = 0..1
function tiaLua(g, x, y, r, k, seed = 0) {
  glow(g, x, y, r * (1 - k * .6), '#fff0b0', 1 - k);
  for (let j = 0; j < 14; j++) { const an = j / 14 * TAU + seed, r0 = r * (.15 + k * .8), r1 = r0 + r * .5 * (1 - k); line(g, [[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an) * r1, y + Math.sin(an) * r1]], Math.max(1, r * .05 * (1 - k)), '#fff6d0'); }
}
// trong tran: nguoi danh dung ben trai; nhip = [giay] tung tieng trong (dat cung moc voi sfx)
function trongTran(g, x, y, h, t, nhip = [], phe = 'ta') {
  const sau = nhip.filter(c => t >= c).pop(), a = sau == null ? 9 : t - sau, truoc = nhip.find(c => c > t), cho = truoc == null ? 1 : truoc - t;
  // k: 0 = dui cham mat trong, .55 = nghi, 1 = gio cao; nay len muot roi moi gio cho tieng sau
  const nghi = .55 * sm(seg(a, .05, .3)), k = nghi + (1 - nghi) * clamp(1 - cho / .35, 0, 1) * sm(seg(a, .03, .16));
  linh(g, x - h * .52, y, h, { phe, kieu: 'vo', k, dir: 1, seed: 4 });
  g.save(); g.translate(x + h * .12, y - h * .36); const rung = a < .25 ? 1 + .05 * Math.sin(a * 80) * (1 - a * 4) : 1; g.scale(rung, rung);
  for (const d of [-1, 1]) { line(g, [[d * h * .14, h * .02], [d * h * .26, h * .36]], h * .06, VIEN); line(g, [[d * h * .14, h * .02], [d * h * .26, h * .36]], h * .034, '#6a3a1e'); }
  E(g, 0, 0, h * .31, h * .33, VIEN); E(g, 0, 0, h * .29, h * .31, '#8c2416'); E(g, -h * .02, 0, h * .22, h * .25, '#d9b98a'); E(g, -h * .02, 0, h * .22, h * .25, rg(g, -h * .08, -h * .08, 0, h * .3, ['rgba(255,240,210,.6)', 'rgba(120,70,30,.35)']));
  for (let i = 0; i < 16; i++) { const an = i / 16 * TAU; E(g, Math.cos(an) * h * .258, Math.sin(an) * h * .28, h * .014, h * .014, '#e8c060'); }
  E(g, -h * .02, 0, h * .07, h * .08, '#8c2416'); g.restore();
  if (a < .25) { g.strokeStyle = rgba('#fff2c0', .8 * (1 - a * 4)); g.lineWidth = h * .016; g.beginPath(); g.ellipse(x + h * .1, y - h * .36, h * (.34 + a * 1.4), h * (.36 + a * 1.4), 0, 0, TAU); g.stroke(); }
}
// thanh luy co cong. o: { x (giua), y (chan tuong), w, h (cao tuong), pha: 0..1 cong vo, t0Pha, linh: so linh tren mat thanh, phe, chay: 0..1, thang: [x lech] (thang mat thanh), phetan }
function thanhLuy(g, t, o) {
  const x = o.x == null ? 540 : o.x, y = o.y || 1350, w = o.w || 1200, hh = o.h || 520, gw = w * .24, gh = hh * .66, phe = o.phe || 'giacCham', top = y - hh;
  const rang = (x0, x1, yy, sz) => { for (let px = x0; px < x1 - sz * .3; px += sz * 1.6) { R(g, px, yy - sz, Math.min(sz, x1 - px), sz + 6, 4, '#8a7866'); St(g, 7, VIEN); } };
  // linh tren mat thanh (ve truoc rang tuong de chi lo nua nguoi)
  const nl = o.linh == null ? 10 : o.linh;
  for (let i = 0; i < nl; i++) { const px = x - w / 2 + (i + .5) / nl * w + (H2(i, 401) - .5) * 30; if (Math.abs(px - x) < gw * .7) continue; linh(g, px, top + hh * .14, hh * .36, { phe, kieu: i % 3 === 0 ? 'cung' : 'dung', ph: t * 2.5 + i, dir: px < x ? 1 : -1, seed: 90 + i }); }
  const tuong = (x0, x1) => {
    R(g, x0, top, x1 - x0, hh, 0, lg(g, 0, top, 0, y, ['#a89078', '#7a6454', '#4a3a34'])); St(g, 9, VIEN);
    g.save(); g.beginPath(); g.rect(x0, top, x1 - x0, hh); g.clip();
    const bh = hh / 9; for (let r = 0; r < 9; r++) for (let px = x0 - (r % 2) * bh * .9; px < x1; px += bh * 1.8) { const k = H2(Math.round(px), r); R(g, px + 3, top + r * bh + 3, bh * 1.8 - 6, bh - 6, 6, rgba(k > .5 ? '#d8c0a0' : '#2a1c18', .1 + .2 * H2(r, Math.round(px)))); line(g, [[px, top + r * bh], [px + bh * 1.8, top + r * bh]], 3, rgba('#1a100c', .45)); line(g, [[px, top + r * bh], [px, top + (r + 1) * bh]], 3, rgba('#1a100c', .35)); }
    g.restore();
  };
  tuong(x - w / 2, x - gw / 2); tuong(x + gw / 2, x + w / 2);
  rang(x - w / 2, x - gw / 2, top, hh * .085); rang(x + gw / 2, x + w / 2, top, hh * .085);
  // lau cong: tuong, mai cong
  tuong(x - gw * .72, x + gw * .72);
  for (const [dy, rong] of [[0, 1.08], [hh * .26, .82]]) { const yy = top - dy; if (dy) { R(g, x - gw * .52, yy - hh * .01, gw * 1.04, hh * .12, 4, '#6a2416'); St(g, 8, VIEN); for (let i = -3; i <= 3; i++) line(g, [[x + i * gw * .15, yy], [x + i * gw * .15, yy + hh * .1]], 9, '#3a1008'); }
    g.beginPath(); g.moveTo(x - gw * rong - 40, yy - hh * .02); g.quadraticCurveTo(x - gw * rong * .7, yy - hh * .05, x - gw * rong * .55, yy - hh * .15); g.lineTo(x + gw * rong * .55, yy - hh * .15); g.quadraticCurveTo(x + gw * rong * .7, yy - hh * .05, x + gw * rong + 40, yy - hh * .02); g.quadraticCurveTo(x, yy + hh * .01, x - gw * rong - 40, yy - hh * .02); g.closePath(); g.fillStyle = lg(g, 0, yy - hh * .15, 0, yy, ['#4a5058', '#262a32']); g.fill(); St(g, 9, VIEN);
    for (let i = -6; i <= 6; i++) line(g, [[x + i * gw * rong * .085, yy - hh * .14], [x + i * gw * rong * .15, yy - hh * .015]], 6, rgba('#000000', .35)); line(g, [[x - gw * rong * .55, yy - hh * .155], [x + gw * rong * .55, yy - hh * .155]], 14, '#8a3a24'); }
  // cong vom va hai canh
  const vom = () => { g.beginPath(); g.moveTo(x - gw / 2, y); g.lineTo(x - gw / 2, y - gh + gw / 2); g.arc(x, y - gh + gw / 2, gw / 2, PI, TAU); g.lineTo(x + gw / 2, y); g.closePath(); };
  vom(); g.fillStyle = '#120806'; g.fill(); St(g, 16, '#c4ac8c'); vom(); St(g, 5, VIEN);
  const pha = clamp(o.pha || 0, 0, 1);
  g.save(); vom(); if (pha <= 0) g.clip();
  for (const d of [-1, 1]) {
    g.save(); const p = ein(pha); g.translate(x + d * gw / 2, y); g.rotate(d * p * 1.25); g.translate(d * p * gw * .12, p * 26); g.translate(-(x + d * gw / 2), -y);
    const x0 = d < 0 ? x - gw / 2 : x; R(g, x0, y - gh, gw / 2, gh, 0, '#6a3a1e'); St(g, 8, VIEN);
    for (let i = 1; i < 5; i++) line(g, [[x0 + i * gw / 10, y - gh], [x0 + i * gw / 10, y]], 5, rgba('#1c0c04', .6));
    for (const q of [.18, .5, .8]) { line(g, [[x0, y - gh * q], [x0 + gw / 2, y - gh * q]], 20, '#33261e'); for (let i = 0; i < 4; i++) E(g, x0 + (i + .5) * gw / 8, y - gh * q, 7, 7, '#c8a84a'); }
    g.restore();
  }
  g.restore();
  if (o.t0Pha != null) { manhGo(g, x, y - gh * .45, t - o.t0Pha, 1, 9, 30); manhGo(g, x, y - gh * .2, t - o.t0Pha - .12, 1, 19, 20); buiMu(g, x, y, gw * 2.6, t, .9 * (1 - seg(t, o.t0Pha + .8, o.t0Pha + 2.4)) * (t > o.t0Pha ? 1 : 0), 7); }
  // thang mat thanh va linh leo
  for (const [j, lx] of (o.thang || []).entries()) { const bx = x + lx, tx = bx + (lx < 0 ? 70 : -70); for (const d of [-34, 34]) { line(g, [[bx + d, y + 30], [tx + d, top - 30]], 20, VIEN); line(g, [[bx + d, y + 30], [tx + d, top - 30]], 11, '#9a6a3a'); }
    for (let i = 1; i < 12; i++) { const q = i / 12; line(g, [[lerp(bx, tx, q) - 34, lerp(y + 30, top - 30, q)], [lerp(bx, tx, q) + 34, lerp(y + 30, top - 30, q)]], 9, '#7a4a28'); }
    for (let i = 0; i < 2; i++) { const q = fr(t * .16 + i * .5 + j * .23) * .8 + .1; linh(g, lerp(bx, tx, q), lerp(y + 30, top - 30, q) + hh * .1, hh * .34, { phe: o.phetan || 'ta', kieu: 'reo', ph: t * 9 + i + j, seed: 120 + i + j * 5 }); } }
  if (o.chay > 0) for (const [j, [fx, fy, fw, fh]] of [[-w * .32, -hh, 300, 260], [w * .28, -hh * 1.02, 260, 230], [0, -hh * 1.42, 280, 240], [-w * .12, -hh * .9, 160, 180]].entries()) if (o.chay > j * .2) { dongLua(g, x + fx, y + fy, fw, fh * clamp((o.chay - j * .2) * 3, 0, 1), t, 50 + j, 1); khoiCot(g, x + fx, y + fy - fh * .6, .8, t, { seed: j + 3, cao: 800, a: .6 }); }
}

// mat thanh tien canh (lo chau mai): y = mep tren lo chau mai; che chan tuong, lam cho dung cho cung thu
function matThanh(g, y, o = {}) {
  const sz = o.sz || 150;
  R(g, -40, y + sz * .8, W + 80, H - y, 0, lg(g, 0, y, 0, y + 500, ['#8a7464', '#4a3a34'])); St(g, 10, VIEN);
  for (let px = -60 + (o.lech || 0); px < W + 60; px += sz * 1.65) { R(g, px, y, sz, sz, 8, lg(g, 0, y, 0, y + sz, ['#b49c84', '#7a6454'])); St(g, 10, VIEN); line(g, [[px + 14, y + 16], [px + sz - 14, y + 16]], 9, rgba('#ffe8c8', .35)); }
  for (let r = 0; r < 6; r++) { const yy = y + sz * .8 + r * 110; line(g, [[-40, yy], [W + 40, yy]], 6, rgba('#1a100c', .5)); for (let px = -40 - (r % 2) * 110; px < W + 40; px += 220) line(g, [[px, yy], [px, yy + 110]], 6, rgba('#1a100c', .4)); }
}
// rung cay lam nen phuc kich: y = goc hang truoc; lay: do rung 0..1
function rungCay(g, t, y = 1000, lay = 0, seed = 1) {
  for (let r = 0; r < 3; r++) {
    const yy = y - (2 - r) * 75, s = .62 + r * .19, mau = [['#24361c', '#3a5428', '#587238'], ['#1e3018', '#33501f', '#56762e'], ['#182812', '#2c4a1c', '#4e7428']][r];
    for (let i = 0; i < 9; i++) {
      const k = seed + r * 20 + i, x = i * 142 - 30 + (H2(k, 1) - .5) * 90 + r * 45, cao = (230 + 170 * H2(k, 2)) * s, l = Math.sin(t * 21 + k) * 9 * lay + Math.sin(t * 1.3 + k) * 3;
      line(g, [[x, yy + 20], [x + l * .4, yy - cao * .7]], 26 * s, VIEN); line(g, [[x, yy + 20], [x + l * .4, yy - cao * .7]], 17 * s, '#5a3a22');
      for (const [dx, dy, rx] of [[-55, .72, 74], [52, .78, 80], [4, 1.02, 90], [-8, .72, 66]]) tanLa(g, x + dx * s + l, yy - cao * dy, rx * s, rx * .72 * s, mau, k + dx);
      for (const [dx, rx] of [[-44, 66], [46, 58]]) tanLa(g, x + dx * s, yy - 4, rx * s, rx * .55 * s, mau, k * 3 + dx);  // bui thap che goc cay
    }
  }
}

// ===================== tuong =====================
// bo giap dung san; taoTuong({ kieu, nv: {...them cho nv()}, ...ghi de }) tra ve doi tuong cho tuong()
const TUONG = {
  do:   { nv: { hair: '#1d1418', shirt: '#9a2c1c', mustache: '#1d1418', seed: 5 }, mu: ['#c8972e', '#8a5e18'], tua: '#d93424', giap: '#8a5a24', giap2: '#c8972e', choang: ['#b4261a', '#6e140e'], expr: 'det' },
  vang: { nv: { age: 'old', hair: '#8d8690', shirt: '#8a1f22', mustache: '#b9b2bd', seed: 8 }, mu: ['#d8a636', '#946418'], tua: '#e23a28', giap: '#7a2a1c', giap2: '#d8a636', choang: ['#d3a02a', '#8a5c10'], expr: 'det', rau: '#cfc8d2', minhQuang: true, dauHo: true, vay: true },
  luc:  { nv: { hair: '#1a1216', shirt: '#4c5a34', seed: 11 }, mu: ['#5a6070', '#343946'], tua: '#e0b040', giap: '#6e643c', giap2: '#a89a5a', choang: ['#56602e', '#2e361a'], expr: 'smug' },
  cham: { nv: { hair: '#22161a', shirt: '#24487e', mustache: '#22161a', stubble: true, seed: 14 }, mu: ['#aab2be', '#626a78'], tua: '#d93424', giap: '#3e4c6a', giap2: '#9aa6ba', choang: ['#2c4f8c', '#14264a'], expr: 'smug', chop: true, long: true, vay: true },
};
function taoTuong(o = {}) {
  const T = Object.assign({}, TUONG[o.kieu || 'do'], o); T.nv = nv(Object.assign({ age: 'adult', hairStyle: 'short', shirtType: 'baba', pants: '#2c2030', shoe: '#2a1a14' }, TUONG[o.kieu || 'do'].nv, o.nv || {})); return T;
}
const _tam = [];
function _lop(i, g) { if (!_tam[i]) _tam[i] = cv(g.canvas.width, g.canvas.height); const x = _tam[i].getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, _tam[i].width, _tam[i].height); return x; }
// ve fn(g) roi boc mot vien dam nhu linh, de tuong (net mem) va linh cung mot kieu. box = [x0,y0,x1,y1] toa do hien tai, bo trong = ca khung
function vien(g, fn, r = 6, box) {
  const a = _lop(0, g), m = g.getTransform(); a.setTransform(m); fn(a); a.setTransform(1, 0, 0, 1, 0, 0);
  const b = _lop(1, g); let x0 = 0, y0 = 0, x1 = a.canvas.width, y1 = a.canvas.height;
  if (box) { const p = m.transformPoint({ x: box[0], y: box[1] }), q = m.transformPoint({ x: box[2], y: box[3] }); x0 = Math.max(0, Math.floor(p.x)); y0 = Math.max(0, Math.floor(p.y)); x1 = Math.min(x1, Math.ceil(q.x)); y1 = Math.min(y1, Math.ceil(q.y)); }
  if (x1 - x0 < 2 || y1 - y0 < 2) return;
  b.drawImage(a.canvas, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); b.globalCompositeOperation = 'source-in'; b.fillStyle = VIEN; b.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 8; i++) { const an = i * PI / 4; g.drawImage(b.canvas, x0, y0, x1 - x0, y1 - y0, x0 + Math.cos(an) * r * m.a, y0 + Math.sin(an) * r * m.a, x1 - x0, y1 - y0); }
  g.drawImage(a.canvas, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); g.restore();
}
function kiemTuong(g, x, y, goc, L, t) {
  g.save(); g.translate(x, y); g.rotate(goc);
  line(g, [[-L * .22, 0], [0, 0]], L * .1, VIEN); line(g, [[-L * .2, 0], [0, 0]], L * .06, '#4a2a18'); E(g, -L * .24, 0, L * .055, L * .055, '#e8c060');
  P(g, [[0, -L * .055], [L * .7, -L * .075], [L, -L * .005], [L * .78, L * .05], [0, L * .045]], '#e8eef4'); St(g, Math.max(2, L * .022), VIEN); line(g, [[L * .05, -L * .012], [L * .78, -L * .022]], L * .016, '#a8b4c4');
  line(g, [[0, -L * .11], [0, L * .1]], L * .07, VIEN); line(g, [[0, -L * .1], [0, L * .09]], L * .045, '#e8b83a');
  g.restore();
}
// tuong nua nguoi tien canh. T: tu taoTuong(). o: { x, z (co), cao (cang lon nhan vat cang thap), tu: 'dung'|'chi'|'giuong'|'chem', k (0..1 cho 'chem'), face, expr, talk, hl, hr, kl, kr }
function tuong(g, T, t, o = {}) {
  // tuong khong dung tron: nhun, nghieng dau, tay trai ra hieu khi noi
  const tu = o.tu || 'dung', z = o.z || 2.2, x = (o.x == null ? 540 : o.x) + Math.sin(t * 2.1) * 18, coNoi = 'talk' in o;
  o = Object.assign({ tilt: Math.sin(t * 2.3) * .06 }, o);
  if (o.hl == null && coNoi) o.hl = [-98 - Math.sin(t * 2.2) * 14, -6 + Math.sin(t * 3.1) * 30];  // tay ra hieu trong ca goc co loi thoai (on dinh, khong bat tat theo mieng)
  let hr = o.hr, goc = null;
  if (tu === 'giuong') { hr = [96, -68 + Math.sin(t * 4) * 24]; goc = -1.35 + Math.sin(t * 4) * .14; }
  else if (tu === 'chi') { hr = [118, -22 + Math.sin(t * 2.4) * 4]; goc = -.28; }
  else if (tu === 'chem') { const k = eio(o.k == null ? 0 : o.k); hr = [lerp(70, 110, Math.sin(PI * k)), lerp(-110, 50, k)]; goc = lerp(-2.0, .75, k); }
  let kq;
  const ve = g2 => { kq = _veTuong(g2, T, t, Object.assign({}, o, { x, z, hr, kr: goc != null ? undefined : o.kr }));
    if (goc != null) { const [hx, hy] = kq.hands.r, s = kq.s; kiemTuong(g2, hx, hy, goc, 250 * s, t); E(g2, hx, hy, 17 * s, 16 * s, VIEN); E(g2, hx, hy, 14 * s, 13 * s, T.nv.skin); for (let i = 0; i < 3; i++) line(g2, [[hx - 8 * s + i * 7 * s, hy - 1 * s], [hx - 7 * s + i * 7 * s, hy + 10 * s]], 2 * s, rgba('#5a1c10', .6)); }
    return kq; };
  if (o.vien === false) return ve(g);
  vien(g, ve, o.vien || 6); return kq;
}

return { NGUA, ngua, hangKy, voi, CAM, P3, MOOD, PHE, THUYEN, H2, canhSong, canhDat, troiS, nuiS, songS, matCat, trieuRut, banDo, anhNuoc, toeNuoc, botNuoc, dongLua, khoiCot, khoiNen, tanLuaKhung, muaRoi, rungMay, manhGo, buiMu, muiTenBay, loatTen, tenBan, cungThu, laCo, linh, hangQuan, giapLaCa, tiaLua, trongTran, thanhLuy, matThanh, rungCay, thuyen, thuyenNhe, hamDoi, beLua, veThan, lanCan, bui_lau, mayBay, coc, cocVe, xep, theNam, bangTen, TUONG, taoTuong, tuong, vien };
})();
