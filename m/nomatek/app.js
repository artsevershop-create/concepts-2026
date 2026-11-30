/* Номатэк: шторка, курсор-штангенциркуль, кнопки (заливка из точки входа + перекат текста), hero на GSAP,
   сцена «Маршрут детали» (ScrollTrigger scrub + DrawSVG + MotionPath + ручные шаги), проверка детали по габаритам. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var K = window.KIT || {}, RM = !!K.REDUCED, FINE = !!K.FINE, G = window.gsap;
  var NB = " ";
  if (RM) root.classList.add("rm");
  // reduced-motion переключается живо: перестраиваем страницу под новый режим
  var mqr = matchMedia("(prefers-reduced-motion: reduce)");
  (mqr.addEventListener ? mqr.addEventListener("change", function () { location.reload(); }) : mqr.addListener(function () { location.reload(); }));
  if (G) G.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);

  /* шторка: только первая загрузка в сессии, ≤ 1 с */
  var cur = $(".curtain"), first = cur && getComputedStyle(cur).display !== "none";
  try { sessionStorage.setItem("nmk-cur", 1); } catch (e) {}
  function liftCurtain() { if (!first) return; if (G && !RM) G.to(cur, { yPercent: -100, duration: .55, ease: "power3.inOut", onComplete: function () { cur.remove(); } }); else cur.remove(); }

  /* перекат текста кнопок (механика Text Roll, 21st.dev) */
  $$("[data-roll]").forEach(function (el) {
    var t = el.textContent; el.setAttribute("aria-label", t); el.textContent = "";
    Array.from(t).forEach(function (ch, i) { var s = d.createElement("span"); s.setAttribute("aria-hidden", "true"); s.style.setProperty("--c", i); s.textContent = ch === " " ? NB : ch; el.appendChild(s); });
  });
  /* заливка кнопки из точки входа мыши */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
  });

  /* курсор-штангенциркуль: губки раздвигаются по ширине цели, засыпает в покое */
  var cal = $(".cal");
  if (cal && FINE && !RM) {
    var A = $(".cal-a", cal), B = $(".cal-b", cal), T = $(".cal-t", cal), D0 = $(".cal-dot", cal);
    var mx = -100, my = -100, x = -100, y = -100, gap = 14, tg = 14, id = 0;
    function tick() {
      x += (mx - x) * .22; y += (my - y) * .22; gap += (tg - gap) * .2;
      D0.style.transform = "translate(" + mx + "px," + my + "px)";
      A.style.transform = "translate(" + (x - gap / 2) + "px," + y + "px)";
      B.style.transform = "translate(" + (x + gap / 2) + "px," + y + "px)";
      T.style.transform = "translate(" + x + "px," + y + "px) translateX(-50%)";
      id = Math.abs(mx - x) + Math.abs(my - y) + Math.abs(tg - gap) > .3 ? requestAnimationFrame(tick) : 0;
    }
    addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; if (!id) id = requestAnimationFrame(tick); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("a,button,[data-cur],input[type=range],select");
      var field = e.target.closest("input:not([type=range]),textarea");
      cal.style.opacity = field ? 0 : 1;
      cal.classList.remove("lab", "ph"); tg = 14;
      if (!t || field) return;
      var lab = t.getAttribute("data-cur") || "";
      if (lab === "photo") { cal.classList.add("ph"); tg = 54; return; }
      if (!lab) { var h = t.getAttribute("href") || ""; lab = /^tel:/.test(h) ? "Позвонить" : /^mailto:/.test(h) ? "Написать" : t.type === "range" ? "Тянуть ↔" : t.tagName === "SELECT" ? "Выбрать" : t.getAttribute("role") === "tab" ? "Операция" : "Открыть"; }
      tg = Math.max(30, Math.min(t.getBoundingClientRect().width * .6, 150));
      T.textContent = lab; cal.classList.add("lab");
      if (!id) id = requestAnimationFrame(tick);
    });
    d.addEventListener("pointerleave", function () { cal.style.opacity = 0; });
    d.addEventListener("pointerenter", function () { cal.style.opacity = 1; });
  }

  /* прогресс чтения, бегунок меню, подсветка раздела */
  var prog = $(".prog i"), links = $$(".hdr nav a"), run = $(".nav-run");
  var secs = links.map(function (a) { return $(a.hash); });
  var ptick = false;
  function onScroll() {
    ptick = false; var h = root.scrollHeight - innerHeight; prog.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")";
    var act = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) act = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === act); if (i === act) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    if (run && act >= 0 && innerWidth > 900) { var a = links[act]; run.style.width = a.offsetWidth - 24 + "px"; run.style.transform = "translateX(" + (a.offsetLeft + 12) + "px)"; run.style.opacity = 1; }
    else if (run) run.style.opacity = 0;
  }
  addEventListener("scroll", function () { if (!ptick) { ptick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();

  /* подсветка карточек за курсором */
  if (FINE) $$(".card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); });
  });

  /* ссылки «запросить …» выбирают направление в форме */
  var fop = $("#f-op");
  $$("[data-op]").forEach(function (a) { a.addEventListener("click", function () { fop.value = a.getAttribute("data-op").replace(/ /g, " "); [].forEach.call(fop.options, function (o) { if (o.text.replace(/ /g, " ") === fop.value) o.selected = true; }); }); });

  /* стружка в hero: ≤ 36 частиц, только пока hero виден */
  var cv = $(".chips");
  if (cv && cv.getContext && K.raf && !RM) {
    var cx = cv.getContext("2d"), P = [], W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 36; i++) P.push({ x: Math.random(), y: Math.random(), l: 3 + Math.random() * 7, a: Math.random() * 6.28, s: .00004 + Math.random() * .00008, r: (Math.random() - .5) * .002 });
    K.raf(cv, function (t, dt) {
      cx.clearRect(0, 0, W, H); cx.lineWidth = 1.2;
      P.forEach(function (p, k) {
        p.y -= p.s * dt; p.x += Math.sin((t / 4000) + k) * .00003 * dt; p.a += p.r * dt; if (p.y < -.05) { p.y = 1.05; p.x = Math.random(); }
        var X = p.x * W, Y = p.y * H; cx.strokeStyle = k % 5 ? "rgba(214,222,216,.22)" : "rgba(143,209,111,.5)";
        cx.beginPath(); cx.moveTo(X, Y); cx.quadraticCurveTo(X + Math.cos(p.a) * p.l, Y + Math.sin(p.a) * p.l * .4, X + Math.cos(p.a + 1) * p.l, Y + Math.sin(p.a + 1) * p.l); cx.stroke();
      });
    }, 30);
  }

  /* HERO: оркестрованный вход ≤ 3,5 с, затем тихая жизнь */
  function hero() {
    if (!G || RM) return;
    var h1 = $(".h1"), sp = SplitText.create(h1, { type: "lines", mask: "lines", linesClass: "ln" });
    var tl = G.timeline({ delay: first ? .75 : .1, defaults: { ease: "power3.out" } });
    tl.from(".hero-ph", { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "power4.inOut" })
      .from(".hero-ph img", { scale: 1.3, duration: 1.6 }, "<")
      .from(".hero-logo", { autoAlpha: 0, y: 14, duration: .6 }, .2)
      .from(sp.lines, { yPercent: 105, duration: .9, stagger: .09 }, .35)
      .from(".lead", { autoAlpha: 0, y: 18, duration: .7 }, 1.05)
      .from(".cta > *", { autoAlpha: 0, y: 16, duration: .6, stagger: .08 }, 1.25)
      .from(".trust li", { autoAlpha: 0, y: 10, duration: .5, stagger: .07 }, 1.45)
      .from(".dwg .d-axis", { scaleX: 0, transformOrigin: "0 50%", duration: .8, ease: "power2.inOut" }, 1.3)
      .from(".dwg .d-part", { drawSVG: "50% 50%", duration: 1.3, ease: "power2.inOut" }, 1.5)
      .from(".dwg .d-bore", { scaleX: 0, transformOrigin: "0 50%", duration: .9 }, 2.1)
      .from(".dwg .d-thr", { drawSVG: 0, duration: .5 }, 2.6)
      .from(".dwg .d-dim", { autoAlpha: 0, y: 6, duration: .5, stagger: .15 }, 2.5)
      .from(".d-scan", { autoAlpha: 0, duration: .3 }, 2.9);
    // тихая жизнь: точка контроля медленно ходит вдоль оси детали
    tl.add(function () { G.to(".d-scan", { attr: { cx: 1130 }, duration: 16, ease: "sine.inOut", repeat: -1, yoyo: true }); }, 3.1);
    if (FINE) {
      var ph = $(".hero-ph img"), qx = G.quickTo(ph, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(ph, "y", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -18); qy((e.clientY / innerHeight - .5) * -14); });
    }
    G.to(".hero-in", { yPercent: -8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* СЦЕНА: маршрут детали */
  function route() {
    var tabs = $$(".steps [role=tab]"), caps = $$(".cap-i"), bar = $(".route-bar i"), N = tabs.length - 1, now = -1;
    function show(i) {
      if (i === now) return; now = i;
      tabs.forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      caps.forEach(function (c, k) { c.classList.toggle("on", k === i); });
      $$(".route-ph img").forEach(function (m, k) { m.classList.toggle("on", k === i); });
    }
    if (!G) { show(0); return; }
    G.set(".r-tool,.r-drill,.r-probe,.r-roll,.r-labels text,.r-ok", { autoAlpha: 0 });
    G.set(".r-part,.r-thr", { drawSVG: 0 });
    G.set(".r-bore", { scaleX: 0, transformOrigin: "0 50%" });
    G.set(".ov-rect", { scaleX: 0, transformOrigin: "0 50%" });
    var tl = G.timeline({ paused: true, defaults: { ease: "none" } });
    tl.addLabel("s0", 0)
      .to(".r-tool", { autoAlpha: 1, duration: .1 }, 0)
      .to(".r-tool", { motionPath: { path: "#tpath", align: "#tpath", alignOrigin: [.5, .5] }, duration: 1 }, 0)
      .fromTo(".r-part", { drawSVG: "100% 100%" }, { drawSVG: "0% 100%", duration: 1 }, 0)
      .to(".r-raw", { opacity: .2, duration: 1 }, 0)
      .to(".lb1", { autoAlpha: 1, duration: .3 }, .6)
      .to(".r-tool", { autoAlpha: 0, duration: .1 }, .95)
      .addLabel("s1", 1)
      .set(".r-drill", { x: 80, y: 230 }, 1)
      .to(".r-drill", { autoAlpha: 1, duration: .1 }, 1)
      .to(".r-drill", { x: 1110, duration: 1 }, 1)
      .to(".r-bore", { scaleX: 1, duration: 1 }, 1)
      .to(".lb2", { autoAlpha: 1, duration: .3 }, 1.5)
      .to(".r-drill", { autoAlpha: 0, duration: .1 }, 1.95)
      .addLabel("s2", 2)
      .to(".ov-rect", { scaleX: 1, duration: 1 }, 2)
      .to(".lb3", { autoAlpha: 1, duration: .3 }, 2.5)
      .addLabel("s3", 3)
      .to(".r-thr", { drawSVG: "0% 100%", duration: .6 }, 3)
      .to(".r-roll", { autoAlpha: 1, duration: .1 }, 3.3)
      .fromTo(".r-roll", { attr: { cy: 180 } }, { attr: { cy: 280 }, duration: .6 }, 3.35)
      .to(".lb4", { autoAlpha: 1, duration: .3 }, 3.6)
      .to(".r-roll", { autoAlpha: 0, duration: .1 }, 3.95)
      .addLabel("s4", 4)
      .to(".r-probe", { autoAlpha: 1, duration: .1 }, 4)
      .to(".r-probe", { motionPath: { path: "#spath", align: "#spath", alignOrigin: [.5, .5] }, duration: .9 }, 4)
      .to(".lb5", { autoAlpha: 1, duration: .3 }, 4.4)
      .to(".r-ok", { autoAlpha: 1, duration: .15 }, 4.85)
      .addLabel("s5", 5);
    function sync() { show(Math.max(0, Math.min(N, Math.ceil(tl.time() - .05)))); if (bar) bar.style.transform = "scaleX(" + tl.progress() + ")"; }
    tl.eventCallback("onUpdate", sync);
    var st = null, sec = $(".route");
    var desk = !RM && matchMedia("(min-width:901px) and (min-height:620px)").matches;
    if (desk) {
      st = ScrollTrigger.create({ trigger: ".route-pin", start: "top top", end: "+=" + innerHeight * 3.2, pin: true, scrub: .6, animation: tl });
      show(0);
    } else { tl.progress(1); sync(); }
    function go(i) {
      if (st) { var y = st.start + (st.end - st.start) * i / N; if (K.lenis) K.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: "smooth" }); }
      else if (RM) tl.seek("s" + i);
      else tl.tweenTo("s" + i, { duration: .9, ease: "power2.inOut" });
      show(i);
    }
    tabs.forEach(function (b, i) {
      b.addEventListener("click", function () { go(i); });
      b.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k) return; e.preventDefault(); var j = (i + k + tabs.length) % tabs.length; tabs[j].focus(); go(j); });
    });
  }

  /* ПРОВЕРКА ГАБАРИТОВ: пределы — со страниц направлений nomatek.ru */
  function check() {
    var L = $("#sl-l"), D = $("#sl-d"), Hh = $("#sl-h"), list = $(".ops"), cap = $(".ck-cap"), part = $(".ck-part"), hole = $(".ck-hole"), env = $(".ck-env"), envt = $(".ck-envt");
    var fmt = function (n) { return String(n).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + "мм"; };
    // r: 1 — укладывается, 0 — нет, -1 — не применимо; env — рабочая зона для схемы [L, ⌀]
    var OPS = [
      { n: "Наружное точение", lim: "⌀ ≤ 540 · L ≤ 6000 в центрах, ≤ 11 000 на люнетах", env: [11000, 540], f: function (l, dd) { return dd <= 540 && l <= 11000 ? 1 : 0; }, note: function (l) { return l > 6000 && l <= 11000 ? "только на люнетах" : ""; } },
      { n: "Фрезерная, 5 координат", lim: "зона до 10 000 · ⌀ ≤ 500", env: [10000, 500], f: function (l, dd) { return l <= 10000 && dd <= 500 ? 1 : 0; } },
      { n: "Шлифование", lim: "L ≤ 3800 между центрами · ⌀ ≤ 1000", env: [3800, 1000], f: function (l, dd) { return l <= 3800 && dd <= 1000 ? 1 : 0; } },
      { n: "Глубокое сверление", lim: "⌀ 35–87, расточка до 110 · L ≤ 6000", env: [6000, 0], hole: 1, f: function (l, dd, h) { return h >= 35 && h <= 110 && l <= 6000 ? 1 : 0; }, note: function (l, dd, h) { return h > 87 && h <= 110 ? "растачивание" : ""; } },
      { n: "Ружейное сверление", lim: "⌀ 2,48–38 · глубина ≤ 4500", env: [4500, 0], hole: 1, f: function (l, dd, h) { return h >= 2.48 && h <= 38 && l <= 4500 ? 1 : 0; } },
      { n: "Хонингование", lim: "отверстие ⌀ 55–340 · наружный ⌀ 60–400", env: [0, 400], hole: 1, f: function (l, dd, h) { return h >= 55 && h <= 340 && dd >= 60 && dd <= 400 ? 1 : 0; } },
      { n: "Наружная наплавка", lim: "наружный ⌀ ≤ 200", env: [0, 200], f: function (l, dd) { return dd <= 200 ? 1 : 0; } },
      { n: "Внутренняя наплавка", lim: "отверстие от ⌀ 45 · глубина ≤ 1500", env: [1500, 0], hole: 1, f: function (l, dd, h) { return h >= 45 ? 1 : 0; }, note: function (l) { return l > 1500 ? "зона до 1500 мм от торца" : ""; } }
    ];
    var sel = 0, res = [];
    OPS.forEach(function (o, i) {
      var li = d.createElement("li"), b = d.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", i === sel);
      b.innerHTML = "<i aria-hidden='true'></i><span>" + o.n + "</span><small>" + o.lim + "</small>";
      b.addEventListener("click", function () { sel = i; upd(); });
      li.appendChild(b); list.appendChild(li); o.b = b;
    });
    function setP(inp) { inp.style.setProperty("--p", ((inp.value - inp.min) / (inp.max - inp.min) * 100) + "%"); }
    function upd() {
      var l = +L.value, dd = +D.value, h = +Hh.value;
      if (h >= dd) { h = Math.max(0, dd - 10); Hh.value = h; }
      [L, D, Hh].forEach(setP);
      $("#o-l").textContent = fmt(l); $("#o-d").textContent = "⌀" + NB + fmt(dd); $("#o-h").textContent = h ? "⌀" + NB + fmt(h) : "нет";
      res = OPS.map(function (o) {
        var r = o.hole && !h ? -1 : o.f(l, dd, h), nt = r === 1 && o.note ? o.note(l, dd, h) : "";
        o.b.className = r === 1 ? "ok" : r === 0 ? "no" : "na"; o.b.firstChild.textContent = r === 1 ? "✓" : r === 0 ? "×" : "–";
        o.b.setAttribute("aria-pressed", o === OPS[sel]);
        o.b.setAttribute("aria-label", o.n + ": " + (r === 1 ? "укладывается" + (nt ? ", " + nt : "") : r === 0 ? "выходит за пределы" : "нужно отверстие") + ". Пределы: " + o.lim);
        return { o: o, r: r, nt: nt };
      });
      var o = OPS[sel], R = res[sel];
      // схема в масштабе рабочей зоны выбранной операции (если предел по оси не задан — зона по детали с запасом)
      var eL = o.env[0] || l * 1.15, eD = o.env[1] || dd * 1.3, sx = 600 / Math.max(eL, l), sy = 180 / Math.max(eD, dd);
      var ew = eL * sx, eh = eD * sy, pw = Math.max(4, l * sx), ph = Math.max(4, dd * sy);
      env.setAttribute("width", ew); env.setAttribute("height", eh); env.setAttribute("y", 110 - eh / 2);
      part.setAttribute("width", pw); part.setAttribute("height", ph); part.setAttribute("y", 110 - ph / 2);
      part.classList.toggle("bad", R.r === 0);
      var hh = h ? Math.max(2, h * sy) : 0; hole.setAttribute("width", h ? pw : 0); hole.setAttribute("height", hh); hole.setAttribute("y", 110 - hh / 2);
      envt.setAttribute("y", 110 - eh / 2 + 16); envt.textContent = "Рабочая зона: " + (o.env[0] ? "L " + fmt(o.env[0]) : "L не ограничена на сайте") + (o.env[1] ? " · ⌀ " + fmt(o.env[1]) : "");
      cap.textContent = o.n + ": деталь L " + fmt(l) + ", ⌀ " + fmt(dd) + (h ? ", отверстие ⌀ " + fmt(h) : "") + " — " + (R.r === 1 ? "укладывается" + (R.nt ? " (" + R.nt + ")" : "") : R.r === 0 ? "выходит за опубликованные пределы, нужно обсудить с технологом" : "для этой операции задайте отверстие") + ".";
    }
    [L, D, Hh].forEach(function (inp) {
      inp.addEventListener("input", upd);
      var s = inp.closest(".sl");
      inp.addEventListener("pointerdown", function () { s.classList.add("held"); });
      ["pointerup", "pointercancel", "blur"].forEach(function (ev) { inp.addEventListener(ev, function () { s.classList.remove("held"); }); });
    });
    upd();
    $(".ck-send").addEventListener("click", function () {
      var l = +L.value, dd = +D.value, h = +Hh.value, ok = res.filter(function (x) { return x.r === 1; }).map(function (x) { return x.o.n.toLowerCase(); });
      $("#f-dim").value = "L " + l + " мм, ⌀ " + dd + " мм" + (h ? ", сквозное отверстие ⌀ " + h + " мм" : "") + (ok.length ? ". Укладывается: " + ok.join(", ") : "");
      fop.selectedIndex = 0;
      var f = $("#order"); if (K.lenis) K.lenis.scrollTo(f, { offset: -90 }); else f.scrollIntoView({ behavior: RM ? "auto" : "smooth" });
      setTimeout(function () { $("#f-dim").focus({ preventScroll: true }); }, RM ? 0 : 900);
    });
  }

  /* параллакс фото и прочая прокрутка */
  function scrollFx() {
    if (!G || RM) return;
    G.fromTo(".q-ph img", { yPercent: -8 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".quality", start: "top bottom", end: "bottom top", scrub: true } });
    G.fromTo(".mosaic .m1 img", { yPercent: -4, scale: 1.08 }, { yPercent: 4, scale: 1.08, ease: "none", scrollTrigger: { trigger: ".mosaic", start: "top bottom", end: "bottom top", scrub: true } });
  }

  function start() { liftCurtain(); hero(); route(); check(); scrollFx(); if (window.ScrollTrigger) ScrollTrigger.refresh(); }
  if (d.readyState === "complete") start(); else addEventListener("load", start);
})();
