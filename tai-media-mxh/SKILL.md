---
name: "tai-media-mxh"
description: "Tải ảnh, video, livestream từ TikTok, Instagram, Facebook, Threads, Kuaishou, Douyin. Dùng khi người dùng gửi link các nền tảng này và muốn tải hoặc ghi hình."
---

# Tải media từ TikTok, Instagram, Facebook, Threads, Kuaishou, Douyin

Phiên bản skill: 0.1.1 (xem CHANGELOG.md).

Tham khảo repo https://github.com/d7x94/OmniDL (v20.3.29, commit 6ccea7b). Trả lời bằng tiếng Việt.

## 1. Nơi chạy

- Người dùng yêu cầu nơi chạy nào (máy ảo hoặc máy của họ) thì làm theo.
- Máy ảo đám mây: chỉ truy cập được nền tảng khi tên miền đã được mở trong cài đặt mạng. Thử một lần; nếu proxy trả 403 (`CONNECT tunnel failed`) thì không lách (không dùng mirror hay trang tải hộ), báo người dùng mở tên miền hoặc dùng máy của họ. Khi họ báo đã mở, thử lại.
- Máy của người dùng: device_bash khi đã liên kết máy, hoặc Claude Code.
- Nếu cả hai nơi đều không chạy được: đưa lệnh (kèm `grab_web.py` nếu cần `H`, `douyin_share.py` nếu cần `D`, `kuaishou_share.py` nếu cần `K`) để họ tự chạy. Không nói đã tải khi chưa có file.

## 2. Giới hạn

- Chỉ tải nội dung công khai hoặc nội dung tài khoản của người dùng được phép xem, người dùng có quyền sử dụng. Không phá DRM, không vượt quyền riêng tư.
- Cookie là thông tin đăng nhập: không in ra, không gửi đi nơi khác, không commit.
- Tải tuần tự, không tải hàng loạt dồn dập (dễ bị khóa tài khoản).

## 3. Cài đặt

```bash
python -m pip install -U "yt-dlp[default,curl-cffi]" gallery-dl streamlink playwright requests platformdirs cryptography loguru
git clone https://github.com/d7x94/OmniDL
```

Trên máy ảo, nếu thiếu yt-dlp thì cài theo lệnh trên, thêm `--break-system-packages`.

Cần thêm FFmpeg trong PATH và Google Chrome (hoặc dùng `--channel msedge`). Windows có thể phải thay `python` bằng `py`. Khi lỗi, cập nhật các gói trên trước tiên. Các script nằm sẵn trong `scripts/` (mục 8). Máy ảo không có màn hình: `H` tự chạy ẩn (headless); `--login` và giải captcha chỉ làm được trên máy người dùng. Máy không có Chrome: chạy `python -m playwright install chromium` rồi thêm `--channel chromium`. `D` cần thêm `curl`; trên máy ảo cần mở tên miền `iesdouyin.com`, `bytedance.com`, `snssdk.com` và máy chủ video (thường `douyinvod.com`, `zjcdn.com`). `K` cần `curl`, `ffmpeg`; trên máy ảo cần mở `v.kuaishou.com` (link rút gọn), ít nhất một trang chia sẻ (`m.kuaishou.com` hoặc `v.m.chenzhongtech.com`) và máy chủ video `kwaicdn.com` (ảnh có thể ở `kwimgs.com`, `yximgs.com`). Tên miền cụ thể bị chặn nằm ở dòng cuối của `tai.py` (`mang cua may chan ten mien`).

## 4. Chọn công cụ

Link một bài đơn: chạy `python SKILL/scripts/tai.py "URL" -o OUT` (`SKILL` là thư mục của skill này). Bảng dưới dùng khi script lỗi hoặc cho trang cá nhân.

Ký hiệu:
- `Y` = `python -m yt_dlp --no-playlist -P OUT -o "PLAT_@%(ACC|unknown).40B_%(timestamp+25200>%Y-%m-%d,upload_date>%Y-%m-%d|unknown-date)s_%(id)s.%(ext)s" "URL"` (thay `PLAT`, `ACC` theo mục Đặt tên file)
- `G` = `python -m gallery_dl -D OUT -f "TEN" "URL"` (thay `TEN` theo mục Đặt tên file)
- `H` = `python SKILL/scripts/grab_web.py "URL" -o OUT`
- `D` = `python SKILL/scripts/douyin_share.py "URL" -o OUT` (Douyin, không cần đăng nhập)
- `K` = `python SKILL/scripts/kuaishou_share.py "URL" -o OUT` (Kuaishou, không cần đăng nhập, chạy cả Linux)

