/* АО «Биробиджаноблгаз»: поведение макета. Без GSAP страница остаётся собранной и рабочей. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqWide = matchMedia("(min-width: 901px)");
  var A11Y = root.classList.contains("a11y");
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var calm = function () { return mqR.matches || A11Y; };
  var G = window.gsap;
  try { sessionStorage.setItem("bg-seen", "1"); } catch (e) {}
  if (G && window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
  if (G && window.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin);
  if (G && window.MotionPathPlugin) G.registerPlugin(MotionPathPlugin);

  /* ---------- версия для слабовидящих ---------- */
  (function () {
    var KEY = "bg-a11y", ap = $("#a11y");
    function read() { try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch (e) { return {}; } }
    function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    if (A11Y) {
      ap.hidden = false;
      ["fs", "scheme", "ls", "img"].forEach(function (k) { var cur = root.dataset[k]; $$('input[name="' + k + '"]', ap).forEach(function (i) { i.checked = i.value === cur; }); });
      root.style.setProperty("--fs", root.dataset.fs || 1);
    }
    ap.addEventListener("change", function (e) {
      var i = e.target, st = read(); st.on = true; st[i.name] = i.value; save(st);
      root.dataset[i.name] = i.value; if (i.name === "fs") root.style.setProperty("--fs", i.value);
    });
    // shortcut: включение/выключение перезагружает страницу — сцены собираются в статичный вид без пересборки на лету
    $$("[data-a11y-on]").forEach(function (b) { b.addEventListener("click", function () {
      if (A11Y) { ap.scrollIntoView(); $("input:checked", ap).focus(); return; }
      save({ on: true, fs: "1.2", scheme: "bw", ls: "0", img: "on" }); scrollTo(0, 0); location.reload();
    }); });
    $("[data-a11y-off]").addEventListener("click", function () { var st = read(); st.on = false; save(st); location.reload(); });
  })();

  /* ---------- курсор: ручка конфорки ---------- */
  (function () {
    if (!FINE || mqR.matches || A11Y) return;
    root.classList.add("has-cur");
    var c = $(".cur"), knob = $(".cur-knob", c), notch = $(".cur-notch", c), tag = $(".cur-tag", c);
    var x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, ang = 0, tang = 0, id = 0, px = x, py = y;
    function loop() {
      x += (tx - x) * .22; y += (ty - y) * .22; ang += (tang - ang) * .12;
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      notch.style.transform = "rotate(" + ang.toFixed(1) + "deg)";
      id = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tang - ang) > .2 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY; c.style.opacity = 1;
      var dx = tx - px, dy = ty - py; if (dx * dx + dy * dy > 16) { var a = Math.atan2(dy, dx) * 180 / Math.PI + 90, da = ((a - tang) % 360 + 540) % 360 - 180; tang += da; px = tx; py = ty; }
      if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("a,button,summary,[role=tab],[role=radio],.win-g,.pt,label");
      c.classList.toggle("is-act", !!t);
      tag.textContent = t ? (t.getAttribute("data-cur") || "") : "";
      c.classList.toggle("is-img", !t && !!e.target.closest(".about-ph,.gns-ph,.step-ph"));
    });
    addEventListener("pointerdown", function () { c.classList.add("is-down"); });
    addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("pointerleave", function () { c.style.opacity = 0; }); d.addEventListener("pointerenter", function () { c.style.opacity = 1; });
  })();

  /* ---------- кнопки: заливка из точки входа, текст перекатывается ---------- */
  $$(".btn-t").forEach(function (s) { var r = d.createElement("span"); r.className = "roll"; r.textContent = s.textContent; s.textContent = ""; s.appendChild(r); });
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--ox", (e.clientX - r.left) + "px"); b.style.setProperty("--oy", (e.clientY - r.top) + "px"); }); });

  /* ---------- плитки действий: свет за курсором и «разгорание» пламени ---------- */
  $$(".act").forEach(function (a) {
    a.addEventListener("pointermove", function (e) { var r = a.getBoundingClientRect(); a.style.setProperty("--x", (e.clientX - r.left) + "px"); a.style.setProperty("--y", (e.clientY - r.top) + "px"); });
    var on = function () { if (window.FLAME) FLAME.ignite(+a.dataset.ign || .6); }, off = function () { if (window.FLAME) FLAME.ignite(0); };
    a.addEventListener("pointerenter", on); a.addEventListener("pointerleave", off); a.addEventListener("focus", on); a.addEventListener("blur", off);
  });

  /* ---------- преролл: щелчок ручки, искра, вспыхивает синее пламя и перетекает в первый экран (~2,1 с) ---------- */
  var INTRO = null;
  (function () {
    if (!root.classList.contains("intro")) return;
    try { sessionStorage.setItem("bg-intro", "1"); } catch (e) {}
    if (!G) { root.classList.remove("intro"); if (window.FLAME) FLAME.fade(1); return; }
    var fl = $(".flame").getBoundingClientRect(), cx = fl.left + fl.width / 2, by = fl.top + fl.height * .81; // центр горелки в кадре шейдера
    var o = d.createElement("div"); o.className = "intro"; o.setAttribute("role", "presentation");
    var sp = ""; for (var i = 0; i < 12; i++) sp += '<i class="in-sp"></i>';
    o.innerHTML = '<div class="in-bg"></div>' +
      '<div class="in-knob" style="left:' + cx + 'px;top:' + by + 'px"><i></i></div>' +
      '<svg class="in-ring" style="left:' + cx + 'px;top:' + by + 'px" viewBox="-110 -24 220 48" aria-hidden="true"><ellipse rx="96" ry="16"/></svg>' +
      '<div class="in-sparks" style="left:' + cx + 'px;top:' + by + 'px">' + sp + "</div>" +
      '<img class="in-flame" src="img/flame.webp" alt="" style="left:' + fl.left + "px;top:" + fl.top + "px;width:" + fl.width + "px;height:" + fl.height + 'px">' +
      '<p class="in-name">Биробиджаноблгаз</p>' +
      '<button type="button" class="in-skip">Пропустить</button>';
    d.body.appendChild(o);
    var done = false;
    function end() {
      if (done) return; done = true; d.removeEventListener("keydown", esc);
      if (window.FLAME) FLAME.fade(1);
      if (INTRO) INTRO.play();
      G.to(o, { opacity: 0, duration: .3, onComplete: function () { o.remove(); root.classList.remove("intro"); } });
    }
    function esc(e) { if (e.key === "Escape") end(); }
    d.addEventListener("keydown", esc); $(".in-skip", o).addEventListener("click", end);
    var t = G.timeline({ onComplete: function () { if (!done) { done = true; d.removeEventListener("keydown", esc); o.remove(); root.classList.remove("intro"); } } });
    t.from(".in-knob", { scale: .6, opacity: 0, duration: .35, ease: "power3.out" }, 0)
      .to(".in-knob i", { rotation: 90, duration: .25, ease: "back.in(3)" }, .3)                      // щелчок ручки
      .to(".in-knob", { scale: .86, duration: .06, yoyo: true, repeat: 1 }, .55)
      .fromTo(".in-sp", { x: 0, y: 0, opacity: 1 }, { x: function (i) { return Math.cos(i / 12 * 6.283) * (40 + (i % 3) * 22); }, y: function (i) { return Math.sin(i / 12 * 6.283) * (14 + (i % 3) * 8) - 30 - (i % 4) * 10; }, opacity: 0, duration: .5, ease: "power2.out" }, .6) // искры
      .to(".in-knob", { scaleX: 3.2, scaleY: .55, opacity: 0, duration: .35, ease: "power2.in" }, .62) // ручка растекается в венец
      .fromTo(".in-ring ellipse", { strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: .4, ease: "power2.out" }, .66)
      .fromTo(".in-ring", { opacity: 0 }, { opacity: 1, duration: .15 }, .66)
      .fromTo(".in-flame", { scaleY: 0, scaleX: .5, opacity: 0 }, { scaleY: 1, scaleX: 1, opacity: 1, duration: .6, ease: "expo.out" }, .82) // вспышка
      .from(".in-name", { y: 12, opacity: 0, duration: .5, ease: "power3.out" }, .9)
      .call(function () { if (window.FLAME) FLAME.fade(1); if (INTRO) INTRO.play(); }, null, 1.25) // живое пламя и вход первого экрана
      .to(".in-bg", { opacity: 0, duration: .7, ease: "power2.inOut" }, 1.25)
      .set(o, { pointerEvents: "none" }, 1.3)
      .to(".in-ring,.in-name,.in-skip", { opacity: 0, duration: .4 }, 1.4)
      .to(".in-flame", { opacity: 0, duration: .5 }, 1.6);
  })();

  /* ---------- первый экран: видео, вход, тихая жизнь ---------- */
  (function () {
    var v = $(".hero-vid");
    function vid() {
      if (calm() || (KIT.still)) { v.pause(); v.classList.remove("on"); return; }
      if (v.preload !== "auto") { v.preload = "auto"; v.load(); }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    }
    v.addEventListener("playing", function () { v.classList.add("on"); });
    KIT.onView ? KIT.onView($(".hero"), function (vis) { if (vis) vid(); else v.pause(); }) : vid();
    d.addEventListener("kit:still", vid); if (mqR.addEventListener) mqR.addEventListener("change", vid);

    if (!G || calm()) return;
    var tl = G.timeline({ defaults: { ease: "expo.out" }, paused: root.classList.contains("intro") });
    if (tl.paused()) INTRO = tl;
    tl.from(".hero-bg", { scale: 1.08, opacity: 0, duration: 1.6, ease: "power2.out" }, 0)
      .from(".hero-k", { y: 16, opacity: 0, duration: .8 }, .5)
      .from(".hero-h .ln>span", { yPercent: 110, duration: 1.2, stagger: .12 }, .6)
      .from(".hero-lead", { y: 18, opacity: 0, duration: .9 }, 1.2)
      .from(".acts li", { y: 34, opacity: 0, duration: 1, stagger: .09 }, 1.4)
      .from(".hdr-in>*", { y: -16, opacity: 0, duration: .8, stagger: .08 }, 1.1);
    if (FINE) {
      var bg = $(".hero-bg"), qx = G.quickTo(bg, "x", { duration: 1.4, ease: "power3" }), qy = G.quickTo(bg, "y", { duration: 1.4, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -14); qy((e.clientY / innerHeight - .5) * -10); });
    }
    if (window.ScrollTrigger) G.to(".hero-in", { yPercent: -6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  })();

  /* ---------- прогресс чтения и меню с бегунком ---------- */
  (function () {
    var bar = $(".prog i"), tick = false;
    function upd() { tick = false; var h = root.scrollHeight - innerHeight; bar.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
    var nav = $(".nav"), run = $(".nav-run"), links = $$("a", nav), cur = null;
    function place(a) { if (!a || !mqWide.matches) { run.style.setProperty("--w", "0px"); return; } run.style.setProperty("--x", a.offsetLeft + "px"); run.style.setProperty("--w", a.offsetWidth + "px"); }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cur = links.filter(function (a) { return a.hash === "#" + e.target.id; })[0]; links.forEach(function (a) { a.toggleAttribute("aria-current", a === cur); }); place(cur); } }); }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = $(a.hash); if (s) io.observe(s); a.addEventListener("pointerenter", function () { place(a); }); });
    nav.addEventListener("pointerleave", function () { place(cur); });
  })();

  /* ---------- вкладки действий абонента ---------- */
  (function () {
    var list = $(".tabs"), tabs = $$("[role=tab]", list), run = $(".tabs-run");
    function place(t) { run.style.setProperty("--x", t.offsetLeft + "px"); run.style.setProperty("--w", t.offsetWidth + "px"); }
    function sel(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
      place(t); if (focus) t.focus();
      var p = $("#" + t.getAttribute("aria-controls"));
      if (G && !calm()) G.from(p.children, { y: 20, opacity: 0, duration: .6, stagger: .08, ease: "power3.out", clearProps: "all" });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { sel(t); });
      t.addEventListener("keydown", function (e) { var k = e.key, n = k === "ArrowRight" ? 1 : k === "ArrowLeft" ? -1 : 0; if (k === "Home") n = -i; if (k === "End") n = tabs.length - 1 - i; if (!n && k !== "Home") return; e.preventDefault(); sel(tabs[(i + n + tabs.length) % tabs.length], true); });
    });
    // ссылки «Показания / Договор / Оплата» из первого экрана открывают нужную вкладку
    var map = { "#readings": "t-read", "#contract": "t-con", "#pay": "t-pay", "#residents": null };
    $$('a[href="#readings"],a[href="#contract"],a[href="#pay"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault(); sel($("#" + map[a.hash]));
        var s = $("#residents"); if (KIT.lenis) KIT.lenis.scrollTo(s, { offset: -70 }); else s.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
      });
    });
    requestAnimationFrame(function () { place(tabs[0]); }); addEventListener("resize", function () { place($("[aria-selected=true]", list)); });
    d.fonts && d.fonts.ready.then(function () { place($("[aria-selected=true]", list)); });
    // поле показаний — только цифры
    $$(".dial-row input").forEach(function (i) { i.addEventListener("input", function () { i.value = i.value.replace(/\D/g, "").slice(0, 6); }); });
  })();

  /* ---------- сигнатурная сцена: от ёмкости до конфорки ---------- */
  (function () {
    var svg = $(".house"), wins = $(".h-wins", svg), NS = "http://www.w3.org/2000/svg";
    var cols = [290, 386, 482, 578, 674, 770, 866, 962, 1058], rows = [172, 254, 336, 418, 512], kitchen = { 482: 1, 770: 1, 1058: 1 };
    var warm = [[0, 1], [1, 6], [2, 3], [3, 8], [4, 0], [1, 1], [3, 4], [0, 7], [2, 5]];
    var kit = [];
    rows.forEach(function (y, ri) { cols.forEach(function (x, ci) {
      var g = d.createElementNS(NS, "g"), r = d.createElementNS(NS, "rect");
      r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", 52); r.setAttribute("height", 58); r.setAttribute("rx", 3); r.setAttribute("class", "win");
      if (warm.some(function (w) { return w[0] === ri && w[1] === ci; })) r.classList.add("warm");
      g.appendChild(r);
      if (kitchen[x]) {
        g.setAttribute("class", "win-g"); g.setAttribute("data-cur", "Что здесь");
        var u = d.createElementNS(NS, "use"); u.setAttribute("href", "#fl"); u.setAttribute("x", x + 16); u.setAttribute("y", y + 22); u.setAttribute("width", 20); u.setAttribute("height", 28); u.setAttribute("class", "win-fl"); g.appendChild(u);
        if (ri === rows.length - 1) { g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", "Кухня: что обслуживает газовая служба"); }
        kit.push({ g: g, r: r, row: ri });
      }
      wins.appendChild(g);
    }); });

    // подсказка по клику на окно кухни
    var tip = $(".win-tip"), stage = $(".stage");
    function openTip(g) {
      var a = g.getBoundingClientRect(), s = stage.getBoundingClientRect();
      var x = Math.min(Math.max(a.left - s.left - 120, 8), s.width - Math.min(300, s.width * .86) - 8);
      tip.style.setProperty("--tx", x + "px"); tip.style.setProperty("--ty", (a.bottom - s.top + 10) + "px");
      tip.hidden = false; kit.forEach(function (k) { k.g.classList.toggle("lit", true); }); $(".wt-x", tip).focus({ preventScroll: true }); tip._from = g;
    }
    kit.forEach(function (k) {
      k.g.addEventListener("click", function () { openTip(k.g); });
      k.g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openTip(k.g); } });
    });
    function closeTip() { tip.hidden = true; if (tip._from && tip._from.getAttribute("tabindex")) tip._from.focus({ preventScroll: true }); }
    $(".wt-x", tip).addEventListener("click", closeTip);
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !tip.hidden) closeTip(); });

    var steps = $$(".step"), btns = $$(".step-nav button"), curStep = -1;
    function show(i) {
      if (i === curStep) return; curStep = i;
      steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); });
      btns.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
    }
    show(0);
    var LBL = [0, .3, .6, .86];

    if (!G || !window.DrawSVGPlugin || calm()) {
      // статичная собранная схема: всё горит, шаги переключаются кнопками
      kit.forEach(function (k) { k.g.classList.add("lit"); });
      btns.forEach(function (b, i) { b.addEventListener("click", function () { show(i); }); });
      return;
    }
    var dot = $$(".gas-dot,.gas-core", svg);
    var tl = G.timeline({ paused: true, defaults: { ease: "none" } });
    tl.set(".pipe-a,.pipe-r", { drawSVG: "0%" }, 0)
      .fromTo(".gru-tank", { fill: "#2B3542" }, { fill: "#2F4A70", duration: .1 }, 0)
      .to(".pipe-a", { drawSVG: "22%", duration: .22 }, .04)
      .to(dot, { motionPath: { path: "#gas-path", align: "#gas-path", alignOrigin: [.5, .5], start: 0, end: .3 }, duration: .26 }, 0)
      .to(".pipe-a", { drawSVG: "100%", duration: .26 }, .28)
      .to(".pipe-r", { drawSVG: "100%", duration: .16, stagger: .04 }, .4)
      .to(dot, { motionPath: { path: "#gas-path", align: "#gas-path", alignOrigin: [.5, .5], start: .3, end: 1 }, duration: .32 }, .26);
    tl.to(".win.warm", { fill: "#4A3A20", duration: .1 }, .86).to({}, { duration: .04 }, .96);
    // кухни загораются снизу вверх по стоякам (время таймлайна ≈ его прогресс, длина 1)
    var order = kit.slice().sort(function (a, b) { return b.row - a.row; });
    tl.eventCallback("onUpdate", function () { var t = tl.time(); order.forEach(function (k, i) { k.g.classList.toggle("lit", t >= .56 + i * .014); }); });
    function stepOf(p) { return p < LBL[1] ? 0 : p < LBL[2] ? 1 : p < LBL[3] ? 2 : 3; }

    var mm = G.matchMedia(), st = null;
    mm.add("(min-width: 901px)", function () {
      st = ScrollTrigger.create({ trigger: ".scene", start: "top top", end: "+=260%", pin: ".scene-pin", scrub: .6, animation: tl,
        onUpdate: function (s) { show(stepOf(s.progress)); } });
      return function () { st = null; };
    });
    mm.add("(max-width: 900px)", function () {
      tl.progress(LBL[1] - .02); show(0);
      KIT.onView && KIT.onView($(".scene"), function (v) { if (v && curStep === 0 && tl.progress() < .3) G.to(tl, { progress: LBL[1] - .02, duration: 1.2, ease: "power2.out" }); });
    });
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () {
        var target = i === 3 ? 1 : LBL[i + 1] - .02;
        if (st) { var y = st.start + (st.end - st.start) * (LBL[i] + .02); if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: "smooth" }); }
        else { show(i); G.to(tl, { progress: target, duration: 1.4, ease: "power2.inOut" }); }
      });
    });
  })();

  /* ---------- снег в сцене (атмосфера, ≤ 50 снежинок) ---------- */
  (function () {
    var cv = $(".snow"); if (!cv || A11Y) return; var cx = cv.getContext("2d"), N = 50, f = [], W = 0, H = 0;
    function size() { var r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width); H = cv.height = Math.round(r.height); }
    size(); addEventListener("resize", size);
    for (var i = 0; i < N; i++) f.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .012 + Math.random() * .03, w: Math.random() * 6 });
    var draw = function (t, dt) {
      cx.clearRect(0, 0, W, H); cx.fillStyle = "rgba(230,238,248,.75)";
      f.forEach(function (p) { p.y += p.s * dt / 1000 * 2; if (p.y > 1) { p.y = -.02; p.x = Math.random(); } var x = (p.x + Math.sin(t / 2000 + p.w) * .006) * W; cx.beginPath(); cx.arc(x, p.y * H, p.r, 0, 6.283); cx.fill(); });
    };
    KIT.raf ? KIT.raf(cv, draw, 30) : draw(0, 0);
  })();

  /* ---------- правила 2026: проверьте себя ---------- */
  (function () {
    var bs = $$(".chk"), v = $(".verdict");
    function sel(b, focus) {
      bs.forEach(function (x) { var on = x === b; x.setAttribute("aria-checked", on); x.tabIndex = on ? 0 : -1; });
      [["fine", ".v-fine"], ["out", ".v-out"], ["fix", ".v-fix"]].forEach(function (p) { $(p[1], v).textContent = b.dataset[p[0]]; });
      v.style.setProperty("--lvl", b.dataset.lvl);
      if (G && !calm()) G.from($$(".v-row b", v), { y: 14, opacity: 0, duration: .5, stagger: .06, ease: "power3.out" });
      if (focus) b.focus();
    }
    bs.forEach(function (b, i) {
      b.tabIndex = i ? -1 : 0;
      b.addEventListener("click", function () { sel(b); });
      b.addEventListener("keydown", function (e) { var n = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0; if (!n) return; e.preventDefault(); sel(bs[(i + n + bs.length) % bs.length], true); });
    });
  })();

  /* ---------- карта пунктов ЕАО ---------- */
  (function () {
    var P = { birobidzhan: [534.3, 248.8, 1, "Биробиджан"], obluchye: [127.5, 169.4, 0, "Облучье"], leninskoe: [468.3, 529, 0, "Ленинское"], amurzet: [135.4, 610.1, 0, "Амурзет"],
      smidovich: [732.1, 310, 1, "Смидович"], volochaevka: [902.2, 320.2, 1, "Волочаевка-2"], nikolaevka: [944.3, 324.7, 1, "Николаевка"], priamursky: [971.9, 332.9, 1, "Приамурский"] };
    // подписи, которые иначе налезают друг на друга на востоке области
    var OFF = { birobidzhan: [16, -14, "start"], obluchye: [14, -12, "start"], leninskoe: [14, -10, "start"], amurzet: [14, -14, "start"], smidovich: [0, 34, "middle"], volochaevka: [-16, -14, "end"], nikolaevka: [0, -30, "middle"], priamursky: [8, 48, "end"] };
    var NS = "http://www.w3.org/2000/svg", gp = $(".map-pts"), gl = $(".map-lines"), list = $$(".plist>li"), pts = {};
    Object.keys(P).forEach(function (k) {
      var p = P[k], g = d.createElementNS(NS, "g"); g.setAttribute("class", "pt" + (p[2] ? "" : " ring") + (p[0] > 800 ? " east" : "")); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", p[3]); g.setAttribute("data-cur", p[3]);
      g.innerHTML = '<circle class="h" cx="' + p[0] + '" cy="' + p[1] + '" r="24"/><circle class="c" cx="' + p[0] + '" cy="' + p[1] + '" r="9"/><text x="' + (p[0] + OFF[k][0]) + '" y="' + (p[1] + OFF[k][1]) + '" text-anchor="' + OFF[k][2] + '">' + p[3] + "</text>";
      gp.appendChild(g); pts[k] = g;
      if (k !== "birobidzhan") { var l = d.createElementNS(NS, "path"); l.setAttribute("class", "map-line"); l.setAttribute("d", "M534.3 248.8L" + p[0] + " " + p[1]); gl.appendChild(l); }
      g.addEventListener("click", function () { sel(k, true); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel(k, true); } });
    });
    function sel(k, fromMap) {
      list.forEach(function (li) { var on = li.dataset.k === k; li.classList.toggle("on", on); $(".pl-b", li).setAttribute("aria-expanded", on); });
      Object.keys(pts).forEach(function (x) { pts[x].classList.toggle("on", x === k); });
      if (fromMap && !mqWide.matches) { var li = list.filter(function (l) { return l.dataset.k === k; })[0]; li && li.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" }); }
    }
    list.forEach(function (li) {
      $(".pl-b", li).addEventListener("click", function () { sel(li.dataset.k); });
      var mb = $(".pl-map", li);
      if (mb) mb.addEventListener("click", function () {
        var box = $(".pl-frame", li); if (box.firstChild) return;
        var lat = li.dataset.lat, lon = li.dataset.lon, f = d.createElement("iframe");
        f.title = "Яндекс Карты: " + $(".pl-b b", li).textContent; f.loading = "lazy";
        f.src = "https://yandex.ru/map-widget/v1/?ll=" + lon + "," + lat + "&z=15&pt=" + lon + "," + lat + ",pm2rdm";
        box.appendChild(f); mb.textContent = "Карта открыта";
      });
    });
    sel("birobidzhan");
    if (G && window.DrawSVGPlugin && !calm()) {
      G.from(".map-line", { drawSVG: "0%", duration: 1.4, stagger: .1, ease: "power2.inOut", scrollTrigger: { trigger: ".map", start: "top 75%" } });
      G.from(".pt", { scale: 0, transformOrigin: "50% 50%", duration: .6, stagger: .08, ease: "back.out(2)", scrollTrigger: { trigger: ".map", start: "top 75%" } });
    }
  })();

  /* ---------- история: горизонтальная лента лет ---------- */
  (function () {
    if (!G || !window.ScrollTrigger || calm()) return;
    var mm = G.matchMedia();
    mm.add("(min-width: 901px)", function () {
      var tr = $(".years-track"), dist = function () { return Math.max(0, tr.scrollWidth - innerWidth); };
      G.to(tr, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: ".years", start: "center 55%", end: function () { return "+=" + dist(); }, pin: true, scrub: .6, invalidateOnRefresh: true } });
    });
    G.to(".about-ph img", { yPercent: 8, scale: 1.08, ease: "none", scrollTrigger: { trigger: ".about-ph", start: "top bottom", end: "bottom top", scrub: true } });
    G.to(".gns-ph img", { yPercent: -6, scale: 1.06, ease: "none", scrollTrigger: { trigger: ".gns-ph", start: "top bottom", end: "bottom top", scrub: true } });
  })();

  /* ---------- вакансии: фильтр ---------- */
  (function () {
    var bs = $$(".chips button"), items = $$(".jl li");
    bs.forEach(function (b) { b.addEventListener("click", function () {
      bs.forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      items.forEach(function (li) { li.hidden = !(b.dataset.f === "all" || li.dataset.g === b.dataset.f); });
      if (G && !calm()) G.from(items.filter(function (li) { return !li.hidden; }), { y: 12, opacity: 0, duration: .4, stagger: .04 });
    }); });
  })();

  if (window.ScrollTrigger) addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
