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

## Áp vào studio

- Hồ sơ: `suc-khoe.md` cho nội dung chăm sóc vật nuôi (kiểm chứng mức cao; nguồn thú y). Cấu trúc 5 phần của hồ sơ khớp dàn ý trên: mở nghịch lý, vấn đề, hành động, khi nào đi khám, kết; dàn ý trên thêm phần gỡ ngộ nhận và cảnh lặp khung mở đầu.
- Kiểu hình gần nhất: `dio` (`references/canh-3d-ba-kieu.md`), khổ dọc. Một thế giới 3D dựng một lần, mọi cảnh là một góc máy (`may3d.js`) và một giờ trong ngày của cùng thế giới đó. Chữ trên hình qua lớp HTML như `shell.js`; nhớ đưa mọi chữ số trên hình vào `on_screen` để kiểm chứng (mục "Chữ viết cứng trong mã cảnh" ở `canh-3d-ba-kieu.md`).
- Phụ đề từng từ: `phu_de_tung_tu.py` (đang ghi cho chế độ video có sẵn; với `dio` chưa thử).
- Thứ chưa có trong `assets/diorama3d/` (2026-12-10), phải dựng và chạy thử trọn một video trước khi dùng:
  - con vật bốn chân (chó, mèo, gà con) có khung xương, thở hổn hển, thè lưỡi, nằm, đứng rướn, đi theo bóng;
  - chất liệu tô mảng có viền (ví dụ `MeshToonMaterial` của Three.js với lưới viền lật mặt) và bóng tím; `world.js` hiện dùng `MeshStandardMaterial` kiểu đất sét;
  - mặt trời theo giờ: hàm đổi hướng `DirectionalLight` theo chuỗi giờ, kèm đồng hồ HTML đổi số đồng bộ;
  - bộ nhãn: hộp vàng có đường dẫn chỉ vật 3D (chiếu tọa độ 3D ra màn hình mỗi khung), thanh đo, vòng tròn đứt nét trên nền, dấu X, con dấu SAI, hàng biểu tượng tỉ lệ;
  - đồ vật: cột xích và xích nhiều mắt, chén nhẹ và chén nặng, lưới che nắng, vòi nước có tia nước (`stream` của `world.js` dùng lại được).
- Số liệu clip đã nêu (tỉ lệ say nắng không do vận động 12,9 %, ngưỡng 40,6 °C, mức bình thường 38,1 đến 39,2 °C, không trùm khăn ướt): chưa kiểm chứng ở đây; video nào dùng phải qua agent kiểm chứng với nguồn thú y gốc.
