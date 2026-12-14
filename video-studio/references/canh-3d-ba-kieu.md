# Cảnh 3D diorama trộn với chibi và vẽ nét (dựng từng cảnh)

Rút từ video "Cái ống nhòm cầm ngược" (2026-12-09, 85,8 giây, 20 cảnh, khổ dọc, người dùng chấm 7/10). Người dùng chê hình phẳng, muốn có khối, có chuyển động, và bàn tay cầm bút 3D. Cách làm dưới đây được duyệt mẫu rồi chạy trọn quy trình: `check_output.py --chuan-am` ĐẠT. Đã kiểm lại từ chính skill (không dùng thư mục dự án cũ): `new_project.sh . portrait dio`, `build_mau.py`, `hyperframes lint` 0 lỗi, `dung_tung_canh.py render` 3 cảnh ví dụ (3D, chibi, vẽ nét).

## Thành phần (`assets/diorama3d/`)

- `world.js`: Three.js diorama kiểu đồ chơi đất sét: `stage`, `sea`, `mountains`, `lighthouse`, `boat`, `fish` (chớp mắt, vẫy đuôi), `wings`, `dock`, `pier`, `person(who)` (nhân vật 3D theo mã dàn đã khóa: `chi-nam`, `ba-sau`, `be-an`, `be-mai`, `anh-khoa`; màu áo, quần, nón lấy đúng `roster.ts`, da và tóc đúng `LOOKS` của chibi; tên ngắn `nam`, `sau`, `an`, `mai`, `khoa` vẫn nhận; mã chưa có thì báo lỗi, muốn thêm vai thì chép màu từ hai file đó, không tự chọn màu), `house`, `land`, `palm`, `clothes`, `rack`, `barrel`, `railing`, `crab`, `starfish`, `rainbow`, `stream` (cột nước), `sunBall`, `ambient`, `splashes`.
- `tuyet.js`: thư viện cảnh Giáng sinh, tuyết (hạt tuyết tròn, cây thông có đèn, hộp quà, thẻ cân, tượng bông gòn, vết nứt nền tuyết, đám đông, dựng cả cảnh từ một đặc tả theo phần trăm thời lượng cảnh); xem mục "Cảnh Giáng sinh" dưới đây và mẫu `s30-giang-sinh.js` trong `vi-du/canh-mau.md`.
- `tay3d.js` + `tay.json`: bàn tay cầm bút 3D (lưới sinh bằng `tools/tay3d.py`, cần `scikit-image`). Nền trong suốt, có bóng đổ lên giấy.
- `shell.js`: vệt cọ lộ tranh (`brush`), bóng thoại HTML (`bubble`), nhãn (`label`), `run`.
- `chibi_kit.js`: nhân vật chibi đứng trên nền 3D (canvas 3D phía sau, SVG chibi phía trên; `K.stage(setup, {sticker: 9})` bật viền trắng kiểu sticker, mặc định 0; `K.giot(() => nv, {kieu: "nuoc-mat"})` thêm nước mắt hay mồ hôi bám mặt chibi, xem `references/chuyen-lang-nhieu-tap.md`; `K.tiaSang`, `K.choa`, `K.vetSang`, `K.denLong`, `K.gdef` vẽ ánh sáng SVG, xem mục "Ánh sáng SVG" dưới đây), ống nhòm cầm ngược, củ lạc, gió, bóng đổ, ban công, bến cảng.
- `venet_kit.js`: thay ảnh bàn tay của `ve-net` bằng bàn tay 3D, giữ nguyên lịch vẽ (`K.run(V, DUR, {but: true})` cho cảnh dùng `hand: "but"`, chỉ còn cây bút, xem `references/ve-net.md`); `grad` tạo chuyển sắc cho `S.toMau`; `gdef`, `rays`, `tiaVe`, `sao4` vẽ tia nắng và chớp sáng (mục "Ánh sáng SVG").
- `build_mau.py`: dựng từng cảnh từ `PROJECT/canh_src/<id>.js`; `vi-du/canh-mau.md`: 9 cảnh mẫu gộp một file (lệnh tách ở đầu file).
- `snap.sh`, `sheet.py`: chụp khung từng cảnh và ghép lưới để soát nhanh.
- `to_manh.js`, `con_vat.js`, `san_nha.js`, `anh_nang.js`, `nhan_vang.js`, `canh_cho.js`: kiểu cảnh `to-manh` (3D hoạt hình tô mảng, chó có xương, mặt trời theo giờ, nhãn vàng chỉ vật); xem `references/mot-boi-canh-mot-ngay.md`.
- `motion.js`, `actor3d.js`, `que.js`: chuyển động nhân vật 3D, bóng và anh que dùng chung (mục dưới).
- `phim.js`: pass chỉnh màu kiểu phim, tùy chọn từng cảnh 3D và chibi trên nền 3D (vùng sáng ấm, vùng tối lạnh, đường cong S, tối góc, hạt phim). Cách dùng ở mục "Chỉnh màu kiểu phim" dưới đây.
- `pho.js` (khu phố, xe tải có cabin người lái, thùng rác, ô tô, cây, bảng bản đồ, đồng hồ số và kim, bậc đuôi xe, tay gắp thùng, hộp thư, hàng rào, cột đèn) và `K.ghim`, `K.tienCanh` của `chibi_kit.js` (ghim chibi vào điểm 3D theo máy, vật 3D che nhân vật), `L.soNhay`, `L.boDem`, `L.dauHieu` của `nhan_vang.js`: cách dùng ở mục "Hoạt hình người que 2D sống trong thế giới 3D" cuối file này.
- `mat3d.js` (mặt vẽ biểu cảm), `hieu_ung.js` (bụi, sao va, lấp lánh, đèn báo, mưa, đổi chất liệu, dấu in, dừng thời gian), `may3d.js` (cỡ máy đặt sẵn): cách dùng ở `references/dien-xuat-3d.md`.

## Cách dùng

```bash
bash SKILL/scripts/new_project.sh PROJECT portrait dio      # chép three, thư viện diorama3d, chibi.js, venet.js vào PROJECT/build/portrait
# viết mã từng cảnh: PROJECT/canh_src/<id>.js (mẫu ở SKILL/assets/diorama3d/vi-du/canh-mau.md: 3D có bàn tay, chibi trên nền 3D, vẽ nét; tách bằng lệnh ở đầu file)
python3 SKILL/assets/diorama3d/build_mau.py PROJECT [s01 ...]   # ghi canh/<id>/build, tách timeline, inject --cum-ngan
bash SKILL/assets/diorama3d/snap.sh PROJECT s01 "1,2.5"          # chụp khung; sheet.py ghép lưới để soát
python3 SKILL/scripts/dung_tung_canh.py render PROJECT          # render cảnh đã đổi (chạy nền)
```