| Nền tảng, loại link | Cách tải |
|---|---|
| TikTok video (gồm vt/vm) | `Y`; lỗi thì thêm `--impersonate safari`; vẫn lỗi thì `G` |
| TikTok ảnh `/photo/` | `G` |
| TikTok trang cá nhân | Chế độ giới hạn: `G --range 1-N --sleep-request 2.0-4.0` với `https://www.tiktok.com/@USER/posts` |
| Instagram reel, tv | `Y`, dự phòng `G` |
| Instagram bài `/p/` | `G` thêm `--filter "extension in ('jpg','jpeg','png','gif','webp','avif','heic')"`, sau đó `Y` để lấy video có tiếng. `Y` báo không có video ở bài toàn ảnh là bình thường |
| Instagram stories, highlights | `G` kèm cookie |
| Instagram trang cá nhân | Chế độ giới hạn: `G --range 1-N` kèm cookie |
| Facebook video, reel, watch, fb.watch | `Y`, dự phòng streamlink |
| Facebook ảnh, album, bài đăng | Chỉ `G`. Không chạy `Y` trên link bài đăng vì có thể tải nhầm video quảng cáo; muốn video thì lấy link riêng của video rồi `Y` |
| Facebook story | `H --omnidl OmniDL` (chỉ Windows/macOS, đóng Chrome/Brave trước) |
| Threads bài đăng | `H` (không hỗ trợ tải cả trang cá nhân) |
| Douyin video, ảnh `/note/`, link v.douyin.com | `D`; lỗi thì `Y` với URL `https://www.douyin.com/video/ID` kèm cookie mới, rồi `H` |
| Kuaishou video (gồm link v.kuaishou.com) | `K`; lỗi thì `H --omnidl OmniDL` (engine Kuaishou của OmniDL chỉ chạy Windows/macOS khi không có cookie) |
| Kuaishou bộ ảnh | `K`; lỗi thì `H` (không thêm `--omnidl`) |

Kuaishou, độ phân giải cao nhất và không watermark: `K` đọc `INIT_STATE` của trang chia sẻ, liệt kê mọi bản trong `manifest.adaptationSet` và `mainMvUrls`, bỏ URL có dấu hiệu watermark (`playwm`, `watermark`, `shuiyin`, `水印`), chọn bản nhiều điểm ảnh nhất, hòa thì fps rồi bitrate. Trang chia sẻ có thể chỉ có 720p; khi đó báo rõ đó là mức cao nhất trang cung cấp.

Chế độ giới hạn (trang cá nhân TikTok, Instagram): chỉ chạy khi người dùng đã xác nhận số bài N (mặc định 20, tối đa 50 mỗi lượt); luôn có `--range 1-N`; báo số file đã tải và lượt sau tiếp từ `--range N+1-...`. Các nền tảng khác không tải cả trang.

TikTok, độ phân giải cao nhất và không watermark: để yt-dlp chọn mặc định (bản `watermarked` bị xếp ưu tiên thấp hơn), không ép H.264. Xem danh sách định dạng bằng `python -m yt_dlp -F "URL"`. Bản 1080p có thể là HEVC trong khi H.264 chỉ có mức thấp hơn; khi máy không mở được HEVC, chuyển mã giữ nguyên độ phân giải:

```bash
ffmpeg -i in.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy -movflags +faststart out.mp4
```

Watermark do người đăng chèn sẵn vào hình thì không loại được.

Gallery-dl cho Instagram: thêm `--sleep-request 6.0-12.0 -o browser=chrome`.

Link Facebook `/share/p/` hoặc `story.php` mà `G` lỗi: chạy trong thư mục OmniDL lệnh sau rồi đưa lần lượt các URL in ra cho `G`:

```bash
python -c "import sys; from infrastructure.downloader.gallery_dl_engine import gallery_dl_url_candidates as c; print(*c(sys.argv[1]), sep='\n')" "URL"
```

### Đặt tên file

Mẫu chung: `nenTang_@taiKhoan_ngayDang_ID[_so].duoi`, ví dụ `tiktok_@taikhoan_2026-11-30_1234567890123456789.mp4`. Ngày đăng theo giờ Việt Nam; không rõ thì ghi `unknown-date`, không thay bằng ngày tải. Không đưa tiêu đề vào tên. Áp dụng cho mọi công cụ, kể cả file gửi cho người dùng.

| `Y` cho | `PLAT` | `ACC` |
|---|---|---|
| TikTok | `tiktok` | `uploader,channel,uploader_id` |
| Douyin | `douyin` | `uploader,channel,uploader_id` |
| Instagram | `instagram` | `channel,uploader_id` |
| Facebook | `facebook` | `uploader,uploader_id` (thường là tên hiển thị) |

