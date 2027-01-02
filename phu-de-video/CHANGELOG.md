# Changelog

## [0.3.0] - 2027-01-02

- `kiemcheo.py` dùng FireRedASR2-AED int8 (tải qua `lay_asr.py` của `video-studio`, cùng bản với chế độ dịch) thay bản CTC. Không còn mốc từng chữ của FireRed.
- FireRed nghe theo khúc tối đa 10 giây (SenseVoice vẫn 30 giây): khúc 30 giây có khoảng lặng dài làm AED bỏ sót câu nói nhỏ phía sau.

## [0.2.0] - 2027-01-01

- Thêm `scripts/kiemcheo.py`: kiểm chéo bằng SenseVoice, FireRedASR2, tùy chọn TinyASR.
- Thêm quy tắc đối chiếu nhiều model.
- Video dài được nhận dạng theo khúc tối đa 30 giây để không hết bộ nhớ.

## [0.1.0] - 2027-01-01

- Đưa skill vào repo. Thêm `scripts/phude.py` (`nghe`, `ra`, `dung`, `kiem`).
- Lồng tiếng chuyển sang công cụ của `video-studio`.
