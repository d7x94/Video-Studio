// phim.js - noi moi thu thanh mot ham khung(t): canh, may quay, dien xuat theo moc loi, hieu ung, phu de.
const D = window.DATA, TL = {}, MOC = {}; D.timeline.scenes.forEach(s => TL[s.id] = s); D.moc.scenes.forEach(s => MOC[s.id] = s.words); const LOI = {}; D.kich.scenes.forEach(s => LOI[s.id] = s);
const TOTAL = D.timeline.total, FPS = 30;
const _bo = s => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').trim();
// moc: BD(id) bat dau cau, KT(id) het cau, Q(id, 'cum', lan) giay cum tu duoc noi
const BD = id => { if (!TL[id]) throw new Error('khong co cau ' + id); return TL[id].start; }, KT = id => BD(id) + TL[id].duration;
const Q = (id, cum, lan = 1) => { BD(id); const w = MOC[id].map(x => _bo(x.w)), c = _bo(cum).split(' '); let n = 0; for (let i = 0; i + c.length <= w.length; i++) if (c.every((x, j) => w[i + j] === x) && ++n === lan) return MOC[id][i].s; throw new Error(`khong thay "${cum}" trong ${id}`); };
let PHIM = null; const dungPhim = f => { PHIM = f; };

// ---- may quay: [[t, {x,y,z,mo,roll}, d]] : bat dau di chuyen luc t, xong sau d giay (d = 0: dat thang) ----
function mayLuc(c, t) { const ds = c.may[KHO]; let S = { x: 0, y: -430, z: 1, mo: 0, roll: 0 }; ds.forEach(([a, p, d = .5, kieu], i) => { if (i === 0) { S = { ...S, ...p }; return; } if (t < a) return; const k = kieu === 'giat' ? back((t - a) / d, 1.1) : sm((t - a) / d), b = { ...S, ...p }; S = Object.fromEntries(Object.keys(b).map(q => [q, lerp(S[q] ?? 0, b[q], k)])); }); return S; }

