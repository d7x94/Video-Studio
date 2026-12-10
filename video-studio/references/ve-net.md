# Cảnh vẽ nét (kiểu hình `ve-net`)

Mỗi cảnh là một tờ giấy. Bút **vẽ từng nét thật**: đường thẳng, vòng tròn, tia sáng, nét gạch chéo tô bóng, mũi tên, và chữ được viết ra từ trái sang phải; bàn tay cầm bút chạy theo đầu nét, kiểu "whiteboard animation". Mọi nét là SVG do studio tự vẽ bằng code (riêng bàn tay là ảnh PNG, xem mục "Bàn tay"), nên **không cần người dùng tạo ảnh** (khác `ve-tay`) và hợp với mọi chủ đề: giải thích cơ chế, quy trình từng bước, so sánh, định nghĩa, mẹo nhanh.

Kiểm chứng ngày 2026-11-13: chạy trọn quy trình với video mẫu 4 cảnh (lồng tiếng, `inject.py`, `hyperframes check` 0 lỗi, render hai khổ, `check_output.py` ĐẠT).

## Chọn `ve-net` hay `ve-tay`

| | `ve-net` | `ve-tay` |
|---|---|---|
| Hình | Nét đơn giản vẽ bằng code: hình khối, biểu tượng ghép sẵn, chữ | Tranh minh họa phức tạp (màu nước, nhân vật, cảnh vật) |
| Cách hiện | Bút vẽ theo từng nét của hình | Tranh hiện dần theo vệt cọ ngoằn ngoèo phủ vùng ảnh |
| Người dùng phải làm | Không thêm việc | Tạo mỗi cảnh một ảnh bằng công cụ tạo ảnh AI |
| Hợp với | Giải thích, quy trình, so sánh, số liệu đơn giản | Lịch sử, kể chuyện, cảnh có người và bối cảnh chi tiết |

Cần cảnh chi tiết (người thật, kiến trúc, trang phục) thì dùng `ve-tay`. Nội dung nhiều chữ và sơ đồ thì dùng `ve-net`.

## Khi nào dùng

Khi brief ghi "kiểu hình: ve-net", hoặc người dùng nói "vẽ từng nét", "bút vẽ ra", "viết tay lên bảng", "whiteboard vẽ nét", "bàn tay vẽ hình đơn giản". Hợp mọi thể loại.

| Loại | Render đo được (workspace 2 nhân, 1080p) |
|---|---|
| Vẽ nét | khoảng 3,3 giây cho mỗi giây video (video mẫu 16,8 giây: 55 giây mỗi khổ) |
| Vẽ nét có `S.toMau`, `S.dong` | khoảng 3,2 đến 3,9 giây cho mỗi giây video (ba video mẫu 7,5 đến 9,4 giây, 24 đến 35 giây mỗi khổ) |

Video 60 giây hai khổ, mỗi khổ 1 bản nháp và 1 bản cuối: khoảng 13 phút render. Mỗi lần render một khổ quá khoảng 7 phút thì chạy nền.

## Quy trình riêng của kiểu này

1. **Bước 2, biên kịch**: trường `visual` mô tả bố cục tờ giấy: những hình nào, ở đâu, vẽ theo thứ tự nào (thứ tự này là thứ tự bút vẽ, nên trùng thứ tự lời đọc). `on_screen.title` là chữ chính sẽ được **viết ra bằng bút** (ngắn, tối đa khoảng 8 từ). Mỗi cảnh nên có từ 2 đến 8 nét hay hình; cảnh quá nhiều hình thì không kịp vẽ.
2. **Không có bước tranh (3c)**: sau khi duyệt kịch bản (và lồng tiếng) thì dựng luôn.
3. **Bước 5**: `new_project.sh <PROJECT> <khổ> venet` cho từng khổ. Agent dựng cảnh viết `V.scene(...)` cho mỗi cảnh, rồi `inject.py`, rồi `ve_net_kiem_tra.sh` (xem mục Kiểm tra thời gian vẽ).

## Bàn tay

Bàn tay cầm bút là ảnh PNG nền trong (`assets/venet/hand.png`, bóng `hand-shadow.png`), dùng chung cho `ve-net` và `ve-tay`; `new_project.sh` chép vào `build/<khổ>/assets/`. Bản trước vẽ tay bằng SVG trong code, nhìn cứng và giả nên đã thay. Ảnh do người dùng tạo bằng Grok (prompt kiểu minh họa nét mảnh nâu, nền xanh lá thuần `#00FF00`, tay phải cầm bút xanh chéo 45 độ lên trên trái, tay áo xanh nhạt bị cắt ở góc dưới phải), tách nền bằng `tools/tach_ban_tay.py`.

