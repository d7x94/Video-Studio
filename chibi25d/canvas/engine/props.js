// props.js: do vat va thanh phan boi canh dung chung (ve 1 lan vao lop, hoac ve moi khung).
"use strict";

// ---------------- chat lieu
function speckle(g, x, y, w, h, n, color, r0 = 0.8, r1 = 2.2, seed = 1) {
  const R = rng(seed); g.fillStyle = color;
  for (let i = 0; i < n; i++) { g.beginPath(); g.arc(x + R() * w, y + R() * h, r0 + R() * (r1 - r0), 0, 7); g.fill(); }
}
function softBlob(g, x, y, rx, ry, color, a = 1) {
  g.save(); g.translate(x, y); g.scale(rx, ry); g.fillStyle = rad(g, 0, 0, 0, 1, [[0, rgba(color, a)], [1, rgba(color, 0)]]); g.fillRect(-1, -1, 2, 2); g.restore();
}

// ---------------- may, trang, nui
function cloud(g, x, y, s, top, bot, seed = 1) {
  const R = rng(seed), bumps = [[-150, 10, 62], [-80, -28, 82], [10, -52, 100], [100, -22, 84], [165, 14, 56], [-30, 14, 80], [70, 20, 76]];
  const p = new Path2D();
  for (const [bx, by, r] of bumps) { const rr = r * (0.85 + 0.3 * R()); p.moveTo(x + (bx + rr) * s, y + by * s); p.arc(x + bx * s, y + by * s, rr * s, 0, Math.PI * 2); }
  p.rect(x - 160 * s, y + 6 * s, 320 * s, 62 * s);
  g.save(); g.fillStyle = lin(g, 0, y - 150 * s, 0, y + 70 * s, [[0, top], [1, bot]]); g.fill(p); g.restore();
}
function moon(g, x, y, r, o = {}) {
  glow(g, x, y, r * 3.2, o.halo || "#ffe9b0", o.haloA || 0.35, "screen");
  g.fillStyle = rad(g, x, y, r * 0.2, r, [[0, "#fffbe8"], [0.7, o.col || "#ffeeb4"], [1, o.edge || "#f5d67f"]], x - r * 0.3, y - r * 0.3); g.fill(circ(x, y, r));
  g.save(); g.clip(circ(x, y, r));
  const R = rng(o.seed || 9);
  for (let i = 0; i < 16; i++) { const a = R() * 7, d = Math.sqrt(R()) * r * 0.9, rr = r * (0.04 + R() * 0.14); g.fillStyle = "rgba(196,156,84,.2)"; g.fill(ell(x + Math.cos(a) * d, y + Math.sin(a) * d, rr, rr * 0.82, a)); g.fillStyle = "rgba(255,250,220,.25)"; g.fill(ell(x + Math.cos(a) * d + rr * 0.14, y + Math.sin(a) * d + rr * 0.16, rr * 0.8, rr * 0.64, a)); }
  g.restore();
}
function ridge(g, y, amp, color, seed, x0 = -700, x1 = W + 700, bottom = H + 500) {
  const R = rng(seed); g.beginPath(); g.moveTo(x0, bottom); g.lineTo(x0, y);
  let x = x0; while (x < x1) { const w = 160 + R() * 320, h = amp * (0.35 + R() * 0.65); g.quadraticCurveTo(x + w / 2, y - h, x + w, y + (R() - 0.5) * amp * 0.3); x += w; }
  g.lineTo(x1 + 400, bottom); g.closePath(); g.fillStyle = color; g.fill();
}

