// con_vat.js: con vat bon chan kieu to manh (to_manh.js): cho co khung xuong, chan IK hai doan, tho hon hen, ngu, di, soi xich.
// Moi thu la ham cua thoi gian t (tua lui, chup khung, render song song deu dung). Xem references/mot-boi-canh-mot-ngay.md.
//
//   import * as CV from "./con_vat.js";
//   const cho = CV.cho(scene, { x: 0.2, z: 0.4, ry: 0 });
//   cho.keys([                                  // moc t: BAT DAU chuyen sang tu the do, mat dur giay (mac dinh 0,7)
//     [0, "nam", { x: 0.2 }],
//     [2.0, "dung", { dur: 0.8 }],
//     [3.0, "ruon", { x: 1.1, walk: true, dur: 1.2 }],   // walk: true thi chan buoc trong luc chuyen
//     [5.0, "nam", { tho: 1 }],
//   ]);
//   const xich = CV.xich(scene, { goc: [2, 0.55, -0.5], dai: 1.9 });
//   S.run(DUR, (t) => { cho.update(t); xich.update(cho.co()); st.render(); });
//
// Tu the: dung, nam, ngoi, ngu, ruon (ruon ve phia truoc, dau ngang), cui (cui dau xuong chen), tho (nam tho hon hen).
// Tham so ghi de duoc trong tuy chon moc: x z ry (vi tri, huong; ry = 0 thi chay huong +x), by (do cao than), bp (do nga than, + la ngang mui len),
// nk (co), hp (dau), hy (xoay dau), ffx hfx (chan truoc, chan sau buoc ra truoc), duoi (duoi cong len), mom (ham duoi), luoi (luoi 0..1),
// mat (mat mo 0..1), tai (tai cup 0..1), tho (0..1: nhip tho hon hen).
import * as THREE from "three";
import * as TM from "./to_manh.js";

const MAU = { cam: 0xe9923a, kem: 0xf8ead2, toi: 0x2b1b14, hong: 0xef6c7c, co: 0xd8262a, taiTrong: 0xf3b9a0 };
const sm = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

export const TU_THE = {
  dung:  { by: 0.50, bp: 0.0,  nk: 0.85, hp: 0.0,   hy: 0, ffx: 0.0,  hfx: 0.0,  duoi: 0.9, mom: 0.0,  luoi: 0.0, mat: 1.0,  tai: 0.0,  tho: 0 },
  nam:   { by: 0.25, bp: 0.0,  nk: 0.62, hp: 0.0,   hy: 0, ffx: 0.28, hfx: 0.12, duoi: 0.25, mom: 0.0,  luoi: 0.0, mat: 1.0,  tai: 0.15, tho: 0 },
  ngoi:  { by: 0.45, bp: 0.55, nk: 0.45, hp: -0.4,  hy: 0, ffx: 0.0,  hfx: 0.2,  duoi: 0.3, mom: 0.0,  luoi: 0.0, mat: 1.0,  tai: 0.0,  tho: 0 },
  ngu:   { by: 0.25, bp: 0.0,  nk: 0.25, hp: -0.55, hy: 0.25, ffx: 0.28, hfx: 0.12, duoi: 0.2, mom: 0.0,  luoi: 0.0, mat: 0.07, tai: 0.55, tho: 0 },
  ruon:  { by: 0.47, bp: -0.14, nk: 0.55, hp: 0.22, hy: 0, ffx: 0.2,  hfx: -0.16, duoi: 0.6, mom: 0.25, luoi: 0.8, mat: 1.0,  tai: 0.1,  tho: 0.6 },
  cui:   { by: 0.46, bp: -0.2, nk: 0.35, hp: -0.7,  hy: 0, ffx: 0.12, hfx: -0.1, duoi: 0.7, mom: 0.15, luoi: 0.3, mat: 1.0,  tai: 0.1,  tho: 0.2 },
  tho:   { by: 0.25, bp: 0.0,  nk: 0.78, hp: 0.28,  hy: 0, ffx: 0.28, hfx: 0.12, duoi: 0.15, mom: 0.5,  luoi: 1.0, mat: 0.7,  tai: 0.45, tho: 1 },
};
const SO = Object.keys(TU_THE.dung).concat(["x", "z", "ry"]);

