# Một bối cảnh, một ngày: mẹo chăm sóc kể bằng cảnh 3D tua nhanh thời gian

Rút từ một clip TikTok khổ dọc người dùng gửi ngày 2026-12-10 (mẹo chăm chó bị xích ngoài sân ngày nắng, 70,3 giây gồm 3,8 giây màn kết của TikTok, 576x1024, 30 hình/giây). Chỉ học cách làm: không lấy con chó, cái sân, câu chữ, tên kênh hay logo của clip. Số liệu trong clip chưa được kiểm chứng; video của studio vẫn qua bước kiểm chứng như thường.

## Số đo

Đo bằng ffmpeg và faster-whisper medium (bản chép máy, chưa duyệt); là ước lượng trên một clip.

| Mục | Giá trị |
|---|---|
| Lời đọc | 0 đến 66,0 giây, khoảng 226 tiếng, khoảng 3,4 tiếng mỗi giây; khoảng lặng giữa câu dưới 0,3 giây (silencedetect -45 dB, 0,3 giây chỉ bắt được đoạn cuối) |
| Cú cắt | 15 cú (ngưỡng scene 0,08; ngưỡng 0,3 không bắt được cú nào vì mọi cảnh cùng một bối cảnh, cùng bảng màu), 16 cảnh, trung bình khoảng 4,1 giây |
| Âm lượng | -17,6 LUFS tích hợp, LRA 3,8 LU |
| Nền nhạc | Khoảng lặng ngắn giữa câu còn khoảng -36 dB RMS: có thể có nền rất nhỏ, chưa chắc |
| Bối cảnh | Một: góc sân lát gạch, tường vàng, cửa sắt xanh, chậu cây, cột xích. Không đổi bối cảnh từ đầu đến cuối, chỉ đổi góc máy, giờ trong ngày và đồ vật |

## Tạo hình

- 3D kiểu hoạt hình tô mảng (cel/toon): mảng màu phẳng, chuyển sáng tối gắt, viền tối mảnh quanh vật, bóng đổ màu tím nhạt chứ không đen. Con vật là nhân vật duy nhất, mặt đơn giản (mắt chấm, lưỡi thè khi nóng). Chủ nhà chỉ lộ bàn tay cầm vòi nước.
- Bóng nắng là một diễn viên: mặt trời đổi góc theo giờ nên vệt bóng của tường trượt trên nền gạch; con vật nằm trong bóng hay ngoài nắng là nội dung chính.
- Đồ vật kể chuyện: sợi xích và cột (tầm với), chén nhựa nhẹ lật đổ rồi khô, chén inox nặng đáy rộng, chén dự phòng có đá, lưới che nắng căng trên cột, khăn ướt trùm lưng (hành động sai), vòi nước (hành động đúng).

## Lớp chữ trên hình

Mọi lớp chữ là HTML phía trên canvas 3D, cùng một bộ màu: vàng (`#FFD84D` khoảng), chữ nâu đen, viền tối mảnh, bo góc.

- **Đồng hồ giờ**: viên thuốc tối màu ở giữa phía trên ("☀ 13:00"). Đổi số khi tua thời gian (08:20, 12:20, 13:00, 16:30). Là sợi chỉ xuyên suốt video.
- **Nhãn chỉ vật**: hộp vàng một hoặc hai dòng (dòng phụ chữ nhỏ: "nặng · đáy rộng"), có đường dẫn mảnh và chấm tròn chạm vào vật. Nhãn cũ ở lại khi nhãn mới hiện, cộng dồn thành bảng tóm tắt.
- **Đo đạc**: thanh "30 cm" có vạch đứt chạy từ mõm tới chỗ bóng mát; vòng tròn đứt nét màu vàng vẽ dần trên nền là tầm với của sợi xích.
- **Đúng sai**: dấu X đỏ trên nhãn "góc kín"; con dấu "✗ SAI" đỏ xoay nghiêng đập xuống khi hành động sai hiện ra.
- **Số liệu thành hình**: hàng 8 bàn chân, 1 chân tô vàng, kèm thẻ "12,9 %" và dòng giải thích; thẻ thân nhiệt "≥ 40,6 °C" có dòng phụ mức bình thường. Con số đọc trong lời ("cứ 8 ca thì hơn 1 ca") khớp với hình.
- **Gió**: vài nét lượn sóng trắng bay ngang để chỉ "thoáng gió".
- **Phụ đề**: 1 đến 3 tiếng mỗi lần, chữ trắng đậm viền đen, tiếng đang đọc màu vàng, đặt khoảng 74% chiều cao khung (trên vùng nút của TikTok), cỡ lớn. Tương đương `phu_de_tung_tu.py` của studio.

