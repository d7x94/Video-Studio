# Giọng đọc VieNeu-TTS v3 Turbo

Giấy phép Apache-2.0. Âm thanh 48 kHz. Chạy CPU qua ONNX (int8 nếu CPU có VNNI, không thì fp32). Có watermark âm thanh mặc định. Liệt kê lại trong môi trường hiện tại: `python3 SKILL/scripts/tts.py --list-voices`.

Mặc định của người dùng: **Mai Anh**.

| Giọng | Giới | Miền | Phong cách | Gợi ý dùng |
|---|---|---|---|---|
| Mai Anh | Nữ | Bắc | Tin tức | Mặc định; sức khỏe; người kể mặc định của "quy tắc quỷ dị" (tốc độ 0,92) |
| Minh Đức | Nam | Bắc | Tin tức | Thủ tục |
| Thùy Dung | Nữ | Nam | Tin tức | Sức khỏe, khán giả phía Nam |
| Minh Triết | Nam | Nam | Tin tức | Thủ tục, khán giả phía Nam |
| Trúc Ly | Nữ | Bắc | Tự nhiên | Kiến thức, review |
| Hải Đăng | Nam | Bắc | Tự nhiên | Kiến thức |
| Adam bựa | Nam | Bắc | Tự nhiên | Review phong cách vui |
| Ngọc Huyền | Nữ | Bắc | Giọng đọc tự nhiên | |
| Đoan Trang | Nữ | Bắc | Tự nhiên | |
| Phạm Tuyên | Nam | Bắc | Tự nhiên | |
| Xuân Vĩnh | Nam | Bắc | Tự nhiên | |
| Quốc Tuấn | Nam | Bắc | Tự nhiên | |
| Quang Sơn | Nam | Trung | Tự nhiên | Khán giả miền Trung |
| Ngọc Trân | Nữ | Trung | Tự nhiên | Khán giả miền Trung |
| Adam | Nam | Nam | Giọng đọc tự nhiên | |
| Thiện Minh | Nam | Bắc | Kể chuyện | Kể chuyện |
| Thiền Tâm Đức | Nam | Bắc | Kể chuyện | |
| Thanh Bình | Nam | Bắc | Kể chuyện | |
| Ngọc Linh | Nữ | Bắc | Kể chuyện | Kể chuyện |
| Thái Sơn | Nam | Nam | Kể chuyện | Kể chuyện, phía Nam; dùng làm người kể khi nhân vật có giọng riêng (tốc độ 1.1, xem Lưu ý) |
| Thục Đoan | Nữ | Nam | Kể chuyện | Kể chuyện, phía Nam |
| Quỳnh Anh | Nữ | Bắc | Đọc truyện | |
| Mỹ Duyên | Nữ | Nam | Đọc truyện | |
| Đức Trí | Nam | Nam | Đọc truyện | |
| Kim Thanh | Nữ | Nam | Đọc truyện | |

## Lưu ý

- Mỗi lần đọc lại một câu cho kết quả hơi khác (lấy mẫu ngẫu nhiên): thời lượng có thể lệch vài trăm ms. Luôn chạy lại `inject.py` sau khi đọc lại.
- Đọc sai một từ: sửa cách viết trong `narration` (viết đầy đủ, viết số bằng chữ, tách từ ghép nước ngoài) rồi đọc lại cảnh đó với `--only`.
- VieNeu hỗ trợ nhân bản giọng từ đoạn thu âm 3 đến 8 giây (`ref_audio`), chưa tích hợp vào `tts.py`. Chỉ dùng giọng của người đã đồng ý.
- Tốc độ chỉnh bằng `speed` (0.85 đến 1.15), áp bằng bộ lọc atempo của ffmpeg sau khi đọc. `speed` ở đầu `scenes.json` áp cho cả bài; một cảnh có thể có `speed` riêng (cùng khoảng) để đọc chậm câu quan trọng hoặc nhanh câu chuyển ý. `--speed` khi chạy lệnh ghi đè mọi cảnh. Đổi `speed` của một cảnh thì phải đọc lại cảnh đó bằng `--only`.

## Chỉ đạo giọng theo cảnh

Giọng máy nghe "đọc" thay vì "nói" chủ yếu vì nhịp đều đều. Hai trường tùy chọn của từng cảnh trong `scenes.json` sửa việc này mà không cần mô hình hỗ trợ gì thêm:

