"""Mau: trau con di cho noi, leo cay beo va bi tra gia. Ca bai mot canh song lien tuc, may lao giua cac doan. t: giay trong canh, g: giay ca video."""
from kit import *; from may import *; from hieu_ung import *; from hau_ky import *; from bong import *; from song_nuoc import *

TRAU, VIT, HEO = Bong('trau', 'gach', 'den'), Bong('vit', 'tim', None, non=True), Bong('heo', 'nghe', 'do')
THE = (.75, SAN + 3.5, -.28)   # tam the so ghe, de may lay net
XA = vi_tri_xa(112, tranh=[(0, 0, 4.2)]); CAO = 3.9; SX, SZ = .55, -.38   # cho cam sao tren ghe
nguon('Năm hai', 'hai trăm', 'Nguồn: UBND quận Cái Răng, theo TheLEADER 6/8/2024')
# moc
B2, B3, BB, B4, B5, B6, B7, B8 = (moc(x) - .05 for x in ('Chợ nổi', 'Treo khóm', 'Treo bí', 'Năm hai', 'Tám năm', 'Tui leo', 'Dì Vịt', 'Dì trả'))
E_GIA = kien('trả giá', 'thẻ GIÁ ? rơi, treo vào cổ trâu'); E_SAO = kien('treo gì', 'cây bẹo dựng thẳng lên'); E_NAY = kien('bán nấy', 'chuối và bắp cải bay vào sào')
E_K1, E_K2 = kien('khóm', 'trái khóm rơi vào sào'), kien('khóm', 'đống khóm mọc đầy sàn ghe', lan=2); E_B1, E_B2 = kien('bí', 'trái bí rơi vào sào'), kien('bí', 'đống bí mọc lên', lan=2)
E_500, E_200 = kien('năm trăm', 'số nhảy tới 500, đèn ghe sáng hết'), kien('hai trăm', 'số tụt về 200, ghe chìm'); E_LEO, E_COI = kien('leo', 'trâu nhún người phóng lên sào'), kien('coi', 'trâu bám tới đầu sào, ngó quanh')
E_NGO, E_CHI = kien('ngó lên', 'dì Vịt ngửa cổ'), kien('trâu này', 'dì Vịt chỉ tay lên'); E_20 = kien('hai chục', 'giá rớt còn 20.000, thẻ giật')

def ghe_lac(g): d, n = may_ghe(g); return M(T(0, d, 0), Rx(n))
def cao_leo(g):
    """do cao ban chan trau tren sao khi leo: ba cu nhun, cu cuoi toi noi luc E_COI"""
    a, b = E_LEO, E_COI; m = (a + b) / 2; return key(g, [(a - .12, .0), (a, .55, 'ra'), (m - .08, .75), (m + .08, 1.45, 'ra'), (b - .14, 1.6), (b, 2.42, 'qua')])
def anh_sang(g):
    k = key(g, [(0, 1.05), (B2 - .1, 1.1), (B2 + .1, .30), (B4 - .2, .55), (B4 + .2, .85), (B5, .85), (B6, .55), (B6 + .5, 1.15), (B7, 1.6), (B8, 1.95), (DUR, 2.15)])
    return k, sm(B5 + .3, B6 - .5, g) * (1 - sm(B6 - .1, B6 + .7, g))
