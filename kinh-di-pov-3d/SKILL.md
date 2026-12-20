---
name: "kinh-di-pov-3d"
description: "Làm video TikTok 9:16 và YouTube tiếng Việt kinh dị truyện luật, góc nhìn thứ nhất, dựng 3D kiểu game, luật hiện trên màn hình trong thế giới, quay một mạch, không thấy mặt nhân vật. Dùng khi người dùng muốn video 'giống video tham khảo quán net 23:59', chuỗi nhiều phần, hoặc nói kinh dị POV 3D. Cần cài kèm skill video-studio để dựng, lồng tiếng, QA; skill này chỉ thêm công thức và công cụ đo."
---

# kinh-di-pov-3d

Phiên bản skill: 0.1.0 (khớp file `VERSION`; xem `CHANGELOG.md`).

Kinh dị POV 3D, truyện luật trong thế giới game.

Skill này độc lập về đóng gói nhưng không chép lại công cụ dựng: nó là một hồ sơ làm việc đặt lên trên `video-studio` (phải cài cả hai trong claude.ai) (quy trình, cổng duyệt, casting, lồng tiếng VieNeu, dựng HyperFrames/Three.js, QA, giao gói đều theo bản video-studio đang cài). Ở đây chỉ ghi những điểm khác. Hợp với quy định dự án AI Video Team: một video trọn trong một cuộc chat, dừng chờ duyệt kịch bản và bản xem trước trừ khi người dùng nói "chạy thẳng", không dùng chữ, nhân vật, nhạc của người khác.

Gốc của skill: phân tích 4 clip mẫu (xem `references/phan-tich-4-clip-quan-net.md`, có số đo và mốc giây). Đây là công thức đã quan sát, chưa có video nào dựng bằng skill này, nên phần "chưa kiểm chứng" ở cuối là có thật.

## Khi nào dùng

Dùng: kinh dị có luật ("quy tắc quỷ dị", "quy luật kỳ lạ" tông tối), muốn cảm giác chơi game kinh dị, nhiều phần nối nhau. Không dùng: kinh dị kể chuyện chibi/line-art (đã có kiểu hình riêng trong video-studio), video cần nhân vật nói chuyện diễn xuất mặt.

## Công thức (10 điều rút từ mẫu)

1. Một địa điểm, một giờ đóng băng (đồng hồ đỏ không bao giờ nhúc nhích), vài vật nhận diện lặp lại ở mọi cảnh. Chọn tiền đề mới và kiểm `claude/so-video-da-lam.md` trước khi đề xuất. Không mở bằng "Ở thị trấn này".
2. Luật hiện trên màn hình, trong thế giới, từ một nguồn lạ nhắn tới (không người kể đọc luật). Mỗi lần một luật, từ khóa chính tô đỏ. Chữ luật không đọc thành tiếng.
3. Không giải thích luật. Ngay sau mỗi luật là một cảnh thử luật nguy hiểm. Nhân vật chính hiểu muộn hơn người xem.
4. Không bao giờ để thấy mặt nhân vật: nhìn từ sau, cắt ngang ngực, bị màn hình che, mờ trong camera giám sát. Cảm xúc kể bằng tư thế, nhịp máy, giọng và chữ đỏ. Đây là chủ ý tạo sợ, đừng "sửa".
5. Quay gần như một mạch: 0 đến 6 cú cắt cứng mỗi phút. Chuyển cảnh bằng máy trôi, xoay, đẩy đến vật cần đọc. Ống kính rộng, tối góc, lắc nhẹ.
6. Góc nhìn thứ nhất là chính, thấy hai tay ở dưới khung (cầm điện thoại, giấy, bàn phím). Cảnh ngoài (sau lưng nhân vật) chỉ dùng khi cần thấy một hành động lớn.
7. Mỗi phần có một "cú phá vỡ không gian" ở đỉnh (hành lang lặp, tắt đèn, leo tường, đảo trọng lực). Hành động lớn dành cho mở đầu, cú lật, cao trào; cảnh thường chỉ cần một hành động rõ.
8. Hai kênh chữ tách bạch: chữ trong thế giới (cửa sổ chat, thông báo hệ thống, hồ sơ, giờ) và phụ đề lời thoại cụm ngắn. Không để hai kênh hiện cùng lúc.
9. Âm thanh trầm, bóp, nhiều khoảng lặng; cú nhấn đột ngột đặt đúng lúc luật bị phá; im lặng trước câu treo.
10. Nhiều phần: câu cuối phần này là câu đầu phần sau; mỗi phần 80 đến 160 giây, dừng ngay ở một cú treo, không tóm tắt.

## Quy trình (đánh số theo video-studio)

