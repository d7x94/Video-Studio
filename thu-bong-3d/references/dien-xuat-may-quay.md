# Diễn xuất, đạo cụ, máy quay

## `canh.py`
Một hàm `the_gioi(F, g)` dựng cả thế giới theo giây `g` của toàn video; mỗi cảnh trong `scenes.json` có một hàm `@shot(...)` **cùng tên với id** gọi nó. Máy đặt bằng biến `MAY`. Nhờ vậy cả bài là một cú máy.

## Đạo cụ đúng tiếng
`E = kien('cụm', 'mô tả', lech=0, lan=1)` trả giây của tiếng và ghi vào danh sách chấm. Dùng chính `E` cho `roi`, `bay_vao`, `moc_len`, `dung_dua`, `so_nhay`, và đặt tiếng động ở cùng cụm trong `scenes.json`. Mỗi cảnh ít nhất một `kien`. Vật phải **chạm** ở `E`, nên bắt đầu trước đó.

Mặt đổi đúng hoặc sau cú chạm một nhịp ngắn: giật mình, rồi lườm. Trước câu chốt cho nhân vật đứng gần yên.

## Máy
`D(luc, co, pos, tgt, pos2, tgt2, fov, vi='...', lao=.36, vong=, net=, ap=)`; `duong_may(doc=[...], ngang=[...], rung=[(giây, mạnh)])`.
- `co`: `can trung toan dai`. Hai đoạn liền nhau không cùng cỡ.
- `vi`: lý do kể chuyện, bắt buộc.
- `net`: điểm lấy nét khi vật cần rõ không nằm ở `tgt` (thẻ số trước đàn ghe).
- `vong`: uốn đường lao để không xuyên qua vật.
- Hai cú lao cách nhau ít nhất tổng nửa thời gian lao cộng 0,2 giây. Mốc quá sát thì dời một cú, đừng ép.

## Khung gần đen
`cham` cảnh báo đoạn tối hẳn so với trước và sau nó (thường do máy chui vào vật khi lao). Sửa bằng `vong=` hoặc dời `pos`. Đoạn tối cố ý trong `thu_bong.khung` được bỏ qua.

## Bố cục hai khổ
| | 9:16 | 16:9 |
|---|---|---|
| Phụ đề (mẫu) | 76,5% chiều cao | 88,5% |
| Nhân vật chính | giữa, nửa trên | lệch một bên, bên kia chừa bối cảnh |
| Chiều sâu | xếp theo chiều dọc: trên cao, dưới thấp | xếp theo chiều ngang |

`bang` cảnh báo khi mặt nằm dưới phụ đề. Nhân vật quay lưng hoặc chỉ lướt qua trong cú lao thì bỏ qua được, nhưng phải nhìn khung rồi mới kết luận.

## Lỗi đã gặp khi làm mẫu
- Thẻ giá đeo cổ chồng phụ đề: hạ `tgt` để đẩy nhân vật lên.
- Thẻ số bị mờ vì máy lấy nét vào đàn ghe: khai `net`.
- Nắng ở sau lưng làm mặt chìm: thêm một đèn phụ ấm nhỏ trước mặt (`F.pts.append((x, y, z, r, g, b, tầm))`).
- Hình như bị bể: bản nháp 360x640 không khử răng cưa làm vỡ lông, nên `xem` dựng 720x1280 có khử răng cưa. Tai, sừng không đổ bóng lên mặt. Quầng đèn xa phải tắt khi nền mờ (`quang=0. if MAY.mo(g) else 1.`). Luôn phóng to mặt nhân vật ở cỡ thật trước khi gửi.
- Nhìn thẳng từ trên xuống chỉ thấy cái nón: lùi ra để thấy cả người treo lẫn người ngó lên.
