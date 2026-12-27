// dien.js - lop "viet theo y dinh" cua dao-dien.js: goc co "dien": [[ai, viec, cho, {tuy chon}], ...]
// engine tu tinh toa do, huong mat, tay, thoi luong va may quay. Tra ve cac lop cap thap cho dao-dien.
const CHO = { 'ngoai-trai': -620, trai: -200, giua: 0, phai: 200, 'ngoai-phai': 620 };
const TOC_DO = { di: 230, chay: 520 }; // don vi the gioi moi giay
const NHIP = { di: 1.8, chay: 3.2 }; // quang mot chu ky buoc (trai + phai), tinh theo chieu dai chan

// quang mot chu ky buoc theo toc do that: giu nhip trong khoang 0,8 den 1,3 vong moi giay (qua nhanh thi buoc dai, qua cham thi buoc ngan)
const ddNhip = (ch, kieu, quang, dai) => { const chan = -ch.D.hy2, v = quang / Math.max(.1, dai); return Math.max(.7 * chan, Math.min(Math.max(NHIP[kieu] * chan, v / 1.3), v / .8)); };
// "chay" ma toc do thap thi thanh di bo: dang chay ma nhich cham nhin nhu chay tai cho
const CHAY_TOI_THIEU = 250;
const ddCho = x => { if (typeof x === 'number') return x; if (!(x in CHO)) throw new Error(`cho dung sai: "${x}" (${Object.keys(CHO).join(', ')} hoac so)`); return CHO[x]; };
const ddDuong = x => String(x).split('>').map(v => ddCho(/^-?\d+$/.test(v) ? Number(v) : v));
// tay cua ch (dang dung o x0, mat face) vuon toi diem (X the gioi, Y), khong vuot tam tay
function ddVoi(ch, sd, x0, X, Y, face) {
  const p = tayToi(ch, sd, X - x0, Y, face), n = Math.hypot(p[0], p[1]);
  return n > 150 ? [p[0] * 150 / n, p[1] * 150 / n] : p;
}

// dien nhe khi cho: ngo quanh, nghieng dau, nhun (tat bang opts yen)
function ddCho2(c, t, st, nhun) {
  if (c.o.yen) return st;
  // chi dau va goi cu dong: doi face se quay ca than, tay nhay ra truoc / ra sau
  const n = (f, p) => Math.tanh(2 * Math.sin(t * f + c.ch.seed * p));
  return { ...st, headDx: 9 * n(1.6, 1), tilt: (st.tilt || 0) + .08 * n(1.2, 2), ...(nhun ? { crouch: .08 * Math.max(0, n(1.5, 3)) } : {}) };
}

// do vung tay khi di / chay: vao va ra deu .3 s, khong doi tu the trong mot khung
// doan di ngan duoi 1,2 s thi vung it dan (duoi 0,7 s khong vung): vung nua nhip trong nhu giat
const ddVung = (t, a, b) => eio(seg(t, a, a + .3)) * (1 - eio(seg(t, b - .3, b))) * clamp((b - a - .7) / .5);

// cu chi khi noi: dua tay len (.4 s), GIU (1.4 s), ha (.5 s), nghi. Khong bam theo nhip mo mieng.
const _CUCHI = [[60, 22], [30, 66], [74, 42]];
function ddCuChi(t, c) {
  const CK = 3.2, a = t - c.luc - .15 + (c.ch.seed % 3) * .25, i = Math.floor(a / CK), p = a - i * CK;
  const k = a < 0 ? 0 : eio(seg(p, 0, .45)) * (1 - eio(seg(p, 1.85, 2.45)));
  if (k <= 0) return {};
  const [x, y] = _CUCHI[(i + c.ch.seed) % _CUCHI.length], sd = c.mat >= 0 ? 1 : -1, nghi = [sd * 9, 143];
  return { [sd > 0 ? 'hr' : 'hl']: [lerp(nghi[0], sd * x, k), lerp(nghi[1], y, k)], [sd > 0 ? 'tr' : 'tl']: 1 - k, ...(k > .5 ? { [sd > 0 ? 'kr' : 'kl']: 'open' } : {}) };
}

