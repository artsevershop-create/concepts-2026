/* «Южморрыбфлот» — поведение макета. Все данные (флот, сезоны, продукция, мощности) — с ymrf.ru, ноябрь 2026. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, G = window.gsap;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

  /* флот: [slug, имя, тип, год постройки, проект, длина м, скорость уз, коечных мест] — из описаний судов на ymrf.ru/fleet/ */
  var FLEET = [["pz-vsevolod-sibirtsev","Всеволод Сибирцев","pz",1989,"","","14.90",""],["pz-zaliv-vostok","Залив Восток","pz",1992,"13490","","12.8","132"],["pz-kapitan-efremov","Капитан Ефремов","pz",1995,"13490","","12.8","132"],["tr-garmoniya","Гармония","tr",1990,"","103.00","16.8",""],["tr-progress","Прогресс","tr",1988,"","103.00","16.8",""],["tr-simfoniya","Симфония","tr",1989,"","103.00","16.8",""],["tr-komsomoliya-kaliningrada","Комсомолия Калининграда","tr",1977,"1351","95.25","13.5","35"],["tr-ozyersk","Озёрск","tr",1977,"1351","95.25","13.5","35"],["str-dmitriy-shevchenko","Дмитрий Шевченко","str",1989,"503","53.70","12.6","29"],["str-kalinovka","Калиновка","str",1985,"503","53.70","12.6","29"],["str-kireevka","Киреевка","str",1985,"503","53.70","12.6","29"],["str-salma","Салма","str",1981,"503","53.70","12.6","29"],["str-sedanka","Седанка","str",1991,"503","53.70","12.6","29"],["str-sterlyad","Стерлядь","str",1982,"503","53.70","12.6","29"],["str-kalinovsk","Калиновск","str",1980,"420","44.81","11.4","22"],["str-kostroma","Кострома","str",1986,"420","44.81","11.4","22"],["str-nogliki","Ноглики","str",1986,"420","44.81","11.4","22"],["str-plastun","Пластун","str",1984,"420","44.81","11.4","22"],["rs-taymen","Таймень","rs",1976,"","","9.50",""],["rs-uragannyy","Ураганный","rs",2006,"","","",""]];
  var TYPE = { pz: "Плавзавод", tr: "Транспортный рефрижератор", str: "Сейнер‑траулер", rs: "Рыболовное судно" };

  /* сезоны сырья (ymrf.ru/production/): месяцы 0–11, a..b включительно, через Новый год — b < a */
  var SEASONS = [
    { n: "Сайра", s: "сентябрь — декабрь", a: 8, b: 11 },
    { n: "Минтай", s: "декабрь — апрель", a: 11, b: 3 },
    { n: "Сельдь", s: "нерестовая, май — июнь", a: 4, b: 5 },
    { n: "Лососевые", s: "июль — август", a: 6, b: 7 },
    { n: "Прибрежный лов", s: "апрель — ноябрь", a: 3, b: 10 }
  ];

  /* продукция (ymrf.ru/products/) */
  var PROD = [
    ["sayra","Сайра тихоокеанская натуральная","Банка № 6 (1/250 г)","Ящик, 1/48","ГОСТ 7452-97","сайра т/о, соль, специи, без консервантов, красителей и искусственных добавок","белки — 18 г, жиры — 21 г","261 ккал"],
    ["sayra_maslo","Сайра тихоокеанская натуральная с добавлением масла","Банка № 6 (1/250 г)","Ящик, 1/48","ГОСТ 13865-2000","сайра т/о, соль, масло растительное, без консервантов, красителей и искусственных добавок","белки — 18 г, жиры — 23 г","279 ккал"],
    ["sayra_kopchenaya","Сайра копченая в масле","Банка № 19 (1/210 г)","Ящик, 1/60","ГОСТ 7144-2006","сайра т/о, масло растительное, соль, без консервантов, красителей и искусственных добавок","белки — 20 г, жиры — 24 г","296 ккал"],
    ["gorbusha","Горбуша натуральная дальневосточная","Банка № 6 (1/250 г)","Ящик, 1/48","ГОСТ 7452-97","горбуша, соль, без консервантов, красителей и искусственных добавок","белки — 21 г, жиры — 6 г","138 ккал"],
    ["ivasi","Иваси натуральная сардина тихоокеанская","Банка № 6 (1/250 г)","Ящик, 1/48","ГОСТ 7452-2014","","белки — 17 г, жиры — 23 г","275 ккал"],
    ["skumbria_maslo","Скумбрия атлантическая натуральная с добавлением масла","Банка № 6 (1/250 г)","Ящик, 1/48","ГОСТ 13865-2000","","белки — 15 г, жиры — 26 г","297 ккал"],
    ["seld","Сельдь тихоокеанская натуральная","Банка № 6 (1/250 г)","Ящик, 1/48","ГОСТ 7452-97","","белки — 16 г, жиры — 11 г","166 ккал"],
    ["seld_maslo","Сельдь тихоокеанская натуральная с добавлением масла","Банка № 6 (1/250 г)","Ящик, 1/48","ГОСТ 13865-2000","","белки — 17 г, жиры — 19 г","239 ккал"],
    ["seaweed","Салат дальневосточный из морской капусты","Банка № 6 (1/250 г)","Ящик, 1/48","ТУ 9273-066-33620410-05","","белки — 1 г, жиры — 10 г","122 ккал"],
    ["pechen_mintay","Печень минтая по‑приморски","Банка № 6 (1/240 г)","Ящик, 1/48","ГОСТ 13272-2009","","белки — 6 г, жиры — 50 г","474 ккал"],
    ["pechen_ikraf_mintay","Печень и икра минтая натуральные «Ассорти деликатесное»","Банка № 6 (1/240 г)","Ящик, 1/48","ГОСТ 13272-2009","","белки — 14 г, жиры — 20 г","236 ккал"],
    ["ikra","Икра лососевая зернистая","Банка № 22 (1/130 г) ключ","Ящик, 1/108","ТУ 9264-320-00472012-09","","белки — 32 г, жиры — 15 г","263 ккал"],
    ["pashtet","Паштет рыбный «Камчатский»","Банка № 6 (1/250 г)","Ящик, 1/48","ТУ 10.20.25-021-91813223-2022","","белки — 10 г, жиры — 8,1 г, углеводы — 31,3 г","996 кДж/238 ккал"]
  ];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function inSeason(s, m) { return s.a <= s.b ? m >= s.a && m <= s.b : m >= s.a || m <= s.b; }

  /* ---------- шторка (раз в сеанс) ---------- */
  var curtain = $(".curtain"), seen = root.classList.contains("seen") || REDUCED;
  if (!seen) { setTimeout(function () { root.classList.add("go"); }, 1100); setTimeout(function () { curtain && curtain.remove(); }, 2200); try { sessionStorage.setItem("ym-seen", "1"); } catch (e) {} }
  else if (curtain) curtain.remove();

  /* ---------- кнопки: заливка растёт из точки входа, текст перекатывается ---------- */
  $$(".btn").forEach(function (b) {
    var t = b.querySelector(".bt");
    if (t && !t.dataset.ok) { t.dataset.ok = 1; var a = d.createElement("span"), c = d.createElement("span"); a.innerHTML = t.innerHTML; c.innerHTML = t.innerHTML; c.setAttribute("aria-hidden", "true"); t.textContent = ""; t.append(a, c); }
    var f = d.createElement("span"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f);
    function at(e) { var r = b.getBoundingClientRect(), x = e && e.clientX != null ? e.clientX - r.left : r.width * .2, y = e && e.clientY != null ? e.clientY - r.top : r.height / 2;
      b.style.setProperty("--fx", x + "px"); b.style.setProperty("--fy", y + "px"); b.style.setProperty("--fs", Math.ceil(Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) / 4) + 1); }
    b.addEventListener("pointerenter", at); b.addEventListener("focus", function () { at(); });
  });

  /* ---------- курсор «иллюминатор» ---------- */
  (function cursor() {
    if (!FINE || REDUCED) return;
    var c = $(".cur"), dot = $(".cur-dot"), ring = $(".cur-ring"), lab = ring.querySelector("b"); root.classList.add("has-cur");
    var x = -100, y = -100, fx = x, fy = y, id = 0;
    function loop() { fx += (x - fx) * .18; fy += (y - fy) * .18; ring.style.transform = "translate(" + fx.toFixed(1) + "px," + fy.toFixed(1) + "px)"; id = Math.abs(x - fx) + Math.abs(y - fy) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; dot.style.transform = "translate(" + x + "px," + y + "px)"; c.classList.remove("is-hide"); if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("[data-cur],a,button"), v = t && (t.dataset.cur || "Открыть");
      c.classList.toggle("is-photo", v === "photo"); c.classList.toggle("is-link", !!v && v !== "photo"); if (v && v !== "photo") lab.textContent = v;
      c.classList.toggle("is-hide", !!e.target.closest("input,textarea,select"));
    });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
  })();

  /* ---------- прогресс и бегунок меню ---------- */
  (function scrollUi() {
    var bar = $(".progress i"), links = $$(".hdr nav a"), runner = $(".runner"), secs = links.map(function (a) { return d.querySelector(a.hash); }), cur = null, tick = false;
    function place(a) { if (a === cur) return; cur = a; links.forEach(function (l) { l.classList.toggle("on", l === a); }); if (!runner) return; if (!a) { runner.style.opacity = 0; return; } runner.style.opacity = 1; runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)"; }
    function upd() { tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")";
      var mid = innerHeight * .4, hit = null; secs.forEach(function (s, i) { if (!s) return; var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) hit = links[i]; }); place(hit); }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", function () { cur = null; upd(); }); upd();
  })();

  /* ---------- hero: что сейчас на промысле (по календарю сырья и сегодняшней дате) ---------- */
  (function seasonNow() {
    var now = new Date(), m = now.getMonth(), main = SEASONS.slice(0, 4), on = main.filter(function (s) { return inSeason(s, m); });
    var s = on[0], el = $("[data-season-now]"), sub = $("[data-season-sub]"), bar = $("[data-season-bar]");
    if (!s) { /* межсезонье: ближайший старт */
      var next = main.slice().sort(function (a, b) { return ((a.a - m + 12) % 12) - ((b.a - m + 12) % 12); })[0];
      el.textContent = "межсезонье"; sub.textContent = "следующая — " + next.n.toLowerCase() + ", " + next.s; return; }
    el.textContent = on.map(function (x) { return x.n.toLowerCase(); }).join(" и ");
    var len = (s.b - s.a + 12) % 12 + 1, done = ((m - s.a + 12) % 12 + now.getDate() / 31) / len;
    sub.textContent = "сезон " + s.s + (on[1] ? "; " + on[1].n.toLowerCase() + " — " + on[1].s : "");
    setTimeout(function () { bar.parentNode.style.setProperty("--p", Math.round(done * 100) + "%"); bar.style.width = Math.round(done * 100) + "%"; }, seen ? 600 : 2600);
  })();

  /* ---------- календарь сырья ---------- */
  (function calendar() {
    var cal = $("[data-cal]"), ul = $(".cal-rows", cal), now = new Date(), m = now.getMonth(), t = (m + (now.getDate() - 1) / 31) / 12;
    SEASONS.forEach(function (s) {
      var li = d.createElement("li"), segs = s.a <= s.b ? [[s.a, s.b]] : [[s.a, 11], [0, s.b]], live = inSeason(s, m);
      li.innerHTML = "<span>" + esc(s.n) + "<small>" + esc(s.s) + "</small></span><div class=\"cal-line\">" + segs.map(function (g) { return "<i" + (live ? " class=\"is-now\"" : "") + " style=\"left:" + (g[0] / 12 * 100).toFixed(3) + "%;width:" + ((g[1] - g[0] + 1) / 12 * 100).toFixed(3) + "%\"></i>"; }).join("") + "</div>";
      li.setAttribute("aria-label", s.n + ": " + s.s + (live ? ", идёт сейчас" : "")); ul.appendChild(li);
    });
    cal.style.setProperty("--t", t.toFixed(4)); $("[data-today]").textContent = "сегодня, " + now.getDate() + " " + MON[m];
  })();

  /* ---------- флот: карточки и фильтр ---------- */
  var fleetApi = (function fleet() {
    var ul = $("[data-ships]"), max = 103;
    FLEET.forEach(function (f) {
      var li = d.createElement("li"); li.className = "ship"; li.dataset.t = f[2];
      var cell = function (k, v) { return v ? "<div><dt>" + k + "</dt><dd>" + esc(v) + "</dd></div>" : ""; };
      li.innerHTML = "<figure><img src=\"img/v/" + f[0] + ".webp\" alt=\"" + TYPE[f[2]] + " «" + esc(f[1]) + "»\" width=\"720\" height=\"490\" loading=\"lazy\"></figure><div class=\"sh-b\"><p class=\"sh-t\">" + TYPE[f[2]] + "</p><h3>" + esc(f[1]) + "</h3><dl>" +
        cell("Постройка", f[3] ? f[3] + " г." : "") + cell("Проект", f[4]) + cell("Скорость", f[6] ? f[6].replace(".", ",").replace(/,?0+$/, "").replace(/,$/, "") + " уз" : "") + cell("Мест", f[7]) + "</dl>" +
        (f[5] ? "<div class=\"len\" title=\"Длина наибольшая\"><i style=\"--l:" + (parseFloat(f[5]) / max).toFixed(3) + "\"></i><b>" + f[5].replace(".", ",").replace(/,00$/, "") + " м</b></div>" : "") + "</div>";
      ul.appendChild(li);
    });
    var chips = $$(".chip");
    chips.forEach(function (c) { var k = c.dataset.f; c.querySelector("i").textContent = k === "all" ? FLEET.length : FLEET.filter(function (f) { return f[2] === k; }).length;
      c.addEventListener("click", function () { chips.forEach(function (x) { var on = x === c; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
        var cards = $$(".ship", ul), show = cards.filter(function (s) { return k === "all" || s.dataset.t === k; });
        cards.forEach(function (s) { s.classList.toggle("is-out", show.indexOf(s) < 0); });
        if (G && !REDUCED) G.fromTo(show, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: .04, ease: "power3.out", overwrite: true });
        if (window.ScrollTrigger) ScrollTrigger.refresh(); }); });
  })();

  /* ---------- счётчик банок: 600 000 в сутки → 6,94 в секунду ---------- */
  (function cans() {
    var el = $("[data-cans]"), t0 = performance.now(), rate = 600000 / 86400, vis = false, id = 0;
    function draw() { el.textContent = Math.floor((performance.now() - t0) / 1000 * rate).toLocaleString("ru-RU"); id = vis && !d.hidden ? requestAnimationFrame(draw) : 0; }
    if (window.KIT && KIT.onView) KIT.onView(el, function (v) { vis = v; if (v && !id) draw(); }); else { vis = true; draw(); }
    d.addEventListener("visibilitychange", function () { if (!d.hidden && vis && !id) draw(); });
    var bars = $("[data-bars]"); new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { bars.classList.add("in"); o.disconnect(); } }, { threshold: .3 }).observe(bars);
  })();

  /* ---------- продукция: переворот карточки и подборка в заявку ---------- */
  (function products() {
    var ul = $("[data-cans-list]"), picked = [], pick = $("[data-pick]"), n = $("[data-pick-n]"), ta = $("[data-order-list]");
    PROD.forEach(function (p, i) {
      var li = d.createElement("li"); li.className = "can";
      li.innerHTML = "<div class=\"can-in\"><div class=\"can-f\"><img src=\"img/p/" + p[0] + ".webp\" alt=\"Консервы «" + esc(p[1]) + "»\" width=\"512\" height=\"428\" loading=\"lazy\"><h3>" + esc(p[1]) + "</h3><p class=\"meta\"><span>" + esc(p[2].split(" (")[0]) + "</span><span>" + esc(p[7].split("/").pop()) + "</span></p></div>" +
        "<div class=\"can-b\"><dl><div><dt>Упаковка</dt><dd>" + esc(p[2]) + " · " + esc(p[3]) + "</dd></div><div><dt>ГОСТ / ТУ</dt><dd>" + esc(p[4]) + "</dd></div>" + (p[5] ? "<div><dt>Состав</dt><dd>" + esc(p[5]) + "</dd></div>" : "") + "<div><dt>В 100 г</dt><dd>" + esc(p[6]) + ", " + esc(p[7]) + "</dd></div></dl></div></div>" +
        "<button class=\"can-flip\" type=\"button\" aria-label=\"Подробнее: " + esc(p[1]) + "\" aria-expanded=\"false\" data-cur=\"Состав\"></button>" +
        "<button class=\"can-add\" type=\"button\" aria-pressed=\"false\" aria-label=\"Добавить в заявку: " + esc(p[1]) + "\" data-cur=\"В заявку\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg></button>";
      ul.appendChild(li);
      var fl = $(".can-flip", li), add = $(".can-add", li);
      fl.addEventListener("click", function () { var on = li.classList.toggle("is-flip"); fl.setAttribute("aria-expanded", on); });
      add.addEventListener("click", function () { var k = picked.indexOf(p[1]); if (k < 0) picked.push(p[1]); else picked.splice(k, 1); add.setAttribute("aria-pressed", k < 0);
        n.textContent = picked.length; pick.hidden = !picked.length; ta.value = picked.join("\n");
        if (G && !REDUCED && k < 0) G.fromTo(n, { scale: 1.6 }, { scale: 1, duration: .5, ease: "back.out(3)" }); });
    });
  })();

  /* ---------- проверка контакта (по правилам со страницы «Внимание! Мошенники!») ---------- */
  (function guard() {
    var f = $("[data-check]"), inp = $("[data-check-in]"), out = $("[data-verdict]"), base = out.innerHTML;
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var v = inp.value.trim().toLowerCase(), digits = v.replace(/\D/g, "").replace(/^8/, "7"), ok = null, msg;
      if (!v) { out.className = "verdict"; out.innerHTML = base; return; }
      if (v.indexOf("@") > 0) {
        if (/@fishdv\.ru$/.test(v)) { ok = true; msg = "Домен @fishdv.ru — так оканчиваются адреса сотрудников отдела продаж. Всё равно сверяйте реквизиты в договоре: третьих лиц в договорах нет."; }
        else if (v === "ymrf@ymrf.ru") { ok = true; msg = "Это общий адрес компании, он указан в разделе «Контакты»."; }
        else { ok = false; msg = "Этот адрес не на домене @fishdv.ru. Не вносите предоплату и позвоните по официальному номеру +7 (4236) 65‑22‑58. При вопросах пишите на security@fishdv.ru."; }
      } else if (digits.length >= 10) {
        if (digits === "74236652258") { ok = true; msg = "Это официальный телефон компании из раздела «Контакты»."; }
        else { ok = false; msg = "Этого номера нет среди официальных контактов. Официальный телефон — +7 (4236) 65‑22‑58."; }
      } else { out.className = "verdict"; out.innerHTML = "<p>Введите адрес почты целиком или номер телефона с кодом.</p>"; return; }
      out.className = "verdict " + (ok ? "ok" : "bad"); out.innerHTML = "<strong>" + (ok ? "Официальный контакт" : "Осторожно") + "</strong><p>" + esc(msg) + "</p>";
      if (G && !REDUCED) G.fromTo(out, { y: 10, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .5, ease: "power3.out" });
    });
  })();

  /* ---------- GSAP: вход hero, волны, сцена, история, мелочи ---------- */
  function motion() {
    if (!G) { root.classList.remove("anim"); return; }
    G.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);
    var route = buildRoute();
    var mm = G.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1001px)", fine: "(hover:hover) and (pointer:fine)" }, function (ctx) {
      var c = ctx.conditions;
      if (!c.motion) { root.classList.remove("anim"); route.set(4, 1); return; }

      /* hero: фото раскрывается, заголовок по строкам из маски */
      var h1 = $(".hero h1"), photo = $(".hp-in"), img = $(".hp-in img"), split = SplitText.create(h1, { type: "lines", mask: "lines" });
      var tl = G.timeline({ delay: seen ? .1 : 1.5, defaults: { ease: "power4.out" } });
      tl.fromTo(photo, { clipPath: "inset(0% 0% 100% 0% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.4, ease: "expo.inOut" }, 0)
        .fromTo(img, { scale: 1.35 }, { scale: 1.08, duration: 2, ease: "power3.out" }, 0)
        .from(".hero .kicker", { y: 16, autoAlpha: 0, duration: .7 }, .25)
        .from(split.lines, { yPercent: 110, duration: 1.05, stagger: .09 }, .35)
        .from(".hero .lead", { y: 22, autoAlpha: 0, duration: .8 }, .8)
        .from(".hero .cta>*", { y: 20, autoAlpha: 0, duration: .7, stagger: .08 }, 1)
        .from(".now", { x: -30, autoAlpha: 0, duration: .9 }, 1.2)
        .from(".facts li", { y: 26, autoAlpha: 0, duration: .8, stagger: .09 }, 1.25);
      root.classList.remove("anim");
      G.to(img, { scale: 1, duration: 30, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.5 });
      G.to(photo, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      if (c.fine) { var qx = G.quickTo(img, "x", { duration: 1.4, ease: "power3" }), qy = G.quickTo(img, "y", { duration: 1.4, ease: "power3" });
        $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -18); qy((e.clientY / innerHeight - .5) * -12); }); }

      /* волны логотипа под hero: медленно бегут (цикл ~60 с) */
      var waves = $$(".hero-waves path"), ph = { t: 0 };
      function wave(p, k) { var s = "M0 " + (150 + k * 40); for (var x = 0; x <= 1440; x += 40) s += " L" + x + " " + (150 + k * 40 + Math.sin(x / 140 + p * 6.283 + k * .9) * (18 - k * 4)).toFixed(1); return s; }
      G.to(ph, { t: 1, duration: 60, ease: "none", repeat: -1, onUpdate: function () { waves.forEach(function (w, k) { w.setAttribute("d", wave(ph.t + k * .1, k)); }); } });

      /* бегущая строка: скорость от прокрутки */
      var mq = G.to(".marq-t", { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
      ScrollTrigger.create({ trigger: ".marq", start: "top bottom", end: "bottom top", onUpdate: function (s) { var v = Math.min(Math.abs(s.getVelocity()) / 400, 5); G.to(mq, { timeScale: (s.direction < 0 ? -1 : 1) * (1 + v), duration: .3, overwrite: true }); G.to(mq, { timeScale: s.direction < 0 ? -1 : 1, duration: 1.2, delay: .3 }); } });

      /* сцена «от трала до банки»: на широком экране — закреплена, судно идёт по маршруту за прокруткой */
      if (c.wide) {
        var prog = { p: 0 };
        var st = G.timeline({ defaults: { ease: "none" } }).to(prog, { p: 1, duration: 1, onUpdate: function () { route.set(Math.round(prog.p * 4), prog.p); } });
        ScrollTrigger.create({ trigger: ".route", start: "top top", end: "+=2600", pin: true, scrub: .7, animation: st, anticipatePin: 1 });
        G.from(".route-head h2", { y: 40, autoAlpha: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".route", start: "top 75%" } });

        /* история: лента едет вбок, фото проявляются в цвет у центра */
        var track = $("[data-hist]");
        var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
        G.to(track, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: ".history", start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
      } else route.set(4, 1);

      /* лист флота наезжает на сцену */
      G.from(".fleet", { borderRadius: "90px 90px 0 0", ease: "none", scrollTrigger: { trigger: ".fleet", start: "top bottom", end: "top 30%", scrub: true } });

      /* календарь: полосы сезонов вырастают, линия «сегодня» приезжает */
      G.from(".cal-line i", { scaleX: 0, duration: 1.1, stagger: .08, ease: "power3.out", scrollTrigger: { trigger: ".cal", start: "top 75%", once: true } });
      G.from(".cal-today", { scaleY: 0, transformOrigin: "50% 0%", autoAlpha: 0, duration: .9, delay: .6, ease: "power3.out", scrollTrigger: { trigger: ".cal", start: "top 75%", once: true } });

      /* шкалы длины судов */
      ScrollTrigger.batch(".ship", { start: "top 90%", once: true, onEnter: function (b) { G.from(b, { y: 40, autoAlpha: 0, duration: .8, stagger: .06, ease: "power3.out" }); G.from(b.map(function (s) { return s.querySelector(".len i"); }).filter(Boolean), { scaleX: 0, duration: 1.2, delay: .3, stagger: .06, ease: "power3.out" }); } });
      ScrollTrigger.batch(".can", { start: "top 92%", once: true, onEnter: function (b) { G.from(b, { y: 50, rotation: function (i) { return i % 2 ? 2 : -2; }, autoAlpha: 0, duration: .9, stagger: .06, ease: "power3.out" }); } });

      /* подсветка плиток за курсором */
      if (c.fine) $$(".tile").forEach(function (t) { t.addEventListener("pointermove", function (e) { var r = t.getBoundingClientRect(); t.style.setProperty("--x", e.clientX - r.left + "px"); t.style.setProperty("--y", e.clientY - r.top + "px"); }); });
    });
    ScrollTrigger.refresh();
  }

  /* маршрут на карте: остановки, судно, фото и подписи шагов */
  function buildRoute() {
    var svg = $(".chart"), path = $("#track"), done = $(".track-done"), boat = $(".boat"), stopsG = $(".stops"), L = path.getTotalLength();
    var NAMES = ["Промысел", "Плавзавод", "Доставка", "Завод", "Полка"], CAP = ["Промысел · Тихий океан", "Плавзавод · переработка в море", "Транспортный рефрижератор · на берег", "Консервный завод · залив Восток", "70% торговых точек России"];
    var AT = [0, .27, .52, .78, 1], steps = $$(".step"), shots = $$(".shots img"), cap = $("[data-stage-cap]"), stops = [], cur = -1;
    AT.forEach(function (a, i) { var p = path.getPointAtLength(a * L), g = d.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", "stop");
      g.innerHTML = "<circle cx=\"" + p.x.toFixed(1) + "\" cy=\"" + p.y.toFixed(1) + "\" r=\"7\"/><text x=\"" + p.x.toFixed(1) + "\" y=\"" + (p.y + 44).toFixed(1) + "\">" + NAMES[i] + "</text>"; stopsG.appendChild(g); stops.push(g); });
    done.style.strokeDasharray = L; done.style.strokeDashoffset = L;
    /* на телефоне каждому шагу — своё фото под текстом */
    steps.forEach(function (s, i) { var f = d.createElement("figure"); f.className = "step-shot"; var im = shots[i].cloneNode(); im.className = ""; im.loading = "lazy"; im.alt = ""; f.appendChild(im); s.appendChild(f); });
    function set(i, p) {
      var pt = path.getPointAtLength(p * L), pt2 = path.getPointAtLength(Math.min(L, p * L + 2)), ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
      boat.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + (pt.y - 4).toFixed(1) + ") rotate(" + ang.toFixed(1) + ")");
      done.style.strokeDashoffset = (L * (1 - p)).toFixed(1);
      stops.forEach(function (s, k) { s.classList.toggle("is-on", p >= AT[k] - .001); });
      if (i === cur) return; cur = i;
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); shots.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); cap.textContent = CAP[i];
    }
    set(0, 0);
    return { set: set };
  }

  if (!REDUCED) root.classList.add("anim");
  setTimeout(function () { root.classList.remove("anim"); }, 4500); // страховка: hero не останется скрытым
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(motion);
})();
