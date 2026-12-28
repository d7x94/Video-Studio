# Giới hạn (đo khi làm mẫu 0.1.0)

Báo người dùng trước khi nhận việc, đừng để tới lúc giao.

## Thời gian dựng (4 lõi, không GPU, đoạn 17,5 giây, cả hai khổ)
- Bản xem trước 720p, 15 khung/giây: 0,41 đến 0,54 giây mỗi khung, khoảng 4 phút.
- Bản cuối 1080p, 30 khung/giây: 0,79 đến 1,15 giây mỗi khung, 17 phút. Video dài hơn tăng theo số khung: khoảng 1 phút máy cho mỗi giây video. Từ `an-du-3d` 0.15.0, sửa thư viện mà cảnh không đổi hình thì không dựng lại cảnh đó; sửa thứ có mặt ở mọi cảnh (nhân vật, ánh sáng) thì vẫn dựng lại hết.

## Hình
- Ít chi tiết hơn clip mẫu: đàn ghe nền là lưới giản lược lặp lại, nhà và dừa vài kiểu.
- Lông là sợi mảnh gắn trên bề mặt, không rủ, không bay theo gió, chỉ thấy rõ ở cỡ cận.
- Miệng đổi theo cảm xúc, không khớp âm. Tay là ống mềm, không có ngón.
- Bối cảnh có sẵn: chợ nổi và làng Bắc Bộ (sân nhà ngói, cổng làng, đình, bến sông). Nơi khác phải viết thêm thư viện.
- Thư viện làng mới chụp thử khung tĩnh, chưa dựng trọn một video bằng nó.
- Thú có ba loài. Loài mới phải thêm đầu trong `bong.py`.

## Tiếng
- Giọng tổng hợp đọc đều, độ tỉnh có, nhấn nhá hài thì kém người thật. Câu chốt nên ngắn.
- Nhạc và tiếng động tổng hợp bằng mã, không phải nhạc cụ thu thật.

## Thước chấm
- Máy đo được: tỷ lệ đầu, độ lệch với tiếng khóa, cắt cứng, máy lao, nhịp, độ tối trước cú lật, khoảng nghỉ.
- Máy không đo được: có vui không, có đúng chất Việt không, ba lớp cảnh có đẹp không. Yếu tố 5 chỉ kiểm là đã khai, phải nhìn khung hình.
- Lệch 0,00 giây ở yếu tố 3 là theo mốc trong mã (hình, tiếng động dùng chung mốc của tiếng khóa); sai số thật còn lại nằm ở bước dò mốc tiếng nói.
- Số ghe trên thẻ là số thật có nguồn, số ghe trong hình là minh họa.
- Phần trăm máy lao đo theo cạnh ngắn của khung; số 9% của clip mẫu đo ở giai đoạn 1 bằng script khác, chỉ so mức độ.
