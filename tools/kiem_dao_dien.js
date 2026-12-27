// kiem_dao_dien.js - kiem phan thuan cua hq/dao-dien.js (moc thoi gian, gia tri dong) va file canh mau. Khong can trinh duyet.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const HQ = path.join(__dirname, '../chibi25d/hq');
const ctx = { console };
vm.createContext(ctx);
const nguon = f => fs.readFileSync(path.join(HQ, f), 'utf8');
// lay cac ham toan hoc dau e.js (den truoc phan mau), khong can canvas
const e = nguon('e.js'); vm.runInContext(e.slice(e.indexOf('const TAU'), e.indexOf('// ---------- mau')), ctx);
vm.runInContext(nguon('dao-dien.js') + ';this.DD = DD; this.ddMoc = ddMoc; this.ddGt = ddGt; this.ddSt = ddSt;', ctx);
const { ddMoc, ddGt, ddSt } = ctx;
const h = { Q: (s, w, n) => s * 10 + (n || 1), QE: (s, w, n) => s * 10 + (n || 1) + .5, SC: s => s * 10 };
assert.strictEqual(ddMoc('s3', 0, h), 30);
assert.strictEqual(ddMoc('+1.25', 4, h), 5.25);
assert.strictEqual(ddMoc('s1:lau#2', 0, h), 12);
assert.strictEqual(ddMoc('s2:Đứa>+0.5', 0, h), 22);
assert.strictEqual(ddMoc('s6+0.5', 0, h), 60.5);
assert.throws(() => ddMoc('canh1', 0, h), /moc sai/);
const u = { k: .5, s: 0, e: 4, d: 4, a: 2 };
assert.strictEqual(ddGt([0, 10], 2, u, h), 5);
assert.strictEqual(ddGt({ nhip: 2.5 }, 2, u, h), 5);
assert.strictEqual(ddGt({ tu: 0, den: 10, dai: 4 }, 1, u, h), 2.5);
assert.strictEqual(ddGt({ cong: [1, { song: [2, 0, 9] }] }, 1, u, h), 3);
assert.throws(() => ddGt({ la: 1 }, 1, u, h), /gia tri sai/);
const st = ddSt({ expr: 'a', di: { tu: 1, den: 2 }, khi: [{ tu: '+1', expr: 'b' }] }, 2, u, h);
assert.strictEqual(st.expr, 'b');
assert.strictEqual(st.di.den, 2); // lenh di khong bi tinh thanh so
// diem tay, danh sach tay ve truoc: [a, b] la toa do / danh sach, khong noi suy thanh mot so (tung lam mat canh tay)
const tay = ddSt({ x: [0, 10], hl: [50, -30], hr: [{ song: [7, 0, 1] }, 52], armFront: [-1, 1], khi: [{ tu: '+1', hl: [60, [0, 10]] }] }, 2, u, h);
assert.strictEqual(tay.x, 5);
assert.deepStrictEqual([...tay.hl], [60, 5]);
assert.deepStrictEqual([...tay.hr], [7, 52]);
assert.deepStrictEqual([...tay.armFront], [-1, 1]);
// file mau: moc dung cu phap, ten boi canh, do vat, hieu ung deu co trong thu vien
const tv = nguon('thu-vien.js');
const co = (nhom, ten) => new RegExp(`DD\\.${nhom}(\\.${ten}\\b|\\['${ten}'\\])`).test(tv) || Object.prototype.hasOwnProperty.call(ctx.DD[nhom] || {}, ten);
const K = JSON.parse(fs.readFileSync(path.join(__dirname, '../chibi25d/vi-du/hq-mau-canh/v1.canh.json'), 'utf8'));
for (const s of [...K.goc, K.bia]) {
  if (s.t !== undefined && s !== K.bia) ddMoc(s.t, 0, h);
  const b = typeof s.boi === 'string' ? s.boi : s.boi.ten; assert(co('boi', b), 'boi canh ' + b);
  for (const o of s.lop) {
    if (o.vat) assert(co('vat', o.vat), 'vat ' + o.vat);
    else if (o.hieu) assert(co('hieu', o.hieu), 'hieu ' + o.hieu);
    else { assert(K.nhan_vat[o.ai], 'nhan vat ' + o.ai); if (o.cam) assert(co('cam', o.cam), 'vat cam ' + o.cam); }
  }
}
// lop y dinh: mau hq-dien dung viec, nhan vat, boi canh, do vat co that
vm.runInContext(nguon('dien.js') + ';this.VIEC = VIEC; this.ddCho = ddCho; this.ddDuong = ddDuong;', ctx);
assert.strictEqual(ctx.ddCho('trai'), -200);
assert.deepStrictEqual([...ctx.ddDuong('ngoai-trai>100')], [-620, 100]);
assert.throws(() => ctx.ddCho('xa'), /cho dung sai/);
const M = JSON.parse(fs.readFileSync(path.join(__dirname, '../chibi25d/vi-du/hq-dien/v1.canh.json'), 'utf8'));
for (const s of M.goc) {
  ddMoc(s.t, 0, h);
  assert(co('boi', s.boi), 'boi canh ' + s.boi);
  for (const [ai, viec, , o = {}] of s.dien || []) { assert(M.nhan_vat[ai], 'nhan vat ' + ai); assert(ctx.VIEC[viec], 'viec ' + viec); if (o.cam) assert(co('cam', o.cam), 'vat cam ' + o.cam); }
  for (const o of [...(s.lop || []), ...(s.tren || [])]) if (o.vat) assert(co('vat', o.vat), 'vat ' + o.vat);
}
console.log('[OK] dao-dien: moc, gia tri dong, lop y dinh, file canh mau');
// bo soat hinh: du lieu gia co loi phai bat, khung sach khong duoc bao
const { phanTich, BUOC } = require('../chibi25d/hq/soat.js');
const ng = (ten, x, y, them) => ({ ten, x, y, r: 100, tay: [[x - 150, y + 250], [x + 150, y + 250]], dai: 0, noi: 0, nghieng: 0, quay: 0, mat: '', ...them });
const chuoi = f => Array.from({ length: Math.round(3 / BUOC) }, (_, i) => ({ t: i * BUOC, goc: 1, chuyen: false, ng: f(i), chu: [] }));
const loi = f => phanTich(chuoi(f)).map(x => x.loi.split(' ')[0]);
assert.deepStrictEqual(loi(i => [ng('A', 300 + i * 8, 700)]), []);
assert.deepStrictEqual(loi(() => [ng('A', 540, 700)]), ['DUNG-YEN']);
assert.deepStrictEqual(loi(i => [ng('A', 540, 700, { noi: .5 }), ng('B', 560, 720, { quay: i % 2 })]), ['MAT-BI-CHE']);
assert.deepStrictEqual(loi(() => [ng('A', 10, 700, { noi: .5 })]), ['MAT-NGOAI-KHUNG']);
// chuyen dong tay: khua lien tuc va nhay cho phai bat; cu chi dua len roi giu thi khong
const vung = f => i => [ng('A', 540, 700, { noi: .5, tay: [[390, 950], [690, 950 + f(i * BUOC)]] })];
assert(loi(vung(t => 60 * Math.sin(t * 25))).includes('TAY-GIAT'));
assert(loi(vung(t => (t > 1 ? -200 : 0))).includes('TAY-NHAY'));
assert.deepStrictEqual(loi(vung(t => -150 * Math.min(1, t / .5))), []);
// anh sang: moi ten trong bang tu dong phai co that; ten sai phai bao loi
{
  const doc = f => fs.readFileSync(path.join(__dirname, '../chibi25d/hq', f), 'utf8'), as = vm.runInNewContext(doc('anh-sang.js') + ';({ ANH_SANG, docAnhSang })', { clamp: x => x });
  const bang = doc('thu-vien.js').match(/Object\.assign\(DD\.sang, (\{.*?\})\);/)[1], sg = vm.runInNewContext(`(${bang})`);
  for (const k in sg) for (const o of [{}, { mua: 1 }, { chieu: 1 }, { dem: 1 }]) assert(as.ANH_SANG[sg[k](o)], `boi canh ${k}: khong co anh sang ${sg[k](o)}`);
  assert.throws(() => as.docAnhSang('nangg'), /khong co anh sang/);
  assert.strictEqual(as.docAnhSang(null), null);
  assert.strictEqual(as.docAnhSang({ ten: 'dem', bong: false }).bong, null);
  assert.strictEqual(as.docAnhSang('nang'), as.docAnhSang('nang'));
  // chieu khong co tia san: ghi de mot phan van phai du truong, tia den tu cung phia nguon sang (phai)
  const tia = as.docAnhSang({ ten: 'chieu', tia: { a: .1 } }).tia; assert.strictEqual(tia.a, .1); assert(tia.col && tia.dai && tia.xoe && tia.x > 1080 && Math.cos(tia.goc) < 0);
  assert.strictEqual(as.docAnhSang({ ten: 'nang', tia: null }).tia, null);
  // null, false o mot goc phai tat anh sang chung; khong khai thi theo goc file
  const goc = [{}, { anh_sang: null }, { anh_sang: false }, { anh_sang: 'dem' }].map((x, i) => ({ t: 's' + (i + 1), boi: 'san', may: {}, lop: [], ...x }));
  assert.deepStrictEqual([...ctx.daoDien({ title: '', anh_sang: 'nang', goc }).shots(h.Q, h.QE, h.SC)].map(s => s.anhSang || null), ['nang', null, null, 'dem']);
  console.log('[OK] anh sang: ten, bang tu dong, tat tung goc, tia');
}
console.log('[OK] soat: bat dung loi che mat, ngoai khung, dung yen, tay giat, tay nhay');
// buoc chan: khi cham dat, ban chan phai dung yen tren mat dat (than tien bao nhieu, chan lui bay nhieu), khong thi nhin nhu di lui
{
  const src = fs.readFileSync(path.join(__dirname, '../chibi25d/hq/chars.js'), 'utf8'), a = src.indexOf('function buocChan'), f = vm.runInNewContext('const sm = x => x * x * (3 - 2 * x);' + src.slice(a, src.indexOf('\n}\n', a) + 2) + '; buocChan');
  for (const [L, chay, chan] of [[256, false, 142], [150, false, 82], [460, true, 142], [800, true, 82]]) for (const sd of [-1, 1]) {
    let truoc = null;
    for (let w = 0; w < 2; w += .01) { const b = f(w, sd, L, chay, chan), dat = w * L + b.off;
      assert(Math.abs(b.off) <= chan * .61, 'chan duoi qua xa');
      if (b.nhac === 0 && truoc && truoc.nhac === 0 && b.off < truoc.off) assert(Math.abs(dat - truoc.dat) < 1e-6, 'chan truot tren mat dat');
      truoc = { dat, off: b.off, nhac: b.nhac }; }
  }
  console.log('[OK] buoc chan: chan tru khong truot');
}
