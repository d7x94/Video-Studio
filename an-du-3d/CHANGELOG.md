# Nhật ký thay đổi an-du-3d

## [0.15.1] - 2026-12-29
Rút từ một video 96,6 giây làm thật.

### Thêm
- Cần trang Web chưa được môi trường cho phép thì hỏi người dùng duyệt thêm (mục "Trang Web bị chặn"), áp dụng cả khi "chạy thẳng".
- "Soi khung" mục 23 đến 25; đếm số chính trước khi lồng tiếng; video từ 90 giây đổi nền theo hồi; một số đo thời gian render.

### Sửa
- `lich_lat`: tờ đang lật rút về mép trên sớm hơn, không còn mảng nâu lớn (mặt sau thiếu sáng) phía trên lịch trong một hai khung.

## [0.15.0] - 2026-12-28
### Đổi
- `nhap`, `cuoi`: mã chung đổi (`thuvien/`, phần dùng chung của `canh.py`) mà khung hình của một cảnh vẫn như cũ thì giữ hình cũ, không dựng lại. Máy dựng hình học của từng khung rồi so dấu nội dung (lưới, chất liệu, ảnh, máy, đèn, môi trường, lớp phụ đề và dòng nguồn) với lần dựng trước, khác ở khung nào thì dựng lại cả cảnh ngay. Sửa `engine/` vẫn dựng lại hết. Cảnh dựng bằng bản trước chưa có dấu nên lần đầu vẫn dựng lại.
- Đo: trên mẫu 8 cảnh (bản xem trước) sửa mã mà hình không đổi mất 26 giây thay vì 144; video ghép từ cảnh giữ lại giống từng khung với bản dựng lại hoàn toàn. Soát hết một video 100 giây ở 1080p khoảng 3,4 phút.
- Không soát được: mã gọi thẳng thư viện C++ (`lib.lib.r_*`) ngoài `engine/`; thư viện hiện có không làm vậy.

## [0.14.1] - 2026-12-28
### Thêm
- Biến môi trường `AN_DU_NHAP=RỘNGxCAOxSS` đổi cỡ và mức khử răng cưa của bản xem trước (`nhap`). Không đặt thì như cũ: 360x640, ss 10. `thu-bong-3d` cần để xem lông.

## [0.14.0] - 2026-12-27
Tay, dây, hạt và ảnh dán, học tiếp từ Godot Engine 4.8. Không dùng tham số mới thì hình như bản 0.13.0.

### Thêm
- `thuvien/vat_ly.py`: `khop` (tay hai khớp), `day`, `ve_day` (dây mềm, râu, có vật cản), `bay`, `hat` (hạt nảy trên sàn và bàn, khói theo gió xoáy). Mọi hàm chỉ phụ thuộc giây t.
- `tay=` cho `Sack.draw`, `lantern`, `mu`: bàn tay chạm đúng điểm trong cảnh, khuỷu tự gập, tay không dài ra.
- `lac=` cho `Sack.draw`, `lantern`: đuôi dây buộc cổ, tua đèn vung theo thân. `walker(..., rau=True)`: râu mọt vung.
- `F.dan(...)`: dán ảnh (vết bẩn, vết nứt, con dấu) lên mặt cong, có và không dò tia.

### Sửa trước khi phát hành
- `F.dan`: độ mờ của ảnh giữ đúng (trước đó 50% chỉ còn khoảng 22%); tỷ lệ 0 thì ẩn, không báo lỗi.
- `day` có vật cản: dây thả thẳng xuống sàn hay mặt bàn thì nằm xuống, không dựng ngược lên trên điểm treo; hình ở giây 0 khớp với các khung sau.

### Đổi
- `vi-du/bao-gao`: `s06` gạo văng nảy trên sàn và dây buộc vung; `s08` râu con mọt đầu đàn vung; `s31` hai tay nắm cọc biển.

### Đã thử
- Máy 4 lõi, `vi-du/bao-gao` 9:16 không dò tia: chạy trọn `nhap`, `cuoi`, `bia`, `kiem`, `giao` (giọng đọc giữ từ lần trước). `kiem` còn hai mục `[XEM]` có từ trước.
- `den-long`, `caphe`, `ket-xe`: mọi cảnh, ba thời điểm mỗi cảnh, lưới và ma trận giống hệt 0.13.0.
- Chỉ xem khung thử: 16:9 (`s06`, `s08`, `s31`), dò tia (`s06`, `s31`, ảnh dán), tay của đèn và mũ, tua đèn, khói.
- Thời gian tính ở giây thứ 2 của cảnh: một dây khoảng 9 ms; 80 hạt khoảng 14 ms cho khung đầu, dưới 1 ms cho khung sau.
- Đã thử và bỏ: lớp sơn bóng (clearcoat) cho mũ bảo hiểm, nhìn gần như không khác vì sơn vốn đã bóng.
- Chưa làm: ánh sáng dội trong màn hình (SSIL) cho bản không dò tia. Máy 2 lõi chưa thử.

