# Hồ sơ: Nhật ký hành trình

**Dùng khi**: người dùng gửi cảnh quay dài của một quá trình ("100 ngày...", "tôi đã sửa...", "từ con số 0") và muốn kể lại.

Công cụ riêng `scripts/hanh_trinh.py`, quy trình ở `references/che-do-hanh-trinh.md`. Không dùng HyperFrames (bỏ bước 5, 3b, 3c); giữ hai cổng duyệt.

## Mặc định

| Mục | Giá trị |
|---|---|
| Khổ hình | 16:9; 9:16 khi người dùng yêu cầu (nền mờ) |
| Thời lượng | theo cảnh quay; bản đầu 3 đến 8 phút, dài hơn khi người dùng muốn |
| Giọng | Hải Đăng, 1.0 |
| Tiếng gốc | có nhạc trong game thì `nhac_goc` (chạy liền, tốc độ thật, không thêm nhạc studio); không thì -20 dB |
| Nhãn tua | không ghi |
| Phụ đề | file `.srt`, không ghi cứng |
| Kiểm chứng | mức thấp: việc đã xảy ra lấy từ cảnh quay và lời người dùng; số liệu, khuyến cáo bên ngoài vẫn kiểm theo quy tắc chung |

## Chế độ ngày

Dùng khi người dùng gửi clip từng ngày ("hôm nay chơi xong, làm video"): mỗi ngày một video, các ngày nối nhau. Quy trình ở `references/che-do-hanh-trinh.md` mục "Chế độ ngày".

| Mục | Giá trị |
|---|---|
| Thời lượng | 45 đến 90 giây |
| Khổ hình | 9:16 (TikTok), thêm 16:9 khi người dùng muốn |
| Sổ | `so-hanh-trinh.json` do người dùng giữ, gửi lại mỗi ngày |
| Khung kể | một câu nối hôm qua (từ `cau_treo` trong sổ), việc của ngày, một khoảnh khắc đáng kể, một câu treo cho ngày mai |
| Hỏi người dùng | một câu mỗi ngày: hôm nay điều gì đáng nhớ nhất, có gì không được đưa vào |

Không ép ngày nào cũng có biến cố: ngày êm thì kể êm. Luật không lặp cú lật (`soat_canh.py loat`) không áp dụng cho hồ sơ này.

## Kịch bản

- Khung: hoàn cảnh, mốc 1, các chặng, điểm rơi (một thất bại thật), trả tuyến, kết.
- Không bịa sự kiện, cảm xúc của người thật hay lời thoại không có trong cảnh quay hoặc lời kể của người dùng.
- Người khác xuất hiện trong chuyện đời thật: chỉ kể khi người dùng nói họ đồng ý.
