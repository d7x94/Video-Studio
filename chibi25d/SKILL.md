---
name: "chibi25d"
description: "Quy trinh lam video TikTok 9:16 tieng Viet kieu chibi 2.5D: nhan vat, con vat, do vat, boi canh ve bang ma (bo hq co thu vien nguoi, con vat, phuong tien gia dinh, mien que). Mac dinh dung bo hq (canvas, may quay phoi canh, nhan vat khop tay, phu de sang tung tieng, giong VieNeu, kieu Mot Cu May: phim thoai nhieu vai, quay lien mot mach), mot lenh tu kich ban den goi giao (video, anh bia, phu de, metadata), nhac nen chi chen khi can. Luong SVG + HyperFrames cu chi dung cho du an co canh.js, hinh phang hoac series. Dung khi nguoi dung goi chibi25d, Mot Cu May, hoac muon video chibi nhan vat moi, canh co hanh dong va may quay bam theo."
---

# chibi25d

Phiên bản skill: 0.34.0 (khớp file `VERSION`; xem `CHANGELOG.md`).

Độc lập với `video-studio`: có bản chụp riêng các script nền (`scripts/`), template, giọng đọc, `vai/`, `tinh-cach/`, và **không đồng bộ lại** từ `video-studio` (sửa thẳng trong `chibi25d/`). Có tệp môi trường riêng `~/studio/chibi25d.env`. Không casting: nhân vật vẽ mới từng video (`vai-moi.json`), không đụng dàn nhân vật khóa của `video-studio`. Thay cho skill cũ `chibi2dnew` (đã gỡ): dự án `chibi2dnew` mở lại ở đây thì đọc mục "Hình phẳng" trong `references/canh-js.md`.

Chỉ làm: khổ dọc 9:16, kiểu chibipy, nhân vật, con vật, đồ vật, bối cảnh **mới** (vẽ bằng Python), một người dẫn chuyện hoặc thoại nhiều vai, phụ đề cụm ngắn, nhạc nền tự tạo bằng code (bộ `hq`: mặc định không nhạc; khi cần thì nhạc Incompetech có ghi công hoặc tự tạo). Không làm: khổ ngang, YouTube, các kiểu hình khác, dịch, đọc văn bản. Những việc đó dùng `video-studio`.

`SKILL` là thư mục chứa file này. Ngôn ngữ nội dung: tiếng Việt. Trao đổi với người dùng bằng tiếng Việt, ngắn gọn.

## Luật không được bỏ

- Mọi số liệu, khuyến cáo, quy định phải có nguồn uy tín, link cụ thể, đã mở và đối chiếu; không dùng Wikipedia; nguồn không rõ thì ghi rõ là không rõ. Truyện hư cấu không có claim thì ghi `claims` rỗng và `kiem-chung.md` mức thấp. Truyện dân gian, giải thích hiện tượng thật (khoa học, tập tục) có claim: viết từng claim là chuỗi, chạy `python3 SKILL/scripts/ma_khang_dinh.py gan DU_AN` (gán mã k01...), mở từng nguồn rồi ghi mỗi claim một dòng `Đúng` trong `kiem-chung.md`; link đã đối chiếu điền vào `meta.nguon`. Câu chi tiết không tìm được nguồn thì bỏ khỏi lời đọc, không giữ lại. Chủ đề sức khỏe, thủ tục: dùng `video-studio` (có agent kiểm chứng).
- Không dùng hình, nhạc, logo, nhân vật của người khác. Mặc định không có nhạc nền; chỉ chèn sau bước chọn nhạc (`references/hq.md`). Ngoại lệ về nhạc: mẫu nhạc cụ thu âm CC0 ghim trong `hq/nhac-cu.json`, và các bài Kevin MacLeod (CC BY 4.0, bắt buộc ghi công) ghim trong `hq/nhac-nen.json` cho bộ `hq`. Mọi hình là hàm vẽ bằng mã.
- Không đăng tải. Nhãn nội dung AI do người dùng quyết khi đăng.
- Nhân vật đã chốt thì không tự đổi giữa chừng. Nhân vật mới khai trong `vai-moi.json` của video đó.
- Tiêu đề chỉ hiện khoảng 2 giây đầu rồi mờ (`lap.py` làm sẵn). Cảnh có nhân vật nào cũng phải có hành động rõ; hành động lớn dành cho mở đầu, cú lật, cao trào; máy quay bám theo hành động.

