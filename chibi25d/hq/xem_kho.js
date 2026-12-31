// xem_kho.js - ve tam xem thu kho-canh.js ra anh, khong can du an video. Chay: node hq/xem_kho.js RA.jpg
// Moi o la mot vi du goi ham dung cach; sua kho-canh.js thi chay lai va nhin tung o.
const fs = require('fs'), path = require('path'), os = require('os');
const TOOLS = process.env.STUDIO_TOOLS || path.join(os.homedir(), 'studio/.tools');
const puppeteer = require(path.join(TOOLS, 'node_modules/puppeteer-core'));
const [, , RA] = process.argv;
if (!RA) { console.error('dung: node xem_kho.js RA.jpg'); process.exit(2); }
const src = ['e.js', 'gl.js', 'trai-dat.js', 'chars.js', 'nhan-vat.js', 'nghieng.js', 'con-vat.js', 'xe.js', 'props.js', 'tay.js', 'kt.js', 'them.js', 'anh-sang.js', 'fx.js', 'dong-tac.js', 'canh-vat.js', 'tran.js', 'kho-canh.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8'));
function veXemKho() {
  const c = document.getElementById('c'), C = makeCam({ x: 0, y: -330, z: 1 }), t = 2.6;
  const o = (cam) => makeCam(cam);
  const PHU = ['bo', 'chu'].map((ten, i) => NGUOI(ten, { do: 'khoac', pk: [], mau: { shirt: ['#26334e', '#3a2c30'][i], pants: '#1c2438', shoe: '#1d141c', dauNghiengFn: (g, ch, r) => KHO.muCao(g, ch, r), seed: 51 + i * 6 } }));
  const NU = NGUOI('me', { do: 'khoac', pk: [], mau: { hairStyle: 'bimDoi', shirt: '#7c2438', dauFn: (g, ch, r, K) => KHO.muTrum(g, r, 0, K.T) } });
  const canh = [
    ['buuCuc, quay, canBan, veTem', g => { const c2 = o({ x: 0, y: -430, z: .9 }); KHO.buuCuc(g, c2, t); KHO.canBan(g, c2, -220, 0, 22); KHO.quay(g, c2, 180, 0); KHO.veVali(g, 300, 1650, 5, 1.6); KHO.veTem(g, 760, 1700, 260, .06); }],
    ['ngoaiTroi + sanGa + toaGa', g => { const c2 = o({ x: 0, y: -300, z: .9 }); KHO.sanGa(g, c2, t); KHO.toaGa(g, c2, 0, 330, 1); KHO.tuyetRoi(g, t, 90, 4); }],
    ['hemNui + cauGo + doanTau', g => { const c2 = o({ x: 0, y: -420, z: .5 }); KHO.hemNui(g, c2, t); at(g, c2, 0, 0, 40, x => { KHO.cauGo(x, -1700, 1700, 960); x.translate(-420, -14); KHO.doanTau(x, t); }); KHO.hemTruoc(g); }],
    ['trongToa', g => { const c2 = o({ x: 0, y: -430, z: .9 }); KHO.trongToa(g, c2, t); }],
    ['trongNha + banAn', g => { const c2 = o({ x: 40, y: -420, z: .75 }); KHO.trongNha(g, c2, t); KHO.banAn(g, c2, 0, 0); }],
    ['vanPhong + conDau', g => { const c2 = o({ x: 0, y: -430, z: .9 }); KHO.vanPhong(g, c2, t); KHO.conDau(g, 540, 1500, 1, 0); }],
    ['nhan, omVali, xachVali, muLen, toaThu', g => { g.fillStyle = '#e8d8c0'; g.fillRect(0, 0, W, H); KHO.nhan(g, 540, 160, 'BƯU ĐIỆN 22 KG', 80); [['be-gai', 'omVali'], ['me', 'xachVali']].forEach(([ten, f], i) => { const ch = NGUOI(ten, { pk: [], mau: { dauFn: (g2, ch_, r) => KHO.muLen(g2, r, '#b8324a') } }); g.save(); g.translate(i ? 800 : 280, 1050); g.scale(1.3, 1.3); drawBody(g, ch, { t, face: 0, blink: 0, ...(i ? KHO.xachVali(3) : KHO.omVali(ch, 0, 3)) }); g.restore(); }); g.save(); g.translate(540, 1780); g.scale(1.6, 1.6); KHO.toaThu(g, 1, { may: 1 }); g.restore(); }],
    ['hoiTruong + khieng', g => { const c2 = o({ x: 0, y: -330, z: .75 }); KHO.hoiTruong(g, c2, t, { xem: 0 }); KHO.khieng(g, c2, t, t, { nguoi: PHU, nam: NU }); }],
    ['phoTuyet + tuyet', g => { const c2 = o({ x: 0, y: -520, z: .75 }); KHO.phoTuyet(g, c2, t, 'RẠP HÁT'); KHO.cotDenPho(g, c2, t, -520, 250); KHO.tuyet(g, t, 180, 7); }],
    ['cuaRa + khungCua', g => { const c2 = o({ x: 200, y: -330, z: .75 }); KHO.hoiTruong(g, c2, t); KHO.cuaRa(g, c2, t, 420); KHO.khungCua(g, c2, 420); KHO.tuyetNgoai(g, c2, t, 420); }],
    ['dongHo + chuong + bienChu', g => { g.fillStyle = '#4a1e28'; g.fillRect(0, 0, W, H); KHO.dongHo(g, 540, 760, 300, 15); KHO.chuong(g, 860, 380, 1, t, t - .2); KHO.bienChu(g, 'LUẬT', 300, 300, 96, t, 0); KHO.zzz(g, 700, 1500, t); }],
    ['bangLat, veVe, tuiTien, xu', g => { g.fillStyle = '#2a1c3c'; g.fillRect(0, 0, W, H); KHO.bangLat(g, 540, 420, 640, 320, '50 XU', 1); KHO.veVe(g, 540, 850, 1.4, -.05); KHO.tuiTien(g, 540, 1350, 1.6); KHO.xu(g, t, t - .4, 540, 1200, 14); }],
    ['toLich, troiNho, phaoGiay', g => { g.fillStyle = '#6e2f2e'; g.fillRect(0, 0, W, H); g.save(); g.translate(540, 760); g.scale(1.8, 1.8); KHO.toLich(g, 0, 0, .55, { ngayDau: 16, thangDau: 12 }); g.restore(); KHO.troiNho(g, 800, 300, 0, t); KHO.troiNho(g, 280, 300, 1, t); KHO.phaoGiay(g, t, t - 2); }],
    ['kinhLup (chanSung)', g => { g.fillStyle = '#31406a'; g.fillRect(0, 0, W, H); KHO.kinhLup(g, 300, 1500, t, 1.6, KHO.chanSung, { x: 560, y: 800 }); }],
    ['mu va bim toc', g => { g.fillStyle = '#f3e8d8'; g.fillRect(0, 0, W, H); [['muCao', KHO.muCao], ['muQua', KHO.muQua], ['muBonnet', KHO.muBonnet], ['muKep', KHO.muKep]].forEach(([, f], i) => { const ch = NGUOI(i < 2 ? 'ong' : 'me', { do: i < 2 ? 'khoac' : 'vay', pk: [], mau: { dauFn: (g2, ch_, r) => f(g2, ch_, r) } }); g.save(); g.translate(i % 2 ? 800 : 280, i < 2 ? 800 : 1600); g.scale(1.3, 1.3); drawBody(g, ch, { t, face: 0, blink: 0 }); g.restore(); }); g.save(); g.translate(540, 1850); drawBody(g, NU, { t, face: 0, blink: 0 }); g.restore(); }],
  ];
  const ow = 540, oh = 960, cot = 4; c.width = cot * ow; c.height = Math.ceil(canh.length / cot) * oh; const G = c.getContext('2d');
  canh.forEach(([ten, ve], i) => { const tam = cv(W, H), g = tam.getContext('2d'); ve(g); const x = (i % cot) * ow, y = Math.floor(i / cot) * oh; G.drawImage(tam, x, y, ow, oh); G.fillStyle = '#000b'; G.fillRect(x, y + oh - 44, ow, 44); G.fillStyle = '#fff'; G.font = '700 26px sans-serif'; G.fillText(ten, x + 12, y + oh - 14); });
  return c.toDataURL('image/jpeg', .9);
}
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.HYPERFRAMES_BROWSER_PATH || '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox', '--font-render-hinting=none', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.setContent('<meta charset="utf-8"><canvas id="c"></canvas>' + src.map(s => `<script>${s}</script>`).join(''));
  try { const u = await p.evaluate(`(${veXemKho.toString()})()`); fs.writeFileSync(RA, Buffer.from(u.split(',')[1], 'base64')); } catch (e) { errs.push(e.message); }
  await b.close();
  if (errs.length) { console.error('[LOI]', errs.join('\n')); process.exit(1); }
  console.log(RA);
})();
