// canh_cho.js: dung MOT LAN the gioi "san nha co cho bi xich" cho moi canh cua mot video (references/mot-boi-canh-mot-ngay.md).
// Moi canh goi dung() voi cung tham so the gioi, roi chi doi goc may, moc gio, dong tac cua cho va nhan chu.
//
//   import * as W from "./canh_cho.js";
//   const w = W.dung(st, { gio: [[0, "08:20"]], luoi: 0, chen: "ca-hai" });           // luoi: 0..1 (da cang chua), chen: "nhua" | "inox" | "ca-hai" | "khong"
//   w.cho.keys([[0, "nam"]]);
//   S.run(DUR, (t) => { w.update(t, camera); st.render(); });                          // update: gio, cho, xich, chen, luoi (neu co w.luoiTheo), nhan chu
//
// Tuy chon: con ("cho" mac dinh | "meo": meo tu do, khong co xich; w.cho van la con vat do), cotX cotZ (cho cot), xichDai (do dai xich), choX choZ (cho dung ban dau), luoiTheo (t)=>0..1 de luoi cang theo thoi gian,
// chenLat (giay luc chen nhua bi gat do), da (chen inox co da).
import * as THREE from "three";
import * as TM from "./to_manh.js";
import * as CV from "./con_vat.js";
import * as Y from "./san_nha.js";
import * as N from "./anh_nang.js";
import * as L from "./nhan_vang.js";

export function dung(st, o = {}) {
  const { cotX = 1.2, cotZ = -0.6, xichDai = 2.0, gio = [[0, "13:00"]], choX = 0.4, choZ = 0.1, luoi = 0, chen = "khong", chenLat = null, da = true, luoiTheo = null, dongHo = true, con = "cho" } = o;
  const scene = st.scene;
  const san = Y.san(scene, { cotX, cotZ });
  const cho = con === "meo" ? CV.meo(scene, { x: choX, z: choZ }) : CV.cho(scene, { x: choX, z: choZ });
  const xich = con === "meo" ? null : CV.xich(scene, { goc: [san.ring.x, san.ring.y, san.ring.z], dai: xichDai });
  const lu = Y.luoi(scene, { x: cotX - 0.9, z: cotZ + 0.6, w: 3.4, d: 2.6, cao: 1.8 });
  lu.set(luoi);
  let c1 = null, c2 = null;
  if (chen === "nhua" || chen === "ca-hai") { c1 = Y.chen(scene, { x: cotX - 1.7, z: cotZ + 1.3, loai: "nhua" }); if (chenLat != null) c1.lat(chenLat); }
  if (chen === "inox" || chen === "ca-hai") c2 = Y.chen(scene, { x: cotX - 1.2, z: cotZ + 1.75, loai: "inox", da });
  const ngay = N.ngay(st, gio, { tam: [0, 0, 0], dongHo });
  function update(t, camera) {
    ngay.update(t); cho.update(t); if (xich) xich.update(cho.co());
    if (luoiTheo) lu.set(luoiTheo(t));
    if (c1) c1.update(t);
    if (camera) L.chay(t, camera);
  }
  return { san, cho, xich, luoi: lu, chenNhua: c1, chenInox: c2, ngay, update, scene, ring: san.ring };
}