// ---------------- cay cum la (ve ve tay): x,y = goc
function foliage(g, x, y, rx, ry, pal, seed = 1, o = {}) {
  const R = rng(seed), [dark, mid, light] = pal;
  g.fillStyle = dark;
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * rx * (0.8 + R() * 0.18), y + Math.sin(a) * ry * (0.8 + R() * 0.18), Math.min(rx, ry) * (0.2 + R() * 0.12), 0, 7); g.fill(); }
  g.fill(ell(x, y, rx * 0.88, ry * 0.88));
  const leaves = o.leaves || Math.round((rx * ry) / 130);
  for (let i = 0; i < leaves; i++) {
    const a = R() * 7, d = Math.sqrt(R()), lx = x + Math.cos(a) * d * rx, ly = y + Math.sin(a) * d * ry;
    const lit = (-(lx - x) / rx - (ly - y) / ry) * 0.55 + R() * 0.7 - 0.25;
    g.fillStyle = lit > 0.55 ? light : lit > 0 ? mid : dark;
    g.save(); g.translate(lx, ly); g.rotate(a + R()); g.beginPath(); const s = (o.leaf || 15) * (0.7 + R() * 0.6); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.72, s, 0); g.quadraticCurveTo(0, s * 0.72, -s, 0); g.fill(); g.restore();
  }
}
function trunk(g, x, y, h, w, color = "#5a3b30", seed = 1) {
  const R = rng(seed);
  g.beginPath(); g.moveTo(x - w * 0.9, y); g.quadraticCurveTo(x - w * 0.42, y - h * 0.22, x - w * 0.36, y - h); g.lineTo(x + w * 0.36, y - h); g.quadraticCurveTo(x + w * 0.42, y - h * 0.22, x + w * 0.9, y); g.closePath();
  g.fillStyle = lin(g, x - w, 0, x + w, 0, [[0, lite(color, 0.14)], [0.5, color], [1, shade(color, 0.4)]]); g.fill();
  g.strokeStyle = shade(color, 0.35); g.lineCap = "round";
  for (let i = 0; i < 12; i++) { const xx = x - w * 0.3 + R() * w * 0.6, yy = y - R() * h * 0.9; g.lineWidth = 2 + R() * 3; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + (R() - 0.5) * 14, yy - 25, xx + (R() - 0.5) * 8, yy - 40 - R() * 50); g.stroke(); }
}
function grass(g, x0, x1, y, pal, n, h = 40, seed = 2) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), yy = y + R() * 26, hh = h * (0.45 + R() * 0.8), lean = (R() - 0.5) * hh * 0.8;
    g.fillStyle = pal[Math.floor(R() * pal.length)]; g.beginPath(); g.moveTo(x - 4, yy); g.quadraticCurveTo(x + lean * 0.2, yy - hh * 0.7, x + lean, yy - hh); g.quadraticCurveTo(x + lean * 0.35, yy - hh * 0.55, x + 5, yy); g.fill();
  }
}
function flower(g, x, y, r, color) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; g.fillStyle = color; g.fill(ell(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, r * 0.62, r * 0.45, a)); } g.fillStyle = "#ffd23f"; g.fill(circ(x, y, r * 0.4)); }

