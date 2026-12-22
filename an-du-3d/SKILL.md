---
name: an-du-3d
description: "Làm video tiếng Việt 9:16 (TikTok, YouTube Shorts) giải thích một vấn đề có số liệu bằng một thế giới ẩn dụ 3D: đồ vật mọc tay chân, không có mặt, máy quay lao và nhòe, phụ đề sáng từng tiếng, tắt nhạc trước cú lật, kết bằng câu hỏi chọn phe. Dùng khi người dùng gọi an-du-3d, nói 'video ẩn dụ', 'giống clip khu vườn dân số', 'giải thích số liệu bằng hình ảnh 3D'. Cần cài kèm skill video-studio (giọng đọc)."
---

# an-du-3d

Phiên bản skill: 0.2.0 (khớp file `VERSION`; xem `CHANGELOG.md`). `SKILL` là thư mục chứa file này.

Biến một vấn đề khô (tiền, dân số, thói quen, công nghệ) thành **một thế giới ẩn dụ** và diễn số liệu bằng hành động của đồ vật. Hình dựng bằng bộ render C++ riêng chạy trên CPU (bóng mềm, sáng dội nướng sẵn, phản chiếu nước, nhòe chuyển động, xóa phông, hạt mềm cho lửa, khói, bụi, sương), cảnh viết bằng Python trên thư viện `thuvien/`. Giọng VieNeu, mốc từng tiếng và chuẩn hóa âm lượng lấy từ `video-studio` đang cài. Nhạc và tiếng động tổng hợp bằng code. Phông Be Vietnam Pro tải lần đầu từ google/fonts (ghim commit và sha256). Cần `g++` có OpenMP, ffmpeg, numpy, OpenCV, Pillow, scipy.

Dùng khi nội dung có cơ chế nhân quả và vài con số. Không dùng cho truyện có đối thoại hoặc cần diễn mặt (dùng chibi25d, chibi2dnew), kinh dị (kinh-di-pov-3d), hướng dẫn thao tác từng bước (video-studio).

## Mười điều làm nên kiểu này
1. Một ẩn dụ cho cả bài; mỗi khái niệm một vật, dạy bằng "Hình dung X là Y".
2. Mở bằng kết luận có số ngay giây 0. Không chào, không tiêu đề.
3. Nhân vật là đồ vật có tay chân, không mặt. Cảm xúc bằng dáng, bẹp, nghiêng.
4. Mỗi câu một hình, khoảng 2 giây một cảnh, đổi cỡ cảnh liên tục.
5. Cú chạm trùng tiếng khóa: hình, tiếng động, rung máy cùng lúc.
6. Máy lao có nhòe rồi trôi chậm; mọi thứ luôn cử động nhẹ.
7. Số chỉ nằm trên vật thật (biển, thẻ, thước), không có đồ họa bay.
8. Ánh sáng đổi theo cảm xúc của nhịp.
9. Tắt nhạc ngay trước "Vì sao?" và cú lật.
10. Kết bằng hai lựa chọn cân bằng, cũng là hai vật trong hình.

## Quy trình

Dự án đặt ở `~/studio/<slug>/`, gồm `scenes.json` và `canh.py`. Tự làm trong phiên chính, không cần subagent trừ kiểm chứng và một lượt chấm khung trước khi giao.

0. **Nhận việc.** Chạy nền `bash <video-studio>/scripts/setup.sh`, rồi `source ~/studio/studio.env`. Mặc định: 9:16, 60 giây, giọng Hải Đăng. Báo trước thời gian render (bảng dưới). Có tài liệu dự án thì đọc sổ video đã làm.
1. **Ẩn dụ và lời.** Đọc `references/cong-thuc-kich-ban.md`. Viết bảng ẩn dụ, rồi `scenes.json` theo mẫu `vi-du/bao-gao/scenes.json`. Số thật phải có nguồn trong `claims`.
   **Cổng duyệt 1:** gửi bảng ẩn dụ, lời, nguồn. Chờ duyệt, trừ khi người dùng nói "chạy thẳng".