Cảnh mẫu `s15-venet.js` (`vi-du/canh-mau.md`) ghi cứng id `s15` (`V.scene("s15", {start: T.s15, ...})`): đặt vào cảnh khác thì đổi cả hai chỗ, nếu không `ghep_tung_canh.py` dừng với `TypeError` vì mốc thời gian của nét vẽ rỗng.

Kiểu dio hiện chỉ có khổ dọc (`new_project.sh` từ chối `landscape`). Mỗi cảnh phải có trường `kieu` trong `scenes.json`: `3d` (3D có bàn tay; `ve-tay` là tên cũ, vẫn nhận), `chibi`, `ve-net`, `to-manh` (3D hoạt hình tô mảng, không bàn tay, không khung tiêu đề); thiếu hoặc sai thì `build_mau.py` dừng và báo cảnh nào. Sau đó ghép và hoàn thiện theo `dung-tung-canh.md`.

## Chuyển động nhân vật dùng chung (`motion.js`, `que.js`, `actor3d.js`)

Người dùng chê nhân vật 3D cứng, anh que đứng yên, cái bóng khối đen chân dính liền. Ba thư viện dùng lại cho mọi dự án, không phải dựng lại từng video:

- `motion.js`: chuỗi động tác theo thời gian (`Track`), là hàm của thời gian nên tua lui, chụp khung, render song song đều đúng. Động tác: `walk` (có `carry:true`), `run`, `jump`, `hop`, `wave`, `cheer`, `clap`, `point`, `shrug`, `think`, `bow`, `sit`, `dance`, `scared`, `laugh`, `cry`, `talk`, `nod`, `shake`, `sleep`, `stretch`, `carry`, `turn`, `lie`, `fall`. Mỗi cue có `dur`, `dx` (đi ngang, đơn vị chiều cao người), tuỳ chọn riêng (`h`, `arm`, `rate`, `amp`). Hai cue chồng giờ thì cue bắt đầu sau thắng, nên muốn vừa đi vừa ôm vật dùng `walk` với `carry:true`, đừng chồng `carry`. Thở, chớp mắt, đầu và tay đung đưa luôn chạy dưới mọi động tác.
- `que.js` (cảnh ve-net): `Q.add(S1,{x,y,s,color,track})` vẽ người que như `S.person` rồi cho cử động bằng khung xương hai đoạn (khuỷu, gối), chân tự chạm đất khi ngồi hay nhảy. `Q.track({s})` nhận `dxPx` (di chuyển tính bằng điểm ảnh). Track chạy từ lúc bút vẽ xong người (như `S.dong`), nên cảnh ngắn thì để người que vẽ đầu tiên.
- `actor3d.js` (cảnh 3D): `A.actor(person, track)` cho nhân vật `D.person` thở, chớp mắt, nói (miệng), đi (xoay 3/4 theo hướng đi), ngồi, nhảy; `person()` nay có chân (hông, gối) và tay (vai, khuỷu). `A.shadowOf(scene, who, {track, op})` tạo cái bóng là bản đen phẳng của chính nhân vật `who`, cùng khung xương nên chân, tay, đầu cử động đúng như người, mắt trắng chớp được; bóng đi, nằm, ôm đồ bằng track riêng. Gọi `actor.update(t)` mỗi khung trong `S.run`.
- Ví dụ (trong `vi-du/canh-mau.md`): `s20-dien-vien-3d.js`, `s21-que.js`; mặt vẽ, hiệu ứng, góc máy: `s22-dien-xuat.js`, `s23-phan-dien.js`, `s24-hoa-kim-cuong.js`. `new_project.sh` đã chép mọi `diorama3d/*.js` nên không cần thêm bước.
- Lưu ý: vị trí ban đầu của nhân vật lấy từ `D.person`; `x` của track là độ lệch so với chỗ đó. Bóng nằm (`lie`) ngã sang phải màn hình; đặt `x` đủ xa mép. Muốn bóng nằm im hay ngủ, dùng một cue `lie` dài (`lie(-1,{dur:100})`), đừng thêm `sleep` chồng lên.

## Chỉnh màu kiểu phim (`phim.js`)

Tùy chọn, bật theo từng cảnh. Một pass toàn màn hình chạy sau khi dựng cảnh, không đọc khung trước nên mỗi khung chỉ phụ thuộc cảnh và `t`, render song song vẫn đúng. Hạt phim đổi theo khung 24 hình mỗi giây.

```js
import * as PH from "./phim.js";
PH.phim(st, { muc: 0.6 });            // sau D.stage(...); tùy chọn: muc 0..1 (mặc định 0,6), hat (0,03), goc (0,25)
S.run(DUR, (t) => { /* ... */ st.render(t); });   // truyền t để hạt phim đổi theo khung; st.render() không đối số thì hạt đứng yên
```

- Chỉ chỉnh canvas 3D của `stage`. Bàn tay 3D (`#hand`), chibi (SVG) và nhãn nằm ở lớp khác nên không đổi màu; cảnh chibi trên nền 3D chỉ nền được chỉnh.
- Công thức chỉnh màu lấy ý từ `references/post-chain.md` của michaelheina/threejs-cinematic-skill-for-agents (MIT, commit `036ee2a878f27991a8a3116c3a365f62e2813811`); chỉ lấy phần chỉnh màu, không lấy chuỗi hậu kỳ đầy đủ của họ vì phụ thuộc khung trước và nặng cho GPU giả lập. Cảnh mẫu thử cho thấy hình hơi lạnh và nhạt vùng xa hơn bản gốc: xem mắt trước khi dùng cho cả video, hạ `muc` nếu màu nhân vật đã khóa bị lệch.
- `new_project.sh` chép `diorama3d/*.js` vào `build/portrait` lúc tạo dự án và `build_mau.py` dựng cảnh từ bản chép đó. Dự án tạo trước khi có `phim.js` phải chép tay `phim.js` vào `build/portrait` hoặc chạy lại `new_project.sh`.
- Thử (2026-12-10, môi trường không GPU): dự án mẫu 2 cảnh 3D như nhau (`s08-3d.js` trong `vi-du/canh-mau.md`), một cảnh có `PH.phim(st,{muc:0.6})`; `hyperframes snapshot` ra hình đúng, `hyperframes lint` 0 lỗi, `dung_tung_canh.py render` xong cả hai. Một lần đo mỗi cảnh: 34 giây cho 3,8 giây video (không chỉnh màu) và 39 giây cho 4,0 giây video (có chỉnh màu), tức khoảng 9 và 9,8 giây máy cho 1 giây video, chậm hơn khoảng 10%. Chưa lặp lại nhiều lần nên chỉ là ước chừng. Chưa chạy trọn một video có tiếng, ghép và `check_output.py`.

