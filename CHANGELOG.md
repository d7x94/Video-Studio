# Nhật ký thay đổi

Quy ước số phiên bản `MAJOR.MINOR.PATCH`, ghi ở `video-studio/VERSION` và dòng "Phiên bản skill" trong `video-studio/SKILL.md` (hai nơi phải khớp, CI kiểm tra khi đóng gói). Thêm kiểu hình hoặc tính năng thì tăng MINOR; sửa lỗi thì tăng PATCH; đổi lớn làm hỏng cách dùng cũ thì tăng MAJOR. Mỗi lần gộp PR thay đổi skill: tăng số, sửa hai nơi trên và thêm mục mới ở đầu file này.

## [1.94.0] - 2026-12-30

### Thêm
- Chế độ dịch: kiểm chéo chép lời bằng tinyasr (tiếng Việt, Anh, Trung) qua `chep_loi_tinyasr.py`; `duyet-chep` gộp chỗ khác. Tiếng Việt trước đây không có model đối chiếu. Thư viện build sẵn và mô hình ở Release riêng `tinyasr-c2e03f2` (workflow `tinyasr.yml`).

### Sửa
- So bản chép: từ có dấu (tiếng Việt, từ Latin có dấu) không còn bị tách thành từng chữ cái; chữ Hán, kana vẫn tách từng chữ.

## [1.93.2] - 2026-12-25

### Sửa
- Video có thẻ xoay (quay dọc bằng điện thoại): `lam_mo_tay.py`, `lam_mo_vung_trang.py`, `lam_mo_phieu_chat.py`, `ghep_loi_video_co_san.py`, `kiem_khung_lam_mo.py` lấy kích thước khung đã xoay. Trước đây hình ra vỡ nát mà vẫn báo `[OK]`. `phan_tich_dau_vao.py`, `phu_de_dich.py`, `phu_de_tung_tu.py` cũng ghi nhầm khổ ngang, nay đúng khổ dọc. Phần đọc và ghi dùng chung nằm ở `scripts/video_vao.py`.
- Video đầu vào hỏng giữa chừng: năm script làm mờ, ghép lời, kiểm khung dừng với mã 1 và nói rõ. Trước đây file cắt nửa cho video ra còn 88/180 khung mà mã thoát là 0. Ba script làm mờ ghi ra file tạm, xong hết mới đổi tên.
- `check_output.py`: file không giải mã được đến hết là lỗi. Trước đây file cắt còn 60% vẫn ĐẠT, vì mục lục đầu file vẫn ghi đủ thời lượng và số khung.
- `package.py` không giao khi bản cuối cũ hơn `build/<khổ>`, khi báo cáo `qa/bo-cuc-*.json` không đọc được (hai trường hợp này bỏ qua được bằng `--bo-qua-kiem`), và khi `scenes.json` lệch `khoa-kich-ban.json` (không bỏ qua được).
- `nhac_nen.py`, `nhac_kinh_di.py`, `mix_kinh_di.py`: bản có nhạc giữ giờ của bản render. Trước đây ghép lại nhạc sau khi sửa cảnh làm bản cuối trông mới hơn cảnh, nên `render.sh` bỏ qua lần render cần thiết.
- `lam_loat.py`: dựng lại mà nội dung không đổi thì bản render cũ được giữ và đặt lại giờ, để `package.py` không chặn nhầm.

### Đã thử
- `smoke_test.sh` thêm ca cho từng lỗi trên; các ca này báo lỗi với script 1.93.1.
- Chạy trọn từ zip: video 2D 2 cảnh 6,9 giây, hai khổ, giọng VieNeu, nhạc `vui`: `setup.sh`, `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check` 0 lỗi, `render.sh` 23 và 21 giây, `check_output.py --chuan-am` ĐẠT cả hai (-14,2 LUFS), `package.py` xong. Với mức nhạc mặc định mẫu này chỉ đạt -15,8 LUFS, phải ghép lại bằng `--muc -20`.
- Video có sẵn: clip 9 giây có thẻ xoay, `phan_tich_dau_vao.py`, `job.py lam-mo`, `job.py dung` ra khổ 720x1280, chữ và phụ đề đúng chỗ.

## [1.93.1] - 2026-12-25

### Đổi
- Gỡ skill `chibi2dnew` khỏi repo và khỏi Release: `chibi25d` làm được cùng việc, ra được cả hình phẳng (`CHIBI25D_KHOI=0`). Trong `video-studio` chỉ đổi tên skill nhắc tới ở `references/giong-doc.md`. Bản cuối 0.4.1 còn trong lịch sử git (commit `35aebf9`). Ai đã cài `chibi2dnew` thì tự gỡ trong claude.ai.

## [1.93.0] - 2026-12-25

### Đổi
- Chế độ "nhật ký hành trình" tách thành skill riêng `hanh-trinh` (zip riêng, cần cài kèm `video-studio`). `video-studio` không còn `scripts/hanh_trinh.py`, `profiles/hanh-trinh.md`, `references/che-do-hanh-trinh.md`; `SKILL.md` chỉ sang skill mới. Muốn làm tiếp loại video này phải cài thêm `hanh-trinh.zip`.
- Giữ nguyên: định dạng `nhat-ky.json`, `so-hanh-trinh.json`; `package.py` vẫn chép sổ hành trình vào gói; `soat_canh.py loat` vẫn bỏ qua hồ sơ `hanh-trinh`.

### Vì sao
- Chế độ ngày thường mở cuộc chat mới cho mỗi clip, mỗi lần phải nạp cả `SKILL.md` của `video-studio` (67 KB) dù quy trình gần như không dùng tới.

## [1.92.1] - 2026-12-24

### Sửa
- `check_output.py`: đo riêng luồng hình. Trước đây hình thiếu khung mà tiếng còn đủ thì thời lượng tệp vẫn đúng nên không bị phát hiện; nay hình lệch timeline quá 0,5 giây là lỗi. Lệch quá 2 khung, hoặc tiếng và hình lệch nhau quá 0,15 giây, là cảnh báo.
- `ghep_loi_video_co_san.py`: dừng khi ffmpeg đọc hoặc mã hóa lại hình bị lỗi (trước bỏ qua mã thoát); bỏ `-shortest` vì cờ này cắt tiếng để che hình thiếu.

### Vì sao
- Đối chiếu với nguyên tắc khớp đúng số khung và số mẫu tiếng của skill nano-code2video (NVlabs/nanolize, Apache-2.0). Chỉ học cách làm, không chép mã.

### Đã thử
- `tools/smoke_test.sh` thêm ca: hình thiếu 1 giây bị báo lỗi, lệch 6 khung chỉ cảnh báo, ghép lời giữ đủ khung, ffmpeg lỗi thì dừng.
- Video mẫu chibi dọc 8,3 giây: `setup.sh`, `tts.py`, `lam_loat.py dung`, `lam_loat.py render` ĐẠT, không cảnh báo khung hay tiếng (-14,1 LUFS).

## [1.92.0] - 2026-12-24

### Thêm
- Chế độ hành trình: `hanh_trinh.py soat` (3 khung nguồn mỗi cảnh đặt cạnh lời đọc) và `hanh_trinh.py moc` (xem dày quanh một sự kiện). Quy trình thêm bước bắt buộc soát lời khớp hình trước cổng duyệt 1.
- `soat` và `moc` báo lỗi khi thiếu clip hoặc mốc ngoài clip (không để trang trắng); clip dọc tự thu khung và chia trang để còn đọc được.

### Vì sao
- Video 330 cảnh (31,7 phút) qua `kiem` 0 lỗi nhưng nhiều cảnh hình lệch lời khoảng 5 đến 20 giây do `vao`, `ra` đoán từ ảnh khảo sát thưa; người dùng phát hiện ở cổng 2.

## [1.91.0] - 2026-12-18

### Thêm
- chibipy đổi đồ hoặc tuổi giữa video: vai có `scenes` và `bien_the_theo_canh` trong `casting.json`. `vai.py kiem-casting` kiểm đủ cảnh, biến thể hợp lệ, cảnh báo quá 3 biến thể và in dòng `C.add(..., from, until)` gợi ý; `chibipy_ve.py` vẽ mọi biến thể (khử trùng theo `ma`) và áp `tinh_cach` của vai cho từng biến thể.

### Đổi
- `references/chi-tiet-buoc.md` và `agents/dung-canh.md` hướng dẫn chép và dùng các dòng `C.add` gợi ý của vai có `bien_the_theo_canh`.

### Đã thử
- Video mẫu 12,2 giây giọng VieNeu thật, bác Tuấn già đổi từ áo thun đỏ quần ngắn đen sang áo xanh quần dài xám giữa cảnh 2 và 3, cùng vị trí: `kiem-casting` đạt, `hyperframes check` 0 lỗi, render nháp khổ dọc 56 giây, `check_output.py` ĐẠT, `kiem_bo_cuc.py` ĐẠT (cảnh báo chỉ ở đoạn bước vào khung).

## [1.90.0] - 2026-12-18

### Thêm
- chibipy có tính cách (cách diễn): `tinhCach` trong `C.add` hoặc `tinh_cach` ở vai trong `casting.json` (`chibipy_ve.py <DU_AN>` ghi `CHIBIPY_TINH_CACH` vào `bien-the.js`); đổi tên tình huống thành cử chỉ và nét mặt, nét mặt mặc định `binh-thuong`, `noi()` và `nghe()`. Template nạp `tinh-cach.js`, `new_project.sh` tạo file rỗng, `inject.py` điền thư viện.

### Đổi
- `SKILL.md`, `agents/dung-canh.md`, `references/casting.md` và bảng so sánh trong `nhan-vat-chibi-py.md` ghi chibipy đã có tính cách và tư thế ngồi, nằm, té.

### Giới hạn
- Chưa có mocap, skin kiểu cũ (đổi đồ theo cảnh dùng hai biến thể với `from`, `until`), `limbs`.
- Đã thử: video mẫu 16,4 giây giọng VieNeu thật, hai tính cách (`tan-tam`, `hien-hau`) lấy từ `casting.json`: `kiem-casting` đạt, `hyperframes check` 0 lỗi, render nháp khổ dọc 71 giây, `check_output.py` ĐẠT, `kiem_bo_cuc.py` ĐẠT (cảnh báo chỉ ở đoạn nhân vật bước vào khung).

## [1.89.1] - 2026-12-18

### Đổi
- Ghi số đo render video thử chibipy đầy đủ (biến thể, ngồi, té) và gợi ý `--cum-y 0.57` cho khổ dọc có nhân vật đứng thấp, trong `references/nhan-vat-chibi-py.md`.

## [1.89.0] - 2026-12-18

### Thêm
- chibipy có tư thế `sit` (ngồi, có ghế đẩu hoặc ngồi lên đồ trong nền), `lie` (nằm), `fall` (té: tay vung, chạm đất, nảy nhẹ), `stand`/`getUp` (đứng dậy). Bóng dưới đất hạ theo người khi ngồi và chuyển thành bóng nằm ngang khi nằm. Chạy được với cả nhân vật biến thể.

### Đổi
- `chibipy_bien_the.py` gộp vào `chibipy_ve.py` (chạy `python3 chibipy_ve.py <DU_AN>`) để zip skill còn 199/200 file thay vì đúng trần.

### Giới hạn
- Chưa có leo, cầm đồ ngoài đồ của roster, mocap, skin, tính cách. Nằm và té chỉ nằm nghiêng sang trái hoặc phải màn hình.
- Đã thử: khung hình ngồi, té, nằm, đứng dậy ở khổ dọc với 4 nhân vật (cán bộ, công nhân, bà Sáu, bé An), `hyperframes check` 0 lỗi.

## [1.88.0] - 2026-12-18

### Thêm
- Biến thể chibipy: cùng nhân vật khóa ở tuổi khác (`tre`, `trung-nien`, `gia`: tóc bạc, nếp nhăn, quầng mắt, dáng còng, đi chậm) và trang phục khác (áo thun `tee` mới, quần ngắn, bộ đồ có mã). Khuôn mặt, mắt, miệng, màu da giữ nguyên.
- `scripts/chibipy_bien_the.py`: đọc `<DU_AN>/bien-the.json`, vẽ thêm bằng Python, ghi `build/<khổ>/bien-the.js`; `--danh-sach` liệt kê thư viện. Template và `new_project.sh` nạp `bien-the.js`; `player.js` tìm nhân vật trong `ART` rồi trong biến thể (cần build lại `chibipy.js`).
- `casting.json` có thêm `bien_the` cho vai chibipy; `vai.py kiem-casting` kiểm, `chibipy_bien_the.py` đọc thẳng casting.
- Thư viện dùng lại `assets/chibipy/thu-vien.json` (`trang_phuc`, `bien_the`), hiện có hai bộ đồ mẫu.

### Đổi
- Nguồn vẽ chuyển từ `tools/chibipy/pyart.py` sang `video-studio/scripts/chibipy_ve.py` (cần có trong skill để sinh biến thể lúc làm video). `tools/build_chibipy.py` và `CLAUDE.md` cập nhật theo.

### Giới hạn
- Lớp tuổi chỉ đổi mặt, tóc, dáng. Nhân vật già đi chậm hơn nên cần vào khung sớm hơn.
- Đã thử: một nhân vật ở ba mức tuổi cùng bộ áo thun đỏ quần ngắn đen, và một nhân vật nữ già bỏ mũ y tá (chụp khung nhận ra đúng người); video mẫu 8,3 giây giọng VieNeu thật có nhân vật già từ `casting.json`: `kiem-casting` đạt, `hyperframes check` 0 lỗi, render khổ dọc 54 giây và khổ ngang 40 giây, `check_output.py` ĐẠT cả hai, `kiem_bo_cuc.py` KẾT QUẢ ĐẠT (cảnh báo ở đoạn nhân vật đang bước vào khung).

## [1.87.0] - 2026-12-18

### Thêm
- Kiểu hình `chibipy`: nhân vật chibi, đồ vật, bối cảnh vẽ bằng Python. Nguồn `video-studio/scripts/chibipy_ve.py` (12 nhân vật khóa theo `roster.ts` và `LOOKS`, đồ cầm tay, hai nền `phong-kiem-dich` và `pho`) và `tools/chibipy/player.js` (đi, chạy, 6 cử chỉ, 9 biểu cảm, nhép miệng theo `speech.js`, máy quay, rung, làm tối); `python3 tools/build_chibipy.py` ghi `video-studio/assets/chibipy/chibipy.js` (`--check` kiểm khớp, `package_skill.sh` gọi kiểm này). Cách gọi `C.add`, `say`, `expr`, `act`, `walkTo`, `C.at`, `C.cam` giống `chibi.js`; thêm `C.bg("<nền>")`.
- `new_project.sh ... chibipy`, template `portrait-chibipy.html` và `landscape-chibipy.html`, tài liệu `references/nhan-vat-chibi-py.md`, mục trong `SKILL.md`, `agents/dung-canh.md`, `references/chi-tiet-buoc.md`.
- `tools/smoke_test.sh`: kiểm `chibipy.js` khớp nguồn, đủ 12 nhân vật, cú pháp.

### Chưa có (ghi trong tài liệu)
- Ngồi, nằm, té, mocap, skin, tính cách; `vai.py` chưa nhận kiểu `chibipy` (casting dùng kiểu `chibi`, cùng dàn).
- Chạy thử: video mẫu khổ dọc 3 cảnh, 8,3 giây, hai giọng VieNeu thật (Mai Anh, Hải Đăng): `tts.py`, `new_project.sh ... chibipy`, `inject.py --cum-ngan`, `hyperframes check` 0 lỗi, `render.sh` preview 51 giây (khoảng 6,1 giây máy cho 1 giây video), `check_output.py` ĐẠT, `kiem_bo_cuc.py` chạy và nhận được hai nhân vật.

## [1.86.0] - 2026-12-18

### Thêm
- `scripts/soat_canh.py loat` (`kiem`, `ghi`, `xem`): sổ loạt chống lặp cú lật giữa các video của một loạt (truyện nhiều tập, series). Cú lật đã ghi thì không dùng lại (trùng vật chứng hoặc cụm câu lật là LỖI), câu mở và câu chốt không trùng tập trước trừ khi khai `mo_tip`, cùng loại cú lật là CẢNH BÁO. Hồ sơ `hanh-trinh` được bỏ qua. Đối chiếu bằng chữ theo từ nguyên, không bắt được cùng kiểu lật viết bằng từ khác.
- Chế độ ngày của nhật ký hành trình: `hanh_trinh.py so-moi`, `so-xem`, `so-ghi`, `kiem --so` và `dung --so`. Sổ `so-hanh-trinh.json` do người dùng giữ, nối các ngày qua mốc, tuyến và câu treo.
- `package.py` chép `so-loat.json` và `so-hanh-trinh.json` vào `output/` nếu có.
- `tools/smoke_test.sh`: thử sổ loạt và chế độ ngày (gồm dựng ngày 2 dùng tuyến của ngày trước).

### Thay đổi
- Zip skill gọn hơn: 8 tính cách có sẵn gộp vào `tinh-cach/thu-vien.json` (mảng), zip từ 200 còn 193 file (claude.ai giới hạn 200). `vai.py` đọc file gộp; tính cách để file riêng `<ma>.json` (thư viện hay `PROJECT/tinh-cach/`) vẫn chạy như cũ.
- `hand.png`, `hand-shadow.png` nén lại không mất dữ liệu (điểm ảnh giữ nguyên, bớt 44 KB); `tools/tach_ban_tay.py` lưu ảnh đã nén. `package_skill.sh` nén `zip -9`. Zip từ 1 572 259 còn 1 521 342 byte.
- Chạy thử: video `venet` và `chibi` khổ dọc 2 cảnh (chibi có hai vai, một tính cách thư viện và một tính cách của dự án), `setup.sh`, `tts.py`, `vai.py kiem-casting`, `ap-giong`, `new_project.sh`, `inject.py`, `hyperframes check` 0 lỗi, `render.sh` (11 và 12 giây), `check_output.py` ĐẠT; `smoke_test.sh` đạt.

## [1.85.0] - 2026-12-17

### Thêm
- `hanh_trinh.py chuan-bi`: xoay bản quay màn hình, gỡ chấm AssistiveTouch (`--cham`), xuất trang ảnh 8 giây đầu và cuối để né màn hình điện thoại.
- `nhac_goc` trong `nhat-ky.json`: nhạc của game chạy liền ở tốc độ thật làm nền, thay cho tiếng bị tua theo hình.
- `tools/smoke_test.sh`: thử `chuan-bi` và `nhac_goc` (cần ffmpeg).

### Thay đổi
- Nhãn `TUA xN` mặc định tắt (`"nhan_tua": true` để bật).

### Sửa
- `hanh_trinh.py`: clip có thẻ xoay không còn ra hình nhiễu khi gỡ chấm (đọc kích thước sau khi xoay).
- `hanh_trinh.py kiem`: báo lỗi khi `tu`, `den`, `vao`, `ra` không phải số, và khi `nhac_goc` ngắn hơn video (trước đây chỉ báo sau khi dựng hết cảnh).

## [1.84.0] - 2026-12-17

### Thêm
- Chế độ "nhật ký hành trình": `scripts/hanh_trinh.py`, `profiles/hanh-trinh.md`, `references/che-do-hanh-trinh.md`. Kể lại một quá trình dài từ cảnh quay thật: trang ảnh khảo sát, `nhat-ky.json` (đoạn nguồn, mốc, tuyến cài và trả), tua cho vừa lời, nhãn mốc và `TUA xN`, hai khổ.
- Rút từ phân tích một video 70 phút người dùng gửi. Thử: 5 cảnh, 22,5 giây, hai khổ đạt `check_output.py`.
- `hanh_trinh.py`: nhãn tua ghi một số lẻ dưới 10 lần (`TUA x1,5`, trước làm tròn thành x2); `kiem` báo hai mục nhật ký cùng một cảnh.

## [1.83.0] - 2026-12-17

### Thêm
- `tu_dong.py`: một lệnh từ file kịch bản đến ảnh xem trước, lệnh thứ hai (`--xuat`) ra video, bìa, gói. Không bỏ cổng kiểm chứng và khóa kịch bản.
- `tao_du_an.py`: khai báo `ai`, `nen`, `nguoi`, `bang`, `chu`, `khoa`, `nghi`, `toc-do`, `bia` trong file kịch bản; sinh `tools/canh.js` và `bia.json`, không phải viết tay JS. File kịch bản kiểu cũ cho kết quả như trước.
- `tu_dong.py` dừng và báo khi file kịch bản sửa sau khi đã tạo dự án mà không có `--ghi-de`; chỉ chạy sau khi người dùng đã duyệt kịch bản và casting.

## [1.82.0] - 2026-12-16

### Thêm
- `tao_du_an.py`: từ một file kịch bản gọn sinh `scenes.json`, `casting.json`, `casting.md`, `kich-ban.md` cho nhiều dự án. Thử với 6 clip ngày 16/12: lời, nhịp, chữ trên hình khớp dự án gốc.
- `kiem_giong.py`: Whisper chép lại từng cảnh, chỉ báo cảnh lệch. Mặc định bản `medium` vì bản `small` báo 94/144 cảnh. Số Whisper chép bằng chữ số (năm, số có dấu chấm nghìn, số thập phân, %, "24h") được đọc ra chữ trước khi so; "tư/bốn", "ngàn/nghìn", "linh/lẻ", "lăm/năm", "mốt/một" coi như nhau. Tỉ lệ báo đúng chưa đo bằng tai.
- `do_chi_phi.py`: ghi và so số token thô (input, ghi cache, đọc cache, output) của các phiên, không quy ra tiền vì giá chưa kiểm chứng; `lam_loat.py goi|tron --so-lieu` ghi luôn khi đóng gói.

## [1.81.0] - 2026-12-16

### Thêm
- `xem_nhanh.py`: ghép khung hình của nhiều dự án, hoặc của một video bất kỳ, thành trang ảnh có nhãn; `--doi` chỉ ghép cảnh đã đổi; báo cặp cảnh liền nhau gần giống hệt.
- `lam_loat.py soat`: bắt `ve()` dùng `bk`, `fr`, `ppl`, `t`, `M` mà quên khai báo, và tên khai báo trùng template hay `canh-loat.js` (hai lỗi gặp khi làm 6 clip ngày 16/12, trước đây phải dựng mới biết).
- `lam_loat.py dung` tự ghép cảnh đã đổi vào `_xem/` (ghép lỗi thì `dung` thoát 1); `tron` chạy render, bìa (`bia.json`), gói trong một lệnh; `bao` in bảng tổng kết cả loạt.
- `xem_nhanh.py` vẫn chạy với Pillow cũ hơn 10.1 (`setup.sh` không ghim Pillow): khi đó nhãn dùng font bitmap mặc định, nhỏ hơn.

## [1.80.2] - 2026-12-16

### Sửa
- `setup.sh`: ghim `tokenizers==0.23.3`. `vieneu` 3.8.7 chỉ yêu cầu `tokenizers>=0.20`, nên máy mới cài lấy bản 1.0.0 (phát hành 2026-12-15), bản này không còn `Tokenizer.encode` và lồng tiếng lỗi `AttributeError`. Máy đã cài 1.0.0 thì chạy lại `setup.sh` sẽ tự hạ và đọc thử lại.
- Chạy thử: cài `tokenizers` 1.0.0 rồi chạy `setup.sh` cũ thì lỗi ở bước khởi động VieNeu; `setup.sh` mới hạ về 0.23.3 và đọc thử đạt.

## [1.80.1] - 2026-12-16

### Sửa
- `anh_bia.py`: chọn font đậm có đủ mọi ký tự của chữ trên bìa (ưu tiên Anton, rồi Be Vietnam Pro, Inter, Noto Sans, DejaVu Sans); trước đây không có Anton thì lấy bất kỳ font nào `fc-match` trả về, có thể thiếu dấu tiếng Việt. Không có font nào đủ dấu thì dừng.
- `anh_bia.py`: vị trí chữ tính theo cỡ chữ thật, dòng dài bị thu nhỏ thì dòng sau dịch lên; khung nhãn đầu cao thêm khi có dấu dưới (Ị, Ạ). Bản sao `build/bia` luôn được xóa, kể cả khi chụp lỗi, để không lọt vào `du-an-nguon.zip`.
- `lam_loat.py soat`: ước thời lượng theo giọng, `speed` và `rut_lang` của từng cảnh (mặc định lấy ở đầu file như `tts.py`); không ước được thì nói rõ lý do, và `--giay` báo là chưa kiểm được thay vì bỏ qua im lặng.
- `package.py`: cảnh báo khi `bia_9x16.png` cũ hơn `build/portrait`.
- Chạy thử: `setup.sh`; video mẫu 2 cảnh khổ dọc chibi (Hải Đăng, `rut_lang` 0,3, có con mèo): `lam_loat.py soat` ước 6 giây, `tts.py` ra 6,1 giây; `lam_loat.py dung` (`hyperframes check` 0 lỗi, `kiem_bo_cuc.py` ĐẠT, tiêu đề ẩn sau 2 giây, cảnh sau trùng tiêu đề không hiện lại); `lam_loat.py render` ĐẠT (`check_output.py`), 31 giây cho 6,1 giây video trên máy 4 nhân, một lần đo; chạy lại thì được bỏ qua; `anh_bia.py` (máy không có Anton, dùng Inter); `lam_loat.py goi --giao` (thumbnail đúng là bìa, zip nguồn không có `build/bia`); `tools/smoke_test.sh` đạt.

## [1.80.0] - 2026-12-16

### Thêm
- `lam_loat.py soat`: soát từ mốc, nhân vật, con vật và ước thời lượng trước khi lồng tiếng.
- `lam_loat.py goi --giao`: chép video và ảnh bìa với tên theo tiêu đề.

## [1.79.0] - 2026-12-16

### Thêm
- 12 nhân vật chibi phụ từ em bé tới cụ già; dáng `baby`, `teen`; tóc hói, chỏm; râu dài. Dàn khóa không đổi.
- 18 con vật `h_thu` cùng `h_thu_di`, `h_thu_nhay`, `h_vay`.
- Nhân vật nằm ngủ `lie()`, bế con vật `cradle()` và `V_THU`; phông `nha_tre`; cổng `h_cong_ngo`.

## [1.78.0] - 2026-12-16

### Thêm
- `canh-loat.js`: phông `tiem`, `mat_tien`; thẻ nơi và giờ `the`; phủ tông `tong` (đêm, hồi tưởng, ấm); mờ phông `can`; bảng nội quy `h_bang`; khung giải thích `h_giai`.
- Hồ sơ kể chuyện: kiểu "luật có lý do", rút cách làm từ video mẫu người dùng gửi.

### Đổi
- "Quy luật kỳ lạ" chibi khổ dọc, kể cả video lẻ, dựng bằng `canh-loat.js` và `lam_loat.py`.

## [1.77.0] - 2026-12-16

Động tác đợt 2.

- Chibi `que`: cử chỉ `hug` (ôm), `giat` (giật); `hold()` nhận hình SVG bất kỳ, đi theo tay. Build lại `chibi.js`.
- `canh-loat.js`: `h_cam_tay`, `h_giat`, `h_om`, `h_duoi`, `h_tay`, hình cầm `V_GIAY`, `V_HOP`.

## [1.76.0] - 2026-12-16

Động tác đợt 1 theo yêu cầu người dùng.

- Chibi: `fall()` (té ngửa rồi dậy), cử chỉ `reach` (với lấy), `throw` (ném); build lại `chibi.js`.
- `canh-loat.js`: `h_nem` (vật bay vòng cung), `lia` (máy lia theo người chạy, nhãn đứng yên).
- `agents/dung-canh.md`: mỗi cảnh một hành động rõ, hành động lớn để dành cho điểm nhấn.
- Chưa làm (đợt 2): ôm, giật, đuổi nhau tự động; vật dính theo tay khi cầm.

## [1.75.0] - 2026-12-16

Người dùng thấy video đứng yên kém thú vị; bản thử 16 giây thêm chuyển động được khen "thú vị hơn".

- `canh-loat.js`: mây và chim tự bay ở cảnh ngoài trời (`tinh:true` để tắt); `h_roi`, `h_dap`, `h_vang`, `h_lac`; `may:[[mốc, zoom, x, y]]` cắt góc máy theo từ; `ve()` có thêm `M("từ")`.
- `khuon-canh.js`: máy quay giữ cả chỗ đứng của vật `data-bay` (vật rơi, văng; `kiem_bo_cuc.py` không xét lúc bay).
- `khuon_canh.py --loat`: kiểm cả mốc trong `may` và `M()`.
- `agents/dung-canh.md`: quy tắc cảnh phải có chuyển động.

## [1.74.0] - 2026-12-16

Rút từ lượt 6 video chibi "quy luật kỳ lạ" ngày 2026-12-16.

- `khuon_canh.py`: tiêu đề (`on_screen`) chỉ hiện 2 giây đầu rồi mờ, cảnh sau cùng tiêu đề không hiện lại; tiêu đề mới hiện lại 2 giây. `--giu-tieu-de` để giữ như cũ. Theo phản hồi người dùng: tiêu đề cố định suốt video gây vướng.
- `scripts/anh_bia.py` (mới): ảnh bìa 9:16 từ khung hình của chính video, chữ trong vùng an toàn, xuất thêm bản cắt 3:4. `package.py` tự dùng `bia_9x16.png` làm `thumbnail_9x16.png`.
- `lam_loat.py render`: bỏ qua clip đã ĐẠT khi `build/portrait` và kiểu nhạc không đổi (máy khởi động lại giữa loạt thì chạy lại đúng lệnh cũ); `--lai` để render lại.

## [1.73.0] - 2026-12-15

Rút từ lượt 6 video chibi "quy luật kỳ lạ" thứ hai trong ngày.

- `assets/boi-canh/canh-loat.js`: thêm thư viện đạo cụ dùng chung tiền tố `h_` (bóng, gối, nồi, ớt, giày, giỏ cam, cổng, mèo, mặt cười và lưới mặt, hàng chữ có chân, loa, vali, biển chỉ đường, khói). Trước đây mỗi lượt phải viết lại các đạo cụ này trong `tools/do-hoa.js`.
- `scripts/lam_loat.py`: mỗi lệnh con chạy trong phiên riêng (`start_new_session`); `render` tự thử lại một lần khi `render.sh` báo `render_cancelled` (lượt này render đầu loạt bị huỷ vì shell gọi lệnh thoát sớm, 4 clip sau vẫn chạy); lệnh mới `goi DU_AN...` viết `credits.md` nếu chưa có rồi chạy `package.py` (trước đây `package.py` không tạo `credits.md` nên gói giao thiếu file này).
- `SKILL.md` mục nhiều clip một lượt và `agents/dung-canh.md`: ghi lại các bài học (chạy nền bằng `setsid nohup`, so sổ video đã làm trước khi chọn tiền đề, kiểm lại vị trí cú lật bằng `timeline.json` thật, `"từ#2"`, giới hạn x của hàng chữ).
- Sửa sau review: `h_hangchu` vẽ đúng khi đi ngược chiều (x0 > x1 hoặc y0 > y1); khung của `h_ot`, `h_giay`, `h_cam`, `h_cong`, `h_meo`, `h_loa`, `h_vali`, `h_bienchi` theo đúng tỉ lệ viewBox (svg dùng `preserveAspectRatio="none"` nên trước đó bị kéo méo, ớt béo ngang 1,6 lần); `h_dam` có màu mặc định; chú thích ghi chữ ký và gốc toạ độ từng hàm. `credits.md` do `goi` viết có dấu, giọng lấy từ `timeline.json` (`voices`), dòng nhạc nền theo việc có `audio/nhac-nen.wav` hay không.
- Đã thử: `setup.sh`, rồi một loạt mẫu 2 cảnh dùng hết đạo cụ `h_` (có hàng chữ đi ngược): `tts.py`, `lam_loat.py dung` (`hyperframes check` qua, `kiem_bo_cuc.py` ĐẠT, ảnh khung hình đúng tỉ lệ), `lam_loat.py render` (`check_output.py` ĐẠT, khoảng 33 giây cho clip 8,9 giây), `lam_loat.py goi` cho `output/` đủ `credits.md`, `metadata.md`, `.srt`, thumbnail, MP4, zip nguồn; `tools/smoke_test.sh` đạt. Nhánh tự thử lại của `render` thử bằng giả lập lỗi `render_cancelled_parent_exited` (chạy lại `render.sh` một lần rồi đi tiếp), chưa tái hiện được lỗi huỷ thật.

## [1.72.0] - 2026-12-15

Sân khấu chibi thêm thị sai nhiều tầng và lắc máy (học cách dựng của clip chibi 2D: nền cắt lớp trượt lệch nhau, máy rung khi va chạm).

- `C.layer(k, over?)`, `C.cam(x, y, zoom?, giây?)`, `C.shake(biên độ?, giây?)` trong `assets/chibi/src/stage.ts`, build lại `chibi.js`. Máy là hàm thuần của thời gian nên tua lùi và render song song vẫn đúng. Không dùng ba hàm này thì đầu ra không đổi (không gắn `transform` nào).
- `C.bench` nay nằm trong lớp `k = 1` để đi theo máy; `C.shade` vẫn đứng yên.
- Lớp tiền cảnh `C.layer(k, true)` nằm trong nhóm riêng trên `C.front` thay vì lồng trong `C.front`: bản nháp đầu của PR làm lớp này dịch hai lần (máy dịch 200 px thì lớp `k = 1,5` dịch 500 px thay vì 300 px).
- `C.cam`, `C.shake` gọi trong `C.at` bắt đầu đúng giây hẹn, không theo bước mô phỏng, nên render nối tiếp và tua thẳng cho cùng `transform`.
- Đã thử bằng trình duyệt (Playwright): hệ số trượt đúng theo `k` cho cả lớp nền và lớp tiền cảnh, render nối tiếp có tua lùi cho cùng `transform` với tua thẳng.
- Chạy trọn video mẫu 2026-12-15 (2 cảnh, 7,75 giây, 1 nhân vật, 3 lớp thị sai, `C.cam` và `C.shake`, hai khổ): `setup.sh`, `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check` 0 lỗi, `render.sh final`, `check_output.py` ĐẠT cả hai khổ. Render 20 giây mỗi khổ (khoảng 2,6 giây cho mỗi giây video), đã ghi vào bảng ở `nhan-vat-chibi.md`. Xem khung hình: máy phóng và trượt, ba lớp lệch nhau. Chưa đo cảnh nhiều nhân vật.
- Sau khi sửa: chạy lại trọn video mẫu 2026-12-15 (2 cảnh, 6,6 giây, 1 nhân vật, lớp nền `k` 0, 0,3, 1 và lớp tiền cảnh `k = 1,4`, `C.cam` và `C.shake`, hai khổ): `setup.sh`, `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check` 0 lỗi, `render.sh final` (20 và 21 giây), `check_output.py` ĐẠT cả hai khổ. Xem khung hình lúc máy đẩy và lúc lắc: bụi cây tiền cảnh nằm trước nhân vật, trượt nhanh hơn hàng rào.

