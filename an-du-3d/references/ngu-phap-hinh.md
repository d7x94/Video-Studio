# Ngữ pháp hình và cách viết canh.py

`canh.py` là các hàm cảnh. Đọc `vi-du/bao-gao/canh.py` trước; bảng API in bằng `chay.py DU_AN api`, không cần đọc mã thư viện.

```python
from kit import *
SACK = Sack()                      # nhân vật chính, dùng lại mọi cảnh

@shot('Không ai')                  # cảnh bắt đầu ngay trước tiếng này (hoặc số giây)
def s04(t, g, F):                  # t: giây trong cảnh, g: giây cả video, F: khung cần điền
    kit(F, g)                      # bếp, ánh sáng, bóng cửa sổ
    SACK.draw(F, x=0, z=-.1, arms=pose(t, [(0, 'hips'), (.5, 'panic')]), sq=spring(t - .5, 3, 5) * .1)
    puff(F, t, .5, (0, .02, .2))   # bụi mềm đúng lúc chạm
    cam_move(F, t, [(0, (.3, 1.4, 4.4)), (.4, (.2, 1.1, 3.5), 'ra'), (2, (.1, 1.05, 3.2))], [(0, (0, .7, 0))], fov=40, ap=.008, focus=(0, .7, .3))
    F.shadow = (0, .6, 0, 2.8)
```
Hàm cảnh phải **chỉ phụ thuộc t và g**: không cộng dồn, không số ngẫu nhiên không hạt giống (dùng `rng(seed)`). Tên hàm là mã cảnh khi ép dựng lại.

## Công cụ
- Thời gian: `moc('cụm từ', lần)` là giây của tiếng trong lời; trong cảnh dùng hiệu `moc('b') - moc('a')` để cú chạm trùng tiếng khóa.
- `key(t, [(giây, giá trị, kiểu)])` kiểu `'ra'`, `'vao'`, `'qua'` (vượt đích rồi về); `sm(a, b, x)`; `spring(t - c, tần số, độ tắt)`; `lerp`, `clip`.
- `key` giảm tốc về 0 ở mỗi mốc nên máy quay khựng lại rồi mới đi tiếp. Đường máy từ ba mốc trở lên muốn trôi liền thì `cam_move(..., muot=True)`, hoặc `key_muot(t, ks)` cho vật; không vượt quá giá trị của mốc nào và bỏ qua kiểu `'ra'`, `'em'`.
- Kiểu thêm cho `key`: `'nay'` (rơi rồi nảy ba lần, chạm lần đầu ở 36% quãng thời gian: đặt tiếng động ở đó), `'dan'` (dây thun rung quanh đích).
- Rung máy khi va chạm: `cam_move(..., cham=[(giây, mạnh)])`, mạnh từ 0 đến 1 (0,5 là khóa bập, 0,8 là cửa tủ đóng sầm), tự tắt trong nửa giây. Dùng thay cho `shake=` viết tay bằng `math.exp`.
- Ma trận: `T, Sc, Rx, Ry, Rz, M(...)`. Vật mới: `rbox, lathe, tube, ellipsoid, surf, heightfield, merge`, chất liệu `mat(tên, ...)`, rồi `F.add(mesh, 'tên', M(...))`.
- Ánh sáng bếp `LIGHT['sang'|'vang'|'toi'|'xien']` (`xien`: nắng xiên từ cửa sổ sau nhà, xem mục "Sương, vệt nắng, bóng đèn"); ruộng `paddy(F, g, 'sang'|'bao'|...)` theo khóa trong `PADDY`.
- Đèn điểm `F.pts`, bóng tiếp đất `F.occ`, vùng bóng `F.shadow`.
- Lia nhòe qua điểm cắt: `lia(F, t, g, ra=.2, vao=0)` cuối cảnh trước, `lia(F, t, g, ra=0, vao=.25)` đầu cảnh sau, cùng `huong`; gọi sau `cam_move`. Dùng khi đổi bối cảnh hoặc đổi hồi, không dùng ở mọi điểm cắt (clip mẫu hai: khoảng năm lần trong 215 giây).