## [0.13.0] - 2026-12-27
Kỹ thuật ánh sáng, màu và chuyển động học từ mã nguồn Godot Engine 4.8. Vẫn dùng bộ render C++ riêng, không cần cài Godot.

### Thêm
- Sương thể tích: `suong`, `suong_g`, `suong_cao`, `suong_nang`, `suong_den` trong `F.env`; vệt nắng qua cửa sổ, quầng quanh bóng đèn. Mặc định tắt.
- `kit(F, g, light='xien')`: bếp có nắng xiên từ cửa sổ sau nhà.
- Đèn điểm đổ bóng khi không dò tia: `bong_den`, tối đa 8 đèn.
- Màu phim AgX: `"mau_phim": "agx"` hoặc số từ 0 đến 1 trong `scenes.json`. Mặc định tắt.
- `cam_move(..., muot=True)` và `key_muot`: đi qua các mốc giữa mà không khựng, không vượt mốc. `cam_move(..., cham=[(giây, mạnh)])`: rung máy khi va chạm, tự tắt. Kiểu `'nay'` (nảy), `'dan'` (dây thun) cho `key`.

### Đổi
- Bối cảnh trong đầu, phòng ngủ, sân đêm bật sẵn bóng đèn điểm: **dự án cũ dùng ba bối cảnh này dựng lại (không dò tia) sẽ có thêm bóng đổ và chậm hơn**, muốn như cũ đặt `bong_den` bằng 0 trong `F.env`.
- `vi-du/bao-gao`: `s04` dùng `muot`, `cham`; `s06` dùng `xien`.

### Đã thử
- Máy 4 lõi, `vi-du/bao-gao` 9:16 không dò tia: chạy trọn `tieng`, `thu`, `nhap`, `cuoi`, `bia`, `kiem`, `giao`. `kiem` còn hai mục `[XEM]` có từ trước: 5 số chính và lặp cỡ cảnh.
- Chỉ xem khung thử, chưa dựng trọn: có dò tia (`s04`, `s06`, `s28`), 16:9 (`s06`), `mau_phim` cả video mẫu, `den-long`, `caphe`, `ket-xe`.
- Khung 1080x1920 không dò tia: cảnh quán có 8 đèn 1,31 thành 2,09 giây/khung (4 đèn 1,51); bật sương 1,06 thành 1,52. Không bật thì tốc độ như 0.12.0.
- Đã thử và bỏ: giảm nhấp nháy đốm sáng bằng cách tăng độ nhám theo độ cong (cách của Godot), đo không bớt nhấp nháy.
- Máy 2 lõi chưa thử.

## [0.12.0] - 2026-12-27
Khổ 16:9, chuyển động nhân vật dùng chung, cảnh ruộng nhẹ hơn, màu bớt gắt.

### Thêm
- Khổ 16:9: thêm chữ `ngang` vào các lệnh dựng, xem, kiểm của `chay.py`, hoặc `"kho": "ngang"` trong `scenes.json`. Cùng `canh.py` và cùng tiếng, tệp dựng riêng; `giao` lấy cả hai khổ. `phu_de_ngang` chỉnh phụ đề khổ ngang, biến `NGANG` để rẽ nhánh bố cục trong `canh.py`.
- `thuvien/dong_tac.py`: `di` (chân bám đất), `nhay` (lấy đà, nhún), `dich` (lùi rồi vượt đích), `theo` (quán tính).
- `"bao_hoa"` trong `scenes.json`: nhân độ bão hòa của mọi cảnh (mặc định 1).

### Đổi
- Chân của mọi nhân vật lùi đều khi chạm đất thay vì theo sin; `walker` tính bước theo quãng đường nên chân con mọt không trượt.
- Đám lá ở xa (tán cây, tre, bụi, cỏ, cây phố) dùng lưới giản lược khi độ lệch chiếu lên khung không quá 1 điểm ảnh; vật có tỷ lệ 0 không còn được xử lý cả lưới.
- Bớt bão hòa ở bếp (`LIGHT`) và ruộng nắng (`PADDY`): **dự án cũ dùng hai bối cảnh này dựng lại sẽ nhạt hơn trước**, muốn như cũ đặt `"bao_hoa": 1.2`. Bối cảnh khác giữ nguyên.
- `giao` bỏ qua tệp cuối có độ dài lệch lời đọc trên 0,2 giây (bản cũ còn sót).