## Cảnh đêm và tia chớp (`night.js`)

Video "Chớp trước, sấm sau" (2026-12-09) bị chê "tia sét tệ quá", nên tia chớp được dựng lại và đưa vào thư viện dùng chung. `new_project.sh` chép mọi `diorama3d/*.js` nên cảnh chỉ cần `import * as N from "./night.js"`:

- `N.night(st)`: đổi trời, sương và đèn của `D.stage` thành ban đêm; trả `{flash(k)}` (`k` 0 đến 1 là độ chớp, đồng thời rung nhẹ khung hình).
- `N.stars`, `N.field`, `N.cloud`: sao, mặt đất có nhà, mây.
- `N.bolt(scene,{x,z,top,seed,width})`: tia chớp gấp khúc kiểu chia đôi điểm giữa, 4 lớp cộng sáng (lõi, giữa, quầng, quầng rộng), có nhánh, 3 dạng đổi qua từng nhịp, quầng sáng trên mặt đất và đèn điểm. Cập nhật mỗi khung bằng `bolt.update(u, alive, t, t0)`: `u` là độ dài tia (0 đến 1), `t` là thời gian cảnh, `t0` là lúc tia đánh. Tia nhấp nháy 4 nhịp quanh `t0`. Không truyền `t` thì tia đứng yên một dạng.
- `N.flashAt(t, [{at,dur}])`: độ chớp lấp lánh 4 nhịp tại các mốc, đưa vào `night().flash`.
- Tiếng đi cùng: `tieng_dong.py` có loại `set-no` (đánh gần) và `sam` (rền); dùng trường `sfx` theo mốc cảnh, xem `references/phu-de-tieng-dong-bo-cuc.md`.

Đã thử trong video 64,5 giây 12 cảnh (3D, chibi, vẽ nét); chỉ đo mức âm thanh của tiếng sét và sấm, chưa ai nghe bằng tai.

## Cảnh Giáng sinh, tuyết (`tuyet.js`) và bài học từ video "Thị trấn Tuyết Rơi"

Video thật đầu tiên dùng đủ bộ `mat3d.js`, `hieu_ung.js`, `may3d.js` (2026-12-09, truyện quy luật kỳ lạ chủ đề Giáng sinh, 41 cảnh khổ dọc, 141,5 giây, giọng Hải Đăng 1.05; 39 cảnh 3D và 2 cảnh vẽ nét). `tuyet.js` là phần dựng chung rút ra từ đó; cách dùng và các trường đặc tả ở đầu file. Mẫu: `s30-giang-sinh.js` trong `vi-du/canh-mau.md`.

Cách làm đã chạy tốt:
- **Sinh mã cảnh từ một bảng đặc tả.** Viết một script (đặt trong `PROJECT/tools/`) sinh `canh_src/<id>.js` từ bảng đặc tả mỗi cảnh, gọi `TU.canh(...)`. Mọi thời điểm là phần trăm của cảnh nên đổi lời, đổi độ dài cảnh không phải sửa tay từng mốc. Sửa một cảnh: sửa bảng, chạy lại script, `build_mau.py <id>`, `dung_tung_canh.py render <id>`, `ghep_tung_canh.py`.
- **Vật mang luật có con số thì đưa số lên hình.** Thẻ cân (HUD `the:` hoặc thẻ 3D trên hộp quà) chạy số theo từng nấc; lập bảng số theo cảnh trước khi viết mã (bảng "trạng thái vật mang luật" của `kich-ban.md`) và soát mọi cảnh khớp bảng.
- **Dàn dựng đủ nhân vật của dàn khóa** (`anh-khoa`, `chi-nam`, `ba-sau`, `be-an`, `be-mai`) phân biệt được ở cảnh toàn bằng bóng đầu và màu áo; đạo cụ gắn tay (`prop`: loa, kẹo gậy, đôi tất) đi theo cánh tay khi diễn.
- **Ước lượng độ dài lời** bằng `soat_canh.py --kieu dio --muc-tieu 150`: ước 147 giây (578 tiếng), `tts.py` đo thật 141,5 giây (lệch khoảng 4%).

Lỗi đã gặp, tránh lần sau:
- **Hạt tuyết vuông.** `THREE.Points` mặc định vẽ hạt vuông; khi một hạt rơi gần mặt nhân vật ở cảnh cận nó trông như một ô trắng trên đầu. Dùng `map` hình tròn kèm `alphaTest` (đã làm trong `tuyetRoi`). Đổi hạt tuyết sau khi render là phải render lại mọi cảnh (khoảng 25 phút), nên soát cận cảnh trước khi render hàng loạt.
- **Vết nứt bằng hộp thẳng dài trông giả.** Làm từ nhiều đoạn ngắn (0,3 đến 0,65 đơn vị) gấp khúc ngẫu nhiên, thon dần ra xa, có vài nhánh phụ, viền sáng mỏng, và lan dần theo thời gian (`nut` trong `tuyet.js`). Người dùng chê bản hộp thẳng (kể cả sau khi làm dày hơn) là chưa tự nhiên; bản gấp khúc là bản làm lại theo góp ý đó, chưa có phản hồi của người dùng khi viết dòng này.
- **Máy `tu-tren` nhìn thẳng xuống khó hiểu** khi thứ cần xem là hiệu ứng trên nền (vết nứt): dùng `toan` thấp từ phía trước để thấy cả vật và vết nứt chạy ra.
- **Nhân vật chính bị đám đông che.** Đặt nhân vật chính ở phía gần máy, đám đông lùi ra sau lưng (`dam` nhận `cx`, `cz`, `r0`, `r1`, `goc`).
- **Khoảng cách máy mặc định quá gần với vật lớn.** `may3d.js` tính cỡ máy cho người `s` khoảng 1,3; với tượng cao 6 đơn vị hay hộp quà rộng 1,6, bản đầu của video này gần như chỉ thấy một phần vật. Hệ số `kc` đã dùng và cho khung hình chấp nhận được: `toan` 1,7, `trung` 1,7, `can` 1,9, `nhin-len` 1,5, `tu-tren` 1,6, `chen-vat` 1,9, `sat-mat` 1,4 (nhân với `kc` mong muốn); `qua-vai` không dùng `kc`, đặt `tu` cách điểm nhìn khoảng 6 đến 7 đơn vị. Đây là số đo bằng mắt trên video này, không phải quy luật; luôn chụp thử.
- **Cảnh vẽ nét (`ve-net`) trong video dio: mốc `at`, `dur` viết bằng giây tuyệt đối** sẽ vượt độ dài cảnh khi cảnh chỉ 2 đến 4 giây. Viết theo hệ số `const d = DUR / <độ dài thiết kế>` rồi nhân `d` vào mọi mốc.
- **Casting kiểu `dio`.** Nhân vật lấy từ `world.js` (không tải model), nên không thử vai bằng ảnh mà soát trên ảnh chụp khung hình. `casting.json` phải là danh sách trong khóa `vai` (mỗi phần tử có `role`, `character`, `voice`, `scenes`); dạng từ điển theo tên vai làm `vai.py xuat` lỗi. Ngoài ra `vai.py xuat` hiện chỉ hiểu diễn viên 3D của `assets/sim3d/cast.json` (báo "dien_vien_3d `None` khong co ..."), chưa lưu được nhân vật `world.js` vào thư viện hồ sơ vai; video dio vì vậy không có bước lưu vai.

