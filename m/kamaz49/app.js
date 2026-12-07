(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var GEO = window.KAMAZ_GEO || null;
  if (window.KAMAZ_GEO) GEO = window.KAMAZ_GEO;

  /* прогресс страницы и активный пункт меню */
  var bar = $(".progress"), links = $$(".nav a[href^='#']"), secs = links.map(function (a) { return $(a.hash); });
  var tick = false;
  function onScroll() {
    tick = false; var h = root.scrollHeight - innerHeight; bar.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0);
    var y = innerHeight * .35, k = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < y) k = i; });
    links.forEach(function (a, i) { a.classList.toggle("is-cur", i === k); });
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* курсор v2 — перекрестие, в hero.js */

  /* лента техники: кнопки и колесо мыши вбок */
  var rail = $("[data-rail]");
  if (rail) {
    $$(".rbtn").forEach(function (b) { b.addEventListener("click", function () { rail.scrollBy({ left: +b.dataset.dir * rail.clientWidth * .7, behavior: REDUCED ? "auto" : "smooth" }); }); });
    rail.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); rail.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 380, behavior: REDUCED ? "auto" : "smooth" }); } });
  }

  /* гарантия: спидометр по таблице гарантии ПАО «КАМАЗ» */
  var wg = $(".warranty");
  if (wg) {
    var MAX = 250000, btns = $$(".war-pick button", wg), run = $(".war-run input", wg), out = $("#war-out"), svg = $(".gauge svg", wg), ticks = $(".g-ticks", wg);
    var km = $(".g-km", wg), mo = $(".g-mo", wg), note = $(".g-note", wg), sel = btns[0];
    for (var k = 0; k <= 5; k++) { // деления 0…250 тыс. км по дуге 240°
      var ang = (-120 + k * 48) * Math.PI / 180, cx = 200, cy = 210, R1 = 172, R2 = 150, R3 = 124, ln = d.createElementNS("http://www.w3.org/2000/svg", "line"), tx2 = d.createElementNS("http://www.w3.org/2000/svg", "text");
      ln.setAttribute("x1", cx + Math.sin(ang) * R1); ln.setAttribute("y1", cy - Math.cos(ang) * R1); ln.setAttribute("x2", cx + Math.sin(ang) * R2); ln.setAttribute("y2", cy - Math.cos(ang) * R2);
      tx2.setAttribute("x", cx + Math.sin(ang) * R3); tx2.setAttribute("y", cy - Math.cos(ang) * R3 + 4); tx2.setAttribute("text-anchor", "middle"); tx2.textContent = k * 50 + (k ? "" : " тыс.");
      ticks.append(ln, tx2);
    }
    var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); };
    function upd() {
      var lim = +sel.dataset.km, m = +sel.dataset.mo, r = +run.value, unl = lim === 0;
      svg.style.setProperty("--gw", unl ? 100 : (lim / MAX * 100).toFixed(2));
      svg.style.setProperty("--gr", (r / MAX * 100).toFixed(2));
      svg.style.setProperty("--ga", (-120 + (unl ? 1 : lim / MAX) * 240).toFixed(1) + "deg");
      km.textContent = unl ? "без ограничения" : fmt(lim); mo.textContent = m;
      mo.nextElementSibling.textContent = m === 36 ? "месяцев по сроку" : "месяца по сроку";
      var left = unl ? null : lim - r;
      out.value = out.textContent = fmt(r) + " км · " + (unl ? "по пробегу гарантия не ограничена, действует срок " + m + " мес." : left > 0 ? "до конца гарантии по пробегу " + fmt(left) + " км" : "по пробегу гарантия исчерпана — спросите про продлённую");
      note.textContent = sel.dataset.n + ". Что наступит раньше — пробег или срок.";
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { sel = b; btns.forEach(function (x) { x.setAttribute("aria-checked", x === b); x.tabIndex = x === b ? 0 : -1; }); upd(); });
      b.addEventListener("keydown", function (e) { var n = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!n) return; e.preventDefault(); var j = (i + n + btns.length) % btns.length; btns[j].focus(); btns[j].click(); });
      b.tabIndex = i ? -1 : 0;
    });
    run.addEventListener("input", upd); upd();
  }

  /* документы крупно */
  var lb = $(".lb");
  $$(".cert").forEach(function (c) { c.addEventListener("click", function () { var im = $("img", lb); im.src = c.dataset.full; im.alt = $("img", c).alt; lb.showModal ? lb.showModal() : lb.setAttribute("open", ""); }); });
  if (lb) { $(".lb-x", lb).addEventListener("click", function () { lb.close(); }); lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); }); }

  /* карта по клику */
  var mp = $("[data-map]");
  if (mp) {
    var rt = $("[data-route]", mp); if (window.KAMAZ_GEO) rt.href = "https://yandex.ru/maps/?rtext=~" + GEO.lat + "," + GEO.lon;
    $("[data-map-open]", mp).addEventListener("click", function () {
      if ($("iframe", mp)) return;
      var f = d.createElement("iframe"); f.title = "Магаданский автоцентр КАМАЗ на Яндекс Картах"; f.loading = "lazy";
      f.src = "https://yandex.ru/map-widget/v1/?ll=" + GEO.lon + "," + GEO.lat + "&z=15&pt=" + GEO.lon + "," + GEO.lat + ",pm2rdm";
      mp.prepend(f); this.remove();
    });
  }

  /* GSAP: линия шагов ремонта, контурный год, лёгкий параллакс фото */
  if (window.gsap && window.ScrollTrigger && !REDUCED) {
    gsap.registerPlugin(ScrollTrigger);
    var st = $(".steps");
    if (st) ScrollTrigger.create({ trigger: st, start: "top 80%", end: "bottom 50%", scrub: true, onUpdate: function (s) { st.style.setProperty("--st", (s.progress * 100).toFixed(1) + "%"); } });
    var yr = $(".about-year");
    if (yr) gsap.fromTo(yr, { "--ax": "-8%" }, { "--ax": "6%", ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true } });
    // трасса «Колыма»: линия рисуется от Магадана прокруткой
    var kl = $(".kol-line");
    if (kl && window.DrawSVGPlugin) {
      gsap.registerPlugin(DrawSVGPlugin);
      gsap.fromTo(kl, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: ".kol-map", start: "top 90%", end: "bottom 80%", scrub: .6 } });
    }
  } else { var s2 = $(".steps"); if (s2) s2.style.setProperty("--st", "100%"); }

  /* лента-разметка: едет сама, от скорости прокрутки ускоряется и меняет направление */
  var tape = $(".tape-in");
  if (tape && !REDUCED) {
    var tx = 0, v = 0, dir = -1, lastY = scrollY, lastT = 0, vis = false, raf = 0;
    var step = function (t) {
      raf = 0; if (!vis || root.classList.contains("still")) { lastT = 0; return; }
      var dt = lastT ? Math.min(.05, (t - lastT) / 1000) : .016; lastT = t;
      var dy = scrollY - lastY; lastY = scrollY; if (dy) dir = dy > 0 ? -1 : 1;
      v += (Math.min(40, Math.abs(dy)) * 18 - v) * .08;
      var w = tape.scrollWidth / 2; tx += dir * (40 + v) * dt; if (tx < -w) tx += w; if (tx > 0) tx -= w;
      tape.style.transform = "translate3d(" + tx.toFixed(1) + "px,0,0)";
      raf = requestAnimationFrame(step);
    };
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(step); }).observe(tape.parentNode);
    d.addEventListener("kit:still", function () { if (vis && !raf) raf = requestAnimationFrame(step); });
  }
})();