// ---------------- trong nha
function woodFloor(g, y, x0, x1, base, o = {}) {
  g.fillStyle = lin(g, 0, y, 0, y + 620, [[0, shade(base, 0.18)], [0.35, base], [1, lite(base, 0.06)]]); g.fillRect(x0, y, x1 - x0, 900);
  const R = rng(o.seed || 4); let yy = y, hh = 26;
  while (yy < y + 760) {
    g.fillStyle = shade(base, 0.32); g.fillRect(x0, yy, x1 - x0, 3);
    let x = x0 + R() * 300; while (x < x1) { g.fillRect(x, yy, 3, hh); g.fillStyle = `rgba(255,235,200,${R() * 0.07})`; g.fillRect(x + 3, yy + 3, 180 + R() * 160, hh - 3); g.fillStyle = shade(base, 0.32); x += 260 + R() * 300; }
    yy += hh; hh *= 1.17;
  }
  g.fillStyle = lin(g, 0, y, 0, y + 90, [[0, "rgba(30,10,30,.35)"], [1, "rgba(30,10,30,0)"]]); g.fillRect(x0, y, x1 - x0, 90);
}
function wall(g, y, x0, x1, c0, c1, o = {}) {
  g.fillStyle = lin(g, 0, -500, 0, y, [[0, c0], [1, c1]]); g.fillRect(x0, -600, x1 - x0, y + 600);
  speckle(g, x0, -500, x1 - x0, y + 500, 2600, "rgba(255,240,220,.045)", 1, 4, o.seed || 7);
  speckle(g, x0, -500, x1 - x0, y + 500, 2000, "rgba(30,10,40,.05)", 1, 4, (o.seed || 7) + 1);
  g.fillStyle = shade(c1, 0.25); g.fillRect(x0, y - 34, x1 - x0, 34); g.fillStyle = "rgba(255,240,220,.18)"; g.fillRect(x0, y - 34, x1 - x0, 5);
}
// cua so: troi dem hoac mua
function windowFrame(g, x, y, w, h, sky, o = {}) {
  g.save(); g.fillStyle = "rgba(20,6,24,.3)"; g.fill(rrect(x - 26, y - 18, w + 62, h + 58, 12)); g.restore();
  shape(g, rrect(x - 22, y - 22, w + 44, h + 44, 10), o.frame || "#8a5a40", OUT, 5);
  g.save(); g.clip(rrect(x, y, w, h, 4));
  g.fillStyle = lin(g, 0, y, 0, y + h, sky); g.fillRect(x, y, w, h);
  if (o.view) o.view(g, x, y, w, h);
  g.restore();
  g.strokeStyle = OUT; g.lineWidth = 4; g.strokeRect(x, y, w, h);
  g.fillStyle = o.frame || "#8a5a40"; g.fillRect(x + w / 2 - 8, y, 16, h); g.fillRect(x, y + h * 0.42, w, 14);
  shape(g, rrect(x - 40, y + h + 18, w + 80, 30, 8), o.frame || "#8a5a40", OUT, 5);
}
function cityView(g, x, y, w, h, color, lights, seed = 5) {
  const R = rng(seed);
  for (let i = 0; i < 11; i++) { const bw = 40 + R() * 80, bh = h * (0.18 + R() * 0.4), bx = x - 20 + (i / 11) * (w + 40); g.fillStyle = color; g.fillRect(bx, y + h - bh, bw, bh); g.fillStyle = lights; for (let yy = y + h - bh + 14; yy < y + h - 12; yy += 26) for (let xx = bx + 9; xx < bx + bw - 12; xx += 22) if (R() < 0.34) g.fillRect(xx, yy, 9, 12); }
}
function curtain(g, x, y, w, h, c, flip = 1) {
  g.save(); g.translate(x, y); g.scale(flip, 1);
  const p = new Path2D(); p.moveTo(0, 0); p.lineTo(w, 0); p.quadraticCurveTo(w * 0.7, h * 0.45, w * 0.28, h * 0.62); p.quadraticCurveTo(w * 0.62, h * 0.8, w * 0.5, h); p.lineTo(0, h); p.closePath();
  g.fillStyle = lin(g, 0, 0, w, 0, [[0, shade(c, 0.28)], [0.25, c], [0.45, shade(c, 0.18)], [0.68, lite(c, 0.12)], [1, shade(c, 0.1)]]); g.fill(p); g.strokeStyle = OUT; g.lineWidth = 4.5; g.stroke(p);
  line(g, [[0, h * 0.62], [w * 0.3, h * 0.62]], "#e8b93a", 14);
  g.restore();
}
function picture(g, x, y, w, h, o = {}) {
  g.fillStyle = "rgba(20,6,24,.25)"; g.fill(rrect(x + 8, y + 10, w, h, 6));
  shape(g, rrect(x, y, w, h, 6), o.frame || "#c99452", OUT, 5); g.fillStyle = o.bg || "#f7e8cf"; g.fillRect(x + 14, y + 14, w - 28, h - 28);
  if (o.draw) { g.save(); g.beginPath(); g.rect(x + 14, y + 14, w - 28, h - 28); g.clip(); o.draw(g, x + 14, y + 14, w - 28, h - 28); g.restore(); }
}
function shelf(g, x, y, w, seed = 3) {
  const R = rng(seed); let xx = x + 16;
  while (xx < x + w - 50) { const bw = 18 + R() * 20, bh = 60 + R() * 45, c = ["#c25b4a", "#4a7ea8", "#d9a441", "#6b9c6a", "#8a6ab0"][Math.floor(R() * 5)]; if (R() < 0.82) shape(g, rrect(xx, y - bh, bw, bh, 3), c, OUT, 3.4); xx += bw + 3; }
  g.fillStyle = "rgba(20,6,24,.25)"; g.fillRect(x + 6, y + 16, w, 14); shape(g, rrect(x, y, w, 20, 5), "#9a6a48", OUT, 4.5);
}
function lampTable(g, x, y, on) {
  shape(g, rrect(x - 70, y - 130, 140, 130, 8), "#8a5a40", OUT, 5); line(g, [[x - 55, y - 72], [x + 55, y - 72]], OUT, 3); g.fillStyle = "#e8b93a"; g.fill(circ(x, y - 96, 7)); g.fill(circ(x, y - 44, 7));
  shape(g, rrect(x - 8, y - 196, 16, 68, 4), "#c99452", OUT, 4);
  shape(g, `M ${x - 62} ${y - 186} L ${x - 40} ${y - 260} L ${x + 40} ${y - 260} L ${x + 62} ${y - 186} Z`, on ? "#ffe6a8" : "#8d7a78", OUT, 5);
}
function plantPot(g, x, y, s = 1, seed = 4) {
  const R = rng(seed);
  for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (R() - 0.5) * 2.2, len = (70 + R() * 90) * s; const ex = x + Math.cos(a) * len, ey = y - 76 * s + Math.sin(a) * len; g.fillStyle = ["#3f7d55", "#55985f", "#2f6647"][i % 3]; g.save(); g.translate(x, y - 70 * s); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.55, -22 * s, len, 0); g.quadraticCurveTo(len * 0.55, 22 * s, 0, 0); g.fill(); g.strokeStyle = OUT; g.lineWidth = 3; g.stroke(); g.restore(); }
  shape(g, `M ${x - 46 * s} ${y - 76 * s} L ${x + 46 * s} ${y - 76 * s} L ${x + 34 * s} ${y} L ${x - 34 * s} ${y} Z`, "#c96f4a", OUT, 5);
  shape(g, rrect(x - 52 * s, y - 90 * s, 104 * s, 20 * s, 6), "#d9825a", OUT, 4.5);
}

