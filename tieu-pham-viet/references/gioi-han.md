# Kết quả chạy thử và giới hạn

## Chạy thử ngày 25/12/2026 (`vi-du/mieng-thit-kho`, 19,9 giây, 30 khung/giây, máy 4 nhân không GPU)

| Việc | Thời gian đo |
|---|---|
| Bản xem trước khổ dọc (gồm soát cảnh, trộn âm) | 39 giây |
| Render hình bản cuối | dọc 60 giây, ngang 63 giây |
| `dung` cả hai khổ (soát, trộn, render, chuẩn âm, `check_output.py`) | 2 phút 47 giây |

Chưa đo video 60 đến 90 giây. `check_output.py` ĐẠT cả hai khổ, -14,0 LUFS, đỉnh thật -1,4 dBTP, mỗi tệp khoảng 39 MB.

| Yếu tố (`phan-tich-clip-mau.md`) | Kết quả | Căn cứ |
|---|---|---|
| 1. Hai cú lật dùng đạo cụ đã cài | đạt | khăn phồng cài 1,2 trả 11,1 giây; má mèo phồng cài 5,2 trả 16,7 giây |
| 2. Mặt đổi trước lời, người nghe diễn | đạt | 6/7 câu, trung vị 0,20 giây; 7/7 câu có phản ứng |
| 3. Đầu 0,45 đến 0,52 | đạt sau khi sửa | bản đầu 0,54 đến 0,56, thu đầu còn 0,50 đến 0,51 |
| 4. Tiếng đầu trong 1,5 giây | đạt | lời 0,25 giây, tiếng động 0,16 giây |
| 5. Trung vị cảnh 2 đến 3,5 giây, lặng trước lật | đạt | 2,44 giây; bốn đoạn dưới -38 dB |
| 6. Đổi tông, đồ vật Việt Nam có nguồn | đạt một phần | tông đo được; nguồn mới đọc qua trích đoạn tìm kiếm, gạch bông chưa có nguồn |
| 7. Hiệu ứng trùng tiếng, lệch tối đa 0,1 giây | đạt trên phần đo được | 11/15 cặp, lớn nhất 0,039 giây; 4 cặp bị tiếng khác lấn (đo lại trên bản dựng 20,1 giây) |

## Giới hạn

- Người dựng (AI) không nghe được âm thanh, chỉ đo. Giọng, độ hài, nhạc phải do người nghe duyệt ở cổng 2.
- Không có giọng trẻ con hay giọng hét thật: trẻ con là giọng người lớn nâng cao độ, câu hét là giọng thường nén mạnh. Nâng quá 4 nửa cung nghe méo.
- Câu một, hai tiếng giọng máy dễ đọc sai. Nhận dạng thử bằng Whisper nghe "Mướp" thành "Mước", "Bước": cần nghe lại các câu có tên này.
- Nền vẽ bằng mã ít chi tiết hơn nền tranh. Muốn giàu hơn thì dùng ảnh nền có quyền sử dụng (`boi: 'anh'`), chưa chạy thử trọn video với ảnh.
- Hai bối cảnh `bep`, `hem`. `hem`, vai má, bé Na và đồ vật biết nói mới xem khung hình tĩnh, chưa dựng thành video.
- Nhân vật đứng và diễn tay, mặt, nhảy; chưa có dáng đi bộ, chạy theo bước chân.
- `cham` chỉ đo phần có số. Yếu tố 6 máy chỉ kiểm có tệp `kiem-chung.md`, không kiểm nguồn đúng hay sai.
