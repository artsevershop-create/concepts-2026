/* Сургутэнергосбыт — концепция. Механика: вход hero, курсор-диск счётчика, кнопки, путь клиента (счётный механизм),
   выбор года цен, список документов с превью, часы работы. Механики шагов, сегментов и hover-списка перенесены
   из компонентов 21st.dev (Steps, Segmented Control, Super Hover List) в vanilla. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, G = window.gsap;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqReduce = matchMedia("(prefers-reduced-motion: reduce)"), mqFine = matchMedia("(hover:hover) and (pointer:fine)");
  var still = function () { return mqReduce.matches || K.still; };
  if (G) { G.registerPlugin.apply(G, [window.ScrollTrigger, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean)); }

  /* ---------- шторка + вход hero ---------- */
  var curtain = $(".curtain"), firstVisit = !root.classList.contains("seen");
  try { sessionStorage.setItem("ses-seen", 1); } catch (e) {}
  function heroIn() {
    if (!G || still()) return;
    var h = $(".hero__h"), lines;
    if (window.SplitText) { lines = new SplitText(h, { type: "lines", linesClass: "ln" }); lines.lines.forEach(function (l) { l.innerHTML = "<span>" + l.innerHTML + "</span>"; }); }
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__media", { autoAlpha: 0, duration: 1.4, ease: "power2.out" }, 0)
      .from(".hero__poster, .hero__video", { scale: 1.14, duration: 3.2, ease: "expo.out" }, 0)
      .from(".hero__panel", { clipPath: "inset(100% 0 0 0 round 22px)", duration: 1.2, ease: "expo.inOut" }, .7)
      .from(".hero__plate", { y: 20, autoAlpha: 0, duration: .9 }, .2)
            .from(".hero__eyebrow", { y: 14, autoAlpha: 0, duration: .8 }, .3);
    if (lines) tl.from($$(".ln>span", h), { yPercent: 110, duration: 1.1, stagger: .09 }, .35);
    tl.from(".hero__lead", { y: 18, autoAlpha: 0, duration: .9 }, .9)
      .from(".hero__cta>*", { y: 18, autoAlpha: 0, duration: .8, stagger: .08 }, 1.1)
      .from(".quick__a", { x: 26, autoAlpha: 0, duration: .8, stagger: .07 }, 1.0)
      .from(".hero__trust li", { y: 16, autoAlpha: 0, duration: .8, stagger: .08 }, 1.35);
  }
  if (curtain && firstVisit && G && !still()) {
    G.to(curtain, { yPercent: -100, duration: .55, ease: "expo.inOut", delay: .75, onComplete: function () { curtain.remove(); } });
    G.delayedCall(.85, heroIn);
  } else { if (curtain) curtain.remove(); heroIn(); }

  /* тихая жизнь: параллакс фото по мыши и прокрутке */
  var photo = $(".hero__media"), panel = $(".hero");
  if (G && photo) {
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      G.to(photo, { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      if (!mqFine.matches) return;
      var mimg = $$(".hero__poster,.hero__video"), qx = G.quickTo(mimg, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(mimg, "y", { duration: 1.2, ease: "power3" });
      function mv(e) { var r = panel.getBoundingClientRect(); qx((e.clientX - r.left) / r.width * -16 + 8); qy((e.clientY - r.top) / r.height * -12 + 6); }
      panel.addEventListener("pointermove", mv);
      return function () { panel.removeEventListener("pointermove", mv); };
    });
    /* раскрытие фото и сертификата */
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      $$(".card__img, .cert").forEach(function (el) {
        G.from(el, { clipPath: "inset(18% 10% 18% 10% round 18px)", scale: .96, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%" } });
      });
      G.from(".ticker", { autoAlpha: 0, duration: 1, delay: 2 });
    });
  }

  /* ---------- прогресс чтения ---------- */
  var bar = $(".progress i"), pt = false;
  function prog() { pt = false; var m = root.scrollHeight - innerHeight; bar.style.setProperty("--p", m > 0 ? (scrollY / m).toFixed(4) : 0); }
  addEventListener("scroll", function () { if (!pt) { pt = true; requestAnimationFrame(prog); } }, { passive: true }); prog();

  /* ---------- курсор: диск счётчика крутится от пройденного пути ---------- */
  var cur = $(".cur");
  if (cur && mqFine.matches) {
    root.classList.add("has-cur");
    var disk = $(".cur__disk", cur), dot = $(".cur__dot", cur), lbl = $(".cur__lbl", cur), svg = $("svg", disk);
    var mx = -100, my = -100, x = -100, y = -100, rot = 0, raf = 0, lx = 0, ly = 0;
    function loop() {
      x += (mx - x) * .2; y += (my - y) * .2;
      rot += Math.hypot(mx - lx, my - ly) * .9; lx = mx; ly = my;
      disk.style.transform = lbl.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      lbl.style.transform += " translate(-50%,-50%)";
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      if (!still()) svg.style.setProperty("--rot", (rot % 360).toFixed(1) + "deg");
      raf = Math.abs(mx - x) + Math.abs(my - y) > .2 ? requestAnimationFrame(loop) : 0; /* засыпает в покое */
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY; cur.classList.add("live");
      var t = e.target, a = t.closest && t.closest("a,button,[data-cur],label,select"), ph = t.closest && t.closest("[data-cur-shape=photo]");
      var txt = t.closest && t.closest("input,textarea");
      cur.classList.toggle("is-link", !!a && !txt);
      lbl.textContent = a ? (a.getAttribute("data-cur") || "Открыть") : "";
      cur.classList.toggle("is-photo", !a && !!ph);
      cur.classList.toggle("is-text", !!txt);
      cur.classList.toggle("on-dark", !!(t.closest && t.closest("[data-theme=night]")));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { mx = my = -100; });
  }

  /* ---------- кнопки: заливка из точки входа ---------- */
  $$(".btn").forEach(function (b) {
    function at(e) { var r = b.getBoundingClientRect(); b.style.setProperty("--fx", (e.clientX - r.left) + "px"); b.style.setProperty("--fy", (e.clientY - r.top) + "px"); }
    b.addEventListener("pointerenter", at); b.addEventListener("pointerleave", at);
  });

  /* ---------- меню: бегунок на текущем разделе ---------- */
  var nav = $(".hdr__nav"), mark = $(".hdr__mark"), links = $$('.hdr__nav a[href^="#"]');
  function moveMark(a) {
    links.forEach(function (l) { l.classList.toggle("is-cur", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
    if (!a) { mark.style.opacity = 0; return; }
    mark.style.opacity = 1; mark.style.width = a.offsetWidth + "px"; mark.style.transform = "translateX(" + a.offsetLeft + "px)";
  }
  var secs = links.map(function (l) { return d.querySelector(l.hash); }).filter(Boolean);
  function spy() { var y = innerHeight * .4, cur = null; secs.forEach(function (s, i) { if (s.getBoundingClientRect().top < y) cur = links[i]; }); moveMark(cur); }
  var st = false; addEventListener("scroll", function () { if (!st) { st = true; requestAnimationFrame(function () { st = false; spy(); }); } }, { passive: true });
  addEventListener("resize", spy); spy();

  /* ---------- карточки: подсветка и наклон за курсором ---------- */
  if (mqFine.matches) $$(".card,[data-tilt]").forEach(function (c) {
    var tilt = c.hasAttribute("data-tilt") ? 8 : 4;
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty("--x", px * 100 + "%"); c.style.setProperty("--y", py * 100 + "%");
      if (!still()) { c.style.setProperty("--ry", ((px - .5) * tilt).toFixed(2) + "deg"); c.style.setProperty("--rx", ((.5 - py) * tilt).toFixed(2) + "deg"); }
    });
    c.addEventListener("pointerleave", function () { c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); });
  });

  /* ---------- путь клиента: шаги (механика Steps из 21st: статус из current, бегунок, aria-current) ---------- */
  var tabs = $$(".steps [role=tab]"), panes = $$(".pane"), thumb = $(".steps__thumb"), strip = $(".reg__strip"), no = $(".reg__no b");
  var wave = $(".reg__wave"), rdot = $(".reg__dot"), N = tabs.length, step = 0, pinST = null, dotTw = null, waveTw = null;
  function placeThumb() { var t = tabs[step]; thumb.style.width = t.offsetWidth + "px"; thumb.style.transform = "translateX(" + (t.offsetLeft - 5) + "px)"; thumb.style.left = "5px"; }
  function setStep(i, opts) {
    i = Math.max(0, Math.min(N - 1, i)); opts = opts || {};
    if (i !== step || opts.force) {
      step = i;
      tabs.forEach(function (t, k) { var on = k === i; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; t.classList.toggle("done", k < i); });
      panes.forEach(function (p, k) { var on = k === i; p.hidden = !on; p.classList.toggle("is-in", on && !still()); });
      no.textContent = i + 1; placeThumb();
    }
    if (!opts.scrub) roll(i / (N - 1), true);
  }
  function roll(p, ease) { /* p 0..1: барабан, импульс и точка */
    var k = p * (N - 1);
    if (G && ease && !still()) G.to(strip, { "--k": k, duration: .8, ease: "expo.out", overwrite: true });
    else strip.style.setProperty("--k", k);
    if (waveTw) { if (ease && G && !still()) G.to(waveTw, { progress: p, duration: .8, ease: "expo.out", overwrite: true }); else waveTw.progress(p); }
    if (dotTw) { if (ease && G && !still()) G.to(dotTw, { progress: p, duration: .8, ease: "expo.out", overwrite: true }); else dotTw.progress(p); }
  }
  function buildPathTweens() {
    if (!G || !window.DrawSVGPlugin || !window.MotionPathPlugin) return;
    var p = waveTw ? waveTw.progress() : step / (N - 1);
    if (waveTw) waveTw.kill(); if (dotTw) dotTw.kill();
    G.set(rdot, { x: 0, y: 0 });
    waveTw = G.fromTo(wave, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", paused: true });
    dotTw = G.to(rdot, { motionPath: { path: wave, align: wave, alignOrigin: [.5, .5] }, ease: "none", paused: true });
    waveTw.progress(p); dotTw.progress(p);
  }
  function goStep(i) {
    if (pinST) { var y = pinST.start + (pinST.end - pinST.start) * (i / (N - 1)) + 2; if (K.lenis) K.lenis.scrollTo(y, { duration: 1 }); else scrollTo({ top: y, behavior: still() ? "auto" : "smooth" }); }
    setStep(i);
  }
  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { goStep(k); });
    t.addEventListener("keydown", function (e) {
      var to = { ArrowRight: step + 1, ArrowDown: step + 1, ArrowLeft: step - 1, ArrowUp: step - 1, Home: 0, End: N - 1 }[e.key];
      if (to === undefined) return; e.preventDefault(); to = (to + N) % N; goStep(to); tabs[to].focus();
    });
  });
  buildPathTweens(); setStep(0, { force: true });
  addEventListener("resize", function () { placeThumb(); buildPathTweens(); });
  if (G && window.ScrollTrigger) {
    G.matchMedia().add("(min-width: 821px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)", function () {
      var bgImg = $(".path__bg img");
      var bgTw = bgImg && G.fromTo(bgImg, { scale: 1.25, opacity: .22 }, { scale: 1, opacity: .45, ease: "none", scrollTrigger: { trigger: ".path", start: "top 80%", end: "top top", scrub: true } });
      pinST = ScrollTrigger.create({
        trigger: ".path", start: "top top", end: "+=" + (N - 1) * 70 + "%", pin: ".path__pin", scrub: .6, anticipatePin: 1,
        onUpdate: function (s) { var p = s.progress; roll(p, false); var i = Math.round(p * (N - 1)); if (i !== step) setStep(i, { scrub: true }); }
      });
      return function () { pinST = null; if (bgTw) bgTw.scrollTrigger.kill(); setStep(step, { force: true }); };
    });
  }

  /* ---------- цены: выбор года (механика Segmented Control из 21st: radiogroup, бегущая плашка, стрелки) ---------- */
  var NR = "Нерегулируемая цена", RG = "Регулируемая цена";
  var YEARS = { 2026: [[NR, "прогноз по месяцам"], [NR, "факт"], [RG, "факт"]] };
  [2025, 2024, 2023, 2022].forEach(function (y) { YEARS[y] = [[RG, "факт"], [NR, "факт"], [NR, "прогноз"]]; });
  for (var yy = 2011; yy <= 2021; yy++) YEARS[yy] = [[NR, "прогноз"], [NR, "факт"]];
  var yBox = $(".years"), pill = $(".years__pill"), yBtns = [], yCur = 2026;
  var yNum = $(".ycard__y"), yNote = $(".ycard__note"), yTypes = $(".ycard__types"), months = $(".months"), mGrid = $(".months__grid");
  var MN = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  MN.forEach(function (m, i) { var li = d.createElement("li"); li.textContent = m; if (i < 11) { li.className = "on"; li.title = "Прогноз опубликован"; } mGrid.appendChild(li); });
  Object.keys(YEARS).sort().reverse().forEach(function (y) {
    var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.textContent = y; b.dataset.y = y; b.setAttribute("data-cur", y);
    b.addEventListener("click", function () { pickYear(+y); });
    b.addEventListener("keydown", function (e) {
      var i = yBtns.indexOf(b), to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: yBtns.length - 1 }[e.key];
      if (to === undefined) return; e.preventDefault(); to = (to + yBtns.length) % yBtns.length; pickYear(+yBtns[to].dataset.y); yBtns[to].focus();
    });
    yBox.appendChild(b); yBtns.push(b);
  });
  function placePill() { var b = yBtns.filter(function (x) { return +x.dataset.y === yCur; })[0]; if (!b) return; pill.style.width = b.offsetWidth + "px"; pill.style.transform = "translateX(" + (b.offsetLeft - 5) + "px)"; pill.style.left = "5px"; }
  function pickYear(y) {
    yCur = y;
    yBtns.forEach(function (b) { var on = +b.dataset.y === y; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; if (on) { var l = b.offsetLeft - yBox.clientWidth / 2 + b.offsetWidth / 2; yBox.scrollTo({ left: l, behavior: still() ? "auto" : "smooth" }); } });
    placePill();
    yNum.textContent = y;
    yNote.textContent = y === 2026 ? "Прогноз нерегулируемой цены опубликован с января по ноябрь." : "Документы за год, опубликованные на сайте компании.";
    yTypes.textContent = "";
    YEARS[y].forEach(function (t) { var li = d.createElement("li"); li.innerHTML = "<b></b> · "; li.firstChild.textContent = t[0]; li.appendChild(d.createTextNode(t[1])); yTypes.appendChild(li); });
    months.hidden = y !== 2026;
    if (G && !still()) {
      G.fromTo(yNum, { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .6, ease: "expo.out" });
      G.from(yTypes.children, { y: 10, autoAlpha: 0, duration: .5, stagger: .05, ease: "expo.out" });
      if (y === 2026) G.from(mGrid.children, { scaleY: .2, autoAlpha: 0, duration: .6, stagger: .03, ease: "expo.out" });
    }
  }
  pickYear(2026); addEventListener("resize", placePill);
  if (d.fonts) d.fonts.ready.then(function () { placePill(); placeThumb(); spy(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });

  /* ---------- документы: строка под указателем (механика Super Hover List из 21st: hit-test по кадрам даже при прокрутке) ---------- */
  var dl = $(".dlist"), rows = $$(".dlist__rows a"), peek = $(".dlist__peek"), pk = $(".dlist__k");
  if (dl && mqFine.matches) {
    var px = -1, py = -1, inside = false, hraf = 0, act = null, qx = 0, qy = 0;
    function frame() {
      hraf = 0; if (!inside) return;
      var hit = null; rows.forEach(function (r) { var b = r.getBoundingClientRect(); if (py >= b.top && py < b.bottom) hit = r; });
      if (hit !== act) { if (act) act.classList.remove("is-act"); act = hit; if (act) { act.classList.add("is-act"); pk.textContent = act.dataset.k; } }
      dl.classList.toggle("peeking", !!act);
      var b = dl.getBoundingClientRect(), tx = Math.min(px - b.left + 24, b.width - 310), ty = py - b.top + 18;
      qx += (tx - qx) * (still() ? 1 : .2); qy += (ty - qy) * (still() ? 1 : .2);
      peek.style.setProperty("--px", qx.toFixed(1) + "px"); peek.style.setProperty("--py", qy.toFixed(1) + "px");
      if (Math.abs(tx - qx) + Math.abs(ty - qy) > .3) hraf = requestAnimationFrame(frame);
    }
    function kick() { if (!hraf) hraf = requestAnimationFrame(frame); }
    dl.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; inside = true; kick(); });
    dl.addEventListener("pointerleave", function () { inside = false; if (act) act.classList.remove("is-act"); act = null; dl.classList.remove("peeking"); });
    addEventListener("scroll", function () { if (inside) kick(); }, { passive: true });
  }

  /* ---------- часы работы офиса: по времени Сургута (UTC+5) ---------- */
  var hrs = $("[data-hours]");
  if (hrs) {
    var now = new Date(Date.now() + 5 * 3600e3), wd = now.getUTCDay(), m = now.getUTCHours() * 60 + now.getUTCMinutes();
    var work = wd >= 1 && wd <= 5 && m >= 510 && m < 1068, lunch = m >= 762 && m < 840;
    var s = $(".hours__now span", hrs);
    s.textContent = (work && !lunch ? "Сейчас открыто · " : work ? "Сейчас обед · " : "Сейчас закрыто · ") + s.textContent;
    hrs.classList.toggle("open", work && !lunch);
  }

  /* ---------- демо-форма: состояние «отправляем…» перед итогом kit ---------- */
  $$("form[data-demo-form]").forEach(function (f) {
    var ready = false;
    f.addEventListener("submit", function (e) {
      if (ready || still()) return;
      e.preventDefault(); e.stopImmediatePropagation();
      var b = $(".btn", f), t = $(".btn__t", b), old = t.textContent; b.classList.add("is-busy"); t.textContent = "Отправляем…";
      setTimeout(function () { b.classList.remove("is-busy"); t.textContent = old; ready = true; f.requestSubmit(); ready = false; }, 700);
    }, true);
  });
  /* ---------- видео-визуализация в hero: грузим после входа, спит вне экрана ---------- */
  var vid = $(".hero__video");
  if (vid) {
    var conn = navigator.connection || {}, vOK = function () { return !still() && !conn.saveData && innerWidth >= 600; }, vOn = true;
    function vStart() { if (!vOK()) return; if (!vid.src) { vid.src = vid.dataset.src; vid.addEventListener("playing", function () { vid.classList.add("on"); }, { once: true }); } var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    function vSync() { if (vOn && !d.hidden && vOK()) vStart(); else vid.pause(); }
    setTimeout(function () { new IntersectionObserver(function (e) { vOn = e[0].isIntersecting; vSync(); }).observe($(".hero")); }, firstVisit ? 2600 : 1200);
    d.addEventListener("visibilitychange", vSync); d.addEventListener("kit:still", vSync); mqReduce.addEventListener("change", vSync);
    $$(".kit-bar button").forEach(function (b) { b.addEventListener("click", function () { setTimeout(vSync, 0); }); });
  }

  /* ---------- 24 часа: схема почасового плана (без данных — форма, а не цифры) ---------- */
  var h24 = $(".hours24");
  if (h24) {
    var NS = "http://www.w3.org/2000/svg", pts = [];
    for (var hI = 0; hI < 24; hI++) {
      var v = .35 + .3 * Math.sin((hI - 6) / 24 * Math.PI * 2) + .2 * Math.sin((hI - 9) / 12 * Math.PI * 2) + .15, hh = Math.max(6, Math.min(56, v * 52));
      var rc = d.createElementNS(NS, "rect"); rc.setAttribute("x", hI * 10 + 1); rc.setAttribute("width", 7); rc.setAttribute("y", 58 - hh); rc.setAttribute("height", hh); rc.setAttribute("rx", 1.5);
      if (hh > 44) rc.setAttribute("class", "pk"); h24.appendChild(rc); pts.push((hI * 10 + 4.5) + "," + (58 - hh - 4));
    }
    var pl = d.createElementNS(NS, "path"); pl.setAttribute("d", "M" + pts.join("L")); h24.appendChild(pl);
    if (G && !still()) {
      var tl24 = G.timeline({ paused: true });
      tl24.from($$("rect", h24), { scaleY: 0, duration: .9, stagger: .035, ease: "expo.out" });
      if (window.DrawSVGPlugin) tl24.from(pl, { drawSVG: "0%", duration: 1.4, ease: "power2.inOut" }, .3);
      ScrollTrigger.create({ trigger: h24, start: "top 90%", once: true, onEnter: function () { tl24.play(); } });
    }
  }
})();
