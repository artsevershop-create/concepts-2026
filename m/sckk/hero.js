/* СЦКК, первый экран: развёртка FEFCO 0201 складывается в коробку (CSS 3D), затем коробка следит за курсором. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var stage = d.querySelector(".stage"); if (!stage) return;
  var REDUCED = K.REDUCED || matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = K.FINE || matchMedia("(hover:hover) and (pointer:fine)").matches;
  var px = function (n) { return parseFloat(getComputedStyle(stage).getPropertyValue(n)) || 0; };

  // состояние сцены: 0 — плоская развёртка, конечные значения — собранная коробка (они же в CSS по умолчанию)
  var S = { p: 90, fb: 90, ftl: -28, fts: -16, rx: -24, ry: -36, tx: 0, tz: 0, sh: 1, cr: 0, sc: 1 };
  function geom() { var L = px("--L"), W = px("--W"), T = px("--T"); return { flatTx: -(L / 2 + W + T / 2), tz: W / 2, flatW: 2 * L + 2 * W + T }; }
  var G = geom(); S.tz = G.tz;
  var mx = 0, my = 0, tmx = 0, tmy = 0, lift = 0, sway = 0;
  function put() {
    var s = stage.style;
    s.setProperty("--p", S.p + "deg"); s.setProperty("--fb", S.fb + "deg");
    s.setProperty("--ftl", S.ftl + "deg"); s.setProperty("--fts", S.fts + "deg");
    s.setProperty("--rx", S.rx + "deg"); s.setProperty("--ry", S.ry + sway + "deg");
    s.setProperty("--tx", S.tx + "px"); s.setProperty("--tz", S.tz + "px");
    s.setProperty("--sh", S.sh); s.setProperty("--cr", S.cr);
    s.setProperty("--mx", mx.toFixed(2) + "deg"); s.setProperty("--my", my.toFixed(2) + "deg");
    s.setProperty("--lift", lift.toFixed(1) + "px");
    d.getElementById("bx").style.scale = S.sc;
  }

  var gsap = window.gsap;
  if (REDUCED || !gsap) { put(); root.classList.add("go"); return; }

  // плоская развёртка лицом к зрителю; на узком экране — уменьшена, чтобы влезла
  var fit = Math.min(1, (stage.clientWidth || innerWidth) / (G.flatW + 24));
  Object.assign(S, { p: 0, fb: 0, ftl: 0, fts: 0, rx: 0, ry: 0, tx: G.flatTx, tz: 0, sh: 0, cr: 1, sc: fit });
  put();
  requestAnimationFrame(function () { root.classList.add("go"); });

  var tl = gsap.timeline({ delay: .35, onUpdate: put });
  tl.to(S, { p: 90, tx: 0, tz: G.tz, sc: 1, duration: 1.15, ease: "power3.inOut" }, .15)        // стенки сворачиваются в трубу
    .to(S, { rx: -24, ry: -36, sh: 1, duration: 1.5, ease: "power2.inOut" }, .45)               // разворот в три четверти
    .to(S, { fb: 90, duration: .6, ease: "power2.inOut" }, 1.05)                                  // дно закрывается
    .to(S, { ftl: -28, fts: -16, duration: .7, ease: "back.out(1.6)" }, 1.35)                     // верхние клапаны раскрываются
    .to(S, { cr: 0, duration: .6, ease: "none" }, 1.5);                                            // линии биговки уходят

  // тихая жизнь: медленное покачивание (цикл 64 с) + наклон за курсором + подъём от прокрутки
  var hero = d.querySelector(".hero"), vis = true, t0 = performance.now();
  if (K.onView) K.onView(hero, function (v) { vis = v; });
  if (FINE) addEventListener("pointermove", function (e) { tmx = (e.clientX / innerWidth - .5) * 22; tmy = -(e.clientY / innerHeight - .5) * 10; }, { passive: true });
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!vis || d.hidden || !tl.progress || tl.progress() < 1) return;
    mx += (tmx - mx) * .06; my += (tmy - my) * .06;
    sway = Math.sin((now - t0) / 64000 * Math.PI * 2) * 6;
    lift = -Math.min(scrollY, innerHeight) * .12;
    put();
  })(t0);

  // курсор: уголок коробки; над ссылками поворачивается и подписывает действие
  var cur = d.querySelector(".ccur");
  if (FINE && cur) {
    var lab = cur.querySelector(".ccur-t"), cx = -99, cy = -99, x = -99, y = -99;
    root.classList.add("cc");
    addEventListener("pointermove", function (e) {
      cx = e.clientX; cy = e.clientY; cur.classList.add("on");
      var a = e.target.closest && e.target.closest("a,button,.stage");
      cur.classList.toggle("hot", !!a);
      var txt = !a ? "" : a.classList.contains("stage") ? "развёртка → коробка" : a.matches(".btn") ? "открыть" : "";
      lab.textContent = txt; lab.classList.toggle("show", !!txt);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { cur.classList.remove("on"); });
    (function mv() { requestAnimationFrame(mv); x += (cx - x) * .35; y += (cy - y) * .35; cur.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; })();
  }
})();
