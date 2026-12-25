# Giới hạn và số đo

Số đo trước bản hanh-trinh 0.1.0 lấy lúc chế độ này còn nằm trong `video-studio` (1.83.0 đến 1.92.1); script chuyển sang giữ nguyên cách làm.

- Gỡ chấm: thông số lớp phủ đo trên một bản quay iPhone (592x1280, xoay trái). Vẫn còn vệt tròn rất mờ; máy, phiên bản iOS hay độ mờ khác thì chưa thử. Không tự tìm vị trí chấm.
- Gỡ chấm nhận lúc chấm bị chạm khi giữa chấm trắng đặc; game có nền trắng ở chỗ chấm thì bị coi là đang chạm và vá mờ cả vùng. Đặt chấm vào chỗ nền tối hoặc gỡ bằng tay đoạn đó.
- Không tự nhận ra màn hình điện thoại: người làm xem hai trang ảnh đầu, cuối và trang khảo sát.
- Script không tự biết đoạn nào hay: người làm chọn trên trang ảnh, người dùng duyệt.
- Trang ảnh cách nhau vài giây nên có thể bỏ sót khoảnh khắc ngắn; xem dày hơn quanh đoạn chọn.
- Chế độ ngày: sổ chỉ nhớ những gì `so-ghi` ghi; không tự biết nội dung clip. `kiem --so` bắt lệch mốc và tuyến, không bắt câu đùa hay câu mở lặp ý. Đã thử với clip và giọng đọc tổng hợp: hai ngày liên tiếp (cài, nhắc, trả tuyến qua sổ), một video ngày 2 cảnh 6 giây khổ dọc dựng 3,6 giây trên máy này, `check_output.py` ĐẠT, `package.py` chép sổ vào `output/`. Chưa thử với clip thật của game, chưa đo thời gian dựng video ngày dài 45 đến 90 giây.
- Đã thử: 5 cảnh, 22,5 giây, từ hai clip dài 35 phút, khổ ngang và dọc đều ĐẠT `check_output.py`, mỗi khổ dựng khoảng 18 giây trên máy 2 nhân. Bản 1.85.0: 48 cảnh khổ ngang 1080p từ bản quay màn hình iPhone (có `chuan-bi` và `nhac_goc`) ĐẠT `check_output.py --chuan-am`; chưa đo thời gian dựng. Chưa thử khổ dọc với `nhac_goc`.
- Bản 0.1.0, chạy từ hai zip đã giải nén cạnh nhau: clip tổng hợp 60 giây 592x1280 (`chuan-bi` xoay và gỡ chấm 14 giây), chế độ ngày 3 cảnh 11,6 giây với giọng `tts.py`; khổ dọc 1080x1920 dựng khoảng 11 giây trên máy này, cả hai khổ ĐẠT `check_output.py --chuan-am`, `package.py` chép sổ vào `output/`.
