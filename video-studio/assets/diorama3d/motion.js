// motion.js: thu vien chuyen dong dung chung cho nhan vat que (que.js) va nhan vat 3D (actor3d.js).
// Chuyen dong la HAM CUA THOI GIAN (khong giu trang thai) nen tua lui, chup khung, render song song deu dung.
//
// Dung:
//   import {Track} from "./motion.js";
//   const tr=new Track({x:0,seed:1})                // seed lech pha thở/chop mat giua cac nhan vat
//     .walk(0.3,{dx:1.6,dur:1.6})                    // di sang phai 1,6 chieu cao nguoi
//     .jump(2.2,{h:0.5,dur:0.9})
//     .wave(3.3,{dur:1.5}).walk(5,{dx:-1.6,dur:1.6}); // di nguoc lai
//   const P=tr.at(t);                                // tu the tai thoi diem t (giay tu luc bat dau)
//
// Don vi: x, y tinh bang CHIEU CAO NGUOI (1 = tu chan toi dinh dau); y duong la len. Goc la radian.
// Tu the P (mac dinh 0 = dung nghi, tay buong xuoi):
//   x y          vi tri lech so voi cho dung (y: nhay len)         dir  huong mat (+1 phai, -1 trai), yaw xoay nguoi quanh truc dung
//   rot          nga/nam (quanh chan)       lean  nghieng than ve phia truoc (+)    crouch  ngoi xuong 0..1
//   head nod hy  nghieng dau / gat dau / quay dau trai phai        mouth 0..1 do mo mieng      eyes 1 mo, 0 nham
//   aL fL eL aR fR eR   tay trai/phai (trai = ben trai man hinh): a gio ra ben (rad, 0 = tu the nghi, +2 la gio len cao),
//                       f vung ra truoc (+) hoac ra sau (-), e gap khuyu (>=0)
//   bL gL kL bR gR kR   chan trai/phai: b dang ngang, g buoc ra truoc (+), k gap goi (>=0)

export const KEYS = ["x","y","rot","lean","crouch","head","nod","hy","mouth","eyes","yaw",
  "aL","fL","eL","aR","fR","eR","bL","gL","kL","bR","gR","kR"];
const ZERO = () => { const o = {}; KEYS.forEach(k => o[k] = 0); o.eyes = 1; return o; };
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const sm = (p) => { p = cl(p); return p * p * (3 - 2 * p); };
const lerp = (a, b, k) => a + (b - a) * k;

// nhip chop mat: mo gan nhu luon, chop nhanh moi ~3 giay
const blink = (t, seed) => { const p = ((t + seed * 0.77) % 3.1) / 3.1; return p > 0.955 ? 0.12 : 1; };

export function idle(t, seed = 0) {
  const p = ZERO(), w = t * 1.9 + seed * 2.3;
  p.y = sin(w) * 0.006; p.lean = sin(t * 0.9 + seed) * 0.018; p.head = sin(t * 0.7 + seed * 1.3) * 0.05; p.hy = sin(t * 0.5 + seed) * 0.12;
  p.nod = sin(t * 0.6 + seed * 0.4) * 0.03;
  p.fL = sin(w + 1) * 0.03; p.fR = -sin(w + 1) * 0.03; p.aL = p.aR = sin(w) * 0.025;
  p.eyes = blink(t, seed);
  return p;
}

