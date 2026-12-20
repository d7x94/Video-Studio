// Vi du: "Con Cho Cap Vi" (56,7 giay). Cach dung canh2d.js (K = CANH2D) va CUE (cue.json -> cue.js, giay tuyet doi theo loi doc).
// lap.py dan canh2d.js, cue.js roi file nay vao khoi SETUP; khong can import. Moi thu la ham thuan cua t.
const K = CANH2D, { clamp, sm, lerp, f2, keysL, mk, grp } = K;
const M = window.MOI;

// ---------------- hang so the gioi
const GROUND = 1560, yH = 1625, yD = 1595, yV = 1570, S_H = 1.9, S_V = 1.8, S_D = 1.5;
const A_H = window.CHIBIPY_BIEN_THE["anh-hung"].meta;
const vH = 2.3 * A_H.speed * S_H, vWalk = A_H.speed * S_H, vV = 2.3 * 94 * S_V;
const XH0 = 600, RUNS = [[0, CUE.dung_het], [CUE.chay_lai, CUE.den_ben]];
const runTime = (t) => { let s = 0; for (const [a, b] of RUNS) if (t > a) s += Math.min(t, b) - a; return s; };
const H = (t) => XH0 + vH * runTime(t);
const isRunH = (t) => RUNS.some(([a, b]) => t >= a && t < b);
const X_STOP = H(CUE.den_ben), XS = X_STOP - 180, XB0 = X_STOP + 390, X_END = 9000;
const T_REP = CUE.tua_lai, T_END = CUE.tu_hom_do;
const HB = (t) => 8600 + vWalk * Math.max(0, t - T_REP), HC = (t) => 10500 + vWalk * clamp(t - T_END, 0, 2.7);
const GAP = [[0, 430], [CUE.dung_het, 520], [CUE.chay_lai, 640], [12.4, 650], [16, 720], [20, 640], [21.7, 600], [26, 560], [CUE.den_ben, 240]];
const X_D_IDLE = X_STOP + 240, X_D_SIT = XS + 260;
const T_BUS = CUE.den_ben - 0.4;
const busDx = (t) => { const tau = Math.max(0, t - T_BUS); return tau < 3.2 ? 0.5 * 220 * tau * tau : 0.5 * 220 * 3.2 * 3.2 + 704 * (tau - 3.2); };

// ---------------- cho: quy dao theo t
function dogAt(t) {
  const sp = (fn, t0) => (fn(t0 + 0.03) - fn(t0 - 0.03)) / 0.06;
  let x, dir = 1, mode = "idle", jump = 0, speed = 0, carry = true;
  if (t < CUE.den_ben) {
    const fx = (u) => H(u) + keysL(GAP, u);
    x = fx(t); speed = Math.max(0, sp(fx, t));
    mode = speed > 230 ? "run" : speed > 20 ? "trot" : "idle";
    if (t >= CUE.cho_nhay && t < CUE.cho_nhay + 0.7) jump = 215 * Math.sin(Math.PI * (t - CUE.cho_nhay) / 0.7);
  } else if (t < CUE.nga + 1.2) { x = X_D_IDLE; mode = "idle"; }
  else if (t < CUE.nga + 2.4) { const u = sm((t - CUE.nga - 1.2) / 1.2); x = lerp(X_D_IDLE, X_D_SIT, u); dir = -1; mode = "trot"; speed = 120; }
  else if (t < T_REP) { x = X_D_SIT; dir = -1; mode = t < CUE.nga + 2.6 ? "idle" : "sit"; }
  else if (t < CUE.vi_roi + 0.8) { x = 8500; mode = "sit"; carry = false; }
  else if (t < CUE.vi_roi + 1.0) { x = 8500; mode = "idle"; carry = false; }
  else if (t < CUE.vi_roi + 1.6) { x = lerp(8500, 8860, (t - CUE.vi_roi - 1.0) / 0.6); mode = "run"; speed = 600; carry = false; }
  else if (t < CUE.vi_roi + 1.8) { x = 8860; mode = "idle"; carry = false; }
  else if (t < T_END) { const u = sm(clamp((t - CUE.vi_roi - 1.8) / 1.0, 0, 1)); x = lerp(8860, HB(t) - 230, u); mode = u < 1 ? "run" : "trot"; speed = u < 1 ? 400 : vWalk; }
  else if (t < CUE.ngoai_dau) { x = HC(t) - 260; mode = "trot"; speed = vWalk; carry = false; }
  else { const u = sm(clamp((t - CUE.ngoai_dau) / 0.8, 0, 1)); x = lerp(HC(CUE.ngoai_dau) - 260, HC(CUE.ngoai_dau) - 100, u); mode = u < 1 ? "run" : "idle"; speed = u < 1 ? 380 : 0; carry = false; }
  if (t >= T_END) carry = false;
  if (t >= T_REP && t < CUE.vi_roi + 1.8) carry = false;
  return { x, dir, mode, jump, speed, carry };
}