## [1.71.0] - 2026-12-15

Giảm việc làm lại khi làm loạt clip, rút từ một lượt 6 video chibi "quy luật kỳ lạ".

- `scripts/lam_loat.py` (mới): `dung DU_AN...` chạy `khuon_canh.py --loat`, `inject.py --cum-ngan`, `hyperframes check`, `kiem_bo_cuc.py`, chụp khung; `render DU_AN...` render tuần tự, ghép nhạc, chuẩn âm, `check_output.py`. Mỗi dự án in một dòng, chi tiết ở `qa/loat-*.log`.
- `assets/boi-canh/canh-loat.js` (mới) và `khuon_canh.py --loat`: cảnh khai báo với 8 phông nền; báo một lần mọi từ mốc không có trong lời đọc và nhân vật thiếu trong `casting.json` trước khi dựng (trước đây mỗi lỗi chỉ lộ ở `hyperframes check` hay khi chạy).
- `kiem_bo_cuc.py --json`: tự tạo thư mục cha (trước đây dừng vì `FileNotFoundError` khi chưa có `qa/`).
- `package.py`: `du-an-nguon.zip` bỏ tiếng chép trong `build/<khổ>/audio` và nhạc do `nhac_nen.py` tự sáng tác (đều sinh lại được); giữ nhạc người dùng gửi. Video mẫu: 23,8 MB còn 8,8 MB.
- `references/giong-doc.md`: số đo số tiếng cho clip 60 giây.
- Chạy thử trên bản sao 6 dự án: `lam_loat.py dung` đạt cả 6; một video mẫu lồng tiếng lại, dựng 98 giây, render đến `check_output.py` ĐẠT 333 giây (2 nhân); giải nén `du-an-nguon.zip`, `tts.py --kiem` khớp và `hyperframes check` đạt.

## [1.70.3] - 2026-12-14

Sửa hai lỗi của 1.70.0 phát hiện khi soát PR.

- `moc_tu.py --tim "cụm#n"` (và trường `"tu"` của `sfx` trong `tieng_dong.py`, `sfx_kinh_di.py`): khi đã có lần khớp đúng dấu thì chỉ đếm trên các lần đó; thiếu lần thứ n thì báo không thấy. Trước đây rơi sang khớp bỏ dấu và đếm lại, nên `"mát#2"` trong câu "trời mát rồi mất điện" trả về mốc của "mất". Chỉ khi không có lần khớp đúng dấu nào mới khớp bỏ dấu; `moc_tu.find` (hàm `tieng_dong.py` dùng) giờ cũng in `[CANH BAO]` ra stderr lúc đó.
- `tts.py --rut-lang`: ghi giá trị vào đầu `scenes.json` (bỏ giá trị riêng từng cảnh) thay vì chỉ dùng cho lần chạy đó. Trước đây lần chạy sau không có cờ thì lệch vân tay và đọc lại mọi cảnh không rút lặng. Đi cùng `--kiem` thì không ghi file.

## [1.70.2] - 2026-12-14

Rút gọn `SKILL.md` từ khoảng 71 KB xuống khoảng 58 KB để phiên điều phối nạp ít hơn. Không đổi quy tắc, không đổi script.

- Chuyển nguyên văn sang `references/chi-tiet-buoc.md` (mục mới ở cuối file): bảng thể loại đầy đủ, mô tả từng kiểu hình, phân tích clip tham khảo, cách làm file nghe thử giọng, việc riêng theo kiểu hình ở bước 5, phụ đề cụm ngắn và từng từ, `doc_chu.py`, cách render nền, số đo tốc độ render, các tùy chọn hoàn thiện (tiếng bút, giữ tiếng khi đổi hình, chữ ký kênh), danh mục tài liệu tham khảo đầy đủ.
- `SKILL.md` giữ tóm tắt, câu gọi biến thể, lệnh bắt buộc và mọi quy tắc mức "Chặn" (casting, kiểm chứng, khóa kịch bản, không tự đăng, nhãn AI), kèm chỗ trỏ tới mục chi tiết.
- Sửa chỗ trỏ trong `agents/y-tuong.md` (số đo render) và `profiles/ke-chuyen.md` (phụ đề cụm ngắn).

## [1.70.1] - 2026-12-14

Tối ưu zip skill: từ 200/200 file (chạm giới hạn của claude.ai) xuống 189/200, để còn chỗ thêm script về sau. Không đổi cách chạy.

- 9 cảnh mẫu `assets/diorama3d/vi-du/*.js` gộp thành `vi-du/canh-mau.md` (mỗi cảnh một khối giữa hai dòng `~~~`, lệnh `awk` tách ở đầu file, cùng kiểu với `to-manh.md`); tách lại khớp từng byte với file cũ. Cập nhật chỗ trỏ tới trong `canh-3d-ba-kieu.md`, `dien-xuat-3d.md`, `moi-truong.md`, `build_mau.py`.
- 4 giấy phép MIT chỉ dùng để ghi công (`LICENSE-gsap-skills.txt`, `LICENSE-humanizer.txt`, `LICENSE-claude-video.txt`, `LICENSE-lemo-opuscar.txt`) gộp nguyên văn vào `references/GIAY-PHEP-MIT.md` (đã kiểm từng mục khớp văn bản gốc); README, `gsap.md`, `bien-kich.md` trỏ tới file mới. `LICENSE-whisper.txt` và `LICENSE-firered.txt` giữ riêng vì script phát hành chép nguyên file kèm mô hình.
- Sửa chỗ trỏ cũ trong `nhan-vat-chibi.md`: cảnh mẫu `s31-dan-phu.js` nằm trong `canh-3d-ba-kieu.md` từ 1.69.0, không phải `vi-du/`.
- `tools/smoke_test.sh`: tách `canh-mau.md` rồi `node --check` từng cảnh.
- Chạy thử: `smoke_test.sh` đạt; `package_skill.sh` 189/200 file, chỉ có file của skill; dự án 1 cảnh `dio` dùng mẫu `s08-3d.js` tách từ `canh-mau.md`: `tts.py`, `new_project.sh . portrait dio`, `build_mau.py`, `hyperframes check` 0 lỗi, `dung_tung_canh.py render` (29 giây cho 3,6 giây video, 4 nhân), `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT.

## [1.70.0] - 2026-12-14

Rút từ ba gói quy trình người dùng gửi (Claude Duet `quy-trinh-video`, Grok Bot Video TikTok Chibi v2.8, Grok Bot UnboxStudio v2.3): chỉ lấy ý tưởng; không chép tệp, nhân vật, âm thanh hay hình của các gói đó.

- `tts.py`: lời đọc sát, tùy chọn `"rut_lang": 0.3` (đầu `scenes.json`, từng cảnh hoặc `--rut-lang`): cắt khoảng lặng giữa hai cụm dài hơn ngưỡng về đúng ngưỡng (cắt giữa, nối chéo 10 ms), gọn lặng đầu file còn 0,02 giây và cuối còn 0,08 giây; kết hợp `"pause_before": 0` ở cảnh đầu thì giọng vào ngay giây 0. Ngưỡng nằm trong vân tay (chỉ khi bật, nên vân tay cũ không đổi); `timeline.json` ghi `rut_lang` của cảnh. Mặc định tắt.
- `moc_tu.py --tim`: khớp đúng dấu trước ("mát" khác "mất"; gõ thiếu dấu vẫn tìm bằng cách bỏ dấu nhưng in `[CANH BAO]`), cú pháp `"cụm#2"` (lần thứ 2), `"cụm$"` (giây kết thúc cụm), `"cụm +0.3"` (cộng giây), `--canh s03` (chỉ tìm trong một cảnh; trước đây chỉ trả lần xuất hiện đầu trong cả bài, lỗi đã ghi ở 1.68.0), `--bang s03` (mốc từng tiếng). Chạy thường in cảnh báo các tiếng chỉ khác dấu trong cùng cảnh. Hàm `find` giữ cách gọi cũ; `tieng_dong.py` dùng hàm này nên trường `"tu"` của `sfx` cũng khớp đúng dấu và nhận `#2`, `$` (thử trên video mẫu: `"mát#2"` ra 3,23 giây, trùng `--tim`).
- `package.py`: ghi `output/du-an-nguon.zip` (kịch bản, khóa, casting, timeline, mốc từ, giọng từng cảnh, `tools/`, composition từng khổ và từng cảnh kèm thư viện đã chép; bỏ `output/`, `renders/`, `qa/`, `.hyperframes/`, file video và file trên 50 MB; tắt bằng `--khong-nguon`) để sửa video ở cuộc chat sau mà không lồng tiếng và viết lại cảnh. Từ chối giao (`[LOI] CHAN-GIAO`) khi `qa/bo-cuc-*.json` còn mục LỖI; cố ý bỏ qua bằng `--bo-qua-kiem`.
- `SKILL.md`: mục "Chế độ nhanh" (một cổng duyệt gộp kịch bản và casting, tự làm mọi vai trừ kiểm chứng mức cao, lời sát, không render bản xem trước, gom lượt, nhiều clip một lượt) và mục "Sửa video đã giao ở cuộc chat mới"; bước 4 và bước 8 ghi tính năng mới.
- `profiles/kien-thuc.md`: biến thể "Phá lầm tưởng" (khung 5 nhịp 60 đến 70 giây, chữ to giữa video, chốt bằng khung Đúng / Sai; lầm tưởng sức khỏe dùng hồ sơ `suc-khoe`).
- Tài liệu: `references/chi-tiet-buoc.md` (Bước 4, lời đọc sát), `references/giong-doc.md` (tốc độ Hải Đăng 1.05 có rút lặng), `references/phu-de-tieng-dong-bo-cuc.md`, `agents/dung-canh.md`, `references/canh-3d-ba-kieu.md` (cú pháp `--tim` mới), README mục Ghi công. Số file trong zip skill không đổi (không thêm file).
- Đã xét và không làm: script kiểm tĩnh mã cảnh trước render (như `kiem_truoc.py` của Claude Duet), vì đã thử `hyperframes check` bắt được cả `Math.random()`, lỗi cú pháp lẫn gọi hàm không có; khuôn `canh.json` và kho nhân vật PNG tô bóng của Claude Duet (kiểu hình khác dàn đã khóa); kiểm vấp giọng bằng Whisper của UnboxStudio (đã có `nghe_thu.py`, chưa nâng cấp).
- `tools/smoke_test.sh`: thêm phép thử `moc_tu.py --tim` (đúng dấu, `#n`, `$`, `+giây`, `--canh`), `tts.rut_lang` trên tiếng giả, vân tay, `package.py` (nguồn dự án, chặn giao).
- Chạy thử đầu cuối bằng bản trong repo: `setup.sh`, video mẫu 3 cảnh khổ dọc 2D, 13,3 giây, giọng Hải Đăng 1.05, `rut_lang` 0,3, lời tự viết: `tts.py` (mỗi cảnh rút 0,09 đến 0,28 giây, giọng bắt đầu ở 0,02 giây, khoảng lặng dài nhất còn 0,33 giây; chạy lại giữ nguyên 3 cảnh, `--kiem` khớp), `moc_tu.py` (mốc lấy bằng `--tim ... --canh`, cảnh báo "hôi / hơi"), `new_project.sh . portrait`, `inject.py --tung-tu`, `hyperframes check` 0 lỗi (8 cảnh báo `line_unread` của phụ đề từng từ, như trước), `render.sh final` 23 giây, `kiem_bo_cuc.py` ĐẠT, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT (-14,1 LUFS, đỉnh thật -1,5 dBTP, 0 đoạn đen, 0 đoạn tĩnh), `package.py` (du-an-nguon.zip 42 file, 3,1 MB; thêm một mục LỖI giả vào `qa/bo-cuc-portrait.json` thì bị chặn, thoát 1). Giải nén `du-an-nguon.zip` sang thư mục khác: `tts.py --kiem` khớp 3 cảnh, `hyperframes check` 0 lỗi. Render 2D 23 giây cho 13,3 giây video (khoảng 1,7 giây máy cho 1 giây video, máy 4 nhân, một lần đo; tài liệu ghi 1,3 đo trên 2 nhân với video khác; thay đổi lần này không chạm phần render nên không sửa số trong tài liệu). Chưa ai nghe lại âm thanh; chưa thử `rut_lang` với chibi, khổ ngang hay dựng từng cảnh.

## [1.69.0] - 2026-12-10

Bổ sung tạo hình nhân vật và đồ dùng theo clip tham khảo của 1.68.0 (xe chở rác, người que viền đen trong thế giới 3D).

- Chibi (`assets/chibi/src/rig.ts`): áo `top: "uniform"` (cổ áo, hai hàng nút vàng, hai túi ngực, thắt lưng khóa vàng), tóc `hair: "curly"` (khối xoăn phồng), `extras: "mustache"` (ria theo `hairColor`), `extras: "browdam"` (mày dày gấp đôi), `extras: "vestlime"` (áo phản quang xanh chanh, cả tay áo). `vest` cũ vẫn màu cam. Build lại `chibi.js`; `lineart.js` không đổi (các nét mới chưa có bản line-art).
- `assets/chibi/src/dan-phu.ts` (mới): 4 nhân vật phụ ngoài dàn khóa (`tai-xe-moi`, `tai-xe-gia`, `nhan-vien-vang`, `ong-chu-ria`); `C.add("<id>")` tìm dàn phụ trước rồi mới tới dàn khóa. `roster.ts` và `LOOKS` không đổi.
- `pho.js`: `bangBanDo`, `dongHo` (số 3 chữ số kèm đồng hồ kim), `duoiXe` (tấm sọc đỏ trắng, bậc, tay vịn), `tayGap` (gắp, nâng, lật thùng), `hopThu`, `hangRao`, `cotDen`; `xeTai` trả thêm `dai`. Hai cảnh mẫu (`s31-dan-phu.js`, `s32-dao-cu.js`) nằm làm khối mã trong `references/canh-3d-ba-kieu.md` để zip không vượt 200 file.
- Tài liệu: `nhan-vat-chibi.md` (mục nhân vật phụ), `canh-3d-ba-kieu.md` (mục "Hoạt hình người que 2D sống trong thế giới 3D" gồm đạo cụ 3D và hai cảnh mẫu), `SKILL.md`.
- Chạy thử: video 2 cảnh (xếp 4 nhân vật phụ một hàng, xe nhìn từ đuôi có đủ đạo cụ), `new_project.sh`, `tts.py`, `build_mau.py`, `snap.sh` (xem khung bằng mắt), `kiem_bo_cuc.py` ĐẠT, `hyperframes check` 0 lỗi, `dung_tung_canh.py render` (29 và 39 giây), `ghep_tung_canh.py`, `tieng_dong.py`, `nhac_nen.py --chi-hieu-ung`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, đỉnh thật -1,5 dBTP, 0 đoạn đen). `build_chibi.sh --check` và `build_lineart.sh --check` khớp. Chưa ai nghe lại âm thanh.
- Chưa làm: đầu hạt đậu thân khối đúng như clip, bản line-art cho các nét mới, tay gắp có khớp khuỷu, rác rơi khi đổ, vẽ tuyến thật trên bảng bản đồ.

## [1.68.0] - 2026-12-10

Phân tích một clip TikTok người dùng gửi qua Google Drive (truyện hư cấu cuộc đua giữa hai đội xe chở rác, 78,7 giây, khổ dọc): người que 2D sống trong thế giới 3D, máy bay gần như liên tục, ít cắt, bộ đếm và số bật lên theo lời, không nhạc nền. Chỉ học cách làm; không lấy nhân vật, tình tiết, câu chữ, tên kênh hay logo.

- `chibi_kit.js`: `K.ghim(() => nv, diem, {cao, huong})` và `K.ghimChay(t, camera)` ghim chân chibi vào điểm 3D (Object3D, mảng, hàm của `t`), đặt vị trí và cỡ theo phép chiếu của máy mỗi khung, ẩn khi điểm ra sau máy; `K.tienCanh(st, [nhóm])` vẽ lại các vật 3D đã chọn lên một canvas trong suốt nằm trên lớp chibi để vật che nhân vật (taplô, vô lăng, vách cabin).
- `pho.js` (mới): khu phố ngoại ô (đường hai làn vạch vàng đôi, vỉa hè, nhà, cây), xe tải có cabin để trống kính và ghế lái (`cho`, `truoc`, `vach`, `chay`, `tayMay`), thùng rác có bánh, ô tô, cây tán tròn.
- `nhan_vang.js`: `L.soNhay` (số vàng viền tối bật lên), `L.boDem` (bộ đếm 3 chữ số nhảy từng nấc theo mốc), `L.dauHieu` (dấu "?" vàng, "!" đỏ lắc nhẹ); bám vật 3D hoặc điểm màn hình (hàm trả `[x, y]`, dùng để bám chibi). Vật 3D truyền vào `gan` nay được cập nhật ma trận trước khi chiếu (trước đây vật vừa dời chỗ trong khung bị chiếu theo vị trí khung trước).
- Chibi: thêm nét mặt `smug` (nửa mí, liếc, nhếch mép), `angry` (mày chau, mếu), `sad` (mắt sụp, mày lo, mếu); `EXPRS` của `tinh-cach.ts` thêm ba tên. Build lại `chibi.js` và `lineart.js`.
- `build_mau.py`: `on_screen.title` rỗng thì ẩn khung tiêu đề cảnh.
- Tài liệu: `references/canh-3d-ba-kieu.md` mục "Hoạt hình người que 2D sống trong thế giới 3D" (bản phân tích clip và cách dựng), biến thể "cuộc đua có số đếm" trong `profiles/ke-chuyen.md`, cập nhật danh sách nét mặt (`nhan-vat-chibi.md`, `tinh-cach/README.md`, `chuyen-lang-nhieu-tap.md`), danh mục thư viện trong `canh-3d-ba-kieu.md`, `SKILL.md`.
- Chạy thử đầu cuối bằng chính bản trong repo: `setup.sh`, video mẫu 3 cảnh `chibi` trên nền 3D, 13,5 giây, khổ dọc, giọng Thanh Bình 1.08, lời tự viết: `new_project.sh . portrait dio`, `tts.py`, `moc_tu.py --tim`, `build_mau.py`, `snap.sh` (xem khung: người lái ngồi sau taplô và vô lăng, bộ đếm 097 lên 099 bám nóc xe, dấu "?" và "!", số 1 2 3, nét mặt `smug`, `angry`, `sad` đúng), `kiem_bo_cuc.py` 3 cảnh ĐẠT, `hyperframes check` 0 lỗi mỗi cảnh (cảnh báo hiệu năng WebGL và canvas chạm mép như cảnh 3D cũ), `dung_tung_canh.py render`, `ghep_tung_canh.py`, `tieng_dong.py`, `nhac_nen.py --chi-hieu-ung`, `chuan_am.sh`, `inject.py --tung-tu --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, đỉnh thật -1,6 dBTP, 0 đoạn đen, 0 đoạn tĩnh). Render một lần đo, 4 nhân: cảnh có `K.tienCanh` 59 giây cho 4,4 giây video và 67 giây cho 5,3 giây; cảnh không có 37 giây cho 3,8 giây (khoảng 13 so với 10 giây máy cho 1 giây video; chưa lặp lại).
- Lỗi gặp khi thử, đã sửa trước khi ghi: ghim nhận thẳng biến nhân vật thì lỗi vì sân khấu chibi chỉ dựng nhân vật ở lần render đầu và dựng lại khi tua lùi (nay nhận hàm); vật vừa dời chỗ bị chiếu theo ma trận cũ (nay cập nhật ma trận trước khi chiếu); máy nhìn từ sau thì người lái bị vẽ đè vách cabin (thêm nhóm `vach`, ghi vào tài liệu). Cảnh mẫu số 3 lần đầu bị `kiem_bo_cuc.py` báo cắt người và số ở mép, đã chỉnh máy.
- Chạy thử lần 2 bằng video 8 cảnh, 35,8 giây, lời tự viết (người giao bánh thi giao 100 thùng; không dùng truyện của clip): hai chibi trong hai xe cùng lúc (`K.tienCanh` với hai nhóm `truoc`), ba chibi đứng cùng khung với số 1 2 3 bám đầu từng người, nhãn bám thùng, bộ đếm hai đoạn, nhân vật đi bộ dọc vỉa hè và ba người đi xa dần. Mã 8 cảnh sinh từ một script (`tools/gen.py` của dự án) đọc mốc từ trong `moc-tu.json`. `kiem_bo_cuc.py` 8 cảnh ĐẠT (cảnh 8 có 2 cảnh báo), `hyperframes check` 0 lỗi, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, đỉnh thật -1,6 dBTP, 0 đoạn đen, 0 đoạn tĩnh, 20 dòng SRT). Render mỗi cảnh 31 đến 55 giây cho 3,9 đến 4,9 giây video, tổng khoảng 5 phút 26 giây máy cho 35,8 giây video (một lần đo). Lỗi tự gặp: `moc-tu.json` ghi mốc tuyệt đối, cộng thêm `start` của cảnh làm số hiện lệch; `moc_tu.py --tim` chỉ trả lần xuất hiện đầu tiên trong cả bài nên lời lặp ở cảnh sau bị lấy nhầm cảnh trước, script sinh nên đọc `moc-tu.json`. Máy đặt ngang vỉa hè bị nhà và cây che; máy nhìn từ giữa đường bị xe đối thủ che: đặt xe đối thủ xa hơn phía trước người đi bộ. Hạn chế thấy khi xem: ở cảnh 7 lời nói xe đối thủ kẹt cứng nhưng xe đó nằm ngoài khung; chưa ai nghe lại âm thanh.
- Chưa làm: tay máy gắp và đổ thùng, đường đông xe tự chạy, bãi xe có mái, kiểu nhân vật đầu hạt đậu thân khối; người ghim chưa đi bộ khớp bước. Chưa ai nghe lại âm thanh; chưa thử khổ ngang (kiểu `dio` chỉ có khổ dọc).

## [1.67.0] - 2026-12-10

Rút từ video "Vì sao bầu trời xanh" (60 giây dự kiến, ra 54 giây, khổ dọc, 11 cảnh: 4 `chibi` và 7 `ve-net`, giọng Hải Đăng, dựng từng cảnh). Bản đầu có 7 cảnh `ve-net` chỉ có nét viền và mảng nhạt; người dùng yêu cầu hình có khối và thêm chuyển động; bản làm lại (khối bằng chuyển sắc, hạt ánh sáng chạy, vật nảy, phồng, quay) được người dùng chấm 7/10 cho 7 cảnh đó.

- `dung_tung_canh.py tach`: tự tạo `canh/<id>/voiceover.wav` từ lời đọc của cảnh (numpy và soundfile, không cần ffmpeg). Trước đây cảnh có `speech.js` (chibi, line-art, 3D) thiếu file này thì `inject.py` báo lỗi mở file và script dự án phải tự làm bước này. `tools/smoke_test.sh` kiểm thêm độ dài và tần số mẫu của file.
- `references/ve-net.md`: mục "Khối bằng chuyển sắc tĩnh và hạt ánh sáng chạy" (hàm `grad`, `orb`, `flow`, các chuyển động đã chạy, hạt chỉ chạy sau khi mũi tên vẽ xong).
- `references/dung-tung-canh.md`: mục "Trộn `chibi` và `ve-net` trong một video" (hai thư mục gốc, bố cục chibi khổ dọc `y` 1650 để phụ đề không che mặt); cập nhật danh sách việc của `tach`.
- Đã kiểm: `tools/smoke_test.sh` đạt; `tach` chạy lại trên dự án thật sau khi xóa `voiceover.wav` của một cảnh chibi và một cảnh ve-net (tạo lại đúng độ dài lời cộng `start`, `inject.py` chạy qua); cả video 11 cảnh đã render, ghép, nhạc nền, chuẩn âm, `check_output.py` ĐẠT trên dự án thật bằng bản cài sẵn của skill (phiên bản cũ của `dung_tung_canh.py`, chưa render lại bằng bản sửa).
- Chưa làm: nghe tiếng bút và giọng bằng tai; khổ ngang; cảnh `ve-net` trên 6 giây có khối; nguyên nhân người dùng chấm 7/10 chưa được hỏi rõ.

## [1.66.0] - 2026-12-10

Rút từ một video "quy luật kỳ lạ" khổ dọc 58,4 giây (16 cảnh `chibi` và `ve-net`, giọng Hải Đăng) dựng ngoài repo qua 5 bản theo góp ý của người dùng.

- `chibi_kit.js`: `K.gdef` (chuyển sắc có `stop-opacity`), `K.tiaSang` (chùm sáng 3 lớp mềm, hạt bụi), `K.choa` (chớp 4 cánh có quầng), `K.vetSang` (vệt sáng elip), `K.denLong` (đèn lồng có quầng). `venet_kit.js`: `gdef`, `rays` (tia mặt trời), `tiaVe` (chùm sáng), `sao4` (chớp 4 cánh). Thay hình trụ cộng sáng và mũi tên cam bị chê thô ở bản đầu; không đổi hàm cũ.
- `venet.js`: `V.scene(id, { hand: "but" })` chỉ còn cây bút SVG (thân chuyển sắc, đoạn cầm có ren, khuyên kim loại, nắp có kẹp, ngòi mực, bóng đổ), nghiêng theo vị trí ngang, nhấc lên giữa hai nét, rời khung khi hết nét; giá trị `hand` lạ (ví dụ `"bút"` có dấu) dùng bàn tay và báo ở `warnings`; mặc định `hand: true` không đổi (đã chụp lại thấy bàn tay 3D như cũ). `venet_kit.js`: `K.run(V, DUR, { but: true })` cho cảnh `dio`. Trong video mẫu 2 cảnh, cảnh `ve-net` dùng `hand: "but"`: khung chụp và khung từ video render đều thấy bút bám đầu nét; `ve_net_kiem_tra.sh` chạy được.
- `references/canh-3d-ba-kieu.md`: mục "Ánh sáng SVG" (cách gọi) và mục "Bài học từ video Bóng dài" (5 bản theo góp ý): không trộn người 3D với chibi; bỏ kiểu 3D có bàn tay và cảnh 3D thuần đạo cụ, thay bằng chibi trên nền 3D; trang phục khóa không hợp vai thì khai báo `Spec` riêng của video (không sửa `roster.ts`); `toMau` ở mốc 0 vẫn tốn thời gian bút; xếp nhân vật một hàng không chồng nhau; cách bắt lỗi cảnh trống bằng `pageerror`.
- `references/ve-net.md`: ghi `hand: false` bỏ cả bút. `profiles/ke-chuyen.md`: cách cài ngoại lệ của luật ở nhịp 2 cho cú lật nhịp 6.
- Chạy video mẫu 2 cảnh (`chibi` có đủ 5 hàm ánh sáng, `ve-net` có `rays`, `tiaVe`, `sao4` và `hand: "but"`) bằng chính bản trong repo (không dùng bản cài sẵn): `new_project.sh . portrait dio`, `tts.py`, `build_mau.py`, `hyperframes check` (0 lỗi lint và runtime; mục Contrast còn báo 1 đến 2 chỗ chữ phụ đề dưới 3:1 trên nền sáng, lần chạy trước khi có hàm mới cũng báo chỗ tương tự nên không do thay đổi này, chưa sửa), `snap.sh` (xem khung: chùm sáng, chớp, đèn lồng, tia mặt trời đúng), `dung_tung_canh.py render`, `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `inject.py --cum-ngan --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,2 LUFS, đỉnh thật -1,3 dBTP, 0 đoạn đen). Không đo lại thời gian render. `setup.sh` không chạy lại (không đổi). Chưa ai nghe lại âm thanh; video "Bóng dài" chưa được xem trọn bằng mắt.
- Sửa sau rà soát: vạch ren đoạn cầm bút chìa ra ngoài thân khoảng 2,6 đơn vị mỗi bên, nay nằm trong thân; `hand` lạ báo ở `warnings`; sửa chữ "hằng ren" trong `ve-net.md`. Chạy video mẫu `ve-net` thuần 8,2 giây khổ dọc (cảnh 1 `hand: "but"`, cảnh 2 bàn tay mặc định): `setup.sh`, `new_project.sh . portrait venet`, `tts.py`, `inject.py`, `ve_net_kiem_tra.sh` (thử thêm `hand: "bút"` thấy cảnh báo), `render.sh final` 25 giây, `hyperframes check` 0 lỗi, `check_output.py` ĐẠT; xem khung hình thấy bút và bàn tay đúng, vạch ren nằm trong thân. Chưa ai nghe lại âm thanh.
- Chưa làm: kiểu `ve-tay` (`vetay.js`) chưa có chế độ chỉ bút; chưa thử khổ ngang cho `hand: "but"`.

## [1.65.0] - 2026-12-10

Phân tích thêm ba clip TikTok người dùng gửi qua Google Drive: hai tập "quy luật kỳ lạ" đặt ở làng (182,7 giây mỗi tập, cùng kênh với clip của 1.64.0, lần này khổ dọc gốc) và một truyện ngụ ngôn 59 giây khác kênh. Chỉ học cách làm; không lấy luật, nhân vật, câu chữ, tên kênh hay logo.

- `phan_tich_clip.py --may`: phân loại chuyển động máy từng cảnh bằng OpenCV (điểm góc, Lucas-Kanade, affine giữ tỉ lệ trên khung thu nhỏ 180 điểm ảnh): đẩy vào, kéo lùi, lia ngang, lia dọc, đứng; thêm cột "May" vào bảng cảnh và dòng tổng kết có tốc độ trung vị. Đã xem tận mắt 6 cảnh mẫu, đều đúng loại. Giới hạn: máy bay theo phối cảnh bị xếp thành lia dọc. Bảng cảnh dựng lại một chỗ, cột lời nói giữ nguyên.
- `chibi_kit.js`: `K.giot(() => nv, {kieu: "nuoc-mat" | "mo-hoi", t0, t1, ben})` vẽ nước mắt hay mồ hôi bám vào mặt chibi trên nền 3D (lấy ma trận của má hồng trong `chibi.js`, nên đúng khi cúi, đi, tóc bím). Tham số đầu là hàm vì `K.stage` chỉ chạy setup ở lần render đầu; bản thử đầu truyền thẳng nhân vật nên hiệu ứng không hiện, bản dựa theo khung bao bị lệch khi tóc bím: cả hai đã sửa.
- `references/chuyen-lang-nhieu-tap.md`: mục mới "Hai clip dọc cùng kênh" gồm số cảnh, máy (khoảng 60 đến 70% cảnh đẩy vào chậm, trung vị khoảng 10% cỡ hình mỗi giây), lời, âm lượng, tạo hình, biểu cảm, chuyển động, hiệu ứng, chữ trong bối cảnh, phụ đề (chân chữ khoảng 65% khung, 2 đến 4 tiếng mỗi cụm), âm thanh (nền liên tục, tiếng động ngắn; chưa ai nghe); lưu ý Whisper bỏ sót 11,6 giây lời ở một tập; clip ngụ ngôn máy bay liền 54,9 giây. Thêm cách dùng `K.giot`, máy đẩy vào, `--cum-y 0.65`; thêm giới hạn biểu cảm chibi còn thiếu.
- `profiles/ke-chuyen.md`: mục "Đặt ở làng, người kể là đứa trẻ" trong biến thể "quy luật kỳ lạ". `SKILL.md`: ghi `--may`, cập nhật danh mục tài liệu.
- Chạy lại trọn video mẫu 2 cảnh `chibi` trên nền 3D (cảnh 2 có nước mắt và mồ hôi, đầu nhân vật dời xuống dưới dải phụ đề): `build_mau.py`, `hyperframes check` đạt, render cảnh 2 (29 giây cho 3,2 giây video), `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `inject.py --cum-ngan --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, 0 đoạn hình đen); xem khung của bản cuối có nước mắt dưới mắt và mồ hôi ở thái dương. `phan_tich_clip.py --may` chạy trên 3 clip mới và clip có viền của 1.64.0. Chưa ai nghe lại âm thanh.
- Chưa làm: biểu cảm chibi nửa mí, mắt cong buồn, hóa già ngay trên hình; bong bóng suy nghĩ chứa hình; vệt chuyển động hình cung; bàn tay găng cận cỡ lớn; máy bay liền dọc đường.

## [1.64.0] - 2026-12-10

Biến thể "chuyện làng nhiều tập" cho hồ sơ `ke-chuyen`, dựng theo bản phân tích một clip TikTok người dùng gửi (truyện hư cấu nhiều tập, 200,5 giây). Chỉ học cách làm; không dùng nhân vật, tình tiết, câu chữ, tên kênh hay logo của clip.

- `phan_tich_clip.py`: tự phát hiện viền đen (hình ngang đặt giữa khung dọc) bằng tỉ lệ điểm sáng từng hàng, từng cột trên 60 khung xám, rồi cắt viền trước khi tìm cảnh và chụp khung; `--khong-cat-vien` để tắt. Không dùng `cropdetect` vì logo nền tảng chèn trong viền làm nó tính cả viền (574x510 thay vì 574x322). Trên clip trên: trước khi sửa chỉ bắt 2 cảnh, sau khi sửa 93 cảnh (trung vị 1,9 giây). Bỏ cú cắt trùng cách nhau dưới 0,2 giây. Thêm dòng âm lượng: LUFS tích hợp và đỉnh thật (`ebur128`), cảnh báo khi đỉnh vượt 0. Đã thử: clip có viền (bắt đúng 574x322 tại y=351), clip tổng hợp 1080x1920 không viền (không cắt), clip 4:3 có viền hai bên trong khung 1280x720 (bắt đúng 960x720 tại x=160).
- `chibi_kit.js`: `K.stage(setup, {sticker})` bật viền trắng kiểu sticker cho chibi trên nền 3D; mặc định 0 nên cảnh cũ không đổi.
- `references/chuyen-lang-nhieu-tap.md` (mới): số đo clip (-4,4 LUFS, đỉnh +2,6 dBTP, hình thật chỉ 31% khung, khoảng 3,7 tiếng mỗi giây), tạo hình (chibi dán trên nền 3D, đám đông, chữ môtip, số đếm, hồi tưởng tông nâu), cách viết lời (ba môtip lặp lại đổi nghĩa, câu chê lật nghĩa, bí mật hai người, cử chỉ thay lời), dàn ý theo phần trăm, cách làm với thư viện studio, giới hạn.
- `profiles/ke-chuyen.md`: biến thể "chuyện làng nhiều tập" (mặc định riêng, khung kể, bảng kiểm 7 điểm). `SKILL.md`: thêm vào bảng hồ sơ, danh mục tài liệu, ghi chú cắt viền ở bước học clip tham khảo. `references/canh-3d-ba-kieu.md`: tham số `sticker`.
- Chạy trọn video mẫu 2 cảnh `chibi` trên nền `harbor` với `sticker: 9`, 7,0 giây khổ dọc: `new_project.sh . portrait dio`, `tts.py`, `moc_tu.py`, `build_mau.py`, `hyperframes check` hai cảnh đạt, `dung_tung_canh.py render` (55 giây, khoảng 7,9 giây máy cho 1 giây video, một lần đo), `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `inject.py --cum-ngan --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, 0 đoạn hình đen). Zip skill 199 file. Chưa ai nghe lại âm thanh.
- Chưa làm: máy kéo lùi theo mốc từ, chuyển cảnh sương, pass tông nâu hồi tưởng cho `dio`, số đếm bám vật 3D, đo cảnh đám đông khoảng 30 chibi.

## [1.63.1] - 2026-12-10

- `con_vat.js`: thêm `meo` (cùng bộ xương với chó, bảng kích thước `ESP` riêng từng loài, tư thế `TU_THE_MEO` thêm `vuon`, mắt xanh lục chớp cả nhóm, râu, đuôi khoang vằn). `cho` giữ nguyên số đo ban đầu, đã chụp lại thấy không đổi.
- `canh_cho.js`: tuỳ chọn `con: "meo"` (không xích).
- Mẫu `vi-du/to-manh/` gộp thành một file `vi-du/to-manh.md` (lệnh tách `awk` ở đầu file) để zip skill còn 198 file, dưới giới hạn 200 của claude.ai (bản 9 file làm CI `check` đỏ với 206 file); `smoke_test.sh` tách bằng đúng lệnh đó rồi kiểm cú pháp 8 cảnh. Thêm cảnh `s08` có mèo (kịch bản 8 cảnh). Chạy lại trọn video mẫu 8 cảnh với chó và mèo.
- Đã chạy: trọn video mẫu 8 cảnh, 33,0 giây khổ dọc (cả 8 cảnh render lại sau khi sửa `con_vat.js`, 3 phút 42 giây), `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, 0 đoạn hình đen), `hyperframes check` trên `s08` đạt. Chưa ai nghe lại âm thanh. Giới hạn: thân mèo là một ống cứng nên chưa có lưng cong hay tư thế liếm.

