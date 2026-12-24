// V6: Tieng go cua luc nua dem
"use strict";
const AN = { hair: "#201517", hairStyle: "side", skin: SKINS.a, top: "tee", topColor: "#8a7ac8", sleeve: "long", bottom: "trousers", bottomColor: "#6a5aa0", shoes: "#e0d4f0", pattern: "dots", k: 0.98 };
const MUOP = "#e7964a";
const tDung = 0.39, tCoc1 = WT("s01", "Cộc"), tCoc2 = WT("s01", "Cộc", 2), tCoc3 = WT("s01", "Cộc", 3), tAi = WT("s01", "Có");
const tMot = WT("s02", "một"), tMuop = WT("s02", "Mướp"), tNgu = WT("s02", "ngủ");
const tNhin = WT("s03", "nhìn"), tThan = WT("s03", "thần"), tTrong = WT("s03", "trống"), tKhong = WT("s03", "không");
const tQuay = WT("s04", "quay"), tk1 = WT("s04", "cộc"), tk2 = WT("s04", "cộc", 2), tk3 = WT("s04", "cộc", 3), tDat = WT("s04", "sát");
const tTim = A("s05"), tChao = WT("s05", "vớ"), t1 = WT("s05", "một"), t2 = WT("s05", "hai"), t3 = WT("s05", "ba"), tMo = WT("s05", "mở");
const tCuc = WT("s06", "cục"), tNguoc = WT("s06", "ngước"), tKeu = WT("s06", "kêu"), tMeo = WT("s06", "Meo");
const tLa = A("s07"), tVong = WT("s07", "vòng"), tTai = WT("s07", "tai"), tSut = WT("s07", "sứt");
const tBe = WT("s08", "bế"), tLau = WT("s08", "lau"), tCuoi = WT("s08", "cười"), tLen = WT("s08", "lẻn");
const tKhoa = WT("s09", "khóa"), tVao = WT("s09", "vào");
const tChan = WT("s10", "chăn"), tPhap = WT("s10", "phập");
const tGu = WT("s11", "gừ"), tDuoi = WT("s11", "đuôi"), tTho = WT("s11", "thò");
const tXu = WT("s12", "xù"), tChamCh = WT("s12", "nhìn");
const tLat = WT("s13", "lật"), tKhongQ = WT("s13", "không");

