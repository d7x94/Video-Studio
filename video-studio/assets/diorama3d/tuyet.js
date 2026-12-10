// tuyet.js: thu vien canh Giang sinh / tuyet cho kieu dio (rut tu video "Thi tran Tuyet Roi"). Import: import * as TU from "./tuyet.js";
// Thanh phan: tuyetRoi (hat tuyet TRON, khong dung hat vuong), cay (cay thong co den nhap nhay va sao), hop (hop qua), the3d (the can 3D),
// tuong (tuong bong gon tren buc go, co the lun, nghieng, bay, hien chan dap), nut (vet nut nen tuyet: doan ngan gap khuc, thon dan, co nhanh),
// dam (dam dong hinh tru), kf (noi suy theo phan doan), canh (dung ca canh tu mot dac ta).
// Cach dung nhanh trong canh_src/<id>.js (sau JS_HEAD cua build_mau.py: co san st, scene, camera, DUR, D, S):
//   import * as TU from "./tuyet.js";
//   TU.canh({st,scene,camera,DUR},{ anh:"dem"|"chieu"|"sang", tuong:{lun:[[0,0],[1,0.5]]}, the:[[0,0],[0.6,300]],
//     nguoi:[{id:"anh-khoa",x:1.8,z:0.8,huong:[0,6],prop:"loa",mat:[[0,"lo"],[0.5,"quyet-tam"]],tr:[["talk",0.2,0.5]]}],
//     dam:{n:80,ho:[[0,0],[1,1]]}, fx:[["sao",{x:0,y:1,z:0,t0:0.4}]], may:{kieu:"toan",nhin:[0,2,-1],kc:1.5} });
// MOI THOI DIEM trong dac ta la PHAN TRAM cua canh (0..1), canh() doi sang giay theo DUR: doi loi doc, do dai canh doi theo, khong phai sua tay.
// Ca fx: t0, t1, dur deu la phan tram (bo dur thi dung mac dinh cua hieu_ung.js, tinh bang giay).
// nguoi[].tr = [[ten dong tac, bat dau, dai, tuy chon]] (ten theo motion.js); nguoi[].mat = [[moc, bieu cam]] (theo mat3d.js); prop: "loa", "keo", "tat".
// may: tham so cua may3d.goc; kc la he so khoang cach NHAN THEM voi kc mac dinh cua kieu may (xem references/canh-3d-ba-kieu.md ve he so da dung).
import * as THREE from "three";
import * as D from "./world.js";
import * as A from "./actor3d.js";
import * as F from "./mat3d.js";
import * as E from "./hieu_ung.js";
import * as M from "./may3d.js";
import * as N from "./night.js";
import * as S from "./shell.js";

const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// noi suy phan doan: arr = [[f, v], ...]
export function kf(arr, u, fallback = 0) {
  if (arr == null) return fallback;
  if (typeof arr === "number") return arr;
  if (!arr.length) return fallback;
  if (u <= arr[0][0]) return arr[0][1];
  for (let i = 1; i < arr.length; i++) {
    if (u <= arr[i][0]) { const [a, va] = arr[i - 1], [b, vb] = arr[i]; const k = D.sm((u - a) / Math.max(1e-6, b - a)); return va + (vb - va) * k; }
  }
  return arr[arr.length - 1][1];
}

export function tuyetRoi(scene, { vung = [-10, 10, -10, 8], cao = 11, n = 240, toc = 1.5, seed = 5 } = {}) {
  const R = D.rng(seed), pos = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([vung[0] + R() * (vung[1] - vung[0]), R() * cao, vung[2] + R() * (vung[3] - vung[2]), R() * 6.28, 0.6 + R() * 0.8]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.92, fog: false, depthWrite: false, alphaTest: 0.3, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, 7); g.fill(); return new THREE.CanvasTexture(c); })() })); scene.add(pts);
  return { update(t) { base.forEach(([x, y, z, ph, v], i) => { const yy = ((y - t * toc * v) % cao + cao) % cao; pos.set([x + Math.sin(t * 0.7 + ph) * 0.4, yy, z], i * 3); }); geo.attributes.position.needsUpdate = true; } };
}

