// Mau: chuoi "bi day nga" co mat ve bieu cam (mat3d.js), bui va sao va (hieu_ung.js), goc may dat san va rung (may3d.js).
// Xem references/dien-xuat-3d.md. Canh 2,4 giay khoang 30 giay render (workspace 2 nhan, kho doc).
import * as A from "./actor3d.js";
import * as F from "./mat3d.js";
import * as E from "./hieu_ung.js";
import * as M from "./may3d.js";
D.land(scene, 0, 0, 9, 7, -0.35, 0xd8b98a);
D.house(scene, -3, -4, { s: 1.2 }); D.barrel(scene, 2.4, 0, -1.5, 1);
const an = D.person(scene, "be-an", { x: 0.5, z: 0, s: 1.3, ry: -0.5 });
const sau = D.person(scene, "ba-sau", { x: -1.4, z: 0.2, s: 1.3, ry: 0.7 });
const anD = A.actor(an, new A.Track({ seed: 2 }).fall(0.5, { dur: 1.6 }));
const sauD = A.actor(sau, new A.Track({ seed: 3 }).point(0.25, { dur: 0.8 }).laugh(1.0, { dur: 1 }));
const anM = F.mat(an, [[0, "binh-thuong"], [0.45, "soc"], [1.0, "so"]]);
const sauM = F.mat(sau, [[0, "gian"], [1.0, "khinh"]]);
const bui = E.bui(scene, { x: 1.4, y: 0.1, z: 0.2, t0: 0.85, co: 1.2 });
const sao = E.saoVa(scene, { x: -0.2, y: 2.0, z: 0.4, t0: 0.42 });
S.run(DUR, (t) => { anD.update(t); sauD.update(t); anM.update(t); sauM.update(t); bui.update(t); sao.update(t);
  M.goc(camera, t, { kieu: "trung", nhin: [0.4, 1.4, 0], kc: 1.35, dur: DUR, rung: [[0.85, 0.3, 0.06]] }); st.render(); });
