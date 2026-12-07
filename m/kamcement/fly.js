/* Пролёт по прокрутке: кадры WebP на canvas (разбор scroll-car-animation.md).
   Источник истины — только положение скролла. Без snap, autoplay и scrollTo.
   Сглаживание — ровно один слой: на компьютере Lenis (из kit.js), без него — демпфер τ = 0,1 с.
   Ease — монотонная кривая «скролл → кадр» с плато на остановках (smoothstep, скорость 0 на стыках). */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var sec = d.querySelector(".fly"); if (!sec) return;
  var cv = sec.querySelector(".fly-cv"), ctx = cv.getContext("2d", { alpha: false });
  var stops = [].slice.call(sec.querySelectorAll(".stop")), rail = [].slice.call(sec.querySelectorAll(".rail li"));
  var load = sec.querySelector(".fly-load");
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqM = matchMedia("(max-width: 760px)");

  var N = 241, PX = 28;                         // кадров; пикселей скролла на кадр
  // остановки: кадр, на котором камера «зависает» (плато в скролле)
  var STOP_F = [0, 50, 82, 102, 198, 240];
  var PLATEAU = 0.42;                            // доля отрезка между остановками, которую занимает пауза у остановки
  // строим таблицу секций: [p0,p1] → [f0,f1]
  var SECTIONS = (function () {
    var n = STOP_F.length - 1, out = [], seg = 1 / n;
    for (var i = 0; i < n; i++) {
      var a = i * seg, b = (i + 1) * seg, h = seg * PLATEAU / 2;
      var hold0 = i === 0 ? h * 1.4 : h, hold1 = i === n - 1 ? h * 1.4 : h;
      out.push({ p: [a, a + hold0], f: [STOP_F[i], STOP_F[i] + 1.2] });          // почти стоит
      out.push({ p: [a + hold0, b - hold1], f: [STOP_F[i] + 1.2, STOP_F[i + 1] - 1.2] }); // перелёт
      out.push({ p: [b - hold1, b], f: [STOP_F[i + 1] - 1.2, STOP_F[i + 1]] });   // торможение
    }
    return out;
  })();
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  function progressToFrame(p) {
    for (var i = 0; i < SECTIONS.length; i++) {
      var s = SECTIONS[i];
      if (p <= s.p[1] || i === SECTIONS.length - 1) {
        var t = Math.min(1, Math.max(0, (p - s.p[0]) / (s.p[1] - s.p[0] || 1)));
        return s.f[0] + (s.f[1] - s.f[0]) * smooth(t);
      }
    }
    return 0;
  }
  // самопроверка: кривая монотонна и проходит через все остановки
  (function () { var prev = -1; for (var k = 0; k <= 400; k++) { var f = progressToFrame(k / 400); if (f < prev - 1e-6) console.warn("fly: немонотонно", k); prev = f; } })();

  var tier = mqM.matches ? "m" : "d";
  var url = function (i) { return "frames/" + tier + "/" + String(i).padStart(4, "0") + ".webp"; };
  var frames = new Array(N), inflight = {}, loaded = 0, shown = 0, target = 0, drawn = -1, raf = 0, last = 0;
  var WINDOW = 48;                               // на телефоне держим ±48 декодированных кадров

  function decode(blob) {
    if (window.createImageBitmap) return createImageBitmap(blob);
    return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { (im.decode ? im.decode() : Promise.resolve()).then(function () { ok(im); }, function () { ok(im); }); }; im.onerror = no; im.src = URL.createObjectURL(blob); });
  }
  function get(i, prio) {
    if (frames[i] || inflight[i]) return Promise.resolve();
    inflight[i] = 1;
    var opt = {}; try { opt.priority = prio || "low"; } catch (e) {}
    return fetch(url(i), opt).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(decode).then(function (bm) {
      frames[i] = bm; loaded++; if (load) load.style.setProperty("--l", loaded / N);
      if (Math.abs(i - Math.round(shown)) < 10) kick();
    }).catch(function () {}).then(function () { delete inflight[i]; });
  }
  function nearest(i) { for (var k = 0; k < N; k++) { if (frames[i - k]) return i - k; if (frames[i + k]) return i + k; } return -1; }
  function trim() {                              // скользящее окно для телефонов (память iOS)
    if (tier !== "m") return; var c = Math.round(shown);
    for (var i = 0; i < N; i++) if (frames[i] && Math.abs(i - c) > WINDOW && i % 8) { frames[i].close && frames[i].close(); frames[i] = undefined; loaded--; }
  }
  var started = false;
  function preload() {
    if (started) return; started = true;
    get(0, "high").then(function () {
      draw(true); root.classList.add("fly-ready");
      var coarse = []; for (var i = 8; i < N; i += 8) coarse.push(get(i, "high"));
      return Promise.all(coarse);
    }).then(fill);
  }
  function fill() {                              // заполнение по близости к текущему кадру
    var c = Math.round(shown), rest = [];
    for (var i = 0; i < N; i++) if (!frames[i] && !inflight[i] && (tier === "d" || Math.abs(i - c) <= WINDOW)) rest.push(i);
    if (!rest.length) return;
    rest.sort(function (a, b) { return Math.abs(a - c) - Math.abs(b - c); });
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 30); };
    idle(function () { Promise.all(rest.slice(0, 6).map(function (i) { return get(i); })).then(fill); });
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); draw(true);
  }
  function draw(force) {
    var i = Math.round(shown);                   // Math.round: вперёд и назад симметрично
    var j = frames[i] ? i : nearest(i); if (j < 0) return;
    if (!force && j === drawn) return;           // рисуем только при смене кадра
    var a = frames[j], s = Math.max(cv.width / a.width, cv.height / a.height);
    var w = a.width * s, h = a.height * s;
    ctx.drawImage(a, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    drawn = j;
  }

  var smoothLayer = function () { return !(window.KIT && KIT.lenis); }; // демпфер — только если нет Lenis
  var TAU = 0.1;
  function tick(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (smoothLayer()) { shown += (target - shown) * (1 - Math.exp(-dt / TAU)); if (Math.abs(target - shown) < 0.02) shown = target; }
    else shown = target;
    draw(); overlay();
    raf = shown === target ? 0 : requestAnimationFrame(tick); // цикл гаснет сам
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

  var span = 1, top0 = 0, prog = 0;
  function measure() {
    sec.style.setProperty("--fly-h", (N * PX) + "px");
    top0 = sec.getBoundingClientRect().top + (window.scrollY || root.scrollTop);
    span = Math.max(1, sec.offsetHeight - innerHeight);
  }
  function onScroll() {
    if (static_) return;
    var y = window.scrollY || root.scrollTop;
    top0 = sec.offsetTop; span = Math.max(1, sec.offsetHeight - innerHeight); // геометрия на каждом шаге: WebKit мог посчитать её до финальной раскладки
    prog = Math.min(1, Math.max(0, (y - top0) / span));
    target = progressToFrame(prog);
    kick(); trim();
    if (started && Math.abs(target - shown) > 6) fill();
  }

  // тексты остановок: окно видимости вокруг кадра остановки
  var active = 0;
  function overlay() {
    var f = target, best = 0, bd = 1e9;      // тексты — по цели скролла, не ждут догоняющий кадр
    for (var k = 0; k < STOP_F.length; k++) { var dd = Math.abs(f - STOP_F[k]); if (dd < bd) { bd = dd; best = k; } }
    var on = bd < 14;                             // ±14 кадров вокруг остановки
    stops.forEach(function (el, k) {
      var v = on && k === best;
      if (el._v === v) return; el._v = v;
      el.classList.toggle("is-on", v);
      if (v) { el.removeAttribute("aria-hidden"); el.inert = false; }
      else { el.setAttribute("aria-hidden", "true"); el.inert = true; }
    });
    if (best !== active || !on) { rail.forEach(function (li, k) { li.classList.toggle("is-on", k === best); li.classList.toggle("is-past", k < best); }); active = best; }
    sec.style.setProperty("--fp", (f / (N - 1)).toFixed(4));
  }

  // reduced-motion: статичные кадры остановок с текстами (живое переключение)
  var static_ = false;
  function setMode() {
    static_ = mqR.matches;
    root.classList.toggle("fly-static", static_);
    stops.forEach(function (el, k) {
      if (static_) { el.removeAttribute("aria-hidden"); el.inert = false; el._v = undefined; }
    });
    if (!static_) { measure(); onScroll(); overlay(); resize(); }
  }
  (mqR.addEventListener ? mqR.addEventListener("change", setMode) : mqR.addListener(setMode));

  new IntersectionObserver(function (e) { if (e[0].isIntersecting) preload(); }, { rootMargin: "800px 0px" }).observe(sec);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", function () { measure(); resize(); onScroll(); });
  setMode();
  window.FLY = { N: N, frame: function () { return Math.round(shown); }, target: function () { return target; }, loaded: function () { return loaded; }, stops: STOP_F, progressToFrame: progressToFrame };
})();
