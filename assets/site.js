/* B&B Vita Premium — bbmasaj.com */
(function () {
  "use strict";
  var WA = "905432090392";
  var landingParams = new URLSearchParams(window.location.search);
  var fromGoogleAd = ["gclid", "gbraid", "wbraid"].some(function (name) {
    return Boolean(landingParams.get(name));
  });
  function wa(m) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(m); }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Only add the channel to the editable WhatsApp draft. Do not forward click identifiers.
  if (fromGoogleAd) {
    $$('a[href^="https://wa.me/' + WA + '"]').forEach(function (link) {
      if (link.id === "sGonder") return;
      var booking = new URL(link.href);
      if (booking.pathname !== "/" + WA) return;
      var message = booking.searchParams.get("text");
      if (!message) return;
      booking.searchParams.set("text", message + " Google reklamınızdan geldim.");
      link.href = booking.toString();
    });
  }

  // Düğme sayacı: çerez yok, kişisel bilgi yok. ?sayac=bizim bu cihazı sayım dışı bırakır, ?sayac=ac geri alır.
  try {
    var SAYAC = "https://dijitabela-sunucu.tailc24b89.ts.net/bbv-sayac";
    var no = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 12) + "00000000"; };
    var secim = landingParams.get("sayac");
    if (secim === "bizim") localStorage.setItem("bbvBizim", "1");
    if (secim === "ac") localStorage.removeItem("bbvBizim");
    if (fromGoogleAd) sessionStorage.setItem("bbvReklam", "1");
    var ziyaret = sessionStorage.getItem("bbvZiyaret");
    var yeniZiyaret = !ziyaret;
    if (yeniZiyaret) { ziyaret = no(); sessionStorage.setItem("bbvZiyaret", ziyaret); }
    var kuyruk = function () { try { return JSON.parse(localStorage.getItem("bbvKuyruk")) || []; } catch (e) { return []; } };
    var yolla = function (olay) {
      return fetch(SAYAC, { method: "POST", body: JSON.stringify(olay), keepalive: true, credentials: "omit", referrerPolicy: "no-referrer" })
        .then(function (c) { if (c.status >= 500 || c.status === 429) throw new Error("sayac"); });
    };
    // Önce kuyruğa yazılır, sunucu alınca silinir: bağlantı koparsa sonraki açılışta yeniden gider.
    var gonder = function (olay) {
      yolla(olay).then(function () {
        localStorage.setItem("bbvKuyruk", JSON.stringify(kuyruk().filter(function (x) { return x.i !== olay.i; })));
      }).catch(function () {});
    };
    var say = function (tur) {
      var olay = { tur: tur, i: no(), z: ziyaret, t: Date.now(), s: location.pathname, r: sessionStorage.getItem("bbvReklam") ? 1 : 0,
        d: localStorage.getItem("bbvBizim") || navigator.webdriver ? 1 : 0 };
      localStorage.setItem("bbvKuyruk", JSON.stringify(kuyruk().concat(olay).slice(-20)));
      gonder(olay);
    };
    kuyruk().forEach(gonder);
    if (yeniZiyaret) say("giris");
    document.addEventListener("click", function (e) {
      var a = e.isTrusted && e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      try {
        if (a.protocol === "tel:") say("arama");
        else if (a.hostname === "wa.me") say("whatsapp");
        else if (/(^|\.)google\.com$/.test(a.hostname) && a.pathname.indexOf("/maps/dir") === 0) say("yol");
      } catch (hata) {}
    }, true);
  } catch (hata) {}

  // üst bar
  var ust = $(".ust");
  if (ust) {
    var kay = function () { ust.classList.toggle("kaydi", window.scrollY > 8); };
    kay(); window.addEventListener("scroll", kay, { passive: true });
    var mb = $(".menu-btn");
    if (mb) mb.addEventListener("click", function () {
      var acik = ust.classList.toggle("acik");
      mb.setAttribute("aria-expanded", acik ? "true" : "false");
      mb.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
      document.body.style.overflow = acik ? "hidden" : "";
    });
    $$(".menu a").forEach(function (a) { a.addEventListener("click", function () {
      if (ust.classList.contains("acik")) { ust.classList.remove("acik"); mb.setAttribute("aria-expanded", "false"); mb.setAttribute("aria-label", "Menüyü aç"); document.body.style.overflow = ""; }
    }); });
  }

  // hizmet listesi: fotoğraf vitrini
  var vitrin = $(".vitrin");
  if (vitrin) {
    $$(".liste a[data-img]").forEach(function (a) {
      var goster = function () { $$("img", vitrin).forEach(function (i) { i.classList.toggle("on", i.dataset.img === a.dataset.img); }); };
      a.addEventListener("mouseenter", goster); a.addEventListener("focus", goster);
    });
  }

  // ağrı haritası
  var harita = $("#agri-haritasi");
  if (harita) {
    var H = window.BBV_HIZMET || {};
    var B = {
      boyun: { ad: "Boyun ve ense", neden: "Ekrana ve telefona eğik bakmak, uyku pozisyonu ya da soğuk; boyun tutulmasının ve ense sertliğinin en sık sebepleri.", h: [["boyun-omuz-masaji", "45–60 dk"], ["medikal-masaj", "60 dk"], ["klasik-rahatlatici-masaj", "60 dk"]] },
      omuz: { ad: "Omuzlar", neden: "Çanta taşımak, masa başı çalışma ve stres omuz kaslarında düğümlenme ve sertlik hissi yaratabilir.", h: [["boyun-omuz-masaji", "45–60 dk"], ["derin-doku-ve-tetik-nokta", "60 dk"], ["spor-masaji", "45–60 dk"]] },
      sirt: { ad: "Sırt ve kürek kemikleri arası", neden: "Öne eğik oturuş ve uzun direksiyon saatleri kürek kemikleri arasında yanma ve gerginlik yapabilir.", h: [["medikal-masaj", "60 dk"], ["derin-doku-ve-tetik-nokta", "60 dk"], ["sicak-tas-masaji", "60 dk"]] },
      bel: { ad: "Bel", neden: "Uzun oturma, ağır kaldırma ve hareketsizlik bel ve kalça çevresindeki kaslarda gerginlik ve tutulma yapabilir.", h: [["bel-agrisi-masaji", "60 dk"], ["medikal-masaj", "60 dk"], ["sicak-tas-masaji", "60 dk"]] },
      kalca: { ad: "Kalça ve leğen çevresi", neden: "Oturarak çalışmak ve koşu kalça kaslarını kısaltıp bele yük bindirebilir.", h: [["bel-agrisi-masaji", "60 dk"], ["derin-doku-ve-tetik-nokta", "60 dk"], ["spor-masaji", "45–60 dk"]] },
      bacak: { ad: "Bacaklar", neden: "Antrenman, uzun yürüyüş ya da ayakta çalışmak bacak kaslarında yorgunluk ve sertlik bırakabilir.", h: [["spor-masaji", "45–60 dk"], ["derin-doku-ve-tetik-nokta", "60 dk"], ["klasik-rahatlatici-masaj", "60 dk"]] },
      genel: { ad: "Tüm vücut, rahatlama", neden: "Belirli bir ağrınız yok ama yorgun ve gerginsiniz; amaç bedeni ve zihni birlikte gevşetmek.", h: [["klasik-rahatlatici-masaj", "60 dk"], ["sicak-tas-masaji", "60 dk"], ["cift-masaji", "60 dk · 2 kişi"]] }
    };
    var sec = { b: "bel", h: "bel-agrisi-masaji" };
    var ciplar = $("#ciplar");
    Object.keys(B).forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "cip"; b.textContent = B[k].ad; b.dataset.b = k; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { bolgeSec(k); });
      ciplar.appendChild(b);
    });
    $$(".bolge", harita).forEach(function (el) {
      el.addEventListener("click", function () { bolgeSec(el.dataset.b); });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bolgeSec(el.dataset.b); } });
    });
    var bolgeSec = function (k) {
      sec.b = k; sec.h = B[k].h[0][0];
      $$(".bolge", harita).forEach(function (el) { el.classList.toggle("on", el.dataset.b === k); });
      $$(".nokta", harita).forEach(function (el) { el.classList.toggle("on", el.dataset.n === k); });
      $$(".cip", ciplar).forEach(function (b) { var on = b.dataset.b === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      $("#sBaslik").textContent = B[k].ad;
      $("#sNeden").textContent = B[k].neden;
      var ol = $("#sOneriler"); ol.textContent = "";
      B[k].h.forEach(function (p, i) {
        var h = H[p[0]]; if (!h) return;
        var b = document.createElement("button");
        b.type = "button"; b.className = "oneri" + (i === 0 ? " on" : "");
        var im = document.createElement("img"); im.src = "assets/img/" + h.img + ".jpg"; im.alt = ""; im.width = 64; im.height = 64; im.loading = "lazy";
        var t = document.createElement("div");
        var bb = document.createElement("b"); bb.textContent = (i === 0 ? "Önerilen: " : "") + h.ad;
        var sp = document.createElement("span"); sp.textContent = h.k;
        t.appendChild(bb); t.appendChild(sp);
        var s = document.createElement("span"); s.className = "s"; s.textContent = p[1];
        b.appendChild(im); b.appendChild(t); b.appendChild(s);
        b.addEventListener("click", function () { sec.h = p[0]; $$(".oneri", ol).forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); mesaj(); });
        ol.appendChild(b);
      });
      mesaj();
    };
    var mesaj = function () {
      var s = +$("#sSiddet").value;
      $("#sSiddetD").textContent = s + "/10";
      var bay = $$(".bf").some(function (c) { return c.checked; });
      var risk = bay || s >= 9;
      $("#sUyari").classList.toggle("on", risk);
      var h = H[sec.h] || { ad: "" };
      var m = "Merhaba, web sitenizdeki ağrı haritasından yazıyorum.\nBölge: " + B[sec.b].ad + "\nŞiddet: " + s + "/10 · " + $("#sSure").value + "\nİlgilendiğim hizmet: " + h.ad +
        (bay ? "\nNot: Doktor değerlendirmesi gerektirebilecek belirtilerim var, önce bilgi almak istiyorum." : "\nUygun bir saat öğrenebilir miyim?");
      $("#sMesaj").textContent = m;
      $("#sGonder").href = wa(m);
      $("#sIncele").href = "hizmetler/" + sec.h + ".html";
      $("#sIncele").textContent = h.ad + " sayfasını oku";
    };
    ["sSiddet", "sSure"].forEach(function (id) { $("#" + id).addEventListener("input", mesaj); });
    $$(".bf").forEach(function (c) { c.addEventListener("change", mesaj); });
    bolgeSec("bel");

    // masa başı yük testi
    var Q = [
      { s: "Günde kaç saat oturarak geçiriyorsunuz?", c: [["4 saatten az", {}], ["4–8 saat", { bel: 2, sirt: 1, boyun: 1 }], ["8 saatten fazla", { bel: 3, sirt: 2, boyun: 2 }]] },
      { s: "Ekranınız göz hizasında mı?", c: [["Evet", {}], ["Biraz aşağıda", { boyun: 2, sirt: 1 }], ["Laptop, aşağı bakıyorum", { boyun: 3, sirt: 2 }]] },
      { s: "Günde ne kadar telefon kullanıyorsunuz?", c: [["2 saatten az", {}], ["2–4 saat", { boyun: 1 }], ["4 saatten fazla", { boyun: 2, sirt: 1 }]] },
      { s: "Ağır kaldırıyor ya da uzun süre ayakta duruyor musunuz?", c: [["Nadiren", {}], ["Haftada birkaç kez", { bel: 1, sirt: 1 }], ["Her gün", { bel: 3, sirt: 1 }]] },
      { s: "Düzenli hareket ediyor ya da spor yapıyor musunuz?", c: [["Haftada 3 gün ve üstü", { bel: -1, sirt: -1, boyun: -1 }], ["Arada bir", {}], ["Neredeyse hiç", { bel: 1, sirt: 1, boyun: 1 }]] }
    ];
    var cev = {}, kutu = $("#sorular"), MAX = { boyun: 9, sirt: 7, bel: 8 }, enYuk = "bel";
    Q.forEach(function (q, i) {
      var d = document.createElement("fieldset"); d.className = "soru"; d.style.border = "0"; d.style.margin = "0"; d.style.padding = "18px 0";
      var p = document.createElement("legend"); p.textContent = q.s; p.style.fontWeight = "600"; p.style.marginBottom = "12px"; p.style.padding = "0";
      var s = document.createElement("div"); s.className = "secenek";
      q.c.forEach(function (c, j) {
        var b = document.createElement("button"); b.type = "button"; b.className = "cip"; b.textContent = c[0]; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () {
          cev[i] = j;
          $$(".cip", s).forEach(function (x) { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
          b.classList.add("on"); b.setAttribute("aria-pressed", "true"); olc();
        });
        s.appendChild(b);
      });
      d.appendChild(p); d.appendChild(s); kutu.appendChild(d);
    });
    var olc = function () {
      var t = { boyun: 0, sirt: 0, bel: 0 };
      Object.keys(cev).forEach(function (i) { var o = Q[i].c[cev[i]][1]; Object.keys(o).forEach(function (k) { t[k] += o[k]; }); });
      var en = 0;
      Object.keys(t).forEach(function (k) {
        var y = Math.max(0, Math.min(100, Math.round(t[k] / MAX[k] * 100)));
        $("#d-" + k).style.width = y + "%"; $("#y-" + k).textContent = "%" + y;
        if (y >= en) { en = y; enYuk = k; }
      });
      var n = Object.keys(cev).length, adlar = { boyun: "boyun ve omuz", sirt: "sırt", bel: "bel" };
      $("#yYorum").textContent = n < Q.length ? (Q.length - n) + " soru kaldı." :
        (en < 34 ? "Günlük yükünüz dengeli görünüyor. Yine de rahatlatıcı bir seans iyi gelebilir." : "En çok yük " + adlar[enYuk] + " bölgenizde birikiyor gibi görünüyor.");
      $("#yGit").hidden = n < Q.length;
    };
    $("#yGit").addEventListener("click", function () { bolgeSec(enYuk === "boyun" ? "boyun" : enYuk); harita.scrollIntoView({ behavior: "smooth" }); });
  }
  var salonTuru = document.querySelector("[data-salon-turu]");
  if (salonTuru) {
    var salonSecimi = salonTuru.querySelector(".salon-turu-secim");
    var salonDugmeleri = salonSecimi.querySelectorAll("button");
    var salonFotograflari = salonTuru.querySelectorAll("figure");
    var salonFotografiGoster = function (dugme) {
      salonDugmeleri.forEach(function (secim) {
        secim.setAttribute("aria-pressed", String(secim === dugme));
      });
      salonFotograflari.forEach(function (fotograf) {
        fotograf.hidden = fotograf.id !== dugme.getAttribute("aria-controls");
      });
    };
    salonDugmeleri.forEach(function (dugme) {
      dugme.addEventListener("click", function () { salonFotografiGoster(dugme); });
    });
    salonFotografiGoster(salonDugmeleri[0]);
    salonSecimi.hidden = false;
  }
})();
