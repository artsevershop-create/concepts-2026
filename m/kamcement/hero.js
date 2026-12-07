/* Камчатцемент v2 — hero: цементная пыль поднимается от завода на фото и складывается в название; курсор её разгоняет, она оседает обратно.
   Механика частиц-по-глифам — как в m/adk (выборка пикселей текста → цели, пружина, отталкивание от указателя), облик свой. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var hero = d.querySelector(".hero"), cv = d.querySelector(".dust"), h1 = d.querySelector(".hero-h"), img = d.querySelector(".hero-ph img");
  if (!hero || !cv || !h1) return;
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function () { location.reload(); });

  // оркестрованный вход (CSS-переходы): фото раскрывается от центра, затем текст, мешки; ≤ 2,6 с
  function go() { root.classList.add("hero-go"); setTimeout(function () { root.classList.remove("hero-anim", "hero-go"); }, 2900); }
  if (REDUCED) { root.classList.remove("hero-anim"); return; } // при reduced motion — обычный текстовый заголовок, без частиц
  requestAnimationFrame(function () { requestAnimationFrame(go); });

  var ctx = cv.getContext("2d"); if (!ctx) return;
  var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  var COL = ["#36302B", "#4A433D", "#5F574F", "#776E64", "#C24A16"]; // базальт → пепел → лава
  var N = 0, tx, ty, sx, sy, ox, oy, dl, sz, cl, Wd = 0, Ht = 0, T0 = null, settled = false, cache = null, smoke = [], SRC = { x: 0, y: 0 };
  var P = { x: -9999, y: -9999, on: false };
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // точка завода на фото (силосы ≈ 36 % × 72 % кадра 1680×503) с учётом object-fit: cover
  function plantPoint() {
    if (!img) return { x: Wd * .4, y: Ht * .9 };
    var r = img.getBoundingClientRect(), hr = hero.getBoundingClientRect(), nw = img.naturalWidth || 1680, nh = img.naturalHeight || 503;
    var s = Math.max(r.width / nw, r.height / nh), dw = nw * s, dh = nh * s;
    var pos = getComputedStyle(img).objectPosition.split(" "), px = parseFloat(pos[0]) / 100, py = parseFloat(pos[1] || "50") / 100;
    var x0 = r.left + (r.width - dw) * px, y0 = r.top + (r.height - dh) * py;
    return { x: x0 + dw * .357 - hr.left, y: clamp(y0 + dh * .70 - hr.top, r.top - hr.top + 10, r.bottom - hr.top - 10) };
  }

  // выборка пикселей заголовка тем же шрифтом и в той же позиции, что у h1
  function targets() {
    var hr = hero.getBoundingClientRect(), r = h1.getBoundingClientRect(), cs = getComputedStyle(h1);
    var fs = parseFloat(cs.fontSize), txt = h1.textContent.trim().toUpperCase(), sc = fs > 120 ? .5 : 2;
    var W = Math.ceil(r.width * sc) + 4, H = Math.ceil(r.height * sc) + 4, oc = d.createElement("canvas"); oc.width = W; oc.height = H;
    var c = oc.getContext("2d"); c.font = cs.fontWeight + " " + fs * sc + "px " + cs.fontFamily; c.textBaseline = "alphabetic"; c.fillStyle = "#000";
    var m = c.measureText(txt), asc = m.fontBoundingBoxAscent || fs * sc * .9, des = m.fontBoundingBoxDescent || fs * sc * .22;
    var lh = r.height * sc, base = (lh - (asc + des)) / 2 + asc;
    c.fillText(txt, 0, base);
    var data = c.getImageData(0, 0, W, H).data, pts = [], step = 1;
    for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step) if (data[(y * W + x) * 4 + 3] > 150) pts.push(r.left - hr.left + x / sc, r.top - hr.top + y / sc);
    return pts;
  }

  function build() {
    var b = hero.getBoundingClientRect(); Wd = b.width; Ht = b.height;
    if (Wd < 2 || Ht < 2) return false;
    cv.width = Math.round(Wd * DPR); cv.height = Math.round(Ht * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var pts = targets(), n = pts.length / 2, cap = Wd > 900 ? 16000 : 6500, keep = Math.min(n, cap);
    // перемешать и взять keep точек
    var idx = new Uint32Array(n); for (var i = 0; i < n; i++) idx[i] = i;
    for (var k = n - 1; k > 0; k--) { var j = (Math.random() * (k + 1)) | 0, t = idx[k]; idx[k] = idx[j]; idx[j] = t; }
    N = keep; tx = new Float32Array(N); ty = new Float32Array(N); sx = new Float32Array(N); sy = new Float32Array(N); ox = new Float32Array(N); oy = new Float32Array(N); dl = new Float32Array(N); sz = new Float32Array(N); cl = new Uint8Array(N);
    SRC = plantPoint();
    var hr = h1.getBoundingClientRect(), left = hr.left - b.left, span = hr.width || 1, big = Wd > 900;
    var tmp = [];
    for (var q = 0; q < N; q++) { var p = idx[q]; tmp.push({ x: pts[p * 2], y: pts[p * 2 + 1], c: Math.random() < .018 ? 4 : (Math.random() * 4) | 0 }); }
    tmp.sort(function (a, z) { return a.c - z.c; }); // меньше смен цвета при отрисовке
    for (var u = 0; u < N; u++) {
      var o = tmp[u]; tx[u] = o.x; ty[u] = o.y; cl[u] = o.c;
      sx[u] = SRC.x + rnd(-38, 38); sy[u] = SRC.y + rnd(-14, 10);
      dl[u] = .35 + clamp((o.x - left) / span, 0, 1) * .75 + Math.random() * .35; // волна слева направо
      sz[u] = big ? rnd(1.4, 2.4) : rnd(.9, 1.5);
    }
    smoke = []; for (var s = 0; s < 14; s++) smoke.push({ x: 0, y: 0, a: 0, v: rnd(.012, .022), life: rnd(0, 1), w: rnd(0, 6.28) });
    cache = null; settled = false;
    return true;
  }

  function paint(T) {
    var last = -1, active = false;
    for (var i = 0; i < N; i++) {
      var p = clamp((T - dl[i]) / 1.25, 0, 1); if (p <= 0) { active = true; continue; }
      var x, y;
      if (p < 1) { active = true; var e = 1 - Math.pow(1 - p, 3), arc = Math.sin(p * Math.PI); x = sx[i] + (tx[i] - sx[i]) * e + arc * 26 * Math.sin(i); y = sy[i] + (ty[i] - sy[i]) * e - arc * 40; }
      else {
        if (P.on) { var gx = tx[i] + ox[i], gy = ty[i] + oy[i], dx = gx - P.x, dy = gy - P.y, d2 = dx * dx + dy * dy; if (d2 < 5600 && d2 > .01) { var dd = Math.sqrt(d2), f = (1 - dd / 75) * 4.2; ox[i] += dx / dd * f; oy[i] += dy / dd * f + .6; } }
        if (ox[i] || oy[i]) { ox[i] *= .91; oy[i] *= .91; if (Math.abs(ox[i]) + Math.abs(oy[i]) < .05) ox[i] = oy[i] = 0; else active = true; }
        x = tx[i] + ox[i]; y = ty[i] + oy[i];
      }
      if (cl[i] !== last) { ctx.fillStyle = COL[cl[i]]; last = cl[i]; }
      ctx.fillRect(x, y, sz[i], sz[i]);
    }
    return active;
  }

  // тихая жизнь: редкая пыль над заводом, медленно поднимается и тает (цикл ~60 с на частицу)
  function drawSmoke(dt) {
    for (var i = 0; i < smoke.length; i++) {
      var s = smoke[i]; s.life += s.v * dt / 1000;
      if (s.life >= 1) { s.life = 0; s.w = rnd(0, 6.28); }
      var L = s.life, x = SRC.x + Math.sin(L * 5 + s.w) * 14 + L * 40, y = SRC.y - L * 80;
      ctx.fillStyle = "rgba(150,140,128," + (.3 * Math.sin(L * Math.PI)).toFixed(3) + ")";
      ctx.fillRect(x, y, 1.6, 1.6);
    }
  }

  function frame(t, dt) {
    if (!N) return;
    if (T0 === null) T0 = t;
    var T = (t - T0) / 1000;
    ctx.clearRect(0, 0, Wd, Ht);
    if (settled && !P.on && cache) { ctx.drawImage(cache, 0, 0, Wd, Ht); drawSmoke(dt || 16); return; }
    var active = paint(T);
    if (!active && !P.on) { // осело: снимок в кэш, дальше рисуем им
      settled = true; cache = d.createElement("canvas"); cache.width = cv.width; cache.height = cv.height;
      cache.getContext("2d").drawImage(cv, 0, 0);
    } else if (!active) settled = true;
    if (T > 2.4) drawSmoke(dt || 16);
  }

  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = hero.getBoundingClientRect(); P.x = e.clientX - r.left; P.y = e.clientY - r.top;
    var h = h1.getBoundingClientRect(); P.on = e.clientY > h.top - 80 && e.clientY < h.bottom + 80; if (P.on) cache = null;
  }, { passive: true });
  hero.addEventListener("pointerleave", function () { P.on = false; P.x = P.y = -9999; });

  var fontReady = d.fonts && d.fonts.load ? d.fonts.load("800 100px 'Sofia XC'", "КАМЧАТЦЕМЕНТ").catch(function () {}) : Promise.resolve();
  Promise.all([fontReady, img && !img.complete ? new Promise(function (r) { img.addEventListener("load", r, { once: true }); img.addEventListener("error", r, { once: true }); }) : 0]).then(function () {
    if (!build()) return;
    root.classList.add("dust-on");
    if (K.raf) K.raf(cv, frame, 60); else (function loop(t) { frame(t, 16); requestAnimationFrame(loop); })(performance.now());
    var rw = innerWidth, rt;
    addEventListener("resize", function () { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(function () { if (build()) { T0 = -1e9; } }, 200); }); // при смене ширины — сразу собранный заголовок
    window.HERO = { get N() { return N; }, get settled() { return settled; } };
  });
})();
