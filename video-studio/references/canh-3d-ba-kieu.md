# Cảnh 3D diorama trộn với chibi và vẽ nét (dựng từng cảnh)

Rút từ video "Cái ống nhòm cầm ngược" (2026-12-09, 85,8 giây, 20 cảnh, khổ dọc, người dùng chấm 7/10). Người dùng chê hình phẳng, muốn có khối, có chuyển động, và bàn tay cầm bút 3D. Cách làm dưới đây được duyệt mẫu rồi chạy trọn quy trình: `check_output.py --chuan-am` ĐẠT. Đã kiểm lại từ chính skill (không dùng thư mục dự án cũ): `new_project.sh . portrait dio`, `build_mau.py`, `hyperframes lint` 0 lỗi, `dung_tung_canh.py render` 3 cảnh ví dụ (3D, chibi, vẽ nét).

## Thành phần (`assets/diorama3d/`)

- `world.js`: Three.js diorama kiểu đồ chơi đất sét: `stage`, `sea`, `mountains`, `lighthouse`, `boat`, `fish` (chớp mắt, vẫy đuôi), `wings`, `dock`, `pier`, `person(who)` (nhân vật 3D theo mã dàn đã khóa: `chi-nam`, `ba-sau`, `be-an`, `be-mai`, `anh-khoa`; màu áo, quần, nón lấy đúng `roster.ts`, da và tóc đúng `LOOKS` của chibi; tên ngắn `nam`, `sau`, `an`, `mai`, `khoa` vẫn nhận; mã chưa có thì báo lỗi, muốn thêm vai thì chép màu từ hai file đó, không tự chọn màu), `house`, `land`, `palm`, `clothes`, `rack`, `barrel`, `railing`, `crab`, `starfish`, `rainbow`, `stream` (cột nước), `sunBall`, `ambient`, `splashes`.
- `tay3d.js` + `tay.json`: bàn tay cầm bút 3D (lưới sinh bằng `tools/tay3d.py`, cần `scikit-image`). Nền trong suốt, có bóng đổ lên giấy.
- `shell.js`: vệt cọ lộ tranh (`brush`), bóng thoại HTML (`bubble`), nhãn (`label`), `run`.
- `chibi_kit.js`: nhân vật chibi đứng trên nền 3D (canvas 3D phía sau, SVG chibi phía trên), ống nhòm cầm ngược, củ lạc, gió, bóng đổ, ban công, bến cảng.
- `venet_kit.js`: thay ảnh bàn tay của `ve-net` bằng bàn tay 3D, giữ nguyên lịch vẽ; `grad` tạo chuyển sắc cho `S.toMau`.
- `build_mau.py`: dựng từng cảnh từ `PROJECT/canh_src/<id>.js`; `vi-du/`: ba cảnh mẫu.
- `snap.sh`, `sheet.py`: chụp khung từng cảnh và ghép lưới để soát nhanh.
- `motion.js`, `actor3d.js`, `que.js`: chuyển động nhân vật 3D, bóng và anh que dùng chung (mục dưới).
- `mat3d.js` (mặt vẽ biểu cảm), `hieu_ung.js` (bụi, sao va, lấp lánh, đèn báo, mưa, đổi chất liệu, dấu in, dừng thời gian), `may3d.js` (cỡ máy đặt sẵn): cách dùng ở `references/dien-xuat-3d.md`.

## Cách dùng

```bash
bash SKILL/scripts/new_project.sh PROJECT portrait dio      # chép three, thư viện diorama3d, chibi.js, venet.js vào PROJECT/build/portrait
# viết mã từng cảnh: PROJECT/canh_src/<id>.js (mẫu ở SKILL/assets/diorama3d/vi-du/: 3D có bàn tay, chibi trên nền 3D, vẽ nét)
python3 SKILL/assets/diorama3d/build_mau.py PROJECT [s01 ...]   # ghi canh/<id>/build, tách timeline, inject --cum-ngan
bash SKILL/assets/diorama3d/snap.sh PROJECT s01 "1,2.5"          # chụp khung; sheet.py ghép lưới để soát
python3 SKILL/scripts/dung_tung_canh.py render PROJECT          # render cảnh đã đổi (chạy nền)
```

