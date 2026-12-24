// chibi.js: nhan vat chibi dau to, tay chan mem (bezier), mat mieng day du bieu cam, do khoi + anh sang vien theo canh.
// Toa do cuc bo: chan o (0,0), len la y am; nguoi lon cao khoang 260 don vi; dau o (0,-186).
"use strict";

const SKINS = { a: "#f9d6bd", b: "#f2c4a4", c: "#e9b48f", d: "#f7cdb6" };

// ---------------- chan tay mem
function limb(g, sx, sy, hx, hy, bend, w, color, o = {}) {
  const mx = (sx + hx) / 2, my = (sy + hy) / 2, dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / d) * bend, cy = my + (dx / d) * bend;
  const p = new Path2D(); p.moveTo(sx, sy); p.quadraticCurveTo(cx, cy, hx, hy);
  g.lineCap = "round"; g.strokeStyle = OUT; g.lineWidth = w + 8.4; g.stroke(p);
  g.strokeStyle = color; g.lineWidth = w; g.stroke(p);
  // bong phia duoi va net sang phia tren
  g.save(); g.lineWidth = w * 0.34; g.strokeStyle = "rgba(60,20,40,.17)"; g.translate(w * 0.2, w * 0.14); g.stroke(p); g.restore();
  if (o.split !== undefined) { // tay ao ngan: phan tren mau ao
    const u = o.split, ax = lerp(sx, cx, u), ay = lerp(sy, cy, u), bx = lerp(lerp(sx, cx, u), lerp(cx, hx, u), u), by = lerp(lerp(sy, cy, u), lerp(cy, hy, u), u);
    const q = new Path2D(); q.moveTo(sx, sy); q.quadraticCurveTo(ax, ay, bx, by);
    g.lineCap = "butt"; g.strokeStyle = OUT; g.lineWidth = w + 12; g.stroke(q);
    g.strokeStyle = o.splitColor; g.lineWidth = w + 3.6; g.stroke(q);
    g.lineCap = "round"; g.beginPath(); g.arc(sx, sy, (w + 3.6) / 2, 0, 7); g.fillStyle = o.splitColor; g.fill();
  }
  return Math.atan2(hy - cy, hx - cx);
}

function hand(g, x, y, ang, skin, kind) {
  at(g, x, y, ang - Math.PI / 2, 1, 1, () => {
    if (kind === "point") { shape(g, rrect(-4.5, 4, 9, 24, 4.5), skin, OUT, 4); }
    if (kind === "open") {
      shape(g, ell(0, 6, 12, 13), skin, OUT, 4);
      for (let i = -1; i <= 1; i++) line(g, [[i * 5, 12], [i * 6.5, 17]], OUT, 2.4);
    } else if (kind === "fist") shape(g, ell(0, 4, 12, 11.5), skin, OUT, 4);
    else shape(g, ell(0, 4, 10.5, 11.5), skin, OUT, 4);
    if (kind === "v") { line(g, [[-4, 10], [-9, 28]], OUT, 11); line(g, [[-4, 10], [-9, 28]], skin, 5); line(g, [[4, 10], [9, 28]], OUT, 11); line(g, [[4, 10], [9, 28]], skin, 5); }
    g.fillStyle = "rgba(255,255,255,.3)"; g.fill(ell(-3, 1, 4, 3, -0.5));
  });
}