// Moi dong tac: (u giay tu luc bat dau, d tong thoi gian, o tuy chon) => tu the (chi can neu truong thay doi)
const CARRY = { fL: 1.1, fR: 1.1, aL: -0.3, aR: -0.3, eL: 1.5, eR: 1.5 };
export const ACTIONS = {
  stand: () => ({}),
  walk(u, d, o) {
    const rate = o.rate || 2.1, ph = u * rate * TAU, s = sin(ph), c = cos(ph), amp = o.amp || 1;
    return { gL: s * 0.55 * amp, gR: -s * 0.55 * amp, kL: 0.55 * max(0, c) * amp, kR: 0.55 * max(0, -c) * amp,
      fL: -s * 0.45 * amp, fR: s * 0.45 * amp, eL: 0.25, eR: 0.25, y: abs(s) * 0.022 * amp, lean: 0.04, hy: 0, head: sin(ph) * 0.03,
      ...(o.carry ? CARRY : {}) };   // o.carry: oi tay om vat truoc nguc khi di
  },
  run(u, d, o) {
    const rate = o.rate || 3.0, ph = u * rate * TAU, s = sin(ph), c = cos(ph);
    return { gL: s * 0.95, gR: -s * 0.95, kL: 1.15 * max(0, c) + 0.2, kR: 1.15 * max(0, -c) + 0.2,
      fL: -s * 0.9, fR: s * 0.9, eL: 1.4, eR: 1.4, y: abs(s) * 0.06, lean: 0.16, head: -0.04, ...(o.carry ? CARRY : {}) };
  },
  jump(u, d, o) {
    const h = o.h == null ? 0.5 : o.h, v = u / d, a = 0.2, b = 0.82;
    if (v < a) { const k = sm(v / a); return { crouch: 0.75 * k, fL: -0.6 * k, fR: -0.6 * k, lean: 0.2 * k, eL: 0.5 * k, eR: 0.5 * k }; }
    if (v < b) { const q = (v - a) / (b - a), up = 4 * q * (1 - q);
      return { y: h * up, aL: 2.1 * sm(q * 3), aR: 2.1 * sm(q * 3), kL: 0.7 * up, kR: 0.7 * up, gL: 0.25 * up, gR: -0.15 * up, lean: -0.05, mouth: 0.6, head: -0.1 }; }
    const k = sm((v - b) / (1 - b)); return { crouch: 0.6 * (1 - k), lean: 0.15 * (1 - k), aL: 1.0 * (1 - k), aR: 1.0 * (1 - k), eL: 0.4 * (1 - k), eR: 0.4 * (1 - k) };
  },
  hop(u, d, o) {
    const v = (u * (o.rate || 2.4)) % 1, up = 4 * v * (1 - v), h = o.h == null ? 0.12 : o.h;
    return { y: h * up, kL: 0.5 * up, kR: 0.5 * up, aL: 0.5 + 0.6 * up, aR: 0.5 + 0.6 * up, eL: 0.4, eR: 0.4, crouch: 0.2 * (1 - up) };
  },
  wave(u, d, o) {
    const R = (o.arm || "R") === "R", k = sm(min(u / 0.3, 1)), sw = sin(u * 13) * 0.4, p = { head: 0.08, lean: 0.02, mouth: 0.4 };
    if (R) Object.assign(p, { aR: 1.95 * k, eR: 0.5 * k + sw * k, fR: 0.1 }); else Object.assign(p, { aL: 1.95 * k, eL: 0.5 * k + sw * k, fL: 0.1 });
    return p;
  },
  cheer(u, d, o) {
    const s = sin(u * 9), up = abs(s);
    return { aL: 2.15 + s * 0.15, aR: 2.15 - s * 0.15, eL: 0.25, eR: 0.25, y: 0.08 * up, kL: 0.3 * up, kR: 0.3 * up, mouth: 0.9, head: -0.1, lean: -0.05 };
  },
  clap(u, d, o) {
    const c = 0.5 + 0.5 * sin(u * 15);
    return { fL: 1.0, fR: 1.0, aL: -0.55 + 0.15 * c, aR: -0.55 + 0.15 * c, eL: 1.2, eR: 1.2, mouth: 0.5, head: 0.05 };
  },
  point(u, d, o) {
    const R = (o.arm || "R") === "R", k = sm(min(u / 0.25, 1)), p = { lean: 0.05, head: 0.05, mouth: 0.3 };
    if (R) Object.assign(p, { fR: 1.55 * k, aR: 0.15 * k }); else Object.assign(p, { fL: 1.55 * k, aL: 0.15 * k });
    return p;
  },
  shrug(u, d, o) {
    const k = sm(min(u / 0.3, 1)) * (1 - sm(max(0, (u - d + 0.3) / 0.3)));
    return { aL: 0.55 * k, aR: 0.55 * k, eL: 1.3 * k, eR: 1.3 * k, head: 0.15 * k, y: 0.015 * k, mouth: 0.2 };
  },
  think(u, d, o) {
    const k = sm(min(u / 0.4, 1));
    return { fR: 1.5 * k, eR: 2.3 * k, aR: -0.3 * k, head: 0.16 * k, nod: 0.1 * k, hy: -0.2 * k + sin(u * 1.5) * 0.08, eyes: 1 };
  },
  bow(u, d, o) {
    const v = u / d, k = sin(cl(v) * Math.PI);
    return { lean: 0.75 * k, nod: 0.3 * k, fL: 0.2 * k, fR: 0.2 * k, kL: 0.1 * k, kR: 0.1 * k, eyes: k > 0.5 ? 0.1 : 1 };
  },
  sit(u, d, o) {
    const k = sm(min(u / 0.35, 1));
    return { crouch: 1.0 * k, gL: 0.5 * k, gR: 0.5 * k, kL: 0.0, kR: 0.0, fL: 0.7 * k, fR: 0.7 * k, eL: 0.6 * k, eR: 0.6 * k, lean: -0.05 * k };
  },
  dance(u, d, o) {
    const s = sin(u * 7), c = cos(u * 7), up = abs(s);
    return { x: 0.03 * c, y: 0.07 * up, kL: 0.35 * up, kR: 0.35 * (1 - up), aL: 1.2 + 0.9 * s, aR: 1.2 - 0.9 * s, eL: 0.5, eR: 0.5, lean: 0.1 * s, head: 0.2 * s, yaw: 0.35 * s, mouth: 0.6 };
  },
  scared(u, d, o) {
    const k = sm(min(u / 0.15, 1));
    return { x: sin(u * 45) * 0.006, aL: 1.2 * k, aR: 1.2 * k, fL: 0.5 * k, fR: 0.5 * k, eL: 2.0 * k, eR: 2.0 * k, crouch: 0.25 * k, kL: 0.3 * k, kR: 0.3 * k, lean: -0.12 * k, mouth: 0.8, eyes: 1 };
  },
  laugh(u, d, o) {
    const s = sin(u * 17), k = sm(min(u / 0.2, 1));
    return { y: 0.012 * s * k, lean: -0.12 * k, head: -0.1 * k, nod: -0.15 * k, fL: 0.7 * k, fR: 0.7 * k, eL: 1.8 * k, eR: 1.8 * k, aL: -0.2 * k, aR: -0.2 * k, mouth: 0.5 + 0.5 * abs(s), eyes: 0.15 };
  },
  cry(u, d, o) {
    const s = sin(u * 12), k = sm(min(u / 0.3, 1));
    return { nod: 0.35 * k, head: 0.1 * k, fL: 1.3 * k, fR: 1.3 * k, eL: 2.3 * k, eR: 2.3 * k, aL: -0.4 * k, aR: -0.4 * k, y: 0.008 * s * k, lean: 0.12 * k, eyes: 0.2, mouth: 0.3 + 0.3 * abs(s) };
  },
  talk(u, d, o) {
    const amp = o.amp == null ? 1 : o.amp, m = cl(0.15 + 0.85 * abs(sin(u * 11 + sin(u * 2.3) * 3)) * (0.6 + 0.4 * sin(u * 1.7 + 1)));
    const g = sin(u * 2.4), g2 = sin(u * 3.1 + 1.3);
    return { mouth: m * amp, nod: sin(u * 4.2) * 0.07, head: sin(u * 1.9) * 0.08, hy: sin(u * 0.9) * 0.2,
      fR: 0.55 + 0.45 * g, eR: 1.0 + 0.4 * g, aR: 0.1 + 0.3 * max(0, g2), fL: 0.25 + 0.25 * g2, eL: 0.8 + 0.3 * g2, aL: 0.05 + 0.2 * max(0, g), lean: 0.02 * g };
  },
  nod: (u) => ({ nod: sin(u * 10) * 0.25, mouth: 0.05 }),
  shake: (u) => ({ hy: sin(u * 11) * 0.5, head: sin(u * 11) * 0.05 }),
  sleep(u, d, o) { const k = sm(min(u / 0.6, 1)); return { head: 0.3 * k, nod: 0.3 * k + sin(u * 1.6) * 0.04, lean: 0.06 * k, eyes: 0.0, y: sin(u * 1.6) * 0.008 }; },
  stretch(u, d, o) { const k = sin(cl(u / d) * Math.PI); return { aL: 2.5 * k, aR: 2.5 * k, lean: -0.12 * k, y: 0.03 * k, nod: -0.2 * k, mouth: 0.8 * k, eyes: 1 - 0.8 * k }; },
  carry(u, d, o) { const k = sm(min(u / 0.3, 1)); return { fL: 1.1 * k, fR: 1.1 * k, aL: -0.3 * k, aR: -0.3 * k, eL: 1.5 * k, eR: 1.5 * k, lean: -0.05 * k }; },
  turn: (u, d) => ({ yaw: sm(u / d) * TAU }),
  lie(u, d, o) { const k = sm(min(u / 0.35, 1)); return { rot: 1.5 * k, y: -0.04 * k + sin(u * 1.6) * 0.006, eyes: 1 - k * 0.9, nod: 0.04 * sin(u * 1.6) }; },
  fall(u, d, o) { const v = cl(u / 0.45), k = v * v; return { rot: 1.5 * k, lean: 0.2 * (1 - k), aL: 1.6 * (1 - k), aR: 1.6 * (1 - k), y: -0.04 * k, mouth: 0.8, eyes: 1 }; },
};
// thoi gian mac dinh cua dong tac khi khong ghi dur
const DUR = { walk: 1.5, run: 1.2, jump: 0.9, hop: 1.5, wave: 1.5, cheer: 1.5, clap: 1.5, point: 1.2, shrug: 1.1, think: 2, bow: 1.2,
  sit: 2, dance: 2.5, scared: 1.5, laugh: 1.5, cry: 2, talk: 2, nod: 0.8, shake: 0.9, sleep: 3, stretch: 1.6, carry: 2, turn: 0.9,
  lie: 2, fall: 1, stand: 1 };