// moi viec tra ve {vi: t => x, st: (t) => manh st, cuoi: x cuoi, them: [lop phu]}
const VIEC = {
  dung: (c) => ({ st: t => ddCho2(c, t, { ...DT.dung(t, c.ch.seed), face: c.mat }, true) }),
  noi: (c) => ({ st: t => ({ ...DT.dung(t, c.ch.seed), face: c.mat, talk: noi(t, c.canh), ...ddCuChi(t, c) }) }),
  di: (c) => ddDi(c, 'di'),
  chay: (c) => ddDi(c, 'chay'),
  ngoi: (c) => ({ st: t => ddCho2(c, t, { face: c.mat, sit: eio(seg(t, c.luc, c.luc + .5)), ...(c.o.ghe != null ? { seat: 150 } : {}) }) }),
  khoanhtay: (c) => ({ st: t => ddCho2(c, t, { ...DT.dung(t, c.ch.seed), face: c.mat, hl: [c.ch.D.sw * .7, 58], hr: [-c.ch.D.sw * .7, 72], armFront: [-1, 1] }, true) }),
  // gio <toi: nhan vat kia>: gio tay ve phia dau ho (coc, xoa dau); opts ha: moc ha tay xuong
  gio: (c) => {
    const d = c.kia.cuoi >= c.x ? 1 : -1, sd = d, ha = c.ha;
    return { st: t => {
      const k = eio(seg(t, c.luc, c.luc + .7)) * (ha == null ? 1 : 1 - eio(seg(t, ha, ha + .55)));
      const p = ddVoi(c.ch, sd, c.x, c.kia.cuoi - d * 30, c.kia.ch.D.hy - 90, d * .6);
      return { face: d * .6, tilt: d * .05 * k, [d > 0 ? 'hr' : 'hl']: [lerp(sd * 14, p[0], k), lerp(130, p[1], k)], armFront: [sd] };
    } };
  },
  nhay: (c) => ({ st: t => ({ face: c.mat, ...DT.nhay(t, c.luc) }) }),
  reo: (c) => ({ st: t => ({ face: c.mat, ...DT.reo(t, c.luc) }) }),
  giatMinh: (c) => ({ st: t => ({ face: c.mat, ...DT.giatMinh(t, c.luc) }) }),
  nga: (c) => ({ st: t => ({ face: c.mat, ...DT.nga(t, c.luc, c.mat >= 0 ? 1 : -1) }) }),
  // nem <dich: [x, y, z]>: lay da ra sau, vung ra truoc; vat bay theo cung toi dich
  nem: (c) => {
    const d = c.dich[0] >= c.x ? 1 : -1, ra = c.luc + .42, D = c.ch.D, tay = d > 0 ? 'hr' : 'hl', ten = c.o.vat || 'dep';
    const tu = [c.x + d * (D.sw * .5 + D.a), D.sy - 20, 0];
    return {
      st: t => {
        const k1 = sm(seg(t, c.luc, c.luc + .28)), k2 = eout(seg(t, ra - .12, ra + .1)), ve = sm(seg(t, ra + .45, ra + .8));
        const p = [lerp(lerp(30, -70, k1), 130, k2), lerp(lerp(90, -90, k1), -40, k2)], q = [lerp(p[0], 14, ve), lerp(p[1], 130, ve)];
        if (t < c.luc - .1) return ddCho2(c, t, { face: d * .5, ...DD.cam[ten]({ ben: d }) }, true); // lam le, ngo truoc khi nem
        return { face: d * .7, lean: d * (-.16 * k1 + .34 * k2) * (1 - ve), crouch: .25 * k1 * (1 - k2), [tay]: [d * q[0], q[1]], ...(t < ra ? DD.cam[ten]({ ben: d }) : { [d > 0 ? 'or' : 'ol']: undefined }) };
      },
      them: [{ vat: 'bay', cua: ten, p0: tu, p1: c.dich, luc: ra, dai: c.o.dai_bay ?? .75, cao: c.o.cao ?? 260 }],
    };
  },
  // om <nhan vat kia>: buoc toi sat, hai tay vong qua nguoi ho
  om: (c) => {
    const d = c.kia.cuoi >= c.x ? 1 : -1, sat = c.kia.cuoi - d * (c.ch.D.hw * .55 + c.kia.ch.D.hw * .55 + 130), tc = c.luc + Math.min(.8, Math.abs(sat - c.x) / TOC_DO.di);
    return {
      cuoi: sat,
      st: t => {
        const L = ddNhip(c.ch, 'di', Math.abs(sat - c.x), tc - c.luc), b = diBo(t, c.luc, tc, c.x, sat, L), k = eio(seg(t, tc - .15, tc + .35)), Y = c.kia.ch.D.sy + 70;
        const tay = sd => { const p = ddVoi(c.ch, sd, b.x, c.kia.cuoi + sd * d * 10, Y + sd * 16, d * .8); return [lerp(sd * 14, p[0], k), lerp(130, p[1], k)]; };
        return { x: b.x, walk: b.walk, chuky: L, face: d * .8, lean: d * .2 * k, tilt: -d * .12 * k, hl: tay(-1), hr: tay(1), armFront: k > .5 ? [-1, 1] : [], expr: k > .5 ? 'calm' : undefined };
      },
    };
  },
  // ruot <nhan vat kia>: chay theo sau, cach mot quang, tay voi ve truoc
  ruot: (c) => {
    const k = c.kia, d = k.cuoi >= k.x ? 1 : -1, cach = c.o.cach ?? 290;
    const vi = t => { const a = k.luc + .25; return lerp(c.x, k.cuoi - d * cach, seg(t, a, a + k.dai)); };
    return {
      cuoi: k.cuoi - d * cach,
      st: t => { const x = vi(t), dang = t > k.luc + .25 && t < k.luc + .25 + k.dai, L = ddNhip(c.ch, 'chay', Math.abs(k.cuoi - d * cach - c.x), k.dai), w = Math.abs(x - c.x) / L; return { x, chuky: L, walk: dang ? w : null, run: dang, vung: ddVung(t, k.luc + .25, k.luc + .25 + k.dai), face: d * .85, [d > 0 ? 'hr' : 'hl']: [d * 112, -12] }; },
    };
  },
};
function ddDi(c, kieu) {
  const [a, b] = c.duong, dai = c.o.dai ?? Math.min(Math.abs(b - a) / TOC_DO[kieu], Math.max(.4, c.ket - c.luc - .15)), d = b >= a ? 1 : -1;
  return {
    cuoi: b, dai,
    st: t => { if (kieu === 'chay' && Math.abs(b - a) / Math.max(.1, dai) < CHAY_TOI_THIEU) kieu = 'di';
  const L = ddNhip(c.ch, kieu, Math.abs(b - a), dai), m = diBo(t, c.luc, c.luc + dai, a, b, L); const quay = eio(seg(t, c.luc + dai, c.luc + dai + .35)); return { x: m.x, walk: m.walk, chuky: L, run: kieu === 'chay' && m.moving, ...(m.moving ? { vung: ddVung(t, c.luc, c.luc + dai), ...(kieu === 'chay' ? { tl: 1 - ddVung(t, c.luc, c.luc + dai), tr: 1 - ddVung(t, c.luc, c.luc + dai) } : {}) } : {}), face: m.moving ? d * .85 : lerp(d * .85, c.matCuoi ?? d * .4, quay), ...(kieu === 'chay' && m.moving ? { lean: d * .1 * ddVung(t, c.luc, c.luc + dai) } : {}) }; },
  };
}

