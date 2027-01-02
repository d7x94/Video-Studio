// render.js  node render.js v1 stills 1.0,5,9  |  node render.js v1 video [workers] | node render.js v1 cover

const fs = require('fs'); const path = require('path'); const os = require('os'); const { spawn, execFileSync } = require('child_process');
const TOOLS = process.env.STUDIO_TOOLS || path.join(os.homedir(), 'studio/.tools');
const puppeteer = require(path.join(TOOLS, 'node_modules/puppeteer-core'));
const ROOT = process.cwd(); const LIB = __dirname;
const [,, V, MODE = 'stills', ARG] = process.argv;
const fontDir = path.join(TOOLS, 'node_modules/@fontsource/be-vietnam-pro/files');
function html() {
  const faces = [700, 800, 900].flatMap(w => ['vietnamese', 'latin-ext', 'latin'].map(sub => {
    const f = `${fontDir}/be-vietnam-pro-${sub}-${w}-normal.woff2`; const range = sub === 'vietnamese' ? 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB' : sub === 'latin' ? 'U+0000-00FF,U+2000-206F' : 'U+0100-02BA,U+1E00-1E9F';
    return `@font-face{font-family:BVP;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(f).toString('base64')}) format('woff2');unicode-range:${range}}`;
  })).join('\n');
  const data = { moc: JSON.parse(fs.readFileSync(`${ROOT}/${V}/moc-tu.json`)), timeline: JSON.parse(fs.readFileSync(`${ROOT}/${V}/timeline.json`)) };
  if (fs.existsSync(`${ROOT}/${V}/mieng.json`)) data.mieng = JSON.parse(fs.readFileSync(`${ROOT}/${V}/mieng.json`));
  data.vai = JSON.parse(fs.readFileSync(`${ROOT}/${V}/scenes.json`)).scenes.map(s => s.vai || null);
  const canh = `${ROOT}/${V}.canh.json`, js = `${ROOT}/${V}.js`;
  const truoc = ['e.js', 'gl.js', 'trai-dat.js', 'chars.js', 'nhan-vat.js', 'nghieng.js', 'con-vat.js', 'xe.js', 'props.js', 'tay.js', 'kt.js', 'them.js', 'anh-sang.js', 'fx.js', 'dong-tac.js', 'canh-vat.js', 'tran.js', 'kho-canh.js', 'kho-vat.js'];
  let giua = [js];
  if (fs.existsSync(canh)) { // engine khai bao canh; vN.js (neu co) chi them boi canh, do vat rieng vao DD
    truoc.push('dao-dien.js', 'dien.js', 'thu-vien.js');
    giua = [...(fs.existsSync(js) ? [js] : [])];
  }
  const src = [...truoc.map(f => path.join(LIB, f)), ...giua].map(f => fs.readFileSync(f, 'utf8'));
  if (fs.existsSync(canh)) src.push(`const VIDEO = daoDien(${JSON.stringify(JSON.parse(fs.readFileSync(canh, 'utf8'))).replace(/</g, '\\u003c')});`);
  src.push(fs.readFileSync(path.join(LIB, 'main.js'), 'utf8'));
  if (MODE === 'soat') src.push(fs.readFileSync(path.join(LIB, 'soat.js'), 'utf8'), fs.readFileSync(path.join(LIB, 'kiem-dang.js'), 'utf8'));
  return `<!doctype html><meta charset="utf-8"><style>${faces}</style><canvas id="c" width="1080" height="1920"></canvas><script>window.DATA=${JSON.stringify(data)};</script>` + src.map(s => `<script>${s}</script>`).join('');
}
let NPAGE = 0;
async function open() {
  const b = await puppeteer.launch({ executablePath: process.env.HYPERFRAMES_BROWSER_PATH || '/usr/local/bin/google-chrome', headless: true, args: ['--no-sandbox', '--font-render-hinting=none', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-accelerated-2d-canvas', '--js-flags=--max-old-space-size=4096'], protocolTimeout: 600000 });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/GPU stall due to ReadPixels/.test(m.text())) return; /* loi nhac hieu nang cua WebGL phan mem, khong phai loi */ if (m.type() === 'error' || m.type() === 'warn') errs.push(m.text()); });
  const f = `${ROOT}/${V}/page-${process.pid}-${++NPAGE}.html`; fs.writeFileSync(f, html());
  await p.goto('file://' + f, { waitUntil: 'load' });
  if (!errs.length) await p.waitForFunction('window.ready !== undefined', { timeout: 120000 }).catch(e => errs.push(e.message));
  try { await p.evaluate(() => window.ready); } catch (e) { errs.push(e.message); }
  fs.unlinkSync(f);
  if (errs.length) { console.error(errs.join('\n')); await b.close(); process.exit(1); }
  return { b, p, errs };
}
const grab = (p, fn, arg, q) => p.evaluate((fn, arg, q) => { window[fn](arg); return document.getElementById('c').toDataURL('image/jpeg', q); }, fn, arg, q);
// so khung cua mot tep hinh; tep thieu hoac hong thi -1
const demKhung = f => { try { return Number(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || -1); } catch (e) { return -1; } };
// chia cac khung quet loi (moi 0,1 s mot khung, danh so tu 0) thanh doan 8 s: [dau, cuoi)
function doanQuet(total) { const n = Math.ceil(total * 10 - 1e-6), ds = []; for (let a = 0; a < n; a += 80) ds.push([a, Math.min(n, a + 80)]); return ds; }
const buf = u => Buffer.from(u.split(',')[1], 'base64');
// gop ket qua kiem dang cua tung doan: moi loi giu mot dong, so lay gia tri xau nhat
async function doDang(total) {
  const N = Math.floor(total * 30), loi = new Map(); let tom = null;
  for (let a = 0; a < N; a += 240) {
    const { b, p } = await open(); let r;
    try { for (let i = Math.max(0, a - 2); i < Math.min(N, a + 240); i += 60) await p.evaluate((a, z) => layDang(a, z), i, Math.min(N, a + 240, i + 60)); r = await p.evaluate(() => tongDang()); } finally { await b.close(); }
    for (const x of r.loi) { const k = x.goc + x.loi.replace(/\(.*/, ''); if (!loi.has(k)) loi.set(k, x); }
    if (!r.tom) continue;
    if (!tom) tom = r.tom; else { for (const k of ['truot', 'nhay', 'goiMax', 'khuyu', 'coTay', 'vong']) tom[k] = Math.max(tom[k], r.tom[k]); tom.goiMin = Math.min(tom.goiMin, r.tom.goiMin); }
  }
  return { loi: [...loi.values()].sort((a, b) => a.t - b.t), tom };
}
(async () => {
  if (MODE === 'stills') {
    const { b, p, errs } = await open(); const out = `${ROOT}/${V}/${process.env.HQ_STILLS || 'stills'}`; fs.mkdirSync(out, { recursive: true });
    for (const t of ARG.split(',').map(Number)) fs.writeFileSync(`${out}/t${t.toFixed(2)}.jpg`, buf(await grab(p, 'renderAt', t, 0.92)));
    if (errs.length) console.error(errs.join('\n'));
    await b.close();
  } else if (MODE === 'cover') {
    const { b, p, errs } = await open(); fs.writeFileSync(`${ROOT}/${V}/cover.jpg`, buf(await grab(p, 'renderCover', 0, 0.95)));
    if (errs.length) console.error(errs.join('\n'));
    await b.close();
  } else if (MODE === 'ram') { // do bo dem lon dan: node render.js v ram t0,t1
    const { b, p } = await open(); const [t0, t1] = ARG.split(',').map(Number); let i = 0;
    for (let t = t0; t < t1; t += 1 / 30, i++) { await grab(p, 'renderAt', t, .9); if (i % 15 === 0) { const rss = execFileSync('bash', ['-c', "ps aux | grep -- --type=renderer | grep -v grep | awk '{s+=$6} END{print int(s/1024)}'"]).toString().trim(); console.log(t.toFixed(2), 'RAM', rss, await p.evaluate(() => JSON.stringify({ l: _layers.size, m: _may.size, tm: _tm.size, c: _cum.size, tx: _tx.size, sc: _scat.size }))); } }
    await b.close();
  } else if (MODE === 'loi') { // ve thu bia va moi 0,1 s, in khung nem loi; co loi thi thoat ma 1. Moi doan 8 s mo trinh duyet moi nhu luc render: khong don RAM, khong qua protocolTimeout
    const total = JSON.parse(fs.readFileSync(`${ROOT}/${V}/timeline.json`)).total; const r = [];
    for (const [a, z] of doanQuet(total)) {
      const { b, p } = await open();
      try { r.push(...await p.evaluate((a, z) => { const r = [], thu = (ten, f) => { try { f(); } catch (e) { r.push(ten + ' ' + e.message + ' ' + (e.stack || '').split('\n')[1]); } }; if (a === 0) thu('bia', () => renderCover()); for (let i = a; i < z; i++) thu((i / 10).toFixed(2), () => renderAt(i / 10)); return r; }, a, z)); } finally { await b.close(); }
      if (r.length >= 12) break;
    }
    if (r.length) { console.error(`[LOI] ${V} khung hong:\n${r.slice(0, 12).join('\n')}`); process.exit(1); } console.log(V, 'khong loi');
  } else if (MODE === 'soat') { // soat hinh: TAY-GIAT thoat ma 3 (hq.py xuat dung lai), con lai chi canh bao
    const { phanTich, BUOC } = require('./soat.js'); const total = JSON.parse(fs.readFileSync(`${ROOT}/${V}/timeline.json`)).total; const n = Math.ceil(total / BUOC - 1e-6), mau = [];
    for (let a = 0; a < n; a += 40) { const { b, p } = await open(); try { mau.push(...await p.evaluate((a, z) => layMau(a, z), a, Math.min(n, a + 40))); } finally { await b.close(); } }
    const r = phanTich(mau);
    for (const x of r) console.log(`[SOAT] ${x.tu.toFixed(1)}-${x.den.toFixed(1)}s goc ${x.goc} ${x.loi}`);
    console.log(V, 'soat:', r.length ? `${r.length} cho can xem` : 'khong thay loi', `(${mau.length} khung)`);
    if (r.some(x => /^TAY-GIAT/.test(x.loi))) process.exitCode = 3;
    // dang di: do tren tung khung 30 fps; mot trang xuyen suot de ghep duoc khung lien nhau, mo lai moi 8 s cho do ton RAM
    const d = await doDang(total); for (const x of d.loi) console.log(`[SOAT] ${x.t.toFixed(2)}s goc ${x.goc} ${x.loi}`);
    if (d.tom) console.log(V, 'dang di: truot', d.tom.truot.toFixed(1), '; nhay', d.tom.nhay.toFixed(1), '; goi', d.tom.goiMin.toFixed(0) + '..' + d.tom.goiMax.toFixed(0), '; khuyu', d.tom.khuyu.toFixed(0), '; co tay', d.tom.coTay.toFixed(0), '; lech vong', d.tom.vong.toFixed(2));
  } else if (MODE === 'kiem') {
    const { b, p } = await open(); console.log(await p.evaluate(() => kiemDung())); await b.close();
  } else if (MODE === 'goc') {
    const { b, p } = await open(); console.log(await p.evaluate(() => JSON.stringify(SHOTS.map(s => [s.t, s.end])))); await b.close();
  } else if (MODE === 'audio') {
    const { b, p } = await open(); fs.writeFileSync(`${ROOT}/${V}/sfx.json`, await p.evaluate(() => audioSpec())); await b.close();
  } else if (MODE === 'video' || MODE === 'preview') {
    const s0 = await open(); const total = await s0.p.evaluate(() => TOTAL); await s0.b.close(); const N = Math.round(total * 30); const LUONG = Math.max(1, Number(ARG) || 4); const K = Math.max(LUONG, Math.ceil(total / 8)); // moi doan 8 s mo trinh duyet moi: bo dem hinh nen khong don RAM
    const draft = MODE === 'preview'; const step = draft ? 3 : 1;
    const parts = []; const t0 = Date.now();
    let ke = 0; const CHI = !draft && process.env.HQ_DOAN ? process.env.HQ_DOAN.split(',').map(Number) : null; // chi lam lai mot so doan
    const tep = k => `${ROOT}/${V}/${draft ? 'nhap' : 'part'}${k}.mp4`; // ban nhap ten rieng, khong de len part*.mp4 ma HQ_DOAN dung lai
    const soKhung = k => Math.ceil((Math.floor(N * (k + 1) / K) - Math.floor(N * k / K)) / step);
    const doan = async k => {
      const a = Math.floor(N * k / K), z = Math.floor(N * (k + 1) / K); const { b, p, errs } = await open();
      const out = tep(k); parts[k] = out;
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(30 / step), '-i', '-', '-vf', `scale=${draft ? '540:960:' : ''}in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', draft ? '24' : '16', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-g', '60', '-threads', '2', out], { stdio: ['pipe', 'inherit', 'inherit'] });
      const xong = new Promise((r, j) => { ff.on('error', j); ff.on('close', c => c ? j(new Error(`ffmpeg phan ${k} loi, ma ${c}`)) : r()); }); xong.catch(() => {}); ff.stdin.on('error', () => {});
      try {
      for (let i = a; i < z; i += step) { const d = buf(await grab(p, 'renderAt', i / 30, draft ? 0.85 : 0.97)); if (!ff.stdin.write(d)) await Promise.race([new Promise(r => ff.stdin.once('drain', r)), xong]); }
      ff.stdin.end(); await xong; if (errs.length) console.error(errs.slice(0, 5).join('\n'));
      } finally { ff.kill('SIGKILL'); await xong.catch(() => {}); await b.close().catch(() => {}); } // loi giua chung: khong de ffmpeg, trinh duyet cu treo tien trinh hay ghi de len ban lam lai
    };
    await Promise.all([...Array(LUONG).keys()].map(async () => { while (ke < K) { const k = ke++; if (CHI && !CHI.includes(k) && demKhung(tep(k)) === soKhung(k)) { parts[k] = tep(k); continue; } try { await doan(k); } catch (e) { console.error(`doan ${k} loi (${e.message}), lam lai`); await doan(k); } } }));
    fs.writeFileSync(`${ROOT}/${V}/parts.txt`, parts.map(f => `file '${path.basename(f)}'`).join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${ROOT}/${V}/parts.txt`, '-c', 'copy', `${ROOT}/${V}/${draft ? 'preview' : 'silent'}.mp4`], { stdio: 'inherit' });
    // du khung moi tinh la xong: thieu khung ma ghep tiep thi hinh ngan hon tieng
    const can = parts.reduce((n, _, k) => n + soKhung(k), 0);
    const co = demKhung(`${ROOT}/${V}/${draft ? 'preview' : 'silent'}.mp4`); if (draft) parts.forEach(f => fs.unlinkSync(f));
    if (co !== can) throw new Error(`${V}: video co ${co} khung, can ${can}`);
    console.log(V, N, 'frames', ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
})().catch(e => { console.error('[LOI]', e.message || e); process.exit(1); });
