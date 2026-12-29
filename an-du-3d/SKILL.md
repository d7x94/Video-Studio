---
name: an-du-3d
description: "Làm video tiếng Việt 9:16 (TikTok, YouTube Shorts) và 16:9 (YouTube) giải thích một vấn đề có số liệu bằng một thế giới ẩn dụ 3D: đồ vật mọc tay chân, không có mặt, máy quay lao và nhòe, phụ đề sáng từng tiếng, tắt nhạc trước cú lật, kết mở, đổi kiểu giữa các video. Dùng khi người dùng gọi an-du-3d, nói 'video ẩn dụ', 'giống clip khu vườn dân số', 'giải thích số liệu bằng hình ảnh 3D'. Cần cài kèm skill video-studio (giọng đọc)."
---

# an-du-3d

Phiên bản skill: 0.15.1 (khớp file `VERSION`; xem `CHANGELOG.md`). `SKILL` là thư mục chứa file này.

Biến một vấn đề khô (tiền, dân số, thói quen, công nghệ) thành **một thế giới ẩn dụ** và diễn số liệu bằng hành động của đồ vật. Hình dựng bằng bộ render C++ riêng chạy trên CPU (bóng mềm, sáng dội nướng sẵn, phản chiếu nước, nhòe chuyển động, xóa phông, hạt mềm cho lửa, khói, bụi, sương), cảnh viết bằng Python trên thư viện `thuvien/`. Giọng VieNeu, mốc từng tiếng và chuẩn hóa âm lượng lấy từ `video-studio` đang cài. Nhạc và tiếng động tổng hợp bằng code. Phông Be Vietnam Pro tải lần đầu từ google/fonts (ghim commit và sha256). Cần `g++` có OpenMP, ffmpeg, numpy, OpenCV, Pillow, scipy.

Dùng khi nội dung có cơ chế nhân quả và vài con số. Không dùng cho truyện có đối thoại hoặc cần diễn mặt (dùng chibi25d), kinh dị (kinh-di-pov-3d), hướng dẫn thao tác từng bước (video-studio).

## Mười điều làm nên kiểu này
1. Một ẩn dụ cho cả bài; mỗi khái niệm một vật, mỗi vật một câu định nghĩa.
2. Móc câu ngay giây 0, chọn từ 3 đến 5 câu mở khác kiểu. Không chào, không tiêu đề.
3. Nhân vật là đồ vật có tay chân, không mặt. Cảm xúc bằng dáng, bẹp, nghiêng.
4. Mỗi câu một hình, khoảng 2 giây một cảnh, đổi cỡ cảnh liên tục.
5. Cú chạm trùng tiếng khóa: hình, tiếng động, rung máy cùng lúc.
6. Máy lao có nhòe rồi trôi chậm; mọi thứ luôn cử động nhẹ.
7. Số chỉ nằm trên vật thật (biển, thẻ, thước), không có đồ họa bay.
8. Ánh sáng đổi theo cảm xúc của nhịp.
9. Tắt nhạc ngay trước câu hỏi cơ chế và cú lật.
10. Kết mở và không lặp kiểu của hai video gần nhất (`references/cong-thuc-kich-ban.md`, mục "Kiểu kết").

Video trên 2 phút thêm ba điều (`references/phan-tich-mau-2.md`): nhân vật chính mang lý lịch nhìn thấy được (nhãn dán, thẻ); một thiết bị đo lặp lại cho con số chính (bảng LED, lịch lật); đổi bối cảnh theo hồi thì nối bằng lia nhòe và giữ nguyên hệ quy ước vật.

## Tiết kiệm chi phí
Phần tốn nhất là ngữ cảnh bị đọc lại ở mỗi lượt. Đo trên một video 109 giây làm bằng bản 0.4.0 (phiên chính): khoảng 70 lượt, đọc bộ nhớ đệm 15,9 triệu token, ghi 0,68 triệu, sinh 0,15 triệu; ngữ cảnh lên hơn 200 nghìn token ngay từ lúc mới đọc tài liệu và thư viện.

