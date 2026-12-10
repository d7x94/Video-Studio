// con_vat.js: con vat bon chan kieu to manh (to_manh.js): cho va meo co khung xuong, chan IK hai doan, tho, ngu, di, soi xich.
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
//   const meo = CV.meo(scene, { x: -1, z: 0.5, ry: Math.PI });   // meo: cung bo tuy chon va tu the, nho hon, duoi dai, rau, mat to; them tu the "vuon" (vuon minh)
//   const xich = CV.xich(scene, { goc: [2, 0.55, -0.5], dai: 1.9 });
//   S.run(DUR, (t) => { cho.update(t); xich.update(cho.co()); st.render(); });
//
// Tu the: dung, nam, ngoi, ngu, ruon (ruon ve phia truoc, dau ngang), cui (cui dau xuong chen), tho (nam tho hon hen; meo: nam ham hé), vuon (chi meo: vuon minh, mong cao).
// Tham so ghi de duoc trong tuy chon moc: x z ry (vi tri, huong; ry = 0 thi chay huong +x), by (do cao than), bp (do nga than, + la ngang mui len),
// nk (co), hp (dau), hy (xoay dau), ffx hfx (chan truoc, chan sau buoc ra truoc), duoi (duoi cong len), mom (ham duoi), luoi (luoi 0..1),
// mat (mat mo 0..1), tai (tai cup 0..1), tho (0..1: nhip tho hon hen).
import * as THREE from "three";
import * as TM from "./to_manh.js";

