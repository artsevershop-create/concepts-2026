(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  var fmt = function (n) { return Math.round(n).toLocaleString("ru-RU").replace(/ |\s/g, " "); };

  /* ---------- калькулятор (механика 21st «Volume Pricing Card»: ползунок + живой пересчёт с перекатом цифр) ---------- */
  // цены — с kamcement.ru/products (цемент ЦЕМ I 42,5Н, бетон, растворы)
  var CAT = {
    cem: { unit: "т", max: 100, def: 10, items: [
      { n: "Навал цементовозом", s: "13 050 ₽ за тонну", calc: function (q) { return [q * 13050, "Навал, цементовоз 20–40 т"]; } },
      { n: "Навал в МКР 1 т", s: "13 500 ₽ за тонну", calc: function (q) { var u = Math.ceil(q); return [u * 13500, u + " МКР по 1 т"]; } },
      { n: "Навал в МКР 1,5 т", s: "13 000 ₽ за тонну", calc: function (q) { var u = Math.ceil(q / 1.5); return [u * 1.5 * 13000, u + " МКР по 1,5 т = " + String(u * 1.5).replace(".", ",") + " т"]; } },
      { n: "МКР: 25 мешков × 40 кг", s: "18 250 ₽ за тонну", calc: function (q) { var u = Math.ceil(q); return [u * 18250, u + " МКР по 1 т, " + u * 25 + " мешков"]; } },
      { n: "МКР: 40 мешков × 50 кг", s: "37 800 ₽ за 2 т", calc: function (q) { var u = Math.ceil(q / 2); return [u * 37800, u + " МКР по 2 т, " + u * 40 + " мешков"]; } },
      { n: "МКР: 50 мешков × 40 кг", s: "38 050 ₽ за 2 т", calc: function (q) { var u = Math.ceil(q / 2); return [u * 38050, u + " МКР по 2 т, " + u * 50 + " мешков"]; } },
      { n: "Мешок 40 кг", s: "725 ₽ за мешок", calc: function (q) { var u = Math.ceil(q * 25); return [u * 725, u + " мешков по 40 кг"]; } },
      { n: "Мешок 50 кг", s: "900 ₽ за мешок", calc: function (q) { var u = Math.ceil(q * 20); return [u * 900, u + " мешков по 50 кг"]; } }
    ] },
    bet: { unit: "м³", max: 100, def: 12, items: [
      ["В7,5 М-100", 8000], ["В12,5 М-150", 8400], ["В15 М-200", 9000], ["В20 М-250", 9700], ["В22,5 М-300", 10100], ["В25 М-350", 10700], ["В30 М-400", 11000], ["В35 М-450", 11200]
    ].map(function (x) { return { n: x[0], s: fmt(x[1]) + " ₽ за м³", calc: function (q) { return [q * x[1], fmt(q) + " м³ бетона " + x[0]]; } }; }) },
    sol: { unit: "м³", max: 50, def: 5, items: [["М-100", 8500], ["М-150", 8800], ["М-200", 9200], ["М-250", 9400]]
      .map(function (x) { return { n: "Раствор " + x[0], s: fmt(x[1]) + " ₽ за м³", calc: function (q) { return [q * x[1], fmt(q) + " м³ раствора " + x[0]]; } }; }) }
  };
  // самопроверка цен
  console.assert(CAT.cem.items[6].calc(1)[0] === 18125 && CAT.cem.items[4].calc(3)[0] === 75600 && CAT.bet.items[2].calc(2)[0] === 18000, "calc");

  (function calc() {
    var box = $(".calc"); if (!box) return;
    var tabs = $$(".seg button", box), list = $(".calc-items", box), qty = $("#qty"), qo = $("#qty-o"), num = $(".calc-num", box), unit = $(".calc-unit", box), pile = $(".calc-pile", box), seg = $(".seg", box), ticks = $$(".calc-ticks span", box);
    var g = "cem", sel = 0, shownSum = 0, tw = null;
    function render() {
      var c = CAT[g];
      list.innerHTML = "";
      c.items.forEach(function (it, i) {
        var b = d.createElement("button"); b.type = "button"; b.className = "ci"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", i === sel);
        b.innerHTML = "<b>" + it.n + "</b><span>" + it.s + "</span>"; b.tabIndex = i === sel ? 0 : -1;
        b.addEventListener("click", function () { sel = i; render(); b = list.children[i]; b && b.focus(); });
        list.appendChild(b);
      });
      qty.max = c.max; ticks.forEach(function (t, k) { t.textContent = Math.max(1, Math.round(c.max * k / 4)); });
      upd();
    }
    list.addEventListener("keydown", function (e) {
      var n = CAT[g].items.length, k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
      e.preventDefault(); sel = (sel + k + n) % n; render(); list.children[sel].focus();
    });
    function upd() {
      var c = CAT[g], q = +qty.value, r = c.items[sel].calc(q);
      qo.textContent = fmt(q) + " " + c.unit;
      qty.style.setProperty("--f", ((q - 1) / (c.max - 1) * 100) + "%");
      unit.textContent = r[1] + ". Без учёта доставки.";
      var k = Math.min(1, q / c.max);
      pile.style.setProperty("--h", (18 + 80 * Math.sqrt(k)) + "%"); pile.style.setProperty("--w", (8 + 40 * Math.sqrt(k)) + "%");
      var to = r[0];
      if (G && !REDUCED) { tw && tw.kill(); var o = { v: shownSum }; tw = G.to(o, { v: to, duration: .6, ease: "power3.out", onUpdate: function () { num.textContent = fmt(o.v); shownSum = o.v; } }); }
      else { num.textContent = fmt(to); shownSum = to; }
      var msg = $("#msg"); if (msg && msg.dataset.auto !== "0") { msg.value = "Расчёт: " + c.items[sel].n + ", " + fmt(q) + " " + c.unit + " — " + fmt(to) + " ₽ по прайсу"; }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { tabs.forEach(function (x) { x.setAttribute("aria-selected", x === t); }); g = t.dataset.g; sel = 0; qty.value = CAT[g].def; seg.style.setProperty("--i", i); render(); });
    });
    $("#msg") && $("#msg").addEventListener("input", function () { this.dataset.auto = "0"; });
    qty.addEventListener("input", upd);
    render();
  })();

  /* ---------- курсор: строительный отвес, качается от горизонтальной скорости (пружина), над ссылкой — подпись ---------- */
  (function cursor() {
    var c = $(".cur"); if (!c || !FINE || REDUCED) return;
    root.classList.add("cur-on");
    var tag = $(".cur-tag", c), x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, a = 0, va = 0, run = 0;
    function loop() {
      var px = cx; cx += (x - cx) * .3; cy += (y - cy) * .3;
      va += (clamp(-(cx - px) * 2.2, -38, 38) - a) * .12; va *= .82; a += va; // маятник догоняет наклон от скорости
      c.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; c.style.setProperty("--a", a.toFixed(2) + "deg");
      run = Math.abs(x - cx) + Math.abs(y - cy) > .3 || Math.abs(a) + Math.abs(va) > .05 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("mousemove", function (e) { x = e.clientX; y = e.clientY; c.classList.add("is-live"); if (!run) run = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("mouseover", function (e) {
      var l = e.target.closest("a,button,summary,.strip,input[type=range]"), t = "";
      if (l) t = l.matches(".strip") ? "Тяните" : /^tel:/.test(l.getAttribute("href") || "") ? "Позвонить" : /^mailto:/.test(l.getAttribute("href") || "") ? "Написать" : l.matches("summary") ? "Раскрыть" : l.matches("input") ? "Объём" : l.matches(".bag") ? "К расчёту" : (l.getAttribute("href") || "").charAt(0) === "#" ? "Перейти" : l.target === "_blank" ? "Открыть" : "Нажать";
      c.classList.toggle("is-link", !!l); c.classList.toggle("on-dark", !!e.target.closest('[data-theme="night"],.ftr,.calc-r,.nav.is-open'));
      tag.textContent = t; c.classList.toggle("is-tag", !!t);
    });
  })();

  /* ---------- кнопки: заливка из точки входа ---------- */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", (e.clientX - r.left) + "px"); b.style.setProperty("--y", (e.clientY - r.top) + "px"); });
    b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", (e.clientX - r.left) + "px"); b.style.setProperty("--y", (e.clientY - r.top) + "px"); });
  });

  /* ---------- подсветка карточек за курсором ---------- */
  if (FINE) d.addEventListener("pointermove", function (e) { var c = e.target.closest && e.target.closest(".ci,.lab-serv"); if (!c) return; var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px"); }, { passive: true });

  /* ---------- прогресс чтения и меню с бегунком ---------- */
  var bar = $(".prog i"), links = $$(".nav>a"), runner = $(".nav-run");
  var secs = links.map(function (a) { return $(a.hash); });
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = scrollY, h = root.scrollHeight - innerHeight;
      bar && bar.style.setProperty("--p", h > 0 ? (y / h).toFixed(4) : 0);
      var cur = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle("is-cur", i === cur); if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (runner && innerWidth > 900) { var a = links[cur]; if (a) { runner.style.left = a.offsetLeft + "px"; runner.style.width = a.offsetWidth + "px"; runner.style.opacity = 1; } else runner.style.opacity = 0; }
    });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- бегущая строка: скорость и направление от прокрутки ---------- */
  (function run() {
    var t = $(".run-t"); if (!t) return;
    t.innerHTML += t.innerHTML; // вторая копия — бесшовный цикл
    if (REDUCED || !window.KIT || !KIT.raf) return;
    var x = 0, w = 1, last = scrollY, v = 0, dir = 1;
    function size() { w = t.scrollWidth / 2 || 1; } size(); addEventListener("resize", size);
    KIT.raf(t.parentNode, function (time, dt) {
      var dy = scrollY - last; last = scrollY; if (dy) dir = dy > 0 ? 1 : -1;
      v += (Math.min(Math.abs(dy), 90) - v) * .08;
      x -= (.5 + v * .22) * dir * (dt || 16) / 16;
      if (x <= -w) x += w; else if (x > 0) x -= w;
      t.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    });
  })();

  /* ---------- лента объектов: перетаскивание мышью, колесо по горизонтали остаётся нативным ---------- */
  (function strip() {
    var s = $(".strip"); if (!s) return;
    var down = false, sx = 0, sl = 0, moved = 0;
    s.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = s.scrollLeft; s.classList.add("drag"); });
    addEventListener("pointermove", function (e) { if (!down) return; moved = Math.abs(e.clientX - sx); s.scrollLeft = sl - (e.clientX - sx); });
    addEventListener("pointerup", function () { down = false; s.classList.remove("drag"); });
    s.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); s.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 320, behavior: REDUCED ? "auto" : "smooth" }); } });
  })();

  /* ---------- карта по клику ---------- */
  $$(".map-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var m = b.closest(".map"), f = d.createElement("iframe");
      f.src = b.dataset.map; f.title = "Камчатцемент на Яндекс Картах"; f.loading = "lazy"; f.allowFullscreen = true;
      m.appendChild(f); m.classList.add("on"); f.focus();
    });
  });

  /* ---------- задержки полос техники ---------- */
  $$(".bars li").forEach(function (li, i) { li.style.setProperty("--d", i * 70); });

  /* ---------- пепел на тёмных секциях (одна атмосфера, ≤ 40 частиц, пауза вне экрана) ---------- */
  (function ash() {
    if (REDUCED || innerWidth < 761 || !window.KIT || !KIT.raf) return;
    $$("#plant").forEach(function (s) {
      var c = d.createElement("canvas"); c.className = "ash"; c.setAttribute("aria-hidden", "true"); s.insertBefore(c, s.firstChild);
      var ctx = c.getContext("2d"), P = [], W = 0, H = 0;
      function size() { var r = Math.min(devicePixelRatio || 1, 1.5); W = c.width = s.offsetWidth * r; H = c.height = s.offsetHeight * r; }
      size(); addEventListener("resize", size);
      for (var i = 0; i < 40; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, v: .00004 + Math.random() * .00008, w: Math.random() * 6.28 });
      KIT.raf(c, function (t, dt) {
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < P.length; i++) { var p = P[i]; p.y += p.v * dt; p.x += Math.sin(t / 1800 + p.w) * .00012; if (p.y > 1) { p.y = 0; p.x = Math.random(); }
          ctx.fillStyle = "rgba(220,214,204," + (.12 + p.r * .08) + ")"; ctx.beginPath(); ctx.arc(p.x * W, p.y * H, p.r * 1.5, 0, 6.29); ctx.fill(); }
      });
    });
  })();

  /* ---------- GSAP: параллакс фото, линия истории ---------- */
  if (!G || REDUCED) return;
  if (ST) G.registerPlugin(ST); if (window.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin);
  if (!ST) return;
  if (innerWidth > 760) $$(".ph img").forEach(function (im) {
    G.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
  });
  var line = $(".tl-line path");
  if (line && window.DrawSVGPlugin) G.fromTo(line, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: ".tl", start: "top 70%", end: "bottom 60%", scrub: true } });
})();
