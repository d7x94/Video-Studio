// pho.js: khu pho ngoai o va xe co cho canh chibi tren nen 3D (rut tu video tham khao "xe rac", 2026-12-10).
// Duong chay doc truc z (x tu -rong/2 den rong/2), via he hai ben, nha va cay hai hang, xe tai co cabin nguoi lai,
// thung rac co banh, o to con. Moi ham la ham cua thoi gian khi can cu dong (banh xe quay, canh tay may) nen tua lui,
// render song song deu dung.
//
//   import * as P from "./pho.js";
//   P.pho(scene, { dai: 80, rong: 7 });
//   const xe = P.xeTai(scene, { z: 0, mau: 0x2f8a3c });      // xe.cho: ghe lai (ghim chibi), xe.truoc: tap-lo + vo lang (tien canh)
//   P.thungRac(scene, 4.6, 3); P.oto(scene, -2, -8, { mau: 0x3b7bd6 });
//   S.run(DUR, (t) => { xe.chay(t, { z0: -10, toc: 3 }); xe.tayMay(seg); ... });
import * as THREE from "three";
import * as D from "./world.js";

const box = (p, w, h, d, c, x = 0, y = 0, z = 0, o = {}) => D.mesh(new THREE.BoxGeometry(w, h, d), D.mat(c, o), p, x, y, z);

export function cay(parent, x, z, s = 1, seed = 3) {
  const R = D.rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  D.mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.6, 8), D.mat(0x7a5232), g, 0, 0.8, 0);
  const la = [0x4f9a3a, 0x5fae45, 0x3f8a32];
  for (let i = 0; i < 5; i++) {
    const r = 0.7 + R() * 0.4;
    D.mesh(new THREE.IcosahedronGeometry(r, 1), D.mat(la[i % 3], { flatShading: true }), g, (R() - 0.5) * 1.1, 1.9 + R() * 0.9, (R() - 0.5) * 1.1);
  }
  return g;
}

export function pho(scene, { dai = 80, rong = 7, le = 2.4, nha = true, cayXanh = true, seed = 21, co = 0x7cc35a } = {}) {
  const g = new THREE.Group(); scene.add(g); const R = D.rng(seed);
  const co_ = D.mesh(new THREE.PlaneGeometry(rong + 60, dai + 20), D.mat(co), g); co_.rotation.x = -Math.PI / 2; co_.position.y = -0.02;
  const duong = D.mesh(new THREE.PlaneGeometry(rong, dai), D.mat(0x3c4048, { roughness: 0.92 }), g); duong.rotation.x = -Math.PI / 2;
  // vach doi mau vang o giua, vach trang mep duong
  for (const sx of [-0.09, 0.09]) box(g, 0.08, 0.012, dai, 0xf2c230, sx, 0.006, 0);
  for (const sx of [-1, 1]) box(g, 0.1, 0.012, dai, 0xf2f2f2, sx * (rong / 2 - 0.25), 0.006, 0);
  // via he: bo via + mat via
  for (const sx of [-1, 1]) {
    box(g, 0.18, 0.16, dai, 0xb9b4aa, sx * (rong / 2 + 0.09), 0.08, 0);
    box(g, le, 0.12, dai, 0xd8d3c8, sx * (rong / 2 + 0.18 + le / 2), 0.06, 0);
  }
  const ngoai = rong / 2 + 0.18 + le;
  const tuong = [0xf3e3c2, 0xcfe0d2, 0xf0d6c8, 0xd7d9ef, 0xf4efe0], mai = [0x5a5f6b, 0x8a4b3a, 0x4d6276, 0x6b5a4a];
  if (nha) for (const sx of [-1, 1]) for (let z = -dai / 2 + 5; z < dai / 2 - 3; z += 7 + R() * 2) {
    D.house(g, sx * (ngoai + 4.5 + R() * 1.2), z, { wall: tuong[Math.floor(R() * tuong.length)], roof: mai[Math.floor(R() * mai.length)], s: 1.5 + R() * 0.3, ry: sx > 0 ? -Math.PI / 2 : Math.PI / 2 });
  }
  if (cayXanh) for (const sx of [-1, 1]) for (let z = -dai / 2 + 2; z < dai / 2; z += 6 + R() * 3) cay(g, sx * (ngoai + 1.2 + R() * 0.8), z, 0.9 + R() * 0.35, Math.floor(R() * 1000));
  return { g, ngoai };
}

