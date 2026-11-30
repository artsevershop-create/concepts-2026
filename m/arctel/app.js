/* АРКТЕЛ: hero-вход, радиорелейные лучи, карта зон с проверкой точки, курсор, кнопки, spotlight */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, NS = "http://www.w3.org/2000/svg";
  if (G) { G.registerPlugin.apply(G, [window.ScrollTrigger, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean)); }
  var MOTION = !!G && !RM.matches;
  RM.addEventListener && RM.addEventListener("change", function () { location.reload(); }); // живое переключение reduced motion

  /* ---------- узлы с карты зон arctel.su (/zone-arctel.kml): имя, широта, долгота ---------- */
  var P = [["A-001",66.094263,76.698333],["A-004",65.939453,78.190903],["A-006",65.84193,78.842613],["A-011/3",66.741678,79.522417],["A-012",66.737981,79.447054],["A-014",66.008415,78.581449],["A-016",66.077628,76.648856],["A-021",67.481414,77.220771],["A-023",67.507222,76.658611],["A-027",66.077254,76.590354],["A-037",67.925547,74.923622],["A-038",66.122651,76.67157],["A-044",66.939549,79.53524],["A-045",67.314483,78.851213],["A-047",67.465247,78.696831],["A-073",67.347806,79.011081],["A-077",67.861567,75.49791],["A-078",67.788844,77.015717],["A-085",67.975278,75.95675],["A-088",66.091981,76.683597],["A-089",66.080531,76.630928],["A-099",67.919906,74.934544],["A-101",66.078067,76.723366],["A-106",66.095177,76.678642],["A-107",67.694277,72.898428],["A-108/2",67.810965,72.543634],["A-109",68.486944,73.5575],["A-110",68.510581,73.5687],["A-112",68.99404,72.39128],["A-115",70.169032,72.530853],["A-118",71.267291,72.035452],["A-135",67.985833,78.000278],["A-136",68.045181,79.278331],["A-137",68.46525,79.847694],["A-138",68.503611,79.934167],["A-143",67.095874,79.686683],["A-147",67.023668,76.284016],["A-158",66.084919,76.677569],["A-165",66.471944,77.163611],["A-167",67.009785,77.560367],["A-168",67.00716,78.23773],["A-170",67.815278,80.043056],["A-171",67.821389,80.098333],["A-172",67.808056,80.025278],["A-174",68.016111,78.033333],["A-177",66.156168,76.95509],["A-185",67.482292,74.249781],["A-186",67.69059,72.883331],["A-199",67.910146,74.845233],["A-200",66.948736,75.403181],["A-217",67.475266,78.70946],["A-220",70.370256,68.388369],["A-222",71.183169,66.886096],["A-223",70.363089,68.443058],["A-239",66.087876,76.683619],["A-246",66.040117,77.019906],["A-255",67.430867,74.885475],["A-258",71.014167,73.884444],["A-273",66.946167,75.429667],["A-353",71.014076,74.250187],["A-0220",70.370278,68.388333],["A-623",71.016389,73.811944],["A-680",70.965,74.715555],["A-750",66.456574,73.867808],["A-751",66.812511,74.502608],["A-783",66.951989,75.536011],["Сеяха",70.164391,72.508354],["ст. Юрибей",68.88834,70.29309],["Паюта",67.97611,68.565046],["Новопортовское м/р",67.805755,72.53492]];
  var LABELS = ["Сеяха", "ст. Юрибей", "Паюта", "Новопортовское м/р"], POLAR = 66.5633, RKM = 15;

  /* ---------- проекция ---------- */
  var LAT0 = 65.5, LAT1 = 71.7, LON0 = 66.0, LON1 = 81.0, KX = Math.cos(68.6 * Math.PI / 180), S = 100, PAD = 46;
  var W = Math.round((LON1 - LON0) * KX * S + PAD * 2), H = Math.round((LAT1 - LAT0) * S + PAD * 2);
  function px(lat, lon) { return [PAD + (lon - LON0) * KX * S, PAD + (LAT1 - lat) * S]; }
  function geo(x, y) { return [LAT1 - (y - PAD) / S, LON0 + (x - PAD) / (KX * S)]; }
  function km(a, b, c, e) { var r = Math.PI / 180, dl = (c - a) * r, dn = (e - b) * r, h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dn / 2) * Math.sin(dn / 2); return 6371 * 2 * Math.asin(Math.sqrt(h)); }
  function el(tag, at, par) { var n = d.createElementNS(NS, tag); for (var k in at) n.setAttribute(k, at[k]); if (par) par.appendChild(n); return n; }
  function fmt(n, p) { return n.toFixed(p).replace(".", ","); }

  var mapFig = $(".map"), svg = mapFig && $("svg", mapFig);
  var pts = [], zc = [];
  if (svg) (function build() {
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var g = $(".grat", svg), i, a, b;
    [66, 68, 70].forEach(function (lat) { a = px(lat, LON0); b = px(lat, LON1); el("path", { d: "M" + a[0] + " " + a[1] + "H" + b[0] }, g); el("text", { x: 8, y: a[1] - 6 }, g).textContent = lat + "° с. ш."; });
    [68, 72, 76, 80].forEach(function (lon) { a = px(LAT1, lon); b = px(LAT0, lon); el("path", { d: "M" + a[0] + " " + a[1] + "V" + b[1] }, g); el("text", { x: a[0] + 6, y: H - 10 }, g).textContent = lon + "° в. д."; });
    a = px(POLAR, LON0); b = px(POLAR, LON1);
    $(".polar", svg).setAttribute("d", "M" + a[0] + " " + a[1] + "H" + b[0]);
    var pt = $(".polar-t", svg); pt.setAttribute("x", 54); pt.setAttribute("y", a[1] - 9); pt.textContent = "Северный полярный круг";
    var rpx = RKM / 111.2 * S, zg = $(".zonesg", svg), pg = $(".pts", svg), ng = $(".names", svg);
    var order = P.slice().sort(function (p, q) { return p[1] - q[1]; });
    order.forEach(function (p) {
      var c = px(p[1], p[2]);
      zc.push(el("circle", { cx: c[0].toFixed(1), cy: c[1].toFixed(1), r: rpx.toFixed(1) }, zg));
      var dot = el("circle", { cx: c[0].toFixed(1), cy: c[1].toFixed(1), r: 3.4 }, pg); dot.dataset.lat = p[1]; dot.dataset.n = p[0];
      pts.push(dot);
      if (LABELS.indexOf(p[0]) >= 0) { var t = el("text", { x: (c[0] + 8).toFixed(1), y: (c[1] - 8).toFixed(1) }, ng); t.textContent = p[0]; if (c[0] > W - 160) { t.setAttribute("text-anchor", "end"); t.setAttribute("x", (c[0] - 8).toFixed(1)); } }
    });
    var nu = px(66.084, 76.68), t2 = el("text", { x: (nu[0] - 10).toFixed(1), y: (nu[1] + 26).toFixed(1), "text-anchor": "end" }, ng); t2.textContent = "Новый Уренгой — офис";
  })();

  /* ---------- слои карты: табы (механика Animated Tabs, 21st.dev) ---------- */
  var tabs = $$(".tabs [role=tab]"), ind = $(".tabs-ind"), steps = $$(".steps li");
  function placeInd(btn) { if (!ind || !btn) return; ind.style.width = btn.offsetWidth + "px"; ind.style.height = btn.offsetHeight + "px"; ind.style.transform = "translate(" + btn.offsetLeft + "px," + btn.offsetTop + "px)"; }
  function setLayer(name, fromScroll) {
    if (!mapFig || mapFig.dataset.layer === name) return;
    mapFig.dataset.layer = name;
    tabs.forEach(function (t) { var on = t.dataset.layer === name; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on) placeInd(t); });
    pts.forEach(function (p) { p.classList.toggle("dim", name === "north" && +p.dataset.lat < POLAR); });
    if (!fromScroll) steps.forEach(function (s, i) { s.classList.toggle("on", i === { all: 0, north: 1, zone: 2 }[name]); });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { setLayer(t.dataset.layer); });
    t.addEventListener("keydown", function (e) {
      var k = e.key, j = k === "ArrowRight" ? i + 1 : k === "ArrowLeft" ? i - 1 : k === "Home" ? 0 : k === "End" ? tabs.length - 1 : -9;
      if (j === -9) return; e.preventDefault(); j = (j + tabs.length) % tabs.length; tabs[j].focus(); setLayer(tabs[j].dataset.layer);
    });
  });
  if (mapFig) { mapFig.dataset.layer = ""; setLayer("all"); }
  addEventListener("resize", function () { placeInd($('.tabs [aria-selected="true"]')); });
  d.fonts && d.fonts.ready.then(function () { placeInd($('.tabs [aria-selected="true"]')); });

  /* ---------- проверка точки ---------- */
  var me = svg && $(".me", svg), arc = svg && $(".arc", svg), arcT = svg && $(".arc-t", svg), out = $("#check-out"), inp = $("#coord"), send = $(".check .send"), cur = null, hot = null;
  function check(lat, lon, typed) {
    if (!svg) return;
    lat = Math.max(LAT0, Math.min(LAT1, lat)); lon = Math.max(LON0, Math.min(LON1, lon));
    cur = [lat, lon];
    var best = null, bd = 1e9;
    P.forEach(function (p) { var k = km(lat, lon, p[1], p[2]); if (k < bd) { bd = k; best = p; } });
    var c = px(lat, lon), n = px(best[1], best[2]);
    me.setAttribute("transform", "translate(" + c[0].toFixed(1) + " " + c[1].toFixed(1) + ")"); me.classList.add("on");
    var mx = (c[0] + n[0]) / 2, my = (c[1] + n[1]) / 2 - Math.min(120, Math.hypot(c[0] - n[0], c[1] - n[1]) * .35);
    arc.setAttribute("d", "M" + n[0].toFixed(1) + " " + n[1].toFixed(1) + "Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + c[0].toFixed(1) + " " + c[1].toFixed(1));
    arcT.setAttribute("x", mx.toFixed(1)); arcT.setAttribute("y", (my + 8).toFixed(1)); arcT.setAttribute("text-anchor", "middle"); arcT.textContent = fmt(bd, 1) + " км";
    if (MOTION && G.plugins && window.DrawSVGPlugin) G.fromTo(arc, { drawSVG: "0%" }, { drawSVG: "100%", duration: .9, ease: "power2.inOut" });
    if (hot) hot.classList.remove("hot");
    hot = pts.filter(function (p) { return p.dataset.n === best[0]; })[0]; hot && hot.classList.add("hot");
    var inZone = bd <= RKM, s = lat.toFixed(6) + ", " + lon.toFixed(6);
    out.className = "out " + (inZone ? "in" : "near");
    out.innerHTML = inZone
      ? "<b>В зоне узла " + best[0] + "</b><span>До узла " + fmt(bd, 1) + "&nbsp;км&nbsp;— внутри круга 15&nbsp;км. Отправьте заявку: проработаем техническую возможность.</span>"
      : "<b>" + fmt(bd, 1) + " км до узла " + best[0] + "</b><span>Точка вне кругов 15&nbsp;км. Заявку по&nbsp;координатам всё равно можно отправить&nbsp;— проработаем техническую возможность.</span>";
    if (!typed) inp.value = s;
    send.setAttribute("aria-disabled", "false"); send.dataset.coord = s;
  }
  function svgPt(e) { var m = svg.getScreenCTM(); if (!m) return null; var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m.inverse()); }
  if (svg) {
    svg.addEventListener("click", function (e) { var p = svgPt(e); if (p) { var g = geo(p.x, p.y); check(g[0], g[1]); } });
    svg.addEventListener("keydown", function (e) {
      var st = { ArrowUp: [.05, 0], ArrowDown: [-.05, 0], ArrowLeft: [0, -.1], ArrowRight: [0, .1] }[e.key];
      if (!st && e.key !== "Enter") return; e.preventDefault();
      var b = cur || [67.5, 75.5]; check(b[0] + (st ? st[0] : 0), b[1] + (st ? st[1] : 0));
    });
    $(".check").addEventListener("submit", function (e) {
      e.preventDefault(); var m = inp.value.match(/^\s*(-?\d+(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.,]\d+)?)\s*$/);
      if (!m) { out.className = "out near"; out.innerHTML = "<b>Не понял координаты</b><span>Введите: широта, долгота (например 70.166836, 72.516060)</span>"; inp.setAttribute("aria-invalid", "true"); return; }
      inp.removeAttribute("aria-invalid"); check(parseFloat(m[1].replace(",", ".")), parseFloat(m[2].replace(",", ".")), true);
    });
    send.addEventListener("click", function () { var f = $("#f-coord"); if (f && send.dataset.coord) { f.value = send.dataset.coord; setTimeout(function () { f.focus({ preventScroll: true }); }, 900); } });
  }

  /* ---------- курсор: точка + «уровень сигнала», над картой — координаты ---------- */
  var C = $(".cur");
  if (C && FINE) {
    var tag = $(".cur-tag", C), x = -99, y = -99, tx = -99, ty = -99, id = 0, mode = "";
    function loop() { x += (tx - x) * .3; y += (ty - y) * .3; C.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; C.classList.add("on"); if (!id) id = requestAnimationFrame(loop);
      var t = e.target, dark = !!(t.closest && t.closest('[data-theme="night"]')), lk = t.closest && t.closest("a,button,[role=tab],select,label"), inMap = svg && t.closest && t.closest(".map svg"), txt = "";
      C.classList.toggle("dark", dark); C.classList.toggle("link", !!lk); C.classList.toggle("map", !!inMap);
      if (inMap) { var p = svgPt(e); if (p) { var g = geo(p.x, p.y); txt = g[0].toFixed(2) + "° с. ш. · " + g[1].toFixed(2) + "° в. д."; } }
      else if (lk) { var dc = t.closest("[data-cur]"); txt = dc ? dc.dataset.cur : ""; }
      if (txt !== mode) { mode = txt; tag.textContent = txt; }
      C.classList.toggle("tag", !!txt);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { C.classList.remove("on"); });
  }

  /* ---------- кнопки: перекат букв (Text Roll, 21st.dev) + заливка из точки входа ---------- */
  $$("[data-roll]").forEach(function (b) {
    var txt = b.textContent.replace(/\s+/g, " ").trim(), wrap = d.createElement("span"); wrap.className = "roll"; wrap.setAttribute("aria-hidden", "true");
    var n = txt.length, mk = function (cls) { var s = d.createElement("span"); s.className = cls; txt.split("").forEach(function (ch, i) { var l = d.createElement("span"); l.textContent = ch; l.style.setProperty("--d", Math.round(Math.abs(i - (n - 1) / 2) * 14)); s.appendChild(l); }); return s; };
    wrap.appendChild(mk("r1")); wrap.appendChild(mk("r2"));
    b.setAttribute("aria-label", txt); b.textContent = ""; b.appendChild(wrap);
  });
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); }); });

  /* ---------- spotlight (механика Spotlight, 21st.dev): две CSS-переменные на кадр ---------- */
  if (FINE) $$("[data-spot]").forEach(function (c) {
    var f = 0, ex = 0, ey = 0;
    c.addEventListener("pointermove", function (e) { ex = e.clientX; ey = e.clientY; if (f) return; f = requestAnimationFrame(function () { f = 0; var r = c.getBoundingClientRect(); c.style.setProperty("--sx", (ex - r.left) + "px"); c.style.setProperty("--sy", (ey - r.top) + "px"); }); });
  });

  /* ---------- меню: бегунок по текущему разделу; прогресс чтения ---------- */
  var nav = $(".hdr nav"), runner = $(".runner"), links = $$(".hdr nav a"), bar = $(".progress"), ticking = false, lastA = null;
  function onScroll() {
    ticking = false; var y = scrollY, max = root.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    var act = null; links.forEach(function (a) { var s = $(a.hash); if (s) { var r = s.getBoundingClientRect(); if (r.top < innerHeight * .4 && r.bottom > innerHeight * .4) act = a; } });
    if (act === lastA) return; lastA = act;
    links.forEach(function (a) { a.toggleAttribute("aria-current", a === act); });
    if (runner) { if (act) { runner.classList.remove("off"); runner.style.width = act.offsetWidth + "px"; runner.style.transform = "translateX(" + act.offsetLeft + "px)"; } else runner.classList.add("off"); }
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* ---------- демо-форма: покачивание при ошибке ---------- */
  $$("form[data-demo-form]").forEach(function (f) { f.addEventListener("invalid", function () { f.classList.remove("err"); void f.offsetWidth; f.classList.add("err"); }, true); });

  /* ---------- шторка ---------- */
  var cu = $(".curtain");
  function seen() { try { sessionStorage.setItem("arctel-seen", 1); } catch (e) {} }
  if (!MOTION || root.classList.contains("seen")) { if (cu) cu.style.display = "none"; seen(); }

  /* ---------- без движения: всё собрано и видно ---------- */
  if (!MOTION) { root.classList.remove("gs"); steps.forEach(function (s) { s.classList.add("on"); }); return; }

  root.classList.add("gs");
  var ST = window.ScrollTrigger;

  /* hero: шторка → фото → заголовок по строкам → лид → кнопки → лучи и пакеты */
  var tl = G.timeline({ defaults: { ease: "power3.out" } });
  if (cu && cu.style.display !== "none") {
    tl.to(".curtain i", { scaleX: 1, duration: .5, ease: "power2.inOut" }).to(cu, { yPercent: -100, duration: .45, ease: "power3.inOut", onComplete: function () { cu.style.display = "none"; seen(); } });
  }
  var lines = null;
  if (window.SplitText) { try { lines = SplitText.create(".h1", { type: "lines", mask: "lines" }).lines; } catch (e) {} }
  G.set(".hero-text>*", { visibility: "visible" });
  tl.from(".hero-photo img", { scale: 1.12, duration: 1.6, ease: "power2.out" }, cu && cu.style.display !== "none" ? "-=.3" : 0)
    .from(".hero-photo", { clipPath: "inset(0 0 0 100%)", duration: 1.1, ease: "power4.inOut" }, "<")
    .from(".kicker", { y: 16, autoAlpha: 0, duration: .5 }, "<.2")
    .from(lines || ".h1", { yPercent: 110, duration: .9, stagger: .08, ease: "power4.out" }, "<.1")
    .from(".lead", { y: 20, autoAlpha: 0, duration: .6 }, "-=.5")
    .from(".cta .btn", { y: 18, autoAlpha: 0, duration: .5, stagger: .08 }, "-=.4")
    .from(".trust>div", { y: 14, autoAlpha: 0, duration: .45, stagger: .06 }, "-=.35")
    .from(".beam-lines path", { drawSVG: "0%", duration: .9, stagger: .1, ease: "power2.inOut" }, "-=.9")
    .add(life);

  /* тихая жизнь: кольца у антенн, пакеты по лучам, параллакс фото за мышью */
  function life() {
    var rings = $$(".rings circle"), pk = $$(".packets circle"), beams = ["#bm1", "#bm2", "#bm3", "#bm4"];
    rings.forEach(function (r, i) { G.fromTo(r, { scale: .6, opacity: .9 }, { scale: 2.4, opacity: 0, duration: 3.2, ease: "power1.out", repeat: -1, delay: i * .8, repeatDelay: 2.4 }); });
    pk.forEach(function (c, i) {
      G.set(c, { opacity: 0 });
      G.timeline({ repeat: -1, delay: i * 1.3, repeatDelay: 2.2 + i * .4 })
        .set(c, { opacity: 1 })
        .to(c, { motionPath: { path: beams[i], align: beams[i], alignOrigin: [.5, .5] }, duration: i < 2 ? 3.6 : 1.4, ease: "none" })
        .to(c, { opacity: 0, duration: .3 }, "-=.3");
    });
    if (FINE) {
      var ph = $(".hero-photo picture"), qx = G.quickTo(ph, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(ph, "y", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -12); qy((e.clientY / innerHeight - .5) * -10); });
    }
  }

  if (!ST) return;
  /* параллакс фото hero при прокрутке */
  G.to(".hero-photo img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  /* глифы преимуществ рисуются */
  $$("[data-draw] path").forEach(function (p) { G.from(p, { drawSVG: 0, duration: 1.2, ease: "power2.inOut", scrollTrigger: { trigger: p.closest("li") || p, start: "top 85%", once: true } }); });
  /* «под ключ»: пакет идёт по линии проект → монтаж → сдача */
  var fl = $(".flow svg");
  if (fl && getComputedStyle(fl).display !== "none") {
    G.timeline({ scrollTrigger: { trigger: ".flow", start: "top 85%", end: "bottom 45%", scrub: .6 } })
      .from(".flow-line", { drawSVG: "0%", ease: "none" }, 0).to(".flow-pk", { attr: { cx: 880 }, ease: "none" }, 0);
  }

  /* сигнатурная сцена: карта собирается прокруткой (десктоп), на телефоне — собрана сразу */
  var mm = G.matchMedia();
  mm.add("(min-width:1001px)", function () {
    var t = G.timeline({ scrollTrigger: { trigger: ".zones-pin", start: "top top", end: "+=1700", pin: true, scrub: .7, anticipatePin: 1,
      onUpdate: function (s) {
        var p = s.progress, k = p < .3 ? 0 : p < .55 ? 1 : p < .8 ? 2 : 3;
        steps.forEach(function (li, i) { li.classList.toggle("on", i === k); });
        if (s.isActive || p < 1) setLayer(k === 1 ? "north" : k === 2 ? "zone" : "all", true);
      } } });
    t.from(".grat path", { drawSVG: "0%", stagger: .04, duration: .5, ease: "none" }, 0)
      .from(".grat text", { autoAlpha: 0, duration: .2, stagger: .02 }, .2)
      .from(pts, { scale: 0, transformOrigin: "50% 50%", duration: .25, stagger: { each: .006, from: "start" } }, .1)
      .from(".names text", { autoAlpha: 0, y: 6, duration: .2, stagger: .05 }, .5)
      .from(".polar", { scaleX: 0, svgOrigin: "0 0", duration: .5, ease: "power1.inOut" }, .75)
      .from(".polar-t", { autoAlpha: 0, duration: .2 }, 1.05)
      .from(zc, { scale: 0, transformOrigin: "50% 50%", duration: .35, stagger: .004 }, 1.4)
      .to({}, { duration: .3 });
    return function () { steps.forEach(function (li) { li.classList.remove("on"); }); steps[0] && steps[0].classList.add("on"); };
  });
  mm.add("(max-width:1000px)", function () {
    steps.forEach(function (s) { s.classList.add("on"); });
    G.from(pts, { scale: 0, transformOrigin: "50% 50%", duration: .5, stagger: .01, scrollTrigger: { trigger: ".map", start: "top 80%", once: true } });
  });
  addEventListener("load", function () { ST.refresh(); });
})();