## [1.63.0] - 2026-12-10

Kiểu cảnh `to-manh` cho `dio`: 3D hoạt hình tô mảng có con vật bốn chân, mặt trời đổi theo giờ và nhãn vàng chỉ vật, dựng theo bản phân tích một clip TikTok tham khảo người dùng gửi (mẹo chăm chó bị xích ngày nắng, 70,3 giây). Chỉ học cách làm; không dùng con chó, cái sân, câu chữ, tên kênh hay logo của clip.

- `assets/diorama3d/`: thêm `to_manh.js` (stage tô mảng, `MeshToonMaterial`, viền), `con_vat.js` (chó có xương, chân IK, thở hổn hển, đi, xích), `san_nha.js` (sân, cột, cửa, lưới che nắng, chén), `anh_nang.js` (mặt trời theo giờ và đồng hồ), `nhan_vang.js` (nhãn chỉ vật, thước đo, vòng tầm với, dấu X, con dấu SAI, hàng bàn chân, nét gió), `canh_cho.js` (dựng thế giới một lần cho mọi cảnh). Mẫu chạy được (kịch bản 7 cảnh không có số liệu y khoa và `s01.js` đến `s07.js`; từ 1.63.1 gộp vào `vi-du/to-manh.md`).
- `build_mau.py`: nhận `"kieu": "to-manh"` (hoặc `tomanh`): một renderer, không bàn tay, không khung tiêu đề. Cảnh kiểu cũ (`3d`, `chibi`, `ve-net`) không đổi.
- `references/mot-boi-canh-mot-ngay.md` (mới): số đo clip tham khảo (16 cảnh, khoảng 4,1 giây mỗi cảnh, khoảng 3,4 tiếng mỗi giây, -17,6 LUFS), tạo hình, lớp chữ, dàn ý theo giây, cách viết lời, bảng thư viện, giới hạn. Số liệu của clip chưa kiểm chứng.
- `references/canh-3d-ba-kieu.md`, `SKILL.md`: thêm kiểu `to-manh` và trỏ tới tài liệu mới.
- Chạy trọn video mẫu 7 cảnh, 29,3 giây khổ dọc: `new_project.sh . portrait dio`, `tts.py`, `moc_tu.py`, `build_mau.py`, `dung_tung_canh.py render`, `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `inject.py --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, 0 đoạn hình đen). Render 7 cảnh: 197 giây ở lần đo thứ hai, 312 giây ở lần đo đầu (xem `references/mot-boi-canh-mot-ngay.md`). Chưa ai nghe lại âm thanh.
- Chưa làm: con vật khác chó, tư thế trùm khăn hay hất chân, tia nước từ vòi nối với `to_manh.js`, khổ ngang cho `dio`, thử với `hyperframes` khác 0.9.38.

## [1.62.3] - 2026-12-10

Đợt 2 nâng công cụ: `onnxruntime` 1.29.0 lên 1.32.0 và `opencv-python-headless` 5.0.0.93 lên 5.1.0.95. Không nâng `hyperframes`.

- `hyperframes` giữ 0.9.38. Bản 0.10.29 (mới nhất) và mọi bản từ 0.9.41 trở đi chụp khung chậm gấp khoảng 1,9 lần trên cảnh 3D trong môi trường không GPU (cùng cảnh 4,7 giây: 31 giây với 0.9.38 đến 0.9.40, 57 đến 61 giây với 0.9.41 và các bản sau). Số đo đầy đủ ở `references/moi-truong.md`. Cờ và biến môi trường mà script đang dùng vẫn còn ở 0.10.29.
- `onnxruntime` 1.32.0: `tts.py` vẫn nạp mô hình VieNeu (bản vá thư mục mô hình vẫn cần: dựng lại bố cục symlink kiểu bộ nhớ đệm HuggingFace thì 1.32.0 vẫn báo "External data path escapes model directory" như 1.29.0, còn nạp từ thư mục thường thì được), đọc 6 cảnh, `tts.py --kiem` báo tiếng khớp kịch bản; độ dài từng cảnh lệch giữa hai lần chạy cùng 1.32.0 cỡ 0,3 giây nên lệch so với 1.29.0 là nhiễu của mô hình, không phải do bản nâng; `chu_tren_hinh.py` (rapidocr) cho kết quả như trước.
- `opencv` 5.1.0.95: so với 5.0.0.93 trên cùng đầu vào: `lam_mo_tay.py`, `lam_mo_vung_trang.py`, `bi_nhac.py` (khung mẫu, đường bi, video 7,6 giây) và `phan_tich_clip.py` cho đầu ra giống từng byte hoặc SSIM 1,0; `kiem_khung_lam_mo.py` chỉ khác ở chữ đường dẫn in trên ảnh. Phép thử `lam_mo_vung_trang.py` yếu: clip tổng hợp không có phiếu thật nên không làm mờ khung nào ở cả hai bản. `.github/workflows/package.yml` ghim opencv 5.1.0.95 cho khớp.
- Chạy trọn video `dio` 6 cảnh, 23,3 giây trên hyperframes 0.9.38 với giọng đọc mới của onnxruntime 1.32.0: `tts.py`, `new_project.sh . portrait dio`, `build_mau.py`, render 6 cảnh (174 giây, khoảng 7,5 giây máy cho 1 giây video, một lần đo; lần trước 158 giây cho 22,5 giây, khoảng 7), `ghep_tung_canh.py`, `tieng_but.py`, `nhac_nen.py`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS). Chưa ai nghe lại âm thanh.
- Thử thêm ba script với opencv 5.1.0.95 so với 5.0.0.93, cùng đầu vào tổng hợp (không phải dữ liệu thật): `lam_mo_phieu_chat.py` (clip dọc 6 giây có phiếu trắng, tem đỏ, tay; làm mờ 150 khung, mọi khung khác clip gốc, đầu ra giống từng byte); `ve_theo_net.py` (hai cảnh `"net": "tranh"` và `"net": "anh"` có GrabCut, hai khổ: `net.js`, ảnh xem trước và ảnh phác giống từng byte); `phan_tich_dau_vao.py` (mọi file giống từng byte trừ `bang-01.png`: 530 trên 345600 điểm ảnh khác ở chữ ghi giây, lệch tối đa 45 trên thang 255, do viền khử răng cưa của `cv2.putText`, nhìn mắt thường không thấy).
- Chưa làm: nâng `hyperframes` (chờ tìm nguyên nhân chậm). Ba script trên chưa thử với phiếu giao hàng hay ảnh chụp thật.

## [1.62.2] - 2026-12-10

- Chạy trọn một video kiểu `dio` khổ dọc trên nền three 0.187.0, gsap 3.15.1, font 5.3.1: 6 cảnh, 22,5 giây, giọng VieNeu thật (`tts.py`), cảnh mẫu 3D có diễn xuất (`vi-du/s08-3d`, `s22-dien-xuat`), Giáng sinh (`s30`), mặt vẽ và đổi chất liệu (`s24`), chibi (`s06-chibi`), vẽ nét (`s15-venet`). Các bước: `new_project.sh . portrait dio`, `build_mau.py`, `hyperframes lint` 0 lỗi, `dung_tung_canh.py render` cả 6 cảnh (158 giây, khoảng 7 giây máy cho 1 giây video, một lần đo), `ghep_tung_canh.py`, `tieng_but.py`, `nhac_nen.py`, `chuan_am.sh`, `inject.py --srt-only`, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS, 0 đoạn hình đen). Xem ảnh khung từng cảnh: bố cục, chữ, phụ đề đúng. Chưa ai nghe lại âm thanh.
- `references/canh-3d-ba-kieu.md`: ghi chú `vi-du/s15-venet.js` ghi cứng id cảnh `s15` và `T.s15`; đặt vào cảnh khác phải đổi cả hai, nếu không `ghep_tung_canh.py` dừng với `TypeError` vì báo cáo nét vẽ không có mốc thời gian.
- Chưa làm: chưa thử `phim.js` trong video có giọng; kiểu `3d` (Quaternius) nhiều nhân vật; nghe âm thanh.

## [1.62.1] - 2026-12-10

Nâng các bản vá an toàn, so số phiên bản với npm và PyPI ngày 2026-12-10 (chưa đọc changelog của từng gói).

- `scripts/setup.sh`: `gsap` 3.15.0 lên 3.15.1, `@fontsource/be-vietnam-pro` 5.3.0 lên 5.3.1, `ctranslate2` 4.9.0 lên 4.9.2, `sherpa-onnx` 2.0.2 lên 2.0.4, `rapidocr` 3.10.0 lên 3.10.1. Không đổi: `hyperframes`, `onnxruntime` (vẫn 1.29.0, `setup.sh --dich` không kéo nó lên), `opencv`, `av` (19.0.2 làm `faster_whisper.decode_audio` lỗi), các gói còn lại.
- `references/gsap.md`: kiểm lại trong `dist/gsap.js` 3.15.1: `Math.random()` vẫn nằm ở stagger `from: "random"` (dòng 655) và `gsap.utils.random` (dòng 798); `SplitText.js`, `MotionPathPlugin.js` và các plugin còn lại vẫn có trong gói. `references/moi-truong.md`, `references/che-do-dich.md`, README: sửa số phiên bản.
- Thử: `setup.sh --dich` đạt; video 2D mẫu khổ dọc 1 cảnh có giọng VieNeu thật (`tts.py`, `new_project.sh`, `inject.py`, `hyperframes check` đạt, `render.sh final` 11 giây, `check_output.py` ĐẠT); chế độ dịch: `chep_loi_goc.py --ban small` (ctranslate2) chép đúng câu tiếng Việt, `chu_tren_hinh.py` (rapidocr) đọc đúng dòng "PORK PANINI 25000" trên khung hình.
- Giới hạn của lần thử: `chep_loi_firered.py` từ chối tiếng Việt (chỉ zh, en) và môi trường không có giọng đọc tiếng Anh hay tiếng Trung. Để thử `sherpa-onnx` 2.0.4, sửa tạm bản sao `chep-goc.json` thành `en`: mô hình nạp và giải mã chạy xong (52 giây, đầu ra vô nghĩa vì âm thanh là tiếng Việt), chưa kiểm độ chính xác trên tiếng Anh hay tiếng Trung thật. Chưa thử `--lid`, `--ban large-v3`, chế độ video có sẵn, tiếng Trung.

## [1.62.0] - 2026-12-10

- `scripts/setup.sh`: nâng `three` từ 0.184.0 lên 0.187.0 (bản mới nhất trên npm lúc kiểm, 2026-12-10).
- Bản 0.187.0 không còn `build/three.module.min.js` và `build/three.core.min.js` (chỉ còn `three.module.js`, `three.core.js`, không rút gọn). `scripts/new_project.sh` (kiểu `3d` và `dio`), `assets/diorama3d/build_mau.py` và hai template `portrait-3d.html`, `landscape-3d.html` đổi sang tên không `.min`. Dự án tạo trước bản này vẫn có file `.min` trong `build/`; dựng lại cảnh `dio` bằng `build_mau.py` mới thì phải chạy lại `new_project.sh` để chép `three.module.js` và `three.core.js`.
- Thử (không GPU): dự án `dio` 5 cảnh mẫu (`vi-du/s08-3d`, `s06-chibi`, `s22-dien-xuat`, `s30-giang-sinh`, `s20-dien-vien-3d`), chụp khung 1,5 giây với 0.184.0 rồi với 0.187.0: khác biệt chủ yếu ở bóng nước biển (0,004% điểm ảnh lệch hơn 20/255 ở cảnh 1), không thấy lỗi bố cục; cảnh `s20` ra bầu trời trống ở cả hai bản (có từ trước, chưa tìm nguyên nhân). `hyperframes lint` 0 lỗi; `dung_tung_canh.py render` xong 2 cảnh (59 giây cho 2 cảnh). Kiểu `3d`: `new_project.sh . portrait 3d`, `get_characters.py --cast bac-si-nu`, dựng phòng khám, nạp GLTF và đi bộ, `hyperframes snapshot` ra hình đúng.
- Chưa làm: chưa chạy trọn một video có giọng đọc thật, ghép và `check_output.py`; chưa thử toàn bộ cảnh mẫu `vi-du/` và kiểu `3d` với nhiều nhân vật; chưa nâng các công cụ khác (xem PR).

## [1.61.0] - 2026-12-10

Người dùng nhờ xem repo `michaelheina/threejs-cinematic-skill-for-agents` có dùng được cho video-studio không. Kết luận: không tích hợp nguyên khối (cảnh quan tả thực, chuỗi hậu kỳ phụ thuộc khung trước và nặng cho GPU giả lập, lệch bản three), chỉ lấy phần chỉnh màu.

- `assets/diorama3d/phim.js` (mới): pass chỉnh màu kiểu phim tùy chọn cho cảnh 3D, bật bằng `PH.phim(st, {muc, hat, goc})`; cảnh không gọi thì render như cũ. Nguồn ý tưởng và giấy phép MIT ghi ở đầu file và README mục Ghi công.
- `references/canh-3d-ba-kieu.md`: mục "Chỉnh màu kiểu phim", gồm cách dùng, giới hạn (chỉ canvas 3D), lưu ý dự án cũ phải chép `phim.js`.
- Thử: dự án mẫu 2 cảnh 3D (có và không chỉnh màu): `new_project.sh . portrait dio`, `build_mau.py`, `hyperframes snapshot`, `hyperframes lint` 0 lỗi, `dung_tung_canh.py render` xong. Render chậm hơn khoảng 10% (một lần đo, 39 giây so với 34 giây). Lỗi gặp khi viết: `ShaderMaterial` của three 0.184.0 đã tự chèn đoạn khai báo tone mapping và màu, chèn thêm bị lỗi biên dịch shader và hình ra đen.
- Chưa làm: chưa chạy trọn một video có giọng đọc thật, ghép và `check_output.py`; chưa có ai xem hình để chốt `muc` mặc định 0,6; hạt phim chưa kiểm tra trên video chuyển động.
- Không đổi: dàn nhân vật đã khóa, quy tắc kiểm chứng, bản quyền, phiên bản công cụ ghim.

## [1.60.2] - 2026-12-10

