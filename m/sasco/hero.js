/* SASCO v2 — первый экран «Морская карта линий».
   Карта: суша Natural Earth, порты Nominatim (chart.js). Линии рисуются, суда-метки идут по ним (положение условное),
   легенда меняет фото судна (реальные фото sasco.ru), курсор-визир показывает координаты. */
(function () {
  "use strict";
  var C = window.SASCO_CHART, d = document, root = d.documentElement;
  var hero = d.querySelector(".nchart"); if (!C || !hero) { root.classList.remove("anim"); return; }
  var NS = "http://www.w3.org/2000/svg";
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var box = $(".ch-map"), svg = $(".ch-svg"), fr = $(".ch-frame"), coord = $(".ch-coord");
  var K = C.K, S = C.S;
  var P = function (lon, lat) { if (lon < 0) lon += 360; return [(lon - C.x0) * K * S, (C.y1 - lat) * S]; };
  var inv = function (x, y) { return [x / (K * S) + C.x0, C.y1 - y / S]; };
  var el = function (tag, a, parent) { var e = d.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; };

  /* ---------- статичная часть карты (в единицах карты) ---------- */
  ["ch-shoal", "ch-land", "ch-coast"].forEach(function (c) { $("." + c, svg).setAttribute("d", C.land); });
  var grat = $(".ch-grat", svg), gd = "";
  for (var lo = 105; lo <= 225; lo += 5) { var a = P(lo, 78), b = P(lo, 30); gd += "M" + a[0].toFixed(1) + "," + a[1] + "V" + b[1]; }
  for (var la = 30; la <= 78; la += 5) { var a2 = P(100, la), b2 = P(225, la); gd += "M" + a2[0] + "," + a2[1].toFixed(1) + "H" + b2[0].toFixed(1); }
  var gp = el("path", { d: gd }, grat);
  function curve(pts) { // Catmull-Rom → Безье
    var s = "M" + pts[0][0] + "," + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      s += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(2) + "," + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(2) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(2) + "," + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(2) + " " + p2[0] + "," + p2[1];
    }
    return s;
  }
  var routes = {}, rg = $(".ch-routes", svg);
  Object.keys(C.routes).forEach(function (k) { routes[k] = el("path", { d: curve(C.routes[k]), "data-k": k }, rg); });
  var HOT = { ferry: ["vanino", "kholmsk"], korsakov: ["vostochny", "vladivostok", "korsakov"], magadan: ["vladivostok", "magadan"], pevek: ["nakhodka", "pevek"] };
  var PORTS = [ // подпись: смещение и выравнивание (px)
    ["vanino", "Ванино", -10, 4, "end"], ["kholmsk", "Холмск", 10, 5, "start"], ["korsakov", "Корсаков", 10, 15, "start"],
    ["vladivostok", "Владивосток", -10, 3, "end"], ["vostochny", "", 0, 0, "start"], ["nakhodka", "Находка · Восточный", 4, 20, "start"],
    ["magadan", "Магадан", 9, -6, "start"], ["pevek", "Певек", 0, 20, "middle"]];
  var MOB = { vladivostok: [0, 0, 7, -9, "start"], nakhodka: [0, 0, 9, 10, "start"] }; // телефон: подписи внутри рамки
  var NAMES = [ // [lon, lat, текст, поворот, класс, размер]
    [151.3, 50.3, "Охотское море", 0, "nm-sea"], [140.95, 51.2, "Татарский пролив", -76, "nm-sea", .72], [183.5, 62.2, "Берингово море", 0, "nm-sea"],
    [163.2, 46.4, "Тихий океан", 0, "nm-sea"],
    [142.85, 50.4, "Сахалин", -83, "nm-land"], [159.1, 57.2, "Камчатка", -60, "nm-land"], [174.6, 66.4, "Чукотка", 0, "nm-land"]];

  /* ---------- раскладка: вид карты под размер экрана, рамка со шкалой в пикселях ---------- */
  var vb = [0, 0, 1, 1], sx = 1, W = 0, H = 0, wide = false, ports = {}, ships = [];
  function layout() {
    W = box.clientWidth; H = box.clientHeight; if (!W || !H) return;
    wide = innerWidth > 1100;
    if (wide) { // широта 40,9–73,6 по высоте, левый край — 121° в. д.
      var t = P(121, 73.6), bt = P(121, 40.9), vh = bt[1] - t[1]; vb = [t[0], t[1], vh * W / H, vh];
    } else { // все линии целиком, по центру
      var A = P(124.6, 73.4), B = P(193.4, 40.6), bw = B[0] - A[0], bh = B[1] - A[1], s = Math.min(W / bw, H / bh), w = W / s, h = H / s;
      vb = [A[0] - (w - bw) / 2, A[1] - (h - bh) / 2, w, h];
    }
    sx = W / vb[2];
    svg.setAttribute("viewBox", vb.map(function (v) { return v.toFixed(2); }).join(" "));
    var u = 1 / sx;
    $(".ch-shoal", svg).setAttribute("stroke-width", (wide ? 11 : 7) * u);
    $(".ch-coast", svg).setAttribute("stroke-width", .8 * u);
    gp.setAttribute("stroke-width", .8 * u);
    Object.keys(routes).forEach(function (k) { routes[k].setAttribute("stroke-width", (k === active ? 3 : 1.7) * u); });
    drawFrame();
  }
  var X = function (ux) { return (ux - vb[0]) * sx; }, Y = function (uy) { return (uy - vb[1]) * sx; };
  function drawFrame() {
    fr.setAttribute("viewBox", "0 0 " + W + " " + H); fr.textContent = "";
    var hdr = parseFloat(getComputedStyle(root).getPropertyValue("--hdr-h")) || 72;
    var m = wide ? 14 : 6, top = wide ? hdr + 6 : m, L = m, R = W - m, T = top, Bm = H - m, bar = wide ? 5 : 4;
    var g = el("g", { "class": "fr" }, fr);
    el("rect", { x: L, y: T, width: R - L, height: Bm - T, "class": "fr-line" }, g);
    el("rect", { x: L + bar, y: T + bar, width: R - L - 2 * bar, height: Bm - T - 2 * bar, "class": "fr-line", "stroke-width": .6 }, g);
    var u0 = inv(vb[0], vb[1]), u1 = inv(vb[0] + vb[2], vb[1] + vb[3]); // [lon,lat] углов
    for (var la = Math.ceil(u1[1]); la <= Math.floor(u0[1]); la++) {
      var y = Y(P(150, la)[1]), y2 = Y(P(150, la + 1)[1]);
      if (la % 2 === 0) { var yt = Math.max(T + bar, y2), yb = Math.min(Bm - bar, y); if (yb > yt) { el("rect", { x: L, y: yt, width: bar, height: yb - yt, "class": "fr-bar" }, g); el("rect", { x: R - bar, y: yt, width: bar, height: yb - yt, "class": "fr-bar" }, g); } }
      if (la % 5 === 0 && y > T + 20 && y < Bm - 12) { var tx = el("text", { x: L + bar + 5, y: y + 4, "class": "fr-lbl" }, g); tx.textContent = la + "°"; }
    }
    for (var lo = Math.ceil(u0[0]); lo <= Math.floor(u1[0]); lo++) {
      var x = X(P(lo, 50)[0]), x2 = X(P(lo + 1, 50)[0]);
      if (lo % 2 === 0) { var xl = Math.max(L + bar, x), xr = Math.min(R - bar, x2); if (xr > xl) { el("rect", { x: xl, y: T, width: xr - xl, height: bar, "class": "fr-bar" }, g); el("rect", { x: xl, y: Bm - bar, width: xr - xl, height: bar, "class": "fr-bar" }, g); } }
      if (wide && lo % 5 === 0 && x > L + 30 && x < R - 30) { var t2 = el("text", { x: x + 3, y: Bm - bar - 5, "class": "fr-lbl" }, g); t2.textContent = (lo > 180 ? 360 - lo : lo) + "°"; }
    }
    var nm = el("g", { "class": "cnames" }, fr);
    NAMES.forEach(function (n) {
      if (!wide && n[5]) return; // мелкие подписи проливов на телефоне не помещаются
      var p = P(n[0], n[1]), t = el("text", { x: X(p[0]), y: Y(p[1]), "class": n[4], "text-anchor": "middle", transform: n[3] ? "rotate(" + n[3] + " " + X(p[0]) + " " + Y(p[1]) + ")" : "" }, nm);
      if (n[5]) t.style.fontSize = (wide ? 17 : 13) * n[5] + "px";
      t.textContent = n[2];
    });
    var pg = el("g", { "class": "cports" }, fr); ports = {};
    PORTS.forEach(function (q) {
      var c = C.ports[q[0]], gg = el("g", { "class": "cpt", "data-p": q[0] }, pg);
      el("circle", { cx: X(c[0]), cy: Y(c[1]), r: wide ? 4.2 : 3.4 }, gg);
      var o = !wide && MOB[q[0]] || q;
      if (q[1]) { var t = el("text", { x: X(c[0]) + o[2], y: Y(c[1]) + o[3], "text-anchor": o[4] }, gg); t.textContent = q[1]; }
      ports[q[0]] = gg;
    });
    var sg = el("g", { "class": "cships" }, fr);
    ships.forEach(function (s) { s.g = el("g", { "class": "cship" }, sg); el("path", { d: "M8 0L3.5-3.6H-7V3.6H3.5Z" }, s.g); });
    markHot(); placeShips(performance.now());
  }

  /* ---------- суда-метки: медленно, цикл ≥ 60 с ---------- */
  ships = [ // route, период (с), режим, сдвиг фазы
    { k: "ferry", T: 60, pp: true, ph: 0 }, { k: "ferry", T: 60, pp: true, ph: .5 },
    { k: "korsakov", T: 96, ph: .35 }, { k: "magadan", T: 130, ph: .6 }, { k: "pevek", T: 170, ph: .22 }];
  var t0 = performance.now(), SV = { v: 1 };
  function placeShips(now) {
    ships.forEach(function (s) {
      if (!s.g) return;
      var path = routes[s.k], L = s.L || (s.L = path.getTotalLength());
      var f = ((now - t0) / 1000 / s.T + s.ph) % 1, op = 1;
      if (s.pp) { f = f < .5 ? f * 2 : 2 - f * 2; f = f * f * (3 - 2 * f); } // туда-обратно с причаливанием
      else op = Math.min(1, f / .04, (1 - f) / .04);
      var back = s.pp && ((((now - t0) / 1000 / s.T + s.ph) % 1) >= .5);
      var a = path.getPointAtLength(f * L), b = path.getPointAtLength(Math.min(L, Math.max(0, f * L + (back ? -1 : 1) * .6)));
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      if (f * L + .6 > L && !back) ang = s.ang || ang; s.ang = ang;
      s.g.setAttribute("transform", "translate(" + X(a.x).toFixed(1) + " " + Y(a.y).toFixed(1) + ") rotate(" + ang.toFixed(1) + ")" + (wide ? " scale(1.25)" : " scale(.9)"));
      s.g.style.opacity = ((s.k === active ? 1 : .45) * op * SV.v).toFixed(3);
    });
  }
  var raf = 0, visible = true;
  // суда идут медленно (круг 60–170 с): 10 обновлений в секунду хватает и не нагружают WebKit
  function loop(now) { raf = 0; placeShips(now); if (visible && !REDUCED) raf = setTimeout(function () { raf = requestAnimationFrame(loop); }, SV.v < 1 ? 16 : 100); }
  function run() { if (!raf && !REDUCED && visible) raf = requestAnimationFrame(loop); }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting && !d.hidden; run(); }).observe(hero);
  d.addEventListener("visibilitychange", function () { visible = !d.hidden; run(); });

  /* ---------- легенда: линия → маршрут, порты и фото судна ---------- */
  var active = "ferry", btns = $$(".ch-legend button"), imgs = $$(".ch-ph img"), cap = $(".ch-ph figcaption");
  function markHot() {
    Object.keys(ports).forEach(function (p) { ports[p].classList.toggle("hot", HOT[active].indexOf(p) > -1); });
  }
  function pick(k, fromUser) {
    if (k === active && fromUser) return;
    active = k; var u = 1 / sx;
    btns.forEach(function (b) { var on = b.dataset.k === k; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    Object.keys(routes).forEach(function (r) { var on = r === k; routes[r].classList.toggle("dim", !on); routes[r].setAttribute("stroke-width", (on ? 3 : 1.7) * u); });
    imgs.forEach(function (im) { var on = im.dataset.k === k; if (on) { im.loading = "eager"; cap.textContent = im.alt; } im.classList.toggle("on", on); });
    markHot(); if (REDUCED) placeShips(performance.now());
  }
  btns.forEach(function (b) { b.addEventListener("click", function () { pick(b.dataset.k, true); }); });
  imgs[0].classList.add("on");

  /* ---------- курсор-визир с широтой и долготой ---------- */
  if (FINE && !REDUCED) (function () {
    var c = $(".ccur"), tag = $(".ccur-t"); if (!c) return;
    root.classList.add("has-ccur");
    var mx = 0, my = 0, id = 0;
    var dm = function (v) { var dd = Math.floor(v), mm = Math.round((v - dd) * 60); if (mm === 60) { dd++; mm = 0; } return dd + "°" + (mm < 10 ? "0" : "") + mm + "′"; };
    function frame() {
      id = 0; c.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      var r = box.getBoundingClientRect(), el0 = d.elementFromPoint(mx, my), over = !!el0 && hero.contains(el0) && !el0.closest(".ch-card,.ch-inset");
      c.classList.toggle("map", over); coord.classList.toggle("on", over);
      c.classList.toggle("on-night", !!(el0 && el0.closest("[data-theme=night]")));
      if (over) {
        var g = inv(vb[0] + (mx - r.left) / sx, vb[1] + (my - r.top) / sx), lo = g[0], txt = dm(g[1]) + " с. ш. · " + (lo > 180 ? dm(360 - lo) + " з. д." : dm(lo) + " в. д.");
        tag.textContent = txt; coord.textContent = txt;
      }
    }
    addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; root.classList.add("ccur-on"); if (!id) id = requestAnimationFrame(frame); }, { passive: true });
    d.addEventListener("mouseleave", function () { root.classList.remove("ccur-on"); });
    hero.addEventListener("mouseover", function (e) { c.classList.toggle("act", !!e.target.closest("a,button")); });
    var main = $(".ch-main");
    main.addEventListener("pointermove", function (e) { var r = main.getBoundingClientRect(); main.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * .22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * .32).toFixed(1) + "px)"; });
    main.addEventListener("pointerleave", function () { main.style.transform = ""; });
  })();

  /* ---------- вход ≤ 3,5 с: сетка → суша → картуш → линии → фото → порты → суда ---------- */
  layout();
  // размер коробки карты, а не окна: WebKit запускает defer-скрипт до окончательной раскладки
  var rz = 0, relayout = function () { if (!rz) rz = requestAnimationFrame(function () { rz = 0; if (box.clientWidth !== W || box.clientHeight !== H) { layout(); pick(active); } }); };
  if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(box); else addEventListener("resize", relayout);
  if (window.gsap && root.classList.contains("anim")) {
    if (window.DrawSVGPlugin) gsap.registerPlugin(DrawSVGPlugin);
    var q = function (s) { return $$(s, hero); };
    var card = q(".ch-card > *"), lines = q(".ch-h .ln > span");
    gsap.set([".ch-grat", ".ch-shoal", ".ch-land", ".ch-coast", ".ch-frame", ".ch-note", ".ch-inset"].map(function (s) { return $(s, hero); }).concat(card), { autoAlpha: 0 });
    gsap.set(".ch-routes", { autoAlpha: 1 });
    gsap.set(lines, { yPercent: 108 });
    $$(".cports .cpt, .cnames text", fr).forEach(function (n) { n.style.opacity = 0; });
    if (window.DrawSVGPlugin) gsap.set(q(".ch-routes path"), { drawSVG: "0%" });
    root.classList.remove("anim");
    var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".ch-grat", { autoAlpha: 1, duration: .8, ease: "power1.out" }, 0)
      .to([".ch-shoal", ".ch-land", ".ch-coast"], { autoAlpha: 1, duration: 1.1, ease: "power2.out", stagger: .08 }, .05)
      .to(".ch-frame", { autoAlpha: 1, duration: .9, ease: "power2.out" }, .15)
      .to(card, { autoAlpha: 1, duration: .01, stagger: .06 }, .2)
      .to(lines, { yPercent: 0, duration: 1.15, stagger: .1 }, .25)
      .from(card.filter(function (n) { return !n.classList.contains("ch-h"); }), { y: 14, duration: .9, stagger: .07, ease: "power3.out" }, .3)
      .to(q(".ch-routes path"), window.DrawSVGPlugin ? { drawSVG: "100%", duration: 1.5, stagger: .16, ease: "power2.inOut" } : { autoAlpha: 1, duration: .6 }, .9)
      .fromTo(".ch-inset", { autoAlpha: 1, clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", clearProps: "clipPath" }, 1.15)
      .fromTo(imgs[0], { scale: 1.16 }, { scale: 1, duration: 1.8, ease: "expo.out", clearProps: "transform" }, 1.15)
      .to($$(".cports .cpt, .cnames text", fr), { opacity: 1, duration: .6, stagger: .035, ease: "power1.out" }, 2)
      .to(".ch-note", { autoAlpha: 1, duration: .6 }, 2.3)
      .fromTo(SV, { v: 0 }, { v: 1, duration: 1, ease: "power1.out", onUpdate: function () { if (REDUCED) placeShips(performance.now()); } }, 2.4)
      .add(function () { $$(".cports .cpt, .cnames text", fr).forEach(function (n) { n.style.opacity = ""; }); }, 3.3);
    t0 = performance.now() - 2500; // суда «уже в пути» к моменту появления
  } else root.classList.remove("anim");
  pick("ferry"); placeShips(performance.now()); run();
  window.SASCO_HERO = { vb: function () { return vb.slice(); }, pick: pick, sx: function () { return sx; } };
})();
