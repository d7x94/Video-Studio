// hieu_ung.js: hieu ung dung chung cho canh 3D diorama. Moi hieu ung la ham cua thoi gian (update(t)), nen tua lui,
// chup khung, render song song deu dung. Khong dung filter CSS hay hau ky (render cham).
//
//   import * as E from "./hieu_ung.js";
//   const bui = E.bui(scene, { x: 0, y: 0.1, z: 0.5, t0: 1.2 });          // bui tung len khi nga, vat roi cham dat
//   const sao = E.saoVa(scene, { x: 0.4, y: 1.6, z: 0.6, t0: 0.8 });       // sao trang loe 0,25 giay o diem va cham
//   const lap = E.lapLanh(scene, { x: 0, y: 1.5, z: 0, r: 0.9, t0: 2 });    // lap lanh quanh vat quy, vat bien doi
//   const bao = E.denBao(st, { t0: 1, t1: 4 });                             // den bao do nhap nhay, ca canh nhuom do
//   const mua = E.mua(scene, { vung: [-6, 6, -4, 4], cao: 9 });            // mua roi xien
//   const cl = E.chatLieu(nguoi.g, "kim-cuong", { t0: 1.5, dur: 1.2 });     // nguoi/vat hoa kim cuong tu chan len dau
//   const dau = E.dauIn(scene, { x: 0, y: 0.02, z: 1, t0: 1, mau: "#c8662e" });  // dau ban tay in tren mat dat, bac da
//   const tt = E.thoiGian([[2.0, 3.5]]);  // dong bang: tt(t) dung yen tu 2,0 den 3,5 giay (vat lo lung giua troi)
//   S.run(DUR, (t) => { [bui, sao, lap, bao, mua, cl, dau].forEach(e => e.update(t)); da.position.y = roi(tt(t)); st.render(); });
//
// Moi canh toi da mot hai hieu ung chinh; hieu ung la dau cham cho mot tu trong loi doc, dat t0 dung moc tu do.
import * as THREE from "three";
import * as D from "./world.js";

const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (u) => 1 - Math.pow(1 - cl(u), 3);

function spriteTex(draw, n = 128) {
  const cv = document.createElement("canvas"); cv.width = cv.height = n; draw(cv.getContext("2d"), n);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let _star = null, _soft = null;
const starTex = () => _star || (_star = spriteTex((g, n) => {
  const c = n / 2; const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(255,250,220,0.9)"); gr.addColorStop(1, "rgba(255,240,200,0)");
  g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? n * 0.09 : n * 0.5; g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath(); g.fill();
}));
const softTex = () => _soft || (_soft = spriteTex((g, n) => {
  const c = n / 2, gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.55, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, n, n);
}));

// Bui: n cum mem bung ra theo hinh vanh khan, bay len, mo dan trong dur giay. mau: mau bui (dat, voi, khoi)
export function bui(parent, { x = 0, y = 0.05, z = 0, t0 = 0, dur = 0.9, n = 14, co = 1, mau = 0xd9c6a3, seed = 3 } = {}) {
  const R = D.rng(seed), g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const ps = Array.from({ length: n }, () => {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: mau, transparent: true, depthWrite: false, opacity: 0 }));
    const a = R() * Math.PI * 2, v = 0.5 + R() * 0.8; g.add(m);
    return { m, dx: Math.cos(a) * v, dz: Math.sin(a) * v * 0.6, up: 0.2 + R() * 0.5, s: 0.35 + R() * 0.35, d: R() * 0.08 };
  });
  return { g, update(t) { const u0 = (t - t0) / dur;
    ps.forEach(p => { const u = u0 - p.d; const on = u >= 0 && u <= 1; p.m.visible = on; if (!on) return; const k = ease(u);
      p.m.position.set(p.dx * k * co, p.up * k * co, p.dz * k * co); p.m.scale.setScalar(p.s * co * (0.6 + 1.2 * k)); p.m.material.opacity = 0.85 * (1 - u) * cl(u * 6); }); } };
}