- `assets/diorama3d/tuyet.js`: `TU.canh` báo lỗi khi tên hiệu ứng trong `fx` không thuộc `bui`, `sao`, `lap`, `den`, `mua` (trước đây bỏ qua âm thầm nên cảnh thiếu hiệu ứng mà không ai biết).
- `.github/workflows/package.yml`: bước kiểm cú pháp quét thêm `assets/diorama3d/*.py`; bước thử nhanh cài `opencc==1.4.2` (bản ghim trong `setup.sh`) để chạy cả phần thử `chep_loi_firered.py` và `chu_tren_hinh.py` trên CI.
- Thử: `node --check`, `smoke_test.sh` (đủ opencc, opencv), `package_skill.sh` đạt. Chạy trọn một video mẫu kiểu `dio` khổ dọc (2 cảnh dùng `TU.canh`, 10 giây, cảnh 2 có `fx` `bui` kèm `dur` theo phần trăm): `setup.sh`, `tts.py`, `new_project.sh ... portrait dio`, `build_mau.py`, `hyperframes check` 0 lỗi, `dung_tung_canh.py render`, `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `check_output.py` ĐẠT (-14,0 LUFS, 0 đoạn đen). Render 2 cảnh mất 168 giây cho 10 giây video (khoảng 17 giây mỗi giây video, trong mức 10 đến 20 đã ghi). Gõ sai tên `fx` (`buii`) thì `hyperframes check` báo `page_error` kèm thông điệp mới. Thử thêm khổ ngang 2D (2 cảnh, 10 giây): `new_project.sh ... landscape`, `inject.py`, `hyperframes check` 0 lỗi, `render.sh` (16 giây), `nhac_nen.py`, `chuan_am.sh`, `kiem_bo_cuc.py` 0 LỖI, `check_output.py` ĐẠT (1920x1080, -14,0 LUFS). Không thử `new_project.sh` ở các kiểu hình khác (không đổi template).

## [1.60.1] - 2026-12-10

- `assets/diorama3d/tuyet.js`: trong `fx` của `TU.canh`, `dur` nay cũng là phần trăm của cảnh như `t0`, `t1` (trước đây `dur` bị hiểu là giây, trái với chú thích "mọi thời điểm là phần trăm"); bỏ `dur` thì vẫn dùng mặc định của `hieu_ung.js` tính bằng giây. Mẫu `vi-du/s30-giang-sinh.js` không ghi `dur` nên không đổi. Bỏ biến thừa (`mr`, `h`, tham số `mat` của `dam().update`).
- Thử: dựng cảnh `TU.canh` (đêm, tượng, vết nứt, thẻ cân HUD và thẻ 3D trên hộp quà, đám đông, ba đạo cụ, `bui` có `dur`) trong Chromium với three và gsap đúng bản ghim ở `setup.sh`, 0 lỗi trang; `smoke_test.sh`, ruff, `package_skill.sh` đạt. Chưa chạy lại trọn video mẫu (chỉ đổi thư viện cảnh, không đổi script hay template).

## [1.60.0] - 2026-12-09

Người dùng làm video kể chuyện "Thị trấn Tuyết Rơi, quà càng giả càng nặng" (Giáng sinh, quy luật kỳ lạ, TikTok dọc, `dio`, 41 cảnh, 141,5 giây) rồi nhờ rút bài học đưa vào skill. Hai lần sửa theo góp ý: cảnh nền nứt, và bông tuyết vuông thành tròn trên toàn video.

- `assets/diorama3d/tuyet.js` (mới): thư viện cảnh Giáng sinh dựng theo bảng thông số `TU.canh(ctx, spec)`, mọi mốc thời gian là tỉ lệ của độ dài cảnh. Gồm tuyết rơi (bông tròn), cây thông, thẻ số (thẻ cân), hộp quà, tượng tuyết lún/nghiêng/bay, vết nứt nền tự nhiên, đám đông, đạo cụ (loa, kẹo, tắt), `nguoi[]` dùng diễn viên khóa của `world.js`. Chú thích đầu file ghi từng trường.
- `assets/diorama3d/vi-du/s30-giang-sinh.js` (mới): cảnh mẫu đêm Giáng sinh dùng `tuyet.js`.
- `references/canh-3d-ba-kieu.md`: mục mới về cảnh Giáng sinh và bài học: sinh `canh_src/` từ bảng thông số cho video 40 cảnh; bông tuyết `Points` mặc định vuông, phải dùng map tròn (người dùng thấy ô trắng trên đầu nhân vật); vết nứt bằng hộp thẳng bị chê, bản gồ ghề thu nhỏ dần có nhánh tự nhiên hơn; góc `tu-tren` kém cho hiệu ứng trên sàn; đám đông che nhân vật chính; hệ số `kc` theo cỡ máy là số đo bằng mắt, không phải quy luật; lỗi `ve-net` khi mốc tính bằng giây tuyệt đối; `soat_canh` ước 147 giây so với giọng thật 141,5 giây.
- `references/casting.md`: kiểu `dio` ghi vai bằng danh sách `vai`, không thử ảnh; `vai.py xuat` chưa hỗ trợ diễn viên `world.js`.
- `profiles/ke-chuyen.md`: "Luật có con số cộng dồn" trong mục cài manh mối.
- Thử trọn từ skill trong repo (dự án mẫu 1 cảnh dùng `vi-du/s30-giang-sinh.js`, 4,2 giây): `new_project.sh . portrait dio` (chép `tuyet.js`), `tts.py`, `build_mau.py`, `hyperframes lint` 0 lỗi (1 cảnh báo cấu trúc, có sẵn ở mọi cảnh), `dung_tung_canh.py render`, `ghep_tung_canh.py`, `nhac_nen.py`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT. Dựng lại cả video Giáng sinh 41 cảnh: khoảng 22 phút cho 141,5 giây (khoảng 9,3 giây máy cho mỗi giây video, máy 2 nhân), cũng ĐẠT.
- Chưa làm: chưa ai nghe lại âm thanh; người dùng chưa xác nhận bản vết nứt mới và tuyết tròn; `vai.py xuat` chưa hỗ trợ diễn viên `world.js`.
- Không đổi: dàn nhân vật đã khóa, quy tắc kiểm chứng, bản quyền.

## [1.59.0] - 2026-12-09

Người dùng gửi 3 video TikTok truyện "quy luật kỳ lạ" kiểu nhân vật khối game (155 đến 160 giây) và nhờ tìm cách cải thiện nội dung, tạo hình nhân vật, hiệu ứng và cử động để đưa vào skill. Phân tích đầy đủ ở tài liệu dự án `claude/phan-tich-dien-xuat-3d.md`.

- `assets/diorama3d/mat3d.js` (mới): mặt vẽ 2D dán lên đầu diễn viên 3D (`D.person`), 19 biểu cảm (lông mày, hình mắt, miệng, nước mắt, mồ hôi, dấu giận, má hồng, vạch u ám), đổi theo lịch `[[giây, tên]]`, nảy nhẹ khi đổi; đọc độ mở miệng và chớp mắt của `actor3d.js` nên nhép miệng vẫn chạy. Lý do: mặt 3D cũ chỉ có mắt chấm và miệng, mọi cảm xúc trông giống nhau, trong khi clip mẫu dựa vào mặt để kể.
- `assets/diorama3d/hieu_ung.js` (mới): `bui`, `saoVa`, `lapLanh`, `denBao`, `mua`, `chatLieu` (hóa kim cương, đá, vàng, đất sét, sứ, thép đen, băng), `dauIn`, `thoiGian` (dừng thời gian). Đều là hàm của thời gian.
- `assets/diorama3d/may3d.js` (mới): 8 cỡ máy đặt sẵn (`toan`, `trung`, `can`, `sat-mat`, `nhin-len`, `tu-tren`, `qua-vai`, `chen-vat`), đẩy vào, nghiêng, lia vào, rung.
- `references/dien-xuat-3d.md` (mới): tạo hình theo vai (bóng đầu, món đồ riêng, màu theo phe, chất liệu là thân phận), dấu vết trên người làm vật chứng, một hành động ba cảnh, bảng biểu cảm, hiệu ứng, góc máy, ánh sáng theo nhịp, bảng kiểm.
- `profiles/ke-chuyen.md`: mục "Cài manh mối" cho biến thể quy luật kỳ lạ (chuyện lạ kể như chuyện tầm phào, dấu vết trên người, điều ai cũng mong là cái bẫy).
- `agents/bien-kich.md`, `agents/dung-canh.md`, `references/canh-3d-ba-kieu.md`, `SKILL.md`: trỏ tới tài liệu mới; `visual` của cảnh 3D mở đầu bằng cỡ máy và ghi biểu cảm từng người.
- `SKILL.md` bước 0: thêm `dio` vào danh sách kiểu hình với các cách gọi ("diorama", "đồ chơi đất sét", "chê hình phẳng"), để điều phối viên chọn đúng khi người dùng không gõ mã.
- Ba cảnh mẫu `vi-du/s22` đến `s24`.
- Thử trọn từ skill trong repo: `setup.sh`, `tts.py` (4 cảnh, Hải Đăng), `new_project.sh . portrait dio`, `build_mau.py`, `hyperframes lint` 0 lỗi, `dung_tung_canh.py render`, `ghep_tung_canh.py`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT (9,9 giây). Render khoảng 10 đến 20 giây máy cho mỗi giây video.
- Soát lại trước khi gộp: `mat3d.js` lông mày bị lật dấu (giận ra dáng lo, buồn ra dáng cau) và chỉ phủ nửa trong của mắt, sửa và chụp lại đủ 19 biểu cảm; miệng `nhech` khi đang nói giữ dáng lệch, `meu` giữ khóe trễ; nhận đúng khẩu trang khi gọi `F.mat` hai lần trên một người. `may3d.js` thêm `san` và chặn máy không xuống dưới mặt đất (`nhin-len` với điểm nhìn mặc định 1,6 đặt máy ở y -0,1, trong khối đất, mất nền). Mẫu `s22` lùi máy để thấy cả người ngã. `dien-xuat-3d.md` mục 1 sửa chỗ nói diễn viên `world.js` đổi skin được (chưa có). Chạy lại trọn từ skill: `tts.py` 4 cảnh, `new_project.sh . portrait dio`, `build_mau.py`, `hyperframes lint` 0 lỗi, `dung_tung_canh.py render` (4 cảnh 7,1 giây, 85 giây máy), `ghep_tung_canh.py`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT.
- Không đổi: dàn nhân vật đã khóa, quy tắc kiểm chứng, bản quyền.

## [1.58.0] - 2026-12-09

Người dùng nhờ rút kinh nghiệm từ video "Chớp trước, sấm sau" (60 đến 90 giây, TikTok, trộn chibi, vẽ nét, 3D) để cải thiện skill. Video đã qua bốn vòng sửa theo góp ý của người dùng: tia chớp, tiếng sét, người que cử động, ảnh bìa (hai lần), rồi kiểm chứng độc lập và sửa lời.

- `assets/diorama3d/night.js` (mới): cảnh đêm và tia chớp dùng chung (`night`, `stars`, `field`, `cloud`, `bolt`, `flashAt`), mô tả ở `references/canh-3d-ba-kieu.md`.
- `scripts/tieng_dong.py`: thêm hai loại tiếng `set-no` và `sam` (tổng hợp bằng numpy, cùng cách với các loại cũ). Thử: `--danh-sach`, `--nghe-thu` (17 loại, không NaN, đỉnh trong ngưỡng) và chạy trên bản sao dự án thật với `sfx` theo `luc`: tiếng `set-no` rơi đúng 11,04 giây (đầu cảnh 3 cộng 0,18). Chưa ai nghe bằng tai.
- `references/anh-bia-tiktok.md` (mới) và `SKILL.md` bước 8: vùng an toàn ảnh bìa TikTok khổ dọc (số đo từ ảnh chụp màn hình của người dùng), `package.py` ghi đè bìa tự làm nên phải chép đè sau.
- `profiles/kien-thuc.md`: kịch bản có khuyến cáo an toàn thì giao agent kiểm chứng độc lập trước khi giao. Lý do: agent độc lập tìm ra một số liệu thấp hơn nguồn (nhiệt độ tia sét), hai câu trích không xác nhận lại được và hai chỗ lời chắc hơn nguồn, mà bảng của điều phối viên đã ghi "Đúng".
- `references/canh-3d-ba-kieu.md`: chữ viết cứng trong mã cảnh (`S.label(...)`) không nằm trong `scenes.json` nên khóa kịch bản và agent kiểm chứng không bắt; cách soát.
- `references/dung-tung-canh.md` mục sửa lời: đổi `subtitle`, `tu_khoa`, `on_screen`, `visual` cùng `narration`; dựng lại mọi cảnh từ cảnh đổi đến hết vì mốc khung làm tròn lệch 1 khung; dùng `sfx` theo mốc cảnh thay giây tuyệt đối.
- Chưa chạy trọn một video mẫu từ `setup.sh` bằng bản repo này: các thay đổi code là một file JS thêm mới và hai loại tiếng thêm vào bảng có sẵn; còn lại là tài liệu. `night.js` đã chạy trong video thật nói trên qua `build_mau.py`, `render.sh`, `check_output.py` ĐẠT, nhưng bản trong repo chép từ dự án đó, chưa qua `new_project.sh` mới.
- `SKILL.md` bước 2: nhắc giao agent kiểm chứng độc lập khi hồ sơ yêu cầu, để quy tắc mới của `kien-thuc` không chỉ nằm trong hồ sơ.
- Không đổi: quy tắc kiểm chứng, khóa nhân vật, hồ sơ mức cao (`opus`); mục kiến thức chỉ thêm yêu cầu kiểm độc lập (sonnet).

## [1.57.0] - 2026-12-09

Người dùng nhờ học hỏi các repo GitHub cho Claude "xem" video để cải thiện skill. Đã đọc mã `skills/watch/scripts/frames.py` của [bradautomates/claude-video](https://github.com/bradautomates/claude-video) (MIT) và đối chiếu với `scripts/phan_tich_clip.py`; không thêm phụ thuộc hay repo nào vào skill.

- `scripts/phan_tich_clip.py`: bỏ khung hình giống khung giữ lại trước đó (`--trung`, mặc định 2,0; `0` để giữ hết) và `--loi chep-goc.json` ghi cột lời nói từng cảnh vào `phan-tich.md`. Khác claude-video: so ảnh xám 64x64 theo ô lớn nhất trong lưới 8x8 thay vì trung bình ảnh 16x16, vì thêm một dòng chữ trên nền tĩnh chỉ làm sai khác trung bình khoảng 0,1 (bị bỏ nhầm) nhưng làm một ô lệch khoảng 4,5.
- Sửa lỗi có từ trước: khi cắt bớt cảnh xuống `--toi-da` khung, cách chia đều không bao giờ lấy cảnh cuối nên đoạn kết không có khung (clip 158,7 giây, 63 cảnh: khung cuối ở giây 138,9). Nay luôn giữ cảnh đầu và cảnh cuối (khung cuối ở giây 156,7).
- Đã thử trên hai clip TikTok khổ dọc người dùng gửi (52 và 158,7 giây, 4 và 63 cảnh): lọc khung giống không bỏ khung nào vì nội dung chuyển động liên tục. `--loi` thử với `chep_loi_goc.py` thật (Whisper medium, `--ngon-ngu vi`, 50 đoạn, 3 phút 4 giây trên workspace 2 lõi): 59/63 cảnh có lời, 4 cảnh không (đoạn không tiếng nói hoặc thẻ kết). Bản chép còn lỗi chính tả tên riêng và từ lạ (ví dụ tên nhân vật bị nghe sai), nên cột lời chỉ để định vị lời nói theo cảnh, không phải bản chép đã duyệt.
- Đã thử trên 4 clip tổng hợp bằng ffmpeg: slide tĩnh (10 khung còn 3, giữ cả khung thêm một dòng chữ), cùng clip có nhiễu nén (3 khung), nội dung chuyển động `testsrc2` (giữ 9/9), `--trung 0` (10/10). Nhiễu nền đo được khoảng 0,4. Chưa thử trên video thật nhiều nhiễu hay máy quay chuyển động; chưa chạy trọn một video mẫu (thay đổi chỉ chạm script phân tích clip tham khảo, không chạm quy trình dựng).
- Soát PR: lời nói có xuống dòng làm vỡ bảng trong `phan-tich.md` (nay gộp khoảng trắng thành một dòng); chạy lại vào cùng thư mục thì xóa khung `kNN.png` của lần trước, tránh tệp thừa khi lần trước nhiều khung hơn.
- `SKILL.md` bước 0, `README.md` mục Ghi công, `references/LICENSE-claude-video.txt`.
- Không lấy: tải video qua yt-dlp (sandbox không tải được, đã có OmniDL), Whisper API và Gemini (cần khóa API, trái hướng chạy cục bộ).

## [1.56.0] - 2026-12-09

Người dùng xem video "Thị trấn Bóng Làm Hộ" và yêu cầu: anh que cử động tự do (đi qua đi lại, nhảy, nhiều động tác), cái bóng giống nhân vật và chân cử động đúng (không dính khối), nhân vật 3D hết cứng (nói chuyện, đa dạng động tác), làm sao để dự án khác dùng lại ngay, khỏi tốn công dựng lại.

- `assets/diorama3d/motion.js` (mới): chuỗi động tác theo thời gian dùng chung (25 động tác, thở, chớp mắt, đi theo vận tốc, nhảy, ngồi, nằm, nói chuyện).
- `assets/diorama3d/que.js` (mới): anh que ve-net cử động bằng khung xương, vẽ xong thì cử động, chân chạm đất.
- `assets/diorama3d/actor3d.js` (mới): diễn viên 3D và `shadowOf` (cái bóng là bản đen của chính nhân vật, cùng khung xương).
- `assets/diorama3d/world.js`: `person()` có chân (hông, gối), tay (vai, khuỷu), trả thêm `legs`, `elbows`, `eyes`, `who`, `setOpacity`; thêm `flat` để dựng bản đen. Cách gọi cũ vẫn chạy, chiều xoay `arms[i].rotation.z` giữ như cũ (mở tay ra ngoài là `d*góc`, `d=-1` tay trái, `+1` tay phải); tay nay dài hơn một chút vì có khuỷu.
- `assets/diorama3d/vi-du/`: thêm hai cảnh mẫu; `references/canh-3d-ba-kieu.md`: mục chuyển động dùng chung và lưu ý.
- Soát PR: chân 3D luôn chạm đất khi ngồi, khom, bước (đo điểm thấp nhất của chân thay cho công thức gần đúng làm chân lún tới 4% chiều cao người); mắt, miệng trắng của bóng bị vật đặc phía trước che và mờ theo `setOpacity`; `que.js` nhận `w` (độ dày nét); ví dụ `s21-que.js` đặt sàn đúng chỗ chân người que (y + 0,85*s), trước đó người que lơ lửng cách sàn khoảng 100 px.
- Đã thử: video "Thị trấn Bóng Làm Hộ" 87,7 giây, 14 cảnh dựng lại bằng ba thư viện, `hyperframes check` 0 lỗi, render từng cảnh, ghép, `check_output.py --chuan-am` ĐẠT.

## [1.55.0] - 2026-12-09

Bài học từ video "Cái ống nhòm cầm ngược" (trộn 3D, chibi, vẽ nét, 20 cảnh dựng từng cảnh, người dùng chấm 7/10, yêu cầu mở PR cải thiện skill).

- `scripts/new_project.sh`: thêm kiểu `dio` (chép three, thư viện diorama3d, chibi.js, venet.js).
- `tools/smoke_test.sh`: kiểm cú pháp `assets/diorama3d`.
- `assets/diorama3d/` (mới): thư viện diorama 3D Three.js, bàn tay cầm bút 3D (`tay3d.js`, `tay.json`), bộ nối cho chibi (`chibi_kit.js`) và ve-net (`venet_kit.js`), ví dụ script dựng từng cảnh và công cụ chụp khung.
- `tools/tay3d.py` (mới): sinh lưới bàn tay 3D.
- Soát PR: nhân vật 3D `person()` lấy đúng màu dàn đã khóa (trước đó Anh Khoa sai màu áo, quần, thiếu mũ và khẩu trang; da chung một màu), nhận mã đầy đủ (`chi-nam`...); `build_mau.py` báo lỗi rõ khi thiếu `kieu` hoặc chưa chạy `new_project.sh`, nhận thêm `3d`, `venet`; kiểu `dio` chỉ khổ dọc; `venet_kit.run` báo lỗi rõ khi không có ảnh bàn tay; README ghi công Three.js, scikit-image.
- `references/canh-3d-ba-kieu.md` (mới), `SKILL.md`: cách dùng, quy tắc và lỗi hay gặp.
- Đã thử: video thật 85,8 giây, 20 cảnh, `setup.sh`, `tts.py`, `inject.py --cum-ngan`, `hyperframes lint` và `check` không lỗi, `dung_tung_canh.py render`, `ghep_tung_canh.py`, `check_output.py --chuan-am` ĐẠT (độ ồn -14,2 LUFS). Dự án mẫu 3 cảnh (3D, chibi, vẽ nét) dựng bằng `new_project.sh . portrait dio` và `build_mau.py` từ chính bản skill này, `hyperframes lint` 0 lỗi, render 3 cảnh đạt.

## [1.54.0] - 2026-12-08

`ve-net`: vật chính có khối và màu, vẽ xong thì cử động. Người dùng đề nghị sau khi xem video mở hộp áo đạp xe ("sống động hơn và cử động được thì thú vị hơn rất nhiều"; hình nét nên có khối), rồi chọn cách bút vẽ viền trước, tô màu sau.

- `assets/venet/venet.js`: thêm `S.nhom`, `S.hinh`, `S.toMau` (tay quét tô màu, ẩn viền bút khi tô xong).
- `assets/venet/venet.js`: thêm `S.dong(fn, kieu, o)` với các kiểu `quay`, `lac`, `nay`, `phong`, `truot`, `nhay` hoặc một hàm riêng. Chuyển động chỉ bắt đầu sau khi nhóm vẽ xong và tính từ thời gian của cảnh. Cảnh không gọi `S.dong` chạy như cũ.
- `references/ve-net.md`, `agents/dung-canh.md`, `SKILL.md`: cách dùng.
- Sửa sau rà soát: hàm cử động riêng trả về `undefined` thì bỏ `transform` của nhóm (trước đó giữ `transform` của khung render trước, nên tua lùi hay nhảy khung ra hình khác nhau). Id `clipPath`/`mask` của `S.toMau`, `S.paint`, `S.hatch` (có `clip`) và các nét hiện bằng hộp cắt quét (chữ, mảng tô) lấy theo số thứ tự của chính cảnh, không theo số cảnh đã tạo, nên tạo nhiều cảnh trước rồi mới vẽ không còn trùng id.
- `references/ve-net.md`: thêm số đo render của cảnh có `S.toMau`, `S.dong`.
- Đã thử: video mẫu 9,4 giây 2 cảnh dùng đủ 6 kiểu và một hàm riêng, hai khổ: `setup.sh`, `tts.py`, `new_project.sh ... venet`, `inject.py`, `ve_net_kiem_tra.sh`, `hyperframes check` 0 lỗi, `render.sh final` (khổ dọc 32 giây), `check_output.py` ĐẠT. Một cảnh thật của video áo đạp xe (khóa áo tự kéo, gạch lưới nhấp nháy, gấu phồng, ba túi nảy) render và ghép vào bản 104 giây, `check_output.py --chuan-am` ĐẠT. `smoke_test.sh` đạt (không kiểm `venet.js` vì không có trình duyệt).
- Đã thử `S.toMau`: video mẫu 9,1 giây 2 cảnh, hai khổ: `tts.py`, `new_project.sh ... venet`, `inject.py`, `ve_net_kiem_tra.sh`, `hyperframes check` đạt, `render.sh final` (dọc 35 giây, ngang 34 giây), `check_output.py` ĐẠT. Cảnh chiếc áo của video thật dựng bằng `S.toMau`, bản 104 giây `check_output.py --chuan-am` ĐẠT.
- Đã thử sau khi sửa: video mẫu 7,5 giây 2 cảnh (hai cảnh tạo trước rồi mới vẽ; bánh xe `quay`, một hàm riêng trả về `undefined`, bóng `S.toMau` trong `S.dong` kiểu `nay`), hai khổ: `setup.sh`, `tts.py`, `new_project.sh ... venet`, `inject.py`, `ve_net_kiem_tra.sh`, `hyperframes check` 0 lỗi, `render.sh final` (dọc 26 giây, ngang 24 giây), `check_output.py` ĐẠT.

## [1.53.0] - 2026-12-08

Bài học từ video mở hộp kem nền dạng thỏi (trộn `ve-tay` và `ve-net`, 24 cảnh, khoảng 2 phút). Người dùng chấm 7/10; chưa nói rõ lý do trừ điểm, các mục dưới đây rút từ những chỗ họ sửa và lỗi gặp khi làm.

- `scripts/dung_tung_canh.py` (mới): `tach`, `can-render`, `render`. Thay phần tính khung, tách timeline và vòng render trước đây mỗi dự án tự viết; tự nhận cảnh đã đổi.
- `profiles/unbox.md`: bốn lỗi lời thừa theo đúng các câu người dùng cắt; hỏi tên kênh ở bước 0 và cách đặt nhãn kênh; logo giao hàng trong clip.
- `references/dung-tung-canh.md`: cách dùng script mới; xử lý cảnh ngắn dưới 3,5 giây.
- `references/ve-net.md`: đọc tọa độ khoanh, gạch trên mảnh cắt 1:1.
- `references/ve-tay.md`: mục trộn `ve-tay` với `ve-net`.
- `tools/smoke_test.sh`: bài thử `dung_tung_canh.py`, `chu_ky.py`.
- `assets/vetay/vetay.js`, `scripts/new_project.sh`: `ve-tay` dùng chung bàn tay ảnh với `ve-net`; bỏ bàn tay vẽ SVG (người dùng chê xấu sau khi nhận video).
- `assets/venet/hand.png`: pha đáy và mép phải tay áo về màu dải kéo dài, hết vệt nối.
- `scripts/chu_ky.py` (mới): chữ ký kênh mờ suốt video, đổi chỗ theo cảnh; người dùng yêu cầu sau khi nhận video.
- Sửa dòng ghi công bàn tay trong `SKILL.md`, `agents/metadata.md`, `references/ve-tay.md`: ảnh tạo bằng Grok, không phải đồ họa studio tự vẽ.
- Đã thử: `smoke_test.sh` đạt; timeline từng cảnh do script tính trùng cả 24 cảnh của video thật; video mẫu 9,3 giây khổ dọc 3 cảnh (2 `ve-net`, 1 `ve-tay`) qua `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check` (0 lỗi, 1 cảnh báo mỗi cảnh), `render` (41 giây), `ghep_tung_canh.py`, `chuan_am.sh`, `check_output.py` ĐẠT. `setup.sh` đã chạy đầu phiên với bản 1.52.0, không đổi. Chưa thử khổ ngang.
- Đã thử phần bổ sung (bàn tay, `chu_ky.py`): `smoke_test.sh` đạt; `setup.sh`, `tts.py`, `new_project.sh` (`ve-tay` hai khổ, `ve-net` khổ dọc), `inject.py`, `hyperframes check` 0 lỗi (còn cảnh báo `container_overflow`, `line_unread`, `nested_structure_needs_subcomposition`), `render.sh final` (30 giây mỗi khổ cho video `ve-tay` 6,3 giây, 16 giây cho `ve-net` 4 giây), `chuan_am.sh`, `chu_ky.py` (cả chạy lại), `check_output.py --chuan-am` ĐẠT. `chu_ky.py` chưa thử cùng `nhac_nen.py`.
- Sửa sau rà soát PR: `chu_ky.py` ghi file tạm `tam-chu-ky_final_<khổ>.mp4` (không bắt đầu bằng `final_` để `nhac_nen.py` không ghép nhầm) và xóa file tạm khi ffmpeg lỗi; dấu vân tay của cảnh trong `dung_tung_canh.py` tính thêm file lời đọc, nên đọc lại lời mà độ dài không đổi vẫn được nhận ra; `smoke_test.sh` thêm ca thử này.

## [1.52.0] - 2026-12-08

`ve-tay`: thêm tùy chọn "vẽ theo nét". Mặc định không đổi (vệt cọ). Ý tưởng từ chức năng vector hóa đường tâm của OpenToonz; không dùng mã hay gói của OpenToonz.

- `scripts/ve_theo_net.py` (mới): cảnh có `net: "tranh"` (tranh viền tối) hoặc `net: "anh"` (ảnh chụp, tách vật bằng GrabCut theo `net_khung`) được tách thành đường nét, ghi `build/<khổ>/net.js` và ảnh xem trước `net-xem/`. Chỉ dùng numpy và OpenCV đã ghim.
- `assets/vetay/vetay.js`: nhận `net: NET.<id>`, bút đi theo từng nét ở lượt phác; tô xong thì gỡ mặt nạ. Cảnh không có `net` dựng như cũ.
- `templates/*-vetay.html`, `scripts/new_project.sh`: nạp `net.js` (rỗng nếu không dùng).
- `scripts/ve_tay_anh.py`: xoay ảnh theo EXIF (ảnh chụp bằng điện thoại).
- `references/ve-tay.md` mục "Vẽ theo nét", `SKILL.md`, `agents/dung-canh.md`; `tools/smoke_test.sh` thêm bài thử.
- Đã thử: video mẫu 11,4 giây 3 cảnh (`tranh`, `anh`, vệt cọ cũ): `setup.sh`, `tts.py`, hai khổ `new_project.sh`, `inject.py`, `render.sh final` (hyperframes check 0 lỗi, 1 cảnh báo `nested_structure_needs_subcomposition`; 62 giây khổ ngang, 60 giây khổ dọc), `check_output.py` ĐẠT. Khung hình cảnh vệt cọ giống bản `vetay.js` trước (0 điểm ảnh khác ở 2 mốc, khổ dọc). Log render có một lỗi tải 404 không chặn ở cả hai khổ, chưa rõ nguyên nhân.
- Chưa thử: tranh màu nước, nhiều chi tiết; `net_khung_doc`. Ảnh có EXIF xoay mới kiểm kích thước sau xoay (PIL và OpenCV cùng cho một chiều), chưa dựng video.

## [1.51.0] - 2026-12-08

Bài học từ video mở hộp kẹp quai ba lô (`ve-net` kết hợp tô ảnh thật, 21 cảnh, khoảng 2 phút). Người dùng chấm 7/10, góp ý: lời xưng "mình" quá nhiều, rào đón quá rõ, đoạn khui hộp nghe như biên bản, tên "K&F Concept" đọc lỗi.

- `assets/venet/venet.js`: thêm `S.paint(href, x, y, w, h, { id, at, corner, fill })`, bút tô bốn góc ảnh rồi tô kín cả ảnh (mặt nạ vệt cọ, gỡ mặt nạ khi xong). Lịch vẽ tự co: không kịp thì rút ngắn các nét và chữ khác (không rút nét tô) tới khoảng 0,22 lần, ghi `fit` vào báo cáo.
- `scripts/tieng_but.py`: nhận mốc `k: "paint"` (tiếng như vệt dạ quang).
- `scripts/ghep_tung_canh.py` (mới): ghép video dựng từng cảnh riêng: kiểm số khung từng cảnh khớp `timeline.json`, gộp `venet-report.json`, nối `-c:v copy` cùng lời đọc. `references/dung-tung-canh.md` (mới) mô tả cách dựng để sửa đoạn nào chỉ làm lại đoạn đó.
- `scripts/nghe_thu.py` (mới): chép lại file giọng bằng Whisper để bắt âm thừa khi đọc tên riêng; giải mã bằng ffmpeg.
- `profiles/unbox.md`: câu không chủ ngữ là mặc định, "mình" tối đa 2 lần (kiểm bằng `kiem_loi_doc.py --xung-ho-toi-da 2`), nói chưa dùng thử một lần, gộp "sách ghi" theo chuỗi cảnh (dòng nguồn trên hình giữ nguyên ở mọi cảnh); thêm lựa chọn kiểu hình `ve-net` với `S.paint`.
- `references/giong-doc.md`: "Kây" bị đọc thêm âm thừa, dùng "Cây"; cách kiểm tên riêng bằng `nghe_thu.py` trên cả câu thật.
- `references/ve-net.md`: mục "Tô ảnh thật: `S.paint`", lưu ý tem người bán, logo sàn trong cảnh quay và ảnh sách chỉ để tham khảo.
- Đã thử trên chính video này: 21 cảnh dựng bằng `new_project.sh` (khổ dọc, `ve-net`) với `venet.js` mới, `inject.py`, `ve_net_kiem_tra.sh` không còn `KHONG KIP`, `render.sh` từng cảnh (20 đến 35 giây mỗi cảnh, khoảng 9 phút cả 21 cảnh, tương đương khoảng 3,9 giây máy cho 1 giây video với video 140 giây), `ghep_tung_canh.py`, `tieng_but.py`, `nhac_nen.py`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT. `nghe_thu.py` thử sau `setup.sh --dich` (av 17.0.0). Chưa thử khổ ngang và chưa có người nghe xác nhận cách đọc "Cây en ép Con sép".

## [1.50.0] - 2026-12-07

`ve-net`: thêm hình có khối và bóng, vì phản hồi hình quá phẳng và đơn điệu (chấm 5/10). Không đổi hàm cũ.

- `assets/venet/venet.js`: thêm `S.fill`, `S.shadow`, `S.floor`, `S.box`, `S.cylinder`, `S.sphere`, `S.figure` (người có khối), tùy chọn `clip` và `bong` cho `S.hatch` (gạch bóng cắt theo hình bất kỳ), tùy chọn `push` cho `V.scene` (camera phóng nhẹ trong cảnh, bàn tay vẫn bám đầu bút).
- `references/ve-net.md`: mục "Hình có khối và bóng", kèm quy tắc dựng và ngân sách số nét theo độ dài cảnh.
- Đã thử: video mẫu 2,9 giây khổ dọc (hộp, trụ, cầu, người có khối): `hyperframes check` 0 lỗi, `ve_net_kiem_tra.sh` kịp giờ, `render.sh` 11 giây, `check_output.py` ĐẠT. Chưa thử khổ ngang, `push` cùng `tiep`, và chưa đo lại render cho video dài.
- Phát hiện khi thử: mỗi nét tốn tối thiểu khoảng 0,3 giây (bút di chuyển cộng thời gian vẽ), nên cảnh ngắn chứa được ít nét. Hình khối đã gộp nét (hộp 3, trụ 3, cầu 4, người 8). Phần nền tĩnh (tiêu đề, mặt đất, bóng, vật chính) đặt trong `S.san`, chỉ vẽ dần những gì cần.

## [1.49.1] - 2026-12-07

Ba mục còn lại trong đề xuất sau video "Thị trấn Lời Khen" (5 đến 7), chỉ đổi tài liệu, không đổi script, template hay nhân vật.

- `SKILL.md` bước 7 mục 0a và `agents/qa.md`: cảnh có hiệu ứng xảy ra muộn (đồ rơi, đếm ngược, cú lật) chụp thêm ở 30% và 85%; QA soát đủ các ảnh của cảnh. Lý do: mốc 60% bỏ sót hiệu ứng xảy ra muộn trong cảnh.
- `agents/dung-canh.md`: đặt nhãn `data-giu` sát vật cần cận, không đặt cao ở đầu cảnh khi vật ở nửa dưới (khung bao quá cao làm máy zoom ít và đẩy cảnh xuống).
- `SKILL.md` mục "Khi người dùng không có mặt": casting bỏ thử vai bằng ảnh và nghe thử giọng, không tự thêm skin hay nhân vật ngoài dàn đã khóa; vai cần bộ đồ chưa có thì dùng bộ gần nhất và báo ở tin nhắn cuối.
- Chỉ đổi tài liệu nên không chạy video mẫu; đã kiểm `build_lineart.sh --check`, `build_chibi.sh --check` và số phiên bản khớp.

## [1.49.0] - 2026-12-07

Bốn cải tiến rút ra từ video "Thị trấn Lời Khen" (đề xuất 1 đến 4).

- `scripts/khuon_canh.py`: đọc danh sách vai từ khóa `vai` hoặc `roles` (hoặc cả file là danh sách), khớp với `vai.py`; trước đây chỉ nhận `vai` nên `casting.json` viết theo `roles` bị báo lỗi.
- `agents/dung-canh.md`: ghi rõ template chibi đã khai báo sẵn `CB` và `C`, không khai báo lại trong `canh.js`.
- `scripts/nhac_nen.py`: thêm cờ `--nhac-san` ghép `audio/nhac-nen.wav` có sẵn (từ `nhac_lap_nguoi_dung.py` hoặc `nhac_ghep_2bai.py`), dùng cùng bộ giảm âm theo lời đọc, `--muc`, `--doan` và hiệu ứng như `--kieu`. `references/am-thanh-kinh-di.md` và `references/nhac-nen.md` có dòng lệnh.
- `assets/lineart/src/cast/skins.ts`: `withSkin` thay toàn bộ bộ đồ, nên mũ và đạo cụ không khai trong skin thì bỏ (`hat: 'none'`, `prop: 'none'`) thay vì giữ của bộ đồ gốc trong roster. Ảnh hưởng skin `sep`, `luat-su`, `nhan-vien-van-phong` khi gán cho vai đang đội mũ (ví dụ `anh-tuan` đội mũ bảo hộ). Build lại `lineart.js` và `chibi.js`.
- Đã thử: `build_lineart.sh`, `build_chibi.sh`; `khuon_canh.py` với `casting.json` dạng `roles`, `vai` và danh sách; `nhac_nen.py --nhac-san` trên video giả (có tiếng, ghép đúng, báo lỗi khi đi cùng `--kieu`); dựng lại dự án "Thị trấn Lời Khen" bằng bản mới, `hyperframes check` 0 lỗi. Render bản cuối 511 giây cho 90,8 giây video (khổ dọc, chibi tay chân que, khoảng 5,6 giây máy cho 1 giây video), ghép nhạc bằng `nhac_nen.py --nhac-san`, `chuan_am.sh`, `check_output.py` ĐẠT (-14,2 LUFS). Chưa chạy lại `setup.sh`, `tts.py`, `new_project.sh`, `inject.py` từ đầu vì các script này không đổi.

## [1.48.0] - 2026-12-07

Thêm skin `tho-may` cho dàn nhân vật line-art và chibi, theo yêu cầu người dùng khi làm video "Thị trấn Lời Khen" (anh Tuấn vai thợ may).

- `assets/lineart/src/cast/skins.ts`: skin `tho-may` (sơ mi be tay dài, quần nâu sẫm, tắt mũ, không đạo cụ), chỉ dùng bộ phận đã vẽ sẵn ở cả hai rig. Build lại `lineart.js` và `chibi.js`.
- `references/nhan-vat-line-art.md`, `references/nhan-vat-chibi.md`: thêm dòng `tho-may` vào bảng skin.
- Đã thử: `build_lineart.sh`, `build_chibi.sh` chạy được; skin dùng trong video thật (chibi tay chân que, khổ dọc), `hyperframes check` 0 lỗi, render 498 giây cho 90,8 giây video, `check_output.py` ĐẠT (kết quả ở video, chưa chạy lại video mẫu riêng theo CLAUDE.md).

## [1.47.2] - 2026-12-06

Ghi bài học từ video "Xe buýt đêm tuyến 07" (quy tắc quỷ dị, chibi tay chân que, chạy không giám sát). Chỉ đổi tài liệu, không đổi mã, quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `references/phu-de-tieng-dong-bo-cuc.md`: mục "Đặt phụ đề cụm ngắn với chibi tay chân que": `--cum-y` mặc định 0.74 đè lên mặt nhân vật; đã đo 0.62 (4 LỖI) và 0.57 (3 LỖI rồi 0 LỖI sau khi dời đạo cụ khỏi dải phụ đề).
- `profiles/ke-chuyen.md` (quy tắc quỷ dị): sửa `PHU-DE-CHE-MAT` kể cả khi chạy không giám sát; thời gian render đo 661 đến 685 giây cho 114 giây video.
- `agents/dung-canh.md`: không đặt vật lớn vào dải phụ đề.
- Đã thử: các số đo lấy từ chính video đó (`kiem_bo_cuc.py`, render ba lần, `check_output.py` ĐẠT). Không chạy lại video mẫu theo CLAUDE.md vì không đổi script hay template. Điểm người dùng chấm (phụ đề 5/10, giọng và âm thanh 7/10, hình 7/10, kịch bản 7/10) là đánh giá một người cho một video, chưa so sánh được với bản trước; chưa đo lại điểm sau khi sửa phụ đề.

## [1.47.1] - 2026-12-06

Nâng ghim VieNeu từ 3.8.4 lên 3.8.7. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng. Không đổi Release mô hình giọng đọc (`vieneu-v3-turbo-61b85e3`, danh mục `voice-models.json` giữ nguyên).

- `scripts/setup.sh`: `VIENEU_VER` 3.8.4 thành 3.8.7 (ghi ngày kiểm chứng); `references/moi-truong.md`, `references/che-do-doc.md` cập nhật theo.
- Thay đổi upstream từ 3.8.4 đến 3.8.7 (đọc từ mã nguồn pnnbao97/VieNeu-TTS): giải mã codec theo cửa sổ 25 frame (upstream đo 30 giây âm thanh: 9,4 GB xuống 1,45 GB RAM), sửa lỗ hổng GHSA-v89x-433c-4w5r (nhánh PyTorch, skill không dùng), cho phép ghi đè `phoneme_dict`, cảnh báo âm tham chiếu quá ngắn, sửa `speaker_emb` giọng Ngọc Huyền, dùng thư mục tạm hệ thống khi `~/.cache` không ghi được. Danh sách file mô hình nạp trong `_fetch` không đổi nên bản vá trong `tts.py` vẫn khớp.
- Đã thử (2026-12-06, 2 lõi CPU): `setup.sh` trọn (30 giây, thử giọng đạt, tải mô hình từ Release); `tools/smoke_test.sh` đạt; video mẫu 2D khổ dọc 3 cảnh (một cảnh 15 giây, giọng Hải Đăng): `tts.py` 18,3 giây, RAM đỉnh 866 MB, 20,9 giây âm thanh; `new_project.sh`, `inject.py`, `hyperframes check` đạt, `render.sh final` 31 giây, `check_output.py` ĐẠT. Chưa đo RAM bản 3.8.4 để so; chưa nghe bằng tai so giọng giữa hai bản; chưa thử các kiểu hình line-art, chibi, ve-tay, ve-net, 3D (thay đổi chỉ chạm giọng đọc). Chuẩn hóa văn bản ở `references/che-do-doc.md` kiểm lại trên 3.8.7: hai câu mẫu (năm, số thập phân, đơn vị, giờ, ngày, "HCDC") ra giống mô tả; số đo tốc độ đọc chương 1 trong tài liệu đó vẫn là của 3.8.4, chưa đo lại.

## [1.47.0] - 2026-12-06

Chốt giọng người kể của biến thể "quy tắc quỷ dị". Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `profiles/ke-chuyen.md`: giọng người kể là Mai Anh tốc độ 0,92 (người dùng chọn ngày 06/12/2026 sau khi nghe thử cả 25 giọng có sẵn, bản xử lý chuẩn, không dùng bản "ma mị hơn"); ghi tốc độ đọc đo được khoảng 3,2 tiếng mỗi giây (hai đoạn mẫu 24 và 9 tiếng cho 3,33 và 3,15, chưa gồm khoảng nghỉ giữa cảnh); giọng thực thể phải khác Mai Anh (đã dùng Quỳnh Anh).
- `references/giong-doc.md`, `SKILL.md`: ghi theo.
- Không đổi mã. Con số 3,2 tiếng mỗi giây chỉ đo trên hai đoạn mẫu, nên chỉ là ước lượng để kiểm thời lượng.

## [1.46.0] - 2026-12-06

Tách biến thể "quy tắc quỷ dị" khỏi "quy luật kỳ lạ" trong hồ sơ kể chuyện. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `profiles/ke-chuyen.md`: thêm biến thể "quy tắc quỷ dị": bảng mặc định riêng (120 giây, chibi tối, chuỗi âm thanh kinh dị, phụ đề cụm ngắn), khung 8 nhịp bản kinh dị (nhịp 3 là điềm báo thay cho ví dụ hài, nhịp 7 cắn ngược làm thực thể mạnh lên, câu chốt lạnh), bảng kiểm thêm 3 điểm (thực thể chỉ làm việc luật đã nói; không máu và không mô tả chết chóc; thoát bằng trí khôn, không lừa người), quy tắc giọng thực thể tách riêng. **Giọng người kể chưa chốt**: nghe thử ít nhất 5 giọng ở cổng duyệt 1; "Ngọc Linh 0,92" chỉ ghi là giá trị đã dùng thử.
- `scripts/soat_canh.py`: nhận `"bien_the": "quy-tac-quy-di"` và `--bien-the quy-tac-quy-di`, kiểm khung 8 nhịp như "quy luật kỳ lạ".
- `SKILL.md`: thêm biến thể vào bảng thể loại và mục khuôn cảnh; `references/am-thanh-kinh-di.md`: trỏ về biến thể mới.
- Đã thử: `soat_canh.py` trên `scenes.json` của "Chung cư Hoa Sữa" với `bien_the` đổi thành `quy-tac-quy-di` (cả qua `--bien-the` và qua trường `bien_the`): không có mục NÊN SỬA, 2 gợi ý về nhịp 4 (29%) và câu đầu 15 tiếng, đã ghi chú trong hồ sơ là được phép. Chưa chạy trọn một video mẫu theo CLAUDE.md.

## [1.45.0] - 2026-12-06

Gợi ý số đo khi phụ đề che mặt và tự ghi trạng thái bước. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `scripts/kiem_bo_cuc.py`: cảnh báo `PHU-DE-CHE-MAT` in thêm một dòng gợi ý theo trường hợp nặng nhất: hạ nhân vật bao nhiêu px (chỉ đổi cảnh đó), hoặc `--cum-y` bao nhiêu để phụ đề nằm trên đầu (đổi cả video). `--json` có thêm `goiY` (`ha`, `yTren`). Con số là ước lượng.
- `scripts/trang_thai.py`: thêm `ghi_tu_dong` và lệnh `tu-dong` (im lặng, không bao giờ làm script gọi thất bại; chỉ ghi khi dự án có `brief.md`; `dang-lam` không đè lên `xong` hay `bo-qua`).
- `scripts/tts.py` (bước 4 xong), `scripts/inject.py` (bước 5 đang làm), `scripts/render.sh` (bản nháp: bước 5 xong; bản cuối: bước 7 đang làm), `scripts/package.py` (bước 8 xong) tự gọi ghi trạng thái. Cổng duyệt (3, 6) và QA, casting vẫn ghi tay.
- Đã thử trên bản sao dự án "Chung cư Hoa Sữa": `kiem_bo_cuc.py` in gợi ý "hạ khoảng 327 px hoặc --cum-y 0,57" cho cảnh 4,1 giây; áp `--cum-y 0,57` cho cả video thì cảnh đó hết cảnh báo nhưng sinh 7 LỖI và cảnh báo mới ở cảnh khác (ông Bảy, cảnh 79,9 giây), nên gợi ý `--cum-y` chỉ hợp video ít nhân vật cùng chiều cao; hạ nhân vật theo từng cảnh thường gọn hơn. `inject.py` ghi bước 5 (cum-ngan, 141 cụm); `trang_thai.py tu-dong`: không hạ bước `xong`, bỏ qua thư mục không có `brief.md` và tệp không tồn tại, bước sai không lỗi; `package.py` ghi bước 8 kèm 2 tệp. Chưa chạy `tts.py` (cần VieNeu) và `render.sh` thật (chỉ thử khối ghi trạng thái, `bash -n`), chưa chạy trọn một video mẫu theo CLAUDE.md.

## [1.44.0] - 2026-12-06

Thêm lặp nhạc của người dùng và đối chiếu số nhịp tiếng động với hình. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `scripts/nhac_lap_nguoi_dung.py PROJECT NHAC.mp3`: lặp một bài nhạc cho vừa độ dài video bằng crossfade công suất đều (`--xfade`, mặc định 4 giây, tối đa 1/4 độ dài bài), vào dần (`--vao`), ra dần (`--ra`), tăng âm ở đoạn cao trào (`--cao-trao A:B`, `--db-cao`), tắt trước cảnh chốt (`--im-truoc`, `--db-im`); ghi `audio/nhac-nen.wav` và `nhac-nen.json`; chuẩn đỉnh về khoảng -0,4 dBFS để các bước trộn sau dùng như `nhac_ghep_2bai.py`.
- `scripts/doi_chieu_nhip.py FILE_TIENG --so-nhip N [--nhip-hinh ... --bat-dau ...]`: đếm nhịp (đỉnh đường bao năng lượng, chỉ numpy) trong một file tiếng động, so với số nhịp trên hình, kiểm từng nhịp hình có tiếng trong `--sai-so` (mặc định 0,15 giây); thoát mã 1 khi lệch.
- `references/am-thanh-kinh-di.md`: thêm bước 2b và 3b.
- Đã thử trên dữ liệu thật của video "Chung cư Hoa Sữa": `nhac_lap_nguoi_dung.py` với bài 66 giây ra 113,7 giây, đỉnh 0,95, mức nhạc cao trào cao hơn đoạn thường khoảng 4 dB và đoạn cảnh chốt thấp hơn khoảng 27 dB so với đoạn trước đó (đo RMS), vào dần và ra dần đúng. `doi_chieu_nhip.py` trên file gõ cửa gốc: đếm 5 nhịp, `--so-nhip 3` báo LECH (mã 1), `--so-nhip 5` báo KHOP. Trên đoạn s17 của `tieng-dong.wav` đã cắt lại: đếm ra 5 nhịp thay vì 3, mỗi nhịp 1 và 2 của hình kéo theo một cú phụ cách khoảng 0,2 giây, nên lần cắt lại trước đó chưa đạt (xem mô tả PR). Chưa nghe lại bằng tai, chưa chạy trọn một video mẫu theo CLAUDE.md.

## [1.43.0] - 2026-12-06

Thêm script ghép hình mới với tiếng của bản cuối cũ. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `scripts/ghep_hinh_giu_am.sh HINH_MOI AM_CU OUT`: lấy luồng hình của bản render mới (thường là bản không nhạc) và luồng tiếng của bản cuối cũ đã trộn nhạc và chuẩn âm, ghép bằng `ffmpeg -c copy` (không mã hóa lại nên âm lượng giữ nguyên). Từ chối khi OUT trùng file vào hoặc thiếu luồng; cảnh báo khi hình và tiếng lệch quá 0,3 giây. Ghi ra file tạm rồi đổi tên.
- `SKILL.md`: thêm bước 1d ghi khi nào dùng (chỉ đổi lớp hình, lời đọc và nhạc không đổi).
- Đã thử: các clip tổng hợp ffmpeg (hình 320x240 5 giây với tiếng AAC): ghép ra đúng một luồng h264 và một luồng aac; lệch độ dài 4 giây thì cảnh báo; OUT trùng file vào, file hình không có tiếng, thiếu tham số đều dừng mã 1. Ngoài đời đã làm đúng thao tác này bằng tay trên video "Chung cư Hoa Sữa" (hình 113,47 giây, tiếng 113,60 giây, `check_output.py --chuan-am` ĐẠT, -14,0 LUFS). Chưa chạy script này trên video thật và chưa chạy trọn một video mẫu theo CLAUDE.md.

## [1.42.0] - 2026-12-06

Sửa bốn vướng gặp khi làm video "Chung cư Hoa Sữa". Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `scripts/render.sh`: dừng ngay với [LOI] nếu thư mục build có file `.html` gốc khác `index.html` mang `data-composition-id` (vd bản sao lưu `index.tung-tu.html`), vì lint sẽ báo `multiple_root_compositions` và render dừng.
- `agents/dung-canh.md`: dặn để bản sao lưu ngoài `build/`.
- `SKILL.md`: ghi cách chờ render nền (lệnh nền báo "Done" ngay; dò `pgrep` mỗi 10 giây rồi đọc log).
- `scripts/nhac_kinh_di.py`: bỏ cảnh `s33` gán cứng, lấy cảnh cuối trong `scenes.json`; `--diem` mặc định lấy theo `nhip` (5 rise, 6 hit, cảnh cuối hit0) như docstring đã mô tả; cảnh trong `--diem` không có thì cảnh báo và bỏ qua thay vì `KeyError`. Lưu ý: mặc định cũ (`s02:rise,...,s33:hit0`) chỉ hợp video "Xóm đếm bát"; muốn giữ thì truyền `--diem`.
- `scripts/khuon_canh.py`: `casting.json` không có khóa `vai` thì báo [LOI] kèm các khóa hiện có, thay vì lặng lẽ bỏ qua casting (gặp khi đặt khóa `roles`).
- Đã thử: `render.sh` với thư mục có `index.bak.html` (dừng, mã 1) và không có (đi tiếp tới lint); `nhac_kinh_di.py --chi-tong-hop` trên dự án giả 16 cảnh không có `s33` (chạy được, kể cả `--diem` có cảnh không tồn tại); `casting_js` với khóa `roles` (báo lỗi) và `vai` (đọc được). Chưa chạy trọn một video mẫu (`setup.sh` đến `check_output.py`) và chưa nghe nhạc tổng hợp mới.

## [1.41.0] - 2026-12-06

Đổi phụ đề mặc định của biến thể "quy luật kỳ lạ" (gồm quy tắc quỷ dị) ở khổ dọc sang cụm ngắn. Chỉ đổi tài liệu, không đổi script, quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `profiles/ke-chuyen.md`: bảng mặc định riêng thêm dòng Phụ đề (`inject.py --cum-ngan`, từ khóa đỏ cả cụm); mục quy tắc chung thay `--tung-tu` bằng `--cum-ngan` kèm lưu ý `tu_khoa` phải khớp chữ phụ đề và đồ vật trượt xuống đáy cảnh dễ đè phụ đề. Brief ghi "phụ đề từng từ" thì vẫn dùng `--tung-tu`.
- `SKILL.md`: ghi cụm ngắn là mặc định của biến thể này; mục phụ đề từng từ trừ biến thể này.
- Đã thử: video "Chung cư Hoa Sữa" (quy tắc quỷ dị, chibi tay chân que, khổ dọc, 32 cảnh, 113,6 giây): `--cum-ngan` ra 141 cụm, `kiem_bo_cuc.py` đạt, `check_output.py` đạt (-14,0 LUFS), render cuối 608 giây. Chưa chạy `smoke_test.sh` vì không đổi mã. Chưa xem trên điện thoại.

## [1.40.0] - 2026-12-06

Thêm quay 3/4 giả cho chibi và cánh tay động cho tay hộp. Không đổi dàn nhân vật khóa (roster, màu da tóc), quy tắc kiểm chứng, bản quyền, không tự đăng.

- `assets/chibi/src/rig.ts`, `assets/chibi/chibi.js` (build lại bằng `tools/build_chibi.sh`, `--check` khớp): thêm `c.look(yaw, giây)`: dịch và ép nét mặt, ép nhẹ đầu và thân, chuyển mượt theo thời gian, độc lập với `face`. Là phép biến đổi phẳng, không phải xoay 3D.
- `assets/boi-canh/chu-boi-canh.js`: thêm `lac` (tay run), `nang` (nâng vật lên, tùy chọn hạ lại), `bam` thêm bàn tay phải nhún theo. `tayHop` giữ tham chiếu cánh tay và bàn tay.
- `references/nhan-vat-chibi.md`, `references/ngon-ngu-hinh-canh-doi-thuong.md`: ghi cách dùng và giới hạn.
- Đã thử: Chrome không giao diện, năm góc `yaw` (0, 0,5, 1, -0,5, -1) trên một vai; tay hộp ở giây lắc, nâng, bấm; tua lui cho ảnh giống hệt ảnh tiến (không lệch pixel); `build_chibi.sh --check` và `smoke_test.sh` đạt. Đã chạy trọn một video mẫu 10,9 giây khổ dọc kiểu chibi (hai vai, `look`, `tayHop` với `len`, `lac`, `nang`): `setup.sh`, `tts.py`, `new_project.sh portrait chibi`, `moc_tu.py`, `inject.py --tung-tu`, `hyperframes check` 0 lỗi, `render.sh` preview 57 giây và final 63 giây, `check_output.py` ĐẠT cả hai bản. Số đo trên clip ngắn gồm cả phần khởi động nên chưa dùng để sửa con số "khoảng 4,5 giây" của kiểu chibi trong tài liệu.

## [1.39.0] - 2026-12-06

Thêm khung quét có số và sao nổ vào `chu-boi-canh.js`. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `assets/boi-canh/chu-boi-canh.js`: `khungQuet` (bốn góc vàng quanh một vùng, thẻ giá trị phía dưới, `so` chạy từ 0 hoặc `the` cố định), `quet` (góc khép vào, thẻ nảy ra, số chạy), `saoNo` (đa giác 12 mũi vàng viền đen, ba nét rung) và `no` (bung ra 0,07 giây, giữ mặc định 0,2 giây, mờ đi).
- `references/ngon-ngu-hinh-canh-doi-thuong.md`, `agents/dung-canh.md`: ghi cách dùng, bỏ ghi chú "chưa có". Ghi chú tua `tl.seek(t, false)` để thấy số chạy giữa chừng khi chụp thử.
- Đã thử: Chrome không giao diện: khung quét ở giây 1,05 (đang hiện), 1,35, 2,0; số giữa chừng "≈ 5.488.xxx" ở giây 1,5 và "≈ 7.000.000đ" ở giây 2,0 khi tua bằng `seek(t, false)`; sao nổ chỉ hiện quanh giây 3,6 và không còn ở 3,45 và 3,9; `node --check` và `smoke_test.sh` đạt. Chưa chạy thử trọn video qua `khuon_canh.py` và render; các ví dụ trong `dung-canh.md` cần kiểm ở video đầu tiên.

## [1.38.0] - 2026-12-06

Nét đỏ tự theo khung phần tử và hướng dẫn dùng nét đỏ, tay hộp trong khuôn cảnh. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `assets/boi-canh/chu-boi-canh.js`: thêm `khoanhQuanh(cha, phanTuDom, o)` và `gachChanQuanh(cha, phanTuDom, o)`, đặt nét theo khung đo được của phần tử có sẵn (không phải đặt tay toạ độ); `gachChan` trả thêm `_y0`.
- `agents/dung-canh.md` (mục Khuôn cảnh): ví dụ `canh.js` cho tờ nội quy (gạch chân, khoanh) và cảnh chèn điện thoại; ghi chú đo khung, `data-giu`, màu tay cho cảnh tối.
- `profiles/ke-chuyen.md` (mục Chữ trong bối cảnh): nhắc các hàm mới cho "quy luật kỳ lạ" và quy tắc quỷ dị.
- Đã thử: Chrome không giao diện, cảnh tối có tờ nội quy: nét gạch chân và khoanh bám đúng hai phần tử `<span>`; tua tới rồi lùi cho cùng hình; cảnh chèn điện thoại cảm ứng với màu tay tối chụp rõ. Chưa chạy thử qua `khuon_canh.py` và render đầy đủ (ví dụ trong `dung-canh.md` chưa chạy trong một dự án thật), nên xem ví dụ là mẫu cần kiểm ở video đầu tiên.

## [1.37.0] - 2026-12-06

Thêm nét bút đỏ vẽ tay và tay hộp cầm vật góc người cầm vào `chu-boi-canh.js`, cho cảnh vật chứng của biến thể "hiểu lầm rồi lật". Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `assets/boi-canh/chu-boi-canh.js`: thêm `khoanh` (vòng khoanh đỏ), `gachChan` (gạch chân đỏ, tùy chọn nét thứ hai), `ve` (nét chạy dần bằng `stroke-dashoffset` với `pathLength = 1`, không đo bằng layout), `tayHop` (hai tay hộp cầm điện thoại phím, điện thoại cảm ứng hoặc hộp hàng có nhãn; `nen: true` thêm lớp tối và vòng sáng), `len` (hai tay trượt lên), `bam` (ngón cái bấm). Tất cả dùng `tl.fromTo` với `immediateRender: false`, không dùng ngẫu nhiên.
- `references/ngon-ngu-hinh-canh-doi-thuong.md`, `agents/dung-canh.md`: ghi cách dùng, bỏ ghi chú "chưa có".
- `tools/smoke_test.sh`: thêm `node --check` cho `chu-boi-canh.js`.
- Đã thử: Chrome không giao diện dựng một trang thử (nền giấy có chữ, một cảnh điện thoại phím, một cảnh hộp hàng), chụp khung hình trước, giữa và sau khi vẽ nét; nét hiện dần đúng, không hiện chấm trước giờ vẽ, tua tới giây 7 rồi tua lùi về 0,5 và 4,25 cho cùng hình như tua xuôi.
- Chưa chạy thử trọn một video qua `setup.sh`, `tts.py`, `render.sh`, `check_output.py`. Nên chạy ở video đầu tiên dùng các hàm này; tọa độ khoanh phải đặt tay đúng chỗ chữ và kiểm bằng ảnh chụp.

## [1.36.0] - 2026-12-06

Thêm biến thể kể chuyện "hiểu lầm rồi lật" và tài liệu ngôn ngữ hình cho truyện đời thường có vật chứng. Chỉ đổi tài liệu và hồ sơ, không đổi mã, script, template, thư viện hay dàn nhân vật. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `profiles/ke-chuyen.md`: biến thể "hiểu lầm rồi lật" (mặc định riêng: 150 giây, một giọng kể, tắt nhạc và tiếng động, phụ đề cụm ngắn; khung 7 nhịp; bảng kiểm 8 điểm; quy tắc riêng).
- `references/ngon-ngu-hinh-canh-doi-thuong.md` (mới): nhịp cắt, vốn cỡ cảnh, cách cài và trả vật chứng, tông màu theo nhịp, hiệu ứng, âm thanh, phụ đề; ghi rõ cái gì làm được với thư viện hiện có và cái gì chưa có (nhân vật quay 3/4, tay hộp góc người cầm, nét khoanh đỏ và quét số).
- `agents/bien-kich.md`: thêm mục 6 (câu chốt lặp câu mở) và mục 7 (vật chứng nhìn được) vào "Lối kể giữ người xem"; `agents/dung-canh.md` trỏ tới tài liệu mới; `SKILL.md` ghi biến thể.
- Nguồn: một clip TikTok khổ dọc 576x1024, 158,7 giây do người dùng gửi (2026-12-06). Đo bằng ffmpeg, numpy/scipy và faster-whisper medium, là ước lượng. Chỉ học cách dựng truyện và hình; không dùng nhân vật, tiền đề, câu chữ, biển hiệu hay thẻ cuối của clip.
- Chưa chạy thử trọn một video theo biến thể này (không đổi mã nên không có bước kỹ thuật nào mới), nên các mặc định riêng của biến thể là đề xuất từ một clip mẫu, cần điều chỉnh sau video đầu tiên.

## [1.35.0] - 2026-12-06

Thêm kiểu phụ đề cụm ngắn. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `scripts/inject.py`: thêm `--cum-ngan` (kèm `--max-tu`, mặc định 3, và `--cum-y`, mặc định 0.74). Phụ đề đốt vào hình thành cụm 1-3 từ, một dòng, hiện đúng lúc tiếng đầu cụm bắt đầu và cắt cứng sang cụm kế; chữ trắng đậm, bóng đổ mềm thay viền dày; cụm có từ khóa (`tu_khoa`) tô đỏ. Ngắt cụm sau dấu câu, khi vào hoặc ra từ khóa, hoặc đủ số từ; cụm một từ không dấu câu gộp vào cụm kế. `phu-de.srt` vẫn là dòng đầy đủ như thường. Cần mốc từng tiếng (`moc_tu.py`, tự tính khi chạy). Không dùng chung kiểu đổi màu từng từ của `--tung-tu`.
- Ý tưởng lấy từ cách chạy chữ của một clip TikTok Roblox 9:16 (tài khoản rotoichoi) mà người dùng gửi làm mẫu; chỉ học cách làm chữ, không dùng hình hay nhân vật của clip. Cụm 1-3 từ, một dòng, cắt cứng và màu đỏ cho từ khóa đo từ clip; cỡ chữ 80px và vị trí 74% là chọn của studio (mẫu để khoảng 68%, hạ xuống để không đè nhãn trong cảnh).
- `tools/smoke_test.sh`: thêm ca kiểm cắt cụm và tô từ khóa của `--cum-ngan`.
- `SKILL.md`, `README.md`: ghi cách dùng.
- Đã chạy thử trên video thật "Tiệm tóc nửa đêm" (chibi tay chân que, khổ dọc, 48 cảnh, 139,6 giây): `inject.py --cum-ngan` sinh 227 cụm, `kiem_bo_cuc.py` 0 lỗi, chụp khung hình chữ đọc rõ. Kết quả render cuối và `check_output.py` ghi ở phần mô tả PR. Chưa nghe hay xem chạy bằng mắt người trên điện thoại.

## [1.34.0] - 2026-12-06

Thư viện âm thanh CC0 đầu tiên cho skill, đăng lên Release riêng như mô hình giọng đọc. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `assets/am-thanh/am-thanh-cc0.json`: danh mục 303 file của 5 gói Kenney (RPG Audio, UI Audio, Digital Audio, Music Jingles, Casino Audio). Giấy phép CC0 kiểm ngày 2026-12-06 trên trang gốc từng gói (kenney.nl/assets/rpg-audio, ui-audio, digital-audio, music-jingles, casino-audio). File lấy từ bản sao công khai `ismetcabbar9-oss/kenney-audio-assets` ghim commit `b7729283e47d38f203d85560cfda5b2c1fd6fc7e`; ghi kích thước, sha256, thời lượng từng file. Xem mục sửa bên dưới: danh mục sau cùng lập theo zip gốc của Kenney.
- `tools/publish_am_thanh.sh` và `.github/workflows/am-thanh.yml`: tải đủ các file, kiểm sha256, đăng lên Release `am-thanh-cc0-v1` khi danh mục đổi trên `main` (cùng cách với `voice-models.yml`, không đụng Release `latest`).
- `scripts/lay_am_thanh.py`: tải về `PROJECT/audio/thu-vien/<gói>/` từ Release, không được thì từ bản sao ghim commit; kiểm kích thước và sha256, in dòng credits. File âm thanh không nằm trong git.
- `scripts/sfx_kinh_di.py`: thêm loại `mau:<gói>/<tên>` để đặt tiếng thật vào sự kiện.
- README mục Ghi công, `references/am-thanh-kinh-di.md`.
- Đã thử: `publish_am_thanh.sh --chi-tai` tải đủ 303 file và khớp sha256 từng file; `lay_am_thanh.py` tải được khi Release chưa tồn tại (dùng đường dự phòng), tên không có báo lỗi, `--danh-sach`; đặt 3 sự kiện `mau:` vào `sfx_kinh_di.py` chạy xong. `bash -n` và `ruff` đạt. Chưa chạy bước đăng Release (workflow chạy sau khi gộp vào `main`), chưa thử tải qua đường Release, chưa nghe thử bằng tai và chưa dựng video mới với tiếng thật.
- Sửa sau khi soát PR:
  - Đối chiếu với zip chính thức tải tay từ kenney.nl (kenney.nl chặn tải tự động: HTTP 403 ở `download-link`, sau hộp mời ủng hộ). Zip gốc mỗi gói có thêm `Preview.ogg`, nên số "thừa" ở bản sao (RPG 51/50, UI 51/50, Digital 62/60, Casino 54/50) chỉ là do trang gốc không đếm file này; không có file lạ. Nhưng chỉ RPG trùng từng byte với bản sao; UI, Digital khác byte cùng tên, Casino khác byte và đổi tên (`cardFan1` thành `card-fan-1`...). Danh mục lập lại theo zip gốc (RPG 51, UI 51, Digital 62, Jingles 85, Casino 54 file), ghi `zip_goc` (tên, kích thước, sha256 zip, ngày đối chiếu, sha256 từng file); file trùng bản sao mang `ban_sao: true`. Jingles: lần tải đầu bị cụt; bản tải lại đủ, 85 file trùng từng byte với bản sao. `kiem_kenney_goc.py` vẫn đọc được zip cụt (chỉ giữ file CRC32 khớp, ghi `zip_bi_cut`) để không phải bỏ cả gói khi tải lỗi.
  - `tools/kiem_kenney_goc.py` (mới): `--zip GOI=FILE.zip [--ghi]` đối chiếu và lập danh mục theo zip gốc (zip phải có `License.txt` ghi CC0); không tham số thì kiểm mọi gói đã đối chiếu (CI, không cần mạng). `am-thanh.yml` chạy bước kiểm trên PR sửa danh mục và trước bước đăng Release; thêm `concurrency`. Kiểm đạt cho cả 5 gói.
  - `publish_am_thanh.sh` (phần Python tách ra `tools/publish_am_thanh_ho_tro.py`): tạo Release trước, rồi lấy file còn thiếu từ zip gốc (`--zip GOI=FILE.zip` trên máy, hoặc zip cùng tên `zip_goc.ten` đính kèm sẵn trong chính Release, cách dùng trong Actions) hoặc từ bản sao nếu `ban_sao`; thiếu nguồn thì báo lỗi kèm tên zip cần đính kèm, không tải gì lên. Nhận đối số ở vị trí bất kỳ, chỉ tải lên file trong danh mục và `SHA256SUMS`. Phiên soát không được tạo Release (API trả 403) nên lần đăng đầu: gộp PR, workflow tạo Release rồi báo thiếu nguồn; đính kèm 5 zip gốc vào Release và chạy lại workflow.
  - `lay_am_thanh.py`: chỉ tải dự phòng từ bản sao với file `ban_sao`; `--danh-sach <gói sai>` báo lỗi.
  - `agents/metadata.md`: `credits.md` ghi Kenney, CC0, trang gốc từng gói khi video có `audio/thu-vien/` hoặc sự kiện `mau:`.
  - `sfx_kinh_di.py`: kiểm mọi sự kiện `mau:` trước khi trộn (tên có trong danh mục, file đã tải, có `soundfile`), báo `[LOI]` kèm lệnh `lay_am_thanh.py --ten ...`; `--danh-sach` nhắc loại `mau:`.
  - Đã thử: `kiem_kenney_goc.py` với 4 zip gốc; `publish_am_thanh.sh --chi-tai --zip ...` gom đủ 303 file từ 5 zip gốc, `sha256sum -c` đạt; giả lập `gh` với Release có 5 zip đính kèm: lần đầu tải lên 303 file và `SHA256SUMS`, lần hai không tải gì, thiếu zip thì báo đúng gói; `sfx_kinh_di.py` trên dự án giả (tên sai, thiếu gói, chưa tải, trộn 2 mẫu `.ogg` 44,1 kHz stereo và 22,05 kHz mono cùng 1 tiếng tổng hợp); `bash -n`, `ruff` theo luật CI. Chưa đăng Release, chưa chạy trọn video mẫu theo `CLAUDE.md`, chưa nghe thử bằng tai.
- Đã duyệt nhưng không thêm: `hipdiscovery/Free-Sound-Effects` (100 file giao diện Kenney), `ignition-bench/sound-library` (73 file khoa học viễn tưởng Kenney), `soundza/soundkit` (âm thanh nhúng trong mã TypeScript), `sfxmint/sfxmint-mcp` (4 file giao diện): không hợp thể loại kinh dị. Chưa tìm được nhạc kinh dị CC0 đã xác minh trên GitHub.

## [1.33.0] - 2026-12-06

Thư viện âm thanh cho video kinh dị, rút từ video "Xóm đếm bát" (người dùng chấm âm thanh 4/10 ở bản đầu, yêu cầu giọng và nhạc ám hơn, nhạc ăn theo truyện và có tiếng động hợp kịch bản). Thêm mới, không đổi script cũ; quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng giữ nguyên.

- `scripts/sfx_kinh_di.py`: 14 loại tiếng động tổng hợp bằng code (chạm bát, kéo ghế, cào sứ, cửa kẽo kẹt, hơi thở, tim đập, đèn chập chờn, nồi sôi...) đặt theo từ trong lời đọc; sự kiện đọc từ `PROJECT/sfx-kinh-di.json`.
- `scripts/nhac_kinh_di.py`: lớp nhạc nhấn tổng hợp (drone lệch, tim đập, hộp nhạc lệch tông, riser, hit) theo `nhip`.
- `scripts/nhac_ghep_2bai.py`: ghép hai bài nhạc do người dùng cung cấp (nền đều và cao trào) theo nhịp kịch bản. Chỉ khi người dùng yêu cầu rõ; không đóng gói file nhạc.
- `scripts/mix_kinh_di.py`: trộn giọng hạ tông cộng thì thầm, nhạc ép theo lời đọc, tiếng động không bị ép.
- `assets/am-thanh/danh-muc.json`, `assets/am-thanh/mau-su-kien-xom-dem-bat.json`, `references/am-thanh-kinh-di.md`.
- Thử trên bản sao dự án Xóm đếm bát từ các script trong repo: `sfx_kinh_di.py` ra đúng file đã giao (cùng md5), chuỗi `nhac_kinh_di.py`, `nhac_ghep_2bai.py`, `sfx_kinh_di.py`, `mix_kinh_di.py`, `chuan_am.sh`, `check_output.py` cho -14,1 LUFS, -1,4 dBTP, ĐẠT. Chưa chạy lại từ đầu `setup.sh`, `tts.py`, `render.sh` vì chỉ thêm script ở bước âm thanh.
- Chưa thêm thư viện âm thanh tải ngoài (chưa kiểm giấy phép từng file, chưa có sha256). Thêm sau theo `CLAUDE.md`.

## [1.32.1] - 2026-12-06

Gọn `SKILL.md` (giảm khoảng 4 KB), chỉ đổi tài liệu; không đổi script, template, quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- Chuyển nguyên văn sang `references/chi-tiet-buoc.md`: phần ghi thêm vào brief theo kiểu hình ở bước 0, thư viện hồ sơ vai và tính cách, dặn biên kịch cho `ve-tay` và `ve-net`, chi tiết `soat_canh.py`, vân tay và đọc lại ở bước 4, trình tự chế độ dịch. `SKILL.md` giữ tóm tắt và trỏ về file này.

## [1.32.0] - 2026-12-06

Bài học từ video "Thị trấn Một Trăm Chữ" (khổ dọc, chibi tay chân que, 42 cảnh, 142,7 giây).

- `assets/boi-canh/khuon-canh.js`: `cam` giới hạn zoom theo khung bao của tất cả vật giữ (trước đây xét từng vật nên hai nhãn ở hai bên vẫn bị cắt); `nhan` đặt `data-giu` ở phần chữ có khung thay vì cả hộp rộng; thêm tùy chọn `nguoi` giữ nhân vật theo chiều ngang. Video cũ dựng lại bằng bản này có thể zoom ít hơn.
- `scripts/kiem_bo_cuc.py`: không tính chùm sáng đèn pin vào thân nhân vật (trước đây báo nhầm `NGUOI-BI-CAT`).
- `agents/dung-canh.md`: cách dùng `nguoi`, chỗ đặt vai thấp, chỉ chụp lại cảnh vừa đổi, việc phải soát bằng mắt. `profiles/ke-chuyen.md`: soát quy luật ngay ở bước kịch bản.
- `SKILL.md`, `references/nhan-vat-chibi.md`: số đo render chibi video dài.
- Thử trên dự án video nói trên, thay lớp bọc máy quay viết riêng bằng `cam(..., { nguoi: true })`: `kiem_bo_cuc.py` từ 21 LỖI (thư viện cũ) xuống ĐẠT.

## [1.31.0] - 2026-12-06

Chế độ "bi nhạc", rút từ một clip TikTok người dùng gửi (576x1024, phần nội dung khoảng 22 giây). Đo trên clip: các cú gõ nằm trên lưới khoảng 0,163 giây, ống sáng ngay sau tiếng, bi giữ gần giữa khung, máy quay bám theo. Chỉ học cách làm: không dùng giai điệu, hình, tên kênh, tạo hình đồ vật của clip.

- Vật liệu `dan-da` (người dùng yêu cầu): phiến đá đẽo, tiếng `da` tổng hợp bằng code. Va chạm tính theo hình thật của thanh dài (chuỗi hình tròn), sửa luôn thanh gỗ có thể đè nhau.
- `scripts/bi_nhac.py` (mới), `profiles/bi-nhac.md`, `references/che-do-bi-nhac.md` (mới); `SKILL.md`: bảng hồ sơ, mục chế độ.
- `tools/smoke_test.sh`: ca đọc cấu hình và dựng đường bi. `README.md`: ghi công.
- Chạy thử đầu cuối khổ dọc và khổ ngang: `bi_nhac.py dung`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT. Số đo ghi trong tài liệu chế độ. Chế độ này không đi qua `tts.py`, `inject.py`, HyperFrames nên không chạy các bước đó.

## [1.30.0] - 2026-12-05

Lối kể rút từ phân tích 4 video TikTok người dùng thích (3 video kiểu "bạn làm ra" công trình, 100 đến 135 giây; 1 video chuyện phát minh bị chê, khoảng 104 giây). Đo bằng ffmpeg (khung hình mỗi 2 giây) và faster-whisper medium: một người kể đọc khoảng 3,5 đến 3,9 tiếng mỗi giây tính cả nghỉ ngắn, hình đổi khoảng 2 giây một lần; là ước lượng. Chỉ học cách dẫn dắt, không lấy chủ đề, câu chữ, nhân vật, hình của các video đó. Chỉ đổi tài liệu; không đổi script, template, quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `profiles/kien-thuc.md`: biến thể tùy chọn "Bạn làm ra": mặc định riêng (100 giây, Hải Đăng 1.0), khung 7 nhịp (nhu cầu, cách cũ thất bại, chuỗi vấn đề và cách giải, trục trặc thật có nguồn, con số chính xác, lộ tên kèm cặp trước và sau, neo về đời thường), lối nói, hình (nhân vật dẫn đường làm thước đo, mặt cắt, con số thành vật đo, ảnh thật chỉ khi người dùng gửi hoặc có giấy phép rõ, dòng nguồn đã đối chiếu), bảng kiểm 8 điểm, trường `bien_the`, `nhip`, cách làm series.
- `profiles/ke-chuyen.md`: biến thể tùy chọn "chuyện phát minh bị chê": khung 6 nhịp (vật lạ, bị chê và cài thói quen, đối thủ thắng trước, điều kiện khắc nghiệt, lật, kết quả đo được); xung đột và lời chê chỉ dùng khi có nguồn, câu minh họa gán cho nhân vật không tên và ghi mục "Tình tiết minh họa".
- `agents/bien-kich.md`: mục "Lối kể giữ người xem" (5 điểm: thước đo đời thường cho số, vấn đề trước đáp án sau, giấu tên đến khi xứng đáng, cài trước dùng sau, kết bằng cách nhìn mới); biến thể "Bạn làm ra" được lặp "thế là", "thì"; ba phương án cấu trúc giữ khung của hai biến thể mới.
- `agents/dung-canh.md`: nhịp hình của biến thể "Bạn làm ra". `SKILL.md`: bảng hồ sơ.
- Chưa chạy thử video theo khung mới. `soat_canh.py` chưa kiểm khung 7 nhịp và 6 nhịp (PR sau nếu dùng nhiều).

## [1.29.0] - 2026-12-05

Giảm token và thời gian cho video dài nhiều cảnh, rút từ video "Thị trấn Để Mai" (175 giây, 43 cảnh chibi, chạy thẳng): dựng cảnh tốn khoảng 294 nghìn token và 82 phút, QA trên bản cuối báo 1 lỗi Chặn và 21 lỗi Nên sửa (phần lớn chữ đè tiêu đề, vật và người bị mép khung cắt khi zoom), phải render bản cuối 17 phút thêm một lần. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `assets/boi-canh/khuon-canh.js` (mới): khuôn dựng cảnh tổng quát hóa từ mã agent đã viết cho video trên: mốc cụm từ (`m`, `at`), lớp sau và trước nhân vật, nhãn, bong bóng lời, vật mang luật kèm bảng số (`vatLuat`: đếm số, vỡ một góc, tan), hiện, ẩn, nảy, rung, bụi, lấp lánh, nhân vật theo casting (kể cả `skin_theo_canh`, chỉ mô phỏng khi đang hiện), và máy quay `cam` tự giữ mọi vật `data-giu` trong vùng an toàn (dưới dải tiêu đề, trên dải phụ đề, cách mép), tự dời khung và giảm zoom khi cần.
- `scripts/khuon_canh.py` (mới): sinh `build/<khổ>/index.html` chibi từ template, `scenes.json` (tiêu đề), `moc-tu.json`, `casting.json` và `PROJECT/tools/canh.js` (thêm `tools/do-hoa.js` nếu có); `--que` cho tay chân que. Agent dựng cảnh chỉ viết từng cảnh.
- `scripts/kiem_bo_cuc.py`: thêm mốc đo mỗi 0,1 giây (`--buoc`, bắt lỗi thoáng qua lúc zoom); mã LỖI mới `CHU-DE-TIEU-DE`, `KHUNG-RA-NGOAI`, `VAT-BI-CAT`, `VAT-DE-TIEU-DE`, `NGUOI-BI-CAT` (người đứng yên mà bị mép cắt; người đang đi vẫn là cảnh báo); chỉ tua tới để nhân vật chibi không phải mô phỏng lại từ đầu (video 175 giây 43 cảnh: khoảng 1.560 mốc trong 6 giây). Chạy lại trên bản dựng trước QA của video trên: 12 LỖI, bắt được lỗi Chặn và 7 lỗi Nên sửa mà QA đã báo; trên bản đã sửa còn 4 LỖI thoáng qua (khoảng 0,1 giây, lúc zoom) mà QA soát theo ảnh mẫu đã bỏ sót.
- Quy trình (`SKILL.md`): chạy thẳng thì không render bản xem trước; QA soát trên ảnh chụp `hyperframes snapshot` giữa mỗi cảnh trước khi render bản cuối, sửa xong mới render một lần; bản cuối chỉ còn kiểm kỹ thuật. Biến thể "quy luật kỳ lạ" kiểu chibi dựng bằng khuôn cảnh. `agents/qa.md`: nhận ảnh chụp trước render, xem contact sheet trước, chỉ mở ảnh từng cảnh ở chỗ nghi lỗi. `agents/dung-canh.md`: mục "Khuôn cảnh". `profiles/ke-chuyen.md`, `references/phu-de-tieng-dong-bo-cuc.md`: cập nhật theo.
- `scripts/new_project.sh`: chép thêm `khuon-canh.js` vào thư mục build. `tools/smoke_test.sh`: ca khuôn cảnh (cú pháp, sinh composition, casting, `--que`, `inject.py`).
- Đã chạy thử đầu cuối (2026-12-05, 2 lõi CPU): video mẫu chibi tay chân que khổ dọc 4 cảnh, 17,1 giây, giọng Hải Đăng: `tts.py`, `new_project.sh ... portrait chibi`, `khuon_canh.py --que`, `inject.py --tung-tu`, `hyperframes check` 0 lỗi, `kiem_bo_cuc.py` ĐẠT, render final 82 giây (khoảng 4,8 giây máy cho 1 giây video, như chibi thường), `check_output.py` ĐẠT; xem ảnh: máy quay zoom 1,6 vẫn giữ bong bóng lời và vật mang luật dưới tiêu đề.
- Chưa chạy: khổ ngang và kiểu hình khác chibi với khuôn cảnh; chưa đo token và thời gian của cả một video dài làm bằng khuôn mới.

## [1.28.0] - 2026-12-05

Phần mã cho biến thể "quy luật kỳ lạ" (tiếp 1.27.0): tô màu từ khóa trong phụ đề, thư viện chữ trong bối cảnh, kiểm khung 8 nhịp. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `scripts/inject.py`: trường `tu_khoa` của cảnh trong `scenes.json` (danh sách cụm chữ như trong phụ đề); các chữ của cụm có màu cố định `--cap-key` (mặc định `#ff4b3e`) suốt dòng, đè lên màu từ đang đọc; chạy cả có và không có `--tung-tu`; cụm vắt qua hai dòng của cùng cảnh vẫn khớp; cụm không thấy thì `[CANH BAO]`. Dự án không có `tu_khoa` thì đầu ra như cũ. `.srt` không đổi. `phu_de_tung_tu.py` (video có sẵn) chưa đọc trường này.
- `assets/boi-canh/chu-boi-canh.js` (mới): `bien` (biển cấm, bảng hiệu; tự xuống dòng ở dấu cách), `roiChu` (các chữ của một cụm rơi xuống), `manHinh` và `demSo` (số chạy, dấu chấm nghìn kiểu Việt), `rung`, `titBao`, `hien`. Tween dùng `fromTo` với `immediateRender: false` nên render từng khung cho cùng kết quả. `scripts/new_project.sh` chép file vào thư mục build ở mọi kiểu hình; composition chỉ nạp khi agent thêm thẻ `<script>`.
- `scripts/soat_canh.py`: khi `scenes.json` có `"bien_the": "quy-luat-ky-la"` (hoặc `--bien-the quy-luat`) thì kiểm trường `nhip` (1 đến 8, không lùi, đủ 8 nhịp), `chia_khoa` (có và nằm trong 20% đầu), cú lật (cảnh đầu nhịp 6) trong 60 đến 80% là `[NEN SUA]`; câu đầu quá khoảng 3,5 giây, "Tôi là..." sau 23%, thang leo dưới 3 cảnh, câu chốt quá 15 tiếng là `[GOI Y]`. Mốc phần trăm theo ước tính lời đọc.
- Tài liệu: `profiles/ke-chuyen.md` (trường riêng của biến thể, từ khóa thay cho quy tắc chỉ dùng màu vàng, chữ trong bối cảnh, ngân sách lời theo số đo mới), `agents/dung-canh.md` (mục "Chữ trong bối cảnh"), `agents/bien-kich.md` (`tu_khoa`), `references/phu-de-tieng-dong-bo-cuc.md`, `SKILL.md`.
- `tools/smoke_test.sh`: ca từ khóa (vắt dòng, hoa thường, dấu câu, cảnh báo, phụ đề thường và `--tung-tu`, dự án không có `tu_khoa` không bị tô) và ca kiểm khung 8 nhịp. Chạy cả bộ: `Tat ca dat.`
- Đã chạy thử đầu cuối (2026-12-05, 2 lõi CPU): video mẫu chibi khổ dọc 10 cảnh, giọng Hải Đăng tốc độ 1.05: `setup.sh`, `tts.py` (16 giây), `new_project.sh ... portrait chibi`, `inject.py --tung-tu` (12 chữ tô từ khóa), `hyperframes check` 0 lỗi (1 cảnh báo `nested_structure_needs_subcomposition` có sẵn của template chibi), `render.sh final` 137 giây cho 30,6 giây video (khoảng 4,5 giây máy cho 1 giây video, như số cũ của chibi), `check_output.py` ĐẠT. Xem ảnh khung hình: biển hiện từ đầu, chữ rơi, số chạy (283 giữa chừng, 1.000 cuối), tít báo, từ khóa đỏ đúng chỗ. Lần render đầu thấy hai lỗi của chính thư viện, đã sửa trước khi commit: `hien` làm phần tử ẩn mãi (tween `set` đè), biển ngắt dòng giữa chữ.
- Số đo giọng: Hải Đăng tốc độ 1.05 đọc 113 tiếng trong 26,1 giây tiếng của 10 cảnh (khoảng 4,3 tiếng mỗi giây, chưa tính khoảng nghỉ); thay con số ước tính 4,4 của 1.27.0.
- Chưa chạy: khổ ngang, kiểu hình khác chibi với `chu-boi-canh.js`; chưa nghe bằng tai.

## [1.27.0] - 2026-12-05

Biến thể "quy luật kỳ lạ" của hồ sơ `ke-chuyen`: thay khung 3 phần bằng khung 8 nhịp và bảng kiểm, rút từ phân tích 3 video TikTok cùng kiểu do người dùng gửi (156 đến 168 giây, khoảng 1,6 đến 1,9 giây mỗi cảnh, một người kể đọc khoảng 4,5 đến 4,8 tiếng mỗi giây; đo bằng ffmpeg và faster-whisper small, là ước lượng). Chỉ học cách dựng truyện, không lấy cốt truyện, nhân vật, hình của các video đó. Chỉ đổi tài liệu; không đổi script, template, quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `profiles/ke-chuyen.md`: mặc định riêng của biến thể (150 giây, dao động 120 đến 165; giọng Hải Đăng tốc độ 1.05; ngân sách lời khoảng 4,4 tiếng mỗi giây, là ước tính cần đo lại); khung 8 nhịp có mốc phần trăm (luật chính, luật phụ có luật chìa khóa, ví dụ hài, "Tôi là...", thang leo 3 nấc, cú lật 65 đến 75%, luật cắn ngược, câu chốt); bảng kiểm 9 điểm ghi vào `kich-ban.md`; quy tắc nhân vật chính không thắng bằng lừa dối; khung hình đầu là hình mạnh nhất của luật; luật hiện thành chữ hoặc số trong bối cảnh; thêm cách gọi biến thể ("thị trấn luật lạ", "Ở thị trấn này...").
- `agents/bien-kich.md`: ngân sách lời theo hồ sơ khi hồ sơ ghi riêng; biến thể giữ khung 8 nhịp ở ba phương án cấu trúc.
- `agents/dung-canh.md`: nhắc khung hình đầu và chữ trong bối cảnh của biến thể.
- `SKILL.md`: bảng hồ sơ ghi cách gọi và mặc định của biến thể.
- Chưa chạy thử video theo khung mới. Tốc độ đọc 4,4 tiếng mỗi giây ở tốc độ 1.05 là tính từ số đo 4,2 ở tốc độ 1.0, chưa đo.
- Chưa làm (PR sau): màu đỏ cố định cho từ khóa trong phụ đề từng từ, mẫu chữ trong bối cảnh dùng lại được, cảnh báo của `soat_canh.py` cho vị trí luật chìa khóa và cú lật.

## [1.26.0] - 2026-12-05

Hồ sơ `ke-chuyen` thêm biến thể tùy chọn "quy luật kỳ lạ", rút từ một video chibi khổ dọc 88 giây. Chỉ đổi tài liệu; không đổi script, template, quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `profiles/ke-chuyen.md`: cấu trúc mở bằng quy luật, kết lật ngược; một người kể; soát trạng thái vật và ngày đêm giữa các cảnh; phụ đề giữ màu nhấn vàng.
- `references/phu-de-tieng-dong-bo-cuc.md`, `agents/dung-canh.md`: ngoại lệ cho mục ít cảnh cắt.
- `SKILL.md`: bảng hồ sơ nhắc tên biến thể.
- Chưa chạy thử riêng sau khi sửa tài liệu. Video gốc làm trên 1.25.0, đạt `check_output.py`; chưa có phản hồi người xem.

## [1.25.0] - 2026-12-05

Chế độ đọc văn bản: người dùng gửi văn bản (trước mắt là truyện, nghe riêng), studio tách chương, làm sạch, lồng tiếng VieNeu và giao MP3 mỗi chương. Loại job riêng trong cùng skill (hồ sơ `doc-van-ban.md`). Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- `scripts/doc_van_ban.py` (mới), hai lệnh. `tach`: trích văn bản (PDF qua `pdftotext`, `.docx`, `.txt`, `.md`), bỏ dòng quảng cáo ngắn, `***`, ký hiệu trang trí, đường kẻ; tìm tiêu đề `Chương N` (tiêu đề có thân dưới 200 ký tự coi là mục lục); nối dòng ngắt cứng thành đoạn; gom đoạn thành cảnh tối đa 700 ký tự; ghi `chuong-NNNN/scenes.json`, `van-ban.txt`, `muc-luc.json`, `cach-doc.md` (đã bỏ gì, chỗ chưa chắc cách đọc), áp `cach-doc.txt` (`chữ => cách đọc`) chỉ vào `scenes.json`. `doc`: chạy `tts.py` từng chương (giữ vân tay: chạy lại chỉ đọc cảnh đã đổi), MP3 mono 96 kbps `loudnorm` -16 LUFS, `danh-sach.m3u`, `--srt` tùy chọn (mốc ước lượng theo số ký tự).
- Giọng mặc định Hải Đăng (quyết định 2026-11-14); `--giong` đổi giọng.
- `profiles/doc-van-ban.md`, `references/che-do-doc.md`, `SKILL.md` (bảng hồ sơ, mục chế độ, tham khảo, mô tả đầu file). `tools/smoke_test.sh`: ca `doc_van_ban.py tach`.
- Không tự chuẩn hóa số, ngày, đơn vị, viết tắt: VieNeu 3.8.4 đã làm (đo trên `normalize_to_chunks_v3_with_gaps`). Riêng `***` VieNeu đọc "sao sao sao" nên script bỏ.
- Đã chạy thử (2026-11-20, 2 lõi CPU, VieNeu int8, giọng Hải Đăng, tốc độ 1.0): PDF 8939 trang (truyện dài), `tach` toàn quyển 10 giây tìm 2094 tiêu đề chương; chương 1 (15 695 ký tự, 28 cảnh): `tts.py` và MP3 mất 9 phút 24 giây cho 13 phút 19 giây âm thanh (khoảng 0,70 giây máy cho 1 giây âm thanh, gồm tải mô hình), MP3 9,6 MB, `.srt` 25 KB. Chưa nghe bằng tai.
- Giới hạn: nhiều giọng theo nhân vật và video chữ chạy theo lời chưa làm; quyển dài phải đọc theo khoảng chương; ngưỡng nối đoạn (dòng ngắn hơn 0,8 độ dài dòng dài nhất, tính theo phân vị 90) chỉnh trên một quyển truyện, chưa thử `.docx` thật và văn bản không ngắt dòng cứng; `cach-doc.md` chỉ liệt kê chỗ nghi ngờ, không tự sửa.
- Chưa chạy: `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `check_output.py` (không chạm các bước này).
- Sửa sau rà soát (2026-12-05): `tach` theo đợt không còn ghi đè `muc-luc.json` (mục lục liệt kê mọi chương, `da_tach`), `doc` báo lỗi khi chương chưa tách hoặc khoảng không có chương thay vì "Xong 0 chuong"; số chương trùng (mỗi quyển đếm lại) dùng số thứ tự 1..N thay vì ghi đè thư mục; số La Mã đổi ra số thường; mốc `.srt` không còn ra `,1000`; `.srt` hiện chữ gốc (trường `goc` trong `scenes.json`); báo rõ khi thiếu `pdftotext`. `tools/smoke_test.sh`: ca `5e` cho các lỗi này.
- Số phiên bản: PR này ban đầu ghi 1.24.0, trùng với bản ve-net; đã gộp bản ve-net (1.24.0) vào và nâng chế độ đọc lên 1.25.0.
- `tools/smoke_test.sh`: sửa lỗi có sẵn trên `main` làm ca `goi-y-gop` dừng sớm. Nguyên nhân: `lệnh | grep -q` cho `grep` thoát ngay khi khớp, Python in tiếp vào ống đã đóng nên báo `BrokenPipeError`, `pipefail` biến cả dòng thành lỗi. Sáu dòng cùng kiểu (`liet-ke`, hai dòng `goi-y-gop`, `ap_sua_srt`, `kiem_loi_doc`, `check_output --help`) nay lấy hết đầu ra vào biến rồi mới `grep`; dòng `goi-y-gop ... d005` trước đây `grep -q ... && loi` có thể lọt im lặng, nay là `! grep -q`. Chạy cả bộ: `Tat ca dat.`

## [1.24.0] - 2026-12-05

Kiểu `ve-net`: ba sửa đổi rút ra từ một video thật 8 cảnh khổ dọc, nơi QA thấy chữ bị nét đè, nét cuối vừa vẽ xong đã mờ và khung đầu gần như giấy trắng. Không đổi lịch vẽ của composition cũ, không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `ve_net_kiem_tra.sh` thêm dòng `[GOI Y]` (không làm thoát mã 1): hình vẽ xong đứng yên dưới 0,8 giây trước khi cảnh mờ hoặc chuyển; chữ `S.text` bị nét cùng cảnh chạy ngang qua.
- `venet.js`: báo cáo thêm `giu` (giây đứng yên) và `de_chu`; thêm `S.san(fn)` cho nét, chữ có sẵn từ khung đầu của cảnh.
- `references/ve-net.md`, `agents/dung-canh.md`.
- Đã chạy thử (2026-12-05, 2 lõi CPU): video mẫu 2 cảnh khổ dọc 8,2 giây: `setup.sh`, `tts.py`, `new_project.sh ... venet`, `inject.py`, `hyperframes check` 0 lỗi, `render.sh preview` 25 giây, `check_output.py` ĐẠT; khung 0 có tiêu đề. Trên composition của video thật: 3 gợi ý đứng yên ngắn; trả nhãn bị đè về vị trí cũ thì script báo đúng nhãn đó. `tools/smoke_test.sh` đạt (chưa có ca riêng cho venet vì cần trình duyệt).
- Chưa chạy: khổ ngang, render bản final. Chưa bắt chữ viết tay `S.write` và chữ đè chữ.

## [1.23.0] - 2026-11-20

Chế độ dịch: rà lại khâu dịch và phụ đề bằng chạy thật trên hai clip, sửa ba lỗi và gọn quy trình. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật, không tự đăng.

- Lỗi đã sửa:
  - Chỗ chọn ở cổng duyệt bản chép không có cách ghi lại, nên lời gốc trong `ban-dich.json` vẫn sai và phụ đề song ngữ hiện "Bend the day...", "port panini". Thêm `phu_de_dich.py sua` (`--thay CU=MOI`, `--goc`), lưu lời Whisper cũ ở `goc_whisper`.
  - Lời FireRed nghe được ở khoảng trống ("here's some asmr typing") không thêm được thành đoạn. Thêm `phu_de_dich.py them` (chặn chồng đoạn).
  - Gợi ý gộp của `kiem` bỏ qua người nói (clip Trung: gợi ý gộp câu của mẹ vào câu của bé). Nay chỉ gợi ý gộp khi cùng người nói (hoặc chưa gán), kèm lệnh `gop`.
- Quy trình mới: `duyet-chep` gộp cờ Whisper, `KHÁC` của FireRed, chỗ khác chữ trên hình, lời trong khoảng trống thành một bảng `dich/duyet-chep.md` kèm lệnh áp sẵn từng lựa chọn (bỏ phụ đề chữ Hán khi lời gốc không phải chữ Hán), tạo `ban-dich.json`; `nguoi` gán người nói theo khoảng mã; `goi-y-gop` (gộp mảnh câu trước khi dịch, giới hạn theo thời gian đọc hai dòng của khổ hình) và `gop` (chặn khác người nói, không liền nhau); `nhap` nạp bản dịch từ file `ID<TAB>dịch`; `bang` tạo `dich/ban-dich.md` cho cổng duyệt bản dịch. Lượt kiểm dịch ghi `dich/kiem-dich.md` theo mẫu cố định, trọng tài chỉ nhận dòng bất đồng. `chu_tren_hinh.py` in `[TIEP]` lệnh `duyet-chep`. Giao `ban-dich.md` thay `chep-goc.md`.
- `references/che-do-dich.md` (bước 2 đến 7, phân vai, số đo; bỏ dòng "Bản này (1.14.0)" đã cũ), `profiles/dich.md`, `SKILL.md`. `tools/smoke_test.sh`: ca cho từng lệnh mới, cập nhật ca gợi ý gộp. Đã đạt; `ruff F,E9` sạch.
- Đã chạy thử đầu cuối (2026-11-20, 2 lõi CPU): vlog Anh 143 giây 1280x720: `duyet-chep` 6 chỗ cần chọn, 1 khoảng trống có lời; áp 4 `sua`, 1 `them`; `goi-y-gop` 10 gợi ý, 29 đoạn còn 19; `kiem` 0 cảnh báo (bản cũ 8); `ghi --song-ngu --che-day 0.2` 48 giây, dòng gốc đã sửa. Hội thoại Trung 27,6 giây 1080x1920, hai người nói: 19 đoạn còn 14, cảnh báo 18 xuống 3, không gộp lẫn người nói; `ghi` 20 giây.
- Giới hạn: ngưỡng gộp (1,2 giây, cách 0,3 giây, 6 giây) chỉnh trên hai clip; lời tiếng Trung của Whisper không có dấu câu nên chỉ gộp theo độ ngắn. Bản dịch trong lần thử do điều phối viết, chưa có người biết tiếng Trung kiểm.
- Chưa chạy: `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `check_output.py` (không chạm các bước này).

## [1.22.0] - 2026-11-20

Chế độ dịch: đọc chữ trên hình (phụ đề cứng, thực đơn, biển hiệu) để đối chiếu bản chép, bắt lỗi hai mô hình cùng nghe sai mà kiểm chéo bỏ lọt (vlog thử: Whisper và FireRed cùng nghe "port panini", phụ đề cứng ghi "pork panini"). Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `scripts/chu_tren_hinh.py` (mới): RapidOCR 3.10.0, mô hình PP-OCRv6 small đi kèm gói. Thăm dò 5 khung, không có chữ thì dừng. Có chữ thì đọc khung giữa mỗi đoạn Whisper (đoạn dài hơn 4 giây thêm khung 1/4, 3/4). Mỗi dòng chữ so với lời đoạn trước, đoạn này, đoạn sau nối lại; khớp khi trùng ít nhất 3 từ (tiếng Trung 4 chữ) và 60% số từ của dòng; chỉ báo chỗ thay thế ngắn. Cùng cách tách từ với `chep_loi_firered.py`; ghi kèm chỗ `KHÁC` của FireRed nếu có. Ra `dich/chu-tren-hinh.md` và `.json`, gồm danh sách dòng chữ không khớp đoạn nào (thực đơn, biển hiệu).
- Đã thử Tesseract 5.3.4 có sẵn trong workspace trên cùng khung: ra chữ vụn ở cả phụ đề Anh lẫn Trung, không dùng. `rapidocr_onnxruntime` 1.4.4 không cài được trên Python 3.13.
- `scripts/setup.sh --dich` cài thêm `rapidocr==3.10.0`. `chep_loi_firered.py` in dòng `[TIEP]` kèm lệnh đọc chữ; `chep_loi_goc.py` in lệnh đó khi ngôn ngữ không phải zh, en.
- `references/che-do-dich.md` (bước 1c, mục "Đọc chữ trên hình", phân vai), `profiles/dich.md`, `SKILL.md`, `README.md` (mục Ghi công: RapidOCR, PaddleOCR, Apache-2.0 theo `LICENSE`, `MODEL_LICENSES.md` trong gói). `tools/smoke_test.sh`: ca `so_dong` (port/pork, thực đơn trùng ít, ngưỡng tiếng Trung), `moc_doc`. Đã đạt; `ruff F,E9` sạch.
- Đã chạy thử: `setup.sh --dich`; chuỗi `chep_loi_goc.py`, `chep_loi_firered.py`, `chu_tren_hinh.py` trên vlog tiếng Anh 143 giây 1280x720: 31 khung, 25/29 đoạn có dòng phụ đề khớp, 3 đoạn khác chữ (`port / pork`, `decided / decide`, `napoli / naples`), 36 giây. Hội thoại tiếng Trung 27,6 giây 1080x1920 không phụ đề: 0 báo nhầm, 37 giây. Clip 16 giây không chữ: dừng sau thăm dò, 12 giây.
- Giới hạn: phụ đề cứng có thể viết khác lời nói (thực đơn vlog thử ghi "napoli", phụ đề ghi "Naples"); chữ chỉ hiện ở khung không đọc thì lọt; chưa thử chữ viết tay, phụ đề chạy chữ, video tối.
- Chưa chạy: `tts.py` câu dài, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `check_output.py` (không chạm các bước này).

## [1.21.0] - 2026-11-20

Chế độ dịch: kiểm chéo bằng FireRedASR2 thành bước mặc định với tiếng Trung, tiếng Anh; so theo từ, ghi rõ chỗ khác; nghe lại khoảng Whisper không có lời; phân vai agent. Rút từ phép đo trên 3 clip (Trung 27,6 giây, Anh 143 giây có phụ đề cứng để đối chiếu, clip 16 giây chưa rõ ngôn ngữ). Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `scripts/chep_loi_firered.py`: so `KHÁC` bằng gióng hàng (difflib) lời Whisper của cả cụm với bản FireRed của cụm, tách từ (tiếng Anh theo từ, tiếng Trung theo chữ) thay cho kiểm chuỗi chữ liền. Trước đây "bend" lọt vì nằm trong chuỗi "spend". Chỗ khác vắt qua ranh giới hai đoạn được tách theo đoạn; FireRed nghe thêm từ ở ranh giới thì gán cho đoạn trước; chỉ khác cách tách từ ("beef balls" / "beefballs") coi là khớp. Nhãn "trợ từ" giữ như 1.19.1. Cột mới "Chỗ khác" (`Whisper / FireRed`), trường `cho_khac` trong JSON.
- Cùng file: nghe lại khoảng trống (`khoang_trong` của `chep-goc.json`) theo cửa sổ 8 giây, ghi lời nghe được ở mục riêng (trường `khoang_trong`, `phien_ban` 2). Bỏ `<sil>`, tiếng đệm, trợ từ, lặp một hai từ từ 6 lần trở lên. Đo trên đoạn gõ phím của vlog: cửa sổ 30 giây chỉ ra `<sil>`, 14 giây ra câu đúng kèm "LA LA LA..." lặp, 6 đến 10 giây ra đúng "HERE'S SOME ASMR TYPING" (câu Whisper có VAD bỏ).
- `scripts/setup.sh --dich` cài luôn `sherpa-onnx`, `opencc` (khoảng 50 MB); `--firered` giữ lại, giống `--dich`. `scripts/chep_loi_goc.py` in dòng `[TIEP]` kèm lệnh kiểm chéo khi ngôn ngữ là `zh` hoặc `en` và không phải hỏi lại.
- `references/che-do-dich.md`: bước 1b kiểm chéo, cổng duyệt gửi kèm `chep-firered.md`, mục "Phân vai" (agent chép lời haiku chỉ chạy script, dịch sonnet, kiểm dịch và trọng tài sonnet, opus khi nội dung sức khỏe, thủ tục), số đo. `profiles/dich.md`, `SKILL.md`: như trên; `SKILL.md` ghi thêm ngoại lệ dùng opus cho kiểm dịch, trọng tài của chế độ dịch (người dùng đồng ý 2026-11-20). `large-v3` vẫn là tùy chọn.
- `tools/smoke_test.sh`: ca `bend / spend`, tách từ, chỗ khác vắt qua hai đoạn, tiếng đệm FireRed nghe thêm, lọc khoảng trống. Đã đạt; `ruff F,E9` sạch.
- Đã chạy thử: `setup.sh --dich`; `chep_loi_goc.py` rồi `chep_loi_firered.py` trên vlog tiếng Anh 143 giây: 5 đoạn `KHÁC`, mỗi chỗ có một bên sai so với phụ đề cứng (`vlog / blog`, `bend / spend`, `decided / decide`, `randomly / readily`, `napoli / naple`), 1 khoảng trống có lời ("here's some asmr typing"), không báo nhầm, chạy 139 giây; hội thoại tiếng Trung 27,6 giây: 6 đoạn `KHÁC`, chạy 39 giây; clip 16 giây: `[CAN HOI]`, `chep_loi_firered.py` dừng vì `jw` ngoài danh sách.
- Giới hạn: lỗi cả hai mô hình cùng sai không bắt được ("port panini", phụ đề ghi "pork"); vẫn phải đối chiếu chữ trên hình. Clip tiếng Trung chưa có người biết tiếng Trung nghe kiểm.
- Chưa chạy: `tts.py` câu dài, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `check_output.py` (không chạm các bước này); `phu_de_dich.py` sau bước kiểm chéo (không đổi).

## [1.20.0] - 2026-11-20

Chế độ dịch: thêm nhận dạng ngôn ngữ bằng FireRedLID (tùy chọn `--lid`) để đối chiếu với Whisper, rút từ phép đo kiểm chéo trên 3 clip (Trung 27,6 giây, Anh 143 giây, clip 16 giây chưa rõ ngôn ngữ). Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `assets/lid-models.json` (mới): danh mục FireRedTeam/FireRedLID ghim revision `1bb4d285c8456429385d9c0810300df4297bc11b`, kích thước và sha256 từng file (sha256 của `model.pth.tar` khớp mã LFS trên Hugging Face); `model.pth.tar` (3.550.103.418 byte) lớn hơn giới hạn 2 GiB mỗi file của release nên chia ba phần (`split -b 1500M -d -a 2`). Release riêng `lid-firered-1bb4d28`, không gộp vào release ASR đã đăng.
- `.github/workflows/lid-models.yml` (mới); `tools/publish_asr_models.sh` nhận thêm tham số danh mục (mặc định vẫn là `asr-models.json`), lấy `release_title`, `release_notes` từ danh mục nếu có, không có thì giữ lời ghi cũ của bộ ASR. Workflow `asr-models.yml` sẽ chạy lại một lần sau khi gộp vì script đổi: release ASR đã có đủ file nên chỉ báo `[CO SAN]`, không tải lên gì.
- `scripts/lay_asr.py`: đọc cả `asr-models.json` và `lid-models.json`, thêm bản `lid`; mỗi danh mục dùng release của mình.
- `scripts/vendor/fireredlid/` (mới): mã suy luận chép nguyên bản, không sửa, từ FireRedTeam/FireRedASR2S commit `4e7d9aaf` (Apache-2.0); nguồn và sha256 từng file trong `NGUON.md`. CI không chạy ruff trên thư mục này (`package.yml` thêm `--extend-exclude`), vì mã gốc có vài biến, import không dùng. `.gitignore` mở lại `vendor/fireredlid/models/` (luật `models/` dành cho mô hình tải về đã chặn thư mục mã này).
- `scripts/nhan_dang_lid.py` (mới): chạy FireRedLID trên các khúc có tiếng nói (cắt tối đa 30 giây, bỏ phần dưới 1 giây), chỉ tính khúc độ tin từ 0,8, cộng thời lượng theo ngôn ngữ. Nạp checkpoint bằng `torch.load(mmap=True)`: nạp theo cách gốc bị hủy vì tràn bộ nhớ (OOM) ở workspace 7 GB.
- `scripts/chep_loi_goc.py --lid`: chạy `nhan_dang_lid.py` ở tiến trình riêng trước khi nạp Whisper; FireRedLID chọn khác Whisper hoặc không có khúc tin cậy thì `[CAN HOI]`. Ghi `dich/lid.json`, `ngon_ngu.lid` trong `chep-goc.json` và một dòng trong `chep-goc.md`. Bỏ qua khi có `--ngon-ngu`. VAD nay chạy trước khi nạp Whisper (không đổi kết quả).
- `scripts/setup.sh --lid`: như `--dich`, thêm `torch==2.15.0`, `kaldiio==2.18.1`, `kaldi_native_fbank==1.23.3` (ghim, kiểm chứng 2026-11-20). Torch từ pypi kéo theo các gói CUDA (khoảng 4 GB) vì `download.pytorch.org` bị chặn; đã thử cài `torch --no-deps` thì `import torch` lỗi thiếu `libcudart.so.13`.
- `references/che-do-dich.md`, `SKILL.md`, `README.md` (mục Ghi công): tài liệu, số đo, giới hạn. `tools/smoke_test.sh`: kiểm `lid-models.json` như `asr-models.json`, hai danh mục không trùng bản và release, `chia_khuc` và `bau` của `nhan_dang_lid.py` (không cần torch). Đã đạt; `ruff F,E9` sạch.
- Đã chạy thử: `setup.sh --lid` trọn (kể cả khởi động VieNeu, 83 giây khi đã có gói pip); `lay_asr.py lid` ghép ba phần từ release giả (`file://`) và kiểm sha256 file đầy đủ, dự phòng Hugging Face khi release thiếu file, `--kiem` báo thiếu khi file bị sửa; `publish_asr_models.sh` với `gh` giả cho `lid-models.json` (tải thật từ Hugging Face, ba phần cắt khớp sha256 danh mục, 8 file sẵn sàng tải lên, 83 giây) và kiểm tiêu đề, lời ghi mặc định của bộ ASR với danh mục rỗng; `chep_loi_goc.py --lid` trên 3 clip: Trung `zh` khớp Whisper, Anh `en` khớp, clip 16 giây FireRedLID `su`, Whisper `jw`, báo `[CAN HOI]`.
- Chưa chạy: workflow trên GitHub Actions thật (lần đầu chạy sau khi gộp vào `main`), `tts.py` câu dài, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `check_output.py` (không chạm các bước này). Clip 16 giây chưa có người nghe xác nhận ngôn ngữ.

## [1.19.1] - 2026-11-19

Chế độ dịch: sửa theo bài học từ một job dịch video tiếng Trung 18,6 giây (hội thoại, một bé trai trên hình và một người nói ngoài khung hình). Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật; lượt kiểm dịch độc lập được ghi rõ là bắt buộc, không nới lỏng.

- `scripts/chep_loi_firered.py`: đoạn Whisper chỉ khác bản chép cả cụm của FireRed ở trợ từ cuối câu (啊, 呀, 吧, 呢, 哦, 嘛, 啦, 哈, 呗, 哟, 嘿, 诶) không còn báo `KHÁC`, mà ghi "trợ từ" (trường `chi_tro_tu`). Chỉ bỏ trợ từ ở cuối đoạn Whisper, không bỏ giữa câu. Trên job mẫu, cả 2 dòng `KHÁC` đều chỉ khác 啊 và 呀; sau khi sửa: 0 `KHÁC`, 2 "trợ từ".
- `scripts/phu_de_dich.py`: `khoi` tạo sẵn trường `nguoi_noi` rỗng (trường này đã có trong mô tả định dạng nhưng chưa được tạo và chưa được kiểm); `kiem` cảnh báo khi chỉ gán người nói cho một phần số đoạn, và in một dòng nhắc khi chưa gán đoạn nào. Đoạn đọc nhanh hoặc dưới 1 giây nằm sát đoạn sau (cách dưới 0,2 giây, không còn chỗ kéo dài) có thêm cảnh báo gợi ý gộp vào đoạn sau, kèm cách sửa.
- `references/che-do-dich.md`: giữ tên file gốc khi chép video vào dự án (tên file ra lấy theo tên này); luôn hỏi người nói ở cổng duyệt bản chép và ghi vào `nguoi_noi`; tên người Trung Quốc viết theo âm Hán Việt; lượt kiểm dịch độc lập không bỏ kể cả với clip ngắn (job mẫu đã bỏ lượt này); số đo của clip thứ hai (tên riêng hai mô hình chép trùng thì đáng tin hơn, cột đoạn riêng của FireRed còn chép tiếng cười).
- `tools/smoke_test.sh`: ca gợi ý gộp và cảnh báo `nguoi_noi`; ca nhãn trợ từ của `chep_loi_firered.py` (bỏ qua khi thiếu opencc). Đã đạt; `ruff F,E9` sạch.
- Đã chạy thử: `phu_de_dich.py khoi`, `kiem`, `ghi` và `chep_loi_firered.py` trên bản sao job mẫu (video thật 1080x1920, mô hình đã tải; `ghi` ra video 18,6 giây đúng kích thước). Chưa chạy: `setup.sh`, `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `check_output.py` (không chạm các bước này).

## [1.19.0] - 2026-11-19

Chế độ dịch: thêm hai mô hình chép lời bổ sung để đối chiếu khi bản chép `medium` không chắc (rút từ một job dịch video tiếng Trung 27,6 giây có tiếng lóng, người dùng không biết tiếng Trung nên không tự nghe kiểm được). Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `assets/asr-models.json`, `scripts/lay_asr.py` (mới): danh mục và script tải Whisper `large-v3` (CTranslate2, MIT) và FireRedASR2-AED int8 ONNX; ghim revision HuggingFace bằng mã commit, ghi kích thước và sha256 từng file; tải từ Release `asr-large-v3-firered2-edaa852-374cff1` trước, HuggingFace là dự phòng. `model.bin` của large-v3 (3.087.284.237 byte) lớn hơn giới hạn 2 GiB mỗi file của release nên chia hai phần (`split -b 1500M -d -a 2`), script tải từng phần, kiểm sha256 từng phần, ghép lại và kiểm sha256 file đầy đủ.
- `tools/publish_asr_models.sh`, `.github/workflows/asr-models.yml` (mới): đăng release khi danh mục đổi trên `main`, cùng cách làm với `whisper-models.yml`; tải từ HuggingFace đúng revision, kiểm sha256, cắt parts, kiểm sha256 phần cắt, tạo release nếu chưa có và chỉ tải lên file còn thiếu. Kèm `LICENSE-whisper.txt`, `LICENSE-firered.txt` (mới, Apache-2.0 chép từ FireRedASR2S), README gốc của hai repo và `SHA256SUMS`.
- `scripts/chep_loi_goc.py --ban large-v3`; `scripts/chep_loi_firered.py` (mới): chép lại bằng FireRedASR2 qua `sherpa-onnx` và xuất `dich/chep-firered.md` đối chiếu với Whisper (cụm tối đa 30 giây và đoạn cắt rời; `KHÁC` khi lời Whisper không nằm trong bản chép của cả cụm). Chỉ tiếng Trung và tiếng Anh. Không ghi đè `chep-goc.json`. Dùng ONNX vì `download.pytorch.org` bị chặn ở workspace (HTTP 403 từ proxy) nên không cài được PyTorch cho mã gốc.
- `scripts/setup.sh --firered`: cài mọi thứ của `--dich` (vì `chep_loi_firered.py` cần `chep-goc.json` của Whisper), thêm `sherpa-onnx==2.0.2` và `opencc==1.4.2` (ghim, kiểm chứng 2026-11-19). Một lệnh là đủ, không cần chạy `--dich` trước.
- So sánh `KHÁC` đổi cả lời Whisper và FireRed về giản thể bằng OpenCC (`t2s`) trước khi so: Whisper hay chép tiếng phổ thông bằng phồn thể, FireRed ra giản thể, nếu không đổi thì gần như dòng nào cũng báo `KHÁC`. Chưa quy đổi số ("3" và "三" vẫn khác).
- `references/che-do-dich.md`, `SKILL.md`, `README.md` (mục Ghi công): tài liệu, số đo, giới hạn. `tools/smoke_test.sh`: ca kiểm `asr-models.json` (không cần mạng). Đã đạt; `ruff F,E9` sạch.
- Đã chạy thử: `publish_asr_models.sh` với `gh` giả (tải thật từ HuggingFace, sha256 khớp danh mục, hai phần cắt khớp sha256 ghi trong danh mục, 15 file sẵn sàng tải lên); `lay_asr.py large-v3` ghép parts từ release giả (`file://`) và kiểm sha256 file đầy đủ, `lay_asr.py firered2` dự phòng HuggingFace khi release chưa có, `--kiem` báo thiếu khi file bị sửa; `setup.sh --firered`; `chep_loi_goc.py --ban large-v3` (34 giây) và `chep_loi_firered.py` (39 giây) trên video thử 27,6 giây, 2 lõi CPU.
- Chưa chạy: workflow trên GitHub Actions thật (release chưa tồn tại, chỉ thử với `gh` giả; lần đầu workflow chạy sau khi gộp vào `main`), `setup.sh` trọn từ máy trắng, `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `check_output.py` (không chạm các bước này). Chưa có người biết tiếng Trung nghe kiểm các chỗ hai mô hình khác nhau; chưa thử tiếng Anh, tiếng Quảng Đông, video dài trên 5 phút.
- Giấy phép: thẻ model của repo ONNX (csukuangfj2) không ghi giấy phép; mô hình gốc FireRedTeam/FireRedASR2-AED là Apache-2.0 (kiểm trên Hugging Face). Chủ repo quyết định dùng và chịu trách nhiệm (2026-11-19).

## [1.18.0] - 2026-11-19

Thêm kiểu video "tiền bay" theo hóa đơn thật (đi chợ, mua sắm), rút từ một job TikTok khổ dọc: 11 món, thẻ giá bay vào ô tiền, biên lai in ra ở cuối, không lời đọc. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `scripts/may_tinh_tien.py` (mới): đọc `PROJECT/tien-bay.json`; ba lệnh `kiem`, `khung`, `dung`. Vẽ ô tiền nhảy số, thẻ giá, biên lai, thanh chia nhóm bằng Pillow; tổng hợp tiếng máy tính tiền, máy in, thẻ giá bằng numpy (`audio/hieu-ung.wav`, `nhac_nen.py` tự trộn); ghi `timeline.json`. Tổng do code cộng, `tong_hoa_don` có thì phải khớp; chặn đoạn cắt vượt video gốc, thẻ giá có `anh.dai` dưới 3,0 giây, quá 16 món, quá 4 nhóm. Mỗi đoạn cắt dùng một đầu vào ffmpeg riêng có `-ss`.
- `profiles/chi-tieu.md`, `references/che-do-tien-bay.md` (mới), `SKILL.md`: hồ sơ, mẫu người dùng khai báo, `tien-bay.json`, quy trình, giới hạn. Hóa đơn chụp nhiều tấm phải trùng dòng ở chỗ nối; chọn giây ảnh bìa sau khi hiệu ứng dừng và đối chiếu số trên ảnh bìa với tổng (lần dựng đầu của job mẫu lấy ảnh bìa giữa lúc số đang nhảy).
- `scripts/check_output.py`: timeline thiếu `visual_start`, `visual_duration` thì lấy từ `start`, `end` thay vì báo `KeyError` khi dùng `--frames` (timeline của kiểu không có lời đọc không có hai khóa này).
- `tools/smoke_test.sh`: thêm ca `may_tinh_tien.py` (`kiem` đúng, `khung`, chặn tổng lệch, đoạn cắt vượt video, thẻ giá quá ngắn, `ket.nen_tu` ngoài video, `tu` âm; bỏ qua khi máy thiếu ffmpeg, fc-match hoặc Pillow). Đã đạt; `ruff F,E9` sạch.
- Sửa sau khi soát PR: `kiem` chặn `ket.nen_tu` ngoài video gốc (trước đó lọt qua, phần kết mất nền mờ mà vẫn thoát mã 0), `tu` âm, `gia`, `so_luong`, `chia.so` kiểu `true`; `tim_font` so tên họ font `fc-match` trả về với họ yêu cầu (fc-match luôn trả font thay thế nên trước đó không bao giờ lùi về DejaVu Sans), lùi thì cảnh báo một lần; mọi `dai` làm tròn về lưới khung 1/30 giây và cắt bằng `trim=end_frame` (trước đó `dai` như 2,15 làm mỗi đoạn dư một khung, hình nền lệch dần so với lớp phủ); `--ra` thiếu đường dẫn thì báo lỗi. `references/che-do-tien-bay.md` bước 1 thêm việc ghi `kiem-chung.md`; sửa câu "bỏ bước 2 đến 5"; ghi chú đầu `nhac_nen.py` nêu `may_tinh_tien.py`. Đã chạy lại `kiem`, `khung`, `dung`, `nhac_nen.py --kieu vui --muc -16`, `chuan_am.sh`, `check_output.py --frames --chuan-am` (ĐẠT) trên video thử 30 giây và `smoke_test.sh` (tất cả đạt); chưa chạy lại job mẫu 11 món.
- Đã chạy thử trọn chuỗi `may_tinh_tien.py dung`, `nhac_nen.py --kieu vui --muc -16`, `chuan_am.sh`, `check_output.py --frames --chuan-am` trên job mẫu (nguồn 720x1280, 3 phút 43 giây, 11 món, 2 nhóm): video 69,8 giây, ĐẠT, -14,8 LUFS, đỉnh -1,0 dBTP. Render 94 giây cho video 69,8 giây; lần dựng đầu của cùng job 107 giây cho 59,7 giây.
- Chưa chạy: `setup.sh`, `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh` (kiểu này không dùng); khổ 16:9, nguồn video có độ phân giải dưới 720x1280, hóa đơn trên 11 món.
- Đã cân nhắc và KHÔNG làm: cảnh báo độ phân giải thấp ở `phan_tich_dau_vao.py` (video chỉ để lấy âm thanh thì độ phân giải thấp là có chủ ý). Chưa làm: tự tìm mốc cảnh mở bao bì và ảnh sản phẩm trong video gốc (hiện ghi tay mốc `tu`, `dai`), tiếng gốc của video, khổ 16:9, kiểm tự động chữ biên lai tràn khung.

## [1.17.0] - 2026-11-19

Làm tiếp các đề xuất "Chưa làm" của 1.16.0 cho chế độ video có sẵn. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `scripts/so_khang_dinh.py dong-bo`: đồng bộ `khang-dinh.json` sau khi sửa lời trực tiếp trong `scenes.json`. Câu không đổi chữ giữ mục cũ; câu mới hoặc đổi chữ về `chua-phan-loai` (loại cũ ghi ở `loai_cu`); mục mồ côi bị bỏ; sao lưu `khang-dinh.truoc-dong-bo.json`; in `[CAN PHAN LOAI]` và `[DA BO]`.
- Nhạc chỉ ở đoạn chọn: `nhac_nen.py --doan TỪ,ĐẾN` (lặp được), `dung_lai_video_co_san.sh --doan`, khóa `nhac.doan` trong `job.json` (`job.py dung` chuyển thành `--doan`). Ngoài đoạn nhạc tắt, vào và ra có chuyển dần 1 giây, trước bước nén theo lời. Đo trên job khui hàng mẫu chạy `job.py dung` thật (bản sao): khoảng im giữa các lời -180 dB (trước đây -23 đến -24 dB), đoạn ảnh tĩnh còn nhạc khoảng -19 dB.
- `scripts/giao_co_san.py` (mới): đóng gói `PROJECT/giao/` cho video có sẵn, sinh `credits.md` từ `job.json` và phông trong `phu-de-tung-tu.ass`; thoát mã 1 khi thiếu video chính hoặc `kiem-chung.md`.
- `scripts/kiem_khung_lam_mo.py --vung-chu`: thêm "điểm chữ" (mật độ cạnh trên nền sáng ít sắc) cho ảnh đã mờ, báo `CON-CHU` từ `--chu-nguong` (mặc định 12). Đo trên một video khổ dọc: ảnh gốc 10 đến 155 khi phiếu vào khung, ảnh đã mờ đúng cách tối đa 9. Phép đo thực nghiệm trên một video, ngưỡng phải đặt lại theo từng video.
- `references/che-do-video-co-san.md` (mục 3, 4, 4c, 4e), `SKILL.md`: ghi các tính năng trên.
- `tools/smoke_test.sh`: thêm ca `dong-bo`, `nhac_nen.py --doan` (đo RMS trong và ngoài đoạn, cần ffmpeg), `giao_co_san.py`, `diem_chu` (ảnh tổng hợp). Đã đạt; `ruff F,E9` sạch.
- Đã điều tra và KHÔNG làm: (1) kiểm bằng đọc mã vạch hoặc QR: `cv2.barcode.BarcodeDetector` và `QRCodeDetector` cho 0 lần nhận ra trên 85 khung cách 0,1 giây của video gốc (mã nhỏ, nghiêng, nhòe chuyển động) nên không dùng làm bằng chứng; (2) tự nhận biết và theo dõi phiếu để đặt khung mờ: chưa thử, phiếu xoay nhanh trong tay vẫn phải đặt mốc tay (xem 4b); (3) `phan_tich_dau_vao.py` nhận diện ảnh tĩnh tốt hơn: chưa sửa.
- Chưa chạy: `setup.sh`, `tts.py` mới, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `check_output.py` trên bản dựng mới (không chạm các bước này); `job.py dung` chỉ chạy trên một bản sao dự án khui hàng, chưa chạy trọn chuỗi từ đầu.

## [1.16.0] - 2026-11-19

Chế độ lồng tiếng cho video có sẵn: rút kinh nghiệm từ một job khui hàng khổ dọc 720x1280 (81,3 giây, 10 cảnh lời, ảnh tĩnh cuối video chỉ có nhạc, phiếu giao hàng xoay nhanh trong tay). Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `scripts/kiem_loi_doc.py`: khóa `anh_tinh_khong_loi` trong `job.json`. Bật thì cảnh nào có lời chạm vào đoạn `anh_tinh` (kể cả lời bắt đầu trước đoạn rồi tràn vào) bị `[CANH BAO]`. Kiểm hiện có chỉ bắt lời bắt đầu bên trong đoạn ảnh tĩnh, nên lời tràn từ ngoài vào không bị báo (trong job trên, cảnh cuối dài 4,28 giây trong cửa sổ khoảng 3 giây, phải tự phát hiện khi xem mốc). Lời tính trên video ghép còn `anh_tinh` tính trên video gốc, nên chỉ dùng khi không có `giu_hinh` đứng trước đoạn đó (ghi trong tài liệu). `scripts/job.py` ghi thêm khóa này trong phần mô tả `job.json`.
- `scripts/check_output.py --co-san`: video có sẵn không phóng to, độ phân giải khác 1080x1920 hay 1920x1080 chỉ là `[CANH BAO]`, không còn là `[LOI]` (mặc định không đổi). Đã thử trên video 720x1280 của job trên: không cờ báo 1 LỖI, có cờ báo CẢNH BÁO và KẾT QUẢ ĐẠT.
- `references/che-do-video-co-san.md`: thêm mục 4b (phiếu xoay nhanh: nối nhiều bước `lam_mo` `phieu_chat` rồi `tay`, đặt mốc cách 0,2 giây, nới khung, xem lại từng khung cách 0,1 giây; ghi rõ chưa có bước tự nhận biết phiếu), 4c (đoạn ảnh tĩnh chỉ có nhạc, nhạc chạy xuyên video), 4d (`--co-san`).
- `profiles/unbox.md`: hỏi thêm ở bước 0 người dùng đã dùng thử chưa hoặc người nhà nhận xét gì (đọc rõ ai nhận xét, không viết như kết luận khách quan; đổi sau khi lồng tiếng thì cập nhật khóa kịch bản), và nhạc nền chạy xuyên video hay chỉ ở ảnh tĩnh.
- `references/giong-doc.md`: thêm hai dòng "QR" và "XL" vào bảng cách đọc viết tắt, ghi rõ đã dùng và chưa nghe kiểm bằng tai.
- `tools/smoke_test.sh`: thêm ca `anh_tinh_khong_loi` (lời tràn vào đoạn ảnh tĩnh bị báo; không bật thì không báo; lời kết thúc trước đoạn ảnh tĩnh không báo nhầm) và kiểm có `--co-san`. Đã xác nhận ca đầu thất bại trên mã 1.15.1.
- Đã chạy thử: `smoke_test.sh` đạt; `ruff F,E9` sạch; `check_output.py` thật với ffprobe và ffmpeg trên video đã giao của job trên. Chưa chạy: `setup.sh`, `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh`, `job.py dung` trọn chuỗi (thay đổi không chạm các bước này).
- Chưa làm (đề xuất, cần thiết kế và thử riêng): tự nhận biết và theo dõi phiếu giao hàng (hộp trắng có mã vạch hoặc QR) để đặt khung làm mờ; kiểm tự động video đã làm mờ bằng đọc mã vạch hoặc QR và báo đích danh khung còn đọc được; nhạc nền chỉ ở đoạn ảnh tĩnh; lệnh đồng bộ `khang-dinh.json` khi sửa lời mà giữ loại cũ cho câu trùng; đóng gói riêng cho video có sẵn (`package.py` hiện chỉ chép `renders/final_*.mp4` và tạo thumbnail); `phan_tich_dau_vao.py` nhận diện đoạn ảnh tĩnh tốt hơn khi có chuyển mờ và đoạn quay đứng yên.

## [1.15.1] - 2026-11-19

Sửa hai lỗi ở bước ghép lời vào video có sẵn (tìm ra khi rà soát repo sau 1.15.0); không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `scripts/ghep_loi_video_co_san.py`: mốc `cue` là giây trên video gốc, nhưng trước đây không được cộng phần kéo dài của các lần `giu_hinh` nằm trước nó, nên lời của cảnh `cue` đứng sau một cảnh giữ hình phát sớm hơn hình, `phu-de.srt` và `timeline_ghep.json` ghi mốc sai và script báo chồng lời giả. Nay mốc ghép = `cue` + tổng phần kéo dài của các lần giữ hình có `dong_bang` không lớn hơn `cue` (tính theo khung hình đã làm tròn như bước nhân khung). Thử: video 5 giây, `s01` giữ hình ở 1,0 giây (kéo thêm 2,0 giây), `s02` cue 2,0 giây: trước đây lời `s02` ở giây 2,0, nay ở giây 4,0 (video ghép 7,0 giây).
- Cùng file: lời đọc kết thúc sau cuối video ghép (cảnh cuối có lời dài hơn phần hình còn lại) trước đây làm script dừng giữa chừng với `ValueError: operands could not be broadcast` (đã ghi xong `video_giu_hinh.mp4`, chưa có thành phẩm). Nay script chặn sớm theo thời lượng video và kiểm lại chính xác sau khi đếm khung hình, in `[LOI]` ghi cảnh và số giây vượt, không tự cắt lời.
- `scripts/kiem_loi_doc.py`: khi chưa có `timeline_ghep.json`, cue cũng được cộng phần kéo dài giữ hình (hết báo chồng lời giả); báo `[LOI]` khi lời kết thúc sau cuối video (cuối video lấy từ `tong_giay` của `timeline_ghep.json`, hoặc video gốc cộng phần kéo dài khi chưa ghép).
- `scripts/job.py kiem`: in `[CANH BAO]` cho cảnh `cue` có lời vượt cuối video ghép, trước khi chạy `dung`.
- `tools/smoke_test.sh`: thêm ca cue sau giữ hình và ca lời vượt cuối video (đã xác nhận ca thứ nhất thất bại trên mã 1.15.0).
- Đã chạy thử: `smoke_test.sh` đạt; `ruff F,E9` sạch; `job.py kiem` và `ghep_loi_video_co_san.py` với ffmpeg thật trên video mẫu 5 giây (ca lời vượt báo lỗi thoát mã 1; ca hợp lệ ghép 7,0 giây, `phu-de.srt` khối 2 ở 4,0 giây). Chưa chạy: `setup.sh`, `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh` (không chạm các bước này), `job.py dung` trọn chuỗi (cần `tts.py` và mô hình giọng).
- Chưa sửa: hai mốc `dong_bang` làm tròn ra cùng một khung hình thì một lần giữ hình bị mất.

## [1.15.0] - 2026-11-19

Chế độ lồng tiếng cho video có sẵn: phụ đề từng từ, áp lời sửa từ srt, kiểm lời bớt báo nhầm. Rút ra từ một job khui hàng khổ dọc 720x1280 (video quay 89,7 giây, 27 cảnh lời). Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- Thêm `scripts/phu_de_tung_tu.py PROJECT [--ghi VIDEO_VAO VIDEO_RA]`: phụ đề từng từ (từ đang đọc đổi màu) ghi cứng vào hình cho chế độ video có sẵn, từ `moc-tu.json`, `timeline.json`, `timeline_ghep.json` (mốc cảnh đổi sang mốc video đã ghép). Chọn font bằng `fc-list` (Be Vietnam Pro TTF/OTF, rồi Inter, rồi mặc định kèm cảnh báo); gói `@fontsource` mà `setup.sh` cài chỉ có woff/woff2 (đã kiểm: 54 woff và 54 woff2, không có ttf) nên libass không đọc được. Tự kiểm định dạng ASS (đủ 7 trường mỗi dòng `Dialogue`): bản viết tay đầu tiên ghi thừa trường nên chữ "0,0,," lọt lên hình.
- `scripts/dung_lai_video_co_san.sh --tung-tu` và `job.json` `"tung_tu": true` (cho `job.py dung`): thêm `output/<tên>-phu-de-tung-tu.mp4`, giữ `output/<tên>.mp4` không phụ đề cứng. Có cả `chu` thì `job.py dung` thêm `output/<tên>-chu-phu-de-tung-tu.mp4` đủ cả chữ ghi trên hình và phụ đề từng từ. `phu_de_tung_tu.py` cắt kết thúc sự kiện ở lúc sự kiện kế tiếp bắt đầu, để hai câu không hiện cùng lúc khi hai lời cách nhau dưới 0,3 giây; bước tự kiểm bắt dòng thừa trường qua trường Name và Effect, không báo nhầm phụ đề bắt đầu bằng số thập phân kiểu Việt ("2,5 mét").
- Thêm `scripts/ap_sua_srt.py PROJECT SUA.srt [--ap]`: áp các khối `phu-de.srt` người dùng đã sửa vào `scenes.json` (xem trước, rồi `--ap`; giữ bản sao `scenes.truoc-sua.json`, `khang-dinh.truoc-sua.json`) và đồng bộ `khang-dinh.json`: câu đổi chữ về `chua-phan-loai` bất kể loại cũ, kể cả `khong-khang-dinh` (câu mới có thể thêm số liệu), loại cũ ghi ở `loai_cu`; câu giữ nguyên chữ giữ mục cũ; cảnh đổi chưa có mục trong sổ thì thêm mục mới. Khối srt ghép với cảnh theo mốc trong `timeline_ghep.json` (`phu-de.srt` đánh số theo mốc bắt đầu, không theo thứ tự `scenes.json`). Cảnh có `subtitle` khác `narration` chỉ sửa `subtitle` và in `[CAN XEM]`. Khối srt lệch mốc cảnh quá 0,15 giây bị bỏ qua.
- `scripts/kiem_loi_doc.py`: báo `[CANH BAO]` khi `timeline_ghep.json` cũ hơn `job.json`, `scenes.json` hay một `audio/<id>.wav` (trước đây chạy trước `job.py dung` thì báo "lời chồng" giả vì đọc mốc cũ). Chưa có `timeline_ghep.json` thì tính mốc các cảnh `giu_hinh` bằng cùng công thức ghép (cảnh giữ hình đứng trước đẩy lùi các cảnh sau), nên hai cảnh giữ hình liên tiếp không còn bị báo chồng lời giả trước khi ghép (gặp khi chạy thử trên video thật: s05 và s06 báo chồng 0,5 giây, sau khi ghép thì không).
- `scripts/job.py kiem`: in `[THONG TIN]` ước tính tổng thời lượng sau khi giữ khung hình và các cảnh bị kéo dài nhiều nhất (cùng công thức `ghep_loi_video_co_san.py`; cần đã có `audio/*.wav`). Ước tính 107,2 giây khớp video ghép thật 107,2 giây.
- `scripts/kiem_khung_lam_mo.py --trang-min N` (mặc định 1200, không đổi hành vi cũ): hạ ngưỡng điểm trắng để soi mảnh phiếu nhỏ vừa bóc. Đo trên đoạn 2,0 đến 3,2 giây của job trên: mặc định báo 6/12 mốc, `--trang-min 300` báo 12/12 mốc (nhiều báo nhầm), nên tài liệu ghi chỉ dùng để soi đoạn đã nghi.
- `references/che-do-video-co-san.md`: thêm bước 5c phụ đề từng từ, mục áp lời sửa bằng srt, cảnh báo `timeline_ghep.json` cũ, ước tính thời lượng, nhắc xem lại mọi mốc có cảnh báo làm mờ ở độ phân giải đủ đọc.
- `tools/smoke_test.sh`: thử `phu_de_tung_tu.py` (đổi mốc sang mốc ghép, bắt dòng thừa trường), `ap_sua_srt.py` (xem trước không ghi, `--ap`, đồng bộ sổ khẳng định, srt lệch mốc), cảnh báo `timeline_ghep.json` cũ.
- Đã chạy thử: `smoke_test.sh` đạt; trọn chuỗi `job.py kiem`, `job.py dung` với `tung_tu` trên bản sao dự án thật (video 89,7 giây, 27 cảnh, giọng Hải Đăng đã đọc sẵn): ghép 107,2 giây, `phu_de_tung_tu.py` 260 sự kiện, xem khung hình có phụ đề; chuỗi sự kiện ASS trùng bản viết tay đã giao cho người dùng. `ap_sua_srt.py` thử trên bản sao dự án với 4 khối sửa. Chưa chạy: `setup.sh`, `tts.py` mới từ đầu, `new_project.sh`, `inject.py`, `hyperframes check`, `render.sh` (thay đổi không chạm các bước này); chưa thử trên video khổ ngang hay video có tiếng gốc.

## [1.14.1] - 2026-11-18

Sửa lỗi sau đợt rà soát chế độ dịch (1.14.0); không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `scripts/phu_de_dich.py`: `kiem` không còn chặn bản dịch viết số thập phân kiểu Việt (lời gốc "3.5", bản dịch "3,5"; "1,000" và "1.000" coi là một nghìn); vẫn bắt mất số (thử "3.5" so với "35", "10" biến mất). `--song-ngu`: dòng gốc dài trước đây tràn ra ngoài khung (`WrapStyle: 2` không tự ngắt; khổ 720x1280 mất hai đầu câu), nay ngắt dòng theo cỡ chữ 0,7 lần và dòng dịch đẩy lên theo số dòng gốc; sửa cả vị trí dòng dịch khi `--vi-tri tren`. Chữ `{...}` trong bản dịch (libass coi là lệnh định dạng, mất chữ) đổi thành `(...)`; dấu gạch ngược đổi thành `/` (trước đây `\N` gây xuống dòng thừa).
- `scripts/setup.sh --dich`: ghim thêm `ctranslate2==4.9.0` (bản đã đo ở 1.13.0) và `av==17.0.0`. Thử trong venv sạch ngày 2026-11-18: `faster-whisper` 1.2.1 với `av` 19.0.2 (bản pip chọn mặc định) tái hiện lỗi `open() got an unexpected keyword argument 'metadata_errors'` ở `decode_audio`; `av` 15.1.0, 16.1.0 và 17.0.0 chạy được; chọn 17.0.0 (mới nhất chạy được). Lỗi pip không còn bị giấu (in 15 dòng cuối). `--check` báo thêm trạng thái faster-whisper.
- `scripts/chep_loi_goc.py`: bỏ `import re` thừa; `--ngon-ngu` ngoài en, zh, vi in `[CANH BAO]` và ghi vào `chep-goc.md` (không dừng hỏi vì người dùng đã chọn).
- `tools/smoke_test.sh`: thêm phép thử số thập phân kiểu Việt, thoát ký tự libass và ngắt dòng gốc song ngữ (đã xác nhận phép thử thất bại trên mã 1.14.0).
- Đã chạy thử: `kiem` và `ghi` (khổ ngang 1280x720 và dọc 720x1280, `--song-ngu`, `--vi-tri tren`) trên video mẫu, xem ảnh khung hình; `smoke_test.sh` đạt; ruff F, E9 sạch trên hai script đã sửa. Chưa chạy lại trọn video mẫu (`setup.sh`, `tts.py`, `render.sh`...) vì thay đổi chỉ chạm script chế độ dịch và `setup.sh --dich`; chưa chạy `chep_loi_goc.py` với mô hình Whisper thật sau khi ghim `av` (đã thử `decode_audio` và VAD với `av` 17.0.0, chưa tải mô hình).

## [1.14.0] - 2026-11-18

Chế độ dịch video, phần phụ đề: chép lời gốc bằng Whisper (tự nhận dạng ngôn ngữ, cờ nghi ngờ), kiểm bản dịch, ghi phụ đề cứng tiếng Việt. Thuyết minh chưa có script. Không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- Thêm `scripts/chep_loi_goc.py VIDEO PROJECT [--ngon-ngu auto|en|zh...] [--ban medium|small] [--khong-vad]`: đọc tiếng bằng ffmpeg ra mảng 16 kHz (tránh lỗi PyAV khi đưa đường dẫn file vào faster-whisper), nhận dạng ngôn ngữ theo khúc 30 giây có ít nhất 3 giây tiếng nói (VAD) trên mọi ngôn ngữ, in `[CAN HOI]` khi không chắc chắn hoặc ngôn ngữ ngoài en, zh, vi; chép bằng `medium` bật VAD; mốc đoạn lấy theo từ đầu và từ cuối cộng 0,4 giây (mốc đoạn gốc của Whisper trùm cả khoảng nhạc: 4,6 đến 40,2 giây cho một câu 2 giây); cờ `nghi-bia`, `tin-thap`, `ngan`; liệt kê khoảng không có lời trên 2 giây. Ra `dich/chep-goc.json` và `chep-goc.md`.
- Thêm `scripts/phu_de_dich.py khoi|kiem|srt|ghi`: `ban-dich.json` theo đoạn (gộp đoạn bằng `bo`); kiểm chặn thiếu dịch, chồng đoạn, vượt thời lượng, chữ số mất ở bản dịch, quá 2 dòng, chưa NFC; cảnh báo đọc nhanh hơn `--cps` (15), hiện dưới 1 giây, đoạn có cờ; tự kéo dài đoạn đọc nhanh vào khoảng trống phía sau tối đa `--keo-dai` (1,5 giây); ghi `output/phu-de-vi.srt`, phụ đề cứng `.ass` theo kích thước video (giữ độ phân giải, chép nguyên tiếng), `--song-ngu`, `--vi-tri tren`, `--che-day` (làm mờ dải đáy để che phụ đề cứng sẵn có); xuất bảng khung kiểm `dich/qa-phu-de.png`.
- Thêm `profiles/dich.md`, `references/che-do-dich.md`; `SKILL.md`: bảng thể loại, mục Chế độ dịch video, tham khảo.
- `scripts/setup.sh --dich`: cài thêm `faster-whisper==1.2.1` (ghim). Không cờ thì hành vi như cũ.
- `tools/smoke_test.sh`: thử `phu_de_dich.py khoi`, `kiem` (chặn thiếu dịch, mất số), `srt` (bỏ đoạn đánh dấu `bo`).
- Đã chạy thử: `setup.sh --dich` đầy đủ; trọn chế độ dịch trên vlog tiếng Anh 143 giây 1280x720 (`chep_loi_goc.py` tự nhận dạng `en` 0,972, 29 đoạn, khoảng 42 giây với `--ngon-ngu en` khi đã có mô hình; dịch, gộp đoạn, `kiem` 0 lỗi; `ghi` 34 giây, thêm `--che-day 0.2` 42 giây; xem bảng khung kiểm: phụ đề song ngữ Trung Anh sẵn có của video bị che, chữ dịch đọc rõ). Thử `kiem` với bản dịch cố ý sai: bắt đủ thiếu dịch, mất số `3.5`, chồng đoạn, chữ NFD, quá 2 dòng. Video mẫu thường 2 cảnh khổ dọc 2D: `tts.py`, `new_project.sh`, `inject.py`, `hyperframes check` đạt, `render.sh final` 17 giây cho 6,4 giây video, `check_output.py` ĐẠT. `smoke_test.sh` đạt.
- Chưa kiểm: thuyết minh; tiếng Trung dài có nhạc nền; video nhiều người nói (Whisper không tách người nói); ngưỡng cờ và ngưỡng chắc chắn mới lấy theo 3 clip; `--cps` 15 chưa đo riêng cho phụ đề tiếng Việt; `--song-ngu` với lời gốc dài hơn một dòng có thể chạm dòng dịch.

## [1.13.0] - 2026-11-18

Thêm mô hình nhận dạng giọng nói Whisper (small, medium) vào Release riêng và script tải; chưa nối vào quy trình nào (chưa có `asr_check`, chưa có chế độ dịch video). Việc đã làm: ghim, chép nguyên vẹn, kiểm sha256.

- Thêm `video-studio/assets/whisper-models.json`: danh mục 8 file (`config.json`, `model.bin`, `tokenizer.json`, `vocabulary.txt` của hai bản), kích thước, sha256, revision huggingface ghim bằng mã commit (small `536b0662`, medium `08e178d4`; `model.bin` của cả hai khớp sha256 trong API huggingface), tag release `whisper-faster-small-medium-536b066-08e178d`.
- Thêm `scripts/lay_whisper.py small|medium [--kiem]`: tải từ GitHub Release trước, huggingface dùng đúng revision ghim là dự phòng, mỗi file phải khớp kích thước và sha256; in đường dẫn thư mục mô hình ở dòng cuối. Mô hình để ở `$STUDIO_HOME/.tools/whisper/<bản>`, không vào git hay zip. `setup.sh` không tải Whisper (mỗi bản 484 MB và 1,5 GB), chỉ tải khi cần.
- Thêm `tools/publish_whisper_models.sh` và workflow `whisper-models.yml`: đăng bản chép lên Release riêng khi danh mục đổi trên `main`, cùng mẫu với `voice-models.yml`. Không xóa hay tạo lại release này.
- Thêm `references/LICENSE-whisper.txt` (MIT của openai/whisper) và mục Ghi công trong README.
- Số đo (2026-11-18, workspace 2 lõi CPU không GPU, faster-whisper 1.2.1, ctranslate2 4.9.0, `int8`, `language=vi`, `beam_size=5`): 10 câu lời đọc giọng Hải Đăng, 41,1 giây tiếng. WER so với `narration` (bỏ dấu câu, hạ chữ thường): small 0,281, medium 0,232 (bản `base` 0,432, không đưa vào). Cả ba nhận đủ 9/9 số cần có. Tốc độ giải mã (giây giải mã trên giây tiếng): small 0,55, medium 1,48. Kết quả đầy đủ ở tài liệu dự án `claude/do-thu-whisper-tieng-viet.md`.
- Chưa kiểm: chỉ 10 câu, một giọng, tiếng tổng hợp sạch; chưa đo với giọng thật, tiếng nói tiếng Anh hay tiếng Trung, tiếng có nhạc nền. `faster-whisper.transcribe(đường_dẫn_wav)` lỗi ở workspace đo (`av.open() got an unexpected keyword argument 'metadata_errors'`, gói PyAV không khớp); cách tránh đã dùng là tự nạp wav, đổi về 16 kHz rồi đưa mảng số vào. Chưa ghim phiên bản faster-whisper trong `setup.sh`.

## [1.12.1] - 2026-11-18

Sửa lỗi sau đợt rà soát repo; không đổi quy tắc kiểm chứng, bản quyền, khóa nhân vật.

- `SKILL.md`: rút gọn `description` từ 1016 xuống 819 ký tự (giới hạn của claude.ai là 1024; thêm `mo hop san pham`). `tools/package_skill.sh` kiểm độ dài này: quá 1024 thì dừng, trên 960 thì cảnh báo.
- `SKILL.md`: tách chi tiết cổng casting (bước 3b: hồ sơ vai, skin theo cảnh, tính cách, thử vai line-art, chibi, 3D, nghe thử giọng, trường `casting.json`) sang `references/casting.md`, chép nguyên văn. Bước 3b trong `SKILL.md` giữ tóm tắt các quy tắc bắt buộc (dùng đúng hồ sơ vai, dàn đã khóa, một nhân vật một giọng, dừng chờ người dùng, `vai.py kiem-casting`, khóa sau khi chốt) và lệnh đọc tài liệu. `SKILL.md` giảm từ 57,3 KB xuống khoảng 52 KB.
- `scripts/render.sh`: render ra file tạm `.dang-render-<tên>` rồi mới đổi tên thành file đích. Trước đây lệnh bị cắt giữa chừng (vd video 3D quá 10 phút) có thể để lại file đích dở dang mà lần chạy sau coi là đã xong và bỏ qua.
- `scripts/tts.py`: mô hình đã tải sẵn được kiểm sha256 một lần (ghi `<file>.sha256` cạnh file), sai thì tải lại. Trước đây chỉ kiểm kích thước.
- `scripts/setup.sh`: `.voice_done` ghi bản vieneu, onnxruntime và tag mô hình; khớp thì bỏ qua bước thử giọng nên chạy lại setup nhanh (đo: 3 giây). Lần chạy đầu sau khi cập nhật vẫn thử giọng một lần.
- `scripts/inject.py`: `--srt-only` mặc định ngắt dòng ở 48 ký tự (như khổ ngang) thay vì 42, nên `.srt` khớp phụ đề đốt chữ khổ ngang. `--tung-tu`: dòng phụ đề chỉ có dấu câu không còn làm script dừng vì `StopIteration`; dòng đó nối vào dòng trước.
- Bỏ mã thừa: biến `ti_le` trong `kiem_khung_lam_mo.py`, f-string không có biến trong `phan_tich_dau_vao.py`, `check_output.py`, `tools/mocap/bvh2que.py`.
- Thêm `tools/smoke_test.sh` và bước chạy nó trong workflow đóng gói (mỗi PR): `inject.py` khổ dọc, ngang, `--tung-tu`, `--srt-only`, dòng chỉ có dấu câu; `ma_khang_dinh.py`; `khoa_kich_ban.py`; `soat_canh.py`; `trang_thai.py`; `vai.py kiem`; cú pháp script shell. Không cần mô hình giọng, trình duyệt hay mạng; không thay bước chạy thử trọn một video mẫu.
- Đã chạy thử trọn một video mẫu 2 cảnh 2D, khổ dọc (`--tung-tu`) và ngang: `setup.sh` (lần hai bỏ qua thử giọng), `tts.py` với VieNeu thật (8,0 giây), `new_project.sh`, `inject.py`, `hyperframes check` 0 lỗi, `render.sh` preview và final cả hai khổ (11 đến 16 giây mỗi lần, như trước), chạy lại bỏ qua đúng, ngắt render giữa chừng bằng SIGINT không để lại file đích hay file tạm, `check_output.py --srt --frames` ĐẠT cả hai khổ, ảnh khung hình đúng dấu. `tools/smoke_test.sh` đạt; phép thử dòng chỉ có dấu câu báo `StopIteration` trên bản 1.12.0. Chưa thử: kiểu hình line-art, chibi, ve-tay, ve-net, 3D (thay đổi chỉ chạm script dùng chung); bước casting chưa chạy lại với `references/casting.md` mới.

## [1.12.0] - 2026-11-18

Biên kịch tự soát giọng văn máy trong lượt viết (ý tưởng từ blader/humanizer, MIT; xem README mục Ghi công). Không thêm agent, không thêm lượt gọi model.

- `agents/bien-kich.md`: thêm mục "Soát giọng văn máy" gồm 12 lối viết tiếng Việt. Năm mẫu mạnh (đối lập giả "không phải X mà là Y", câu chốt lặp ý, câu nghe sâu sắc, rào đón kiểu "Hãy cùng tìm hiểu", cãi với người không có mặt) sửa ngay khi gặp; bảy mẫu yếu (bộ ba gượng ép, mở câu lặp, từ sáo, thổi phồng, giọng quảng cáo, viện dẫn chung chung, giải thích lại) chỉ sửa khi dồn nhiều trong một hai cảnh. Sửa xong phải so lại với `claims`, không làm mất hay đổi thông tin; "nhiều người nghĩ" và "chuyên gia khuyên" phải thành khẳng định có nguồn hoặc bỏ. Không sửa trích dẫn, tên riêng, thoại theo tính cách, câu cố định của hồ sơ. Báo cáo cuối của biên kịch thêm một dòng số chỗ đã sửa.
- Thêm `references/LICENSE-humanizer.txt`.
- Chỉ đổi chỉ dẫn agent, không đổi script hay template nên không chạy thử trọn một video mẫu. Đã chạy `tools/package_skill.sh` và `unzip -l`. Chưa thử: chưa viết kịch bản thật với chỉ dẫn mới, nên chưa biết biên kịch có sửa quá tay hay bỏ sót không; nên xem mục này ở cổng duyệt kịch bản của vài video đầu.

## [1.11.1] - 2026-11-18

Dấu tiếng Việt về mặt kỹ thuật: chuẩn hóa NFC và soát chữ trước khi giao (ý tưởng kiểm NFC/NFD từ vietfont.vn; mã tự viết, không dùng tài nguyên của trang).

- `scripts/inject.py`: chuẩn hóa Unicode NFC (dấu dựng sẵn) cho phụ đề đốt chữ, chữ từng từ (`--tung-tu`), `phu-de.srt` và toàn bộ `index.html` trước khi ghi, nên chữ agent dựng cảnh gõ tay ở dạng dấu tổ hợp rời (NFD) cũng được sửa.
- `scripts/check_output.py`: soát `.srt` (nếu có `--srt`), `scenes.json` và `build/*/index.html` cạnh `timeline.json`. Dòng chưa NFC là LỖI kèm cách sửa; dòng có ký tự mã cũ TCVN3 (ABC) nằm giữa hai chữ cái là LỖI. Ký hiệu cạnh số (37°C, 5µg) không bị báo. Dừng sau 5 dòng lỗi mỗi file.
- `agents/qa.md`: hai lỗi trên là "Chặn"; soát trên ảnh khung hình dấu chồng hai tầng, chữ hoa có dấu và chữ cỡ nhỏ (dấu bị cắt mép trên, đè dòng trên, lệch khỏi chữ).
- Font không đổi: Be Vietnam Pro và Patrick Hand (SIL OFL 1.1) đã có đủ ký tự tiếng Việt và đã ghi trong credits.
- Đã chạy thử trọn một video mẫu 2 cảnh khổ dọc 2D, chữ trên hình cố ý gõ ở dạng NFD: `setup.sh`, `tts.py`, `new_project.sh portrait`, `inject.py` (index.html và `phu-de.srt` ra NFC), `hyperframes check` đạt, `render.sh final` (12 giây cho video 5,8 giây), `check_output.py --srt --frames` ĐẠT, ảnh khung hình hiện đúng dấu. Thử riêng bộ soát: bắt được `index.html` và `scenes.json` dạng NFD, chữ TCVN3 mẫu; không báo nhầm "37°C", "5µg". Chưa thử: các kiểu hình line-art, chibi, ve-tay, ve-net, 3D và khổ ngang (thay đổi chỉ chạm `inject.py` và bộ soát dùng chung); quy tắc TCVN3 chưa chạy trên chữ mã cũ thật từ người dùng.

## [1.11.0] - 2026-11-18

Bốn mục còn lại từ ghi chú học OpenCreator: kiểm hình đen và đứng yên, đếm tiếng lời đọc, file trạng thái dự án, câu lệnh tranh ve-tay có vai trò ảnh tham chiếu (xem README mục Ghi công; mã và tài liệu tự viết).

- `scripts/check_output.py`: một lần giải mã bằng `blackdetect` (độ sáng dưới 2%, dài từ 0,5 giây) và `freezedetect` (-60 dB). Đoạn đen là LỖI kèm mã cảnh giao với đoạn đó. Đoạn đứng yên từ `--dung-hinh` giây (mặc định 4) là CẢNH BÁO kèm mã cảnh, không phải lỗi, vì đứng hình có chủ ý và cảnh chỉ có chữ là hợp lệ. Đoạn đen không bị báo thêm là đứng yên.
- `scripts/soat_canh.py`: đếm tiếng của `narration`, ước thời lượng từng cảnh theo tốc độ đã đo của giọng (Mai Anh 3,5; Hải Đăng 4,2 tiếng mỗi giây, lấy từ `agents/bien-kich.md` và `references/giong-doc.md`; giọng khác dùng 3,5 và ghi chú) nhân `speed` của cảnh, cộng khoảng nghỉ giữ khớp `tts.py`. Cảnh dưới 2 hoặc trên 10 giây là GỢI Ý; thêm `--muc-tieu GIÂY`: tổng ước tính lệch quá 10% là NÊN SỬA. `--toc-do` ghi đè tốc độ. Ước tính chỉ là ước tính. Đối chiếu với `tts.py` thật trên 3 cảnh mẫu: 3,3 đến 3,7 tiếng mỗi giây (giọng Mai Anh), khớp 3,5.
- Thêm `scripts/trang_thai.py` (`ghi`, `xem`, `xem --json`): `trang-thai.json` trong dự án ghi trạng thái từng bước (dang-lam, xong, cho-nguoi-dung, loi, bo-qua), ghi chú và các tệp đầu ra; `xem` in bảng, báo tệp đã ghi mà mất và chỉ ra bước tiếp theo (0a, 3b, 3c là bước tùy chọn). Chỉ giúp trong một cuộc chat (workspace không sang chat khác). Chưa làm: dòng JSON cuối cho mọi script (`{ok, stage, outputs, error}` như OpenCreator); các script kiểm hiện đã trả mã thoát 0 hoặc 1 kèm văn bản và agent đọc văn bản được, nên chưa đủ lợi ích so với việc sửa nhiều script.
- `references/ve-tay.md`, `SKILL.md`: câu lệnh tranh thêm khối màu (từ chỉ màu trong cảnh là nghĩa, không phải lệnh thêm màu ngoài bảng màu), hai dòng `The picture must communicate` và `Required objects` từ trường tùy chọn `y_chinh`, `vat_bat_buoc` của cảnh, hai vai trò ảnh tham chiếu (nhân vật lặp lại giữ danh tính, không chép dáng và nền; tranh cảnh trước chỉ khi cảnh có `lien_mach`), và chỉ dẫn khổ dọc chừa một phần tư dưới cho phụ đề. `agents/qa.md` đọc cảnh báo hình đứng yên.
- Đã chạy thử: `check_output.py` trên video tổng hợp 7,5 giây có đoạn đứng yên, đoạn đen và đoạn có chuyển động (báo đúng đoạn và cảnh); `soat_canh.py` trên kịch bản mẫu (cảnh ngắn, cảnh dài, giọng Hải Đăng, `pause_before`, `--muc-tieu` lệch 32% và 3%); `trang_thai.py` đủ các nhánh (tệp thiếu, bước sai, tệp mất, `--json`). Chưa thử: phần ve-tay chỉ sửa tài liệu, chưa thử với công cụ tạo ảnh thật nên chưa biết công cụ có làm theo vai trò ảnh tham chiếu hay không; `check_output.py` chưa chạy trên video render thật có nội dung (ngưỡng đen và 4 giây là chọn ban đầu, có thể cần chỉnh sau vài video); không có chạy trọn một video mẫu.

## [1.10.0] - 2026-11-18

Mã khẳng định: mỗi claim có mã, mỗi mã đúng một dòng kiểm chứng, kiểm bằng script (ý tưởng chuỗi nguồn - khẳng định - cảnh bằng mã từ OpenCreator, xem README mục Ghi công; mã tự viết).

- Thêm `scripts/ma_khang_dinh.py` (`gan`, `liet-ke`, `kiem`): `gan` đổi `claims` dạng chuỗi thành `{"id": "k01", "text": "..."}` (chạy lại không đổi gì, mã đã có được giữ); `liet-ke` in bảng Mã, Cảnh, Thông tin cho agent kiểm chứng; `kiem` đối chiếu `scenes.json` với bảng trong `kiem-chung.md` (tìm cột theo tên) và thoát mã 1 khi: claim không có dòng (THIEU), dòng không có claim (MO-COI), dòng còn `Cần sửa`, `Không kiểm chứng được` hoặc mã `moi` (CHUA-XU-LY), dòng `Đã bỏ` mà claim còn (DA-BO), dòng `Đúng` mà câu claim đã bị sửa sau khi kiểm (LECH-CAU), dòng `Đúng` hoặc `Đã sửa` thiếu nguồn hoặc trích đoạn (THIEU-NGUON), kết luận ngoài năm giá trị (KHONG-HIEU). Cảnh báo, không chặn: trích đoạn dài hơn 25 chữ; cảnh có chữ số mà không có claim. Script không biết nguồn có thật hay trích đoạn có đúng không.
- `agents/kiem-chung.md`: bảng thêm cột đầu `Mã`; chép nguyên văn câu claim vào cột Thông tin; khẳng định tìm thêm ghi Mã `moi`. `SKILL.md` bước 2 (gán mã, `liet-ke`, đổi kết luận thành `Đã sửa` hoặc `Đã bỏ` khi áp sửa đổi, chạy `kiem` trước cổng 1) và bước 3; `agents/qa.md` nhận kết quả `kiem`. `kiem-chung.md` của dự án đã làm bằng bản cũ (không có cột Mã) cần thêm cột này trước khi chạy `kiem`.
- Chế độ video có sẵn (`so_khang_dinh.py`) không đổi.
- Đã chạy thử với dữ liệu mẫu: `gan` hai lần, `liet-ke`, `kiem` trước khi xử lý (bắt CHUA-XU-LY cho `Cần sửa`, `Không kiểm chứng được` và `moi`, MO-COI, cảnh báo cảnh có số không có claim), sau khi xử lý (bắt LECH-CAU khi claim bị sửa sau kiểm), và trạng thái khớp (thoát mã 0, đếm Đúng, Đã sửa, Đã bỏ). Chưa chạy trên một đợt kiểm chứng thật của agent: chưa biết agent có giữ đúng định dạng bảng và chép nguyên văn câu claim hay không; lần chạy video thật đầu tiên cần xem điểm này.

## [1.9.0] - 2026-11-18

Vân tay tiếng đọc và khóa kịch bản sau cổng duyệt 1 (ý tưởng từ quy trình phim người que của OpenCreator, xem README mục Ghi công; mã tự viết).

- `scripts/tts.py`: ghi `audio/van-tay.json` (sha256 của lời đọc, giọng, tốc độ, tag bản mô hình, số phiên bản vân tay của từng cảnh). Chạy không có `--only` và không có `--retime` thì chỉ đọc lại cảnh chưa có file, chưa có vân tay hoặc vân tay đã đổi; trước đây luôn đọc lại cả video. Thêm `--lam-lai` (đọc lại tất cả, như hành vi cũ) và `--kiem` (không nạp mô hình, không ghi gì, thoát mã 1 nếu có cảnh thiếu file hoặc lệch vân tay). Với `--only` và `--retime`, cảnh không đọc lại mà vân tay đã lệch được báo `[LECH]`. Mô hình chỉ nạp khi có cảnh cần đọc. Không tính vào vân tay: `pause_before` (chỉ đổi mốc, dùng `--retime`) và độ chính xác int8 hay fp32 (tùy CPU). Dự án làm bằng bản cũ chưa có `van-tay.json` thì lần chạy đầu đọc lại hết.
- Thêm `scripts/khoa_kich_ban.py` (`khoa`, `kiem`, `cap-nhat`, `xem`): ghi `khoa-kich-ban.json` gồm băm `narration`, `subtitle`, `on_screen` (cả dòng nguồn), `claims` từng cảnh lúc người dùng duyệt; `kiem` thoát mã 1 và liệt kê cảnh ĐỔI, THÊM, BỚT; `cap-nhat` nhận cảnh đã đổi vào bản khóa kèm `--ly-do` bắt buộc và lịch sử, và từ chối cảnh có số hoặc `claims` nếu thiếu `--da-kiem-chung`. Không băm `visual`, `pause_before`, `speed`, `voice`, `sfx`. Script chỉ so băm, không đánh giá đúng sai.
- `SKILL.md`: bước 3 (khóa kịch bản), bước 4 (chạy `kiem` trước lồng tiếng, mô tả vân tay), bước 6 và 7 (`khoa_kich_ban.py kiem` và `tts.py --kiem` trước render), phần chạy không giám sát (vẫn khóa, báo kịch bản chưa người duyệt). `agents/qa.md` đọc `lich_su` của file khóa.
- Đã chạy thử: `setup.sh` đầy đủ; `tts.py` với VieNeu thật, giọng Mai Anh, 3 cảnh: lần đầu đọc 3 cảnh (3,8 giây), lần hai không đọc cảnh nào (0,3 giây), `--kiem` khớp (mã 0); đổi lời một cảnh thì `--kiem` thoát mã 1 và chạy lại chỉ đọc đúng cảnh đó, `--kiem` khớp lại; `timeline.json` và `voiceover.wav` đúng như trước. Thử thêm với `synth` giả cho các nhánh `--only` (báo `[LECH]`), `--retime`, `--lam-lai`, đổi `pause_before` (chỉ đổi mốc), xóa `van-tay.json` (đọc lại hết). `khoa_kich_ban.py`: đủ các nhánh khoa, kiem, cap-nhat (kể cả từ chối thiếu `--da-kiem-chung`), thêm và bớt cảnh, khóa trùng, xem. `new_project.sh` khổ dọc 2D, `inject.py`, `hyperframes check` (0 lỗi), `render.sh preview` chạy được trên template chưa có cảnh. Chưa chạy: dựng cảnh thật, `render.sh final`, `check_output.py` ĐẠT trên video có nội dung, nghe thử bằng tai (các phần này không đổi trong bản này).

## [1.8.0] - 2026-11-18

Phụ đề từng từ, tiếng động tự tổng hợp, kiểm bố cục bằng số đo và quy tắc nhịp hình (ý tưởng từ một skill làm phim ngắn hoạt hình bên ngoài; mã và tài liệu tự viết, xem README mục Ghi công).

- Thêm `scripts/moc_tu.py`: ước lượng mốc từng tiếng của lời đọc từ file tiếng từng cảnh (khoảng lặng, chỗ ngắt cụm, chia theo độ dài chữ, dịch ranh giới về chỗ âm lượng thấp nhất), ghi `moc-tu.json`; `--tim "<cụm từ>"` in giây bắt đầu của cụm từ. Không dùng mô hình nhận dạng giọng nói, không tải gì. Phụ đề `subtitle` khác `narration` được ghép theo cụm.
- `scripts/inject.py`: thêm `--tung-tu`. Mốc dòng phụ đề lấy theo tiếng thật thay vì chia theo ký tự, từ đang đọc đổi màu (biến CSS `--cap-hi`, mặc định `#ffd166`) bằng `tl.set` ngay trước dòng đăng ký timeline; chạy lại không có cờ thì gỡ khối đó. Không có `--tung-tu` thì kết quả giống hệt 1.7.0 (đã so từng dòng `index.html` và `phu-de.srt`, chỉ khác ở khối `TUNG-TU` do lần chạy có cờ trước để lại, nay được gỡ).
- Thêm `scripts/tieng_dong.py`: 15 loại tiếng động tổng hợp bằng numpy (vụt, bóp, chạm, đinh, đúng, sai, chuông, ting, gõ cửa, giấy, bước chân, vỗ tay, nước chảy, tim đập, đồng hồ), đặt theo trường `sfx` của cảnh trong `scenes.json` (`luc` theo mốc cảnh hoặc `tu` theo một cụm từ trong lời đọc), ghi `audio/tieng-dong.wav`; `--danh-sach`, `--nghe-thu`.
- `scripts/nhac_nen.py`: trộn cả `audio/hieu-ung.wav` (tiếng bút) và `audio/tieng-dong.wav` khi có; `--chi-hieu-ung` nhận một trong hai file. Không có `tieng-dong.wav` thì hành vi như cũ.
- Thêm `scripts/kiem_bo_cuc.py`: mở composition trong Chrome không giao diện, tua tới 3 mốc mỗi cảnh và giữa mỗi dòng phụ đề, đo chữ tràn khung, chữ đè phụ đề, chữ chồng chữ, chữ ở vùng giao diện TikTok che, đầu và thân nhân vật bị mép khung cắt, phụ đề hoặc chữ che mặt. Thoát mã 1 khi có LỖI.
- Thư viện nhân vật line-art và chibi: gắn thuộc tính `data-nhan-vat` (mã nhân vật) lên nhóm gốc và `data-dau` lên nhóm đầu để `kiem_bo_cuc.py` đo được. Chỉ thêm thuộc tính, không đổi hình; sửa nguồn trong `src/` rồi build lại bằng `tools/build_lineart.sh`, `tools/build_chibi.sh` (cả hai `--check` khớp nguồn trước khi sửa).
- Thêm `references/phu-de-tieng-dong-bo-cuc.md` (cách dùng ba công cụ và mục Nhịp hình: một hành động rơi vào một từ, ít cú cắt, một lần đứng hình có chủ ý, khổ dọc hẹp, không bật tắt trong một khung, đi bộ bằng `walkTo`). `SKILL.md` (bước 4, 5, 6, 7, quy tắc bản quyền, tham khảo), `agents/bien-kich.md` (trường `sfx`, nhịp hình), `agents/dung-canh.md` (`--tung-tu`, `kiem_bo_cuc.py`, nhịp hình), `agents/qa.md` (đọc báo cáo bố cục) trỏ tới tài liệu mới.
- Đã chạy thử: `setup.sh` đầy đủ; video mẫu 3 cảnh 14,2 giây (giọng Mai Anh, có `subtitle` chứa số): `tts.py`, `moc_tu.py`, `new_project.sh` khổ dọc chibi, khổ ngang 2D và khổ dọc line-art, `inject.py --tung-tu` (khổ ngang thêm `--no-burn`), `hyperframes check` 0 lỗi cả ba, `kiem_bo_cuc.py` (0 LỖI; thử thêm một bản cố ý sai: bắt đúng chữ đè phụ đề, chữ tràn khung, mũ và đầu bị mép trên cắt), `render.sh final` khổ dọc chibi 63 giây và khổ ngang 2D 16 giây (khớp số đo cũ), bản nháp line-art 37 giây, `tieng_dong.py` 7 tiếng (có tiếng đặt theo từ), `nhac_nen.py --kieu nhe-nhang` trộn nhạc và tiếng động, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT cả hai khổ. Xem khung hình: từ đang đọc đổi màu đúng, phụ đề không vỡ viền.
- Đo mốc từng tiếng: so với mốc từ của Whisper small (chỉ dùng để đo, không đưa vào skill) trên 30 tiếng của 2 cảnh đếm từ khớp: lệch trung bình 0,08 giây, trung vị 0,065 giây, lớn nhất 0,33 giây. Mốc của Whisper cũng là ước lượng.
- Chưa kiểm: tiếng động chưa được nghe thử bằng tai (chỉ đo phổ, mức và có mặt trong bản trộn), cần nghe và chỉnh `muc` trên video thật; mốc từng tiếng chưa đo với giọng khác Mai Anh và với câu dài trên 25 tiếng không dấu câu; `kiem_bo_cuc.py` chưa đo được nhân vật 3D (vẽ lên canvas) và chưa thử với kiểu `ve-tay`, `ve-net`; ngưỡng vùng giao diện TikTok (300 px đáy, 120 px phải) lấy theo lề sẵn có của template, chưa đối chiếu lại trên điện thoại.

