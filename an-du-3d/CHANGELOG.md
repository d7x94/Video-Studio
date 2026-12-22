# Nhật ký thay đổi an-du-3d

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
