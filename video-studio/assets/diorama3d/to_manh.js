// to_manh.js: kieu hinh "to manh" (toon): mang mau phang, bong tim, vien toi manh. Dung cho canh 3D hoat hinh
// (references/mot-boi-canh-mot-ngay.md). Doc lap voi world.js (chat lieu dat set); dung chung stage rieng.
//
//   import * as TM from "./to_manh.js";
//   const st = TM.stage(document.getElementById("c"));          // renderer + anh sang to manh (mat troi + moi truong tim)
//   const m = TM.mat(0xe8943a);                                  // MeshToonMaterial 3 bac
//   const o = new THREE.Mesh(geo, m); TM.vien(o);                // them vien toi (inverted hull) cho o va moi mesh con
//
// Bong do la bong that cua DirectionalLight (st.sun): vung khuat chi nhan anh sang moi truong tim nen ra mau tim.
// Mat troi theo gio: anh_nang.js.
import * as THREE from "three";

let _grad = null;
export function gradient() {
  if (_grad) return _grad;
  // Truc x = dotNL*0.5+0.5: nua trai la mat quay lung anh sang (0, khong nhan sang), nua phai 3 bac sang dan. NearestFilter: moi bac la mot mang phang.
  const d = new Uint8Array([0, 0, 0, 185, 235, 255]);
  _grad = new THREE.DataTexture(d, d.length, 1, THREE.RedFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.generateMipmaps = false; _grad.needsUpdate = true;
  return _grad;
}
export const mat = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: gradient(), ...o });

// Chuan hoa phap tuyen theo vi tri de lop vien khong bi ho o canh cung (hop, tru).
function smoothGeo(g) {
  if (g.userData.__sm) return g.userData.__sm;
  const c = g.clone(); const p = c.attributes.position;
  const key = (i) => Math.round(p.getX(i) * 1e4) + "," + Math.round(p.getY(i) * 1e4) + "," + Math.round(p.getZ(i) * 1e4);
  const acc = new Map(); const idx = c.index; const n = idx ? idx.count : p.count;
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), cc = new THREE.Vector3();
  for (let i = 0; i < n; i += 3) {
    const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
    a.fromBufferAttribute(p, i0); b.fromBufferAttribute(p, i1); cc.fromBufferAttribute(p, i2);
    v.crossVectors(b.clone().sub(a), cc.clone().sub(a));
    for (const k of [key(i0), key(i1), key(i2)]) { const o = acc.get(k) || new THREE.Vector3(); o.add(v); acc.set(k, o); }
  }
  const nm = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const o = acc.get(key(i)).clone().normalize(); nm[i * 3] = o.x; nm[i * 3 + 1] = o.y; nm[i * 3 + 2] = o.z; }
  c.setAttribute("normal", new THREE.BufferAttribute(nm, 3));
  g.userData.__sm = c; return c;
}

const _vm = new Map();
function vienMat(w, color) {
  const k = w + "|" + color; if (_vm.has(k)) return _vm.get(k);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, fog: false });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normalize(normal) * " + w.toFixed(5) + ";"); };
  m.customProgramCacheKey = () => "vien" + w;
  _vm.set(k, m); return m;
}
// Them vien cho moi Mesh trong obj (bo qua mesh co userData.khongVien). w tinh theo don vi cuc bo cua mesh.
export function vien(obj, { w = 0.014, color = 0x2b1b14 } = {}) {
  const ds = []; obj.traverse((o) => { if (o.isMesh && !o.userData.khongVien && !o.userData.laVien) ds.push(o); });
  for (const o of ds) {
    const h = new THREE.Mesh(smoothGeo(o.geometry), vienMat(w / Math.max(1e-3, Math.cbrt(Math.abs(o.scale.x * o.scale.y * o.scale.z))), color));
    h.userData.laVien = true; h.castShadow = false; h.receiveShadow = false; o.add(h);
  }
  return obj;
}
export function mesh(g, m, p, x = 0, y = 0, z = 0) { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; p && p.add(e); return e; }

export function stage(canvas, { w = 1080, h = 1920, nen = 0xf4d99a } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(nen);
  // Moi truong tim: vung khuat nhan mau nay, khong den. Anh sang moi truong ~0,7 mau goc (nhan PI do chia Lambert), mat troi cong them ~0,4.
  const amb = new THREE.AmbientLight(0xe4d9ff, 2.7); scene.add(amb);
  const sun = new THREE.DirectionalLight(0xfff0cf, 1.5); sun.position.set(-6, 9, 4); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05; sun.shadow.radius = 2;
  scene.add(sun); scene.add(sun.target);
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
  return { r, scene, camera, sun, amb, render: () => r.render(scene, camera) };
}
