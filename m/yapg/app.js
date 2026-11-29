/* АО «Ямалпромгеофизика» — концепция. Hero (каротажная лента + волны ВСП), сцена «один ствол — пять методов», курсор, кнопки.
   Механики из 21st.dev, перенесённые в vanilla: Tabs с бегунком и направленной сменой панелей (ddoemonn/tabs, id 23570),
   Spotlight с кольцом по кромке (kevingirelli/spotlight, id 35180 / 47560), Text Roll по буквам (soralabs/text-roll, id 19844),
   Rolling Text — барабан цифр (hyperiux/rolling-text, id 26070). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var K = window.KIT || {}, mq = function (q) { return matchMedia(q); };
  var RM = mq("(prefers-reduced-motion: reduce)"), FINEQ = mq("(hover:hover) and (pointer:fine)");
  var REDUCED = RM.matches, FINE = FINEQ.matches, G = window.gsap;
  RM.addEventListener && RM.addEventListener("change", function () { location.reload(); }); // живое переключение: собираем страницу заново в нужном режиме
  if (G) { G.registerPlugin(ScrollTrigger); window.DrawSVGPlugin && G.registerPlugin(DrawSVGPlugin); window.MotionPathPlugin && G.registerPlugin(MotionPathPlugin); window.SplitText && G.registerPlugin(SplitText); }

  /* ---------- шторка (раз в сеанс) ---------- */
  var cur = $(".curtain"), curtainDelay = 0;
  if (cur && !root.classList.contains("seen") && !REDUCED) {
    curtainDelay = .55;
    setTimeout(function () { cur.classList.add("off"); try { sessionStorage.setItem("yapg-seen", 1); } catch (e) {} setTimeout(function () { cur.remove(); }, 800); }, 750);
  } else if (cur) cur.remove();

  /* ---------- прогресс чтения ---------- */
  var bar = $(".progress i"), tick = false, lastP = -1;
  function prog() { tick = false; var h = root.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, scrollY / h) : 0; if (Math.abs(p - lastP) > .001) { bar.style.transform = "scaleX(" + p.toFixed(4) + ")"; lastP = p; } }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(prog); } }, { passive: true }); prog();

  /* ---------- меню: подсветка раздела бегунком ---------- */
  var links = $$(".menu a"), runner = $(".runner");
  function mark(a) { links.forEach(function (l) { l.classList.toggle("on", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
    if (runner) { if (a) { runner.style.width = a.offsetWidth - 24 + "px"; runner.style.transform = "translateX(" + (a.offsetLeft + 12) + "px)"; } else runner.style.width = 0; } }
  var secMap = links.map(function (a) { return [a, $(a.hash)]; }).filter(function (x) { return x[1]; });
  var spy = new IntersectionObserver(function () {
    var y = innerHeight * .35, hit = null;
    secMap.forEach(function (x) { var r = x[1].getBoundingClientRect(); if (r.top <= y && r.bottom > y) hit = x[0]; });
    mark(hit);
  }, { rootMargin: "-35% 0px -64% 0px" });
  secMap.forEach(function (x) { spy.observe(x[1]); });

  /* ---------- кнопки: перекат текста по буквам (21st Text Roll) и заливка из точки входа ---------- */
  $$("[data-roll]").forEach(function (b) {
    var t = b.textContent.trim().replace(/\s+/g, " "); b.setAttribute("aria-label", t);
    var w = d.createElement("span"); w.className = "roll"; w.setAttribute("aria-hidden", "true");
    t.split("").forEach(function (c, i) { var s = d.createElement("span"); if (c === " ") { s.className = "sp"; } else { s.className = "ch"; s.textContent = c; s.style.setProperty("--i", i); } w.appendChild(s); });
    b.textContent = ""; b.appendChild(w);
  });
  $$(".btn").forEach(function (b) {
    var f = d.createElement("i"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.insertBefore(f, b.firstChild);
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      var far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)); b.style.setProperty("--fx", x + "px"); b.style.setProperty("--fy", y + "px"); b.style.setProperty("--fs", (far / 5 + 1).toFixed(1)); });
  });

  /* ---------- курсор «отметка глубины» ---------- */
  (function cursor() {
    var c = $(".cur"); if (!c || !FINE || REDUCED) return;
    var dot = $(".cur-dot", c), m = $(".cur-mark", c), lab = $("b", c), tx = -100, ty = -100, x = tx, y = ty, id = 0;
    function loop() { x += (tx - x) * .2; y += (ty - y) * .2; m.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; dot.style.transform = "translate(" + tx + "px," + ty + "px)"; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, a = t.closest && t.closest("a,button,[data-cur],select,label"), z = t.closest && t.closest("[data-cur-zone]");
      c.classList.toggle("dark", !!(t.closest && t.closest('[data-theme="night"]')));
      c.classList.toggle("is-link", !!a); c.classList.toggle("is-photo", !a && z && z.dataset.curZone === "photo"); c.classList.toggle("is-scene", !a && z && z.dataset.curZone === "scene");
      if (a) { var l = a.getAttribute("data-cur") || (a.tagName === "A" ? "Открыть" : a.getAttribute("role") === "tab" ? "Метод" : "Нажать"); if (lab.textContent !== l) lab.textContent = l.replace(/&nbsp;/g, " "); }
    }, { passive: true });
    addEventListener("pointerdown", function () { c.classList.add("is-down"); }); addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("mouseleave", function () { tx = ty = -100; if (!id) loop(); });
  })();

  /* ---------- Spotlight по карточкам (21st Spotlight: две CSS-переменные за кадр, тач пропускаем) ---------- */
  $$(".spot").forEach(function (el) {
    var f = 0;
    el.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var cx = e.clientX, cy = e.clientY; cancelAnimationFrame(f);
      f = requestAnimationFrame(function () { var r = el.getBoundingClientRect(); el.style.setProperty("--sx", cx - r.left + "px"); el.style.setProperty("--sy", cy - r.top + "px"); }); });
  });

  /* ---------- барабан цифр (21st Rolling Text): в разметке настоящее число ---------- */
  function reel(el) {
    var txt = el.textContent, h = el.getBoundingClientRect().height; if (!h) return;
    el.setAttribute("aria-label", txt); el.textContent = "";
    var box = d.createElement("span"); box.setAttribute("aria-hidden", "true"); box.style.cssText = "display:inline-flex;overflow:hidden;height:1em;line-height:1;vertical-align:baseline";
    var cols = [];
    txt.split("").forEach(function (ch, i) {
      var col = d.createElement("span"); col.style.cssText = "display:flex;flex-direction:column;line-height:1";
      if (/\d/.test(ch)) { var n = 10 + (i * 7 % 10) + +ch; for (var k = 0; k <= n; k++) { var s = d.createElement("span"); s.textContent = k % 10; col.appendChild(s); } cols.push([col, n, i]); }
      else col.textContent = ch;
      box.appendChild(col);
    });
    el.appendChild(box);
    cols.forEach(function (c) { c[0].animate([{ transform: "translateY(0)" }, { transform: "translateY(" + -c[1] + "em)" }], { duration: 1500 + c[2] * 220, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }); });
    setTimeout(function () { el.textContent = txt; el.removeAttribute("aria-label"); }, 1500 + cols.length * 220 + 300);
  }
  if (!REDUCED) { var rio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { rio.unobserve(e.target); reel(e.target); } }); }, { threshold: .7 }); $$("[data-reel]").forEach(function (e) { rio.observe(e); }); }

  /* ---------- волны ВСП от буровой на фото ---------- */
  (function ripple() {
    var cv = $(".ripple"), img = $(".hero-img"); if (!cv || !img || !K.raf) return;
    var ctx = cv.getContext("2d"), W = 0, H = 0, cx = 0, cy = 0, dpr = Math.min(devicePixelRatio || 1, 1.5);
    function size() { var r = cv.getBoundingClientRect(), ir = img.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var s = Math.max(ir.width / 2000, ir.height / 1263), dw = 2000 * s, dh = 1263 * s, ox = (ir.width - dw) * .5, oy = (ir.height - dh) * .45;
      cx = ir.left - r.left + ox + 1004 * s; cy = ir.top - r.top + oy + 700 * s; }
    size(); addEventListener("resize", size);
    K.raf(cv, function (t) {
      ctx.clearRect(0, 0, W, H); if (W < 20) return;
      var period = 4200, life = 12600, maxR = Math.max(W, H) * .7;
      for (var k = 0; k < 3; k++) {
        var age = (t + k * period) % life, p = age / life, r = 14 + p * maxR, a = (1 - p) * (1 - p) * .55;
        if (REDUCED) { r = 60 + k * 130; a = .28 - k * .07; }
        ctx.beginPath(); ctx.ellipse(cx, cy, r, r * .26, 0, 0, Math.PI * 2); ctx.strokeStyle = "rgba(226,163,59," + a.toFixed(3) + ")"; ctx.lineWidth = 1.4; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy, 3, 0, 7); ctx.fillStyle = "rgba(226,163,59,.9)"; ctx.fill();
    }, 30);
  })();

  /* ---------- каротажная лента ---------- */
  (function strip() {
    var fig = $(".strip"), cv = $(".strip-cv"); if (!cv || !K.raf) return;
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), readY = -1, vert = true;
    var cols = ["#5FBF83", "#E2A33B", "#D2654B"];
    function f(k, z) { // детерминированная «кривая» по глубине z, условная
      if (k === 0) return .5 + .22 * Math.sin(z * .021) + .12 * Math.sin(z * .057 + 1) + .06 * Math.sin(z * .13 + 2);
      if (k === 1) { var b = Math.sin(z * .011 + .5) > .55 ? .3 : 0; return .3 + b + .1 * Math.sin(z * .043) + .05 * Math.sin(z * .17); }
      var spike = Math.max(0, Math.sin(z * .009 + 2)); return .18 + .55 * Math.pow(spike, 9) + .05 * Math.sin(z * .09);
    }
    function size() { var r = cv.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); vert = H >= W * .8; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    K.raf(cv, function (t) {
      ctx.clearRect(0, 0, W, H); if (W < 20) return;
      var off = t * .022, L = vert ? H : W, tw = (vert ? W : H) / 3;
      ctx.strokeStyle = "rgba(228,236,231,.08)"; ctx.lineWidth = 1;
      for (var g = -(off % 32); g < L; g += 32) { ctx.beginPath(); if (vert) { ctx.moveTo(0, g); ctx.lineTo(W, g); } else { ctx.moveTo(g, 0); ctx.lineTo(g, H); } ctx.stroke(); }
      for (var j = 1; j < 3; j++) { ctx.beginPath(); if (vert) { ctx.moveTo(j * tw, 0); ctx.lineTo(j * tw, H); } else { ctx.moveTo(0, j * tw); ctx.lineTo(W, j * tw); } ctx.strokeStyle = "rgba(228,236,231,.16)"; ctx.stroke(); }
      for (var k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.strokeStyle = cols[k]; ctx.lineWidth = 1.6;
        for (var s = 0; s <= L; s += 3) { var v = f(k, s + off) * (tw - 16) + 8 + k * tw; if (vert) { s ? ctx.lineTo(v, s) : ctx.moveTo(v, s); } else { var yy = H - v; s ? ctx.lineTo(s, yy) : ctx.moveTo(s, yy); } }
        ctx.stroke();
      }
      if (readY >= 0) {
        ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.setLineDash([4, 4]); ctx.beginPath(); if (vert) { ctx.moveTo(0, readY); ctx.lineTo(W, readY); } else { ctx.moveTo(readY, 0); ctx.lineTo(readY, H); } ctx.stroke(); ctx.setLineDash([]);
        for (var q = 0; q < 3; q++) { var vv = f(q, readY + off) * (tw - 16) + 8 + q * tw; ctx.beginPath(); if (vert) ctx.arc(vv, readY, 4, 0, 7); else ctx.arc(readY, H - vv, 4, 0, 7); ctx.fillStyle = cols[q]; ctx.fill(); }
      }
    }, 30);
    fig.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); readY = vert ? e.clientY - r.top : e.clientX - r.left; if (readY < 0 || readY > (vert ? H : W)) readY = -1; });
    fig.addEventListener("pointerleave", function () { readY = -1; });
  })();

  /* ---------- бегущая строка от скорости прокрутки ---------- */
  (function band() {
    var tr = $(".band-track"); if (!tr || !K.raf || REDUCED) return;
    var x = 0, v = 0, lastY = scrollY, half = 0;
    function m() { half = tr.scrollWidth / 2; } m(); addEventListener("resize", m);
    K.raf(tr, function (t, dt) { var dy = scrollY - lastY; lastY = scrollY; v = v * .9 + dy * .5; var sp = (40 + Math.abs(v) * 6) * (dt / 1000) * (v < -1 ? -1 : 1); x -= sp; if (half) { if (-x > half) x += half; if (x > 0) x -= half; } tr.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)"; }, 60);
  })();

  /* ---------- сцена: один ствол — пять методов ---------- */
  var scene = $(".scene"), tabs = $$('[role="tab"]', scene), panes = $$('[role="tabpanel"]', scene), ind = $(".tabs-ind", scene), snum = $(".snum b", scene), step = 0, tl = null, st = null, dots = [];
  function placeInd() { var b = tabs[step - 1]; if (b && ind) { ind.style.width = b.offsetWidth + "px"; ind.style.transform = "translateX(" + b.offsetLeft + "px)"; } }
  function setStep(n, focus) {
    n = Math.max(1, Math.min(5, n)); if (n === step) return; var dir = n > step ? "in-r" : "in-l"; step = n;
    scene.setAttribute("data-step", n);
    tabs.forEach(function (b, i) { var on = i === n - 1; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    panes.forEach(function (p, i) { var on = i === n - 1; p.hidden = !on; p.classList.toggle("is-on", on); p.classList.remove("in-l", "in-r"); if (on && !REDUCED) { void p.offsetWidth; p.classList.add(dir); } });
    snum.textContent = n; placeInd();
    dots.forEach(function (tw) { tw.paused(n !== 1 || REDUCED); });
  }
  function go(n, focus) {
    n = Math.max(1, Math.min(5, n));
    if (st) { var y = st.start + (st.end - st.start) * ((n - 1 + .82) / 5); if (K.lenis) K.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: REDUCED ? "auto" : "smooth" }); setStep(n, focus); }
    else { setStep(n, focus); if (tl) tl.tweenTo(n - 1 + .8, { duration: 1.4, ease: "power2.inOut" }); }
  }
  tabs.forEach(function (b, i) { b.addEventListener("click", function () { go(i + 1); }); });
  $(".tabs", scene).addEventListener("keydown", function (e) {
    var k = e.key, n = k === "ArrowRight" ? step + 1 : k === "ArrowLeft" ? step - 1 : k === "Home" ? 1 : k === "End" ? 5 : 0;
    if (!n) return; e.preventDefault(); go(n > 5 ? 1 : n < 1 ? 5 : n, true);
  });
  $$(".snav", scene).forEach(function (b) { b.addEventListener("click", function () { var n = step + +b.dataset.dir; go(n > 5 ? 1 : n < 1 ? 5 : n); }); });
  setStep(1); addEventListener("resize", placeInd); d.fonts && d.fonts.ready.then(placeInd);

  function buildScene() {
    if (!G || REDUCED || !window.DrawSVGPlugin || !window.MotionPathPlugin) return;
    scene.classList.add("gs");
    var q = function (s) { return $$(s, scene); };
    dots = q(".mud-dots circle").map(function (c, i) { var tw = G.to(c, { motionPath: { path: "#mud", align: "#mud", alignOrigin: [.5, .5] }, duration: 7, ease: "none", repeat: -1 }); tw.progress(i / 6); return tw; });
    tl = G.timeline({ paused: true, defaults: { ease: "none" } });
    tl.fromTo(".mud", { drawSVG: "0%" }, { drawSVG: "100%", duration: .5 }, 0)
      .fromTo(q(".sensors circle"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .2, stagger: .07, ease: "back.out(2)" }, .2)
      .fromTo(".m2 .cable", { drawSVG: "0%" }, { drawSVG: "100%", duration: .3 }, 1)
      .fromTo(".probe", { x: 300, y: 170 }, { motionPath: { path: "#probePath", align: "#probePath", alignOrigin: [.5, .5] }, duration: .6, immediateRender: true }, 1.15)
      .fromTo(".logcurve", { drawSVG: "0%" }, { drawSVG: "100%", duration: .6 }, 1.15)
      .fromTo(q(".wave"), { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", duration: .35, stagger: .12 }, 2)
      .fromTo(q(".ray"), { drawSVG: "0%" }, { drawSVG: "100%", duration: .25, stagger: .1 }, 2.25)
      .fromTo(q(".geo path"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .12, stagger: .1, ease: "back.out(2)" }, 2.4)
      .fromTo(".perf", { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: .25 }, 3)
      .fromTo(q(".shots path"), { drawSVG: "0%" }, { drawSVG: "100%", duration: .3 }, 3.25)
      .fromTo(".inflow", { opacity: 0, x: 0 }, { opacity: 1, duration: .2 }, 3.5)
      .fromTo(".tab", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .25 }, 4)
      .fromTo(q(".tab-grid"), { opacity: 0 }, { opacity: 1, duration: .15 }, 4.1)
      .fromTo(q(".tc"), { drawSVG: "0%" }, { drawSVG: "100%", duration: .4, stagger: .1 }, 4.15)
      .to({}, { duration: .25 }, 4.75);
    var mm = G.matchMedia();
    mm.add("(min-width: 901px) and (min-height: 600px)", function () {
      st = ScrollTrigger.create({ trigger: scene, start: "top top", end: "+=" + Math.round(innerHeight * 4), pin: true, scrub: .8, animation: tl, invalidateOnRefresh: true,
        onUpdate: function (s) { setStep(Math.min(5, Math.floor(s.progress * 5 * .999) + 1)); } });
      return function () { st = null; };
    });
    mm.add("(max-width: 900px), (max-height: 599px)", function () {
      tl.progress(0); ScrollTrigger.create({ trigger: scene, start: "top 70%", once: true, onEnter: function () { tl.tweenTo(step - 1 + .8, { duration: 1.6, ease: "power2.inOut" }); } });
    });
  }

  /* ---------- hero: вход и тихая жизнь ---------- */
  function hero() {
    if (!G || REDUCED) return;
    var tl = G.timeline({ delay: curtainDelay, defaults: { ease: "expo.out" } });
    tl.fromTo(".hero-pic", { scale: 1.12, filter: "brightness(.45)" }, { scale: 1, filter: "brightness(1)", duration: 2.6, ease: "power2.out", clearProps: "filter" }, 0)
      .from(".eyebrow", { y: 14, opacity: 0, duration: .8 }, .25);
    if (window.SplitText) { var sp = SplitText.create(".hero-h", { type: "lines", mask: "lines", linesClass: "hl" }); tl.from(sp.lines, { yPercent: 110, duration: 1.2, stagger: .1, ease: "power4.out" }, .35); }
    tl.from(".hero-lead", { y: 18, opacity: 0, duration: 1 }, .95)
      .from(".hero .cta .btn", { y: 16, opacity: 0, duration: .8, stagger: .08 }, 1.2)
      .from(".trust li", { y: 14, opacity: 0, duration: .8, stagger: .1 }, 1.45)
      .fromTo(".strip", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.5, ease: "power3.inOut", clearProps: "clipPath" }, .9);
    G.to(".hero-media", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    if (FINE) {
      var qx = G.quickTo(".hero-pic", "x", { duration: 1.4, ease: "power3.out" }), qy = G.quickTo(".hero-pic", "y", { duration: 1.4, ease: "power3.out" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -20); qy((e.clientY / innerHeight - .5) * -12); });
    }
  }

  /* ---------- видео-луп hero: грузится только при движении, без saveData; пауза вне экрана, на скрытой вкладке и по «Остановить анимацию»; нет файла — остаётся фото ---------- */
  (function video() {
    var v = $(".hero-video"), hero = $(".hero"); if (!v || !hero) return;
    var c = navigator.connection, save = c && (c.saveData || /2g/.test(c.effectiveType || ""));
    if (REDUCED || save || !K.onView) { v.remove(); return; }
    var on = false, src = false;
    function upd() { if (!src || !v.isConnected) return; if (on && !d.hidden && !K.still) { var p = v.play(); p && p.catch(function () {}); } else v.pause(); }
    v.addEventListener("error", function () { v.remove(); }, true);
    v.addEventListener("playing", function () { v.classList.add("vid-on"); }, { once: true });
    K.onView(hero, function (vis) {
      on = vis;
      if (vis && !src) { src = true; var s = d.createElement("source"); s.src = v.dataset.src; s.type = "video/mp4"; s.addEventListener("error", function () { v.remove(); }); v.appendChild(s); v.preload = "auto"; v.load(); }
      upd();
    });
    d.addEventListener("visibilitychange", upd); d.addEventListener("kit:still", upd);
  })();

  function start() { hero(); buildScene(); if (window.ScrollTrigger) ScrollTrigger.refresh(); }
  if (d.readyState === "complete") start(); else addEventListener("load", start);
})();
