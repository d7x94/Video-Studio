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
 * Net but do tren giay to va tay hop cam vat (canh chen goc nguoi cam), them o 1.37.0:
 *   const k = ChuBoiCanh.khoanh(cha, { x: 300, y: 600, rong: 260, cao: 90 });          // vong khoanh do (net ve tay)
 *   const g = ChuBoiCanh.gachChan(cha, { x: 120, y: 760, rong: 340 });                  // gach chan do, nghieng nhe
 *   ChuBoiCanh.khoanhQuanh(cha, elDom, { mau })  /  ChuBoiCanh.gachChanQuanh(cha, elDom)   // net tu theo khung cua phan tu co san
 *   const q = ChuBoiCanh.khungQuet(cha, { x: 240, y: 700, rong: 600, cao: 380, so: 7000000, donVi: "đ", tienTo: "≈ " });
 *   ChuBoiCanh.quet(tl, q, t)                   // bon goc khep vao, the hien ra, so chay tu 0
 *   const s = ChuBoiCanh.saoNo(cha, { x: 300, y: 1200, co: 360 });   // sao no hoat hinh khi vat nang cham san
 *   ChuBoiCanh.no(tl, s, t)                     // bung ra 0,07 giay, giu 0,2 giay, mo di
 *   ChuBoiCanh.ve(tl, k, t, 0.45)               // net ve dan tu dau net, khong hien dot khi chua toi gio
 *   const d = ChuBoiCanh.tayHop(cha, { x: 160, y: 700, rong: 760, vat: "dien-thoai", kieu: "phim",
 *                                      dong: ["Giao hàng không", "thành công."], nhan: "Khách không nghe máy." });
 *   ChuBoiCanh.len(tl, d, t)                    // hai tay hop truot len tu duoi khung cam vat
 *   ChuBoiCanh.bam(tl, d, t)                    // ngon cai bam: vat nhun xuong roi len, man hinh nhay
 *   vat: "dien-thoai" (kieu: "phim" | "cam-ung") hoac "hop-hang" ({ nhan: "THU HỘ", dong: ["09•• ••• 279"] }).
 *   nen: true them lop toi kin canh cung vong sang sau vat (hinh chen); ve/len/bam xu ly ca lop nen.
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


  /* ---- Net but do va tay hop (1.37.0) ---- */
  var SVGNS = "http://www.w3.org/2000/svg";
  var ROT = "#d62828";

  // Phan tu SVG chua mot net, ve bang stroke-dashoffset (pathLength = 1) nen khong do do dai bang layout.
  function netSvg(cha, o, w, h, d) {
    var el = khung(cha, o, w);
    el.style.height = h + "px";
    el.style.pointerEvents = "none";
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("width", w); svg.setAttribute("height", h);
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.style.overflow = "visible";
    var path = document.createElementNS(SVGNS, "path");
    path.setAttribute("d", d);
    path.setAttribute("pathLength", "1");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", o.mau || ROT);
    path.setAttribute("stroke-width", String(o.day || 7));
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("stroke-dasharray", "1 2");
    path.setAttribute("stroke-dashoffset", "1.05");   // nua chu ky dau nam trong khoang trong: chua hien gi
    svg.appendChild(path);
    el.appendChild(svg);
    el._path = path;
    el._thoiGian = 0.45;
    return el;
  }

  /* Vong khoanh do quanh mot chu hoac so: net ve tay, vong thu hai lech nhe, dau va cuoi khong khop nhau.
     Khong dung ngau nhien: cung thong so cho cung hinh. */
  function khoanh(cha, o) {
    o = o || {};
    var w = o.rong || 240, h = o.cao || 90, pad = o.day || 7;
    var cx = w / 2, cy = h / 2, rx = w / 2 - pad, ry = h / 2 - pad;
    var vong = o.vong || 1.1, n = 64, pts = [];
    for (var i = 0; i <= n; i++) {
      var u = i / n, a = -2.2 + u * vong * 2 * Math.PI;
      var lech = 1 + 0.035 * Math.sin(3 * a + 0.6) + 0.02 * Math.sin(5 * a + 1.3) + 0.07 * u;
      pts.push((cx + rx * lech * Math.cos(a)).toFixed(1) + " " + (cy + ry * lech * Math.sin(a)).toFixed(1));
    }
    var el = netSvg(cha, o, w, h, "M " + pts.join(" L "));
    el.className = "cbc-khoanh";
    el._thoiGian = 0.5;
    return el;
  }

  /* Gach chan do duoi mot cum chu: net hoi nghieng, hoi lan song; hai: true ve them net thu hai ngan hon. */
  function gachChan(cha, o) {
    o = o || {};
    var w = o.rong || 300, nghieng = o.nghieng === undefined ? -4 : o.nghieng, day = o.day || 7;
    var h = Math.abs(nghieng) + 3 * day + 14;
    var y0 = h / 2 - nghieng / 2, n = 40, p1 = [];
    for (var i = 0; i <= n; i++) {
      var u = i / n;
      p1.push((u * w).toFixed(1) + " " + (y0 + nghieng * u + 2.2 * Math.sin(u * 9 + 0.4)).toFixed(1));
    }
    var d = "M " + p1.join(" L ");
    if (o.hai) {
      var p2 = [];
      for (var j = n; j >= Math.round(n * 0.2); j--) {
        var v = j / n;
        p2.push((v * w).toFixed(1) + " " + (y0 + nghieng * v + 2.2 * Math.sin(v * 9 + 0.4) + day * 1.6).toFixed(1));
      }
      d += " L " + p2.join(" L ");
    }
    var el = netSvg(cha, o, w, h, d);
    el._y0 = y0;
    el.className = "cbc-gach-chan";
    el._thoiGian = 0.35;
    return el;
  }

  /* Khung (px, goc tren trai la goc cua `cha`) cua mot phan tu DOM co san, vd <span id="dieu2"> tren to giay. */
  function hopCua(cha, el) {
    var a = cha.getBoundingClientRect(), b = el.getBoundingClientRect();
    if (!b.width) console.warn("[chu-boi-canh] phan tu rong hoac dang display:none, khong do duoc");
    return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height };
  }

  /* Khoanh do quanh mot phan tu (khong phai tu dat toa do). Goi sau khi chu da xep xong (font da nap), cha khong bi
     display:none va khong bi scale; tren tay quay (transform: rotate) thi khung la khung bao ngoai. */
  function khoanhQuanh(cha, el, o) {
    o = o || {};
    var r = hopCua(cha, el), le = o.le === undefined ? 18 : o.le;
    var oo = {}; for (var k in o) oo[k] = o[k];
    oo.x = r.x - le; oo.y = r.y - le * 0.55; oo.rong = r.w + 2 * le; oo.cao = r.h + le * 1.1;
    return khoanh(cha, oo);
  }

  /* Gach chan do ngay duoi mot phan tu. */
  function gachChanQuanh(cha, el, o) {
    o = o || {};
    var r = hopCua(cha, el);
    var oo = {}; for (var k in o) oo[k] = o[k];
    oo.x = r.x - 6; oo.y = 0; oo.rong = r.w + 12;
    var g = gachChan(cha, oo);
    g.style.top = (r.y + r.h - 4 - g._y0) + "px";
    return g;
  }

  /* Ve net dan ra tu dau net trong `thoiGian` giay (mac dinh theo loai net). */
  function ve(tl, el, t, thoiGian) {
    var p = el._path;
    tl.fromTo(p, { attr: { "stroke-dashoffset": 1.05 } },
      { attr: { "stroke-dashoffset": 0 }, duration: thoiGian || el._thoiGian, ease: "power1.inOut", immediateRender: false }, t);
    return tl;
  }

  function hopDiv(css) {
    return dat(document.createElement("div"), css);
  }

  /* Tay hop cam vat tu goc nguoi cam (canh chen). Chi la khoi HTML, vien den day cho hop net nhan vat. */
  function tayHop(cha, o) {
    o = o || {};
    var w = o.rong || 760, H = Math.round(w * 1.3), vien = Math.max(6, Math.round(w * 0.012)) + "px solid #1b1b1b";
    var da = o.da || "#b97b3f", ao = o.ao || "#1f2f4f", vat = o.vat || "dien-thoai";
    var el = khung(cha, o, w);
    el.className = "cbc-tay-hop";
    el.style.height = H + "px";
    if (o.nen) {
      var nen = hopDiv({ position: "absolute", left: "0", top: "0", width: "100%", height: "100%",
        background: "radial-gradient(circle at 50% 55%, rgba(255,255,255,0.14) 0, rgba(0,0,0,0.86) 62%)" });
      nen.className = "cbc-nen";
      cha.insertBefore(nen, el);
      el._nen = nen;
    }
    // Hai canh tay: cong tay ao dam o duoi, canh tay mau go ben tren, xoe vao giua
    function canhTay(ben) {
      var g = ben === "trai" ? 1 : -1;
      var tay = hopDiv({ position: "absolute", bottom: "-6%", width: (w * 0.22) + "px", height: (H * 0.74) + "px",
        left: ben === "trai" ? (w * 0.02) + "px" : "auto", right: ben === "phai" ? (w * 0.02) + "px" : "auto",
        transformOrigin: "50% 100%", transform: "rotate(" + (g * 17) + "deg)" });
      tay.appendChild(hopDiv({ position: "absolute", left: "0", right: "0", bottom: "0", height: "58%", background: ao, border: vien, borderRadius: "14px" }));
      tay.appendChild(hopDiv({ position: "absolute", left: "8%", right: "8%", top: "0", height: "48%", background: da, border: vien, borderRadius: "12px" }));
      el.appendChild(tay);
      canh.push(tay);
    }
    var canh = [];
    canhTay("trai"); canhTay("phai");
    el._canh = canh; el._dai = H * 0.74;
    // Vat o giua
    var cv = hopDiv({ position: "absolute", left: (w * 0.2) + "px", top: (H * 0.02) + "px", width: (w * 0.6) + "px",
      height: (H * 0.8) + "px" });
    var co = o.co || Math.round(w * 0.052);
    if (vat === "hop-hang") {
      var hop = hopDiv({ position: "absolute", left: "0", right: "0", top: "14%", bottom: "0", background: "#c8924f", border: vien,
        borderRadius: "10px", overflow: "hidden" });
      hop.appendChild(hopDiv({ position: "absolute", left: "42%", width: "16%", top: "0", bottom: "0", background: "rgba(240,224,190,0.85)" }));
      var nhan = hopDiv({ position: "absolute", left: "10%", right: "10%", top: "20%", background: "#fbf7ee", border: "3px solid #1b1b1b",
        padding: "10px 12px", fontFamily: FONT, fontWeight: "800", fontSize: co + "px", color: "#1b1b1b", lineHeight: "1.2", textAlign: "center" });
      var tieuDe = hopDiv({ background: "#c8102e", color: "#fff", padding: "2px 8px", marginBottom: "8px", letterSpacing: "1px" });
      tieuDe.textContent = String(o.nhan || "").normalize("NFC");
      nhan.appendChild(tieuDe);
      (o.dong || []).forEach(function (d) {
        var dg = hopDiv({ fontWeight: "600", fontSize: Math.round(co * 0.8) + "px" });
        dg.textContent = String(d).normalize("NFC");
        nhan.appendChild(dg);
      });
      hop.appendChild(nhan);
      cv.appendChild(hop);
      el._vat = hop;
    } else {
      var phim = o.kieu === "phim";
      var than = hopDiv({ position: "absolute", left: "0", right: "0", top: "0", bottom: "0", background: "#232323", border: vien,
        borderRadius: Math.round(w * 0.06) + "px" });
      var man = hopDiv({ position: "absolute", left: "9%", right: "9%", top: "6%", height: phim ? "46%" : "86%", background: o.nenMan || "#eef2ea",
        borderRadius: "10px", border: "3px solid #0c0c0c", overflow: "hidden", fontFamily: FONT, color: "#111",
        padding: "10px 12px", fontSize: co + "px", lineHeight: "1.25", fontWeight: "600" });
      var thanh = hopDiv({ height: Math.round(co * 0.5) + "px", background: o.mauThanh || "#2a8f4e", margin: "-10px -12px 10px", });
      man.appendChild(thanh);
      (o.dong || []).forEach(function (d) {
        var dg = hopDiv({});
        dg.textContent = String(d).normalize("NFC");
        man.appendChild(dg);
      });
      if (o.nhan) {
        var nh = hopDiv({ marginTop: "8px", padding: "6px 8px", background: "#fdecec", border: "3px solid " + ROT, color: ROT,
          fontWeight: "800", borderRadius: "8px", textAlign: "center" });
        nh.textContent = String(o.nhan).normalize("NFC");
        man.appendChild(nh);
      }
      than.appendChild(man);
      if (phim) {
        for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) {
          than.appendChild(hopDiv({ position: "absolute", left: (14 + c * 26) + "%", top: (60 + r * 9) + "%", width: "20%", height: "6.5%",
            background: "#4a4a4a", borderRadius: "8px", border: "2px solid #0c0c0c" }));
        }
      }
      cv.appendChild(than);
      el._vat = than; el._man = man;
    }
    el.appendChild(cv);
    // Hai ban tay hop ngay duoi vat, de len canh tay
    function banTay(ben) {
      var b = hopDiv({ position: "absolute", top: (H * 0.64) + "px", width: (w * 0.17) + "px", height: (w * 0.15) + "px",
        left: ben === "trai" ? (w * 0.14) + "px" : "auto", right: ben === "phai" ? (w * 0.14) + "px" : "auto",
        background: da, border: vien, borderRadius: "12px" });
      el.appendChild(b);
      ban.push(b);
    }
    var ban = [];
    banTay("trai"); banTay("phai");
    el._ban = ban; el._cv = cv;
    return el;
  }

  /* Hai tay truot len tu duoi khung (kem lop nen neu co). */
  function len(tl, el, t, thoiGian) {
    var d = thoiGian || 0.45;
    el.style.opacity = "0";
    tl.fromTo(el, { opacity: 0, y: 320 }, { opacity: 1, y: 0, duration: d, ease: "power3.out", immediateRender: false }, t);
    if (el._nen) {
      el._nen.style.opacity = "0";
      tl.fromTo(el._nen, { opacity: 0 }, { opacity: 1, duration: d, ease: "power1.out", immediateRender: false }, t);
    }
    return tl;
  }

  /* Canh tay lac nhe (tay run, can bang vat): canh tay xoay quanh cong tay, ban tay truot theo, tro ve cho cu.
     o.bienDo: do xoay (do, mac dinh 4); o.nhip: so nhip lac (mac dinh 2); o.thoiGian: tong giay (mac dinh 0.8). */
  function lac(tl, el, t, o) {
    o = o || {};
    var a = o.bienDo == null ? 4 : o.bienDo, n = Math.max(1, Math.round(o.nhip || 2)), d = (o.thoiGian || 0.8) / (2 * n);
    el._canh.forEach(function (c, i) {
      var g = i === 0 ? 1 : -1;
      tl.fromTo(c, { rotation: g * 17 }, { rotation: g * (17 + a), duration: d, yoyo: true, repeat: 2 * n - 1, ease: "sine.inOut", immediateRender: false }, t);
    });
    el._ban.forEach(function (b, i) {
      var g = i === 0 ? 1 : -1;
      tl.fromTo(b, { x: 0 }, { x: -g * a * 2.4, duration: d, yoyo: true, repeat: 2 * n - 1, ease: "sine.inOut", immediateRender: false }, t);
    });
    return tl;
  }

  /* Nang vat len (dua sat mat nguoi xem): canh tay dung thang hon va dai ra, ban tay va vat di len dy px.
     o.dy: do nang (mac dinh 90); o.thoiGian: giay (mac dinh 0.5); o.ha: neu co, ha xuong lai sau chung ay giay giu. */
  function nang(tl, el, t, o) {
    o = o || {};
    var dy = o.dy == null ? 90 : o.dy, d = o.thoiGian || 0.5, k = 1 + dy / el._dai;
    el._canh.forEach(function (c, i) {
      var g = i === 0 ? 1 : -1;
      tl.fromTo(c, { rotation: g * 17, scaleY: 1 }, { rotation: g * 12, scaleY: k, duration: d, ease: "power2.inOut", immediateRender: false }, t);
    });
    var lenCung = [el._cv].concat(el._ban);
    tl.fromTo(lenCung, { y: 0 }, { y: -dy, duration: d, ease: "power2.inOut", immediateRender: false }, t);
    if (o.ha != null) {
      var t2 = t + d + o.ha;
      el._canh.forEach(function (c, i) {
        var g = i === 0 ? 1 : -1;
        tl.to(c, { rotation: g * 17, scaleY: 1, duration: d, ease: "power2.inOut", immediateRender: false }, t2);
      });
      tl.to(lenCung, { y: 0, duration: d, ease: "power2.inOut", immediateRender: false }, t2);
    }
    return tl;
  }

  /* Bam ngon cai: vat nhun xuong roi len; man hinh nhay mot nhip. */
  function bam(tl, el, t) {
    var v = el._vat;
    if (el._ban) tl.fromTo(el._ban[1], { y: 0 }, { y: 10, duration: 0.09, yoyo: true, repeat: 1, ease: "power1.inOut", immediateRender: false }, t);
    tl.fromTo(v, { y: 0 }, { y: 16, duration: 0.09, yoyo: true, repeat: 1, ease: "power1.inOut", immediateRender: false }, t);
    if (el._man) {
      tl.fromTo(el._man, { opacity: 1 }, { opacity: 0.55, duration: 0.06, yoyo: true, repeat: 1, immediateRender: false }, t + 0.03);
    }
    return tl;
  }

  /* ---- Khung quet co so va sao no (1.39.0) ---- */
  var VANG = "#f5b800";

  /* Khung quet: bon goc vang bao quanh mot vung (chong phieu, mot vat), kem the gia tri phia duoi.
     o.the: chu co dinh, hoac o.so (kem o.donVi, o.tienTo vd "≈ ") de so chay khi quet. */
  function khungQuet(cha, o) {
    o = o || {};
    var w = o.rong || 600, h = o.cao || 360, d = o.day || 12, L = Math.round(Math.min(w, h) * 0.22), mau = o.mau || VANG;
    var el = khung(cha, o, w);
    el.className = "cbc-khung-quet";
    el.style.height = h + "px";
    var goc = [["left", "top"], ["right", "top"], ["left", "bottom"], ["right", "bottom"]];
    el._goc = goc.map(function (g) {
      var c = dat(document.createElement("div"), { position: "absolute", width: L + "px", height: L + "px" });
      c.style[g[0]] = "0"; c.style[g[1]] = "0";
      c.style["border" + (g[0] === "left" ? "Left" : "Right") + "Width"] = d + "px";
      c.style["border" + (g[1] === "top" ? "Top" : "Bottom") + "Width"] = d + "px";
      c.style.borderStyle = "solid"; c.style.borderColor = "transparent";
      c.style["border" + (g[0] === "left" ? "Left" : "Right") + "Color"] = mau;
      c.style["border" + (g[1] === "top" ? "Top" : "Bottom") + "Color"] = mau;
      el.appendChild(c);
      return c;
    });
    var the = dat(document.createElement("div"), {
      position: "absolute", left: "50%", top: (h + 18) + "px", transform: "translateX(-50%)", whiteSpace: "nowrap",
      background: mau, color: "#1b1b1b", fontWeight: "800", fontSize: (o.co || 64) + "px", padding: "6px 26px",
      borderRadius: "10px", border: "4px solid #1b1b1b", boxShadow: "0 6px 0 rgba(0,0,0,0.25)" });
    el._tienTo = String(o.tienTo || "").normalize("NFC");
    el._donVi = o.donVi === undefined ? "" : o.donVi;
    el._so = o.so;
    el._the = the;
    the.textContent = o.so !== undefined ? el._tienTo + soVN(0, el._donVi) : String(o.the || "").normalize("NFC");
    el.appendChild(the);
    return el;
  }

  /* Quet: bon goc khep tu ngoai vao (co gian ra roi ve cho), the hien ra; neu co o.so thi so chay tu 0. */
  function quet(tl, el, t, thoiGian) {
    var d = thoiGian || 0.5;
    el.style.opacity = "0";
    tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: "none", immediateRender: false }, t);
    el._goc.forEach(function (c, i) {
      var dx = (i % 2 ? 1 : -1) * 70, dy = (i < 2 ? -1 : 1) * 70;
      tl.fromTo(c, { x: dx, y: dy }, { x: 0, y: 0, duration: d * 0.7, ease: "power3.out", immediateRender: false }, t);
    });
    tl.fromTo(el._the, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2.4)",
      immediateRender: false }, t + d * 0.6);
    if (el._so !== undefined) {
      var p = { v: 0 }, the = el._the, tt = el._tienTo, dv = el._donVi;
      tl.fromTo(p, { v: 0 }, { v: el._so, duration: d, ease: "power2.out", immediateRender: false,
        onUpdate: function () { the.textContent = tt + soVN(p.v, dv); } }, t + d * 0.6);
    }
    return tl;
  }

  /* Sao no kieu hoat hinh (vat nang cham san): da giac nhieu mui vang, vien den, ba net rung quanh. */
  function saoNo(cha, o) {
    o = o || {};
    var co = o.co || 360, c = co / 2, mui = o.mui || 12, pts = [];
    for (var i = 0; i < mui * 2; i++) {
      var a = Math.PI * i / mui, r = (i % 2 ? 0.52 : 1) * c * (i % 4 === 0 ? 1 : 0.86);
      pts.push((c + r * Math.cos(a)).toFixed(1) + "," + (c + r * Math.sin(a)).toFixed(1));
    }
    var el = khung(cha, o, co);
    el.className = "cbc-sao-no";
    el.style.height = co + "px";
    el.style.pointerEvents = "none";
    var svg = document.createElementNS(SVGNS, "svg");
    svg.setAttribute("width", co); svg.setAttribute("height", co); svg.setAttribute("viewBox", "0 0 " + co + " " + co);
    svg.style.overflow = "visible";
    var da = document.createElementNS(SVGNS, "polygon");
    da.setAttribute("points", pts.join(" "));
    da.setAttribute("fill", o.mau || "#ffe14d"); da.setAttribute("stroke", "#1b1b1b"); da.setAttribute("stroke-width", "8");
    da.setAttribute("stroke-linejoin", "round");
    svg.appendChild(da);
    for (var k = 0; k < 3; k++) {
      var b = Math.PI * (0.18 + k * 0.33) , l = document.createElementNS(SVGNS, "line");
      l.setAttribute("x1", (c + Math.cos(b) * c * 1.08).toFixed(1)); l.setAttribute("y1", (c + Math.sin(b) * c * 1.08).toFixed(1));
      l.setAttribute("x2", (c + Math.cos(b) * c * 1.32).toFixed(1)); l.setAttribute("y2", (c + Math.sin(b) * c * 1.32).toFixed(1));
      l.setAttribute("stroke", "#1b1b1b"); l.setAttribute("stroke-width", "9"); l.setAttribute("stroke-linecap", "round");
      svg.appendChild(l);
    }
    el.appendChild(svg);
    el.style.opacity = "0";
    return el;
  }

  /* No: bung ra nhanh (0,06 giay), nhun nhe, mo di sau khoang `giu` giay (mac dinh 0,2). */
  function no(tl, el, t, giu) {
    var g = giu || 0.2;
    tl.fromTo(el, { opacity: 1, scale: 0.15, rotation: -8 }, { opacity: 1, scale: 1.12, rotation: 3, duration: 0.07,
      ease: "power2.out", immediateRender: false }, t);
    tl.to(el, { scale: 1, rotation: 0, duration: 0.08, ease: "power1.inOut", immediateRender: false }, t + 0.07);
    tl.to(el, { opacity: 0, duration: 0.1, ease: "power1.in", immediateRender: false }, t + 0.07 + g);
    return tl;
  }

  window.ChuBoiCanh = { bien: bien, manHinh: manHinh, titBao: titBao, hien: hien, roiChu: roiChu, demSo: demSo,
                        rung: rung, soVN: soVN, khoanh: khoanh, gachChan: gachChan, khoanhQuanh: khoanhQuanh, gachChanQuanh: gachChanQuanh, ve: ve,
                        tayHop: tayHop, len: len, lac: lac, nang: nang, bam: bam,
                        khungQuet: khungQuet, quet: quet, saoNo: saoNo, no: no };
})();
