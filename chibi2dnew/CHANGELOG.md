# Nhật ký thay đổi chibi2dnew

## [0.4.1] - 2026-12-24

### Sửa
- `check_output.py`: đo riêng luồng hình. Trước đây hình thiếu khung mà tiếng còn đủ thì thời lượng tệp vẫn đúng nên không bị phát hiện; nay hình lệch timeline quá 0,5 giây là lỗi. Lệch quá 2 khung, hoặc tiếng và hình lệch nhau quá 0,15 giây, là cảnh báo. Đồng bộ từ `video-studio` 1.92.1.

## [0.4.0] - 2026-12-19

### Thêm
- Giọng Thái Sơn dùng được làm người kể (cùng Hải Đăng đóng nhân vật, mỗi cảnh một `voice`): hệ số tốc độ riêng trong `uoc_luong.py` (`RATE_GIONG`), ghi đo và khuyến nghị `speed` 1.1 vào `references/giong-doc.md` (nguồn: `video-studio/references/giong-doc.md`, đã đồng bộ).
- `scripts/mau_giong.py`: nghe thử giọng (cùng một câu nhiều giọng, hoặc ghép phân vai người kể và nhân vật thành một mp3) bằng chính `tts.py`, thay cho việc viết `scenes.json` tay.
- `assets/canh2d.js`: `K.khoi` (khối chữ), `K.roi` (vật rơi chạm đất đúng mốc), `K.yTheo` (ép `y` nhân vật theo hàm thuần của `t`, dùng cho bậc thang và ngồi lên vật), `K.trongKhung` (tắt chữ bị mép khung cắt).
- `vi-du/phu-de-roi-dau/`: ví dụ trọn bộ (hài meta, phụ đề thành khối chữ rơi, nhân vật leo bậc thang chữ, hai giọng, 60 giây).
- `SKILL.md`: mục nhiều giọng, chữ thành vật thể và leo bậc thang, đổi cảnh bìa không render lại, 3 mục "Lỗi đã gặp".

### Sửa
- `uoc_luong.py`: tính theo `voice` và `speed` của từng cảnh (trước chỉ theo tốc độ Hải Đăng nên video nhiều giọng sai khoảng 5%), số âm tiết cần thêm hay bớt tính theo tốc độ trung bình thực của bài.

### Đã thử
- Video mẫu `phu-de-roi-dau` (60,1 giây, 14 cảnh, 2 giọng, 2 nhân vật mới): `tts.py` 60,1 giây, `kiem_nhanh.py` 0 LỖI, `hyperframes check` không lỗi nghiêm trọng, `kiem_bo_cuc.py` ĐẠT (2 cảnh báo nhân vật bước vào khung), render bản cuối 372 giây (khoảng 6,2 giây máy cho 1 giây video, máy 2 nhân, không GPU), `check_output.py` ĐẠT (-14,1 LUFS), `anh_bia.py`, `package.py` chạy đủ. Ước lượng `uoc_luong.py` mới 60,9 giây so với thực tế 60,1 (cũ: 57,2).
- Sau khi đưa các hàm vào `canh2d.js`, dựng lại cảnh từ `vi-du/phu-de-roi-dau/canh.js` (đã dùng `K.khoi`, `K.roi`, `K.yTheo`, `K.trongKhung`): 14 khung chụp giống từng điểm ảnh với bản chưa tách hàm. Chưa render lại bản cuối sau khi tách hàm.
- Chưa thử: `mau_giong.py` với giọng ngoài Hải Đăng, Thái Sơn; `hang_doi.py` với video nhiều giọng; cài zip lên claude.ai.

## [0.3.0] - 2026-12-19

### Thêm
- `scripts/khung_phu_de.py`: phụ đề cụm ngắn trong khung nền tối bo tròn, chữ thường 62px, cụm có `tu_khoa` 96px vàng và phóng nhẹ lúc hiện (GSAP `fromTo`, không dùng CSS animation). Chạy lại nhiều lần không đổi thêm. `chay.py` tự gọi sau bước `lap` (mặc định bật; `chay.json` `"khung": false` để tắt; `"khung": {...}` để chỉnh cỡ, màu, độ phóng).
- `SKILL.md`: quy trình claim (`ma_khang_dinh.py gan`, `meta.nguon`), mục `tu_khoa`, mục khung phụ đề và quy tắc đặt chữ bật tránh dải phụ đề, thêm 4 mục "Lỗi đã gặp" (đồ vật theo khu, thiếu âm tiết, chữ bật đè nhau, xem lại video sau render bằng vài khung).

