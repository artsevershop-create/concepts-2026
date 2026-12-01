/* «Дальневосточные ресурсы»: шторка-лист, вход hero (горизонтали рисуются), долина реки на scrub, условные знаки,
   линза по золоту, вкладки годов СОУТ, курсор-компас (стрелка тянется к россыпи), кнопки, меню, прогресс. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {}, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G) G.registerPlugin.apply(G, [ST, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));

  /* ---------- кнопки: заливка из точки входа, перекат текста (21st Rolling Text) ---------- */
  $$(".btn").forEach(function (b) {
    var f = d.createElement("i"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f);
    if (b.hasAttribute("data-roll")) {
      var tn = [].slice.call(b.childNodes).filter(function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0];
      if (tn) { var w = d.createElement("span"), i2 = d.createElement("span"), t = tn.nodeValue.trim(); w.className = "roll"; i2.textContent = t; i2.setAttribute("data-t", t); w.appendChild(i2); b.replaceChild(w, tn); }
    }
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--fx", (e.clientX - r.left) + "px"); b.style.setProperty("--fy", (e.clientY - r.top) + "px"); b.style.setProperty("--fs", Math.ceil(Math.hypot(r.width, r.height) / 5)); });
  });
  var form = $("[data-demo-form]");
  if (form) form.addEventListener("submit", function () { var b = $(".send", form); b && b.classList.add("busy"); }, true);

  /* ---------- spotlight по карточкам ---------- */
  $$("[data-spot]").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) + "px"); c.style.setProperty("--y", (e.clientY - r.top) + "px"); }); });

  /* ---------- линза по фото золота: мышь и палец ---------- */
  var lens = $("[data-lens]");
  if (lens) {
    var lensMove = function (e) { var r = lens.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; lens.style.setProperty("--z", 2.1); lens.style.setProperty("--lx", (-x * 40).toFixed(1) + "%"); lens.style.setProperty("--ly", (-y * 40).toFixed(1) + "%"); };
    lens.addEventListener("pointermove", lensMove); lens.addEventListener("pointerdown", lensMove);
    lens.addEventListener("pointerleave", function () { lens.style.setProperty("--z", 1.15); lens.style.setProperty("--lx", 0); lens.style.setProperty("--ly", 0); });
  }

  /* ---------- меню: бегунок + прогресс чтения, запись только при изменении ---------- */
  var nav = $(".hdr nav"), run = nav && $(".runner", nav), links = nav ? $$("a[href^='#']", nav) : [];
  var secs = links.map(function (a) { return d.querySelector(a.hash); });
  function mark(a) { links.forEach(function (x) { x.classList.toggle("on", x === a); x.toggleAttribute("aria-current", x === a); }); if (!run) return; if (a) { run.style.setProperty("--rx", a.offsetLeft + 12 + "px"); run.style.setProperty("--rw", a.offsetWidth - 24 + "px"); } else run.style.setProperty("--rw", "0px"); }
  var pr = $(".progress i"), lastP = -1, lastA;
  function onScroll() {
    var h = root.scrollHeight - innerHeight, p = h > 0 ? Math.round(scrollY / h * 1000) / 1000 : 0;
    if (p !== lastP) { lastP = p; pr.parentNode.style.setProperty("--p", p); pr.style.setProperty("--p", p); }
    var cur = null; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .45) cur = links[i]; });
    if (cur !== lastA) { lastA = cur; mark(cur); }
  }
  var tick = false; addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; onScroll(); }); } }, { passive: true });
  addEventListener("resize", function () { mark(lastA); }); onScroll();

  /* ---------- документы по годам: вкладки со скользящим указателем (механика 21st Animated Tabs) ---------- */
  var U = "http://dvres.ru/data/trud/";
  var YEARS = [
    ["2019", [["Сводная ведомость результатов СОУТ 2019", "svod2019.pdf"]]],
    ["2021", [["Сводная ведомость результатов СОУТ 2021", "svod2021.pdf"]]],
    ["2022", [["Сводная ведомость результатов СОУТ 2022 №1", "svod2022_1.pdf"], ["Сводная ведомость результатов СОУТ 2022 №2", "svod2022_2.pdf"]]],
    ["2023", [["Сводная ведомость результатов СОУТ 2023", "svod2023.pdf"]]],
    ["2024", [["Сводная ведомость результатов СОУТ 2024 №1", "svod_2024_1.pdf"], ["Сводная ведомость результатов СОУТ 2024 №2", "svod_2024_2.pdf"], ["Перечень мероприятий по улучшению условий труда 2024 №1", "perechen_2024_1.pdf"], ["Перечень мероприятий по улучшению условий труда 2024 №2", "perechen_2024_2.pdf"]]],
    ["2025", [["Сводная ведомость результатов СОУТ 2025 №1", "svod_2025_1.pdf"], ["Сводная ведомость результатов СОУТ 2025 №2", "svod_2025_2.pdf"], ["Сводная ведомость результатов СОУТ 2025 №3", "svod_2025_3.pdf"], ["Перечень мероприятий по улучшению условий труда 2025 №1", "perechen_2025_1.pdf"], ["Перечень мероприятий по улучшению условий труда 2025 №2", "perechen_2025_2.pdf"], ["Перечень мероприятий по улучшению условий труда 2025 №3", "perechen_2025_3.pdf"]]],
    ["2026", [["Сводная ведомость результатов СОУТ 2026", "svod_2026_1.pdf"], ["Перечень мероприятий по улучшению условий труда 2026", "perechen_2026_1.pdf"]]]
  ];
  var tabs = $("[data-tabs]"), panels = $(".yr-panels");
  if (tabs) {
    var ind = $(".yr-ind", tabs), btns = [];
    YEARS.forEach(function (y, i) {
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.id = "yr-" + y[0]; b.setAttribute("aria-controls", "yp-" + y[0]);
      b.innerHTML = '<i class="bar" aria-hidden="true" style="--n:' + y[1].length + '"></i><span>' + y[0] + '</span><span class="sr">, документов: ' + y[1].length + "</span>";
      b.setAttribute("data-cur", "Год " + y[0]);
      tabs.appendChild(b); btns.push(b);
      var p = d.createElement("div"); p.className = "yr-panel"; p.id = "yp-" + y[0]; p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", b.id); p.hidden = true;
      p.innerHTML = "<ul>" + y[1].map(function (doc) { return '<li><a href="' + U + doc[1] + '" target="_blank" rel="noopener" data-cur="PDF"><span>' + doc[0] + "</span></a></li>"; }).join("") + "</ul>";
      panels.appendChild(p);
      b.addEventListener("click", function () { sel(i, false); });
    });
    var curY = btns.length - 2;
    var sel = function (i, focus) {
      curY = i;
      btns.forEach(function (b, k) { var on = k === i; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; d.getElementById(b.getAttribute("aria-controls")).hidden = !on; });
      if (focus) btns[i].focus();
      var b = btns[i]; ind.style.setProperty("--ix", b.offsetLeft + "px"); ind.style.setProperty("--iw", b.offsetWidth + "px");
    };
    tabs.addEventListener("keydown", function (e) {
      var k = { ArrowRight: 1, ArrowLeft: -1, Home: "h", End: "e" }[e.key]; if (k === undefined) return; e.preventDefault();
      sel(k === "h" ? 0 : k === "e" ? btns.length - 1 : (curY + k + btns.length) % btns.length, true);
    });
    sel(curY, false); addEventListener("resize", function () { sel(curY, false); });
  }

  /* ---------- долина: шаги, слои, условные знаки ---------- */
  var vmap = $(".v-map"), stepBtns = $$(".steps [data-step]"), cards = $$(".cards .card");
  var STEP_LAYER = ["hydro", "lines", "placer", "blocks", "road"], curStep = -1, scrubST = null;
  function layer(n) { return $('.l[data-layer="' + n + '"]', vmap); }
  function setStep(i) {
    if (i === curStep) return; curStep = i;
    stepBtns.forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
    cards.forEach(function (c, k) { c.classList.toggle("on", k === i); });
    vmap.setAttribute("data-step", i);
    STEP_LAYER.forEach(function (n, k) { layer(n).classList.toggle("dim", k > 0 && i > 0 && k !== i && n !== "hydro"); });
  }
  stepBtns.forEach(function (b, i) {
    b.addEventListener("click", function () {
      if (scrubST) { var y = scrubST.start + (scrubST.end - scrubST.start) * ((i + .55) / 5); if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: REDUCED ? "auto" : "smooth" }); }
      setStep(i);
    });
    b.addEventListener("keydown", function (e) { var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); var n = (i + k + 5) % 5; stepBtns[n].focus(); stepBtns[n].click(); });
  });
  $$("[data-toggle]").forEach(function (c) { c.addEventListener("change", function () { layer(c.getAttribute("data-toggle")).classList.toggle("off", !c.checked); }); });
  setStep(0);

  /* ---------- GSAP: вход hero, scrub-сцены ---------- */
  var heroMap = $(".h-map");
  function showAll() { if (heroMap) heroMap.style.visibility = "visible"; var c = $(".curtain"); c && c.remove(); }
  if (!G || REDUCED) { showAll(); }
  else {
    var seen = root.classList.contains("seen"); try { sessionStorage.setItem("dvres-seen", 1); } catch (e) {}
    var mm = G.matchMedia();
    mm.add({ desk: "(min-width: 901px)", mob: "(max-width: 900px)" }, function (ctx) {
      var desk = ctx.conditions.desk;
      /* hero: шторка → горизонтали рисуются → русло → заголовок по строкам → лид → кнопки → фото-вклейка → пикет */
      var tl = G.timeline({ defaults: { ease: "power3.out" } });
      var curtain = $(".curtain");
      if (curtain && !seen) tl.to(curtain, { clipPath: "inset(0 0 100% 0)", duration: .75, ease: "power3.inOut", onComplete: function () { curtain.remove(); } }, .25);
      else if (curtain) curtain.remove();
      var t0 = curtain && !seen ? .55 : 0;
      tl.set(heroMap, { visibility: "visible" }, t0)
        .from(".h-rel path", { drawSVG: "50% 50%", duration: 1.6, stagger: { each: .02, from: "random" }, ease: "power2.inOut" }, t0)
        .from(".h-river", { drawSVG: 0, duration: 1.4, ease: "power2.inOut" }, t0 + .35)
        .from(".frame", { autoAlpha: 0, duration: .8 }, t0);
      var h1 = $("[data-h1]");
      if (window.SplitText && h1) { var sp = SplitText.create(h1, { type: "lines", mask: "lines" }); tl.from(sp.lines, { yPercent: 110, duration: .9, stagger: .09, ease: "power4.out" }, t0 + .15); }
      tl.from(".eyebrow", { autoAlpha: 0, y: 12, duration: .6 }, t0 + .1)
        .from(".lead", { autoAlpha: 0, y: 18, duration: .7 }, t0 + .65)
        .from(".cta > *", { autoAlpha: 0, y: 16, duration: .6, stagger: .08 }, t0 + .85)
        .from(".pl-img", { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "power3.inOut" }, t0 + .5)
        .from(".pl-img img", { scale: 1.18, duration: 1.6 }, t0 + .5)
        .from(".plate figcaption", { autoAlpha: 0, duration: .6 }, t0 + 1.3)
        .from(".pin", { y: -40, autoAlpha: 0, duration: .7, ease: "back.out(2)" }, t0 + 1.45)
        .from(".trust li", { autoAlpha: 0, y: 14, duration: .6, stagger: .08 }, t0 + 1.1)
        .from(".legend-mini", { autoAlpha: 0, duration: .6 }, t0 + 1.6);
      /* тихая жизнь: рельеф медленно дрейфует (цикл 80 с), русло «течёт» штрихом */
      G.to(".h-rel", { x: 10, y: -8, duration: 40, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 3 });
      /* параллакс фото-вклейки на прокрутке */
      G.to(".plate", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      G.to(".h-map", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

      /* заголовки секций по строкам, иконки рисуются */
      d.fonts.ready.then(function () {
        $$("[data-draw] path, [data-draw] circle").forEach(function (p) { G.from(p, { drawSVG: 0, duration: 1.3, ease: "power2.inOut", scrollTrigger: { trigger: p.closest("li"), start: "top 85%", once: true } }); });
      });
      /* нивелирный ход перспектив */
      G.fromTo(".survey", { "--sv": 0 }, { "--sv": 1, ease: "none", scrollTrigger: { trigger: ".survey", start: "top 85%", end: "top 45%", scrub: true } });
      G.from(".stake", { y: -22, autoAlpha: 0, duration: .6, ease: "back.out(2.4)", stagger: .15, scrollTrigger: { trigger: ".survey", start: "top 70%", once: true } });

      /* сигнатурная сцена: долина рисуется на прокрутке (только компьютер) */
      if (desk) {
        var vt = G.timeline({ defaults: { ease: "none" } });
        G.from(".l-relief path", { drawSVG: "50% 50%", ease: "none", stagger: .01, scrollTrigger: { trigger: ".valley", start: "top 85%", end: "top 5%", scrub: .6 } });
        vt.from(".riv", { drawSVG: 0, duration: .8 }, 0)
          .from(".trib", { drawSVG: 0, duration: .5, stagger: .1 }, .35)
          .from(".l-hydro text", { autoAlpha: 0, duration: .2 }, .8)
          .from(".ln", { drawSVG: 0, duration: .5, stagger: .07 }, 1.05)
          .from(".pit", { scale: 0, transformOrigin: "50% 50%", duration: .2, stagger: .01 }, 1.15)
          .from(".l-lines text", { autoAlpha: 0, duration: .2 }, 1.6)
          .from(".pl-line", { drawSVG: 0, duration: .7 }, 2.05)
          .from(".pl-fill", { autoAlpha: 0, duration: .5 }, 2.4)
          .from(".t-pl", { autoAlpha: 0, duration: .2 }, 2.6)
          .from(".blk", { autoAlpha: 0, scale: .4, transformOrigin: "50% 50%", duration: .35, stagger: .15 }, 3.05)
          .from(".l-blocks text", { autoAlpha: 0, duration: .2 }, 3.5)
          .from(".rd-c, .rd", { drawSVG: 0, duration: .7 }, 4.05)
          .set(".sup", { opacity: 1 }, 4.05)
          .to(".sup", { motionPath: { path: "#vRoad", align: "#vRoad", alignOrigin: [.5, .5] }, duration: .75 }, 4.05)
          .from(".camp", { autoAlpha: 0, y: -10, duration: .2 }, 4.6)
          .from(".l-road text", { autoAlpha: 0, duration: .2 }, 4.7)
          .to({}, { duration: .2 });
        scrubST = ST.create({ trigger: ".valley", start: "top top", end: "+=420%", pin: ".v-pin", scrub: .6, animation: vt,
          onUpdate: function (s) { setStep(Math.min(4, Math.floor(s.progress * 5.02))); } });
      }
      return function () { scrubST = null; };
    });
    /* заголовки секций: строки из маски */
    d.fonts.ready.then(function () {
      $$("[data-lines]").forEach(function (h) {
        
        var s = SplitText.create(h, { type: "lines", mask: "lines" });
        G.from(s.lines, { yPercent: 110, duration: 1, ease: "power4.out", stagger: .08, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
      });
      ST.refresh();
    });
  }

  /* ---------- параллакс рельефа hero по мыши ---------- */
  if (FINE && !REDUCED && heroMap) {
    var hx = 0, hy = 0, tx = 0, ty = 0, hid = 0, hero = $(".hero");
    var hl = function () { hx += (tx - hx) * .06; hy += (ty - hy) * .06; heroMap.style.translate = hx.toFixed(2) + "px " + hy.toFixed(2) + "px"; hid = Math.abs(tx - hx) + Math.abs(ty - hy) > .05 ? requestAnimationFrame(hl) : 0; };
    hero.addEventListener("pointermove", function (e) { tx = (e.clientX / innerWidth - .5) * -12; ty = (e.clientY / innerHeight - .5) * -10; if (!hid) hid = requestAnimationFrame(hl); });
  }

  /* ---------- курсор-компас: стрелка качается как настоящая и ищет север; над картой долины смотрит на россыпь ---------- */
  if (FINE && !REDUCED) {
    var cur = $(".cur"), svg = $(".cur-c", cur), needle = $(".cur-n", cur), ring = $(".cur-ring", cur), lab = $(".cur-l", cur), placer = $(".pl-line");
    root.classList.add("has-cur");
    var mx = -100, my = -100, vx = 0, lx = -100, ly = -100, ang = 0, av = 0, target = 0, id = 0, mode = "", lastT = 0;
    var loop = function (now) {
      var dt = Math.min(48, now - (lastT || now)) / 16.7; lastT = now;
      var diff = ((target - ang + 540) % 360) - 180;
      av += (diff * .045 - av * .12 + vx * .35) * dt; vx *= .6; ang += av * dt;   // затухающее качание стрелки
      lx += (mx - lx) * .16 * dt; ly += (my - ly) * .16 * dt;                     // подпись догоняет пружиной (21st Cursor)
      needle.setAttribute("transform", "rotate(" + ang.toFixed(1) + ")");
      lab.style.transform = "translate(" + (lx + 22).toFixed(1) + "px," + (ly + 16).toFixed(1) + "px) rotate(" + Math.max(-8, Math.min(8, (mx - lx) * .3)).toFixed(1) + "deg)";
      id = (Math.abs(diff) + Math.abs(av) + Math.abs(mx - lx) + Math.abs(my - ly) > .2) ? requestAnimationFrame(loop) : 0;
      if (!id) lastT = 0;
    };
    var wake = function () { if (!id) id = requestAnimationFrame(loop); };
    addEventListener("pointermove", function (e) {
      vx += (e.clientX - mx) * .05; mx = e.clientX; my = e.clientY;
      svg.style.transform = "translate(" + mx + "px," + my + "px)";
      var t = e.target, a = t.closest && t.closest("a,button,label,[data-cur]"), m = t.closest && t.closest(".vmap"), nm;
      cur.classList.toggle("on-night", !!(t.closest && t.closest('[data-theme="night"]')));
      if (m && placer) {
        var r = placer.getBoundingClientRect(), dx = r.left + r.width / 2 - mx, dy = r.top + r.height / 2 - my;
        target = Math.atan2(dx, -dy) * 180 / Math.PI; nm = "map";
        lab.textContent = Math.hypot(dx, dy) < 40 ? "Россыпь" : "К россыпи " + Math.round((target + 360) % 360) + "°";
      } else if (a) { target = 0; nm = "link"; lab.textContent = a.getAttribute("data-cur") || (a.matches("a[href^='tel:']") ? "Позвонить" : a.matches("label") ? "Выбрать" : "Открыть"); }
      else { target = 0; nm = ""; }
      if (nm !== mode) { mode = nm; cur.classList.toggle("is-link", nm === "link"); cur.classList.toggle("is-map", nm === "map"); ring.setAttribute("r", nm === "link" ? 19 : 15); }
      wake();
    }, { passive: true });
    d.addEventListener("pointerleave", function () { svg.style.transform = "translate(-100px,-100px)"; });
  }
})();