// ---------------- mat
function eye(g, x, y, side, P, sc) {
  const k = P.eyes || "open", [lx, ly] = P.look || [0, 0], ink = "#2b1613";
  at(g, x, y, 0, sc, 1, () => {
    if (k === "open" || k === "sad" || k === "tear" || k === "sparkle" || k === "angry" || k === "squint") {
      const hh = k === "squint" ? 6 : P.male ? 12.5 : 16.5;
      g.save();
      if (k === "angry") { g.beginPath(); g.moveTo(-20, -18 + (side < 0 ? -9 : 9)); g.lineTo(20, -18 + (side < 0 ? 9 : -9)); g.lineTo(20, 24); g.lineTo(-20, 24); g.clip(); }
      g.translate(lx * 4, ly * 4);
      if (P.male) g.scale(0.86, 1); g.fillStyle = lin(g, 0, -hh, 0, hh, [[0, "#1d0d0c"], [0.55, "#3a1d18"], [1, "#8a4b36"]]); g.fill(ell(0, 0, 11.5, hh));
      g.fillStyle = "#fff"; g.fill(ell(-3.8, -hh * 0.4, 4.8, Math.min(5.6, hh * 0.5))); g.fill(circ(4, hh * 0.42, 2.5));
      if (k === "sparkle") { FX.sparkle(g, 2.5, -3, 8, "#fff"); g.fill(circ(-5, 6, 2)); }
      g.restore();
      if (k !== "squint") { g.strokeStyle = ink; g.lineWidth = 4.6; g.lineCap = "round"; g.beginPath(); g.ellipse(lx * 4, ly * 4, 12.5, hh + 0.5, 0, Math.PI * (k === "angry" ? 1.02 : 1.14), Math.PI * (k === "angry" ? 1.98 : 1.86)); g.stroke();
        if (!P.male) line(g, [[side * 11 + lx * 4, -10 + ly * 4], [side * 17 + lx * 4, -14 + ly * 4]], ink, 3.4); }
      if (k === "tear" || k === "sad") {
        g.fillStyle = "rgba(160,215,255,.9)"; g.fill(ell(lx * 4, hh - 1 + ly * 4, 9.5, 4));
        if (k === "tear") { const t = P.t || 0, ph = (t * 0.8 + (side > 0 ? 0.45 : 0)) % 1; g.globalAlpha = 1 - ph * ph; shape(g, ell(side * 6, hh + 6 + ph * 42, 4.6, 6.5), "#9fd6ff", "#3f7fb5", 2); g.globalAlpha = 1; }
      }
    } else if (k === "wide") {
      shape(g, ell(0, 0, 17, 18.5), "#fff", OUT, 3.6); g.fillStyle = ink; g.fill(circ(lx * 5, ly * 5, P.pupil || 7.5)); g.fillStyle = "#fff"; g.fill(circ(lx * 5 - 2.5, ly * 5 - 3, 2.6));
    } else if (k === "happy") { g.strokeStyle = ink; g.lineWidth = 5.6; g.lineCap = "round"; g.beginPath(); g.moveTo(-13, 4); g.quadraticCurveTo(0, -15, 13, 4); g.stroke(); }
    else if (k === "closed" || k === "sleepy") {
      g.strokeStyle = ink; g.lineWidth = 5.2; g.lineCap = "round"; g.beginPath(); g.moveTo(-13, 0); g.quadraticCurveTo(0, 11, 13, 0); g.stroke();
      if (!P.male) line(g, [[side * 12, 1], [side * 18, 4]], ink, 3);
    } else if (k === "flat") { line(g, [[-13, 1], [13, 1]], ink, 6); g.fillStyle = ink; g.fill(ell(lx * 4, 5, 6, 5)); line(g, [[-15, -8], [15, -8]], ink, 2.4); }
    else if (k === "x") { line(g, [[-10, -10], [10, 10]], ink, 6); line(g, [[10, -10], [-10, 10]], ink, 6); }
    else if (k === "shut") { g.strokeStyle = ink; g.lineWidth = 5.4; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(side * 12, -9); g.lineTo(-side * 8, 0); g.lineTo(side * 12, 9); g.stroke(); }
    else if (k === "dizzy") { g.strokeStyle = ink; g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.32 + (P.t || 0) * 9, r = i * 0.24; const X = Math.cos(a) * r, Y = Math.sin(a) * r; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); }
  });
}