// ---------------- cua ra vao
function door(g, x, y, w, h, open = 0, o = {}) { // y = chan cua; open 0..1 (ban le trai)
  shape(g, rrect(x - w / 2 - 26, y - h - 26, w + 52, h + 26, 8), o.frame || "#6d4636", OUT, 6);
  g.save(); g.beginPath(); g.rect(x - w / 2, y - h, w, h); g.clip();
  if (open > 0.001) { if (o.outside) o.outside(g); else { g.fillStyle = "#0d0a18"; g.fillRect(x - w / 2, y - h, w, h); } }
  const vw = w * (1 - 0.82 * open), x0 = x - w / 2, sk = open * 46;
  shape(g, poly([[x0, y - h], [x0 + vw, y - h + sk], [x0 + vw, y - sk * 0.4], [x0, y]]), lin(g, x0, 0, x0 + vw, 0, [[0, o.col || "#a96d4c"], [1, shade(o.col || "#a96d4c", 0.2 + 0.3 * open)]]), OUT, 5);
  const pan = (py, ph) => { g.strokeStyle = rgba("#3d231c", 0.6); g.lineWidth = 4; g.strokeRect(x0 + vw * 0.16, y - h + py + sk * 0.4, vw * 0.68, ph); g.fillStyle = "rgba(255,230,200,.12)"; g.fillRect(x0 + vw * 0.16, y - h + py + sk * 0.4, vw * 0.68, 8); };
  pan(h * 0.08, h * 0.32); pan(h * 0.56, h * 0.34);
  shape(g, circ(x0 + vw - 34 * (1 - open * 0.6), y - h * 0.46, 15), "#e8b93a", OUT, 4);
  if (!o.noPeep) { shape(g, circ(x0 + vw * 0.5, y - h * 0.62, 11), "#c9b06a", OUT, 4); g.fillStyle = "#20141c"; g.fill(circ(x0 + vw * 0.5, y - h * 0.62, 5)); }
  g.restore();
}