export function cay(scene, x, z, { s = 1, nghieng = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.z = nghieng; scene.add(g);
  D.mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.2, 14), D.mat(0x7a4a28), g, 0, 0.6, 0);
  const lv = [[1.9, 2.1, 1.1], [1.55, 1.9, 2.3], [1.15, 1.7, 3.4], [0.75, 1.5, 4.4]];
  lv.forEach(([r, h, y]) => { D.mesh(new THREE.ConeGeometry(r, h, 24), D.mat(0x2f7a4a), g, 0, y, 0); D.mesh(new THREE.ConeGeometry(r * 0.78, h * 0.42, 24), D.mat(0xffffff), g, 0, y + h * 0.28, 0); });
  const star = D.mesh(new THREE.OctahedronGeometry(0.3, 0), new THREE.MeshStandardMaterial({ color: 0xffd34a, emissive: 0xffb300, emissiveIntensity: 1.2 }), g, 0, 5.55, 0);
  const R = D.rng(9), lamps = [], cols = [0xd8392f, 0xffd34a, 0x4aa3ff, 0xff7ac8];
  for (let i = 0; i < 16; i++) {
    const L = lv[i % 4], a = R() * 6.28, k = 0.25 + R() * 0.55, r = L[0] * k * 0.85, y = L[2] - L[1] * 0.35 + (1 - k) * L[1] * 0.7;
    const m = new THREE.MeshStandardMaterial({ color: cols[i % 4], emissive: cols[i % 4], emissiveIntensity: 0.6, roughness: 0.3 });
    D.mesh(new THREE.SphereGeometry(0.13, 12, 10), m, g, Math.cos(a) * r, y, Math.sin(a) * r); lamps.push(m);
  }
  return { g, update(t, k = 1) { star.rotation.y = t * 1.2; lamps.forEach((m, i) => { m.emissiveIntensity = (0.25 + 0.75 * k * (0.5 + 0.5 * Math.sin(t * 3 + i))); }); } };
}

