/* ВГК, первый экран: лента конвейера от разреза к судну. Скорость ленты = покой + скорость прокрутки. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero = d.querySelector(".hero"); if (!hero) return;
  var cv = hero.querySelector(".belt"), ship = hero.querySelector(".ship"), ctx = cv.getContext("2d");
  var W = 0, H = 0, dpr = 1, by = 38, Lx = 0, s = 1, shipTop = 0, holdY = 0;
  var prog = REDUCED || !window.gsap ? 1 : 0; // доля нарисованной ленты (вход)
  var off = 0, boost = 0, lastY = scrollY, lumps = [], seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  function lump(x) { // кусок угля: неправильный многоугольник
    var n = 5 + (rnd() * 3 | 0), r = 3.4 + rnd() * 5, pts = [];
    for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2 + rnd() * .5; pts.push([Math.cos(a) * r * (.7 + rnd() * .45), Math.sin(a) * r * (.55 + rnd() * .35)]); }
    return { x: x, r: r, pts: pts, fy: 0, vy: 0, fall: false, rot: rnd() * 6 };
  }
  function layout() {
    var cr = cv.getBoundingClientRect(), sr = ship.getBoundingClientRect();
    if (!cr.width || !cr.height) return false; // защита от 0×0
    dpr = Math.min(2, devicePixelRatio || 1); W = cr.width; H = cr.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s = sr.width / 300; shipTop = sr.top - cr.top;
    by = shipTop + 44 * s; Lx = sr.left - cr.left + 6 * s; holdY = shipTop + 82 * s;
    if (!lumps.length) for (var x = Lx + 100 * s; x > -10; x -= 12 + rnd() * 20) lumps.push(lump(x));
    return true;
  }
  // путь: лента → стрела погрузчика (svg 6..102 по y44, затем к 120,54) → падение в трюм
  function pathY(x) {
    var b0 = Lx + 96 * s;
    if (x <= b0) return by - 3;
    return by - 3 + Math.min(1, (x - b0) / (18 * s)) * 10 * s;
  }
  function draw(t, dt) {
    if (!W && !layout()) return;
    var sec = (dt || 0) / 1000, y = scrollY, dy = Math.abs(y - lastY); lastY = y;
    if (sec) boost += ((Math.min(420, dy / sec * .5)) - boost) * Math.min(1, sec * 4);
    var v = 38 + boost; off += v * sec;
    ctx.clearRect(0, 0, W, H);
    var end = Lx * prog, ice = "rgba(169,216,222,";
    // лента: верхняя (рабочая) и нижняя (холостая) ветви
    ctx.lineWidth = 2; ctx.strokeStyle = ice + ".55)"; ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(end, by); ctx.stroke();
    ctx.lineWidth = 1; ctx.strokeStyle = ice + ".22)"; ctx.beginPath(); ctx.moveTo(0, by + 13); ctx.lineTo(end, by + 13); ctx.stroke();
    // ролики со спицами: вращаются со скоростью ленты
    var pitch = 28, ph = off % pitch, ang = off / 4;
    for (var x = -ph; x < end; x += pitch) {
      ctx.strokeStyle = ice + ".45)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, by + 6.5, 4, 0, 6.283); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * 4, by + 6.5 + Math.sin(ang) * 4); ctx.lineTo(x - Math.cos(ang) * 4, by + 6.5 - Math.sin(ang) * 4); ctx.stroke();
    }
    // опоры и шкала километров (23 км на длину ленты)
    ctx.strokeStyle = ice + ".16)";
    for (var k = 0; k <= 23; k++) {
      var kx = 8 + (Lx - 16) * k / 23; if (kx > end) break;
      var big = k % 5 === 0 || k === 23; ctx.beginPath(); ctx.moveTo(kx, by + 18); ctx.lineTo(kx, by + (big ? 30 : 23)); ctx.stroke();
    }
    // уголь
    var b1 = Lx + 114 * s;
    for (var i = lumps.length - 1; i >= 0; i--) {
      var L = lumps[i];
      if (!L.fall) { L.x += v * sec; if (L.x > b1) { L.fall = true; L.fy = pathY(b1); L.vy = 10; } }
      else { L.vy += 900 * sec; L.fy += L.vy * sec; L.x += 14 * sec; }
      if (L.fall && L.fy > holdY) { lumps.splice(i, 1); continue; }
      if (L.x > end && !L.fall) continue;
      var ly = L.fall ? L.fy : pathY(L.x) - L.r * .45;
      ctx.save(); ctx.translate(L.x, ly); ctx.rotate(L.fall ? L.rot + L.fy * .05 : 0);
      ctx.beginPath(); L.pts.forEach(function (p, j) { j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath();
      ctx.fillStyle = "#070B0D"; ctx.fill(); ctx.strokeStyle = ice + ".38)"; ctx.lineWidth = .8; ctx.stroke(); ctx.restore();
    }
    // новые куски с разреза (слева)
    var first = lumps[lumps.length - 1];
    if (!first || first.x > 8 + rnd() * 14) lumps.push(lump(-8));
  }

  layout();
  if (KIT.raf) KIT.raf(cv, draw, 60); else draw(0, 0);
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { W = 0; layout(); draw(0, 0); }, 120); });

  // живой расчёт: мощность погрузки 10,2 тыс. т/ч (eastmining.ru, «Бизнес-модель»)
  var lt = hero.querySelector(".lv-t"), ln = hero.querySelector(".lv-n"), t0 = Date.now();
  function tick() {
    var sc = Math.floor((Date.now() - t0) / 1000);
    lt.textContent = Math.floor(sc / 60) + ":" + String(sc % 60).padStart(2, "0");
    ln.textContent = Math.round(sc * 10200 / 3600).toLocaleString("ru-RU") + " т";
  }
  tick(); setInterval(tick, 1000);

  // курсор-ролик (только точный указатель)
  if (KIT.FINE && !REDUCED) (function () {
    var c = d.querySelector(".roll"), sp = c.querySelector(".roll-s"), x = -99, y = -99, tx = x, ty = y, a = 0, on = 0;
    root.classList.add("has-roll");
    addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; if (!on) { on = 1; x = tx; y = ty; } c.classList.toggle("is-link", !!e.target.closest("a,button")); }, { passive: true });
    (function loop() { var dx = tx - x, dy = ty - y; x += dx * .3; y += dy * .3; a += (Math.abs(dx) + Math.abs(dy)) * 1.2;
      c.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; sp.style.transform = "rotate(" + (a % 360).toFixed(1) + "deg)"; requestAnimationFrame(loop); })();
    sp.style.transformOrigin = "12px 12px";
  })();

  // оркестрованный вход ≤ 3,5 с
  if (!window.gsap || !root.classList.contains("anim")) { root.classList.remove("anim"); prog = 1; return; }
  var q = function (sel) { return hero.querySelectorAll(sel); }, P = { p: 0 };
  root.classList.remove("anim");
  gsap.timeline({ defaults: { ease: "expo.out" } })
    .fromTo(".h-band", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.4, ease: "power3.inOut" }, 0)
    .from(".h-band img", { scale: 1.14, duration: 2.4, ease: "power2.out" }, 0)
    .from(".h-kick", { autoAlpha: 0, y: 10, duration: .8 }, .15)
    .from(q(".ln>span"), { yPercent: 105, duration: 1.1, stagger: .12 }, .25)
    .from([".h-lead", ".h-cta"], { autoAlpha: 0, y: 16, duration: .9, stagger: .08 }, .9)
    .to(P, { p: 1, duration: 1.5, ease: "power2.inOut", onUpdate: function () { prog = P.p; } }, 1.1)
    .from(".ship", { autoAlpha: 0, x: 30, duration: 1 }, 1.7)
    .from(".h-band figcaption", { autoAlpha: 0, x: -10, duration: .7 }, 1.4)
    .from(q(".st"), { autoAlpha: 0, y: 10, duration: .8, stagger: .16 }, 2.0)
    .from(".h-live", { autoAlpha: 0, duration: .8 }, 2.6);
})();
