// san_nha.js: mot goc san lat gach kieu to manh (to_manh.js) dung SAN MOT LAN, moi canh la mot goc may va mot gio trong ngay.
// Gom: nen gach, tuong sau mau vang co chan tuong cam, cua sat xanh co khoa, tuong trai cao (nem bong dai theo nang), cot da co vong sat,
// mai hien o trai (chi nha bong), chau cay, chen (nhua nhe / inox nang), luoi che nang. Moi vat tra ve tay cam de canh gan nhan, bong, xich.
//
//   import * as Y from "./san_nha.js";
//   const san = Y.san(scene, { cotX: 1.2, cotZ: -0.6 });          // san.ring la Vector3 vong cot (goc xich)
//   const luoi = Y.luoi(scene, { x: -0.4, z: -0.3 }); luoi.set(u);  // u 0..1: luoi duoc cang ra
//   const chen = Y.chen(scene, { x: -1.3, z: 0.6, loai: "nhua" });  // chen.lat(t0) lat do; chen.nuoc(m) muc nuoc 0..1
import * as THREE from "three";
import * as TM from "./to_manh.js";

const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function boxM(w, h, d, m, p, x, y, z) { return TM.mesh(new THREE.BoxGeometry(w, h, d), m, p, x, y, z); }

function gachTex() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = "#d9cbb0"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#f2e3c2"; g.fillRect(6, 6, 244, 244);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

export function san(scene, { cotX = 1.2, cotZ = -0.6, tuongTrai = true, rong = 20, sau = 26 } = {}) {
  const g = new THREE.Group(); scene.add(g);
  const tex = gachTex(); tex.repeat.set(rong / 1.1, sau / 1.1);
  const nen = TM.mesh(new THREE.PlaneGeometry(rong, sau), TM.mat(0xffffff, { map: tex }), g, 0, 0, 0); nen.rotation.x = -Math.PI / 2; nen.castShadow = false;
  // tuong sau + chan tuong
  const mTuong = TM.mat(0xf2d27a), mChan = TM.mat(0xc9692f);
  const tuong = boxM(rong, 4.2, 0.3, mTuong, g, 0, 2.1, -2.6);
  boxM(rong, 0.3, 0.34, mChan, g, 0, 0.15, -2.6);
  // cua sat xanh co gan
  const mCua = TM.mat(0x2f9e5a), mGan = TM.mat(0x23804a);
  const cua = new THREE.Group(); cua.position.set(cotX + 0.9, 0, -2.42); g.add(cua);
  boxM(1.7, 2.5, 0.1, mCua, cua, 0, 1.25, 0);
  for (let i = 0; i < 9; i++) boxM(0.07, 2.5, 0.03, mGan, cua, -0.72 + i * 0.18, 1.25, 0.06);
  boxM(1.85, 0.1, 0.14, TM.mat(0x1f5c3a), cua, 0, 2.55, 0); // thanh ngang tren
  const khoa = boxM(0.14, 0.18, 0.07, TM.mat(0xf0c030), cua, 0.55, 1.75, 0.11);
  // tuong trai cao (chi nha bong): nem bong dai len nen khi mat troi thap
  let tt = null;
  if (tuongTrai) { // chi nha bong (khong ve hinh): bong tuong dai tren nen luc sang, rut dan khi mat troi len
    tt = TM.mesh(new THREE.BoxGeometry(0.3, 5.4, sau), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), g, -3.6, 2.7, 0); tt.receiveShadow = false; tt.userData.khongVien = true;
  }
  // mai hien o ben trai: chi nha bong (khong ve hinh), cho mot vet bong mat nam ngoai tam voi cua xich luc trua
  const mai = TM.mesh(new THREE.BoxGeometry(4.6, 0.1, 6), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), g, -4.1, 2.1, 0.2);
  mai.receiveShadow = false; mai.userData.khongVien = true;
  // cot da co vong sat
  const cot = new THREE.Group(); cot.position.set(cotX, 0, cotZ); g.add(cot);
  boxM(0.34, 0.62, 0.34, TM.mat(0xaaa9b6), cot, 0, 0.31, 0);
  boxM(0.4, 0.07, 0.4, TM.mat(0x9a99a8), cot, 0, 0.65, 0);
  const vong = TM.mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 18), TM.mat(0x35353f), cot, 0, 0.4, 0.18);
  const ring = new THREE.Vector3(cotX, 0.4, cotZ + 0.2);
  // chau cay
  const chau = new THREE.Group(); chau.position.set(cotX + 2.6, 0, -2.0); g.add(chau);
  TM.mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.42, 18), TM.mat(0xc8662e), chau, 0, 0.21, 0);
  const la = TM.mat(0x3f9a4a), la2 = TM.mat(0x58b35a);
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, e = TM.mesh(new THREE.SphereGeometry(0.2, 12, 10), i % 2 ? la : la2, chau, Math.cos(a) * 0.2, 0.7 + (i % 3) * 0.16, Math.sin(a) * 0.2);
    e.scale.set(1, 1.5, 0.35); e.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.55);
  }
  TM.vien(g);
  // gach khong can vien; nen khong vien nen go bo
  nen.children.forEach((c) => { if (c.userData.laVien) nen.remove(c); });
  return { g, nen, tuong, tuongTrai: tt, cua, khoa, cot, ring, chau, vong, mai };
}

