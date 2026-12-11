/* Главстрой — разделы: путь объекта (шаги ↔ фото, свая-прогресс), сроки, карта Якутии, значки технологии, лента */
(function () {
  "use strict";
  var d = document, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- путь объекта: активный шаг по центру экрана меняет фото; свая уходит вниз по прогрессу секции --- */
  function path() {
    var steps = $$(".step"), shots = $$(".shot"), pile = $(".rail-pile"), body = $(".path-body"); if (!steps.length) return;
    /* телефон: фото встаёт в сам шаг, без закрепления — текст не уходит под картинку */
    if (matchMedia("(max-width:900px)").matches) steps.forEach(function (st, i) { if (shots[i]) { var f = shots[i].cloneNode(true); f.className = "shot-in"; st.insertBefore(f, st.firstChild); } });
    function set(i) { steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); shots.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); }
    set(0);
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) set(steps.indexOf(e.target)); }); }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(function (s) { io.observe(s); });
    if (!pile) return;
    if (REDUCED) { pile.style.setProperty("--pp", 1); return; }
    var tick = false;
    function upd() { tick = false; var r = body.getBoundingClientRect(), vh = innerHeight; var p = (vh * .5 - r.top) / Math.max(1, r.height - vh * .2); pile.style.setProperty("--pp", Math.max(.04, Math.min(1, p)).toFixed(3)); }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }

  /* --- сроки: полосы растут, когда блок попал в кадр --- */
  function gantt() {
    var g = $(".gantt"); if (!g) return;
    if (REDUCED) return g.classList.add("in");
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { g.classList.add("in"); o.disconnect(); } }, { threshold: .35 }).observe(g);
  }

  /* --- карта: контур Якутии (OSM), точки Якутск и Сунтар, связь со списком --- */
  function map() {
    var svg = $(".map"), G = window.GS_GEO; if (!svg || !G) return;
    var NS = "http://www.w3.org/2000/svg", W = 1000, H = 760, pad = 30, ring = G.outline[0];
    var lat0 = 66, k = Math.cos(lat0 * Math.PI / 180);
    var xs = ring.map(function (p) { return p[0] * k; }), ys = ring.map(function (p) { return p[1]; });
    var minX = Math.min.apply(0, xs), maxX = Math.max.apply(0, xs), minY = Math.min.apply(0, ys), maxY = Math.max.apply(0, ys);
    var s = Math.min((W - pad * 2) / (maxX - minX), (H - pad * 2) / (maxY - minY));
    var ox = (W - (maxX - minX) * s) / 2, oy = (H - (maxY - minY) * s) / 2;
    function P(lon, lat) { return [ox + (lon * k - minX) * s, oy + (maxY - lat) * s]; }
    function el(n, a, p) { var e = d.createElementNS(NS, n); for (var key in a) e.setAttribute(key, a[key]); (p || svg).appendChild(e); return e; }
    [60, 65, 70].forEach(function (lat) { var a = P(105, lat), b = P(165, lat); el("line", { class: "lat", x1: a[0], y1: a[1], x2: b[0], y2: b[1] }); });
    el("path", { class: "land", d: "M" + ring.map(function (p) { var q = P(p[0], p[1]); return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join("L") + "Z" });
    var pins = { yak: { ll: [129.73, 62.03], t: "Якутск", n: "3 объекта и офис", dx: 18 }, sun: { ll: [117.65, 62.16], t: "Сунтар", n: "площадь, Духовный центр", dx: -18, end: true } };
    Object.keys(pins).forEach(function (id) {
      var p = pins[id], q = P(p.ll[0], p.ll[1]), g = el("g", { class: "pin", "data-pin": id, transform: "translate(" + q[0].toFixed(1) + " " + q[1].toFixed(1) + ")" });
      el("circle", { class: "halo", r: 26 }, g); el("circle", { class: "core", r: 7 }, g);
      var ta = p.end ? "end" : "start"; el("text", { x: p.dx, y: -4, "text-anchor": ta }, g).textContent = p.t; var sm = el("text", { class: "small", x: p.dx, y: 16, "text-anchor": ta }, g); sm.textContent = p.n;
      p.g = g;
    });
    function hot(id, on) { var p = pins[id]; if (p) p.g.classList.toggle("is-hot", on); var li = $('.geo-list [data-pin="' + id + '"]'); if (li) li.classList.toggle("is-hot", on); }
    $$(".geo-list [data-pin]").forEach(function (li) { var id = li.getAttribute("data-pin"); li.addEventListener("pointerenter", function () { hot(id, true); }); li.addEventListener("pointerleave", function () { hot(id, false); }); });
    Object.keys(pins).forEach(function (id) { pins[id].g.addEventListener("pointerenter", function () { hot(id, true); }); pins[id].g.addEventListener("pointerleave", function () { hot(id, false); }); });
    if (REDUCED || !window.gsap) return;
    gsap.to(".map .halo", { scale: 1.6, opacity: 0, duration: 2.6, repeat: -1, ease: "sine.out", stagger: 1.3 });
  }

  /* --- значки технологии рисуются линией при появлении --- */
  function icons() {
    if (REDUCED || !window.gsap || !window.DrawSVGPlugin) return;
    gsap.registerPlugin(DrawSVGPlugin);
    $$(".layers li").forEach(function (li, i) {
      var p = $(".dr", li); gsap.set(p, { drawSVG: "0%" });
      new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { gsap.to(p, { drawSVG: "100%", duration: 1.6, ease: "power2.inOut", delay: (i % 3) * .15 }); o.disconnect(); } }, { threshold: .4 }).observe(li);
    });
  }

  /* --- лента объектов: базовый ход + ускорение от скорости прокрутки --- */
  function ticker() {
    var t = $(".ticker-in"); if (!t || REDUCED) return;
    t.innerHTML += t.innerHTML; var x = 0, v = 0, last = scrollY, on = false;
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; }).observe(t);
    (function loop() {
      requestAnimationFrame(loop);
      var y = scrollY, dv = Math.abs(y - last); last = y; v += (dv * .5 - v) * .1;
      if (!on || d.documentElement.classList.contains("still")) return;
      var w = t.scrollWidth / 2; x -= .5 + Math.min(v, 14); if (-x >= w) x += w;
      t.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    })();
  }

  function start() { path(); gantt(); map(); icons(); ticker(); }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();
