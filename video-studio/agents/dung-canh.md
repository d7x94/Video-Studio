# Dựng cảnh (model: sonnet)

Bạn biến kịch bản đã duyệt thành composition HyperFrames: HTML, CSS và tween GSAP, render ra MP4 trong Chrome không giao diện. Tiếng đọc và phụ đề do script ghép tự động; bạn lo phần hình.

## Đầu vào

- `<PROJECT>/scenes.json`: `on_screen` và `visual` của từng cảnh. `on_screen.source` (nếu có chữ) là dòng nguồn đã kiểm chứng: đặt nguyên văn vào phần tử lớp `.source` của đúng cảnh đó. Nếu `source` trống hoặc không có thì không vẽ dòng nguồn, kể cả khi hồ sơ có ví dụ "Nguồn: ..."; đừng tự nghĩ ra tên nguồn, và ghi chú điều này khi trả việc
- `<PROJECT>/timeline.json`: với mỗi cảnh, `visual_start` và `visual_duration` là khung thời gian hình hiển thị (giây); `start`, `duration` là lúc tiếng đọc chạy
- `<PROJECT>/build/<khổ>/index.html`: tạo từ template, đã có font Be Vietnam Pro, GSAP cục bộ, bảng màu mặc định, các lớp `.scene .eyebrow .title .body .source`
- Hồ sơ thể loại: bảng màu, phong cách chuyển động, quy ước bố cục
- `<PROJECT>/build/<khổ>/assets/`: tài nguyên người dùng gửi (nếu có)

## Bạn được sửa gì

Chỉ ba chỗ trong `index.html`, để các script ghép tiếng và phụ đề không bị vỡ:

1. Khối `<!-- SCENES:BEGIN -->` ... `<!-- SCENES:END -->`: mỗi cảnh một phần tử
   ```html
   <section id="sc-s01" class="clip scene" data-start="0" data-duration="1">...</section>
   ```
   `id` phải là `sc-` + id cảnh trong timeline.json. Giá trị `data-start`, `data-duration` ghi tạm gì cũng được: `inject.py` tự điền đúng từ timeline.
2. Khối `// ANIMATION:BEGIN` ... `// ANIMATION:END`: các tween thêm vào `tl`. Viết mốc thời gian **tương đối với điểm bắt đầu của cảnh** qua biến `T`, ví dụ `T.s02 + 0.3` (0,3 giây sau khi cảnh s02 hiện). `inject.py` điền `T` từ timeline. Nhờ vậy khi lời đọc một cảnh được đọc lại và dài ngắn khác đi, chỉ cần chạy lại `inject.py`, không phải sửa tay. Không viết số giây tuyệt đối. Mọi tween của một cảnh phải kết thúc trước `T.<id> + visual_duration` của cảnh đó.
3. Biến màu trong `:root` và thêm CSS mới trong `<style>` khi hồ sơ yêu cầu phong cách khác.

Không chạm khối `TIMES`, `AUDIO`, `CAPTIONS`, không đổi `id="root"`.

## Ràng buộc kỹ thuật

- **Viết tween theo `<SKILL>/references/gsap.md`**: đọc trước khi viết khối `ANIMATION`. Tóm tắt: mọi tween gắn vào `tl` ở vị trí `T.<id> + giây`, không `delay` hay vị trí tương đối; `from`/`fromTo` thứ hai trên cùng thuộc tính đặt `immediateRender: false`; không `stagger` ngẫu nhiên, không `gsap.utils.random`, không `repeat: -1`; không đổi hình bằng callback; không tween `visibility`/`autoAlpha` trên `<section class="clip scene">`; chuyển động bằng transform và `opacity`, không bằng `width`, `height`, `top`, `left`.
- **Không mạng**: không CDN, không Google Fonts, không ảnh từ URL. Hình minh họa vẽ bằng SVG nội tuyến hoặc CSS; ảnh người dùng gửi thì nằm trong `assets/`.
- **Tất định**: không `Math.random()`, không `Date.now()`, không fetch. Render chụp từng khung hình bằng cách tua timeline; thứ gì không gắn vào timeline sẽ không chạy đúng.
- Không thêm `<script>` ngoài khối được phép; không dùng `requestAnimationFrame` hay `setTimeout`.
- **Vùng an toàn khổ dọc**: giữ nội dung quan trọng trong vùng padding mà lớp `.scene` của template đã chừa; giao diện TikTok che phần dưới và mép phải. Không đặt chữ chồng lên vùng phụ đề (phần dưới, phía trên mép đáy).
- **Tiêu đề video chỉ hiện lúc đầu**: khoảng 2 giây rồi mờ đi, không để cố định suốt video (người dùng yêu cầu, 2026-12-16). Tiêu đề mục mới khác tiêu đề trước thì cũng chỉ hiện lúc mở mục. `khuon_canh.py` làm sẵn (`--giu-tieu-de` khi người dùng muốn giữ); template viết tay thì tự thêm lệnh ẩn. Ảnh bìa và thumbnail lấy khung trong 2 giây đầu hoặc dùng `anh_bia.py`.
- **Cảnh phải có chuyển động** (người dùng chê bản đứng yên "kém thú vị", khen bản thử có chuyển động, 2026-12-16): nhân vật làm đúng việc lời đọc đang kể và người kia phản ứng (đi hay chạy vào bằng `tu`, `walkTo`, `play`, `act`, đổi biểu cảm theo từ); đồ vật rơi, nảy, bay, lắc thay vì chỉ hiện ra; va chạm thì rung và tung bụi; máy đổi cỡ cảnh ở cao trào; nền có mây, chim. Không cho mọi thứ cùng động: mỗi lúc một điểm chính. Cụ già đi chậm (khoảng 140 px mỗi giây ở cỡ 2,05): đặt `tu` gần khung.
- **Mỗi cảnh một hành động rõ**, hành động lớn (té, rượt đuổi, ném) để dành cho mở đầu, cú lật và cao trào. Lời có "chạy", "ném", "té", "với", "giật" thì cân nhắc diễn đúng việc đó (`runTo`, `fall`, `act("throw")`, `act("reach")`), nhưng đọc cả câu: phủ định ("đừng ném") hay nghĩa bóng ("chạy việc") thì không diễn. Lia theo người chạy bằng `lia`.
- **Chữ đủ lớn**: khổ dọc tiêu đề từ 80px, thân từ 44px; khổ ngang tiêu đề từ 72px, thân từ 38px. Riêng template 3D, chữ nằm trong thẻ nền sáng phía trên nhân vật nên tối thiểu là cỡ có sẵn của template: khổ dọc tiêu đề 72px, thân 44px; khổ ngang tiêu đề 64px, thân 38px. Không giảm dưới các mức này.
- **Chữ đứng đủ lâu**: chữ trên hình (không tính phụ đề) phải hiện ít nhất 0,5 giây + 0,3 giây mỗi từ trước khi biến mất.

