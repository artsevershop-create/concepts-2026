/* ВГК: сцена «путь угля», карта, инфографика, бегущая строка, прогресс чтения */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var SVGNS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = d.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function onView(node, cb) { if (REDUCED || !("IntersectionObserver" in window)) return cb(); var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); cb(); } }); }, { threshold: .25 }); io.observe(node); }

  // прогресс чтения
  var bar = d.createElement("div"); bar.className = "progress"; bar.setAttribute("aria-hidden", "true"); bar.innerHTML = "<i></i>"; d.body.appendChild(bar);
  var tickP = false;
  function prog() { tickP = false; var h = root.scrollHeight - innerHeight; bar.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener("scroll", function () { if (!tickP) { tickP = true; requestAnimationFrame(prog); } }, { passive: true }); prog();
  // WebKit: тема шапки после раскладки (анти-паттерн C)
  addEventListener("load", function () { dispatchEvent(new Event("scroll")); setTimeout(function () { dispatchEvent(new Event("scroll")); }, 300); });

  // инфографика: появление по входу в экран
  $$(".u-rows li").forEach(function (li) { var n = +li.dataset.n, box = $(".u-d", li); for (var i = 0; i < n; i++) { var dot = d.createElement("i"); dot.style.setProperty("--k", i); box.appendChild(dot); } });
  $$(".ranges,.petro,.u-rows").forEach(function (n) { onView(n, function () { n.classList.add("in"); }); });

  // карта Сахалина
  (function () {
    var M = window.EM_MAP, svg = $(".map-svg"); if (!M || !svg) return;
    svg.setAttribute("viewBox", "120 120 760 960");
    var g = el("g", { "class": "m-grat" }, svg);
    for (var x = 0; x <= 1000; x += 156) el("path", { d: "M" + x + " 0V1200" }, g);
    for (var y = 0; y <= 1200; y += 156) el("path", { d: "M0 " + y + "H1000" }, g);
    el("path", { "class": "m-land", d: M.d }, svg);
    el("text", { "class": "m-lab", x: 150, y: 620 }, svg).textContent = "ТАТАРСКИЙ ПРОЛИВ";
    el("text", { "class": "m-lab", x: 640, y: 520 }, svg).textContent = "ОХОТСКОЕ МОРЕ";
    var P = M.pts, sea = el("path", { "class": "m-sea", d: "M" + (P.port[0] - 8) + " " + P.port[1] + "C300 360 300 700 250 1060" }, svg);
    el("text", { "class": "m-lab", x: 262, y: 1040, fill: "#2E6F79" }, svg).textContent = "↓ К РЫНКАМ АТР";
    var route = el("path", { "class": "m-route", d: "M" + P.pit.join(" ") + "Q" + (P.pit[0] + 2) + " " + ((P.pit[1] + P.port[1]) / 2) + " " + P.port.join(" ") }, svg);
    function pt(p, name, sub, main, dx, dy) {
      var gg = el("g", { "class": "m-pt" + (main ? " main" : "") }, svg);
      el("circle", { cx: p[0], cy: p[1], r: main ? 9 : 6 }, gg);
      el("text", { x: p[0] + dx, y: p[1] + dy }, gg).textContent = name;
      if (sub) el("text", { "class": "sub", x: p[0] + dx, y: p[1] + dy + 22 }, gg).textContent = sub;
    }
    pt(P.port, "Порт Шахтёрск", "склад 3 млн т", true, 18, -10);
    pt(P.pit, "Солнцевский разрез", "13,5 млн т в год", true, 20, 18);
    pt(P.ugl, "Углегорск", "", false, -112, 26);
    pt(P.ys, "Южно-Сахалинск", "офис", false, 16, 6);
    if (!REDUCED) {
      [route, sea].forEach(function (p) { var L = p.getTotalLength(); p.style.strokeDasharray = p === sea ? "3 9" : L; if (p === route) { p.style.strokeDashoffset = L; p.style.transition = "stroke-dashoffset 1.6s cubic-bezier(.65,0,.35,1)"; } });
      onView(svg, function () { route.style.strokeDashoffset = 0; });
    }
  })();

  // бегущая строка: скорость от прокрутки
  (function () {
    var t = $(".ticker"), inner = t && $(".tk-in", t); if (!inner || REDUCED) return;
    var off = 0, last = scrollY, boost = 0;
    (KIT.raf || function (e, f) { f(0, 0); })(t, function (time, dt) {
      if (!dt) return; var s = dt / 1000, dy = Math.abs(scrollY - last); last = scrollY;
      boost += (Math.min(900, dy / s * .6) - boost) * Math.min(1, s * 5);
      off = (off + (36 + boost) * s) % (inner.scrollWidth / 2);
      inner.style.transform = "translate3d(" + (-off).toFixed(1) + "px,0,0)";
    }, 60);
  })();

  // сигнатура: закреплённая горизонтальная сцена с лентой, которая бежит вместе с прокруткой
  (function () {
    var sec = $(".chain"); if (!sec) return;
    var wide = matchMedia("(min-width:901px)").matches;
    if (!wide || REDUCED || !window.gsap || !window.ScrollTrigger) return;
    sec.classList.add("is-h");
    var pin = $(".cn-pin", sec), track = $(".cn-track", sec), cv = $(".cn-belt", sec), ctx = cv.getContext("2d");
    var kmEl = $(".cn-km", sec), stEl = $(".cn-stage", sec), panels = $$(".cn-p", sec);
    var shift = 0, W = 0, H = 0, dpr = 1, x = 0, spans = [], lumps = [];
    function measure() {
      shift = Math.max(0, track.scrollWidth - innerWidth);
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
      dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      spans = panels.map(function (p) { return [p.offsetLeft, p.offsetLeft + p.offsetWidth]; });
      if (!lumps.length) { var s = 11; for (var wx = 0; wx < track.scrollWidth + innerWidth; wx += 9 + (s = (s * 16807) % 2147483647) % 17) lumps.push([wx, 2.8 + s % 50 / 10, s % 7]); }
    }
    function fmt(v) { return v.toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
    function readout() {
      var c = x + innerWidth * .5, i = 0; for (var k = 0; k < spans.length; k++) if (c >= spans[k][0] - 40) i = k;
      var km = 0; if (spans[1]) { var a = spans[1][0] - innerWidth * .15, b = spans[1][1] + innerWidth * .05; km = Math.max(0, Math.min(23, (c - a) / (b - a) * 23)); }
      kmEl.textContent = fmt(km); stEl.textContent = panels[i].dataset.stage;
    }
    function draw() {
      if (!W) return; ctx.clearRect(0, 0, W, H);
      var by = 44, ice = "rgba(169,216,222,";
      ctx.lineWidth = 2; ctx.strokeStyle = ice + ".6)"; ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(W, by); ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = ice + ".22)"; ctx.beginPath(); ctx.moveTo(0, by + 14); ctx.lineTo(W, by + 14); ctx.stroke();
      var ph = x % 28, ang = x / 4;
      for (var rx = -ph; rx < W + 28; rx += 28) {
        ctx.strokeStyle = ice + ".45)"; ctx.beginPath(); ctx.arc(rx, by + 7, 4.2, 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx + Math.cos(ang) * 4.2, by + 7 + Math.sin(ang) * 4.2); ctx.lineTo(rx - Math.cos(ang) * 4.2, by + 7 - Math.sin(ang) * 4.2); ctx.stroke();
      }
      // километры вдоль панели «Конвейер»
      if (spans[1]) {
        ctx.font = "500 11px PlexMono EM, monospace"; ctx.fillStyle = ice + ".7)"; ctx.textAlign = "center";
        for (var k = 0; k <= 23; k++) {
          var kx = spans[1][0] + (spans[1][1] - spans[1][0]) * k / 23 - x; if (kx < -20 || kx > W + 20) continue;
          var big = k % 5 === 0 || k === 23; ctx.strokeStyle = ice + (big ? ".55)" : ".25)"); ctx.beginPath(); ctx.moveTo(kx, by + 20); ctx.lineTo(kx, by + (big ? 34 : 26)); ctx.stroke();
          if (big) ctx.fillText(k + (k === 23 ? " км" : ""), kx, by + 50);
        }
      }
      // станции у начала каждой панели
      ctx.textAlign = "left"; ctx.font = "500 11px PlexMono EM, monospace";
      spans.forEach(function (s, i) { var sx = s[0] - x; if (sx < -200 || sx > W) return; ctx.fillStyle = "#E92729"; ctx.save(); ctx.translate(sx, by - 16); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -4, 8, 8); ctx.restore(); ctx.fillStyle = ice + ".8)"; ctx.fillText(panels[i].dataset.stage.toUpperCase(), sx + 12, by - 12); });
      // уголь на ленте: едет ровно с прокруткой
      lumps.forEach(function (L) { var lx = L[0] - x; if (lx < -10 || lx > W + 10) return; var r = L[1];
        ctx.beginPath(); for (var j = 0; j < 6; j++) { var a = j / 6 * 6.283 + L[2]; var rr = r * (.7 + ((L[2] + j) % 3) * .15); j ? ctx.lineTo(lx + Math.cos(a) * rr, by - 2 - r * .45 + Math.sin(a) * rr * .6) : ctx.moveTo(lx + Math.cos(a) * rr, by - 2 - r * .45 + Math.sin(a) * rr * .6); }
        ctx.closePath(); ctx.fillStyle = "#070B0D"; ctx.fill(); ctx.strokeStyle = ice + ".4)"; ctx.lineWidth = .8; ctx.stroke(); });
    }
    measure();
    gsap.to(track, {
      x: function () { return -shift; }, ease: "none",
      scrollTrigger: { trigger: sec, pin: pin, start: "top top", end: function () { return "+=" + shift; }, scrub: .5, invalidateOnRefresh: true,
        onRefresh: function () { measure(); draw(); },
        onUpdate: function () { x = -gsap.getProperty(track, "x"); readout(); draw(); } }
    });
    gsap.ticker.add(function () { var nx = -gsap.getProperty(track, "x"); if (Math.abs(nx - x) > .2) { x = nx; readout(); draw(); } });
    readout(); draw();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  })();
})();