### Sửa
- `vi-du/bao-gao` `s02`: tờ lịch hiện 2027 ở đầu cảnh rồi mới về 2026.
- Bếp: khe sáng mảnh giữa tường và chân tường đã kín.
- Con mọt dừng lại không còn xoay mặt về phía trước.
- Lá cây phố ở xa giữ được bề ngang khi dùng lưới giản lược.
- Chạy 9:16 và 16:9 song song ngay lần đầu không còn lỗi thiếu tệp `.so.tmp`: hai tiến trình chờ nhau khi biên dịch và tải.
- `vi-du/ket-xe` `s04` khổ ngang: hai biển kéo vào giữa, cột đèn không che chữ.

### Đã thử
- Máy 4 lõi, `vi-du/bao-gao` chạy trọn `tieng`, `thu`, `uoc`, `nhap`, `cuoi`, `bia`, `kiem`, `giao` hai lần: 9:16 có dò tia (`cuoi` 546 khung, 18,0 phút) và 16:9 không dò tia (`cuoi` 546 khung, 10,1 phút). `kiem` còn hai mục `[XEM]` có từ trước: 5 số chính và lặp cỡ cảnh.
- Cảnh ruộng `s28`, khung 1080x1920: 20 triệu còn 3,9 triệu tam giác; không dò tia 1,97 còn 1,29 giây/khung, dò tia 3,17 còn 2,44. Ảnh lệch trung bình 0,07 trên thang 255 (điểm lệch nhất 17). Cảnh bếp không nhanh hơn.
- Chân trụ trượt khi đi đều: bao gạo 0,51 còn 0,001 m/giây, con mọt 0,37 còn 0; năm nhân vật còn lại 0,003 khi dùng `di`. Lúc bao gạo bắt đầu đi và dừng hẳn còn trượt trung bình 0,05 m/giây.
- Độ bão hòa bản cuối: 0,53 có dò tia (0.11.0 là 0,64), khoảng của clip mẫu 0,25 đến 0,55.
- `ket-xe` dựng trọn `cuoi`, `kiem`, `giao` cả hai khổ (không dò tia). `caphe`, `den-long`: xem `thu ngang` mọi cảnh, chưa dựng trọn; ở khổ ngang sân đêm lộ mép tường, bối cảnh trong đầu lộ mép sàn. Máy 2 lõi chưa thử.

## [0.11.0] - 2026-12-27
Bản dò tia giữ ánh sáng dội giữa các khung (`gipass` trong `engine/r.cpp`). Cách viết `canh.py` không đổi.

### Đổi
- 12 tia sáng dội của mỗi điểm chia thành 4 phần xen kẽ: mỗi khung bắn lại một phần, ba phần kia chiếu lại từ khung trước theo vị trí thật của điểm trên vật. Chỗ vừa lộ ra (máy lia, vật đi qua) và khung đầu mỗi cảnh bắn đủ 12 tia.
- Phần bắn lại dùng đúng các tia cũ, nên hiệu số với lần trước cho biết ánh sáng vừa đổi: ô 8x8 điểm lệch từ 6% thì bắn đủ tia ngay trong khung đó.
- `thu`, `bia` và ảnh từng giây không dùng lịch sử.

### Sửa
- Không dò tia: thêm bớt vật giữa cảnh không còn làm vật tĩnh mất bóng khuất đã nướng (ngăn tủ từng sáng lên đột ngột). `cabinet` có thêm `static`: tủ di chuyển trong cảnh thì gọi `static=False`.
- Vị trí lấy mẫu sáng dội tính bằng số nguyên; trước đó phép chia làm tròn có thể lệch một mẫu ở mép vật tùy lần biên dịch.

