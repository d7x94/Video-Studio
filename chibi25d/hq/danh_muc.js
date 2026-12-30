// danh_muc.js - ve tam danh muc nhan vat (nhan-vat.js) ra anh PNG/JPG, khong can du an video.
// node danh_muc.js RA.jpg                 tat ca mau nguoi
// node danh_muc.js RA.jpg o.json          o.json: {"cot":4,"ow":360,"oh":640,"o":[{"nhan":"..","ten":"ba","o":{..},"st":{..},"s":1,"nen":"#.."}]}
const fs = require('fs'), path = require('path'), os = require('os');
const TOOLS = process.env.STUDIO_TOOLS || path.join(os.homedir(), 'studio/.tools');
const puppeteer = require(path.join(TOOLS, 'node_modules/puppeteer-core'));
const [, , RA, F] = process.argv;
if (!RA) { console.error('dung: node danh_muc.js RA.jpg [o.json]'); process.exit(2); }
const cfg = F ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
const src = ['e.js', 'chars.js', 'nhan-vat.js', 'nghieng.js', 'con-vat.js', 'xe.js', 'tay.js'].map(f => fs.readFileSync(path.join(__dirname, f), 'utf8'));
src.push(`function veDanhMuc(cfg) {
  const ds = cfg.o || Object.keys(NGUOI_MAU).map(ten => ({ ten, nhan: ten }));
  const cot = cfg.cot || 4, ow = cfg.ow || 360, oh = cfg.oh || 600, hang = Math.ceil(ds.length / cot);
  const c = document.getElementById('c'); c.width = cot * ow; c.height = hang * oh; const g = c.getContext('2d');
  ds.forEach((d, i) => { const x = (i % cot) * ow, y = Math.floor(i / cot) * oh, s = (d.s || 1) * oh / 760;
    g.save(); g.beginPath(); g.rect(x, y, ow, oh); g.clip();
    g.fillStyle = d.nen || ((i % cot + Math.floor(i / cot)) % 2 ? '#f3e8d8' : '#eee0cc'); g.fillRect(x, y, ow, oh);
    const chan = y + (d.chan || .9) * oh; E(g, x + ow / 2, chan, 120 * s, 20 * s, 'rgba(80,50,40,.22)');
    if (d.vat) { g.translate(x + ow / 2 + (d.dx || 0), chan); g.scale(s * (d.to || 1), s * (d.to || 1)); veConVat(g, CON_VAT(d.vat, d.o || {}), Object.assign({ t: 1.0 }, d.st || {})); g.restore(); if (d.nhan) { g.font = '800 ' + Math.round(oh / 24) + 'px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#4a2f28'; g.fillText(d.nhan, x + ow / 2, y + oh - oh * .025); } return; }
    if (d.xe) { const mk = p => p && { ch: NGUOI(p.ten, p.o || {}), ...(p.st || {}) }, ng = d.nguoi || {};
      g.translate(x + ow / 2 + (d.dx || 0), chan); g.scale(s * (d.to || 1), s * (d.to || 1)); veXeNguoi(g, XE(d.xe, d.o || {}), Object.assign({ t: 1.0 }, d.st || {}), { lai: mk(ng.lai), sau: (ng.sau || []).map(mk) }); g.restore(); if (d.nhan) { g.font = '800 ' + Math.round(oh / 24) + 'px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#4a2f28'; g.fillText(d.nhan, x + ow / 2, y + oh - oh * .025); } return; }
    const ch = NGUOI(d.ten, d.o || {}); const st = Object.assign({ t: 1.0, blink: 0 }, d.st || {}); if (d.cam) Object.assign(st, CAM_DO(ch, d.cam, Object.assign({ t: st.t, walk: st.walk }, d.camO)));
    g.translate(x + ow / 2 + (d.dx || 0), chan); g.scale(s, s); drawBody(g, ch, st); g.restore();
    if (d.nhan) { g.font = '800 ' + Math.round(oh / 24) + 'px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#4a2f28'; g.fillText(d.nhan, x + ow / 2, y + oh - oh * .025); }
  });
  return c.toDataURL(cfg.png ? 'image/png' : 'image/jpeg', .93);
}`);
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.HYPERFRAMES_BROWSER_PATH || '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox', '--font-render-hinting=none', '--disable-accelerated-2d-canvas'] });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.setContent('<meta charset="utf-8"><canvas id="c"></canvas>' + src.map(s => `<script>${s}</script>`).join(''));
  try { const u = await p.evaluate(c => veDanhMuc(c), cfg); fs.writeFileSync(RA, Buffer.from(u.split(',')[1], 'base64')); } catch (e) { errs.push(e.message); }
  await b.close();
  if (errs.length) { console.error('[LOI]', errs.join('\n')); process.exit(1); }
  console.log(RA);
})();
