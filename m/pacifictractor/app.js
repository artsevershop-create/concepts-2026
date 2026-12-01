/* Пасифик Трактор: приборы, конфигуратор заявки, бортовой журнал, курсор-перекрестье.
   Механики из 21st.dev перенесены в vanilla: Animated Radial Chart (дуга прибора), Mechanical Odometer (барабаны с переносом разряда),
   Crosshair Scope Cursor (перекрестье с захватом над ссылками). Облик — свой. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {}, G = window.gsap;
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)");
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var moving = function () { return !REDUCED.matches && !KIT.still && !!G; };
  var NS = "http://www.w3.org/2000/svg";
  try { sessionStorage.setItem("pt-seen", "1"); } catch (e) {}

  /* текст кнопки перекатывается: дубль снизу */
  $$(".btn .roll").forEach(function (r) { var s = d.createElement("span"); s.className = "rl"; s.setAttribute("data-t", r.getAttribute("data-t")); while (r.firstChild) s.appendChild(r.firstChild); r.appendChild(s); r.removeAttribute("data-t"); });

  /* ---------- прибор: дуга 240°, шкала, стрелка ---------- */
  function el(tag, at, p) { var n = d.createElementNS(NS, tag); for (var k in at) n.setAttribute(k, at[k]); if (p) p.appendChild(n); return n; }
  function makeDial(box) {
    var CX = 60, CY = 62, R = 48, max = +box.dataset.max || 10, ticks = +box.dataset.ticks || Math.min(max, 10);
    var pt = function (t, r) { var a = (210 - 240 * t) * Math.PI / 180; return [CX + r * Math.cos(a), CY - r * Math.sin(a)]; };
    var svg = el("svg", { viewBox: "0 0 120 84" }, box), p0 = pt(0, R), p1 = pt(1, R);
    var arc = "M" + p0[0].toFixed(2) + " " + p0[1].toFixed(2) + "A" + R + " " + R + " 0 1 1 " + p1[0].toFixed(2) + " " + p1[1].toFixed(2);
    el("path", { d: arc, class: "d-arc" }, svg);
    var val = el("path", { d: arc, class: "d-val", pathLength: 100, "stroke-dasharray": "100 100", "stroke-dashoffset": 100 }, svg);
    for (var i = 0; i <= ticks; i++) { var t = i / ticks, a = pt(t, R - 8), b = pt(t, R - (i % (ticks > 5 ? 5 : 1) ? 12 : 15)); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: "d-tick" + (i % (ticks > 5 ? 5 : 1) ? "" : " maj") }, svg); }
    var lo = pt(0, R + 10), hi = pt(1, R + 10);
    el("text", { x: lo[0] - 2, y: lo[1] + 8, class: "d-t" }, svg).textContent = "0";
    el("text", { x: hi[0] - 6, y: hi[1] + 8, class: "d-t" }, svg).textContent = String(max);
    var nd = el("g", {}, svg); el("line", { x1: CX - 6, y1: CY, x2: CX + R - 12, y2: CY, class: "d-n" }, nd); el("circle", { cx: CX, cy: CY, r: 4.5, class: "d-hub" }, svg);
    var o = { t: 0 };
    function draw() { var t = Math.max(0, Math.min(1.02, o.t)); nd.setAttribute("transform", "rotate(" + (-(210 - 240 * t)).toFixed(2) + " " + CX + " " + CY + ")"); val.setAttribute("stroke-dashoffset", (100 - Math.min(1, t) * 100).toFixed(2)); }
    draw();
    return {
      o: o, draw: draw, max: max,
      set: function (v, dur, ease) { var t = v / max; if (!moving() || dur === 0) { G && G.killTweensOf(o); o.t = t; draw(); return; } return G.to(o, { t: t, duration: dur || .9, ease: ease || "power3.out", onUpdate: draw, overwrite: true }); },
      sweep: function (v) { if (!moving()) return this.set(v, 0); G.killTweensOf(o); return G.timeline().to(o, { t: 1, duration: .7, ease: "power2.inOut", onUpdate: draw }).to(o, { t: v / max, duration: .9, ease: "power3.out", onUpdate: draw }); }
    };
  }
  /* ---------- одометр: крутится только младший барабан, старшие переносятся вместе с ним ---------- */
  function makeOdo(box, digits) {
    var n = digits || box.textContent.trim().length, drums = [];
    box.textContent = "";
    for (var i = 0; i < n; i++) { var dr = d.createElement("span"), s = d.createElement("i"); dr.className = "drum"; for (var k = 0; k <= 10; k++) { var b = d.createElement("b"); b.textContent = k % 10; s.appendChild(b); } dr.appendChild(s); box.appendChild(dr); drums.unshift(s); }
    var o = { v: 0 };
    function draw() {
      var v = Math.max(0, o.v);
      drums.forEach(function (s, i) {
        var p = Math.pow(10, i), base = Math.floor(v / p) % 10, lower = v % p, carry = i === 0 ? v % 1 : Math.max(0, lower - (p - 1));
        s.style.setProperty("--d", (base + carry).toFixed(3));
      });
    }
    return { o: o, draw: draw, set: function (v, dur, ease) { if (!moving() || dur === 0) { o.v = v; draw(); return; } return G.to(o, { v: v, duration: dur || 1.6, ease: ease || "power2.inOut", onUpdate: draw, overwrite: true }); } };
  }

  /* ---------- HERO ---------- */
  var heroDials = $$(".cluster .dial").map(function (b) { var g = makeDial(b); g.target = +b.dataset.val; return g; });
  var heroOdo = makeOdo($(".cluster .odo"));
  var heroLamps = $$(".cluster .lamp");
  function heroStatic() { heroDials.forEach(function (g) { g.set(g.target, 0); }); heroOdo.set(80, 0); heroLamps.forEach(function (l) { l.classList.add("on"); }); }

  function intro() {
    var curtain = $(".curtain");
    if (!moving()) { if (curtain) curtain.style.display = "none"; heroStatic(); return; }
    var tl = G.timeline({ defaults: { ease: "expo.out" } }), seen = root.classList.contains("seen");
    if (curtain && !seen) tl.to(curtain, { autoAlpha: 0, duration: .5, ease: "power2.inOut" }, .35).set(curtain, { display: "none" });
    else if (curtain) curtain.style.display = "none";
    var t0 = seen ? 0 : .45;
    tl.fromTo(".glass-img", { scale: 1.12, filter: "saturate(.4) contrast(1.05) brightness(.55)" }, { scale: 1, filter: "saturate(.85) contrast(1.05) brightness(.92)", duration: 2, ease: "power3.out" }, t0);
    if (window.DrawSVGPlugin) tl.from(".hud path", { drawSVG: 0, duration: 1, stagger: .1, ease: "power2.inOut" }, t0 + .3);
    var lines = $$(".hero-h .ln");
    if (window.SplitText) { var sp = SplitText.create(".hero-h", { type: "lines", mask: "lines" }); lines = sp.lines; }
    tl.from(lines, { yPercent: 110, duration: 1.1, stagger: .09 }, t0 + .2)
      .from([".hero-kicker", ".hero-lead", ".hero-cta"], { y: 22, autoAlpha: 0, duration: .9, stagger: .1 }, t0 + .5)
      .from(".cluster .ins", { y: 30, autoAlpha: 0, duration: .8, stagger: .07 }, t0 + .7)
      .add(function () { heroDials.forEach(function (g) { g.sweep(g.target); }); heroOdo.set(80, 1.5, "power3.inOut"); }, t0 + 1)
      .add(function () { heroLamps.forEach(function (l, i) { setTimeout(function () { l.classList.add("on"); }, i * 140); }); }, t0 + 1.6)
      .from(".hazard", { scaleX: 0, transformOrigin: "0 50%", duration: 1.2, ease: "power3.inOut" }, t0 + .9);
    if (tl.duration() > 3.6) console.warn("hero > budget", tl.duration());
    tl.add(idle);
  }
  /* тихая жизнь: стрелки чуть дышат, как на холостом ходу (цикл медленный) */
  function idle() {
    if (!moving()) return;
    heroDials.forEach(function (g, i) { G.to(g.o, { t: "-=" + (.012 + i * .004), duration: 3.2 + i, ease: "sine.inOut", yoyo: true, repeat: -1, onUpdate: g.draw }); });
  }
  /* параллакс стекла и прицела за мышью */
  if (FINE.matches && !REDUCED.matches && G) {
    var gx = G.quickTo(".glass-img", "x", { duration: 1.2, ease: "power3" }), gy = G.quickTo(".glass-img", "y", { duration: 1.2, ease: "power3" });
    var hx = G.quickTo(".hud", "x", { duration: .8, ease: "power3" }), hy = G.quickTo(".hud", "y", { duration: .8, ease: "power3" });
    $(".hero").addEventListener("pointermove", function (e) { var nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; gx(-nx * 14); gy(-ny * 10); hx(nx * 40); hy(ny * 24); });
  }

  /* ---------- КОНФИГУРАТОР ---------- */
  var DATA = [
    { id: "crane", n: "Краны", task: "Строительные и погрузочно-разгрузочные работы, сборка тяжёлой и горной техники", m: [["KOMATSU LW250M-2", "lw250"], ["TADANO GR-800EX", "gr800", 80], ["TADANO TR-650-3", "tr650"], ["TEREX RT160", "rt160", 55]] },
    { id: "dozer", n: "Бульдозеры", task: "Формирование отвалов, зачистка под бурение блоков, нарезка и строительство дорог", m: [["KOMATSU D 85", "d85"], ["KOMATSU D 275", "d275"], ["KOMATSU D 375", "d375"], ["KOMATSU WD 500", "wd500"]] },
    { id: "loader", n: "Погрузчики", task: "Погрузка горной массы, подача руды на фабрику и вспомогательные работы", m: [["KOMATSU WA 470", "wa470"], ["KOMATSU WA 500", "wa500"]] },
    { id: "exc", n: "Экскаваторы", task: "Извлечение горной массы, загрузка самосвалов, зачистка бортов", m: [["KOMATSU PC 220", "pc220"], ["KOMATSU PC 400", "pc400"], ["KOMATSU PC 800", "pc800"], ["KOMATSU PC 1250", "pc1250"], ["KOMATSU WB 97S-2", "wb97"]] },
    { id: "crush", n: "Мобильные дробильные установки", task: "Используются для строительства", m: [["KOMATSU BR380", "br380"]] },
    { id: "dump", n: "Карьерные самосвалы", task: "Перевозка горной массы, отсыпка дорог", m: [["KOMATSU HD 465", "hd465"]] },
    { id: "adt", n: "Самосвалы с сочленённой рамой", task: "Перевозка горной массы, отсыпка дорог", m: [["KOMATSU HM400", "hm400"]] },
    { id: "grader", n: "Грейдеры", task: "Поддержание дорог и выравнивание площадок", m: [["KOMATSU GD825A", "gd825"]] }
  ];
  var S = { mode: "Аренда", cls: "dozer", model: "d375", site: "", qty: 1 };
  var clsBox = $("#cfg-cls"), modBox = $("#cfg-models"), site = $("#cfg-site"), qtyOut = $("#cfg-qty");
  var gReady = makeDial($("#g-ready")), gCap = makeDial($("#g-cap"));
  var cur = function () { return DATA.filter(function (c) { return c.id === S.cls; })[0]; };
  function radio(name, value, checked, html) { var l = d.createElement("label"); l.innerHTML = '<input type="radio" name="' + name + '" value="' + value + '"' + (checked ? " checked" : "") + "><span>" + html + "</span>"; return l; }
  DATA.forEach(function (c) { clsBox.appendChild(radio("cls", c.id, c.id === S.cls, "<b>" + c.n + "</b><small>" + c.task + "</small>")); });
  function renderModels() {
    modBox.textContent = "";
    var c = cur(); if (!c.m.some(function (m) { return m[1] === S.model; })) S.model = c.m[0][1];
    c.m.forEach(function (m) { modBox.appendChild(radio("model", m[1], m[1] === S.model, '<img src="img/m-' + m[1] + '.webp" alt="" width="60" height="44" loading="lazy">' + m[0])); });
  }
  function nf(n) { return (n < 10 ? "0" : "") + n; }
  var lastModel = "";
  function update(anim) {
    var c = cur(), m = c.m.filter(function (x) { return x[1] === S.model; })[0];
    $("#scr-mode").textContent = S.mode === "Аренда" ? "Аренда техники" : "Подряд на работы";
    $("#scr-class").textContent = c.n;
    $("#scr-model").textContent = m[0];
    $("#scr-task").textContent = c.task;
    var img = $("#scr-img");
    if (lastModel !== m[1]) {
      lastModel = m[1]; img.src = "img/m-" + m[1] + ".webp"; img.alt = m[0];
      if (anim && moving()) { G.fromTo(img, { x: 50, autoAlpha: 0, filter: "blur(6px)" }, { x: 0, autoAlpha: 1, filter: "blur(0px)", duration: .7, ease: "power3.out" }); G.fromTo(".scan", { yPercent: -100 }, { yPercent: 260, duration: .9, ease: "power2.inOut" }); }
    }
    $("#v-models").textContent = nf(c.m.length);
    if (m[2]) { gCap.set(m[2], anim ? 1 : 0); $("#v-cap").textContent = m[2] + " т"; $("#t-cap").textContent = "грузоподъёмность, т"; }
    else { gCap.set(0, anim ? .6 : 0); $("#v-cap").textContent = "—"; $("#t-cap").textContent = "грузоподъёмность: нет данных на сайте"; }
    qtyOut.textContent = S.qty; $("#v-qty").textContent = nf(S.qty); $("#v-qty-sr").textContent = S.qty;
    var ok = { mode: !!S.mode, cls: !!S.cls, model: !!S.model, site: !!S.site, qty: S.qty > 0 }, n = 0;
    $$("#cfg-lamps li").forEach(function (li) { var on = ok[li.dataset.k]; li.classList.toggle("ok", on); li.querySelector(".lamp").classList.toggle("on", on); if (on) n++; });
    var pct = n * 20; gReady.set(pct, anim ? .9 : 0); $("#v-ready").textContent = pct + " %";
    $("#cfg-sum").textContent = (S.mode === "Аренда" ? "АРЕНДА" : "ПОДРЯД") + " · " + m[0] + " × " + S.qty + " · " + (S.site || "участок не выбран");
  }
  $("#cfg").addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "mode") S.mode = t.value;
    if (t.name === "cls") { S.cls = t.value; renderModels(); }
    if (t.name === "model") S.model = t.value;
    if (t.name === "site") S.site = t.value;
    update(true);
  });
  $$(".qty-b").forEach(function (b) { b.addEventListener("click", function () { S.qty = Math.max(1, Math.min(20, S.qty + +b.dataset.d)); update(true); }); });
  renderModels(); update(false);
  /* приборы «просыпаются», когда панель попадает в кадр */
  if (KIT.onView) { var woke = false; KIT.onView($(".dash"), function (v) { if (v && !woke && moving()) { woke = true; var r = gReady.o.t * 100; gReady.sweep(r); var cp = gCap.o.t * 100; gCap.sweep(cp); } }, { threshold: .35 }); }
  $("#cfg-go").addEventListener("click", function () {
    if (!S.site) { $("#cfg-sum").textContent = "Выберите участок работ — шаг 4"; site.focus(); if (moving()) G.fromTo(site, { x: -6 }, { x: 0, duration: .45, ease: "elastic.out(1,.3)" }); return; }
    var c = cur(), m = c.m.filter(function (x) { return x[1] === S.model; })[0];
    $("#order-text").value = "Режим: " + (S.mode === "Аренда" ? "аренда техники" : "подряд на работы") + "\nТехника: " + c.n.toLowerCase() + ", " + m[0] + "\nКоличество: " + S.qty + "\nУчасток: " + S.site + "\nЗадача: " + c.task;
    var r = $('#order input[name="Тип"][value="' + (S.mode === "Аренда" ? "Аренда техники" : "Подряд на работы") + '"]'); if (r) r.checked = true;
    var f = $("#order");
    if (KIT.lenis) KIT.lenis.scrollTo(f, { offset: -90 }); else f.scrollIntoView({ behavior: REDUCED.matches ? "auto" : "smooth", block: "start" });
    setTimeout(function () { $('#order input[name="Компания"]').focus({ preventScroll: true }); }, 900);
  });

  /* ---------- БОРТОВОЙ ЖУРНАЛ: scrub ---------- */
  var log = $("#log"), items = $$("#log-list li"), years = items.map(function (li) { return +li.dataset.y; });
  var logOdo = makeOdo($("#log-odo"), 4), fill = $("#track-fill"), mark = $("#track-m");
  fill.setAttribute("pathLength", 100); fill.setAttribute("stroke-dasharray", "100 100");
  function logDraw(v, idx) {
    logOdo.o.v = v; logOdo.draw();
    var p = (v - years[0]) / (years[years.length - 1] - years[0]);
    fill.setAttribute("stroke-dashoffset", (100 - p * 100).toFixed(2)); mark.style.left = (p * 100).toFixed(2) + "%";
    items.forEach(function (li, i) { li.classList.toggle("on", i === idx); });
  }
  logDraw(years[0], 0);
  if (G && window.ScrollTrigger) {
    var mm = G.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", function () {
      log.classList.add("is-scene");
      var N = years.length - 1;
      var st = ScrollTrigger.create({
        trigger: log, start: "top top", end: "+=" + N * 75 + "%", pin: ".log-pin", scrub: .6, invalidateOnRefresh: true,
        onUpdate: function (s) {
          var k = s.progress * N, i = Math.min(N - 1, Math.floor(k)), f = k - i;
          var e = f < .45 ? 0 : (f > .95 ? 1 : (f - .45) / .5); e = e * e * (3 - 2 * e); // плато на каждой записи
          logDraw(years[i] + (years[i + 1] - years[i]) * e, f > .7 ? i + 1 : i);
        }
      });
      return function () { st.kill(); log.classList.remove("is-scene"); logDraw(years[0], 0); };
    });
    mm.add("(max-width: 900px), (prefers-reduced-motion: reduce)", function () {
      // статичная версия: все записи видны, счётчик докручивается до последнего года при показе
      var done = false;
      if (KIT.onView) KIT.onView($("#log-odo"), function (v) { if (v && !done) { done = true; if (moving()) G.to(logOdo.o, { v: years[years.length - 1], duration: 2.2, ease: "power2.inOut", onUpdate: function () { logDraw(logOdo.o.v, -1); } }); else logDraw(years[years.length - 1], -1); } }, { threshold: .6 });
      else logDraw(years[years.length - 1], -1);
    });
  }

  /* ---------- бегущая строка заказчиков, ускоряется от прокрутки ---------- */
  var mq = $(".clients-in");
  if (mq && !REDUCED.matches && KIT.raf) {
    mq.innerHTML += mq.innerHTML; $$("span", mq).slice(mq.children.length / 2).forEach(function (s) { s.setAttribute("aria-hidden", "true"); });
    var x = 0, lastY = scrollY, vel = 0;
    KIT.raf(mq.parentNode, function (t, dt) { var y = scrollY; vel += (Math.abs(y - lastY) - vel) * .1; lastY = y; x -= (0.04 + Math.min(vel, 60) * .012) * dt; var w = mq.scrollWidth / 2; if (-x > w) x += w; mq.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)"; }, 60);
  } else if (mq) { mq.style.flexWrap = "wrap"; mq.style.width = "auto"; mq.style.rowGap = "10px"; }

  /* ---------- чек-лист КТГ: галочки прорисовываются ---------- */
  var chk = $("#check");
  $$("li", chk).forEach(function (li, i) { li.style.setProperty("--i", i); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es, io) { es.forEach(function (e) { if (e.isIntersecting) { chk.classList.add("in"); io.disconnect(); } }); }, { threshold: .25 }).observe(chk);
  else chk.classList.add("in");

  /* ---------- подсветка за курсором ---------- */
  $$(".spot").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); }); });

  /* ---------- прогресс чтения и пункт меню текущего раздела ---------- */
  var prog = $(".progress"), tick = false;
  function onScroll() { tick = false; var h = root.scrollHeight - innerHeight; prog.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  var links = $$("[data-menu] a"), runner = $(".runner");
  function setOn(id) {
    links.forEach(function (a) { var on = a.hash === "#" + id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    var a = links.filter(function (l) { return l.hash === "#" + id; })[0];
    if (runner) { if (a) { runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)"; runner.style.opacity = 1; } else runner.style.opacity = 0; }
  }
  var secs = links.map(function (a) { return d.querySelector(a.hash); }).filter(Boolean).concat([$("#sites"), $("#docs"), $("#top")]);
  var map = { sites: "log", docs: "chetra", top: "" };
  var secIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var id = e.target.id; setOn(id in map ? map[id] : id); } }); }, { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(function (s) { secIO.observe(s); });

  /* ---------- демо-форма: состояние «отправляем» перед результатом ---------- */
  d.addEventListener("submit", function (e) {
    var f = e.target; if (!f.matches("[data-demo-form]") || f.dataset.go || !f.checkValidity()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var b = $(".send .rl", f); f.classList.add("busy"); if (b) b.firstChild.nodeValue = "Отправляем…";
    setTimeout(function () { f.dataset.go = 1; f.classList.remove("busy"); if (b) b.firstChild.nodeValue = "Отправить заявку"; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true })); delete f.dataset.go; }, REDUCED.matches ? 0 : 700);
  }, true);

  /* ---------- курсор-перекрестье с координатами, захват над кнопками ---------- */
  function cursor() {
    if (!FINE.matches || REDUCED.matches) return;
    root.classList.add("has-cur");
    var c = $(".cur"), lab = $(".cur-l"), tx = -100, ty = -100, x = tx, y = ty, id = 0, lastLab = "";
    function loop() { x += (tx - x) * .35; y += (ty - y) * .35; c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    function pad(n) { n = Math.round(n); return ("000" + n).slice(-4); }
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest ? e.target : null, hit = t && t.closest("a,button,label,[data-cur]");
      var text = t && t.closest("input,textarea,select");
      c.classList.toggle("is-text", !!text);
      c.classList.toggle("is-link", !!hit && !hit.matches("figure,.screen"));
      c.classList.toggle("is-view", !!hit && hit.matches("figure,.screen"));
      c.classList.toggle("on-light", !!(t && t.closest(".work,.ktg,.docs")));
      var l = hit ? (hit.getAttribute("data-cur") || (hit.matches("label,button") ? "Выбрать" : "Открыть")) : "X" + pad(tx) + " Y" + pad(ty);
      if (l !== lastLab) { lab.textContent = l; lastLab = l; }
    }, { passive: true });
    addEventListener("pointerdown", function () { c.classList.add("is-down"); });
    addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("mouseleave", function () { tx = ty = -100; if (!id) id = requestAnimationFrame(loop); });
  }
  cursor();

  /* reduced motion переключается на лету: приборы и счётчики встают в итоговое положение */
  REDUCED.addEventListener && REDUCED.addEventListener("change", function () { if (REDUCED.matches) { G && G.globalTimeline.getChildren().forEach(function (t) { t.progress(1); }); heroStatic(); update(false); } });

  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { intro(); window.ScrollTrigger && ScrollTrigger.refresh(); }); else intro();
})();
