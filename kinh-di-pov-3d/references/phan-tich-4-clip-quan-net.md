# Phân tích 4 clip kinh dị góc nhìn thứ nhất, 3D kiểu game (20/12/2026)

Nguồn: 4 file khổ dọc 576x1024 người dùng gửi, đều mang dấu của một kênh TikTok kinh dị truyện luật (loạt "quán net 23:59"). Chỉ học cách làm: không dùng cốt truyện, chữ, nhân vật, hình, nhạc, tên kênh. Phần cuối clip a có thẻ kết của TikTok (khoảng 5 giây tối): bỏ khi đo và không làm lại.

Phương pháp: ffprobe, ffmpeg (độ to EBU R128), OpenCV (độ lệch khung, luồng quang Farneback, độ sáng, vùng phụ đề), faster-whisper small (chỉ để lấy mốc, lời chép sai nhiều nên lấy chữ trên hình làm chuẩn), xem tay 4 bảng khung 3 giây và 4 bảng khung 0,5 giây. Chưa nghe từng tiếng động riêng: phần âm thanh dưới đây là suy ra từ phổ và độ to, ghi rõ chỗ nào chỉ là ước đoán.

## 1. Chuỗi 4 phần (xếp theo lời nối giữa các phần)

| Phần | File | Dài | Nội dung chính | Câu treo cuối |
|---|---|---|---|---|
| 1 | clip a (mov) | 84 giây | Vào quán net 2.000 đồng một giờ, nhận máy 12, hết giờ mà không tính được tiền, hành lang lặp, tin nhắn lạ từ "khách 13" | "Ai đấy?" rồi tin nhắn "Đừng để chủ quán biết cậu đang tìm đường ra" |
| 2 | clip d (mp4) | 116 giây | Chủ quán đứng chặn ("ở đây không ai được về khi chưa hết giờ"), quy tắc 01, 03, 04, tắt đèn, tiếng mẹ gọi sau lưng, camera giám sát thấy chính mình | "Cậu đã để nó nhìn thấy mình", "Đừng quay lại" |
| 3 | clip c (mp4) | 129 giây | Nhân vật áo đỏ bò leo tường và trần, quy tắc 05 (không bước qua cửa quán), máy báo đã thanh toán, ra gara rồi quay lại, "không tìm thấy thông tin khách hàng" | Máy 12 hóa ra là của mình; câu mở đầu của quán lặp lại ("em muốn nạp thêm bao nhiêu tiền?") |
| 4 | clip b (mov) | 155 giây | Cuộc gọi của mẹ ("người ở nhà không phải con"), quy tắc 06 (gõ cửa), phòng lưu trữ, hồ sơ máy 12, trọng lực đảo, cả quán vỡ thành mảnh trôi trong khoảng đen, người ngồi máy trên trần | Câu đố "phòng có đúng 12 cái ghế" (chép bằng máy, chưa chắc chữ) |

Câu cuối phần này là câu đầu phần sau (phần 2 kết bằng "Anh ơi, tính tiền cho em", phần 3 mở bằng đúng câu đó; phần 3 kết bằng "Em muốn nạp thêm bao nhiêu tiền?", phần 4 mở bằng đúng câu đó). Tổng khoảng 484 giây, tức mỗi phần 1,5 đến 2,5 phút và dừng ngay ở một cú treo, không tóm tắt.

## 2. Cấu trúc kể

