// venet.js: canh "ve net" (whiteboard animation net that) cho HyperFrames.
// Moi canh la mot to giay: but ve tung net mot (duong thang, vong tron, tia sang, net gach cheo, chu viet ra),
// ban tay cam but chay theo dau net. Khong can anh: moi thu la net SVG do studio tu ve bang code,
// nen ap dung duoc cho moi chu de.
//
// Tat dinh: moi thu chi phu thuoc t; khong Math.random, khong Date.now (do nhieu dung hat giong).
// API (xem references/ve-net.md):
//   const V = VN.createStage(svg, { width, height, duration });
//   const S = V.scene("s01", { start: T.s01, space: V.pick([1000, 1000], [1600, 1000]) });
//   S.text("Vi sao co ngay dem?", 500, 80, { size: 64, anchor: "middle" });
//   S.sun(300, 320, 70, { color: "orange" });
//   ... trong render(t): V.render(t);
// Toa do trong canh la "khong gian thiet ke" (mac dinh 1000 x 1000), tu co vao vung an toan cua khung hinh.
//   S.write(...) viet chu bang tung net chu that (bo net trong venet-chu.js, tieng Viet day du dau); S.text(...) la chu
//   hien dan tu trai sang phai bang font cua template.

import CHU from "./venet-chu.js";

const NS = "http://www.w3.org/2000/svg";

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

// So gia ngau nhien co hat giong (mulberry32): cung seed thi cung net ve moi lan render
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const f1 = (v) => (Math.round(v * 10) / 10).toString();

// Nhip but: deu (mac dinh, nhu cu), nhe, manh = cham o dau net, nhanh o giua, cham o cuoi net.
// pace(a, u) = (1-a)*u + a*smoothstep(u): don dieu, dao ham o hai dau la (1-a) > 0 nen but khong bao gio dung han.
const NHIP = { deu: 0, nhe: 0.5, manh: 0.85 };
const pace = (a, u) => { const x = clamp(u, 0, 1); return (1 - a) * x + a * x * x * (3 - 2 * x); };

// Bang mau but: ten ngan hoac ma CSS bat ky
export const COLORS = {
  ink: "#2a2320", red: "#c8432b", orange: "#e8912d", blue: "#2f6fa8",
  green: "#3f8f5a", yellow: "#f4c542", gray: "#8a847c", pink: "#d9667f", mark: "#ffe27a",
};
const col = (c) => COLORS[c] || c || COLORS.ink;

// ---------------------------------------------------------------- hinh phang cho net gach cheo
// Da giac loi (convex): hatch() chi dung duoc voi da giac loi.
export const poly = {
  // part: "bottom" | "top" | "left" | "right" de lay nua hinh tron
  circle(cx, cy, r, part) {
    const arc = { bottom: [0, Math.PI], top: [Math.PI, 2 * Math.PI], left: [Math.PI / 2, 1.5 * Math.PI], right: [-Math.PI / 2, Math.PI / 2] }[part];
    const full = !arc;
    const a0 = full ? 0 : arc[0], a1 = full ? 2 * Math.PI : arc[1];
    const steps = full ? 64 : 32;
    const pts = [];
    for (let i = 0; i < (full ? steps : steps + 1); i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return pts;
  },
  ellipse(cx, cy, rx, ry) {
    return Array.from({ length: 64 }, (_, i) => {
      const a = (i / 64) * 2 * Math.PI;
      return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    });
  },
  rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; },
};

// Net gach cheo phu da giac loi: cac net song song, ve lan luot (net le di len, net chan di xuong), hoi lech de giong tay ve
function hatchPath(pts, deg, gap, rand, inset) {
  const th = (deg * Math.PI) / 180;
  const d = [Math.cos(th), -Math.sin(th)];
  const n = [Math.sin(th), Math.cos(th)];
  const dot = (p, v) => p[0] * v[0] + p[1] * v[1];
  let smin = Infinity, smax = -Infinity;
  for (const p of pts) { const s = dot(p, n); smin = Math.min(smin, s); smax = Math.max(smax, s); }
  const segs = [];
  let flip = false;
  for (let s = smin + gap * 0.5; s < smax; s += gap) {
    const ts = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const sa = dot(a, n) - s, sb = dot(b, n) - s;
      if ((sa < 0 && sb >= 0) || (sb < 0 && sa >= 0)) {
        const u = sa / (sa - sb);
        ts.push(dot([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], d));
      }
    }
    if (ts.length < 2) continue;
    const t0 = Math.min(...ts) + inset, t1 = Math.max(...ts) - inset;
    if (t1 <= t0) continue;
    const j = () => (rand() - 0.5) * gap * 0.16;
    const P = (t) => [n[0] * s + d[0] * t + j(), n[1] * s + d[1] * t + j()];
    const a = P(t0), b = P(t1);
    segs.push(flip ? [b, a] : [a, b]);
    flip = !flip;
  }
  return segs.map((sg) => `M${f1(sg[0][0])} ${f1(sg[0][1])} L${f1(sg[1][0])} ${f1(sg[1][1])}`).join(" ");
}

// ---------------------------------------------------------------- ban tay cam but (ban chi tiet)
// Goc toa do = dau ngoi but; tay nam phia duoi ben phai. Ve bang path to mau gradient, vien nau mem (khong filter).
const SKIN = "#f0c4a0", SKIN_D = "#d49a76", SKIN_L = "#f8dcc2", LINE = "#9a6446", INK = "#3b2620";
function limbD(pts, ws) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
    const h = ws[i] / 2;
    L.push([p[0] - ty * h, p[1] + tx * h]); R.push([p[0] + ty * h, p[1] - tx * h]);
  }
  const k = pts.length - 1, q = pts[k], r = pts[k - 1];
  let dx = q[0] - r[0], dy = q[1] - r[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
  const c = ws[k] * 0.62, f = (v) => v.toFixed(1);
  let d = "M" + L.map((v) => f(v[0]) + " " + f(v[1])).join(" L");
  d += ` C${f(L[k][0] + dx * c)} ${f(L[k][1] + dy * c)} ${f(R[k][0] + dx * c)} ${f(R[k][1] + dy * c)} ${f(R[k][0])} ${f(R[k][1])}`;
  d += " L" + R.slice().reverse().map((v) => f(v[0]) + " " + f(v[1])).join(" L") + " Z";
  return d;
}
let HAND_N = 0;
function drawHand(g, shadow) {
  const id = "vh" + (HAND_N++);
  if (!shadow) {
    const df = el("defs", {}, g);
    const lg = (gid, x1, y1, x2, y2, stops) => { const gr = el("linearGradient", { id: gid, gradientUnits: "userSpaceOnUse", x1, y1, x2, y2 }, df); stops.forEach(([o, c]) => el("stop", { offset: o, "stop-color": c }, gr)); };
    lg(id + "s", 120, 100, 340, 330, [[0, SKIN_L], [0.55, SKIN], [1, SKIN_D]]);
    lg(id + "f", 40, 40, 200, 220, [[0, SKIN_L], [1, SKIN]]);
    lg(id + "c", 300, 200, 560, 560, [[0, "#6f8fae"], [1, "#4a6684"]]);
    lg(id + "p", 0, 30, 30, 10, [[0, "#3f5c7c"], [0.5, "#7f9fc0"], [1, "#3f5c7c"]]);
  }
  const fillOf = (k) => (shadow ? INK : `url(#${id}${k})`);
  const ln = shadow ? {} : { stroke: LINE, "stroke-width": 3, "stroke-linejoin": "round" };
  const P = (d, fill, extra) => el("path", Object.assign({ d, fill }, ln, extra || {}), g);
  // tay ao va co tay ao
  P("M318 180 L660 410 L540 610 L262 352 Z", fillOf("c"), shadow ? {} : { stroke: "#34495f" });
  if (!shadow) {
    P("M318 180 L366 212 L298 384 L262 352 Z", "#e9e5dc", { stroke: "#8a8478" });
    el("path", { d: "M420 300 C450 360 470 420 470 480 M500 330 C520 380 540 430 545 470", fill: "none", stroke: "#3d5672", "stroke-width": 3, opacity: 0.6 }, g);
  }
  // ngon giua, ap uap, ut co lai ben duoi
  P(limbD([[232, 226], [198, 246], [172, 258]], [38, 34, 30]), fillOf("f"));
  P(limbD([[258, 258], [228, 278], [206, 290]], [34, 30, 26]), fillOf("f"));
  P(limbD([[284, 288], [262, 306], [246, 316]], [28, 24, 20]), fillOf("f"));
  // ngon cai
  P(limbD([[200, 236], [168, 210], [122, 168], [86, 130], [54, 100]], [50, 46, 38, 32, 26]), fillOf("f"));
  if (!shadow) {
    el("ellipse", { cx: 62, cy: 108, rx: 9, ry: 6, transform: "rotate(42 62 108)", fill: "#f7dcc8", stroke: "#c99075", "stroke-width": 2 }, g);
    el("path", { d: "M96 150 C104 138 116 134 126 138", fill: "none", stroke: SKIN_D, "stroke-width": 2.5, "stroke-linecap": "round" }, g);
  }
  // but
  P("M0 0 L21.5 17.2 L6.3 26.8 Z", shadow ? INK : "#e8dcc4", shadow ? {} : { stroke: INK, "stroke-width": 2.5 });
  if (!shadow) el("path", { d: "M0 0 L7 5.6 L2 8.8 Z", fill: INK }, g);
  P("M21.5 17.2 L150 222 L134.8 231.6 L6.3 26.8 Z", shadow ? INK : "#4f6d8f", shadow ? {} : { stroke: "#2c3f55", "stroke-width": 2.5 });
  if (!shadow) el("path", { d: "M16 21 L143 224", stroke: "#9cb6d1", "stroke-width": 4, "stroke-linecap": "round", opacity: 0.8 }, g);
  // ngon tro nam tren but
  P(limbD([[215, 158], [188, 140], [128, 108], [76, 74], [40, 46]], [40, 38, 33, 29, 25]), fillOf("f"));
  if (!shadow) {
    el("ellipse", { cx: 46, cy: 50, rx: 10, ry: 7, transform: "rotate(36 46 50)", fill: "#f7dcc8", stroke: "#c99075", "stroke-width": 2 }, g);
    el("path", { d: "M92 72 C96 86 100 92 106 96 M140 100 C144 114 148 120 154 124", fill: "none", stroke: SKIN_D, "stroke-width": 2.5, "stroke-linecap": "round" }, g);
  }
  // mu ban tay
  el("path", { d: "M160 124 C202 102 258 122 302 164 C334 194 356 226 366 258 L334 344 C292 340 240 320 200 290 C166 262 142 230 140 190 C140 160 146 134 160 124 Z", fill: fillOf("s") }, g);
  if (!shadow) el("path", { d: "M223 118 C250 124 278 141 302 164 C334 194 356 226 366 258 M334 344 C292 340 250 324 214 300", fill: "none", stroke: LINE, "stroke-width": 3, "stroke-linecap": "round" }, g);
  if (!shadow) {
    el("path", { d: "M214 166 C232 178 244 192 252 206", fill: "none", stroke: SKIN_D, "stroke-width": 2.5, opacity: 0.5, "stroke-linecap": "round" }, g);
    [[190, 138], [238, 196], [262, 230], [284, 262]].forEach(([x, y]) => el("ellipse", { cx: x, cy: y, rx: 11, ry: 6, transform: `rotate(-35 ${x} ${y})`, fill: SKIN_L, opacity: 0.7 }, g));
  }
}