### Đã thử
- Máy 4 lõi, khung 1080x1920, so với 0.10.0 (giây/khung; trong ngoặc là riêng phần sáng dội): cảnh tủ `s03` 2,25 còn 1,94 (0,56 còn 0,24); cảnh ruộng `s28` lúc máy lia 3,81 còn 3,55 (0,87 còn 0,62); 5 khung cuối `s08` lúc máy lia không nhanh hơn, 2,85 và 2,86 (0,76 còn 0,54).
- Sai số so với bản chuẩn 160 tia không lọc, khung 540x960, năm đoạn 10 đến 16 khung: ánh sáng dội 2,9 đến 6,2%, 0.10.0 là 2,8 đến 6,1%; ảnh cuối tăng 0,002 đến 0,02 trên thang 255. Nhấp nháy giữa các khung tăng tối đa khoảng 5%, nhiều nhất ở cảnh cửa tủ sập.
- Bóng ma khi `lia` (`s08` sang `s28`): sai số từng khung ngang 0.10.0 (lệch tối đa 0,1 điểm phần trăm), ảnh hiệu số chỉ có nhiễu mịn, không thấy hình vật kéo theo; khung đầu cảnh mới giống hệt bản bắn đủ tia.
- `vi-du/bao-gao` có `do_tia` chạy trọn `tieng`, `thu`, `uoc`, `nhap`, `cuoi` (546 khung, 18,6 phút), `bia`, `kiem`, `giao`. Cùng máy, 0.10.0 dựng `cuoi` 21,8 phút: nhanh hơn 15%, từng cảnh 10 đến 19%. Hai video so từng khung: PSNR trung bình 47,3 dB, thấp nhất 43,8 dB. Còn `[XEM]` độ bão hòa 0,64, 5 số chính và lặp cỡ cảnh như trước.
- Chưa thử: máy 2 lõi; các ví dụ khác có dò tia.

## [0.10.0] - 2026-12-27
Cải tiến bộ dựng hình `engine/r.cpp`: nhanh hơn và sạch hơn, cách viết `canh.py` không đổi.

### Đổi
- Tô bóng gom mẫu: hình học lấy 2x2 mẫu mỗi điểm ảnh (trước là 1,5x1,5), các mẫu cùng bề mặt chỉ tô bóng một lần; chỗ màu đổi gấp (chữ, viền bóng) tô đủ mọi mẫu, vùng đã mờ do xa tiêu điểm thì không. Áp dụng khi `ss` là bội của 10 và từ 20 trở lên; `cuoi`, `thu`, `uoc` dùng 20, `bia` dùng 30.
- Bộ tô tam giác chiếu mỗi đỉnh một lần rồi chia theo băng ngang; bộ nhớ khung được dùng lại giữa các khung.
- Bóng mềm dừng sớm khi vùng quanh điểm kín hẳn hoặc hở hẳn; phản chiếu yếu khi dò tia chỉ bắn một tia.

### Sửa
- Không dò tia: vỏ con mọt hết vệt xước (dùng chung công thức với bản dò tia).
- Không dò tia: lòng tủ và khe khuất hết ám sáng hồng xanh. Phản chiếu và viền sáng nay xét độ khuất và độ nhám, thân tủ được nướng bóng khuất.

### Đã thử
- Máy 4 lõi: `vi-du/bao-gao` chạy trọn `tieng`, `thu`, `uoc`, `nhap`, `cuoi`, `bia`, `kiem`, `giao`. Còn `[XEM]` độ bão hòa 0,60 (0.4.0 là 0,58), 5 số chính và lặp cỡ cảnh, hai mục sau do kịch bản mẫu.
- So với bản chuẩn 4x4 mẫu tô đủ, không dò tia: sai số trung bình 0,3 đến 0,7 trên thang 255, trước là 0,2 đến 0,6. Dò tia: 0,6 đến 1,1, trước là 0,5 đến 0,8. Nhấp nháy giữa các khung liên tiếp ngang bản cũ.
- `vi-du/caphe`, `ket-xe`: mỗi cảnh một khung, `den-long`: 6 khung, so với 0.9.0 không thấy lỗi mới.
- Chưa thử: máy 2 lõi; bản cuối có dò tia dựng trọn video.

## [0.9.0] - 2026-12-26
Rút từ một video 93 giây về đất lún làm bằng 0.8.0; người dùng chấm kịch bản 6/10 trong khi agent chấm 8/10.

### Thêm
- `chay.py kiem`: đếm số chính trong lời, viết bằng chữ hay chữ số (báo khi quá 4 số mỗi 60 giây) và báo khi lẫn đơn vị độ dài. Đếm gần đúng, người viết vẫn phải đọc danh sách.
- `references/kich-ban-da-cham.md`: kịch bản người dùng đã chấm, làm mốc cho agent chấm.
- Công thức: ghi người chịu hậu quả, điều người xem đang tin, câu làm họ đổi ý; viết 3 đến 5 câu mở khác kiểu.

