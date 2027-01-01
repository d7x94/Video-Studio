// soat.js - soat hinh truoc khi xuat: che mat, mat ra ngoai khung, chu de mat, tay che mat, tay qua tam, dung yen.
// Trong trang: layMau(a, z) ve moi BUOC giay va ghi vi tri dau, tay cua tung nhan vat. Trong node: phanTich(mau).
const BUOC = 1 / 15;

function layMau(a, z) {
  if (!window._gocActor) {
    window._gocActor = actor;
    actor = function (g, C, ch, st, L) {
      const r = window._gocActor(g, C, ch, st, L);
      // nua 'xa' la luot ve dau cua nguoi lai xe (khong ghi hai lan); nen la nguoi o hau canh, khong soat
      if (window._ghi && r.s && st.nua !== 'xa' && !st.nen) window._ghi.push({ ten: ch.ten || `${ch.age}-${ch.seed}`, x: r.head[0], y: r.head[1], r: ch.D.r * r.s, tay: ['l', 'r'].map(k => r.hands[k]), dai: Math.max(0, ...[st.hl, st.hr].map(h => h ? Math.hypot(h[0], h[1]) : 0)), noi: st.talk || 0, nghieng: st.tilt || 0, quay: st.face || 0, mat: String(st.expr || ''), cut: tayCut(ch, st), gap: tayGap(ch, st), di: st.view === 'side' && st.walk != null && !st.hl && !st.hr, buoc: st.view === 'side' && st.walk != null && (st.buoc ?? 1) > .98 ? { w: st.walk, x: st.x || 0, chuan: nhipDi(ch, st.dang), dai: buocNghieng(ch, st.dang) * (st.sai || 1) * (st.s || 1) } : null }); // di nhin nghieng: tay danh la chu y
      return r;
    };
  }
  const ds = [], lines = (VIDEO.title || '').split('|'), co = VIDEO.titleSize || 92;
  const day = (VIDEO.titleY || 300) + (lines.length - 1) * co * 1.18 + co * .6;
  for (let i = a; i < z; i++) {
    const t = i * BUOC; let k = SHOTS.length - 1; while (k > 0 && SHOTS[k].t > t) k--;
    window._ghi = []; renderAt(t);
    const chu = [];
    if (CUM.some(c => t >= c.s - .06 && t < c.hide - .06)) chu.push(['phu de', (VIDEO.subY || 1470) - 80, (VIDEO.subY || 1470) + 80]);
    if (VIDEO.title && t <= 1.7) chu.push(['tieu de', (VIDEO.titleY || 300) - co * .6, day]);
    // dang chuyen canh thi khung co ca hai goc: bo qua
    ds.push({ t, goc: k + 1, chuyen: k > 0 && (SHOTS[k].in || 'cut') !== 'cut' && t - SHOTS[k].t < .5, ng: window._ghi, chu });
  }
  window._ghi = null;
  return ds;
}

// TAY-CUT: tre em ao tay ngan, hai ban tay dat sat hai ben vai (don vi hl/hr 150): than che ca canh tay, con hai ban
// tay thò ra nhu chim canh cut. Cho tay di rong ra, hay ha xuong, thi thay khuyu va cang tay
function tayCut(ch, st) {
  if (ch.age !== 'kid' || st.view === 'side' || st.view === 'back' || st.cam) return false;
  return [['hl', -1], ['hr', 1]].every(([k, sd]) => { const q = typeof st[k] === 'function' ? st[k](st.t) : st[k]; return !!q && q[0] * sd >= 25 && q[0] * sd <= 75 && q[1] >= -25 && q[1] <= 30; });
}

// TAY-GAP-NGAN: nhin thang/cheo, khong cam gi, ban tay khai thap hon vai nhung qua gan vai (ngan hon 2/3 canh tay)
// ma khong dua vao trong nguoi: khuyu phinh ra ngoai, nhin nhu tay gay. Bo qua chong nanh (quanh [20, 60]) va tre em
// (tay ngan, [50, 58] la khoc an va; da co TAY-CUT)
function tayGap(ch, st) {
  if (ch.age === 'kid' || st.view === 'side' || st.view === 'back' || st.cam || st.nam) return false;
  return [['hl', -1, 'ol', 'ul'], ['hr', 1, 'or', 'ur']].some(([k, sd, o, u]) => { const q = typeof st[k] === 'function' ? st[k](st.t) : st[k]; return !!q && !st[o] && !st[u] && q[0] * sd >= 0 && q[1] >= 20 && Math.hypot(q[0], q[1]) < 100 && !(q[0] * sd <= 25 && q[1] >= 50 && q[1] <= 75); });
}

