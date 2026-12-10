# Mẫu to-manh: 8 cảnh chó và mèo ngày nắng

Video mẫu cho kiểu cảnh `to-manh` (xem `references/mot-boi-canh-mot-ngay.md`). Gộp chung một file để zip skill không vượt 200 file. Tách vào dự án (đã chạy `new_project.sh PROJECT portrait dio`):

    mkdir -p PROJECT/canh_src
    awk -v d=PROJECT '/^### /{f=d"/"$2; next} /^~~~/{on=!on; next} on{print > f}' SKILL/assets/diorama3d/vi-du/to-manh.md

Lệnh ghi đè `PROJECT/scenes.json` và `PROJECT/canh_src/s01.js` đến `s08.js`. Mốc hành động trong từng cảnh lấy từ `moc_tu.py` của giọng thật; đổi lời thì chỉnh lại.

### scenes.json

~~~json
{
 "title": "Bóng đi, chó đi theo (video mẫu kỹ thuật cảnh to-manh)",
 "voice": "Mai Anh",
 "speed": 1.0,
 "scenes": [
  {
   "id": "s01",
   "narration": "Tám giờ hai mươi, cột chó nằm trọn trong bóng mát.",
   "subtitle": "8 giờ 20, cột chó nằm trọn trong bóng mát.",
   "on_screen": {
    "title": "Bóng mát buổi sáng",
    "source": ""
   },
   "visual": "trung: chó nằm cạnh cột trong bóng tường, đồng hồ 08:20, nhãn bóng mát",
   "claims": [],
   "kieu": "to-manh",
   "tu_khoa": [
    "bóng mát"
   ]
  },
  {
   "id": "s02",
   "narration": "Mặt trời đi, bóng cũng đi. Một giờ trưa, nó nằm giữa nắng.",
   "on_screen": {
    "title": "Bóng đi theo mặt trời",
    "source": ""
   },
   "visual": "toan từ trên: tua giờ 08:20 đến 13:00, vệt bóng tường rút dần, chó đứng dậy",
   "claims": [],
   "kieu": "to-manh",
   "tu_khoa": [
    "giữa nắng"
   ],
   "pause_before": 0.25
  },
  {
   "id": "s03",
   "narration": "Sợi xích đứng yên. Bóng mát cách nó chín mươi phân.",
   "subtitle": "Sợi xích đứng yên. Bóng mát cách nó 90 phân.",
   "on_screen": {
    "title": "Xích đứng yên",
    "source": ""
   },
   "visual": "trung ngang: chó rướn hết xích, vòng tầm với vẽ dần, thanh đo tới vệt bóng",
   "claims": [],
   "kieu": "to-manh",
   "tu_khoa": [
    "90 phân"
   ],
   "pause_before": 0.25
  },
  {
   "id": "s04",
   "narration": "Căng tấm lưới che nắng ngay chỗ nó nằm. Thoáng gió, mát cả ngày.",
   "on_screen": {
    "title": "Lưới che nắng",
    "source": ""
   },
   "visual": "toan: lưới căng ra trên đầu chó, bóng rơi xuống, nét gió trắng, nhãn lưới che nắng",
   "claims": [],
   "kieu": "to-manh",
   "tu_khoa": [
    "lưới che nắng"
   ],
   "pause_before": 0.3
  },
  {
   "id": "s05",
   "narration": "Chén nhựa nhẹ hều, nó quẹt chân là đổ. Chén nặng, đáy rộng thì đứng vững.",
   "on_screen": {
    "title": "Chén nước",
    "source": ""
   },
   "visual": "trung: chén nhựa bị hất đổ, chén inox nặng đứng yên, hai nhãn",
   "claims": [],
   "kieu": "to-manh",
   "tu_khoa": [
    "đáy rộng"
   ],
   "pause_before": 0.25
  },
  {
   "id": "s06",
   "narration": "Buộc một chỗ rồi bỏ đi, bóng đổi chỗ mà sợi xích thì không.",
   "on_screen": {
    "title": "Đừng buộc rồi bỏ đi",
    "source": ""
   },
   "visual": "tu-tren nghiêng: bóng trượt, xích đứng yên, con dấu SAI và dấu X",
   "claims": [],
   "kieu": "to-manh",
   "tu_khoa": [
    "sợi xích"
   ],
   "pause_before": 0.4
  },
  {
   "id": "s07",
   "narration": "Một giờ trưa, cùng cái sân đó: lưới che nắng, hai chén nước, và nó ngủ ngon.",
   "on_screen": {
    "title": "Cùng cái sân, giờ khác",
    "source": ""
   },
   "visual": "lặp khung s01 lúc 13:00: lưới, hai chén, chó ngủ, hàng ba bàn chân",
   "claims": [],
   "kieu": "to-manh",
   "tu_khoa": [
    "nó ngủ ngon"
   ],
   "pause_before": 0.5
  },
  {
   "id": "s08",
   "narration": "Còn bạn mèo thì sao? Nó đã tìm được chỗ mát từ sáng.",
   "on_screen": {
    "title": "Còn bạn mèo",
    "source": ""
   },
   "visual": "trung: mèo nằm dưới lưới, vươn mình, đuôi ve vẩy",
   "claims": [],
   "kieu": "to-manh",
   "tu_khoa": [
    "chỗ mát"
   ],
   "pause_before": 0.5
  }
 ]
}
~~~