const MAU = { cam: 0xe9923a, kem: 0xf8ead2, toi: 0x2b1b14, hong: 0xef6c7c, co: 0xd8262a, taiTrong: 0xf3b9a0 };
const MAU_MEO = { xam: 0x8f98ad, kem: 0xf6efe3, soc: 0x5d6578, co: 0x3a7bd5 };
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
export const TU_THE_MEO = {
  dung:  { by: 0.42, bp: 0.0,  nk: 0.8,  hp: 0.0,   hy: 0, ffx: 0.0,  hfx: 0.0,  duoi: 0.9, mom: 0.0,  luoi: 0.0, mat: 1.0,  tai: 0.0,  tho: 0 },
  nam:   { by: 0.2,  bp: 0.0,  nk: 0.5,  hp: 0.0,   hy: 0, ffx: 0.16, hfx: 0.08, duoi: 0.3, mom: 0.0,  luoi: 0.0, mat: 0.85, tai: 0.05, tho: 0 },
  ngoi:  { by: 0.36, bp: 0.5,  nk: 0.55, hp: -0.35, hy: 0, ffx: 0.0,  hfx: 0.18, duoi: 0.35, mom: 0.0, luoi: 0.0, mat: 1.0,  tai: 0.0,  tho: 0 },
  ngu:   { by: 0.19, bp: 0.0,  nk: 0.1,  hp: -0.6,  hy: 0.3, ffx: 0.14, hfx: 0.06, duoi: 0.2, mom: 0.0,  luoi: 0.0, mat: 0.07, tai: 0.5,  tho: 0 },
  ruon:  { by: 0.38, bp: -0.15, nk: 0.5, hp: 0.2,   hy: 0, ffx: 0.2,  hfx: -0.13, duoi: 0.6, mom: 0.2,  luoi: 0.0, mat: 1.0,  tai: 0.1,  tho: 0.4 },
  cui:   { by: 0.37, bp: -0.22, nk: 0.3, hp: -0.7,  hy: 0, ffx: 0.1,  hfx: -0.08, duoi: 0.6, mom: 0.1,  luoi: 0.2, mat: 1.0,  tai: 0.0,  tho: 0 },
  tho:   { by: 0.2,  bp: 0.0,  nk: 0.65, hp: 0.2,   hy: 0, ffx: 0.16, hfx: 0.08, duoi: 0.25, mom: 0.35, luoi: 0.5, mat: 0.7,  tai: 0.3,  tho: 1 },
  vuon:  { by: 0.3,  bp: -0.3, nk: 0.4,  hp: 0.15,  hy: 0, ffx: 0.26, hfx: -0.06, duoi: 1.0, mom: 0.0,  luoi: 0.0, mat: 0.6,  tai: 0.0,  tho: 0 },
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

// Kich thuoc tung loai (don vi cuc bo). cho: giu nguyen so cua ban dau.
const ESP = {
  cho: { L: 0.2, scale: 1, torso: [0.2, 0.52], belly: [0.185, 0.42, -0.085], haunch: [0.215, -0.31], chest: [0.2, 0.33, -0.05], neck: [0.32, 0.08], neckR: 0.115, colar: [0.118, 0.028, 0.07], colA: [0.07, -0.13],
    head: 0.17, headSc: [1, 0.95, 1], snout: [0.1, 0.17, -0.04, 1.3, 0.72, 0.85], nose: [0.032, 0.285, -0.01], jaw: [0.1, -0.085, 0.12], eye: [0.12, 0.055, 0.088, 0.03], ear: [-0.03, 0.135, 0.1, 0.075, 0.2, 0.048, 0.15],
    tail: [-0.46, 0.1, 3, 0.115, 0.055, 0.005], dk: [0.45, 0.5, 0.35], d0: 0.35, hip: [[0.3, -0.12, 0.115, 0.06, 0.15, 0.048, 0.14], [-0.31, -0.1, 0.115, 0.07, 0.15, 0.048, 0.14]], paw: 0.062, footY: 0.046, earZ0: -0.25, earZk: 1.1, wag: 7 },
  meo: { L: 0.17, scale: 0.85, torso: [0.165, 0.32], belly: [0.15, 0.26, -0.065], haunch: [0.18, -0.2], chest: [0.17, 0.22, -0.03], neck: [0.22, 0.07], neckR: 0.095, colar: [0.1, 0.02, 0.06], colA: [0.06, -0.1],
    head: 0.165, headSc: [1, 0.92, 1.08], snout: [0.07, 0.15, -0.045, 1.0, 0.7, 0.95], nose: [0.022, 0.215, -0.02], jaw: [0.09, -0.08, 0.09], eye: [0.11, 0.05, 0.08, 0.04], ear: [-0.02, 0.135, 0.09, 0.07, 0.2, 0.046, 0.14],
    tail: [-0.31, 0.08, 5, 0.12, 0.04, 0.004], dk: [0.3, 0.3, 0.3, 0.25, 0.2], d0: 0.3, hip: [[0.19, -0.1, 0.095, 0.052, 0.13, 0.038, 0.12], [-0.2, -0.08, 0.095, 0.058, 0.13, 0.038, 0.12]], paw: 0.052, footY: 0.04, earZ0: -0.05, earZk: 0.95, wag: 2.4 },
};

function thu(loai, parent, { x = 0, z = 0, ry = 0, s = 1, seed = 1, cam = null } = {}) {
  const K = ESP[loai], meo = loai === "meo", TT = meo ? TU_THE_MEO : TU_THE;
  if (cam == null) cam = meo ? MAU_MEO.xam : MAU.cam;
  const root = new THREE.Group(); root.scale.setScalar(s * K.scale); parent.add(root);
  const body = new THREE.Group(); root.add(body);
  const cap = (r, len, m, p, px = 0, py = 0, pz = 0) => TM.mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len), 8, 20), m, p, px, py, pz);
  const sph = (r, m, p, px = 0, py = 0, pz = 0, sx = 1, sy = 1, sz = 1) => { const e = TM.mesh(new THREE.SphereGeometry(r, 20, 14), m, p, px, py, pz); e.scale.set(sx, sy, sz); return e; };
  const mCam = TM.mat(cam), mKem = TM.mat(meo ? MAU_MEO.kem : MAU.kem), mToi = TM.mat(MAU.toi, {}), mHong = TM.mat(MAU.hong), mCo = TM.mat(meo ? MAU_MEO.co : MAU.co), mTai = TM.mat(MAU.taiTrong);

  // than: ong nam ngang, bung kem nho xuong duoi
  const torso = new THREE.Group(); body.add(torso);
  const t1 = cap(K.torso[0], K.torso[1], mCam, torso); t1.rotation.z = Math.PI / 2;
  const t2 = cap(K.belly[0], K.belly[1], mKem, torso, 0.02, K.belly[2], 0); t2.rotation.z = Math.PI / 2;
  sph(K.haunch[0], mCam, torso, K.haunch[1], 0.0, 0);
  sph(K.chest[0], mKem, torso, K.chest[1], K.chest[2], 0);
  // co + dau
  const neck = new THREE.Group(); neck.position.set(K.neck[0], K.neck[1], 0); body.add(neck);
  cap(K.neckR, 0.1, mCam, neck, 0.1, 0, 0).rotation.z = Math.PI / 2;
  const colar = TM.mesh(new THREE.TorusGeometry(K.colar[0], K.colar[1], 10, 24), mCo, neck, K.colar[2], 0, 0); colar.rotation.y = Math.PI / 2;
  const colA = new THREE.Object3D(); colA.position.set(K.colA[0], K.colA[1], 0); neck.add(colA);
  const head = new THREE.Group(); head.position.set(meo ? 0.17 : 0.19, 0, 0); neck.add(head);
  sph(K.head, mCam, head, 0, 0, 0, ...K.headSc);
  sph(K.snout[0], mKem, head, K.snout[1], K.snout[2], 0, K.snout[3], K.snout[4], K.snout[5]);
  sph(K.nose[0], meo ? mHong : mToi, head, K.nose[1], K.nose[2], 0, 1, 0.85, 1.1);
  const hamG = new THREE.Group(); hamG.position.set(K.jaw[0], K.jaw[1], 0); head.add(hamG);
  const ham = cap(meo ? 0.03 : 0.045, K.jaw[2], mKem, hamG, meo ? 0.054 : 0.075, 0, 0); ham.rotation.z = Math.PI / 2; ham.scale.set(1, 1, 1.3);
  const luoiG = new THREE.Group(); luoiG.position.set(meo ? 0.1 : 0.14, 0.01, 0); hamG.add(luoiG);
  const luoi = cap(meo ? 0.022 : 0.034, 0.11, mHong, luoiG, 0, -0.07, 0); luoi.scale.set(1, 1, 1.5);
  const mat = [-1, 1].map((sd) => {
    const g = new THREE.Group(); g.position.set(K.eye[0], K.eye[1], sd * K.eye[2]); head.add(g);
    if (meo) { // mat meo: long mau xanh luc, dong tu den, chop ca nhom
      const ir = sph(K.eye[3] * 1.15, TM.mat(0xc9dc4a), g, 0, 0, 0, 0.55, 1, 0.9); ir.userData.khongVien = true;
      const e = sph(K.eye[3] * 0.65, mToi, g, 0.012, 0, 0, 0.5, 1, 0.55); e.userData.khongVien = true;
      const hl = sph(0.01, TM.mat(0xffffff), g, 0.026, 0.014, sd * 0.01); hl.userData.khongVien = true; hl.castShadow = false;
      g.userData.e = g;
    } else {
      const e = sph(K.eye[3], mToi, g, 0, 0, 0, 0.8, 1, 0.9); e.userData.khongVien = true;
      const hl = sph(0.011, TM.mat(0xffffff), g, 0.018, 0.012, sd * 0.012); hl.userData.khongVien = true; hl.castShadow = false;
      g.userData.e = e;
    }
    return g;
  });
  const tai = [-1, 1].map((sd) => {
    const g = new THREE.Group(); g.position.set(K.ear[0], K.ear[1], sd * K.ear[2]); head.add(g);
    TM.mesh(new THREE.ConeGeometry(K.ear[3], K.ear[4], meo ? 4 : 14), TM.mat(cam), g, 0, K.ear[4] / 2, 0);
    const ci = TM.mesh(new THREE.ConeGeometry(K.ear[5], K.ear[6], meo ? 4 : 12), mTai, g, 0.016, K.ear[6] * 0.57, 0); ci.userData.khongVien = true;
    g.userData.sd = sd; return g;
  });
  if (meo) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { // rau meo
    const w = TM.mesh(new THREE.CylinderGeometry(0.004, 0.003, 0.17, 4), mKem, head, 0.15, -0.035 + (i - 1) * 0.018, sd * 0.055);
    w.rotation.x = Math.PI / 2; w.rotation.y = sd * (0.25 + (i - 1) * 0.18); w.userData.khongVien = true; w.castShadow = false;
  }
  // duoi: cac doan cong len, chop kem (meo: duoi dai, khoang van)
  const duoiG = new THREE.Group(); duoiG.position.set(K.tail[0], K.tail[1], 0); body.add(duoiG);
  const dg = [duoiG]; let prev = duoiG;
  for (let i = 0; i < K.tail[2]; i++) {
    const seg = new THREE.Group(); if (i) seg.position.set(-K.tail[3], 0, 0); prev.add(seg);
    const last = i === K.tail[2] - 1, van = meo && i % 2 === 1;
    const m = cap(K.tail[4] - i * K.tail[5], K.tail[3] * 0.6, last || van ? (last && !meo ? mKem : TM.mat(MAU_MEO.soc)) : mCam, seg, -K.tail[3] / 2, 0, 0); m.rotation.z = Math.PI / 2;
    dg.push(seg); prev = seg;
  }
  // chan: vai/hong -> khuyu -> chan, bo tri 4 chan
  const chan = [];
  for (const [hx, hy, hz, r1, l1, r2, l2] of K.hip) {
    const front = hx > 0;
    for (const sd of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(hx, hy, sd * hz); body.add(hip);
      cap(r1, l1, mCam, hip, 0, -K.L / 2, 0);
      const knee = new THREE.Group(); knee.position.set(0, -K.L, 0); hip.add(knee);
      cap(r2, l2, front ? mKem : mCam, knee, 0, -K.L / 2, 0);
      sph(K.paw, mKem, knee, 0.02, -K.L, 0, 1.3, 0.78, 1.0);
      chan.push({ hip, knee, hx, hy, front, ph: front === (sd === 1) ? 0 : Math.PI, sd });
    }
  }
  TM.vien(root);

  // ---- bo moc ----
  let moc = [], dau = { ...TT.dung, x, z, ry };
  function ghiDe(ten, o = {}) { const p = { ...TT[ten] }; for (const k of SO) if (o[k] != null) p[k] = o[k]; return p; }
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
    for (const a of tai) { a.rotation.z = K.earZ0 - p.tai * K.earZk; a.rotation.x = a.userData.sd * (0.3 + p.tai * 0.25) + 0.05 * Math.sin(t * 1.9 + seed); }
    // duoi: cong len theo p.duoi, ve nhe
    const wag = Math.sin(t * K.wag + seed) * (meo ? 0.25 : 0.35) * Math.max(0, p.duoi - (meo ? 0.3 : 0.5));
    dg[0].rotation.y = wag; dg[0].rotation.z = -K.d0 - p.duoi * 0.35; for (let i = 1; i < dg.length; i++) dg[i].rotation.z = -p.duoi * K.dk[i - 1];
    // chan: dat ban chan len mat dat bang IK
    const c = Math.cos(-p.bp), sn = Math.sin(-p.bp);
    for (const L of chan) {
      const fx = L.hx + (L.front ? p.ffx : p.hfx) + g * 0.13 * Math.sin(ph + L.ph) * (L.front ? 1 : 0.85);
      const fy = K.footY + g * Math.max(0, Math.cos(ph + L.ph)) * 0.085;
      // dat o he toa do dog (goc la mat dat), doi ve he toa do than
      const wx = fx - 0, wy = fy - (p.by + bob);
      const lx = wx * c - wy * sn, ly = wx * sn + wy * c;
      const [a, b] = ik(lx - L.hx, ly - L.hy, K.L, K.L, L.front ? -1 : 1);
      L.hip.rotation.z = a; L.knee.rotation.z = b;
    }
    root.updateMatrixWorld(true);
  }
  function co() { root.updateMatrixWorld(true); return colA.getWorldPosition(_v.clone()); }
  const api = { root, body, head, update, keys, co, TU_THE: TT };
  keys([[0, "dung"]]);
  return api;
}
export const cho = (parent, o) => thu("cho", parent, o);
export const meo = (parent, o) => thu("meo", parent, o);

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