## Hình 2.5D và hình phẳng

Nhân vật đổ khối (`KHOI` trong `chibipy_ve.py`, `CHIBI25D_KHOI=0` để ra hình phẳng, đặt trước mọi lệnh `chay.py`) và phông 4 lớp thị sai: đầu `canh.js` gọi `const nen = K.nenLop(C, M, { tienCanh: true, tienCanhTu: 2.5 });`, trong `__POST` gọi `nen.ve(c, t)`. Chi tiết và hàm `K`: `references/canh-js.md`.

## Bộ dựng mặc định: hq

Kiểu "Một Cú Máy" (phim thoại nhiều vai, quay liền một mạch): mục cùng tên trong `references/hq.md`. Mọi video mới dùng bộ `hq/` (không cần người dùng xin "chất lượng cao"): đọc `references/hq.md` rồi làm theo, **không đọc phần còn lại của file này** trừ "Luật không được bỏ". Bộ này dùng lại được giữa các lô, không viết thư viện mới. Nhân vật người lấy từ thư viện (`references/nhan-vat-hq.md`) rồi đổi màu, đồ, phụ kiện theo truyện; chỉ khai `nv()` mới khi thư viện không có người cần.

Chỉ dùng luồng SVG + HyperFrames ở các mục dưới khi: mở lại dự án đã có `tools/canh.js`; người dùng xin hình phẳng; series nhiều tập chung nhân vật; video dài hơn 120 giây (hq nhận `muc_tieu` 60 đến 120). `canvas/` (`references/canvas.md`) chỉ để mở lại dự án cũ đã có `scene.js`.

## Tiết kiệm chi phí

Token tốn nhất là ngữ cảnh phải mang theo ở mọi lượt gọi, rồi tới mã viết ra, ảnh và vòng sửa. Đo một phiên làm 6 video chung một ngữ cảnh (2026-12-24, phiên đó tự viết bộ dựng hình riêng): trung bình khoảng 240 nghìn token mỗi lượt, 126 lượt.

- Không in mã nguồn skill (`cat`, `sed` cả file trong `scripts/`, `assets/`) vào phiên: tra hàm ở `references/canh-js.md`, cần chi tiết thì `grep` đúng tên. Đọc mỗi file tham chiếu một lần.
- Log dài ghi ra file, chỉ in dòng cần (`cho.py`, `tail`, `grep LOI`).
- Nhiều video: viết xong một dự án (`canh.js` kiểm 0 LỖI) mới sang dự án sau, không mở lại dự án cũ; render cả lô bằng `hang_doi.py`. Lô lớn thì đề nghị người dùng làm mỗi 1 đến 2 video một phiên.
- Viết hết `scenes.json`, `cue.json`, `canh.js` rồi mới chạy.
- Bố cục: `kiem_nhanh.py` in mọi mốc giây của cùng một lỗi (`cung loi o:`), sửa hết trong một lượt.
- Xem hình: một tấm `anh_nho.py` cho mỗi vòng, chỉ mở khung lớn ở mốc nghi ngờ. Vòng sửa sau chỉ chụp lại mốc vừa sửa: `chay.py DU_AN --tu lap --den chup --moc 12.3,14`, rồi `anh_nho.py`. Trước khi render cũng xem khung giữa cú chuyển cảnh (`chup_them`).
- Sau render: `python3 SKILL/scripts/kiem_video.py DU_AN/output/*.mp4 --ra DIR`, mở `*-luoi.jpg`, và `*-chop.jpg` nếu có. Soát chuyển động tay, vật cầm: thêm `--tai 12.3,41` (một ảnh, mỗi hàng 6 khung liên tiếp).
- Chờ việc chạy nền: `python3 SKILL/scripts/cho.py LOG` (đặt timeout của lệnh 600000 ms), không `sleep` rồi đọc log nhiều lần.
- Không gọi agent phụ trừ khi người dùng yêu cầu. Đo trên ba lô 6 video (2026-12): lô dùng 8 đến 14 agent phụ để dựng và sửa tốn gấp khoảng 5 đến 7 lần lô chỉ dùng một agent chấm. Lời dặn kiểu "cứ làm kỹ, không giới hạn giờ" không phải yêu cầu chia việc cho agent phụ.