- Xem thư viện bằng `chay.py DU_AN api` (hoặc `api assets props`), không đọc `thuvien/*.py`, `engine/`, `scripts/`. Cần chi tiết một hàm thì `grep -n -A20 "def ten"`. Ví dụ chỉ đọc `vi-du/bao-gao/canh.py`, chỉ đọc `den-long` khi cần cảnh đêm.
- Viết file dài một lần, sau đó sửa đúng đoạn (công cụ sửa thay chuỗi); không viết script Python để vá file, không in lại cả file.
- Soi ảnh theo thứ tự rẻ trước: `soi.py`, trang `thu`, `dai` (cả video trong vài trang), `nhay`, `xem` / `lien`; chỉ mở khung cỡ thật cho vật mới dựng, khung 0, ảnh bìa và chỗ nghi ngờ. Đừng tự viết script ghép khung.
- Gom lỗi rồi sửa một đợt, `thu s03,s07` để thử đúng cảnh đã sửa (ra `chon_N.jpg`), không dựng lại cả `thu` sau mỗi sửa. Sửa xong hết thì chạy `thu` một lần (cảnh đã thử lấy từ cache): các trang `thu_N.jpg` vẫn là hình cũ cho tới lúc đó.
- Lệnh dài chạy nền và chờ thông báo, không hỏi thăm. Lọc log, chỉ lấy dòng `[LOI]`, `[XEM]`, `[OK]`.
- Agent chấm chỉ nhận đường dẫn các trang `thu_N.jpg` và mục "Soi khung", dặn không đọc mã nguồn.

## Hỏi trước khi lên Web
Cần truy cập trang Web để lấy tư liệu (tìm, đọc, tải số liệu, nguồn, ảnh hay clip tham chiếu) thì hỏi người dùng để duyệt trước, rồi mới làm. Câu hỏi nêu trang hoặc từ khóa định dùng và cần lấy gì. "Chạy thẳng" hay "không cần duyệt kịch bản" không phải là duyệt việc này. Luật áp dụng cả cho agent kiểm chứng và mọi agent phụ: chưa được duyệt thì dặn chúng không lên Web. Chưa được duyệt, hoặc người dùng vắng mặt: dùng tư liệu người dùng đưa và tài liệu có sẵn trong skill, chọn đề tài tự tính được từ giả định (nói giả định ngay trong lời), bỏ câu cần nguồn, và ghi rõ lúc giao là chưa đối chiếu với tư liệu ngoài. Cài công cụ, phông, mô hình giọng theo bản đã ghim của `setup.sh` không tính là lấy tư liệu.

## Quy trình

Dự án đặt ở `~/studio/<slug>/`, gồm `scenes.json` và `canh.py`. Vật hay bối cảnh mới đặt trong `DU_AN/thuvien/*.py` (được ưu tiên hơn `SKILL/thuvien`, vào khóa cache và gói nguồn): không sửa `SKILL/` cho một video riêng, vì gói nguồn không mang theo bản sửa đó. Tiếng động nhiều hoặc tính theo giây trong cảnh thì viết script riêng ghi `DU_AN/am-them.json` (dạng ở `references/ngu-phap-hinh.md`), chạy lại script đó mỗi khi mốc đổi. Tự làm trong phiên chính, không cần subagent trừ kiểm chứng, chấm lời và một lượt chấm khung.