## Ánh sáng SVG: tia nắng, chớp, vệt sáng, đèn lồng, tia mặt trời

Rút từ video "Bóng dài" (bản đầu dùng ống trụ cộng sáng bị chê thô, bản chùm nhiều lớp được chấm tốt hơn). Có sẵn trong `chibi_kit.js` (cảnh `chibi`) và `venet_kit.js` (cảnh `ve-net`), cả hai đã chép vào dự án bởi `new_project.sh`. Dự án tạo trước bản 1.66.0 phải chạy lại `new_project.sh` hoặc chép tay hai file này vào `build/portrait`.

Cảnh `chibi` (`K` là `chibi_kit.js`; layer là `K.under()` sau nhân vật hoặc `K.over()` trước nhân vật; mọi `id` phải duy nhất trong cảnh):

```js
const un = K.under(), ov = K.over();
const b1 = K.tiaSang(un, 40, 150, 540, 1000, 110, 220, "tgA");   // x1,y1 -> x2,y2, rộng w1 -> w2; trả {set(k, t)}
const b2 = K.tiaSang(ov, 540, 1020, 820, 1350, 70, 170, "tgB");  // chùm phản xạ đặt ở lớp over mới thấy rõ (lớp under bị nhân vật che)
const gla = K.choa(un, 550, 1010, "chA", 55);                    // chớp 4 cánh có quầng; set(k, t)
const vet = K.vetSang(un, 820, 1352, 230, 44, "vsA");            // vệt sáng elip chuyển sắc tròn dưới đất; set(k)
const den = K.denLong(un, 150, 540, "dl0");                      // đèn lồng đỏ treo từ (x, y - 300), có quầng; set(f), f quanh 1
S.run(DUR, (t) => { b1.set(seg(t, 0.4, 1.4), t); b2.set(seg(t, 1.4, 2.4), t); gla.set(seg(t, 1.2, 1.8), t); vet.set(seg(t, 1.4, 2.4)); den.set(0.9 + 0.1 * Math.sin(t * 7)); /* ... */ });
```

- `tiaSang`: 3 lớp hình thang chồng (độ rộng 1, 0,62, 0,3) cho mép mềm, chuyển sắc theo chiều tia (trong suốt ở nguồn), 14 hạt bụi trôi, nhấp nháy nhẹ. `k` là độ dài đã ra (0 đến 1), `t` là giây trong cảnh.
- `gdef(layer, id, "linearGradient" | "radialGradient", attrs, [[offset, màu, độ đục], ...])`: chuyển sắc có `stop-opacity` (hàm `K.defs` cũ không có độ trong suốt), dùng để tự vẽ ánh sáng khác.
- Đã thử trong video "Bóng dài" và một video mẫu 2 cảnh (`chibi` và `ve-net`, `check_output.py` ĐẠT). Ánh sáng là alpha thường trên nền, không dùng `mix-blend-mode` (chưa thử).

Cảnh `ve-net` (`K` là `venet_kit.js`, `S1` là `V.scene(...)`, `g` là nhóm trong `S1.toMau((g) => {...})`):

```js
S1.san(() => { S1.toMau((g) => { K.rays(S1, g, 170, 170, 70, 12, "ra"); /* rồi vẽ quả cầu mặt trời */ }, { vung: [0, 0, 420, 420], at: 0, dur: 0.02 }); });
S1.toMau((g) => { K.tiaVe(S1, g, 215, 215, 556, 440, 62, 62, "tva"); K.tiaVe(S1, g, 566, 470, 330, 830, 60, 170, "tvb"); K.sao4(S1, g, 566, 450, 42); }, { vung: [150, 160, 480, 700], at: 0.3, dur: 0.5 });
```

- `rays(S1, g, cx, cy, r, n, id)`: `n` tam giác thon quanh quả cầu bán kính `r`, vàng đậm ở gốc, trong suốt ở đầu. Muốn xoay thì đặt trong một `S1.dong` riêng với `rotate(...)`; nhưng một `toMau` ở `at: 0` ngoài `S.san` vẫn thành một nét bút (mốc khoảng 0,7 giây trong video "Bóng dài"), nên cảnh ngắn thì đặt trong `S.san` (tĩnh).
- `tiaVe(S1, g, x1, y1, x2, y2, w1, w2, id)`: chùm 3 lớp, `sao4(S1, g, cx, cy, a)`: chớp 4 cánh có viền mực. Gộp chùm và chớp vào một `toMau` để đỡ tốn nét.

## Bài học từ video "Bóng dài" (2026-12-10, quy luật kỳ lạ, 16 cảnh, 58,4 giây, khổ dọc)

Dựng trọn quy trình qua 5 bản theo góp ý của người dùng; video được chấm 7/10, riêng tia nắng bản đầu 6/10 và bản làm lại 7/10 (chưa có điểm chung cho bản cuối). Mã sinh cảnh nằm trong thư mục dự án (`tools/chibi.py`, `tools/venet.py`); hàm ánh sáng đã đưa vào thư viện (mục trên).