0. Nhận việc: hỏi một lần số phần và khổ; mặc định 1 phần, 9:16, 90 đến 120 giây. Chưa giao thì không tự làm nhiều phần.
1. Kịch bản (viết `scenes.json` như video-studio, thêm phần dưới): lập "sổ luật" (`references/mau-dac-ta.md`): 3 đến 6 luật, mỗi luật có điều kiện kích hoạt, cú thử luật, hậu quả; không luật nào mâu thuẫn nhau. Chọn một vật bám theo (một con số, một giờ, một món đồ) và để nó trong hình mọi cảnh. Kiểm sổ luật bằng người đọc độc lập trước cổng duyệt 1 (project đã có QA độc lập).
2. Danh sách cú máy: 6 đến 10 cú máy liên tục mỗi phần, mỗi cú 8 đến 20 giây, ghi điểm đầu, điểm cuối, vật được đẩy đến (`references/mau-dac-ta.md`). Có đúng một cú phá vỡ không gian.
3. Casting: 3 vai là đủ: người chơi (áo màu nổi, nhìn từ sau), "thứ lạ" cao bất thường không có mặt, và một "bản sao" chỉ là bóng hoặc chữ. Dựng bằng nhân vật 3D thấp khối ưu tiên Quaternius (dự án không có Adobe, không dùng Mixamo); xem `references/nhan-vat-3d.md` của video-studio. Nhân vật đã chốt không đổi.
4. Dựng cảnh bằng Three.js trong HyperFrames (xem `canh-3d-ba-kieu.md`, `dien-xuat-3d.md`, `night.js`, `phim.js` của video-studio cho ánh sáng đêm và chỉnh màu). Màn hình trong thế giới là mặt phẳng gắn chữ (hình từ canvas) đặt đúng chỗ trong cảnh, để máy đẩy lại gần là đọc được. Bảng màu: lục lạnh cho đèn, cam gỗ, đỏ cho đồng hồ, lam cho màn hình, vùng tối hơi xanh. Tối góc nặng, hạt nhẹ, lắc máy nhẹ. Mỗi cú máy là một cảnh render riêng (dựng từng cảnh theo `dung-tung-canh.md`).
5. Lồng tiếng: VieNeu qua quy trình video-studio, 2 đến 3 giọng, chỉ lời thoại ngắn 1 đến 3 giây; không đọc chữ luật. Giọng nhân vật chính chọn bằng cách gửi mẫu nhiều giọng (dự án chưa chốt giọng cho thể loại quy tắc quỷ dị).
6. Âm thanh: theo `am-thanh-kinh-di.md`: nền trầm tổng hợp, tiếng động theo giây của lời hoặc cú máy, im lặng 0,5 đến 2 giây trước câu treo và trước cú phá vỡ. Nhạc có sẵn của người dùng chỉ dùng theo `claude/nhac-nen-kinh-di-co-san.md`; không tìm nhạc trên mạng. Chuẩn -15 đến -16 LUFS.
7. Phụ đề: cụm ngắn 1,2 đến 2,4 giây, trắng đậm viền đen, 2 dòng ở khoảng 74 đến 86 phần trăm chiều cao (dưới vùng giao diện của TikTok vẫn phải đọc được: dùng `kiem_bo_cuc.py`). Tiêu đề video chỉ hiện khoảng 2 giây đầu rồi mờ.
8. QA và giao: `check_output.py` của video-studio, cộng đo so mẫu: `python3 -I scripts/do_clip.py renders/final_9x16.mp4` (so cắt/phút, độ sáng, chuyển động, phụ đề, độ to với `references/chuan-do.json`). Lệch không có nghĩa là sai; phải có lý do ghi vào báo cáo giao. Xem mắt các khung: không thấy mặt nhân vật nào, không có hai kênh chữ cùng lúc, đồng hồ không chạy, vật nhận diện có mặt ở mọi cảnh.

## Ràng buộc

- Mọi số liệu thật, luật có thật ngoài đời (nếu lấy cảm hứng từ tin có thật) phải có nguồn đã đối chiếu; truyện hư cấu thì ghi rõ là hư cấu trong metadata.
- Không dùng lại nội dung của clip mẫu: không "quán net", "máy 12/13", "khách 13", "23:59", lịch ngày 13, "giải đấu 2010", áo đỏ cổ tay trắng, áo xanh lá của chủ quán, luật nguyên văn, hay bất kỳ dấu kênh nào.
- Không đăng lên nền tảng: studio chỉ giao gói. Kênh của người dùng: 8Sáu (@8.sau).
- Mẫu gợi ý tiền đề (chưa kiểm sổ, chỉ để khởi động): tiệm giặt ủi tự động 24 giờ, quán karaoke trong hẻm, siêu thị 0 giờ có luật cho nhân viên ca đêm. Mỗi cái phải qua bước kiểm sổ và được người dùng duyệt.

## Việc chưa làm, chưa kiểm chứng

- Chưa dựng video nào bằng quy trình này; thời gian render cảnh 3D ở 1080x1920 trên workspace không GPU chưa đo (video-studio ghi khoảng 9 đến 10 giây máy cho 1 giây video ở cảnh 3D có chỉnh màu).
- Chưa phân loại từng tiếng động của clip mẫu; phần âm thanh chỉ rút từ phổ và độ to.
- Chưa thử "quay một mạch" kéo dài hơn 20 giây cho một cảnh render: nếu cảnh dài làm render chậm hoặc lỗi bộ nhớ, chia thành các cú máy nối ở chỗ máy che vật.
- `do_clip.py` đếm cắt cứng và phụ đề bằng ngưỡng cố định; bản xuất nén mạnh có thể đếm thiếu phụ đề.
