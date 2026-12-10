# Chuyện làng nhiều tập: chibi dán trên nền 3D, kể ngôi thứ nhất, môtip lặp lại

Rút từ ba clip TikTok cùng kênh người dùng gửi ngày 2026-12-10 (phần đầu là tập thứ nhất: một tập giữa của loạt truyện hư cấu về một lớp học ở làng ven sông, 200,5 giây gồm 4,0 giây màn kết của TikTok, 30 hình/giây). Chỉ học cách làm: không lấy nhân vật, tên, tình tiết, câu chữ, tên kênh hay logo của clip. Biến thể kịch bản tương ứng ở `profiles/ke-chuyen.md` mục "Chuyện làng nhiều tập".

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

## Hai clip dọc cùng kênh (đợt 2, 2026-12-10)

Người dùng gửi thêm qua Google Drive hai tập cùng kênh, lần này dựng đúng khổ dọc 576x1024, mỗi tập 182,7 giây (lời đọc hết ở khoảng 178 giây, sau đó là màn kết của TikTok). Cả hai đều là biến thể "quy luật kỳ lạ" đặt ở làng: câu đầu "Ở cái làng này, ..." nêu một lệ hay luật. Tập B: đồng xu rơi ở ngã ba là tuổi của người đánh rơi. Tập C: lệ cưới phải lát đường gạch. Người kể là một đứa trẻ, ngôi thứ nhất. Chỉ học cách làm; không lấy luật, nhân vật hay câu chữ.

| Mục | Tập B | Tập C |
|---|---|---|
| Cảnh (`phan_tich_clip.py`, ngưỡng 0,3) | 144, trung vị 1,2 giây | 118, trung vị 1,3 giây |
| Máy (`--may`) | 89 đẩy vào (trung vị khoảng 9% cỡ hình mỗi giây), 12 kéo lùi, 22 lia ngang, 16 lia dọc, 5 đứng | 66 đẩy vào (khoảng 10%/giây), 12 kéo lùi, 19 lia ngang, 7 lia dọc, 10 đứng |
| Lời (faster-whisper medium) | khoảng 647 tiếng trong 178 giây, khoảng 3,6 tiếng mỗi giây | khoảng 628 tiếng trong 178 giây, khoảng 3,5 tiếng mỗi giây |
| Âm lượng | -14,2 LUFS, đỉnh 0,0 dBTP | -14,1 LUFS, đỉnh 0,0 dBTP |

Tập đầu (clip 200 giây ở trên) cũng có khoảng 70% cảnh đẩy vào. Kênh giữ một thói quen: hầu như cảnh nào máy cũng trôi chậm vào nhân vật, kéo lùi để dành cho lúc lộ đám đông hay lộ cả bối cảnh. Cảnh chỉ dài khoảng 1,2 đến 1,3 giây, tức gần như mỗi cụm phụ đề một cảnh.

**Tạo hình nhân vật.**
- Đầu to bằng khoảng nửa thân, hình bánh mì bo góc, da tím nhạt gần trắng.
- Tóc là mảng phẳng tối màu: búi, bím, tóc ngố, khăn vấn.
- Thân hình thang ngắn, tay chân mập; bàn tay là găng trắng bốn ngón, rất to khi cận.
- Viền ngoài màu kem dày như sticker, thêm nét tối mảnh bên trong.
- Tuổi thể hiện bằng nếp nhăn hai vạch ở đuôi mắt và má, tóc bạc, lưng còng, gậy. Ở cú lật, một đứa trẻ già đi ngay trên hình (tóc bạc từng sợi, lưng gập, nếp nhăn).

**Biểu cảm** (thay trọn bộ mặt, không chuyển dần):
- mắt chấm: bình thường
- mắt tròn có tròng trắng: sợ, ngạc nhiên
- mắt cong úp: cười, mãn nguyện
- mắt dẹt nửa mí: nghi ngờ, mệt, tự đắc
- miệng chữ O: kêu, hét
- vệt nước mắt xanh chảy dài kèm giọt rơi
- giọt mồ hôi ở thái dương khi gồng, khi ngượng
- má hồng: thẹn

**Chuyển động.**
- Kiểu cắt giấy: cả thân nghiêng cứng 30 đến 45 độ khi cúi nhặt hay ngã, tay xoay quanh vai, đầu gật.
- Nhân vật hầu như không đi bộ dài trong khung; muốn đổi chỗ thì cắt cảnh.
- Vật bay theo đường cong (đồng xu, quả chuyền), kèm vệt chuyển động vàng hình cung ở cận tay.
- Cận bàn tay vào từ mép khung (nhặt, cưa, xâu kim, đưa vật) xuất hiện ở mọi bước ngoặt.