### Sửa
- `tao_giao.py`: `meta.hashtag` là chuỗi không còn bị tách từng ký tự (nhận cả chuỗi và danh sách); `credits.md` ghi nguồn khi `scenes.json` có `claims`, kể cả khi `meta.hu_cau` bị đặt nhầm là đúng (kèm cảnh báo), và báo khi có claims mà `meta.nguon` rỗng.

### Đã thử
- Chạy `chay.py --tu lap --den kiem-dung` trên video "Ba Thứ Đừng Theo" (8 cảnh, 61,6 giây): khung tự áp sau `lap`, `hyperframes check` không lỗi nghiêm trọng, `kiem_bo_cuc` ĐẠT; chạy lại `khung_phu_de.py` thì giữ nguyên.
- Cùng cấu hình khung (chạy bằng bản vá tay trước khi đóng gói thành script) đã render 61,6 giây trong khoảng 5 phút (2 nhân, không GPU), `check_output.py` ĐẠT, -14,1 LUFS, 0 đoạn đen; xem 3 khung hình cụm thường và cụm nhấn đều đọc được.
- Chưa thử: render lại sau khi đóng gói thành script (chỉ chạy đến `kiem-dung`), `hang_doi.py` với khung, cài zip lên claude.ai.

## [0.2.0] - 2026-12-18

### Thêm
- `assets/chung.js`: `K`, `M`, `META`, `Plan` (quỹ đạo theo tốc độ thật của nhân vật) và lớp debug lệch vị trí; `lap.py` tự dán khi `canh.js` không tự khai `const K` (video cũ chạy như trước), `chay.json` `"debug": true` bật lớp debug.
- `K.autoCam(tracks, opts)` trong `canh2d.js`: máy quay tự canh khung, giữ mọi nhân vật đang trong cảnh cách mép khung từ `margin` (mặc định 150), làm mượt theo thời gian, `on`, `zfix`, `bias` cho ngoại lệ.
- `kho_ve.py` vẽ sẵn dưa hấu, quả bóng, rào, bụi cây, cổng trường, sạp dưa, tờ giấy, bướm, sao, bỏ chữ trên biển hiệu nền (tránh `text_box_overflow`); `--tu ve` không còn làm mất đồ vật bổ sung.
- `scripts/uoc_luong.py`: đếm âm tiết, ước thời lượng lời đọc trước `tts.py`; `chay.json` `muc_tieu` làm bước `kiem` dừng nếu lệch quá 10%.
- `scripts/tao_giao.py` (tạo `metadata.md`, `credits.md` từ khối `meta` trong `scenes.json`, không ghi đè), `scripts/kiem_trung.py` (so tiền đề, cú lật, thông điệp với bản sao sổ video, cấm cụm mở đầu), `dong_so.py` dùng `meta` điền sẵn các cột.
- `scripts/hang_doi.py`: chạy nhiều dự án không giám sát, giai đoạn rẻ cho cả lô trước, giai đoạn đắt (render) nối tiếp, log từng dự án, bảng tóm tắt.
- `chay.py --mo-khoa` (chủ động xóa khóa kịch bản để khóa lại sau khi sửa lời; không tự mở khóa), `chay.json` `so_video`, `cam_mo_dau`.
- `SKILL.md`: mục "Sản xuất hàng loạt" gồm quy trình lô và phân vai model (haiku, sonnet, script).

### Sửa
- `uoc_luong.py` chạy được trên Python 3.11 (f-string lồng cùng loại nháy chỉ hợp lệ từ 3.12).
- `tao_giao.py` không ghi sẵn tên kênh hay hashtag riêng: thiếu `meta.hashtag` thì để dòng nhắc điền (bước `goi` dừng); `hu_cau` mặc định theo `claims` của các cảnh.
- `chay.py` báo cảnh báo khi `so_video` trỏ tới file không có (trước đó bỏ qua im lặng).
- `SKILL.md` ghi tốc độ đọc 0,91 là 2,3 đến 2,5 từ mỗi giây, sai; đo trên 3 video thật là khoảng 3,9 âm tiết mỗi giây.

