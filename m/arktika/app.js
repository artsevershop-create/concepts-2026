/* Гостиница «Арктика» — концепция. Механика: шторка, курсор-ключ, hero, 56 окон, номера, сцена «Всё рядом», зал, ресторан, бронирование. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var KIT = window.KIT || {}, REDUCED = !!KIT.REDUCED, FINE = !!KIT.FINE, G = window.gsap, ST = window.ScrollTrigger;
  var NB = " ", rub = function (n) { return Math.round(n).toLocaleString("ru-RU").replace(/\s/g, NB) + NB + "₽"; };
  var plural = function (n, a, b, c) { var m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
  if (G && window.SplitText) G.registerPlugin(window.SplitText);
  if (G && window.DrawSVGPlugin) G.registerPlugin(window.DrawSVGPlugin);

  /* время Салехарда (UTC+5) */
  function skhNow() { var n = new Date(); return new Date(n.getTime() + n.getTimezoneOffset() * 60000 + 5 * 3600000); }
  function ymd(dt) { return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"); }

  /* ---------- данные ---------- */
  var ROOMS = [
    { k: "dbl", n: "Стандарт с двуспальной кроватью", p: 7000, img: "r-dbl", d: "Просторный однокомнатный номер площадью 20" + NB + "м².", m: "20 м² · две кровати 90×200 сдвигаются в одну с общим топпером" },
    { k: "twin", n: "Стандарт с двумя раздельными кроватями", p: 7000, img: "r-twin", d: "Просторный однокомнатный номер площадью 20" + NB + "м² для двух человек.", m: "20 м² · две кровати 90×200" },
    { k: "jun", n: "Джуниор сюит", p: 8000, img: "r-jun", d: "Светлый однокомнатный номер площадью 30" + NB + "м² с двуспальной кроватью.", m: "30 м² · кровать 180×200" },
    { k: "lux", n: "Люкс", p: 12000, img: "r-lux", d: "Двухкомнатный номер площадью 40" + NB + "м²: гостиная и спальня, мини-кухня, раскладной диван.", m: "40 м² · две комнаты · мини-кухня" },
    { k: "lux3", n: "Люкс трёхместный", p: 12000, img: "r-lux3", d: "Двухкомнатный номер (спальня и холл) площадью 40" + NB + "м², две раздельные кровати и раскладной двуспальный диван.", m: "40 м² · спальня и холл · до трёх гостей" },
    { k: "suite", n: "Сюит", p: 13500, img: "r-suite", d: "Двухкомнатный номер площадью 60" + NB + "м² с джакузи, мини-кухней и двумя санузлами.", m: "60 м² · джакузи · кровать 180×200" },
    { k: "wed", n: "Номер для молодожёнов", p: 8000, img: "r-wed", d: "Украсим стандарт, джуниор сюит или люкс; в подарок шампанское и конфеты. Фотосессия без проживания — 3" + NB + "000" + NB + "₽ за три часа.", m: "с украшением: стандарт 8 000 ₽, джуниор 9 000 ₽, люкс 12 000 ₽", from: "8 000" }
  ];

  /* ---------- шторка и вход первого экрана ---------- */
  var curtain = $(".curtain");
  function heroIn() {
    if (!G || REDUCED) { if (curtain) curtain.remove(); return; }
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    if (curtain && getComputedStyle(curtain).display !== "none") {
      tl.from(".curtain-in img", { y: 18, opacity: 0, duration: .5, stagger: .08 })
        .to(curtain, { clipPath: "inset(0 0 100% 0)", duration: .7, ease: "power4.inOut" }, "+=.15")
        .add(function () { curtain.remove(); });
    } else if (curtain) curtain.remove();
    tl.from(".hero-media", { scale: 1.15, duration: 2.2, ease: "power3.out" }, curtain ? "-=.5" : 0)
      .from(".bkc", { y: 50, rotateX: 14, opacity: 0, transformPerspective: 1000, duration: 1.2 }, "<.2")
      .from(".bkc .q-f, .bkc-foot>*", { y: 16, opacity: 0, duration: .6, stagger: .06 }, "<.3")
      .from(".hero-h .ln>span", { yPercent: 110, duration: 1.1, stagger: .14 }, "<.1")
      .from(".hero-kicker", { y: -16, opacity: 0, duration: .8 }, "<.2");
  }

  /* карточка бронирования: лёгкий 3D-наклон за курсором (CSS 3D) и расходящийся заголовок на прокрутке */
  function heroFx() {
    if (!G || REDUCED) return;
    var card = $(".bkc");
    if (FINE) {
      var rx = G.quickTo(card, "rotationX", { duration: .9, ease: "power3" }), ry = G.quickTo(card, "rotationY", { duration: .9, ease: "power3" });
      G.set(card, { transformPerspective: 1200 });
      $(".hero").addEventListener("pointermove", function (e) { ry((e.clientX / innerWidth - .5) * 7); rx((e.clientY / innerHeight - .5) * -6); });
      $(".hero").addEventListener("pointerleave", function () { rx(0); ry(0); });
    }
    if (ST) {
      var st = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
      G.to(".hero-h .ln-a>span", { xPercent: -12, ease: "none", scrollTrigger: st });
      G.to(".hero-h .ln-b>span", { xPercent: 10, ease: "none", scrollTrigger: st });
      G.to(".bkc", { yPercent: -18, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 20%", scrub: true } });
    }
  }

  /* лёгкий снег за окном (≤ 40 частиц, только пока hero виден) */
  function snow() {
    var c = $(".hero-snow"); if (!c || REDUCED || !KIT.raf) return;
    var x = c.getContext("2d"), P = [], W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1);
    function size() { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    for (var k = 0; k < (innerWidth < 700 ? 18 : 38); k++) P.push({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 2.2, v: .015 + Math.random() * .03, s: Math.random() * 6 });
    KIT.raf(c, function (t, dt) {
      x.clearRect(0, 0, W, H); x.fillStyle = "rgba(244,238,230,.75)";
      P.forEach(function (p) { p.y += p.v * dt / 1000 * (p.r); if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); } var px = p.x * W + Math.sin(t / 1600 + p.s) * 14; x.globalAlpha = .25 + p.r / 5; x.beginPath(); x.arc(px, p.y * H, p.r, 0, 6.283); x.fill(); });
    });
  }

  /* ---------- курсор: кольцо ключа с биркой ---------- */
  function keyCursor() {
    if (!FINE || REDUCED) return;
    root.classList.add("has-key");
    var k = $(".key"), tag = $(".key-tag"), lab = $(".key-tag b"), x = -100, y = -100, tx = -100, ty = -100, ang = 0, vx = 0, id = 0, base = lab.textContent;
    function loop() {
      var px = x; x += (tx - x) * .22; y += (ty - y) * .22; vx = x - px;
      var target = Math.max(-38, Math.min(38, -vx * 2.6)); ang += (target - ang) * .16;
      k.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; tag.style.transform = "rotate(" + ang.toFixed(1) + "deg)";
      id = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(ang) > .3 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    addEventListener("pointerdown", function () { k.classList.add("is-down"); });
    addEventListener("pointerup", function () { k.classList.remove("is-down"); });
    d.addEventListener("pointerover", function (e) {
      var el = e.target.closest("[data-cur],a,button,.nm-pt"); if (el && el.closest(".key")) return;
      k.classList.toggle("is-btn", !!el);
      lab.textContent = el ? (el.getAttribute("data-cur") || (el.matches(".nm-pt") ? "Показать" : el.matches('a[href^="tel"]') ? "Позвонить" : "Открыть")) : base;
    });
    d.addEventListener("pointerleave", function () { tx = ty = -100; });
  }

  /* заливка кнопки из точки входа */
  function btnFill() {
    d.addEventListener("pointerover", function (e) { var b = e.target.closest(".btn"); if (!b || b.contains(e.relatedTarget)) return; var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    $$(".hall,.sv-c,.pack").forEach(function (c) { c.classList.add("spot"); c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); }); });
    $$(".sv-ph").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) / r.width * 100 + "%"); c.style.setProperty("--y", (e.clientY - r.top) / r.height * 100 + "%"); }); });
  }

  /* прогресс чтения и бегунок меню */
  function progressNav() {
    var bar = $(".progress i"), links = $$(".nav a[href^='#']:not(.nav-tel)"), run = $(".nav-run"), secs = links.map(function (a) { return $(a.hash); }), tick = false;
    function upd() {
      tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")";
      var cur = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
      links.forEach(function (a, i) { a.toggleAttribute("aria-current", i === cur); });
      if (run && innerWidth > 1040) { if (cur < 0) run.style.opacity = 0; else { var a = links[cur]; run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; } }
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  }

  /* ---------- 56 окон ---------- */
  function windows() {
    var grid = $(".win56-grid"); if (!grid) return;
    /* раскладка: верхний этаж в центре — сюит, джуниор, 4 люкса; остальное — стандарты (28 twin, 22 dbl) */
    var map = new Array(56), top = [5, 6, 7, 8, 4, 9];
    map[top[0]] = "suite"; map[top[1]] = "jun"; [7, 8, 4, 9].forEach(function (i) { map[i] = "lux"; });
    var tw = 28, db = 22, n = 0;
    for (var i = 0; i < 56; i++) { if (map[i]) continue; map[i] = (n % 9 < 5 && tw) || !db ? (tw--, "twin") : (db--, "dbl"); n++; }
    var cells = map.map(function (k) { var c = d.createElement("i"); c.dataset.k = k; grid.appendChild(c); return c; });
    function light() { var order = cells.slice().sort(function () { return Math.random() - .5; }); order.forEach(function (c, j) { setTimeout(function () { c.classList.add("lit"); }, REDUCED ? 0 : 200 + j * 28); }); }
    if (REDUCED) light(); else KIT.onView(grid, function (v) { if (v && !grid.dataset.on) { grid.dataset.on = 1; light(); } }, { threshold: .4 });
    var keys = $$(".win56-keys button");
    keys.forEach(function (b) { b.addEventListener("click", function () {
      var on = b.getAttribute("aria-pressed") !== "true";
      keys.forEach(function (o) { o.setAttribute("aria-pressed", o === b && on ? "true" : "false"); });
      cells.forEach(function (c) { c.classList.add("lit"); c.classList.toggle("dim", on && c.dataset.k !== b.dataset.k); });
    }); });
  }

  /* ---------- номера: список + фото с круглым раскрытием ---------- */
  var setBookRoom = function () {};
  function rooms() {
    var list = $(".rm-list"), frame = $(".rm-frame"), capN = $(".rm-cap-n"), capD = $(".rm-cap-d"), cur = 0;
    ROOMS.forEach(function (r, i) {
      var li = d.createElement("li"); li.className = "rm-row" + (i === 0 ? " is-on" : "");
      li.innerHTML = '<button type="button" class="rm-btn" aria-expanded="' + (i === 0) + '"><b></b><span class="rm-p">от ' + (r.from || r.p.toLocaleString("ru-RU")) + NB + '₽ <small>/сутки</small></span><span class="rm-m"></span></button><div class="rm-more"><p></p><a class="btn btn--ink btn--sm" href="#book" data-cur="Даты"><span class="roll"><span data-t="Забронировать этот номер">Забронировать этот номер</span></span></a></div>';
      li.querySelector("b").textContent = r.n; li.querySelector(".rm-m").textContent = r.m; li.querySelector(".rm-more p").textContent = r.d;
      li.querySelector(".rm-btn").addEventListener("click", function (e) { show(i, e); });
      li.querySelector(".rm-more a").addEventListener("click", function () { setBookRoom(r.k); });
      list.appendChild(li);
      var pre = new Image(); pre.src = "img/" + r.img + ".webp";
    });
    function show(i, e) {
      if (i === cur) return; var rows = $$(".rm-row", list);
      rows[cur].classList.remove("is-on"); rows[cur].querySelector(".rm-btn").setAttribute("aria-expanded", "false");
      rows[i].classList.add("is-on"); rows[i].querySelector(".rm-btn").setAttribute("aria-expanded", "true"); cur = i;
      var r = ROOMS[i], img = d.createElement("img"); img.className = "rm-img is-on"; img.alt = r.n; img.width = 580; img.height = 320; img.src = "img/" + r.img + ".webp";
      var fr = frame.getBoundingClientRect(), cx = e && e.clientX ? Math.max(0, Math.min(100, (e.clientX - fr.left) / fr.width * 100)) : 50;
      if (!REDUCED) { img.classList.add("is-in"); img.style.setProperty("--cx", cx + "%"); img.style.setProperty("--cy", "60%"); }
      frame.appendChild(img);
      var old = $$(".rm-img", frame); setTimeout(function () { old.slice(0, -1).forEach(function (o) { o.remove(); }); img.classList.remove("is-in"); }, REDUCED ? 0 : 950);
      capN.textContent = r.n; capD.textContent = r.d;
    }
  }

  /* ---------- сцена «Всё рядом» ---------- */
  var PLACES = [
    { k: "ice", n: "Ледовый дворец", m: 415, dist: "415 м", note: "соревнования для детей и взрослых", dx: 364, dy: 160, la: "end", lx: -22, ly: -30 },
    { k: "ymc", n: "Молодёжный центр", m: 600, dist: "600 м", note: "точки на схеме нет: адрес не нашёлся в OpenStreetMap — показываем кольцо расстояния" },
    { k: "church", n: "Церковь Петра и Павла", m: 0, dist: "в пешей доступности", note: "расстояние на сайте гостиницы не указано", dx: -549, dy: -151, la: "middle", lx: 0, ly: 62 },
    { k: "ocnk", n: "Окружной центр национальных культур", s: "Центр нац. культур", m: 1000, dist: "1 км", note: "здесь проходят основные культурные мероприятия", dx: 920, dy: 339, la: "end", lx: 40, ly: 112 },
    { k: "gov", n: "Правительство ЯНАО", m: 1200, dist: "1,2 км", note: "", dx: 802, dy: 321, la: "end", lx: -22, ly: -30 },
    { k: "air", n: "Аэропорт", m: 7200, dist: "7,2 км", note: "городской автобус № 1 или такси" }
  ];
  var SC = 560 / 1200, NS = "http://www.w3.org/2000/svg";
  function el(tag, at, par) { var e = d.createElementNS(NS, tag); for (var a in at) e.setAttribute(a, at[a]); if (par) par.appendChild(e); return e; }
  function walk(m) { return m && m <= 2000 ? "≈" + NB + Math.round(m / 80) + NB + "мин пешком" : ""; }
  function scene() {
    var svg = $(".near-map svg"); if (!svg) return;
    var rings = $(".nm-rings", svg), lines = $(".nm-lines", svg), pts = $(".nm-pts", svg), air = $(".nm-air", svg), street = $(".nm-street", svg), glow = $(".nm-glow", svg);
    /* ул. Республики — схематично через точки на ней (гостиница, Ледовый дворец, Правительство, ОЦНК) */
    var sp = el("path", { d: "M" + (-300 * SC) + " " + (130 * SC) + " L0 0 L" + 364 * SC + " " + (-160 * SC) + " L" + 802 * SC + " " + (-321 * SC) + " L" + 1080 * SC + " " + (-400 * SC) }, street);
    
    [400, 800, 1200].forEach(function (m) {
      el("circle", { r: m * SC }, rings);
      var t1 = el("text", { y: m * SC + 11, class: "bg" }, rings); t1.textContent = m < 1000 ? m + " м" : (m / 1000 + "").replace(".", ",") + " км";
      var t2 = el("text", { y: m * SC + 11 }, rings); t2.textContent = t1.textContent;
    });
    var sel = el("circle", { r: 0, fill: "none", stroke: "#E3C793", "stroke-width": 3, "stroke-dasharray": "4 8", opacity: 0, class: "nm-sel" }, rings);
    var nodes = {};
    PLACES.forEach(function (p) {
      if (p.dx === undefined) return;
      var x = p.dx * SC, y = -p.dy * SC;
      var ln = el("path", { d: "M0 0 L" + x.toFixed(1) + " " + y.toFixed(1) }, lines);
      var g = el("g", { class: "nm-pt", tabindex: 0, role: "button", "aria-label": p.n + ", " + p.dist, transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")" }, pts);
      el("circle", { class: "h", r: 30 }, g); el("circle", { class: "d", r: 12 }, g);
      var t = el("text", { x: p.lx, y: p.ly, "text-anchor": p.la }, g); t.textContent = (p.s || p.n) + " ";
      var tk = el("tspan", { class: "km" }, t); tk.textContent = p.m ? p.dist : "";
      g.addEventListener("click", function () { pick(p.k); }); g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(p.k); } });
      nodes[p.k] = { g: g, ln: ln };
    });
    /* аэропорт за пределами схемы: стрелка по направлению */
    var ax = -517, ay = 7290, L = Math.hypot(ax, ay), ux = ax / L, uy = -ay / L;
    var ap = el("path", { d: "M" + (ux * 600).toFixed(1) + " " + (uy * 600).toFixed(1) + " L" + (ux * 120).toFixed(1) + " " + (uy * 120).toFixed(1) }, air);
    el("path", { class: "air-arrow", d: "M" + (ux * 630) + " " + (uy * 630) + " l-14 26 l28 0 z" }, air);
    var at = el("text", { x: ux * 600 + 190, y: uy * 600 + 14 }, air); at.textContent = "Аэропорт · 7,2 км";
    nodes.air = { g: air, ln: ap };

    var keys = $(".near-keys"), info = $(".near-info"), cur = "";
    PLACES.forEach(function (p) { var b = d.createElement("button"); b.type = "button"; b.dataset.k = p.k; b.setAttribute("aria-pressed", "false"); b.textContent = p.s && innerWidth < 500 ? p.s : p.n; b.addEventListener("click", function () { manual = true; pick(p.k); }); keys.appendChild(b); });
    var manual = false;
    function pick(k) {
      if (k === cur) return; cur = k; var p = PLACES.filter(function (q) { return q.k === k; })[0];
      $$("button", keys).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === k ? "true" : "false"); });
      Object.keys(nodes).forEach(function (n) { if (nodes[n].g.classList) nodes[n].g.classList.toggle("is-on", n === k); nodes[n].ln.classList.toggle("is-on", n === k); });
      info.innerHTML = ""; var b = d.createElement("b"); b.textContent = p.n; info.appendChild(b);
      info.appendChild(d.createTextNode(" — " + p.dist + (walk(p.m) ? ", " + walk(p.m) : "") + (p.note ? ". " + p.note.charAt(0).toUpperCase() + p.note.slice(1) : "")));
      var r = p.m && p.m <= 1500 ? p.m * SC : 0;
      if (G && !REDUCED) G.to(sel, { attr: { r: r }, opacity: r ? 1 : 0, duration: .7, ease: "expo.out" }); else { sel.setAttribute("r", r); sel.setAttribute("opacity", r ? 1 : 0); }
    }
    pick("ice");
    /* закрепление и прокрутка: кольца рисуются, места появляются по удалённости */
    if (!G || !ST || REDUCED || innerWidth < 961 || !window.DrawSVGPlugin) return;
    var order = ["ice", "ymc", "church", "ocnk", "gov", "air"];
    var tl = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".near-pin", start: "top top", end: "+=220%", pin: true, scrub: .8, anticipatePin: 1,
      onUpdate: function (s) { if (manual) return; var i = Math.min(order.length - 1, Math.floor(Math.max(0, s.progress - .2) / .8 * order.length)); pick(order[i]); },
      onLeaveBack: function () { manual = false; }, onLeave: function () { manual = false; } } });
    tl.from(".nm-home", { scale: 0, transformOrigin: "50% 50%", duration: .3, ease: "back.out(2)" })
      .from(glow, { attr: { r: 20 }, opacity: 0, duration: .4 }, "<")
      .from($$("circle", rings).slice(0, 3), { drawSVG: "0%", duration: .9, stagger: .25 }, "<.1")
      .from($$("text", rings), { opacity: 0, duration: .3, stagger: .05 }, "<.4")
      .from(sp, { drawSVG: "0%", duration: .8 }, "<");
    ["ice", "church", "ocnk", "gov"].forEach(function (k, i) { tl.from(nodes[k].ln, { drawSVG: "0%", duration: .4 }, 1.2 + i * .45).from(nodes[k].g, { opacity: 0, scale: .4, transformOrigin: "50% 50%", duration: .35 }, "<.2"); });
    tl.from(ap, { drawSVG: "0%", duration: .6 }, ">.1").from($$(".air-arrow,text", air), { opacity: 0, duration: .3 }, "<.4").to({}, { duration: .5 });
  }

  /* ---------- аренда зала ---------- */
  function hall() {
    var h = 3, out = $("#hcH"), sum = $("#hcSum"), rule = $("#hcRule"), b = $$(".hc-btns button"); if (!out) return;
    function upd() { var per = h === 1 ? 5000 : h <= 3 ? 4500 : 3500; out.textContent = h; sum.textContent = rub(per * h); rule.textContent = rub(per) + "/час " + (h === 1 ? "за 1 час" : h <= 3 ? "при 2–3 часах" : "выше 3 часов"); b[0].disabled = h <= 1; b[1].disabled = h >= 12; }
    b[0].addEventListener("click", function () { h = Math.max(1, h - 1); upd(); }); b[1].addEventListener("click", function () { h = Math.min(12, h + 1); upd(); }); upd();
  }

  /* ---------- ресторан: шкала дня ---------- */
  function day() {
    var bar = $(".day-bar"), st = $(".day-st"); if (!bar) return;
    var A = 7, B = 23, pos = function (h) { return (h - A) / (B - A) * 100; };
    var S = [["Завтрак", 7, 10], ["Обед", 12.5, 15], ["Ужин", 18, 23]];
    S.forEach(function (s) { var e = d.createElement("span"); e.style.left = pos(s[1]) + "%"; e.style.width = pos(s[2]) - pos(s[1]) + "%"; bar.appendChild(e); });
    [7, 12, 18, 23].forEach(function (h) { var e = d.createElement("small"); e.style.left = pos(h) + "%"; e.textContent = h + ":00"; bar.appendChild(e); });
    if (G && !REDUCED) KIT.onView(bar, function (v) { if (v && !bar.dataset.on) { bar.dataset.on = 1; G.from($$("span", bar), { scaleX: 0, duration: 1.1, stagger: .18, ease: "expo.out" }); } });
    function upd() {
      var n = skhNow(), h = n.getHours() + n.getMinutes() / 60, now = $(".day-now"), tm = String(n.getHours()).padStart(2, "0") + ":" + String(n.getMinutes()).padStart(2, "0");
      if (h >= A && h <= B) { now.style.display = "block"; now.style.left = pos(h) + "%"; } else now.style.display = "none";
      var open = S.filter(function (s) { return h >= s[1] && h < s[2]; })[0], next = S.filter(function (s) { return h < s[1]; })[0];
      st.className = "day-st" + (open ? "" : " off");
      st.innerHTML = "<i></i>"; st.appendChild(d.createTextNode("В Салехарде " + tm + " — " + (open ? open[0].toLowerCase() + " до " + (open[2] % 1 ? "15:00" : open[2] + ":00") : next ? "следующее — " + next[0].toLowerCase() + " с " + (next[1] % 1 ? "12:30" : String(next[1]).padStart(2, "0") + ":00") : "завтрак с 07:00")));
    }
    upd(); setInterval(upd, 60000);
  }

  /* ---------- бронирование: календарь диапазона и расчёт ---------- */
  function booking() {
    var form = $(".bk"); if (!form) return;
    var months = $(".cal-months"), sel = $(".cal-sel"), navs = $$(".cal-nav"), roomS = $("#bkRoom"), gS = $("#bkG"), err = $(".bk-err");
    ROOMS.forEach(function (r) { var o = d.createElement("option"); o.value = r.k; o.textContent = r.n + " — от " + (r.from || r.p.toLocaleString("ru-RU")) + " ₽"; roomS.appendChild(o); });
    var t0 = skhNow(); t0 = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate());
    var off = 0, s = null, e = null, hover = null;
    var MON = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
    var fmt = function (x) { return x.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }); };
    var nights = function () { return s && e ? Math.round((e - s) / 864e5) : 0; };
    function render(focusKey) {
      months.innerHTML = "";
      for (var m = 0; m < 2; m++) {
        var first = new Date(t0.getFullYear(), t0.getMonth() + off + m, 1), box = d.createElement("div"); box.className = "cal-m";
        box.innerHTML = "<h4>" + MON[first.getMonth()] + " " + first.getFullYear() + '</h4><div class="cal-g" role="grid"></div>';
        var g = box.querySelector(".cal-g");
        ["пн", "вт", "ср", "чт", "пт", "сб", "вс"].forEach(function (w) { var x = d.createElement("span"); x.className = "dw"; x.textContent = w; x.setAttribute("aria-hidden", "true"); g.appendChild(x); });
        for (var k = 0; k < (first.getDay() + 6) % 7; k++) g.appendChild(d.createElement("span"));
        var dim = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
        for (var dd = 1; dd <= dim; dd++) {
          var dt = new Date(first.getFullYear(), first.getMonth(), dd), b = d.createElement("button");
          b.type = "button"; b.className = "cal-d"; b.textContent = dd; b.dataset.t = dt.getTime(); b.tabIndex = -1;
          b.setAttribute("aria-label", dt.toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" }));
          if (dt < t0) b.disabled = true; if (+dt === +t0) b.classList.add("today");
          g.appendChild(b);
        }
        months.appendChild(box);
      }
      navs[0].disabled = off <= 0; navs[1].disabled = off >= 10;
      paint();
      var ft = focusKey || (s && +s) || +t0, fb = $('.cal-d[data-t="' + ft + '"]', months) || $(".cal-d:not(:disabled)", months);
      if (fb) { fb.tabIndex = 0; if (focusKey) fb.focus(); }
    }
    function paint() {
      var end = e || (s && hover > +s ? new Date(hover) : null);
      $$(".cal-d", months).forEach(function (b) {
        var t = +b.dataset.t; b.classList.toggle("r-s", !!s && t === +s); b.classList.toggle("r-e", !!end && t === +end);
        b.classList.toggle("in-r", !!s && !!end && t > +s && t < +end); b.setAttribute("aria-pressed", (s && t === +s) || (end && t === +end) ? "true" : "false");
      });
      var n = nights();
      sel.textContent = !s ? "Выберите дату заезда" : !e ? fmt(s) + " → выберите выезд" : fmt(s) + " — " + fmt(e) + ", " + n + " " + plural(n, "ночь", "ночи", "ночей");
      calc();
    }
    function pickDay(t) {
      var dt = new Date(t);
      if (!s || e || dt <= s) { s = dt; e = null; } else e = dt;
      err.textContent = ""; paint();
    }
    months.addEventListener("click", function (ev) { var b = ev.target.closest(".cal-d"); if (b && !b.disabled) { pickDay(+b.dataset.t); $$(".cal-d", months).forEach(function (x) { x.tabIndex = -1; }); b.tabIndex = 0; } });
    months.addEventListener("pointerover", function (ev) { var b = ev.target.closest(".cal-d"); if (s && !e && b && !b.disabled) { hover = +b.dataset.t; paint(); } });
    months.addEventListener("keydown", function (ev) {
      var b = ev.target.closest(".cal-d"); if (!b) return; var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key]; if (!step) return;
      ev.preventDefault(); var nt = new Date(+b.dataset.t); nt.setDate(nt.getDate() + step); if (nt < t0) return;
      var nb = $('.cal-d[data-t="' + (+nt) + '"]', months);
      if (!nb) { var vis = new Date(t0.getFullYear(), t0.getMonth() + off, 1); off = Math.max(0, Math.min(10, off + (nt < vis ? -1 : 1))); render(+nt); return; }
      b.tabIndex = -1; nb.tabIndex = 0; nb.focus(); if (s && !e) { hover = +nt; paint(); }
    });
    navs.forEach(function (n) { n.addEventListener("click", function () { off = Math.max(0, Math.min(10, off + +n.dataset.d)); render(); }); });

    function calc() {
      var n = nights(), r = ROOMS.filter(function (x) { return x.k === roomS.value; })[0], g = +gS.value || 1;
      var meal = $$(".bk-meal input[data-p]:checked").reduce(function (a, i) { return a + +i.dataset.p; }, 0), pet = $(".bk-meal input[data-pet]").checked ? 1000 : 0;
      $("#bkRoomN").value = r.n; $("#bkIn").value = s ? fmt(s) + " " + s.getFullYear() : ""; $("#bkOut").value = e ? fmt(e) + " " + e.getFullYear() : ""; $("#bkN").value = n || "";
      if (!n) { $("#bkSum").textContent = "—"; $("#bkSumD").textContent = "Выберите даты заезда и выезда"; $("#bkTot").value = ""; return; }
      var tot = r.p * n + meal * g * n + pet;
      $("#bkSum").textContent = "от " + rub(tot);
      $("#bkSumD").textContent = rub(r.p) + " × " + n + " " + plural(n, "ночь", "ночи", "ночей") + (meal ? " + питание " + rub(meal) + " × " + g + " " + plural(g, "гость", "гостя", "гостей") + " × " + n : "") + (pet ? " + питомец " + rub(pet) : "") + ". Цены «от» с сайта гостиницы.";
      $("#bkTot").value = rub(tot);
    }
    form.addEventListener("change", calc);
    setBookRoom = function (k) { roomS.value = k; calc(); };
    /* проверка до демо-отправки kit.js */
    d.addEventListener("submit", function (ev) {
      if (ev.target !== form) return;
      var bad = !s || !e ? "Выберите даты заезда и выезда на календаре" : !form.checkValidity() ? "Заполните имя, телефон и согласие на обработку данных" : "";
      if (bad) { ev.preventDefault(); ev.stopImmediatePropagation(); err.textContent = bad; var f = !s || !e ? $(".cal-d[tabindex='0']", months) : form.querySelector(":invalid"); if (f) f.focus(); }
    }, true);
    $(".bk-again").addEventListener("click", function () { form.classList.remove("sent"); });
    /* быстрый подбор из первого экрана */
    var q = $("#quick"), qi = q.elements["in"], qo = q.elements.out;
    var tom = new Date(t0); tom.setDate(tom.getDate() + 1); var aft = new Date(t0); aft.setDate(aft.getDate() + 2);
    qi.min = ymd(t0); qi.value = ymd(tom); qo.min = ymd(tom); qo.value = ymd(aft);
    var qr = q.elements.r; ROOMS.forEach(function (r) { var o = d.createElement("option"); o.value = r.k; o.textContent = r.n + " — от " + (r.from || r.p.toLocaleString("ru-RU")) + " ₽"; qr.appendChild(o); });
    function qcalc() { var n = Math.round((new Date(qo.value) - new Date(qi.value)) / 864e5), r = ROOMS.filter(function (x) { return x.k === qr.value; })[0]; if (!(n > 0)) { $("#qSum").textContent = "—"; $("#qN").textContent = "выберите даты"; return; } $("#qSum").textContent = "от " + rub(r.p * n); $("#qN").textContent = "за " + n + " " + plural(n, "ночь", "ночи", "ночей"); }
    qi.addEventListener("change", function () { var a = new Date(qi.value); a.setDate(a.getDate() + 1); qo.min = ymd(a); if (qo.value <= qi.value) qo.value = ymd(a); qcalc(); });
    qo.addEventListener("change", qcalc); qr.addEventListener("change", qcalc); qcalc();
    q.addEventListener("submit", function (ev) {
      ev.preventDefault(); var a = qi.value.split("-"), b = qo.value.split("-");
      s = new Date(+a[0], a[1] - 1, +a[2]); e = new Date(+b[0], b[1] - 1, +b[2]); if (e <= s) e = null;
      off = Math.max(0, (s.getFullYear() - t0.getFullYear()) * 12 + s.getMonth() - t0.getMonth()); gS.value = Math.min(6, +q.elements.g.value); roomS.value = qr.value;
      render(); var tgt = $("#book"); if (KIT.lenis) KIT.lenis.scrollTo(tgt, { offset: -70 }); else tgt.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
    });
    render(); calc();
  }

  /* карта Яндекса — только по нажатию */
  function map() {
    var b = $("#mapBtn"), box = $("#ymap"); if (!b) return;
    b.addEventListener("click", function () {
      if (!box.firstChild) { var f = d.createElement("iframe"); f.title = "Гостиница «Арктика» на Яндекс Картах"; f.loading = "lazy"; f.src = "https://yandex.ru/map-widget/v1/?ll=66.6040952,66.5261278&z=15&pt=66.6040952,66.5261278,pm2rdm"; box.appendChild(f); }
      b.querySelector(".roll").innerHTML = '<span data-t="Карта открыта">Карта открыта</span>'; b.disabled = true;
    });
  }

  /* параллакс фото по прокрутке, заголовки-плашки */
  function scrollFx() {
    if (!G || !ST || REDUCED) return;
    G.fromTo(".resto-bg img", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".resto", start: "top bottom", end: "bottom top", scrub: true } });
    G.fromTo(".ct-ph img", { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".ct-ph", start: "top bottom", end: "bottom center", scrub: true } });
    G.from(".win56", { rotateX: 8, y: 40, transformPerspective: 1200, ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "center center", scrub: true } });
  }

  function init() {
    heroIn(); heroFx(); snow(); keyCursor(); btnFill(); progressNav(); windows(); rooms(); scene(); hall(); day(); booking(); map(); scrollFx();
    if (ST) { addEventListener("load", function () { ST.refresh(); }); }
  }
  if (window.KIT && KIT.onView) init(); else d.addEventListener("kit:ready", init);
})();
