// mat3d.js: mat ve 2D dan len dau nhan vat 3D (D.person) de co bieu cam ro nhu hoat hinh: long may, mat, mieng, nuoc mat,
// mo hoi, dau gian, ma hong, vach u am. Mat va mieng 3D goc bi an; mat ve doc do mo mat (chop) va do mo mieng tu actor3d
// nen nhep mieng va chop mat van chay khi dung chung A.actor.
//
//   import * as A from "./actor3d.js";
//   import * as F from "./mat3d.js";
//   const an = D.person(scene, "be-an", { x: 0, z: 0, s: 1.3 });
//   const dien = A.actor(an, new A.Track({ seed: 2 }).talk(0.3, { dur: 2 }));
//   const mat = F.mat(an, [[0, "binh-thuong"], [1.4, "soc"], [2.6, "gian"]]);
//   S.run(DUR, (t) => { dien.update(t); mat.update(t); st.render(); });
//
// Goi mat.update(t) SAU actor.update(t) (doc mieng, mat vua dat). Danh sach bieu cam: F.BIEU_CAM (in ra bang Object.keys).
// Chi ve lai canvas khi trang thai doi (bieu cam, do mo mieng, chop), nen gan nhu khong ton them thoi gian render.
import * as THREE from "three";

const W = 640, H = 520;                 // canvas mat; ti le khop phan cau dan len (rong 1.6 rad x cao 1.3 rad)
const PHI = 1.6, TH0 = 0.95, TH = 1.3;  // phan cau phia truoc: phi quanh truc y, theta tu dinh dau
const EX = [171, 469], EY = 266, MY = 418;  // vi tri hai mat va mieng tren canvas (trung mat, mieng 3D goc)
const INK = "#241512";

// moi bieu cam: may (long may: goc trong, do cao), mat (kieu), mieng (kieu), them (lop phu)
//  may.g > 0: dau trong cua long may ha xuong (gian); < 0: dau trong nhuong len (buon, lo). may.y < 0: nhuong cao (ngac nhien)
export const BIEU_CAM = {
  "binh-thuong": { may: { g: 0, y: 0 }, mat: "tron", mieng: "mim" },
  "vui":         { may: { g: -0.1, y: -6 }, mat: "cuoi", mieng: "cuoi", them: ["ma-hong"] },
  "cuoi-lon":    { may: { g: -0.15, y: -10 }, mat: "cuoi", mieng: "ha", them: ["ma-hong"] },
  "gian":        { may: { g: 0.55, y: 8 }, mat: "tron-nho", mieng: "nghien", them: ["dau-gian"] },
  "quat":        { may: { g: 0.6, y: 6 }, mat: "tron-nho", mieng: "ha", them: ["dau-gian"] },
  "so":          { may: { g: -0.45, y: -14 }, mat: "to", mieng: "run", them: ["mo-hoi"] },
  "soc":         { may: { g: -0.1, y: -26 }, mat: "to", mieng: "o" },
  "lo":          { may: { g: -0.4, y: -6 }, mat: "tron", mieng: "run", them: ["mo-hoi"] },
  "buon":        { may: { g: -0.5, y: 0 }, mat: "nua", mieng: "meu" },
  "khoc":        { may: { g: -0.55, y: -4 }, mat: "nham-khoc", mieng: "meu-mo", them: ["nuoc-mat"] },
  "rom-rom":     { may: { g: -0.5, y: -4 }, mat: "long-lanh", mieng: "meu", them: ["giot-le"] },
  "khinh":       { may: { g: 0.2, y: 0, lech: true }, mat: "lim", mieng: "nhech" },
  "nham-hiem":   { may: { g: 0.45, y: 6 }, mat: "lim", mieng: "nhech", them: ["u-am"] },
  "quyet-tam":   { may: { g: 0.35, y: 4 }, mat: "tron-sang", mieng: "thang" },
  "u-am":        { may: { g: -0.45, y: 4 }, mat: "nua", mieng: "meu", them: ["u-am"] },
  "ngo-ngac":    { may: { g: 0, y: -18, lech: true }, mat: "cham", mieng: "nho" },
  "met":         { may: { g: -0.3, y: 6 }, mat: "nua", mieng: "thang", them: ["mo-hoi"] },
  "ngu":         { may: { g: 0, y: 4 }, mat: "nham", mieng: "nho" },
  "chet-lang":   { may: { g: 0, y: -20 }, mat: "cham", mieng: "thang", them: ["u-am"] },
};

