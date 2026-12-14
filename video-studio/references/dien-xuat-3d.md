# Diễn xuất, tạo hình, hiệu ứng và góc máy cho truyện kể 3D

Rút từ 3 video TikTok khổ dọc do người dùng gửi ngày 2026-12-09 (kênh truyện "quy luật kỳ lạ" kiểu nhân vật khối game, 155 đến 160 giây, 88 đến 112 cú cắt, trung bình 1,4 đến 1,8 giây mỗi cảnh; đo bằng ffmpeg ngưỡng scene 0,25, là ước lượng). Bản phân tích đầy đủ ở tài liệu dự án `claude/phan-tich-dien-xuat-3d.md`. Chỉ lấy cách làm; không lấy nhân vật, bối cảnh, câu chữ hay kiểu nhân vật khối của clip. Dùng cho cảnh 3D của kiểu `dio` (`references/canh-3d-ba-kieu.md`), nhất là biến thể "quy luật kỳ lạ" của `profiles/ke-chuyen.md`.

## 1. Tạo hình nhân vật: nhìn bóng là biết ai

Clip mẫu dùng chung một khung người cho mọi vai; cái phân biệt vai nằm ở bốn lớp, theo thứ tự người xem nhận ra:

1. **Bóng đầu**: tóc dựng, mũ sừng, vương miện, mũ trùm. Mỗi vai chính một bóng đầu khác hẳn nhau, nhìn ở cảnh toàn vẫn nhận ra.
2. **Một món đồ riêng** luôn đi theo vai (dây chuyền vàng của nhân vật chính, cặp da của người cha, đồng hồ đeo tay phát sáng của kẻ truy đuổi). Món đồ này thường là vật chứng ở cú lật.
3. **Bảng màu theo phe**: người thường màu ấm, nhạt; phản diện đen đỏ, có một điểm phát sáng (kính che mặt đỏ, quả cầu lửa trên vai); vai quyền lực có kim loại vàng.
4. **Chất liệu là thân phận** khi luật của truyện dính tới cơ thể (đất sét, gốm sứ, thép đen, kim cương). Chất liệu thấy được bằng mắt nên luật cũng thấy được.

Áp vào skill (không đổi dàn đã khóa): diễn viên 3D của `world.js` giữ đúng màu `roster.ts`. `D.person` hiện không có tham số skin hay đạo cụ gắn người, và `references/casting.md` ghi nhân vật 3D chưa đổi skin được; nên khác biệt theo vai dựa vào chính dàn đã khóa (bóng đầu: búi tóc, nón, mũ, khẩu trang; màu áo), cộng đạo cụ đặt trong cảnh (vật đặt cạnh hoặc trên tay nhân vật bằng `D.mesh`) do casting chốt và ghi vào `casting.md`. Đổi chất liệu tạm thời trong truyện thì dùng `E.chatLieu` (mục 4), không sửa `WHO`. Khi casting cho truyện 3D, kiểm: hai vai có thoại đứng cạnh nhau ở cảnh toàn có phân biệt được bằng bóng đầu hoặc màu áo không; nếu không, chọn diễn viên khác trong dàn hoặc báo người dùng; muốn thêm mũ hay món đồ riêng gắn vào người thì phải cập nhật `world.js` qua repo.

**Dấu vết trên người là vật chứng.** Hai trong ba clip cài manh mối lên chính cơ thể nhân vật: bàn tay mẻ của người cha (giấu sau tạp dề), đôi tay đầy bụi vôi trắng (lộ ra dưới đèn đỏ khi kẻ đeo mặt nạ chìa tay, người xem nhận ra đó là cha). Cách làm: nhịp 2 hoặc 4 cho thấy dấu vết một lần ở cảnh trung; nhịp 6 cắt sang cảnh `chen-vat` hoặc `sat-mat` đúng dấu vết đó. Biên kịch ghi dấu vết vào `visual` của cả hai cảnh.

## 2. Diễn xuất: một hành động là ba cảnh

Clip mẫu ít khi cho nhân vật cử động liên tục lâu. Hành động quan trọng được kể bằng chuỗi 3 cảnh ngắn, mỗi cảnh một tư thế rõ:

