---
name: "chibi2dnew"
description: "Quy trinh lam video TikTok 9:16 tieng Viet kieu chibi 2D, nhan vat, con vat, do vat va boi canh deu moi, ve bang Python va dung bang HyperFrames, giong VieNeu. Chay mot lenh tu kich ban den goi giao (video, anh bia, phu de, metadata). Dung khi nguoi dung goi chibi2dnew hoac muon video chibi nhan vat moi, canh co hanh dong va may quay bam theo."
---

# chibi2dnew

Phiên bản skill: 0.1.1 (khớp file `VERSION`; xem `CHANGELOG.md`).

Quy trình **độc lập** với `video-studio`: có bản chụp riêng các script nền (`scripts/`), template, giọng đọc, `vai/`, `tinh-cach/`. Sửa `video-studio` không làm đổi chibi2dnew; muốn lấy bản sửa mới thì chạy `bash tools/dong_bo_chibi2dnew.sh` trong repo rồi đóng gói lại.

Chỉ làm: khổ dọc 9:16, kiểu chibipy, nhân vật, con vật, đồ vật, bối cảnh **mới** (vẽ bằng Python), một người dẫn chuyện, phụ đề cụm ngắn, nhạc nền tự tạo bằng code. Không làm: khổ ngang, YouTube, các kiểu hình khác, dịch, đọc văn bản. Những việc đó dùng `video-studio`.

`SKILL` là thư mục chứa file này. Ngôn ngữ nội dung: tiếng Việt. Trao đổi với người dùng bằng tiếng Việt, ngắn gọn.

## Luật không được bỏ

- Mọi số liệu, khuyến cáo, quy định phải có nguồn uy tín, link cụ thể, đã mở và đối chiếu; không dùng Wikipedia; nguồn không rõ thì ghi rõ là không rõ. Truyện hư cấu không có claim thì ghi `claims` rỗng và `kiem-chung.md` mức thấp. Chủ đề sức khỏe, thủ tục: dùng `video-studio` (có agent kiểm chứng).
- Không dùng hình, nhạc, logo, nhân vật của người khác. Mọi hình là hàm vẽ SVG trong `kho_ve.py`.
- Không đăng tải. Nhãn nội dung AI do người dùng quyết khi đăng.
- Nhân vật đã chốt thì không tự đổi giữa chừng. Nhân vật mới khai trong `vai-moi.json` của video đó.
- Tiêu đề chỉ hiện khoảng 2 giây đầu rồi mờ (`lap.py` làm sẵn). Cảnh có nhân vật nào cũng phải có hành động rõ; hành động lớn dành cho mở đầu, cú lật, cao trào; máy quay bám theo hành động.

## Dòng chạy

`python3 SKILL/scripts/chay.py DU_AN [--tu BUOC] [--den BUOC]`, các bước: `kiem, tts, ve, lap, kiem-dung, chup, render, am, bia, goi` (mô tả đầy đủ ở đầu `chay.py`). Lệnh dừng ở bước lỗi và nói rõ vì sao.

