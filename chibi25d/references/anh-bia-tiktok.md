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
- Khung chụp mặc định ở 85% cảnh `--canh`; đổi bằng `--at GIÂY` nếu khung đó có nhân vật nhắm mắt, quay lưng hoặc bị vật che.
- Đo lại từ ảnh chụp màn hình người dùng gửi (2026-12-21, màn sửa ảnh bìa của TikTok trên iPhone): khung sửa hiện khoảng y 190 đến 1730, hai dải xám trên dưới đánh dấu ô 3:4 y 240 đến 1680; phần dưới y 1680 (chân nhân vật) nằm dưới dải xám. Khung video của chibi đặt chân nhân vật gần đáy (khoảng y 1880) nên giữ nguyên vị trí khung là mất chân.
- Vì vậy mặc định `--day 1680`: đáy khung video đặt ở y 1680 (cả khung dời lên 240 px, mất 240 px trên cùng là trời, mái nhà). Khoảng trống dưới y 1680 lấp bằng ảnh lật gương của mặt đất, nằm ngoài vùng TikTok hiện; không làm mờ, không tô màu đơn. `--day 1920` giữ nguyên vị trí khung. `--dich PX` của bản cũ vẫn nhận, bằng `--day 1920+PX`; không dùng: dịch xuống là mất chân.
- Chữ đặt trên lớp chuyển sắc đen `--toi` (mặc định 0,45, nhạt dần trong 110 px dưới chữ). Chữ đè mặt nhân vật thì chọn khung khác bằng `--thu` và `--at`, hoặc `--co 0.85` (thu nhỏ, đáy vẫn ở `--day`).
- Khung chụp tối (bìa xám, mặt nhân vật màu xám tím, đã gặp 2026-12-21): `anh_bia.py` đo độ sáng khung và cảnh báo khi dưới 85/255. Chọn khung sáng hơn bằng `--thu` (mỗi ô ghi độ sáng, chữ đỏ là tối), hoặc tăng sáng `--sang 1.3`. Chưa rõ vì sao khung đó tối hơn các khung khác của video (cảnh đêm hay lúc chuyển cảnh); cần dự án thật để kiểm.
- Chọn khung: `python3 scripts/anh_bia.py DU_AN --canh sNN --thu 8` chỉ chụp 8 khung (2 đến 12) rải trong cảnh, ghép thành `qa/bia-ung-vien.jpg`; mỗi ô là đúng phần TikTok hiện (3:4) theo bố cục bìa, có ghi `--at GIÂY` và độ sáng. Xem bảng, chọn khung sáng, mắt mở, thấy rõ mặt và chân, rồi đặt `at` vào `chay.json`.
- `chay.json` mục `bia` nhận đủ: `canh`, `tieu_de`, `phu`, `dau`, `co`, `at`, `day`, `sang`, `toi`, `an` (`dich` cũ vẫn nhận) (danh sách selector CSS cần ẩn thêm). `chay.py --tu bia --den bia` truyền hết xuống `anh_bia.py`.
- `anh_bia.py` tự kiểm ảnh ra và in `[CANH BAO] bia:` (không chặn) khi đáy khung video nằm dưới y 1680 (chân bị TikTok che), dải lật gương lọt vào vùng y 240..1680, khung chụp tối, hoặc chữ tiêu đề, câu móc nằm ngoài vùng an toàn y 255..1665, lề 40. Có cảnh báo thì đổi `--at`, `--co`, `--day`, `--sang` hay giảm cỡ chữ rồi chạy lại.
- Chữ bật và phụ đề được ẩn trong bản chụp; nhìn lại ảnh ra: còn chữ lạ, phần trên bị mờ, mất chân nhân vật hay hình tối xám là lỗi.
- Bìa phải có hình và nói được nội dung video trong một nhìn, không chỉ là khung hình giữa video.