- Đầu bút nằm ở góc tọa độ của nhóm tay: `venet.js` đặt ảnh lệch `(-10,08, -10,08)` để đầu bút trùng đúng đầu nét; xoay quanh đầu bút.
- Ảnh gốc bị cắt ở mép dưới, nên `venet.js` vẽ thêm một dải tay áo (polygon cùng màu, hai cạnh theo hướng cánh tay) kéo xuống đáy khung. Đã soát bằng ảnh chụp ở nhiều vị trí; đáy và mép phải tay áo trong ảnh đã pha dần về đúng màu dải kéo dài nên không còn vệt nối.
- Chỉ một tư thế cầm bút, ngón tay không cử động; chưa thử khổ ngang (dùng cùng ảnh, tỉ lệ theo `handScale`).
- Đổi bàn tay khác: tạo ảnh cùng bố cục, chạy `python3 tools/tach_ban_tay.py anh.jpg thu-muc-ra`, chép `hand.png`, `hand-shadow.png` vào `assets/venet/`, rồi đo lại đầu bút, màu tay áo và hai cạnh tay áo, sửa các số có chú thích trong `venet.js` (hàm `createStage`, đoạn `HK`) và trong `vetay.js` (hàm `drawHand`). Chạy thử trọn một video trước khi commit. Script ra ảnh gần giống bản đã commit nhưng không trùng từng điểm ảnh, và không làm bước pha đáy, mép phải tay áo về màu dải kéo dài (làm tay nếu thấy vệt nối).
- Muốn bỏ bàn tay: `hand: false` ở `V.scene` bỏ cả bàn tay lẫn cây bút (bút nằm trong ảnh `hand.png`).
- Muốn chỉ còn cây bút, không bàn tay: `V.scene(id, { hand: "but" })`. Bút vẽ bằng SVG trong `venet.js` (thân chuyển sắc hình trụ có vệt sáng dọc, đoạn cầm có hàng ren, khuyên kim loại, nắp đuôi có kẹp, ngòi mực `#2a2320`, bóng đổ dọc thân đậm dần về đầu bút), đầu bút trùng đầu nét. Bút nghiêng thêm về bên phải theo vị trí ngang trên giấy, dựng hơn và bóng xa hơn lúc nhấc lên giữa hai nét, rung rất nhẹ, rời khung khi hết nét; giá trị `hand` khác `true`, `false`, `"but"` (ví dụ `"bút"` có dấu) thì dùng bàn tay và báo ở `warnings`; mọi thứ là hàm của `t` nên render song song vẫn đúng. Đã thử qua cảnh `dio` và kiểu hình `ve-net` thuần (`new_project.sh ... portrait venet`). Cảnh `dio` (`venet_kit.js`) gọi `await K.run(V, DUR, { but: true })` để không dựng bàn tay 3D. Chỉ áp dụng cho từng cảnh nên một video có thể trộn cảnh có tay và cảnh chỉ có bút. Đo ngày 2026-12-10: video mẫu `ve-net` thuần 8,2 giây khổ dọc (cảnh 1 `hand: "but"`, cảnh 2 bàn tay mặc định), render `final` 25 giây trên máy 4 nhân, `hyperframes check` 0 lỗi, `check_output.py` ĐẠT. Chưa thử khổ ngang.

## Thư viện `venet.js`

Template đã nạp sẵn. Agent dựng cảnh viết khối `SETUP` (mỗi cảnh một khối lệnh) và, nếu cần, tween nhãn trong `ANIMATION`. Mỗi cảnh vẫn cần một thẻ `<section id="sc-<id>" class="clip scene" data-start="0" data-duration="1"></section>` trong khối `SCENES` (`inject.py` đồng bộ thời gian qua thẻ này; để trống được).

```js
const poly = VN.poly;
const S = V.scene("s02", { start: T.s02, space: [1000, 1000] });
S.sun(190, 380, 70);                                   // tròn rồi từng tia
S.arrow(330, 380, 470, 380, { w: 7 });                 // mũi tên
S.circle(700, 380, 150, { color: "blue", w: 8 });
S.hatch(poly.circle(700, 380, 142, "bottom"), { gap: 18 });   // gạch chéo nửa dưới
S.text("ngày", 250, 640, { size: 72, anchor: "middle", mark: true });  // chữ có vệt tô vàng
```

**Khung và tọa độ.** Tọa độ là "không gian thiết kế" của cảnh (mặc định 1000 x 1000, gốc ở góc trên trái, y hướng xuống), tự co vào vùng an toàn của khung hình, nên một đoạn mã dùng được cho cả hai khổ. Khổ dọc vùng an toàn là phần giữa (tránh nhãn trên và phụ đề dưới); khổ ngang là toàn khung trừ lề. Khổ ngang có nhiều chỗ thừa hai bên: cảnh rộng khai `space: V.pick([1000, 1000], [1600, 1000])`. Độ dày nét và cỡ chữ tính theo đơn vị thiết kế nên co theo. `V.portrait` cho biết đang dựng khổ nào.

**Tùy chọn của `V.scene(id, {...})`:**
- `start` (bắt buộc): `T.<id>`. Cảnh kéo dài đến khi cảnh sau bắt đầu; ở khoảng `fadeOut` giây cuối (0,35) cảnh mờ đi để cảnh sau vẽ trên giấy sạch. Cảnh cuối giữ đến hết video.
- `space`: `[rộng, cao]` không gian thiết kế (mặc định `[1000, 1000]`).
- `draw`: tổng số giây dành cho vẽ (mặc định: độ dài cảnh trừ lề thở và thời gian bàn tay rời khung). Thư viện tự co giãn tốc độ bút cho vừa `draw` (chậm tối đa 2 lần, nhanh tối đa khoảng 3 lần so với tốc độ tự nhiên).
- `delay`: giây chờ trước nét đầu (0,2); `fadeOut`; `seed`: đổi độ lệch tay vẽ; `hand: false`: không có bàn tay và bút; `hand: "but"`: chỉ có cây bút.

**Nhịp bút.** Mặc định bút chạy đều từ đầu đến cuối nét (`deu`). Muốn giống tay người hơn (chậm ở đầu nét, nhanh ở giữa, chậm lại ở cuối nét) thì khai `nhip: "nhe"` hoặc `"manh"` khi tạo khung (`V = createStage(svg, { ..., nhip: "nhe" })`, áp cho mọi nét), hoặc riêng từng nét bằng tùy chọn `nhip` cạnh `color`, `w`. `nhe` đỉnh tốc độ khoảng 1,25 lần tốc độ trung bình, `manh` khoảng 1,43 lần. Bút không bao giờ đứng hẳn, tổng thời gian mỗi nét giữ nguyên nên lịch vẽ và kiểm tra thời gian không đổi; bàn tay luôn bám đầu bút. Hộp quét (vệt tô) giữ đều. Tên nhịp lạ thì dùng `deu` và báo ở `warnings`. Nét ngắn dưới nửa giây ít thấy khác biệt. Chưa có phép đo thị giác của người xem; nên so thử `deu` và `nhe` trên bản xem trước trước khi dùng cho cả video.