- Một địa điểm duy nhất (quán net), một giờ duy nhất đóng băng (đồng hồ đỏ 23:59 ở mọi nơi, kể cả trên từng mảnh vỡ ở phần 4), một con số bám theo (máy 12 và 13, lịch ngày 13, bảng "giải đấu mùa hè 2010"). Đồ vật lặp lại để người xem nhận ra ngay "vẫn là chỗ đó".
- Luật hiện qua tin nhắn nội bộ trên màn hình (người lạ "khách 13" nhắn), mỗi lần một luật, từ khóa đỏ: quy tắc 01 không nhìn mặt chủ quán, 03 tắt đèn thì ngồi im đến khi đèn sáng, 04 thấy mình ở chỗ khác trên camera thì tắt màn hình trước khi nó quay đầu, 05 máy báo đã thanh toán mà chưa trả tiền thì tuyệt đối không bước qua cửa quán, 06 cửa tự đóng chỉ mở sau đúng 3 tiếng gõ, có tiếng thứ 4 thì đừng mở. Quy tắc 02 không thấy trong 4 clip. Một luật khác: nếu đã vi phạm một quy tắc, đừng để chủ quán biết.
- Luật không giải thích. Mỗi luật được thử bằng một cảnh nguy hiểm ngay sau đó (luật 04 rồi camera giám sát, luật 06 rồi tiếng đòi mở cửa), nên người xem tự nối luật với hậu quả.
- Nhân vật chính không hiểu quy luật; người xem hiểu sớm hơn ("Ủa, tao vừa đi qua chỗ này mà", giây 55 phần 1). Sợ hãi đến từ khoảng cách đó.
- Tiền đề hai tầng: đồng hồ đóng băng và tính tiền theo giờ (không ra khỏi quán nếu chưa "hết giờ"), cộng thêm một "bản sao" muốn thế chỗ người chơi ("Nó không muốn giết cậu. Nó muốn trở thành cậu.").
- Đỉnh mỗi phần là một cảnh "phá vỡ không gian": phần 1 hành lang lặp, phần 2 tắt đèn, phần 3 bò leo tường và trần, phần 4 trọng lực đảo.

## 3. Hình: khung hình và máy quay

- Khổ dọc 9:16, chủ thể ở giữa, ống kính rất rộng (rìa méo kiểu mắt cá), tối góc nặng, ánh nhìn của máy hơi lắc như đang cầm tay.
- Gần như quay một mạch: số cú cắt cứng chỉ 1 (phần 1), 8 (phần 4), 10 (phần 3), 11 (phần 2) trong 84 đến 155 giây. Chuyển cảnh chủ yếu là máy trôi, xoay hoặc đẩy đến một vật, không cắt.
- Chuyển động máy liên tục: luồng quang trung bình 1,06 đến 1,81 điểm mỗi 3 khung ở ảnh 144x256. Phần 4 và phần 1 chuyển động nhiều nhất (1,8), phần 2 ít nhất (1,06).
- Cỡ cảnh luân phiên: toàn cảnh hành lang xa, cận mặt bàn phím và màn hình, tầm thấp nhìn chân người, nhìn từ sau lưng, góc CCTV nhìn từ trên xuống.
- Vật được đẩy máy đến để đọc (màn hình chat, hóa đơn, hồ sơ, điện thoại) nằm giữa khung và chiếm 1/2 đến 2/3 chiều rộng.
- Tay người chơi nhìn thấy ở góc dưới (cầm điện thoại, cầm giấy, đặt lên bàn phím): giữ cảm giác góc nhìn thứ nhất.
- Cảnh ngoài (máy đứng sau lưng nhân vật, nhìn xuống nhẹ) dùng khi cần thấy cử động của người đó, rõ nhất ở phần 3; ngoài ra là góc nhìn thứ nhất.

## 4. Chuyển động nhân vật (đã xem từng 0,5 giây ở phần 3, giây 12 đến 28; phần 4, giây 60 đến 76)

- Quỳ áp hai tay lên tường, đầu cúi, lưng gù (giây 12 đến 14), rồi trèo: tay bám tường, hai chân quỳ lên, thân nhấc dần tới sát trần (giây 16 đến 21), cuối cùng tay chân quơ loạn và nhòe. Khi leo nhanh dùng khung nhòe chuyển động (tay chân nhòe), không dùng chuyển động nhỏ lặp.
- Sau một cú cắt sang quầy, quay lại cảnh quỳ áp tường rồi bò bốn chi trên sàn, đứng dậy chậm, lưng quay về máy, tay buông thõng (giây 25 đến 28).
- Chủ quán: đứng bất động, cao bất thường, tay dài buông, mặc áo xanh lá và quần tối; mặt luôn ở ngoài khung (máy dừng ở ngực) hoặc bị màn hình che. Ở quầy: ngồi sau màn hình, hai cánh tay dang trên mặt quầy (phần 3, giây 22 đến 26).
- Đám đông người ngồi máy ở cuối phần 4 và người bò hay đi trên trần: dùng cùng một mẫu người, chỉ khác tư thế và hướng trọng lực.
- Nhân vật không chạy ngang khung, không có cảnh "nói chuyện" mặt đối mặt. Hành động lớn: leo, bò, ngã, trọng lực đảo. Giữ đúng điều dự án đã chốt: cảnh nào cũng có hành động rõ, máy bám theo hành động.