function brows(g, e) {
  const m = e.may; g.lineWidth = 18; g.lineCap = "round"; g.strokeStyle = INK;
  EX.forEach((x, i) => {
    const d = i ? 1 : -1;                      // -1 mat trai (phia nguoi xem), 1 mat phai; dau ngoai o x + d*half
    const lift = m.lech && i ? -14 : 0;        // nhuong mot ben
    const y = EY - 96 + m.y * 1.3 + lift, half = 50, gy = m.g * 58;
    // dau trong (gan mui) ha xuong khi g > 0 (gian, nham hiem), nhuong len khi g < 0 (buon, so)
    g.beginPath(); g.moveTo(x + d * half, y - gy * 0.3); g.lineTo(x - d * half * 0.9, y + gy * 0.7 - (m.g < 0 ? 4 : 0));
    g.stroke();
  });
}

function eye(g, kind, x, y, open, t) {
  g.fillStyle = INK; g.strokeStyle = INK; g.lineCap = "round";
  const o = Math.max(0.08, Math.min(1, open));
  const ellipse = (rx, ry, fill = INK) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, Math.max(2, ry), 0, 0, 7); g.fill(); };
  // mi mat sup: xoa nua tren cua mat (lo da that cua dau ben duoi), khong to mau da len canvas
  const cut = (cx, cy, w, h) => { g.save(); g.globalCompositeOperation = "destination-out"; g.fillRect(cx, cy, w, h); g.restore(); };
  const glint = (dx, dy, r) => { if (o < 0.5) return; g.fillStyle = "#fff"; g.beginPath(); g.arc(x + dx, y + dy, r, 0, 7); g.fill(); };
  if (kind === "cuoi") { g.lineWidth = 12; g.beginPath(); g.arc(x, y + 14, 26, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
  if (kind === "nham" || o < 0.2) { g.lineWidth = 10; g.beginPath(); g.moveTo(x - 24, y); g.quadraticCurveTo(x, y + 10, x + 24, y); g.stroke(); return; }
  if (kind === "nham-khoc") { g.lineWidth = 11; g.beginPath(); g.moveTo(x - 26, y - 6); g.quadraticCurveTo(x, y + 14, x + 26, y - 6); g.stroke(); return; }
  if (kind === "to") { ellipse(31, 37 * o, "#fff"); g.lineWidth = 7; g.beginPath(); g.ellipse(x, y, 31, Math.max(2, 37 * o), 0, 0, 7); g.stroke(); ellipse(8, 8 * o); return; }
  if (kind === "cham") { ellipse(9, 9 * o); return; }
  if (kind === "tron-nho") { ellipse(17, 19 * o); glint(5, -6, 4); return; }
  if (kind === "nua") { ellipse(20, 24 * o); cut(x - 30, y - 34, 60, 30); g.lineWidth = 7; g.beginPath(); g.moveTo(x - 24, y - 4); g.lineTo(x + 24, y - 4); g.stroke(); return; }
  if (kind === "lim") { ellipse(20, 24 * o); cut(x - 30, y - 34, 60, 36); g.lineWidth = 8; g.beginPath(); g.moveTo(x - 25, y + 1); g.lineTo(x + 25, y + 1); g.stroke(); return; }
  if (kind === "long-lanh") { ellipse(24, 28 * o); glint(-7, -10, 9); glint(8, 9, 5); g.fillStyle = "rgba(150,210,255,0.55)"; g.beginPath(); g.ellipse(x, y + 18 * o, 22, 9 * o, 0, 0, 7); g.fill(); return; }
  if (kind === "tron-sang") { ellipse(22, 26 * o); glint(-6, -9, 8); glint(7, 8, 3); return; }
  ellipse(21, 25 * o); glint(-5, -8, 7);        // tron
}

function mouth(g, kind, m, t) {
  const x = W / 2, y = MY; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = INK; g.fillStyle = "#7a2c26";
  const opened = (w, h) => { g.beginPath(); g.ellipse(x, y, w, Math.max(3, h), 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
    if (h > 14) { g.fillStyle = "#e8807a"; g.beginPath(); g.ellipse(x, y + h * 0.5, w * 0.55, h * 0.35, 0, 0, 7); g.fill(); } };
  // dang noi (m > 0.12) thi mieng mo theo m; nghien giu rang, nhech mo lech, meu/meu-mo giu khoe mieng tre xuong, con lai mo tron
  if (m > 0.12 && !["cuoi", "ha", "o"].includes(kind)) {
    const w = kind === "nghien" ? 34 : 26;
    if (kind === "nghien") { g.fillStyle = "#fff"; g.fillRect(x - w, y - 8 - 14 * m, w * 2, 16 + 28 * m); g.lineWidth = 6; g.strokeRect(x - w, y - 8 - 14 * m, w * 2, 16 + 28 * m); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + w, y); g.stroke(); return; }
    if (kind === "nhech") { g.save(); g.translate(x + 6, y); g.rotate(-0.22); g.translate(-x, -y); opened(w, 6 + 18 * m); g.restore(); return; }
    opened(w, 6 + 22 * m);
    if (kind.startsWith("meu")) { g.lineWidth = 6; g.beginPath(); g.moveTo(x - w - 8, y + 12); g.quadraticCurveTo(x - w, y + 2, x - w + 4, y); g.moveTo(x + w + 8, y + 12); g.quadraticCurveTo(x + w, y + 2, x + w - 4, y); g.stroke(); }
    return;
  }
  g.lineWidth = 9;
  switch (kind) {
    case "mim": g.beginPath(); g.moveTo(x - 24, y - 4); g.quadraticCurveTo(x, y + 12, x + 24, y - 4); g.stroke(); return;
    case "cuoi": g.beginPath(); g.moveTo(x - 40, y - 12); g.quadraticCurveTo(x, y + 44 + 10 * m, x + 40, y - 12); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke(); return;
    case "ha": opened(36, 30 + 10 * m); return;
    case "o": opened(22, 30 + 6 * m); return;
    case "nho": opened(9, 8); return;
    case "thang": g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x + 26, y); g.stroke(); return;
    case "meu": g.beginPath(); g.moveTo(x - 28, y + 10); g.quadraticCurveTo(x, y - 14, x + 28, y + 10); g.stroke(); return;
    case "meu-mo": g.beginPath(); g.moveTo(x - 34, y + 18); g.quadraticCurveTo(x, y - 22, x + 34, y + 18); g.quadraticCurveTo(x, y + 4, x - 34, y + 18); g.fill(); g.lineWidth = 6; g.stroke(); return;
    case "nhech": g.beginPath(); g.moveTo(x - 26, y + 4); g.quadraticCurveTo(x + 4, y + 8, x + 30, y - 12); g.stroke(); return;
    case "nghien": g.fillStyle = "#fff"; g.fillRect(x - 34, y - 10, 68, 20); g.lineWidth = 6; g.strokeRect(x - 34, y - 10, 68, 20);
      g.beginPath(); g.moveTo(x - 34, y); g.lineTo(x + 34, y); [-17, 0, 17].forEach(d => { g.moveTo(x + d, y - 10); g.lineTo(x + d, y + 10); }); g.stroke(); return;
    case "run": { g.beginPath(); for (let i = 0; i <= 8; i++) { const px = x - 30 + i * 7.5, py = y + (i % 2 ? -5 : 5); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); return; }
  }
}

