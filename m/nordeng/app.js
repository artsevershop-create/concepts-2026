/* НОРД-ИНЖИНИРИНГ — концепция. Курсор-манометр, вход hero, одометр, снег, список услуг с превью у курсора,
   сцена «цикл глушения» (pin + scrub + ручные шаги), схема баз. Механики из 21st.dev (Hover Image List, Gauge, Usage Meter odometer) перенесены в vanilla. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)");
  var REDUCED = mqR.matches, FINE = mqF.matches;
  try { sessionStorage.setItem("ne-seen", "1"); } catch (e) {}

  function start() {
    var G = window.gsap, ST = window.ScrollTrigger;
    if (G) { [window.ScrollTrigger, window.DrawSVGPlugin, window.MotionPathPlugin, window.SplitText].forEach(function (p) { p && G.registerPlugin(p); }); }

    /* кнопки: дубль текста для «перекатывания», заливка из точки входа */
    $$(".roll").forEach(function (r) {
      var t = r.textContent; r.textContent = "";
      var a = d.createElement("span"); a.className = "roll-in";
      var s1 = d.createElement("span"); s1.textContent = t; var s2 = d.createElement("span"); s2.textContent = t; s2.setAttribute("aria-hidden", "true");
      a.append(s1, s2); r.appendChild(a);
    });
    $$(".btn").forEach(function (b) {
      b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
      b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });

    cursor(); progress(); navRunner(); odometers(); snow(); services(); hero(G, ST); cycle(G, ST); bases(); team(); parallax(G, ST);
  }

  /* ---- курсор-манометр: кольцо со шкалой, стрелка отклоняется по скорости мыши (Gauge из 21st) ---- */
  function cursor() {
    if (!FINE || REDUCED) return;
    var c = $(".cur"), tag = $(".cur-tag"); if (!c) return;
    root.classList.add("cur-on");
    var x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, v = 0, a = -120, id = 0, lx = x, ly = y;
    function loop() {
      x += (tx - x) * .2; y += (ty - y) * .2;
      var sp = Math.hypot(tx - lx, ty - ly); lx = tx; ly = ty; v += (Math.min(sp, 60) / 60 - v) * .12;
      var na = -120 + v * 240; if (Math.abs(na - a) > .3) { a = na; c.style.setProperty("--a", a.toFixed(1) + "deg"); }
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      id = (Math.abs(tx - x) + Math.abs(ty - y) > .2 || v > .01) ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY; c.classList.remove("is-off");
      var t = e.target.closest ? e.target.closest("a,button,[data-cur],label,.cy-svg,.map") : null;
      var field = e.target.closest && e.target.closest("input,textarea,select");
      c.classList.toggle("is-off", !!field);
      c.classList.toggle("is-link", !!t);
      var lab = t ? (t.getAttribute("data-cur") || (t.closest(".cy-svg") ? "Этапы ← →" : t.closest(".map") ? "Выбрать" : t.matches("a[href^='tel']") ? "Позвонить" : t.matches("a[href^='mailto']") ? "Написать" : "")) : "";
      if (tag.textContent !== lab) tag.textContent = lab;
      if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-off"); });
  }

  /* ---- прогресс чтения ---- */
  function progress() {
    var p = $(".progress"), tick = false;
    function u() { tick = false; var h = root.scrollHeight - innerHeight; p.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(u); } }, { passive: true }); u();
  }

  /* ---- бегунок в меню у текущего раздела ---- */
  function navRunner() {
    var nav = $(".nav"), run = $(".runner"), links = $$(".nav a[href^='#']").filter(function (a) { return !a.classList.contains("nav-tel"); });
    var map = {}; links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var cur = null;
    function set(a) {
      if (cur === a) return; cur && cur.classList.remove("is-cur"); cur = a;
      if (!a) { run.style.width = "0"; return; }
      a.classList.add("is-cur"); run.style.width = a.offsetWidth - 24 + "px"; run.style.transform = "translateX(" + (a.offsetLeft + 12) + "px)";
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) set(map[e.target.id] || (e.target.id === "safety" ? map.bases : null)); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["top", "services", "cycle", "company", "bases", "safety", "team", "jobs", "contacts"].forEach(function (id) { var s = d.getElementById(id); s && io.observe(s); });
  }

  /* ---- одометр: цифры перекатываются (Usage Meter из 21st) ---- */
  function odometers() {
    $$("[data-odo]").forEach(function (el) {
      if (REDUCED) return;
      var val = el.getAttribute("data-odo"); el.setAttribute("aria-label", val); el.textContent = "";
      var cols = val.split("").map(function (ch, i) {
        var col = d.createElement("span"); col.className = "dg"; col.setAttribute("aria-hidden", "true");
        for (var k = 0; k <= 9; k++) { var s = d.createElement("span"); s.textContent = k; col.appendChild(s); }
        col.style.transitionDelay = (i * .12) + "s"; el.appendChild(col); return [col, +ch];
      });
      el._roll = function () { cols.forEach(function (c) { c[0].style.transform = "translateY(-" + c[1] + "em)"; }); };
    });
  }
  function rollOdos() { $$("[data-odo]").forEach(function (el) { el._roll && el._roll(); }); }

  /* ---- снег в hero: ≤ 50 частиц, спит вне экрана ---- */
  function snow() {
    var cv = $(".snow"); if (!cv || REDUCED || !window.KIT) return;
    var cx = cv.getContext("2d"), W = 0, H = 0, P = [], dpr = Math.min(devicePixelRatio || 1, 2);
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    var n = innerWidth < 700 ? 26 : 50;
    for (var i = 0; i < n; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.9, s: .015 + Math.random() * .03, w: Math.random() * 6 });
    KIT.raf(cv, function (t, dt) {
      cx.clearRect(0, 0, W, H); cx.fillStyle = "rgba(255,255,255,.75)";
      P.forEach(function (p) {
        p.y += p.s * dt / 1000 * (1 + p.r * .4); if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
        var x = p.x * W + Math.sin(t / 1600 + p.w) * 14, y = p.y * H;
        cx.beginPath(); cx.arc(x, y, p.r, 0, 6.283); cx.fill();
      });
    });
  }

  /* ---- услуги: аккордеон + превью у курсора со «скосом» по скорости (Hover Image List из 21st) ---- */
  function services() {
    var items = $$(".svc-i"), fl = $(".svc-float"), img = fl && fl.querySelector("img");
    items.forEach(function (li) {
      var b = li.querySelector(".svc-h"), body = li.querySelector(".svc-b");
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", open); li.classList.toggle("is-open", open);
        if (open) {
          body.hidden = false;
          if (window.gsap && !REDUCED) gsap.fromTo(body, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: .6, ease: "power3.out", onComplete: refresh });
          else refresh();
        } else if (window.gsap && !REDUCED) gsap.to(body, { height: 0, opacity: 0, duration: .45, ease: "power3.inOut", onComplete: function () { body.hidden = true; body.style.height = ""; refresh(); } });
        else { body.hidden = true; refresh(); }
      });
    });
    function refresh() { window.ScrollTrigger && ScrollTrigger.refresh(); }
    if (!fl || !FINE || REDUCED) return;
    var x = 0, y = 0, tx = 0, ty = 0, sk = 0, id = 0, on = false, list = $("[data-svc]");
    function loop() {
      var dx = tx - x; x += dx * .14; y += (ty - y) * .14; sk += (Math.max(-12, Math.min(12, dx * .12)) - sk) * .2;
      fl.style.transform = "translate3d(" + (x + 70).toFixed(1) + "px," + (y - 250).toFixed(1) + "px,0) skewX(" + (-sk).toFixed(2) + "deg)";
      id = (on || Math.abs(dx) > .3) ? requestAnimationFrame(loop) : 0;
    }
    items.forEach(function (li) {
      li.querySelector(".svc-h").addEventListener("pointerenter", function (e) {
        if (li.classList.contains("is-open")) return;
        var src = li.getAttribute("data-src"); if (img.getAttribute("src") !== src) img.src = src;
        if (!on) { x = tx = e.clientX; y = ty = e.clientY; }
        on = true; fl.classList.add("on"); if (!id) id = requestAnimationFrame(loop);
      });
      li.querySelector(".svc-h").addEventListener("pointerleave", function () { on = false; fl.classList.remove("on"); });
      li.querySelector(".svc-h").addEventListener("click", function () { on = false; fl.classList.remove("on"); });
    });
    list.addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
  }

  /* ---- СЦЕНА: цикл глушения. p ∈ [0;5]: этап = floor(p) ---- */
  function cycle(G, ST) {
    var sec = $("#cycle"); if (!sec) return;
    var tank = $("#cyTank"), t2 = $("#cyTank2"), t3 = $("#cyTank3"), sand = $("#cySand"), kill = $("#cyKill"), block = $("#cyBlock"),
      glow = $("#cyGlow"), dens = $("#cyDensV"), truck = $("#cyTruck"), routeD = $("#cyRouteD"), hose = $("#cyHose"), bar = $(".cy-bar");
    var tabs = $$(".cy-steps button"), cards = $$(".cy-card"), bgs = $$(".cy-bg img");
    var route = $("#cyRoute"), RL = route.getTotalLength(), HL = hose.getTotalLength();
    var cl = function (v) { return Math.max(0, Math.min(1, v)); };
    var step = -1, lastP = -1, st = null;
    routeD.style.strokeDasharray = RL; hose.style.strokeDasharray = HL;

    function render(p) {
      if (Math.abs(p - lastP) < .001) return; lastP = p;
      var a = cl(p), b = cl(p - 1), c = cl(p - 2), e = cl(p - 3), f = cl(p - 4);
      setH(tank, 147, 120 * a); sand.style.opacity = (1 - a).toFixed(3);
      setH(t2, 147, 120 * b); setH(t3, 147, 120 * cl(b * 1.3 - .3));
      dens.textContent = (1.01 + .79 * b).toFixed(2).replace(".", ",");
      routeD.style.strokeDashoffset = (RL * (1 - c)).toFixed(1);
      var pt = route.getPointAtLength(RL * c), pt2 = route.getPointAtLength(Math.min(RL, RL * c + 1)), ang = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 57.3;
      truck.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + (pt.y - 6).toFixed(1) + ") rotate(" + ang.toFixed(1) + ")");
      hose.style.strokeDashoffset = (HL * (1 - cl(e * 3))).toFixed(1);
      setH(block, 530, 90 * e);
      glow.style.opacity = (e * (1 - f) * .55).toFixed(3);
      kill.setAttribute("y", (440 - 290 * f).toFixed(1)); kill.setAttribute("height", (290 * f).toFixed(1));
      bar.style.setProperty("--cp", (p / 5).toFixed(4));
      var s = Math.min(4, Math.floor(p)); if (p >= 5) s = 4;
      if (s !== step) { step = s; tabs.forEach(function (t, i) { t.setAttribute("aria-selected", i === s); t.tabIndex = i === s ? 0 : -1; }); cards.forEach(function (k, i) { k.classList.toggle("is-on", i === s); }); bgs.forEach(function (im) { im.classList.toggle("is-on", im.getAttribute("data-for").indexOf(String(s)) > -1); }); }
    }
    function setH(r, base, h) { r.setAttribute("y", (base - h).toFixed(1)); r.setAttribute("height", Math.max(0, h).toFixed(1)); }

    var obj = { p: 0 };
    function goStep(i) {
      if (st) {
        var y = st.start + (st.end - st.start) * Math.min(.999, (i + .92) / 5);
        if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: REDUCED ? "auto" : "smooth" });
      } else if (G && !REDUCED) { G.to(obj, { p: i + 1, duration: .9, ease: "power2.inOut", onUpdate: function () { render(obj.p); } }); }
      else { obj.p = i + 1; render(obj.p); }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { goStep(i); });
      t.addEventListener("keydown", function (e) {
        var k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
        if (!k) return; e.preventDefault(); var n = (i + k + 5) % 5; tabs[n].focus(); goStep(n);
      });
    });

    var mqPin = matchMedia("(min-width:1025px) and (min-height:640px)");
    function setup() {
      if (st) { st.kill(); st = null; }
      if (G && ST && !REDUCED && mqPin.matches) {
        st = ST.create({ trigger: sec, pin: ".cy-pin", start: "top top", end: "+=" + Math.round(innerHeight * 3.4), scrub: .6, anticipatePin: 1,
          onUpdate: function (self) { render(self.progress * 5); } });
        render(st.progress * 5);
      } else {
        obj.p = 1; render(1); /* собранная статичная версия: первый этап, остальное — по кнопкам */
        if (G && ST && !REDUCED) ST.create({ trigger: sec, start: "top 60%", once: true, onEnter: function () { obj.p = 0; G.to(obj, { p: 1, duration: 1.2, ease: "power2.out", onUpdate: function () { render(obj.p); } }); } });
      }
    }
    setup();
    mqPin.addEventListener && mqPin.addEventListener("change", function () { setup(); ST && ST.refresh(); });
    mqR.addEventListener && mqR.addEventListener("change", function (e) { REDUCED = e.matches; setup(); ST && ST.refresh(); });
  }

  /* ---- схема баз: координаты из Nominatim (geo.json), проекция с учётом широты ---- */
  function bases() {
    var g = $("[data-pts]"); if (!g) return;
    var NS = "http://www.w3.org/2000/svg";
    var C = { kx: Math.cos(61 * Math.PI / 180) };
    var P = [
      { n: "Нижневартовск", lat: 60.9384, lon: 76.5591, dx: 14, dy: 30, anchor: "end" },
      { n: "Мегион", lat: 61.0354, lon: 76.1082, dx: -12, dy: -18, anchor: "end" },
      { n: "Ханты-Мансийск", lat: 61.0035, lon: 69.019, dx: 0, dy: -20, anchor: "middle" }
    ];
    /* шкала: 560 px на 407 км (расстояние Ханты-Мансийск — Нижневартовск по прямой) ≈ 1,37 px/км */
    var km = 560 / (7.54 * 111.32 * C.kx);
    P.forEach(function (p) { p.x = 70 + (p.lon - 69.019) * 111.32 * C.kx * km; p.y = 230 - (p.lat - 61.0) * 111.32 * km; });
    var nv = P[0], mg = P[1], hm = P[2];
    $("#lnHM").setAttribute("d", "M" + nv.x + " " + nv.y + " Q " + ((nv.x + hm.x) / 2) + " " + (hm.y - 120) + " " + hm.x + " " + hm.y);
    $("#lnMg").setAttribute("d", "M" + nv.x + " " + nv.y + " L " + mg.x + " " + mg.y);
    $(".map .ob").setAttribute("d", "M20 " + (hm.y + 40) + " C " + (hm.x + 80) + " " + (hm.y + 70) + ", 300 " + (hm.y + 10) + ", 420 " + (hm.y + 50) + " S " + (mg.x - 40) + " " + (mg.y + 40) + ", " + (nv.x + 10) + " " + (nv.y + 20) + " S 690 " + (nv.y - 10) + ", 715 " + (nv.y - 30));
    $(".map .riv").setAttribute("x", 380); $(".map .riv").setAttribute("y", hm.y + 78);
    var els = P.map(function (p, i) {
      var a = d.createElementNS(NS, "g"); a.setAttribute("class", "pt"); a.setAttribute("tabindex", "0"); a.setAttribute("role", "button"); a.setAttribute("aria-label", p.n);
      a.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ")");
      a.innerHTML = '<circle class="h" r="26"/><circle class="c" r="8"/><text x="' + p.dx + '" y="' + p.dy + '" text-anchor="' + p.anchor + '">' + p.n + "</text>";
      g.appendChild(a); return a;
    });
    var btns = $$("[data-bs-list] button");
    var toPt = [0, 0, 1, 2];
    function sel(i) {
      btns.forEach(function (b, k) { b.classList.toggle("is-on", k === i); b.setAttribute("aria-pressed", k === i); });
      els.forEach(function (e, k) { e.classList.toggle("is-on", k === toPt[i]); });
    }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { sel(i); }); });
    els.forEach(function (e, k) {
      function go() { sel(k === 0 ? 1 : k + 1); }
      e.addEventListener("click", go); e.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } });
    });
    sel(0);
    if (window.gsap && window.DrawSVGPlugin && !REDUCED) gsap.from(".map .links path,.map .ob", { drawSVG: 0, duration: 1.6, ease: "power2.inOut", stagger: .2, scrollTrigger: { trigger: ".map", start: "top 75%" } });
    /* настоящая карта — только по клику */
    var lb = $("[data-map-load]"), fr = $(".map-frame");
    lb && lb.addEventListener("click", function () {
      if (!fr.firstChild) { var f = d.createElement("iframe"); f.title = "Центральный офис на Яндекс Картах"; f.loading = "lazy"; f.src = "https://yandex.ru/map-widget/v1/?ll=76.5319834,60.9504545&z=15&pt=76.5319834,60.9504545,pm2rdm"; fr.appendChild(f); }
      fr.hidden = !fr.hidden; window.ScrollTrigger && ScrollTrigger.refresh();
    });
  }

  /* ---- карточки руководства: подсветка за курсором ---- */
  function team() {
    if (!FINE) return;
    $$("[data-tilt]").forEach(function (li) {
      li.addEventListener("pointermove", function (e) { var r = li.getBoundingClientRect(); li.style.setProperty("--x", (e.clientX - r.left) + "px"); li.style.setProperty("--y", (e.clientY - r.top) + "px"); });
    });
  }

  /* ---- вход hero: фото раскрывается от ребра → вертикальный заголовок по буквам → слоган → кнопки → изометрия строит первые слои;
     прокрутка (pin на компьютере) достраивает цистерну и жидкость глушения ---- */
  function hero(G, ST) {
    var intro = 0, scr = 0;
    function iso() { var p = Math.max(intro, scr > 0 ? .6 + .4 * scr : 0); window.NE_P = p; window.NE_ISO && NE_ISO.set(p); }
    var v = $('.h-vert .v');
    if (!G || REDUCED) { intro = 1; iso(); rollOdos(); return; }
    /* видео-петля (Kling по фото компании) — только с движением и не на экономии трафика */
    var cn = navigator.connection; if (!(cn && (cn.saveData || /2g/.test(cn.effectiveType || '')))) {
      var vd = d.createElement('video'); vd.muted = true; vd.loop = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.setAttribute('aria-hidden', 'true');
      vd.poster = 'img/hero-poster.webp'; vd.preload = 'auto'; vd.className = 'hero-vid'; vd.src = 'img/hero.mp4';
      $('.hero-ph').appendChild(vd); vd.play && vd.play().catch(function () {});
      var cap = d.createElement('p'); cap.className = 'viz hero-viz'; cap.textContent = 'Видео — визуализация по фото компании'; $('.hero-l').appendChild(cap);
      d.addEventListener('kit:still', function () { KIT.still ? vd.pause() : vd.play(); });
    }
    var t = v.textContent; v.textContent = '';
    t.split('').forEach(function (c) { var s = d.createElement('span'); s.className = 'ch'; s.textContent = c; v.appendChild(s); });
    $$('.slogan .ln').forEach(function (l) { var m = d.createElement('span'); m.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.04em'; l.parentNode.insertBefore(m, l); m.appendChild(l); });
    var delay = root.classList.contains('seen') ? .1 : .9, o = { p: 0 };
    var tl = G.timeline({ delay: delay, defaults: { ease: 'power4.out' } });
    tl.from('.hero-ph', { clipPath: 'inset(0 100% 0 0)', scale: 1.12, duration: 1.5, ease: 'power3.inOut' })
      .from('.h-vert .ch', { yPercent: -120, opacity: 0, duration: .9, stagger: .045 }, '-=.9')
      .to(o, { p: .6, duration: 2.4, ease: 'power2.inOut', onUpdate: function () { intro = o.p; iso(); } }, '-=1.4')
      .from('.kick', { y: 20, opacity: 0, duration: .7 }, '<')
      .from('.slogan .ln', { yPercent: 108, duration: 1, stagger: .1 }, '<.1')
      .from('.lead', { y: 24, opacity: 0, duration: .8 }, '<.3')
      .from('.hero-act > *', { y: 20, opacity: 0, duration: .7, stagger: .1 }, '<.2')
      .from('.iso-leg li, .iso-cap', { opacity: 0, x: -10, duration: .6, stagger: .06 }, '<')
      .from('.hero-num > div', { y: 26, opacity: 0, duration: .7, stagger: .08, onStart: rollOdos }, '<.2');
    if (ST) {
      var desk = matchMedia('(min-width:901px) and (min-height:600px)').matches;
      ST.create({ trigger: '.hero', start: 'top top', end: desk ? '+=75%' : '55% top', pin: desk, scrub: .4, anticipatePin: 1,
        onUpdate: function (s) { scr = s.progress; iso(); } });
    }
    if (FINE) {
      var ph = $('.hero-ph'), qx = G.quickTo(ph, 'x', { duration: 1.2, ease: 'power3' }), qy = G.quickTo(ph, 'y', { duration: 1.2, ease: 'power3' });
      $('.hero-l').addEventListener('pointermove', function (e) { qx((e.clientX / innerWidth - .5) * -20); qy((e.clientY / innerHeight - .5) * -14); });
    }
  }

  /* ---- параллакс фото и плавные раскрытия ---- */
  function parallax(G, ST) {
    if (!G || !ST || REDUCED) return;
    G.to(".hero-ph img", { yPercent: 9, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.from(".co-ph", { clipPath: "inset(18% 0 18% 0)", duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: ".co-ph", start: "top 80%" } });
    G.from(".sf-ph", { clipPath: "circle(12% at 50% 50%)", duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: ".sf-ph", start: "top 80%" } });
    G.fromTo(".ct-bg img", { yPercent: -6, scale: 1.1 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".contacts", start: "top bottom", end: "bottom top", scrub: true } });
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();