function mouth(g, x, y, P) {
  let m = P.mouth || "closed";
  const o = P.talk;
  if (o !== undefined && o !== null) m = o < 0.1 ? (["smile", "grin"].includes(m) ? "smileS" : m === "sad" || m === "wobble" ? "sad" : "closed") : o < 0.38 ? "E" : o < 0.72 ? "A" : "O";
  const d = "#6e1f2a", tongue = "#ff8f8f";
  at(g, x, y, 0, 1, 1, () => {
    const st = (w) => { g.strokeStyle = OUT; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };
    const open = (p) => { g.fillStyle = d; g.fill(p); g.save(); g.clip(p); g.fillStyle = tongue; g.fill(ell(0, 14, 11, 8)); g.restore(); g.strokeStyle = OUT; g.lineWidth = 4; g.lineJoin = "round"; g.stroke(p); };
    switch (m) {
      case "closed": g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, 5, 9, 0); st(4.4); break;
      case "smileS": g.beginPath(); g.moveTo(-12, -1); g.quadraticCurveTo(0, 10, 12, -1); st(4.4); break;
      case "smile": open(new Path2D("M -16 -3 Q 0 1 16 -3 Q 11 15 0 15 Q -11 15 -16 -3 Z")); break;
      case "grin": { const p = new Path2D("M -24 -6 Q 0 1 24 -6 Q 18 20 0 20 Q -18 20 -24 -6 Z"); open(p); g.save(); g.clip(p); g.fillStyle = "#fff"; g.fillRect(-26, -10, 52, 10); g.restore(); g.strokeStyle = OUT; g.lineWidth = 4; g.stroke(p); break; }
      case "E": open(new Path2D("M -13 -2 Q 0 -5 13 -2 Q 9 9 0 9 Q -9 9 -13 -2 Z")); break;
      case "A": open(ell(0, 3, 12, 12.5)); break;
      case "O": open(ell(0, 3, 8, 10)); break;
      case "Obig": open(ell(0, 6, 17, 22)); break;
      case "scream": open(new Path2D("M -22 -4 Q 0 -12 22 -4 Q 26 30 0 32 Q -26 30 -22 -4 Z")); break;
      case "sad": g.beginPath(); g.moveTo(-10, 5); g.quadraticCurveTo(0, -5, 10, 5); st(4.4); break;
      case "wobble": g.beginPath(); g.moveTo(-15, 2); g.quadraticCurveTo(-9, -5, -4, 1); g.quadraticCurveTo(1, 7, 6, 0); g.quadraticCurveTo(11, -5, 15, 2); st(4); break;
      case "smirk": g.beginPath(); g.moveTo(-11, 2); g.quadraticCurveTo(4, 6, 14, -6); st(4.4); break;
      case "grit": { const p = rrect(-18, -5, 36, 15, 6); shape(g, p, "#fff", OUT, 4); line(g, [[-17, 2.5], [17, 2.5]], OUT, 2.2); for (const xx of [-8, 0, 8]) line(g, [[xx, -4], [xx, 9]], OUT, 1.8); break; }
      case "cat": g.beginPath(); g.moveTo(-13, -1); g.quadraticCurveTo(-7, 8, 0, 0); g.quadraticCurveTo(7, 8, 13, -1); st(4.2); break;
      case "flat": line(g, [[-10, 2], [10, 2]], OUT, 4.4); break;
      case "none": break;
    }
  });
}

// ---------------- toc
function hairBack(g, C, P) {
  const c = C.hair, s = C.hairStyle, sw = P.hairSwing || 0;
  const fill = lin(g, 0, -260, 0, -90, [[0, lite(c, 0.1)], [0.5, c], [1, shade(c, 0.3)]]);
  if (s === "long") shape(g, `M -90 -200 C -104 -150 ${-102 + sw} -108 ${-78 + sw} -86 Q ${-40 + sw} -74 ${sw} -88 Q ${40 + sw} -74 ${78 + sw} -86 C ${102 + sw} -108 104 -150 90 -200 Z`, fill);
  else if (s === "bob") shape(g, `M -88 -200 C -100 -150 -98 -122 ${-80 + sw} -112 Q -60 -106 -48 -122 L 48 -122 Q 60 -106 ${80 + sw} -112 C 98 -122 100 -150 88 -200 Z`, fill);
  else if (s === "bun") shape(g, circ(sw * 0.3, -268, 30), fill);
  else if (s === "topknot") { shape(g, ell(sw * 0.4, -270, 26, 22), fill); line(g, [[-20, -255], [20, -255]], "#b23a2e", 9); }
  else if (s === "ponytail") shape(g, `M -66 -238 C -130 -244 ${-138 + sw} -160 ${-96 + sw} -108 C ${-104 + sw} -146 -92 -188 -60 -214 Z`, fill);
  else if (s === "buns2") { shape(g, circ(-68, -250, 29), fill); shape(g, circ(68, -250, 29), fill); }
}
function hairFront(g, C, P) {
  const c = C.hair, s = C.hairStyle, hx = (P.hx || 0) * 7;
  if (s === "none") return;
  const fill = lin(g, 0, -262, 0, -190, [[0, lite(c, 0.16)], [0.55, c], [1, shade(c, 0.22)]]);
  let d;
  if (s === "short") d = `M -84 -190 C -100 -282 100 -282 84 -190 C 78 -206 70 -214 62 -214 L ${52 + hx} -232 Q ${40 + hx} -216 ${28 + hx} -214 L ${18 + hx} -234 Q ${4 + hx} -214 ${-14 + hx} -210 L ${-20 + hx} -232 Q ${-36 + hx} -214 ${-52 + hx} -214 Q -72 -212 -84 -190 Z`;
  else if (s === "side" || s === "topknot") d = `M -84 -190 C -102 -284 100 -284 84 -190 C 80 -218 64 -232 ${44 + hx} -234 C ${20 + hx} -210 ${-24 + hx} -200 ${-60 + hx} -206 Q -76 -206 -84 -190 Z`;
  else if (s === "buzz") d = `M -82 -196 C -94 -276 94 -276 82 -196 C 66 -232 -66 -232 -82 -196 Z`;
  else if (s === "bob" || s === "buns2") d = `M -88 -180 C -104 -284 104 -284 88 -180 C 80 -196 76 -212 66 -216 Q ${40 + hx} -200 ${22 + hx} -218 Q ${2 + hx} -200 ${-18 + hx} -218 Q ${-42 + hx} -200 -66 -216 C -76 -212 -82 -196 -88 -180 Z`;
  else if (s === "old") d = `M -82 -196 C -96 -272 96 -272 82 -196 C 74 -228 46 -244 ${6 + hx} -240 C -34 -246 -70 -228 -82 -196 Z`;
  else d = `M -88 -178 C -106 -286 106 -286 88 -178 C 84 -206 70 -222 ${44 + hx} -218 C ${30 + hx} -240 ${8 + hx} -244 ${hx} -238 C ${-10 + hx} -218 ${-40 + hx} -208 -62 -212 C -76 -208 -84 -196 -88 -178 Z`; // long, ponytail, bun
  shape(g, d, fill);
  g.save(); g.clip(new Path2D(d));
  g.strokeStyle = rgba(lite(c, 0.55), 0.42); g.lineWidth = 9; g.lineCap = "round";
  g.beginPath(); g.moveTo(-54, -240); g.quadraticCurveTo(-24, -256, 14, -250); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.moveTo(32, -247); g.quadraticCurveTo(52, -240, 64, -226); g.stroke();
  g.restore();
}

