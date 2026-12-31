# Kho cảnh (`hq/kho-canh.js`)

Đồ vật, trang phục, đám đông, bối cảnh dùng lại được, gọi qua `KHO.ten(...)` trong `vN.js` (không đụng tên hàm của video). Chữ ký đầy đủ: `python3 $H api kho-canh.js`. Nhìn thử trước khi chọn: `node hq/xem_kho.js kho.jpg` rồi Read ảnh. Ví dụ gọi đúng cách của từng hàm nằm trong `hq/xem_kho.js`.

| Nhóm | Hàm | Ghi chú |
|---|---|---|
| Đám đông thời xưa | `hangKG`, `veKG`, `khanGia`, `suongMan` | `reo` 0..1 cho nhún nhảy, vỗ tay; quay mặt theo nhân vật qua `hoiTruong(.., { xem: x })` |
| Hội trường thế kỷ 19 | `hoiTruong`, `dauTienCanh` | có ban công, đường đua rải vỏ cây, rào dây; `{ khan: false }` bỏ người |
| Phố đêm mùa đông | `phoTuyet(g, C, t, 'TÊN BẢNG')`, `tuyet`, `cotDenPho`, `nenTuyet` | |
| Đi ra khỏi nhà | `cuaRa`, `khungCua`, `tuyetNgoai` | thứ tự vẽ: `cuaRa`, `khungCua`, nhân vật, `tuyetNgoai` |
| Khiêng người | `khieng(g, C, t, T0, { nguoi: [sau, trước], nam })` | hai người đi dáng `nang`, tay khớp mép chăn; trả về x hiện tại để máy quay bám |
| Đồng hồ, chữ | `dongHo`, `chuong`, `bienChu`, `bangLat`, `veVe`, `toLich` | |
| Tiền, hiệu ứng | `tuiTien`, `xu`, `phaoGiay`, `zzz`, `troiNho`, `notNhac` | |
| Phóng to chi tiết | `kinhLup(g, px, py, t, k, ve, o)` | `ve(g, t)` vẽ quanh gốc (0, 0), bán kính 232; mẫu `chanSung` |
| Bưu điện thời xưa | `buuCuc(g, C, t, { bang })`, `quay`, `canBan`, `conDau`, `veTem`, `veVali`, `baoThu`, `baoBo` | `canBan(.., kg)` nghiêng đòn theo số ký, đầy vạch ở 22 |
| Ôm, xách va li | `omVali(ch, face, soTem)`, `xachVali(soTem)` | trải vào tham số của `actor`; đang ôm thì không trải thêm động tác đổi `hl`, `hr` (va li sẽ rời tay) |
| Ngoài trời tuyết, nhà ga | `ngoaiTroi`, `sanGa`, `toaGa(.., k, { mo })`, `nhaVan`, `nuiXa`, `thong`, `tuyetRoi` | `toaGa`: `mo` 0..1 mở cửa lùa, `k` độ sáng trong toa |
| Tàu hơi nước, cầu gỗ, hẻm núi | `doanTau(x, t)`, `cauGo`, `hemNui`, `hemTruoc`, `suonHem` | đầu tàu hướng trái, ray ở y = 0; `hemNui`, `hemTruoc` vẽ theo tọa độ màn hình |
| Trong nhà, văn phòng, toa thư | `trongNha`, `banAn`, `vanPhong`, `trongToa` | `vanPhong` có cờ Mỹ 48 sao |
| Nhãn, tia sáng | `nhan`, `tiaNo` | |
| Mũ, tóc | `muCao`, `muQua`, `muBonnet`, `muKep`, `muTrum`, `muLen`, `bimToc` | gọi trong `mau.dauFn` (nhìn thẳng) hoặc `mau.dauNghiengFn` (nhìn nghiêng). Nhân vật tết hai bím: dùng `mau: { hairStyle: 'bimDoi', tie: '#...' }` (đủ góc thẳng, chếch, nghiêng, sau lưng; tay che đúng lớp); `bimToc` chỉ để giữ dự án cũ hoặc thêm bím cho tóc khác, vẽ sau đầu nên luôn đè lên tay |

Lỗi còn biết, đừng ngạc nhiên khi gặp: người trong đám đông đứng khá đều và ít áo ấm; khung cửa vẽ đơn giản, nhân vật đi ngang qua ranh giới chứ không đi sâu vào; chăn khiêng trông hơi giống võng.
