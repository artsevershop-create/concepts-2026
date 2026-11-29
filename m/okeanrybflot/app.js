/* Океанрыбфлот — поведение макета. Механика из 21st.dev перенесена в vanilla:
   sticky-media-scroll → «Путь улова» (медиа закреплено, шаги меняются по прокрутке);
   horizontal-product-timeline → летопись с горизонтальной лентой на scrub. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), R = mqR.matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  mqR.addEventListener("change", function () { location.reload(); });

  /* ---------- данные: страница «Продукция» сайта компании ---------- */
  var CAT = [
    ["Филе", [["Филе минтая без кожицы, без кости"], ["Филе минтая без кожицы, с костью", "литографированная коробочка 1 кг и 0,6 кг"], ["Филе минтая без кожицы, с костью, интерливд"], ["Филе минтая с кожицей, с костью"], ["Филе сельди «Бабочка»"]]],
    ["Неразделанная", [["Голец мороженый н/р"], ["Горбуша мороженая н/р"], ["Минтай мороженый н/р"], ["Сельдь мороженая н/р"]]],
    ["Разделанная", [["Лосось, горбуша, кета, нерка", "потрошённые с головой"], ["Минтай б/г"], ["Треска потрошённая б/г"]]],
    ["Кальмар", [["Кальмар тушка"], ["Кальмар щупальца мороженые"], ["Плавники кальмара мороженые"], ["Кальмар тушка б/к б/п мороженый", "интерливд или коробочка 1 кг и 0,6 кг"]]],
    ["Икра", [["Икра лососевая солёная бочковая"], ["Икра минтая ястычная мороженая"], ["Икра лососевая ястычная мороженая"], ["Икра сельди мороженая ястычная"]]],
    ["Консервы и фарш", [["Печень минтая натуральная", "алюминиевая банка 170 г"], ["Фарш минтая", "литографическая коробочка 1 кг и 0,6 кг"]]],
    ["Техпродукты", [["Мука рыбная кормовая"]]]
  ];
  /* «Работа в море»: оригиналы документов */
  var DOCS_ALL = ["Гражданский паспорт с регистрацией в России", "Трудовая книжка", "ИНН", "Страховое свидетельство пенсионного страхования", "Медицинская книжка установленного образца (синяя, с золотым крестом)", "Медицинские заключения и справки нарко- и психдиспансера по приказам № 29н, 714н, 342н", "Полис ОМС", "Заграничный паспорт", "Удостоверение личности моряка", "Мореходная книжка", "Фотографии 3×4 матовые, 6 шт."];
  var DOCS = {
    rank: DOCS_ALL.concat(["Квалификационное свидетельство капитана порта или учебное свидетельство", "Сертификат: начальная подготовка по безопасности (A-VI/1)", "Сертификат по охране (A-VI/6)", "Сертификат ИДА — изолирующие дыхательные аппараты", "Специалист по шлюпкам и плотам (для вахтенных и квалифицированных матросов)", "Техника безопасности — 4 программы, 40 часов"]),
    cmd: DOCS_ALL.concat(["Рабочий диплом, выданный капитаном порта", "Сертификат: начальная подготовка по вопросам безопасности и инструктажа", "Сертификат: борьба с пожаром по расширенной программе", "Специалист по спасательным шлюпкам и плотам"])
  };
  var PAY = { s: [180, 200], w: [190, 220] };

  /* ---------- кнопки: текст прокручивается ---------- */
  $$(".roll").forEach(function (r) { var h = r.innerHTML; r.innerHTML = "<i>" + h + "</i><i aria-hidden=\"true\">" + h + "</i>"; });

  /* ---------- вход: занавес-эмблема и hero ---------- */
  var seen = root.classList.contains("seen");
  try { sessionStorage.setItem("orf-seen", 1); } catch (e) {}
  if (G && !R && !seen) {
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".curtain .eye", { scale: .4, opacity: 0, duration: .7 })
      .to(".curtain .eye-p", { scale: .55, transformOrigin: "50% 50%", duration: .35, ease: "power2.inOut", yoyo: true, repeat: 1 }, ">-.1")
      .to(".curtain", { clipPath: "circle(0% at 50% 50%)", duration: 1, ease: "expo.inOut" }, ">-.05")
      .set(".curtain", { display: "none" })
      .fromTo(".hero-ship", { scale: 1.14 }, { scale: 1, duration: 2.6, ease: "power3.out" }, "<-.6")
      .to(".hero .h1 .ln>span", { y: 0, yPercent: 0, duration: 1.2, stagger: .12 }, "<.35")
      .fromTo(".hero .kicker", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .9 }, "<.1")
      .fromTo(".hero .lead", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1 }, "<.25")
      .fromTo(".hero .cta", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1 }, "<.15")
      .fromTo(".hero .trust", { opacity: 0 }, { opacity: 1, duration: 1.2 }, "<.2")
      .fromTo(".hero .trust li", { y: 16 }, { y: 0, duration: 1, stagger: .1 }, "<");
    G.set(".hero .h1 .ln>span", { yPercent: 105, y: 0 });
  } else { var c = $(".curtain"); if (c) c.style.display = "none"; }

  /* ---------- hero: судно на волне + блики на воде ---------- */
  if (G && !R) {
    var ship = $(".hero-ship");
    G.to(ship, { y: 9, rotation: .45, duration: 4.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    G.to(ship.firstElementChild, { x: -14, duration: 11, ease: "sine.inOut", yoyo: true, repeat: -1 });
    if (ST) G.to(".hero-ph", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }
  var cv = $(".hero-glint");
  if (cv && window.KIT && !R) {
    var cx = cv.getContext("2d"), pts = [], W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    var size = function () { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = []; var n = Math.round(W / 9); for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: H * (.56 + Math.pow(Math.random(), 1.6) * .44), p: Math.random() * 6.3, s: .6 + Math.random() * 1.6, v: .3 + Math.random() * .7 }); };
    size(); addEventListener("resize", size);
    KIT.raf(cv, function (t) {
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) { var q = pts[i], a = Math.max(0, Math.sin(t / 900 * q.v + q.p)); if (a < .55) continue;
        var x = (q.x + t * .006 * q.v) % W, k = (a - .55) / .45, w = q.s * (2 + 6 * k);
        cx.fillStyle = "rgba(255,226,180," + (k * .55).toFixed(3) + ")"; cx.fillRect(x - w / 2, q.y, w, Math.max(1, q.s * .7)); }
    }, 24);
  }

  /* ---------- телекс: бегущая строка, скорость от прокрутки ---------- */
  var mq = $("[data-marquee]");
  if (mq) { mq.innerHTML += mq.innerHTML;
    if (G && !R) { var mx = 0, boost = 0, half = function () { return mq.scrollWidth / 2; };
      if (ST) ST.create({ onUpdate: function (s) { boost = Math.min(6, Math.abs(s.getVelocity()) / 300); } });
      G.ticker.add(function (t, dt) { if (KIT.still) return; mx -= (0.035 + boost * .1) * dt; boost *= .92; if (-mx > half()) mx += half(); mq.style.transform = "translate3d(" + mx.toFixed(1) + "px,0,0)"; }); } }

  /* ---------- прогресс и подсветка меню ---------- */
  var pr = $(".progress i");
  addEventListener("scroll", function () { var h = root.scrollHeight - innerHeight; pr.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")"; }, { passive: true });
  var nav = $("[data-menu]"), run = $(".runner");
  if (nav && run && FINE) {
    $$("a", nav).forEach(function (a) { a.addEventListener("pointerenter", function () { run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; run.style.opacity = 1; }); });
    nav.addEventListener("pointerleave", function () { run.style.opacity = 0; });
  }

  /* ---------- курсор-эмблема: зрачок смотрит по ходу движения ---------- */
  var cur = $(".cur");
  if (cur && FINE && !R) {
    var tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, pupil = $(".cur-ring b"), lab = $(".cur-t");
    addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() { requestAnimationFrame(loop); var dx = tx - x, dy = ty - y; x += dx * .2; y += dy * .2;
      cur.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      var m = Math.min(1, Math.hypot(dx, dy) / 60), ang = Math.atan2(dy, dx);
      pupil.style.setProperty("--px", (Math.cos(ang) * 7 * m).toFixed(1) + "px"); pupil.style.setProperty("--py", (Math.sin(ang) * 7 * m).toFixed(1) + "px"); })();
    d.addEventListener("pointerover", function (e) { var t = e.target.closest("[data-cur],[data-cur-ph]"); cur.classList.toggle("is-on", !!t); lab.textContent = t ? (t.dataset.cur || t.dataset.curPh) : ""; });
  }

  /* ---------- «Путь улова»: закреплённая сцена ---------- */
  var catchSec = $(".catch"), steps = $$(".step"), media = $$(".cm"), dots = $$(".route-dots i"), lbls = $$(".route-lbl li"), route = $(".route");
  function setStep(i, p) {
    steps.forEach(function (s, k) { s.classList.toggle("on", k === i); });
    media.forEach(function (m, k) { m.classList.toggle("on", k === i); });
    dots.forEach(function (m, k) { m.classList.toggle("on", k <= i); });
    lbls.forEach(function (m, k) { m.classList.toggle("on", k === i); });
    route.style.setProperty("--p", p);
  }
  if (G && ST && !R) {
    var last = -1;
    ST.create({ trigger: catchSec, pin: ".catch-pin", start: "top top", end: "+=" + (steps.length * 70) + "%", scrub: true,
      onUpdate: function (s) { var p = s.progress, i = Math.min(steps.length - 1, Math.floor(p * steps.length * .999)); route.style.setProperty("--p", p.toFixed(4)); if (i !== last) { last = i; setStep(i, p); } } });
    setStep(0, 0);
  } else { catchSec.classList.add("static"); setStep(0, 1); steps.forEach(function (s) { s.classList.add("on"); }); }

  /* ---------- каталог и запрос ---------- */
  var tabs = $("[data-tabs]"), list = $("[data-cat]"), blist = $("[data-blist]"), bcount = $("[data-bcount]"), picked = [];
  CAT.forEach(function (c, i) { var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", i === 0); b.innerHTML = c[0] + "<sup>" + c[1].length + "</sup>"; b.onclick = function () { showCat(i); }; tabs.appendChild(b); });
  function showCat(i) {
    $$("button", tabs).forEach(function (b, k) { b.setAttribute("aria-selected", k === i); });
    list.textContent = "";
    CAT[i][1].forEach(function (it, k) {
      var li = d.createElement("li"), b = d.createElement("button"), name = it[0];
      b.type = "button"; b.className = "cat-item"; b.setAttribute("aria-pressed", picked.indexOf(name) > -1);
      b.innerHTML = '<span class="tick" aria-hidden="true"></span><span>' + name + (it[1] ? "<small>" + it[1] + "</small>" : "") + "</span>";
      b.onclick = function () { var j = picked.indexOf(name); if (j > -1) picked.splice(j, 1); else picked.push(name); b.setAttribute("aria-pressed", j < 0); renderBasket(); };
      li.appendChild(b); list.appendChild(li);
      if (!R) { li.classList.add("enter"); li.style.transitionDelay = k * 50 + "ms"; requestAnimationFrame(function () { requestAnimationFrame(function () { li.classList.remove("enter"); }); }); }
    });
  }
  function renderBasket() {
    blist.textContent = "";
    if (!picked.length) blist.innerHTML = '<li class="empty">Отметьте позиции слева</li>';
    picked.forEach(function (n) { var li = d.createElement("li"); li.textContent = n; blist.appendChild(li); });
    bcount.textContent = picked.length; bcount.classList.remove("bump"); void bcount.offsetWidth; if (!R) bcount.classList.add("bump");
  }
  showCat(0);
  var sel = $("[data-topic-sel]"), msg = $("[data-msg]");
  $("[data-to-form]").addEventListener("click", function () { sel.value = "Покупка продукции"; msg.value = picked.length ? "Прошу коммерческое предложение:\n— " + picked.join("\n— ") : ""; });
  $$("[data-topic]").forEach(function (a) { a.addEventListener("click", function () { sel.value = a.dataset.topic; }); });

  /* ---------- доход по сезонам ---------- */
  var payEl = $("[data-pay]"), bar = $("[data-paybar]"), cur2 = PAY.s.slice();
  function fmt(a) { return Math.round(a[0]) + " — " + Math.round(a[1]); }
  function setPay(k) {
    var to = PAY[k]; bar.style.setProperty("--a", (to[0] / 250 * 100) + "%"); bar.style.setProperty("--w", ((to[1] - to[0]) / 250 * 100) + "%");
    if (G && !R) G.to(cur2, { 0: to[0], 1: to[1], duration: .8, ease: "power3.out", onUpdate: function () { payEl.textContent = fmt(cur2); } });
    else { cur2 = to.slice(); payEl.textContent = fmt(to); }
  }
  $$("[data-season]").forEach(function (b) { b.onclick = function () { $$("[data-season]").forEach(function (x) { x.setAttribute("aria-checked", x === b); }); setPay(b.dataset.season); }; });
  setPay("s");

  /* ---------- чек-лист документов ---------- */
  var dl = $("[data-dlist]"), dc = $("[data-dcount]"), dt = $("[data-dtotal]"), done = {};
  function showDocs(k) {
    dl.textContent = ""; DOCS[k].forEach(function (t) {
      var li = d.createElement("li"), l = d.createElement("label"), i = d.createElement("input"), s = d.createElement("span");
      i.type = "checkbox"; i.checked = !!done[t]; i.onchange = function () { done[t] = i.checked; count(k); }; s.textContent = t; l.append(i, s); li.appendChild(l); dl.appendChild(li); });
    count(k);
  }
  function count(k) { dt.textContent = DOCS[k].length; dc.textContent = DOCS[k].filter(function (t) { return done[t]; }).length; }
  $$("[data-docs]").forEach(function (b) { b.onclick = function () { $$("[data-docs]").forEach(function (x) { x.setAttribute("aria-checked", x === b); }); showDocs(b.dataset.docs); }; });
  showDocs("rank");

  /* ---------- лента флота: перетаскивание и параллакс кадров ---------- */
  var reel = $("[data-reel]");
  if (reel) {
    var down = false, sx = 0, sl = 0, moved = false;
    reel.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = reel.scrollLeft; reel.classList.add("drag"); });
    addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; reel.scrollLeft = sl - dx; });
    addEventListener("pointerup", function () { down = false; reel.classList.remove("drag"); });
    if (!R) { var imgs = $$("img", reel), par = function () { var w = innerWidth; imgs.forEach(function (im) { var r = im.parentNode.getBoundingClientRect(), c = (r.left + r.width / 2 - w / 2) / w; im.style.transform = "scale(1.12) translateX(" + (-c * 6).toFixed(2) + "%)"; }); };
      reel.addEventListener("scroll", par, { passive: true }); addEventListener("resize", par); par();
      if (G && ST) G.fromTo(reel, { x: 120 }, { x: 0, ease: "none", scrollTrigger: { trigger: reel, start: "top bottom", end: "top 40%", scrub: true } }); }
  }

  /* ---------- летопись: горизонтальный проезд на ПК ---------- */
  var track = $("[data-hist]"), hl = $(".hist-list"), line = $(".hist-line i");
  if (G && ST && !R && matchMedia("(min-width: 821px)").matches) {
    var dist = function () { return Math.max(0, hl.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft) * 2); };
    G.timeline({ scrollTrigger: { trigger: ".hist", pin: ".hist-pin", start: "top top", end: function () { return "+=" + dist(); }, scrub: true, invalidateOnRefresh: true } })
      .fromTo(hl, { x: 0 }, { x: function () { return -dist(); }, ease: "none" }, 0)
      .fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: "none" }, 0);
    G.from($$("li", hl), { opacity: .25, stagger: .1, duration: .6, scrollTrigger: { trigger: ".hist", start: "top 60%", toggleActions: "play none none reverse" } });
  } else if (track) { track.style.setProperty("--tw", hl.scrollWidth + "px"); }
})();
