/* Бамстроймеханизация — поведение страницы. 3D-путь — в track3d.js (читает window.BSM.p) */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mq = function (q) { return matchMedia(q); };
  var RM = mq("(prefers-reduced-motion: reduce)"), FINE = mq("(hover:hover) and (pointer:fine)").matches, NARROW = mq("(max-width:900px)");
  var BSM = window.BSM = { p: 0, target: null, pk: 0 };
  function still() { return RM.matches || (window.KIT && KIT.still); }

  try { sessionStorage.setItem("bsm-seen", "1"); } catch (e) {}

  /* перекат текста в кнопках */
  $$(".roll").forEach(function (r) { if (!r.firstElementChild) { var i = d.createElement("i"); i.textContent = r.textContent; r.textContent = ""; r.appendChild(i); } });
  /* заливка из точки входа */
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px"); }); });

  /* курсор: профиль рельса в кольце; над ссылкой — красный семафор с подписью */
  (function () {
    var c = $(".cur"); if (!c || !FINE || RM.matches) return;
    var ring = $(".cur-r", c), dot = $(".cur-d", c), tag = $(".cur-tag", c), x = -100, y = -100, rx = x, ry = y, id = 0;
    function loop() { rx += (x - rx) * .2; ry += (y - ry) * .2; ring.style.transform = "translate(" + rx + "px," + ry + "px)"; tag.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)"; id = Math.abs(x - rx) + Math.abs(y - ry) > .3 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY; dot.style.transform = "translate(" + x + "px," + y + "px)"; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, a = t.closest && t.closest("a,button,[data-cur],label,select,input,textarea");
      var field = t.closest && t.closest("input,textarea,select");
      var ph = t.closest && t.closest(".b-ph,.about-ph,.jobs-ph,.dir-i,.fl-media");
      c.classList.toggle("is-text", !!field);
      c.classList.toggle("is-link", !!a && !field && !(a.matches("[data-cur]") && a.classList.contains("dir-i")));
      c.classList.toggle("is-ph", !!ph && !(a && !a.classList.contains("dir-i")));
      tag.textContent = a ? (a.getAttribute("data-cur") || (a.matches("a[href^='tel:']") ? "Позвонить" : a.matches("a[href^='mailto:']") ? "Написать" : "Открыть")) : ph ? "Смотреть" : "";
      if (ph && !a) c.classList.remove("is-link");
      var light = t.closest && t.closest(".sheet"); c.classList.toggle("is-light", !!light);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { x = y = -100; });
  })();

  /* прогресс и пункт меню */
  (function () {
    var bar = $(".progress i"), links = $$(".nav a[href^='#']"), run = $(".nav .runner"), secs = links.map(function (a) { return $(a.hash); }), tick = false, cur = -1;
    function upd() {
      tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")";
      var i = -1; secs.forEach(function (s, k) { if (s && s.getBoundingClientRect().top < innerHeight * .4) i = k; });
      if (i !== cur) { cur = i; links.forEach(function (a, k) { a.toggleAttribute("aria-current", k === i); });
        if (run) { if (i < 0) run.style.width = "0"; else { var a = links[i]; run.style.width = a.offsetWidth - 26 + "px"; run.style.transform = "translateX(" + (a.offsetLeft + 13) + "px)"; } } }
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  })();

  /* ПИКЕТЫ ИСТОРИИ первого экрана */
  var PK = [
    [0, "1974", "10 ноября приказом министра транспортного строительства СССР создан трест «Бамстроймеханизация»"],
    [.16, "1975", "15 января — первые ковши грунта в земляное полотно дороги на Чару; 8 мая — первый поезд в Тынде"],
    [.33, "1989", "2 декабря в Тынде начались торжества по случаю сдачи БАМа в постоянную эксплуатацию"],
    [.5, "2006", "Компания приступила к модернизации Дальневосточной и Забайкальской железных дорог"],
    [.67, "2014", "Модернизация Восточного полигона железных дорог России: вторые пути, разъезды, станции на БАМе и Транссибе"],
    [.84, "2026", "52 года: в составе холдинга «Нацпроектстрой» — защита БАМа от лавин и камнепадов, электрификация линии на Советскую Гавань"]
  ];
  var hero = $(".hero"), pkY = $(".pk-y"), pkD = $(".pk-d"), pkB = $$(".pk-nav button");
  function setPk(k) {
    if (k === BSM.pk && pkY.textContent === PK[k][1]) return; BSM.pk = k; pkY.textContent = PK[k][1]; pkD.textContent = PK[k][2];
    pkB.forEach(function (b, i) { b.setAttribute("aria-pressed", i === k); });
    if (window.gsap && !still()) gsap.fromTo(".pk-txt", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "power3.out", overwrite: true });
  }
  function pinned() { return !NARROW.matches && !RM.matches && !hero.classList.contains("static"); }
  function heroScroll() {
    if (!pinned()) return; var r = hero.getBoundingClientRect(), span = hero.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -r.top / span));
    BSM.p = p; hero.classList.toggle("scrolled", p > .02);
    var k = 0; PK.forEach(function (x, i) { if (p >= x[0] - .001) k = i; }); setPk(k);
  }
  addEventListener("scroll", heroScroll, { passive: true });
  pkB.forEach(function (b, i) {
    b.addEventListener("click", function () {
      if (pinned()) { var y = hero.offsetTop + PK[i][0] * (hero.offsetHeight - innerHeight) + 2; if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: "smooth" }); }
      else { BSM.target = Math.min(1, PK[i][0] + .12); hero.classList.add("pk-on"); setPk(i); }
    });
  });

  /* оркестрованный вход ≤ 3 с */
  function intro() {
    hero.classList.add("go");
    if (!window.gsap || still()) return;
    var tl = gsap.timeline({ delay: root.classList.contains("seen") ? .1 : .85, defaults: { ease: "power3.out" } });
    tl.fromTo(".hz", { scale: 1.08, opacity: .2 }, { scale: 1, opacity: 1, duration: 1.8, ease: "power2.out" }, 0)
      .fromTo(".hero .ln>span", { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 1.1, stagger: .12, ease: "expo.out" }, .25)
      .fromTo(".hero .kicker", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .8 }, .2)
      .fromTo(".hero .lead", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8 }, .9)
      .fromTo(".hero-cta", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8 }, 1.05)
      .fromTo(".pk", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8 }, 1.25)
      .fromTo(".pk-nav", { opacity: 0 }, { opacity: 1, duration: 1 }, 1.4)
      .fromTo(".pk-nav li", { y: 8, opacity: 0 }, { y: 0, opacity: 1, stagger: .06, duration: .5 }, 1.45);
  }
  /* тихая жизнь: видео рассвета, пауза вне экрана и при «Остановить анимацию» */
  var vid = $(".hz-v");
  function vidUpd(on) { if (!vid) return; if (on && !still() && !d.hidden) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause(); }
  var heroOn = true; new IntersectionObserver(function (e) { heroOn = e[0].isIntersecting; vidUpd(heroOn); }).observe(hero);
  d.addEventListener("visibilitychange", function () { vidUpd(heroOn); }); d.addEventListener("kit:still", function () { vidUpd(heroOn); });
  RM.addEventListener && RM.addEventListener("change", function () { vidUpd(heroOn); heroScroll(); });

  /* НАПРАВЛЕНИЯ: бегущая подсветка строки + фото за курсором (механика 21st «Hover Effect») */
  (function () {
    var list = $(".dir"), hl = $(".dir-hl"), fl = $(".dir-float"), img = fl && $("img", fl), fx = 0, fy = 0, cx = 0, cy = 0, id = 0;
    if (!list) return;
    $$(".dir-i", list).forEach(function (li) {
      li.addEventListener("pointerenter", function () {
        hl.style.opacity = 1; hl.style.height = li.offsetHeight + "px"; hl.style.transform = "translateY(" + li.offsetTop + "px)";
        if (FINE && !RM.matches) { if (img.getAttribute("src") !== li.dataset.photo) img.src = li.dataset.photo; fl.classList.add("on"); }
      });
    });
    list.addEventListener("pointerleave", function () { hl.style.opacity = 0; fl.classList.remove("on"); });
    if (!FINE || RM.matches) return;
    function loop() { cx += (fx - cx) * .14; cy += (fy - cy) * .14; fl.style.transform = "translate(" + (cx + 30) + "px," + (cy - 100) + "px)"; id = Math.abs(fx - cx) + Math.abs(fy - cy) > .5 ? requestAnimationFrame(loop) : 0; }
    list.addEventListener("pointermove", function (e) { fx = e.clientX; fy = e.clientY; if (!id) id = requestAnimationFrame(loop); });
  })();

  /* карточки «Сделано»: свет за курсором */
  $$(".b").forEach(function (b) { b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); }); });

  /* ===== СХЕМА БАМА ===== */
  function P(lat, lon) { return [(lon - 107) * 27.03, (63 - lat) * 42.86]; }
  var G = { /* координаты — геокодер OpenStreetMap Nominatim, см. geo.json */
    sev: [55.636, 109.336, "Северобайкальск"], chara: [56.798, 118.273, "Новая Чара"], tynda: [55.15, 124.738, "Тында"], bam: [54.12, 123.698, "Бамовская"],
    berk: [56.576, 124.773, "Беркакит"], tommot: [58.962, 126.28, "Томмот"], nbest: [61.957, 129.911, "Нижний Бестях"], ykt: [62.027, 129.732, "Якутск"],
    ulak: [54.705, 128.466, "Улак"], urgal: [51.071, 132.606, "Новый Ургал"], chegd: [51.135, 133.036, "Чегдомын"], izv: [48.985, 131.55, "Известковая"],
    koms: [50.543, 137.023, "Комсомольск-на-Амуре"], vanino: [49.09, 140.261, "Ванино"], sovg: [48.966, 140.285, "Советская Гавань"], khab: [48.481, 135.076, "Хабаровск"],
    vlad: [43.115, 131.886, "Владивосток"], nakh: [42.825, 132.893, "Находка"], knev: [43.39, 132.146, "Кневичи"], skov: [53.98, 123.942, "Сковородино"],
    never: [53.979, 124.163, "Большой Невер"], belog: [50.88, 128.481, "Белогорск"], svob: [51.377, 128.135, "Свободный"], chita: [52.033, 113.501, "Чита"],
    karym: [51.623, 114.341, "Карымская"], zab: [49.645, 117.329, "Забайкальск"], kors: [46.633, 142.781, "Корсаков"], ysakh: [46.957, 142.727, "Южно-Сахалинск"], kholmsk: [47.041, 142.042, "Холмск"]
  };
  var LINES = [
    ["l-ts", ["chita", "karym", "bam", "skov", "svob", "belog", "khab", "vlad"]], ["l-br", ["karym", "zab"]], ["l-br", ["vlad", "knev"]], ["l-br", ["vlad", "nakh"]],
    ["l-br", ["izv", "chegd", "urgal"]], ["l-br", ["khab", "koms"]], ["l-br", ["kholmsk", "ysakh", "kors"]], ["l-br", ["bam", "tynda"]],
    ["l-ayam", ["tynda", "berk", "tommot", "nbest"]],
    ["l-bam", ["sev", "chara", "tynda", "ulak", "urgal", "koms", "vanino", "sovg"]]
  ];
  var PINS = { tynda: "Тында", tommot: "Томмот · АЯМ", never: "Большой Невер", chita: "Чита", ulak: "БАМ · Восточный полигон", vanino: "Ванино · Советская Гавань", khab: "Хабаровск", chegd: "Чегдомын", karym: "Карымская", zab: "Забайкальск", svob: "Свободный", vlad: "Владивосток", knev: "Кневичи", nakh: "Находка", kors: "Корсаков", ysakh: "Южно-Сахалинск" };
  /* объекты — со страниц oaobsm.ru «Объекты строительства», «История», новости */
  var OBJ = [
    [1974, 1974, "tynda", "Создан трест «Бамстроймеханизация»; силы — на центральный участок: Бамовская — Тында, Тында — Беркакит"],
    [1975, 1975, "tynda", "Первые ковши грунта в земполотно дороги на Чару; 8 мая — первый поезд в Тынде"],
    [1984, 2011, "tommot", "Железнодорожная линия БАМ — Тында — Беркакит — Томмот — Якутск"],
    [1989, 1989, "tynda", "2 декабря: торжества по случаю сдачи БАМа в постоянную эксплуатацию"],
    [1989, 1993, "never", "Земляное полотно Амуро-Якутской автодороги М56 Большой Невер — Якутск"],
    [1991, 2008, "chita", "Федеральная автодорога «Амур» Чита — Хабаровск"],
    [1992, 1993, null, "Автодорога к Мутновской геотермальной электростанции", "Камчатка"],
    [2000, 2011, null, "Подъездные пути к Эльгинскому месторождению угля", "Якутия"],
    [2002, 2002, null, "Кустовые площадки и автодороги Кынского месторождения нефти", "ЯНАО"],
    [2002, 2006, null, "Доставка горнорудных материалов с Куранахского рудного поля", "Якутия"],
    [2003, 2004, "kors", "Автодороги проекта «Сахалин 2», планировка завода СПГ и нефтяного терминала в Корсакове"],
    [2003, 2009, "ysakh", "Переустройство Сахалинской железной дороги на колею 1520 мм"],
    [2004, 2011, "karym", "Реконструкция линии Карымская — Забайкальск"],
    [2005, 2007, "chegd", "Переустройство участка Известковая — Чегдомын в зоне водохранилища Бурейской ГЭС"],
    [2005, 2011, "khab", "Забивка свай в Хабаровске"],
    [2007, 2019, null, "Путевой щебень на заводе «Адриановский»", "Забайкальский край"],
    [2007, 2019, null, "Путевой щебень на заводе «Курьян»", "Амурская область"],
    [2007, 2008, null, "Реконструкция М-7 «Волга», обход Нижнего Новгорода", "Нижегородская область"],
    [2008, 2009, "vanino", "Реконструкция Кузнецовского тоннеля, линия Комсомольск-на-Амуре — Советская Гавань"],
    [2008, 2009, "nakh", "Ж/д инфраструктура на участке Кузнецово, Находка — Хмыловский"],
    [2008, 2011, null, "Участок Яйва — Соликамск в обход техногенной аварии", "Пермский край"],
    [2009, 2012, null, "Совмещённая дорога Адлер — «Альпика-Сервис»", "Сочи"],
    [2010, 2011, "vlad", "Дорога пос. Новый — Де-Фриз — Седанка — бухта Патрокл с эстакадой"],
    [2010, 2012, "knev", "Новая линия Пост 13 км — Кневичи: поезда Владивосток — аэропорт"],
    [2011, 2013, "zab", "Развитие станции Забайкальск, сортировочная система колеи 1435 мм"],
    [2011, 2014, "khab", "Автодорога «Уссури» Хабаровск — Владивосток"],
    [2011, 2018, "never", "Федеральная трасса «Лена» Большой Невер — Якутск"],
    [2012, 2013, null, "Объекты Олимпийского парка", "Сочи"],
    [2013, 2015, null, "Усольский калийный комбинат: пути станции «Палашеры»", "Пермский край"],
    [2013, 2015, null, "Общежитие Финансового университета при Правительстве РФ", "Москва"],
    [2014, 2025, "ulak", "Модернизация Восточного полигона железных дорог России"],
    [2015, 2017, null, "Двухпутная электрифицированная линия Журавка — Миллерово", "Воронежская и Ростовская области"],
    [2016, 2019, "svob", "Подходы к мосту через Зею на Транссибе"],
    [2017, 2025, "svob", "Площадки для Амурской ТЭС"],
    [2018, 2021, "never", "Реконструкция трассы «Лена», участок 165–172 км"],
    [2025, 2025, "ulak", "Второй этап модернизации Восточного полигона"],
    [2026, 2026, "vanino", "Защита БАМа от лавин и камнепадов на 15 перегонах: Хуту — Имбо, Солони — Нальды"]
  ];
  var NS = "http://www.w3.org/2000/svg";
  function el(n, a, p) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function path(keys) { return keys.map(function (k, i) { var p = P(G[k][0], G[k][1]); return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(""); }
  (function buildMap() {
    var svg = $(".map-svg"); if (!svg) return;
    var gr = $(".grat", svg), gl = $(".lines", svg), gt = $(".labels", svg);
    for (var lat = 45; lat <= 60; lat += 5) { var a = P(lat, 107), b = P(lat, 144); el("path", { d: "M" + a[0] + " " + a[1] + "H" + b[0] }, gr); el("text", { x: 8, y: a[1] - 6 }, gr).textContent = lat + "°"; }
    for (var lon = 110; lon <= 140; lon += 10) { var c = P(63, lon); el("path", { d: "M" + c[0] + " 0V900" }, gr); el("text", { x: c[0] + 6, y: 892 }, gr).textContent = lon + "°"; }
    var draw = [];
    LINES.forEach(function (l) { var pth = el("path", { d: path(l[1]), "class": l[0] }, gl); draw.push(pth); if (l[0] === "l-bam") draw.push(el("path", { d: path(l[1]), "class": "l-bam-ties" }, gl)); });
    [["БАМ", 600, 405, "lt"], ["АЯМ", 548, 228, "lt lt2"], ["ТРАНССИБ", 305, 474, "lt lt2"], ["САХАЛИН", 900, 650, "lt lt2"]].forEach(function (t) { el("text", { x: t[1], y: t[2], "class": t[3] }, gt).textContent = t[0]; });
    [["ЯКУТИЯ", 60.6, 121], ["АМУРСКАЯ ОБЛ.", 53.2, 126.6], ["ХАБАРОВСКИЙ КРАЙ", 54.3, 134.5], ["ЗАБАЙКАЛЬСКИЙ КРАЙ", 54.6, 112.6], ["ПРИМОРСКИЙ КРАЙ", 45.6, 134.8]].forEach(function (r) { var p = P(r[1], r[2]); el("text", { x: p[0], y: p[1], "class": "rg" }, gt).textContent = r[0]; });
    ["sev", "chara", "berk", "ykt", "koms", "belog", "skov", "izv"].forEach(function (k) { var p = P(G[k][0], G[k][1]); el("circle", { cx: p[0], cy: p[1], r: 4, fill: "#101317", stroke: "#C9CED4", "stroke-width": 2 }, gt); el("text", { x: p[0] + (k === "sev" ? 8 : k === "izv" || k === "urgal" ? -10 : k === "koms" ? 22 : 10), y: p[1] + (k === "sev" ? 24 : k === "ykt" ? -10 : k === "koms" ? -16 : k === "izv" ? 20 : k === "urgal" ? -12 : -8), "text-anchor": k === "izv" || k === "urgal" ? "end" : "start" }, gt).textContent = G[k][2]; });

    /* точки-кнопки */
    var box = $(".pins"), card = $(".map-card"), sel = null;
    var pins = {};
    Object.keys(PINS).forEach(function (k) {
      var p = P(G[k][0], G[k][1]), b = d.createElement("button");
      b.type = "button"; b.className = "pin" + (p[0] > 800 ? " l-left" : ""); b.style.left = p[0] / 10 + "%"; b.style.top = p[1] / 9 + "%";
      b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", PINS[k] + ": показать работы"); b.dataset.cur = "Работы"; b.dataset.k = k;
      var s = d.createElement("span"); s.className = "pin-l"; s.textContent = PINS[k]; b.appendChild(s); box.appendChild(b); pins[k] = b;
      b.addEventListener("click", function (e) {
        var kk = k;
        /* точки рядом (Тында и Большой Невер на телефоне): берём ближайшую к пальцу */
        if (e.detail) { var best = 1e9; Object.keys(pins).forEach(function (x) { var q = pins[x]; if (q.classList.contains("off")) return; var r = q.getBoundingClientRect(), dd = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (dd < best) { best = dd; kk = x; } }); }
        open(kk === sel ? null : kk);
      });
    });
    var year = 2026, list = $(".obj"), out = $(".obj-out"), items = [];
    OBJ.slice().sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; }).forEach(function (o) {
      var li = d.createElement("li"), b = d.createElement("button"); b.type = "button";
      b.innerHTML = '<span class="y">' + (o[0] === o[1] ? o[0] : o[0] + "–" + o[1]) + '</span><span class="t"></span>';
      $(".t", b).textContent = o[3] + (o[2] ? "" : " · " + o[4]); b.dataset.cur = o[2] ? "На схеме" : "Вне схемы";
      if (!o[2]) b.setAttribute("aria-label", o[3] + ", " + o[4] + ", вне схемы");
      b.addEventListener("click", function () { if (o[2]) { if (year < o[0]) setYear(o[1]); open(o[2]); if (NARROW.matches) $(".map-box").scrollIntoView({ block: "center", behavior: RM.matches ? "auto" : "smooth" }); } });
      li.appendChild(b); list.appendChild(li); items.push([o, b]);
    });
    function open(k) {
      sel = k; Object.keys(pins).forEach(function (x) { pins[x].setAttribute("aria-expanded", x === k); });
      items.forEach(function (it) { it[1].classList.toggle("sel", !!k && it[0][2] === k); });
      if (!k) { card.hidden = true; return; }
      var objs = OBJ.filter(function (o) { return o[2] === k; });
      card.innerHTML = '<button type="button" class="x" aria-label="Закрыть">×</button><h3></h3><ul></ul>';
      $("h3", card).textContent = PINS[k];
      objs.forEach(function (o) { var li = d.createElement("li"); li.innerHTML = "<b></b>"; li.firstChild.textContent = o[0] === o[1] ? o[0] : o[0] + "–" + o[1]; li.appendChild(d.createTextNode(o[3])); $("ul", card).appendChild(li); });
      card.hidden = false; $(".x", card).addEventListener("click", function () { open(null); pins[k].focus(); });
      if (window.gsap && !still()) gsap.fromTo(card, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: "power3.out" });
    }
    var range = $("#yr"), o = $(".yr-o");
    function setYear(y) {
      year = +y; range.value = year; o.textContent = year;
      Object.keys(pins).forEach(function (k) {
        var mine = OBJ.filter(function (x) { return x[2] === k; });
        var started = mine.some(function (x) { return x[0] <= year; }), act = mine.some(function (x) { return x[0] <= year && x[1] >= year; });
        pins[k].classList.toggle("off", !started); pins[k].classList.toggle("act", act);
        if (!started && sel === k) open(null);
      });
      var n = 0; items.forEach(function (it) { var x = it[0], act = x[0] <= year && x[1] >= year; if (act) n++; it[1].classList.toggle("act", act); it[1].classList.toggle("fut", x[0] > year); });
      out.textContent = year + ": в работе " + n + " " + (n % 10 === 1 && n % 100 !== 11 ? "объект" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "объекта" : "объектов") + ". Объекты вне схемы отмечены регионом.";
    }
    range.addEventListener("input", function () { stop(); setYear(range.value); });
    var play = $(".yr-play"), tm = 0;
    function stop() { clearInterval(tm); tm = 0; play.classList.remove("on"); play.setAttribute("aria-label", "Проиграть годы"); }
    play.addEventListener("click", function () {
      if (tm) return stop(); if (year >= 2026) setYear(1974);
      play.classList.add("on"); play.setAttribute("aria-label", "Пауза");
      tm = setInterval(function () { if (year >= 2026) return stop(); setYear(year + 1); }, RM.matches ? 600 : 260);
    });
    setYear(2026);

    /* рисование линий на прокрутке (DrawSVG + scrub) */
    if (window.gsap && window.DrawSVGPlugin && !RM.matches) {
      gsap.registerPlugin(DrawSVGPlugin, ScrollTrigger);
      gsap.fromTo(draw, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", stagger: .08, scrollTrigger: { trigger: ".map-box", start: "top 85%", end: "top 25%", scrub: .6 } });
      gsap.from(".pin", { scale: 0, opacity: 0, stagger: .04, duration: .5, ease: "back.out(2)", clearProps: "transform,opacity", scrollTrigger: { trigger: ".map-box", start: "top 40%" } });
    }
  })();

  /* ТЕХНИКА: липкое фото меняется по прокрутке (механика 21st «Scroll 01») */
  (function () {
    var it = $$(".fl-i"), fs = $$(".fl-f"), bar = $(".fl-bar b"), cur = -1;
    if (!it.length) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) set(+e.target.dataset.i); }); }, { rootMargin: "-45% 0px -45% 0px" });
    it.forEach(function (x) { io.observe(x); });
    function set(i) { if (i === cur) return; cur = i; it.forEach(function (x, k) { x.classList.toggle("on", k === i); }); fs.forEach(function (f, k) { f.classList.toggle("on", k <= i); }); if (bar) bar.style.transform = "translateX(" + i * 100 + "%)"; }
    set(0);
  })();

  /* О КОМПАНИИ: параллакс фото Тынды */
  if (window.gsap && window.ScrollTrigger && !RM.matches) {
    gsap.fromTo(".about-ph img", { yPercent: -8 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: ".about-ph", start: "top bottom", end: "bottom top", scrub: true } });
  }

  /* ВАКАНСИИ: строка списка выбирает вакансию в форме */
  $$("[data-job]").forEach(function (b) {
    b.addEventListener("click", function () {
      var s = $("#job-sel"), f = $(".jobs-f"); s.value = b.dataset.job; f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash");
      f.scrollIntoView({ block: "center", behavior: RM.matches ? "auto" : "smooth" }); setTimeout(function () { $("input[name='Имя']", f).focus({ preventScroll: true }); }, 500);
    });
  });

  /* КОНТАКТЫ: схема двух адресов + карта по клику */
  (function () {
    var svg = $(".ct-svg"); if (!svg) return;
    var OF = { office: [55.1506, 124.7298, "Тында"], khab: [48.4694, 135.0751, "Хабаровск"] };
    function Q(lat, lon) { return [(lon - 119) * 26, (57.5 - lat) * 42]; }
    var g = $(".ct-lines", svg);
    [["sev", "chara", "tynda", "ulak", "urgal", "koms", "vanino"], ["chita", "karym", "bam", "skov", "svob", "belog", "khab"], ["bam", "tynda"], ["tynda", "berk"], ["khab", "koms"]].forEach(function (l, i) {
      el("path", { d: l.map(function (k, j) { var p = Q(G[k][0], G[k][1]); return (j ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(""), "class": "c1", "stroke-dasharray": i === 1 ? "8 5" : "none" }, g);
    });
    el("text", { x: 18, y: 30 }, g).textContent = "БАМ — сплошная, Транссиб — пунктир";
    var pinsBox = $(".ct-pins"), frame = $(".ct-frame"), items = $$(".ct-o"), pins = {};
    Object.keys(OF).forEach(function (k) {
      var p = Q(OF[k][0], OF[k][1]), b = d.createElement("button"); b.type = "button"; b.className = "ct-pin" + (k === "office" ? " on" : "");
      b.style.left = p[0] / 6 + "%"; b.style.top = p[1] / 4.7 + "%"; b.setAttribute("aria-label", OF[k][2] + ": выбрать адрес"); b.dataset.cur = "Адрес";
      var s = d.createElement("span"); s.textContent = OF[k][2]; b.appendChild(s); pinsBox.appendChild(b); pins[k] = b;
      b.addEventListener("click", function () { pick(k); });
    });
    function pick(k) { items.forEach(function (li) { var on = li.dataset.o === k; li.classList.toggle("on", on); $(".ct-sel", li).setAttribute("aria-pressed", on); }); Object.keys(pins).forEach(function (x) { pins[x].classList.toggle("on", x === k); }); }
    items.forEach(function (li) {
      var k = li.dataset.o; $(".ct-sel", li).addEventListener("click", function () { pick(k); });
      $(".ct-show", li).addEventListener("click", function () {
        pick(k); var c = OF[k];
        frame.innerHTML = '<iframe title="Карта: ' + c[2] + '" loading="lazy" src="https://yandex.ru/map-widget/v1/?ll=' + c[1] + "," + c[0] + "&z=15&pt=" + c[1] + "," + c[0] + ',pm2rdm"></iframe><button type="button" class="x">Закрыть карту</button>';
        frame.hidden = false; $(".x", frame).addEventListener("click", function () { frame.hidden = true; frame.innerHTML = ""; });
      });
    });
  })();

  /* старт после kit */
  function ready() { intro(); heroScroll(); }
  if (window.KIT) ready(); else d.addEventListener("kit:ready", ready);
})();
