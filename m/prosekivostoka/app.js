/* «Просеки Востока»: вход hero, курсор-вешка, фраза по словам, виды работ, сцена «просека», провода-разделители. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, G = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches, first = false;
  try { first = !sessionStorage.getItem("pv-seen"); sessionStorage.setItem("pv-seen", 1); } catch (e) {}
  var full = G && ST && window.SplitText && window.DrawSVGPlugin;
  if (full) G.registerPlugin(ST, SplitText, DrawSVGPlugin);

  /* перекат текста кнопок: оборачиваем текст, дубль рисует ::after */
  $$(".roll").forEach(function (r) { var s = d.createElement("span"); s.dataset.t = r.dataset.t; while (r.firstChild) s.appendChild(r.firstChild); r.appendChild(s); });
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", e.clientX - r.left + "px"); b.style.setProperty("--by", e.clientY - r.top + "px"); }); });
  $$(".spot").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); }); });

  /* курсор — мерная вешка; спит, пока мышь стоит */
  (function () {
    var cur = $(".cur"); if (!FINE || !cur) return; root.classList.add("has-cur");
    var tag = $(".cur-tag", cur), x = 0, y = 0, tx = 0, ty = 0, id = 0;
    function loop() { x += (tx - x) * .35; y += (ty - y) * .35; cur.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; tx = e.clientX; ty = e.clientY; if (!cur.classList.contains("on")) { x = tx; y = ty; cur.classList.add("on"); } if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest ? e.target : null; if (!t) return;
      var c = t.closest("[data-cur]"), l = t.closest("a,button,label,[role=tab]"), f = t.closest("input:not([type=range]):not([type=checkbox]),textarea,select");
      cur.classList.toggle("is-text", !!f); cur.classList.toggle("is-link", !!l && !f);
      cur.classList.toggle("is-wide", !!(c && c.hasAttribute("data-cur-wide")));
      cur.classList.toggle("is-tag", !!c); if (c) tag.textContent = c.dataset.cur;
    });
    addEventListener("pointerdown", function () { cur.classList.add("is-down"); }); addEventListener("pointerup", function () { cur.classList.remove("is-down"); });
    root.addEventListener("mouseleave", function () { cur.classList.remove("on"); });
  })();

  /* прогресс чтения */
  (function () {
    var bar = $(".progress i"), pole = $(".progress b"), last = -1, tick = false; if (!bar) return;
    function upd() { tick = false; var p = Math.round(scrollY / Math.max(1, root.scrollHeight - innerHeight) * 1000) / 1000; if (p === last) return; last = p; bar.style.transform = "scaleX(" + p + ")"; pole.style.left = p * 100 + "%"; }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  })();

  /* меню: текущий раздел и бегунок */
  (function () {
    var nav = $(".nav"), links = $$('.nav a[href^="#"]');
    function mark(a) { links.forEach(function (l) { l.classList.toggle("is-cur", l === a); }); if (a) { nav.style.setProperty("--rx", a.offsetLeft + 12 + "px"); nav.style.setProperty("--rw", a.offsetWidth - 24 + "px"); } else nav.style.setProperty("--rw", "0px"); }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) mark($('.nav a[href="#' + e.target.id + '"]')); }); }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) { var s = $(l.getAttribute("href")); if (s) io.observe(s); }); io.observe($("#top")); io.observe($("#slovo"));
  })();

  /* виды работ: список слева, перечень справа (наведение, клик, стрелки) */
  (function () {
    var list = $(".svc-list"), tabs = $$("[role=tab]", list), bar = $(".svc-bar");
    function pick(t, focus) {
      tabs.forEach(function (b) { var on = b === t, p = d.getElementById(b.getAttribute("aria-controls")); b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (p.hidden === on) { p.hidden = !on; p.classList.toggle("is-on", on); } });
      list.style.setProperty("--by", t.offsetTop + "px"); list.style.setProperty("--bh", t.offsetHeight + "px");
      if (focus) t.focus(); if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: t.offsetLeft - 20, behavior: "smooth" });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t); });
      if (FINE) t.addEventListener("pointerenter", function () { pick(t); });
      t.addEventListener("keydown", function (e) { var k = e.key, n = k === "ArrowDown" || k === "ArrowRight" ? i + 1 : k === "ArrowUp" || k === "ArrowLeft" ? i - 1 : k === "Home" ? 0 : k === "End" ? tabs.length - 1 : -9; if (n === -9) return; e.preventDefault(); pick(tabs[(n + tabs.length) % tabs.length], true); });
    });
    function place() { var t = $("[aria-selected=true]", list); list.style.setProperty("--by", t.offsetTop + "px"); list.style.setProperty("--bh", t.offsetHeight + "px"); }
    place(); addEventListener("resize", place); if (d.fonts && d.fonts.ready) d.fonts.ready.then(place);
  })();

  /* письмо-отзыв */
  (function () { var dlg = $(".dlg"), b = $(".rev-open"); if (!dlg || !dlg.showModal) return; b.addEventListener("click", function () { dlg.showModal(); }); dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); })();

  /* фраза по словам */
  var lights = $$("[data-light]").map(function (el) {
    var words = [];
    (function walk(n) { [].slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 1) return walk(c); if (c.nodeType !== 3) return; var f = d.createDocumentFragment(); c.nodeValue.split(/( +)/).forEach(function (w) { if (!w) return; if (/^ +$/.test(w)) return f.appendChild(d.createTextNode(" ")); var s = d.createElement("span"); s.className = "lw"; s.textContent = w; words.push(s); f.appendChild(s); }); n.replaceChild(f, c); }); })(el);
    var n = -1; return { el: el, set: function (p) { var k = Math.round(p * words.length); if (k === n) return; n = k; words.forEach(function (w, i) { w.classList.toggle("lit", i < k); }); } };
  });

  /* сцена: p = 0 лес сомкнут … 1 просека дошла до перевала */
  var sec = $("#proseka"), frame = $(".sc-frame"), steps = $$(".sc-steps button"), range = $(".sc-range input"), P = { v: 1 }, lastStep = -9, pinST = null;
  var NAMES = ["Лес сомкнут", "Механизированная расчистка", "Ручная расчистка", "Химическая расчистка и противопожарная обработка", "Работы у опор"];
  function setP(p) {
    p = Math.max(0, Math.min(1, p)); P.v = p;
    frame.style.setProperty("--yt", (100 - p * 63.8).toFixed(2) + "%"); frame.style.setProperty("--l1", (52.8 + 3.7 * p).toFixed(2) + "%"); frame.style.setProperty("--r1", (69.6 - 9.6 * p).toFixed(2) + "%");
    frame.style.setProperty("--fo", p > .004 && p < .996 ? 1 : 0);
    var s = p <= .004 ? -1 : Math.min(3, Math.ceil(p * 4) - 1); if (s === lastStep) return; lastStep = s;
    steps.forEach(function (b, i) { b.setAttribute("aria-pressed", i === s); }); range.setAttribute("aria-valuetext", NAMES[s + 1]);
  }
  function go(p) { if (G && !matchMedia("(prefers-reduced-motion: reduce)").matches) G.to(P, { v: p, duration: 1.1, ease: "power2.inOut", overwrite: true, onUpdate: function () { setP(P.v); range.value = Math.round(P.v * 100); } }); else { setP(p); range.value = Math.round(p * 100); } }
  steps.forEach(function (b, i) { b.addEventListener("click", function () {
    if (!pinST) return go((i + 1) / 4);
    var y = pinST.start + (pinST.end - pinST.start) * (.08 + .84 * ((i + 1) / 4 - .03)); K.lenis ? K.lenis.scrollTo(y) : scrollTo({ top: y, behavior: "smooth" });
  }); });
  range.addEventListener("input", function () { if (G) G.killTweensOf(P); setP(range.value / 100); });

  if (!full) { lights.forEach(function (l) { l.set(1); }); setP(1); range.value = 100; root.classList.add("no-anim"); return; }

  var heroDone = false, mm = G.matchMedia();
  mm.add({ any: "(min-width: 0px)", motion: "(prefers-reduced-motion: no-preference)", pin: "(min-width: 901px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)" }, function (ctx) {
    var c = ctx.conditions;
    if (!c.motion) { lights.forEach(function (l) { l.set(1); }); setP(1); range.value = 100; root.classList.add("no-anim"); return; }

    /* hero: фото → заголовок по строкам → лид → кнопки → провод → подвесы */
    var img = $(".hero-ph img"), h = $(".hero-h");
    if (!heroDone) {
      heroDone = true;
      var ready = d.fonts && d.fonts.ready ? Promise.race([d.fonts.ready, new Promise(function (r) { setTimeout(r, 1200); })]) : Promise.resolve();
      ready.then(function () {
        var a = new SplitText(h, { type: "lines", linesClass: "ln-i" }), b = new SplitText(h, { type: "lines", linesClass: "ln" });
        G.set(h, { autoAlpha: 1 });
        G.timeline({ delay: first ? .7 : .05, defaults: { ease: "power3.out" }, onComplete: function () { b.revert(); a.revert(); } })
          .fromTo(img, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 1.6 }, 0)
          .from(a.lines, { yPercent: 112, duration: 1, stagger: .1, ease: "power4.out" }, .2)
          .fromTo(".hero-lead", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .8 }, .85)
          .fromTo(".hero-act", { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .8 }, 1)
          .from(".wire path", { drawSVG: "0%", duration: 1.3, ease: "power2.inOut" }, 1)
          .fromTo(".hang li", { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .12, ease: "back.out(2)" }, 1.8);
      });
    } else G.set([img, h, ".hero-lead", ".hero-act", ".hang li"], { autoAlpha: 1 });
    /* тихая жизнь: провод покачивается, фото чуть следует за мышью и уходит при прокрутке */
    var sway = G.to(".wire path", { attr: { d: "M0 14 Q240 78 480 14 Q720 92 960 14 Q1200 80 1440 14" }, duration: 4.5, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 3.4, paused: true });
    ST.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: function (s) { sway.paused(!s.isActive); } });
    G.to(".hero-ph", { yPercent: 9, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    if (FINE) { var qx = G.quickTo(img, "x", { duration: .9, ease: "power3" }), qy = G.quickTo(img, "y", { duration: .9, ease: "power3" }), hero = $(".hero"), mv = function (e) { qx((e.clientX / innerWidth - .5) * -14); qy((e.clientY / innerHeight - .5) * -10); }; hero.addEventListener("pointermove", mv); }

    /* фразы */
    lights.forEach(function (l) { l.set(0); ST.create({ trigger: l.el, start: "top 84%", end: "bottom 48%", onUpdate: function (s) { l.set(s.progress); }, onRefresh: function (s) { l.set(s.progress); } }); });

    /* провода-разделители и провод галереи рисуются прокруткой */
    $$(".span").forEach(function (s) {
      G.from($$(".lines path", s), { drawSVG: "0%", ease: "none", stagger: .15, scrollTrigger: { trigger: s, start: "top 95%", end: "top 40%", scrub: .6 } });
      G.from($$(".masts path", s), { scaleY: 0, transformOrigin: "50% 100%", ease: "none", stagger: .1, scrollTrigger: { trigger: s, start: "top 98%", end: "top 70%", scrub: .6 } });
    });
    if (c.pin) G.from(".gal-wire path", { drawSVG: "0%", ease: "none", scrollTrigger: { trigger: ".gal-row", start: "top 85%", end: "top 35%", scrub: .6 } });

    /* сцена */
    setP(0); range.value = 0;
    if (c.pin) {
      sec.classList.add("is-pin");
      pinST = ST.create({ trigger: ".sc-pin", start: "top top", end: "+=320%", pin: true, scrub: .5,
        animation: G.timeline().to(P, { v: 1, duration: .84, ease: "none", onUpdate: function () { setP(P.v); } }, .08).to({}, { duration: .08 }) });
    } else ST.create({ trigger: ".sc-stage", start: "top 60%", once: true, onEnter: function () { G.to(P, { v: 1, duration: 3, ease: "power1.inOut", onUpdate: function () { setP(P.v); range.value = Math.round(P.v * 100); } }); } });

    return function () { sec.classList.remove("is-pin"); pinST = null; if (mv) hero.removeEventListener("pointermove", mv); G.killTweensOf(P); };
  });
  addEventListener("load", function () { ST.refresh(); });
  // kit определяет тему шапки один раз до раскладки: в WebKit она иногда остаётся тёмной на фото
  [0, 400, 1500].forEach(function (t) { setTimeout(function () { dispatchEvent(new Event("scroll")); }, t); });
})();