## Soát hình một lượt

Xem tấm ảnh nhỏ theo danh sách này rồi sửa gộp: nhân vật hay đồ vật bị mép khung cắt; chữ, tiêu đề, phụ đề che mặt; đồ vật đọc ra thành vật khác; tay rời thân, vật cầm lệch tay; cảnh tối sáng nhấp nháy; hai cảnh liền nhau giống hệt khung; dấu tiếng Việt hai dòng chữ lớn chạm nhau (ảnh bìa); số liệu trên hình khác lời đọc.

## Dòng chạy (luồng SVG + HyperFrames)

`python3 SKILL/scripts/chay.py DU_AN [--tu BUOC] [--den BUOC]`, các bước: `kiem, tts, ve, lap, kiem-dung, chup, render, am, bia, goi` (mô tả đầy đủ ở đầu `chay.py`). Lệnh dừng ở bước lỗi và nói rõ vì sao.

1. **Cài một lần**: `bash SKILL/scripts/setup.sh` (HyperFrames, GSAP, font, VieNeu, giọng). Mỗi lệnh Bash là shell mới: `chay.py` tự nạp `~/studio/chibi25d.env`; muốn gọi `hyperframes` trực tiếp thì `source ~/studio/chibi25d.env` trong cùng lệnh.
2. **Ý tưởng và kịch bản**: đọc sổ video đã làm của dự án trước khi chọn chủ đề. Viết `DU_AN/scenes.json` (mẫu `vi-du/con-cho-cap-vi/scenes.json`): `narration` theo cách đọc cho TTS, `on_screen.title` cho cảnh mở đầu (`|` để xuống dòng), `claims` rỗng nếu hư cấu, `pause_before`, `speed`. Viết `kiem-chung.md`, `kich-ban.md` theo mẫu của `video-studio` nếu cần. Chạy `python3 SKILL/scripts/uoc_luong.py DU_AN --muc-tieu 60` trước `tts.py`: đếm âm tiết (số từ tách theo khoảng trắng) và ước thời lượng, bằng chữ cho con số; Hải Đăng 0,91 đọc khoảng 3,9 âm tiết mỗi giây (đo trên 3 video thật, ước lượng lệch dưới 2%), nên 60 giây cần khoảng 210 âm tiết. Đo lại sau `tts.py`, lệch quá 10% so với mục tiêu thì thêm lời hoặc đổi `speed`. **Nhiều giọng**: mỗi cảnh trong `scenes.json` có thể có `voice` và `speed` riêng (người kể một giọng, nhân vật giọng khác; lời nhân vật viết thành cảnh riêng chứa đúng câu nhân vật nói). `uoc_luong.py` tính tốc độ theo từng giọng (`RATE_GIONG`: Hải Đăng, Thái Sơn; giọng chưa đo thì báo cảnh báo). Thái Sơn đọc chậm: để 60 giây phải đặt `speed` 1.1 (ở 0.95, 208 âm tiết ra 67 giây). Nghe thử giọng trước khi chốt bằng `python3 SKILL/scripts/mau_giong.py --cau "câu" --giong "Thái Sơn,Hải Đăng" --ra DIR` (mỗi giọng một file mp3) hoặc `--doan DOAN.json` (ghép phân vai người kể và nhân vật thành một file); gửi mp3 cho người dùng chọn. Lời đọc viết theo cách đọc ("pét ri co", "một chín sáu tư"); khai `hien_thi` ở gốc `scenes.json` (`{"pét ri co": "petrichor"}`) để phụ đề hiện đúng chữ, `tu_khoa` vẫn khớp. `scenes.json` mỗi cảnh có thể có `tu_khoa` (danh sách cụm viết đúng như trong phụ đề, vd `["ma trơi"]`): `inject.py` tô màu, `khung_phu_de.py` làm cụm đó to hơn và bật lên; chọn ít, chỉ tên hiện tượng, con số, cú lật. Khối `meta` trong `scenes.json` (`tien_de`, `cu_lat`, `thong_diep`, `luat_chia_khoa`, `thang_leo`, `nhan_vat`, `tieu_de_dang`, `mo_ta`, `hashtag` (danh sách hoặc chuỗi `"#a #b"`), `hu_cau`, `nguon`) cho `dong_so.py`, `tao_giao.py` và `kiem_trung.py` dùng. `chay.json` có `muc_tieu` (giây) và `so_video` (đường dẫn bản sao sổ video, vd đọc `claude/so-video-da-lam.md` bằng công cụ Projects rồi ghi ra file tạm) thì bước `kiem` tự so và dừng nếu lệch hay trùng ý; `cam_mo_dau` là các cụm không được mở đầu bằng. Sửa lời sau khi đã khóa kịch bản: xóa khóa bằng `chay.py DU_AN --mo-khoa` (chủ động, không tự mở khóa).
3. **Tạo dự án**: `bash SKILL/scripts/tao_du_an.sh ~/studio/<slug>` (ra `build/portrait/`, `tools/`, `qa/`, `renders/`).
4. **Nhân vật mới**: `DU_AN/vai-moi.json` (mẫu có sẵn). Mỗi vai là `spec` và `look` truyền cho `chibipy_ve.character()` (id, build, top, topColor, hair, hat, prop, gait... xem `references/nhan-vat-chibi-py.md` và `chibipy_ve.py`), `toc_do` tùy chọn. Đồ vật, gian hàng, xe, bến, cổng, đèn đường, con chó, dưa hấu (`dua`, `dua_cat`), quả bóng (`bong`), rào (`rao`), bụi cây (`bui`), cổng trường (`truong`), sạp dưa (`sap_dua`), tờ giấy (`to_giay`), bướm, sao: có sẵn trong `scripts/kho_ve.py` (chữ trên biển hiệu của nền bị bỏ vì `hyperframes check` báo `text_box_overflow` khi biển bị mép khung cắt); thêm đồ mới thì thêm hàm vẽ SVG và đưa vào `main()`. `python3 SKILL/scripts/kho_ve.py DU_AN` ghi `bien-the.js` và bản xem nhanh `qa/art/*.svg` (`rsvg-convert` ra PNG để xem). Xem ảnh các phần trước khi dựng cảnh.
5. **Mốc theo lời**: `DU_AN/cue.json` (mẫu có sẵn) đặt tên cho các mốc: `"ong_ca": {"cum": "ông bán cá", "canh": "s02"}`, `"tua_lai": "@s07"` (đầu cảnh), `"cum$"` (giây kết thúc), `"cum#2"`, `"cum +0.3"`. `tts.py` xong mới chạy được; đổi lời thì chạy lại `cue.py`. Trong canh dùng `CUE.ong_ca`. Không gõ tay giây từ ảnh chụp.
6. **Cảnh của video**: `DU_AN/tools/canh.js`. Đọc `references/canh-js.md` (hàm `K`, `Plan`, máy quay, quy tắc) và mẫu `vi-du/con-cho-cap-vi/canh.js` một lần; không đọc mã `assets/canh2d.js`, `scripts/*.py` để tra hàm.
7. **Xem trước khi render** (rẻ trước, đắt sau): vòng sửa chỉ chạy `python3 SKILL/scripts/kiem_nhanh.py DU_AN` (lắp cảnh và kiểm bố cục, in số LỖI, cảnh báo nặng, gợi ý hạ nhân vật; thoát 1 nếu còn LỖI) cho tới khi 0 LỖI. Khi đó mới `chay.py DU_AN --tu lap --den chup` (trước đó `kho_ve.py` chạy một lần là đủ, `--tu ve` vẽ lại cả đồ vật bổ sung, không cần chạy thêm script nào), rồi `python3 SKILL/scripts/anh_nho.py DU_AN` gộp các khung thành `qa/snap/nho.jpg` để xem một lần; chỉ mở khung lớn `qa/snap/frame-*.png` ở thời điểm nghi ngờ (các `contact-sheet*.jpg` vẫn có). Sửa `canh.js`, gom nhiều chỗ sửa mỗi lượt. Đồ vẽ riêng của một video: `DU_AN/tools/art.py` có `build()` trả `{tên: svg}`, `kho_ve.py` tự nạp vào `M`. Cảnh có hiệu ứng muộn thì thêm mốc trong `chay.json` (`chup_them`). **Khung phụ đề**: bước `lap` tự chạy `khung_phu_de.py` (tắt bằng `chay.json` `"khung": false`): cụm thường nằm trong khung nền tối bo tròn, chữ 62px; cụm có từ khóa 96px, vàng, phóng 1,15 lần trong 0,15 giây lúc hiện (chỉnh `{"khung": {"cum": 62, "nhan": 96, "mau_nhan": "#ffd23f", "pop": 1.15}}`). `lap` sinh lại `index.html`, nên chạy lại `lap` thì khung tự áp lại; nếu gọi `lap.py` trực tiếp thì chạy thêm `khung_phu_de.py DU_AN`. Chữ bật trong cảnh (`K.pop`) đặt ngoài dải phụ đề: với `cum_y` 0.35, đặt ở khoảng 0.20 chiều cao khung hoặc cao hơn, không thì hai chữ đè nhau. Đọc cảnh báo `kiem_bo_cuc.py`: `PHU-DE-CHE-MAT` thì hạ nhân vật, hoặc đổi `cum_y` trong `chay.json` và kiểm lại cả video. **Soát tư thế trước khi render cuối** (lỗi phát hiện sau render phải render lại cả video): chụp một tấm trải đều cả video (mỗi 3 đến 4 giây một khung, `hyperframes snapshot --at`), xem tay, khuỷu, vật cầm trên tay; phóng to vài khung và xem khung liên tiếp ở đoạn tay cử động mạnh.
8. **Render và giao**: một lệnh chạy nền rồi chờ bằng `cho.py`, không `sleep` nhiều lượt. Render video dài hơn khoảng 1 phút vượt giới hạn 10 phút của một lệnh, nên phải dùng `setsid` (không có thì render bị huỷ khi shell thoát):
   ```bash
   nohup setsid bash -c 'python3 SKILL/scripts/chay.py DU_AN --tu render --den goi; echo XONG $?' > DU_AN/qa/render.log 2>&1 &
   python3 SKILL/scripts/cho.py DU_AN/qa/render.log   # đặt timeout của lệnh 600000 ms; [CHUA XONG] thì gọi lại
   ```
   `XONG 0` là đạt, số khác là lỗi. Gom mọi sửa trước khi render. `goi` tự tạo `metadata.md`, `credits.md` từ `meta` trong `scenes.json` nếu thiếu; còn dòng `... (điền` thì viết mô tả, hashtag rồi chạy lại. Thời gian render, RAM, `--start/--end`, file giao quá nặng: `references/render.md`.