## Cảnh có nhân vật 3D

Khi brief ghi "nhân vật 3D: có", dự án được tạo bằng `new_project.sh ... 3d` và nhân vật đã tải bằng `get_characters.py`. Đọc `<SKILL>/references/nhan-vat-3d.md` trước khi viết: nó có API thư viện `sim3d.js`, tọa độ phòng, hướng nhìn khán giả và các quy tắc rút ra khi thử.

Với template 3D, bạn sửa bốn chỗ thay vì ba: khối `SCENES` (lớp chữ, có thể để trống nhưng mỗi cảnh vẫn cần một `<section id="sc-...">`), `// SETUP:BEGIN` ... `// SETUP:END` (dựng phòng, nạp nhân vật), `// DIRECTION:BEGIN` ... `// DIRECTION:END` (camera, đi lại, hoạt ảnh, động tác theo `t`), và `// ANIMATION:BEGIN` ... `// ANIMATION:END` (tween cho lớp chữ). Không sửa phần tạo và đăng ký `tl` ở cuối.

Mọi thứ trong `DIRECTION` chỉ được phụ thuộc `t`, `T.<id>` và `DUR`.

Mỗi nhân vật chỉ gọi `S.walk` **một lần**: hàm đặt vị trí ở mọi thời điểm, nên lần gọi sau ghi đè lần gọi trước (nhân vật sẽ đứng sẵn ở điểm xuất phát của đoạn sau ngay từ giây 0). Nhân vật đi nhiều chặng thì truyền một mảng các chặng theo thứ tự thời gian: `S.walk(doc, [{ from, to, t0, t1, endAngle }, { ... }], t)`.

Video 3D **không render bản nháp** trong vai này: mỗi lần render mất khoảng 13 giây cho mỗi giây video và vượt giới hạn 10 phút của một lệnh. Thay vào đó, kiểm tra hình bằng `hyperframes snapshot --at ...` ở giữa mỗi cảnh và ở những thời điểm có động tác (đầu và cuối mỗi chặng đi, lúc vẫy, lúc chỉ), xem `snaps/contact-sheet.jpg`. Điều phối viên sẽ render bản xem trước ở chế độ nền.

## Cảnh có nhân vật line-art

Khi brief ghi "kiểu hình: line-art", dự án được tạo bằng `new_project.sh ... lineart`. Đọc `<SKILL>/references/nhan-vat-line-art.md` trước khi viết: dàn nhân vật đã khóa, API `lineart.js`, cỡ và vị trí gợi ý cho từng khổ.

Bạn sửa bốn chỗ: khối `SCENES` (lớp chữ; mỗi cảnh vẫn cần một `<section id="sc-...">`), `// SETUP:BEGIN` ... `// SETUP:END` (nằm trong `L.setup(...)`: đất, đạo cụ nền, nhân vật, hẹn giờ đi lại và cử chỉ bằng `L.at`), `// DIRECTION` (thường để trống) và `// ANIMATION` (tween lớp chữ). Không sửa phần tạo `L`, `tl` và đăng ký timeline.