| Cảnh | Cỡ | Nội dung | Ví dụ trong clip mẫu |
|---|---|---|---|
| Nguyên nhân | trung | người làm, tư thế dứt khoát | bị đẩy |
| Va chạm | cận, hơi nghiêng | thân người lệch, hiệu ứng điểm (sao va, bụi) | ngã chống tay xuống bậc đá |
| Hệ quả | `tu-tren` hoặc `chen-vat` | thứ còn lại sau hành động, giữ lâu hơn để đọc | nhấc tay lên, dấu tay in trên đá |

Quy tắc:
- **Tư thế rồi giữ**: động tác vào nhanh (0,2 đến 0,35 giây) rồi đứng yên trong tư thế đó; máy quay trôi nhẹ thay cho cử động người. Với `motion.js`: cue ngắn, theo sau là `dur` dài cho tư thế giữ, không xếp nhiều cue liên tiếp trong một cảnh 1,5 giây.
- **Mỗi cảnh một động tác chính** và một biểu cảm chính; biểu cảm đổi đúng lúc sự việc xảy ra (mắt mở to ngay khung bị đẩy).
- **Người nghe cũng diễn**: trong cảnh hai người, người không nói có biểu cảm phản ứng (nhếch mép, sợ), không đứng trơ.
- **Đám đông** đứng thành khối có hướng nhìn chung về một điểm; dùng ở cảnh toàn từ trên cao, không cần cử động từng người.
- **Ngã** (`fall`) đổ sang phải màn hình: đặt người ở nửa trái khung hoặc cho máy `can` theo người ngã.

## 3. Biểu cảm: mặt vẽ 2D trên đầu 3D (`mat3d.js`)

Mặt là nơi chở cảm xúc chính của clip mẫu: lông mày nghiêng mạnh, mắt đổi hình (tròn, híp, dẹt, to tròng nhỏ), nước mắt chảy thành dòng, mồ hôi, dấu giận. Mặt 3D cũ của `world.js` chỉ có mắt chấm và miệng nên mọi cảm xúc trông giống nhau; `mat3d.js` thay bằng mặt vẽ dán lên đầu, vẫn nhép miệng và chớp mắt theo `actor3d.js`.

```js
import * as A from "./actor3d.js";
import * as F from "./mat3d.js";
const an = D.person(scene, "be-an", { x: 0.5, z: 0, s: 1.3, ry: -0.5 });
const anD = A.actor(an, new A.Track({ seed: 2 }).fall(0.5, { dur: 1.6 }));
const anM = F.mat(an, [[0, "binh-thuong"], [0.45, "soc"], [1.0, "so"]]);   // [giây, biểu cảm]
S.run(DUR, (t) => { anD.update(t); anM.update(t); st.render(); });          // mat.update SAU actor.update
```

| Biểu cảm | Dùng khi |
|---|---|
| `binh-thuong`, `vui`, `cuoi-lon` | kể, hài, mừng |
| `soc`, `ngo-ngac` | vừa thấy điều bất ngờ (khung đầu của cú lật) |
| `so`, `lo`, `met` | bị dồn, chờ đợi; có giọt mồ hôi |
| `gian`, `quat` | phản diện ra lệnh, người bị chọc giận; có dấu giận |
| `buon`, `rom-rom`, `khoc`, `u-am` | mất mát, xin; `khoc` có dòng nước mắt |
| `khinh`, `nham-hiem` | phản diện, kẻ đắc thắng |
| `quyet-tam` | nhân vật chính ra tay ở nhịp 6 |
| `ngu`, `chet-lang` | ngủ, bất động (người hóa đá, vua kim cương) |

- Mỗi lần đổi biểu cảm mặt nảy nhẹ 0,16 giây (`{ dap: 0 }` để tắt), giúp đọc được ngay cả khi cảnh chỉ 1,5 giây.
- Nhân vật đeo khẩu trang (`anh-khoa`) chỉ vẽ mắt và lông mày.
- Mặt nhỏ trong cảnh toàn: biểu cảm vẫn vẽ nhưng khó đọc; cảnh cần đọc mặt dùng `can` hoặc `sat-mat`.
- Không dùng cho cái bóng (`shadowOf`).