- **Không trộn người 3D (`D.person`) với chibi trong một video.** Bản đầu có cả hai, người dùng chê "không đồng bộ nên theo dõi không liền mạch". Nhân vật chỉ là chibi trên nền 3D, cả video dùng chung `PH.phim(st, {muc: 0.45})`.
- **Bỏ kiểu `3d` có bàn tay và cảnh 3D thuần đạo cụ.** Người dùng yêu cầu thử bỏ "vẽ tay", giữ `ve-net` và `chibi`, và nói cảnh 3D vẫn có thể có chibi nếu hợp. Bản có cảnh đạo cụ không người, lộ theo vệt cọ, bị thay bằng chibi đứng trên nền 3D, đạo cụ (ô, gương, tia sáng, bóng, đèn lồng) vẽ bằng SVG ở lớp `K.under()` (sau nhân vật) hoặc `K.over()` (trước nhân vật). Mỗi cảnh `scenes.json` ghi `kieu: "chibi"`.
- **Trang phục khóa có thể không hợp vai.** Người dùng chê bà thị trưởng mặc áo bà ba (mượn Bà Sáu) và thợ gương đeo khẩu trang (mượn Anh Khoa). `C.add(spec, ...)` của chibi nhận cả một đối tượng `Spec` (không chỉ mã trong dàn), nên video khai báo nhân vật riêng với mã mới (`ba-thi-truong`: `top: "jacket"`, `bottomColor`, kính, cặp; `tho-guong`: `top: "shirt"`, kính, không `mask`) mà không đụng `roster.ts` (dàn khóa). Giá trị hợp lệ lấy từ bảng `SUPPORTED` trong `assets/chibi/src/rig.ts`; mã không có trong `LOOKS` dùng màu da mặc định, tóc lấy từ `hairColor` của Spec. Ghi vào `casting.md` rằng đó là trang phục riêng của video. Muốn dùng lại ở video khác thì bổ sung vào `roster.ts` và bảng `references/nhan-vat-line-art.md` khi người dùng yêu cầu rõ.
- **Tia nắng làm bằng hình trụ cộng sáng trông thô.** Bản đầu dùng ống trụ `AdditiveBlending` (cảnh 3D) và mũi tên cam (cảnh vẽ nét): bị chê 6/10. Bản đã được chấm 7/10: chùm hình thang thon dần gồm 3 lớp chồng (độ rộng 1, 0,62, 0,3 với độ đậm tăng dần) cho mép mềm, tô chuyển sắc theo chiều tia (trong suốt ở nguồn, đậm ở giữa), thêm vài hạt bụi trôi trong tia, chớp bốn cánh ở mặt gương, vệt sáng elip chuyển sắc tròn dưới đất. Chùm phản xạ đặt ở lớp `K.over()` mới nhìn thấy, vì lớp dưới bị nhân vật che. Cảnh vẽ nét: tia mặt trời là các tam giác thon có chuyển sắc vàng đậm sang trong suốt quanh quả cầu, chùm sáng là cùng kiểu nhiều lớp qua `S.toMau`; chuyển sắc cần `stop-opacity` nên dùng `K.gdef` (hàm `K.grad` không có tham số độ trong suốt).
- **Cảnh vẽ nét: mỗi `toMau` mở đầu cảnh cũng tốn thời gian bút.** Một `toMau` đặt ở `at: 0` (tia mặt trời xoay) vẫn thành một nét ở mốc 0,7 giây theo `ve_net_kiem_tra.sh --json`, đẩy mọi nét sau lùi. Phần tĩnh đưa vào `S.san`; chỉ giữ `S.dong` cho thứ thật sự cử động. Cảnh 2,70 giây có 6 đến 7 nét vẫn không kịp: dùng `pause_before` của cảnh sau (đã dùng 0,75 thay 0,35 giây) rồi `tts.py scenes.json . --retime`, sau đó chạy `build_mau.py` cho cả dự án và render lại các cảnh có mốc khung đổi.
- **Xếp nhân vật không chồng nhau.** Bản đầu xếp 4 đến 5 chibi xen hai hàng ở cảnh đông (`s01`, `s13`, `s14`) nên che nhau và che phụ đề; người dùng yêu cầu chỉnh. Cách đã đạt: một hàng chân ở `y` 1330 (trên dải phụ đề), nhân vật chính cỡ 2,1 đến 2,3, người phụ cỡ 1,4 đến 1,7, cách nhau từ 230 điểm ảnh trở lên (Chị Năm có đòn gánh và nón lá rộng hơn), và bỏ nhân vật không cần cho cảnh (Chị Năm khỏi cảnh bóng phủ phố). Nhân vật sát mép trái thì lùi vào, `x` khoảng 200 cho cỡ 2,1.
- **Nhãn trên hình khổ dọc đặt ở `y` khoảng 1570** (ở `y` 1420 chạm phụ đề); số đo bằng mắt trên video này.
- **Ngoài ra:** sinh `canh_src/<id>.js` từ script trong `PROJECT/tools/` hợp với video nhiều đợt sửa (mỗi góp ý chỉ sửa một nhóm cảnh); `pole`, `bong2d`, `umbrella2d` và các hàm đạo cụ viết một lần trong chuỗi dùng chung của script rồi dán vào mọi cảnh (thiếu một hàm là cả cảnh trống, `hyperframes snapshot` không báo lỗi; kiểm bằng Playwright mở `canh/<id>/build/index.html` qua `python3 -m http.server` và đọc `pageerror`).

Chưa kiểm: bản cuối chưa được xem trọn bằng mắt (chỉ ảnh chụp và lưới khung), `check_output.py --chuan-am` ĐẠT (-14,2 LUFS, đỉnh thật -1,4 dBTP, 0 đoạn đen, 0 đoạn tĩnh), chưa ai nghe lại âm thanh.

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

## Hoạt hình người que 2D sống trong thế giới 3D (kể chuyện liền mạch, máy bay liên tục)

Rút từ một clip TikTok người dùng gửi qua Google Drive ngày 2026-12-10: truyện hư cấu về một cuộc đua giữa hai đội xe chở rác, 78,7 giây, khổ dọc 576x1024, 30 khung/giây (3 giây cuối là đoạn kết của TikTok). Chỉ học cách làm; không dùng nhân vật, tình tiết, câu chữ, tên kênh hay logo của clip. Số đo bằng `phan_tich_clip.py --may`, `ffmpeg` (`scdet`, `ebur128`, `silencedetect`, phổ) và sai khác ảnh xám từng khung; nhận xét hình là xem lưới khung 1 và 4 khung/giây.

