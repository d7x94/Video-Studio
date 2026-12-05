/* chu-boi-canh.js: chu va so nam trong boi canh (bien cam, man hinh so, tit bao) cho composition HyperFrames.
 *
 * Dung cho bien the "quy luat ky la" cua ho so ke-chuyen (luat phai hien thanh chu hoac so tren hinh),
 * dung duoc o moi kieu hinh. Script thuong (khong phai module), dat window.ChuBoiCanh. Can gsap nap truoc.
 *   <script src="gsap.min.js"></script>
 *   <script src="chu-boi-canh.js"></script>
 *
 * Tao phan tu (toa do px trong khung 1080x1920 hoac 1920x1080, goc tren trai cua phan tu):
 *   const b = ChuBoiCanh.bien(cha, { chu: "CẤM ĐỔ RÁC", x: 240, y: 520, rong: 600 });
 *   const m = ChuBoiCanh.manHinh(cha, { x: 280, y: 700, giaTri: 0, donVi: "đ" });
 *   const p = ChuBoiCanh.titBao(cha, { ten: "TIN SỚM", tit: "Tiêu đề bài báo", phu: "Thứ Hai" });
 * Hen gio tren timeline chinh (t tinh bang giay tren ca video, vd T.s03 + 0.4):
 *   ChuBoiCanh.hien(tl, b, t)                   // nay vao: phong to nhe, hien ro trong 0,35 giay
 *   ChuBoiCanh.roiChu(tl, b, t, "RÁC")          // cac chu cua cum "RÁC" tren bien roi xuong va mo di
 *   ChuBoiCanh.demSo(tl, m, t, 500000, 0.8)     // so tren man hinh chay toi 500.000 trong 0,8 giay
 *   ChuBoiCanh.rung(tl, m, t)                   // rung manh 0,4 giay (vuot tran, coi bao)
 * cha: phan tu chua (thuong la <section class="clip scene"> cua canh, de chu chi hien trong canh do).
 * Moi tween dung tl.fromTo voi immediateRender: false nen tua toi lui (render tung khung) cho cung ket qua.
 * Chu hien thi viet tieng Viet co dau, NFC (inject.py chuan hoa ca index.html).
 */
