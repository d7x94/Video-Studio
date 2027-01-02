// main.js - dong thoi gian, phu de, chuyen canh, bia
const CANVAS = document.getElementById('c');
const CTX = CANVAS.getContext('2d');
const MOC = DATA.moc.scenes, TL = DATA.timeline;
const TOTAL = TL.total;
const nz = w => w.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '');
// tim moc cua tieng (hoac cum tieng) trong loi doc canh s, khong phan biet hoa thuong va dau cau.
// Tieng xuat hien nhieu lan thi BAT BUOC ghi lan: tung co Q(2,'Ba') bat nham "thu ba" va bang luat sang sai o.
function W_(s, word, nth) { const key = word.split(' ').map(nz); const ws = MOC[s - 1].words; const hit = []; for (let i = 0; i < ws.length; i++) if (key.every((k, j) => ws[i + j] && nz(ws[i + j].w) === k)) hit.push([ws[i], ws[i + key.length - 1]]); if (nth == null && hit.length > 1) throw new Error(`"${word}" canh ${s} co ${hit.length} cho (${hit.map((h, i) => `lan ${i + 1}: ${h[0].s} s`).join(', ')}): ghi ro lan, vd Q(${s}, '${word}', 1)`); const r = hit[(nth || 1) - 1]; if (!r) throw new Error(`khong thay tu "${word}" canh ${s}`); return r; }
const Q = (s, w, n) => W_(s, w, n)[0].s;
const QE = (s, w, n) => W_(s, w, n)[1].e;
const SC = s => s === 1 ? 0 : TL.scenes[s - 1].start - .3;
// khau hinh khi noi cau trong ngoac cua canh s
function noi(t, s) { let inq = false; for (const w of MOC[s - 1].words) { if (w.w.includes('“')) inq = true; if (inq && t >= w.s && t <= w.e + .03) { const d = Math.max(.12, w.e - w.s); return .25 + .75 * Math.abs(Math.sin((t - w.s) / d * Math.PI * Math.max(1, Math.round(d / .22)))); } if (w.w.includes('”')) inq = false; } return 0; }

// do mo mieng 0..1 theo am luong giong that cua canh n (phim thoai); ngoai cau thi 0
function miengTo(t, n) { const e = DATA.mieng && DATA.mieng[n - 1]; return (e && e[Math.floor((t - TL.scenes[n - 1].start) * 30)]) || 0; }
// vai dang noi (kb.json "thoai") cua canh n
const vaiCanh = n => (DATA.vai && DATA.vai[n - 1]) || null;

// ---------- mot cu may: K = [[t, x, y, z], ...] tang dan theo t; z noi suy theo log de lao xa gan deu tay ----------
function mayLien(t, K, rung = 5) {
  let i = 0; while (i + 2 < K.length && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1] || a, k = sm(seg(t, a[0], Math.max(b[0], a[0] + 1e-3)));
  const z = Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), k)), y = lerp(a[2], b[2], k) + noise(t * .5, 2) * rung / z;
  return makeCam({ x: lerp(a[1], b[1], k) + noise(t * .55, 1) * rung / z, y, z, eye: y });
}
let _lien;
// ve the gioi theo mot cu may; may di nhanh thi trung binh nhieu vi tri may (nhoe chuyen dong). Luc soat hinh chi ve mot lan.
function veLien(g, t, K, ve) {
  const C = mayLien(t, K), C0 = mayLien(Math.max(0, t - 1 / 60), K), C1 = mayLien(t + 1 / 60, K);
  const p0 = proj(C0, C.x, C.y, 0), p1 = proj(C1, C.x, C.y, 0), v = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.abs(C1.z / C0.z - 1) * 500;
  if (v < 20 || typeof layMau === 'function') return ve(g, C, t);
  if (!_lien) _lien = cv(W, H); const x = _lien.getContext('2d'), n = Math.min(14, 2 + Math.ceil(v * .5 / 7));
  for (let i = 0; i < n; i++) { x.save(); x.clearRect(0, 0, W, H); ve(x, mayLien(t + (i / (n - 1) - .5) / 60, K), t); x.restore(); g.save(); g.globalAlpha = 1 / (i + 1); g.drawImage(_lien, 0, 0); g.restore(); }
}

const SHOTS = VIDEO.shots(Q, QE, SC).sort((a, b) => a.t - b.t);
SHOTS.forEach((s, i) => s.end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : TOTAL);