0. **Nhận việc.** Chạy nền `bash <video-studio>/scripts/setup.sh`, rồi `source ~/studio/studio.env`. Mặc định: 9:16, 60 giây, giọng Hải Đăng. Cần bản 16:9 thì thêm chữ `ngang` vào cuối lệnh (mục "Khổ 16:9"). Người dùng đòi chất lượng cao thì đặt `"do_tia": true` trong `scenes.json` ngay từ đầu (ánh sáng dội và phản chiếu dò tia, chỉ Linux x86_64, tải Embree 75 MB lần đầu, chậm hơn: xem bảng thời gian); bật muộn thì phải soi lại màu mọi cảnh. Sau bước 4, chạy `chay.py DU_AN uoc` (đo giây/khung có và không dò tia trên máy đang dùng), báo giờ dự kiến rồi mới chốt `do_tia`; chưa đo được thì dùng bảng dưới. Có tài liệu dự án thì đọc sổ video đã làm.
1. **Ẩn dụ và lời.** Đọc `references/cong-thuc-kich-ban.md`; video từ 90 giây trở lên đọc thêm `references/phan-tich-mau-2.md`. Viết bảng ẩn dụ (kèm người chịu, điều đang tin, câu đổi ý) và 3 đến 5 câu mở, rồi `scenes.json` theo mẫu `vi-du/bao-gao/scenes.json`. Số thật phải có nguồn trong `claims`; không tự ngoại suy dự báo. Nguồn cần lấy từ Web thì theo mục "Hỏi trước khi lên Web". Đếm số chính trong lời trước khi lồng tiếng: `kiem` gợi ý tối đa khoảng 6 (khoảng 4 số mỗi 60 giây), nên gộp hoặc để số phụ trên biển. Chủ đề cơ thể, thói quen: theo khung riêng trong công thức.
   **Chấm lời** trước khi lồng tiếng, kể cả khi người dùng nói "chạy thẳng": giao một agent mới theo `agents/cham-kich-ban.md`, chưa đạt thì viết lại.
   **Cổng duyệt 1:** gửi bảng ẩn dụ, lời, nguồn. Chờ duyệt, trừ khi người dùng nói "chạy thẳng".