// ---------------- boi canh
const nightBed = lazySet(() => ({ l: makeLayer(1, (g) => {
  wall(g, 1400, -700, 1800, "#1c1f47", "#2e3366");
  g.fillStyle = "rgba(170,180,255,.08)"; for (let y = -300; y < 1300; y += 96) for (let x = -640; x < 1740; x += 96) g.fill(circ(x + ((y / 96) % 2 ? 48 : 0), y, 5));
  windowFrame(g, 660, 300, 320, 400, [[0, "#070b26"], [1, "#2c3a78"]], { frame: "#4a3a66", view: (g, x, y, w, h) => { moon(g, x + w * 0.68, y + 110, 46); cityView(g, x, y, w, h, "#10142e", "#ffd98a", 12); } });
  curtain(g, 612, 250, 120, 540, "#4c3a72", 1); curtain(g, 1028, 250, 120, 540, "#4c3a72", -1);
  picture(g, 90, 380, 240, 190, { bg: "#6a70a8", draw: (g, x, y, w, h) => { cat(g, x + w / 2, y + h - 4, { s: 0.55, color: MUOP, ear: true }); } });
  g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = lin(g, 820, 500, 360, 1500, [[0, "rgba(150,180,255,.22)"], [1, "rgba(150,180,255,0)"]]); g.fill(poly([[680, 320], [960, 320], [760, 1800], [60, 1800]])); g.restore();
  woodFloor(g, 1400, -700, 1800, "#34264a");
}, { res: 1.35 }) }));
function clock(g, x, y, str, s = 1) { at(g, x, y, 0, s, s, () => { glow(g, 0, 0, 180, "#ff5a4a", 0.35); shape(g, rrect(-120, -60, 240, 120, 26), "#251c34", OUT, 8); shape(g, rrect(-100, -42, 200, 84, 12), "#150d1c", null); text(g, str, 0, 4, 70, "#ff6a58", { stroke: null }); }); }
// giuong nhin ngang-truoc, cuc u duoi chan phap phong
function sideBed(g, t, o = {}) {
  const y = o.y || 1360;
  g.fillStyle = "rgba(8,4,18,.4)"; g.fill(ell(540, y + 310, 600, 60));
  shape(g, rrect(20, y - 420, 90, 740, 30), "#4d3460", OUT, 8); shape(g, rrect(980, y - 200, 80, 520, 30), "#4d3460", OUT, 8);
  shape(g, rrect(60, y + 40, 960, 190, 30), "#3a2850", OUT, 8);
  shape(g, `M 70 ${y - 60} Q 540 ${y - 100} 1010 ${y - 50} L 1010 ${y + 70} L 70 ${y + 70} Z`, "#b9bce6", OUT, 7);
  shape(g, `M 130 ${y - 70} Q 110 ${y - 200} 260 ${y - 200} Q 420 ${y - 190} 410 ${y - 75} Q 260 ${y - 40} 130 ${y - 70} Z`, "#d9dbf6", OUT, 7);
  const b = o.breath === undefined ? Math.sin(t * 2.3) : o.breath;
  const lx = o.lumpX || 760, lh = (o.lumpH || 190) + b * (o.amp || 16);
  if (o.under) o.under(g);
  const bx = o.from || 330;
  const bl = new Path2D(`M ${bx} ${y - 74} Q ${Math.max(460, bx + 130)} ${y - 100} ${lx - 190} ${y - 92} C ${lx - 130} ${y - 100 - lh} ${lx + 100} ${y - 110 - lh} ${lx + 190} ${y - 90} Q 1000 ${y - 80} 1030 ${y - 40} L 1040 ${y + 150} Q 960 ${y + 190} 870 ${y + 150} Q 780 ${y + 200} 680 ${y + 155} Q 580 ${y + 200} 470 ${y + 150} Q 390 ${y + 180} ${bx - 10} ${y + 130} Z`);
  shape(g, bl, lin(g, 0, y - 300, 0, y + 180, [[0, "#7d84d8"], [0.45, "#5a60b4"], [1, "#343878"]]), OUT, 8);
  g.save(); g.clip(bl); g.strokeStyle = "rgba(190,200,255,.25)"; g.lineWidth = 12; for (let x = 100; x < 1300; x += 150) { g.beginPath(); g.moveTo(x, y - 380); g.quadraticCurveTo(x - 40, y - 60, x - 180, y + 240); g.stroke(); } g.fillStyle = "rgba(20,14,60,.3)"; g.fill(ell(lx + 30, y - 40, 240, 60)); g.restore();
  g.strokeStyle = "rgba(180,200,255,.65)"; g.lineWidth = 6; g.beginPath(); g.moveTo(lx - 135, y - 100 - lh * 0.45); g.quadraticCurveTo(lx - 20, y - 92 - lh * 0.82, lx + 100, y - 100 - lh * 0.52); g.stroke();
}
const entry = lazySet(() => ({ l: makeLayer(1, (g) => {
  wall(g, 1500, -700, 1800, "#262a55", "#3b4074");
  woodFloor(g, 1500, -700, 1800, "#3a2b4c");
  shelf(g, 40, 640, 200, 9);
  shape(g, rrect(880, 620, 30, 880, 10), "#5a4266", OUT, 6); for (const [x, y] of [[870, 660], [930, 700]]) shape(g, circ(x, y, 16), "#c9a06a", OUT, 4);
  shape(g, "M 862 670 Q 806 760 812 960 Q 870 990 930 960 Q 934 770 876 668 Z", "#7a6aa8", OUT, 6);
}, { res: 1.3 }) }));
const DOOR = { x: 540, y: 1500, w: 520, h: 1080 };
function hallLit(g) { // hanh lang nhin qua cua mo
  g.fillStyle = lin(g, 0, 420, 0, 1500, [[0, "#3f5a6a"], [1, "#22323f"]]); g.fillRect(200, 300, 700, 1300);
  g.fillStyle = "#54707c"; g.fillRect(200, 1240, 700, 300); g.strokeStyle = "rgba(10,20,30,.4)"; g.lineWidth = 4; for (let x = 160; x < 960; x += 130) { g.beginPath(); g.moveTo(540 + (x - 540) * 0.6, 1240); g.lineTo(540 + (x - 540) * 1.6, 1540); g.stroke(); } line(g, [[200, 1240], [900, 1240]], OUT, 6);
  shape(g, rrect(390, 640, 190, 600, 6), "#2c3f4c", OUT, 5); shape(g, circ(556, 950, 10), "#b9a060", OUT, 3);
  shape(g, ell(540, 420, 80, 24), "#fff6c8", OUT, 4); glow(g, 540, 440, 520, "#fff0b0", 0.5, "screen");
  g.fillStyle = "rgba(170,220,255,.35)"; g.fill(ell(560, 1440, 200, 30)); for (let i = 0; i < 9; i++) g.fill(ell(380 + hash(i) * 360, 1330 + hash(i + 4) * 180, 16 + hash(i + 2) * 18, 6));
}
function doorSet(g, cam, t, o = {}) {
  drawLayer(g, entry().l, cam);
  world(g, cam, () => {
    const hit = o.shake || 0;
    door(g, DOOR.x + Math.sin(t * 80) * 6 * hit, DOOR.y, DOOR.w, DOOR.h, o.open || 0, { col: "#8a5a50", frame: "#4d3340", outside: hallLit });
    // xich + khoa
    if (!(o.open > 0)) { shape(g, rrect(720, 880, 40, 70, 8), "#c9a44a", OUT, 5); shape(g, rrect(716, 990, 48, 90, 10), "#b88a3a", OUT, 5); }
  });
}
function knockRings(g, x, y, t, t0) { const u = (t - t0) / 0.45; if (u < 0 || u > 1) return; g.strokeStyle = `rgba(255,240,200,${1 - u})`; g.lineWidth = 12 * (1 - u) + 3; for (const r of [60, 110]) { g.beginPath(); g.arc(x, y, r + u * 130, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(x, y, r + u * 130, Math.PI - 0.8, Math.PI + 0.8); g.stroke(); } }
const hitAt = (t, list) => list.reduce((a, k) => Math.max(a, t >= k && t < k + 0.25 ? 1 - (t - k) / 0.25 : 0), 0);
function darkness(g, a, holes = []) { // toi bon goc, chua vung sang
  g.save(); const c = mkDark(); const d = c.getContext("2d"); d.clearRect(0, 0, W, H); d.fillStyle = `rgba(6,4,20,${a})`; d.fillRect(0, 0, W, H);
  d.globalCompositeOperation = "destination-out"; for (const [x, y, r] of holes) { d.fillStyle = rad(d, x, y, r * 0.2, r, [[0, "rgba(0,0,0,1)"], [1, "rgba(0,0,0,0)"]]); d.fillRect(x - r, y - r, r * 2, r * 2); } d.globalCompositeOperation = "source-over"; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
}
let _dk = null; const mkDark = () => _dk || (_dk = mkCanvas(W, H));
const pan = (g, x, y, ang) => at(g, x, y, ang, 1, 1, () => { // chao: long elip co thanh, can den dai
  line(g, [[0, 26], [0, -66]], OUT, 30); line(g, [[0, 26], [0, -66]], "#2b2730", 18); shape(g, circ(0, 22, 5), "#8d98ab", null);
  shape(g, "M -104 -124 C -100 -62 100 -62 104 -124 L 92 -108 C 70 -42 -70 -42 -92 -108 Z", "#262a36", OUT, 7);
  shape(g, ell(0, -124, 104, 58), lin(g, -104, -180, 104, -70, [[0, "#aab4c8"], [0.5, "#59627a"], [1, "#343a4a"]]), OUT, 7);
  shape(g, ell(0, -122, 82, 43), lin(g, 0, -165, 0, -80, [[0, "#232734"], [1, "#4a5266"]]), OUT, 3);
  // long chao mo, co vet dau va dinh tan o can (tranh giong kinh lup)
  g.fillStyle = "rgba(255,214,140,.22)"; g.fill(ell(22, -110, 30, 12, -0.3)); g.fill(ell(-30, -132, 12, 6, 0.4));
  for (const dx of [-13, 13]) shape(g, circ(dx, -68, 6), "#c3cbda", OUT, 3); });

const shots = [];
// 1. 00:00, coc coc coc
shots.push({ t0: 0,
  cam: (t) => ({ x: kf(t, [[0, 540], [tCoc1 - 0.15, 540], [tCoc1, 560], [tAi, 540]]), y: kf(t, [[0, 900], [tCoc1 - 0.2, 940]]), z: kf(t, [[0, 1.08], [tCoc1 - 0.2, 1.14], [tCoc1, 1.0, eOut], [tCoc3 + 0.1, 1.06], [S("s02"), 1.16]]) }),
  draw(g, t, lt, cam) {
    doorSet(g, cam, t, { shake: hitAt(t, [tCoc1, tCoc2, tCoc3]) });
    world(g, cam, () => {
      clock(g, 540, 290, "00:00", 1.3);
      knockRings(g, 540, 940, t, tCoc1); knockRings(g, 540, 940, t, tCoc2); knockRings(g, 540, 940, t, tCoc3);
      [[tCoc1, 300, 800, -0.18], [tCoc2, 780, 1000, 0.16], [tCoc3, 330, 1200, -0.08]].forEach(([k, x, y, r]) => onoma(g, "CỘC!", x, y, 150, t, k, 1.0, { fill: "#fff0c0", rot: r, rise: 10 }));
    });
    const lx = 540; darkness(g, 0.55, [[lx, 1000, 800], [540, 300, 340]]);
  } });
// 2. toi song mot minh, Muop ngu trong chan
shots.push({ t0: S("s02"), trans: "dissolve",
  cam: (t) => ({ x: kf(t, [[tMuop - 0.4, 480], [tNgu, 580, eIO]]), y: kf(t, [[tMuop - 0.4, 1100], [tNgu, 1130]]), z: kf(t, [[S("s02"), 1.02], [tNgu + 0.5, 1.14]]) }),
  draw(g, t, lt, cam) {
    drawLayer(g, nightBed().l, cam);
    world(g, cam, () => {
      sideBed(g, t, { from: 130, under: (g) => chibi(g, AN, { x: 310, y: 1340, s: 2.1, t, sit: true, noLegs: true, shadow: false, light: LT.night, eyes: t > tMuop ? "happy" : "wide", look: [t > tCoc1 ? 0.9 : 0, 0], mouth: t > tMuop ? "smile" : "flat", brows: [-4, 0, 0], hr: kf(t, [[tMuop - 0.2, [14, 40]], [tMuop + 0.1, [46, -2], eBack]]), br: -16, handR: "point" }) });
      const k = eBack(prog(t, tNgu - 0.1, tNgu + 0.3));
      if (k > 0.01) { at(g, 790, 880, 0.05, k, k, () => { bubble(g, 0, 0, 330, 140, -20, 150); text(g, "Mướp 💤", 0, 6, 64, "#8a3a10", { stroke: null }); }); }
      for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; if (t < tNgu) break; g.globalAlpha = Math.sin(Math.PI * u); text(g, "z", 850 + u * 80, 1080 - u * 150, 40 + u * 40, "#e4e9ff", { stroke: "#2a2a60", sw: 10 }); g.globalAlpha = 1; }
    });
    darkness(g, 0.4, [[560, 1120, 900]]);
  } });