1. **Cài một lần**: `bash SKILL/scripts/setup.sh` (HyperFrames, GSAP, font, VieNeu, giọng). Mỗi lệnh Bash là shell mới: `chay.py` tự nạp `~/studio/chibi2dnew.env`; muốn gọi `hyperframes` trực tiếp thì `source ~/studio/chibi2dnew.env` trong cùng lệnh.
2. **Ý tưởng và kịch bản**: đọc sổ video đã làm của dự án trước khi chọn chủ đề. Viết `DU_AN/scenes.json` (mẫu `vi-du/con-cho-cap-vi/scenes.json`): `narration` theo cách đọc cho TTS, `on_screen.title` cho cảnh mở đầu (`|` để xuống dòng), `claims` rỗng nếu hư cấu, `pause_before`, `speed`. Viết `kiem-chung.md`, `kich-ban.md` theo mẫu của `video-studio` nếu cần. Tốc độ đọc 0,91 cho Hải Đăng cho khoảng 1 giây mỗi 2,3 đến 2,5 từ; đo lại sau `tts.py`, lệch quá 20% so với mục tiêu thì thêm lời hoặc đổi `speed`.
3. **Tạo dự án**: `bash SKILL/scripts/tao_du_an.sh ~/studio/<slug>` (ra `build/portrait/`, `tools/`, `qa/`, `renders/`).
4. **Nhân vật mới**: `DU_AN/vai-moi.json` (mẫu có sẵn). Mỗi vai là `spec` và `look` truyền cho `chibipy_ve.character()` (id, build, top, topColor, hair, hat, prop, gait... xem `references/nhan-vat-chibi-py.md` và `chibipy_ve.py`), `toc_do` tùy chọn. Đồ vật, gian hàng, xe, bến, cổng, đèn đường, con chó: có sẵn trong `scripts/kho_ve.py`; thêm đồ mới thì thêm hàm vẽ SVG và đưa vào `main()`. `python3 SKILL/scripts/kho_ve.py DU_AN` ghi `bien-the.js` và bản xem nhanh `qa/art/*.svg` (`rsvg-convert` ra PNG để xem). Xem ảnh các phần trước khi dựng cảnh.
5. **Mốc theo lời**: `DU_AN/cue.json` (mẫu có sẵn) đặt tên cho các mốc: `"ong_ca": {"cum": "ông bán cá", "canh": "s02"}`, `"tua_lai": "@s07"` (đầu cảnh), `"cum$"` (giây kết thúc), `"cum#2"`, `"cum +0.3"`. `tts.py` xong mới chạy được; đổi lời thì chạy lại `cue.py`. Trong canh dùng `CUE.ong_ca`. Không gõ tay giây từ ảnh chụp.
6. **Cảnh của video**: `DU_AN/tools/canh.js` (mẫu `vi-du/con-cho-cap-vi/canh.js`). `lap.py` dán `cue.js`, `assets/canh2d.js` rồi file này vào khối SETUP, không cần import. Dùng `K = CANH2D`: `K.camera` (máy quay tự viết, bám nhân vật, rung), `K.tiles`/`K.placeTiles` (nền cuộn vô hạn), `K.ball` (vật bay có nảy), `K.pop` (chữ bật), `K.dust`/`K.dustVe` (bụi, khói), `K.ui` (sepia hồi tưởng, vạch "tua lại"), `K.dog` (con vật bốn chân). Quy tắc: mọi thứ là hàm thuần của `t` (không `Math.random`, không `Date.now`), hành động nhân vật đặt bằng `C.at(giây, ...)`, máy quay và hiệu ứng đặt trong `window.__POST = (t) => {...}`. Dùng `querySelector` với chuỗi cố định, không dùng template literal có `${}` (`hyperframes check` chặn).
7. **Xem trước khi render** (rẻ trước, đắt sau): vòng sửa chỉ chạy `python3 SKILL/scripts/kiem_nhanh.py DU_AN` (lắp cảnh và kiểm bố cục, in số LỖI, cảnh báo nặng, gợi ý hạ nhân vật; thoát 1 nếu còn LỖI) cho tới khi 0 LỖI. Khi đó mới `chay.py DU_AN --tu lap --den chup`, rồi `python3 SKILL/scripts/anh_nho.py DU_AN` gộp các khung thành `qa/snap/nho.jpg` để xem một lần; chỉ mở khung lớn `qa/snap/frame-*.png` ở thời điểm nghi ngờ (các `contact-sheet*.jpg` vẫn có). Sửa `canh.js`, gom nhiều chỗ sửa mỗi lượt. Cảnh có hiệu ứng muộn thì thêm mốc trong `chay.json` (`chup_them`). Đọc cảnh báo `kiem_bo_cuc.py`: `PHU-DE-CHE-MAT` thì hạ nhân vật, hoặc đổi `cum_y` trong `chay.json` và kiểm lại cả video.
8. **Render và giao**: `chay.py DU_AN --tu render --den goi`. Render chạy trực tiếp, không chạy nền (shell thoát sớm thì render bị huỷ); khoảng 8 giây máy cho 1 giây video (máy 2 nhân, không GPU, đo 2026-12-18). Gom mọi sửa trước khi render, vì mỗi lần render bản cuối mất vài phút. Trước `goi` phải có `metadata.md` và `credits.md`.
9. **Sau khi giao**: gửi từng file trong `output/` và `bia_9x16.png`; ghi một dòng vào sổ video của dự án (`python3 SKILL/scripts/dong_so.py DU_AN` in sẵn dòng từ `scenes.json`, `chay.json`, `timeline.json`; điền các cột tiền đề, cú lật, thông điệp rồi chép vào sổ bằng công cụ Projects); tin nhắn cuối nói rõ những gì đã tự quyết thay cho cổng duyệt (nếu chạy thẳng) và những chỗ lệch mục tiêu (thời lượng...).