## Vật có sẵn
`Sack().draw(...)` (dáng trong `ARM`: hips, panic, proud, limp, shrug, think, pointL, pointR, offerL, offerR, cheer, shield, hug, push, scoop, fling, wave); `weevil_at`, `walker` (mọt); `can` (lon gạo), `flying_grains`; `money_stack`, `cabinet` (tủ di chuyển trong cảnh: `static=False`); `board(F, m, khóa, [dòng], rộng, cao)` biển chữ (`khóa` khác nhau cho mỗi nội dung); `kitchen`, `paddy`, `rain`, `palm`, `treeline`, `bamboo`.

Hạt mềm: `flames` (lửa), `puff` (bụi khi chạm), `motes` (hạt sáng trong nắng), `mist` (sương xa), `F.soft(vị trí, bán kính, màu, a, add, noise, seed)` cho khói, tia lửa. `burst` cho mảnh cứng văng, `splash_rings` cho nước.

## Nhịp
1. Cảnh nào cũng có một hành động chính trong 0,4 giây đầu, rồi một phản ứng của nhân vật.
2. Rơi, chạm, bẹp, nảy, bụi, rung máy, tiếng động: cùng một giây.
3. Đổi dáng nhanh, giữ dáng lâu. Không trượt đều.
4. Máy lao vào 0,3 đến 0,5 giây rồi trôi rất chậm.
5. Cảnh 1,2 đến 3,2 giây. Hành động lớn nhất dành cho câu mở, cú lật, cao trào.

## Đa dạng hình (lỗi hay gặp nhất)
- Hai cảnh liền nhau phải khác ít nhất hai trong ba: cỡ cảnh, góc máy, ánh sáng hoặc bối cảnh.
- Nhân vật không quay mặt trước mãi: xen 3/4, nghiêng, quay lưng (`yaw`), nhìn từ trên, sát đất.
- Phản diện có hành động riêng (rình, khiêng, trêu), không chỉ đi ngang.
- Ít nhất một góc nhìn lạ mỗi 20 giây: trong tủ nhìn ra, ngang tầm con mọt, nhìn thẳng từ trên.

## Chuyển động nhân vật (`dong_tac.py`)
`from dong_tac import *` sau `from kit import *`. Mọi hàm chỉ phụ thuộc giây t, không nhớ trạng thái.

- **Đi, chân bám đất:** `d = di(t, duong, SAI['bao'], s)`, với `duong(t)` trả `(x, z)`; rồi `B.draw(F, x=d.x, z=d.z, yaw=d.yaw, walk=d.walk, lean=(0, d.nga))`. Hạt cà phê, gối, lá gan truyền `step=d.walk` (hạt và gối thêm `pose='walk'`), đèn lồng truyền `walk=d.walk`; mũ bảo hiểm tính bằng radian: `walk=d.walk * PI, run=d.walk.k`. `SAI` có sẵn cho `bao`, `hat`, `goi`, `gan`, `den`, `mu`; `s` là tỷ lệ nhân vật. Bước tự ngắn lại khi đi chậm và chụm chân khi dừng; `d.nga` nghiêng theo quán tính lúc bắt đầu và lúc dừng. Dùng `key(..., 'em')` cho `duong` để vào, ra êm.
- **Nhảy:** `y, sq = nhay(t, t0, cao=.5)`: nén xuống trước khi nhảy, vươn dài khi bay, bẹp khi chạm đất rồi nảy tắt dần. Đưa thẳng vào `y` và `sq`. Chạm đất ở `t0 + bay` (mặc định 0,45 giây): đặt tiếng động ở đó.
- **Đưa vật, đổi dáng:** `dich(t, t0, t1, a, b)`: lùi lấy đà, vượt đích rồi về. Số hoặc vectơ.
- **Quán tính:** `theo(t, f, hz, tat)` là vật nối lò xo vào `f(t)`; độ lắc là `theo(t, f) - f(t)`. Dùng cho vật cầm tay, đầu lắc. Dây, tua, râu nhiều khớp thì dùng `day` ở mục dưới.
- Con mọt: `walker` tự tính bước cho chân không trượt.