// ---- dien xuat ----
const TT0 = { x: 0, y: 0, s: 1, quay: 0, gat: 0, ngoeo: 0, nghieng: 0, nen: 0, nhay: 0, phong: 0, tai: 0, duoi: 0, dauX: 0 };
const quayGoc = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * k; };
const tronTay = (a, b, k) => { if (!a || !b || Array.isArray(a) || Array.isArray(b)) { if (Array.isArray(a) && Array.isArray(b)) return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), k < .5 ? a[2] : b[2]]; return k < .5 ? a : b; } const ex = a.ex != null && b.ex != null; return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), k: k < .45 ? a.k : b.k, a: quayGoc(a.a, b.a, k), ex: ex ? lerp(a.ex, b.ex, k) : k > .7 ? b.ex : null, ey: ex ? lerp(a.ey, b.ey, k) : k > .7 ? b.ey : null }; };
const RAY = {};
function chuanBi() {
  for (const id in PHIM.vai) { const v = PHIM.vai[id], N = v.nv, meo = N.loai === 'meo'; const keys = (v.dien || []).map((k, i) => ({ t: k[0], p: k[1], o: k[2] || {}, i: 100 + i }));
    // mat nguoi noi doi truoc loi 0,2 giay; nguoi nghe phan ung sau 0,3 giay (hoac dung cum tu khai o "luc")
    for (const s of D.kich.scenes) { if (s.vai === id && s.mat) keys.push({ t: BD(s.id) - .2, p: { mat: s.mat }, o: { d: .12, tuDong: true }, i: 0 }); const r = (s.phan_ung || {})[id]; if (r) { const p = typeof r === 'string' ? { mat: r } : r; keys.push({ t: p.luc ? Q(s.id, p.luc) : BD(s.id) + .3, p: Object.fromEntries(Object.entries(p).filter(([q]) => q !== 'luc')), o: { d: .14, tuDong: true }, i: 0 }); } }
    keys.sort((a, b) => a.t - b.t || a.i - b.i); let cur = { ...TT0, ...(v.dau || {}) }; const chuan = p => { const r = { ...p }; if (r.mat !== undefined) r.mat = layMat(r.mat); if (!meo && N.loai !== 'vat') for (const [q, s] of [['tayT', -1], ['tayP', 1]]) if (r[q] !== undefined) r[q] = layTay(r[q], s); return r; };
    cur = { ...cur, ...chuan({ mat: cur.mat || 'thuong', ...(meo ? {} : { tayT: cur.tayT || 'buong', tayP: cur.tayP || 'buong' }) }) }; const ds = [{ t: -1, p: cur, o: {} }]; for (const k of keys) { cur = { ...cur, ...chuan(k.p) }; ds.push({ ...k, p: cur }); } RAY[id] = ds; }
}
function noiSuy(id, t) { const ds = RAY[id]; let S = ds[0].p;
  for (let i = 1; i < ds.length; i++) { const { t: a, p, o } = ds[i], d = o.d ?? .16, dd = o.da ? (o.da === true ? .22 : o.da) : 0; if (t < a - dd) break;
    if (t < a) { const k = Math.sin(Math.PI * .5 * (t - a + dd) / dd); S = { ...S, nen: S.nen + .09 * k, nghieng: S.nghieng - (p.nghieng - S.nghieng) * .35 * k, x: S.x - Math.sign(p.x - S.x) * Math.min(24, Math.abs(p.x - S.x) * .1) * k, gat: S.gat + .4 * k }; break; }
    const u = (t - a) / d, k = o.deu ? clamp(u) : o.em ? sm(u) : back(u, o.nay ?? 1.6), k1 = clamp(u); const R1 = {}; for (const q in p) { const x = S[q], y = p[q]; R1[q] = q === 'mat' ? tron(x, y, sm(u)) : q === 'tayT' || q === 'tayP' ? tronTay(x, y, k) : typeof y === 'number' ? lerp(x ?? 0, y, k) : (k1 < .5 ? x : y); }
    if (!o.tuDong && !o.em && !o.deu && u < 2.6) R1.nen = (R1.nen || 0) - .075 * Math.sin(Math.PI * clamp(u)) + .045 * Math.sin(Math.PI * clamp(u - 1)) ; if (o.nhay) { const v = clamp((t - a) / (o.dNhay || .34)); R1.nhay = (R1.nhay || 0) + o.nhay * 4 * v * (1 - v); } S = R1; }
  return S; }
function tuThe(id, t) { const v = PHIM.vai[id], S = { ...noiSuy(id, t) }; // toc, khan, duoi dong tre theo chuyen dong dau
  let tre = 0, tY = 0; const vt = u => { const a = noiSuy(id, u), b = noiSuy(id, u - .05); return [(a.x - b.x) + (a.quay - b.quay) * 70 + (a.nghieng - b.nghieng) * 600 + (a.ngoeo - b.ngoeo) * 260 + (a.dauX - b.dauX), (a.nhay - b.nhay) + (b.nen - a.nen) * 260]; }; for (let i = 0; i < 6; i++) { const q = i * .07, w = Math.exp(-q * 5) * Math.cos(q * 15), [dx, dy] = vt(t - q); tre += dx * w; tY += dy * w; } S.tre = clamp(tre * .8, -46, 46); S.treY = clamp(tY * .5, -30, 30);
  const s = D.kich.scenes.find(s => s.vai === id && t >= BD(s.id) - .02 && t <= KT(s.id) + .05); if (s) { const e = D.bien[s.id], i = (t - BD(s.id)) * FPS, a = e[clamp(Math.floor(i), 0, e.length - 1)] || 0, b = e[clamp(Math.floor(i) + 1, 0, e.length - 1)] || 0; S.noi = lerp(a, b, i % 1) * (s.het ? 1 : .8); S.nhip = hash(Math.floor(t * 9)); S.gat = (S.gat || 0) + S.noi * .5; }
  const sd = v.nv.seed || 1, ck = 2.6 + hash(sd) * 1.4, ph = (t + sd) % ck; S.chop = ph < .13 && S.mat.kieu === 'thuong' && S.mat.mo > .7 && S.mat.mo < 1.25 ? Math.abs(ph / .13 * 2 - 1) : 1; S.sang = v.sang ?? BOI[(canhLuc(t).boi || PHIM.boi)].sang; return S; }

