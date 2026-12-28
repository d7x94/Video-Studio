// Mau tran bo (hu cau, co ngua va voi) dung bo canh TR (references/tran-danh.md).
const DO = TR.taoTuong({ kieu: 'do' }), GIAC = TR.taoTuong({ kieu: 'cham' });
// nhip trong: hai tieng roi ngung (cung moc cho hinh va tieng)
const NHIP = [];
for (let i = 0; i < 80; i++) NHIP.push(.4 + i * 1.5, .75 + i * 1.5);

// moi kieu goc mot duong chan troi va mot khoang nui rieng, de cac goc khong trung khung
const dong_ = (g, t, mood = 'chieu', hy = 700, x = 0) => TR.canhDat(g, TR.CAM({ x, y: 700, hy }), mood, t);
// camera nhe: phong quanh tam
function phong(g, z, cx, cy, ve) { g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-cx, -cy); ve(); g.restore(); }
const lac = (g, t, ds, manh = 26) => { let x = 0, y = 0; for (const c of ds) { const [a, b] = TR.rungMay(t, c, manh); x += a; y += b; } g.translate(x, y); };

function thanh(g, t, o = {}) { TR.thanhLuy(g, t, Object.assign({ x: 540, y: 1250, w: 1400, h: 540, phe: 'ta', phetan: 'giacCham' }, o)); }