function extras(g, list, t) {
  for (const k of list || []) {
    if (k === "ma-hong") { g.fillStyle = "rgba(240,120,110,0.45)"; EX.forEach(x => { g.beginPath(); g.ellipse(x + (x < W / 2 ? -14 : 14), EY + 62, 34, 15, 0, 0, 7); g.fill(); }); }
    if (k === "mo-hoi") { const x = EX[1] + 70, y = EY - 120 + ((t * 40) % 30); g.fillStyle = "#7fc8f5"; g.strokeStyle = "#2f6e9c"; g.lineWidth = 4;
      g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 18, y, x, y + 12); g.quadraticCurveTo(x - 18, y, x, y - 30); g.fill(); g.stroke(); }
    if (k === "dau-gian") { const x = EX[1] + 62, y = EY - 150; g.strokeStyle = "#d8242a"; g.lineWidth = 9; g.lineCap = "round";
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { g.beginPath(); g.moveTo(x + a * 8, y + b * 22); g.quadraticCurveTo(x + a * 10, y + b * 8, x + a * 22, y + b * 8); g.stroke(); }); }
    if (k === "nuoc-mat") { g.fillStyle = "rgba(110,190,245,0.85)"; const f = (t * 3) % 1;
      EX.forEach(x => { g.fillRect(x - 9, EY + 8, 18, H - EY); g.beginPath(); g.ellipse(x, EY + 30 + f * 120, 11, 15, 0, 0, 7); g.fill(); }); }
    if (k === "giot-le") { g.fillStyle = "rgba(110,190,245,0.9)"; const x = EX[0] - 6, y = EY + 34 + ((t * 25) % 60);
      g.beginPath(); g.moveTo(x, y - 16); g.quadraticCurveTo(x + 11, y, x, y + 8); g.quadraticCurveTo(x - 11, y, x, y - 16); g.fill(); }
    if (k === "u-am") { g.strokeStyle = "rgba(60,40,90,0.55)"; g.lineWidth = 7; for (let i = 0; i < 7; i++) { const x = 150 + i * 57; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 70 + (i % 2) * 30); g.stroke(); } }
  }
}

