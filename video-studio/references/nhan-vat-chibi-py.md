# Cảnh có nhân vật chibi-py (nhân vật, đồ vật, bối cảnh vẽ bằng Python)

Kiểu hình `chibipy`: cùng dàn 12 nhân vật khóa và cùng nét chibi (đầu to, viền nâu đậm, màu phẳng một lớp bóng, má hồng, nhép miệng theo lời đọc), nhưng hình được vẽ bằng Python (`scripts/chibipy_ve.py`) ra SVG, rồi `tools/build_chibipy.py` gói thành một file `assets/chibipy/chibipy.js` cùng bộ chạy chuyển động. HyperFrames render như các kiểu SVG khác. Thêm hay sửa nhân vật, đồ vật, bối cảnh chỉ cần sửa Python, không phải build TypeScript.

## Khi nào dùng

Khi brief ghi "kiểu hình: chibipy", hoặc người dùng muốn nhân vật chibi nét sạch hơn, có bối cảnh vẽ rõ nét (không mờ) và muốn tự thêm nhân vật, đồ vật, bối cảnh bằng mã Python. Dự án tạo bằng `new_project.sh <thư mục> portrait|landscape chibipy`.

Số đo render (workspace 2 nhân, không GPU): video mẫu 8,3 giây, khổ dọc, 2 nhân vật, nền `phong-kiem-dich`, máy zoom, lời đọc thật: render nháp 51 giây, khoảng 6,1 giây máy cho 1 giây video. Video mẫu có biến thể (nhân vật già, áo thun đỏ quần ngắn đen, cùng 8,3 giây): khổ dọc 54 giây (khoảng 6,5 giây máy cho 1 giây video), khổ ngang 40 giây (khoảng 4,8). Biến thể không làm render chậm hơn đáng kể. Video thử đầy đủ trên bản `main` 1.89.0 (16,4 giây, 5 cảnh, 2 giọng VieNeu, nhân vật biến thể già có ngồi, té, đứng dậy, nhạc nền, chuẩn âm): render bản cuối khổ dọc 77 giây (khoảng 4,7 giây máy cho 1 giây video), `check_output.py` ĐẠT (-14,0 LUFS), `kiem_bo_cuc.py` ĐẠT (cảnh báo chỉ ở đoạn nhân vật bước vào khung). Chưa đo video dài hơn 20 giây.

Khổ dọc có nhân vật đứng ở `y` khoảng 1690 và `scale` 2: phụ đề mặc định đè lên mặt nhân vật; dùng `inject.py ... --cum-ngan --cum-y 0.57` để đưa phụ đề lên trên đầu.

## Khác kiểu `chibi` cũ

| | `chibi` | `chibipy` |
|---|---|---|
| Nguồn vẽ | TypeScript (`assets/chibi/src`), build bằng esbuild | Python (`scripts/chibipy_ve.py`), build bằng `tools/build_chibipy.py` |
| Nền | mờ mặc định hoặc ảnh người dùng | nền mờ mặc định như `chibi`; thêm `C.bg("<tên>")` để vẽ nền rõ nét |
| Tay chân | `chibi` hoặc `que` | tay ống tròn, chân ngắn |
| Cử chỉ | `wave point present talk bow nod` + cử chỉ khác, mocap, ngồi, nằm, té, ôm... | `wave point present talk bow nod`, đi, chạy, quay mặt, ngồi, nằm, té, đứng dậy |
| Skin, tính cách | có | tính cách có (`tinhCach`); chưa có skin (đổi đồ bằng biến thể) |
| Biểu cảm | 9 | 9: `neutral happy wink deadpan surprised worried smug angry sad` |

Thấy cần ôm, mocap hay skin của kiểu cũ thì dùng kiểu `chibi` (đổi bộ đồ ở chibipy làm bằng biến thể).

## API (cùng cách gọi với `chibi.js`)

Template đã nạp sẵn `CB` (`import * as CB from "./chibipy.js"`) và `C`; không khai lại hai tên này.