- `pause_before`: số giây nghỉ trước cảnh, thay khoảng nghỉ mặc định (0,35 giây giữa hai cảnh, 0,4 giây trước cảnh đầu). Từ 0 đến 1,5. Đổi trường này không cần đọc lại: chạy `tts.py scenes.json . --retime` (giữ nguyên file tiếng đã có, chỉ tính lại `timeline.json` và `voiceover.wav`) rồi `inject.py` cho từng khổ.
- `speed`: tốc độ riêng của cảnh, như trên.

Dùng có chủ ý, mỗi chỗ một lý do:
- Nghỉ dài hơn (0,6 đến 0,9 giây) trước câu đảo ý ("Nhưng..."), trước con số hay khuyến cáo chính, và trước câu kết. Video 60 giây thường chỉ cần 2 đến 3 chỗ như vậy; nhiều hơn nghe như kịch.
- Nghỉ ngắn hơn (0,15 đến 0,25 giây) giữa hai cảnh cùng một mạch liệt kê.
- `speed` 0,9 đến 0,95 cho cảnh có khuyến cáo, số liệu hay thao tác người xem phải nhớ; không dùng dưới 0,9 cho cả bài.
- Khoảng nghỉ trước cảnh nằm trong thời gian hình của cảnh trước, nên cảnh trước giữ hình lâu hơn tương ứng; rút ngắn khoảng nghỉ thì cảnh trước ngắn lại. Video `ve-net` đổi khoảng nghỉ xong phải chạy lại `ve_net_kiem_tra.sh` (khi thử, cảnh 2,2 giây có hình đồng hồ 8 nét bị báo `KHONG KIP`).

## Tốc độ đọc và tên riêng

- Hải Đăng, tốc độ 1.0: khoảng 4,2 tiếng mỗi giây, đo trên một job khui hàng (14 đoạn, 243 tiếng trong 57,5 giây lời đọc, chưa tính khoảng nghỉ giữa cảnh). Nhanh hơn ước tính của Mai Anh trong `agents/bien-kich.md`; chia ngân sách lời theo giọng thực tế, chưa đo các giọng khác.
- Hải Đăng, tốc độ 1.05, có `rut_lang` 0,3 (`references/chi-tiet-buoc.md` mục Bước 4): khoảng 4,7 tiếng mỗi giây trên video mẫu 3 cảnh câu ngắn (một lần đo). Quy trình Claude Duet người dùng gửi ghi 4,42 từ mỗi giây trên 6 video 60 giây cùng cấu hình (họ đo, studio chưa đo lại), tức khoảng 258 đến 268 tiếng cho 60 giây. Chia ngân sách lời theo số này rồi so với `timeline.json` sau lần lồng tiếng đầu.
- Thái Sơn làm người kể, Hải Đăng đóng nhân vật (một video hài 60,1 giây, 14 cảnh: 9 cảnh kể, 5 cảnh thoại ngắn, đo 2026-12-19): Thái Sơn đọc chậm hơn Hải Đăng cùng tốc độ. Ở tốc độ 0.95, 208 âm tiết cho 67,4 giây (quá dài), ở 1.1 cho 60,1 giây; đo trên 9 cảnh kể: 3,43 âm tiết mỗi giây cho mỗi đơn vị `speed` (3,77 ở 1.1; 3,26 ở 0.95), đã gồm khoảng lặng đầu cuối từng cảnh. Chưa có phản hồi của người dùng về độ rõ ở 1.1. Cảnh thoại ngắn (1 đến 2 giây) của Hải Đăng 1.05 đo 3,98 âm tiết mỗi giây, thấp hơn mức tính theo bài dài vì mỗi cảnh có khoảng lặng cố định. `uoc_luong.py` (chibi2dnew) dùng hệ số riêng từng giọng (`RATE_GIONG`) và `voice`, `speed` của từng cảnh.
- Nhiều giọng trong một video: mỗi cảnh trong `scenes.json` có thể có `voice` và `speed` riêng (`tts.py` đọc `voice` của cảnh trước, rồi đến `voice` ở đầu bài). Lời của nhân vật viết thành cảnh riêng chứa đúng câu nhân vật nói (không có "anh quát:"), người kể là các cảnh còn lại. Nghe thử trước khi chốt: `python3 chibi2dnew/scripts/mau_giong.py --cau "câu" --giong "A,B"` hoặc `--doan DOAN.json` (phân vai).
- Lời cho clip 60 giây, không `rut_lang`, tốc độ 1.0, 12 cảnh (hai cảnh có `pause_before` 0,7), đo trên 6 video "quy luật kỳ lạ" ngày 15/12/2026: Hải Đăng 227 đến 239 tiếng cho 58,8 đến 62,1 giây (5 video, kể cả khoảng nghỉ); Ngọc Linh 206 tiếng cho 57,6 đến 58,3 giây (1 video, đọc hai lần). Bản đầu của loạt này viết 172 đến 186 tiếng kèm `rut_lang` 0,3 chỉ được 41 đến 48 giây, phải viết thêm và lồng tiếng lại.
- Tên thương hiệu lẫn chữ hoa thường hay chỉ số (OBgE, SPF50+): trong `narration` đánh vần từng chữ cái hoặc viết theo cách đọc ("ô bê giê e", "ét pê ép năm mươi cộng"), chữ chuẩn để ở `subtitle`. Chưa kiểm được bằng tai trong phiên, nên nhờ người dùng nghe lại.
- Chữ viết tắt (đo trên Hải Đăng, tốc độ 1.0): viết có gạch nối kiểu "H-D-M-I", "H-D-R" bị đọc rời từng chữ, chậm và nghe ngắt quãng; người dùng đã báo cả hai. Bảng cách viết liền đã dùng sau khi sửa (người dùng chưa xác nhận lại bằng tai):

