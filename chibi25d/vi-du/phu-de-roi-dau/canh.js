// Vi du: "Phu De Roi Dau" (hai, meta, 60 giay, hai giong: Thai Son ke, Hai Dang dong nhan vat). Chu phu de thanh khoi chu: K.khoi, K.roi, K.yTheo, K.trongKhung.
// Nhan vat 'leo' bac thang: Plan di bo tren truc x, K.yTheo ep y theo hAt(x, t). Moi thu la ham thuan cua t (CUE lay tu cue.json). Khong khai `const K` (de lap.py dan chung.js: K, M, Plan).
const META_L = window.CHIBIPY_BIEN_THE["anh-loc"].meta;

// ---------------- hang so the gioi
const FY = 1625, S = 1.9, BW = 150, BH = 90, NC = 12, HT = 470, PLAT = 5 * BH;
const v = META_L.speed * S;
const X_HIT = 1000, X_START = X_HIT - v * CUE.bonk;
const X_STOP = X_HIT + v * (CUE.chan - CUE.buoc_di);
const X0 = X_STOP + 120;
const X_PLAT = X0 + 5.5 * BW, X_SEAT = X_PLAT + 80, X_EDGE = X0 + 11.4 * BW;
const X_END = X0 + NC * BW;
const X_SHOP = X_END + 1100, X_LAND = X_SHOP - 270, X_DI = X_SHOP + 250;

const PL = Plan(X_START, v, [
  { t: 0, to: X_HIT },
  { t: CUE.buoc_di, to: X_STOP },
  { t: CUE.troi, to: X_PLAT },
  { t: CUE.dam_len - 0.7, to: X_SEAT },
  { t: CUE.cuoi_len, to: X_EDGE, run: true },
  { t: CUE.chua_mua, to: X_END + 260, run: true },
  { t: CUE.chay_toi, to: X_LAND, run: true },
]);

// song chu tren san: bien do co bao
const waveA = (t) => 60 * sm(clamp((t - CUE.do_xuong) / 0.6, 0, 1)) * (1 - sm(clamp((t - CUE.luot_song) / 0.9, 0, 1)));
const wave = (u, t) => waveA(t) * Math.sin(6.283 * (1.5 * t - u * 0.35));
const hAt = (x, t) => {
  const u = (x - X0) / BW;
  if (u < 0) return 0;
  if (u >= NC) return (PLAT + wave(NC - 0.01, t)) * (1 - sm(clamp((x - X_END) / 140, 0, 1)));
  const k = Math.floor(u), f = u - k;
  if (k < 4) return lerp(k * BH, (k + 1) * BH, sm(clamp(f / 0.3, 0, 1)));
  if (k === 4) return lerp(4 * BH, PLAT + wave(u, t), sm(clamp(f / 0.3, 0, 1)));
  return PLAT + wave(u, t);
};
const bonkDip = (t) => { const d = t - CUE.bonk; return d >= 0 && d < 0.35 ? 26 * Math.sin(Math.PI * d / 0.35) : 0; };
const SEAT_H = 56;
const seatLift = (t) => SEAT_H * sm(clamp((t - (CUE.lam_ghe - 0.05)) / 0.35, 0, 1)) * (1 - sm(clamp((t - (CUE.doc_nhanh + 0.1)) / 0.4, 0, 1)));
const yL = (t) => FY - hAt(PL.x(t), t) - seatLift(t) + bonkDip(t);

const fall = K.roi;   // K.roi(t, tl, H0): do cao them cua vat roi xuong cham dat luc tl (null neu chua den luc)

// ---------------- nen
const nen = K.nenLop(C, M);   // phong 2.5D 4 lop (xa, giua, gan, tien canh); lop tien canh chi hien tu giay 2,5

const groundInst = K.tiles(C.people, M.ground, 10);