// Luoi che nang cang giua hai cot: tam phang mau xanh den mo + bong that (chi bong, khong ve de len hinh)
export function luoi(scene, { x = 0, z = 0, w = 3.2, d = 2.4, cao = 1.9, nghieng = 0.12 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const mCot = TM.mat(0x35353f);
  const cot = [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].map(([a, b]) => TM.mesh(new THREE.CylinderGeometry(0.03, 0.03, cao + 0.2, 8), mCot, g, a, (cao + 0.2) / 2, b));
  const c = document.createElement("canvas"); c.width = c.height = 128; const k = c.getContext("2d");
  k.fillStyle = "#2c4a3f"; k.fillRect(0, 0, 128, 128); k.strokeStyle = "#1a2f28"; k.lineWidth = 4;
  for (let i = 0; i <= 128; i += 16) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i, 128); k.moveTo(0, i); k.lineTo(128, i); k.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w * 3, d * 3);
  const tam = new THREE.Group(); tam.position.set(0, cao, 0); g.add(tam);
  const hinh = TM.mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.82, side: THREE.DoubleSide }), tam, 0, 0, 0);
  hinh.rotation.x = -Math.PI / 2 + nghieng; hinh.castShadow = false; hinh.receiveShadow = false;
  const bong = TM.mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }), tam, 0, 0, 0);
  bong.rotation.x = -Math.PI / 2 + nghieng; bong.castShadow = true; bong.receiveShadow = false; bong.userData.khongVien = hinh.userData.khongVien = true;
  TM.vien(g, { w: 0.008 });
  // u 0..1: cot moc len, tam luoi cang ra tu mep phai sang trai
  function set(u) {
    const a = sm(u), b = sm((u - 0.35) / 0.65);
    cot.forEach((p, i) => { p.scale.y = Math.max(0.001, a); p.position.y = (cao + 0.2) / 2 * a; });
    tam.scale.set(Math.max(0.001, b), 1, Math.max(0.001, b)); tam.visible = b > 0.01;
    g.visible = u > 0.001;
  }
  set(1);
  return { g, set, tam, cot };
}

// Chen nuoc. loai "nhua": nhe, mong; "inox": nang, day rong, de do. lat(t0): chen bi gat do luc t0; nuoc(m): muc nuoc 0..1.
export function chen(scene, { x = 0, z = 0, loai = "nhua", da = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const nhua = loai === "nhua";
  const r = nhua ? 0.17 : 0.2, h = nhua ? 0.1 : 0.12;
  const thanh = TM.mesh(new THREE.CylinderGeometry(r, nhua ? r * 0.72 : r * 0.9, h, 24, 1, true), TM.mat(nhua ? 0x59b8e8 : 0xe4e6ee, { side: THREE.DoubleSide }), g, 0, h / 2, 0);
  const day = TM.mesh(new THREE.CylinderGeometry(nhua ? r * 0.72 : r * 0.9, nhua ? r * 0.72 : r * 0.9, 0.02, 24), TM.mat(nhua ? 0x59b8e8 : 0xe4e6ee), g, 0, 0.01, 0);
  if (!nhua) { const de = TM.mesh(new THREE.CylinderGeometry(r * 1.0, r * 1.06, 0.035, 24), TM.mat(0xd8262a), g, 0, 0.0175, 0); }
  const nuoc = TM.mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.012, 24), TM.mat(0x9fe3f7), g, 0, h * 0.7, 0); nuoc.castShadow = false;
  const dagrp = new THREE.Group(); g.add(dagrp);
  if (da) for (let i = 0; i < 4; i++) { const c = boxM(0.06, 0.06, 0.06, TM.mat(0xe9f7ff), dagrp, (i - 1.5) * 0.06, h * 0.75 + (i % 2) * 0.03, (i % 2 ? 0.04 : -0.04)); c.rotation.set(i, i * 1.3, 0); }
  TM.vien(g, { w: 0.01 });
  const vung = new THREE.Group(); scene.add(vung); // vung nuoc do ra san
  const lon = TM.mesh(new THREE.CircleGeometry(0.34, 20), TM.mat(0x8fd3f0), vung, x, 0.008, z); lon.rotation.x = -Math.PI / 2; lon.castShadow = false; lon.scale.setScalar(0.001);
  let tLat = null;
  return {
    g, vung, lat(t0) { tLat = t0; },
    nuoc(m) { nuoc.scale.set(1, 1, 1); nuoc.visible = m > 0.02; nuoc.position.y = 0.02 + (h * 0.75 - 0.02) * m; },
    update(t) {
      if (tLat == null) return;
      const u = sm((t - tLat) / 0.35), v = sm((t - tLat - 0.1) / 0.9);
      g.rotation.z = nhua ? u * 1.4 : 0; g.position.y = nhua ? u * 0.07 * (1 - 0.2 * u) : 0; g.position.x = x + (nhua ? u * 0.12 : 0);
      lon.scale.setScalar(Math.max(0.001, v * 1.1)); nuoc.visible = v < 0.05;
    },
  };
}
