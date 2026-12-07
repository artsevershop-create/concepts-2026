/* v2: бегущая строка от скорости прокрутки; сцена «Тяжёлое остаётся» — шлих оседает в лотке промприбора.
   Сцена — функция только от положения прокрутки: стоит прокрутка — стоит картинка, назад — обратно. */
(function () {
  "use strict";
  var d = document, KIT = window.KIT || {};
  var RED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ss = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- бегущая строка ---------- */
  var run = d.querySelector(".run-t");
  if (run && !RED) {
    var x = 0, vis = false, raf = 0, lastY = scrollY, vel = 0, dir = 1, last = performance.now();
    var tick = function (now) {
      raf = 0; if (!vis || d.hidden || KIT.still) return;
      var dt = Math.min(50, now - last); last = now;
      var y = scrollY, dy = y - lastY; lastY = y;
      if (dy) dir = dy > 0 ? 1 : -1;
      vel += (Math.abs(dy) - vel) * 0.1;
      x -= dir * (0.035 + Math.min(vel, 60) * 0.012) * dt;   // база ~35 px/с, быстрее от прокрутки
      var half = run.scrollWidth / 2; if (x < -half) x += half; if (x > 0) x -= half;
      run.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      raf = requestAnimationFrame(tick);
    };
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(run);
    d.addEventListener("kit:still", function () { if (!KIT.still && vis && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } });
  }

  /* ---------- лоток промприбора ---------- */
  var pin = d.querySelector(".proc-pin"), cv = d.querySelector(".sluice");
  if (!pin || !cv) return;
  var ctx = cv.getContext("2d"), steps = [].slice.call(d.querySelectorAll(".steps li"));
  var W = 0, H = 0, dpr = 1;
  /* частицы с фиксированным зерном: одинаковая картина при каждом проходе */
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  var RIFF = [0.30, 0.38, 0.46, 0.54, 0.62, 0.70, 0.78, 0.86];
  var P = []; for (var i = 0; i < 230; i++) { var g = rnd() < 0.2; P.push({ s: 0.36 + rnd() * 0.28, v: 0.7 + rnd() * 0.6, off: (rnd() - 0.5) * 0.7, gold: g, r: g ? 2.6 + rnd() * 1.6 : 1.6 + rnd() * 2.2, stop: RIFF[Math.floor(rnd() * RIFF.length)] + (rnd() - 0.5) * 0.02, tone: rnd() }); }

  function size() {
    var r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (!r.width) return false;
    W = cv.width = Math.round(r.width * dpr); H = cv.height = Math.round(r.height * dpr); return true;
  }
  /* геометрия лотка: наклонный шлюз от барабана вниз вправо */
  function at(u, off) { // u — вдоль шлюза 0..1, off — поперёк −0.5..0.5
    var x0 = 0.30 * W, y0 = 0.36 * H, x1 = 0.93 * W, y1 = 0.70 * H;
    var x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
    return [x - off * 0.035 * W, y + off * 0.1 * H];
  }
  function draw(p) {
    if (!W) return;
    var c = ctx, k = W / 1000; c.clearRect(0, 0, W, H);
    // земля внизу: бурая → зелёная к рекультивации
    var reg = ss(0.84, 0.94, p);
    c.fillStyle = mix("#3B2F1C", "#24563A", reg); c.fillRect(0, 0.84 * H, W, 0.16 * H);
    c.strokeStyle = "rgba(217,174,78,.25)"; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(0, 0.84 * H); c.lineTo(W, 0.84 * H); c.stroke();
    if (reg > 0) { c.fillStyle = "rgba(120,180,120," + (0.9 * reg).toFixed(2) + ")"; for (var t = 0; t < 22; t++) { var tx = (t + 0.5) / 22 * W, th = (10 + (t * 37 % 13)) * k * reg; c.beginPath(); c.moveTo(tx - 5 * k, 0.84 * H); c.lineTo(tx, 0.84 * H - th); c.lineTo(tx + 5 * k, 0.84 * H); c.fill(); } }
    // куча песков у барабана: растёт на вскрыше и подаче, тает при промывке
    var pile = ss(0.02, 0.34, p) * (1 - ss(0.42, 0.74, p) * 0.85);
    if (pile > 0.01) { c.fillStyle = "#8C6E45"; c.beginPath(); c.moveTo(0.03 * W, 0.84 * H); c.quadraticCurveTo(0.14 * W, (0.84 - 0.32 * pile) * H, 0.27 * W, 0.84 * H); c.fill();
      c.fillStyle = "#A8875A"; c.beginPath(); c.moveTo(0.07 * W, 0.84 * H); c.quadraticCurveTo(0.14 * W, (0.84 - 0.22 * pile) * H, 0.22 * W, 0.84 * H); c.fill(); }
    // стойки и барабан-скруббер
    c.strokeStyle = "#5C7A66"; c.lineWidth = 4 * k; c.beginPath();
    [[0.34, 0.40], [0.6, 0.53], [0.86, 0.67]].forEach(function (q) { c.moveTo(q[0] * W, q[1] * H); c.lineTo(q[0] * W, 0.84 * H); }); c.stroke();
    var spin = p * 40, ang = Math.atan2(0.34 * H, 0.63 * W), st0 = at(0, 0);
    c.save(); c.translate(st0[0] - Math.cos(ang) * 0.1 * W, st0[1] - Math.sin(ang) * 0.1 * W); c.rotate(ang);
    var gd = c.createLinearGradient(0, -0.07 * H, 0, 0.07 * H); gd.addColorStop(0, "#C9952E"); gd.addColorStop(0.45, "#F2D88B"); gd.addColorStop(1, "#7A5513");
    c.fillStyle = gd; roundRect(c, -0.11 * W, -0.075 * H, 0.21 * W, 0.15 * H, 12 * k); c.fill();
    c.strokeStyle = "rgba(11,35,24,.55)"; c.lineWidth = 2 * k;
    for (var rb = 0; rb < 7; rb++) { var rx = -0.11 * W + (((rb / 7) + (spin % 1) / 7) % 1) * 0.22 * W; c.beginPath(); c.moveTo(rx, -0.065 * H); c.lineTo(rx, 0.065 * H); c.stroke(); }
    c.restore();
    // шлюз: дно, борта, трафареты
    var a = at(0, -0.5), b = at(1, -0.5), e2 = at(1, 0.5), f = at(0, 0.5);
    c.fillStyle = "#1E3B2B"; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(e2[0], e2[1]); c.lineTo(f[0], f[1]); c.closePath(); c.fill();
    c.strokeStyle = "#D9AE4E"; c.lineWidth = 2.5 * k; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.moveTo(f[0], f[1]); c.lineTo(e2[0], e2[1]); c.stroke();
    c.strokeStyle = "rgba(242,216,139,.7)"; c.lineWidth = 3 * k;
    RIFF.forEach(function (u) { var q1 = at(u, -0.5), q2 = at(u, 0.5); c.beginPath(); c.moveTo(q1[0], q1[1]); c.lineTo(q2[0], q2[1]); c.stroke(); });
    // вода: штрихи вдоль шлюза, сдвиг — от прокрутки
    var water = ss(0.36, 0.44, p) * (1 - ss(0.72, 0.8, p));
    if (water > 0.01) {
      c.strokeStyle = "rgba(150,200,210," + (0.45 * water).toFixed(2) + ")"; c.lineWidth = 1.6 * k;
      for (var w = 0; w < 26; w++) { var u0 = ((w / 26) + p * 6) % 1, o = ((w * 0.37) % 1) - 0.5, s1 = at(u0, o), s2 = at(Math.min(1, u0 + 0.05), o); c.beginPath(); c.moveTo(s1[0], s1[1]); c.lineTo(s2[0], s2[1]); c.stroke(); }
      var tail = at(1, 0); c.fillStyle = "rgba(150,200,210," + (0.25 * water).toFixed(2) + ")"; c.beginPath(); c.ellipse(tail[0] + 0.02 * W, 0.83 * H, 0.06 * W, 0.012 * H, 0, 0, 7); c.fill();
    }
    // частицы: песок уходит с водой, золото остаётся у трафаретов
    var glow = ss(0.64, 0.76, p);
    for (var j = 0; j < P.length; j++) {
      var q = P[j], tt = (p - q.s) / 0.16 * q.v; if (tt <= 0) continue;
      var u = q.gold ? Math.min(tt, q.stop) : tt, alpha = 1;
      if (!q.gold) { if (u > 1) { var fall = u - 1; if (fall > 0.35) continue; var end = at(1, q.off); var px = end[0] + fall * 0.14 * W, py = end[1] + fall * fall * 2.2 * H; alpha = 1 - fall / 0.35; dot(px, py, q.r * k, sand(q.tone), alpha); continue; } }
      var pos = at(u, q.gold ? q.off * 0.8 : q.off);
      if (q.gold) { if (glow > 0) { c.fillStyle = "rgba(255,226,140," + (0.35 * glow).toFixed(2) + ")"; c.beginPath(); c.arc(pos[0], pos[1] - 2 * k, q.r * k * 2.6, 0, 7); c.fill(); } dot(pos[0], pos[1] - 2 * k, q.r * k, "#F2C94C", 1); }
      else dot(pos[0], pos[1] - 2 * k, q.r * k, sand(q.tone), alpha);
    }
  }
  function dot(x, y, r, col, a) { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  function sand(t) { return t < 0.33 ? "#9C8461" : t < 0.66 ? "#B39A72" : "#7E6A4E"; }
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function mix(a, b, t) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), r = (A >> 16) + (((B >> 16) - (A >> 16)) * t), g = ((A >> 8) & 255) + ((((B >> 8) & 255) - ((A >> 8) & 255)) * t), bl = (A & 255) + (((B & 255) - (A & 255)) * t); return "rgb(" + (r | 0) + "," + (g | 0) + "," + (bl | 0) + ")"; }

  var shown = -1, want = 0, rq = 0, curStep = -1;
  function frame() { rq = 0; if (Math.abs(want - shown) < 0.0004) return; shown = want; draw(shown); }
  function onScroll() {
    var r = pin.getBoundingClientRect(), span = pin.offsetHeight - innerHeight; if (span <= 0) return;
    want = clamp(-r.top / span, 0, 1);
    var st = 0; [0.2, 0.36, 0.62, 0.86].forEach(function (b) { if (want >= b) st++; });
    if (st !== curStep) { curStep = st; steps.forEach(function (li, n) { li.classList.toggle("is-on", n === st); }); }
    if (!rq) rq = requestAnimationFrame(frame);
  }
  function setup() {
    if (!size()) return;
    if (RED) { steps.forEach(function (li) { li.classList.add("is-on"); }); draw(0.9); return; }   // статичный кадр: золото осело, земля зелёная
    shown = -1; onScroll();
  }
  setup();
  addEventListener("resize", setup);
  if (!RED) addEventListener("scroll", onScroll, { passive: true });
})();