// ---------------- mu va phu kien tren dau
function hat(g, C, P, kind) {
  if (kind === "pot") {
    const m = lin(g, -90, 0, 90, 0, [[0, "#e9eef2"], [0.35, "#b9c3cc"], [0.6, "#8d99a5"], [1, "#6c7783"]]);
    shape(g, "M -86 -226 C -88 -300 -60 -312 0 -312 C 60 -312 88 -300 86 -226 Q 0 -208 -86 -226 Z", m);
    shape(g, "M -96 -228 Q 0 -208 96 -228 Q 100 -214 92 -212 Q 0 -190 -92 -212 Q -100 -214 -96 -228 Z", "#9aa5b0");
    shape(g, rrect(-126, -232, 34, 15, 7), "#3b3f48"); shape(g, rrect(92, -232, 34, 15, 7), "#3b3f48");
    line(g, [[-60, -286], [-66, -238]], "rgba(255,255,255,.75)", 10);
  } else if (kind === "nonla") {
    shape(g, "M -120 -224 Q -34 -292 0 -306 Q 34 -292 120 -224 Q 0 -250 -120 -224 Z", lin(g, -120, 0, 120, 0, [[0, "#fbeec4"], [0.5, "#e8cf8e"], [1, "#b99a5c"]]));
    g.strokeStyle = "rgba(120,90,40,.5)"; g.lineWidth = 2.4;
    for (const k of [0.3, 0.55, 0.8]) { g.beginPath(); g.moveTo(-120 * k, -306 + 82 * k); g.quadraticCurveTo(0, -306 + 66 * k, 120 * k, -306 + 82 * k); g.stroke(); }
  } else if (kind === "rainhood") {
    shape(g, "M -96 -160 C -130 -320 130 -320 96 -160 C 80 -250 -80 -250 -96 -160 Z", C.hatColor || "#e8b93a");
  } else if (kind === "cap") {
    shape(g, "M -82 -214 C -90 -292 90 -292 82 -214 C 50 -232 -50 -232 -82 -214 Z", C.hatColor || "#d9503f");
    shape(g, "M 4 -228 Q 80 -240 118 -212 Q 108 -200 76 -204 Q 40 -214 4 -212 Z", shade(C.hatColor || "#d9503f", 0.25));
    shape(g, circ(0, -274, 7), shade(C.hatColor || "#d9503f", 0.2), OUT, 3);
  } else if (kind === "crown") {
    shape(g, "M -44 -252 L -52 -300 L -24 -276 L 0 -312 L 24 -276 L 52 -300 L 44 -252 Z", "#ffd23f");
  }
}

