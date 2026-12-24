// core.js: nen tang dung hinh canvas. Moi ham ve la ham thuan cua t (khong Math.random, khong trang thai giua cac khung).
"use strict";
const W = 1080, H = 1920, FPS = 30;
const OUT = "#3d231c";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const prog = (t, a, b) => clamp((t - a) / (b - a || 1e-6));
const sm = (u) => u * u * (3 - 2 * u);
const eOut = (u) => 1 - Math.pow(1 - u, 3);
const eIn = (u) => u * u * u;
const eIO = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const eBack = (u, s = 1.9) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
const eElastic = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -9 * u) * Math.sin((u * 8 - 0.75) * (2 * Math.PI / 3)) + 1);
const seg = (t, a, b, e = sm) => e(prog(t, a, b));
const pulse = (t, a, dur) => (t < a || t > a + dur ? 0 : Math.sin(Math.PI * (t - a) / dur));
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return s - Math.floor(s); };
const rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// noi suy theo moc [[t, v, ease?], ...]; v la so hoac mang so
const kf = (t, ks) => {
  const L = ks.length;
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < L; i++) if (t < ks[i][0]) {
    const u = (ks[i][2] || sm)((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
    const a = ks[i - 1][1], b = ks[i][1];
    return Array.isArray(a) ? a.map((x, j) => lerp(x, b[j], u)) : lerp(a, b, u);
  }
  return ks[L - 1][1];
};

// ---------------- mau
const hex2rgb = (c) => { c = c.slice(1); return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)); };
const rgb2hex = (r) => "#" + r.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => { const x = hex2rgb(a), y = hex2rgb(b); return rgb2hex(x.map((v, i) => v + (y[i] - v) * t)); };
const shade = (c, a) => mix(c, "#2a1030", a);
const lite = (c, a) => mix(c, "#fff6e4", a);
const rgba = (c, a) => { const [r, g, b] = hex2rgb(c); return `rgba(${r},${g},${b},${a})`; };

// ---------------- canvas
const mkCanvas = (w, h) => { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => gr.addColorStop(p, c)); return gr; };
const rad = (g, x, y, r0, r1, stops, fx, fy) => { const gr = g.createRadialGradient(fx === undefined ? x : fx, fy === undefined ? y : fy, r0, x, y, r1); stops.forEach(([p, c]) => gr.addColorStop(p, c)); return gr; };
const path = (g, d) => new Path2D(d);
function shape(g, p, fill, stroke = OUT, lw = 4.6) {
  if (typeof p === "string") p = new Path2D(p);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (stroke && lw) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(p); }
}
const ell = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, Math.PI * 2); return p; };
const circ = (x, y, r) => ell(x, y, r, r);
const rrect = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); return p; };
const poly = (pts, close = true) => { const p = new Path2D(); pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); if (close) p.closePath(); return p; };
const line = (g, pts, color, lw, cap = "round") => { g.strokeStyle = color; g.lineWidth = lw; g.lineCap = cap; g.lineJoin = "round"; g.stroke(poly(pts, false)); };
const withCtx = (g, fn) => { g.save(); try { fn(g); } finally { g.restore(); } };
const at = (g, x, y, rot, sx, sy, fn) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy === undefined ? sx : sy); fn(g); g.restore(); };
const glow = (g, x, y, r, color, a = 1, op = "lighter") => withCtx(g, () => { g.globalCompositeOperation = op; g.fillStyle = rad(g, x, y, 0, r, [[0, rgba(color, a)], [0.45, rgba(color, a * 0.35)], [1, rgba(color, 0)]]); g.fillRect(x - r, y - r, r * 2, r * 2); });
const TEXT_FONT = "Baloo";
function text(g, str, x, y, size, fill, o = {}) {
  g.save();
  g.font = `800 ${size}px ${o.font || TEXT_FONT}`; g.textAlign = o.align || "center"; g.textBaseline = o.base || "middle";
  g.lineJoin = "round"; g.miterLimit = 2;
  if (o.shadow) { g.fillStyle = "rgba(20,8,12,.45)"; g.strokeStyle = "rgba(20,8,12,.45)"; g.lineWidth = o.sw || size * 0.22; g.strokeText(str, x, y + size * 0.09); g.fillText(str, x, y + size * 0.09); }
  if (o.stroke !== null) { g.strokeStyle = o.stroke || OUT; g.lineWidth = o.sw || size * 0.2; g.strokeText(str, x, y); }
  g.fillStyle = fill; g.fillText(str, x, y);
  g.restore();
}

