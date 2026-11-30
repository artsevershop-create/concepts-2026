/* Ксеньевский прииск: hero «на драге включается свет» с живым отражением, сцена «Россыпь через эпохи», черпаковая цепь драги, реки, курсор */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  function start() {
    var K = window.KIT || {}, RED = !!K.REDUCED, FINE = !!K.FINE, G = window.gsap, ST = window.ScrollTrigger;
    var NS = "http://www.w3.org/2000/svg";
    function el(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

    /* шторка: только первый заход за сессию */
    var cur = $(".curtain"), first = !root.classList.contains("seen") && !RED;
    try { sessionStorage.setItem("kp-seen", 1); } catch (e) {}
    if (first && cur) setTimeout(function () { cur.classList.add("off"); }, 900);

    /* HERO: ночь → на драге загораются прожекторы → оживает отражение → строки из маски */
    var water = $(".hm-water"), img = $(".hm-img");
    if (G && !RED) {
      var tl = G.timeline({ delay: first ? 1.05 : .15, defaults: { ease: "power3.out" } });
      G.set(".hero-h .ln>span", { yPercent: 112 });
      G.set("[data-h]", { autoAlpha: 0, y: 18 });
      G.set(img, { filter: "brightness(.16) saturate(.6)" });
      tl.to(img, { filter: "brightness(1) saturate(1)", duration: 2.4, ease: "power2.inOut" }, 0)
        .to(".glints i", { scale: 1, duration: .5, ease: "back.out(2.4)", stagger: { each: .16, from: "random" } }, .35)
        .to(water, { opacity: 1, duration: 1.6 }, .9)
        .to(".kicker", { autoAlpha: 1, y: 0, duration: .7 }, .3)
        .to(".hero-h .ln>span", { yPercent: 0, duration: 1.1, stagger: .12 }, .7)
        .to(".lead,.cta,.hero-cap", { autoAlpha: 1, y: 0, duration: .8, stagger: .1 }, 1.4)
        .to(".trust", { autoAlpha: 1, y: 0, duration: .8 }, 1.7);
      /* тихая жизнь: прожекторы мерцают, кадр дышит за мышью и уходит при прокрутке */
      $$(".glints i").forEach(function (g, i) { G.to(g, { opacity: .55, duration: 1.6 + i * .37, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 3 + i * .2 }); });
      var hm = $(".hm");
      if (FINE) {
        var qx = G.quickTo(hm, "x", { duration: 1.4, ease: "power3" }), qy = G.quickTo(hm, "y", { duration: 1.4, ease: "power3" });
        $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -8); });
      }
      if (ST) G.to(".hm-img,.hm-water", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    } else { $$(".glints i").forEach(function (g) { g.style.transform = "translate(-50%,-50%) scale(1)"; }); if (water) water.style.opacity = 1; }

    /* отражение в воде: нижняя часть кадра рисуется полосами со смещением — рябь */
    if (water && K.raf) {
      var wc = water.getContext("2d"), WW = 0, WH = 0, dpr = Math.min(devicePixelRatio || 1, 1.5), ready = false;
      function wsize() { WW = water.clientWidth; WH = water.clientHeight; water.width = Math.round(WW * dpr); water.height = Math.round(WH * dpr); }
      wsize(); addEventListener("resize", wsize);
      function go() { ready = true; }
      if (img.complete && img.naturalWidth) go(); else img.addEventListener("load", go);
      K.raf(water, function (t) {
        if (!ready || !WW) return;
        var nw = img.naturalWidth, nh = img.naturalHeight, sy0 = nh * .55, sh = nh * .45, rows = Math.ceil(WH / 3), cw = water.width, ch = water.height, bh = ch / rows;
        wc.clearRect(0, 0, cw, ch);
        for (var r = 0; r < rows; r++) {
          var k = r / rows, amp = (1.2 + k * 7) * dpr, off = Math.sin(r * .21 + t * .0016) * amp + Math.sin(r * .057 - t * .0009) * amp * .6;
          wc.drawImage(img, 0, sy0 + k * sh, nw, sh / rows + .5, off - amp, r * bh, cw + amp * 2, bh + .6);
        }
      }, 30);
    }

    /* бегущая строка: ускоряется от скорости прокрутки */
    var mq = $(".marq-in");
    if (mq && K.raf && !RED) {
      var mx = 0, boost = 0, lastY = scrollY;
      addEventListener("scroll", function () { boost = Math.min(8, Math.abs(scrollY - lastY) * .15); lastY = scrollY; }, { passive: true });
      K.raf(mq, function (t, dt) { var half = mq.scrollWidth / 2; mx -= (0.035 + boost * .05) * dt; boost *= .92; if (-mx > half) mx += half; mq.style.transform = "translate3d(" + mx.toFixed(1) + "px,0,0)"; }, 60);
    }

    /* прогресс чтения */
    var pr = $(".progress i");
    addEventListener("scroll", function () { pr.style.transform = "scaleX(" + (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4) + ")"; }, { passive: true });

    /* меню: бегунок под пунктом и текущий раздел */
    var nav = $(".hdr nav"), run = $(".runner"), links = $$(".hdr nav a"), active = null;
    function moveRun(a) { if (!a) { run.style.opacity = 0; return; } run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; }
    links.forEach(function (a) { a.addEventListener("pointerenter", function () { moveRun(a); }); });
    nav.addEventListener("pointerleave", function () { moveRun(active); });
    var secIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; active = links.filter(function (a) { return a.hash === "#" + e.target.id; })[0] || null; links.forEach(function (a) { a.toggleAttribute("aria-current", a === active); }); moveRun(active); }); }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = $(a.hash); if (s) secIO.observe(s); });

    /* кнопки: заливка из точки входа; карточки: подсветка за курсором */
    $$(".btn--fill").forEach(function (b) {
      b.setAttribute("data-fx", "");
      b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", (e.clientX - r.left) + "px"); b.style.setProperty("--by", (e.clientY - r.top) + "px"); });
    });
    if (FINE) $$(".spot").forEach(function (s) { s.addEventListener("pointermove", function (e) { var r = s.getBoundingClientRect(); s.style.setProperty("--x", e.clientX - r.left + "px"); s.style.setProperty("--y", e.clientY - r.top + "px"); }); });

    /* курсор: золотая крупинка с подписью */
    var cu = $(".cur");
    if (cu && FINE && !RED) {
      var dot = $(".cur-dot"), ring = $(".cur-ring"), lab = $(".cur-ring b"), tx = -99, ty = -99, rx = -99, ry = -99, cid = 0;
      function cloop() { rx += (tx - rx) * .2; ry += (ty - ry) * .2; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; cid = Math.abs(tx - rx) + Math.abs(ty - ry) > .2 ? requestAnimationFrame(cloop) : 0; }
      addEventListener("pointermove", function (e) {
        tx = e.clientX; ty = e.clientY; dot.style.transform = "translate(" + tx + "px," + ty + "px)"; cu.classList.remove("is-hide"); if (!cid) cid = requestAnimationFrame(cloop);
        var t = e.target.closest ? e.target.closest("[data-cur],a,button,label") : null, isFig = t && /FIGURE/.test(t.tagName);
        cu.classList.toggle("is-link", !!t && !isFig); cu.classList.toggle("is-sight", !!isFig);
        lab.textContent = t ? (t.getAttribute("data-cur") || (t.tagName === "A" ? "Открыть" : "Выбрать")) : "";
      }, { passive: true });
      d.addEventListener("pointerleave", function () { cu.classList.add("is-hide"); });
    } else if (cu) cu.remove();

    /* СЦЕНА «Россыпь через эпохи» */
    var ERA = [
      ["1864", "Открытие россыпи", "Выпускник Петербургского горного института Александр Александрович Черкасов, автор «Записок охотника Восточной Сибири», открыл в Могочинском районе мощную золотую россыпь — Малый Урюм.", 1864, [], -1, "1864"],
      ["1865", "Ручная добыча", "Верхне‑Амурские промыслы в бассейне реки Чёрный Урюм. Пески промывали вручную на бутарах; среднее содержание золота — более 50 граммов на тонну. До 1917 года здесь добывали от 2,5 до 5 тонн золота в год.", 1865, [0], -1, "1865"],
      ["1905", "Станция Ксеньевка", "В 1905–1906 годах при строительстве Транссиба построена станция, названная в честь младшей дочери Александра III — Ксении. Верхне‑Амурские промыслы объединены в единый Ксеньевский прииск.", 1905, [], -1, "1905"],
      ["1931", "Гидравлика", "На прииске начали применять гидравлические установки: способ разработки меняется, россыпь остаётся.", 1931, [], -1, "1931"],
      ["1975", "Драги", "Ведущее место в золотодобыче занял дражный способ. В разные годы на прииске работало до 20 драг. В 1970‑х добывали 600–800 кг золота в год; среднегодовая добыча 1954–1992 годов — около 500 кг.", 1975, [1, 2], 0, "1975"],
      ["1992", "Акционерное общество", "Предприятие приватизировано и стало акционерным обществом — АО «Ксеньевский прииск». В 1990‑х добывали 400–500 кг золота в год, в 2000‑х — 500–600 кг.", 1992, [3, 4], -1, "1992"],
      ["Сегодня", "Шесть месторождений", "Добыча россыпного золота, начатая здесь в 1865 году, продолжается по сей день — на шести месторождениях Могочинского района.", 2026, [], 1, "Сегодня"]
    ];
    var BANDS = [[1865, 1917, 2500, 5000, "2,5–5 т"], [1954, 1992, 480, 520, "≈ 500 кг"], [1970, 1979, 600, 800, "600–800"], [1990, 1999, 400, 500, "400–500"], [2000, 2009, 500, 600, "500–600"]];
    var X = function (y) { return 64 + (y - 1862) / 166 * 916; }, Y = function (v) { return 140 - v / 5000 * 116; };
    var gB = $(".chart .bands"), gA = $(".chart .axis"), bandEls = [];
    BANDS.forEach(function (b, i) {
      var r = el("rect", { class: "band", x: X(b[0]).toFixed(1), y: Y(b[3]).toFixed(1), width: Math.max(4, X(b[1]) - X(b[0])).toFixed(1), height: Math.max(3, Y(b[2]) - Y(b[3])).toFixed(1) }, gB);
      bandEls.push(r);
      var lb = el("text", { class: "bl", x: (X(b[0]) + (i === 1 ? 4 : 0)).toFixed(1), y: (i === 3 ? 156 : Y(b[3]) - (i === 1 ? 26 : 9)).toFixed(1) }, gB); lb.textContent = b[4];
    });
    el("line", { class: "gap", x1: X(1917), x2: X(1954), y1: 140, y2: 140 }, gB);
    var gt = el("text", { class: "bl", x: ((X(1917) + X(1954)) / 2).toFixed(1), y: 130, "text-anchor": "middle" }, gB); gt.textContent = "нет данных";
    ERA.forEach(function (e, k) { if (!k) return; var t = el("text", { x: X(e[3]).toFixed(1), y: 166 }, gA); t.textContent = e[6] === "Сегодня" ? "сегодня" : e[6]; });

    var et = $(".era-text"), ey = $(".era-year .num"), etl = $(".era-title"), eb = $(".era-body"), arts = $$(".art g"), photos = $$(".era-photo img"), tabs = $(".era-tabs"), mark = $(".chart .mark"), markL = $(".chart .mark-l");
    var btns = ERA.map(function (e, i) {
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.textContent = e[0]; b.setAttribute("aria-selected", "false"); b.tabIndex = -1;
      b.addEventListener("click", function () { jump(i); }); tabs.appendChild(b); return b;
    });
    tabs.addEventListener("keydown", function (e) { var i = btns.indexOf(d.activeElement); if (i < 0) return; var n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1; if (n < 0 || n >= btns.length) return; e.preventDefault(); jump(n); btns[n].focus(); });
    var curE = -1, swapT = 0;
    function setMark(year) { var x = X(year).toFixed(1); mark.setAttribute("cx", x); markL.setAttribute("x1", x); markL.setAttribute("x2", x); }
    function setEra(i) {
      if (i === curE) return; var firstSet = curE < 0; curE = i; var e = ERA[i];
      btns.forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      var sb = btns[i]; if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: sb.offsetLeft - tabs.clientWidth / 2 + sb.offsetWidth / 2, behavior: RED ? "auto" : "smooth" });
      arts.forEach(function (g) { g.classList.toggle("on", +g.dataset.a === i); });
      photos.forEach(function (p, k) { p.classList.toggle("on", k === e[5]); });
      bandEls.forEach(function (b, k) { b.classList.toggle("on", e[4].indexOf(k) > -1); });
      function fill() { ey.textContent = e[0]; etl.textContent = e[1]; eb.textContent = e[2]; et.classList.remove("swap"); }
      clearTimeout(swapT);
      if (firstSet || RED) fill(); else { et.classList.add("swap"); swapT = setTimeout(fill, 260); }
    }
    var scene = $(".eras"), st = null, N = ERA.length;
    if (G && ST && !RED) {
      st = ST.create({
        trigger: scene, pin: ".eras-pin", start: "top top", end: function () { return "+=" + Math.round(innerHeight * .55 * N); }, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (s) {
          var f = Math.min(N - 1, s.progress * N - .5); f = Math.max(0, f);
          var a = Math.floor(f), b = Math.min(N - 1, a + 1), fr = f - a;
          setMark(ERA[a][3] + (ERA[b][3] - ERA[a][3]) * fr);
          setEra(Math.min(N - 1, Math.floor(s.progress * N)));
        }
      });
    }
    function jump(i) {
      if (st) { var y = st.start + (i + .5) / N * (st.end - st.start); if (K.lenis) K.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: "smooth" }); }
      else { setEra(i); setMark(ERA[i][3]); }
    }
    setEra(0); setMark(ERA[0][3]);
    /* нижняя панель не закрывает вкладки эпох */
    if (K.onView) K.onView(scene, function (v) { d.body.classList.toggle("in-eras", v); }, { rootMargin: "-30% 0px -30% 0px" });

    /* драга: черпаковая цепь идёт по раме, быстрее при прокрутке */
    var lad = $("#ladder"), gBk = $(".buckets");
    if (lad && gBk) {
      var LL = lad.getTotalLength(), NB = 18, bk = [], bOff = 0, bBoost = 0, bLast = scrollY;
      for (var i = 0; i < NB; i++) bk.push(el("rect", { x: -7, y: -5, width: 14, height: 10 }, gBk));
      function place() { bk.forEach(function (r, k) { var l = ((k / NB) * LL + bOff) % LL, p = lad.getPointAtLength(l), q = lad.getPointAtLength((l + 2) % LL), a = Math.atan2(q.y - p.y, q.x - p.x) * 57.3; r.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + a.toFixed(1) + ")"); }); }
      place();
      if (!RED && K.raf) {
        addEventListener("scroll", function () { bBoost = Math.min(6, Math.abs(scrollY - bLast) * .08); bLast = scrollY; }, { passive: true });
        K.raf($(".scheme"), function (t, dt) { bOff = (bOff - (.018 + bBoost * .03) * dt + LL) % LL; bBoost *= .93; place(); }, 30);
      }
    }

    /* реки: извилистые линии, течение пунктиром */
    $$("[data-river]").forEach(function (li, k) {
      var p = $("path", li), s = "M0 20", ph = k * 1.3;
      for (var x = 10; x <= 600; x += 10) s += " L" + x + " " + (20 + Math.sin(x / 48 + ph) * 7 + Math.sin(x / 17 + ph * 2) * 2.5).toFixed(1);
      p.setAttribute("d", s);
      if (!RED && G) G.to(p, { strokeDashoffset: -160, duration: 6 + k, repeat: -1, ease: "none" });
    });
    if (!RED && G && ST) $$("[data-river]").forEach(function (li) { ST.create({ trigger: li, start: "top 60%", end: "bottom 40%", toggleClass: "hot" }); });

    /* лента фото «сезон»: едет вбок при прокрутке (десктоп) */
    var track = $(".s-track");
    if (G && ST && !RED && matchMedia("(min-width:901px)").matches) {
      G.to(track, { x: function () { return -Math.max(0, track.scrollWidth - innerWidth); }, ease: "none", scrollTrigger: { trigger: ".season", start: "top 75%", end: "bottom top", scrub: 1, invalidateOnRefresh: true } });
    }

    /* параллакс фото внутри рамок */
    if (G && ST && !RED) $$(".dr-photos img,.c-big img,.about-fig img").forEach(function (im) {
      G.fromTo(im, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
    });
    if (ST) addEventListener("load", function () { ST.refresh(); });
  }
  if (window.KIT) start(); else d.addEventListener("kit:ready", start);
})();
