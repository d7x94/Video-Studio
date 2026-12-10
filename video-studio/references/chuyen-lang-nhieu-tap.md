# Chuyện làng nhiều tập: chibi dán trên nền 3D, kể ngôi thứ nhất, môtip lặp lại

Rút từ một clip TikTok khổ dọc người dùng gửi ngày 2026-12-10 (một tập giữa của loạt truyện hư cấu về một lớp học ở làng ven sông, 200,5 giây gồm 4,0 giây màn kết của TikTok, 30 hình/giây). Chỉ học cách làm: không lấy nhân vật, tên, tình tiết, câu chữ, tên kênh hay logo của clip. Biến thể kịch bản tương ứng ở `profiles/ke-chuyen.md` mục "Chuyện làng nhiều tập".

## Số đo

Đo bằng `phan_tich_clip.py` (bản 1.64.0, tự cắt viền đen), ffmpeg `ebur128` và faster-whisper medium (`chep_loi_goc.py --ngon-ngu vi`, bản chép máy, chưa duyệt); là ước lượng trên một clip.

| Mục | Giá trị |
|---|---|
| Khung | 576x1026, nhưng hình thật là 574x322 (16:9) đặt giữa, viền đen trên dưới: hình chỉ chiếm 31% khung |
| Cú cắt | 93 cảnh ở ngưỡng 0,3 sau khi cắt viền (trung vị 1,9 giây, trung bình 2,2 giây). Chưa cắt viền thì cùng ngưỡng chỉ bắt 2 cảnh: lỗi này đã sửa trong `phan_tich_clip.py` |
| Lời đọc | 0 đến 185,6 giây, một người kể, khoảng 692 tiếng, khoảng 3,7 tiếng mỗi giây tính cả nghỉ (3,9 trên 176 giây có tiếng theo VAD); 127 đoạn, trung bình 1,5 giây một đoạn |
| Âm lượng | -4,4 LUFS tích hợp, đỉnh thật +2,6 dBTP, LRA 1,9 LU: bản đăng bị ép rất mạnh, vượt 0 dBFS. Studio giữ -14 LUFS bằng `chuan_am.sh`, không chép mức này |
| Nhạc nền | Chưa tách được (tiếng có ở 94% thời lượng ngay cả khoảng lặng giữa câu); chưa ai nghe lại |

## Tạo hình

- **Chibi dán trên nền 3D (2,5D)**: nhân vật phẳng, đầu to bo vuông, mắt chấm hoặc kính tròn, viền trắng dày như sticker, đứng trên bối cảnh 3D đa giác thấp (bến sông, bãi bồi, lớp học, cổng trường). Nền mờ theo độ sâu, ánh sáng ấm, tối góc.
- **Đám đông là nhân vật tập thể**: một mẫu chibi nhân bản thành cả lớp, cả làng, xếp hàng hai bên bờ; vài đứa có dấu riêng (áo sọc, mũ màu) để người xem bám theo giữa đám đông.
- **Chữ môtip trong bối cảnh**: một chữ to màu tím khắc trên mặt bàn hiện ngay khung đầu, quay lại ở giữa truyện và cuối truyện (in ngược lên lưng áo một nhân vật). Một chữ khác (lời bí mật) hiện bên cạnh nhân vật trong cảnh hồi tưởng.
- **Số đếm bật lên**: số vàng viền đen nhảy lên trên từng vật khi lời đọc đếm (bàn 1 đến 16, vòng 1, 2, 3).
- **Tiếng động thành chữ**: tiếng đập cửa viết thành chữ trắng bên cạnh cửa.
- **Máy quay theo con số**: cận một nhân vật rồi kéo lùi nhanh lộ cả đám đông đúng lúc đọc con số. Toàn cảnh mở nơi chốn, cận mặt cho phản ứng. Một lần chuyển cảnh bằng sương trắng đúng câu lời có chữ "sương".
- **Hồi tưởng**: tông nâu úa, tối góc, nhân vật trẻ hơn hoặc đồ vật cũ (chum nước, nôi).
- **Phụ đề**: 1 đến 3 tiếng, trắng đậm viền đen, giữa phía dưới hình; lời nhân vật giữ ngoặc kép trong phụ đề.