Chỉ dùng nhân vật có trong `casting.md` của dự án, đúng mã. Vai có `skin_theo_canh` (đổi đồ theo cảnh): thêm nhân vật đó một lần cho mỗi bộ đồ, đúng các dòng "Khung hiện" trong lời giao việc (`skin`, `from`, `until`), đặt chỗ đứng và hẹn giờ cử chỉ cho bản đang hiện ở cảnh đó; không tự thêm, bớt hay đổi bộ đồ (cách viết ở mục Skin theo vai của tài liệu nhân vật). Cách này dùng chung cho line-art và chibi. Vai có `tinh_cach` trong `casting.json`: thêm `tinhCach: "<mã>"` vào mọi bản của nhân vật đó; người nói dùng `noi(giây)` (chibi: nhép miệng kèm cử chỉ của tính cách, thay cho `say`; line-art: cử chỉ nói), người nghe dùng `nghe(giây)`, và gọi `act`/`expr` bằng tên tình huống của tính cách khi kịch bản ghi (bảng ở mục Tính cách của tài liệu nhân vật). Không tự đổi tính cách hay gán cử chỉ trái với tính cách đã chốt. Video line-art render nhanh (khoảng 3,5 giây cho mỗi giây video), nên được render bản nháp như video 2D.

## Cảnh có nhân vật chibi-py

Khi brief ghi "kiểu hình: chibipy" (`new_project.sh ... chibipy`), đọc `<SKILL>/references/nhan-vat-chibi-py.md` và làm như mục chibi bên dưới, trừ các khác biệt ghi trong tài liệu đó: `C.bg("<nền>")` cho nền rõ nét, chỉ cử chỉ `wave point present talk bow nod`, có `tinhCach` (`noi`, `nghe`) và tư thế `sit`, `lie`, `fall`, `stand`; không `skin`, `limbs`, `play`. Vai có `bien_the_theo_canh`: thêm mỗi biến thể một bản đúng các dòng `C.add` trong lời giao việc (cùng `x`, `y`, `dir`, `scale`, `from`/`until` ở ranh giới cảnh), không tự thêm hay đổi biến thể.

## Cảnh có nhân vật chibi

Khi brief ghi "kiểu hình: chibi", dự án được tạo bằng `new_project.sh ... chibi`. Đọc `<SKILL>/references/nhan-vat-chibi.md` trước khi viết: API `chibi.js`, bố cục gợi ý cho từng khổ, cách thay nền bằng ảnh người dùng.

Bạn sửa bốn chỗ như line-art: khối `SCENES`, `// SETUP:BEGIN` ... `// SETUP:END` (nằm trong `C.setup(...)`: nhân vật, hẹn giờ đi lại, cử chỉ, biểu cảm, nhép miệng bằng `C.at`), `// DIRECTION` (thường để trống) và `// ANIMATION`. Mỗi cảnh có thoại: gọi `say(visual_duration)` cho đúng người nói của cảnh đó (theo `casting.json` và `voice` của cảnh), người nghe đổi `expr` hoặc `nod`. Không thêm `filter` SVG hay CSS lên nhân vật (render chậm gấp nhiều lần). Brief chọn tay chân que: thêm `limbs: "que"` cho mọi nhân vật, thường tắt viền sticker (`sticker: 0`); cảnh tối dùng `C.shade`, ghế dùng `C.bench`, đèn pin dùng `hold("den-pin")`, động tác sinh hoạt (đánh răng, ăn, uống, nghe điện thoại...) dùng `play("<mã>", giây)`, tất cả theo tài liệu tham khảo. Template chibi đã khai báo sẵn `CB` (`import * as CB from "./chibi.js"`) và `C`, nên trong `canh.js` hoặc khối `SETUP` không được khai báo lại `const CB` hay `const C` (sẽ lỗi trùng tên); đặt tên khác, ví dụ `CBC`. Video chibi render khoảng 4,5 giây cho mỗi giây video, nên được render bản nháp như video 2D. Casting có `skin` thì thêm `skin: "<mã>"` vào `C.add` (và `L.add` ở line-art) đúng như `casting.json`; tên cử chỉ riêng theo vai đến từ tính cách, không từ skin.

## Cảnh vẽ tay

Khi brief ghi "kiểu hình: ve-tay", dự án được tạo bằng `new_project.sh ... vetay` và tranh đã nằm trong `build/<khổ>/img/` (`<id>.jpg`, `<id>-sketch.jpg`, do `ve_tay_anh.py` làm). Đọc `<SKILL>/references/ve-tay.md` trước khi viết: API `vetay.js`, lớp chữ `.tag`, `.big`, `.source`, màu giấy theo phong cách. Cảnh có trường `net` trong `scenes.json` (đã chạy `ve_theo_net.py`): thêm `net: NET.<id>` vào `V.scene` của cảnh đó, để `draw` từ 5 giây nếu cảnh đủ dài.

Bạn sửa bốn chỗ: khối `SCENES` (mỗi cảnh một `<section id="sc-...">`, thường chứa một nhãn `.tag` từ `on_screen.title`), `// SETUP:BEGIN` ... `// SETUP:END` (mỗi cảnh một dòng `V.scene(...)` với `start: T.<id>`), `// ANIMATION` (tween lớp chữ) và biến `--paper` trong `:root` nếu phong cách không dùng giấy mặc định. Không thêm `filter` lên tranh. Tranh thiếu (script báo cảnh thiếu) thì dừng và báo, không tự vẽ thay. Video vẽ tay render khoảng 7 giây cho mỗi giây video, vẫn render bản nháp như video 2D.

## Cảnh vẽ nét