- `agents/cham-hinh.md`: chấm khung hình có thang 12 điểm, ngưỡng 10, chấm lại bằng agent mới sau khi sửa.
- `chay.py nhap` in độ sáng và độ bão hòa; mục "Độ sáng" trong `ngu-phap-hinh.md`.

- Thư viện `ngoai_troi.py`: người đội nón lá không mặt, mặt nước ngập có vòng sóng, hàm rải vật không thành lưới.

### Đổi
- `soi.py`: một kiểu cỡ cảnh và góc cúi chiếm từ một phần ba số cảnh thì báo `[XEM]` (trước chỉ gợi ý); `SKILL.md` yêu cầu lập bảng cảnh trước khi viết `canh.py`.
- Agent chấm: ghi chỗ sẽ lướt trước khi chấm, thêm mục "Người và cú lật", "Kể lại", so với bài đã chấm; đạt từ 10/12.
- Móc câu không còn mặc định là kết luận có số.
- Bảng nhịp nói việc của từng nhịp, không cho sẵn câu; không lặp câu chuyển của hai video gần nhất.
- Số dự báo chỉ dùng dự báo đã công bố; không tự ngoại suy.
- Phản diện phải được lời nhắc tới trong khoảng 10 giây đầu.

## [0.8.0] - 2026-12-25
Rút từ một video 101,8 giây về cà phê làm bằng 0.6.1; người dùng chấm kịch bản 5/10, chê kết "chọn một trong hai" lặp lại.

### Thêm
- `agents/cham-kich-ban.md`: agent mới chấm lời trước khi lồng tiếng (5 mục, đạt từ 8/10), chạy cả khi người dùng nói "chạy thẳng".
- Công thức kịch bản: khung riêng cho chủ đề cơ thể và thói quen; bảng sáu kiểu kết.
- Thư viện `caphe.py`, `caphe_phu.py` và ví dụ `vi-du/caphe/`.

### Đổi
- Kết bài: bỏ mặc định "A hay B hoặc tự soi"; kết mở, không lặp kiểu của hai video gần nhất. Câu kết không còn bắt buộc là câu hỏi; vẫn không được là chỉ định.
- `SKILL.md`: cách chạy `cuoi` dài bằng `nohup`, `dai` khi `cuoi` còn chạy, thêm số đo dựng trên máy 4 lõi.

## [0.7.0] - 2026-12-25
Rút từ một video 97 giây, 38 cảnh làm bằng 0.6.1.

### Thêm
- `chay.py DU_AN uoc`: đo giây/khung bản cuối khi có và không dò tia, ước giờ dựng.
- Thư viện giao thông: `mu_bh.py`, `pho.py`, `dong_xe.py`, `xe.py`, `hud.py`; ví dụ `vi-du/ket-xe/`.
- `soi.py`: báo phụ đề đè lên nhân vật đã đánh dấu (`F.nhan_vat`, hoặc `mu(..., chinh=)`) và báo nhiều cảnh cùng cỡ cảnh, góc cúi.

### Đổi
- `giao` nén lại tệp video trên 14 Mbps (crf 18, trần 12 Mbps).
- Các lệnh nhận danh sách (`xem`, `lien`, `dai`, `nhay`, `thu`, `cuoi`) nhận cả dấu cách lẫn dấu phẩy.
- `ngu-phap-hinh.md`: ghi chất liệu nào hiện ảnh.

### Đã thử
- Máy 2 lõi: `vi-du/ket-xe` chạy trọn `tieng`, `uoc`, `thu`, `nhap`, `cuoi`, `bia`, `kiem`, `giao` (bản giao nén từ 20 MB còn 12 MB); `vi-du/bao-gao` chạy `tieng`, `thu`, `soi.py`.

## [0.6.1] - 2026-12-25

### Sửa
- `SKILL.md`: bỏ chỉ dẫn sang `chibi2dnew` (skill đã gỡ khỏi repo, dùng `chibi25d`).

## [0.6.0] - 2026-12-24
Rút từ một video 97 giây, 49 cảnh làm bằng 0.5.1.