// ---------------- con meo (nhin truoc, ngoi). P: {s, flip, t, eyes, mouth, puff, tail, ear (sut tai), wet, look}
function cat(g, x, y, P = {}) {
  const s = P.s || 1, base = P.color || "#e7964a", dk = shade(base, 0.28), cream = "#fbe7c8", t = P.t || 0, puff = P.puff || 0;
  contactShadow(g, x, y, 100 * s, 0.3);
  g.save(); g.translate(x, y); g.scale(s * (P.flip || 1), s);
  const fur = (p, c, spikes) => shape(g, p, c, OUT, 4.6);
  // duoi
  const sw = Math.sin(t * (P.tailSp || 2.2)) * 18;
  const tail = new Path2D(); tail.moveTo(36, -28); tail.bezierCurveTo(100, -10, 118 + sw * 0.4, -70 - puff * 30, 92 + sw, -130 - puff * 30);
  g.lineCap = "round"; g.strokeStyle = OUT; g.lineWidth = 30 + puff * 26 + 8; g.stroke(tail); g.strokeStyle = base; g.lineWidth = 30 + puff * 26; g.stroke(tail);
  g.strokeStyle = dk; g.lineWidth = 30 + puff * 26; g.setLineDash([12, 24]); g.lineDashOffset = -20; g.lineCap = "butt"; g.stroke(tail); g.setLineDash([]); g.lineCap = "round";
  const spiky = (cx, cy, rx, ry, n, amp) => { const p = new Path2D(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, m = i % 2 ? 1 + amp : 1; const X = cx + Math.cos(a) * rx * m, Y = cy + Math.sin(a) * ry * m; if (i) p.lineTo(X, Y); else p.moveTo(X, Y); } p.closePath(); return p; };
  const br = 1 + 0.02 * Math.sin(t * 2.4);
  // than
  const bodyP = puff > 0.05 ? spiky(0, -58, 58, 62 * br, 18, puff * 0.22) : new Path2D(`M -50 -8 C -62 -66 -40 ${-118 * br} 0 ${-118 * br} C 40 ${-118 * br} 62 -66 50 -8 Q 0 8 -50 -8 Z`);
  fur(bodyP, lin(g, -60, 0, 60, 0, [[0, lite(base, 0.15)], [0.5, base], [1, shade(base, 0.22)]]));
  g.fillStyle = cream; g.fill(ell(0, -56, 27, 42));
  for (const sd of [-1, 1]) { shape(g, ell(sd * 22, -10, 18, 13), cream, OUT, 4.4); line(g, [[sd * 17, -10], [sd * 17, -1]], OUT, 2.4); line(g, [[sd * 27, -10], [sd * 27, -1]], OUT, 2.4); }
  // dau
  const hy = -160 + (P.headY || 0) + Math.sin(t * 1.7) * 1.5;
  g.save(); g.translate(0, hy); g.rotate(P.tilt || 0);
  for (const sd of [-1, 1]) {
    const notch = P.ear && sd === 1;
    const ear = notch ? `M ${sd * 20} -46 Q ${sd * 40} -76 ${sd * 54} -84 L ${sd * 57} -66 L ${sd * 71} -68 Q ${sd * 74} -44 ${sd * 68} -14 Z` : `M ${sd * 20} -46 Q ${sd * 54} -92 ${sd * 66} -86 Q ${sd * 76} -52 ${sd * 68} -14 Z`;
    fur(new Path2D(ear), base);
    g.fillStyle = "#ff9d9d"; g.fill(poly([[sd * 36, -48], [sd * 58, -68], [sd * 60, -30]]));
  }
  const headP = puff > 0.05 ? spiky(0, 0, 76, 62, 22, puff * 0.13) : ell(0, 0, 76, 62);
  fur(headP, rad(g, -22, -24, 6, 100, [[0, lite(base, 0.3)], [0.5, base], [1, shade(base, 0.2)]]));
  for (const i of [-1, 0, 1]) { g.fillStyle = dk; g.fill(poly([[i * 22 - 7, -60], [i * 22 + 7, -60], [i * 20, -36]])); }
  g.fillStyle = cream; g.fill(ell(0, 24, 36, 25));
  const ek = P.eyes || "open", blink = ek === "open" && (t % 3.7) > 3.55;
  for (const sd of [-1, 1]) {
    g.save(); g.translate(sd * 30, -4);
    if (ek === "happy") { g.strokeStyle = OUT; g.lineWidth = 5; g.beginPath(); g.moveTo(-13, 4); g.quadraticCurveTo(0, -12, 13, 4); g.stroke(); }
    else if (ek === "closed" || blink) { g.strokeStyle = OUT; g.lineWidth = 5; g.beginPath(); g.moveTo(-13, 0); g.quadraticCurveTo(0, 9, 13, 0); g.stroke(); }
    else {
      const big = ek === "wide" ? 1.18 : 1;
      shape(g, ell(0, 0, 16 * big, 18 * big), lin(g, 0, -18, 0, 18, [[0, "#9ad14b"], [1, "#f5e663"]]), OUT, 4);
      const [lx, ly] = P.look || [0, 0];
      g.fillStyle = "#1b0f10"; g.fill(ell(lx * 6, ly * 6, ek === "slit" || puff > 0.3 ? 3.6 : 9, 13 * big));
      g.fillStyle = "#fff"; g.fill(circ(lx * 6 - 4, ly * 6 - 7, 4.4));
    }
    g.restore();
  }
  shape(g, "M -7 14 Q 0 11 7 14 L 0 23 Z", "#d96a6a", OUT, 2.6);
  g.strokeStyle = OUT; g.lineWidth = 3.4; g.lineCap = "round"; g.beginPath();
  if (P.mouth === "open") { g.fillStyle = "#6e1f2a"; g.fill(ell(0, 36, 11, 12)); g.stroke(ell(0, 36, 11, 12)); g.fillStyle = "#ff8f8f"; g.fill(ell(0, 42, 7, 5)); }
  else { g.moveTo(0, 23); g.quadraticCurveTo(-4, 34, -15, 29); g.moveTo(0, 23); g.quadraticCurveTo(4, 34, 15, 29); g.stroke(); }
  g.strokeStyle = "rgba(255,250,235,.85)"; g.lineWidth = 2.2;
  for (const sd of [-1, 1]) for (const [a, b] of [[16, 8], [24, 24], [32, 40]]) { g.beginPath(); g.moveTo(sd * 36, a); g.quadraticCurveTo(sd * 72, a - 4, sd * 104, b - 6); g.stroke(); }
  if (P.wet) { g.strokeStyle = dk; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const xx = -56 + i * 14; g.beginPath(); g.moveTo(xx, -52 + Math.abs(xx) * 0.1); g.lineTo(xx + 3, -28 + Math.abs(xx) * 0.1); g.stroke(); } }
  g.restore();
  // vong co do + chuong
  g.strokeStyle = OUT; g.lineWidth = 19; g.beginPath(); g.moveTo(-42, hy + 56); g.quadraticCurveTo(0, hy + 80, 42, hy + 56); g.stroke();
  g.strokeStyle = "#d8342f"; g.lineWidth = 12; g.stroke();
  shape(g, circ(0, hy + 76, 12), "#ffd23f", OUT, 3.6); line(g, [[-7, hy + 76], [7, hy + 76]], OUT, 2.4);
  if (P.wet) for (let i = 0; i < 6; i++) { const ph = (t * 1.6 + hash(i)) % 1; g.globalAlpha = 1 - ph; g.fillStyle = "#bfe4ff"; g.fill(ell(-60 + i * 24, -120 + hash(i + 9) * 60 + ph * 130, 4, 7)); g.globalAlpha = 1; }
  g.restore();
}
