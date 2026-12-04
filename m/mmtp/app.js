/* ММТП «Ворота Колымы»: створки, калькулятор тарифов, пропуск по шагам, доска техники, курсор-крюк */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, R = !!K.REDUCED, FINE = !!K.FINE;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var G = window.gsap, ST = window.ScrollTrigger;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  try { sessionStorage.setItem("mmtp-seen", 1); } catch (e) {}
  var heroTl = null;
  /* преролл: 2,3 с, «Пропустить» (клик, Esc), только первый заход за сессию */
  (function () {
    if (!root.classList.contains("has-intro")) return;
    var done = false, tm = setTimeout(end, 2300);
    function end(skip) {
      if (done) return; done = true; clearTimeout(tm); root.classList.add("intro-out");
      if (skip && heroTl && heroTl.time() < .2) heroTl.restart();
      setTimeout(function () { root.classList.remove("has-intro", "intro-out"); d.removeEventListener("keydown", esc); }, 320);
    }
    function esc(e) { if (e.key === "Escape") end(true); }
    $(".in-skip").addEventListener("click", function () { end(true); });
    d.addEventListener("keydown", esc);
  })();
  if (G && window.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin);

  /* кнопки: перекат текста и заливка из точки входа */
  var narrow = matchMedia("(max-width:700px)").matches;
  $$(".btn .roll").forEach(function (r) { var s = d.createElement("span"), t = (narrow && r.dataset.tm) || r.getAttribute("data-t"); s.className = "rl"; s.setAttribute("data-t", t); s.textContent = t; r.textContent = ""; r.appendChild(s); });
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var q = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - q.left + "px"); b.style.setProperty("--my", e.clientY - q.top + "px"); }); });
  /* подсветка за курсором у карточек путей */
  $$(".route").forEach(function (c) { c.addEventListener("pointermove", function (e) { var q = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - q.left + "px"); c.style.setProperty("--y", e.clientY - q.top + "px"); }); });

  /* прогресс чтения */
  var pg = $(".progress");
  function prog() { var h = root.scrollHeight - innerHeight; pg.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener("scroll", prog, { passive: true }); prog();

  /* меню: бегунок под текущим разделом */
  (function () {
    var links = $$(".nav a"), run = $(".nav-run"), cur = null;
    function move(a) { if (!a || innerWidth <= 900) return; run.classList.add("on"); run.style.width = a.offsetWidth - 24 + "px"; run.style.transform = "translateX(" + (a.offsetLeft + 12) + "px)"; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]; links.forEach(function (l) { l.removeAttribute("aria-current"); }); if (a) { a.setAttribute("aria-current", "true"); cur = a; move(a); } else run.classList.remove("on"); } }); }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach(function (s) { io.observe(s); });
    links.forEach(function (a) { a.addEventListener("click", function () { var b = $("[data-burger]"); if (b && b.getAttribute("aria-expanded") === "true") b.click(); }); });
    addEventListener("resize", function () { move(cur); });
  })();

  /* видео: играет только на экране и без reduced motion */
  function vid(v, cond) {
    if (!v || R) return; var vis = false;
    function upd() { var on = vis && !d.hidden && (!cond || cond()); if (on) { if (v.paused) { v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); } } else if (!v.paused) v.pause(); }
    K.onView(v, function (s) { vis = s; upd(); }, { rootMargin: "100px" }); d.addEventListener("visibilitychange", upd); return upd;
  }

  /* ===== ВОРОТА ===== */
  (function () {
    var gate = $(".gate"), pin = $(".gate-pin"), L = $(".leaf-l"), Rr = $(".leaf-r"), bay = $(".bay"), tg = $(".gate-tg"), leaves = $(".leaves");
    var cams = $$(".cam"), rods = $$(".rod"), P = 0, wasGone = null, wasOpen = null;
    var vUpd = vid($(".bay-v"), function () { return P > .04; });
    function range() { return gate.offsetHeight - innerHeight; }
    function set(p) {
      P = p;
      var u = seg(p, 0, .13), o = ease(seg(p, .1, .66)), c = seg(p, .58, .86);
      cams.forEach(function (c2) { c2.style.setProperty("--cam", (-90 * u).toFixed(1) + "deg"); });
      rods.forEach(function (r) { r.style.setProperty("--rod", (-36 * u).toFixed(1) + "px"); });
      L.style.setProperty("--al", (-100 * o).toFixed(2) + "deg"); Rr.style.setProperty("--ar", (100 * o).toFixed(2) + "deg");
      L.style.setProperty("--sh", (o * .7).toFixed(3)); Rr.style.setProperty("--sh", (o * .7).toFixed(3));
      leaves.style.setProperty("--op", o.toFixed(3));
      var gone = o > .5;
      if (gone !== wasGone) { wasGone = gone; $$(".leaf").forEach(function (l) { l.style.pointerEvents = gone ? "none" : ""; l.setAttribute("aria-hidden", gone); l.inert = gone; }); }
      bay.style.setProperty("--bz", (1.18 - .18 * o).toFixed(4));
      bay.style.setProperty("--bo", c.toFixed(3));
      var open = o > .6;
      if (open !== wasOpen) { wasOpen = open; gate.classList.toggle("is-open", open); tg.setAttribute("aria-pressed", open); tg.lastElementChild.textContent = open ? "Закрыть ворота" : "Открыть ворота"; }
      if (vUpd) vUpd();
    }
    if (!root.classList.contains("anim")) { gate.classList.add("is-static"); return; }
    function onScroll() { var r = range(), y = scrollY - gate.offsetTop; set(r > 0 ? clamp(y / r, 0, 1) : 0); }
    if (ST) ST.create({ trigger: gate, start: "top top", end: "bottom bottom", onUpdate: function (s) { set(s.progress); } });
    else addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    tg.addEventListener("click", function () {
      var y = gate.offsetTop + (P > .6 ? 0 : range() * .92);
      if (K.lenis) K.lenis.scrollTo(y, { duration: 1.8 }); else scrollTo({ top: y, behavior: "smooth" });
    });
    /* вход: створки сходятся, слово выезжает от шва (механика Split Reveal из 21st.dev) */
    if (G && !root.classList.contains("no-anim")) {
      var tl = G.timeline({ delay: root.classList.contains("has-intro") ? 1.45 : .1, defaults: { ease: "power3.out" } });
      heroTl = tl;
      tl.from(L, { "--al": "-14deg", duration: 1.4, ease: "power2.out" }, 0)
        .from(Rr, { "--ar": "14deg", duration: 1.4, ease: "power2.out" }, 0)
        .fromTo(".leaf-l .word span", { clipPath: "inset(0 0 0 100%)", y: 24 }, { clipPath: "inset(0 0 0 0%)", y: 0, duration: 1.1 }, .35)
        .fromTo(".leaf-r .word span", { clipPath: "inset(0 100% 0 0)", y: 24 }, { clipPath: "inset(0 0% 0 0)", y: 0, duration: 1.1 }, .45)
        .from(".stencil", { opacity: 0, y: -12, duration: .7, stagger: .1 }, .7)
        .from(".leaf-l-lead,.leaf-r-lead", { opacity: 0, y: 16, duration: .8, stagger: .1 }, .9)
        .from(".leaf .btn", { opacity: 0, y: 16, duration: .8, stagger: .1 }, 1.05)
        .from(cams, { rotate: 30, opacity: 0, duration: .8, stagger: .06, ease: "back.out(2)" }, 1.1)
        .from(tg, { opacity: 0, y: 14, duration: .7 }, 1.5);
    }
    /* тихая жизнь: створки чуть отзываются на мышь */
    if (FINE && G) {
      pin.addEventListener("pointermove", function (e) { if (P < .05) { L.style.translate = ((e.clientX / innerWidth - .5) * -6).toFixed(1) + "px 0"; Rr.style.translate = ((e.clientX / innerWidth - .5) * -6).toFixed(1) + "px 0"; } });
    }
  })();

  /* атмосфера: редкий снег над бухтой */
  (function () {
    if (R) return; var bay = $(".bay"), cv = d.createElement("canvas"); cv.className = "snow"; cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"; bay.insertBefore(cv, $(".bay-copy"));
    var x = cv.getContext("2d"), W = 0, H = 0, fl = [], dpr = Math.min(devicePixelRatio || 1, 2);
    function sz() { W = cv.width = cv.offsetWidth * dpr; H = cv.height = cv.offsetHeight * dpr; }
    sz(); addEventListener("resize", sz);
    for (var i = 0; i < 55; i++) fl.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .02 + Math.random() * .05, w: Math.random() * 6 });
    K.raf(cv, function (t, dt) { x.clearRect(0, 0, W, H); x.fillStyle = "rgba(240,246,250,.75)"; fl.forEach(function (f) { f.y += f.s * dt / 1000; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } var px = (f.x + Math.sin(t / 2400 + f.w) * .012) * W; x.beginPath(); x.arc(px, f.y * H, f.r * dpr, 0, 6.283); x.fill(); }); });
  })();

  /* ===== УСЛУГИ: панели ===== */
  (function () {
    var ps = $$(".panel");
    function on(i, focus) { ps.forEach(function (p, j) { var a = j === i; p.classList.toggle("is-on", a); var t = $(".pn-tab", p); t.setAttribute("aria-selected", a); t.tabIndex = a ? 0 : -1; if (a && focus) t.focus(); }); }
    ps.forEach(function (p, i) {
      var t = $(".pn-tab", p); t.addEventListener("click", function () { on(i); });
      if (FINE) p.addEventListener("pointerenter", function () { on(i); });
      t.addEventListener("keydown", function (e) { var k = e.key, n = ps.length; if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); on((i + 1) % n, true); } if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); on((i + n - 1) % n, true); } });
    });
    on(0);
  })();

  /* ===== ТАРИФЫ: калькулятор ===== */
  (function () {
    var T = window.TARIFF; if (!T) return;
    var f = $("#calc"), sel = $("#c-cargo"), qty = $("#c-qty"), days = $("#c-days"), out = $("#c-total"), rate = $("#c-rate"), store = $("#c-store"), unit = $("#c-unit");
    var fmt = function (n, dg) { return n.toLocaleString("ru-RU", { minimumFractionDigits: dg || 0, maximumFractionDigits: dg || 0 }); };
    var shown = 0, tw = null;
    function fill() {
      var dir = f.dir.value, v = sel.value; sel.innerHTML = "";
      T[dir].forEach(function (r, i) { var o = d.createElement("option"); o.value = i; o.textContent = r[0] + ". " + r[1] + " (" + r[2] + ")"; sel.appendChild(o); });
      if (v && sel.options[v]) sel.value = v; calc();
    }
    function calc() {
      var r = T[f.dir.value][+sel.value || 0], vi = +f.querySelector("input[name=var]:checked").value;
      var q = Math.max(0, parseFloat(String(qty.value).replace(",", ".")) || 0), dd = Math.max(0, parseInt(days.value, 10) || 0);
      var pr = r[3][vi] || 0, st = r[3][4], tot = pr * q + (st ? st * q * dd : 0);
      unit.textContent = r[2] === "ед." ? "ед." : "т";
      rate.textContent = "Погрузка и выгрузка: " + fmt(pr, 1) + " ₽ за " + r[2] + " × " + fmt(q) + " = " + fmt(pr * q, 2) + " ₽";
      store.textContent = st == null ? "Ставка хранения для этой позиции в таблице не указана" : "Хранение: " + fmt(st, 1) + " ₽ в сутки за " + r[2] + (dd ? " × " + fmt(q) + " × " + dd + " сут. = " + fmt(st * q * dd, 2) + " ₽" : "");
      if (G && !R) { if (tw) tw.kill(); var o = { v: shown }; tw = G.to(o, { v: tot, duration: .9, ease: "power3.out", onUpdate: function () { out.textContent = fmt(o.v, 2); }, onComplete: function () { shown = tot; out.textContent = fmt(tot, 2); } }); }
      else { out.textContent = fmt(tot, 2); } shown = tot;
    }
    f.addEventListener("change", function (e) { if (e.target.name === "dir") fill(); else calc(); });
    f.addEventListener("input", calc);
    f.addEventListener("submit", function (e) { e.preventDefault(); });
    fill(); sel.value = 29; calc(); // по умолчанию — 20-футовый гружёный контейнер
  })();

  /* табло: статус контейнера — демо, ничего не отправляет */
  (function () {
    var f = $("#box"), n = $("#box-n"), o = $("#box-out"); if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var v = n.value.trim().toUpperCase().replace(/\s/g, "");
      o.textContent = /^[A-Z]{4}\d{7}$/.test(v) ? "Номер " + v + " принят. В рабочей версии здесь будет статус из системы порта." : "Введите номер в формате ISO 6346: четыре буквы и семь цифр.";
    });
  })();

  /* ===== ПРОПУСК: шаги, линия, фото (механика Scroll Reveal Content из 21st.dev) ===== */
  (function () {
    var steps = $$(".step"), phs = $$(".ps-ph"), line = $(".st-line");
    function act(i) { steps.forEach(function (s, j) { s.classList.toggle("is-on", j <= i); }); phs.forEach(function (p, j) { p.classList.toggle("is-on", j === i); }); }
    if (ST && !R && innerWidth > 900) {
      steps.forEach(function (s, i) { ST.create({ trigger: s, start: "top 62%", end: "bottom 62%", onToggle: function (st) { if (st.isActive) act(i); } }); });
      ST.create({ trigger: ".steps", start: "top 62%", end: "bottom 70%", scrub: true, onUpdate: function (s) { line.style.setProperty("--sp", s.progress.toFixed(3)); } });
    } else { line.style.setProperty("--sp", 1); steps.forEach(function (s) { s.classList.add("is-on"); }); }
  })();

  /* ===== ФЛОТ: кадр раскрывается до краёв ===== */
  vid($(".fl-v"));
  if (ST && !R) ST.create({ trigger: ".fl-stage", start: "top bottom", end: "top top", scrub: true, onUpdate: function (s) { $(".fl-stage").style.setProperty("--ci", (6 * (1 - s.progress)).toFixed(2) + "%"); } });
  else $(".fl-stage").style.setProperty("--ci", "0%");

  /* ===== ТЕХНИКА: доска грузоподъёмности ===== */
  (function () {
    // [тип, фильтр, название, грузоподъёмность т, характеристики, фото] — magadanport.ru/o-porte/tehnika-terminala/
    var U = [
      ["Мобильный кран", "crane", "Liebherr LHM 420", 124, "вылет до 48 м · масса 389 т"],
      ["Портальный кран", "crane", "«Кондор»", 40, "вылет до 32 м · масса 371 т"],
      ["Контейнерный перегружатель", "crane", "Перегружатель", 30.5, "вылет до 34,6 м · масса 641 т"],
      ["Портальный кран", "crane", "«Сокол»", 20, "вылет до 32 м · масса 238 т"],
      ["Портовый тягач", "reach", "Terberg RoTruk TERB-3250", 71, "192 л. с. · масса 11 т"],
      ["Ричстакер", "reach", "SANY", 45, "340 л. с. · высота подъёма 15,1 м", "sany"],
      ["Ричстакер", "reach", "Kalmar 450-65S5", 45, "340 л. с. · высота подъёма 15,1 м"],
      ["Фронтальный погрузчик", "load", "Komatsu WA470", 18, "ковш 4,2 м³ · 277 л. с.", "wa470"],
      ["Вилочный погрузчик", "load", "Kalmar DCE 160-12", 16, "237 л. с. · подъём 5 м"],
      ["Вилочный погрузчик", "load", "Toyota 4FD100", 10, "159 л. с. · подъём 6 м"],
      ["Фронтальный погрузчик", "load", "Komatsu WA200", 7, "ковш 2,0 м³ · 126 л. с.", "wa200"],
      ["Фронтальный погрузчик", "load", "Doosan SD200", 6.4, "ковш 1,7 м³ · 220 л. с.", "sd200"],
      ["Вилочный погрузчик", "load", "Toyota 02-7FDA50", 5, "77 л. с. · подъём 6 м"],
      ["Вилочный погрузчик", "load", "Toyota 02-5FD45", 5, "85 л. с. · подъём 5 м"],
      ["Вилочный погрузчик", "load", "Toyota 62-8FD25", 2.5, "49 л. с. · подъём 7 м"]
    ];
    var b = $("#board"), max = 124;
    U.forEach(function (u) {
      var li = d.createElement("li"); li.className = "unit" + (u[5] ? " has-ph" : ""); li.dataset.f = u[1]; li.tabIndex = u[5] ? 0 : -1;
      if (!u[5]) li.removeAttribute("tabindex");
      li.innerHTML = (u[5] ? '<div class="u-ph"><img src="img/' + u[5] + '.webp" alt="' + u[2] + ' в порту" loading="lazy"></div>' : "") +
        '<p class="u-type">' + u[0] + '</p><p class="u-name">' + u[2] + '</p><div><p class="u-cap"><b class="num">' + String(u[3]).replace(".", ",") + '</b><span>т</span></p><div class="u-bar"><i style="--w:' + Math.max(.03, u[3] / max).toFixed(3) + '"></i></div><p class="u-spec">' + u[4] + "</p></div>";
      if (u[5]) li.setAttribute("data-cur", "Фото");
      b.appendChild(li);
    });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .3 });
    $$(".unit").forEach(function (u) { io.observe(u); });
    $$(".th-filter button").forEach(function (bt) {
      bt.addEventListener("click", function () {
        var f = bt.dataset.f; $$(".th-filter button").forEach(function (x) { x.setAttribute("aria-pressed", x === bt); });
        var vis = $$(".unit").filter(function (u) { var on = f === "all" || u.dataset.f === f; u.classList.toggle("is-off", !on); return on; });
        if (G && !R) G.fromTo(vis, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .5, stagger: .04, ease: "power2.out", clearProps: "opacity,transform" });
        if (ST) ST.refresh();
      });
    });
  })();
  vid($(".th-v"));

  /* ===== О ПОРТЕ: панорама и линия истории ===== */
  if (ST && !R) {
    ST.create({ trigger: ".pano", start: "top bottom", end: "bottom top", scrub: true, onUpdate: function (s) { var p = $(".pano"), im = $(".pano img"); var dx = Math.max(0, im.offsetWidth - p.offsetWidth); im.style.setProperty("--px", (-dx * s.progress).toFixed(1) + "px"); } });
    if (window.DrawSVGPlugin) G.fromTo(".tl-path", { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", scrollTrigger: { trigger: ".tl", start: "top 80%", end: "top 35%", scrub: true } });
    if (!narrow) G.from(".tl li", { opacity: 0, y: 20, stagger: .08, duration: .6, scrollTrigger: { trigger: ".tl", start: "top 78%" } });
    ST.create({ trigger: ".contacts", start: "top bottom", end: "bottom top", scrub: true, onUpdate: function (s) { $(".ct-bg img").style.setProperty("--cy", ((s.progress - .5) * 60).toFixed(1) + "px"); } });
  }

  /* ===== курсор: крюк на тросе, качается от скорости ===== */
  (function () {
    if (!FINE || R) return;
    var c = $(".cur"), arm = $(".cur-arm"), tag = $(".cur-tag"), mx = -100, my = -100, x = -100, y = -100, ang = 0, va = 0, lx = 0, sleep = true, id = 0;
    root.classList.add("has-cur");
    function loop() {
      var px = x; x += (mx - x) * .28; y += (my - y) * .28;
      var vx = x - px; va += (-vx * .9 - ang * .06) ; va *= .86; ang += va * .12; ang = clamp(ang, -38, 38);
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      arm.style.transform = "rotate(" + ang.toFixed(2) + "deg)";
      if (Math.abs(mx - x) < .2 && Math.abs(my - y) < .2 && Math.abs(ang) < .05 && Math.abs(va) < .05) { sleep = true; return; }
      id = requestAnimationFrame(loop);
    }
    addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; if (sleep) { sleep = false; id = requestAnimationFrame(loop); } }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("a,button,label,[data-cur]"), txt = e.target.closest("input,select,textarea");
      c.classList.toggle("is-text", !!txt); c.classList.toggle("is-link", !!t && !txt);
      tag.textContent = t ? (t.getAttribute("data-cur") || "Открыть") : "";
    });
    d.addEventListener("pointerleave", function () { mx = -100; my = -100; });
    void lx; void id;
  })();
})();
