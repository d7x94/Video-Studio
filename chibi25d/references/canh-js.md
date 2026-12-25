# Viết canh.js và hình 2.5D

## Viết canh.js

**Cảnh của video**: `DU_AN/tools/canh.js` (mẫu `vi-du/con-cho-cap-vi/canh.js`). `lap.py` dán `cue.js`, `assets/canh2d.js`, `assets/chung.js` rồi file này vào khối SETUP, không cần import. `chung.js` đã khai sẵn `K`, `M = window.MOI`, `META(id)`, `clamp, sm, lerp, f2, keysL, mk, grp` và `Plan(x0, v, moves)` (quỹ đạo đi bộ hay chạy theo tốc độ thật của nhân vật: moves `{t, to|dx|dur, run, k}`, trả `x(t)`, `go(actor)`, `dir(t)`, `moving(t)`, `endT`; chạy bằng `2,3 * tốc độ đi`); canh.js nào tự khai `const K` thì `lap.py` không dán `chung.js` (video cũ chạy như trước). `chay.json` `"debug": true` bật dòng chữ lệch vị trí giữa `Plan` và nhân vật (`dbgTrack(tên, actor, plan)`, `dbgInit()`, `dbgDraw(t)`), chỉ để kiểm, bỏ khi render bản cuối. **Máy quay tự canh khung**: `const F = K.autoCam([{ x: SU.x, w: 130 }, { x: MOM.x, on: (t) => MOM.x(t) < 3350 }], { T: 60, zmin: 0.6, zmax: 0.95 })` rồi `K.camera(C, { F, segs: [[0, 99]], shakes })`; mỗi người đang trong cảnh được giữ cách mép khung `margin` (mặc định 150 đơn vị), người chưa vào cảnh thì đặt `on` để máy không kéo ra xa; `zfix(t)` ép độ phóng cho cảnh cận, `bias(t)` lệch ngang. Dùng `K = CANH2D`: `K.camera` (máy quay tự viết, bám nhân vật, rung), `K.tiles`/`K.placeTiles` (nền cuộn vô hạn), `K.ball` (vật bay có nảy), `K.pop` (chữ bật), `K.dust`/`K.dustVe` (bụi, khói), `K.ui` (sepia hồi tưởng, vạch "tua lại"), `K.dog` (con vật bốn chân). Quy tắc: mọi thứ là hàm thuần của `t` (không `Math.random`, không `Date.now`), hành động nhân vật đặt bằng `C.at(giây, ...)`, máy quay và hiệu ứng đặt trong `window.__POST = (t) => {...}`. Dùng `querySelector` với chuỗi cố định, không dùng template literal có `${}` (`hyperframes check` chặn). **Chữ thành vật thể** (phụ đề, bảng hiệu thành khối rơi xuống, bậc thang): `K.khoi(parent, chữ, w, h, cỡ, màu nền, màu chữ)` vẽ khối bo tròn có chữ (gốc ở giữa cạnh đáy), `K.roi(t, tl, H0)` cho độ cao còn lại của khối rơi chạm đất đúng lúc `tl` (đặt `tl` bằng mốc `CUE` của từ đang đọc, khối bắt đầu rơi trước 0,45 giây; `null` thì ẩn), `K.trongKhung(c, xa, xb, ya, yb)` để tắt chữ khi hộp chữ bị mép khung cắt (`hyperframes check` báo `text_box_overflow`). chibipy chưa có cử chỉ leo: cho nhân vật đi bộ trên trục x bằng `Plan` và dùng `K.yTheo(actor, fn, C)` ép `y` theo hàm thuần `fn(t)` (bậc thang, sóng, ngồi lên khối); máy quay lấy `Plan.x(u)` và cùng `fn` để lên theo, không đọc trạng thái nhân vật (hàm máy quay được lấy mẫu tại nhiều thời điểm). Ví dụ trọn bộ: `vi-du/phu-de-roi-dau/` (hai giọng, 14 cảnh, 60 giây). `canh.js` dùng `Plan` thì không tự khai `const K`, không thì `chung.js` không được dán và `Plan` báo chưa khai báo.

## Hàm `K` (assets/canh2d.js)

