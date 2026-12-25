# Nhật ký thay đổi hanh-trinh

Số phiên bản ghi ở `VERSION` và dòng "Phiên bản skill" trong `SKILL.md`, hai nơi phải khớp. Lịch sử trước bản này nằm trong `CHANGELOG.md` của repo, các mục 1.83.0 đến 1.92.1.

## [0.1.0] - 2026-12-25

### Thêm
- Skill riêng, tách từ chế độ "nhật ký hành trình" của `video-studio` 1.92.1. `scripts/hanh_trinh.py` giữ nguyên lệnh và định dạng `nhat-ky.json`, `so-hanh-trinh.json`: sổ và dự án cũ dùng tiếp được.
- `SKILL.md` chứa đủ quy trình và lệnh, không phải đọc `SKILL.md` của `video-studio`. Giọng đọc, khóa kịch bản, chuẩn âm, kiểm, đóng gói gọi script của `video-studio` (phải cài cả hai).
- Quy trình thêm: chạy lại `kiem` sau khi lồng tiếng, vì độ dài theo giọng thật khác ước lượng; ghi rõ khi nào `khoa_kich_ban.py cap-nhat` cần `--da-kiem-chung`.
- `so-moi` tự tạo thư mục dự án khi chưa có (trước đây dừng vì lỗi Python).
