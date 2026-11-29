/* АО «Чукотснаб» — поведение макета. Все данные — со страниц chukotsnab.ru (about, services, fuelings/*, prays, purchases, news). */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), R = mqR.matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger, GEO = window.GEO;
  if (G) G.registerPlugin.apply(G, [ST, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));
  mqR.addEventListener("change", function () { location.reload(); });

  /* ---------- данные ---------- */
  var AREAS = { anadyr: "г. Анадырь", anadyrskiy: "Анадырский р-н", bilibinskiy: "Билибинский р-н", chaunskiy: "Чаунский р-н", providenskiy: "Провиденский р-н" };
  var POINTS = [ // services/fuelings/* ; k — населённый пункт на карте (null — нет точных координат)
    { a: "anadyr", n: "АЗС г. Анадырь", t: "azs", k: "anadyr" },
    { a: "anadyr", n: "Склад ГСМ уч. № 2 Анадырь (ДЭС)", t: "st", k: "anadyr" },
    { a: "anadyrskiy", n: "АЗС Ваеги", t: "azs", k: "vaegi" },
    { a: "anadyrskiy", n: "АЗС Канчалан", t: "azs", k: "kanchalan" },
    { a: "anadyrskiy", n: "АЗС Марково", t: "azs", k: "markovo" },
    { a: "anadyrskiy", n: "АЗС Усть-Белая", t: "azs", k: "ustbelaya" },
    { a: "anadyrskiy", n: "АЗС Чуванское", t: "azs", k: "chuvanskoe" },
    { a: "anadyrskiy", n: "Склад ГСМ уч. 1 Мыс Обсервации", t: "st", k: null },
    { a: "anadyrskiy", n: "Склад ГСМ уч. Беринговский", t: "st", k: "beringovsky" },
    { a: "anadyrskiy", n: "Склад ГСМ уч. Марково (Яры)", t: "st", k: "markovo" },
    { a: "bilibinskiy", n: "АЗС «Кепервеем»", t: "azs", k: "keperveem" },
    { a: "bilibinskiy", n: "АЗС Илирней", t: "azs", k: "ilirney" },
    { a: "bilibinskiy", n: "АЗС Омолон", t: "azs", k: "omolon" },
    { a: "bilibinskiy", n: "АЗС Островное", t: "azs", k: "ostrovnoe" },
    { a: "bilibinskiy", n: "Дымный нефтесклад Билибино", t: "st", k: "bilibino" },
    { a: "bilibinskiy", n: "Склад ГСМ уч. Анюйск", t: "st", k: "anyuysk" },
    { a: "bilibinskiy", n: "Склад ГСМ уч. Билибино", t: "st", k: "bilibino" },
    { a: "providenskiy", n: "Склад ГСМ уч. Провидения", t: "st", k: "provideniya" },
    { a: "chaunskiy", n: "АЗС Певек", t: "azs", k: "pevek" },
    { a: "chaunskiy", n: "Склад ГСМ уч. Певек", t: "st", k: "pevek" }
  ];
  var NAMES = { anadyr: "Анадырь", pevek: "Певек", bilibino: "Билибино", keperveem: "Кепервеем", ostrovnoe: "Островное", ilirney: "Илирней", anyuysk: "Анюйск", omolon: "Омолон", markovo: "Марково", chuvanskoe: "Чуванское", vaegi: "Ваеги", ustbelaya: "Усть-Белая", kanchalan: "Канчалан", beringovsky: "Беринговский", egvekinot: "Залив Креста", provideniya: "Провидения", lavrentiya: "Лаврентия" };
  var AIR = [["Марково", "markovo"], ["Провидения", "provideniya"], ["Лаврентия", "lavrentiya"], ["Залив Креста", "egvekinot"], ["Омолон", "omolon"], ["Беринговский", "beringovsky"]];
  var FUELS = [ // about: «производит операции со следующими нефтепродуктами»
    ["Топливо", "Бензин автомобильный"], ["Топливо", "Бензин прочий"], ["Топливо", "Дизельное топливо"], ["Топливо", "Керосин. Топливо реактивное"], ["Топливо", "Мазут"], ["Битум", "Битум"],
    ["Масла", "Гидравлические масла"], ["Масла", "Индустриальные масла"], ["Масла", "Компрессорные масла"], ["Масла", "Моторные масла"], ["Масла", "Трансмиссионные масла"], ["Масла", "Трансформаторные масла"], ["Масла", "Турбинные масла"],
    ["Прочее", "Масла и смазки разные. СОЖ"], ["Прочее", "ГСМ и нефтепродукты разные"]
  ];
  var FCOL = { "Топливо": "#F2B705", "Битум": "#5B5048", "Масла": "#B9822E", "Прочее": "#6E9CC2" };
  var PRICES = [ // services/prays: подписи и даты файлов
    ["2026"], ["01.11.2026", "Прайсы с 01.11.2026 — действующая редакция", 1],
    ["2026", "Ещё 11 редакций в 2026 году: с 01.10, 21.09, 01.09, 01.07, 05.06, 15.05, 08.05, 01.05, 01.04, 20.02 и 01.01"],
    ["2025"], ["28.11.2025", "Масла — новые цены с 01.12.2025"], ["01.07.2025", "Оптовые цены на наливные НП, розничные цены, цены по смарт-картам, НП в бочкотаре"],
    ["20.06.2025", "В розницу добавлены позиции масел"], ["10.03.2025", "С 01.03.2025 вместо надбавки — тариф за обеспечение ВС вне регламента аэропорта"],
    ["01.02.2025", "Внесён Тосол А-65 Д"],
    ["2024"], ["11.11.2024", "Изменение цен на жидкость «И-М»"], ["01.11.2024", "Изменение цен на моторные масла"], ["10.10.2024", "Изменение цен перевозки на СБ «Славянка-020»"],
    ["27.09.2024", "Изменение цен реализации нефтепродуктов"], ["18.09.2024", "Дополнены услуги лаборатории «Певек»"], ["20.08.2024", "Включён тариф по анализу «Внешний вид» (ГОСТ 8313-88)"]
  ];
  var PURCH = [ // purchases
    [6, "Приобретение услуг по перевозке грузов морским и внутренним водным транспортом", "08.09.23", "14.09.23"],
    [5, "Приобретение услуг по перевозке грузов", "14.08.23", "18.08.23"],
    [4, "Приобретение услуг по перевозке грузов", "14.08.23", "18.08.23"],
    [3, "Проведение строительно-технической экспертизы", "10.10.22", "14.10.22"],
    [2, "Приобретение услуг по организации перевозки грузов", "10.10.22", "14.10.22"],
    [1, "Приобретение лодки РИБ Baltic Аполлон 490 в комплекте с ПЛМ Suzuki DF50ALT", "19.07.22", "26.07.22"]
  ];

  /* цифры на странице — из данных */
  var K = { points: POINTS.length, areas: Object.keys(AREAS).length, air: AIR.length, fuels: FUELS.length };
  $$("[data-k]").forEach(function (el) { el.textContent = K[el.dataset.k]; });

  /* ---------- карта ---------- */
  var P = GEO.pts, NS = "http://www.w3.org/2000/svg";
  function pathOf(a) { return "M" + a.map(function (p) { return p.join(","); }).join("L"); }
  function curve(ks, bend) { // плавная линия через населённые пункты (условная)
    var a = ks.map(function (k) { return typeof k === "string" ? P[k] : k; }), s = "M" + a[0].join(",");
    for (var i = 1; i < a.length; i++) { var p = a[i - 1], q = a[i], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1];
      s += " Q" + (mx - dy * (bend || .12)).toFixed(0) + "," + (my + dx * (bend || .12)).toFixed(0) + " " + q.join(","); }
    return s;
  }
  var BOATS = [curve(["anadyr", "kanchalan"], .2), curve(["anadyr", "ustbelaya", "markovo", "chuvanskoe"], .1), curve(["markovo", "vaegi"], .2),
    curve([[735, 560], "beringovsky"], -.1), curve([[735, 560], [690, 505], [668, 455], "egvekinot"], .05), curve([[735, 560], [800, 540], "provideniya"], -.08), curve(["provideniya", [935, 470], [925, 400], "lavrentiya"], .05)];
  var ROADS = [curve(["pevek", "bilibino"], .08), curve(["bilibino", "keperveem"], .2), curve(["bilibino", "ostrovnoe", "anyuysk"], .1), curve(["bilibino", "ilirney"], .15), curve(["keperveem", "omolon"], .12)];
  function el(tag, at, par) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
  function ship(par) { var g = el("g", { "class": "m-ship" }, par); el("path", { d: "M-11 0 L9 0 L13 -4 L-9 -4 Z" }, g); el("rect", { x: -6, y: -7, width: 9, height: 3 }, g); return g; }
  function buildMap(svg, scene) {
    var defs = el("defs", {}, svg), cp = el("clipPath", { id: "cl-" + (scene ? "s" : "p") }, defs); el("path", { d: GEO.land }, cp);
    for (var i = 1; i < 8; i++) el("path", { "class": "m-grid", d: "M0 " + i * 90 + " Q500 " + (i * 90 - 40) + " 1000 " + i * 90 }, svg);
    el("path", { "class": "m-land", d: GEO.land }, svg);
    el("path", { "class": "m-reg", d: GEO.adm, "clip-path": "url(#cl-" + (scene ? "s" : "p") + ")" }, svg);
    var g = { svg: svg };
    if (scene) {
      /* пунктир раскрывается маской: DrawSVG рисует сплошную копию в маске, сам пунктир не трогает */
      var mi = 0, masks = [];
      var route = function (cls, dd) {
        var m = el("mask", { id: "mk" + (++mi), maskUnits: "userSpaceOnUse", x: -200, y: -200, width: 1400, height: 1200 }, defs);
        masks.push(el("path", { d: dd, fill: "none", stroke: "#fff", "stroke-width": 10, "stroke-linecap": "round" }, m));
        var p = el("path", { "class": cls, d: dd, mask: "url(#mk" + mi + ")" }, svg); p.mk = masks[masks.length - 1]; return p;
      };
      g.seaE = route("m-sea", curve([[1010, 760], [800, 610], [720, 535], [640, 498], "anadyr"], .04));
      g.seaN = route("m-sea", curve([GEO.seaN[0], GEO.seaN[2], GEO.seaN[3], "pevek"], -.05));
      g.boats = BOATS.map(function (s) { return route("m-boat", s); });
      g.roads = ROADS.map(function (s) { return route("m-road", s); });
      g.mk = function (a) { return [].concat(a).map(function (p) { return p.mk; }); };
      g.tagE = el("text", { "class": "m-tag", x: 800, y: 700 }, svg); g.tagE.textContent = "↑ из Находки";
      g.tagN = el("text", { "class": "m-tag", x: 70, y: 56 }, svg); g.tagN.textContent = "из Мурманска →";
      var lg = el("g", { "class": "m-legend", transform: "translate(24 640)" }, svg);
      [["m-sea", "танкеры"], ["m-boat", "мелкотоннажные суда"], ["m-road", "автотранспорт"]].forEach(function (x, i) {
        el("path", { "class": x[0], d: "M0 " + i * 24 + " h38" }, lg); var t = el("text", { x: 50, y: i * 24 + 5 }, lg); t.textContent = x[1]; });
      g.shipE = ship(svg); g.shipN = ship(svg);
    }
    // населённые пункты
    Object.keys(NAMES).forEach(function (k) { el("circle", { "class": "m-dot", cx: P[k][0], cy: P[k][1], r: 4 }, svg); });
    // пункты заправки по населённым пунктам
    var by = {};
    POINTS.forEach(function (p) { if (!p.k) return; (by[p.k] = by[p.k] || []).push(p); });
    g.pts = Object.keys(by).map(function (k) {
      var st = by[k].every(function (p) { return p.t === "st"; }), x = P[k][0], y = P[k][1];
      var gg = el("g", { "class": "m-pt" + (st ? " st" : ""), "data-k": k, "data-a": by[k][0].a }, svg);
      el("circle", { "class": "m-halo", cx: x, cy: y, r: 16 }, gg);
      if (st) el("rect", { x: x - 7, y: y - 7, width: 14, height: 14, rx: 2 }, gg); else el("circle", { cx: x, cy: y, r: 7.5 }, gg);
      return gg;
    });
    // подписи
    Object.keys(NAMES).forEach(function (k) {
      var big = k === "anadyr" || k === "pevek", dx = { omolon: 12, keperveem: 12, ilirney: 12, anyuysk: -66, ostrovnoe: -98, chuvanskoe: -110, vaegi: 12, beringovsky: 14, provideniya: -60, lavrentiya: -100, egvekinot: -128, kanchalan: -20, ustbelaya: -40, markovo: -78, ilirney: 14 }[k];
      var dy = { kanchalan: -16, ustbelaya: -16, keperveem: 24, markovo: 6, provideniya: 30, anadyr: 30, ilirney: 18, anyuysk: -14 }[k];
      if (k === "keperveem") dx = -96;
      var t = el("text", { "class": "m-lbl" + (big ? " big" : ""), x: P[k][0] + (dx == null ? 12 : dx), y: P[k][1] + (dy == null ? -12 : dy) }, svg);
      t.textContent = NAMES[k];
      if (!scene && !big) t.setAttribute("opacity", ".75");
    });
    return g;
  }
  var SM = buildMap($('[data-map="scene"]'), true);
  var PM = buildMap($('[data-map="points"]'), false);

  /* ---------- нефтепродукты ---------- */
  $("[data-tanks]").innerHTML = FUELS.map(function (f, i) {
    return '<div class="tank" style="--c:' + FCOL[f[0]] + ';--lvl:' + (18 + (i * 37) % 46) + '%" data-rv><small>' + f[0] + "</small><b>" + f[1] + "</b></div>";
  }).join("");

  /* ---------- пункты: вкладки + карта ---------- */
  var tabs = $("[data-tabs]"), list = $("[data-ptlist]"), keys = Object.keys(AREAS);
  tabs.innerHTML = keys.map(function (a, i) {
    var n = POINTS.filter(function (p) { return p.a === a; }).length;
    return '<button type="button" role="tab" aria-selected="' + (i === 0) + '" data-a="' + a + '">' + AREAS[a] + "<span>" + n + "</span></button>";
  }).join("");
  function showArea(a) {
    $$("button", tabs).forEach(function (b) { b.setAttribute("aria-selected", b.dataset.a === a); });
    list.innerHTML = POINTS.filter(function (p) { return p.a === a; }).map(function (p) {
      return '<li><i class="' + p.t + '"></i><span>' + p.n + "</span><small>" + (p.t === "azs" ? "АЗС" : "склад") + "</small></li>";
    }).join("");
    PM.svg.classList.add("pts-dim");
    PM.pts.forEach(function (g) { g.classList.toggle("on", g.dataset.a === a); });
    if (G && !R) { G.fromTo($$("li", list), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: .5, stagger: .05, ease: "power3.out" });
      G.fromTo(PM.pts.filter(function (g) { return g.dataset.a === a; }).map(function (g) { return g.querySelector(".m-halo"); }), { attr: { r: 8 }, opacity: 1 }, { attr: { r: 30 }, opacity: 0, duration: 1.4, ease: "power2.out", stagger: .08 }); }
  }
  tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) showArea(b.dataset.a); });
  tabs.addEventListener("keydown", function (e) { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; var bs = $$("button", tabs), i = bs.indexOf(d.activeElement); if (i < 0) return; var n = bs[(i + (e.key === "ArrowRight" ? 1 : bs.length - 1)) % bs.length]; n.focus(); showArea(n.dataset.a); });
  showArea("anadyr");

  /* ---------- табло аэропортов ---------- */
  var board = $("[data-board]"), W = 13;
  function cells(s) { var o = ""; s = s.toUpperCase(); for (var i = 0; i < W; i++) o += "<b>" + (s[i] && s[i] !== " " ? s[i] : "&nbsp;") + "</b>"; return o; }
  board.innerHTML = AIR.map(function (a) {
    return '<div class="brow" role="row"><span class="cells" role="cell" aria-label="' + a[0] + '" data-word="' + a[0] + '">' + cells(R ? a[0] : "") + '</span><span class="fu" role="cell">ТС-1 · заправка ВС · «И-М»</span><span class="co" role="cell">договор · 100&nbsp;% предоплата</span></div>';
  }).join("");
  var ABC = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ";
  function flapIn(row, delay) {
    var word = row.dataset.word.toUpperCase(), bs = $$("b", row);
    bs.forEach(function (b, i) {
      var target = word[i] && word[i] !== " " ? word[i] : " ", n = 0, max = 6 + i;
      setTimeout(function tick() { if (n++ < max && target !== " ") { b.textContent = ABC[(Math.random() * ABC.length) | 0]; setTimeout(tick, 34); } else b.textContent = target; }, delay + i * 40);
    });
  }
  if (!R) KIT.onView(board, function (v) { if (v && !board.dataset.done) { board.dataset.done = 1; $$("[data-word]", board).forEach(function (r, i) { flapIn(r, i * 110); }); } });

  /* ---------- лента прайса ---------- */
  $("[data-tline]").innerHTML = '<i class="fill" aria-hidden="true"></i>' + PRICES.map(function (p) {
    if (p.length === 1) return '<li class="yr" aria-hidden="true">' + p[0] + "</li>";
    var dt = p[0].length === 4 ? "" : '<time datetime="' + p[0].split(".").reverse().join("-") + '">' + p[0] + "</time>";
    return "<li" + (p[2] ? ' class="now"' : "") + ">" + dt + "<p>" + p[1] + "</p></li>";
  }).join("");

  /* ---------- закупки ---------- */
  $("[data-pur]").innerHTML = PURCH.map(function (p) {
    return '<li data-rv><span class="no"><small>Запрос КП</small>№&nbsp;' + p[0] + "</span><p>АО «Чукотснаб» планирует: " + p[1].charAt(0).toLowerCase() + p[1].slice(1) + '</p><span class="dt">Опубликован ' + p[2] + "<br>Итоги " + p[3] + '</span><span class="st">Архив</span></li>';
  }).join("");

  /* ---------- форма: списки ---------- */
  var places = []; POINTS.forEach(function (p) { var n = p.k ? NAMES[p.k] : "Мыс Обсервации"; if (places.indexOf(n) < 0) places.push(n); });
  $("[data-ptselect]").innerHTML = '<option value="">Выберите пункт</option>' + places.sort().map(function (n) { return "<option>" + n + "</option>"; }).join("");
  $("[data-fuelselect]").innerHTML = '<option value="">Выберите нефтепродукт</option>' + FUELS.map(function (f) { return "<option>" + f[1] + "</option>"; }).join("");

  /* сгенерированные блоки появляются так же, как data-reveal из kit.js (он отработал раньше, чем они появились) */
  (function () {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$("[data-rv]").forEach(function (e, i) { e.setAttribute("data-reveal", ""); e.style.transitionDelay = (i % 4) * 70 + "ms"; io.observe(e); });
  })();

  /* ---------- бегущая строка ---------- */
  var mq = $("[data-marq]"), words = Object.keys(NAMES).map(function (k) { return NAMES[k]; });
  mq.innerHTML = (words.concat(words)).map(function (w) { return "<span>" + w + "</span>"; }).join("");

  /* ---------- курсор ---------- */
  (function cursor() {
    if (!FINE || R) return;
    var c = $(".cur"), dot = $(".cur-dot"), ring = $(".cur-ring"), lab = ring.firstChild, x = -100, y = -100, rx = -100, ry = -100, id = 0;
    function loop() { rx += (x - rx) * .2; ry += (y - ry) * .2; dot.style.transform = "translate(" + x + "px," + y + "px)"; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; id = Math.abs(x - rx) + Math.abs(y - ry) > .3 ? requestAnimationFrame(loop) : 0; }
    d.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, ph = t.closest && t.closest("[data-cur-ph]"), a = t.closest && t.closest("a,button,[data-cur]"), tx = t.closest && t.closest("input:not([type=checkbox]),textarea,select");
      c.classList.toggle("is-text", !!tx); c.classList.toggle("is-link", !!a && !tx); c.classList.toggle("is-ph", !a && !!ph);
      c.classList.toggle("on-dark", !!(t.closest && t.closest('[data-theme="night"]')));
      lab.textContent = a ? (a.dataset.cur || (a.getAttribute("role") === "tab" ? "Район" : "Открыть")) : ph ? ph.dataset.curPh : "";
    }, { passive: true });
    d.addEventListener("pointerdown", function () { c.classList.add("is-down"); }); d.addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("pointerleave", function () { x = y = -100; });
  })();

  /* ---------- прогресс и меню ---------- */
  var bar = $(".progress i");
  function prog() { var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; }
  addEventListener("scroll", prog, { passive: true }); prog();
  (function menu() {
    var links = $$("[data-menu] a"), run = $(".runner"), cur = null;
    function place(a) { if (!a || innerWidth <= 900) { run.style.opacity = 0; return; } run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]; links.forEach(function (l) { l.classList.toggle("is-cur", l === a); }); cur = a; place(a); } }); }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) { var s = $(l.hash); if (s) io.observe(s); l.addEventListener("pointerenter", function () { place(l); }); });
    $("[data-menu]").addEventListener("pointerleave", function () { place(cur); });
    addEventListener("resize", function () { place(cur); });
  })();

  /* ---------- табличка маршрутов в hero ---------- */
  (function flap() {
    var t = $("[data-flap]"), sub = $("[data-flap-sub]"), R2 = [["Находка → Анадырь", "танкеры · восточное побережье"], ["Мурманск → Певек", "танкеры · Северный морской путь"], ["Анадырь → сёла", "мелкотоннажные суда"], ["Певек → Билибино", "автотранспорт"]], i = 0;
    if (R || !G) return;
    setInterval(function () {
      if (KIT.still || d.hidden) return; i = (i + 1) % R2.length;
      G.timeline().to([t, sub], { yPercent: -100, autoAlpha: 0, duration: .35, ease: "power2.in" })
        .add(function () { t.textContent = R2[i][0]; sub.textContent = R2[i][1]; })
        .fromTo([t, sub], { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .5, ease: "power3.out", stagger: .06 });
    }, 4200);
  })();

  /* ---------- reduced motion или без GSAP: всё на месте ---------- */
  if (R || !G || !ST) {
    $$(".curtain").forEach(function (c) { c.remove(); });
    G && G.set([SM.shipE, SM.shipN], { autoAlpha: 0 });
    return;
  }

  /* ---------- вход: шторка → hero ---------- */
  var tl = G.timeline({ defaults: { ease: "power3.out" } });
  tl.to(".curtain span", { opacity: 1, duration: .3 })
    .to(".curtain i", { scaleX: 1, duration: .55, ease: "power2.inOut" }, "<")
    .to(".curtain", { clipPath: "inset(0 0 100% 0)", duration: .7, ease: "power3.inOut" }, "+=.05")
    .set(".curtain", { display: "none" })
    .from(".hero-ph img", { scale: 1.12, duration: 2.4, ease: "power2.out" }, "-=.7")
    .from(".h1 .ln>span", { yPercent: 110, duration: 1, stagger: .09 }, "-=2.1")
    .from(".kicker, .lead, .hero-cta, .trust li, .hero-board", { autoAlpha: 0, y: 22, duration: .8, stagger: .07 }, "-=.6")
    .fromTo(".hm", { drawSVG: "0%" }, { drawSVG: "100%", duration: 2.2, ease: "power2.inOut" }, "-=1.2");
  /* танкер идёт к порту Певека — медленно, цикл 48 с */
  G.set(".tanker", { scaleX: -1.3, scaleY: 1.3, transformOrigin: "50% 50%" });
  G.to(".tanker", { motionPath: { path: "#hRoute", align: "#hRoute", alignOrigin: [.5, .9] }, duration: 48, ease: "none", repeat: -1, delay: 1.5 });
  /* медленный дрейф фото и уход hero при прокрутке */
  G.to(".hero-ph", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  G.to(".hero-in", { y: -60, autoAlpha: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });

  /* бегущая строка: скорость от прокрутки */
  (function () {
    var x = 0, v = 0, half = 0; function meas() { half = mq.scrollWidth / 2; } meas(); addEventListener("resize", meas);
    ST.create({ onUpdate: function (s) { v = Math.min(12, Math.abs(s.getVelocity()) / 300); } });
    KIT.raf(mq, function (t, dt) { x -= (0.6 + v) * dt / 16; v *= .92; if (-x > half) x += half; mq.style.transform = "translateX(" + x.toFixed(1) + "px)"; }, 60);
  })();

  /* ---------- сигнатурная сцена: северный завоз на прокрутке ---------- */
  var steps = $$(".steps li"), mm = G.matchMedia();
  function stepOn(i) { steps.forEach(function (s, j) { s.classList.toggle("is-on", j === i); }); }
  function sceneTl() {
    var t = G.timeline({ defaults: { ease: "none" } }), pE = SM.seaE, pN = SM.seaN;
    G.set([SM.shipE, SM.shipN], { autoAlpha: 0, scale: 1.7 });
    t.fromTo(SM.mk(pE), { drawSVG: "0%" }, { drawSVG: "100%", duration: 1 }, 0)
      .set(SM.shipE, { autoAlpha: 1 }, 0).to(SM.shipE, { motionPath: { path: pE, align: pE, alignOrigin: [.5, .5], autoRotate: true }, duration: 1 }, 0)
      .from(SM.tagE, { autoAlpha: 0, duration: .3 }, 0)
      .fromTo(SM.mk(pN), { drawSVG: "0%" }, { drawSVG: "100%", duration: 1 }, 1.2)
      .set(SM.shipN, { autoAlpha: 1 }, 1.2).to(SM.shipN, { motionPath: { path: pN, align: pN, alignOrigin: [.5, .5], autoRotate: true }, duration: 1 }, 1.2)
      .from(SM.tagN, { autoAlpha: 0, duration: .3 }, 1.2)
      .fromTo(SM.mk(SM.boats), { drawSVG: "0%" }, { drawSVG: "100%", duration: .7, stagger: .1 }, 2.4)
      .fromTo(SM.mk(SM.roads), { drawSVG: "0%" }, { drawSVG: "100%", duration: .7, stagger: .1 }, 3.6)
      .from(SM.pts, { scale: 0, transformOrigin: "50% 50%", duration: .3, stagger: .05, ease: "back.out(2)" }, 4.8)
      .to(".scene .m-halo", { attr: { r: 26 }, opacity: 0, startAt: { opacity: 1, attr: { r: 8 } }, duration: .5, stagger: .05 }, 4.9);
    return t;
  }
  mm.add("(min-width: 901px)", function () {
    var t = sceneTl();
    ST.create({ trigger: ".scene", start: "top top", end: "+=320%", pin: ".scene-pin", scrub: .8, animation: t,
      onUpdate: function (s) { var p = s.progress * t.duration(); stepOn(p < 1.1 ? 0 : p < 2.3 ? 1 : p < 3.5 ? 2 : p < 4.7 ? 3 : 4); } });
  });
  mm.add("(max-width: 900px)", function () {
    var t = sceneTl();
    ST.create({ trigger: ".scene-map", start: "top 75%", end: "bottom 35%", scrub: .6, animation: t });
  });

  /* лента прайса заполняется по прокрутке; цепочка грузов загорается */
  G.to(".tline .fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".tline", start: "top 70%", end: "bottom 60%", scrub: true } });
  var chain = $("[data-chain]"), cl = $$("li", chain);
  ST.create({ trigger: chain, start: "top 80%", end: "top 35%", scrub: true, onUpdate: function (s) { chain.style.setProperty("--p", s.progress.toFixed(3)); cl.forEach(function (li, i) { li.classList.toggle("on", s.progress >= i / 3 - .01); }); } });
  /* уровень в «резервуарах» поднимается при появлении */
  KIT.onView($("[data-tanks]"), function (v) { if (v && !G.tk) G.tk = G.from(".tank", { "--lvl": "0%", duration: 1.6, stagger: .05, ease: "power2.out" }); }, { threshold: .2 });
  addEventListener("load", function () { ST.refresh(); });
})();