## 4. Hiệu ứng (`hieu_ung.js`)

Clip mẫu dùng hiệu ứng như dấu chấm câu cho một từ trong lời: "đẩy ngã" có bụi, "càng cứng" có sao lóe trên nắm tay, "đứng im" là đá lơ lửng giữa trời, "sáng đỏ" là cả cảnh nhuộm đỏ. Mỗi hiệu ứng là hàm của thời gian, đặt `t0` đúng mốc từ đó (lấy từ `T` hoặc mốc từ của cảnh).

| Hàm | Hình | Dùng khi |
|---|---|---|
| `E.bui(scene, {x,y,z,t0,co,mau})` | bụi tung thành vành, bay lên, tan | ngã, vật rơi chạm đất, cửa sập |
| `E.saoVa(scene, {x,y,z,t0})` | sao trắng lóe 0,28 giây | va chạm, nắm tay, búa gõ, phát hiện |
| `E.lapLanh(scene, {x,y,z,r,t0,t1})` | sao nhỏ nhấp nháy luân phiên | vật quý, người vừa biến đổi, mắt long lanh |
| `E.denBao(st, {t0,t1,mau,nhip})` | đèn màu nhấp nháy, nắng tối đi, cả cảnh nhuộm màu | báo động, nguy hiểm, mốc giờ cuối |
| `E.mua(scene, {vung,cao,t0,t1})` | vệt mưa xiên rơi liên tục | bão, đêm buồn, lũ |
| `E.chatLieu(obj, ten, {t0,dur})` | người hay vật đổi chất liệu lan từ chân lên đầu | hóa đá, hóa kim cương, nhúng vàng; `ten`: `kim-cuong`, `da`, `vang`, `dat-set`, `su`, `thep-den`, `bang` |
| `E.dauIn(scene, {x,y,z,ry,co,t0,mau,hinh})` | dấu bàn tay (hoặc tròn) hiện dần trên mặt phẳng | vật chứng để lại trên đất, tường, cửa |
| `E.thoiGian([[a,b]])` | trả hàm `tt(t)` đứng yên từ a đến b | vật lơ lửng giữa trời khi luật dừng thời gian; dùng `tt(t)` thay `t` cho vật đó |

- Tối đa một hai hiệu ứng mỗi cảnh. Hiệu ứng không thay hình kể chuyện: vật chứng vẫn phải nằm giữa khung đủ lâu để đọc.
- `chatLieu` đổi vật liệu từng khối theo độ cao; mặt vẽ `mat3d` giữ nguyên nên người hóa đá vẫn có nét mặt (dùng `chet-lang`).
- `denBao` giảm nắng và đèn trời trong lúc chạy rồi trả lại; hai `denBao` trong một cảnh sẽ tranh nhau, chỉ dùng một.
- Chưa có: khói lửa, nước lũ cuộn, mảnh vỡ văng. Cần thì dựng riêng trong cảnh và ghi lại để đưa vào thư viện.

## 5. Góc máy (`may3d.js`)

Clip mẫu đổi cỡ khung ở gần như mọi cú cắt và máy không bao giờ đứng yên (trôi, đẩy vào, quét). Mỗi cảnh 3D gọi một dòng:

```js
import * as M from "./may3d.js";
S.run(DUR, (t) => { /* ... */ M.goc(camera, t, { kieu: "nhin-len", nhin: [0, 1.9, 0], dur: DUR, nghieng: 0.14, lia: true }); st.render(); });
```

| `kieu` | Dùng khi |
|---|---|
| `toan` | mở truyện, nơi chốn, đám đông, kết |
| `trung` | kể, hai người, nhịp nguyên nhân của chuỗi hành động |
| `can` | phản ứng, đổi biểu cảm |
| `sat-mat` | sốc, khóc, phản diện lộ mặt; tối đa 1,2 giây |
| `nhin-len` | phản diện, người quyền lực, nhân vật chính lúc thắng |
| `tu-tren` | vật chứng trên đất hay bàn, bản đồ, người nằm |
| `qua-vai` | đối đầu, hỏi và đáp (`tu: [x, z]` của người đứng gần máy) |
| `chen-vat` | dấu vết trên tay, màn hình, đồng hồ |

