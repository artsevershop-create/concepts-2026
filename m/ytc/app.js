/* Ямалтелеком — концепция. Данные о тарифах и технологиях — со страниц ytc.ru/internet и ytc.ru/regions/* (02.12.2026). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {}, G = window.YTC_GEO;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  var mqReduce = matchMedia("(prefers-reduced-motion: reduce)"), mqFine = matchMedia("(hover:hover) and (pointer:fine)");
  function svg(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function calm() { return mqReduce.matches || KIT.still; }

  /* ---------- зоны подключения ---------- */
  var ZONES = [
    { id: "slb", names: ["Салехард", "Лабытнанги", "Аксарка"], tech: "fiber", techName: "Оптоволокно", speed: "до 400 Мбит/с", price: "Интернет от 1 650 ₽/мес, с ТВ — от 1 820 ₽. Подключение за 1–3 рабочих дня.", link: "https://ytc.ru/regions/salehard-labytnangi-aksarka" },
    { id: "nadym", names: ["Надым"], tech: "fiber", techName: "Интернет и IP-ТВ", speed: "100–300 Мбит/с", price: "от 1 100 ₽/мес, с ТВ — от 1 270 ₽", link: "https://ytc.ru/regions/nadym" },
    { id: "tarko", names: ["Тарко-Сале", "Уренгой"], tech: "fiber", techName: "Интернет и IP-ТВ", speed: "100–350 Мбит/с", price: "от 1 300 ₽/мес, с ТВ — от 1 490 ₽", link: "https://ytc.ru/regions/tarko-sale-urengoy" },
    { id: "taz", names: ["Тазовский"], tech: "fiber", techName: "Своя сеть с собственным узлом", speed: "50–150 Мбит/с", price: "Интернет + ТВ от 2 700 ₽/мес, подключение 500 ₽", link: "https://ytc.ru/regions/tazovsky" },
    { id: "sam", names: ["Самбург"], tech: "fiber", techName: "Интернет и IP-ТВ", speed: "до 20 Мбит/с", price: "от 3 900 ₽/мес, с ТВ — 4 200 ₽; подключение 5 000 ₽", link: "https://ytc.ru/regions/samburg" },
    { id: "port", names: ["Новый Порт", "Сеяха", "Мыс Каменный"], tech: "radio", techName: "Беспроводной канал", speed: "до 10 Мбит/с", price: "от 3 790 ₽/мес; подключение 5 000 ₽, до 31.12.2026 — бесплатно при оплате за 3 месяца", link: "https://ytc.ru/regions/novy-port-seyaha-mys-kamennyi" },
    { id: "sat", names: ["Гыда", "Толька", "Ратта", "Щучье"], tech: "sat", techName: "Спутниковый канал", speed: "до 1 Мбит/с", price: "безлимитные тарифы от 2 640 ₽/мес и тарифы с оплатой за трафик", link: "https://ytc.ru/regions/gyda-tolka-ratta-shchuche" }
  ];
  var OTHER = { tech: "none", techName: "Интернет", speed: "Тариф подберёт менеджер", price: "Отдел продаж: +7 (34922) 2‑00‑30", link: "https://ytc.ru/internet" };
  function zoneOf(n) { for (var i = 0; i < ZONES.length; i++) if (ZONES[i].names.indexOf(n) > -1) return ZONES[i]; return OTHER; }

  /* ---------- курсор: точка и дуги сигнала по направлению движения ---------- */
  function cursor() {
    var c = $(".cur"); if (!c || !mqFine.matches || mqReduce.matches) return;
    var arcs = $(".cur-arcs", c), lab = $(".cur-label", c), x = -99, y = -99, tx = x, ty = y, ang = 0, tang = 0, id = 0;
    function loop() {
      x += (tx - x) * .28; y += (ty - y) * .28; ang += (tang - ang) * .15;
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      arcs.style.transform = "rotate(" + ang.toFixed(1) + "deg)";
      id = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(tang - ang) > .3 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      var dx = e.clientX - tx, dy = e.clientY - ty;
      if (dx * dx + dy * dy > 9) { var a = Math.atan2(dy, dx) * 180 / Math.PI; while (a - tang > 180) a -= 360; while (a - tang < -180) a += 360; tang = a; }
      tx = e.clientX; ty = e.clientY; c.classList.remove("is-hide"); if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest ? e.target.closest("a,button,label,[data-cur],.pin") : null, m = e.target.closest ? e.target.closest(".map-box,.route-view") : null;
      c.classList.toggle("is-link", !!t); c.classList.toggle("is-map", !!m && !t);
      var l = t && (t.getAttribute("data-cur") || (t.classList.contains("pin") ? t.getAttribute("data-name") : ""));
      lab.textContent = l || ""; c.classList.toggle("has-label", !!l);
    });
  }

  /* ---------- кнопки: заливка из точки входа, перекат текста ---------- */
  function buttons() {
    $$("[data-roll]").forEach(function (r) { var t = r.innerHTML; r.innerHTML = "<span>" + t + "</span><span aria-hidden=\"true\">" + t + "</span>"; });
    $$(".btn").forEach(function (b) {
      b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", (e.clientX - r.left) + "px"); b.style.setProperty("--by", (e.clientY - r.top) + "px"); });
      b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", (e.clientX - r.left) + "px"); b.style.setProperty("--by", (e.clientY - r.top) + "px"); });
    });
    $$(".card").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) + "px"); c.style.setProperty("--y", (e.clientY - r.top) + "px"); }); });
    /* демо-форма: состояние «отправляется» перед показом итога */
    var f = $("#request"), btn = f && $(".req-btn", f);
    if (f) f.addEventListener("submit", function () { btn.classList.add("is-busy"); setTimeout(function () { btn.classList.remove("is-busy"); }, 900); }, true);
    /* Яндекс Карта — только по клику */
    var ym = $("[data-ymap]");
    if (ym) ym.addEventListener("click", function () {
      var box = $(".ymap"); if (!box.firstChild) { var i = d.createElement("iframe"); i.title = "Офис Ямалтелекома на Яндекс Картах"; i.loading = "lazy"; i.src = "https://yandex.ru/map-widget/v1/?ll=" + G.office.lon + "," + G.office.lat + "&z=16&pt=" + G.office.lon + "," + G.office.lat + ",pm2rdm"; box.appendChild(i); }
      box.hidden = !box.hidden;
    });
  }

  /* ---------- меню: бегунок и текущий раздел; прогресс «Далее» ---------- */
  function nav() {
    var links = $$(".menu>a"), run = $(".runner"), secs = links.map(function (a) { return $(a.hash); });
    var titles = { top: "Где подключим", services: "Услуги", route: "Как приходит связь", why: "Почему мы", business: "Бизнесу", app: "Приложение", news: "Новости", contacts: "Контакты" };
    var order = $$("main>section[id]"), bar = $(".progress"), nx = $(".progress-next"), tick = false, cur = -1;
    function upd() {
      tick = false; var y = scrollY, h = root.scrollHeight - innerHeight, mid = innerHeight * .4;
      bar.style.setProperty("--p", Math.min(1, y / h).toFixed(4));
      var idx = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < mid) idx = i; });
      if (idx !== cur) {
        cur = idx; links.forEach(function (a, i) { a.classList.toggle("is-cur", i === idx); if (i === idx) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
        if (run && idx > -1 && getComputedStyle(run).display !== "none") { var a = links[idx]; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; run.classList.add("on"); } else if (run) run.classList.remove("on");
      }
      var nIdx = -1; order.forEach(function (s, i) { if (s.getBoundingClientRect().top < mid) nIdx = i; });
      var next = order[nIdx + 1]; nx.textContent = next ? Math.round(y / h * 100) + " % · Далее: " + (titles[next.id] || "") : "";
      nx.classList.toggle("on", !!next && y > innerHeight * .6);
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", function () { cur = -1; upd(); }); upd();
  }

  /* ---------- первый экран: карта округа и вопрос «Где вы живёте?» ---------- */
  var map = {};
  function heroMap() {
    var s = $(".map-svg"), W = G.view[0], H = G.view[1];
    s.setAttribute("viewBox", "0 0 " + W + " " + H);
    var defs = svg("defs", {}, s), cp = svg("clipPath", { id: "reg" }, defs); svg("path", { d: G.region }, cp);
    var mk = svg("mask", { id: "lnkm", maskUnits: "userSpaceOnUse", x: -200, y: -400, width: W + 400, height: H + 600 }, defs);
    map.g = svg("g", { class: "map-g" }, s);
    svg("path", { d: G.land, class: "land-out" }, map.g);
    svg("path", { d: G.land, class: "land-in", "clip-path": "url(#reg)" }, map.g);
    svg("path", { d: G.region, class: "bound" }, map.g);
    svg("path", { d: G.arctic, class: "arctic", "clip-path": "url(#reg)" }, map.g);
    var ay = +G.arctic.split("L")[3].split(" ")[1];
    var at = svg("text", { x: W - 60, y: ay - 14, class: "arctic-t", "text-anchor": "end" }, map.g); at.textContent = "СЕВЕРНЫЙ ПОЛЯРНЫЙ КРУГ";
    map.maskPath = svg("path", { fill: "none", stroke: "#fff", "stroke-width": 12, "stroke-linecap": "round" }, mk);
    map.lnk = svg("path", { class: "lnk", mask: "url(#lnkm)" }, map.g);
    map.sat = svg("circle", { r: 9, class: "sat-dot", opacity: 0 }, map.g);
    var hub = G.points[0];
    map.hubRings = [0, 1].map(function () { return svg("circle", { cx: hub.x, cy: hub.y, r: 14, class: "ring hub-ring" }, map.g); });
    map.tRings = [0, 1].map(function () { return svg("circle", { r: 12, class: "ring t-ring" }, map.g); });
    svg("circle", { cx: hub.x, cy: hub.y, r: 9, class: "hub" }, map.g);
    var hl = svg("text", { x: hub.x - 16, y: hub.y + 44, class: "lbl", "text-anchor": "end" }, map.g); hl.textContent = "Салехард";
    map.lbl = svg("text", { class: "lbl" }, map.g);

    var pins = $(".map-pins");
    map.pins = G.points.map(function (p, i) {
      var b = d.createElement("button"); b.type = "button"; b.className = "pin" + (i === 0 ? " is-hub" : "");
      b.style.left = (p.x / W * 100) + "%"; b.style.top = (p.y / H * 100) + "%";
      b.setAttribute("aria-label", p.n); b.setAttribute("data-name", p.n); b.tabIndex = -1;
      b.addEventListener("click", function () { setPlace(p.n, true); });
      b.addEventListener("keydown", function (e) {
        var k = e.key, j = i;
        if (k === "ArrowRight" || k === "ArrowDown") j = (i + 1) % G.points.length; else if (k === "ArrowLeft" || k === "ArrowUp") j = (i - 1 + G.points.length) % G.points.length; else if (k === "Home") j = 0; else if (k === "End") j = G.points.length - 1; else return;
        e.preventDefault(); setPlace(G.points[j].n, true); map.pins[j].focus();
      });
      pins.appendChild(b); return b;
    });

    /* список: группы по зонам, как в разделе «Тарифы для дома» */
    function fill(sel) {
      ZONES.forEach(function (z) { var g = d.createElement("optgroup"); g.label = z.names.join(", "); z.names.forEach(function (n) { g.appendChild(new Option(n, n)); }); sel.appendChild(g); });
      var g = d.createElement("optgroup"); g.label = "Другие населённые пункты на карте";
      G.points.forEach(function (p) { if (zoneOf(p.n) === OTHER) g.appendChild(new Option(p.n, p.n)); }); sel.appendChild(g);
    }
    var sel = $("#place"), rq = $("#req-place"), sh = $("#place-h"); fill(sel); fill(rq); fill(sh);
    sh.addEventListener("change", function () { setPlace(sh.value, true); });
    sel.addEventListener("change", function () { setPlace(sel.value, true); });
    setPlace("Салехард", false);
  }
  function setPlace(n, anim) {
    var p = G.points.filter(function (q) { return q.n === n; })[0]; if (!p) return;
    var z = zoneOf(n), hub = G.points[0], sel = $("#place"), rq = $("#req-place");
    sel.value = n; if (rq) rq.value = n; var sh = $("#place-h"); if (sh) sh.value = n;
    map.pins.forEach(function (b) { var on = b.getAttribute("data-name") === n; b.classList.toggle("is-on", on); b.tabIndex = on ? 0 : -1; b.setAttribute("aria-pressed", on); });
    var o = $(".ask-out");
    o.className = "ask-out tech-" + z.tech;
    $("[data-o=tech]", o).textContent = z.techName + (n === "Салехард" ? " · главный узел" : "");
    $("[data-o=speed]", o).textContent = z.speed;
    $("[data-o=price]", o).textContent = z.price;
    var lk = $("[data-o=link]", o); lk.href = z.link;
    var hb = $(".hbar-out"); if (hb) hb.textContent = n + ": " + z.techName.toLowerCase() + ", " + z.speed.charAt(0).toLowerCase() + z.speed.slice(1);
    /* линия от Салехарда: оптика — прямо, радио — пунктиром, спутник — через орбиту */
    var dP, sat = null;
    if (n === "Салехард") dP = "M" + hub.x + " " + hub.y;
    else if (z.tech === "sat") { sat = { x: (hub.x + p.x) / 2, y: Math.min(hub.y, p.y) - 260 }; dP = "M" + hub.x + " " + hub.y + "L" + sat.x + " " + sat.y + "L" + p.x + " " + p.y; }
    else { var mx = (hub.x + p.x) / 2, my = (hub.y + p.y) / 2 - Math.hypot(p.x - hub.x, p.y - hub.y) * .22; dP = "M" + hub.x + " " + hub.y + "Q" + mx + " " + my + " " + p.x + " " + p.y; }
    map.lnk.setAttribute("d", dP); map.maskPath.setAttribute("d", dP);
    map.lnk.setAttribute("class", "lnk " + (z.tech === "radio" ? "radio" : z.tech === "sat" ? "sat" : ""));
    if (sat) { map.sat.setAttribute("cx", sat.x); map.sat.setAttribute("cy", sat.y); }
    map.sat.setAttribute("opacity", sat ? 1 : 0);
    map.tRings.forEach(function (r) { r.setAttribute("cx", p.x); r.setAttribute("cy", p.y); r.style.display = n === "Салехард" ? "none" : ""; });
    map.lbl.textContent = n === "Салехард" ? "" : n;
    var right = p.x > 640; map.lbl.setAttribute("x", p.x + (right ? -20 : 20)); map.lbl.setAttribute("y", p.y - 18); map.lbl.setAttribute("text-anchor", right ? "end" : "start");
    var L = map.maskPath.getTotalLength ? map.maskPath.getTotalLength() : 0;
    if (window.gsap && anim && !calm() && L > 0) {
      gsap.killTweensOf(map.maskPath);
      gsap.fromTo(map.maskPath, { strokeDasharray: L + " " + L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: Math.min(1.4, .5 + L / 900), ease: "power2.inOut" });
      gsap.fromTo(map.lbl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .5, delay: .4 });
    } else { map.maskPath.style.strokeDasharray = "none"; map.maskPath.style.strokeDashoffset = 0; }
  }
  function rings() {
    if (!window.gsap) return;
    var all = map.hubRings.concat(map.tRings), tl = gsap.timeline({ repeat: -1 });
    [map.hubRings, map.tRings].forEach(function (pair) { pair.forEach(function (r, i) { tl.fromTo(r, { attr: { r: 8 }, opacity: .9 }, { attr: { r: 44 }, opacity: 0, duration: 2.4, ease: "power1.out" }, i * 1.2); }); });
    function upd() { tl.paused(calm()); if (calm()) all.forEach(function (r) { gsap.set(r, { attr: { r: 16 }, opacity: .5 }); }); }
    mqReduce.addEventListener("change", upd); d.addEventListener("kit:still", upd); upd();
  }

  /* ---------- снег в первом экране (≤ 50 снежинок, спит вне экрана) ---------- */
  function snow() {
    var c = $(".snow"); if (!c || !KIT.raf) return;
    var x = c.getContext("2d"), P = [], w = 0, h = 0, dpr = Math.min(2, devicePixelRatio || 1);
    function size() { w = c.clientWidth; h = c.clientHeight; c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 50; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, v: .015 + Math.random() * .03, s: Math.random() * 6 });
    KIT.raf(c, function (t, dt) {
      x.clearRect(0, 0, w, h); x.fillStyle = "rgba(233,236,245,.55)";
      P.forEach(function (p) { p.y += p.v * dt / 1000; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); } var px = (p.x + Math.sin(t / 2400 + p.s) * .01) * w; x.beginPath(); x.arc(px, p.y * h, p.r, 0, 6.283); x.fill(); });
    });
  }

  /* ---------- сцена «Разрез тундры» ---------- */
  var R = {};
  function routeBuild() {
    var s = $(".route-svg"), g = function (cls) { return svg("g", { class: cls || "" }, s); };
    var HZ = 560;
    var sky = g("sky");
    for (var i = 0; i < 70; i++) svg("circle", { cx: (i * 577) % 4000, cy: 20 + (i * 131) % 380, r: (i % 5 === 0) ? 2.2 : 1.2, class: "sky-star", opacity: .25 + (i % 4) * .12 }, sky);
    svg("path", { d: "M3200 140 A 720 720 0 0 1 3900 520", class: "orbit" }, s);
    svg("path", { d: "M0 " + HZ + " C 300 548 500 566 800 556 S 1300 540 1600 558 S 2200 568 2500 552 S 3100 540 3400 560 S 3800 552 4000 558 L4000 900 L0 900Z", class: "ground" }, s);
    [640, 720, 800].forEach(function (y, k) { svg("path", { d: "M0 " + y + " C 900 " + (y - 10) + " 1800 " + (y + 14) + " 2700 " + (y - 6) + " S 3600 " + (y + 8) + " 4000 " + y, class: "strata", opacity: 1 - k * .25 }, s); });
    svg("path", { d: "M0 " + HZ + " C 300 548 500 566 800 556 S 1300 540 1600 558 S 2200 568 2500 552 S 3100 540 3400 560 S 3800 552 4000 558", class: "snowline" }, s);
    var dep = svg("text", { x: 620, y: 690, class: "depth" }, s); dep.textContent = "кабель в грунте";

    /* узел Салехард */
    var hubG = g("hub");
    [[230, 380, 120, 180], [350, 300, 150, 260], [500, 420, 110, 140]].forEach(function (b) {
      svg("rect", { x: b[0], y: b[1], width: b[2], height: b[3], class: "bld" }, hubG);
      for (var yy = b[1] + 26; yy < b[1] + b[3] - 20; yy += 38) for (var xx = b[0] + 18; xx < b[0] + b[2] - 16; xx += 30) if ((xx + yy) % 3) svg("rect", { x: xx, y: yy, width: 12, height: 16, class: "win", opacity: .55 }, hubG);
    });
    mast(hubG, 555, 420, 170);
    tag(hubG, 200, 240, "САЛЕХАРД", "узел, магистрали и серверы");

    /* дома: Лабытнанги и Аксарка */
    houses(g("h1"), 880, "ЛАБЫТНАНГИ"); houses(g("h2"), 1380, "АКСАРКА");
    /* мачты радиоканала */
    var m = g("masts"); mast(m, 1800, HZ, 360); mast(m, 2320, HZ, 300);
    houses(g("h3"), 2620, "НОВЫЙ ПОРТ · СЕЯХА", "МЫС КАМЕННЫЙ"); mast(m, 2980, HZ, 230);
    /* спутник */
    var st = g("sat"); dish(st, 3080, HZ); dish(st, 3880, HZ);
    svg("rect", { x: 3330, y: 92, width: 44, height: 30, rx: 4, class: "bld" }, st);
    svg("path", { d: "M3290 107h40M3374 107h40", class: "ln" }, st);
    svg("rect", { x: 3240, y: 96, width: 50, height: 22, class: "ln-thin", fill: "#3a3f5e" }, st);
    svg("rect", { x: 3414, y: 96, width: 50, height: 22, class: "ln-thin", fill: "#3a3f5e" }, st);
    houses(g("h4"), 3500, "ГЫДА · ТОЛЬКА", "РАТТА · ЩУЧЬЕ", true);

    /* путь сигнала: оптика → радио → спутник */
    R.segs = [
      { cls: "fiber", d: "M425 600 L425 700 L880 700 L880 600 L880 700 L1380 700 L1380 600 L1380 700 L1800 700 L1800 200" },
      { cls: "radio", d: "M1800 200 Q2060 150 2320 260 Q2650 300 2980 330" },
      { cls: "fiber", d: "M2980 330 L2980 700 L3080 700 L3080 470" },
      { cls: "sat-beam", d: "M3080 470 L3352 122 L3880 470" }
    ];
    var defs = svg("defs", {}, s);
    R.segs.forEach(function (sg, i) {
      if (sg.cls === "fiber") svg("path", { d: sg.d, class: "fiber-bg" }, s);
      if (sg.cls !== "fiber") { var mk = svg("mask", { id: "rm" + i, maskUnits: "userSpaceOnUse", x: 0, y: 0, width: 4000, height: 900 }, defs); sg.m = svg("path", { d: sg.d, fill: "none", stroke: "#fff", "stroke-width": 14, "stroke-linecap": "round" }, mk); }
      sg.el = svg("path", { d: sg.d, class: sg.cls, mask: sg.m ? "url(#rm" + i + ")" : "" }, s);
      sg.draw = sg.m || sg.el; sg.len = sg.draw.getTotalLength();
    });
    R.full = svg("path", { d: R.segs.map(function (x) { return x.d; }).join(" ").replace(/ M/g, " L"), fill: "none" }, s);
    R.total = R.full.getTotalLength(); var acc = 0; R.segs.forEach(function (sg) { sg.a = acc; acc += sg.len; });
    R.halo = svg("circle", { r: 26, class: "pulse-halo" }, s); R.dot = svg("circle", { r: 9, class: "pulse" }, s);
    R.xs = [425, 1130, 2320, 3380]; /* центры этапов для камеры и вкладок */
  }
  function mast(p, x, base, h) {
    var top = base - h;
    svg("path", { d: "M" + (x - 22) + " " + base + " L" + x + " " + top + " L" + (x + 22) + " " + base, class: "ln" }, p);
    for (var y = base - 40; y > top + 20; y -= 40) { var k = (base - y) / h, w = 22 * (1 - k); svg("path", { d: "M" + (x - w) + " " + y + " L" + (x + w * .7) + " " + (y - 34), class: "ln-thin" }, p); }
    svg("circle", { cx: x, cy: top - 6, r: 7, class: "obs" }, p);
    svg("circle", { cx: x, cy: top + h * .45, r: 5, class: "obs" }, p);
  }
  function houses(p, x, t1, t2, small) {
    var hs = small ? [[-90, 50, 44], [-30, 60, 56], [40, 46, 40]] : [[-120, 70, 90], [-40, 80, 120], [50, 64, 80], [120, 56, 60]];
    hs.forEach(function (h) { var bx = x + h[0], by = 560 - h[2]; svg("path", { d: "M" + bx + " 560 V" + by + " L" + (bx + h[1] / 2) + " " + (by - 26) + " L" + (bx + h[1]) + " " + by + " V560", class: "bld" }, p); svg("rect", { x: bx + h[1] / 2 - 7, y: by + 14, width: 14, height: 16, class: "win", opacity: .7 }, p); });
    tag(p, x - 120, small ? 370 : 350, t1, t2);
  }
  function dish(p, x, base) { svg("path", { d: "M" + x + " " + base + " V" + (base - 70) + " M" + (x - 40) + " " + (base - 110) + " Q" + x + " " + (base - 40) + " " + (x + 44) + " " + (base - 120), class: "ln" }, p); }
  function tag(p, x, y, a, b) { var t = svg("text", { x: x, y: y, class: "tag" }, p); t.textContent = a; if (b) { var u = svg("text", { x: x, y: y + 34, class: b === b.toUpperCase() ? "tag" : "tag-s" }, p); u.textContent = b; } }

  function routeState(L, live) { /* L — сколько пути прошёл сигнал */
    R.segs.forEach(function (sg) { var f = Math.max(0, Math.min(1, (L - sg.a) / sg.len)); sg.draw.style.strokeDasharray = sg.len + " " + sg.len; sg.draw.style.strokeDashoffset = (sg.len * (1 - f)).toFixed(1); });
    var pt = R.full.getPointAtLength(Math.min(L, R.total - .1));
    R.dot.setAttribute("cx", pt.x); R.dot.setAttribute("cy", pt.y); R.halo.setAttribute("cx", pt.x); R.halo.setAttribute("cy", pt.y);
    var vis = live ? 1 : 0; R.dot.style.opacity = vis; R.halo.style.opacity = vis * .35;
    return pt.x;
  }
  function chapterOf(x) { return x < 760 ? 0 : x < 1760 ? 1 : x < 3020 ? 2 : 3; }
  var curCh = -1;
  function setChapter(i) {
    if (i === curCh) return; curCh = i;
    $$(".route-tabs [role=tab]").forEach(function (t, k) { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
    $$(".rc").forEach(function (c, k) { c.classList.toggle("is-on", k === i); });
  }
  function routeLive() {
    var view = $(".route-view"), s = $(".route-svg"), sec = $("#route"), st = null, lockT = 0;
    function geom() { var sc = view.clientHeight / 900; s.style.width = (4000 * sc).toFixed(0) + "px"; return { sc: sc, w: 4000 * sc, vw: view.clientWidth }; }
    function camera(x) { var g = geom(), tx = Math.max(-(g.w - g.vw), Math.min(0, -(x * g.sc - g.vw * .45))); s.style.transform = "translate3d(" + tx.toFixed(1) + "px,0,0)"; }
    var mm = gsap.matchMedia();
    mm.add("(min-width:901px) and (prefers-reduced-motion:no-preference)", function () {
      geom(); view.scrollLeft = 0;
      st = ScrollTrigger.create({
        trigger: sec, start: "top top", end: "+=300%", pin: ".route-pin", scrub: .6, anticipatePin: 1,
        onUpdate: function (self) { var p = self.progress, L = Math.min(1, p / .9) * R.total, x = routeState(L, p < .995); camera(x); setChapter(chapterOf(x)); }
      });
      var x0 = routeState(0, true); camera(x0); setChapter(0);
      return function () { st.kill(); st = null; s.style.transform = ""; };
    });
    mm.add("(max-width:900px), (prefers-reduced-motion:reduce)", function () {
      routeState(R.total, false); s.style.transform = "";
      function onScroll() { if (Date.now() - lockT < 900) return; var g = geom(); setChapter(chapterOf((view.scrollLeft + g.vw * .45) / g.sc)); }
      view.addEventListener("scroll", onScroll, { passive: true }); onScroll();
      return function () { view.removeEventListener("scroll", onScroll); };
    });
    /* ручное управление: вкладки и стрелки */
    function go(i) {
      if (st) { var target = R.xs[i], lo = 0, hi = R.total; for (var k = 0; k < 24; k++) { var mid = (lo + hi) / 2; if (R.full.getPointAtLength(mid).x < target) lo = mid; else hi = mid; } var p = (lo / R.total) * .9; if (i === 0) p = 0; var y = st.start + (st.end - st.start) * p; if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: calm() ? "auto" : "smooth" }); }
      else { lockT = Date.now(); var g = geom(); view.scrollTo({ left: Math.max(0, R.xs[i] * g.sc - g.vw * .3), behavior: calm() ? "auto" : "smooth" }); setChapter(i); }
    }
    $$(".route-tabs [role=tab]").forEach(function (t, i) {
      t.addEventListener("click", function () { go(i); });
      t.addEventListener("keydown", function (e) { var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1; if (j < 0 || j > 3) return; e.preventDefault(); go(j); $$(".route-tabs [role=tab]")[j].focus(); });
    });
    view.addEventListener("keydown", function (e) { var j = e.key === "ArrowRight" ? curCh + 1 : e.key === "ArrowLeft" ? curCh - 1 : -1; if (j < 0 || j > 3) return; e.preventDefault(); go(j); });
  }

  /* ---------- вход первого экрана и тихая жизнь ---------- */
  function intro() {
    var cur = $(".curtain"); try { sessionStorage.setItem("ytc-seen", 1); } catch (e) {}
    heroMask();
    if (!window.gsap || mqReduce.matches) { if (cur) cur.classList.add("off"); return; }
    var first = cur && getComputedStyle(cur).display !== "none";
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (first) {
      tl.fromTo(".curtain-ping", { scale: 1, opacity: 1 }, { scale: 26, opacity: 0, duration: .6, ease: "power2.out" }, 0)
        .to(cur, { opacity: 0, duration: .35, onComplete: function () { cur.classList.add("off"); } }, .45);
    }
    var t0 = first ? .5 : 0;
    tl.from(".net", { opacity: 0, scale: 1.12, duration: 1.8, ease: "power2.out" }, t0)
      .from(".h1 .ln>span", { yPercent: 115, duration: 1, stagger: .09 }, t0 + .15)
      .fromTo(".h1", { letterSpacing: ".12em" }, { letterSpacing: "-.025em", duration: 1.6, ease: "power2.inOut" }, t0 + .15)
      .from(".hero-kicker,.hero-lead", { opacity: 0, y: 16, duration: .6, stagger: .1 }, t0 + .6)
      .from(".hbar", { opacity: 0, y: 24, duration: .7 }, t0 + .85)
      .from(".hero-hint", { opacity: 0, duration: .6 }, t0 + 1.4);
  }
  /* маска заголовка: сигнал от курсора «проявляет» буквы красным; без мыши — медленный проход */
  function heroMask() {
    var h = $(".h1"), hero = $(".hero"); if (!h) return;
    if (mqFine.matches && !mqReduce.matches) {
      var tx = 0, ty = 0, x = 0, y = 0, id = 0;
      function loop() { x += (tx - x) * .14; y += (ty - y) * .14; h.style.setProperty("--mx", x.toFixed(1) + "px"); h.style.setProperty("--my", y.toFixed(1) + "px"); id = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(loop) : 0; }
      hero.addEventListener("pointermove", function (e) { var r = h.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; h.classList.add("is-live"); if (!id) id = requestAnimationFrame(loop); });
      hero.addEventListener("pointerleave", function () { h.classList.remove("is-live"); });
    }
  }
  function scrolly() {
    if (!window.gsap || !window.ScrollTrigger) return;
    var mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", function () {
      gsap.to(".hero-c", { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.from(".svc-big b", { letterSpacing: ".18em", ease: "none", scrollTrigger: { trigger: ".svc", start: "top 80%", end: "top 20%", scrub: true } });
      gsap.from(".why-c b", { letterSpacing: ".16em", stagger: .1, ease: "none", scrollTrigger: { trigger: ".why-grid", start: "top 85%", end: "top 45%", scrub: true } });
    });
  }

  function start() {
    buttons(); cursor(); nav(); heroMap(); snow();
    if (window.gsap && window.ScrollTrigger) { gsap.registerPlugin(ScrollTrigger); rings(); routeBuild(); routeLive(); scrolly(); }
    else { routeBuild(); routeState(R.total, false); setChapter(0); }
    intro();
    var obsTl = window.gsap && gsap.to(".route-svg .obs", { opacity: .25, duration: .9, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: .3, repeat: -1, yoyo: true } });
    function still() { if (obsTl) obsTl.paused(calm()); }
    d.addEventListener("kit:still", still); mqReduce.addEventListener("change", still); still();
  }
  if (window.KIT && KIT.raf) start(); else d.addEventListener("kit:ready", start);
})();