// ---------------- nguoi ban hang: bat dau chay theo loi ("Chi ban cam..."), nga theo vap cua tung nguoi
const VEND = [
  { id: "chi-cam", st: 3380, ts: CUE.chi_cam, tf: CUE.chi_nga },
  { id: "ong-ca", st: 3900, ts: CUE.ong_ca, tf: CUE.ong_nga },
  { id: "ba-rau", st: 4420, ts: CUE.ba_rau, tf: CUE.ba_nga },
];
for (const v of VEND) v.xf = v.st + vV * (v.tf - v.ts);

// ---------------- lop nen: gach xa (k=0.5), quay hang + via he + den duong (k=1)
const nen = K.nenLop(C, M);   // phong 2.5D 4 lop (xa, giua, gan, tien canh); lop tien canh chi hien tu giay 2,5

const stallOver = { 6: 0, 7: 2, 8: 1 };
const kindOf = (m) => (m in stallOver ? stallOver[m] : (((m + 1) % 4) + 4) % 4);
const groundInst = K.tiles(C.people, M.ground, 10);
const stallInst = []; for (let j = 0; j < 7; j++) stallInst.push({ g: mk("g", {}, C.people), kind: -1 });
const lampInst = K.tiles(C.people, M.lamp, 5);
grp(M.gate, C.people, { transform: `translate(${X_END},${GROUND + 6})` });
const shelterG = grp(M.busstop, C.people, { transform: `translate(${XS},${GROUND + 4})` });
const clockEl = shelterG.querySelector("[data-clock]");
const busG = grp(M.bus, C.people);
const wheels = [...busG.querySelectorAll("[data-wheel]")];

// ---------------- nhan vat (them nguoi ban truoc, anh hung sau cung de dung thu tu lop)
const vend = {};
for (const v of VEND) vend[v.id] = C.add(v.id, { x: v.st, y: yV, scale: S_V, dir: 1 });
const dogO = K.dog(M, C.people);
const heroA = C.add("anh-hung", { x: XH0, y: yH, scale: S_H, dir: 1, until: T_REP });
const heroB = C.add("anh-hung", { x: 8600, y: yH, scale: S_H, dir: 1, from: T_REP, until: T_END });
const heroC = C.add("anh-hung", { x: 10500, y: yH, scale: S_H, dir: 1, from: T_END });

// ---------------- do vat roi / bay
const items = [];
{
  const v1 = VEND[0], v2 = VEND[1], v3 = VEND[2];
  K.ball.them(items, C.front, M.orange, 7, { t0: v1.tf, x0: v1.xf + 40, h0: 190 }, [260, 380, 150, 520, 90, 620, 440], [430, 520, 380, 600, 300, 480, 560], 1.25, "orange");
  items.push(K.ball.solveVx({ kind: "peel", t0: v1.tf, x0: v1.xf + 30, h0: 160, vx: 900, vy: 500, spin: 0, el: grp(M.peel, C.front), sc: 1.5 }, v2.xf - 80));
  K.ball.them(items, C.front, M.fish, 4, { t0: v2.tf, x0: v2.xf + 40, h0: 170 }, [300, 460, 200, 560], [520, 620, 450, 560], 1.15, "fish");
  items.push(K.ball.solveVx({ kind: "fish", t0: v2.tf, x0: v2.xf + 20, h0: 170, vx: 700, vy: 560, spin: 3, el: grp(M.fish, C.front), sc: 1.15 }, v3.xf - 70));
  K.ball.them(items, C.front, M.veg, 4, { t0: v3.tf, x0: v3.xf + 40, h0: 170 }, [280, 420, 180, 520], [500, 600, 420, 560], 1.2, "veg");
}
// vi: bay tu mieng cho vao long (hoi tuong: roi o cong cho)
const wallet = grp(M.wallet, C.front);
const lapTarget = () => ({ x: XS + 30, y: yH - 132 });
const mouthWorld = (d) => d.mode === "sit" ? { x: d.x + d.dir * S_D * 88, y: yD - S_D * 150 } : { x: d.x + d.dir * S_D * 112, y: yD - S_D * 70 };
const WX = HB(CUE.vi_roi) + 40;

