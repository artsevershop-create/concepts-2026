/* Пролёт вдоль парома: кадры WebP на canvas, кадр = положение прокрутки (scroll-car-animation.md).
   Один слой сглаживания: Lenis (десктоп) ИЛИ демпфер τ=0,1 с (тач). Без snap/autoplay/scrollTo. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var film = d.querySelector(".film"); if (!film) return;
  var stage = film.querySelector(".film-stage"), cv = film.querySelector(".film-cv"), ctx = cv.getContext("2d");
  var stops = [].slice.call(film.querySelectorAll(".stop")), logs = [].slice.call(film.querySelectorAll(".film-log li"));
  var ship = film.querySelector(".voyage-ship"), hint = film.querySelector(".film-hint");
  var N = 240, STOPF = [0, 58, 119, 168, 239], PX = 28, H = 0.035;
  var mqR = matchMedia("(prefers-reduced-motion: reduce)");
  var tier = innerWidth <= 760 ? "m" : "d", WIN = tier === "m" ? 30 : 40;
  var url = function (i) { return "film/" + tier + "/" + String(i).padStart(3, "0") + ".webp"; };

  /* доля прокрутки каждой остановки ~ её кадру; вокруг остановки «плато» ±H, где камера почти стоит */
  var PS = STOPF.map(function (f) { return f / (N - 1); });
  var SEC = [];
  PS.forEach(function (p, k) {
    var f = STOPF[k], a = Math.max(0, p - H), b = Math.min(1, p + H);
    if (k > 0) SEC.push({ p: [SEC[SEC.length - 1].p[1], a], f: [SEC[SEC.length - 1].f[1], Math.max(0, f - 1)] });
    SEC.push({ p: [a, b], f: [k ? f - 1 : 0, k === PS.length - 1 ? f : f + 1] });
  });
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  function toFrame(p) {
    for (var i = 0; i < SEC.length; i++) { var s = SEC[i]; if (p <= s.p[1] || i === SEC.length - 1) { var t = s.p[1] > s.p[0] ? Math.min(1, Math.max(0, (p - s.p[0]) / (s.p[1] - s.p[0]))) : 1; return s.f[0] + (s.f[1] - s.f[0]) * smooth(t); } }
    return 0;
  }
  function selfCheck() { var prev = -1; for (var i = 0; i <= 200; i++) { var f = toFrame(i / 200); if (f < prev - 1e-9) throw new Error("film: mapping not monotonic"); prev = f; } if (Math.round(toFrame(0)) !== 0 || Math.round(toFrame(1)) !== N - 1) throw new Error("film: ends"); }

  /* ---------- загрузка: постер → каждый 8-й → остальные по близости; blob держим, bitmap — окном ---------- */
  var blobs = new Array(N), bmp = new Array(N), inflight = {}, decoding = {}, cur = 0, started = false;
  function fetchFrame(i, pr) {
    if (blobs[i] || inflight[i]) return Promise.resolve();
    inflight[i] = 1;
    return fetch(url(i), { priority: pr || "low" }).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (b) { blobs[i] = b; if (Math.abs(i - cur) <= WIN) decode(i); }).catch(function () {}).then(function () { delete inflight[i]; });
  }
  function decode(i) {
    if (bmp[i] || decoding[i] || !blobs[i]) return;
    decoding[i] = 1;
    createImageBitmap(blobs[i]).then(function (b) {
      delete decoding[i];
      if (Math.abs(i - cur) > WIN + 6) { b.close && b.close(); return; }
      bmp[i] = b; if (i === shownI || drawnFrom !== shownI) paint(shownI, true);
    }).catch(function () { delete decoding[i]; });
  }
  function windowAround(c) {
    for (var i = 0; i < N; i++) {
      if (Math.abs(i - c) <= WIN) { if (blobs[i]) decode(i); }
      else if (bmp[i]) { bmp[i].close && bmp[i].close(); bmp[i] = null; }
    }
  }
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 60); };
  function preload() {
    if (started) return; started = true;
    fetchFrame(0, "high").then(function () {
      var coarse = []; for (var i = 8; i < N; i += 8) coarse.push(fetchFrame(i, "high"));
      return Promise.all(coarse);
    }).then(function fill() {
      var rest = []; for (var i = 0; i < N; i++) if (!blobs[i] && !inflight[i]) rest.push(i);
      if (!rest.length) return;
      rest.sort(function (a, b) { return Math.abs(a - cur) - Math.abs(b - cur); });
      idle(function () { Promise.all(rest.slice(0, 6).map(function (i) { return fetchFrame(i); })).then(fill); });
    });
  }

  /* ---------- отрисовка: cover, DPR ≤ 1.5, только при смене кадра ---------- */
  var shownI = -1, drawnFrom = -1;
  function nearest(i) { for (var k = 0; k < N; k++) { if (bmp[i - k]) return i - k; if (bmp[i + k]) return i + k; } return -1; }
  function size() {
    var dpr = Math.min(devicePixelRatio || 1, 1.5), cap = tier === "m" ? 540 : 1280, w = stage.clientWidth * dpr, h = stage.clientHeight * dpr, k = Math.min(1, cap / w);
    w = Math.round(w * k); h = Math.round(h * k); // холст не больше родной ширины кадра: дальше растягивает CSS
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; paint(shownI < 0 ? 0 : shownI, true); }
  }
  function paint(i, force) {
    if (i === shownI && !force && drawnFrom === i) return;
    shownI = i; var j = bmp[i] ? i : nearest(i); if (j < 0) return;
    var a = bmp[j], s = Math.max(cv.width / a.width, cv.height / a.height), w = a.width * s, h = a.height * s;
    ctx.drawImage(a, (cv.width - w) / 2, (cv.height - h) / 2, w, h); drawnFrom = j;
    if (!film.classList.contains("ready")) film.classList.add("ready");
  }

  /* ---------- тексты остановок: пишем в DOM только при изменении ---------- */
  var lastO = [], lastOn = -1, lastShip = -1;
  function texts(p) {
    var on = 0, best = 9;
    stops.forEach(function (el, k) {
      var dist = Math.abs(p - PS[k]), o = Math.max(0, Math.min(1, 1 - (dist - H) / 0.05));
      if (dist < best) { best = dist; on = k; }
      o = Math.round(o * 50) / 50;
      if (lastO[k] !== o) { lastO[k] = o; el.style.opacity = o; el.style.transform = "translate3d(0," + ((1 - o) * (p < PS[k] ? 26 : -26)).toFixed(1) + "px,0)"; el.style.visibility = o ? "visible" : "hidden"; }
    });
    if (on !== lastOn) {
      lastOn = on;
      stops.forEach(function (el, k) { el.classList.toggle("on", k === on); el.setAttribute("aria-hidden", k === on ? "false" : "true"); });
      logs.forEach(function (el, k) { el.classList.toggle("on", k === on); el.classList.toggle("past", k < on); });
    }
    var sx = Math.round(p * 1000) / 1000;
    if (sx !== lastShip) { lastShip = sx; ship.style.left = (sx * 100) + "%"; if (hint) hint.style.opacity = p > 0.02 ? 0 : 1; }
  }

  /* ---------- прокрутка → цель → кадр ---------- */
  var target = 0, shown = 0, last = 0, raf = 0, TAU = 0.1, useDamper = !(window.KIT && KIT.lenis);
  function progress() {
    var r = film.getBoundingClientRect(), span = film.offsetHeight - stage.offsetHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  }
  function tick(now) {
    raf = 0;
    if (useDamper) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      shown += (target - shown) * (1 - Math.exp(-dt / TAU));
      if (Math.abs(target - shown) < 0.01) shown = target;
    } else shown = target;
    var i = Math.round(shown);
    if (i !== cur) { cur = i; windowAround(i); }
    paint(i);
    if (shown !== target) raf = requestAnimationFrame(tick);
  }
  function onScroll() {
    var p = progress(); texts(p); target = toFrame(p);
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  var live = false;
  function start() {
    if (live) return; live = true;
    film.classList.remove("static");
    film.style.setProperty("--len", (N * (tier === "m" ? 24 : PX)) + "px");
    size(); preload();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", function () { size(); onScroll(); });
    onScroll();
  }
  function stop() {
    live = false; film.classList.add("static"); film.style.removeProperty("--len");
    removeEventListener("scroll", onScroll);
    stops.forEach(function (el) { el.style.opacity = ""; el.style.transform = ""; el.style.visibility = ""; el.removeAttribute("aria-hidden"); });
  }
  try { selfCheck(); } catch (e) { console.error(e); }
  if (mqR.matches || !window.createImageBitmap) stop(); else start();
  mqR.addEventListener && mqR.addEventListener("change", function (e) { if (e.matches) stop(); else if (window.createImageBitmap) start(); });
  window.SASCO_FILM = { toFrame: toFrame, PS: PS, N: N, state: function () { return { cur: cur, shownI: shownI, drawnFrom: drawnFrom, loaded: blobs.filter(Boolean).length, decoded: bmp.filter(Boolean).length, tier: tier, damper: useDamper }; } };
})();
