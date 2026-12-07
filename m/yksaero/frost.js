/* Морозное стекло над реальным фото аэровокзала: иней нарастает от краёв (вход ≤ 2,6 с),
   под курсором/пальцем оттаивает и через ~2 с снова намерзает. Окно у вывески остаётся прозрачным.
   Слои: tex (размытое фото + дымка + кристаллы) × dens (плотность инея) − thaw (оттаявшее).
   Цикл спит, когда нечего менять; reduced motion — один статичный кадр. */
(function () {
  "use strict";
  var hero = document.querySelector(".hero"), cv = hero && hero.querySelector(".hero-frost"); if (!cv) return;
  var img = hero.querySelector(".hero-ph img"), ctx = cv.getContext("2d");
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, S = 4, tex, dens, thaw, edge, brush, raf = 0, phase = "idle", t0 = 0, quiet = 0, lastX = -1, lastY = -1, visible = true;
  var mk = function (w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
  var rnd = (function (s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(7);   // стабильный узор

  /* где окно: у вывески на фото (доли ширины/высоты героя) и где текст (там иней плотный) */
  function layout() {
    var m = innerWidth <= 760;
    return m ? { wx: .5, wy: .42, rx: .64, ry: .36 } : { wx: .69, wy: .3, rx: .27, ry: .26 };   // на телефоне холст = только фото
  }
  function coverRect(iw, ih, w, h, px, py) { var s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s; return [(w - dw) * px, (h - dh) * py, dw, dh]; }

  function build() {
    var r = cv.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
    var dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = cv.width = Math.round(r.width * dpr); H = cv.height = Math.round(r.height * dpr);
    var L = layout(), pos = getComputedStyle(img).objectPosition.split(" ").map(function (v) { return parseFloat(v) / 100 || .5; });
    // 1. размытое фото: уменьшение и обратное растяжение
    tex = mk(W, H); var t = tex.getContext("2d"), sm = mk(W / 14, H / 14), s2 = sm.getContext("2d");
    var cr = coverRect(img.naturalWidth || 1920, img.naturalHeight || 1280, sm.width, sm.height, pos[0], pos[1]);
    s2.drawImage(img, cr[0], cr[1], cr[2], cr[3]);
    t.imageSmoothingQuality = "high"; t.drawImage(sm, 0, 0, W, H);
    // 2. холодная дымка
    t.fillStyle = "rgba(240,245,248,.66)"; t.fillRect(0, 0, W, H);
    // 3. кристаллы-папоротники от краёв
    t.lineCap = "round";
    function fern(x, y, a, len, d) {
      if (d < 0 || len < 2) return;
      var x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
      t.strokeStyle = "rgba(255,255,255," + (0.16 + d * .07) + ")"; t.lineWidth = (0.45 + d * .22) * dpr;
      t.beginPath(); t.moveTo(x, y); t.lineTo(x2, y2); t.stroke();
      for (var k = 1; k <= 2; k++) { var q = k / 3, bx = x + (x2 - x) * q, by = y + (y2 - y) * q, bl = len * (.42 - q * .08);
        fern(bx, by, a + 1.05, bl, d - 1); fern(bx, by, a - 1.05, bl, d - 1); }
      fern(x2, y2, a + (rnd() - .5) * .5, len * .62, d - 1);
    }
    var n = Math.round((W + H) / (26 * dpr));
    for (var i = 0; i < n; i++) {
      var side = rnd(), x, y, a, L0 = (40 + rnd() * 90) * dpr;
      if (side < .3) { x = rnd() * W; y = H + 4; a = -Math.PI / 2 + (rnd() - .5); }
      else if (side < .5) { x = -4; y = rnd() * H; a = (rnd() - .5); }
      else if (side < .7) { x = W + 4; y = rnd() * H; a = Math.PI + (rnd() - .5); }
      else if (side < .82) { x = rnd() * W; y = -4; a = Math.PI / 2 + (rnd() - .5); }
      else { x = rnd() * W; y = rnd() * H; a = rnd() * 6.28; L0 *= .5; }
      fern(x, y, a, L0, 3);
    }
    var fl = radial(64, [[0, .5], [1, 0]]); for (i = 0; i < 46; i++) { var fr = (60 + rnd() * 160) * dpr; t.globalAlpha = .35; t.drawImage(fl, rnd() * W - fr, rnd() * H - fr, fr * 2, fr * 2); } t.globalAlpha = 1;
    for (i = 0; i < W * H / (900 * dpr * dpr); i++) { t.fillStyle = "rgba(255,255,255," + (rnd() * .5).toFixed(2) + ")"; t.fillRect(rnd() * W, rnd() * H, dpr * (rnd() < .9 ? 1 : 2), dpr); }
    // 4. плотность: везде 1, прозрачное окно у вывески (кисть-картинка с destination-out, не градиент)
    var dw = Math.round(W / S), dh = Math.round(H / S);
    dens = mk(dw, dh); var d = dens.getContext("2d"); d.fillStyle = "#fff"; d.fillRect(0, 0, dw, dh);
    var win = radial(256, [[0, 1], [.55, .96], [1, 0]]);
    d.globalCompositeOperation = "destination-out";
    d.drawImage(win, (L.wx - L.rx) * dw, (L.wy - L.ry) * dh, L.rx * 2 * dw, L.ry * 2 * dh);
    // оттаявшее и рамка «края раньше центра» для входа
    thaw = mk(dw, dh);
    edge = mk(dw, dh); var e = edge.getContext("2d"); e.fillStyle = "rgba(255,255,255,.22)"; e.fillRect(0, 0, dw, dh);
    var eb = radial(256, [[0, 0], [.6, .35], [1, 1]]); e.globalCompositeOperation = "source-over"; // рамка
    e.fillStyle = "#fff"; [[0, 0, dw, dh * .08], [0, dh * .92, dw, dh * .08], [0, 0, dw * .06, dh], [dw * .94, 0, dw * .06, dh]].forEach(function (b) { e.fillRect(b[0], b[1], b[2], b[3]); });
    e.globalAlpha = .6; e.drawImage(eb, -dw * .2, -dh * .2, dw * 1.4, dh * 1.4); e.globalAlpha = 1;
    brush = radial(128, [[0, 1], [.5, .7], [1, 0]]);
    return true;
  }
  function radial(sz, stops) { var c = mk(sz, sz), g = c.getContext("2d"), gr = g.createRadialGradient(sz / 2, sz / 2, 0, sz / 2, sz / 2, sz / 2); stops.forEach(function (s) { gr.addColorStop(s[0], "rgba(255,255,255," + s[1] + ")"); }); g.fillStyle = gr; g.fillRect(0, 0, sz, sz); return c; }

  function compose() {
    ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, W, H);
    ctx.drawImage(tex, 0, 0);
    ctx.globalCompositeOperation = "destination-in"; ctx.drawImage(dens, 0, 0, W, H);
    ctx.globalCompositeOperation = "destination-out"; ctx.drawImage(thaw, 0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
  }
  function tick(now) {
    raf = 0; var tc = thaw.getContext("2d");
    if (phase === "enter") {   // иней нарастает от краёв к центру
      var k = Math.min(1, (now - t0) / 2400);
      tc.globalCompositeOperation = "destination-out"; tc.globalAlpha = .09; tc.drawImage(edge, 0, 0); tc.globalAlpha = 1;
      if (k >= 1) { tc.clearRect(0, 0, thaw.width, thaw.height); phase = "idle"; }
    } else if (phase === "melt") {   // оттаявшее снова замерзает
      tc.globalCompositeOperation = "destination-out"; tc.fillStyle = "rgba(0,0,0,.022)"; tc.fillRect(0, 0, thaw.width, thaw.height);
      if (now - quiet > 3800) { tc.clearRect(0, 0, thaw.width, thaw.height); phase = "idle"; }
    }
    tc.globalCompositeOperation = "source-over";
    compose();
    if (phase !== "idle" && visible && !(window.KIT && KIT.still)) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(tick); }

  function thawAt(cx, cy, big) {
    var r = cv.getBoundingClientRect(), x = (cx - r.left) / r.width * thaw.width, y = (cy - r.top) / r.height * thaw.height;
    if (x < 0 || y < 0 || x > thaw.width || y > thaw.height) return;
    var tc = thaw.getContext("2d"), R = (big ? 80 : 58) * (thaw.width / r.width) * (r.width < 700 ? .8 : 1);
    // мазок вдоль пути курсора, чтобы след был сплошным
    var steps = lastX < 0 ? 1 : Math.min(12, Math.ceil(Math.hypot(x - lastX, y - lastY) / (R * .35)) || 1);
    for (var i = 1; i <= steps; i++) { var px = lastX < 0 ? x : lastX + (x - lastX) * i / steps, py = lastY < 0 ? y : lastY + (y - lastY) * i / steps; tc.globalAlpha = .8; tc.drawImage(brush, px - R, py - R, R * 2, R * 2); }
    tc.globalAlpha = 1; lastX = x; lastY = y;
    if (phase !== "enter") phase = "melt"; quiet = performance.now(); wake();
  }

  function start() {
    if (!build()) return;
    var tc = thaw.getContext("2d");
    if (RM) { compose(); hero.classList.add("frost-on"); return; }
    tc.fillStyle = "#fff"; tc.fillRect(0, 0, thaw.width, thaw.height);   // вначале стекло чистое
    compose(); hero.classList.add("frost-on"); phase = "enter"; t0 = performance.now(); wake();
  }
  if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, { once: true });

  if (!RM) {
    hero.addEventListener("pointermove", function (e) { if (thaw) thawAt(e.clientX, e.clientY, e.pointerType !== "mouse"); }, { passive: true });
    hero.addEventListener("pointerdown", function (e) { if (thaw) { lastX = lastY = -1; thawAt(e.clientX, e.clientY, true); } }, { passive: true });
    hero.addEventListener("pointerleave", function () { lastX = lastY = -1; });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && phase !== "idle") wake(); }).observe(hero);
  }
  var rt = 0; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (build()) { if (phase === "enter") phase = "idle"; compose(); } }, 200); });
  window.FROST = { state: function () { return { phase: phase, W: W, H: H, raf: !!raf }; } };
})();