function headDraw(g, C, P) {
  const skin = C.skin, hx = P.hx || 0, hy = P.hy || 0, fx = hx * 17, fy = hy * 10;
  // tai
  const ears = (side) => { shape(g, ell(side * 80 - hx * 6, -184, 12, 15), shade(skin, 0.05), OUT, 4); line(g, [[side * 80 - hx * 6, -190], [side * 83 - hx * 6, -182]], rgba("#a3553f", 0.6), 3); };
  if (hx < 0.55) ears(-1);
  if (hx > -0.55) ears(1);
  const facep = new Path2D("M -80 -190 C -80 -264 80 -264 80 -190 C 80 -142 44 -113 0 -113 C -44 -113 -80 -142 -80 -190 Z");
  g.fillStyle = rad(g, -26 + fx * 0.3, -214, 8, 130, [[0, lite(skin, 0.28)], [0.45, skin], [1, mix(skin, "#d2735a", 0.34)]]); g.fill(facep);
  g.save(); g.clip(facep);
  // bong toc do len tran va bong cam phia phai
  g.fillStyle = rgba("#a2483c", 0.16); g.fill(ell(fx * 0.4, -238, 96, 30));
  g.fillStyle = rgba("#a2483c", 0.13); g.beginPath(); g.arc(0, -186, 110, -0.3, Math.PI * 0.72); g.arc(-22, -200, 100, Math.PI * 0.72, -0.3, true); g.fill();
  g.restore();
  g.strokeStyle = OUT; g.lineWidth = 4.8; g.stroke(facep);
  // ma hong
  const bl = P.blush === undefined ? (C.blush === undefined ? 0.55 : C.blush) : P.blush;
  for (const sd of [-1, 1]) {
    const bx = sd * 53 + fx, by = -158 + fy;
    g.fillStyle = rad(g, bx, by, 0, 19, [[0, rgba("#ff6f7d", bl)], [0.6, rgba("#ff6f7d", bl * 0.7)], [1, rgba("#ff6f7d", 0)]]); g.fill(ell(bx, by, 19, 12));
    if (bl > 0.7) for (let i = -1; i <= 1; i++) line(g, [[bx + i * 7 + 3, by - 4], [bx + i * 7 - 2, by + 4]], rgba("#d94a5a", 0.8), 2.4);
  }
  // mat
  const blink = !P.noBlink && ["open", "wide", "sad", "tear"].includes(P.eyes || "open") && ((P.t || 0) + (C.blinkPhase || 0)) % 3.4 > 3.28;
  const E = { ...P, eyes: blink ? "closed" : P.eyes, male: C.male };
  eye(g, -31 + fx, -184 + fy, -1, E, hx > 0 ? 1 - hx * 0.22 : 1);
  eye(g, 31 + fx, -184 + fy, 1, E, hx < 0 ? 1 + hx * 0.22 : 1);
  // may: [dy, goc trai, goc phai]
  const [bdy, bal, bar] = P.brows || [0, 0, 0], brc = shade(C.hair, 0.15);
  for (const [sd, a] of [[-1, bal], [1, bar]]) at(g, sd * 31 + fx, -212 + fy + bdy - (P.eyes === "wide" ? 7 : 0), (a * Math.PI) / 180, 1, 1, () => { g.strokeStyle = brc; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(-13, 1); g.quadraticCurveTo(0, -6, 13, 1); g.stroke(); });
  // mui
  g.strokeStyle = rgba("#8a3f30", 0.75); g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(fx * 1.15 - 3, -167 + fy); g.quadraticCurveTo(fx * 1.15, -163 + fy, fx * 1.15 + 3, -167 + fy); g.stroke();
  if (C.wrinkle) for (const sd of [-1, 1]) { line(g, [[sd * 50 + fx, -190 + fy], [sd * 62 + fx, -194 + fy]], rgba(OUT, 0.45), 2.6); line(g, [[sd * 49 + fx, -181 + fy], [sd * 61 + fx, -178 + fy]], rgba(OUT, 0.45), 2.6); line(g, [[sd * 22 + fx, -164 + fy], [sd * 29 + fx, -142 + fy]], rgba(OUT, 0.28), 2.6); }
  mouth(g, fx, -143 + fy, P);
  if (C.stubble) { g.fillStyle = rgba("#4a3a36", 0.35); for (let i = 0; i < 70; i++) { const a = 0.18 * Math.PI + 0.64 * Math.PI * hash(i), r = 50 + 18 * hash(i + 3); const X = Math.cos(a) * r * 1.05 + fx, Y = -176 + Math.sin(a) * r * 0.9 + fy; if (Math.abs(X - fx) > 24 || Y > -130 + fy) g.fill(circ(X, Y, 1.6)); } }
  if (C.mustache) shape(g, `M ${fx - 20} -150 Q ${fx - 10} -160 ${fx} -155 Q ${fx + 10} -160 ${fx + 20} -150 Q ${fx + 9} -151 ${fx} -149 Q ${fx - 9} -151 ${fx - 20} -150 Z`, shade(C.hair, 0.1), OUT, 2.4);
  if (P.sweat) { const u = ((P.t || 0) * 0.9) % 1; at(g, 74, -234 + u * 20, 0, 1, 1, () => shape(g, "M 0 -18 C 8 -4 14 3 14 10 C 14 20 -14 20 -14 10 C -14 3 -8 -4 0 -18 Z", "#bfe8ff", "#3f7fb5", 3)); }
  if ((C.extras || []).includes("glasses")) { g.strokeStyle = OUT; g.lineWidth = 4.2; for (const sd of [-1, 1]) { g.fillStyle = "rgba(220,240,255,.16)"; g.fill(circ(sd * 32 + fx, -184 + fy, 24)); g.stroke(circ(sd * 32 + fx, -184 + fy, 24)); } line(g, [[-9 + fx, -188 + fy], [9 + fx, -188 + fy]], OUT, 4); }
  hairFront(g, C, P);
  const h = P.hat === undefined ? C.hat : P.hat;
  if (h) { if (h === "pot" && P.potK) at(g, 0, -232, 0, P.potK, P.potK, () => { g.translate(0, 232); hat(g, C, P, h); }); else hat(g, C, P, h); }
  if (P.overHead) P.overHead(g, fx, fy);
}

