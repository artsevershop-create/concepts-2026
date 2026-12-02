/* АО «Гидроэлектромонтаж» — концепция. Шторка, кино-первый экран, курсор-импульс, кнопки, «Далее», карта-граф с током по линиям. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var RM = matchMedia("(prefers-reduced-motion: reduce)");
  var REDUCED = RM.matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  if (G) G.registerPlugin.apply(G, [ST, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));
  // живое переключение reduced motion: пересобираем страницу
  if (RM.addEventListener) RM.addEventListener("change", function () { location.reload(); });

  /* ---------- шторка: только первый визит, ≤ 1 с ---------- */
  var cur = $(".curtain"), seen = root.classList.contains("seen");
  try { sessionStorage.setItem("gem-seen", "1"); } catch (e) {}
  if (cur) {
    if (seen || REDUCED || !G) cur.remove();
    else G.timeline({ onComplete: function () { cur.remove(); } })
      .from(cur.querySelector("img"), { opacity: 0, y: 8, duration: .3, ease: "power2.out" })
      .to(cur.querySelector("i"), { scaleX: 1, duration: .4, ease: "power2.inOut" }, "<.05")
      .to(cur, { clipPath: "inset(0 0 100% 0)", duration: .5, ease: "expo.inOut" }, "+=.05");
  }

  /* ---------- первый экран: оркестрованный вход ≤ 3,5 с ---------- */
  (function hero() {
    if (!G || REDUCED) return;
    var h = $(".hero-h"), lines = [];
    if (window.SplitText) lines = new SplitText(h, { type: "lines", linesClass: "ln", mask: "lines" }).lines;
    G.timeline({ delay: seen ? .05 : .85, defaults: { ease: "expo.out" } })
      .fromTo(".film", { clipPath: "inset(18% 12% 18% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" })
      .from(".shot.is-on img", { scale: 1.25, duration: 2.4 }, "<")
      .from(".hero-kicker", { opacity: 0, y: 12, duration: .7 }, .5)
      .from(lines.length ? lines : h, { yPercent: 110, opacity: lines.length ? 1 : 0, duration: 1.2, stagger: .1 }, .6)
      .from(".lead", { opacity: 0, y: 18, duration: .9 }, 1.25)
      .from(".hero-cta > *", { opacity: 0, y: 18, duration: .8, stagger: .08 }, 1.35)
      .from(".hero-cap", { opacity: 0, duration: .8 }, 1.6)
      .from(".sg-base", { drawSVG: "0%", duration: 1.4, ease: "power2.inOut" }, 1.2);
  })();

  /* тихая жизнь: смена кадров, параллакс за мышью и при прокрутке */
  var shots = $$(".shot"), caps = ["открытое распределительное устройство подстанции", "плотина гидроэлектростанции, ночь"], si = 0;
  if (!REDUCED && shots.length > 1) setInterval(function () {
    if (d.hidden || K.still || scrollY > innerHeight) return;
    shots[si].classList.remove("is-on"); si = (si + 1) % shots.length; shots[si].classList.add("is-on");
    $(".cap-i").textContent = "0" + (si + 1); $(".cap-t").textContent = caps[si];
    if (G) G.fromTo(shots[si].querySelector("img"), { scale: 1.12 }, { scale: 1, duration: 7, ease: "none" });
  }, 7000);
  if (G && ST && !REDUCED) {
    G.to(".film", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.to(".hero-in", { yPercent: -12, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });
  }
  if (FINE && !REDUCED && G) {
    var fx = G.quickTo(".film", "x", { duration: 1.4, ease: "power3" }), fy = G.quickTo(".film-glow", "y", { duration: 1.6, ease: "power3" });
    $(".hero").addEventListener("pointermove", function (e) { fx((e.clientX / innerWidth - .5) * -18); fy((e.clientY / innerHeight - .5) * 40); });
  }

  /* ---------- курсор: точка; по клику расходится импульс ---------- */
  var C = $(".cur");
  if (C && FINE && !REDUCED) {
    root.classList.add("has-cur");
    var dot = $(".cur-dot", C), ring = $(".cur-ring", C), tag = $(".cur-tag", C);
    var mx = -100, my = -100, rx = -100, ry = -100, id = 0, label = "";
    var loop = function () {
      rx += (mx - rx) * .2; ry += (my - ry) * .2;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      id = Math.abs(mx - rx) + Math.abs(my - ry) > .2 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest && e.target.closest("[data-cur],a,button,input,select,textarea,label");
      var field = !!t && t.matches("input,textarea,select");
      var txt = t && !field && !t.matches("label") ? (t.getAttribute("data-cur") || "") : "";
      C.classList.toggle("is-text", field); C.classList.toggle("is-hot", !!t && !field);
      if (txt !== label) { label = txt; tag.textContent = txt; C.classList.toggle("has-tag", !!txt); }
    }, { passive: true });
    d.addEventListener("pointerleave", function () { C.classList.add("off"); });
    d.addEventListener("pointerenter", function () { C.classList.remove("off"); });
    addEventListener("pointerdown", function (e) {
      var p = d.createElement("i"); p.className = "cur-pulse"; p.style.left = e.clientX + "px"; p.style.top = e.clientY + "px";
      d.body.appendChild(p); setTimeout(function () { p.remove(); }, 950);
    });
  }

  /* ---------- кнопки: заливка из точки входа ---------- */
  $$(".btn").forEach(function (b) {
    function at(e) { var r = b.getBoundingClientRect(); b.style.setProperty("--fx", (e.clientX - r.left) + "px"); b.style.setProperty("--fy", (e.clientY - r.top) + "px"); }
    b.addEventListener("pointerenter", at); b.addEventListener("pointerleave", at);
  });

  /* ---------- прогресс, «Далее», бегунок меню ---------- */
  var bar = $(".progress i"), next = $(".next"), nn = $(".next-n"), nt = $(".next-t"), tk = false;
  var links = $$('.nav a[href^="#"]'), runner = $(".runner");
  var secs = links.map(function (a) { return { a: a, s: d.querySelector(a.hash) }; }).filter(function (x) { return x.s; });
  function onScroll() {
    tk = false; var h = root.scrollHeight - innerHeight, y = scrollY;
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, y / h) : 0).toFixed(4) + ")";
    var idx = -1; secs.forEach(function (x, i) { if (x.s.getBoundingClientRect().top < innerHeight * .45) idx = i; });
    var nx = secs[idx + 1];
    if (next) { next.classList.toggle("on", y > innerHeight * .6 && !!nx); if (nx) { nn.textContent = ("0" + (idx + 2)).slice(-2); nt.textContent = "Далее: " + nx.a.textContent; } }
    var curA = idx >= 0 && secs[idx].s.getBoundingClientRect().bottom > innerHeight * .45 ? secs[idx].a : null;
    links.forEach(function (l) { l.classList.toggle("is-cur", l === curA); if (l === curA) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
    if (runner) { if (curA) { runner.style.opacity = 1; runner.style.width = curA.offsetWidth + "px"; runner.style.transform = "translateX(" + curA.offsetLeft + "px)"; } else runner.style.opacity = 0; }
  }
  addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* ---------- spotlight у строк ---------- */
  if (FINE) $$(".lic-list li, .work-list li").forEach(function (li) {
    li.addEventListener("pointermove", function (e) { var r = li.getBoundingClientRect(); li.style.setProperty("--x", (e.clientX - r.left) + "px"); li.style.setProperty("--y", (e.clientY - r.top) + "px"); });
  });

  /* ---------- фото: раскрытие маской и параллакс ---------- */
  if (G && ST && !REDUCED) {
    [[".wide", ".wide img"], [".hist-ph", ".hist-ph img"], [".car-ph", ".car-ph img"]].forEach(function (p) {
      G.fromTo(p[0], { clipPath: "inset(14% 10% 14% 10%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: p[0], start: "top 95%", end: "top 25%", scrub: true } });
      G.fromTo(p[1], { yPercent: -10, scale: 1.15 }, { yPercent: 6, scale: 1, ease: "none", scrollTrigger: { trigger: p[0], start: "top bottom", end: "bottom top", scrub: true } });
    });
    G.from(".firsts-row li", { y: 80, opacity: 0, stagger: .12, ease: "power3.out", duration: 1.1, scrollTrigger: { trigger: ".firsts-row", start: "top 85%" } });
  }

  /* =========================================================
     Карта присутствия как граф: ток бежит от Благовещенска
     ========================================================= */
  var svg = $("#map"); if (!svg) return;
  // координаты узлов — сетка точечной карты (dotted-map, Меркатор, 28–146° в. д.)
  var N = {
    blag:    { p: [110, 78], n: "Благовещенск", s: "центральный офис · ул. Пионерская, 204", a: "end" },
    khab:    { p: [119, 81], n: "Хабаровск", s: "филиал · ул. Дзержинского, 65, офис 1106", step: 1 },
    artem:   { p: [116, 90], n: "Артём", s: "Приморский филиал · Портовая ул., 39А", step: 1 },
    talakan: { p: [114, 78], n: "Талакан", s: "производственная база · Бурейская ГЭС рядом", step: 2 },
    sayan:   { p: [70, 73], n: "Саяногорск", s: "производственная база · Саяно-Шушенская ГЭС рядом", step: 2 },
    moscow:  { p: [11, 68], n: "Москва", s: "Московский филиал · Научный проезд, 19; база в Пушкино", step: 3 },
    novovor: { p: [12, 77], n: "Нововоронеж", s: "Нововоронежский филиал · Заводской проезд, 3", step: 3 },
    svob:    { p: [111, 76], n: "Свободный", s: "космодром «Восточный», АГПЗ, АГХК" },
    vlad:    { p: [115, 90], n: "Владивосток", s: "остров Русский, «Владивосток — Промпарк»" },
    partiz:  { p: [117, 90], n: "Партизанский р-н", s: "ПС 110 кВ «Екатериновка» и «ХФЗ»" }
  };
  // кадры камеры: город держим правее текста
  var VB = ["88 69.5 40 25", "86 68 46 28.75", "32 47 90 56.25", "-62 8 200 125", "-8 3 230 143.75"];
  var VBM = "0 22 131 81.9";
  var ru = $(".d-ru", svg), ot = $(".d-other", svg), arcsG = $(".arcs", svg), flowsG = $(".flows", svg), pinsG = $(".pins", svg), halo = $(".halo", svg), say = $("#map-say");
  var B = N.blag.p, keys = Object.keys(N);
  function el(tag, at, parent) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  keys.forEach(function (k) {
    var o = N[k], x = o.p[0], y = o.p[1];
    if (k !== "blag") {
      var dx = x - B[0], dy = y - B[1], len = Math.hypot(dx, dy), bend = Math.min(.28 * len, 22);
      var cx = (x + B[0]) / 2 + (dy / len) * bend, cy = (y + B[1]) / 2 - Math.abs(dx / len) * bend;
      var dd = "M" + B[0] + " " + B[1] + "Q" + cx.toFixed(2) + " " + cy.toFixed(2) + " " + x + " " + y;
      o.arc = el("path", { d: dd, class: "arc" + (o.step ? "" : " arc--obj") }, arcsG);
      o.fg = el("path", { d: dd, class: "flow-g" }, flowsG);
      o.fl = el("path", { d: dd, class: "flow" }, flowsG);
      o.len = o.arc.getTotalLength(); o.draw = 0;
    }
    var g = el("g", { class: "pin" + (o.step || k === "blag" ? "" : " pin--obj"), "data-k": k, transform: "translate(" + x + " " + y + ")" }, pinsG);
    el("path", { d: "M0 0h0", class: "pin-ring", "vector-effect": "non-scaling-stroke" }, g);
    el("path", { d: "M0 0h0", class: "pin-dot", "vector-effect": "non-scaling-stroke" }, g);
    var t = el("text", {}, g); t.setAttribute("class", "pin-t"); t.textContent = o.n;
    o.g = g; o.t = t;
  });
  var spark = el("path", { d: "M0 0h0", class: "pin-dot", "vector-effect": "non-scaling-stroke", style: "stroke:#fff;stroke-width:9px;opacity:0" }, svg);

  // одна функция кадра: толщины в экранных пикселях, рисование дуг, бегущий ток
  var U = 1, phase = 0;
  function fit() {
    var vb = svg.viewBox.baseVal, r = svg.getBoundingClientRect(), w = r.width || 1, h = r.height || 1;
    U = Math.max(vb.width / w, vb.height / h); // slice: берём больший масштаб
    var fs = (innerWidth < 700 ? 12 : 14) * U;
    ru.style.strokeWidth = ot.style.strokeWidth = Math.min(10, Math.max(1.1, .44 / U)).toFixed(2) + "px";
    arcsG.setAttribute("stroke-width", (1.2 * U).toFixed(4));
    halo.setAttribute("r", (Math.max(14, 160 * U)).toFixed(2));
    keys.forEach(function (k) {
      var o = N[k], t = o.t, a = o.a || "start";
      t.setAttribute("font-size", fs.toFixed(3)); t.setAttribute("stroke-width", (6 * U).toFixed(3));
      var right = Math.min(vb.x + vb.width, vb.x + vb.width / 2 + (w * U) / 2);
      if (a === "start" && o.p[0] + 10 * U + t.getComputedTextLength() > right) a = "end";
      t.setAttribute("text-anchor", a); t.setAttribute("x", (a === "end" ? -1 : 1) * 10 * U); t.setAttribute("y", fs * .35);
      if (!o.arc) return;
      o.arc.style.strokeDasharray = o.len + " " + o.len; o.arc.style.strokeDashoffset = (o.len * (1 - o.draw)).toFixed(3);
      var dash = 5 * U, gap = 26 * U, vis = o.draw > .98 || o.lit ? 1 : 0;
      [o.fl, o.fg].forEach(function (p, j) { p.style.strokeDasharray = dash + " " + gap; p.style.strokeDashoffset = (-phase * U * (o.len > 40 ? 1.6 : 1)).toFixed(3); p.style.strokeWidth = ((j ? 7 : 2.2) * U).toFixed(4); p.style.opacity = vis * (j ? .28 : 1); });
    });
  }
  addEventListener("resize", fit);

  var activeStep = -1;
  function showStep(s) {
    if (s === activeStep) return; activeStep = s;
    keys.forEach(function (k) { var o = N[k]; o.g.classList.toggle("lbl", k === "blag" || o.step === s); o.g.classList.toggle("on", k === "blag" || (!!o.step && o.step <= s)); });
    var c = s === 0 ? "blag" : keys.filter(function (k) { return N[k].step === s; })[0];
    if (c) say.textContent = N[c].n + " · " + N[c].s;
    $$(".step").forEach(function (a, i) { a.classList.toggle("is-on", i === s); });
  }

  var mq = matchMedia("(min-width: 901px)"), scene = !!(G && ST && !REDUCED && mq.matches);
  mq.addEventListener && mq.addEventListener("change", function () { location.reload(); });
  if (scene) {
    svg.setAttribute("viewBox", VB[0]); showStep(0);
    var st = { a: 0 };
    var tl = G.timeline({ defaults: { ease: "none" }, onUpdate: fit });
    // время таймлайна = экраны прокрутки: вступление 0–1, шаг k — около 1+k, объекты — после 5
    var H = (($(".geo-flow").offsetHeight - innerHeight) / innerHeight) || 5.7;
    tl.fromTo(".tilt", { rotateX: 34, scale: 1.18, transformPerspective: 1400 }, { rotateX: 12, scale: 1.05, duration: 1.2, ease: "power1.out" }, 0)
      .to(svg, { attr: { viewBox: VB[1] }, duration: .6 }, 1.4)
      .to([N.khab, N.artem], { draw: 1, duration: .7, stagger: .15 }, 1.5)
      .to(svg, { attr: { viewBox: VB[2] }, duration: .7, ease: "power2.inOut" }, 2.4)
      .to([N.talakan, N.sayan], { draw: 1, duration: .7, stagger: .2 }, 2.7)
      .to(svg, { attr: { viewBox: VB[3] }, duration: .7, ease: "power2.inOut" }, 3.4)
      .to(".tilt", { rotateX: 0, scale: 1, duration: 1 }, 3.4)
      .to([N.moscow, N.novovor], { draw: 1, duration: .8, stagger: .15 }, 3.7)
      .to(svg, { attr: { viewBox: VB[4] }, duration: .6, ease: "power2.inOut" }, 4.75)
      .to({}, { duration: .01 }, Math.max(5.4, H));
    ST.create({ trigger: ".geo-flow", start: "top top", end: "bottom bottom", scrub: .8, animation: tl });
    $$(".step").forEach(function (a, i) { ST.create({ trigger: a, start: "top 55%", end: "bottom 55%", onToggle: function (e) { if (e.isActive) showStep(i); } }); });
    ST.create({ trigger: ".objects", start: "top 60%", onEnter: function () { activeStep = -1; keys.forEach(function (k) { N[k].g.classList.toggle("lbl", k === "blag"); }); say.textContent = "Объекты по годам · выберите строку"; }, onLeaveBack: function () { showStep(3); } });
  } else {
    svg.setAttribute("viewBox", VBM); svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    keys.forEach(function (k) { var o = N[k]; if (o.step) o.draw = 1; o.g.classList.toggle("on", !!o.step || k === "blag"); o.g.classList.toggle("lbl", k === "blag"); });
    $$(".step").forEach(function (a) { a.classList.add("is-on"); });
  }
  // ток по линиям: ~30 fps, только пока карта видна (KIT.raf засыпает сам)
  if (K.raf && !REDUCED) K.raf(svg, function (t, dt) { phase += dt * .014; fit(); });
  else fit();

  /* ручное управление: импульс от Благовещенска к выбранному узлу */
  var busy = null;
  function pick(k, b) {
    var o = N[k];
    if (!o) { say.textContent = "ВСТО‑2 · трасса нефтепровода — без одной точки на схеме"; return; }
    say.textContent = o.n + " · " + o.s;
    keys.forEach(function (q) { N[q].g.classList.toggle("sel", q === k); if (b) N[q].g.classList.toggle("lbl", q === k || q === "blag"); });
    o.g.classList.add("on");
    if (o.arc) { o.arc.classList.add("shown"); o.lit = true; }
    if (!G || REDUCED) { if (o.arc) o.draw = 1; fit(); return; }
    if (busy) busy.kill();
    busy = G.timeline({ onUpdate: fit });
    if (o.arc && o.draw < 1) busy.to(o, { draw: 1, duration: .7, ease: "power2.inOut" });
    if (o.arc) busy.set(spark, { opacity: 1 }).to(spark, { motionPath: { path: o.arc, align: o.arc, alignOrigin: [.5, .5] }, duration: .9, ease: "power2.inOut" }, o.draw < 1 ? .25 : 0).to(spark, { opacity: 0, duration: .2 });
    busy.fromTo(o.g.querySelector(".pin-ring"), { opacity: 1, strokeWidth: 12 }, { opacity: 0, strokeWidth: 64, duration: 1, ease: "power2.out" }, o.arc ? ">-.25" : 0);
  }
  $$("[data-node]").forEach(function (b) {
    var k = b.getAttribute("data-node"), list = !!b.closest(".obj-list");
    b.addEventListener("click", function () { pick(k, true); $$(".obj-list button").forEach(function (x) { x.classList.toggle("is-sel", x === b); }); });
    if (list && FINE) b.addEventListener("pointerenter", function () { keys.forEach(function (q) { N[q].g.classList.toggle("hov", q === k); }); });
  });
  var ol = $(".obj-list"); if (ol) ol.addEventListener("pointerleave", function () { keys.forEach(function (q) { N[q].g.classList.remove("hov"); }); });
  $$(".pin").forEach(function (g) { g.addEventListener("click", function () { pick(g.getAttribute("data-k"), true); }); });
})();

/* ---------- Офис и филиалы: схема по координатам геокодера + синхронный список + карта по клику ---------- */
(function () {
  "use strict";
  var d = document, svg = d.getElementById("offmap"), data = d.getElementById("geo-data"); if (!svg || !data) return;
  var NS = "http://www.w3.org/2000/svg", items = JSON.parse(data.textContent);
  var LON0 = 30, LON1 = 140, LAT1 = 60;
  // равнопромежуточная проекция с поправкой на широту 50°: 1° долготы = 1000/110 ед., 1° широты = это / cos 50°
  var SX = 1000 / (LON1 - LON0), SY = SX / Math.cos(50 * Math.PI / 180);
  function P(lon, lat) { return [(lon - LON0) * SX, (LAT1 - lat) * SY + 10]; }
  function el(t, a, p) { var e = d.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  var grat = svg.querySelector(".grat"), lines = svg.querySelector(".olines"), pts = svg.querySelector(".opts");
  for (var lo = 40; lo <= 130; lo += 10) { var x = P(lo, 0)[0]; el("line", { x1: x, x2: x, y1: 0, y2: 300 }, grat); var t = el("text", { x: x + 4, y: 292, class: "gl" + (lo % 20 ? " gl--odd" : "") }, grat); t.textContent = lo + "°"; }
  for (var la = 45; la <= 55; la += 5) { var y = P(0, la)[1]; el("line", { x1: 0, x2: 1000, y1: y, y2: y }, grat); var t2 = el("text", { x: 520, y: y + 14, class: "gl gl--lat" }, grat); t2.textContent = la + "° с. ш."; }
  var hub = items.filter(function (i) { return i.k === "blag"; })[0], H = P(hub.lon, hub.lat);
  var rows = [].slice.call(d.querySelectorAll(".orow")), G = {};
  items.forEach(function (it) {
    if (it.lat == null) return;
    var p = P(it.lon, it.lat);
    if (it !== hub) { var mx = (p[0] + H[0]) / 2, my = Math.min(p[1], H[1]) - Math.abs(p[0] - H[0]) * .12; el("path", { d: "M" + H[0] + " " + H[1] + "Q" + mx + " " + my + " " + p[0] + " " + p[1], class: "oline" }, lines); }
    var g = el("g", { class: "opt", tabindex: "0", role: "button", "aria-label": it.name + ": " + it.addr, "data-k": it.k, transform: "translate(" + p[0].toFixed(1) + " " + p[1].toFixed(1) + ")" }, pts);
    el("circle", { r: 16, class: "opt-halo" }, g); el("circle", { r: 6, class: "opt-dot" }, g);
    // подписи под точкой: линии сети уходят вверх, снизу свободно
    var L = { moscow: [10, 30, "start"], blag: [-16, 5, "end"], khab: [12, 34, "end"] }[it.k] || [10, 30, "start"];
    var lb = el("text", { class: "opt-t", x: L[0], y: L[1], "text-anchor": L[2] }, g); lb.textContent = { blag: "Благовещенск", khab: "Хабаровск", moscow: "Москва" }[it.k] || it.name;
    G[it.k] = g;
    g.addEventListener("click", function () { open(it.k, true); });
    g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(it.k, true); } });
  });
  function fitText() { var w = svg.getBoundingClientRect().width || 1000, s = 1000 / w; svg.style.setProperty("--fs", ((w < 600 ? 11 : 13) * s).toFixed(1) + "px"); svg.style.setProperty("--gs", (11 * s).toFixed(1) + "px"); }
  addEventListener("resize", fitText); fitText();
  function open(k, fromMap) {
    rows.forEach(function (r) { var on = r.getAttribute("data-k") === k; r.classList.toggle("is-on", on); r.querySelector(".orow-h").setAttribute("aria-expanded", on); });
    Object.keys(G).forEach(function (q) { G[q].classList.toggle("is-on", q === k); });
    if (fromMap) { var r = rows.filter(function (r) { return r.getAttribute("data-k") === k; })[0]; if (r) r.querySelector(".orow-h").focus({ preventScroll: true }); }
  }
  rows.forEach(function (r) {
    var k = r.getAttribute("data-k");
    r.querySelector(".orow-h").addEventListener("click", function () { open(k); });
    r.addEventListener("pointerenter", function () { if (G[k]) G[k].classList.add("hov"); });
    r.addEventListener("pointerleave", function () { if (G[k]) G[k].classList.remove("hov"); });
  });
  open("blag");
  // настоящая карта — только по нажатию, чтобы не тянуть чужие скрипты заранее
  var fr = d.getElementById("off-frame"), box = fr.querySelector(".off-frame-box"), ft = d.getElementById("off-frame-t");
  [].slice.call(d.querySelectorAll("[data-show]")).forEach(function (b) {
    b.addEventListener("click", function () {
      var it = items.filter(function (i) { return i.k === b.getAttribute("data-show"); })[0]; if (!it) return;
      box.textContent = "";
      var f = d.createElement("iframe"); f.title = "Яндекс Карты: " + it.name + ", " + it.addr; f.loading = "lazy"; f.allowFullscreen = true;
      f.src = "https://yandex.ru/map-widget/v1/?ll=" + it.lon + "," + it.lat + "&z=16&pt=" + it.lon + "," + it.lat + ",pm2rdm";
      box.appendChild(f); ft.textContent = it.name + " · " + it.addr; fr.hidden = false; open(it.k);
      fr.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
    });
  });
  fr.querySelector(".off-close").addEventListener("click", function () { box.textContent = ""; fr.hidden = true; });
})();