// ---------------- cot chu (xep thanh bac thang, roi thanh san)
const COLS = [
  { w: "bước", t: CUE.tung_buoc + 0.1 }, { w: "bộp", t: CUE.bop1 + 0.1 }, { w: "bộp", t: CUE.bop2 + 0.1 }, { w: "bộp", t: CUE.bop3 + 0.1 },
  { w: "chắn", t: CUE.chan + 0.1 }, { w: "ngang", t: CUE.ngang + 0.25 }, { w: "đường", t: CUE.duong + 0.1 },
  { w: "đọc", t: CUE.doc_nhanh + 0.2 }, { w: "nhanh", t: CUE.doc_nhanh + 0.7 }, { w: "ào ào", t: CUE.ao_ao + 0.1 }, { w: "đổ", t: CUE.do_xuong + 0.05 }, { w: "xuống", t: CUE.do_xuong + 0.45 },
];
COLS.forEach((c, k) => {
  c.k = k; c.x = X0 + k * BW + BW / 2;
  c.g = mk("g", {}, C.people);
  c.r = mk("rect", { rx: 14, fill: "#3a2a1e", stroke: "#ffd23f", "stroke-width": 4 }, c.g);
  c.tx = mk("text", { "text-anchor": "middle", "font-family": "Be Vietnam Pro, sans-serif", "font-weight": 800, "font-size": c.w.length > 4 ? 36 : 46, fill: "#fff" }, c.g);
  c.tx.textContent = c.w;
});
const colH = (k, t) => (k < 4 ? (k + 1) * BH : PLAT + wave(k + 0.5, t));

const mkBlock = K.khoi;   // K.khoi(parent, chu, w, h, size, fill, mau_chu) -> { g, tx }
const bTruot = mkBlock(C.people, "trượt", 190, 72, 40, "#ffd23f", "#4a2c22");
const bNga = mkBlock(C.people, "ngã", 170, SEAT_H, 38, "#ffd23f", "#4a2c22");

// ---------------- tiem banh mi (ve bang SVG)
const shop = mk("g", {}, C.people);
{
  const sx = X_SHOP, by = FY - 30;
  mk("rect", { x: sx - 200, y: by - 330, width: 14, height: 330, fill: "#8a5a3a", stroke: "#4a2c22", "stroke-width": 4 }, shop);
  mk("rect", { x: sx + 186, y: by - 330, width: 14, height: 330, fill: "#8a5a3a", stroke: "#4a2c22", "stroke-width": 4 }, shop);
  mk("rect", { x: sx - 220, y: by - 120, width: 440, height: 120, rx: 10, fill: "#e0b27a", stroke: "#4a2c22", "stroke-width": 5 }, shop);
  for (let i = 0; i < 8; i++) mk("rect", { x: sx - 240 + i * 60, y: by - 410, width: 60, height: 84, fill: i % 2 ? "#fff2d6" : "#e8503a", stroke: "#4a2c22", "stroke-width": 4 }, shop);
  for (let i = 0; i < 5; i++) {
    mk("ellipse", { cx: sx - 140 + i * 70, cy: by - 146, rx: 42, ry: 17, fill: "#f0c987", stroke: "#4a2c22", "stroke-width": 4, transform: "rotate(-8 " + (sx - 140 + i * 70) + " " + (by - 146) + ")" }, shop);
  }
}
const shopSign = mkBlock(shop, "TIỆM BÁNH MÌ", 360, 66, 34, "#fff2d6", "#4a2c22");
shopSign.g.setAttribute("transform", "translate(" + X_SHOP + "," + (FY - 30 - 330 - 96) + ")");
const bHet = mkBlock(C.front, "HẾT", 300, 130, 86, "#3a2a1e", "#ffd23f");

// ---------------- nhan vat
const L = C.add("anh-loc", { x: X_START, y: FY, scale: S, dir: 1 });
K.yTheo(L, yL, C);   // y cua Loc theo ham thuan yL(t): bac thang, song chu, ngoi len khoi
const D = C.add("di-hai", { x: X_DI, y: FY, scale: S, dir: -1 });
PL.go(L);

// ---------------- khoi roi xuong dau (phu de), khoi banh mi
const bPhuDe = mkBlock(C.front, "phụ đề", 270, 88, 54, "#3a2a1e", "#fff");
const bBanhMi = mkBlock(C.front, "bánh mì", 260, 84, 46, "#ffd23f", "#4a2c22");

