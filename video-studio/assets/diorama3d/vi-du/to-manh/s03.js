import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s03: 13:00, cho ruon het xich ve phia vet bong; vong tam voi + thanh do 90 cm
const w = W.dung(st, { gio: [[0, "13:00"]], choX: 0.5, choZ: 0.0 });
w.cho.keys([[0, "dung", { x: 0.5, z: 0.0, ry: Math.PI }], [0.2, "ruon", { x: -0.35, z: 0.0, ry: Math.PI, walk: true, dur: 0.9 }]]);
L.vongDut(w.scene, { x: w.ring.x, z: w.ring.z, r: 2.0, at: 0.35, dur: 1.2 });
L.thanhDo([-1.1, 0.05, 0.3], [-1.96, 0.05, 0.3], "90 cm", { at: 2.0 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "trung", nhin: [-0.75, 0.3, 0.0], kc: 1.3, dur: DUR, day: 0.06 });
  w.update(t, camera); st.render();
});