### Đã thử
- Số đo tốc độ đọc và ước lượng thời lượng trên 3 video đã dựng (Mẹ Lén Theo Con, Ba Trông Sạp Dưa, Bà Tám Giữ Bóng): lệch từ -1,0 đến +1,4% (hằng số hiệu chỉnh trên chính 3 video này, chưa kiểm trên video thứ tư).
- Bản sao video "Bà Tám Giữ Bóng" thay máy quay tay bằng `K.autoCam`, `kiem_nhanh`: 0 LỖI ngay lần đầu sau khi đặt `on` cho nhân vật chưa vào cảnh.
- `hang_doi.py` một dự án (bản sao video 3, `canh.js` không khai `K`, dùng `K.autoCam`): giai đoạn 1 (`kiem` đến `chup`, gồm `kho_ve.py` mới và `lap.py` tự dán `chung.js`) đạt trong 71 giây; giai đoạn 2 (`render` đến `goi`) đạt trong 365 giây cho video 59,2 giây, `check_output.py` ĐẠT, -14,2 LUFS. Render chạy nền bằng `nohup` không `setsid` từ `hang_doi.py` bị hủy khi lệnh shell kết thúc; có `setsid` thì sống (đã ghi vào tài liệu).
- Chưa thử: `kiem_trung.py` với sổ video thật (chỉ thử trên sổ giả hai dòng), `hang_doi.py` với hai dự án trở lên, `setup.sh` trên máy mới, cài zip lên claude.ai.

# Nhật ký thay đổi chibi2dnew

## [0.1.1] - 2026-12-18

### Thêm
- `scripts/kiem_nhanh.py`: lắp cảnh và kiểm bố cục (bỏ qua `ve`), in gọn số LỖI, cảnh báo nặng và gợi ý; thoát 1 nếu còn LỖI. Để vòng sửa chạy rẻ, chụp và render chỉ sau khi 0 LỖI.
- `scripts/anh_nho.py`: gộp các khung `qa/snap/frame-*.png` thành một ảnh nhỏ `qa/snap/nho.jpg` có ghi thời điểm.
- `scripts/dong_so.py`: in sẵn dòng cho sổ video từ `scenes.json`, `chay.json`, `timeline.json`.
- `SKILL.md`: bước 7 và 9 dùng ba script trên; thêm ghi chú bố cục (`NGUOI-BI-CAT`, `PHU-DE-CHE-MAT`) rút từ video "Gà Gáy Lúc Ba Giờ".

### Đã thử
- Chạy cả ba script trên dự án thật "Gà Gáy Lúc Ba Giờ" (kiem_nhanh: 0 LỖI; anh_nho: 21 khung; dong_so: in đúng dòng). Quy trình `chay.py` không đổi. Chưa chạy lại `setup.sh` trên máy mới và chưa cài `chibi2dnew.zip` lên claude.ai.

## [0.1.0] - 2026-12-18

### Thêm
- Skill `chibi2dnew` độc lập với `video-studio`: chỉ khổ dọc 9:16, kiểu chibipy, nhân vật, con vật, đồ vật và bối cảnh mới vẽ bằng Python, dựng bằng HyperFrames.
- `scripts/kho_ve.py` (kho hình vẽ), `assets/canh2d.js` (máy quay bám nhân vật, nền cuộn vô hạn, vật bay, chữ bật, bụi, lớp "TUA LẠI", con chó), `scripts/cue.py` (cụm từ trong lời đọc thành giây), `scripts/lap.py` (lắp cảnh), `scripts/chay.py` (chạy cả quy trình), `scripts/tao_du_an.sh`.
- `vi-du/con-cho-cap-vi/`: video mẫu "Con Chó Cắp Ví" (56,7 giây) viết lại bằng các thư viện trên.
- `tools/dong_bo_chibi2dnew.sh` chép bản chụp các script nền từ `video-studio/` (TTS, inject, render, nhạc, chuẩn âm, kiểm tra, đóng gói) để skill chạy không phụ thuộc `video-studio` lúc chạy.

### Đã thử
- Video mẫu 56,6 giây giọng VieNeu Hải Đăng, chạy `chay.py` từ `kiem` đến `goi`: `hyperframes check` không còn lỗi nghiêm trọng, `kiem_bo_cuc.py` đạt (8 cảnh báo, không lỗi), render 452 giây (khoảng 8 giây máy cho 1 giây video, máy 2 nhân, không GPU), `check_output.py` ĐẠT, -14,2 LUFS.
- Ghi chú trong `SKILL.md`: lệnh kiểm casting của `vai.py` không chạy trong chibi2dnew (thiếu dàn line-art, chibi, 3D).
- Chưa thử: `setup.sh` trên máy mới (đã thử trên máy có sẵn `~/studio/.tools`: ghi `chibi2dnew.env`, không đổi `studio.env`), cài `chibi2dnew.zip` lên claude.ai.