// ---------------- hieu ung chu bat
const POPS = [
  { t0: CUE.bonk, t1: CUE.bonk + 0.9, el: K.pop(C.front, "BỘP!", 120, "#ffd23a"), at: () => ({ x: X_HIT + 120, y: FY - HT - 160 }) },
  { t0: CUE.truot_chan, t1: CUE.truot_chan + 0.9, el: K.pop(C.front, "ÚI!", 110, "#fff"), at: () => ({ x: L.x + 40, y: L.y - HT - 120 }) },
  { t0: CUE.nga_a, t1: CUE.nga_a + 0.9, el: K.pop(C.front, "ỤP!", 110, "#fff"), at: () => ({ x: L.x + 40, y: L.y - 300 }) },
  { t0: CUE.can_luon + 0.85, t1: CUE.can_luon + 1.45, el: K.pop(C.front, "RẮC!", 100, "#ffd23a"), at: () => ({ x: L.x + 150, y: L.y - HT - 40 }) },
  { t0: CUE.gion_tan - 0.2, t1: CUE.gion_tan + 0.4, el: K.pop(C.front, "RẮC!", 100, "#ffd23a"), at: () => ({ x: L.x + 150, y: L.y - HT - 40 }) },
  { t0: CUE.gion_tan + 0.45, t1: CUE.gion_tan + 1.0, el: K.pop(C.front, "RẮC!", 100, "#ffd23a"), at: () => ({ x: L.x + 150, y: L.y - HT - 40 }) },
];
const ui = K.ui(C);
// dong ho goc man hinh + dau "HET" cuoi video (dung yen theo man hinh)
const hud = mk("g", { "pointer-events": "none" }, C.svg);
const clk = mk("text", { x: 1020, y: 250, "text-anchor": "end", "font-family": "Be Vietnam Pro, sans-serif", "font-weight": 800, "font-size": 78, fill: "#fff", stroke: "#4a2c22", "stroke-width": 14, "paint-order": "stroke", "stroke-linejoin": "round" }, hud);
const stamp = mk("text", { x: 540, y: 1010, "text-anchor": "middle", "font-family": "Be Vietnam Pro, sans-serif", "font-weight": 800, "font-size": 330, fill: "#ff4b3e", stroke: "#fff", "stroke-width": 22, "paint-order": "stroke", "stroke-linejoin": "round" }, hud);
stamp.textContent = "HẾT";

// ---------------- hanh dong
C.at(0, () => L.expr("happy"));
C.at(CUE.bonk, () => L.expr("surprised", 1.5));
C.at(CUE.nhin_len, () => { L.expr("worried", 1.3); });
C.at(CUE.ong_kinh, () => L.expr("deadpan", 1.4));
C.at(CUE.anh_biet, () => { L.expr("smug", 1.8); L.act("nod", 1.2); });
C.at(CUE.s03, () => { L.expr("angry", 1.5); L.say(1.3); L.act("point", 1.3); });
C.at(CUE.buoc_di, () => L.expr("worried"));
C.at(CUE.s05, () => { L.expr("angry", 1.0); L.say(1.2); });
C.at(CUE.troi, () => L.expr("smug"));
C.at(CUE.s07, () => { L.expr("happy", 1.7); L.say(1.6); L.act("wave", 1.5); });
C.at(CUE.truot_chan, () => { L.fall(1, 0.5); L.expr("surprised", 1.0); });
C.at(CUE.da_vang - 0.1, () => { L.stand(0.5); L.expr("angry", 1.6); });
C.at(CUE.da_vang + 0.6, () => L.act("point", 0.9));
C.at(CUE.nga_a, () => { L.fall(1, 0.55); L.expr("surprised", 1.0); });
C.at(CUE.nga_a + 0.75, () => { L.stand(0.6); L.expr("worried", 1.0); });
C.at(CUE.lam_ghe - 0.05, () => { L.sit(0.35, { ghe: false }); L.expr("smug", 1.6); });
C.at(CUE.doc_nhanh + 0.1, () => { L.stand(0.4); L.expr("worried", 1.0); });
C.at(CUE.cuoi_len, () => L.expr("happy", 1.8));
C.at(CUE.s10, () => L.expr("deadpan", 2.0));
C.at(CUE.sau_muoi, () => L.expr("surprised", 2.2));
C.at(CUE.s11, () => { L.expr("worried"); L.say(2.2); L.act("point", 1.5); });
C.at(CUE.chay_toi, () => L.expr("worried"));
C.at(CUE.s13, () => { L.say(1.4); L.expr("worried", 2.0); L.act("present", 1.2); });
C.at(CUE.het_bang, () => D.expr("smug", 3.0));
C.at(CUE.ca_hai, () => { D.act("present", 1.4); L.expr("sad", 1.4); });
C.at(CUE.can_luon + 0.2, () => L.expr("smug", 1.6));
C.at(CUE.gion_tan, () => L.expr("happy"));
C.at(CUE.het_gio, () => D.expr("happy"));

