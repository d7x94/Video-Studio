# Cảnh có nhân vật chibi-py (nhân vật, đồ vật, bối cảnh vẽ bằng Python)

Kiểu hình `chibipy`: cùng dàn 12 nhân vật khóa và cùng nét chibi (đầu to, viền nâu đậm, màu phẳng một lớp bóng, má hồng, nhép miệng theo lời đọc), nhưng hình được vẽ bằng Python (`tools/chibipy/pyart.py`) ra SVG, rồi `tools/build_chibipy.py` gói thành một file `assets/chibipy/chibipy.js` cùng bộ chạy chuyển động. HyperFrames render như các kiểu SVG khác. Thêm hay sửa nhân vật, đồ vật, bối cảnh chỉ cần sửa Python, không phải build TypeScript.

## Khi nào dùng

Khi brief ghi "kiểu hình: chibipy", hoặc người dùng muốn nhân vật chibi nét sạch hơn, có bối cảnh vẽ rõ nét (không mờ) và muốn tự thêm nhân vật, đồ vật, bối cảnh bằng mã Python. Dự án tạo bằng `new_project.sh <thư mục> portrait|landscape chibipy`.

Số đo render (workspace 2 nhân, không GPU): video mẫu 8,3 giây, khổ dọc, 2 nhân vật, nền `phong-kiem-dich`, máy zoom, lời đọc thật: render nháp 51 giây, khoảng 6,1 giây máy cho 1 giây video. Mới đo một video, chưa đo video dài hay hai khổ.

## Khác kiểu `chibi` cũ

| | `chibi` | `chibipy` |
|---|---|---|
| Nguồn vẽ | TypeScript (`assets/chibi/src`), build bằng esbuild | Python (`tools/chibipy/pyart.py`), build bằng `tools/build_chibipy.py` |
| Nền | mờ mặc định hoặc ảnh người dùng | nền mờ mặc định như `chibi`; thêm `C.bg("<tên>")` để vẽ nền rõ nét |
| Tay chân | `chibi` hoặc `que` | tay ống tròn, chân ngắn |
| Cử chỉ | `wave point present talk bow nod` + cử chỉ khác, mocap, ngồi, nằm, té, ôm... | chỉ `wave point present talk bow nod`, đi, chạy, quay mặt |
| Skin, tính cách | có | chưa có (mặc bộ đồ khóa trong roster) |
| Biểu cảm | 9 | 9: `neutral happy wink deadpan surprised worried smug angry sad` |

Thấy cần ngồi, té, ôm, mocap, skin hay tính cách thì dùng kiểu `chibi`.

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
- `C.cam(x, y, zoom, giây)`, `C.shake(biên độ, giây)`, `C.shade(độ tối, màu)`, `C.at(t, fn)`: như `chibi.js`. Nền `C.bg` trượt chậm hơn nhân vật (thị sai); máy đẩy sát thì chừa mép, vì nền chỉ vẽ rộng hơn khung 110 px mỗi bên.
- Tên nhân vật sai hoặc cử chỉ, biểu cảm, nền không có thì thư viện báo lỗi kèm danh sách hợp lệ.
- Thư viện mô phỏng tiến từng bước 1/60 giây, tua lùi thì dựng lại từ đầu: không dùng `Math.random`, `Date.now`; chỉ dựng cảnh và hẹn giờ trong `SETUP`.

## Dàn nhân vật

Đúng 12 nhân vật khóa trong `assets/lineart/src/cast/roster.ts` (cùng mã, trang phục, màu, đạo cụ), màu da tóc theo `LOOKS` của `assets/chibi/src/rig.ts`. Đồ cầm tay ở tay sau: chị Thu ôm bìa hồ sơ, cô Hoa ôm sách, anh Khoa kéo vali, anh Đức xách cặp, bà Sáu xách giỏ, ông Bảy chống gậy, chị Năm gánh đòn gánh, bé An đeo ba lô. Dàn khóa chỉ đổi khi người dùng yêu cầu rõ: nếu đổi `roster.ts` thì sửa thêm `ROSTER` và `LOOKS` trong `tools/chibipy/pyart.py` cho khớp, rồi build lại.

Casting: dùng `vai.py` với kiểu `chibi` (cùng dàn, cùng mã nhân vật); `vai.py` chưa nhận kiểu `chibipy`.

## Thêm nhân vật, đồ vật, bối cảnh

1. Sửa `tools/chibipy/pyart.py`: `ROSTER` và `LOOKS` cho nhân vật; `prop_hand`, `prop_behind`, `prop_front_body` cho đồ vật; `BACKGROUNDS` cho bối cảnh (hàm nhận `W`, `H`, trả chuỗi SVG; vẽ rộng hơn khung 110 px mỗi bên).
2. Chạy `python3 tools/build_chibipy.py` (ghi `video-studio/assets/chibipy/chibipy.js`), commit cả nguồn và file build. `--check` chỉ kiểm khớp. Không sửa tay `chibipy.js`.
3. Chạy thử một video mẫu trọn quy trình theo `CLAUDE.md`.

## Giới hạn

- Nhìn chính diện (quay trái phải bằng lật gương), chưa có ngồi, nằm, té, leo, cầm đồ ngoài đồ của roster, mocap.
- Mới có hai nền (`phong-kiem-dich`, `pho`). Cần nền khác thì dùng ảnh nền như `chibi` hoặc thêm hàm nền.
- Không thêm `filter` SVG hay CSS lên nhân vật (render chậm gấp nhiều lần).
- Phụ đề, tiêu đề, `kiem_bo_cuc.py` (có nhận nhân vật `chibipy`), `inject.py`, `check_output.py` dùng như kiểu `chibi`.

## Ghi công

Nhân vật, đồ vật, bối cảnh chibipy do studio tự vẽ bằng mã Python, không dùng hình hay thư viện của bên thứ ba. Ghi vào `credits.md`: "Nhân vật chibi-py: đồ họa tự vẽ của studio (SVG, Python)". Nếu nền là ảnh người dùng, ghi thêm "Ảnh nền: của người dùng".
