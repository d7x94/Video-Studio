// common.js: anh sang va do vat dung chung cho cac video
"use strict";
const LT = {
  warm: { amb: "rgba(255,150,60,.10)", rim: "rgba(255,224,160,.85)", dir: [-0.4, -1], width: 4.5 },
  day: { amb: "rgba(255,200,140,.05)", rim: "rgba(255,246,220,.8)", dir: [-0.7, -0.8], width: 4 },
  night: { amb: "rgba(50,70,160,.18)", rim: "rgba(170,215,255,.85)", dir: [1, -0.6], width: 5 },
  rain: { amb: "rgba(30,60,120,.26)", rim: "rgba(190,225,255,.9)", dir: [-0.6, -1], width: 5 },
  dim: { amb: "rgba(30,20,60,.38)", rim: "rgba(255,200,120,.9)", dir: [1, -0.4], width: 5 },
  moon: { amb: "rgba(40,100,150,.16)", rim: "rgba(215,240,255,.9)", dir: [0.6, -1], width: 5 },
};
// to / bat nhin hoi tu tren; (x, y) = tam mieng, w = nua be ngang
function bowl(g, x, y, w, o = {}) {
  const t = o.t || 0, col = o.col || "#f7f3ea", band = o.band || "#3f6fb5", h = w * (o.deep || 0.78);
  contactShadow(g, x, y + h + w * 0.04, w * 1.15, 0.35);
  const body = new Path2D(`M ${x - w} ${y} C ${x - w} ${y + h * 0.75} ${x - w * 0.5} ${y + h} ${x} ${y + h} C ${x + w * 0.5} ${y + h} ${x + w} ${y + h * 0.75} ${x + w} ${y} Z`);
  shape(g, body, lin(g, x - w, 0, x + w, 0, [[0, col], [0.55, shade(col, 0.06)], [1, shade(col, 0.25)]]), null);
  g.save(); g.clip(body); g.fillStyle = band; g.fillRect(x - w, y + h * 0.34, w * 2, h * 0.13); g.fillStyle = rgba("#ffffff", 0.5); g.fill(ell(x - w * 0.55, y + h * 0.55, w * 0.1, h * 0.24, 0.4)); g.restore();
  shape(g, body, null, OUT, 6);
  shape(g, ell(x, y, w, w * 0.3), shade(col, 0.04), OUT, 6);
  const inner = ell(x, y + w * 0.02, w * 0.9, w * 0.25);
  g.save(); g.clip(inner);
  const c = o.content || "empty";
  g.fillStyle = c === "noodle" ? "#d98a2b" : c === "pho" ? "#c98a3c" : c === "rice" ? "#e9e4da" : "#d9d2c4"; g.fill(inner);
  if (c === "noodle" || c === "pho") {
    const R = rng(o.seed || 4); g.lineCap = "round";
    for (let i = 0; i < 34; i++) { const xx = x - w * 0.8 + R() * w * 1.6, yy = y - w * 0.16 + R() * w * 0.34; g.strokeStyle = c === "pho" ? (i % 3 ? "#fbf5e4" : "#e9dcc0") : (i % 3 ? "#ffe58a" : "#f2c34e"); g.lineWidth = w * (c === "pho" ? 0.055 : 0.038); g.beginPath(); g.moveTo(xx - w * 0.16, yy); g.bezierCurveTo(xx - w * 0.05, yy - w * 0.12, xx + w * 0.05, yy + w * 0.12, xx + w * 0.18, yy - w * 0.02); g.stroke(); }
    if (o.egg) { shape(g, ell(x + w * 0.2, y - w * 0.02, w * 0.3, w * 0.15, -0.1), "#fffdf5", rgba(OUT, 0.5), 3); shape(g, ell(x + w * 0.22, y - w * 0.04, w * 0.12, w * 0.085), "#ffb21e", rgba(OUT, 0.6), 3); g.fillStyle = "rgba(255,255,255,.8)"; g.fill(ell(x + w * 0.18, y - w * 0.065, w * 0.035, w * 0.02)); }
    if (c === "pho") for (let i = 0; i < 5; i++) shape(g, ell(x - w * 0.45 + i * w * 0.16, y - w * 0.04 + (i % 2) * w * 0.07, w * 0.16, w * 0.075, 0.3 - i * 0.2), "#a8584a", rgba(OUT, 0.5), 3);
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 4 ? "#4c9a3f" : "#7cc25a"; g.fill(circ(x - w * 0.7 + R() * w * 1.4, y - w * 0.15 + R() * w * 0.3, w * 0.022)); }
  } else if (c === "rice") {
    const R = rng(o.seed || 9);
    shape(g, ell(x, y + w * 0.02, w * 0.8, w * 0.22), "#f7f4ee", null);
    for (let i = 0; i < 110; i++) { g.fillStyle = i % 3 ? "#ffffff" : "#d8d2c6"; g.fill(ell(x - w * 0.75 + R() * w * 1.5, y - w * 0.16 + R() * w * 0.32, w * 0.035, w * 0.016, R() * 3)); }
  }
  g.restore();
  g.strokeStyle = OUT; g.lineWidth = 4; g.stroke(inner);
  if (o.steam) FX.steam(g, t, x, y - w * 0.15, w / 130, o.steam);
}
function chopsticks(g, x, y, len, ang) { for (const d of [-9, 9]) at(g, x, y + d, ang + d * 0.004, 1, 1, () => { shape(g, poly([[0, -6], [len, -3.5], [len, 3.5], [0, 6]]), "#b9804a", OUT, 3.5); g.fillStyle = "#c0392b"; g.fillRect(4, -5, len * 0.14, 10); }); }
// mat ban go nhin tu phia truoc: mat ban (y0..y1) + mep
function tableTop(g, y, o = {}) {
  const c = o.col || "#b9774a";
  const top = new Path2D(`M ${o.x0 ?? 40} ${y} L ${o.x1 ?? 1040} ${y} L ${(o.x1 ?? 1040) + 90} ${y + 250} L ${(o.x0 ?? 40) - 90} ${y + 250} Z`);
  shape(g, top, lin(g, 0, y, 0, y + 250, [[0, shade(c, 0.1)], [1, lite(c, 0.12)]]), OUT, 7);
  g.save(); g.clip(top); g.strokeStyle = rgba(shade(c, 0.45), 0.45); g.lineWidth = 4; const R = rng(8);
  for (let i = 0; i < 26; i++) { const yy = y + 12 + R() * 230, xx = -80 + R() * 1150, l = 90 + R() * 260; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + l / 2, yy + (R() - 0.5) * 16, xx + l, yy + (R() - 0.5) * 8); g.stroke(); }
  g.restore();
  shape(g, rrect((o.x0 ?? 40) - 100, y + 244, (o.x1 ?? 1040) - (o.x0 ?? 40) + 200, 66, 14), shade(c, 0.18), OUT, 7);
  g.fillStyle = shade(c, 0.45); g.fillRect((o.x0 ?? 40) - 60, y + 312, (o.x1 ?? 1040) - (o.x0 ?? 40) + 120, 700);
  g.fillStyle = "rgba(20,8,20,.4)"; g.fillRect((o.x0 ?? 40) - 60, y + 312, (o.x1 ?? 1040) - (o.x0 ?? 40) + 120, 60);
}
function bulb(g, x, y, t, a = 1) {
  const sw = Math.sin(t * 1.3) * 0.035;
  at(g, x, -500, sw, 1, 1, () => {
    line(g, [[0, 0], [0, y + 500]], "#1c1220", 8);
    shape(g, `M -86 ${y + 560} Q -74 ${y + 490} 0 ${y + 484} Q 74 ${y + 490} 86 ${y + 560} Z`, "#3d5a54", OUT, 6);
    shape(g, ell(0, y + 578, 34, 30), "#fff3b8", OUT, 5);
    glow(g, 0, y + 582, 430, "#ffcf6a", 0.5 * a);
    glow(g, 0, y + 580, 110, "#fff1c0", 0.8 * a);
  });
}
function heartPath(x, y, r) { return new Path2D(`M ${x} ${y + r * 0.8} C ${x - r * 1.5} ${y - r * 0.2} ${x - r * 0.7} ${y - r * 1.2} ${x} ${y - r * 0.4} C ${x + r * 0.7} ${y - r * 1.2} ${x + r * 1.5} ${y - r * 0.2} ${x} ${y + r * 0.8} Z`); }
// bong noi (khong chu trung phu de): (x,y) tam, duoi chi ve (tx,ty)
function bubble(g, x, y, w, h, tx, ty, a = 1) {
  g.save(); g.globalAlpha = a;
  const p = new Path2D(); p.roundRect(x - w / 2, y - h / 2, w, h, Math.min(w, h) * 0.42);
  const tail = poly([[x - 30, y + h / 2 - 8], [tx, ty], [x + 40, y + h / 2 - 8]]);
  shape(g, tail, "#fffdf7", OUT, 8); shape(g, p, "#fffdf7", OUT, 8); g.fillStyle = "#fffdf7"; g.fill(poly([[x - 26, y + h / 2 - 10], [x + 36, y + h / 2 - 10], [x + 8, y + h / 2 + 6]]));
  g.restore();
}