function tagTex() { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return { c, tex, last: null }; }
export function the3d(parent, { x = 0, y = 1, z = 0, co = 1.3 } = {}) {
  const T = tagTex(); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.tex, transparent: true, depthTest: false })); sp.scale.set(co, co / 2, 1); sp.position.set(x, y, z); sp.renderOrder = 30; parent.add(sp);
  return { sp, set(v) { const s = (v >= 0 ? "" : "-") + Math.abs(Math.round(v)) + " ky"; if (s === T.last) return; T.last = s;
    const g = T.c.getContext("2d"); g.clearRect(0, 0, 256, 128); g.fillStyle = "#fffaf0"; g.strokeStyle = "#2a2320"; g.lineWidth = 8; g.beginPath(); g.roundRect(6, 6, 244, 116, 22); g.fill(); g.stroke();
    g.fillStyle = v >= 250 ? "#d8392f" : v < 0 ? "#1b8aa6" : "#2a2320"; g.font = "800 66px 'Be Vietnam Pro',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s.replace("ky", "ký"), 128, 68); T.tex.needsUpdate = true; } };
}

export function hop(parent, x, z, { s = 1, mau = 0xd8392f, day = 0xffd34a, ry = 0, y = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = ry; parent.add(g);
  D.mesh(new THREE.BoxGeometry(1, 0.8, 1), D.mat(mau), g, 0, 0.4, 0);
  D.mesh(new THREE.BoxGeometry(1.03, 0.82, 0.18), D.mat(day), g, 0, 0.4, 0); D.mesh(new THREE.BoxGeometry(0.18, 0.82, 1.03), D.mat(day), g, 0, 0.4, 0);
  [-1, 1].forEach(d => { const b = D.mesh(new THREE.TorusGeometry(0.2, 0.07, 10, 20), D.mat(day), g, d * 0.2, 0.95, 0); b.rotation.y = d * 0.7; });
  D.mesh(new THREE.SphereGeometry(0.11, 12, 10), D.mat(day), g, 0, 0.9, 0);
  return g;
}

// Tuong bong gon cua ong Thi truong tren buc go. set({lun, nghieng, bay})
export function tuong(scene, { x = 0, z = -1.5, s = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const buc = new THREE.Group(); g.add(buc);
  D.mesh(new THREE.BoxGeometry(4.6, 0.55, 3.2), D.mat(0x8a5a33), buc, 0, 0.1, 0);
  for (let i = 0; i < 5; i++) D.mesh(new THREE.BoxGeometry(4.62, 0.02, 0.06), D.mat(0x5a381f), buc, 0, 0.38, -1.2 + i * 0.6);
  const sg = new THREE.Group(); sg.position.y = 0.38; g.add(sg);
  const legs = [-1, 1].map(d => { const l = new THREE.Group(); l.position.set(d * 0.45, 0.2, 0); sg.add(l); D.mesh(new THREE.CapsuleGeometry(0.16, 1.1, 4, 10), D.mat(0x3d2b1f), l, 0, -0.7, 0); D.mesh(new THREE.SphereGeometry(0.2, 10, 8), D.mat(0x2a1d1a), l, 0, -1.4, 0.1); l.visible = false; return l; });
  const W = D.mat(0xfdfdfd, { roughness: 1 }), Y = D.mat(0xf2f2f2, { roughness: 1 });
  [-0.55, 0.55].forEach(d => D.mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.2, 18), W, sg, d, 0.6, 0));
  D.mesh(new THREE.SphereGeometry(1.35, 28, 22), W, sg, 0, 2.2, 0);
  D.mesh(new THREE.SphereGeometry(0.95, 28, 22), Y, sg, 0, 4.05, 0);
  [-1, 1].forEach(d => { const a = D.mesh(new THREE.SphereGeometry(0.5, 16, 12), W, sg, d * 1.75, 2.9, 0.1); a.scale.set(1, 1.5, 1); a.rotation.z = d * -0.5; });
  const hat = D.mesh(new THREE.ConeGeometry(1.45, 0.8, 40), D.mat(0xe9d7a3), sg, 0, 5.02, 0);
  [0.7, 1.15].forEach(r => D.mesh(new THREE.TorusGeometry(r, 0.025, 8, 40), D.mat(0xc9a862), sg, 0, 4.82, 0).rotation.x = Math.PI / 2);
  [-0.33, 0.33].forEach(d => D.mesh(new THREE.SphereGeometry(0.09, 10, 8), D.mat(0x241512), sg, d, 4.2, 0.88));
  const mo = D.mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 24, Math.PI), D.mat(0x7a2c26), sg, 0, 3.8, 0.88); mo.rotation.z = Math.PI;
  [-0.33, 0.33].forEach(d => { const b = D.mesh(new THREE.BoxGeometry(0.34, 0.06, 0.05), D.mat(0x241512), sg, d, 4.38, 0.9); b.rotation.z = d * -0.5; });
  [-0.4, 0.4].forEach(d => { const m = D.mesh(new THREE.SphereGeometry(0.16, 10, 8), D.mat(0xf2a9a0), sg, d * 1.3, 3.95, 0.8); m.scale.set(1, 0.6, 0.3); });
  return { g, buc, sg, set({ lun = 0, nghieng = 0, bay = 0, t = 0, bucAn = false, chan = false } = {}) { sg.position.y = 0.38 - lun * 1.1 + bay; g.rotation.z = nghieng; sg.rotation.z = bay > 0 ? Math.sin(t * 2) * 0.08 : 0; buc.position.y = -lun * 0.5; buc.rotation.z = -nghieng * 0.6; buc.visible = !bucAn; legs.forEach((l, i) => { l.visible = !!chan; l.rotation.x = Math.sin(t * 9 + i * 2.2) * 0.7; l.rotation.z = (i ? 1 : -1) * 0.12; }); } };
}