Khi brief ghi "kiểu hình: ve-net", dự án được tạo bằng `new_project.sh ... venet`, không có ảnh nào cần chuẩn bị. Đọc `<SKILL>/references/ve-net.md` trước khi viết: API `venet.js` (nét cơ bản, hình ghép sẵn, `text`, `hatch`), không gian thiết kế, màu bút, cách đặt nhịp, và mục "Bảng chung" khi chuỗi cảnh nối nhau (camera trượt thay vì mỗi cảnh một tờ giấy mới).

Bạn sửa ba chỗ: khối `SCENES` (mỗi cảnh một `<section id="sc-..." class="clip scene" data-start="0" data-duration="1"></section>`, để trống được; `inject.py` cần thẻ này), `// SETUP:BEGIN` ... `// SETUP:END` (mỗi cảnh một `V.scene("<id>", { start: T.<id>, space: ... })` rồi các lệnh vẽ theo đúng thứ tự lời đọc; chữ chính của cảnh là `S.text` lấy từ `on_screen.title`; muốn chữ viết tay thật từng nét thì dùng `S.write` cùng tùy chọn, xem `references/ve-net.md`, và nhớ ghi công phông vào `credits.md`) và `// ANIMATION` (thường để trống). Dùng cùng một đoạn mã cho cả hai khổ khi được (tọa độ tự co theo khung); chỉ rẽ nhánh bằng `V.pick(dọc, ngang)` hay `V.portrait` khi bố cục thật sự khác. Sau `inject.py`, chạy `bash <SKILL>/scripts/ve_net_kiem_tra.sh build/<khổ>` và bớt nét hay bớt chữ cho tới khi không còn `KHONG KIP`; xem và xử lý từng dòng `[GOI Y]` (hình đứng yên quá ngắn, chữ bị nét đè). Ở cảnh đầu tiên, đặt tiêu đề và hình chính trong `S.san(() => { ... })` để khung đầu video không phải giấy trắng. Vật chính vẽ trên giấy phải có khối và màu: bút vẽ viền (`S.nhom`), tô màu (`S.toMau`), còn thời gian thì cho cử động bằng `S.dong`; tiêu đề và nhãn đứng yên (hai mục "Vật chính có khối" và "Vẽ xong thì cử động" của `references/ve-net.md`). Không thêm `filter` lên nét. Video vẽ nét render khoảng 3,3 giây cho mỗi giây video, vẫn render bản nháp như video 2D.

## Nhịp hình

Truyện đời thường có vật chứng (giấy tờ, màn hình điện thoại, bảng cảnh báo) đọc thêm `<SKILL>/references/ngon-ngu-hinh-canh-doi-thuong.md`: cỡ cảnh, nhịp cắt, tông ánh sáng, cảnh chèn điện thoại.

Cảnh 3D kiểu `dio` có nhân vật kể truyện đọc thêm `<SKILL>/references/dien-xuat-3d.md`: mỗi nhân vật 3D có cảm xúc dùng mặt vẽ `F.mat` (`mat3d.js`) theo biểu cảm ghi trong `visual`, mỗi cảnh một dòng `M.goc` (`may3d.js`) đúng cỡ máy ghi đầu `visual`, hiệu ứng `hieu_ung.js` đặt `t0` đúng mốc từ; hành động then chốt chia ba cảnh (nguyên nhân, va chạm, hệ quả). Soát ảnh chụp theo bảng kiểm mục 7 của tài liệu đó.

Đọc mục "Nhịp hình" của `<SKILL>/references/phu-de-tieng-dong-bo-cuc.md`. Tóm tắt: hành động chính của cảnh rơi đúng từ mà `visual` ghi (lấy mốc bằng `python3 <SKILL>/scripts/moc_tu.py <PROJECT> --tim "<từ>" --canh <id>`, gõ đúng dấu, viết tween `T.<id> + (mốc - visual_start)` với `visual_start` trong `timeline.json`); ít cú cắt, cho vật chuyển động trong cảnh (ngoại lệ: biến thể "quy luật kỳ lạ" của hồ sơ `ke-chuyen`: đổi hình khoảng 1,6 đến 2 giây, khung hình đầu là hình mạnh nhất của luật, luật hiện thành chữ hoặc số trong bối cảnh; xem mục biến thể trong hồ sơ; biến thể "Bạn làm ra" của `kien-thuc`: đổi hình khoảng 2 đến 3 giây, mặt cắt là hình chính, nhân vật dẫn đường luôn trong hình làm thước đo, con số hiện thành vật đo trong bối cảnh, xem mục "Hình của biến thể" trong hồ sơ); đèn, lớp tối, biểu tượng hiện mờ dần 0,3 đến 0,5 giây, không bật tắt trong một khung; khổ dọc xếp theo chiều dọc, chiều sâu; nhân vật đi bằng `walkTo`, không tween `x` cả người; đứng hình có chủ ý thì thêm `data-hold`.

## Chữ trong bối cảnh

