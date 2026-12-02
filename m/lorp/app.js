/* ЛОРП — hero-кино, сцена «Маршрут» (Лена + Севморпуть, камера за судном), флот с фильтром, сезон навигации, курсор-бакен */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)");
  var RED = mqR.matches, NS = "http://www.w3.org/2000/svg";

  function start() {
    fleet(); season(); routeScene(); navRunner(); nextHint(); buttons(); spots(); cursor(); intro(); scrollLife();
    mqR.addEventListener("change", function (e) { RED = e.matches; });
  }

  /* ---------- сцена «Маршрут» ---------- */
  // проекция: широта/долгота → координаты схемы 980×440 (упрощённая, только для схемы)
  function P(lat, lon) { return [(lon - 36) * 7.1, (78.5 - lat) * 19]; }
  var RIVER = [[56.79,105.77],[57.3,106.9],[57.78,108.1],[58.6,109.6],[59.45,112.4],[59.63,112.74],[60.3,113.9],[60.72,114.9],[60.5,117.5],[60.37,120.43],[60.9,124.5],[61.48,129.12],[62.03,129.73],[63.2,129.2],[63.92,127.47],[65.3,125.0],[66.77,123.37],[68.5,124.3],[70.68,127.37],[71.6,127.2],[72.05,128.1],[71.64,128.87]];
  var WEST = [[71.64,128.87],[73.7,128],[74.1,121],[74.3,113.5],[76.9,107],[77.9,103],[76.6,95],[74.6,84],[73.8,74],[71.4,63],[70.2,55],[69.1,47],[68.2,43.6],[67.0,42.0],[66.0,41.4],[65.1,40.8],[64.54,40.54]];
  var EAST = [[71.64,128.87],[72.4,131.5],[72.7,137],[72.7,145],[72.1,152],[70.9,159.5],[70.2,165],[69.7,170.31]];
  var COAST = [[69.8,26],[69.3,33],[68.6,39],[67.3,41.2],[66.0,39.2],[64.6,40.2],[65.8,42.5],[66.7,44],[68.0,44.5],[68.6,47],[68.3,53],[68.8,58],[69.5,60],[68.9,66],[71.5,66.5],[72.8,69.2],[71.2,72.6],[72.9,75],[73.5,80.5],[73.9,87],[75.8,95],[77.7,104],[76.3,111],[74.9,113.5],[73.6,110],[73.0,113.5],[73.6,117.5],[73.1,120],[73.6,123],[73.4,126],[72.0,129.2],[71.4,131],[71.9,134],[71.4,138.5],[72.3,141],[72.0,147],[71.0,150.5],[71.3,154],[70.9,158],[69.6,161],[69.6,165],[69.8,170.5],[69.4,176],[69.0,240]];
  // [название, широта, долгота, линия, доля пути (0 — найти по линии), сдвиг подписи]
  var PINS = [["Усть‑Кут",56.79,105.77,"r",0,[10,14]],["Пеледуй",59.63,112.74,"r",-1,[-10,-6,"end"]],["Олёкминск",60.37,120.43,"r",-1,[8,16]],["Якутск",62.03,129.73,"r",-1,[10,6]],["Тикси",71.64,128.87,"r",1,[20,28]],["Хатангский залив",74.0,112.0,"w",-1,[0,26,"middle"]],["Архангельск",64.54,40.54,"w",1,[10,16]],["Певек",69.7,170.31,"e",1,[-6,30,"end"]]];

  function path(pts) { var s = ""; pts.forEach(function (p, i) { var q = P(p[0], p[1]); s += (i ? " L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); }); return s; }
  function smooth(pts) { // Catmull-Rom → кривые: русло и курс плавные
    var q = pts.map(function (p) { return P(p[0], p[1]); }), s = "M" + q[0][0].toFixed(1) + " " + q[0][1].toFixed(1);
    for (var i = 0; i < q.length - 1; i++) { var a = q[i - 1] || q[i], b = q[i], c = q[i + 1], e = q[i + 2] || c;
      s += " C" + (b[0] + (c[0] - a[0]) / 6).toFixed(1) + " " + (b[1] + (c[1] - a[1]) / 6).toFixed(1) + " " + (c[0] - (e[0] - b[0]) / 6).toFixed(1) + " " + (c[1] - (e[1] - b[1]) / 6).toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1); }
    return s;
  }
  function el(tag, attrs, parent) { var n = d.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }

  function routeScene() {
    var sec = $(".route"), svg = sec && $(".map", sec); if (!svg) return;
    var light = $(".route-light", sec), caps = $$(".route-caps li", sec), dots = $$(".route-dots i", sec), stage = $(".route-stage", sec);
    var defs = el("defs", {}, svg), f = el("filter", { id: "blur", x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs); el("feGaussianBlur", { stdDeviation: "6" }, f);
    var lg = el("radialGradient", { id: "landg", gradientUnits: "userSpaceOnUse", cx: P(64, 122)[0], cy: P(64, 122)[1], r: 520 }, defs); el("stop", { offset: "0", "stop-color": "#1A3560" }, lg); el("stop", { offset: "1", "stop-color": "#0B1B33" }, lg);
    var g = el("g", {}, svg), grat = "";
    [60, 65, 70, 75].forEach(function (lat) { var a = P(lat, 10), b = P(lat, 200); grat += "M" + a[0] + " " + a[1] + "H" + b[0]; });
    for (var lon = 20; lon <= 190; lon += 10) { var a = P(84, lon), b = P(36, lon); grat += "M" + a[0] + " " + a[1] + "V" + b[1]; }
    el("path", { class: "grat", d: grat }, g);
    el("path", { class: "land", d: path(COAST) + " L" + P(69.0, 240).join(" ") + " L" + P(38, 240).join(" ") + " L" + P(38, 14).join(" ") + " L" + P(69.8, 14).join(" ") + " Z" }, g);
    el("path", { class: "coast", d: path(COAST) }, g);
    var sl = el("text", { class: "lbl-sea", "text-anchor": "middle", x: P(77.3, 146)[0], y: P(77.3, 146)[1] }, g); sl.textContent = "Северный морской путь";
    var rl = el("text", { class: "lbl-sea", x: P(66.0, 104)[0], y: P(66.0, 104)[1] }, g); rl.textContent = "Лена";
    var rd = smooth(RIVER), wd = smooth(WEST), ed = smooth(EAST);
    el("path", { class: "river-bed", d: rd }, g); el("path", { class: "sea-bed", d: wd }, g); el("path", { class: "sea-bed", d: ed }, g);
    var glow = el("path", { class: "glow", d: rd }, g), ink = el("path", { class: "ink", d: rd }, g);
    var wInk = el("path", { class: "ink", d: wd }, g), eInk = el("path", { class: "ink", d: ed }, g);
    var Lr = ink.getTotalLength(), Lw = wInk.getTotalLength(), Le = eInk.getTotalLength();
    [[ink, Lr], [glow, Lr], [wInk, Lw], [eInk, Le]].forEach(function (x) { x[0].style.strokeDasharray = x[1] + " " + x[1]; });
    function nearest(p, L, line) { var best = 0, bd = 1e9; for (var i = 0; i <= 400; i++) { var q = line.getPointAtLength(L * i / 400), dd = (q.x - p[0]) * (q.x - p[0]) + (q.y - p[1]) * (q.y - p[1]); if (dd < bd) { bd = dd; best = i / 400; } } return best; }
    var pins = PINS.map(function (p) {
      var xy = P(p[1], p[2]), grp = el("g", { class: "pin" }, g);
      var halo = el("circle", { class: "halo", cx: xy[0], cy: xy[1] }, grp), dot = el("circle", { class: "dot", cx: xy[0], cy: xy[1] }, grp);
      var t = el("text", { x: xy[0], y: xy[1], "text-anchor": p[5][2] || "start" }, grp); t.textContent = p[0];
      if (p[0] === "Хатангский залив") t.setAttribute("class", "sea");
      var line = p[3] === "r" ? ink : p[3] === "w" ? wInk : eInk, L = p[3] === "r" ? Lr : p[3] === "w" ? Lw : Le;
      return { g: grp, halo: halo, dot: dot, t: t, xy: xy, off: p[5], line: p[3], at: p[4] < 0 ? nearest(xy, L, line) : p[4] };
    });
    function ship() { var s = el("g", { class: "shipg" }, g); return { g: s, h: el("circle", { class: "ship-halo" }, s), c: el("circle", { class: "ship" }, s) }; }
    var shR = ship(), shW = ship(), shE = ship();
    var W = 980, H = 440, capOn = -1;
    function ss(a, b, t) { t = Math.max(0, Math.min(1, (t - a) / (b - a))); return t * t * (3 - 2 * t); }
    function camera(cx, cy, z, ox, oy) {
      var r = svg.getBoundingClientRect(), asp = r.width / Math.max(1, r.height);
      var w0 = Math.max(W * 1.04, H * 1.12 * asp), w = w0 / z, h = w / asp, k = w / Math.max(1, r.width); cx -= (ox || 0) * w; cy -= (oy || 0) * h;
      svg.setAttribute("viewBox", (cx - w / 2).toFixed(1) + " " + (cy - h / 2).toFixed(1) + " " + w.toFixed(1) + " " + h.toFixed(1));
      pins.forEach(function (p) { p.t.setAttribute("font-size", ((p.t.getAttribute("class") === "sea" ? 13 : 15) * k).toFixed(2)); p.t.setAttribute("x", (p.xy[0] + p.off[0] * k).toFixed(1)); p.t.setAttribute("y", (p.xy[1] + p.off[1] * k).toFixed(1)); p.t.style.strokeWidth = (4.5 * k) + "px"; p.dot.setAttribute("r", (5 * k).toFixed(2)); p.dot.style.strokeWidth = 1.4 * k; p.halo.setAttribute("r", (14 * k).toFixed(2)); });
      sl.setAttribute("font-size", (17 * k).toFixed(2)); rl.setAttribute("font-size", (22 * k).toFixed(2));
      [ink, wInk, eInk].forEach(function (n) { n.style.strokeWidth = 2.6 * k; }); glow.style.strokeWidth = 11 * k;
      $$(".river-bed", svg).forEach(function (n) { n.style.strokeWidth = 2.2 * k; }); $$(".sea-bed", svg).forEach(function (n) { n.style.strokeWidth = 1.3 * k; n.style.strokeDasharray = (4 * k) + " " + (7 * k); });
      $$(".coast", svg).forEach(function (n) { n.style.strokeWidth = k; }); $$(".grat", svg).forEach(function (n) { n.style.strokeWidth = .7 * k; });
      [shR, shW, shE].forEach(function (s) { s.c.setAttribute("r", (5.5 * k).toFixed(2)); s.h.setAttribute("r", (16 * k).toFixed(2)); });
      return { k: k, vx: cx - w / 2, vy: cy - h / 2 };
    }
    function put(s, line, L, fr) { var q = line.getPointAtLength(L * fr); s.g.setAttribute("transform", "translate(" + q.x.toFixed(1) + " " + q.y.toFixed(1) + ")"); s.g.style.opacity = fr > 0 && fr < .995 ? 1 : 0; return q; }
    function caption(i) { if (i === capOn) return; capOn = i; caps.forEach(function (c, j) { c.classList.toggle("on", j === i); }); dots.forEach(function (c, j) { c.classList.toggle("on", j === i); }); }
    function draw(p) { // p ∈ [0,1] — прогресс закреплённой сцены
      var fr = ss(.04, .56, p), fw = ss(.6, .92, p), fe = ss(.6, .84, p), zo = ss(.5, .7, p);
      ink.style.strokeDashoffset = glow.style.strokeDashoffset = Lr * (1 - fr);
      wInk.style.strokeDashoffset = Lw * (1 - fw); eInk.style.strokeDashoffset = Le * (1 - fe);
      var q = put(shR, ink, Lr, Math.max(fr, .001)); put(shW, wInk, Lw, fw); put(shE, eInk, Le, fe);
      // камера: крупно за судном вниз по Лене, потом отъезд на всю Арктику
      var z = 3.1 - fr, mx = W * .47, my = H * .52;
      var cam = camera(q.x + (mx - q.x) * zo, q.y + (my - q.y) * zo, z + (1 - z) * zo, .27 * (1 - zo), -.17 * (1 - zo));
      light.style.transform = "translate(" + ((q.x - cam.vx) / cam.k).toFixed(0) + "px," + ((q.y - cam.vy) / cam.k).toFixed(0) + "px)";
      pins.forEach(function (pn) { var f = pn.line === "r" ? fr : pn.line === "w" ? fw : fe; pn.g.classList.toggle("on", pn.at === 0 ? p > .02 : f >= pn.at - .003); });
      caption(fr < .12 ? 0 : fr < .55 ? 1 : fr < .99 ? 2 : fw < .7 ? 3 : 4);
    }
    function staticView() { // телефон и reduced motion: маршрут нарисован целиком
      sec.classList.add("static");
      [ink, glow, wInk, eInk].forEach(function (n) { n.style.strokeDashoffset = 0; });
      [shR, shW, shE].forEach(function (s) { s.g.style.opacity = 0; }); pins.forEach(function (pn) { pn.g.classList.add("on"); });
      var narrow = innerWidth < 900; camera(narrow ? 680 : W * .5, narrow ? 225 : H * .5, narrow ? 1.75 : .68, narrow ? 0 : .175, 0);
      light.style.opacity = 0;
    }
    var st = null;
    function setup() {
      if (st) { st.kill(true); st = null; }
      sec.classList.remove("static"); light.style.opacity = "";
      if (!(window.gsap && window.ScrollTrigger && !RED && innerWidth >= 900)) { staticView(); return; }
      st = ScrollTrigger.create({ trigger: sec, start: "top top", end: "+=" + Math.round(innerHeight * 4), pin: stage, scrub: .6, anticipatePin: 1, onUpdate: function (s) { draw(s.progress); }, onRefresh: function (s) { draw(s.progress); } });
      draw(0);
    }
    setup();
    var wide = innerWidth >= 900;
    addEventListener("resize", function () { var now = innerWidth >= 900; if (now !== wide) { wide = now; setup(); if (window.ScrollTrigger) ScrollTrigger.refresh(); } else if (!st) staticView(); });
    mqR.addEventListener("change", function (e) { RED = e.matches; setup(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  }

  /* ---------- вход hero (GSAP), потом тихая жизнь ---------- */
  function intro() {
    var g = window.gsap, img = $(".hero-ph img"), seen = root.classList.contains("seen");
    try { sessionStorage.setItem("lorp-seen", 1); } catch (e) {}
    if (!g || RED || root.classList.contains("no-anim")) return;
    var tl = g.timeline({ defaults: { ease: "expo.out" } });
    if (!seen) tl.to(".curtain i", { scaleX: 1, duration: .5, ease: "power2.inOut" }).to(".curtain", { autoAlpha: 0, duration: .35 }, "+=.05");
    var lines = null;
    if (window.SplitText) { g.registerPlugin(SplitText); lines = new SplitText(".hero-h", { type: "lines", mask: "lines" }).lines; }
    tl.fromTo(".hero-ph", { clipPath: "inset(38% 0% 38% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, seen ? 0 : "-=.1")
      .fromTo(img, { scale: 1.35 }, { scale: 1.06, duration: 2.4, ease: "power3.out" }, "<")
      .from(".brand, .nav > a, [data-burger]", { y: -16, autoAlpha: 0, duration: .8, stagger: .03 }, "<.6")
      .from(".hdr-cta", { autoAlpha: 0, duration: .8 }, "<")
      .from(".hero-kicker", { y: 16, autoAlpha: 0, duration: .8 }, "<.1")
      .from(lines || ".hero-h", { yPercent: 110, duration: 1.3, stagger: .12 }, "<.05")
      .from(".hero-lead", { y: 18, autoAlpha: 0, duration: .9 }, "<.45")
      .from(".hero-act", { y: 18, autoAlpha: 0, duration: .9 }, "<.1")
      .from(".hero-glow, .hero-cap", { autoAlpha: 0, duration: 1.6, ease: "power2.out" }, "<")
      .set(".hero-ph", { clearProps: "clipPath" });
    if (mqF.matches) {
      var hero = $(".hero"), X = g.quickTo(img, "x", { duration: 1.6, ease: "power3" }), Y = g.quickTo(img, "y", { duration: 1.6, ease: "power3" });
      var glow = $(".hero-glow"), gx = 62, gy = 58, tx = 62, ty = 58, id = 0;
      var gl = function () { gx += (tx - gx) * .05; gy += (ty - gy) * .05; glow.style.setProperty("--gx", gx.toFixed(2) + "%"); glow.style.setProperty("--gy", gy.toFixed(2) + "%"); id = Math.abs(tx - gx) + Math.abs(ty - gy) > .05 ? requestAnimationFrame(gl) : 0; };
      hero.addEventListener("pointermove", function (e) { var r = hero.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5; X(nx * -18); Y(ny * -12); tx = 62 + nx * 30; ty = 58 + ny * 30; if (!id) id = requestAnimationFrame(gl); });
      hero.addEventListener("pointerleave", function () { X(0); Y(0); });
    }
  }

  /* ---------- прокрутка: параллакс фото, раскрытие ленты, подвал ---------- */
  function scrollLife() {
    var g = window.gsap; if (!g || !window.ScrollTrigger || RED) return;
    g.to(".hero-ph", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    g.to(".hero-in", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });
    g.fromTo(".band img", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true } });
    g.fromTo(".band", { clipPath: "inset(8% 6% 8% 6% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".band", start: "top bottom", end: "center center", scrub: true } });
    g.fromTo(".foot-word", { yPercent: 40 }, { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: true } });
  }

  /* ---------- «Далее: …» — прогресс раздела и следующая остановка ---------- */
  function nextHint() {
    var box = $(".next"), bar = $(".next b"), name = $(".next em"); if (!box) return;
    var secs = [["#top", "Перевозки"], ["#perevozki", "Маршрут"], ["#marshrut", "Флот"], ["#flot", "Порты"], ["#porty", "Навигация"], ["#navigaciya", "Компания"], ["#kompaniya", "Контакты"], ["#kontakty", ""]].map(function (s) { return [d.querySelector(s[0]), s[1]]; });
    var tick = false;
    function upd() {
      tick = false; var y = innerHeight * .5, cur = -1;
      secs.forEach(function (s, i) { var t = s[0] && (s[0].closest(".pin-spacer") || s[0]); if (t && t.getBoundingClientRect().top <= y) cur = i; });
      var R = box.getBoundingClientRect(), sel = ".fl, .tabs, .svc-list, .cform, .ct-more, .stats, .hist, .season-steps, .season-ctl, .ports-list, .route-txt, p, h2, h3, li, figcaption", busy = [R.left + 4, R.left + R.width / 2, R.right - 4].some(function (x) { return [R.top + 2, R.bottom - 2].some(function (yy) { var h = d.elementFromPoint(x, yy); return h && h.closest(sel); }); }); var on = cur >= 0 && scrollY > innerHeight * .6 && !!secs[cur][1] && !busy; box.classList.toggle("on", on); if (!on) return;
      var t = secs[cur][0].closest(".pin-spacer") || secs[cur][0], r = t.getBoundingClientRect();
      bar.style.transform = "scaleX(" + Math.max(0, Math.min(1, (y - r.top) / Math.max(1, r.height))).toFixed(3) + ")"; name.textContent = secs[cur][1];
      var under = d.elementFromPoint(40, innerHeight - 24); box.classList.toggle("dark", !!(under && under.closest("[data-theme=night]")));
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }

  /* ---------- курсор-бакен ---------- */
  function cursor() {
    var c = $(".cur"); if (!c || !mqF.matches || RED) return;
    var tag = $(".cur-tag"), ring = $(".cur-ring"), dot = $(".cur-dot");
    var x = -100, y = -100, rx = x, ry = y, id = 0;
    function loop() { rx += (x - rx) * .16; ry += (y - ry) * .16; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; tag.style.translate = rx.toFixed(1) + "px " + ry.toFixed(1) + "px"; id = Math.abs(x - rx) + Math.abs(y - ry) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      c.classList.add("is-on"); x = e.clientX; y = e.clientY; dot.style.transform = "translate(" + x + "px," + y + "px)"; if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest ? e.target : null; if (!t) return;
      var link = t.closest("a,button,[role=tab],.season-steps li"), ph = t.closest("[data-cur-ph],.map"), field = t.closest("input,textarea,select");
      c.classList.toggle("is-link", !!link && !field); c.classList.toggle("is-ph", !link && !!ph); c.classList.toggle("is-hide", !!field);
      tag.textContent = link ? (link.dataset.cur || (link.matches("[role=tab]") ? "Показать" : link.matches(".season-steps li") ? "Эта дата" : "Открыть")) : ph ? (ph.closest(".season-ph") ? "Листать" : ph.matches(".map") ? "Листайте вниз" : "Лена") : "";
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
    d.addEventListener("pointerenter", function () { c.classList.remove("is-hide"); });
  }

  /* ---------- кнопки и spotlight ---------- */
  function buttons() {
    $$(".btn").forEach(function (b) {
      b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", (e.clientX - r.left) + "px"); b.style.setProperty("--y", (e.clientY - r.top) + "px"); b.style.setProperty("--d", (Math.hypot(r.width, r.height) * 2.2) + "px"); });
    });
  }
  function spots() {
    if (!mqF.matches) return;
    $$(".spot").forEach(function (s) { s.addEventListener("pointermove", function (e) { var r = s.getBoundingClientRect(); s.style.setProperty("--sx", (e.clientX - r.left) + "px"); s.style.setProperty("--sy", (e.clientY - r.top) + "px"); }); });
  }

  /* ---------- бегунок текущего раздела в меню ---------- */
  function navRunner() {
    var run = $(".runner"), links = $$(".nav a[href^='#']"), cur = null;
    function set(a) { if (a === cur) return; cur = a; links.forEach(function (l) { l.classList.toggle("is-cur", l === a); }); if (!a) { run.style.opacity = 0; return; } run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; }
    var secs = links.map(function (a) { return d.querySelector(a.hash); });
    function upd() { var y = innerHeight * .4, f = null; secs.forEach(function (s, i) { var t = s && (s.closest(".pin-spacer") || s); if (t && t.getBoundingClientRect().top < y) f = links[i]; }); set(f); }
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", function () { cur = null; upd(); }); upd();
  }

  /* ---------- флот: фильтр со сдвижным бегунком + подсветка строки (механика 21st, в vanilla) ---------- */
  function fleet() {
    var list = $(".fl-list"), bar = $(".fl-bar"), count = $(".fl-count"), tabs = $$(".tabs [role=tab]"), run = $(".tabs-run");
    if (!list || !window.FLEET) return;
    function fmt(s) { return String(s).replace(/(^|[^\d,])(\d{4,})/g, function (m, p, n) { return p + n.replace(/\B(?=(\d{3})+(?!\d))/g, " "); }); }
    FLEET.sort(function (a, b) { return a[1].localeCompare(b[1], "ru"); });
    function eng(s) { if (!s) return "—"; var m = s.split(","); return m.length > 1 ? m[0].trim() + " × " + m[1].trim() : s; }
    function render(f) {
      var rows = FLEET.filter(function (r) { return f === "all" || r[2].split(" ").indexOf(f) > -1; });
      list.innerHTML = rows.map(function (r) {
        return '<li class="fl-row"><b>' + r[0] + "</b><span>" + r[1] + '</span><span class="num"><i class="k">дедвейт </i>' + fmt(r[3]) + '</span><span class="num"><i class="k">· длина </i>' + r[4] + '</span><span class="num">' + fmt(eng(r[5])) + "</span></li>";
      }).join("");
      count.textContent = "Проектов в списке: " + rows.length + " · данные с lorp.ru/fleet";
      bar.style.opacity = 0;
      if (window.gsap && !RED) gsap.from(list.children, { y: 14, autoAlpha: 0, duration: .6, stagger: .02, ease: "power3.out" });
    }
    function place(t) { run.style.width = t.offsetWidth + "px"; run.style.height = t.offsetHeight + "px"; run.style.transform = "translate(" + t.offsetLeft + "px," + t.offsetTop + "px)"; }
    function sel(t, focus) {
      tabs.forEach(function (b) { var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
      place(t); if (focus) t.focus(); render(t.dataset.f);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { sel(t); });
      t.addEventListener("keydown", function (e) {
        var k = e.key, j = k === "ArrowRight" ? i + 1 : k === "ArrowLeft" ? i - 1 : k === "Home" ? 0 : k === "End" ? tabs.length - 1 : -2;
        if (j === -2) return; e.preventDefault(); sel(tabs[(j + tabs.length) % tabs.length], true);
      });
    });
    addEventListener("resize", function () { place($(".tabs [aria-selected=true]")); });
    if (d.fonts) d.fonts.ready.then(function () { place($(".tabs [aria-selected=true]")); });
    sel(tabs[0]);
    if (!mqF.matches) return;
    var ty = 0, cy = 0, th = 0, ch = 0, id = 0;
    function loop() { cy += (ty - cy) * (RED ? 1 : .2); ch += (th - ch) * (RED ? 1 : .2); bar.style.transform = "translateY(" + cy.toFixed(1) + "px)"; bar.style.height = ch.toFixed(1) + "px"; id = Math.abs(ty - cy) + Math.abs(th - ch) > .3 ? requestAnimationFrame(loop) : 0; }
    list.addEventListener("pointerover", function (e) { var r = e.target.closest(".fl-row"); if (!r) return; ty = r.offsetTop + list.offsetTop; th = r.offsetHeight; if (bar.style.opacity !== "1") { cy = ty; ch = th; } bar.style.opacity = 1; if (!id) id = requestAnimationFrame(loop); });
    list.addEventListener("pointerleave", function () { bar.style.opacity = 0; });
  }

  /* ---------- сезон навигации: ручная лента дат ---------- */
  function season() {
    var s = $("[data-season]"); if (!s) return;
    var imgs = $$(".season-ph img", s), steps = $$(".season-steps li", s), ink = $(".season-ink", s), boat = $(".season-boat", s), n = $(".season-n", s), big = $(".season-big", s), prev = $("[data-prev]", s), next = $("[data-next]", s), i = -1;
    function go(j) {
      j = Math.max(0, Math.min(steps.length - 1, j)); if (j === i) return;
      imgs.forEach(function (im, k) { im.classList.toggle("out", k === i && k !== j); im.classList.toggle("on", k === j); });
      steps.forEach(function (st, k) { st.classList.toggle("on", k === j); });
      var p = steps.length > 1 ? j / (steps.length - 1) : 0;
      ink.style.strokeDashoffset = (1000 - 1000 * Math.max(.02, p)).toFixed(0); boat.style.left = (p * 100) + "%";
      big.textContent = steps[j].querySelector("time").textContent;
      if (window.gsap && !RED && i >= 0) gsap.fromTo(big, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .9, ease: "expo.out" });
      n.textContent = (j + 1) + " / " + steps.length; prev.disabled = j === 0; next.disabled = j === steps.length - 1; i = j;
    }
    prev.addEventListener("click", function () { go(i - 1); }); next.addEventListener("click", function () { go(i + 1); });
    steps.forEach(function (st, k) { st.addEventListener("click", function () { go(k); }); });
    s.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } });
    var ph = $(".season-ph", s), x0 = null;
    ph.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    ph.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); else if (e.pointerType === "mouse") go(i + 1 > steps.length - 1 ? 0 : i + 1); });
    go(0);
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();