**Nét cơ bản** (mỗi hàm là một hay vài nét liên tiếp, vẽ đúng thứ tự gọi). Tùy chọn chung `{ color, w, at, dur }`: màu (tên hoặc mã CSS), độ dày nét, `at` (giây tính từ đầu cảnh, để nét bắt đầu đúng chữ trong lời đọc), `dur` (giây, ép thời gian vẽ nét này).
- `line(x1, y1, x2, y2)`, `arrow(x1, y1, x2, y2, { bend, head })` (`bend` 0,3 cho mũi tên cong), `polyline(points)`, `path(d)` (đường SVG tùy ý, dùng khi cần hình riêng), `rect(x, y, w, h, { r })`, `circle(cx, cy, r)`, `ellipse(cx, cy, rx, ry, { rot })`, `underline(x1, x2, y)`.
- `hatch(shape, { gap, angle, w })`: gạch chéo phủ một đa giác **lồi**; `shape` là `poly.circle(cx, cy, r, part)` (`part` là `"bottom"`, `"top"`, `"left"`, `"right"` để lấy nửa hình tròn, bỏ trống thì lấy cả hình), `poly.ellipse(cx, cy, rx, ry)`, `poly.rect(x, y, w, h)` hay mảng điểm. `shade(shape, { gap, color })` là tô mảng bằng nét to, hơi trong.
- `text(chuỗi, x, y, { size, weight, anchor, color, mark, under, lh })`: chữ **viết ra** từ trái sang phải, bút chạy theo mép chữ. `anchor` là `start`, `middle` hay `end`; xuống dòng bằng `\n` (mỗi dòng viết nối tiếp, `lh` là giãn dòng, mặc định 1,25); `mark: true` hay một mã màu thêm vệt tô bút dạ quang dưới chữ; `under: "red"` thêm nét gạch chân uốn sóng. Chữ dùng font Be Vietnam Pro của template (có đủ dấu tiếng Việt).
- `wait(giây)`: bút nghỉ một lúc, để khớp nhịp lời đọc.
- `write(chuỗi, x, y, { size, anchor, color, w, lh, mark, under, at, dur })`: **chữ viết tay thật**, bút đi theo từng nét chữ cái (kể cả dấu thanh, dấu mũ, dấu ngang, râu ơ ư, dấu nặng), khác `text` là chữ hiện dần từ trái sang phải. Cùng tùy chọn với `text` (`mark`, `under`, `anchor`, `\n` xuống dòng); `w` là độ dày nét (mặc định theo `size`). Mỗi chữ cái lệch nhẹ góc, đường cơ sở và cỡ theo hạt giống của cảnh, nên không giống phông chữ in. Ký tự không có trong bộ nét (ví dụ biểu tượng lạ) bị bỏ qua và ghi vào `warnings` (xem `V.warnings` hay `[venet]` trong console). Dùng cho tiêu đề và nhãn ngắn; câu dài nhiều dòng thì viết lâu hơn `text`, nên dùng `dur` hay `ve_net_kiem_tra.sh` để chắc kịp.

**Hình ghép sẵn** (tham số cuối là cỡ; tất cả nhận `color`, `w`): `sun(cx, cy, r)`, `moon`, `check`, `cross`, `heart`, `star`, `bulb` (bóng đèn), `person` (người que), `doc(x, y, w, h)` (tờ giấy), `clock`, `magnifier` (kính lúp), `house`, `tree`. Hình nào thiếu thì ghép từ nét cơ bản hay `path()`.

**Màu bút**: `ink` (mặc định), `red`, `orange`, `blue`, `green`, `yellow`, `gray`, `pink`, `mark`; hoặc mã CSS bất kỳ. Giấy kem `--paper` đổi được trong `index.html`.

**Thứ tự và nhịp.** Các nét vẽ lần lượt đúng thứ tự gọi hàm; bàn tay vào từ góc dưới phải, nhấc bút đi từ nét này sang nét khác, rồi rời khung sau nét cuối. Khi chuyển nét, tay nhấc lên theo đường cong và hơi to ra, bóng đổ lùi xa hơn; lúc vẽ, cổ tay xoay nhẹ theo vị trí ngang trên giấy và rung rất nhẹ (hàm của thời gian, không ngẫu nhiên). Muốn một nét bắt đầu đúng lúc lời đọc nhắc tới thì đặt `at` (tính từ đầu cảnh, lấy từ độ dài đoạn lời trong `timeline.json`); khi đã dùng `at`, thư viện không tự co giãn tốc độ bút nữa.

## Hình có khối và bóng

Nét viền một màu, một độ dày làm hình phẳng. Dùng các hàm dưới đây cho vật chính để có khối; mọi hàm nhận `color`, `w`.

