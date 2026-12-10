// Mau: canh dem Giang sinh dung bang tuyet.js (xem dau file tuyet.js): tuong bong gon nang dan, the can, vet nut lan ra, nguoi cam loa.
// Moi thoi diem la phan tram cua canh. Dung: copy thanh PROJECT/canh_src/<id>.js, scenes.json ghi "kieu": "3d".
import * as TU from "./tuyet.js";
TU.canh({ st, scene, camera, DUR }, {
  anh: "dem", cay: [-6, -3.5, 0.14],
  tuong: { x: 0, z: -1.5, s: 1, lun: [[0, 0.3], [0.8, 0.75]], nghieng: [[0, 0], [1, 0.05]], nut: [[0, 0], [0.7, 1]], nutW: 0.2 },
  the: [[0, 100], [0.7, 300]],
  nguoi: [{ id: "anh-khoa", x: 2.6, z: 2.2, huong: [0, -1.5], prop: "loa", mat: [[0, "lo"], [0.6, "so"]], tr: [["talk", 0.2, 0.5]] }],
  fx: [["bui", { x: 1.2, y: 0.1, z: 0.4, t0: 0.55, co: 1.4 }], ["sao", { x: 0, y: 0.4, z: 0.8, t0: 0.55 }]],
  may: { kieu: "toan", nhin: [0.3, 0.6, 0], kc: 1.0, rung: [[0.55, 0.3, 0.06]] },
});