Kiểu dio hiện chỉ có khổ dọc (`new_project.sh` từ chối `landscape`). Mỗi cảnh phải có trường `kieu` trong `scenes.json`: `3d` (3D có bàn tay; `ve-tay` là tên cũ, vẫn nhận), `chibi`, `ve-net`; thiếu hoặc sai thì `build_mau.py` dừng và báo cảnh nào. Sau đó ghép và hoàn thiện theo `dung-tung-canh.md`.

## Chuyển động nhân vật dùng chung (`motion.js`, `que.js`, `actor3d.js`)

Người dùng chê nhân vật 3D cứng, anh que đứng yên, cái bóng khối đen chân dính liền. Ba thư viện dùng lại cho mọi dự án, không phải dựng lại từng video:

- `motion.js`: chuỗi động tác theo thời gian (`Track`), là hàm của thời gian nên tua lui, chụp khung, render song song đều đúng. Động tác: `walk` (có `carry:true`), `run`, `jump`, `hop`, `wave`, `cheer`, `clap`, `point`, `shrug`, `think`, `bow`, `sit`, `dance`, `scared`, `laugh`, `cry`, `talk`, `nod`, `shake`, `sleep`, `stretch`, `carry`, `turn`, `lie`, `fall`. Mỗi cue có `dur`, `dx` (đi ngang, đơn vị chiều cao người), tuỳ chọn riêng (`h`, `arm`, `rate`, `amp`). Hai cue chồng giờ thì cue bắt đầu sau thắng, nên muốn vừa đi vừa ôm vật dùng `walk` với `carry:true`, đừng chồng `carry`. Thở, chớp mắt, đầu và tay đung đưa luôn chạy dưới mọi động tác.
- `que.js` (cảnh ve-net): `Q.add(S1,{x,y,s,color,track})` vẽ người que như `S.person` rồi cho cử động bằng khung xương hai đoạn (khuỷu, gối), chân tự chạm đất khi ngồi hay nhảy. `Q.track({s})` nhận `dxPx` (di chuyển tính bằng điểm ảnh). Track chạy từ lúc bút vẽ xong người (như `S.dong`), nên cảnh ngắn thì để người que vẽ đầu tiên.
- `actor3d.js` (cảnh 3D): `A.actor(person, track)` cho nhân vật `D.person` thở, chớp mắt, nói (miệng), đi (xoay 3/4 theo hướng đi), ngồi, nhảy; `person()` nay có chân (hông, gối) và tay (vai, khuỷu). `A.shadowOf(scene, who, {track, op})` tạo cái bóng là bản đen phẳng của chính nhân vật `who`, cùng khung xương nên chân, tay, đầu cử động đúng như người, mắt trắng chớp được; bóng đi, nằm, ôm đồ bằng track riêng. Gọi `actor.update(t)` mỗi khung trong `S.run`.
- Ví dụ: `vi-du/s20-dien-vien-3d.js`, `vi-du/s21-que.js`; mặt vẽ, hiệu ứng, góc máy: `vi-du/s22-dien-xuat.js`, `s23-phan-dien.js`, `s24-hoa-kim-cuong.js`. `new_project.sh` đã chép mọi `diorama3d/*.js` nên không cần thêm bước.
- Lưu ý: vị trí ban đầu của nhân vật lấy từ `D.person`; `x` của track là độ lệch so với chỗ đó. Bóng nằm (`lie`) ngã sang phải màn hình; đặt `x` đủ xa mép. Muốn bóng nằm im hay ngủ, dùng một cue `lie` dài (`lie(-1,{dur:100})`), đừng thêm `sleep` chồng lên.

## Cảnh đêm và tia chớp (`night.js`)

Video "Chớp trước, sấm sau" (2026-12-09) bị chê "tia sét tệ quá", nên tia chớp được dựng lại và đưa vào thư viện dùng chung. `new_project.sh` chép mọi `diorama3d/*.js` nên cảnh chỉ cần `import * as N from "./night.js"`:

