// dao-dien.js - engine khai bao canh: doc vN.canh.json va dung VIDEO cho main.js, khong phai viet vN.js.
// Schema va cach dung: references/dao-dien.md. Moi thu la ham thuan cua t.
// Mo rong: DD.boi.ten = (g, C, t, o) => {}, DD.vat.ten = {ve(x, o)} | {canh(g, C, t, o, u)}, DD.cam.ten = o => ({...st}).
const DD = { boi: {}, vat: {}, cam: {}, dong: {}, sang: {} };

// ---------- moc thoi gian ----------
// "s3" dau canh 3 | "s1:lau#2" tieng "lau" lan 2 cua canh 1 | "...>" cuoi tieng | them "+0.5"/"-0.2" o duoi
// "+1.25": giay tinh tu dau goc quay. So tran: giay tuyet doi.
function ddMoc(x, goc, h) {
  if (typeof x === 'number') return x;
  if (/^[+-]\d*\.?\d+$/.test(x)) return goc + Number(x);
  const m = /^s(\d+)(?::(.+?)(?:#(\d+))?(>)?)?([+-]\d*\.?\d+)?$/.exec(x);
  if (!m) throw new Error(`moc sai: "${x}"`);
  const s = Number(m[1]), them = Number(m[5] || 0);
  return (m[2] ? (m[4] ? h.QE : h.Q)(s, m[2], m[3] ? Number(m[3]) : undefined) : h.SC(s)) + them;
}

// ---------- gia tri dong ----------
// so/chuoi: giu nguyen | [a, b]: chay deu het goc quay (em hai dau)
// {tu, den, luc, dai, em}: tu a sang b bat dau o moc `luc`, keo `dai` giay | {cong: [gt, gt, ...]}: cong lai
// {nhip: f}: t*f | {song: [giua, bien, tanso]}: giua + bien*sin(t*tanso) | {nhun: [giua, bien, tanso]}: giua + bien*|sin|
const EM = { muot: eio, mem: sm, vao: ein, ra: eout, deu: clamp };
function ddGt(v, t, u, h) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.length === 2 && v.every(x => typeof x === 'number') ? lerp(v[0], v[1], eio(u.k)) : v.map(x => ddGt(x, t, u, h));
  if ('nhip' in v) return t * v.nhip; // pha buoc chan, quay... tang deu theo thoi gian
  if (v.cong) return v.cong.reduce((a, x) => a + ddGt(x, t, u, h), 0);
  if (v.song) { const [a, b, f] = v.song; return a + b * Math.sin(t * f); }
  if (v.nhun) { const [a, b, f] = v.nhun; return a + b * Math.abs(Math.sin(t * f)); }
  if ('den' in v) { const a = ddMoc(v.luc ?? '+0', u.s, h); return lerp(ddGt(v.tu ?? 0, t, u, h), ddGt(v.den, t, u, h), (EM[v.em] || clamp)(seg(t, a, a + (v.dai ?? u.d)))); }
  throw new Error(`gia tri sai: ${JSON.stringify(v)}`);
}
// truong la diem hoac danh sach: tinh tung phan tu, [a, b] KHONG phai "chay tu a sang b"
const LA_MANG = new Set(['hl', 'hr', 'fl', 'fr', 'look', 'armFront', 'behind', 'box']);
// trai cac khoa dong cua o thanh gia tri tai t; "khi": [{tu, den?, ...ghi de}] thay the theo moc
function ddSt(o, t, u, h) {
  let r = { ...o };
  for (const k of o.khi || []) if (t >= ddMoc(k.tu, u.s, h) && (k.den == null || t < ddMoc(k.den, u.s, h))) r = { ...r, ...k };
  const out = {};
  // di, lam la lenh (di.tu/di.den la toa do), khong phai gia tri dong
  for (const k in r) if (!['khi', 'tu', 'den'].includes(k)) out[k] = k === 'di' || k === 'lam' ? r[k] : LA_MANG.has(k) && Array.isArray(r[k]) ? r[k].map(x => ddGt(x, t, u, h)) : ddGt(r[k], t, u, h);
  return out;
}

// ---------- may quay ----------
DD.may = {
  day: o => ({ x: o.x ?? 0, y: o.y ?? -300, z: [o.z ?? 1.6, (o.z ?? 1.6) * 1.2] }),   // day vao
  lui: o => ({ x: o.x ?? 0, y: o.y ?? -320, z: [(o.z ?? 1.6) * 1.3, o.z ?? 1.6] }),   // lui ra
  lia: o => ({ x: [(o.x ?? 0) - 100, (o.x ?? 0) + 100], y: o.y ?? -300, z: o.z ?? 1.7 }),
};

// ---------- nhan vat ----------
// {ai, ...st cua actor, noi: canh, di: {tu, den, luc, dai, kieu: "di"|"chay"}, lam: [["nhay", moc], ...], cam: "khan", khi: [...]}
function ddNv(g, C, t, u, h, dv, o) {
  const st = ddSt(o, t, u, h), ch = dv[st.ai];
  if (!ch) throw new Error(`chua khai nhan vat "${st.ai}"`);
  delete st.ai; delete st._dong; st.t = t;
  if (o._dong) { Object.assign(st, o._dong(t)); for (const k in st) if (st[k] === undefined) delete st[k]; }
  if (st.di) {
    const d = st.di, a = ddMoc(d.luc ?? '+0', u.s, h), chay = d.kieu === 'chay';
    const b = diBo(t, a, a + (d.dai ?? u.d), d.tu, d.den, d.sai ?? 90);
    st.x = b.x + (st.x ?? 0); st.walk = d.nhip ? t * d.nhip : b.walk; if (chay && b.moving) st.run = true;
    delete st.di;
  }
  if (st.noi) { st.talk = noi(t, st.noi); delete st.noi; }
  for (const [ten, moc, ...them] of st.lam || []) {
    const f = DD.dong[ten] || DT[ten];
    if (!f) throw new Error(`khong co dong tac "${ten}"`);
    Object.assign(st, ten === 'dung' ? f(t, ch.seed) : f(t, ddMoc(moc, u.s, h), ...them));
  }
  delete st.lam;
  if (st.cam) { const f = DD.cam[st.cam]; if (!f) throw new Error(`khong co vat cam "${st.cam}"`); const k = st.cam; delete st.cam; Object.assign(st, f(st, ch, t, k)); }
  actor(g, C, ch, st);
}

// ---------- vat va hieu ung ----------
function ddVat(g, C, t, u, h, o, dv) {
  const s = ddSt(o, t, u, h), v = DD.vat[s.vat];
  if (!v) throw new Error(`khong co vat "${s.vat}"`);
  if (v.canh) v.canh(g, C, t, s, u, h, dv); else if (v.hop) vatSang(g, C, s.x ?? 0, s.y ?? 0, s.z ?? 0, v.hop, x => v.ve(x, s, t));
  else at(g, C, s.x ?? 0, s.y ?? 0, s.z ?? 0, x => v.ve(x, s, t));
}
const ddDiem = (C, o) => proj(C, o.x ?? 0, o.y ?? 0, o.z ?? 0);
DD.hieu = {
  camXuc: (g, C, t, o, u, h) => { const a = ddMoc(o.luc ?? '+0', u.s, h), dai = o.dai ?? 1.6; camXuc(g, ...ddDiem(C, o).slice(0, 2), o.kieu, o.lap ? seg((t - a) % dai, 0, dai * .9) : seg(t, a, a + dai), o.co ?? 1); },
  chu: (g, C, t, o, u, h) => sfxChu(g, o.chu, ...ddDiem(C, o).slice(0, 2), t, ddMoc(o.luc ?? '+0', u.s, h), o.dai ?? 1.1),
  sang: (g, C, t, o, u, h) => { const [sx, sy] = ddDiem(C, o), a = ddMoc(o.luc ?? '+0', u.s, h); glow(g, sx, sy, o.r ?? 260, o.mau ?? '#ffd84a', (o.a ?? .35) * seg(t, a, a + .6)); },
  mua: (g, C, t) => mua(g, t, 160, 5),
  rung: (g, C, t, o, u, h) => rung(g, t, ddMoc(o.luc ?? '+0', u.s, h), o.manh, o.tat),
  songXung: (g, C, t, o, u, h) => { const [sx, sy] = ddDiem(C, o); songXung(g, sx, sy, t, ddMoc(o.luc ?? '+0', u.s, h), o.r, o.mau); },
};

// ---------- dung VIDEO ----------
function daoDien(K) {
  const dv = {}; for (const k in K.nhan_vat || {}) { dv[k] = nv(K.nhan_vat[k]); dv[k].ten = k; }
  const boi = x => { const o = typeof x === 'string' ? { ten: x } : x, f = o && DD.boi[o.ten]; if (!f) throw new Error(`khong co boi canh "${o && o.ten}"`); return (g, C, t) => f(g, C, t, o); };
  const lop = (g, C, t, u, h, s) => {
    boi(s.boi)(g, C, t);
    // thu tu ve = thu tu trong "lop"
    for (const o of s.lop || []) {
      if (o.tu != null && t < ddMoc(o.tu, u.s, h)) continue;
      if (o.den != null && t >= ddMoc(o.den, u.s, h)) continue;
      if (o.ai) ddNv(g, C, t, u, h, dv, o);
      else if (o.vat) ddVat(g, C, t, u, h, o, dv);
      else if (o.hieu) { const f = DD.hieu[o.hieu]; if (!f) throw new Error(`khong co hieu ung "${o.hieu}"`); f(g, C, t, o, u, h); }
      else throw new Error(`lop phai co "ai", "vat" hoac "hieu": ${JSON.stringify(o)}`);
    }
  };
  // "anh_sang" o goc file hoac tung goc quay: ten, {ten, ...}, null/false (tat), hoac "tu-dong" (theo boi canh)
  const asCua = s => { const x = s.anh_sang !== undefined ? s.anh_sang : K.anh_sang; if (x !== 'tu-dong') return x; const o = typeof s.boi === 'string' ? { ten: s.boi } : s.boi; return DD.sang[o.ten] ? DD.sang[o.ten](o) : 'nang'; };
  const v = { title: K.title, accent: K.accent ?? '#ffd84a', titleY: K.titleY ?? 300, titleSize: K.titleSize ?? 108, subY: K.subY ?? 1470, music: K.music ?? 'nhe-nhang' };
  v.shots = (Q, QE, SC) => {
    const h = { Q, QE, SC };
    const dau = K.goc.map(s => ddMoc(s.t, 0, h));
    return K.goc.map((s, i) => {
      let may = s.may && typeof s.may.kieu === 'string' ? DD.may[s.may.kieu](s.may) : s.may, goc = s;
      if (s.dien) { // viet theo y dinh: dien.js sinh may quay va lop nhan vat
        const ket = Math.min(...dau.filter(x => x > dau[i]), dau[i] + 8);
        const r = ddDien(s, dv, h, dau[i], ket);
        if (!(s.may && s.may.kieu)) may = r.may; /* kieu day, lui, lia: giu may da khai */ goc = { ...s, lop: [...(s.lop || []), ...r.lop, ...(s.tren || [])] };
      }
      return { t: dau[i], in: s.in, anhSang: asCua(s) ?? null, draw(g, t, u) {
        const c = typeof may === 'function' ? may(t) : ddSt(may, t, u, h);
        lop(g, makeCam(c), t, u, h, goc); vignette(g);
      } };
    });
  };
  v.audio = (Q, QE, SC) => {
    const h = { Q, QE, SC }, m = x => x === 'het' ? 999 : ddMoc(x, 0, h), a = K.tieng || {};
    return { amb: (a.nen || []).map(([x, y, ten, to]) => [m(x), m(y), ten, to]), sfx: (a.sfx || []).map(([x, ten, to]) => [m(x), ten, to]), silence: [] };
  };
  v.anhSangBia = K.bia ? asCua(K.bia) ?? null : null;
  v.cover = g => {
    const s = K.bia, C = makeCam(s.may), u = { k: 0, s: 0, e: 1, d: 1, a: 0 }, t = s.t ?? .4, h = { Q: () => 0, QE: () => 0, SC: () => 0 };
    lop(g, C, t, u, h, s);
    for (const c of s.chu || []) chu(g, c.chu, c.x ?? 540, c.y, c.co, { fill: c.mau ?? '#fff', lw: c.vien ?? c.co * .2 });
  };
  return v;
}