// Vet nut tren nen tuyet: duong gap khuc ngan, thon dan ra xa, co nhanh phu, lan dan theo set(u) (u 0..1). w la do rong goc.
export function nut(scene, x, z, w = 0.08) {
  const g = new THREE.Group(); g.position.set(x, 0.02, z); scene.add(g); const R = D.rng(23);
  const dark = D.mat(0x1b1f2e, { roughness: 1 }), edge = D.mat(0x9fb2cf, { roughness: 1 });
  const segs = [];
  const seg = (px, pz, ang, L, wd, f0, f1) => {
    const cx = px + Math.cos(ang) * L / 2, cz = pz + Math.sin(ang) * L / 2;
    const e = D.mesh(new THREE.BoxGeometry(L * 1.04, 0.02, wd * 2.1), edge, g, cx, -0.005, cz); e.rotation.y = -ang; e.castShadow = false;
    const b = D.mesh(new THREE.BoxGeometry(L * 1.04, 0.03, wd), dark, g, cx, 0.004, cz); b.rotation.y = -ang; b.castShadow = false;
    segs.push({ b, e, f0, f1, L });
  };
  const crack = (px, pz, ang, len, wd, f0, f1, depth) => {
    let d = 0;
    while (d < len) {
      const L = 0.3 + R() * 0.35, k = d / len, wk = wd * (1 - 0.8 * k);
      ang += (R() - 0.5) * 0.85;
      const fa = f0 + (f1 - f0) * (d / len), fb = f0 + (f1 - f0) * Math.min(1, (d + L) / len);
      seg(px, pz, ang, L, wk, fa, fb);
      if (depth > 0 && R() < 0.22 && d > len * 0.25) crack(px + Math.cos(ang) * L, pz + Math.sin(ang) * L, ang + (R() < 0.5 ? -1 : 1) * (0.6 + R() * 0.5), len * (0.25 + R() * 0.2), wk * 0.7, fb, Math.min(1, fb + 0.25), depth - 1);
      px += Math.cos(ang) * L; pz += Math.sin(ang) * L; d += L;
    }
  };
  for (let a = 0; a < 6; a++) { const ang = a * 1.05 + 0.3 + R() * 0.3; crack(Math.cos(ang) * 1.7, Math.sin(ang) * 1.5, ang, 3 + R() * 3, w * 1.1, 0.05 + 0.1 * R(), 1, 1); }
  return { g, set(u) { g.visible = u > 0.01; segs.forEach(s => { const k = Math.min(1, Math.max(0, (u - s.f0) / Math.max(0.02, s.f1 - s.f0))); s.b.visible = s.e.visible = k > 0; s.b.scale.x = s.e.scale.x = Math.max(0.001, k); }); } };
}

export function dam(scene, { n = 70, r0 = 4.6, r1 = 8.5, seed = 3, cx = 0, cz = -1.5, goc = 1.3 } = {}) {
  const R = D.rng(seed), g = new THREE.Group(); scene.add(g); const cols = [0xd9826e, 0x5f7a66, 0x6e5a86, 0xe9d7a3, 0x3d4f6b, 0xc05a3c, 0x2f6f9f], sk = [0xe8be9c, 0xefcdb2, 0xf6d6bf, 0xd9a984];
  const P = [];
  for (let i = 0; i < n; i++) { const a = (R() * 2 - 1) * goc, r = r0 + R() * (r1 - r0), x = cx + Math.sin(a) * r * 1.15, z = cz + Math.cos(a) * r, p = new THREE.Group(); p.position.set(x, 0, z); g.add(p);
    const sc = 0.85 + R() * 0.3; p.scale.setScalar(sc);
    D.mesh(new THREE.CylinderGeometry(0.28, 0.4, 1.4, 14), D.mat(cols[i % cols.length]), p, 0, 0.7, 0);
    D.mesh(new THREE.SphereGeometry(0.34, 16, 12), D.mat(sk[i % 4]), p, 0, 1.7, 0);
    D.mesh(new THREE.SphereGeometry(0.36, 16, 10, 0, 6.3, 0, 1.4), D.mat(0x2b211e), p, 0, 1.74, -0.04);
    const ar = [-1, 1].map(d => D.mesh(new THREE.CapsuleGeometry(0.09, 0.5, 4, 8), D.mat(cols[i % cols.length]), p, d * 0.38, 1.1, 0));
    P.push({ p, ar, ph: R() * 6.28 }); }
  return { g, update(t, ho = 0) { P.forEach(({ p, ar, ph }) => { p.position.y = Math.abs(Math.sin(t * 6 + ph)) * 0.3 * ho; ar.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.2 + ho * (1.8 + Math.sin(t * 8 + ph) * 0.3)); a.position.y = 1.1 + ho * 0.35; }); p.rotation.z = Math.sin(t * 1.5 + ph) * 0.03 * (1 - ho); p.visible = true; }); } };
}