### canh_src/s01.js

~~~js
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
~~~

### canh_src/s02.js

~~~js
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
~~~

### canh_src/s03.js

~~~js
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
~~~

### canh_src/s04.js

~~~js
import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s04: luoi che nang cang ra tren dau cho, cho ve nam duoi luoi, net gio
const w = W.dung(st, { gio: [[0, "13:00"]], luoiTheo: (t) => (t - 0.3) / 1.3, luoi: 0 });
w.cho.keys([[0, "ruon", { x: -0.35, z: 0.0, ry: Math.PI }], [1.0, "dung", { x: 0.5, z: 0.1, ry: 0, walk: true, dur: 1.0 }], [2.3, "nam", { dur: 0.8 }]]);
L.nhan("lưới che nắng", { gan: [0.3, 1.8, 0.0], at: 0.6, dy: -140 });
L.gioThoi({ x: 220, y: 1180, at: 2.2, end: 3.7 });
L.nhan("thoáng gió", { x: 300, y: 1330, at: 2.4, end: 3.8 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "toan", nhin: [0.15, 0.7, 0.0], kc: 0.62, dur: DUR, day: 0.06 });
  w.update(t, camera); st.render();
});
~~~

### canh_src/s05.js

~~~js
import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s05: chen nhua bi gat do, chen inox dung yen
const w = W.dung(st, { gio: [[0, "13:00"]], luoi: 1, chen: "ca-hai", chenLat: 1.55, choX: 0.5, choZ: 0.7 });
w.cho.keys([[0, "dung", { x: 0.55, z: 0.7, ry: Math.PI }], [0.8, "cui", { x: 0.2, z: 0.72, ry: Math.PI, walk: true, dur: 0.6 }], [3.2, "dung", { dur: 0.7 }]]);
L.nhan("chén nhựa nhẹ", { gan: w.chenNhua.g, at: 0.25, end: 2.2, dy: -230, dx: -40 });
L.dauX({ gan: w.chenNhua.g, at: 1.85, end: 3.1, dy: -60, size: 120 });
L.nhan("chén nặng", { gan: w.chenInox.g, at: 2.7, phu: "đáy rộng", dy: 150, dx: 70 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "trung", nhin: [0.0, 0.2, 0.85], kc: 0.82, dur: DUR, day: 0.08, huong: -0.1 });
  w.update(t, camera); st.render();
});
~~~

### canh_src/s06.js

~~~js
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
~~~

### canh_src/s07.js

~~~js
import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s07: lap lai khung s01 luc 13:00: luoi, hai chen, cho ngu; hang ba ban chan
const w = W.dung(st, { gio: [[0, "13:00"]], luoi: 1, chen: "ca-hai", choX: 0.5, choZ: 0.05 });
w.cho.keys([[0, "nam", { x: 0.5, z: 0.05 }], [3.6, "ngu", { dur: 0.9 }]]);
L.nhan("lưới che nắng", { gan: [0.3, 1.8, 0.0], at: 1.75, end: 3.4, dy: 230 });
L.nhan("2 chén nước", { gan: [-0.25, 0.1, 0.95], at: 2.5, end: 4.2, dy: -280 });
L.hangChan(3, 3, { x: 540, y: 400, at: 3.9, the: "3 việc", phu: "lưới · chén nặng · xích đủ dài" });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "trung", nhin: [0.35, 0.4, 0.3], kc: 0.78, dur: DUR, day: 0.1 });
  w.update(t, camera); st.render();
});
~~~

### canh_src/s08.js

~~~js
import * as W from "./canh_cho.js";
import * as M from "./may3d.js";
import * as L from "./nhan_vang.js";

// s08: meo (CV.meo) nam duoi luoi luc 13:00, vuon minh, duoi ve van
const w = W.dung(st, { gio: [[0, "13:00"]], luoi: 1, chen: "inox", con: "meo", choX: 0.75, choZ: 0.2 });
w.cho.keys([[0, "nam", { x: 0.75, z: 0.2, ry: 0.4 }], [1.6, "ngoi", { dur: 0.7 }], [2.6, "vuon", { dur: 0.8 }]]);
L.nhan("chỗ mát", { gan: [0.75, 0.05, 0.2], at: 2.15, dy: -330, dx: 30 });
S.run(DUR, (t) => {
  M.goc(camera, t, { kieu: "trung", nhin: [0.5, 0.3, 0.2], kc: 0.62, dur: DUR, day: 0.1, huong: -0.15 });
  w.update(t, camera); st.render();
});
~~~