## Cách viết lời

- Ngôi thứ nhất, người kể là một đứa trẻ trong cuộc; lời nhân vật khác được kể lại trong lời dẫn, một giọng suốt video.
- Tập giữa của loạt: câu đầu nối thẳng tập trước ("Rồi tôi..."), không tóm tắt, không chào. Câu cuối gợi tập sau bằng nơi chốn chung của loạt, không kêu gọi theo dõi.
- Câu rất ngắn (3 đến 8 tiếng), nhiều câu một hai tiếng chốt nhịp ("Đủ.").
- **Ba môtip lặp lại, mỗi lần đổi nghĩa**: một chữ viết (khắc trên vật, rồi in ngược lên người), một nghi thức có tiếng (cả lớp gõ, rồi người lớn gõ đúng nhịp đó để tỏ ý), một con số (đếm lúc lo, đếm lại lúc yên: "đủ").
- **Câu chê thành câu khen**: người ngoài nói một câu chê ở giữa truyện; câu chốt của tập nhắc lại đúng câu đó rồi lật nghĩa.
- **Bí mật hai người**: một chữ người lớn chỉ nói một lần trong quá khứ (hồi tưởng), đứa trẻ trả lại ở giữa truyện làm cao trào cảm xúc thứ nhất. Người kể nói "chỉ tôi nghe thấy" để giải thích vì sao người kể biết chuyện riêng.
- **Cử chỉ thay lời** ở cao trào thứ hai: người lớn quyền lực không phán, chỉ làm một việc nhỏ (bẻ đôi đồ ăn đưa cho người kia) rồi nói một câu ngắn.
- Hài nhẹ chen giữa phần cảm động: đứa nhát nhất được đứa lớn dọa rồi làm theo; đồ vật lố bịch (chữ in ngược trên lưng áo).
- Hậu truyện ngày thường sau cao trào (ngày đầu tuần, đồ vật trở về chỗ cũ) để kết êm, không giảng giải.

## Dàn ý theo phần trăm lời đọc (185,6 giây)

| Mốc | Việc kể | Hình |
|---|---|---|
| 0 đến 2% | Nối tập trước bằng một hành động | Cận chữ môtip trên mặt bàn |
| 2 đến 10% | Đi tới nơi xảy ra chuyện, cả làng tò mò | Đi trên bến, nhà đóng cửa, sương tan |
| 10 đến 17% | Lộ vật lạ và con số | Số đếm bật lên trên từng vật, kéo lùi lộ đám đông |
| 17 đến 39% | Lời cấm cũ của người lớn; người kể đứng ra; thang leo 3 nấc (tôi, hai bạn, đứa nhát nhất); nghi thức tập thể | Cận, số vòng, đám đông hai bờ |
| 40 đến 46% | Câu chê của người ngoài (cài cho câu chốt); người kể nói câu then chốt | Đám đông người lớn, cận người kể |
| 47 đến 54% | Bí mật hai người, cao trào cảm xúc 1 | Hồi tưởng tông nâu, cận người lớn khóc |
| 54 đến 77% | Người lớn quyền lực bước xuống; cử chỉ thay lời; lời thì thầm kể quá khứ (hồi tưởng); quyết định đổi hướng | Toàn cảnh im lặng, cận tay, hồi tưởng |
| 78 đến 95% | Hậu truyện ngày thường, môtip chữ quay lại (hài), đếm lại "đủ" | Lớp học, cổng trường |
| 95 đến 100% | Câu chê lặp lại, lật nghĩa; gợi tập sau | Toàn cảnh làng |

## Làm với thư viện studio

