/* Ямалдорстрой: hero, сцена «парк техники» (1 точка = 1 машина), диаграмма проектов, направления. Данные — с yamaldorstroy.ru */
(function () {
  "use strict";
  var d = document, KIT = window.KIT || {}, hasG = !!window.gsap;
  var mqRM = matchMedia("(prefers-reduced-motion: reduce)"), mqWide = matchMedia("(min-width: 901px)");
  if (hasG) gsap.registerPlugin(ScrollTrigger, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin);
  try { sessionStorage.setItem("yds-seen", 1); } catch (e) {}

  /* ---------- HERO: кадр раскрывается из треугольника логотипа ---------- */
  function hero() {
    if (!hasG || mqRM.matches) return;
    var seen = d.documentElement.classList.contains("seen"), delay = seen ? 0.1 : 0.85;
    var tl = gsap.timeline({ delay: delay, defaults: { ease: "expo.out" } });
    var lines = d.querySelectorAll(".h1 .ln"), split = [];
    if (window.SplitText) lines.forEach(function (l) { split.push(new SplitText(l, { type: "lines", mask: "lines" })); });
    tl.fromTo(".tri", { clipPath: "polygon(50% 0%,50% 0%,100% 100%,0% 100%)", opacity: 0 }, { opacity: 1, duration: .5, ease: "power1.out" }, 0)
      .fromTo(".tri", { clipPath: "polygon(50% 38%,50% 38%,78% 100%,22% 100%)" }, { clipPath: "polygon(0% 0%,100% 0%,100% 100%,0% 100%)", duration: 1.5, ease: "expo.inOut" }, 0)
      .fromTo(".tri img", { scale: 1.3 }, { scale: 1.06, duration: 2.2, ease: "power2.out" }, 0)
      .from(".kicker", { opacity: 0, y: 14, duration: .8 }, .35)
      .from(split.length ? split.map(function (s) { return s.lines; }).flat() : lines, { yPercent: 105, duration: 1.1, stagger: .12 }, .45)
      .from(".lead", { opacity: 0, y: 18, duration: .9 }, 1.0)
      .from(".hero .cta > *", { opacity: 0, y: 16, duration: .8, stagger: .08 }, 1.2)
      .from(".hero-frame figcaption", { opacity: 0, x: -14, duration: .8 }, 1.4)
      .from(".trust > div", { opacity: 0, y: 20, duration: .8, stagger: .08 }, 1.45);
    // тихая жизнь: медленный дрейф кадра и параллакс на прокрутке
    gsap.to(".tri img", { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-text", { yPercent: -8, opacity: .35, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  }

  /* ---------- НАПРАВЛЕНИЯ: аккордеон ---------- */
  function dirs() {
    d.querySelectorAll(".dir-head").forEach(function (b) {
      b.addEventListener("click", function () {
        var art = b.closest(".dir"), body = d.getElementById(b.getAttribute("aria-controls")), open = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", open); art.classList.toggle("is-open", open); b.dataset.cursor = open ? "Свернуть" : "Раскрыть";
        if (!hasG || mqRM.matches) { body.hidden = !open; if (window.ScrollTrigger) ScrollTrigger.refresh(); return; }
        if (open) { body.hidden = false; body.querySelectorAll("[data-img]").forEach(function (f) { f.classList.add("in"); });
          gsap.fromTo(body, { height: 0 }, { height: "auto", duration: .7, ease: "expo.out", onComplete: function () { ScrollTrigger.refresh(); } });
          gsap.from(body.querySelectorAll(".works li"), { opacity: 0, x: -10, duration: .5, stagger: .03, delay: .1 });
        } else gsap.to(body, { height: 0, duration: .5, ease: "power3.inOut", onComplete: function () { body.hidden = true; body.style.height = ""; ScrollTrigger.refresh(); } });
      });
    });
  }

  /* ---------- ПАРК: данные «Технических ресурсов» ---------- */
  var FAM = [
    { id: "earth", name: "Земляные работы", types: [["Бульдозер колёсный универсальный", 74, "«Кировец» К-701, К-703МА-ДМ-15, К-703МА-ОС.2 с фрезерно-роторным снегоочистителем"], ["Экскаватор", 56, "Komatsu PC400-7, PC300; Volvo EC380D; Hyundai R380LC-9SH, R380LC, R300LC; Hitachi ZX330, ZX400LCH-3"], ["Бульдозер среднего класса", 53, "Shantui SD 16L, Zoomlion ZD160S-3, Liugong CLGB160, Б10МБ.0121 В4, Т-11 02ЯМБР-3-01"], ["Бульдозер-рыхлитель", 31, "Komatsu D275A-5D, Shantui SD-32"], ["Фронтальный погрузчик", 23, "Shantui SL 50W-2, Yutong-952A, SDLG LG953"], ["Колёсный мини-погрузчик", 19, "Bobcat S530"]] },
    { id: "road", name: "Дорога", types: [["Дорожный каток", 51, "Bomag BW 219D-5, Volvo SD-160, Lonking CDM514B, Shantui SR20MPA, ДУ-85"], ["Комбинированная дорожная машина", 36, "КамАЗ МД-43118, 7857UT-E на шасси «Урал» 5557"], ["Автогрейдер", 23, "Caterpillar 140GC AWD, Shantui SG21A-3, XCMG GR215A, ДЗ-98"], ["Бетоносмеситель с самозагрузкой", 15, "Carmix 5.5 XL"]] },
    { id: "haul", name: "Перевозки", types: [["Самосвал", 450, "MAN TGS 41.480 8×8 BB-W, MAN TGS 40.440 6×6 BB-WW, Howo ZZ3327N3847E, Dongfeng DFL3251AW1, МАЗ-6517X9"], ["Тягач с бортовым полуприцепом", 78, "КамАЗ 53504-46, полуприцеп НЕФАЗ-93341"], ["Автоцистерна вакуумная", 75, "КамАЗ-4679А2-40"], ["Автомобиль бортовой с КМУ", 43, "КамАЗ-43118, HINO Ranger"], ["Вахтовый автобус", 43, "КамАЗ УСТ 54535Р, НЕФАЗ 4208-24"], ["Тягач с полуприцепом-цистерной", 36, "КамАЗ 53504-46, НЕФАЗ-96742-03"], ["Тягач седельный с тралом", 25, "MAN TGX 40.480 6×6 BBS-WW, КамАЗ 65221, МЗКТ-741600"], ["Топливозаправщик", 23, "КамАЗ УЗСТ 6619-61, КамАЗ УСТ 54538М"]] },
    { id: "pipe", name: "Трубопровод и монтаж", types: [["Трубоукладчик гусеничный", 34, "Komatsu D355C"], ["Самоходный сварочный агрегат", 25, "АПС (100 кВт) с КМУ ТТ4М"], ["Трубоплетевоз с прицепом-роспуском", 22, "КамАЗ-43118"], ["Кран колёсный", 15, "КС-55713, КС-45717К-3, КС-35714, КС-55729-5В «Галичанин» 32 т, КС-65713-5 «Галичанин» 50 т"], ["Самоходная буровая установка", 7, "SANY SR155"], ["Машина бурильная шнековая", 1, "МБШ-812, Беркут УБГ-С-30"], ["Автогидроподъёмник", 1, "ПСС-141.29Э на шасси КамАЗ-43118"]] },
    { id: "north", name: "Северная техника", types: [["Снегоуплотнительная машина", 25, "Prinoth Leitwolf, PistenBully 400 Park Pro, Prinoth Everest, Beast"], ["Передвижная мастерская", 24, "ПАРМ АСВ 7721P4 КамАЗ"], ["Вездеход", 23, "ТРЭКОЛ 39294-ВН"], ["Снегоболотоход", 17, "Гусеничная транспортная машина ТМ-140"], ["Универсальный моторный подогреватель", 14, "УМП-400 КамАЗ 43502"], ["Передвижная парогенераторная установка", 13, "КамАЗ ППУА 1600/100"]] }
  ];
  var TOTAL = 0; FAM.forEach(function (f) { f.count = 0; f.types.forEach(function (t) { f.count += t[1]; }); TOTAL += f.count; });
  console.assert(TOTAL === 1375, "сумма перечня техники", TOTAL);

  /* барабан цифр (механика 21st Rolling Text: невидимая копия задаёт размер, лента цифр уезжает) */
  function reel(el, value) {
    var s = String(value); el.dataset.value = s; el.setAttribute("aria-label", s);
    if (mqRM.matches || !hasG) { el.textContent = s; return; }
    el.textContent = "";
    s.split("").forEach(function (ch, i) {
      var c = d.createElement("span"); c.className = "rc"; c.setAttribute("aria-hidden", "true");
      var ghost = d.createElement("i"); ghost.textContent = ch; c.appendChild(ghost);
      var win = d.createElement("span"), tape = d.createElement("span"), n = +ch, cyc = 1 + (i % 2);
      var len = cyc * 10 + n + 1;
      for (var k = 0; k < len; k++) { var b = d.createElement("b"); b.textContent = k % 10; tape.appendChild(b); }
      win.appendChild(tape); c.appendChild(win); el.appendChild(c);
      gsap.fromTo(tape, { y: 0 }, { y: function () { return -(len - 1) * tape.firstChild.offsetHeight; }, duration: .7 + i * .12, ease: "power3.out" });
    });
  }

  function fleet() {
    var sec = d.querySelector(".fleet"), cv = sec.querySelector(".dots"), ctx = cv.getContext("2d");
    var chipsBox = sec.querySelector(".chips"), typesBox = sec.querySelector(".types"), tip = sec.querySelector(".tip");
    var roName = sec.querySelector(".ro-name"), roReel = sec.querySelector(".reel"), roModels = sec.querySelector(".ro-models");
    var steps = sec.querySelectorAll(".steps li");
    // точки: семейство, тип
    var dots = []; FAM.forEach(function (f, fi) { f.types.forEach(function (t, ti) { for (var k = 0; k < t[1]; k++) dots.push({ f: fi, t: ti, a: [0, 0], b: [0, 0], c: [0, 0], h: 0 }); }); });
    var W = 0, H = 0, g = 8, P = 0, sel = { f: -1, t: -1 }, hl = 1, blocks = [], dpr = Math.min(2, devicePixelRatio || 1), font = "600 13px Commissioner, sans-serif";

    function layout() {
      W = cv.clientWidth || 600; var narrow = W < 560;
      // компоновка «типы»: столбики по rows точек, между типами зазор в колонку
      var rows = narrow ? 14 : 8, labelH = narrow ? 22 : 24, gapY = narrow ? 16 : 18;
      var colsMax = 0; FAM.forEach(function (f) { var c = 0; f.types.forEach(function (t) { c += Math.ceil(t[1] / rows) + 1; }); colsMax = Math.max(colsMax, c); });
      g = Math.max(3.4, Math.min(11, W / colsMax));
      var famH = labelH + rows * g + gapY; H = Math.round(FAM.length * famH + 6);
      // треугольник (знак логотипа) должен влезть по высоте
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      blocks = []; var i = 0;
      FAM.forEach(function (f, fi) {
        var y0 = fi * famH + labelH, col = 0, colF = 0;
        f.labelY = y0 - 8;
        f.types.forEach(function (t, ti) {
          var cols = Math.ceil(t[1] / rows), x0 = col * g;
          blocks.push({ f: fi, t: ti, x: x0, y: y0, w: cols * g, h: rows * g });
          for (var k = 0; k < t[1]; k++, i++) {
            var cx = Math.floor(k / rows), cy = k % rows;
            dots[i].c = [x0 + cx * g, y0 + cy * g];
            var kk = colF * rows + k; // без зазоров — семейства сплошной лентой
            dots[i].b = [Math.floor(kk / rows) * g, y0 + (kk % rows) * g];
          }
          col += cols + 1; colF += cols;
        });
      });
      // треугольник: ряды r=0..n, по r+1 точек
      var n = 0; while ((n + 1) * (n + 2) / 2 < dots.length) n++;
      var tg = Math.min(g * 1.25, (H - 10) / ((n + 1) * .9), W / (n + 2)), ox = W / 2, oy = (H - (n + 1) * tg * .9) / 2, idx = 0;
      for (var r = 0; r <= n && idx < dots.length; r++) for (var q = 0; q <= r && idx < dots.length; q++, idx++) dots[idx].a = [ox + (q - r / 2) * tg - tg / 2, oy + r * tg * .9];
      // перемешиваем назначение треугольника, чтобы точки «сыпались» к местам
      draw();
    }
    function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var p1 = Math.min(1, P / .45), p2 = Math.max(0, Math.min(1, (P - .5) / .4)), s = g * .74;
      var any = sel.f >= 0;
      for (var i = 0; i < dots.length; i++) {
        var o = dots[i], lag = (o.f / FAM.length) * .3, e1 = ease(Math.max(0, Math.min(1, (p1 - lag * (1 - p1)) ))), e2 = ease(p2);
        var x = o.a[0] + (o.b[0] - o.a[0]) * e1, y = o.a[1] + (o.b[1] - o.a[1]) * e1;
        x += (o.c[0] - x) * e2; y += (o.c[1] - y) * e2;
        var on = !any || (o.f === sel.f && (sel.t < 0 || o.t === sel.t));
        if (P < .45 && !any) ctx.fillStyle = "rgba(255,210,31," + (.55 + .45 * (i % 7) / 7) + ")";
        else if (on) ctx.fillStyle = any ? "#FFD21F" : (o.t % 2 && P > .5 ? "#7FB2E3" : (o.f % 2 ? "#5E9BD6" : "#FFD21F"));
        else ctx.fillStyle = "rgba(169,185,199," + (.16 + .1 * (1 - hl)) + ")";
        ctx.fillRect(x, y, s, s);
      }
      // подписи семейств, когда сцена собрана
      var la = Math.max(0, Math.min(1, (P - .35) / .2));
      if (la > 0) {
        ctx.font = font; ctx.textBaseline = "alphabetic";
        FAM.forEach(function (f, fi) { ctx.fillStyle = "rgba(233,238,242," + (la * (sel.f < 0 || sel.f === fi ? .95 : .35)) + ")"; ctx.fillText(f.name + " · " + f.count, 0, f.labelY); });
      }
    }
    var raf = 0; function req() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(); }); }

    // кнопки
    function chip(label, n, fi) {
      var b = d.createElement("button"); b.type = "button"; b.className = "chip"; b.setAttribute("aria-pressed", fi === -1 ? "true" : "false");
      b.innerHTML = "<span></span><span class='num'></span>"; b.firstChild.textContent = label; b.lastChild.textContent = n; b.dataset.f = fi; b.dataset.cursor = "Показать";
      b.addEventListener("click", function () { select(fi, -1); }); return b;
    }
    chipsBox.appendChild(chip("Весь перечень", TOTAL, -1));
    roModels.textContent = "31 тип машин на странице «Технические ресурсы». Всего в собственности — свыше 1500 единиц.";
    FAM.forEach(function (f, fi) { chipsBox.appendChild(chip(f.name, f.count, fi)); });

    function renderTypes() {
      typesBox.textContent = "";
      if (sel.f < 0) return;
      FAM[sel.f].types.forEach(function (t, ti) {
        var b = d.createElement("button"); b.type = "button"; b.className = "type"; b.setAttribute("aria-pressed", sel.t === ti); b.dataset.cursor = "Модели";
        b.innerHTML = "<span></span><span class='num'></span>"; b.firstChild.textContent = t[0]; b.lastChild.textContent = t[1];
        b.addEventListener("click", function () { select(sel.f, sel.t === ti ? -1 : ti); }); typesBox.appendChild(b);
      });
    }
    function select(fi, ti) {
      var same = sel.f === fi && sel.t === ti; sel = { f: fi, t: ti };
      chipsBox.querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", +c.dataset.f === fi); });
      var keepFocus = d.activeElement && d.activeElement.classList.contains("type") ? Array.prototype.indexOf.call(typesBox.children, d.activeElement) : -1;
      renderTypes(); if (keepFocus >= 0 && typesBox.children[keepFocus]) typesBox.children[keepFocus].focus();
      var name, n, models;
      if (fi < 0) { name = "Весь перечень"; n = TOTAL; models = "31 тип машин на странице «Технические ресурсы». Всего в собственности — свыше 1500 единиц."; }
      else if (ti < 0) { name = FAM[fi].name; n = FAM[fi].count; models = FAM[fi].types.map(function (t) { return t[0].toLowerCase(); }).join(", "); }
      else { var t = FAM[fi].types[ti]; name = t[0]; n = t[1]; models = t[2]; }
      roName.textContent = name; roModels.textContent = models; if (!same) reel(roReel, n);
      if (P < .9 && (!mqWide.matches || mqRM.matches)) P = 1;
      if (st && P < .85) { var to = st.end - 2; if (KIT.lenis) KIT.lenis.scrollTo(to, { duration: 1.4 }); else scrollTo({ top: to, behavior: "smooth" }); }
      if (hasG && !mqRM.matches) { hl = 0; gsap.to({ v: 0 }, { v: 1, duration: .5, onUpdate: function () { hl = this.targets()[0].v; req(); } }); } else req();
    }
    // наведение и клик по сцене
    function hit(e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (P < .85) return null;
      for (var i = 0; i < blocks.length; i++) { var b = blocks[i]; if (x >= b.x - 2 && x <= b.x + b.w + 2 && y >= b.y - 2 && y <= b.y + b.h + 2) return { b: b, x: x, y: y }; }
      return null;
    }
    cv.addEventListener("pointermove", function (e) {
      var h = hit(e); if (!h) { tip.classList.remove("on"); cv.style.cursor = ""; return; }
      var t = FAM[h.b.f].types[h.b.t]; tip.textContent = t[0] + " — " + t[1]; tip.style.left = h.x + "px"; tip.style.top = h.y + "px"; tip.classList.add("on"); cv.style.cursor = "pointer";
    });
    cv.addEventListener("pointerleave", function () { tip.classList.remove("on"); });
    cv.addEventListener("click", function (e) { var h = hit(e); if (h) select(h.b.f, h.b.t); });

    // прокрутка: треугольник → семейства → типы (только широкий экран и без reduced motion)
    var st = null;
    function mode() {
      if (st) { st.kill(); st = null; }
      var live = hasG && mqWide.matches && !mqRM.matches;
      if (!live) { P = 1; steps.forEach(function (s, i) { s.classList.toggle("on", i === 2); }); layout(); return; }
      P = 0; layout();
      st = ScrollTrigger.create({ trigger: sec.querySelector(".fleet-pin"), start: "top top", end: "+=180%", pin: true, scrub: .6,
        onUpdate: function (s) { P = s.progress; var k = P < .33 ? 0 : P < .66 ? 1 : 2; steps.forEach(function (li, i) { li.classList.toggle("on", i === k); }); req(); } });
    }
    mode();
    mqWide.addEventListener("change", mode); mqRM.addEventListener("change", mode);
    var rw = 0; addEventListener("resize", function () { clearTimeout(rw); rw = setTimeout(function () { layout(); if (window.ScrollTrigger) ScrollTrigger.refresh(); }, 150); });
    if (d.fonts) d.fonts.ready.then(draw);
  }

  /* ---------- ПРОЕКТЫ: диаграмма Ганта (механика 21st Gantt Chart: дорожки по заказчикам, стрелки, объявление) ---------- */
  var PRJ = [
    ["ООО СК «Русвьетпетро»", "Межпромысловая автомобильная дорога от ДНС «Западное Хоседаю» до ЦПС «Северное Хоседаю», в т. ч. водопропускные сооружения и мост через р. Неркатосе", 2015, 2016],
    ["ООО СК «Русвьетпетро»", "Всесезонное содержание грунтовых дорог и дорог с твёрдым покрытием ЦХП блоков № 1, 2, 3 в НАО", 2017, 2021],
    ["ООО «Башнефть-Полюс»", "Инженерная подготовка площадок и дорог на н. м. им. А. Титова", 2018, 2019],
    ["ПАО «Роснефть»", "Выполнение СМР, Наульское н. м.", 2018, 2019],
    ["ООО «Таймырбурсервис»", "Инженерная подготовка площадок куста скважин № 1 Иркинского ЛУ под эксплуатационное бурение и площадок поисково-оценочных скважин «Иркинская-2», «Иркинская-3»", 2018, 2019],
    ["АО «Зарубежнефть»", "Подъездная автодорога к кусту скважин № 2 Южно-Сюрхаратинского н. м. (участок от ПК0+00,00 до ПК90+78,04)", 2020, 2020],
    ["ПАО «Роснефть»", "Кустовая площадка (куст 711) Малобалыкского м/р, Малобалыкский ЛУ", 2020, 2023],
    ["ПАО «Роснефть»", "Строительство кустовых площадок и подъездных дорог (куст 712), м/р Малобалыкское (Майского региона)", 2020, 2023],
    ["ПАО «Роснефть»", "Строительство кустовых площадок и подъездных дорог (куст 501), м/р Южно-Балыкское (Майского региона)", 2020, 2023],
    ["ПАО «Роснефть»", "Кустовая площадка (куст 710) Малобалыкского м/р, Малобалыкский ЛУ", 2021, 2024],
    ["ООО «Восток Ойл»", "Нефтепровод «НПС в районе р. Енисей — Пайяха»", 2021, 2024],
    ["ООО «Восток Ойл»", "Инженерная подготовка причалов «Караул», «Таналау», «Воронцово», «Лопатка» с базой хранения МТР", 2021, 2022],
    ["ООО «Восток Ойл»", "Разработка сухоройного карьера строительного грунта № 1 Иркинского ЛУ", 2021, 2023],
    ["ООО «Восток Ойл»", "Разработка сухоройного карьера строительного грунта № 2 Пайяхского ЛУ", 2021, 2023],
    ["ООО «Восток Ойл»", "Разработка сухоройного карьера строительного грунта № 4, Бело-Песчаный ЛУ", 2021, 2023],
    ["ООО «Восток Ойл»", "Разработка сухоройных карьеров строительного грунта № 5, 7, 9, Гольчиха ЛУ", 2021, 2023]
  ];
  var Y0 = 2015, Y1 = 2025; // шкала до конца 2024
  var SHORT = ["Дорога Западное — Северное Хоседаю","Содержание дорог ЦХП, НАО","Площадки и дороги, н. м. им. А. Титова","СМР, Наульское н. м.","Куст № 1 Иркинского ЛУ","Подъездная дорога, Южно-Сюрхаратинское","Куст 711, Малобалыкское","Куст 712, Малобалыкское","Куст 501, Южно-Балыкское","Куст 710, Малобалыкское","Нефтепровод Енисей — Пайяха","Причалы и база МТР","Карьер № 1, Иркинский ЛУ","Карьер № 2, Пайяхский ЛУ","Карьер № 4, Бело-Песчаный ЛУ","Карьеры № 5, 7, 9, Гольчиха"];
  function gantt() {
    var box = d.querySelector(".g-rows"), info = d.querySelector(".g-info"), axis = d.querySelector(".g-axis");
    var yrs = d.createElement("div"); yrs.className = "yrs"; for (var y = Y0; y < Y1; y += 2) { var s = d.createElement("span"); s.textContent = y; s.style.left = ((y - Y0) / (Y1 - Y0) * 100) + "%"; yrs.appendChild(s); }
    axis.innerHTML = "<span></span>"; axis.appendChild(yrs);
    var lanes = []; PRJ.forEach(function (p) { if (lanes.indexOf(p[0]) < 0) lanes.push(p[0]); });
    var rows = [];
    lanes.forEach(function (ln) {
      var h = d.createElement("p"); h.className = "g-lane"; h.textContent = ln; h.setAttribute("aria-hidden", "true"); box.appendChild(h);
      PRJ.forEach(function (p, i) {
        if (p[0] !== ln) return;
        var r = d.createElement("div"); r.className = "g-row"; r.setAttribute("role", "option"); r.id = "prj" + i; r.setAttribute("aria-selected", "false");
        r.setAttribute("aria-label", p[0] + ": " + p[1] + ", " + (p[2] === p[3] ? p[2] : p[2] + "–" + p[3]));
        var l = d.createElement("span"), tr = d.createElement("span"), b = d.createElement("i");
        l.className = "gl"; l.textContent = SHORT[i]; tr.className = "g-track"; b.className = "g-bar";
        b.style.left = ((p[2] - Y0) / (Y1 - Y0) * 100) + "%"; b.style.width = ((p[3] - p[2] + 1) / (Y1 - Y0) * 100) + "%";
        tr.appendChild(b); r.append(l, tr); r.dataset.i = i; box.appendChild(r); rows.push(r);
        r.addEventListener("pointerenter", function () { on(rows.indexOf(r)); });
        r.addEventListener("click", function () { on(rows.indexOf(r)); box.focus({ preventScroll: true }); });
      });
    });
    var cur = -1;
    function on(k) {
      if (k === cur || !rows[k]) return; if (rows[cur]) { rows[cur].classList.remove("is-on"); rows[cur].setAttribute("aria-selected", "false"); }
      cur = k; var r = rows[k], p = PRJ[+r.dataset.i]; r.classList.add("is-on"); r.setAttribute("aria-selected", "true"); box.setAttribute("aria-activedescendant", r.id);
      info.innerHTML = "<small></small><h3></h3><p class='yr num'></p><p></p>";
      info.children[0].textContent = p[0]; info.children[1].textContent = p[1]; info.children[2].textContent = p[2] === p[3] ? p[2] : p[2] + " – " + p[3];
      var n = p[3] - p[2] + 1; info.children[3].textContent = "Срок по данным сайта: " + n + " " + (n === 1 ? "год" : n < 5 ? "года" : "лет") + ".";
      if (hasG && !mqRM.matches) gsap.from(info.children, { opacity: 0, y: 8, duration: .4, stagger: .05 });
    }
    box.addEventListener("keydown", function (e) {
      var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (e.key === "Home") k = -cur; if (e.key === "End") k = rows.length - 1 - cur;
      if (k === undefined) return; e.preventDefault(); var n = Math.max(0, Math.min(rows.length - 1, (cur < 0 ? 0 : cur + k)));
      on(n); rows[n].scrollIntoView({ block: "nearest" });
    });
    on(rows.findIndex(function (r) { return r.dataset.i === "5"; })); // подъездная дорога «Зарубежнефти» — та, что на линии пикетажа
    if (hasG && !mqRM.matches) gsap.from(".g-bar", { scaleX: 0, duration: 1.1, ease: "expo.out", stagger: .04, scrollTrigger: { trigger: ".gantt", start: "top 75%" } });
  }

  /* ---------- линия пикетажа: DrawSVG + MotionPath по прокрутке ---------- */
  function stake() {
    var mark = d.querySelector(".stake-mark b"), fig = d.querySelector(".stake");
    if (!hasG || mqRM.matches || !window.DrawSVGPlugin || !window.MotionPathPlugin) { var sm = d.querySelector(".stake-mark"), sv = fig.querySelector("svg"); sm.style.left = "99%"; sm.style.top = (28 + 40 * sv.clientWidth / 1000) + "px"; sm.style.transform = "translate(-50%,-50%)"; mark.textContent = "ПК 90+78"; sm.style.setProperty("--p", 1); return; }
    var svg = fig.querySelector("svg"), path = d.getElementById("stakePath"), m = fig.querySelector(".stake-mark");
    var tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 80%", end: "bottom 35%", scrub: .5 } });
    tl.fromTo(path, { drawSVG: "0%" }, { drawSVG: "100%", ease: "none" }, 0);
    var o = { p: 0 };
    // MotionPath (21st-механику не трогает): веха едет по той же кривой, подпись считает пикет
    tl.to(m, { motionPath: { path: path, align: path, alignOrigin: [.5, .5] }, ease: "none" }, 0);
    tl.to(o, { p: 1, ease: "none", onUpdate: function () {
      var pk = 9078.04 * o.p, a = Math.floor(pk / 100), b = Math.floor(pk % 100);
      mark.textContent = "ПК " + a + "+" + (b < 10 ? "0" : "") + b; m.style.setProperty("--p", o.p.toFixed(3));
    } }, 0);
  }

  /* ---------- секции: фото clip-path + параллакс ---------- */
  function scrollFx() {
    if (!hasG || mqRM.matches) return;
    gsap.utils.toArray(".camps .ph img, .about-ph img").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: img.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
    });
    gsap.fromTo(".ftr-band img", { yPercent: -15 }, { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".ftr", start: "top bottom", end: "bottom bottom", scrub: true } });
  }

  function init() { hero(); dirs(); fleet(); gantt(); stake(); scrollFx(); if (window.ScrollTrigger) ScrollTrigger.refresh(); }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