```js
C.bg("phong-kiem-dich");                                          // tuỳ chọn: nền vẽ rõ nét ("phong-kiem-dich" hoặc "pho")
const thu = C.add("can-bo-thu", { x: 250, y: 1690, scale: 2.3, dir: 1 });
const khoa = C.add("anh-khoa", { x: 1500, y: 1690, scale: 2.3, dir: -1 });
C.at(0, () => khoa.walkTo(760));
C.at(T.s01, () => { thu.say(2.3); thu.act("wave", 1.6); thu.expr("happy", 2.3); });
C.at(T.s01 + 0.2, () => C.cam(540, 1100, 1.12, 2.5));
```

- `C.add(mã, { x, y, scale, dir, from, until })`: `y` là mặt đất dưới chân; `scale` 1 ứng với người lớn cao khoảng 260 px. Khổ dọc, hai người đứng đối diện: `scale` 2,2 đến 2,4, `y` khoảng 1650 đến 1700, cách nhau khoảng 480 px; để chị cán bộ với tay tới được, đừng đứng cách quá 520 px.
- `say(giây)` (hoặc `noi`): nhép miệng theo âm lượng lời đọc từ `speech.js` do `inject.py` sinh; không có `speech.js` thì miệng nhép giả theo nhịp. Nhân vật có khẩu trang thì khẩu trang co giãn theo lời.
- `expr(tên, giây?)`, `act(tên, giây)`, `walkTo(x)`, `runTo(x)`, `face(1 | -1)`: như `chibi.js`. Cử chỉ chỉ chạy khi đứng yên.
- Tính cách (cách diễn): `C.add("can-bo-thu", { ..., tinhCach: "tan-tam" })`, hoặc ghi `"tinh_cach"` ở vai trong `casting.json` rồi chạy `python3 SKILL/scripts/chibipy_ve.py <DU_AN>` thì `C.add` tự lấy, không cần ghi lại. Dùng thư viện `tinh-cach/` như kiểu `chibi` (`tinh-cach.js` do `inject.py` sinh). Tính cách đổi tên tình huống thành cử chỉ và nét mặt có sẵn: `act("chao")` thành `bow`, `expr("vui")` thành `happy`; `binh-thuong` là nét mặt mặc định thay cho `neutral`. `noi(giây)` là nhép miệng cộng cử chỉ `khi-noi`, `nghe(giây)` là nét mặt `nghe` cộng cử chỉ `khi-nghe` (tối đa 1,6 giây). Ghi mã sai thì báo lỗi ngay. Nhịp đọc của tính cách vẫn do `vai.py ap-giong` đặt vào `scenes.json`.
- Tư thế: `sit(giây?, {ghe: false}?)` ngồi (mặc định vẽ ghế đẩu dưới người; `ghe: false` khi ngồi lên đồ có sẵn trong nền), `lie(bên?, giây?)` nằm xuống từ từ, `fall(bên?, giây?)` té (tay vung, chạm đất, nảy nhẹ), `stand(giây?)` hoặc `getUp(giây?)` đứng dậy. `bên` = +1 ngã sang phải màn hình, -1 sang trái (mặc định +1). Đang ngồi hay nằm thì `walkTo`, `runTo` bị bỏ qua: gọi `stand()` trước. Cử chỉ vẫy tay khi ngồi vẫn chạy, khi nằm thì không. Phải đứng dậy xong mới đi tiếp (lệnh `C.at` cách nhau ít nhất 0,7 giây sau `fall` hay `lie`). Đặt `x` cách mép khung ít nhất khoảng 130 px nhân `scale` ở phía ngã để người nằm không bị cắt.
- `C.cam(x, y, zoom, giây)`, `C.shake(biên độ, giây)`, `C.shade(độ tối, màu)`, `C.at(t, fn)`: như `chibi.js`. Nền `C.bg` trượt chậm hơn nhân vật (thị sai); máy đẩy sát thì chừa mép, vì nền chỉ vẽ rộng hơn khung 110 px mỗi bên.
- Tên nhân vật sai hoặc cử chỉ, biểu cảm, nền không có thì thư viện báo lỗi kèm danh sách hợp lệ.
- Thư viện mô phỏng tiến từng bước 1/60 giây, tua lùi thì dựng lại từ đầu: không dùng `Math.random`, `Date.now`; chỉ dựng cảnh và hẹn giờ trong `SETUP`.