const _mat = n => ({ x: n.x, y: n.y + n.r * .15, r: n.r * .65 });
const _cach = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function _loiKhung(m) {
  const l = [];
  m.ng.forEach((n, i) => {
    const f = _mat(n);
    for (const k of m.ng.slice(i + 1)) if (f.r + k.r * .95 - _cach(f, k) > f.r * .6) l.push(`MAT-BI-CHE ${n.ten} bi ${k.ten} che`);
    if (f.x < f.r * .6 || f.x > 1080 - f.r * .6 || f.y < f.r * .3) l.push(`MAT-NGOAI-KHUNG ${n.ten}`);
    for (const [ten, tren, duoi] of m.chu) if (f.y + f.r * .8 > tren && f.y - f.r * .8 < duoi) l.push(`CHU-DE-MAT ${ten} de ${n.ten}`);
    for (const k of m.ng) for (const h of k.tay) if (h && Math.hypot(h[0] - f.x, h[1] - f.y) < f.r * .7) l.push(`TAY-CHE-MAT tay ${k.ten} tren mat ${n.ten}`);
    if (n.cut) l.push(`TAY-CUT ${n.ten}`);
    if (n.gap) l.push(`TAY-GAP-NGAN ${n.ten}`);
    if (n.dai > 175) l.push(`TAY-QUA-TAM ${n.ten} (${Math.round(n.dai)}/150)`);
  });
  return [...new Set(l)];
}
// toi thieu (giay) moi bao, de bo qua loi thoang qua
const TOI_THIEU = { 'MAT-BI-CHE': .4, 'MAT-NGOAI-KHUNG': .8, 'CHU-DE-MAT': .4, 'TAY-CHE-MAT': .4, 'TAY-QUA-TAM': .4, 'TAY-CUT': .4, 'TAY-GAP-NGAN': .4, 'DUNG-YEN': 2 };
function _dungYen(a, b) {
  return a.goc === b.goc && a.ng.length === b.ng.length && a.ng.every((n, i) => {
    const k = b.ng[i];
    return n.ten === k.ten && !k.noi && n.mat === k.mat && Math.abs((n.nghieng || 0) - (k.nghieng || 0)) < .07 && Math.abs((n.quay || 0) - (k.quay || 0)) < .25 && _cach(n, k) < 22 && n.tay.every((h, j) => Math.hypot(h[0] - k.tay[j][0], h[1] - k.tay[j][1]) < 22);
  });
}
// TAY-GIAT: tay doi chieu lien tuc (>= 4 lan trong 1 s). TAY-NHAY: tay doi cho dot ngot giua hai khung.
function _chuyenTay(mau) {
  const ra = [], day = new Map();
  for (const m of mau) {
    if (m.chuyen) continue;
    for (const n of m.ng) for (let j = 0; j < 2 && !n.di; j++) {
      const h = n.tay[j]; if (!h) continue; const k = `${m.goc}|${n.ten}|${j}`;
      if (!day.has(k)) day.set(k, []);
      day.get(k).push({ t: m.t, x: (h[0] - n.x) / n.r, y: (h[1] - n.y) / n.r, goc: m.goc, ten: n.ten });
    }
  }
  for (const d of day.values()) {
    let nhay = null, giat = null;
    for (const truc of ['x', 'y']) {
      const doi = []; let huong = 0, cuc = d[0][truc];
      for (let i = 1; i < d.length; i++) {
        const v = d[i][truc];
        if (huong >= 0 && v > cuc) { cuc = v; huong = 1; } else if (huong <= 0 && v < cuc) { cuc = v; huong = -1; }
        else if (Math.abs(v - cuc) > .2) { doi.push(d[i].t); huong = -huong; cuc = v; }
      }
      for (let i = 0; i + 3 < doi.length && !giat; i++) if (doi[i + 3] - doi[i] <= 1) giat = [doi[i], doi[i + 3]];
    }
    for (let i = 1; i < d.length; i++) if (d[i].t - d[i - 1].t < BUOC * 1.5 && Math.hypot(d[i].x - d[i - 1].x, d[i].y - d[i - 1].y) > .7) { nhay = d[i].t; break; }
    if (giat) ra.push({ tu: giat[0], den: giat[1], goc: d[0].goc, loi: `TAY-GIAT ${d[0].ten}` });
    if (nhay != null) ra.push({ tu: nhay, den: nhay + BUOC, goc: d[0].goc, loi: `TAY-NHAY ${d[0].ten}` });
  }
  return ra.filter((x, i) => ra.findIndex(y => y.loi === x.loi && y.goc === x.goc) === i);
}
// di nhin nghieng. TRUOT-CHAN: quang duong khong khop so chu ky (lech qua 12%) nen ban chan truot tren dat; bo qua khi nhan vat
// dung yen mot cho va nen troi. NHIP-DI: buoc cham hon 0,7 hay nhanh hon 1,45 lan nhip cua tuoi va kieu di
function _buocDi(mau) {
  const ra = [], day = new Map();
  for (const m of mau) for (const n of m.ng) if (n.buoc && !m.chuyen) { const k = `${m.goc}|${n.ten}`; if (!day.has(k)) day.set(k, []); day.get(k).push({ t: m.t, goc: m.goc, ten: n.ten, ...n.buoc }); }
  for (const d of day.values()) {
    const a = d[0], b = d[d.length - 1], dt = b.t - a.t, dw = Math.abs(b.w - a.w), dx = Math.abs(b.x - a.x);
    if (dt < .5 || dw < .1) continue;
    const nhip = dw * 120 / dt, le = dx / (dw * a.dai);
    if (dx > 1 && Math.abs(le - 1) > .12) ra.push({ tu: a.t, den: b.t, goc: a.goc, loi: `TRUOT-CHAN ${a.ten} (di ${Math.round(dx / dw)}/chu ky, chan buoc ${Math.round(a.dai)})` });
    if (nhip < a.chuan * .7 || nhip > a.chuan * 1.45) ra.push({ tu: a.t, den: b.t, goc: a.goc, loi: `NHIP-DI ${a.ten} (${Math.round(nhip)} buoc/phut, nen quanh ${Math.round(a.chuan)})` });
  }
  return ra;
}
function phanTich(mau) {
  const ra = [], mo = new Map();
  const dong = (khoa, x) => { const loai = khoa.split(' ')[0]; if (x.den - x.tu + BUOC >= TOI_THIEU[loai] - 1e-6) ra.push({ tu: x.tu, den: x.den + BUOC, goc: x.goc, loi: khoa }); mo.delete(khoa); };
  for (const m of mau) {
    const co = m.chuyen ? [] : _loiKhung(m);
    for (const [k, x] of [...mo]) if (!co.includes(k) || x.goc !== m.goc) dong(k, x);
    for (const k of co) mo.has(k) ? (mo.get(k).den = m.t) : mo.set(k, { tu: m.t, den: m.t, goc: m.goc });
  }
  for (const [k, x] of [...mo]) dong(k, x);
  for (let i = 0; i < mau.length;) {
    let j = i + 1; while (j < mau.length && mau[i].ng.length && _dungYen(mau[i], mau[j])) j++;
    if ((j - i) * BUOC >= TOI_THIEU['DUNG-YEN'] - 1e-6) { ra.push({ tu: mau[i].t, den: mau[j - 1].t + BUOC, goc: mau[i].goc, loi: `DUNG-YEN ${mau[i].ng.map(n => n.ten).join(', ')}` }); i = j; } else i++;
  }
  ra.push(..._chuyenTay(mau), ..._buocDi(mau));
  return ra.sort((a, b) => a.tu - b.tu);
}
if (typeof module !== 'undefined') module.exports = { phanTich, BUOC };
