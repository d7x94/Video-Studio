// Kiem cac loi da gap o bo hq: (1) Q() bat nham tieng lap, (2) khuyu tay chia ra hoac giat, (3) chong hong, chap tay truoc nguc bi day
// ban tay di cho khac, tay buong be khuyu ra nhu gu lung.
// Chay: node tools/kiem_chibi25d_hq.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const HQ = path.join(__dirname, '..', 'chibi25d', 'hq');
const lay = (file, ten) => { const s = fs.readFileSync(path.join(HQ, file), 'utf8'); const i = s.indexOf(ten); assert(i >= 0, `${file} thieu ${ten}`);
  let j = s.indexOf('{', i), sau = 0; for (; j < s.length; j++) { if (s[j] === '{') sau++; else if (s[j] === '}' && !--sau) break; } return s.slice(i, j + 1); };
const dong = (file, dau) => { const l = fs.readFileSync(path.join(HQ, file), 'utf8').split('\n').find(x => x.startsWith(dau)); assert(l, `${file} thieu dong ${dau}`); return l; };
const ctx = { MOC: [{ words: [{ w: 'thứ', s: 1 }, { w: 'ba', s: 2 }, { w: 'thì', s: 3 }, { w: 'Ba,', s: 9 }] }] };
vm.createContext(ctx);
vm.runInContext([dong('main.js', 'const nz = '), lay('main.js', 'function W_('), dong('e.js', 'const clamp = '), dong('e.js', 'const sm = '), dong('e.js', 'const lerp = '), lay('chars.js', 'function khopTay('), 'this.W_ = W_; this.khopTay = khopTay;'].join('\n'), ctx);

assert.throws(() => ctx.W_(1, 'Ba'), /co 2 cho/);
assert.strictEqual(ctx.W_(1, 'Ba', 2)[0].s, 9);
assert.strictEqual(ctx.W_(1, 'thì')[0].s, 3);
assert.throws(() => ctx.W_(1, 'Ba', 3), /khong thay tu/);

