/* khuon-canh.js: khuon dung canh cho composition HyperFrames, rut tu video "Thi tran De Mai" (05/12/2026).
 *
 * Muc dich: agent dung canh chi viet tung canh bang cac ham co san (nhan, vat mang luat, may quay, nhan vat)
 * thay vi tu viet lai tien ich, tu canh vi tri va do zoom. May quay tu giu cac vat quan trong trong vung an
 * toan (duoi dai tieu de, tren dai phu de, cach mep khung), nen khong con loi chu de tieu de hay vat bi cat mep.
 *
 * Thuong khong nap tay: scripts/khuon_canh.py sinh index.html co san khoi nay. Script thuong (khong phai module),
 * dat window.KhuonCanh. Can gsap va chu-boi-canh.js nap truoc.
 *
 * Tao (khoi ANIMATION, sau khi co tl):
 *   const K = KhuonCanh.tao({ tl, T, DUR, W, CASTING, rong: 1080, cao: 1920 });
 *   W: moc tung tu cua tung canh { s01: [["Ở", 0.12], ["thị", 0.31], ...] } (giay tinh tu dau hinh cua canh)
 *   CASTING: { "<ma nhan vat>": { skin, skinTheoCanh, tinhCach, limbs } } (khuon_canh.py doc tu casting.json)
 *
 * Thoi gian (giay tinh tu dau canh, tru khi ghi khac):
 *   K.m(id, "cụm từ", lan)  moc cua cum tu trong phu de cua canh (lan: lan xuat hien thu may, mac dinh 1)
 *   K.at(id, giay)          doi sang giay tren ca video, chan khong vuot qua cuoi canh
 *   K.VIS[id]               thoi luong hinh cua canh
 * Lop cua canh: K.lop(id) -> { bk (sau nhan vat), fr (truoc nhan vat), hd (tieu de) }
 * Phan tu (toa do px trong khung, goc tren trai):
 *   K.box(cha, x, y, w, h, css, html)     K.svg(cha, x, y, w, h, "<path .../>", viewBox)
 *   K.nhan(cha, cx, y, "CHỮ", { co, rong, mau, nen, vien })   nhan chu co khung, cx la tam ngang; tu ghi data-giu
 *   K.bongNoi(cha, cx, y, "ĐỂ MAI", { lech })                  bong bong loi co duoi
 *   K.vatLuat(cha, { x, y, rong, cao, hinh: "da"|"bang"|"<svg trong>", so, donVi, coSo })
 *       -> v (v.el, v.bang); v.dem(t, den, d) so chay; v.dat(t, so) doi so ngay; v.vo(t) vo mot goc; v.tan(t) tan het
 * Chuyen dong (t la giay tren ca video, thuong la K.at(id, K.m(id, "từ"))):
 *   K.hien(el, t, d, tu)  K.an(el, t, d)  K.di(el, t, d, tu, den, ease)  K.nay(el, t, s)  K.rung(el, t)
 *   K.bui(cha, x, y, t, { n, r, mau })  K.lapLanh(cha, x, y, t, r)
 * May quay:
 *   K.cam(id, [[giay, zoom, fx, fy], ...], { giu: [phan tu hoac [x, y, w, h], ...] })
 *       moi canh quay giu toi canh quay sau, day nhe 3,5%; (fx, fy) la diem dua ve giua khung.
 *       giu: vat phai nam tron trong vung an toan K.VUNG; may tu doi vi tri, giam zoom neu can.
 *       Mac dinh giu moi phan tu co data-giu trong lop bk va fr cua canh. Gioi han zoom tinh theo khung bao
 *       cua TAT CA vat giu (hai nhan o hai ben cung duoc giu), voi nhan() chi tinh phan chu co khung.
 *       nguoi: true (moi nhan vat cua canh) hoac [k1, k2] de giu them nhan vat theo chieu ngang. Dung cho
 *       nguoi dung yen: lay cho dat ban dau, goi K.nv truoc K.cam, bo qua nguoi bat dau ngoai khung.
 * Nhan vat (chibi):
 *   const k = K.nv(id, "anh-khoa", x, y, scale, huong)   chi ton tai trong canh id; skin va tinh cach lay tu CASTING
 *   k.luc(giay, (c) => c.walkTo(700))                     hen viec (c la nhan vat chibi)
 *   K.dungNhanVat(C) goi trong khoi SETUP (khuon_canh.py tu chen).
 * Moi tween dung fromTo voi immediateRender: false nen tua toi lui cho cung ket qua.
 */