| `G` cho | `TEN` |
|---|---|
| TikTok | `tiktok_@{author[uniqueId]\|user\|'unknown'}_{date:O+07:00/%Y-%m-%d}_{id}_{num:>02}.{extension}` |
| Instagram | `instagram_@{username\|'unknown'}_{date:O+07:00/%Y-%m-%d}_{post_shortcode}_{num:>02}.{extension}` |
| Facebook | `facebook_@{username\|user_id\|'unknown'}_{date:O+07:00/%Y-%m-%d}_{id}.{extension}` |

Trong lệnh thật, viết `|` (bỏ dấu `\` của bảng). Sau khi `G` tải xong, nếu tên có `None` hoặc ngày vô lý (`1970-01-01`) thì đổi phần đó thành `unknown-date`.

`H`: script tự đặt tên theo mẫu. Khi trang không cho biết (Kuaishou, Facebook story) mà đã biết chắc, thêm `--account TEN --date YYYY-MM-DD`; không đoán.

## 5. Livestream

| Nền tảng | Cách ghi (theo thứ tự thử) |
|---|---|
| TikTok `@user/live` | streamlink, rồi `python -m yt_dlp --hls-use-mpegts "URL"` |
| Douyin `live.douyin.com` | streamlink, rồi `H --live` |
| Facebook | `python -m yt_dlp --hls-use-mpegts "URL"`, streamlink, `H --live` |
| Instagram | `H --live --omnidl OmniDL --cookies FILE`, rồi `H --live` |
| Kuaishou | `H --live` |
| Threads | Không hỗ trợ |

```bash
# Ghi đến khi live kết thúc hoặc bấm Ctrl+C (PLAT, TK lấy theo URL; ngày giờ là lúc ghi)
python -m streamlink -o "OUT/PLAT_@TK_live_{time:%Y-%m-%d_%H%M%S}.ts" "URL" best
# Ghi tối đa 600 giây (điền NGAY_GIO lúc ghi)
ffmpeg -i "$(python -m streamlink --stream-url 'URL' best)" -c copy -t 600 "OUT/PLAT_@TK_live_NGAY_GIO.mkv"
# yt-dlp ghi live: thay -o bằng "PLAT_@TK_live_%(epoch+25200>%Y-%m-%d_%H%M%S)s.%(ext)s"
# Với script: thêm --seconds 600 --account TK
```

Lệnh `$(...)` chỉ chạy trong bash (Linux, macOS, Git Bash); PowerShell viết `ffmpeg -i (python -m streamlink --stream-url 'URL' best) ...`. `{time}` của streamlink lấy giờ của máy: trên máy ảo (UTC) chạy kèm `TZ=Asia/Ho_Chi_Minh` để đúng giờ Việt Nam.

Chờ kênh lên sóng: thêm `--retry-streams 60` cho streamlink. Ghi lâu qua device_bash thì chạy nền và ghi log, tránh bị hết thời gian chờ.

## 6. Đăng nhập và cookie

- yt-dlp, gallery-dl: `--cookies-from-browser firefox` hoặc `--cookies cookies.txt` (định dạng Netscape). Chrome trên Windows có thể không đọc được cookie do mã hóa mới, khi đó dùng Firefox hoặc file xuất.
- streamlink: `--http-cookies-file cookies.txt`.
- Script: đăng nhập một lần bằng `H --login --wait 180` (người dùng tự nhập mật khẩu trong cửa sổ), phiên được giữ trong `~/.media-grab/profile`. Hoặc truyền `--cookies`.

## 7. Kiểm tra và báo cáo

- Chỉ báo thành công khi có file mới. Báo đường dẫn, dung lượng; video/live kiểm tra bằng `ffprobe` (độ phân giải, mã video, thời lượng).
- Khi yêu cầu không watermark: trích vài khung hình bằng FFmpeg và xem trước khi báo cáo.
- Chạy trên máy ảo: gửi file cho người dùng bằng SendUserFile; giữ tên theo mục Đặt tên file.
- `Fresh cookies are needed` (Douyin, từ yt-dlp): dùng `D`, hoặc lấy cookie mới.
- `H` không có file: tăng `--wait 120`. Trên máy người dùng: bỏ `--headless`, giải captcha trong cửa sổ, đăng nhập lại. Trên máy ảo: chuyển sang máy người dùng.
- 403, 429: dừng, chờ, kiểm tra mạng hoặc cookie. Không thử lại liên tục.
- Lỗi mạng tạm thời: thử lại tối đa 4 lần, chờ 1, 2, 4, 8 giây. Lỗi cứng (riêng tư, 404, giới hạn tuổi, cần đăng nhập, TikTok `statusCode 10222`): dừng ngay, báo người dùng, không vượt; chỉ dùng cookie do chính họ xuất.
- Nhiều link: nghỉ 1,5 đến 2,5 giây giữa các link cùng nền tảng. Trang cá nhân TikTok, Instagram: chỉ theo chế độ giới hạn ở mục 4. Playlist và trang của nền tảng khác: xin link từng bài.
- Ghi link gốc, ngày đăng, tài khoản vào file (ra file mới, không ghi đè nguồn; bỏ qua với ảnh): `ffmpeg -i IN -map 0 -c copy -metadata comment=URL -metadata date=YYYY-MM-DD -metadata artist=TK -movflags +faststart+use_metadata_tags OUT.mp4`. `D` tự làm việc này.
- Khi người dùng cần mở trên iPhone và video là HEVC: chuyển H.264 bằng lệnh `libx264` ở mục 4. Không dùng `ios_safe.py check` của ThuNghiem để quyết định: nó báo trượt với HEVC chỉ vì không đọc được kích thước H.264.
- Cần giao diện, hàng đợi nhiều link, theo dõi live tự động: dùng ứng dụng OmniDL (`uv sync --group dev`, `uv run python main.py`). OmniDL không hỗ trợ Douyin và bài đăng Threads.

**`tai.py`** mới chạy thật với một link video Kuaishou (01/01/2027); các nền tảng khác mới kiểm chọn lệnh, chưa tải thật. `grab_web.py` sau khi tách file mới kiểm cú pháp.

**Mức độ đã kiểm thử** (30/11/2026; yt-dlp 2026.11.23, gallery-dl 1.32.21, streamlink 8.6.3): hàm trích media thử bằng dữ liệu giả; bắt trang, tải file, ghi HLS thử bằng Chrome với trang trên localhost; cầu nối OmniDL thử với hàm gọi mạng được thay thế. Tải thật mới thử một lần: TikTok video qua link vt trên máy ảo (đã mở tên miền), được file 1080x1920 HEVC, 4 khung hình kiểm tra không thấy watermark. Douyin video qua link v.douyin.com bằng `D` trên máy ảo (đã mở tên miền): được file 1080x1920 H.264 không watermark, giống hệt kết quả của mã ThuNghiem, có ghi link, ngày, tài khoản; yt-dlp cùng link vẫn đòi cookie. Ngày 30/11/2026, một video khác: `ratio=1080p`/`2k`/`720p` đều trả 720x1280, chỉ `default` cho 1080x1920 HEVC; bản sửa chọn theo ffprobe đã tải thật, không thấy watermark trong 4 khung hình. Chưa thử `D` với bài ảnh. Kuaishou video qua link v.kuaishou.com bằng `K` trên máy ảo (30/11/2026, dựa trên script kuaishou_maxres.py của Grok): trang chia sẻ chỉ có bản 720x1280 (AVC 60 fps, HEVC 30 fps, mainMvUrls), chọn AVC 60 fps; 4 khung hình không thấy watermark; link CDN đầu có lúc đứt giữa chừng, link dự phòng tải được; chạy lại cho file giống hệt từng byte. Đọc được trang qua cả `m.kuaishou.com` và `v.m.chenzhongtech.com`. Chưa thử `K` với bộ ảnh (nhánh `atlas` chưa kiểm chứng). Các nền tảng và loại link khác chưa tải thật. Quy tắc đặt tên: mẫu `Y`, `G` cho TikTok đã chạy mô phỏng trên link thật; `Y` thử thêm bằng dữ liệu giả; phần đặt tên của script thử bằng dữ liệu giả. Instagram, Facebook chưa thử trên link thật. Bản sửa 30/11/2026 (douyin_share: `os.devnull`, bỏ giới hạn 90 giây khi tải, đuôi ảnh theo content-type, clip ảnh live, báo lỗi gọn; grab_web: tự headless, đánh số `_01`; chế độ giới hạn trang cá nhân) mới kiểm tra tĩnh, dữ liệu giả và máy chủ localhost, chưa tải thật. Cấu trúc JSON của Threads, Douyin, Kuaishou lấy từ nguồn công khai và có thể thay đổi: nếu `H` không ra file, kiểm tra JSON thực tế của trang rồi sửa hàm tương ứng.

## 8. Script có sẵn trong `scripts/`

Không chép code ra từ SKILL.md nữa; chạy thẳng file trong thư mục `scripts/` của skill này.

- `tai.py "URL" [-o OUT] [--cookies FILE]`: **dùng trước tiên**. Tự chọn công cụ theo nền tảng, có dự phòng, đặt tên file đúng mẫu, in `FILE <đường dẫn>` cho mỗi file mới. Không tải trang cá nhân và livestream (làm theo mục 4, 5).
- `grab_web.py` (ký hiệu `H`), `douyin_share.py` (`D`), `kuaishou_share.py` (`K`): chạy riêng khi `tai.py` lỗi và cần thêm tùy chọn.