## [1.7.0] - 2026-11-17

Chuẩn hóa phần cơ học của chế độ lồng tiếng cho video có sẵn (đã lặp lại nhiều lần trong ngày với video khui hàng; lỗi nằm ở cùng mấy chỗ: làm mờ, mốc ảnh tĩnh, câu không chắc). Phần phán đoán (viết lời, chọn nguồn thương hiệu, chọn vùng che) vẫn do người duyệt.

- Thêm `scripts/kiem_khung_lam_mo.py`: bảng khung kiểm làm mờ mỗi 0,1 giây (ảnh gốc, ảnh đã mờ, vùng bị mờ), cảnh báo khi vùng mờ chạm tem đỏ (`DO`), da (`DA`), mờ quá rộng (`MO-LAN`), hoặc vùng trắng còn sắc nét (`CON-TRANG`, cần `--vung-trang`). Chỉ báo điểm nghi ngờ, không thay mắt người.
- Thêm `scripts/so_khang_dinh.py`: sổ khẳng định `khang-dinh.json` (mỗi câu thuộc `nhan`, `quan-sat`, `nguon-ngoai` hoặc `khong-khang-dinh`), chặn câu `quan-sat` chưa xác nhận hoặc thiếu mốc giây, câu nhạy cảm chưa xác nhận, nguồn ngoài thiếu đơn vị, link thẳng, ngày hoặc nằm trên tên miền không cho phép; ghi `kiem-chung.md` từ sổ.
- Thêm `scripts/phan_tich_dau_vao.py`: một lệnh ra thông số, tiếng gốc, bảng ảnh tĩnh (`freezedetect`), mốc đổi cảnh, bảng khung mỗi giây, khung độ phân giải gốc cho đọc chữ, và `job.json` mẫu.
- Thêm `scripts/job.py` (`kiem`, `lam-mo`, `sinh`, `dung`): `job.json` gom giọng, tốc độ, các bước làm mờ, mốc ảnh tĩnh, cue, chữ ghi trên hình, kiểu nhạc; `job.py` sinh `ghep.json`, `dong.json` và gọi các script sẵn có.
- Thêm `scripts/kiem_loi_doc.py`: báo lời chồng (lỗi chặn), khoảng cách dưới 0,2 giây, gạch nối kiểu đánh vần, đại từ xưng hô (đếm theo cảnh, ngưỡng do người dùng đặt), từ khen tuyệt đối, tên riêng viết nguyên dạng trong `narration`, lời dài hơn đoạn ảnh tĩnh; in tiếng mỗi giây từng cảnh.
- Tách mục "Chế độ lồng tiếng cho video có sẵn" ra `references/che-do-video-co-san.md` (kèm mục Job và thứ tự chạy); `SKILL.md` chỉ giữ phần tóm tắt và trỏ sang.
- `scripts/setup.sh`: cài `opencv-python-headless==5.0.0.93` (ghim; chấp nhận bản opencv-python đã có đúng pin), vì các script làm mờ và kiểm khung cần gói này.
- `scripts/dung_lai_video_co_san.sh`: khi `chuan_am.sh` chỉ báo âm lượng lệch mục tiêu (đã ghi file chuẩn hóa) thì vẫn chép ra `output/` và in lại cảnh báo ở cuối; lỗi thật của `chuan_am.sh` (dòng `[LOI]`) vẫn dừng chuỗi. Trước đây `set -e` dừng cả chuỗi và không chép ra gói. Đây là chỗ duy nhất đổi hành vi của script cũ.
- `profiles/unbox.md`: trỏ tới bảng khung kiểm làm mờ và sổ khẳng định. `lam_mo_phieu_chat.py`, `lam_mo_vung_trang.py`: đổi tham chiếu sang `references/che-do-video-co-san.md` (chỉ đổi chữ).
- Đã chạy thử: năm script mới trên video tổng hợp (mờ đúng, mờ thiếu, mờ lấn sang tem đỏ và da; sổ khẳng định đủ ca chặn và ca đạt; lời chồng, xưng hô, viết tắt) và chuỗi `job.py kiem`, `lam-mo`, `dung` với giọng đọc thật của `tts.py` (Hải Đăng), có kéo dài ảnh tĩnh và ghi chữ. Chạy `setup.sh` đầy đủ, rồi một video mẫu 2D khổ dọc trọn quy trình (`tts.py`, `new_project.sh`, `inject.py`, `hyperframes check` đạt, `render.sh final` 14 giây cho 6,4 giây video, `chuan_am.sh`, `check_output.py` ĐẠT).
- Chưa kiểm: các script mới chưa chạy trên video khui hàng thật (chỉ video tổng hợp), nên ngưỡng `DO`, `DA`, `CON-TRANG` chưa được hiệu chỉnh trên phiếu và tem thật; danh sách từ khen tuyệt đối, cụm câu nhạy cảm và tên miền cấm là danh sách đề xuất, cần bổ sung khi gặp ca mới; chưa nghe lại bằng tai cách đọc "A-đáp", "ô bê giê e", "ét pê ép"; `kiem_loi_doc.py` không có ngưỡng tiếng mỗi giây vì chưa có số đo đủ.

