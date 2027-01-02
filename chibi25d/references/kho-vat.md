# Kho vat (`hq/kho-vat.js`)

Con vật, đồ vật, xe, cây, nền rút từ các video đã giao (2026-12-30, 31 và 2027-01-01), gọi `VAT.ten(...)` trong `vN.js`. Tìm: `python3 $H api kho-vat.js` hoặc `api VAT.cay`. Nhìn thử: `node hq/xem_vat.js vat.jpg`; lệnh gọi đúng cách của từng hàm nằm trong `hq/xem_vat.js`. `x`, `g` là context canvas; `X, Y, s` là chỗ đặt và cỡ; hàm không có `X, Y` vẽ quanh gốc (0, 0), đặt bằng `translate`. Hàm có `C` là nền theo máy quay.

| Hàm | Là gì |
|---|---|
| `VAT.thamCo(g, C, t, o = {})` | nen: tham co phoi canh co hoa |
| `VAT.coMoTienCanh(g, t, o = {})` | tien canh: co mo hai goc duoi |
| `VAT.cayLa(x, X, Y, h, pal, seed = 1)` | cay tan tron |
| `VAT.xaNui(g, C, t, id, o = {})` | nen: nui xa, doi, hang cay (3 lop) |
| `VAT.lapLanh(x, X, Y, r, col = '#fffbe0')` | tia lap lanh bon canh |
| `VAT.boCau(x, X, Y, s, o = {})` | chim bo cau |
| `VAT.antena(x, o = {})` | ang ten phieu khong lo |
| `VAT.manSong(x, X, Y, w, t, o = {})` | man hinh song |
| `VAT.huyChuong(g, x, y, r, t)` | huy chuong vang |
| `VAT.vuNo(g, t, k, cx, cy)` | vu no lon: quang sang va song lan |
| `VAT.haiLy(x, X, Y, s, o = {})` | hai ly ngoi |
| `VAT.du(x, X, Y, s, t, col = '#f2ead8', soc = '#d9574a')` | du (dù nhay) |
| `VAT.thungGo(x, X, Y, s, mo = 0)` | hop go hai nua mo nhu va li |
| `VAT.mayBay(x, X, Y, s, t, rot = 0)` | may bay canh quat |
| `VAT.thong(x, X, Y, h, c1, c2)` | cay thong |
| `VAT.leu(x, X, Y, s)` | to hai ly, leu canh kho |
| `VAT.cayTao(x, X, gay)` | cay tao con, co the gay |
| `VAT.conLa(x, t)` | con la |
| `VAT.dauSenBien(x, X, Y, s, o = {})` | sen bien: dau |
| `VAT.thanSenBien(x, X, Y, s, o = {})` | sen bien: than |
| `VAT.rongBien(x, X, Y, h, t, seed = 1, col = '#3f9a5c')` | rong bien dung dua |
| `VAT.sanHo(x, X, Y, s, col, seed)` | san ho |
| `VAT.bongBong(g, t, n, seed, y0 = H, col = '#ffffff')` | bong bong nuoc noi len |
| `VAT.oToCo(x, X, Y, s, t, o = {})` | xe hoi mui tran doi 1904 |
| `VAT.gieng(x, X, Y, s)` | gieng da co mai |
| `VAT.bui_duong(g, C, t, X, n = 8, z = 0, a = .8)` | bui duong tung |
| `VAT.binhCaPhe(x, X, Y, s, muc, t, o = {})` | may pha ca phe va binh thuy tinh |
| `VAT.tachCaPhe(x, X, Y, s, day = true)` | tach ca phe |
| `VAT.mayTinh(x, X, Y, s, ve, o = {})` | may tinh man hinh day doi cu |
| `VAT.webcam(x, X, Y, s, t, tat = false)` | may quay tren gia |
| `VAT.nguoiMua(g, t, x0, y0, s, da, ao, toc, gio, bao)` | nguoi don gian ngoi may tinh (nhin sau lung) |
| `VAT.quaiVat(x, X, Y, s, o = {})` | quai vat long xu |
| `VAT.gauBong(x, X, Y, s, rot = 0)` | gau bong |
| `VAT.chanQuai(x, X, Y, s, o = {})` | chan di dep tho (nhin can) |
| `VAT.dongHoTreo(x, cx, cy, r, h)` | dong ho treo tuong |
| `VAT.lichTreo(g, x, y, so, lat)` | lich treo lat to |
| `VAT.doChoiTam(x, px, py, s, kieu = 0, o = {})` | do choi nha tam: vit nhua va ban (kieu 0..3 la mau) |
| `VAT.tauThuy(x, t, bo_ = 0)` | tau cho container |
| `VAT.hopQua(x, px, py, s, rot)` | hop giay goi hang |
| `VAT.tayMay(x, t, T)` | tay may vuon ra (T = diem ban tay) |
| `VAT.banhRang(x, cx, cy, r, a, col)` | banh rang quay |
| `VAT.muBaGoc(x, hx, hy, s)` | mu ba goc the ky 18 |
| `VAT.vuongMien(g, hx, hy, s)` | vuong mien |
| `VAT.muHaiGoc(x, hx, hy, s, rot = 0)` | mu hai goc kieu Napoleon |
| `VAT.echGo(x, t, o = {})` | ech nhin nghieng |
| `VAT.thongDen(g, px, py, h, col, seed)` | cay thong bong den |
| `VAT.laRung(g, px, py, s, col, rot)` | la kho |
| `VAT.nhietKe(g, px, py, v)` | nhiet ke kem so do |
| `VAT.chimChiMat(x, px, py, s, t, o = {})` | chim chi mat |
| `VAT.baobab(g, px, py, s, col, seed = 3)` | cay bao bap |
| `VAT.savan(g, t, o = {})` | nen: dong co chau Phi ba buoi |
| `VAT.ongBay(g, cx, cy, n, t, rad, seed = 2)` | dan ong bay |
| `VAT.sapOng(g, px, py, s, mat = 1)` | to sap ong |
| `VAT.bepThan(g, px, py, w, h, open_ = 0, hy = null)` | than cay co to ong |
| `VAT.khoi(g, x, y, r, a)` | cum khoi mo |
| `VAT.loa(g, px, py, s)` | loa thung |
| `VAT.toaThap(x, t, o = {})` | toa thap van phong chan cot (cao ~1500, goc o chan) |
| `VAT.nhaTho(x, px, m = 'chieu')` | nha tho nho (goc y = 0 la chan) |
| `VAT.dienThoai(x, px, py, s, rot = 0)` | ong nghe dien thoai do |
| `VAT.cuu(g, x, y, s, t, o = {})` | cừu (o.da: đá) |
| `VAT.vit(g, x, y, s, t, o = {})` | vịt |
| `VAT.gaTrong(g, x, y, s, t, o = {})` | gà trống |
| `VAT.longLieu(g, x, y, w, h, o = {})` | lồng liễu gai |
| `VAT.khinhCau(g, x, y, r, t, o = {})` | khinh khí cầu Montgolfier 1783 (o.cang, o.rach) |
| `VAT.cungDien(g, x, y, s)` | cung điện kiểu Versailles |
| `VAT.senXanh(g, x, y, s, t, o = {})` | sên biển Elysia (o.tach: đầu rời thân, o.moc: thân mọc lại, o.that 0..1: thắt cổ, khai kèm o.nen là màu nền chỗ đó) |
| `VAT.taoChum(g, x, y, s, t, sd, o = {})` | chùm tảo biển |
| `VAT.lucLap(g, x, y, r, rot, sang = 0)` | lục lạp |
| `VAT.caLoc(g, x, y, s, goc, t, o = {})` | cá lóc, nhìn hơi nghiêng từ trên |
| `VAT.banhMiNuaO(g, x, y, s, rot = 0, o = {})` | nửa ổ bánh mì |
| `VAT.khoaDienBao(g, x, y, s, t, o = {})` | khóa gõ điện báo (o.go: đang gõ) |
| `VAT.pinUot(g, x, y, s, o = {})` | bình pin ướt thế kỷ 19 |
| `VAT.tiaDien(g, x0, y0, x1, y1, t, seed = 1, w = 9)` | tia điện giữa hai điểm |
| `VAT.cucQuang(g, t, a = 1, y0 = 200)` | cực quang |
| `VAT.matTroiVet(g, x, y, r, t, o = {})` | mặt trời có vết đen |
| `VAT.cotDien(g, x, y, h)` | cột dây điện báo |
| `VAT.tauGemini(g, x, y, s, rot, t, o = {})` | tàu Gemini |
| `VAT.banhKep(g, x, y, s, rot = 0, o = {})` | bánh mì kẹp thịt bò muối (o.can: đã cắn) |
| `VAT.phiCong(g, x, y, s, t, o = {})` | phi hành gia thập niên 1960, nửa người; (x, y) giữa vai |
| `VAT.hatChaLa(g, x, y, s, rot = 0, o = {})` | hạt chà là (o.ngu: nhắm mắt, o.nut: nứt) |
| `VAT.cayChaLa(g, x, y, s, t, o = {})` | cây chà là (o.lon 0..1, o.qua 0..1) |
| `VAT.buongChaLa(g, x, y, s, t, k = 1, seed = 7)` | buồng quả chà là (k: độ dày quả 0..1, seed: kiểu xếp quả) |
| `VAT.tauLa(g, x, y, a, len, rong, col, t = 0, ru = .5)` | một tàu lá chà là |
| `VAT.masada(g, t, dx = 0)` | nền: cao nguyên Masada, Biển Chết |
| `VAT.troiSaMac(g, c, m, t, o = {})` | nen: troi va cat sa mac theo may quay c; m = ngay, nang, chieu, dem, sang |
| `VAT.cayKeo(g, kieu, X, Y, s, t, o = {})` | cay keo tan du; kieu = hai, mot, tru |
| `VAT.cayKeoNga(g, X, Y, s)` | cay keo bi do nam tren cat |
| `VAT.gocCayGay(g, X, Y, s)` | goc cay gay |
| `VAT.lacDa(g, X, Y, s, ph, o = {})` | lac da mot buou cho hang, ph = pha buoc |
| `VAT.doanLacDa(g, x0, t, s = 1, dung = false)` | doan ba con lac da noi day |
| `VAT.tuareg(x, X, Y, s, o = {})` | nguoi trum khan kin mat, ve nguyen hinh (face, t, walk, sit, hl, hr, col) |
| `VAT.muCoi(g, r, face)` | mu coi doi len actor, r = gia tri actor tra ve |
| `VAT.xeTaiCu(g, X, Y, s, t, o = {})` | xe tai mui dai cu |
| `VAT.cotSatTuong(g, X, Y, s, t)` | tuong cot sat gia cay |
| `VAT.nhaBaoTang(g, X, Y, t)` | nha dat va mai che than cay |
| `VAT.longDatRe(g, c, t, moRe)` | mat cat long dat, re cay moc toi mach nuoc, moRe 0..1 |
| `VAT.cucNhay(g, x, y, r, t, seed, o = {})` | cuc nam nhay vang |
| `VAT.yenMach(g, x, y, s, rot)` | vay yen mach |
| `VAT.ongNhay(g, ds, w, col)` | ong nam nhay theo day diem |
| `VAT.diaTokyo(g, o = {})` | dia thi nghiem co ban do Tokyo |
| `VAT.mangNhay(g, t, k = 1, o = {})` | mang ong nam nhay hoan thien tren dia |
| `VAT.banDoTau(g, t, k)` | so do tau dien, k 0..1 hien dan |
| `VAT.tauDien(g, ds, k, s, mau)` | doan tau nho chay theo duong ds |
| `VAT.phongThiNghiem(g, t, mau)` | nen phong thi nghiem mo |
| `VAT.banGo(g, y)` | mat ban go |
| `VAT.hopCom(x, X, Y, r, o = {})` | hop com nhua nap mau: `i`, `rong`, `mo`, `nhan`, `rot` |
| `VAT.napHop(x, X, Y, r, i, txt, o = {})` | nap hop nhin tu tren, co bang keo ghi chu (`k` 0..1 viet dan) |
| `VAT.bangKeoGhi(x, cx, cy, w, h, txt, o = {})` | mieng bang keo giay co chu viet tay (`\|` xuong dong) |
| `VAT.thungGui(x, o = {})` | thung carton gui xe: `mo` 0..1, `bung` 0..1 (bung day), `nhan`, `trong` |
| `VAT.benXeQue(g, C, t, opt = {})` | nen: ben xe que ngay Tet (`bien`, `khongBien`) |
| `VAT.gheCho(x)` | hang ghe cho |
| `VAT.chauMai(x, s = 1)` | chau mai vang |
| `VAT.sanTrongNha(g, C, c1, c2, vach)` | san gach trong nha theo may quay |
| `VAT.tuLanhMini(x, mo = 0)` | tu lanh: 0 dong, 1 mo ngan da co hop, 2 mo ngan mat trong |
| `VAT.quatCay(x, t)` | quat cay dang quay |
