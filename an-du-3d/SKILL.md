---
name: an-du-3d
description: "Làm video tiếng Việt 9:16 (TikTok, YouTube Shorts) giải thích một vấn đề có số liệu bằng một thế giới ẩn dụ 3D: đồ vật mọc tay chân, không có mặt, máy quay lao và nhòe, phụ đề sáng từng tiếng, tắt nhạc trước cú lật, kết bằng câu hỏi chọn phe. Dùng khi người dùng gọi an-du-3d, nói 'video ẩn dụ', 'giống clip khu vườn dân số', 'giải thích số liệu bằng hình ảnh 3D'. Cần cài kèm skill video-studio (giọng đọc)."
---

# an-du-3d

Phiên bản skill: 0.1.0 (khớp file `VERSION`; xem `CHANGELOG.md`). `SKILL` là thư mục chứa file này.

Biến một vấn đề khô (tiền, dân số, thói quen, công nghệ) thành **một thế giới ẩn dụ** và diễn số liệu bằng hành động của đồ vật. Hình dựng bằng Three.js với bộ render tích lũy riêng (nhòe chuyển động, xóa phông, bóng mềm, khử răng cưa). Giọng VieNeu, mốc từng tiếng và chuẩn hóa âm lượng lấy từ `video-studio` đang cài. Nhạc và tiếng động tổng hợp bằng code.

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

Dự án đặt ở `~/studio/<slug>/`, gồm `scenes.json` và `canh.js`. Tự làm hết trong phiên chính, không cần subagent trừ kiểm chứng.

0. **Nhận việc.** Chạy nền `bash <video-studio>/scripts/setup.sh`. Mặc định: 9:16, 45 đến 60 giây, giọng Hải Đăng. Báo trước thời gian render (bảng dưới). Có tài liệu dự án thì đọc sổ video đã làm.
1. **Ẩn dụ và lời.** Đọc `references/cong-thuc-kich-ban.md`. Viết bảng ẩn dụ, rồi `scenes.json` theo mẫu `vi-du/cai-lu/scenes.json`. Số thật phải có nguồn trong `claims`.
   **Cổng duyệt 1:** gửi bảng ẩn dụ, lời, nguồn. Chờ duyệt, trừ khi người dùng nói "chạy thẳng".
2. **Tiếng.** `python3 SKILL/scripts/chay.py DU_AN tieng`, xem tổng thời lượng, chỉnh lời hoặc `speed` (0,85 đến 1,15).
3. **Cảnh.** Đọc `references/ngu-phap-hinh.md` và `vi-du/cai-lu/canh.js`, viết `canh.js`. Dựng vật chính trước, dùng lại ở mọi cảnh.
4. **Khung thử.** `chay.py DU_AN thu` ra `build/thu.jpg` (hai khung mỗi cảnh, cỡ thật). Nhìn và sửa: biển bị cắt, vật che phụ đề, tay che máy, màu cháy. Xem riêng vài giây: `thu 3.2,5.1`.
5. **Bản nháp.** `chay.py DU_AN nhap` ra `renders/nhap.mp4` có tiếng. **Cổng duyệt 2**, trừ "chạy thẳng".
6. **Bản cuối.** `chay.py DU_AN cuoi`, chạy nền, mỗi cảnh một file nên dừng giữa chừng thì chạy lại sẽ làm tiếp. Sửa hình xong thì chạy lại `cuoi`: chỉ cảnh đã đổi được dựng lại (sửa phần dùng chung của `canh.js`, lời hoặc mốc thì dựng lại hết). Ép dựng lại một cảnh: `cuoi a1`, mã là `id` trong `canh.js`, không phải `id` trong `scenes.json`. Chỉ đổi nhạc, tiếng động: `chay.py DU_AN tron` (không render lại).
7. **Kiểm.** `chay.py DU_AN kiem`: tốc độ lời, cụm phụ đề, nhịp cảnh, nguồn, và so số đo với clip mẫu. `[XEM]` là cần giải thích hoặc sửa, không phải lúc nào cũng sai.
8. **Giao.** Viết `metadata.md` (tiêu đề, mô tả, hashtag, nguồn) và `credits.md` (VieNeu, Three.js, font Be Vietnam Pro), rồi `chay.py DU_AN giao`. Gửi file trong `output/`. Studio không tự đăng.

## Thời gian render (đo trên workspace 2 lõi, không GPU)

| Bản | Tốc độ | Video 18 giây | Video 60 giây (suy ra) |
|---|---|---|---|
| nháp 360x640, 15 khung/giây | khoảng 0,4 giây/khung | 2 phút | khoảng 6 phút |
| cuối, 30 khung/giây | khoảng 2,5 giây/khung | 23 phút | khoảng 75 phút |

Bản cuối vẽ ở 720x1280 rồi phóng lên 1080x1920. Muốn nhanh hơn: giảm `mau` của cảnh ít chuyển động xuống 4, giảm vật ở phông. Blender 5.3 (bpy, Cycles 8 mẫu, 540x960) chạy được ở đây nhưng đo khoảng 9 đến 11 giây mỗi khung với cảnh thử đơn giản khi máy đang bận, nên không dùng làm mặc định.

## Ràng buộc
- Clip mẫu chỉ để học cách làm. Không dùng lại: vườn cây ăn trái làm đất nước, cây quấn khăn rằn, bầu cây ghi năm, cò lá dừa, vịt áo khoác, câu chữ của clip.
- Số liệu, chính sách, sức khỏe: có nguồn uy tín, link cụ thể, không Wikipedia; nói rõ khi chưa kiểm được.
- Không đưa lời khuyên tài chính, y tế cá nhân; câu kết là câu hỏi, không phải chỉ định.
- Không mở bằng "Ở thị trấn này".

## Chưa làm, chưa kiểm chứng
- Mới có một video mẫu 18 giây (`vi-du/cai-lu`). Video 60 đến 120 giây chưa chạy trọn.
- Chỉ có khổ 9:16. YouTube Shorts dùng được; bản 16:9 cần bố cục máy quay riêng, chưa có.
- Giữ `giu_cuoi` không quá 1,5 giây: `check_output.py` của video-studio báo lỗi khi video dài hơn timeline quá 0,5 giây (1,6 giây từng lệch 0,52).
- Mốc từng tiếng là ước lượng của `moc_tu.py`, có thể lệch khoảng 0,1 giây.
- Hình đơn giản hơn clip mẫu: ít chi tiết bề mặt, không có ánh sáng dội, tán lá thưa hơn.
