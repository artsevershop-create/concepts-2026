/* v2 · первый экран: линии чертежа обводят настоящую машину на фото (DrawSVG), фото «заливает» чертёж слева направо;
   подбор по задаче меняет лист — новое фото раскрывается маской-кругом от переднего колеса; курсор-перекрестие с координатами листа */
(function () {
  "use strict";
  var d = document, root = d.documentElement, hero = d.querySelector(".hero"); if (!hero) return;
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var plates = $$(".plate", hero), tabs = $$(".pick-b", hero), view = hero.querySelector(".draw-view"), scan = hero.querySelector(".scan");
  var nEl = hero.querySelector(".draw-n b"), nameEl = hero.querySelector(".draw-name"), panel = d.getElementById("draw");
  var NAMES = ["Самосвал КАМАЗ", "Седельный тягач КАМАЗ К5", "Бортовой КАМАЗ с КМУ"];
  var G = window.gsap, ok = !!(G && window.DrawSVGPlugin) && !REDUCED, BLUE = "#2450C8", SIG = "#FFC21A";
  var lines = function (p) { return p.querySelectorAll(".ln path,.ln ellipse,.ln circle"); };

  /* ---------- вход ≤ 3 с: размерная линия → контур → заливка фото → тексты ---------- */
  if (ok) {
    G.registerPlugin(DrawSVGPlugin);
    var p0 = plates[0], img0 = p0.querySelector("img"), ln0 = p0.querySelector(".ln");
    G.set(img0, { clipPath: "inset(0% 100% 0% 0%)" }); G.set(ln0, { opacity: 1, stroke: BLUE });
    root.classList.add("hero-go");
    var tl = G.timeline({ defaults: { ease: "power2.inOut" } });
    tl.from(".hero .dim", { scaleX: 0, duration: .8, ease: "power3.out" }, 0)
      .from(lines(p0), { drawSVG: 0, duration: 1.1, stagger: .035 }, .1)
      .to(img0, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 1.3)
      .fromTo(scan, { left: "0%", opacity: 1 }, { left: "100%", duration: 1 }, 1.3)
      .to(scan, { opacity: 0, duration: .2 }, 2.3)
      .to(ln0, { stroke: SIG, duration: .4 }, 1.6)
      .to(ln0, { opacity: 0, duration: .6, ease: "power1.out" }, 2.25)
      .from(".hero-k > *, .hero-lead, .hero-a", { y: 14, opacity: 0, duration: .6, stagger: .06, ease: "power3.out" }, .45)
      .from(".pick-t, .pick-b", { x: -16, opacity: 0, duration: .55, stagger: .06, ease: "power3.out" }, .8)
      .from(".stamp > div, .draw-cap", { y: 10, opacity: 0, duration: .5, stagger: .07, ease: "power3.out" }, 1.7)
      .add(function () { G.set([img0, ln0], { clearProps: "clipPath,opacity,stroke" }); }, 3);
    var h1 = hero.querySelector(".hero-h");
    var split = function () {
      if (!window.SplitText) return;
      G.registerPlugin(SplitText);
      var s = SplitText.create(h1, { type: "lines", mask: "lines" });
      G.from(s.lines, { yPercent: 105, duration: .9, stagger: .08, ease: "power4.out" });
    };
    d.fonts && d.fonts.status !== "loaded" ? d.fonts.ready.then(split) : split();
  } else root.classList.add("hero-go");

  /* ---------- подбор по задаче: вкладки ---------- */
  var cur = 0, busy = null;
  function show(k, focus) {
    if (k === cur) return;
    if (busy) busy.progress(1);
    var from = plates[cur], to = plates[k], img = to.querySelector("img"), ln = to.querySelector(".ln");
    tabs.forEach(function (t, i) { var on = i === k; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    if (focus) tabs[k].focus();
    panel.setAttribute("aria-labelledby", tabs[k].id); nEl.textContent = k + 1; nameEl.textContent = NAMES[k];
    cur = k;
    if (!ok) { from.classList.remove("is-on"); to.classList.add("is-on"); return; }
    var o = to.style.getPropertyValue("--o") || "50% 50%";
    to.classList.add("is-in");
    var old = from.querySelector("img");
    busy = G.timeline({ onComplete: function () { from.classList.remove("is-on"); to.classList.remove("is-in"); to.classList.add("is-on"); G.set([img, ln, old], { clearProps: "clipPath,opacity,stroke" }); busy = null; } });
    // лист очищается → новый контур рисуется синим по бумаге → фото заливает его кругом от переднего колеса
    busy.to(old, { opacity: 0, duration: .35, ease: "power1.out" }, 0)
      .set(ln, { opacity: 1, stroke: BLUE }, 0)
      .set(img, { clipPath: "circle(0% at " + o + ")" }, 0)
      .from(lines(to), { drawSVG: 0, duration: .8, stagger: .03, ease: "power2.inOut" }, .15)
      .to(img, { clipPath: "circle(130% at " + o + ")", duration: .9, ease: "power2.inOut" }, .85)
      .to(ln, { stroke: SIG, duration: .3 }, 1)
      .to(ln, { opacity: 0, duration: .5 }, 1.45);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(i); });
    t.addEventListener("keydown", function (e) {
      var k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return; e.preventDefault(); show((k + tabs.length) % tabs.length, true);
    });
  });
  // фото остальных листов подгружаем после входа, чтобы смена была мгновенной
  addEventListener("load", function () { setTimeout(function () { plates.forEach(function (p) { var im = p.querySelector("img"); if (im.loading === "lazy") im.loading = "eager"; }); }, 1500); });

  /* ---------- курсор-перекрестие (только мышь, без reduced-motion) ---------- */
  var c = d.querySelector(".cur");
  if (FINE && !REDUCED && c) {
    root.classList.add("has-cur");
    var t = c.querySelector(".cur-t"), x = -99, y = -99, tx = x, ty = y, id = 0;
    var pad = function (n) { return String(Math.round(n)).padStart(4, "0"); };
    var loop = function () { x += (tx - x) * .45; y += (ty - y) * .45; c.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; };
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; c.classList.remove("is-off"); if (!id) id = requestAnimationFrame(loop);
      var r = view.getBoundingClientRect(), inS = tx >= r.left && tx <= r.right && ty >= r.top && ty <= r.bottom;
      c.classList.toggle("is-sheet", inS);
      if (inS) t.textContent = "X " + pad((tx - r.left) / r.width * 1000) + " · Y " + pad((ty - r.top) / r.height * 750);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-off"); });
    d.addEventListener("pointerover", function (e) { c.classList.toggle("is-hot", !!e.target.closest("a,button,label,[data-rail]")); });
  }
})();
