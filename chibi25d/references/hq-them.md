# Bộ dựng hq/: phần ít dùng

Đọc đúng mục cần, sau `references/hq.md`. Chữ ký hàm: `python3 SKILL/hq/hq.py api <tên>`.

## Nhạc tự tạo

`python3 SKILL/hq/nhac.py tai` một lần (mẫu nhạc cụ thu âm VSCO 2 CE, CC0, ghim sha256 trong `hq/nhac-cu.json`, khoảng 150 MB). `audio()` trả thêm `moc: {lat: Q(...), dap: Q(...)}`: nhạc đổi màu ở cú lật, mở cả dàn ở lời giải; không khai thì lấy 50% và 82% thời lượng. Tiếng động từ nhạc cụ thật (dùng được cả khi nhạc nền là bài có sẵn): `riser`, `impact`, `lung_linh`, `gay_day`. Chưa tải mẫu thì `mix.py` cảnh báo và quay về nhạc sóng sin cũ.

## Chuyển động phụ, trộn động tác, đèn, hạt, máy bám

Năm thứ dưới đây chỉ chạy khi gọi tới; không gọi thì hình như bản 0.16.0. Tất cả là hàm thuần của `t`. Đo một lần trên máy 4 nhân, video mẫu `hq-dien` 1717 khung: bật `lo_xo` mọi nhân vật và `tre` mọi góc thì lệnh `xuat` in 219 giây so với 187 giây khi tắt.

- **Lò xo** (tóc, đầu trễ và nảy theo thân): viết trạng thái thành hàm của giây rồi bọc lại, `const st = t => ({ t, x: ..., ...DT.nhay(t, 2) }); actor(g, C, A, DT.loXo(st, t, { tu: u.s }))`. `tu` là giây đầu góc (không kéo theo vị trí của góc trước). `manh` chỉnh độ mạnh, `tanso` (Hz, 2.2), `tat` (0.3, nhỏ thì nảy lâu). Tóc `bob long raincoat pigtails pony` mới thấy phần tóc; kiểu khác chỉ thấy đầu. Trong `vN.canh.json`: thêm `"lo_xo": true` vào tùy chọn của nhân vật trong `dien`. Đồ vật riêng cần trễ: `loXoTre(tt => [x(tt), y(tt)], t)` trả độ lệch `[dx, dy]`.
- **Trộn động tác**: `DT.cong(DT.dung(t, A.seed), DT.chi(t, t0))` cộng dồn nghiêng, nhún, co giãn thay vì ghi đè (tay, mặt, chân lấy lớp sau). `DT.chuoi(t, [[0, a], [2.4, b], [3.4, c]], .25)` với `a, b, c` là hàm `t => st`: đổi động tác thì chuyển trong 0,25 giây, không nhảy tay. Động tác không khai `x` thì đứng tại `x` của động tác khai `x` gần nhất trước nó; trong `_dong` thì động tác đầu tiên phải khai `x`.
- **Đèn điểm** (cảnh tối): vẽ cảnh xong gọi `denDiem(g, { toi: '#2b3368', den: [{ x, y, r, col, a }], che: [vatChe(C, X, Z, rộng, cao)] })`, tọa độ màn hình (`proj`). Vẽ lửa, trăng, màn hình, `glow` **sau** lời gọi để không bị làm tối. `denVien(den, x, y)` cho ra tham số `L` của `actor` (viền sáng phía đèn gần nhất). Vật che đổ bóng ra xa đèn; mặt trước của nó vẫn sáng, trừ phần nằm trong bóng của vật gần đèn hơn. Không dùng cùng `anhSang` ban ngày.
- **Hạt**: `veHat(g, t, 'bui'|'la'|'giay'|'tiaLua', { x, y, t0 })`, tọa độ màn hình. `bui`, `giay` nổ một lần tại `t0`; `la`, `tiaLua` phun liên tục từ `t0` đến `den`. `la` cần `t0` sớm hơn góc khoảng 12 giây thì lá đã ở khắp khung (`y` đặt trên mép trên). Ghi đè được mọi khóa của mẫu; hình riêng: `ve(g, co, mau, u)`.
- **Máy bám mượt**: `const C = makeCam(camTre(tt => ({ x: ..., y: -270, z: 1.4 }), t, { tu: u.s, vung: [40, 30] }))`. Máy trễ sau chủ thể, đứng yên khi chủ thể chỉ xê dịch trong `vung`. Trong `vN.canh.json`: `"may": { "co": "theo", "tre": true }`. Chủ thể nhanh (nhảy cao) có thể sát mép khung: xem lại khung ở đỉnh. Đừng đặt tên biến là `may` ở ngoài cùng (trùng hàm vẽ mây).

## Nền shader và hiệu ứng

Tên hàm ở mục này (nhất là `cam tay pha grade tx dua suong tuong`) là tên chung: `vN.js` khai `const` hoặc `let` trùng tên ở ngoài cùng thì trang không nạp (`has already been declared`), dự án viết trước 0.8.0 gặp lỗi này thì đổi tên biến.

`render.js` nạp sẵn `gl.js`, `trai-dat.js`, `them.js`. `gl.js` cần WebGL2 (chạy bằng SwiftShader, không cần GPU). Màu viết `'#rrggbb'`.