def con_trau(F, g, mg):
    sao = M(mg, T(SX, SAN, SZ)); lac = .05 * math.sin(g * 1.9)
    if g < B2 or g >= B6:                                             # tren cay beo: than ben trai sao, hai tay om sao
        y = 2.42 if g < B2 or g >= E_COI else cao_leo(g); w = .04 + .06 * (y / CAO); om = ((.335, .56, .05), (.335, .40, .07)); q = g - E_COI
        nhun = 0. if g < B2 or g > E_COI + .5 else max(spring(g - E_LEO, 3.2, 7), spring(g - (E_LEO + E_COI) / 2, 3.2, 7)) * .16
        if g < B2: mt = doi_mat(g, [(0, 'tinh'), (E_GIA, 'ha'), (E_GIA + .42, 'luom')]); dau = (.10 + .25 * sm(E_GIA - .1, E_GIA + .15, g) * (1 - sm(E_GIA + .5, E_GIA + .8, g)), .02 + .30 * sm(E_GIA, E_GIA + .12, g) * (1 - sm(E_GIA + .35, E_GIA + .6, g)), 0)
        elif g < B7: mt = doi_mat(g, [(B6, 'buon'), (E_COI, 'chum')]); dau = (key(g, [(E_COI, -.1), (E_COI + .25, -.75, 'qua'), (E_COI + .55, -.7), (E_COI + .85, .65, 'qua')]), -.05, 0)
        else: mt = doi_mat(g, [(B7, 'chum'), (E_CHI, 'ha'), (B8, 'tron'), (E_20, 'ha'), (E_20 + .40, 'tinh')]); dau = (key(g, [(B7, .35), (B8, .30), (B8 + .2, .12), (E_20 + .45, .12), (E_20 + .75, .0)]), key(g, [(B7, .55), (B8 - .1, .55), (B8 + .2, .0), (E_20, .0), (E_20 + .12, .28), (E_20 + .5, .02)]), 0)
        r = TRAU.ve(F, M(sao, T(w - .335 * .95, y, 0), Ry(.06), Rz(lac * .4)), mat=mt, tay=om, dau=dau, sq=nhun, chan=(-.35 + .25 * math.sin(g * 3.1), -.15 + .25 * math.sin(g * 3.1 + 1.6)), t=g, co=.95, ten='chinh')
        return r
    d, n = may_ghe(g, 2); mx = M(T(1.52, d, 1.75), Ry(.12), Rx(n)); xuong(F, mx)      # duoi xuong, ngo len
    ks = [(B2, 'ngo'), (E_NAY, 'chum'), (B3, 'tron'), (BB, 'cuoi'), (B4, 'mung'), (B5, 'buon')]
    r = TRAU.ve(F, M(mx, T(-.05, .06, 0), Ry(-2.68)), mat=doi_mat(g, ks), tay=doi_tay(g, [(B2, 'xuoi'), (E_NAY, 'gio'), (E_NAY + .6, 'dua'), (BB, 'ma')]), dau=(0, -.42, .12 * math.sin(g * 2.2)), sq=spring(g - E_NAY, 3, 6) * .1, t=g, co=.95, ten='chinh'); return r
def the_co(F, r, g, khoa, dong_, t0):
    """the gia deo co trau: roi toi luc t0, giat roi lac"""
    k = 0. if g < t0 - .16 else 1.; y = max(0., (t0 - g) / .16) ** 2 * .9; q = (r['than'] @ [.02, .455, .215, 1])[:3] + [0, y * .9, 0]
    if k: the_go(F, q, dung_dua(g, t0, .10, giat=.45), khoa, dong_, rong=.38, cao=.18, dai=.03, bg='#f0dfb4', fg='#8a1c12')
