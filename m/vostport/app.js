/* Восточный Порт — поведение макета. Факты: vostport.ru и статья «Восточный (порт)» (Википедия); см. CREDITS.md. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, G = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var WIDE = matchMedia("(min-width:901px)").matches;
  var SCENE = !!(G && ST && !REDUCED);
  if (SCENE) root.classList.add("scene");

  /* ---------- шторка (раз в сеанс) ---------- */
  var curtain = $(".curtain"), seen = root.classList.contains("seen") || REDUCED;
  if (!seen) { setTimeout(function () { root.classList.add("go"); }, 650); setTimeout(function () { curtain && curtain.remove(); }, 1450); try { sessionStorage.setItem("vp-seen", "1"); } catch (e) {} }
  else if (curtain) curtain.remove();

  /* ---------- кнопки: точка из места входа растёт в заливку, текст перекатывается ---------- */
  $$(".btn").forEach(function (b) {
    var t = b.querySelector(".bt");
    if (t) { var a = d.createElement("span"), c = d.createElement("span"); a.innerHTML = t.innerHTML; c.innerHTML = t.innerHTML; c.setAttribute("aria-hidden", "true"); t.textContent = ""; t.append(a, c); }
    var f = d.createElement("span"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f);
    function at(e) { var r = b.getBoundingClientRect(), x = e && e.clientX != null ? e.clientX - r.left : r.width * .2, y = e && e.clientY != null ? e.clientY - r.top : r.height / 2;
      b.style.setProperty("--fx", x + "px"); b.style.setProperty("--fy", y + "px"); b.style.setProperty("--fs", Math.ceil(Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) / 4) + 1); }
    b.addEventListener("pointerenter", at); b.addEventListener("focus", function () { at(); });
  });

  /* ---------- курсор: огонёк порта, на ссылках — плашка с подписью ---------- */
  (function cursor() {
    if (!FINE || REDUCED) return;
    var c = $(".cur"), dot = $(".cur-dot"), ring = $(".cur-ring"), lab = ring.querySelector("b"); root.classList.add("has-cur");
    var x = -100, y = -100, fx = x, fy = y, id = 0;
    function loop() { fx += (x - fx) * .2; fy += (y - fy) * .2; ring.style.transform = "translate(" + fx.toFixed(1) + "px," + fy.toFixed(1) + "px)"; id = Math.abs(x - fx) + Math.abs(y - fy) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; dot.style.transform = "translate(" + x + "px," + y + "px)"; c.classList.remove("is-hide"); if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("[data-cur],a,button,label"), v = t && (t.dataset.cur || "Открыть"), photo = v === "photo" && !e.target.closest("a,button");
      if (t && t.tagName === "LABEL" && !t.dataset.cur) v = "Выбрать";
      c.classList.toggle("is-photo", photo); c.classList.toggle("is-link", !!v && !photo && v !== "photo"); if (v && v !== "photo") lab.textContent = v;
      c.classList.toggle("is-hide", !!e.target.closest("input:not([type=radio]):not([type=checkbox]),textarea,select"));
    });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
  })();

  /* ---------- прогресс чтения и бегунок меню ---------- */
  (function progress() {
    var bar = $(".progress i"), links = $$(".hdr nav a"), runner = $(".runner"), secs = links.map(function (a) { return $(a.hash); }), cur = null, tick = false;
    function place(a) { if (a === cur) return; cur = a; links.forEach(function (l) { l.classList.toggle("on", l === a); });
      if (!a) { runner.style.opacity = 0; return; } runner.style.opacity = 1; runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)"; }
    function upd() { tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")";
      var mid = innerHeight * .4, hit = null; secs.forEach(function (s, i) { if (!s) return; var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) hit = links[i]; }); place(hit); }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", function () { cur = null; upd(); }); upd();
  })();

  /* ---------- hero: вход по строкам, ночная панорама медленно плывёт (60 с туда-обратно) ---------- */
  var hero = $(".hero"), himg = $(".hero-ph img");
  setTimeout(function () { hero.classList.add("go"); }, seen ? 80 : 900);
  function heroPan() {
    var over = Math.max(0, himg.offsetWidth - hero.offsetWidth);
    var start = -over * .12; // кадр начинается у огней терминала
    if (!SCENE || !over) { himg.style.transform = "translateX(" + (-over * .35) + "px)"; return; }
    G.killTweensOf(himg); G.set(himg, { x: start });
    G.to(himg, { x: -over * .9, duration: 60, ease: "sine.inOut", yoyo: true, repeat: -1 });
    G.to($(".hero-ph"), { yPercent: 12, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }
  if (himg.complete) heroPan(); else himg.addEventListener("load", heroPan);

  /* ---------- СЦЕНА: три очереди — штабели растут, год и мощность считаются ---------- */
  (function stages() {
    var sec = $(".stages"), y = $("#stg-y"), c = $("#stg-c"), steps = $$(".stg-steps li"), piles = $$(".pile"), bgImg = $(".stg-bg img"), conv = $(".conv");
    var DATA = [[1978, "6"], [1996, "25"], [2019, "50–55"]];
    function setStep(i) { steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); }
    if (!SCENE) { y.textContent = "2019"; c.textContent = "50–55"; setStep(2); steps.forEach(function (s) { s.classList.add("is-on"); }); return; }
    var st = { v: 0 };
    var X = [130, 305, 490], body = piles.map(function (g, i) { var p = g.querySelectorAll("path"); G.set(p, { scaleY: 0, svgOrigin: X[i] + " 330" }); return p; }), labs = piles.map(function (g) { return [].slice.call(g.querySelectorAll("text:not(.lb)")); });
    var allLabs = labs[0].concat(labs[1], labs[2]);
    G.set(allLabs, { opacity: 0, y: 12 }); G.set(conv, { strokeDashoffset: 1 });
    var tl = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: sec, start: "top top", end: WIDE ? "+=2200" : "+=1400", scrub: .6, pin: $(".stg-pin"), anticipatePin: 1,
      onUpdate: function (s) { var p = s.progress, i = p < .36 ? 0 : p < .68 ? 1 : 2; setStep(i);
        var a = i ? DATA[i - 1] : [1975, "0"], b = DATA[i], k = i === 0 ? Math.min(1, p / .3) : i === 1 ? Math.min(1, (p - .36) / .28) : Math.min(1, (p - .68) / .26);
        y.textContent = Math.round(a[0] + (b[0] - a[0]) * k);
        var cap = i === 2 && k >= 1 ? "50–55" : String(Math.round(parseFloat(a[1]) + (parseFloat(b[1]) - parseFloat(a[1])) * k));
        c.textContent = cap; } } });
    tl.to(conv, { strokeDashoffset: 0, duration: 1 }, 0)
      .to(body[0], { scaleY: 1, duration: .3, ease: "power2.out" }, 0).to(labs[0], { opacity: 1, y: 0, duration: .08 }, .22)
      .to(body[1], { scaleY: 1, duration: .28, ease: "power2.out" }, .36).to(labs[1], { opacity: 1, y: 0, duration: .08 }, .56)
      .to(body[2], { scaleY: 1, duration: .26, ease: "power2.out" }, .68).to(labs[2], { opacity: 1, y: 0, duration: .08 }, .86)
      .to(st, { v: 1, duration: .06 }, .94);
    if (bgImg) G.fromTo(bgImg, { x: 0 }, { x: function () { return -(bgImg.offsetWidth - innerWidth); }, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: WIDE ? "+=3100" : "+=2300", scrub: true, invalidateOnRefresh: true } });
  })();

  /* ---------- панорама бухты: камера проходит вдоль берега при прокрутке ---------- */
  (function pano() {
    var box = $(".pano"), img = $(".pano-track img"); if (!box) return;
    if (!SCENE) { img.style.transform = "translateX(-30%)"; return; }
    G.fromTo(img, { x: 0 }, { x: function () { return -(img.offsetWidth - box.offsetWidth); }, ease: "none", scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });
  })();

  /* ---------- путь угля: вагон едет по ленте ---------- */
  (function rail() {
    var w = $(".rail-w"), line = $(".rail-line"), car = $(".rail-car"); if (!w) return;
    function set(p) { line.style.setProperty("--p", p); car.style.setProperty("--cy", (p * (line.offsetHeight)) + "px"); }
    if (!SCENE) { set(1); return; }
    ST.create({ trigger: w, start: "top 70%", end: "bottom 45%", scrub: true, onUpdate: function (s) { set(s.progress); } });
  })();

  /* ---------- причал: окно раскрывается, кадр приближается ---------- */
  (function berth() {
    var w = $(".berth-win"); if (!w || !SCENE) return;
    G.fromTo(w, { "--ci": "16%", "--cs": 1.18 }, { "--ci": "0%", "--cs": 1, ease: "none", scrollTrigger: { trigger: w, start: "top 95%", end: "center 50%", scrub: true } });
  })();

  /* ---------- пропуск: 22 образца заявлений с сайта, фильтр «кто» × «срок» ---------- */
  (function pass() {
    var OPK = ["opk", "ОПК «Восточный»"], FSB = ["fsb", "УФСБ России"], MVD = ["mvd", "МВД России"], DIR = ["dir", "Управляющий директор"];
    // [№, кто, срок, адресат] — по списку «Транспортная безопасность» на vostport.ru
    var L = [[1, "p", "perm", OPK], [2, "p", "perm", FSB], [3, "p", "perm", MVD], [4, "p", "perm", DIR], [5, "t", "perm", OPK], [6, "t", "perm", FSB], [7, "t", "perm", MVD], [8, "t", "perm", DIR],
      [9, "p", "once", OPK], [10, "p", "once", DIR], [11, "t", "once", OPK], [12, "t", "once", DIR], [15, "g", "once", DIR], [16, "g", "once", OPK],
      [17, "pt", "once", DIR], [18, "pt", "once", OPK], [19, "pt", "perm", OPK], [20, "pt", "perm", FSB], [21, "pt", "perm", MVD], [22, "pt", "perm", DIR]];
    var WHO = { p: "личный", t: "транспортный", pt: "личный и транспортный", g: "на группу лиц в сопровождении" }, TERM = { once: "разовый", perm: "постоянный" };
    var out = $(".pf-out"), form = $(".pf");
    function render() {
      var who = form.querySelector("[name=who]:checked").value, term = form.querySelector("[name=term]:checked").value;
      var rows = L.filter(function (r) { return r[1] === who && r[2] === term; });
      out.textContent = "";
      if (!rows.length) { var e = d.createElement("li"); e.innerHTML = "<p>Для группы лиц на&nbsp;сайте есть только образцы разового пропуска.</p>"; out.appendChild(e); rows = []; }
      rows.forEach(function (r, i) {
        var li = d.createElement("li");
        li.innerHTML = '<span class="to ' + r[3][0] + '"></span><p></p><span class="n num"></span>';
        li.children[0].textContent = r[3][1];
        li.children[1].textContent = "Заявление на " + (r[1] === "g" ? "разовый пропуск " + WHO.g : WHO[r[1]] + " " + TERM[r[2]] + " пропуск");
        li.children[2].textContent = "Образец № " + r[0];
        out.appendChild(li);
        if (SCENE) G.from(li, { y: 18, opacity: 0, duration: .5, delay: i * .06, ease: "power3.out" });
      });
      $$("[name=term]", form).forEach(function (t) { t.disabled = who === "g" && t.value === "perm"; t.parentNode.style.opacity = t.disabled ? .4 : ""; });
      if (who === "g" && term === "perm") { form.querySelector("[name=term][value=once]").checked = true; render(); }
    }
    form.addEventListener("change", render); render();
  })();

  /* плашка kit: у компании нет фото на сайте — снимки с Wikimedia Commons */
  var kb = $(".kit-bar span"); if (kb) kb.textContent = "Дизайн-концепция, не официальный сайт компании. Тексты — с vostport.ru и из открытых источников, фото — Wikimedia Commons; формы не отправляются.";

  if (ST) addEventListener("load", function () { ST.refresh(); });
})();
