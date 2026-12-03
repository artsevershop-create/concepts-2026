/* ГК «Базис» — концепция. Курсор-окно, кнопки, GSAP-вход с маской «Λ», сцена «Силуэт цен», рассрочка, карта офисов, прогресс «Далее». */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G) G.registerPlugin.apply(G, [ST, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, at, par) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
  var mln = function (v) { return v.toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " млн ₽"; };
  var rub = function (v) { return Math.round(v).toLocaleString("ru-RU") + " ₽"; };

  /* шторка: один раз за сессию */
  if (!root.classList.contains("seen") && !REDUCED) {
    setTimeout(function () { root.classList.add("go"); }, 650);
    setTimeout(function () { var c = $(".curtain"); c && c.remove(); }, 1500);
    try { sessionStorage.setItem("bz-seen", 1); } catch (e) {}
  }

  /* видео-петля hero: при reduced motion и «Остановить анимацию» — стоп */
  (function () {
    var v = $(".hm-vid"); if (!v) return;
    if (REDUCED) { v.remove(); return; }
    var sync = function () { if (KIT.still || d.hidden) v.pause(); else v.play().catch(function () {}); };
    d.addEventListener("kit:still", sync); d.addEventListener("visibilitychange", sync);
    d.addEventListener("click", function (e) { if (e.target.closest(".kit-bar button")) setTimeout(sync, 0); });
  })();

  /* кнопки: текст перекатывается, заливка из точки входа */
  $$(".btn .bt").forEach(function (b) {
    var t = b.textContent; b.textContent = "";
    var i = d.createElement("span"); i.className = "bt-in"; i.textContent = t;
    var u = d.createElement("span"); u.className = "bt-dup"; u.setAttribute("aria-hidden", "true"); u.textContent = t;
    i.appendChild(u); b.appendChild(i);
  });
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px");
      b.style.setProperty("--d", Math.max(r.width, r.height) * 2.6 + "px");
    });
  });

  /* курсор: оконная рама с импостом; над фото — панорамное окно */
  if (FINE && !REDUCED) (function () {
    var c = $(".cur"), dot = $(".cur-dot"), win = $(".cur-win"), lab = win.querySelector("b");
    root.classList.add("cur-on");
    var x = -100, y = -100, wx = x, wy = y, id = 0;
    function loop() {
      wx += (x - wx) * .2; wy += (y - wy) * .2;
      win.style.transform = "translate(" + wx + "px," + wy + "px)";
      if (Math.abs(x - wx) + Math.abs(y - wy) > .2) id = requestAnimationFrame(loop); else id = 0;
    }
    addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY; c.classList.remove("is-hide");
      dot.style.transform = "translate(" + x + "px," + y + "px)";
      if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest ? e.target : e.target.parentElement;
      var h = t && t.closest("[data-cur],a,button,[role=radio]");
      var v = h ? (h.getAttribute("data-cur") || "") : "";
      var photo = v === "photo", link = h && !photo && !(h.closest(".sky-stage") && !h.closest("a,button"));
      c.classList.toggle("is-photo", photo); c.classList.toggle("is-link", !!link);
      lab.textContent = photo ? "Смотреть" : (v || (h && h.matches("[role=radio]") ? "Выбрать" : "Открыть"));
      if (h && h.closest(".sky-stage") && !h.closest("a,button")) { c.classList.add("is-link"); lab.textContent = "↕ Бюджет"; }
      var dark = t && t.closest("[data-theme=night],.hdr.on-dark,.hdr:not(.is-solid),.pay-card,.pj--text,.next,.menu.is-open");
      c.classList.toggle("is-light", !dark);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
    d.addEventListener("pointerdown", function () { win.style.scale = ".85"; });
    d.addEventListener("pointerup", function () { win.style.scale = ""; });
  })();

  /* сегменты (механика 21st: радиогруппа, пилюля скользит, стрелки и Home/End) */
  var segCb = {};
  function segInit(s) {
    var pill = $(".seg-pill", s), bs = $$("button", s);
    function place() { var a = bs.filter(function (b) { return b.getAttribute("aria-checked") === "true"; })[0]; if (!a) return; s.style.setProperty("--pw", a.offsetWidth + "px"); s.style.setProperty("--px", a.offsetLeft - 4 + "px"); pill.style.left = "4px"; }
    function pick(b, focus, silent) {
      bs.forEach(function (o) { var on = o === b; o.setAttribute("aria-checked", on); o.tabIndex = on ? 0 : -1; });
      if (focus) b.focus(); place();
      if (!silent && segCb[s.dataset.seg]) segCb[s.dataset.seg](b.dataset.v);
    }
    bs.forEach(function (b, i) {
      b.addEventListener("click", function () { pick(b); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, n = bs.length, j = k === "ArrowRight" || k === "ArrowDown" ? (i + 1) % n : k === "ArrowLeft" || k === "ArrowUp" ? (i - 1 + n) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
        if (j < 0) return; e.preventDefault(); pick(bs[j], true);
      });
    });
    s._pick = function (v) { var b = bs.filter(function (o) { return o.dataset.v === v; })[0]; if (b) pick(b, false, true); };
    place(); addEventListener("resize", place); if (d.fonts) d.fonts.ready.then(place);
  }
  $$(".seg").forEach(segInit);
  function segSet(name, v) { $$('[data-seg="' + name + '"]').forEach(function (s) { s._pick && s._pick(v); }); }

  /* ползунки: заливка трека */
  function fill(r) { r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); }
  $$("input[type=range]").forEach(function (r) { fill(r); r.addEventListener("input", function () { fill(r); }); });

  /* ===== состояние подбора ===== */
  var S = { city: "all", rooms: "all", bud: 5.5 };
  var DATA = [
    { id: "st", name: "ЖК «Столица»", short: "«Столица»", city: "surgut", cityName: "Сургут", towers: [["0", "Студия", 2.4], ["1", "1‑комн.", 3.7], ["2", "2‑комн.", 5.5], ["3", "3‑комн.", 8.2]] },
    { id: "ng", name: "ЭкоКвартал «Нега»", short: "«Нега»", city: "len", cityName: "Ленобласть", towers: [["0", "Студия", 4.2], ["1", "1‑комн.", 5.4], ["2", "2‑комн.", 8.7]] },
    { id: "sp", name: "«Столица Прайм»", city: "surgut", cityName: "Сургут", ghost: true },
    { id: "mp", name: "«Мечта Парк»", city: "surgut", cityName: "Сургут", ghost: true }
  ];
  var Y0 = 500, K = 44, SLAB = .25; // 1 млн = 44 px; этаж = 250 тыс.
  var svg = $(".sky-svg"), gT = $(".sky-towers"), gG = $(".sky-grid"), outline = $(".sky-outline"), dot = $(".sky-dot"), gB = $(".sky-bud");
  var towers = [];
  (function build() {
    for (var m = 2; m <= 10; m += 2) { var yy = Y0 - m * K; el("line", { x1: 90, x2: 1160, y1: yy, y2: yy }, gG); var tx = el("text", { x: 40, y: yy + 4 }, gG); tx.textContent = m + " млн"; }
    var x = 120, TW = 62, GAP = 16, path = "M" + (x - 20) + " " + Y0;
    DATA.forEach(function (g, gi) {
      var gx0 = x;
      if (g.ghost) {
        var w = 100, h = 6 * K, gg = el("g", { "class": "tw ghost", "data-city": g.city }, gT);
        el("rect", { x: x, y: Y0 - h, width: w, height: h }, gg);
        var s1 = el("text", { x: x + w / 2, y: Y0 - h / 2 - 10, "class": "tw-l" }, gg); s1.textContent = "скоро";
        var s2 = el("text", { x: x + w / 2, y: Y0 - h / 2 + 12, "class": "tw-l" }, gg); s2.textContent = "в продаже";
        towers.push({ g: gg, ghost: true, city: g.city });
        x += w;
      } else {
        g.towers.forEach(function (t) {
          var n = Math.round(t[2] / SLAB), gg = el("g", { "class": "tw", "data-city": g.city, "data-r": t[0] }, gT), slabs = [];
          for (var i = 0; i < n; i++) slabs.push(el("rect", { "class": "slab", x: x, y: Y0 - (i + 1) * SLAB * K, width: TW, height: SLAB * K - 2 }, gg));
          var top = Y0 - n * SLAB * K;
          var p = el("text", { x: x + TW / 2, y: top - 12, "class": "tw-p" }, gg); p.textContent = t[2].toLocaleString("ru-RU");
          var l = el("text", { x: x + TW / 2, y: Y0 + 22, "class": "tw-l" }, gg); l.textContent = t[1];
          path += " H" + x + " V" + top + " H" + (x + TW) + " V" + Y0;
          towers.push({ g: gg, slabs: slabs, price: t[2], r: t[0], room: t[1], city: g.city, proj: g.short });
          x += TW + GAP;
        });
        x -= GAP;
      }
      var gl = el("text", { x: (gx0 + x) / 2, y: Y0 + 48, "class": "gr-l" + (g.ghost ? " gr-s" : "") }, gT); gl.textContent = g.short || g.name;
      x += gi < DATA.length - 1 ? (g.ghost ? 50 : 52) : 0;
    });
    outline.setAttribute("d", path + " H" + (x + 10));
    $("line", gB).setAttribute("x1", 90); $("line", gB).setAttribute("x2", 1160);
  })();
  var bTag = $(".sky-bud-tag"), bTxt = $(".sky-bud-t"), bLine = $("line", gB), res = $(".sky-res"), pickIn = $("[data-pick-in]");
  function render() {
    var by = Y0 - S.bud * K;
    bLine.setAttribute("y1", by); bLine.setAttribute("y2", by);
    bTag.setAttribute("x", 1002); bTag.setAttribute("y", by - 34); bTxt.setAttribute("x", 1014); bTxt.setAttribute("y", by - 14);
    bTxt.textContent = "Бюджет " + mln(S.bud);
    var hit = {};
    towers.forEach(function (t) {
      var off = (S.city !== "all" && t.city !== S.city) || (!t.ghost && S.rooms !== "all" && t.r !== S.rooms);
      t.g.classList.toggle("dim", off);
      if (t.ghost) return;
      var ok = !off && t.price <= S.bud + 1e-9; t.g.classList.toggle("in-bud", ok);
      if (ok) (hit[t.proj] = hit[t.proj] || []).push(t.room.replace("Студия", "студия"));
    });
    var keys = Object.keys(hit);
    if (keys.length) {
      res.innerHTML = "В&nbsp;<b>" + mln(S.bud) + "</b> помещаются: " + keys.map(function (k) { return k + "&nbsp;— " + hit[k].join(", "); }).join("; ").replace(/\.?$/, ".");
      if (pickIn) pickIn.value = "Бюджет до " + mln(S.bud) + ": " + keys.map(function (k) { return k + " — " + hit[k].join(", "); }).join("; ");
    } else {
      res.innerHTML = "В&nbsp;<b>" + mln(S.bud) + "</b> стартовые цены пока не&nbsp;помещаются. Посмотрите рассрочку: первый взнос&nbsp;— половина стоимости.";
      if (pickIn) pickIn.value = "Бюджет до " + mln(S.bud) + ": подобрать с менеджером";
    }
  }
  function setBud(v, from) {
    S.bud = Math.max(2, Math.min(10, Math.round(v * 10) / 10));
    $$("[data-bud]").forEach(function (r) { if (r !== from) r.value = S.bud; fill(r); });
    $$("[data-bud-out]").forEach(function (o) { o.textContent = mln(S.bud); });
    render();
  }
  $$("[data-bud]").forEach(function (r) { r.addEventListener("input", function () { setBud(+r.value, r); }); });
  segCb.city = function (v) { S.city = v; render(); };
  segCb.rooms = function (v) { S.rooms = v; segSet("rooms2", v); render(); };
  segCb.rooms2 = function (v) { S.rooms = v; segSet("rooms", v); render(); };
  // перетаскивание линии бюджета прямо по сцене
  (function () {
    var drag = false;
    function at(e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; var q = p.matrixTransform(svg.getScreenCTM().inverse()); setBud((Y0 - q.y) / K); }
    svg.addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") return; drag = true; svg.setPointerCapture(e.pointerId); at(e); });
    svg.addEventListener("pointermove", function (e) { if (drag) at(e); });
    svg.addEventListener("pointerup", function () { drag = false; });
    svg.addEventListener("click", at);
  })();
  render();
  // форма-вопрос в первом экране
  $("#ask").addEventListener("submit", function (e) {
    e.preventDefault(); var t = $("#pick");
    if (KIT.lenis) KIT.lenis.scrollTo(t, { offset: 0 }); else t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
    var a = $(".sky-res"); a.setAttribute("tabindex", "-1"); setTimeout(function () { a.focus({ preventScroll: true }); }, 900);
  });

  /* ===== проекты: фильтр города ===== */
  segCb.pcity = function (v) {
    $$(".pj").forEach(function (p) { p.classList.toggle("is-off", v !== "all" && p.dataset.city !== v); });
    $$(".pj [data-mask]").forEach(function (m) { m.classList.add("in"); });
    if (ST) ST.refresh();
  };

  /* ===== рассрочка ===== */
  (function () {
    var term = "12", pr = $("[data-price]"), chart = $(".pay-chart"), bars = [];
    for (var i = 0; i <= 12; i++) { var b = d.createElement("i"); var s = d.createElement("span"); s.textContent = i; b.appendChild(s); chart.appendChild(b); bars.push(b); }
    function calc() {
      var P = +pr.value * 1e6, pv = P / 2, rest, sched = [];
      $("[data-price-out]").textContent = mln(+pr.value);
      $$("[data-only]").forEach(function (x) { x.hidden = x.dataset.only !== term; });
      if (term === "12") { rest = Math.max(0, pv - 11 * 1e5); for (var i = 0; i <= 12; i++) sched.push(i === 0 ? pv : i < 12 ? Math.min(1e5, Math.max(0, pv - (i - 1) * 1e5)) : rest); $("[data-rest-l]").textContent = "Остаток на 12-й месяц"; }
      else { rest = pv; for (var j = 0; j <= 12; j++) sched.push(j === 0 ? pv : j === 6 ? rest : 0); $("[data-rest-l]").textContent = "Остаток через 6 месяцев"; }
      $("[data-pv]").textContent = rub(pv); $("[data-rest]").textContent = rest > 0 ? rub(rest) : "0 ₽ — закроете раньше";
      var mx = Math.max.apply(null, sched);
      bars.forEach(function (b, i) { b.style.setProperty("--h", Math.max(1.5, sched[i] / mx * 100) + "%"); b.className = i === 0 ? "pv" : (term === "12" ? i === 12 : i === 6) ? "rest" : ""; b.style.opacity = term === "6" && i > 6 ? .25 : 1; });
    }
    pr.addEventListener("input", calc); segCb.term = function (v) { term = v; calc(); }; calc();
    var card = $(".pay-card");
    if (FINE) card.addEventListener("pointermove", function (e) { var r = card.getBoundingClientRect(); card.style.setProperty("--x", e.clientX - r.left + "px"); card.style.setProperty("--y", e.clientY - r.top + "px"); });
  })();

  /* ===== карта офисов ===== */
  (function () {
    var P = { surgut: { lat: 61.2497972, lon: 73.4609396, n: "Сургут", s: "офис продаж «Столица»", exact: true }, nega: { lat: 60.058025, lon: 30.475435, n: "Новое Девяткино", s: "офис продаж «Нега»" } };
    var px = function (lon) { return (lon - 25) / 55 * 1000; }, py = function (lat) { return (65 - lat) / 9 * 420; };
    var gg = $(".map-grat"), gp = $(".map-pts"), arc = $(".map-arc");
    for (var lo = 30; lo <= 80; lo += 10) { el("line", { x1: px(lo), x2: px(lo), y1: 0, y2: 420 }, gg); var t = el("text", { x: px(lo) + 6, y: 410 }, gg); t.textContent = lo + "° в. д."; }
    for (var la = 57; la <= 64; la++) { var ln = el("line", { x1: 0, x2: 1000, y1: py(la), y2: py(la), "class": la === 60 ? "lat60" : "" }, gg); if (la === 60) { var tt = el("text", { x: 420, y: py(60) + 20 }, gg); tt.textContent = "60° с. ш."; } }
    var a = P.nega, b = P.surgut, ax = px(a.lon), ay = py(a.lat), bx = px(b.lon), by = py(b.lat);
    arc.setAttribute("d", "M" + ax + " " + ay + " Q" + (ax + bx) / 2 + " " + (Math.min(ay, by) - 150) + " " + bx + " " + by);
    // расстояние по прямой (гаверсинус)
    var R = 6371, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r;
    var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2);
    var km = 2 * R * Math.asin(Math.sqrt(h)); $("[data-dist]").textContent = "≈ " + (Math.round(km / 100) * 100).toLocaleString("ru-RU") + " км";
    var items = {};
    Object.keys(P).forEach(function (k) {
      var p = P[k], x = px(p.lon), y = py(p.lat), right = x > 600;
      var g = el("g", { "class": "mp", tabindex: 0, role: "button", "aria-label": p.n + ", " + p.s, "data-k": k }, gp);
      el("circle", { "class": "halo", cx: x, cy: y, r: 22 }, g); el("circle", { "class": "core", cx: x, cy: y, r: 8 }, g);
      var tx = right ? x - 18 : x + 18, anc = right ? "end" : "start";
      el("rect", { x: right ? tx - 200 : tx - 8, y: y - 52, width: 208, height: 52 }, g);
      var t1 = el("text", { x: tx, y: y - 28, "text-anchor": anc }, g); t1.textContent = p.n;
      var t2 = el("text", { x: tx, y: y - 10, "text-anchor": anc, "class": "s" }, g); t2.textContent = p.s;
      items[k] = g;
      g.addEventListener("click", function () { sel(k, true); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel(k, true); } });
    });
    function sel(k, fromMap) {
      Object.keys(items).forEach(function (o) { items[o].classList.toggle("on", o === k); });
      $$(".map-list li").forEach(function (li) { var on = li.dataset.pt === k; li.classList.toggle("on", on); $(".ml-b", li).setAttribute("aria-pressed", on); });
      if (fromMap) { var li = $('.map-list li[data-pt="' + k + '"] .ml-b'); li && li.focus({ preventScroll: true }); }
    }
    $$(".map-list li").forEach(function (li) { $(".ml-b", li).addEventListener("click", function () { sel(li.dataset.pt); }); });
    sel("surgut");
    // настоящая карта — только по клику
    var fr = $(".map-frame");
    $("[data-show]").addEventListener("click", function () {
      var p = P.surgut; fr.hidden = false; fr.textContent = "";
      var f = d.createElement("iframe"); f.title = "Яндекс Карта: офис продаж в Сургуте"; f.loading = "lazy";
      f.src = "https://yandex.ru/map-widget/v1/?ll=" + p.lon + "," + p.lat + "&z=15&pt=" + p.lon + "," + p.lat + ",pm2rdm";
      var c = d.createElement("button"); c.type = "button"; c.textContent = "Закрыть карту"; c.onclick = function () { fr.hidden = true; fr.textContent = ""; $("[data-show]").focus(); };
      fr.append(c, f); c.focus();
    });
    if (G && !REDUCED && window.DrawSVGPlugin) G.from(arc, { drawSVG: "0%", duration: 2, ease: "power2.inOut", scrollTrigger: { trigger: ".map-box", start: "top 75%" } });
  })();

  /* ===== маска «Λ» для фото ===== */
  (function () {
    var ms = $$("[data-mask]"); if (REDUCED || !("IntersectionObserver" in window)) return ms.forEach(function (m) { m.classList.add("in"); });
    // наблюдаем родителя: свой clip-path обнуляет площадь пересечения
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target._m.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .15 });
    ms.forEach(function (m) { m.parentElement._m = m; io.observe(m.parentElement); });
  })();

  /* ===== меню: подсветка раздела бегунком; прогресс «Далее» ===== */
  (function () {
    var links = $$(".menu a[href^='#']"), runner = $(".runner"), secs = $$("main section[id]"), nx = $(".next"), nb = $(".next-bar"), nt = $(".next-t b"), ne = $(".next-t em");
    var tick = false;
    function upd() {
      tick = false; var y = scrollY, mid = y + innerHeight * .4, cur = secs[0];
      secs.forEach(function (s) { if (s.offsetTop <= mid) cur = s; });
      var on = null;
      links.forEach(function (a) { var m = a.hash === "#" + cur.id; a.classList.toggle("on", m); if (m) on = a; });
      if (runner) { if (on && getComputedStyle(runner).display !== "none") { runner.style.width = on.offsetWidth - 28 + "px"; runner.style.transform = "translateX(" + (on.offsetLeft + 14) + "px)"; runner.style.opacity = 1; } else runner.style.opacity = 0; }
      var p = Math.min(1, y / Math.max(1, root.scrollHeight - innerHeight));
      nb.style.setProperty("--p", p); nt.textContent = Math.round(p * 100) + " %";
      var nn = cur.getAttribute("data-next"); ne.textContent = nn || "—";
      nx.classList.toggle("off", y < 200 || !nn || cur.id === "pick");
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd); upd();
  })();

  /* ===== GSAP: вход hero, сцена, параллакс ===== */
  function ready() { root.classList.add("ready"); }
  if (!G || REDUCED) { ready(); return; }

  // вход hero ≤ 3,5 с: фото раскрывается из «Λ» → заголовок по строкам → лид → форма → детали
  var h1 = $(".hero .h1"), lines;
  if (window.SplitText) { lines = new SplitText(h1, { type: "lines", linesClass: "ln" }).lines.map(function (l) { var i = d.createElement("span"); i.style.display = "block"; while (l.firstChild) i.appendChild(l.firstChild); l.appendChild(i); return i; }); }
  var delay = root.classList.contains("seen") ? 0 : .75;
  var tl = G.timeline({ delay: delay, defaults: { ease: "expo.out" } });
  ready();
  tl.fromTo(".hero-media", { clipPath: "polygon(50% 100%,50% 100%,50% 100%)" }, { clipPath: "polygon(-160% 100%,50% -160%,260% 100%)", duration: 1.5, ease: "power3.inOut", clearProps: "clipPath" })
    .from(".hm-in", { scale: 1.18, duration: 2.2 }, 0)
    .from(".hero .kicker", { y: 20, opacity: 0, duration: .8 }, .6)
    .from(lines || h1, { yPercent: 110, duration: 1.1, stagger: .1 }, .7)
    .from(".hero .lead", { y: 24, opacity: 0, duration: .9 }, 1.2)
    .from(".hero .cta", { y: 24, opacity: 0, duration: .9 }, 1.35)
    .from(".hero .ask", { y: 30, opacity: 0, duration: .9 }, 1.5)
    .from(".h3d-ui, .hero-media figcaption", { opacity: 0, duration: .8 }, 2);
  // тихая жизнь: параллакс по мыши и по прокрутке
  if (FINE) (function () {
    var hm = $(".hm-in"), qx = G.quickTo(hm, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(hm, "y", { duration: 1.2, ease: "power3" });
    $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -18); qy((e.clientY / innerHeight - .5) * -12); });
  })();
  G.to(".hero-media", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  // параллакс фото в бенто
  $$("[data-par]").forEach(function (im) { G.fromTo(im, { yPercent: -5 }, { yPercent: 5, ease: "none", scrollTrigger: { trigger: im.closest("figure"), start: "top bottom", end: "bottom top", scrub: true } }); });

  // сигнатурная сцена: башни растут этажами, контур рисуется, точка бежит по силуэту, линия бюджета проводится
  var mm = G.matchMedia();
  mm.add("(min-width: 901px)", function () {
    var t = G.timeline({ scrollTrigger: { trigger: ".sky", start: "top top", end: "+=150%", pin: ".sky-pin", scrub: .6, anticipatePin: 1 } });
    towers.forEach(function (tw, i) {
      if (tw.ghost) { t.fromTo(tw.g, { opacity: 0 }, { opacity: 1, duration: .4 }, .3 + i * .08); return; }
      t.from(tw.slabs, { opacity: 0, y: -14, duration: .12, stagger: .02, ease: "power2.out" }, i * .12);
      t.from(tw.g.querySelectorAll("text"), { opacity: 0, duration: .2 }, i * .12 + .4);
    });
    if (window.DrawSVGPlugin) t.from(outline, { drawSVG: "0%", duration: 1, ease: "none" }, .2);
    t.fromTo(bLine, { scaleX: 0 }, { scaleX: 1, transformOrigin: "0% 50%", duration: .5 }, .9);
    if (window.MotionPathPlugin) t.set(dot, { opacity: 1 }, .2).to(dot, { motionPath: { path: outline, align: outline, alignOrigin: [.5, .5] }, duration: 1.2, ease: "none" }, .2);
    t.from([bTag, bTxt], { opacity: 0, duration: .2 }, 1.2);
  });
  })();