// ---------------- than, chan
function torsoPath(C) {
  if (C.top === "dress") return new Path2D("M -52 -40 Q -42 -88 -34 -121 Q 0 -132 34 -121 Q 42 -88 52 -40 Q 0 -28 -52 -40 Z");
  if (C.top === "tunic") return new Path2D("M -44 -34 Q -46 -90 -35 -121 Q 0 -132 35 -121 Q 46 -90 44 -34 Q 0 -24 -44 -34 Z");
  return new Path2D("M -39 -50 Q -43 -90 -35 -121 Q 0 -132 35 -121 Q 43 -90 39 -50 Q 0 -41 -39 -50 Z");
}
function torso(g, C, P) {
  const tc = C.topColor, p = torsoPath(C);
  g.fillStyle = lin(g, -44, 0, 44, 0, [[0, lite(tc, 0.18)], [0.4, tc], [1, shade(tc, 0.32)]]); g.fill(p);
  g.save(); g.clip(p);
  g.fillStyle = "rgba(50,10,40,.22)"; g.fill(ell(4, -118, 40, 13)); // bong cam
  if (C.pattern === "dots") { g.fillStyle = lite(tc, 0.55); for (let i = 0; i < 24; i++) g.fill(circ(-40 + (i % 5) * 20 + (i % 2) * 8, -116 + Math.floor(i / 5) * 18, 3.6)); }
  if (C.pattern === "stripes") { g.strokeStyle = rgba(lite(tc, 0.6), 0.7); g.lineWidth = 5; for (let x = -36; x <= 36; x += 18) { g.beginPath(); g.moveTo(x, -130); g.lineTo(x * 1.12, -30); g.stroke(); } }
  if (C.pattern === "wet") { g.fillStyle = "rgba(20,30,60,.22)"; g.fillRect(-50, -90, 100, 60); }
  g.restore();
  g.strokeStyle = OUT; g.lineWidth = 4.6; g.lineJoin = "round"; g.stroke(p);
  const col = C.top;
  if (col === "shirt" || col === "jacket") { shape(g, "M -17 -127 L -3 -108 L 0 -118 L 3 -108 L 17 -127 Z", "#fff8ef", OUT, 3.2); line(g, [[0, -106], [0, -54]], rgba(OUT, 0.6), 2.6); for (const y of [-96, -78, -62]) { g.fillStyle = "#fff8ef"; g.fill(circ(5, y, 2.6)); } }
  else if (col === "tee" || col === "dress") { g.strokeStyle = OUT; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-17, -126); g.quadraticCurveTo(0, -108, 17, -126); g.stroke(); }
  else if (col === "tunic") { line(g, [[-16, -127], [12, -80]], OUT, 3.4); line(g, [[-39, -66], [39, -66]], "#8a3a2a", 12); line(g, [[10, -66], [16, -40]], "#8a3a2a", 8); }
  else if (col === "baba") { line(g, [[0, -122], [0, -46]], OUT, 3); line(g, [[-14, -126], [0, -112], [14, -126]], OUT, 3.4); for (const y of [-104, -88, -72, -58]) shape(g, circ(0, y, 3.2), "#f4e6c8", OUT, 1.6); }
  if (col === "dress") line(g, [[-36, -94], [0, -87], [36, -94]], shade(tc, 0.25), 5);
  if (C.extras && C.extras.includes("apron")) shape(g, "M -22 -104 H 22 L 32 -44 Q 0 -34 -32 -44 Z", "#fff3df", OUT, 3.4);
  if (C.extras && C.extras.includes("tie")) shape(g, "M -6 -108 L 6 -108 L 9 -66 L 0 -58 L -9 -66 Z", "#c0392b", OUT, 3);
}