(function () {
  "use strict";
  var O = "#3b2620";
  var DA = "M52 6 L128 2 L172 34 L198 96 L184 162 L138 196 L62 198 L18 168 L2 108 L16 44 Z";

  function tao(o) {
    var tl = o.tl, T = o.T, DUR = o.DUR, W = o.W || {}, CASTING = o.CASTING || {};
    var RONG = o.rong || 1080, CAO = o.cao || 1920, doc = CAO > RONG;
    // Vung an toan: duoi dai tieu de, tren dai phu de (do tren template chibi), cach mep trai phai
    var VUNG = o.vung || (doc ? { tren: 360, duoi: 1360, le: 40 } : { tren: 220, duoi: 840, le: 60 });
    var ids = Object.keys(T), VIS = {}, LOP = {};
    ids.forEach(function (id, i) {
      VIS[id] = (i + 1 < ids.length ? T[ids[i + 1]] : DUR) - T[id];
      var sec = document.getElementById("sc-" + id);
      LOP[id] = sec ? { bk: sec.querySelector(".bk"), fr: sec.querySelector(".fr"), hd: sec.querySelector(".hd") } : null;
    });
    var lop = function (id) { if (!LOP[id]) throw new Error("khong co canh " + id); return LOP[id]; };

    // ---------- thoi gian ----------
    var sach = function (s) { return s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}.]+/gu, "").replace(/\.+$/, ""); };
    function m(id, cum, lan) {
      lan = lan || 1;
      var ws = W[id] || [], q = cum.split(" ").map(sach);
      for (var i = 0; i + q.length <= ws.length; i++)
        if (q.every(function (x, j) { return sach(ws[i + j][0]) === x; }) && --lan === 0) return ws[i][1];
      throw new Error("khong thay tu '" + cum + "' o " + id);
    }
    var at = function (id, rel) { return T[id] + Math.max(0, Math.min(rel, VIS[id] - 0.05)); };

    // ---------- phan tu ----------
    function box(p, x, y, w, h, css, html) {
      var d = document.createElement("div");
      Object.assign(d.style, { position: "absolute", left: x + "px", top: y + "px", width: w + "px",
        height: h == null ? "auto" : h + "px" }, css || {});
      d.innerHTML = html || "";
      p.appendChild(d);
      return d;
    }
    function svg(p, x, y, w, h, inner, vb) {
      return box(p, x, y, w, h, {}, '<svg width="100%" height="100%" viewBox="' + (vb || "0 0 " + w + " " + h) +
        '" preserveAspectRatio="none" style="display:block;overflow:visible">' + inner + "</svg>");
    }
    function nhan(p, cx, y, txt, op) {
      op = op || {};
      var w = op.rong || 700, co = op.co || 56;
      var d = box(p, cx - w / 2, y, w, null, { textAlign: "center" },
        '<span data-giu="" style="display:inline-block;font-weight:800;font-size:' + co + "px;line-height:1.15;color:" + (op.mau || "#1b1b1b") +
        ";background:" + (op.nen || "#fff") + ";border:7px solid " + (op.vien || O) + ";border-radius:" + (op.bo == null ? 22 : op.bo) +
        'px;padding:8px 24px;white-space:pre-line;text-align:center">' + txt + "</span>");
      d.setAttribute("data-nhan", "");   // data-giu nam o span: khung giu om sat chu, khong tinh phan trong
      return d;
    }
    function bongNoi(p, cx, y, txt, op) {
      op = op || {};
      var co = op.co || 64, w = op.rong || 640;
      var d = nhan(p, cx, y, txt, { co: co, mau: op.mau || "#c8102e", rong: w, bo: 60 });
      if (op.duoi !== false) svg(d, w / 2 - 30 + (op.lech || 0), co * 1.15 + 26, 60, 50, '<path d="M4 0 L56 0 L18 46 Z" fill="#fff" stroke="' + O + '" stroke-width="7"/>');
      return d;
    }

    // ---------- chuyen dong ----------
    function hien(el, t, d, tu) {
      d = d || 0.3; tu = tu || { scale: 0.5 };
      el.style.opacity = "0";
      var den = { opacity: 1, duration: d, ease: "back.out(1.7)", immediateRender: false };
      var f = Object.assign({ opacity: 0 }, tu);
      for (var k in tu) den[k] = /^scale/.test(k) ? 1 : 0;
      tl.fromTo(el, f, den, t);
      return el;
    }
    var an = function (el, t, d) { tl.fromTo(el, { opacity: 1 }, { opacity: 0, duration: d || 0.2, ease: "power1.in", immediateRender: false }, t); };
    var di = function (el, t, d, a, b, ease) { tl.fromTo(el, a, Object.assign({ duration: d, ease: ease || "power2.inOut", immediateRender: false }, b), t); };
    var nay = function (el, t, s) { s = s || 1.18; di(el, t, 0.16, { scale: 1 }, { scale: s }, "power2.out"); di(el, t + 0.17, 0.22, { scale: s }, { scale: 1 }); };
    // rung bang xPercent de khong de len x cua may quay
    function rung(el, t) {
      var v = function (i) { return i <= 0 || i >= 8 ? 0 : (i % 2 ? 1.6 : -1.6) * (1 - i / 9); };
      for (var i = 0; i < 8; i++) di(el, t + i * 0.05, 0.049, { xPercent: v(i) }, { xPercent: v(i + 1) }, "none");
    }
    function bui(p, x, y, t, op) {   // bui tan, tat dinh
      op = op || {};
      var n = op.n || 18, R = op.r || 130, mau = op.mau || "#b9b2a8";
      for (var i = 0; i < n; i++) {
        var a = i * 2.399963, rr = R * (0.35 + 0.65 * ((i * 7) % 11) / 11), s = 18 + ((i * 5) % 7) * 6;
        var d = box(p, x - s / 2, y - s / 2, s, s, { borderRadius: "50%", background: mau, opacity: 0 });
        di(d, t + (i % 5) * 0.025, 0.75, { x: 0, y: 0, scale: 0.6, opacity: 0.95 },
          { x: Math.cos(a) * rr, y: Math.sin(a) * rr * 0.8 + 30, scale: 1.25, opacity: 0 }, "power2.out");
      }
    }
    function lapLanh(p, x, y, t, r) {
      r = r || 200;
      for (var i = 0; i < 9; i++) {
        var a = i * 0.7 + 0.3, s = 36 + (i % 3) * 18;
        var d = svg(p, x + Math.cos(a) * r - s / 2, y + Math.sin(a) * r * 0.7 - s / 2, s, s,
          '<path d="M20 0 L25 15 L40 20 L25 25 L20 40 L15 25 L0 20 L15 15 Z" fill="#ffd54a" stroke="#a86f00" stroke-width="2"/>', "0 0 40 40");
        hien(d, t + (i % 4) * 0.12, 0.3);
      }
    }

    // ---------- vat mang luat: hinh + bang so ----------
    function soVN(v, dv) { return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (dv || ""); }
    function vatLuat(p, op) {
      var w = op.rong || 400, h = op.cao || w * 0.8, dv = op.donVi == null ? " KÝ" : op.donVi, co = op.coSo || Math.round(w / 7);
      var hinh = op.hinh || "da";
      var inner = hinh === "da"
        ? '<path d="' + DA + '" fill="' + (op.mau || "#8d8a86") + '" stroke="' + O + '" stroke-width="7" stroke-linejoin="round"/>' +
          '<path d="M60 40 L110 28 L120 52 L70 60 Z" fill="#fff" opacity="0.35"/><path d="M140 150 L120 130 L150 112 M40 120 L70 132" fill="none" stroke="' + O + '" stroke-width="4"/>'
        : hinh === "bang"
          ? '<rect x="4" y="4" width="192" height="192" rx="18" fill="' + (op.mau || "#f4ead2") + '" stroke="' + O + '" stroke-width="7"/>'
          : hinh;
      var el = svg(p, op.x, op.y, w, h, inner, "0 0 200 200");
      el.setAttribute("data-giu", "");
      var bang = null, gt = { v: op.so || 0 };
      if (op.so != null) {
        bang = box(el, 0, h * 0.36, w, null, { textAlign: "center" },
          '<span style="display:inline-block;font-weight:800;font-size:' + co + 'px;line-height:1.1;color:#ffe14d;background:#1b1b1b;' +
          'border:5px solid #fff;border-radius:14px;padding:4px 18px">' + soVN(op.so, dv) + "</span>");
      }
      var sp = bang && bang.firstChild;
      var v = { el: el, bang: bang };
      v.dem = function (t, den, d) {
        if (!sp) return v;
        var tu = gt.v; gt.v = den;
        var q = { v: tu };
        tl.fromTo(q, { v: tu }, { v: den, duration: d || 0.6, ease: "power1.out", immediateRender: false,
          onUpdate: function () { sp.textContent = soVN(q.v, dv); } }, t);
        return v;
      };
      v.dat = function (t, so) { return v.dem(t, so, 0.01); };
      v.vo = function (t) { bui(p, op.x + w * 0.2, op.y + h * 0.75, t, { n: 12, r: w * 0.3 }); rung(el, t); return v; };
      v.tan = function (t) { bui(p, op.x + w / 2, op.y + h / 2, t, { n: 24, r: w * 0.55 }); an(el, t + 0.05, 0.35); return v; };
      return v;
    }

    // ---------- may quay ----------
    var san = document.getElementById("stage");
    function hop(x) {   // phan tu hoac [x, y, w, h] -> [x, y, w, h] trong toa do canh (truoc khi zoom)
      if (Array.isArray(x)) return x;
      if (x.hasAttribute("data-nhan")) x = x.firstChild;
      // Canh chua hien (display none) thi khong do duoc: tam hien an canh de do, roi tra lai
      var sec = x.closest("section"), cu = sec ? sec.style.display : null, cuV = sec ? sec.style.visibility : null;
      if (sec) { sec.style.display = "block"; sec.style.visibility = "hidden"; }
      var l = 0, t = 0;
      for (var e = x; e && !e.classList.contains("bk") && !e.classList.contains("fr"); e = e.offsetParent) { l += e.offsetLeft; t += e.offsetTop; }
      var r = [l, t, x.offsetWidth, x.offsetHeight];
      if (sec) { sec.style.display = cu; sec.style.visibility = cuV; }
      return r;
    }
    // khung bao {x0, x1} (ngang) va {y0, y1} (doc) cua moi thu phai giu; chieu nao khong co thi de null
    function khungBao(hops, ngang) {
      var u = { x0: null, x1: null, y0: null, y1: null };
      var them = function (k0, k1, a, b) {
        u[k0] = u[k0] == null ? a : Math.min(u[k0], a);
        u[k1] = u[k1] == null ? b : Math.max(u[k1], b);
      };
      hops.forEach(function (r) { them("x0", "x1", r[0], r[0] + r[2]); them("y0", "y1", r[1], r[1] + r[3]); });
      ngang.forEach(function (r) { them("x0", "x1", r[0], r[1]); });
      return u;
    }
    function vitri(s, fx, fy, ty, u) {
      var le = VUNG.le, rongV = RONG - 2 * le, caoV = VUNG.duoi - VUNG.tren;
      if (u.x0 != null) s = Math.max(1, Math.min(s, rongV / (u.x1 - u.x0)));
      if (u.y0 != null) s = Math.max(1, Math.min(s, caoV / (u.y1 - u.y0)));
      var x = RONG / 2 - s * fx, y = (ty == null ? fy : ty) - s * fy;
      var kep = function () { x = Math.min(0, Math.max(RONG * (1 - s), x)); y = Math.min(0, Math.max(CAO * (1 - s), y)); };
      kep();
      if (u.x0 != null) {
        var L = x + s * u.x0, R = x + s * u.x1;
        if (L < le) x += le - L; else if (R > RONG - le) x -= R - (RONG - le);
      }
      if (u.y0 != null) {
        var Tp = y + s * u.y0, B = y + s * u.y1;
        if (Tp < VUNG.tren) y += VUNG.tren - Tp; else if (B > VUNG.duoi) y -= B - VUNG.duoi;
      }
      kep();
      return { scale: s, x: x, y: y };
    }
    // be ngang uoc luong cua chibi: 78 px moi ben o scale 1
    function beNgang(id, nguoi) {
      var ds = nguoi === true ? NV.filter(function (r) { return r.id === id; }) : (nguoi || []);
      return ds.filter(function (r) { return r.x > 0 && r.x < RONG; }).map(function (r) {
        return [Math.max(VUNG.le, r.x - 78 * r.s), Math.min(RONG - VUNG.le, r.x + 78 * r.s)];
      });
    }
    function cam(id, canh, op) {
      op = op || {};
      var L = lop(id), els = [L.bk, L.fr, san].filter(Boolean);
      var giu = op.giu || Array.prototype.slice.call(L.bk.querySelectorAll("[data-giu],[data-bay]")).concat(Array.prototype.slice.call(L.fr.querySelectorAll("[data-giu],[data-bay]")));
      var u = khungBao(giu.map(hop).filter(function (r) { return r[2] > 0 && r[3] > 0; }), beNgang(id, op.nguoi));
      canh.forEach(function (c, i) {
        var t0 = c[0], s = c[1], fx = c[2] == null ? RONG / 2 : c[2], fy = c[3] == null ? CAO / 2 : c[3], ty = c[4];
        var t1 = i + 1 < canh.length ? canh[i + 1][0] : VIS[id];
        var a = vitri(s, fx, fy, ty, u), b = vitri(a.scale * 1.035, fx, fy, ty, u);
        tl.fromTo(els, a, Object.assign(b, { duration: Math.max(0.01, t1 - t0 - 0.002), ease: "none", immediateRender: false }), T[id] + t0);
      });
    }

    // ---------- nhan vat ----------
    var NV = [];
    function nv(id, ma, x, y, s, huong) {
      var cs = CASTING[ma];
      if (!cs) throw new Error("nhan vat " + ma + " khong co trong casting.json");
      var r = { id: id, ma: ma, x: x, y: y, s: s, dir: huong || 1, viec: [] };
      r.luc = function (rel, fn) { r.viec.push([rel, fn]); return r; };
      NV.push(r);
      return r;
    }
    function dungNhanVat(C) {
      NV.forEach(function (r) {
        var cs = CASTING[r.ma], i = ids.indexOf(r.id);
        var from = T[r.id], until = i + 1 < ids.length ? T[ids[i + 1]] : DUR + 5;
        var skin = (cs.skinTheoCanh && cs.skinTheoCanh[r.id]) || cs.skin;
        var o2 = { x: r.x, y: r.y, scale: r.s, dir: r.dir, from: from, until: until };
        if (cs.limbs) o2.limbs = cs.limbs;
        if (cs.tinhCach) o2.tinhCach = cs.tinhCach;
        if (skin && skin !== "goc") o2.skin = skin;
        var c = C.add(r.ma, o2);
        var up = c.update;   // chi mo phong khi dang hien: render nhanh hon voi nhieu canh
        c.update = function (t, dt, sp) { if (t >= from - 0.05 && t < until + 0.05) up.call(c, t, dt, sp); };
        r.viec.forEach(function (v) { C.at(at(r.id, v[0]), function () { v[1](c); }); });
      });
    }

    return { VUNG: VUNG, VIS: VIS, ids: ids, lop: lop, m: m, at: at, box: box, svg: svg, nhan: nhan, bongNoi: bongNoi,
      hien: hien, an: an, di: di, nay: nay, rung: rung, bui: bui, lapLanh: lapLanh, vatLuat: vatLuat, soVN: soVN,
      cam: cam, nv: nv, dungNhanVat: dungNhanVat, O: O };
  }

  window.KhuonCanh = { tao: tao };
})();