// IK hai doan trong mat phang x-y cua than: goc 0 la thang xuong, + la ra truoc. Tra [goc_vai, goc_khuyu_tuong_doi].
function ik(tx, ty, L1, L2, sgn) {
  const dm = Math.min(Math.max(Math.hypot(tx, ty), Math.abs(L1 - L2) + 0.03, 0.12), L1 + L2 - 0.004);
  const base = Math.atan2(tx, -ty);
  const A = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + dm * dm - L2 * L2) / (2 * L1 * dm))));
  const th1 = base + sgn * A;
  const kx = L1 * Math.sin(th1), ky = -L1 * Math.cos(th1);
  const th2 = Math.atan2(Math.sin(base) * dm - kx, -(-Math.cos(base) * dm - ky));
  return [th1, th2 - th1];
}

export function cho(parent, { x = 0, z = 0, ry = 0, s = 1, seed = 1, cam = MAU.cam } = {}) {
  const root = new THREE.Group(); root.scale.setScalar(s); parent.add(root);
  const body = new THREE.Group(); root.add(body);
  const cap = (r, len, m, p, px = 0, py = 0, pz = 0) => TM.mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 8, 20), m, p, px, py, pz);
  const sph = (r, m, p, px = 0, py = 0, pz = 0, sx = 1, sy = 1, sz = 1) => { const e = TM.mesh(new THREE.SphereGeometry(r, 20, 14), m, p, px, py, pz); e.scale.set(sx, sy, sz); return e; };
  const mCam = TM.mat(cam), mKem = TM.mat(MAU.kem), mToi = TM.mat(MAU.toi, {}), mHong = TM.mat(MAU.hong), mCo = TM.mat(MAU.co), mTai = TM.mat(MAU.taiTrong);

  // than: ong cam nam ngang, bung kem nho xuong duoi
  const torso = new THREE.Group(); body.add(torso);
  const t1 = cap(0.2, 0.52, mCam, torso); t1.rotation.z = Math.PI / 2;
  const t2 = cap(0.185, 0.42, mKem, torso, 0.02, -0.085, 0); t2.rotation.z = Math.PI / 2;
  const haunch = sph(0.215, mCam, torso, -0.31, 0.0, 0, 1.0, 1.0, 1.0);
  const nguc = sph(0.2, mKem, torso, 0.33, -0.05, 0, 1, 1, 1);
  // co + dau
  const neck = new THREE.Group(); neck.position.set(0.32, 0.08, 0); body.add(neck);
  cap(0.115, 0.1, mCam, neck, 0.1, 0, 0).rotation.z = Math.PI / 2;
  const colar = TM.mesh(new THREE.TorusGeometry(0.118, 0.028, 10, 24), mCo, neck, 0.07, 0, 0); colar.rotation.y = Math.PI / 2;
  const colA = new THREE.Object3D(); colA.position.set(0.07, -0.13, 0); neck.add(colA);
  const head = new THREE.Group(); head.position.set(0.19, 0, 0); neck.add(head);
  sph(0.17, mCam, head, 0, 0, 0, 1.0, 0.95, 1.0);
  const mui = sph(0.1, mKem, head, 0.17, -0.04, 0, 1.3, 0.72, 0.85);
  sph(0.032, mToi, head, 0.285, -0.01, 0, 1, 0.85, 1.1);
  const hamG = new THREE.Group(); hamG.position.set(0.1, -0.085, 0); head.add(hamG);
  const ham = cap(0.045, 0.12, mKem, hamG, 0.075, 0, 0); ham.rotation.z = Math.PI / 2; ham.scale.set(1, 1, 1.3);
  const luoiG = new THREE.Group(); luoiG.position.set(0.14, 0.01, 0); hamG.add(luoiG);
  const luoi = cap(0.034, 0.11, mHong, luoiG, 0, -0.07, 0); luoi.scale.set(1, 1, 1.5);
  const mat = [-1, 1].map((sd) => {
    const g = new THREE.Group(); g.position.set(0.12, 0.055, sd * 0.088); head.add(g);
    const e = sph(0.03, mToi, g, 0, 0, 0, 0.8, 1, 0.9); e.userData.khongVien = true;
    const hl = sph(0.011, TM.mat(0xffffff), g, 0.018, 0.012, sd * 0.012); hl.userData.khongVien = true; hl.castShadow = false;
    g.userData.e = e; return g;
  });
  const tai = [-1, 1].map((sd) => {
    const g = new THREE.Group(); g.position.set(-0.03, 0.135, sd * 0.1); head.add(g);
    const c = TM.mesh(new THREE.ConeGeometry(0.075, 0.2, 14), TM.mat(cam), g, 0, 0.1, 0);
    const ci = TM.mesh(new THREE.ConeGeometry(0.048, 0.15, 12), mTai, g, 0.016, 0.085, 0); ci.userData.khongVien = true;
    g.userData.sd = sd; return g;
  });
  // duoi: 3 doan cong len, chop kem
  const duoiG = new THREE.Group(); duoiG.position.set(-0.46, 0.1, 0); body.add(duoiG);
  const dg = [duoiG]; let prev = duoiG;
  for (let i = 0; i < 3; i++) {
    const seg = new THREE.Group(); if (i) seg.position.set(-0.115, 0, 0); prev.add(seg);
    const m = cap(0.055 - i * 0.005, 0.07, i === 2 ? mKem : mCam, seg, -0.06, 0, 0); m.rotation.z = Math.PI / 2;
    dg.push(seg); prev = seg;
  }
  // chan: vai/hong -> khuyu -> chan, bo tri 4 chan
  const chan = [];
  for (const [hx, hy, front] of [[0.3, -0.12, true], [-0.31, -0.1, false]]) {
    for (const sd of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(hx, hy, sd * 0.115); body.add(hip);
      cap(front ? 0.06 : 0.07, 0.15, mCam, hip, 0, -0.1, 0);
      const knee = new THREE.Group(); knee.position.set(0, -0.2, 0); hip.add(knee);
      cap(0.048, 0.14, front ? mKem : mCam, knee, 0, -0.1, 0);
      const paw = sph(0.062, mKem, knee, 0.02, -0.2, 0, 1.3, 0.78, 1.0);
      chan.push({ hip, knee, hx, hy, front, ph: front === (sd === 1) ? 0 : Math.PI, sd });
    }
  }
  TM.vien(root);

  // ---- bo moc ----
  let moc = [], dau = { ...TU_THE.dung, x, z, ry };
  function ghiDe(ten, o = {}) { const p = { ...TU_THE[ten] }; for (const k of SO) if (o[k] != null) p[k] = o[k]; return p; }
  function lerpP(a, b, u) { const r = {}; for (const k of SO) r[k] = a[k] + (b[k] - a[k]) * u; return r; }
  function tai_(t, upto) {
    let cur = dau, g = 0, s0 = 0;
    for (let i = 0; i < upto; i++) {
      const k = moc[i]; if (t < k.t0) break;
      const u = k.dur > 0 ? sm((t - k.t0) / k.dur) : 1;
      cur = lerpP(k.tu || cur, k.dich, u);
      if (k.walk && t >= k.t0 && t < k.t0 + k.dur) { const v = (t - k.t0) / k.dur; g = Math.min(1, v * 6, (1 - v) * 6); s0 = k.t0; }
    }
    return [cur, g, s0];
  }
  function keys(ds, khoiTao) {
    dau = ghiDe(khoiTao || ds[0][1], { x, z, ry, ...(ds[0][2] || {}) });
    moc = [];
    for (const [t0, ten, o = {}] of ds) {
      const k = { t0, dur: o.dur == null ? 0.7 : o.dur, walk: !!o.walk };
      moc.push(k);
      // diem xuat phat cua moc nay = trang thai tai t0 theo cac moc truoc; vi tri/huong khong nhac gi thi giu nguyen
      const [st] = tai_(t0, moc.length - 1); k.tu = st;
      const d = ghiDe(ten, o); for (const q of ["x", "z", "ry"]) if (o[q] == null) d[q] = st[q];
      k.dich = d;
    }
    return api;
  }
  const _v = new THREE.Vector3();
  function update(t) {
    const [p, g, s0] = moc.length ? tai_(t, moc.length) : [dau, 0, 0];
    root.position.set(p.x, 0, p.z); root.rotation.y = p.ry;
    const ph = (t - s0) * Math.PI * 2 * 2.6;
    const bob = g * 0.012 * Math.abs(Math.sin(ph * 2));
    const tho = p.tho, hz = Math.PI * 2 * 5.2;
    const sp = Math.sin(t * hz + seed), th = tho * Math.max(0, sp);
    body.position.set(0, p.by + bob, 0); body.rotation.z = p.bp;
    torso.scale.set(1, 1 + 0.012 * Math.sin(t * 2.7 + seed) + tho * 0.04 * sp, 1 + tho * 0.03 * sp);
    // co, dau
    neck.rotation.z = p.nk; head.rotation.z = -p.nk + p.hp - p.bp * 0.4; head.rotation.y = p.hy;
    const jaw = p.mom + tho * 0.1 * (0.5 + 0.5 * sp); hamG.rotation.z = -jaw;
    const lg = p.luoi * (1 + tho * 0.12 * sp); luoiG.scale.y = Math.max(0.001, lg); luoiG.visible = lg > 0.02;
    // mat chop
    const bl = (t + seed * 1.3) % 3.4, chop = bl < 0.12 ? 1 - Math.sin(bl / 0.12 * Math.PI) : 1;
    for (const m of mat) m.userData.e.scale.y = Math.max(0.07, Math.min(p.mat, chop));
    for (const a of tai) { a.rotation.z = -0.25 - p.tai * 1.1; a.rotation.x = a.userData.sd * (0.3 + p.tai * 0.25) + 0.05 * Math.sin(t * 1.9 + seed); }
    // duoi: cong len theo p.duoi, ve nhe
    const wag = Math.sin(t * 7 + seed) * 0.35 * Math.max(0, p.duoi - 0.5);
    dg[0].rotation.y = wag; dg[0].rotation.z = -0.35 - p.duoi * 0.35; dg[1].rotation.z = -p.duoi * 0.45; dg[2].rotation.z = -p.duoi * 0.5; dg[3].rotation.z = -p.duoi * 0.35;
    // chan: dat ban chan len mat dat bang IK
    const c = Math.cos(-p.bp), sn = Math.sin(-p.bp);
    for (const L of chan) {
      const fx = L.hx + (L.front ? p.ffx : p.hfx) + g * 0.13 * Math.sin(ph + L.ph) * (L.front ? 1 : 0.85);
      const fy = 0.046 + g * Math.max(0, Math.cos(ph + L.ph)) * 0.085;
      // dat o he toa do dog (goc la mat dat), doi ve he toa do than
      const wx = fx - 0, wy = fy - (p.by + bob);
      const lx = wx * c - wy * sn, ly = wx * sn + wy * c;
      const [a, b] = ik(lx - L.hx, ly - L.hy, 0.2, 0.2, L.front ? -1 : 1);
      L.hip.rotation.z = a; L.knee.rotation.z = b;
    }
    root.updateMatrixWorld(true);
  }
  function co() { root.updateMatrixWorld(true); return colA.getWorldPosition(_v.clone()); }
  const api = { root, body, head, update, keys, co, TU_THE };
  keys([[0, "dung"]]);
  return api;
}

