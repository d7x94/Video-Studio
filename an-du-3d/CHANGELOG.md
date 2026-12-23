# Nhật ký thay đổi an-du-3d

## [0.3.0] - 2026-12-23
Rút từ video "Đèn lồng và đàn thiêu thân" (67 giây).

### Thêm
- `thuvien/den.py`: sân nhà ban đêm, đèn lồng có tay chân, thiêu thân, đạo cụ. Ví dụ `vi-du/den-long/`.
- Bộ dựng: chất liệu 17 (lụa đèn lồng) và 18 (gạch Bát Tràng); đèn điểm tối đa 20 (trước là 6).
- `DU_AN/thuvien/`: vật riêng của dự án, được ưu tiên hơn thư viện của skill.
- `kiem` đo thêm cỡ khung, khung/giây, độ dài, độ to và đỉnh âm của bản cuối.
- Danh sách "Soi khung" và quy tắc rút gọn không đổi nghĩa trong `references/`.

### Đổi
- `thu`: chia trang `build/thu_N.jpg` (8 cảnh một trang), có cache theo cảnh, nhận mã cảnh (`thu s03,s07`).
- `giao`: gói nguồn bỏ bản dựng tạm trong `build/` (giữ `build/audio_goc`), ghi phiên bản skill.
- Quy trình: agent chấm khung ở bước bản nháp, trước khi dựng bản cuối.

### Sửa
- Biển nhiều dòng: dấu tiếng Việt không còn đè dòng trên.
- `vi-du/den-long`: hai cảnh kết lấy mốc theo lời đọc, không ghi cứng giây (lồng tiếng lại thì hình từng lệch lời khoảng 0,9 giây).
- `giao`: dự án mở lại từ gói nguồn không còn bị ghi hai file `phien-ban-an-du-3d.txt` vào zip.

### Đã thử
- `vi-du/bao-gao` (18 giây): `tieng`, `thu`, `nhap`, `cuoi`, `kiem`, `giao` chạy trọn; `kiem` còn một mục `[XEM]` độ bão hòa 0,58 (khoảng 0,25 đến 0,55).
- Ảnh tĩnh so với 0.2.0 ở các giây 1, 4, 7,5, 10,5, 14 giống hệt; giây 17 khác do cỡ chữ biển hai dòng.

## [0.2.0] - 2026-12-22
- Thay bộ dựng Three.js bằng bộ render C++ riêng (`engine/`), cảnh viết bằng Python (`canh.py`) trên thư viện nhân vật, bối cảnh `thuvien/`. Dự án cũ viết bằng `canh.js` không chạy được với bản này.
- Hiệu ứng mềm: lửa, khói bụi, hạt sáng, sương.
- `soi.py`: biển bị cắt hoặc dưới phụ đề, cảnh quá dài, gợi ý giây cần soi chớp hình.
- `giong.py`: đọc lại câu máy nghe lệch, ghép vào đúng khe cũ; bản đọc lại cũng rút khoảng lặng theo `rut_lang`, đổi lời thì không dùng lại tiếng cũ.
- Bài học nội dung và đa dạng hình trong `references/`.
- Video mẫu mới `vi-du/bao-gao` thay "Cái lu thủng".

## [0.1.0] - 2026-12-22
- Bản đầu: bộ dựng Three.js, phụ đề sáng từng tiếng, nhạc và tiếng động bằng code, một lệnh `chay.py`, đo clip so với mẫu.
- Phân tích clip mẫu 123 giây, công thức kịch bản, ngữ pháp hình.
