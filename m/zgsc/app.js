/* ЗГСК: вход, фонарь в hero, курсор, сцена «Весь цикл месторождения», бегущая строка, карта, печати допусков */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }

  function init() {
    var K = window.KIT || {}, R = !!K.REDUCED, G = window.gsap && !R;
    if (window.gsap && window.DrawSVGPlugin) gsap.registerPlugin(DrawSVGPlugin);
    if (window.gsap && window.MotionPathPlugin) gsap.registerPlugin(MotionPathPlugin);

    /* ---------- вход: пласты шторки расходятся, заголовок по строкам ---------- */
    var curtain = $(".curtain"), seen = root.classList.contains("seen");
    try { sessionStorage.setItem("zgsc-seen", 1); } catch (e) {}
    if (G) {
      var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (!seen && curtain) {
        tl.from(".ct-in", { autoAlpha: 0, y: 14, duration: .6, ease: "power2.out" })
          .to(".ct-in", { autoAlpha: 0, duration: .35, ease: "power1.in" }, "+=.35")
          .to(".curtain>i", { xPercent: function (i) { return i % 2 ? 110 : -110; }, duration: 1.1, ease: "expo.inOut", stagger: .06 }, "<.05")
          .set(curtain, { display: "none" });
      } else if (curtain) curtain.style.display = "none";
      tl.from(".hero-base,.hero-lamp", { scale: 1.12, duration: 2.4, ease: "power3.out" }, seen ? 0 : "-=.9")
        .from(".hero-e", { autoAlpha: 0, y: 16, duration: .8 }, "<.2")
        .from(".h1 .ln>span", { yPercent: 110, duration: 1.2, stagger: .12 }, "<.1")
        .from(".hero-l,.hero-cta", { autoAlpha: 0, y: 22, duration: 1, stagger: .1 }, "-=.8")
        .from(".trust li", { autoAlpha: 0, y: 18, duration: .9, stagger: .08 }, "-=.7")
        .from(".strata-hero i", { scaleX: 0, transformOrigin: "0 50%", duration: 1, stagger: .08 }, "-=1")
        .from(".hero-hint", { autoAlpha: 0, duration: .8 }, "-=.6");
    } else if (curtain) curtain.style.display = "none";

    /* ---------- фонарь: курсор освещает забой; на телефоне фонарь ходит сам ---------- */
    var hero = $(".hero"), media = $(".hero-media");
    if (hero && media) {
      var tx = 62, ty = 48, x = 62, y = 48, follow = false, idleT = 0;
      if (K.FINE && !R) {
        hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100; follow = true; clearTimeout(idleT); });
        hero.addEventListener("pointerleave", function () { idleT = setTimeout(function () { follow = false; }, 1800); });
      }
      var draw = function (t) {
        if (!follow) { tx = 60 + 16 * Math.sin(t * .00031); ty = 50 + 11 * Math.sin(t * .00047 + 1); }
        x += (tx - x) * (follow ? .14 : .05); y += (ty - y) * (follow ? .14 : .05);
        media.style.setProperty("--x", x.toFixed(2) + "%"); media.style.setProperty("--y", y.toFixed(2) + "%");
      };
      if (K.raf) K.raf(hero, draw, 60); else draw(0);
    }

    /* ---------- курсор ---------- */
    var cur = $(".cur");
    if (cur && K.FINE && !R) {
      var dot = $(".cur-dot", cur), ring = $(".cur-ring", cur), lab = $("b", ring), mx = -100, my = -100, rx = -100, ry = -100, darks = $$('[data-theme="night"]');
      addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; dot.style.transform = "translate(" + mx + "px," + my + "px)"; }, { passive: true });
      (function loop() { rx += (mx - rx) * .2; ry += (my - ry) * .2; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; requestAnimationFrame(loop); })();
      d.addEventListener("pointerover", function (e) {
        var a = e.target.closest("a,button,label,select,[data-cur]"); cur.classList.toggle("is-link", !!a);
        lab.textContent = a ? (a.getAttribute("data-cur") || "") : "";
        cur.classList.toggle("in-hero", !!e.target.closest(".hero"));
        cur.classList.toggle("on-dark", darks.some(function (s) { return s.contains(e.target); }));
      });
    }

    /* ---------- прогресс чтения ---------- */
    var pr = $(".progress i");
    if (pr) addEventListener("scroll", function () { var h = root.scrollHeight - innerHeight; pr.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")"; }, { passive: true });

    /* ---------- текущий раздел в меню ---------- */
    var links = $$('.menu a[href^="#"]:not(.menu-cta)');
    links.forEach(function (a) { var s = $(a.hash); if (s && K.onView) K.onView(s, function (v) { if (v) links.forEach(function (b) { b.classList.toggle("is-cur", b === a); }); }, { rootMargin: "-45% 0px -50% 0px" }); });

    /* ---------- «Откликнуться» подставляет направление в форму ---------- */
    $$("[data-pick]").forEach(function (b) { b.addEventListener("click", function () { var s = $("#dir"); if (s) s.value = b.getAttribute("data-pick"); }); });

    cycle(G, R);
    ticker(K, R);
    map(G);
    seals(G);
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  /* ---------- СИГНАТУРА: проект → карьер → подземка → СМР → перевозки ---------- */
  function cycle(G, R) {
    var sec = $(".cycle"); if (!sec) return;
    var steps = $$(".step", sec), rail = $$(".cycle-rail span", sec), fill = $(".rail-fill", sec);
    var truck = $(".truck", sec), truck2 = $(".truck2", sec), lamp = $(".lamp", sec);
    if (!G || !window.ScrollTrigger || !window.DrawSVGPlugin || !window.MotionPathPlugin) {
      sec.classList.add("static");
      truck.setAttribute("transform", "translate(900 186)"); truck2.style.display = "none"; lamp.setAttribute("transform", "translate(540 410)");
      return;
    }
    var q = gsap.utils.selector(sec);
    gsap.set(q(".plan-l,.pit-bench,.ug path,.road"), { drawSVG: "0%" });
    gsap.set(q(".plan-grid,.plan-pts,.tags text,.lamp"), { autoAlpha: 0 });
    gsap.set(q(".pit-mask"), { scaleY: 0, transformOrigin: "50% 0%" });
    gsap.set(q(".build path"), { scaleY: 0, transformOrigin: "50% 100%" });
    gsap.set([truck, truck2], { autoAlpha: 0 });
    var road = q(".road")[0], decl = q(".ug-decline")[0];

    var tl = gsap.timeline({ defaults: { ease: "none" } });
    // 1. проект: сетка, разведочные линии, точки скважин
    tl.to(q(".plan-grid"), { autoAlpha: 1, duration: .3 }, 0)
      .to(q(".plan-l"), { drawSVG: "100%", duration: .6, stagger: .08 }, .1)
      .to(q(".plan-pts"), { autoAlpha: 1, duration: .2 }, .4)
      .to(q(".tg1"), { autoAlpha: 1, duration: .2 }, .2)
    // 2. карьер: уступы вскрываются сверху вниз
      .to(q(".plan-grid"), { autoAlpha: .25, duration: .3 }, 1)
      .to(q(".pit-mask"), { scaleY: 1, duration: .8 }, 1)
      .to(q(".pit-bench"), { drawSVG: "100%", duration: .8 }, 1)
      .to(q(".tg2"), { autoAlpha: 1, duration: .2 }, 1.3)
    // 3. подземка: уклон со дна карьера к рудному телу, фонарь идёт по нему; ствол и горизонты
      .to(lamp, { autoAlpha: 1, duration: .1 }, 2)
      .to(q(".ug-decline"), { drawSVG: "100%", duration: .7 }, 2)
      .to(lamp, { motionPath: { path: decl, align: decl, alignOrigin: [.5, .5] }, duration: .7 }, 2)
      .to(q(".ug-shaft"), { drawSVG: "100%", duration: .5 }, 2.3)
      .to(q(".ug-drift"), { drawSVG: "100%", duration: .4, stagger: .1 }, 2.5)
      .to(q(".tg3"), { autoAlpha: 1, duration: .2 }, 2.5)
    // 4. СМР: фабрика и копёр растут
      .to(q(".build path"), { scaleY: 1, duration: .5, stagger: .12, ease: "power2.out" }, 3)
      .to(q(".tg4"), { autoAlpha: 1, duration: .2 }, 3.3)
    // 5. перевозки: дорога от карьера мимо фабрики за край
      .to(q(".road"), { drawSVG: "100%", duration: .5 }, 4)
      .to([truck, truck2], { autoAlpha: 1, duration: .1 }, 4.1)
      .to(truck, { motionPath: { path: road, align: road, alignOrigin: [.5, 1], start: 0, end: .95 }, duration: .9 }, 4.1)
      .to(truck2, { motionPath: { path: road, align: road, alignOrigin: [.5, 1], start: 0, end: .55 }, duration: .9 }, 4.1)
      .to(q(".tg5"), { autoAlpha: 1, duration: .2 }, 4.4)
      .to({}, { duration: .3 });

    var cur = -1;
    function setStep(p) {
      var i = Math.min(4, Math.floor(p * 5.3));
      if (fill) fill.style.setProperty("--p", p.toFixed(3));
      if (i === cur) return; cur = i;
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      rail.forEach(function (s, k) { s.classList.toggle("is-on", k <= i); });
    }
    ScrollTrigger.create({
      trigger: sec, pin: ".cycle-pin", start: "top top", end: function () { return "+=" + innerHeight * 4; },
      scrub: .6, animation: tl, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: function (st) { setStep(st.progress); }
    });
    setStep(0);
  }

  /* ---------- бегущая строка: скорость от скорости прокрутки ---------- */
  function ticker(K, R) {
    var t = $(".ticker"), inr = $(".ticker-in"); if (!t || !inr) return;
    if (R) return;
    var x = 0, v = 0, lastY = scrollY, w = 0;
    function measure() { w = inr.scrollWidth / 2; }
    measure(); addEventListener("resize", measure);
    var draw = function (time, dt) {
      var dy = scrollY - lastY; lastY = scrollY;
      v += (Math.min(Math.abs(dy), 80) * .08 - v) * .1;
      x -= (0.6 + v) * (dt / 16.7 || 1);
      if (w && -x >= w) x += w;
      inr.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    };
    if (K.raf) K.raf(t, draw, 60);
  }

  /* ---------- карта: дуги из головного офиса к точкам работ ---------- */
  function map(G) {
    var box = $("[data-map]"); if (!box) return;
    var P = [[658.6,191.9],[642.6,172.3],[663.1,176.5],[638.8,138.2],[487.3,303.3],[464,305.5],[442.5,307.8],[459.8,227],[437.3,212.5],[584.7,250.3],[569.6,257.2]];
    var H = [90.4,196.5], NS = "http://www.w3.org/2000/svg";
    var arcs = $(".arcs", box), pts = $(".pts", box);
    P.forEach(function (p) {
      var mx = (H[0] + p[0]) / 2, my = Math.min(H[1], p[1]) - 70 - (p[0] - H[0]) * .08;
      var a = d.createElementNS(NS, "path"); a.setAttribute("d", "M" + H + " Q" + mx + "," + my + " " + p); arcs.appendChild(a);
      var g = d.createElementNS(NS, "g"); g.setAttribute("transform", "translate(" + p + ")");
      g.innerHTML = '<circle class="halo" r="7"/><circle r="3.4"/>'; pts.appendChild(g);
    });
    if (!G || !window.DrawSVGPlugin) return;
    var a = $$("path", arcs), g = $$("g", pts), halos = $$(".halo", pts);
    gsap.set(a, { drawSVG: "0%" }); gsap.set(g, { scale: 0, transformOrigin: "50% 50%" });
    var tl = gsap.timeline({ paused: true });
    tl.to(a, { drawSVG: "100%", duration: 1.4, stagger: .09, ease: "power2.inOut" })
      .to(g, { scale: 1, duration: .6, stagger: .09, ease: "back.out(2.5)" }, .9);
    ScrollTrigger.create({ trigger: box, start: "top 72%", once: true, onEnter: function () { tl.play(); } });
    // тихая жизнь: точки «дышат» медленно
    gsap.to(halos, { attr: { r: 12 }, opacity: 0, duration: 2.8, stagger: { each: .35, repeat: -1 }, ease: "sine.out", delay: 2.5 });
  }

  /* ---------- печати на допусках прорисовываются ---------- */
  function seals(G) {
    if (!G || !window.DrawSVGPlugin) return;
    $$(".doc").forEach(function (doc, i) {
      var p = $$(".seal circle,.seal path", doc); gsap.set(p, { drawSVG: "0%" });
      ScrollTrigger.create({ trigger: doc, start: "top 82%", once: true, onEnter: function () { gsap.to(p, { drawSVG: "100%", duration: 1.2, stagger: .15, delay: i * .12, ease: "power2.inOut" }); } });
    });
  }

  if (window.KIT) init(); else d.addEventListener("kit:ready", init);
})();
