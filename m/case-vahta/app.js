/* «Заезд» — вакансии, калькулятор, сцена «дорога вахтовика», форма отклика. Все цифры считаются здесь из одних данных. */
(function () {
  "use strict";
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var KIT = window.KIT || { REDUCED: matchMedia("(prefers-reduced-motion: reduce)").matches, FINE: matchMedia("(hover:hover) and (pointer:fine)").matches };
  var G = window.gsap, ST = window.ScrollTrigger;
  var loops = [];
  var rub = function (n) { return Math.round(n).toLocaleString("ru-RU") + " ₽"; };
  var plural = function (n, a, b, c) { n = Math.abs(n) % 100; var m = n % 10; return n > 10 && n < 20 ? c : m > 1 && m < 5 ? b : m === 1 ? a : c; };

  /* ---------- данные (вымышленные) ---------- */
  var RK = 1.7, VAHTA_DAY = 1200, NDFL = 0.13;
  var SCH = { "15/15": [15, 15], "30/30": [30, 30], "45/45": [45, 45], "60/30": [60, 30] };
  var PLACES = ["Участок «Север-7», Тазовский район", "Промысел «Кедровый», Пуровский район", "Куст № 41, Надымский район", "Посёлок «Сухая Протока», Ямальский район"];
  var VAC = [
    { t: "Помощник бурильщика КРС", dir: "Бурение", sch: "30/30", rate: 3200, need: ["Промбезопасность"], novice: true, p: 0 },
    { t: "Бурильщик КРС 6 разряда", dir: "Бурение", sch: "30/30", rate: 5200, need: ["Промбезопасность", "Работы на высоте"], p: 0 },
    { t: "Оператор по добыче нефти и газа", dir: "Добыча", sch: "15/15", rate: 3900, need: ["Промбезопасность"], p: 1 },
    { t: "Электромонтёр 5 разряда", dir: "Добыча", sch: "30/30", rate: 4000, need: ["Электробезопасность"], p: 1 },
    { t: "Электрогазосварщик", dir: "Сварка", sch: "45/45", rate: 4800, need: ["НАКС"], p: 2 },
    { t: "Сварщик-аргонщик", dir: "Сварка", sch: "60/30", rate: 5000, need: ["НАКС"], p: 2 },
    { t: "Монтажник технологических трубопроводов", dir: "Строительство", sch: "45/45", rate: 3800, need: ["Работы на высоте"], p: 2 },
    { t: "Машинист бульдозера", dir: "Строительство", sch: "60/30", rate: 4100, need: ["Тракторист-машинист"], p: 2 },
    { t: "Стропальщик", dir: "Строительство", sch: "30/30", rate: 2800, need: ["Стропальщик"], p: 0 },
    { t: "Подсобный рабочий", dir: "Строительство", sch: "60/30", rate: 2300, need: [], novice: true, p: 2 },
    { t: "Водитель вахтового автобуса", dir: "Транспорт", sch: "30/30", rate: 3300, need: ["Права C/E"], p: 0 },
    { t: "Машинист ППУ", dir: "Транспорт", sch: "45/45", rate: 3900, need: ["Права C/E"], p: 1 },
    { t: "Повар вахтового посёлка", dir: "Посёлок", sch: "30/30", rate: 2600, need: [], p: 3 },
    { t: "Кухонный рабочий", dir: "Посёлок", sch: "45/45", rate: 1900, need: [], novice: true, p: 3 }
  ];
  VAC.forEach(function (v, i) { v.id = "v" + i; v.where = PLACES[v.p]; v.pay = calc(v, v.sch, 0, 0).gross; });

  /* одна формула для карточек и калькулятора */
  function calc(v, sch, north, extra) {
    var days = SCH[sch][0] + extra, base = v.rate * days;
    var rk = base * (RK - 1), nb = base * north / 100, wage = base + rk + nb, vd = VAHTA_DAY * days;
    var tax = wage * NDFL, net = wage - tax + vd;
    return { base: base, rk: rk, nb: nb, vd: vd, tax: tax, gross: wage + vd, net: net, month: net / ((days + SCH[sch][1]) / 30) };
  }
  console.assert(Math.round(calc({ rate: 1000 }, "30/30", 0, 0).gross) === 87000, "формула калькулятора");

  /* ---------- ближайший заезд ---------- */
  (function () {
    var t = new Date(2026, 11, 15), now = new Date(); now.setHours(0, 0, 0, 0);
    while (t < now) t.setDate(t.getDate() + 30);
    var n = Math.round((t - now) / 864e5);
    $("#nextDate").textContent = t.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
    $("#nextLeft").textContent = n === 0 ? "сегодня" : "через " + n + " " + plural(n, "день", "дня", "дней");
  })();

  /* ---------- вакансии ---------- */
  var list = $("#vacList"), st = { dir: "Все", sch: "Все", pay: 0 };
  list.innerHTML = VAC.map(function (v) {
    return '<li class="vc" data-cur="Откликнуться" data-id="' + v.id + '">' +
      '<div class="vc__top"><div><p class="vc__dir">' + v.dir + '</p><h3>' + v.t + '</h3></div><span class="vc__sch num" aria-label="График ' + v.sch + '">' + v.sch + '</span></div>' +
      '<p class="vc__pay num">' + rub(v.pay) + '<small>за вахту до НДФЛ · ' + rub(v.rate) + ' смена</small></p>' +
      '<ul class="vc__meta">' + (v.novice ? '<li class="new">Без опыта</li>' : "") + (v.need.length ? v.need.map(function (n) { return "<li>" + n + "</li>"; }).join("") : '<li>Допуски не нужны</li>') + '</ul>' +
      '<p class="vc__where">' + v.where + '</p>' +
      '<a class="btn" href="#otklik" data-apply="' + v.id + '"><span>Откликнуться</span></a></li>';
  }).join("") + '<li class="vac__empty" hidden><p>Под такие условия сейчас мест нет. Оставьте отклик&nbsp;— позовём, когда появятся.</p></li>';

  function chips(box, key, vals) {
    box.innerHTML = ["Все"].concat(vals).map(function (x) {
      var n = x === "Все" ? VAC.length : VAC.filter(function (v) { return v[key] === x; }).length;
      return '<button type="button" class="chip" aria-pressed="' + (x === "Все") + '" data-v="' + x + '">' + x + "<small>" + n + "</small></button>";
    }).join("");
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", box).forEach(function (c) { c.setAttribute("aria-pressed", c === b); });
      st[key] = b.dataset.v; filter();
    });
  }
  chips($("#fDir"), "dir", ["Бурение", "Добыча", "Сварка", "Строительство", "Транспорт", "Посёлок"]);
  chips($("#fSch"), "sch", Object.keys(SCH));
  var fPay = $("#fPay");
  fPay.addEventListener("input", function () { st.pay = +fPay.value; $("#fPayOut").textContent = rub(st.pay); filter(); });
  $("#fReset").addEventListener("click", function () {
    st = { dir: "Все", sch: "Все", pay: 0 }; fPay.value = 0; $("#fPayOut").textContent = rub(0);
    $$(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.v === "Все"); }); filter();
  });
  function filter() {
    var shown = [];
    $$(".vc").forEach(function (el) {
      var v = VAC[+el.dataset.id.slice(1)];
      var ok = (st.dir === "Все" || v.dir === st.dir) && (st.sch === "Все" || v.sch === st.sch) && v.pay >= st.pay;
      if (ok) shown.push(el); el.classList.toggle("is-out", !ok);
    });
    $(".vac__empty").hidden = shown.length > 0;
    $("#vacN").textContent = shown.length; $("#vacW").textContent = plural(shown.length, "вакансия", "вакансии", "вакансий");
    $("#fReset").hidden = st.dir === "Все" && st.sch === "Все" && !st.pay;
    if (G && !KIT.REDUCED) G.fromTo(shown, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .5, stagger: .04, ease: "power3.out", overwrite: true });
  }
  filter();

  /* ---------- калькулятор ---------- */
  var cVac = $("#cVac"), cSch = $("#cSch"), cNorth = $("#cNorth"), cExtra = $("#cExtra");
  var opts = VAC.map(function (v) { return '<option value="' + v.id + '">' + v.t + " · " + rub(v.rate) + "/смена</option>"; }).join("");
  cVac.innerHTML = opts;
  Object.keys(SCH).forEach(function (s) { var l = d.createElement("label"); l.innerHTML = '<input type="radio" name="cSch" value="' + s + '"><span class="num">' + s + "</span>"; cSch.appendChild(l); });
  var bars = [["Ставка × смены", "base"], ["Районный коэффициент 1,7", "rk"], ["Северная надбавка", "nb"], ["Надбавка за вахтовый метод", "vd"], ["НДФЛ 13 %", "tax"]];
  $("#cBars").innerHTML = bars.map(function (b) { return '<li class="' + (b[1] === "tax" ? "minus" : "") + '"><span>' + b[0] + '</span><b class="num" data-k="' + b[1] + '"></b><span class="bar"><i data-b="' + b[1] + '"' + (b[1] === "tax" ? ' style="--c:#FF9D8A"' : "") + "></i></span></li>"; }).join("");
  var shownNet = 0;
  function recalc(src) {
    var v = VAC[+cVac.value.slice(1)];
    if (src === "vac") { var r = cSch.querySelector('[value="' + v.sch + '"]'); r.checked = true; }
    var sch = cSch.querySelector("input:checked").value, n = +cNorth.value, ex = +cExtra.value, r2 = calc(v, sch, n, ex);
    $("#cNorthOut").textContent = n + " %"; $("#cExtraOut").textContent = ex;
    bars.forEach(function (b) {
      $('[data-k="' + b[1] + '"]').textContent = (b[1] === "tax" ? "−" : "") + rub(r2[b[1]]);
      $('[data-b="' + b[1] + '"]').style.transform = "scaleX(" + Math.max(.004, r2[b[1]] / r2.gross).toFixed(3) + ")";
    });
    $("#cMonth").textContent = rub(r2.month);
    var el = $("#cNet");
    if (G && !KIT.REDUCED) { var o = { n: shownNet }; G.to(o, { n: r2.net, duration: .6, ease: "power3.out", overwrite: true, onUpdate: function () { el.textContent = rub(o.n); } }); }
    else el.textContent = rub(r2.net);
    shownNet = r2.net;
  }
  cVac.addEventListener("change", function () { recalc("vac"); });
  [cSch, cNorth, cExtra].forEach(function (e) { e.addEventListener("input", function () { recalc(); }); });
  recalc("vac");

  /* ---------- сцена «Дорога вахтовика» ---------- */
  var CITIES = [
    { n: "Москва", lat: 55.75, lon: 37.62, iata: "SVO" }, { n: "Краснодар", lat: 45.04, lon: 38.98, iata: "KRR" },
    { n: "Казань", lat: 55.79, lon: 49.12, iata: "KZN" }, { n: "Самара", lat: 53.2, lon: 50.15, iata: "KUF" },
    { n: "Уфа", lat: 54.73, lon: 55.97, iata: "UFA" }, { n: "Тюмень", lat: 57.15, lon: 65.53, iata: "TJM" },
    { n: "Новосибирск", lat: 55.03, lon: 82.92, iata: "OVB" }
  ];
  var NU = { n: "Новый Уренгой", lat: 66.08, lon: 76.68 }, FIELD = { n: "Участок «Север-7»", lat: 67.45, lon: 74.0 };
  var X = function (lon) { return (lon - 34) * 17.2; }, Y = function (lat) { return (72 - lat) * 21.3; };
  function km(a, b) { var R = 6371, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r, h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 2 * R * Math.asin(Math.sqrt(h)); }
  var ROAD_KM = 210, svg = $("#map"), NS = "http://www.w3.org/2000/svg";
  function el(tag, at, par) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
  var grat = $("#grat"); grat.setAttribute("class", "grat");
  [50, 56, 60, 66.56, 70].forEach(function (la) {
    var pc = la === 66.56; el("line", { x1: -1200, x2: 2200, y1: Y(la), y2: Y(la), "class": pc ? "pc" : "" }, grat);
    var t = el("text", { x: 12, y: Y(la) - 7, "data-y": Y(la), "class": pc ? "pct" : "" }, grat); t.textContent = pc ? "ПОЛЯРНЫЙ КРУГ · 66°33′" : la + "°";
  });
  [40, 50, 60, 70, 80].forEach(function (lo) { el("line", { y1: -1200, y2: 1800, x1: X(lo), x2: X(lo) }, grat); });
  var gc = $("#cities"), cityEls = {};
  CITIES.concat([NU, FIELD]).forEach(function (c) {
    var g = el("g", { "class": "cty" + (c === NU ? " is-key" : c === FIELD ? " is-field" : "") }, gc);
    var dot = el("circle", { cx: X(c.lon), cy: Y(c.lat), r: 5 }, g);
    var t = el("text", { x: X(c.lon) + 10, y: Y(c.lat) + 5 }, g); t.textContent = c.n;
    if (c === FIELD) t.setAttribute("text-anchor", "middle"); // подпись над точкой: слева линия Полярного круга
    cityEls[c.n] = { g: g, dot: dot, t: t, c: c };
  });
  var rCity = $("#rCity"), aCity = $("#aCity");
  var cityOpts = CITIES.map(function (c) { return "<option>" + c.n + "</option>"; }).join("");
  rCity.innerHTML = cityOpts; rCity.value = "Уфа"; aCity.innerHTML = cityOpts + "<option>Другой город</option>"; aCity.value = "Уфа";
  var route = $("#route"), routeBg = $("#routeBg"), mover = $("#mover");
  var L = { len: 0, split: 0 }, trip;
  function buildRoute() {
    var h = CITIES.filter(function (c) { return c.n === rCity.value; })[0];
    Object.keys(cityEls).forEach(function (k) { cityEls[k].g.classList.toggle("is-home", k === h.n); });
    var x1 = X(h.lon), y1 = Y(h.lat), x2 = X(NU.lon), y2 = Y(NU.lat), x3 = X(FIELD.lon), y3 = Y(FIELD.lat);
    var mx = (x1 + x2) / 2 - (y2 - y1) * .18, my = (y1 + y2) / 2 - Math.abs(x2 - x1) * .22;
    var p1 = "M" + x1 + " " + y1 + " Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + x2 + " " + y2;
    var full = p1 + " Q" + (x2 - 6) + " " + (y2 - 22) + " " + x3 + " " + y3;
    route.setAttribute("d", full); routeBg.setAttribute("d", full);
    var tmp = el("path", { d: p1 }); svg.appendChild(tmp); L.split = tmp.getTotalLength(); tmp.remove(); L.len = route.getTotalLength();
    route.style.strokeDasharray = L.len;
    var fk = km(h, NU), fh = Math.round((fk / 780 + .6) * 2) / 2;
    trip = { h: h, fk: fk, fh: fh,
      hours: [0, 2, 2 + fh, 2 + fh + 14, 2 + fh + 14 + 5, 2 + fh + 14 + 5 + 1],
      kms: [0, 30, 30 + fk, 30 + fk + 15, 30 + fk + 15 + ROAD_KM, 30 + fk + 15 + ROAD_KM] };
    buildStages(); render(P);
  }
  /* этапы: [начало прогресса, конец, доля маршрута в начале, в конце] */
  var SEG = [[0, .14, 0, 0], [.14, .48, 0, 1], [.48, .62, 1, 1], [.62, .86, 1, 2], [.86, 1, 2, 2]];
  var STAGES;
  function buildStages() {
    var t = trip;
    STAGES = [
      { k: "Билет", t: "Билет приходит на почту", p: "За 5–7 дней до заезда присылаем электронный билет из " + t.h.n + " в Новый Уренгой. Такси до аэропорта компенсируем по чеку.", pay: "Компания" },
      { k: "Перелёт", t: "Перелёт ≈ " + String(t.fh).replace(".", ",") + " ч", p: Math.round(t.fk / 10) * 10 + " км по прямой до Нового Уренгоя. Багаж до 23 кг входит в тариф — берите тёплые вещи на смену.", pay: "Компания" },
      { k: "Встреча", t: "Встреча и инструктаж", p: "Наш координатор встречает у выхода, везёт в пересыльный пункт: ночёвка, медосмотр-допуск, вводный инструктаж по охране труда.", pay: "Компания" },
      { k: "На объект", t: "Вертолёт или вахтовка", p: "До участка " + ROAD_KM + " км: зимой — колонной вахтовых автобусов по зимнику, в распутицу — вертолётом. Сухпаёк и горячий чай в дороге.", pay: "Компания" },
      { k: "Смена", t: "Заселение и первая смена", p: "Комната на двоих, спецодежда по размеру, ужин в столовой. Утром — первая 11-часовая смена с наставником.", pay: "Компания" }
    ];
    $("#rSteps").innerHTML = STAGES.map(function (s, i) { return '<li><button type="button" data-i="' + i + '"><i></i>' + (i + 1) + " · " + s.k + "</button></li>"; }).join("");
    $("#tkFrom") && ($("#tkFrom").textContent = t.h.iata, $("#tkCity").textContent = t.h.n, $("#tkDur").textContent = String(t.fh).replace(".", ",") + " ч");
    cur = -1;
  }
  /* визуалы этапов: билет (графика), инструктаж (графика), фото */
  var stageImg = $(".stage__img");
  stageImg.innerHTML =
    '<div class="sv sv--ticket" data-s="0 1"><div class="tk"><p class="tk__h tag">Электронный билет · вахта</p><div class="tk__r"><div><b id="tkFrom">UFA</b><span id="tkCity">Уфа</span></div><div class="tk__pl" aria-hidden="true"><i id="tkBar"></i><span id="tkDur">3 ч</span></div><div><b>NUX</b><span>Новый Уренгой</span></div></div><dl class="tk__m"><div><dt>Пассажир</dt><dd>Вы</dd></div><div><dt>Багаж</dt><dd>23 кг</dd></div><div><dt>Оплачено</dt><dd>Заезд</dd></div></dl></div></div>' +
    '<div class="sv sv--list" data-s="2"><ul class="ck"><li>Медосмотр-допуск</li><li>Вводный инструктаж</li><li>Пропуск на объект</li><li>Ночёвка и ужин</li></ul></div>' +
    '<div class="sv" data-s="3"><img src="img/heli.webp" alt="Вахтовики идут к вертолёту на площадке посёлка" width="1600" height="893" loading="lazy"></div>' +
    '<div class="sv" data-s="4"><img src="img/rig.webp" alt="Буровая установка в тундре зимой, двое рабочих" width="1600" height="893" loading="lazy"></div>' +
    '<figcaption class="viz" id="stViz">Визуализация</figcaption>';
  var cur = -1, P = 0, K = 1;
  function vb(p) { // камера: от всей карты к Ямалу
    var z = Math.min(1, Math.max(0, (p - .46) / .2)); z = z * z * (3 - 2 * z);
    var a = svg.clientWidth ? svg.clientHeight / svg.clientWidth : .64, w0 = Math.max(1000, 640 / a); // вся карта влезает при любом соотношении сторон
    var w = w0 - z * (w0 - 360), h = w * a, cx = 500 + z * (X(75.3) - 500), cy = 300 + z * (Y(66.9) - 300);
    return [cx - w / 2, cy - h / 2, w, h];
  }
  function render(p) {
    P = p; var i = 0; while (i < 4 && p >= SEG[i][1]) i++;
    var s = SEG[i], f = Math.min(1, Math.max(0, (p - s[0]) / (s[1] - s[0])));
    var r = s[2] + (s[3] - s[2]) * f, len = r <= 1 ? r * L.split : L.split + (r - 1) * (L.len - L.split);
    route.style.strokeDashoffset = L.len - len;
    var v = vb(p), k = v[2] / (svg.clientWidth || 1000); /* единиц карты на пиксель: подписи и точки одного экранного размера */ svg.setAttribute("viewBox", v.map(function (n) { return n.toFixed(1); }).join(" "));
    var pt = route.getPointAtLength(Math.max(.01, len)); mover.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ") scale(" + (k * .9).toFixed(3) + ")");
    if (Math.abs(k - K) > .002) { K = k; Object.keys(cityEls).forEach(function (n) { var c = cityEls[n]; c.dot.setAttribute("r", 4.5 * k); c.t.style.fontSize = 13 * k + "px"; c.t.setAttribute("x", X(c.c.lon) + (c.c === FIELD ? 0 : 9) * k); c.t.setAttribute("y", Y(c.c.lat) + (c.c === FIELD ? -11 : 4.5) * k); }); }
    $$("text", grat).forEach(function (t) { t.style.fontSize = 11 * k + "px"; t.setAttribute("x", v[0] + 12 * k); t.setAttribute("y", +t.dataset.y - 6 * k); });
    var H = trip.hours[i] + (trip.hours[i + 1] - trip.hours[i]) * f, Kk = trip.kms[i] + (trip.kms[i + 1] - trip.kms[i]) * f;
    $("#rHours").textContent = (Math.round(H * 2) / 2).toLocaleString("ru-RU") + " ч"; $("#rKm").textContent = Math.round(Kk).toLocaleString("ru-RU") + " км";
    $$("#rSteps button").forEach(function (b, j) { b.style.setProperty("--f", j < i ? 1 : j === i ? f.toFixed(3) : 0); b.toggleAttribute("aria-current", j === i); if (j === i) b.setAttribute("aria-current", "step"); });
    var bar = $("#tkBar"); if (bar) bar.style.transform = "scaleX(" + (i === 0 ? 0 : i === 1 ? f : 1).toFixed(3) + ")";
    if (i !== cur) {
      cur = i; var S = STAGES[i];
      $("#stN").textContent = "Этап " + (i + 1) + " из 5"; $("#stT").textContent = S.t; $("#stP").textContent = S.p; $("#stPay").textContent = S.pay;
      $$(".sv", stageImg).forEach(function (x) { x.classList.toggle("on", x.dataset.s.split(" ").indexOf(String(i)) > -1); });
      $("#stViz").hidden = i < 3;
    }
  }
  var road = $("#doroga"), trig = null;
  rCity.addEventListener("change", function () { aCity.value = rCity.value; buildRoute(); });
  aCity.addEventListener("change", function () { if (CITIES.some(function (c) { return c.n === aCity.value; })) { rCity.value = aCity.value; buildRoute(); } });
  $("#rSteps").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var i = +b.dataset.i, p = i === 4 ? 1 : SEG[i][1] - .002;
    if (trig) { var y = trig.start + (trig.end - trig.start) * p; KIT.lenis ? KIT.lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: KIT.REDUCED ? "auto" : "smooth" }); }
    else render(p);
  });
  buildRoute();
  addEventListener("resize", function () { render(P); });
  if (G && ST && !KIT.REDUCED) {
    trig = ST.create({ trigger: "#roadPin", start: "top top", end: "+=" + (innerWidth < 900 ? 260 : 320) + "%", pin: true, scrub: .6, onUpdate: function (s) { render(s.progress); }, onToggle: function (s) { d.body.classList.toggle("in-road", s.isActive); } });
  } else { road.classList.add("is-static"); render(1); }

  /* ---------- отклик: из карточек и калькулятора ---------- */
  var aVac = $("#aVac");
  aVac.innerHTML = '<option value="">Выберите вакансию</option>' + VAC.map(function (v) { return '<option value="' + v.id + '">' + v.t + " · " + v.sch + "</option>"; }).join("") + '<option value="any">Любая подходящая</option>';
  function pick(id) { aVac.value = id; aVac.dispatchEvent(new Event("change")); }
  d.addEventListener("click", function (e) { var a = e.target.closest("[data-apply]"); if (a) pick(a.dataset.apply); if (e.target.closest("#cGo")) pick(cVac.value); });

  /* ---------- форма ---------- */
  var f = $("#fApply"), file = $("#aFile"), fileBox = $(".file"), MAX = 5 * 1024 * 1024, EXT = /\.(pdf|docx?|rtf|jpe?g|png)$/i;
  function mask(v) { var x = v.replace(/\D/g, ""); if (x[0] === "8") x = "7" + x.slice(1); if (x && x[0] !== "7") x = "7" + x; x = x.slice(0, 11); var o = "+7"; if (x.length > 1) o += " (" + x.slice(1, 4); if (x.length >= 4) o += ")"; if (x.length > 4) o += " " + x.slice(4, 7); if (x.length > 7) o += "-" + x.slice(7, 9); if (x.length > 9) o += "-" + x.slice(9, 11); return x.length ? o : ""; }
  var ph = $("[data-phone]");
  ph.addEventListener("input", function () { ph.value = mask(ph.value); });
  ph.addEventListener("blur", function () { if (ph.value.replace(/\D/g, "").length <= 1) ph.value = ""; });
  console.assert(mask("89991234567") === "+7 (999) 123-45-67", "маска телефона");
  var size = function (b) { return b > 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " МБ" : Math.max(1, Math.round(b / 1024)) + " КБ"; };
  function fileErr() {
    var x = file.files[0]; if (!x) return "";
    if (!EXT.test(x.name)) return "Этот формат не подойдёт: прикрепите PDF, DOC, DOCX, RTF, JPG или PNG.";
    if (x.size > MAX) return "Файл " + size(x.size) + " — больше 5 МБ. Сожмите его или прикрепите PDF.";
    return "";
  }
  function showFile() {
    var x = file.files[0], e = fileErr();
    $("#aFileN").textContent = x ? x.name + " · " + size(x.size) : "Прикрепить резюме";
    fileBox.classList.toggle("has", !!x && !e); $("#aFileX").hidden = !x; $("#aFileE").textContent = e;
  }
  file.addEventListener("change", showFile);
  $("#aFileX").addEventListener("click", function () { file.value = ""; showFile(); file.focus(); });
  var lab = $(".file__btn");
  ["dragenter", "dragover"].forEach(function (t) { lab.addEventListener(t, function (e) { e.preventDefault(); fileBox.classList.add("is-drag"); }); });
  ["dragleave", "drop"].forEach(function (t) { lab.addEventListener(t, function (e) { e.preventDefault(); fileBox.classList.remove("is-drag"); }); });
  lab.addEventListener("drop", function (e) { if (e.dataTransfer.files.length) { file.files = e.dataTransfer.files; showFile(); } });
  function setErr(inp, id, msg) { $("#" + id).textContent = msg; (inp.closest(".field") || inp).classList.toggle("is-bad", !!msg); inp.setAttribute("aria-invalid", !!msg); return !msg; }
  var rules = [
    [aVac, "aVacE", function (v) { return v ? "" : "Выберите вакансию или «Любая подходящая»."; }],
    [f.elements["Имя"], "aNameE", function (v) { v = v.trim(); return !v ? "Напишите, как к вам обращаться." : v.length < 2 ? "Слишком коротко — нужна хотя бы фамилия или имя." : /[0-9@]/.test(v) ? "В имени не должно быть цифр и @." : ""; }],
    [ph, "aPhoneE", function (v) { var n = v.replace(/\D/g, "").length; return n <= 1 ? "Нужен телефон — по нему перезвонит рекрутер." : n < 11 ? "В номере не хватает " + (11 - n) + " " + plural(11 - n, "цифры", "цифр", "цифр") + "." : ""; }],
    [f.elements["Почта"], "aMailE", function (v) { return v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "Проверьте почту: похоже, в адресе опечатка." : ""; }],
    [f.elements.agree, "aAgreeE", function (v, i) { return i.checked ? "" : "Без согласия мы не сможем передать анкету рекрутеру."; }]
  ];
  rules.forEach(function (r) { r[0].addEventListener(r[0].type === "checkbox" || r[0].tagName === "SELECT" ? "change" : "blur", function () { if (r[0].value || r[0].getAttribute("aria-invalid") === "true") setErr(r[0], r[1], r[2](r[0].value, r[0])); }); });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); var first = null;
    rules.forEach(function (r) { if (!setErr(r[0], r[1], r[2](r[0].value, r[0])) && !first) first = r[0]; });
    if (fileErr() && !first) first = file;
    if (first) { first.focus(); return; }
    var fd = new FormData(f), rows = [], dop = fd.getAll("Допуски");
    rows.push(["Вакансия", aVac.options[aVac.selectedIndex].text], ["Опыт", fd.get("Опыт")], ["Допуски", dop.length ? dop.join(", ") : "нет"],
      ["Имя", fd.get("Имя").trim()], ["Телефон", fd.get("Телефон")], ["Город вылета", fd.get("Город вылета")]);
    if (fd.get("Почта")) rows.push(["Почта", fd.get("Почта")]);
    rows.push(["Резюме", file.files[0] ? file.files[0].name + " (" + size(file.files[0].size) + ") — не отправлено, это демо" : "без резюме"]);
    var dl = $("#okList"); dl.textContent = ""; rows.forEach(function (r) { var a = d.createElement("dt"), b = d.createElement("dd"); a.textContent = r[0]; b.textContent = r[1]; dl.append(a, b); });
    $("#okTxt").textContent = "Рекрутер позвонит на " + fd.get("Телефон") + " в течение рабочего дня. Так выглядело бы письмо отделу подбора:";
    f.hidden = true; var ok = $("#ok"); ok.hidden = false; ok.focus({ preventScroll: true });
    ok.scrollIntoView({ block: "start", behavior: KIT.REDUCED ? "auto" : "smooth" });
  });
  $("#okNew").addEventListener("click", function () { f.reset(); file.value = ""; showFile(); aCity.value = rCity.value; $$(".err", f).forEach(function (x) { x.textContent = ""; }); $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); }); $$(".is-bad", f).forEach(function (x) { x.classList.remove("is-bad"); }); $("#ok").hidden = true; f.hidden = false; aVac.focus(); });

  /* ---------- курсор, спот на карточках, прогресс, лента ---------- */
  if (KIT.FINE && !KIT.REDUCED) {
    var c = $(".cur"), ct = $(".cur__t"), x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; var t = e.target.closest ? e.target.closest("[data-cur],a,button,select,input,label,summary") : null;
      c.classList.toggle("is-act", !!t); var lbl = t && t.dataset.cur; c.classList.toggle("is-lbl", !!lbl); if (lbl) ct.textContent = lbl;
      c.classList.toggle("is-hide", !!(t && t.matches("input[type=range],select,input:not([type=checkbox]):not([type=radio]):not([type=file])"))); }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
    (function loop() { cx += (x - cx) * .22; cy += (y - cy) * .22; c.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; requestAnimationFrame(loop); })();
    $(".road__map").dataset.cur = "Маршрут";
  }
  $$(".vc,.bento__c li").forEach(function (e) { e.addEventListener("pointermove", function (ev) { var r = e.getBoundingClientRect(); e.style.setProperty("--mx", ev.clientX - r.left + "px"); e.style.setProperty("--my", ev.clientY - r.top + "px"); }); });
  var prog = $(".progress i");
  addEventListener("scroll", function () { var h = d.documentElement.scrollHeight - innerHeight; prog.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; }, { passive: true });

  if (G && !KIT.REDUCED) {
    var row = $(".tape__row"); row.innerHTML += row.innerHTML; var tx = 0, vel = 0, lastY = scrollY;
    G.ticker.add(function () { if (KIT.still) return; var dy = scrollY - lastY; lastY = scrollY; vel += (Math.min(40, Math.abs(dy)) - vel) * .1; tx -= .6 + vel * .35; var w = row.scrollWidth / 2; if (-tx > w) tx += w; row.style.transform = "translateX(" + tx.toFixed(1) + "px)"; });
    /* hero: вход ≤ 3 с */
    var tl = G.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero__bg img", { scale: 1.14, filter: "brightness(.35)", duration: 2.2, ease: "power2.out" }, 0)
      .from(".hero__tape i", { scaleX: 0, duration: 1.1, stagger: .14, ease: "power4.inOut" }, .2)
      .from(".hero__kick", { opacity: 0, y: 14, duration: .6 }, .4)
      .from(".ln>span", { yPercent: 110, duration: 1, stagger: .12, ease: "power4.out" }, .5)
      .from(".hero__lead,.hero__cta,.hero__trust li", { opacity: 0, y: 22, duration: .8, stagger: .08 }, 1.2)
      .from(".hero__next", { opacity: 0, x: 30, duration: .8 }, 1.6)
      .from(".hdr", { yPercent: -100, duration: .8, clearProps: "transform" }, .3);
    loops.push(tl, G.to(".hero__tape i", { backgroundPosition: "200% 0", duration: 14, repeat: -1, ease: "none", delay: 2.5 }));
    if (ST) {
      G.to(".hero__bg img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      G.to(".hero__tape", { yPercent: -260, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "60% top", scrub: true } });
      G.utils.toArray(".bento figure img").forEach(function (im) { G.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: im.parentNode, scrub: true } }); });
    }
  }
  /* стоп-кран анимации */
  var still = $("#still");
  still.addEventListener("click", function () {
    KIT.still = !KIT.still; d.documentElement.classList.toggle("still", KIT.still); still.setAttribute("aria-pressed", KIT.still);
    still.textContent = KIT.still ? "Включить анимацию" : "Остановить анимацию"; loops.forEach(function (t) { t.paused(KIT.still); }); // сцена по прокрутке остаётся управляемой d.dispatchEvent(new Event("kit:still"));
  });
})();