// ---------------- hieu ung
const dust = K.dust(C.front, M.puff, 16);
const smoke = K.dust(C.front, M.puff, 18);
const sweatEls = [0, 1].map(() => grp(M.sweat, C.front));
const heartEls = []; for (let k = 0; k < 8; k++) heartEls.push(grp(M.heart, C.front));
const POPS = [
  { t0: CUE.bat_no, t1: CUE.bat_no + 1.75, el: K.pop(C.front, "BẮT NÓ!", 120, "#ffd23a"), at: (t) => ({ x: H(t) + 220, y: yH - 560 }) },
  { t0: VEND[0].tf, t1: VEND[0].tf + 1, el: K.pop(C.front, "ÁI!", 100, "#fff"), at: () => ({ x: VEND[0].xf, y: yV - 520 }) },
  { t0: VEND[1].tf, t1: VEND[1].tf + 1, el: K.pop(C.front, "ỐI!", 100, "#fff"), at: () => ({ x: VEND[1].xf, y: yV - 520 }) },
  { t0: VEND[2].tf, t1: VEND[2].tf + 1, el: K.pop(C.front, "ÚI!", 100, "#fff"), at: () => ({ x: VEND[2].xf, y: yV - 520 }) },
  { t0: CUE.cai_vi_do, t1: CUE.cai_vi_do + 1.4, el: K.pop(C.front, "!", 190, "#ff4b3e"), at: (t) => ({ x: H(t) + 60, y: yH - 570 - 10 * Math.sin((t - CUE.cai_vi_do) * 22) }) },
  { t0: CUE.nga, t1: CUE.nga + 1.2, el: K.pop(C.front, "UỲNH!", 130, "#ffd23a"), at: () => ({ x: X_STOP - 100, y: yH - 330 }) },
  { t0: CUE.vi_roi + 1.95, t1: CUE.vi_roi + 2.65, el: K.pop(C.front, "GÂU!", 96, "#fff"), at: (t) => ({ x: dogAt(t).x + 90, y: yD - 360 }) },
  { t0: CUE.vi_roi + 2.85, t1: CUE.vi_roi + 3.55, el: K.pop(C.front, "GÂU GÂU!", 96, "#fff"), at: (t) => ({ x: dogAt(t).x + 90, y: yD - 360 }) },
  { t0: CUE.vi_roi + 3.75, t1: CUE.vi_roi + 4.45, el: K.pop(C.front, "GÂU!", 96, "#fff"), at: (t) => ({ x: dogAt(t).x + 90, y: yD - 360 }) },
];
const ui = K.ui(C);

// ---------------- hanh dong cua nhan vat (C.at: dung dung t)
C.at(0, () => { heroA.runTo(1e7); heroA.expr("angry"); });
C.at(RUNS[0][1], () => { heroA.runTo(heroA.x); heroA.expr("angry", 2.3); heroA.act("point", 2.2); heroA.say(2.2); });
C.at(RUNS[1][0], () => { heroA.runTo(1e7); heroA.expr("worried"); });
C.at(CUE.cai_vi_do, () => heroA.expr("surprised", 1.4));
C.at(CUE.cai_vi_do + 1.4, () => heroA.expr("worried"));
C.at(CUE.den_ben, () => { heroA.runTo(heroA.x); heroA.expr("sad"); });
C.at(CUE.nga, () => { heroA.fall(-1, 0.6); heroA.expr("surprised"); });
C.at(CUE.nga + 1.3, () => { heroA.stand(0.6); heroA.expr("worried"); });
C.at(CUE.nga + 2.0, () => { heroA.walkTo(XS); });
C.at(CUE.nga + 3.05, () => { heroA.face(1); heroA.sit(0.4, { ghe: false }); heroA.expr("neutral"); });
C.at(CUE.tha_vi, () => heroA.expr("surprised", 1.6));
C.at(CUE.ngo_ngac, () => { heroA.expr("worried", 1.8); heroA.act("nod", 1.0); });
C.at(T_REP, () => { heroB.walkTo(1e7); heroB.expr("deadpan"); });
C.at(T_END, () => { heroC.walkTo(1e7); heroC.expr("happy"); });
C.at(CUE.ngoai_dau, () => { heroC.walkTo(heroC.x); heroC.face(-1); heroC.expr("happy"); heroC.act("wave", 1.4); });
for (const v of VEND) {
  C.at(v.ts, () => { vend[v.id].runTo(1e7); vend[v.id].expr("worried"); });
  C.at(v.tf, () => { vend[v.id].fall(1, 0.5); vend[v.id].expr("surprised"); });
}

