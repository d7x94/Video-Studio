# Video trận đánh (bộ cảnh `TR`)

Chỉ đọc khi video có giao chiến. `hq/tran.js` đã nạp sẵn: gọi `TR.ten(...)`, xem chữ ký bằng `python3 $H api TR. tran.js`. Mẫu chạy được: `vi-du/hq-tran` (trận giữ thành hư cấu, 68 giây, có thang, cung, cổng vỡ, phục binh, giáp lá cà).

## Trước khi viết

- Trận có thật: mỗi chi tiết lời đọc cần nguồn (SKILL.md), trang phục và binh khí theo `hq-them.md` mục "Trang phục lịch sử". Không tìm được ảnh cho thời nào thì ghi rõ "chưa thấy mẫu" trong `mau.md` và báo người dùng; màu và kiểu mũ trong `TR.PHE`, `TR.TUONG` là hình vẽ chung, **không phải phục dựng**.
- Truyện bịa: `"hu_cau": true`, không đặt tên người, địa danh thật.
- Đoạn đánh không lời: `kb.json` `"muc_tieu"`, `"lang"` (xem hq.md). Tiếng trận: `trong_tran tu_va ho_reo guom loat_ten go_gay va_manh nuoc_lon` (sfx), `lua` (amb). Trống đánh trên hình và trong tiếng phải cùng một danh sách giây.

## Góc máy theo nhịp truyện

| Nhịp | Góc | Hàm |
|---|---|---|
| Móc mở đầu | cổng sắp vỡ, mũi giáo dí sát | `thanhLuy`, `hangQuan` |
| Đối phương kéo đến | toàn cảnh nhiều hàng, cờ, bụi; rồi tướng giặc nói | `hangQuan` (xa nhỏ, gần to), `buiMu`, `tuong` |
| Khai chiến | tên bắn lên, rồi nhìn từ mặt thành bắn xuống | `cungThu`, `loatTen`, `matThanh` |
| Công thành | thang, cổng rung, cổng vỡ, lửa | `thanhLuy({thang, pha, t0Pha, chay})`, `rungMay`, `manhGo` |
| Cú lật | rừng rung lên (xa), quân xông ra (gần) | `rungCay(g,t,y,lay)`, `hangQuan({tien})` |
| Cao trào | giáp lá cà cận, tia lửa theo tiếng gươm | `giapLaCa({cham})`, `tiaLua`, `tanLuaKhung` |
| Kết | hai người, lặng, không đám đông | `tuong`, đạo cụ cài từ đầu |

Thủy chiến: `songS`, `canhSong`, `hamDoi` (trả về danh sách, gọi `TR.xep(TR.hamDoi(g, C, t, o))`), `thuyen`, `thuyenNhe` (cần `t`), `coc`, `beLua`, `toeNuoc`, `anhNuoc`, `trieuRut` (triều rút lộ cọc), `matCat` (mặt cắt dưới nước), `banDo` (bản đồ nhìn từ trên, nhãn tự đặt qua `nhan`).

## Cách dùng chính

- Ngựa: `TR.ngua(g,x,y,h,{t, dir, kieu: 'dung'|'di'|'phi'|'chom'|'nga', k, mau: 'nau'|'den'|'trang'|'hong'|'xam', seed, ky: {phe, tu: 'giu'|'dam'|'chem'|'cung'|'reo', vk}})`; `ky: null` là ngựa không người. `k` (0 đến 1) là tiến độ cú ngã của `nga`, bỏ trống là đã nằm hẳn. `h` là chiều cao người cùng tỉ lệ, nên dùng cùng `h` với lính đứng cạnh. Đội kỵ: `TR.hangKy(g,t,{x, y, h, cot, hang, dir, phe, co, tien, seed})`.
- Voi: `TR.voi(g,x,y,h,{t, dir, kieu: 'dung'|'di'|'xong'|'rong', phe, seed, linh: 0..2, banh, long, quanTuong})`. Voi cao hơn người rõ rệt: ở khổ dọc `h` 430 đã gần kín bề ngang. Đầu voi ở phía `dir`, chừa chỗ cho ngà và vòi.
- Tiếng: `ngua_hi`, `voi_rong` (sfx), `vo_ngua` (amb, khi ngựa đang chạy).
- Ngựa và voi vẽ theo hiểu biết chung, **chưa đối chiếu ảnh tham khảo** (bành, lọng, yên cương là hình vẽ chung). Video lịch sử thì tra tư liệu trước khi dùng.

- Lính: `linh(g,x,y,h,{phe, kieu, dir, seed, khien})`. Luôn truyền `seed` khác nhau để da, áo, râu khác nhau. Phe mới: `TR.PHE.ten = {ao, ao2, quan, da, giap, mu: 'khan'|'khanDo'|'sat'|'chop', vayCa, khien}`.
- `hangQuan` nhận `kieu` là một tên hoặc mảng tên để trộn tư thế; hàng gần `h` 300 đến 450, hàng xa 110 đến 200.
- `giapLaCa` có tiến triển: mặt trận đi từ `x0` đến `x1`, bên thua ngã và nằm lại theo `ha`. Đừng tự viết vòng lặp đánh lại từ đầu.
- Tướng: `const A = TR.taoTuong({kieu: 'do'|'vang'|'luc'|'cham', nv: {...}})`, rồi `TR.tuong(g, A, t, {tu: 'dung'|'chi'|'giuong'|'chem', k, talk: noi(t, 4), expr, x, z, cao})`. Có viền đậm cùng kiểu với lính; `cao` càng lớn đứng càng thấp. Tướng luôn đứng sau một hàng lính tiền cảnh, không thì trông lơ lửng.
- Cảnh nền: `canhDat(g, C, mood, t)` với `mood` `bao|sang|chieu|lua|yen|nay` (bộ màu: `TR.MOOD`), `C = TR.CAM({x, y, hy})`. Mỗi kiểu góc đặt một `hy` và `x` riêng, không thì `duyet` báo `GOC-LAP`.

## Bài học (video thật, người chấm và người dùng phản hồi)

- Cần thấy kết quả: sau đòn quyết định phải có khung cho thấy ai thắng, cái gì vỡ. Đánh mãi không đổi trạng thái thì người xem bỏ.
- Vật quyết định (cọc, mực triều, trống) phải đọc được ngay: góc riêng, đủ to, có chuyển động.
- Người chỉ huy đứng đúng chỗ có thể đứng (thuyền, mặt thành, đất), không đứng trên nước; cầm thì phải thấy vật cầm.
- Không chép một bố cục cho ba góc liền; đổi cỡ cảnh giữa xa, trung, cận.
- Lửa và nước phẳng, cọc giống hệt nhau, tướng khác nét với lính đều bị nhận ra. Xem khung liên tiếp ở đoạn lửa, nước.
- Số hoặc năm chạy đếm thì không được hiện giá trị trung gian sai.

## Chưa có

Địa hình đèo núi, công cụ công thành lớn, ngựa kéo xe. Cần thì vẽ riêng trong `vN.js`.