### Thêm
- Dò tia tùy chọn: `"do_tia": true` trong `scenes.json`. Sáng dội và phản chiếu tính bằng Intel Embree 4.4.0 (Apache 2.0, chỉ Linux x86_64, tải 75 MB lần đầu, ghim kích thước và sha256).
- `chay.py DU_AN bia`: ảnh bìa dựng riêng từ hàm `bia(t, g, F)` trong `canh.py`, không dính phụ đề; `giao` ưu tiên `bia.png`.
- `chay.py DU_AN dai` (mỗi cảnh một hàng 7 khung) và `nhay` (chỗ khung lệch mạnh nhất). `xem`, `lien` nhận mã cảnh (`s07:.5`) và đọc được cảnh đã xong khi `cuoi` còn chạy.
- Chất liệu 20 đến 23: mặt cắt bánh tét, lá chuối, lạt tre, chiếu cói.
- Tiếng `chat`, `kien`, `la`, `lat`, `giay`, `reng`, `pip`, `dia`, `lenday`; nhạc nhiều đoạn (`nhac.doan`, `nhac.het`); `am-them.json` cho tiếng tính theo giây, có trái phải.
- Sáu lỗi mới trong "Soi khung", bước soi `dai`, `nhay` sau khi sửa theo chấm và soi cảnh khi `cuoi` đang chạy.

### Sửa
- Sửa `canh.py` lúc `thu`, `nhap` hay `cuoi` đang chạy: hình cũ từng được ghi khóa mới nên lần sau không dựng lại. Nay khóa tính một lượt trước khi dựng.
- Vật vừa hiện ra từ tỷ lệ 0 không còn vệt nhòe từ một điểm.
- Dò tia: lưới tam giác nhận đủ mặt nạ tia. Bản thử trước để mặt nạ mặc định của Embree 4 (1) nên tia sáng dội và phản chiếu không trúng vật nào, chỉ lấy màu trời: khe kẹt sáng xám, vật bóng không soi vật quanh nó.
- Sửa hàm `bia()` không còn làm mọi cảnh phải dựng lại.
- `am-them.json` có `doan` thì ghép với `nhac.doan` theo thời gian (trước đó một bên bị bỏ), kiểm tên kiểu, đoạn đầu luôn tính từ giây 0.

### Đổi
- Bản cuối nén x264 `medium` crf 16 thay cho `veryfast` crf 19.
- Trộn âm: đỉnh tiếng động có trần, giới hạn đỉnh nhìn trước thay cho bẻ méo `tanh`; in mức lời, nhạc, tiếng động. Dự án cũ trộn lại sẽ nghe khác.

### Đã thử
- `vi-du/bao-gao` (18 giây, 535 khung) trên máy 4 nhân, có lệnh kiểm khác chạy cùng một phần thời gian: không dò tia `nhap` 2,6 phút, `cuoi` 17,6 phút; có dò tia, sau khi sửa mặt nạ tia (556 khung) `nhap` 4,3 phút, `cuoi` 38,6 phút (khoảng 4,2 giây/khung). `bia`, `kiem`, `giao` chạy trọn cả hai; còn `[XEM]` độ bão hòa 0,58 và 0,64 (ánh sáng dội mang màu gỗ, tường nên ảnh đậm màu và tối hơn bản thử trước).
- Không bật `do_tia`: so 100 khung (270x480) của hai ví dụ với 0.5.1, 99 khung giống hệt hoặc lệch tối đa 1/255; khung còn lại đổi do sửa vệt nhòe.
- Sửa `canh.py` lúc đang dựng: 0.5.1 chỉ dựng lại 2 trên 10 cảnh ở lần sau, bản này dựng lại đủ 10, lần tiếp theo 0 (cả `video` lẫn `thu`).
- Chưa kiểm: nghe âm thanh bằng tai (chỉ đo mức), `do_tia` trên máy 2 nhân. Mã sha256 của Embree tính từ tệp phát hành trên GitHub, chưa đối chiếu với nguồn thứ hai.

## [0.5.1] - 2026-12-24

### Sửa
- `chay.py nhap`, `cuoi`, `tron`: hình phải đủ khung theo lời đọc mới ghép tiếng, thiếu thì báo `[LOI]` kèm lệnh cần chạy lại. Trước đây `-shortest` cắt tiếng cho khớp hình thiếu (ví dụ đọc lại lời dài hơn rồi chỉ chạy `tron`).

### Đã thử
- `vi-du/bao-gao` (18 giây) trên máy 4 nhân: `tieng`, `nhap` (2 phút), `cuoi` (14,8 phút, 540/540 khung), `kiem` chạy trọn; còn `[XEM]` độ bão hòa 0,58 như 0.4.0.
- Hình 480 khung cho lời đọc 540 khung: `tron` dừng và báo `[LOI]`.

## [0.5.0] - 2026-12-23
Rút từ một video 109 giây làm bằng 0.4.0: phần lớn chi phí là đọc mã thư viện, tự viết script ghép khung và sửa lại các lỗi lặp.

