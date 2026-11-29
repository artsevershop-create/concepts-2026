/* Рудник «Ирокинда» — поведение макета.
   Сигнатура: разрез месторождения — лампа горняка спускается по уклону вместе с прокруткой (GSAP scrub), жилы вспыхивают выше лампы,
   на шаге «Фабрика» руда поднимается к фабрике; луч налобного фонаря в разделе безопасности; график вахты 45/45; дорога 0→61 км. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)");
  var R = mqR.matches, FINE = mqF.matches, G = window.gsap;
  if (G) G.registerPlugin.apply(G, [window.ScrollTrigger, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));
  mqR.addEventListener("change", function () { location.reload(); });
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- кнопки: перекат текста, заливка из точки входа ---------- */
  $$(".btn .roll").forEach(function (r) { r.innerHTML = '<span class="r-in" data-t="' + r.dataset.t + '">' + r.innerHTML + "</span>"; r.removeAttribute("data-t"); });
  function entry(e) { var b = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", (e.clientX - b.left) + "px"); e.currentTarget.style.setProperty("--my", (e.clientY - b.top) + "px"); }
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", entry); b.addEventListener("pointerleave", entry); });

  /* ---------- курсор ---------- */
  (function cursor() {
    if (!FINE || R) return;
    var c = $(".cur"), dot = $(".cur-dot"), ring = $(".cur-ring"), lab = ring.firstChild;
    var x = -100, y = -100, rx = -100, ry = -100, id = 0;
    function loop() {
      rx += (x - rx) * .2; ry += (y - ry) * .2;
      dot.style.transform = "translate(" + x + "px," + y + "px)"; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      id = Math.abs(x - rx) + Math.abs(y - ry) > .3 ? requestAnimationFrame(loop) : 0;
    }
    d.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target; if (!t.closest) return;
      var ph = t.closest("[data-cur-ph]"), a = t.closest("a,button,[data-cur]"), tx = t.closest("input,textarea,select");
      c.classList.toggle("is-text", !!tx);
      c.classList.toggle("is-lamp", !!t.closest(".lamp") && !a);
      c.classList.toggle("is-link", !!a && !tx);
      c.classList.toggle("is-ph", !a && !!ph);
      c.classList.toggle("on-dark", !!t.closest('[data-theme="night"]'));
      lab.textContent = a ? (a.dataset.cur || "Открыть") : ph ? ph.dataset.curPh : "";
    }, { passive: true });
    d.addEventListener("pointerdown", function () { c.classList.add("is-down"); });
    d.addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.documentElement.addEventListener("pointerleave", function () { x = y = -100; if (!id) id = requestAnimationFrame(loop); });
  })();

  /* ---------- меню с бегунком ---------- */
  (function menu() {
    var links = $$("[data-menu] a"), run = $(".runner"), cur = null;
    function place(a) { if (!a || innerWidth <= 900) { run.style.opacity = 0; return; } run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px) skewX(-14deg)"; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]; links.forEach(function (l) { l.classList.toggle("is-cur", l === a); }); cur = a; place(a); } });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) { var s = $(l.hash); if (s) io.observe(s); l.addEventListener("pointerenter", function () { place(l); }); });
    $("[data-menu]").addEventListener("pointerleave", function () { place(cur); });
    addEventListener("resize", function () { place(cur); });
  })();

  /* ---------- РАЗРЕЗ: жилы, корни, лампа ---------- */
  var path = $("#path"), svgV = $(".s-veins"), svgR = $(".s-roots"), ramp = $("#ramp"), lamp = $(".s-lamp"), halo = $(".s-halo");
  var veins = [];
  (function build() {
    var s = 307; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; } /* детерминированно: схема одна и та же */
    for (var i = 0; i < 48; i++) {
      var len = 60 + rnd() * 140, x0 = 250 + rnd() * 330, y0 = 250 + rnd() * 560, dx = -len * .38, bend = (rnd() - .5) * 30;
      var x1 = x0 + dx, y1 = y0 + len, rich = rnd() < .28;
      var p = el("path", { d: "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " Q" + (x0 + dx / 2 + bend).toFixed(1) + " " + (y0 + len / 2).toFixed(1) + " " + x1.toFixed(1) + " " + y1.toFixed(1), "stroke-width": rich ? 2.2 : 1.2 }, svgV);
      if (rich) p.classList.add("rich");
      veins.push({ p: p, top: y0 });
      if (y1 > 700) el("path", { d: "M" + x1.toFixed(1) + " " + y1.toFixed(1) + " l" + (dx * .5).toFixed(1) + " " + (60 + rnd() * 70).toFixed(1), "stroke-width": rich ? 2 : 1.2 }, svgR);
    }
  })();
  var RL = ramp.getTotalLength(), lampP = 0, lampT = 0, lampId = 0;
  function setLamp(p) {
    var pt = ramp.getPointAtLength(RL * clamp(p, 0, 1));
    lamp.setAttribute("cx", pt.x); lamp.setAttribute("cy", pt.y); halo.setAttribute("cx", pt.x); halo.setAttribute("cy", pt.y);
    veins.forEach(function (v) { v.p.classList.toggle("lit", v.top < pt.y + 30 && p > .02); });
  }
  setLamp(0);
  /* шаги: какая сцена сейчас; номер в подписи */
  var steps = $$(".step"), scN = $(".sc-n b");
  function setStep(n) { path.dataset.step = n; scN.textContent = "0" + n; steps.forEach(function (s) { s.classList.toggle("is-on", +s.dataset.s === n); }); }
  setStep(1);
  var sio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) setStep(+e.target.dataset.s); }); }, { rootMargin: "-45% 0px -50% 0px" });
  steps.forEach(function (s) { sio.observe(s); });
  /* лампа спускается на шагах 1–4 (первые ~70 % сцены), дальше держится на глубоких горизонтах */
  function lampFromProgress(p) { return clamp(p / .68, 0, 1); }

  /* ---------- ДОРОГА: километровые отметки ---------- */
  var rd = $("#rdPath"), RDL = rd.getTotalLength(), car = $(".rd-car"), km = $("#rdKm"), ticks = $(".rd-ticks");
  [10, 20, 30, 40, 50].forEach(function (k) {
    var pt = rd.getPointAtLength(RDL * k / 61);
    el("line", { x1: pt.x, y1: pt.y - 16, x2: pt.x, y2: pt.y + 16 }, ticks);
    el("text", { x: pt.x, y: pt.y + 40 }, ticks).textContent = k;
  });
  function setRoad(p) {
    p = clamp(p, 0, 1); var pt = rd.getPointAtLength(RDL * p), pt2 = rd.getPointAtLength(Math.min(RDL, RDL * p + 2));
    var ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
    car.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")");
    km.textContent = Math.round(p * 61);
    rd.style.strokeDashoffset = 0;
  }
  setRoad(R ? 1 : 0);

  /* ---------- маршрут «как добраться»: линия заполняется ---------- */
  var routeL = $(".route-l");
  function setRoute(p) { routeL.style.setProperty("--rp", (clamp(p, 0, 1) * 100).toFixed(1) + "%"); }
  setRoute(R ? 1 : 0);

  /* ---------- прогресс + запасной scroll-движок (без GSAP / reduced) ---------- */
  var bar = $(".progress i");
  function secP(elm, a, b) { var r = elm.getBoundingClientRect(), h = innerHeight; return clamp((h * a - r.top) / (r.height + h * (a - b)), 0, 1); }
  var tick = false;
  function onScroll() {
    tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")";
    if (!G || R) { setLamp(lampFromProgress(secP($(".steps"), .6, .6))); setRoute(R ? 1 : secP(routeL, .9, .5)); }
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* ---------- ЛАМПА: луч налобного фонаря ---------- */
  (function headlamp() {
    var sec = $(".lamp"); if (!sec) return;
    if (R) { sec.style.setProperty("--x", "62%"); sec.style.setProperty("--y", "46%"); return; }
    var tx = .62, ty = .46, x = tx, y = ty, active = false, id = 0, auto = !FINE, t0 = performance.now();
    function loop(now) {
      if (auto) { var t = (now - t0) / 1000; tx = .55 + Math.sin(t * .35) * .3; ty = .5 + Math.sin(t * .52 + 1) * .22; }
      x += (tx - x) * .08; y += (ty - y) * .08;
      sec.style.setProperty("--x", (x * 100).toFixed(2) + "%"); sec.style.setProperty("--y", (y * 100).toFixed(2) + "%");
      id = active && !KIT.still ? requestAnimationFrame(loop) : 0;
    }
    KIT.onView(sec, function (v) { active = v; if (v && !id) id = requestAnimationFrame(loop); });
    d.addEventListener("kit:still", function () { if (!KIT.still && active && !id) id = requestAnimationFrame(loop); });
    if (FINE) {
      sec.addEventListener("pointermove", function (e) { var b = sec.getBoundingClientRect(); auto = false; tx = (e.clientX - b.left) / b.width; ty = (e.clientY - b.top) / b.height; });
      sec.addEventListener("pointerleave", function () { auto = true; t0 = performance.now() - 3000; });
      auto = true;
    }
  })();

  /* ---------- ГРАФИК ВАХТЫ 45/45 ---------- */
  (function shift() {
    var inp = $("#vStart"), DAY = 864e5; if (!inp) return;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    function iso(t) { var z = new Date(t); return z.getFullYear() + "-" + String(z.getMonth() + 1).padStart(2, "0") + "-" + String(z.getDate()).padStart(2, "0"); }
    function fmt(t, yr) { return new Date(t).toLocaleDateString("ru-RU", yr ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "long" }); }
    inp.value = iso(today.getTime());
    var work = $("#vWork"), rest = $("#vRest"), next = $("#vNext"), big = $("#vDay"), lab = $("#vDayL"), tk = $(".r-tick");
    function upd() {
      var p = inp.value.split("-"); if (p.length !== 3) return;
      var s = new Date(+p[0], +p[1] - 1, +p[2]).getTime(); if (isNaN(s)) return;
      work.textContent = fmt(s) + " — " + fmt(s + 44 * DAY);
      rest.textContent = fmt(s + 45 * DAY) + " — " + fmt(s + 89 * DAY);
      next.textContent = fmt(s + 90 * DAY, true);
      var n = Math.round((today.getTime() - s) / DAY), c;
      if (n < 0) { big.textContent = -n; lab.textContent = "дн. до заезда"; c = 0; }
      else { c = n % 90; if (c < 45) { big.textContent = c + 1; lab.textContent = "день вахты"; } else { big.textContent = c - 44; lab.textContent = "день отдыха"; } }
      tk.style.transform = "rotate(" + (c * 4) + "deg)";
    }
    inp.addEventListener("input", upd); upd();
  })();

  /* ---------- GSAP: вход, жила, сцены на прокрутке ---------- */
  function start() {
    if (!G || R) { $$(".h1 .ln>span").forEach(function (s) { s.style.transform = "none"; }); return; }
    var seen = root.classList.contains("seen"); try { sessionStorage.setItem("iro-seen", 1); } catch (e) {}
    var tl = G.timeline({ defaults: { ease: "power3.out" } });
    if (!seen) {
      tl.to(".ct-in", { autoAlpha: 1, y: 0, duration: .4 })
        .to(".curtain", { clipPath: "polygon(100% 0,100% 0,78% 100%,78% 100%)", duration: .7, ease: "power3.inOut" }, "+=.15")
        .set(".curtain", { display: "none" });
    }
    tl.from(".hp-mask", { clipPath: "polygon(100% 0,100% 0,78% 100%,78% 100%)", duration: 1.3, ease: "power3.inOut", clearProps: "clipPath" }, seen ? 0 : "-=.5")
      .from(".hp-mask img", { scale: 1.18, duration: 2, ease: "power2.out" }, "<")
      .from(".kicker", { y: 16, autoAlpha: 0, duration: .6 }, "<.3")
      .from(".h1 .ln>span", { yPercent: 112, duration: 1, stagger: .09 }, "<.05")
      .from(".hv-main", { drawSVG: "0%", duration: 1.6, ease: "power2.inOut" }, "<.2")
      .from(".hv-br", { drawSVG: "0%", duration: .9, stagger: .12 }, "-=.7")
      .from(".lead", { y: 20, autoAlpha: 0, duration: .7 }, "-=1.2")
      .from(".cta>*", { y: 18, autoAlpha: 0, duration: .6, stagger: .08 }, "-=.9")
      .from(".trust li", { y: 14, autoAlpha: 0, duration: .5, stagger: .08 }, "-=.6")
      .from(".hero-board", { yPercent: 60, autoAlpha: 0, duration: .9 }, "-=.7");
    /* блики золота бегут по жиле — тихая жизнь после входа */
    if (window.MotionPathPlugin) $$(".hv-glints circle").forEach(function (c, i) {
      G.set(c, { autoAlpha: 0 });
      G.timeline({ repeat: -1, delay: 3 + i * 2.6, repeatDelay: 4 + i })
        .to(c, { autoAlpha: 1, duration: .5 })
        .to(c, { motionPath: { path: "#vMain", align: "#vMain", alignOrigin: [.5, .5] }, duration: 5.5, ease: "sine.inOut" }, 0)
        .to(c, { autoAlpha: 0, duration: .6 }, 4.9);
    });
    /* медленный «вдох» фото и параллакс */
    G.to(".hp-mask img", { scale: 1.06, duration: 22, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 });
    G.to(".hero-ph", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    if (FINE) {
      var qx = G.quickTo(".hero-vein", "x", { duration: 1.4, ease: "power3" }), qy = G.quickTo(".hero-vein", "y", { duration: 1.4, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * 18); qy((e.clientY / innerHeight - .5) * 12); });
    }
    /* сцена-разрез: лампа на scrub */
    var lp = { p: 0 };
    G.to(lp, { p: 1, ease: "none", onUpdate: function () { setLamp(lampFromProgress(lp.p)); }, scrollTrigger: { trigger: ".steps", start: "top 60%", end: "bottom 60%", scrub: .8 } });
    /* фото в шагах: лёгкий параллакс внутри скошенной рамки */
    $$(".st-ph img,.dep-ph img,.life-a img").forEach(function (im) { G.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
    /* дорога: машина идёт от Таксимо к Ирокинде */
    var rp = { p: 0 };
    G.fromTo(".rd-line", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: ".road-map", start: "top 80%", end: "bottom 35%", scrub: .6 } });
    G.to(rp, { p: 1, ease: "none", onUpdate: function () { setRoad(rp.p); }, scrollTrigger: { trigger: ".road-map", start: "top 80%", end: "bottom 35%", scrub: .6 } });
    var ro = { p: 0 };
    G.to(ro, { p: 1, ease: "none", onUpdate: function () { setRoute(ro.p); }, scrollTrigger: { trigger: ".route-l", start: "top 85%", end: "bottom 55%", scrub: .5 } });
    /* разделы-«листы» мягко наезжают */
    G.from(".plan", { y: 60, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".plan", start: "top 90%" } });
  }
  if (d.readyState === "complete") start(); else addEventListener("load", start);
})();