// ---------------- may quay
const BIAS = [[0, 60], [CUE.buoc_di - 0.5, 60], [CUE.buoc_di + 0.8, 240], [CUE.chan + 0.5, 240], [CUE.troi + 0.5, 150], [CUE.cuoi_len - 0.5, 150], [CUE.cuoi_len + 1, 200], [CUE.chua_mua + 0.8, 200], [CUE.chay_toi + 0.6, 170], [CUE.chay_toi + 1.6, 260]];
const ZK = [[0, 1.08], [CUE.s03 + 1, 1.08], [CUE.buoc_di, 0.92], [CUE.chan + 0.4, 0.82], [CUE.troi, 0.8], [CUE.cuoi_len, 0.78], [CUE.sau_muoi, 0.85], [CUE.chay_toi + 0.5, 0.8], [CUE.s13, 0.95], [CUE.s14, 1.0]];
const F = (u) => ({ x: PL.x(u) + keysL(BIAS, u), y: 1125 - 0.78 * hAt(PL.x(u), u), z: keysL(ZK, u) });
const SHK = [[CUE.bonk, 14, 0.4], [CUE.truot_chan, 8, 0.3], [CUE.nga_a, 9, 0.3], [CUE.het_bang, 10, 0.4], [CUE.het_gio, 9, 0.35]];
COLS.forEach((c) => SHK.push([c.t, 7, 0.25]));
for (let s = CUE.cuoi_len; s < CUE.luot_song; s += 0.45) SHK.push([s, 6, 0.3]);
const camAp = K.camera(C, { F, segs: [[0, 99]], shakes: SHK });

const inV = K.trongKhung;   // tat chu khi hop khong nam tron trong khung (tranh text_box_overflow)
const place = (g, x, y, rot, sc) => g.setAttribute("transform", "translate(" + f2(x) + "," + f2(y) + ") rotate(" + f2(rot || 0) + ") scale(" + f2(sc === undefined ? 1 : sc) + ")");