// 3. ron ren, mat than
shots.push({ t0: S("s03"), trans: "cut",
  cam: (t) => ({ x: kf(t, [[S("s03"), 500], [tThan, 540]]), y: kf(t, [[S("s03"), 1050], [tThan, 900]]), z: kf(t, [[S("s03"), 1.04], [tThan - 0.4, 1.2], [tThan + 0.2, 1.7, eIn]]) }),
  draw(g, t, lt, cam) {
    doorSet(g, cam, t, {});
    const walk = seg(t, S("s03"), tThan - 0.15), wp = walkPose(t * 1.3);
    world(g, cam, () => {
      chibi(g, AN, { x: lerp(1000, 690, walk), y: 1620 - (walk < 1 ? Math.abs(Math.sin(t * 8)) * 14 : 0), s: 2.5, flip: -1, t, light: LT.night, ...(walk < 1 ? { fl: wp.fl, fr: wp.fr, hl: [-34, 6], hr: [30, 8], handL: "open", handR: "open" } : { lean: 0.1, hl: [20, -10], handL: "open" }), eyes: walk < 1 ? "wide" : "squint", pupil: 4.5, look: [1, 0], mouth: "wobble", brows: [-6, -8, 8], sweat: true });
    });
    darkness(g, 0.5, [[560, 1000, 850]]);
  } });
// nhin qua mat than: hanh lang trong (mat ca)
const peep = lazySet(() => { const c = mkCanvas(1000, 1000), g = c.getContext("2d");
  g.fillStyle = "#24333f"; g.fillRect(0, 0, 1000, 1000);
  const vx = 500, vy = 450;
  shape(g, poly([[0, 1000], [1000, 1000], [610, 560], [390, 560]]), lin(g, 0, 560, 0, 1000, [[0, "#3f545e"], [1, "#7c949a"]]), null);
  shape(g, poly([[0, 0], [390, 340], [390, 560], [0, 1000]]), lin(g, 0, 0, 390, 0, [[0, "#7a93a0"], [1, "#3a4f5c"]]), OUT, 6);
  shape(g, poly([[1000, 0], [610, 340], [610, 560], [1000, 1000]]), lin(g, 1000, 0, 610, 0, [[0, "#7a93a0"], [1, "#3a4f5c"]]), OUT, 6);
  shape(g, poly([[0, 0], [1000, 0], [610, 340], [390, 340]]), "#93a9b0", OUT, 6);
  shape(g, rrect(390, 340, 220, 220, 0), "#2a3c48", OUT, 6); shape(g, rrect(458, 390, 84, 170, 4), "#1a2630", OUT, 5);
  for (const sd of [-1, 1]) for (const [a, b] of [[0.28, 0.5], [0.62, 0.76]]) { const X = (u) => vx + sd * (500 - 390 * u), top = (u) => 140 + 250 * u, bot = (u) => 930 - 390 * u; shape(g, poly([[X(a), top(a)], [X(b), top(b)], [X(b), bot(b)], [X(a), bot(a)]]), "#4a3440", OUT, 5); }
  g.strokeStyle = "rgba(20,30,40,.35)"; g.lineWidth = 3; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(vx + i * 25, 560); g.lineTo(vx + i * 160, 1000); g.stroke(); } for (const y of [590, 640, 720, 850]) { g.beginPath(); g.moveTo(vx - (y - 450) * 0.95, y); g.lineTo(vx + (y - 450) * 0.95, y); g.stroke(); }
  shape(g, ell(500, 220, 90, 30), "#fffbe0", OUT, 4); glow(g, 500, 230, 360, "#fff4c0", 0.6, "screen");
  return c; });
