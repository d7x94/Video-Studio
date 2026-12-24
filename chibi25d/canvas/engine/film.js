// film.js: chay mot phim = danh sach canh quay (shot) theo moc loi doc, chuyen canh, phu de sang tung chu, tieu de mo dau.
"use strict";
const D = window.DATA;
const scn = (id) => D.scenes.find((s) => s.id === id);
const S = (id) => scn(id).vstart;              // bat dau hinh cua canh loi
const A = (id) => scn(id).start;               // bat dau tieng
const E = (id) => scn(id).start + scn(id).dur; // het tieng
const norm = (w) => w.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}-]/gu, "");
// moc bat dau cua tu thu n (1) khop trong canh
function WT(id, word, n = 1, end = false) {
  const s = scn(id), ws = norm(word); let c = 0;
  for (const w of s.words) if (norm(w.w) === ws && ++c === n) return end ? w.e : w.s;
  throw new Error(`khong thay tu "${word}" trong ${id}`);
}
const talkAt = (t) => { const i = Math.floor(t * FPS); return D.env[i] || 0; };
// mieng nhan vat mo theo giong trong khoang [a, b)
const talk = (t, a, b) => (t >= a && t < b ? clamp(talkAt(t) * 1.2) : null);

// ---------------- phu de
let CAPS = null;
function buildCaps(film) {
  const out = [];
  for (const s of D.scenes) {
    let cur = [];
    const flush = () => { if (cur.length) out.push({ sid: s.id, words: cur }); cur = []; };
    for (let i = 0; i < s.words.length; i++) {
      const w = s.words[i]; cur.push(w);
      const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
      const next = s.words[i + 1];
      const punct = /[.!?:…]$/.test(w.w), comma = /,$/.test(w.w);
      if (punct || (comma && len >= 9) || cur.length >= 5 || (next && len + next.w.length > 22)) flush();
    }
    flush();
  }
  // gop cum mot chu le loi vao cum truoc cung cau
  for (let i = out.length - 1; i > 0; i--) {
    const c = out[i], p = out[i - 1];
    if (c.words.length === 1 && p.sid === c.sid && !/[.!?…]$/.test(p.words[p.words.length - 1].w)) { if (p.words.length <= 4) { p.words.push(...c.words); out.splice(i, 1); } else c.words.unshift(p.words.pop()); }
  }
  for (let i = 0; i < out.length; i++) {
    const c = out[i], next = out[i + 1];
    c.t0 = c.words[0].s - 0.04;
    const last = c.words[c.words.length - 1].e;
    c.t1 = next ? Math.min(next.words[0].s - 0.04, last + 0.7) : last + 0.8;
  }
  // tu khoa: danh dau theo cum
  const keys = (film.keys || []).map((k) => k.split(" ").map(norm));
  for (const c of out) for (const k of keys) for (let i = 0; i + k.length <= c.words.length; i++)
    if (k.every((x, j) => norm(c.words[i + j].w) === x)) for (let j = 0; j < k.length; j++) c.words[i + j].key = true;
  return out;
}
function drawCaption(g, t, film) {
  if (!CAPS) CAPS = buildCaps(film);
  const c = CAPS.find((c) => t >= c.t0 && t < c.t1); if (!c) return;
  const size = 74, maxW = 900, y0 = (film.capYAt && film.capYAt(t)) || film.capY || 1500;
  g.font = `800 ${size}px ${TEXT_FONT}`;
  const sp = g.measureText(" ").width + 6, lines = [[]]; let x = 0;
  const ws = c.words.map((w) => ({ w, s: w.w.replace(/[.,:;]+$/g, ""), wd: 0 }));
  ws.forEach((o) => (o.wd = g.measureText(o.s).width));
  const total = ws.reduce((a, o) => a + o.wd + sp, -sp);
  const target = total > maxW ? Math.max(total / 2 + 40, 380) : maxW;
  for (const o of ws) {
    if (x > 0 && x + o.wd > Math.min(maxW, target)) { lines.push([]); x = 0; }
    lines[lines.length - 1].push(o); x += o.wd + sp;
  }
  const lh = size * 1.12, u = clamp((t - c.t0) / 0.14), pop = 0.82 + 0.18 * eBack(u, 2.6);
  g.save(); g.translate(W / 2, y0); g.scale(pop, pop);
  lines.forEach((ln, i) => {
    const wd = ln.reduce((a, o) => a + o.wd + sp, -sp); let xx = -wd / 2;
    const y = (i - (lines.length - 1) / 2) * lh;
    for (const o of ln) {
      const on = t >= o.w.s - 0.03 && t < o.w.e + 0.05, said = t >= o.w.s - 0.03;
      const fill = o.w.key && said ? (film.keyColor || "#ff6b4a") : on ? "#ffd93d" : "#ffffff";
      const k = on ? 1 + 0.1 * Math.sin(Math.PI * clamp((t - o.w.s) / 0.22)) : 1;
      g.save(); g.translate(xx + o.wd / 2, y - (on ? 4 : 0)); g.scale(k, k);
      text(g, o.s, 0, 0, size, fill, { stroke: "#1c0d10", sw: 17, shadow: true });
      g.restore();
      xx += o.wd + sp;
    }
  });
  g.restore();
}

