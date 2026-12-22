# Ảnh bìa TikTok khổ dọc: vùng an toàn

`package.py` tạo `thumbnail_9x16.png` bằng cách lấy một khung hình của video, nên chữ tiêu đề không có và không tránh được chỗ TikTok cắt. Người dùng chê ảnh bìa đầu tiên của "Chớp trước, sấm sau" "1/10", làm lại có hình và tóm tắt nội dung, rồi bị TikTok cắt mất chữ. Ghi lại để lần sau làm đúng ngay.

## Số đo (từ ảnh chụp màn hình của người dùng, 2026-12-09, ảnh 1080x1920)

- Lưới hồ sơ hiển thị ô 3:4: chỉ thấy y = 240 đến 1680.
- Màn hình chọn ảnh bìa lúc đăng hiển thị khoảng y = 192 đến 1729.
- Đặt mọi chữ và hình quan trọng trong y = 255 đến 1665, chừa lề ngang 40 px. TikTok có thể đổi giao diện, kiểm lại bằng ảnh chụp mới của người dùng khi nghi ngờ.

## Số đo mới (ảnh chụp màn sửa ảnh bìa TikTok trên iPhone người dùng gửi, 2026-12-21)

- Khung sửa hiện khoảng y 190 đến 1730; hai dải xám trên dưới đánh dấu ô 3:4 y 240 đến 1680. Phần dưới y 1680 nằm dưới dải xám.
- Khung video chibi đặt chân nhân vật gần đáy (khoảng y 1880). Giữ nguyên vị trí khung (hay "ghim đáy" ở y 1920 như bản 0.1.1 của người dùng) thì chân nhân vật bị che; dịch khung xuống (bản 0.2.0 đầu, `--dich 140`) thì mất thêm 140 px và dải trên bị mờ.
- Bìa đó còn tối xám đều cả khung (mặt nhân vật màu xám tím) trong khi chữ đúng màu: khung chụp đã tối sẵn. Chưa rõ vì cảnh đêm hay chụp lúc chuyển cảnh.

## Cách làm

```
python3 SKILL/scripts/anh_bia.py DU_AN --canh sNN --thu 8 [--phong 1.3 --tam-x X]   # chọn khung
python3 SKILL/scripts/anh_bia.py DU_AN --canh sNN --t GIÂY --tieu-de "DÒNG 1|DÒNG 2" --phu "Câu móc" [--dau "TẬP 1"]
                                [--phong 1.3] [--tam-x X] [--vi-tri tren|duoi] [--sang 1.3] [--giu-toi]
```

Ra `bia_9x16.png` (ảnh tải lên TikTok; `package.py` chép thành `thumbnail_9x16.png`), `bia_3x4.png` (đúng phần TikTok hiện, chép thành `thumbnail_3x4.png`) và `qa/bia_kiem.jpg` (bìa có vạch cắt 3:4 màu đỏ và khung vùng an toàn màu xanh, cạnh bản cắt 3:4). Luôn xem `qa/bia_kiem.jpg` trước khi giao.

1. **Chọn khung**: `--thu 8` chụp 8 khung rải 15% đến 95% cảnh, ghép `qa/bia-ung-vien.jpg`. Mỗi ô là đúng phần TikTok hiện theo bố cục bìa (cùng `--phong`, `--tam-x`, `--co`, `--day`), ghi `--t GIÂY` và độ sáng; chữ đỏ là khung tối (dưới 85/255). Chọn khung sáng, mắt mở, thấy rõ mặt và chân, không bị tiền cảnh (lá, cành) che. Mặc định 85% cảnh hay rơi vào lúc tiền cảnh che mặt.
2. **Đặt hình**: đáy khung video ở y 1680 (`--day`, mặc định), khoảng trống dưới lấp bằng ảnh lật gương của mặt đất, nằm ngoài phần TikTok hiện; không làm mờ, không tô màu đơn. `--phong Z` (1 đến 1,8, thường 1,3 đến 1,45) phóng quanh nhân vật cho mặt to rõ, cắt bớt phía trên và hai bên, giữ đáy; `--tam-x` là x của nhân vật cần giữ giữa (khung gốc 1080). `--co` (0,5 đến 1) thu nhỏ cả khung, kéo cột mép ra hai bên; không dùng chung với `--phong`. `--dich PX` của bản cũ vẫn nhận (bằng `--day 1920+PX`) nhưng làm mất chân.
3. **Chữ**: khối chữ xếp theo hộp chữ thật (cả dấu Ấ, Ỗ, Ạ), bắt đầu cách vùng an toàn 40 px; `--vi-tri tren|duoi` để ép vị trí. Chữ tràn vùng an toàn (y 255..1665, lề 40) thì script dừng, không ghi bìa. Sau chữ có lớp chuyển sắc đen `--toi` (mặc định 0,45, nhạt dần trong 110 px về phía hình, 0 để tắt).
4. **Kiểm**: script in `[CANH BAO] bia:` khi đáy khung video dưới y 1680 (chân bị che), dải lật gương lọt vào vùng y 240..1680, chữ che trên 10% vùng đầu, đầu bị cắt trên 5%, hoặc khung tối (kèm gợi ý `--thu` rồi `--t`, hay `--sang 1.3`).