## Dàn ý (16 cảnh)

| Giây | Cảnh | Việc kể |
|---|---|---|
| 0 đến 3,9 | Ngang, cận vừa: chó căng xích, thanh "30 cm" tới bóng mát, đồng hồ 13:00 | Mở bằng nghịch lý: sáng cột trong bóng mát, trưa nằm giữa nắng |
| 3,9 đến 8,5 | Chó đứng rướn, xích căng; quay lại khung "30 cm" | Xích không đứt, chó không giật, chỉ thiếu đúng 30 phân |
| 8,5 đến 12,0 | Từ trên cao, tua nhanh 08:20 → 12:20 → 13:00, bóng trượt đi | Mặt trời đi, bóng đi, sợi xích đứng yên (nguyên nhân thấy bằng mắt) |
| 12,0 đến 21,1 | Từ trên: vòng tầm với vẽ dần, nhãn "mát cả ngày", "thoáng gió", X "góc kín"; rồi toàn cảnh lưới che nắng | Cách sửa 1: chọn chỗ cột, căng lưới |
| 21,1 đến 32,8 | Cận chén: chén nhựa bị gạt đổ, 13:00 → 16:30 nước khô; thay chén nặng, thêm chén dự phòng có đá | Vấn đề 2 và cách sửa 2 |
| 32,8 đến 41,4 | Chó nằm thở, hàng 8 bàn chân, thẻ 12,9 % | Gỡ ngộ nhận: không chạy nhảy vẫn say nắng |
| 41,4 đến 46,2 | Chính diện, 16:30, thẻ thân nhiệt | Dấu hiệu và ngưỡng say nắng |
| 46,2 đến 49,7 | Chủ trùm khăn ướt lên lưng, dấu "✗ SAI" | Hành động sai thường gặp |
| 49,7 đến 55,6 | Vòi nước dội mình chó, nhãn "tránh mũi, miệng", "→ thú y liền" | Hành động đúng, theo thứ tự |
| 55,6 đến 63,0 | Lại 13:00, cùng góc sân, đủ lưới, 2 chén, gió, "dư 30 cm" | Tóm tắt bằng chính khung mở đầu, nay đã sửa |
| 63,0 đến 66,3 | Thùng giấy có gà con ló đầu, dấu "?" | Gợi tập sau của loạt |

## Cách viết lời

- Giọng miền Nam nói chuyện ("vô", "nha", "liền", "nhẹ hều"), câu rất ngắn, không chào, không giới thiệu kênh.
- Mở bằng hai mệnh đề đối nhau có giờ và chỗ cụ thể, rồi chốt bằng một con số ("thiếu đúng 30 phân").
- Mỗi vấn đề đi đúng một nhịp: thấy hậu quả trên hình → nguyên nhân một câu → cách sửa có đồ vật cụ thể → nhãn tên đồ vật.
- Một câu hỏi thay lời người xem để chuyển sang phần gỡ ngộ nhận ("Nhưng nó đâu có chạy nhảy gì, sao mà say nắng?").
- Hành động sai được gọi tên bằng một chữ ("Sai.") rồi nói ngay việc đúng, có thứ tự và có điểm dừng ("rồi đưa đi thú y liền").
- Kết bằng cảnh lặp lại khung mở đầu ở cùng giờ, liệt kê lại các thứ đã sửa, rồi một câu gợi tập sau.

