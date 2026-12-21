# Nhật ký thay đổi chibi25d

## [0.2.0] - 2026-12-21

### Thêm
- `references/series-nhieu-tap.md`: quy trình làm series nhiều tập (kịch bản cả series duyệt một lần, sao chép vai và khuôn `canh.js` giữa các tập, bố cục đám đông, giao tập).
- `kho_ve.py`: đồ vật của series "Tờ Luật Ba Đêm": `to_luat`, `xe_xoi`, `xe_om`, `cau`, `ga`, `thung`, `bun`, `bao_cat`, `de`, `lo`, `nuoc`, `la`.
- Mục "Lỗi đã gặp" trong `SKILL.md`: hộp bao nhân vật, tốc độ vai trẻ em, lưu kịch bản đã duyệt.

### Sửa
- `anh_bia.py`: chữ bật (`K.pop`, ÚI!, RẮC!, KHÔNG CÒN!) không còn lọt vào ảnh bìa (phần tử có lớp `pop-chu`; thêm selector thuộc tính cho video dựng bằng `canh2d.js` cũ). Dải 140 px phía trên không còn tô một màu lấy từ điểm ảnh (5,5) (gặp lá tối thì thành dải đen ngang khung): kéo dãn hàng pixel trên cùng rồi làm mờ. Thêm `--at GIÂY` (chọn khung chụp tuyệt đối) và `--dich PX` (độ dịch hình xuống, 0 để không dịch).

- `anh_bia.py`: thêm `--thu N` (chụp N khung ứng viên, ghép `qa/bia-ung-vien.jpg` ghi sẵn giây) và tự kiểm ảnh ra (dải một màu ở mép, chữ ngoài vùng an toàn) in `[CANH BAO]`. `--tieu-de` chỉ bắt buộc khi không dùng `--thu`.
- `chay.py`: bước `bia` truyền đủ `phu`, `dau`, `co`, `at`, `day`, `sang`, `toi`, `an` từ `chay.json`.
- `anh_bia.py`: bố cục theo phần TikTok hiện (đo từ ảnh chụp màn sửa ảnh bìa người dùng gửi: khung y 190..1730, ô 3:4 y 240..1680). Bản đầu dịch hình xuống 140 px: dải trên bị mờ, mất chân nhân vật dưới dải xám của TikTok. Giờ `--day` (mặc định 1680) đặt đáy khung video ở đáy ô 3:4, khoảng trống lấp bằng ảnh lật gương (không làm mờ); `--dich` cũ vẫn nhận. Chữ trên lớp chuyển sắc đen `--toi` (mặc định 0,45). Đo độ sáng khung, cảnh báo khi dưới 85/255, thêm `--sang`; bảng `--thu` hiện đúng ô 3:4 và độ sáng từng khung. `chay.json` nhận thêm `day`, `sang`, `toi`.

### Đã kiểm
- `anh_bia.py` chạy lại trên bìa 3 tập: không còn chữ bật, không còn dải đen trên cùng.
- Ba video 60 giây (3 tập) chạy trọn `kiem`, `tts`, `ve`, `lap`, `kiem-dung`, `chup`, `render` (373 đến 380 giây mỗi tập), `am`, `bia`, `goi`; `check_output.py` ĐẠT cả ba. Chưa chạy `setup.sh` trên máy sạch cho bản này.

## [0.1.0] - 2026-12-20

Bản thử nghiệm đầu tiên. Tách từ `chibi2dnew` 0.4.0 (bản chụp ngày 2026-12-20), thành skill độc lập để so sánh chất lượng hình 2.5D với bản phẳng. Không đồng bộ lại từ `video-studio`.

### Thêm
- Đổ khối nhân vật (`chibipy_ve.py`, `KHOI = 2`): gradient theo hộp bao cho đầu, tay, chân, thân, tóc, giày; viền sáng thân, nếp áo, bóng cằm, bóng đổ dưới tóc mái, điểm sáng; bóng tiếp đất hai lớp (`player.js` hạ và tắt cả hai khi ngồi, nằm). Không `filter`, không `clipPath`. `KHOI = 0` hoặc `CHIBI25D_KHOI=0` ra hình phẳng để so sánh.
- Phông 4 lớp thị sai trong `kho_ve.py` (`bgXa`, `bgGiua`, `bgGan`, `tienCanh`) và `K.nenLop` trong `canh2d.js`; `C.lop(k, vitri)` trong `player.js`; `K.camera` áp dụng cho mọi lớp và trả `c.cx(k)`.
- Nhà có mặt tối và bóng dưới mái; cửa hàng có bóng dưới mái che và lòng tiệm tối.
- `tools/build_chibi25d.py`, `tools/package_chibi25d.sh`, `tools/chibi25d/player.js`.

### Sửa (trước khi phát hành)
- `K.nenLop`: dải gạch mỗi lớp nới theo độ phóng máy quay, lùi máy tới z 0,6 không còn hở một dải ở mép trái lớp gần (k 0,75); tiền cảnh bám mép trên khung, lùi máy không còn cành lá lơ lửng giữa trời và tụt xuống dải phụ đề. Ở máy quay mặc định (z 1, y 1125) hình không đổi.

### Khác chibi2dnew
- Tệp môi trường riêng `~/studio/chibi25d.env`.
- Bỏ casting (nhân vật vẽ mới từng video, không dùng dàn khóa).

### Đã kiểm
- Video mẫu `vi-du/phu-de-roi-dau` chạy trọn `setup.sh`, `tts`, `ve`, `lap`, `kiem-dung` (`hyperframes check` không lỗi nặng, `kiem_bo_cuc.py` ĐẠT, 2 cảnh báo cắt mép ở nhân vật `di-hai`), `chup`, `render` (413 giây cho 60,5 giây video), `am`, `bia`, `goi`; `check_output.py` ĐẠT.
- Chưa kiểm: video dài hơn 60 giây, nhiều hơn 3 nhân vật; chưa so cạnh tranh hai bản trên cùng kịch bản đủ quy trình (mới so cảnh thử 10 giây).
