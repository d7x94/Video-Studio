# Nhật ký thay đổi thu-bong-3d

## [0.3.0] - 2026-12-28
### Thêm
- `thuvien/lang_bac.py`: làng Bắc Bộ (sân gạch, nhà ngói ba gian, cổng làng, đình, bến sông, làng xa lên đèn, dây phơi, cây đa, đào, hòe, rơm, đèn). Tách từ một dự án 100 giây về tranh Đông Hồ, bỏ phần riêng của truyện; cổng làng nhận chữ tùy ý, dây phơi nhận ảnh do dự án vẽ. Đã chụp thử khung cả hai khổ, chưa dựng trọn một video bằng thư viện này.

## [0.2.0] - 2026-12-28
### Thêm
- Giao một khổ: `bang`, `xem`, `cham`, `giao` nhận `doc` hoặc `ngang` (trước chỉ `dung`, `tron`, `bia`, `xem`). Khổ không chọn không bị chấm, không bị kiểm, không vào gói giao. Không ghi khổ thì vẫn cả hai. Gõ sai tên khổ thì dừng, trước đây làm cả hai. `giao` dừng khi `bang-phan-canh.md` thiếu khổ sẽ giao, và không đưa `qa/cham.md` vào gói khi bảng đó chưa chấm đủ khổ.
- `thu_bong.bia_chu`: `bia` tự chèn tiêu đề trong vùng an toàn; `giao` dựng lại ảnh bìa khi có khai trường này.
- `cham` cảnh báo khung tối bất thường, in ra giây (không tính vào 7 yếu tố).

### Sửa
- `loi` ước khoảng cách câu vặn gồm cả khoảng nghỉ và `giu_cuoi`, cảnh báo trên 13,5 giây. Trước đây một bài 100 giây qua `loi` nhưng thu xong đo ra 15,9 giây; công thức mới ước 16,9 và chặn từ đầu. So với giọng thật trên bài đó và mẫu `cho-noi`, ước lệch nhiều nhất +1,0 giây.

## [0.1.0] - 2026-12-28
Bản đầu.

### Thêm
- Thư viện: thú bông (trâu, vịt, heo), máy một mạch hai khổ, đạo cụ khóa vào tiếng, chợ nổi, dòng nguồn.
- `scripts/thu_bong.py`: một lệnh từ soát kịch bản tới gói giao, chấm 7 yếu tố.
- Phân tích 2 clip mẫu (`references/phan-tich-clip-mau.md`).
- Mẫu `vi-du/cho-noi`, đoạn thử dưới 20 giây.