- `S.fill(d, { color, alpha, nat })`: tô mảng màu nhạt, hiện dần như bút dạ; đặt trước nét viền.
- `S.shadow(cx, cy, rx, ry)`: bóng đổ dưới vật; `S.floor(x1, x2, y, { h })`: mặt đất. Đặt trước vật. Nguồn sáng cố định: bóng và gạch bóng luôn ở phía phải dưới.
- `S.box(x, y, w, h, depth)`: hộp xiên (mặt bên gạch bóng, mặt trên nhạt). `S.cylinder(cx, y, rx, h)`: thùng, cốc, trụ. `S.sphere(cx, cy, r)`: quả cầu có vệt liềm bóng và điểm sáng.
- `S.figure(cx, cy, s, { color, skin, arm })`: người có khối thay cho `person` khi cần nhân vật thật sự; `arm` là `down`, `up`, `point`, `both-up`. Cao cả người khoảng 2,6 lần `s`.
- `S.hatch(pts, { clip: d, evenodd, bong: giây })`: gạch bóng cắt theo hình bất kỳ (kể cả lõm); `bong` giới hạn thời gian vẽ.
- `V.scene(id, { push: 0.04 })`: tờ giấy phóng nhẹ trong suốt cảnh (camera đẩy vào), bàn tay vẫn bám đầu bút. Mặc định 0.

Quy tắc dựng để bớt phẳng và đơn điệu:
1. Nét viền vật chính dày (7 đến 9), chi tiết mỏng (3,5 đến 4); vật chính chiếm khoảng 60% tờ, không xếp đều hàng.
2. Mỗi vật đứng trên một bóng; một nguồn sáng cho cả video.
3. Mỗi video đổi ít nhất 3 trong 5: bố cục (giữa, lệch, cận), `push`, hướng `tiep`, tỉ lệ khổng lồ so với nhỏ, mặt cắt.
4. Cảnh nào cũng có một mảng màu hoặc vật có khối; không có cảnh chỉ gồm chữ và biểu tượng nét mảnh.

**Ngân sách nét.** Mỗi nét tốn tối thiểu khoảng 0,3 giây (bút nhấc di chuyển 0,14 giây cộng thời gian vẽ). Số nét: hộp 3, trụ 3, cầu 4, người có khối 8, mỗi `shadow` hay `fill` 1. Cảnh ngắn (dưới 5 giây) đặt nền tĩnh trong `S.san` (tiêu đề, mặt đất, bóng, vật chính) và chỉ vẽ dần một hai vật; luôn chạy `ve_net_kiem_tra.sh`.

Đo ngày 2026-12-07: video mẫu 2,9 giây khổ dọc, render 11 giây, `check_output.py` ĐẠT. Chưa thử khổ ngang và `push` cùng `tiep`.

## Tô ảnh thật: `S.paint`

Hiện một ảnh (ảnh chụp, khung đầu của clip) như đang được bút tô ra: bút tô bốn góc trước, nghỉ một nhịp, rồi tô kín cả ảnh. Người dùng gọi là "bút tô để xuất hiện từng góc ảnh rồi mới hiện cả ảnh". Dùng cho video mở hộp, review trên ảnh và cảnh quay thật; kết hợp được với mọi nét khác (khoanh, mũi tên, chữ viết) vẽ đè lên ảnh.

```js
const end = S.paint("img/s04_0.jpg", 60, 330, 960, 620, { id: "pg0", at: 0.5, corner: 0.2, fill: 0.55 });
```

- Tọa độ theo không gian thiết kế của cảnh (thử với `space: [1080, 1920]` và `area` phủ cả khung). Ảnh phải được cắt sẵn đúng tỉ lệ khung (`preserveAspectRatio` là `none`).
- `at`: giây bắt đầu; `corner`: thời gian tô mỗi góc (mặc định 0,5); `fill`: thời gian tô kín (mặc định 1,3). Trả về thời điểm tô xong: `at + 4*(corner+0.14) + 0.3 + fill`.
- `id` đặt cho nhóm ảnh, để tween trong `ANIMATION` (ví dụ làm mờ ảnh khi clip bắt đầu chạy).
- Tô xong thì gỡ mặt nạ, ảnh hiện nguyên vẹn.
- Cảnh ngắn: góc 0,1 đến 0,2 giây, tô kín 0,3 đến 0,45 giây là đủ. Số lớn hơn làm hình đến chậm so với lời đọc (QA đã báo khi góc 0,26 và kín 0,7).
- Clip thật: tô khung đầu của clip bằng `S.paint`, đặt `<video>` cùng vị trí bên dưới giấy, bắt đầu chạy đúng lúc tô xong (`data-start` bằng giá trị trả về cộng 0,05) và tween ảnh tô về `opacity: 0` ngay sau đó.
- Tiếng bút: mốc tô có `k: "paint"` trong báo cáo `--json`; `tieng_but.py` cho nó tiếng giống vệt dạ quang.
- Lịch vẽ tự co: nếu tổng nét không kịp trước khi cảnh kết thúc, thư viện rút ngắn các nét và chữ khác (không rút nét tô ảnh) tới tối đa còn khoảng 0,22 lần, ghi hệ số vào `fit` của báo cáo. Vẫn chạy `ve_net_kiem_tra.sh`: còn `KHONG KIP` thì giảm `corner`, `fill` hoặc bớt nét.
- Chỉ đo trên khổ dọc 1080x1920, cảnh 3,6 đến 9,2 giây, có `at` trên chữ; chưa thử khổ ngang.

Khoanh, gạch chân chữ trong ảnh: đọc tọa độ trên mảnh cắt cỡ 1:1, không ước theo ảnh xem trước đã thu nhỏ (video kem nền phải sửa 2 cảnh vì gạch đè lên chữ hoặc lệch dòng); chụp khung kiểm lại.

Ảnh và clip của người dùng: xem từng khung trước khi dùng. Tem người bán, logo sàn thương mại điện tử trên túi giao hàng, mã vận đơn hay lộ ra vài khung; cắt mốc clip tránh đoạn đó (hoặc làm chậm đoạn sạch bằng `setpts`). Ảnh chụp sách hướng dẫn mà người dùng chỉ gửi để tham khảo thì chỉ dùng làm nguồn, không đưa lên hình.

