/* «Харбей»: hero, карта рельефа и маршрут по дням, туры, календарь, бронь */
(function () {
  "use strict";
  var d = document, T = window.TOUR, K = window.KIT || {}, RED = !!K.REDUCED, FINE = !!K.FINE;
  var G = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var rub = function (n) { return n.toLocaleString("ru-RU").replace(/\s/g, " ") + " ₽"; };
  var mobile = function () { return innerWidth <= 900; };

  /* ---------- рельеф: шум + высота ---------- */
  function hash(x, y) { var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function vnoise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), e = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + e) * u * v;
  }
  function fbm(x, y) { var s = 0, a = .5, f = 1; for (var i = 0; i < 4; i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= .5; } return s / .9375; }
  function segDist(px, py, a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], t = ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy); t = Math.max(0, Math.min(1, t)); var x = a[0] + t * dx - px, y = a[1] + t * dy - py; return Math.sqrt(x * x + y * y); }
  function height(x, y) {
    var dm = 1e9, R = T.ridge; for (var i = 0; i < R.length - 1; i++) dm = Math.min(dm, segDist(x, y, R[i], R[i + 1]));
    var h = Math.exp(-Math.pow(dm / 115, 2)) * .6 * (.5 + .75 * fbm(x / 85, y / 85));
    T.peaks.forEach(function (p) { var dx = x - p[0], dy = y - p[1]; h += p[2] * Math.exp(-(dx * dx + dy * dy) / (p[3] * p[3])); });
    h += .07 * fbm(x / 34 + 9, y / 34) + .02;
    var L = T.lake, c = Math.cos(L[4]), s = Math.sin(L[4]), lx = ((x - L[0]) * c + (y - L[1]) * s) / L[2], ly = (-(x - L[0]) * s + (y - L[1]) * c) / L[3];
    var e = Math.sqrt(lx * lx + ly * ly); if (e < 2.2) h *= Math.max(.05, Math.min(1, (e - .9) / 1.3));
    return Math.max(0, h);
  }
  var meters = function (h) { return Math.round(h * 1280 + 15); };

  function drawRelief(cv) {
    var S = 2, W = 1000, H = 700; cv.width = W * S; cv.height = H * S;
    var g = cv.getContext("2d"), step = 4, nx = W / step + 1, ny = H / step + 1, hs = new Float32Array(nx * ny), i, j;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) hs[j * nx + i] = height(i * step, j * step);
    /* цвет высот + отмывка */
    var img = g.createImageData(nx, ny), px = img.data;
    var stops = [[0, [30, 26, 21]], [.15, [42, 37, 29]], [.4, [66, 57, 44]], [.7, [112, 99, 80]], [1, [170, 158, 136]]];
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      var k = j * nx + i, h = hs[k], hx = hs[k + (i < nx - 1 ? 1 : 0)] - hs[k - (i > 0 ? 1 : 0)], hy = hs[k + (j < ny - 1 ? nx : 0)] - hs[k - (j > 0 ? nx : 0)];
      var sh = Math.max(.35, Math.min(1.35, 1 + (-hx * .7 - hy * .7) * 9)), q = 0;
      while (q < stops.length - 2 && h > stops[q + 1][0]) q++;
      var a = stops[q], b = stops[q + 1], t = Math.min(1, Math.max(0, (h - a[0]) / (b[0] - a[0])));
      for (var ch = 0; ch < 3; ch++) px[k * 4 + ch] = Math.min(255, (a[1][ch] + (b[1][ch] - a[1][ch]) * t) * sh);
      px[k * 4 + 3] = 255;
    }
    var tmp = d.createElement("canvas"); tmp.width = nx; tmp.height = ny; tmp.getContext("2d").putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, 0, W * S, H * S);
    /* изолинии: marching squares */
    g.scale(S, S); g.lineJoin = "round";
    for (var lv = 1; lv <= 16; lv++) {
      var L = lv * .06, idx = lv % 5 === 0; g.beginPath();
      for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
        var a0 = hs[j * nx + i], a1 = hs[j * nx + i + 1], a2 = hs[(j + 1) * nx + i + 1], a3 = hs[(j + 1) * nx + i];
        var c = (a0 > L ? 8 : 0) | (a1 > L ? 4 : 0) | (a2 > L ? 2 : 0) | (a3 > L ? 1 : 0); if (c === 0 || c === 15) continue;
        var x = i * step, y = j * step, f = function (p, q) { return (L - p) / (q - p); };
        var T_ = [x + step * f(a0, a1), y], R_ = [x + step, y + step * f(a1, a2)], B_ = [x + step * f(a3, a2), y + step], L_ = [x, y + step * f(a0, a3)];
        var segs = { 1: [L_, B_], 2: [B_, R_], 3: [L_, R_], 4: [T_, R_], 5: [T_, L_, B_, R_], 6: [T_, B_], 7: [T_, L_], 8: [T_, L_], 9: [T_, B_], 10: [T_, R_, B_, L_], 11: [T_, R_], 12: [L_, R_], 13: [B_, R_], 14: [L_, B_] }[c];
        for (var s2 = 0; s2 < segs.length; s2 += 2) { g.moveTo(segs[s2][0], segs[s2][1]); g.lineTo(segs[s2 + 1][0], segs[s2 + 1][1]); }
      }
      g.strokeStyle = idx ? "rgba(236,230,216,.34)" : "rgba(236,230,216,.15)"; g.lineWidth = idx ? 1.1 : .7; g.stroke();
    }
  }

  /* ---------- карта: вода, подписи ---------- */
  function smooth(pts) { /* Catmull-Rom → кривые Безье */
    var s = "M" + pts[0][0] + " " + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      s += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0] + " " + p2[1];
    }
    return s;
  }
  var svg = $(".map__svg"), map = $("#map"), cam = $("#mapCam");
  if (svg) {
    var gw = $(".map__water"), gp = $(".map__places");
    T.rivers.forEach(function (r, i) { el("path", { d: smooth(r), "class": i === 2 ? "ob" : "" }, gw); });
    var L = T.lake; el("ellipse", { cx: L[0], cy: L[1], rx: L[2], ry: L[3], transform: "rotate(" + (L[4] * 57.3).toFixed(1) + " " + L[0] + " " + L[1] + ")" }, gw);
    T.places.forEach(function (p) {
      if (p.k === "town" || p.k === "peak") el(p.k === "peak" ? "path" : "circle", p.k === "peak" ? { d: "M" + (p.x - 6) + " " + (p.y + 5) + "l6-10 6 10z", "class": "pl-dot" } : { cx: p.x, cy: p.y, r: 4.5, "class": "pl-dot" }, gp);
      var t = el("text", { x: p.x + p.dx, y: p.y + p.dy, "text-anchor": p.a, "class": "pl-" + p.k }, gp); t.textContent = p.n;
      if (p.r) t.setAttribute("transform", "rotate(" + p.r + " " + p.x + " " + p.y + ")");
    });
  }

  /* ---------- сцена маршрута ---------- */
  var R = { key: "su", segs: [], lens: [], prof: [], p: 0, day: -1 };
  var gR = $(".map__route"), gS = $(".map__stops"), marker = $("#marker"), daysOl = $("#rDays");
  function buildRoute(key) {
    R.key = key; var rt = T.routes[key], prev = rt.start; gR.textContent = ""; gS.textContent = ""; daysOl.textContent = "";
    if (map) map.classList.toggle("wi", key === "wi");
    var all = [rt.start]; rt.days.forEach(function (dd) { all = all.concat(dd.p); });
    el("path", { d: smooth(all), "class": "rt-all" }, gR);
    R.segs = []; R.lens = []; R.prof = [];
    el("circle", { cx: rt.start[0], cy: rt.start[1], r: 6, "class": "on" }, gS);
    rt.days.forEach(function (dd, i) {
      var pts = [prev].concat(dd.p), path = el("path", { d: smooth(pts), "class": "rt-done" }, gR), len = path.getTotalLength();
      path.style.strokeDasharray = len; path.style.strokeDashoffset = len; R.segs.push(path); R.lens.push(len);
      for (var k = 0; k <= 16; k++) { var pt = path.getPointAtLength(len * k / 16); R.prof.push(height(pt.x, pt.y)); }
      var end = dd.p[dd.p.length - 1]; el("circle", { cx: end[0], cy: end[1], r: 5.5 }, gS); prev = end;
      var li = d.createElement("li"), b = d.createElement("button"); b.type = "button"; b.textContent = "Д" + (i + 1); b.setAttribute("aria-label", "День " + (i + 1) + ": " + dd.t);
      b.addEventListener("click", function () { goDay(i); }); li.appendChild(b); daysOl.appendChild(li);
    });
    /* профиль высот */
    var n = R.prof.length, mx = Math.max.apply(null, R.prof), line = "";
    R.prof.forEach(function (h, k) { line += (k ? "L" : "M") + (k / (n - 1) * 300).toFixed(1) + " " + (66 - h / mx * 58).toFixed(1); });
    $(".pf-line").setAttribute("d", line); $(".pf-area").setAttribute("d", line + "L300 70L0 70Z");
    $("#rOf").textContent = "из " + rt.days.length; R.day = -1; setP(R.p, true);
  }
  var lastCam = null;
  function setP(p, now) {
    R.p = p; var rt = T.routes[R.key], N = rt.days.length, f = Math.min(N - 1e-6, Math.max(0, p * N)), i = Math.floor(f), t = f - i;
    R.segs.forEach(function (s, j) { s.style.strokeDashoffset = j < i ? 0 : j > i ? R.lens[j] : R.lens[j] * (1 - t); });
    var pt = R.segs[i].getPointAtLength(R.lens[i] * t); marker.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
    $$("circle", gS).forEach(function (c, j) { c.classList.toggle("on", j === 0 || j < i + 1 || (j === i + 1 && t > .97)); });
    var km = 0; rt.days.forEach(function (dd, j) { if (j < i) km += dd.km; }); km += rt.days[i].km * t;
    $("#rSum").textContent = Math.round(km) + " км";
    var pn = p * 300; $(".pf-now").setAttribute("x1", pn); $(".pf-now").setAttribute("x2", pn);
    $("#rAlt").textContent = "≈ " + meters(height(pt.x, pt.y)) + " м";
    if (i !== R.day) {
      R.day = i; var dd = rt.days[i];
      var fill = function () { $("#rDay").textContent = "День " + (i + 1); $("#rTitle").textContent = dd.t; $("#rTxt").textContent = dd.d; $("#rWay").textContent = dd.way; $("#rKm").textContent = dd.km + " км"; };
      if (G && !RED && !now) G.fromTo(".route__card .route__t, .route__card .route__txt", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .45, stagger: .05, ease: "power2.out", onStart: fill, overwrite: true }); else fill();
      $$("button", daysOl).forEach(function (b, j) { if (j === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); b.classList.toggle("done", j < i); });
    }
    /* камера следует за меткой; в начале и в конце — вся карта */
    if (!RED && map) {
      var W = map.clientWidth, H = map.clientHeight, ss = function (a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      var s = 1 + .55 * ss(0, .06, p) * (1 - ss(.94, 1, p)), mx = pt.x / 1000 * W, my = pt.y / 700 * H;
      var tx = Math.min(0, Math.max(W - W * s, W / 2 - mx * s)), ty = Math.min(0, Math.max(H - H * s, H / 2 - my * s));
      var key = s.toFixed(3) + tx.toFixed(0) + ty.toFixed(0); if (key === lastCam) return; lastCam = key;
      if (G) G.to(cam, { x: tx, y: ty, scale: s, duration: now ? 0 : .7, ease: "power3.out", overwrite: true });
    }
  }
  var trig = null;
  function goDay(i) {
    var N = T.routes[R.key].days.length, target = (i + .985) / N;
    if (trig) { var y = trig.start + (trig.end - trig.start) * target; if (K.lenis) K.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: RED ? "auto" : "smooth" }); }
    else setP(target);
  }
  if (svg) {
    var cv = $("#relief"); try { drawRelief(cv); } catch (e) { cv.style.display = "none"; }
    buildRoute("su");
    $$(".route .seg button").forEach(function (b, k, all) {
      b.addEventListener("click", function () {
        all.forEach(function (x) { x.setAttribute("aria-checked", x === b); x.tabIndex = x === b ? 0 : -1; });
        var p = R.p; buildRoute(b.dataset.season); setP(p, true);
      });
      b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = all[(k + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length]; n.focus(); n.click(); } });
    });
    if (G && ST && !RED) {
      trig = ST.create({ trigger: ".route", pin: ".route__pin", start: "top top", end: function () { return "+=" + Math.round(innerHeight * (mobile() ? 3.2 : 4)); }, scrub: true, invalidateOnRefresh: true,
        onUpdate: function (s) { setP(s.progress); } });
    } else setP(1, true);
  }

  /* ---------- hero ---------- */
  var topo = $(".hero__topo");
  if (topo) {
    for (var k = 0; k < 11; k++) {
      var pts = [], y0 = 170 + k * 62; for (var x = -40; x <= 1640; x += 80) pts.push([x, y0 + Math.sin(x / 260 + k * .7) * 38 + (fbm(x / 300, k * .9) - .5) * 120]);
      el("path", { d: smooth(pts), opacity: (k % 4 === 0 ? 1 : .55).toString() }, topo);
    }
  }
  if (G && !RED) {
    var tps = $$("path", topo); tps.forEach(function (p) { var l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__bg img", { scale: 1.14, duration: 2.6, ease: "power2.out" }, 0)
      .to(tps, { strokeDashoffset: 0, duration: 2.2, stagger: .07, ease: "power2.inOut" }, .1)
      .from(".hero__tag", { opacity: 0, y: 14, duration: .8 }, .3)
      .from(".hero__h .ln>span", { yPercent: 110, duration: 1.2, stagger: .12 }, .45)
      .from(".hero__lead", { opacity: 0, y: 22, duration: 1 }, 1.1)
      .from(".hero__cta .btn", { opacity: 0, y: 18, duration: .9, stagger: .08 }, 1.3)
      .from(".hero__facts li", { opacity: 0, y: 18, duration: .9, stagger: .08 }, 1.5)
      .from(".hero__note, .hero__down", { opacity: 0, duration: .8 }, 1.9);
    /* тихая жизнь: изолинии медленно дрейфуют, фон уходит в параллакс */
    G.to(topo, { x: -60, duration: 70, repeat: -1, yoyo: true, ease: "sine.inOut" });
    if (ST) G.to(".hero__bg img", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    /* координаты «настраиваются» */
    var co = $("#coord"), fin = co.textContent, o = { v: 0 };
    G.to(o, { v: 1, duration: 1.4, delay: .3, ease: "power2.out", onUpdate: function () { co.textContent = o.v < 1 ? fin.replace(/\d/g, function (c) { return Math.random() > o.v ? String(Math.floor(Math.random() * 10)) : c; }) : fin; } });
    /* бегущая строка ускоряется от прокрутки */
    var run = $(".run__t"); run.innerHTML += run.innerHTML;
    var loop = G.to(run, { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
    if (ST) ST.create({ trigger: ".run", start: "top bottom", end: "bottom top", onUpdate: function (s) { var v = Math.min(5, 1 + Math.abs(s.getVelocity()) / 400); G.to(loop, { timeScale: v * (s.direction < 0 ? -1 : 1), duration: .3, overwrite: true }); G.to(loop, { timeScale: 1, duration: 1.4, delay: .3 }); } });
  }

  /* ---------- туры ---------- */
  var grid = $("#tourGrid");
  T.tours.forEach(function (t) {
    var a = d.createElement("article"); a.className = "tc"; a.setAttribute("data-reveal", "");
    var lvl = ""; for (var i = 1; i <= 5; i++) lvl += '<i class="' + (i <= t.level ? "on" : "") + '"></i>';
    a.innerHTML = '<figure class="tc__ph"><img src="img/' + t.img + '" alt="' + t.alt + '" width="1200" height="800" loading="lazy"><figcaption class="lbl">Визуализация</figcaption><span class="tc__season lbl">' + t.season + " · " + t.days + ' дн.</span></figure>' +
      '<div class="tc__b"><h3 class="tc__h">' + t.name + '</h3><p class="tc__txt">' + t.text + '</p>' +
      '<p class="tc__meta"><span><b>' + t.way + '</b></span><span>Сложность<span class="lvl" role="img" aria-label="' + t.level + ' из 5">' + lvl + '</span></span></p>' +
      '<div class="tc__dates">' + t.dates.map(function (x, i) { return "<span>" + x + " · <em>" + t.left[i] + " мест</em></span>"; }).join("") + "</div>" +
      '<div class="tc__foot"><p class="tc__price">от ' + rub(t.price) + '<small>за человека от Лабытнанги</small></p><a class="btn" href="#bron" data-tour="' + t.id + '" data-magnetic><span>Забронировать</span></a></div></div>';
    grid.appendChild(a);
  });
  if (!RED) $$(".tc", grid).forEach(function (c) { new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { c.classList.add("in"); o.disconnect(); } }, { threshold: .1 }).observe(c); });
  else $$(".tc", grid).forEach(function (c) { c.classList.add("in"); });

  /* ---------- календарь ---------- */
  var cols = { kamen: "#E8553A", sneg: "#8FB8C6", chum: "#C9A24A", siyanie: "#7FD19A" };
  var cm = $("#calM"), cl = $("#calLight"), ca = $("#calAur"), ct = $("#calTours"), ci = $("#calInfo");
  var aurTxt = ["нет: светлые ночи", "низкий", "средний", "высокий"];
  T.months.forEach(function (m, i) {
    var b = d.createElement("button"); b.type = "button"; b.textContent = m; b.setAttribute("aria-pressed", "false"); b.setAttribute("role", "columnheader");
    b.addEventListener("click", function () { pick(i); }); if (FINE) b.addEventListener("mouseenter", function () { pick(i); }); cm.appendChild(b);
    var l = d.createElement("i"); l.innerHTML = '<b style="height:' + (T.light[i] / 24 * 100) + '%"></b>'; l.title = T.light[i] + " ч света"; cl.appendChild(l);
    var a = d.createElement("i"); a.innerHTML = '<b style="height:' + (T.aurora[i] / 3 * 100) + '%"></b>'; ca.appendChild(a);
    var col = d.createElement("div"); col.style.display = "grid"; col.style.gap = "4px";
    T.tours.forEach(function (t) { var s = d.createElement("span"); if (T.season[t.id].indexOf(i) >= 0) { s.style.background = cols[t.id]; s.textContent = t.name; } col.appendChild(s); });
    ct.appendChild(col);
  });
  function pick(i) {
    $$("button", cm).forEach(function (b, j) { b.setAttribute("aria-pressed", j === i); });
    [cl, ca].forEach(function (g) { $$("i", g).forEach(function (x, j) { x.classList.toggle("sel", j === i); }); });
    $$("div", ct).forEach(function (x, j) { x.classList.toggle("sel", j === i); });
    var full = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"][i];
    var tours = T.tours.filter(function (t) { return T.season[t.id].indexOf(i) >= 0; });
    ci.innerHTML = "<h3>" + full + "</h3><p>" + T.notes[i] + '</p><p class="lbl">Свет ≈ ' + String(T.light[i]).replace(".", ",") + " ч · сияние: " + aurTxt[T.aurora[i]] + "</p><ul>" +
      (tours.length ? tours.map(function (t) { return '<li><i style="background:' + cols[t.id] + '"></i>' + t.name + "</li>"; }).join("") : "<li>Туров нет — межсезонье</li>") + "</ul>";
  }
  pick(new Date().getMonth());
  if (!RED) { var calBox = $(".cal"); calBox.classList.add("pre"); $$("#calLight b, #calAur b").forEach(function (b, k) { b.style.transitionDelay = (k % 12) * 40 + "ms"; }); K.onView(calBox, function (v) { if (v) calBox.classList.remove("pre"); }); }

  /* ---------- трекер ---------- */
  var tr = $("#trTime"); if (tr) { var t0 = new Date(Date.now() - 7 * 60000); tr.textContent = "сегодня, " + String(t0.getHours()).padStart(2, "0") + ":" + String(t0.getMinutes()).padStart(2, "0"); }

  /* ---------- бронь ---------- */
  var f = $("#fBook"), sel = $("#bTour"), dates = $("#bDates"), ppl = $("#bPeople"), tried = false;
  T.tours.forEach(function (t) { var o = d.createElement("option"); o.value = t.id; o.textContent = t.name + " · " + t.days + " дн. · от " + rub(t.price); sel.appendChild(o); });
  var cur = function () { return T.tours.filter(function (t) { return t.id === sel.value; })[0]; };
  function fillDates() {
    var t = cur(); dates.textContent = "";
    t.dates.forEach(function (x, i) {
      var l = d.createElement("label"); l.className = "dt";
      l.innerHTML = '<input type="radio" name="date" value="' + x + '"' + (i === 0 ? "" : "") + '><span>' + x + " 2027<small>осталось " + t.left[i] + " мест</small></span>";
      dates.appendChild(l);
    });
    $$("input", dates).forEach(function (r) { r.addEventListener("change", function () { sum(); if (tried) check(); }); });
    sum();
  }
  function people() { var n = parseInt(ppl.value.replace(/\D/g, ""), 10); return isNaN(n) ? 0 : n; }
  function sum() {
    var t = cur(), n = people(), ok = n >= 1 && n <= 8;
    $("#bSum").textContent = ok ? rub(t.price * n) : "—";
    var dt = $("input:checked", dates);
    $("#bSumD").textContent = ok ? t.name + ", " + n + " × " + rub(t.price) + (dt ? " · " + dt.value : " · выберите заезд") : "Укажите от 1 до 8 участников";
  }
  sel.addEventListener("change", function () { fillDates(); if (tried) check(); });
  $$("[data-step]", f).forEach(function (b) { b.addEventListener("click", function () { ppl.value = Math.max(1, Math.min(8, (people() || 0) + +b.dataset.step)); sum(); if (tried) check(); }); });
  ppl.addEventListener("input", function () { ppl.value = ppl.value.replace(/\D/g, "").slice(0, 2); sum(); });
  d.addEventListener("click", function (e) {
    var a = e.target.closest("[data-tour]"); if (!a) return; sel.value = a.dataset.tour; fillDates();
    setTimeout(function () { $("input", dates).focus({ preventScroll: true }); }, 900);
  });
  /* маска телефона +7 (XXX) XXX-XX-XX */
  var ph = f.elements.phone;
  ph.addEventListener("input", function () {
    var v = ph.value.replace(/\D/g, ""); if (v[0] === "8" || v[0] === "7") v = v.slice(1); v = v.slice(0, 10);
    var o = "+7"; if (v.length) o += " (" + v.slice(0, 3); if (v.length >= 3) o += ") " + v.slice(3, 6); if (v.length >= 6) o += "-" + v.slice(6, 8); if (v.length >= 8) o += "-" + v.slice(8, 10);
    ph.value = v.length ? o : "";
  });
  function setErr(input, id, msg) { var box = $("#" + id); box.textContent = msg || ""; var fl = input && input.closest(".field"); if (fl) fl.classList.toggle("bad", !!msg); if (input && input.setAttribute) input.setAttribute("aria-invalid", msg ? "true" : "false"); return !msg; }
  function check() {
    var t = cur(), dt = $("input:checked", dates), n = people(), ok = true, first = null;
    function r(inp, id, msg) { var g = setErr(inp, id, msg); if (!g && !first) first = inp; ok = ok && g; }
    r(sel, "tourE", sel.value ? "" : "Выберите тур");
    var di = t.dates.indexOf(dt ? dt.value : ""), dm = !dt ? "Выберите заезд" : n > t.left[di] ? "На этот заезд осталось " + t.left[di] + " мест — выберите другой или уменьшите группу" : "";
    var de = setErr(null, "datesE", dm); if (!de) { ok = false; if (!first) first = $("input", dates); } dates.closest(".dates").setAttribute("aria-invalid", dm ? "true" : "false");
    r(ppl, "peopleE", n >= 1 && n <= 8 ? "" : "В группе от 1 до 8 человек");
    var nm = f.elements.name.value.trim(); r(f.elements.name, "nameE", nm.length < 2 ? "Как к вам обращаться?" : "");
    r(ph, "phoneE", ph.value.replace(/\D/g, "").length === 11 ? "" : "Номер целиком: +7 и 10 цифр");
    var em = f.elements.email.value.trim(); r(f.elements.email, "emailE", !em ? "Укажите почту — пришлём программу и список вещей" : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em) ? "" : "Проверьте почту: пример name@mail.ru");
    var ag = f.elements.agree; r(ag, "agreeE", ag.checked ? "" : "Нужно согласие на обработку данных");
    return { ok: ok, first: first };
  }
  /* перепроверка по вводу, а не по blur: иначе ошибки исчезают между нажатием и отпусканием мыши и клик теряется */
  ["name", "email", "agree", "phone"].forEach(function (n) { f.elements[n].addEventListener(n === "agree" ? "change" : "input", function () { if (tried) check(); }); });
  f.addEventListener("submit", function (e) {
    e.preventDefault(); tried = true; var c = check(); if (!c.ok) { c.first && c.first.focus(); return; }
    var t = cur(), n = people(), dt = $("input:checked", dates).value, ok = $("#okBook");
    $("#okTxt").textContent = "Место в группе «" + t.name + "» придержим на сутки. Менеджер перезвонит в течение рабочего дня и пришлёт программу на почту.";
    var dl = $("#okList"); dl.textContent = "";
    [["Тур", t.name], ["Заезд", dt + " 2027"], ["Участников", n], ["Сумма", rub(t.price * n)], ["Имя", f.elements.name.value.trim()], ["Телефон", ph.value], ["Почта", f.elements.email.value.trim()]].forEach(function (r) { var a = d.createElement("dt"), b = d.createElement("dd"); a.textContent = r[0]; b.textContent = r[1]; dl.append(a, b); });
    f.hidden = true; ok.hidden = false; ok.focus();
  });
  $("#okReset").addEventListener("click", function () { f.reset(); ppl.value = 2; tried = false; $$(".err", f).forEach(function (x) { x.textContent = ""; }); $$(".bad", f).forEach(function (x) { x.classList.remove("bad"); }); fillDates(); $("#okBook").hidden = true; f.hidden = false; sel.focus(); });
  fillDates();

  /* ---------- курсор-компас ---------- */
  var cu = $(".cur");
  if (FINE && !RED && cu) {
    d.documentElement.classList.add("has-cur");
    var sv = $("svg", cu), x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, ang = 0, id = 0;
    addEventListener("pointermove", function (e) {
      var dx = e.clientX - tx, dy = e.clientY - ty; if (dx * dx + dy * dy > 9) ang = Math.atan2(dy, dx) * 57.3 + 90;
      tx = e.clientX; ty = e.clientY; cu.classList.add("on"); cu.classList.toggle("big", !!e.target.closest("a,button,select,label,.map")); if (!id) tick();
    }, { passive: true });
    d.addEventListener("pointerleave", function () { cu.classList.remove("on"); });
    var tick = function () { x += (tx - x) * .22; y += (ty - y) * .22; cu.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; sv.style.transform = "rotate(" + ang.toFixed(0) + "deg)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(tick) : 0; };
  }

  /* ---------- прогресс с названием следующего раздела ---------- */
  var bar = $(".progress i"), nx = $(".progress__next"), secs = $$("[data-sec]"), pr = $(".progress"), pend = false;
  function prog() {
    pend = false; var h = d.documentElement.scrollHeight - innerHeight, p = h > 0 ? scrollY / h : 0; bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    var nxt = null; for (var i = 0; i < secs.length; i++) if (secs[i].getBoundingClientRect().top > innerHeight * .5) { nxt = secs[i]; break; }
    nx.textContent = Math.round(p * 100) + " % · " + (nxt ? "Далее: " + nxt.dataset.sec : "Конец страницы"); pr.classList.toggle("show", scrollY > innerHeight * .6);
  }
  addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(prog); } }, { passive: true }); prog();

  /* ---------- стоп-кран ---------- */
  var still = $("#still");
  still.addEventListener("click", function () {
    K.still = !K.still; d.documentElement.classList.toggle("still", K.still); still.setAttribute("aria-pressed", K.still);
    still.textContent = K.still ? "Включить анимацию" : "Остановить анимацию"; if (G) G.globalTimeline.paused(K.still); d.dispatchEvent(new Event("kit:still"));
  });
  addEventListener("load", function () { if (ST) ST.refresh(); });
})();
