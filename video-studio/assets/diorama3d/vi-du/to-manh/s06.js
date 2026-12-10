import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s06: tua 09:00 -> 13:00, bong doi cho, soi xich dung yen; con dau SAI
const w = W.dung(st, { gio: [[0, "09:00"], [0.2, "13:00", { dur: 2.4 }]], choX: 0.5, choZ: 0.05 });
w.cho.keys([[0, "ngu", { x: 0.5, z: 0.05 }], [2.4, "tho", { dur: 0.8 }]]);
L.conDau("SAI", { x: 540, y: 660, at: 1.2, end: 3.5 });
L.nhan("xích đứng yên", { gan: w.ring, at: 2.35, dy: -190, dx: -20 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "tu-tren", nhin: [0.3, 0.0, 0.0], kc: 1.8, dur: DUR, day: 0.05, huong: 0.3 });
  w.update(t, camera); st.render();
});