## Dàn nhân vật

Đúng 12 nhân vật khóa trong `assets/lineart/src/cast/roster.ts` (cùng mã, trang phục, màu, đạo cụ), màu da tóc theo `LOOKS` của `assets/chibi/src/rig.ts`. Đồ cầm tay ở tay sau: chị Thu ôm bìa hồ sơ, cô Hoa ôm sách, anh Khoa kéo vali, anh Đức xách cặp, bà Sáu xách giỏ, ông Bảy chống gậy, chị Năm gánh đòn gánh, bé An đeo ba lô. Dàn khóa chỉ đổi khi người dùng yêu cầu rõ: nếu đổi `roster.ts` thì sửa thêm `ROSTER` và `LOOKS` trong `scripts/chibipy_ve.py` cho khớp, rồi build lại.

Casting: dùng `vai.py` với kiểu `chibi` (cùng dàn, cùng mã nhân vật); `vai.py` chưa nhận kiểu `chibipy`.

## Thêm nhân vật, đồ vật, bối cảnh

1. Sửa `video-studio/scripts/chibipy_ve.py`: `ROSTER` và `LOOKS` cho nhân vật; `prop_hand`, `prop_behind`, `prop_front_body` cho đồ vật; `BACKGROUNDS` cho bối cảnh (hàm nhận `W`, `H`, trả chuỗi SVG; vẽ rộng hơn khung 110 px mỗi bên).
2. Chạy `python3 tools/build_chibipy.py` (ghi `video-studio/assets/chibipy/chibipy.js`), commit cả nguồn và file build. `--check` chỉ kiểm khớp. Không sửa tay `chibipy.js`.
3. Chạy thử một video mẫu trọn quy trình theo `CLAUDE.md`.

## Biến thể: đổi tuổi và trang phục (tái sử dụng giữa các video)

Cùng một nhân vật khóa có thể xuất hiện ở video sau với tuổi khác và bộ đồ khác mà không đổi khuôn mặt, kiểu mắt miệng hay màu da. Mỗi biến thể = nhân vật gốc + mức tuổi + trang phục, vẽ thêm bằng Python lúc làm video (không phải build lại `chibipy.js`).

- Mức tuổi (`TUOI` trong `chibipy_ve.py`): `tre` (không đổi), `trung-nien` (tóc ngả xám nhẹ, nếp mũi má), `gia` (tóc bạc, nếp trán, đuôi mắt, quầng mắt, nếp mũi má, dáng thấp và hơi còng, đi chậm). Nhân vật trẻ em không có lớp `trung-nien`, `gia`.
- Trang phục: bộ đồ có mã, lắp lên bất kỳ nhân vật nào. Thư viện ở `assets/chibipy/thu-vien.json` (mục `trang_phuc`; hiện có `ao-thun-do-quan-ngan-den`, `ao-thun-xanh-quan-dai-xam`). Trường được dùng: `top` (có thêm `tee`, áo thun cổ tròn), `topColor`, `sleeve`, `bottom`, `bottomColor`, `shoeColor`, `hat` (`null` để bỏ mũ), `hatColor`, `extras`, `prop`, `propColor`. Kính được giữ vì là nhận dạng; mũ, khẩu trang, vest, cà vạt do trang phục quyết định.
- Khai báo trong `<DU_AN>/bien-the.json`:

```json
{"trang_phuc": {"ao-moi": {"top": "tee", "topColor": "#2f7d5b", "sleeve": "short", "bottom": "shorts", "bottomColor": "#25272b"}},
 "bien_the": [{"ma": "tuan-gia", "goc": "anh-tuan", "tuoi": "gia", "trang_phuc": "ao-thun-do-quan-ngan-den"}]}
```

