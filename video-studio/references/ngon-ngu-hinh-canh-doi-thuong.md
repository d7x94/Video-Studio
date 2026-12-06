# Ngôn ngữ hình cho truyện đời thường có vật chứng

Dùng cho biến thể "hiểu lầm rồi lật" của hồ sơ `ke-chuyen` và mọi truyện ngắn dựng bằng nhân vật (chibi hoặc line-art) mà cú lật dựa vào một thứ đọc được trên hình. Rút từ một video TikTok khổ dọc do người dùng gửi (2026-12-06; số đo ffmpeg, là ước lượng; bản phân tích đầy đủ ở tài liệu dự án `claude/phan-tich-mau-hieu-lam.md`). Chỉ lấy cách làm, không lấy nhân vật, bối cảnh, biển hiệu hay câu chữ của clip.

## Nhịp cắt

Clip mẫu 158,7 giây có 75 cú cắt: trung bình 2,1 giây, trung vị 1,8 giây; khoảng một nửa số cảnh dưới 2 giây, vài cảnh 5 đến 9 giây ở chỗ cần nhìn lâu (cảnh toàn, cảnh đọc giấy). Đây cùng nhịp với ngoại lệ của biến thể "quy luật kỳ lạ" (đổi hình 1,6 đến 2 giây một lần), không phải nhịp 3 đến 4 cú cắt mỗi 30 giây của mục "Nhịp hình".

- Mỗi cú cắt ứng với một câu hoặc cụm 3 đến 8 tiếng của người kể; cảnh dài chỉ dành cho khoảnh khắc người xem cần đọc (bảng, phiếu) hoặc cần cảm (cận mặt sau câu nặng).
- Hai cảnh liền nhau đổi cỡ khung (toàn, trung, cận, từ trên xuống), không giữ cùng cỡ.

## Vốn cỡ cảnh

| Cỡ cảnh | Dùng khi | Làm với skill hiện có |
|---|---|---|
| Toàn, góc thấp hoặc nhìn lên tòa nhà | mở truyện, giới thiệu nơi chốn, đi xa | nền khuôn cảnh, máy quay `cam` đẩy chậm |
| Trung, một hai nhân vật | nói chuyện, phản ứng | khuôn cảnh, nhân vật `que` hoặc `chibi` |
| Cận mặt chiếm gần hết khung | cảm xúc mạnh: giận, sững, mừng | `scale` lớn, đổi `expr`, `cam` zoom đến mặt; nhớ mặt không nằm dưới y 1450 ở khổ dọc |
| Cận vật | chân và gậy gõ sàn, hộp hàng | vẽ riêng trong `C.front` hoặc khối bối cảnh của cảnh đó |
| Nhìn từ trên xuống mặt bàn | đọc giấy tờ, sổ sách | cảnh chỉ có vật (không nhân vật), giấy vẽ nghiêng vài độ |
| Cảnh chèn điện thoại, giấy | lời nói hoặc cú lật dựa trên chữ hiện trên vật | xem mục "Vật chứng" |
| Hai người trong khung, một mờ | một người nghe, người kia nói | nhân vật phía sau nhỏ hơn và mờ dần, hoặc đặt nhân vật ở hai mép |

Clip mẫu còn quay nhân vật góc 3/4, nghiêng, cúi và có độ mờ ngoài tiêu cự thật trong không gian 3D. Kiểu chibi của skill nhìn chính diện, quay bằng lật gương, và có thể giả 3/4 bằng `c.look(yaw, giây)` (ép mặt và thân, không phải xoay 3D thật) nên đừng viết kịch bản đòi nhân vật quay lưng, cúi nhặt, đi vòng quanh vật; thay bằng cắt sang cỡ cảnh khác. Độ mờ làm bằng ảnh nền mờ sẵn (mục "Nền" của `references/nhan-vat-chibi.md`), không dùng `filter: blur` lúc render.

## Vật chứng

Cú lật phải xem được. Cách làm:

1. **Cài trước**: ở nhịp 2 cho vật chứng hiện thoáng (1 đến 2 giây) đúng chỗ nó sẽ trở lại: màn hình điện thoại có dòng chữ, hộp hàng có tên người nhận, tờ giấy trên tường. Người xem chưa hiểu, nhưng nhớ hình.
2. **Trả lại ở nhịp lật** bằng cảnh chỉ có vật, nằm giữa khung, chữ đủ lớn để đọc trong 1,5 đến 2 giây. Người kể đọc cụm then chốt ngay lúc nó hiện; phụ đề không lặp nguyên chữ trên giấy.
3. **Chỉ ra điều cần thấy** bằng nét, không bằng lời: gạch chân đỏ chạy ra dưới cụm, khoanh đỏ quanh một chữ, khung vàng quét qua chồng phiếu rồi hiện một con số có đơn vị. Mỗi vật chứng nhấn tối đa 2 chỗ.
4. **Một con số đời thường** đi kèm (số tiền, số lần, so với một khoản quen thuộc như lương hưu, tiền cơm), số gốc ghi vào `claims` nếu là số đời thực.

