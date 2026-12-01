/* ММЗ: зал оборудования (идём вперёд между машинами) + список, каталог запчастей → заявка, курсор разметчика, вход hero.
   Все цифры — со страниц mmzco.ru/каталог/… (см. offer.json → facts). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {}, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches, gs = window.gsap, ST = window.ScrollTrigger;
  var U = "https://mmzco.ru/каталог/";
  var CATS = { grohot: "На базе пластинчатых грохотов", scrub: "Скрубберные приборы", hydro: "Гидроэлеваторные приборы", obogat: "Обогатительное оборудование", pump: "Насосные установки", conv: "Конвейерное оборудование", other: "Для горнодобывающих предприятий" };
  var SHORT = { grohot: "Пластинчатые грохоты", scrub: "Скрубберные", hydro: "Гидроэлеваторные", obogat: "Обогатительное", pump: "Насосные", conv: "Конвейерное", other: "Прочее для горняков" };
  /* id, обозначение, название, тип, производительность, масса, [характеристики], назначение, адрес страницы */
  var P = [
    ["ggm3", "ГГМ‑3", "Промывочный прибор на базе пластинчатого грохота", "grohot", "70 м³/ч", "18,4 т", [["Производительность", "70 м³/ч"], ["Валуны", "до 1,2 м"], ["Перестановка", "не более 3 ч"], ["Общая масса", "18,4 т"]], "Промывка и обогащение золотосодержащих песков при бульдозерной разработке россыпных валунистых месторождений.", "промывочный-прибор-на-базе-пластинча/"],
    ["ppm5", "ППМ‑5", "Прибор промывочный модульный", "grohot", "100 м³/ч", "—", [["Производительность", "100 м³/ч"], ["Валуны", "до 1,5 м"], ["Расход воды", "не более 800 м³/ч"], ["Перестановка", "не более 3 ч"]], "Промывка и обогащение золотосодержащих валунистых песков россыпных месторождений.", "ппм5/"],
    ["pbsh40", "ПБШ‑40", "Прибор бочечно-шлюзовый", "scrub", "40 м³/ч", "30,6 т", [["Производительность", "40 м³/ч"], ["Диаметр бочки", "1420 мм"], ["Мощность двигателей", "74 кВт"], ["Масса", "30,6 т"]], "Промывка и обогащение песков россыпных месторождений при относительно небольших объёмах промывки с одной приборостоянки.", "пбш40/"],
    ["pbsh75", "ПБШ‑75", "Прибор бочечный с обогащением на шлюзах", "scrub", "75 м³/ч", "14,5 т", [["Производительность", "75 м³/ч"], ["Валуны в бочку", "до 350 мм"], ["Расход воды", "до 500 м³/ч"], ["Масса", "14,5 т"]], "Промывка и обогащение легкопромывистых и техногенных месторождений полезных ископаемых.", "пбш75/"],
    ["pbsh100", "ПБШ‑100", "Прибор бочечный с обогащением на шлюзах", "scrub", "100 м³/ч", "до 30,4 т", [["Производительность", "100 м³/ч"], ["Валуны в бочку", "до 350 мм"], ["Бункер", "8 м³"], ["Масса", "не более 27,9 / 30,4 т"]], "Промывка и обогащение песков россыпных месторождений, малообводнённых, с большим содержанием мелкого золота.", "pbsh100/"],
    ["pkbsh100", "ПКБШ‑100", "Прибор конвейерно-бочечный с обогащением на шлюзах", "scrub", "100 м³/ч", "71,7 т", [["Производительность", "100 м³/ч"], ["Расход воды", "до 1000 м³/ч"], ["Мощность двигателей", "284 кВт"], ["Масса", "71,7 т"]], "Промывка и обогащение песков россыпных месторождений; пески в бочку подаёт конвейер.", "пкбш100/"],
    ["pgb75", "ПГБ‑75", "Прибор гидроэлеваторный бочечный", "hydro", "75 м³/ч", "49,0 т", [["Производительность", "75 м³/ч"], ["Подъём пульпы", "до 12,5 м"], ["Мощность двигателей", "319 кВт"], ["Масса", "49,0 т"]], "Промывка и обогащение золотосодержащих песков россыпных месторождений, в том числе обводнённых, с крупным и мелким золотом.", "пгб75/"],
    ["pgsh", "ПГШ‑30 · 50 · 75", "Приборы гидроэлеваторные шлюзовые", "hydro", "30–75 м³/ч", "26,0–30,64 т", [["Пропускная способность", "30 / 50 / 75 м³/ч"], ["Расход воды", "160 / 300 / 330 л/с"], ["Водовод в комплекте", "100 м"], ["Масса", "от 26,0 до 30,64 т"]], "Промывка золотосодержащих песков при бульдозерной разработке.", "пгш/"],
    ["rs400", "РС‑400", "Ротационный сепаратор", "obogat", "до 0,6 м³/ч", "268 кг", [["Диаметр чаши", "400 мм"], ["Производительность", "до 0,6 м³/ч"], ["Двигатель", "0,75 кВт"], ["Масса", "268 кг"]], "Промывка геологических проб россыпных месторождений и обработка шлюзовых концентратов.", "рс400/"],
    ["shd", "ШД‑400 · 580", "Шлюз доводочный", "obogat", "—", "0,202 / 0,276 т", [["Ширина", "0,4 / 0,58 м"], ["Длина", "4,15 м"], ["Площадь улавливания", "1,6 / 2,4 м²"], ["Масса", "0,202 / 0,276 т"]], "Сокращение концентрата при сполоске шлюзов гидроэлеваторных и скрубберных приборов.", "шлюзыдоводочные/"],
    ["une", "УНЭ", "Установки насосные на электрическом приводе", "pump", "290–1100 м³/ч", "1,6–6,0 т", [["Подача", "290–1100 м³/ч"], ["Напор", "28–68 м"], ["Двигатель", "37–315 кВт"], ["Масса", "1,6–6,0 т"]], "Водоснабжение технологических процессов при разработке и обогащении песков россыпных месторождений.", "установкиэлектро/"],
    ["und", "8НДВ · 12НДС", "Установки насосные на дизельном приводе", "pump", "550–1100 м³/ч", "5,6–6,85 т", [["Подача", "550–1100 м³/ч"], ["Напор", "44–74 м"], ["Мощность на валу", "185–220 кВт"], ["Масса", "5600–6850 кг"]], "Передвижные установки на рамном остове с полозьями: водоснабжение при разработке и обогащении песков.", "установкидизель/"],
    ["klpk", "КЛПК‑1000", "Конвейер ленточный подъёмный канатный", "conv", "160 м³/ч", "13,5 / 16,6 т", [["Подача", "160 м³/ч"], ["Длина", "110 / 70 м"], ["Ширина ленты", "1000 мм"], ["Масса", "16,6 / 13,5 т"]], "Транспортирование горной массы при открытом способе разработки месторождений.", "конвейер-ленточный-подъемный-канатн/"],
    ["ozp", "ОЗП‑800 · 650", "Отвалообразователи звеньевые поворотные", "other", "70 / 50 м³/ч", "4,4–10,7 т", [["Подача", "70 / 50 м³/ч"], ["Длина", "до 47,7 м"], ["Разворот", "150°"], ["Масса", "4,4–10,7 т"]], "Уборка в отвалы обезвоженных хвостов промывки и складирование горной массы при вскрышных и добычных работах.", "отвалообразователи-звеньевые-поворо/"],
    ["bpk", "БПК‑1000", "Бункер-питатель конвейерный", "other", "200 м³/ч", "5,0 т", [["Подача", "200 м³/ч"], ["Бункер", "1,87 м³"], ["Двигатель", "11 кВт"], ["Масса", "5,0 т"]], "Накопление горной массы от землеройных машин и непрерывная выгрузка её на ленточный конвейер.", "бункер-питатель-конвейерный-бпк-1000/"],
    ["psho1500", "ПШО‑1500", "Приставка шлюзовая односторонняя", "other", "70 м³/ч", "3,1 т", [["Производительность", "70 м³/ч"], ["Подшлюзки", "4 шт."], ["Площадь улавливания", "11,2 м²"], ["Масса", "3,1 т"]], "Работает в комплексе с прибором ГГМ‑3: повышает извлечение из песков с мелким золотом.", "приставка-шлюзовая-односторонняя-пш-2/"],
    ["psho1000", "ПШО‑1000", "Приставка шлюзовая односторонняя", "other", "75 м³/ч", "6 т", [["Производительность", "75 м³/ч"], ["Подшлюзки", "8 шт."], ["Площадь улавливания", "19,6 м²"], ["Масса", "6 т"]], "В составе гидроэлеваторных приборов ПГШ: замена части основных шлюзов или дополнение к ним для золота мелких классов.", "приставка-шлюзовая-односторонняя-пш/"],
    ["prost", "Проставка к ГГМ‑3", "Проставка шлюзовая к прибору ГГМ‑3", "other", "—", "0,97 т", [["Ширина", "1,6 м"], ["Длина", "3,2 м"], ["Площадь улавливания", "4,8 м²"], ["Масса", "0,97 т"]], "Удлиняет улавливающую поверхность шлюза.", "проставка/"],
    ["kr10", "КР‑10", "Контейнеры ручные", "other", "—", "—", [["Ёмкость", "10 л"], ["Крышка", "с уплотняющим устройством"], ["Запорный механизм", "есть"]], "Транспортирование золотосодержащего концентрата с промывочных устройств в ЗПК прииска.", "кр10/"],
    ["kovry", "Ковры и покрытия", "Ковры дражные резиновые, виниловые покрытия шлюзов", "other", "—", "—", [["Ковры", "750 × 1120 и 1000 × 800"], ["Покрытия", "«тяжёлое» и «лёгкое»"], ["Полотно", "1,2 × 6 м без основы"]], "Для золотодобывающих драг и промывочных приборов.", "ковры-покрытия/"]
  ].map(function (a) { return { id: a[0], code: a[1], name: a[2], cat: a[3], perf: a[4], mass: a[5], specs: a[6], desc: a[7], url: U + a[8], img: "img/h-" + a[0] + ".webp" }; });
  /* каталог запчастей — группы и позиции со страницы «Каталог продукции» */
  var G = [
    ["Перфорация", ["Лист перфорированный Ф20 1096 × 1105", "Лист перфорированный Ф30 1096 × 1105", "Лист перфорированный Ф20 1096 × 1615", "Лист перфорированный Ф30 1096 × 1615", "Лист перфорированный Ф20 1160 × 1160", "Лист перфорированный Ф30 1160 × 1160", "Лист перфорированный Ф50 850 × 1160", "Лист перфорированный Ф30 1085 × 1715", "Лист перфорированный Ф30 1370 × 2102", "Лист перфорированный Ф55 (литьё) 390 × 670"]],
    ["Ковры резиновые", ["Ковёр №364 750 × 1120 (10 × 10 × 5), прямая ячея", "Ковёр №362 1000 × 800 (8,5 × 6 × 5,5), косая ячея", "Ковёр 800 × 1000 (8 × 8)", "Ковёр 930 × 700 (8 × 8)"]],
    ["Шлюзовое покрытие", ["Лёгкое без основы 1,2 × 23 м", "Лёгкое с основой 1,2 × 24 м", "Тяжёлое без основы 1,2 × 6 м", "Тяжёлое с основой 1,2 × 12 м", "Облегчённое без основы 1,2 × 12 м"]],
    ["Гидроцилиндры", ["Гидроцилиндр ГГМ‑3 125 × 80 × 1300", "Гидроцилиндр ГГМ‑5 160 × 80 × 1401", "Шток к гидроцилиндру 125 × 80 × 1300", "Ремкомплект уплотнений к гидроцилиндру"]],
    ["Гидрораспределители", ["С плитой 2Р202БЖ3574В220НСПХЛ1", "С плитой 2Р322БЖ3574В220НСПХЛ1", "Механический 1РН203ФМН14", "Плита к гидрораспределителю", "Гидроклапан ВГ54‑34МУХЛ4", "Гидроклапан ВГ54‑35МУХЛ4"]],
    ["Рукава высокого давления", ["Рукав в/д М33 × 1,5, длина 800", "Рукав в/д М33 × 1,5, длина 8000", "Рукав в/д М48 × 2, длина 800"]],
    ["Насосы", ["НШ 100‑3Л (левое вращение)", "НШ 250‑4Л (правое и левое вращение)", "Насос 1Д630‑90", "Насос 1Д1250‑63", "Насос К290‑30А"]],
    ["Насосные агрегаты", ["1Д630‑90 с эл. дв. 75 кВт / 1000 об/мин", "1Д630‑90 с эл. дв. 90 кВт / 1000 об/мин", "К290‑30 с эл. дв. 30 кВт / 1500 об/мин", "К290‑30 с эл. дв. 37 кВт / 1500 об/мин", "1Д1250‑63 с эл. дв. 110 кВт / 1000 об/мин", "1Д1250‑63 с эл. дв. 250 кВт / 1500 об/мин", "1Д1250‑63 с эл. дв. 315 кВт / 1450 об/мин, 380 В", "1Д1250‑63 с эл. дв. 315 кВт / 1500 об/мин, 6000 В"]],
    ["Колёса рабочие", ["Колесо рабочее 8 НДВ 1Д630‑90", "Колесо рабочее 12 НДС 1Д1250‑63"]],
    ["Электродвигатели", ["11 кВт, 1500 об/мин", "15 кВт, 1500 об/мин", "15 кВт, 1000 об/мин", "22 кВт, 1500 об/мин", "30 кВт, 1500 об/мин", "45 кВт, 1500 об/мин", "75 кВт, 1000 об/мин"]],
    ["Редукторы", ["1Ц2У250‑31,5‑12", "1Ц2У‑250‑31,5‑23", "1Ц2У250‑31,5‑11", "1Ц2У250‑31,5‑21", "1Ц2У250‑20‑12"]],
    ["Подшипники", ["3618 (53614)", "7311", "3611 (22311)", "3614 (53614)", "3624", "311 (6311)", "312 (6312)", "ШСЛ‑60"]],
    ["Манжеты", ["70 × 95", "75 × 100", "55 × 80", "90 × 120", "105 × 130", "115 × 145"]],
    ["Задвижки и клапаны", ["Задвижка ДУ 100", "Задвижка ДУ 125", "Задвижка ДУ 150", "Задвижка ДУ 200", "Задвижка ДУ 250", "Задвижка ДУ 300", "Клапан обратный ДУ 200"]],
    ["Бандажи и узлы", ["Бандаж бочки ГДБ‑40 1389Г‑25/05", "Бандаж бочки ГДБ‑100 1280Г‑58", "Переключатель 1476Г‑1 на прибор ППМ‑5", "Лебёдка ЛР‑1,5, длина 40 м", "Талреп М20"]],
    ["Электрика", ["Пускатель ПМА‑4200 МУХЛ4 380 В, 100 А", "Пускатель ПМА‑5100 МУХЛ4 380 В, 100 А", "Автомат АЕ2056‑10УР20 100 А", "Трансформатор ОСМ‑0,16", "Датчик уровня масла РОС‑400", "Электромагнит гидрораспределителя 220 V"]]
  ];
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function scrollToY(y, now) { if (KIT.lenis) KIT.lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: 1.1 }); else scrollTo({ top: y, behavior: now || mqR.matches ? "auto" : "smooth" }); }
  function goEl(e) { scrollToY(e.getBoundingClientRect().top + scrollY - 76); }

  /* ---------- формы: выбор оборудования, перенос в заявку ---------- */
  var askM = $("#askM"), reqM = $("#reqM"), reqT = $("#reqT"), req = $("#request");
  [askM, reqM].forEach(function (s) { P.forEach(function (p) { var o = el("option"); o.value = o.textContent = p.code + " — " + p.name; s.appendChild(o); }); var o = el("option"); o.textContent = o.value = "Другое / не знаю"; s.appendChild(o); });
  function toRequest(machine, lines) {
    if (machine) reqM.value = machine;
    if (lines && lines.length) { var cur = reqT.value.trim(); reqT.value = (cur ? cur + "\n" : "") + lines.join("\n"); }
    goEl(req); setTimeout(function () { (reqT.value ? $("#reqN") : reqT).focus({ preventScroll: true }); }, mqR.matches ? 0 : 900);
  }
  $("#ask").addEventListener("submit", function (e) {
    e.preventDefault(); var need = $$(".chips input:checked", this).map(function (i) { return i.value; });
    toRequest(askM.value, need.length ? ["Требуется: " + need.join(", ")] : []);
  });
  /* обязательные поля проверяем раньше kit.js (он показывает «письмо» без проверки) */
  d.addEventListener("submit", function (e) {
    if (e.target !== req) return; var bad = $$("[required]", req).filter(function (i) { return i.type === "checkbox" ? !i.checked : !i.value.trim(); })[0];
    if (bad) { e.preventDefault(); e.stopPropagation(); bad.focus(); bad.reportValidity && bad.reportValidity(); }
  }, true);

  /* ---------- ЗАЛ ---------- */
  var hall = $("#hall"), stage = $("#stage"), lane = $("#lane"), list = $("#list"), filt = $("#filt"), plate = $("#plate");
  var V = P.slice(), pos = 0, active = -1, cat = "", flat = false, tween = null, GAP = 640;
  function isList() { return hall.dataset.view === "list"; }
  function buildFilters() {
    var items = [["", "Все", P.length]].concat(Object.keys(CATS).map(function (k) { return [k, SHORT[k], P.filter(function (p) { return p.cat === k; }).length]; }));
    items.forEach(function (it) { var b = el("button", "", esc(it[1]) + "<sup>" + it[2] + "</sup>"); b.type = "button"; b.dataset.cat = it[0]; b.setAttribute("aria-pressed", it[0] === cat); b.title = it[0] ? CATS[it[0]] : "Всё оборудование"; filt.appendChild(b); });
    filt.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setCat(b.dataset.cat, true); });
  }
  function buildCards() {
    lane.textContent = "";
    V.forEach(function (p, i) {
      var b = el("button", "mc", '<img alt="' + esc(p.code + " — " + p.name) + '" width="880" height="660" decoding="async"><b>' + esc(p.code) + "</b>"); b.type = "button"; b.dataset.i = i; b.setAttribute("aria-label", p.code + " — " + p.name);
      p.el = b; p.im = b.firstChild; if (i < 4 || flat) load(p); lane.appendChild(b);
    });
  }
  function load(p) { if (!p.im.src) { if (flat) p.im.loading = "lazy"; p.im.src = p.img; } }
  function buildList() {
    list.textContent = "";
    V.forEach(function (p, i) {
      var li = el("li"); li.style.setProperty("--i", i);
      li.innerHTML = '<details id="row-' + p.id + '"><summary><b>' + esc(p.code) + "</b><strong>" + esc(p.name) + "</strong><span>" + esc(CATS[p.cat]) + "</span><em><small>произв.</small>" + esc(p.perf) + "</em><em><small>масса</small>" + esc(p.mass) + '</em><i aria-hidden="true"></i></summary><div class="row-b"><img src="' + p.img + '" alt="' + esc(p.code + " — " + p.name) + '" width="880" height="660" loading="lazy"><div><p>' + esc(p.desc) + "</p><dl>" + p.specs.map(function (s) { return "<div><dt>" + esc(s[0]) + "</dt><dd>" + esc(s[1]) + "</dd></div>"; }).join("") + '</dl><div class="row-a"><button class="btn btn--sm" type="button" data-ask="' + p.id + '"><span class="roll" data-t="Запчасти к нему">Запчасти к нему</span></button><a class="link" href="' + encodeURI(p.url) + '" target="_blank" rel="noopener">Описание на mmzco.ru ↗</a></div></div></div></details>';
      list.appendChild(li);
    });
  }
  function showPlate(i) {
    if (i === active || !V[i]) return; active = i; var p = V[i];
    $("#plCat").textContent = CATS[p.cat]; $("#plCode").textContent = p.code; $("#plName").textContent = p.name;
    $("#plSpecs").innerHTML = p.specs.slice(0, 3).map(function (s) { return "<div><dt>" + esc(s[0]) + "</dt><dd>" + esc(s[1]) + "</dd></div>"; }).join("");
    $("#plUrl").href = encodeURI(p.url); $("#plPos").textContent = ("0" + (i + 1)).slice(-2) + " / " + ("0" + V.length).slice(-2);
    $("#plPrev").disabled = i === 0; $("#plNext").disabled = i === V.length - 1;
    V.forEach(function (q, k) { q.el.classList.toggle("on", k === i); q.el.setAttribute("aria-current", k === i); });
    plate.classList.remove("flip"); void plate.offsetWidth; plate.classList.add("flip");
  }
  function render() {
    if (flat || isList()) return;
    var w = stage.clientWidth, mob = w < 700, X = mob ? w * .11 : Math.min(w * .25, 370), n = V.length;
    for (var i = 0; i < n; i++) {
      var p = V[i], e = p.el, dd = i - pos + .35;
      if (dd < -.5 || dd > 6.2) { if (e._v !== 0) { e.style.visibility = "hidden"; e._v = 0; } continue; }
      if (dd < 4.5) load(p);
      var side = i % 2 ? 1 : -1, near = Math.max(0, 1 - Math.abs(dd)), x = side * (X + near * (mob ? 0 : 40)), y = mob ? -Math.max(0, dd - .35) * 78 : -dd * 6, z, op, ry = -side * (mob ? 8 : 34 - near * 20);
      if (dd >= 0) { z = -dd * GAP; op = dd > 4.2 ? Math.max(0, 1 - (dd - 4.2) / 2) : 1; }
      else { z = -dd * GAP * .9; x += side * -dd * w * .9; op = Math.max(0, 1 + dd * (mob ? 4.5 : 3)); }
      /* глубину считаем сами (масштаб и сдвиг в 2D), перспектива остаётся только на повороте: так зал одинаков и там, где 3D сплющивается */
      var s = 1000 / (1000 - z);
      e.style.transform = "translate(-50%,-50%) translate(" + (x * s).toFixed(1) + "px," + (y * s).toFixed(1) + "px) scale(" + s.toFixed(4) + ") perspective(1000px) rotateY(" + ry.toFixed(2) + "deg)";
      e.style.opacity = op.toFixed(3); e.style.zIndex = 200 - Math.round(dd * 10); if (e._v !== 1) { e.style.visibility = "visible"; e._v = 1; }
      e.tabIndex = Math.abs(dd) < .5 ? 0 : -1;
    }
    stage.style.setProperty("--fp", (pos * 180).toFixed(1));
    showPlate(Math.max(0, Math.min(n - 1, Math.round(pos))));
    if (pos > .25) hall.classList.add("moved");
  }
  function span() { return Math.max(1, hall.offsetHeight - innerHeight); }
  function hallTop() { return hall.getBoundingClientRect().top + scrollY; }
  function go(i, now) {
    i = Math.max(0, Math.min(V.length - 1, i));
    if (flat) { showPlate(i); V[i].el.scrollIntoView({ block: "nearest", inline: "center", behavior: mqR.matches ? "auto" : "smooth" }); return; }
    scrollToY(hallTop() + (V.length > 1 ? i / (V.length - 1) : 0) * span(), now);
  }
  function fit() {
    var h = stage.clientHeight, w = stage.clientWidth, mob = w < 700;
    hall.style.setProperty("--cw", Math.round(Math.min(mob ? w * .8 : w * .35, 520, h * (mob ? .78 : .84) * 4 / 3)) + "px");
  }
  function setScroll() {
    if (tween) { tween.scrollTrigger && tween.scrollTrigger.kill(); tween.kill(); tween = null; }
    removeEventListener("scroll", onScroll);
    if (flat || isList()) return;
    var st = { p: pos };
    if (gs && ST) tween = gs.fromTo(st, { p: 0 }, { p: Math.max(0, V.length - 1), ease: "none", scrollTrigger: { trigger: hall, start: "top top", end: "bottom bottom", scrub: .5, invalidateOnRefresh: true }, onUpdate: function () { pos = st.p; render(); } });
    else { addEventListener("scroll", onScroll, { passive: true }); onScroll(); }
  }
  function onScroll() { pos = Math.max(0, Math.min(1, (scrollY - hallTop()) / span())) * (V.length - 1); render(); }
  function setMode() {
    flat = mqR.matches || !!KIT.still; hall.classList.toggle("flat", flat);
    V.forEach(function (p) { p.el.removeAttribute("style"); p.el._v = null; p.el.tabIndex = 0; if (flat) load(p); });
    fit(); setScroll(); active = -1; if (flat) showPlate(0); else { pos = 0; render(); } ST && ST.refresh();
  }
  function setCat(c, jump) {
    cat = c; V = c ? P.filter(function (p) { return p.cat === c; }) : P.slice();
    $$("button", filt).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cat === c); });
    $("#hallN").textContent = V.length; hall.style.setProperty("--n", V.length); hall.classList.remove("moved");
    buildCards(); buildList(); setMode();
    if (jump && scrollY > hallTop() + 4) scrollToY(hallTop(), true);
  }
  function setView(v, jump) {
    hall.dataset.view = v; $$(".seg button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.view === v); });
    buildList(); setMode(); if (jump) scrollToY(hallTop(), true);
  }
  buildFilters(); hall.style.setProperty("--n", V.length); buildCards(); buildList();
  if (mqR.matches) hall.dataset.view = "list", $$(".seg button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.view === "list"); });
  $(".seg").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b && b.dataset.view !== hall.dataset.view) setView(b.dataset.view, scrollY > hallTop() + 4); });
  $("#plPrev").addEventListener("click", function () { go(active - 1); }); $("#plNext").addEventListener("click", function () { go(active + 1); });
  $("#plAsk").addEventListener("click", function () { var p = V[active]; if (p) toRequest(p.code + " — " + p.name); });
  list.addEventListener("click", function (e) { var b = e.target.closest("[data-ask]"); if (!b) return; var p = P.filter(function (q) { return q.id === b.dataset.ask; })[0]; toRequest(p.code + " — " + p.name); });
  stage.addEventListener("keydown", function (e) {
    var k = e.key, s = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? -1 : 0;
    if (s) { e.preventDefault(); go(active + s); } else if (k === "Home") { e.preventDefault(); go(0); } else if (k === "End") { e.preventDefault(); go(V.length - 1); }
  });
  /* тянуть мышью — идти по залу; щелчок по дальней машине — подойти к ней; на тач — свайп вбок */
  (function () {
    var drag = null, moved = false;
    stage.addEventListener("pointerdown", function (e) { if (flat || e.pointerType === "touch" || e.button) return; drag = { x: e.clientX, y: e.clientY, s: scrollY }; moved = false; });
    addEventListener("pointermove", function (e) {
      if (!drag) return; var dx = drag.x - e.clientX, dy = drag.y - e.clientY; if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return; moved = true; root.classList.add("dragging");
      scrollToY(Math.max(hallTop(), Math.min(hallTop() + span(), drag.s + dx * 3 + dy * 2)), true);
    });
    addEventListener("pointerup", function () { if (drag && moved) go(Math.round(pos)); drag = null; setTimeout(function () { root.classList.remove("dragging"); moved = false; }, 0); });
    stage.addEventListener("click", function (e) { var c = e.target.closest(".mc"); if (!c || moved) return; var i = +c.dataset.i; if (flat || i !== active) go(i); else { hall.dataset.view === "gallery" && $("#plAsk").focus(); } });
    var t0 = null;
    stage.addEventListener("touchstart", function (e) { t0 = e.touches[0]; }, { passive: true });
    stage.addEventListener("touchend", function (e) { if (!t0 || flat) return; var t = e.changedTouches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) go(active + (dx < 0 ? 1 : -1)); t0 = null; }, { passive: true });
  })();
  $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { if (isList()) hall.dataset.view = "list"; setCat(b.dataset.go); scrollToY(hallTop()); }); });
  new IntersectionObserver(function (es) { root.classList.toggle("in-hall", es[0].isIntersecting && !isList() && !flat); }, { rootMargin: "-50% 0px -50% 0px" }).observe(hall);
  var rz; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { fit(); render(); }, 150); });
  (mqR.addEventListener ? mqR.addEventListener.bind(mqR, "change") : mqR.addListener.bind(mqR))(function () { if (mqR.matches && !isList()) setView("list"); else setMode(); });
  d.addEventListener("kit:still", setMode);

  /* ---------- каталог запчастей → заявка ---------- */
  (function () {
    var gB = $("#ptG"), pn = $("#ptP"), cart = $("#cart"), sel = [], cur = 0;
    G.forEach(function (g, i) { var b = el("button", "", esc(g[0]) + "<sup>" + g[1].length + "</sup>"); b.type = "button"; b.setAttribute("role", "tab"); b.id = "ptg" + i; b.dataset.i = i; gB.appendChild(b); });
    function key(i, k) { return G[i][0] + ": " + G[i][1][k]; }
    function panel(i) {
      cur = i; $$("button", gB).forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      pn.setAttribute("aria-labelledby", "ptg" + i);
      pn.innerHTML = "<h3>" + esc(G[i][0]) + '</h3><div class="pi-w">' + G[i][1].map(function (t, k) { return '<button class="pi" type="button" data-k="' + k + '" aria-pressed="' + (sel.indexOf(key(i, k)) > -1) + '">' + esc(t) + "</button>"; }).join("") + "</div><p>Позиции из каталога запчастей на mmzco.ru. Нет нужной — опишите её в заявке словами.</p>";
    }
    function upd() {
      var n = sel.length, m10 = n % 10, m100 = n % 100; cart.hidden = !n; $("#cartN").textContent = n;
      $("#cartW").textContent = m10 === 1 && m100 !== 11 ? "позиция" : m10 > 1 && m10 < 5 && (m100 < 12 || m100 > 14) ? "позиции" : "позиций";
      $("#cartL").textContent = sel.map(function (s) { return s.split(": ")[1]; }).join(" · ");
      $$("button", gB).forEach(function (b, i) { b.classList.toggle("has", sel.some(function (s) { return s.indexOf(G[i][0] + ": ") === 0; })); });
    }
    gB.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) panel(+b.dataset.i); });
    gB.addEventListener("keydown", function (e) { var s = /ArrowDown|ArrowRight/.test(e.key) ? 1 : /ArrowUp|ArrowLeft/.test(e.key) ? -1 : 0; if (!s) return; e.preventDefault(); var i = (cur + s + G.length) % G.length; panel(i); gB.children[i].focus(); });
    pn.addEventListener("click", function (e) { var b = e.target.closest(".pi"); if (!b) return; var k = key(cur, +b.dataset.k), at = sel.indexOf(k); if (at > -1) sel.splice(at, 1); else sel.push(k); b.setAttribute("aria-pressed", at < 0); upd(); });
    $("#cartGo").addEventListener("click", function () { toRequest("", sel.map(function (s) { return s + " — … шт."; })); });
    $("#cartX").addEventListener("click", function () { sel = []; upd(); panel(cur); });
    panel(0);
  })();

  /* ---------- микровзаимодействия ---------- */
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", e.clientX - r.left + "px"); b.style.setProperty("--by", e.clientY - r.top + "px"); }); });
  d.addEventListener("pointerenter", function (e) { var b = e.target.closest && e.target.closest(".list .btn"); if (b) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", e.clientX - r.left + "px"); b.style.setProperty("--by", e.clientY - r.top + "px"); } }, true);
  $$(".spot").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); }); });
  /* прогресс чтения + бегунок меню */
  (function () {
    var bar = $(".progress i"), run = $(".runner"), links = $$('.nav a[href^="#"]'), tick = false;
    function upd() { tick = false; bar.style.transform = "scaleX(" + Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4) + ")"; }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]; links.forEach(function (l) { l.removeAttribute("aria-current"); }); if (!a) { run.style.opacity = 0; return; } a.setAttribute("aria-current", "true"); run.style.opacity = 1; run.style.transform = "translateX(" + a.offsetLeft + "px) scaleX(" + a.offsetWidth / 20 + ")"; });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main>section[id]").forEach(function (s) { io.observe(s); });
  })();
  /* курсор разметчика: перекрестие с инерцией, по щелчку ставит керн */
  if (FINE && !mqR.matches) (function () {
    var c = $(".cur"), tag = $(".cur-tag"), x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, id = 0; root.classList.add("has-cur");
    function loop() { x += (tx - x) * .3; y += (ty - y) * .3; c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return; tx = e.clientX; ty = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest ? e.target : d.body, lab = t.closest("[data-cur]"), link = t.closest("a,button,summary,label,select"), inStage = t.closest(".stage") && !flat;
      c.classList.toggle("is-link", !!link && !(inStage && !t.closest(".mc"))); c.classList.toggle("is-drag", !!inStage && !link);
      c.classList.toggle("is-night", !!t.closest("[data-theme=night],.tape,.cart,.hint,.kit-bar") && !t.closest(".req"));
      var txt = lab ? lab.dataset.cur : ""; if (inStage && t.closest(".mc")) txt = +t.closest(".mc").dataset.i === active ? "Запчасти" : "Подойти";
      c.classList.toggle("has-tag", !!txt); if (txt) tag.textContent = txt;
    }, { passive: true });
    addEventListener("pointerdown", function (e) { if (e.pointerType === "touch") return; c.classList.add("is-down"); var m = el("i", "punch-m"); m.style.left = e.pageX + "px"; m.style.top = e.pageY + "px"; d.body.appendChild(m); m.addEventListener("animationend", function () { m.remove(); }); });
    addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    /* при прокрутке без движения мыши подпись курсора устаревает — убираем */
    addEventListener("scroll", function () { c.classList.remove("has-tag", "is-drag", "is-link"); }, { passive: true });
    d.addEventListener("mouseleave", function () { c.style.opacity = 0; }); d.addEventListener("mouseenter", function () { c.style.opacity = 1; });
  })();
  /* отправка демо-формы: короткое состояние кнопки */
  req.addEventListener("submit", function () { req.classList.add("sending"); setTimeout(function () { req.classList.remove("sending"); }, 600); });

  /* ---------- GSAP: вход hero, параллакс, линейка ---------- */
  var ph = $(".hero-ph");
  function intro() {
    var anim = root.classList.contains("anim") && !root.classList.contains("no-anim");
    if (!gs || !anim) { root.classList.add("go"); return; }
    if (window.SplitText) gs.registerPlugin(SplitText); if (window.DrawSVGPlugin) gs.registerPlugin(DrawSVGPlugin);
    var h1 = $("#h1"), lines = [], sp1, sp2;
    try { sp1 = new SplitText(h1, { type: "lines" }); sp2 = new SplitText(h1, { type: "lines", linesClass: "ln" }); lines = sp1.lines; } catch (e) { }
    var cur = $(".curtain"), hasCur = getComputedStyle(cur).display !== "none", tl = gs.timeline({ defaults: { ease: "power3.out" } });
    ph.classList.add("perf"); root.classList.add("go");
    if (hasCur) tl.fromTo(cur, { "--cr": "28px" }, { "--cr": "0px", duration: .65, ease: "power2.inOut", delay: .3 }).set(cur, { display: "none" });
    tl.fromTo(ph, { "--hr": "0px" }, { "--hr": "25px", duration: 1.15, ease: "power2.out", onComplete: function () { ph.classList.remove("perf"); } }, hasCur ? "-=.35" : 0)
      .from(".kick", { opacity: 0, x: -16, duration: .5 }, "-=.9");
    if (lines.length) tl.from(lines, { yPercent: 112, duration: .95, stagger: .09, onComplete: function () { sp2.revert(); sp1.revert(); } }, "-=.55"); else tl.from(h1, { opacity: 0, y: 24, duration: .7 }, "-=.55");
    tl.from(".lead", { opacity: 0, y: 18, duration: .6 }, "-=.6")
      .from(".ask", { opacity: 0, y: 44, rotate: 1.4, duration: .85, clearProps: "transform" }, "-=.55")
      .from(".trust li", { opacity: 0, y: 14, stagger: .08, duration: .5 }, "-=.55")
      .from(".hero-ph figcaption", { opacity: 0, x: 12, duration: .4 }, "-=.3");
    try { sessionStorage.setItem("mmz-seen", "1"); } catch (e) { }
  }
  function scenes() {
    if (!gs || !ST || mqR.matches) return;
    var mm = gs.matchMedia();
    mm.add("(min-width:901px) and (min-height:700px)", function () {
      gs.to(".hero-in", { y: -70, opacity: .25, ease: "none", scrollTrigger: { trigger: ".tape", start: "top bottom", end: "top top", scrub: true } });
      gs.to(".hero-ph", { scale: 1.06, ease: "none", scrollTrigger: { trigger: ".tape", start: "top bottom", end: "top top", scrub: true } });
    });
    $$("[data-par]").forEach(function (im) { gs.fromTo(im, { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
    if (window.DrawSVGPlugin && $("#rulerL")) gs.from("#rulerL", { drawSVG: "0%", ease: "none", scrollTrigger: { trigger: ".ruler", start: "top 85%", end: "top 35%", scrub: .6 } });
    gs.from(".marks b", { yPercent: 40, opacity: 0, stagger: .12, duration: .9, ease: "power3.out", scrollTrigger: { trigger: ".marks", start: "top 82%" } });
    if (FINE) $(".hero").addEventListener("pointermove", function (e) { ph.style.setProperty("--px", ((e.clientX / innerWidth - .5) * -14).toFixed(1)); ph.style.setProperty("--py", ((e.clientY / innerHeight - .5) * -10).toFixed(1)); }, { passive: true });
  }
  function start() { setMode(); scenes(); var f = d.fonts && d.fonts.load ? Promise.race([d.fonts.load('700 80px "Kaffeesatz"', "Заявки"), new Promise(function (r) { setTimeout(r, 700); })]) : Promise.resolve(); f.then(intro, intro); }
  if (d.readyState === "complete") start(); else addEventListener("load", start);
})();