// ---------------- lop phong ve san (parallax). draw(g, R) ve theo toa do the gioi; k = he so thi sai
function makeLayer(k, draw, o = {}) {
  const mx = o.mx === undefined ? 560 : o.mx, myT = o.myT === undefined ? 500 : o.myT, myB = o.myB === undefined ? 320 : o.myB, res = o.res || 1.3;
  const c = mkCanvas((W + 2 * mx) * res, (H + myT + myB) * res), g = c.getContext("2d");
  g.scale(res, res); g.translate(mx, myT);
  draw(g);
  let img = c;
  if (o.blur) { img = mkCanvas(c.width, c.height); const gg = img.getContext("2d"); gg.filter = `blur(${o.blur * res}px)`; gg.drawImage(c, 0, 0); }
  return { k, img, mx, myT, res };
}
// cam = {x, y, z, rot}: (x, y) la diem the gioi o giua khung
function applyCam(g, cam, k = 1) {
  const z = Math.max(0.2, 1 + (cam.z - 1) * k), cx = W / 2 + (cam.x - W / 2) * k, cy = H / 2 + (cam.y - H / 2) * k;
  g.translate(W / 2 + (cam.sx || 0) * k, H / 2 + (cam.sy || 0) * k);
  if (cam.rot) g.rotate(cam.rot);
  g.scale(z, z); g.translate(-cx, -cy);
}
function drawLayer(g, L, cam) {
  g.save(); applyCam(g, cam, L.k);
  g.drawImage(L.img, -L.mx, -L.myT, L.img.width / L.res, L.img.height / L.res);
  g.restore();
}
const lazySet = (build) => { let c = null; return () => c || (c = build()); };

// ---------------- rung may
function shakeAt(t, list) {
  let sx = 0, sy = 0;
  for (const [t0, amp, dur] of list) {
    const d = t - t0; if (d < 0 || d >= dur) continue;
    const e = (1 - d / dur) ** 2 * amp;
    sx += e * (Math.sin(d * 71) + 0.5 * Math.sin(d * 113 + 1)) / 1.5; sy += e * (Math.sin(d * 89 + 2) + 0.5 * Math.sin(d * 131 + 3)) / 1.5;
  }
  return [sx, sy];
}

