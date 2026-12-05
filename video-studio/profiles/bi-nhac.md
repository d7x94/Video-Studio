# Hồ sơ: Bi nhạc (viên bi rơi, mỗi lần chạm là một nốt)

**Dùng khi**: người dùng muốn video ngắn không lời: viên bi nảy trên các ống và thanh gõ, mỗi lần chạm phát một nốt và ống sáng lên, máy quay bám theo bi ("marble music", "bi nhạc", "bi nảy theo nhạc").

Công cụ riêng: `scripts/bi_nhac.py`, quy trình ở `references/che-do-bi-nhac.md`. Không đi qua bước 2 đến 5 và 3b, 3c của `SKILL.md` (không kịch bản lời, không lồng tiếng, không HyperFrames); vẫn giữ cổng duyệt bản xem trước.

## Mặc định

| Mục | Giá trị |
|---|---|
| Khổ hình | 9:16 (TikTok); 16:9 khi người dùng yêu cầu (là một lần dựng đường riêng) |
| Thời lượng | 20 đến 30 giây |
| Nhịp | 92 bpm |
| Lời đọc, phụ đề | Không có |
| Nhạc | Tiếng gõ studio tự tổng hợp; mặc định studio tự soạn giai điệu |
| Bảng màu, tiếng | `den-neon`, `marimba` |
| Vật liệu | `ong`; người dùng nói "đàn đá" thì `dan-da` (nhịp không quá 140 bpm) |
| Kiểm chứng | Không áp dụng (không có khẳng định); chữ trên hình có số liệu thì quy tắc kiểm chứng chung vẫn áp dụng |

## Bản quyền (bắt buộc)

- Không chép giai điệu từ clip tham khảo, bài hát hay bản nhạc còn bản quyền. Nghe ra hay đo được cao độ của clip cũng không dùng.
- Người dùng gửi chuỗi nốt hoặc yêu cầu một bài cụ thể: chỉ làm khi là bài của chính họ hoặc bài đã thuộc phạm vi công cộng mà họ xác nhận; ghi tên bài và xác nhận đó vào `credits.md`. Không chắc thì soạn giai điệu mới.
- Không lấy logo, tên kênh, tạo hình đồ vật đặc trưng của kênh khác.

## Giữ người xem

- Bi vào cú chạm đầu trong khoảng 1,2 giây; khung đầu đã thấy các ống tối chờ sẵn để người xem đoán đường đi.
- Một hành động một tiếng: không thêm nhạc nền đè lên tiếng gõ.
- Đoạn gõ thanh gỗ (`x`) xen giữa các câu nhạc để đổi chất tiếng và đổi hình.
- Kết ở nốt chủ âm, không thêm màn kết dài.

## Metadata

- Chú thích ngắn, không nêu tên bài hát khi giai điệu do studio soạn.
- `credits.md`: giai điệu (studio tự soạn, hoặc nguồn người dùng xác nhận), hình và tiếng do studio tạo bằng code.
