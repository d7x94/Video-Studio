# Nhật ký thay đổi kinh-di-pov-3d

## [0.1.0] - 2026-12-20

Bản đầu tiên, chưa dựng video nào bằng skill này.

### Thêm
- `SKILL.md`: công thức kinh dị truyện luật góc nhìn thứ nhất, dựng 3D kiểu game (10 điều) và quy trình đánh số theo `video-studio`. Skill không chép script dựng của `video-studio`: cần cài cả hai.
- `references/phan-tich-4-clip-quan-net.md`: phân tích 4 clip mẫu khổ dọc (84, 116, 129, 155 giây) về khung hình, chuyển động, tạo hình nhân vật, hiệu ứng, âm thanh, chữ và phụ đề, bối cảnh, kèm số đo và mốc giây. Chỉ học cách làm, không dùng nội dung của clip mẫu.
- `references/mau-dac-ta.md`: mẫu sổ luật, danh sách cú máy, bảng chữ trong thế giới.
- `references/chuan-do.json` và `scripts/do_clip.py`: đo clip (cắt cứng mỗi phút, độ sáng, chuyển động máy, phụ đề, độ to) và so với khoảng của 4 clip mẫu.

### Đã thử
- `do_clip.py` chạy trên 4 clip mẫu: đạt cả bốn khoảng; chạy trên một clip thử tổng hợp (màu đổi, âm sin): thoát mã 1 và báo lệch độ sáng, phụ đề.

### Giới hạn
- Chưa chạy trọn một video mẫu theo quy trình; chưa đo thời gian render cảnh 3D dài ở 1080x1920.
- Âm thanh của clip mẫu chỉ phân tích từ phổ và độ to, chưa phân loại từng tiếng.
- `do_clip.py` dùng ngưỡng cố định; bản xuất nén mạnh có thể đếm thiếu phụ đề.