2. **Tiếng.** `python3 SKILL/scripts/chay.py DU_AN tieng`, xem tổng thời lượng, chỉnh lời hoặc `speed`.
3. **Đọc lại câu lơ lớ.** Chạy `setup.sh --dich` và `lay_whisper.py medium` của video-studio một lần, rồi `python3 SKILL/scripts/giong.py DU_AN` và `chay.py DU_AN moc`. Máy chỉ so chữ chép lại: người dùng vẫn phải nghe.
4. **Cảnh.** Đọc `references/ngu-phap-hinh.md` và `vi-du/bao-gao/canh.py` (bếp, ruộng; cần cảnh đêm thì đọc thêm `vi-du/den-long/canh.py`: sân đêm, đèn lồng, thiêu thân), rồi viết `canh.py`. Thư viện có gì thì xem `chay.py DU_AN api` và bảng trong `ngu-phap-hinh.md` trước khi dựng vật mới. Trước khi viết `canh.py`, lập bảng cảnh: mỗi cảnh một dòng gồm câu, cỡ cảnh (toàn, trung, cận, đặc tả) và góc (ngang, từ trên, từ dưới, chéo); hai cảnh liền nhau phải khác ít nhất một cột, và không kiểu cỡ-góc nào chiếm quá một phần ba. Video từ 90 giây thêm cột bối cảnh và đổi nền theo hồi: cả bài một khoảng sân thì bố cục lặp dù đã đổi cỡ cảnh. Nhân vật đi, nhảy, đưa vật: dùng `dong_tac.py` (mục "Chuyển động nhân vật"), đừng tự viết pha bước bằng sin. Tay cầm, nắm, chỉ đúng vật, dây và tua vung, hạt rơi nảy, khói cuộn, vết bẩn trên mặt cong: dùng `vat_ly.py` (mục "Dây, tay chạm vật, hạt, ảnh dán"). Người làm thước đo, nước ngập, đám đông vật lặp: dùng `thuvien/ngoai_troi.py` (`nguoi`, `nuoc_ngap`, `rai`). Số nhảy theo lời đặt trên `bang_led`, `lich_lat`; lý lịch nhân vật bằng `nhan_dan` (`thuvien/do_dem.py`). Chủ đề giao thông, xếp hàng, dòng người: đọc `vi-du/ket-xe/canh.py` (mũ bảo hiểm, bùng binh, sóng kẹt, biển đặt theo màn hình). Nhân vật chính truyền `chinh='tên'` cho `mu(...)`, vật khác gọi `F.nhan_vat(tên, tâm)`, để `soi.py` báo khi phụ đề đè lên. Đổi bối cảnh giữa hai cảnh: `lia(F, t, g, ...)` sau `cam_move`. Máy trôi qua nhiều mốc: `cam_move(..., muot=True)`; va chạm: `cham=[(giây, mạnh)]`; cảnh lặng, cảnh hiện ra có vệt nắng: `light='xien'` (mục "Sương, vệt nắng, bóng đèn"). Phụ đề nhỏ kiểu clip mẫu hai: `"phu_de": {"co": 46, "y": 0.79}` trong `scenes.json`.
5. **Khung thử.** `chay.py DU_AN thu` ra `build/thu_1.jpg`, `thu_2.jpg`... (hai khung mỗi cảnh, 8 cảnh một trang; cảnh không đổi lấy lại từ cache). Đang sửa vài cảnh: `thu s03,s07` (ra `chon_N.jpg`, giữ nguyên các trang `thu_N.jpg`). Xem cỡ thật: `thu 3.2,5.1`. Rà theo danh sách "Soi khung" trong `ngu-phap-hinh.md`. `python3 SKILL/scripts/soi.py DU_AN` báo biển bị cắt, biển nằm dưới phụ đề, cảnh quá dài, và một kiểu cỡ-góc chiếm từ một phần ba số cảnh. Phóng to soi vật mới, nước, lửa, lá; vật nhìn giả sau vài lần sửa thì làm lại.
6. **Bản nháp và chấm.** `chay.py DU_AN nhap` ra `renders/nhap.mp4` và in độ sáng, độ bão hòa so với clip mẫu; `[XEM]` thì sửa ngay ở bước này (mục "Độ sáng" trong `ngu-phap-hinh.md`), đừng đợi bản cuối. Video từ 30 giây trở lên, hoặc người dùng đòi chất lượng cao: chạy lại `thu` cho các trang khớp bản mới nhất, rồi giao một agent mới chấm các trang `thu_N.jpg` theo `agents/cham-hinh.md`; chưa đạt thì sửa và giao agent mới chấm lại (tối đa hai vòng), xong mới dựng bản cuối, vì chấm sau bản cuối thì phải dựng lại hàng giờ. Sau khi sửa theo chấm, dựng lại `nhap`, xem `dai` rồi `nhay`: cảnh viết lại hay sinh lỗi mới (nhân vật cụt đầu ở khung đầu cảnh, biển vào muộn, tay xuyên vật). **Cổng duyệt 2**, trừ "chạy thẳng".
7. **Bản cuối.** `chay.py DU_AN cuoi`, chạy nền. Dự kiến quá giới hạn thời gian của lệnh nền thì tách hẳn tiến trình (`nohup python3 SKILL/scripts/chay.py DU_AN cuoi > DU_AN/build/cuoi.log 2>&1 &`) và chờ bằng một lệnh nền riêng; lệnh chờ bị dừng thì đặt lại, bản dựng vẫn chạy (đã gặp: lệnh chờ bị dừng sau 2 giờ); mỗi cảnh một file nên dừng giữa chừng thì chạy lại sẽ làm tiếp, và chỉ cảnh đã đổi được dựng lại. Ép dựng lại: `cuoi s03,s07` (tên hàm trong `canh.py`). Soi ngay các cảnh đã xong khi `cuoi` còn chạy: `xem s01:0,s07:.5`, `nhay s01,s02`, `dai` (các cảnh đã xong); ghi lỗi lại, đợi `cuoi` xong mới sửa rồi chạy lại một lượt, chỉ cảnh đã sửa phải dựng. Chỉ đổi nhạc, tiếng động: `chay.py DU_AN tron`.
8. **Kiểm.** `chay.py DU_AN kiem` (tốc độ lời, cụm phụ đề, số chính và đơn vị, nguồn, biển, thông số tệp cuối: cỡ khung, độ dài, độ to, đỉnh âm; gợi ý chỗ cần soi chớp hình, so số đo với clip mẫu). Từ bản cuối: `xem` khung 0, khung câu chốt; `dai` cả video, đọc phụ đề cùng hình như người xem lướt (lỗi nghĩa ở mục "Soi khung"); `nhay` và `lien` các giây được gợi ý; lỗi vật che biển chỉ thấy khi nhìn. `[XEM]` là cần sửa hoặc giải thích được.
9. **Giao.** Viết `metadata.md` và `credits.md` (VieNeu, font Be Vietnam Pro, hình và âm thanh tự tạo), rồi `chay.py DU_AN giao`. Ảnh bìa: viết hàm `bia(t, g, F)` trong `canh.py` (một biển chữ lớn, nhân vật, vật đối chiếu, không phụ đề; mẫu ở cuối `vi-du/bao-gao/canh.py`) rồi `chay.py DU_AN bia` ra `bia.png`; không có `bia.png` thì `giao` lấy khung tại giây `bia` trong `scenes.json`, thường dính phụ đề. Mở ảnh ra xem trước khi gửi. Tệp video trên 14 Mbps được `giao` nén lại (trần 12 Mbps). `du-an-nguon.zip` không chứa video và bản dựng tạm, có ghi phiên bản skill. Nói rõ chỗ còn yếu và chỗ chưa kiểm được. Studio không tự đăng.

