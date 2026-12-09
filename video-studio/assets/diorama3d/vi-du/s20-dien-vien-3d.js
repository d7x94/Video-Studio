// Mau: nhan vat 3D co chan, tay, mieng cu dong va cai bong la ban den cua chinh nhan vat (actor3d.js, motion.js).
import * as A from "./actor3d.js";
const ba = D.person(scene, "ba-sau", { x: -1.2, y: 0, z: 0, s: 1.3, ry: 0.2 });
const baDien = A.actor(ba, new A.Track({ seed: 1 }).talk(0.2, { dur: 1.8 }).point(2.2, { dur: 1 }).think(3.4, { dur: 1.6 }));
// cai bong: cung nhan vat (who), co track rieng; carry:true oi tay om vat khi di; mat trang chop duoc
const bong = A.shadowOf(scene, "ba-sau", { x: -3, z: -0.4, s: 1.3, track: new A.Track({ seed: 6 }).walk(0.5, { dx: 2, dur: 2.4, carry: true }).wave(3.2, { dur: 1.4 }) });
S.run(DUR, (t) => { baDien.update(t); bong.update(t); st.render(); });
