# Lỗi đã gặp

- Ảnh bìa: TikTok chỉ hiện y 240..1680 (dải xám trên dưới ở màn sửa bìa), chân nhân vật chibi gần đáy khung bị che; khung chụp tối làm bìa xám. Làm bìa bằng `anh_bia.py` (0.3.0): `--thu 8` chọn khung sáng, rõ mặt; đáy khung đặt ở y 1680, `--phong` cho mặt to, chữ tự tránh mặt (`--vi-tri tren|duoi` để ép); xem `qa/bia_kiem.jpg`. Chi tiết ở `references/anh-bia-tiktok.md`.
- Hộp bao nhân vật trong kiểm bố cục rộng hơn hình thấy (nón lá, giỏ, gậy); cảnh đông người chỉ dùng cỡ máy rất rộng hoặc rất cận, chi tiết ở `references/series-nhieu-tap.md`.
- Vai trẻ em có `toc_do` mặc định thấp hơn người lớn: đặt cùng `toc_do` khi hai người đi chung.
- Bản kịch bản đã duyệt phải lưu vào tài liệu dự án ngay; phiên dài bị nén ngữ cảnh sẽ mất bản duyệt.
- Cảnh dài đi qua nhiều khu (đổi bối cảnh bằng cú cắt máy quay): đồ vật và cây của từng khu bọc trong nhóm riêng, bật tắt bằng hàm theo `t` (`zoneAt(t)`); không bật sẽ thấy đồ khu khác lọt vào khung. Mỗi nhân vật chỉ khai một khu, có `from`/`until`. `kiem_nhanh.py` báo `NGUOI-BI-CAT` thì dời điểm xuất phát của nhân vật hoặc `x`, `z` máy quay trước, không hạ nhân vật.
- `uoc_luong.py` báo thiếu hơn 10% so với mục tiêu: thêm câu ngắn (mỗi câu 8 đến 12 âm tiết) thay vì đổi `speed`; sửa lời xong phải chạy `chay.py DU_AN --mo-khoa` rồi `tts` lại, và chạy lại `cue.py` (mốc phụ thuộc lời).
- Hai chữ bật liền nhau đè nhau: rút ngắn chữ đầu hoặc dời chữ sau; đo bằng ảnh chụp tại mốc `CUE`, không đoán.
- Xem lại cả video sau render bằng vài khung cố định (đầu, giữa, cú lật, cuối) ghép một ảnh: `ffmpeg -ss GIÂY -i video -frames:v 1` rồi `hstack`; đủ để bắt khung phụ đề, chữ bật, nhân vật bị cắt mà không phải xem hết video.
- Bố cục báo `NGUOI-BI-CAT` khi nhân vật đứng yên: mép trái khung = `x` máy quay trừ `540/z`, mép phải cộng `540/z` (`z` là độ phóng). Để nhân vật ngoài cùng cách mép ít nhất 150 đơn vị thế giới, hoặc hạ `z`. `PHU-DE-CHE-MAT` ở khổ dọc: `cum_y` 0.74 (vùng đường) và hạ `y` máy quay khoảng 130 thì hết che mặt.
- Dấu gạch ngược bị nhân đôi khi dán mã vào HTML: `lap.py` đã dùng hàm thay thế, đừng tự dán bằng `re.sub` với chuỗi thay thế.
- Phần tử tắt `display:none` ở thẻ gốc con chó khiến nó biến mất khi ngồi: `K.dog` đã bỏ ẩn gốc `sitroot`; làm con vật khác thì giữ đúng cấu trúc `data-d` (tail, legFF, legFN, legBF, legBN, body, head, ear, mc, mo, wl; tư thế ngồi: stail, shead, sear, smc, smo).
- Máy quay cuối cảnh ngã phải trừ chỗ cho nhân vật ngã sang trái, không thì nhân vật lệch khỏi khung.
- `vai/` và `tinh-cach/` là bản chụp của `video-studio`, chỉ để `inject.py` sinh `tinh-cach.js`. Các lệnh `vai.py kiem`, `kiem-casting`, `danh-sach`, `xuat` cần dàn line-art, chibi, 3D nên không chạy trong chibi25d (báo lỗi `node`): nhân vật mới khai ở `vai-moi.json`, không qua casting. `vai.py tinh-cach` và `ap-giong` vẫn dùng được.
- Khối chữ rơi xuống: đừng kéo dài chiều cao theo độ cao rơi (cột chữ biến thành thanh dài từ đỉnh khung xuống đất khi đang rơi); chiều cao khối cố định, chỉ dời `y` bằng `K.roi`.
- Nhân vật đứng trên vật cao dần (bậc thang): đặt `Plan` đi bộ, `y` ép bằng `K.yTheo`; để `kiem_nhanh.py` báo 0 LỖI rồi mới `chup`. Chữ trong khối chỉ hiện khi cả hộp chữ nằm trong khung (`K.trongKhung`), không thì `hyperframes check` báo `text_box_overflow` ở mép.
- Cảnh có hai giọng: giọng người kể chậm làm video dài hơn mục tiêu; chạy `uoc_luong.py` sau `tts.py` (in tốc độ nói thật) rồi tăng `speed` của giọng chậm, đọc lại bằng `chay.py DU_AN --tu tts` sau `--mo-khoa` nếu đã khóa.
- Nếu `hyperframes check` báo `page_error` thì chạy `node --check` trên khối script module (`lap.py` đã làm).