function prop(p, ten) {
  const fa = p.elbows[1], g = new THREE.Group(); g.position.set(0, -0.36, 0.1); fa.add(g);
  if (ten === "loa") { const c = D.mesh(new THREE.CylinderGeometry(0.24, 0.07, 0.55, 20), D.mat(0xd8392f, { roughness: 0.4 }), g, 0, 0.05, 0.28); c.rotation.x = Math.PI / 2; D.mesh(new THREE.BoxGeometry(0.1, 0.22, 0.1), D.mat(0x2a2320), g, 0, -0.1, 0); }
  if (ten === "keo") { for (let i = 0; i < 6; i++) D.mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.15, 10), D.mat(i % 2 ? 0xffffff : 0xd8392f), g, 0, 0.1 + i * 0.15, 0.05);
    D.mesh(new THREE.TorusGeometry(0.17, 0.055, 8, 16, Math.PI), D.mat(0xd8392f), g, -0.17, 0.98, 0.05); }
  if (ten === "tat") { D.mesh(new THREE.BoxGeometry(0.2, 0.5, 0.12), D.mat(0xd8392f), g, 0, 0.1, 0.05); D.mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), D.mat(0xffffff), g, 0, 0.38, 0.05); }
  return g;
}

function hud(DUR, arr, mau) {
  const fx = document.getElementById("fx"), e = document.createElement("div");
  e.style.cssText = "position:absolute;left:300px;width:480px;top:350px;text-align:center;font-family:'Be Vietnam Pro',sans-serif;background:#fffaf0;border:7px solid #2a2320;border-radius:26px;padding:8px 10px 12px;box-shadow:0 8px 0 rgba(0,0,0,.22)";
  e.innerHTML = '<div style="font-weight:600;font-size:30px;color:#6b5a4a;letter-spacing:2px">THẺ CÂN</div><b style="font-weight:800;font-size:96px;line-height:1"></b>';
  fx.appendChild(e); const b = e.querySelector("b");
  return (t) => { const v = kf(arr, t / DUR); const r = Math.round(v); b.textContent = (r > 0 && mau === "+" ? "+" : "") + r + " ký"; b.style.color = v >= 250 ? "#d8392f" : v < 0 ? "#1b8aa6" : v >= 150 ? "#e07a1a" : "#2a2320"; };
}