9. **Sau khi giao**: gửi từng file trong `output/` và `bia_9x16.png`; ghi một dòng vào sổ video của dự án (`python3 SKILL/scripts/dong_so.py DU_AN` in sẵn dòng từ `scenes.json` (kể cả khối `meta`), `chay.json`, `timeline.json`; cột nào `meta` chưa có thì còn `...`, điền rồi chép vào sổ bằng công cụ Projects); tin nhắn cuối nói rõ những gì đã tự quyết thay cho cổng duyệt (nếu chạy thẳng) và những chỗ lệch mục tiêu (thời lượng...).

## Sản xuất hàng loạt

Series nhiều tập chung nhân vật (kịch bản cả series duyệt một lần, sao chép vai và máy quay giữa các tập, bố cục đám đông): đọc `references/series-nhieu-tap.md` trước khi viết `canh.js` của tập 2.

Làm nhiều video một lượt: viết xong kịch bản, `cue.json`, `canh.js` cho từng dự án rồi chạy `python3 SKILL/scripts/hang_doi.py DU_AN1 DU_AN2 DU_AN3`. Giai đoạn 1 (rẻ) chạy `kiem` đến `chup` cho cả lô, lỗi sớm lộ ra trước khi tốn thời gian render; giai đoạn 2 (đắt) `render`, `am`, `bia`, `goi` chạy nối tiếp từng dự án, không bao giờ hai render song song (máy 2 nhân), dự án lỗi bị bỏ qua, các dự án còn lại vẫn chạy; log ở `DU_AN/qa/hang-doi.log`, cuối cùng in bảng tóm tắt. Render mất khoảng 8 giây máy cho 1 giây video nên chạy nền bằng `nohup setsid python3 SKILL/scripts/hang_doi.py ... > log 2>&1 &` rồi đọc log sau (thử 2026-12-18: chạy bằng `nohup ... &` không có `setsid` thì render bị hủy với `render_cancelled_parent_exited` ngay khi lệnh shell gọi nó kết thúc; có `setsid` thì sống). Trong lúc render thì không chạy `kiem_nhanh.py` hay `chup` của dự án khác (tranh CPU làm cả hai chậm).