const canhLuc = t => { let i = PHIM.canh.length - 1; while (i > 0 && PHIM.canh[i].t > t) i--; return PHIM.canh[i]; };
const hieuLuc = (c, t) => [...(PHIM.hieu || []), ...(c.hieu || [])].map(e => ({ ...e, d: e.d ?? HIEU[e.k].d })).filter(e => t >= e.t && t < e.t + e.d);
function rungMay(c, t) { let x = 0, y = 0, r = 0; for (const e of [...(PHIM.hieu || []), ...(c.hieu || [])]) if (e.k === 'rung') { const d = e.d ?? .35, u = (t - e.t) / d; if (u >= 0 && u < 1) { const a = (e.a ?? 22) * Math.pow(1 - u, 1.6); x += Math.sin((t - e.t) * 95) * a; y += Math.cos((t - e.t) * 83) * a; r += Math.sin((t - e.t) * 70) * a * .0006; } } return [x, y, r]; }
function veCanh(g, c, t) {
  g.save(); g.fillStyle = '#140a18'; g.fillRect(0, 0, W, H); const C = mayLuc(c, t), [rx, ry, rr] = rungMay(c, t); C.rx = rx; C.ry = ry; C.roll += rr; const bn = c.boi || PHIM.boi, B = BOI[bn], o = { ...(PHIM.bo || {}), ...(c.bo || {}) }; o.denSang = typeof o.denSang === 'function' ? o.denSang(t) : o.denSang;
  const ds = [], an = c.an || []; B.ve(g, C, t, o);
  for (const id in PHIM.vai) { if (an.includes(id)) continue; const T = { ...tuThe(id, t), ...((c.vai || {})[id] || {}) }; if (T.an) continue; ds.push({ thu: T.thu ?? T.y, f: g => veVai(g, PHIM.vai[id].nv, T, t) }); }
  for (const v of [...(PHIM.vat || []), ...(c.vat || [])]) if ((v.tu ?? -1) <= t && t < (v.den ?? 1e9)) ds.push({ thu: v.thu ?? 0, f: g => v.ve(g, t) });
  ds.sort((a, b) => a.thu - b.thu); vaoLop(g, C, 1, g => { for (const x of ds) { g.save(); x.f(g); g.restore(); } }); B.truoc(g, C, t, o); B.tienCanh(g, C, t, o);
  const hs = hieuLuc(c, t); vaoLop(g, C, 1, g => { for (const e of hs) if (!HIEU[e.k].mh) { g.save(); HIEU[e.k].ve(g, e, (t - e.t) / e.d, t); g.restore(); } });
  const tg = c.tong || PHIM.tong || [[0, 'am']]; let w = []; tg.forEach(([a, ten, d = .4], i) => { if (!i) { w = [[ten, 1]]; return; } const k = sm((t - a) / d); if (k > 0) { w = w.map(([n, x]) => [n, x * (1 - k)]); w.push([ten, k]); } });
  let roi = null; if (c.roi) { const [X, Y, R1, a = 1, p = 1] = typeof c.roi === 'function' ? c.roi(t) : c.roi; roi = { x: W / 2 + (X - C.x * p) * C.z, y: H / 2 + (Y - C.y) * C.z, r: R1 * C.z, a }; }
  phuTong(g, w, roi); if (!o.dem && c.bui !== 0) buiSang(g, C, t);
  for (const e of hs) if (HIEU[e.k].mh) { g.save(); HIEU[e.k].ve(g, e, (t - e.t) / e.d, t); g.restore(); }
  if (c.phu) c.phu(g, t, C); g.restore(); }

