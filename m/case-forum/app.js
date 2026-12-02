/* «Широта 66» — логика страницы. Зависит от kit.js (window.KIT) и GSAP; без GSAP всё работает, только без хореографии. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, REDUCED = !!K.REDUCED, FINE = !!K.FINE;
  var G = window.gsap && !REDUCED ? window.gsap : null;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  if (G) { try { gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, SplitText); } catch (e) {} }
  function scrollToEl(el, off) { if (K.lenis) K.lenis.scrollTo(el, { offset: off || -70 }); else el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); }

  /* ---------- программа ---------- */
  var HALL = { main: "Большой зал", en: "Зал «Энергия»", lo: "Зал «Путь»", ar: "Зал «Арктика»", all: "Фойе" };
  var P = {
    1: [
      ["09:00", "10:00", "all", "Сбор участников", "Регистрация, бейджи и утренний кофе", ""],
      ["10:00", "11:45", "main", "Пленарная сессия", "Широта роста: экономика Севера на десять лет вперёд", "Модератор — деловой журналист · заместитель главы региона · руководители энергетической и логистической компаний"],
      ["12:00", "13:30", "en", "Панельная дискуссия", "Генерация вне сети: как запитать месторождение и посёлок", "Генеральный директор энергокомпании · главный энергетик добывающего холдинга"],
      ["12:00", "13:30", "lo", "Кейс-сессия", "Северный завоз без авралов: успеть за навигацию", "Директор по логистике добывающего холдинга · руководитель портового оператора"],
      ["12:00", "13:30", "ar", "Дискуссия", "Вахта нового поколения: жильё, связь и здоровье в длинной смене", "Директор по персоналу вахтовой компании · врач-терапевт северной клиники"],
      ["13:30", "14:30", "all", "Обед", "Обед и деловые встречи в фойе", ""],
      ["14:30", "16:00", "en", "Кейсы", "Ветер и солнце за Полярным кругом: опыт пилотных установок", "Основатель стартапа автономной энергетики · инженер сетевой компании"],
      ["14:30", "16:00", "lo", "Практикум", "Зимники и ледовые переправы: цифровой контроль нагрузки", "Начальник службы зимних дорог · разработчик системы мониторинга"],
      ["14:30", "16:00", "ar", "Панельная дискуссия", "Мерзлота под фундаментом: мониторинг и страхование рисков", "Главный инженер научной станции · андеррайтер страховой компании"],
      ["16:30", "18:00", "main", "Питч-сессия", "Технологии для Севера: восемь команд за девяносто минут", "Жюри из инвесторов и технических директоров отраслевых компаний"],
      ["19:00", "22:00", "all", "Вечерний приём", "«Полярная ночь» — для участников тарифа «Деловой» и партнёров", ""]
    ],
    2: [
      ["09:00", "09:30", "all", "Утро", "Кофе и свободные встречи", ""],
      ["09:30", "11:00", "main", "Стратегическая сессия", "Кадры для Арктики: кто будет строить и обслуживать", "Ректор отраслевого вуза · директор по персоналу вахтовой компании · представитель региона"],
      ["11:15", "12:45", "en", "Панельная дискуссия", "Газ для малой энергетики: топливо удалённым потребителям", "Коммерческий директор газовой компании · глава энергетики муниципального округа"],
      ["11:15", "12:45", "lo", "Кейс-сессия", "Арктический морской коридор: порты, суда и расписание", "Руководитель портового оператора · судоходная компания · экспедитор"],
      ["11:15", "12:45", "ar", "Дискуссия", "Северные города: комфортная среда в полярную ночь", "Главный архитектор северного города · урбанист · представитель жителей"],
      ["12:45", "13:45", "all", "Обед", "Обед и деловые встречи в фойе", ""],
      ["14:00", "15:30", "en", "Практикум", "Цифровая подстанция: удалённое управление и ремонт", "Технический директор сетевой компании · разработчик систем телемеханики"],
      ["14:00", "15:30", "lo", "Кейсы", "Последняя миля: беспилотники и вездеходы в доставке", "Основатель службы доставки · пилот грузовых беспилотников"],
      ["14:00", "15:30", "ar", "Круглый стол", "Наука и бизнес: полевые станции как заказчик и партнёр", "Главный инженер научной станции · директор по экологии добывающей компании"],
      ["16:00", "17:30", "main", "Итоговая сессия", "Что меняем до следующей зимы: решения и соглашения форума", "Модераторы трёх залов подводят итоги, партнёры подписывают соглашения"]
    ]
  };
  var day = "1", hall = "all", list = $("#progList"), sum = $("[data-prog-sum]");
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nb(s) { return esc(s).replace(/ (\S{1,2}) /g, " $1 "); }
  function renderProg() {
    var rows = P[day].filter(function (r) { return r[2] === "all" || hall === "all" || r[2] === hall; });
    var n = rows.filter(function (r) { return r[2] !== "all"; }).length;
    list.innerHTML = rows.map(function (r) {
      var z = r[2] === "all" ? "foyer" : r[2];
      return '<article class="pr' + (r[2] === "all" ? " pr--pause" : "") + '" data-h="' + r[2] + '">' +
        '<p class="pr-t">' + r[0] + "<small>до " + r[1] + "</small></p>" +
        '<div><p class="pr-f mono">' + esc(r[3]) + "</p><h3>" + nb(r[4]) + "</h3>" + (r[5] ? "<p>" + nb(r[5]) + "</p>" : "") + "</div>" +
        '<a class="pr-h" href="#venue" data-zone="' + z + '" aria-label="' + esc(HALL[r[2]]) + ' на схеме площадки">' + esc(HALL[r[2]]) + "</a></article>";
    }).join("") || '<p class="prog-empty">В этом зале в этот день сессий нет.</p>';
    sum.textContent = "День " + day + " · " + (hall === "all" ? "все залы" : HALL[hall]) + " · сессий: " + n;
    if (G) G.from(list.children, { y: 18, opacity: 0, duration: .55, stagger: .04, ease: "power3.out", clearProps: "all" });
  }
  var tabs = $$(".days [role=tab]");
  function setDay(t, focus) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    list.setAttribute("aria-labelledby", t.id); day = t.dataset.day; renderProg(); if (focus) t.focus();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { setDay(b); });
    b.addEventListener("keydown", function (e) {
      var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k) return;
      e.preventDefault(); setDay(tabs[(i + k + tabs.length) % tabs.length], true);
    });
  });
  var hb = $$(".halls button"), pill = $(".halls-pill");
  function movePill() { var a = $('.halls [aria-pressed="true"]'); if (!a || !pill) return; pill.style.width = a.offsetWidth + "px"; pill.style.transform = "translate(" + a.offsetLeft + "px," + (a.offsetTop - 4) + "px)"; }
  hb.forEach(function (b) { b.addEventListener("click", function () { hb.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); hall = b.dataset.hall; movePill(); renderProg(); }); });
  addEventListener("resize", movePill); d.fonts && d.fonts.ready.then(movePill); movePill();
  renderProg();

  /* ---------- схема площадки ---------- */
  var zones = $$(".pz"), legend = $$(".legend button");
  function setZone(z) {
    zones.forEach(function (g) { g.classList.toggle("is-on", g.dataset.zone === z); });
    legend.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.zone === z); });
  }
  legend.forEach(function (b) { b.setAttribute("aria-pressed", "false"); b.addEventListener("click", function () { setZone(b.dataset.zone); }); });
  zones.forEach(function (g) { g.style.cursor = "pointer"; g.addEventListener("click", function () { setZone(g.dataset.zone); }); });
  list.addEventListener("click", function (e) { var a = e.target.closest(".pr-h"); if (a) setZone(a.dataset.zone); });

  /* ---------- тарифы → форма ---------- */
  var form = $("#rf");
  $$("[data-pick]").forEach(function (b) {
    b.addEventListener("click", function () {
      var r = form.querySelector('input[name=tariff][value="' + b.dataset.pick + '"]'); r.checked = true; check("tariff");
      scrollToEl($("#reg")); setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, REDUCED ? 0 : 900);
    });
  });

  /* ---------- форма ---------- */
  var touched = {}, status = $(".rf-status"), done = $(".rf-done"), phone = form.elements.phone;
  function fmtPhone(dg) {
    if (!dg) return "";
    var s = "+7 (" + dg.slice(0, 3);
    if (dg.length >= 3) s += ")";
    if (dg.length > 3) s += " " + dg.slice(3, 6);
    if (dg.length > 6) s += "-" + dg.slice(6, 8);
    if (dg.length > 8) s += "-" + dg.slice(8, 10);
    return s;
  }
  /* «+7» маски не считаем; 11 цифр с ведущей 7/8 (вставка, привычка набирать 8) — отбрасываем её */
  function phoneDigits(v) { var s = v.trim(); if (s.indexOf("+7") === 0) s = s.slice(2); var x = s.replace(/\D/g, ""); if (x.length > 10 && /^[78]/.test(x)) x = x.slice(1); return x.slice(0, 10); }
  var prevPhone = "";
  phone.addEventListener("input", function (e) {
    var dg = phoneDigits(phone.value);
    if (e.inputType === "deleteContentBackward" && fmtPhone(dg) === prevPhone) dg = dg.slice(0, -1);
    phone.value = prevPhone = fmtPhone(dg);
  });
  phone.addEventListener("focus", function () { if (!phone.value) { phone.value = prevPhone = "+7 ("; } });
  phone.addEventListener("blur", function () { if (!phoneDigits(phone.value)) phone.value = prevPhone = ""; });

  var RULES = {
    name: function (v) { v = v.trim(); return !v ? "Укажите имя и фамилию" : v.length < 2 ? "Слишком коротко: нужно имя и фамилия" : /[^A-Za-zА-Яа-яЁё\s'.-]/.test(v) ? "Имя — только буквы, пробел и дефис" : ""; },
    company: function (v) { return v.trim().length < 2 ? "Укажите компанию — она будет на бейдже" : ""; },
    position: function (v) { return v.trim().length < 2 ? "Укажите должность" : ""; },
    phone: function (v) { var n = phoneDigits(v).length; return !n ? "Укажите телефон для связи" : n < 10 ? "Введите номер полностью: +7 и 10 цифр" : ""; },
    email: function (v) { v = v.trim(); return !v ? "Укажите почту — на неё придёт счёт" : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Проверьте почту: нужен вид name@company.ru"; },
    tariff: function () { return form.querySelector("input[name=tariff]:checked") ? "" : "Выберите тариф"; },
    agree: function () { return form.elements.agree.checked ? "" : "Без согласия на обработку данных мы не сможем оформить участие"; }
  };
  function check(k) {
    var msg = RULES[k](k === "tariff" || k === "agree" ? "" : form.elements[k].value);
    var el = $("#e-" + k), host = k === "tariff" ? $(".tarifs") : form.elements[k];
    el.textContent = msg; host.setAttribute("aria-invalid", msg ? "true" : "false");
    if (host.classList && k !== "tariff" && k !== "agree") host.classList.toggle("ok", !msg);
    return !msg;
  }
  Object.keys(RULES).forEach(function (k) {
    var els = k === "tariff" ? $$("input[name=tariff]", form) : [form.elements[k]];
    els.forEach(function (el) {
      el.addEventListener("blur", function () { if (k !== "tariff" && k !== "agree" && el.value && !(k === "phone" && !phoneDigits(el.value))) touched[k] = true; if (touched[k]) check(k); });
      el.addEventListener(k === "tariff" || k === "agree" ? "change" : "input", function () { if (k === "tariff" || k === "agree") touched[k] = true; if (touched[k]) check(k); if (status.textContent && form.querySelectorAll('[aria-invalid="true"]').length === 0) status.textContent = ""; });
    });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = Object.keys(RULES).filter(function (k) { touched[k] = true; return !check(k); });
    if (bad.length) {
      status.textContent = bad.length === 1 ? "Осталось исправить одно поле — подсказка под ним." : "Проверьте поля: " + bad.length + ". Подсказки — под каждым.";
      var f = bad[0] === "tariff" ? form.querySelector("input[name=tariff]") : form.elements[bad[0]]; f.focus();
      return;
    }
    var v = function (k) { return form.elements[k].value.trim(); };
    $(".rf-no").textContent = "Номер заявки Ш66-27-" + String(Math.floor(1000 + Math.random() * 9000));
    var rows = [["Участник", v("name")], ["Компания", v("company")], ["Должность", v("position")], ["Телефон", v("phone")], ["Почта", v("email")], ["Тариф", form.querySelector("input[name=tariff]:checked").value]];
    var dl = $(".rf-sum"); dl.textContent = "";
    rows.forEach(function (r) { var a = d.createElement("dt"), b = d.createElement("dd"); a.textContent = r[0]; b.textContent = r[1]; dl.append(a, b); });
    status.textContent = ""; form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
    scrollToEl($(".reg-card"), -100);
    if (G) {
      G.fromTo(".ok circle", { drawSVG: "0%" }, { drawSVG: "100%", duration: .9, ease: "power2.inOut" });
      G.fromTo(".ok path", { drawSVG: "0%" }, { drawSVG: "100%", duration: .5, delay: .6, ease: "power2.out" });
      G.from(".rf-done > :not(svg)", { y: 18, opacity: 0, stagger: .06, duration: .6, delay: .2, ease: "power3.out", clearProps: "all" });
    }
  });
  $(".rf-again").addEventListener("click", function () {
    form.reset(); touched = {}; prevPhone = "";
    $$("[aria-invalid]", form).forEach(function (x) { x.setAttribute("aria-invalid", "false"); x.classList.remove("ok"); });
    $$(".err", form).forEach(function (x) { x.textContent = ""; });
    done.hidden = true; form.hidden = false; form.elements.name.focus();
  });

  /* ---------- обратный отсчёт до открытия (10:00 по Салехарду, UTC+5) ---------- */
  var cd = $("[data-countdown]");
  function tick() {
    var ms = Date.UTC(2027, 2, 17, 5, 0) - Date.now();
    if (ms <= 0) { cd.textContent = "Форум идёт"; return; }
    var dd = Math.floor(ms / 864e5), hh = Math.floor(ms % 864e5 / 36e5), mm = Math.floor(ms % 36e5 / 6e4);
    cd.textContent = dd + " дн " + hh + " ч " + String(mm).padStart(2, "0") + " мин";
  }
  tick(); setInterval(tick, 30000);

  /* ---------- прогресс и спотлайт ---------- */
  var bar = $(".progress i");
  addEventListener("scroll", function () { var m = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (m > 0 ? scrollY / m : 0) + ")"; }, { passive: true });
  if (FINE) $$("[data-spot]>*").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }); });

  /* ---------- курсор-визир: показывает «координаты» под указателем ---------- */
  if (FINE && !REDUCED) {
    var cur = $(".cur"), cr = $(".cur-r"); root.classList.add("has-cur");
    var cx = 0, cy = 0, tx = 0, ty = 0, rid = 0;
    var deg = function (v) { var a = Math.floor(v), m = Math.floor((v - a) * 60); return a + "°" + String(m).padStart(2, "0") + "′"; };
    function mv() { cx += (tx - cx) * .3; cy += (ty - cy) * .3; cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; rid = Math.abs(tx - cx) + Math.abs(ty - cy) > .2 ? requestAnimationFrame(mv) : 0; }
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; root.classList.add("cur-on"); if (!rid) rid = requestAnimationFrame(mv);
      cr.textContent = deg(72 - ty / innerHeight * 12) + " с.ш.  " + deg(40 + tx / innerWidth * 55) + " в.д.";
      cur.classList.toggle("is-hot", !!e.target.closest("a,button,input,summary,label,.pz"));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { root.classList.remove("cur-on"); });
  }

  /* ---------- бегущая строка: скорость растёт от прокрутки ---------- */
  var tk = $(".ticker-in");
  if (tk && !REDUCED && K.raf) {
    var x = 0, lastY = scrollY, vel = 0;
    K.raf(tk.parentNode, function (t, dt) {
      var y = scrollY; vel += ((y - lastY) - vel) * .12; lastY = y;
      x -= (0.04 + Math.min(Math.abs(vel), 60) * .01) * dt * (vel < -1 ? -1 : 1);
      var half = tk.scrollWidth / 2; if (x <= -half) x += half; if (x > 0) x -= half;
      tk.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    }, 60);
  }

  /* ---------- сигнатурная сцена: полярная проекция ---------- */
  var KM = 9.5; /* пикселей SVG на градус широты */
  function pt(lat, lon) { var r = (90 - lat) * KM, a = (90 - (lon - 66.6)) * Math.PI / 180; return [+(r * Math.cos(a)).toFixed(1), +(r * Math.sin(a)).toFixed(1)]; }
  function pathOf(pts) { return pts.map(function (p, i) { var q = pt(p[0], p[1]); return (i ? "L" : "M") + q[0] + " " + q[1]; }).join(""); }
  function el(tag, at, parent) { var n = d.createElementNS(NS, tag); for (var k in at) n.setAttribute(k, at[k]); parent.appendChild(n); return n; }
  var grid = $(".m-grid");
  [60, 70, 80].forEach(function (lat) { el("circle", { r: (90 - lat) * KM }, grid); var t = el("text", { x: 4, y: -(90 - lat) * KM - 4 }, grid); t.textContent = lat + "°"; });
  for (var a = 0; a < 360; a += 30) { var rad = a * Math.PI / 180; el("line", { x1: (20 * Math.cos(rad)).toFixed(1), y1: (20 * Math.sin(rad)).toFixed(1), x2: (300 * Math.cos(rad)).toFixed(1), y2: (300 * Math.sin(rad)).toFixed(1) }, grid); }
  var EN = [[58.6, 69], [61, 72], [63.2, 74], [65, 70.5], [66.53, 66.6]];
  var B1 = [[66.53, 66.6], [68.2, 73], [70.6, 70.5], [72, 74.5]], B2 = [[66.53, 66.6], [67.6, 79], [69.2, 85.5]];
  $("#enRoute").setAttribute("d", pathOf(EN)); $("#enBranch").setAttribute("d", pathOf(B1) + pathOf(B2));
  var tw = $(".m-towers"); EN.slice(1, 4).concat(B1.slice(1), B2.slice(1)).forEach(function (p) { var q = pt(p[0], p[1]); el("circle", { cx: q[0], cy: q[1], r: 4.5 }, tw); });
  var arc = []; for (var lo = 20; lo <= 190; lo += 5) arc.push([74, lo]);
  $("#loArc").setAttribute("d", pathOf(arc)); $("#loRiver").setAttribute("d", pathOf([[66.53, 66.6], [68, 68.5], [70, 72], [72, 73.2], [74, 75]]));
  var ST = [[77.5, 55], [79, 100], [82.5, 25], [76, 132], [78.5, 165], [81.5, -35], [76.5, 5], [69.4, 88.2]], sg = $(".m-stations"), lk = $(".m-links"), node = pt(66.53, 66.6);
  ST.forEach(function (p) { var q = pt(p[0], p[1]); el("line", { x1: node[0], y1: node[1], x2: q[0], y2: q[1] }, lk); el("circle", { class: "ring", cx: q[0], cy: q[1], r: 9 }, sg); el("circle", { class: "st", cx: q[0], cy: q[1], r: 4 }, sg); });
  $(".m-node").setAttribute("transform", "translate(" + node[0] + " " + node[1] + ")");
  var ship = $(".m-ship"), mid = pt(74, 110); ship.setAttribute("transform", "translate(" + mid[0] + " " + mid[1] + ") rotate(-60)");

  var chs = $$(".ch"), rails = $$(".rail button"), scene = $(".scene"), STOPS = [0, .2, .4, .6, .82], CENT = [.06, .27, .47, .67, .9], cur0 = -1;
  function setStep(i) {
    if (i === cur0) return; cur0 = i;
    chs.forEach(function (c, j) { c.classList.toggle("is-on", j === i); });
    rails.forEach(function (b, j) { b.setAttribute("aria-current", j === i ? "true" : "false"); });
  }
  rails.forEach(function (b, i) {
    b.addEventListener("click", function () {
      var top = scene.getBoundingClientRect().top + scrollY, span = scene.offsetHeight - innerHeight, y = top + span * CENT[i];
      if (K.lenis) K.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: REDUCED ? "auto" : "smooth" });
    });
  });

  if (G && window.ScrollTrigger) {
    var tl = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: .8,
      onUpdate: function (s) { var p = s.progress, i = 0; STOPS.forEach(function (v, j) { if (p >= v) i = j; }); setStep(i); } } });
    tl.from(".m-grid", { opacity: 0, scale: .9, transformOrigin: "50% 50%", duration: .8 }, 0)
      .fromTo(".m-circle", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.2 }, .1)
      .from(".m-lbl, .m-node", { opacity: 0, duration: .5 }, .9)
      .fromTo("#enRoute", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1 }, 1.8)
      .fromTo("#enBranch", { drawSVG: "0%" }, { drawSVG: "100%", duration: .9 }, 2.6)
      .from(".m-towers circle", { scale: 0, transformOrigin: "50% 50%", stagger: .12, duration: .3 }, 2)
      .fromTo("#loRiver", { drawSVG: "0%" }, { drawSVG: "100%", duration: .8 }, 3.8)
      .fromTo("#loArc", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.4 }, 4.3)
      .from(ship, { opacity: 0, duration: .2 }, 4.4)
      .to(ship, { motionPath: { path: "#loArc", align: "#loArc", alignOrigin: [.5, .5], autoRotate: true, start: 0, end: .55 }, duration: 1.6 }, 4.3)
      .from(".m-ar", { autoAlpha: 0, duration: .3 }, 5.8)
      .from(".m-stations .st", { scale: 0, transformOrigin: "50% 50%", stagger: .08, duration: .4 }, 5.9)
      .from(".m-links line", { opacity: 0, stagger: .08, duration: .4 }, 6.3)
      .to(ship, { motionPath: { path: "#loArc", align: "#loArc", alignOrigin: [.5, .5], autoRotate: true, start: .55, end: 1 }, duration: 2.4 }, 5.9)
      .fromTo(".m-halo", { scale: .3, opacity: 0 }, { scale: 2.4, opacity: 1, duration: 1 }, 7.8)
      .to(".m-en,.m-lo,.m-ar", { opacity: .55, duration: .6 }, 8)
      .to(".m-dot", { attr: { r: 9 }, duration: .6 }, 8)
      .to({}, { duration: .9 });
    G.to(".m-stations .ring", { scale: 2.2, opacity: 0, duration: 2.4, repeat: -1, ease: "power1.out", stagger: .35 });
  }

  /* ---------- hero: оркестрованный вход ≤ 3,5 с, потом тихая жизнь ---------- */
  var degEl = $("[data-deg]");
  if (G) {
    var h = G.timeline({ defaults: { ease: "power3.out" } });
    h.from(".hero-ph img", { scale: 1.16, opacity: .25, duration: 2.4, ease: "power2.out" }, 0)
     .from(".eyebrow", { y: 14, opacity: 0, duration: .7 }, .3);
    try {
      var sp = SplitText.create(".h1-a, .h1-b", { type: "chars", mask: "chars" });
      h.from(sp.chars, { yPercent: 110, duration: 1.1, stagger: .045, ease: "expo.out" }, .4);
    } catch (e) { h.from(".h1", { opacity: 0, y: 30, duration: 1 }, .4); }
    h.from(".lat-line", { scaleX: 0, duration: 1.5, ease: "expo.inOut" }, .7)
     .from(".lat-dot", { scale: 0, duration: .5 }, 1.6)
     .from(".lat-tag", { opacity: 0, x: 20, duration: .6 }, 1.7)
     .from(".lead, .cta > *, .hero-facts > div", { y: 22, opacity: 0, stagger: .08, duration: .8 }, 1.5);
    var o = { v: 0 };
    h.to(o, { v: 66 + 33 / 60, duration: 1.8, ease: "power2.out", onUpdate: function () { var a = Math.floor(o.v), m = Math.round((o.v - a) * 60); if (m === 60) { a++; m = 0; } degEl.textContent = a + "°" + String(m).padStart(2, "0") + "′"; } }, .8);
    h.add(function () {
      var ln = $(".hero-lat"), gut = parseFloat(getComputedStyle($(".lat-dot")).left) || 0;
      G.to(".lat-dot", { x: function () { return ln.offsetWidth - gut * 2; }, duration: 38, ease: "sine.inOut", yoyo: true, repeat: -1 });
    });
    G.to(".hero-ph", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.to(".hero-in", { y: -60, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });
    G.from(".ft-big", { xPercent: -8, ease: "none", scrollTrigger: { trigger: ".ft", start: "top bottom", end: "bottom bottom", scrub: true } });
  }

  /* ---------- плашка и стоп-кран ---------- */
  var tag = $(".kit-tag"); setTimeout(function () { tag.classList.add("off"); }, 6000);
  var still = $("[data-still]");
  still.addEventListener("click", function () {
    K.still = !K.still; root.classList.toggle("still", K.still);
    still.textContent = K.still ? "Включить анимацию" : "Остановить анимацию";
    if (window.gsap) gsap.globalTimeline.paused(K.still); d.dispatchEvent(new Event("kit:still"));
  });
})();
