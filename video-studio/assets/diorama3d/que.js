// que.js: anh que (nguoi que cua ve-net) cu dong TU DO: di qua di lai, chay, nhay, vay tay, nhieu dong tac (xem motion.js).
// Dung trong script canh ve-net (sau import VN, K, V); thu vien duoc chep vao build cung motion.js.
//
//   import * as Q from "./que.js";
//   const tr = Q.track({ s: 95 })                       // s = co nguoi (tham so thu 3 cua S.person)
//        .walk(0.2, { dxPx: 300, dur: 1.4 })            // di sang phai 300 px
//        .wave(1.8, { dur: 1.4 }).jump(3.3, { h: 0.5 });
//   Q.add(S1, { x: 430, y: 620, s: 95, color: "ink", track: tr });   // but ve nguoi que, ve xong thi cu dong
//
// Thoi gian cua track tinh tu luc ve xong (giong S.dong). Dong tac: walk run jump hop wave cheer clap point shrug think bow sit
// dance scared laugh cry talk nod shake sleep stretch carry turn lie fall. Tu the dau tien trung khit hinh vua ve (khong nhay hinh).
import { Track } from "./motion.js";

export function track(o = {}) { const t = new Track(Object.assign({}, o, { unit: (o.s || 95) * 1.8 })); return t; }

const LEG = [0.357, 0.357], ARM = [0.264, 0.264], B_LEG = 0.43, B_ARM = 0.92;
const NS = "http://www.w3.org/2000/svg";

function pts(P, s, ground) {
  const d = P.dir || 1, J = {};
  const hip = [0, 0.2], neck = [0, -0.48], shd = [0, -0.34], hd = [0, -0.72];
  const rotAbout = (p, c, a) => { const ca = cos(a), sa = sin(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca]; };
  // chan: crouch quy ra goc hong/goi
  const leg = (side) => {
    const sg = side ? 1 : -1, b = side ? P.bR : P.bL, g = (side ? P.gR : P.gL) + 1.0 * P.crouch, k = (side ? P.kR : P.kL) + 1.9 * P.crouch;
    const th = sg * (B_LEG + b) + d * g, th2 = th - d * k;
    const kn = [hip[0] + LEG[0] * sin(th), hip[1] + LEG[0] * cos(th)];
    return [hip.slice(), kn, [kn[0] + LEG[1] * sin(th2), kn[1] + LEG[1] * cos(th2)]];
  };
  J.legL = leg(0); J.legR = leg(1);
  // than tren: nghieng quanh hong
  const la = P.lean * d, up = (p) => rotAbout(p, hip, la);
  const arm = (side) => {
    const sg = side ? 1 : -1, a = side ? P.aR : P.aL, f = side ? P.fR : P.fL, e = side ? P.eR : P.eL;
    const A = sg * (B_ARM + a) + d * f, B = A + sg * e;
    const sh = up(shd), el = [sh[0] + ARM[0] * sin(A - la), sh[1] + ARM[0] * cos(A - la)];
    // quay than tren quanh hong lam vector tay quay cung chieu: goc tuyet doi = goc - nghieng
    const B2 = B - la; return [sh, el, [el[0] + ARM[1] * sin(B2), el[1] + ARM[1] * cos(B2)]];
  };
  J.armL = arm(0); J.armR = arm(1);
  J.neck = up(neck); J.hip = hip.slice();
  const hc = rotAbout(up(hd), J.neck, (P.head + P.nod * 0.5 * d) * 1.0);
  J.head = hc;
  // dat chan xuong dat (tinh tu bàn chan thap nhat) roi cong nhay/di chuyen
  const feet = [J.legL[2][1], J.legR[2][1]], low = max(feet[0], feet[1]), dyG = ground - low;
  // quay ca nguoi (nga) quanh diem chan
  const all = [];
  const put = (p) => { all.push(p); return p; };
  for (const k of ["legL", "legR", "armL", "armR"]) J[k] = J[k].map(put);
  J.neck = put(J.neck); J.hip = put(J.hip); J.head = put(J.head);
  all.forEach((p) => { p[1] += dyG; });
  const foot = [0, ground];
  if (P.rot) all.forEach((p) => { const q = rotAbout(p, foot, P.rot * d); p[0] = q[0]; p[1] = q[1]; });
  const X = P.x * 1.8, Y = -P.y * 1.8;
  all.forEach((p) => { p[0] = (p[0] + X) * s; p[1] = (p[1] + Y) * s; });
  J.r = 0.22 * s; return J;
}
const sin = Math.sin, cos = Math.cos, max = Math.max;

// S: canh ve-net (S1). o: x, y (nhu S.person), s, color, w (do day net), track. Tra ve nhom <g>.
export function add(S, o) {
  const { x, y, s, track: tr } = o;
  const color = o.color || "ink";
  const g = S.dong(() => S.person(x, y, s, o.w ? { color, w: o.w } : { color }), (u, grp) => {
    let R = grp.__que;
    if (!R) {
      const orig = Array.from(grp.childNodes);
      const first = orig.find((n) => n.getAttribute && n.getAttribute("stroke")) || orig[0];
      const st = { fill: "none", stroke: first.getAttribute("stroke"), "stroke-width": first.getAttribute("stroke-width") || 6, "stroke-linecap": "round", "stroke-linejoin": "round" };
      const mk = (tag) => { const e = document.createElementNS(NS, tag); for (const k in st) e.setAttribute(k, st[k]); e.setAttribute("display", "none"); grp.appendChild(e); return e; };
      R = grp.__que = { orig, head: mk("circle"), body: mk("path"), arms: mk("path"), legs: mk("path"), shown: null };
    }
    const show = u > 0;
    if (R.shown !== show) {
      R.shown = show;
      R.orig.forEach((n) => n.setAttribute ? (show ? n.setAttribute("display", "none") : n.removeAttribute("display")) : 0);
      [R.head, R.body, R.arms, R.legs].forEach((e) => show ? e.removeAttribute("display") : e.setAttribute("display", "none"));
    }
    if (!show) return;
    const P = tr.at(u), J = pts(P, s, 0.85), ox = x, oy = y, f = (p) => `${(ox + p[0]).toFixed(1)} ${(oy + p[1]).toFixed(1)}`;
    R.head.setAttribute("cx", (ox + J.head[0]).toFixed(1)); R.head.setAttribute("cy", (oy + J.head[1]).toFixed(1)); R.head.setAttribute("r", J.r.toFixed(1));
    R.body.setAttribute("d", `M${f(J.neck)} L${f(J.hip)}`);
    R.arms.setAttribute("d", `M${f(J.armL[2])} L${f(J.armL[1])} L${f(J.armL[0])} L${f(J.armR[1])} L${f(J.armR[2])}`);
    R.legs.setAttribute("d", `M${f(J.legL[2])} L${f(J.legL[1])} L${f(J.hip)} L${f(J.legR[1])} L${f(J.legR[2])}`);
  });
  return g;
}