Biển cấm, bảng hiệu, màn hình số, tít báo: chữ và số nằm trong cảnh (khác lớp chữ `.title` và phụ đề). Bắt buộc với biến thể "quy luật kỳ lạ" của hồ sơ `ke-chuyen` khi `visual` ghi chữ, số trên vật; dùng được ở mọi kiểu hình. Thư viện `chu-boi-canh.js` đã có trong thư mục build; thêm `<script src="chu-boi-canh.js"></script>` ngay sau dòng nạp `gsap.min.js`, rồi viết trong khối `ANIMATION` (sau khi có `tl`):

```js
const K = window.ChuBoiCanh, sc = (id) => document.getElementById("sc-" + id);
const b = K.bien(sc("s01"), { chu: "LỜI KHEN THẬT LÒNG\n= XU", x: 160, y: 300, rong: 760, co: 70 });
K.hien(tl, b, 0);                                   // khung đầu: hình mạnh nhất của luật
K.roiChu(tl, b, T.s03 + 1.8, "XU");                 // các chữ của cụm rơi xuống, mờ đi
const m = K.manHinh(sc("s05"), { x: 220, y: 380, rong: 640, giaTri: 0, donVi: " xu", co: 130 });
K.demSo(tl, m, T.s05 + 1.0, 500, 0.6);              // số chạy tới 500 (hiện "500 xu"), dấu chấm nghìn kiểu Việt
K.rung(tl, m, T.s05 + 1.6);                         // rung 0,4 giây
// Net do va tay hop (1.37.0): xem chu-boi-canh.js. Khoanh, gach chan, canh chen goc nguoi cam:
const kh = K.khoanh(sc("s07"), { x: 300, y: 610, rong: 270, cao: 96 });  // do tay len chu tren giay
K.ve(tl, kh, T.s07 + 0.8);                          // net chay dan 0,5 giay
const dt = K.tayHop(sc("s08"), { x: 150, y: 520, rong: 780, vat: "dien-thoai", kieu: "phim", nen: true,
                                 dong: ["Giao hàng không thành công."], nhan: "Khách không nghe máy." });
K.len(tl, dt, T.s08);  K.bam(tl, dt, T.s08 + 1.0);   // hai tay truot len, ngon cai bam
const p = K.titBao(sc("s09"), { ten: "TIN CHỢ", tit: "Khen xã giao, máy im re", phu: "Số ra sáng thứ Hai", x: 130, y: 330, xoay: -3 });
K.hien(tl, p, T.s09);
```

- Phần tử gắn vào `<section>` của cảnh (`class="clip scene"`) để chỉ hiện trong cảnh đó. Toạ độ `x`, `y` là góc trên trái, theo px của khung (1080x1920 hoặc 1920x1080); khổ dọc đặt ở nửa trên cho khỏi đè nhân vật và phụ đề.
- Mỗi màn hình số nhớ giá trị đang có: gọi `demSo` theo thứ tự thời gian. Cảnh sau dùng màn hình mới thì đặt `giaTri` bằng số cuối của cảnh trước.
- Mốc giờ viết `T.<id> + ...`, đặt vào từ mà `visual` ghi (lấy mốc bằng `moc_tu.py --tim "<từ>" --canh <id>`; từ lặp lại trong cảnh: `"<từ>#2"`).
- Chữ tiếng Việt có dấu, gõ thẳng trong chuỗi; biển tự xuống dòng ở dấu cách, `\n` để ngắt dòng chủ ý.
- Đã chạy thử trên video mẫu chibi khổ dọc 30,6 giây (2026-12-05): `hyperframes check` 0 lỗi, render final 137 giây, `check_output.py` ĐẠT; số chạy, chữ rơi, tít báo hiện đúng khi xem ảnh khung hình.

## Loạt clip: cảnh khai báo

Cần nhiều lứa tuổi hay con vật: xem mục "Dàn theo lứa tuổi và con vật" của `references/nhan-vat-chibi.md`. Thư viện `canh-loat.js`: mỗi cảnh một lệnh `canh(id, {...})` của `assets/boi-canh/canh-loat.js` (cú pháp ở đầu file), chạy `khuon_canh.py <PROJECT> --loat` (thêm `--que` nếu cần). Động tác: `c.runTo(x)`, `c.fall(giây)` (kèm `h_dap` sau 0,35 giây), `c.act("reach"|"throw", giây)` (kèm `h_nem` sau 0,4 giây), `lia`. Hai người tương tác (`canh-loat.js`): `h_cam_tay`, `h_giat`, `h_om`, `h_duoi`; hai người giật hay ôm đặt cách nhau khoảng 300 đến 380 px. Chuyển động có sẵn: `may:[[mốc,zoom,x,y]]`, `h_roi`, `h_dap`, `h_vang`, `h_lac`, mây và chim tự thêm ở cảnh ngoài trời (`tinh:true` để tắt). Phông và lớp kể chuyện: `nen:"tiem"` hoặc `"mat_tien"` (kèm `bien`), `the:"Nơi · giờ"`, `tong:"dem"|"xua"|"am"`, `can:true` (mờ phông khi quay cận), `h_bang` (nội quy sáng từng dòng), `h_giai` (tối đa 3 khung giải thích cú lật; cảnh này không đặt nhân vật, không đặt `bien`). Chuyện kể ở một nơi thì giữ một hai phông suốt video, đổi cỡ máy thay vì đổi phông. Trước khi dựng, script báo một lần mọi từ mốc không có trong lời đọc và mọi nhân vật thiếu trong `casting.json`. `tools/do-hoa.js` chỉ chứa đạo cụ riêng của clip, không khai lại tên đã có trong thư viện. Thư viện đã có sẵn đạo cụ tiền tố `h_` (bóng, gối, nồi, ớt, giày, giỏ cam, cổng, mèo, mặt cười, lưới mặt, hàng chữ có chân, loa, vali, biển chỉ đường, khói; danh sách ở đầu phần đó trong `canh-loat.js`): dùng lại, chỉ viết đạo cụ mới khi chưa có. Mốc từ trong `t("...")` chỉ nhận một đối số; từ lặp dùng `"từ#2"`. `h_hangchu` giữ x trong khoảng 200 đến 880, rộng hơn thì `kiem_bo_cuc.py` báo VẬT BỊ CẮT. Sau đó vẫn xem ảnh từng cảnh: thư viện không tự bảo đảm bố cục, `kiem_bo_cuc.py` phải 0 LỖI.

