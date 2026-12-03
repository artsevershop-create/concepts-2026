/* Сургутмебель — «Спил». Механика: kit.js (reveal, шапка, Lenis, формы) + своё: курсор-кольца, кнопки, hero, лента участков, годичные кольца, «Куда звонить». */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)");
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G) G.registerPlugin.apply(G, [ST, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));

  /* псевдошум для «живых» колец: детерминированный, без Math.random */
  function wob(a, r, seed) { return Math.sin(a * 3 + seed) * .012 * r + Math.sin(a * 7 + seed * 1.7) * .006 * r + Math.sin(a * 13 + seed * .3) * .003 * r + Math.sin(a * 2 + 1.3) * .02 * r; }
  function ringPath(r, seed, cx, cy) {
    var n = 72, s = "";
    for (var i = 0; i <= n; i++) { var a = i / n * Math.PI * 2 - Math.PI / 2, rr = r + wob(a, r, seed); s += (i ? "L" : "M") + ((cx || 0) + Math.cos(a) * rr).toFixed(1) + " " + ((cy || 0) + Math.sin(a) * rr).toFixed(1); }
    return s + "Z";
  }
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }

  /* ---------- шторка ---------- */
  var curtain = $(".curtain");
  function hideCurtain() {
    if (!curtain || getComputedStyle(curtain).display === "none") return;
    try { sessionStorage.setItem("sm-seen", 1); } catch (e) {}
    if (G && !REDUCED.matches) G.timeline().fromTo(".curtain-rings circle", { scale: .2, transformOrigin: "50% 50%", opacity: 0 }, { scale: 1, opacity: 1, duration: .45, stagger: .06, ease: "power2.out" })
      .to(curtain, { clipPath: "circle(0% at 50% 50%)", duration: .45, ease: "power3.inOut", onComplete: function () { curtain.remove(); } }, .45);
    else curtain.remove();
  }

  /* ---------- курсор: точка + три кольца с разной инерцией ---------- */
  function cursor() {
    var c = $(".cur"); if (!c || !FINE.matches || REDUCED.matches) return;
    root.classList.add("cur-on");
    var parts = [[$(".cur-dot", c), 1], [$(".cur-r1", c), .28], [$(".cur-r2", c), .17], [$(".cur-r3", c), .1], [$(".cur-tag", c), .28]].map(function (p) { return { e: p[0], k: p[1], x: -100, y: -100 }; });
    var tag = $(".cur-tag", c), mx = -100, my = -100, run = false;
    function loop() {
      var still = true;
      parts.forEach(function (p) { p.x += (mx - p.x) * p.k; p.y += (my - p.y) * p.k; if (Math.abs(mx - p.x) + Math.abs(my - p.y) > .3) still = false; p.e.style.transform = "translate3d(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px,0)"; });
      run = !still; if (run) requestAnimationFrame(loop);
    }
    function wake() { if (!run) { run = true; requestAnimationFrame(loop); } }
    addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; wake(); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("a,button,[data-cur],input,select,textarea,label,[data-cur-scene]");
      c.classList.remove("is-link", "is-scene", "is-text");
      if (!t) return;
      if (t.matches("input,textarea,select")) { c.classList.add("is-text"); return; }
      if (t.matches("[data-cur-scene]") && !e.target.closest("button,a")) { c.classList.add("is-scene"); tag.textContent = t.getAttribute("data-cur-scene") || (t.classList.contains("fan") ? "Раскрыть" : "Годы"); return; }
      c.classList.add("is-link"); tag.textContent = t.getAttribute("data-cur") || (t.tagName === "A" && /^tel:/.test(t.getAttribute("href")) ? "Звонок" : "Открыть");
    });
    d.addEventListener("pointerdown", function () { c.classList.add("is-down"); });
    d.addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("pointerleave", function () { mx = my = -100; wake(); });
  }

  /* ---------- кнопки: заливка из точки входа, перекат, магнит (магнит — в kit по data-magnetic) ---------- */
  function buttons() {
    $$(".btn").forEach(function (b) {
      var f = d.createElement("i"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f);
      var r = $(".roll", b); if (r && !r.firstElementChild) { var t = d.createElement("b"); t.textContent = r.textContent; r.textContent = ""; r.appendChild(t); }
      b.addEventListener("pointerenter", function (e) { var q = b.getBoundingClientRect(); b.style.setProperty("--fx", (e.clientX - q.left) + "px"); b.style.setProperty("--fy", (e.clientY - q.top) + "px"); b.style.setProperty("--fs", Math.ceil(Math.hypot(q.width, q.height) / 4.5)); });
    });
    // spotlight на карточках
    $$(".card").forEach(function (c) { c.addEventListener("pointermove", function (e) { var q = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - q.left + "px"); c.style.setProperty("--y", e.clientY - q.top + "px"); }); });
    var fan = $(".fan"); if (fan) { fan.addEventListener("click", function () { fan.classList.toggle("open"); }); fan.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fan.classList.toggle("open"); } }); }
  }

  /* ---------- hero ---------- */
  function heroIntro() {
    $$(".hero-t .ln").forEach(function (l) { l.innerHTML = '<span style="display:inline-block">' + l.innerHTML + "</span>"; l.style.overflow = "hidden"; });
    if (!G || REDUCED.matches) return;
    var tl = G.timeline({ defaults: { ease: "power3.out" }, delay: root.classList.contains("seen") ? .1 : .75 });
    tl.from(".stage", { opacity: 0, scale: .96, duration: 1.2, ease: "power2.out" }, 0)
      .from(".hero-t .ln>span", { xPercent: 105, duration: 1.1, stagger: .14 }, .3)
      .from(".bento .bt", { y: 28, opacity: 0, duration: .8, stagger: .08 }, .6)
      .from(".stage-cap", { y: 12, opacity: 0, duration: .6 }, 1.4);
    // магнит у плитки-кнопки
    var go = $(".bt-go");
    if (FINE.matches && go) {
      var gx, gy; // quickTo создаём при первом движении, чтобы не перебить вход

      go.addEventListener("pointermove", function (e) { if (!gx) { gx = G.quickTo(go, "x", { duration: .5 }); gy = G.quickTo(go, "y", { duration: .5 }); } var q = go.getBoundingClientRect(); gx((e.clientX - q.left - q.width / 2) * .15); gy((e.clientY - q.top - q.height / 2) * .15); });
      go.addEventListener("pointerleave", function () { if (gx) { gx(0); gy(0); } });
    }
  }

  /* опилки в луче: ≤ 46 частиц, засыпают вне экрана */
  function dust() {
    var cv = $(".dust"); if (!cv || !K.raf) return;
    var cx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), P = [];
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < 46; i++) P.push({ x: rnd(), y: rnd(), r: .6 + rnd() * 1.8, v: .004 + rnd() * .012, ph: rnd() * 6.28 });
    K.raf(cv, function (t) {
      cx.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        var y = ((p.y - t * p.v / 1000 * 2) % 1 + 1) % 1, x = p.x + Math.sin(t / 2600 + p.ph) * .015;
        var a = .25 + .35 * Math.sin(t / 900 + p.ph) * Math.sin(t / 900 + p.ph);
        cx.beginPath(); cx.arc(x * W, y * H, p.r, 0, 6.283); cx.fillStyle = "rgba(255,214,160," + a.toFixed(2) + ")"; cx.fill();
      });
    }, 30);
  }

  /* ---------- прогресс, «Далее», бегунок меню ---------- */
  function scrollUi() {
    var bar = $(".progress i"), nx = $(".next"), em = nx && $("em", nx), secs = $$("main>section[id]"), links = $$(".nav a[href^='#']"), runner = $(".runner"), tick = false;
    function upd() {
      tick = false; var y = scrollY, max = root.scrollHeight - innerHeight;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? y / max : 0).toFixed(4) + ")";
      var cur = null; secs.forEach(function (s) { if (s.getBoundingClientRect().top <= innerHeight * .4) cur = s; });
      if (nx) { var n = cur && cur.getAttribute("data-next"); var r = cur && cur.getBoundingClientRect(); var show = !!n && cur.id !== "top" && r && r.bottom < innerHeight * 1.6 && r.bottom > innerHeight * .4 && y > 200; nx.classList.toggle("on", show); if (n && em.textContent !== n) em.textContent = n; }
      var hit = null; links.forEach(function (a) { var on = cur && a.hash === "#" + cur.id; a.classList.toggle("is-cur", on); if (on) hit = a; });
      if (runner) { if (hit) { runner.style.opacity = 1; runner.style.width = hit.offsetWidth - 24 + "px"; runner.style.transform = "translateX(" + (hit.offsetLeft + 12) + "px)"; } else runner.style.opacity = 0; }
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  }

  /* ---------- раскрытие фото коллектива ---------- */
  function clips() {
    var f = $(".co-team[data-reveal-clip] img"); if (!f) return;
    if (!G || !ST || REDUCED.matches) { f.style.clipPath = "none"; f.style.transform = "none"; return; }
    G.to(f, { clipPath: "inset(0% 0% 0% 0% round 20px)", scale: 1, ease: "none", scrollTrigger: { trigger: f, start: "top 90%", end: "top 30%", scrub: .6 } });
  }

  /* ---------- путь древесины: горизонтальная лента на pin ---------- */
  function put() {
    var sec = $(".put"), track = $(".put-track"), cnt = $(".put-count b"), line = $(".put-line"); if (!sec) return;
    var mm = G && ST && G.matchMedia();
    if (!mm) { sec.classList.add("static"); return; }
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", function () {
      sec.classList.remove("static");
      var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
      var n = $$(".st", track).length;
      var tl = G.timeline({ scrollTrigger: { trigger: sec, start: "top top", end: function () { return "+=" + dist(); }, pin: ".put-pin", scrub: .8, invalidateOnRefresh: true,
        onUpdate: function (s) { var i = Math.min(n, Math.floor(s.progress * n) + 1); var t = (i < 10 ? "0" : "") + i; if (cnt.textContent !== t) cnt.textContent = t; } } });
      tl.to(track, { x: function () { return -dist(); }, ease: "none" }, 0).fromTo(line, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", ease: "none" }, 0);
      $$(".st img", track).forEach(function (im) { tl.fromTo(im, { xPercent: -6 }, { xPercent: 6, ease: "none" }, 0); });
      return function () { G.set(track, { clearProps: "transform" }); };
    });
    mm.add("(max-width: 900px), (prefers-reduced-motion: reduce)", function () { sec.classList.add("static"); });
  }

  /* ---------- годичные кольца ---------- */
  var MILES = [
    [1993, "Организовано структурное подразделение ПАО «Сургутнефтегаз» — Мебельный комбинат"],
    [1997, "Структурное подразделение обрело статус юридического лица"],
    [2000, "Налажено производство мобильных и модульных зданий"],
    [2001, "Предприятие освоило TPS‑технологию выпуска стеклопакетов"],
    [2008, "Налажено производство древесных топливных гранул (пеллет)"],
    [2020, "Налажено производство корпусной мебели"]
  ];
  var Y0 = 1993, Y1 = 2026, R0 = 22, R1 = 270;
  function rad(y) { return R0 + (y - Y0) / (Y1 - Y0) * (R1 - R0); }
  function rings() {
    var sec = $(".rings"); if (!sec) return;
    var svg = $(".cut", sec), gy = $(".cut-years", svg), gm = $(".cut-miles", svg), btns = $(".rings-btns", sec), yEl = $(".rings-year", sec), evEl = $(".rings-ev", sec), mark = $(".cut-mark", svg), glow = $(".cut-glow", svg);
    $(".cut-disc", svg).setAttribute("d", ringPath(R1 + 6, 4.2));
    $(".cut-bark", svg).setAttribute("d", ringPath(R1 + 16, 4.2));
    var yearPaths = [];
    for (var y = Y0 + 1; y <= Y1; y++) yearPaths.push(el("path", { d: ringPath(rad(y), y * .37) }, gy));
    var cur = -1, miles = MILES.map(function (m, i) {
      var g = el("g", { role: "button", tabindex: "-1", "aria-label": m[0] + " год" }, gm), r = rad(m[0]);
      var p = el("path", { d: ringPath(r, m[0] * .37) }, g);
      var ang = [-2.2, -.55, .55, 2.6, -2.75, .25][i], rr = r + wob(ang, r, m[0] * .37) + 4; // подписи разнесены по кругу, чтобы близкие годы не слипались
      var t = el("text", { x: (Math.cos(ang) * rr + 8).toFixed(1), y: (Math.sin(ang) * rr + 5).toFixed(1) }, g); t.textContent = m[0];
      g.addEventListener("click", function () { go(i, true); });
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.textContent = m[0]; b.setAttribute("aria-selected", "false"); b.setAttribute("data-cur", "Год");
      b.addEventListener("click", function () { go(i, true); }); btns.appendChild(b);
      return { g: g, p: p, t: t, b: b, r: r };
    });
    btns.addEventListener("keydown", function (e) { var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); var i = Math.max(0, Math.min(miles.length - 1, cur + k)); go(i, true); miles[i].b.focus(); });

    var st = null;
    function show(i) {
      if (i === cur) return; cur = i;
      miles.forEach(function (m, j) { m.p.classList.toggle("on", j === i); m.t.classList.toggle("on", j === i); m.b.setAttribute("aria-selected", j === i); m.b.tabIndex = j === i ? 0 : -1; });
      yEl.textContent = MILES[i][0]; evEl.textContent = MILES[i][1];
      if (G && !REDUCED.matches) {
        G.fromTo([yEl, evEl], { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .06, ease: "power3.out", overwrite: true });
        G.to(mark, { duration: .7, ease: "power3.out", motionPath: { path: ".cut-crack", align: ".cut-crack", alignOrigin: [.5, .5], start: 0, end: miles[i].r / 296 }, overwrite: "auto" });
        G.to(glow, { attr: { cy: -miles[i].r }, duration: .7, ease: "power3.out", overwrite: "auto" });
      } else { mark.setAttribute("cy", -miles[i].r); glow.setAttribute("cy", -miles[i].r); }
    }
    // позиция в прокрутке, при которой активен этап i (доля от 0 до 1)
    function at(i) { return (MILES[i][0] - Y0 + .5) / (Y1 - Y0) * .9; }
    function go(i, scroll) {
      if (st && scroll && st.isActive !== undefined && st.end > st.start) {
        var y = st.start + (st.end - st.start) * (at(i) + .01);
        if (K.lenis) K.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: "smooth" });
      } else show(i);
    }

    var mm = G && ST && G.matchMedia();
    if (!mm) { show(0); return; }
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", function () {
      var tl = G.timeline({ defaults: { ease: "none" } });
      tl.fromTo(yearPaths, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", stagger: { each: .9 / yearPaths.length }, duration: .12 }, 0)
        .fromTo(".cut-disc", { scale: .08, transformOrigin: "50% 50%" }, { scale: 1, duration: .9 }, 0)
        .fromTo(".cut-bark", { scale: .08, transformOrigin: "50% 50%", opacity: 0 }, { scale: 1, opacity: 1, duration: .9 }, 0)
        
        .fromTo(".cut", { rotation: -18 }, { rotation: 0, duration: 1 }, 0);
      miles.forEach(function (m, k) { tl.fromTo(m.g, { opacity: 0 }, { opacity: 1, duration: .03 }, Math.max(0, at(k) - .03)); });
      st = ScrollTrigger.create({ trigger: sec, start: "top top", end: "+=" + Math.round(innerHeight * 3.2), pin: ".rings-pin", scrub: .7, animation: tl, invalidateOnRefresh: true,
        onUpdate: function (s) { var i = 0; MILES.forEach(function (m, k) { if (s.progress >= at(k) - .02) i = k; }); show(i); } });
      show(0);
      return function () { st = null; };
    });
    mm.add("(max-width: 900px), (prefers-reduced-motion: reduce)", function () { st = null; cur = -1; show(miles.length - 1); });
  }

  /* ---------- куда звонить ---------- */
  var T = "+7 (3462) 45‑12‑20", TT = "tel:+73462451220";
  var CALL = [
    ["derevo", "Деревянные окна и двери", "Столярная продукция: деревянные окна, двери", [[T, TT, "доб. 1‑304"]], ["sales.carprod@surgutmebel.ru", "sales.gen@surgutmebel.ru"]],
    ["pvh", "ПВХ‑окна, стеклопакеты, алюминий", "Пластиковые окна, стеклопакеты, алюминиевые конструкции, металлические противопожарные двери", [[T, TT, "доб. 1‑241, 1‑304"]], ["sales.prod@surgutmebel.ru", "sales.carprod@surgutmebel.ru", "sales.gen@surgutmebel.ru"]],
    ["pogonazh", "Погонаж и пиломатериалы", "Погонажная продукция: вагонка, доска пола, имитация бруса, блок‑хаус, брусок разных сечений", [[T, TT, "доб. 1‑205, 1‑254"]], ["sales.lumber@surgutmebel.ru"]],
    ["zdaniya", "Мобильные и модульные здания", "Мобильные и модульные здания", [[T, TT, "доб. 1‑250, 1‑213, 1‑270"]], ["sales.gen@surgutmebel.ru", "sales.wagon@surgutmebel.ru"]],
    ["maf", "Малые архитектурные формы", "МАФ: дачные домики, беседки, хозблоки — выставочный зал", [["+7 (3462) 45‑12‑09", "tel:+73462451209", "выставочный зал"]], ["sales.retail@surgutmebel.ru"]],
    ["mebel", "Корпусная мебель", "Корпусная мебель", [[T, TT, "доб. 1‑420"]], ["sales.furnit@surgutmebel.ru"]],
    ["metall", "Металлоконструкции", "Металлоконструкции", [[T, TT, "доб. 1‑293"]], ["sales.metal@surgutmebel.ru"]],
    ["pellety", "Пеллеты и МДК", "Древесные топливные гранулы (пеллеты), материал древесный калиброванный (МДК)", [[T, TT, "доб. 1‑295"]], ["sales.pellets@surgutmebel.ru"]],
    ["priemnaya", "Приёмная", "Приёмная: общие вопросы, Б/У оборудование", [[T, TT, ""]], ["smk@surgutmebel.ru"]]
  ];
  var ALIAS = { okna: "derevo" };
  function call() {
    var tabs = $(".call-tabs"), panel = $(".call-panel"); if (!tabs) return;
    var bs = CALL.map(function (c, i) {
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.id = "ct-" + c[0]; b.textContent = c[1]; b.setAttribute("data-cur", "Показать");
      b.addEventListener("click", function () { sel(i); }); tabs.appendChild(b); return b;
    });
    panel.setAttribute("aria-labelledby", "ct-" + CALL[0][0]);
    function sel(i, focus) {
      var c = CALL[i];
      bs.forEach(function (b, j) { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; });
      panel.setAttribute("aria-labelledby", "ct-" + c[0]);
      panel.innerHTML = "<h3></h3><div class='call-phones'></div><div class='call-mails'></div><p class='call-note'>Режим: пн–сб 08:00–17:00, обед 12:00–13:00</p>";
      $("h3", panel).textContent = c[2];
      c[3].forEach(function (p) { var a = d.createElement("a"); a.href = p[1]; a.setAttribute("data-cur", "Звонок"); a.textContent = p[0]; if (p[2]) { var s = d.createElement("small"); s.textContent = p[2]; a.appendChild(s); } $(".call-phones", panel).appendChild(a); });
      c[4].forEach(function (m) { var a = d.createElement("a"); a.className = "ul"; a.href = "mailto:" + m; a.textContent = m; $(".call-mails", panel).appendChild(a); });
      if (G && !REDUCED.matches) G.from(panel.children, { y: 16, opacity: 0, duration: .5, stagger: .05, ease: "power3.out" });
      if (focus) bs[i].focus({ preventScroll: true });
    }
    tabs.addEventListener("keydown", function (e) { var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); var i = bs.indexOf(d.activeElement); sel((i + k + bs.length) % bs.length, true); });
    sel(0);
    $$("[data-call]").forEach(function (b) {
      b.addEventListener("click", function () {
        var key = ALIAS[b.dataset.call] || b.dataset.call, i = CALL.findIndex(function (c) { return c[0] === key; });
        if (i > -1) sel(i);
        var t = $("#zvonit"); if (K.lenis) K.lenis.scrollTo(t, { offset: -80 }); else t.scrollIntoView({ behavior: REDUCED.matches ? "auto" : "smooth" });
        setTimeout(function () { bs[Math.max(0, i)].focus({ preventScroll: true }); }, 900);
      });
    });
  }

  /* ---------- демо-форма: состояние кнопки ---------- */
  function form() {
    var f = $(".cform"); if (!f) return;
    f.addEventListener("submit", function () { var b = $(".btn b", f); if (b) b.textContent = "Отправлено ✓"; }, true);
  }

  /* видео-визуализация за 3D: играет только в кадре; при reduced motion и «Остановить анимацию» — постер */
  function video() {
    var v = $(".stage-vid"); if (!v || !K.onView) return;
    var seen = false;
    function upd() { if (seen && !d.hidden && !REDUCED.matches && !K.still) { v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    K.onView(v, function (on) { seen = on; upd(); }); d.addEventListener("visibilitychange", upd); d.addEventListener("kit:still", upd);
    REDUCED.addEventListener && REDUCED.addEventListener("change", upd);
  }

  function start() {
    video(); cursor(); buttons(); heroIntro(); dust(); scrollUi(); clips(); put(); rings(); call(); form(); hideCurtain();
    if (ST) { addEventListener("load", function () { ST.refresh(); }); }
    // сцены переключаются живо через gsap.matchMedia; курсор гасим сразу
    REDUCED.addEventListener && REDUCED.addEventListener("change", function () { if (REDUCED.matches) root.classList.remove("cur-on"); });
  }
  if (window.KIT) start(); else d.addEventListener("kit:ready", start);
})();