(function () {
  "use strict";
  var FONT = '"Be Vietnam Pro", sans-serif';

  function dat(el, css) {
    for (var k in css) el.style[k] = css[k];
    return el;
  }

  function khung(cha, o, w) {
    var el = document.createElement("div");
    dat(el, { position: "absolute", left: (o.x || 0) + "px", top: (o.y || 0) + "px", width: w + "px",
              fontFamily: FONT, transform: "rotate(" + (o.xoay || 0) + "deg)", transformOrigin: "50% 50%" });
    cha.appendChild(el);
    return el;
  }

  function soVN(v, donVi) {
    var s = Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return s + (donVi || "");
  }

  /* Bien cam / bien hieu: nen sang, vien dam, chu dam. Moi ky tu mot <span> de roiChu lam roi tung chu. */
  function bien(cha, o) {
    o = o || {};
    var w = o.rong || 600, mau = o.mau || "#c8102e";
    var el = khung(cha, o, w);
    el.className = "cbc-bien";
    var mat = dat(document.createElement("div"), {
      background: o.nen || "#fdfbf6", border: (o.day || 14) + "px solid " + (o.vien || mau), borderRadius: "10px",
      padding: "26px 30px", textAlign: "center", color: mau, fontWeight: "800", fontSize: (o.co || 72) + "px",
      lineHeight: "1.15", boxShadow: "0 10px 0 rgba(0,0,0,0.18)" });
    var dong = String(o.chu || "").normalize("NFC").split("\n");
    var vt = 0;
    // Moi tu mot khoi khong ngat dong (chu chi xuong dong o dau cach), moi ky tu mot <span data-i> trong khoi
    dong.forEach(function (d, i) {
      if (i) { mat.appendChild(document.createElement("br")); vt += 1; }
      d.split(" ").forEach(function (tu, j) {
        if (j) { mat.appendChild(document.createTextNode(" ")); vt += 1; }
        var khoi = dat(document.createElement("span"), { display: "inline-block", whiteSpace: "nowrap" });
        Array.from(tu).forEach(function (ch) {
          var sp = document.createElement("span");
          sp.textContent = ch;
          sp.dataset.i = String(vt++);
          dat(sp, { display: "inline-block" });
          khoi.appendChild(sp);
        });
        mat.appendChild(khoi);
      });
    });
    el.appendChild(mat);
    if (o.chan !== false) {
      el.appendChild(dat(document.createElement("div"), {
        width: "22px", height: (o.caoChan || 260) + "px", margin: "0 auto", background: o.mauChan || "#5b6470" }));
    }
    el._chu = dong.join("\n");
    return el;
  }

  /* Man hinh so (may tinh tien, dong ho dem): nen toi, so phat sang. */
  function manHinh(cha, o) {
    o = o || {};
    var w = o.rong || 520;
    var el = khung(cha, o, w);
    el.className = "cbc-man-hinh";
    dat(el, { background: o.vo || "#5d6168", borderRadius: "18px", padding: "18px" });
    var so = dat(document.createElement("div"), {
      background: o.nen || "#101418", borderRadius: "10px", padding: "18px 10px", textAlign: "center",
      color: o.mau || "#3cff7a", fontWeight: "800", fontSize: (o.co || 110) + "px", lineHeight: "1.1",
      textShadow: "0 0 18px " + (o.mau || "#3cff7a"), whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" });
    el.appendChild(so);
    el._so = so;
    el._donVi = o.donVi === undefined ? "đ" : o.donVi;
    el._giaTri = o.giaTri || 0;
    so.textContent = o.chuDau !== undefined ? o.chuDau : soVN(el._giaTri, el._donVi);
    return el;
  }

  /* Tit bao: ten bao, tieu de lon, dong phu. */
  function titBao(cha, o) {
    o = o || {};
    var w = o.rong || 820;
    var el = khung(cha, o, w);
    el.className = "cbc-tit-bao";
    dat(el, { background: "#f4f1ea", padding: "26px 34px 30px", boxShadow: "0 14px 30px rgba(0,0,0,0.25)", color: "#1b1b1b" });
    el.appendChild(dat(document.createElement("div"), {
      borderBottom: "5px solid " + (o.mau || "#c8102e"), color: o.mau || "#c8102e", fontWeight: "800",
      fontSize: "46px", paddingBottom: "8px", marginBottom: "16px" })).textContent = String(o.ten || "").normalize("NFC");
    el.appendChild(dat(document.createElement("div"), {
      fontWeight: "800", fontSize: (o.co || 58) + "px", lineHeight: "1.15" })).textContent = String(o.tit || "").normalize("NFC");
    if (o.phu) {
      el.appendChild(dat(document.createElement("div"), {
        fontWeight: "400", fontSize: "30px", marginTop: "14px", color: "#555" })).textContent = String(o.phu).normalize("NFC");
    }
    return el;
  }

  /* An tu dau, nay vao o giay t. Tua lui truoc t thi tween tra ve gia tri dau (an). */
  function hien(tl, el, t, thoiGian) {
    el.style.opacity = "0";
    tl.fromTo(el, { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: thoiGian || 0.35, ease: "back.out(2)", immediateRender: false }, t);
    return tl;
  }

  /* Lam roi cac ky tu cua cum `cum` (lan xuat hien dau tien) tren bien. */
  function roiChu(tl, el, t, cum, thoiGian) {
    cum = String(cum).normalize("NFC");
    var chu = el._chu || "", vt = chu.indexOf(cum);
    if (vt < 0) { console.warn("[chu-boi-canh] khong thay cum '" + cum + "' tren bien '" + chu + "'"); return tl; }
    var ds = [];
    for (var i = vt; i < vt + cum.length; i++) {
      var sp = el.querySelector('span[data-i="' + i + '"]');
      if (sp && sp.textContent.trim()) ds.push(sp);
    }
    ds.forEach(function (sp, k) {
      tl.fromTo(sp, { y: 0, rotation: 0, opacity: 1 },
        { y: 420, rotation: (k % 2 ? 1 : -1) * (25 + 10 * k), opacity: 0, duration: thoiGian || 0.7,
          ease: "power2.in", immediateRender: false }, t + 0.08 * k);
    });
    return tl;
  }

  /* So tren man hinh chay tu gia tri dang co (theo thu tu hen gio) toi `den`. */
  function demSo(tl, el, t, den, thoiGian) {
    var tu = el._giaTri, p = { v: tu }, so = el._so, dv = el._donVi;
    tl.fromTo(p, { v: tu }, { v: den, duration: thoiGian || 0.8, ease: "power2.out", immediateRender: false,
      onUpdate: function () { so.textContent = soVN(p.v, dv); } }, t);
    el._giaTri = den;
    return tl;
  }

  function rung(tl, el, t, thoiGian) {
    var d = thoiGian || 0.4, n = 8;
    for (var i = 0; i < n; i++) {
      tl.fromTo(el, { x: 0 }, { x: (i % 2 ? -1 : 1) * 14 * (1 - i / n), duration: d / n / 2, yoyo: true, repeat: 1,
        ease: "sine.inOut", immediateRender: false }, t + i * d / n);
    }
    return tl;
  }

  window.ChuBoiCanh = { bien: bien, manHinh: manHinh, titBao: titBao, hien: hien, roiChu: roiChu, demSo: demSo,
                        rung: rung, soVN: soVN };
})();