### Phân tích clip

#### Nhịp hình và máy quay

- 16 lần nhảy hình rõ trong 75,5 giây (khoảng 2 lần mỗi 10 giây; `phan_tich_clip.py` ở ngưỡng 0,2 chỉ bắt 12 cảnh, cảnh dài nhất 27,8 giây). Giữa các lần nhảy, máy **gần như không lúc nào đứng**: 67% số khung có sai khác ảnh xám trung bình trên 2 (thang 0 đến 255), trung vị 5,4. Bố cục đổi khoảng 1 đến 2 giây một lần nhờ máy bay liền: từ cận mặt người lái trong cabin lùi ra toàn cảnh bãi xe, bay lên nhìn từ trên xuống con phố, đuổi theo xe từ phía sau, hạ thấp nhìn ngược lên đuôi xe.
- Loại máy (`--may`, ước lượng): lia ngang 4, lia dọc 3 (phần lớn là bay dọc con đường, công cụ không tách được phối cảnh), đẩy vào 3, kéo lùi 1, đứng 1.
- Góc máy hay dùng: chính diện đầu xe thấy người lái sau kính; trên cao chéo 45 độ nhìn cả xe và con phố; từ trên thẳng xuống lúc đổ thùng; ngang tầm người ở bãi xe; bay thấp dọc con đường đông xe lúc tan tầm.

#### Tạo hình nhân vật

- Người que 2D vẽ phẳng, viền đen dày, đặt trong thế giới 3D có ánh sáng, bóng đổ, sương xa. Đầu to hình hạt đậu hay hình bát màu trắng ngà, không mũi rõ, mắt to có chấm sáng, lông mày dày là chỗ diễn chính; thân là một khối (áo khoác, áo phản quang) gắn thẳng dưới đầu; tay chân là nét que, bàn tay bàn chân là chấm tròn.
- Vai phân biệt bằng **trang phục và một nét riêng**: người mới tóc xoăn, áo phản quang cam; đội cũ áo khoác xanh lá, mũ lưỡi trai xanh, ông trưởng nhóm có ria trắng; đội phụ áo phản quang vàng chanh. Ở cảnh toàn vẫn nhận ra ai là ai nhờ màu áo.
- Nhân vật được đặt **trong** vật 3D: ngồi trong cabin sau vô lăng và tấm taplô (vật 3D che phần dưới người), đứng trên bậc sau đuôi xe khi xe chạy, đứng trên vỉa hè cạnh thùng rác. Cỡ người đổi đúng theo khoảng cách tới máy.

#### Biểu cảm và chuyển động nhân vật

- Biểu cảm đổi theo từng nhịp lời: lim dim nửa mí, liếc sang một bên, nhếch mép (đắc ý, tính kế); nhắm mắt cười cong (cười phá); mắt tròn miệng chữ O (ngơ ngác); lông mày chau xuống giữa (cáu); mắt sụp, mép trễ (thua cuộc, thở dài).
- Chuyển động kiểu cắt giấy: thân gần như đứng yên, đầu nhún, chớp mắt, miệng mở theo lời, tay đổi tư thế (chỉ, giơ, ôm vật). Ai cử động thì máy đã bay tới gần người đó; người ở xa đứng yên.

#### Hiệu ứng và chữ trong cảnh

- Số vàng viền tối bật lên đếm theo lời ("một, hai, ba" hiện 1, 2, 3 cạnh từng người); bộ đếm tiến độ ba chữ số trên nóc xe (097, 098, 099, 100) nhảy một nấc mỗi lần đổ xong thùng; nhãn chữ hoa vàng kiểu "3 MORE" bám theo xe.
- Dấu "?" vàng và "!" đỏ bật lên trên đầu nhân vật lúc bối rối, lúc giật mình.
- Đạo cụ kể luật thi: bảng trắng có bản đồ tuyến và chữ "100 BINS", đồng hồ điện tử kèm đồng hồ kim đặt trên taplô (mốc 3 giờ chiều là lúc căng thẳng).
- Không có khung tiêu đề, không có hiệu ứng chuyển cảnh kiểu lật trang: chỉ máy bay và nhảy hình.

#### Bối cảnh

- Một khu phố ngoại ô duy nhất xuyên suốt: bãi xe của đội (tường tôn xanh, biển an toàn, cửa cuốn), con đường hai làn có vạch vàng đôi, vỉa hè, dãy nhà mái dốc, cây tán tròn, ô tô đỗ hai bên, thùng rác có bánh trước mỗi nhà. Xe là nhân vật thứ hai: xe trắng cũ có tay máy cam (người mới), xe xanh to (đội cũ).
- Ánh sáng ban ngày, trời xanh mây trắng, màu tươi, sương nhẹ ở xa; giờ tan tầm thì đường đông xe.

#### Phụ đề

- Cụm 1 đến 3 tiếng, một dòng, chữ trắng đậm viền tối mảnh và bóng mềm, không nền, không tô màu từng từ, giữa khung, chân chữ ở khoảng 75 đến 76% chiều cao. Cụm đổi khoảng 2 lần mỗi giây, cắt cứng sang cụm sau. Skill đã có đúng kiểu này: `inject.py --cum-ngan` (mặc định `--cum-y 0.74`).

#### Âm thanh

- Một giọng kể ngôi thứ ba đọc gần như liền mạch suốt clip (có tiếng 95% thời lượng, chỉ 4 khoảng lặng trên 0,3 giây). Phổ tiếng nói tắt khoảng trên 11 kHz, mức rất đều (dải âm lượng 1,7 LU), có thể là giọng tổng hợp; chưa ai nghe bằng tai.
- **Không nhạc nền**: các khoảng lặng xuống -50 đến -64 dB (`phan_tich_clip.py` đoán "có thể có nhạc nền" vì tiếng gần như liên tục; đo khoảng lặng thì không phải). Tiếng động là những khối tiếng rộng dải dài khoảng 1 giây (động cơ, xì thủy lực, vút) đặt đúng hành động.
- Âm lượng tích hợp -28,3 LUFS, đỉnh thật -5,7 dBTP: quá nhỏ so với TikTok. Studio vẫn chuẩn hóa về -14 LUFS (`chuan_am.sh`).

#### Cấu trúc truyện