// ---------- may quay ----------
function ddMayDien(m, ds, s, e) {
  const o = typeof m === 'string' ? { co: m } : m || {}, co = o.co || (o.can ? 'can' : o.theo ? 'theo' : 'toan');
  const day = t => 1 + (o.lui ? -.08 : .1) * eio(seg(t, s, e));
  if (co === 'can') { const a = ds.find(x => x.ai === (o.can || ds[0].ai)); if (!a) throw new Error(`may can: khong co "${o.can}" trong goc`); return t => ({ x: a.vi(t), y: o.y ?? a.ch.D.hy * .82, z: (o.z ?? 2.5) * day(t) }); }
  const r = ds.find(x => x.ruot && (!o.theo || x.ruot === o.theo));
  if (co === 'theo' && r) { const k = ds.find(x => x.ai === r.ruot); return t => ({ x: (k.vi(t) + r.vi(t)) / 2, y: o.y ?? -290, z: (o.z ?? 1.2) * day(t) }); }
  if (co === 'theo') { const a = ds.find(x => x.ai === (o.theo || ds[0].ai)); if (!a) throw new Error(`may theo: khong co "${o.theo}" trong goc`); return t => ({ x: a.vi(t) * .85, y: o.y ?? -270, z: (o.z ?? 1.55) * day(t) }); }
  if (co !== 'toan' && co !== 'vua') throw new Error(`co may sai: "${co}" (toan, vua, can, theo)`);
  // vua khung: lay vi tri cuoi (bo nguoi da ra khoi canh)
  const xs = ds.map(a => a.cuoi).filter(x => Math.abs(x) < 450), lo = xs.length ? Math.min(...xs) : 0, hi = xs.length ? Math.max(...xs) : 0;
  const z = o.z ?? (co === 'vua' ? clamp(1080 / (hi - lo + 330), 1.2, 2.2) : clamp(1080 / (hi - lo + 440), 1.05, 1.5));
  return t => ({ x: o.x ?? (lo + hi) / 2, y: o.y ?? (co === 'vua' ? -270 : -330), z: z * day(t) });
}