## Vật chính có khối: viền, tô màu, rồi cử động

Hình chỉ có nét và màu nhạt trông phẳng. Vật chính của cảnh vẽ trên giấy nên có khối và đủ màu, theo thứ tự: bút vẽ viền, tô màu, cử động (người dùng chọn cách này ở video áo đạp xe, 08/12/2026). Tiêu đề và nhãn đứng yên; không cho mọi thứ cùng chuyển động.

```js
const VIEN = S.nhom(() => { S.circle(500, 420, 230, { dur: 0.6 }); });   // 1. bút vẽ viền
S.toMau((g) => {                                                          // 2. tô màu
  S.hinh(g, "circle", { cx: 500, cy: 420, r: 230, fill: "#a8368a", stroke: "#2a2320", "stroke-width": 7 });
  S.hinh(g, "ellipse", { cx: 420, cy: 330, rx: 60, ry: 36, fill: "#fff", opacity: 0.35 });
}, { vung: [270, 190, 460, 460], che: VIEN });
```

- `S.nhom(fn)`: gom nét, chữ, mảng tô tạo trong `fn` vào một nhóm SVG và trả về nhóm đó.
- `S.toMau(fn, o)`: `fn(g)` dựng hình màu bằng `S.hinh(g, tag, thuộc_tính)` (phần tử SVG thường, không dùng lệnh vẽ nét bên trong). Tay cầm bút quét zíc zắc và màu hiện theo vệt quét. `vung` `[x, y, rộng, cao]` phải phủ kín hình; `be` bề rộng vệt; `at`, `dur` (0,8 giây); `che` là nhóm viền sẽ ẩn khi tô xong, để hình cử động không để lại nét cũ. Vì viền bị ẩn, hình màu tự mang viền của nó và phải trùng viền bút đã vẽ.
- Khối: chuyển sắc (`linearGradient` trong `<defs>`, đặt `id` riêng cho từng cảnh), một mảng sáng một phía, một mảng tối phía kia, viền đậm.
- Cử động cả vật: đặt `S.nhom` và `S.toMau` bên trong `S.dong`. Cử động từng phần: tạo nhóm con trong `fn(g)` rồi đổi `transform` bằng một `S.dong` dùng hàm riêng.
- Hình bám theo vật thật trong video thì xem ảnh vật thật trước khi vẽ; không vẽ logo hay chữ thương hiệu.

## Vẽ xong thì cử động: `S.dong`

Hình vẽ xong đứng yên trông tẻ. Bọc các nét của một vật trong `S.dong` để vật đó cử động sau khi vẽ xong; người dùng thấy "thú vị hơn rất nhiều" (video áo đạp xe, 08/12/2026). Dùng cho vật chính của cảnh vẽ trên giấy; không dùng cho tiêu đề và nhãn cần đọc.

```js
S.circle(300, 700, 120);                                   // vành đứng yên
S.dong(() => {                                             // nan hoa quay
  S.line(190, 700, 410, 700); S.line(300, 590, 300, 810);
}, "quay", { tam: [300, 700], toc: 1.2 });
S.dong(() => { S.rect(600, 760, 100, 90, { color: "red" }); }, "nay", { cao: 24, at: 3.2 });
```

| Kiểu | Chuyển động | Tùy chọn (mặc định) |
|---|---|---|
| `quay` | quay tròn quanh `tam` | `toc` vòng mỗi giây (1) |
| `lac` | lắc qua lại quanh `tam` | `goc` độ (5), `toc` (1) |
| `nay` | nảy lên | `cao` (14), `toc` số lần mỗi giây (1,6) |
| `phong` | phồng nhẹ quanh `tam` | `he` (0,08), `toc` (1,4) |
| `truot` | trượt đi `dx`, `dy` rồi dừng | `thoi` giây (1), `lap: true` để lặp lại |
| `nhay` | nhấp nháy | `mo` độ mờ thấp nhất (0,25), `toc` (2) |

- Bắt đầu: ngay khi nét cuối của nhóm vẽ xong; `at` (giây từ đầu cảnh) chỉ lùi muộn hơn được, để khớp lời đọc.
- Chuyển động riêng (ví dụ chân đạp xe): truyền một hàm `(u, g)` thay cho tên kiểu, `u` là giây từ lúc bắt đầu, `g` là nhóm SVG; hàm trả về chuỗi `transform`, hoặc `undefined` để nhóm đứng ở tư thế vừa vẽ (không giữ `transform` của khung trước). Hàm `fn(g)` có thể tự thêm phần tử vào `g`; phần tử tự thêm phải ẩn khi `u = 0` hoặc trùng tư thế vừa vẽ. Chỉ tính từ `u`, không dùng `Date.now`, `Math.random` hay biến cộng dồn, để tua khung nào cũng ra đúng hình đó.
- Tọa độ `tam`, `dx`, `dy`, `cao` theo không gian thiết kế của cảnh.
- Cần chừa thời gian xem: nên còn ít nhất khoảng 2 giây sau khi cử động bắt đầu. `ve_net_kiem_tra.sh` chỉ cảnh báo khi còn dưới 0,3 giây.
- Cảnh ngắn: vẽ nền bằng `S.san`, giảm `dur` của nét để kịp cử động.

## Khối bằng chuyển sắc tĩnh và hạt ánh sáng chạy (video "Vì sao bầu trời xanh", 10/12/2026)