shots.push({ t0: tThan + 0.2, trans: "iris", ix: 540, iy: 900, ox: 540, oy: 900,
  draw(g, t) {
    g.fillStyle = lin(g, 0, 0, W, 0, [[0, "#1d1016"], [0.5, "#3a2228"], [1, "#1d1016"]]); g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 5; for (let i = 0; i < 46; i++) { const x = hash(i) * W; g.beginPath(); g.moveTo(x, -20); g.bezierCurveTo(x + 30 * hash(i + 2), 600, x - 30 * hash(i + 3), 1300, x + 12, 1940); g.stroke(); }
    g.fillStyle = rad(g, 540, 900, 480, 900, [[0, "rgba(0,0,0,.6)"], [0.3, "rgba(0,0,0,.15)"], [1, "rgba(0,0,0,.75)"]]); g.fillRect(0, 0, W, H);
    const k = 1 + 0.07 * seg(t, tThan, S("s04")), sway = Math.sin(t * 1.4) * 10, R = 500;
    g.save(); g.beginPath(); g.arc(540, 900, R, 0, 7); g.clip();
    at(g, 540 + sway, 900 + Math.cos(t * 1.9) * 7, 0, k, k, () => g.drawImage(peep(), -560, -560, 1120, 1120));
    const flick = 0.3 * Math.sin(Math.PI * prog(t, tTrong, tTrong + 0.5)); if (flick) { g.fillStyle = `rgba(0,0,10,${flick})`; g.fillRect(0, 0, W, H); }
    g.fillStyle = rad(g, 540, 900, R * 0.45, R, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.85)"]]); g.fillRect(0, 300, W, 1200);
    g.restore();
    g.strokeStyle = "#c9a44a"; g.lineWidth = 30; g.stroke(circ(540, 900, R)); g.strokeStyle = OUT; g.lineWidth = 8; g.stroke(circ(540, 900, R + 17)); g.stroke(circ(540, 900, R - 17));
    g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.arc(540, 900, R - 70, 3.7, 4.5); g.stroke();
    onoma(g, "...", 540, 960, 120, t, tKhong, 1.0, { fill: "#fff" });
  } });
// 4. quay lung -> go sat duoi dat
shots.push({ t0: S("s04"), trans: "cut",
  cam: (t) => ({ x: 540, y: kf(t, [[tk1 - 0.1, 1000], [tDat - 0.3, 1000], [tDat + 0.1, 1465, eIO]]), z: kf(t, [[S("s04"), 1.02], [tk1 - 0.05, 1.04], [tk1 + 0.1, 1.14, eOut], [tDat - 0.3, 1.16], [tDat + 0.2, 1.7, eIO], [S("s05"), 1.8]]) }),
  draw(g, t, lt, cam) {
    doorSet(g, cam, t, { shake: hitAt(t, [tk1, tk2, tk3]) * 0.6 });
    const turned = t > tk1;
    world(g, cam, () => {
      if (t < tDat) chibi(g, AN, { x: 790, y: 1620, s: 2.3, flip: turned ? -1 : 1, t, light: LT.night, eyes: turned ? "wide" : "closed", pupil: 3.5, look: [turned ? 0.6 : 0, turned ? 0.9 : 0], mouth: turned ? "O" : "smileS", noBlink: turned, brows: [turned ? -10 : 0, 0, 0], sweat: turned, hl: turned ? [-34, -6] : [-14, 50], hr: turned ? [34, -6] : [14, 50], handL: turned ? "open" : undefined, handR: turned ? "open" : undefined });
      for (const k of [tk1, tk2, tk3]) knockRings(g, 540, 1430, t, k);
      [[tk1, 300, 1330, -0.14], [tk2, 770, 1270, 0.14], [tk3, 420, 1180, -0.06]].forEach(([k, x, y, r]) => onoma(g, "cộc!", x, y, 100, t, k, 0.9, { fill: "#fff0c0", rot: r }));
      // khe cua: bong den di dong
      glow(g, 540, 1505, 330, "#ffe9a0", 0.45, "screen");
      g.fillStyle = "#fff0b8"; g.fillRect(284, 1488, 512, 30);
      if (t > tk1 - 0.1) for (const [dx, ph] of [[-58, 0], [58, 2.1]]) { const px = 540 + Math.sin(t * 2.2) * 60 + dx, py = 1503 - Math.max(0, Math.sin(t * 5 + ph)) * 6; g.fillStyle = "#1a0f1c"; g.fill(ell(px, py, 36, 15)); for (let k = -1; k <= 1; k++) g.fill(circ(px + k * 22, py + 11, 9)); }
    });
    darkness(g, 0.56, [[540, 1350, 700], [760, 1100, 420]]);
  } });
