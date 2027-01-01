---
name: "phu-de-video"
description: "Làm phụ đề hoặc lồng tiếng cho video có sẵn hay link video, mốc khớp giọng nói. Dùng khi người dùng xin phụ đề, dịch video, thuyết minh, lồng tiếng."
---

# Phụ đề và lồng tiếng

Phiên bản skill: 0.1.0 (xem CHANGELOG.md).

Dùng cho phụ đề nhanh. Video cần kiểm dịch kỹ (sức khỏe, thủ tục) dùng chế độ dịch của skill video-studio.

Công cụ: `scripts/phude.py` trong thư mục skill này (`python3 -I SKILL/scripts/phude.py`). Cần FFmpeg, `faster-whisper`, numpy, Pillow (`pip install faster-whisper pillow`). Model large-v3 tải qua `lay_asr.py` của skill video-studio (khoảng 3,1 GB, lần đầu).

## Quy trình
1. `phude.py nghe VIDEO_HOẶC_LINK`. Video dài: chạy nền (nohup) rồi chờ. Nhiều video: đặt `PHUDE_W` riêng cho mỗi video. Link được tải bằng `tai.py` của skill tai-media-mxh.
2. Đọc `nghe.txt` (lời kèm mốc từng từ). Video có chữ sẵn trên hình: đọc `chu*.png` (số đỏ = 1/100 giây, mỗi khung cách khoảng 1 giây), lấy chữ và mốc theo đó.
3. Điền `cau.txt` (`bắt đầu|kết thúc|bản dịch|1 có người nói, 0 chữ trên hình`). Mỗi dòng đúng một câu nói, không gộp; câu dài thì tách theo mốc từng từ. Đoạn hát chỉ ghi `♪ nhạc ♪`, không chép hay dịch lời. Nghe không ra thì bỏ trống, không bịa.
4. `phude.py ra`, rà sai nghĩa, ngôi xưng, tên; sửa theo cảnh báo.
5. `phude.py dung` (`--le`: khoảng cách phụ đề tới đáy, tính theo tỷ lệ chiều cao, mặc định 0.14; đổi khi đè chữ gốc).
6. `phude.py kiem`, xem `kiem.png`.
7. Gửi file kèm vài dòng, nêu mốc giây chưa chắc. Người dùng xin cả tải video: giao 2 file, bản gốc và bản `_phude-vi`, giữ nguyên tên gốc (nền tảng, tài khoản, ngày đăng).

## Lồng tiếng
`phude.py` không lồng tiếng. Dùng `tts.py` và `ghep_loi_video_co_san.py` của skill video-studio, mốc `cue` lấy theo `cau.txt`.

## Quy tắc
- Ưu tiên chính xác hơn tốc độ.
- Giữ độ phân giải gốc, H.264 để xem trên iPhone cũ.
- Người dùng báo lệch: nghe lại từng câu, không chỉnh mốc bằng cách đoán.
