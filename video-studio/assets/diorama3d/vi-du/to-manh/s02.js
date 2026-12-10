import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s02: tua 08:20 -> 13:00, vet bong rut dan, cho dung day; may cao nhin xuong
const w = W.dung(st, { gio: [[0, "08:20"], [0.15, "13:00", { dur: 1.8 }]], choX: 0.5, choZ: 0.05 });
w.cho.keys([[0, "nam", { x: 0.5, z: 0.05 }], [1.3, "dung", { dur: 0.7 }], [3.0, "tho", { dur: 0.6 }]]);
L.nhan("giữa nắng", { gan: w.cho.co, at: 3.05, dy: -260 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "toan", nhin: [0.0, 0.2, 0.0], kc: 0.58, dur: DUR, day: 0.08, huong: 0.15 });
  w.update(t, camera); st.render();
});
