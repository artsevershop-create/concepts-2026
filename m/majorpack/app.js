/* majorpack — «Микрон». Механика поверх kit.js: курсор-торец трубы, кнопки, вход hero, сцена «Под увеличением», подбор покрытия, карта, лупа. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)");
  var G = window.gsap, ST = window.ScrollTrigger;
  function reduced() { return mqR.matches; }
  if (G) G.registerPlugin.apply(G, [ST, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));
  root.classList.add("go");

  /* ---------- текст кнопок перекатывается по буквам (механика 21st «Text Roll», center-stagger) ---------- */
  $$(".roll").forEach(function (r) {
    var t = r.textContent, n = t.length, sr = d.createElement("span");
    sr.className = "sr"; sr.textContent = t; r.parentNode.insertBefore(sr, r); r.setAttribute("aria-hidden", "true"); r.textContent = "";
    t.split("").forEach(function (c, i) {
      var s = d.createElement("span"), b = d.createElement("span"); s.className = "ch"; b.className = "ch2";
      s.style.setProperty("--i", Math.round(Math.abs(i - (n - 1) / 2)));
      s.textContent = b.textContent = c === " " ? " " : c; s.appendChild(b); r.appendChild(s);
    });
  });
  /* заливка выезжает из точки входа мыши */
  $$(".btn").forEach(function (b) {
    function at(e, on) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); b.style.setProperty("--d", on ? Math.hypot(r.width, r.height) * 2.1 + "px" : "0px"); }
    b.addEventListener("pointerenter", function (e) { at(e, true); });
    b.addEventListener("pointerleave", function (e) { at(e, false); });
  });

  /* ---------- курсор: торец трубы, сплющивается по направлению движения ---------- */
  (function cursor() {
    var c = $(".cur"); if (!c) return;
    var ring = $(".cur-ring", c), tag = $(".cur-tag", c), on = false, id = 0, x = -99, y = -99, tx = -99, ty = -99, lx = 0, ly = 0;
    function loop() {
      x += (tx - x) * .22; y += (ty - y) * .22;
      var vx = x - lx, vy = y - ly, sp = Math.min(Math.hypot(vx, vy), 40); lx = x; ly = y;
      var ang = Math.atan2(vy, vx) * 57.3, sq = 1 - sp / 90;
      c.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      ring.style.transform = "rotate(" + ang.toFixed(1) + "deg) scale(1," + sq.toFixed(3) + ")";
      id = Math.abs(tx - x) + Math.abs(ty - y) > .2 || sp > .2 ? requestAnimationFrame(loop) : 0;
    }
    function setup() {
      on = mqF.matches && !reduced(); root.classList.toggle("has-cur", on);
    }
    setup(); mqF.addEventListener("change", setup); mqR.addEventListener("change", setup);
    addEventListener("pointermove", function (e) {
      if (!on || e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest ? e.target : null; if (!t) return;
      var act = t.closest("a,button,[data-cur],label,select"), lens = t.closest("[data-lens]");
      var lbl = act && act.getAttribute("data-cur");
      c.classList.toggle("is-act", !!act && !lens); c.classList.toggle("is-lens", !!lens);
      tag.textContent = lens ? (lens.getAttribute("data-cur") || "Ближе") : (lbl || (act && act.tagName === "A" ? "Открыть" : ""));
      if (!lbl && !lens && act && act.tagName !== "A") c.classList.remove("is-act");
      var light = t.closest(".sheet,.probs,.req,.marq"); c.classList.toggle("on-light", !!light && !t.closest(".pr,.geo-m"));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.style.transform = "translate(-99px,-99px)"; });
  })();

  /* ---------- меню: бегунок под текущим разделом, прогресс и «Далее: …» ---------- */
  (function nav() {
    var links = $$(".nav a[href^='#']").filter(function (a) { return a.hash.length > 1 && !a.classList.contains("nav-tel"); }), run = $(".runner");
    var map = {}; links.forEach(function (a) { map[a.hash.slice(1)] = a; });
    var secs = $$("main > section"), prog = $(".progress"), bar = $(".progress i"), nx = $(".progress .nx b");
    function move(a) {
      links.forEach(function (l) { l.classList.toggle("cur", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
      if (!run) return; if (!a) { run.style.opacity = 0; return; }
      run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)";
    }
    var tick = false, hideT = 0;
    function upd() {
      tick = false; var y = scrollY, h = root.scrollHeight - innerHeight, mid = innerHeight * .4, cur = null, sec = null;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, y / h)).toFixed(4) + ")";
      secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) sec = s; });
      if (sec) { var k = sec.id === "problems" ? "micro" : sec.id === "numbers" ? "plant" : sec.id === "geo" ? "contacts" : sec.id; cur = map[k] || null;
        var n = sec.getAttribute("data-next"); if (n) nx.textContent = n; prog.classList.toggle("on", !!n && sec.id !== "micro" && y > innerHeight * .5); clearTimeout(hideT); hideT = setTimeout(function () { prog.classList.remove("on"); }, 1400); }
      move(cur);
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd); upd();
  })();

  /* ---------- HERO: вход ≤ 3,5 с, затем тихая жизнь ---------- */
  (function hero() {
    var ph = $(".hero-ph img"), cur = $(".curtain");
    if (!G || reduced()) { if (cur) cur.style.visibility = "hidden"; return; }
    var first = !root.classList.contains("seen"); try { sessionStorage.setItem("mjp-seen", 1); } catch (e) {}
    var H3 = root.classList.contains("h3-on"), vid = $(".h3-vid");
    // видео-фон (визуализация из их фото) — только в режиме 3D на компьютере
    if (H3 && vid && vid.dataset.src) { vid.src = vid.dataset.src; vid.addEventListener("canplay", function () { vid.classList.add("on"); }, { once: true }); var pl = vid.play(); if (pl) pl.catch(function () {}); d.addEventListener("kit:still", function () { if (window.KIT && KIT.still) vid.pause(); else vid.play(); }); }
    var lines = $$(".h-hero .ln"), split = !H3 && window.SplitText ?new SplitText(lines, { type: "lines", mask: "lines", linesClass: "hl" }) : null;
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    if (first && cur) {
      tl.to($("i", cur), { scaleX: 1, duration: .55, ease: "power2.inOut" })
        .to(cur, { clipPath: "circle(0% at 70% 52%)", duration: .5, ease: "power3.in" }, "+=.05")
        .set(cur, { visibility: "hidden" });
      G.set(cur, { clipPath: "circle(150% at 70% 52%)" });
    } else if (cur) cur.style.visibility = "hidden";
    tl.fromTo(".hero-ph", { clipPath: "circle(6% at 70% 52%)" }, { clipPath: "circle(120% at 70% 52%)", duration: 1.5, ease: "power3.inOut" }, first ? "-=.35" : 0)
      .fromTo(ph, { scale: 1.35 }, { scale: 1.08, duration: 2.2, ease: "power3.out" }, "<")
      .from(".kick span", { y: 16, opacity: 0, stagger: .08, duration: .7 }, "-=1.2")
      .from(H3 ? [] : split ? split.lines : lines, { yPercent: 110, duration: 1.1, stagger: .12 }, "-=1.0")
      .from(".hero-lead", { y: 24, opacity: 0, duration: .8 }, "-=.7")
      .from(".hero-cta > *", { y: 20, opacity: 0, stagger: .1, duration: .7 }, "-=.55")
      .from(".hero-spec > div", { x: 30, opacity: 0, stagger: .1, duration: .7 }, "-=.6")
      .from(".hero-down", { opacity: 0, duration: .6 }, "-=.3");
    // тихая жизнь: медленный дрейф и параллакс по мыши 10 px
    G.to(".hero-ph", { scale: 1.03, duration: 14, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 3 });
    if (mqF.matches) {
      var qx = G.quickTo(ph, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(ph, "y", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -20); qy((e.clientY / innerHeight - .5) * -14); });
    }
    if (ST && !H3) G.to(".hero-in", { yPercent: -18, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  })();

  /* ---------- заголовки секций по строкам из маски ---------- */
  if (G && ST && window.SplitText && !reduced()) {
    $$(".h2[data-split]").forEach(function (h) {
      h.removeAttribute("data-split");
      var s = new SplitText(h, { type: "lines", mask: "lines" });
      G.from(s.lines, { yPercent: 105, duration: 1.1, ease: "expo.out", stagger: .1, scrollTrigger: { trigger: h, start: "top 86%", once: true } });
    });
  }

  /* ---------- СЦЕНА «Под увеличением» ---------- */
  (function micro() {
    var sec = $("#micro"), svg = $(".mx"); if (!sec || !svg) return;
    var caps = $$(".mx-caps li"), btns = $$(".mx-b"), step = -1, tl = null, st = null;
    var L = [0, 1.2, 2.4, 3.6, 4.8], TOTAL = 5.2;
    // подписи размеров на тёмной плашке, чтобы не сливались со слоями
    function plates() { $$(".mx-dims text").forEach(function (t) { var g = t.parentNode.tagName === "g" && t.parentNode.classList.contains("mx-dt") ? t.parentNode : null; if (!g) { g = d.createElementNS("http://www.w3.org/2000/svg", "g"); g.setAttribute("class", t.getAttribute("class")); t.removeAttribute("class"); t.parentNode.insertBefore(g, t); g.appendChild(t); g.insertBefore(d.createElementNS("http://www.w3.org/2000/svg", "rect"), t); } var b = t.getBBox(), r = g.querySelector("rect"); r.setAttribute("x", b.x - 6); r.setAttribute("y", b.y - 3); r.setAttribute("width", b.width + 12); r.setAttribute("height", b.height + 6); r.setAttribute("rx", 4); }); }
    var NS = "http://www.w3.org/2000/svg", gP = $(".mx-parts"), gR = $(".mx-rust");
    function show(s) {
      if (s === step) return; step = s;
      caps.forEach(function (c, i) { c.classList.toggle("on", i === s); });
      btns.forEach(function (b, i) { b.setAttribute("aria-pressed", i === s ? "true" : "false"); });
      gR.style.opacity = s === 1 ? 1 : 0; if (s !== 1) clearRust();
    }
    function build() {
      if (!G) return null;
      var t = G.timeline({ paused: true, defaults: { ease: "power2.inOut" } });
      G.set(".mx-zn,.mx-pol", { scaleY: 0 }); G.set(".mx-notch", { opacity: 0 }); G.set(".mx-seal", { scaleY: 0 }); G.set(".mx-sec", { opacity: 0 }); G.set(".mx-ring", { opacity: 1, scale: 1, transformOrigin: "805px 272px" });
      if (window.DrawSVGPlugin) G.set(".mx-d", { drawSVG: "0%" }); G.set(".mx-dt", { opacity: 0 });
      t.to(".mx-ring", { scale: 9, opacity: 0, duration: .6 }, L[0] + .4)
        .to(".mx-sec", { opacity: 1, duration: .35 }, L[0] + .65)
        .to(".mx-d1", { drawSVG: "100%", duration: .4 }, L[0] + .8).to(".mx-dt1", { opacity: 1, duration: .3 }, "<.2")
        .to(".mx-zn", { scaleY: 1, duration: .6, ease: "power3.out" }, L[1] + .4)
        .to(".mx-d2", { drawSVG: "100%", duration: .4 }, L[1] + .6).to(".mx-dt2", { opacity: 1, duration: .3 }, "<.2")
        .to(".mx-pol", { scaleY: 1, duration: .6, ease: "power3.out" }, L[2] + .4)
        .to(".mx-d3", { drawSVG: "100%", duration: .4 }, L[2] + .6).to(".mx-dt3", { opacity: 1, duration: .3 }, "<.2")
        .to(".mx-notch", { opacity: 1, duration: .3 }, L[3] + .4)
        .to(".mx-seal", { scaleY: 1, duration: .7, ease: "power2.out" }, L[3] + .7)
        .fromTo(".mx-glow", { opacity: 0 }, { opacity: 1, duration: .5, yoyo: true, repeat: 1 }, L[3] + .7)
        .set({}, {}, TOTAL);
      if (window.MotionPathPlugin) t.fromTo(".mx-aspo", { motionPath: { path: "#flow", align: "#flow", alignOrigin: [.5, .5], start: 0, end: .02 } }, { motionPath: { path: "#flow", align: "#flow", alignOrigin: [.5, .5], start: .02, end: 1 }, ease: "none", duration: TOTAL - .6 }, .6);
      t.eventCallback("onUpdate", function () { var tt = t.time(), s = 0; for (var i = 1; i < L.length; i++) if (tt >= L[i] - .5) s = i; show(s); });
      return t;
    }
    function go(i) {
      if (!tl) return;
      if (st) { var y = st.start + (st.end - st.start) * Math.min(1, (L[i] + .9) / TOTAL); if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: reduced() ? "auto" : "smooth" }); }
      else if (reduced()) { tl.time(Math.min(TOTAL, L[i] + 1)); show(i); }
      else tl.tweenTo(Math.min(TOTAL, L[i] + 1), { duration: .9, ease: "power2.inOut" });
    }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { go(i); }); });
    $(".mx-ctl").addEventListener("keydown", function (e) {
      var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k) return;
      e.preventDefault(); var n = Math.max(0, Math.min(4, step + k)); btns[n].focus(); go(n);
    });
    function setup() {
      if (st) { st.kill(); st = null; } if (tl) { tl.kill(); } G && G.set(".micro-pin", { clearProps: "all" });
      var mob = !matchMedia("(min-width:901px)").matches; svg.setAttribute("viewBox", mob ? "580 30 620 610" : "0 0 1200 640");
      plates(); tl = build(); step = -1; show(0); if (!tl) return;
      if (ST && !reduced() && matchMedia("(min-width:901px)").matches) {
        st = ST.create({ trigger: sec, start: "top top", end: "+=" + Math.round(innerHeight * 4.2), pin: ".micro-pin", scrub: .6, animation: tl, invalidateOnRefresh: true });
      } else tl.time(L[2] + 1); // телефон и reduced: собранная статичная версия, шаги кнопками
      if (!st) show(3);
    }
    setup(); if (d.fonts) d.fonts.ready.then(plates);
    var mqW = matchMedia("(min-width:901px)"); mqW.addEventListener("change", function () { setup(); ST && ST.refresh(); }); mqR.addEventListener("change", function () { setup(); ST && ST.refresh(); });

    // частицы среды: голая сталь — очаги коррозии, Fe/Zn — гасит, полимер — отскок, повреждение — уходят в шов и запечатываются
    var lbls = ["CO₂", "H₂S", "O₂", "H₂O"], P = [];
    for (var i = 0; i < 14; i++) {
      var g = d.createElementNS(NS, "g"), c = d.createElementNS(NS, "circle"), tx = d.createElementNS(NS, "text");
      c.setAttribute("r", 11); c.setAttribute("fill", "#2a2624"); c.setAttribute("stroke", "#9FB0B8"); c.setAttribute("stroke-width", 1.5);
      tx.setAttribute("class", "mx-pt"); tx.setAttribute("text-anchor", "middle"); tx.setAttribute("y", 3); tx.textContent = lbls[i % 4];
      g.appendChild(c); g.appendChild(tx); gP.appendChild(g);
      P.push({ g: g, x: Math.random() * 1200, y: 40 + Math.random() * 200, vx: .6 + Math.random() * .8, vy: .5 + Math.random() * .7, f: 0 });
    }
    var pits = 0;
    function clearRust() { while (gR.firstChild) gR.removeChild(gR.firstChild); pits = 0; }
    function pit(x, y) {
      if (pits > 22) return; pits++;
      var e = d.createElementNS(NS, "ellipse"); e.setAttribute("cx", x); e.setAttribute("cy", y + 4); e.setAttribute("rx", 7 + Math.random() * 9); e.setAttribute("ry", 3 + Math.random() * 4); e.setAttribute("fill", "#8a3f1c"); e.setAttribute("opacity", .85); gR.appendChild(e);
    }
    function respawn(p) { p.x = -20 - Math.random() * 200; p.y = 30 + Math.random() * 180; p.vy = .5 + Math.random() * .7; p.f = 0; }
    window.KIT && KIT.raf(svg, function (t, dt) {
      var k = dt / 33, s = step;
      P.forEach(function (p) {
        p.x += p.vx * 2.2 * k; p.y += p.vy * 2 * k;
        var surf = s >= 3 ? 302 : s === 2 ? 394 : 430;
        if (s === 4 && p.x > 772 && p.x < 828 && p.y > 290) { if (p.y > 360) respawn(p); }
        else if (p.y >= surf - 11) {
          if (s >= 3) { p.vy = -Math.abs(p.vy); p.y = surf - 12; }
          else if (s === 1) { pit(p.x, surf); respawn(p); }
          else respawn(p);
        }
        if (p.vy < 0 && p.y < 60) p.vy = Math.abs(p.vy);
        if (p.x > 1230) respawn(p);
        p.g.setAttribute("transform", "translate(" + p.x.toFixed(1) + "," + p.y.toFixed(1) + ")");
      });
    }, 30);
  })();

  /* ---------- ПОДБОР ПОКРЫТИЯ (механика 21st «Filter Grid»: живые счётчики, перестройка сетки) ---------- */
  (function pick() {
    var chips = $$(".chip[data-t]"), cards = $$(".pr"), out = $(".pick-n"), sel = [];
    var NAMES = { cor: "Коррозия", aspo: "АСПО", abr: "Истирание", wash: "Промыв" };
    function upd() {
      var main = sel.filter(function (t) { return t !== "wash"; }), wash = sel.indexOf("wash") > -1, hits = [];
      cards.forEach(function (c) {
        var tags = c.getAttribute("data-tags").split(" "), isS = tags[0] === "wash", ok;
        if (!sel.length) ok = null;
        else if (isS) ok = wash;
        else ok = main.length ? main.every(function (t) { return tags.indexOf(t) > -1; }) : false;
        c.classList.toggle("hit", ok === true); c.classList.toggle("off", ok === false);
        c.style.order = ok === true ? 0 : ok === false ? 2 : 1;
        $$(".pr-t span", c).forEach(function (s) { s.classList.toggle("m", sel.some(function (t) { return NAMES[t] === s.textContent; })); });
        if (ok) hits.push(c.getAttribute("data-name"));
      });
      out.textContent = !sel.length ? "Показаны все 6 продуктов" : hits.length ? "Подходит: " + hits.join(" + ") + (wash && main.length && hits.length > 1 ? " — комплексная защита" : "") : "Нет одного покрытия на всё сразу — уточните у технолога";
    }
    function flip(fn) {
      if (!G || reduced()) return fn();
      var r0 = cards.map(function (c) { return c.getBoundingClientRect(); }); fn();
      cards.forEach(function (c, i) { var r = c.getBoundingClientRect(), dx = r0[i].left - r.left, dy = r0[i].top - r.top; if (dx || dy) G.fromTo(c, { x: dx, y: dy }, { x: 0, y: 0, duration: .7, ease: "expo.out", clearProps: "x,y" }); });
    }
    chips.forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-t"), on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", on); sel = on ? sel.concat(t) : sel.filter(function (x) { return x !== t; }); flip(upd);
      });
    });
    $("[data-reset]").addEventListener("click", function () { sel = []; chips.forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); flip(upd); });
    $$("[data-order]").forEach(function (a) {
      a.addEventListener("click", function () {
        var s = $("#reqP"), v = a.getAttribute("data-order"); s.value = v;
        var tx = $("#reqT"); if (sel.length && !tx.value) tx.value = "Осложнения: " + sel.map(function (t) { return NAMES[t]; }).join(", ");
        var f = $("#request"); f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash");
      });
    });
  })();

  /* ---------- карточки: свет за курсором ---------- */
  $$(".pc").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }); });

  /* ---------- скролл-эффекты ---------- */
  if (G && ST && !reduced()) {
    G.fromTo(".nums-ph img", { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".nums-ph", start: "top bottom", end: "bottom top", scrub: true } });
    $$(".pg img").forEach(function (im) { G.fromTo(im, { yPercent: 6, scale: 1.12 }, { yPercent: -6, scale: 1.12, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
    G.fromTo(".tl-line", { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: ".tl", start: "top 75%", end: "bottom 60%", scrub: true } });
    // бегущая строка: скорость от прокрутки
    var mt = $(".marq-t"), mx = 0, v = 1, w = 0;
    function mw() { w = mt.scrollWidth / 2; } mw(); addEventListener("resize", mw);
    ST.create({ trigger: ".marq", start: "top bottom", end: "bottom top", onUpdate: function (s) { v = 1 + Math.min(6, Math.abs(s.getVelocity()) / 300); } });
    var vis = false; KIT.onView($(".marq"), function (on) { vis = on; });
    G.ticker.add(function () { if (!vis || (window.KIT && KIT.still)) return; mx -= v * .9; v += (1 - v) * .05; if (-mx >= w) mx += w; mt.style.transform = "translate3d(" + mx.toFixed(1) + "px,0,0)"; });
  }

  /* ---------- лупа на фото лаборатории (механика 21st «MagnifierLens») ---------- */
  $$(".lab-ph").forEach(function (f) {
    var lens = $(".lens", f), img = $("img", f), Z = 2.4;
    if (!lens) return;
    function mv(e) {
      if (e.pointerType !== "mouse") return;
      var r = f.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, s = lens.offsetWidth / 2;
      lens.style.backgroundImage = "url(" + (img.currentSrc || img.src) + ")";
      lens.style.backgroundSize = r.width * Z + "px " + r.height * Z + "px";
      lens.style.backgroundPosition = (s - x * Z) + "px " + (s - y * Z) + "px";
      lens.style.left = x - s + "px"; lens.style.top = y - s + "px"; lens.style.transformOrigin = "50% 50%";
      f.classList.add("on");
    }
    f.addEventListener("pointermove", mv); f.addEventListener("pointerleave", function () { f.classList.remove("on"); });
  });

  /* ---------- карта: градусная сетка, три адреса, синхронный список ---------- */
  (function map() {
    var svg = $(".map"); if (!svg) return;
    var NS = "http://www.w3.org/2000/svg";
    // координаты из geo.json (Москва — с их сайта, Каменск-Уральский и Сургут — OSM Nominatim)
    var P = { msk: { lat: 55.758914, lon: 37.653414, n: "Москва", ex: true, q: "Москва, Яковоапостольский переулок, 5" }, kam: { lat: 56.4359235, lon: 61.8464421, n: "Каменск‑Уральский", ex: true, q: "Каменск-Уральский, улица Лермонтова, 40" }, sur: { lat: 61.2774048, lon: 73.3864259, n: "Сургут", ex: false, q: "Сургут, улица Домостроителей, 6с1" } };
    function X(lon) { return 40 + (lon - 30) * 11.2; } function Y(lat) { return 40 + (66 - lat) * 21.1; }
    function el(t, a, p) { var e = d.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
    for (var lo = 30; lo <= 80; lo += 5) { el("line", { x1: X(lo), y1: 20, x2: X(lo), y2: 400, class: "g" }); if (lo % 10 === 0) el("text", { x: X(lo) + 4, y: 410, class: "gl" }).textContent = lo + "° в. д."; }
    for (var la = 50; la <= 66; la += 2) { el("line", { x1: 20, y1: Y(la), x2: 620, y2: Y(la), class: "g" }); if (la % 4 === 2) el("text", { x: 24, y: Y(la) - 5, class: "gl" }).textContent = la + "° с. ш."; }
    var rt = el("path", { class: "rt", d: "M" + X(P.msk.lon) + " " + Y(P.msk.lat) + "Q" + (X(P.msk.lon) + X(P.kam.lon)) / 2 + " " + (Y(P.kam.lat) - 70) + " " + X(P.kam.lon) + " " + Y(P.kam.lat) + "Q" + (X(P.kam.lon) + 20) + " " + (Y(P.sur.lat) + 20) + " " + X(P.sur.lon) + " " + Y(P.sur.lat) });
    var pts = {}, cur = "sur";
    Object.keys(P).forEach(function (k) {
      var g = el("g", { class: "pt", tabindex: 0, role: "button", "aria-label": P[k].n, transform: "translate(" + X(P[k].lon).toFixed(1) + "," + Y(P[k].lat).toFixed(1) + ")" });
      el("circle", { class: "pulse", r: 10 }, g); el("circle", { class: "o", r: 11 }, g); el("circle", { class: "i", r: 5 }, g);
      var t = el("text", { x: k === "sur" ? -14 : 16, y: k === "sur" ? -18 : k === "kam" ? -16 : 26, "text-anchor": k === "sur" ? "end" : "start" }, g); t.textContent = P[k].n;
      g.addEventListener("click", function () { set(k); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set(k); } });
      pts[k] = g;
    });
    if (G && window.DrawSVGPlugin && !reduced()) G.from(rt, { drawSVG: "0%", duration: 2, ease: "power2.inOut", scrollTrigger: { trigger: svg, start: "top 75%", once: true } });
    var items = $$(".geo-i"), route = $(".geo-route"), box = $(".ymap"), showB = $("[data-showmap]");
    function href(k) { var p = P[k]; return p.ex ? "https://yandex.ru/maps/?rtext=~" + p.lat + "," + p.lon : "https://yandex.ru/maps/?rtext=~" + encodeURIComponent(p.q); }
    function set(k) {
      cur = k; Object.keys(pts).forEach(function (j) { pts[j].classList.toggle("on", j === k); pts[j].setAttribute("aria-pressed", j === k); });
      items.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-p") === k ? "true" : "false"); });
      route.href = href(k); if (!box.hidden) load();
    }
    function load() {
      var p = P[cur], src = p.ex ? "https://yandex.ru/map-widget/v1/?ll=" + p.lon + "," + p.lat + "&z=15&pt=" + p.lon + "," + p.lat + ",pm2rdm" : "https://yandex.ru/map-widget/v1/?text=" + encodeURIComponent(p.q) + "&z=15";
      box.innerHTML = ""; var f = d.createElement("iframe"); f.src = src; f.title = "Яндекс Карта: " + p.n; f.loading = "lazy"; box.appendChild(f);
      var x = d.createElement("button"); x.type = "button"; x.className = "x"; x.textContent = "Схема"; x.onclick = function () { box.hidden = true; box.innerHTML = ""; showB.focus(); }; box.appendChild(x);
      box.hidden = false;
    }
    items.forEach(function (b) { b.addEventListener("click", function () { set(b.getAttribute("data-p")); }); });
    showB.addEventListener("click", load);
    set(cur);
  })();
})();