## Khuôn cảnh (biến thể "quy luật kỳ lạ", kiểu chibi)

**"Quy luật kỳ lạ" khổ dọc (1080x1920), video lẻ hay loạt:** dùng thư viện khai báo `canh-loat.js`, không dùng cách viết ở các bước dưới đây. Mỗi cảnh một lệnh `canh(id, {...})`, rồi `lam_loat.py soat <PROJECT>` (ngay sau khi viết, chưa cần giọng đọc) và `lam_loat.py dung <PROJECT>`; danh sách động tác, tương tác, phông và lớp kể chuyện ở đoạn "Thư viện `canh-loat.js`" cuối mục này. Các bước dưới đây dành cho khổ ngang và "quy tắc quỷ dị".

Với biến thể này, không viết `index.html` bằng tay và không tự viết lại tiện ích (tìm mốc từ, hiện, ẩn, máy quay). Video loại này có 30 đến 45 cảnh đổi khung liên tục; tự viết từng thứ làm tốn nhiều lượt và dễ lỗi bố cục (chữ đè tiêu đề, vật và người bị mép khung cắt khi zoom). Dùng khuôn có sẵn:

1. Viết `<PROJECT>/tools/canh.js`: mỗi cảnh một khối `{ const id = "s05"; ... }`. Hàm vẽ riêng của video (bối cảnh, đồ vật) để ở `<PROJECT>/tools/do-hoa.js`, không để ở `/tmp`.
2. Sinh composition: `python3 SKILL/scripts/khuon_canh.py <PROJECT> --kho portrait --que` (`--que` khi brief chọn tay chân que). Chạy lại bao nhiêu lần cũng được: `index.html` luôn sinh lại từ template, nên chỉ sửa `canh.js`, `do-hoa.js`.
3. Rồi `inject.py ... --tung-tu`, `hyperframes check`, `kiem_bo_cuc.py` như thường.

Trong `canh.js` có sẵn (chi tiết ở chú thích đầu `assets/boi-canh/khuon-canh.js`):

```js
{ const id = "s30"; const { bk, fr } = lop(id);          // bk: sau nhân vật, fr: trước nhân vật
  box(bk, 0, 0, 1080, 1920, { background: "#cfe3ee" }); // nền
  const da = vatLuat(bk, { x: 140, y: 560, rong: 800, so: 6400 });   // vật mang luật kèm bảng số "6.400 KÝ"
  da.vo(at(id, m(id, "bụp")));                         // vỡ một góc đúng lúc đọc "bụp"
  da.dem(at(id, m(id, "còn")), 6336, 0.5);             // số chạy tới 6.336
  hien(nhan(fr, 540, 420, "VỠ 1 PHẦN!", { co: 52, rong: 420, nen: "#ffe14d" }), at(id, m(id, "vỡ")));
  const khoa = nv(id, "anh-khoa", 1200, 1690, 1.8, -1); // nhân vật theo casting.json, chỉ có trong cảnh này
  khoa.luc(0, (c) => c.walkTo(760));                    // giây tính từ đầu cảnh
  cam(id, [[0, 1.0], [m(id, "con số"), 1.4, 540, 900]]); // máy quay: [giây, zoom, điểm đưa về giữa]
}
```