## Khổ 16:9
Cùng `canh.py`, cùng tiếng, dựng riêng: `chay.py DU_AN thu ngang`, rồi `nhap ngang`, `cuoi ngang`, `bia ngang`, `kiem ngang`; `cuoi s03 ngang` dựng lại một cảnh. Ra `build/thu_ngang_N.jpg`, `renders/nhap_ngang.mp4`, `renders/final_landscape.mp4` (1920x1080), `bia_ngang.png`; `giao` tự lấy cả hai khổ nếu đã dựng. Chỉ làm 16:9: đặt `"kho": "ngang"` trong `scenes.json`, khỏi gõ `ngang` (khi đó gõ `doc` để làm 9:16).

Góc nhìn dọc giữ nguyên nên vật cao bằng bản 9:16, chỉ thấy thêm hai bên. Phải xem `thu ngang` rồi mới dựng: vật vốn khuất ngoài mép khổ dọc sẽ lộ ra (nhân vật chờ vào cảnh, mép bối cảnh tự dựng). Cảnh cần bố cục khác thì rẽ nhánh trong `canh.py` bằng biến `NGANG` (có sẵn từ `kit`), ví dụ `pos = (0, 1, 3.2) if NGANG else (0, 1, 4)`. Phụ đề khổ ngang chỉnh bằng `"phu_de_ngang"` (mặc định cỡ 60, y 0,875). Hai khổ là hai lần dựng, tốn gấp đôi thời gian.

## Thời gian render (đo trên workspace 2 lõi, không GPU)

| Bản | Tốc độ | Video 18 giây (đo) | Video 60 giây (suy ra) |
|---|---|---|---|
| nháp 360x640, 15 khung/giây | khoảng 0,8 giây/khung | 3,5 phút | khoảng 12 phút |
| cuối 1080x1920, 30 khung/giây | 3 đến 6 giây/khung | 33 đến 50 phút | 110 đến 150 phút |

Đo ngày 29/12/2026 trên máy 4 lõi (bản 0.15.0, video 96,6 giây, 44 cảnh, có dò tia): bản cuối khoảng 2 giờ, 2,1 đến 2,6 giây/khung.

Đo ngày 27/12/2026 trên máy 4 lõi (bản 0.14.0, video mẫu 18 giây, 9:16 không dò tia): `cuoi` khoảng 12,5 phút (556 khung, 1,2 đến 1,7 giây/khung).