// ---------------- ve ca nhan vat
function chibiRaw(g, C, P) {
  const k = C.k || 1, hk = C.headK || k, skin = C.skin;
  const hipY = -52 * k;
  const br = 1 + 0.012 * Math.sin((P.t || 0) * 2.7 + (C.blinkPhase || 0)) + (P.squash || 0);
  const fl = P.fl || [-15, -6], fr = P.fr || [15, -6];
  const hl = P.hl || [-14, 50], hr = P.hr || [14, 50];
  g.save();
  if (P.rot) { g.translate(0, hipY); g.rotate(P.rot); g.translate(0, -hipY); }
  const bob = P.bob || 0, sitDrop = P.sit ? 30 * k : 0;
  const lower = () => { // chan + giay (khong nghieng theo than)
    const legW = C.bottom === "wide" ? 26 : 19;
    const bare = C.bottom === "shorts" || C.top === "dress";
    for (const [sx, f, sd] of [[-15, fl, -1], [15, fr, 1]]) {
      const hx = sx * k, hy = hipY - bob + sitDrop + 4;
      const bend = P.sit ? sd * -22 : (sd < 0 ? P.kl || 0 : P.kr || 0);
      const col = bare ? skin : C.bottomColor;
      limb(g, hx, hy, f[0], f[1] - 4, bend, legW * k, col, C.bottom === "shorts" ? { split: 0.55, splitColor: C.bottomColor } : {});
      const fa = (sd < 0 ? P.fla : P.fra) || 0;
      at(g, f[0], f[1], fa, 1, 1, () => { shape(g, ell(5 * k, -2, 18 * k, 10 * k), lin(g, 0, -12 * k, 0, 8 * k, [[0, lite(C.shoes, 0.25)], [1, shade(C.shoes, 0.2)]]), OUT, 4.4); g.fillStyle = "rgba(255,255,255,.4)"; g.fill(ell(8 * k, -6 * k, 6 * k, 2.6 * k, -0.2)); });
    }
  };
  const upper = (fn) => { g.save(); g.translate(0, hipY - bob + sitDrop); g.rotate(P.lean || 0); g.scale(1, br); g.translate(0, -hipY); fn(); g.restore(); };
  const arm = (side) => {
    const sx = (side === "L" ? -33 : 33) * k, sy = -112 * k, H = side === "L" ? hl : hr, bend = (side === "L" ? P.bl : P.br) ?? (side === "L" ? 8 : -8);
    const hx = sx + H[0] * k, hy = sy + H[1] * k;
    const long = C.sleeve !== "short";
    const ang = limb(g, sx, sy, hx, hy, bend * k, 17.5 * k, long ? C.topColor : skin, long ? {} : { split: 0.45, splitColor: C.topColor });
    const prop = side === "L" ? P.propL : P.propR, kind = side === "L" ? P.handL : P.handR;
    if (prop && P.propBack !== side) prop(g, hx, hy, ang);
    hand(g, hx, hy, ang, skin, kind);
  };
  const head = () => {
    g.save();
    g.translate(0, -118 * k + (P.headY || 0)); g.rotate(P.headRot || 0); g.scale(hk, hk); g.translate(0, 118);
    headDraw(g, C, P);
    g.restore();
  };
  // tay nao nam sau than
  const behind = P.armBack || (P.flipDraw ? "R" : null);
  upper(() => { g.save(); g.translate(0, -118 * k + (P.headY || 0)); g.rotate(P.headRot || 0); g.scale(hk, hk); g.translate(0, 118); hairBack(g, C, P); g.restore(); if (P.behind) P.behind(g); if (behind === "L" || behind === "both") arm("L"); if (behind === "R" || behind === "both") arm("R"); });
  if (!P.noLegs) lower();
  upper(() => {
    torso(g, C, P);
    if (P.onTorso) P.onTorso(g);
    if (!P.armsOver) { head(); }
    if (behind !== "L" && behind !== "both") arm("L");
    if (behind !== "R" && behind !== "both") arm("R");
    if (P.armsOver) head();
    if (P.frontProp) P.frontProp(g);
  });
  g.restore();
}