- `N.night(st)`: đổi trời, sương và đèn của `D.stage` thành ban đêm; trả `{flash(k)}` (`k` 0 đến 1 là độ chớp, đồng thời rung nhẹ khung hình).
- `N.stars`, `N.field`, `N.cloud`: sao, mặt đất có nhà, mây.
- `N.bolt(scene,{x,z,top,seed,width})`: tia chớp gấp khúc kiểu chia đôi điểm giữa, 4 lớp cộng sáng (lõi, giữa, quầng, quầng rộng), có nhánh, 3 dạng đổi qua từng nhịp, quầng sáng trên mặt đất và đèn điểm. Cập nhật mỗi khung bằng `bolt.update(u, alive, t, t0)`: `u` là độ dài tia (0 đến 1), `t` là thời gian cảnh, `t0` là lúc tia đánh. Tia nhấp nháy 4 nhịp quanh `t0`. Không truyền `t` thì tia đứng yên một dạng.
- `N.flashAt(t, [{at,dur}])`: độ chớp lấp lánh 4 nhịp tại các mốc, đưa vào `night().flash`.
- Tiếng đi cùng: `tieng_dong.py` có loại `set-no` (đánh gần) và `sam` (rền); dùng trường `sfx` theo mốc cảnh, xem `references/phu-de-tieng-dong-bo-cuc.md`.

Đã thử trong video 64,5 giây 12 cảnh (3D, chibi, vẽ nét); chỉ đo mức âm thanh của tiếng sét và sấm, chưa ai nghe bằng tai.

## Quy tắc đã rút ra

- **Chữ viết cứng trong mã cảnh không được khóa kịch bản bắt.** Nhãn như `S.label("10.000 độ C", ...)` nằm trong `canh_src/<id>.js`, không nằm trong `scenes.json`, nên `khoa_kich_ban.py`, bảng khẳng định và cả agent kiểm chứng đều không thấy. Ở video này con số 10.000 độ C thấp hơn nguồn và chỉ lộ ra khi soát ảnh chụp sau khi kiểm chứng đã xong. Khi có số liệu, tìm mọi chữ hiện trên hình trong `canh_src/` (`grep -nE "\.(label|text)\(" canh_src/*.js`: `S.label` của `shell.js` và `.text` của `venet.js`; tìm mọi chữ số thì lẫn tọa độ và màu, quá nhiễu) và đưa chữ nhãn vào `on_screen` hoặc cho agent kiểm chứng đọc cả mã cảnh; khi sửa một số liệu thì sửa cả chữ trong mã.

- Mỗi cảnh là một composition riêng, dựng bằng `dung_tung_canh.py`. Cảnh chibi cần `speech.js` riêng của cảnh để nhép miệng, nên script dựng phải cắt `voiceover.wav` theo cảnh (xem `voice()` trong `build_mau.py`).
- `inject.py --cum-ngan` chạy trên từng cảnh sau `tach --khong-tung-tu`.
- Composition phải đăng ký `window.__timelines["main"]` ngay trong script module, nếu không `hyperframes lint` báo lỗi và `render.sh` dừng.
- Nhân vật chibi trong cảnh 3D: đặt chân ở đáy sàn 3D (`y` khoảng 1560 đến 1600 khổ dọc), `scale` khoảng 2,2 đến 2,5. Mặt nhân vật giữ trên y 1300 để phụ đề không che.
- Cảnh ve-net có tô màu (`S.toMau`) và `S.dong`: vật chính đặt trong `S.san` nếu chỉ cần đứng sẵn từ khung đầu; đặt ngoài thì vật chỉ hiện khi bút tô, dễ trễ so với lời.
- Số đo render (workspace 2 nhân, khổ dọc): cảnh 3D có bàn tay khoảng 19 giây cho mỗi giây video; cảnh chibi trên nền 3D khoảng 40 giây cho cảnh 4 giây, chưa đo chính xác hơn. Cả 20 cảnh mất khoảng 25 phút; chạy nền và nhớ rằng môi trường có thể khởi động lại, `dung_tung_canh.py render` chạy tiếp được vì chỉ render cảnh chưa có.
- Lỗi nhẹ hay gặp khi soát khung: vật nhỏ bị vật lớn che (loa che củ lạc), nét mũi tên đè dấu "!", vật chuyển cảnh không liền mạch (cá bay ở cuối cảnh trước, nằm dưới nước ở đầu cảnh sau). Soát ba chỗ này trên ảnh chụp.

## Ghi công

Toàn bộ hình 3D, bàn tay 3D, chibi, nét vẽ do studio tự dựng bằng code; Three.js (MIT). Ghi vào `credits.md`.