Tùy chọn: `san` (độ cao mặt đất, mặc định 0 là mặt trên của `D.land` đặt y -0,35; máy không xuống thấp hơn `san` + 0,15, nên `nhin-len` với điểm nhìn thấp vẫn ở trên đất, điểm nhìn nên khoảng 1,9 cho người `s` 1,3), `day` (độ đẩy vào suốt cảnh, mặc định 0,12), `huong` (xoay quanh điểm nhìn), `kc` (hệ số khoảng cách, khoảng cách mặc định tính cho người `s` khoảng 1,3), `nghieng` (0,12 đến 0,2 rad cho cảnh bất an), `lia: true` (0,22 giây đầu máy quét ngang vào khung, thay cho cắt thẳng khi đổi cảnh đột ngột), `rung: [[t0, dur, biên độ]]` (khi va chạm; biên độ 0,04 đến 0,08).

Quy tắc dựng:
- Hai cảnh liền nhau khác `kieu` (giống `references/ngon-ngu-hinh-canh-doi-thuong.md`). Biên kịch ghi `kieu` máy đầu dòng `visual` ("nhìn lên: ...").
- `nhin-len` và `nghieng` cho phản diện; `toan` từ trên cao cho đám đông; `chen-vat` cho mọi vật chứng.
- `lia` không quá 1 lần mỗi 5 cảnh, không dùng ở cảnh nói luật (người xem cần đọc).

## 6. Ánh sáng theo nhịp

| Nhịp | Ánh sáng clip mẫu | Làm với skill |
|---|---|---|
| Mở, luật, ví dụ hài | nắng trưa trời xanh, màu bão hòa | `D.stage` mặc định |
| Hồi tưởng, kể đời mình | chiều vàng | `st.sun.color`, trời ấm hơn |
| Bị truy đuổi, đêm | xanh lam tối, đèn đường vàng | `N.night(st)` |
| Nguy hiểm, mốc giờ cuối | đỏ nhấp nháy | `E.denBao` |
| Kết, sáng hôm sau | sáng, trong | trở lại `D.stage` mặc định |

Không đổi tông trong một cảnh trừ khi đó là sự kiện của cảnh (đèn báo bật).

## 7. Bảng kiểm khi dựng cảnh 3D cho truyện

1. Mỗi vai chính phân biệt được bằng bóng đầu hoặc màu ở cảnh toàn.
2. Hành động then chốt có đủ ba cảnh nguyên nhân, va chạm, hệ quả.
3. Cảnh có cảm xúc có biểu cảm `mat3d` đổi đúng mốc từ; người nghe có phản ứng.
4. Dấu vết hay vật chứng của cú lật có cảnh `chen-vat` hoặc `tu-tren` ở cả lúc cài và lúc trả.
5. Hai cảnh liền nhau khác cỡ máy; máy không đứng yên.
6. Hiệu ứng trùng mốc từ, tối đa hai mỗi cảnh.
7. Tông sáng khớp nhịp ở mục 6.

## Số đo

Thử ngày 2026-12-09 trên workspace 2 nhân: 4 cảnh mẫu (bị đẩy ngã có bụi và sao va, dấu tay từ trên xuống, phản diện nhìn lên có đèn báo và máy nghiêng, người hóa kim cương có mưa và lấp lánh), khổ dọc, `build_mau.py`, `hyperframes lint` 0 lỗi, `dung_tung_canh.py render`, `ghep_tung_canh.py`, `chuan_am.sh`, `check_output.py --chuan-am` ĐẠT (video 9,9 giây). Render từng cảnh khoảng 10 đến 20 giây máy cho mỗi giây video (cảnh 1,7 đến 2,4 giây mất 20 đến 47 giây), cùng mức với cảnh 3D cũ; mặt vẽ chỉ vẽ lại khi trạng thái đổi nên không làm chậm thêm thấy rõ. Ba cảnh mẫu `s22` đến `s24` nằm trong `assets/diorama3d/vi-du/canh-mau.md`. Chưa dùng trong video thật; chưa đo trên cảnh nhiều nhân vật.

## Ghi công

Mặt vẽ, hiệu ứng và góc máy do studio tự viết bằng code; Three.js (MIT).
