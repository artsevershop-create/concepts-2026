/* Нортгаз — живой слой поверх kit.js: вход hero, курсор-грань, кнопки, снег, сцена «Два купола», девиз, лента фото */
(function () {
  "use strict";
  var d = document, root = d.documentElement, W = window;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)"), mqD = matchMedia("(min-width:901px)");
  var REDUCED = mqR.matches, FINE = mqF.matches;
  var G = W.gsap, ST = W.ScrollTrigger;
  if (G) { G.registerPlugin(ST); if (W.SplitText) G.registerPlugin(SplitText); if (W.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin); }
  mqR.addEventListener("change", function () { location.reload(); });
  try { sessionStorage.setItem("ng-seen", 1); } catch (e) {}

  /* --- кнопки: перекат текста и заливка из точки входа --- */
  $$(".roll").forEach(function (r) { var s = d.createElement("span"); s.className = "rl"; s.setAttribute("data-t", r.getAttribute("data-t")); while (r.firstChild) s.appendChild(r.firstChild); r.appendChild(s); });
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", (e.clientX - r.left) + "px"); b.style.setProperty("--by", (e.clientY - r.top) + "px"); });
  });

  /* --- видео-фон раздела «Разрез» (визуализация): играет только без reduced motion и пока раздел виден --- */
  (function () { var v = $(".r3-vid"); if (!v || REDUCED) return; v.preload = "auto"; var vis = false, play = function () { if (vis && !d.hidden && !(W.KIT && KIT.still)) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); };
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; play(); }, { rootMargin: "200px 0px" }).observe(v); d.addEventListener("visibilitychange", play); d.addEventListener("kit:still", play); })();

  /* --- вход hero --- */
  function heroIn() {
    root.classList.add("ready");
    if (!G || REDUCED || root.classList.contains("no-anim")) return;
    var seen = root.classList.contains("seen"), t0 = seen ? 0 : .8;
    var h1 = $("#h1"), lines = W.SplitText ? new SplitText(h1, { type: "lines", mask: "lines" }).lines : [h1];
    var tl = G.timeline({ delay: t0, defaults: { ease: "expo.out" } });
    tl.fromTo(".hero-ph", { clipPath: "polygon(58% 20%,74% 58%,44% 64%,58% 20%)" }, { clipPath: "polygon(0% 0%,100% 0%,100% 100%,0% 100%)", duration: 1.6, ease: "power3.inOut" })
      .from(".hero-ph img", { scale: 1.3, duration: 2.2, ease: "power2.out" }, 0)
      .from(".sh", { opacity: 0, scale: .6, rotate: -8, stagger: .12, duration: 1.4 }, .5)
      .from(".kick", { y: 20, opacity: 0, duration: .9 }, .7)
      .from(lines, { yPercent: 110, duration: 1.2, stagger: .12 }, .8)
      .from(".hero .lead", { y: 24, opacity: 0, duration: 1 }, 1.3)
      .from(".hero-cta > *", { y: 24, opacity: 0, stagger: .1, duration: .9 }, 1.5)
      .from(".hero-facts li", { y: 30, opacity: 0, stagger: .1, duration: 1 }, 1.7)
      .from(".hero-next", { opacity: 0, duration: .8 }, 2.2);
  }

  /* --- тихая жизнь hero: параллакс по мыши --- */
  (function () {
    if (!FINE || REDUCED) return;
    var hero = $(".hero"), img = $(".hero-ph img"), sh = $$(".sh"), tx = 0, ty = 0, x = 0, y = 0, id = 0;
    function loop() { x += (tx - x) * .08; y += (ty - y) * .08; img.style.setProperty("--mx", (x * -10).toFixed(2) + "px"); img.style.setProperty("--my", (y * -8).toFixed(2) + "px");
      sh.forEach(function (s, i) { var k = (i + 1) * 7; s.style.setProperty("--sx", (x * k).toFixed(1) + "px"); s.style.setProperty("--sy", (y * k * .7).toFixed(1) + "px"); });
      id = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(loop) : 0; }
    hero.addEventListener("pointermove", function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; if (!id) id = requestAnimationFrame(loop); });
    img.style.transition = "none";
  })();

  /* --- снег: ≤ 60 снежинок, спит вне экрана --- */
  (function () {
    var c = $(".snow"); if (!c || REDUCED || !W.KIT) return;
    var x = c.getContext("2d"), fl = [], w = 0, h = 0, dpr = Math.min(2, devicePixelRatio || 1), N = innerWidth < 700 ? 30 : 56;
    function size() { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    for (var i = 0; i < N; i++) fl.push({ x: Math.random() * w, y: Math.random() * h, r: .6 + Math.random() * 1.8, v: .15 + Math.random() * .45, a: Math.random() * 6 });
    KIT.raf(c, function (t, dt) {
      x.clearRect(0, 0, w, h); x.fillStyle = "rgba(237,241,246,.75)";
      fl.forEach(function (f) { f.y += f.v * dt * .06; f.a += dt * .001; f.x += Math.sin(f.a) * .3 - .15; if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; } if (f.x < -4) f.x = w + 4; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fill(); });
    });
  })();

  /* --- курсор-грань: поворачивается по направлению движения --- */
  (function () {
    if (!FINE || REDUCED) return;
    root.classList.add("has-cur");
    var cur = $(".cur"), f = $(".cur-f"), dot = $(".cur-d"), tag = $(".cur-tag");
    var mx = -100, my = -100, x = -100, y = -100, ang = 0, tang = 0, id = 0;
    function loop() {
      x += (mx - x) * .2; y += (my - y) * .2; var vx = mx - x, vy = my - y;
      if (vx * vx + vy * vy > 4) tang = Math.atan2(vy, vx) * 57.3 + 90;
      var da = ((tang - ang + 540) % 360) - 180; ang += da * .12;
      f.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + ang.toFixed(1) + "deg)";
            tag.style.left = (x + 30) + "px"; tag.style.top = (y - 12) + "px";
      id = Math.abs(vx) + Math.abs(vy) + Math.abs(da) > .3 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; dot.style.transform = "translate(" + mx + "px," + my + "px)";
      var t = e.target.closest ? e.target : null; if (!t) return;
      var txt = t.closest("input,textarea,select,p,li,dd") && !t.closest("a,button,[data-cur]");
      var lk = t.closest("a,button,[role=slider],[data-cur]"), ph = t.closest("figure,.fr");
      var lbl = lk && lk.getAttribute("data-cur");
      cur.classList.toggle("is-text", !!(t.closest("input,textarea,select")));
      cur.classList.toggle("is-photo", !!ph && !(lk && lk.closest("a,button")));
      cur.classList.toggle("is-link", !!lk && !ph);
      cur.classList.toggle("is-tag", !!lbl);
      if (lbl) tag.textContent = lbl;
      if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    addEventListener("pointerdown", function () { cur.classList.add("is-down"); });
    addEventListener("pointerup", function () { cur.classList.remove("is-down"); });
    d.addEventListener("pointerleave", function () { mx = my = -200; });
  })();

  /* --- spotlight (механика 21st Spotlight) --- */
  $$(".spot").forEach(function (el) {
    el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--x", (e.clientX - r.left) + "px"); el.style.setProperty("--y", (e.clientY - r.top) + "px"); });
  });

  /* --- прогресс, бегунок меню, «Далее: …» --- */
  (function () {
    var bar = $(".progress"), links = $$(".nav a[href^='#']"), runner = $(".runner"), nxt = $(".next-lb"), nb = nxt && nxt.querySelector("b");
    var secs = links.map(function (a) { return d.querySelector(a.hash); });
    var names = links.map(function (a) { return a.textContent.replace(/ /g, " "); });
    var last = -2, tick = false;
    function upd() {
      tick = false; var y = scrollY, H = root.scrollHeight - innerHeight;
      bar.style.setProperty("--p", (H > 0 ? y / H : 0).toFixed(4));
      var cur = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
      if (cur !== last) {
        last = cur; links.forEach(function (a, i) { a.classList.toggle("cur-sec", i === cur); });
        if (runner && cur >= 0 && mqD.matches) { var a = links[cur], n = a.parentNode.getBoundingClientRect(), r = a.getBoundingClientRect(); runner.style.setProperty("--rx", (r.left - n.left + 12) + "px"); runner.style.setProperty("--rw", (r.width - 24) + "px"); }
        else if (runner) runner.style.setProperty("--rw", 0);
        if (nb) nb.textContent = names[cur + 1] || "";
      }
      if (nxt) nxt.classList.toggle("on", y > innerHeight * .6 && cur < names.length - 1 && y < H - 300);
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", function () { last = -2; upd(); }); upd();
  })();

  /* --- СЦЕНА «Два купола» --- */
  var STEPS = [
    { y: 1993, k: "Основание", t: "Компания основана", p: "ЗАО «Нортгаз» — разработка и освоение газоконденсатных залежей Северо‑Уренгойского месторождения." },
    { y: 2001, k: "Западный купол", t: "Установка комплексной подготовки газа", p: "Ввод в эксплуатацию УКПГ Западного купола. Для подготовки газа к транспортировке применяется низкотемпературная сепарация.", x: 250, yy: 300, ab: "УКПГ", side: -1 },
    { y: 2011, k: "Западный купол", t: "Дожимная компрессорная станция", p: "Ввод в эксплуатацию ДКС Западного купола.", x: 400, yy: 380, ab: "ДКС", side: 1 },
    { y: 2013, k: "Восточный купол", t: "Установка комплексной подготовки газа", p: "Ввод в эксплуатацию УКПГ Восточного купола.", x: 700, yy: 230, ab: "УКПГ", side: 1 },
    { y: 2014, k: "Западный купол", t: "Установка деэтанизации конденсата", p: "Ввод в эксплуатацию УДК Западного купола: здесь нестабильный конденсат готовят к дальнейшей транспортировке.", x: 300, yy: 440, ab: "УДК", side: -1 },
    { y: 2017, k: "Восточный купол", t: "Дожимная компрессорная станция", p: "Ввод в эксплуатацию ДКС Восточного купола.", x: 620, yy: 330, ab: "ДКС", side: 1 }
  ];
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, at, parent) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  var svg = $(".domes-map svg");
  // сетка
  (function () { var g = $(".grid-l", svg); for (var i = 0; i <= 1000; i += 50) el("line", { x1: i, y1: 0, x2: i, y2: 640 }, g); for (var j = 0; j <= 640; j += 50) el("line", { x1: 0, y1: j, x2: 1000, y2: j }, g); })();
  // изолинии куполов: замкнутые кривые Catmull-Rom (схема, не съёмка)
  function iso(g, cx, cy, rx, ry, seed) {
    for (var k = 1; k <= 7; k++) {
      var pts = [], s = k / 7, n = 40;
      for (var i = 0; i < n; i++) { var a = i / n * 6.2832, m = 1 + .07 * Math.sin(3 * a + seed + k * .3) + .045 * Math.sin(5 * a - seed * 2) + .03 * Math.cos(2 * a + k); pts.push([cx + Math.cos(a) * rx * s * m, cy + Math.sin(a) * ry * s * m]); }
      var dd = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
      for (i = 0; i < n; i++) { var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
        dd += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1); }
      el("path", { d: dd + "Z" }, g);
    }
  }
  iso($(".iso-w", svg), 330, 360, 250, 190, 1.3);
  iso($(".iso-e", svg), 700, 270, 220, 160, 4.1);
  // объекты
  var objs = $(".objs", svg), chrono = $("#chrono"), on = chrono.cloneNode(); on.removeAttribute("id"); on.setAttribute("class", "chrono-on"); on.setAttribute("style", "stroke:#F0592A;stroke-width:2.5;fill:none;stroke-dasharray:none"); chrono.after(on);
  var spark = $(".spark", svg), L = chrono.getTotalLength(), fracs = [0];
  STEPS.forEach(function (s, i) {
    if (!i) return;
    var g = el("g", { class: "obj" }, objs);
    el("circle", { class: "ring", cx: s.x, cy: s.yy, r: 18 }, g);
    el("path", { class: "tri", d: "M" + s.x + " " + (s.yy - 14) + "l12.1 21h-24.2z" }, g);
    var right = s.side, lx = s.x + (right > 0 ? 22 : -22), anc = right > 0 ? "start" : "end";
    var w = 76; el("rect", { class: "lbg", x: right > 0 ? lx - 7 : lx - w + 7, y: s.yy - 28, width: w, height: 48, rx: 2 }, g);
    var t1 = el("text", { x: lx, y: s.yy - 6, "text-anchor": anc }, g); t1.textContent = s.ab;
    var t2 = el("text", { class: "yr", x: lx, y: s.yy + 12, "text-anchor": anc }, g); t2.textContent = s.y;
    s.g = g; s.lb = [].slice.call(g.querySelectorAll("rect,text"));
    // доля пути до точки: ближайшая точка кривой
    var best = 0, bd = 1e9; for (var l = 0; l <= L; l += 2) { var p = chrono.getPointAtLength(l), dd = (p.x - s.x) * (p.x - s.x) + (p.y - s.yy) * (p.y - s.yy); if (dd < bd && l >= fracs[fracs.length - 1] * L) { bd = dd; best = l; } }
    fracs.push(best / L);
  });
  var sp = { f: 0 };
  function placeSpark(fr) { var p = chrono.getPointAtLength(fr * L); spark.setAttribute("cx", p.x.toFixed(1)); spark.setAttribute("cy", p.y.toFixed(1)); if (!W.DrawSVGPlugin) return; G.set(on, { drawSVG: "0% " + (fr * 100).toFixed(2) + "%" }); }
  // шкала лет (механика 21st Timeline Scrubber: тянуть, клавиши, цифры на барабанах)
  var ruler = $(".ruler"), stopsOl = $(".ruler-stops"), fill = $(".ruler-fill"), reels = $$(".rd i"), btns = [];
  STEPS.forEach(function (s, i) { var li = d.createElement("li"), b = d.createElement("button"); b.type = "button"; b.tabIndex = -1; b.textContent = s.y; b.setAttribute("aria-label", s.y + " — " + s.t); li.style.left = (i / (STEPS.length - 1) * 100) + "%"; li.appendChild(b); stopsOl.appendChild(li); btns.push(b); b.addEventListener("click", function () { go(i); }); });
  var cur = -1, pinST = null;
  function setStep(i) {
    if (i === cur) return; cur = i; var s = STEPS[i];
    String(s.y).split("").forEach(function (ch, k) { reels[k].style.setProperty("--d", ch); });
    $("#dcK").textContent = s.k; $("#dcT").textContent = s.t; $("#dcP").textContent = s.p; $("#dcN").textContent = i;
    fill.style.setProperty("--f", i / (STEPS.length - 1));
    btns.forEach(function (b, k) { b.classList.toggle("on", k <= i); b.classList.toggle("now", k === i); });
    STEPS.forEach(function (st, k) { if (st.g) { st.g.classList.toggle("on", k <= i); st.g.classList.toggle("now", k === i); } });
    ruler.setAttribute("aria-valuenow", s.y); ruler.setAttribute("aria-valuetext", s.y + " — " + s.t);
    if (G && !REDUCED) G.to(sp, { f: fracs[i], duration: .9, ease: "power2.inOut", onUpdate: function () { placeSpark(sp.f); } });
    else placeSpark(fracs[i]);
  }
  var P0 = .1; // доля пина на прорисовку изолиний
  function go(i) {
    i = Math.max(0, Math.min(STEPS.length - 1, i));
    if (pinST) {
      var p = i === 0 ? P0 * .5 : P0 + (i - .5) / (STEPS.length - 1) * (1 - P0) * .92;
      var yy = pinST.start + (pinST.end - pinST.start) * p;
      if (W.KIT && KIT.lenis) KIT.lenis.scrollTo(yy, { duration: 1 }); else scrollTo({ top: yy, behavior: REDUCED ? "auto" : "smooth" });
    }
    setStep(i);
  }
  ruler.addEventListener("keydown", function (e) {
    var k = e.key, n = null;
    if (k === "ArrowRight" || k === "ArrowUp") n = cur + 1; else if (k === "ArrowLeft" || k === "ArrowDown") n = cur - 1; else if (k === "Home") n = 0; else if (k === "End") n = STEPS.length - 1;
    if (n !== null) { e.preventDefault(); go(n); }
  });
  (function () { // перетаскивание по шкале
    var drag = false;
    function at(e) { var r = ruler.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (STEPS.length - 1)); }
    ruler.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; drag = true; ruler.setPointerCapture(e.pointerId); setStep(at(e)); });
    ruler.addEventListener("pointermove", function (e) { if (drag) setStep(at(e)); });
    ruler.addEventListener("pointerup", function (e) { if (drag) { drag = false; go(at(e)); } });
    ruler.addEventListener("pointercancel", function () { drag = false; });
  })();
  function lbScale() { var k = mqD.matches ? 1 : 1.7; STEPS.forEach(function (s) { if (s.lb) s.lb.forEach(function (e) { e.setAttribute("transform", "translate(" + s.x + " " + s.yy + ") scale(" + k + ") translate(" + -s.x + " " + -s.yy + ")"); }); }); }
  lbScale(); mqD.addEventListener("change", lbScale);
  setStep(0); placeSpark(0);

  /* --- девиз: вес букв тянется к курсору (механика 21st Proximity Type) --- */
  (function () {
    var p = $("[data-prox]"); if (!p || REDUCED) return;
    var label = p.textContent;
    p.setAttribute("aria-label", label.replace(/ /g, " "));
    var html = ""; label.split(" ").forEach(function (w, i, a) { html += '<span class="wd" aria-hidden="true" style="white-space:nowrap">' + w.split("").map(function (c) { return '<span class="ch">' + c + "</span>"; }).join("") + "</span>" + (i < a.length - 1 ? " " : ""); });
    p.innerHTML = html;
    var chs = $$(".ch", p), cw = chs.map(function () { return 0; }), tw = cw.slice(), mx = -1e4, my = -1e4, id = 0, centers = [];
    function measure() { centers = chs.map(function (c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); }
    function loop() {
      var moving = false;
      chs.forEach(function (c, i) { var dx = centers[i][0] - mx, dy = centers[i][1] - my, k = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 240); tw[i] = k * k * (3 - 2 * k);
        var nv = cw[i] + (tw[i] - cw[i]) * .14; if (Math.abs(nv - cw[i]) > .002) { moving = true; cw[i] = nv; c.style.setProperty("--w", Math.round(200 + 600 * nv)); c.style.setProperty("--k", nv.toFixed(3)); } });
      id = moving ? requestAnimationFrame(loop) : 0;
    }
    var sec = p.closest("section");
    function mv(e) { mx = e.clientX; my = e.clientY; if (!id) { measure(); id = requestAnimationFrame(loop); } }
    sec.addEventListener("pointermove", mv); sec.addEventListener("pointerdown", mv);
    sec.addEventListener("pointerleave", function () { mx = my = -1e4; if (!id) id = requestAnimationFrame(loop); });
  })();

  /* --- ScrollTrigger: сцена, лента, раскрытия --- */
  function scrollFx() {
    if (!G || !ST || REDUCED) return;
    var mm = G.matchMedia();
    mm.add("(min-width:901px)", function () {
      var isoP = $$(".iso path");
      var tl = G.timeline({ defaults: { ease: "none" } });
      if (W.DrawSVGPlugin) tl.fromTo(isoP, { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", stagger: .02, duration: .6 }, 0);
      tl.fromTo(".glow", { opacity: 0 }, { opacity: 1, duration: .4 }, 0);
      tl.to({}, { duration: 9 });
      pinST = ST.create({
        trigger: ".domes", start: "top top", end: "+=" + Math.round(innerHeight * 4.2), pin: true, scrub: .6, animation: tl,
        onUpdate: function (self) { var p = self.progress, i = p < P0 ? 0 : Math.min(STEPS.length - 1, 1 + Math.floor((p - P0) / (1 - P0) / .92 * (STEPS.length - 1))); setStep(i); }
      });
      // лента фото: горизонтальный ход
      var strip = $(".strip");
      var dist = function () { return Math.max(0, strip.scrollWidth - innerWidth + 40); };
      var tw = G.to(strip, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: ".fsec", start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: .8, invalidateOnRefresh: true } });
      $$(".fr img").forEach(function (im) { G.fromTo(im, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: im.parentNode, containerAnimation: tw, start: "left right", end: "right left", scrub: true } }); });
      return function () { pinST = null; };
    });
    mm.add("(max-width:900px)", function () {
      if (W.DrawSVGPlugin) G.fromTo(".iso path", { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", stagger: .03, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: ".domes-map", start: "top 80%" } });
    });
    // параллакс фото
    $$(".dir-ph img,.about-ph img").forEach(function (im) { G.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: im.parentNode, scrub: true } }); });
    // наезд листа: светлые секции поднимаются на предыдущую
    G.utils.toArray(".work,.about").forEach(function (s) { G.from(s, { clipPath: "polygon(0 6%,100% 0,100% 100%,0 100%)", ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "top 40%", scrub: true } }); });
  }

  (d.fonts ? d.fonts.ready : Promise.resolve()).then(heroIn); scrollFx();
  addEventListener("load", function () { if (ST) ST.refresh(); });
})();