// ---------------- anh sang: ve vao lop dem, phu mau moi truong + vien sang, roi dan len khung
let _B = null, _T = null;
function lit(g, box, light, draw) {
  if (!_B) { _B = mkCanvas(W, H); _T = mkCanvas(W, H); }
  const M = g.getTransform();
  const pts = [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].map(([x, y]) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]);
  const x0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[1]))));
  const x1 = Math.min(W, Math.ceil(Math.max(...pts.map((p) => p[0])))), y1 = Math.min(H, Math.ceil(Math.max(...pts.map((p) => p[1]))));
  if (x1 <= x0 || y1 <= y0) return;
  const w = x1 - x0, h = y1 - y0, b = _B.getContext("2d");
  b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(x0, y0, w, h);
  b.save(); b.beginPath(); b.rect(x0, y0, w, h); b.clip(); b.setTransform(M); draw(b); b.restore();
  if (light) {
    b.save(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = "source-atop";
    if (light.grad) { const [c0, c1] = light.grad; b.fillStyle = lin(b, 0, y0, 0, y1, [[0, c0], [1, c1]]); b.fillRect(x0, y0, w, h); }
    if (light.amb) { b.fillStyle = light.amb; b.fillRect(x0, y0, w, h); }
    b.restore();
    if (light.rim) {
      const t = _T.getContext("2d"), sc = Math.hypot(M.a, M.b), [dx, dy] = light.dir || [-1, -0.8], off = (light.width || 5) * sc;
      t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = "source-over"; t.clearRect(x0, y0, w, h);
      t.drawImage(_B, x0, y0, w, h, x0, y0, w, h);
      t.globalCompositeOperation = "destination-out"; t.drawImage(_B, x0, y0, w, h, x0 - dx * off, y0 - dy * off, w, h);
      t.globalCompositeOperation = "source-in"; t.fillStyle = light.rim; t.fillRect(x0, y0, w, h);
      b.save(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = "source-atop"; b.drawImage(_T, x0, y0, w, h, x0, y0, w, h); b.restore();
    }
  }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(_B, x0, y0, w, h, x0, y0, w, h); g.restore();
}

function contactShadow(g, x, y, rx, a = 0.34) {
  g.fillStyle = rad(g, x, y, 0, rx, [[0, `rgba(25,8,30,${a})`], [0.55, `rgba(25,8,30,${a * 0.6})`], [1, "rgba(25,8,30,0)"]]);
  g.save(); g.translate(x, y); g.scale(1, 0.2); g.translate(-x, -y); g.fill(circ(x, y, rx)); g.restore();
}

// ve nhan vat tai (x, y) voi co s, huong flip (+1 / -1)
function chibi(g, C, P) {
  const s = P.s || 1, f = P.flip || 1;
  if (P.shadow !== false) contactShadow(g, P.x, (P.ground === undefined ? P.y : P.ground), (P.shadowW || 95) * s * (C.k || 1), P.shadowA || 0.34);
  const R = 380 * s;
  lit(g, [P.x - R, P.y - R * 1.35, P.x + R, P.y + R * 0.6], P.light, (b) => {
    b.translate(P.x, P.y); b.scale(s * f, s); if (P.tilt) b.rotate(P.tilt);
    chibiRaw(b, C, P);
  });
}

// dang di/chay: phase tang theo quang duong
function walkPose(ph, run = false) {
  const a = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2), st = run ? 34 : 22, lift = run ? 30 : 14;
  return {
    fl: [-13 + a * st, -6 - Math.max(0, c) * lift], fr: [13 - a * st, -6 - Math.max(0, -c) * lift],
    hl: [-10 - a * (run ? 34 : 18), run ? 26 : 46], hr: [10 + a * (run ? 34 : 18), run ? 26 : 46], bl: run ? 22 : 8, br: run ? -22 : -8,
    bob: Math.abs(c) * (run ? 12 : 7), lean: run ? 0.14 : 0.03, hairSwing: a * 8,
  };
}
