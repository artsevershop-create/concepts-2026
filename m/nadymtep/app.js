/* Надымское ТЭП — сцена «металл под защитой», hero «покрасочные проходы», курсор-валик, галерея, сравнение.
   Механика 21st.dev, перенесённая в vanilla: Image Compare (aadixc0de) → .cmp; Text Roll (Mazyar kawa) → .roll в кнопках;
   Image Gallery (my) — фильтр-чипы и лайтбокс «вырастает из плитки» → .tabs/.grid/.lb */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap; if (G) G.registerPlugin(ScrollTrigger, DrawSVGPlugin, MotionPathPlugin, SplitText);

  /* шторка: ≤ 0,9 с, только при первом заходе в сессии */
  (function () {
    var first = true; try { first = !sessionStorage.getItem("ntep"); sessionStorage.setItem("ntep", 1); } catch (e) {}
    if (!first || mqR.matches) return;
    var c = d.createElement("div"); c.className = "curtain"; c.setAttribute("aria-hidden", "true"); c.innerHTML = '<img src="img/logo.png" alt="">';
    d.body.appendChild(c); setTimeout(function () { c.classList.add("off"); }, 450); setTimeout(function () { c.remove(); }, 1200);
  })();

  /* кнопки: перекат букв (Text Roll: две строки, задержка от центра) + заливка из точки входа */
  $$(".btn").forEach(function (b) {
    var t = $(".t", b); if (t && !t.dataset.r) {
      t.dataset.r = 1; var s = t.textContent, n = s.length, row = function () { var r = d.createElement("span"); s.split("").forEach(function (ch, i) { var e = d.createElement("i"); e.textContent = ch; e.style.setProperty("--d", Math.round(Math.abs(i - (n - 1) / 2) * 22)); r.appendChild(e); }); return r; };
      var roll = d.createElement("span"); roll.className = "roll"; roll.setAttribute("aria-hidden", "true"); roll.append(row(), row());
      b.setAttribute("aria-label", b.getAttribute("aria-label") || s); t.replaceWith(roll);
    }
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--fx", e.clientX - r.left + "px"); b.style.setProperty("--fy", e.clientY - r.top + "px"); });
    b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--fx", e.clientX - r.left + "px"); b.style.setProperty("--fy", e.clientY - r.top + "px"); });
  });

  /* курсор: точка + «валик» с инерцией, засыпает в покое */
  if (FINE) (function () {
    var c = d.createElement("div"); c.className = "cur"; c.setAttribute("aria-hidden", "true"); c.innerHTML = '<i class="cur__dot"></i><i class="cur__roll"><b></b></i>'; d.body.appendChild(c); root.classList.add("has-cur");
    var dot = c.firstChild, ring = c.lastChild, lab = ring.firstChild, mx = -99, my = -99, rx = -99, ry = -99, id = 0;
    function loop() { var k = mqR.matches ? 1 : .2; rx += (mx - rx) * k; ry += (my - ry) * k; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; id = Math.abs(mx - rx) + Math.abs(my - ry) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; c.style.opacity = 1; mx = e.clientX; my = e.clientY; dot.style.transform = "translate(" + mx + "px," + my + "px)"; if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var el = e.target.closest("[data-cur],a,button,[role=slider]"); c.className = "cur";
      if (!el || el.closest(".lb")) return;
      var k = el.getAttribute("data-cur"); if (el.closest('[data-cur="cmp"]')) k = "cmp";
      c.classList.add(k === "photo" ? "is-photo" : k === "cmp" ? "is-cmp" : "is-link");
      lab.textContent = (el.closest('[data-cur="cmp"]') || el).getAttribute("data-cur-label") || (el.matches(".gi") ? "Открыть" : el.hash ? "Перейти" : "Открыть");
    });
    d.documentElement.addEventListener("pointerleave", function () { c.style.opacity = 0; });
  })();

  /* прогресс чтения */
  (function () { var bar = $(".progress i"), t = 0; function u() { t = 0; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; } addEventListener("scroll", function () { if (!t) t = requestAnimationFrame(u); }, { passive: true }); u(); })();

  /* меню: бегунок под текущим разделом */
  (function () {
    var nav = $(".nav"), bar = $(".nav__bar"), links = $$('.nav a[href^="#"]:not(.nav__tel)'), cur = null;
    function place(a) { if (!a) { bar.style.opacity = 0; return; } bar.style.opacity = 1; bar.style.width = a.offsetWidth - 24 + "px"; bar.style.transform = "translateX(" + (a.offsetLeft + 12) + "px)"; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cur = links.filter(function (a) { return a.hash === "#" + e.target.id; })[0] || null; links.forEach(function (a) { a.toggleAttribute("aria-current", a === cur); }); place(cur); } }); }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = $(a.hash); if (s) io.observe(s); }); io.observe($("#top"));
    addEventListener("resize", function () { place(cur); });
  })();

  /* hero: смена кадра по направлению (кнопки) */
  var heroImgs = $$(".hero__ph img"), chips = $$(".hero__chips button");
  chips.forEach(function (b) { b.addEventListener("click", function () { var i = +b.dataset.i; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); heroImgs.forEach(function (im, j) { if (j === i) im.loading = "eager"; im.classList.toggle("on", j === i); }); }); });

  /* направления: подсветка за курсором + «примеры» открывают вкладку галереи */
  $$(".row").forEach(function (r) { r.addEventListener("pointermove", function (e) { var b = r.getBoundingClientRect(); r.style.setProperty("--x", e.clientX - b.left + "px"); r.style.setProperty("--y", e.clientY - b.top + "px"); }); });

  /* галерея: данные — фото с действующего сайта, разделы «Примеры работ» */
  var PH = {
    d: [["d1", 1280, 577, "Отсыпка насыпи вдоль дороги из плит"], ["d2", 576, 1280, "Подготовка основания у ограждения моста"], ["d3", 1280, 589, "Ремонт покрытия на мосту: щебёночное основание"], ["d5", 1280, 589, "Щебень на ремонтируемом участке мостового полотна"], ["d7", 1280, 589, "Уплотнение основания виброплитой"], ["d8", 1280, 589, "Подготовка участка мостового полотна к бетонированию"], ["d10", 1280, 562, "Ограничительная рама габарита на дороге"], ["d12", 1280, 562, "Ремонт плитной дороги"]],
    z: [["z1", 1280, 720, "Металлоконструкция до обработки"], ["z2", 1280, 720, "Опорный узел до обработки"], ["z3", 1280, 720, "Узел после нанесения грунта"], ["z4", 1280, 720, "Опорные балки после грунтования"], ["z5", 720, 1280, "Узел крепления после грунтования"], ["z6", 1280, 720, "Состояние конструкций до работ"], ["z8", 1280, 720, "Узел крепления после окраски"], ["z9", 720, 1280, "Металлоконструкции здания после обработки"]],
    o: [["o12", 1280, 720, "Строительство многоэтажного дома"], ["o1", 1152, 864, "Потолок с кондиционером и вентиляцией"], ["o5", 1280, 960, "Кабинет после отделки"], ["o6", 960, 1280, "Офис после отделки"], ["o9", 1280, 960, "Класс после ремонта"], ["o14", 1280, 721, "Бассейн после отделки"], ["o16", 1280, 721, "Детская игровая комната"], ["o19", 1280, 721, "Светлый зал после отделки"]],
    b: [["b1", 1280, 562, "Монтаж с автокраном на площадке"], ["b7", 1280, 562, "Въезд со шлагбаумом и плитным покрытием"], ["b8", 1280, 562, "Работы экскаватором у трубопроводной эстакады"], ["b9", 1280, 562, "Экскаватор на площадке у эстакады"], ["b16", 1280, 960, "Ограничительная рама на дороге"], ["b18", 576, 1280, "Автокран у эстакады"], ["b19", 1280, 576, "Монтаж рамы габарита на весенней площадке"], ["b3", 562, 1280, "Армирование основания"]]
  };
  var grid = $("#grid"), tabs = $$(".tabs [role=tab]"), ind = $(".tabs__ind"), curF = "d", list = [];
  function placeInd() { var a = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0]; if (!a) return; ind.style.width = a.offsetWidth + "px"; ind.style.height = a.offsetHeight + "px"; ind.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)"; }
  function render(f, anim) {
    curF = f; list = PH[f]; grid.textContent = "";
    list.forEach(function (p, k) {
      var b = d.createElement("button"); b.type = "button"; b.className = "gi" + (p[1] / p[2] > 1.9 ? " wide" : p[2] > p[1] ? " tall" : "") + (anim ? " enter" : ""); b.style.setProperty("--k", k); b.dataset.k = k; b.setAttribute("data-cur", "photo"); b.setAttribute("data-cur-label", "Открыть");
      b.setAttribute("aria-label", "Открыть фото: " + p[3]);
      var im = new Image(p[1], p[2]); im.src = "img/g-" + p[0] + ".webp"; im.alt = ""; im.loading = "lazy"; im.decoding = "async"; b.appendChild(im); grid.appendChild(b);
    });
    tabs.forEach(function (t) { t.setAttribute("aria-selected", t.dataset.f === f); t.tabIndex = t.dataset.f === f ? 0 : -1; }); placeInd();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { if (t.dataset.f !== curF) render(t.dataset.f, !mqR.matches); });
    t.addEventListener("keydown", function (e) { var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1; if (j < 0 && e.key !== "ArrowLeft") return; j = (j + tabs.length) % tabs.length; e.preventDefault(); tabs[j].focus(); tabs[j].click(); });
  });
  render("d", false); addEventListener("resize", placeInd); d.fonts && d.fonts.ready.then(placeInd);
  $$("[data-show]").forEach(function (b) { b.addEventListener("click", function () { render(b.dataset.show, !mqR.matches); var s = $("#primery"); if (K.lenis) K.lenis.scrollTo(s, { offset: -70 }); else s.scrollIntoView({ behavior: mqR.matches ? "auto" : "smooth" }); }); });

  /* лайтбокс: растёт из плитки (FLIP), стрелки, свайп, Esc; фокус держит <dialog> */
  var lb = $(".lb"), lbImg = $(".lb__fig img"), lbCap = $(".lb__cap"), at = 0, opener = null;
  function show(k, from) {
    at = (k + list.length) % list.length; var p = list[at]; lbImg.src = "img/g-" + p[0] + ".webp"; lbImg.alt = p[3]; lbCap.textContent = p[3] + " · " + (at + 1) + " из " + list.length;
    if (from && !mqR.matches && lbImg.animate) {
      var go = function () { var a = from.getBoundingClientRect(), b = lbImg.getBoundingClientRect(); if (!b.width) return; lbImg.animate([{ transform: "translate(" + (a.left - b.left) + "px," + (a.top - b.top) + "px) scale(" + a.width / b.width + "," + a.height / b.height + ")", opacity: .6 }, { transform: "none", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" }); };
      lbImg.complete ? go() : lbImg.addEventListener("load", go, { once: true });
    }
  }
  grid.addEventListener("click", function (e) { var b = e.target.closest(".gi"); if (!b) return; opener = b; lb.showModal(); if (K.lenis) K.lenis.stop(); show(+b.dataset.k, b); });
  lb.addEventListener("close", function () { if (K.lenis) K.lenis.start(); if (opener) opener.focus(); });
  $(".lb__x").onclick = function () { lb.close(); }; $(".lb__prev").onclick = function () { show(at - 1); }; $(".lb__next").onclick = function () { show(at + 1); };
  lb.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") show(at + 1); if (e.key === "ArrowLeft") show(at - 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  (function () { var x0 = null; lb.addEventListener("pointerdown", function (e) { x0 = e.clientX; }); lb.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); }); })();

  /* сравнение (порт Image Compare): клик — плавный переход, перетаскивание, касание с порогом, клавиши */
  (function () {
    var el = $(".cmp"), grip = $(".cmp__grip"), pos = 50, g = null; if (!el) return;
    function set(v) { pos = Math.max(0, Math.min(100, v)); el.style.setProperty("--p", pos.toFixed(2)); grip.setAttribute("aria-valuenow", Math.round(pos)); grip.setAttribute("aria-valuetext", Math.round(pos) + " %"); }
    function at(e) { var r = el.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; }
    function glide() { el.classList.add("glide"); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove("glide"); }, 460); }
    el.addEventListener("pointerdown", function (e) { if (e.button !== 0) return; var touch = e.pointerType !== "mouse"; g = { id: e.pointerId, x: e.clientX, drag: !touch, touch: touch }; el.setPointerCapture(e.pointerId); if (!touch) { e.preventDefault(); grip.focus({ preventScroll: true }); if (!e.target.closest(".cmp__grip")) { glide(); set(at(e)); } } });
    el.addEventListener("pointermove", function (e) { if (!g || g.id !== e.pointerId) return; if (!g.drag) { if (Math.abs(e.clientX - g.x) < 6) return; g.drag = true; } el.classList.remove("glide"); set(at(e)); });
    function end(e, cancel) { if (!g || g.id !== e.pointerId) return; var t = g; g = null; if (!cancel && t.touch && !t.drag) { glide(); set(at(e)); } }
    el.addEventListener("pointerup", function (e) { end(e, false); }); el.addEventListener("pointercancel", function (e) { end(e, true); });
    grip.addEventListener("keydown", function (e) { var m = { ArrowRight: 2, ArrowUp: 2, ArrowLeft: -2, ArrowDown: -2, PageUp: 10, PageDown: -10 }, v = null; if (e.key in m) v = pos + m[e.key]; else if (e.key === "Home") v = 0; else if (e.key === "End") v = 100; if (v === null) return; e.preventDefault(); glide(); set(v); });
  })();

  /* демо-форма: состояние «отправляем» перед показом результата kit */
  $$("form[data-demo-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) { if (f.dataset.go) return; e.preventDefault(); e.stopImmediatePropagation(); var b = $("button[type=submit]", f); b.classList.add("busy"); setTimeout(function () { f.dataset.go = 1; b.classList.remove("busy"); f.requestSubmit(); }, 700); }, true);
  });

  /* сцена «металл»: шаги вручную (кнопки/стрелки) — работают всегда */
  var steps = $$(".steps [role=tab]"), cap = $(".metal__cap"), CAP = ["Было", "Защитный слой", "Покрытие"], step = 0, scrubST = null, staticSet = null;
  function markStep(i) { if (i === step && cap.dataset.s) return; step = i; cap.dataset.s = 1; steps.forEach(function (b, j) { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; }); $(".num", cap).textContent = "0" + (i + 1); $(".cap-t", cap).textContent = CAP[i]; }
  steps.forEach(function (b, i) {
    b.addEventListener("click", function () {
      if (scrubST) { var y = scrubST.start + (scrubST.end - scrubST.start) * [0.02, 0.5, 0.97][i]; if (K.lenis) K.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: mqR.matches ? "auto" : "smooth" }); }
      else if (staticSet) staticSet(i);
      markStep(i);
    });
    b.addEventListener("keydown", function (e) { var j = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : null; if (j === null || j < 0 || j > 2) return; e.preventDefault(); steps[j].focus(); steps[j].click(); });
  });
  markStep(0);

  if (!G) return;

  /* hero: вход ≤ 3,5 с — проходы покрытия открывают фото → заголовок по строкам → лид → кнопки → цифры */
  var mm = G.matchMedia();
  mm.add({ motion: "(prefers-reduced-motion: no-preference)", big: "(min-width: 901px)" }, function (ctx) {
    var c = ctx.conditions;
    if (!c.motion) { G.set(".hero__pass i", { scaleX: 0 }); return; }
    var st = new SplitText(".hero__h", { type: "lines", linesClass: "ln" }), lines = st.lines.map(function (l) { var s = d.createElement("span"); s.innerHTML = l.innerHTML; l.innerHTML = ""; l.appendChild(s); return s; });
    var seen = false; try { seen = !!sessionStorage.getItem("ntep-seen"); sessionStorage.setItem("ntep-seen", 1); } catch (e) {}
    var tl = G.timeline({ delay: seen ? .1 : .55, defaults: { ease: "expo.out" } });
    tl.from(".hero__ph", { scale: 1.12, duration: 2.4, ease: "power3.out" }, 0)
      .to(".hero__pass i", { scaleX: 0, duration: .85, ease: "power3.inOut", stagger: .17 }, 0)
      .from(".hero__logo", { y: 20, opacity: 0, duration: .8 }, .1)
      .from(".hero__tag", { y: 14, opacity: 0, duration: .7 }, .25)
      .from(lines, { yPercent: 110, duration: 1.1, stagger: .1 }, .35)
      .from(".hero__lead", { y: 18, opacity: 0, duration: .9 }, .8)
      .from(".hero__cta > *", { y: 16, opacity: 0, duration: .8, stagger: .08 }, 1.0)
      .from(".hero__trust li", { y: 16, opacity: 0, duration: .8, stagger: .08 }, 1.15)
      .from(".hero__chips button", { y: 14, opacity: 0, duration: .7, stagger: .06 }, 1.3);
    /* тихая жизнь: медленный дрейф + параллакс по мыши + уход фото на скролле */
    G.to(".hero__ph", { x: -10, y: -6, duration: 30, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.6 });
    G.to(".hero__media", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    var media = $(".hero__media"), qx, qy;
    if (FINE) { qx = G.quickTo(".hero__ph img", "x", { duration: 1.2, ease: "power3" }); qy = G.quickTo(".hero__ph img", "y", { duration: 1.2, ease: "power3" });
      var mv = function (e) { var r = media.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - .5) * -16); qy(((e.clientY - r.top) / r.height - .5) * -10); };
      media.addEventListener("pointermove", mv); }
    return function () { st.revert(); if (mv) media.removeEventListener("pointermove", mv); };
  });

  /* сигнатурная сцена: scrub, проходы покрытия рисуются DrawSVG по маске, «форсунка» идёт по пути MotionPath */
  mm.add({ pin: "(min-width: 901px) and (prefers-reduced-motion: no-preference)", rm: "(prefers-reduced-motion: reduce)" }, function (ctx) {
    var c = ctx.conditions;
    if (c.pin) {
      G.set(["#p1", "#p2"], { drawSVG: "0%" }); G.set("#nz", { opacity: 0 });
      var tl = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".metal__pin", start: "top top", end: "+=260%", pin: true, scrub: .6, anticipatePin: 1,
        onUpdate: function (s) { markStep(s.progress < .33 ? 0 : s.progress < .7 ? 1 : 2); } } });
      tl.to({}, { duration: .08 })
        .set("#nz", { opacity: 1 })
        .to("#p1", { drawSVG: "100%", duration: .3 }, .08)
        .to("#nz", { motionPath: { path: "#p1", align: "#p1", alignOrigin: [.5, .5] }, duration: .3 }, .08)
        .to("#nz", { opacity: 0, duration: .03 }, .38)
        .to({}, { duration: .14 }, .41)
        .set("#nz", { opacity: 1 }, .55)
        .to("#p2", { drawSVG: "100%", duration: .3 }, .55)
        .to("#nz", { motionPath: { path: "#p2", align: "#p2", alignOrigin: [.5, .5] }, duration: .3 }, .55)
        .to("#nz", { opacity: 0, duration: .03 }, .85)
        .to({}, { duration: .12 }, .88);
      scrubST = tl.scrollTrigger;
      return function () { scrubST = null; };
    }
    /* телефон и reduced: без пина, шаг включается касанием/клавишей */
    G.set("#nz", { opacity: 0 });
    staticSet = function (i) { var dur = c.rm ? 0 : .9; G.to("#p1", { drawSVG: i >= 1 ? "100%" : "0%", duration: dur, ease: "power2.inOut" }); G.to("#p2", { drawSVG: i >= 2 ? "100%" : "0%", duration: dur, ease: "power2.inOut", delay: i >= 2 && !c.rm ? .2 : 0 }); };
    staticSet(step);
    return function () { staticSet = null; };
  });

  /* таймлайн истории: линия рисуется по прокрутке; фото направлений раскрываются */
  mm.add("(prefers-reduced-motion: no-preference)", function () {
    G.from(".tl__line path", { drawSVG: "0%", ease: "none", scrollTrigger: { trigger: ".tl", start: "top 75%", end: "bottom 60%", scrub: true } });
    $$(".row__ph").forEach(function (f) { G.fromTo(f, { clipPath: "inset(18% 0 18% 0)" }, { clipPath: "inset(0% 0 0% 0)", ease: "none", scrollTrigger: { trigger: f, start: "top 95%", end: "top 45%", scrub: true } }); G.fromTo($("img", f), { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } }); });
    G.from(".metal__stage", { scale: .92, borderRadius: 30, ease: "none", scrollTrigger: { trigger: ".metal", start: "top 90%", end: "top 20%", scrub: true } });
  });

  /* живое переключение reduced motion: ScrollTrigger пересчитывается matchMedia, остальное — перезагрузкой состояния */
  mqR.addEventListener && mqR.addEventListener("change", function () { ScrollTrigger.refresh(); });
})();