// Sao va: sao trang loe tai diem va cham (nam dam, va vao vat cung, dong cua), bung 0,07 giay, giu, mo trong tong dur
export function saoVa(parent, { x = 0, y = 1, z = 0, t0 = 0, dur = 0.28, co = 0.9 } = {}) {
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
  m.position.set(x, y, z); m.renderOrder = 20; parent.add(m);
  return { m, update(t) { const u = (t - t0) / dur; m.visible = u >= 0 && u <= 1; if (!m.visible) return;
    m.scale.setScalar(co * (u < 0.25 ? ease(u / 0.25) : 1) * (1 + 0.2 * u)); m.material.opacity = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4; m.material.rotation = u * 0.6; } };
}

// Lap lanh: n ngoi sao nho nhap nhay luan phien quanh mot diem trong ban kinh r (vat quy, vat vua bien doi, mat long lanh)
export function lapLanh(parent, { x = 0, y = 1, z = 0, r = 0.8, n = 7, t0 = 0, t1 = 1e9, co = 0.32, seed = 7 } = {}) {
  const R = D.rng(seed), g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const ps = Array.from({ length: n }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.set((R() - 0.5) * 2 * r, (R() - 0.5) * 2 * r, (R() - 0.2) * r); g.add(m); return { m, ph: R(), sp: 1.2 + R() * 1.3 }; });
  return { g, update(t) { const on = t >= t0 && t <= t1; ps.forEach(p => { p.m.visible = on; if (!on) return;
    const w = Math.max(0, Math.sin(((t - t0) * p.sp + p.ph) * Math.PI * 2)); p.m.scale.setScalar(co * w * w); p.m.material.rotation = t; }); } };
}

// Den bao: canh nhuom mau (mac dinh do) nhap nhay theo nhip, nang giam, troi tram. st: ket qua D.stage
export function denBao(st, { t0 = 0, t1 = 1e9, mau = 0xff2a1a, nhip = 1.6, manh = 3.2 } = {}) {
  const { scene, sun } = st; const hemi = scene.children.find(c => c.isHemisphereLight);
  const L = new THREE.PointLight(mau, 0, 30, 1.2); L.position.set(0, 5, 4); scene.add(L);
  const sun0 = sun ? sun.intensity : 0, hemi0 = hemi ? hemi.intensity : 0;
  return { L, update(t) { const on = t >= t0 && t <= t1, k = on ? cl((t - t0) / 0.25) * cl((t1 - t) / 0.25) : 0;
    const pulse = 0.55 + 0.45 * Math.cos((t - t0) * Math.PI * 2 * nhip);
    L.intensity = manh * 10 * k * pulse; if (sun) sun.intensity = sun0 * (1 - 0.7 * k); if (hemi) hemi.intensity = hemi0 * (1 - 0.6 * k); } };
}

// Mua: n vet mua xien roi lien tuc trong vung [x0, x1, z0, z1], cao `cao`
export function mua(parent, { vung = [-6, 6, -4, 4], cao = 9, n = 420, toc = 14, xien = 0.18, mau = 0xbfd8ee, seed = 11, t0 = -1e9, t1 = 1e9 } = {}) {
  const R = D.rng(seed), pos = new Float32Array(n * 6), base = [];
  for (let i = 0; i < n; i++) base.push([vung[0] + R() * (vung[1] - vung[0]), R() * cao, vung[2] + R() * (vung[3] - vung[2])]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const ln = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: mau, transparent: true, opacity: 0.55, depthWrite: false })); parent.add(ln);
  return { ln, update(t) { ln.visible = t >= t0 && t <= t1; if (!ln.visible) return;
    base.forEach(([x, y, z], i) => { const yy = ((y - t * toc) % cao + cao) % cao, j = i * 6; pos.set([x + yy * xien, yy, z, x + (yy + 0.45) * xien, yy + 0.45, z], j); });
    geo.attributes.position.needsUpdate = true; } };
}

