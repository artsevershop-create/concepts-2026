/* Югорский лесопромышленный холдинг — концепция. Механика: GSAP + ScrollTrigger + SplitText + DrawSVG + MotionPath, Lenis из kit. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)"), mqD = matchMedia("(min-width:1024px)");

  function start() {
    var K = window.KIT || {}, REDUCED = mqR.matches, FINE = mqF.matches, G = window.gsap;
    // живое переключение reduced motion / ширины: пересобрать сцены проще всего перезагрузкой состояния страницы
    [mqR, mqD].forEach(function (m) { m.addEventListener && m.addEventListener("change", function () { location.reload(); }); });
    if (G) G.registerPlugin.apply(G, [window.ScrollTrigger, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));

    /* шторка: только первая загрузка, ≤ 1 с */
    var curtain = $(".curtain"), first = !root.classList.contains("seen") && !REDUCED;
    if (first) { setTimeout(function () { root.classList.add("go"); }, 650); setTimeout(function () { curtain && curtain.remove(); }, 1500); try { sessionStorage.setItem("ugt-seen", "1"); } catch (e) {} }
    else if (curtain) curtain.remove();

    /* кнопки: заливка из точки входа, перекат текста */
    $$(".btn").forEach(function (b) {
      var f = d.createElement("i"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.insertBefore(f, b.firstChild);
      var t = $(".bt", b); if (t) { var s = t.textContent; t.innerHTML = '<span class="bt-in">' + s + '<i aria-hidden="true">' + s + "</i></span>"; }
      b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--fx", (e.clientX - r.left) + "px"); b.style.setProperty("--fy", (e.clientY - r.top) + "px"); b.style.setProperty("--fs", Math.hypot(r.width, r.height) * 2.2 + "px"); });
    });

    /* курсор «спил» */
    if (FINE && !REDUCED) (function () {
      var c = $(".cur"), dot = $(".cur-dot"), ring = $(".cur-ring"), lab = $("b", ring); c.classList.add("is-hide"); root.classList.add("has-cur");
      var x = -100, y = -100, rx = x, ry = y, id = 0, lastT = null;
      function loop() { rx += (x - rx) * .2; ry += (y - ry) * .2; dot.style.transform = "translate(" + x + "px," + y + "px)"; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; id = Math.abs(x - rx) + Math.abs(y - ry) > .2 ? requestAnimationFrame(loop) : 0; }
      addEventListener("pointermove", function (e) {
        x = e.clientX; y = e.clientY; c.classList.remove("is-hide"); if (!id) id = requestAnimationFrame(loop);
        if (e.target === lastT) return; lastT = e.target;
        var t = e.target.closest("[data-cur],a,button,label"), v = t && (t.dataset.cur || "Открыть"), field = e.target.closest("input,textarea,select");
        c.classList.toggle("is-photo", v === "Фото"); c.classList.toggle("is-drag", v === "Тянуть");
        c.classList.toggle("is-link", !!t && !field && v !== "Фото" && v !== "Тянуть");
        c.classList.toggle("is-hide", !!field);
        c.classList.toggle("on-dark", !!e.target.closest("[data-theme=night]"));
        lab.textContent = t && !field ? (v === "Фото" ? "" : v) : "";
      }, { passive: true });
      d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
    })();

    /* прогресс, бегунок меню, текущий раздел */
    (function () {
      var bar = $(".progress i"), links = $$(".hdr nav a"), runner = $(".runner"), secs = links.map(function (a) { return d.querySelector(a.hash); }), cur, tick = false;
      function place(a) { if (a === cur) return; cur = a; links.forEach(function (l) { l.classList.toggle("on", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
        if (!runner) return; if (!a) { runner.style.opacity = 0; return; } runner.style.opacity = 1; runner.style.width = a.offsetWidth - 22 + "px"; runner.style.transform = "translateX(" + (a.offsetLeft + 11) + "px)"; }
      function upd() { tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")";
        var y = innerHeight * .35, hit = null; secs.forEach(function (s, i) { if (s) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) hit = links[i]; } }); place(hit); }
      addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", function () { cur = undefined; upd(); }); upd();
    })();

    /* HERO: оркестрованный вход ≤ 3,5 с, затем тихая жизнь */
    var cut = $(".hero-cut"), rg = $(".rg"), rings = $$(".rings path");
    if (G && !REDUCED) {
      var h1 = $("[data-hsplit]"), lines = null;
      if (window.SplitText && h1) { var sp = new SplitText(h1, { type: "lines", mask: "lines", linesClass: "ln" }); lines = sp.lines; }
      var tl = G.timeline({ delay: first ? .75 : .1, defaults: { ease: "expo.out" } });
      tl.from(".cut-photo", { clipPath: "circle(0% at 50% 50%)", scale: .9, duration: 1.4 }, 0)
        .from(rings, { drawSVG: "0%", duration: 1.6, stagger: .08, ease: "power2.inOut" }, .1)
        .from(lines || h1, { yPercent: 110, duration: 1.1, stagger: .09 }, .25)
        .from(".hero [data-h]", { y: 24, opacity: 0, duration: .9, stagger: .1 }, .6)
        .from(".marks a", { scale: 0, opacity: 0, duration: .8, stagger: .12, ease: "back.out(1.6)" }, 1.4)
        .from(".hero-down", { opacity: 0, duration: .6 }, 2);
      // тихая жизнь: кольца медленно поворачиваются (цикл 120 с), пила «дышит»
      G.to(rg, { rotation: 360, svgOrigin: "300 300", duration: 120, repeat: -1, ease: "none" });
      // скролл: срез уезжает и поворачивается
      if (mqD.matches && window.ScrollTrigger) {
        // «Zoom Parallax» (21st, id 5967): закреплённый кадр, слои уходят с разной скоростью, срез раскрывается до полного экрана
        var hc = $(".hero-cut"), geo = {};
        function measure() { var r = hc.getBoundingClientRect(), y0 = scrollY; geo.dx = innerWidth / 2 - (r.left + r.width / 2); geo.dy = innerHeight / 2 - (r.top + y0 + r.height / 2);
          geo.s = Math.hypot(innerWidth, innerHeight) / 2 / (r.width * .44) * 1.04; }
        measure();
        var zt = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".hero", start: "top top", end: "+=110%", pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true, onRefreshInit: measure } });
        zt.to(".marks", { opacity: 0, scale: .7, duration: .25 }, 0)
          .to(".hero-text", { yPercent: -22, opacity: 0, duration: .45 }, 0)
          .to(".hero-down", { opacity: 0, duration: .1 }, 0)
          .to(".rings", { opacity: 0, scale: 1.25, transformOrigin: "50% 50%", duration: .35 }, .05)
          .to(".cut-in", { x: function () { return geo.dx; }, y: function () { return geo.dy; }, scale: function () { return geo.s; }, rotation: -6, ease: "power1.in", duration: .85 }, 0)
          .to(".cut-photo img, .cut-video", { scale: 1, duration: .85 }, 0)
          .to(".dust", { opacity: .25, duration: .5 }, .3)
          .fromTo(".hero-full", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .2, ease: "power2.out" }, .78)
          .to({}, { duration: .1 });
      } else {
        G.to(".cut-in", { yPercent: 14, rotation: -8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
        G.to(".cut-photo img", { scale: 1.22, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      }
      if (FINE) { var qx = G.quickTo(".cut-photo", "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(".cut-photo", "y", { duration: 1.2, ease: "power3" });
        $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -18); qy((e.clientY / innerHeight - .5) * -14); }); }
    }

    /* атмосфера: опилки в луче (≤ 40 частиц, пауза вне экрана) */
    (function () {
      var cv = $(".dust"); if (!cv || !K.raf) return; var ctx = cv.getContext("2d"), P = [], W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
      function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
      size(); addEventListener("resize", size);
      for (var i = 0; i < 38; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .004 + Math.random() * .01, w: Math.random() * 6.28, a: .15 + Math.random() * .4 });
      K.raf(cv, function (t, dt) {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < P.length; i++) { var p = P[i]; p.y -= p.s * dt / 1000 * 2; p.w += dt / 1600; if (p.y < -.05) { p.y = 1.05; p.x = Math.random(); }
          var px = (p.x + Math.sin(p.w) * .01) * W, py = p.y * H, beam = Math.max(0, 1 - Math.abs(px / W - .7) * 2.2);
          ctx.fillStyle = "rgba(255,206,120," + (p.a * (.35 + beam)).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(px, py, p.r, 0, 6.283); ctx.fill(); }
      });
    })();

    /* ПРОДУКЦИЯ: превью за курсором с пружиной и наклоном (механика 21st «Hover Image List») */
    (function () {
      var fl = $(".pfloat"), inr = $(".pf-in"), rows = $$(".prow"); if (!FINE || REDUCED || !fl) return;
      var x = 0, y = 0, cx = 0, cy = 0, vx = 0, id = 0, on = false;
      function loop() { var nx = cx + (x - cx) * .14; vx = nx - cx; cx = nx; cy += (y - cy) * .14;
        fl.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px) rotate(" + Math.max(-12, Math.min(12, vx * .6)).toFixed(2) + "deg) scale(" + (on ? 1 : .7) + ")";
        id = (Math.abs(x - cx) + Math.abs(y - cy) > .3) ? requestAnimationFrame(loop) : 0; }
      rows.forEach(function (r, i) {
        var a = $("a", r);
        function show() { on = true; fl.classList.add("on"); inr.style.transform = "translateY(" + (-i * 100) + "%)"; }
        a.addEventListener("pointerenter", function (e) { if (!on) { cx = x = e.clientX; cy = y = e.clientY; } show(); if (!id) id = requestAnimationFrame(loop); });
        a.addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; if (!id) id = requestAnimationFrame(loop); });
        a.addEventListener("pointerleave", function () { on = false; fl.classList.remove("on"); });
        a.addEventListener("focus", function () { var b = a.getBoundingClientRect(); cx = x = b.right - 200; cy = y = b.top + b.height / 2; show(); loop(); });
        a.addEventListener("blur", function () { on = false; fl.classList.remove("on"); });
      });
    })();

    /* СИГНАТУРНАЯ СЦЕНА: одно бревно — три продукта */
    var stage = 0, setTab, sceneGo = function () {};
    (function () {
      var sec = $(".cycle"), tabs = $$(".seg [role=tab]"), seg = $(".seg"), arts = $$(".cyp"), panel = $("#cy-panel");
      var chipsG = $(".chips"), NS = "http://www.w3.org/2000/svg";
      for (var i = 0; i < 26; i++) { var r = d.createElementNS(NS, "rect"); r.setAttribute("width", 6 + (i % 4) * 3); r.setAttribute("height", 4 + (i % 3) * 2); r.setAttribute("x", -5); r.setAttribute("y", -3); chipsG.appendChild(r); }
      var LBL = [1, 2, 3], st = null, tl = null;

      setTab = function (i, fromScroll) {
        if (i === stage && fromScroll) return; stage = i;
        tabs.forEach(function (t, k) { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
        seg.style.setProperty("--seg", i); arts.forEach(function (a, k) { a.classList.toggle("is-on", k === i); });
        panel.setAttribute("aria-labelledby", tabs[i].id);
      };

      if (G && window.DrawSVGPlugin) {
        tl = G.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
        G.set([".saw .boards", ".peel .sheets", ".press", ".cy-lab text"], { opacity: 0 });
        G.set(".kf,.ribbon", { drawSVG: "0%" }); G.set(".chips rect", { opacity: 0 }); G.set(".plate", { scaleX: 0, transformOrigin: "0% 50%" });
        tl.addLabel("log", 0)
          .from(".log-rings ellipse", { drawSVG: "0%", duration: .35, stagger: .05 }, 0)
          // 1. распиловка: пропилы → доски уходят в штабель
          .to(".kf", { drawSVG: "100%", duration: .3, stagger: .05 }, .15)
          .to(".log", { opacity: 0, duration: .15 }, .5)
          .to(".saw .boards", { opacity: 1, duration: .1 }, .5)
          .to(".kf", { opacity: 0, duration: .15 }, .55)
          .to(".boards rect", { x: function (k) { return 420 + k * 6; }, y: function (k) { return -34 - k * 4; }, scaleX: .85, duration: .35, stagger: .04, transformOrigin: "0% 50%" }, .6)
          .to(".cy-lab .l0", { opacity: 1, duration: .1 }, .9)
          .addLabel("saw", 1)
          // 2. лущение: бревно крутится, лента шпона сматывается, листы складываются в брус
          .to([".saw .boards", ".cy-lab .l0"], { opacity: 0, duration: .15 }, 1.15)
          .fromTo(".log", { opacity: 0 }, { opacity: 1, duration: .15, immediateRender: false }, 1.2)
          .to(".peel .sheets", { opacity: 1, duration: .01 }, 1.3)
          .fromTo(".log-rings ellipse", { drawSVG: "0% 100%" }, { drawSVG: "100% 200%", duration: .6, ease: "none", immediateRender: false }, 1.3)
          .to(".ribbon", { drawSVG: "100%", duration: .4 }, 1.3)
          .to(".log-cyl", { scaleY: .55, transformOrigin: "50% 50%", duration: .5 }, 1.35)
          .from(".sheets rect", { y: 130, opacity: 0, duration: .25, stagger: .03 }, 1.5)
          .to(".cy-lab .l1", { opacity: 1, duration: .1 }, 1.9)
          .addLabel("peel", 2)
          // 3. щепа летит по дуге в пресс, плита ламинируется
          .to([".peel .sheets", ".ribbon", ".cy-lab .l1"], { opacity: 0, duration: .15 }, 2.15)
          .to(".log-cyl", { scaleY: 1, duration: .2 }, 2.15)
          .to(".press", { opacity: 1, duration: .1 }, 2.25)
          .to(".chips rect", { opacity: 1, duration: .05, stagger: .015 }, 2.25)
          .to(".chips rect", { motionPath: { path: "#chipPath", align: "#chipPath", alignOrigin: [.5, .5], autoRotate: true }, duration: .4, stagger: .015, ease: "power1.in" }, 2.25)
          .to(".chips rect", { opacity: 0, duration: .05, stagger: .015 }, 2.62)
          .to(".plate", { scaleX: 1, duration: .35, ease: "power3.out" }, 2.55)
          .to(".cy-lab .l2", { opacity: 1, duration: .1 }, 2.85)
          .addLabel("chip", 3);
      }
      var bar = $(".cy-bar i"); if (tl) tl.eventCallback("onUpdate", function () { onProg(tl.time()); });
      function onProg(t) { var i = t < 1.5 ? 0 : t < 2.5 ? 1 : 2; setTab(i, true); if (bar) bar.style.transform = "scaleX(" + (t / 3).toFixed(3) + ")"; }

      if (tl && !REDUCED && mqD.matches && window.ScrollTrigger) {
        st = ScrollTrigger.create({ trigger: sec, start: "top top", end: "+=260%", pin: ".cy-pin", scrub: .8, animation: tl });
        sceneGo = function (i) { var y = st.start + (st.end - st.start) * (LBL[i] / tl.duration()) - 2; if (K.lenis) K.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: "smooth" }); };
      } else if (tl) {
        if (REDUCED) { tl.seek("saw"); sceneGo = function (i) { tl.seek(["saw", "peel", "chip"][i]); setTab(i); }; }
        else {
          var played = false; if (window.ScrollTrigger) ScrollTrigger.create({ trigger: sec, start: "top 70%", once: true, onEnter: function () { played = true; tl.tweenTo("saw", { duration: 2.2 }); } });
          sceneGo = function (i) { setTab(i); tl.tweenTo(["saw", "peel", "chip"][i], { duration: 1.8, ease: "power1.inOut" }); };
        }
      }
      // ручное управление: клик, клавиатура, перетаскивание пилюли (механика 21st «Segmented Control»)
      tabs.forEach(function (t, k) {
        t.addEventListener("click", function () { if (seg.dataset.dragged) return; setTab(k); sceneGo(k); });
        t.addEventListener("keydown", function (e) { var n = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: 2 }[e.key]; if (n === undefined) return; e.preventDefault(); n = (n + 3) % 3; tabs[n].focus(); setTab(n); sceneGo(n); });
      });
      var dragging = false, sx = 0;
      seg.addEventListener("pointerdown", function (e) { dragging = true; sx = e.clientX; seg.dataset.dragged = ""; delete seg.dataset.dragged; seg.style.setProperty("--sq", ".94"); });
      addEventListener("pointermove", function (e) { if (!dragging) return; if (Math.abs(e.clientX - sx) > 6) { seg.classList.add("drag"); seg.dataset.dragged = 1; var r = seg.getBoundingClientRect(); var f = Math.max(0, Math.min(2, (e.clientX - r.left - 5) / ((r.width - 10) / 3) - .5)); seg.style.setProperty("--seg", f.toFixed(3)); } });
      addEventListener("pointerup", function (e) { if (!dragging) return; dragging = false; seg.style.setProperty("--sq", "1"); seg.classList.remove("drag");
        if (seg.dataset.dragged) { var r = seg.getBoundingClientRect(); var k = Math.max(0, Math.min(2, Math.floor((e.clientX - r.left) / (r.width / 3)))); setTab(k); sceneGo(k); setTimeout(function () { delete seg.dataset.dragged; }, 50); } });
      // маркеры на срезе в hero ведут к нужному этапу
      $$(".marks a").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); var k = +a.dataset.stage; setTab(k);
        if (st) sceneGo(k); else { if (K.lenis) K.lenis.scrollTo(sec, { offset: -60 }); else sec.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); setTimeout(function () { sceneGo(k); }, REDUCED ? 0 : 700); } }); });
    })();

    /* доли в округе, линия истории, фото: clip + параллакс */
    if (G && window.ScrollTrigger && !REDUCED) {
      G.fromTo(".bars", { "--p": 0 }, { "--p": 1, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".bars", start: "top 85%" } });
      G.fromTo(".tl-line", { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ".tl", start: "top 70%", end: "bottom 70%", scrub: true } });
      $$(".ph").forEach(function (f) {
        G.fromTo(f, { clipPath: "inset(18% 10% 18% 10% round 6px)" }, { clipPath: "inset(0% 0% 0% 0% round 6px)", ease: "expo.out", duration: 1.6, scrollTrigger: { trigger: f, start: "top 85%" } });
        G.fromTo($("img", f), { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
      });
    }

    /* ПОДРАЗДЕЛЕНИЯ: панели раскрываются наведением, касанием, клавиатурой (механика 21st «Hover Expand Gallery») */
    (function () {
      var items = $$(".ux-i"), tm = 0;
      function open(it) { items.forEach(function (o) { var on = o === it; o.classList.toggle("is-on", on); $(".ux-h", o).setAttribute("aria-expanded", on); }); }
      items.forEach(function (it) {
        var h = $(".ux-h", it);
        h.addEventListener("click", function () { open(it); });
        if (FINE) it.addEventListener("pointerenter", function () { clearTimeout(tm); tm = setTimeout(function () { if (mqD.matches) open(it); }, 120); });
      });
    })();

    /* spotlight по карточкам */
    $$(".oc").forEach(function (c) {
      $$(".years i", c).forEach(function (y, k) { y.style.setProperty("--k", k); });
      c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); });
    });

    /* счётчики «Number Ticker» (21st, id 1282): пружина damping 60 / stiffness 100, один раз при входе; значение берётся из исходного текста */
    (function () {
      var els = $$("[data-tick]"); if (REDUCED || !els.length) return;
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, to = parseFloat(el.dataset.tick), dec = +(el.dataset.dec || 0), raw = el.textContent, fmt = new Intl.NumberFormat("ru-RU", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: false });
        var x = 0, v = 0, last = performance.now();
        (function step(now) { var dt = Math.min(.05, (now - last) / 1000); last = now; v += (-100 * (x - to) - 60 * v) * dt; x += v * dt;
          if (Math.abs(to - x) < Math.pow(10, -dec) / 2 && Math.abs(v) < .5) { el.textContent = raw; return; }
          el.textContent = fmt.format(x); requestAnimationFrame(step); })(last);
      }); }, { threshold: .5 });
      els.forEach(function (e) { e.style.display = "inline-block"; e.style.minWidth = e.offsetWidth + "px"; io.observe(e); });
    })();

    /* «Blur Fade» (21st, id 1079): размытие 6px и сдвиг 6px снимаются за 0,4 с, лесенкой внутри группы */
    (function () {
      var els = $$("[data-blur]"); if (!els.length) return;
      if (REDUCED) { els.forEach(function (e) { e.removeAttribute("data-blur"); }); return; }
      els.forEach(function (e) { var sib = [].slice.call(e.parentElement.children).filter(function (s) { return s.hasAttribute("data-blur"); }); e.style.setProperty("--bd", (.04 + (sib.indexOf(e) % 6) * .07).toFixed(2) + "s"); });
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); var t = e.target; t.classList.add("in");
        setTimeout(function () { t.removeAttribute("data-blur"); t.classList.remove("in"); t.style.removeProperty("--bd"); }, 1000); }); }, { rootMargin: "0px 0px -50px 0px" });
      els.forEach(function (e) { io.observe(e); });
    })();

    /* видео-луп в срезе: грузится только при data-video="on", пауза вне экрана, на скрытой вкладке, при «Остановить анимацию»; при reduced motion — фото */
    (function () {
      var v = $(".cut-video"); if (!v) return;
      if (v.dataset.video !== "on" || REDUCED || (navigator.connection && navigator.connection.saveData)) { v.remove(); return; }
      // бесшовный цикл: два экземпляра, за 0,6 с до конца следующий стартует с нуля и проявляется поверх (кроссфейд)
      var b = v.cloneNode(); b.removeAttribute("autoplay"); v.loop = b.loop = false; v.parentNode.appendChild(b);
      var vids = [v, b], cur = 0, vis = false, id = 0, XF = .6, dead = false;
      function act() { return vids[cur]; }
      function tick() { id = 0; var a = act(); if (dead || a.paused) return;
        if (a.duration && a.currentTime > a.duration - XF) { var n = vids[1 - cur]; n.currentTime = 0; var p = n.play(); p && p.catch(function () {}); n.classList.add("on"); a.classList.remove("on"); cur = 1 - cur; setTimeout(function () { a.pause(); }, XF * 1000 + 100); }
        id = requestAnimationFrame(tick); }
      function upd() { if (dead) return; var a = act(); if (vis && !d.hidden && !K.still) { var p = a.play(); p && p.catch(function () {}); if (!id) id = requestAnimationFrame(tick); } else { vids.forEach(function (x) { x.pause(); }); cancelAnimationFrame(id); id = 0; } }
      v.addEventListener("playing", function () { v.classList.add("on"); setTimeout(function () { vids.forEach(function (x) { x.classList.add("warm"); }); }, 1100); }, { once: true });
      vids.forEach(function (x) { x.addEventListener("error", function () { dead = true; vids.forEach(function (y) { y.remove(); }); }, true); x.src = x.dataset.src; x.preload = "auto"; });
      if (K.onView) K.onView($(".hero"), function (s) { vis = s; upd(); }); else { vis = true; upd(); }
      d.addEventListener("visibilitychange", upd); d.addEventListener("kit:still", upd);
    })();

    /* заявка: продукт из любой точки страницы, маршрут в нужный отдел, состояния кнопки */
    (function () {
      var form = $("#order"), route = $(".route"), send = $(".send");
      var R = { "Хвойный пиломатериал": ["«Лесопильные заводы Югры»", "office-mlz@ugratimber.ru"], "Ламинированная ДСП": ["отдел реализации «Югра‑плит»", "malkova@ugratimber.ru"], "Брус клеёный из шпона ЛВЛ": ["отдел реализации «ЛВЛ‑Югра»", "sbytlvl@ugratimber.ru"] };
      function setRoute(v) { var r = R[v]; if (r) route.innerHTML = "Заявка уйдёт в&nbsp;" + r[0] + ": <b>" + r[1] + "</b>"; }
      form.addEventListener("change", function (e) { if (e.target.name === "Продукт") setRoute(e.target.value); });
      d.addEventListener("click", function (e) { var a = e.target.closest("[data-product]"); if (!a) return; var inp = $$('input[name="Продукт"]', form).filter(function (i) { return i.value === a.dataset.product; })[0];
        if (inp) { inp.checked = true; setRoute(inp.value); form.classList.remove("flash"); void form.offsetWidth; form.classList.add("flash"); } });
      form.addEventListener("submit", function (e) {
        if (form.dataset.pass) { delete form.dataset.pass; return; }
        e.preventDefault(); e.stopImmediatePropagation();
        var bad = $$("[required]", form).filter(function (i) { return i.type === "checkbox" ? !i.checked : !i.value.trim(); });
        $$(".field", form).forEach(function (f) { f.classList.remove("bad"); }); bad.forEach(function (i) { var f = i.closest(".field"); f && f.classList.add("bad"); });
        if (bad.length) { bad[0].focus(); return; }
        send.classList.add("busy"); $(".bt-in", send).firstChild.nodeValue = "Отправляем…";
        setTimeout(function () { send.classList.remove("busy"); form.dataset.pass = 1; form.dispatchEvent(new Event("submit", { cancelable: true })); }, REDUCED ? 0 : 900);
      }, true);
    })();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();
