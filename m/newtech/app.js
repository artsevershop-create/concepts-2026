/* Ньютех Велл Сервис — поведение макета. Механика из 21st.dev перенесена в vanilla:
   Configuration Stepper (shadcnspace/stepper-02) → шаги подбора; Gallery Grid with Lightbox (moumensoliman) → флот с фильтром и карточкой;
   Product Timeline (hyperiux/timeline) → горизонтальная лента опыта со стеблями и точками на scrub. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)"), mqW = matchMedia("(min-width: 1001px)");
  var R = mqR.matches, FINE = mqF.matches, G = window.gsap;
  if (G) { var pl = [window.ScrollTrigger, window.DrawSVGPlugin, window.MotionPathPlugin, window.SplitText].filter(Boolean); G.registerPlugin.apply(G, pl); }
  /* живое переключение reduced motion: страница пересобирается без движения */
  mqR.addEventListener("change", function () { location.reload(); });

  /* ---------- данные ---------- */
  var SRC = "https://newteckws.com";
  var FLEET = [
    { id: "blender", f: "frac", img: "u-blender", k: "Флот ГРП", t: "Смесительная установка (блендер)", s: "1–19 м³/мин · 2 × Cummins", l: ["Расход от 1 до 19 м³/мин", "2 двигателя Cummins, 1 всасывающий насос", "2 инжектора сухих реагентов, 6 насосов жидких химреагентов с расходомерами", "Открытый миксер типа Surefire объёмом 2 м³", "3 шнека 12” для подачи песка или проппанта, плотномер", "Автоматическое управление с переходом на ручное — с блендера или со станции контроля ГРП"] },
    { id: "hydra", f: "frac", img: "u-hydra", k: "Флот ГРП", t: "Гидратационная установка", s: "ёмкость 31,6 м³ · 6 насосов", l: ["Работа на сухих и жидких химреагентах", "6 насосов с расходомерами", "Ёмкость 31,6 м³ с автоматическим выравниванием уровня и перемешивателями", "Центробежный всасывающий насос", "Встроенный вискозиметр, pH-метр и датчик температуры"] },
    { id: "pump", f: "frac", img: "u-pump", k: "Флот ГРП", t: "Насосная установка высокого давления", s: "CAT 3512 · 2500 л. с. · 15000 PSI", l: ["Двигатель CAT 3512 — 2500 л. с.", "Пятиплунжерный насос FMC WQ2700", "Максимальное давление 15000 PSI (1000 атм)", "Железо на выходе 3” 1502 SPM", "Автоматическая смазка плунжеров, аварийная остановка при высоком давлении"] },
    { id: "control", f: "frac", img: "u-control", k: "Флот ГРП", t: "Станция контроля ГРП — лаборатория", s: "до 20 насосов · программа «Lime»", l: ["Автоматическое управление 20 насосами ГРП, блендером, гидратационной установкой и подачей химреагентов", "Программа «Lime» для моделирования и управления ГРП в реальном времени", "Запись всех параметров ГРП", "Лабораторная зона для тестов жидкости и химреагентов", "Генератор 40 кВт для станции и освещения кустовой площадки"] },
    { id: "tank", f: "frac", img: "u-tank", k: "Флот ГРП", t: "Разборная ёмкость для воды", s: "2 000 м³", l: ["Объём 2 000 м³", "Защитная геоподкладка (геотекстиль)", "Термокрышка и теплоизолированные стенки — вода не остывает в холодное время года"] },
    { id: "adpm", f: "prep", img: "u-adpm", k: "Подготовка и нагрев", t: "Агрегат для нагрева жидкостей (АДПМ)", s: "2500 кВт", l: ["Мощность 2500 кВт", "Ёмкость для дизельного топлива 6 000 л", "Автоматическая система управления"] },
    { id: "ppua", f: "prep", img: "u-ppua", k: "Подготовка и нагрев", t: "Передвижная парогенераторная установка (ППУА)", s: "пар до 310 °С", l: ["Удаление гидропарафиновых отложений в НКТ паром низкого и высокого давления", "Цистерна для воды 5 м³", "Пар — не более чем через 10 мин после пуска котла", "Максимальная температура пара 310 °С, управление из кабины"] },
    { id: "chem", f: "prep", img: "u-chem", k: "Подготовка и нагрев", t: "Установка перевозки и подачи химреагентов", s: "10 насосов · 10 × 1 400 л", l: ["10 насосов для закачки химреагентов с расходомерами", "10 ёмкостей для химии по 1 400 л", "Автоматизированная химическая система, наружная теплоизоляция", "Взрывобезопасные обогреватели и освещение", "Удалённая связь со станцией контроля"] },
    { id: "coil", f: "well", img: "coil", photo: 1, k: "Работы на скважине", t: "Колтюбинговая установка", s: "катушка 7 500 м · 2”", l: ["Stewart & Stevenson, модель TCR-15000", "Катушка гибкой трубы 7 500 м, 2” (50,8 мм)", "Полуприцеп Peerless CH-55-24A, мощность 600 л. с.", "Контроль веса, управление превентором, гидроаккумуляторы", "Фото — со страницы «Технологии» сайта компании"] },
    { id: "acid", f: "well", img: "u-acid", k: "Работы на скважине", t: "Установка для кислотной обработки (СИН-32)", s: "цистерна 7 м³", l: ["Транспортировка и нагнетание ингибированных растворов соляной кислоты, глинокислот, щелочей и солевых растворов", "Цистерна с антикоррозионным покрытием, 7 м³", "Трёхплунжерный насос СИН-32, два скоростных редуктора, хромированные плунжеры"] },
    { id: "akn", f: "well", img: "u-akn", k: "Работы на скважине", t: "Вакуумная автоцистерна АКН", s: "10 000 л · Cummins 340 л. с.", l: ["Двигатель Cummins 340 л. с.", "Стальная цистерна 10 000 л, обогрев от ППУ", "Отключение двигателя при перегреве насоса и при предельном заполнении", "Два напорно-всасывающих рукава по 6 м с искробезопасными замками"] }
  ];
  var FRAC = ["tank", "hydra", "chem", "sand", "blender", "pumps", "control", "well"], FRACL = ["ln-flow", "ln-main", "ln-sand", "ln-chem", "ln-ctl"];
  var TASKS = {
    pdp: { t: "PDP — Pump down Perforator", u: FRAC.concat("wire"), ln: FRACL.concat("ln-wire"), frac: 1, opt: 0,
      l: ["Изолирующие пробки на геофизическом кабеле и перфорация за одну СПО", "Весь МГРП, кроме 1-й стадии, — силами геофизической партии и флота ГРП, без флота ГНКТ", "Посадка пакер-пробки, ПВР и передача скважины под ГРП — до 6 часов", "Подходит для высокорасходного ГРП: скорость закачки до 18 м³"],
      src: ["/technology/slick-water", "страница технологии PDP"] },
    ctaf: { t: "CTAF — МГРП через сдвижные муфты на ГНКТ", u: FRAC.concat("coil"), ln: FRACL.concat("ln-coil"), frac: 1, opt: 1,
      l: ["Муфты ГРП многоразовые: открытие и закрытие с помощью ГНКТ без ограничения числа операций", "До 5–7 операций в сутки (вариант с муфтами)", "Контроль забойного давления во время ГРП; при «СТОПе» — быстрая очистка ствола от проппанта", "Не нужно разбуривать сёдла и шары; равнопроходной диаметр"],
      src: ["/technology/mnogostadiynyy-grp-mgrp", "страница «Комплекс услуг с ГНКТ»"] },
    plug: { t: "Plug & Perf на ГНКТ — ГРП и ГНКТ одним сервисом", u: FRAC.concat("coil"), ln: FRACL.concat("ln-coil"), frac: 1, opt: 2,
      l: ["Пакер-пробка и кумулятивный перфоратор за одну СПО; перепад давления не менее 700 атм", "Неограниченное количество перфораций и стадий ГРП, интервалы корректируются по забойным условиям", "Опыт: Вынгапуровское месторождение — МГРП по Plug & Perf на ГНКТ с жидкостью на углеводородной основе"],
      src: ["/news/realizatsiya-proekta-integrirovannogo-proekta-grp-i-gnkt-s-provedeniem-mgrp-na-uglevodorodnoy-osnove-po-tekhnologii-plugperf-na-gnkt", "новость от 25.03.2021"] },
    clean: { t: "Колтюбинговые операции", u: ["coil", "well"], ln: ["ln-coil"], frac: 0, opt: 3,
      l: ["Промывка забоя и освоение: гидратные, парафиновые, проппантные и песчаные пробки", "Фрезерование фрак-портов (шаров и сёдел) и вызов притока после МГРП", "ГИС на ГНКТ автономными приборами и в режиме on-line"],
      src: ["/technology/mnogostadiynyy-grp-mgrp", "страница «Комплекс услуг с ГНКТ»"] },
    acid: { t: "Кислотная обработка — установка СИН-32", u: ["acid", "well"], ln: ["ln-acid"], frac: 0, opt: 4,
      l: ["Нагнетание ингибированных растворов соляной кислоты, глинокислот, щелочей и солевых растворов", "Цистерна с антикоррозионным покрытием, 7 м³", "Трёхплунжерный насос СИН-32, два скоростных редуктора"],
      src: ["/eqiup", "страница «Оборудование»"] }
  };

  /* ---------- кнопки: перекат текста и заливка из точки входа ---------- */
  $$(".btn .roll").forEach(function (r) { r.innerHTML = '<span class="r-in" data-t="' + r.dataset.t + '">' + r.innerHTML + "</span>"; r.removeAttribute("data-t"); });
  function entry(e) { var b = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", (e.clientX - b.left) + "px"); e.currentTarget.style.setProperty("--my", (e.clientY - b.top) + "px"); }
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", entry); b.addEventListener("pointerleave", entry); });

  /* ---------- spotlight ---------- */
  function spot(e) { var t = e.currentTarget, b = t.getBoundingClientRect(); t.style.setProperty("--x", (e.clientX - b.left) + "px"); t.style.setProperty("--y", (e.clientY - b.top) + "px"); }

  /* ---------- курсор ---------- */
  (function cursor() {
    if (!FINE || R) return;
    var c = $(".cur"), dot = $(".cur-dot"), ring = $(".cur-ring"), lab = ring.firstChild;
    var x = -100, y = -100, rx = -100, ry = -100, id = 0;
    function loop() {
      rx += (x - rx) * .2; ry += (y - ry) * .2;
      dot.style.transform = "translate(" + x + "px," + y + "px)"; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      id = Math.abs(x - rx) + Math.abs(y - ry) > .3 ? requestAnimationFrame(loop) : 0; /* засыпает в покое */
    }
    d.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, ph = t.closest && t.closest("[data-cur-ph]"), a = t.closest && t.closest("a,button,label.opt,.u,[data-cur]"), tx = t.closest && t.closest("input:not([type=radio]):not([type=checkbox]),textarea,select");
      c.classList.toggle("is-text", !!tx);
      c.classList.toggle("is-link", !!a && !tx);
      c.classList.toggle("is-ph", !a && !!ph);
      c.classList.toggle("on-dark", !!(t.closest && t.closest('[data-theme="night"]')));
      lab.textContent = a ? (a.dataset.cur || (a.classList.contains("u") ? "Узел" : a.matches("label.opt") ? "Выбрать" : "Открыть")) : ph ? ph.dataset.curPh : "";
    }, { passive: true });
    d.addEventListener("pointerdown", function () { c.classList.add("is-down"); });
    d.addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("pointerleave", function () { x = y = -100; });
  })();

  /* ---------- прогресс и меню ---------- */
  var bar = $(".progress i");
  function prog() { var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; }
  addEventListener("scroll", prog, { passive: true }); prog();
  (function menu() {
    var links = $$("[data-menu] a"), run = $(".runner"), cur = null;
    function place(a) { if (!a || innerWidth <= 900) { run.style.opacity = 0; return; } run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px) skewX(-14deg)"; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]; links.forEach(function (l) { l.classList.toggle("is-cur", l === a); }); cur = a; place(a); } });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) { var s = $(l.hash); if (s) io.observe(s); l.addEventListener("pointerenter", function () { place(l); }); });
    $("[data-menu]").addEventListener("pointerleave", function () { place(cur); });
    addEventListener("resize", function () { place(cur); });
  })();

  /* ---------- флот: фильтр с FLIP и карточка ---------- */
  var grid = $("#units");
  grid.innerHTML = FLEET.map(function (u, i) {
    return '<li class="unit" data-f="' + u.f + '" data-reveal><button type="button" data-i="' + i + '" data-cur="Характеристики" aria-haspopup="dialog">' +
      '<span class="u-ph"><img src="img/' + u.img + '.webp" alt="' + u.t + '" width="900" height="' + (u.photo ? 626 : 454) + '" loading="lazy"' + (u.photo ? ' style="object-fit:cover;padding:0"' : "") + '></span>' +
      '<span class="u-tx"><span class="u-k">' + u.k + '</span><h3>' + u.t + '</h3><p>' + u.s + "</p></span></button></li>";
  }).join("");
  var uio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); uio.unobserve(e.target); } }); }, { threshold: .1 });
  $$(".unit").forEach(function (u, i) { u.style.transitionDelay = (i % 3) * 80 + "ms"; R ? u.classList.add("in") : uio.observe(u); });
  $$(".unit button").forEach(function (b) { b.addEventListener("pointermove", spot); b.addEventListener("click", function () { openLb(+b.dataset.i, b); }); });
  $$(".svc-i").forEach(function (s) { s.addEventListener("pointermove", spot); });
  $$(".chip").forEach(function (ch) {
    ch.addEventListener("click", function () {
      var f = ch.dataset.f, items = $$(".unit"), first = new Map();
      items.forEach(function (it) { if (!it.hidden) first.set(it, it.getBoundingClientRect()); });
      $$(".chip").forEach(function (o) { o.setAttribute("aria-pressed", o === ch); });
      items.forEach(function (it) { it.hidden = !(f === "all" || it.dataset.f === f); it.classList.add("in"); });
      if (R || !G) return;
      items.forEach(function (it) {
        if (it.hidden) return; var a = first.get(it), b = it.getBoundingClientRect();
        if (a) G.fromTo(it, { x: a.left - b.left, y: a.top - b.top }, { x: 0, y: 0, duration: .6, ease: "power3.out", clearProps: "transform" });
        else G.fromTo(it, { autoAlpha: 0, scale: .94 }, { autoAlpha: 1, scale: 1, duration: .5, ease: "power2.out", clearProps: "all" });
      });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });
  var lb = $("#lb"), lbI = 0, lbFrom = null;
  function vis() { return FLEET.map(function (u, i) { return i; }).filter(function (i) { return !$$(".unit")[i].hidden; }); }
  function fillLb(i) {
    var u = FLEET[i], v = vis(); lbI = i;
    var im = $(".lb-ph img", lb); im.src = "img/" + u.img + ".webp"; im.alt = u.t; im.style.objectFit = u.photo ? "cover" : ""; im.style.padding = u.photo ? "0" : "";
    $(".lb-k", lb).textContent = u.k; $("#lbT").textContent = u.t;
    $(".lb-l", lb).innerHTML = u.l.map(function (x) { return "<li>" + x + "</li>"; }).join("");
    $(".lb-c", lb).textContent = (v.indexOf(i) + 1) + " / " + v.length;
  }
  function openLb(i, from) { lbFrom = from; fillLb(i); lb.showModal(); if (KIT && KIT.lenis) KIT.lenis.stop(); }
  function stepLb(n) { var v = vis(), p = v.indexOf(lbI); fillLb(v[(p + n + v.length) % v.length]); }
  lb.addEventListener("close", function () { if (window.KIT && KIT.lenis) KIT.lenis.start(); if (lbFrom) lbFrom.focus(); });
  lb.addEventListener("click", function (e) { var b = e.target.closest("[data-lb]"); if (b) { var n = +b.dataset.lb; n ? stepLb(n) : lb.close(); } else if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") stepLb(1); if (e.key === "ArrowLeft") stepLb(-1); });
  var sx = 0; lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1); });

  /* ---------- подбор технологии ---------- */
  var pad = $(".pad"), step = 0, picked = false;
  /* бегущий поток по задействованным трубам: копии линий с пунктиром (кроме линий управления) */
  var flowG = $(".flow", pad);
  /* выбор пользователя сразу показывает всю схему, даже если сборка по прокрутке не закончена */
  ["click", "change", "keydown"].forEach(function (ev) { $(".sel").addEventListener(ev, function (e) { if (e.target.closest("button,input,.u,[data-pick]")) pad.classList.add("user"); }); });
  $$("[data-pick]").forEach(function (a) { a.addEventListener("click", function () { pad.classList.add("user"); }); });
  $$(".lines path", pad).forEach(function (p) { if (/ln-ctl|ln-flow/.test(p.getAttribute("class"))) return; var c = p.cloneNode(); c.removeAttribute("id"); flowG.appendChild(c); });
  var steps = $$(".st"), panes = $$(".pane"), back = $("[data-back]"), next = $("[data-next]");
  function task() { return $('input[name=task]:checked').value; }
  function air() { return $('input[name=access]:checked').value === "air"; }
  function apply() {
    var k = task(), T = TASKS[k];
    pad.classList.add("has-pick"); picked = true;
    $$(".u", pad).forEach(function (u) { u.classList.toggle("on", T.u.indexOf(u.dataset.u) > -1); });
    $$(".lines path,.flow path", pad).forEach(function (p) { p.classList.toggle("on", T.ln.indexOf(p.getAttribute("class").split(" ")[0]) > -1); });
    pad.classList.toggle("air", air() && !!T.frac);
    $(".res-t").textContent = T.t;
    $(".res-l").innerHTML = T.l.map(function (x) { return "<li>" + x + "</li>"; }).join("");
    $(".res-air").textContent = air() ? (T.frac ? "Без дорог: модульный флот ГРП перевозится вертолётом. Запущен в декабре 2019 года, первый «вертолётный» проект — август–декабрь 2020 года." : "Авиадоставка на сайте описана для модульного флота ГРП; для этой задачи уточним по телефону.") : "";
    $(".res-src").innerHTML = 'Источник: <a class="link" href="' + SRC + T.src[0] + '" target="_blank" rel="noopener">' + T.src[1] + "</a>. Схема площадки условная.";
    var sel = $("#fTask"); if (sel) sel.selectedIndex = T.opt;
    dots(!!T.frac);
  }
  function go(n) {
    step = Math.max(0, Math.min(2, n));
    steps.forEach(function (s, i) { s.classList.toggle("is-on", i === step); s.classList.toggle("is-done", i < step); if (i === step) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current"); });
    panes.forEach(function (p, i) { var on = i === step; if (on && !p.classList.contains("is-on") && !R) { p.classList.remove("pane-anim"); void p.offsetWidth; p.classList.add("pane-anim"); } p.classList.toggle("is-on", on); });
    back.disabled = step === 0;
    $(".r-in", next).dataset.t = $(".r-in", next).firstChild.nodeValue = step === 2 ? "Обсудить задачу" : "Дальше";
    next.dataset.cur = step === 2 ? "К заявке" : "Дальше";
    apply();
  }
  steps.forEach(function (s, i) { s.addEventListener("click", function () { go(i); }); });
  back.addEventListener("click", function () { go(step - 1); });
  next.addEventListener("click", function () {
    if (step < 2) return go(step + 1);
    var c = $("#contacts"); if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(c, { offset: -60 }); else c.scrollIntoView({ behavior: R ? "auto" : "smooth" });
  });
  $$("input[name=task],input[name=access]").forEach(function (r) { r.addEventListener("change", apply); });
  $$("[data-pick]").forEach(function (a) { a.addEventListener("click", function () { var r = $('input[name=task][value="' + a.dataset.pick + '"]'); r.checked = true; go(0); }); });
  /* узел на схеме: клик/Enter выбирает задачу, где он участвует */
  var byUnit = { wire: "pdp", coil: "ctaf", acid: "acid" };
  $$(".u", pad).forEach(function (u) {
    function pick() { var k = byUnit[u.dataset.u] || "pdp"; $('input[name=task][value="' + k + '"]').checked = true; go(step === 1 ? 1 : 0); }
    u.addEventListener("click", pick); u.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
  });

  /* частицы проппанта на тёмном фоне сцены (≤ 46, засыпают вне экрана) */
  (function grains() {
    var cv = $(".grains"); if (!cv || !window.KIT) return; var cx = cv.getContext("2d"), P = [], W = 0, H = 0;
    function size() { var r = Math.min(devicePixelRatio || 1, 2); W = cv.offsetWidth; H = cv.offsetHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 46; i++) P.push({ x: Math.random(), y: Math.random(), s: .8 + Math.random() * 1.8, v: .004 + Math.random() * .01, a: .15 + Math.random() * .4 });
    KIT.raf(cv, function (t, dt) {
      cx.clearRect(0, 0, W, H);
      P.forEach(function (p) { p.y += p.v * dt / 1000; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); } cx.fillStyle = "rgba(226,179,92," + p.a + ")"; cx.fillRect(p.x * W, p.y * H, p.s, p.s); });
    });
  })();

  /* поток смеси по главной линии (MotionPath) */
  var dotTw = [];
  function dots(on) {
    if (R || !G || !window.MotionPathPlugin) return;
    if (!dotTw.length) $$(".dots circle").forEach(function (c, i) {
      dotTw.push(G.to(c, { motionPath: { path: "#pMain", align: "#pMain", alignOrigin: [.5, .5] }, duration: 5, ease: "none", repeat: -1, paused: true }).progress(i / 5));
    });
    dotTw.forEach(function (t) { on && pad.dataset.view === "1" ? t.play() : t.pause(); });
    $$(".dots circle").forEach(function (c) { c.style.opacity = on && pad.dataset.view === "1" ? 1 : 0; });
  }
  new IntersectionObserver(function (e) { pad.dataset.view = e[0].isIntersecting ? "1" : "0"; dots(!!TASKS[task()].frac && picked); }).observe(pad);

  /* видео-луп иллюстрации: грузится только у секции, пауза вне экрана; при reduced motion — постер */
  (function fracVideo() {
    var v = $(".frac-video"); if (!v || R) return;
    v.addEventListener("playing", function () { v.classList.add("on"); });
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { if (!v.src) { v.src = "img/frac.mp4"; } v.play().catch(function () {}); } else v.pause();
    }, { rootMargin: "200px 0px" }).observe(v);
  })();

  /* ---------- GSAP: вход, параллакс, сцены ---------- */
  function start() {
    if (!G || R) { go(0); return; }
    var seen = root.classList.contains("seen"); try { sessionStorage.setItem("nws-seen", 1); } catch (e) {}
    var tl = G.timeline({ defaults: { ease: "power3.out" } });
    if (!seen) {
      tl.to(".curtain img", { autoAlpha: 1, y: 0, duration: .35 })
        .to(".curtain", { clipPath: "polygon(0 0,100% 0,100% 0,0 0)", duration: .55, ease: "power3.inOut" }, "+=.1")
        .set(".curtain", { display: "none" });
    }
    tl.from(".hero-ph img", { scale: 1.12, duration: 1.6, ease: "power2.out" }, seen ? 0 : "-=.45")
      .from(".hero-veil", { autoAlpha: 0, duration: .8 }, "<")
      .from(".kicker", { y: 16, autoAlpha: 0, duration: .6 }, "<.2")
      .from(".h1 .ln>span", { yPercent: 110, duration: 1, stagger: .1 }, "<.1")
      .from(".lead", { y: 20, autoAlpha: 0, duration: .7 }, "-=.6")
      .from(".cta>*", { y: 18, autoAlpha: 0, duration: .6, stagger: .08 }, "-=.45")
      .from(".hero-band", { yPercent: 40, autoAlpha: 0, duration: .9 }, "-=.6");

    /* параллакс фото hero: прокрутка + мышь */
    G.to(".hero-ph img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    tl.from(".trust li", { y: 14, autoAlpha: 0, duration: .5, stagger: .08 }, "-=.5");
    /* «что такое ГРП»: иллюстрация раскрывается вдоль ствола скважины по прокрутке */
    G.fromTo(".frac-media", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", scrollTrigger: { trigger: ".frac", start: "top 85%", end: "top 15%", scrub: .6 } });
    G.fromTo(".frac-media img,.frac-media video", { scale: 1.08 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".frac", start: "top bottom", end: "bottom top", scrub: true } });
    if (FINE) {
      var qx = G.quickTo(".hero-ph", "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(".hero-ph", "y", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -10); });
    }
    $$(".co-ph img,.safe-ph img").forEach(function (im) { G.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: im.parentNode, scrub: true } }); });

    var mm = G.matchMedia();
    mm.add("(min-width: 1001px)", function () {
      /* сигнатурная сцена: площадка собирается по прокрутке, линии рисуются */
      var U = function (k) { return '.u[data-u="' + k + '"] > *'; };
      var flow = $("#pFlow");
      G.set(".pad .u > *", { autoAlpha: .12 });
      G.set(".lines path", { drawSVG: "0%" });
      var caps = $$(".cap"), ci = -1;
      var s = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".sel-pin", start: "top top", end: "+=170%", pin: true, scrub: .6,
        onUpdate: function (st) { var i = Math.min(3, Math.floor(st.progress * 4.4)); if (i !== ci) { ci = i; caps.forEach(function (c, j) { c.classList.toggle("is-on", j === i); }); } },
        onLeave: function () { if (!picked) apply(); } } });
      s.to([U("tank"), U("heat")], { autoAlpha: 1, duration: .5, stagger: .1 })
        .to(".ln-heat", { drawSVG: "100%", duration: .4 }, "<")
        .to(flow, { drawSVG: "0% 16%", duration: .6 })
        .to([U("hydra"), U("chem")], { autoAlpha: 1, duration: .5, stagger: .15 }, "<.2")
        .to(".ln-chem", { drawSVG: "100%", duration: .6 })
        .to([U("sand"), U("blender")], { autoAlpha: 1, duration: .5, stagger: .15 })
        .to(".ln-sand", { drawSVG: "100%", duration: .3 }, "<")
        .to(flow, { drawSVG: "0% 52%", duration: .8 })
        .to(U("pumps"), { autoAlpha: 1, duration: .6, stagger: .12 }, "<.2")
        .to(flow, { drawSVG: "0% 100%", duration: .8 })
        .to(U("well"), { autoAlpha: 1, duration: .5 }, "-=.3")
        .to(".ln-main", { drawSVG: "100%", duration: .6 })
        .to(U("control"), { autoAlpha: 1, duration: .5 })
        .to(".ln-ctl", { drawSVG: "100%", duration: .6 }, "<")
        .to([U("coil"), U("acid"), U("wire")], { autoAlpha: 1, duration: .5, stagger: .12 })
        .to([".ln-coil", ".ln-acid", ".ln-wire"], { drawSVG: "100%", duration: .5, stagger: .1 }, "<");
      return function () { G.set(".pad .u > *,.lines path", { clearProps: "all" }); caps.forEach(function (c, j) { c.classList.toggle("is-on", j === 0); }); };
    });
    mm.add("(min-width: 1001px)", function () {
      /* горизонтальная лента опыта: стебли растут, точки появляются, текст поднимается из маски */
      var rail = $(".rail"), vp = $(".rail-vp");
      var dist = function () { return Math.max(0, rail.scrollWidth - vp.clientWidth); };
      var h = G.to(rail, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: ".path", start: "top top", end: function () { return "+=" + dist(); }, pin: ".path-pin", scrub: .8, invalidateOnRefresh: true } });
      $$(".ms").forEach(function (m) {
        var t = G.timeline({ scrollTrigger: { trigger: m, containerAnimation: h, start: "left 82%", end: "left 45%", scrub: true } });
        t.from(m.querySelector(".stem"), { scaleY: 0, ease: "none" }).from(m.querySelector(".dot"), { scale: 0, ease: "back.out(2)" }, "<")
          .from(m.querySelectorAll(".ms-tx > *"), { y: 40, autoAlpha: 0, stagger: .12, ease: "power2.out" }, "<.1");
      });
    });
    go(0); if (mqW.matches) { pad.classList.remove("has-pick"); picked = false; $$(".u,.lines path,.flow path", pad).forEach(function (u) { u.classList.remove("on"); }); dots(false); }
  }
  if (window.KIT) start(); else d.addEventListener("kit:ready", start);
})();