### Thêm
- `chay.py DU_AN api`: bảng hàm, hằng, chất liệu của thư viện và `DU_AN/thuvien`, kèm khóa của các bảng tra (dáng tay `ARM`, `A_`; ánh sáng `LIGHT`, `PADDY`). Gõ sai tên mô-đun hay thư mục dự án thì báo `[LOI]`.
- `chay.py DU_AN xem`, `lien`: ghép khung từ video đã dựng. Giây ngoài video thì báo `[LOI]`; `lien` sát đầu hay cuối video vẫn đủ 10 khung khác nhau.
- `SKILL.md` mục "Tiết kiệm chi phí"; ba lỗi mới trong "Soi khung".

### Đổi
- `soi.py` in một dòng mỗi cảnh thay vì một dòng mỗi biển.
- `thu s03,s07` ra `chon_N.jpg`, không còn xóa các trang `thu_N.jpg`: chạy lại `thu` trước khi đưa các trang cho agent chấm.
- `lia`: góc mặc định 0,9 còn 0,45 (0,9 để lại khung trống không có nhân vật). Dự án cũ dùng mặc định sẽ đổi hình ở điểm lia.

### Đã thử
- `vi-du/bao-gao` (18 giây) trên workspace 4 lõi: `tieng`, `thu`, `nhap`, `cuoi`, `kiem`, `giao` chạy trọn; còn `[XEM]` độ bão hòa 0,58 như 0.4.0. Bản cuối 821 khung, khoảng 17 phút. Soi `lien` quanh điểm lia: sau điểm cắt còn 2 khung chưa thấy nhân vật.
- `api`, `xem`, `lien`, `soi.py` gọn và `thu` theo cảnh: chạy trên dự án video 109 giây. Chưa đo mức giảm token trên một video mới.

## [0.4.0] - 2026-12-23
Rút từ clip mẫu thứ hai "chiếc ghế 38 tuổi" (215 giây), phân tích trong `references/phan-tich-mau-2.md`.

### Thêm
- `references/phan-tich-mau-2.md`: kịch bản theo hồi, khung hình, máy quay, nhân vật, chuyển động, hiệu ứng, ánh sáng đo theo từng 15 giây, phụ đề đo ở khung cỡ thật, âm thanh và khoảng lặng.
- `kit.lia(F, t, g, ra, vao, goc, huong)`: chuyển cảnh lia nhòe qua điểm cắt; nhòe tự có từ máy của khung trước. Ví dụ ở `vi-du/bao-gao` (bếp sang ruộng, giây 15,25).
- `thuvien/do_dem.py`: `bang_led` (bảng số tự sáng), `lich_lat` (lịch bloc lật tờ), `nhan_dan` (nhãn dán lý lịch trên thân nhân vật).
- Tiếng động `ding` (chuông hai nốt) và `tich` (lật số).
- `scenes.json` nhận `phu_de`: `co` (cỡ chữ ở khung 1080x1920, mặc định 72), `y` (tâm dòng, mặc định 0,752), `rong`; `soi.py` dời vùng phụ đề theo `y`.
- Công thức video 3 đến 4 phút theo bảy hồi, kết kiểu tự soi khép vòng hình, các thủ pháp lời (nói hộ người hoài nghi, đổi vai, công bằng cho phía thứ ba, niềm tin cũ thành vật cũ).
- `chuan-do.json` ghi số đo clip mẫu hai; `do_clip.py` in cả hai mẫu.

### Đổi
- Mặc định phụ đề, nhạc, tiếng động của dự án cũ giữ nguyên. `vi-du/bao-gao` thêm một lia nhòe nên hai cảnh `s08`, `s28` được dựng lại.

### Sửa
- Đổi `phu_de` trong `scenes.json` thì các cảnh được dựng lại (trước đó cache giữ phụ đề cũ, vì khóa cảnh không tính `phu_de`).
- `phu_de.y` sát mép trên hoặc dưới: phụ đề được giữ trong khung, không còn dừng vì lỗi kích thước.
- `lia` ở cảnh đầu: không còn lia suốt cảnh khi mốc cảnh đầu trễ hơn giây 0; khung đầu sau điểm cắt có nhòe như các khung kế.
- `lich_lat`: tờ cũ rút hết ở mép trên thay vì biến mất đột ngột, mặt sau không in chữ ngược, số vật không đổi giữa hai khung nên không mất nhòe.