## Mẫu `metadata.md` và `credits.md`

`metadata.md`: tiêu đề, mô tả hai đến ba câu, hashtag, chữ trên ảnh bìa, nhắc chọn nhãn AI khi đăng. `credits.md`: kịch bản do studio viết (hư cấu, nguồn nếu có), nhân vật và bối cảnh là đồ họa tự vẽ bằng Python (SVG) dựng bằng HyperFrames, giọng VieNeu (giữ watermark âm thanh mặc định), nhạc tự sáng tác bằng code.

## Ảnh bìa

`chay.json` mục `bia`: `canh` (cảnh có hình đẹp, thường có nhân vật và con vật), `tieu_de` tối đa hai dòng cách nhau `|`, `phu` một câu móc ngắn. Chữ nằm trong vùng an toàn của TikTok (xem `references/anh-bia-tiktok.md`).

## Lỗi đã gặp

- Bố cục báo `NGUOI-BI-CAT` khi nhân vật đứng yên: mép trái khung = `x` máy quay trừ `540/z`, mép phải cộng `540/z` (`z` là độ phóng). Để nhân vật ngoài cùng cách mép ít nhất 150 đơn vị thế giới, hoặc hạ `z`. `PHU-DE-CHE-MAT` ở khổ dọc: `cum_y` 0.74 (vùng đường) và hạ `y` máy quay khoảng 130 thì hết che mặt.
- Dấu gạch ngược bị nhân đôi khi dán mã vào HTML: `lap.py` đã dùng hàm thay thế, đừng tự dán bằng `re.sub` với chuỗi thay thế.
- Phần tử tắt `display:none` ở thẻ gốc con chó khiến nó biến mất khi ngồi: `K.dog` đã bỏ ẩn gốc `sitroot`; làm con vật khác thì giữ đúng cấu trúc `data-d` (tail, legFF, legFN, legBF, legBN, body, head, ear, mc, mo, wl; tư thế ngồi: stail, shead, sear, smc, smo).
- Máy quay cuối cảnh ngã phải trừ chỗ cho nhân vật ngã sang trái, không thì nhân vật lệch khỏi khung.
- `vai/` và `tinh-cach/` là bản chụp của `video-studio`, chỉ để `inject.py` sinh `tinh-cach.js`. Các lệnh `vai.py kiem`, `kiem-casting`, `danh-sach`, `xuat` cần dàn line-art, chibi, 3D nên không chạy trong chibi2dnew (báo lỗi `node`): nhân vật mới khai ở `vai-moi.json`, không qua casting. `vai.py tinh-cach` và `ap-giong` vẫn dùng được.
- Nếu `hyperframes check` báo `page_error` thì chạy `node --check` trên khối script module (`lap.py` đã làm).