// Xe tai: dau xe huong +z. Than dai `dai`, cabin o phia truoc. mau: than thung; cabin: mau cabin.
// Tra ve: g (nhom), cho (Object3D o ghe lai, de ghim chibi), truoc (tap-lo, vo lang, mat truoc duoi kinh: dua vao tienCanh khi may
// o phia truoc), vach (vach sau + nua duoi cua: dua vao tienCanh khi may o phia sau hay ben hong),
// banh (mang banh xe), tay (canh tay may ben hong, xoay quanh truc z), chay(t,{z0,toc,x}) dat xe theo thoi gian, tayMay(k) 0..1.
export function xeTai(parent, { x = 0, z = 0, ry = 0, mau = 0x2f8a3c, cabin = 0xf2f2f2, soc = 0xff7a1a, dai = 7, tay = true, s = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  const zc = dai / 2 - 0.95;                     // tam cabin
  box(g, 1.9, 0.35, dai - 0.2, 0x2b2d31, 0, 0.62, 0);                 // gam xe
  const than = box(g, 2.3, 2.6, dai - 2.1, mau, 0, 2.15, -1.0, { roughness: 0.55 });
  box(g, 2.32, 0.18, dai - 2.15, 0xffffff, 0, 1.2, -1.0);              // vien duoi than
  // cabin: san, mai, hai hong, vach sau; mat truoc de trong (kinh) de thay nguoi lai
  const cb = new THREE.Group(); cb.position.set(0, 0, zc); g.add(cb);
  box(cb, 2.2, 0.12, 1.8, 0x3a3d44, 0, 0.86, 0);                        // san cabin
  box(cb, 2.2, 0.14, 1.9, cabin, 0, 2.95, 0);                          // mai
  // vach: vach sau va nua duoi hai cua; may quay tu phia sau hay ben hong thi dua nhom nay vao tienCanh (thay cho `truoc`)
  const vach = new THREE.Group(); cb.add(vach);
  box(vach, 2.2, 2.1, 0.12, cabin, 0, 1.95, -0.85);                    // vach sau
  for (const sx of [-1, 1]) {
    box(vach, 0.1, 0.9, 1.8, cabin, sx * 1.05, 1.3, 0);                // nua duoi cua
    box(cb, 0.1, 1.2, 0.12, cabin, sx * 1.05, 2.35, -0.84);            // khung cua sau
    box(cb, 0.06, 0.08, 1.7, soc, sx * 1.08, 1.55, 0);                 // soc cam
    box(cb, 0.06, 0.5, 0.25, 0x222222, sx * 1.25, 2.2, 0.8);           // guong
  }
  const kinh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.15), new THREE.MeshStandardMaterial({ color: 0xbfe3f2, transparent: true, opacity: 0.18, roughness: 0.1, metalness: 0.2 }));
  kinh.position.set(0, 2.32, 0.92); cb.add(kinh);
  const cho = new THREE.Object3D(); cho.position.set(-0.5, 0.92, -0.25); cb.add(cho);
  box(cb, 0.7, 0.45, 0.6, 0x3d5a8a, -0.5, 1.15, -0.45);                // ghe lai
  box(cb, 0.7, 0.9, 0.15, 0x3d5a8a, -0.5, 1.55, -0.72);
  box(cb, 0.7, 0.45, 0.6, 0x3d5a8a, 0.5, 1.15, -0.45);                 // ghe phu
  box(cb, 0.7, 0.9, 0.15, 0x3d5a8a, 0.5, 1.55, -0.72);
  // phan truoc nguoi lai: mat truoc duoi kinh, tap-lo, vo lang, cot kinh
  const truoc = new THREE.Group(); cb.add(truoc);
  box(truoc, 2.2, 0.9, 0.14, cabin, 0, 1.3, 0.9);                      // mat truoc duoi kinh
  box(truoc, 1.9, 0.5, 0.18, 0x15171b, 0, 1.15, 1.0);                  // luoi tan nhiet
  box(truoc, 2.0, 0.22, 0.45, 0x2d3036, 0, 1.78, 0.68);                // tap-lo
  for (const sx of [-1, 1]) box(truoc, 0.1, 1.2, 0.1, cabin, sx * 1.05, 2.35, 0.9);   // cot kinh
  const vl = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.04, 10, 28), D.mat(0x1b1c20)); vl.position.set(-0.5, 1.82, 0.35); vl.rotation.x = -0.9; truoc.add(vl);
  D.mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), D.mat(0x1b1c20), truoc, -0.5, 1.68, 0.5).rotation.x = 0.7;
  box(truoc, 2.24, 0.2, 0.2, 0x9aa0a8, 0, 0.72, 0.98);                  // can truoc
  for (const sx of [-1, 1]) box(truoc, 0.3, 0.14, 0.05, 0xfff4c8, sx * 0.8, 1.0, 1.08, { emissive: 0xfff0b0, emissiveIntensity: 0.6 });
  // banh xe
  const banh = [];
  for (const zz of [zc - 0.1, -dai / 2 + 1.4, -dai / 2 + 2.6]) for (const sx of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(sx * 1.0, 0.48, zz); g.add(w);
    const lop = D.mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 20), D.mat(0x1d1e22), w); lop.rotation.z = Math.PI / 2;
    const vanh = D.mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10), D.mat(0xc9ccd2, { metalness: 0.4 }), w); vanh.rotation.z = Math.PI / 2;
    banh.push(w);
  }
  // canh tay may ben phai (cam): goc o hong than, xoay tu ap than (0) ra ngang (1)
  let canhTay = null;
  if (tay) {
    canhTay = new THREE.Group(); canhTay.position.set(1.2, 1.4, zc - 1.6); g.add(canhTay);
    const c1 = D.mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), D.mat(0xf2a516), canhTay, 0, 0.75, 0);
    D.mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), D.mat(0x2b2d31), canhTay, 0, 1.5, 0);
    c1.castShadow = true;
  }
  const o = {
    g, cho, truoc, vach, banh, tay: canhTay, kinh,
    chay(t, { z0 = z, toc = 0, x: xx = x } = {}) {
      const quang = toc * t; g.position.set(xx, 0, z0 + quang * Math.cos(ry)); g.position.x = xx + quang * Math.sin(ry);
      for (const w of banh) w.rotation.x = quang / 0.48;
    },
    tayMay(k) { if (canhTay) canhTay.rotation.z = -Math.PI / 2 * Math.max(0, Math.min(1, k)); },
  };
  return o;
}