| Gọi | Trả về / tác dụng |
|---|---|
| `K.clamp(v,a,b)`, `K.sm(u)`, `K.lerp(a,b,u)`, `K.keysL(ks,t)` | toán nội suy |
| `K.mk(tag,attrs,parent)`, `K.grp(svg,parent,attrs)` | tạo phần tử SVG |
| `ap = K.camera(C,{F,segs,shakes,W,H})`; `ap(t)` | đặt máy quay, trả `{x,y,z,cxb,cx(k)}`; `shakes=[[t0,biên_px,giây]]` |
| `F = K.autoCam(tracks,{y,zmin,zmax,margin,w,smooth,T,zfix,bias})` | `tracks=[{x:(t)=>..,on?,w?}]` |
| `K.tiles(parent,svg,n)`, `K.placeTiles(list,w,x,margin,y)` | nền cuộn |
| `K.nenLop(C,M,{tienCanh,tienCanhTu,kXa,kGan,kTruoc}).ve(c,t)` | phông 4 lớp |
| `K.pop(parent,chữ,cỡ,màu)`, `K.popVe(pops,t)` | chữ bật; `pops=[{t0,t1,el,at:(t)=>({x,y})}]` |
| `K.dust(parent,svg,n)`, `K.dustVe(list,t,{on,pos,pace,life,t0,t1,r0,r1,rise,op})` | bụi, khói |
| `K.ui(C,W,H).ve(t,{hoiTuong,tuaLai,amTu})` | sepia, vạch tua lại |
| `K.dog(M,parent).ve({x,y,scale,dir,mode,jump,carry,t,miengMo})` | con vật bốn chân; `mode`: idle, trot, run, sit |
| `K.khoi(parent,chữ,w,h,cỡ,nền,màu)`, `K.roi(t,tl,H0)` | khối chữ rơi |
| `K.yTheo(actor,fn,C)`, `K.trongKhung(c,xa,xb,ya,yb,W,H)` | ép y; kiểm hộp nằm trong khung |
| `K.ball.them / ve / solveVx` | vật bay có nảy |

## Hình 2.5D

- **Đổ khối nhân vật** (`scripts/chibipy_ve.py`, hằng `KHOI`, mặc định 2): đầu, tay, chân, thân, tóc, giày tô bằng gradient theo hộp bao (đầu và tay là cầu sáng trên-trái, tối dần về đỏ đào, không xám), thêm viền sáng cạnh trái thân, nếp áo, bóng cằm đổ lên ngực, bóng đổ dưới tóc mái, điểm sáng trán và tóc, bóng đổ hai lớp dưới chân (mềm lệch phải, tiếp đất đậm; ngồi và nằm vẫn hạ và tắt cả hai). Không dùng `filter` hay `clipPath`. Muốn hình phẳng: mục "Hình phẳng" bên dưới. Ánh sáng cố định ở trên-trái theo nhân vật, nên nhân vật quay trái thì bóng lật theo.
- **Phông 4 lớp thị sai** (`scripts/kho_ve.py`, `assets/canh2d.js`): `bgXa` (trời, mây, đồi; k=0,2), `bgGiua` (dãy nhà; k=0,5), `bgGan` (cửa hàng, cờ, đèn lồng, vỉa hè; k=0,75), `tienCanh` (cành lá rũ phía trên, đứng trước nhân vật; k=1,35). Lớp xa phủ sương mờ thay vì làm mờ bằng filter. Dùng: `const nen = K.nenLop(C, M, { tienCanh: true, tienCanhTu: 2.5 });` ở đầu `canh.js` (thay cho `K.tiles(C.back, M.bg, 3)`), rồi `nen.ve(c, t)` trong `__POST` (thay cho `K.placeTiles(backTiles, M.bgW, c.cxb, 700)`). `tienCanh: false` tắt tiền cảnh; tiền cảnh mặc định chỉ hiện từ giây 2,5 để không che tiêu đề, và luôn bám mép trên khung (lùi máy thì cành lá nhỏ lại nhưng vẫn rủ từ mép trên). Dải gạch của mỗi lớp nới theo độ phóng nên lùi máy tới z 0,6 (mặc định `zmin` của `K.autoCam`) không hở mép. Phông cũ `M.bg` vẫn có (video cũ chạy như trước).
- **Lớp tùy ý**: `C.lop(k, "xa" | "gan" | "truoc")` tạo thêm nhóm có hệ số thị sai `k` (k < 1 trôi chậm hơn nhân vật, k > 1 trôi nhanh hơn); `K.camera` tự áp dụng cho mọi lớp, và trả `c.cx(k)` là tâm máy quay của lớp đó để dùng với `K.placeTiles`. Mặt đất của lớp `k` ở máy quay mặc định (y 1125, z 1) nằm ở y = 1395 + 165k: đồ gắn đất của lớp gần phải dịch cho khớp (xem `GAN_DY` trong `kho_ve.py`).
- **Đồ vật**: nhà có mặt phải tối, bóng dưới mái; cửa hàng có bóng dưới mái che, lòng tiệm tối, chân tường. Đồ vật khác (quầy, xe buýt, cổng) giữ nguyên hình phẳng.

## Hình phẳng (và dự án chibi2dnew cũ)

- Nhân vật phẳng: đặt `CHIBI25D_KHOI=0` trước lệnh, vd `CHIBI25D_KHOI=0 python3 SKILL/scripts/chay.py DU_AN`. Biến có tác dụng ở bước `ve` (`kho_ve.py`); quên đặt khi chạy lại `ve` thì nhân vật thành 2.5D.
- Phông một lớp: `const nen = K.tiles(C.back, M.bg, 3);` ở đầu `canh.js`, `K.placeTiles(nen, M.bgW, c.cxb, 700);` trong `__POST`, thay cho `K.nenLop` và `nen.ve`. Nhà trong phông vẫn có mặt tối và bóng dưới mái.
- `canh.js` viết cho `chibi2dnew` dùng đúng hai hàm này nên chạy được không cần sửa: tạo dự án bằng `tao_du_an.sh`, chép `scenes.json`, `cue.json`, `chay.json`, `vai-moi.json` và `tools/canh.js` sang.
