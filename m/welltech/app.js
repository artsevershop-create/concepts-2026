/* Вэлл Технолоджи: деталь-маршрут (hero + scrub-сцена), курсор-пластина, вкладки, дропзона чертежа, искры */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)");
  var still = function () { return mqR.matches || (window.KIT && KIT.still); };
  var SRC = "https://welltechnology.com/activities/metallworking/";

  /* Девять операций: тексты и цифры — со страниц раздела «Прецизионная металлообработка» */
  var OPS = [
    { n: "Токарные услуги", hx: 830, hy: 50, d: "Ремонт и изготовление продукции по ГОСТ, API и индивидуальным чертежам заказчика: стальные и немагнитные стали, в том числе Inconel 718 и Incoloy 925.",
      s: [["Станочный парк", "более 10 установок"], ["Трубонарезной с ЧПУ", "QK-1322"], ["Многоцелевой центр с ЧПУ", "UT-400LХ3M"], ["Токарный центр с ЧПУ", "CX10/2000"]] },
    { n: "Лазерная наплавка", hx: 230, hy: 46, d: "Наплавление слоя материала на поверхность лазерным лучом. Робот YASKAWA GP50 работает в защитной кабине первого класса безопасности.",
      s: [["Диаметр заготовки", "50–250 мм"], ["Длина", "до 6000 мм"], ["Вес", "до 3 т"], ["Порошки", "Ni, Co, Ti, Al, карбид вольфрама"]] },
    { n: "Дробеструйная обработка", hx: 1085, hy: 72, d: "Shot peening снимает остаточное напряжение и дефекты механической обработки: деталь лучше держит усталостные нагрузки. Снаружи, внутри и на резьбовых соединениях.",
      s: [["Скорость дроби", "80–120 м/с"], ["Длина детали", "300–6000 мм"], ["Масса", "≤ 3500 кг"], ["Наружный / внутренний Ø", "50–300 / 25–250 мм"]] },
    { n: "Хонингование", hx: 880, hy: 140, d: "Станок 2M2125×5000 для прецизионной обработки цилиндрических заготовок с глубокими отверстиями — из чёрной и немагнитной стали.",
      s: [["Диаметр отверстий", "Φ35–Φ190 мм"], ["Глубина", "5000 мм"], ["Шероховатость", "Ra 0,2–0,8 мкм"], ["Точность", "IT6–IT8"]] },
    { n: "Фрезерование", hx: 630, hy: 60, d: "5- и 6-осевые центры с ЧПУ: корпуса LWD/MWD, элементы РУС, стабилизаторы, расширители, турбины.",
      s: [["MCV4542-HV, стол", "4600×400 мм"], ["6-осевой центр, стол", "6000×800 мм"], ["Точность позиционирования", "0,006°"], ["Нагрузка на стол", "5000 кг"]] },
    { n: "Шлифование", hx: 340, hy: 50, d: "Станок M1450 с РМЦ 3000 шлифует наружные и внутренние поверхности цилиндров и конусов.",
      s: [["Наружный Ø", "25–500 мм"], ["Внутренний Ø", "30–200 мм"], ["Длина наружного шлифования", "3000 мм"], ["Вес заготовки", "до 1000 кг"]] },
    { n: "Высокоточное сверление", hx: 420, hy: 82, d: "Станок ZK2150E/2500 с ЧПУ: центральные, эксцентричные и индексные отверстия в корпусных деталях.",
      s: [["Диаметр сверления", "Ф4–Ф50 мм"], ["Глубина отверстия", "до 2500 мм"], ["Длина заготовки", "до 4500 мм"]] },
    { n: "Глубокое сверление", hx: 560, hy: 120, d: "Сверление и расточка внутренних отверстий методом BTA на станках TSK2120DC×10000 и ZK21160DB×6000.",
      s: [["Сверление", "Φ30–Φ100 мм"], ["Расточка", "Φ40–Φ200 мм"], ["Глубина", "до 10 000 мм"], ["Точность", "IT7–IT11"]] },
    { n: "Инспекция", hx: 80, hy: 198, d: "Сертифицированная лаборатория неразрушающего контроля: контроль качества на всех этапах производства. Персонал аттестован в сертифицированных учебных центрах.",
      s: [["Стандарты", "ГОСТ Р ИСО 9712-2015, DS-1, API RP 7G"], ["Также", "СДАНК, ГОСТ 15846-2002, ГОСТ 32415-2013"]] }
  ];
  var nb = function (t) { return t.replace(/ (\S{1,2}) /g, " $1 ").replace(/(\d) (мм|кг|т|м\/с|мкм|установок)/g, "$1 $2"); };

  /* ---------- перечень операций во вкладке и селект формы ---------- */
  var list = $("#opsList");
  OPS.forEach(function (o, i) {
    var li = d.createElement("li"); li.innerHTML = '<a href="#route" data-step="' + i + '" data-cur="На детали"><i>' + (i + 1) + '</i><b></b><small></small></a>';
    li.querySelector("b").textContent = o.n; li.querySelector("small").textContent = nb(o.s[0][0] + ": " + o.s[0][1]); list.appendChild(li);
  });
  var sel = $("#fOp");
  ["Металлообработка по чертежу (несколько операций)"].concat(OPS.map(function (o) { return o.n; }), ["Ловильные / фрезеровочные услуги", "Силовые вертлюги", "Плазменные труборезы RCT", "Аренда: буровое оборудование", "Аренда: бурильные / ловильные ясы", "Другое"]).forEach(function (t) { var o = d.createElement("option"); o.textContent = t; sel.appendChild(o); });
  d.addEventListener("click", function (e) { var a = e.target.closest("[data-pick]"); if (a) sel.value = a.dataset.pick; });

  /* ---------- деталь: hero-хотспоты, копия в сцену ---------- */
  var heroSvg = $("#heroPart .part"), hots = $("#heroPart .hots");
  OPS.forEach(function (o, i) {
    var b = d.createElement("a"); b.className = "hot"; b.href = "#route"; b.setAttribute("role", "listitem"); b.dataset.step = i; b.dataset.cur = o.n;
    b.style.setProperty("--x", (o.hx / 1200 * 100) + "%"); b.style.setProperty("--y", (o.hy / 240 * 100) + "%");
    b.innerHTML = "<span></span>"; b.firstChild.textContent = o.n; b.setAttribute("aria-label", o.n + " — открыть на маршруте"); hots.appendChild(b);
    b.addEventListener("pointerenter", function () { zone(heroSvg, i); }); b.addEventListener("focus", function () { zone(heroSvg, i); });
    b.addEventListener("pointerleave", function () { zone(heroSvg, -1); }); b.addEventListener("blur", function () { zone(heroSvg, -1); });
  });
  var rSvg = heroSvg.cloneNode(true); rSvg.setAttribute("aria-label", "Переводник в продольном разрезе: подсвечена зона текущей операции"); $$("defs,.glint", rSvg).forEach(function (n) { n.parentNode.removeChild(n); }); $("#routePart").appendChild(rSvg);
  /* трасса маршрута: резец переходит от зоны к зоне в порядке операций */
  var trail = d.createElementNS("http://www.w3.org/2000/svg", "path"); trail.setAttribute("class", "trail");
  trail.setAttribute("d", OPS.map(function (o, i) { return (i ? "L" : "M") + o.hx + " " + o.hy; }).join(""));
  rSvg.insertBefore(trail, $(".ins", rSvg));
  function zone(svg, i) { $$(".z", svg).forEach(function (g) { g.classList.toggle("on", +g.dataset.z === i); }); }

  /* ---------- сцена: шаги ---------- */
  var steps = $(".steps"), cur = -1, card = $(".card"), bar = $(".rbar i"), st = null;
  OPS.forEach(function (o, i) {
    var b = d.createElement("button"); b.type = "button"; b.setAttribute("aria-pressed", "false"); b.innerHTML = "<i>" + (i + 1) + "</i>"; b.appendChild(d.createTextNode(o.n)); b.dataset.cur = "Операция"; steps.appendChild(b);
    b.addEventListener("click", function () { go(i); });
  });
  var sBtns = $$("button", steps);
  steps.addEventListener("keydown", function (e) {
    var k = e.key, i = sBtns.indexOf(d.activeElement); if (i < 0) return;
    var n = k === "ArrowRight" ? i + 1 : k === "ArrowLeft" ? i - 1 : k === "Home" ? 0 : k === "End" ? OPS.length - 1 : null;
    if (n === null) return; e.preventDefault(); n = (n + OPS.length) % OPS.length; sBtns[n].focus(); go(n);
  });
  function setStep(i) {
    if (i === cur) return; var dir = i > cur ? 1 : -1; cur = i; var o = OPS[i];
    sBtns.forEach(function (b, j) { b.setAttribute("aria-pressed", j === i ? "true" : "false"); });
    $("#cN").textContent = i + 1; $("#rcN").textContent = i + 1; $("#cT").innerHTML = "<span></span>"; $("#cT span").textContent = o.n; $("#cD").textContent = nb(o.d);
    var dl = $("#cS"); dl.textContent = ""; o.s.forEach(function (r) { var a = d.createElement("dt"), b = d.createElement("dd"); a.textContent = r[0]; b.textContent = nb(r[1]); dl.append(a, b); });
    $("#cGo").dataset.pick = o.n; zone(rSvg, i); if (!st) bar.style.transform = "scaleX(" + ((i + 1) / OPS.length) + ")";
    /* лента этапов сама подкручивается к активному (только внутри себя, страницу не двигает) */
    if (steps.scrollHeight > steps.clientHeight + 2 || steps.scrollWidth > steps.clientWidth + 2) { var bt = sBtns[i]; steps.scrollTo({ top: bt.offsetTop - steps.clientHeight / 2 + bt.offsetHeight / 2, left: bt.offsetLeft - steps.clientWidth / 2 + bt.offsetWidth / 2, behavior: still() ? "auto" : "smooth" }); }
    if (!still() && window.gsap && cur >= 0) {
      /* смена этапа: название из маски по направлению, текст и характеристики станка выезжают */
      gsap.fromTo("#cT span", { yPercent: 105 * dir }, { yPercent: 0, duration: .55, ease: "expo.out", overwrite: true });
      gsap.fromTo(["#cD", "#cGo"], { y: 10 * dir, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .45, ease: "power3.out", stagger: .05, overwrite: true });
      gsap.fromTo($$("#cS dt,#cS dd"), { x: 26, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .5, ease: "power3.out", stagger: .035, overwrite: true });
      gsap.fromTo("#rcN", { yPercent: 60 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .4, ease: "power3.out", overwrite: true });
    } else if (!still()) { card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap"); }
    if (!st || still()) placeIns(rSvg, o);
    pan();
  }
  /* телефон: деталь вдвое крупнее, кадр едет к зоне текущей операции */
  function pan() { var box = $("#routePart"), w = box.clientWidth, W = rSvg.getBoundingClientRect().width; if (W <= w + 1) { box.style.removeProperty("--sx"); return; } var x = OPS[cur].hx / 1200 * W; box.style.setProperty("--sx", Math.max(w - W, Math.min(0, w / 2 - x)).toFixed(0) + "px"); }
  addEventListener("resize", function () { if (cur >= 0) pan(); });
  function placeIns(svg, o) { var g = $(".ins", svg); if (window.gsap) gsap.set(g, { x: o.hx, y: o.hy, rotation: 0, autoAlpha: 1 }); else g.setAttribute("transform", "translate(" + o.hx + " " + o.hy + ")"); }
  function go(i) {
    i = Math.max(0, Math.min(OPS.length - 1, i));
    /* в закреплённой сцене выбор = прокрутка к позиции этапа, этап включит сама прокрутка */
    if (st && st.end > st.start) { var y = stepY(i); if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: "smooth" }); return; }
    setStep(i);
  }
  function stepY(i) { return Math.round(st.start + i / (OPS.length - 1) * (st.end - st.start)); }
  $("#rPrev").addEventListener("click", function () { go(cur - 1); });
  $("#rNext").addEventListener("click", function () { go(cur + 1); });
  /* ссылки «на детали» из hero и вкладки: открыть нужный шаг */
  d.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-step]"); if (!a) return; e.preventDefault(); var i = +a.dataset.step;
    var sec = $("#route");
    if (st) go(i); else { setStep(i); if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(sec, { offset: 0 }); else sec.scrollIntoView({ behavior: still() ? "auto" : "smooth" }); }
  });
  setStep(0);

  /* ---------- вкладки (механика 21st Animated Tabs: бегунок, стрелки, высота) ---------- */
  $$("[data-tabs]").forEach(function (box) {
    var tabs = $$("[role=tab]", box), ink = $(".tab-ink", box), pans = $(".panels", box);
    function move(t) { ink.style.width = t.offsetWidth + "px"; ink.style.transform = "translate(" + t.offsetLeft + "px," + (t.offsetTop - 5) + "px)"; ink.style.height = t.offsetHeight + "px"; ink.style.top = "5px"; ink.style.bottom = "auto"; }
    function pick(t, focus) {
      var h0 = pans.offsetHeight;
      tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
      move(t); if (focus) t.focus();
      if (!still()) { var h1 = pans.offsetHeight; pans.style.height = h0 + "px"; pans.offsetHeight; pans.style.height = h1 + "px"; setTimeout(function () { pans.style.height = ""; }, 520); }
      if (window.ScrollTrigger) setTimeout(function () { ScrollTrigger.refresh(); }, 560);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t); });
      t.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
        if (n === null) return; e.preventDefault(); pick(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
    var sel0 = function () { move(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0]); };
    sel0(); addEventListener("resize", sel0); d.fonts && d.fonts.ready.then(sel0);
  });

  /* ---------- дропзона чертежа (механика 21st File Dropzone: состояния, проверка, объявления) ---------- */
  $$("[data-drop]").forEach(function (box) {
    var inp = $("input[type=file]", box), name = $("#fFileName"), ul = $(".drop-list", box), say = $("#dropSay"), files = [];
    var OK = /\.(pdf|dwg|dxf|step|stp|jpe?g|png)$/i, MAX = 20 * 1024 * 1024;
    var size = function (b) { return b > 1048576 ? (b / 1048576).toFixed(1).replace(".", ",") + " МБ" : Math.max(1, Math.round(b / 1024)) + " КБ"; };
    function render() {
      ul.textContent = ""; name.value = files.map(function (f) { return f.name; }).join(", ");
      files.forEach(function (f, i) {
        var li = d.createElement("li"), s = d.createElement("span"), m = d.createElement("small"), x = d.createElement("button");
        s.textContent = f.name; m.textContent = size(f.size); x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", "Убрать файл " + f.name);
        x.onclick = function () { files.splice(i, 1); render(); say.textContent = "Файл убран"; inp.focus(); }; li.append(s, m, x); ul.appendChild(li);
      });
    }
    function add(list) {
      var bad = [];
      [].forEach.call(list, function (f) { if (!OK.test(f.name) || f.size > MAX) bad.push(f.name); else if (files.length < 5) files.push(f); });
      render(); var old = $(".drop-err", box); if (old) old.remove();
      if (bad.length) { var p = d.createElement("p"); p.className = "drop-err"; p.textContent = "Не подходит формат или размер: " + bad.join(", "); box.appendChild(p); box.classList.remove("is-bad"); void box.offsetWidth; box.classList.add("is-bad"); }
      say.textContent = (files.length ? "Прикреплено файлов: " + files.length + ". " : "") + (bad.length ? "Отклонено: " + bad.length : "");
    }
    inp.addEventListener("change", function () { add(inp.files); inp.value = ""; });
    ["dragenter", "dragover"].forEach(function (ev) { box.addEventListener(ev, function (e) { e.preventDefault(); box.classList.add("is-over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { box.addEventListener(ev, function (e) { e.preventDefault(); if (ev === "dragleave" && box.contains(e.relatedTarget)) return; box.classList.remove("is-over"); }); });
    box.addEventListener("drop", function (e) { if (e.dataTransfer) add(e.dataTransfer.files); });
  });
  /* состояния кнопки демо-формы: проверка полей → «отправка» → итог (kit показывает .done) */
  $$("form[data-demo-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      if (!f.checkValidity()) { e.preventDefault(); e.stopImmediatePropagation(); var bad = $(":invalid", f); bad && bad.focus(); f.reportValidity(); }
    }, true);
  });

  /* ---------- курсор-пластина ---------- */
  var C = $(".cur"), dot = $(".cur-dot", C), ins = $(".cur-ins", C), lbl = $(".cur-lbl", C), cx = -99, cy = -99, ix = -99, iy = -99, cid = 0;
  function curOn() { return mqF.matches && !mqR.matches; }
  function curLoop() { ix += (cx - ix) * .2; iy += (cy - iy) * .2; ins.style.transform = "translate(" + ix.toFixed(1) + "px," + iy.toFixed(1) + "px) rotate(45deg) scaleY(.72)"; lbl.style.transform = "translate(" + ix.toFixed(1) + "px," + iy.toFixed(1) + "px)"; cid = Math.abs(cx - ix) + Math.abs(cy - iy) > .2 ? requestAnimationFrame(curLoop) : 0; }
  function curSync() { root.classList.toggle("has-cur", curOn()); if (!curOn()) root.classList.remove("cur-live"); }
  curSync(); mqF.addEventListener("change", curSync); mqR.addEventListener("change", curSync);
  addEventListener("pointermove", function (e) {
    if (!curOn() || e.pointerType !== "mouse") return; root.classList.add("cur-live"); cx = e.clientX; cy = e.clientY; dot.style.transform = "translate(" + cx + "px," + cy + "px)";
    var t = e.target.closest ? e.target.closest("[data-cur],[data-dro]") : null;
    if (t && t.hasAttribute("data-dro")) {
      var svg = $("svg", t), p = svg.createSVGPoint(); p.x = cx; p.y = cy; var q = p.matrixTransform(svg.getScreenCTM().inverse());
      C.className = "cur is-dro"; lbl.textContent = "X " + String(Math.round(q.x * 5)).padStart(4, "0") + "  Ø " + Math.abs(Math.round((q.y - 120) * 2 * 1.1)) + " мм";
    } else if (t) { C.className = "cur is-link"; lbl.textContent = t.dataset.cur; }
    else C.className = "cur";
    if (!cid) cid = requestAnimationFrame(curLoop);
  }, { passive: true });
  addEventListener("pointerdown", function () { C.classList.add("is-down"); }); addEventListener("pointerup", function () { C.classList.remove("is-down"); });
  d.addEventListener("mouseleave", function () { cx = cy = -99; });

  /* ---------- кнопки: заливка из точки входа ---------- */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", (e.clientX - r.left) + "px"); b.style.setProperty("--by", (e.clientY - r.top) + "px"); });
    b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", (e.clientX - r.left) + "px"); b.style.setProperty("--by", (e.clientY - r.top) + "px"); });
  });

  /* ---------- spotlight (механика 21st Spotlight Card: пружинящее пятно за курсором) ---------- */
  $$("[data-spot]").forEach(function (el) {
    var tx = 0, ty = 0, x = 0, y = 0, id = 0;
    function loop() { x += (tx - x) * .16; y += (ty - y) * .16; el.style.setProperty("--mx", x.toFixed(1) + "px"); el.style.setProperty("--my", y.toFixed(1) + "px"); id = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(loop) : 0; }
    el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (still()) { x = tx; y = ty; } if (!id) id = requestAnimationFrame(loop); });
  });

  /* ---------- прогресс, меню-бегунок ---------- */
  var prog = $(".progress i"), pt = false;
  function onScroll() { pt = false; var h = root.scrollHeight - innerHeight; prog.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; }
  addEventListener("scroll", function () { if (!pt) { pt = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  var nav = $(".hdr nav"), runner = $(".runner", nav), links = $$("a", nav), act = null;
  function run() { if (!act || innerWidth <= 900) { runner.style.opacity = 0; return; } runner.style.opacity = 1; runner.style.width = act.offsetWidth - 24 + "px"; runner.style.transform = "translateX(" + (act.offsetLeft + 12) + "px)"; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]; links.forEach(function (l) { l.classList.toggle("on", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); }); act = a || null; run(); });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["top", "services", "route", "downhole", "park", "about", "contacts"].forEach(function (id) { var s = d.getElementById(id); s && io.observe(s); });
  addEventListener("resize", run);

  /* лента партнёров — механика 21st Logo Marquee (id 23537): разгон/торможение по экспоненте,
     остановка наведением, касанием и фокусом, свёртка смещения по длине группы; + ускорение от прокрутки */
  var mqV = $(".mq"), mqT = $(".mq-in"); $$("span", mqT).forEach(function (s) { var c = s.cloneNode(true); c.setAttribute("aria-hidden", "true"); mqT.appendChild(c); });
  var mOff = 0, mRate = 0, mHeld = false, mNear = false, mLoop = 0, mBoost = 0, mLast = 0, mId = 0, lastY = scrollY;
  function mMeasure() { mLoop = mqT.scrollWidth / 2; }
  function mPaint() { mqT.style.transform = mqR.matches ? "" : "translate3d(" + mOff.toFixed(2) + "px,0,0)"; }
  function mTick(now) {
    var dt = mLast ? Math.min((now - mLast) / 1000, .05) : 0; mLast = now;
    var go = !mHeld && !still() ? 1 : 0;
    mRate += (go - mRate) * (1 - Math.exp(-dt / .19)); mBoost *= Math.exp(-dt / .5);
    if (mLoop > 0) { mOff -= 44 * (1 + mBoost) * mRate * dt; mOff = mOff % mLoop; if (mOff > 0) mOff -= mLoop; }
    mPaint();
    mId = mNear && !mqR.matches && (go || mRate > .002) ? requestAnimationFrame(mTick) : 0; if (!mId) mLast = 0;
  }
  function mWake() { if (!mId && mNear && !mqR.matches) mId = requestAnimationFrame(mTick); }
  mMeasure(); new ResizeObserver(mMeasure).observe(mqT);
  KIT_onView(mqV, function (v) { mNear = v; mWake(); });
  function hold(v) { mHeld = v; mWake(); }
  mqV.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") hold(true); });
  mqV.addEventListener("pointerdown", function () { hold(true); });
  mqV.addEventListener("pointerup", function (e) { if (e.pointerType === "touch") hold(false); });
  ["pointerleave", "pointercancel", "blur"].forEach(function (ev) { mqV.addEventListener(ev, function () { hold(false); }); });
  mqV.addEventListener("focus", function () { hold(true); }); addEventListener("blur", function () { hold(false); });
  mqR.addEventListener("change", function () { mPaint(); mWake(); }); d.addEventListener("kit:still", mWake);
  addEventListener("scroll", function () { var v = Math.abs(scrollY - lastY); lastY = scrollY; if (still()) return; mBoost = Math.min(4, mBoost + v * .015); mWake(); }, { passive: true });
  function KIT_onView(el, cb) { new IntersectionObserver(function (e) { cb(e[e.length - 1].isIntersecting); }, { rootMargin: "96px" }).observe(el); }

  /* подложка переезжает к строке под курсором или в фокусе — механика 21st Hover Effect (id 1071) */
  $$(".ops").forEach(function (ul) {
    var hl = d.createElement("span"); hl.className = "ops-hl"; hl.setAttribute("aria-hidden", "true"); ul.appendChild(hl); var t = 0;
    function to(li) {
      clearTimeout(t); hl.classList.remove("off");
      if (!hl.classList.contains("on")) hl.style.transition = "none";
      hl.style.width = li.offsetWidth + "px"; hl.style.height = li.offsetHeight + "px"; hl.style.transform = "translate(" + li.offsetLeft + "px," + li.offsetTop + "px)";
      hl.offsetWidth; hl.style.transition = ""; hl.classList.add("on");
    }
    function out() { hl.classList.add("off"); t = setTimeout(function () { hl.classList.remove("on"); }, 20); }
    ul.addEventListener("pointerover", function (e) { var li = e.target.closest("li"); if (li && ul.contains(li)) to(li); });
    ul.addEventListener("pointerleave", out);
    ul.addEventListener("focusin", function (e) { var li = e.target.closest("li"); if (li) to(li); });
    ul.addEventListener("focusout", function (e) { if (!ul.contains(e.relatedTarget)) out(); });
  });

  /* просмотр сертификатов — механика 21st Modal (id 23539): соседи inert, блок прокрутки с компенсацией
     полосы, фокус внутрь и обратно, Tab по кругу, Esc и клик по фону закрывают; стрелки листают */
  var lb = $(".lb"), lbP = $(".lb-panel", lb), lbImg = $(".lb-fig img", lb), lbCap = $(".lb-cap", lb), lbN = $(".lb-n", lb), docs = $$(".doc"), lbI = 0, lbPrev = null, lbInert = [], lbDown = false;
  var FOC = "a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,[tabindex]:not([tabindex='-1'])";
  function lbShow(i) {
    lbI = (i + docs.length) % docs.length; var b = docs[lbI], im = $("img", b);
    lbImg.src = b.dataset.full; lbImg.alt = im.alt; lbCap.textContent = im.alt; lbN.textContent = (lbI + 1) + " / " + docs.length;
    if (!still()) { lb.classList.remove("anim"); void lb.offsetWidth; lb.classList.add("anim"); }
  }
  function lbOpen(i) {
    lbPrev = d.activeElement; lbShow(i); lb.hidden = false;
    lbInert = [].filter.call(d.body.children, function (c) { return c !== lb && !c.hasAttribute("inert"); }); lbInert.forEach(function (c) { c.setAttribute("inert", ""); });
    var gap = innerWidth - root.clientWidth; d.body.style.overflow = "hidden"; if (gap > 0) d.body.style.paddingRight = gap + "px";
    if (window.KIT && KIT.lenis) KIT.lenis.stop();
    $(".lb-x", lb).focus({ preventScroll: true });
  }
  function lbClose() {
    lb.hidden = true; lbInert.forEach(function (c) { c.removeAttribute("inert"); }); lbInert = [];
    d.body.style.overflow = ""; d.body.style.paddingRight = ""; if (window.KIT && KIT.lenis) KIT.lenis.start();
    if (lbPrev && lbPrev.isConnected) lbPrev.focus({ preventScroll: true });
  }
  docs.forEach(function (b, i) { b.addEventListener("click", function () { lbOpen(i); }); });
  $(".lb-x", lb).addEventListener("click", lbClose);
  $(".lb-prev", lb).addEventListener("click", function () { lbShow(lbI - 1); });
  $(".lb-next", lb).addEventListener("click", function () { lbShow(lbI + 1); });
  lb.addEventListener("pointerdown", function (e) { lbDown = !lbP.contains(e.target); });
  lb.addEventListener("click", function (e) { if (lbDown && !lbP.contains(e.target)) lbClose(); lbDown = false; });
  d.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); lbClose(); return; }
    if (e.key === "ArrowRight") lbShow(lbI + 1); else if (e.key === "ArrowLeft") lbShow(lbI - 1);
    if (e.key !== "Tab") return;
    var it = $$(FOC, lbP).filter(function (x) { return x.getClientRects().length; }), f = it[0], l = it[it.length - 1];
    if (e.shiftKey && (d.activeElement === f || d.activeElement === lbP)) { e.preventDefault(); l.focus(); }
    else if (!e.shiftKey && d.activeElement === l) { e.preventDefault(); f.focus(); }
  });

  /* фоновое видео hero: грузится, только если файл положен (убрать data-wait у <video>), без reduced motion
     и экономии трафика; играет только на экране; ошибка загрузки — остаётся фото */
  var vid = $(".hero-vid");
  if (vid) {
    var vOn = false, vSeen = true, vOk = false;
    var save = navigator.connection && navigator.connection.saveData;
    function vSync() { if (!vOk) return; var play = vSeen && !still() && !d.hidden; if (play) { var pr = vid.play(); pr && pr.catch(function () {}); } else vid.pause(); vid.classList.toggle("on", !mqR.matches); }
    function vLoad() {
      if (vOn || vid.hasAttribute("data-wait") || mqR.matches || save) return; vOn = true;
      vid.addEventListener("error", function () { vid.remove(); }, { once: true });
      vid.addEventListener("loadeddata", function () { vOk = true; vSync(); }, { once: true });
      vid.src = vid.dataset.src; vid.preload = "auto"; vid.load();
    }
    new IntersectionObserver(function (e) { vSeen = e[e.length - 1].isIntersecting; vSync(); }).observe(vid.parentNode);
    mqR.addEventListener("change", function () { vLoad(); vSync(); }); d.addEventListener("visibilitychange", vSync); d.addEventListener("kit:still", vSync);
    if (d.readyState === "complete") vLoad(); else addEventListener("load", vLoad);
  }

  /* ---------- искры у резца в hero (canvas, ≤ 36 частиц, спит вне экрана) ---------- */
  var cv = $("#heroPart .sparks"), cx2 = cv.getContext("2d"), P = [], dpr = Math.min(2, devicePixelRatio || 1), hIns = $(".ins", heroSvg), emit = false;
  function fit() { var r = cv.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return; cv.width = r.width * dpr; cv.height = r.height * dpr; }
  fit(); addEventListener("resize", fit);
  function tipXY() { var b = hIns.getBoundingClientRect(), r = cv.getBoundingClientRect(); return [(b.left + b.width / 2 - r.left) * dpr, (b.top + b.height / 2 - r.top) * dpr]; }
  var mX = -1e4, mY = -1e4, spin = 0, ang = 0, insR0 = $(".ins-r", heroSvg), dro = { x: $(".dro-x"), op: $(".dro-op"), v: $(".dro-v") }, droLast = "";
  addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(), nx = (e.clientX - r.left) * dpr, ny = (e.clientY - r.top) * dpr; if (mX > -1e3) spin += Math.max(-30, Math.min(30, (nx - mX) * .05)); mX = nx; mY = ny; }, { passive: true });
  function readout() {
    if (!window.gsap) return; var x = gsap.getProperty(hIns, "x"), y = gsap.getProperty(hIns, "y"), bi = 0, bd = 1e9;
    OPS.forEach(function (o, i) { var dd = (o.hx - x) * (o.hx - x) + (o.hy - y) * (o.hy - y); if (dd < bd) { bd = dd; bi = i; } });
    var xs = "X " + String(Math.max(0, Math.round(x * 5))).padStart(4, "0"); if (xs + bi === droLast) return; droLast = xs + bi;
    dro.x.textContent = xs; if (dro.op.textContent !== OPS[bi].n) { dro.op.textContent = OPS[bi].n; dro.v.textContent = nb(OPS[bi].s[0][1]); }
  }
  function draw(t, dt) {
    if (!cv.width) return; cx2.clearRect(0, 0, cv.width, cv.height); if (!emit || still()) { P.length = 0; return; }
    var k = dt / 16.7, tip = tipXY(), dxm = mX - tip[0], dym = mY - tip[1], near = Math.hypot(dxm, dym) < 260 * dpr;
    /* резец вращается от движения мыши и тормозит с инерцией */
    spin *= Math.pow(.94, k); ang = (ang + (spin + .6) * k) % 360; insR0.setAttribute("transform", "rotate(" + ang.toFixed(1) + ")");
    readout();
    if (P.length < 36 && Math.random() < (near ? 1.3 : .55) * k) P.push({ x: tip[0], y: tip[1], vx: (Math.random() * 2.4 - .6) * dpr - (near ? dxm / 160 : 0), vy: (-Math.random() * 2.2 - .4) * dpr - (near ? dym / 200 : 0), l: 1 });
    for (var i = P.length - 1; i >= 0; i--) {
      var p = P[i], qx = p.x - mX, qy = p.y - mY, q2 = qx * qx + qy * qy;
      if (q2 < 14400 * dpr * dpr) { var f = 900 * dpr / Math.max(q2, 400); p.vx += qx * f * .01 * k; p.vy += qy * f * .01 * k; } /* искры уходят от курсора */
      p.x += p.vx * k; p.y += p.vy * k; p.vy += .09 * dpr * k; p.l -= .022 * k; if (p.l <= 0) { P.splice(i, 1); continue; }
      cx2.strokeStyle = "rgba(" + (230 + 25 * p.l | 0) + "," + (150 + 80 * p.l | 0) + ",70," + p.l.toFixed(2) + ")"; cx2.lineWidth = 1.2 * dpr;
      cx2.beginPath(); cx2.moveTo(p.x, p.y); cx2.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); cx2.stroke();
    }
  }
  function startSparks() { if (window.KIT && KIT.raf) KIT.raf(cv, draw, 30); }

  /* ---------- кинетическая лента операций: скорость и наклон от прокрутки ---------- */
  (function kinetic() {
    var rows = $$(".kin-row"); if (!rows.length) return;
    var R = rows.map(function (row, i) { var tr = $(".kin-in", row); $$("span", tr).forEach(function (sp) { var c2 = sp.cloneNode(true); c2.setAttribute("aria-hidden", "true"); tr.appendChild(c2); }); return { tr: tr, off: i ? -tr.scrollWidth / 4 : 0, dir: i ? 1 : -1, w: 0 }; });
    var vel = 0, sk = 0, ly = scrollY, on = false, id = 0, last = 0;
    function measure() { R.forEach(function (r) { r.w = r.tr.scrollWidth / 2; }); } measure(); addEventListener("resize", measure);
    function tick(now) {
      var dt = last ? Math.min((now - last) / 1000, .05) : 0; last = now;
      vel *= Math.exp(-dt / .35); sk += (Math.max(-9, Math.min(9, vel * .02)) - sk) * Math.min(1, dt * 8);
      R.forEach(function (r) { r.off += r.dir * (38 + Math.abs(vel) * .5) * dt; if (r.w) { r.off %= r.w; if (r.off > 0) r.off -= r.w; } r.tr.style.transform = "translate3d(" + r.off.toFixed(1) + "px,0,0) skewX(" + (-sk * r.dir).toFixed(2) + "deg)"; });
      id = on && !still() ? requestAnimationFrame(tick) : 0; if (!id) last = 0;
    }
    function wake() { if (!id && on && !still()) id = requestAnimationFrame(tick); }
    new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; wake(); }).observe($(".kin"));
    addEventListener("scroll", function () { vel += (scrollY - ly) * 2; ly = scrollY; wake(); }, { passive: true });
    mqR.addEventListener("change", function () { if (mqR.matches) R.forEach(function (r) { r.tr.style.transform = ""; }); wake(); }); d.addEventListener("kit:still", wake);
  })();

  /* ---------- 3D-наклон с бликом (механика 21st 3D parallax hover): мышь и перо; касание — без наклона ---------- */
  $$("[data-tilt]").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch" || mqR.matches) return; var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = "perspective(900px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg)";
      el.style.setProperty("--px", (x * 8).toFixed(1) + "px"); el.style.setProperty("--py", (y * 6).toFixed(1) + "px"); el.style.setProperty("--ga", (100 + x * 60).toFixed(0) + "deg"); el.classList.add("tilting");
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; el.style.removeProperty("--px"); el.style.removeProperty("--py"); el.classList.remove("tilting"); });
  });

  /* ---------- рельс разделов: подсветка текущего ---------- */
  (function rail() {
    var ra = $$(".rail a"); if (!ra.length) return;
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) ra.forEach(function (a) { var on = a.hash === "#" + e.target.id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }); }, { rootMargin: "-45% 0px -50% 0px" });
    ra.forEach(function (a) { var t = d.querySelector(a.hash); t && o.observe(t); });
  })();

  /* ---------- hero: 3D-наклон детали, блик по металлу ---------- */
  function heroLive(c) {
    var box = $("#heroPart"), gl = $(".glint", heroSvg);
    var sweep = gsap.fromTo(gl, { attr: { x: -260 } }, { attr: { x: 1200 }, duration: 6, ease: "power1.inOut", repeat: -1, repeatDelay: 4, delay: 3.6 });
    if (!c.fine) return;
    var rx = gsap.quickTo(box, "rotationX", { duration: .9, ease: "power3" }), ry = gsap.quickTo(box, "rotationY", { duration: .9, ease: "power3" });
    var hero = $(".hero");
    hero.addEventListener("pointermove", function (e) {
      var r = box.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
      ry((nx - .5) * 10); rx(-(Math.max(-1, Math.min(2, ny)) - .5) * 7);
      sweep.pause(); gsap.to(gl, { attr: { x: nx * 1200 - 130 }, duration: .8, ease: "power3", overwrite: true });
    });
    hero.addEventListener("pointerleave", function () { rx(0); ry(0); sweep.restart(true); });
  }

  /* ---------- дополнительные сцены (создаются внутри gsap.matchMedia — откатываются сами) ---------- */
  var mission = $(".mission");
  (function splitMission() { /* слова в маски, акцент <em> сохраняется */
    $$("span,em", mission).forEach(function (el) {
      var words = el.textContent.split(/\s+/).filter(Boolean); el.textContent = "";
      words.forEach(function (w, i) { var m = d.createElement("span"), b = d.createElement("b"); m.className = "mw"; b.textContent = w; m.appendChild(b); el.appendChild(m); if (i < words.length - 1) el.appendChild(d.createTextNode(" ")); });
    });
    mission.setAttribute("aria-label", mission.textContent.replace(/\s+/g, " ").trim());
  })();
  function extras(c) {
    /* миссия: слова выезжают из маски (механика 21st Text Reveal Mask) */
    gsap.from($$(".mw>b", mission), { yPercent: 110, duration: .8, ease: "expo.out", stagger: .045, scrollTrigger: { trigger: mission, start: "top 80%", once: true } });
    /* чертёж на фоне листов дорисовывается от прокрутки */
    $$(".bp").forEach(function (svg) { gsap.fromTo($$("circle,path", svg), { drawSVG: "0%" }, { drawSVG: "100%", ease: "none", stagger: .15, scrollTrigger: { trigger: svg.parentNode, start: "top 85%", end: "bottom 35%", scrub: 1 } }); });
    /* лист контактов раскрывается из скруглённой рамки */
    gsap.fromTo(".contacts", { clipPath: "inset(0% 3% 0% 3% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".contacts", start: "top bottom", end: "top 25%", scrub: true } });
    if (!c.wide) return null;
    /* станочный парк: пин + полосы-шторки и масштаб (механика 21st Scroll Gallery) */
    root.classList.add("pk-on");
    var sl = $$(".pk-s"), n = sl.length, N = 8, nb2 = $(".pk-n b"), cur2 = 0, lastClip = [];
    sl[0].classList.add("in");
    function clip(f) { var pts = ["0% 100%"]; for (var j = 0; j < N; j++) { var fj = Math.max(0, Math.min(1, (f - j * .045) / .685)), top = ((1 - fj) * 100).toFixed(2) + "%"; pts.push((j / N * 100).toFixed(2) + "% " + top, ((j + 1) / N * 100).toFixed(2) + "% " + top); } pts.push("100% 100%"); return "polygon(" + pts.join(",") + ")"; }
    function upd(pr) {
      var a = .08, z = .1, ip = Math.max(0, Math.min(n - 1, (pr - a) / (1 - a - z) * (n - 1)));
      sl.forEach(function (s2, i) {
        if (i > 0) { var f = Math.max(0, Math.min(1, ip - (i - 1))), cp = f >= 1 ? "none" : clip(f); if (lastClip[i] !== cp) { s2.style.clipPath = cp; lastClip[i] = cp; } }
        var diff = Math.max(0, Math.min(2, ip - i + 1)); s2.style.setProperty("--sc", (1.15 - .075 * diff).toFixed(3));
      });
      var idx = Math.min(n - 1, Math.floor(ip + .45));
      if (idx !== cur2) { var dir = idx > cur2 ? 1 : -1; cur2 = idx; sl.forEach(function (s2, i) { s2.classList.toggle("in", i === idx); });
        nb2.textContent = idx + 1; gsap.fromTo(nb2, { yPercent: 70 * dir, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .45, ease: "power3.out", overwrite: true }); }
    }
    ScrollTrigger.create({ trigger: ".park", pin: ".pk-pin", start: "top top", end: function () { return "+=" + innerHeight * .85 * (n - 1); }, scrub: true, invalidateOnRefresh: true, onUpdate: function (s2) { upd(s2.progress); } });
    upd(0);
    return function () { root.classList.remove("pk-on"); sl.forEach(function (s2) { s2.style.clipPath = ""; s2.style.removeProperty("--sc"); s2.classList.remove("in"); }); };
  }

  /* ---------- GSAP: вход hero, тихая жизнь, scrub-сцена, параллакс ---------- */
  function motion() {
    if (!window.gsap) { placeIns(heroSvg, OPS[0]); return; }
    gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);
    var cutH = $(".cut", heroSvg), cutR = $(".cut", rSvg), insR = $(".ins", rSvg);
    var mm = gsap.matchMedia();
    mm.add({ ok: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px) and (min-height: 600px)", fine: "(hover:hover) and (pointer:fine)" }, function (ctx) {
      var c = ctx.conditions;
      if (!c.ok) { /* reduced: собранная статичная версия */
        emit = false; gsap.set([cutH, cutR, trail], { drawSVG: "100%" }); placeIns(heroSvg, OPS[0]); placeIns(rSvg, OPS[cur]); return;
      }
      var seen = root.classList.contains("seen"), t0 = seen ? .1 : .85;
      try { sessionStorage.setItem("wt-seen", 1); } catch (e) {}
      /* вход ≤ 3,5 с: фото → строки заголовка из маски → лид → кнопки → деталь прорисовывается резцом */
      var split = SplitText.create(".h1", { type: "lines", mask: "lines" });
      var tl = gsap.timeline({ delay: t0, defaults: { ease: "power3.out" } });
      tl.from(".hero-ph img", { scale: 1.12, duration: 2.2, ease: "power2.out" }, 0)
        .from(".hero-ph", { clipPath: "inset(0 0 0 100%)", duration: 1.3, ease: "expo.inOut" }, 0)
        .from(".kicker", { y: 14, autoAlpha: 0, duration: .6 }, .15)
        .from(split.lines, { yPercent: 110, duration: 1, stagger: .09, ease: "power4.out" }, .25)
        .from(".lead", { y: 16, autoAlpha: 0, duration: .7 }, .7)
        .from(".hero-cta .btn", { y: 16, autoAlpha: 0, duration: .6, stagger: .08 }, .85)
        .from(".trust li", { x: -12, autoAlpha: 0, duration: .5, stagger: .07 }, 1.05)
        .from(".part-cap", { autoAlpha: 0, duration: .5 }, 1)
        .from($(".body", heroSvg), { drawSVG: "0%", duration: 1.4, ease: "power2.inOut" }, 1)
        .from($$(".inner,.thr,.axis", heroSvg), { drawSVG: "0%", duration: 1.2, stagger: .1, ease: "power2.inOut" }, 1.2)
        .fromTo(cutH, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.9, ease: "power1.inOut" }, 1.2)
        .fromTo(hIns, { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, 1.2)
        .to(hIns, { motionPath: { path: cutH, align: cutH, alignOrigin: [.5, .5] }, duration: 1.9, ease: "power1.inOut", onStart: function () { emit = true; } }, 1.2)
        .from($$(".hot", hots), { scale: 0, autoAlpha: 0, duration: .45, stagger: .05, ease: "back.out(2)" }, 2.6);
      /* тихая жизнь: резец медленно обходит контур (90 с) */
      tl.add(function () { ctx.add(function () { gsap.to(hIns, { motionPath: { path: cutH, align: cutH, alignOrigin: [.5, .5], start: 0, end: 1 }, duration: 90, ease: "none", repeat: -1 }); }); });
      startSparks();
      heroLive(c);
      /* параллакс фото hero по мыши */
      if (c.fine) {
        var qx = gsap.quickTo(".hero-ph > *", "x", { duration: 1.2, ease: "power3" }), qy = gsap.quickTo(".hero-ph > *", "y", { duration: 1.2, ease: "power3" });
        var hm = function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -10); };
        $(".hero").addEventListener("pointermove", hm);
      }
      gsap.to(".hero-ph > *", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      /* параллакс фото секций */
      $$("img[data-par]").forEach(function (im) { gsap.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
      /* шкала «аренда → работы → дефектоскопия → ремонт» прорисовывается */
      gsap.utils.toArray(".flow li").forEach(function (li, i) { gsap.from(li, { y: 18, autoAlpha: 0, duration: .7, delay: i * .1, scrollTrigger: { trigger: ".flow", start: "top 85%", once: true } }); });

      /* сигнатурная scrub-сцена: пин, резец идёт по контуру, зона операции подсвечивается */
      var undo = [];
      if (c.wide) {
        gsap.set(insR, { autoAlpha: 1 }); root.classList.add("rt-on");
        var snapT = 0, snapping = false;
        function snap() {
          if (!st || !st.isActive) return; var i = Math.round(st.progress * (OPS.length - 1)), y = stepY(i);
          if (Math.abs(y - scrollY) < 3) return; snapping = true;
          if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: .6, easing: function (t) { return 1 - Math.pow(1 - t, 3); }, onComplete: function () { snapping = false; } });
          else { scrollTo({ top: y, behavior: "smooth" }); setTimeout(function () { snapping = false; }, 600); }
        }
        var stl = gsap.timeline({ defaults: { ease: "power1.inOut" } }), L = 0, acc = [0];
        for (var i = 1; i < OPS.length; i++) { L += Math.hypot(OPS[i].hx - OPS[i - 1].hx, OPS[i].hy - OPS[i - 1].hy); acc.push(L); }
        gsap.set(insR, { x: OPS[0].hx, y: OPS[0].hy });
        stl.fromTo(cutR, { drawSVG: "0%" }, { drawSVG: "100%", duration: OPS.length - 1, ease: "none" }, 0).fromTo(trail, { drawSVG: "0% 0%" }, { drawSVG: "0% 0%", duration: .01 }, 0);
        for (i = 1; i < OPS.length; i++) stl.to(insR, { x: OPS[i].hx, y: OPS[i].hy, duration: .6 }, i - .8).to(trail, { drawSVG: "0% " + (acc[i] / L * 100).toFixed(2) + "%", duration: .6 }, i - .8);
        st = ScrollTrigger.create({
          trigger: ".route", pin: ".route-pin", start: "top top", end: function () { return "+=" + Math.round(innerHeight * .72 * (OPS.length - 1)); }, scrub: .6, animation: stl, invalidateOnRefresh: true,
          onUpdate: function (s) { setStep(Math.min(OPS.length - 1, Math.round(s.progress * (OPS.length - 1)))); bar.style.transform = "scaleX(" + s.progress.toFixed(4) + ")"; clearTimeout(snapT); if (!snapping) snapT = setTimeout(snap, 220); }
        });
        undo.push(function () { st = null; clearTimeout(snapT); root.classList.remove("rt-on"); gsap.set([cutR, trail], { drawSVG: "100%" }); placeIns(rSvg, OPS[cur]); bar.style.transform = "scaleX(" + ((cur + 1) / OPS.length) + ")"; });
      } else { gsap.set([cutR, trail], { drawSVG: "100%" }); placeIns(rSvg, OPS[cur]); }
      undo.push(extras(c));
      return function () { undo.forEach(function (f) { f && f(); }); };
    });
    d.fonts && d.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
  if (d.readyState === "complete" || window.KIT) motion(); else d.addEventListener("kit:ready", motion);
})();