// ---------------- tieu de mo dau
function drawTitle(g, t, film) {
  const T = film.title; if (!T || t > (T.t1 || 2.5)) return;
  const out = 1 - seg(t, (T.t1 || 2.5) - 0.3, T.t1 || 2.5);
  g.save(); g.globalAlpha = out;
  const y = T.y || 330;
  g.fillStyle = lin(g, 0, 0, 0, y + 300, [[0, "rgba(12,4,18,.55)"], [1, "rgba(12,4,18,0)"]]); g.fillRect(0, 0, W, y + 300);
  T.lines.forEach((ln, i) => {
    const size = ln.size || 118;
    const s = t < 0.001 ? 1 : 1 + 0.06 * Math.sin(Math.PI * clamp((t - i * 0.12) / 0.3)); // khung dau da co tieu de (anh xem truoc)
    g.save(); g.translate(W / 2, y + i * (T.lh || 138)); g.scale(s, s); g.rotate(-0.025);
    text(g, ln.t, 0, 0, size, ln.fill || (i ? "#ffd93d" : "#ffffff"), { stroke: "#2a0f14", sw: size * 0.24, shadow: true });
    g.restore();
  });
  g.restore();
}

// ---------------- chay phim
let _P = null;
function drawShot(g, film, i, t) {
  const sh = film.shots[i], lt = t - sh.t0, t1 = film.shots[i + 1] ? film.shots[i + 1].t0 : D.total;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  const cam = { x: 540, y: 960, z: 1, ...(sh.cam ? sh.cam(t, lt, t1 - sh.t0) : {}) };
  const [sx, sy] = shakeAt(t, film.shakes || []); cam.sx = (cam.sx || 0) + sx; cam.sy = (cam.sy || 0) + sy;
  sh.draw(g, t, lt, cam);
  g.restore();
}
const TDUR = { cut: 0, fade: 0.16, flash: 0.3, whip: 0.26, iris: 0.44, dissolve: 0.18 };
function renderAt(g, film, t) {
  let i = 0; while (i + 1 < film.shots.length && t >= film.shots[i + 1].t0 - 1e-6) i++;
  const sh = film.shots[i], tr = sh.trans || "cut", d = sh.tdur || TDUR[tr], lt = t - sh.t0;
  if (i > 0 && d > 0 && lt < d) {
    if (!_P) _P = mkCanvas(W, H);
    const pg = _P.getContext("2d"), u = lt / d;
    if (tr === "iris") {
      // dong tron o canh cu roi mo ra o canh moi
      if (u < 0.5) { drawShot(g, film, i - 1, t); iris(g, 1 - eIn(u * 2), sh.ix, sh.iy); }
      else { drawShot(g, film, i, t); iris(g, eOut(u * 2 - 1), sh.ox, sh.oy); }
    } else if (tr === "whip") {
      drawShot(pg, film, i - 1, t); drawShot(g, film, i, t);
      const e = eIO(u), dx = -e * W, snap = mkSnap(g);
      g.clearRect(0, 0, W, H);
      const blurN = 5, v = Math.sin(Math.PI * u) * 150;
      for (let k = 0; k < blurN; k++) { g.globalAlpha = 1 / (k + 1); const o = (k / (blurN - 1) - 0.5) * v; g.drawImage(_P, dx + o, 0); g.drawImage(snap, dx + W + o, 0); }
      g.globalAlpha = 1;
    } else if (tr === "flash") { drawShot(g, film, i, t); FX.tint(g, "#fff8e8", 1 - u); }
    else { drawShot(pg, film, i - 1, t); drawShot(g, film, i, t); g.globalAlpha = 1 - sm(u); g.drawImage(_P, 0, 0); g.globalAlpha = 1; }
  } else drawShot(g, film, i, t);
  drawCaption(g, t, film);
  drawTitle(g, t, film);
}
let _Sn = null;
function mkSnap(g) { if (!_Sn) _Sn = mkCanvas(W, H); const s = _Sn.getContext("2d"); s.clearRect(0, 0, W, H); s.drawImage(g.canvas, 0, 0); return _Sn; }
function iris(g, r01, x = W / 2, y = H * 0.45) {
  const r = Math.max(0, r01) * 1500;
  g.save(); g.fillStyle = "#12060c"; g.beginPath(); g.rect(0, 0, W, H); g.arc(x, y, r, 0, Math.PI * 2, true); g.fill("evenodd"); g.restore();
}
// cam day: ve noi dung theo toa do the gioi voi may quay (k = 1)
function world(g, cam, fn, k = 1) { g.save(); applyCam(g, cam, k); fn(g); g.restore(); }