Đo ngày 27/12/2026 trên máy 4 lõi (bản 0.13.0, video mẫu 18 giây, 9:16 không dò tia): `cuoi` khoảng 15 phút (556 khung, 1,5 đến 1,8 giây/khung). Máy hôm đo chậm hơn các lần trước: `uoc` chạy xen kẽ cho bản 0.12.0 là 1,4 và 1,6, bản 0.13.0 là 1,5 và 1,6. Sương và bóng đèn điểm tốn thêm: xem `CHANGELOG.md`.

Đo ngày 27/12/2026 trên máy 4 lõi (bản 0.12.0, video mẫu 18 giây): 9:16 có dò tia `nhap` 1,5 phút, `cuoi` 18 phút; 16:9 không dò tia `nhap` 1,6 phút, `cuoi` 10,1 phút.

Đo ngày 27/12/2026 trên máy 4 lõi (bản 0.11.0, video mẫu 18 giây, có dò tia): `nhap` 1,6 phút, `cuoi` 18,6 phút (546 khung, khoảng 2 giây/khung).

Đo ngày 27/12/2026 trên máy 4 lõi (bản 0.10.0, video mẫu 18 giây, không dò tia): `nhap` 1,6 phút, `cuoi` 10,6 phút (543 khung, khoảng 1,1 giây/khung). Các số bên dưới đo bằng bản cũ hơn. Cùng máy, cùng khung 1080x1920, so với 0.9.0: không dò tia 1,19 còn 0,84 giây (cảnh bếp), 2,11 còn 1,78 giây (cảnh ruộng); dò tia 3,45 còn 2,23 giây và 4,13 còn 3,40 giây.

Đo ngày 25/12/2026 trên máy 2 lõi (video 97 giây, 38 cảnh, vòng xuyến nhiều nhân vật): không dò tia bản cuối 2916 khung, trung bình 2,9 giây/khung, khoảng 2,4 giờ; một cảnh bật dò tia 9,4 giây/khung. Máy và cảnh khác nhau nhiều: đo bằng `uoc`.

Đo ngày 23/12/2026: video mẫu 18 giây dựng bản nháp 6 phút, bản cuối 49,5 phút; bộ dựng 0.2.0 và 0.3.0 cùng tốc độ trên ba khung thử. Đã thử ngày 23/12/2026: chạy hai tiến trình một luồng song song không nhanh hơn một tiến trình hai luồng (khoảng 141 và 140 giây cho cùng hai cảnh), nên không chia cảnh ra chạy song song trên máy 2 lõi.

Đo ngày 23/12/2026 trên workspace 4 lõi (bản 0.4.0, video mẫu 18 giây): `thu` cộng `nhap` 3 phút, bản cuối 15,3 phút (khoảng 1,5 giây/khung; cảnh ruộng có nước 2,4 giây/khung).

Đo ngày 24/12/2026 trên máy 4 lõi (bản 0.6.0, video mẫu 18 giây, máy có chạy việc khác một phần thời gian): không dò tia `nhap` 2,6 phút, `cuoi` 17,6 phút; bật `do_tia` `nhap` 4,3 phút, `cuoi` 38,6 phút (khoảng 4,2 giây/khung, đo ngày 25/12/2026). Một video 97 giây có dò tia dựng bản cuối 4,2 giờ (đo bằng bản thử trước 0.6.0, `ss` 18).

Đo ngày 25/12/2026 trên máy 4 lõi (bản 0.6.1, video 101,8 giây, có dò tia): bản cuối khoảng 3 giờ 7 phút (khoảng 3,7 giây/khung), trong lúc đó có chạy thêm việc soi khung.

Video 3 đến 4 phút (như clip mẫu hai) suy ra từ các số trên, chưa đo thật: máy 2 lõi nháp khoảng 36 đến 48 phút, bản cuối 4,5 đến 12 giờ; máy 4 lõi bản cuối khoảng 2,5 đến 3,5 giờ. Báo người dùng trước và chạy `cuoi` nền nhiều lượt.