def the_gioi(F, g):
    k, tram = anh_sang(g); troi(F, g, k, tram); den = clip(1.9 - k, .15, 1.) ; song(F, g, den=1. if k < 1.7 else .4)
    mg = ghe_lac(g); ghe(F, mg, den=clip(2.2 - k, .25, 1.)); dung = moc_len(g, E_SAO, .30) if B2 - .05 <= g < E_SAO + 1. else I()
    P = cay_beo(F, M(mg, T(SX, SAN, SZ), dung), CAO, 3, (.36, .60)); co = lambda t0: g < B2 or g > t0 - .6
    for vat, i, t0, s, tu in (('chuoi', 3, E_NAY, 1.15, (1.6, .9, 1.2)), ('bap', 0, E_NAY, 1., (-1.6, .7, 1.2))):
        if co(t0): treo(F, vat, P[i], dung_dua(g, t0, pha=i), .16, s, bay_vao(g, t0, tu) if g >= B2 else None)
    for vat, i, t0, s in (('khom', 2, E_K1, 1.05), ('bi', 1, E_B1, 1.)):
        if co(t0): treo(F, vat, P[i], dung_dua(g, t0, pha=i * 2), .18, s, roi(g, t0, 1.5) if g >= B2 else None)
    for vat, p, n, r_, tang, s, t0, sd in (('khom', (1.12, SAN, .02), 17, .36, 3, .85, E_K2, 1), ('bi', (.02, SAN, -.22), 11, .30, 2, .72, E_B2, 2)):
        m = I() if g < B2 else moc_len(g, t0, .16)
        if m[1, 1] > 0: dong(F, vat, M(mg, T(*p), m), n, r_, tang, sd, s)
    # di Vit
    nhin = sm(E_NGO - .12, E_NGO + .06, g); vx = M(mg, T(.45, SAN, .24), Ry(key(g, [(0, .3), (B7 - .3, .3), (E_NGO, .55)])))
    mv = doi_mat(g, [(0, 'tron'), (E_K1 - .1, 'cuoi'), (B5, 'buon'), (B7 - .2, 'ngo'), (E_NGO, 'tron'), (E_CHI, 'meo')])
    VIT.ve(F, vx, mat=mv, tay=doi_tay(g, [(0, 'buong'), (B2 + .2, 'vay'), (E_K1 - .1, 'chi_p'), (BB, 'chi_t'), (B5, 'om'), (B7, 'chong'), (E_CHI - .06, ((-.185, .300, .05), (.20, .70, .10)))]), dau=(0, -.85 * nhin + .25 * sm(B5, B5 + .6, g) * (1 - sm(B6, B6 + .3, g)), .10 * math.sin(g * 2.6) * (1 - nhin)), sq=(spring(g - E_K2, 3, 6) + spring(g - E_B2, 3, 6)) * .09, t=g + 1, co=.92, ten='vit')
    # anh Heo cheo xuong ben kia
    d, n = may_ghe(g, 5); mh = M(T(-3.05 + .10 * g, d, .9), Ry(.5), Rx(n)); xuong(F, mh); dong(F, 'bap', M(mh, T(.55, .06, 0)), 8, .22, 2, 5, .8); HEO.ve(F, M(mh, T(-.35, .06, 0), Ry(-.35)), mat='cuoi', tay='dua', dau=(.3, 0, .06 * math.sin(g * 2)), t=g + 2, co=.92)
    r = con_trau(F, g, mg)
    if g < B2: the_co(F, r, g, 'gia_hoi', ['GIÁ ?'], E_GIA)
    if g >= B8: n = so_nhay(g, E_20 - .55, E_20, 990, 20, 10); the_co(F, r, g, f'gia_{n}', [f'{n}.000 Đ'], B8 + .28); 
    if B4 - .12 <= g < B6:                                            # the so ghe treo dau sao
        n = so_nhay(g, B4 + .15, E_500, 0, 500, 10) if g < B5 + .3 else so_nhay(g, E_200 - .75, E_200, 500, 200, 10); p = (mg @ [SX + .10, SAN + CAO - .05, SZ + .10, 1])[:3]
        the_go(F, p, dung_dua(g, E_500 if g < E_200 - .1 else E_200, .08, giat=.22), f'ghe_{n}', [str(n), 'GHE'], rong=.80, cao=.62, weights=[.70, .30], dai=.12, bg='#f0dfb4', fg='#5a1d12' if g < B5 + .3 else '#a31c12')
    chim = lambda i: 0. if g < B5 or XA[i][5] < .40 else 1. if g >= B6 else clip((g - (E_200 - .55) - (XA[i][5] - .4) * 1.0) / .75)
    sang = clip(1.75 - k, .25, 1.) * (1. if not B4 <= g < E_500 else sm(B4, E_500, g) * .7 + .3)
    ghe_xa(F, g, XA, tat=chim, den=sang, quang=0. if MAY.mo(g) else 1.)
    if g < B2 or g >= E_COI: F.pts.append((1.5, 3.55, 1.5, .75, .60, .46, 1.5))   # den phu am cho mat trau: nang o sau lung
    if B2 <= g < B6: F.pts.append((2.0, 1.35, 1.9, .62, .46, .42, 1.9))   # den phu cho nua mat toi cua di Vit
    MAY.dat(F, g); F.shadow = (.5, 1.7, .2, 3.6)
    return r