// 5. vo chao, dem 1 2 3, mo toang cua
shots.push({ t0: S("s05"), trans: "cut",
  cam: (t) => ({ x: 540, y: 1000, z: kf(t, [[S("s05"), 1.3], [tChao, 1.3], [t1 - 0.1, 1.04], [tMo, 1.1], [tMo + 0.3, 1.0, eOut]]) }),
  draw(g, t, lt, cam) {
    const beat = Math.pow(Math.max(0, Math.sin((t - tTim) * 8.7)), 6);
    const open = seg(t, tMo + 0.1, tMo + 0.5, eOut);
    doorSet(g, t < tMo ? { ...cam, z: cam.z * (1 + beat * 0.02) } : cam, t, { open });
    world(g, cam, () => {
      const has = t > tChao + 0.1, raise = seg(t, t1 - 0.2, t1 + 0.1);
      chibi(g, AN, { x: 760, y: 1660, s: 2.8, flip: -1, t, light: open > 0.3 ? { amb: "rgba(60,80,160,.12)", rim: "rgba(255,240,180,.95)", dir: [1, -0.4], width: 6 } : LT.night, eyes: t > tMo ? "shut" : t > tChao ? "angry" : "wide", pupil: 3.5, look: [1, 0], mouth: t > tMo ? "scream" : t > tChao ? "grit" : "wobble", brows: [-2, 14, -14], sweat: true, lean: 0.04, hr: has ? [kf(raise, [[0, 30], [1, 62]]), kf(raise, [[0, 30], [1, -24]])] : [14, 50], br: -30, handR: "fist", propR: has ? (g, x, y) => pan(g, x, y, lerp(0.3, 0.6, raise) + Math.sin(t * 26) * 0.04) : null, hl: [-20, 30], bl: 16, handL: "fist" });
      if (t < tChao) { const k = 1 + beat * 0.25; at(g, 540, 820, 0, k, k, () => shape(g, heartPath(0, 0, 90), "#e8404e", OUT, 9)); onoma(g, "thịch!", 290, 920, 80, t, tTim + 0.25, 0.7, { fill: "#ff8a94", rot: -0.12 }); onoma(g, "thịch!", 800, 720, 80, t, tTim + 0.95, 0.7, { fill: "#ff8a94", rot: 0.12 }); }
      [[t1, "1", "#ffffff"], [t2, "2", "#ffd23f"], [t3, "3", "#ff6b5a"]].forEach(([tt, n, c], i) => { const end = [t2, t3, tMo][i]; if (t >= tt && t < end) { const k = eBack(prog(t, tt, tt + 0.18), 3); at(g, 360, 640, -0.08 + i * 0.08, k, k, () => text(g, n, 0, 0, 440, c, { stroke: "#1c0d20", sw: 60, shadow: true })); } });
    });
    if (open < 0.3) darkness(g, 0.45 * (1 - open * 3), [[600, 1050, 850]]);
    else { const a = prog(t, tMo + 0.1, tMo + 0.5); if (a < 1) FX.tint(g, "#fff6d0", 0.5 * (1 - a)); FX.vignette(g, 0.5); }
  } });
// 6. truoc cua: cuc long uot sung. Meo.
function porch(g, cam, t, o = {}) {
  g.save(); applyCam(g, cam, 1);
  g.fillStyle = "#1a2630"; g.fillRect(-600, -600, 2300, 3200);
  g.fillStyle = lin(g, 0, 0, 0, 1300, [[0, "#3c5666"], [1, "#24384a"]]); g.fillRect(-600, -600, 2300, 1900);
  shape(g, rrect(90, 360, 260, 900, 6), "#2c3f4c", OUT, 6); shape(g, rrect(730, 360, 260, 900, 6), "#2c3f4c", OUT, 6);
  g.fillStyle = lin(g, 0, 1260, 0, 2300, [[0, "#4c6470"], [1, "#7d949c"]]); g.fillRect(-600, 1260, 2300, 1900); line(g, [[-600, 1260], [1700, 1260]], OUT, 8);
  g.strokeStyle = "rgba(10,20,30,.4)"; g.lineWidth = 5; for (let x = -600; x < 1800; x += 220) { g.beginPath(); g.moveTo(540 + (x - 540) * 0.5, 1260); g.lineTo(540 + (x - 540) * 1.9, 2300); g.stroke(); } for (const y of [1340, 1470, 1660, 1920]) { g.beginPath(); g.moveTo(-600, y); g.lineTo(1700, y); g.stroke(); }
  shape(g, ell(540, 420, 90, 26), "#fff6c8", OUT, 5); glow(g, 540, 450, 900, "#fff0b0", 0.35, "screen");
  // vung nuoc + dau chan uot
  g.fillStyle = "rgba(170,220,255,.38)"; g.fill(ell(540, 1470, 280, 56)); g.strokeStyle = "rgba(220,245,255,.6)"; g.lineWidth = 5; const u = (t * 1.3) % 1; g.globalAlpha = 1 - u; g.stroke(ell(400, 1480, 30 + u * 90, 8 + u * 22)); g.globalAlpha = 1;
  for (let i = 0; i < 6; i++) { const x = 800 + i * 70, y = 1440 - i * 18 + (i % 2) * 26, s = 1 - i * 0.1; g.fillStyle = "rgba(180,225,255,.45)"; g.fill(ell(x, y, 16 * s, 11 * s)); for (let k = -1; k <= 1; k++) g.fill(circ(x + k * 13 * s - 16 * s, y - 10 * s + Math.abs(k) * 6 * s, 6 * s)); }
  g.restore();
}
shots.push({ t0: S("s06"), trans: "flash",
  cam: (t) => ({ x: 540, y: kf(t, [[S("s06"), 1040], [tCuc - 0.1, 1060], [tCuc + 0.6, 1200, eIO], [tMeo, 1220]]), z: kf(t, [[tCuc, 1.05], [tCuc + 0.7, 1.4], [tNguoc, 1.5], [tMeo - 0.15, 1.55], [tMeo, 1.85, eOut]]) }),
  draw(g, t, lt, cam) {
    porch(g, cam, t);
    world(g, cam, () => {
      const up = seg(t, tNguoc - 0.1, tNguoc + 0.3), shiver = t < tMeo ? Math.sin(t * 46) * 3.5 : 0;
      cat(g, 540 + shiver, 1470, { s: 1.35, t, wet: true, ear: true, color: shade(MUOP, 0.12), eyes: up > 0.5 ? (t > tMeo ? "happy" : "wide") : "closed", look: [0, -0.4], headY: (1 - up) * 26, tilt: up * 0.08, mouth: t > tMeo - 0.02 && t < tMeo + 0.55 ? "open" : "", tailSp: 1.2 });
      onoma(g, "Meo.", 660, 1060, 90, t, tMeo, 1.2, { fill: "#ffe36e", rot: 0.1 });
    });
    FX.vignette(g, 0.55);
  } });
