# Dựng từng cảnh riêng (sửa đoạn nào dựng lại đoạn đó)

Dùng khi người dùng muốn sửa về sau chỉ làm lại đoạn cần sửa, hoặc khi video dài có nhiều cảnh nặng (cảnh quay thật, ảnh tô dần). Thử lần đầu ở video mở hộp kẹp quai ba lô (2026-12-08, `ve-net` có `S.paint`, 21 cảnh, khoảng 2 phút): sau giao, người dùng sửa lời 4 lần, mỗi lần chỉ đọc lại và render lại các cảnh đổi.

## Cách tổ chức

```
canh/<id>/build/        composition riêng của một cảnh (chép từ build/<khổ> của new_project.sh)
canh/<id>/timeline.json timeline chỉ có một cảnh, bắt đầu ở 0
canh/<id>/scenes.json   scenes.json chỉ có cảnh đó (để inject.py lấy subtitle)
renders/canh/<id>.mp4   bản render của cảnh
```

Script dựng của dự án (ví dụ `build.py`) chỉ lo nội dung: chép composition gốc của `new_project.sh` vào `canh/<id>/build` rồi viết `index.html`. Phần còn lại dùng `scripts/dung_tung_canh.py`, không viết tay lại:

```bash
python3 SKILL/scripts/dung_tung_canh.py tach <PROJECT> [s03 ...]     # timeline, scenes, audio từng cảnh + inject --tung-tu
python3 SKILL/scripts/dung_tung_canh.py can-render <PROJECT>         # cảnh chưa render hoặc đã đổi
python3 SKILL/scripts/dung_tung_canh.py render <PROJECT> [s03 ...]   # không nêu tên thì render đúng các cảnh trên
```

Sau khi sửa: dựng lại, `tach`, rồi `render` (không cần liệt kê tay cảnh nào đổi). Lệnh `render` chạy lâu thì chạy nền. `tach` làm các việc sau cho mỗi cảnh:
- Độ dài lấy theo khung: `f0 = round(visual_start*30)`, `f1 = round((visual_start+visual_duration)*30)`, `D = (f1-f0)/30`. Ghi `visual_duration` trong timeline riêng là `D` **làm tròn xuống** 4 chữ số; làm tròn thường có lúc ra thừa 1 khung, video ghép bị lệch dần.
- `start` của đoạn lời trong timeline riêng là `start - f0/30` (khoảng nghỉ trước cảnh nằm trong cảnh trước).
- Tạo `<canh>/voiceover.wav`: lời đọc của cảnh, trước đó là `start` giây im lặng (numpy và soundfile, không cần ffmpeg). `inject.py` đọc file này để tính biên độ nhép miệng khi composition có `speech.js` (chibi, line-art, 3D).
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

## Trộn `chibi` và `ve-net` trong một video

Mỗi cảnh có `build/` riêng nên mỗi cảnh chọn kiểu hình riêng. Dựng hai thư mục gốc rồi chép từng cảnh từ thư mục tương ứng:

```bash
bash SKILL/scripts/new_project.sh <PROJECT>/base/chibi portrait chibi
bash SKILL/scripts/new_project.sh <PROJECT>/base/venet portrait venet
```

Script dựng của dự án chép `base/<kiểu>/build/portrait` vào `canh/<id>/build`, thay các khối `SETUP`, `ANIMATION`, `SCENES` (và `BG` của chibi). Đã chạy video 11 cảnh (4 chibi, 7 ve-net), mỗi cảnh `hyperframes check` 0 lỗi, ghép bằng `ghep_tung_canh.py`, `check_output.py` ĐẠT. Nên để phần dựng JS từng cảnh trong file riêng (`tools/js/<id>.js`) cho dễ sửa từng đoạn.

Bố cục chibi khổ dọc: phụ đề nằm trên thân nhân vật và che mặt nếu để `y` 1850 đến 1950 như gợi ý của `references/nhan-vat-chibi.md`; đã dùng `y` 1650, `scale` 3,1 (Bé An) và 2,95 (Cô Hoa) cho hai nhân vật cách nhau 490 px, mặt nằm trên dải phụ đề.

## Cảnh ngắn dưới 3,5 giây

Người dùng hay cắt lời, làm cảnh còn 1,5 đến 3 giây. `S.paint` mặc định mất hơn 1,5 giây mới hiện đủ ảnh, nên:
- Ảnh: `S.san(() => S.paint(href, x, y, w, h))` để ảnh đủ ngay khung đầu, chỉ vẽ dần nét khoanh hay chữ. Đã thử bằng video mẫu (cảnh 2,5 giây).
- Clip: cho `<video>` chạy từ 0, không tô khung đầu.
- Cảnh vẫn quá gấp thì tăng `pause_before` của cảnh **sau** nó thêm 0,3 đến 0,6 giây (`tts.py --retime`, không phải đọc lại).

## Khi sửa lời một cảnh

1. Sửa `scenes.json`, `khoa_kich_ban.py cap-nhat`, `tts.py` (chỉ đọc lại cảnh đổi). Sửa `narration` thì sửa luôn các trường đi kèm cùng cảnh: `subtitle` (phụ đề trên hình lấy từ đây, quên thì hình vẫn hiện câu cũ dù tiếng đã mới), `tu_khoa` (từ khóa tô đỏ phải có trong phụ đề, không thì `build_mau.py` báo `[CANH BAO]`), `on_screen` và `visual` (có thể nhắc câu cũ). Sau đó chạy lại `moc_tu.py <PROJECT>`, rồi `build_mau.py` cho cảnh đã đổi.
2. Đổi độ dài một cảnh làm dịch `visual_start` của các cảnh sau nhưng phần lớn không đổi độ dài của chúng. Tuy vậy làm tròn khung có thể làm vài cảnh khác lệch 1 khung: `ghep_tung_canh.py` báo đúng các cảnh đó, chỉ dựng và render lại chúng.
3. Đổi `pause_before` cũng đổi độ dài cảnh trước nó.
4. Kiểu dio (`build_mau.py`): ở video "Chớp trước, sấm sau", sửa lời 4 cảnh làm `ghep_tung_canh.py` báo thêm 4 cảnh khác lệch 1 khung (`s06`, `s07`, `s11`, `s12`), vì mốc khung làm tròn theo vị trí cộng dồn. Cách xử lý đã chạy được: sau khi đổi lời, chạy `build_mau.py` cho **mọi cảnh từ cảnh đầu tiên đổi đến hết** (rẻ, vài giây) rồi mới `render`, đỡ phải dựng và render thêm một vòng.
5. Tiếng động đặt theo giây tuyệt đối trong video (như một script riêng `sfx_*.py`) sẽ lệch khi đổi độ dài cảnh trước nó. Dùng trường `sfx` với `luc` hoặc `tu` (theo mốc cảnh) và chạy lại `tieng_dong.py` thay cho cách tự tính giây tuyệt đối.

## Giao để sửa ở cuộc chat khác

Workspace không giữ sang cuộc chat khác. Gửi kèm một zip dự án gồm script dựng, `scenes.json`, `timeline.json`, `khoa-kich-ban.json`, `kiem-chung.md`, `audio/<id>.wav`, `voiceover.wav`, ảnh và video nguồn, thư mục `base/`, và một file hướng dẫn ngắn cho Claude ở chat sau. Không kèm `renders/canh/` (nặng); chat sau render lại tất cả một lần (khoảng 9 phút cho 21 cảnh). Ảnh, video của người dùng trong zip chỉ gửi lại cho chính họ.