MAY = duong_may(
    doc=[
        D(0, 'can', (.62, 3.30, 2.05), (.36, 2.98, -.38), (.58, 3.34, 2.20), (.36, 2.96, -.38), fov=36, vi='vào thẳng mặt trâu, chưa cho biết vì sao bị treo'),
        D(B2, 'toan', (1.55, 1.95, 5.9), (.80, 1.12, -.3), (1.45, 1.85, 5.5), (.80, 1.15, -.3), fov=44, vi='tụt xuống xuồng, thấy cây sào từ chỗ trâu đứng ngó lên', vong=(.5, 0, .6)),
        D(B3, 'trung', (1.05, 2.15, 3.3), (.74, 1.22, -.2), (.95, 2.05, 3.1), (.74, 1.18, -.2), fov=42, vi='tới gần để thấy khóm treo rồi khóm đầy sàn', lao=.28),
        D(BB, 'can', (-.15, 1.80, 2.75), (.38, .98, -.2), (-.10, 1.75, 2.55), (.38, .94, -.2), fov=42, vi='trượt sang bên bí để câu lặp có hình khác', lao=.28),
        D(B4, 'dai', (.85, 5.10, 3.0), (.66, 2.9, -2.6), (.92, 5.45, 3.6), (.68, 2.65, -3.1), fov=46, vi='vọt lên cao để thấy chợ đông tới đâu', vong=(0, .2, 1.2), lao=.40, ap=.003, net=THE),
        D((B5 + .17), 'toan', (.82, 4.95, 2.75), (.68, 2.75, -2.4), (.80, 4.85, 2.6), (.68, 2.75, -2.4), fov=46, vi='nhích lại thẻ số lúc chợ vơi, rồi gần đứng yên cho khoảng lặng', ap=.003, net=THE),
        D(B6, 'trung', (1.75, 2.45, 3.0), (.45, 2.10, -.38), (1.35, 3.65, 2.7), (.42, 3.15, -.38), fov=44, vi='bám theo trâu leo từ dưới lên đầu sào'),
        D(B7, 'toan', (1.10, 4.55, 3.7), (.42, 1.62, -.1), (1.05, 4.45, 3.5), (.42, 1.60, -.1), fov=50, vi='chúi xuống từ trên vai trâu: một người treo, một người ngó lên'),
        D(B8, 'can', (.58, 3.28, 1.95), (.35, 2.96, -.38), (.62, 3.38, 2.45), (.35, 2.92, -.38), fov=36, vi='về lại đúng khung mở đầu, nay đã hiểu vì sao có giá', vong=(.3, .5, 0)),
    ],
    ngang=[
        D(0, 'can', (1.45, 3.35, 1.75), (.78, 3.22, -.5), (1.40, 3.38, 1.92), (.78, 3.20, -.5), fov=30, vi='trâu lệch trái, chừa bên phải cho cả khúc sông'),
        D(B2, 'toan', (2.3, 1.65, 6.2), (.75, 1.38, -.5), (2.1, 1.6, 5.8), (.75, 1.40, -.5), fov=36, vi='tụt ngang mặt nước, thấy trọn ghe và cây sào', vong=(.6, 0, .4)),
        D(B3, 'trung', (2.35, 2.0, 3.2), (.80, 1.05, -.2), (2.2, 1.95, 3.0), (.80, 1.02, -.2), fov=36, vi='khóm bên phải, dì Vịt giữa, cùng một khung', lao=.28),
        D(BB, 'can', (-.75, 1.75, 2.9), (.30, .98, -.2), (-.65, 1.7, 2.7), (.30, .95, -.2), fov=36, vi='vòng sang mạn kia để bí nằm tiền cảnh', lao=.28),
        D(B4, 'dai', (-1.5, 4.95, 4.4), (.3, 2.75, -3.5), (-1.9, 5.3, 5.2), (.3, 2.5, -4.), fov=38, vi='vọt lên để đàn ghe trải kín bề ngang', vong=(0, .2, 1.2), lao=.40, ap=.003, net=THE),
        D((B5 + .17), 'toan', (-.9, 4.6, 3.3), (.25, 2.95, -3.), (-.8, 4.5, 3.1), (.25, 2.95, -3.), fov=36, vi='nhích lại thẻ số, bên trái chừa mặt sông trống dần', ap=.003, net=THE),
        D(B6, 'trung', (-1.35, 2.3, 3.0), (.60, 2.15, -.38), (-1.0, 3.45, 2.8), (.70, 2.95, -.38), fov=42, vi='leo cùng trâu, thấy mặt trời hửng sau lưng'),
        D(B7, 'toan', (2.2, 4.3, 3.7), (.75, 1.72, -.1), (2.05, 4.2, 3.5), (.75, 1.70, -.1), fov=46, vi='chúi xuống: trâu bên trên, dì Vịt bên dưới, cùng một khung'),
        D(B8, 'can', (1.30, 3.28, 1.75), (.72, 3.14, -.5), (1.42, 3.40, 2.3), (.80, 3.08, -.5), fov=31, vi='về lại khung mở đầu, thêm bờ sông đã sáng', vong=(.3, .5, 0)),
    ], rung=[(E_SAO, .35), (E_K2, .3), (E_B2, .35), (E_20, .45)])

@shot(0)
def s01(t, g, F): the_gioi(F, g)
@shot(B2)
def s02(t, g, F): the_gioi(F, g)
@shot(B3)
def s03(t, g, F): the_gioi(F, g)
@shot(B4)
def s04(t, g, F): the_gioi(F, g)
@shot(B5)
def s05(t, g, F): the_gioi(F, g)
@shot(B6)
def s06(t, g, F): the_gioi(F, g)
@shot(B7)
def s07(t, g, F): the_gioi(F, g)
@shot(B8)
def s08(t, g, F): the_gioi(F, g)
def bia(t, g, F): the_gioi(F, E_20 + .9)