// 7. la Muop: vong co do, tai sut
function callout(g, x, y, r, t, t0, label, lx, ly) {
  const k = eBack(prog(t, t0, t0 + 0.3), 2); if (k <= 0.01) return;
  g.strokeStyle = OUT; g.lineWidth = 20; g.stroke(circ(x, y, r * k)); g.strokeStyle = "#ffd23f"; g.lineWidth = 11; g.stroke(circ(x, y, r * k));
  line(g, [[x + Math.sign(lx - x) * r * 0.75, y + Math.sign(ly - y) * r * 0.66], [lx, ly]], "#ffd23f", 10);
  at(g, lx, ly, 0, k, k, () => { g.font = `800 56px ${TEXT_FONT}`; const w = g.measureText(label).width + 50; shape(g, rrect(-w / 2, -48, w, 96, 30), "#ffd23f", OUT, 8); text(g, label, 0, 4, 56, "#3d231c", { stroke: null }); });
}
shots.push({ t0: S("s07"), trans: "cut",
  cam: (t) => ({ x: 540, y: 1060, z: kf(t, [[S("s07"), 1.0], [E("s07"), 1.06]]) }),
  draw(g, t, lt, cam) {
    porch(g, cam, t);
    FX.tint(g, "#ffb060", 0.1);
    world(g, cam, () => {
      cat(g, 540, 1600, { s: 2.6, t, wet: true, ear: true, color: shade(MUOP, 0.1), eyes: t > tLa + 1.4 ? "open" : "happy", look: [0, -0.2] });
      callout(g, 540, 1345, 130, t, tVong, "vòng cổ đỏ", 250, 1500);
      callout(g, 690, 1010, 115, t, tTai, "tai sứt", 830, 780);
      const k = eBack(prog(t, tLa + 0.2, tLa + 0.6)); if (k > 0.01) at(g, 400, 700, -0.06, k, k, () => text(g, "Mướp!", 0, 0, 170, "#fff", { stroke: "#1c0d20", sw: 36, shadow: true }));
    });
    FX.vignette(g, 0.4);
  } });
// 8. be vao, lau kho, cuoi
const lampRoom = lazySet(() => ({ l: makeLayer(1, (g) => {
  wall(g, 1420, -700, 1800, "#c99478", "#e8b894");
  picture(g, 120, 420, 240, 190, { bg: "#d8e8f2", draw: (g, x, y, w, h) => cat(g, x + w / 2, y + h - 4, { s: 0.55, color: MUOP, ear: true, eyes: "happy" }) });
  windowFrame(g, 680, 330, 290, 370, [[0, "#0d1442"], [1, "#34448a"]], { frame: "#8a5a40", view: (g, x, y, w, h) => { cityView(g, x, y, w, h, "#10142e", "#ffd98a", 7); g.strokeStyle = "rgba(190,215,255,.5)"; g.lineWidth = 3; for (let i = 0; i < 50; i++) { const xx = x + hash(i) * w, yy = y + hash(i + 8) * h; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx - 8, yy + 30); g.stroke(); } } });
  woodFloor(g, 1420, -700, 1800, "#9a6444");
  lampTable(g, 40, 1420, true);
}, { res: 1.3 }) }));
function towel(g, x, y, r, t) { shape(g, `M ${x - r} ${y + 30} C ${x - r * 1.1} ${y - r * 0.7} ${x - r * 0.3} ${y - r} ${x} ${y - r * 0.9} C ${x + r * 0.6} ${y - r * 1.1} ${x + r * 1.15} ${y - r * 0.4} ${x + r} ${y + 40} Q ${x + r * 0.6} ${y - 6} ${x + r * 0.2} ${y + 6} Q ${x - r * 0.3} ${y - 30} ${x - r} ${y + 30} Z`, "#f4f1ea", OUT, 7); line(g, [[x - r * 0.72, y - r * 0.3], [x + r * 0.76, y - r * 0.36]], "#5ab0d8", 16); }
// nguoi be meo truoc nguc
function holding(g, t, o = {}) {
  const x = o.x || 540, y = o.y || 1520, s = o.s || 3.3;
  chibi(g, AN, { x, y, s, t, light: o.light || LT.warm, shadow: false, eyes: o.eyes || "happy", pupil: o.pupil, look: o.look || [0, 0], mouth: o.mouth || "smile", brows: o.brows || [0, 0, 0], sweat: o.sweat, hl: [8, 40], hr: [-8, 40], bl: 30, br: -30 });
  const cy = y - 4;
  cat(g, x, cy, { s: s * 0.38, t, wet: o.wet, ear: true, color: MUOP, eyes: o.cat || "happy", puff: o.puff || 0, look: o.catLook || [0, 0], tailSp: o.puff ? 14 : 2 });
  // hai canh tay vong qua om meo
  for (const sd of [-1, 1]) { const hx = x + sd * 12 * s, hy = y - 17 * s; limb(g, x + sd * 31 * s, y - 88 * s, hx + sd * 10 * s, hy - 3 * s, -sd * 17 * s, 17 * s, AN.topColor, {}); shape(g, ell(hx, hy, 14 * s, 10.5 * s, -sd * 0.35), AN.skin, OUT, 6); line(g, [[hx - sd * 6 * s, hy - 3 * s], [hx - sd * 12 * s, hy]], OUT, 4); }
}
shots.push({ t0: S("s08"), trans: "fade",
  cam: (t) => ({ x: 540, y: 1100, z: kf(t, [[tLau, 1.1], [tCuoi, 1.0]]) }),
  draw(g, t, lt, cam) {
    drawLayer(g, lampRoom().l, cam);
    const rub = t > tLau - 0.15 && t < tCuoi;
    world(g, cam, () => {
      holding(g, t, { wet: t < tLau + 0.5, eyes: rub ? "happy" : t > tLen ? "open" : "happy", mouth: t > tCuoi && t < tCuoi + 1.2 ? "grin" : "smile", cat: rub ? "closed" : "happy", look: [0, t > tLen ? -0.3 : 0] });
      if (rub) { const sx = Math.sin(t * 18) * 40; towel(g, 540 + sx, 1300, 165, t); for (const sd of [-1, 1]) shape(g, ell(540 + sx + sd * 120, 1280, 40, 32), AN.skin, OUT, 6); for (let i = 0; i < 9; i++) { const u = (t * 2 + hash(i)) % 1; g.globalAlpha = 1 - u; shape(g, ell(540 + (hash(i + 3) - 0.5) * 700 * (0.4 + u), 1220 - u * 220 + u * u * 260, 8, 12), "#bfe4ff", "#3f7fb5", 3); g.globalAlpha = 1; } }
      onoma(g, "hì hì", 850, 660, 90, t, tCuoi, 1.0, { fill: "#fff", rot: 0.12 });
      for (let i = 0; i < 4; i++) { if (t < tCuoi) break; const u = (t * 0.5 + i / 4) % 1; g.globalAlpha = Math.sin(Math.PI * u); shape(g, heartPath(190 + Math.sin(u * 8 + i) * 36 + (i % 2) * 700, 1100 - u * 360, 30), "#ff7a8a", OUT, 5); g.globalAlpha = 1; }
    });
    FX.vignette(g, 0.3);
  } });
