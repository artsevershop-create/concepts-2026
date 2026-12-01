/* Молокозавод Петропавловский: упаковка перелетает между цветными плашками.
   Все цифры и названия — с molkam.ru (каталог, магазины, статистика, оптовикам). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, G = window.gsap;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqW = matchMedia("(min-width:901px)");
  var N = " ", COLD = "4 ± 2 ºС".replace(/ /g, N);
  function el(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fmt(n) { return n.toLocaleString("ru-RU").replace(/\s/g, N); }

  /* ---------- данные каталога: [фото, название, жирность, упаковка, вес, срок, примечание, хранение] ---------- */
  var LINES = [
    [["01", "Молоко 3,2 %, 1 л", "3,2 %", "Полиэтиленовая плёнка", "1 л", "72 часа"],
     ["02", "Молоко цельное", "3,5–4,5 %", "ПЭТ‑бутылка", "1 л", "7 суток"],
     ["03", "Молоко 1 %", "1 %", "ПЭТ‑бутылка", "1 л", "7 суток"],
     ["04", "«Умница» с йодказеином", "3,2 %", "Полиэтиленовая плёнка", "0,5 л", "72 часа"],
     ["05", "Молоко 3,2 %, 0,5 л", "3,2 %", "Полиэтиленовая плёнка", "0,5 л", "3 суток"],
     ["06", "Топлёное молоко", "3,2 %", "ПЭТ‑бутылка", "1 л", "5 суток"],
     ["07", "Молоко 2,5 %", "2,5 %", "Полиэтиленовая плёнка", "500 мл", "72 часа"]],
    [["10", "Биокефир", "3,2 %", "Полиэтиленовая плёнка", "400 г", "7 суток"],
     ["08", "Кефир 3,2 % в бутылке", "3,2 %", "ПЭТ‑бутылка", "1000 г", "5 суток"],
     ["09", "Кефир 3,2 %", "3,2 %", "Полиэтиленовая плёнка", "400 г", "5 суток"],
     ["11", "Кефир с лактулозой", "3,2 %", "Полиэтиленовая плёнка", "400 г", "5 суток"],
     ["12", "Кефир 1 %", "1 %", "Полиэтиленовая плёнка", "400 г", "5 суток"],
     ["13", "Кефир 2,5 %", "2,5 %", "Полиэтиленовая плёнка", "400 г", "5 суток"]],
    [["14", "Ряженка", "3,2 %", "Полиэтиленовая плёнка", "400 г", "5 суток"],
     ["15", "Варенец с лактулозой", "3,2 %", "Полиэтиленовая плёнка", "400 г", "5 суток"],
     ["16", "Простокваша", "3,2 %", "Полипропиленовый стаканчик", "250 г", "5 суток"],
     ["17", "Ацидофилин", "3,2 %", "Полиэтиленовая плёнка", "400 г", "5 суток"]],
    [["19", "Йогурт фруктовый", "2,5 %", "Полиэтиленовая плёнка", "400 г", "5 суток", "В ассортименте: «Персик», «Клубника», «Черника», «Вишня», «Яблоко‑Груша‑Морковь» и без наполнителей."],
     ["18", "Биойогурт «Бифиленд»", "2,5 %", "Полипропиленовый стакан", "130 г", "5 суток", "В ассортименте: «Злаки», «Абрикос‑Злаки», «Клубника‑Злаки», «Груша‑Ваниль‑Злаки»."],
     ["20", "«Снежок»", "2,5 %", "Полиэтиленовая плёнка", "400 г", "5 суток", "Напиток кисломолочный йогуртный."]],
    [["22", "Творог 5 % и 9 %", "5 %, 9 %", "Кашированная фольга", "200 г", "36 часов", "Для промпереработки — полиэтиленовые мешки по 10 кг."],
     ["21", "Творог с фруктами", "4 %", "Полипропиленовый стакан", "200 г", "3 суток", "В ассортименте: с курагой, с черносливом."],
     ["23", "Сырок творожный сладкий", "8 %", "Кашированная фольга", "100 г", "72 часа", "В ассортименте: с сахаром и ванилином; с сахаром и изюмом."],
     ["24", "Тесто для сырников «Крестьянское»", "7 %", "Кашированная фольга", "200 г", "72 часа", "Полуфабрикат творожный, сладкое."]],
    [["25", "Сметана", "15 %, 20 %", "Полипропиленовый стакан", "200, 250, 400 г", "7 суток"],
     ["26", "Сыворотка молочная", "—", "Полиэтиленовая плёнка", "1 л", "5 суток", "Пастеризованная."]],
    [["27", "Пломбир «Российское»", "12 %", "Пластиковая тара", "100 или 450 г", "6 месяцев", "Мороженое в ассортименте.", "−18 ºС"],
     ["28", "Коктейль шоколадный", "2,5 %", "ПЭТ‑бутылка", "1 л", "7 суток", "Молочный коктейль."]]
  ];
  var NAMES = ["Молоко", "Кефир", "Ряженка и варенец", "Йогурт", "Творог", "Сметана", "Мороженое и коктейли"];
  var plates = $$(".plate"), slots = $$("[data-slot]"), fly = $(".fly"), flyIn = $(".fly-in"), flyImgs = [];

  /* ---------- вкладки со скользящей пилюлей и стрелками (механика 21st «Animated Tabs») ---------- */
  function roving(box, sel) {
    box.addEventListener("keydown", function (e) {
      var dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!dir) return;
      var b = $$(sel, box), i = b.indexOf(d.activeElement); if (i < 0) return; e.preventDefault();
      var n = b[(i + dir + b.length) % b.length]; n.focus(); n.click();
    });
  }
  function tabs(box, labels, onPick) {
    var pill = $(".pill", box), btns = labels.map(function (t, i) {
      var b = el("button", "", t); b.type = "button"; b.setAttribute("role", "tab"); box.appendChild(b);
      b.addEventListener("click", function () { pick(i); onPick(i); }); return b;
    });
    function place() { var b = btns.filter(function (x) { return x.getAttribute("aria-selected") === "true"; })[0]; if (!b) return; pill.style.width = b.offsetWidth + "px"; pill.style.height = b.offsetHeight + "px"; pill.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)"; }
    function pick(i) { btns.forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; }); place(); }
    roving(box, "button"); addEventListener("resize", place); if (d.fonts) d.fonts.ready.then(place);
    pick(0); onPick(0);
  }

  /* ---------- плашки: чипы продуктов и карточка характеристик ---------- */
  function pop(node) { if (G && !mqR.matches) G.fromTo(node, { rotation: -16, scale: .8 }, { rotation: 0, scale: 1, duration: .7, ease: "back.out(2.2)", overwrite: true }); }
  function pickProduct(li, k, user) {
    var p = LINES[li][k], plate = plates[li], spec = $(".spec", plate), img = $(".slot img", plate), src = "img/p" + p[0] + ".webp";
    $$(".chip", plate).forEach(function (c, i) { c.setAttribute("aria-selected", i === k); c.tabIndex = i === k ? 0 : -1; });
    spec.textContent = ""; spec.appendChild(el("h3", "", p[1].replace(/ /g, N)));
    var dl = el("dl");
    [["Жирность", p[2]], ["Упаковка", p[3]], ["Вес единицы", p[4]], ["Срок годности", p[5]]].forEach(function (r) { var w = el("div"); w.appendChild(el("dt", "", r[0])); w.appendChild(el("dd", "", r[1].replace(/ (?=[%лгм])/g, N))); dl.appendChild(w); });
    spec.appendChild(dl); spec.appendChild(el("p", "", (p[6] ? p[6] + " " : "") + "Хранение: " + (p[7] || COLD) + "."));
    spec.classList.remove("swap"); void spec.offsetWidth; spec.classList.add("swap");
    if (!user) return;
    img.src = src; img.alt = p[1]; flyImgs[li + 1].src = src;
    pop(root.classList.contains("flying") ? flyIn : img);
  }
  plates.forEach(function (plate, li) {
    var box = $(".chips", plate);
    LINES[li].forEach(function (p, k) { var b = el("button", "chip", p[1].replace(/ /g, N)); b.type = "button"; b.setAttribute("role", "tab"); b.dataset.cur = "Показать"; b.addEventListener("click", function () { pickProduct(li, k, true); }); box.appendChild(b); });
    roving(box, ".chip"); pickProduct(li, 0, false);
  });

  /* ---------- летящая упаковка ---------- */
  slots.forEach(function (s) { var i = new Image(); i.src = $("img", s).getAttribute("src"); i.alt = ""; i.decoding = "async"; flyIn.appendChild(i); flyImgs.push(i); });
  var P = [], vh = 0, FW = 460, shown = [-1, -1], caps = $(".caps"), capBtns = [];
  function pagePos(e) { var x = 0, y = 0, n = e; while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y]; } // без учёта transform — анимации не сбивают замер
  function measure() {
    vh = innerHeight;
    P = slots.map(function (s, i) { var p = pagePos(s), w = s.offsetWidth, h = s.offsetHeight; return { x: p[0] + w / 2, y: p[1] + h / 2, s: Math.max(w, h) / FW, r: i ? (i % 2 ? 6 : -6) : -9, c: p[1] + h / 2 - vh / 2 }; });
    draw();
  }
  function ss(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function draw() {
    if (!P.length || !root.classList.contains("flying")) return;
    var s = scrollY, n = P.length, i = 0, u = 0;
    while (i < n - 1 && s >= P[i + 1].c) i++;
    if (i < n - 1 && s > P[i].c) u = ss(((s - P[i].c) / (P[i + 1].c - P[i].c) - .26) / .48);
    var a = P[i], b = P[Math.min(i + 1, n - 1)], arc = Math.sin(Math.PI * u);
    var x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u - s, sc = (a.s + (b.s - a.s) * u) * (1 + .14 * arc), rot = a.r + (b.r - a.r) * u + arc * (i % 2 ? -22 : 22);
    var cur = (u < .5 ? i : i + 1) - 1, on = s > P[1].c - vh * .6 && s < P[n - 1].c + vh * .6;
    if (shown[1] !== cur + (on ? 100 : 0)) { shown[1] = cur + (on ? 100 : 0); caps.classList.toggle("on", on); capBtns.forEach(function (c, k) { c.setAttribute("aria-current", k === cur); }); }
    if (y < -FW || y > vh + FW) { fly.style.visibility = "hidden"; return; }
    fly.style.visibility = "";
    fly.style.transform = "translate3d(" + (x - FW / 2).toFixed(1) + "px," + (y - FW / 2).toFixed(1) + "px,0) rotate(" + rot.toFixed(2) + "deg) scale(" + sc.toFixed(4) + ")";
    var out = i, inn = Math.min(i + 1, n - 1), front = u < .5 ? out : inn; // переворот: на ребре старая упаковка сменяется новой
    if (shown[0] !== front) { flyImgs.forEach(function (im, k) { im.style.opacity = k === front ? 1 : 0; }); shown[0] = front; }
    flyImgs[front].style.transform = u > 0 && u < 1 ? "rotateY(" + (front === out ? u * 180 : u * 180 - 180).toFixed(1) + "deg)" : "";
  }
  plates.forEach(function (pl, i) {
    var b = el("button"); b.type = "button"; b.style.setProperty("--c", getComputedStyle(pl).getPropertyValue("--bg")); b.setAttribute("aria-label", NAMES[i]); b.dataset.cur = NAMES[i].split(" ")[0];
    b.appendChild(el("i")); b.appendChild(el("span", "", NAMES[i]));
    b.addEventListener("click", function () { var y = P[i + 1].c; K.lenis ? K.lenis.scrollTo(y) : scrollTo({ top: y, behavior: "smooth" }); });
    caps.appendChild(b); capBtns.push(b);
  });
  function mode() { var on = mqW.matches && !mqR.matches; root.classList.toggle("flying", on); shown = [-1, -1]; if (on) measure(); }
  mqW.addEventListener("change", mode); mqR.addEventListener("change", mode);

  /* ---------- прокрутка: полёт, прогресс чтения ---------- */
  var bar = $(".progress i"), tick = false;
  function onScroll() { tick = false; draw(); bar.style.transform = "scaleX(" + (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4) + ")"; }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", measure); addEventListener("load", measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(d.body);
  mode(); onScroll();

  /* текущий раздел в меню */
  var links = $$(".nav a[href^='#']");
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle("is-cur", a.hash === "#" + e.target.id); }); }); }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(function (a) { var t = $(a.hash); if (t) io.observe(t); });

  /* ---------- магазины ---------- */
  var H1 = "Пн–пт 10:00–20:00, обед 14:00–14:45. Сб, вс 10:00–19:00", H2 = "Пн–пт 09:30–19:30, обед 14:00–14:45. Сб, вс 10:00–19:00";
  var SHOPS = [
    ["p", "Торговый павильон", "ул. Ларина, 22 (р‑н Северо‑Восток)", H1],
    ["p", "Торговый павильон", "ул. Кроноцкая, 16", H1],
    ["p", "Ярмарка, 10 км", "ул. Крутобереговая, 2", H1],
    ["e", "Оптово‑розничный магазин", "г. Елизово, ул. Пограничная, 24/1", "Пн–пт 09:00–19:00, обед 13:00–13:45. Сб, вс 10:00–19:00"],
    ["p", "Магазин, 8 км", "проспект Победы, 2/2 (ТЦ «Арбат»)", H1],
    ["p", "Торговое место в ТЦ «Глобус»", "Вулканная улица, 59", H1],
    ["p", "Торговое место, 5 км", "ул. Тельмана, 38", "Вт–пт 11:00–19:00, сб 11:00–18:00, обед 14:00–14:36. Вс, пн — выходной"],
    ["p", "Купава АЗС", "ул. Тушканова, 13", H1],
    ["p", "Павильон «Силуэт»", "проспект 50 лет Октября, 28", H1],
    ["p", "Северо‑Восток", "торговая точка в Универсальном рынке", H1],
    ["p", "Павильон", "ул. Академика Королёва, 45/3, ТЦ «Миркурий»", H1],
    ["p", "Павильон", "ул. Звёздная, 7б", H1],
    ["p", "Торговое место", "ул. Циолковского, 25, торговый центр «БАМ»", H1],
    ["p", "Торговое место, КП", "ул. Пограничная, 2/2, ТЦ «Галант‑Плаза»", H2],
    ["p", "Торговое место, 6 км", "проспект 50 лет Октября, 16, рынок 6 км (гастрономия)", H2],
    ["p", "Магазин оптовый", "проспект Победы, 16 (здание завода)", "Пн–сб 09:00–17:30, обед 13:00–13:30. Вс 09:00–15:00"],
    ["p", "Магазин розничный", "проспект Победы, 16 (здание завода)", "Пн–пт 09:00–19:00, обед 13:00–13:45. Сб, вс 09:00–18:00"],
    ["p", "Павильон «Садовая»", "ул. Океанская, 121", H1],
    ["e", "Торговое место", "г. Елизово, ул. Завойко, 4, Центральный рынок (отдел «Продукты»)", "Пн–пт 09:00–19:00, технический перерыв 14:00–14:45. Сб, вс 09:00–19:00"],
    ["v", "Павильон", "г. Вилючинск, мкр. Северная, 10", "Пн–сб 10:00–19:00, обед 15:00–15:30. Вс 10:00–17:00"],
    ["v", "Купава Рыбачий", "г. Вилючинск, п. Рыбачий, ул. Нахимова, 35а", "Пн–пт 10:00–18:00, обед 15:00–15:48. Сб, вс — выходной"]
  ];
  var CITY = [["", "Все"], ["p", "Петропавловск‑Камчатский"], ["e", "Елизово"], ["v", "Вилючинск"]], city = "", list = $("#shopList"), q = $("#shopQ"), cnt = $("#shopN");
  function plural(n) { var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? "адрес" : a > 1 && a < 5 && (b < 12 || b > 14) ? "адреса" : "адресов"; }
  function shops() {
    var t = q.value.trim().toLowerCase().replace(/ё/g, "е"), n = 0; list.textContent = "";
    SHOPS.forEach(function (s) {
      if (city && s[0] !== city) return; if (t && (s[1] + " " + s[2]).toLowerCase().replace(/ё/g, "е").indexOf(t) < 0) return; n++;
      var li = el("li", "shop"); if (s[0] !== "p") li.appendChild(el("em", "", s[0] === "e" ? "Елизово" : "Вилючинск"));
      li.appendChild(el("b", "", s[1] + " · " + s[2])); li.appendChild(el("span", "", s[3])); list.appendChild(li);
    });
    if (!n) list.appendChild(el("li", "shop-empty", "По такому запросу точек нет. Попробуйте название улицы короче."));
    cnt.textContent = n + N + plural(n) + " в списке";
    if (G && !mqR.matches && n) G.from(list.children, { opacity: 0, y: 14, duration: .45, stagger: .025, ease: "power2.out", overwrite: true, clearProps: "all" });
  }
  tabs($("#cityTabs"), CITY.map(function (c) { return c[1]; }), function (i) { city = CITY[i][0]; shops(); });
  q.addEventListener("input", shops);

  /* ---------- статистика приёма молока, кг (таблицы molkam.ru/statistika) ---------- */
  var SUP = ["ООО СХП «Лесное» (МУСХП «СовКам»)", "АО «Сосновское»", "АО «Заречное»", "СХПК «Кам Агро»", "СХА «Апачинская»", "ООО «Заозерный»", "Частники"];
  var YEARS = { 2025: [492241, 727024, 264235, 641238, 682593, 1077143, 3760896], 2024: [337652, 917766, 234724, 586814, 729833, 1125905, 4057836], 2023: [347932, 944984, 81571, 534840, 718170, 1325629, 4077910], 2022: [688000, 695930, 1112115, 637573, 698986, 1580244, 3495968], 2021: [900526, 641230, 533471, 488170, 722591, 2242077, 3096209], 2020: [983921, 462160, 555146, 618886, 570855, 2185890, 2862233] };
  var TOTAL = { 2025: 7645370, 2024: 7990580, 2023: 8031036, 2022: 8908816, 2021: 8624274, 2020: 8239091 };
  var M26 = [617493, 459668, 574215, 570455, 600651, 654928, 762052, 718480, 627082, 561991, 468233], MON = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь"];
  var TABS = ["2026, по месяцам", "2025", "2024", "2023", "2022", "2021", "2020"], bars = $("#bars");
  function chart(i) {
    var rows, total, note, max;
    if (!i) { rows = MON.map(function (m, k) { return [m, M26[k]]; }); total = M26.reduce(function (a, b) { return a + b; }, 0); note = "кг сырого молока за январь — ноябрь 2026 года, все поставщики"; max = 800000; }
    else { var y = TABS[i]; rows = SUP.map(function (n, k) { return [n, YEARS[y][k]]; }); total = TOTAL[y]; note = "кг сырого молока за " + y + " год"; max = 4200000; }
    $("#chTotal").textContent = fmt(total); $("#chNote").textContent = note; bars.textContent = "";
    rows.forEach(function (r) { var row = el("div", "bar"); row.setAttribute("role", "listitem"); row.appendChild(el("b", "", r[0])); row.appendChild(el("span", "num", fmt(r[1]) + N + "кг")); var t = el("i"); row.appendChild(t); bars.appendChild(row); requestAnimationFrame(function () { requestAnimationFrame(function () { t.style.setProperty("--v", (r[1] / max).toFixed(4)); }); }); });
  }
  tabs($("#yearTabs"), TABS, chart);
  (function spark() {
    var ys = [2020, 2021, 2022, 2023, 2024, 2025], g = $("#sparkDots"), dstr = "", NS = "http://www.w3.org/2000/svg";
    ys.forEach(function (y, i) {
      var x = 30 + i * 92, v = TOTAL[y], py = 118 - (v - 7400000) / 1600000 * 90; dstr += (i ? "L" : "M") + x + " " + py.toFixed(1);
      var c = d.createElementNS(NS, "circle"); c.setAttribute("cx", x); c.setAttribute("cy", py.toFixed(1)); c.setAttribute("r", 6); g.appendChild(c);
      [[py - 14, (v / 1e6).toFixed(2).replace(".", ",") + " млн кг", "v"], [146, y, ""]].forEach(function (t) { var e = d.createElementNS(NS, "text"); e.setAttribute("x", x); e.setAttribute("y", t[0]); if (t[2]) e.setAttribute("class", t[2]); e.textContent = t[1]; g.appendChild(e); });
    });
    $("#sparkLine").setAttribute("d", dstr);
  })();

  /* оптовикам: какие документы нужны */
  var DOCS = [["ООО, ЗАО, ПО, ОАО", ["Устав", "ИНН", "ОГРН", "Приказ на руководителя", "Реквизиты банка", "Карточка предприятия с адресом и телефонами", "Выписка из ЕГРЮЛ", "Доверенность, если договор подписывает не руководитель"]],
              ["ИП", ["Паспорт: 1–2 лист и лист с пропиской", "ИНН", "ОГРИП", "СНИЛС", "Реквизиты банка", "Карточка предприятия с адресом и телефонами", "Выписка из ЕГРЮЛ", "Доверенность, если договор подписывает не руководитель"]]];
  tabs($("#docTabs"), DOCS.map(function (x) { return x[0]; }), function (i) { var l = $("#docList"); l.textContent = ""; DOCS[i][1].forEach(function (t) { l.appendChild(el("li", "", t)); }); });

  /* печать вокруг «с 1960»: буквы по кругу (механика 21st «Spinning Text») */
  (function () { var r = $(".seal-ring"), t = "молоко с местных ферм · молоко с местных ферм · "; t.split("").forEach(function (ch, i) { var s = el("span", "", ch); s.style.transform = "rotate(" + (i * 360 / t.length).toFixed(2) + "deg)"; r.appendChild(s); }); })();

  /* миссия «зажигается» по словам */
  var glow = $("#glow"), words = [];
  glow.setAttribute("aria-label", glow.textContent);
  glow.innerHTML = glow.textContent.split(" ").map(function (w) { return "<span aria-hidden='true'>" + w + "</span>"; }).join(" ");
  words = $$("span", glow);
  function lit(p) { var k = Math.round(p * words.length); words.forEach(function (w, i) { w.classList.toggle("lit", i < k); }); }

  /* кнопки: заливка из точки входа; подсветка карточек за курсором */
  d.addEventListener("pointerover", function (e) { var b = e.target.closest && e.target.closest(".btn"); if (!b) return; var r = b.getBoundingClientRect(); b.style.setProperty("--bx", e.clientX - r.left + "px"); b.style.setProperty("--by", e.clientY - r.top + "px"); });
  d.addEventListener("pointermove", function (e) { var c = e.target.closest && e.target.closest(".spec,.shop"); if (!c) return; var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); }, { passive: true });

  /* ---------- курсор-крышка (только мышь, без reduced motion — правило в CSS) ---------- */
  (function () {
    var c = $(".cur"), tag = $("b", c), tx = 0, ty = 0, x = 0, y = 0, id = 0;
    function loop() { x += (tx - x) * .22; y += (ty - y) * .22; c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .3 ? requestAnimationFrame(loop) : 0; }
    d.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; if (!c.classList.contains("on")) { x = tx; y = ty; c.classList.add("on"); }
      var t = e.target.closest ? e.target.closest("[data-cur]") : null, l = e.target.closest ? e.target.closest("a,button,label,input,select,textarea") : null;
      c.classList.toggle("is-tag", !!t); c.classList.toggle("is-link", !t && !!l); if (t && tag.textContent !== t.dataset.cur) tag.textContent = t.dataset.cur;
      if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerdown", function () { c.classList.add("is-down"); }); d.addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    root.addEventListener("pointerleave", function () { c.classList.remove("on"); });
  })();

  /* ---------- GSAP: вход первого экрана, параллакс, рисование графика ---------- */
  if (!G || mqR.matches) { lit(1); return; }
  if (window.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin);
  var heroPack = root.classList.contains("flying") ? flyIn : $(".slot--hero img");
  G.timeline({ delay: root.classList.contains("seen") ? .1 : .75, defaults: { ease: "power4.out" }, onComplete: measure })
    .from(".sun", { scale: 0, duration: .9, ease: "back.out(1.3)" })
    .from(".bear", { y: 140, opacity: 0, duration: .9, clearProps: "transform,opacity" }, "-=.55")
    .from(".h1 .ln>span", { yPercent: 112, duration: .95, stagger: .1 }, "-=.8")
    .from("[data-h]", { y: 26, opacity: 0, duration: .7, stagger: .09 }, "-=.55")
    .from(".seal", { scale: 0, rotation: -120, duration: .8, ease: "back.out(1.6)" }, "-=.7")
    .from(heroPack, { scale: 0, rotation: -50, duration: .8, ease: "back.out(1.7)" }, "-=.6");
  // тихая жизнь: параллакс за мышью (свойство translate, чтобы не спорить с transform)
  (function () {
    var hero = $(".hero"), items = [[$(".sun"), 6], [$(".bear"), 11], [$(".seal"), 16]], tx = 0, ty = 0, x = 0, y = 0, id = 0;
    function loop() { x += (tx - x) * .08; y += (ty - y) * .08; items.forEach(function (it) { it[0].style.translate = (x * it[1]).toFixed(1) + "px " + (y * it[1]).toFixed(1) + "px"; }); id = Math.abs(tx - x) + Math.abs(ty - y) > .003 ? requestAnimationFrame(loop) : 0; }
    if (K.FINE) hero.addEventListener("pointermove", function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; if (!id) id = requestAnimationFrame(loop); }, { passive: true });
  })();
  if (window.ScrollTrigger) {
    G.registerPlugin(ScrollTrigger);
    $$(".big").forEach(function (b, i) { G.fromTo(b, { xPercent: i % 2 ? 5 : -5 }, { xPercent: i % 2 ? -3 : 3, ease: "none", scrollTrigger: { trigger: b, start: "top bottom", end: "bottom top", scrub: .6 } }); });
    ScrollTrigger.create({ trigger: glow, start: "top 85%", end: "bottom 45%", onUpdate: function (s) { lit(s.progress); }, onLeave: function () { lit(1); } });
    G.from(".taste img", { yPercent: 18, ease: "none", stagger: .08, scrollTrigger: { trigger: ".taste", start: "top bottom", end: "top 40%", scrub: .8 } });
    if (window.DrawSVGPlugin) {
      G.from("#sparkLine", { drawSVG: "0%", ease: "none", scrollTrigger: { trigger: ".spark", start: "top 88%", end: "top 45%", scrub: .5 } });
      G.from("#sparkDots>*", { opacity: 0, stagger: .04, scrollTrigger: { trigger: ".spark", start: "top 80%", end: "top 45%", scrub: .5 } });
    }
  } else lit(1);
})();