Phân vai model (đúng quy định dự án: chỉ haiku và sonnet; opus chỉ cho kiểm chứng nội dung sức khỏe, thủ tục, mà chibi25d không làm):
- haiku: tìm ý theo sổ video (`kiem_trung.py` lọc trước), viết kịch bản nháp và `scenes.json` kèm `meta`, đếm âm tiết bằng `uoc_luong.py`, điền sổ bằng `dong_so.py`.
- sonnet: `cue.json`, `canh.js` (chỉ phần đặc biệt, phần máy quay dùng `K.autoCam`), xử lý lỗi bố cục.
- script, không tốn token: `tts`, `ve`, `lap`, `kiem-dung`, `chup`, `render`, `am`, `bia`, `goi`, `tao_giao.py`, `hang_doi.py`.

## Mẫu `metadata.md` và `credits.md`

`metadata.md`: tiêu đề, mô tả hai đến ba câu, hashtag, chữ trên ảnh bìa, nhắc chọn nhãn AI khi đăng. `credits.md`: kịch bản do studio viết (hư cấu, nguồn nếu có), nhân vật và bối cảnh là đồ họa tự vẽ bằng Python (SVG) dựng bằng HyperFrames, giọng VieNeu (giữ watermark âm thanh mặc định), nhạc tự sáng tác bằng code.