### Đã thử
- `vi-du/bao-gao` (18 giây) trên workspace 4 lõi: `tieng`, `thu`, `nhap`, `cuoi`, `kiem`, `giao` chạy trọn; `kiem` thoát 0, còn `[XEM]` độ bão hòa 0,58 như bản 0.3.0. Bản cuối 15,3 phút. Khung quanh điểm lia (15,0 đến 15,6) xem từng khung: nhòe ngang, bao gạo vào khung cùng lúc phụ đề sau khi rút `vao` còn 0,18.
- Sau các mục Sửa: chạy trọn lại `vi-du/bao-gao` trên 4 lõi, `kiem` thoát 0 với cùng một `[XEM]` bão hòa 0,58; bản cuối 14,2 phút. Xem lại 16 khung quanh điểm lia và 7 khung `lich_lat`.
- `do_dem.py`: khung tĩnh cỡ thật trong một dự án thử (LED 38 nhảy tới 62, lịch 2036 lật sang 2038, ba nhãn dán); chưa dùng trong video mẫu nào.
- `ding`, `tich`: trộn bằng `am_thanh.py` trong dự án thử, đo thấy đỉnh 1.320 Hz của chuông; chưa nghe bằng tai.
- `phu_de` `{"co": 46, "y": 0.79}`: so khung với clip mẫu hai, cỡ chữ gần bằng.
- `do_clip.py` trên clip mẫu hai: cả sáu số nằm trong khoảng.

## [0.3.0] - 2026-12-23
Rút từ video "Đèn lồng và đàn thiêu thân" (67 giây).

### Thêm
- `thuvien/den.py`: sân nhà ban đêm, đèn lồng có tay chân, thiêu thân, đạo cụ. Ví dụ `vi-du/den-long/`.
- Bộ dựng: chất liệu 17 (lụa đèn lồng) và 18 (gạch Bát Tràng); đèn điểm tối đa 20 (trước là 6).
- `DU_AN/thuvien/`: vật riêng của dự án, được ưu tiên hơn thư viện của skill.
- `kiem` đo thêm cỡ khung, khung/giây, độ dài, độ to và đỉnh âm của bản cuối.
- Danh sách "Soi khung" và quy tắc rút gọn không đổi nghĩa trong `references/`.

### Đổi
- `thu`: chia trang `build/thu_N.jpg` (8 cảnh một trang), có cache theo cảnh, nhận mã cảnh (`thu s03,s07`).
- `giao`: gói nguồn bỏ bản dựng tạm trong `build/` (giữ `build/audio_goc`), ghi phiên bản skill.
- Quy trình: agent chấm khung ở bước bản nháp, trước khi dựng bản cuối.

### Sửa
- Biển nhiều dòng: dấu tiếng Việt không còn đè dòng trên.
- `vi-du/den-long`: hai cảnh kết lấy mốc theo lời đọc, không ghi cứng giây (lồng tiếng lại thì hình từng lệch lời khoảng 0,9 giây).
- `giao`: dự án mở lại từ gói nguồn không còn bị ghi hai file `phien-ban-an-du-3d.txt` vào zip.

### Đã thử
- `vi-du/bao-gao` (18 giây): `tieng`, `thu`, `nhap`, `cuoi`, `kiem`, `giao` chạy trọn; `kiem` còn một mục `[XEM]` độ bão hòa 0,58 (khoảng 0,25 đến 0,55).
- Ảnh tĩnh so với 0.2.0 ở các giây 1, 4, 7,5, 10,5, 14 giống hệt; giây 17 khác do cỡ chữ biển hai dòng.

## [0.2.0] - 2026-12-22
- Thay bộ dựng Three.js bằng bộ render C++ riêng (`engine/`), cảnh viết bằng Python (`canh.py`) trên thư viện nhân vật, bối cảnh `thuvien/`. Dự án cũ viết bằng `canh.js` không chạy được với bản này.
- Hiệu ứng mềm: lửa, khói bụi, hạt sáng, sương.
- `soi.py`: biển bị cắt hoặc dưới phụ đề, cảnh quá dài, gợi ý giây cần soi chớp hình.
- `giong.py`: đọc lại câu máy nghe lệch, ghép vào đúng khe cũ; bản đọc lại cũng rút khoảng lặng theo `rut_lang`, đổi lời thì không dùng lại tiếng cũ.
- Bài học nội dung và đa dạng hình trong `references/`.
- Video mẫu mới `vi-du/bao-gao` thay "Cái lu thủng".

## [0.1.0] - 2026-12-22
- Bản đầu: bộ dựng Three.js, phụ đề sáng từng tiếng, nhạc và tiếng động bằng code, một lệnh `chay.py`, đo clip so với mẫu.
- Phân tích clip mẫu 123 giây, công thức kịch bản, ngữ pháp hình.
