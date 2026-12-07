/* Пролёт камеры по прокрутке (по разбору scroll-car-animation.md):
   кадры WebP на одном canvas · кадр = только функция положения скролла · ease в монотонной кривой маппинга с паузами у остановок ·
   ровно один слой сглаживания (Lenis на мыши, иначе демпфер τ=100 мс) · без snap/autoplay/scrollTo ·
   загрузка: постер → каждый 8-й → остальные по близости · createImageBitmap, скользящее окно декодированных кадров · DPR ≤ 1.5 */
(function () {
  "use strict";
  var M = window.FILM_META; var sec = document.querySelector(".film"); if (!M || !sec) return;
  var root = document.documentElement, cv = sec.querySelector(".film-cv"), ctx = cv.getContext("2d", { alpha: false });
  var stops = [].slice.call(sec.querySelectorAll(".stop")), tacho = [].slice.call(sec.querySelectorAll(".tacho li"));
  // shortcut: ярус выбирается один раз при загрузке; при повороте телефона остаётся прежний (cover всё равно заполняет экран)
  var T = innerWidth <= 760 ? M.m : M.d, tier = innerWidth <= 760 ? "m" : "d", N = T.n;
  var url = function (i) { return "film/" + tier + "/" + String(i + 1).padStart(4, "0") + ".webp"; };
  var S = M.stops, PX = 28; // ~28 px прокрутки на кадр
  var mqR = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- маппинг «доля прокрутки → кадр»: 6 остановок-плато + 5 перелётов со smoothstep ---------- */
  // длины в пикселях: плато 340 px (камера сдвигается на 2 кадра), перелёт ∝ числу кадров (в среднем ~36 px/кадр, в пике ~24)
  var HOLD = 2, PLAT = 340, segs = [], pts = [], LEN = 0;
  (function build() {
    var px = 0, raw = [], A = S.map(function (f, i) { return i === S.length - 1 ? Math.max(0, Math.min(N - 1, f) - HOLD) : f; });
    for (var i = 0; i < S.length; i++) {
      var a = A[i], b = Math.min(N - 1, a + HOLD);
      raw.push({ x0: px, x1: px + PLAT, f0: a, f1: b, lin: true }); pts.push([px, px + PLAT]); px += PLAT;
      if (i < S.length - 1) { var L = Math.max(160, (A[i + 1] - b) * PX * 1.3); raw.push({ x0: px, x1: px + L, f0: b, f1: A[i + 1], lin: false, L: L }); px += L; }
    }
    LEN = px;
    raw.forEach(function (s) { segs.push({ p0: s.x0 / LEN, p1: s.x1 / LEN, f0: s.f0, f1: s.f1, lin: s.lin }); });
    pts = pts.map(function (q, i) { // окно подписи: плато ± до 35 % соседнего перелёта, но не больше 260 px
      var before = i ? raw[2 * i - 1].L : 0, after = i < S.length - 1 ? raw[2 * i + 1].L : 0;
      return [(q[0] - Math.min(260, before * .35)) / LEN, (q[1] + Math.min(260, after * .35)) / LEN];
    });
  })();
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  function toFrame(p) {
    for (var k = 0; k < segs.length; k++) { var s = segs[k]; if (p <= s.p1 || k === segs.length - 1) { var t = Math.min(1, Math.max(0, (p - s.p0) / (s.p1 - s.p0))); return s.f0 + (s.f1 - s.f0) * (s.lin ? t : smooth(t)); } }
    return 0;
  }
  function stopAt(p) { // текст остановки виден на плато и чуть до/после — между ними камера летит без подписей
    for (var i = 0; i < pts.length; i++) if (p >= pts[i][0] && p <= pts[i][1]) return i;
    return -1;
  }

  /* ---------- загрузка и декодирование ---------- */
  var blobs = new Array(N), bmp = new Array(N), inflight = {}, WIN = tier === "m" ? 30 : 48, shown = 0, target = 0, painted = -1;
  var queue = [], busy = 0, MAXDEC = 3; // не больше 3 декодирований одновременно — иначе WebKit/Firefox душат главный поток
  function load(i, pr) {
    if (blobs[i] || inflight[i]) return Promise.resolve();
    inflight[i] = 1;
    return fetch(url(i), { priority: pr || "low" }).then(function (r) { return r.ok ? r.blob() : null; })
      .then(function (b) { blobs[i] = b; delete inflight[i]; if (i === 0 || Math.abs(i - target) <= WIN) pump(); })
      .catch(function () { delete inflight[i]; });
  }
  function want() { // кадры окна, которые ещё не декодированы, ближайшие к цели первыми
    var c = Math.round(target), out = [];
    for (var d = 0; d <= WIN; d++) { [c + d, c - d].forEach(function (i) { if (i >= 0 && i < N && blobs[i] && !bmp[i] && !bmp["p" + i] && out.indexOf(i) < 0) out.push(i); }); }
    return out;
  }
  function pump() {
    if (busy >= MAXDEC) return;
    var list = want(); if (!list.length) return;
    var i = list[0]; busy++; bmp["p" + i] = 1;
    createImageBitmap(blobs[i]).then(function (b) {
      delete bmp["p" + i]; busy--;
      if (Math.abs(i - Math.round(target)) > WIN + 8) { if (b.close) b.close(); }
      else { bmp[i] = b; if (painted !== Math.round(shown)) request(); }
      pump();
    }).catch(function () { delete bmp["p" + i]; busy--; pump(); });
    pump();
  }
  function slide() { // скользящее окно: дальние декодированные кадры освобождаем
    var c = Math.round(target);
    for (var i = 0; i < N; i++) if (bmp[i] && Math.abs(i - c) > WIN + 8) { if (bmp[i].close) bmp[i].close(); bmp[i] = null; }
    pump();
  }
  function nearest(i) { for (var d = 0; d < N; d++) { if (bmp[i - d]) return i - d; if (bmp[i + d]) return i + d; } return -1; }
  function preload() {
    load(0, "high").then(function () {
      var coarse = []; for (var i = 8; i < N; i += 8) coarse.push(load(i, "high"));
      return Promise.all(coarse);
    }).then(function fill() {
      var rest = []; for (var i = 0; i < N; i++) if (!blobs[i]) rest.push(i);
      rest.sort(function (a, b) { return Math.abs(a - target) - Math.abs(b - target); });
      var batch = rest.slice(0, 6); if (!batch.length) return;
      var idle = window.requestIdleCallback || function (f) { setTimeout(f, 30); };
      Promise.all(batch.map(function (i) { return load(i); })).then(function () { idle(fill); });
    });
  }

  /* ---------- отрисовка: один rAF, только при смене кадра ---------- */
  var raf = 0, last = 0, TAU = 0.1, damp = !(window.KIT && KIT.lenis);
  function resize() {
    var dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr); painted = -1; request();
  }
  function draw(i) {
    var j = bmp[i] ? i : nearest(i); if (j < 0) return false;
    var a = bmp[j], s = Math.max(cv.width / a.width, cv.height / a.height), w = a.width * s, h = a.height * s;
    if (j !== painted) { ctx.drawImage(a, (cv.width - w) / 2, (cv.height - h) / 2, w, h); painted = j; }
    if (!sec.classList.contains("is-live")) sec.classList.add("is-live");
    return true;
  }
  function tick(now) {
    raf = 0;
    if (damp) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      shown += (target - shown) * (1 - Math.exp(-dt / TAU));
      if (Math.abs(target - shown) < 0.01) shown = target;
    } else shown = target;
    var i = Math.min(N - 1, Math.max(0, Math.round(shown)));
    if (i !== painted) draw(i); // запасной (ближайший) кадр рисуется один раз; готовый нужный кадр сам вызовет request()
    if (shown !== target) raf = requestAnimationFrame(tick); // цикл гаснет сам, когда скролл стоит
  }
  function request() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  /* ---------- прокрутка → цель ---------- */
  var cur = -2;
  function progress() {
    var r = sec.getBoundingClientRect(), len = sec.offsetHeight - innerHeight;
    return len > 0 ? Math.min(1, Math.max(0, -r.top / len)) : 0;
  }
  function onScroll() {
    if (still) return;
    var p = progress(); target = toFrame(p);
    var k = stopAt(p); if (k !== cur) { cur = k; stops.forEach(function (s, n) { s.classList.toggle("is-on", n === k); }); }
    var t = k >= 0 ? k : Math.max(0, pts.findIndex(function (q) { return q[0] > p; }) - 1);
    tacho.forEach(function (li, n) { li.classList.toggle("on", n === (k >= 0 ? k : t)); });
    slide(); request();
  }

  /* ---------- reduced-motion: статичные кадры остановок ---------- */
  var still = false;
  function setMode() {
    still = mqR.matches;
    sec.classList.toggle("is-still", still);
    if (still) { stops.forEach(function (s, n) { s.classList.add("is-on"); s.style.setProperty("--still", "url(" + url(S[n]) + ")"); }); sec.style.removeProperty("--film-h"); }
    else { sec.style.setProperty("--film-h", (LEN + innerHeight) + "px"); cur = -2; resize(); onScroll(); }
  }
  mqR.addEventListener ? mqR.addEventListener("change", setMode) : mqR.addListener(setMode);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", function () { if (!still) { sec.style.setProperty("--film-h", (LEN + innerHeight) + "px"); resize(); onScroll(); } });
  document.addEventListener("kit:ready", function () { damp = !(window.KIT && KIT.lenis); });
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { preload(); o.disconnect(); } }, { rootMargin: "800px 0px" }).observe(sec);
  setMode();
  window.FILM = { LEN: function () { return LEN; }, segs: segs, toFrame: toFrame, stopAt: stopAt, N: N, frame: function () { return painted; }, target: function () { return target; } };
})();