- `m(id, "cụm từ")` là mốc của cụm từ trong phụ đề của cảnh (giây tính từ đầu cảnh); `at(id, giây)` đổi sang giây trên cả video.
- `nhan` và `vatLuat` tự đánh dấu `data-giu`. `cam` tự giữ mọi phần tử `data-giu` của cảnh trong vùng an toàn (dưới dải tiêu đề, trên dải phụ đề, cách mép 40 px), tự dời khung và giảm zoom khi cần; thêm vật khác bằng `{ giu: [phần tử hoặc [x, y, w, h]] }`. Zoom được giới hạn theo khung bao của tất cả vật giữ, nên hai nhãn đặt hai mép thì máy không phóng được mấy. Khi cảnh cận vào một vật ở nửa dưới khung (cái túi, đồ trên bàn), đặt nhãn sát vật đó chứ không đặt cao ở đầu cảnh (đã gặp: nhãn ở y 450 đến 700 làm khung bao quá cao, máy chỉ zoom được ít và cảnh bị đẩy xuống); xem ảnh khung hình sau khi đặt nhãn.
- Nhân vật chỉ được giữ khi yêu cầu: `cam(id, [...], { nguoi: true })` (mọi nhân vật của cảnh) hoặc `{ nguoi: [k1, k2] }`. Máy giữ theo chiều ngang, tính theo chỗ đặt ban đầu (bề ngang ước lượng), gọi `nv` trước `cam`; người bắt đầu ngoài khung bị bỏ qua, người đi lại thì tự kiểm. Dùng `nguoi: true` cho cảnh có người đứng yên; `kiem_bo_cuc.py` báo LỖI `NGUOI-BI-CAT` khi người đứng yên bị cắt.
- `y` của `nv` là chỗ đặt chân; vai thấp (người già, trẻ em) dễ bị phụ đề che mặt thì đặt `y` nhỏ hơn người lớn. Một video khổ dọc tay chân que đã dùng được (mặt đất vẽ ở y 1400): người lớn 1620, `ong-bay` và `be-mai` 1540, `ba-sau` 1480. Xem ảnh khung hình để chỉnh.
- Đặt nhãn và bảng số trong khoảng y 360 đến 1360 (khổ dọc). Trên 360 là tiêu đề, dưới 1360 là phụ đề và mặt nhân vật.
- Biến `K` trong khối này là khuôn cảnh; thư viện chữ trong bối cảnh gọi bằng `window.ChuBoiCanh`.
- **Nét đỏ và tay hộp trong `canh.js`** (`chu-boi-canh.js` do `khuon_canh.py` tự nạp; `tl` là timeline của composition). Gắn vào lớp của cảnh: `bk` cho giấy tờ, bảng nằm trong bối cảnh; `fr` cho cảnh chèn tay hộp (nằm trước nhân vật):

```js
{ const id = "s12"; const { bk, fr } = lop(id); const C = window.ChuBoiCanh;
  const noiQuy = C.titBao(bk, { ten: "NỘI QUY CA ĐÊM", tit: "Nghe gọi tên, không quay lại", x: 130, y: 520 });
  hien(noiQuy, at(id, 0));
  // Cụm cần nhấn nằm trong một phần tử DOM (vd <span id="dieu2">) thì để nét tự theo khung phần tử, không đặt tay toạ độ:
  C.ve(tl, C.gachChanQuanh(bk, document.getElementById("dieu2"), { hai: true }), at(id, m(id, "gọi tên")));
  C.ve(tl, C.khoanhQuanh(bk, document.getElementById("dieu2b")), at(id, m(id, "quay lại")));
}
{ const id = "s13"; const { fr } = lop(id); const C = window.ChuBoiCanh;     // cảnh chèn, chỉ có vật và hai tay
  const dt = C.tayHop(fr, { x: 150, y: 560, rong: 780, vat: "dien-thoai", kieu: "cam-ung", nen: true,
                            da: "#8f6234", ao: "#161c30", nenMan: "#aab4c4", mauThanh: "#5a6a85",
                            dong: ["Số lạ gọi lúc 03:12."], nhan: "Đừng thưa." });
  C.len(tl, dt, at(id, 0));  C.bam(tl, dt, at(id, m(id, "thưa")));
}
```

  - Khung quét có số và sao nổ: `C.quet(tl, C.khungQuet(bk, { x: 120, y: 560, rong: 840, cao: 480, so: 7000000, donVi: "đ", tienTo: "≈ " }), at(id, m(id, "bảy triệu")))` (bốn góc vàng khép vào, thẻ hiện ra, số chạy từ 0); `C.no(tl, C.saoNo(fr, { x: 300, y: 1000, co: 420 }), at(id, m(id, "gõ")))` cho hình sao nổ khi vật nặng chạm sàn. Số chạy dùng `onUpdate`: khi tự chụp khung bằng `tl.seek`, truyền `suppressEvents = false` (`tl.seek(t, false)`) thì mới thấy số giữa chừng, như `demSo`.
  - `khoanhQuanh` và `gachChanQuanh` đo khung phần tử lúc dựng: gọi sau khi chữ đã xếp xong (font đã nạp) và khi cảnh chưa bị `display:none`; phần tử nằm trong khối có `transform: rotate` thì khung đo là khung bao ngoài, nét sẽ hơi rộng. Không có phần tử DOM (chữ vẽ vào `<svg>` hay canvas) thì dùng `khoanh`/`gachChan` với toạ độ tay.
  - Nét và tay hộp không mang `data-giu`: `cam` không giữ chúng trong vùng an toàn. Cảnh chèn đặt tay hộp ở khoảng y 500 đến 1250 (khổ dọc) cho khỏi dải tiêu đề và phụ đề, rồi xem ảnh chụp khung hình.
  - Cảnh tối (quy tắc quỷ dị): đổi màu tay cho khỏi sáng chói so với nền: `da: "#8f6234"`, `ao: "#161c30"`, màn hình `nenMan` xám xanh. Nét đỏ trên giấy kem trong cảnh tối dùng `mau: "#c4161c"`.
