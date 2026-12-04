/* «Колмар» — поведение страницы. Кристалл первого экрана — в crystal.js. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RMq = matchMedia("(prefers-reduced-motion: reduce)"), RM = RMq.matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G) { G.registerPlugin.apply(G, [ST, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean)); }

  /* текст кнопок для переката: оборачиваем в span */
  $$(".roll").forEach(function (r) { if (!r.firstElementChild) { var s = d.createElement("span"); s.innerHTML = r.innerHTML; r.innerHTML = ""; r.appendChild(s); } });
  /* заливка кнопки из точки входа мыши */
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px"); }); });

  /* фон первого экрана: видео играет только когда видно и без reduced motion */
  var vid = $(".cx-v");
  function vidUpd(v) { if (!vid) return; if (v && !RMq.matches && !(window.KIT && KIT.still) && !d.hidden) { var p = vid.play(); p && p.catch(function () {}); } else vid.pause(); }
  if (vid) { new IntersectionObserver(function (e) { vidUpd(e[0].isIntersecting); }).observe($(".cx")); d.addEventListener("kit:still", function () { vidUpd(true); }); RMq.addEventListener && RMq.addEventListener("change", function () { vidUpd(true); }); }
  /* фон дрейфует за мышью */
  if (FINE && !RM) addEventListener("pointermove", function (e) { var bg = $(".cx-bg"); bg.style.setProperty("--bx", (e.clientX / innerWidth - .5) * -14 + "px"); bg.style.setProperty("--by", (e.clientY / innerHeight - .5) * -10 + "px"); }, { passive: true });

  /* если модуль 3D не загрузился (старый браузер) — статичная версия */
  setTimeout(function () { if (window.KOL_GL === undefined) $(".cx").classList.add("static"); }, 4000);

  /* ПРЕРОЛЛ (≈2,3 с, только первый заход за сессию): угольная пыль стягивается в пирамиду треугольников
     логотипа, проявляется логотип, пирамида раскрывается и уходит в 3D-кристалл первого экрана.
     «Пропустить» — кнопка, клик по заставке, Esc. Без JS, при reduced motion и с ?nointro — нет. */
  function preroll(done) {
    try { sessionStorage.setItem("kolmar-intro", 1); } catch (e) {}
    var ov = d.createElement("div"); ov.className = "intro";
    ov.innerHTML = '<canvas aria-hidden="true"></canvas><img class="in-logo" src="img/logo-white.png" alt="" width="325" height="59"><button type="button" class="in-skip">Пропустить</button>';
    d.body.appendChild(ov); root.classList.remove("intro");
    var cv = ov.firstChild, g = cv.getContext("2d"), logo = $(".in-logo", ov), skipB = $(".in-skip", ov);
    var dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, mob = W < 760;
    cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);
    /* пирамида как в логотипе: 5 рядов треугольников, центр — там же, где кристалл */
    var S = Math.min(W, H) * (mob ? .42 : .3), s = S / 5, th = s * .866, top = H / 2 - S * .866 / 2 - (mob ? 0 : 20), tris = [];
    for (var r = 0; r < 5; r++) for (var c = 0; c <= r; c++) { var x = W / 2 - r * s / 2 + c * s, y = top + r * th; tris.push([x, y, x + s / 2, y + th, x - s / 2, y + th]); }
    logo.style.top = top + S * .866 + 26 + "px";
    var N = mob ? 420 : 900, P = [], COL = ["#5C6078", "#9AA6D6", "#CBD2F2", "#3A3D4E"];
    for (var i = 0; i < N; i++) {
      var t = tris[i % tris.length], a = Math.random(), b = Math.random(); if (a + b > 1) { a = 1 - a; b = 1 - b; }
      var ang = Math.random() * 6.283, rad = Math.max(W, H) * (.35 + Math.random() * .5);
      P.push({ sx: W / 2 + Math.cos(ang) * rad, sy: H / 2 + Math.sin(ang) * rad * .7, tx: t[0] + a * (t[2] - t[0]) + b * (t[4] - t[0]), ty: t[1] + a * (t[3] - t[1]) + b * (t[5] - t[1]), dl: Math.random() * 380, sz: .8 + Math.random() * 1.8, c: COL[i % 4], sw: (Math.random() - .5) * 120 });
    }
    var t0 = performance.now(), called = false, gone = false, id = 0;
    function fire() { if (!called) { called = true; done(); } }
    function end() { if (gone) return; gone = true; cancelAnimationFrame(id); fire(); ov.style.transition = "opacity .25s"; ov.style.opacity = 0; setTimeout(function () { ov.remove(); }, 280); removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") end(); }
    skipB.addEventListener("click", function (e) { e.stopPropagation(); end(); }); ov.addEventListener("click", end); addEventListener("keydown", esc);
    var ease = function (k) { return 1 - Math.pow(1 - k, 3); };
    (function frame(now) {
      var t = now - t0, out = Math.min(1, Math.max(0, (t - 1700) / 600));
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      g.translate(W / 2, H / 2); g.scale(1 + out * 1.4, 1 + out * 1.4); g.translate(-W / 2, -H / 2); g.globalAlpha = 1 - out;
      for (var i = 0; i < N; i++) { var p = P[i], k = ease(Math.min(1, Math.max(0, (t - p.dl) / 1000))), sw = Math.sin(k * 3.14) * p.sw;
        g.fillStyle = p.c; g.fillRect(p.sx + (p.tx - p.sx) * k + sw, p.sy + (p.ty - p.sy) * k - sw * .4, p.sz, p.sz); }
      var fill = Math.min(1, Math.max(0, (t - 1050) / 380));
      if (fill > 0) tris.forEach(function (q, j) { g.globalAlpha = (1 - out) * fill * (j === 0 ? 1 : .88); g.fillStyle = j === 0 ? "#E1142B" : "#CBD2F2"; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.lineTo(q[4], q[5]); g.closePath(); g.fill(); });
      logo.style.opacity = Math.min(1, Math.max(0, (t - 1150) / 350)) * (1 - out * 2);
      ov.style.backgroundColor = "rgba(11,11,14," + (1 - out) + ")";
      if (t >= 1700) fire();
      if (t >= 2300) { gone = true; ov.remove(); removeEventListener("keydown", esc); return; }
      id = requestAnimationFrame(frame);
    })(t0);
  }
  var started = false;
  function intro() {
    if (started) return; started = true;
    if (!G || RM) return;
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".cx-bg", { opacity: 0, scale: 1.18, duration: 2.2, ease: "power2.out" })
      .from(".cx-gl", { opacity: 0, scale: .7, duration: 1.8 }, "<.2")
      .from(".kicker > *", { y: 16, opacity: 0, stagger: .05, duration: .8 }, "<.3")
      .from(".h1-a > span", { yPercent: 110, duration: 1.2 }, "<.05")
      .from(".h1-b > span", { yPercent: -110, duration: 1.2 }, "<.08")
      .from(".lead, .hero-act > *, .hint, .viz-tag", { y: 22, opacity: 0, stagger: .07, duration: .9 }, "<.35")
      .fromTo(".hdr", { yPercent: -100 }, { yPercent: 0, y: 0, duration: .9, clearProps: "transform,translate" }, "<");
  }
  if (root.classList.contains("intro") && !RM) preroll(intro);
  else { root.classList.remove("intro"); if (d.readyState === "complete") intro(); else addEventListener("load", intro); }

  /* прогресс чтения */
  var pr = $(".progress");
  function prog() { var h = root.scrollHeight - innerHeight; pr.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener("scroll", prog, { passive: true }); prog();

  /* меню: бегунок под текущим разделом */
  var nav = $(".nav"), runner = $(".runner"), links = $$(".nav > a"), cur = null;
  function place(a) { if (!a || innerWidth <= 1060) return; var r = a.getBoundingClientRect(), n = nav.getBoundingClientRect(); runner.style.setProperty("--rl", r.left - n.left + 11 + "px"); runner.style.setProperty("--rw", r.width - 22 + "px"); }
  var secs = links.map(function (a) { return d.querySelector(a.hash); });
  function spy() { var y = innerHeight * .35, hit = null; secs.forEach(function (s, i) { if (!s || i === 0) return; var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) hit = links[i]; });
    if (!hit && $(".cx").getBoundingClientRect().bottom > y) hit = $(".cx").classList.contains("facts-on") ? links[0] : null;
    if (hit !== cur) { links.forEach(function (a) { a.classList.toggle("is-cur", a === hit); }); cur = hit; if (hit) place(hit); else runner.style.setProperty("--rw", "0px"); } }
  addEventListener("scroll", spy, { passive: true }); addEventListener("resize", function () { place(cur); }); spy();
  links.forEach(function (a) { a.addEventListener("pointerenter", function () { place(a); }); });
  nav.addEventListener("pointerleave", function () { if (cur) place(cur); else runner.style.setProperty("--rw", "0px"); });
  /* «Цифры» ведут к первой грани */
  links[0].addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); var c = $(".cx"); if (c.classList.contains("static")) { $("#facts").scrollIntoView(); return; } $(".fc-next") && null; var r = c.getBoundingClientRect(), y = scrollY + r.top + (.17 + .5 / 7 * .79) * (r.height - innerHeight); if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y); else scrollTo({ top: y, behavior: RM ? "auto" : "smooth" }); }, true);
  $$('a[href="#facts"]').forEach(function (a) { if (a !== links[0]) a.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); links[0].click(); }, true); });

  /* курсор: треугольник-грань с инерцией; над кристаллом — «лупа гранильщика» */
  if (FINE && !RM) (function () {
    var c = $(".cur"), tag = $(".cur-tag"), x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, ang = 0, id = 0, lastT = "", over = null;
    function loop() { rx += (x - rx) * .17; ry += (y - ry) * .17; ang += .25 + Math.abs(x - rx) * .02;
      c.style.setProperty("--dx", x + "px"); c.style.setProperty("--dy", y + "px"); c.style.setProperty("--rx", rx + "px"); c.style.setProperty("--ry", ry + "px"); c.style.setProperty("--ra", ang.toFixed(1) + "deg");
      id = Math.abs(x - rx) + Math.abs(y - ry) > .3 || c.classList.contains("is-gem") ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY; var t = e.target, a = t.closest && t.closest("a,button,label,[data-cur],input,select,textarea");
      var gem = false, st = $(".cx-stage").getBoundingClientRect();
      if (!a && t.closest && t.closest(".cx-stage")) { var cx = st.left + st.width / 2, cy = st.top + st.height / 2; gem = Math.hypot(x - cx, y - cy) < Math.min(st.width, st.height) * .28 && !$(".cx").classList.contains("facts-on"); }
      c.classList.toggle("is-link", !!a && !/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); c.classList.toggle("is-gem", gem);
      c.classList.toggle("on-light", !!(t.closest && t.closest(".sheet")) && !a);
      var lbl = gem ? "Грань" : a ? (a.getAttribute("data-cur") || "") : "";
      if (a && !lbl && a.tagName === "A") lbl = a.href.indexOf("tel:") === 0 ? "Позвонить" : a.href.indexOf("mailto:") === 0 ? "Написать" : "Открыть";
      if (lbl !== lastT) { tag.textContent = lbl; lastT = lbl; } c.classList.toggle("has-tag", !!lbl);
      if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.style.opacity = 0; }); d.addEventListener("pointerenter", function () { c.style.opacity = 1; });
  })();

  /* микро: spotlight и наклон */
  $$(".spot").forEach(function (el) { el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--sx", e.clientX - r.left + "px"); el.style.setProperty("--sy", e.clientY - r.top + "px"); }); });
  if (FINE && !RM) $$(".tilt").forEach(function (el) {
    el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--ty", ((e.clientX - r.left) / r.width - .5) * 6 + "deg"); el.style.setProperty("--tx", ((e.clientY - r.top) / r.height - .5) * -6 + "deg"); });
    el.addEventListener("pointerleave", function () { el.style.setProperty("--tx", "0deg"); el.style.setProperty("--ty", "0deg"); });
  });

  /* параллакс фото */
  if (G && ST && !RM) {
    $$(".work-ph img, .gk-ph img, .route-ph img").forEach(function (img) { G.fromTo(img, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: "none", scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
    G.from(".strata li", { x: 80, opacity: 0, stagger: .06, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: ".strata", start: "top 85%" } });
  }

  /* вкладки рынка (механика Segmented Tabs 21st.dev: скользящий бегунок + подсветка под курсором) */
  (function () {
    var seg = $(".seg"); if (!seg) return; var tabs = $$("[role=tab]", seg);
    function thumb(b, pre) { seg.style.setProperty("--" + pre + "l", b.offsetLeft + "px"); seg.style.setProperty("--" + pre + "w", b.offsetWidth + "px"); }
    function sel(b, focus) { tabs.forEach(function (t) { var on = t === b; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; d.getElementById(t.getAttribute("aria-controls")).hidden = !on; }); thumb(b, "t"); if (focus) b.focus(); }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { sel(t); });
      t.addEventListener("pointerenter", function () { thumb(t, "h"); });
      t.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (k) { e.preventDefault(); sel(tabs[(i + k + tabs.length) % tabs.length], true); } });
    });
    var fit = function () { thumb($("[aria-selected=true]", seg), "t"); }; fit(); addEventListener("resize", fit); d.fonts && d.fonts.ready.then(fit);
  })();

  /* график добычи (Инвесторам → Ключевые показатели) */
  (function () {
    var box = $(".ch-bars"); if (!box) return;
    var Y = [2019, 2020, 2021, 2022, 2023, 2024, 2025], I = [3.6, 1.7, 5.2, 7.3, 7.3, 8, 7.2], D = [4.9, 4.8, 5.8, 5.1, 4.3, 5, 3.2], show = { i: 1, d: 1 }, MAX = 13.5;
    box.innerHTML = Y.map(function (y, k) { return '<div class="cb"><span class="cb-y">' + y + '</span><span class="cb-s d"></span><span class="cb-s i"></span><b class="cb-v"></b></div>'; }).join("");
    var cols = $$(".cb", box);
    function draw() { cols.forEach(function (c, k) { var vi = show.i ? I[k] : 0, vd = show.d ? D[k] : 0, s = vi + vd; $(".cb-s.i", c).style.height = vi / MAX * 86 + "%"; $(".cb-s.d", c).style.height = vd / MAX * 86 + "%"; $(".cb-v", c).textContent = s ? String(Math.round(s * 10) / 10).replace(".", ",") : "—"; }); }
    draw();
    if (!RM) { box.classList.add("pre"); new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); cols.forEach(function (c, k) { $$(".cb-s", c).forEach(function (s) { s.style.transitionDelay = k * 70 + "ms"; }); }); box.classList.remove("pre"); } }, { threshold: .4 }).observe(box); }
    $$(".ch-key").forEach(function (b) { b.addEventListener("click", function () { var k = b.dataset.k; if (show[k] && !show[k === "i" ? "d" : "i"]) return; show[k] = !show[k]; b.setAttribute("aria-pressed", !!show[k]); b.classList.toggle("is-on", !!show[k]); cols.forEach(function (c) { $$(".cb-s", c).forEach(function (s) { s.style.transitionDelay = "0ms"; }); }); draw(); }); });
  })();

  /* путь угля: линия рисуется по прокрутке, вагон едет по ней, этапы синхронны; клик по этапу — прокрутка к нему */
  (function () {
    var sec = $(".route"); if (!sec) return; var steps = $$(".step", sec), pts = $$(".rm-pt", sec), PT = [0, .12, .3, .58, .78, 1];
    var grid = $(".rm-grid"), s = ""; for (var gx = 0; gx <= 1000; gx += 100) s += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="805"/>'; for (var gy = 0; gy <= 805; gy += 100) s += '<line x1="0" y1="' + gy + '" x2="1000" y2="' + gy + '"/>'; grid.innerHTML = s;
    var on = -1;
    function setP(p) { var i = 0; steps.forEach(function (st, k) { if (p >= +st.dataset.p - .06) i = k; }); if (i !== on) { on = i; steps.forEach(function (st, k) { st.classList.toggle("is-on", k === i); }); } pts.forEach(function (pt, k) { pt.classList.toggle("is-on", p >= PT[k] - .01); }); }
    var wag = $(".rm-wagon"), line = $("#rmline");
    if (G && ST && window.DrawSVGPlugin && window.MotionPathPlugin && !RM && innerWidth > 760) {
      var tl = G.timeline({ scrollTrigger: { trigger: sec, start: "top 60%", end: "bottom 80%", scrub: .6, onUpdate: function (self) { setP(self.progress); } } });
      tl.fromTo(line, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none" }, 0)
        .to(wag, { motionPath: { path: line, align: line, alignOrigin: [.5, .5], autoRotate: true }, ease: "none" }, 0);
      steps.forEach(function (st) { $("button", st).addEventListener("click", function () { var t = tl.scrollTrigger, y = t.start + (t.end - t.start) * +st.dataset.p; if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: "smooth" }); }); });
    } else {
      wag.setAttribute("transform", "translate(897.9 744.2)"); setP(1); on = -1;
      steps.forEach(function (st) { $("button", st).addEventListener("click", function () { on = -1; setP(+st.dataset.p); }); });
      setP(0); pts.forEach(function (pt) { pt.classList.add("is-on"); });
    }
  })();

  /* история: кнопки листания */
  (function () { var s = $(".strata"); if (!s) return; function by(k) { s.scrollBy({ left: k * s.clientWidth * .8, behavior: RM ? "auto" : "smooth" }); } $(".hc-prev").addEventListener("click", function () { by(-1); }); $(".hc-next").addEventListener("click", function () { by(1); }); $$("li", s).forEach(function (li, i) { li.style.setProperty("--h", (i % 4) * 8 + "px"); }); })();

  /* карта по клику: Яндекс-виджет грузится только после нажатия */
  $$(".mapbtn").forEach(function (b) { b.addEventListener("click", function () { var box = b.parentNode, ll = box.dataset.ll, f = d.createElement("iframe"); f.src = "https://yandex.ru/map-widget/v1/?ll=" + ll + "&z=16&pt=" + ll + ",pm2rdm"; f.title = "Карта: " + box.parentNode.querySelector(".off-t").textContent; f.loading = "lazy"; box.appendChild(f); b.remove(); }); });

  /* демо-форма: состояние «отправляем» перед итогом kit */
  $$("form[data-demo-form]").forEach(function (f) { f.addEventListener("submit", function () { f.classList.add("sending"); setTimeout(function () { f.classList.remove("sending"); }, 600); }, true); });
})();