// co tay di tung 1 don vi khap vung voi: ban tay va khuyu khong duoc nhay, doan tay khong dai qua xuong
const a = 56, b = 54, S0 = [0, 0];
for (const side of [-1, 1]) for (let y = -130; y <= 130; y += 7) {
  let truoc = null, truocHd = null;
  for (let x = -130; x <= 130; x += 1) {
    const [El, Hd] = ctx.khopTay(S0, [x, y], a, b, side, {});
    assert([...El, ...Hd].every(Number.isFinite), `NaN tai ${x},${y}`);
    assert(Math.hypot(...El) <= a + .5 && Math.hypot(Hd[0] - El[0], Hd[1] - El[1]) <= b + .5, `tay dai qua xuong tai ${x},${y}`);
    // gan sat vai (< 40) khuyu duoc quay nhanh
    if (truoc && Math.hypot(x, y) > 40) assert(Math.hypot(El[0] - truoc[0], El[1] - truoc[1]) < 12, `khuyu giat tai ${x},${y} side ${side}`);
    if (truocHd && Math.hypot(x, y) > 40) assert(Math.hypot(Hd[0] - truocHd[0], Hd[1] - truocHd[1]) < 12, `ban tay giat tai ${x},${y} side ${side}`);
    truoc = El; truocHd = Hd;
  }
}
// chong hong, chap tay truoc nguc: ban tay gan dung dich, khuyu ra ngoai ban tay; tay buong: gan thang
for (const [a, b] of [[56, 54], [84, 80], [76, 70], [72, 68]]) for (const side of [-1, 1]) {
  const f = (a + b) / 150, xa = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  for (const [x, y] of [[20, 60], [10, 80], [-40, 40], [-30, 55]]) {
    const T = [side * x * f, y * f], [El, Hd] = ctx.khopTay(S0, T, a, b, side, {});
    assert(xa(Hd, T) < (a + b) * .1, `ban tay lech dich ${x},${y}: ${xa(Hd, T).toFixed(0)}`);
    assert(El[0] * side > (x > 0 ? Hd[0] * side + (a + b) * .1 : (a + b) * .04), `khuyu khong gap ra ngoai o ${x},${y}`);
  }
  const T = [side * 10, (a + b) * .8], [El, Hd] = ctx.khopTay(S0, T, a, b, side, { buong: true });
  assert(xa(Hd, T) < 1 && Math.abs(El[0] - Hd[0] / 2) < (a + b) * .13, 'tay buong bi be khuyu');
}
// khong khai `buong` ma dich nam han duoi vai, gan het tay: van gan thang (khuyu khong chia ra)
for (const [a, b] of [[56, 54], [84, 80]]) for (const side of [-1, 1]) {
  const f = (a + b) / 150, T = [side * 10 * f, 120 * f], [El, Hd] = ctx.khopTay(S0, T, a, b, side, {});
  assert(Math.abs(El[0] - Hd[0] / 2) < (a + b) * .13, 'tay ha thap bi be khuyu');
}
// tayCham: dau ngon tro dung diem chi, tay ao ra khoi khung o moi huong. drawBody nhin tu sau: tay gan dau khong ve lan hai de len toc
{
  const toan = fs.readFileSync(path.join(HQ, 'e.js'), 'utf8').split('\n').filter(l => /^const (TAU|clamp|lerp|seg|sm|eio|eout|ein|back|bat|nay) /.test(l)).join('\n');
  for (const r of [45, 55]) for (let i = 0; i < 8; i++) {
    const ang = i * Math.PI / 4, diem = [], ngon = [], g = new Proxy({}, { get: (o, k) => o[k] ?? ((...a) => { if (k === 'moveTo' || k === 'lineTo') diem.push(a); }), set: (o, k, v) => (o[k] = v, true) });
    const c = vm.createContext({ g, St() {}, toi: x => x, hand: (_, x, y, a, rr) => ngon.push(x + Math.cos(a) * rr * 1.8 + Math.sin(a) * rr * .2, y + Math.sin(a) * rr * 1.8 - Math.cos(a) * rr * .2) });
    vm.runInContext(toan + '\n' + lay('chars.js', 'function tayCham(') + `;tayCham(g, 540, 900, ${ang}, ${r}, 'a', 'b');`, c);
    assert(Math.hypot(ngon[0] - 540, ngon[1] - 900) < 1, 'tayCham: dau ngon lech diem chi');
    const xa = diem.map(p => [p[0], p[1], Math.hypot(p[0] - 540, p[1] - 900)]).sort((p, q) => q[2] - p[2]).slice(0, 2);
    assert(xa.every(([x, y]) => x < 0 || x > 1080 || y < 0 || y > 1920), `tayCham: tay ao cut trong khung, huong ${i * 45}`);
  }
  assert(/const front = st\.armFront \|\| \(back \? \[\] : /.test(fs.readFileSync(path.join(HQ, 'chars.js'), 'utf8')), 'nhin tu sau: tay gan dau bi ve de len toc');
}
// TAY-CUT: bat dang tay chim canh cut da gap, khong bat dang tay da sua
{
  const c = vm.createContext({});
  vm.runInContext(lay('soat.js', 'function tayCut(') + ';this.f = tayCut;', c);
  const be = (hl, hr) => c.f({ age: 'kid' }, { t: 1, hl, hr });
  for (const [hl, hr] of [[[-44, 16], [44, 16]], [[-46, 6], [46, 6]], [[-62, -4], [62, -4]]]) assert(be(hl, hr), `khong bat tay cut ${hr}`);
  for (const [hl, hr] of [[[-50, 58], [50, 58]], [[-86, 6], [86, 6]], [undefined, [82, -30]], [[-24, 72], [24, 72]]]) assert(!be(hl, hr), `bat nham tay ${hr}`);
}
// TAY-GAP-NGAN: ban tay sat vai o ngoai than, khuyu phinh ra nhu tay gay
{
  const c = vm.createContext({});
  vm.runInContext(lay('soat.js', 'function tayGap(') + ';this.f = tayGap;', c);
  for (const hr of [[30, 80], [50, 60]]) assert(c.f({ age: 'adult' }, { hr }), `khong bat tay gap ${hr}`);
  for (const st of [{ hr: [15, 148] }, { hr: [135, -15] }, { hr: [-30, 60] }, { hr: [30, 80], cam: {} }, { hr: [30, 80], or: () => 0 }, { hr: [30, 80], view: 'side' }, { hl: [-20, 60], hr: [20, 60] }, {}]) assert(!c.f({ age: 'adult' }, st), `bat nham tay ${JSON.stringify(st)}`);
  assert(!c.f({ age: 'kid' }, { hl: [-50, 58], hr: [50, 58] }), 'bat nham tre em khoc an va');
}
// file canh mau va bo hq dung chung mot khong gian ten: khai trung `const` la video khong dung duoc
{
  const truoc = fs.readFileSync(path.join(HQ, 'render.js'), 'utf8').match(/const truoc = \[([^\]]+)\]/)[1].match(/[\w-]+\.js/g);
  const lib = truoc.map(f => fs.readFileSync(path.join(HQ, f), 'utf8')), vd = path.join(HQ, '..', 'vi-du');
  for (const d of fs.readdirSync(vd)) for (const f of fs.readdirSync(path.join(vd, d)).filter(f => /^v\d+\.js$/.test(f)))
    new vm.Script([...lib, fs.readFileSync(path.join(vd, d, f), 'utf8'), fs.readFileSync(path.join(HQ, 'main.js'), 'utf8')].join('\n;\n'), { filename: `${d}/${f}` });
}
// thu vien nhan vat: moi mau, bo do, phu kien, do cam goi duoc (loi ten bien chi lo luc chay)
{
  const c = vm.createContext({ console, CanvasRenderingContext2D: { prototype: {} } });
  vm.runInContext(['e.js', 'chars.js', 'nhan-vat.js', 'nghieng.js'].map(f => fs.readFileSync(path.join(HQ, f), 'utf8')).join('\n;\n') + ';this.r = () => { for (const t of Object.keys(NGUOI_MAU)) { const ch = NGUOI(t); for (const d of Object.keys(BO_DO)) NGUOI(t, { do: d }); for (const p of Object.keys(PHU_KIEN)) NGUOI(t, { them: [p] }); for (const l of ["gio", "gay", "quat", "ganh"]) CAM_DO(ch, l, { t: 1 }); } return Object.keys(NGUOI_MAU).length; };', c);
  assert(c.r() >= 12, 'thieu mau nguoi');
}
// goc nghieng: bo do, phu kien nao cung phai doi net ve (truoc day khan, non bao hiem, ung, vay lien... mat ma khong bao);
// tayToi phai dua ban tay toi dung diem da xin (goc vai chung voi drawBody)
{
  const c = vm.createContext({ console, CanvasRenderingContext2D: { prototype: {} }, Path2D: class {} });
  vm.runInContext(['e.js', 'chars.js', 'nhan-vat.js', 'nghieng.js'].map(f => fs.readFileSync(path.join(HQ, f), 'utf8')).join('\n;\n') + ';Object.assign(this, { NGUOI, BO_DO, PHU_KIEN, NGUOI_MAU, drawBody, tayToi, nv });', c);
  const net = (ch, st) => { const log = [], mau = { addColorStop: (...a) => log.push(a) }; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { log.push([k, ...a.filter(x => typeof x === 'number')]); for (const x of a) assert(typeof x !== 'number' || Number.isFinite(x), `${ch.ten} ${k}: toa do hong`); return mau; }, set: (o, k, v) => { o[k] = v; if (typeof v !== 'object') log.push([k, v]); return true; } }); const r = c.drawBody(g, ch, st); return { s: JSON.stringify(log), r }; };
  const st = { t: 1, view: 'side', walk: .1, face: 1, blink: 0 }, tran = net(c.NGUOI('me', { pk: [] }), st).s, daCo = new Map();
  for (const p of Object.keys(c.PHU_KIEN)) assert(net(c.NGUOI('me', { pk: [p] }), st).s !== tran, `goc nghieng khong ve phu kien ${p}`);
  for (const d of Object.keys(c.BO_DO)) { const s = net(c.NGUOI('co', { do: d, mau: { shirt: '#808080', pants: '#404040' } }), st).s; assert(!daCo.has(s), `goc nghieng: bo do ${d} ve giong het ${daCo.get(s)}`); daCo.set(s, d); }
  for (const t of Object.keys(c.NGUOI_MAU)) for (const face of [-1, 1]) for (const walk of [null, .3, .8]) net(c.NGUOI(t), { ...st, face, walk });
  assert(net(c.NGUOI('me'), { ...st, blink: 1 }).s !== net(c.NGUOI('me'), st).s, 'goc nghieng bo qua st.blink');
  for (const t of ['be-gai', 'bo', 'ong']) for (const face of [0, .4, -.4]) { const ch = c.NGUOI(t), D = ch.D, X = D.sw * .3, Y = D.sy + (D.a + D.b) * .7, r = net(ch, { t: 0, still: 1, face, hr: c.tayToi(ch, 1, X, Y, face) }).r.r; assert(Math.hypot(r[0] - X, r[1] - Y) < 4, `tayToi lech ${Math.hypot(r[0] - X, r[1] - Y).toFixed(1)} (${t}, face ${face})`); }
}
// dang di goc nghieng: do tren cac khop ma veNghieng ve (dangNghieng), moi tuoi va moi kieu di
{
  const c = vm.createContext({ console, CanvasRenderingContext2D: { prototype: {} }, Path2D: class {} });
  vm.runInContext(['e.js', 'chars.js', 'nhan-vat.js', 'nghieng.js'].map(f => fs.readFileSync(path.join(HQ, f), 'utf8')).join('\n;\n') + ';Object.assign(this, { NGUOI, NG, DANG_DI, CAM_DO, dangNghieng, dauNghiengViTri, diNghieng, buocNghieng, nhipDi, giayDi });', c);
  const bien = v => Math.max(...v) - Math.min(...v), doi = r => r * 180 / Math.PI, n = 240, xa = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const goi = L => { const a = [L.goi[0] - L.hong[0], L.goi[1] - L.hong[1]], b = [L.co[0] - L.goi[0], L.co[1] - L.goi[1]]; return doi(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])); };
  const khop = p => [p.hip, p.sh, p.dau, ...['gan', 'xa'].flatMap(l => [p.chan[l].goi, p.chan[l].co, p.tay[l].El, p.tay[l].Hd])];
  for (const ten of ['be-gai', 'anh', 'me', 'ong']) for (const dang of Object.keys(c.DANG_DI)) for (const cam of [null, 'gay', 'ganh']) {
    const ch = c.NGUOI(ten), tru = c.NG[ch.age].tru, chu = c.buocNghieng(ch, dang), nhan = `${ten} ${dang} ${cam || ''}`;
    const P = Array.from({ length: n }, (_, i) => c.dangNghieng(ch, { t: 0, face: 1, walk: i / n, dang, ...(cam ? c.CAM_DO(ch, cam, { walk: i / n, tay: [52, 84] }) : {}) }));
    for (const l of ['gan', 'xa']) {
      // truot: luc ca ban chan ap dat, co chan dung yen so voi mat dat. hut: chan phai voi toi noi, khong bi keo le
      const dat = P.map((p, i) => [((i / n + (l === 'gan' ? 0 : .5)) % 1), p.chan[l].co[0]]).filter(([p]) => p > tru / 6 + 1e-6 && p < tru * 2 / 3).map(([p, x]) => x + p * chu);
      assert(bien(dat) < .5, `${nhan}: chan ${l} truot ${bien(dat).toFixed(1)}`);
      assert(Math.max(...P.map(p => xa(p.chan[l].co, p.chan[l].dich))) < 1, `${nhan}: chan ${l} khong voi toi mat dat`);
      const g = P.map(p => goi(p.chan[l])), gt = v => Math.max(...v.map((x, i) => Math.abs(v[(i + 1) % n] - 2 * x + v[(i + n - 1) % n])));
      assert(Math.min(...g) > 3 && Math.max(...g) < 90, `${nhan}: goi ngoai tam ${Math.min(...g).toFixed(0)}..${Math.max(...g).toFixed(0)}`);
      assert(gt(g) < 1.1, `${nhan}: goi giat ${gt(g).toFixed(2)} do / khung^2`);
    }
    // pha vung la FK tu hong: noi voi pha chong lien tuc ca van toc o luc nhac mui va cham got, goc trong gioi han,
    // co chan khong chui xuong dat
    for (const l of ['gan', 'xa']) {
      const luc = x => c.dangNghieng(ch, { t: 0, face: 1, walk: (x - (l === 'gan' ? 0 : .5) + 2) % 1, dang, ...(cam ? c.CAM_DO(ch, cam, { walk: x, tay: [52, 84] }) : {}) }).chan[l].co, h = 1e-4;
      for (const moc of [tru, 0]) {
        const t = luc(moc - 2 * h + 1), a = luc(moc - h + 1), b = luc(moc + h), s2 = luc(moc + 2 * h);
        const v0 = [(a[0] - t[0]) / h, (a[1] - t[1]) / h], v1 = [(s2[0] - b[0]) / h, (s2[1] - b[1]) / h];
        assert(Math.hypot(v1[0] - v0[0], v1[1] - v0[1]) < .12 * chu, `${nhan}: chan ${l} doi van toc dot ngot tai pha ${moc} (${Math.hypot(v1[0] - v0[0], v1[1] - v0[1]).toFixed(0)})`);
      }
      for (const p of P) { const L = p.chan[l]; assert(L.co[1] <= -p.ah + 1, `${nhan}: co chan ${l} duoi mat dat ${(L.co[1] + p.ah).toFixed(1)}`); }
    }
    // giat va noi vong: moi khop chay lien tuc, ke ca tu khung cuoi ve khung dau
    P.forEach((p, i) => { const q = khop(P[(i + 1) % n]); khop(p).forEach((a, j) => assert(xa(a, q[j]) < 6, `${nhan}: khop ${j} nhay ${xa(a, q[j]).toFixed(1)} tai pha ${(i / n).toFixed(2)}`)); });
    assert(bien(P.map(p => p.dau[1])) < bien(P.map(p => p.hip[1])) * .75, `${nhan}: dau nhap nho nhu hong`);
    // tay danh tu do: trong tam khop, khuyu dinh sau vai, co tay dinh sau khuyu; vai nguoc pha hong
    const T = P.map(p => p.tay.xa), dinh = k => { const v = T.map(t => t[k]); return v.indexOf(Math.max(...v)) / n; }, sau = (a, b) => ((b - a) % 1 + 1) % 1;
    for (const t of T) assert(t.gap >= 0 && doi(t.gap) <= 145.1 && Math.abs(doi(t.lech)) <= 20.1 && doi(t.phi) >= -50, `${nhan}: tay ngoai tam khop`);
    assert(sau(dinh('phi'), dinh('gap')) > .03 && sau(dinh('phi'), dinh('gap')) < .2 && sau(dinh('gap'), dinh('lech')) > .03 && sau(dinh('gap'), dinh('lech')) < .2, `${nhan}: tay khong tre pha`);
    assert(P.reduce((s, p) => s + (p.chan.gan.hong[0] - p.chan.xa.hong[0]) * (p.tay.gan.S0[0] - p.tay.xa.S0[0] + 9), 0) < 0, `${nhan}: vai va hong cung pha`);
    if (cam === 'gay') { const g = P.map((p, i) => [(i / n + .5) % 1, p.mui]).filter(([p]) => p < tru - 1e-6); assert(bien(g.map(([p, m]) => m[0] + p * chu)) < .5, `${nhan}: mui gay truot`); }
  }
  // diNghieng: tu dung yen den dung yen, chan cham dat khong bi keo le, khong nhay khop; dau tra ve khop voi dang
  for (const ten of ['be-gai', 'me', 'ong']) for (const L of [150, 300, 500, 777]) for (const huong of [1, -1]) {
    const ch = c.NGUOI(ten), T = c.giayDi(ch, L) + .4; let truoc = null;
    for (let i = -5; i <= T * 60 + 5; i++) {
      const s = c.diNghieng(ch, i / 60, 0, T, 0, L * huong), p = c.dangNghieng(ch, { t: 0, ...s }), dau = c.dauNghiengViTri(ch, { t: 0, ...s });
      assert(Math.abs(dau[0] * huong - p.dau[0]) < 1e-6 && s.face === huong, 'dauNghiengViTri lech');
      const m = { x: Math.abs(s.x), co: ['gan', 'xa'].map(l => p.chan[l].co), k: khop(p) };
      if (truoc) {
        m.co.forEach((q, j) => { const r = truoc.co[j]; if (Math.max(q[1], r[1]) > -p.ah - 1.5 && Math.min(q[1], r[1]) > -p.ah - 1.5) assert(Math.abs(q[0] + m.x - r[0] - truoc.x) < 1.6, `${ten} di ${L}: chan truot ${Math.abs(q[0] + m.x - r[0] - truoc.x).toFixed(1)} moi khung`); });
        m.k.forEach((q, j) => assert(xa(q, truoc.k[j]) < 16, `${ten} di ${L}: khop ${j} nhay ${xa(q, truoc.k[j]).toFixed(1)} o khung ${i}`));
      }
      truoc = m;
    }
    assert(Math.abs(truoc.x - L) < 1e-6, 'diNghieng khong toi dich');
  }
  assert.throws(() => c.dangNghieng(c.NGUOI('me'), { dang: 'bay' }), /st.dang/);
}
// con vat (con-vat.js): moi con, moi tu the ve duoc; chan cham dat khong truot, khong duoi mat dat, di bo thu tu ben
{
  const c = vm.createContext({ console, CanvasRenderingContext2D: { prototype: {} }, Path2D: class {} });
  vm.runInContext(['e.js', 'chars.js', 'nhan-vat.js', 'nghieng.js', 'con-vat.js'].map(f => fs.readFileSync(path.join(HQ, f), 'utf8')).join('\n;\n') + ';Object.assign(this, { VAT_MAU, CON_VAT, veConVat, dangVat, diVat, giayVat, ik });', c);
  const net = (v, st) => { const log = [], mau = { addColorStop: () => {} }; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { log.push([k, ...a.filter(x => typeof x === 'number')]); for (const x of a) assert(typeof x !== 'number' || Number.isFinite(x), `${v.ten}: ${String(k)} nhan ${x}`); return mau; }, set: (o, k, x) => { assert(x !== undefined, `${v.ten}: ${String(k)} = undefined`); o[k] = x; return true; } }); c.veConVat(g, v, st); return JSON.stringify(log); };
  assert(Object.keys(c.VAT_MAU).length >= 11, 'thieu con vat');
  for (const ten of Object.keys(c.VAT_MAU)) {
    const v = c.CON_VAT(ten), thu = v.loai === 'thu', dung = net(v, { t: 1 });
    for (const pose of ['dung', 'ngoi', 'nam', 'an']) for (const face of [-1, 1]) net(v, { t: 1, pose, face, talk: .8, vo: .5, vay: 1 });
    for (const pose of ['ngoi', 'nam', 'an']) assert(net(v, { t: 1, pose }) !== dung, `${ten}: tu the ${pose} ve giong dung`);
    for (const mood of ['vui', 'ngu', 'so', 'gian', 'buon']) assert(net(v, { t: 1, mood }) !== dung, `${ten}: mood ${mood} khong doi net`);
    // nam (va chim ngoi): bung sat dat, khong lo lung
    for (const pose of thu ? ['nam'] : ['nam', 'ngoi']) { const [, y, , ry] = c.dangVat(v, { t: 1, pose }).than; assert(Math.abs(y + ry) < 8, `${ten}: ${pose} ma bung cach dat ${-(y + ry)}`); }
    const n = 240, P = Array.from({ length: n }, (_, i) => c.dangVat(v, { t: 0, walk: i / n }));
    const soChan = thu ? 4 : 2; assert.strictEqual(P[0].chan.length, soChan);
    for (let j = 0; j < soChan; j++) {
      const dat = P.map((p, i) => [i / n, p.chan[j].dich]).filter(([, d]) => d[1] > -1e-9);
      assert(dat.length >= n * v.tru * .98, `${ten}: chan ${j} cham dat ${dat.length}/${n}`);
      for (const p of P) {
        const q = p.chan[j], be = thu ? v.chan[4] * .36 : Math.max(3.5, v.than[2] * .13) * .5, dich = [q.dich[0], q.dich[1] - be], [, co] = c.ik(q.goc[0], q.goc[1], dich[0], dich[1], q.dai, q.dai, q.bend);
        assert(Math.hypot(co[0] - dich[0], co[1] - dich[1]) < 1, `${ten}: chan ${j} khong voi toi mat dat`);
        assert(q.dich[1] <= 1e-9, `${ten}: chan duoi mat dat`);
      }
    }
    // khi ap dat, ban chan dung yen so voi mat dat (than di v.sai moi chu ky)
    for (let j = 0; j < soChan; j++) for (let i = 1; i < n; i++) { const a = P[i - 1].chan[j].dich, b = P[i].chan[j].dich; if (a[1] === 0 && b[1] === 0 && b[0] < a[0]) assert(Math.abs(b[0] - a[0] + v.sai / n) < 1e-6, `${ten}: chan ${j} truot`); }
    if (thu) { // sau trai, truoc trai, sau phai, truoc phai: moi chan cach nhau 1/4 chu ky
      const cham = P[0].chan.map((_, j) => P.findIndex((p, i) => p.chan[j].dich[1] === 0 && P[(i + n - 1) % n].chan[j].dich[1] < 0) / n);
      const tt = P[0].chan.map((q, j) => [cham[j], (q.gan ? 'gan' : 'xa') + (q.truoc ? 'Truoc' : 'Sau')]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
      const k = tt.indexOf('xaSau'); assert.strictEqual([...tt.slice(k), ...tt.slice(0, k)].join(), 'xaSau,xaTruoc,ganSau,ganTruoc', `${ten}: sai thu tu chan ${tt}`);
    }
    // diVat: toi dich, khong nhay luc bat dau va luc dung
    for (const [huong, co] of [[1, 1], [-1, 1], [1, .6], [-1, 1.5]]) {
      const T = c.giayVat(v, 400, co) + .5; let truoc = null;
      for (let i = -5; i <= T * 60 + 5; i++) {
        const s = c.diVat(v, i / 60, 0, T, 0, 400 * huong, co), p = c.dangVat(v, { t: 0, ...s });
        assert.strictEqual(s.face, huong); assert.strictEqual(s.s, co);
        const chan = p.chan.map(q => [s.x + huong * co * q.dich[0], co * q.dich[1]]);
        if (truoc) chan.forEach((q, j) => { if (q[1] === 0 && truoc[j][1] === 0 && Math.abs(q[0] - truoc[j][0]) > 1e-6) assert.fail(`${ten}: chan ${j} truot khi di`); assert(Math.hypot(q[0] - truoc[j][0], q[1] - truoc[j][1]) < v.sai * co * .25, `${ten}: chan ${j} nhay`); });
        truoc = chan;
      }
      assert(Math.abs(c.diVat(v, T + 1, 0, T, 0, 400 * huong).x - 400 * huong) < 1e-6, `${ten}: khong toi dich`);
    }
  }
  assert.throws(() => c.CON_VAT('rong'), /khong co/);
  assert.throws(() => c.dangVat(c.CON_VAT('cho'), { pose: 'bay' }), /st.pose/);
}
// phuong tien (xe.js): moi xe ve duoc voi moi tuoi; co chan toi ban dap, san xe; ban tay toi ghi dong, khong dui duoi mat dat
{
  const c = vm.createContext({ console, CanvasRenderingContext2D: { prototype: {} }, Path2D: class {} });
  vm.runInContext(['e.js', 'chars.js', 'nhan-vat.js', 'nghieng.js', 'con-vat.js', 'xe.js', 'tay.js'].map(f => fs.readFileSync(path.join(HQ, f), 'utf8')).join('\n;\n') + ';Object.assign(this, { NGUOI, NG, XE, XE_MAU, veXeNguoi, ngoiXe, coXe, dangNghieng, diXe, giayXe, buocNghieng, xe, makeCam, thayLit: f => { lit = f; } });', c);
  const net = (v, st, ng) => { const log = [], mau = { addColorStop: () => {} }; const g = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { log.push([k, ...a.filter(x => typeof x === 'number')]); for (const x of a) assert(typeof x !== 'number' || Number.isFinite(x), `${v.ten}: ${String(k)} nhan ${x}`); return mau; }, set: (o, k, x) => { assert(x !== undefined, `${v.ten}: ${String(k)} = undefined`); o[k] = x; return true; } }); c.veXeNguoi(g, v, st, ng); return JSON.stringify(log); };
  assert(Object.keys(c.XE_MAU).length >= 9, 'thieu phuong tien');
  const nguoi = ['be-gai', 'anh', 'me', 'bo', 'ong'].map(t => c.NGUOI(t));
  for (const ten of Object.keys(c.XE_MAU)) {
    const v = c.XE(ten);
    for (const ch of nguoi) for (const face of [-1, 1]) net(v, { t: 1, quang: 77, face, walk: v.day ? .3 : undefined }, { lai: ch, sau: [nguoi[0], nguoi[4]] });
    if (!v.day) assert(net(v, { t: 1, quang: 0 }, { lai: nguoi[3] }) !== net(v, { t: 1, quang: 40 }, { lai: nguoi[3] }), `${ten}: banh khong quay`);
    if (v.kin || v.day) continue;
    // nguoi lai hop voi xe: xe dap moi tuoi; xe may tu tuoi teen; con lai nguoi lon, nguoi gia
    const lai = ten === 'xe-dap' ? nguoi : ten === 'xe-may' ? nguoi.slice(1) : nguoi.slice(2);
    const ngoi = [...lai.map(ch => [ch, 'lai', ch]), ...(ten === 'xe-trau' || ten === 'xuong' ? [] : nguoi.map(ch => [ch, 'sau', nguoi[3]]))];
    for (const [ch, vai, cam] of ngoi) for (let q = 0; q < 700; q += 23) for (const chong of [0, 1]) {
      const n = c.ngoiXe(v, ch, { t: q / 100, quang: q, chong }, vai, 0, c.coXe(v, cam)), d = c.dangNghieng(ch, { t: q / 100, face: 1, view: 'side', cuoi: n.cuoi, tayDen: n.tayDen }), nhan = `${ten} ${vai} ${ch.age}`;
      for (const l of ['gan', 'xa']) {
        assert(Math.hypot(d.chan[l].co[0] - d.chan[l].dich[0], d.chan[l].co[1] - d.chan[l].dich[1]) < 3, `${nhan}: chan ${l} khong toi (${Math.hypot(d.chan[l].co[0] - d.chan[l].dich[0], d.chan[l].co[1] - d.chan[l].dich[1]).toFixed(0)})`);
        if (!v.nuoc) assert(d.chan[l].co[1] < -4, `${nhan}: chan ${l} duoi mat dat`);
        if (n.tayDen) { const e = Math.hypot(d.tay[l].Hd[0] - d.tay[l].den[0], d.tay[l].Hd[1] - d.tay[l].den[1]); assert(e < 3, `${nhan}: tay ${l} khong toi (${e.toFixed(0)})`); }
      }
    }
  }
  // diXe: dung dich, quang tang deu khong giat; xe day thi chan nguoi theo diNghieng
  for (const ten of Object.keys(c.XE_MAU)) for (const huong of [1, -1]) {
    const v = c.XE(ten), T = 4; let truoc = 0;
    for (let i = 0; i <= T * 30; i++) { const s = c.diXe(v, i / 30, 0, T, 0, 600 * huong, v.day ? nguoi[2] : undefined); assert(s.quang >= truoc - 1e-9 && s.quang - truoc < 20, `${ten}: di giat`); truoc = s.quang; }
    assert(Math.abs(truoc - 600) < 1e-6, `${ten}: khong toi dich`);
  }
  // xe thu nho/phong to (st.s): quang tinh theo co xe, x van toi dung dich
  { const v = c.XE('xe-dap'), b = c.diXe(v, 4, 0, 4, -100, 500, undefined, .5); assert(Math.abs(b.x - 500) < 1e-6 && Math.abs(b.quang - 1200) < 1e-6 && b.s === .5, 'diXe: quang khong theo co xe');
    const d = c.diXe(c.XE('xe-day'), 2, 0, 4, 0, 600, nguoi[2], .5), e = c.diXe(c.XE('xe-day'), 2, 0, 4, 0, 1200, nguoi[2]); assert(Math.abs(d.walk - e.walk) < 1e-9 && Math.abs(d.x * 2 - e.x) < 1e-6, 'diXe: chan nguoi day khong theo co xe'); }
  // qua actor (nhu video that): du hai tay o nguoi lai (thieu thi soat bao nham TAY-CHE-MAT); khung anh sang chua tron dau nguoi ngoi xa giua xe
  {
    const mau = { addColorStop: () => {} }, g = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => mau, set: (o, k, x) => { o[k] = x; return true; } }), C = c.makeCam({ x: 0, y: -300, z: 1 }), goc = c.actor, ghi = [], hop = [];
    c.thayLit((g2, sx, sy, s, box, L, ve) => { hop.push(box.map((q, i) => i % 2 ? sy + q * s : sx + q * s)); ve(g2); });
    c.actor = (g2, C2, ch, st, L) => { const r = goc(g2, C2, ch, st, L); ghi.push({ r, ch, st }); return r; };
    for (const ten of Object.keys(c.XE_MAU)) for (const face of [1, -1]) {
      const v = c.XE(ten); ghi.length = hop.length = 0;
      c.xe(g, C, v, { t: 1, face }, { lai: nguoi[3], sau: ten === 'xe-khach' ? [nguoi[2], nguoi[0], nguoi[4]] : ten === 'xe-day' || ten === 'xe-tai' ? [] : [nguoi[2]] });
      assert(ghi.length >= 2, `${ten}: khong qua actor`);
      ghi.forEach(({ r, ch, st }, i) => {
        const [x, y] = r.head, k = ch.D.r * r.s, b = hop[i];
        assert(x - k > b[0] && x + k < b[2] && y - k > b[1] && y + k < b[3], `${ten}: khung anh sang cat dau ${ch.ten || ch.age}`);
        if (st.nua !== 'xa') for (const l of ['l', 'r']) assert(Math.hypot(r.hands[l][0] - x, r.hands[l][1] - y) > k * .5, `${ten}: tay ${l} trung tam dau`);
      });
    }
  }
  assert.throws(() => c.XE('tau-bay'), /khong co/);
}
// goc 3/4: khong tay nao bi than che mat (loi cu: giau tay GAN nguoi xem); tay cam vat chi ve mot ban tay; hai tay om dung thanh bat
{
  const c = vm.createContext({ console, CanvasRenderingContext2D: { prototype: {} }, Path2D: class {} });
  vm.runInContext(['e.js', 'chars.js', 'nhan-vat.js', 'nghieng.js', 'tay.js'].map(f => fs.readFileSync(path.join(HQ, f), 'utf8')).join('\n;\n') + `;Object.assign(this, { NGUOI, CAM_DO, khopTay, drawBody, vaoThan, actor, makeCam, theo: log => { const a = arm, b = torso, d = hand, e = namTay;
    arm = (...x) => { log.push('tay' + x[4]); return a(...x); }; torso = (...x) => { log.push('than'); return b(...x); }; hand = (...x) => { if (x[6] !== 'cam') log.push('ban'); return d(...x); }; namTay = (...x) => { log.push('nam'); return e(...x); }; } });`, c);
  const mau = { addColorStop: () => {} }, g = new Proxy({}, { get: (o, k) => k in o ? o[k] : () => mau, set: (o, k, x) => { o[k] = x; return true; } }), log = []; c.theo(log);
  const ve = (ch, st) => { log.length = 0; return c.drawBody(g, ch, { t: 1, ...st }); }, dem = k => log.filter(x => x === k).length;
  for (const ten of ['be-gai', 'anh', 'me', 'ong']) {
    const ch = c.NGUOI(ten);
    for (const face of [-1, -.75, -.56, 0, .56, .75, 1]) for (const st of [{}, { hl: [-6, 44], hr: [34, 30] }, { hl: [30, 40], hr: [80, 0], armFront: [-1, 1] }]) {
      ve(ch, { face, ...st }); const than = log.indexOf('than');
      for (const k of ['tay-1', 'tay1']) assert(log.lastIndexOf(k) > than, `${ten} face ${face}: ${k} bi giau sau than`);
    }
    // canh tay dai nhu nhau o moi tu the: dich gan thi gap khuyu, khong co ngan thanh tay cut
    const { a, b } = ch.D, full = a + b;
    // khuyu doi ben thi co mot dai hep tay duoi thang, nen dem ti le chu khong doi moi dich
    let ngan = 0, tong = 0; for (const side of [-1, 1]) for (let gx = -1; gx <= 1.01; gx += .05) for (let gy = -1; gy <= 1.01; gy += .05) {
      const [El, Hd] = c.khopTay([0, 0], [gx * full, gy * full], a, b, side, {}); tong++; if (Math.hypot(...El) + Math.hypot(Hd[0] - El[0], Hd[1] - El[1]) < full * .8) ngan++; }
    assert(ngan / tong < .06, `${ten}: ${(ngan / tong * 100).toFixed(0)}% so dich lam tay co ngan`);
    // chom vai khong de len co ao: tay xoe ngang thi than duoc ve lai trong phan chom vai
    ve(ch, { face: .75, hr: [128, 40] }); assert(log.lastIndexOf('than') > log.lastIndexOf('tay1') && log.filter(x => x === 'than').length > 1, `${ten}: chom vai de len co ao`);
    ve(ch, { face: .8, behind: [1] }); assert(log.indexOf('tay1') < log.indexOf('than'), 'st.behind phai con dung duoc');
    ve(ch, { hr: [60, 20], nam: { r: { truc: 0 } }, or: () => {} }); assert(dem('ban') === 1 && dem('nam') === 1, `${ten}: tay cam vat bi ve hai ban tay`);
    ve(ch, { hr: [60, 20], nam: { r: { truc: 0 } }, or: () => {}, view: 'side' }); assert(dem('ban') === 1 && dem('nam') === 1, `${ten}: goc nghieng, tay cam vat bi ve hai ban tay`);
    ve(ch, { hr: [60, 20], nam: { r: { truc: 0 } }, view: 'side' }); assert(dem('ban') === 2, `${ten}: goc nghieng, khai nam ma khong co vat thi phai con ban tay`);
    for (const face of [-.85, 0, .85]) { let vat; const h = ve(ch, { face, ...c.CAM_DO(ch, 'bung', { face, rong: 40, ve: (g2, x, y) => { vat = [x, y - 1.6 * Math.sin(2.4 + ch.seed * 2)]; } }) });
      for (const [k, sd] of [['l', -1], ['r', 1]]) assert(Math.hypot(h[k][0] - vat[0] - sd * 40, h[k][1] - vat[1]) < 6, `${ten} face ${face}: tay ${k} khong om thanh bat (${(h[k][0] - vat[0]).toFixed(0)}, ${(h[k][1] - vat[1]).toFixed(0)})`); }
    // vaoThan nguoc voi actor: ban tay tren man hinh doi ve toa do than phai trung cho ve do vat
    let tai; const C = c.makeCam({ x: 20, y: -250, z: 1.7 }), st = { t: 1, x: -90, z: 40, face: .7, lean: .12, sit: 1, seat: 60, hr: [80, 10], or: (g2, x, y) => { tai = [x, y]; } }, r = c.actor(g, C, ch, st), q = c.vaoThan(C, ch, st, ...r.hands.r);
    assert(Math.hypot(q[0] - tai[0], q[1] - tai[1]) < .5, `${ten}: vaoThan lech`);
  }
}
// soat: bao nhip di qua cham va chan truot
{
  const { phanTich } = require(path.join(HQ, 'soat.js')), mau = (dw, dx) => Array.from({ length: 30 }, (_, i) => ({ t: i / 15, goc: 1, chu: [], ng: [{ ten: 'me', x: 300 + i * 25, y: 800, r: 80, tay: [[300 + i * 25, 1200], [340 + i * 25, 1200]], dai: 0, noi: 0, nghieng: 0, quay: 0, mat: '', di: true, buoc: { w: i * dw, x: i * dx, chuan: 108, dai: 200 } }] }));
  const loi = (...a) => phanTich(mau(...a)).map(x => x.loi.split(' ')[0]).join();
  assert.strictEqual(loi(.06, 12), ''); assert.strictEqual(loi(.06, 0), ''); assert.strictEqual(loi(.03, 6), 'NHIP-DI'); assert.strictEqual(loi(.06, 18), 'TRUOT-CHAN');
}
// anh sang: khong anh sang nao tu co tia; khai `tia` thi co
{
  const c = vm.createContext({});
  const s = fs.readFileSync(path.join(HQ, 'anh-sang.js'), 'utf8'), i = s.indexOf('const ANH_SANG'), j = s.indexOf('// ----------', i);
  vm.runInContext(s.slice(i, j) + ';this.f = docAnhSang; this.ds = Object.keys(ANH_SANG);', c);
  for (const ten of c.ds) { assert(!c.f(ten).tia, `anh sang ${ten} tu co tia`); assert(c.f({ ten, tia: {} }).tia.a > 0, `anh sang ${ten}: khai tia ma khong co`); }
}
// dong-tac.js: bieu cam phai co trong FACE; tay, goc nghieng khong nhay cho giua hai khung lien nhau
{
  const doc = f => fs.readFileSync(path.join(HQ, f), 'utf8');
  const toan = doc('e.js').split('\n').filter(l => /^const (TAU|clamp|lerp|seg|sm|eio|eout|ein|back|bat|nay) /.test(l)).join('\n');
  const { DT, FACE } = vm.runInNewContext(`(() => { ${toan}\n${lay('chars.js', 'const FACE = ')};\n${doc('dong-tac.js')}\nreturn { DT, FACE }; })()`);
  const nghi = { hl: [-12, 130], hr: [12, 130], rot: 0, lean: 0 }, xa = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const cung = x1 => t => DT.cung(t, 1, { x0: 0, y0: 0, x1, y1: 0 });
  for (const [ten, fn] of Object.entries({ nhay: t => DT.nhay(t, 1), giatMinh: t => DT.giatMinh(t, 1), nga: t => DT.nga(t, 1), reo: t => DT.reo(t, 1), chi: t => DT.chi(t, 1), phai: cung(500), trai: cung(-500), thang: cung(0) })) {
    let truoc = null;
    for (let t = .2; t < 4; t += 1 / 60) {
      const o = { ...nghi, ...fn(t) };
      assert(!o.expr || FACE[o.expr], `DT.${ten}: khong co bieu cam ${o.expr}`);
      if (truoc) {
        for (const k of ['hl', 'hr']) assert(xa(o[k], truoc[k]) < 75, `DT.${ten}: tay ${k} nhay cho tai ${t.toFixed(2)}`);
        for (const k of ['rot', 'lean']) assert(Math.abs(o[k] - truoc[k]) < .3, `DT.${ten}: ${k} giat tai ${t.toFixed(2)}`);
      }
      truoc = o;
    }
  }
}
// lo xo: dung yen thi khong lech; di deu thi tre phia sau; dung lai thi vuot qua roi tat; khong phu thuoc thu tu goi; khong lay mau truoc `tu`
{
  const doc = f => fs.readFileSync(path.join(HQ, f), 'utf8');
  const toan = doc('e.js').split('\n').filter(l => /^const (TAU|clamp|lerp|seg|sm|eio|eout|ein|back|bat|nay) /.test(l)).join('\n');
  const { DT, loXoTre } = vm.runInNewContext(`(() => { ${toan}\n${doc('dong-tac.js')}\nreturn { DT, loXoTre }; })()`);
  const gan = (a, b, e = 1e-6) => Math.abs(a - b) < e;
  assert(gan(loXoTre(() => [120, -5], 3)[0], 0), 'dung yen ma van lech');
  const chay = t => [400 * Math.min(t, 2)];
  assert(loXoTre(chay, 1.9)[0] < -10, 'di deu phai tre phia sau');
  let vuot = 0; for (let t = 2; t < 2.8; t += 1 / 30) vuot = Math.max(vuot, loXoTre(chay, t)[0]);
  assert(vuot > 5, 'dung lai phai vuot qua');
  assert(Math.abs(loXoTre(chay, 4)[0]) < .5, 'lo xo khong tat');
  const f = t => ({ t, x: 0, ...DT.nhay(t, 1) }), a = DT.loXo(f, 1.5), b = (DT.loXo(f, .4), DT.loXo(f, 2.6), DT.loXo(f, 1.5));
  assert.deepStrictEqual(a, b, 'loXo phu thuoc thu tu goi');
  let truoc = null; for (let t = .5; t < 3; t += 1 / 30) { const o = DT.loXo(f, t); if (truoc) assert(Math.abs(o.sway - truoc.sway) < 45 && Math.abs(o.headDy - truoc.headDy) < 8, `loXo giat tai ${t.toFixed(2)}`); truoc = o; }
  assert(gan(loXoTre(t => [t < 5 ? 900 : 0], 5.01, { tu: 5 })[0], 0), 'loXo lay mau truoc dau goc');
}
// tron dong tac: cong don khong ghi de; chuoi chuyen lien tuc, hai dau dung bang dong tac goc
{
  const doc = f => fs.readFileSync(path.join(HQ, f), 'utf8');
  const toan = doc('e.js').split('\n').filter(l => /^const (TAU|clamp|lerp|seg|sm|eio|eout|ein|back|bat|nay) /.test(l)).join('\n');
  const { DT } = vm.runInNewContext(`(() => { ${toan}\n${doc('dong-tac.js')}\nreturn { DT }; })()`);
  const c = DT.cong({ lean: .1, sy: 1.1, hl: [1, 1] }, { lean: .2, sy: .5, tilt: .3 });
  assert(Math.abs(c.lean - .3) < 1e-9 && Math.abs(c.sy - .55) < 1e-9 && c.tilt === .3 && c.hl[0] === 1);
  const A = () => ({ lean: 0, expr: 'happy' }), B = () => ({ lean: .4, hl: [-100, -90], hr: [100, -90], expr: 'scared' }), ds = [[0, A], [1, B], [2, A]];
  assert.strictEqual(DT.chuoi(.9, ds).expr, 'happy'); assert.strictEqual(DT.chuoi(1.6, ds).lean, .4);
  // dong tac sau khong khai x thi giu x cua dong tac truoc, khong truot ve 0
  const giu = [[0, t => ({ x: 300 * Math.min(t, 1) })], [1, B], [2, A]];
  for (let t = 1; t < 3; t += 1 / 30) assert(Math.abs(DT.chuoi(t, giu).x - 300) < 1e-9, `chuoi: mat x tai ${t.toFixed(2)}`);
  let truoc = null;
  for (let t = .8; t < 2.6; t += 1 / 30) { const o = DT.chuoi(t, ds), tay = o.hl || [-12, 130]; if (truoc) { assert(Math.abs(o.lean - truoc.lean) < .09, `chuoi: lean nhay tai ${t.toFixed(2)}`); assert(Math.hypot(tay[0] - truoc.tay[0], tay[1] - truoc.tay[1]) < 90, `chuoi: tay nhay tai ${t.toFixed(2)}`); } truoc = { lean: o.lean, tay }; }
}
// chuoi: hai lan doi cach nhau ngan hon `dai` van lien tuc
{
  const doc = f => fs.readFileSync(path.join(HQ, f), 'utf8');
  const toan = doc('e.js').split('\n').filter(l => /^const (TAU|clamp|lerp|seg|sm|eio|eout|ein|back|bat|nay) /.test(l)).join('\n');
  const { DT } = vm.runInNewContext(`(() => { ${toan}\n${doc('dong-tac.js')}\nreturn { DT }; })()`);
  const ds = [[0, () => ({ lean: 0 })], [1, () => ({ lean: 1 })], [1.1, () => ({ lean: 0 })]];
  let truoc = null; for (let t = .9; t < 1.6; t += 1 / 300) { const v = DT.chuoi(t, ds).lean; if (truoc != null) assert(Math.abs(v - truoc) < .05, `chuoi: doi nhanh bi giat tai ${t.toFixed(3)}`); truoc = v; }
}
// den diem: bong phai phu het tam den ke ca khi den sat vat rong (bat cac tu giac bong, xem diem sau vat co nam trong khong)
{
  const tu = []; let p = [];
  const m = new Proxy({}, { get: (o, k) => k in o ? o[k] : k === 'beginPath' ? () => { p = []; } : k === 'moveTo' || k === 'lineTo' ? (x, y) => p.push([x, y]) : k === 'fill' ? () => tu.push(p) : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
  const c = vm.createContext({ cv: () => ({ getContext: () => m }), W: 1080, H: 1920, rg: () => 0, rgba: () => '', clamp: x => Math.max(0, Math.min(1, x)) });
  vm.runInContext('let _denNen, _denMot;' + lay('fx.js', 'function denDiem(') + ';this.f = denDiem;', c);
  c.f(m, { den: [{ x: 540, y: 900, r: 700 }], che: [[[545, 700], [545, 1100], [605, 1100], [605, 700]]] });
  const trong = (x, y, q) => { let r = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) if ((q[i][1] > y) !== (q[j][1] > y) && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) r = !r; return r; };
  for (let x = 610; x < 1235; x += 25) assert(tu.some(q => trong(x, 901, q)), `den diem: lot sang sau vat tai x=${x}`);
}
// he hat: chi hat dang song, khong phu thuoc thu tu goi, phun lien tuc khong tang mai, het doi thi het
{
  const doc = f => fs.readFileSync(path.join(HQ, f), 'utf8');
  const c = vm.createContext({});
  vm.runInContext([...doc('e.js').split('\n').filter(l => /^(const|function) (TAU|clamp|lerp|rng)\b/.test(l)), lay('fx.js', 'function hatDangSong(')].join('\n') + ';this.f = hatDangSong;', c);
  const o = { n: 30, song: 1, goc: -1.57, xoe: 1, toc: [100, 200], trongLuc: 500, can: 2 };
  assert.strictEqual(c.f(-.1, o).length, 0); assert.strictEqual(c.f(1.2, o).length, 0); assert(c.f(.3, o).length === 30);
  const a = JSON.stringify(c.f(.5, o)); c.f(.1, o); assert.strictEqual(JSON.stringify(c.f(.5, o)), a, 'hat phu thuoc thu tu goi');
  const p = { moiGiay: 20, song: 1, toc: [100, 100] }; assert(c.f(500, p).length <= 21 && c.f(500, p).length > 8, 'phun lien tuc sai so hat'); assert.strictEqual(c.f(5, { ...p, den: 2 }).length, 0);
  const x = c.f(.5, o)[0], y = c.f(.5001, o).find(q => q.i === x.i); assert(Math.abs((y.x - x.x) / .0001 - x.vx) < 2 && Math.abs((y.y - x.y) / .0001 - x.vy) < 2, 'van toc khong khop quy dao');
}
// may quay bam muot: dau goc trung dich, trong vung chet thi dung yen, di xa thi bam theo ma khong vuot nhieu, khong giat
{
  const doc = f => fs.readFileSync(path.join(HQ, f), 'utf8');
  const toan = doc('e.js').split('\n').filter(l => /^const (TAU|clamp|lerp|seg|sm|eio|eout|ein|back|bat|nay) /.test(l)).join('\n');
  const { camTre } = vm.runInNewContext(`(() => { ${toan}\n${doc('dong-tac.js')}\nreturn { camTre }; })()`);
  const lac = t => ({ x: 30 * Math.sin(t * 20), y: -300, z: 1.5 }), di = t => ({ x: t < 1 ? 0 : 500, y: -300, z: 1.5 });
  assert(Math.abs(camTre(di, 0).x) < 1e-6);
  for (let t = 0; t < 2; t += .1) assert(Math.abs(camTre(lac, t, { vung: [40, 30] }).x) < 1e-6, 'trong vung chet ma may van lac');
  let truoc = 0, lon = 0; for (let t = .5; t < 4; t += 1 / 30) { const c = camTre(di, t, { vung: [40, 30] }); assert(Math.abs(c.x - truoc) < 70, `may giat tai ${t.toFixed(2)}`); truoc = c.x; lon = Math.max(lon, c.x); }
  assert(Math.abs(truoc - 460) < 2 && lon < 470, `may khong dung o mep vung chet: ${truoc} ${lon}`);
  assert.strictEqual(camTre(di, 1.5).x, (camTre(di, 3), camTre(di, 1.5).x), 'camTre phu thuoc thu tu goi');
}
// phu de: moi luc sang nhieu nhat mot tieng, tieng nao cung co luc sang; khoang nghi dai thi tat
{
  const c = vm.createContext({}); vm.runInContext(lay('main.js', 'function dangSang(') + '; this.f = dangSang;', c);
  const ws = [{ s: 0, e: .3 }, { s: .3, e: .5 }, { s: .52, e: .7 }, { s: 1.5, e: 1.8 }], lan = [0, 0, 0, 0];
  for (let t = -.1; t < 2; t += .005) { const on = ws.map((_, i) => c.f(ws, i, t)); assert(on.filter(Boolean).length <= 1, `hai tieng cung sang tai ${t.toFixed(2)}`); on.forEach((x, i) => { lan[i] += x; }); if (t > .8 && t < 1.4) assert(!on.some(Boolean)); }
  assert(lan.every(n => n > 20), 'co tieng khong sang');
}
// quet khung hong: cac doan noi lien, du moi khung, khong doan nao qua 8 s
{
  const c = vm.createContext({}); vm.runInContext(lay('render.js', 'function doanQuet(') + '; this.f = doanQuet;', c);
  for (const [total, n] of [[4, 40], [8, 80], [8.05, 81], [56.939, 570], [60, 600]]) { const ds = c.f(total); let truoc = 0; for (const [a, z] of ds) { assert(a === truoc && z > a && z - a <= 80, `doan quet sai: ${a}-${z}`); truoc = z; } assert(truoc === n, `quet ${total} s: ${truoc} khung, can ${n}`); }
}
// actor: hands tra ve phai trung cho tay da ve. Canvas gia chi theo doi ma tran bien doi; tay thuc lay tu ham `or`
{
  const giaCanvas = () => { let m = [1, 0, 0, 1, 0, 0]; const ngan = [];
    const nhan = (a, b, c, d, e, f) => { m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; };
    const that = { save: () => ngan.push(m), restore: () => { m = ngan.pop(); }, translate: (x, y) => nhan(1, 0, 0, 1, x, y), scale: (x, y) => nhan(x, 0, 0, y, 0, 0), rotate: a => nhan(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0), diem: (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]] };
    return new Proxy({}, { get: (_, k) => that[k] || (() => ({ addColorStop() {} })), set: () => true }); };
  const c = vm.createContext({ Path2D: class {}, CanvasRenderingContext2D: class {}, document: { createElement: () => ({ getContext: giaCanvas }) } });
  vm.runInContext([...['e.js', 'chars.js'].map(f => fs.readFileSync(path.join(HQ, f), 'utf8')), 'this.X = { nv, actor, makeCam };'].join('\n'), c);
  const { nv, actor, makeCam } = c.X, A = nv({ age: 'adult', seed: 2 });
  for (const [ten, st] of Object.entries({ thang: {}, lean: { lean: .2 }, rot: { rot: .3 }, squash: { squash: 1 }, chay: { walk: .3, run: true, face: .8 }, gop: { lean: -.2, rot: .25, flip: true, sx: 1.2, sy: .8, squash: .5, crouch: .5 }, ngoi: { sit: 1, seat: 60, lean: .15 } })) {
    let tay, dau; const g = giaCanvas(), B = { ...A, headFn: x => { dau = x.diem(0, 0); } };
    const r = actor(g, makeCam({ x: 0, y: -300, z: 1.5 }), B, { t: 0, x: 40, hr: [60, -60], ...st, or: (x, X, Y) => { tay = x.diem(X, Y); } });
    assert(Math.hypot(tay[0] - r.hands.r[0], tay[1] - r.hands.r[1]) < .5, `actor ${ten}: hands lech tay ${tay} / ${r.hands.r}`);
    assert(Math.hypot(dau[0] - r.head[0], dau[1] - r.head[1]) < 30, `actor ${ten}: head lech dau ${dau} / ${r.head}`);
  }
}
// tran.js: ten cungThu bay het duong; tay danh trong khong giat ngoai luc danh; matCat co loai mac dinh; vien khong cat hinh khi may dich
{
  const ve = [], g = new Proxy({ canvas: { width: 1080, height: 1920 } }, { get: (o, k) => k in o ? o[k] : k === 'getTransform' ? () => ({ a: 1, transformPoint: p => ({ x: p.x, y: p.y - 500 }) }) : k === 'drawImage' ? (...a) => ve.push(a) : () => ({ addColorStop() {}, width: 100 }), set: (o, k, v) => { o[k] = v; return true; } });
  const c = vm.createContext({ g, Path2D: class {}, CanvasRenderingContext2D: class {}, document: { createElement: () => ({ getContext: () => g }) } });
  vm.runInContext([...['e.js', 'chars.js', 'tran.js'].map(f => fs.readFileSync(path.join(HQ, f), 'utf8')), `
    let nTen = 0, dui; const P0 = P, l0 = line;
    P = (g, pts, mau) => { if (mau === '#cfd4da') nTen++; P0(g, pts, mau); };
    line = (g, pts, w, mau) => { if (mau === '#a06c3e') dui = pts[0]; l0(g, pts, w, mau); };
    this.ten = t => { nTen = 0; TR.cungThu(g, t, 0, { n: 1 }); return nTen; };
    this.tay = (t, nhip) => { TR.trongTran(g, 500, 1500, 600, t, nhip); return dui; }; this.TR = TR;`].join('\n'), c);
  let bay = 0; for (let t = 0; t < 1.6; t += .01) bay += c.ten(t) * .01;
  assert(bay > .85 && bay < .95, `ten bay ${bay.toFixed(2)} s, can 0.9`);
  const NH = [1, 1.35, 2.5]; let truoc = null;
  for (let i = 0; i < 1050; i++) { const t = i / 300, v = c.tay(t, NH); if (truoc && !NH.some(x => t >= x - 1e-6 && t < x + .02)) assert(Math.hypot(v[0] - truoc[0], v[1] - truoc[1]) < 60, `tay trong giat tai ${t.toFixed(2)}`); truoc = v; }
  // ngua, voi: moi kieu ve duoc, toa do huu han
  const so = []; for (const f of ['moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'ellipse', 'arc', 'translate', 'rotate', 'fillRect']) g[f] = (...a) => { for (const v of a) if (typeof v === 'number') so.push(v); };
  for (const t_ of [0, .37, 2.9]) {
    for (const kieu of ['dung', 'di', 'phi', 'chom', 'nga']) for (const tu of ['giu', 'dam', 'chem', 'cung', 'reo']) c.TR.ngua(g, 500, 1500, 300, { t: t_, kieu, k: .6, ky: { phe: 'ta', tu } });
    c.TR.ngua(g, 500, 1500, 300, { t: t_, kieu: 'phi', ky: null }); c.TR.hangKy(g, t_, { x: 500, y: 1500, co: '#d4301e' });
    for (const kieu of ['dung', 'di', 'xong', 'rong']) c.TR.voi(g, 500, 1500, 300, { t: t_, kieu });
  }
  assert(so.length > 1000 && so.every(Number.isFinite), 'ngua, voi: toa do khong huu han');
  // ngua nga: khong phan nao (ngua, ky si, vu khi) chim sau duoi mat dat; k = 1 thi nam sap han
  {
    let m = [1, 0, 0, 1, 0, 0], day = -Infinity, dinh = Infinity; const ngan = [];
    const nhan = (a, b, c, d, e, f) => { m = [m[0] * a + m[2] * b, m[1] * a + m[3] * b, m[0] * c + m[2] * d, m[1] * c + m[3] * d, m[0] * e + m[2] * f + m[4], m[1] * e + m[3] * f + m[5]]; };
    const diem = (x, y) => { const Y = m[1] * x + m[3] * y + m[5]; day = Math.max(day, Y); dinh = Math.min(dinh, Y); };
    const that = { save: () => ngan.push(m), restore: () => { m = ngan.pop(); }, translate: (x, y) => nhan(1, 0, 0, 1, x, y), scale: (x, y) => nhan(x, 0, 0, y, 0, 0), rotate: a => nhan(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0), moveTo: diem, lineTo: diem };
    const g2 = new Proxy({}, { get: (_, k) => that[k] || (() => ({ addColorStop() {} })), set: () => true });
    for (const dir of [1, -1]) for (const tu of ['giu', 'dam', 'chem', 'cung', 'reo']) for (let seed = 1; seed < 5; seed++) for (let k = 0; k <= 1.001; k += .1) {
      day = -Infinity; dinh = Infinity; c.TR.ngua(g2, 500, 1500, 300, { t: 1, dir, kieu: 'nga', k, seed, ky: { phe: 'ta', tu } });
      assert(day < 1500 + 300 * .3, `ngua nga k=${k.toFixed(1)} ${tu}: chim ${(day - 1500).toFixed(0)} px duoi dat`);
      if (k > .99) assert(dinh > 1500 - 300 * .75, `ngua nga k=1 ${tu}: con cao ${(1500 - dinh).toFixed(0)} px, chua nam xuong`);
    }
    assert.strictEqual(ngan.length, 0);
  }
  c.TR.matCat(g, 1, { thuyen: [{ x: 540 }] });
  ve.length = 0; c.TR.vien(g, () => {}); assert(ve.length && ve.every(a => a[2] === 0 && a[4] === 1920), 'vien cat hinh khi may dich');
}
// cong kich ban: trung tieu de 2 dong, mo dau cam, nguon
const py = `
import sys, json, os, tempfile; sys.path.insert(0, sys.argv[1]); import hq
d = json.load(open(sys.argv[2], encoding='utf-8'))['v1']
def chay(so=None, **doi):
    os.environ.pop('HQ_SO', None)
    if so is not None:
        f = tempfile.NamedTemporaryFile('w', delete=False, encoding='utf-8'); f.write(so); f.close(); os.environ['HQ_SO'] = f.name
    return hq.kiem_kich_ban('v1', {**d, **doi})
assert chay()
assert not chay(so='| 25/12 | Chiếc ghế để phần | x |', title='Chiếc ghế|để phần', slug='khac')
assert chay(so='| Chiếc ghế để phần thưởng |', title='Ghế|đỏ', slug='khac')
assert not chay(lines=['Ở thị trấn này, ' + d['lines'][0]] + d['lines'][1:])
assert not chay(hu_cau=False)
assert not chay(hu_cau=False, nguon=['https://vi.wikipedia.org/wiki/x'])
assert not chay(hu_cau=False, nguon=['sách giáo khoa'])
# co nguon: cau trich trong ngoac phai khai link
import re
u = 'https://www.usgs.gov/x'; trich = {c: u for c in re.findall('\u201c([^\u201d]+)\u201d', ' '.join(d['lines']))}
assert not chay(hu_cau=False, nguon=[u])
assert chay(hu_cau=False, nguon=[u], trich=trich)
# giao: video thieu nguon bi bo qua truoc khi render, video dat van duoc xuat va goi
xuat, goi = [], []
hq.xuat = lambda v: xuat.extend(v)
hq.goi = lambda f: goi.extend(json.loads(f.read_text()))
with tempfile.TemporaryDirectory() as td:
    f = os.path.join(td, 'kb.json'); json.dump({'v1': {}, 'v2': {'hu_cau': True}}, open(f, 'w'))
    try: hq.giao(f); assert False, 'giao phai thoat ma loi'
    except SystemExit as e: assert e.code == 1
assert xuat == ['v2'] and goi == ['v2'], (xuat, goi)
# chon-giong mang van tay cua ban thu sang; ban nen hong thi giu tep goc
from pathlib import Path
hq.run = lambda *a, **k: Path(a[-1]).write_bytes(b'nen') if a[0] == 'ffmpeg' else None
hq.keo_duoi = lambda v: None
with tempfile.TemporaryDirectory() as td:
    v = Path(td); (v / 'audio').mkdir(); (v / 'thu-giong/audio').mkdir(parents=True)
    (v / 'audio/van-tay.json').write_text('{"s01": "a", "s02": "cu"}'); (v / 'timeline.json').write_text('{"total": 1}')
    (v / 'thu-giong/audio/van-tay.json').write_text('{"s02_1": "moi"}'); (v / 'thu-giong/audio/s02_1.wav').write_bytes(b'x')
    hq.chon_giong(str(v), 's02', '1')
    assert json.loads((v / 'audio/van-tay.json').read_text()) == {'s01': 'a', 's02': 'moi'}
    f = v / 'a.mp4'; f.write_bytes(b'goc' * 9)
    for dat, ra in ((False, b'goc' * 9), (True, b'nen')):
        hq.run_kiem = lambda *a, dat=dat: dat
        hq.nen_giao(f, v / 'timeline.json', 5); assert f.read_bytes() == ra and not (v / 'a.nen.mp4').exists()
# khung hong thi xuat dung truoc khi render; ten tieng nen la thi canh bao, khong dung
import importlib, subprocess; importlib.reload(hq); goi_node = []
def node_gia(v, mode, *a, **k):
    goi_node.append(mode)
    if mode == 'loi': raise subprocess.CalledProcessError(1, 'node')
hq.node = node_gia
try: hq.xuat(['v1']); assert False, 'xuat phai dung khi co khung hong'
except subprocess.CalledProcessError: assert goi_node == ['loi']
try: import numpy, soundfile
except ImportError: print('bo qua kiem mix.py: thieu numpy, soundfile', file=sys.stderr)
else:
    import mix
    assert not mix.nen_canh([[0, 1, 'gio', .5]], 1, mix.SR).any()
    assert mix.nen_canh([[0, 1, 'gio', .5], [0, 1, 'wind', .5]], 1, mix.SR).any()
`;
require('child_process').execFileSync('python3', ['-B', '-c', py, HQ, path.join(HQ, '..', 'vi-du', 'hq-mau', 'kb.json')], { stdio: ['ignore', 'ignore', 'inherit'] });
// bim doi: ve truoc dau (goc nam duoi toc), sau tay buong, truoc tay dua vao nguc
{ const s = fs.readFileSync(path.join(HQ, 'chars.js'), 'utf8'), v = ['veTay(sd => !vaoNguc(sd));', 'if (ch.bimFn && !back) ch.bimFn(', 'veTay(vaoNguc);', '(ch.headFn || head)(g'].map(x => s.indexOf(x));
  assert(v.every((x, i) => x > 0 && (!i || x > v[i - 1])), 'bim toc sai thu tu lop: ' + v); }
// toc xoa (long, raincoat): nhin truoc phai ve truoc chan, than; ve sau than thi toc trum len co, nguc
{ const s = lay('chars.js', 'function drawBody('), v = ['tocXoa(g', '  drawLegs();', '\n  torso(g', '(ch.headFn || head)(g'].map(x => s.indexOf(x));
  assert(v.every((x, i) => x > 0 && (!i || x > v[i - 1])), 'toc xoa sai thu tu lop: ' + v);
  assert(!lay('chars.js', 'function hairBack(').includes("'long'"), 'hairBack con ve toc xoa de len than'); }
console.log('kiem chibi25d hq: DAT');
