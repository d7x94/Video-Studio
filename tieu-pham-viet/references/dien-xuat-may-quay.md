# Diễn xuất và máy quay

## Diễn

- Thứ tự: **mặt, rồi thân, rồi lời**. Mặt đổi trước lời 0 đến 0,4 giây (`mat` tự làm ở 0,2).
- Hành động nhanh 3 đến 5 khung (`d: .12` đến `.16`), có lấy đà (`da: true`), quá đà một chút (`nay`), rồi **giữ im 1 đến 2 giây**. Tiếng cười nằm ở chỗ giữ im.
- Mỗi câu có ít nhất một người nghe phản ứng (`phan_ung`). Người ngoài cuộc phản ứng trễ hơn.
- Tương phản: giữa ba người hốt hoảng có một mặt tỉnh bơ (`tinh`).
- Tay chỉ, tay cầm phải thấy trong khung và không nằm sau người khác. Nhìn khung hình, không tin tọa độ.

## Cảnh

- Mỗi cảnh một `y` và một `viec`. Cỡ cảnh đổi giữa hai cảnh liền nhau; giữ nguyên cỡ thì phải có lý do.
- Trung vị 2 đến 3,5 giây. Cảnh đối đáp nhanh thì **lia trong một cảnh** thay vì cắt.
- Máy chỉ động khi: theo ngón tay hay ánh mắt, dồn vào mặt lúc câu nói đổi nghĩa, lùi ra để lộ người thứ ba. Ghi vào `vi`. Còn lại đứng yên.
- `mo: 4` cho cảnh trung, `mo: 9` cho đặc tả: hậu cảnh nhòe, mặt nổi.

## Hai bố cục

`K(dọc, ngang)` cho vị trí nhân vật và đạo cụ; `may.doc`, `may.ngang` cho máy quay. Không cắt khổ này ra khổ kia.

| | Dọc 1080x1920 | Ngang 1920x1080 |
|---|---|---|
| Xếp người | sát nhau, chồng vai, chênh chiều cao | dàn hàng, chừa khoảng nhìn |
| Khung toàn | `z` 0,85 đến 0,9 | `z` 1,0 đến 1,05 |
| Cận | `z` 1,4 đến 1,5 | `z` 1,45 đến 1,6 |
| Đặc tả mèo | `z` 1,8 đến 2,05 | `z` 1,95 đến 2,2 |
| Mặt người nói | 35 đến 55% chiều cao, trên phụ đề (73,5%) | giữa hoặc một phần ba |

## Ánh sáng, tông

`tong` trong cảnh: `tuoi`, `am`, `chieu`, `xu` (tối quanh, một vùng sáng), `lanh`, `do`. Đổi theo cảm xúc: bình thường ấm, nghi ngờ hoặc chờ đợi lạnh và tối, nổi giận đỏ, trả lại ấm khi vỡ lẽ. `roi: [x, y, bán kính]` dồn sáng vào người bị nhìn.

## Khoảng lặng

`lang: [[a, b]]` tắt nhạc và tiếng nền. Trong đó để im thật ít nhất 0,3 giây trước tiếng động báo cú lật. Tiếng động nhỏ (mõ, tích tắc) chỉ đặt sau đoạn im.
