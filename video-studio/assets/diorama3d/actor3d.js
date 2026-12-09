// actor3d.js: dien vien 3D. Gan mot chuoi dong tac (motion.js Track) cho nhan vat D.person de no tho, chop mat, noi chuyen, di, nhay,
// ngoi, vay tay... tu nhien. Cai bong (shadowOf) la BAN DEN cua chinh nhan vat, dung chung khung xuong nen chan, tay, dau cu dong dung nhu nguoi.
//
//   import * as A from "./actor3d.js";
//   const ba = D.person(scene,"ba-sau",{x:-1,z:-1.5,s:1.3,ry:0.2});
//   const tr = new A.Track({seed:1}).talk(0.4,{dur:2.2}).point(2.8,{dur:1}).walk(4,{dx:0.8,dur:1.2});
//   const actor = A.actor(ba,tr);
//   const bong = A.shadowOf(scene,"ba-sau",{x:-3,z:-1.5,s:1.3,track:new A.Track({seed:5}).walk(0.7,{dx:1.5,dur:2.5}),op:0.88});
//   S.run(DUR,(t)=>{ actor.update(t); bong.update(t); ... st.render(); });
//
// Cach dung nhanh: A.actor(person, track, {walkYaw}) tra ve {update(t), pose(t)}. Dieu khien khuon mieng theo giong doc: truyen {mouthFn:(t)=>0..1}.
import * as THREE from "three";
import * as D from "./world.js";
import { Track, ACTIONS } from "./motion.js";
export { Track, ACTIONS };

const H = 2.3;  // chieu cao nguoi (don vi world.js, chua nhan co `s`)
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const sin = Math.sin, cos = Math.cos;
// diem thap nhat cua hai chan (dui, ong chan, ban chan), tinh trong he toa do cua g (truoc khi nhan co s): dung de giu chan cham dat
const _inv = new THREE.Matrix4(), _m = new THREE.Matrix4(), _v = new THREE.Vector3();
function footLow(p) {
  p.g.updateMatrixWorld(true); _inv.copy(p.g.matrixWorld).invert(); let low = Infinity;
  for (const l of p.legs) l.traverse((f) => {
    if (!f.isMesh) return;
    _m.multiplyMatrices(_inv, f.matrixWorld); const pos = f.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(_m); if (_v.y < low) low = _v.y; }
  });
  return low;
}

// o: walkYaw (xoay than ve huong di, mac dinh 0.75 rad = goc 3/4), mouthFn (t)=>0..1 de ghi de mieng (khop giong thuc), x/y/z goc lay tu g.position
export function actor(p, track, o = {}) {
  const g = p.g, b = p.b, bx = g.position.x, by = g.position.y, bz = g.position.z, ry0 = g.rotation.y, gs = g.scale.x;
  const walkYaw = o.walkYaw == null ? 0.75 : o.walkYaw;
  const pivotY = 0.7;
  const ax = o.axis || [1, 0, 0];     // huong "x cua track" trong the gioi (mac dinh +x)
  // muc ban chan luc dung nghi (tu the 0), lam chuan cham dat
  p.legs.forEach(l => { l.rotation.set(0, 0, 0); l.userData.shin.rotation.x = 0; }); b.rotation.set(0, 0, 0); b.position.set(0, 0, 0);
  const base = footLow(p);
  const api = {
    pose: (t) => track.at(t),
    update(t) {
      const P = track.at(t), P1 = track.at(t + 0.06), P0 = track.at(t - 0.06);
      const vx = (P1.x - P0.x) / 0.12, mv = cl(Math.abs(vx) / 0.18);   // dang di chuyen ngang? 0..1
      // chan (hong/goi): crouch quy ra goc
      const crouch = P.crouch;
      const legs = [[P.bL, P.gL, P.kL], [P.bR, P.gR, P.kR]].map(([bb, gg, kk]) => [bb, gg + 1.0 * crouch, kk + 1.9 * crouch]);
      legs.forEach(([bb, gg, kk], i) => {
        const d = i ? 1 : -1, l = p.legs[i];
        l.rotation.set(0, 0, 0); l.rotation.x = -gg - P.lean; l.rotation.z = d * bb; l.userData.shin.rotation.x = kk;
      });
      // than tren
      const a = P.lean;
      b.rotation.set(a, 0, 0);
      b.position.set(0, pivotY * (1 - cos(a)), -pivotY * sin(a));   // xoay than quanh hong
      // ha hong khi ngoi/gap goi/buoc chan: do diem thap nhat cua ban chan, dua ve dung muc luc dung nghi (chan khong lun xuong dat)
      b.position.y += base - footLow(p) + P.y * H;
      // nga: xoay ca nguoi quanh chan
      b.rotation.z = -P.dir * P.rot;
      // tay
      [[P.aL, P.fL, P.eL, -1], [P.aR, P.fR, P.eR, 1]].forEach(([aa, ff, ee, d], i) => {
        const A = p.arms[i]; A.rotation.set(0, 0, 0); A.rotation.z = d * aa; A.rotation.x = -ff; p.elbows[i].rotation.x = -ee;
      });
      // dau, mat, mieng
      p.head.rotation.set(P.nod, P.hy, P.head);
      const eo = P.eyes; p.eyes.forEach(e => e.scale.y = Math.max(0.08, eo));
      const m = o.mouthFn ? o.mouthFn(t) : P.mouth; p.mouth.scale.set(1.2 - 0.3 * m, 0.3 + 1.5 * m, 0.4);
      // vi tri, huong
      g.position.set(bx + ax[0] * P.x * H * gs, by + ax[1] * P.x * H * gs, bz + ax[2] * P.x * H * gs);
      g.rotation.y = ry0 + P.yaw + P.dir * walkYaw * mv;
    },
  };
  return api;
}

// Cai bong: ban den cua nhan vat `who`. o: x,y,z,s,ry, op (do duc), track (chuoi dong tac rieng), hoac follow:{actor track, delay, dx, dz}.
// mirror: lat trai phai. Cung khung xuong nen dung actor() dieu khien nhu nhan vat.
export function shadowOf(parent, who, o = {}) {
  const p = D.person(parent, who, { x: o.x || 0, y: o.y || 0, z: o.z || 0, s: o.s || 1, ry: o.ry || 0, flat: { opacity: o.op == null ? 0.88 : o.op } });
  let tr = o.track;
  if (!tr && o.follow) { const f = o.follow, d = f.delay || 0, ox = f.dx || 0; tr = { at: (t) => { const P = f.track.at(t - d); return Object.assign({}, P, { x: P.x + ox }); } }; }
  if (!tr) tr = new Track({ seed: o.seed || 0 });
  const act = actor(p, tr, o);
  p.update = act.update; p.pose = act.pose; return p;
}