// ---------- phu de ----------
const CUM = [];
const _daiCum = a => a.map(x => x.w).join(' ').length;
// chia mot ve cau thanh cac cum can bang (<= 22 ky tu), khong de 1 tieng mo coi, khong tach so khoi don vi
function _chiaVe(ve) {
  const n = Math.ceil(_daiCum(ve) / 22); if (n <= 1) return [ve];
  let best = null;
  const thu = (st, parts) => {
    if (parts.length === n - 1) { const all = [...parts, ve.slice(st)]; let c = 0; for (const [i, p] of all.entries()) { const l = _daiCum(p); c += l * l; if (p.length < 2) c += 500; if (l > 24) c += (l - 24) * 200; if (i < all.length - 1 && /\d/.test(p[p.length - 1].w)) c += 800; } if (!best || c < best.c) best = { c, all }; return; }
    for (let e = st + 1; e < ve.length; e++) thu(e, [...parts, ve.slice(st, e)]);
  };
  thu(0, []); return best ? best.all : [ve];
}
MOC.forEach((sc, canh) => { const ws = sc.sub || sc.words; let ve = []; const ves = [];
  ws.forEach((w, i) => { ve.push(w); if (/[,.;:!?…][”"]?$/.test(w.w) && !(w.w === ':') && !/^\d+$/.test(ws[i + 1] ? ws[i + 1].w : '') || i === ws.length - 1) { ves.push(ve); ve = []; } });
  // gop ve ngan voi ve sau neu chua ket cau
  for (let i = 0; i < ves.length - 1; i++) if (ves[i].length < 3 && !/[.!?…][”"]?$/.test(ves[i][ves[i].length - 1].w) && _daiCum(ves[i]) + _daiCum(ves[i + 1]) <= 30) { ves.splice(i, 2, [...ves[i], ...ves[i + 1]]); i--; }
  ves.forEach(v => _chiaVe(v).forEach(c => CUM.push({ w: c, s: c[0].s, e: c[c.length - 1].e, canh: canh + 1 })));
});
CUM.forEach((c, i) => c.hide = Math.min(CUM[i + 1] ? CUM[i + 1].s : TOTAL, c.e + .45));
// tieng thu i trong cum co dang sang khong: tat dung luc tieng sau bat, khong bao gio hai tieng cung sang
function dangSang(ws, i, t) { const sau = ws[i + 1]; return t >= ws[i].s - .03 && t < Math.min(ws[i].e + .05, sau ? sau.s - .03 : Infinity); }
function phuDe(g, t) {
  const c = CUM.find(c => t >= c.s - .06 && t < c.hide - .06); if (!c) return;
  let size = 70; const y0 = VIDEO.subY || 1470; g.save(); g.font = FONT(size, 900); { const tw = c.w.reduce((a, w) => a + g.measureText(w.w).width, 0) + 18 * (c.w.length - 1); if (tw > 860 && tw < 1060) { size = Math.floor(70 * 858 / tw); g.font = FONT(size, 900); } }
  const words = c.w.map((w, i) => ({ w: w.w, on: dangSang(c.w, i, t), s: w.s, e: w.e, wd: g.measureText(w.w).width }));
  const sp = 18, max = 860; const rows = [[]]; let x = 0;
  for (const w of words) { if (x + w.wd > max && rows[rows.length - 1].length) { rows.push([]); x = 0; } rows[rows.length - 1].push(w); x += w.wd + sp; }
  const pop = .86 + .14 * back(seg(t, c.s - .06, c.s + .14));
  g.translate(W / 2, y0); g.scale(pop, pop);
  const acc = (VIDEO.mauVai && VIDEO.mauVai[vaiCanh(c.canh)]) || VIDEO.accent || '#ffd84a';
  rows.forEach((r, ri) => { const tw = r.reduce((a, w) => a + w.wd, 0) + sp * (r.length - 1); let x = -tw / 2; const y = (ri - (rows.length - 1) / 2) * 92;
    for (const w of r) { const on = w.on; const said = t >= w.s - .03; const k = on ? 1 + .09 * Math.sin(Math.PI * seg(t, w.s, w.s + .22)) : 1;
      chu(g, w.w, x + w.wd / 2, y, size, { s: k, fill: on ? acc : said ? '#ffffff' : '#ece6f6', lw: 16, stroke: '#1d0f2e' }); x += w.wd + sp; } });
  g.restore();
}
function tieuDe(g, t) {
  if (t > 2.0 || !VIDEO.title) return; const out = seg(t, 1.7, 2.0); g.save(); g.globalAlpha = 1 - out; g.translate(0, -out * 60);
  const lines = VIDEO.title.split('|'), size = VIDEO.titleSize || 92, y0 = VIDEO.titleY || 300;
  g.fillStyle = lg(g, 0, 0, 0, y0 + 300, ['rgba(16,6,30,.5)', 'rgba(16,6,30,.28)', 'rgba(16,6,30,0)']); g.fillRect(0, 0, W, y0 + 300);
  lines.forEach((l, i) => { const k = VIDEO.titlePop ? back(seg(t, .02 + i * .12, .34 + i * .12)) : 1; chu(g, l, W / 2, y0 + i * size * 1.18, size, { s: .55 + .45 * k, rot: -.025, fill: i === lines.length - 1 ? (VIDEO.accent || '#ffd84a') : '#fff', lw: 20, stroke: '#24103c' }); });
  g.restore();
}

let _prev;
function drawShot(g, i, t) { const s = SHOTS[i]; g.save(); g.clearRect(0, 0, W, H); ASANG = docAnhSang(s.anhSang !== undefined ? s.anhSang : VIDEO.anhSang); g.save(); s.draw(g, t, { k: seg(t, s.t, s.end), s: s.t, e: s.end, d: s.end - s.t, a: t - s.t }); g.restore(); hauKySang(g, t); ASANG = null; g.restore(); }
function frame(t, subs = true) {
  let i = SHOTS.length - 1; while (i > 0 && SHOTS[i].t > t) i--;
  const s = SHOTS[i], a = t - s.t, tr = s.in || 'cut';
  if (tr === 'dissolve' && a < .25 && i > 0) { drawShot(CTX, i - 1, t); if (!_prev) _prev = cv(W, H); const x = _prev.getContext('2d'); drawShot(x, i, t); CTX.save(); CTX.globalAlpha = sm(a / .25); CTX.drawImage(_prev, 0, 0); CTX.restore(); }
  else if (tr === 'whip' && i > 0 && a < .2) { if (!_prev) _prev = cv(W, H); const x = _prev.getContext('2d'); const k = a / .2; drawShot(x, k < .5 ? i - 1 : i, k < .5 ? s.t - .001 : t); const off = k < .5 ? -ein(k * 2) * 520 : (1 - eout(k * 2 - 1)) * 520, sp = Math.sin(Math.PI * k); const ve3 = o => { CTX.drawImage(_prev, o, 0); for (const d of [-1, 1]) { CTX.save(); CTX.translate(o + W / 2 + d * W, 0); CTX.scale(-1, 1); CTX.drawImage(_prev, -W / 2, 0); CTX.restore(); } }; ve3(off); CTX.save(); for (let j = 1; j <= 14; j++) { CTX.globalAlpha = .16 * (1 - j / 16); ve3(off + j * 15 * sp * (k < .5 ? 1 : -1)); } CTX.restore(); }
  else drawShot(CTX, i, t);
  if (tr === 'fade' && a < .5) { CTX.fillStyle = rgba('#0c0618', 1 - a / .5); CTX.fillRect(0, 0, W, H); }
  if (tr === 'flash' && a < .14) { CTX.fillStyle = rgba('#fff6e0', (1 - a / .14) * .35); CTX.fillRect(0, 0, W, H); }
  if (tr === 'iris' && a < .55) { const r = eout(a / .55) * 1300; CTX.save(); CTX.fillStyle = '#0c0618'; CTX.beginPath(); CTX.rect(0, 0, W, H); CTX.arc(W / 2, H * .45, r, 0, TAU, true); CTX.fill(); CTX.restore(); }
  hatFilm(CTX);
  if (subs) { tieuDe(CTX, t); phuDe(CTX, t); }
  if (t > TOTAL - .35) { CTX.fillStyle = rgba('#0c0618', seg(t, TOTAL - .35, TOTAL)); CTX.fillRect(0, 0, W, H); }
}
window.renderAt = t => frame(t);
window.renderCover = () => { CTX.save(); CTX.clearRect(0, 0, W, H); ASANG = docAnhSang(VIDEO.anhSangBia !== undefined ? VIDEO.anhSangBia : VIDEO.anhSang); CTX.save(); VIDEO.cover(CTX); CTX.restore(); ASANG = null; CTX.restore(); hatFilm(CTX); };
window.audioSpec = () => { const a = VIDEO.audio(Q, QE, SC); return JSON.stringify(Object.assign({ total: TOTAL, music: VIDEO.music, sfx: [], amb: [], silence: [] }, a)); };
window.kiemDung = () => `dung OK: ${SHOTS.length} goc, ${TOTAL.toFixed(1)} s, goc dai nhat ${Math.max(...SHOTS.map(s => s.end - s.t)).toFixed(1)} s`;
window.ready = Promise.all(['ẤỆử', 'abc', 'ąđ'].flatMap(c => [document.fonts.load('800 60px BVP', c), document.fonts.load('700 60px BVP', c)])).then(() => document.fonts.load('900 60px BVP', 'ẤỆử')).then(() => document.fonts.load('900 60px BVP', 'abc')).then(() => true);