// Chat lieu: doi mat ca nguoi/vat sang chat lieu khac, lan tu duoi len trong dur giay (hoa da, hoa kim cuong, nhung vang...)
export const CHAT_LIEU = {
  "kim-cuong": () => new THREE.MeshPhysicalMaterial({ color: 0xdff3ff, roughness: 0.04, metalness: 0.05, transparent: true, opacity: 0.78, clearcoat: 1, iridescence: 0.6, flatShading: true, emissive: 0x2a3a48 }),
  "da": () => D.mat(0x8d8a86, { roughness: 0.95, flatShading: true }),
  "vang": () => new THREE.MeshStandardMaterial({ color: 0xffc93c, roughness: 0.25, metalness: 1 }),
  "dat-set": () => D.mat(0xc8703c, { roughness: 1 }),
  "su": () => new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.12, metalness: 0 }),
  "thep-den": () => new THREE.MeshStandardMaterial({ color: 0x22252b, roughness: 0.35, metalness: 0.9 }),
  "bang": () => new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.1, transparent: true, opacity: 0.7, clearcoat: 1 }),
};
export function chatLieu(obj, ten, { t0 = 0, dur = 1 } = {}) {
  if (!CHAT_LIEU[ten]) throw new Error("chatLieu: chua co " + ten + ". Co: " + Object.keys(CHAT_LIEU).join(", "));
  const M = CHAT_LIEU[ten](), parts = [], v = new THREE.Vector3();
  obj.updateMatrixWorld(true);
  obj.traverse(o => { if (o.isMesh && o.visible && !(o.material && o.material.map)) { o.getWorldPosition(v); parts.push({ o, m0: o.material, y: v.y }); } });
  const ys = parts.map(p => p.y), lo = Math.min(...ys), hi = Math.max(...ys);
  return { update(t) { const h = lo + (hi - lo + 0.01) * cl((t - t0) / dur); parts.forEach(p => { p.o.material = t >= t0 && p.y <= h ? M : p.m0; }); } };
}

// Dau in: hinh ban tay (hoac tron) in len mat phang, hien dan tu t0 trong 0,4 giay. ry: xoay quanh truc dung; nam: true nam ngang
export function dauIn(parent, { x = 0, y = 0.02, z = 0, ry = 0, co = 0.5, t0 = 0, mau = "#c8662e", hinh = "tay", nam = true } = {}) {
  const tex = spriteTex((g, n) => { g.fillStyle = mau; g.globalAlpha = 0.9; const c = n / 2;
    if (hinh === "tay") { g.beginPath(); g.ellipse(c, c + n * 0.12, n * 0.2, n * 0.22, 0, 0, 7); g.fill();
      [[-0.17, -0.12, -0.5], [-0.07, -0.22, -0.15], [0.04, -0.24, 0.05], [0.14, -0.19, 0.25], [0.26, 0.04, 0.9]].forEach(([dx, dy, a]) => {
        g.save(); g.translate(c + dx * n, c + dy * n); g.rotate(a); g.beginPath(); g.ellipse(0, 0, n * 0.05, n * 0.13, 0, 0, 7); g.fill(); g.restore(); });
    } else { g.beginPath(); g.arc(c, c, n * 0.4, 0, 7); g.fill(); }
  }, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(co, co), new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 1 }));
  m.position.set(x, y, z); if (nam) m.rotation.x = -Math.PI / 2; m.rotation[nam ? "z" : "y"] = ry; parent.add(m);
  return { m, update(t) { const u = cl((t - t0) / 0.4); m.visible = t >= t0; m.material.opacity = u; } };
}

// Thoi gian co doan dung: tt = thoiGian([[a, b], ...]) roi dung tt(t) thay t cho vat can dong bang (lo lung giua troi, dong ho dung)
export function thoiGian(doan) {
  return (t) => { let lost = 0; for (const [a, b] of doan) { if (t >= b) lost += b - a; else if (t > a) { lost += t - a; } } return t - lost; };
}