## Dây, tay chạm vật, hạt, ảnh dán (`vat_ly.py`)
`from vat_ly import *` sau `from kit import *`. Mẫu ở `s06`, `s08`, `s31` của `vi-du/bao-gao`. Không dùng tham số mới thì nhân vật vẽ như cũ.

- **Tay chạm đúng chỗ:** `tay=(bên -x, bên +x)` cho `Sack.draw`, `lantern`, `mu`. Mỗi bên là `None` (giữ dáng `arms`), `(x, y, z)` trong thế giới, hoặc `(x, y, z, k)` với `k` từ 0 đến 1 để đưa tay từ dáng đang có tới điểm: `tay=(None, (.6, .44, -.13, sm(.5, .8, t)))`. Khuỷu tự gập, tay không dài ra; quá tầm thì tay duỗi thẳng về phía đó mà không chạm. Tầm với tính từ vai (nhân tỷ lệ nhân vật): bao gạo 0,68, đèn 0,66, mũ 0,32. Điểm sát vai thì tay gập đôi, nhìn xấu: chọn điểm cách vai từ nửa tầm trở lên. Nhân vật tự dựng: `khuyu, ban = khop(vai, đích, l1, l2, hướng_khuỷu)`.
- **Dây, tua vung theo thân:** gom các tham số chuyển động của thân vào một hàm theo giây cảnh rồi truyền cả hai chỗ:
  ```python
  than = lambda u: dict(x=key(u, [(0, -.6), (.5, .3, 'em')]), y=nhay(u, .1)[0], sq=nhay(u, .1)[1])
  SACK.draw(F, **than(t), lac=(t, than))      # hai đuôi dây buộc cổ; lantern(..., lac=(t, than)) là tua đèn, thêm được hop
  ```
  Con mọt: `walker(..., rau=True)` cho râu vung, chỉ bật cho con ở gần máy.
- **Dây bất kỳ:** `P = day(t, f, dai=.4)` với `f(s)` là điểm treo theo giây; `ve_day(F, P, .01, 'twine')`. Râu, que mềm: `f(s)` trả cả dáng nghỉ `(n + 1, 3)`, kèm `hz=3..6, nang=0`. `vat=` là vật cản dây không xuyên qua: `('cau', tâm, r)`, `('nang', đầu, cuối, r)`, `('hop', góc nhỏ, góc lớn)`, `('san', y)`.
- **Hạt cứng rơi, nảy:** `hat(F, t, t0, c, n, v=(0, 2.4, .5), toa=1., mesh=GRAIN_LO, mat_='rice', co=.9, song=3, r=.02, vat=[('hop', (-.5, .5, .2), (.5, .56, .8)), ('san', 0)])`. Hạt không va vào nhau nên không chất thành đống: đống gạo vẫn dùng `HEAPS`. `co` là tỷ lệ của `mesh`, `r` là bán kính va chạm.
- **Khói, hơi, bụi cuộn:** cùng hàm `hat`, thêm `mau='#c9c4bc', nang=-.7, can=3, xoay=.9, keo=1.6, co=.08, no=2.6`. `xoay` là sức gió xoáy; `can` thấp thì hạt không theo gió.
- **Ảnh dán:** `F.dan(M(T(tâm), Ry(..), Sc(rộng, cao, sâu)), 'khóa', ảnh_PIL_RGBA)` chiếu ảnh lên mọi bề mặt trong hộp: vết bẩn, vết nứt, con dấu trên mặt cong. Mặt nhìn về +z của ma trận mới nhận. Ảnh dán lên mọi thứ nằm trong hộp, kể cả tay đi ngang: để hộp nông, hoặc thêm `nhandan=False` cho vật không nhận. Tối đa 16. Không hiện trong hình phản chiếu trên vật bóng khi dò tia.

