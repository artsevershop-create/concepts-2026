(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, R = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };

  /* бегущая строка направлений: медленный ход + ускорение от скорости прокрутки (одна на сайт) */
  var mq = $(".marq-in");
  if (mq && !R) {
    mq.innerHTML += mq.innerHTML;   // вторая копия для бесшовного цикла (родитель aria-hidden)
    var mx = 0, vel = 0, lastY = scrollY, on = false, mid = 0, half = 0;
    var mloop = function () {
      var dy = scrollY - lastY; lastY = scrollY; vel += (Math.min(60, Math.abs(dy)) - vel) * .08;
      if (!half) half = mq.scrollWidth / 2;
      mx -= (K.still ? 0 : .35 + vel * .45); if (-mx >= half) mx += half;
      mq.style.transform = "translate3d(" + mx.toFixed(1) + "px,0,0)";
      mid = on ? requestAnimationFrame(mloop) : 0;
    };
    if (K.onView) K.onView(mq, function (v) { on = v && !d.hidden; if (on && !mid) mid = requestAnimationFrame(mloop); });
    addEventListener("resize", function () { half = 0; });
  }

  /* вкладки с бегунком */
  function tabs(list, onSel) {
    var btns = $$("[role=tab]", list), thumb = $(".seg-thumb", list);
    function place(b) { if (thumb) { thumb.style.setProperty("--w", b.offsetWidth + "px"); thumb.style.setProperty("--x", (b.offsetLeft - 4) + "px"); } }
    function sel(b, f) { btns.forEach(function (x) { var on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; }); place(b); if (f) b.focus(); onSel(b); }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { sel(b); });
      b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); sel(btns[(i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length], 1); } });
    });
    var first = btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0] || btns[0];
    place(first); addEventListener("resize", function () { place(btns.filter(function (b) { return b.getAttribute("aria-selected") === "true"; })[0]); });
    if (d.fonts) d.fonts.ready.then(function () { place(first); });
  }
  var pathTabs = $(".path .seg");
  if (pathTabs) tabs(pathTabs, function (b) {
    $$(".path [role=tabpanel]").forEach(function (p) { var on = p.id === b.getAttribute("aria-controls"); p.hidden = !on; if (on && window.gsap && !R) gsap.from(p.children, { y: 24, opacity: 0, duration: .6, stagger: .07, ease: "power3.out", clearProps: "all" }); });
  });

  /* схема аэровокзала */
  var INFO = {
    enter: ["Главный вход", "На входе в здание — досмотр. Из-за повышенных мер безопасности он может занять дополнительное время: приезжайте заранее."],
    reg: ["Регистрация", "Стойки 1–11 — российские и местные рейсы, 10–12 — международные (международный сектор). Начало за 3 часа (местные — за 2), окончание — за 40 минут до вылета."],
    sec: ["Досмотр", "Предполётный досмотр перед выходом в чистую зону. Жидкости и запрещённые предметы — по правилам для пассажиров."],
    bag: ["Выдача багажа", "Багажные ленты зала прилёта. Если багаж не пришёл — розыск: +7 (4112) 49-10-61."],
    vip: ["VIP-вход", "Отдельный вход для пассажиров VIP-зала; бизнес-класс регистрируется в зале официальных лиц и делегаций."],
    med: ["Медпункт", "+7 (4112) 49-10-66. По заявке — сопровождение и бесплатный заезд на эстакаду к входу."],
    gate: ["Выход на посадку", "Выходы № 1–3 на втором этаже. Номер выхода — на онлайн-табло и экранах аэровокзала."],
    wait: ["Зал ожидания", "Кафе, магазины и места для ожидания рейса на втором этаже."],
    vip2: ["VIP-зал", "Зал повышенной комфортности: +7 (4112) 49-10-16."]
  };
  var info = $(".sc-info"), floorEl = info && $("[data-fl]", info);
  function show(k, fl, pinEl) {
    $$(".pin").forEach(function (p) { p.classList.toggle("on", p === pinEl); p.setAttribute("aria-pressed", p === pinEl); });
    $("[data-t]", info).textContent = INFO[k][0]; $("[data-d]", info).textContent = INFO[k][1]; floorEl.textContent = fl;
    if (window.gsap && !R) gsap.fromTo(info.children, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease: "power2.out" });
  }
  $$(".pin").forEach(function (p) { p.addEventListener("click", function () { show(p.dataset.k, p.closest("[data-floor]").dataset.floor, p); }); });
  var schemeTabs = $(".scheme .seg");
  if (schemeTabs) tabs(schemeTabs, function (b) {
    var f = b.dataset.floor; $$(".plan-f").forEach(function (x) { x.hidden = x.dataset.floor !== f; });
    var p = $('.plan-f[data-floor="' + f + '"] .pin'); if (p) show(p.dataset.k, f, p);
  });
  var p0 = $(".pin"); if (p0) { p0.classList.add("on"); p0.setAttribute("aria-pressed", "true"); }

  /* Яндекс Карта — только по клику */
  var ym = $("[data-ymap]");
  if (ym) ym.addEventListener("click", function () {
    var box = $(".geo-frame"); if (!box.firstChild) { var f = d.createElement("iframe"); f.title = "Аэропорт Якутск на Яндекс Картах"; f.loading = "lazy"; f.src = "https://yandex.ru/map-widget/v1/?ll=129.7697,62.0915&z=14&pt=129.7696958,62.0914625,pm2rdm"; box.appendChild(f); }
    box.hidden = false; ym.setAttribute("aria-expanded", "true");
  });

  /* калькулятор парковки (тарифы с 1 июля 2026) */
  var T = [[0, "15 минут", "бесплатно"], [200, "30 минут"], [250, "45 минут"], [300, "1 час"], [550, "2 часа"], [1100, "до суток"], [2200, "2 суток"], [3300, "3 суток"]];
  var rng = $("[data-range]"), sum = $("[data-sum]"), tm = $("[data-time]"), shownSum = 0;
  function calc() {
    var t = T[+rng.value], to = t[0];
    tm.textContent = t[1] + (t[2] ? " — " + t[2] : "");
    rng.setAttribute("aria-valuetext", t[1] + " — " + (to ? to + " рублей" : "бесплатно"));
    if (window.gsap && !R) { var o = { v: shownSum }; gsap.to(o, { v: to, duration: .5, ease: "power2.out", onUpdate: function () { sum.textContent = Math.round(o.v).toLocaleString("ru-RU") + " ₽"; } }); }
    else sum.textContent = to.toLocaleString("ru-RU") + " ₽";
    shownSum = to;
  }
  if (rng) { rng.addEventListener("input", calc); calc(); }

  /* прогресс чтения и подсветка раздела в меню */
  var bar = $(".prog i"), navs = $$(".nav a[href^='#']"), secs = navs.map(function (a) { return $(a.getAttribute("href")); });
  var tk = false;
  function onS() {
    tk = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")";
    var cur = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    navs.forEach(function (a, i) { a.classList.toggle("cur-on", i === cur); });
  }
  addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(onS); } }, { passive: true }); onS();

  /* кнопки: заливка из точки входа */
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); }); });

  /* курсор v2: маленькая снежинка с инерцией; над стеклом героя — тёплая точка, которая растапливает иней */
  var cur = $(".cur");
  if (cur && K.FINE && !R) {
    var x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, id = 0;
    function loop() {
      x += (tx - x) * .25; y += (ty - y) * .25;
      cur.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      id = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; cur.classList.add("is-on"); if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var a = e.target.closest("a,button,[role=option],input[type=range],.pin"), t = e.target.closest("input:not([type=range]),textarea,select");
      cur.classList.toggle("is-link", !!a && !t); cur.classList.toggle("is-text", !!t);
      cur.classList.toggle("is-glass", !a && !t && !!e.target.closest(".hero") && !e.target.closest(".hero-board,.hero-txt"));
      cur.classList.toggle("is-dark", !!e.target.closest("[data-theme=night]"));
    });
    d.documentElement.addEventListener("pointerleave", function () { cur.classList.remove("is-on"); });
  }

  /* GSAP: вход первого экрана, параллакс фото */
  if (window.gsap && !R) {
    var hero = $(".hero");
    if (hero) {   // вход ≤ 3,5 с: фото → иней (frost.js) → заголовок по строкам из маски → лид → кнопки → доверие → табло; потом тихая жизнь
      var h1 = $(".hero-h", hero); h1.innerHTML = '<span class="ln"><span>' + h1.textContent + "</span></span>";
      var tl = gsap.timeline({ delay: .1 });
      tl.from(".hero-ph img", { scale: 1.08, duration: 2.6, ease: "power2.out" }, 0)
        .from(".hdr-in", { y: -24, opacity: 0, duration: .8, ease: "power3.out" }, .2)
        .from(".hero-k", { y: 14, opacity: 0, duration: .7, ease: "power3.out" }, .5)
        .from(".hero-h .ln>span", { yPercent: 110, duration: 1.1, ease: "power4.out" }, .6)
        .from(".hero-lead", { y: 18, opacity: 0, duration: .8, ease: "power3.out" }, 1.2)
        .from(".hero-act .btn", { y: 16, opacity: 0, duration: .6, stagger: .1, ease: "power3.out" }, 1.45)
        .from(".hero-trust li", { y: 14, opacity: 0, duration: .6, stagger: .12, ease: "power3.out" }, 1.7)
        .fromTo(".hero-board", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1, ease: "power4.inOut", clearProps: "clipPath" }, 1.5)
        .from(".hero-hint", { opacity: 0, y: -8, duration: .6 }, 2.6)
        .add(function () { gsap.to(".hero-ph img", { scale: 1.04, duration: 60, ease: "sine.inOut", yoyo: true, repeat: -1 }); });
    }
    if (window.ScrollTrigger) {
      // самолётик на шкале «до вылета» летит по прокрутке
      var ru = $(".ruler");
      if (ru) {
        gsap.fromTo(".ru-line", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ru, start: "top 85%", end: "top 35%", scrub: true } });
        ScrollTrigger.create({ trigger: ru, start: "top 85%", end: "top 35%", scrub: true, onUpdate: function (s) { ru.style.setProperty("--pp", s.progress.toFixed(3)); } });
      }
      var bar80 = $(".ab-bar i"); if (bar80) gsap.fromTo(bar80, { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: "power3.out", scrollTrigger: { trigger: bar80, start: "top 85%", once: true } });
      if (K.FINE) $$(".cargo-ph img,.ab-ph img,.job-ph img,.geo-ph img").forEach(function (im) { gsap.fromTo(im, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: "none", scrollTrigger: { trigger: im.parentElement, start: "top bottom", end: "bottom top", scrub: true } }); });
      // крупные числа досчитывают при появлении (значения — из разметки)
      $$(".fly-num b,.tl b").forEach(function (b) { var v = parseInt(b.textContent, 10); if (!v || v > 3000) return; var from = v > 1000 ? v - 40 : 0, o = { v: from }; b.textContent = from; gsap.to(o, { v: v, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: b, start: "top 88%", once: true }, onUpdate: function () { b.textContent = Math.round(o.v); } }); });
    }
  }
})();
