/* Хабаровские авиалинии — концепция. Данные: расписание из новостей авиакомпании (17.08.2026, 26.10.2026), тарифы с 1.10.2026. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var KIT = window.KIT || {}, REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap;
  if (!G) root.classList.add("no-anim");
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function () { location.reload(); });
  var BUY = "http://khabavia.ru/купить-билет/";

  /* ---------- данные ---------- */
  var C = { hab: "Хабаровск", nik: "Николаевск‑на‑Амуре", ohk: "Охотск", nel: "Нелькан", ayn: "Аян", chu: "Чумикан", her: "Херпучи", bog: "Богородское", che: "Чегдомын", kms: "Комсомольск‑на‑Амуре", pos: "им. П. Осипенко", sov: "Советская Гавань" };
  var SHORT = { nik: "Николаевск", kms: "Комсомольск" };
  function wd(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]).getDay(); }
  function inList(l) { return function (s) { return l.indexOf(s) > -1; }; }
  var F = [
    { no: "401 · 402", ac: "Ан‑24", bag: 20, days: "ежедневно, кроме вт и сб", when: function (s) { var w = wd(s); return w !== 2 && w !== 6; },
      legs: [["hab", "09.20", "ohk", "12.50"], ["ohk", "13.50", "nik", "15.40"], ["nik", "16.40", "hab", "18.20"]] },
    { no: "401 · 402", ac: "Ан‑24", bag: 20, days: "вторник и суббота", when: function (s) { var w = wd(s); return w === 2 || w === 6; },
      legs: [["hab", null, "nik", null], ["nik", null, "ohk", null], ["ohk", null, "nik", null], ["nik", null, "hab", null]],
      note: "По вторникам и субботам рейсы 401 и 402 идут в обе стороны с посадкой в Николаевске‑на‑Амуре. Время на эти дни в новостях не опубликовано — уточните в кассах." },
    { no: "419 · 420", ac: "", days: "11, 23, 25 ноября; 14, 16, 28, 30 декабря", when: inList(["2026-11-11", "2026-11-23", "2026-11-25", "2026-12-14", "2026-12-16", "2026-12-28", "2026-12-30"]),
      legs: [["hab", "08.50", "nik", "10.40"], ["nik", "11.40", "ohk", "13.30"], ["ohk", "14.30", "hab", "18.00"]] },
    { no: "415 · 416", ac: "Л‑410 или Ан‑24", days: "по пятницам; 9 и 23 ноября, 14 и 28 декабря", when: function (s) { return wd(s) === 5 || ["2026-11-09", "2026-11-23", "2026-12-14", "2026-12-28"].indexOf(s) > -1; },
      legs: [["hab", "09.50", "nik", "11.30"], ["nik", "12.30", "nel", "14.00"], ["nel", "15.00", "nik", "16.30"], ["nik", "17.30", "hab", "19.10"]] },
    { no: "409 · 410", ac: "L‑410", bag: 10, days: "по воскресеньям", when: function (s) { return wd(s) === 0; },
      legs: [["hab", "10.10", "nik", "12.20"], ["nik", "13.00", "her", "13.40"], ["her", "14.20", "nik", "15.00"], ["nik", "15.30", "hab", "17.30"]] },
    { no: "417 · 418", ac: "Ан‑28", bag: 10, days: "по вторникам до 24 ноября; 31 декабря", when: function (s) { return (wd(s) === 2 && s <= "2026-11-24") || s === "2026-12-31"; },
      legs: [["nik", "11.40", "her", "12.20"], ["her", "13.00", "nik", "13.40"]] },
    { no: "", ac: "Ми‑8", bag: 10, days: "пн, ср, пт", when: function (s) { return [1, 3, 5].indexOf(wd(s)) > -1; },
      legs: [["nik", "11.10", "chu", "13.30"], ["chu", "14.00", "nik", "16.20"]],
      note: "Между Хабаровском и Николаевском‑на‑Амуре — стыковочные рейсы авиакомпании‑партнёра." },
    { no: "", ac: "преимущественно Ан‑24", bag: 20, days: "пн, ср, пт", when: function (s) { return [1, 3, 5].indexOf(wd(s)) > -1; },
      legs: [["hab", "14.00", "bog", null], ["bog", null, "hab", null]],
      note: "Вылет из Хабаровска в 14.00. Время прилёта и обратного рейса в новостях не указано." },
    { no: "", ac: "L‑410", bag: 10, days: "пн и пт", when: function (s) { var w = wd(s); return w === 1 || w === 5; },
      legs: [["hab", null, "che", null], ["che", null, "hab", null]],
      note: "С ноября — на L‑410, в пути около 1 ч 20 мин. Время вылета в новостях не указано." },
    { no: "", ac: "Л‑410, со стыковкой", info: true, days: "три раза в неделю", when: function () { return true; },
      legs: [["hab", null, "nik", null], ["nik", null, "ayn", null], ["ayn", null, "nik", null], ["nik", null, "hab", null]],
      note: "Три рейса в неделю со стыковкой в Николаевске‑на‑Амуре, самолёты «Авроры» и «ХабАвиа». Дни и время в новостях не указаны — смотрите расписание авиакомпании." }
  ];
  var T = [["hab", "nik", 10000, 5000, 100], ["hab", "ohk", 13280, 6640, 132], ["hab", "nel", 12730, 6365, 127], ["hab", "kms", 4650, 2325, 47], ["hab", "bog", 6730, 3365, 67], ["hab", "ayn", 12510, 6255, 125], ["hab", "chu", 11000, 5500, 110], ["hab", "her", 8920, 4460, 89], ["kms", "nik", 6366, 3183, 64], ["nik", "ohk", 9714, 4857, 97], ["nik", "ayn", 6120, 3060, 61], ["nik", "chu", 5754, 2877, 58], ["nik", "her", 1716, 858, 17], ["nik", "nel", 5092, 2546, 51], ["nik", "pos", 3980, 1990, 40], ["her", "pos", 3368, 1684, 34], ["hab", "pos", 6200, 3100, 62], ["ayn", "nel", 3150, 1575, 32], ["hab", "che", 5800, 2900, 58], ["kms", "her", 4650, 2325, 47], ["kms", "bog", 4650, 2325, 47], ["kms", "chu", 6510, 3255, 65]];
  function fare(a, b) { for (var i = 0; i < T.length; i++) if ((T[i][0] === a && T[i][1] === b) || (T[i][0] === b && T[i][1] === a)) return T[i]; return null; }
  var rub = function (n) { return n.toLocaleString("ru-RU").replace(/\s/g, " ") + " ₽"; };
  var MIN = "2026-11-01", MAX = "2026-12-31";
  function iso(dt) { return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0"); }
  function addDays(s, n) { var p = s.split("-"), dt = new Date(+p[0], p[1] - 1, +p[2] + n); return iso(dt); }
  var today = iso(new Date()), DEF = today < MIN ? MIN : today > MAX ? MAX : today;

  /* поиск: прямой путь внутри одного рейса; Хабаровск → Чумикан через стыковку партнёра */
  function search(a, b, s) {
    var out = [];
    F.forEach(function (f) {
      if (!f.when(s)) return;
      for (var i = 0; i < f.legs.length; i++) if (f.legs[i][0] === a) for (var j = i; j < f.legs.length; j++) if (f.legs[j][2] === b) { out.push({ f: f, legs: f.legs.slice(i, j + 1) }); return; }
    });
    if (!out.length && ((a === "hab" && b === "chu") || (a === "chu" && b === "hab"))) return search(a === "hab" ? "nik" : a, b === "hab" ? "nik" : b, s).map(function (r) { r.partner = true; return r; });
    return out;
  }
  function dests(a) {
    var set = {};
    F.forEach(function (f) { for (var i = 0; i < f.legs.length; i++) if (f.legs[i][0] === a) for (var j = i; j < f.legs.length; j++) set[f.legs[j][2]] = 1; });
    if (a === "hab") set.chu = 1; if (a === "chu") set.hab = 1; delete set[a];
    return Object.keys(set);
  }
  var ORIG = ["hab", "nik", "ohk", "nel", "ayn", "chu", "her", "bog", "che"];

  /* ---------- табло: перелистывание символов (механика split-flap из 21st.dev, без React) ---------- */
  var POOL = "0123456789АБВГДЕКЛМНОПРСТХЧ";
  function flap(el, text) {
    if (REDUCED || KIT.still || !el.isConnected) { el.textContent = text; return; }
    el.textContent = ""; el.setAttribute("aria-label", text); var done = 0, len = text.replace(/[  ·.‑-]/g, "").length; if (!len) { el.textContent = text; return; }
    text.split("").forEach(function (ch, i) {
      var s = d.createElement("span"); s.className = "flap"; s.setAttribute("aria-hidden", "true"); el.appendChild(s);
      if (ch === " " || ch === " " || /[·.‑-]/.test(ch)) { s.textContent = ch; return; }
      var n = 4 + (i % 4), k = 0;
      (function step() { s.textContent = k < n ? POOL[(Math.random() * POOL.length) | 0] : ch; if (k++ < n) setTimeout(step, 50); else if (++done === len) { el.textContent = text; el.removeAttribute("aria-label"); } })();
    });
  }

  /* ---------- форма-вопрос в первом экране ---------- */
  var qFrom = $("#qFrom"), qTo = $("#qTo"), qDate = $("#qDate");
  function opts(sel, keys, cur) { sel.innerHTML = keys.map(function (k) { return '<option value="' + k + '"' + (k === cur ? " selected" : "") + ">" + C[k] + "</option>"; }).join(""); }
  function showVal(sel, animate) { var v = sel.closest(".pf").querySelector(".pf-v"), t = C[sel.value].replace(/‑/g, "-"); if (animate) flap(v, t); else v.textContent = t; }
  function setRoute(a, b, animate) {
    opts(qFrom, ORIG, a); var ds = dests(a); if (ds.indexOf(b) < 0) b = ds[0]; opts(qTo, ds, b);
    showVal(qFrom, animate); showVal(qTo, animate); updMeta();
  }
  function updMeta() {
    var t = fare(qFrom.value, qTo.value), r = search(qFrom.value, qTo.value, qDate.value || DEF).filter(function (x) { return !x.f.info; });
    $("#qFare").textContent = t ? rub(t[2]) : "—";
    $("#qCount").textContent = r.length ? String(r.length) : "нет";
  }
  qDate.min = MIN; qDate.value = DEF;
  setRoute("hab", "ohk", false);
  qFrom.addEventListener("change", function () { setRoute(qFrom.value, qTo.value, true); });
  qTo.addEventListener("change", function () { showVal(qTo, true); updMeta(); });
  qDate.addEventListener("change", function () { if (!qDate.value) qDate.value = DEF; if (qDate.value < MIN) qDate.value = MIN; if (qDate.value > MAX) qDate.value = MAX; updMeta(); });
  $(".swap").addEventListener("click", function () {
    var a = qFrom.value, b = qTo.value; if (ORIG.indexOf(b) < 0) return;
    this.classList.toggle("spin"); setRoute(b, a, true);
  });
  $("#ask").addEventListener("submit", function (e) { e.preventDefault(); sel = qDate.value || DEF; render(true); go("#flights"); });

  function go(h) { var t = $(h); if (!t) return; if (KIT.lenis) KIT.lenis.scrollTo(t, { offset: -70 }); else t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); }

  /* ---------- рейсы на день ---------- */
  var sel = DEF, list = $("#flList"), strip = $("#dStrip");
  var MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"], WD = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
  function human(s) { var p = s.split("-"); return +p[2] + " " + MON[p[1] - 1] + ", " + ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"][wd(s)]; }
  function buildStrip() {
    var h = "", s = MIN;
    while (s <= MAX) { var p = s.split("-"); h += '<button type="button" class="day" data-day="' + s + '" aria-pressed="false" aria-label="' + human(s) + '"><span>' + WD[wd(s)] + "</span><b>" + +p[2] + "</b><span>" + MON[p[1] - 1].slice(0, 3) + "</span><i></i></button>"; s = addDays(s, 1); }
    strip.innerHTML = h;
  }
  function markStrip() {
    $$(".day", strip).forEach(function (b) {
      var s = b.dataset.day, has = search(qFrom.value, qTo.value, s).some(function (x) { return !x.f.info; });
      b.classList.toggle("has", has); b.setAttribute("aria-pressed", s === sel);
    });
    var cur = $('.day[aria-pressed="true"]', strip); if (cur) strip.scrollTo({ left: cur.offsetLeft - strip.clientWidth / 2 + cur.clientWidth / 2, behavior: REDUCED ? "auto" : "smooth" });
  }
  strip.addEventListener("click", function (e) { var b = e.target.closest(".day"); if (!b) return; sel = qDate.value = b.dataset.day; updMeta(); render(true); });
  $$(".d-nav").forEach(function (b) { b.addEventListener("click", function () { strip.scrollBy({ left: +b.dataset.d * strip.clientWidth * .8, behavior: REDUCED ? "auto" : "smooth" }); }); });

  function nm(k) { return C[k].replace(/‑/g, "-"); }
  function legHTML(l, sub) {
    return '<div class="leg' + (sub ? " is-sub" : "") + '"><div class="leg-p"><span class="leg-t" data-fl="' + (l[1] || "") + '">' + (l[1] || "") + '</span><span class="leg-c">' + nm(l[0]) + '</span></div><i class="leg-line" aria-hidden="true"></i><div class="leg-p"><span class="leg-t" data-fl="' + (l[3] || "") + '">' + (l[3] || "") + '</span><span class="leg-c">' + nm(l[2]) + "</span></div></div>";
  }
  function pathOf(L) { return [L[0][0]].concat(L.map(function (l) { return l[2]; })).map(nm).join(" — "); }
  function render(animate) {
    var a = qFrom.value, b = qTo.value, res = search(a, b, sel), t = fare(a, b);
    $("#flTitle").textContent = C[a] + " → " + C[b];
    markStrip();
    if (!res.length) {
      var next = null, s = addDays(sel, 1);
      while (s <= MAX && !next) { if (search(a, b, s).some(function (x) { return !x.f.info; })) next = s; s = addDays(s, 1); }
      list.innerHTML = '<div class="fl-empty">На&nbsp;' + human(sel) + " рейсов по&nbsp;этому направлению нет." + (next ? ' Ближайший — <button type="button" class="link" data-jump="' + next + '"><b>' + human(next) + "</b></button>." : " До&nbsp;конца опубликованного расписания рейсов не&nbsp;найдено — уточните в&nbsp;кассах.") + "</div>";
      return;
    }
    list.innerHTML = res.map(function (r) {
      var L = r.legs, first = L[0], last = L[L.length - 1], f = r.f, bag = f.bag ? f.bag + " кг багажа" : "";
      var main = legHTML([first[0], first[1], last[2], last[3]]);
      var timed = L.some(function (l) { return l[1] && l[3]; });
      var subs = L.length > 1 ? (timed ? '<p class="bp-note">С&nbsp;посадкой:</p>' + L.map(function (l) { return legHTML(l, true); }).join("") : '<p class="bp-path">Маршрут: ' + pathOf(L) + "</p>") : "";
      var notes = [f.note, r.partner ? "До Николаевска‑на‑Амуре и обратно — стыковочный рейс авиакомпании‑партнёра." : ""].filter(Boolean).map(function (n) { return '<p class="bp-note">' + n + "</p>"; }).join("");
      return '<article class="bp' + (f.info ? " bp--info" : "") + '"><div class="bp-main"><div class="bp-top"><span class="bp-no">' + (f.no ? 'Рейс <b data-fl="' + f.no + '">' + f.no + "</b>" : "<b>" + (f.ac === "Ми‑8" ? "Вертолёт Ми‑8" : C[a] + " — " + C[b]) + "</b>") + '</span><span class="bp-ac">' + [f.ac !== "Ми‑8" ? f.ac : "", f.days].filter(Boolean).join(" · ") + "</span></div>" +
        '<div class="bp-legs">' + main + subs + "</div>" + notes + "</div>" +
        '<div class="bp-stub"><div class="bp-fare"><span>Тариф, взрослый</span><b class="num">' + (t ? rub(t[2]) : "—") + "</b><small>" + (t ? "ребёнок 2–12 лет " + rub(t[3]) : "тариф уточняйте") + (bag ? " · " + bag : "") + '</small></div><a class="btn btn--go" href="' + BUY + '" data-cur="Купить"><span class="roll">Купить билет</span></a></div></article>';
    }).join("");
    rolls(list);
    if (animate) $$("[data-fl]", list).forEach(function (el) { flap(el, el.dataset.fl); });
    if (animate && G && !REDUCED) G.from($$(".bp", list), { y: 26, autoAlpha: 0, duration: .7, stagger: .09, ease: "power3.out" });
  }
  list.addEventListener("click", function (e) { var j = e.target.closest("[data-jump]"); if (j) { sel = qDate.value = j.dataset.jump; updMeta(); render(true); } });
  buildStrip(); render(false);

  /* ---------- кнопки: перекат текста и заливка из точки входа ---------- */
  function rolls(r) { $$(".roll", r).forEach(function (el) { if (el.dataset.done) return; el.dataset.done = 1; var t = el.textContent; el.innerHTML = "<span>" + t + '</span><span aria-hidden="true">' + t + "</span>"; }); }
  rolls();
  d.addEventListener("pointerover", function (e) { var b = e.target.closest && e.target.closest(".btn"); if (!b || b.contains(e.relatedTarget)) return; var r = b.getBoundingClientRect(); b.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%"); b.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%"); });

  /* ---------- карта маршрутов ---------- */
  var P = { hab: [135.07, 48.48], kms: [137.0, 50.55], nik: [140.73, 53.14], ohk: [143.24, 59.36], ayn: [138.17, 56.45], nel: [136.2, 57.65], chu: [135.31, 54.72], her: [137.0, 52.1], bog: [140.45, 52.38], che: [133.03, 51.12], sov: [140.29, 48.97] };
  var xy = function (k) { return [(P[k][0] - 131.5) * 60, (60.3 - P[k][1]) * 100]; };
  var NS = "http://www.w3.org/2000/svg", chart = $("#chart");
  function el(tag, at, par) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; }
  var grat = $("#grat");
  for (var lat = 49; lat <= 59; lat += 2) { var y = (60.3 - lat) * 100; el("line", { x1: 0, x2: 870, y1: y, y2: y }, grat); el("text", { x: 4, y: y - 6 }, grat).textContent = lat + "° с. ш."; }
  for (var lon = 133; lon <= 145; lon += 3) { var x = (lon - 131.5) * 60; el("line", { x1: x, x2: x, y1: 0, y2: 1250 }, grat); el("text", { x: x + 6, y: 1240 }, grat).textContent = lon + "° в. д."; }
  var ROUTES = [["hab", "nik"], ["hab", "ohk"], ["hab", "nel"], ["hab", "ayn"], ["hab", "chu"], ["hab", "her"], ["hab", "bog"], ["hab", "che"], ["nik", "ohk"], ["nik", "nel"], ["nik", "ayn"], ["nik", "chu"], ["nik", "her"]];
  var arcs = $("#arcs"), arcEls = ROUTES.map(function (r, i) {
    var a = xy(r[0]), b = xy(r[1]), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), k = .16 * (r[0] === "nik" ? -1 : 1);
    var cx = (a[0] + b[0]) / 2 - dy / len * len * k, cy = (a[1] + b[1]) / 2 + dx / len * len * k;
    var p = el("path", { d: "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + " Q" + cx.toFixed(1) + " " + cy.toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1), class: "arc" + (r[0] === "nik" ? " n" : ""), id: "arc" + i }, arcs);
    p.dataset.a = r[0]; p.dataset.b = r[1]; return p;
  });
  var pts = $("#pts"), LBL = { ohk: [-16, -18, "end"], hab: [18, 38, "start"], che: [-8, 42, "start"], sov: [18, 9, "start"], bog: [16, 38, "start"], her: [-16, 38, "end"], kms: [16, 9, "start"], nik: [18, 10, "start"] };
  Object.keys(P).forEach(function (k) {
    var c = xy(k), g = el("g", { class: "pt" + (k === "hab" || k === "nik" ? " hub" : "") + (k === "sov" ? " air" : ""), "data-k": k, transform: "translate(" + c[0].toFixed(1) + " " + c[1].toFixed(1) + ")" }, pts);
    if (k === "sov") el("rect", { x: -7, y: -7, width: 14, height: 14, rx: 2 }, g);
    else { el("circle", { class: "pulse", r: 9 }, g); el("circle", { class: "dot", r: k === "hab" || k === "nik" ? 10 : 7 }, g); }
    var o = LBL[k] || [16, 10, "start"]; el("text", { x: o[0], y: o[1], "text-anchor": o[2] }, g).textContent = k === "sov" ? "Сов. Гавань" : (SHORT[k] || C[k]);
  });
  var INFO = {
    nik: ["Л‑410, Ан‑24", "Второй узел сети: рейсы 401/402, 409/410, 415/416, 419/420 идут с посадкой здесь. Аэропорт Николаевск‑на‑Амуре — в составе предприятия."],
    ohk: ["Ан‑24", "Ежедневно рейсы 401 и 402, дополнительно 419 и 420 по датам. Около 100 т продуктов и лекарств завезено в 2026 году по субсидированным тарифам."],
    nel: ["Л‑410, Ан‑24", "Рейсы 415 и 416 по пятницам и ещё два раза в месяц по понедельникам."],
    ayn: ["Л‑410", "Три раза в неделю со стыковкой в Николаевске‑на‑Амуре. Аян — Нелькан до ноября, перерыв до февраля."],
    chu: ["Л‑410; в ноябре–декабре Ми‑8", "Из Николаевска‑на‑Амуре по понедельникам, средам и пятницам."],
    her: ["L‑410; из Николаевска — Ан‑28", "До трёх рейсов в неделю: один из Хабаровска, два из Николаевска‑на‑Амуре."],
    bog: ["Л‑410, Ан‑24", "Три раза в неделю — пн, ср, пт, вылет из Хабаровска в 14.00."],
    che: ["Л‑410 и Ми‑8", "Два рейса в неделю — пн и пт. С ноября на L‑410: около 1 ч 20 мин."],
    kms: ["", "Тарифы из Комсомольска‑на‑Амуре опубликованы: Николаевск‑на‑Амуре 6 366 ₽, Херпучи и Богородское 4 650 ₽, Чумикан 6 510 ₽."],
    sov: ["", "Аэропорт Советская Гавань (Май‑Гатка) входит в состав предприятия. Телефон: +7 (42138) 4‑45‑80."]
  };
  var cities = $("#cities"), card = $("#cityCard");
  ["nik", "ohk", "nel", "ayn", "chu", "her", "bog", "che", "kms", "sov"].forEach(function (k) { var b = d.createElement("button"); b.type = "button"; b.className = "city"; b.dataset.k = k; b.setAttribute("aria-pressed", "false"); b.textContent = SHORT[k] || C[k]; cities.appendChild(b); });
  function pick(k) {
    $$(".city", cities).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.k === k); });
    chart.classList.add("focus");
    arcEls.forEach(function (p) { p.classList.toggle("hot", p.dataset.a === k || p.dataset.b === k); });
    $$(".pt", pts).forEach(function (g) { g.classList.toggle("hot", g.dataset.k === k); });
    var i = INFO[k], th = fare("hab", k), tn = k !== "nik" && fare("nik", k), from = k === "chu" ? "nik" : "hab", can = dests(from).indexOf(k) > -1;
    card.innerHTML = "<h3>" + C[k] + "</h3>" + ((th || tn || i[0]) ? '<p class="cc-row">' + (th ? "<span>из Хабаровска <b>" + rub(th[2]) + "</b></span>" : "") + (tn ? "<span>из Николаевска <b>" + rub(tn[2]) + "</b></span>" : "") + (i[0] ? "<span>" + i[0] + "</span>" : "") + "</p>" : "") + "<p>" + i[1] + "</p>" + (can ? '<button type="button" class="cc-go" data-go="' + k + '">Рейсы ' + (from === "nik" ? "из Николаевска" : "из Хабаровска") + " →</button>" : "");
  }
  cities.addEventListener("click", function (e) { var b = e.target.closest(".city"); if (b) pick(b.dataset.k); });
  pts.addEventListener("click", function (e) { var g = e.target.closest(".pt"); if (g && g.dataset.k !== "hab") pick(g.dataset.k); });
  card.addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (!b) return; var k = b.dataset.go; setRoute(k === "chu" ? "nik" : "hab", k, false); sel = qDate.value; render(true); go("#flights"); });
  pick("ohk");

  /* ---------- тарифы ---------- */
  var tBody = $("#tBody"), tF = $("#tFilter"), TK = ["", "hab", "nik", "kms", "ohk", "ayn", "nel", "chu", "her", "bog", "che", "pos"];
  tF.innerHTML = TK.map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === "") + '">' + (k ? SHORT[k] || C[k] : "Все") + "</button>"; }).join("");
  function tRender(k) {
    tBody.innerHTML = T.filter(function (r) { return !k || r[0] === k || r[1] === k; }).map(function (r) { return "<tr><td>" + C[r[0]] + '<span class="dash">—</span>' + C[r[1]] + "</td><td>" + rub(r[2]) + "</td><td>" + rub(r[3]) + "</td><td>" + r[4] + " ₽</td></tr>"; }).join("");
    if (!REDUCED) $$("tr", tBody).forEach(function (tr, i) { tr.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: i * 22, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }); });
  }
  tF.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; $$("button", tF).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); tRender(b.dataset.k); });
  tRender("");

  /* ---------- флот ---------- */
  var track = $("#fleetTrack");
  $$(".fn").forEach(function (b) { b.addEventListener("click", function () { var c = track.querySelector(".ac"); track.scrollBy({ left: +b.dataset.f * (c.clientWidth + 20), behavior: REDUCED ? "auto" : "smooth" }); }); });
  track.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); $('.fn[data-f="' + (e.key === "ArrowRight" ? 1 : -1) + '"]').click(); } });

  /* ---------- вкладки касс ---------- */
  var tabs = $$('[role="tab"]');
  function tab(t) { tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; }); }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { tab(t); });
    t.addEventListener("keydown", function (e) { var n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!n) return; var x = tabs[(i + n + tabs.length) % tabs.length]; tab(x); x.focus(); });
  });

  /* ---------- spotlight, топливо, слабовидящие ---------- */
  $$(".pc").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", e.clientX - r.left + "px"); c.style.setProperty("--y", e.clientY - r.top + "px"); }); });
  var fuel = $(".fuel"); if (fuel) { if (REDUCED) fuel.classList.add("in"); else new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { fuel.classList.add("in"); o.disconnect(); } }, { threshold: .4 }).observe(fuel); }
  var lv = $(".lv"); lv.addEventListener("click", function () { var on = root.classList.toggle("lv-on"); lv.setAttribute("aria-pressed", on); lv.textContent = on ? "Обычная версия" : "Версия для слабовидящих"; });

  /* ---------- прогресс и текущий раздел в меню ---------- */
  var bar = $(".progress i"), ticking = false;
  function onScroll() { ticking = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true }); onScroll();
  var links = $$('.nav a[href^="#"]'), runner = $(".runner");
  function mark(a) {
    links.forEach(function (l) { l.classList.toggle("is-cur", l === a); });
    if (!runner) return; if (!a || innerWidth <= 900) { runner.style.opacity = 0; return; }
    runner.style.opacity = 1; runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)";
  }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) mark(links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]); }); }, { rootMargin: "-45% 0px -50% 0px" });
  ["top", "flights", "map", "tariffs", "pax", "fleet", "services", "history", "docs", "contacts"].forEach(function (id) { var s = d.getElementById(id); if (s) io.observe(s); });

  /* ---------- курсор: стрелка‑самолётик по направлению движения ---------- */
  if (FINE && !REDUCED) (function () {
    root.classList.add("has-cur");
    var cur = $(".cur"), plane = $(".cur-plane"), tag = $(".cur-tag"), x = -50, y = -50, tx = -50, ty = -50, ang = -45, ta = -45, id = 0;
    function loop() {
      x += (tx - x) * .3; y += (ty - y) * .3; var da = ((ta - ang + 540) % 360) - 180; ang += da * .18;
      cur.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; plane.style.transform = "rotate(" + ang.toFixed(1) + "deg)";
      id = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(da) > .3 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      var dx = e.clientX - tx, dy = e.clientY - ty; if (dx * dx + dy * dy > 9) ta = Math.atan2(dy, dx) * 180 / Math.PI;
      tx = e.clientX; ty = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, field = t.closest && t.closest("input,textarea,select,.pf");
      cur.style.opacity = field ? 0 : 1;
      var h = t.closest && t.closest("[data-cur],a,button,.day,.city");
      var label = h ? (h.dataset.cur || (h.matches("a[href^='tel']") ? "Позвонить" : "")) : "";
      cur.classList.toggle("has-tag", !!label); if (label) tag.textContent = label;
      plane.style.fill = h ? "var(--green)" : "";
      cur.classList.toggle("on-dark", !!(t.closest && t.closest('[data-theme="night"]')));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { cur.style.opacity = 0; });
  })();

  /* ---------- вход hero, контрейл, параллакс иллюминатора ---------- */
  var anim = G && !REDUCED;
  if (window.MotionPathPlugin && G) G.registerPlugin(MotionPathPlugin);
  if (window.DrawSVGPlugin && G) G.registerPlugin(DrawSVGPlugin);
  if (anim) {
    var tl = G.timeline({ defaults: { ease: "power3.out" } }), first = !root.classList.contains("seen");
    try { sessionStorage.setItem("kh-seen", 1); } catch (e) {}
    $$(".h1 .ln").forEach(function (l) { l.innerHTML = '<span class="lnI" style="display:inline-block">' + l.innerHTML + "</span>"; l.style.overflow = "hidden"; l.style.paddingBottom = ".08em"; });
    G.set("[data-h], .h1", { autoAlpha: 1 });
    if (first) tl.from(".ct-perf", { scaleX: 0, duration: .45, ease: "power2.inOut" }).to(".curtain", { yPercent: -100, duration: .55, ease: "power3.inOut" }, "+=.05").set(".curtain", { display: "none" });
    else G.set(".curtain", { display: "none" });
    tl.from(".sky-bg", { opacity: .4, duration: 1.2 }, first ? "-=.3" : 0)
      .from(".ph-in", { clipPath: "inset(42% 30% 42% 30% round 200px)", duration: 1.2, ease: "expo.out" }, "<")
      .from(".ph-in img", { scale: 1.25, duration: 1.6 }, "<")
      .from(".kicker", { y: 14, autoAlpha: 0, duration: .5 }, "<.1")
      .from(".h1 .lnI", { yPercent: 110, duration: .9, stagger: .12, ease: "expo.out" }, "<.1")
      .from(".lead", { y: 18, autoAlpha: 0, duration: .6 }, "<.35")
      .from(".pass", { y: 40, autoAlpha: 0, duration: .8 }, "<.1")
      .from(".bars", { scaleX: 0, duration: .7, ease: "power2.out" }, "<.3")
      .add(function () { showVal(qFrom, true); showVal(qTo, true); }, "<")
      .from(".trust li", { y: 16, autoAlpha: 0, duration: .5, stagger: .08 }, "<.2");
    if (window.DrawSVGPlugin) G.from("#trail", { drawSVG: "0%", duration: 2.4, ease: "power2.inOut", delay: first ? .8 : .2 });
    if (FINE) {
      var img = $(".ph-in img"), qx = G.quickTo(img, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(img, "y", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -12); });
    }
    if (window.ScrollTrigger) G.to(".ph-in img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  } else G && G.set(".curtain", { display: "none" });

  /* ---------- сигнатура: дуги рисуются на прокрутке, самолёт летит в Охотск ---------- */
  var steps = $$(".ms"), plane = $("#mplane"), longArc = arcEls[1];
  function stepOn(n) { steps.forEach(function (s, i) { s.classList.toggle("is-on", i <= n); }); }
  var mm = G && G.matchMedia ? G.matchMedia() : null;
  if (anim && window.ScrollTrigger && window.DrawSVGPlugin && window.MotionPathPlugin && mm) {
    mm.add("(min-width: 901px)", function () {
      chart.classList.remove("focus"); stepOn(-1);
      var hab = arcEls.filter(function (p) { return p.dataset.a === "hab"; }), nik = arcEls.filter(function (p) { return p.dataset.a === "nik"; });
      var tl2 = G.timeline({ scrollTrigger: { trigger: ".map", start: "top top", end: "+=170%", pin: true, scrub: .8, onLeave: function () { pick("ohk"); }, onEnterBack: function () { chart.classList.remove("focus"); } } });
      tl2.from(".pt:not(.hub)", { scale: 0, transformOrigin: "50% 50%", stagger: .02, duration: .3 }, 0)
        .add(function () { stepOn(0); }, .05)
        .from(hab, { drawSVG: "0%", stagger: .06, duration: .5, ease: "none" }, .05)
        .add(function () { stepOn(tl2.scrollTrigger && tl2.scrollTrigger.direction < 0 ? 0 : 1); }, 1)
        .from(nik, { drawSVG: "0%", stagger: .06, duration: .45, ease: "none" }, 1)
        .add(function () { stepOn(tl2.scrollTrigger && tl2.scrollTrigger.direction < 0 ? 1 : 2); }, 1.6)
        .fromTo(plane, { autoAlpha: 0 }, { autoAlpha: 1, duration: .1 }, 1.6)
        .to(plane, { motionPath: { path: longArc, align: longArc, alignOrigin: [.5, .5], autoRotate: true }, duration: 1, ease: "none" }, 1.6)
        .to(".pt[data-k='ohk'] .dot, .pt[data-k='ayn'] .dot, .pt[data-k='chu'] .dot", { attr: { r: 11 }, duration: .3 }, 2.2);
      return function () { stepOn(2); };
    });
    mm.add("(max-width: 900px)", function () { stepOn(2); placePlane(); });
  } else { stepOn(2); placePlane(); }
  function placePlane() { if (G && window.MotionPathPlugin) G.set(plane, { motionPath: { path: longArc, align: longArc, alignOrigin: [.5, .5], autoRotate: true, start: .62, end: .62 } }); else plane.style.display = "none"; }
})();