// 9. khoa cua, vao phong ngu
shots.push({ t0: S("s09"), trans: "whip",
  cam: (t) => ({ x: 560, y: 1000, z: 1.12 }),
  draw(g, t, lt, cam) {
    if (t < tVao) {
      doorSet(g, cam, t, {});
      world(g, cam, () => {
        const c = seg(t, tKhoa, tKhoa + 0.25);
        chibi(g, AN, { x: 850, y: 1640, s: 2.6, flip: -1, t, light: LT.night, eyes: "happy", mouth: "smile", hr: [54, -4 - c * 8], br: -20, handR: "fist" });
        at(g, 740, 915, c * Math.PI / 2, 1, 1, () => { shape(g, circ(0, 0, 34), "#e0b84a", OUT, 6); shape(g, rrect(-8, -44, 16, 56, 7), "#c9a44a", OUT, 5); });
        onoma(g, "cạch!", 700, 720, 100, t, tKhoa + 0.2, 0.8, { fill: "#fff", rot: -0.1 });
        onoma(g, "cạch!", 330, 960, 90, t, tKhoa + 0.6, 0.8, { fill: "#fff", rot: 0.1 });
      });
      darkness(g, 0.4, [[650, 1000, 800]]);
    } else {
      drawLayer(g, nightBed().l, cam);
      const walk = seg(t, tVao, S("s10") + 0.1), wp = walkPose(t * 1.8);
      world(g, cam, () => { sideBed(g, t, { amp: 0, breath: 0 }); chibi(g, AN, { x: lerp(120, 340, walk), y: 1720, s: 2.4, t, light: LT.night, fl: wp.fl, fr: wp.fr, bob: wp.bob, eyes: "sleepy", mouth: "O" }); onoma(g, "oáp~", 420, 980, 90, t, tVao + 0.3, 0.9, { fill: "#e4e9ff" }); });
      darkness(g, 0.42, [[430, 1200, 800]]);
    }
  } });
// 10. cai chan phap phong
shots.push({ t0: S("s10"), trans: "cut",
  cam: (t) => ({ x: kf(t, [[S("s10"), 540], [tChan - 0.2, 560], [tPhap + 0.4, 740, eIO]]), y: kf(t, [[tChan - 0.2, 1100], [tPhap + 0.4, 1200]]), z: kf(t, [[S("s10"), 1.0], [tChan, 1.06], [tPhap + 0.6, 1.5, eIO], [S("s11"), 1.62]]) }),
  draw(g, t, lt, cam) {
    drawLayer(g, nightBed().l, cam);
    const on = seg(t, tPhap - 0.4, tPhap);
    world(g, cam, () => sideBed(g, t, { breath: Math.sin((t - tPhap) * 5.2), amp: 34 * on }));
    darkness(g, 0.42 + 0.16 * on, [[560, 1180, 720]]);
    onoma(g, "...", 760, 640, 130, t, tChan + 0.2, 1.1, { fill: "#fff" });
    world(g, cam, () => { const k = seg(t, tPhap, tPhap + 0.35, eOut); if (k > 0) chibi(g, AN, { x: lerp(-260, 300, k), y: 1720, s: 2.3, t, shadow: false, light: LT.night, eyes: "wide", pupil: 3.5, look: [1, -0.6], noBlink: true, mouth: "O", brows: [-10, 6, -6], sweat: true, hl: [-20, 30], hr: [20, 30] }); });
  } });
// 11. tieng gu gu, mot cai duoi tho ra
function tail(g, x, y, out, t) { // ve TRUOC chan (under) de goc duoi nam duoi mep chan
  if (out <= 0.01) return;
  const p = new Path2D(), sw = Math.sin(t * 5) * 30;
  p.moveTo(880, 1430); p.bezierCurveTo(880, 1430 + 240 * out, 960 + 80 * out, 1450 + 200 * out, 940 + (170 + sw) * out, 1520 - 40 * out);
  g.lineCap = "round"; g.strokeStyle = OUT; g.lineWidth = 66; g.stroke(p); g.strokeStyle = MUOP; g.lineWidth = 50; g.stroke(p); g.strokeStyle = shade(MUOP, 0.3); g.setLineDash([22, 40]); g.lineCap = "butt"; g.stroke(p); g.setLineDash([]);
}
shots.push({ t0: S("s11"), trans: "cut",
  cam: (t) => ({ x: 910, y: 1390, z: kf(t, [[S("s11"), 1.55], [tTho, 1.6], [tTho + 0.5, 1.9, eOut], [S("s12"), 2.0]]) }),
  draw(g, t, lt, cam) {
    drawLayer(g, nightBed().l, cam);
    const growl = t > tGu - 0.1 && t < tGu + 1.0 ? Math.sin(t * 60) * 3 : 0;
    world(g, cam, () => {
      sideBed(g, t, { breath: Math.sin((t - tPhap) * 5.2), amp: 20, under: (g) => tail(g, 0, 0, seg(t, tDuoi - 0.1, tTho + 0.4, eOut), t + growl * 0.02) });
      onoma(g, "gừ... gừ...", 800, 1010, 70, t, tGu - 0.1, 1.3, { fill: "#ffd8c0", rot: -0.06, rise: 4 });
    });
    darkness(g, 0.55, [[cam.x > 0 ? 620 : 540, 1100, 800]]);
  } });
// 12. Muop tren tay xu long, nhin cham cham
shots.push({ t0: S("s12"), trans: "cut",
  cam: (t) => ({ x: 540, y: kf(t, [[S("s12"), 1050], [tChamCh, 1180]]), z: kf(t, [[S("s12"), 1.0], [tXu + 0.1, 1.08], [tChamCh, 1.14], [S("s13"), 1.5]]) }),
  draw(g, t, lt, cam) {
    drawLayer(g, nightBed().l, cam);
    const p = seg(t, tXu - 0.1, tXu + 0.25);
    world(g, cam, () => holding(g, t, { light: LT.night, eyes: "wide", pupil: 3.5, look: [1, 0.6], mouth: "wobble", brows: [-10, 12, -12], sweat: true, puff: p * 1.9, cat: p > 0.5 ? "slit" : "wide", catLook: [1, 0.4] }));
    onoma(g, "XÌÌÌ!", 800, 700, 110, t, tXu, 0.9, { fill: "#ff9a8a", rot: 0.14 });
    darkness(g, 0.46, [[540, 1150, 820]]);
  } });