// ong lao va trong: dung tren mat thanh, troi phia sau
function nhinXuong(g, t, mood = 'chieu', tien = 0) {
  dong_(g, t, mood, 620, 300);
  TR.hangQuan(g, t, { x: 540, y: 1010, h: 110, cot: 14, hang: 4, phe: 'giacCham', kieu: 'di', dir: -1, co: '#2f5c9c', coMoi: 4, seed: 19, tien });
  TR.buiMu(g, 540, 1020, 1300, t, .6, 11);
}
function gocTrong(g, t, u) {
  nhinXuong(g, t); phong(g, 1.02 + .08 * eio(u.k), 540, 1100, () => {
    TR.matThanh(g, 1330, { sz: 170, lech: 40 });
    TR.trongTran(g, 620, 1720, 640, t, NHIP, 'taTran');
  });
}
// can mat trong: dui giang xuong
function canTrong(g, t, u, o = {}) {
  dong_(g, t, o.mood, 1080, 900);
  phong(g, 1 + .12 * u.k, 600, 1200, () => TR.trongTran(g, 660, 1620, 900, t, NHIP, 'taTran'));
}
function doanGiac(g, t, u, o = {}) {
  dong_(g, t, o.mood); phong(g, 1.12 - .1 * eio(u.k), 540, 960, () => {
    TR.hangQuan(g, t, { x: 540, y: 1080, h: 150, cot: 11, hang: 4, phe: 'giacCham', kieu: 'di', dir: -1, co: '#2f5c9c', coMoi: 3, seed: 31 });
    TR.buiMu(g, 540, 1100, 1300, t, .7, 2);
    TR.hangQuan(g, t, { x: 270, y: 1500, h: 330, cot: 4, hang: 2, phe: 'giacCham', kieu: 'di', dir: -1, co: '#2f5c9c', coMoi: 3, seed: 5, tien: 90 * u.k });
    TR.hangKy(g, t, { x: 850, y: 1420, h: 270, cot: 2, hang: 2, dx: 250, dir: -1, phe: 'giacCham', co: '#2f5c9c', seed: 52, tien: 200 * u.k });
    TR.buiMu(g, 540, 1540, 1200, t, .8, 9);
  });
}
function tuongGiac(g, t, u, o) {
  dong_(g, t, 'bao', 900, 500);
  TR.hangQuan(g, t, { x: 540, y: 1200, h: 190, cot: 10, hang: 3, phe: 'giacCham', kieu: ['dung', 'reo'], co: '#2f5c9c', coMoi: 3, seed: 44 });
  phong(g, 1 + .07 * u.k, 540, 960, () => TR.tuong(g, GIAC, t, { z: 2.1, x: 500, cao: 230, tu: o.tu || 'chi', talk: o.talk || 0, expr: o.expr || 'smug' }));
  TR.hangQuan(g, t, { x: 540, y: 1900, h: 420, cot: 6, hang: 1, phe: 'giacCham', kieu: 'dung', seed: 47 });
}
function congThanh(g, t, u, o = {}) {
  dong_(g, t, o.mood); lac(g, t, o.cham || [], 30);
  phong(g, 1.02 + .1 * eio(u.k), 540, 1000, () => {
    thanh(g, t, { y: 1250, pha: o.pha || 0, t0Pha: o.t0Pha, chay: o.chay || 0, thang: o.thang || [], linh: 10 });
    if (o.quan !== false) {
      TR.hangQuan(g, t, { x: 540, y: 1490, h: 260, cot: 7, hang: 2, phe: 'giacCham', kieu: o.kieu || ['dam', 'reo', 'chem', 'thu'], dir: 1, seed: 8, tien: o.tien || 0 });
      TR.hangQuan(g, t, { x: 560, y: 1760, h: 380, cot: 4, hang: 1, phe: 'giacCham', kieu: ['reo', 'dam'], seed: 61, tien: o.tien || 0 });
      TR.buiMu(g, 540, 1560, 1200, t, .6, 4);
    }
  });
}
// hai goc cung ten: giac ban len (nhin tu duoi) va quan ta ban xuong (nhin tu mat thanh)
function cungTen(g, t, u) {
  dong_(g, t); thanh(g, t, { y: 1150, h: 470, linh: 12, thang: [-330, 330] });
  TR.cungThu(g, t, u.s, { x: 90, y: 1640, n: 5, dx: 190, h: 400, rot: -.5, phe: 'giacCham', phe2: 'giacCham' });
  TR.loatTen(g, t, u.s + .2, { a: [0, 1300, 700, 150], b: [200, 650, 700, 150], n: 44, vong: 430, L: 70, gian: u.d * .7 });
}
function banXuong(g, t, u) {
  nhinXuong(g, t, 'chieu', 60 * u.k);
  TR.cungThu(g, t, u.s - .5, { x: 120, y: 1500, n: 4, dx: 230, h: 430, rot: .12 });
  TR.matThanh(g, 1400, { sz: 180 });
  TR.loatTen(g, t, u.s, { a: [200, 1100, 600, 100], b: [0, 850, 1000, 180], n: 30, vong: 200, L: 54, gian: u.d * .6 });
}
function tuongQuat(g, t, u, o) {
  dong_(g, t, 'chieu', 560, 1400); TR.hangQuan(g, t, { x: 540, y: 1100, h: 170, cot: 11, hang: 4, phe: 'ta', phe2: 'taTran', kieu: ['dung', 'reo'], co: '#d4301e', coMoi: 3, seed: 23 });
  phong(g, 1 + .08 * u.k, 540, 960, () => TR.tuong(g, DO, t, { z: 2.3, x: 500, cao: 190, tu: o.tu || 'chi', talk: o.talk || 0, expr: o.expr || 'angry' }));
  TR.hangQuan(g, t, { x: 540, y: 1920, h: 440, cot: 6, hang: 1, phe: 'ta', phe2: 'taTran', kieu: 'dung', seed: 29 });
}
function ongLac(g, t, u) {
  nhinXuong(g, t, 'bao', -40 * u.k); TR.matThanh(g, 1330, { sz: 170, lech: 120 });
  phong(g, 1.12, 560, 1040, () => TR.trongTran(g, 620, 1720, 640, t, NHIP, 'taTran'));
}
// phuc binh tu rung: xa (rung lay) va can (xong toi)
function phucBinh(g, t, u) {
  dong_(g, t, 'chieu', 800, 700); phong(g, 1.06 + .06 * u.k, 540, 1000, () => {
    TR.rungCay(g, t, 1060, 1);
    for (let i = 0; i < 9; i++) bui(g, i * 135 + hash(i) * 40, 1085, 1.2 + hash(i + 4) * .6, ['#1c3012', '#33501f', '#56762e'], 20 + i);
    const k = eout(seg(t, u.s + .5, u.e));
    if (k > 0) { TR.hangQuan(g, t, { x: 540, y: 1150 + 220 * k, h: 170 + 90 * k, cot: 8, hang: 3, phe: 'ta', phe2: 'taTran', kieu: ['reo', 'di', 'dam'], co: '#d4301e', coMoi: 3, seed: 71 }); TR.buiMu(g, 540, 1180 + 220 * k, 1200, t, .8, 6); }
    bui(g, 90, 1500, 2.2, ['#26401c', '#3f6a2a', '#6a9a3c'], 3); bui(g, 1000, 1540, 2.4, ['#26401c', '#3f6a2a', '#6a9a3c'], 4);
  });
}
// voi ra khoi rung roi ky binh vot len
function voiRa(g, t, u) {
  dong_(g, t, 'chieu', 520, 1900); lac(g, t, [u.s + .1, u.s + .8, u.s + 1.5], 20); TR.rungCay(g, t, 960, .8, 80);
  const k = u.k;
  TR.voi(g, 200 + 90 * k, 1120, 200, { t, kieu: 'xong', seed: 5, linh: 1 });
  TR.voi(g, 370 + 120 * k, 1430, 430, { t, kieu: t < u.s + 1.3 ? 'rong' : 'xong', seed: 8 });
  TR.buiMu(g, 540, 1520, 1300, t, .5, 8);
}
function kyXung(g, t, u) {
  dong_(g, t, 'chieu', 660, 2900); lac(g, t, [u.s + .1], 24); TR.rungCay(g, t, 1000, .3, 90);
  TR.hangKy(g, t, { x: 380, y: 1100, h: 180, cot: 4, hang: 2, co: '#d4301e', seed: 63, tien: 260 * u.k });
  TR.buiMu(g, 500, 1110, 1300, t, .6, 14);
  TR.ngua(g, 230 + 420 * u.k, 1470, 580, { t, kieu: 'phi', mau: 'nau', seed: 4, ky: { phe: 'ta', tu: 'dam' } });
  TR.buiMu(g, 300 + 420 * u.k, 1500, 800, t, .55, 15);
}
function vayKin(g, t, u) {
  dong_(g, t); thanh(g, t, { y: 900, h: 300, pha: 1, linh: 8 });
  TR.voi(g, 150 + 110 * u.k, 1180, 230, { t, kieu: 'xong', seed: 5 });
  TR.ngua(g, 930 - 90 * u.k, 1140, 270, { t, kieu: 'chom', dir: -1, mau: 'hong', seed: 9, ky: { phe: 'ta', tu: 'chem' } });
  TR.hangQuan(g, t, { x: 180 + 60 * u.k, y: 1350, h: 270, cot: 3, hang: 3, phe: 'ta', kieu: 'dam', dir: 1, khien: true, seed: 81 });
  TR.hangQuan(g, t, { x: 900 - 60 * u.k, y: 1350, h: 270, cot: 3, hang: 3, phe: 'ta', phe2: 'taTran', kieu: 'dam', dir: -1, khien: true, seed: 83 });
  TR.hangQuan(g, t, { x: 540, y: 1250, h: 240, cot: 3, hang: 2, phe: 'giacCham', kieu: 'thu', khien: true, seed: 85 });
  TR.buiMu(g, 540, 1420, 1100, t, .7, 3);
}
function hon(g, t, u, o) {
  dong_(g, t, 'lua', 880, 2300); TR.rungCay(g, t, 1150, 0, 120);
  lac(g, t, o.cham, 22);
  phong(g, 1.04 + .1 * eio(u.k), 540, 1400, () => TR.giapLaCa(g, t, u, { x0: 340, x1: 760, y: 1700, h: 430, ta: 'ta', ta2: 'taTran', giac: 'giacCham', ha: .65, n: 3, hang: 3, cham: o.cham }));
  TR.tanLuaKhung(g, t, 70, .8);
}
function cuiDau(g, t, u, o) {
  dong_(g, t, 'nay', 820, 2600); phong(g, 1.02 + .06 * u.k, 540, 960, () => {
    thanh(g, t, { y: 1100, h: 420, pha: 1, linh: 6 });
    TR.tuong(g, DO, t, { z: 1.75, x: 250, cao: 470, nod: eio(seg(t, u.s + .2, u.s + 1)) * (o.cui ? .8 : 0), expr: o.expr || 'calm', talk: o.talk || 0 });
    TR.trongTran(g, 860, 1780, 460, t, o.go ? NHIP : [], 'taTran');
  });
}