## Thư viện đã dựng (kiểu cảnh `to-manh`, 2026-12-10)

Dựng theo bản phân tích trên, nằm trong `assets/diorama3d/`, chạy trong kiểu `dio`. Trường `kieu` của cảnh trong `scenes.json` là `to-manh` (hoặc `tomanh`); `build_mau.py` dựng trang riêng: một renderer `to_manh.js`, không bàn tay, không khung tiêu đề (CSS ẩn `.scene`), phụ đề cụm ngắn của `inject.py --cum-ngan` (1 đến 3 tiếng, từ khóa tô đỏ, chân chữ ở 74% chiều cao khung) nên khớp kiểu phụ đề của clip mà không cần `phu_de_tung_tu.py`.

| File | Việc |
|---|---|
| `to_manh.js` | `stage` (không tone mapping, ánh sáng môi trường tím nhạt, mặt trời có bóng thật), `mat` (`MeshToonMaterial` ba bậc sáng, vùng quay lưng sáng cho 0), `vien` (viền tối kiểu inverted hull, pháp tuyến làm trơn theo vị trí để không hở ở cạnh hộp; mesh có `userData.khongVien` thì bỏ qua) |
| `con_vat.js` | `cho` và `meo` (cùng bộ xương, bảng kích thước riêng từng loài; mèo nhỏ hơn, thân ngắn, đầu và mắt to, tai nhọn, râu, đuôi dài khoang vằn, mắt xanh lục, tư thế thêm `vuon`; mèo không có xích). `cho`: chó có khung xương, chân hai đoạn đặt bàn chân xuống đất bằng IK, thở, chớp mắt, tai, đuôi, hàm, lưỡi, vòng cổ. Tư thế `dung`, `nam`, `ngoi`, `ngu`, `ruon`, `cui`, `tho`; `keys([[t, tư_thế, {x, z, ry, dur, walk, ...}]])` chuyển mượt giữa các tư thế, `walk: true` thì chân bước. `xich`: sợi xích nhiều mắt nối vòng cột với cổ chó, võng theo độ chùng. Mọi thứ là hàm của `t` |
| `san_nha.js` | Góc sân: nền gạch, tường vàng, cửa sắt xanh, cột đá có vòng sắt (`san.ring` là điểm buộc xích), chậu cây, `luoi` (lưới che nắng căng ra theo `set(u)`), `chen` (chén nhựa nhẹ bị gạt đổ bằng `lat(t)`, chén inox nặng). Tường trái và mái hiên là khối chỉ nhả bóng, không vẽ hình |
| `anh_nang.js` | `ngay(st, [[t, "HH:MM", {dur}], ...])`: mặt trời đổi hướng và độ cao theo giờ (bóng tường dài lúc sáng, rút dần về trưa), màu nắng ấm lúc thấp, kèm đồng hồ trên hình tua theo mốc |
| `nhan_vang.js` | `nhan` (nhãn vàng có đường dẫn và chấm bám vật 3D, `phu` là dòng phụ), `thanhDo`, `vongDut` (vòng tầm với nét đứt vẽ dần trên nền), `dauX`, `conDau` (con dấu SAI đập xuống), `hangChan` (hàng biểu tượng bàn chân tô dần và thẻ số), `gioThoi` (nét gió); `chay(t, camera)` mỗi khung |
| `canh_cho.js` | `dung(st, {...})`: dựng thế giới sân + chó (hoặc mèo với `con: "meo"`, không xích) + lưới + chén + mặt trời một lần; mỗi cảnh gọi lại với cùng tham số rồi chỉ đổi góc máy (`may3d.js`), giờ, tư thế và nhãn |

