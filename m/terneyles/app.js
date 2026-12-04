/* Тернейлес — концепция. Сцены: спил (hero), кольца-история, распил (mill3d.js), шпон, порт. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G) G.registerPlugin.apply(G, [ST, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));
  var DESK = function () { return innerWidth > 900; };
  try { sessionStorage.setItem("tl-seen", 1); } catch (e) {}
  function to(y) { if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: REDUCED ? "auto" : "smooth" }); }

  /* ---------- кнопки: заливка из точки входа, перекат текста ---------- */
  $$(".roll").forEach(function (r) { var t = r.textContent; r.textContent = ""; var i = d.createElement("span"); i.className = "ri"; i.textContent = t; i.setAttribute("data-t", r.getAttribute("data-t") || t); r.appendChild(i); });
  $$(".btn").forEach(function (b) {
    var f = d.createElement("span"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f);
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--fx", e.clientX - r.left + "px"); b.style.setProperty("--fy", e.clientY - r.top + "px"); b.style.setProperty("--fs", Math.ceil(Math.hypot(r.width, r.height) / 5)); });
  });

  /* ---------- курсор: дисковая пила ---------- */
  var cur = $(".cur");
  if (cur && FINE && !REDUCED) {
    d.body.classList.add("has-cur");
    var saw = $(".cur-saw", cur), tag = $(".cur-tag", cur), mx = -100, my = -100, x = -100, y = -100, ang = 0, spin = 0, id = 0, idle = 0;
    function loop() {
      var dx = mx - x, dy = my - y; x += dx * .32; y += dy * .32;
      var sp = Math.min(40, Math.hypot(dx, dy)); spin += ((cur.classList.contains("is-scene") ? 14 : 1.2) + sp * .9 - spin) * .12; ang = (ang + spin) % 360;
      cur.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; saw.style.transform = "rotate(" + ang.toFixed(1) + "deg)";
      idle = sp < .3 ? idle + 1 : 0; id = idle > 90 && !cur.classList.contains("is-scene") ? 0 : requestAnimationFrame(loop);
    }
    addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; if (!id) { idle = 0; id = requestAnimationFrame(loop); }
      var t = e.target, el = t.closest && t.closest("a,button,[data-cur],input,select,textarea,label");
      var lab = el && (el.getAttribute("data-cur") || (el.matches("a,button") ? "" : null));
      var field = t.closest && t.closest("input,select,textarea");
      cur.classList.toggle("hide", !!field);
      cur.classList.toggle("is-big", !!el && el.matches("a,button,[data-cur]") && !el.matches(".stump,.mill-stage,.rings-disc"));
      cur.classList.toggle("is-scene", !!(t.closest && t.closest(".stump,.mill-stage,.rings-disc")));
      cur.classList.toggle("has-tag", !!lab); if (lab) tag.textContent = lab;
      var sec = t.closest && t.closest("[data-theme],section,footer"); cur.classList.toggle("on-light", !!sec && !sec.closest("[data-theme=night]"));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { mx = my = -100; });
  }

  /* ---------- прогресс и меню ---------- */
  var prog = $(".progress"), navLinks = $$(".nav a[href^='#']"), runner = $(".nav .runner"), secs = navLinks.map(function (a) { return $(a.hash); });
  function onScroll() {
    var h = root.scrollHeight - innerHeight; prog.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0);
    var cur = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle("is-cur", i === cur); });
    if (runner && DESK()) { var a = navLinks[cur]; if (a) { runner.style.opacity = 1; runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)"; } else runner.style.opacity = 0; }
  }
  var tk = 0; addEventListener("scroll", function () { if (!tk) { tk = requestAnimationFrame(function () { tk = 0; onScroll(); }); } }, { passive: true }); addEventListener("resize", onScroll); onScroll();
  $$("[data-prefill]").forEach(function (a) { a.addEventListener("click", function () { var s = $(".ct-form select"); if (s) s.value = a.getAttribute("data-prefill"); }); });

  /* ---------- HERO: спил ---------- */
  var stump = $(".stump"), tilt = $(".stump-tilt"), hr = $(".hr-rings"), NS = "http://www.w3.org/2000/svg";
  var RAD = [26, 44, 63, 80, 98, 117, 134, 150, 168, 186, 203, 219, 232];
  RAD.forEach(function (r) { var c = d.createElementNS(NS, "circle"); c.setAttribute("r", r); hr.appendChild(c); });
  var rings = $$("circle", hr), rText = $(".ring-text");
  if (stump && FINE && !REDUCED) {
    var tx = 0, ty = 0, cx = 0, cy = 0, tid = 0;
    function tl() { cx += (tx - cx) * .08; cy += (ty - cy) * .08; tilt.style.transform = "rotateX(" + (-cy * 9).toFixed(2) + "deg) rotateY(" + (cx * 9).toFixed(2) + "deg)"; tid = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(tl) : 0; }
    $(".hero").addEventListener("pointermove", function (e) {
      var r = stump.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      tx = Math.max(-1, Math.min(1, px)); ty = Math.max(-1, Math.min(1, py)); if (!tid) tid = requestAnimationFrame(tl);
      tilt.style.setProperty("--gx", (px + .5) * 100 + "%"); tilt.style.setProperty("--gy", (py + .5) * 100 + "%");
      var dist = Math.hypot(px, py) * 600; rings.forEach(function (c, i) { c.classList.toggle("lit", Math.abs(RAD[i] - dist) < 14); });
    });
    $(".hero").addEventListener("pointerleave", function () { tx = ty = 0; if (!tid) tid = requestAnimationFrame(tl); rings.forEach(function (c) { c.classList.remove("lit"); }); });
  }
  if (!REDUCED && rText) { var ra = 0; KIT.raf && KIT.raf(stump, function (t, dt) { ra = (ra + dt * .004) % 360; rText.setAttribute("transform", "rotate(" + ra.toFixed(2) + ")"); }, 30); }

  /* видео-фон: грузим после первого кадра, при reduced — только постер */
  var vid = $(".hero-vid");
  if (vid && !REDUCED) {
    setTimeout(function () { vid.src = vid.getAttribute("data-src"); vid.addEventListener("playing", function () { vid.classList.add("on"); }, { once: true }); var p = vid.play(); if (p && p.catch) p.catch(function () {}); }, 1200);
    d.addEventListener("kit:still", function () { if (KIT.still) vid.pause(); else vid.play().catch(function () {}); });
    KIT.onView && KIT.onView(vid, function (v) { if (!vid.src) return; if (v && !KIT.still) vid.play().catch(function () {}); else vid.pause(); });
  }

  /* опилки в луче света */
  var cv = $(".dust");
  if (cv && KIT.raf && !REDUCED) {
    var cx2 = cv.getContext("2d"), P = [], W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1);
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx2.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 46; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, v: .004 + Math.random() * .01, a: Math.random() * 6.28, o: .25 + Math.random() * .5 });
    KIT.raf(cv, function (t, dt) {
      cx2.clearRect(0, 0, W, H);
      P.forEach(function (p) { p.y -= p.v * dt / 400; p.a += dt / 1600; p.x += Math.sin(p.a) * .0004; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
        cx2.globalAlpha = p.o * (1 - Math.abs(p.x - .5)); cx2.fillStyle = "#F4CD8A"; cx2.beginPath(); cx2.arc(p.x * W, p.y * H, p.r, 0, 6.283); cx2.fill(); });
    }, 30);
  }

  /* оркестрованный вход */
  if (G && !REDUCED) {
    var seen = root.classList.contains("seen"), t0 = seen ? .1 : .85;
    var tlh = G.timeline({ delay: t0, defaults: { ease: "expo.out" } });
    tlh.from(".hero-bg", { scale: 1.12, duration: 2.4, ease: "power2.out" }, 0)
      .from(".stump-img", { clipPath: "circle(0% at 50% 50%)", scale: .8, rotate: -40, duration: 1.6 }, .1)
      .from(".hh .hl", { yPercent: 110, opacity: 0, duration: 1.2, stagger: .12 }, .45)
      .from(".ring-text", { opacity: 0, duration: 1.2 }, .9)
      .from(rings, { drawSVG: "0%", opacity: .85, duration: .9, stagger: .05, ease: "power2.inOut", onComplete: function () { G.set(rings, { clearProps: "opacity" }); } }, .6)
      .from(".hero-lead", { y: 24, opacity: 0, duration: 1 }, 1.1)
      .from(".hero-cta .btn", { y: 20, opacity: 0, duration: .9, stagger: .1 }, 1.25)
      .from(".ht", { x: function (i) { return i ? 30 : -30; }, opacity: 0, duration: 1, stagger: .1 }, 1.4)
      .from(".hdr", { opacity: 0, duration: 1 }, .3);
    /* после входа — тихая жизнь: спил «дышит» вместе с прокруткой */
    if (ST) G.to(".stump", { yPercent: 18, scale: .9, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    if (ST) G.to(".hero-bg", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* ---------- КОЛЬЦА: таймлайн ---------- */
  var EV = [
    [1969, "Решение о порте", "Строительство порт‑пункта Пластун определено решением ЦК КПСС и Совета Министров СССР — для поставок круглого леса в Японию."],
    [1971, "Лесоучасток «Советский»", "В посёлке Пластун создан лесозаготовительный участок «Советский» — с него начинается предприятие."],
    [1974, "Пластунский леспромхоз", "Лесоучасток преобразован в Пластунский леспромхоз; утверждена площадка будущего порт‑пункта."],
    [1978, "Тернейский леспромхоз", "Предприятие строится комплексно: вместе с заготовкой вводятся портовые сооружения для отгрузки на экспорт."],
    [1980, "Первый причал", "19 декабря введён причал портофлота — промежуточная мощность 300 тыс. м³ отгрузки древесины в год."],
    [1983, "Причал круглого леса № 1", "Ещё 200 тыс. м³ отгрузки древесины в год."],
    [1987, "Причал № 2 и лесокомбинат", "Причал круглого леса № 2 — плюс 500 тыс. м³ в год. Предприятие становится Тернейским лесокомбинатом."],
    [1990, "Причал щепы", "Введён причал технологической щепы — 300 тыс. м³ отгрузки в год."],
    [1992, "ОАО «Тернейлес»", "В октябре лесокомбинат преобразован в открытое акционерное общество «Тернейлес»."],
    [1996, "«СТС Текновуд»", "10 мая подписан договор о создании предприятия; первая продукция — 19 июня 1997 года."],
    [1999, "Пункт пропуска", "В августе в Пластуне открыт пункт пропуска грузов через государственную границу — по инициативе и за счёт компании."],
    [2000, "«ПТС Хардвуд»", "Совместное российско‑японское предприятие с Sumitomo Corporation и Seven Industries — для твёрдых пород: ясень, ильм, дуб."],
    [2004, "Сертификат FSC", "Эксперты SGS оценили лесоуправление; выдан сертификат на лесоуправление и цепочку поставок на 1 394 488 га."],
    [2014, "Ре‑сертификация", "Подтверждено ответственное лесоуправление на арендных территориях Приморья общей площадью 1 953 174 га."],
    [2026, "Сегодня", "На предприятиях «Тернейлеса» работает 3500 человек; порт отгружает круглый лес, щепу и клееные пиломатериалы."]
  ];
  var rs = $(".rings"), ry = $(".rd-years"), rf = $(".rd-fine"), card = $(".rings-card"), N = EV.length, curI = -1, rst = null;
  function wob(r, k, seed) { var s = "", n = 96; for (var i = 0; i <= n; i++) { var a = i / n * 6.2832, rr = r + Math.sin(a * 3 + seed) * k + Math.sin(a * 7 + seed * 2) * k * .45; s += (i ? "L" : "M") + (Math.cos(a) * rr).toFixed(1) + " " + (Math.sin(a) * rr).toFixed(1); } return s + "Z"; }
  function nb(s) { return s.replace(/(\d) (?=\d)/g, "$1 ").replace(/ (тыс\.|м³|га\b|года)/g, " $1").replace(/(^| )(в|и|с|на|к|о|а|по|за|—) /g, "$1$2 "); }
  function radius(y) { return 20 + (y - 1969) / (2026 - 1969) * 262; }
  for (var fr = 14; fr < 282; fr += 5 + Math.random() * 3) { var p = d.createElementNS(NS, "path"); p.setAttribute("d", wob(fr, 1.2 + fr / 120, fr)); rf.appendChild(p); }
  EV.forEach(function (e, i) {
    var g = d.createElementNS(NS, "g"); g.setAttribute("class", "yr"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", e[0] + " — " + e[1]);
    var r = radius(e[0]);
    var l = d.createElementNS(NS, "path"); l.setAttribute("class", "yr-line"); l.setAttribute("d", wob(r, 1.5 + r / 110, i * 1.7)); l.setAttribute("fill", "none");
    var h = d.createElementNS(NS, "circle"); h.setAttribute("class", "yr-hit"); h.setAttribute("r", r);
    var tx2 = d.createElementNS(NS, "text"); var ang = -0.9 + i * .37; tx2.setAttribute("x", (Math.cos(ang) * r).toFixed(1)); tx2.setAttribute("y", (Math.sin(ang) * r + 4).toFixed(1)); tx2.setAttribute("text-anchor", "middle"); tx2.textContent = e[0];
    l.classList.add("yr-line"); g.append(l, h, tx2); ry.appendChild(g);
    g.addEventListener("click", function () { go(i); }); g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(i); } });
    var li = d.createElement("li"); li.textContent = e[0] + " — " + e[1] + ". " + e[2]; $(".rings-list").appendChild(li);
  });
  $$(".rd-years .yr-line").forEach(function (p) { p.setAttribute("class", "yr-line"); });
  var yrs = $$(".rd-years .yr");
  function set(i) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === curI) return; curI = i; var e = EV[i];
    yrs.forEach(function (g, k) { g.classList.toggle("is-cur", k === i); g.classList.toggle("is-past", k < i); });
    $(".rc-n b", card).textContent = String(i + 1).padStart(2, "0"); $(".rc-n span", card).textContent = N;
    $(".rc-bar", card).style.setProperty("--p", (i / (N - 1)).toFixed(3));
    $(".rc-year", card).textContent = e[0]; $(".rc-t", card).textContent = e[1]; $(".rc-d", card).textContent = nb(e[2]);
    [".rc-year", ".rc-t", ".rc-d"].forEach(function (s) { var el = $(s, card); el.classList.remove("rc-anim"); void el.offsetWidth; el.classList.add("rc-anim"); });
  }
  function go(i) { i = Math.max(0, Math.min(N - 1, i)); if (rst && rst.isActive !== undefined && DESK() && !REDUCED) { to(rst.start + (i + .5) / N * (rst.end - rst.start)); } else set(i); }
  $$(".rc-btn").forEach(function (b) { b.addEventListener("click", function () { go(curI + +b.getAttribute("data-dir")); }); });
  rs.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(curI + (e.key === "ArrowRight" ? 1 : -1)); } });
  set(0);
  if (G && ST && !REDUCED) {
    var mm = G.matchMedia();
    mm.add("(min-width:901px)", function () {
      rst = ST.create({ trigger: rs, start: "top top", end: "+=" + N * 38 + "%", pin: ".rings-pin", scrub: true, onUpdate: function (s) { set(Math.floor(s.progress * N * .999)); } });
      G.from(".rd-fine path", { drawSVG: "0%", duration: 1.4, stagger: .02, ease: "power2.out", scrollTrigger: { trigger: rs, start: "top 70%" } });
      return function () { rst = null; };
    });
    mm.add("(max-width:900px)", function () { G.from(".rd-fine path", { drawSVG: "0%", duration: 1.2, stagger: .015, scrollTrigger: { trigger: ".rings-disc", start: "top 80%" } }); });
  }

  /* ---------- РАСПИЛ: прокрутка → прогресс сцены (рисует mill3d.js) ---------- */
  var mill = $(".mill"), steps = $$(".ms"), STEP = [.06, .24, .42, .62, .88], mst = null;
  window.MILL = { p: REDUCED ? .9 : 0 };
  function mSet(p) { window.MILL.p = p; var k = 0; STEP.forEach(function (s, i) { if (p >= s - .09) k = i; }); steps.forEach(function (li, i) { li.classList.toggle("is-on", i === k); }); d.dispatchEvent(new Event("mill:p")); }
  steps.forEach(function (li, i) { $("button", li).addEventListener("click", function () { if (mst) to(mst.start + STEP[i] * (mst.end - mst.start)); else if (G && !REDUCED) G.to(window.MILL, { p: STEP[i], duration: 1.2, ease: "power2.inOut", onUpdate: function () { mSet(window.MILL.p); } }); else mSet(STEP[i]); }); });
  if (REDUCED) mSet(.9);
  if (G && ST && !REDUCED) {
    G.matchMedia().add("(min-width:1001px)", function () { mst = ST.create({ trigger: mill, start: "top top", end: "+=360%", pin: ".mill-pin", scrub: .6, onUpdate: function (s) { mSet(s.progress); } }); return function () { mst = null; }; });
    G.matchMedia().add("(max-width:1000px)", function () { ST.create({ trigger: ".mill-stage", start: "top 85%", end: "bottom 15%", scrub: .6, onUpdate: function (s) { mSet(s.progress); } }); });
  }

  /* ---------- шпон: чурак разматывается в ленту ---------- */
  var roll = $(".peel-roll");
  if (roll) {
    var s2 = "", n = 0; for (var a = 0; a <= 6.2832 * 5; a += .12) { var rr = 70 - a * 1.75; s2 += (n++ ? "L" : "M") + (70 + Math.cos(a - 1.5708) * rr).toFixed(1) + " " + (85 + Math.sin(a - 1.5708) * rr).toFixed(1); }
    roll.setAttribute("d", s2);
    if (G && ST && !REDUCED) {
      var tlp = G.timeline({ scrollTrigger: { trigger: ".peel", start: "top 85%", end: "bottom 30%", scrub: true } });
      tlp.fromTo(".peel-roll", { drawSVG: "0% 100%" }, { drawSVG: "70% 100%", ease: "none" }, 0).fromTo(".peel-strip", { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", ease: "none" }, 0);
    }
  }

  /* ---------- вкладки продукции (бегунок по образцу 21st) ---------- */
  var tabs = $$(".tabs [role=tab]"), trun = $(".tab-runner");
  function tabSet(t, focus) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; $("#" + b.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus(); trun.style.width = t.offsetWidth + "px"; trun.style.height = t.offsetHeight + "px"; trun.style.transform = "translate(" + t.offsetLeft + "px," + t.offsetTop + "px)";
    if (G && !REDUCED) G.from("#" + t.getAttribute("aria-controls") + " .sp", { y: 18, opacity: 0, duration: .6, stagger: .06, ease: "power3.out" });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { tabSet(t); });
    t.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (k) { e.preventDefault(); tabSet(tabs[(i + k + tabs.length) % tabs.length], true); } });
  });
  if (tabs[0]) { requestAnimationFrame(function () { trun.style.transition = "none"; tabSet(tabs[0]); requestAnimationFrame(function () { trun.style.transition = ""; }); }); addEventListener("resize", function () { tabSet($(".tabs [aria-selected=true]")); }); }

  /* ---------- карточки: наклон и свет за курсором ---------- */
  if (FINE && !REDUCED) $$("[data-tilt]").forEach(function (c) {
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height; c.style.setProperty("--x", px * 100 + "%"); c.style.setProperty("--y", py * 100 + "%"); c.style.transform = "perspective(900px) rotateX(" + ((.5 - py) * 5).toFixed(2) + "deg) rotateY(" + ((px - .5) * 6).toFixed(2) + "deg)"; });
    c.addEventListener("pointerleave", function () { c.style.transform = ""; });
  });

  /* ---------- ПОРТ: кадр раскрывается, лесовоз подходит к причалу ---------- */
  if (G && ST && !REDUCED) {
    var ship = $(".q-ship");
    G.matchMedia().add("(min-width:901px)", function () {
      var tlq = G.timeline({ scrollTrigger: { trigger: ".port", start: "top top", end: "+=200%", pin: ".port-pin", scrub: .7 } });
      tlq.fromTo(".port-frame", { "--ci": "22%", "--cx": "30%", "--ps": 1.18 }, { "--ci": "0%", "--cx": "0%", "--ps": 1, ease: "power2.inOut", duration: 1 }, 0)
        .from(".port-txt > *", { y: 40, opacity: 0, stagger: .08, duration: .5 }, .35)
        .fromTo(ship, { opacity: 1 }, { motionPath: { path: "#shipRoute", align: "#shipRoute", alignOrigin: [.5, 1] }, duration: 1.1, ease: "power1.out" }, .25)
        .from(".berths li", { clipPath: "inset(100% 0% 0% 0%)", stagger: .1, duration: .4 }, .7)
        .from(".quay-sum, .port-btn", { clipPath: "inset(0% 100% 0% 0%)", duration: .4 }, 1.05);
    });
    G.matchMedia().add("(max-width:900px)", function () {
      G.fromTo(ship, { opacity: 1 }, { motionPath: { path: "#shipRoute", align: "#shipRoute", alignOrigin: [.5, 1] }, ease: "none", scrollTrigger: { trigger: ".quay", start: "top 95%", end: "top 40%", scrub: .6 } });
    });
  } else if (window.MotionPathPlugin && G) { G.set(".q-ship", { motionPath: { path: "#shipRoute", align: "#shipRoute", alignOrigin: [.5, 1], end: 1 } }); }
  else { var sh = $(".q-ship"); if (sh) sh.setAttribute("transform", "translate(560 92)"); }

  /* ---------- карта: точки ↔ список ---------- */
  var pts = $$(".wh-pt"), ads = $$(".ad"), ym = $(".ymap");
  function pick(k) { pts.forEach(function (p, i) { p.classList.toggle("is-on", i === k); }); ads.forEach(function (a, i) { a.classList.toggle("is-on", i === k); }); }
  pts.forEach(function (p, i) { p.addEventListener("click", function () { pick(i); }); p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); } }); });
  ads.forEach(function (a, i) { $("button", a).addEventListener("click", function () { pick(i); }); });
  $$(".ad-map").forEach(function (b) { b.addEventListener("click", function () { var ll = b.getAttribute("data-ll"); ym.hidden = false; ym.innerHTML = '<iframe title="Яндекс Карта" loading="lazy" src="https://yandex.ru/map-widget/v1/?ll=' + ll + "&z=13&pt=" + ll + ',pm2rdm"></iframe>'; }); });

  /* ---------- карта ЛВПЦ крупно ---------- */
  var dlg = $(".zoom-dlg"); if (dlg && dlg.showModal) { $(".fo-zoom").addEventListener("click", function () { dlg.showModal(); }); $(".zoom-x", dlg).addEventListener("click", function () { dlg.close(); }); dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); }

  /* заголовки секций по строкам из маски */
  if (G && window.SplitText && ST && !REDUCED) {
    $$(".rings-head .h2, .mill-head .h2").forEach(function (h) {
      var sp = new SplitText(h, { type: "lines", mask: "lines" });
      G.from(sp.lines, { yPercent: 110, duration: 1, stagger: .1, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 85%" } });
    });
  }
  if (ST) addEventListener("load", function () { ST.refresh(); });
})();