Khung thử (`thu`) của video 18 giây mất khoảng 1,5 phút. Sửa `engine/` thì mọi cảnh được dựng lại. Sửa `thuvien/` hay phần chung của `canh.py` thì `nhap`, `cuoi` soát nội dung từng khung và chỉ dựng cảnh có khung khác (in `khung khong doi, giu hinh cu` cho cảnh được giữ). Video dài thì chạy `cuoi` ở nền nhiều lượt.

## Ràng buộc
- Clip mẫu chỉ để học cách làm. Không dùng lại: vườn cây ăn trái làm đất nước, cây quấn khăn rằn, bầu cây ghi năm, cò lá dừa, vịt áo khoác, câu chữ của clip (mẫu một); ghế văn phòng dán nhãn làm người đi làm, thang máy làm tuổi, heo đất làm quỹ hưu, vịt thám tử, tranh cổ động "làm chăm làm lâu", câu chữ của clip (mẫu hai).
- Số liệu, chính sách, sức khỏe: có nguồn uy tín, link cụ thể, không Wikipedia; nói rõ khi chưa kiểm được.
- Không lên Web lấy tư liệu khi người dùng chưa duyệt (mục "Hỏi trước khi lên Web").
- Không đưa lời khuyên tài chính, y tế cá nhân; câu kết không phải chỉ định.
- Không mở bằng "Ở thị trấn này".

## Chưa làm, chưa kiểm chứng
- Hình là kiểu 3D cách điệu, không phải ảnh thật: ruộng, mưa, lửa, nước nhìn gần vẫn đơn giản.
- Thư viện có bối cảnh bếp, ruộng, sân nhà ban đêm, bùng binh phố; nhân vật bao gạo, con mọt, đèn lồng, thiêu thân, mũ bảo hiểm, ô tô đồ chơi, bướm; thiết bị đếm và nhãn (`do_dem.py`); quán cà phê, phòng ngủ, bối cảnh "trong đầu", ghế nhựa, đèn treo, hạt cà phê, gối, lá gan (`caphe.py`, `caphe_phu.py`, mẫu `vi-du/caphe/`); người đội nón lá, mặt nước ngập, hàm rải vật (`ngoai_troi.py`, mới thử trên cảnh dựng riêng, chưa dùng trong video nào). Chưa có văn phòng, thang máy. Chủ đề khác phải dựng vật mới trong `DU_AN/thuvien/`, mất thêm thời gian.
- Nhân vật `den.py` không tay chân chi tiết: tay mảnh, ngài nhìn xa giống ruồi; phần tư dưới khung dễ chỉ còn nền gạch.
- Không có máy kiểm vật che biển, cảnh trống: phải nhìn. `soi.py` chỉ báo lặp theo cỡ cảnh và góc cúi, và chỉ báo phụ đề đè lên nhân vật đã đánh dấu.
- Bối cảnh giao thông chỉ có một vòng xuyến một làn; chưa có đường thẳng, ngã tư, xe máy.
- Bản 16:9 dùng chung máy quay với bản 9:16: vật chính nằm giữa, hai bên là bối cảnh. Muốn bố cục riêng thì tự rẽ nhánh theo `NGANG`. Bếp, ruộng, bùng binh, quán cà phê đủ rộng; sân đêm lộ hai mép tường, bối cảnh trong đầu và phòng ngủ lộ mép sàn, mép tường: kéo máy lại gần khi `NGANG`.
- `chan` áp dụng cho mọi nhân vật có tham số `walk` hay `step`, nhưng chân chỉ đứng yên khi pha bước khớp quãng đường: cảnh cũ tự tính pha theo thời gian vẫn trượt cho tới khi đổi sang `di`.
- Giữ `giu_cuoi` không quá 1,5 giây.
- Mốc từng tiếng là ước lượng của `moc_tu.py`, có thể lệch khoảng 0,1 giây.
