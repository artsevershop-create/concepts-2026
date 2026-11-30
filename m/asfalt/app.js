/* АО «Асфальт»: шторка, курсор, hero-укладка, сцена «дорога в разрезе», трасса Р-297, заявка-накладная, график истории */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {}, R = KIT.REDUCED, FINE = KIT.FINE, G = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var MOBILE = matchMedia("(max-width:900px)").matches;

  /* ---------- данные (все тексты и цифры — с сайта asfalt-amur.ru) ---------- */
  var STEPS = [
    { t: "Грунт и ПГС", lay: "Земляное полотно", unit: "Управление промстройматериалов · карьеры", img: "c-ground.webp",
      d: "Участки разрабатывают каменные и песчаные (грунтовые) карьеры. У компании лицензия на разведку и заготовку природных строительных материалов 50‑ПМ‑000020.", prod: "Продукция: Скальный грунт · ПГС" },
    { t: "Песок", lay: "Песчаный слой", unit: "Управление промстройматериалов", img: "c-sand.webp",
      d: "Природный песок с песчаных карьеров компании. Производственные узлы охватывают 50% территории Амурской области — материал не везут издалека.", prod: "Продукция: Песок" },
    { t: "Щебень", lay: "Основание", unit: "4 дробильно‑сортировочных комплекса", img: "c-crush.webp",
      d: "Комплексы снабжают производственные узлы предприятия качественным щебнем. Участок у км 1682 трассы Р‑297 разрабатывает Северо‑Долдыканское месторождение строительного камня.", prod: "Продукция: Щебень · Отсев" },
    { t: "Битум и эмульсии", lay: "Подгрунтовка", unit: "Управление битумных технологий", img: "c-emul.webp",
      d: "Модифицированный битум и битумные эмульсии. ЭБДК‑50 (ЭБК‑1) — поверхностная обработка, ямочный ремонт, подгрунтовка. Эмульсии соответствуют ГОСТ 55420‑2013 и проверяются лабораторией.", prod: "Продукция: Битум · Битумные эмульсии" },
    { t: "Асфальтобетон", lay: "Покрытие", unit: "5 заводов «Nikko»", img: "c-abz.webp",
      d: "Пять асфальтобетонных заводов японского производителя «Nikko» — суммарно 5 000 тонн смеси в смену. Минеральный порошок МП‑1 — со своей линии 5 т/ч.", prod: "Продукция: Асфальтобетон · Минеральный порошок" },
    { t: "Укладка и контроль", lay: "Готовая дорога", unit: "«Асфальт‑сервис» · Центральная лаборатория", img: "c-roller.webp",
      d: "Высокопроизводительные асфальтоукладчики, датчики степени уплотнения на катках, ультразвуковая 3D‑система нивелирования для автогрейдера. Лаборатория ведёт контроль на всех этапах производственного цикла.", prod: "На содержании: 893 км автодорог и 5 000 пог. м мостов" }
  ];
  /* середина слоя по высоте и его левый край в координатах схемы */
  var LAY = [[349, 80], [302, 134], [269, 157], [248, 170], [230, 180], [214, 198]];

  var POSTS = [
    { km: 1370, h: "Шимановск", p: "Участок по приготовлению дорожно‑строительных материалов. Путепровод на 1370 км — объект «Асфальт‑сервиса»." },
    { km: 1414, h: "Углегорск · «Восточный»", p: "БСУ «Углегорск» с октября 2014 года: товарный бетон и бетоны специального назначения для космодрома.", dn: 1 },
    { km: 1454, h: "Красноярово", p: "Управление битумных технологий и участок на ФАД «Амур», Свободненский район." },
    { km: 1680, h: "Новобурейский", p: "Участок по приготовлению дорожно‑строительных материалов.", dn: 1 },
    { km: 1682, h: "Северо‑Долдыканское", p: "Каменный карьер, Бурейский район: камень и щебень различных фракций на дробильно‑сортировочных установках." },
    { km: 1805, h: "ФАД «Амур», 1800–1811 км", p: "Участок федеральной автодороги — объект управления «Асфальт‑сервис».", dn: 1 }
  ];
  var K0 = 1350, K1 = 1830, TW = 2400;
  var kx = function (km) { return 20 + (km - K0) / (K1 - K0) * (TW - 60); };

  var STAFF = [[1990, 32], [2002, 841], [2008, 1084], [2018, 1954], [2019, 1817], [2020, 1630], [2021, 1707], [2022, 1657], [2023, 1400]];
  var TL = [
    [1990, "19 сентября зарегистрирован кооператив «Асфальт» — по инициативе Александра Васильевича Дрынчина и его единомышленников."],
    [1991, "Из списанных запасных частей и металлолома построен первый собственный асфальтобетонный завод в с. Константиноградовка."],
    [1992, "Зарегистрировано АОЗТ «Производственно‑акционерное предприятие «Асфальт»."],
    [1994, "11 февраля создано Управление механизации."],
    [1996, "Создано Управление промышленных и строительных материалов; предприятие перерегистрировано в ЗАО «Асфальт»."],
    [1998, "2 декабря создано автопредприятие."],
    [2009, "Создано Управление мостовых работ."],
    [2013, "Создана Центральная испытательная лаборатория."],
    [2014, "В октябре начал работу участок БСУ «Углегорск» на строительстве космодрома «Восточный»."],
    [2018, "Создано ООО «Индустрия» — резидент ТОР «Свободный»."],
    [2019, "Завершено строительство подъезда к мостовому переходу Благовещенск — Хэйхэ."],
    [2020, "19 сентября компании исполнилось 30 лет."],
    [2023, "Итог 2019–2023: 32 участка и более 179 км дорог по нацпроекту «Безопасные качественные дороги»."]
  ];

  /* ---------- шторка ---------- */
  var cur = $(".curtain"), seen = root.classList.contains("seen");
  function lift(cb) {
    if (!cur || seen || R || getComputedStyle(cur).display === "none") return cb();
    setTimeout(function () { cur.classList.add("off"); try { sessionStorage.setItem("as-seen", 1); } catch (e) {} setTimeout(cb, 250); }, 850);
  }

  /* ---------- прогресс ---------- */
  var bar = $(".progress i");
  function prog() { var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")"; }
  addEventListener("scroll", prog, { passive: true }); prog();

  /* ---------- курсор ---------- */
  if (FINE && !R) {
    var c = $(".cur"), dot = $(".cur-dot"), ring = $(".cur-ring"), lab = $(".cur-ring b"), mx = -99, my = -99, rx = -99, ry = -99, moving = 0;
    addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; c.classList.remove("is-hide"); if (!moving) { moving = 1; requestAnimationFrame(loop); } }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
    function loop() { rx += (mx - rx) * .2; ry += (my - ry) * .2; dot.style.transform = "translate(" + mx + "px," + my + "px)"; ring.style.transform = "translate(" + rx + "px," + ry + "px)"; if (Math.abs(mx - rx) + Math.abs(my - ry) > .2) requestAnimationFrame(loop); else moving = 0; }
    d.addEventListener("pointerover", function (e) { var t = e.target.closest("[data-cur]"); if (t) { lab.textContent = t.dataset.cur; c.classList.add("is-on"); } });
    d.addEventListener("pointerout", function (e) { var t = e.target.closest("[data-cur]"); if (t && !t.contains(e.relatedTarget)) c.classList.remove("is-on"); });
  }

  /* ---------- бегущая строка ускоряется от скорости прокрутки ---------- */
  var mq = $(".marq-in"), anim = mq && mq.getAnimations ? mq.getAnimations()[0] : null;
  if (anim && !R) {
    var lastY = scrollY, rate = 1;
    addEventListener("scroll", function () { var v = Math.abs(scrollY - lastY); lastY = scrollY; rate = Math.min(6, Math.max(rate, 1 + v / 18)); }, { passive: true });
    (function decay() { rate += (1 - rate) * .06; if (!KIT.still) anim.playbackRate = rate; requestAnimationFrame(decay); })();
  }

  /* ---------- hero: укладка полосы асфальта ---------- */
  function hero() {
    var num = $("[data-hc]");
    if (!G || R) return;
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero-media img", { scale: 1.16, duration: 2.6, ease: "power2.out" }, 0)
      .from(".hero-h .ln>span", { yPercent: 112, duration: 1.15, stagger: .12 }, .15)
      .from(".hero [data-h]", { y: 26, autoAlpha: 0, duration: .9, stagger: .09 }, .55)
      .fromTo(".road-lay", { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: "power2.inOut" }, .5)
      .fromTo(".road-svg", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.8, ease: "power2.inOut" }, .5)
      .fromTo(".road-heat", { opacity: 0 }, { opacity: 1, duration: .3, ease: "none" }, .5)
      .to(".road-heat", { opacity: 0, duration: 1.2, ease: "power1.out" }, 2.2);
    if (num) { var o = { v: 0 }; tl.to(o, { v: +num.dataset.hc, duration: 2, ease: "power3.out", onUpdate: function () { num.textContent = Math.round(o.v); } }, 1); }
    G.to(".hero-media img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.to(".hero-in", { y: -60, autoAlpha: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "30% top", end: "bottom top", scrub: true } });
  }

  /* ---------- сцена «дорога в разрезе» ---------- */
  function cycle() {
    var sec = $("#cycle"); if (!sec) return;
    var svg = $("svg", sec), tabs = $(".steps", sec), card = $(".step-card", sec), img = $("img", card), NS = "http://www.w3.org/2000/svg";
    var mk = function (tag, a) { var e = d.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); return e; };
    /* выноска активного слоя */
    var lbl = mk("g", { "class": "lbl" }), ln = mk("polyline", { points: "", fill: "none", stroke: "rgba(255,255,255,.45)" });
    var tn = mk("text", { x: 40, y: 172, "class": "lbl-n" }), tt = mk("text", { x: 40, y: 200 });
    lbl.append(ln, tn, tt); $(".labels", svg).appendChild(lbl);
    /* флажки контроля лаборатории на каждом слое */
    var pins = $(".pins", svg);
    LAY.slice(0, 5).forEach(function (l, i) { var g = mk("g", { "class": "pin", transform: "translate(" + (700 + i * 26) + "," + l[0] + ")" }); g.append(mk("circle", { r: 9 }), mk("path", { d: "M-4 0l3 3 5-6" })); pins.appendChild(g); });
    var btns = STEPS.map(function (s, i) {
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.id = "st" + i; b.setAttribute("aria-controls", "stp");
      b.innerHTML = "<b>0" + (i + 1) + "</b>" + s.t; tabs.appendChild(b); return b;
    });
    card.id = "stp";
    var lays = $$(".lay", svg), act = -1;
    function show(i) {
      if (i === act) return; act = i; var s = STEPS[i];
      btns.forEach(function (b, j) { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; });
      lays.forEach(function (l, j) { l.classList.toggle("on", j === i); });
      if (tabs.scrollWidth > tabs.clientWidth + 2) tabs.scrollTo({ left: btns[i].offsetLeft - tabs.offsetLeft - 18, behavior: R ? "auto" : "smooth" });
      $(".sc-unit", card).textContent = s.unit; $("h3", card).textContent = s.t; $(".sc-d", card).textContent = s.d; $(".sc-prod", card).textContent = s.prod;
      img.style.opacity = 0; var src = "img/" + s.img; setTimeout(function () { img.src = src; img.alt = s.unit; }, R ? 0 : 160); img.onload = function () { img.style.opacity = 1; };
      var l = LAY[i]; tn.textContent = "0" + (i + 1) + " · " + s.lay.toUpperCase(); tt.textContent = s.t;
      ln.setAttribute("points", "40,214 40," + (l[0] - 20) + " " + (l[1] + 30) + "," + l[0]);
      if (G && !R) G.fromTo(lbl, { opacity: 0 }, { opacity: 1, duration: .4 });
    }
    var tl = G && G.timeline({ paused: true, defaults: { ease: "power2.out", duration: .8 } });
    if (tl) {
      [0, 1, 2].forEach(function (i) { tl.from(lays[i], { y: -70, opacity: 0 }, i); });
      tl.from(lays[3], { scaleX: 0, transformOrigin: "0% 50%", duration: .9, ease: "none" }, 3)
        .fromTo(".asph-clip", { attr: { width: 160 } }, { attr: { width: 860 }, duration: 1, ease: "none" }, 4)
        .fromTo(".paver", { x: 170, opacity: 0 }, { x: 870, opacity: 1, duration: 1, ease: "none" }, 4)
        .to(".paver", { opacity: 0, duration: .15 }, 4.9)
        .fromTo(".roller", { x: 880, opacity: 0 }, { x: 230, opacity: 1, duration: .9, ease: "none" }, 5)
        .to(".roller", { opacity: 0, duration: .1 }, 5.9)
        .fromTo(".mk-edge", { attr: { "stroke-dasharray": "0 700" } }, { attr: { "stroke-dasharray": "700 0" }, duration: .9, ease: "none" }, 5)
        .from(".mk-axis", { opacity: 0, duration: .5 }, 5.3)
        .from(".pin", { scale: 0, transformOrigin: "50% 50%", stagger: .08, duration: .35, ease: "back.out(2)" }, 5.4);
    }
    show(0);
    if (!G || !ST || R) {
      if (tl) tl.progress(1); sec.classList.add("static");
      $$(".paver,.roller", svg).forEach(function (e) { e.style.display = "none"; }); $(".asph-clip").setAttribute("width", 1000);
      btns.forEach(function (b, i) { b.onclick = function () { show(i); }; });
      return;
    }
    var N = STEPS.length;
    var st = ST.create({ trigger: sec, pin: ".cycle-pin", start: "top top", end: "+=" + (N * (MOBILE ? 60 : 75)) + "%", scrub: .6, animation: tl,
      onUpdate: function (self) { show(Math.min(N - 1, Math.floor(self.progress * N * .999))); } });
    btns.forEach(function (b, i) { b.onclick = function () { var y = st.start + (st.end - st.start) * (i + .92) / N; if (KIT.lenis) KIT.lenis.scrollTo(y); else scrollTo({ top: y, behavior: "smooth" }); }; });
    tabs.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!k) return; var n = (act + k + N) % N; btns[n].focus(); btns[n].click(); });
  }

  /* ---------- трасса Р-297 ---------- */
  function route() {
    var sec = $("#route"); if (!sec) return;
    var track = $(".route-track", sec), ol = $(".posts", sec), ticks = $(".route-ticks", sec), kmEl = $(".route-km b", sec), truck = $(".truck", sec);
    POSTS.forEach(function (p) { var li = d.createElement("li"); if (p.dn) li.className = "down"; li.style.left = kx(p.km) + "px"; li.innerHTML = '<span class="pk num">км ' + (p.km === 1805 ? "1800–1811" : p.km) + "</span><h3>" + p.h + "</h3><p>" + p.p + "</p>"; ol.appendChild(li); });
    for (var k = 1360; k <= 1820; k += 10) { var i = d.createElement("i"); i.style.left = kx(k) + "px"; if (k % 50 === 0) { i.className = "big"; i.dataset.k = k; } ticks.appendChild(i); }
    var lis = $$("li", ol);
    if (!G || !ST || R || MOBILE) { sec.classList.add("v"); return; }
    sec.classList.add("h");
    var shift = function () { return Math.max(0, TW + 160 - innerWidth); };
    var o = { p: 0 };
    G.to(o, { p: 1, ease: "none", scrollTrigger: { trigger: sec, pin: ".route-pin", start: "top top", end: function () { return "+=" + shift() * 1.1; }, scrub: .6, invalidateOnRefresh: true },
      onUpdate: function () {
        var tx = 20 + o.p * (TW - 60), s = Math.min(shift(), Math.max(0, tx - innerWidth * .42)), km = K0 + (tx - 20) / (TW - 60) * (K1 - K0);
        track.style.transform = "translateX(" + (-s) + "px)"; truck.style.left = tx + "px"; kmEl.textContent = Math.round(km);
        lis.forEach(function (li, j) { li.classList.toggle("on", Math.abs(POSTS[j].km - km) < 70 || km > POSTS[j].km); });
      } });
  }

  /* ---------- заявка-накладная ---------- */
  function order() {
    var f = $(".order-form"); if (!f) return;
    var chips = $(".chips", f), list = $(".tk-list"), vol = $(".tk-vol"), addr = $(".tk-addr"), note = $(".tk-note"), no = $(".tk-no");
    var mats = $$(".mats [data-mat]");
    mats.forEach(function (li) {
      var n = li.dataset.mat, l = d.createElement("label"); l.innerHTML = '<input type="checkbox" name="Материал" value="' + n + '"><span>' + n + "</span>"; chips.appendChild(l);
      $(".pick", li).addEventListener("click", function () { var cb = $('input[value="' + n + '"]', chips); cb.checked = !cb.checked; upd(); if (cb.checked) pulse(li); });
    });
    function pulse(li) { if (G && !R) G.fromTo(li, { scale: .97 }, { scale: 1, duration: .5, ease: "back.out(3)" }); }
    function upd() {
      var on = $$("input:checked", chips).map(function (c) { return c.value; });
      mats.forEach(function (li) { var v = on.indexOf(li.dataset.mat) > -1; li.classList.toggle("on", v); $(".pick", li).innerHTML = v ? "✓ в&nbsp;заявке" : "+ в&nbsp;заявку"; });
      var have = $$("li:not(.tk-empty)", list).map(function (x) { return x.textContent; });
      if (!on.length) list.innerHTML = '<li class="tk-empty">Отметьте материалы — они появятся здесь</li>';
      else { if (!have.length) list.textContent = ""; $$("li", list).forEach(function (x) { if (on.indexOf(x.textContent) < 0) x.remove(); }); on.forEach(function (v) { if (have.indexOf(v) < 0) { var li = d.createElement("li"); li.textContent = v; list.appendChild(li); } }); }
      no.textContent = on.length ? on.length + " поз." : "№ —";
      var v = f.elements["Объём"].value.trim(); vol.textContent = v ? v + " " + f.elements["Единица"].value : "—";
      addr.textContent = f.elements["Адрес объекта"].value.trim() || "—";
      var n = [];
      if (on.indexOf("Асфальтобетон") > -1) n.push("Участок в с. Верхнеблаговещенское обеспечивает объекты на юге Амурской области в радиусе 100 км; при специальных мероприятиях по сохранению температуры смеси — до 250 км.");
      if (on.indexOf("Товарный бетон") > -1) n.push("Доставка товарного бетона по Благовещенску с участка с. Верх‑Благовещенское — бесплатно.");
      note.hidden = !n.length; note.textContent = n.join(" ");
    }
    f.addEventListener("input", upd); f.addEventListener("change", upd); upd();
  }

  /* ---------- история ---------- */
  function history() {
    var bars = $(".bars"); if (!bars) return; var max = 2000;
    STAFF.forEach(function (s, i) { var b = d.createElement("div"); b.className = "bar" + (s[1] === 1954 ? " top" : ""); b.setAttribute("role", "listitem"); b.style.setProperty("--h", (s[1] / max * 100) + "%"); b.style.setProperty("--i", i);
      b.innerHTML = '<i></i><b class="num">' + s[1].toLocaleString("ru-RU") + '</b><span class="num">' + s[0] + "</span>"; b.setAttribute("aria-label", s[0] + ": " + s[1] + " сотрудников"); bars.appendChild(b); });
    var ol = $(".tl-in"); TL.forEach(function (t) { var li = d.createElement("li"); li.innerHTML = '<b class="num">' + t[0] + "</b><p>" + t[1] + "</p>"; ol.appendChild(li); });
    var tl = $(".tl"), down = 0, sx = 0, sl = 0;
    tl.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = 1; sx = e.clientX; sl = tl.scrollLeft; tl.classList.add("drag"); });
    addEventListener("pointermove", function (e) { if (down) tl.scrollLeft = sl - (e.clientX - sx); });
    addEventListener("pointerup", function () { down = 0; tl.classList.remove("drag"); });
  }

  /* ---------- запуск ---------- */
  function start() {
    order(); history(); cycle(); route();
    lift(hero);
    if (ST) { ST.refresh(); addEventListener("load", function () { ST.refresh(); }); }
  }
  if (window.KIT) start(); else d.addEventListener("kit:ready", start);
})();
