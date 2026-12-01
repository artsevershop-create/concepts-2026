/* АДК: песчинки складываются в формы (hero-куча и сцена «Из чего сложена АДК»), курсор-песчинка со следом, кнопки с заливкой по направлению входа.
   Механика взята из 21st.dev и переписана на vanilla: Particle Text (выборка пикселей глифов → цели, пружина, отталкивание от указателя),
   Cursor Trail (цепочка пружин с убывающей жёсткостью и размером), Fill Button (копия-заливка, clip-path со стороны входа). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, G = window.gsap, ST = window.ScrollTrigger;
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  // живое переключение reduced motion: проще и надёжнее пересобрать страницу
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function () { location.reload(); });
  if (G && ST) { G.registerPlugin(ST); if (window.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin); }

  var COL = ["#2b2722", "#5b4f40", "#8a7356", "#a88c62", "#b8860f"]; // графит → песок → золото
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ss(t) { return t * t * (3 - 2 * t); }
  function sizeCanvas(c) { var r = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(r.width * DPR)); c.height = Math.max(1, Math.round(r.height * DPR)); return { w: r.width, h: r.height }; }

  /* ---------- указатель для песка (общий) ---------- */
  function pointerFor(el) {
    var p = { x: -9999, y: -9999, on: false };
    el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); p.x = e.clientX - r.left; p.y = e.clientY - r.top; p.on = true; }, { passive: true });
    el.addEventListener("pointerleave", function () { p.on = false; p.x = p.y = -9999; });
    return p;
  }

  /* ---------- hero: песок ссыпается в кучу у края фото ---------- */
  function heroSand() {
    var cv = $(".hero-sand"), hero = $(".hero"), ph = $(".hero-ph"); if (!cv) return null;
    var ctx = cv.getContext("2d"), S, grains = [], stream = [], t0 = -1, started = false, P = pointerFor(hero);
    function build() {
      S = sizeCanvas(cv); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var hr = hero.getBoundingClientRect(), pr = ph.getBoundingClientRect();
      var wide = S.w > 900, base = wide ? S.h - 6 : pr.bottom - hr.top + 44, A = wide ? Math.min(S.h * .3, 270) : 70;
      var x0 = wide ? pr.left - hr.left - 160 : 0, x1 = S.w, cx = wide ? pr.left - hr.left + pr.width * .42 : S.w * .55;
      var wdt = wide ? pr.width * .5 : S.w * .34, N = wide ? 5200 : 1900;
      function hgt(x) { return A * Math.exp(-Math.pow((x - cx) / wdt, 2)) + 10 * Math.exp(-Math.pow((x - cx) / (wdt * 2.2), 2)); }
      grains = [];
      while (grains.length < N) {
        var x = rnd(x0, x1), y = rnd(base - A - 12, base);
        if (y < base - hgt(x)) continue;
        var depth = (base - y) / (A + 10);
        grains.push({ tx: x, ty: y, x: x, y: y, ox: 0, oy: 0, sx: x + rnd(-30, 30), sy: rnd(-S.h * .5, -10), dl: depth * 1.3 + rnd(0, .55), c: Math.random() < .05 ? 4 : (Math.random() * 4) | 0, s: rnd(1.5, 2.8) });
      }
      grains.sort(function (a, b) { return a.c - b.c; });
      stream = []; for (var i = 0; i < 46; i++) stream.push({ x: cx + rnd(-3, 3), y: rnd(pr.bottom - hr.top - 30, base - A), v: rnd(.6, 1) });
      heroSand.peak = { x: cx, top: pr.bottom - hr.top - 30, y: base - A };
      heroSand.prof = { x0: x0, x1: x1, base: base, h: hgt };
      if (REDUCED) grains.forEach(function (g) { g.dl = -1; });
    }
    function draw(t, dt) {
      if (!started && !REDUCED) { ctx.clearRect(0, 0, S.w, S.h); return; }
      if (t0 < 0) t0 = t;
      var T = (t - t0) / 1000, last = -1, pf = heroSand.prof, gr = REDUCED ? 1 : ss(clamp((T - .5) / 2, 0, 1));
      ctx.clearRect(0, 0, S.w, S.h);
      if (gr > 0) { // тело кучи растёт вместе с песчинками
        ctx.fillStyle = "rgba(168,140,98,.42)"; ctx.beginPath(); ctx.moveTo(pf.x0, pf.base + 8);
        for (var px = pf.x0; px <= pf.x1; px += 8) ctx.lineTo(px, pf.base - pf.h(px) * gr * .9);
        ctx.lineTo(pf.x1, pf.base + 8); ctx.fill();
      }
      for (var i = 0; i < grains.length; i++) {
        var g = grains[i], p = REDUCED ? 1 : clamp((T - g.dl) / .85, 0, 1);
        if (p <= 0) continue;
        if (p < 1) { var e = p * p; g.x = g.sx + (g.tx - g.sx) * p; g.y = g.sy + (g.ty - g.sy) * e; }
        else { if (P.on) { var gx = g.tx + g.ox, gy = g.ty + g.oy, dx = gx - P.x, dy = gy - P.y, d2 = dx * dx + dy * dy; if (d2 < 4900 && d2 > .01) { var dd = Math.sqrt(d2), f = (1 - dd / 70) * 5.5; g.ox += dx / dd * f; g.oy += dy / dd * f; } } g.ox *= .9; g.oy *= .9; g.x = g.tx + g.ox; g.y = g.ty + g.oy; }
        if (g.c !== last) { ctx.fillStyle = COL[g.c]; last = g.c; }
        ctx.fillRect(g.x, g.y, g.s, g.s);
      }
      if (!REDUCED && T > 2.2) { // тихая жизнь: тонкая струйка песка на вершину кучи
        ctx.fillStyle = COL[3]; var pk = heroSand.peak;
        for (var j = 0; j < stream.length; j++) { var s = stream[j]; s.y += s.v * dt * .32; if (s.y > pk.y) { s.y = pk.top + rnd(0, 20); s.x = pk.x + rnd(-3, 3); } ctx.fillRect(s.x + Math.sin(s.y * .05) * .8, s.y, 1.4, 1.6); }
      }
    }
    build();
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { var was = started; build(); started = was; if (REDUCED || t0 >= 0) grains.forEach(function (g) { g.dl = -1; }); }, 200); });
    if (K.raf) K.raf(cv, draw, 30); else draw(0, 0);
    return { start: function () { started = true; } };
  }

  /* ---------- сцена: песчинки складываются в формы ---------- */
  function pathScene() {
    var sec = $(".path"), pin = $(".path-pin"), cv = $(".path-sand"); if (!cv) return;
    var ctx = cv.getContext("2d"), S, N, grains = [], states = [], gold = [], s = 0, shown = -1, P = pointerFor(cv);
    var tabs = $$(".steps [data-step]"), phs = $$(".ph"), cnt = $(".path-count b"), NS = tabs.length;
    var WIDE = function () { return innerWidth > 900 && !REDUCED; };
    function box() {
      if (innerWidth > 900) { var ui = $(".phr").getBoundingClientRect(), pr = pin.getBoundingClientRect(); return { x: parseFloat(getComputedStyle(d.body).getPropertyValue("--gutter")) || 40, y: S.h * .3, w: ui.left - pr.left - 80, h: S.h * .44 }; }
      return { x: 16, y: S.h * .1, w: S.w - 32, h: S.h * .8 };
    }
    function textPts(txt, B, n) {
      var oc = d.createElement("canvas"), sc = .5, W = Math.round(B.w * sc), H = Math.round(B.h * sc); oc.width = W; oc.height = H;
      var c = oc.getContext("2d"); if ("fontStretch" in c) c.fontStretch = "ultra-condensed";
      var fs = H * 1.15; c.font = "800 " + fs + "px 'Roboto Flex','Arial Narrow',sans-serif";
      var mw = c.measureText(txt).width; if (mw > W * .98) { fs *= W * .98 / mw; c.font = "800 " + fs + "px 'Roboto Flex','Arial Narrow',sans-serif"; }
      c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, W / 2, H * .54);
      var data = c.getImageData(0, 0, W, H).data, pts = [];
      for (var y = 0; y < H; y += 1) for (var x = 0; x < W; x += 1) if (data[(y * W + x) * 4 + 3] > 140) pts.push([B.x + x / sc, B.y + y / sc]);
      return fill(pts, n, 1.2);
    }
    function fill(pts, n, j) { var out = []; for (var i = pts.length - 1; i > 0; i--) { var k = (Math.random() * (i + 1)) | 0, tmp = pts[i]; pts[i] = pts[k]; pts[k] = tmp; } for (var m = 0; m < n; m++) { var p = pts[m % pts.length]; out.push([p[0] + rnd(-j, j), p[1] + rnd(-j, j)]); } return out; }
    function heap(B, n) { // куча: плотнее у основания
      var pts = [], cx = B.x + B.w / 2, base = B.y + B.h, A = B.h * .95, w = B.w * .3;
      while (pts.length < n) { var x = rnd(B.x, B.x + B.w), hh = A * Math.exp(-Math.pow((x - cx) / w, 2)), y = base - Math.pow(Math.random(), 1.4) * hh; if (hh < 2) continue; pts.push([x, y]); }
      return pts;
    }
    function road(B, n, gm) { // извилистое полотно дороги сверху: тёмное покрытие, золотая прерывистая ось, песчаные обочины
      var pts = [], tall = B.h > B.w, L = tall ? B.h : B.w, hw = Math.min(B.w, B.h) * (tall ? .2 : .15);
      function at(t) { var a = Math.sin(t * Math.PI * 1.8 + .5) * .3; return tall ? [B.x + B.w * (.5 + a), B.y + t * B.h] : [B.x + t * B.w, B.y + B.h * (.5 + a)]; }
      while (pts.length < n) {
        var t = Math.random(), u = rnd(-1.25, 1.25), p = at(t), q = at(Math.min(1, t + .002)), dx = q[0] - p[0], dy = q[1] - p[1], dl = Math.hypot(dx, dy) || 1;
        var au = Math.abs(u), centre = au < .07, dash = Math.floor(t * L / 26) % 2 === 0, shoulder = au > 1;
        if (centre && !dash) continue; if (shoulder && Math.random() < .6) continue;
        gm[pts.length] = centre ? 1 : shoulder ? 0 : 2; pts.push([p[0] - dy / dl * u * hw, p[1] + dx / dl * u * hw]);
      }
      return pts;
    }
    function build() {
      S = sizeCanvas(cv); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      N = S.w > 900 ? 6000 : 2600; var B = box();
      gold = []; for (var k = 0; k < NS; k++) gold.push(new Uint8Array(N));
      states = [heap(B, N), road(B, N, gold[1]), textPts("50,2", B, N), textPts("60–70", B, N), textPts("457", B, N), textPts("513", B, N)];
      for (var i = 0; i < N; i++) { if (Math.random() < .5) gold[4][i] = Math.random() < .2 ? 1 : 0; gold[5][i] = Math.random() < .78 ? 1 : 0; }
      grains = []; for (var g = 0; g < N; g++) grains.push({ d: Math.random(), lift: rnd(10, 70), c: (Math.random() * 4) | 0, s: rnd(1.4, 2.5), ox: 0, oy: 0 });
      dirty = true;
    }
    var dirty = true;
    function draw() {
      if (!states.length) return;
      var i0 = Math.floor(clamp(s, 0, NS - 1)), i1 = Math.min(i0 + 1, NS - 1), f = clamp(s, 0, NS - 1) - i0, A = states[i0], Bs = states[i1], k = Math.round(s), gm = gold[clamp(k, 0, NS - 1)];
      var moving = P.on || (f > .001 && f < .999) || dirty, still = true;
      if (!moving) { for (var q = 0; q < 40; q++) { var gq = grains[(q * 97) % N]; if (Math.abs(gq.ox) + Math.abs(gq.oy) > .2) { still = false; break; } } if (still) return; }
      dirty = false; ctx.clearRect(0, 0, S.w, S.h);
      var last = "";
      for (var i = 0; i < N; i++) {
        var g = grains[i], e = ss(clamp((f - g.d * .4) / .6, 0, 1)), a = A[i], b = Bs[i];
        var x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - Math.sin(e * Math.PI) * g.lift;
        if (P.on) { var dx = x + g.ox - P.x, dy = y + g.oy - P.y, d2 = dx * dx + dy * dy; if (d2 < 6400 && d2 > .01) { var dd = Math.sqrt(d2), fo = (1 - dd / 80) * 6; g.ox += dx / dd * fo; g.oy += dy / dd * fo; } }
        g.ox *= .88; g.oy *= .88;
        var col = gm[i] === 1 ? COL[4] : gm[i] === 2 ? COL[g.c & 1] : COL[g.c]; if (col !== last) { ctx.fillStyle = col; last = col; }
        ctx.fillRect(x + g.ox, y + g.oy, g.s, g.s);
      }
    }
    function ui() {
      var k = clamp(Math.round(s), 0, NS - 1); if (k === shown) return; shown = k;
      tabs.forEach(function (t, i) { t.setAttribute("aria-selected", i === k); t.tabIndex = i === k ? 0 : -1; });
      phs.forEach(function (p, i) { p.classList.toggle("is-on", i === k); });
      cnt.textContent = ("0" + (k + 1)).slice(-2);
    }
    function setS(v) { s = v; dirty = true; ui(); }
    var st = null, tw = null;
    function go(i) {
      i = clamp(i, 0, NS - 1);
      if (st && WIDE()) { var y = st.start + (st.end - st.start) * (i / (NS - 1)); if (K.lenis) K.lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: "smooth" }); return; }
      if (REDUCED || !G) { setS(i); draw(); return; }
      if (tw) tw.kill(); var o = { v: s }; tw = G.to(o, { v: i, duration: 1.1 + Math.abs(i - s) * .15, ease: "power2.inOut", onUpdate: function () { setS(o.v); } });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { go(i); });
      t.addEventListener("keydown", function (e) { var dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!dx) return; e.preventDefault(); var n = clamp(i + dx, 0, NS - 1); tabs[n].focus(); go(n); });
    });
    $$(".path-nav .nb").forEach(function (b) { b.addEventListener("click", function () { go(Math.round(s) + +b.dataset.dir); }); });
    var sx = null; // свайп по сцене на телефоне
    cv.addEventListener("pointerdown", function (e) { sx = e.clientX; });
    cv.addEventListener("pointerup", function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40 && !WIDE()) go(Math.round(s) + (dx < 0 ? 1 : -1)); });
    // шрифт нужен до выборки пикселей цифр
    (d.fonts && d.fonts.load ? Promise.all([d.fonts.load("800 100px 'Roboto Flex'", "0123456789,–")]).catch(function () {}) : Promise.resolve()).then(function () {
      build(); ui();
      if (WIDE() && ST) {
        st = ST.create({ trigger: pin, start: "top top", end: function () { return "+=" + innerHeight * (NS - 1) * .95; }, pin: true, scrub: .6,
          onUpdate: function (self) { var P2 = self.progress * (NS - 1), i = Math.floor(P2), f = P2 - i; setS(Math.min(NS - 1, i + ss(clamp((f - .22) / .56, 0, 1)))); } });
      }
      if (K.raf) K.raf(cv, draw, 60); else draw();
      var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { build(); draw(); }, 200); });
    });
  }

  /* ---------- курсор-песчинка со следом ---------- */
  function cursor() {
    if (!FINE || REDUCED) return;
    var cur = $(".cur"), ring = $(".cur-ring"), lab = $(".cur-ring b"), tc = $(".trail"); if (!cur) return;
    root.classList.add("has-cur");
    var ctx = tc.getContext("2d"), W, H, mx = -100, my = -100, x = -100, y = -100, id = 0, n = 9, tr = [];
    for (var i = 0; i < n; i++) tr.push({ x: -100, y: -100, vx: 0, vy: 0, k: .3 - i * .022, dmp: .62 + i * .02, r: Math.random() * 6 });
    function rs() { W = innerWidth; H = innerHeight; tc.width = W * DPR; tc.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); } rs(); addEventListener("resize", rs);
    function loop() {
      x += (mx - x) * .35; y += (my - y) * .35; cur.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      ctx.clearRect(0, 0, W, H); var px = mx, py = my, move = Math.abs(mx - x) + Math.abs(my - y);
      for (var i = 0; i < n; i++) { var p = tr[i]; p.vx = (p.vx + (px - p.x) * p.k) * p.dmp; p.vy = (p.vy + (py - p.y) * p.k) * p.dmp; p.x += p.vx; p.y += p.vy; move += Math.abs(p.vx) + Math.abs(p.vy);
        var sz = 4.2 * (1 - i / n) + .8; ctx.fillStyle = i % 3 === 2 ? "rgba(201,154,30," + (1 - i / n) + ")" : cur.classList.contains("on-dark") ? "rgba(226,213,187," + (.85 - i / n * .7) + ")" : "rgba(43,39,34," + (.75 - i / n * .6) + ")";
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r + i); ctx.fillRect(-sz / 2, -sz / 2, sz, sz * .8); ctx.restore(); px = p.x; py = p.y; }
      id = move > .3 ? requestAnimationFrame(loop) : 0; // засыпает в покое
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, a = t.closest && t.closest("a,button,[data-cur],label,summary");
      var sand = !a && t.closest && (t.closest(".hero") && !t.closest(".hero-in .hero-cta") || t.closest(".path-sand"));
      var txt = a ? (a.getAttribute("data-cur") || (a.tagName === "BUTTON" ? "" : "Открыть")) : "";
      cur.classList.toggle("is-link", !!a && !a.matches(".hero-ph,.kr-ph,.car-ph") || !!(a && txt)); cur.classList.toggle("is-sand", !!sand);
      cur.classList.toggle("on-dark", !!(t.closest && t.closest('[data-theme="night"],.vac,.belt')));
      if (lab.textContent !== txt) lab.textContent = txt;
    }, { passive: true });
    d.addEventListener("pointerleave", function () { mx = my = -100; });
  }

  /* ---------- кнопки: копия-заливка со стороны входа, перекат текста ---------- */
  function buttons() {
    $$(".roll").forEach(function (r) { var t = r.textContent; r.textContent = ""; var a = d.createElement("span"), b = d.createElement("span"); a.textContent = t; b.textContent = t; b.setAttribute("aria-hidden", "true"); r.append(a, b); });
    $$("[data-fill]").forEach(function (btn) {
      var f = d.createElement("span"); f.className = "fill"; f.setAttribute("aria-hidden", "true");
      var r = $(".roll", btn), ar = $(".arr", btn); f.textContent = r ? r.firstChild.textContent : ""; if (ar) { var c = ar.cloneNode(true); f.appendChild(c); }
      btn.appendChild(f); if (!G || REDUCED) { btn.addEventListener("pointerenter", function () { f.style.clipPath = "inset(0)"; }); btn.addEventListener("pointerleave", function () { f.style.clipPath = ""; }); return; }
      var HID = { top: "inset(0% 0% 100% 0%)", bottom: "inset(100% 0% 0% 0%)", left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)" };
      function side(e) { var b = btn.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; return Math.abs(x) * b.width > Math.abs(y) * b.height ? (x < 0 ? "left" : "right") : (y < 0 ? "top" : "bottom"); }
      btn.addEventListener("pointerenter", function (e) { var sd = side(e); G.fromTo(f, { clipPath: HID[sd] }, { clipPath: "inset(0% 0% 0% 0%)", duration: .45, ease: "power3.out", overwrite: true }); });
      btn.addEventListener("pointerleave", function (e) { G.to(f, { clipPath: HID[side(e)], duration: .4, ease: "power3.out", overwrite: true }); });
      btn.addEventListener("focus", function () { G.to(f, { clipPath: "inset(0% 0% 0% 0%)", duration: .35, overwrite: true }); });
      btn.addEventListener("blur", function () { G.to(f, { clipPath: HID.bottom, duration: .35, overwrite: true }); });
    });
  }

  /* ---------- участки: аккордеон и фото за курсором ---------- */
  function rows() {
    var peek = $(".peek"), img = peek && $("img", peek), px = 0, py = 0, x = 0, y = 0, id = 0;
    $$(".row").forEach(function (row) {
      var h = $(".row-h", row);
      h.addEventListener("click", function () { var o = !row.classList.contains("open"); row.classList.toggle("open", o); h.setAttribute("aria-expanded", o); if (ST) setTimeout(function () { ST.refresh(); }, 600); });
      if (!FINE || REDUCED || !peek) return;
      h.addEventListener("pointerenter", function () { if (img.getAttribute("src") !== row.dataset.peek) img.src = row.dataset.peek; peek.classList.add("on"); });
      h.addEventListener("pointerleave", function () { peek.classList.remove("on"); });
    });
    if (!FINE || REDUCED || !peek) return;
    function loop() { x += (px - x) * .16; y += (py - y) * .16; peek.style.left = x.toFixed(1) + "px"; peek.style.top = y.toFixed(1) + "px"; id = Math.abs(px - x) + Math.abs(py - y) > .3 ? requestAnimationFrame(loop) : 0; }
    $(".rows").addEventListener("pointermove", function (e) { px = e.clientX + 28; py = e.clientY - 110; if (!id) id = requestAnimationFrame(loop); }, { passive: true });
  }

  /* ---------- мелочи: меню-бегунок, прогресс, spotlight, форма ---------- */
  function misc() {
    var bar = $(".progress i"), tick = false;
    function pr() { tick = false; var m = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (m > 0 ? scrollY / m : 0).toFixed(4) + ")"; }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(pr); } }, { passive: true }); pr();
    var nav = $("[data-menu]"), run = $(".runner"), links = $$("[data-menu] a");
    function place(a) { if (!a) { run.classList.remove("on"); return; } run.classList.add("on"); run.style.width = a.offsetWidth - 28 + "px"; run.style.transform = "translateX(" + (a.offsetLeft + 14) + "px)"; links.forEach(function (l) { l.toggleAttribute("aria-current", l === a); }); }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) place(links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]); }); }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) { var t = $(l.hash); if (t) io.observe(t); });
    io.observe($("#top"));
    $$(".card").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); }); });
    $$("form[data-demo-form]").forEach(function (f) {
      f.addEventListener("submit", function (e) {
        if (f.dataset.ok) return; e.preventDefault(); e.stopImmediatePropagation();
        var b = $("button[type=submit]", f), r = $(".roll span", b); b.classList.add("is-busy"); if (r) r.textContent = "Отправляем…";
        setTimeout(function () { f.dataset.ok = 1; b.classList.remove("is-busy"); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true })); }, REDUCED ? 0 : 700);
      }, true);
    });
  }

  /* ---------- вход hero и скролл-эффекты (GSAP) ---------- */
  function motion(sand) {
    var seen = root.classList.contains("seen"); try { sessionStorage.setItem("adk-seen", 1); } catch (e) {}
    var cur = $(".curtain");
    if (!G || REDUCED) { if (cur) cur.style.display = "none"; if (sand) sand.start(); return; }
    var lines = $$(".hero-h .ln").map(function (l) { var s = d.createElement("span"); s.textContent = l.textContent; l.textContent = ""; l.appendChild(s); return s; });
    var tl = G.timeline({ defaults: { ease: "power4.out" } });
    if (!seen && cur) tl.to(cur, { clipPath: "inset(0 0 100% 0)", duration: .6, ease: "power3.inOut", delay: .55 }).set(cur, { display: "none" });
    else if (cur) cur.style.display = "none";
    tl.fromTo(".hero-ph", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", duration: 1.1, ease: "power3.inOut" }, seen ? 0 : "-=.15")
      .fromTo(".hero-ph img", { scale: 1.25 }, { scale: 1.06, duration: 1.6 }, "<")
      .add(function () { if (sand) sand.start(); }, "<.2")
      .fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .12 }, "<.15")
      .fromTo(".kick span", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .06 }, "<.2")
      .fromTo([".hero-lead", ".hero-cta .btn", ".hero-note"], { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .7, stagger: .08 }, "<.25");
    // тихая жизнь: фото чуть следует за мышью
    if (FINE) { var hi = $(".hero-ph img"), qx = G.quickTo(hi, "x", { duration: 1.2 }), qy = G.quickTo(hi, "y", { duration: 1.2 });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -12); }); }
    if (!ST) return;
    G.to(".hero-ph img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.fromTo(".kr-ph img", { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".kr", start: "top bottom", end: "top top", scrub: true } });
    G.fromTo(".kr-ph", { clipPath: "inset(10% 6% 0 6%)" }, { clipPath: "inset(0% 0% 0 0%)", ease: "none", scrollTrigger: { trigger: ".kr", start: "top 90%", end: "top 20%", scrub: true } });
    G.fromTo(".car-ph img", { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".car-ph", start: "top bottom", end: "bottom top", scrub: true } });
    G.fromTo(".car-h span", { xPercent: function (i) { return [-8, 6, -4][i]; } }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: ".car-h", start: "top bottom", end: "center 45%", scrub: true } });
    G.fromTo(".ftr-word", { yPercent: 30, letterSpacing: "-.04em" }, { yPercent: 0, letterSpacing: "0em", ease: "none", scrollTrigger: { trigger: ".ftr", start: "top bottom", end: "bottom bottom", scrub: true } });
    if (window.DrawSVGPlugin && innerWidth > 900) G.fromTo(".tl-line path", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: ".tl", start: "top 75%", end: "bottom 60%", scrub: true } });
  }

  function init() {
    buttons(); misc(); rows(); cursor();
    var sand = heroSand(); motion(sand); pathScene();
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
