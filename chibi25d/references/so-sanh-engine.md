# So chibi25d với các engine 3D

Đọc khi người dùng hỏi về Unreal, Godot, Blender, three.js. Số đo ngày 2026-12-27 trên máy cloud 4 nhân, 15 GB RAM, **không GPU**, khung 1080x1920.

Cảnh thử của Blender và three.js: 4 quả cầu, 1 mặt đất, 1 nắng có bóng đổ. Cảnh của `hq` là video mẫu thật, nên hai loại số không so ngang được: engine 3D dựng cảnh thật sẽ chậm hơn số dưới đây.

| Engine | Thời gian mỗi khung | Ghi chú |
|---|---|---|
| Blender 5.3.1 EEVEE (16 mẫu, đồ họa phần mềm Mesa) | 12,6 giây (khung đầu 22,6) | cài được bằng `pip install bpy`, cần `xvfb` |
| Blender 5.3.1 Cycles (32 mẫu, khử nhiễu) | 27 đến 28 giây | |
| three.js 0.188.0 (WebGL phần mềm, trong Chromium sẵn có) | 0,13 giây, gồm cả nén JPEG | cùng đường dựng với `hq` |
| Unreal Engine | chưa đo | ảnh container trên ghcr.io đòi đăng nhập; tài liệu Epic khuyên dùng GPU rời nhiều VRAM trên Linux |
| Godot 4.6 (Mesa llvmpipe, `xvfb-run`) | 0,14 giây Forward+, 0,13 giây Compatibility, gồm cả nén JPEG | chạy được không cần GPU; tải từ `downloads.godotengine.org`, file nằm ở `godot-releases.nbg1.your-objectstorage.com` |
| `hq` | 0,09 giây có ánh sáng, 0,06 giây không | video mẫu 1681 khung, thời gian thực khi dựng 3 và 2 đoạn song song |

Một video 60 giây là 1800 khung: ở 12,6 giây mỗi khung, một tiến trình EEVEE mất khoảng 6 giờ.

Kết luận: không chuyển engine. Nhân vật chibi25d là hình vẽ 2D có viền mực; đưa sang engine 3D phải dựng lại toàn bộ nhân vật, tóc, tay thành mô hình 3D. Thứ làm hình engine 3D đẹp hơn là ánh sáng, bóng đổ, chiều sâu và hậu kỳ, nên bản 0.16.0 đưa các thứ đó vào `hq/anh-sang.js`. Cần 3D thật thì dùng skill `an-du-3d` (engine C++ riêng) hoặc `kinh-di-pov-3d`.

Muốn làm chibi 3D thật trên máy này thì Godot và three.js là hai lựa chọn khả thi về tốc độ. Unreal và EEVEE chỉ đáng đo lại khi có máy có GPU.