const VIDEO = {
  title: 'HAI TIẾNG TRỐNG|MỘT QUÃNG LẶNG', accent: '#ffd84a', titleY: 300, titleSize: 84, subY: 1500, music: 'hoi-hop',
  shots: (Q, QE, SC) => {
    const c3 = [QE(3, 'cổng') + .5, QE(3, 'cổng') + 1.7, QE(3, 'cổng') + 2.9];
    const vo = Q(5, 'vỡ');
    const hon_ = [SC(8) - 4.2, SC(8) - 3.2, SC(8) - 2.2, SC(8) - 1.1];
    return [
      { t: 0, draw: (g, t, u) => congThanh(g, t, u, { kieu: 'dam', cham: [.5, 1.6] }) },
      { t: Q(1, 'ông', 1), draw: (g, t, u) => gocTrong(g, t, u) },
      { t: Q(1, 'Trống'), in: 'whip', draw: (g, t, u) => canTrong(g, t, u) },
      { t: SC(2), in: 'whip', draw: (g, t, u) => doanGiac(g, t, u, { mood: 'bao' }) },
      { t: Q(2, 'Tướng'), draw: (g, t, u) => tuongGiac(g, t, u, { talk: noi(t, 2) }) },
      { t: SC(3), in: 'flash', draw: (g, t, u) => cungTen(g, t, u) },
      { t: Q(3, 'bắn'), draw: (g, t, u) => banXuong(g, t, u) },
      { t: Q(3, 'rồi'), draw: (g, t, u) => congThanh(g, t, u, { thang: [-360, 360], kieu: 'reo' }) },
      { t: QE(3, 'cổng') + .2, draw: (g, t, u) => congThanh(g, t, u, { kieu: 'dam', cham: c3, tien: 40 * u.k, thang: [-360, 360] }) },
      { t: SC(4), in: 'whip', draw: (g, t, u) => tuongQuat(g, t, u, {}) },
      { t: Q(4, 'Đánh'), draw: (g, t, u) => tuongQuat(g, t, u, { tu: 'giuong', talk: noi(t, 4) }) },
      { t: SC(5), draw: (g, t, u) => canTrong(g, t, u, { mood: 'bao' }) },
      { t: Q(5, 'Cánh'), in: 'flash', draw: (g, t, u) => congThanh(g, t, u, { pha: seg(t, vo, vo + .9), t0Pha: vo, cham: [vo], kieu: 'dam' }) },
      { t: QE(5, 'nước') + .1, draw: (g, t, u) => congThanh(g, t, u, { pha: 1, chay: .7, kieu: 'di', tien: 240 * u.k, cham: [u.s + .3] }) },
      { t: SC(6), in: 'dissolve', draw: (g, t, u) => tuongGiac(g, t, u, { expr: 'surprise', tu: 'dung' }) },
      { t: Q(6, 'cả'), draw: (g, t, u) => phucBinh(g, t, u) },
      { t: Q(6, 'Hai'), in: 'whip', draw: (g, t, u) => ongLac(g, t, u) },
      { t: SC(7), in: 'flash', draw: (g, t, u) => voiRa(g, t, u) },
      { t: Q(7, 'kỵ'), draw: (g, t, u) => kyXung(g, t, u) },
      { t: Q(7, 'Trước'), draw: (g, t, u) => vayKin(g, t, u) },
      { t: QE(7, 'chạy') + .2, in: 'flash', draw: (g, t, u) => hon(g, t, u, { cham: hon_ }) },
      { t: SC(8), in: 'dissolve', draw: (g, t, u) => cuiDau(g, t, u, { cui: true }) },
      { t: Q(8, 'Ông'), draw: (g, t, u) => cuiDau(g, t, u, { talk: noi(t, 8), expr: 'smile', go: true }) },
    ];
  },
  audio: (Q, QE, SC) => {
    const vo = Q(5, 'vỡ'), sfx = [];
    for (const n of NHIP) if (n < SC(2) || (n >= SC(4) && n < SC(7))) sfx.push([n, 'trong_tran', n < 1 ? .8 : .5]);
    sfx.push([SC(2), 'tu_va', .6], [SC(3), 'loat_ten', .7], [SC(3) + 1.2, 'loat_ten', .5], [QE(3, 'cổng') + .2, 'ho_reo', .8]);
    for (const d of [.5, 1.7, 2.9]) sfx.push([QE(3, 'cổng') + d, 'va_manh', .7]);
    sfx.push([SC(2) + .7, 'ngua_hi', .5], [SC(7) + .1, 'voi_rong', .9], [Q(7, 'kỵ'), 'ngua_hi', .6], [SC(7) + 1.4, 'voi_rong', .5]);
    sfx.push([vo, 'go_gay', .9], [vo + .05, 'va_manh', .9], [vo + .4, 'ho_reo', .7], [Q(6, 'cả'), 'tu_va', .7], [SC(7), 'ho_reo', .9]);
    for (const d of [4.2, 3.2, 2.2, 1.1]) sfx.push([SC(8) - d, 'guom', .5]);
    return { amb: [[0, SC(2), 'drums', .25], [SC(2), Q(2, 'Tướng'), 'vo_ngua', .3], [SC(7), Q(7, 'Trước'), 'vo_ngua', .45], [SC(3), SC(6), 'lua', .25], [SC(8), TL.total, 'birds', .4]], sfx };
  },
  cover(g) {
    dong_(g, 2, 'chieu'); thanh(g, 2, { y: 1280, h: 560, linh: 10, chay: .8 });
    TR.hangQuan(g, 2.2, { x: 540, y: 1560, h: 300, cot: 6, hang: 2, phe: 'giacCham', kieu: 'reo', seed: 8 });
    TR.trongTran(g, 600, 1660, 540, .45, [.4], 'taTran');
    chu(g, 'HAI TIẾNG TRỐNG', 540, 380, 100, { fill: '#fff', lw: 22, stroke: '#2a0c08' });
    chu(g, 'MỘT QUÃNG LẶNG', 540, 510, 88, { fill: '#ffd84a', lw: 22, stroke: '#2a0c08' });
  },
};
