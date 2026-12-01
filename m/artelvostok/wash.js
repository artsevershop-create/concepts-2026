/* «Промывка»: песок на canvas поверх реального фото, смывается курсором/пальцем/кнопкой.
   Механика Scratch Card (21st.dev): стирание destination-out, брызги-частицы, авто-раскрытие по порогу — перенесена в vanilla. */
(function () {
  "use strict";
  var fig = document.getElementById("wash"); if (!fig) return;
  var box = fig.querySelector(".pan-box"), sand = box.querySelector(".sand"), spray = box.querySelector(".spray"), ghost = box.querySelector(".ghost");
  var sc = sand.getContext("2d"), fc = spray.getContext("2d");
  var meter = fig.querySelector(".meter b"), btn = fig.querySelector("[data-wash]");
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var W = 0, H = 0, DPR = 1, CW = 0, done = false, pct = 0, passN = 0, log = [], parts = [], grid = null, gw = 0, gh = 0, mTimer = 0, busy = false;
  var THRESH = 0.5;

  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function paintSand() {
    var r = rng(1971), i, x, y, s;
    sc.globalCompositeOperation = "source-over"; sc.globalAlpha = 1;
    var g = sc.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#A8977A"); g.addColorStop(.6, "#8C7B60"); g.addColorStop(1, "#74654F"); sc.fillStyle = g; sc.fillRect(0, 0, W, H);
    var cols = ["#b5a383", "#8a7758", "#c9b893", "#5f513e", "#a48f6c", "#7c6a4f", "#d6c7a4", "#695a44"], n = Math.round(W * H / 24);
    for (i = 0; i < n; i++) { sc.fillStyle = cols[(r() * cols.length) | 0]; s = (0.7 + r() * 1.9) * DPR; sc.fillRect(r() * W, r() * H, s, s); }
    for (i = 0; i < n / 160; i++) { // галька
      x = r() * W; y = r() * H; s = (3 + r() * 7) * DPR;
      sc.fillStyle = cols[(r() * cols.length) | 0]; sc.beginPath(); sc.ellipse(x, y, s, s * (0.6 + r() * 0.3), r() * 3, 0, 7); sc.fill();
      sc.fillStyle = "rgba(255,248,230,.22)"; sc.beginPath(); sc.ellipse(x - s * .3, y - s * .3, s * .35, s * .2, 0, 0, 7); sc.fill();
    }
    for (i = 0; i < 22; i++) { sc.fillStyle = "#d8b257"; s = (0.8 + r() * 1.2) * DPR; sc.fillRect(r() * W, r() * H, s, s); } // редкие знаки
  }
  function stamp(x, y, rad, fx) {
    sc.globalAlpha = 0.035; sc.fillStyle = "#3b2f20"; sc.beginPath(); sc.arc(x, y, rad * 1.35, 0, 7); sc.fill(); // мокрый край
    sc.globalCompositeOperation = "destination-out";
    sc.globalAlpha = 0.2; sc.beginPath(); sc.arc(x, y, rad, 0, 7); sc.fill();
    for (var k = 0; k < 3; k++) { var a = Math.random() * 6.3, d = Math.random() * rad * .45; sc.globalAlpha = 0.26; sc.beginPath(); sc.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rad * (0.35 + Math.random() * .3), 0, 7); sc.fill(); }
    sc.globalAlpha = 1; sc.globalCompositeOperation = "source-over";
    if (log.length < 8000) log.push([x / W, y / H]);
    if (fx && !REDUCED && parts.length < 70) for (var j = 0; j < 2; j++) {
      var ang = Math.random() * 6.3, v = (0.6 + Math.random() * 1.6) * DPR;
      parts.push({ x: x, y: y, vx: Math.cos(ang) * v * 2.2, vy: Math.sin(ang) * v * 1.4 - DPR, life: 0, max: 450 + Math.random() * 400, r: (0.8 + Math.random() * 1.8) * DPR, c: Math.random() < .6 ? "232,240,240" : "150,138,112" });
    }
  }
  var lx = -1, ly = -1;
  function washTo(x, y, fx) {
    var rad = Math.max(W, H) * 0.055;
    if (lx < 0) { stamp(x, y, rad, fx); lx = x; ly = y; return; }
    var dx = x - lx, dy = y - ly, dist = Math.hypot(dx, dy), steps = Math.max(1, Math.ceil(dist / (rad * .35)));
    for (var i = 1; i <= steps; i++) stamp(lx + dx * i / steps, ly + dy * i / steps, rad, fx && i % 2 === 0);
    lx = x; ly = y; queueMeasure();
  }
  function queueMeasure() { if (!mTimer) mTimer = setTimeout(measure, 300); }
  function measure() {
    mTimer = 0; if (!W || done) return;
    var data = sc.getImageData(0, 0, W, H).data, step = Math.max(4, Math.floor(W / 110)), c = 0, t = 0;
    gw = Math.ceil(W / step); gh = Math.ceil(H / step); grid = new Uint8Array(gw * gh);
    for (var y = 0, gy = 0; y < H; y += step, gy++) for (var x = 0, gx = 0; x < W; x += step, gx++) { t++; if (data[(y * W + x) * 4 + 3] < 60) { c++; grid[gy * gw + gx] = 1; } }
    pct = c / t; meter.textContent = Math.round(pct * 100) + "%";
    if (pct >= THRESH) finish();
  }
  function finish() {
    if (done) return; done = true; meter.textContent = "100%";
    sand.style.transition = REDUCED ? "none" : "opacity 1.4s cubic-bezier(.22,1,.36,1)"; sand.style.opacity = "0";
    fig.classList.add("washed"); setLabel("Засыпать снова");
  }
  function reset() {
    done = false; pct = 0; passN = 0; log = []; grid = null; lx = ly = -1; meter.textContent = "0%";
    sand.style.transition = "none"; sand.style.opacity = "1"; fig.classList.remove("washed"); paintSand(); setLabel("Промыть лотком");
  }
  function setLabel(t) { if (window.AV && AV.roll) AV.roll(btn, t); else btn.textContent = t; }

  function size() {
    var r = box.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
    if (Math.abs(r.width - CW) < 2 && W) return true;
    CW = r.width; DPR = Math.min(2, devicePixelRatio || 1);
    W = sand.width = spray.width = Math.round(r.width * DPR); H = sand.height = spray.height = Math.round(r.height * DPR);
    paintSand(); var old = log; log = []; var rad = Math.max(W, H) * 0.055;
    old.forEach(function (p) { stamp(p[0] * W, p[1] * H, rad, false); });
    if (done) sand.style.opacity = "0"; else measure();
    return true;
  }

  // ведение рукой
  function local(e) { var r = box.getBoundingClientRect(); return [(e.clientX - r.left) * DPR, (e.clientY - r.top) * DPR]; }
  var down = false;
  box.addEventListener("pointerdown", function (e) { down = true; lx = -1; if (e.pointerType !== "mouse") { var p = local(e); washTo(p[0], p[1], true); } });
  box.addEventListener("pointermove", function (e) {
    if (done || busy) return;
    if (e.pointerType === "mouse" ? !FINE && !down : !down) return;
    var p = local(e); washTo(p[0], p[1], true);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { box.addEventListener(t, function () { down = false; lx = -1; }); });

  // автоматический проход лотком (кнопка, вход hero)
  function sweep(path, dur, cb) {
    if (!W && !size()) { cb && cb(); return; }
    busy = true; lx = -1;
    if (REDUCED) { for (var i = 0; i <= 60; i++) { var q = path(i / 60); washTo(q[0] * W, q[1] * H, false); } busy = false; lx = -1; measure(); cb && cb(); return; }
    var t0 = performance.now(); ghost.style.opacity = "1";
    (function f(now) {
      var t = Math.min(1, (now - t0) / dur), q = path(t), e = 1 - Math.pow(1 - t, 2);
      q = path(e); washTo(q[0] * W, q[1] * H, true);
      ghost.style.transform = "translate(" + (q[0] * CW).toFixed(1) + "px," + (q[1] * H / DPR).toFixed(1) + "px) rotate(" + (Math.sin(e * 18) * 8).toFixed(1) + "deg)";
      if (t < 1) requestAnimationFrame(f); else { ghost.style.opacity = "0"; busy = false; lx = -1; measure(); cb && cb(); }
    })(t0);
  }
  function intro(cb) {
    sweep(function (t) { return [0.06 + 0.88 * t, 0.52 + 0.2 * Math.sin(t * Math.PI * 3)]; }, 2000, function () {
      sweep(function (t) { return [0.94 - 0.8 * t, 0.42 + 0.16 * Math.sin(t * Math.PI * 2.5 + 1)]; }, REDUCED ? 0 : 1200, cb);
    });
  }
  function pass() {
    if (done) { reset(); return; }
    if (busy) return;
    var b = passN++ % 4;
    sweep(function (t) { var row = (b + 0.5) / 4, k = t * 6, x = k % 2 < 1 ? k % 1 : 1 - k % 1; return [0.03 + 0.94 * x, row + 0.2 * (t - .5)]; }, 1500);
  }
  btn.addEventListener("click", pass);

  // брызги и блики золота: один цикл, засыпает вне экрана
  var glints = []; for (var i = 0; i < 14; i++) glints.push({ x: Math.random(), y: 0.3 + Math.random() * 0.65, ph: Math.random() * 6.3, sp: 0.5 + Math.random() * 0.7 });
  function draw(t, dt) {
    if (!W) return;
    fc.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.life += dt || 16; if (p.life > p.max) { parts.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.vy += 0.12 * DPR; var a = 1 - p.life / p.max;
      fc.fillStyle = "rgba(" + p.c + "," + (a * .8).toFixed(2) + ")"; fc.beginPath(); fc.arc(p.x, p.y, p.r, 0, 7); fc.fill();
    }
    if (pct < 0.08 && !done) return;
    glints.forEach(function (g) {
      if (!done && grid) { var gx = Math.min(gw - 1, (g.x * gw) | 0), gy = Math.min(gh - 1, (g.y * gh) | 0); if (!grid[gy * gw + gx]) return; }
      var a = Math.max(0, Math.sin(t / 1000 * g.sp + g.ph)); if (a < .05) return;
      var x = g.x * W, y = g.y * H, s = (5 + 7 * a) * DPR;
      fc.strokeStyle = "rgba(255,246,214," + (a * .85).toFixed(2) + ")"; fc.lineWidth = 1.2 * DPR;
      fc.beginPath(); fc.moveTo(x - s, y); fc.lineTo(x + s, y); fc.moveTo(x, y - s); fc.lineTo(x, y + s); fc.stroke();
    });
  }
  function boot() {
    size();
    if ("ResizeObserver" in window) new ResizeObserver(function () { size(); }).observe(box); else addEventListener("resize", size);
    if (window.KIT && KIT.raf) KIT.raf(box, draw, 30);
  }
  window.WASH = { intro: intro, pass: pass, reset: reset, boot: boot, get pct() { return pct; }, get done() { return done; } };
  boot();
})();