| Chữ chuẩn (`subtitle`) | `narration` | Ghi chú đo |
|---|---|---|
| HDMI | hát đê em ai | câu "Cáp ... hai mét" 2,2 giây thay vì 3,4 giây khi viết "H-D-M-I" |
| HDR | hát đi rờ | câu thử 3,3 giây thay vì 4,6 giây khi viết "H-D-R" |
| 4K, 8K | bốn ca, tám ca | |
| QR | kiu a | đã dùng trong một video khui hàng (Hải Đăng), người dùng chưa xác nhận lại bằng tai |
| XL (cỡ áo) | sai ích xì eo lờ | đã dùng trong cùng video, chưa xác nhận bằng tai; chưa so thời lượng với biến thể khác |

  Cách chọn cách viết cho một viết tắt mới: đọc thử 4 đến 6 biến thể trong cùng một câu mẫu rồi so thời lượng, bản viết liền ngắn hơn rõ rệt so với bản đánh vần; thời lượng chỉ là chỉ báo thô (đếm khoảng lặng bằng `silencedetect` không phân biệt được các bản), nên vẫn nhờ người dùng nghe lại và ghi kết quả vào bảng. Tên thương hiệu nước ngoài (Belkin, Foxconn) chưa kiểm bằng tai: đã viết phiên âm "Bel-kin", "Fốc-con", kết quả chưa được người dùng xác nhận.
- Chữ phiên âm có dấu mũ đứng một mình như "Kây" (đọc K): giọng Hải Đăng đọc thêm âm thừa, Whisper nghe ra "circumflex"; người dùng báo đọc lỗi tên "K&F Concept" (2026-12-08). Viết "Cây" thay "Kây". Cách viết đã dùng: "Cây en ép Con sép" (Whisper nghe "cây NF Concept", không còn âm thừa; người dùng chưa xác nhận bằng tai). Viết tiếng Anh "Kei and F Concept" cũng không có âm thừa, Whisper nghe đúng "K&F Concept", là phương án dự phòng.
- Kiểm cách đọc tên riêng bằng máy trước khi gửi người dùng nghe: đọc thử 4 đến 6 cách viết trong **cả câu thật** của cảnh (đọc rời một cụm cho kết quả khác), rồi `python3 SKILL/scripts/nghe_thu.py thu-doc/audio/*.wav` (cần `bash SKILL/scripts/setup.sh --dich` và `python3 SKILL/scripts/lay_whisper.py medium`). Bỏ cách viết nào Whisper nghe ra chữ chen vào; chọn cách cho chữ gần đúng nhất. Whisper cũng nghe sai từ thường ("nam châm" thành "năm trăm"), nên chỉ xét đoạn tên riêng. Gửi người dùng file mp3 của cách đã chọn và một cách dự phòng.