## Bố cục khổ dọc
Vật chính giữa khung, 35 đến 60% chiều cao; phụ đề ở khoảng 76%: giữ vùng 72 đến 80% trống chữ. Đặt `phu_de.y` khác thì vùng trống dời theo (`soi.py` đọc cùng giá trị). Biển cách mép ít nhất 5% bề ngang; mép phải dưới chừa cho nút TikTok. Chạy `soi.py` rồi vẫn phải nhìn ảnh.

## Sương, vệt nắng, bóng đèn
Đặt trong `F.env` sau khi gọi hàm dựng nền; chạy cả khi có và không có dò tia, trừ chỗ ghi rõ.

- **Vệt nắng qua cửa sổ:** `kit(F, g, light='xien'); motes(F, g)` rồi `F.shadow = (0, 1., -1., 3.6)`: vùng bóng phải trùm cả cửa sổ, không thì mất vệt nắng. Hợp cảnh hiện ra, cảnh lặng; mẫu ở `s06` của `vi-du/bao-gao`. Đừng dùng cho cảnh có biển cần đọc xa máy: sương làm chữ nhạt đi.
- **Sương thể tích:** `suong` là độ đặc mỗi mét (0 là tắt; 0,02 đến 0,03 là vừa, từ 0,05 thì cả khung đục như sữa), `suong_cao` độ dày lớp sương sát đất tính bằng mét (0 là đều), `suong_g` độ dồn sáng về phía nguồn (0,25 đến 0,5), `suong_nang` và `suong_den` nhân phần do nắng và do đèn điểm. Chỉ muốn quầng quanh bóng đèn: `suong=.03, suong_nang=0`. Trời sáng ngoài trời thì nắng phủ khắp nên cả khung bạc đi: dùng `fog` như trước.
- **Bóng của đèn điểm** (bản không dò tia; bản dò tia đã có sẵn): `bong_den` là số đèn mạnh nhất được đổ bóng, tối đa 8, chỉ tính đèn có tầm (số cuối của `F.pts`) trên 0,3. Bật sẵn ở bối cảnh trong đầu, phòng ngủ, sân đêm. Đặt đủ cho mọi đèn trong cảnh: ít hơn mà đèn tắt mở thì bóng nhảy từ đèn này sang đèn kia.
- **Màu phim AgX:** `"mau_phim": "agx"` trong `scenes.json` (hoặc số từ 0 đến 1 để pha) làm vùng rất sáng ngả dần về trắng thay vì bệt thành mảng vàng, đỏ. Áp dụng cho cả video, đổi thì soi lại màu mọi cảnh. Mặc định tắt.

## Dò tia và chất liệu mới
`"do_tia": true` trong `scenes.json` đổi ánh sáng dội nướng sẵn thành dò tia mỗi khung (Embree): khe kẹt, chân vật tối tự nhiên, vật bóng phản chiếu vật quanh nó; tường, sứ và vật bóng dùng vân khác một chút. Bỏ cờ thì hình như bản không dò tia. Bối cảnh ngoài trời tự dựng phải đặt `F.env['ngoai'] = 1` để vật phản chiếu trời; không đặt thì phản chiếu một cửa sổ trong nhà.
Chỉ chất liệu `6` hiện ảnh `tex`; `12` (tự phát sáng) chỉ lấy màu, nên vật có hoa văn không dùng `12`.
Chất liệu theo số trong `mat(tên, số, ...)`, dùng được cả khi không dò tia: `20` mặt cắt bánh tét (nếp, đậu, thịt; mặt cắt là mặt xy của vật, `scale` là bán kính), `21` lá chuối, `22` lạt tre (thớ chạy theo v của UV), `23` chiếu cói (nằm trên mặt xz).