// ---------------------------------------------------------------- san khau
const SPEED = 900;        // toc do but tu nhien: don vi thiet ke tren giay
const T_IN = 0.5;         // thoi gian ban tay tu ngoai khung vao net dau
const T_MOVE = 0.14;      // thoi gian nhac but di chuyen giua hai net
const T_OUT = 0.5;        // thoi gian ban tay roi khung sau net cuoi
const T_CAM = 0.8;        // thoi gian camera truot sang canh noi tiep tren cung mot bang
const D_JOIN = 0.5;       // giay cho truoc net dau cua canh noi tiep (camera dang truot)
// Cac kieu cu dong co san cua S.dong: (u giay, k do lon 0..1 tang em trong 0,3 giay dau, o tuy chon, g) => transform
const SONG_SIN = (u, toc) => Math.sin(2 * Math.PI * u * toc);
const DONG = {
  quay: (u, k, o) => { const [x, y] = o.tam || [0, 0]; return `rotate(${((u * 360 * (o.toc == null ? 1 : o.toc)) % 360).toFixed(2)} ${x} ${y})`; },
  lac: (u, k, o) => { const [x, y] = o.tam || [0, 0]; return `rotate(${(k * (o.goc || 5) * SONG_SIN(u, o.toc || 1)).toFixed(2)} ${x} ${y})`; },
  nay: (u, k, o) => `translate(0 ${(-k * (o.cao || 14) * Math.abs(SONG_SIN(u, (o.toc || 1.6) / 2))).toFixed(2)})`,
  phong: (u, k, o) => {
    const [x, y] = o.tam || [0, 0], z = 1 + k * (o.he || 0.08) * Math.abs(SONG_SIN(u, (o.toc || 1.4) / 2));
    return `translate(${x} ${y}) scale(${z.toFixed(4)}) translate(${-x} ${-y})`;
  },
  truot: (u, k, o) => {
    const T = o.thoi || 1, v = o.lap ? (u % T) / T : Math.min(1, u / T), e = v * v * (3 - 2 * v);
    return `translate(${((o.dx || 0) * e).toFixed(2)} ${((o.dy || 0) * e).toFixed(2)})`;
  },
  nhay: (u, k, o, g) => { g.setAttribute("opacity", (1 - k * (1 - (o.mo == null ? 0.25 : o.mo)) * Math.abs(SONG_SIN(u, (o.toc || 2) / 2))).toFixed(3)); },
};

const DIR = { phai: [1, 0], trai: [-1, 0], xuong: [0, 1], len: [0, -1] };

