# Hoạt hình người que 2D sống trong thế giới 3D (kể chuyện liền mạch, máy bay liên tục)

Rút từ một clip TikTok người dùng gửi qua Google Drive ngày 2026-12-10: truyện hư cấu về một cuộc đua giữa hai đội xe chở rác, 78,7 giây, khổ dọc 576x1024, 30 khung/giây (3 giây cuối là đoạn kết của TikTok). Chỉ học cách làm; không dùng nhân vật, tình tiết, câu chữ, tên kênh hay logo của clip. Số đo bằng `phan_tich_clip.py --may`, `ffmpeg` (`scdet`, `ebur128`, `silencedetect`, phổ) và sai khác ảnh xám từng khung; nhận xét hình là xem lưới khung 1 và 4 khung/giây.

## Phân tích clip

### Nhịp hình và máy quay

- 16 lần nhảy hình rõ trong 75,5 giây (khoảng 2 lần mỗi 10 giây; `phan_tich_clip.py` ở ngưỡng 0,2 chỉ bắt 12 cảnh, cảnh dài nhất 27,8 giây). Giữa các lần nhảy, máy **gần như không lúc nào đứng**: 67% số khung có sai khác ảnh xám trung bình trên 2 (thang 0 đến 255), trung vị 5,4. Bố cục đổi khoảng 1 đến 2 giây một lần nhờ máy bay liền: từ cận mặt người lái trong cabin lùi ra toàn cảnh bãi xe, bay lên nhìn từ trên xuống con phố, đuổi theo xe từ phía sau, hạ thấp nhìn ngược lên đuôi xe.
- Loại máy (`--may`, ước lượng): lia ngang 4, lia dọc 3 (phần lớn là bay dọc con đường, công cụ không tách được phối cảnh), đẩy vào 3, kéo lùi 1, đứng 1.
- Góc máy hay dùng: chính diện đầu xe thấy người lái sau kính; trên cao chéo 45 độ nhìn cả xe và con phố; từ trên thẳng xuống lúc đổ thùng; ngang tầm người ở bãi xe; bay thấp dọc con đường đông xe lúc tan tầm.

### Tạo hình nhân vật

- Người que 2D vẽ phẳng, viền đen dày, đặt trong thế giới 3D có ánh sáng, bóng đổ, sương xa. Đầu to hình hạt đậu hay hình bát màu trắng ngà, không mũi rõ, mắt to có chấm sáng, lông mày dày là chỗ diễn chính; thân là một khối (áo khoác, áo phản quang) gắn thẳng dưới đầu; tay chân là nét que, bàn tay bàn chân là chấm tròn.
- Vai phân biệt bằng **trang phục và một nét riêng**: người mới tóc xoăn, áo phản quang cam; đội cũ áo khoác xanh lá, mũ lưỡi trai xanh, ông trưởng nhóm có ria trắng; đội phụ áo phản quang vàng chanh. Ở cảnh toàn vẫn nhận ra ai là ai nhờ màu áo.
- Nhân vật được đặt **trong** vật 3D: ngồi trong cabin sau vô lăng và tấm taplô (vật 3D che phần dưới người), đứng trên bậc sau đuôi xe khi xe chạy, đứng trên vỉa hè cạnh thùng rác. Cỡ người đổi đúng theo khoảng cách tới máy.

### Biểu cảm và chuyển động nhân vật

- Biểu cảm đổi theo từng nhịp lời: lim dim nửa mí, liếc sang một bên, nhếch mép (đắc ý, tính kế); nhắm mắt cười cong (cười phá); mắt tròn miệng chữ O (ngơ ngác); lông mày chau xuống giữa (cáu); mắt sụp, mép trễ (thua cuộc, thở dài).
- Chuyển động kiểu cắt giấy: thân gần như đứng yên, đầu nhún, chớp mắt, miệng mở theo lời, tay đổi tư thế (chỉ, giơ, ôm vật). Ai cử động thì máy đã bay tới gần người đó; người ở xa đứng yên.

### Hiệu ứng và chữ trong cảnh

- Số vàng viền tối bật lên đếm theo lời ("một, hai, ba" hiện 1, 2, 3 cạnh từng người); bộ đếm tiến độ ba chữ số trên nóc xe (097, 098, 099, 100) nhảy một nấc mỗi lần đổ xong thùng; nhãn chữ hoa vàng kiểu "3 MORE" bám theo xe.
- Dấu "?" vàng và "!" đỏ bật lên trên đầu nhân vật lúc bối rối, lúc giật mình.
- Đạo cụ kể luật thi: bảng trắng có bản đồ tuyến và chữ "100 BINS", đồng hồ điện tử kèm đồng hồ kim đặt trên taplô (mốc 3 giờ chiều là lúc căng thẳng).
- Không có khung tiêu đề, không có hiệu ứng chuyển cảnh kiểu lật trang: chỉ máy bay và nhảy hình.

### Bối cảnh

- Một khu phố ngoại ô duy nhất xuyên suốt: bãi xe của đội (tường tôn xanh, biển an toàn, cửa cuốn), con đường hai làn có vạch vàng đôi, vỉa hè, dãy nhà mái dốc, cây tán tròn, ô tô đỗ hai bên, thùng rác có bánh trước mỗi nhà. Xe là nhân vật thứ hai: xe trắng cũ có tay máy cam (người mới), xe xanh to (đội cũ).
- Ánh sáng ban ngày, trời xanh mây trắng, màu tươi, sương nhẹ ở xa; giờ tan tầm thì đường đông xe.

