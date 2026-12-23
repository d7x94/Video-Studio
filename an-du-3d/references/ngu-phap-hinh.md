# Ngữ pháp hình và cách viết canh.py

`canh.py` là các hàm cảnh. Đọc `vi-du/bao-gao/canh.py` trước; API đầy đủ ở `thuvien/kit.py`, `assets.py`, `sets.py`, `props.py` và `engine/lib.py`.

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
- Ma trận: `T, Sc, Rx, Ry, Rz, M(...)`. Vật mới: `rbox, lathe, tube, ellipsoid, surf, heightfield, merge`, chất liệu `mat(tên, ...)`, rồi `F.add(mesh, 'tên', M(...))`.
- Ánh sáng bếp `LIGHT['sang'|'vang'|'toi']`; ruộng `paddy(F, g, 'sang'|'bao'|...)` theo khóa trong `PADDY`.
- Đèn điểm `F.pts`, bóng tiếp đất `F.occ`, vùng bóng `F.shadow`.

## Vật có sẵn
`Sack().draw(...)` (dáng trong `ARM`: hips, panic, proud, limp, shrug, think, pointL, pointR, offerL, offerR, cheer, shield, hug, push, scoop, fling, wave); `weevil_at`, `walker` (mọt); `can` (lon gạo), `flying_grains`; `money_stack`, `cabinet`; `board(F, m, khóa, [dòng], rộng, cao)` biển chữ (`khóa` khác nhau cho mỗi nội dung); `kitchen`, `paddy`, `rain`, `palm`, `treeline`, `bamboo`.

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

## Bố cục khổ dọc
Vật chính giữa khung, 35 đến 60% chiều cao; phụ đề ở khoảng 76%: giữ vùng 72 đến 80% trống chữ. Biển cách mép ít nhất 5% bề ngang; mép phải dưới chừa cho nút TikTok. Chạy `soi.py` rồi vẫn phải nhìn ảnh.

## Sân đêm và đèn lồng (`den.py`)
`court(F, g, side, bench, strings, plants, light, fireflies)` sân nhà; `lantern(F, x, z, glow, color='red'|'gold', arms=arm(t, [...]), walk, sq, lean, yaw, scale)` trả vị trí tay và đỉnh đèn; `bg_lantern`; `moth`, `swarm(F, g, tâm, n, bán_kính, gather, away)`; đạo cụ `book_open, books, torch, matchbox, match, fire, sparks, tag, alarm`. Dáng tay xem `ARM` trong `den.py`. Dùng `from den import *` sau `from kit import *`.

## Soi khung (lỗi đã gặp thật, rà trước khi giao)
1. Khung 0 đã thấy kết luận và đủ hai vật đối chiếu, không chờ lời.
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

## Âm thanh
`tieng` trong `scenes.json`: `[kiểu, "cụm từ", lệch, to, dài?]`. `vut` lao máy; `bop` rơi nặng; `cop` gỗ; `buc` bật, thủng; `giot`, `nuoc`; `xeng` tiền; `rac` nứt; `vong` trầm; `dang` dâng trước cú lật; `rit` cọt kẹt. Cú chạm nhìn thấy phải có tiếng.
`nhac.cat`: tắt hẳn nhạc 0,4 đến 0,6 giây ngay trước cú lật; 60 giây nên hai đến ba lần.
