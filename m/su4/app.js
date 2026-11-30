/* СУ-4 — поведение макета.
   Hero: собственное дрон-видео компании (су4.ру) + оркестрованный вход.
   Сигнатура: «Остров, собранный дорогой» — закреплённая сцена, по прокрутке на схеме Сахалина
   появляются карьеры → ДСК → заводы → лаборатория → дорога прорисовывается через все АБЗ. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), R = mqR.matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger, WIDE = function () { return innerWidth > 900; };
  mqR.addEventListener("change", function () { location.reload(); });

  /* ---------- данные со страниц сайта su4.ru ---------- */
  /* «Карьеры»: [название, район, порода, тип, [долгота, широта] района] */
  var Q = [
    ["Олунь", "Ногликский", "строительный камень высокой прочности", "stone"],
    ["Дебри", "Ногликский", "алевролиты", "stone"],
    ["Гора Набиль, Гора Набиль 2", "Ногликский", "метадолериты высокой прочности", "stone"],
    ["Безымянный", "Ногликский", "мелкозернистые пески", "sand"],
    ["Карьер-25", "Ногликский", "строительные пески средней крупности", "sand"],
    ["Карьер-29", "Ногликский", "песчаники", "stone"],
    ["Оркуньи", "Тымовский", "красные яшмы", "stone"],
    ["Палевская высота", "Тымовский", "кварциты, метабазальты, яшмоидные алевролиты", "stone"],
    ["Месторождение Заря", "Смирныховский", "метадолериты", "stone"],
    ["Хвойный", "Поронайский", "андезибазальты", "stone"],
    ["Заозерный", "Макаровский", "кварцевые диориты высокой прочности", "stone"],
    ["Богатырь", "Макаровский", "андезибазальты", "stone"],
    ["Петровский", "Макаровский", "порфириты", "stone"],
    ["Заветный", "Долинский", "андезибазальты, кварциты", "stone"],
    ["Садовники I, Садовники II", "Холмский", "андезиты", "stone"],
    ["Луговое", "Южно-Сахалинск", "кварцитосланцы, сланцы", "stone"],
    ["Горелый", "Корсаковский", "песчаники", "stone"]
  ];
  var DIST = { "Ногликский": [143.0, 51.62], "Тымовский": [142.62, 50.8], "Смирныховский": [142.86, 49.75], "Поронайский": [143.05, 49.3],
    "Макаровский": [142.74, 48.55], "Долинский": [142.66, 47.42], "Холмский": [142.16, 47.12], "Южно-Сахалинск": [142.62, 46.98], "Корсаковский": [142.86, 46.72] };
  /* «АБЗ и БРУ» */
  var PLANTS = [["Невельск", 141.88, 46.66, 1], ["Садовники", 142.12, 47.05, 1], ["Долинск", 142.8, 47.33, 0], ["Заозерный", 142.86, 48.62, 0], ["Ясное", 142.82, 50.92, 1], ["Ныш", 142.86, 51.5, 0]];
  /* «Технические ресурсы» */
  var FLEET = [["Автосамосвал", 151, "dump"], ["Экскаватор", 89, "exc"], ["Бульдозер", 25, "doz"], ["Каток", 16, "roll"], ["Каток грунтовый", 13, "rollg"], ["Погрузчик", 10, "load"],
    ["Автокран", 8, "crane"], ["Миксер", 8, "mix"], ["Бензовоз", 7, "fuel"], ["Комбинированная дорожная машина", 6, "kdm"], ["Стационарный ДСК", 6, "dsk"], ["АБЗ", 6, "abz"],
    ["Асфальтоукладчик", 4, "paver"], ["Мобильный ДСК", 3, "mdsk"], ["БРУ", 3, "bru"], ["Фреза", 2, "mill"]];

  /* ---------- кнопки: текст прокручивается ---------- */
  $$(".roll").forEach(function (r) { var h = r.innerHTML; r.innerHTML = "<i>" + h + "</i><i aria-hidden=\"true\">" + h + "</i>"; });

  /* ---------- hero-видео: грузим после первого кадра, только без reduced motion ---------- */
  var vid = $(".hero-v"), tc = $("[data-tc]");
  function startVideo() {
    if (!vid || R || (navigator.connection && navigator.connection.saveData)) return;
    vid.src = innerWidth < 760 ? vid.dataset.srcM : vid.dataset.src;
    vid.addEventListener("playing", function () { vid.classList.add("on"); }, { once: true });
    var p = vid.play(); if (p && p.catch) p.catch(function () {});
    if (window.KIT) KIT.onView($(".hero"), function (v) { if (KIT.still) return; v ? vid.play().catch(function () {}) : vid.pause(); });
    d.addEventListener("kit:still", function () { KIT.still ? vid.pause() : vid.play().catch(function () {}); });
    if (tc) vid.addEventListener("timeupdate", function () { var s = Math.floor(vid.currentTime); tc.textContent = "00:" + (s < 10 ? "0" : "") + s; });
  }

  /* ---------- вход: знак «4», осевая линия, занавес уезжает вверх ---------- */
  var seen = root.classList.contains("seen");
  try { sessionStorage.setItem("su4-seen", 1); } catch (e) {}
  if (G && !R) {
    G.set(".hero .h1 .ln>span", { yPercent: 108 });
    var tl = G.timeline({ defaults: { ease: "expo.out" }, onStart: startVideo });
    if (!seen) {
      tl.from(".curtain-lg", { y: 30, opacity: 0, duration: .7 })
        .fromTo(".curtain-dash", { opacity: 1, clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: .7, ease: "power2.inOut" }, "<.2")
        .to(".curtain", { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, ">-.05")
        .set(".curtain", { display: "none" });
    } else { G.set(".curtain", { display: "none" }); }
    tl.fromTo(".hero-media", { scale: 1.12 }, { scale: 1, duration: 2.4, ease: "power3.out" }, seen ? 0 : "<-.7")
      .to(".hero .h1 .ln>span", { yPercent: 0, duration: 1.2, stagger: .11 }, "<.3")
      .from(".hero .kicker", { opacity: 0, y: 14, duration: .9 }, "<.1")
      .from(".hero .lead", { opacity: 0, y: 18, duration: 1 }, "<.25")
      .from(".hero .cta>*", { opacity: 0, y: 18, duration: 1, stagger: .08 }, "<.15")
      .from(".hero .trust li", { opacity: 0, y: 16, duration: 1, stagger: .1 }, "<.15")
      .from(".hero-hud, .hero-down, .hero-axis", { opacity: 0, duration: 1.2 }, "<");
    if (ST) {
      G.to(".hero-media", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      G.to(".hero-in", { yPercent: -10, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "30% top", end: "bottom top", scrub: true } });
    }
  } else { var c = $(".curtain"); if (c) c.style.display = "none"; }

  /* ---------- прогресс чтения: разметка заполняется ---------- */
  var pg = $(".progress i");
  if (pg) addEventListener("scroll", function () { pg.style.transform = "scaleX(" + Math.min(1, scrollY / (root.scrollHeight - innerHeight)).toFixed(4) + ")"; }, { passive: true });

  /* ---------- меню: подсветка бежит за курсором ---------- */
  var nav = $(".hdr nav"), run = $(".runner");
  if (nav && run && FINE) {
    $$("a", nav).forEach(function (a) { a.addEventListener("pointerenter", function () { run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; run.style.opacity = 1; }); });
    nav.addEventListener("pointerleave", function () { run.style.opacity = 0; });
  }

  /* ---------- курсор: прицел нивелира, перекрестие поворачивается по ходу движения ---------- */
  var cur = $(".cur");
  if (cur && FINE && !R) {
    var tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, ring = $(".cur-ring"), lab = $(".cur-t"), rot = 0;
    addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() { requestAnimationFrame(loop); var dx = tx - x, dy = ty - y; x += dx * .2; y += dy * .2;
      rot += (Math.min(45, Math.hypot(dx, dy) * .6) - rot) * .1;
      cur.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; ring.style.setProperty("--rot", rot.toFixed(1) + "deg"); })();
    d.addEventListener("pointerover", function (e) { var t = e.target.closest("[data-cur],[data-cur-ph]"); cur.classList.toggle("is-on", !!t); lab.textContent = t ? (t.dataset.cur || t.dataset.curPh) : ""; });
  }

  /* ---------- схема острова ---------- */
  var P = function (lon, lat) { return [(lon - 141.4) * 64, (54.55 - lat) * 100]; };
  function spline(pts, closed) { /* Catmull-Rom → кубические Безье */
    var n = pts.length, s = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (var i = 0; i < (closed ? n : n - 1); i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (!closed) { if (i === 0) p0 = p1; if (i === n - 2) p3 = p2; }
      s += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return s + (closed ? "Z" : "");
  }
  /* упрощённая береговая линия Сахалина (схема), по часовой от мыса Елизаветы */
  var COAST = [[142.72, 54.42], [142.98, 54.3], [143.05, 54.05], [143.15, 53.7], [143.25, 53.25], [143.3, 52.75], [143.28, 52.25], [143.25, 51.8], [143.35, 51.3], [143.42, 50.8], [143.33, 50.3], [143.2, 49.8], [143.1, 49.38],
    [143.45, 49.22], [143.95, 49.03], [144.4, 48.82], [144.72, 48.64], [144.45, 48.7], [143.95, 48.86], [143.5, 48.98], [143.15, 48.98], [142.95, 48.75], [142.86, 48.35], [142.72, 48.0], [142.58, 47.72], [142.66, 47.38], [142.98, 47.12],
    [143.25, 46.82], [143.45, 46.48], [143.56, 46.06], [143.33, 46.25], [143.05, 46.58], [142.8, 46.68], [142.52, 46.66], [142.3, 46.4], [142.12, 46.12], [142.04, 45.9], [141.9, 46.1], [141.84, 46.5], [141.95, 46.92], [142.04, 47.3],
    [142.04, 47.75], [142.05, 48.25], [142.06, 48.75], [142.1, 49.15], [142.14, 49.6], [142.1, 50.1], [142.12, 50.6], [142.15, 51.0], [142.03, 51.5], [141.76, 51.92], [141.66, 52.28], [141.74, 52.72], [141.86, 53.12], [142.1, 53.42],
    [142.26, 53.72], [142.46, 54.0], [142.3, 54.24], [142.46, 54.36]].map(function (p) { return P(p[0], p[1]); });
  /* дорога с юга на север через заводы и Южно-Сахалинск */
  var ROAD = [[141.88, 46.66], [142.12, 47.05], [142.74, 46.96], [142.8, 47.33], [142.7, 47.9], [142.86, 48.62], [143.1, 49.25], [142.86, 49.75], [142.82, 50.4], [142.82, 50.92], [142.86, 51.5], [143.08, 51.78]].map(function (p) { return P(p[0], p[1]); });
  var isl = $(".island"), svg = $(".map"), NS = "http://www.w3.org/2000/svg";
  function el(tag, at, parent) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); parent.appendChild(e); return e; }
  if (svg) {
    var coastD = spline(COAST, true), roadD = spline(ROAD, false);
    /* сетка широт и подписи морей */
    var gr = el("g", { class: "grat" }, svg); svg.insertBefore(gr, $(".m-coast", svg));
    for (var lat = 46; lat <= 54; lat++) { var gy = P(0, lat)[1]; el("line", { x1: -40, x2: 264, y1: gy, y2: gy }, gr); var gt = el("text", { x: 262, y: gy - 3, "text-anchor": "end" }, gr); gt.textContent = lat + "°"; }
    var s1 = el("text", { class: "sea", transform: "translate(14 560) rotate(-90)" }, gr); s1.textContent = "ТАТАРСКИЙ ПРОЛИВ";
    var s2 = el("text", { class: "sea", transform: "translate(212 180) rotate(90)" }, gr); s2.textContent = "ОХОТСКОЕ МОРЕ";
    var s3 = el("text", { class: "sea", x: 92, y: 832, "text-anchor": "middle" }, gr); s3.textContent = "ЗАЛИВ АНИВА";
    $(".m-coast", svg).setAttribute("d", coastD); $(".m-coast-f", svg).setAttribute("d", coastD);
    ["m-road-base", "m-road", "m-road-dash"].forEach(function (c) { $("." + c, svg).setAttribute("d", roadD); });
    /* маска, через которую «прокладывается» дорога */
    var defs = $("defs", svg), mask = el("mask", { id: "roadMask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 224, height: 880 }, defs);
    var mp = el("path", { d: roadD, fill: "none", stroke: "#fff", "stroke-width": 12, "stroke-linecap": "round", "stroke-linejoin": "round" }, mask);
    var g = el("g", { mask: "url(#roadMask)" }, svg); svg.insertBefore(g, $(".m-q", svg));
    g.appendChild($(".m-road", svg)); g.appendChild($(".m-road-dash", svg));
    var L = mp.getTotalLength(); mp.style.strokeDasharray = L; mp.style.strokeDashoffset = L;
    /* карьеры: точки-«камешки» вокруг центра района */
    var gq = $(".m-q", svg), byD = {};
    Q.forEach(function (q) { (byD[q[1]] = byD[q[1]] || []).push(q); });
    Object.keys(byD).forEach(function (k) {
      var c = P(DIST[k][0], DIST[k][1]), list = byD[k];
      list.forEach(function (q, i) { var a = i * 2.4, r = list.length > 1 ? 5 + i * 1.6 : 0;
        var qx = c[0] + Math.cos(a) * r, qy = c[1] + Math.sin(a) * r;
        el("path", { class: "qd", d: "M" + qx.toFixed(1) + " " + (qy - 3.4).toFixed(1) + "l3.4 3.4-3.4 3.4-3.4-3.4z" }, gq); });
      var t = el("text", { class: "qd-t", x: c[0] - 14, y: c[1] + 3, "text-anchor": "end" }, gq); t.textContent = k.replace("ский", "ск.") + " · " + list.length;
    });
    var gp = $(".m-p", svg);
    PLANTS.forEach(function (p) { var c = P(p[1], p[2]), gg = el("g", { class: "pd" }, gp);
      if (p[3]) el("circle", { class: "r", cx: c[0], cy: c[1], r: 9 }, gg);
      el("circle", { class: "c", cx: c[0], cy: c[1], r: 4.6 }, gg);
      var t = el("text", { class: "pd-t", x: c[0] + 13, y: c[1] + 3.5 }, gp); t.textContent = p[0] + (p[3] ? " · АБЗ+БРУ" : " · АБЗ"); });
    var hq = P(142.74, 46.96), gh = el("g", { class: "hq" }, $(".m-hq", svg));
    el("circle", { class: "c", cx: hq[0], cy: hq[1], r: 3.4 }, gh);
    var ht = el("text", { class: "hq-t", x: hq[0] + 9, y: hq[1] + 16 }, gh); ht.textContent = "Южно-Сахалинск";
  }
  var isteps = $$(".istep"), ibar = $(".ibar"), ibN = ibar && $("b", ibar);
  function setIStep(i) { isteps.forEach(function (s, k) { s.classList.toggle("on", k === i); }); if (ibN) ibN.textContent = "0" + (i + 1); }
  if (isl && G && ST && !R) {
    var qd = $$(".qd", svg), qt = $$(".qd-t", svg), pd = $$(".pd", svg), pt = $$(".pd-t", svg);
    var stl = G.timeline({ defaults: { ease: "none" } });
    stl.fromTo(qd, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, stagger: .03, duration: .3, ease: "back.out(2)" }, 0)
      .to(qt, { opacity: 1, stagger: .03, duration: .2 }, .2)
      .to(qd, { fill: "#F2611D", stagger: .02, duration: .25 }, 1)                     /* дробление: камень превращается в щебень */
      .to(qt, { opacity: 0, duration: .2 }, 1.8)
      .fromTo(pd, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, stagger: .08, duration: .3, ease: "back.out(2.4)" }, 2)
      .to(pt, { opacity: 1, stagger: .08, duration: .2 }, 2.1)
      .to(qd, { opacity: .35, fill: "#F4F1E8", duration: .3 }, 2.6)
      .fromTo(".hq .c", { attr: { r: 3.4 } }, { attr: { r: 7 }, duration: .25, yoyo: true, repeat: 3 }, 3)
      .to(mp, { strokeDashoffset: 0, duration: 1.8 }, 3.2);
    ST.create({ trigger: isl, start: "top top", end: function () { return "+=" + innerHeight * (WIDE() ? 3.6 : 3); }, pin: ".island-pin", scrub: .6, animation: stl,
      onUpdate: function (s) { var i = Math.min(4, Math.floor(s.progress * 5)); if (!isteps[i].classList.contains("on")) setIStep(i); if (ibar) ibar.style.setProperty("--p", s.progress.toFixed(3)); } });
  } else if (isl) { isl.classList.add("static"); if (svg) $("path", $("#roadMask")).style.strokeDashoffset = 0; }

  /* ---------- карьеры: список + фильтр ---------- */
  var ql = $(".qlist");
  if (ql) {
    ql.innerHTML = Q.map(function (q) { return '<li data-t="' + q[3] + '"><b>' + q[0] + '</b><small>' + q[1] + (q[1] === "Южно-Сахалинск" ? "" : " район") + '</small><i>' + q[2] + "</i></li>"; }).join("");
    $$(".chip").forEach(function (b) { b.addEventListener("click", function () {
      $$(".chip").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
      $$("li", ql).forEach(function (li) { li.classList.toggle("off", b.dataset.f !== "all" && li.dataset.t !== b.dataset.f); });
    }); });
  }

  /* ---------- техника: полосы по данным + витрина ---------- */
  var bars = $(".bars"), fsImg = $(".fs-img"), fsN = $(".fs-n"), fsName = $(".fs-name"), max = FLEET[0][1], cur2 = 0, touched = false;
  if (bars) {
    bars.innerHTML = FLEET.map(function (f, k) { return '<li tabindex="0" data-k="' + k + '" style="--k:' + k + ';--v:' + (f[1] / max).toFixed(3) + '"><span>' + f[0] + '</span><b class="num">' + f[1] + "</b><i></i></li>"; }).join("");
    var lis = $$("li", bars);
    function show(k, user) {
      if (user) touched = true; if (k === cur2 && fsImg.dataset.on) return; cur2 = k; fsImg.dataset.on = 1;
      lis.forEach(function (l, j) { l.classList.toggle("on", j === k); });
      var f = FLEET[k];
      var swap = function () { fsImg.src = "img/t-" + f[2] + ".webp"; fsImg.alt = f[0]; fsN.textContent = f[1]; fsName.textContent = f[0].toLowerCase(); };
      if (G && !R) { G.to(fsImg, { x: -60, opacity: 0, duration: .28, ease: "power2.in", onComplete: function () { swap(); G.fromTo(fsImg, { x: 70, opacity: 0 }, { x: 0, opacity: 1, duration: .6, ease: "expo.out" }); } }); }
      else swap();
    }
    lis.forEach(function (l, k) { l.addEventListener("pointerenter", function () { show(k, true); }); l.addEventListener("focus", function () { show(k, true); }); l.addEventListener("click", function () { show(k, true); }); });
    show(0);
    var timer = 0;
    if (window.KIT) KIT.onView(bars, function (v) {
      if (v) bars.classList.add("in");
      clearInterval(timer); if (v && !R) timer = setInterval(function () { if (!touched && !KIT.still) show((cur2 + 1) % FLEET.length); }, 2600);
    }, { threshold: .25 });
    else bars.classList.add("in");
    if (R) bars.classList.add("in");
  }

  /* ---------- бегущая лента техники: скорость от прокрутки ---------- */
  var tape = $("[data-marquee]");
  if (tape && G && !R) {
    var tw = G.to(tape, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
    tape.innerHTML += tape.innerHTML;
    if (ST) ST.create({ trigger: ".fleet", start: "top bottom", end: "bottom top", onUpdate: function (s) { var v = Math.min(4, 1 + Math.abs(s.getVelocity()) / 600); G.to(tw, { timeScale: s.direction < 0 ? -v : v, duration: .3, overwrite: true }); G.to(tw, { timeScale: s.direction < 0 ? -1 : 1, duration: 1.2, delay: .3 }); } });
  }

  /* ---------- летопись: горизонтальная лента на прокрутке (десктоп) ---------- */
  var hist = $(".hist"), track = $(".hist-track"), hy = $("[data-hy]");
  var YEARS = $$(".hc figcaption b").map(function (b) { return b.textContent.slice(0, 4); });
  if (hist && track && G && ST && !R && WIDE()) {
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth + 40); };
    G.to(track, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: hist, start: "top top", end: function () { return "+=" + dist(); }, pin: ".hist-pin", scrub: .7, invalidateOnRefresh: true,
      onUpdate: function (s) { var i = Math.min(YEARS.length - 1, Math.round(s.progress * (YEARS.length - 1))); if (hy.textContent !== YEARS[i]) hy.textContent = YEARS[i]; } } });
    $$(".hc img").forEach(function (im) { G.fromTo(im, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: hist, start: "top top", end: function () { return "+=" + dist(); }, scrub: true } }); });
  } else if (hist) hist.classList.add("static");

  if (ST) addEventListener("load", function () { ST.refresh(); });
})();