2. **Tiếng.** `python3 SKILL/scripts/chay.py DU_AN tieng`, xem tổng thời lượng, chỉnh lời hoặc `speed`.
3. **Đọc lại câu lơ lớ.** Chạy `setup.sh --dich` và `lay_whisper.py medium` của video-studio một lần, rồi `python3 SKILL/scripts/giong.py DU_AN` và `chay.py DU_AN moc`. Máy chỉ so chữ chép lại: người dùng vẫn phải nghe.
4. **Cảnh.** Đọc `references/ngu-phap-hinh.md` và `vi-du/bao-gao/canh.py`, viết `canh.py`.
5. **Khung thử.** `chay.py DU_AN thu` ra `build/thu.jpg` (hai khung mỗi cảnh). Xem cỡ thật: `thu 3.2,5.1`. `python3 SKILL/scripts/soi.py DU_AN` báo biển bị cắt, biển nằm dưới phụ đề, cảnh quá dài. Phóng to soi vật mới, nước, lửa, lá; vật nhìn giả sau vài lần sửa thì làm lại.
6. **Bản nháp.** `chay.py DU_AN nhap` ra `renders/nhap.mp4`. **Cổng duyệt 2**, trừ "chạy thẳng".
7. **Bản cuối.** `chay.py DU_AN cuoi`, chạy nền; mỗi cảnh một file nên dừng giữa chừng thì chạy lại sẽ làm tiếp, và chỉ cảnh đã đổi được dựng lại. Ép dựng lại: `cuoi s03,s07` (tên hàm trong `canh.py`). Chỉ đổi nhạc, tiếng động: `chay.py DU_AN tron`.
8. **Kiểm.** `chay.py DU_AN kiem` (tốc độ lời, cụm phụ đề, nguồn, biển, gợi ý chỗ cần soi chớp hình, so số đo với clip mẫu). Sau đó giao một agent mới chấm ảnh ghép khung như người làm nghề khó tính, sửa theo, rồi mới giao. `[XEM]` là cần sửa hoặc giải thích được.
9. **Giao.** Viết `metadata.md` và `credits.md` (VieNeu, font Be Vietnam Pro, hình và âm thanh tự tạo), rồi `chay.py DU_AN giao`. Ảnh bìa lấy tại giây `bia` trong `scenes.json`. Nói rõ chỗ còn yếu và chỗ chưa kiểm được. Studio không tự đăng.

## Thời gian render (đo trên workspace 2 lõi, không GPU)

| Bản | Tốc độ | Video 18 giây (đo) | Video 60 giây (suy ra) |
|---|---|---|---|
| nháp 360x640, 15 khung/giây | khoảng 0,8 giây/khung | 3,5 phút | khoảng 12 phút |
| cuối 1080x1920, 30 khung/giây | 3,2 đến 4,7 giây/khung | khoảng 33 phút | khoảng 110 phút |

Khung thử (`thu`) của video 18 giây mất khoảng 1,5 phút. Sửa `engine/` hoặc `thuvien/` thì mọi cảnh được dựng lại. Video dài thì chạy `cuoi` ở nền nhiều lượt.

## Ràng buộc
- Clip mẫu chỉ để học cách làm. Không dùng lại: vườn cây ăn trái làm đất nước, cây quấn khăn rằn, bầu cây ghi năm, cò lá dừa, vịt áo khoác, câu chữ của clip.
- Số liệu, chính sách, sức khỏe: có nguồn uy tín, link cụ thể, không Wikipedia; nói rõ khi chưa kiểm được.
- Không đưa lời khuyên tài chính, y tế cá nhân; câu kết là câu hỏi, không phải chỉ định.
- Không mở bằng "Ở thị trấn này".

## Chưa làm, chưa kiểm chứng
- Hình là kiểu 3D cách điệu, không phải ảnh thật: ruộng, mưa, lửa, nước nhìn gần vẫn đơn giản.
- Thư viện mới có một bối cảnh bếp, một bối cảnh ruộng, nhân vật bao gạo và con mọt. Chủ đề khác phải dựng vật mới trong `canh.py`, mất thêm thời gian.
- Chỉ có khổ 9:16. Bản 16:9 cần bố cục máy quay riêng, chưa có.
- Giữ `giu_cuoi` không quá 1,5 giây.
- Mốc từng tiếng là ước lượng của `moc_tu.py`, có thể lệch khoảng 0,1 giây.
