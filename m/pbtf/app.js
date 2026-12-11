/* ПБТФ — «Эхолот»: круговой сонар находит четыре косяка, отметки становятся цифрами компании */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var K = window.KIT || {};
  var REDUCED = K.REDUCED != null ? K.REDUCED : matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = K.FINE != null ? K.FINE : matchMedia("(hover:hover) and (pointer:fine)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  var TAU = Math.PI * 2, RAD = Math.PI / 180;

  /* детерминированный шум: одинаковая картинка при каждом заходе */
  var seed = 1930; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function gauss() { return (rnd() + rnd() + rnd() - 1.5) / 1.5; }

  /* ---------- лента флота: копия для бесконечной прокрутки ---------- */
  var track = d.querySelector(".fleet-track");
  if (track && !REDUCED) [].slice.call(track.children).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.querySelector("img").alt = ""; track.appendChild(c); });

  /* ---------- сетка сонара (SVG): кольца дальности, пеленги, шкала ---------- */
  var svg = d.querySelector(".scope-grid"), NS = "http://www.w3.org/2000/svg";
  function el(n, a, t) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; svg.appendChild(e); return e; }
  if (svg) {
    [25, 50, 75].forEach(function (r) { el("circle", { r: r, "class": "g-ring" }); });
    el("circle", { r: 100, "class": "g-edge" });
    el("line", { x1: -100, y1: 0, x2: 100, y2: 0, "class": "g-x" }); el("line", { x1: 0, y1: -100, x2: 0, y2: 100, "class": "g-x" });
    for (var a = 0; a < 360; a += 5) {
      var big = a % 30 === 0, r1 = 101.5, r2 = big ? 106 : 103.5, t = (a - 90) * RAD;
      el("line", { x1: (r1 * Math.cos(t)).toFixed(2), y1: (r1 * Math.sin(t)).toFixed(2), x2: (r2 * Math.cos(t)).toFixed(2), y2: (r2 * Math.sin(t)).toFixed(2), "class": "g-t" + (big ? " big" : "") });
      if (big) el("text", { x: (111.5 * Math.cos(t)).toFixed(2), y: (111.5 * Math.sin(t)).toFixed(2) }, ("00" + a).slice(-3));
    }
  }

  /* ---------- фон: изобаты, рисуются один раз ---------- */
  var dep = d.querySelector(".hero-depth");
  function drawDepth() {
    if (!dep) return; var w = dep.clientWidth, h = dep.clientHeight; if (!w || !h) return;
    dep.width = Math.round(w * DPR); dep.height = Math.round(h * DPR);
    var c = dep.getContext("2d"); c.setTransform(DPR, 0, 0, DPR, 0, 0); c.clearRect(0, 0, w, h);
    seed = 77;
    var ph = [rnd() * 6, rnd() * 6, rnd() * 6];
    for (var k = 0; k < 26; k++) {
      var y0 = -60 + k * (h + 120) / 25;
      c.beginPath();
      for (var x = -10; x <= w + 10; x += 12) {
        var y = y0 + 34 * Math.sin(x * .0034 + ph[0] + k * .21) + 18 * Math.sin(x * .0081 + ph[1] - k * .37) + 9 * Math.sin(x * .017 + ph[2] + k * .9);
        x < 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.strokeStyle = k % 5 === 0 ? "rgba(95,227,203,.13)" : "rgba(95,227,203,.06)"; c.lineWidth = 1; c.stroke();
    }
  }

  /* ---------- сонар ---------- */
  var disc = d.querySelector(".scope-disc"), cv = d.querySelector(".scope-cv"), ctx = cv && cv.getContext("2d");
  var marks = [].slice.call(d.querySelectorAll(".mark"));
  var hud = d.querySelector(".scope-hud"), hudLive = d.querySelector(".hud-live");
  /* цели: угол на экране (0 — восток, по часовой), совпадают с выносками в CSS (вверху ±30°, внизу ±40°, 0,9 R) */
  var TG = [-30, 40, 140, 210].map(function (deg) { return { a: deg * RAD, r: .9 }; });
  var noise = [], school = [], S = 0, R = 0, ptr = null;
  seed = 1930;
  for (var i = 0; i < 170; i++) noise.push({ a: rnd() * TAU, r: .12 + .86 * Math.sqrt(rnd()), s: .6 + rnd() * 1.1 });
  TG.forEach(function (g, gi) { for (var j = 0; j < 22; j++) school.push({ g: gi, dx: gauss() * .055, dy: gauss() * .035, s: .8 + rnd() * 1.4, p: rnd() * TAU }); });
  /* «дно»: неровная дуга эха у края */
  var bottom = []; for (i = 0; i < 90; i++) bottom.push(.955 + .025 * Math.sin(i * .5) + .012 * (rnd() - .5));

  function size() {
    if (!cv) return; S = cv.clientWidth; if (!S) return; R = S / 2;
    cv.width = Math.round(S * DPR); cv.height = Math.round(S * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  var sweep = -90 * RAD, found = 0, spin0 = 0;
  /* первый оборот быстрый (вход ≤ 3,5 с), дальше луч замедляется до 11 с на оборот */
  function speed(t) { var p = Math.min(1, Math.max(0, (t - 3400) / 2600)); return TAU / (3.3 + (11 - 3.3) * p * p * (3 - 2 * p)) / 1000; }
  function behind(a) { var x = (sweep - a) % TAU; return x < 0 ? x + TAU : x; }

  function draw(t, dt) {
    if (!S) { size(); if (!S) return; }
    if (!REDUCED) {
      var prev = sweep; sweep += speed(t) * (dt || 0);
      /* луч прошёл цель — отметка становится цифрой */
      for (var k = found; k < TG.length; k++) { var ta = TG[k].a; while (ta < -90 * RAD) ta += TAU; if (prev < ta && sweep >= ta) { marks[k] && marks[k].classList.add("on"); found = k + 1; } }
    }
    ctx.clearRect(0, 0, S, S);
    ctx.save(); ctx.translate(R, R);
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();

    /* след луча */
    var wedge = 1.25;
    if (ctx.createConicGradient) {
      var g = ctx.createConicGradient(sweep - wedge, 0, 0), f = wedge / TAU;
      g.addColorStop(0, "rgba(95,227,203,0)"); g.addColorStop(f * .7, "rgba(95,227,203,.07)"); g.addColorStop(f, "rgba(95,227,203,.26)"); g.addColorStop(Math.min(1, f + .0005), "rgba(95,227,203,0)"); g.addColorStop(1, "rgba(95,227,203,0)");
      ctx.fillStyle = g; ctx.fillRect(-R, -R, S, S);
    } else {
      for (var s = 0; s < 18; s++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, sweep - wedge * (s + 1) / 18, sweep - wedge * s / 18); ctx.closePath(); ctx.fillStyle = "rgba(95,227,203," + (.2 * (1 - s / 18)).toFixed(3) + ")"; ctx.fill(); }
    }
    /* луч */
    var lg = ctx.createLinearGradient(0, 0, Math.cos(sweep) * R, Math.sin(sweep) * R);
    lg.addColorStop(0, "rgba(95,227,203,.15)"); lg.addColorStop(1, "rgba(150,255,235,.95)");
    ctx.strokeStyle = lg; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(sweep) * R, Math.sin(sweep) * R); ctx.stroke();

    /* шум воды и дно — светятся после прохода луча */
    var i, p, b, x, y;
    for (i = 0; i < noise.length; i++) {
      p = noise[i]; b = Math.exp(-behind(p.a) / 1.4); if (b < .04) continue;
      ctx.fillStyle = "rgba(95,227,203," + (b * .55).toFixed(3) + ")";
      ctx.fillRect(Math.cos(p.a) * p.r * R, Math.sin(p.a) * p.r * R, p.s, p.s);
    }
    for (i = 0; i < bottom.length; i++) {
      var ba = i / bottom.length * TAU; b = Math.exp(-behind(ba) / 2.2);
      ctx.fillStyle = "rgba(95,227,203," + (.06 + b * .4).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(Math.cos(ba) * bottom[i] * R, Math.sin(ba) * bottom[i] * R, 1.4, 0, TAU); ctx.fill();
    }
    /* косяки: янтарное эхо, найденный косяк не гаснет до конца */
    for (i = 0; i < school.length; i++) {
      p = school[i]; var G = TG[p.g]; b = Math.exp(-behind(G.a) / 2.6);
      var keep = p.g < found ? .38 : 0, al = Math.max(b, keep); if (al < .03) continue;
      var drift = REDUCED ? 0 : Math.sin(t / 2400 + p.p) * .006;
      x = (Math.cos(G.a) * G.r + p.dx + drift) * R; y = (Math.sin(G.a) * G.r + p.dy) * R;
      ctx.fillStyle = "rgba(255,181,71," + (al * .95).toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(x, y, p.s, 0, TAU); ctx.fill();
      if (i % 22 === 0) { ctx.fillStyle = "rgba(255,181,71," + (al * .16).toFixed(3) + ")"; ctx.beginPath(); ctx.arc(Math.cos(G.a) * G.r * R, Math.sin(G.a) * G.r * R, R * .09, 0, TAU); ctx.fill(); }
    }
    /* пеленг до курсора */
    if (ptr) {
      ctx.setLineDash([3, 4]); ctx.strokeStyle = "rgba(255,181,71,.7)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ptr.x, ptr.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = "rgba(255,181,71,.35)"; ctx.beginPath(); ctx.arc(0, 0, Math.hypot(ptr.x, ptr.y), 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  if (FINE && disc) {
    disc.parentNode.addEventListener("pointermove", function (e) {
      var r = disc.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, dist = Math.hypot(x, y) / (r.width / 2);
      if (dist > 1) { ptr = null; hud.classList.remove("live"); return; }
      ptr = { x: x * S / r.width, y: y * S / r.width };
      var brg = (Math.atan2(x, -y) / RAD + 360) % 360;
      hudLive.textContent = "Пеленг " + ("00" + Math.round(brg)).slice(-3) + "° · дистанция " + Math.round(dist * 300) + " м";
      hud.classList.add("live");
    });
    disc.parentNode.addEventListener("pointerleave", function () { ptr = null; hud.classList.remove("live"); });
  }

  /* ---------- курсор ---------- */
  var cur = d.querySelector(".cur");
  if (FINE && cur && !REDUCED) {
    root.classList.add("has-cur");
    var mx = -100, my = -100, cx = -100, cy = -100, on = false;
    addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; if (!on) { on = true; cx = mx; cy = my; requestAnimationFrame(follow); }
      var tg = e.target;
      cur.classList.toggle("is-link", !!(tg.closest && tg.closest("a,button,[data-magnetic]")));
      cur.classList.toggle("is-scope", !!(tg.closest && tg.closest(".scope")) && !cur.classList.contains("is-link"));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { cur.classList.add("is-hidden"); });
    d.addEventListener("pointerenter", function () { cur.classList.remove("is-hidden"); });
    function follow() { cx += (mx - cx) * .3; cy += (my - cy) * .3; cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; requestAnimationFrame(follow); }
  }

  /* ---------- вход ---------- */
  function go() {
    if (root.classList.contains("go")) return;
    root.classList.add("go");
    drawDepth(); size();
    if (REDUCED) { found = TG.length; marks.forEach(function (m) { m.classList.add("on"); }); sweep = -40 * RAD; draw(0, 0); return; }
    if (K.raf) K.raf(disc, draw, 60);
    else { var last = performance.now(), t0 = last; (function loop(n) { draw(n - t0, Math.min(80, n - last)); last = n; requestAnimationFrame(loop); })(last); }
    /* запасной показ цифр, если вкладка была скрыта и луч не дошёл */
    setTimeout(function () { marks.forEach(function (m) { m.classList.add("on"); }); found = TG.length; }, 6000);
  }
  var started = false;
  function start() { if (started) return; started = true; setTimeout(go, 60); }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(start); setTimeout(start, 700);

  var rt = 0; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { drawDepth(); size(); if (REDUCED) draw(0, 0); }, 150); });
})();