// s: goc co "dien"; dv: nhan vat; h: {Q, QE, SC}; [bd, ket]: giay dau va cuoi goc
function ddDien(s, dv, h, bd, ket) {
  const canh = Number((/^s(\d+)/.exec(s.t) || [0, 1])[1]), ds = [], them = [];
  for (const [ai, viec = 'dung', cho, o = {}] of s.dien) {
    const ch = dv[ai], f = VIEC[viec];
    if (!ch) throw new Error(`chua khai nhan vat "${ai}"`);
    if (!f) throw new Error(`khong co viec "${viec}" (${Object.keys(VIEC).join(', ')})`);
    const c = { ai, ch, o, canh, ket, luc: ddMoc(o.luc ?? '+0', bd, h) };
    const truoc = ds.find(a => a.ai === ai); if (truoc) throw new Error(`"${ai}" xuat hien hai lan trong mot goc`);
    const veMat = x => (x > 60 ? -.55 : x < -60 ? .55 : .2);
    if (viec === 'gio') {
      c.kia = ds.find(a => a.ai === o.toi); if (!c.kia) throw new Error(`"${ai} gio": opts toi phai la nhan vat khai truoc trong goc`);
      c.x = ddCho(cho ?? c.kia.cuoi - 190); c.ha = o.ha == null ? null : ddMoc(o.ha, bd, h);
    } else if (viec === 'om' || viec === 'ruot') {
      c.kia = ds.find(a => a.ai === cho); if (!c.kia) throw new Error(`"${ai} ${viec} ${cho}": khai "${cho}" truoc trong cung goc`);
      c.x = ddCho(o.tu ?? (viec === 'ruot' ? c.kia.x - (c.kia.cuoi >= c.kia.x ? 290 : -290) : c.kia.cuoi >= 0 ? 'trai' : 'phai'));
    } else if (viec === 'di' || viec === 'chay') { c.duong = ddDuong(cho); c.x = c.duong[0]; }
    else if (viec === 'nem') { c.x = ddCho(cho ?? 'giua'); c.dich = o.toi || [c.x + 420, -620, 420]; }
    else c.x = ddCho(cho ?? 'giua');
    c.mat = o.mat === 'trai' ? -.6 : o.mat === 'phai' ? .6 : o.mat === 'thang' ? 0 : veMat(c.duong ? c.duong[1] : c.x);
    if (o.mat) c.matCuoi = c.mat;
    const r = f(c), a = { ai, ch, ruot: viec === 'ruot' ? cho : null, x: c.x, cuoi: r.cuoi ?? c.x, luc: c.luc, dai: r.dai ?? 0 };
    a.vi = t => r.st(t).x ?? c.x;
    const goc = t => { const st = { ...r.st(t) }; if (o.expr && (!o.doi_luc || t >= ddMoc(o.doi_luc, bd, h))) st.expr = o.expr; if (o.cam && !st.or) Object.assign(st, DD.cam[o.cam]({ ben: c.mat >= 0 ? 1 : -1 }, ch)); return st; };
    // opts lo_xo: toc, dau tre theo than (dong-tac.js); khong lay mau truoc dau goc
    a.lop = { ai, x: c.x, _dong: o.lo_xo ? t => DT.loXo(tt => ({ x: c.x, ...goc(tt) }), t, { tu: bd, manh: typeof o.lo_xo === 'number' ? o.lo_xo : 1 }) : goc };
    ds.push(a); them.push(...(r.them || []));
  }
  // may { tre: true }: bam muot, co vung chet (dong-tac.js camTre)
  const may0 = ddMayDien(s.may, ds, bd, ket), may = s.may && s.may.tre ? t => camTre(may0, t, { tu: bd, vung: [40, 30] }) : may0;
  return { may, lop: [...ds.map(a => a.lop), ...them] };
}