## [1.6.0] - 2026-11-17

Bài học từ một job khui hàng kem nền OBgE (720x1280, 88 giây, người dùng chê làm mờ quá lố và yêu cầu bỏ thông tin không chắc).

- Thêm `scripts/lam_mo_phieu_chat.py`: làm mờ phiếu giao hàng chặt hơn `lam_mo_vung_trang.py`. Chỉ nhận vùng trắng trong `--vung X0,X1,Y0,Y1`, bỏ thành phần nằm trong tem đỏ (chữ trắng "hàng dễ vỡ" bị bắt nhầm), nở bao lồi 7 px thay vì 17, giữ nguyên hình cho mảnh nhỏ (mép phiếu lộ ra ở cạnh thùng sau khi úp, phóng to thấy vạch mã vạch). Chạy hai lượt (dải clip, rồi vùng hẹp quanh thùng). Đã chạy thử trên job đó: kết quả hai lượt giống từng điểm ảnh (PSNR vô cực) với bản đã giao cho người dùng sau khi sửa; người dùng chưa xem lại. Cần `opencv-python` như các script làm mờ khác.
- `SKILL.md` (chế độ video có sẵn): hướng dẫn dùng script mới, lời cho đoạn ảnh tĩnh chạy theo chuỗi ý và rút cho vừa 2,5 đến 3,4 giây mỗi ảnh, quy tắc "không chắc thì bỏ" (cọ tích hợp khác cọ tháo rời; thông cáo của hãng không đủ làm căn cứ cho đúng mẫu), tìm nguồn thương hiệu (bỏ trang bán lẻ, trang chính thức có thể bán bản PRO khác hộp), `tts.py --only` phân cách bằng dấu phẩy, `--retime` sau khi xóa cảnh, đổi video đã làm mờ trong `ghep.json`.
- `profiles/unbox.md`: mục soát trước khi gọi QA thêm che chặt và bỏ câu quan sát không chắc. `scripts/lam_mo_vung_trang.py`: ghi thêm giới hạn đã biết (chỉ đổi chữ).
- Chưa chạy thử `setup.sh`, `new_project.sh`, `inject.py`, `render.sh` vì không bị ảnh hưởng (chỉ thêm script cho chế độ video có sẵn và sửa tài liệu). Chưa kiểm tra bằng tai cách đọc "A-đáp", "ô bê giê e", "ét pê ép".

