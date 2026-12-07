/* Заход на посадку по прокрутке: кадры WebP на одном canvas (разбор scroll-car-animation.md).
   Кадр зависит только от положения скролла; одно сглаживание (Lenis на мыши ИЛИ демпфер τ=0,1 с на таче);
   ease — в монотонной кривой «скролл → кадр» (smoothstep, у остановок кадры почти стоят);
   загрузка: постер → каждый 8-й → остальные по близости; createImageBitmap; DPR ≤ 1,5; окно декодированных кадров. */
(function () {
  "use strict";
  var sec = document.querySelector(".film"); if (!sec) return;
  var N = 218;                                  // индекс последнего кадра (дубль 1 задом наперёд + дубль 2)
  var STOPS = [0, 34, 74, 108, 165, 218];       // кадр каждой остановки
  var HOLD = 0.055;                             // доля прокрутки на «плато» у остановки
  var PX = 28;                                  // px прокрутки на кадр
  var WIN = 36;                                 // ± кадров держим декодированными
  var cv = sec.querySelector(".film-cv"), ctx = cv.getContext("2d", { alpha: false });
  var stops = [].slice.call(sec.querySelectorAll(".stop")), track = sec.querySelector(".film-track");
  var hudBar = sec.querySelector(".hud-bar i"), hudN = sec.querySelector(".hud-n");
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqM = matchMedia("(max-width:760px)");
  var tier = "", blobs = [], bmp = [], inflight = {}, decoding = {}, shown = 0, target = 0, drawn = -1, raf = 0, last = 0, active = -1, started = false;
  var url = function (i) { return "fr/" + tier + "/" + String(i).padStart(4, "0") + ".webp"; };

  /* участки: [p0,p1] → [f0,f1]; плато у каждой остановки + перелёты, длина перелёта ∝ числу кадров */
  var SEC = [], PLAT = [];
  (function build() {
    var travel = 1 - HOLD * STOPS.length, p = 0;
    for (var k = 0; k < STOPS.length; k++) {
      var h = HOLD * (k === 0 || k === STOPS.length - 1 ? 1.4 : 1), f = STOPS[k];
      SEC.push({ p: [p, p + h], f: [f, f + (k < STOPS.length - 1 ? 1 : 0)] }); PLAT.push([p, p + h]); p += h;
      if (k < STOPS.length - 1) { var span = travel * (STOPS[k + 1] - f - 1) / (N - STOPS.length); SEC.push({ p: [p, p + span], f: [f + 1, STOPS[k + 1]] }); p += span; }
    }
    var sc = 1 / p; SEC.forEach(function (s) { s.p = [s.p[0] * sc, s.p[1] * sc]; }); PLAT = PLAT.map(function (a) { return [a[0] * sc, a[1] * sc]; });
  })();
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  function toFrame(p) {
    for (var i = 0; i < SEC.length; i++) { var s = SEC[i]; if (p <= s.p[1] || i === SEC.length - 1) { var t = Math.min(1, Math.max(0, (p - s.p[0]) / (s.p[1] - s.p[0] || 1))); return s.f[0] + (s.f[1] - s.f[0]) * smooth(t); } }
    return 0;
  }

  /* загрузка */
  function fetchBlob(i, pr) {
    if (blobs[i] || inflight[i]) return Promise.resolve(); inflight[i] = 1;
    return fetch(url(i), { priority: pr || "low" }).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (b) { blobs[i] = b; if (Math.abs(i - target) <= WIN) return decode(i); }).catch(function () {}).then(function () { delete inflight[i]; });
  }
  function decode(i) {   // окно сверяем с целью (target), а не с догоняющим кадром
    if (bmp[i] || decoding[i] || !blobs[i]) return Promise.resolve(); decoding[i] = 1;
    var t = tier;
    return createImageBitmap(blobs[i]).then(function (b) { delete decoding[i]; if (t !== tier || Math.abs(i - target) > WIN + 8) { b.close && b.close(); return; } bmp[i] = b; if (drawn !== Math.round(shown)) kick(); }, function () { delete decoding[i]; });
  }
  function windowAround(c) {   // декодируем окно вокруг текущего кадра, лишнее освобождаем (iOS: лимит памяти canvas)
    c = Math.round(c);
    for (var i = 0; i <= N; i++) if (bmp[i] && Math.abs(i - c) > WIN + 8) { bmp[i].close && bmp[i].close(); bmp[i] = null; }
    for (var d = 0; d <= WIN; d++) { if (c - d >= 0 && blobs[c - d]) decode(c - d); if (d && c + d <= N && blobs[c + d]) decode(c + d); }   // от ближайшего к цели
  }
  function preload() {
    var t = tier;
    fetchBlob(0, "high").then(function () {
      var coarse = []; for (var i = 8; i <= N; i += 8) coarse.push(i); if (coarse[coarse.length - 1] !== N) coarse.push(N);
      return Promise.all(coarse.map(function (i) { return fetchBlob(i, "high"); }));
    }).then(function () {
      (function fill() {
        if (t !== tier) return;
        var c = Math.round(shown), rest = [];
        for (var i = 0; i <= N; i++) if (!blobs[i] && !inflight[i]) rest.push(i);
        if (!rest.length) return;
        rest.sort(function (a, b) { return Math.abs(a - c) - Math.abs(b - c); });
        Promise.all(rest.slice(0, 6).map(function (i) { return fetchBlob(i); })).then(function () { (window.requestIdleCallback || setTimeout)(fill); });
      })();
    });
  }
  function nearest(i) { for (var d = 0; d <= N; d++) { if (bmp[i - d]) return bmp[i - d]; if (bmp[i + d]) return bmp[i + d]; } return null; }

  /* отрисовка: cover, только при смене кадра */
  function resize() {
    var dpr = Math.min(devicePixelRatio || 1, 1.5), r = cv.getBoundingClientRect();
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); drawn = -1;
  }
  function draw(i) {
    var a = bmp[i] || nearest(i); if (!a) return;
    var key = bmp[i] ? i : -2 - i; if (key === drawn) return; drawn = key;
    var s = Math.max(cv.width / a.width, cv.height / a.height), w = a.width * s, h = a.height * s;
    ctx.drawImage(a, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
  }

  /* одно сглаживание: на мыши его даёт Lenis (тогда кадр = цель), на таче — критически демпфированный фолловер */
  var TAU = 0.1;
  function tick(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (window.KIT && KIT.lenis) shown = target;
    else { shown += (target - shown) * (1 - Math.exp(-dt / TAU)); if (Math.abs(target - shown) < 0.01) shown = target; }
    try { draw(Math.round(shown)); } catch (e) { drawn = -1; }
    raf = shown === target ? 0 : requestAnimationFrame(tick);   // гаснет вместе со скроллом; догрузившийся кадр будит снова
  }
  function kick() {   // цикл мог «застрять» (вкладка в фоне, WebKit) — тогда перезапуск
    if (raf && performance.now() - last < 200) return;
    cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(tick);
  }

  function progress() {
    var r = sec.getBoundingClientRect(), len = sec.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / (len || 1)));
  }
  function onScroll() {
    if (sec.classList.contains("is-static")) return;
    var p = progress(); target = toFrame(p); windowAround(target); kick();
    var k = -1; for (var i = 0; i < PLAT.length; i++) { var a = PLAT[i][0] - 0.03, b = PLAT[i][1] + 0.03; if (p >= a && p <= b) { k = i; break; } }
    if (k === -1 && p < PLAT[0][1]) k = 0;
    if (k !== active) { active = k; stops.forEach(function (s, j) { s.classList.toggle("on", j === k); }); if (k >= 0) { hudN.textContent = "0" + (k + 1) + " / 0" + stops.length; document.dispatchEvent(new CustomEvent("film:stop", { detail: k })); } }
    hudBar.style.transform = "scaleX(" + p.toFixed(3) + ")";
    document.documentElement.classList.toggle("in-film", sec.getBoundingClientRect().bottom > innerHeight + 40);   // в фильме нижняя панель не нужна: у остановок свои кнопки
  }

  function setTier() {
    var t = mqM.matches ? "m" : "d"; if (t === tier) return;
    bmp.forEach(function (b) { b && b.close && b.close(); });
    tier = t; blobs = []; bmp = []; inflight = {}; decoding = {}; drawn = -1; preload();
  }
  function layout() {
    var stat = mqR.matches;
    sec.classList.toggle("is-static", stat);
    if (stat) {   // reduced motion: статичные кадры остановок с текстами
      track.style.height = "0px";
      stops.forEach(function (s, j) {
        s.classList.add("on");
        if (!s.querySelector(".stop-img")) { var im = new Image(); im.className = "stop-img"; im.alt = ""; im.loading = "lazy"; im.src = "fr/" + (mqM.matches ? "m" : "d") + "/" + String(STOPS[j]).padStart(4, "0") + ".webp"; s.prepend(im); }
      });
      return;
    }
    track.style.height = (N * PX) + "px";
    if (!started) { started = true; setTier(); addEventListener("scroll", onScroll, { passive: true }); }
    resize(); onScroll();
  }
  addEventListener("resize", function () { if (!sec.classList.contains("is-static")) { setTier(); resize(); onScroll(); } });
  (mqR.addEventListener ? mqR.addEventListener("change", function () { if (!mqR.matches) stops.forEach(function (s) { s.classList.remove("on"); }); active = -1; layout(); if (window.ScrollTrigger) ScrollTrigger.refresh(); }) : 0);
  mqM.addEventListener && mqM.addEventListener("change", function () { if (sec.classList.contains("is-static")) stops.forEach(function (s) { var im = s.querySelector(".stop-img"); if (im) im.remove(); }), layout(); });
  layout();
  window.FILM = { N: N, STOPS: STOPS, toFrame: toFrame, state: function () { return { shown: shown, target: target, drawn: drawn, tier: tier, bmp: bmp.filter(Boolean).length, blobs: blobs.filter(Boolean).length }; } };
})();
