/* Физика зерна: бобы сыплются сверху и заполняют силуэт продукта (масло → шрот → изолят), курсор/палец их расталкивает.
   Модель: гравитация при падении + пружина к целевой точке внутри силуэта + отталкивание от указателя + лёгкое взаимное расталкивание соседей по сетке.
   shortcut: не честная твердотельная физика, а пружины к целевым точкам — для 600–900 бобов на 60 fps этого достаточно. */
(function () {
  "use strict";
  var hero = document.querySelector(".hero"), cv = hero && hero.querySelector(".beans");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d"), KIT = window.KIT || {}, RM = matchMedia("(prefers-reduced-motion: reduce)");
  var tabs = [].slice.call(hero.querySelectorAll("[data-shape]")), foot = hero.querySelector(".hero-foot"), side = hero.querySelector(".hero-side");
  var DPR = Math.min(2, window.devicePixelRatio || 1), W = 0, H = 0, beans = [], shape = 0, auto = true, sprites = [], R = 6;
  var cycled = false, started = false, ready = false, ptr = { x: -9999, y: -9999, on: false }, running = false, raf = 0, last = 0, autoT = 0, visible = true, settled = 0;

  /* силуэты в своих координатах: [ширина, высота, рисующая функция] */
  function zig(p, x0, x1, y, n, h) { var s = (x1 - x0) / n; p.moveTo(x0, y); for (var i = 0; i < n; i++) { p.lineTo(x0 + s * (i + .5), y - h); p.lineTo(x0 + s * (i + 1), y); } }
  var SHAPES = [
    [100, 250, function (p) { // бутылка масла
      p.moveTo(40, 22); p.lineTo(40, 46); p.bezierCurveTo(40, 60, 10, 66, 10, 96); p.lineTo(10, 132); p.quadraticCurveTo(18, 148, 10, 164);
      p.lineTo(10, 234); p.quadraticCurveTo(10, 250, 26, 250); p.lineTo(74, 250); p.quadraticCurveTo(90, 250, 90, 234); p.lineTo(90, 164);
      p.quadraticCurveTo(82, 148, 90, 132); p.lineTo(90, 96); p.bezierCurveTo(90, 66, 60, 60, 60, 46); p.lineTo(60, 22); p.closePath();
      p.rect(36, 2, 28, 18); }],
    [120, 150, function (p) { // мешок шрота
      p.moveTo(26, 30); p.quadraticCurveTo(12, 10, 24, 2); p.quadraticCurveTo(40, 14, 60, 12); p.quadraticCurveTo(80, 14, 96, 2); p.quadraticCurveTo(108, 10, 94, 30);
      p.quadraticCurveTo(120, 76, 116, 124); p.quadraticCurveTo(114, 148, 92, 150); p.lineTo(28, 150); p.quadraticCurveTo(6, 148, 4, 124); p.quadraticCurveTo(0, 76, 26, 30); p.closePath(); }],
    [110, 150, function (p) { // пакет-дойпак изолята
      zig(p, 8, 102, 16, 9, 6); p.lineTo(102, 126); p.quadraticCurveTo(102, 146, 84, 148); p.quadraticCurveTo(55, 140, 26, 148); p.quadraticCurveTo(8, 146, 8, 126); p.closePath(); }]
  ];

  function sprite(r, k, ang) { // один боб: овал с бликом и рубчиком
    var c = document.createElement("canvas"), s = Math.ceil(r * 2.6 * DPR), g = c.getContext("2d"); c.width = c.height = s; g.scale(DPR, DPR);
    var m = s / DPR / 2, rx = r * 1.08, ry = r * .86; g.translate(m, m); g.rotate(ang);
    var gr = g.createRadialGradient(-rx * .35, -ry * .4, 1, 0, 0, rx * 1.1);
    var tone = [["#F7E6B8", "#DDB76B", "#9C7838"], ["#F2DDA6", "#D3AA5C", "#8E6B30"], ["#FAEBC4", "#E3C27A", "#A5823F"]][k % 3];
    gr.addColorStop(0, tone[0]); gr.addColorStop(.55, tone[1]); gr.addColorStop(1, tone[2]);
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill();
    g.strokeStyle = "rgba(94,69,14,.55)"; g.lineWidth = Math.max(1, r * .18); g.lineCap = "round";
    g.beginPath(); g.moveTo(-rx * .35, -ry * .15); g.quadraticCurveTo(0, -ry * .42, rx * .35, -ry * .15); g.stroke();
    return c;
  }

  function box() { // область силуэта: между шапкой и заголовком
    var mob = W < 900, top = mob ? 150 : 96, fb = foot.getBoundingClientRect().top - hero.getBoundingClientRect().top;
    var bottom = fb - (mob ? 14 : 24), h = Math.max(160, bottom - top);
    var cx = mob ? W / 2 : W * .5;
    if (!mob && side) { var sr = side.getBoundingClientRect(), hr = hero.getBoundingClientRect(); cx = Math.min(W * .5, (sr.left - hr.left) - 40 - 0); cx = Math.min(cx, W * .5); }
    return { cx: cx, top: top, h: h };
  }

  function targets(i) { // точки гексагональной сетки внутри силуэта, снизу вверх
    var S = SHAPES[i], b = box(), sc = b.h / S[1], sw = S[0] * sc, ox = b.cx - sw / 2, oy = b.top;
    var off = document.createElement("canvas"), w = Math.ceil(sw), h = Math.ceil(b.h); off.width = w; off.height = h;
    var g = off.getContext("2d"), p = new Path2D(); S[2](p);
    g.scale(sc, sc); g.fill(p, "nonzero");
    var data = g.getImageData(0, 0, w, h).data, area = 0, i2;
    for (i2 = 3; i2 < data.length; i2 += 16) if (data[i2] > 128) area += 4;
    var N = W < 600 ? 420 : W < 1100 ? 620 : 820, s = Math.sqrt(area / (N * .866)), pts = [];
    R = Math.max(3.2, Math.min(9, s * .5));
    for (var row = 0, y = h - s * .5; y > 0; y -= s * .866, row++) {
      for (var x = (row % 2 ? s : s * .5); x < w; x += s) {
        if (data[((y | 0) * w + (x | 0)) * 4 + 3] > 128) pts.push([ox + x, oy + y]);
      }
    }
    return { pts: pts, path: p, sc: sc, ox: ox, oy: oy };
  }

  var T = null;
  function build(i, pour) {
    T = targets(i); var pts = T.pts;
    if (!sprites.length || sprites.r !== R) { sprites = []; for (var q = 0; q < 24; q++) sprites.push(sprite(R, q % 3, Math.floor(q / 3) * Math.PI / 8)); sprites.r = R; } // 3 оттенка × 8 углов: без поворота холста на каждый боб
    while (beans.length < pts.length) beans.push({ x: 0, y: -50, vx: 0, vy: 0, a: Math.random() * 6.3, va: 0, k: beans.length % 3, mode: 0, d: 0 });
    beans.length = pts.length;
    var now = performance.now();
    // снизу вверх: нижние точки заполняются первыми, как зерно в таре
    beans.forEach(function (b, j) {
      b.tx = pts[j][0]; b.ty = pts[j][1];
      if (pour) {
        b.mode = 1; b.d = now + j * (1500 / pts.length) + Math.random() * 120; // задержка высыпания
        b.x = b.tx + (Math.random() - .5) * 30; b.y = -20 - Math.random() * 120; b.vx = 0; b.vy = 2 + Math.random() * 2;
      } else { b.mode = 0; b.x = b.tx; b.y = b.ty; b.vx = b.vy = 0; }
    });
    settled = 0;
  }

  function spill(next) { // текущие бобы ссыпаются вниз, потом насыпается новый силуэт
    var now = performance.now();
    beans.forEach(function (b) { b.mode = 2; b.d = now + (H - b.y) * .9 + Math.random() * 90; b.vx = (Math.random() - .5) * 2; });
    setTimeout(function () { build(next, true); }, 900);
  }

  function setShape(i, user) {
    if (i === shape && beans.length) return; shape = i; if (user) auto = false;
    tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === i); t.tabIndex = j === i ? 0 : -1; });
    if (RM.matches || KIT.still) { build(i, false); draw(); return; }
    spill(i); wake();
  }

  function step(dt) {
    var now = performance.now(), f = dt / 16.7, moving = 0, pr = W < 900 ? 70 : 110, pr2 = pr * pr;
    for (var j = 0; j < beans.length; j++) {
      var b = beans[j];
      if (b.mode === 1) { // падение до своей точки
        if (now < b.d) { continue; }
        b.vy += .55 * f; b.y += b.vy * f; b.x += (b.tx - b.x) * .06 * f; b.a += .08 * f;
        if (b.y >= b.ty - 2) { b.mode = 0; b.vy *= .25; }
        moving++; continue;
      }
      if (b.mode === 2) { // ссыпаются вниз
        if (now < b.d) { continue; }
        b.vy += .6 * f; b.y += b.vy * f; b.x += b.vx * f; b.a += .1 * f; if (b.y < H + 40) moving++; continue;
      }
      // пружина к цели + затухание
      var ax = (b.tx - b.x) * .045, ay = (b.ty - b.y) * .045;
      if (ptr.on) {
        var dx = b.x - ptr.x, dy = b.y - ptr.y, d2 = dx * dx + dy * dy;
        if (d2 < pr2 && d2 > .01) { var d = Math.sqrt(d2), fo = (1 - d / pr) * 3.2; ax += dx / d * fo; ay += dy / d * fo; b.va += (Math.random() - .5) * .05; }
      }
      b.vx = (b.vx + ax * f) * Math.pow(.84, f); b.vy = (b.vy + ay * f) * Math.pow(.84, f);
      b.x += b.vx * f; b.y += b.vy * f; b.a += b.va * f; b.va *= .92;
      if (Math.abs(b.vx) + Math.abs(b.vy) > .05) moving++;
    }
    return moving;
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    if (T) { // контур силуэта — тонкая золотая линия
      ctx.save(); ctx.translate(T.ox, T.oy); ctx.scale(T.sc, T.sc); ctx.lineWidth = 1.4 / T.sc; ctx.strokeStyle = "rgba(242,220,160,.35)"; ctx.setLineDash([4 / T.sc, 6 / T.sc]); ctx.stroke(T.path); ctx.restore();
    }
    var s = sprites[0] ? sprites[0].width / DPR : 0, h = s / 2, P = Math.PI;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (var j = 0; j < beans.length; j++) {
      var b = beans[j]; if (b.y < -30 || b.y > H + 30) continue;
      var ai = ((Math.round(b.a / P * 8) % 8) + 8) % 8;
      ctx.drawImage(sprites[ai * 3 + b.k], (b.x - h) | 0, (b.y - h) | 0, s, s);
    }
  }

  function loop(t) {
    raf = 0; if (!running) return;
    var dt = Math.min(48, t - (last || t)); last = t;
    var m = step(dt); if (m || settled < 2) draw(); // в покое кадр не перерисовываем
    if (auto && !ptr.on) { autoT += dt; if (autoT > (shape === 0 && !cycled ? 14000 : 9500)) { autoT = 0; cycled = true; setShape((shape + 1) % SHAPES.length, false); } }
    settled = m ? 0 : settled + 1;
    if (settled > 30 && !ptr.on && !auto) { running = false; return; } // всё улеглось — засыпаем
    raf = requestAnimationFrame(loop);
  }
  function wake() { if (RM.matches || KIT.still || !visible || document.hidden) return; settled = 0; if (!running) { running = true; last = 0; } if (!raf) raf = requestAnimationFrame(loop); }
  function sleep() { running = false; cancelAnimationFrame(raf); raf = 0; }

  function resize() {
    var r = hero.getBoundingClientRect(); W = r.width; H = r.height;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    sprites = []; build(shape, false); draw();
  }

  // указатель: мышь и палец
  function pos(e) { var r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; }
  hero.addEventListener("pointermove", function (e) { pos(e); ptr.on = true; wake(); }, { passive: true });
  hero.addEventListener("pointerdown", function (e) { pos(e); ptr.on = true; wake(); }, { passive: true });
  hero.addEventListener("pointerleave", function () { ptr.on = false; });
  hero.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") ptr.on = false; });

  tabs.forEach(function (t, j) {
    t.addEventListener("click", function () { setShape(j, true); });
    t.addEventListener("keydown", function (e) {
      var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault();
      var n = (j + k + tabs.length) % tabs.length; tabs[n].focus(); setShape(n, true);
    });
  });

  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? wake() : sleep(); }).observe(hero);
  document.addEventListener("visibilitychange", function () { document.hidden ? sleep() : wake(); });
  document.addEventListener("kit:still", function () { KIT.still ? sleep() : wake(); });
  RM.addEventListener && RM.addEventListener("change", function () { if (RM.matches) { sleep(); build(shape, false); draw(); } else wake(); });
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 150); });

  // старт: первый силуэт насыпается после шторки
  window.BEANS = { dbg: function () { return { n: beans.length, R: R, run: running, vis: visible, m: beans.slice(0, 3).map(function (b) { return [b.mode, Math.round(b.x), Math.round(b.y), Math.round(b.tx), Math.round(b.ty)]; }) }; }, start: function () { started = true; if (!ready || RM.matches || KIT.still) return; build(shape, true); wake(); }, set: setShape };
  (document.fonts && document.fonts.ready || Promise.resolve()).then(function () {
    resize(); ready = true;
    if (started || !window.gsap) window.BEANS.start();
    else if (!RM.matches) { beans.forEach(function (b) { b.y = -999; b.mode = 1; b.d = 1e15; }); draw(); }
  });
})();