// ctx: { st, scene, camera, DUR }; sp: dac ta canh
export function canh(ctx, sp = {}) {
  const { st, scene, camera, DUR } = ctx, U = [], T = (f) => f * DUR;
  if (sp.anh === "dem") {
    N.night(st); N.stars(scene); const L = new THREE.PointLight(0xffd9a0, 70, 40, 1.3); L.position.set(0, 8, 5); scene.add(L);
  } else if (sp.anh === "chieu") { st.sun.color.set(0xffc58a); st.sun.intensity = 2.3; }
  D.land(scene, 0, 0, 19, 15, -0.35, 0xf1f5fb); D.land(scene, 0, -13, 30, 9, -0.4, 0xe3ebf5);
  [[-9, -9, 0xf3d9b8, 0.2], [9, -10, 0xd9e3f3, -0.3], [-2.5, -13, 0xf3e3c2, 0.1], [14, -6, 0xe8d3d3, -0.5], [-14, -5, 0xd3e8d9, 0.5]].forEach(([hx, hz, w, r]) => D.house(scene, hx, hz, { wall: w, roof: 0xffffff, s: 1.5, ry: r }));
  const tr = cay(scene, sp.cay ? sp.cay[0] : -6, sp.cay ? sp.cay[1] : -3.5, { s: 1.35, nghieng: sp.cay && sp.cay[2] ? sp.cay[2] : 0 });
  const nenDen = sp.anh === "dem";
  U.push((t) => tr.update(t, sp.denCay == null ? (nenDen ? 1 : 0.5) : sp.denCay));
  cay(scene, 8, -5, { s: 0.8 }); cay(scene, -12, -9, { s: 0.9 });
  const sn = tuyetRoi(scene, { toc: sp.tuyet == null ? 1.5 : sp.tuyet }); U.push(sn.update.bind(sn));
  // tuong
  let tg = null, nu = null;
  if (sp.tuong) {
    const o = sp.tuong; tg = tuong(scene, { x: o.x == null ? 0 : o.x, z: o.z == null ? -1.5 : o.z, s: o.s || 1 });
    nu = nut(scene, o.x || 0, o.z == null ? -1.5 : o.z, o.nutW || 0.08); U.push((t) => { const u = t / DUR; tg.set({ lun: kf(o.lun, u), nghieng: kf(o.nghieng, u), bay: kf(o.bay, u), t, bucAn: !!o.bucAn, chan: !!o.chan }); nu.set(kf(o.nut, u)); });
  }
  if (sp.dam) { const d = dam(scene, Object.assign({}, sp.dam)); U.push((t) => d.update(t, kf(sp.dam.ho, t / DUR))); }
  (sp.hop || []).forEach((h) => { hop(scene, h.x, h.z, h); if (h.kg) { const tg3 = the3d(scene, { x: h.x, y: (h.s || 1) * 1.75, z: h.z + 0.2, co: 1.05 * (h.s || 1) }); U.push((t) => tg3.set(kf(h.kg, t / DUR))); } });
  if (sp.the) U.push(hud(DUR, sp.the, sp.dau || ""));
  // nguoi
  (sp.nguoi || []).forEach((n, i) => {
    const x = n.x || 0, z = n.z || 0, ry = n.huong ? Math.atan2(n.huong[0] - x, n.huong[1] - z) : (n.ry || 0);
    const p = D.person(scene, n.id, { x, z, s: n.s || 1.3, ry });
    if (n.prop) prop(p, n.prop);
    const tk = new A.Track({ seed: 1 + i + (n.seed || 0) });
    (n.tr || []).forEach(([name, f, d, o]) => tk.add(T(f), name, Object.assign({ dur: T(d) }, o || {})));
    const ac = A.actor(p, tk); U.push((t) => ac.update(t));
    if (n.nang) U.push((t) => { p.g.position.y = kf(n.nang, t / DUR); });
    const ml = (n.mat || [[0, "binh-thuong"]]).map(([f, k]) => [T(f), k]);
    const mt = F.mat(p, ml); U.push((t) => mt.update(t));
  });
  // hieu ung
  (sp.fx || []).forEach(([k, o]) => {
    const q = Object.assign({}, o); if (q.t0 != null) q.t0 = T(q.t0); if (q.t1 != null) q.t1 = T(q.t1); if (q.dur != null) q.dur = T(q.dur);
    let e = null;
    if (k === "bui") e = E.bui(scene, q); else if (k === "sao") e = E.saoVa(scene, q); else if (k === "lap") e = E.lapLanh(scene, q);
    else if (k === "den") e = E.denBao(st, q); else if (k === "mua") e = E.mua(scene, q);
    else throw new Error("tuyet.canh: fx khong co ten '" + k + "' (chi co bui, sao, lap, den, mua)");
    if (e) U.push((t) => e.update(t));
  });
  const mc = Object.assign({}, sp.may || {}); mc.dur = DUR; if (mc.rung) mc.rung = mc.rung.map(([f, d, a]) => [T(f), T(d), a]);
  S.run(DUR, (t) => { U.forEach(f => f(t)); M.goc(camera, t, mc); st.render(); });
}