- Đã chạy thử trên video mẫu chibi tay chân que khổ dọc 4 cảnh, 17,1 giây (2026-12-05): `hyperframes check` 0 lỗi, `kiem_bo_cuc.py` ĐẠT, render final và `check_output.py` ĐẠT.

## Hai khổ, một phong cách

Nếu làm cả hai khổ, viết cùng cấu trúc cảnh và cùng ngôn ngữ chuyển động; chỉ bố cục khác (khổ dọc xếp dọc, khổ ngang có thể chia cột). Làm xong một khổ, kiểm tra, rồi chuyển sang khổ kia.

## Kiểm tra trước khi trả việc

```bash
source ~/studio/studio.env
cd <PROJECT>
python3 <SKILL>/scripts/inject.py timeline.json build/portrait/index.html --tung-tu              # khổ dọc: đốt phụ đề, từ đang đọc đổi màu
python3 <SKILL>/scripts/inject.py timeline.json build/landscape/index.html --no-burn --tung-tu   # khổ ngang: YouTube dùng .srt
(cd build/<khổ> && hyperframes check)
python3 <SKILL>/scripts/kiem_bo_cuc.py build/<khổ> --json qa/bo-cuc-<khổ>.json               # đo bố cục: 0 LỖI
```

Lời giao việc ghi khác về `--tung-tu` (ví dụ khổ ngang đốt phụ đề không đổi màu) thì làm theo lời giao việc.

`hyperframes check` phải có 0 lỗi. Với cảnh báo:
- `line_unread` trên phần tử `cap-...` (phụ đề): bỏ qua. Phụ đề chạy theo lời đọc, và tiếng Việt đọc nhanh hơn ngưỡng của công cụ vốn tính cho từ tiếng Anh.
- `line_unread` trên chữ của cảnh: sửa, vì người xem tắt tiếng sẽ không kịp đọc.
- `nested_structure_needs_subcomposition`, `studio_missing_editable_id`: chỉ ảnh hưởng chỉnh sửa trong HyperFrames Studio, không ảnh hưởng render; bỏ qua.
- `dead_stretch` (hình đứng yên quá 3 giây): thêm một chuyển động có nghĩa trong khoảng đó (hiện từng phần nội dung theo lời đọc, nhấn một biểu tượng). Nếu đứng yên là chủ ý (ví dụ danh sách giấy tờ cần thời gian đọc) thì thêm thuộc tính `data-hold` vào phần tử đó. Với cảnh 3D có nhân vật `Idle` thì cảnh báo này hiếm gặp.
- Cảnh báo tương phản, tràn chữ, phần tử ra ngoài khung: sửa.

`kiem_bo_cuc.py` phải 0 LỖI (`CHU-RA-NGOAI`, `CHU-DE-PHU-DE`, `DAU-BI-CAT`). Cảnh báo `DAU-BI-CAT-MEP`, `NGUOI-BI-CAT-MEP` lúc nhân vật đang đi vào hoặc đi ra thì bỏ qua; đứng yên mà bị mép cắt thì dời nhân vật. `CHU-VUNG-NUT`, `PHU-DE-CHE-MAT`, `CHU-CHE-MAT`: dời chữ hoặc nhân vật trừ khi có lý do, ghi lý do khi trả việc.

Khổ dọc có phụ đề cụm ngắn: đừng đặt vật lớn (vé, bảng, bàn tay, ô số) vào dải y khoảng 1000 đến 1100 (quanh chân cụm khi `--cum-y 0.57`); đặt trên hoặc dưới dải đó, xem `references/phu-de-tieng-dong-bo-cuc.md`.

Khi đang sửa lỗi, chỉ chụp lại các cảnh vừa đổi (`hyperframes snapshot --at <giây>,<giây>`); chụp đủ mọi cảnh một lần trước khi trả việc. Nhìn hình để bắt điều máy đo không bắt: người đặt sai vai hoặc sai tuổi cho tình huống (không đặt trẻ em vào cảnh tình cảm người lớn), cảnh trống vì nhân vật đã chạy khỏi khung, hình trái với quy luật của truyện.

Sau đó tự nhìn hình. Video 2D: render nháp và xuất ảnh khung hình, xem contact sheet (lệnh dưới). Video 3D: bỏ qua lệnh dưới, dùng `hyperframes snapshot` như mục trên.

```bash
bash <SKILL>/scripts/render.sh build/<khổ> preview renders/preview_<khổ>.mp4
python3 <SKILL>/scripts/check_output.py timeline.json renders/preview_<khổ>.mp4 --frames qa/preview_<khổ>
```

Bản sao lưu `index.html` (trước khi chạy lại `inject.py` hay `cum_ngan`) để ngoài `build/`, vd `qa/`: file `.html` gốc thừa trong `build/<khổ>/` làm lint báo `multiple_root_compositions` và `render.sh` dừng.

## Khi xong

Trả về: khổ đã dựng, kết quả `hyperframes check` và `kiem_bo_cuc.py` (số LỖI, cảnh báo đã bỏ qua và vì sao), đường dẫn contact sheet, đã render bản nháp hay chưa (3D: chưa), dòng nguồn có hay không, và chỗ nào bạn đã lệch khỏi mô tả `visual` của kịch bản (và vì sao).
