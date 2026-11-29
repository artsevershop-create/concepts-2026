/* Находкинский МТП — поведение макета. Все цифры — с nmtport.ru (см. README в рабочей папке). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, G = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var WIDE = matchMedia("(min-width:901px)").matches, SVGNS = "http://www.w3.org/2000/svg";
  var SCENE = !!(G && ST && !REDUCED && WIDE);
  if (SCENE) root.classList.add("scene");

  /* ---------- шторка (раз в сеанс) ---------- */
  var curtain = $(".curtain"), seen = root.classList.contains("seen") || REDUCED;
  if (!seen) { setTimeout(function () { root.classList.add("go"); }, 700); setTimeout(function () { curtain && curtain.remove(); }, 1500); try { sessionStorage.setItem("nm-seen", "1"); } catch (e) {} }
  else if (curtain) curtain.remove();

  /* ---------- кнопки: точка из места входа растёт в заливку, текст перекатывается ---------- */
  $$(".btn").forEach(function (b) {
    var t = b.querySelector(".bt");
    if (t && !t.dataset.ok) { t.dataset.ok = 1; var a = d.createElement("span"), c = d.createElement("span"); a.innerHTML = t.innerHTML; c.innerHTML = t.innerHTML; c.setAttribute("aria-hidden", "true"); t.textContent = ""; t.append(a, c); }
    var f = d.createElement("span"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f);
    function at(e) { var r = b.getBoundingClientRect(), x = e && e.clientX != null ? e.clientX - r.left : r.width * .2, y = e && e.clientY != null ? e.clientY - r.top : r.height / 2;
      b.style.setProperty("--fx", x + "px"); b.style.setProperty("--fy", y + "px"); b.style.setProperty("--fs", Math.ceil(Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) / 4) + 1); }
    b.addEventListener("pointerenter", at); b.addEventListener("focus", function () { at(); });
  });

  /* ---------- курсор: солнце, на ссылках — арка с подписью ---------- */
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
      c.classList.toggle("is-hide", !!e.target.closest("input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea,select"));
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

  /* ---------- hero: время в Находке, солнце на арке, день/вечер ---------- */
  var arch = $(".arch"), sun = $(".arch-rim .sun"), rim = $("#rim"), dn = $(".dn");
  var manual = null;
  function nkNow() { var p = new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Vladivostok", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()), o = {}; p.forEach(function (x) { o[x.type] = x.value; }); return { h: +o.hour, m: +o.minute, s: o.hour + ":" + o.minute }; }
  function setSun(t, night) {
    var L = rim.getTotalLength(), side = 96, arc = L - side * 2, pt = rim.getPointAtLength(side + Math.max(0, Math.min(1, t)) * arc);
    sun.setAttribute("cx", pt.x.toFixed(2)); sun.setAttribute("cy", pt.y.toFixed(2)); sun.style.opacity = night ? 0 : 1;
  }
  function clock() {
    var n = nkNow(), hh = n.h + n.m / 60, day = hh >= 7 && hh < 18, night = manual === null ? !day : manual;
    $("#nk-time").textContent = n.s; $("#nk-label").textContent = (day ? "день" : "вечер") + " в Находке, UTC+10";
    arch.classList.toggle("is-night", night); dn.setAttribute("aria-pressed", night); dn.querySelector("span").textContent = night ? "Показать день" : "Показать вечер";
    setSun(night ? .97 : (day ? (hh - 6) / 12 : .5), night && manual === null);
  }
  dn.addEventListener("click", function () { manual = !arch.classList.contains("is-night"); clock(); });
  clock(); setInterval(clock, 30000);

  /* ---------- вход hero (≤ 3 с): арка-солнце поднимается, строки из маски ---------- */
  if (G && !REDUCED) {
    var tl = G.timeline({ delay: seen ? .1 : .9, defaults: { ease: "expo.out" } });
    tl.to(".hero .arch-win", { clipPath: "inset(0% 0 0 0 round 999px 999px 18px 18px)", duration: 1.6, ease: "power3.inOut" }, 0)
      .from(".hero .arch-win img", { scale: 1.25, duration: 2.2 }, 0)
      .fromTo(".arch-rim path", { strokeDashoffset: 0, opacity: 0 }, { opacity: 1, duration: 1 }, .6)
      .fromTo(sun, { scale: 0, transformOrigin: "center" }, { scale: 1, duration: .8, ease: "back.out(3)" }, 1.2)
      .to(".hero h1 .ln", { clipPath: "inset(0 0 0% 0)", y: 0, duration: 1.1, stagger: .12 }, .25)
      .to(".hero [data-h]", { opacity: 1, y: 0, duration: 1, stagger: .08 }, .7);
  }

  /* ---------- сцена «бухта»: арка раскрывается на весь экран ---------- */
  if (SCENE) {
    G.timeline({ scrollTrigger: { trigger: ".bay", start: "top top", end: "+=110%", scrub: .6, pin: ".bay-pin" } })
      .fromTo(".bay-win", { clipPath: "inset(14% 30% 0% 30% round 999px 999px 0px 0px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", ease: "none" }, 0)
      .fromTo(".bay-win img", { scale: 1.25 }, { scale: 1, ease: "none" }, 0)
      .fromTo(".bay-txt > *", { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: .1, ease: "power2.out", duration: .5 }, .45);
  }

  /* ---------- бенто: цель стратегии, структура грузооборота ---------- */
  if (G && ST && !REDUCED) {
    G.from(".g-now", { scaleX: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".goal", start: "top 85%" } });
    G.from(".d-coal", { strokeDasharray: "0 100", duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".donut", start: "top 85%" } });
    G.from(".d-met", { strokeDasharray: "0 100", duration: 1.2, delay: .5, ease: "expo.out", scrollTrigger: { trigger: ".donut", start: "top 85%" } });
  }

  /* ---------- путь груза: закреплённая сцена, вагон едет по рельсу ---------- */
  (function route() {
    var steps = $$(".st"), rail = $(".route-rail"), names = $$(".route-rail li"), cur = -1;
    function show(i) {
      if (i === cur) return; var prev = cur; cur = i;
      names.forEach(function (n, k) { n.classList.toggle("on", k <= i); });
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      if (!SCENE || prev < 0) return; var s = steps[i], dir = i > prev ? 1 : -1;
      G.fromTo(s.querySelector("figure"), { clipPath: dir > 0 ? "inset(100% 0 0 0 round 0px)" : "inset(0 0 100% 0 round 0px)" }, { clipPath: "inset(0% 0 0% 0 round 0px)", duration: .9, ease: "power3.inOut", overwrite: true });
      G.fromTo(s.querySelector("figure img"), { scale: 1.18 }, { scale: 1, duration: 1.4, ease: "expo.out", overwrite: true });
      G.fromTo(s.querySelectorAll(".st-t > *"), { y: 30 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .06, ease: "expo.out", overwrite: true });
    }
    if (!SCENE) { names.forEach(function (n) { n.classList.add("on"); }); rail.style.setProperty("--p", 1); steps.forEach(function (s) { s.classList.add("is-on"); }); return; }
    show(0);
    ST.create({ trigger: ".route", start: "top top", end: "+=" + steps.length * 80 + "%", pin: ".route-pin", scrub: true,
      onUpdate: function (st) { var p = st.progress; rail.style.setProperty("--p", p.toFixed(4)); show(Math.min(steps.length - 1, Math.floor(p * steps.length * .999))); } });
  })();

  /* ---------- география: дуги из Находки ---------- */
  (function geo() {
    var svg = $("#geo-svg"); if (!svg) return;
    var HOME = [42.8, 132.9], P = { cn: ["Китай", 31.2, 121.5], jp: ["Япония", 35.7, 139.7], kp: ["КНДР", 39.0, 125.8], kr: ["Респ. Корея", 35.1, 129.0], tw: ["Тайвань", 25.0, 121.5], ph: ["Филиппины", 14.6, 121.0], vn: ["Вьетнам", 20.9, 106.7], th: ["Таиланд", 13.8, 100.5], my: ["Малайзия", 3.0, 101.4], id: ["Индонезия", -6.2, 106.8], bd: ["Бангладеш", 22.3, 91.8], "in": ["Индия", 19.1, 72.9], sa: ["Сауд. Аравия", 21.5, 39.2], tr: ["Турция", 41.0, 29.0], ke: ["Кения", -4.0, 39.7], tz: ["Танзания", -6.8, 39.3], us: ["США", 33.7, -118.3], ca: ["Канада", 49.3, -123.1], mx: ["Мексика", 19.1, -104.3], pe: ["Перу", -12.0, -77.1] };
    function xy(lat, lon) { return [((lon - 150 + 540) % 360) - 180, -lat]; }
    function el(n, a, p) { var e = d.createElementNS(SVGNS, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
    var defs = el("defs", {}), lg = el("linearGradient", { id: "gsun" }, defs); el("stop", { offset: 0, "stop-color": "#F7893B" }, lg); el("stop", { offset: 1, "stop-color": "#E8433A" }, lg);
    var g = el("g", { "class": "g-grid-g" });
    for (var lo = -120; lo <= 140; lo += 20) el("path", { "class": "g-grid", d: "M" + lo + " -56V18" }, g);
    for (var la = -10; la <= 50; la += 20) el("path", { "class": "g-grid", d: "M-130 " + (-la) + "H150" }, g);
    var h = xy(HOME[0], HOME[1]), arcs = {}, pts = {}, ships = [];
    Object.keys(P).forEach(function (k) {
      var q = xy(P[k][1], P[k][2]), mx = (h[0] + q[0]) / 2, my = (h[1] + q[1]) / 2, dist = Math.hypot(q[0] - h[0], q[1] - h[1]);
      var a = el("path", { "class": "g-arc", d: "M" + h[0] + " " + h[1] + "Q" + mx + " " + (my - dist * .28) + " " + q[0] + " " + q[1] });
      arcs[k] = a; pts[k] = el("circle", { "class": "g-pt", cx: q[0], cy: q[1], r: .9 });
      var t = el("text", { "class": "g-lb", x: q[0] + 1.6, y: q[1] + 1.1 }); t.textContent = P[k][0];
    });
    el("circle", { "class": "g-pulse", cx: h[0], cy: h[1], r: 1.6 }); el("circle", { "class": "g-home", cx: h[0], cy: h[1], r: 1.5 });
    var hl = el("text", { "class": "g-lb", x: h[0] + 2, y: h[1] - 2 }); hl.textContent = "Находка"; hl.style.fill = "#F4EBE2";
    var keys = Object.keys(arcs);
    keys.forEach(function (k, i) { var a = arcs[k], L = a.getTotalLength(); a.style.strokeDasharray = L; a.style.strokeDashoffset = REDUCED ? 0 : L; a._L = L;
      if (i % 3 === 0) ships.push({ a: a, o: i / keys.length, s: el("circle", { "class": "g-ship", r: .7, cx: h[0], cy: h[1] }) }); });
    function draw() { keys.forEach(function (k, i) { var a = arcs[k]; a.style.transition = "stroke-dashoffset 1.8s cubic-bezier(.22,1,.36,1) " + (i * 60) + "ms"; a.style.strokeDashoffset = 0; }); }
    if (REDUCED) ships.forEach(function (s) { s.s.remove(); });
    else K.onView ? K.onView(svg, function (v) { if (v) draw(); }, { threshold: .3 }) : draw();
    if (K.raf && !REDUCED) K.raf(svg, function (t) { ships.forEach(function (s) { var f = ((t / 14000) + s.o) % 1, p = s.a.getPointAtLength(f * s.a._L); s.s.setAttribute("cx", p.x.toFixed(2)); s.s.setAttribute("cy", p.y.toFixed(2)); }); });
    $$(".geo-list li").forEach(function (li) {
      var k = li.dataset.to; function on(v) { li.classList.toggle("on", v); arcs[k].classList.toggle("on", v); pts[k].classList.toggle("on", v); }
      li.addEventListener("pointerenter", function () { on(true); }); li.addEventListener("pointerleave", function () { on(false); });
    });
  })();

  /* ---------- терминалы: вкладки и схема причалов (номера — со схемы порта) ---------- */
  (function terms() {
    var B = [[15, 14, 13, 12, 11, 10, 9, 8], [70, 71, 72, 73, 74, 75, 76, 77, 78]];
    $$(".berths").forEach(function (svg, i) {
      var g = svg.querySelector(".bth"), n = B[i].length, w = 300 / n;
      B[i].forEach(function (num, k) {
        var x = 10 + k * w, deep = i === 0 && (num === 8 || num === 9);
        var r = d.createElementNS(SVGNS, "rect"); r.setAttribute("class", "b-r" + (deep ? " on" : "")); r.setAttribute("x", x + 2); r.setAttribute("y", 23); r.setAttribute("width", w - 4); r.setAttribute("height", 20); r.setAttribute("rx", 3); g.appendChild(r);
        var t = d.createElementNS(SVGNS, "text"); t.setAttribute("x", x + w / 2); t.setAttribute("y", 37); t.textContent = num; g.appendChild(t);
      });
      var cap = d.createElementNS(SVGNS, "text"); cap.setAttribute("class", "b-t"); cap.setAttribute("x", 10); cap.setAttribute("y", 60); cap.setAttribute("text-anchor", "start");
      cap.textContent = i === 0 ? "Номера причалов по схеме порта · 8 и 9 — глубоководные" : "Номера причалов по схеме порта"; g.appendChild(cap);
    });
    var tabs = $$(".tabs [role=tab]");
    function sel(t) { tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; var p = $("#" + x.getAttribute("aria-controls")); p.hidden = !on; p.classList.toggle("is-in", on); }); }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { sel(t); });
      t.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k) return; var n = tabs[(i + k + tabs.length) % tabs.length]; sel(n); n.focus(); });
    });
  })();

  /* ---------- проверка судна: длина до 230 м, осадка до 11 м, ширина в среднем 32 м ---------- */
  (function vessel() {
    var f = $("#vessel"), sh = $(".hull .sh"), out = $(".verdict"), ship = $("#f-ship");
    function num(n) { return parseFloat(String(f.elements[n].value).replace(",", ".")) || 0; }
    function fmt(v) { return String(v).replace(".", ","); }
    function upd() {
      var L = num("len"), T = num("draft"), B = num("beam"), okL = L > 0 && L <= 230, okT = T > 0 && T <= 11;
      var x2 = 20 + Math.min(L / 230, 1.12) * 260, y2 = 52 + Math.min(T / 11, 1.15) * 22, bow = Math.min(18, (x2 - 20) * .12);
      sh.setAttribute("d", "M20 40H" + (x2 - bow) + "L" + x2 + " 40L" + (x2 - bow * .6) + " " + y2 + "H26L20 " + (52 + (y2 - 52) * .4) + "Z");
      sh.classList.toggle("bad", !(okL && okT));
      var msg = okL && okT ? "<b>Проходит</b> по&nbsp;длине и&nbsp;осадке." : "<b>Не&nbsp;проходит:</b> " + [!okL ? "длина больше 230&nbsp;м" : "", !okT ? "осадка больше 11&nbsp;м" : ""].filter(Boolean).join(", ") + ".";
      if (B > 32) msg += " Ширина больше средней 32&nbsp;м&nbsp;— уточните у&nbsp;коммерческого отдела.";
      out.innerHTML = msg; f._txt = "длина " + fmt(L) + " м, осадка " + fmt(T) + " м, ширина " + fmt(B) + " м";
    }
    f.addEventListener("input", upd); f.addEventListener("submit", function (e) { e.preventDefault(); });
    $(".ves-out .lnk").addEventListener("click", function () { ship.value = f._txt; });
    upd();
  })();

  /* ---------- пропуск: срок и документы по виду (правила со страницы «Пропуск в порт») ---------- */
  (function pass() {
    var D = {
      once: { v: "до 24 часов", w: 10, n: "с момента поступления, включая согласование с пограничным контролем", docs: ["Письмо руководителя организации с подписью и печатью: ФИО, дата и место рождения, место жительства, должность, данные паспорта, цель и срок пребывания", "Документ, удостоверяющий личность", "Фото 3×4 в JPG на электронном носителе", "Одно заявление — на три даты"] },
      perm: { v: "до 10 рабочих дней", w: 100, n: "из них до 5 рабочих дней — согласование с пограничным контролем", docs: ["Письмо руководителя организации с подписью и печатью", "Документ, удостоверяющий личность", "Фото 3×4 в JPG на электронном носителе", "Срок — на время трудового договора или договора с портом, но не более 5 лет", "Пропуск возвращается в бюро не позднее 2 календарных дней после окончания срока"] },
      car: { v: "разовый или постоянный", w: 55, n: "сроки — как для пропуска лиц соответствующего вида", docs: ["Вид, марка, цвет, модель и госномер транспортного средства", "ФИО и документ водителя, его должность", "Цель и срок пребывания в пункте пропуска", "Копия СОР и страховой полис", "Договор аренды, если машина в собственности работника"] },
      mat: { v: "на один ввоз или вывоз", w: 30, n: "материальный пропуск всегда разовый", docs: ["Оформляется по транспортным (перевозочным) документам", "Действует только на один вывоз или ввоз конкретных товаров"] }
    };
    var btns = $$(".pass-pick [role=radio]"), list = $("#pass-docs");
    function sel(b, focus) {
      btns.forEach(function (x) { var on = x === b; x.setAttribute("aria-checked", on); x.tabIndex = on ? 0 : -1; }); if (focus) b.focus();
      var o = D[b.dataset.p]; $("#pt-v").textContent = o.v; $("#pt-n").textContent = o.n; $("#pt-bar").style.width = o.w + "%";
      list.textContent = ""; o.docs.forEach(function (t) { var li = d.createElement("li"); li.textContent = t; list.appendChild(li); });
      if (G && !REDUCED) G.from(list.children, { opacity: 0, x: -14, duration: .5, stagger: .05, ease: "expo.out" });
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { sel(b); });
      b.addEventListener("keydown", function (e) { var k = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0; if (!k) return; e.preventDefault(); sel(btns[(i + k + btns.length) % btns.length], true); });
    });
    sel(btns[0]);
  })();

  /* ---------- правило ветра: при 15 м/с перевалка угля прекращается ---------- */
  (function wind() {
    var cv = $(".wind-cv"), inp = $("#w-in"), st = $("#w-st"), vv = $("#w-v"), ctx = cv.getContext("2d"), W = 0, H = 0, v = +inp.value;
    var S = []; for (var i = 0; i < 46; i++) S.push({ x: Math.random(), y: Math.random(), l: .3 + Math.random() * .7 });
    function size() { var r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function draw(t, dt) {
      ctx.clearRect(0, 0, W, H); var stop = v >= 15;
      ctx.strokeStyle = stop ? "rgba(201,54,34,.55)" : "rgba(23,34,45,.32)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
      S.forEach(function (s) { s.x += (dt || 0) * (.00002 + v * .000022) * (0.6 + s.l); if (s.x > 1.1) { s.x = -.1; s.y = Math.random(); }
        var len = 6 + v * 2.2 * s.l, y = s.y * (H - 46) + 8 + Math.sin(t / 600 + s.y * 9) * v * .15;
        ctx.beginPath(); ctx.moveTo(s.x * W, y); ctx.lineTo(s.x * W - len, y); ctx.stroke(); });
      // штабель и грейфер
      ctx.fillStyle = "#17222D"; ctx.beginPath(); ctx.moveTo(W * .55, H); ctx.quadraticCurveTo(W * .7, H - 34, W * .85, H); ctx.fill();
      var gx = W * .7, gy = H - 64 + (stop ? -18 : Math.sin(t / 900) * 8);
      ctx.strokeStyle = "#17222D"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, gy); ctx.stroke();
      ctx.fillStyle = stop ? "#C93622" : "#F7893B"; ctx.beginPath(); ctx.moveTo(gx - 9, gy); ctx.lineTo(gx + 9, gy); ctx.lineTo(gx + 5, gy + 12); ctx.lineTo(gx - 5, gy + 12); ctx.fill();
    }
    function upd() { v = +inp.value; vv.textContent = v; var stop = v >= 15; st.classList.toggle("stop", stop);
      st.textContent = stop ? "Стоп: перевалка, дробление и сортировка угля прекращаются" : "Работы по перевалке угля идут"; if (REDUCED || !K.raf) draw(0, 0); }
    size(); addEventListener("resize", function () { size(); draw(0, 0); }); inp.addEventListener("input", upd); upd();
    if (K.raf && !REDUCED) K.raf(cv, draw); else draw(0, 0);
  })();

  /* ---------- мониторинг воздуха: высота столбца = число протоколов ---------- */
  (function air() {
    var bs = $$(".air-y button"), max = 26;
    bs.forEach(function (b) { var n = parseInt(b.querySelector("span").textContent, 10); b.style.setProperty("--h", Math.round(n / max * 70) + "%");
      b.addEventListener("click", function () { bs.forEach(function (x) { x.classList.toggle("on", x === b); }); }); });
  })();

  /* ---------- история: горизонтальная лента на прокрутке ---------- */
  if (SCENE) {
    var track = $(".hist-track");
    G.to(track, { x: function () { return -(track.scrollWidth - innerWidth + 40); }, ease: "none",
      scrollTrigger: { trigger: ".hist", start: "top top", end: function () { return "+=" + (track.scrollWidth - innerWidth); }, pin: ".hist-pin", scrub: .5, invalidateOnRefresh: true } });
    G.from(".h-i img", { filter: "grayscale(1) contrast(1.05) brightness(.6)", stagger: .1, scrollTrigger: { trigger: ".hist", start: "top 60%" } });
  }

  if (ST) addEventListener("load", function () { ST.refresh(); });
})();