// ---------------- may quay (F), rung, nen, hieu ung: chay sau C.render(t)
const SHK = [[VEND[0].tf, 10, .35], [VEND[1].tf, 10, .35], [VEND[2].tf, 13, .4], [T_BUS + 0.4, 6, .5], [CUE.nga, 18, .55], [T_REP, 5, .3]];
for (const m of [13, 14, 15, 16]) SHK.push([CUE.day_do + (m * 520 + 260 - 6930) / 670 + 0.35, 9, .35]);
const camF = (u) => {
  if (u < T_REP) {
    let x;
    if (u < 12.3) x = H(u) + 0.45 * keysL(GAP, u);
    else if (u < 26) x = H(u) + (u < 13 ? lerp(0.45 * keysL(GAP, u), 300, (u - 12.3) / 0.7) : 300);
    else if (u < 31) x = H(u) + lerp(300, 120, (u - 26) / 5);
    else x = H(u) - 120;
    if (u >= CUE.nga + 1.1) x = lerp(x, XS + 120, sm(clamp((u - CUE.nga - 1.1) / 1.3, 0, 1)));
    return { x, y: 1125, z: keysL([[0, 0.95], [12, 0.85], [21.5, 0.85], [26, 0.95], [29, 1.12], [32, 1.05], [36, 1.0], [38, 1.1], [44, 1.1]], u) };
  }
  if (u < T_END) { const d = dogAt(u); return { x: (HB(u) + d.x) / 2 + 60, y: 1125, z: u < T_END - 2.1 ? 1.0 : lerp(1.0, 1.12, sm((u - T_END + 2.1) / 1.5)) }; }
  return { x: HC(u) + 120, y: 1125, z: keysL([[T_END, 1.0], [CUE.ngoai_dau - 0.3, 1.0], [CUE.ngoai_dau + 1.8, 0.88]], u) };
};
const camAp = K.camera(C, { F: camF, segs: [[0, T_REP], [T_REP, T_END], [T_END, 99]], shakes: SHK });