// 13. neu la ban, ban co lat chan ra khong?
shots.push({ t0: S("s13"), trans: "fade",
  cam: (t) => ({ x: kf(t, [[S("s13"), 660], [tLat, 750]]), y: kf(t, [[S("s13"), 1180], [D.total, 1290]]), z: kf(t, [[S("s13"), 1.2], [D.total, 1.75]]) }),
  draw(g, t, lt, cam) {
    drawLayer(g, nightBed().l, cam);
    const lift = seg(t, tLat - 0.1, D.total - 0.15, eIO);
    world(g, cam, () => {
      sideBed(g, t, { breath: Math.sin((t - tPhap) * 5.2), amp: 18, under: (g) => tail(g, 0, 0, 1, t) });
      // mep chan duoc keo len, ben trong toi om va hai con mat
      const h = lift * 150;
      if (h > 2) {
        const hole = new Path2D(`M 600 1500 Q 750 ${1500 - h * 2} 900 1500 Q 750 1520 600 1500 Z`);
        g.fillStyle = "#05030a"; g.fill(hole);
        g.save(); g.clip(hole); const e = seg(t, tKhongQ - 0.5, tKhongQ), blink = (t - tKhongQ) % 1.6 > 1.45;
        if (e > 0 && !blink) for (const sd of [-1, 1]) { const x = 775 + sd * 42, y = 1500 - h * 0.45; glow(g, x, y, 60, "#c8ff5a", 0.8 * e); shape(g, ell(x, y, 22 * e, 17 * e), "#d8ff6a", null); g.fillStyle = "#101c00"; g.fill(ell(x, y, 4, 14 * e)); }
        g.restore();
        g.strokeStyle = OUT; g.lineWidth = 8; g.stroke(hole); g.strokeStyle = "#8d94e8"; g.lineWidth = 14; g.beginPath(); g.moveTo(600, 1500); g.quadraticCurveTo(750, 1500 - h * 2, 900, 1500); g.stroke();
      }
      // tay rut re voi vao
      const rx = lerp(340, 590, seg(t, S("s13"), tLat + 0.3, eOut)), ry = 1500 - h * 0.6 + Math.sin(t * 30) * 2.5;
      const a = limb(g, rx - 480, ry + 190, rx, ry, -40, 62, AN.topColor, {});
      at(g, rx, ry, a - Math.PI / 2, 4.2, 4.2, () => { shape(g, ell(0, 5, 12, 13), AN.skin, OUT, 1.6); shape(g, ell(-11, 6, 5, 8, 0.6), AN.skin, OUT, 1.6); for (let i = 0; i < 4; i++) shape(g, ell(-7.5 + i * 5.2, 17, 3, 5.5), AN.skin, OUT, 1.4); });
    });
    darkness(g, 0.52, [[cam.x > 0 ? 600 : 540, 1120, 760]]);
    const k = eBack(prog(t, tKhongQ - 0.1, tKhongQ + 0.25)); if (k > 0.01 && !window.__cover) at(g, 540, 440, -0.04, k, k, () => { text(g, "BẠN CÓ LẬT", 0, 0, 118, "#fff", { stroke: "#1c0d20", sw: 28, shadow: true }); text(g, "KHÔNG?", 0, 150, 170, "#ffd23f", { stroke: "#1c0d20", sw: 38, shadow: true }); });
  } });

window.FILM = {
  shots,
  title: { lines: [{ t: "AI GÕ CỬA", size: 140 }, { t: "LÚC 12 GIỜ ĐÊM?", size: 100 }], y: 560, lh: 140, t1: 1.55 },
  keys: ["mười hai giờ", "Cộc", "Mướp", "mắt thần", "trống trơn", "sát dưới đất", "mở toang cửa", "Meo", "vòng cổ đỏ", "tai bị sứt", "phập phồng", "gừ gừ", "cái đuôi", "xù hết lông", "lật chăn"],
  capY: 1590,
  shakes: [[tCoc1, 14, 0.25], [tCoc2, 14, 0.25], [tCoc3, 14, 0.25], [tk1, 10, 0.2], [tk2, 10, 0.2], [tk3, 10, 0.2], [tMo + 0.15, 30, 0.4]],
  sfx: [
    [0.0, "crickets", 0.3, 2], [tCoc1, "knock", 1.0], [tCoc2, "knock", 1.0], [tCoc3, "knock", 1.0], [tAi, "sting", 0.3],
    [S("s02"), "crickets", 0.4], [tNgu, "purr", 0.6, 1.4],
    [S("s03") + 0.1, "creak", 0.5], [S("s03") + 0.3, "step", 0.4], [S("s03") + 0.8, "step", 0.4], [S("s03") + 1.3, "step", 0.4], [tThan + 0.2, "whoosh", 0.4], [tKhong, "heartbeat", 0.5, 1.4],
    [tk1, "knock", 1.0], [tk2, "knock", 1.0], [tk3, "knock", 1.0], [tk1 + 0.05, "sting", 0.55],
    [S("s05"), "heartbeat", 0.9, tMo - S("s05")], [tChao + 0.1, "clank", 0.45], [t1, "drum", 0.35], [t2, "drum", 0.35], [t3, "gong", 0.3], [tMo + 0.1, "creak", 0.8], [tMo + 0.15, "boom", 0.7],
    [S("s06"), "drip", 0.6], [S("s06") + 0.9, "drip", 0.5], [tMeo, "meow", 1.0], [S("s06") + 2.3, "drip", 0.5],
    [tLa + 0.2, "chime", 0.6], [tVong, "pop", 0.8], [tTai, "pop", 0.8],
    [tBe, "purr", 0.7, 2.6], [tLau - 0.1, "swish", 0.5], [tLau + 0.2, "swish", 0.5], [tLau + 0.5, "swish", 0.45], [tCuoi, "giggle", 0.5],
    [tKhoa + 0.2, "click", 1.0], [tKhoa + 0.6, "click", 1.0], [tVao + 0.1, "step", 0.4], [tVao + 0.5, "step", 0.4],
    [tChan, "rumble", 0.25, 2.4], [tPhap, "heartbeat", 0.7, S("s11") - tPhap],
    [tGu - 0.1, "purr", 1.0, 1.4], [tDuoi, "swish", 0.6], [tTho, "sting", 0.7],
    [tXu, "hiss", 0.9], [tChamCh, "heartbeat", 0.8, 2.0],
    [S("s13"), "heartbeat", 0.9, D.total - S("s13")], [tLat, "creak", 0.4], [tKhongQ - 0.4, "sting", 0.6],
  ],
};
