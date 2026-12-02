/* АО «Дальгипротранс» — концепция. Hero-вход, курсор-точка с подписью, индекс проектов с фото, цикл работ, лента музея. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches, rmq = matchMedia("(prefers-reduced-motion: reduce)");
  var G = window.gsap, ST = window.ScrollTrigger;
  if (!G || !ST) root.classList.add("no-anim");
  if (G) G.registerPlugin(ST, window.SplitText, window.DrawSVGPlugin);
  var firstVisit = root.classList.contains("anim") && !root.classList.contains("seen");
  try { sessionStorage.setItem("dgt-seen", 1); } catch (e) {}

  /* ---------- прогресс чтения ---------- */
  var bar = $(".progress"), tick = false;
  function prog() { tick = false; var h = root.scrollHeight - innerHeight; bar.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(prog); } }, { passive: true }); prog();

  /* ---------- меню: бегунок под текущим разделом ---------- */
  var nav = $(".nav"), runner = $(".runner"), links = $$('.nav a[href^="#"]');
  function moveRunner(a) { if (!a || innerWidth <= 900) { runner.style.setProperty("--rw", "0px"); return; } runner.style.setProperty("--rx", a.offsetLeft + "px"); runner.style.setProperty("--rw", a.offsetWidth + "px"); }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]; links.forEach(function (l) { l.classList.toggle("on", l === a); }); moveRunner(a); });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(function (l) { var s = $(l.hash); if (s) io.observe(s); });
  addEventListener("resize", function () { moveRunner($(".nav a.on")); });

  /* ---------- кнопки: заливка из точки входа ---------- */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
  });

  /* ---------- курсор: точка + подпись, засыпает в покое ---------- */
  (function cursor() {
    if (!FINE || rmq.matches) return;
    var c = $(".cur"), lab = $(".cur-l"), x = -50, y = -50, tx = -50, ty = -50, id = 0, cur = "";
    function loop() { x += (tx - x) * .28; y += (ty - y) * .28; c.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    d.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest && e.target.closest("[data-cur]"), txt = t ? t.getAttribute("data-cur") : "";
      if (txt !== cur) { cur = txt; if (txt) lab.textContent = txt; c.classList.toggle("has", !!txt); }
      c.classList.toggle("dark", !!(e.target.closest && e.target.closest('[data-theme="night"]')));
      c.classList.toggle("off", !!(e.target.closest && e.target.closest("input,textarea,select")));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("off"); });
    d.addEventListener("pointerenter", function () { c.classList.remove("off"); });
  })();

  /* ---------- реестр направлений: мягкий свет за курсором ---------- */
  $$(".reg a").forEach(function (a) { a.addEventListener("pointermove", function (e) { var r = a.getBoundingClientRect(); a.style.setProperty("--sx", (e.clientX - r.left) + "px"); }); });

  /* ---------- ИНДЕКС ПРОЕКТОВ ---------- */
  (function index() {
    var list = $(".ix-l"), rows = $$(".ix-l li"), pv = $(".ix-pv"), A = $(".pv-a"), B = $(".pv-b"), py = $(".pv-y"), pw = $(".pv-w"), cnt = $(".ix-n b");
    var hl = d.createElement("i"); hl.className = "ix-hl"; hl.setAttribute("aria-hidden", "true"); list.appendChild(hl);
    var front = A, shown = null;
    function show(li) {
      if (!li || li === shown) return; shown = li;
      $$(".ix-l a.act").forEach(function (a) { a.classList.remove("act"); }); li.firstElementChild.classList.add("act");
      hl.style.setProperty("--hy", li.offsetTop + "px"); hl.style.setProperty("--hh", li.offsetHeight + "px");
      var back = front === A ? B : A, src = li.getAttribute("data-ph");
      py.textContent = $(".y", li).textContent + " · " + $(".k", li).textContent; pw.textContent = li.getAttribute("data-w");
      function swap() { back.classList.remove("lo"); front.classList.remove("on"); front.classList.add("lo"); back.classList.add("on"); front = back; }
      if (back.getAttribute("src") === src) { requestAnimationFrame(swap); return; }
      back.classList.remove("on"); back.onload = function () { back.onload = null; requestAnimationFrame(swap); }; back.src = src;
    }
    rows.forEach(function (li) {
      li.addEventListener("pointerenter", function () { list.classList.add("hov"); show(li); });
      li.firstElementChild.addEventListener("focus", function () { list.classList.add("hov"); show(li); });
    });
    list.addEventListener("pointerleave", function () { list.classList.remove("hov"); });
    /* стрелки вверх/вниз ходят по строкам */
    list.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      var vis = rows.filter(function (r) { return !r.hidden; }), i = vis.indexOf(d.activeElement.parentElement);
      var n = vis[Math.max(0, Math.min(vis.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]; if (n) { e.preventDefault(); n.firstElementChild.focus(); }
    });
    $$(".ix-f button").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-f"), n = 0;
        $$(".ix-f button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
        rows.forEach(function (li) { var on = f === "all" || li.getAttribute("data-c").split(" ").indexOf(f) > -1; li.hidden = !on; if (on) n++; });
        cnt.textContent = n; shown = null; list.classList.remove("hov");
        var first = rows.filter(function (r) { return !r.hidden; })[0]; show(first);
        if (G && !rmq.matches) G.fromTo(rows.filter(function (r) { return !r.hidden; }), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, stagger: .04, ease: "power2.out", clearProps: "all" });
        if (ST) ST.refresh();
      });
    });
    show(rows[0]); list.classList.remove("hov");
  })();

  /* ---------- МУЗЕЙ: лента лет ---------- */
  var museum = (function () {
    var sec = $(".mu"), vp = $(".mu-vp"), tr = $(".mu-tr"), items = $$(".mu-i"), svg = $(".mu-ln"), l1 = $(".mu-ln .l1"), dot = $(".mu-dot"), yr = $(".mu-yr"), prev = $('.mu-b[data-d="-1"]'), next = $('.mu-b[data-d="1"]');
    var cur = -1, st = null;
    function setActive(i) {
      i = Math.max(0, Math.min(items.length - 1, i)); if (i === cur) return; cur = i;
      items.forEach(function (it, k) { it.classList.toggle("on", k === i); });
      yr.textContent = $(".mu-y", items[i]).textContent; prev.disabled = i === 0; next.disabled = i === items.length - 1;
    }
    function lefts() { return items.map(function (it) { return it.offsetLeft; }); }
    function sizeLine() { svg.setAttribute("width", tr.scrollWidth); $$("line", svg).forEach(function (l) { l.setAttribute("x2", tr.scrollWidth); }); }
    /* свободный режим: свайп/scroll-snap (телефон и reduced motion) */
    function free() {
      vp.classList.add("free"); sizeLine();
      var t = false; vp.addEventListener("scroll", function () { if (t) return; t = true; requestAnimationFrame(function () { t = false; var L = lefts(), x = vp.scrollLeft + parseFloat(getComputedStyle(tr).paddingLeft) + 40, i = 0; L.forEach(function (l, k) { if (l <= x) i = k; }); setActive(i); }); }, { passive: true });
      setActive(0);
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      if (st) { var L = lefts(), p = (L[i] - L[0]) / (L[L.length - 1] - L[0]), y = st.start + p * (st.end - st.start) + 2; if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: rmq.matches ? "auto" : "smooth" }); setActive(i); }
      else { vp.scrollTo({ left: items[i].offsetLeft - parseFloat(getComputedStyle(tr).paddingLeft), behavior: rmq.matches ? "auto" : "smooth" }); setActive(i); }
    }
    prev.addEventListener("click", function () { go(cur - 1); }); next.addEventListener("click", function () { go(cur + 1); });
    vp.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });
    /* pin + scrub (механика 21st «horizontal product timeline»): дорожка едет вбок, линия прорисовывается, точка идёт по датам */
    function pinned() {
      vp.classList.remove("free"); vp.scrollLeft = 0; sizeLine();
      var L = lefts(), shift = function () { return Math.max(0, tr.scrollWidth - vp.clientWidth); };
      G.set(l1, { drawSVG: "0%" });
      var tl = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: sec, start: "top top", end: function () { return "+=" + shift() * 1.15; }, pin: ".mu-pin", scrub: .6, invalidateOnRefresh: true,
        onUpdate: function (s) { var p = s.progress, x = L[0] + p * (L[L.length - 1] - L[0]), i = 0; L.forEach(function (l, k) { if (l <= x + 4) i = k; }); setActive(i); } } });
      tl.to(tr, { x: function () { return -shift(); } }, 0)
        .to(l1, { drawSVG: function () { return "0% " + ((L[L.length - 1] + 8) / tr.scrollWidth * 100).toFixed(2) + "%"; } }, 0)
        .fromTo(dot, { x: L[0] }, { x: L[L.length - 1] }, 0);
      st = tl.scrollTrigger; setActive(0);
      return function () { st = null; G.set([tr, dot], { clearProps: "transform" }); G.set(l1, { clearProps: "all" }); };
    }
    return { free: free, pinned: pinned };
  })();

  /* ---------- «Далее: …» ---------- */
  (function nextup() {
    var box = $(".nextup"), lab = $(".nextup b"), secs = links.map(function (l) { return [$(l.hash), l.textContent]; }).filter(function (x) { return x[0]; });
    var t = false;
    function upd() { t = false; var y = innerHeight * .5, i = -1; secs.forEach(function (s, k) { if (s[0].getBoundingClientRect().top <= y) i = k; });
      var n = secs[i + 1], b = $(".bd").getBoundingClientRect(), p = $("#projects").getBoundingClientRect(), inScene = (b.top <= 1 && b.bottom >= innerHeight - 1) || (p.top < innerHeight && p.bottom > 0); if (n) lab.textContent = n[1]; box.classList.toggle("on", !!n && !inScene && scrollY > innerHeight * .6); }
    addEventListener("scroll", function () { if (!t) { t = true; requestAnimationFrame(upd); } }, { passive: true });
  })();

  /* ---------- СЦЕНА: объект «строится» от изысканий к мосту ---------- */
  var scene = (function () {
    var sec = $(".bd"), steps = $$(".bd-st li"), rail = $(".bd-rail"), cur = -1, st = null;
    function setStep(i) { if (i === cur) return; cur = i; steps.forEach(function (s, k) { s.classList.toggle("on", k === i); }); }
    steps.forEach(function (li, i) {
      $("button", li).addEventListener("click", function () {
        if (st) { var y = st.start + (i + .55) / steps.length * (st.end - st.start); if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: "smooth" }); }
        else setStep(i);
      });
    });
    function stat() { sec.classList.add("static"); setStep(-1); steps.forEach(function (s) { s.classList.add("on"); }); }
    function pinned() {
      sec.classList.remove("static"); steps.forEach(function (s) { s.classList.remove("on"); }); cur = -1; setStep(0);
      var ax = $("#bdAx");
      G.set(".bd-l1 path, .bd-ax, .bd-pr path, .bd-l3 path", { drawSVG: "0%" });
      G.set(".bd-pt, .bd-l3 text, .bd-l4, .bd-dot, .bd-glow", { opacity: 0 });
      G.set(".bd-c", { opacity: 0 });
      var tl = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: sec, start: "top top", end: "+=420%", pin: ".bd-pin", scrub: .8, invalidateOnRefresh: true,
        onUpdate: function (s) { rail.style.setProperty("--bp", s.progress.toFixed(3)); setStep(Math.min(steps.length - 1, Math.floor(s.progress * steps.length * .999))); } } });
      /* 1 изыскания: рельеф и точки съёмки */
      tl.fromTo(".bd-g", { scale: 1.12, transformOrigin: "50% 50%" }, { scale: 1, duration: 5 }, 0)
        .to(".bd-l1 path", { drawSVG: "100%", duration: 1.6, stagger: .12 }, .2)
        .to(".bd-pt", { opacity: 1, duration: .6 }, 1.3)
      /* 2 трасса: ось ложится на мост, свет идёт по оси */
        .to(".bd-dot, .bd-glow", { opacity: 1, duration: .2 }, 2)
        .to(".bd-ax", { drawSVG: "100%", duration: 1.8 }, 2)
        .to(".bd-dot, .bd-glow", { motionPath: { path: ax, align: ax, alignOrigin: [.5, .5] }, duration: 1.8 }, 2)
        .to(".bd-pr path", { drawSVG: "100%", duration: .5, stagger: .14 }, 2.3)
        .to(".bd-l1 path", { opacity: .35, duration: .8 }, 3)
      /* 3 проект: разделы документации */
        .to(".bd-l3 path", { drawSVG: "100%", duration: .7, stagger: .25 }, 4)
        .to(".bd-l3 text", { opacity: 1, duration: .3, stagger: .1 }, 4.1)
      /* 4 экспертиза */
        .fromTo(".bd-l4", { opacity: 0, scale: 1.25, rotation: -4, svgOrigin: "275 425" }, { opacity: 1, scale: 1, rotation: 0, duration: .8, ease: "back.out(1.6)" }, 6.1)
      /* 5 объект: мост в цвете, слои уходят */
        .to(".bd-c", { opacity: 1, duration: 1.2 }, 8)
        .to(".bd-l1, .bd-pt, .bd-l3, .bd-l4", { opacity: 0, duration: .8 }, 8.2)
        .to(".bd-glow", { opacity: 0, duration: .8 }, 8.6)
        .to(".bd-ax, .bd-pr", { opacity: .3, duration: .8 }, 8.6)
        .to({}, { duration: .9 });
      st = tl.scrollTrigger;
      return function () { st = null; G.set(".bd-l1, .bd-l1 path, .bd-ax, .bd-pr path, .bd-l3 path, .bd-pt, .bd-l3, .bd-l3 text, .bd-l4, .bd-dot, .bd-glow, .bd-c, .bd-g", { clearProps: "all" }); };
    }
    return { stat: stat, pinned: pinned };
  })();

  /* ---------- hero: оркестрованный вход ≤ 3,5 с, затем тихая жизнь ---------- */
  var HV = [".hero h1", ".hero .lead", ".hero .cta", ".hero .kick", ".stamp", ".trust li"];
  function hero() {
    var sp = new SplitText("#h1", { type: "lines", mask: "lines", linesClass: "ln" });
    var t0 = firstVisit ? 1.15 : .1;
    var tl = G.timeline({ delay: t0, defaults: { ease: "expo.out" } });
    G.set(HV, { visibility: "visible" });
    tl.fromTo(".hero .hp-mask", { clipPath: "inset(16% 22% 16% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.7, ease: "expo.inOut" }, 0)
      .fromTo(".hero .hp-mask img", { scale: 1.35 }, { scale: 1.08, duration: 2.6 }, 0)
      .fromTo(".hero-tone", { opacity: .4 }, { opacity: 1, duration: 1.4 }, .4)
      .fromTo(".hero .kick", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1 }, .7)
      .from(sp.lines, { yPercent: 110, duration: 1.3, stagger: .11 }, .8)
      .fromTo(".hero .lead", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 1.45)
      .fromTo(".hero .cta", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 1.6)
      .fromTo(".hero .trust li", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .9, stagger: .1 }, 1.8)
      .fromTo(".st-lines path", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, ease: "power2.inOut" }, 1.9)
      .fromTo(".stamp>span", { opacity: 0 }, { opacity: 1, duration: .5, stagger: .05, ease: "power1.out" }, 2.3);
    /* тихая жизнь: медленный дрейф, фото за мышью, уход на прокрутке */
    var img = $(".hero .hp-mask img"), drift = G.to(img, { xPercent: -1.5, duration: 26, ease: "sine.inOut", yoyo: true, repeat: -1, delay: t0 + 2.6 });
    var par = G.to(".hero-bg", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    var fade = G.to(".hero-in", { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });
    var onMove = null;
    if (FINE) {
      var qx = G.quickTo(img, "x", { duration: 1.4, ease: "power3" }), qy = G.quickTo(img, "y", { duration: 1.4, ease: "power3" });
      onMove = function (e) { if (scrollY > innerHeight) return; qx((e.clientX / innerWidth - .5) * -24); qy((e.clientY / innerHeight - .5) * -14); };
      addEventListener("pointermove", onMove, { passive: true });
    }
    return function () { drift.kill(); par.kill(); fade.kill(); if (onMove) removeEventListener("pointermove", onMove); sp.revert(); G.set([".hero .hp-mask", img, ".hero-bg", ".hero-in"], { clearProps: "all" }); };
  }

  function photos() {
    G.to(".band-in img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true } });
    G.fromTo(".band-in", { clipPath: "inset(10% 8% 10% 8%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".band", start: "top bottom", end: "top 25%", scrub: true } });
  }

  /* ---------- карта: настоящая только по клику, до клика — схема ---------- */
  (function loc() {
    var box = $(".loc"), btn = $(".loc-show"); if (!box || !btn) return;
    btn.addEventListener("click", function () {
      var lat = box.getAttribute("data-lat"), lon = box.getAttribute("data-lon"), map = $(".loc-map", box);
      if ($("iframe", map)) return;
      var f = d.createElement("iframe");
      f.src = "https://yandex.ru/map-widget/v1/?ll=" + lon + "," + lat + "&z=16&pt=" + lon + "," + lat + ",pm2rdm";
      f.title = "Яндекс Карта: Хабаровск, ул. Шеронова, 56"; f.loading = "lazy"; f.setAttribute("allowfullscreen", "");
      map.appendChild(f); btn.disabled = true; $(".roll", btn).textContent = "Карта открыта"; $(".roll", btn).setAttribute("data-t", "Карта открыта");
    });
  })();

  if (G && ST) {
    if (window.MotionPathPlugin) G.registerPlugin(MotionPathPlugin);
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () { var off = hero(); photos(); return off; });
    mm.add("(prefers-reduced-motion: reduce)", function () { G.set(HV, { visibility: "visible", opacity: 1 }); });
    mm.add("(min-width:901px) and (prefers-reduced-motion: no-preference)", function () { var a = scene.pinned(), b = museum.pinned(); return function () { a(); b(); }; });
    mm.add("(max-width:900px), (prefers-reduced-motion: reduce)", function () { scene.stat(); museum.free(); });
    addEventListener("load", function () { ST.refresh(); dispatchEvent(new Event("scroll")); });
  } else { scene.stat(); museum.free(); }
})();