- Trời mây: `troiMay(g, t, { c: [đỉnh, giữa, chân], hy, sun: [x, y, r, a], may, mS, mT, sc, sao, id })`. `hy` là chân trời. Đặt `id` thì hai cảnh khác tham số không được trùng `id`.
- Mặt nước, mặt đất, biển mây (theo máy quay `C`): `matNuoc(g, C, t, { y, line, y0, y1, xa, gan, dinh, nang, sunX, sunW })`, `matDat(g, C, t, { kind: 'dat'|'nut'|'co'|'hem'|'bun'|'gach', a, b, d, hz, wet, mua, sc, y0, line })`, `bienMay(g, C, t, { y, mS, mT, hz, sc })`. `matNuoc` và `matDat` có `wet` phản chiếu phần đã vẽ phía trên, nên vẽ trời và cảnh xa trước.
- Vũ trụ: `vuTru(g, t, { a, b, d, x, y, zm })`, `hanhTinh(g, t, kind, x, y, r, { L, tilt, ro })` với `kind` 0 sao Mộc, 1 sao Thổ, 2 Trái Đất, 3 Mặt Trời.
- Mây rời, nét cọ: `dMay(g, x, y, w, seed, { mS, mT })`, `netCo(canvas, r)`; `layer(..., { co: r, a: độ_đục })`.
- Máy quay: `makeCam` có thêm `cz` (tiến máy theo chiều sâu); `cam(o, t, a)` thêm rung tay.
- `them.js`: `tuong(g, C, c, X, Z0, Z1, Y0, Y1) suong(g,y,h,col,a,t) tiaNang(g,x,y,ang,xoe,len,col,a,t) chumDen hatBui(g,t,n,seed) phut(g,x,y,t,at,s) toe(g,x,y,t,at,s) bongNuoc tienCanh(g,C,id,ve) grade(g,tối,sáng,a) phaoHoa(g,x,y,t,at,r,col) damKhoi cayMai dua hoaMai chuT(g,txt,x,y,s,col,o) tx(id,w,h,ve) xepZ nhuom`. Cần chữ ký đầy đủ thì `grep` đúng tên.
- Nhân vật: `nv()` nhận thêm `tailFn` (vẽ đuôi sau chân) và `headFn` (thay hàm vẽ đầu) để làm con vật.
- Tiếng thêm: `amb` `space`; `sfx` `snap gram rocket bip gong trong ket vu fanfare`.

## Lỗi đã gặp ở lô dùng nền shader

- Nhân vật xoay người hoặc nằm: mở rộng `box` trong `actor` (`[x0, y0, x1, y1]`, mặc định `[-340, -720, 340, 60]`), không thì hình bị cắt vuông.
- Nhịp cánh, nhịp chân dùng thời gian của cảnh, không nhân thời gian video với tốc độ thay đổi.
- Chữ viết dần: xem khung cuối, dễ tràn mép giấy.
- Cảnh hành động: xem các khung liên tiếp (`xem vN 12.0,12.1,12.2`); mỗi giây một khung không thấy lỗi cắt, lỗi nháy.
- Bộ đệm trời tự viết: khóa theo khoảng cách tới chân trời, không theo tọa độ tuyệt đối (mỗi khung nướng lại một lần thì tràn RAM).
- Cận cảnh: người đứng cách tâm máy quá `540/z` là bị mép khung cắt; vật đang ôm không được che mặt.

**Bàn tay cận cảnh** (thư viện tạm, chưa chốt): không tự ghép ngón, gọi `veTay(g, ten, { x, y, s, goc, lat, da, canh })`, neo ở cổ tay. `ten`: `xoe` (xòe lòng tay), `mu` (mu bàn tay), `nam` (nắm), `chi` (một ngón), `hai` (hai ngón), `cai` (ngón cái), `kep` (kẹp vật nhỏ), `ngua` (ngửa đỡ vật), `vay` (vẫy), `up` (úp). `s` là số px cho mỗi đơn vị của hình gốc 128x128; `goc` (radian) là hướng từ cổ tay tới ngón, bỏ trống thì giữ hướng của hình; `canh: { mau, tayAo, dai, goc }` vẽ cẳng tay. Đồ vật cầm: `vat(g)` vẽ sau tay, `tren(g)` vẽ trên tay. Hình ngón cố định: đổi dáng bằng cách đổi `ten`, không co duỗi dần được.

## Trang phục lịch sử

- Lên danh sách thứ cần vẽ theo từng thời kỳ, tìm ảnh hiện vật trước, tranh phục dựng sau. Công cụ tìm web không cho thấy ảnh: phải tải ảnh về và mở xem, mới được ghi "đã nhìn ảnh".
- `mau.md` ghi loại bằng chứng của từng đặc điểm: hiện vật cùng thời, hiện vật đời sau, tranh phục dựng, hay tự suy. Thời kỳ không tìm được tư liệu thì nói rõ trong tin giao, không lấy đời sau làm chắc chắn.
- Nguồn đã xem ảnh (2026-12-28), Việt Nam thời Lý, Trần: `https://daivietcophong.com/trang-phuc-va-trang-suc-thoi-ly-tran-qua-tu-lieu-khao-co-hoc/` (khăn bọc tóc, võ sĩ cởi trần đóng khố cầm khiên tròn, giáp Minh Quang, mũ đầu hổ); `https://quocsuquan92.blogspot.com/2016/07/trang-phuc-quan-oi-thoi-tran-trang-bi.html` (blog, tin cậy thấp hơn: tượng đất nung đội mũ đầu thú).
- Lần tìm đó chưa thấy tư liệu ảnh về y phục thời Ngô (thế kỷ 10).