// Soi xich: cac mat torus noi tu goc (vong tren cot) toi vong co. Chung xuong theo parabol, cham dat thi nam sat dat.
export function xich(parent, { goc = [0, 0.5, 0], dai = 1.8, mat = 26, w = 0.026 } = {}) {
  const g = new THREE.Group(); parent.add(g);
  const m = TM.mat(0x8f93a0);
  const links = [];
  for (let i = 0; i < mat; i++) { const e = TM.mesh(new THREE.TorusGeometry(w, w * 0.3, 6, 12), m, g); e.scale.set(1.35, 1, 1); links.push(e); }
  TM.vien(g, { w: 0.006 });
  const A = new THREE.Vector3(...goc), P = new THREE.Vector3(), Q = new THREE.Vector3(), tg = new THREE.Vector3();
  const pt = (B, u, sag) => { P.lerpVectors(A, B, u); P.y -= sag * 4 * u * (1 - u); P.y = Math.max(P.y, 0.04); return P; };
  function update(B) {
    const d = A.distanceTo(B), cho = Math.max(0, dai - d);
    const sag = Math.min(0.9, Math.sqrt(3 * Math.max(d, 0.2) * cho / 8));
    for (let i = 0; i < mat; i++) {
      const u = (i + 0.5) / mat;
      pt(B, u, sag); links[i].position.copy(P);
      const q = pt(B, Math.min(1, u + 0.02), sag).clone(); pt(B, Math.max(0, u - 0.02), sag); tg.copy(q).sub(P).normalize();
      Q.set(1, 0, 0); links[i].quaternion.setFromUnitVectors(Q, tg); links[i].rotateX(i % 2 ? Math.PI / 2 : 0);
    }
  }
  return { g, update };
}