- **Lớp đêm**: lớp phủ tối của cảnh (`rect` màu `#0a1633`, hoặc bất kỳ phần tử nào có class `lop-toi`) được ẩn khi chụp, bìa sáng như cảnh ngày; `--giu-toi` để giữ. Cảnh làm tối bằng cách khác thì đặt class `lop-toi` cho lớp đó.
- **Tránh mặt**: `anh_bia.py` chụp thêm một lần với đầu nhân vật bị ẩn, so hai ảnh ra vùng đầu. `--vi-tri tu` (mặc định) thử trên, dưới ở cỡ chữ 100%, 85%, 72%, lấy cỡ lớn nhất che không quá 2% vùng đầu, không có thì lấy cách che ít nhất. Có `--phong` thì tự canh giữa theo các đầu và giảm phóng khi đầu bị cắt ở mép trên, trái, phải của phần TikTok hiện (cả `--thu` cũng vậy). Với `--khung`, `--video` không đo được: chữ đặt trên, tự chọn `--vi-tri`.
- Ẩn trong bản chụp: phụ đề, tiêu đề, nhãn chữ, chữ bật (`.pop-chu`); bảng số hay đạo cụ có chữ thì thêm `--an "<CSS selector>"`.
- Không còn `build/portrait` (gói cũ): `--video renders/final_portrait.mp4 --t GIÂY` lấy khung từ video đã xuất (cả `--thu` cũng được); phụ đề đã cháy vào hình nên tăng `--phong` hoặc đổi `--t` đến khi dải phụ đề nằm ngoài bìa, xem `qa/bia_kiem.jpg`. `--khung ẢNH.png` dùng ảnh sạch có sẵn. `--ra THƯ_MỤC` ghi ra chỗ khác.
- `chay.json` mục `bia` nhận: `canh`, `tieu_de`, `phu`, `dau`, `t` (hoặc `at`), `phong`, `tam_x`, `co`, `vi_tri`, `giu_toi`, `day`, `sang`, `toi`, `video`, `khung`, `an` (danh sách selector); `dich` cũ vẫn nhận. `chay.py --tu bia --den bia` truyền hết xuống `anh_bia.py`.
- Font: `anh_bia.py` chọn font đậm có đủ mọi ký tự của chữ trên bìa, ưu tiên Anton; không có Anton thì dùng font khác đủ dấu và cảnh báo, không có font nào đủ dấu thì dừng. Chữ Việt có dấu dưới (Ạ, Ộ) cần cách dòng kế ít nhất 30 px.
- `package.py` lấy `bia_9x16.png` làm `thumbnail_9x16.png` nếu có, không có thì lấy khung hình của video. Bìa cũ hơn `build/portrait` thì cảnh báo: sửa cảnh sau khi làm bìa thì chạy lại `anh_bia.py`.
- Bìa phải có hình và nói được nội dung video trong một nhìn, không chỉ là khung hình giữa video. TikTok có thể đổi giao diện: khi nghi ngờ, xin ảnh chụp màn hình mới của người dùng và đo lại.
