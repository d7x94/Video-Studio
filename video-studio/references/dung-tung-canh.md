# Dựng từng cảnh riêng (sửa đoạn nào dựng lại đoạn đó)

Dùng khi người dùng muốn sửa về sau chỉ làm lại đoạn cần sửa, hoặc khi video dài có nhiều cảnh nặng (cảnh quay thật, ảnh tô dần). Thử lần đầu ở video mở hộp kẹp quai ba lô (2026-12-08, `ve-net` có `S.paint`, 21 cảnh, khoảng 2 phút): sau giao, người dùng sửa lời 4 lần, mỗi lần chỉ đọc lại và render lại các cảnh đổi.

## Cách tổ chức

```
canh/<id>/build/        composition riêng của một cảnh (chép từ build/<khổ> của new_project.sh)
canh/<id>/timeline.json timeline chỉ có một cảnh, bắt đầu ở 0
canh/<id>/scenes.json   scenes.json chỉ có cảnh đó (để inject.py lấy subtitle)
renders/canh/<id>.mp4   bản render của cảnh
```

Một script dựng của dự án (ví dụ `build.py`) đọc `timeline.json` chung và tạo các thư mục trên. Mỗi cảnh:
- Độ dài lấy theo khung: `f0 = round(visual_start*30)`, `f1 = round((visual_start+visual_duration)*30)`, `D = (f1-f0)/30`. Ghi `visual_duration` trong timeline riêng là `D` **làm tròn xuống** 4 chữ số; làm tròn thường có lúc ra thừa 1 khung, video ghép bị lệch dần.
- `start` của đoạn lời trong timeline riêng là `start - f0/30` (khoảng nghỉ trước cảnh nằm trong cảnh trước).
- Chạy `inject.py <canh>/timeline.json <canh>/build/index.html --tung-tu` cho từng cảnh.
- Render: `FORCE=1 bash SKILL/scripts/render.sh canh/<id>/build final renders/canh/<id>.mp4` (khoảng 20 đến 35 giây cho cảnh 4 đến 9 giây khổ dọc).

Sau đó ghép:

```bash
python3 SKILL/scripts/ghep_tung_canh.py <PROJECT>      # kiểm số khung, gộp venet-report.json, nối + lời đọc
python3 SKILL/scripts/tieng_but.py <PROJECT> --muc -24  # nếu ve-net
python3 SKILL/scripts/nhac_nen.py <PROJECT> --kieu <kiểu> --muc <dB>
bash SKILL/scripts/chuan_am.sh <PROJECT>/renders/final_portrait.mp4
python3 SKILL/scripts/inject.py <PROJECT>/timeline.json --tung-tu --srt-only <PROJECT>/phu-de.srt
python3 SKILL/scripts/check_output.py <PROJECT>/timeline.json <PROJECT>/renders/final_portrait.mp4 --frames <PROJECT>/qa/frames --srt <PROJECT>/phu-de.srt --chuan-am
```

`ghep_tung_canh.py` nối bằng `-c:v copy` nên ghép 2 phút mất vài giây. Nó dừng với `[LOI]` và tên cảnh nếu số khung một cảnh lệch timeline.

## Khi sửa lời một cảnh

1. Sửa `scenes.json`, `khoa_kich_ban.py cap-nhat`, `tts.py` (chỉ đọc lại cảnh đổi).
2. Đổi độ dài một cảnh làm dịch `visual_start` của các cảnh sau nhưng phần lớn không đổi độ dài của chúng. Tuy vậy làm tròn khung có thể làm vài cảnh khác lệch 1 khung: `ghep_tung_canh.py` báo đúng các cảnh đó, chỉ dựng và render lại chúng.
3. Đổi `pause_before` cũng đổi độ dài cảnh trước nó.

## Giao để sửa ở cuộc chat khác

Workspace không giữ sang cuộc chat khác. Gửi kèm một zip dự án gồm script dựng, `scenes.json`, `timeline.json`, `khoa-kich-ban.json`, `kiem-chung.md`, `audio/<id>.wav`, `voiceover.wav`, ảnh và video nguồn, thư mục `base/`, và một file hướng dẫn ngắn cho Claude ở chat sau. Không kèm `renders/canh/` (nặng); chat sau render lại tất cả một lần (khoảng 9 phút cho 21 cảnh). Ảnh, video của người dùng trong zip chỉ gửi lại cho chính họ.
