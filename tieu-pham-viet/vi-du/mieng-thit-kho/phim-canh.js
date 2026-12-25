// phim-canh.js - "Ai an mieng thit kho?" (video mau cua tieu-pham-viet). K(a, b) = gia tri cho kho doc, kho ngang.
const DAP = .16;                                   // ngoai dap va xuong ban
const CHI = KT('c04') + 1.05;                      // meo bat dau chi
const TRUNG = CHI + 1.3;                           // chi dung ngoai: cu lat 1
const ROT = BD('c05') - .75;                       // mieng thit rot xuong ban
const O1 = KT('c06') + .72, O2 = O1 + .5;          // meo o, nha hot vit: cu lat 2
const HET = BD('c07');
const X = { ba: K(-480, -800), ti: K(-190, -430), ngoai: K(395, 375), muop: K(66, 0), noi: K(-160, -250) };
const nay = t => t > DAP && t < DAP + .3 ? 34 * Math.sin(Math.PI * (t - DAP) / .3) : t > HET + .1 && t < HET + .36 ? 24 * Math.sin(Math.PI * (t - HET - .1) / .26) : 0;
const roi = (t, t0, x0, y0, x1, y1, cao, d = .42) => { const u = clamp((t - t0) / d); return [lerp(x0, x1, u), lerp(y0, y1, u) - 4 * cao * u * (1 - u)]; };