## [1.5.0] - 2026-11-17

- Thêm `scripts/chu_may_chu.py`: tạo chữ ghi trên video hiện từng chữ như máy đánh chữ kèm dòng nguồn nhỏ (file `.ass`), và ghi vào video bằng bộ lọc `ass` của ffmpeg (mã hóa lại hình crf 16, giữ tiếng). Đã chạy thử trên job đó: `.ass` giống từng dòng và video giống từng điểm ảnh (PSNR vô cực) với bản đã giao cho người dùng; người dùng đã xem khung hình, chưa báo lỗi. Font mặc định Inter (có sẵn trên máy chạy thử, hỗ trợ tiếng Việt); chưa thử font Be Vietnam Pro. `SKILL.md` thêm bước 5b, `profiles/unbox.md` thêm mục "Chữ ghi trên video".

## [1.4.0] - 2026-11-17

Bài học từ một job lồng tiếng thật cho video khui hàng cáp HDMI (720x1280, 90 giây, 20 câu, gồm phần quay thật và 17 ảnh tĩnh).

- Thêm `scripts/lam_mo_tay.py`: làm mờ bằng khung đặt tay theo mốc giây, cho phiếu giao hàng bị bóc nghiêng, tay che hoặc rách thành mảnh nhỏ mà `lam_mo_vung_trang.py` bỏ sót (trên job thật, phiếu lộ ra ở giây 2,5 đến 3,1 dù script báo OK). Đã chạy thử lại trên job đó: kết quả giống bản dựng tay (PSNR 50 dB, cùng 25 khung bị mờ).
- Thêm `scripts/dung_lai_video_co_san.sh`: một lệnh chạy lại ghép lời, cập nhật `total` trong `timeline.json`, nhạc nền, chuẩn âm, chép ra gói sau mỗi lần sửa lời hoặc làm mờ. Đã chạy thử trên job đó: ra video dài bằng bản dựng tay (91,57 giây); file không giống từng byte vì mã hóa lại.
- `SKILL.md` (chế độ video có sẵn): lập bảng mốc/ảnh/lời bằng `freezedetect`, lời cách nhau tối thiểu 0,2 giây, kiểm khung mỗi 0,1 giây khi làm mờ, trỏ tới script mới, cách viết chữ viết tắt, mức nhạc nền cho video lời thưa.
- `references/giong-doc.md`: bảng cách viết liền cho viết tắt (HDMI, HDR); viết có gạch nối bị đọc rời và ngắt quãng. Cách đọc chưa được người dùng xác nhận lại bằng tai.
- `profiles/unbox.md`: câu mở đầu mẫu không đại từ, tìm trang hãng theo đúng SKU, nhãn QR chỉ nói "quét để kiểm tra", soát làm mờ và nhạc nền.
- `scripts/lam_mo_vung_trang.py`: ghi thêm giới hạn đã biết trong phần mô tả đầu file (chỉ đổi chữ).
- Chưa chạy thử `setup.sh`, `new_project.sh`, `inject.py`, `render.sh` vì không bị ảnh hưởng (chỉ thêm script cho chế độ video có sẵn và sửa tài liệu). `lam_mo_tay.py` và `dung_lai_video_co_san.sh` cần `opencv-python` và `soundfile` như hai script của 1.3.0.