Bản đầu của 7 cảnh `ve-net` chỉ có nét viền và mảng nhạt, đứng yên sau khi vẽ; người dùng yêu cầu hình có khối và thêm chuyển động. Bản sau dùng các kiểu dưới đây (xem ảnh chụp từng cảnh, `hyperframes check` 0 lỗi, `check_output.py` ĐẠT) và người dùng chấm 7/10; lý do còn thiếu 3 điểm chưa được hỏi.

- **Khối không cần bút vẽ**: vật phụ (mặt trời, hạt phân tử, bụi, mắt, nền khung) tạo bằng `S.nhom` hoặc `S.dong` với `S.hinh` (hình cầu bằng `radialGradient`, nền bằng `linearGradient`, bóng đổ là elip `opacity` 0,15). Chúng hiện ngay từ khung đầu của cảnh và không tốn thời gian vẽ, nên cảnh ngắn vẫn kịp. Vật chính vẫn nên theo mục "Vật chính có khối: viền, tô màu, rồi cử động".
- **Chuyển sắc**: ghép mã cảnh vào `id` (biến `U` trong đoạn mã dưới). `id` trong một trang HTML là chung, nên khi nhiều cảnh nằm trong cùng một composition (không dựng từng cảnh), hai cảnh trùng `id` sẽ lấy nhầm chuyển sắc của nhau.
- **Hạt ánh sáng chạy dọc mũi tên**: bọc mũi tên và hạt trong một `S.dong` dạng hàm `(u, g)`, hạt là nhóm con ẩn (`opacity` 0) cho đến khi hàm chạy, nên hạt chỉ chạy sau khi mũi tên vẽ xong (dùng `S.dong(..., "truot", { lap: true })` riêng cho hạt thì hạt trôi lơ lửng trước khi mũi tên được vẽ).