// lich: [[giay, "ten"], ...] hoac mot ten. o: { dap: 0.16 } giay nay khi doi bieu cam (0 de tat)
export function mat(p, lich = "binh-thuong", o = {}) {
  if (p.flat) throw new Error("mat3d: khong dung cho cai bong (flat)");
  const L = (typeof lich === "string" ? [[0, lich]] : lich).slice().sort((a, b) => a[0] - b[0]);
  for (const [, k] of L) if (!BIEU_CAM[k]) throw new Error("mat3d: chua co bieu cam " + k + ". Co: " + Object.keys(BIEU_CAM).join(", "));
  // nhan vat deo khau trang (mask): khong ve mieng. Ghi co vao p lan dau vi ben duoi an mieng 3D (goi mat() lan hai van dung)
  if (p._khau == null) p._khau = !p.mouth.visible;
  const khau = p._khau;
  // an mat, mieng, diem sang, ma 3D goc (cac khoi nho phia truoc dau)
  p.head.children.forEach(c => { if (c.isMesh && c.position.z > 0.3 && c.geometry.parameters && c.geometry.parameters.radius <= 0.081) c.visible = false; });
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new THREE.SphereGeometry(0.446, 48, 32, Math.PI / 2 - PHI / 2, PHI, TH0, TH);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.castShadow = m.receiveShadow = false; m.renderOrder = 2; p.head.add(m);
  const dap = o.dap == null ? 0.16 : o.dap;
  let key = "";
  const at = (t) => { let k = L[0][1], s = L[0][0]; for (const [tt, kk] of L) if (t >= tt) { k = kk; s = tt; } return [k, s]; };
  return {
    mesh: m,
    update(t) {
      const [k, since] = at(t), e = BIEU_CAM[k];
      const sy = p.mouth.scale.y, mo = Math.max(0, Math.min(1, (sy - 0.3) / 1.5));
      const open = p.eyes[0].scale.y;
      const moving = (e.them || []).some(x => ["mo-hoi", "nuoc-mat", "giot-le"].includes(x));
      const nk = [k, mo.toFixed(2), open.toFixed(2), moving ? Math.round(t * 15) : 0].join("|");
      if (nk !== key) {
        key = nk; g.clearRect(0, 0, W, H);
        brows(g, e);
        EX.forEach(x => { g.save(); g.translate(x, EY); g.scale(1.5, 1.5); eye(g, e.mat, 0, 0, open, t); g.restore(); });
        if (!khau) { g.save(); g.translate(W / 2, MY); g.scale(1.4, 1.4); g.translate(-W / 2, -MY); mouth(g, e.mieng, mo, t); g.restore(); }
        extras(g, e.them, t);
        tex.needsUpdate = true;
      }
      // nay nhe khi doi bieu cam: mat phong ra roi ve 1 (doc duoc ngay ca khi cat nhanh)
      const u = dap > 0 && since > 0 ? (t - since) / dap : 1;
      const k2 = u >= 0 && u < 1 ? 1 + 0.06 * Math.sin(u * Math.PI) : 1; m.scale.setScalar(k2);
    },
  };
}