/* ===== разделы ===== */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  function io(els, cb, opt) { var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { cb(e.target); o.unobserve(e.target); } }); }, opt || { threshold: .25 }); els.forEach(function (e) { o.observe(e); }); }

  /* подсветка слов по прокрутке */
  var lede = d.querySelector("[data-words]"), words = [];
  if (lede) {
    var html = lede.innerHTML.split(/(\s+)/).map(function (w) { return /^\s+$/.test(w) || !w ? w : '<span class="wd">' + w + "</span>"; }).join("");
    lede.innerHTML = html; words = $$(".wd", lede);
    if (REDUCED) words.forEach(function (w) { w.classList.add("on"); });
  }
  /* бегущая строка: базовая скорость + скорость прокрутки */
  var marq = d.querySelector(".marq-in"), mx = 0, mw = 0, vel = 0, lastY = scrollY;
  if (marq) { marq.innerHTML += marq.innerHTML; mw = marq.scrollWidth / 2; }
  var prog = d.querySelector(".prog"), meter = d.querySelector(".proc-meter"), steps = d.querySelector(".proc-steps");

  function onScroll() {
    var y = scrollY, h = root.scrollHeight - innerHeight;
    if (prog) prog.style.setProperty("--p", (h > 0 ? y / h : 0).toFixed(4));
    if (words.length && !REDUCED) {
      var r = lede.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .4)));
      var n = Math.round(p * words.length); words.forEach(function (w, i) { w.classList.toggle("on", i < n); });
    }
    if (meter && steps) { var s = steps.getBoundingClientRect(), q = Math.min(1, Math.max(0, (innerHeight * .6 - s.top) / s.height)); meter.style.setProperty("--p", q.toFixed(3)); }
    vel += (y - lastY) * .4; lastY = y;
  }
  addEventListener("scroll", function () { requestAnimationFrame(onScroll); }, { passive: true }); onScroll();
  addEventListener("load", function () { dispatchEvent(new Event("scroll")); });

  if (marq && !REDUCED) {
    var mon = false; K.onView ? K.onView(marq, function (v) { mon = v; }) : (mon = true);
    (function tick() {
      requestAnimationFrame(tick); if (!mon || K.still || d.hidden) return;
      vel *= .9; mx -= .6 + Math.min(18, Math.abs(vel)) * Math.sign(vel || 1) * .5; if (mw) { mx = mx % mw; if (mx > 0) mx -= mw; }
      marq.style.transform = "translate3d(" + mx.toFixed(1) + "px,0,0)";
    })();
  }

  /* банки: одна иконка = 2 000 банок */
  $$("[data-cans]").forEach(function (row) {
    var n = Math.round(+row.dataset.cans / 2000), box = row.querySelector(".cans-ic");
    for (var i = 0; i < n; i++) { var c = d.createElement("i"); c.style.setProperty("--k", i); box.appendChild(c); }
  });
  io($$(".cans-row"), function (el) { el.classList.add("in"); });

  /* масштаб длины судов */
  $$(".scale li").forEach(function (li, i) { li.style.setProperty("--k", i); });
  io($$(".scale"), function (el) { el.classList.add("in"); });

  /* вкладки флота */
  var tabs = $$(".ships-tabs [role=tab]");
  function sel(t, focus) {
    tabs.forEach(function (b) { var on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; var p = d.getElementById(b.getAttribute("aria-controls")); p.hidden = !on; if (on) { p.classList.remove("swap"); void p.offsetWidth; if (!REDUCED) p.classList.add("swap"); } });
    if (focus) t.focus();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { sel(b); });
    b.addEventListener("keydown", function (e) { var k = e.key, j = k === "ArrowDown" || k === "ArrowRight" ? i + 1 : k === "ArrowUp" || k === "ArrowLeft" ? i - 1 : null; if (j === null) return; e.preventDefault(); sel(tabs[(j + tabs.length) % tabs.length], true); });
  });

  /* тема заявки из кнопок */
  $$("[data-topic]").forEach(function (a) { a.addEventListener("click", function () { var s = d.getElementById("topic"); if (s) s.value = a.dataset.topic; }); });

  /* лента истории: тянуть мышью, кнопки */
  var tl = d.querySelector(".tl");
  if (tl) {
    var down = false, sx = 0, sl = 0, moved = 0;
    tl.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = tl.scrollLeft; tl.classList.add("drag"); });
    addEventListener("pointermove", function (e) { if (!down) return; moved = Math.abs(e.clientX - sx); tl.scrollLeft = sl - (e.clientX - sx); });
    addEventListener("pointerup", function () { down = false; tl.classList.remove("drag"); });
    $$(".tl-b").forEach(function (b) { b.addEventListener("click", function () { tl.scrollBy({ left: +b.dataset.dir * 300, behavior: REDUCED ? "auto" : "smooth" }); }); });
  }

  /* карта промысла */
  var M = window.PB_MAP, svg = d.querySelector(".map-svg");
  if (M && svg) {
    var NS = "http://www.w3.org/2000/svg", P = M.pts;
    svg.setAttribute("viewBox", "0 0 " + M.w + " " + M.h);
    function el(n, a, t, par) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t) e.textContent = t; (par || svg).appendChild(e); return e; }
    for (var k = 1; k < 9; k++) el("path", { "class": "iso", d: "M0 " + (k * 64) + " C " + M.w * .3 + " " + (k * 64 - 40) + "," + M.w * .6 + " " + (k * 64 + 40) + "," + M.w + " " + (k * 64 - 10) });
    var zones = {
      jap: el("ellipse", { "class": "zone", cx: P.jap[0] + 10, cy: P.jap[1] - 30, rx: 80, ry: 60 }),
      okh: el("ellipse", { "class": "zone", cx: P.okh[0], cy: P.okh[1], rx: 120, ry: 95 }),
      ber: el("ellipse", { "class": "zone", cx: P.ber[0], cy: P.ber[1], rx: 105, ry: 75 })
    };
    el("path", { "class": "land", d: M.land });
    function line(pts) { return "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L"); }
    var routes = [line([P.pre, P.lap, P.okh]), line([P.pre, P.lap, P.bus, P.k1, P.k2, P.ber]), line([P.pre, P.jap])].map(function (dd) { return el("path", { "class": "route-draw", d: dd }); });
    ["jap", "okh", "ber"].forEach(function (z) {
      el("circle", { "class": "ping", cx: P[z][0], cy: P[z][1], r: 10 }); el("circle", { "class": "ping ping2", cx: P[z][0], cy: P[z][1], r: 10 });
      el("circle", { cx: P[z][0], cy: P[z][1], r: 4, fill: "#C98A2A" });
    });
    el("text", { "class": "sea-l", x: P.jap[0] - 40, y: P.jap[1] + 28 }, "Японское море");
    el("text", { "class": "sea-l", x: P.okh[0] - 60, y: P.okh[1] + 30 }, "Охотское море");
    el("text", { "class": "sea-l", x: P.ber[0] - 70, y: P.ber[1] + 30 }, "Берингово море");
    el("circle", { cx: P.pre[0], cy: P.pre[1], r: 7, fill: "#0B4366", stroke: "#fff", "stroke-width": 2.5 });
    el("text", { "class": "pin-l", x: P.pre[0] + 12, y: P.pre[1] + 18 }, "Преображение");
    el("text", { "class": "pin-s", x: P.pre[0] + 12, y: P.pre[1] + 32 }, "база флота");
    el("circle", { cx: P.vvo[0], cy: P.vvo[1], r: 5, fill: "#fff", stroke: "#0B4366", "stroke-width": 2.5 });
    el("text", { "class": "pin-s", x: P.vvo[0] - 8, y: P.vvo[1] - 12, "text-anchor": "end" }, "Владивосток · экспорт");
    routes.forEach(function (r) { var L = r.getTotalLength(); r.style.strokeDasharray = L; r.style.strokeDashoffset = REDUCED ? 0 : L; r.dataset.l = L; });
    io([svg], function () { routes.forEach(function (r, i) { r.style.transition = "stroke-dashoffset 2.6s cubic-bezier(.65,0,.35,1) " + (i * .35) + "s"; r.style.strokeDashoffset = 0; }); });
    $$(".seas [data-sea]").forEach(function (li) {
      var z = zones[li.dataset.sea]; if (!z) return;
      li.addEventListener("mouseenter", function () { z.classList.add("on"); li.classList.add("on"); });
      li.addEventListener("mouseleave", function () { z.classList.remove("on"); li.classList.remove("on"); });
    });
  }
})();