## 5. Tạo hình nhân vật

- Hình khối thấp (low-poly), thân người hơi gù, đầu tròn đen phủ tóc, đồ chỉ gồm vài mảng màu: áo khoác đỏ cổ tay trắng và quần xanh tím than (người chơi), áo sơ mi xanh lá cài cúc và quần tối (chủ quán), áo xanh đồng phục (khách ngồi máy). Không có đường viền, không có mặt vẽ.
- Chi tiết gương mặt hầu như không thấy ở đâu: đầu người chơi nhìn từ sau, mặt trong camera giám sát là mảng tối mờ, mặt chủ quán nằm ngoài khung. Đây là quyết định tạo hình và là chỗ làm nên nỗi sợ: không có biểu cảm nào để người xem đọc, nên người xem tự điền.
- Tỉ lệ hơi sai (cổ dài, tay dài) cho nhân vật "không phải người", và tỉ lệ bình thường cho người chơi.
- Bản sao ("khách 13") không có thân: chỉ là bóng người và dòng chat trên màn hình.

## 6. Biểu cảm

Không có biểu cảm khuôn mặt. Cảm xúc được kể bằng: tư thế (quỳ áp tường, lưng quay), nhịp máy (rung, đẩy gần), tiếng thở và giọng thoại, chữ đỏ trên chat, và chớp tắt ánh sáng. Giọng nhân vật chính chỉ ngắn, bật ra từng câu 1 đến 3 giây: "Ủa?", "Ai đấy?", "Không! Không!", "Khoan đã, đó là mình mà?".

## 7. Hiệu ứng

- Chỉnh màu xanh lục lạnh cho đèn huỳnh quang, cam gỗ cho quầy, đỏ cho đồng hồ, xanh lam cho màn hình; vùng tối đen có sắc xanh.
- Tối góc nặng, méo mắt cá, hạt hình nhẹ, khung nhòe chuyển động khi leo.
- Chớp tắt: đèn tắt hẳn khoảng 15 giây (phần 2, giây 45 đến 60), chỉ còn xanh màn hình và hình bóng ghế.
- Ghép cảnh giám sát 4 kênh (CAM 01 đến 04, kèm giờ), một kênh phóng to lên, rồi hình rung và biến thành "TÍN HIỆU BỊ GIÁN ĐOẠN".
- Phá vỡ không gian: sàn gạch trôi, cả phòng thành các mảnh phẳng trôi trong nền đen, mỗi mảnh gắn một đồng hồ đỏ 23:59 (phần 4, giây 60 đến 90).
- Đồng hồ đếm "CÒN LẠI 01:00:00" không chạy: chuyển động bị cấm là hiệu ứng.

## 8. Âm thanh (ước lượng từ phổ, chưa nghe từng tiếng)

- Tần số thấp chiếm 28 đến 54 phần trăm năng lượng, tần số cao chỉ 4 đến 10 phần trăm: nền trầm, bị bóp, ít chói. Có đoạn hầu như chỉ có tiếng trầm (nhiều giây ở phần 2, 4).
- Nhiều chỗ tăng mạnh trên 8 dB trong 1 giây (phần 1: 14 lần, phần 2: 16 lần, phần 3: 5, phần 4: 10), đây là các cú nhấn hay tiếng động đột ngột; chỗ nào là tiếng gì chưa phân loại.
- Im lặng gần như tuyệt đối ở cuối mỗi phần (trước thẻ kết) và vài chỗ giữa, dùng làm dấu chấm.
- Giọng thoại ngắn, có cảm xúc, ít được xử lý; chữ trên màn hình (luật) không được đọc thành tiếng.
- Độ to khác nhau theo file: -23,6, -20,8, -15,7, -15,0 LUFS (hai file mov là bản xuất khác); chọn -15 đến -16 cho video giao.

## 9. Chữ trên hình và phụ đề

