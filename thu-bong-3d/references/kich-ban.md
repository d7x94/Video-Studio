# Kịch bản

## Giọng kể
Xưng "tui" (Nam), kể như đã gặp thật, mặt tỉnh. Câu ngắn, tối đa 16 tiếng, nói một hơi được. Không giải thích trò đùa. Không câu kiểu văn dịch ("một cách", "điều này", "không chỉ... mà còn"). Số viết bằng chữ trong `narration`.

## Khung 60 đến 240 giây
| Phần | Tỷ lệ | Việc |
|---|---|---|
| Móc | 3 giây đầu | một chuyện vô lý đang xảy ra với nhân vật, nói luôn |
| Luật của nơi này | tới 20% | cài trò đùa dưới dạng một luật bình thường |
| Leo thang | 20 đến 65% | mỗi 10 đến 15 giây một câu vặn, số liệu nằm trong đạo cụ |
| Khựng | 65 đến 80% | một sự thật hơi buồn, nói chậm, tối, tắt nhạc |
| Lật và trả | 80 đến 100% | luật đã cài áp ngược lên chính nhân vật |

Đoạn thử 15 đến 20 giây (`"thu": true`) dùng cùng khung, rút còn 7 đến 8 câu.

## Khối `thu_bong` trong `scenes.json`
Mẫu đầy đủ ở `vi-du/cho-noi/scenes.json`; các trường khác (`voice`, `cum`, `nhac`, `tieng`, `phu_de`) theo `an-du-3d`.

| Trường | Nghĩa |
|---|---|
| `thu` | `true` cho đoạn 15 đến 20 giây |
| `tieng_giay` | tốc độ ước để tính thời lượng và khoảng cách câu vặn trước khi lồng tiếng |
| `tro_dua` | `[{gi, cai, tra}]`, `cai` và `tra` là cụm nguyên văn trong lời |
| `van` | các cụm có câu vặn; `loi` ước khoảng cách gồm cả `pause_before` và `giu_cuoi`, cảnh báo trên 13,5 giây, báo lỗi trên 15 |
| `khung` | `{tu, den}`; `den` là đầu cảnh có `pause_before` từ 0,4 |
| `soi_chi` | `{gi, canh}`: vật xuyên suốt và mã cảnh có nó |
| `lop` | mỗi cảnh `{tien, trung, hau, sang}` |
| `bia_chu` | tùy chọn, tiêu đề chèn lên ảnh bìa: chuỗi, hoặc `{chu, y, y_ngang}`; `|` ép xuống dòng; mặc định chữ nằm phía dưới (đáy chữ ở 86% khung 9:16, 90% khung 16:9); `y`, `y_ngang` đặt mép trên của chữ theo chiều cao khung |

Khóa `bia` ở cấp ngoài cùng là chuyện khác: giây lấy khung bìa khi không có `bia.png`.

Mỗi cảnh thêm `y` (một ý) và `viec` (một hành động). `claims` gồm `id`, `text`, `nguon`.

Đo trên đoạn mẫu: Thái Sơn `speed` 1.12, `rut_lang` 0.25, 59 tiếng ra 17,4 giây kể cả 1,3 giây giữ cuối và các khoảng nghỉ.
`rut_lang` phải từ 0,25 đến 0,6.

`loi` chỉ bắt lỗi khung. Qua `loi` không có nghĩa là vui: đọc to, bỏ câu nào không ai nhếch mép.