## Thiết bị đếm và nhãn (`do_dem.py`)
`from do_dem import *` sau `from kit import *`. `bang_led(F, m, khóa, '38', w, h, mau='do'|'xanh'|'vang')` bảng số tự sáng (tầng, số thứ tự); số nhảy thì truyền chuỗi đổi theo `t`, mỗi số một vật liệu. `lich_lat(F, m, (trên, số, dưới) cũ, (trên, số, dưới) mới, k)` lịch bloc lật tờ, `k` từ 0 tới 1. `nhan_dan(F, m, khóa, ['THÂM NIÊN', '13 NĂM'], w, h, bg, fg, xoay=)` nhãn mỏng dán trên thân nhân vật: đặt sát mặt vật, mỗi nhãn một màu, lệch vài độ. Mặt các vật này hướng +z của `m`.

## Giao thông (`mu_bh.py`, `pho.py`, `dong_xe.py`, `xe.py`, `hud.py`)
Ví dụ: `vi-du/ket-xe/`. `city(F, g, env, cam_az=)` bùng binh và phố (`cam_az` là phương vị máy để bỏ cây, đèn che đường). `mu(F, m, i=, walk=, run=, brake=, pose=, chinh=)` mũ bảo hiểm có tay chân, `label(F, r['body'], khóa, 'BẠN')` nhãn trên vỏ. `dong_xe.Run(t0, t1, amp, w0, tw)` mô phỏng 22 xe trên vòng với sóng kẹt lùi (`pos`, `vel`, `brake` theo giây), `Deu` chạy đều; đây là mô hình để diễn hình, không phải số liệu giao thông. `bien_hud`, `led_hud` (`hud.py`) đặt biển theo tọa độ màn hình: truyền đúng `pos, tgt, fov` của máy quay. `xe.py` có `toycar`, `sign`, `round_sign`, `traffic_light`, `butterfly`.

## Sân đêm và đèn lồng (`den.py`)
`court(F, g, side, bench, strings, plants, light, fireflies)` sân nhà; `lantern(F, x, z, glow, color='red'|'gold', arms=arm(t, [...]), walk, sq, lean, yaw, scale)` trả vị trí tay và đỉnh đèn; `bg_lantern`; `moth`, `swarm(F, g, tâm, n, bán_kính, gather, away)`; đạo cụ `book_open, books, torch, matchbox, match, fire, sparks, tag, alarm`. Dáng tay: các khóa của `A_` trong `chay.py DU_AN api den`. Dùng `from den import *` sau `from kit import *`.

## Cà phê, giấc ngủ, trong người (`caphe.py`, `caphe_phu.py`)
Ví dụ: `vi-du/caphe/`. `from caphe import *` sau `kit`; cần đồng hồ thì chỉ `from den import alarm` (`den.arm` khác `caphe.tay_dai`). `head(F, t)` bối cảnh trong đầu; `stool`, `lamp(F, x, z, on=)`, `SEATS`, `lamp_h(i)` dãy tám ghế; `bean`, `pillow`, `liver` nhân vật có tay chân (`pose='sit'` thì `y=SEAT_Y`, `tag=` nhãn trên thân); `cafe`, `phin_cup` quán vỉa hè; `bedroom(F, t, lamp_on=, turn=)` phòng ngủ có người nằm. `from caphe_phu import *` thêm chữ Z, dấu hỏi, bàn, giường tí hon, cột giờ. Hình người, gan, giường nhìn gần vẫn giống đồ chơi: cận thì soi kỹ.