Làm với thư viện hiện có: `K.bien` cho bảng, `K.titBao` cho tờ giấy, `K.hien` để hiện, `K.demSo` cho con số chạy (cách dùng ở mục "Chữ trong bối cảnh" của `agents/dung-canh.md`). Nét đỏ vẽ tay: `K.khoanh(cha, {x, y, rong, cao})` (vòng khoanh, đầu và cuối không khớp nhau), `K.gachChan(cha, {x, y, rong, hai})` (gạch chân hơi nghiêng, `hai: true` thêm nét thứ hai), rồi `K.ve(tl, nét, t, giây)` cho nét chạy dần từ đầu (từ 1.37.0; xem mục "Chữ trong bối cảnh" của `agents/dung-canh.md`). Tọa độ nét do agent dựng cảnh đặt đúng chỗ chữ trên vật chứng; kiểm bằng ảnh chụp khung hình. Khung quét có số (từ 1.39.0): `K.khungQuet(cha, {x, y, rong, cao, so, donVi, tienTo})` rồi `K.quet(tl, khung, t)`: bốn góc vàng khép vào, thẻ hiện ra và số chạy từ 0 (hoặc `the: "chữ cố định"`). Chữ trên vật chứng viết tiếng Việt có dấu và phải đúng với `visual`.

Cảnh chèn điện thoại (màn hình có chữ giữa khung, đặt trong vòng sáng, nền tối vignette) dùng cho tin nhắn, cuộc gọi, màn hình chặn số: `K.tayHop(cha, {vat: "dien-thoai", kieu: "phim" | "cam-ung", dong, nhan, nen: true})`, một cảnh một màn hình, chữ đủ lớn để đọc trên điện thoại (kiểm bằng ảnh chụp khung hình).

Tay hộp cầm vật từ góc người cầm (như clip mẫu): `K.tayHop` vẽ hai cánh tay tay áo đậm, hai bàn tay hình hộp, vật ở giữa (điện thoại hoặc hộp hàng `vat: "hop-hang"` có nhãn). `K.len` cho hai tay trượt lên từ đáy khung, `K.bam` cho ngón cái bấm (vật nhún, màn hình nháy). `K.lac(tl, dt, t, { bienDo, nhip, thoiGian })` cho tay run nhẹ (cánh tay xoay quanh cổ tay, bàn tay trượt theo), `K.nang(tl, dt, t, { dy, thoiGian, ha })` nâng vật lên sát mắt người xem (cánh tay dựng thẳng và dài ra, `ha` là số giây giữ rồi hạ xuống), `K.bam` có thêm bàn tay phải nhún theo ngón bấm; đừng chồng `nang` và `bam` cùng lúc vì cùng tween bàn tay. Hai tay là khối HTML phẳng viền đen (cánh tay chỉ xoay và co giãn, không có khuỷu), không phải nhân vật: không đặt `skin` hay tính cách, màu tay áo (`ao`) và tay (`da`) đổi được để hợp người đang cầm.

## Tông màu theo nhịp truyện

Đổi tông ánh sáng khi đổi nhịp cảm xúc, không đổi trong một cảnh (xem "Không bật tắt trong một khung" ở `references/phu-de-tieng-dong-bo-cuc.md`):

| Nhịp | Tông | Làm với skill hiện có |
|---|---|---|
| Cô đơn, chờ đợi | be ấm, góc tối | `C.shade` nhẹ, nền ấm |
| Sự thật, công việc | sáng, trung tính lạnh | bỏ `C.shade`, nền sáng |
| Hồi tưởng | vàng nâu úa, viền tối | `C.shade` màu nâu, ghi rõ "hồi tưởng" ở `visual` |
| Hòa giải | tím xanh dịu, cuối cùng vàng cam | đổi nền sang ảnh chiều tà do người dùng cung cấp hoặc nền vẽ đổi màu dần trong 0,5 giây |
| Nhìn vào một vật | nền tối, vòng sáng quanh vật | lớp tối sau vật, vòng tròn mờ dần |

## Hiệu ứng hoạt hình nên có

- Sao nổ vàng cộng ba nét rung khi gậy hoặc vật nặng chạm sàn, kéo dài khoảng 0,2 giây: `K.saoNo(cha, {x, y, co})` rồi `K.no(tl, sao, t)` (bung ra 0,07 giây, giữ 0,2 giây mặc định, mờ đi), không kèm tiếng động nếu hồ sơ tắt `sfx`.
- Giọt mồ hôi, dấu bay ra từ miệng khi lo, thở dài: nhỏ, gắn vào đầu nhân vật.
- Không dùng nhiều hơn một hiệu ứng mỗi cảnh.

## Âm thanh

Clip mẫu không có nhạc nền và không có tiếng động riêng: chỉ một giọng kể đều, tốc độ khoảng 3,3 tiếng mỗi giây tính cả nghỉ, nên cảm xúc nằm ở lời và hình. Với biến thể "hiểu lầm rồi lật", mặc định tắt nhạc và `sfx`. Nghe bản nháp thấy lặng quá thì mới bật nhạc rất nhỏ cho đoạn hòa giải (không phải cả video). Tiếng ngắn ở cuối clip mẫu là của thẻ logo nền tảng, không học theo.

## Phụ đề

Cụm 1 đến 3 từ, một dòng, trắng đậm, viền đen mảnh và bóng mềm, ở khoảng 70% chiều cao, không đổi màu từng từ, không tô từ khóa: dùng `inject.py --cum-ngan` (`--cum-y` 0,70 đến 0,74), bỏ `tu_khoa` của biến thể này. Chữ trên vật chứng là chữ trong cảnh, không phải phụ đề. Chạy lại `kiem_bo_cuc.py` sau khi đổi vị trí phụ đề.

## Không học theo

Thẻ cuối nền tối có logo và ô tìm kiếm của tác giả, dấu nước nền tảng, biển hiệu và tên tài khoản của tác giả trong cảnh, nhân vật và tiền đề của clip.