dungPhim({
  boi: 'bep', bo: { den: [K(60, 60), K(-1010, -905), 1.1], ngay: '25', tienCanh: K([[-790, 430, 1]], [[-1270, 190, 1.05]]) }, nhac: 'vui',
  tong: [[0, 'am']],
  lat: [{ vat: 'khăn rằn phồng một cục, miếng thịt rớt ra', cai: 1.2, tra: ROT }, { vat: 'hai má con Mướp phồng, nhả hai hột vịt', cai: Q('c03', 'con mướp'), tra: O1 }],
  lang: [[KT('c04') + .05, TRUNG], [KT('c06') + .12, O1 - .04]], nen: [[0, 60, 'room', .5], [0, 60, 'chim', .5]],
  vai: {
    ngoai: { nv: VAI.baNgoai(), dau: { x: X.ngoai, quay: -.45, phongKhan: 1, mat: 'gao', tayT: [-230, -300, 'chi', Math.PI + .1], tayP: [186, -532, 'cam', -1.6], cam: { tay: 'P', ve: g => VAT.va(g) } }, dien: [
      [DAP - .1, { tayP: [70, -258, 'cam', .3], nghieng: -.07, nen: .06 }, { d: .1, nay: 2.2 }],
      [Q('c01', 'đứa nào') - .08, { tayT: [-206, -542, 'chi', -Math.PI / 2 - .1], quay: -.25, nghieng: -.05, nen: 0 }, { da: true }],
      [KT('c01') + .12, { tayT: 'chamKhan', nghieng: 0, quay: -.35, gat: .3 }, { d: .2 }],
      [BD('c04') - .28, { tayT: 'chongCam', quay: -.5, gat: 0 }], [BD('c04') - .02, { tayT: [-196, -546, 'chi', Math.PI - .35], nghieng: -.07, quay: -.6, gat: .5 }, { da: .16 }],
      [CHI + .1, { mat: 'nghi', nghieng: -.04, quay: -.6, gat: .2 }, { d: .3, em: 1 }], [CHI + .78, { mat: 'dacy', quay: -.5, tayT: 'hong', nghieng: .03 }],
      [TRUNG + .14, { mat: 'soc', nghieng: .06, quay: -.3, tayT: 'tuVe', nen: -.05 }, { d: .12, nay: 3 }], [ROT + .34, { gat: 1.2, mat: { goc: 'soc', ly: 1 }, phongKhan: 0 }, { d: .14 }],
      [BD('c05') - .2, { gat: 0, quay: -.2, tayT: 'chongCam', nghieng: .05, nen: 0, mat: 'guong' }], [Q('c05', 'thử') - .1, { ngoeo: -.12, tayT: 'xoeNgang' }],
      [O1 + .25, { mat: 'soc', tayT: 'tuVe', ngoeo: 0 }], [HET - .22, { mat: 'gian', tayP: [190, -530, 'cam', -1.55], nghieng: .1, quay: -.55 }, { d: .2, em: 1 }], [HET - .02, { mat: 'gao', tayT: [-250, -330, 'chi', Math.PI], tayP: [80, -258, 'cam', .3], nghieng: -.08, quay: -.5 }, { d: .12, nay: 2.4 }],
    ] },
    ba: { nv: VAI.ba(), dau: { x: X.ba, quay: .55, mat: 'soc', tayT: 'tuVe', tayP: 'tuVe', nhay: 0 }, dien: [
      [DAP + .06, { nen: -.03 }, { nhay: 60, d: .12 }], [BD('c02') - .06, { tayP: [K(116, 184), K(-300, -318), 'chi', K(-.2, -.08)], tayT: 'hong', quay: .7, nghieng: .06, thu: 1 }, { da: .18 }], [BD('c03') - .1, { thu: 0 }, { em: 1, d: .02 }], [BD('c03') + .1, { tayP: 'tuVe', quay: .4, nghieng: -.07, tayT: 'tuVe' }],
      [CHI + .1, { mat: 'soc', nghieng: -.12, tayP: 'omMa', tayT: 'omMa', quay: .5 }, { nhay: 36 }], [CHI + .62, { mat: 'cuoi', nghieng: 0, tayP: 'tuVe', tayT: 'buong' }, { d: .2 }], [TRUNG + .2, { mat: 'soc', quay: .8 }],
      [BD('c05') + .35, { tayP: 'chongCam', tayT: 'hong', quay: .55, nghieng: .03 }, { em: 1, d: .3 }], [O1 + .2, { mat: 'soc', tayP: 'buong' }], [HET + .3, { mat: 'cuoi', tayP: 'omMa', nghieng: -.08 }, { nhay: 30 }] ] },
    ti: { nv: VAI.ti(), dau: { x: X.ti, quay: .5, mat: 'soc', tayT: 'tuVe', tayP: 'tuVe' }, dien: [
      [DAP + .1, { nen: -.03 }, { nhay: 80, d: .12 }], [BD('c02') + .1, { quay: -.6, nghieng: .07 }], [BD('c03') - .06, { tayT: [-262, -420, 'chi', Math.PI + .3], tayP: 'hong', quay: -.7, nghieng: -.05 }, { da: .16 }],
      [Q('c03', 'con mướp') - .12, { tayP: [276, -300, 'chi', .1], tayT: 'buong', quay: .7, nghieng: .08 }, { da: .1 }], [BD('c04') + .2, { tayP: 'thuTruoc', tayT: 'thuTruoc', nghieng: 0 }],
      [CHI + .5, { mat: 'soc', tayP: 'omMa', tayT: 'omMa', nen: .08 }, { nhay: 30 }], [CHI + 1.02, { mat: 'vui', tayP: 'tuVe', tayT: 'buong', nen: 0 }], [TRUNG + .24, { mat: 'soc', quay: .8 }],
      [BD('c05') + .45, { tayT: 'thuTruoc', tayP: 'thuTruoc', quay: .6 }, { em: 1, d: .3 }], [BD('c06') - .1, { tayP: [175, -262, 'chi', .9], tayT: 'chongCam', gat: .6, quay: .25 }], [Q('c06', 'hai cái') - .1, { quay: .5, gat: 0, ngoeo: .1 }], [O1 + .16, { mat: 'soc', ngoeo: 0 }], [HET + .36, { mat: 'cuoi', tayP: [210, -400, 'chi', -.2], tayT: 'thuTruoc' }, { nhay: 40 }] ] },
    muop: { nv: VAI.muop(), dau: { x: X.muop, y: -138, s: .86, thu: 70, phong: 1, mat: 'tinh', quay: .1 }, dien: [
      [DAP + .02, { mat: 'tinh' }, { nhay: 46, dNhay: .3, d: .05 }], [Q('c03', 'con mướp') + .16, { mat: { goc: 'tinh', lx: -1 }, quay: -.35 }, { d: .22, em: 1 }], [KT('c03') + .12, { mat: { goc: 'tinh', mo: .32 }, quay: 0 }, { d: .3, em: 1 }],
      [BD('c04') + .3, { mat: 'tinh', quay: .55, gat: -.5 }], [KT('c04') + .3, { mat: { goc: 'tinh', lx: -1 }, quay: -.2, gat: 0 }, { d: .16 }], [KT('c04') + .72, { mat: { goc: 'tinh', lx: 1 }, quay: .2 }, { d: .16 }],
      [CHI, { tayT: [-196, -268, 'nam'], quay: -.7, mat: { goc: 'khinh', lx: -1 } }, { d: .14 }], [CHI + .46, { tayT: [-184, -176, 'nam'], quay: -.55 }, { d: .14 }], [CHI + .92, { tayT: null, quay: 0, mat: { goc: 'nham' } }, { d: .1 }],
      [TRUNG - .1, { tayP: [200, -276, 'nam'], quay: .75, mat: { goc: 'khinh', lx: 1 }, tai: 0 }, { d: .1, nay: 2.6 }], [BD('c05') + .2, { tayP: null, quay: 0, mat: 'tinh' }, { d: .2 }], [KT('c06') + .05, { mat: { goc: 'tinh', mo: .75, lx: 0 }, quay: 0 }],
      [O1 - .3, { nen: .1, mat: { goc: 'guong', mohoi: .8 }, tai: .5 }, { d: .22, em: 1 }], [O1 - .02, { nen: -.07, mat: { goc: 'soc', xam: 0, mm: .95, mohoi: 0, mo: .5 }, phong: .5, tai: 1 }, { d: .07 }], [O2 - .03, { phong: 0, nen: -.05, mat: { goc: 'soc', xam: 0, mm: .9, mohoi: 0, mo: .8 } }, { d: .06 }], [O2 + .28, { nen: 0, mat: 'guong', tai: .7, tayP: [96, -222, 'dem'] }, { d: .14 }],
      [HET + .12, { mat: 'soc', nen: -.1, tai: 1, tayP: null }, { nhay: 110, dNhay: .36, d: .08 }], [HET + .5, { x: K(-900, -1500), quay: -1, nghieng: -.16, duoi: 1, mat: { goc: 'soc', xam: 0 } }, { d: .5, deu: 1, da: .1 }],
    ] },
  },
  vat: [
    { thu: 60, ve: g => dat(g, K(40, -40), 130, 1, g => VAT.ban(g, K(1060, 1420))) },
    { thu: 62, ve: (g, t) => dat(g, X.noi, -128 - nay(t), .92, g => VAT.noiThitKho(g, t, { trung: [], thit: [[-84, -96, 1], [-22, -108, .95], [62, -92, 1]] })) },
    { thu: 66, ve: (g, t) => dat(g, K(-370, -560), -128 - nay(t - .03) * 1.3, .95, g => VAT.chen(g, { com: 1 })) }, { thu: 67, ve: (g, t) => dat(g, K(-390, -720), -116 - nay(t - .05) * 1.5, .95, g => VAT.dua(g)) },
    { thu: 80, tu: ROT, ve: (g, t) => { const [x, y] = roi(t, ROT, X.ngoai + 30, -330, X.ngoai - 60, -150, 60, .32), u = seg(t, ROT + .32, ROT + .5); dat(g, x, y - 26 * Math.sin(Math.PI * u), 1.25, g => { g.rotate(t < ROT + .32 ? (t - ROT) * 12 : 0); const e = t > ROT + .32 && t < ROT + .42 ? .3 : 0; g.scale(1 + e, 1 - e); VAT.thit(g); }); } },
    ...[[O1, K(-40, -170), 0], [O2, K(290, 210), 1]].map(([t0, x1, can]) => ({ thu: 82, tu: t0, ve: (g, t) => { const [x, y] = roi(t, t0, X.muop + 6, -286, lerp(X.muop, x1, .62), -112, 90, .3), l = eout(seg(t, t0 + .3, t0 + 1.1)); dat(g, lerp(x, x1, l), y - (t < t0 + .5 ? 16 * Math.sin(Math.PI * seg(t, t0 + .3, t0 + .5)) : 0) - nay(t), 1.15, g => { g.translate(0, -26); g.rotate((x1 < X.muop ? -1 : 1) * (seg(t, t0, t0 + .3) * 3 + l * 5)); g.translate(0, 26); VAT.hotVit(g, { can }); }); } })),
  ],
  canh: [
    { t: 0, y: 'Mất miếng thịt, ngoại mở phiên tòa', viec: 'Ngoại đập vá xuống bàn, cả nhà giật nảy', co: 'toàn rồi cận',
      may: { vi: 'dồn vào mặt ngoại khi câu than thành lời buộc tội', doc: [[0, { x: -30, y: -570, z: .88 }], [Q('c01', 'đứa nào') - .1, { x: 380, y: -480, z: 1.42, mo: 4 }, .3, 'giat']], ngang: [[0, { x: -200, y: -430, z: 1 }], [Q('c01', 'đứa nào') - .1, { x: 330, y: -520, z: 1.5, mo: 4 }, .3, 'giat']] },
      hieu: [{ k: 'va', t: DAP, x: X.ngoai + 215, y: -170, s: 1.1, tieng: 'bang', muc: 1 }, { k: 'rung', t: DAP, a: 30, d: .45 }, { k: 'chu', t: DAP, d: .75, chu: 'RẦM!', x: [.5, .5], y: [.17, .15], co: 210, rot: -.08 }, { k: 'tia', t: Q('c01', 'đứa nào'), d: .7, tieng: 'giat', muc: .55, r: .56 }] },
    { t: BD('c02') - .2, y: 'Đổ lỗi vòng tròn', viec: 'Ba chỉ Tí, Tí chỉ lại ba rồi chỉ con mèo', co: 'trung, kết cận mèo',
      may: { vi: 'lia theo ngón tay đổ lỗi: ba, Tí, con mèo', doc: [[0, { x: -350, y: -470, z: 1.24, mo: 4 }], [BD('c03') - .12, { x: -200, y: -425, z: 1.5 }, .24, 'giat'], [Q('c03', 'con mướp') - .1, { x: 66, y: -370, z: 2.05 }, .26, 'giat']], ngang: [[0, { x: -600, y: -510, z: 1.35, mo: 4 }], [BD('c03') - .12, { x: -470, y: -420, z: 1.6 }, .24, 'giat'], [Q('c03', 'con mướp') - .1, { x: 0, y: -310, z: 2.2 }, .26, 'giat']] },
      hieu: [{ k: 'toc', t: BD('c03') - .12, d: .26, tieng: 'whoosh', muc: .6 }, { k: 'toc', t: Q('c03', 'con mướp') - .1, d: .28, tieng: 'whoosh', muc: .6 }, { k: 'giatMinh', t: BD('c02') + .12, x: X.ti + 10, y: -640 }] },
    { t: BD('c04') - .32, y: 'Ngoại triệu nhân chứng', viec: 'Ngoại chồm qua bàn, chỉ tay vào mặt con mèo', co: 'trung hai người', tong: [[0, 'chieu']],
      may: { doc: [[0, { x: 245, y: -455, z: 1.3, mo: 4 }]], ngang: [[0, { x: 200, y: -485, z: 1.4, mo: 4 }]] }, hieu: [{ k: 'tia', t: BD('c04') + .02, d: .4, r: .6, a: .6, tieng: 'trong', muc: .6 }] },
    { t: KT('c04') + .1, y: 'Nhân chứng suy nghĩ rồi chỉ từng người', viec: 'Mèo liếc trái, liếc phải, chỉ ba, chỉ Tí, rồi quay phắt chỉ ngoại', co: 'cận rồi toàn', tong: [[0, 'xu']],
      roi: t => [lerp(X.muop, X.ngoai - 60, sm((t - TRUNG + .1) / .15)), -400, K(620, 760)], bo: { denSang: 1, den: [X.muop, K(-1010, -905), 1.1] },
      may: { vi: 'lùi ra cho thấy cả nhà nín thở theo cái chân mèo', doc: [[0, { x: 66, y: -370, z: 1.95, mo: 9 }], [CHI - .34, { x: -40, y: -570, z: .88, mo: 0 }, .34]], ngang: [[0, { x: 0, y: -310, z: 2.1, mo: 9 }], [CHI - .34, { x: -210, y: -430, z: 1.03, mo: 0 }, .34]] },
      hieu: [{ k: 'giatMinh', t: CHI + .1, d: .4, x: X.ba, y: -880, tieng: 'mo', muc: .8 }, { k: 'giatMinh', t: CHI + .56, d: .4, x: X.ti, y: -650, tieng: 'mo', muc: .8 }, { k: 'loe', t: TRUNG, a: .75, tieng: 'gong', muc: .75 }, { k: 'giatMinh', t: TRUNG + .04, x: X.ngoai + 10, y: -800, s: 1.2 }, { k: 'rung', t: TRUNG, a: 16 }] },
    { t: ROT - .28, y: 'Cú lật 1: chính quan tòa ăn vụng', viec: 'Miếng thịt rớt khỏi khăn rằn, ngoại cười trừ', co: 'cận', tong: [[0, 'am']],
      may: { doc: [[0, { x: 350, y: -430, z: 1.42, mo: 4 }]], ngang: [[0, { x: 300, y: -470, z: 1.46, mo: 4 }]] },
      hieu: [{ k: 'bui', t: ROT + .32, d: .5, x: X.ngoai - 60, y: -150, s: .45, n: 7, tieng: 'bep', muc: .9 }, { k: 'giot', t: ROT + .32, x: X.ngoai - 60, y: -170 }] },
    { t: BD('c06') - .16, y: 'Cả nhà chưa tha: còn hột vịt', viec: 'Hai cha con nheo mắt, Tí chỉ vào nồi không còn hột nào', co: 'trung hai người', tong: [[0, 'tuoi']],
      may: { doc: [[0, { x: -330, y: -450, z: 1.22, mo: 4 }]], ngang: [[0, { x: -520, y: -480, z: 1.38, mo: 4 }]] }, hieu: [{ k: 'hoi', t: Q('c06', 'hai cái'), d: 1, x: X.ti + K(150, 230), y: -700, tieng: 'boing', muc: .45 }] },
    { t: KT('c06') + .1, y: 'Cú lật 2: nhân chứng cũng có tội', viec: 'Mèo nén, ợ một tiếng, nhả ra hai hột vịt', co: 'đặc tả', tong: [[0, 'lanh'], [O1 - .02, 'tuoi', .06]],
      may: { doc: [[0, { x: 80, y: -345, z: 1.8, mo: 9 }]], ngang: [[0, { x: 10, y: -275, z: 1.95, mo: 9 }]] },
      hieu: [{ k: 'chu', t: O1, d: .7, chu: 'ỢỢỢ', x: [.72, .7], y: [.27, .24], co: 150, rot: .12, c: '#c8ff7a', c2: '#5fb53a', tieng: 'o', muc: 1 }, { k: 'va', t: O2, d: .28, x: X.muop + 20, y: -330, s: .42, tieng: 'poc', muc: .9 }] },
    { t: HET - .24, y: 'Tòa tuyên án, bị cáo bỏ chạy', viec: 'Ngoại hét, mèo phóng khỏi bàn, hai cha con cười bò', co: 'toàn', tong: [[0, 'do']],
      may: { vi: 'dồn về mặt ngoại làm cú chốt', doc: [[0, { x: -30, y: -560, z: .88 }], [TOTAL - .85, { x: 395, y: -430, z: 1.3 }, .35]], ngang: [[0, { x: -200, y: -430, z: 1.02 }], [TOTAL - .85, { x: 375, y: -520, z: 1.4 }, .35]] },
      hieu: [{ k: 'tia', t: HET, d: .55, r: .62, tieng: 'ngao', muc: .8 }, { k: 'rung', t: HET + .1, a: 26, d: .4 }, { k: 'va', t: HET + .1, x: X.ngoai + 215, y: -170, tieng: 'bang', muc: .8 }, { k: 'bui', t: HET + .5, x: X.muop, y: -130, vx: 140, s: 1.2, tieng: 'chay', muc: .9 }, { k: 'bui', t: HET + .68, x: X.muop - 260, y: -120, vx: 90, s: 1, n: 7 }, { k: 'khepTron', t: TOTAL - .72, d: .8, x: .5, y: [.42, .47], r: [330, 330] }] },
  ],
  tieng: [[DAP + .03, 'leng', .8], [ROT, 'truot', .5], [O1 + .3, 'thud', .35], [O1 + .34, 'lan', .45], [O2 + .3, 'thud', .35], [O2 + .34, 'lan', .4], [HET + .62, 'cuoi', .5], [CHI - .34, 'vu', .5]],
  bia: { t: TRUNG + .22, canh: { t: 0, tong: [[0, 'chieu']], roi: [X.ngoai - 80, -420, K(720, 900)], may: { doc: [[0, { x: 130, y: -640, z: 1.08, mo: 4 }]], ngang: [[0, { x: -60, y: -490, z: 1.2, mo: 4 }]] }, an: [] },
    ve: g => { g.fillStyle = lg(g, 0, 0, 0, H * .36, ['rgba(20,8,24,.8)', 'rgba(20,8,24,0)']); g.fillRect(0, 0, W, H * .36); chu(g, 'AI ĂN', W * K(.5, .43), H * K(.13, .1), K(150, 104), { c: '#ffffff', rot: -.03, lw2: 0 }); chu(g, 'MIẾNG THỊT KHO?', W * K(.5, .43), H * K(.21, .225), K(98, 104), { c: '#ffe04a', c2: '#ff8a1f', rot: -.03, lw2: 10 }); } },
});