## [1.3.0] - 2026-11-17

- `SKILL.md`: thêm mục "Chế độ lồng tiếng cho video có sẵn" (phân tích video, viết lời theo mốc, làm mờ vùng nhạy cảm, ghép lời, giao); sửa mô tả để việc viết lời, lồng tiếng và làm mờ cho video có sẵn không còn bị loại.
- Thêm `scripts/lam_mo_vung_trang.py` (làm mờ phiếu giao hàng hoặc vùng trắng trong một khoảng thời gian) và `scripts/ghep_loi_video_co_san.py` (đặt lời của `tts.py` đúng giây của video có sẵn, kéo dài ảnh tĩnh bằng giữ khung hình, ghi `phu-de.srt`).
- `profiles/unbox.md`: giảm đại từ xưng hô, mục ảnh tĩnh cuối video, dùng script làm mờ.
- `references/giong-doc.md`: tốc độ đọc Hải Đăng đo được (khoảng 4,2 tiếng mỗi giây) và cách ghi tên riêng, chỉ số; `agents/bien-kich.md` trỏ tới đó.
- `scripts/chuan_am.sh`: sửa lời cảnh báo khi không có nhạc nền (chỉ đổi chữ, không đổi ngưỡng).
- Đã chạy thử hai script mới trên một job thật (video 720x1280, 88 giây, 14 cảnh): mốc giữ khung hình trùng bản dựng tay trước đó, độ giống khung hình 3 giây đầu SSIM 0,994, lời không chồng nhau; làm mờ khoảng 2 phút cho video này trên máy chạy thử. Chưa chạy lại `setup.sh`, `new_project.sh`, `inject.py`, `render.sh` vì không bị ảnh hưởng; chưa kiểm tra bằng tai cách đọc tên thương hiệu.
- Hai script mới cần `opencv-python` và `soundfile`; `setup.sh` chưa ghim hay cài `opencv-python`, nên chưa thêm vào đó (chưa có bản ghim đã kiểm). Workspace chạy thử đã có sẵn.

## [1.2.0] - 2026-11-15

- Thêm hồ sơ thể loại `unbox.md` (mở hộp từ góc nhìn người tiêu dùng, trên cảnh quay thật của người dùng): giọng người mua, phân loại thông tin (lời ghi trên bao bì, quan sát, thông tin ngoài có nguồn), cấu trúc cảnh, câu hỏi gom ở bước 0, danh sách soát trước QA, metadata.
- `agents/qa.md`: thêm mục đối chiếu yêu cầu riêng của brief và các lỗi hay gặp (từ tuyệt đối chưa đo, nhãn dịch lệch, lời lệch hình, phụ đề không khớp).
- `SKILL.md`: ghi cách chạy render nền bằng `setsid nohup` và gom sửa chữ trước khi render bản cuối.
- Chưa thêm script dựng clip theo cảnh và render nháp theo cảnh: bản dùng ở job mẫu gắn cứng tên dự án, cần tổng quát hóa và chạy thử trước. Chưa chạy thử đầu cuối bằng `setup.sh` và `new_project.sh` cho thay đổi này (chỉ thay đổi tài liệu).

## [1.1.0] - 2026-11-14

- Kiểu `ve-net`: bàn tay cầm bút đổi từ SVG vẽ bằng code sang ảnh PNG (`assets/venet/hand.png`, `hand-shadow.png`), do người dùng tạo bằng Grok; `new_project.sh` chép ảnh vào `build/<khổ>/assets/`.
- Bàn tay cử động tự nhiên hơn: cổ tay xoay theo vị trí, nhấc bút theo đường cong khi chuyển nét, bóng đổ lùi xa khi nhấc, rung nhẹ tất định.
- Thêm `tools/tach_ban_tay.py` để tách nền ảnh bàn tay mới.
- Ghi công ảnh bàn tay trong README và `references/ve-net.md`.
- Đã chạy thử trọn video mẫu 124 giây (Mac mini M6, 11 cảnh): lồng tiếng, `inject.py`, `hyperframes check` 0 lỗi, `render.sh` bản xem trước khổ dọc khoảng 340 giây (2,7 giây cho mỗi giây video), `check_output.py` ĐẠT. Chưa thử khổ ngang.

## [1.0.0] - 2026-11-14

Mốc phiên bản đầu tiên, tính từ trạng thái `main` tại commit `fcf0306`. Gần nhất trước mốc này:

- Thêm lớp tính cách (cách diễn) cho vai.
- Thêm thư viện hồ sơ vai và đổi skin theo cảnh.
- Sửa `chuan_am.sh` làm hỏng bản gốc không nhạc, `setup.sh` cài lại khi đổi pin, kiểm `venet-chu.js` trong CI.