window.__POST = (t) => {
  const c = camAp(t);
  nen.ve(c, t);
  K.placeTiles(groundInst, M.groundW, c.x, 1300);

  // cot chu
  for (const col of COLS) {
    const off = fall(t, col.t, 1100);
    if (off === null) { col.g.style.display = "none"; continue; }
    const h = colH(col.k, t), top = FY - h - off, x = X0 + col.k * BW;
    col.g.style.display = "";
    col.r.setAttribute("x", f2(x + 3)); col.r.setAttribute("y", f2(top)); col.r.setAttribute("width", BW - 6); col.r.setAttribute("height", f2(h + 60));
    col.tx.setAttribute("x", f2(col.x)); col.tx.setAttribute("y", f2(top + 58));
    col.tx.style.display = inV(c, x + 8, x + BW - 8, top + 10, top + 76) ? "" : "none";
  }
  // khoi phu de roi xuong dau, nay ra mat duong
  {
    const tau = t - CUE.bonk;
    let x = X_HIT, y = FY - HT, rot = 0, show = true;
    if (tau < -0.5) show = false;
    else if (tau < 0) { const u = (tau + 0.5) / 0.5; y = FY - HT - 900 * (1 - u * u); }
    else if (tau < 0.8) { const p = tau / 0.8; x = X_HIT - 330 * p; y = lerp(FY - HT, FY, p) - 230 * Math.sin(Math.PI * p); rot = -30 * p; }
    else { x = X_HIT - 330; y = FY; rot = -12; }
    bPhuDe.g.style.display = show ? "" : "none";
    place(bPhuDe.g, x, y, rot);
    bPhuDe.tx.style.display = show && inV(c, x - 130, x + 130, y - 86, y) ? "" : "none";
  }
  // khoi "truot": roi canh chan, bi da bay
  {
    const xk = X_PLAT - 60, off = fall(t, CUE.truot_chan + 0.2, 1000), topY = FY - PLAT;
    const tk = CUE.da_vang + 0.75, tau = t - tk;
    let show = off !== null, x = xk, y = topY - (off || 0), rot = 0;
    if (tau >= 0) { x = xk - 760 * tau; y = topY - 520 * tau + 0.5 * 2300 * tau * tau; rot = -720 * tau; if (tau > 1.8) show = false; }
    bTruot.g.style.display = show ? "" : "none";
    place(bTruot.g, x, y, rot);
    bTruot.tx.style.display = show && inV(c, x - 90, x + 90, y - 70, y) ? "" : "none";
  }
  // khoi "nga" lam ghe
  {
    const off = fall(t, CUE.chu_nga + 0.1, 1000), topY = FY - hAt(X_SEAT, t);
    bNga.g.style.display = off === null ? "none" : "";
    place(bNga.g, X_SEAT, topY - (off || 0), 0);
    bNga.tx.style.display = off !== null && inV(c, X_SEAT - 80, X_SEAT + 80, topY - 60 - (off || 0), topY) ? "" : "none";
  }
  // tiem banh mi
  {
    const sg = shopSign.tx;
    sg.style.display = inV(c, X_SHOP - 180, X_SHOP + 180, FY - 30 - 330 - 130, FY - 30 - 330 - 60) ? "" : "none";
    const off = fall(t, CUE.het_bang + 0.1, 1100), show = off !== null;
    bHet.g.style.display = show ? "" : "none";
    const sw = show && off === 0 ? 3 * Math.sin((t - CUE.het_bang) * 5) * Math.exp(-(t - CUE.het_bang) * 0.9) : 0;
    place(bHet.g, X_SHOP, FY - 30 - 120 - (off || 0), sw);
    bHet.tx.style.display = show && inV(c, X_SHOP - 120, X_SHOP + 120, FY - 30 - 120 - 100 - (off || 0), FY - 30 - 120 - (off || 0)) ? "" : "none";
  }
  // khoi "banh mi": roi len dau luc chay, roi len mieng, bi can
  {
    const lt = CUE.banh_mi12, off = fall(t, lt, 900);
    let show = off !== null, x = L.x, y = L.y - HT - 8 - (off || 0), sc = 1;
    const u = sm(clamp((t - CUE.can_luon) / 0.5, 0, 1));
    x = L.x + 120 * u; y = lerp(L.y - HT - 8 - (off || 0), L.y - 300, u);
    const b1 = CUE.can_luon + 0.85, b2 = CUE.gion_tan - 0.2, b3 = CUE.gion_tan + 0.45;
    const wf = t < b1 ? 1 : t < b2 ? 0.72 : t < b3 ? 0.44 : t < b3 + 0.2 ? 0.2 : 0;
    sc = 0.75 * wf + 0.25 * (1 - u) * wf;
    if (wf === 0) show = false;
    bBanhMi.g.style.display = show ? "" : "none";
    place(bBanhMi.g, x, y, 0, sc);
    bBanhMi.tx.style.display = show && inV(c, x - 130 * sc, x + 130 * sc, y - 84 * sc, y) ? "" : "none";
  }
  K.popVe(POPS, t);
  ui.ve(t, {});
  // dong ho: hien tu luc nguoi ke noi "sau muoi giay"
  const sec = Math.min(60, Math.floor(t));
  clk.textContent = t < CUE.sau_muoi - 0.2 ? "" : (sec >= 60 ? "1:00" : "0:" + (sec < 10 ? "0" : "") + sec);
  const ts = t - CUE.het_gio;
  stamp.setAttribute("opacity", ts < 0 ? 0 : Math.min(1, ts / 0.15).toFixed(2));
  stamp.setAttribute("transform", "rotate(-8 540 1010) translate(540 1010) scale(" + (ts < 0 ? 0.01 : (1 + 0.5 * Math.max(0, 1 - ts / 0.25) + 0.02 * Math.sin(ts * 6)).toFixed(3)) + ") translate(-540 -1010)");
};
