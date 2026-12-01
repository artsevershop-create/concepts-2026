/* ТК «Восток» — лист-синька. Герой-объект: резервуар в аксонометрии достраивается по разделам.
   Механика из 21st.dev, перенесена в vanilla: spring-прогресс (id 18715), активный шаг sticky-media (id 18041),
   барабан цифр (id 26070), магнит кнопки (assets/21st/buttons/magnetic-button). */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var MOB = matchMedia("(max-width:900px)");
  var G = window.gsap;
  if (G) G.registerPlugin(ScrollTrigger, DrawSVGPlugin, SplitText);

  /* ---------- геометрия резервуара ---------- */
  var CX = 320, GY = 420, K = 0.38, R = 150, H = 210, BELTS = 6;
  function P(t, h, r) { var a = t * Math.PI / 180; return [CX + r * Math.cos(a), GY - h + r * K * Math.sin(a)]; }
  function f(n) { return Math.round(n * 10) / 10; }
  function arc(r, h, t0, t1, n) { n = n || 48; var s = ""; for (var i = 0; i <= n; i++) { var p = P(t0 + (t1 - t0) * i / n, h, r); s += (i ? "L" : "M") + f(p[0]) + " " + f(p[1]); } return s; }
  function ln(a, b) { return "M" + f(a[0]) + " " + f(a[1]) + "L" + f(b[0]) + " " + f(b[1]); }
  function add(v, w, k) { return [v[0] + w[0] * k, v[1] + w[1] * k]; }

  var parts = []; // {s: этап, d: path, c: класс}
  function part(s, dd, c) { parts.push({ s: s, d: dd, c: c || "" }); }
  // 1 · основание: песчаная подушка, кольцевой фундамент, днище
  part(1, arc(215, -12, 0, 360, 72), "thin");
  part(1, arc(215, -22, 0, 180) + ln(P(0, -12, 215), P(0, -22, 215)) + ln(P(180, -12, 215), P(180, -22, 215)), "thin");
  for (var i = 0; i < 16; i++) { var t = 12 + i * 10, a1 = P(t, -12, 215), b1 = P(t + 6, -22, 215); part(1, ln(a1, b1), "thin"); }
  part(1, arc(164, 0, 0, 360, 72));
  part(1, arc(164, -10, 0, 180) + ln(P(0, 0, 164), P(0, -10, 164)) + ln(P(180, 0, 164), P(180, -10, 164)));
  part(1, arc(R, 2, 0, 360, 72), "thin");
  // 2 · стенка: шесть поясов снизу вверх, швы вразбежку
  var bh = H / BELTS;
  for (i = 0; i < BELTS; i++) {
    var h0 = i * bh, h1 = (i + 1) * bh;
    part(2, ln(P(180, h0, R), P(180, h1, R)) + arc(R, h1, 180, 0).replace("M", "L") + "L" + f(P(0, h0, R)[0]) + " " + f(P(0, h0, R)[1]));
    [40, 95, 140].forEach(function (tt, j) { var s = tt + (i % 2 ? 18 : 0); part(2, ln(P(s, h0, R), P(s, h1, R)), "thin"); });
  }
  part(2, arc(R, H, 180, 360), "");
  // 3 · кровля: купол, рёбра, ограждение, люк
  var top0 = P(180, H, R), top1 = P(0, H, R), apex = [CX, GY - H - 46];
  part(3, "M" + f(top0[0]) + " " + f(top0[1]) + "Q" + CX + " " + f(GY - H - 92) + " " + f(top1[0]) + " " + f(top1[1]));
  [25, 55, 90, 125, 155].forEach(function (tt) { var q = P(tt, H, R); part(3, "M" + apex[0] + " " + apex[1] + "Q" + f((apex[0] + q[0]) / 2) + " " + f(apex[1] + (q[1] - apex[1]) * .18) + " " + f(q[0]) + " " + f(q[1]), "thin"); });
  part(3, arc(R, H + 11, 180, 0));
  for (i = 0; i <= 9; i++) { var tt2 = 180 - i * 20; part(3, ln(P(tt2, H, R), P(tt2, H + 11, R)), "thin"); }
  part(3, "M" + (CX - 12) + " " + (apex[1] + 6) + "a12 4.6 0 1 0 24 0a12 4.6 0 1 0 -24 0", "thin");
  // 4 · обвязка: винтовая лестница, трубопроводы с задвижкой, молниеотводы
  var s1 = "", s2 = "";
  for (i = 0; i <= 24; i++) { var tl = 168 - i * 2.9, hh = H * i / 24, pa = P(tl, hh, R + 2), pb = P(tl, hh, R + 16); s1 += (i ? "L" : "M") + f(pa[0]) + " " + f(pa[1]); s2 += (i ? "L" : "M") + f(pb[0]) + " " + f(pb[1]); }
  part(4, s1); part(4, s2);
  for (i = 1; i < 24; i += 2) { tl = 168 - i * 2.9; hh = H * i / 24; part(4, ln(P(tl, hh, R + 2), P(tl, hh, R + 16)), "thin"); }
  function pipe(t, h, dir, len, valveAt) {
    var o = P(t, h, R), e = add(o, dir, len), up = [0, -5], dn = [0, 5];
    part(4, ln(add(o, up, 1), add(e, up, 1)) + ln(add(o, dn, 1), add(e, dn, 1)));
    [0.12, 0.5, 0.9].forEach(function (k) { var c = add(o, dir, len * k); part(4, "M" + f(c[0] - 2.5) + " " + f(c[1] - 8) + "L" + f(c[0] - 2.5) + " " + f(c[1] + 8) + "M" + f(c[0] + 2.5) + " " + f(c[1] - 8) + "L" + f(c[0] + 2.5) + " " + f(c[1] + 8), "thin"); });
    var g = add(e, [0, 1], 0); part(4, ln(add(g, dn, 1), [g[0], GY + 40]) + ln([g[0] - 10, GY + 40], [g[0] + 10, GY + 40]), "thin");
    if (valveAt) { var v = add(o, dir, len * valveAt); part(4, "M" + f(v[0] - 12) + " " + f(v[1] - 9) + "L" + f(v[0] + 12) + " " + f(v[1] + 9) + "L" + f(v[0] + 12) + " " + f(v[1] - 9) + "L" + f(v[0] - 12) + " " + f(v[1] + 9) + "Z" + ln([v[0], v[1]], [v[0], v[1] - 30]) + "M" + f(v[0] - 13) + " " + f(v[1] - 30) + "a13 4.5 0 1 0 26 0a13 4.5 0 1 0 -26 0", "acc"); return v; }
  }
  var valve = pipe(28, 24, [0.86, 0.33], 175, 0.62);
  pipe(150, 24, [-0.86, 0.33], 120, 0);
  function mast(x, y, hgt) {
    var w0 = 9, w1 = 2, top = y - hgt, s = "M" + (x - w0) + " " + y + "L" + (x - w1) + " " + top + "M" + (x + w0) + " " + y + "L" + (x + w1) + " " + top, z = "";
    for (var j = 0; j < 9; j++) { var ya = y - hgt * j / 9, yb = y - hgt * (j + 1) / 9, wa = w0 - (w0 - w1) * j / 9, wb = w0 - (w0 - w1) * (j + 1) / 9; z += "M" + f(x - wa) + " " + f(ya) + "L" + f(x + wb) + " " + f(yb) + "L" + f(x - wb) + " " + f(yb); }
    part(4, s); part(4, z, "thin"); part(4, ln([x, top], [x, top - 26]), "acc");
  }
  mast(62, 368, 270); mast(580, 380, 250);
  // 5 · сдача: обвалование, размеры
  function rh(D, h) { return "M" + (CX - D) + " " + (GY - h) + "L" + CX + " " + f(GY - h + D * K) + "L" + (CX + D) + " " + (GY - h) + "L" + CX + " " + f(GY - h - D * K) + "Z"; }
  part(5, rh(296, -14)); part(5, rh(276, -2), "thin");
  var dy = 128; // размер Ø
  part(5, ln([CX - R, GY - H - 4], [CX - R, dy - 8]) + ln([CX + R, GY - H - 4], [CX + R, dy - 8]), "thin");
  part(5, ln([CX - R - 12, dy], [CX + R + 12, dy]) + ln([CX - R - 6, dy + 6], [CX - R + 6, dy - 6]) + ln([CX + R - 6, dy + 6], [CX + R + 6, dy - 6]), "acc");
  var dx = CX + R + 46; // размер H
  part(5, ln([CX + R + 4, GY], [dx + 8, GY]) + ln([CX + R + 4, GY - H], [dx + 8, GY - H]), "thin");
  part(5, ln([dx, GY + 12], [dx, GY - H - 12]) + ln([dx - 6, GY + 6], [dx + 6, GY - 6]) + ln([dx - 6, GY - H + 6], [dx + 6, GY - H - 6]), "acc");

  // выноски (по этапу)
  var labels = [
    [1, P(118, -4, 164), [58, 566], "кольцевой фундамент", "start"],
    [2, P(40, 110, R), [632, 296], "стенка · 6 поясов", "end"],
    [3, apex, [40, 118], "кровля", "start"],
    [4, valve || [CX, GY], [632, 548], "задвижка", "end"],
    [5, [CX - 150, GY + 58], [30, 612], "обвалование", "start"]
  ];

  function buildSVG(svg) {
    var NS = "http://www.w3.org/2000/svg", ghost = "", solid = "";
    parts.forEach(function (p) { ghost += '<path d="' + p.d + '"/>'; solid += '<path class="' + p.c + '" data-s="' + p.s + '" d="' + p.d + '"/>'; });
    var axes = '<g class="axes"><path class="ax" d="M' + CX + ' 62V612"/><path class="ax" d="M8 ' + GY + 'H632"/>' +
      '<g class="bub"><circle cx="' + CX + '" cy="44" r="13"/><text x="' + CX + '" y="48.5" text-anchor="middle">1</text><circle cx="' + 8 + '" cy="' + (GY - 26) + '" r="13" transform="translate(13 0)"/><text x="21" y="' + (GY - 21.5) + '" text-anchor="middle">А</text></g></g>';
    var lbl = labels.map(function (l) {
      var sx = l[4] === "end" ? l[2][0] - 150 : l[2][0] + 150;
      return '<g class="lbl" data-s="' + l[0] + '"><path class="thin" d="M' + f(l[1][0]) + " " + f(l[1][1]) + "L" + (l[4] === "end" ? sx : l[2][0]) + " " + l[2][1] + "H" + (l[4] === "end" ? l[2][0] : sx) + '"/><circle class="acc" cx="' + f(l[1][0]) + '" cy="' + f(l[1][1]) + '" r="2.5"/><text x="' + l[2][0] + '" y="' + (l[2][1] - 6) + '" text-anchor="' + l[4] + '">' + l[3] + "</text></g>";
    }).join("");
    var dimT = '<g class="lbl" data-s="5"><text x="' + CX + '" y="' + (dy - 8) + '" text-anchor="middle">Ø D</text><text x="' + (dx + 10) + '" y="' + (GY - H / 2) + '">H</text></g>';
    svg.innerHTML = axes + '<g class="ghost">' + ghost + '</g><g class="solid">' + solid + "</g>" + lbl + dimT;
    return svg;
  }
  var svg = buildSVG($(".obj-svg"));
  var obj = $("#obj"), objHome = obj.nextElementSibling;
  // телефон: объект встаёт в hero после кнопок, чтобы заголовок был в первом экране
  function placeObj() { if (MOB.matches) $(".hero .cta").after(obj); else objHome.before(obj); }
  placeObj(); MOB.addEventListener("change", function () { placeObj(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });

  /* ---------- сборка по этапам ---------- */
  var master = null, stageEls = $$(".obj-steps a"), stageNow = -1;
  function setStage(n) {
    if (n === stageNow) return; stageNow = n;
    stageEls.forEach(function (a) { a.classList.toggle("is-done", +a.dataset.step <= n); });
  }
  if (G) {
    master = G.timeline({ paused: true, defaults: { ease: "none" } });
    for (var s = 1; s <= 5; s++) {
      var ps = $$('.solid path[data-s="' + s + '"]', svg), lb = $$('.lbl[data-s="' + s + '"]', svg);
      master.fromTo(ps, { drawSVG: "0%" }, { drawSVG: "100%", duration: .7, stagger: s === 2 ? .7 / ps.length : .25 / ps.length }, s - 1);
      master.fromTo(lb, { opacity: 0 }, { opacity: 1, duration: .2 }, s - .3);
    }
    master.set({}, {}, 5.01);
    master.eventCallback("onUpdate", function () { setStage(Math.floor(master.time() + .05)); });
  } else { $$(".lbl", svg).forEach(function (g) { g.style.opacity = 1; }); setStage(5); }

  var secs = ["about", "objects", "clients", "team", "contacts"].map(function (id) { return d.getElementById(id); });
  var prog = [0, 0, 0, 0, 0];
  function pushBuild() { if (!master) return; var tgt = prog.reduce(function (a, b) { return a + b; }, 0); G.to(master, { time: tgt, duration: .9, ease: "power3.out", overwrite: true }); }

  /* ---------- барабан цифр (21st 26070) ---------- */
  function mulberry(seed) { return function () { seed = (seed + 0x6d2b79f5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var reels = [];
  $$("[data-reel]").forEach(function (el, n) {
    var val = el.dataset.reel, pre = el.dataset.pre || "";
    el.setAttribute("aria-label", el.textContent); el.textContent = "";
    if (pre) { var sp = d.createElement("span"); sp.className = "reel-pre"; sp.textContent = pre; sp.setAttribute("aria-hidden", "true"); el.appendChild(sp); }
    val.split("").forEach(function (ch, j) {
      var rnd = mulberry(n * 1013 + j * 7 + 7), cyc = 1 + Math.floor(rnd() * 2), to = cyc * 10 + +ch;
      var w = d.createElement("span"), col = d.createElement("span"); w.className = "reel"; w.setAttribute("aria-hidden", "true"); col.className = "reel-col";
      for (var q = 0; q <= to; q++) { var dg = d.createElement("span"); dg.textContent = q % 10; col.appendChild(dg); }
      w.appendChild(col); el.appendChild(w); reels.push({ col: col, to: to, dur: 1.2 + rnd() * .7 });
    });
  });
  function setReels(done) { reels.forEach(function (r) { r.col.style.transform = "translateY(" + (done ? -r.to * 1.15 : 0) + "em)"; }); }
  function playReels(at) { if (!G) return setReels(true); reels.forEach(function (r) { G.fromTo(r.col, { y: 0 }, { y: -r.to * 1.15 + "em", duration: r.dur, ease: "expo.out", delay: at }); }); }

  /* ---------- вход: шторка + оркестр hero (≤ 3,5 с) ---------- */
  function intro() {
    var curtain = $(".curtain"), first = !root.classList.contains("seen") && !REDUCED;
    try { sessionStorage.setItem("vgk-seen", "1"); } catch (e) {}
    if (!G || REDUCED) {
      if (curtain) curtain.style.display = "none";
      $$("[data-in]").forEach(function (e) { e.style.visibility = "visible"; });
      if (master) master.progress(1); setReels(true); setStage(5); return;
    }
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    if (first && curtain) {
      tl.fromTo($$(".curtain-frame rect, .curtain-frame path"), { drawSVG: "0%" }, { drawSVG: "100%", duration: .5, ease: "power2.inOut", stagger: .05 }, 0)
        .from(".curtain img", { autoAlpha: 0, y: 8, duration: .4 }, .1)
        .to(curtain, { autoAlpha: 0, duration: .3, ease: "power1.out" }, .7).set(curtain, { display: "none" });
    } else if (curtain) curtain.style.display = "none";
    var t0 = first ? .65 : .05;
    var split = new SplitText("#h1", { type: "lines", mask: "lines", linesClass: "ln" });
    tl.set("[data-in]", { visibility: "visible" }, t0)
      .from(".eyebrow", { autoAlpha: 0, y: 12, duration: .7 }, t0)
      .from(split.lines, { yPercent: 105, duration: 1.05, stagger: .09 }, t0 + .08)
      .from(".lead", { autoAlpha: 0, y: 18, duration: .9 }, t0 + .55)
      .from(".hero .cta > *", { autoAlpha: 0, y: 16, duration: .8, stagger: .08, clearProps: "transform" }, t0 + .75)
      .from(".spec > div", { autoAlpha: 0, y: 14, duration: .8, stagger: .08 }, t0 + .9)
      .from(".motto > *", { autoAlpha: 0, x: -10, duration: .6, stagger: .06 }, t0 + 1.3)
      .from(".obj-head", { autoAlpha: 0, duration: .6 }, t0 + .2)
      .from(".axes .ax", { scale: 0, transformOrigin: "50% 50%", duration: 1.2, ease: "power3.inOut", stagger: .1 }, t0 + .2)
      .from(".axes .bub", { autoAlpha: 0, duration: .5 }, t0 + 1)
      .fromTo(".ghost", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.5, ease: "power2.inOut" }, t0 + .6)
      .from(".obj-ctl, .obj-steps", { autoAlpha: 0, y: 10, duration: .6 }, t0 + 1.6)
      .from(".dock", { autoAlpha: 0, y: 20, duration: .7 }, t0 + 1.8);
    playReels(t0 + .95);
    if (MOB.matches && master) tl.to(master, { progress: 1, duration: 2.2, ease: "power2.inOut" }, t0 + .9);
  }

  /* ---------- скролл: этапы, прогресс «Далее», меню, тема листа ---------- */
  function scrollScenes() {
    if (!G || REDUCED) return;
    var mm = G.matchMedia();
    mm.add("(min-width:901px)", function () {
      secs.forEach(function (sec, i) {
        ScrollTrigger.create({ trigger: sec, start: "top 85%", end: i === 4 ? "top 60%" : "top 25%", onUpdate: function (self) { prog[i] = self.progress; pushBuild(); }, onRefresh: function (self) { prog[i] = self.progress; pushBuild(); } });
      });
      // тихая жизнь: лёгкий параллакс объекта за мышью
      if (FINE) {
        var qx = G.quickTo(svg, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(svg, "y", { duration: 1.2, ease: "power3" });
        var mv = function (e) { qx((e.clientX / innerWidth - .5) * -14); qy((e.clientY / innerHeight - .5) * -10); };
        addEventListener("pointermove", mv, { passive: true });
        return function () { removeEventListener("pointermove", mv); G.set(svg, { x: 0, y: 0 }); };
      }
    });
    mm.add("(max-width:900px)", function () { G.to(master, { progress: 1, duration: .6 }); });
    var night = $(".night img");
    if (night) G.fromTo(".night", { clipPath: "inset(14% 6% 14% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ".night", start: "top bottom", end: "center 60%", scrub: true } });
    if (night) G.fromTo(night, { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: "none", scrollTrigger: { trigger: ".night", start: "top bottom", end: "bottom top", scrub: true } });
    G.from(".path-line path", { drawSVG: "0%", duration: 1.4, ease: "power2.inOut", stagger: .15, scrollTrigger: { trigger: ".path", start: "top 80%" } });
  }

  // «скрэмбл» подписи, слева направо (идея 21st scramble-text, без зависимостей)
  var GL = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789";
  function scramble(el, txt) {
    if (REDUCED || !el.textContent) { el.textContent = txt; return; }
    var n = 0, steps = 14; clearInterval(el._t);
    el._t = setInterval(function () {
      n++; var k = Math.floor(txt.length * n / steps), out = txt.slice(0, k);
      for (var i = k; i < txt.length; i++) out += txt[i] === " " ? " " : GL[(Math.random() * GL.length) | 0];
      el.textContent = out; if (n >= steps) { clearInterval(el._t); el.textContent = txt; }
    }, 32);
  }

  var allSecs = $$("main > section"), navLinks = $$(".hdr nav a"), runner = $(".runner");
  var pctEl = $("[data-pct]"), nextEl = $("[data-nextlbl]"), stageNameEl = $("[data-stage]"), sheetNo = $("[data-sheetno]"), dock = $(".dock");
  var cur = -1, inkMid = null, inkHdr = null, inkDock = null;
  function sheetAt(y) { var hit = null; allSecs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) hit = s; }); return hit; }
  function isKalka(s) { return !!(s && s.classList.contains("sheet--kalka")); }
  // spring как в 21st scroll-progress: stiffness 200, damping 50
  var sp = { x: 0, v: 0, t: 0, id: 0, last: 0, shown: -1 };
  function springTick(now) {
    var dt = Math.min(.05, (now - sp.last) / 1000 || .016); sp.last = now;
    if (REDUCED) { sp.x = sp.t; sp.v = 0; } else { var a = 200 * (sp.t - sp.x) - 50 * sp.v; sp.v += a * dt; sp.x += sp.v * dt; }
    dock.style.setProperty("--p", Math.max(0, Math.min(1, sp.x)).toFixed(4));
    var pc = Math.round(Math.max(0, Math.min(1, sp.x)) * 100);
    if (pc !== sp.shown) { sp.shown = pc; pctEl.textContent = (pc < 10 ? "0" : "") + pc + " %"; }
    if (Math.abs(sp.t - sp.x) < .0004 && Math.abs(sp.v) < .001) { sp.x = sp.t; sp.id = 0; return; }
    sp.id = requestAnimationFrame(springTick);
  }
  var tick = false;
  function onScroll() {
    tick = false;
    var max = root.scrollHeight - innerHeight; sp.t = max > 0 ? scrollY / max : 0;
    if (!sp.id) { sp.last = performance.now(); sp.id = requestAnimationFrame(springTick); }
    var idx = 0; allSecs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= innerHeight * .45) idx = i; });
    if (idx !== cur) {
      cur = idx; var s = allSecs[idx];
      scramble(nextEl, s.dataset.next); if (stageNameEl) scramble(stageNameEl, s.dataset.name); if (sheetNo) sheetNo.textContent = idx + 1;
      navLinks.forEach(function (a) { a.classList.toggle("is-cur", a.hash === "#" + s.id); });
      moveRunner();
    }
    var m = isKalka(sheetAt(innerHeight * .5)), h = isKalka(sheetAt(36)), b = isKalka(sheetAt(innerHeight - 24));
    if (MOB.matches) m = b;
    if (m !== inkMid) { inkMid = m; root.classList.toggle("ink-dark", m); }
    if (h !== inkHdr) { inkHdr = h; root.classList.toggle("hdr-dark", h); }
    if (b !== inkDock) { inkDock = b; dock.classList.toggle("is-dark", b); }
    root.classList.toggle("at-end", max - scrollY < 160);
  }
  function moveRunner() {
    var a = navLinks.filter(function (x) { return x.classList.contains("is-cur"); })[0];
    if (!runner) return; if (!a || MOB.matches) { runner.style.width = "0px"; return; }
    runner.style.width = a.offsetWidth - 28 + "px"; runner.style.transform = "translateX(" + (a.offsetLeft + 14) + "px)";
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", function () { moveRunner(); onScroll(); });

  /* ---------- курсор-угольник ---------- */
  function cursor() {
    if (!FINE || REDUCED) return;
    var c = $(".cur"), read = $(".cur-read"); root.classList.add("has-cur");
    var x = -100, y = -100, tx = -100, ty = -100, id = 0, mode = "init", lbl = "";
    function loop() { x += (tx - x) * .3; y += (ty - y) * .3; c.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest && e.target.closest("a,button,[data-cur],.obj-stage-wrap,input,select,textarea,label");
      var m = "", l = "";
      if (t && /INPUT|SELECT|TEXTAREA/.test(t.tagName)) m = "field";
      else if (t && t.classList.contains("obj-stage-wrap")) { m = "is-obj"; l = "этап " + Math.max(0, stageNow) + " / 5"; }
      else if (t && t.tagName !== "LABEL") { m = "is-link"; l = t.dataset.cur || (t.tagName === "BUTTON" ? "Выбрать" : "Открыть"); }
      if (m !== mode) { c.classList.remove("is-link", "is-obj"); if (m && m !== "field") c.classList.add(m); c.style.opacity = m === "field" ? 0 : 1; mode = m; }
      if (!m) l = "x " + Math.round(e.clientX) + " · y " + Math.round(e.clientY + scrollY);
      if (l !== lbl) { lbl = l; read.textContent = l; }
    }, { passive: true });
    addEventListener("pointerdown", function () { c.classList.add("is-down"); });
    addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("pointerleave", function () { c.style.opacity = 0; });
    d.addEventListener("pointerenter", function () { c.style.opacity = 1; });
  }

  /* ---------- кнопки: перекат текста, заливка из точки входа ---------- */
  $$(".roll").forEach(function (r) { var t = r.dataset.t || r.textContent; r.setAttribute("aria-label", t); r.innerHTML = "<i>" + t + '</i><i aria-hidden="true">' + t + "</i>"; });
  $$(".btn").forEach(function (b) {
    function pos(e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); }
    b.addEventListener("pointerenter", pos); b.addEventListener("pointerleave", pos);
  });
  // подсветка карточек направлений за курсором
  $$("[data-spot]").forEach(function (el) { el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--x", e.clientX - r.left + "px"); el.style.setProperty("--y", e.clientY - r.top + "px"); }); });

  /* ---------- вид объекта: чертёж / натура ---------- */
  $$(".obj-ctl .seg").forEach(function (b) {
    b.addEventListener("click", function () {
      var photo = b.dataset.view === "photo"; obj.classList.toggle("is-photo", photo);
      $$(".obj-ctl .seg").forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
    });
  });

  /* ---------- ведомость объектов: фильтр и фото (21st 18041: активный шаг) ---------- */
  var shot = $("[data-shot]"), cap = $("[data-shot-cap]"), rows = $$(".ved-row");
  function pick(row) {
    rows.forEach(function (r) { var on = r === row; r.classList.toggle("is-on", on); r.setAttribute("aria-pressed", on); });
    if (shot.getAttribute("src") === row.dataset.src) return;
    shot.classList.add("is-swap");
    setTimeout(function () {
      var im = new Image(); im.onload = im.onerror = function () { shot.src = row.dataset.src; shot.alt = row.dataset.alt; cap.textContent = row.dataset.cap; requestAnimationFrame(function () { shot.classList.remove("is-swap"); }); };
      im.src = row.dataset.src;
    }, REDUCED ? 0 : 220);
  }
  rows.forEach(function (r) { r.addEventListener("click", function () { pick(r); }); if (FINE) r.addEventListener("pointerenter", function () { pick(r); }); });
  function filterBy(group, attr, items, key) {
    $$(".chip", group).forEach(function (ch) {
      ch.addEventListener("click", function () {
        var v = ch.dataset[attr];
        $$(".chip", group).forEach(function (x) { var on = x === ch; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
        var shown = [];
        items.forEach(function (li) { var ok = v === "all" || li.dataset[key] === v; li.hidden = !ok; if (ok) shown.push(li); });
        if (G && !REDUCED) G.fromTo(shown, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .45, stagger: .05, ease: "power2.out", clearProps: "all" });
        return shown;
      });
    });
  }
  var objFilter = $(".objects .filter"); filterBy(objFilter, "f", $$(".ved li"), "k");
  $$(".chip", objFilter).forEach(function (ch) { ch.addEventListener("click", function () { var first = $$(".ved li:not([hidden]) .ved-row")[0]; if (first && first.closest("li").hidden === false && !$(".ved li:not([hidden]) .ved-row.is-on")) pick(first); }); });
  filterBy($(".team .filter"), "city", $$(".vac li"), "city");

  /* ---------- демо-форма: состояние «отправка» перед результатом kit ---------- */
  var form = $("form[data-demo-form]");
  if (form) form.addEventListener("submit", function (e) {
    if (form._go) { form._go = false; return; }
    e.stopImmediatePropagation(); e.preventDefault();
    var btn = $(".btn", form), lab = $(".roll i", btn); btn.classList.add("is-busy"); btn.setAttribute("aria-busy", "true"); if (lab) lab.textContent = "Отправляем…";
    setTimeout(function () { btn.classList.remove("is-busy"); btn.removeAttribute("aria-busy"); form._go = true; form.dispatchEvent(new Event("submit", { cancelable: true })); }, REDUCED ? 0 : 700);
  }, true);

  function start() { intro(); scrollScenes(); cursor(); onScroll(); }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(start); else start();
})();