Mở bằng nhân vật và nét tính cách (người mới tự tin) → luật chơi có số và có cái giá (mỗi xe 100 thùng, thua thì nghỉ việc) dựng thành đạo cụ trên hình → tiến độ chạy số trên hình, hai bên giành nhau → trở ngại ở sát đích (ô tô đỗ chắn, còn thiếu 3 thùng) → cú lật cuối (xe đối thủ hỏng, cả đội phải ở lại dọn) → khung kết ba nhân vật đi bộ về. Mỗi câu lời có một hành động hay một con số đi kèm trên hình.

### Cách làm bằng skill (kiểu `dio`, cảnh `kieu: "chibi"` trên nền 3D)

Đã có từ trước: chibi tay chân que trên nền 3D (`chibi_kit.js`), phụ đề cụm ngắn, tiếng động theo từ, `nhac_nen.py --chi-hieu-ung` (không nhạc), nhãn bám vật 3D (`nhan_vang.js`). Thêm ở 1.67.0 sau khi xem clip này:

| Việc | Hàm |
|---|---|
| Ghim chân chibi vào một điểm 3D, giữ đúng vị trí và cỡ khi máy bay | `K.ghim(() => nv, diem, {cao, huong})` + `K.ghimChay(t, camera)` sau `C.render(t)` |
| Vật 3D che nhân vật (taplô, vô lăng, cửa xe) | `K.tienCanh(st, [nhom])` + `tc.render()` sau `st.render()` |
| Khu phố, xe tải có cabin người lái, thùng rác, ô tô | `pho.js`: `P.pho`, `P.xeTai` (`cho`, `truoc`, `vach`, `chay`, `tayMay`), `P.thungRac`, `P.oto`, `P.cay` |
| Số đếm bật lên, bộ đếm tiến độ, dấu ? và ! | `nhan_vang.js`: `L.soNhay`, `L.boDem`, `L.dauHieu` |
| Nét mặt đắc ý, cáu, buồn | `nv.expr("smug" \| "angry" \| "sad")` (chibi) |
| Không khung tiêu đề | `on_screen.title` rỗng thì `build_mau.py` ẩn khung |

Mẫu (đã chạy thử, xem mục cuối):

```js
import * as P from "./pho.js";
import * as L from "./nhan_vang.js";
P.pho(scene, { dai: 90 });
const xe = P.xeTai(scene, { x: -1.6, z: -8 });
let khoa;
const C = K.stage((C) => { khoa = C.add("anh-khoa", { x: 540, y: 1500, limbs: "que" });
  C.at(0, () => { khoa.sit(true); khoa.say(3.4); });
  C.at(3.7, () => khoa.expr("surprised", 0.7)); C.at(4.4, () => khoa.expr("angry")); });
K.ghim(() => khoa, xe.cho, { cao: 1.75 });                 // ham tra nhan vat: san khau chibi dung lai nhan vat khi tua lui
const tc = K.tienCanh(st, [xe.truoc]);                     // may o phia truoc; may o sau hay ben hong thi dung xe.vach
const noc = new THREE.Object3D(); noc.position.set(0, 4.2, -1); xe.g.add(noc);
L.boDem(97, 99, { gan: noc, moc: [0.95, 1.85], at: 0.3 });
L.dauHieu("!", { gan: () => [khoa.x + 170 * khoa.scale, khoa.y - 320 * khoa.scale], at: 3.7, end: 4.9 });
S.run(DUR, (t) => {
  xe.chay(2.6 * Math.min(t, 3.9), { z0: -8, toc: 1, x: -1.6 });   // tham so dau la quang duong khi toc = 1
  const z = xe.g.position.z;
  camera.position.set(-6.5 + 2 * D.sm(t / DUR), 8, z + 13); camera.lookAt(-0.8, 1.4, z + 1.5);   // may bay theo xe
  C.render(t); K.ghimChay(t, camera); L.chay(t, camera); st.render(); tc.render();
});
```

Quy tắc dựng rút ra:

- **Máy luôn chuyển động, ít cắt.** Mỗi cảnh một đường bay (đẩy vào, vòng quanh, bay theo xe), nối cảnh bằng cắt cứng khoảng 2 lần mỗi 10 giây. Đây là ngoại lệ của quy tắc "ít cảnh cắt" trong `phu-de-tieng-dong-bo-cuc.md`: số cảnh cắt vẫn ít, nhưng bố cục đổi 1 đến 2 giây một lần nhờ máy.
- **Mỗi câu một con số hay một biểu tượng.** Luật có số thì dựng thành đạo cụ hay bộ đếm (`L.boDem`), chuỗi đếm trong lời thì `L.soNhay` đúng mốc từng tiếng (`moc_tu.py --tim`). Chữ, số hiện trên hình phải vào `on_screen` để kiểm chứng (xem `canh-3d-ba-kieu.md`, mục chữ viết cứng).
- **Nhân vật ngồi trong xe**: `cao` của `K.ghim` là chiều cao khi đứng (khung bao đo ở khung đầu, trước khi ngồi), nên người ngồi cần `cao` lớn hơn chiều cao phần nhìn thấy; thử 1,75 cho ghế cabin của `P.xeTai` thì đầu và vai lộ trên taplô. Máy nhìn từ phía sau mà chỉ đưa `xe.truoc` vào tiền cảnh thì người lái bị vẽ đè lên vách cabin (đã gặp khi thử): đổi sang `xe.vach`, hoặc đặt máy phía trước.
- **Không nhạc nền** khi lời kể dày: `nhac_nen.py . --chi-hieu-ung`, 1 đến 2 tiếng động mỗi cảnh đặt theo từ (`sfx`), rồi `chuan_am.sh`.
- Phụ đề: `--cum-ngan` mặc định; nhân vật ghim ở nửa dưới khung thì soát `kiem_bo_cuc.py` như với chibi thường.

Giới hạn hiện tại:

- `K.tienCanh` vẽ lại vật bằng một bộ dựng WebGL thứ hai: bóng của vật khác đổ lên vật tiền cảnh không có ở lớp này, `phim.js` không chỉnh màu lớp này. Chỉ đưa vào vật thật sự nằm giữa máy và nhân vật; vật đưa vào luôn nằm trên nhân vật dù ở sau.
- Nhân vật ghim không tự đi bộ khớp bước theo quãng đường 3D (truyền `diem` là hàm của `t` thì nhân vật trượt); cần đi thì cho nhân vật đi ngang trong cảnh máy đứng, hoặc ngồi trên xe.
- `pho.js` là khối hộp đơn giản: chưa có bãi xe có mái, tay máy gắp thùng (chỉ có cần xoay `tayMay`), đổ thùng vào xe, đường đông xe tự chạy, biển tên đường.
- Nhân vật: clip dùng đầu hạt đậu thân khối. Chibi tay chân que đã gần, thêm dàn phụ (tóc xoăn, đồng phục có nút, ria, mày dày, áo phản quang xanh chanh) ở `references/nhan-vat-chibi.md` mục "Nhân vật phụ ngoài dàn khóa"; chưa đổi hình đầu thành hạt đậu.

### Đạo cụ 3D (`pho.js`, từ 1.69.0)

Cảnh mẫu (`s32-dao-cu.js` ở cuối mục này, xe nhìn từ đuôi, đã xem khung và render):

| Hàm | Là gì | Ghi chú |
|---|---|---|
| `P.bangBanDo(scene, {x, z, ry, tieuDe})` | bảng trắng có tiêu đề đen và bản đồ đường xanh | mặt bảng quay về +z, muốn quay về máy đặt `ry` quanh `Math.PI`. Chữ trên bảng vẽ bằng canvas: đưa vào `on_screen` để kiểm chứng |
| `P.dongHo(parent, {x, y, z, ry, s})` rồi `dh.set(so, gio)` | đồng hồ số 3 chữ số xanh lá trên nền đen kèm đồng hồ kim | dùng ở taplô hay mặt đất; `set` chỉ vẽ lại khi giá trị đổi |
| `P.duoiXe(xe)` | tấm sọc đỏ trắng, bậc đứng, hai tay vịn, đèn hậu | gắn vào đuôi `xe.g` (dùng `xe.dai`) |
| `P.tayGap(xe)` rồi `tay.set(k)` | tay gắp thùng bên hông xe, `k` 0 đến 1: gắp ở lề đường, nâng, lật đổ vào miệng xe | `k` là hàm của thời gian nên tua lui đúng |
| `P.hopThu`, `P.hangRao`, `P.cotDen` | hộp thư, hàng rào trắng, cột đèn | |

Giới hạn: `tayGap` gắp bằng một thanh co giãn (chưa có khớp khuỷu), thùng đổ vào xe không rơi rác; bảng bản đồ có đường xanh sinh ngẫu nhiên theo `seed`, chưa vẽ theo tuyến thật; mặt xe sau đang tối vì thân xe nhận ít sáng khi nhìn ngược sáng.

### Đã chạy thử

Video mẫu 3 cảnh, 13,5 giây, khổ dọc, giọng Thanh Bình 1.08, lời tự viết (không lấy từ clip): người lái trong cabin máy đẩy vào và nét mặt đắc ý; xe chạy, máy bay theo từ phía trước trên cao, bộ đếm 097 lên 099, ô tô chắn đầu, dấu "!" và nét mặt cáu; người đứng cạnh ba thùng rác, máy vòng, số 1 2 3 bật theo lời, nét mặt buồn. `kiem_bo_cuc.py` ĐẠT cả 3 cảnh, `hyperframes check` 0 lỗi, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS). Render một lần đo, 4 nhân: cảnh có `K.tienCanh` khoảng 13 giây máy cho 1 giây video (59 giây cho 4,4 giây), cảnh không có khoảng 10 (37 giây cho 3,8 giây). Chưa ai nghe lại âm thanh. Video thử thứ hai 8 cảnh, 35,8 giây (hai xe cùng khung, ba người cùng khung, người đi bộ) cũng đạt `check_output.py --chuan-am`; render khoảng 9 đến 11 giây máy cho 1 giây video; sinh mã cảnh từ script và lấy mốc từ trong `moc-tu.json` (hồi đó `moc_tu.py --tim` chỉ trả lần xuất hiện đầu trong cả bài; từ 1.70.0 dùng `--canh <id>` và `"từ#2"`).

### Cảnh mẫu (gộp vào đây để zip skill không vượt 200 file)

Hai cảnh dưới là nội dung hai file `canh_src/<id>.js`; chép ra `PROJECT/canh_src/` rồi chạy `build_mau.py`.

Bốn nhân vật phụ đứng một hàng, ghim vào điểm 3D (`s31-dan-phu.js`):

```js
import * as P from "./pho.js";
P.pho(scene,{dai:40,seed:2});
const nv={};
const C=K.stage((C)=>{["tai-xe-moi","tai-xe-gia","nhan-vien-vang","ong-chu-ria"].forEach((id,i)=>{nv[id]=C.add(id,{x:200+i*230,y:1500,limbs:"que"});});
  C.at(0.3,()=>{nv["tai-xe-moi"].expr("smug");nv["tai-xe-gia"].expr("angry");nv["nhan-vien-vang"].expr("sad");nv["ong-chu-ria"].expr("happy");});});
const xs=[-1.8,-0.6,0.6,1.8];["tai-xe-moi","tai-xe-gia","nhan-vien-vang","ong-chu-ria"].forEach((id,i)=>K.ghim(()=>nv[id],[xs[i],0.12,2],{cao:1.75}));
S.run(DUR,(t)=>{camera.position.set(0,1.9,12.5-1.5*D.sm(t/DUR));camera.lookAt(0,1.1,2);C.render(t);K.ghimChay(t,camera);st.render();});
```

Xe nhìn từ đuôi có đủ đạo cụ (`s32-dao-cu.js`):

```js
import * as P from "./pho.js";
P.pho(scene,{dai:40,seed:2});
const bang=P.bangBanDo(scene,{x:-3.9,z:4,ry:Math.PI+0.25,tieuDe:"100 THÙNG"});
const xe=P.xeTai(scene,{x:0.9,z:0,ry:0});
P.duoiXe(xe);const tay=P.tayGap(xe,{});
const dh=P.dongHo(scene,{x:-1.7,y:0.6,z:-4.2,ry:Math.PI,s:1.5});dh.set(98,3);
P.hopThu(scene,-4.3,3,{ry:1.2});P.hangRao(scene,-4.9,-2,8);P.cotDen(scene,-3.9,-3,{ry:0});P.thungRac(scene,-4.2,1.2);
S.run(DUR,(t)=>{tay.set(Math.min(1,t/3.4));camera.position.set(3.4-1.0*D.sm(t/DUR),3.6,-17);camera.lookAt(-0.6,1.9,1.5);st.render();});
```