Cách dùng: `new_project.sh PROJECT portrait dio` (chép sẵn mọi `diorama3d/*.js`), `scenes.json` với `"kieu": "to-manh"`, viết `PROJECT/canh_src/<id>.js` rồi chạy các bước dựng từng cảnh trong `references/canh-3d-ba-kieu.md`. Mẫu chạy được ở `assets/diorama3d/vi-du/to-manh.md` (kịch bản 8 cảnh `scenes.json` và `s01.js` đến `s08.js` gộp một file, lệnh tách ở đầu file; mốc hành động trong từng cảnh lấy từ `moc_tu.py` của giọng thật, đổi lời thì chỉnh lại). Đặt mốc nhãn theo từ đọc: chạy `moc_tu.py PROJECT` và đọc giây của từ trừ `visual_start` của cảnh.

Chạy trọn video mẫu (2026-12-10, môi trường không GPU, 4 nhân): 8 cảnh (7 cảnh chó và cảnh 8 có mèo), 33,0 giây, giọng Mai Anh, nhạc `vui`; `new_project.sh . portrait dio`, `tts.py`, `moc_tu.py`, `build_mau.py`, `dung_tung_canh.py render`, `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `inject.py --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, 0 đoạn hình đen). Thời gian render: `dung_tung_canh.py render` cả 7 cảnh chó mất 197 giây cho 29,3 giây video (khoảng 6,7 giây máy cho 1 giây video) ở lần đo thứ hai, 312 giây (khoảng 10,7) ở lần đo đầu với cùng mã cảnh; lần chạy 8 cảnh (33,0 giây) mất 3 phút 42 giây (khoảng 6,7), một lần đo; chưa rõ vì sao lệch, nên coi là khoảng 7 đến 11 giây máy cho 1 giây video. Chưa ai nghe lại âm thanh; hình đã xem bằng ảnh khung từng cảnh.

Quy tắc như kiểu `dio` thường: render chạy nền (không thêm `&` trong lệnh đã chạy nền, nếu không tiến trình bị hủy khi lệnh cha thoát), báo người dùng thời gian render ở bước 0.

## Giới hạn đã biết

- Có hai loài: chó (dáng corgi) và mèo (xám, bụng kem, vòng cổ xanh); màu lông đổi được bằng tuỳ chọn `cam`. Chưa có mèo ngồi liếm chân, mèo cong lưng, gà con, chim: cần thêm tư thế hoặc dựng trên bộ xương khác. Thân mèo là một ống cứng nên không uốn lưng được.
- Con vật chưa có tư thế bị trùm khăn, đứng chờ dội nước, hay hất chân gạt vật (cảnh `s05` mẫu dùng tư thế `cui` và hẹn giờ `lat` của chén). Tia nước từ vòi: `world.js` có `stream`, chưa nối vào `to_manh.js`.
- Viền chỉ là lớp vỏ lật mặt: dày đều theo đơn vị cục bộ của từng mesh, không đổi theo khoảng cách máy. Chi tiết nhỏ (mắt) tắt viền bằng `userData.khongVien`.
- Chất liệu `to_manh` không dùng được chung với `world.js` (đất sét, `MeshStandardMaterial`) trong một cảnh vì ánh sáng khác nhau; mỗi cảnh chọn một kiểu.
- Con số trên nhãn là chữ cứng trong mã cảnh: đưa vào `on_screen` để kiểm chứng (xem `canh-3d-ba-kieu.md` mục chữ viết cứng). Hồ sơ nên dùng: `suc-khoe.md` với nội dung chăm sóc vật nuôi (kiểm chứng mức cao, nguồn thú y). Số liệu của clip gốc (tỉ lệ say nắng không do vận động, ngưỡng thân nhiệt, lời khuyên không trùm khăn ướt) chưa kiểm chứng ở đây; video thật dùng chúng phải qua agent kiểm chứng. Kịch bản mẫu cố ý chỉ nói điều quan sát được (bóng đổi chỗ, chén nhẹ dễ đổ, lưới cho bóng), không có số liệu y khoa.