export class Track {
  // o: x (vi tri dau, chieu cao nguoi), dir (+1 phai / -1 trai), seed, unit (px tren 1 chieu cao nguoi; dung de nhap dxPx/dyPx)
  constructor(o = {}) { this.cues = []; this.x0 = o.x || 0; this.dir0 = o.dir || 1; this.seed = o.seed || 0; this.unit = o.unit || 0; }
  // Them dong tac: t giay bat dau. o: dur, dx (di chuyen ngang trong luc lam, chieu cao nguoi), dxPx, face (+1/-1), cac tuy chon cua dong tac (h, arm, rate, amp)
  add(t, name, o = {}) {
    if (!ACTIONS[name]) throw new Error("motion: khong co dong tac " + name + " (co: " + Object.keys(ACTIONS).join(", ") + ")");
    const c = { t, name, o: Object.assign({}, o), dur: o.dur || DUR[name] || 1 };
    if (o.dxPx != null) c.o.dx = o.dxPx / (this.unit || 1);
    this.cues.push(c); this.cues.sort((a, b) => a.t - b.t); return this;
  }
  at(t) {
    const P = idle(t, this.seed);
    let x = this.x0, dir = this.dir0, act = null;
    for (const c of this.cues) {
      const dx = c.o.dx || 0, end = c.t + c.dur;
      if (t >= c.t && t < end) act = c;
      if (c.o.face) { if (t >= c.t) dir = c.o.face; }
      if (dx) {
        const f = t >= end ? 1 : t <= c.t ? 0 : (c.name === "walk" || c.name === "run" ? (t - c.t) / c.dur : sm((t - c.t) / c.dur));
        x += dx * f; if (t > c.t) dir = dx > 0 ? 1 : -1;
      }
    }
    if (act) {
      const u = t - act.t, d = act.dur, o = act.o;
      let oo = o;
      if (o.dx && (act.name === "walk" || act.name === "run") && !o.rate) {   // nhip chan theo van toc
        const v = abs(o.dx) / d, rate = act.name === "walk" ? cl(v / 0.55, 1.3, 3.4) : cl(v / 1.1, 2.4, 4.2);
        oo = Object.assign({}, o, { rate });
      }
      const A = Object.assign(ZERO(), ACTIONS[act.name](u, d, oo));
      const b = min(0.18, d * 0.3), w = sm(min(u / b, (d - u) / b, 1));
      for (const k of KEYS) P[k] = lerp(P[k], A[k], w);
      if (A.eyes === 1 && act.name !== "sleep") P.eyes = min(P.eyes, blink(t, this.seed));
    }
    P.x += x; P.dir = dir; return P;
  }
}
for (const n of Object.keys(ACTIONS)) if (n !== "stand") Track.prototype[n] = function (t, o) { return this.add(t, n, o); };