- **Khổ**: dựng thẳng 9:16 (`new_project.sh PROJECT portrait dio`). Không đặt hình 16:9 giữa viền đen như clip: mất 69% màn hình và phụ đề nhỏ.
- **Chibi dán trên nền 3D**: cảnh `"kieu": "chibi"` của `dio`, dựng bằng `chibi_kit.js` với viền sticker `K.stage(setup, {sticker: 9})` (tham số này thêm ở 1.64.0; mặc định vẫn 0 như các cảnh cũ). Nền: `K.harbor(scene)` của `chibi_kit.js` (bến cảng, làng) hoặc các hàm của `world.js` (`dock`, `pier`, `boat`, `house`, `palm`, `land`). Tông ấm và tối góc: `phim.js` (`references/canh-3d-ba-kieu.md`).
- **Đám đông**: gọi `C.add` nhiều lần với các vai trẻ em của dàn đã khóa (`be-an`, `be-mai`), xen `dir` và hàng trước sau. Video mẫu dưới đây dùng 6 nhân vật; chưa đo cảnh 30 nhân vật (render có thể chậm hơn nhiều).
- **Chữ môtip, số đếm, tiếng động thành chữ**: `S.label(text, {x, y, at, size, color, rot})` của `shell.js` trong cảnh `dio`; kiểu 2D và chibi thường dùng `chu-boi-canh.js` (`hien`, `demSo`).
- **Hồi tưởng**: kiểu chibi 2D dùng `C.shade` màu nâu (`references/ngon-ngu-hinh-canh-doi-thuong.md`); `dio` chưa có pass tông nâu riêng, `phim.js` chỉ chỉnh màu kiểu phim chung.
- **Phụ đề**: `inject.py --cum-ngan` (cụm ngắn một dòng ở 74% chiều cao khung). Đầu nhân vật không đứng ở dải này: đặt chân đám đông thấp (y khoảng 1700 đến 1860 trên khung 1920) hoặc cao hẳn lên, rồi chạy `kiem_bo_cuc.py`. Video mẫu cảnh 2 để đầu ba bạn nhỏ ngang dải phụ đề và chữ đè lên mặt.
- **Giọng**: một người kể; theo hồ sơ `ke-chuyen.md` (giọng kể chuyện, tốc độ khoảng 1,0). Clip đọc khoảng 3,9 tiếng trên mỗi giây có tiếng, chậm hơn Hải Đăng 1.05 của biến thể "quy luật kỳ lạ" (khoảng 4,3): ngân sách lời tính lại bằng `soat_canh.py --muc-tieu`.

Video mẫu kỹ thuật (2026-12-10, môi trường không GPU): 2 cảnh `chibi` trên nền `harbor`, viền `sticker: 9`, 6 bạn nhỏ rồi thêm cô giáo, 7,0 giây, giọng Mai Anh, nhạc `ke-chuyen`. Đã chạy `new_project.sh . portrait dio`, `tts.py`, `moc_tu.py`, `build_mau.py`, `hyperframes check` hai cảnh đạt, `dung_tung_canh.py render` (55 giây cho 7,0 giây video, khoảng 7,9 giây máy cho 1 giây video, một lần đo), `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `inject.py --cum-ngan --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, 0 đoạn hình đen). Chưa ai nghe lại âm thanh.

## Giới hạn đã biết

- Chưa có: kéo lùi máy theo mốc từ (đang dùng `K.cam` đẩy hay lùi đều suốt cảnh), chuyển cảnh sương, pass tông nâu cho `dio`, số đếm bật lên gắn vào vật 3D (nhãn `S.label` đặt theo tọa độ khung, không bám vật khi máy chạy; `nhan_vang.js` của kiểu `to-manh` có bám vật nhưng là nhãn vàng).
- Chibi của studio là dàn đã khóa (`references/nhan-vat-chibi.md`), mặt có chi tiết hơn chibi của clip; không vẽ lại kiểu mặt của clip.
- Truyện về trường lớp, trẻ em: giữ nội dung hợp trẻ em, không dựa vào người thật, trường thật có thể nhận ra.
