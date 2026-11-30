/* Юграавиа: вход hero, курс взлёта 058°, курсор-восьмигранник, кнопки, бегунок меню, прогресс, параллакс, подсветка карточек. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {}, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var NS = "http://www.w3.org/2000/svg";
  function el(n, a, p) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; }

  /* шкала компаса: штрихи через 10°, подписи сторон света */
  var tk = d.querySelector(".c-ticks");
  if (tk) for (var a = 0; a < 360; a += 5) {
    var r = a * Math.PI / 180, s = Math.sin(r), c = -Math.cos(r), L = a % 30 === 0, r1 = 236, r2 = L ? 214 : 226;
    el("line", { x1: s * r1, y1: c * r1, x2: s * r2, y2: c * r2, "class": L ? "l" : "" }, tk);
    if (a % 90 === 0) { var t = el("text", { x: s * 196, y: c * 196 + 4, "text-anchor": "middle" }, tk); t.textContent = ["С", "В", "Ю", "З"][a / 90]; }
  }
  /* огни приближения на схеме полосы: 900 м с обоих курсов */
  var ap = d.querySelector(".appr");
  if (ap) for (var i = 0; i < 6; i++) { el("circle", { cx: 150 - i * 22, cy: 85, r: 4 - i * .3 }, ap); el("circle", { cx: 850 + i * 22, cy: 85, r: 4 - i * .3 }, ap); }

  /* кнопки: заливка из точки входа, перекат текста (механика 21st Rolling Text — дубль снизу) */
  $$(".btn").forEach(function (b) {
    var f = d.createElement("i"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f);
    if (b.hasAttribute("data-roll")) {
      var tn = [].slice.call(b.childNodes).filter(function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0];
      if (tn) { var w = d.createElement("span"), i2 = d.createElement("span"), txt = tn.nodeValue.trim(); w.className = "roll"; i2.textContent = txt; i2.setAttribute("data-t", txt); w.appendChild(i2); b.replaceChild(w, tn); }
    }
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--fx", (e.clientX - r.left) + "px"); b.style.setProperty("--fy", (e.clientY - r.top) + "px"); b.style.setProperty("--fs", Math.ceil(Math.hypot(r.width, r.height) / 5)); });
  });

  /* подсветка карточек «Перед вылетом» скользит к наведённой (механика 21st Hover Effect, id 1071) */
  $$("[data-glide]").forEach(function (g) {
    var gl = g.querySelector(".glide"), out = 0;
    function go(t) { clearTimeout(out); g.style.setProperty("--gx", t.offsetLeft + "px"); g.style.setProperty("--gy", t.offsetTop + "px"); g.style.setProperty("--gw", t.offsetWidth + "px"); g.style.setProperty("--gh", t.offsetHeight + "px"); g.classList.add("has-glide"); }
    $$(".act", g).forEach(function (a) { a.addEventListener("pointerenter", function () { go(a); }); a.addEventListener("focus", function () { go(a); }); });
    g.addEventListener("pointerleave", function () { out = setTimeout(function () { g.classList.remove("has-glide"); }, 200); });
    g.addEventListener("focusout", function (e) { if (!g.contains(e.relatedTarget)) g.classList.remove("has-glide"); });
  });

  /* spotlight за курсором */
  $$("[data-spot]").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) + "px"); c.style.setProperty("--y", (e.clientY - r.top) + "px"); }); });

  /* меню: бегунок под текущим разделом */
  var nav = d.querySelector(".hdr nav"), run = nav && nav.querySelector(".runner"), links = nav ? $$("a", nav) : [];
  function mark(a) { links.forEach(function (x) { x.classList.toggle("on", x === a); }); if (run && a) { run.style.setProperty("--rx", a.offsetLeft + 10 + "px"); run.style.setProperty("--rw", a.offsetWidth - 20 + "px"); } else if (run) run.style.setProperty("--rw", "0px"); }
  var secs = links.map(function (a) { return d.querySelector(a.hash); });
  /* прогресс чтения + текущий раздел, только при изменении */
  var pr = d.querySelector(".progress"), lastP = -1, lastA;
  function onScroll() {
    var h = root.scrollHeight - innerHeight, p = h > 0 ? Math.round(scrollY / h * 1000) / 1000 : 0;
    if (p !== lastP) { lastP = p; pr.style.setProperty("--p", p); }
    var cur = null; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = links[i]; });
    if (cur !== lastA) { lastA = cur; mark(cur); }
  }
  var tick = false; addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; onScroll(); }); } }, { passive: true }); onScroll();
  addEventListener("resize", function () { mark(lastA); });

  /* демо-форма: состояние «отправляем» */
  var form = d.querySelector("[data-demo-form]");
  if (form) form.addEventListener("submit", function () { var b = form.querySelector(".send"); b && b.classList.add("busy"); }, true);

  /* курсор: восьмигранник знака, метка курса поворачивается по направлению движения */
  if (FINE && !REDUCED) {
    var cur = d.querySelector(".cur"), dot = cur.querySelector(".cur-d"), ring = cur.querySelector(".cur-r"), lab = cur.querySelector(".cur-l");
    root.classList.add("has-cur");
    var mx = -100, my = -100, rx = -100, ry = -100, ang = 0, tang = 0, id = 0;
    function loop() {
      rx += (mx - rx) * .2; ry += (my - ry) * .2; var da = ((tang - ang + 540) % 360) - 180; ang += da * .15;
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px) rotate(" + ang.toFixed(1) + "deg)";
      lab.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      id = Math.abs(mx - rx) + Math.abs(my - ry) + Math.abs(da) > .3 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      var dx = e.clientX - mx, dy = e.clientY - my; if (dx * dx + dy * dy > 9) tang = Math.atan2(dx, -dy) * 180 / Math.PI;
      mx = e.clientX; my = e.clientY; dot.style.transform = "translate(" + mx + "px," + my + "px)"; if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    function state(e) {
      var t = e.target.closest && e.target.closest("a,button,label,.ruler,figure,.mk"); cur.className = "cur"; lab.textContent = "";
      if (!t) return;
      if (t.matches(".ruler")) { cur.classList.add("drag", "lab"); lab.textContent = "← время →"; }
      else if (t.matches("a[href^='tel:']")) { cur.classList.add("big"); lab.textContent = "Позвонить"; }
      else if (t.matches(".mk")) { cur.classList.add("lab"); lab.textContent = t.title; }
      else if (t.matches("figure")) cur.classList.add("pic");
      else if (t.matches("a[href^='http']")) { cur.classList.add("big"); lab.textContent = "Открыть"; }
      else cur.classList.add("big");
    }
    d.addEventListener("pointerover", state);
    d.addEventListener("pointerleave", function () { mx = my = -100; });
  }

  /* вход и сцены на GSAP */
  function seen() { try { sessionStorage.setItem("ugra-seen", 1); } catch (e) {} }
  function start() {
    var cu = d.querySelector(".curtain");
    if (!window.gsap || REDUCED) { cu && cu.remove(); seen(); return; }
    gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);
    var first = !root.classList.contains("seen"); seen();
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (first && cu) {
      tl.to(cu.querySelector("i"), { scaleX: 1, duration: .45, ease: "power2.inOut" })
        .to(cu, { clipPath: "inset(0 0 100% 0)", duration: .5, ease: "power3.inOut", onComplete: function () { cu.remove(); } });
    } else if (cu) cu.remove();
    var h1 = d.querySelector(".h1"), sp = SplitText.create(h1, { type: "lines", mask: "lines" });
    tl.from(".hero-photo img", { scale: 1.1, filter: "blur(6px)", duration: 1.6, ease: "power2.out" }, first ? .55 : 0)
      .from(sp.lines, { yPercent: 110, duration: .9, stagger: .09 }, "<.15")
      .from(".eyebrow,.lead", { y: 18, opacity: 0, duration: .6, stagger: .08 }, "<.25")
      .from(".hero .cta>*", { y: 16, opacity: 0, duration: .5, stagger: .07 }, "<.2")
      .from(".trust li", { y: 14, opacity: 0, duration: .5, stagger: .06 }, "<.15")
      .from(".c-oct", { drawSVG: 0, duration: 1.2, ease: "power2.inOut" }, .5 + (first ? .4 : 0))
      .from(".c-ticks line", { opacity: 0, duration: .02, stagger: .006 }, "<")
      .from(".c-strip", { scaleY: 0, transformOrigin: "50% 50%", duration: .7 }, "<.4")
      .from(".c-axis", { drawSVG: 0, duration: .7 }, "<.2")
      .from(".c-num,.c-ticks text,.c-read", { opacity: 0, duration: .4 }, "<.2")
      .from(".c-climb", { drawSVG: 0, duration: 1.1, ease: "power1.inOut" }, "<")
      .fromTo(".c-plane", { motionPath: { path: "#climb", align: "#climb", alignOrigin: [.5, .5], autoRotate: true, start: 0, end: 0 } },
        { motionPath: { path: "#climb", align: "#climb", alignOrigin: [.5, .5], autoRotate: true, start: 0, end: 1 }, duration: 1.3, ease: "power2.in" }, "<");
    // тихая жизнь: шкала медленно «дышит», самолёт раз в 90 с повторяет взлёт
    gsap.to(".c-read", { opacity: .45, duration: 3, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 4 });
    gsap.timeline({ repeat: -1, delay: 6, repeatDelay: 84 }).fromTo(".c-plane", { motionPath: { path: "#climb", align: "#climb", alignOrigin: [.5, .5], autoRotate: true, start: 0, end: 0 } },
      { motionPath: { path: "#climb", align: "#climb", alignOrigin: [.5, .5], autoRotate: true, start: 0, end: 1 }, duration: 6, ease: "power1.in" });
    // параллакс фото hero по курсору и при прокрутке
    var ph = d.querySelector(".hero-photo"), cp = d.querySelector(".compass");
    if (FINE) {
      var qx = gsap.quickTo(ph, "x", { duration: 1.2, ease: "power3" }), qy = gsap.quickTo(ph, "y", { duration: 1.2, ease: "power3" });
      var cx = gsap.quickTo(cp, "x", { duration: 1.4, ease: "power3" });
      d.querySelector(".hero").addEventListener("pointermove", function (e) { var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; qx(x * -12); qy(y * -8); cx(x * 14); });
    }
    gsap.to(".hero-photo img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    // заголовки секций по строкам
    d.fonts.ready.then(function () {
      $$("h2:not([data-split])").forEach(function (h) {
        var s = SplitText.create(h, { type: "lines", mask: "lines" });
        gsap.from(s.lines, { yPercent: 110, duration: .9, stagger: .08, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 85%", once: true } });
      });
    });
    // полоса: разметка рисуется, огни приближения бегут к торцам
    gsap.from(".rw-c", { drawSVG: "50% 50%", duration: 1.4, ease: "power2.inOut", scrollTrigger: { trigger: ".rw", start: "top 80%", once: true } });
    gsap.from(".dim", { drawSVG: 0, duration: 1, scrollTrigger: { trigger: ".rw", start: "top 80%", once: true } });
    var lights = $$(".appr circle"); if (lights.length) gsap.to(lights, { opacity: .25, duration: .25, stagger: { each: .12, from: "end", repeat: -1, yoyo: true }, repeatDelay: 1.2 });
    // фото «об аэропорте»: параллакс внутри рамки
    $$("[data-par]").forEach(function (im) { gsap.fromTo(im, { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
    ScrollTrigger.refresh();
  }
  if (d.readyState === "complete") start(); else addEventListener("load", start);
})();