export function thungRac(parent, x, z, { mau = 0x2f7d3a, ry = 0, s = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0.12, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  box(g, 0.62, 0.95, 0.7, mau, 0, 0.55, 0, { roughness: 0.6 });
  const nap = box(g, 0.68, 0.08, 0.78, mau, 0, 1.06, 0.02, { roughness: 0.6 });
  for (const sx of [-1, 1]) D.mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 12), D.mat(0x1d1e22), g, sx * 0.3, 0.1, -0.32).rotation.z = Math.PI / 2;
  return { g, nap };
}

export function oto(parent, x, z, { mau = 0x3b7bd6, ry = 0, s = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); parent.add(g);
  box(g, 1.7, 0.6, 3.8, mau, 0, 0.6, 0, { roughness: 0.4, metalness: 0.2 });
  box(g, 1.5, 0.55, 2.0, mau, 0, 1.15, -0.2, { roughness: 0.4, metalness: 0.2 });
  box(g, 1.52, 0.4, 1.9, 0x9fc7da, 0, 1.17, -0.2, { roughness: 0.1, metalness: 0.3 });
  const banh = [];
  for (const zz of [1.2, -1.2]) for (const sx of [-1, 1]) {
    const w = D.mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.25, 16), D.mat(0x1d1e22), g, sx * 0.8, 0.33, zz); w.rotation.z = Math.PI / 2; banh.push(w);
  }
  return { g, banh };
}
