import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s01: 08:20, cho nam trong bong tuong trai; may ngang, day vao nhe
const w = W.dung(st, { gio: [[0, "08:20"]], choX: 0.5, choZ: 0.05 });
w.cho.keys([[0, "nam", { x: 0.5, z: 0.05 }], [2.2, "nam", { dur: 0.5 }]]);
L.nhan("bóng mát", { gan: [0.0, 0.1, 0.3], at: 2.7, dy: -330, dx: -30 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "trung", nhin: [0.45, 0.4, 0.0], kc: 0.78, dur: DUR, day: 0.1 });
  w.update(t, camera); st.render();
});
