/* Колхоз им. Бекерева — сцены. Данные продукции дословно со страницы bekerev.ru/produktsiya (дубль «Желудки трески» убран). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, R = !!K.REDUCED, FINE = !!K.FINE, G = window.gsap;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, at, parent) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  var DATA = {
    salmon: ["Горбуша НР (блочная)", "Горбуша ПСГ (блочная)", "Горбуша ПБГ (блочная)", "Горбуша ПБГ (штучная)", "Нерка ПСГ (блочная)", "Нерка ПБГ (блочная)", "Нерка ПБГ (штучная)", "Кета ПСГ (блочная)", "Кета ПБГ (блочная)", "Кета ПБГ (штучная)", "Кижуч ПСГ (блочная)", "Кижуч ПБГ (блочная)", "Кижуч ПБГ (штучная)", "Голец ПБГ (блочная)", "Голец ПБГ (штучная)", "Чавыча (всех видов разделки)", "Молоки с/м", "Икра с/м", "Икра соленая"],
    ground: ["Минтай б/г (блочная)", "Минтай филе (морская заморозка)", "Икра минтая", "Треска б/г (блочная)", "Треска б/г (штучная)", "Треска филе (морская заморозка)", "Камбала ЖП, ББ, н/р", "Камбала ЖП, ББ, б/г", "Камбала ЖБ, б/г", "Навага н/р", "Навага б/г", "Терпуг (всех видов разделки)", "Палтус Б/Г", "Сельдь н/р", "Печень минтая", "Печень трески", "Калтык трески", "Желудки трески", "Головы трески", "Головы палтуса", "Корюшка"]
  };
  var PH = { salmon: ["img/steaks-700.webp", "Лососевые: продукция на стеллажах заморозки"], ground: ["img/catch-700.webp", "Улов на палубе"] };

  /* ---------- курсор ---------- */
  (function cursor() {
    var c = $(".cur"); if (!c || !FINE || R) return;
    var dot = $(".cur-dot", c), ring = $(".cur-ring", c), lab = $("b", ring), x = -99, y = -99, rx = x, ry = y;
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; dot.style.transform = "translate(" + x + "px," + y + "px)"; }, { passive: true });
    (function loop() { rx += (x - rx) * .2; ry += (y - ry) * .2; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; requestAnimationFrame(loop); })();
    d.addEventListener("pointerover", function (e) { var t = e.target.closest("[data-cur]"); c.classList.toggle("is-label", !!t); if (t) lab.textContent = t.dataset.cur; });
  })();

  /* ---------- бегунок меню ---------- */
  (function runner() {
    var nav = $(".hdr nav"), r = $(".runner"); if (!nav || !r) return;
    $$("a", nav).forEach(function (a) { a.addEventListener("pointerenter", function () { r.style.width = a.offsetWidth + "px"; r.style.transform = "translateX(" + a.offsetLeft + "px)"; r.style.opacity = 1; }); });
    nav.addEventListener("pointerleave", function () { r.style.opacity = 0; });
  })();

  /* ---------- сеть над фото hero ---------- */
  var meshLines = [];
  (function mesh() {
    var g = $("#meshG"); if (!g) return;
    var cp = el("clipPath", { id: "meshClip" }, g.parentNode); el("path", { d: "M20 40H380V250Q200 400 20 250Z" }, cp);
    g.setAttribute("clip-path", "url(#meshClip)");
    for (var k = -400; k <= 400; k += 34) {
      meshLines.push(el("line", { x1: k, y1: 0, x2: k + 400, y2: 400 }, g));
      meshLines.push(el("line", { x1: k + 400, y1: 0, x2: k, y2: 400 }, g));
    }
    el("line", { x1: 20, y1: 40, x2: 380, y2: 40, style: "stroke-width:2;opacity:.9" }, g.parentNode);
    for (var i = 0; i < 7; i++) el("circle", { cx: 36 + i * 54, cy: 40, r: 7, class: "fl" }, g.parentNode);
    meshLines.forEach(function (l) { l.setAttribute("pathLength", 1); l.style.strokeDasharray = 1; });
  })();

  /* ---------- ход рыбы под hero (canvas) ---------- */
  (function run() {
    var cv = $(".run"); if (!cv || R) return;
    var cx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), mx = -999, my = -999, F = [];
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    var n = W < 640 ? 18 : 38;
    for (var i = 0; i < n; i++) F.push({ x: Math.random() * W, y: H * (.2 + Math.random() * .6), v: .5 + Math.random() * .7, s: 5 + Math.random() * 5, ph: Math.random() * 6, dy: 0, red: Math.random() < .28 });
    cv.parentNode.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    cv.parentNode.addEventListener("pointerleave", function () { mx = my = -999; });
    K.raf(cv, function (t, dt) {
      cx.clearRect(0, 0, W, H);
      cx.strokeStyle = "rgba(30,45,54,.16)"; cx.lineWidth = 1; cx.beginPath();
      for (var x = 0; x <= W; x += 12) { var yy = H * .5 + Math.sin(x * .012 + t * .0006) * 6; x ? cx.lineTo(x, yy) : cx.moveTo(x, yy); }
      cx.stroke();
      F.forEach(function (f) {
        var dx = f.x - mx, dyy = f.y + f.dy - my, dist = Math.hypot(dx, dyy), push = dist < 90 ? (90 - dist) / 90 : 0;
        f.dy += ((dyy > 0 ? 1 : -1) * push * 26 - f.dy) * .08;
        f.x += f.v * (1 + push * 2.5) * dt * .06; if (f.x > W + 20) { f.x = -20; f.y = H * (.2 + Math.random() * .6); }
        var y = f.y + f.dy + Math.sin(t * .002 + f.ph) * 3, s = f.s, a = Math.atan2(Math.cos(t * .002 + f.ph) * .3 + f.dy * .02, 3);
        cx.save(); cx.translate(f.x, y); cx.rotate(a);
        cx.fillStyle = f.red ? "rgba(179,49,42,.75)" : "rgba(30,45,54,.38)";
        cx.beginPath(); cx.ellipse(0, 0, s, s * .36, 0, 0, Math.PI * 2); cx.fill();
        cx.beginPath(); cx.moveTo(-s * .8, 0); cx.lineTo(-s * 1.45, -s * .4); cx.lineTo(-s * 1.45, s * .4); cx.closePath(); cx.fill();
        cx.restore();
      });
    });
  })();

  /* ---------- вход hero ---------- */
  function intro() {
    var seen = root.classList.contains("seen"); try { sessionStorage.setItem("bek-seen", 1); } catch (e) {}
    var cur = $(".curtain");
    if (!G || R) { if (cur) cur.remove(); meshLines.forEach(function (l) { l.style.strokeDashoffset = 0; }); return; }
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    if (cur && !seen) {
      tl.from(".ct-in > *", { y: 16, opacity: 0, stagger: .08, duration: .6 })
        .to(".ct-in", { opacity: 0, y: -10, duration: .35, ease: "power2.in" }, "+=.35")
        .to(cur, { clipPath: "inset(0 0 100% 0)", duration: .8, ease: "expo.inOut" }, "-=.05")
        .set(cur, { display: "none" });
    } else if (cur) cur.remove();
    tl.from(".hero-ph", { clipPath: "inset(100% 0 0 0 round 200px 200px 8px 8px)", duration: 1.3, ease: "expo.inOut" }, seen ? 0 : "-=.55")
      .from(".hero-ph img", { scale: 1.3, duration: 1.8 }, "<")
      .from(".h1 .ln > span", { yPercent: 110, duration: 1.1, stagger: .1 }, "<.25")
      .from(".kicker, .lead, .cta > *", { y: 20, opacity: 0, duration: .9, stagger: .07 }, "<.35")
      .fromTo(meshLines, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, stagger: .015, ease: "power2.out" }, "<.1")
      .from(".mesh circle", { scale: 0, transformOrigin: "50% 50%", duration: .5, stagger: .05, ease: "back.out(2)" }, "<.3")
      .from(".hero-cap, .trust li", { y: 18, opacity: 0, duration: .8, stagger: .08 }, "<.2");
    G.to(".mesh", { rotation: 2.4, transformOrigin: "50% 0%", duration: 7, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 3 });
  }

  /* ---------- сцена ставного невода ---------- */
  function netScene() {
    var sec = $("#net"); if (!sec) return;
    var coast = $("#coast"), fw = $("#fishway"), bw = $("#boatway"), ticks = $("#ticks"), fishes = $("#fishes"), boat = $("#boat");
    var steps = $$("#steps li"), rail = $(".rail i"), leader = $("#leader"), wings = $$(".wing"), trap = $("#trap"), plant = $("#plant");
    var cl = coast.getTotalLength(), T = [];
    for (var i = 0; i < 30; i++) {
      var p = coast.getPointAtLength(cl * (.04 + i * .92 / 29)), q = coast.getPointAtLength(Math.min(cl, cl * (.04 + i * .92 / 29) + 2));
      var a = Math.atan2(q.y - p.y, q.x - p.x) - Math.PI / 2, L = 16;
      T.push(el("line", { x1: p.x, y1: p.y, x2: p.x - Math.cos(a) * L, y2: p.y - Math.sin(a) * L }, ticks));
    }
    var fl = $("#floats"); for (var j = 0; j < 9; j++) el("circle", { cx: 300 + j * 60, cy: 372, r: 4.5 }, fl);
    if (innerWidth < 640) $(".net-svg").setAttribute("viewBox", "100 150 980 440");
    var N = innerWidth < 640 ? 16 : 26, fwL = fw.getTotalLength(), bwL = bw.getTotalLength(), FS = [];
    for (var k = 0; k < N; k++) {
      var u = el("use", { href: "#fish", width: 28, height: 12, x: -14, y: -6 }, fishes);
      FS.push({ u: u, d: k / N * .26, ox: (k % 6) * 22 - 50 + Math.random() * 8, oy: Math.floor(k / 6) * 24 - 46 + Math.random() * 6, lane: (Math.random() - .5) * 26 });
    }
    [leader].concat(wings, [trap]).forEach(function (e) { e.setAttribute("pathLength", 1); });
    var last = -1;
    function draw(p) {
      T.forEach(function (t, i) { var v = clamp((p - i * .005) / .06, 0, 1); t.style.opacity = v; t.style.strokeWidth = 2 + (1 - v) * 3; });
      var lv = clamp((p - .3) / .1, 0, 1);
      leader.style.strokeDasharray = "2 7"; leader.style.opacity = lv; leader.setAttribute("d", "M218 372H" + (218 + (780 - 218) * lv));
      wings.concat([trap]).forEach(function (w) { var v = clamp((p - .36) / .08, 0, 1); w.style.strokeDasharray = 1; w.style.strokeDashoffset = 1 - v; w.style.fillOpacity = v; });
      $("#floats").style.opacity = lv;
      var gone = clamp((p - .84) / .08, 0, 1);
      FS.forEach(function (f) {
        var t = clamp((p - .16 - f.d) / .46, 0, 1), vis = t > 0 ? 1 : 0;
        var pt = fw.getPointAtLength(fwL * t), pn = fw.getPointAtLength(Math.min(fwL, fwL * t + 3)), ang = Math.atan2(pn.y - pt.y, pn.x - pt.x) * 180 / Math.PI;
        var lane = t < .4 ? f.lane : f.lane * (1 - clamp((t - .4) / .1, 0, 1)) * .4;
        var inn = clamp((t - .86) / .14, 0, 1), x = pt.x + (t < .4 ? lane : 0), y = pt.y + (t >= .4 ? lane : 0);
        if (inn > 0) { x = pt.x + (955 - pt.x + f.ox) * ease(inn); y = pt.y + (372 - pt.y + f.oy) * ease(inn); ang = ang * (1 - inn) + (f.ox % 2 ? 160 : 10) * inn; }
        f.u.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")");
        f.u.style.opacity = vis * (1 - gone);
      });
      var bt = clamp((p - .66) / .24, 0, 1), bp = bw.getPointAtLength(bwL * bt);
      boat.setAttribute("transform", "translate(" + bp.x.toFixed(1) + " " + bp.y.toFixed(1) + ")"); boat.style.opacity = clamp((p - .62) / .04, 0, 1);
      plant.style.opacity = .45 + .55 * clamp((p - .8) / .08, 0, 1);
      var s = p < .2 ? 0 : p < .42 ? 1 : p < .62 ? 2 : p < .8 ? 3 : 4;
      if (s !== last) { steps.forEach(function (li, i) { li.classList.toggle("on", i === s); }); last = s; }
      if (rail) rail.style.transform = "scaleX(" + p.toFixed(3) + ")";
    }
    if (!G || !window.ScrollTrigger || R) { draw(.8); sec.classList.add("static"); steps.forEach(function (li) { li.classList.add("on"); }); return; }
    ScrollTrigger.create({ trigger: sec, start: "top top", end: "+=" + (innerWidth < 640 ? 260 : 320) + "%", pin: ".net-pin", scrub: .6, onUpdate: function (st) { draw(st.progress); } });
    draw(0);
  }

  /* ---------- каталог и запрос ---------- */
  function catalog() {
    var list = $("#plist"); if (!list) return;
    var picked = [], grp = "salmon", tabs = $$(".tabs [role=tab]"), ph = $("#catPh");
    $$("[data-n]").forEach(function (s) { s.textContent = DATA[s.dataset.n].length; });
    function render() {
      list.textContent = ""; list.setAttribute("aria-labelledby", "tab-" + grp);
      DATA[grp].forEach(function (name, i) {
        var m = name.match(/^(.*?)\s*\((.*)\)$/), li = d.createElement("li"), lab = d.createElement("label");
        li.style.setProperty("--i", i);
        lab.innerHTML = '<input type="checkbox"><span class="bx" aria-hidden="true"></span><span class="pn"></span><span class="pm"></span>';
        $(".pn", lab).textContent = m ? m[1] : name; $(".pm", lab).textContent = m ? m[2] : "";
        var cb = $("input", lab); cb.checked = picked.indexOf(name) > -1;
        cb.addEventListener("change", function () { var at = picked.indexOf(name); if (cb.checked && at < 0) picked.push(name); if (!cb.checked && at > -1) picked.splice(at, 1); upd(); });
        li.appendChild(lab); list.appendChild(li);
      });
    }
    function word(n) { var a = n % 10, b = n % 100; return n + (a === 1 && b !== 11 ? " позиция" : a >= 2 && a <= 4 && (b < 10 || b >= 20) ? " позиции" : " позиций"); }
    var pill = d.createElement("a"); pill.href = "#req"; pill.className = "pick"; pill.innerHTML = '<b class="num"></b><span>К запросу →</span>'; d.body.appendChild(pill);
    function upd() {
      $("#reqN").textContent = word(picked.length);
      $("#reqList").textContent = picked.length ? picked.join(" · ") : "Отметьте продукцию в списке выше";
      $("#reqVal").value = picked.join("; ");
      $("b", pill).textContent = word(picked.length);
      pill.classList.toggle("has", picked.length > 0);
    }
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        if (t.dataset.g === grp) return; grp = t.dataset.g;
        tabs.forEach(function (x) { x.setAttribute("aria-selected", x === t); }); render();
        if (ph) { ph.classList.add("sw"); setTimeout(function () { ph.src = PH[grp][0]; ph.alt = PH[grp][1]; ph.onload = function () { ph.classList.remove("sw"); }; }, 250); }
      });
      t.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var o = tabs[(tabs.indexOf(t) + 1) % 2]; o.focus(); o.click(); } });
    });
    var inView = false, sec = $("#catalog"), req = $("#req");
    K.onView && K.onView(sec, function (v) { inView = v; pill.classList.toggle("vis", v && !reqIn); });
    var reqIn = false; K.onView && K.onView(req, function (v) { reqIn = v; pill.classList.toggle("vis", inView && !v); });
    render(); upd();
  }

  /* ---------- бегущая строка по скорости ---------- */
  function marquee() {
    var m = $("#marq"); if (!m) return;
    var names = []; DATA.salmon.concat(DATA.ground).forEach(function (n) { var w = n.split(/[\s(]/)[0]; if (names.indexOf(w) < 0 && !/^(Молоки|Икра|Печень|Калтык|Желудки|Головы)$/.test(w)) names.push(w); });
    var html = names.map(function (n) { return "<span>" + n + "</span>"; }).join(""); m.innerHTML = html + html;
    if (R) return;
    var x = 0, v = 0, w = 0, lastY = scrollY;
    K.raf(m, function (t, dt) { w = w || m.scrollWidth / 2; var dy = scrollY - lastY; lastY = scrollY; v += (dy * .25 - v) * .1; x -= (.6 + Math.abs(v)) * dt * .06; if (x < -w) x += w; m.style.transform = "translateX(" + x.toFixed(1) + "px)"; }, 60);
  }

  /* ---------- прочие scroll-сцены ---------- */
  function scrolly() {
    var pr = $(".progress i");
    addEventListener("scroll", function () { var h = root.scrollHeight - innerHeight; pr.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; }, { passive: true });
    $$(".cap-row").forEach(function (r) { r.style.setProperty("--v", r.dataset.v / 150 * 100); });
    if (!G || !window.ScrollTrigger || R) return;
    G.from(".cap-row i b", { scaleX: 0, duration: 1.6, stagger: .15, ease: "expo.out", scrollTrigger: { trigger: "#capRows", start: "top 85%" } });
    G.to(".hero-ph img", { yPercent: 8, scale: 1.06, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    var gal = $("#gal");
    if (gal) {
      $(".gal").style.overflow = "hidden";
      G.fromTo(gal, { x: function () { return innerWidth * .1; } }, { x: function () { return -(gal.scrollWidth - innerWidth) - innerWidth * .05; }, ease: "none", scrollTrigger: { trigger: ".gal", start: "top bottom", end: "bottom top", scrub: .5, invalidateOnRefresh: true } });
    }
    $$(".about-ph img, .work-ph img").forEach(function (im) { G.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
  }

  function start() { intro(); netScene(); catalog(); marquee(); scrolly(); }
  if (window.KIT) start(); else d.addEventListener("kit:ready", start);
})();