Hai kênh chữ tách bạch:
- Phụ đề lời thoại: chữ trắng đậm không chân, viền đen, hai dòng, giữa khung, ở khoảng 74 đến 86 phần trăm chiều cao, xuất hiện từng cụm 1,2 đến 2,0 giây (trung bình 1,7 đến 1,9 giây), che 14 đến 32 phần trăm thời lượng. Cụm ngắn, đúng nhịp nói.
- Chữ trong thế giới (không phải phụ đề): cửa sổ tin nhắn nội bộ trên màn hình quán (thanh tiêu đề "Tin nhắn nội bộ", nhãn "Máy 13" nổi trên màn hình, giờ 23:59), tiêu đề "QUY TẮC 0N" đỏ, từ khóa đỏ trong câu luật ("tuyệt đối không bước qua cửa quán"), bảng "CÒN LẠI 01:00:00", thông báo hệ thống ("ĐÃ THANH TOÁN, KHÁCH ĐÃ RỜI QUÁN", "KHÔNG TÌM THẤY THÔNG TIN KHÁCH HÀNG", "TÍN HIỆU BỊ GIÁN ĐOẠN"), tờ phiếu hồ sơ có mã vạch. Chữ này đọc được nhờ máy đẩy gần, không cần phụ đề.
- Hai kênh không lấn nhau: khi luật hiện trên màn hình thì không có phụ đề lời thoại.

## 10. Bối cảnh

- Quán net kiểu 2010: dãy máy hai bên hành lang dài, ghế xoay, bàn gỗ cam, quầy thu ngân dán giá nước ngọt, poster giải đấu, lịch ngày 13, đồng hồ số đỏ "GIỜ HÀ NỘI". Cửa kính, mặt tiền biển vàng "NET - 2.000Đ/GIỜ".
- Phòng phụ gắn với luật: phòng lưu trữ, gara xe máy, hành lang lặp. Mỗi phòng chỉ cần 1 đến 2 vật nhận diện (quầy, kệ hộp, cửa gỗ có biển).
- Hành lang dài dùng để tạo cảm giác "đi hoài không tới" (phần 1, giây 55 đến 64).
- Bố trí lại cùng một bộ vật (bàn quầy, màn hình quản lý máy, cửa kính, ghế) ở nhiều phần, chỉ đổi góc máy và ánh sáng.

## 11. Số đo (script scripts/do_clip.py)

| | Dài (s) | Cắt cứng / phút | Độ sáng TB | Chuyển động TB | Phụ đề che (%) | Cụm phụ đề TB (s) | LUFS |
|---|---|---|---|---|---|---|---|
| Phần 1 (a) | 84,0 | 0,7 | 62,6 | 1,77 | 32 | 1,7 | -23,6 |
| Phần 2 (d) | 116,0 | 5,7 | 70,8 | 1,06 | 20 | 1,9 | -15,0 |
| Phần 3 (c) | 129,0 | 4,7 | 69,0 | 1,33 | 14 | 1,8 | -15,7 |
| Phần 4 (b) | 155,0 | 3,1 | 68,4 | 1,81 | 18 | 1,9 | -20,8 |

Ngưỡng phát hiện cắt cứng 12 hoặc 6 lần độ lệch trung vị; chuyển cảnh mờ chồng và máy trôi không tính. Số cụm phụ đề đếm trên vùng 74 đến 86 phần trăm chiều cao, ngưỡng trắng 225; bản xuất mov nén mạnh nên có thể đếm thiếu.

## 12. Điểm mạnh nên học, điểm cần tránh

Học: luật hiện ngay trong thế giới (không cần người kể), một giờ đóng băng làm nhịp, tránh hẳn mặt nhân vật, máy bám hành động, đỉnh mỗi phần là một cú phá vỡ không gian, kết bằng câu mở của phần sau.

Tránh: không dùng lại chữ "quán net", "máy 12", "máy 13", "khách 13", "23:59", lịch ngày 13, bảng "giải đấu 2010", áo đỏ cổ tay trắng, áo xanh lá chủ quán, các luật 01 đến 06 nguyên văn, hay cả dấu hiệu kênh; hình ở dưới độ phân giải 576x1024 của mẫu nên làm 1080x1920 sạch hơn.