**Hiệu ứng.**
- Bong bóng suy nghĩ chứa hình nhỏ của nhân vật khác.
- Lấp lánh trên đồng xu.
- Mưa xiên, đuốc, nến, lò gạch có khói.
- Đèn lồng chữ hỷ, hoa đào ngày Tết.
- Đất nứt nẻ, bóng đổ dài nắng chiều, nền mờ theo độ sâu.
- Hồi tưởng tông nâu, có lúc chuyển dần sang màu ngay trong cảnh khi quay về hiện tại.

**Chữ trong bối cảnh.**
- Biển gỗ chỉ đường ("CHỢ", "BẾN ĐÒ", "LÀNG", "ĐÌNH LÀNG") lặp ở nhiều cảnh làm mốc nơi chốn.
- Tấm biển ghi tên lệ làng.
- Bảng đen có phép tính là chìa khóa của cú lật.

**Phụ đề.** Đo bằng mặt nạ chữ trắng viền tối; tần suất đổi cụm là quan sát khung liền nhau, OCR quá nhiễu để đếm.
- Một dòng, trắng đậm viền tối, giữa khung.
- Chân chữ ở khoảng 65% chiều cao khung, cao hơn mức 74% mặc định của studio.
- 2 đến 4 tiếng một cụm, khoảng 0,8 đến 1,1 giây, đổi cứng, không hiệu ứng vào ra, không tô từ khóa.
- Lời nhân vật giữ ngoặc kép.

**Âm thanh.** Đo phổ, chưa ai nghe:
- Có lớp nền trầm liên tục dưới lời đọc: 10% khung thấp nhất vẫn khoảng -28 dB.
- Vài nốt kéo dài dạng nhạc.
- Các vệt cao tần ngắn dạng tiếng động: khoảng 100 vệt trong tập B, khoảng 80 trong tập C, đếm theo phần năng lượng trên 4 kHz.
- Âm lượng đã chuẩn khoảng -14 LUFS.

**Lưu ý khi phân tích.** Whisper medium bỏ sót 11,6 giây lời ở tập C (121,9 đến 133,5): `chep-goc.json` ghi là khoảng trống, nhưng phụ đề cứng trên hình vẫn chạy. Gặp khoảng trống dài thì xem khung hình hoặc chạy `chu_tren_hinh.py` trước khi kết luận đoạn đó không có lời.

**Một clip khác kênh (A, 59 giây).**
- Truyện ngụ ngôn kiểu "bị chê rồi thắng": con đường cong bị chê, đường thẳng thắng trước rồi gây tai nạn.
- Lời đọc tiếng Việt lồng lên video gốc còn phụ đề tiếng Anh từng chữ, kèm dòng dịch vàng.
- Máy bay liền một mạch dọc con đường suốt 54,9 giây, chỉ có 2 cảnh; chuyển cảnh nằm trong chuyển động máy thay cho cú cắt.
- Studio không đăng lại video của người khác. Chỉ học hai điều: cảnh liền bằng máy bay dọc một con đường hay dòng sông, và khung truyện hư cấu của biến thể "phát minh bị chê" (kiểm chứng mức thấp khi hư cấu).

## Làm với thư viện studio