## Ảnh bìa

Đổi cảnh bìa sau khi đã render: sửa `bia.canh` trong `chay.json` rồi `python3 SKILL/scripts/chay.py DU_AN --tu bia --den bia` (không phải render lại), rồi `--tu goi --den goi` để cập nhật thư mục giao. Chọn cảnh không có chân hay tay nhân vật che chữ trên khối chữ hay biển hiệu (bản đầu của video mẫu bị chân che một chữ).

Chữ che mặt hay nhân vật quá cao: thêm `"chu_the": "X,Y"` (tâm nhân vật trong khung video 1080x1920), `"cao": 1220` (kéo tâm đó xuống y này), phóng bằng `phong`; phần thiếu lật gương nên xem `qa/bia_kiem.jpg`. Nhãn chữ trong cảnh lọt lên bìa thì ẩn bằng `an`.

`chay.json` mục `bia`: `canh` (cảnh có hình đẹp, thường có nhân vật và con vật), `tieu_de` tối đa hai dòng cách nhau `|`, `phu` một câu móc ngắn. Chữ nằm trong vùng an toàn của TikTok (xem `references/anh-bia-tiktok.md`).

## Lỗi đã gặp

Gặp lỗi bố cục, ảnh bìa, giọng đọc hay render thì đọc `references/loi-da-gap.md` (không đọc trước khi cần).
