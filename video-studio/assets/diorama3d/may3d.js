// may3d.js: goc may dat san cho canh 3D. Mot ham, goi moi khung: M.goc(camera, t, { kieu, nhin, ... }).
// Moi kieu la mot vi tri may tinh tu diem nhin (nhin) va co nguoi (cao), may luon troi nhe (day vao) de canh khong dung im.
//
//   import * as M from "./may3d.js";
//   S.run(DUR, (t) => { M.goc(camera, t, { kieu: "nhin-len", nhin: [0, 1.6, 0], dur: DUR }); st.render(); });
//
// kieu:
// Khoang cach tinh cho nguoi co s khoang 1,3 (nhu cac canh mau); nguoi nho hon hay lon hon thi dat kc (he so) cho vua.
//   toan       cao va xa, nhin xuong cheo: gioi thieu noi chon, dam dong
//   trung      ngang nguc, mot hai nguoi: ke, noi chuyen
//   can        mat chiem 1/3 khung: cam xuc, phan ung (doi bieu cam o canh nay)
//   sat-mat    mat gan het khung: soc, khoc, nham hiem; dung it, 1,2 giay
//   nhin-len   may thap nhin len: phan dien, nguoi quyen luc, nhan vat vua thang
//   tu-tren    tu tren xuong gan thang dung: vat chung tren ban/dat, ban do, nguoi nga
//   qua-vai    sau vai nguoi A nhin sang B: doi dau, hai nguoi noi; can tu: [x, z] cua nguoi A
//   chen-vat   cuc can vat nho (dau tay, dong ho, man hinh): nhin la tam vat
// Tuy chon: nhin [x,y,z] diem nhin; huong goc ngang (rad, 0 la nhin tu phia +z); day: 0..0.3 do day vao suot dur;
//   nghieng: goc lech may (rad, 0.12 den 0.2) cho canh bat an; lia: true thi 0,22 giay dau may quet ngang nhanh vao khung
//   (thay cho cat thang o nhip doi canh dot ngot); rung: [[t0, dur, bien_do]] rung khi va cham, chop, no.
//   san: do cao mat dat (mac dinh 0, mat tren cua D.land y=-0.35); may khong xuong thap hon san + 0,15
//   (nhin-len voi diem nhin thap hoac kc lon se chui xuong dat neu khong chan).
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const sm = (u) => { u = cl(u); return u * u * (3 - 2 * u); };

const KIEU = {
  toan:      { kc: 11, cao: 5.5, fov: 44 },
  trung:     { kc: 7, cao: 0.3, fov: 40 },
  can:       { kc: 3.8, cao: 0.15, fov: 36 },
  "sat-mat": { kc: 2.3, cao: 0.05, fov: 34 },
  "nhin-len":{ kc: 6, cao: -1.7, fov: 46 },
  "tu-tren": { kc: 0.5, cao: 3.4, fov: 40 },
  "qua-vai": { kc: 3.2, cao: 0.35, fov: 38 },
  "chen-vat":{ kc: 1.6, cao: 0.5, fov: 32 },
};

export function goc(camera, t, o = {}) {
  const k = KIEU[o.kieu || "trung"]; if (!k) throw new Error("may3d: chua co kieu " + o.kieu + ". Co: " + Object.keys(KIEU).join(", "));
  const [nx, ny, nz] = o.nhin || [0, 1.6, 0], dur = o.dur || 3, h = o.huong || 0;
  const push = 1 - (o.day == null ? 0.12 : o.day) * sm(t / dur);
  let px, py, pz;
  if (o.kieu === "qua-vai") {
    const [ax, az] = o.tu || [nx - 1, nz + 1.5], dx = ax - nx, dz = az - nz, L = Math.hypot(dx, dz) || 1;
    px = ax + (dx / L) * 1.4 * push + (-dz / L) * 0.45; pz = az + (dz / L) * 1.4 * push + (dx / L) * 0.45; py = ny + k.cao;
  } else {
    const d = k.kc * (o.kc || 1) * push;
    px = nx + Math.sin(h) * d; pz = nz + Math.cos(h) * d; py = ny + k.cao * (o.kc || 1) * (o.kieu === "tu-tren" ? push : 1);
  }
  py = Math.max(py, (o.san || 0) + 0.15);
  let yawOff = 0;
  if (o.lia) { const u = cl(t / 0.22); yawOff = (1 - sm(u)) * (o.lia === "phai" ? -0.9 : 0.9); }
  let sx = 0, sy = 0;
  for (const [t0, d, a] of o.rung || []) { const u = (t - t0) / d; if (u >= 0 && u <= 1) { const f = (1 - u) * a; sx += Math.sin(t * 91) * f; sy += Math.cos(t * 77) * f; } }
  camera.fov = o.fov || k.fov; camera.updateProjectionMatrix();
  camera.position.set(px + sx, py + sy, pz);
  camera.up.set(Math.sin(o.nghieng || 0), Math.cos(o.nghieng || 0), 0);
  if (yawOff) { const dx = nx - px, dz = nz - pz, c = Math.cos(yawOff), s = Math.sin(yawOff); camera.lookAt(px + dx * c - dz * s, ny + sy, pz + dx * s + dz * c); }
  else camera.lookAt(nx + sx, ny + sy, nz);
}
export const KIEU_MAY = Object.keys(KIEU);