## Video dài, nhiều bối cảnh (rút từ clip mẫu hai)
- Nhân vật chính có lý lịch dán trên người (`nhan_dan`) để nhận ra ở mọi bối cảnh, kể cả khi chỉ chiếm góc khung.
- Phân vai bằng chất liệu và màu thân (cũ và mới, da và lưới, gỗ và mây), không bằng chữ.
- Chỉ vật đại diện cho một tổ chức (quỹ, ngân hàng) được có mặt và đổi nét mặt; nhân vật chính vẫn không mặt. Bộ dựng chưa có mặt diễn cảm: muốn dùng phải dựng trong `DU_AN/thuvien/`.
- Một thiết bị đo cho con số chính, trở lại ít nhất bốn lần, mỗi lần số khác (`bang_led`, `lich_lat`).
- Ánh sáng theo phe: phía người đi làm lạnh và nhạt màu; tiền, quyền, quá khứ ấm và đậm; cú kẹt tối; cảnh kết gần như không màu.
- Tỷ lệ lớn diễn bằng mật độ: một biển nhân bản phủ kín bảng, rồi một cái bay sát máy.
- Gánh nặng cộng dần: mỗi vế lời thêm một vật đè lên nhân vật.
- Ký hiệu 2D chỉ một lần cả bài, cho câu hỏi trung tâm (một dấu hỏi lớn), không hơn.

## Soi khung (lỗi đã gặp thật, rà trước khi giao)
1. Khung 0 đã thấy kết luận và đủ hai vật đối đầu (hoặc nhân vật và vật sẽ trở lại ở cuối), không chờ lời.
2. Đổi trạng thái (đèn tối, bao vơi) phải thấy được khi đặt khung trước và sau cạnh nhau, không cần đọc chữ. Đổi một thông số ánh sáng thường chưa đủ: đổi cả màu thân vật.
3. Kết quả so sánh hiện trên chính nhân vật (biển điểm), không chỉ nằm trong lời.
4. Hành động then chốt nhỏ (quẹt diêm, bấm nút) có một cảnh cận chèn vào; cỡ trung thì không đọc ra.
5. Không khung nào trống hay vật chính vừa ló vào mép ở đầu cảnh.
6. Một bối cảnh duy nhất làm bố cục lặp: đổi góc, cỡ cảnh, ánh sáng, hoặc thêm bối cảnh thứ hai.
7. Phụ đề không đè chân nhân vật; phần tư dưới khung không chỉ là nền.
8. Con vật nhỏ và hạt ở xa đọc thành ruồi, nhện: to hơn, màu sáng hơn, hoặc bớt đi. Con vật đặt sát máy trông như dán lên.
9. Vật bay không che chữ trên biển, nhất là cảnh chốt.
10. Biển nhiều dòng tiếng Việt: dấu dòng dưới không chạm dòng trên; biển chưa tới lượt thì chưa lộ.
11. Đạo cụ trông như khối tạm (bục, hộp) thì làm chi tiết hơn hoặc bỏ.
12. Khung giữa lia nhòe không có biển hay số cần đọc; vật chính đã vào khung trước khi phụ đề của câu mới hiện.
13. Nhãn dán nằm sát mặt vật, không lơ lửng trước thân khi máy đổi góc.
14. Vật xếp trên bục, sân khấu phải đặt từ mặt trên của bục: để mặc định `y = 0` thì chúng nằm chìm bên trong.
15. Vật bay ngang trước một mảng màu phẳng để bóng thành đốm như vết bẩn: `cast=False` cho vật đang bay.
16. Ẩn biển bằng tỷ lệ 0 thì cọc và dây treo tự dựng phải co theo, không thì còn lại những que lơ lửng.
17. Phụ đề đang hiện và chữ, hình trên màn không ghép thành nghĩa xấu ngoài ý: từng có "LÀ XẤU" nằm dưới màn hình "Đang gọi MẸ". Hình của câu sau chỉ hiện khi lời câu sau bắt đầu.
18. Tay, ngón không chọc xuyên lá, giấy, biển: xem cỡ thật khung 0, ảnh bìa và mọi cảnh nhân vật chạm vào vật mỏng.
19. Vật nhảy, đi nhún: bóng rời chân quá nửa thời gian thì trông như lơ lửng. Giảm độ cao, để vật chạm đất lâu hơn.
20. Xem khung đầu mỗi cảnh, không chỉ khung giữa: nhân vật nhảy lên hay máy còn gần thì hay cụt đầu.
21. Mặt phẳng lộ nét thẳng sáng tối vô cớ khi cận cảnh thường do mặt trời lọt qua vật lưới, lá: đổi sang đèn điểm (`F.pts`) và nắng yếu cho cảnh đó.
22. Vật cong nhìn cận mà viền gãy khúc: tăng số cạnh của `lathe`, `ellipsoid`; vật ở xa giữ ít cạnh.
23. Nhân vật chính cùng tông với nền thì chìm (ví nâu đỏ đứng trước tường gạch đỏ): đổi màu một trong hai.
24. Muốn nói vật to ra, nhỏ đi thì đặt cỡ cũ cạnh cỡ mới trong cùng khung; chỉ cận cảnh một cỡ thì không ai biết nó đã đổi.
25. Bụi, lóe (`puff`) sáng màu đặt giữa máy và nhân vật thành quầng trắng như lỗi hình: để sát sàn, ít hạt, màu tối hơn.

