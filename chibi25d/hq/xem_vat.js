// xem_vat.js - ve tam xem thu kho-vat.js, moi o mot vi du goi dung cach (cung la mau de chep). Chay: node hq/xem_vat.js RA.jpg
const fs = require('fs'), path = require('path'), os = require('os');
const TOOLS = process.env.STUDIO_TOOLS || path.join(os.homedir(), 'studio/.tools');
const puppeteer = require(path.join(TOOLS, 'node_modules/puppeteer-core'));
const [, , RA] = process.argv;
if (!RA) { console.error('dung: node xem_vat.js RA.jpg'); process.exit(2); }
const src = ['e.js', 'gl.js', 'trai-dat.js', 'chars.js', 'nhan-vat.js', 'nghieng.js', 'con-vat.js', 'xe.js', 'props.js', 'tay.js', 'kt.js', 'them.js', 'anh-sang.js', 'fx.js', 'dong-tac.js', 'canh-vat.js', 'tran.js', 'kho-canh.js', 'kho-vat.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8'));
function veXemVat() {
  const c = document.getElementById('c'), t = 2.6, V = VAT;
  const C = makeCam({ x: 0, y: -330, z: .8 });
  const at_ = (g, x, y, s, ve) => { g.save(); g.translate(x, y); g.scale(s, s); ve(); g.restore(); };
  // [ten o, nen, ham ve]
  const O = [
    ['thamCo, xaNui, coMoTienCanh', '#bfe0f5', g => { V.xaNui(g, C, t, 'a'); V.thamCo(g, C, t); V.coMoTienCanh(g, t); }],
    ['boCau, antena, huyChuong, lapLanh', '#cfd8e8', g => { V.boCau(g, 300, 700, 2); at_(g, 540, 1100, 1, () => V.antena(g)); V.huyChuong(g, 300, 1400, 140, t); V.lapLanh(g, 800, 1500, 70, '#e8a020'); }],
    ['haiLy, du, thungGo, mayBay', '#bfe0f5', g => { V.mayBay(g, 540, 300, 1.4, t); V.du(g, 300, 900, 1.6, t); V.haiLy(g, 750, 1150, 1.8); V.thungGo(g, 400, 1600, 1.8, .6); }],
    ['thong, leu, cayTao, conLa', '#dff0e0', g => { V.thong(g, 220, 900, 620, '#2f6b45', '#4d9460'); V.leu(g, 760, 900, 1.2); at_(g, 0, 1500, 1, () => V.cayTao(g, 260, 0)); at_(g, 700, 1550, 1.4, () => V.conLa(g, t)); }],
    ['dauSenBien, thanSenBien, rongBien, sanHo, bongBong', '#1c6a8a', g => { V.thanSenBien(g, 420, 700, 2); V.dauSenBien(g, 420, 700, 2); V.rongBien(g, 200, 1800, 700, t); V.sanHo(g, 750, 1800, 2.5, '#f07a6a', 3); V.bongBong(g, t, 30, 4); }],
    ['oToCo, gieng', '#f0dcb8', g => { V.oToCo(g, 540, 800, 1.6, t); V.gieng(g, 540, 1500, 1.8); }],
    ['binhCaPhe, tachCaPhe, mayTinh, webcam, nguoiMua', '#e8d8c8', g => { V.binhCaPhe(g, 320, 800, 1.6, .6, t); V.tachCaPhe(g, 800, 800, 2); V.mayTinh(g, 420, 1400, 1.2, () => {}); V.webcam(g, 850, 1500, 2, t); V.nguoiMua(g, t, 800, 1850, 1.6, '#eec09c', '#4a78b8', '#3a2620', 0, null); }],
    ['quaiVat, gauBong, chanQuai', '#3a3458', g => { V.quaiVat(g, 330, 800, 1.4); V.gauBong(g, 300, 1550, 2.2); V.chanQuai(g, 790, 1650, 1.4); }],
    ['dongHoTreo, lichTreo, doChoiTam, hopQua', '#f3e8d8', g => { V.dongHoTreo(g, 280, 500, 150, 420); V.lichTreo(g, 760, 480, 14, 0); V.doChoiTam(g, 320, 1200, 2.4); V.hopQua(g, 760, 1250, 2.2, 0); }],
    ['tauThuy', '#8fc4e0', g => { at_(g, 540, 1100, 1, () => V.tauThuy(g, t)); }],
    ['banhRang, muBaGoc, vuongMien, muHaiGoc, tayMay', '#e8e0f0', g => { V.banhRang(g, 320, 500, 200, t, '#c89a3a'); V.muBaGoc(g, 800, 500, 1.6); V.vuongMien(g, 320, 1200, 2.4); V.muHaiGoc(g, 780, 1200, 1.6); at_(g, 700, 2050, 1.2, () => V.tayMay(g, t, [-300, -380])); }],
    ['echGo, thongDen, nhietKe, laRung', '#dceaf5', g => { at_(g, 540, 800, 1.8, () => V.echGo(g, t)); V.thongDen(g, 250, 1700, 600, '#20304a', 3); V.nhietKe(g, 750, 1400, -5); V.laRung(g, 500, 1300, 3, '#d9772a', .4); }],
    ['chimChiMat, ongBay, sapOng, bepThan, khoi, loa', '#f6e2b0', g => { V.chimChiMat(g, 300, 600, 2.4, t); V.ongBay(g, 780, 450, 20, t, 150); V.sapOng(g, 300, 1100, 2.2); V.bepThan(g, 550, 1000, 380, 300, .6); V.khoi(g, 740, 900, 90, .7); V.loa(g, 540, 1650, 2.4); }],
    ['savan + baobab', '#ffd9a0', g => { V.savan(g, t, { mua: 'chieu' }); V.baobab(g, 700, 1500, 1.2, '#4a2a20'); }],
    ['toaThap', '#bcd8f0', g => { at_(g, 540, 1850, 1.1, () => V.toaThap(g, t)); }],
    ['nhaTho, dienThoai', '#e8c8a0', g => { at_(g, 0, 1100, 2, () => V.nhaTho(g, 270, 'chieu')); V.dienThoai(g, 850, 1500, 2.2); }],
    ['voOc, ocMuon, catGan, rauMuongBien', '#f0cc8a', g => { V.catGan(g, t, 0, 1080, 3); V.voOc(g, 300, 500, 1.6, 1); V.ocMuon(g, 300, 1100, 2, t); V.rauMuongBien(g, 800, 1650, 1.6, t); }],
    ['baiBien', '#bfe0f5', g => V.baiBien(g, C, t)],
    ['cayBach, coTrang, gianKhoan, saLan, tauKeo, xoayNuoc', '#5fb0b8', g => { V.cayBach(g, 900, 800, 600, 3, t); V.coTrang(g, 200, 500, 2, t); V.gianKhoan(g, 420, 900, 1.2, t); V.xoayNuoc(g, 540, 1300, 420, 170, t); V.saLan(g, 300, 1650, 1.2, .1); V.tauKeo(g, 760, 1650, 1.2, 0); }],
    ['giayHoa, muoiThan, loThan, khoiDen, cucBot, hopBot', '#f3e3c3', g => { V.giayHoa(g, 0, 0, 1080, 900); V.muoiThan(g, 540, 0, 540, 900); V.khoiDen(g, 300, 600, t); V.loThan(g, 300, 1400, 1.5, t); V.cucBot(g, 780, 1100, 120, 0); V.hopBot(g, 780, 1600, 2, '#d2402f'); }],
    ['ngoiSaoBot, timBot, banGoTruoc, dienThoaiBan, muPhot, muPhuNu', '#e8e0d0', g => { V.ngoiSaoBot(g, 250, 500, 100, '#f2c648'); V.timBot(g, 800, 500, 100, '#d9697a'); V.banGoTruoc(g, 540, 1300, 800, 300); V.dienThoaiBan(g, 540, 1260, 2, t); V.muPhot(g, 250, 850, 2); V.muPhuNu(g, 800, 850, 1.6, '#3a6a7a', '#f2c648'); }],
    ['ngua', '#d8d0c0', g => V.ngua(g, 540, 1500, 1.8, t, { tap: .5 })],
    ['saoLa, hopSoSung, mayBayAnh', '#cfe0d0', g => { V.saoLa(g, 540, 900, 1.5, t); V.hopSoSung(g, 300, 1500, 1.6); V.mayBayAnh(g, 850, 1500, 2.4, t); }],
    ['rungGia, duongXi', '#bfe0d0', g => { V.rungGia(g, C, t); V.duongXi(g, 540, 1700, 2, t); }],
    ['nhaGo', '#5a3a28', g => at_(g, 540, 1400, 1, () => V.nhaGo(g, t))],
    ['fale, xuongCanh, tauBuom, toLich', '#8fd0e0', g => { V.tauBuom(g, 540, 500, 1.6, t); V.fale(g, 300, 1400, 1.2, t); V.xuongCanh(g, 800, 1500, 1.6, t); V.toLich(g, 780, 900, 380, 30, 'THỨ SÁU'); }],
    ['manSong, cayLa', '#cfd8e8', g => { V.manSong(g, 540, 480, 700, t); V.cayLa(g, 540, 1750, 800, ['#356b3e', '#4d8c4a', '#86ba5e']); }],
    ['vuNo', '#000000', g => { V.vuNo(g, t, .5, 540, 960); }],
    ['cuu, vit, gaTrong, longLieu', '#bfe0f5', g => { V.cuu(g, 330, 800, 2, t); V.vit(g, 800, 800, 2.4, t); V.gaTrong(g, 300, 1600, 2.4, t); V.longLieu(g, 760, 1600, 420, 260); }],
    ['khinhCau, cungDien', '#8cc4e8', g => { V.khinhCau(g, 540, 600, 340, t, { cang: 1 }); V.cungDien(g, 540, 1750, 1); }],
    ['senXanh, taoChum, lucLap', '#1c6a8a', g => { V.senXanh(g, 560, 900, 1.5, t, {}); V.taoChum(g, 300, 1750, 1.6, t, 3); V.lucLap(g, 800, 1550, 90, .4); }],
    ['caLoc, banhMiNuaO', '#3f8a80', g => { V.caLoc(g, 540, 700, 2, 0, t); V.banhMiNuaO(g, 540, 1300, 2, -.1); }],
    ['khoaDienBao, pinUot, tiaDien, cotDien', '#b89264', g => { V.khoaDienBao(g, 540, 700, 2.4, t, { go: true }); V.pinUot(g, 260, 1300, 2); V.tiaDien(g, 420, 900, 900, 1300, t, 3, 10); V.cotDien(g, 760, 1800, 500); }],
    ['cucQuang, matTroiVet, tauGemini', '#0a0a20', g => { V.cucQuang(g, t, 1, 200); V.matTroiVet(g, 300, 1000, 220, t); V.tauGemini(g, 600, 1550, 1.4, -.3, t); }],
    ['phiCong, banhKep', '#3a3e50', g => { V.phiCong(g, 540, 800, 1.8, t); V.banhKep(g, 540, 1550, 2.6, -.1); }],
    ['hatChaLa, cayChaLa, buongChaLa', '#a8d4ec', g => { V.hatChaLa(g, 540, 300, 2.2, -.1, { ngu: true }); V.cayChaLa(g, 360, 1750, 1.3, t, { qua: 1 }); V.buongChaLa(g, 900, 1300, 2, t, 1); V.tauLa(g, 800, 700, .3, 300, 100, '#6c9c60', t, .4); }],
    ['masada', '#a8d4ec', g => { V.masada(g, t); }],
    ['bui_duong', '#a8b88a', g => { V.bui_duong(g, C, t, 0); }],
    ['troiSaMac, cayKeo, lacDa, tuareg, muCoi', '#e9b878', g => { g.save(); V.troiSaMac(g, { x: 0, y: -360, z: .8 }, 'nang', t); g.restore(); V.cayKeo(g, 'hai', 760, 900, .6, t); V.lacDa(g, 380, 1250, 1.2, .2, { dung: true }); V.tuareg(g, 780, 1500, 1.4, { t, face: -.4 }); V.tuareg(g, 330, 1750, 1.3, { t, sit: true }); V.muCoi(g, { head: [860, 1750], s: 1 }, .5); }],
    ['doanLacDa, cayKeoNga, gocCayGay', '#e9b878', g => { at_(g, 900, 700, .6, () => V.doanLacDa(g, 0, t)); V.cayKeoNga(g, 750, 1200, .9); V.gocCayGay(g, 540, 1700, 1.6); }],
    ['xeTaiCu, cotSatTuong, nhaBaoTang', '#f0dcb8', g => { V.xeTaiCu(g, 540, 700, .9, t); V.cotSatTuong(g, 200, 1750, 1, t); V.nhaBaoTang(g, 700, 1750, t); }],
    ['longDatRe', '#6e4a44', g => { V.longDatRe(g, { x: 0, y: 820, z: .85 }, t, 1); }],
    ['phongThiNghiem, banGo, cucNhay, yenMach, ongNhay', '#1d5160', g => { V.phongThiNghiem(g, t); V.banGo(g, 1200); V.ongNhay(g, [[200, 900], [450, 820], [700, 940], [900, 860]], 24); V.cucNhay(g, 350, 500, 160, t, 4); V.yenMach(g, 750, 520, 5, .6); }],
    ['diaTokyo + mangNhay', '#0d1522', g => { g.translate(540, 960); g.scale(.95, .95); V.diaTokyo(g); V.mangNhay(g, t); }],
    ['banDoTau, tauDien', '#1a283b', g => { V.tauDien(g, [[150, 400], [900, 500]], .4, 4, '#e8533f'); g.translate(540, 1200); g.scale(1.6, 1.6); V.banDoTau(g, t, 1); }],
    ['hopCom, napHop, thungGui, bangKeoGhi', '#d0a878', g => { V.hopCom(g, 300, 400, 150, { i: 0, nhan: 'Mùng 6' }); V.hopCom(g, 780, 400, 150, { rong: true }); V.napHop(g, 540, 850, 190, 2, 'Ngày 12'); at_(g, 540, 1500, 2.2, () => V.thungGui(g, {})); V.bangKeoGhi(g, 540, 1700, 600, 130, 'Nhớ về.'); }],
    ['benXeQue, gheCho, chauMai', '#bfe0f5', g => { const Cb = makeCam({ x: 0, y: -345, z: 1.6 }); V.benXeQue(g, Cb, t); at_(g, 500, 1420, 1.4, () => V.gheCho(g)); at_(g, 880, 1750, 1.3, () => V.chauMai(g)); }],
    ['sanTrongNha, tuLanhMini, quatCay', '#b9c3c0', g => { V.sanTrongNha(g, makeCam({ x: 0, y: -300, z: 1.6 }), '#d0b494', '#94786a', 'rgba(90,60,44,.25)'); at_(g, 250, 1250, 1.8, () => V.tuLanhMini(g, 0)); at_(g, 700, 1250, 1.8, () => V.tuLanhMini(g, 1)); at_(g, 300, 1850, 1.5, () => V.tuLanhMini(g, 2)); at_(g, 820, 1850, 1.6, () => V.quatCay(g, t)); }],
  ];
  const ow = 432, oh = 768, cot = 4; c.width = cot * ow; c.height = Math.ceil(O.length / cot) * oh; const G = c.getContext('2d'), loi = [];
  O.forEach(([ten, nen, ve], i) => { const tam = cv(W, H), g = tam.getContext('2d'); g.fillStyle = nen; g.fillRect(0, 0, W, H); try { ve(g); } catch (e) { loi.push(ten + ': ' + e.message); } const x = (i % cot) * ow, y = Math.floor(i / cot) * oh; G.drawImage(tam, x, y, ow, oh); G.fillStyle = '#000b'; G.fillRect(x, y + oh - 36, ow, 36); G.fillStyle = '#fff'; G.font = '700 17px sans-serif'; G.fillText(ten, x + 8, y + oh - 12); });
  return { url: c.toDataURL('image/jpeg', .85), loi };
}
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.HYPERFRAMES_BROWSER_PATH || '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox', '--font-render-hinting=none', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.setContent('<meta charset="utf-8"><canvas id="c"></canvas>' + src.map(s => `<script>${s}</script>`).join(''));
  try { const r = await p.evaluate(`(${veXemVat.toString()})()`); fs.writeFileSync(RA, Buffer.from(r.url.split(',')[1], 'base64')); errs.push(...r.loi); } catch (e) { errs.push(e.message); }
  await b.close();
  if (errs.length) { console.error('[LOI]', errs.join('\n')); process.exit(1); }
  console.log(RA);
})();
