/* Артель «Восток»: курсор-лоток, кнопки, вход hero, лента истории, маршрут груза, мелочи */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var KIT = window.KIT || {}, REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap;
  if (G) G.registerPlugin.apply(G, [window.ScrollTrigger, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));
  var AV = window.AV = {};

  /* перекат букв (механика Text Roll из 21st.dev, vanilla) */
  AV.roll = function (el, text) {
    text = text || el.textContent.trim(); el.setAttribute("aria-label", text);
    var box = d.createElement("span"); box.className = "roll"; box.setAttribute("aria-hidden", "true");
    text.split("").forEach(function (ch, i) { var s = d.createElement("span"); s.textContent = ch; s.style.setProperty("--i", i); box.appendChild(s); });
    var fill = $(".fill", el); el.textContent = ""; if (fill) el.appendChild(fill); el.appendChild(box);
  };
  $$("[data-roll]").forEach(function (el) { AV.roll(el); });

  /* кнопки: заливка из точки входа мыши */
  $$(".btn").forEach(function (b) {
    if (!$(".fill", b)) { var f = d.createElement("i"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f); }
    function at(e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", (e.clientX - r.left) + "px"); b.style.setProperty("--y", (e.clientY - r.top) + "px"); b.style.setProperty("--s", (Math.hypot(r.width, r.height) / 4.6).toFixed(1)); }
    b.addEventListener("pointerenter", at); b.addEventListener("pointerleave", at);
    b.addEventListener("focus", function () { var r = b.getBoundingClientRect(); b.style.setProperty("--x", r.width / 2 + "px"); b.style.setProperty("--y", r.height / 2 + "px"); b.style.setProperty("--s", (Math.hypot(r.width, r.height) / 4.6).toFixed(1)); });
  });

  /* курсор-лоток: покачивается от скорости, как лоток в руках старателя */
  if (FINE && !REDUCED) (function () {
    var c = $(".cur"), pan = $(".cur-pan", c), dot = $(".cur-dot", c), lab = $(".cur-label", c); root.classList.add("has-cur");
    var mx = -100, my = -100, x = mx, y = my, rot = 0, id = 0;
    function loop() {
      var px = x; x += (mx - x) * .2; y += (my - y) * .2; var vx = x - px; rot += (Math.max(-20, Math.min(20, vx * 1.4)) - rot) * .15;
      pan.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)";
      id = (Math.abs(mx - x) + Math.abs(my - y) > .2 || Math.abs(rot) > .1) ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px)"; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, link = t.closest && t.closest("a,button,[data-cur],.tip"), wash = t.closest && t.closest("[data-cur-wash]"), field = t.closest && t.closest("input,textarea,select");
      c.classList.toggle("is-link", !!link && !wash); c.classList.toggle("is-wash", !!wash && !(window.WASH && WASH.done)); c.classList.toggle("is-hidden", !!field);
      c.classList.toggle("on-dark", !!(t.closest && t.closest("[data-theme=night]")));
      var l = link ? (link.getAttribute("data-cur") || "") : ""; if (lab.textContent !== l) lab.textContent = l;
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hidden"); });
    d.addEventListener("pointerenter", function () { c.classList.remove("is-hidden"); });
  })();

  /* прогресс чтения */
  (function () { var bar = $(".progress i"), tick = false; function upd() { tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; } addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd(); })();

  /* меню: бегунок под текущим разделом */
  (function () {
    var nav = $(".nav"), run = $(".runner", nav), links = $$(".nav>a"), map = {};
    links.forEach(function (a) { map[a.hash.slice(1)] = a; });
    function set(a) {
      links.forEach(function (l) { l.toggleAttribute("aria-current", l === a); });
      if (!a) { run.style.opacity = 0; return; }
      run.style.opacity = 1; run.style.width = (a.offsetWidth - 24) + "px"; run.style.transform = "translateX(" + (a.offsetLeft + 12) + "px)";
    }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) set(map[e.target.id]); }); }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = d.getElementById(id); if (s) io.observe(s); });
    io.observe(d.getElementById("top"));
  })();

  /* лента истории: цифры года крутятся */
  var digits = $$(".yr .d"), note = $(".yr-note");
  digits.forEach(function (el) { for (var i = 0; i < 10; i++) { var b = d.createElement("b"); b.textContent = i; el.appendChild(b); } });
  function setYear(y, n) { String(y).split("").forEach(function (ch, i) { digits[i].style.transform = "translateY(" + (-ch) + "em)"; }); if (n != null) note.textContent = n; }
  setYear(1971, "зима");
  var evs = $$(".ev");
  function evOn(ev) { evs.forEach(function (e) { e.classList.toggle("on", e === ev); }); setYear(ev.dataset.year, ev.dataset.note); }
  if (REDUCED || !G || !window.ScrollTrigger) { root.classList.add("no-motion"); }
  var evIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) evOn(e.target); }); }, { rootMargin: "-40% 0px -55% 0px" });
  evs.forEach(function (e) { evIO.observe(e); });

  /* маршрут груза */
  var ROUTES = {
    sea: [
      [0, "Хабаровск", "основная база", 0, 34, "start", "Основная база в Хабаровске", "Складское хозяйство; отсюда грузы уходят на север."],
      [.42, "Суда «река-море»", "150 и 300 т", -6, 40, "middle", "Два судна «река-море»", "Грузоподъёмностью 150 и 300 тонн: доставка из Хабаровска до базы Киран без перевалки, рейдовая разгрузка."],
      [.63, "Киран", "входная база", -20, 2, "end", "База Киран", "Устье реки Киран, побережье Удской губы: приёмка, перевалка и хранение грузов, ёмкости на 7500 м³ ГСМ, ремонтно-механическая база."],
      [.84, "Буксиры и плашкоуты", "каботаж", -20, 4, "end", "Два буксирных катера и четыре плашкоута", "Каботажные перевозки в южной части Охотского моря — к горным и геологоразведочным участкам у побережья."],
      [1, "Участки", "по своим дорогам", -20, 4, "end", "Удалённые участки", "Грузы идут по разветвлённой сети дорог собственным большегрузным автотранспортом."]
    ],
    ice: [
      [0, "Берёзовый", "ст. Постышево, БАМ", 18, 8, "start", "Посёлок Берёзовый, ст. Постышево", "Перевалочная база на БАМе с собственной железнодорожной веткой."],
      [.5, "Зимник", "более 1000 км", 20, 4, "start", "Зимник на север — более 1000 км", "Основная «артерия», питающая северные участки."],
      [1, "Северные участки", "и посёлки", 18, 6, "start", "Северные участки", "По зимнику, при активной помощи старателей, ежегодно перевозятся и сотни тонн товаров первой необходимости для жителей отдалённых северных посёлков."]
    ]
  };
  (function () {
    var svg = $(".rt-svg"); if (!svg) return;
    var NS = "http://www.w3.org/2000/svg", gN = $(".nodes", svg), dot = $(".rt-dot", svg), cur = "sea", prog = { p: 0 }, tw = null, played = false;
    var P = { sea: $(".r-sea", svg), ice: $(".r-ice", svg) }, L = { sea: P.sea.getTotalLength(), ice: P.ice.getTotalLength() }, nodes = { sea: [], ice: [] };
    Object.keys(ROUTES).forEach(function (k) {
      var ol = d.getElementById(k === "sea" ? "p-sea" : "p-ice");
      ROUTES[k].forEach(function (n, i) {
        var pt = P[k].getPointAtLength(n[0] * L[k]), g = d.createElementNS(NS, "g"); g.setAttribute("class", "node n-" + k);
        g.innerHTML = '<circle r="7"/><text x="' + n[3] + '" y="' + n[4] + '" text-anchor="' + n[5] + '"></text><text class="t2" x="' + n[3] + '" y="' + (n[4] + 19) + '" text-anchor="' + n[5] + '"></text>';
        g.setAttribute("transform", "translate(" + pt.x.toFixed(1) + "," + pt.y.toFixed(1) + ")"); g.children[1].textContent = n[1]; g.children[2].textContent = n[2];
        gN.appendChild(g); nodes[k].push(g);
        var li = d.createElement("li"), b = d.createElement("button"); b.type = "button";
        b.innerHTML = '<span class="k num"></span><b></b><span></span>'; b.children[0].textContent = ["I", "II", "III", "IV", "V"][i]; b.children[1].textContent = n[6]; b.children[2].textContent = n[7];
        b.addEventListener("click", function () { go(n[0], 1.2); });
        li.appendChild(b); ol.appendChild(li);
      });
    });
    function place() {
      var pt = P[cur].getPointAtLength(prog.p * L[cur]); dot.setAttribute("transform", "translate(" + pt.x.toFixed(1) + "," + pt.y.toFixed(1) + ")");
      var steps = $$("#" + (cur === "sea" ? "p-sea" : "p-ice") + " button"), last = -1;
      ROUTES[cur].forEach(function (n, i) { var on = prog.p >= n[0] - .005; nodes[cur][i].classList.toggle("on", on); if (on) last = i; });
      steps.forEach(function (s, i) { if (i === last) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current"); });
    }
    function go(to, dur) {
      if (tw) tw.kill();
      if (REDUCED || !G) { prog.p = to; place(); return; }
      tw = G.to(prog, { p: to, duration: dur * Math.max(.35, Math.abs(to - prog.p)), ease: "power2.inOut", onUpdate: place });
    }
    function show(k, play) {
      cur = k;
      ["sea", "ice"].forEach(function (r) { P[r].classList.toggle("off", r !== k); nodes[r].forEach(function (n) { n.classList.toggle("off", r !== k); }); });
      $$(".rt-tabs [role=tab]").forEach(function (t) { var on = t.dataset.route === k; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
      d.getElementById("p-sea").hidden = k !== "sea"; d.getElementById("p-ice").hidden = k !== "ice";
      nodes[k].forEach(function (n) { n.classList.remove("on"); });
      prog.p = 0; place();
      if (play && !REDUCED && G && window.DrawSVGPlugin) { G.fromTo(P[k], { drawSVG: "0%" }, { drawSVG: "100%", duration: 2.6, ease: "power2.inOut" }); go(1, 2.6); }
      else go(1, 0);
    }
    $$(".rt-tabs [role=tab]").forEach(function (t, i, all) {
      t.addEventListener("click", function () { show(t.dataset.route, true); });
      t.addEventListener("keydown", function (e) { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; var n = all[(i + (e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length]; n.focus(); show(n.dataset.route, true); });
    });
    $("[data-replay]").addEventListener("click", function () { show(cur, true); });
    show("sea", false); prog.p = REDUCED ? 1 : 0; place();
    if (!REDUCED && G) { G.set(P.sea, { drawSVG: "0%" }); KIT.onView && KIT.onView(svg, function (v) { if (v && !played) { played = true; show("sea", true); } }, { threshold: .45 }); }
    else { prog.p = 1; place(); }
  })();

  /* вакансия → тема формы */
  $$("[data-job]").forEach(function (a) { a.addEventListener("click", function () { var s = $("#topic"); if (s) s.value = a.dataset.job; }); });
  var form = $("form[data-demo-form]");
  if (form) form.addEventListener("invalid", function () { form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake"); }, true);

  /* карточки руководства: подсветка за курсором и лёгкий наклон */
  if (FINE && !REDUCED) $$(".card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; c.style.setProperty("--x", x + "px"); c.style.setProperty("--y", y + "px"); c.style.transform = "perspective(900px) rotateX(" + ((.5 - y / r.height) * 4).toFixed(2) + "deg) rotateY(" + ((x / r.width - .5) * 5).toFixed(2) + "deg)"; });
    c.addEventListener("pointerleave", function () { c.style.transform = ""; });
  });

  /* бегущая строка: скорость от прокрутки */
  (function () {
    var t = $(".ticker"), inr = $(".ticker-in"); if (!t) return; inr.innerHTML += inr.innerHTML;
    if (REDUCED) return; var x = 0, lastY = scrollY, v = 0;
    KIT.raf ? KIT.raf(t, function (tt, dt) { var dy = scrollY - lastY; lastY = scrollY; v += (Math.abs(dy) * .9 - v) * .1; x -= (0.6 + v * .5) * (dt || 16) / 16; var w = inr.scrollWidth / 2; if (-x > w) x += w; inr.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)"; }, 60) : 0;
  })();

  /* GSAP: шторка, вход hero, строки заголовков, сцена истории, параллакс */
  function hero() {
    var tl = G.timeline({ defaults: { ease: "power3.out" } });
    var h1 = $(".h-hero"), s = SplitText.create(h1, { type: "lines", mask: "lines" });
    tl.from(".mast .rule path", { drawSVG: "0%", duration: 1, stagger: .12, ease: "power2.inOut" }, 0)
      .from(".mast span", { opacity: 0, y: 8, stagger: .06, duration: .5 }, .2)
      .from(".kicker", { opacity: 0, y: 12, duration: .6 }, .15)
      .from(s.lines, { yPercent: 110, duration: 1, stagger: .09, ease: "power4.out" }, .25)
      .from(".pan-box", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.2, ease: "power3.inOut" }, .3)
      .from(".lead", { opacity: 0, y: 18, duration: .7 }, .7)
      .from(".cta>*", { opacity: 0, y: 14, stagger: .08, duration: .6 }, .85)
      .from(".trust li", { opacity: 0, y: 14, stagger: .08, duration: .6 }, 1)
      .from(".corner", { opacity: 0, scale: .5, stagger: .05, duration: .5 }, 1.2)
      .from(".pan figcaption", { opacity: 0, y: 10, duration: .6 }, 1.3)
      .add(function () { window.WASH && WASH.intro(); }, 1.1);
    var img = $(".pan-box img"); G.set(img, { scale: 1.05 });
    var qx = G.quickTo(img, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(img, "y", { duration: 1.2, ease: "power3" });
    if (FINE) $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -12); });
    return tl;
  }
  function start() {
    if (!G || REDUCED) { window.WASH && WASH.intro(); return; }
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      var seen = root.classList.contains("seen"), cur = $(".curtain");
      try { sessionStorage.setItem("av-seen", 1); } catch (e) {}
      var main = G.timeline();
      if (!seen && cur) main.to(".curtain i", { scaleX: 1, duration: .45, ease: "power2.inOut" }).to(cur, { yPercent: -100, duration: .5, ease: "power4.inOut" }).set(cur, { display: "none" });
      main.add(hero(), seen ? 0 : "-=.25");

      $$("[data-lines]").forEach(function (h) {
        var s = SplitText.create(h, { type: "lines", mask: "lines" });
        G.from(s.lines, { yPercent: 110, duration: 1, stagger: .08, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 86%", once: true } });
      });
      /* сигнатурная лента: путь колонны рисуется, точка идёт по пути (DrawSVG + MotionPath на scrub) */
      var trek = G.timeline({ scrollTrigger: { trigger: ".hist", start: "top 65%", end: "bottom 75%", scrub: .8 } });
      trek.fromTo(".trek-line", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", duration: 1 }, 0)
        .to(".trek-dot", { motionPath: { path: ".trek-line", align: ".trek-line", alignOrigin: [.5, .5] }, ease: "none", duration: 1 }, 0)
        .from(".trek-b", { scale: 0, transformOrigin: "50% 50%", duration: .1 }, .9);
      G.fromTo(".album--wide img", { yPercent: -6, scale: 1.14 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".album--wide", start: "top bottom", end: "bottom top", scrub: true } });
      G.from(".figs .num", { opacity: 0, y: 30, stagger: .1, duration: .9, ease: "power3.out", scrollTrigger: { trigger: ".figs", start: "top 85%", once: true } });
      G.from(".ledger li", { opacity: 0, x: -20, stagger: .05, duration: .6, ease: "power3.out", scrollTrigger: { trigger: ".ledger", start: "top 85%", once: true } });
      /* переход секции: тёмный лист «раскрывается» из поля страницы */
      G.fromTo(".route", { clipPath: "inset(0% 3% 0% 3%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".route", start: "top bottom", end: "top 25%", scrub: true } });
    });
  }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(start); else start();
  if (window.ScrollTrigger) addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
