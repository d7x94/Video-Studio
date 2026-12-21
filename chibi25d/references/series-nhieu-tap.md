# Series nhiều tập (rút từ "Tờ Luật Ba Đêm", 3 tập 60 giây, 21/12/2026)

Dùng khi người dùng giao một series (2 tập trở lên) chung nhân vật và bối cảnh. Mỗi tập vẫn là một dự án riêng (`tao_du_an.sh`), nhưng làm theo thứ tự dưới đây để khỏi làm lại.

## 1. Kịch bản cả series trước, duyệt một lần
- Viết đủ các tập, kèm bảng "mảnh khớp nhau": luật chìa khóa cài ở tập nào, dùng ở tập nào, mạch bí ẩn xuyên suốt, cú lật từng tập. Dừng chờ duyệt (đúng quy định dự án).
- Lưu bản đã duyệt vào tài liệu dự án (ví dụ `claude/kich-ban-<ten>.md`) ngay sau khi duyệt. Phiên dài bị nén ngữ cảnh: bản duyệt chỉ nằm trong hội thoại thì sẽ mất, phải đọc lại bằng `read_conversation`.
- `uoc_luong.py` (chạy trong bước `kiem`) cho sai lệch thật so với mục tiêu: 226 âm tiết ra 62,3 giây ước lượng, 61,0 giây khi đọc thật. Nhắm 215 đến 226 âm tiết cho 60 giây.

## 2. Làm tập 1 đến hết, rồi sao chép sang các tập sau
- `vai-moi.json` của tập sau: chép từng vai từ tập trước theo `spec.id`, chỉ thêm vai mới. Biến thể đổi áo (ví dụ `tin-mua`: áo mưa vàng, da sẫm hơn) là một vai riêng, cùng `toc_do`.
- Mọi vai trong cùng tập đặt cùng `toc_do` (94), kể cả trẻ em: nếu không, người đi cạnh nhau lệch tốc độ. Công thức `vT = META("tin").speed * S` trong `canh.js` dùng cho người đi dài.
- Đồ vật dùng lại nằm trong `kho_ve.py`; đồ riêng của series (tờ luật, xe xôi, xe ôm, cầu, thúng, đê, lỗ, nước, gà, bao cát, bùn, lá) đã thêm sẵn và gọi qua `window.MOI.<tên>`. Đồ mới thêm theo đúng khuôn: hàm trả chuỗi SVG, đăng ký vào dict `moi` trong `main()`.
- Mỗi tập chạy tuần tự, không song song: render một tập mất khoảng 373 đến 380 giây cho 61 giây video (máy 2 nhân).

## 3. Khuôn `canh.js` cho cảnh nhiều khu
- Chia thế giới thành các khu cách nhau 1500 đơn vị (`ZL`, `ZA`, `ZD`...), mỗi cảnh một khu; máy quay `camCfg(u)` trả `{x, y, z}` theo từng đoạn `u < CUE.S0N`.
- Mỗi cảnh một bản nhân vật (`C.add(id, {from, until})`), không dắt một bản đi qua nhiều khu. Đổi trang phục giữa chừng: kết thúc bản cũ, thêm bản mới ở cùng chỗ và bắn một vệt khói (`burst`) đúng lúc.
- Vật xuất hiện, biến mất, co giãn: hàm `place(el, x, y, sc, v)` với `v` từ `appear` hoặc `vis` (hàm thuần của `t`). Chữ bật dùng `K.pop` và `K.popVe`.
- Tiếng động vật lý (nước, rễ, bao cát) vẽ bằng hàm của `t`: rễ là `path` dài dần theo `(t - mốc)`; nước phun là các chấm chạy theo parabol với pha `((t * k) + i / n) % 1`; vết nứt dùng `pathLength: 100` và `stroke-dasharray`.
- Chi tiết đặt trên mặt nhân vật (sẹo, bùn) là phần tử thế giới ở `C.front`: vị trí mặt = `x` nhân vật, mắt ở khoảng `Y - 399` khi `S = 1.9`. Đo lại bằng khung chụp trước khi chốt, vì mũ che lông mày.

## 4. Kiểm bố cục: hộp bao nhân vật lớn hơn hình thấy
- `kiem_nhanh.py` tính hộp bao rộng (có mũ, giỏ, gậy), ước lượng từ các lần đo khoảng ±250 đơn vị thế giới quanh `x` với vai có nón lá và giỏ. Nhân vật ngoài rìa khung bị báo `NGUOI-BI-CAT` dù trông còn xa mép.
- Cảnh đám đông (6 đến 8 người): đặt người cách nhau, và dùng hai cỡ máy rõ rệt: cảnh rộng (z khoảng 0,5 đến 0,6) chứa cả hàng, cảnh cận (z khoảng 1,2) chỉ chứa nhân vật chính. Máy quay lưng chừng (z 0,85 đến 1) luôn cắt dở ai đó.
- Người ở rìa cần biến mất khi cận cảnh thì tách thành bản riêng `from/until` (có mặt ở cảnh rộng, vắng ở cảnh cận), thay vì dời máy từng chút.
- Phụ đề đè mặt: `cum_y` 0,8 và đẩy mặt nhân vật lên bằng cách tăng `y` của máy quay (cận cảnh `y` 1090 đến 1130).
- Vòng sửa nhanh: `chay.py --tu lap --den lap`, `kiem_nhanh.py`, rồi `--tu kiem-dung --den chup` và `anh_nho.py`. Chỉ render khi `kiem_nhanh` báo `LOI: 0`.

## 5. Giao tập
- Sau mỗi tập: `chay.py --tu am --den goi`, kiểm bằng `check_output.py` (có trong `chay.py`), cắt 3 khung kiểm bằng `ffmpeg -ss`, `dong_so.py`, ghi sổ video của dự án.
- Gửi file: các file `phu-de.srt`, `metadata.md`, `credits.md` của các tập trùng tên; đổi tên có hậu tố tập trước khi gửi để người dùng không lẫn.