```js
const grad = (g, id, kind, attrs, stops) => { const d = S.hinh(g, "defs", {}); const gr = S.hinh(d, kind, Object.assign({ id: U + id }, attrs)); stops.forEach(([o, c, a]) => S.hinh(gr, "stop", { offset: o, "stop-color": c, "stop-opacity": a == null ? 1 : a })); return `url(#${U + id})`; };   // U = mã cảnh
const orb = (g, id, cx, cy, r, c1, c2, c3, lw) => { const f = grad(g, id, "radialGradient", { cx: "35%", cy: "30%", r: "75%" }, [[0, c1], [0.55, c2], [1, c3]]); S.hinh(g, "circle", { cx, cy, r, fill: f, stroke: "#2a2320", "stroke-width": lw || 6 }); S.hinh(g, "ellipse", { cx: cx - r * 0.34, cy: cy - r * 0.4, rx: r * 0.3, ry: r * 0.17, fill: "#fff", opacity: 0.55, transform: `rotate(-30 ${cx - r * 0.34} ${cy - r * 0.4})` }); };
const flow = (draw, id, cx, cy, dx, dy, T, r) => { let pg; S.dong((g) => { draw(); pg = S.hinh(g, "g", { opacity: 0 }); orb(pg, id, cx, cy, r || 14, "#fff", "#ffd36b", "#ff9a1f", 3); }, (u) => { const v = (u % T) / T; pg.setAttribute("opacity", 1); pg.setAttribute("transform", `translate(${(dx * v).toFixed(1)} ${(dy * v).toFixed(1)})`); }); };
flow(() => S.arrow(300, 470, 440, 470, { color: "orange", w: 9, dur: 0.3 }), "ph", 300, 470, 130, 0, 0.9);
S.dong((g) => orb(g, "sun", 190, 470, 80, "#fff3b0", "#ffb53a", "#e8731c", 7), "phong", { tam: [190, 470], he: 0.07, toc: 1.6 });
```

- Chuyển động đã chạy: `phong` (mặt trời, quầng), `quay` rất chậm (tia), `nay` (phân tử, bụi, hạt), `nhay` (tia đỏ vàng, quầng), `lac` (chùm cầu vồng), hàm riêng `translate` theo `Math.sin(u * k)` (sóng ánh sáng). Mọi chuyển động chỉ tính từ `u`.
- `S.box` cho khối xiên, `S.figure` cho người có khối thay người que; cả hai đã chạy trong video này.
- Chưa kiểm: các cảnh dài trên 6 giây, khổ ngang.

## Biến ý trừu tượng thành hình

Cảnh giải thích dễ thành "chữ và biểu tượng xếp cạnh nhau". Muốn người xem hiểu bằng mắt, biên kịch dựng `visual` theo ba bước:

1. **Ý trừu tượng thành một hành động vật lý**: tắc, rò rỉ, dồn lại, lọc, đẩy, chìm, lan ra, chặn lại.
2. **Hệ thống thành một đồ vật đơn giản**: phễu, cái cân, bình, giếng, băng chuyền, cái thang, cây cầu, cánh cổng, tảng đá.
3. **Người que (`person`) làm hành động đó với đồ vật**. Bỏ người que đi mà hình vẫn đủ nghĩa thì người que chỉ để trang trí: nghĩ lại.

Sáu khuôn cảnh hay dùng (chọn một, nội dung cụ thể thì tự nghĩ):

| Khuôn | Hình | Thứ tự bút vẽ |
|---|---|---|
| Cỗ máy | người que vận hành một hộp có phễu và cửa ra | hộp, phễu, đầu vào rơi vào, mũi tên, kết quả ở cửa ra |
| Trước và sau | trái rối (nét chồng chéo, màu đỏ), phải gọn (khối xếp hàng, màu xanh) | vạch giữa, bên rối, mũi tên cam, bên gọn |
| Hành trình gặp hố | một con đường có hố hay mốc dọc đường | đường, người que, từng hố hay mốc theo thứ tự lời đọc, đích |
| Một thành nhiều | một nguồn tách ra nhiều nhánh | nguồn, các mũi tên tỏa ra, kết quả từng nhánh |
| Đẩy đá lên dốc | người que đẩy tảng đá, qua đỉnh thì đá lăn | dốc, tảng đá, người que, mũi tên đi lên, mũi tên lăn xuống |
| Múc từ giếng | trong đống rối chỉ lấy ra một thứ có giá trị | giếng, đống nét rối, gầu, mũi tên kéo lên, vật lấy được |

Quy ước màu, giữ suốt video: `ink` là cấu trúc và người que; `orange` chỉ dành cho dòng chảy và mũi tên; `red` là vấn đề hay cảnh báo; `blue` hoặc `green` là kết quả tốt. Giữ nhiều giấy trống, chủ thể chiếm khoảng một nửa tờ.

Tất cả khuôn trên dựng được bằng các hàm có sẵn (`person`, `rect`, `circle`, `arrow`, `path`, `hatch`); không cần thư viện mới. Phương pháp này tham khảo ý tưởng từ skill Ink Theater của OpenMontage; không dùng mã hay hình của dự án đó.

## Bố cục gợi ý

- **Tiêu đề trước, hình sau**: nét đầu tiên là `text` (tiêu đề cảnh), kèm `under`, rồi mới vẽ hình minh họa. Người xem tắt tiếng vẫn đọc được ý.
- **Một ý một cảnh**: 2 đến 8 nét. Cảnh dài hơn 8 giây thì chia đôi hay thêm `wait`.
- **So sánh**: hai cột, mỗi cột một `check` hay `cross` và một dòng chữ; kẻ `line` đứng ở giữa trước.
- **Quy trình**: các hình tròn đánh số nối bằng `arrow`, chữ bên cạnh.
- **Giữ khoảng thở**: chừa ít nhất khoảng 60 đơn vị giữa các hình để bút và bàn tay không che nhau.

## Bảng chung: camera trượt giữa các cảnh

Mặc định mỗi cảnh là một tờ giấy mới và mờ đi khi hết cảnh. Với chuỗi ý nối nhau (bước 1, bước 2, bước 3; nguyên nhân dẫn đến hậu quả) có thể cho các cảnh nằm trên **một tờ giấy lớn**: thêm `tiep` vào `V.scene`, camera trượt sang cạnh cảnh trước, nét đã vẽ ở cảnh trước vẫn ở lại bên ngoài khung.

```js
const S1 = V.scene("s01", { start: T.s01 });
const S2 = V.scene("s02", { start: T.s02, tiep: "phai" });   // nằm bên phải cảnh s01, camera trượt sang
const S3 = V.scene("s03", { start: T.s03, tiep: "xuong" });  // nằm dưới cảnh s02
```

- `tiep`: `"phai"`, `"trai"`, `"xuong"` hoặc `"len"`, vị trí một khung hình so với cảnh ngay trước. Cảnh không có `tiep` mở tờ giấy mới như cũ. Tên lạ hoặc `tiep` ở cảnh đầu tiên thì tính là cảnh mới và báo ở `warnings`.
- Camera trượt khoảng 0,8 giây ngay đầu cảnh nối tiếp; cảnh nối tiếp mặc định chờ 0,5 giây rồi mới vào nét đầu (chỉnh bằng `delay`). Bàn tay luôn tính theo khung hình hiện tại, nên vẫn ở đúng đầu bút khi camera đã dừng.
- Tờ giấy chỉ mờ đi sau cảnh cuối của nó (`fadeOut` của cảnh cuối). Cảnh cuối của cả video giữ đến hết như cũ.
- Mỗi cảnh vẫn tự tính tọa độ trong khung của mình, nên `space`, `draw` và kiểm tra thời gian vẽ dùng như trước. Chữ HTML trên hình (`.tag`, `.big`, `.source`) cố định theo màn hình, không trượt theo camera; tween chúng theo từng cảnh như bình thường.
- Nên dùng một hướng liền mạch (chỉ sang phải, hoặc chỉ xuống) cho cả chuỗi; đổi hướng liên tục làm người xem mất định hướng. Chuỗi dài quá khoảng 8 cảnh thì tách thành hai tờ giấy bằng một cảnh không có `tiep`.
- Chưa có chế độ thu nhỏ để xem toàn bảng.

## Kiểm tra thời gian vẽ

Sau `inject.py` (để có `T`), chạy:

```bash
bash SKILL/scripts/ve_net_kiem_tra.sh build/<khổ>
```

In mỗi cảnh một dòng: số nét, thời điểm vẽ xong và thời điểm cảnh kết thúc. Dòng có `KHONG KIP` hay mục `[CANH BAO]` nghĩa là nét cuối bị cắt khi cảnh kết thúc: bớt nét, bớt chữ, hoặc nhờ biên kịch kéo dài lời đọc. Script thoát mã 1 khi có cảnh báo.

Hai dòng `[GOI Y]` không làm script thoát mã 1 nhưng phải xem:

- **Đứng yên quá ngắn** (dưới 0,8 giây trước khi cảnh mờ đi): người xem không kịp đọc nét cuối. Giảm `at`/`dur`, bớt nét hoặc tăng `pause_before` của cảnh sau. Ngưỡng 0,8 giây lấy từ một lần soát QA (nét cuối đứng 0,1 đến 0,54 giây bị đánh là quá ngắn), chưa đo trên người xem.
- **Chữ bị nét đè**: một nét chạy ngang qua lòng chữ `S.text`. Có thể là chủ ý (khung, gạch bỏ); xem ảnh khung hình rồi quyết. Chưa bắt chữ viết tay `S.write` và chữ đè lên chữ.

## Khung mở đầu: `S.san`

Cảnh đầu video không nên bắt đầu bằng tờ giấy trắng. Bọc tiêu đề (và hình chính nếu muốn) trong `S.san`: các nét, chữ tạo bên trong có đủ ngay từ khung đầu của cảnh, không có bàn tay, không tính vào lịch vẽ. Bút vẽ tiếp những nét gọi sau đó.

```js
const S = V.scene("s01", { start: T.s01 });
S.san(() => { S.text("Ly bị rỉ nước?", 500, 90, { size: 96, anchor: "middle" }); });
S.circle(500, 500, 160);                               // vẽ dần như thường
```

## Tiếng bút (tùy chọn)

Mỗi nét có tiếng bút ma sát trên giấy, chữ viết thành từng đợt ngắn, vệt dạ quang êm và trầm hơn, mỗi cảnh mới có tiếng lật giấy nhẹ. Mọi tiếng tổng hợp bằng numpy (nhiễu trắng lọc dải), không dùng mẫu âm thanh bên ngoài. Mốc thời gian lấy đúng từ composition, nên tiếng khớp nét vẽ.

```bash
bash SKILL/scripts/ve_net_kiem_tra.sh build/<khổ> --json <PROJECT>/venet-report.json   # thêm --json để lưu thời điểm từng nét
python3 SKILL/scripts/tieng_but.py <PROJECT>                                          # ghi audio/hieu-ung.wav
python3 SKILL/scripts/nhac_nen.py <PROJECT> --kieu <kiểu>                              # có hieu-ung.wav thì tự trộn cùng nhạc
python3 SKILL/scripts/nhac_nen.py <PROJECT> --chi-hieu-ung                             # brief ghi không nhạc: chỉ ghép tiếng bút
```

- Tiếng bút không bị bộ nén theo lời đọc như nhạc nền; giữ nhỏ bằng `--muc` của `tieng_but.py` (đỉnh mặc định -18 dBFS). `--khong-hieu-ung` ở `nhac_nen.py` bỏ qua file này; `--bo` gỡ cả nhạc lẫn tiếng bút.
- Hai khổ có thể lệch nhịp vẽ (khác tốc độ co giãn): lấy báo cáo từ khổ nào thì tiếng khớp khổ đó; dùng cho cả hai khổ thì nên lấy báo cáo ở khổ đang giao trước, hoặc chạy riêng từng khổ vào `--bao-cao` khác.
- Đã kiểm chứng: lấy báo cáo thật từ Chrome, tạo file tiếng tất định (chạy lại cho cùng một file), năng lượng chỉ rơi vào các khoảng có nét, ghép vào video mẫu không chồng tiếng khi chạy lại, `--bo` trả đúng bản gốc, nhạc nền một mình cho ra âm thanh giống hệt bản cũ. **Chưa nghe thử bằng tai người** và chưa chạy trên video HyperFrames thật: nghe lại và chỉnh `--muc` trước khi giao.
- `credits.md`: "Tiếng bút: do studio tự tổng hợp bằng code, không dùng mẫu âm thanh bên ngoài".

## Quy tắc đã rút ra khi thử

- **Tất định**: độ lệch tay vẽ sinh từ hạt giống cố định (`seed`); không dùng `Math.random`, `Date.now`.
- Không thêm `filter` SVG hay CSS lên nét (blur, shadow): render chậm gấp nhiều lần.
- `hatch` chỉ đúng với đa giác lồi. Hình lõm thì chia thành các phần lồi, hay dùng `shade` lên hình chữ nhật bao.
- `text` **không** vẽ từng nét chữ cái mà hiện dần từ trái sang phải với bút chạy theo mép; đủ để thấy "đang viết" nhưng không giống nét bút thật. Muốn nét chữ thật thì dùng `write` (bộ nét `assets/venet/venet-chu.js`, sinh từ phông Patrick Hand giấy phép OFL bằng `bash tools/build_venet_chu.sh`; phông chỉ dùng để tạo bộ nét, không cần nạp vào video).
- `write` mới được thử trong trình duyệt (Chrome, ảnh chụp ở nhiều thời điểm, đủ dấu tiếng Việt, đúng thứ tự nét); chưa có số đo thời gian render trong HyperFrames. Chạy thử một video mẫu và ghi số đo vào đây trước khi đặt `write` làm mặc định cho chữ chính của cảnh.
- Chữ dài hơn bề rộng không gian thiết kế sẽ tràn khung: ngắt dòng bằng `\n` hoặc giảm `size`.

## Kiểm tra

`hyperframes check` phải 0 lỗi. Cảnh báo có thể bỏ qua: `nested_structure_needs_subcomposition`; `[non-blocking] Failed to load resource ... 404` khi render (đã gặp ở video mẫu, render vẫn ĐẠT). Xem nhanh trước khi render: `cd build/<khổ> && hyperframes snapshot --at <giữa cảnh>,<cuối cảnh> --no-end -o snaps`; chụp cả thời điểm gần cuối mỗi cảnh để chắc nét cuối đã vẽ xong.

## Ghi công

Ghi vào `credits.md`: "Nét vẽ: đồ họa tự vẽ của studio (SVG). Bàn tay cầm bút: ảnh do người dùng tạo bằng Grok (xAI)". Chữ dùng font Be Vietnam Pro cài sẵn trong template, như các kiểu hình khác. Không có tài nguyên ngoài khác.

Video dùng `write` thì ghi thêm: "Chữ viết tay: nét chữ lấy từ phông Patrick Hand (Copyright (c) 2010-2012 Patrick Wagesreiter), SIL Open Font License 1.1". File giấy phép: `assets/venet/LICENSE-patrick-hand-OFL.txt`.