- **Khổ**: dựng thẳng 9:16 (`new_project.sh PROJECT portrait dio`). Không đặt hình 16:9 giữa viền đen như clip: mất 69% màn hình và phụ đề nhỏ.
- **Chibi dán trên nền 3D**: cảnh `"kieu": "chibi"` của `dio`, dựng bằng `chibi_kit.js` với viền sticker `K.stage(setup, {sticker: 9})` (tham số này thêm ở 1.64.0; mặc định vẫn 0 như các cảnh cũ). Nền: `K.harbor(scene)` của `chibi_kit.js` (bến cảng, làng) hoặc các hàm của `world.js` (`dock`, `pier`, `boat`, `house`, `palm`, `land`). Tông ấm và tối góc: `phim.js` (`references/canh-3d-ba-kieu.md`).
- **Đám đông**: gọi `C.add` nhiều lần với các vai trẻ em của dàn đã khóa (`be-an`, `be-mai`), xen `dir` và hàng trước sau. Video mẫu dưới đây dùng 6 nhân vật; chưa đo cảnh 30 nhân vật (render có thể chậm hơn nhiều).
- **Chữ môtip, số đếm, tiếng động thành chữ**: `S.label(text, {x, y, at, size, color, rot})` của `shell.js` trong cảnh `dio`; kiểu 2D và chibi thường dùng `chu-boi-canh.js` (`hien`, `demSo`).
- **Hồi tưởng**: kiểu chibi 2D dùng `C.shade` màu nâu (`references/ngon-ngu-hinh-canh-doi-thuong.md`); `dio` chưa có pass tông nâu riêng, `phim.js` chỉ chỉnh màu kiểu phim chung.
- **Máy đẩy vào mỗi cảnh**: `K.cam(camera, t, DUR, k)` với `k` dương (đẩy) hay âm (lùi), hoặc `M.goc(..., {day})` của `may3d.js` cho cảnh 3D. Theo kênh mẫu: đẩy chậm là mặc định, kéo lùi để lộ đám đông.
- **Nước mắt, mồ hôi cho chibi trên nền 3D**: `K.giot(() => nv, {kieu: "nuoc-mat" | "mo-hoi", t0, t1, ben})` (thêm ở 1.65.0), gọi `update(t)` sau `C.render(t)`; giọt bám theo tọa độ mặt nên đúng cả khi nhân vật cúi, đi, buộc bím. Nhân vật 3D thì dùng `mat3d.js`.
- **Phụ đề**: `inject.py --cum-ngan` (cụm ngắn một dòng ở 74% chiều cao khung; kênh mẫu đặt khoảng 65%, muốn giống thì `--cum-y 0.65`, `--max-tu 4`). Đầu nhân vật không đứng ở dải này: đặt chân đám đông thấp (y khoảng 1700 đến 1860 trên khung 1920) hoặc cao hẳn lên, rồi chạy `kiem_bo_cuc.py`. Video mẫu cảnh 2 để đầu ba bạn nhỏ ngang dải phụ đề và chữ đè lên mặt.
- **Giọng**: một người kể; theo hồ sơ `ke-chuyen.md` (giọng kể chuyện, tốc độ khoảng 1,0). Clip đọc khoảng 3,9 tiếng trên mỗi giây có tiếng, chậm hơn Hải Đăng 1.05 của biến thể "quy luật kỳ lạ" (khoảng 4,3): ngân sách lời tính lại bằng `soat_canh.py --muc-tieu`.

Video mẫu kỹ thuật (2026-12-10, môi trường không GPU): 2 cảnh `chibi` trên nền `harbor`, viền `sticker: 9`, 6 bạn nhỏ rồi thêm cô giáo, 7,0 giây, giọng Mai Anh, nhạc `ke-chuyen`. Đã chạy `new_project.sh . portrait dio`, `tts.py`, `moc_tu.py`, `build_mau.py`, `hyperframes check` hai cảnh đạt, `dung_tung_canh.py render` (55 giây cho 7,0 giây video, khoảng 7,9 giây máy cho 1 giây video, một lần đo), `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `inject.py --cum-ngan --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, 0 đoạn hình đen). Chưa ai nghe lại âm thanh.

## Giới hạn đã biết

- Chibi đã có nét mặt nửa mí đắc ý (`smug`) và buồn (`sad`) từ 1.68.0; chưa có nếp nhăn tuổi già hay hóa già ngay trên hình (biểu cảm có sẵn: `neutral`, `happy`, `wink`, `deadpan`, `surprised`, `worried`, `smug`, `angry`, `sad`); thêm phải sửa nguồn `assets/chibi/src/` và `lineart/src/cast/tinh-cach.ts` rồi build lại cả hai. Chưa có bong bóng suy nghĩ chứa hình, vệt chuyển động hình cung, bàn tay găng cận cỡ lớn.
- Chưa có: kéo lùi máy theo mốc từ (đang dùng `K.cam` đẩy hay lùi đều suốt cảnh), chuyển cảnh sương, pass tông nâu cho `dio`, số đếm bật lên gắn vào vật 3D (nhãn `S.label` đặt theo tọa độ khung, không bám vật khi máy chạy; `nhan_vang.js` của kiểu `to-manh` có bám vật nhưng là nhãn vàng).
- Chibi của studio là dàn đã khóa (`references/nhan-vat-chibi.md`), mặt có chi tiết hơn chibi của clip; không vẽ lại kiểu mặt của clip.
- Truyện về trường lớp, trẻ em: giữ nội dung hợp trẻ em, không dựa vào người thật, trường thật có thể nhận ra.