### Phụ đề

- Cụm 1 đến 3 tiếng, một dòng, chữ trắng đậm viền tối mảnh và bóng mềm, không nền, không tô màu từng từ, giữa khung, chân chữ ở khoảng 75 đến 76% chiều cao. Cụm đổi khoảng 2 lần mỗi giây, cắt cứng sang cụm sau. Skill đã có đúng kiểu này: `inject.py --cum-ngan` (mặc định `--cum-y 0.74`).

### Âm thanh

- Một giọng kể ngôi thứ ba đọc gần như liền mạch suốt clip (có tiếng 95% thời lượng, chỉ 4 khoảng lặng trên 0,3 giây). Phổ tiếng nói tắt khoảng trên 11 kHz, mức rất đều (dải âm lượng 1,7 LU), có thể là giọng tổng hợp; chưa ai nghe bằng tai.
- **Không nhạc nền**: các khoảng lặng xuống -50 đến -64 dB (`phan_tich_clip.py` đoán "có thể có nhạc nền" vì tiếng gần như liên tục; đo khoảng lặng thì không phải). Tiếng động là những khối tiếng rộng dải dài khoảng 1 giây (động cơ, xì thủy lực, vút) đặt đúng hành động.
- Âm lượng tích hợp -28,3 LUFS, đỉnh thật -5,7 dBTP: quá nhỏ so với TikTok. Studio vẫn chuẩn hóa về -14 LUFS (`chuan_am.sh`).

### Cấu trúc truyện

Mở bằng nhân vật và nét tính cách (người mới tự tin) → luật chơi có số và có cái giá (mỗi xe 100 thùng, thua thì nghỉ việc) dựng thành đạo cụ trên hình → tiến độ chạy số trên hình, hai bên giành nhau → trở ngại ở sát đích (ô tô đỗ chắn, còn thiếu 3 thùng) → cú lật cuối (xe đối thủ hỏng, cả đội phải ở lại dọn) → khung kết ba nhân vật đi bộ về. Mỗi câu lời có một hành động hay một con số đi kèm trên hình.

## Cách làm bằng skill (kiểu `dio`, cảnh `kieu: "chibi"` trên nền 3D)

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

## Đạo cụ 3D (`pho.js`, từ 1.68.0)

Cảnh mẫu `assets/diorama3d/vi-du/s32-dao-cu.js` (xe nhìn từ đuôi, đã xem khung và render):

| Hàm | Là gì | Ghi chú |
|---|---|---|
| `P.bangBanDo(scene, {x, z, ry, tieuDe})` | bảng trắng có tiêu đề đen và bản đồ đường xanh | mặt bảng quay về +z, muốn quay về máy đặt `ry` quanh `Math.PI`. Chữ trên bảng vẽ bằng canvas: đưa vào `on_screen` để kiểm chứng |
| `P.dongHo(parent, {x, y, z, ry, s})` rồi `dh.set(so, gio)` | đồng hồ số 3 chữ số xanh lá trên nền đen kèm đồng hồ kim | dùng ở taplô hay mặt đất; `set` chỉ vẽ lại khi giá trị đổi |
| `P.duoiXe(xe)` | tấm sọc đỏ trắng, bậc đứng, hai tay vịn, đèn hậu | gắn vào đuôi `xe.g` (dùng `xe.dai`) |
| `P.tayGap(xe)` rồi `tay.set(k)` | tay gắp thùng bên hông xe, `k` 0 đến 1: gắp ở lề đường, nâng, lật đổ vào miệng xe | `k` là hàm của thời gian nên tua lui đúng |
| `P.hopThu`, `P.hangRao`, `P.cotDen` | hộp thư, hàng rào trắng, cột đèn | |

Giới hạn: `tayGap` gắp bằng một thanh co giãn (chưa có khớp khuỷu), thùng đổ vào xe không rơi rác; bảng bản đồ có đường xanh sinh ngẫu nhiên theo `seed`, chưa vẽ theo tuyến thật; mặt xe sau đang tối vì thân xe nhận ít sáng khi nhìn ngược sáng.

## Đã chạy thử

Video mẫu 3 cảnh, 13,5 giây, khổ dọc, giọng Thanh Bình 1.08, lời tự viết (không lấy từ clip): người lái trong cabin máy đẩy vào và nét mặt đắc ý; xe chạy, máy bay theo từ phía trước trên cao, bộ đếm 097 lên 099, ô tô chắn đầu, dấu "!" và nét mặt cáu; người đứng cạnh ba thùng rác, máy vòng, số 1 2 3 bật theo lời, nét mặt buồn. `kiem_bo_cuc.py` ĐẠT cả 3 cảnh, `hyperframes check` 0 lỗi, `check_output.py --chuan-am` ĐẠT (-14,0 LUFS). Render một lần đo, 4 nhân: cảnh có `K.tienCanh` khoảng 13 giây máy cho 1 giây video (59 giây cho 4,4 giây), cảnh không có khoảng 10 (37 giây cho 3,8 giây). Chưa ai nghe lại âm thanh. Video thử thứ hai 8 cảnh, 35,8 giây (hai xe cùng khung, ba người cùng khung, người đi bộ) cũng đạt `check_output.py --chuan-am`; render khoảng 9 đến 11 giây máy cho 1 giây video; sinh mã cảnh từ script và lấy mốc từ trong `moc-tu.json` (không dùng `moc_tu.py --tim` cho từ lặp lại ở nhiều cảnh vì nó chỉ trả lần xuất hiện đầu).