// ---- phu de: mau theo vai, cau het to hon, hoa, hoi nghieng ----
function phuDe(g, t) { if (!D.dotChu) return; const c = D.phude.find(c => t >= c.s - .04 && t < c.hien); if (!c) return; const v = D.kich.vai[c.vai] || {}, het = c.het; let co = K(68, 60) * (het ? 1.45 : 1); const s = het ? c.chu.toLocaleUpperCase('vi') : c.chu, max = K(900, 1300); g.font = FONT(co); let dong = [s];
  if (g.measureText(s).width > max) { const w = s.split(' '); let tot = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(g.measureText(a).width, g.measureText(b).width); if (m < tot) { tot = m; dong = [a, b]; } } if (tot > max) co *= max / tot; }
  const k = back(seg(t, c.s - .04, c.s + (het ? .14 : .1)), het ? 2.6 : 1.4), y0 = H * K(.735, .86); dong.forEach((d, i) => chu(g, d, W / 2, y0 + (i - (dong.length - 1) / 2) * co * 1.22, co, { s: .72 + .28 * k, xien: het ? .1 : 0, rot: het ? -.025 : 0, c: v.mau || '#ffffff', lw: co * .27 })); }

const _g = document.getElementById('c').getContext('2d');
let _hat; function hatFilm(g, t) { if (!_hat) { _hat = []; for (let k = 0; k < 3; k++) { const c = cv(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256), r = rng(9 + k); for (let i = 0; i < d.data.length; i += 4) { const v = r() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 8; } x.putImageData(d, 0, 0); _hat.push(c); } } g.fillStyle = g.createPattern(_hat[Math.floor(t * 12) % 3], 'repeat'); g.fillRect(0, 0, W, H); }
window.khung = (t, o = {}) => { const g = _g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; veCanh(g, canhLuc(t), t); hatFilm(g, t); if (!o.khongChu) phuDe(g, t); };
window.bia = () => { const b = PHIM.bia; if (!b) throw new Error('PHIM chua khai bia'); const g = _g; veCanh(g, b.canh || canhLuc(b.t), b.t); if (b.ve) b.ve(g); };
window.tomTat = () => { const cs = PHIM.canh; return { total: TOTAL, kho: KHO, canh: cs.map((c, i) => ({ t: c.t, het: cs[i + 1] ? cs[i + 1].t : TOTAL, y: c.y, viec: c.viec, co: c.co, vi: c.may.vi, may: { doc: c.may.doc, ngang: c.may.ngang }, tong: (c.tong || PHIM.tong || [[0, 'am']]).map(x => x[1]), boi: c.boi || PHIM.boi })), lat: PHIM.lat || [], lang: PHIM.lang || [], nhac: PHIM.nhac || 'vui', nen: PHIM.nen || [], tieng: [...(PHIM.tieng || []).map(x => ({ t: x[0], ten: x[1], muc: x[2] ?? .6 })), ...[...(PHIM.hieu || []), ...cs.flatMap(c => c.hieu || [])].filter(e => e.tieng).map(e => ({ t: e.t, ten: e.tieng, muc: e.muc ?? .7, hieu: e.k }))].sort((a, b) => a.t - b.t), matDoi: Object.fromEntries(Object.entries(RAY).map(([k, d]) => [k, d.filter((x, i) => i && JSON.stringify(x.p.mat) !== JSON.stringify(d[i - 1].p.mat)).map(x => +x.t.toFixed(2))])) }; };
// kiem hinh: hop dau nhan vat tren man hinh, dung de kiem co canh va phu de khong de mat
window.hopDau = t => { const c = canhLuc(t), C = mayLuc(c, t), r = []; for (const id in PHIM.vai) { if ((c.an || []).includes(id)) continue; const T = { ...tuThe(id, t), ...((c.vai || {})[id] || {}) }, N = PHIM.vai[id].nv; if (T.an || N.loai === 'vat') continue; const s = (T.s || 1) * (N.co || 1), meo = N.loai === 'meo', cy = meo ? -245 : -572, rr = meo ? 125 : 195; r.push({ id, x: W / 2 + (T.x - C.x) * C.z, y: H / 2 + (T.y - (T.nhay || 0) + cy * s - C.y) * C.z, r: rr * s * C.z }); } return r; };
window.san = async () => { await Promise.all(['ẤỆử', 'abc', 'ąđ'].map(c => document.fonts.load('900 60px BVP', c))); for (const [k, u] of Object.entries(D.anh || {})) { const im = new Image(); im.src = u; await im.decode(); ANH[k] = im; } if (!PHIM) throw new Error('phim-canh.js chua goi dungPhim({...})'); chuanBi(); return true; };