export function createStage(svg, opts = {}) {
  const W = opts.width || 1920, H = opts.height || 1080;
  const portrait = H > W;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const defs = el("defs", {}, svg);
  const layer = el("g", {}, svg);
  const handG = el("g", { opacity: 0 }, svg);
  const handScale = opts.handScale || (Math.min(W, H) / 1080) * 1.2;
  // Ban tay la anh PNG (assets/hand.png 559x902, bong assets/hand-shadow.png), nguon: anh do nguoi dung tao bang Grok, tach nen bang tools/tach_ban_tay.py.
  // Hang so duoi day gan voi dung anh nay: dau but o (10.08, 10.08) trong anh; polygon la doan tay ao keo dai xuong day khung
  // (canh trai doc 0,316, canh phai doc 0,45, mau #a6ccee do tu hang cuoi cua anh). Doi anh tay thi do lai va sua cac so nay (ve-net.md, muc Ban tay).
  const HK = 1 / 1.2;   // anh luu o do phan giai 1:1 khi handScale = 1.2
  const mk = (g, shadow) => {
    const gg = el("g", { transform: `scale(${HK}) translate(${-10.08} ${-10.08})` }, g);
    if (!shadow) el("polygon", { points: "536,720 1968,3902 1297,3902 349,900 439,900 439,720", fill: "#a6ccee" }, gg);
    else el("polygon", { points: "536,720 1968,3902 1297,3902 349,900 439,900 439,720", fill: "#282019" }, gg);
    el("image", { href: shadow ? "assets/hand-shadow.png" : "assets/hand.png", x: 0, y: 0, width: 559, height: 902 }, gg);
  };
  const shade = el("g", { opacity: 0.14 }, handG);
  mk(shade, true);
  const hand = el("g", {}, handG);
  mk(hand, false);
  // Che do hand: "but" (V.scene(id, { hand: "but" })): chi con cay but, khong ban tay. But ve bang SVG (than chuyen sac hinh tru, dau but muc,
  // khuyen kim loai, hang ren cam, nap but co kep, bong do tren giay). Dau but nam o goc toa do cua nhom, but ngua ve ben phai tren.
  const penG = el("g", { opacity: 0 }, svg);
  {
    const lg = (id, x2, y2, stops) => { const g = el("linearGradient", { id, x1: 0, y1: 0, x2, y2 }, defs); stops.forEach(([o, c, a]) => el("stop", { offset: o, "stop-color": c, "stop-opacity": a === undefined ? 1 : a }, g)); return `url(#${id})`; };
    const body = lg("vnPenBody", 1, 0, [[0, "#0a2a44"], [0.2, "#1f6fa8"], [0.42, "#5db4e6"], [0.62, "#2a82bf"], [1, "#0a2a44"]]);
    const metal = lg("vnPenMetal", 1, 0, [[0, "#585c64"], [0.35, "#eceef2"], [0.65, "#a8acb4"], [1, "#50545c"]]);
    const dark = lg("vnPenDark", 1, 0, [[0, "#06192a"], [0.4, "#15557f"], [1, "#06192a"]]);
    const fade = lg("vnPenFade", 0, 1, [[0, "#282019", 0], [0.55, "#282019", 0.5], [1, "#282019", 1]]);
    const sh = el("g", {}, penG);   // bong: doc theo than but, dam dan ve dau but
    el("path", { d: "M -13 -340 Q -13 -346 0 -346 Q 13 -346 13 -340 L 6 -36 L 0 0 L -6 -36 Z", fill: fade }, sh);
    const pen = el("g", {}, penG);
    el("path", { d: "M 0 0 L -5.5 -26 L 5.5 -26 Z", fill: "#2a2320" }, pen);                                      // mui but muc
    el("path", { d: "M -5.5 -26 L -10 -50 L 10 -50 L 5.5 -26 Z", fill: "#cfc9bd", stroke: "#2a2320", "stroke-width": 2, "stroke-linejoin": "round" }, pen);   // ong giu mui
    el("rect", { x: -11, y: -58, width: 22, height: 9, rx: 2.5, fill: metal, stroke: "#2a2320", "stroke-width": 2 }, pen);   // khuyen kim loai
    el("path", { d: "M -11 -58 L -15 -158 L 15 -158 L 11 -58 Z", fill: body, stroke: "#06192a", "stroke-width": 2, "stroke-linejoin": "round" }, pen);   // doan cam, thon dan
    [-76, -92, -108, -124, -140].forEach((y) => el("line", { x1: -11 + (y + 58) * 0.04, y1: y, x2: 11 - (y + 58) * 0.04, y2: y, stroke: "#06192a", "stroke-width": 2, opacity: 0.35 }, pen));
    el("rect", { x: -15, y: -332, width: 30, height: 176, rx: 4, fill: body, stroke: "#06192a", "stroke-width": 2 }, pen);        // than but
    el("rect", { x: -9.5, y: -322, width: 5, height: 150, rx: 2.5, fill: "#fff", opacity: 0.42 }, pen);                         // vet sang doc than
    el("rect", { x: -15.5, y: -352, width: 31, height: 24, rx: 9, fill: dark, stroke: "#06192a", "stroke-width": 2 }, pen);    // nap duoi
    el("rect", { x: -15.5, y: -332, width: 31, height: 5, fill: metal }, pen);
    el("path", { d: "M 13 -327 L 20 -327 L 20 -250 Q 20 -246 16 -246 L 13 -246 Z", fill: metal, stroke: "#2a2320", "stroke-width": 2, "stroke-linejoin": "round" }, pen);   // kep but
    penG.__sh = sh; penG.__pen = pen;
  }
  // Vung an toan de ve: tranh nhan tren (.tag) va phu de duoi (xem template)
  const area = opts.area || (portrait ? { x: 40, y: 370, w: W - 80, h: 1000 } : { x: 80, y: 140, w: W - 160, h: 800 });
  const scenes = [];
  const warnings = [];
  let uid = 0;
  let finalized = false;
  let hasBoard = false;

  function scene(id, o) {
    const s = Object.assign({
      start: 0, end: null, delay: o && o.tiep ? D_JOIN : 0.2, draw: null, fadeOut: 0.35, space: [1000, 1000], hand: true,
      seed: 11 + uid * 17,
    }, o, { id, items: [], dongs: [], uid });
    if (s.hand !== true && s.hand !== false && s.hand !== "but") {   // ten la (vd "bút" co dau, "pen"): dung ban tay, bao o warnings
      warnings.push(`canh ${id}: hand "${s.hand}" khong co (chon true, false, "but"); dung ban tay`);
      s.hand = true;
    }
    uid++;   // s.uid: so thu tu rieng cua canh, dung dat id cho clipPath/mask (uid chung tang theo moi canh moi tao)
    const rand = rng(s.seed);
    const k = Math.min(area.w / s.space[0], area.h / s.space[1]);
    s.k = k;
    s.ox = area.x + (area.w - k * s.space[0]) / 2;
    s.oy = area.y + (area.h - k * s.space[1]) / 2;
    s.g = el("g", { opacity: 0 }, layer);
    const c = el("g", { transform: `translate(${f1(s.ox)} ${f1(s.oy)}) scale(${k.toFixed(4)})` }, s.g);
    s.c = c;
    scenes.push(s);

    const add = (it) => { s.items.push(it); return it; };
    const bow = (len, m) => (rand() - 0.5) * 2 * Math.min(len * 0.025, m);
    const jt = (m) => (rand() - 0.5) * 2 * m;

    // ---- net co ban: mot duong SVG ve dan bang stroke-dashoffset
    function strokeItem(d, o2 = {}) {
      const attrs = {
        d, fill: "none", stroke: col(o2.color), "stroke-width": o2.w || 6,
        "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0,
      };
      if (o2.alpha != null) attrs["stroke-opacity"] = o2.alpha;
      const p = el("path", attrs, c);
      const it = { kind: "stroke", el: p, len: 0, at: o2.at, dur: o2.dur, nhip: o2.nhip, last: -1 };
      const remeasure = () => { it.len = p.getTotalLength(); it.nat = Math.max(0.18, Math.min(1.8, it.len / SPEED)); };
      remeasure();
      it.remeasure = remeasure;
      it.pt = (u) => { const q = p.getPointAtLength(it.len * clamp(u, 0, 1)); return [q.x, q.y]; };
      it.set = (u) => {
        if (u === it.last) return;
        it.last = u;
        if (u <= 0) { p.setAttribute("opacity", 0); return; }
        p.setAttribute("opacity", 1);
        if (u >= 1) p.removeAttribute("stroke-dasharray");
        else {
          p.setAttribute("stroke-dasharray", `${it.len.toFixed(1)} ${it.len.toFixed(1)}`);
          p.setAttribute("stroke-dashoffset", (it.len * (1 - u)).toFixed(1));
        }
      };
      return add(it);
    }

    // ---- hop cat quet chu/vet to: hien dan tu trai sang phai
    function wipeItem(node, measure, o2, nat, tipY) {
      const cid = `vn-c${s.uid}-${s.items.length}`;
      const cp = el("clipPath", { id: cid, clipPathUnits: "userSpaceOnUse" }, defs);
      const r = el("rect", { x: 0, y: 0, width: 0, height: 0 }, cp);
      node.setAttribute("clip-path", `url(#${cid})`);
      node.setAttribute("opacity", 0);
      const it = { kind: "wipe", el: node, at: o2.at, dur: o2.dur, nat, bb: { x: 0, y: 0, width: 1, height: 1 }, last: -1 };
      it.measure = () => { it.bb = measure(); };
      it.pt = (u) => {
        const b = it.bb;
        return [b.x + b.width * clamp(u, 0, 1), b.y + b.height * tipY + Math.sin(u * 46) * b.height * 0.1];
      };
      it.set = (u) => {
        const b = it.bb;
        r.setAttribute("x", f1(b.x - 6)); r.setAttribute("y", f1(b.y - 6));
        r.setAttribute("height", f1(b.height + 12));
        r.setAttribute("width", f1((b.width + 12) * (u >= 1 ? 1.2 : u)));
        node.setAttribute("opacity", u <= 0 ? 0 : 1);
      };
      return add(it);
    }

    const api = {
      id, k: s.k, space: s.space,
      // Tuy chon chung cho moi ham: color, w (do day net), at (giay tu dau canh, de khop loi doc), dur (giay)

      path(d, o2) { return strokeItem(d, o2); },

      polyline(pts, o2) {
        const d = pts.map((p, i) => `${i ? "L" : "M"}${f1(p[0] + jt(1.2))} ${f1(p[1] + jt(1.2))}`).join(" ");
        return strokeItem(d, o2);
      },

      line(x1, y1, x2, y2, o2 = {}) {
        const len = Math.hypot(x2 - x1, y2 - y1);
        const nx = -(y2 - y1) / (len || 1), ny = (x2 - x1) / (len || 1);
        const b = bow(len, 6);
        const cx = (x1 + x2) / 2 + nx * b, cy = (y1 + y2) / 2 + ny * b;
        return strokeItem(`M${f1(x1)} ${f1(y1)} Q${f1(cx)} ${f1(cy)} ${f1(x2)} ${f1(y2)}`, o2);
      },

      // Mui ten: than cong nhe (o.bend) + hai net dau mui
      arrow(x1, y1, x2, y2, o2 = {}) {
        const len = Math.hypot(x2 - x1, y2 - y1) || 1;
        const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
        const nx = -uy, ny = ux;
        const b = (o2.bend || 0) * len + bow(len, 6);
        const cx = (x1 + x2) / 2 + nx * b, cy = (y1 + y2) / 2 + ny * b;
        // Huong dau mui: tiep tuyen cuoi duong cong
        let tx = x2 - cx, ty = y2 - cy;
        const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        const hs = o2.head || Math.min(34, len * 0.3);
        const a1 = [x2 - tx * hs + ty * hs * 0.55, y2 - ty * hs - tx * hs * 0.55];
        const a2 = [x2 - tx * hs - ty * hs * 0.55, y2 - ty * hs + tx * hs * 0.55];
        return strokeItem(`M${f1(x1)} ${f1(y1)} Q${f1(cx)} ${f1(cy)} ${f1(x2)} ${f1(y2)} M${f1(a1[0])} ${f1(a1[1])} L${f1(x2)} ${f1(y2)} L${f1(a2[0])} ${f1(a2[1])}`, o2);
      },

      rect(x, y, w, h, o2 = {}) {
        const r = Math.min(o2.r || 0, w / 2, h / 2);
        const q = () => jt(1.5);
        const X = x + q(), Y = y + q(), X2 = x + w + q(), Y2 = y + h + q();
        const d = r > 0
          ? `M${f1(X + r)} ${f1(Y)} L${f1(X2 - r)} ${f1(Y)} Q${f1(X2)} ${f1(Y)} ${f1(X2)} ${f1(Y + r)} L${f1(X2)} ${f1(Y2 - r)} Q${f1(X2)} ${f1(Y2)} ${f1(X2 - r)} ${f1(Y2)} L${f1(X + r)} ${f1(Y2)} Q${f1(X)} ${f1(Y2)} ${f1(X)} ${f1(Y2 - r)} L${f1(X)} ${f1(Y + r)} Q${f1(X)} ${f1(Y)} ${f1(X + r + 12)} ${f1(Y)}`
          : `M${f1(X)} ${f1(Y)} L${f1(X2)} ${f1(Y)} L${f1(X2)} ${f1(Y2)} L${f1(X)} ${f1(Y2)} L${f1(X)} ${f1(Y - 4)}`;
        return strokeItem(d, o2);
      },

      // Vong tron/elip ve mot nhat, hoi qua diem dau (qua 4%) va ban kinh troi nhe
      ellipse(cx, cy, rx, ry, o2 = {}) {
        const a0 = rand() * Math.PI * 2, ph = rand() * 6.28;
        const n = 72, turn = 1.04;
        const rot = ((o2.rot || 0) * Math.PI) / 180;
        const pts = [];
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const a = a0 + t * turn * 2 * Math.PI;
          const g = 1 + 0.012 * Math.sin(2 * a + ph) + 0.03 * t - 0.015;
          const x = rx * g * Math.cos(a), y = ry * g * Math.sin(a);
          pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
        }
        return strokeItem("M" + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L"), o2);
      },
      circle(cx, cy, r, o2) { return api.ellipse(cx, cy, r, r, o2); },

      // Net gach cheo ziczac phu mot da giac loi (xem poly.circle, poly.rect, poly.ellipse)
      // o: angle (do, mac dinh 45), gap (khoang cach net, mac dinh 16), w (do day net)
      // o.clip: duong SVG (chuoi d) cat net gach theo hinh bat ky (ke ca hinh lom); evenodd: true cho vet liem (hai duong chong nhau)
      hatch(pts, o2 = {}) {
        const d = hatchPath(pts, o2.angle == null ? 45 : o2.angle, o2.gap || 16, rand, o2.clip ? 0 : (o2.inset == null ? 3 : o2.inset));
        const it = strokeItem(d, Object.assign({ w: 3.5 }, o2));
        if (o2.bong) it.nat = Math.min(it.nat, o2.bong);   // gach bong: gioi han thoi gian ve de khoi an thoi gian cua canh
        if (o2.clip) {
          const cid = `vn-k${s.uid}-${s.items.length}`;
          const cp = el("clipPath", { id: cid, clipPathUnits: "userSpaceOnUse" }, defs);
          el("path", { d: o2.clip, "clip-rule": o2.evenodd ? "evenodd" : "nonzero" }, cp);
          // clip-path dat tren nhom bao de khong de len stroke-dasharray cua chinh net
          const grp = el("g", { "clip-path": `url(#${cid})` }, c);
          grp.appendChild(it.el);
        }
        return it;
      },

      // ---- KHOI VA DO BONG: hinh co chieu sau, ve bang net + gach bong + mang mau (khong filter)
      // To mang mau (nhu to bang but da): hien dan tu trai sang phai, nen dat TRUOC net vien de mau nam duoi net.
      // d: duong SVG kin; o: color, alpha (0.22), at, dur
      fill(d, o2 = {}) {
        const p = el("path", { d, fill: col(o2.color || "gray"), "fill-opacity": o2.alpha == null ? 0.22 : o2.alpha, stroke: "none" }, c);
        return wipeItem(p, () => p.getBBox(), { at: o2.at, dur: o2.dur }, o2.nat || 0.3, 0.5);
      },
      // Bong do xuong dat duoi vat (elip det). Nen goi truoc khi ve vat de vat "dung" tren bong.
      shadow(cx, cy, rx, ry, o2 = {}) {
        const d = `M${f1(cx - rx)} ${f1(cy)} A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(cx + rx)} ${f1(cy)} A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(cx - rx)} ${f1(cy)} Z`;
        return api.fill(d, Object.assign({ color: "ink", alpha: 0.16 }, o2));
      },
      // Mat dat: dai mau nhat co gach xien ngan phia duoi, cho cam giac vat dung tren mat phang
      floor(x1, x2, y, o2 = {}) {
        const h = o2.h || 70;
        api.fill(`M${f1(x1)} ${f1(y)} L${f1(x2)} ${f1(y)} L${f1(x2 + h * 0.5)} ${f1(y + h)} L${f1(x1 - h * 0.5)} ${f1(y + h)} Z`, { color: o2.color || "gray", alpha: o2.alpha == null ? 0.12 : o2.alpha });
        return api.line(x1, y, x2, y, Object.assign({ w: 5 }, o2));
      },
      // Khoi hop (chieu xien): mat truoc, mat tren, mat ben; mat ben gach bong, mat tren to mau nhat.
      // (x, y) goc tren trai mat truoc; w, h; depth do sau (xien len phai). o: color, w
      box(x, y, w, h, depth, o2 = {}) {
        const color = o2.color || "ink";
        const dx = depth * 0.62, dy = depth * 0.5, lw = o2.w || 7;
        const top = [[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]];
        const side = [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]];
        const P2 = (pp) => pp.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L");
        if (o2.fill !== false) api.fill(`M${f1(x)} ${f1(y)} h${f1(w)} v${f1(h)} h${f1(-w)} Z M${P2(top)} Z`, { color, alpha: 0.12, nat: 0.2 });
        // mot net duy nhat: mat truoc + mat tren + canh ben (it net hon = ve nhanh hon, ban tay do nhac but)
        api.path(`M${f1(x)} ${f1(y)} L${f1(x + w)} ${f1(y)} L${f1(x + w)} ${f1(y + h)} L${f1(x)} ${f1(y + h)} Z M${P2(top)} Z M${f1(x + w + dx)} ${f1(y - dy)} L${f1(x + w + dx)} ${f1(y + h - dy)} L${f1(x + w)} ${f1(y + h)}`, { color, w: lw });
        api.hatch(side, { color, w: Math.max(2.5, lw * 0.5), angle: 62, gap: o2.gap || 11, bong: 0.6 });
      },
      // Tru tron (xi lanh/thung/coc): elip tren, hai canh, cung duoi; nua phai gach bong.
      // (cx, y) tam elip tren; rx ban kinh ngang; h chieu cao. o: color, w, tilt (ry/rx, 0.32)
      cylinder(cx, y, rx, h, o2 = {}) {
        const color = o2.color || "ink", lw = o2.w || 7, ry = rx * (o2.tilt || 0.32);
        const body = `M${f1(cx - rx)} ${f1(y)} L${f1(cx - rx)} ${f1(y + h)} A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(cx + rx)} ${f1(y + h)} L${f1(cx + rx)} ${f1(y)} Z`;
        if (o2.fill !== false) api.fill(body, { color, alpha: 0.12 });
        api.path(`M${f1(cx - rx)} ${f1(y)} A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(cx + rx)} ${f1(y)} A${f1(rx)} ${f1(ry)} 0 1 0 ${f1(cx - rx)} ${f1(y)} L${f1(cx - rx)} ${f1(y + h)} A${f1(rx)} ${f1(ry)} 0 0 0 ${f1(cx + rx)} ${f1(y + h)} L${f1(cx + rx)} ${f1(y)}`, { color, w: lw });
        api.hatch(poly.rect(cx + rx * 0.3, y, rx * 0.7, h + ry), { color, w: Math.max(2.5, lw * 0.5), angle: 62, gap: o2.gap || 11, clip: body, bong: 0.6 });
      },
      // Hinh cau: vong tron + vet liem bong o phia duoi phai + net sang nho phia tren trai.
      sphere(cx, cy, r, o2 = {}) {
        const color = o2.color || "ink", lw = o2.w || 7;
        if (o2.fill !== false) api.fill(`M${f1(cx - r)} ${f1(cy)} A${f1(r)} ${f1(r)} 0 1 0 ${f1(cx + r)} ${f1(cy)} A${f1(r)} ${f1(r)} 0 1 0 ${f1(cx - r)} ${f1(cy)} Z`, { color, alpha: 0.1 });
        api.circle(cx, cy, r, { color, w: lw });
        const ox = cx - r * 0.42, oy = cy - r * 0.42, R = r * 1.02;
        const crescent = `M${f1(cx - r * 1.2)} ${f1(cy)} A${f1(r * 1.2)} ${f1(r * 1.2)} 0 1 0 ${f1(cx + r * 1.2)} ${f1(cy)} A${f1(r * 1.2)} ${f1(r * 1.2)} 0 1 0 ${f1(cx - r * 1.2)} ${f1(cy)} Z ` +
          `M${f1(ox - R)} ${f1(oy)} A${f1(R)} ${f1(R)} 0 1 0 ${f1(ox + R)} ${f1(oy)} A${f1(R)} ${f1(R)} 0 1 0 ${f1(ox - R)} ${f1(oy)} Z`;
        api.hatch(poly.circle(cx, cy, r, null), { color, w: Math.max(2.5, lw * 0.5), angle: 55, gap: o2.gap || 11, clip: crescent, evenodd: true, bong: 0.6 });
        const a0 = (-150 * Math.PI) / 180, a1 = (-110 * Math.PI) / 180, rr = r * 0.7;
        api.path(`M${f1(cx + rr * Math.cos(a0))} ${f1(cy + rr * Math.sin(a0))} A${f1(rr)} ${f1(rr)} 0 0 1 ${f1(cx + rr * Math.cos(a1))} ${f1(cy + rr * Math.sin(a1))}`, { color, w: lw * 0.5, alpha: 0.55 });
      },
      // Nguoi co khoi (thay cho nguoi que khi can the hien nguoi that su): dau to mau, than hinh bau to mau + gach bong,
      // tay chan day net, bong duoi chan. (cx, cy) tam than; s ~ chieu cao ban than (cao nguoi khoang 2.6 s).
      // o: color (ao), skin, arm: "down" | "up" | "point" | "both-up", w
      figure(cx, cy, s2, o2 = {}) {
        const color = o2.color || "blue", skin = o2.skin || "orange", lw = o2.w || Math.max(6, s2 * 0.075);
        const top = cy - s2 * 0.5, bot = cy + s2 * 0.5;
        api.shadow(cx + s2 * 0.08, bot + s2 * 0.64, s2 * 0.5, s2 * 0.1);
        const bean = `M${f1(cx - s2 * 0.3)} ${f1(top + s2 * 0.12)} Q${f1(cx - s2 * 0.3)} ${f1(cy)} ${f1(cx - s2 * 0.22)} ${f1(bot)} L${f1(cx + s2 * 0.22)} ${f1(bot)} Q${f1(cx + s2 * 0.3)} ${f1(cy)} ${f1(cx + s2 * 0.3)} ${f1(top + s2 * 0.12)} Q${f1(cx)} ${f1(top - s2 * 0.1)} ${f1(cx - s2 * 0.3)} ${f1(top + s2 * 0.12)} Z`;
        api.fill(bean, { color, alpha: 0.3 });
        api.path(bean + ` M${f1(cx - s2 * 0.14)} ${f1(bot)} L${f1(cx - s2 * 0.17)} ${f1(bot + s2 * 0.62)} M${f1(cx + s2 * 0.14)} ${f1(bot)} L${f1(cx + s2 * 0.19)} ${f1(bot + s2 * 0.62)}`, { color: "ink", w: lw });
        api.hatch(poly.rect(cx + s2 * 0.08, top, s2 * 0.32, s2 * 1.05), { color: "ink", w: lw * 0.45, angle: 62, gap: Math.max(8, s2 * 0.07), clip: bean, bong: 0.5 });
        const arm = o2.arm || "down";
        const sh = [cx + s2 * 0.3, top + s2 * 0.2], shL = [cx - s2 * 0.3, top + s2 * 0.2];
        const Q = (pp) => "M" + pp.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L");
        let armR = [sh, [cx + s2 * 0.5, cy], [cx + s2 * 0.44, bot - s2 * 0.1]];
        if (arm === "up") armR = [sh, [cx + s2 * 0.58, top - s2 * 0.1], [cx + s2 * 0.62, top - s2 * 0.38]];
        else if (arm === "point") armR = [sh, [cx + s2 * 0.62, top + s2 * 0.24], [cx + s2 * 0.98, top + s2 * 0.2]];
        let armL = [shL, [cx - s2 * 0.5, cy], [cx - s2 * 0.44, bot - s2 * 0.1]];
        if (arm === "both-up") armL = [shL, [cx - s2 * 0.58, top - s2 * 0.1], [cx - s2 * 0.62, top - s2 * 0.38]];
        api.path(Q(armR) + " " + Q(armL), { color: "ink", w: lw });
        const hr = s2 * 0.24, hy = top - s2 * 0.33;
        api.fill(`M${f1(cx - hr)} ${f1(hy)} A${f1(hr)} ${f1(hr)} 0 1 0 ${f1(cx + hr)} ${f1(hy)} A${f1(hr)} ${f1(hr)} 0 1 0 ${f1(cx - hr)} ${f1(hy)} Z`, { color: skin, alpha: 0.35 });
        api.circle(cx, hy, hr, { color: "ink", w: lw });
        api.hatch(poly.circle(cx, hy, hr, "right"), { color: "ink", w: lw * 0.4, angle: 62, gap: Math.max(7, s2 * 0.06), bong: 0.4, clip: `M${f1(cx + hr * 0.15)} ${f1(hy - hr * 1.2)} L${f1(cx + hr * 1.2)} ${f1(hy - hr * 1.2)} L${f1(cx + hr * 1.2)} ${f1(hy + hr * 1.2)} L${f1(cx + hr * 0.15)} ${f1(hy + hr * 1.2)} Z` });
      },
      // To mau bang net to, gap day (nhu bay mau): hatch voi net day va doi mau nhe
      shade(pts, o2 = {}) {
        const gap = o2.gap || 18;
        return api.hatch(pts, Object.assign({ w: gap * 1.15, alpha: 0.5, angle: 25 }, o2, { gap }));
      },

      // Gach chan uon song duoi mot doan
      underline(x1, x2, y, o2 = {}) {
        const n = Math.max(4, Math.round((x2 - x1) / 40));
        const pts = [];
        for (let i = 0; i <= n; i++) pts.push([x1 + ((x2 - x1) * i) / n, y + (i % 2 ? 4 : -2) + jt(1.5)]);
        const d = "M" + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(" L");
        return strokeItem(d, Object.assign({ w: 5 }, o2));
      },

      // ---- hinh ghep san (mot nhat cac net co ban o tren)
      sun(cx, cy, r, o2 = {}) {
        const color = o2.color || "orange";
        api.circle(cx, cy, r, { color, w: o2.w });
        const n = o2.rays || 8, ph = rand() * 0.2;
        for (let i = 0; i < n; i++) {
          const a = ph + (i * 2 * Math.PI) / n;
          api.line(cx + Math.cos(a) * r * 1.4, cy + Math.sin(a) * r * 1.4, cx + Math.cos(a) * r * 1.85, cy + Math.sin(a) * r * 1.85, { color, w: o2.w, dur: 0.12 });
        }
      },
      moon(cx, cy, r, o2 = {}) {
        const a1 = (-75 * Math.PI) / 180, a2 = (95 * Math.PI) / 180;
        const P1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)], P2 = [cx + r * Math.cos(a2), cy + r * Math.sin(a2)];
        const ri = r * 0.78;
        return strokeItem(`M${f1(P1[0])} ${f1(P1[1])} A${r} ${r} 0 1 0 ${f1(P2[0])} ${f1(P2[1])} A${f1(ri)} ${f1(ri)} 0 0 1 ${f1(P1[0])} ${f1(P1[1])}`, Object.assign({ color: "blue" }, o2));
      },
      check(x, y, s2, o2 = {}) {
        return api.polyline([[x - s2 * 0.5, y], [x - s2 * 0.12, y + s2 * 0.4], [x + s2 * 0.55, y - s2 * 0.45]], Object.assign({ color: "green", w: 9 }, o2));
      },
      cross(x, y, s2, o2 = {}) {
        const c2 = Object.assign({ color: "red", w: 9 }, o2);
        api.line(x - s2 * 0.45, y - s2 * 0.45, x + s2 * 0.45, y + s2 * 0.45, c2);
        api.line(x + s2 * 0.45, y - s2 * 0.45, x - s2 * 0.45, y + s2 * 0.45, c2);
      },
      heart(cx, cy, s2, o2 = {}) {
        const d = `M${f1(cx)} ${f1(cy + s2 * 0.95)} C${f1(cx - s2 * 1.5)} ${f1(cy + s2 * 0.0)} ${f1(cx - s2 * 1.15)} ${f1(cy - s2 * 1.15)} ${f1(cx)} ${f1(cy - s2 * 0.4)} C${f1(cx + s2 * 1.15)} ${f1(cy - s2 * 1.15)} ${f1(cx + s2 * 1.5)} ${f1(cy + s2 * 0.0)} ${f1(cx)} ${f1(cy + s2 * 0.95)}`;
        return strokeItem(d, Object.assign({ color: "red" }, o2));
      },
      star(cx, cy, r, o2 = {}) {
        const pts = [0, 2, 4, 1, 3, 0].map((i) => {
          const a = ((-90 + i * 72) * Math.PI) / 180;
          return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
        });
        return api.polyline(pts, Object.assign({ color: "yellow", w: 7 }, o2));
      },
      bulb(cx, cy, s2, o2 = {}) {
        const c2 = Object.assign({ color: "orange" }, o2);
        const R = s2 * 0.78, nk = s2 * 0.3;
        const yb = cy + s2 * 0.5;
        strokeItem(`M${f1(cx - nk)} ${f1(yb)} A${f1(R)} ${f1(R)} 0 1 1 ${f1(cx + nk)} ${f1(yb)}`, c2);
        api.line(cx - nk, yb + s2 * 0.2, cx + nk, yb + s2 * 0.2, c2);
        api.line(cx - nk * 0.7, yb + s2 * 0.4, cx + nk * 0.7, yb + s2 * 0.4, c2);
        api.polyline([[cx - nk * 0.5, yb], [cx - nk * 0.25, yb - s2 * 0.3], [cx + nk * 0.25, yb - s2 * 0.3], [cx + nk * 0.5, yb]], Object.assign({}, c2, { w: 4 }));
      },
      person(cx, cy, s2, o2 = {}) {
        const c2 = Object.assign({ color: "ink" }, o2);
        api.circle(cx, cy - s2 * 0.72, s2 * 0.22, c2);
        api.line(cx, cy - s2 * 0.48, cx, cy + s2 * 0.2, c2);
        api.polyline([[cx - s2 * 0.42, cy - s2 * 0.02], [cx, cy - s2 * 0.34], [cx + s2 * 0.42, cy - s2 * 0.02]], c2);
        api.polyline([[cx - s2 * 0.3, cy + s2 * 0.85], [cx, cy + s2 * 0.2], [cx + s2 * 0.3, cy + s2 * 0.85]], c2);
      },
      doc(x, y, w, h, o2 = {}) {
        const c2 = Object.assign({ color: "ink" }, o2);
        const f = w * 0.26;
        strokeItem(`M${f1(x)} ${f1(y)} L${f1(x + w - f)} ${f1(y)} L${f1(x + w)} ${f1(y + f)} L${f1(x + w)} ${f1(y + h)} L${f1(x)} ${f1(y + h)} Z`, c2);
        api.polyline([[x + w - f, y], [x + w - f, y + f], [x + w, y + f]], Object.assign({}, c2, { w: 4 }));
        [0.42, 0.57, 0.72].forEach((u, i) => api.line(x + w * 0.16, y + h * u, x + w * (i == 2 ? 0.55 : 0.84), y + h * u, Object.assign({}, c2, { w: 4 })));
      },
      clock(cx, cy, r, o2 = {}) {
        const c2 = Object.assign({ color: "ink" }, o2);
        api.circle(cx, cy, r, c2);
        api.line(cx, cy, cx, cy - r * 0.62, c2);
        api.line(cx, cy, cx + r * 0.45, cy + r * 0.15, c2);
        [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => api.line(cx + dx * r * 0.82, cy + dy * r * 0.82, cx + dx * r * 0.95, cy + dy * r * 0.95, Object.assign({}, c2, { w: 4, dur: 0.1 })));
      },
      magnifier(cx, cy, r, o2 = {}) {
        const c2 = Object.assign({ color: "blue" }, o2);
        api.circle(cx, cy, r, c2);
        api.line(cx + r * 0.72, cy + r * 0.72, cx + r * 1.7, cy + r * 1.7, Object.assign({}, c2, { w: 11 }));
      },
      house(cx, cy, s2, o2 = {}) {
        const c2 = Object.assign({ color: "ink" }, o2);
        api.rect(cx - s2 * 0.7, cy - s2 * 0.1, s2 * 1.4, s2 * 0.9, c2);
        api.polyline([[cx - s2 * 0.85, cy - s2 * 0.05], [cx, cy - s2 * 0.85], [cx + s2 * 0.85, cy - s2 * 0.05]], c2);
        api.rect(cx - s2 * 0.15, cy + s2 * 0.3, s2 * 0.3, s2 * 0.5, Object.assign({}, c2, { color: "orange" }));
      },
      tree(cx, cy, s2, o2 = {}) {
        const c2 = Object.assign({ color: "green" }, o2);
        api.circle(cx, cy - s2 * 0.35, s2 * 0.55, c2);
        api.line(cx, cy + s2 * 0.2, cx, cy + s2 * 0.9, Object.assign({}, c2, { color: "ink", w: 9 }));
      },

      // ---- chu viet ra: cat quet tu trai sang phai, but chay theo mep cat
      // o: size (56), weight (700), anchor (start|middle|end), color, lh (gian dong 1.25),
      //    mark (mau to vet: "mark" hoac ma mau), under (mau gach chan), font
      // Nhieu dong: xuong dong bang \n, moi dong viet tiep nhau.
      text(str, x, y, o2 = {}) {
        const size = o2.size || 56;
        const lines = String(str).split("\n");
        const out = [];
        lines.forEach((ln, i) => {
          const ty = y + i * size * (o2.lh || 1.25);
          const t = el("text", {
            x, y: ty, "font-size": size, "font-weight": o2.weight || 700, "text-anchor": o2.anchor || "start",
            fill: col(o2.color), style: `font-family:${o2.font || '"Be Vietnam Pro", sans-serif'}`,
          }, c);
          t.textContent = ln;
          const nat = clamp(ln.length * 0.07, 0.3, 2.2);
          if (o2.mark) {
            const mk = el("rect", { fill: col(o2.mark === true ? "mark" : o2.mark) }, c);
            c.insertBefore(mk, t);
            const m = wipeItem(mk, () => {
              const b = t.getBBox();
              return { x: b.x - 8, y: b.y + b.height * 0.32, width: b.width + 16, height: b.height * 0.62 };
            }, { at: i === 0 ? o2.at : undefined }, clamp(nat * 0.6, 0.25, 1.2), 0.5);
            const setM = m.set;
            m.set = (u) => {
              const b = m.bb;
              mk.setAttribute("x", f1(b.x)); mk.setAttribute("y", f1(b.y));
              mk.setAttribute("width", f1(b.width)); mk.setAttribute("height", f1(b.height));
              setM(u);
            };
          }
          const it = wipeItem(t, () => t.getBBox(), { at: !o2.mark && i === 0 ? o2.at : undefined, dur: o2.dur }, nat, 0.62);
          out.push(it);
          if (o2.under) {
            const u = strokeItem("M0 0", { color: o2.under, w: 5 });
            u.lazy = true;
            let lastW = -1;
            u.measure = () => {
              const b = t.getBBox();
              if (Math.abs(b.width - lastW) < 0.5) return;
              lastW = b.width;
              const n = Math.max(4, Math.round(b.width / 40)), yy = b.y + b.height * 0.98;
              const pts = [];
              for (let q = 0; q <= n; q++) pts.push(`${f1(b.x + (b.width * q) / n)} ${f1(yy + (q % 2 ? 3 : -2))}`);
              u.el.setAttribute("d", "M" + pts.join(" L"));
              u.last = -1;
              u.remeasure();
            };
          }
        });
        return out[0];
      },

      // ---- chu viet tay: but viet tung net chu that (bo net venet-chu.js, tu phong Patrick Hand), co du dau tieng Viet
      // o: size (56), anchor (start|middle|end), color, w (do day net, mac dinh theo size), lh (gian dong 1.25),
      //    mark (mau to vet), under (mau gach chan), at, dur. Xuong dong bang \n, moi dong viet tiep nhau.
      // Ky tu khong co trong bo net bi bo qua va ghi vao warnings.
      write(str, x, y, o2 = {}) {
        const size = o2.size || 56;
        const sw = o2.w || Math.max(3.5, size * 0.092);
        const lines = String(str).normalize("NFC").split("\n");
        const out = [];
        lines.forEach((ln, i) => {
          const ty = y + i * size * (o2.lh || 1.25);
          const r = rng(s.seed * 31 + 977 + s.items.length * 13);   // rieng, de khong lam lech nhung net khac cua canh
          const glyphs = [];
          let cx = 0;
          for (const ch of ln) {
            if (ch === " ") { cx += 0.26 * size; continue; }
            const strokes = CHU.g[ch];
            if (!strokes) {
              const m = `canh ${id}: khong co net chu cho ky tu "${ch}" (bo qua)`;
              if (!warnings.includes(m)) warnings.push(m);
              cx += 0.4 * size;
              continue;
            }
            glyphs.push({ strokes, cx, rot: (r() - 0.5) * 0.06, dy: (r() - 0.5) * 0.024 * size, sc: 1 + (r() - 0.5) * 0.06 });
            cx += (CHU.adv[ch] || 0.5) * size;
          }
          const width = Math.max(cx, size * 0.3);
          const x0 = (o2.anchor === "middle" ? x - width / 2 : o2.anchor === "end" ? x - width : x);
          const paths = [];
          const g = el("g", {}, c);
          let acc = 0;
          for (const gl of glyphs) {
            const cs = Math.cos(gl.rot), sn = Math.sin(gl.rot);
            for (const st of gl.strokes) {
              const P = [];
              for (let k = 0; k < st.length; k += 2) {
                const px = st[k] * gl.sc, py = st[k + 1] * gl.sc;
                P.push([x0 + gl.cx + (px * cs - py * sn) * size, ty + gl.dy + (px * sn + py * cs) * size]);
              }
              let d;
              if (P.length === 1) d = `M${f1(P[0][0])} ${f1(P[0][1])} l0.01 0`;
              else if (P.length === 2) d = `M${f1(P[0][0])} ${f1(P[0][1])} L${f1(P[1][0])} ${f1(P[1][1])}`;
              else {
                d = `M${f1(P[0][0])} ${f1(P[0][1])}`;
                for (let k = 1; k < P.length - 1; k++) {
                  d += ` Q${f1(P[k][0])} ${f1(P[k][1])} ${f1((P[k][0] + P[k + 1][0]) / 2)} ${f1((P[k][1] + P[k + 1][1]) / 2)}`;
                }
                d += ` L${f1(P[P.length - 1][0])} ${f1(P[P.length - 1][1])}`;
              }
              const p = el("path", {
                d, fill: "none", stroke: col(o2.color), "stroke-width": sw,
                "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0,
              }, g);
              const len = Math.max(p.getTotalLength(), 0.5);
              paths.push({ el: p, len, c0: acc, a: P[0], b: P[P.length - 1], last: -1 });
              acc += len + size * 0.12;          // nhac but giua hai net: bu mot doan nho de ban tay kip chuyen
            }
          }
          const total = Math.max(acc - size * 0.12, 1);
          let mk = null;
          if (o2.mark) {
            const rect = el("rect", { fill: col(o2.mark === true ? "mark" : o2.mark) }, c);
            c.insertBefore(rect, g);
            mk = wipeItem(rect, () => ({ x: x0 - 8, y: ty - size * 0.48, width: width + 16, height: size * 0.62 }),
              { at: i === 0 ? o2.at : undefined }, clamp(width / 500, 0.25, 1.2), 0.5);
            const setM = mk.set;
            mk.set = (u) => {
              const b = mk.bb;
              rect.setAttribute("x", f1(b.x)); rect.setAttribute("y", f1(b.y));
              rect.setAttribute("width", f1(b.width)); rect.setAttribute("height", f1(b.height));
              setM(u);
            };
          }
          const it = {
            kind: "write", el: g, at: !o2.mark && i === 0 ? o2.at : undefined, dur: o2.dur, last: -1,
            nat: clamp(total / SPEED, 0.35, 3.5),
          };
          it.pt = (u) => {
            const L = total * clamp(u, 0, 1);
            let pr = null;
            for (const q of paths) {
              if (L < q.c0) return pr ? [pr.b[0] + (q.a[0] - pr.b[0]) * clamp((L - (q.c0 - size * 0.12)) / (size * 0.12), 0, 1),
                pr.b[1] + (q.a[1] - pr.b[1]) * clamp((L - (q.c0 - size * 0.12)) / (size * 0.12), 0, 1)] : q.a;
              if (L <= q.c0 + q.len) {
                const pt = q.el.getPointAtLength(L - q.c0);
                return [pt.x, pt.y];
              }
              pr = q;
            }
            return pr ? pr.b : [x0, ty];
          };
          it.set = (u) => {
            if (u === it.last) return;
            it.last = u;
            const L = total * u;
            for (const q of paths) {
              const v = clamp((L - q.c0) / q.len, 0, 1);
              if (v === q.last) continue;
              q.last = v;
              if (v <= 0) { q.el.setAttribute("opacity", 0); continue; }
              q.el.setAttribute("opacity", 1);
              if (v >= 1) q.el.removeAttribute("stroke-dasharray");
              else {
                q.el.setAttribute("stroke-dasharray", `${q.len.toFixed(1)} ${q.len.toFixed(1)}`);
                q.el.setAttribute("stroke-dashoffset", (q.len * (1 - v)).toFixed(1));
              }
            }
          };
          out.push(add(it));
          if (o2.under) {
            const n = Math.max(4, Math.round(width / 40)), yy = ty + size * 0.18, pts = [];
            for (let q = 0; q <= n; q++) pts.push(`${f1(x0 + (width * q) / n)} ${f1(yy + (q % 2 ? 3 : -2))}`);
            strokeItem("M" + pts.join(" L"), { color: o2.under, w: 5 });
          }
        });
        return out[0];
      },

      // ---- CO TO ANH: tay cam but to tung goc anh truoc, nghi mot nhip, roi to kin ca anh
      paint(href, x, y, w, h, o2 = {}) {
        const n = "pt" + s.uid + "-" + s.items.length;
        const cp = el("clipPath", { id: n + "c", clipPathUnits: "userSpaceOnUse" }, defs);
        el("rect", { x, y, width: w, height: h, rx: 18 }, cp);
        const mask = el("mask", { id: n + "m", maskUnits: "userSpaceOnUse", x: x - 10, y: y - 10, width: w + 20, height: h + 20 }, defs);
        const pg = el("g", { id: o2.id || n, "clip-path": `url(#${n}c)` }, c);
        const img = el("image", { href, x, y, width: w, height: h, preserveAspectRatio: "none", mask: `url(#${n}m)` }, pg);
        const r = rng(s.seed * 7 + 3);
        const brush = (pts, bw, deg, at, dur, isLast) => {
          const d = hatchPath(pts, deg, bw * 0.6, r, 0).replace(/ M/g, " L");
          const mk = (sw, a) => el("path", { d, fill: "none", stroke: "#fff", "stroke-opacity": a, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 }, mask);
          const soft = mk(bw * 1.3, 0.42), core = mk(bw, 1);
          const len = core.getTotalLength();
          const it = { kind: "paint", at, dur, nat: dur };
          it.pt = (u) => { const q = core.getPointAtLength(len * clamp(u, 0, 1)); return [clamp(q.x, x, x + w), clamp(q.y, y, y + h)]; };
          it.set = (u) => {
            for (const p of [soft, core]) {
              p.setAttribute("opacity", u <= 0 ? 0 : 1);
              p.setAttribute("stroke-dasharray", `${len.toFixed(1)} ${(len + 400).toFixed(1)}`);
              p.setAttribute("stroke-dashoffset", (len * (1 - clamp(u, 0, 1))).toFixed(1));
            }
            if (isLast) { if (u >= 1) img.removeAttribute("mask"); else img.setAttribute("mask", `url(#${n}m)`); }
          };
          add(it);
        };
        const rx = w * 0.40, ry = h * 0.34;
        const corner = (cx, cy, sx, sy) => {
          const pts = [[cx, cy]];
          for (let i = 0; i <= 10; i++) {
            const a = (i / 10) * Math.PI / 2, g = 0.88 + r() * 0.12;
            pts.push([cx + sx * rx * g * Math.cos(a), cy + sy * ry * g * Math.sin(a)]);
          }
          return pts;
        };
        const bw = Math.min(w, h) * 0.12;
        const t0 = o2.at == null ? 0.5 : o2.at, cd = o2.corner || 0.5, fd = o2.fill || 1.3;
        [[x, y, 1, 1, 45], [x + w, y, -1, 1, 135], [x + w, y + h, -1, -1, 45], [x, y + h, 1, -1, 135]].forEach((q, i) => {
          brush(corner(q[0], q[1], q[2], q[3]), bw, q[4], t0 + i * (cd + 0.14), cd, false);
        });
        const fa = t0 + 4 * (cd + 0.14) + 0.3;
        brush([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], bw * 1.5, 38, fa, fd, true);
        return fa + fd;
      },

      // Hien san: moi net, chu tao trong fn co du tren hinh ngay tu khung dau cua canh (khong ve dan, khong co ban tay,
      // khong tinh vao lich ve). Dung cho khung mo dau video de khong bat dau bang to giay trang.
      san(fn) {
        const n = s.items.length;
        fn();
        for (let i = n; i < s.items.length; i++) s.items[i].san = true;
      },

      // Gom moi net, chu, mang to tao trong fn vao mot nhom <g> (tra ve nhom). fn(g) co the tu them phan tu SVG vao g (nam tren).
      nhom(fn) {
        const truoc = c.childNodes.length;
        const g = el("g", {}, c);
        fn(g);
        const moi = Array.from(c.childNodes).slice(truoc + 1);   // phan tu fn vua tao nam sau g: chuyen vao, giu thu tu ve
        const rieng = g.firstChild;
        moi.forEach((node) => g.insertBefore(node, rieng));
        return g;
      },
      // Tao mot phan tu SVG trong nhom (dung trong nhom, toMau, dong)
      hinh(g, tag, attrs) { return el(tag, attrs, g); },

      // Hinh khoi co mau: but ve vien truoc (cac lenh ve thuong), roi to mau. fn(g) tao hinh mau bang S.hinh; tay cam but
      // quet zic zac va mau hien theo vet quet. o.vung [x, y, w, h] la vung quet (bat buoc, phai phu kin hinh), o.be be rong
      // vet, o.at, o.dur (0,8 giay), o.che: nhom net vien (tu S.nhom) se an di khi to xong, de hinh cu dong khong de lai net cu.
      toMau(fn, o2 = {}) {
        const [x, y, w, h] = o2.vung || [0, 0, s.space[0], s.space[1]];
        const be = o2.be || Math.max(40, Math.min(w, h) * 0.28);
        const mid = `vn-m${s.uid}-${s.items.length}`;
        const mask = el("mask", { id: mid, maskUnits: "userSpaceOnUse", x: x - be, y: y - be, width: w + 2 * be, height: h + 2 * be }, defs);
        const so = Math.max(2, Math.ceil(h / (be * 0.4)));
        let d = `M${f1(x)} ${f1(y)}`;
        for (let i = 1; i <= so; i++) d += ` L${f1(i % 2 ? x + w : x)} ${f1(y + (h * i) / so)}`;
        const co = el("path", { d, fill: "none", stroke: "#fff", "stroke-width": be, "stroke-linecap": "round", "stroke-linejoin": "round" }, mask);
        const len = co.getTotalLength();
        co.setAttribute("stroke-dasharray", `${f1(len)} ${f1(len + 2 * be)}`);
        const g = el("g", { opacity: 0 }, c);
        fn(g);
        const dur = o2.dur || 0.8;
        const it = { kind: "paint", at: o2.at, dur, nat: dur };
        it.pt = (u) => { const q = co.getPointAtLength(len * clamp(u, 0, 1)); return [q.x, q.y]; };
        it.set = (u) => {
          const v = clamp(u, 0, 1);
          g.setAttribute("opacity", v > 0 ? 1 : 0);
          co.setAttribute("stroke-dashoffset", f1(len * (1 - v)));
          if (v >= 1) g.removeAttribute("mask"); else g.setAttribute("mask", `url(#${mid})`);
          if (o2.che) o2.che.setAttribute("visibility", v >= 1 ? "hidden" : "visible");
        };
        add(it);
        return g;
      },

      // Ve xong thi cu dong: moi net, chu, mang to tao trong fn duoc gom vao mot nhom <g>, nhom chi bat dau cu dong
      // sau khi net cuoi cua nhom ve xong (o.at, giay tu dau canh, chi co the lui muon hon). Moi chuyen dong tinh tu thoi gian
      // cua canh nen tua lui van dung. fn co the tu them phan tu SVG vao nhom (tham so g) cho chuyen dong rieng.
      // kieu: "quay" (o.tam, o.toc vong/giay), "lac" (o.tam, o.goc do, o.toc), "nay" (o.cao, o.toc), "phong" (o.tam, o.he, o.toc),
      //       "truot" (o.dx, o.dy, o.thoi giay, o.lap), "nhay" (o.mo do mo thap nhat, o.toc),
      //       hoac ham (u, g) => chuoi transform | undefined (undefined: bo transform, ve tu the vua ve xong); u la giay tu luc bat dau, u = 0 phai la tu the vua ve xong.
      dong(fn, kieu, o2 = {}) {
        const n = s.items.length;
        const g = api.nhom(fn);
        let k2 = kieu;
        if (typeof kieu !== "function" && !(kieu in DONG)) {
          warnings.push(`canh ${id}: cu dong "${kieu}" khong co (chon ${Object.keys(DONG).join(", ")} hoac mot ham)`);
          k2 = null;
        }
        s.dongs.push({ g, kieu: k2, o: o2, items: s.items.slice(n), t0: 0 });
        return g;
      },

      // Dung but nghi (ban tay giu nguyen) mot luc, de khop nhip loi doc
      wait(sec) { return add({ kind: "wait", dur: sec, nat: sec, explicit: true, set() {}, pt: null }); },
    };
    return api;
  }

  // ---------------------------------------------------------------- thoi gian
  function resolve(s) {
    s.items.forEach((it) => {
      if (it.measure) it.measure();
      if (it.dur != null) it.explicit = true;
      // nhip but: rieng tung net (o2.nhip) hoac chung ca khung (createStage opts.nhip); hop quet (wipe) giu deu
      const m = it.nhip || opts.nhip || "deu";
      if (!(m in NHIP)) {
        const msg = `nhip "${m}" khong co (chon deu, nhe, manh); dung deu`;
        if (!warnings.includes(msg)) warnings.push(msg);
      }
      it.pa = it.kind === "wipe" || it.kind === "wait" ? 0 : (NHIP[m] || 0);
    });
    const life = s.end - s.start;
    const last = scenes[scenes.length - 1] === s;
    s.items.forEach((it) => { if (it.san) { it.start = -1; it.dur = 0.5; } });
    const real = s.items.filter((it) => it.kind !== "wait" && !it.san);
    const tail = s.fo + 0.3;
    if (s.draw == null) s.draw = Math.max(1.2, life - s.delay - tail - T_OUT);
    const hasAt = s.items.some((it) => it.at != null);
    const travel = real.length ? T_IN + (real.length - 1) * T_MOVE : 0;
    const fixed = s.items.reduce((a, it) => a + (!it.san && it.explicit ? it.dur : 0), 0);
    const flow = s.items.reduce((a, it) => a + (it.san || it.explicit ? 0 : it.nat), 0);
    const f = hasAt || flow === 0 ? 1 : clamp((s.draw - travel - fixed) / flow, 0.35, 2.0);
    // xep lich; neu khong kip thi rut ngan cac net/chu (khong dung co to anh) cho vua canh
    s.items.forEach((it) => { if (!it.san && it.kind !== "wait") { if (!it.explicit) it.dur = it.nat * f; it.base = it.dur; } });
    const plan = (g) => {
      let cur = s.delay, first = true;
      for (const it of s.items) {
        if (it.san) continue;
        if (it.kind === "wait") { it.start = cur; cur += it.dur * g; continue; }
        it.tr = first ? T_IN : T_MOVE * (it.kind === "paint" ? 1 : Math.max(g, 0.55));
        first = false;
        it.start = cur + it.tr;
        if (it.at != null) it.start = Math.max(it.start, it.at);
        if (it.kind !== "paint") it.dur = it.base * g;
        cur = it.start + it.dur;
      }
      return cur;
    };
    let g = 1, cur = plan(1);
    while (cur + T_OUT > life - 0.2 && g > 0.22) { g -= 0.02; cur = plan(g); }
    if (g < 0.999 && typeof console !== "undefined") console.log("[fit] " + s.id + " g=" + g.toFixed(2));
    s.fit = g;
    s.drawEnd = cur;
    for (const m of s.dongs) {
      const xong = m.items.reduce((a, it) => (it.san || it.kind === "wait" ? a : Math.max(a, it.start + it.dur)), 0);
      m.t0 = Math.max(xong, m.o.at || 0);
      if (m.t0 > life - s.fo - 0.3) warnings.push(`canh ${s.id}: cu dong bat dau luc ${m.t0.toFixed(2)}s, canh dai ${life.toFixed(2)}s nen khong kip thay`);
    }
    if (cur + T_OUT > life + 0.05 && real.length) {
      const msg = `canh ${s.id}: ve xong luc ${cur.toFixed(2)}s nhung canh chi dai ${life.toFixed(2)}s (them bot net hoac keo dai canh)`;
      warnings.push(msg);
      if (typeof console !== "undefined") console.warn("[venet] " + msg);
    }
  }

  function finalize() {
    scenes.sort((a, b) => a.start - b.start);
    scenes.forEach((s, i) => {
      s.last = i + 1 === scenes.length;
      if (s.end == null) s.end = !s.last ? scenes[i + 1].start : (opts.duration || s.start + 8);
    });
    // Bang chung: canh co tiep: "phai" | "trai" | "xuong" | "len" nam canh canh truoc tren cung mot to giay,
    // camera truot sang, canh truoc khong bi xoa; bang chi mo di sau canh cuoi cua bang
    scenes.forEach((s, i) => {
      const prev = scenes[i - 1], dir = s.tiep ? DIR[s.tiep] : null;
      if (s.tiep && !dir) warnings.push(`canh ${s.id}: tiep "${s.tiep}" khong co (chon phai, trai, xuong, len); tinh la canh moi`);
      if (s.tiep && dir && !prev) warnings.push(`canh ${s.id}: tiep nhung khong co canh truoc; tinh la canh moi`);
      if (dir && prev) {
        s.from = prev; s.bx = prev.bx + dir[0] * W; s.by = prev.by + dir[1] * H; s.board = prev.board;
        s.g.setAttribute("transform", `translate(${f1(s.bx)} ${f1(s.by)})`);
      } else {
        s.from = null; s.bx = 0; s.by = 0; s.board = { first: s, last: s };
      }
      s.board.last = s;
    });
    scenes.forEach((s) => { s.fo = s.board.last === s && !s.last ? s.fadeOut : 0; });
    hasBoard = scenes.some((s) => s.from);
    scenes.forEach(resolve);
    finalized = true;
    // Bao cao thoi gian de scripts/ve_net_kiem_tra.sh doc ra (khong anh huong hinh)
    writeReport();
  }

  function writeReport() {
    svg.setAttribute("data-venet-report", JSON.stringify({ scenes: report(), warnings, de_chu: textOverlaps() }));
  }

  // Chu (S.text) bi net khac cua cung canh chay ngang qua: lay diem doc theo net, dem diem roi vao loi hop chu.
  // Chi la goi y (khung bao co the co chu dich). Khong xet net gach chan cua chinh chu, S.write va chu de len chu.
  function textOverlaps() {
    const found = [];
    for (const s of scenes) {
      const texts = s.items.filter((it) => it.kind === "wipe" && it.el.tagName === "text");
      const lines = s.items.filter((it) => it.kind === "stroke" && !it.lazy && it.len > 0);
      for (const tx of texts) {
        const b = tx.el.getBBox();
        const x0 = b.x + 4, x1 = b.x + b.width - 4, y0 = b.y + b.height * 0.22, y1 = b.y + b.height * 0.8;
        const hit = lines.some((ln) => {
          let n = 0;
          for (let L = 0; L <= ln.len; L += 6) {
            const p = ln.el.getPointAtLength(L);
            if (p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1 && ++n >= 2) return true;
          }
          return false;
        });
        if (hit) found.push({ canh: s.id, chu: tx.el.textContent });
      }
    }
    return found;
  }

  // Day camera (push): phong nhe to giay quanh tam canh trong suot canh, tat dinh theo t. s.push = 0 thi khong doi gi.
  const zoomOf = (s, lt) => 1 + (s.push || 0) * ease(clamp(lt / Math.max(0.5, s.end - s.start), 0, 1));
  const toScreen = (s, p, z = 1) => {
    const cx = s.space[0] / 2, cy = s.space[1] / 2;
    return [s.ox + cx * s.k + (p[0] - cx) * s.k * z, s.oy + cy * s.k + (p[1] - cy) * s.k * z];
  };

  // Vi tri camera tren bang chung: dung o canh dang ve, truot (ease) trong T_CAM giay dau cua canh noi tiep
  function camAt(t) {
    let s = null;
    for (const x of scenes) { if (t >= x.start - 0.001) s = x; else break; }
    if (!s) return [0, 0];
    if (s.from) {
      const u = clamp((t - s.start) / T_CAM, 0, 1);
      if (u < 1) { const e = ease(u); return [s.from.bx + (s.bx - s.from.bx) * e, s.from.by + (s.by - s.from.by) * e]; }
    }
    return [s.bx, s.by];
  }

  function handAt(s, lt) {
    const out = [W * 1.08, H * 1.12];
    const real = s.items.filter((it) => it.kind !== "wait" && !it.san);
    if (!s.hand || !real.length) return null;
    let prev = out;
    const zz = zoomOf(s, lt);
    const toScreenZ = (q, p) => toScreen(q, p, zz);
    const arc = (p, q, e) => { const dd = Math.hypot(q[0] - p[0], q[1] - p[1]); const up = Math.min(60, dd * 0.18) * Math.sin(Math.PI * e); return [p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e - up]; };
    for (let i = 0; i < real.length; i++) {
      const it = real[i];
      const a = toScreenZ(s, it.pt(0));
      const t0 = it.start - it.tr;
      if (lt < t0) return i === 0 ? null : prev.concat([0]);
      if (lt < it.start) {
        const e = ease((lt - t0) / it.tr);
        const lift = i === 0 ? 1 - e : Math.sin(Math.PI * e);
        return arc(prev, a, e).concat([lift]);
      }
      if (lt <= it.start + it.dur) return toScreenZ(s, it.pt(pace(it.pa, (lt - it.start) / it.dur))).concat([0]);
      prev = toScreenZ(s, it.pt(1));
    }
    const t1 = real[real.length - 1].start + real[real.length - 1].dur;
    if (lt > t1 + T_OUT) return null;
    const e = ease((lt - t1) / T_OUT);
    return arc(prev, out, e).concat([e]);
  }

  function render(t) {
    if (!finalized) finalize();
    let cur = null;
    for (const s of scenes) {
      const bd = s.board.last;
      const vis = t >= s.start - 0.001 && t < bd.end;
      if (!vis) { s.g.setAttribute("opacity", 0); continue; }
      const toEnd = bd.end - t;
      const o = bd.fo > 0 && toEnd < bd.fo ? toEnd / bd.fo : 1;
      s.g.setAttribute("opacity", clamp(o, 0, 1).toFixed(3));
      const lt = t - s.start;
      if (s.push) {
        const z = zoomOf(s, lt), cx = s.space[0] / 2, cy = s.space[1] / 2;
        s.c.setAttribute("transform", `translate(${f1(s.ox + cx * s.k * (1 - z))} ${f1(s.oy + cy * s.k * (1 - z))}) scale(${(s.k * z).toFixed(4)})`);
      }
      for (const it of s.items) {
        if (it.kind === "wait") continue;
        if (it.measure) it.measure();
        it.set(pace(it.pa, (lt - it.start) / it.dur));
      }
      for (const m of s.dongs) {
        if (!m.kieu) continue;
        const u = Math.max(0, lt - m.t0), k = Math.min(1, u / 0.3);
        const tr = typeof m.kieu === "function" ? m.kieu(u, m.g) : DONG[m.kieu](u, k, m.o, m.g);
        // ham rieng tra ve undefined: bo transform (ve tu the vua ve xong), khong giu transform cua khung render truoc
        if (tr) m.g.setAttribute("transform", tr); else m.g.removeAttribute("transform");
      }
      cur = s;
    }
    const cam = hasBoard ? camAt(t) : [0, 0];
    if (hasBoard) layer.setAttribute("transform", `translate(${f1(-cam[0])} ${f1(-cam[1])})`);
    const pos = cur ? handAt(cur, t - cur.start) : null;
    if (pos && hasBoard) { pos[0] += cur.bx - cam[0]; pos[1] += cur.by - cam[1]; }
    if (pos && cur.hand === "but") {
      // cay but: nghieng ve ben phai theo vi tri ngang, nhac len thi dung hon va bong xa hon; rung rat nhe nhu tay cam
      handG.setAttribute("opacity", 0); penG.setAttribute("opacity", 1);
      const lift = pos[2] || 0, kk = handScale / 1.2 * (1 + 0.1 * lift);
      const ang = 26 + 8 * (pos[0] / W - 0.5) - 7 * lift + 1.2 * Math.sin(t * 1.7) + 0.6 * Math.sin(t * 3.9);
      const x = pos[0] + 0.5 * (0.8 * Math.sin(t * 23.0) + 0.5 * Math.sin(t * 37.0)) * (1 - lift), y = pos[1] + 0.4 * Math.cos(t * 19.0) * (1 - lift);
      penG.__pen.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(2)}) scale(${kk.toFixed(3)})`);
      const so = (7 + 26 * lift) * kk;
      penG.__sh.setAttribute("opacity", (0.2 - 0.08 * lift).toFixed(3));
      penG.__sh.setAttribute("transform", `translate(${(x + so).toFixed(1)} ${(y + so * 1.1).toFixed(1)}) rotate(${(ang + 4).toFixed(2)}) scale(${kk.toFixed(3)})`);
    } else if (pos) {
      penG.setAttribute("opacity", 0);
      handG.setAttribute("opacity", 1);
      const lift = pos[2] || 0;
      // co tay xoay theo vi tri ngang tren giay, rung rat nhe (ham cua t, tat dinh)
      const ang = -7 + 12 * (pos[0] / W) + 0.9 * Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.9);
      const jx = 0.8 * Math.sin(t * 23.0) + 0.5 * Math.sin(t * 37.0), jy = 0.8 * Math.cos(t * 19.0);
      const sc = handScale * (1 + 0.05 * lift);
      const x = pos[0] + jx * (1 - lift), y = pos[1] + jy * (1 - lift);
      hand.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(2)}) scale(${sc.toFixed(3)})`);
      const so = (10 + 34 * lift) * handScale;
      shade.setAttribute("opacity", (0.16 - 0.07 * lift).toFixed(3));
      shade.setAttribute("transform", `translate(${(x + so).toFixed(1)} ${(y + so * 1.15).toFixed(1)}) rotate(${ang.toFixed(2)}) scale(${sc.toFixed(3)})`);
    } else {
      handG.setAttribute("opacity", 0); penG.setAttribute("opacity", 0);
    }
  }

  // Bao cao thoi gian tung canh: de agent kiem tra ve co kip khong
  function report() {
    if (!finalized) finalize();
    // ev: thoi diem (giay, tinh tu dau video) va do dai tung net, de scripts/tieng_but.py dung tieng but
    return scenes.map((s) => ({
      id: s.id, fit: s.fit, start: s.start, end: s.end, drawEnd: +(s.start + s.drawEnd).toFixed(2), items: s.items.length,
      giu: +Math.max(0, s.end - s.fo - s.start - s.drawEnd).toFixed(2),
      ev: s.items.filter((it) => it.kind !== "wait" && !it.san).map((it) => ({ t: +(s.start + it.start).toFixed(3), d: +it.dur.toFixed(3), k: it.kind })),
    }));
  }

  // Font tai xong thi do lai chu va ve lai khung hien tai
  let lastT = 0;
  const baseRender = render;
  const stage = {
    scene, W, H, portrait, area, warnings, report,
    render(t) { lastT = t; baseRender(t); },
    pick: (p, l) => (portrait ? p : l),
  };
  if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { if (finalized) { stage.render(lastT); writeReport(); } });
  }
  return stage;
}