- Chạy `python3 SKILL/scripts/chibipy_ve.py <DU_AN>` sau `new_project.sh` (và sau mỗi lần sửa `bien-the.json`): ghi `build/<khổ>/bien-the.js`. Trong cảnh gọi `C.add("tuan-gia", {...})` như nhân vật thường. `python3 SKILL/scripts/chibipy_ve.py --danh-sach` liệt kê thư viện.
- Tái sử dụng: giữ `bien-the.json` trong dự án (nằm trong `du-an-nguon.zip`) để video sau chép lại; muốn dùng lâu dài thì thêm trang phục vào `trang_phuc` hoặc biến thể vào `bien_the` của `thu-vien.json` qua PR, rồi video sau chỉ cần `{"ma": "tuan-gia"}`. Mã biến thể không được trùng mã nhân vật khóa. Dàn khóa vẫn nguyên: biến thể là lớp phủ, không sửa `ROSTER`.
- Casting: ghi biến thể ngay trong `casting.json`, vai có thêm `"bien_the": {"ma": "tuan-gia", "tuoi": "gia", "trang_phuc": "ao-thun-do-quan-ngan-den"}` (`character` vẫn là mã nhân vật gốc). `vai.py kiem-casting` kiểm mã, mức tuổi, trang phục có trong thư viện hoặc `bien-the.json`, mã không trùng nhân vật khóa; `chibipy_ve.py` đọc thẳng `casting.json` nên không phải khai hai lần. Ghi thêm biến thể vào `casting.md` để người dùng duyệt.
- Đổi đồ hoặc tuổi giữa video: vai có `scenes` (các cảnh vai xuất hiện) và `bien_the_theo_canh`: `{"s01": {"ma": "bac-sang", "tuoi": "gia", "trang_phuc": "..."}, "s02": "bac-sang", "s03": {"ma": "bac-chieu", ...}, "s04": "bac-chieu"}` (cảnh đầu tiên của mỗi biến thể khai đầy đủ, cảnh sau chỉ ghi `ma`). Không dùng chung với `bien_the`. `vai.py kiem-casting` kiểm mọi cảnh của vai đều có biến thể, biến thể hợp lệ, cảnh không nằm ngoài `scenes`, cảnh báo khi quá 3 biến thể, và in dòng gợi ý `C.add("<ma>", { x, y, scale, dir, from/until })`. Khi dựng, thêm hai actor cùng `x`, `y`, `dir`, `scale`; actor đầu `until: T.sXX`, actor sau `from: T.sXX`, đổi ở ranh giới cảnh lúc nhân vật đứng yên (đang đi thì người xem thấy nhảy vị trí). `tinh_cach` của vai áp cho mọi biến thể.
- Nhân vật già đi chậm hơn (tốc độ nhân 0,62): kịch bản cần đi vào khung thì cho vào sớm hơn hoặc đặt vị trí xuất phát gần hơn; `kiem_bo_cuc.py` báo cảnh báo "đầu/người bị cắt mép" ở những mốc còn đang bước vào, bình thường nếu có chủ ý.

## Giới hạn

- Nhìn chính diện (quay trái phải bằng lật gương), chưa có leo, cầm đồ ngoài đồ của roster, mocap.
- Lớp tuổi chỉ tác động lên mặt, tóc, dáng; tóc không thưa hay hói, không đổi tỷ lệ cơ thể ngoài mức nhỏ. Trang phục mới thuộc các kiểu `top`, `bottom` đã có; kiểu quần áo hoàn toàn mới thì thêm vào `chibipy_ve.py` rồi build lại.
- Mới có hai nền (`phong-kiem-dich`, `pho`). Cần nền khác thì dùng ảnh nền như `chibi` hoặc thêm hàm nền.
- Không thêm `filter` SVG hay CSS lên nhân vật (render chậm gấp nhiều lần).
- Phụ đề, tiêu đề, `kiem_bo_cuc.py` (có nhận nhân vật `chibipy`), `inject.py`, `check_output.py` dùng như kiểu `chibi`.

## Ghi công

Nhân vật, đồ vật, bối cảnh chibipy do studio tự vẽ bằng mã Python, không dùng hình hay thư viện của bên thứ ba. Ghi vào `credits.md`: "Nhân vật chibi-py: đồ họa tự vẽ của studio (SVG, Python)". Nếu nền là ảnh người dùng, ghi thêm "Ảnh nền: của người dùng".
