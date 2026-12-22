# Ảnh bìa TikTok khổ dọc: vùng an toàn

`package.py` tạo `thumbnail_9x16.png` bằng cách lấy một khung hình của video, nên chữ tiêu đề không có và không tránh được chỗ TikTok cắt. Người dùng chê ảnh bìa đầu tiên của "Chớp trước, sấm sau" "1/10", làm lại có hình và tóm tắt nội dung, rồi bị TikTok cắt mất chữ. Ghi lại để lần sau làm đúng ngay.

## Số đo (từ ảnh chụp màn hình của người dùng, 2026-12-09, ảnh 1080x1920)

- Lưới hồ sơ hiển thị ô 3:4: chỉ thấy y = 240 đến 1680.
- Màn hình chọn ảnh bìa lúc đăng hiển thị khoảng y = 192 đến 1729.
- Đặt mọi chữ và hình quan trọng trong y = 255 đến 1665, chừa lề ngang 40 px. TikTok có thể đổi giao diện, kiểm lại bằng ảnh chụp mới của người dùng khi nghi ngờ.

## Cách làm

Khổ dọc: `python3 SKILL/scripts/anh_bia.py <PROJECT> --canh s01 --tieu-de "DÒNG 1|DÒNG 2" --phu "Câu móc"` làm sẵn các bước dưới, ghi `bia_9x16.png` (`package.py` tự dùng) và `qa/bia_3x4.jpg`. Xem cả hai ảnh; chữ đè vật chính thì thêm `--co 0.8`, còn bảng số hay đạo cụ có chữ thì ẩn bằng `--an "<CSS selector>"`.

- Nền và hoạ tiết kéo hết khung 9:16; tiêu đề, ruy băng, khung hình, dải thông tin nằm trong vùng an toàn.
- Xuất kèm bản cắt 3:4 (1080x1440, y 240 đến 1680) để tự xem hai kiểu cắt.
- Chữ Việt có dấu dưới (Ạ, Ộ) dễ bị dòng dưới che: cách dòng kế ít nhất 30 px.
- Ghép bằng Pillow; nền lấy từ khung hình render của chính video (bản sao cảnh đã bỏ chữ nhãn và phụ đề rồi chụp bằng `hyperframes snapshot`); `anh_bia.py` chọn font đậm có đủ mọi ký tự của chữ trên bìa, ưu tiên Anton; máy không có Anton thì dùng font khác đủ dấu và in cảnh báo, không có font nào đủ dấu thì dừng.
- `package.py` lấy `PROJECT/bia_9x16.png` làm `thumbnail_9x16.png` nếu có; không có thì lấy khung hình của video. Bìa cũ hơn `build/portrait` thì `package.py` cảnh báo: sửa cảnh sau khi làm bìa thì chạy lại `anh_bia.py`.
- Khung chụp mặc định ở 85% cảnh `--canh`; đổi bằng `--at GIÂY` nếu khung đó có nhân vật nhắm mắt, quay lưng hoặc bị vật che. Hình mặc định giữ nguyên vị trí; `--dich PX` đẩy hình xuống khi chữ đè đầu nhân vật (dải trống phía trên được lật gương từ khung).
- Chọn khung: `python3 scripts/anh_bia.py DU_AN --canh sNN --thu 8` chỉ chụp 8 khung (2 đến 12) rải trong cảnh, ghép thành `qa/bia-ung-vien.jpg` có ghi sẵn `--at GIÂY` trên mỗi ô. Xem bảng, chọn khung mắt mở, thấy rõ mặt, rồi đặt `at` vào `chay.json`.
- `chay.json` mục `bia` nhận đủ: `canh`, `tieu_de`, `phu`, `dau`, `co`, `at`, `dich`, `an` (danh sách selector CSS cần ẩn thêm). `chay.py --tu bia --den bia` truyền hết xuống `anh_bia.py`.
- `anh_bia.py` tự kiểm ảnh ra và in `[CANH BAO] bia:` (không chặn) khi mép trên hoặc dưới khung là dải một màu, hoặc chữ tiêu đề, câu móc nằm ngoài vùng an toàn y 255..1665, lề 40. Có cảnh báo thì đổi `--at`, `--dich` hay cỡ chữ rồi chạy lại.
- Chữ bật và phụ đề được ẩn trong bản chụp; nhìn lại ảnh ra: còn chữ lạ hay dải màu đơn ở mép là lỗi.
- Bìa phải có hình và nói được nội dung video trong một nhìn, không chỉ là khung hình giữa video.
