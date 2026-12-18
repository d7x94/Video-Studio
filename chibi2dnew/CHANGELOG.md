# Nhật ký thay đổi chibi2dnew

## [0.1.1] - 2026-12-18

### Thêm
- `scripts/kiem_nhanh.py`: lắp cảnh và kiểm bố cục (bỏ qua `ve`), in gọn số LỖI, cảnh báo nặng và gợi ý; thoát 1 nếu còn LỖI. Để vòng sửa chạy rẻ, chụp và render chỉ sau khi 0 LỖI.
- `scripts/anh_nho.py`: gộp các khung `qa/snap/frame-*.png` thành một ảnh nhỏ `qa/snap/nho.jpg` có ghi thời điểm.
- `scripts/dong_so.py`: in sẵn dòng cho sổ video từ `scenes.json`, `chay.json`, `timeline.json`.
- `SKILL.md`: bước 7 và 9 dùng ba script trên; thêm ghi chú bố cục (`NGUOI-BI-CAT`, `PHU-DE-CHE-MAT`) rút từ video "Gà Gáy Lúc Ba Giờ".

### Đã thử
- Chạy cả ba script trên dự án thật "Gà Gáy Lúc Ba Giờ" (kiem_nhanh: 0 LỖI; anh_nho: 21 khung; dong_so: in đúng dòng). Quy trình `chay.py` không đổi. Chưa chạy lại `setup.sh` trên máy mới và chưa cài `chibi2dnew.zip` lên claude.ai.

## [0.1.0] - 2026-12-18

### Thêm
- Skill `chibi2dnew` độc lập với `video-studio`: chỉ khổ dọc 9:16, kiểu chibipy, nhân vật, con vật, đồ vật và bối cảnh mới vẽ bằng Python, dựng bằng HyperFrames.
- `scripts/kho_ve.py` (kho hình vẽ), `assets/canh2d.js` (máy quay bám nhân vật, nền cuộn vô hạn, vật bay, chữ bật, bụi, lớp "TUA LẠI", con chó), `scripts/cue.py` (cụm từ trong lời đọc thành giây), `scripts/lap.py` (lắp cảnh), `scripts/chay.py` (chạy cả quy trình), `scripts/tao_du_an.sh`.
- `vi-du/con-cho-cap-vi/`: video mẫu "Con Chó Cắp Ví" (56,7 giây) viết lại bằng các thư viện trên.
- `tools/dong_bo_chibi2dnew.sh` chép bản chụp các script nền từ `video-studio/` (TTS, inject, render, nhạc, chuẩn âm, kiểm tra, đóng gói) để skill chạy không phụ thuộc `video-studio` lúc chạy.

### Đã thử
- Video mẫu 56,6 giây giọng VieNeu Hải Đăng, chạy `chay.py` từ `kiem` đến `goi`: `hyperframes check` không còn lỗi nghiêm trọng, `kiem_bo_cuc.py` đạt (8 cảnh báo, không lỗi), render 452 giây (khoảng 8 giây máy cho 1 giây video, máy 2 nhân, không GPU), `check_output.py` ĐẠT, -14,2 LUFS.
- Ghi chú trong `SKILL.md`: lệnh kiểm casting của `vai.py` không chạy trong chibi2dnew (thiếu dàn line-art, chibi, 3D).
- Chưa thử: `setup.sh` trên máy mới (đã thử trên máy có sẵn `~/studio/.tools`: ghi `chibi2dnew.env`, không đổi `studio.env`), cài `chibi2dnew.zip` lên claude.ai.