window.__POST = (t) => {
  const c = camAp(t);
  nen.ve(c, t);
  K.placeTiles(groundInst, M.groundW, c.x, 1300);
  const m0 = Math.floor((c.x - 1300) / 520);
  stallInst.forEach((s, j) => {
    const m = m0 + j, xw = m * 520 + 260;
    if (xw > X_END - 300) { s.g.style.display = "none"; return; }
    s.g.style.display = "";
    const kd = kindOf(m);
    if (s.kind !== kd) { s.g.innerHTML = M.stall[kd]; s.kind = kd; }
    let ang = 0;
    if (xw >= 6930 && xw <= 8700) { const tm = CUE.day_do + (xw - 6930) / 670, u = clamp((t - tm) / 0.55, 0, 1); ang = 78 * u * u; }
    s.g.setAttribute("transform", `translate(${xw},${GROUND}) rotate(${f2(ang)} 235 0)`);
  });
  const l0 = Math.floor((c.x - 1300) / 760);
  lampInst.forEach((g, k) => { const xl = (l0 + k) * 760 + 380; if (xl < X_END + 330) { g.style.display = "none"; return; } g.style.display = ""; g.setAttribute("transform", `translate(${xl},${GROUND + 8})`); });
  const bx = busDx(t);
  busG.setAttribute("transform", `translate(${f2(XB0 + bx)},${GROUND + 2})`);
  wheels.forEach((w, i) => w.setAttribute("transform", `translate(${i === 0 ? -190 : 170},-44) rotate(${f2(bx * 0.36)})`));
  clockEl.textContent = t < T_BUS ? "07:12" : "07:15";
  // cho
  const d = dogAt(t), inLap = t >= CUE.tha_vi && t < T_REP, flying = t >= CUE.tha_vi && t < CUE.tha_vi + 0.65;
  dogO.ve({ x: d.x, y: yD, scale: S_D, dir: d.dir, mode: d.mode, jump: d.jump, carry: d.carry && !inLap, t, miengMo: d.mode === "sit" ? !(t >= CUE.nga + 2.6 && t < CUE.tha_vi) : undefined });
  // vi
  let wx = -9999, wy = 0, wr = 0, wsc = 1;
  if (flying) { const u = (t - CUE.tha_vi) / 0.65, m = mouthWorld(d), L = lapTarget(); wx = lerp(m.x, L.x, u); wy = lerp(m.y, L.y, u) - 150 * Math.sin(Math.PI * u); wr = 360 * u; wsc = 1.5; }
  else if (inLap && t >= CUE.tha_vi + 0.65) { const L = lapTarget(); wx = L.x; wy = L.y; wsc = 1.5; wr = -6; }
  else if (t >= CUE.vi_roi && t < CUE.vi_roi + 1.4) { const tau = t - CUE.vi_roi, u = clamp(tau / 0.5, 0, 1), hp = HB(CUE.vi_roi); wx = lerp(hp, WX, u); wy = lerp(yH - 190, yH - 20, u * u); wr = 200 * u; wsc = 1.4; }
  else if (t >= CUE.vi_roi + 1.4 && t < CUE.vi_roi + 1.6) { wx = WX; wy = yH - 20; wsc = 1.4; }
  wallet.setAttribute("transform", `translate(${f2(wx)},${f2(wy)}) rotate(${f2(wr)}) scale(${wsc})`);
  wallet.style.display = wx < -9000 ? "none" : "";
  K.ball.ve(items, t, GROUND);
  K.dustVe(dust.slice(0, 8), t, { pace: 0.09, life: 0.7, t0: 0, on: (ts) => isRunH(ts), pos: (ts) => ({ x: H(ts) - 60, y: yH - 14 }) });
  K.dustVe(dust.slice(8), t, { pace: 0.09, life: 0.7, t0: 0, on: (ts) => dogAt(ts).mode === "run", pos: (ts) => ({ x: dogAt(ts).x - 90, y: yD - 14 }) });
  K.dustVe(smoke, t, { pace: 0.12, life: 1.6, t0: T_BUS, t1: T_BUS + 3.6, r0: 16, r1: 54, op: 0.85, rise: 70, on: () => true, pos: (ts) => ({ x: XB0 + busDx(ts) - 330 - (t - ts) * 40, y: GROUND - 70 }) });
  sweatEls.forEach((e, i) => {
    const on = isRunH(t) && t < T_REP && !(t >= RUNS[0][1] && t < RUNS[1][0]);
    if (!on) { e.style.display = "none"; return; }
    const ph = ((t * 2.2 + i * 0.5) % 1); e.style.display = ""; e.setAttribute("opacity", (1 - ph).toFixed(2));
    e.setAttribute("transform", `translate(${f2(H(t) + (i ? 70 : -90))},${f2(yH - 470 - ph * 70)}) scale(1.3)`);
  });
  heartEls.forEach((e, k) => {
    const gi = k < 4 ? 0 : 1, t0 = gi ? CUE.ngoai_dau + 0.4 : CUE.tha_vi + 1.4, tt = t - (t0 + (k % 4) * 0.22);
    if (tt < 0 || tt > 1.3) { e.style.display = "none"; return; }
    const base = gi ? { x: HC(t0) - 40, y: yH - 560 } : { x: X_D_SIT - 20, y: yD - 330 };
    e.style.display = ""; e.setAttribute("opacity", (1 - tt / 1.3).toFixed(2));
    e.setAttribute("transform", `translate(${f2(base.x + ((k % 4) - 1.5) * 46 + 10 * Math.sin(tt * 6))},${f2(base.y - tt * 150)}) scale(${(0.9 + 0.3 * (k % 2)).toFixed(2)})`);
  });
  K.popVe(POPS, t);
  ui.ve(t, { hoiTuong: [T_REP, T_END], tuaLai: [T_REP, T_REP + 1.9], amTu: T_END });
};