## Độ sáng
`nhap` và `kiem` đo `do_sang` (khoảng 0,35 đến 0,65) và `bao_hoa`. Chỉnh trong cảnh hoặc trong hàm dựng nền chung: `F.env['exposure']` (mặc định 0,95), cùng `sunc`, `sky` như `vi-du/bao-gao/canh.py`. Hạ `exposure` tác dụng ít hơn tưởng: nhân 0,8 chỉ làm `do_sang` giảm khoảng 0,045 (đo ngày 26/12/2026 trên ba khung của `vi-du/bao-gao`). Còn cao thì giảm thêm nắng, trời hoặc dùng màu vật, nền đậm hơn, rồi `nhap` lại. Không chỉnh màu tệp cuối bằng ffmpeg: gói nguồn không dựng lại ra đúng hình đã giao.

## Âm thanh
`tieng` trong `scenes.json`: `[kiểu, "cụm từ", lệch, to, dài?]`. `vut` lao máy; `bop` rơi nặng; `cop` gỗ; `buc` bật, thủng; `giot`, `nuoc`; `xeng` tiền; `rac` nứt; `vong` trầm; `dang` dâng trước cú lật; `rit` cọt kẹt; `ding` chuông hai nốt (cửa thang máy, thông báo); `tich` lật số, lịch; `chat` dao xuống thớt; `kien` chân côn trùng lách tách (có độ dài); `la` lá, vải sột soạt; `lat` rút dây rồi khít; `giay` xé giấy; `reng` điện thoại rung; `pip` thông báo ngắn; `dia` chạm đĩa sứ; `lenday` thang âm đi lên. Cú chạm nhìn thấy phải có tiếng; số nhảy thì mỗi lần nhảy một `tich`.
`nhac.cat`: tắt hẳn nhạc 0,4 đến 0,6 giây ngay trước cú lật; 60 giây nên hai đến ba lần, video 3 đến 4 phút khoảng một lần mỗi 25 đến 30 giây (clip mẫu hai: khoảng tám lần trong 215 giây).
`nhac.doan`: `[["cụm từ", "tuoi"], ["cụm từ", "cang"], ...]` đổi nhạc theo hồi (dàn tranh, gõ, trống cơm, nền dây): `tuoi`, `len` (rón rén), `cang`, `am`, `nghi`; đoạn đầu luôn tính từ giây 0. `nhac.het` là giây vào hợp âm kết, mặc định trước khi hết 2,2 giây. Không có `doan` thì dùng nhạc nền một kiểu như trước.
`DU_AN/am-them.json` (tùy chọn, tính theo giây của cả video): `{"tieng": [{"k": "cop", "t": 3.2, "g": 0.8, "pan": -0.3, "d": 0.5}], "cat": [[12.1, 12.7]], "doan": [[0, "tuoi"]], "het": 94.6}`, cộng thêm vào `scenes.json`.
