/* SASCO v2 — разделы ниже первого экрана: прогресс, кнопки, отслеживание (демо), пролив по прокрутке,
   календарь линий, вкладки флота, бегущая строка портов от скорости прокрутки, параллакс, Яндекс-карта по клику. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var GS = window.gsap && window.ScrollTrigger && !REDUCED;
  if (GS) gsap.registerPlugin(ScrollTrigger);

  function curve(pts) { // Catmull-Rom → Безье
    var s = "M" + pts[0][0] + "," + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      s += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + "," + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + "," + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0] + "," + p2[1];
    }
    return s;
  }

  /* ---------- кнопки: заливка из точки входа, магнит у главных ---------- */
  $$(".btn").forEach(function (b) {
    var set = function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", (e.clientX - r.left) + "px"); b.style.setProperty("--y", (e.clientY - r.top) + "px"); };
    b.addEventListener("pointerenter", set); b.addEventListener("pointerleave", set);
  });
  if (FINE && !REDUCED) $$(".hdr-cta, .btn-send").forEach(function (b) {
    b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .3).toFixed(1) + "px)"; });
    b.addEventListener("pointerleave", function () { b.style.transform = ""; });
  });

  /* ---------- прогресс чтения и текущий раздел в меню ---------- */
  var bar = $(".progress i"), links = $$(".nav a[href^='#']"), secs = links.map(function (a) { return $(a.hash); }), ticking = false;
  function onScroll() {
    ticking = false;
    var h = root.scrollHeight - innerHeight; if (bar) bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")";
    var mid = innerHeight * .4, cur = -1;
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < mid) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("cur-sec", i === cur); });
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* ---------- отслеживание груза (демо: ведёт на поиск sasco.ru) ---------- */
  var trk = $("#track");
  if (trk) trk.addEventListener("submit", function (e) {
    e.preventDefault(); var v = trk.trk.value.trim(), out = $(".trk-out", trk);
    out.textContent = "";
    if (!v) { out.textContent = "Введите номер коносамента или контейнера."; return; }
    out.append("В рабочей версии здесь будет статус груза «" + v + "» из системы SASCO. Сейчас поиск работает на ");
    var a = d.createElement("a"); a.href = "https://www.sasco.ru/service/find/"; a.target = "_blank"; a.rel = "noopener"; a.textContent = "sasco.ru"; out.append(a, ".");
  });

  /* ---------- пролив: паром идёт по маршруту вместе с прокруткой ---------- */
  var S = window.SASCO_STRAIT, strait = $(".strait");
  if (S && strait) {
    $(".strait-land", strait).setAttribute("d", S.land);
    var route = $(".strait-route", strait), trail = $(".strait-trail", strait), ship = $(".strait-ship", strait), D = curve(S.route);
    route.setAttribute("d", D); trail.setAttribute("d", D);
    var L = route.getTotalLength(); trail.style.strokeDasharray = L;
    var place = function (t) {
      var a = route.getPointAtLength(L * t), b = route.getPointAtLength(Math.min(L, L * t + 2)), ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      ship.setAttribute("transform", "translate(" + a.x.toFixed(1) + "," + a.y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")");
      trail.style.strokeDashoffset = (L * (1 - t)).toFixed(1);
    };
    if (GS) {
      place(0);
      ScrollTrigger.create({ trigger: ".ferry", start: "top 60%", end: "bottom bottom", scrub: true, onUpdate: function (s) { place(s.progress); } });
      gsap.to(".strait-ship .ping", { attr: { r: 54 }, opacity: 0, duration: 2.4, repeat: -1, ease: "power1.out" });
    } else place(1);
  }

  /* ---------- календарь линий: 12 месяцев, заливка по данным ---------- */
  var MS = "ЯФМАМИИАСОНД";
  var mh = $(".log-mh"); if (mh) { mh.textContent = ""; MS.split("").forEach(function (m) { var s = d.createElement("span"); s.textContent = m; mh.appendChild(s); }); }
  $$(".mo").forEach(function (m) {
    m.dataset.m.split("").forEach(function (v, k) { var i = d.createElement("i"); if (v === "1") i.className = "on"; i.style.setProperty("--k", k); m.appendChild(i); });
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("go"); io.unobserve(e.target); } }); }, { threshold: .6 });
    $$(".mo").forEach(function (m) { io.observe(m); });
  }

  /* ---------- вкладки флота (клавиатура: стрелки, Home/End) ---------- */
  var tabs = $$(".tab");
  function sel(t, focus) {
    tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
    if (focus) t.focus();
    var p = $("#" + t.getAttribute("aria-controls"));
    if (window.gsap && !REDUCED) {
      gsap.fromTo(p.querySelectorAll(".panel-ph img"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .9, stagger: .08, ease: "expo.inOut", clearProps: "clipPath" });
      gsap.fromTo(p.querySelectorAll(".big-n, .names li, .note, .lnk"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .55, stagger: .035, ease: "power3.out" });
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { sel(t); });
    t.addEventListener("keydown", function (e) {
      var k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return; e.preventDefault(); sel(tabs[(k + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- бегущая строка портов: скорость и направление от прокрутки ---------- */
  var run = $(".run-t"), runBox = $(".ports-run");
  if (run && !REDUCED) {
    var half = 0, x = 0, v = 0, lastY = scrollY, lastT = performance.now(), on = true, rid = 0;
    run.innerHTML += run.innerHTML; // две копии для бесшовного цикла
    var measure = function () { half = run.scrollWidth / 2; };
    measure(); addEventListener("resize", measure);
    var dir = 1;
    var step = function (now) {
      rid = 0;
      var dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
      var dy = scrollY - lastY; lastY = scrollY;
      if (dy) dir = dy > 0 ? 1 : -1;
      v += ((Math.abs(dy) / Math.max(dt, .001)) * .25 - v) * .08; // плавно от скорости прокрутки
      x -= dir * (34 + Math.min(v, 900)) * dt;
      if (half) { x %= half; if (x > 0) x -= half; }
      run.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      if (on) rid = requestAnimationFrame(step);
    };
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on && !rid) { lastT = performance.now(); lastY = scrollY; rid = requestAnimationFrame(step); } }).observe(runBox);
  }

  /* ---------- тихая жизнь: контур «81», фото капитана ---------- */
  if (GS) {
    gsap.to(".co-81", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".company", start: "top bottom", end: "bottom top", scrub: true } });
    if (FINE) gsap.fromTo(".career-ph img", { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".career", start: "top bottom", end: "bottom top", scrub: true } });
  }

  /* ---------- Яндекс-карта по клику ---------- */
  $$(".ymap").forEach(function (m) {
    $(".ymap-btn", m).addEventListener("click", function () {
      var ll = m.dataset.ll, f = d.createElement("iframe");
      f.src = "https://yandex.ru/map-widget/v1/?ll=" + ll + "&z=16&pt=" + ll + ",pm2rdm"; f.title = "Головной офис SASCO на Яндекс Картах"; f.loading = "lazy"; f.allowFullscreen = true;
      m.textContent = ""; m.appendChild(f);
    });
  });
})();