// ---------------- hieu ung
const FX = {
  rain(g, t, o = {}) {
    const n = o.n || 160, sp = o.speed || 2300, len = o.len || 70, sl = o.slant || -0.16, top = o.top || -100, hh = o.h || H + 200;
    g.strokeStyle = o.color || "rgba(200,220,255,.5)"; g.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const d = 0.6 + 0.4 * hash(i + 7), y = top + ((hash(i + 0.5) * hh + t * sp * d) % hh), x = (((hash(i + 0.9) * (W + 500) + y * sl) % (W + 500)) + W + 500) % (W + 500) - 250;
      g.lineWidth = (o.lw || 3) * d; g.beginPath(); g.moveTo(x, y); g.lineTo(x + len * d * sl, y + len * d); g.stroke();
    }
  },
  splashes(g, t, y, x0, x1, n, color = "rgba(210,230,255,.75)") {
    g.strokeStyle = color; g.lineWidth = 2.5;
    for (let i = 0; i < n; i++) {
      const per = 0.45, ph = (t / per + hash(i + 3)) % 1, k = Math.floor(t / per + hash(i + 3)), x = lerp(x0, x1, hash(i * 13 + k * 7)), yy = y + hash(i + k) * 60;
      g.globalAlpha = 1 - ph; g.beginPath(); g.ellipse(x, yy, 4 + 18 * ph, 1.5 + 5 * ph, 0, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;
  },
  motes(g, t, o = {}) {
    const n = o.n || 50;
    for (let i = 0; i < n; i++) {
      const x = ((hash(i) * 1500 + Math.sin(t * 0.4 + i) * 60 + t * (o.vx || 8)) % 1400) - 160, y = (((hash(i + 99) * 2000 - t * (o.vy || 16) * (0.5 + hash(i + 5))) % 2000) + 2000) % 2000 - 40;
      const a = (0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + hash(i + 2)) + i))) * (o.a || 0.55), r = (o.r || 3) * (0.5 + hash(i + 11));
      glow(g, x, y, r * 4.5, o.color || "#ffe9b0", a * 0.7); g.fillStyle = rgba(o.color || "#ffe9b0", a); g.fill(circ(x, y, r * 0.8));
    }
  },
  fireflies(g, t, n, x0, y0, x1, y1) {
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, hash(i)) + Math.sin(t * (0.5 + hash(i + 1)) + i) * 50, y = lerp(y0, y1, hash(i + 2)) + Math.cos(t * (0.4 + hash(i + 3)) + i * 2) * 40;
      const a = clamp(0.5 + Math.sin(t * 2.2 + i * 1.7)); glow(g, x, y, 26, "#e8ff9a", a * 0.8); g.fillStyle = rgba("#f8ffd0", a); g.fill(circ(x, y, 3.2));
    }
  },
  sparkle(g, x, y, r, color = "#fff6c0", rot = 0) {
    at(g, x, y, rot, 1, 1, () => { const p = new Path2D(); p.moveTo(0, -r); p.quadraticCurveTo(r * 0.12, -r * 0.12, r, 0); p.quadraticCurveTo(r * 0.12, r * 0.12, 0, r); p.quadraticCurveTo(-r * 0.12, r * 0.12, -r, 0); p.quadraticCurveTo(-r * 0.12, -r * 0.12, 0, -r); g.fillStyle = color; g.fill(p); });
  },
  stars(g, t, n, x0, y0, w, h, seed = 3) {
    for (let i = 0; i < n; i++) {
      const x = x0 + hash(i + seed) * w, y = y0 + hash(i + seed + 40) * h, tw = 0.55 + 0.45 * Math.sin(t * (1 + hash(i) * 2.5) + i * 3), r = 1.2 + 2.2 * hash(i + seed + 90);
      g.fillStyle = `rgba(255,248,225,${tw})`; g.fill(circ(x, y, r));
      if (r > 3) FX.sparkle(g, x, y, r * 4 * tw, `rgba(255,248,225,${tw * 0.8})`);
    }
  },
  burst(g, x, y, r, u, color = "#fff", color2 = "#ffd23f") { // no va cham: u 0..1
    if (u <= 0 || u >= 1) return;
    const s = eOut(u);
    at(g, x, y, 0.3, 1, 1, () => {
      const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, rr = r * (i % 2 ? 0.55 : 1) * (0.5 + 0.7 * s) * (1 + 0.25 * hash(i)); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      g.globalAlpha = 1 - eIn(u); shape(g, poly(pts), color2, OUT, 5); g.scale(0.6, 0.6); shape(g, poly(pts), color, null, 0); g.globalAlpha = 1;
    });
  },
  puff(g, x, y, u, r = 60, color = "#f4eadc", n = 7) { // khoi bui: u 0..1
    if (u <= 0 || u >= 1) return;
    g.save(); g.globalAlpha = (1 - u) * 0.9;
    for (let i = 0; i < n; i++) { const a = -Math.PI * (i / (n - 1)), d = r * (0.3 + 1.3 * eOut(u)) * (0.7 + 0.6 * hash(i + 4)); g.fillStyle = color; g.fill(circ(x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * 0.5, r * 0.42 * (0.5 + hash(i)) * (1 - u * 0.4))); }
    g.restore();
  },
  speed(g, t, cx, cy, a, color = "#ffffff", n = 70) { // vach toc do huong tam (toa do man hinh)
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.fillStyle = color;
    const f = Math.floor(t * 10);
    for (let i = 0; i < n; i++) {
      const an = hash(i) * Math.PI * 2 + (hash(i + f * 31) - 0.5) * 0.04, r0 = 520 + 420 * hash(i * 3 + f), r1 = 1700, wdt = 0.004 + 0.014 * hash(i * 7 + f);
      g.beginPath(); g.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0); g.lineTo(cx + Math.cos(an - wdt) * r1, cy + Math.sin(an - wdt) * r1); g.lineTo(cx + Math.cos(an + wdt) * r1, cy + Math.sin(an + wdt) * r1); g.fill();
    }
    g.restore();
  },
  steam(g, t, x, y, s = 1, a = 0.5) {
    g.save(); g.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.45 + i / 4) % 1, xx = x + (i - 1.5) * 26 * s;
      g.strokeStyle = `rgba(255,250,240,${a * Math.sin(Math.PI * ph)})`; g.lineWidth = (7 + 9 * ph) * s;
      g.beginPath();
      for (let j = 0; j <= 8; j++) { const v = j / 8, yy = y - (ph * 90 + v * 80) * s, dx = Math.sin(v * 5 + t * 2.4 + i * 2) * (7 + 14 * v) * s; if (j) g.lineTo(xx + dx, yy); else g.moveTo(xx + dx, yy); }
      g.stroke();
    }
    g.restore();
  },
  vignette(g, a = 0.45, color = "#14081c") {
    g.fillStyle = rad(g, W / 2, H * 0.47, 420, 1300, [[0, rgba(color, 0)], [1, rgba(color, a)]]); g.fillRect(0, 0, W, H);
  },
  tint(g, color, a, op = "source-over") { if (a <= 0) return; g.save(); g.globalCompositeOperation = op; g.globalAlpha = a; g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore(); },
  shafts(g, t, x, y, n, len, color = "#fff0c4", a = 0.12, ang = 1.2) {
    g.save(); g.globalCompositeOperation = "screen";
    for (let i = 0; i < n; i++) {
      const an = ang + (i - n / 2) * 0.17 + Math.sin(t * 0.3 + i) * 0.015, wd = 0.03 + 0.04 * hash(i + 2);
      g.fillStyle = lin(g, x, y, x + Math.cos(an) * len, y + Math.sin(an) * len, [[0, rgba(color, a * (0.7 + 0.3 * Math.sin(t * 0.8 + i * 2)))], [1, rgba(color, 0)]]);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - wd) * len, y + Math.sin(an - wd) * len); g.lineTo(x + Math.cos(an + wd) * len, y + Math.sin(an + wd) * len); g.fill();
    }
    g.restore();
  },
};

// chu tuong thanh (BOP!, VO VE...): u = thoi gian ke tu luc bat
function onoma(g, str, x, y, size, t, t0, dur, o = {}) {
  const u = t - t0; if (u < 0 || u > dur) return;
  const s = eBack(clamp(u / 0.18), 3), a = clamp((dur - u) / 0.15);
  g.save(); g.globalAlpha = a; g.translate(x, y - u * (o.rise || 20)); g.rotate((o.rot || 0) + Math.sin(u * 24) * 0.04 * clamp(1 - u * 2)); g.scale(s, s);
  text(g, str, 0, 0, size, o.fill || "#ffd23f", { stroke: o.stroke || OUT, sw: size * 0.24, shadow: true });
  g.restore();
}
