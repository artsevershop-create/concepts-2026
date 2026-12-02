/* «Отметка» — концепция сайта учебного центра. Данные вымышленные. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var KIT = window.KIT || {}, REDUCED = !!KIT.REDUCED, FINE = !!KIT.FINE, G = window.gsap;
  var rub = function (n) { return Math.round(n).toLocaleString("ru-RU") + " ₽"; };

  /* ---------- данные ---------- */
  var DIRS = { ot: "Охрана труда", h: "Высота", lift: "Грузоподъём", mach: "Машинисты", pb: "Промбезопасность" };
  // h — часы, d — календарных дней очной части, p — цена, r — теория дистанционно, doc — документ, k — слова для поиска
  var C = [
    { id: "ot-a", dir: "ot", t: "Охрана труда: общие вопросы (программа А)", h: 16, d: 2, p: 2900, r: 1, doc: "Протокол + реестр", k: "руководители специалисты" },
    { id: "ot-b", dir: "ot", t: "Безопасные методы и приёмы работ (программа Б)", h: 16, d: 2, p: 2900, r: 1, doc: "Протокол + реестр", k: "вредные опасные факторы" },
    { id: "ot-fa", dir: "ot", t: "Первая помощь пострадавшим", h: 8, d: 1, p: 2400, r: 0, doc: "Протокол + реестр", k: "сердечно-лёгочная реанимация манекен" },
    { id: "ot-siz", dir: "ot", t: "Применение средств индивидуальной защиты", h: 4, d: 1, p: 1200, r: 1, doc: "Протокол + реестр", k: "сиз" },
    { id: "h-1", dir: "h", t: "Работы на высоте: 1 группа", h: 24, d: 3, p: 6500, r: 0, doc: "Удостоверение + реестр", k: "высотники бригада" },
    { id: "h-2", dir: "h", t: "Работы на высоте: 2 группа", h: 24, d: 3, p: 7500, r: 0, doc: "Удостоверение + реестр", k: "мастера бригадиры" },
    { id: "h-3", dir: "h", t: "Работы на высоте: 3 группа", h: 40, d: 5, p: 9800, r: 0, doc: "Удостоверение + реестр", k: "ответственные наряд-допуск" },
    { id: "l-strop", dir: "lift", t: "Стропальщик", h: 112, d: 14, p: 18000, r: 0, doc: "Свидетельство о профессии", k: "строповка грузы" },
    { id: "l-lulka", dir: "lift", t: "Рабочий люльки подъёмника", h: 72, d: 9, p: 14000, r: 0, doc: "Свидетельство о профессии", k: "вышка подъёмник" },
    { id: "l-otv", dir: "lift", t: "Ответственный за безопасное производство работ с ПС", h: 72, d: 9, p: 12500, r: 1, doc: "Удостоверение", k: "подъёмные сооружения краны" },
    { id: "m-kran", dir: "mach", t: "Машинист автомобильного крана", h: 320, d: 40, p: 46000, r: 0, doc: "Свидетельство + удостоверение", k: "автокран крановщик категория C" },
    { id: "m-exc", dir: "mach", t: "Машинист экскаватора", h: 320, d: 40, p: 42000, r: 0, doc: "Свидетельство + удостоверение", k: "спецтехника" },
    { id: "m-pogr", dir: "mach", t: "Водитель погрузчика", h: 160, d: 20, p: 24000, r: 0, doc: "Свидетельство + удостоверение", k: "вилочный склад" },
    { id: "pb-a1", dir: "pb", t: "Промбезопасность А.1: общие требования", h: 40, d: 5, p: 9000, r: 1, doc: "Подготовка к аттестации", k: "ростехнадзор аттестация" },
    { id: "pb-b2", dir: "pb", t: "Промбезопасность Б.2: нефтегазодобыча", h: 40, d: 5, p: 9500, r: 1, doc: "Подготовка к аттестации", k: "месторождение нефть газ" },
    { id: "pb-b9", dir: "pb", t: "Промбезопасность Б.9: подъёмные сооружения", h: 40, d: 5, p: 9500, r: 1, doc: "Подготовка к аттестации", k: "краны подъёмники" }
  ];
  var byId = {}; C.forEach(function (c) { byId[c.id] = c; });

  /* потоки — от понедельника следующей недели, чтобы концепция не устаревала */
  var now = new Date(); now.setHours(0, 0, 0, 0);
  var base = new Date(now); base.setDate(now.getDate() + ((8 - now.getDay()) % 7 || 7));
  var S = [];
  C.forEach(function (c, ci) {
    var every = c.d >= 14 ? 4 : c.d >= 5 ? 2 : 1, shift = ci % every, wd = c.d <= 2 ? (ci % 3) * 2 : 0;
    for (var w = shift; w < 12; w += every) {
      var st = new Date(base); st.setDate(base.getDate() + w * 7 + wd);
      var en = new Date(st); en.setDate(st.getDate() + c.d - 1);
      var free = 12 - ((ci * 5 + w * 3) % 12); if (free > 9) free -= 4;
      S.push({ id: c.id + "-" + w, c: c, s: st, e: en, free: Math.max(1, free) });
    }
  });
  S.sort(function (a, b) { return a.s - b.s || a.c.t.localeCompare(b.c.t); });
  var nextOf = function (cid) { for (var i = 0; i < S.length; i++) if (S[i].c.id === cid) return S[i]; };

  var fmtD = function (x, o) { return x.toLocaleDateString("ru-RU", o || { day: "numeric", month: "short" }).replace(" г.", ""); };
  function range(s) {
    if (s.c.d === 1) return fmtD(s.s, { day: "numeric", month: "long" });
    if (s.c.d > 7) return "с " + fmtD(s.s, { day: "numeric", month: "long" });
    return s.s.getMonth() === s.e.getMonth() ? s.s.getDate() + "–" + fmtD(s.e) : fmtD(s.s) + " – " + fmtD(s.e);
  }
  var len = function (c) { return c.d > 7 ? Math.round(c.d / 5) + " нед." : c.d === 1 ? "1 день" : c.d + (c.d < 5 ? " дня" : " дней"); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); };

  /* ---------- каталог ---------- */
  var cards = $("[data-cards]"), dir = "all", q = "", remote = false;
  function renderCards() {
    var norm = function (s) { return s.toLowerCase().replace(/ё/g, "е"); }, nq = norm(q.trim());
    var list = C.filter(function (c) {
      return (dir === "all" || c.dir === dir) && (!remote || c.r) && (!nq || norm(c.t + " " + c.k + " " + DIRS[c.dir]).indexOf(nq) > -1);
    });
    cards.innerHTML = list.map(function (c, k) {
      var n = nextOf(c.id), title = esc(c.t);
      if (nq) { var i = norm(c.t).indexOf(nq); if (i > -1) title = esc(c.t.slice(0, i)) + "<mark>" + esc(c.t.slice(i, i + nq.length)) + "</mark>" + esc(c.t.slice(i + nq.length)); }
      return '<li class="card is-in" style="--k:' + k + '" data-cur="Записаться">' +
        '<p class="card__dir"><span>' + DIRS[c.dir] + "</span><span>" + (c.r ? "теория онлайн" : "очно") + "</span></p>" +
        "<h3>" + title + "</h3>" +
        '<p class="card__meta"><span>' + c.h + " ч</span><span>" + len(c) + "</span><span>" + c.doc + "</span></p>" +
        '<p class="card__next">Ближайший поток: <b>' + (n ? range(n) : "по запросу") + "</b></p>" +
        '<div class="card__ft"><p class="card__price"><small>от</small>' + rub(c.p) + '</p><button type="button" class="btn card__go" data-enroll="' + c.id + '"><span>Записаться</span></button></div></li>';
    }).join("");
    $("[data-empty]").hidden = list.length > 0;
    $("[data-count-out]").textContent = "Показано " + list.length + " из " + C.length + " программ";
  }
  $$("[data-chips] .chip").forEach(function (b) {
    b.addEventListener("click", function () { dir = b.dataset.dir; $$("[data-chips] .chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); renderCards(); });
  });
  $("[data-remote]").addEventListener("change", function (e) { remote = e.target.checked; renderCards(); });
  $("[data-q]").addEventListener("input", function (e) { q = e.target.value; renderCards(); });
  renderCards();
  /* подсветка карточки за курсором */
  cards.addEventListener("pointermove", function (e) { var c = e.target.closest(".card"); if (!c) return; var r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); });

  var first = S[0]; $("[data-next]").textContent = first.c.t + " — " + range(first);

  /* ---------- расписание ---------- */
  var months = [], rowsEl = $("[data-rows]"), curM = 0, showAll = false;
  S.forEach(function (s) { var k = s.s.getFullYear() * 12 + s.s.getMonth(); if (months.indexOf(k) < 0 && months.length < 3) months.push(k); });
  var tabs = $("[data-months]");
  tabs.innerHTML = months.map(function (k, i) {
    var nm = new Date(Math.floor(k / 12), k % 12, 1).toLocaleDateString("ru-RU", { month: "long" });
    return '<button type="button" role="tab" aria-selected="' + (i === 0) + '" data-m="' + i + '">' + nm[0].toUpperCase() + nm.slice(1) + "</button>";
  }).join("");
  tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; curM = +b.dataset.m; showAll = false; $$("button", tabs).forEach(function (x) { x.setAttribute("aria-selected", x === b); }); renderRows(); });
  function renderRows() {
    var k = months[curM], list = S.filter(function (s) { return s.s.getFullYear() * 12 + s.s.getMonth() === k; }), cut = showAll ? list : list.slice(0, 8);
    rowsEl.innerHTML = cut.map(function (s, i) {
      return '<div class="sch__r is-in" role="row" style="--k:' + i + '" data-cur="Выбрать">' +
        '<span role="cell" class="sch__d">' + range(s) + "<small>" + fmtD(s.s, { weekday: "long" }) + "</small></span>" +
        '<span role="cell" class="sch__c"><b>' + esc(s.c.t) + "</b><small>" + s.c.h + " ч · " + DIRS[s.c.dir] + "</small></span>" +
        '<span role="cell" class="sch__f">' + (s.c.r ? "Теория онлайн, экзамен очно" : "Очно") + "</span>" +
        '<span role="cell" class="seats' + (s.free <= 2 ? " is-low" : "") + '" style="--s:' + ((12 - s.free) / 12).toFixed(2) + '">' + s.free + " из 12" + (s.free <= 2 ? " — почти нет" : "") + "<i></i></span>" +
        '<span role="cell"><button type="button" class="btn btn--sm" data-enroll="' + s.c.id + '" data-stream="' + s.id + '"><span>Выбрать</span></button></span></div>';
    }).join("") + (list.length > cut.length ? '<div class="sch__r" role="row"><span role="cell" style="grid-column:1/-1"><button type="button" class="btn btn--ghost btn--sm" data-more><span>Показать ещё ' + (list.length - cut.length) + "</span></button></span></div>" : "");
  }
  rowsEl.addEventListener("click", function (e) { if (e.target.closest("[data-more]")) { showAll = true; renderRows(); var r = $$(".sch__r", rowsEl)[8]; r && r.querySelector("button").focus(); } });
  renderRows();

  /* ---------- форма записи ---------- */
  var form = $("[data-reg]"), fc = $("[data-reg-c]"), fs = $("[data-reg-s]"), co = $("[data-co]");
  var optC = '<option value="">Выберите курс</option>' + Object.keys(DIRS).map(function (k) {
    return '<optgroup label="' + DIRS[k] + '">' + C.filter(function (c) { return c.dir === k; }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.t) + "</option>"; }).join("") + "</optgroup>";
  }).join("");
  fc.innerHTML = optC;
  function fillStreams(sel) {
    var list = S.filter(function (s) { return s.c.id === fc.value; }).slice(0, 4);
    fs.innerHTML = fc.value ? list.map(function (s) { return '<option value="' + s.id + '">' + range(s) + " · мест: " + s.free + "</option>"; }).join("") + '<option value="other">Другая дата — обсудим</option>' : '<option value="">Сначала выберите курс</option>';
    if (sel) fs.value = sel;
  }
  fc.addEventListener("change", function () { fillStreams(); check(fc); });
  fillStreams();
  function setWho(company) {
    co.hidden = !company; $$("input", co).forEach(function (i) { i.disabled = !company; });
    $("[data-name-l]").textContent = company ? "Контактное лицо" : "Фамилия, имя, отчество";
  }
  $$("[data-who]").forEach(function (r) { r.addEventListener("change", function () { setWho(r.value === "Компания"); }); });
  setWho(false);

  /* маска телефона +7 (XXX) XXX-XX-XX */
  var tel = $("[data-tel]");
  tel.addEventListener("input", function () {
    var v = tel.value, n = v.replace(/\D/g, ""); if (!n) { tel.value = ""; return; }
    if (v.indexOf("+7") > -1) n = v.replace("+7", "").replace(/\D/g, ""); else if (n.length > 10 && /^[78]/.test(n)) n = n.slice(1);
    if (n[0] === "8") n = n.slice(1); // привычная «восьмёрка» вместо +7
    n = n.slice(0, 10);
    var o = "+7 (" + n.slice(0, 3); if (n.length >= 3) o += ")"; if (n.length > 3) o += " " + n.slice(3, 6); if (n.length > 6) o += "-" + n.slice(6, 8); if (n.length > 8) o += "-" + n.slice(8, 10);
    tel.value = o;
  });
  tel.addEventListener("focus", function () { if (!tel.value) tel.value = "+7 ("; setTimeout(function () { var l = tel.value.length; tel.setSelectionRange(l, l); }); });
  tel.addEventListener("blur", function () { if (tel.value.replace(/\D/g, "").length <= 1) tel.value = ""; });
  tel.addEventListener("keydown", function (e) { if (e.key === "Backspace" && /\D$/.test(tel.value) && tel.value.length > 4) { e.preventDefault(); tel.value = tel.value.replace(/\d\D*$/, ""); tel.dispatchEvent(new Event("input")); } });

  /* ИНН: 10 или 12 цифр с контрольной суммой */
  function innOk(v) {
    if (!/^\d{10}$|^\d{12}$/.test(v)) return false;
    var a = v.split("").map(Number), cs = function (w) { return w.reduce(function (s, x, i) { return s + x * a[i]; }, 0) % 11 % 10; };
    if (a.length === 10) return cs([2, 4, 10, 3, 5, 9, 4, 6, 8]) === a[9];
    return cs([7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) === a[10] && cs([3, 7, 2, 4, 10, 3, 5, 9, 4, 6, 8]) === a[11];
  }
  window.__innOk = innOk; // для проверки в qa
  var RULES = {
    "Курс": function (v) { return v ? "" : "Выберите курс"; },
    "Поток": function (v) { return v ? "" : "Выберите поток"; },
    "Имя": function (v) { v = v.trim(); return !v ? "Как к вам обращаться?" : !/^[А-ЯЁа-яёA-Za-z][А-ЯЁа-яёA-Za-z .'-]+$/.test(v) ? "Только буквы, пробелы и дефис" : (!co.hidden ? "" : v.split(/\s+/).length < 2 ? "Нужны фамилия и имя — так они попадут в удостоверение" : ""); },
    "Телефон": function (v) { var n = v.replace(/\D/g, ""); return !n ? "Нужен телефон, чтобы подтвердить поток" : n.length < 11 ? "Не хватает цифр: формат +7 (900) 000-00-00" : ""; },
    "Почта": function (v) { return v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "Проверьте адрес: пример name@mail.ru" : ""; },
    "Организация": function (v) { return v.trim().length < 3 ? "Укажите название организации" : ""; },
    "ИНН": function (v) { v = v.trim(); return !v ? "Нужен ИНН для договора" : !/^\d+$/.test(v) ? "Только цифры" : !(v.length === 10 || v.length === 12) ? "ИНН — 10 цифр для организации или 12 для ИП" : !innOk(v) ? "Контрольная цифра не сходится — проверьте ИНН" : ""; },
    "Слушателей": function (v) { v = +v; return !(v >= 1 && v <= 200) ? "От 1 до 200 человек" : ""; }
  };
  function check(el) {
    var f = el.closest(".field"), rule = RULES[el.name]; if (!f || !rule || el.disabled) return true;
    var m = rule(el.value); f.classList.toggle("is-bad", !!m); f.classList.toggle("is-ok", !m && !!el.value);
    el.setAttribute("aria-invalid", !!m); var e = $(".err", f); e.textContent = m;
    if (!e.id) e.id = "err-" + Math.random().toString(36).slice(2, 8); el.setAttribute("aria-describedby", e.id);
    return !m;
  }
  form.addEventListener("focusout", function (e) { if (e.target.name && e.target.value) check(e.target); });
  form.addEventListener("input", function (e) { var f = e.target.closest(".field"); if (f && f.classList.contains("is-bad")) check(e.target); });
  var agree = form.elements.agree, agreeErr = $(".err--agree", form);
  agree.addEventListener("change", function () { if (agree.checked) agreeErr.textContent = ""; });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = $$("input,select", form).filter(function (el) { return !check(el); });
    if (!agree.checked) { agreeErr.textContent = "Нужно согласие, иначе мы не сможем записать вас"; bad.push(agree); }
    if (bad.length) { bad[0].focus(); return; }
    var dl = $("[data-sum]", form); dl.textContent = "";
    new FormData(form).forEach(function (v, k) {
      if (k === "agree" || !String(v).trim()) return;
      if (k === "Курс") v = byId[v].t; if (k === "Поток") v = v === "other" ? "другая дата" : fs.options[fs.selectedIndex].text;
      var a = d.createElement("dt"), b = d.createElement("dd"); a.textContent = k; b.textContent = v; dl.append(a, b);
    });
    form.classList.add("sent"); var done = $(".done", form); done.focus({ preventScroll: true });
    if (KIT.lenis) KIT.lenis.scrollTo(form, { offset: -90 }); else form.scrollIntoView({ block: "start", behavior: REDUCED ? "auto" : "smooth" });
  });
  $("[data-again]").addEventListener("click", function () { form.reset(); setWho(false); fillStreams(); $$(".field", form).forEach(function (f) { f.classList.remove("is-bad", "is-ok"); }); $$(".err", form).forEach(function (e) { e.textContent = ""; }); form.classList.remove("sent"); fc.focus(); });

  /* «Записаться» из каталога и расписания */
  function enroll(cid, sid, company, n) {
    fc.value = cid; fillStreams(sid); check(fc);
    if (company) { var r = $$("[data-who]")[1]; r.checked = true; setWho(true); form.elements["Слушателей"].value = n; }
    var t = $("#zapis");
    if (KIT.lenis) KIT.lenis.scrollTo(t, { offset: -70, onComplete: function () { form.elements["Имя"].focus({ preventScroll: true }); } });
    else { t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); setTimeout(function () { form.elements["Имя"].focus({ preventScroll: true }); }, REDUCED ? 0 : 700); }
  }
  d.addEventListener("click", function (e) { var b = e.target.closest("[data-enroll]"); if (b) enroll(b.dataset.enroll, b.dataset.stream); });

  /* ---------- калькулятор для компаний ---------- */
  var cc = $("[data-calc-c]"), cn = $("[data-calc-n]"), sum = $("[data-calc-sum]"), shown = 0;
  cc.innerHTML = optC.replace('<option value="">Выберите курс</option>', ""); cc.value = "h-2";
  function calc() {
    var n = Math.max(1, Math.min(60, Math.round(+cn.value) || 1)), c = byId[cc.value], disc = n >= 10 ? .15 : n >= 5 ? .1 : 0, total = c.p * n * (1 - disc);
    $("[data-calc-note]").textContent = (disc ? "Скидка " + disc * 100 + " % за группу · " : "От 5 человек — скидка 10 % · ") + (n >= 6 ? "можно выездом на объект" : "выезд — от 6 человек");
    if (G && !REDUCED) { var o = { v: shown }; G.to(o, { v: total, duration: .6, ease: "power3.out", onUpdate: function () { sum.textContent = rub(o.v); } }); } else sum.textContent = rub(total);
    shown = total;
  }
  cc.addEventListener("change", calc); cn.addEventListener("input", calc);
  cn.addEventListener("blur", function () { cn.value = Math.max(1, Math.min(60, Math.round(+cn.value) || 1)); calc(); });
  $$("[data-calc-d]").forEach(function (b) { b.addEventListener("click", function () { cn.value = Math.max(1, Math.min(60, (+cn.value || 0) + +b.dataset.calcD)); calc(); }); });
  calc();
  $("[data-calc-go]").addEventListener("click", function (e) { e.preventDefault(); enroll(cc.value, null, true, cn.value); });

  /* ---------- кнопка «остановить анимацию» ---------- */
  var still = $("[data-still]");
  still.addEventListener("click", function () { KIT.still = !KIT.still; root.classList.toggle("still", KIT.still); still.textContent = KIT.still ? "Включить анимацию" : "Остановить анимацию"; if (G) G.globalTimeline.paused(KIT.still); d.dispatchEvent(new Event("kit:still")); });

  /* моб. кнопка прячется у формы */
  var mb = $(".mbar"); if (mb && window.KIT && KIT.onView) KIT.onView($("#zapis"), function (v) { mb.classList.toggle("is-away", v); });

  /* ---------- рейка высоты (прогресс) ---------- */
  var alt = $(".alt"), altB = $(".alt__mk b"), tick = false;
  function prog() { tick = false; var p = Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)); alt.style.setProperty("--p", p.toFixed(4)); alt.classList.toggle("is-off", scrollY < innerHeight * .6); altB.textContent = "+" + (p * 12).toFixed(1).replace(".", ","); }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(prog); } }, { passive: true }); prog();

  /* ---------- курсор-визир ---------- */
  if (FINE && !REDUCED) {
    root.classList.add("has-cur");
    var cur = $(".cur"), lab = $("span", cur), x = -99, y = -99, tx = -99, ty = -99, cid = 0;
    var mv = function () { x += (tx - x) * .25; y += (ty - y) * .25; cur.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; cid = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(mv) : 0; };
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; if (!cid) cid = requestAnimationFrame(mv);
      var t = e.target.closest ? e.target.closest("[data-cur]") : null;
      cur.classList.toggle("is-on", !!t); if (t) lab.textContent = t.dataset.cur;
      cur.classList.toggle("is-link", !t && !!(e.target.closest && e.target.closest("a,button,summary,label,select,input")));
    }, { passive: true });
  }

  /* ---------- hero: шкала и вход ---------- */
  var tk = "", i; for (i = 0; i <= 60; i++) { var yy = 600 - i * 10, w = i % 10 === 0 ? 22 : i % 5 === 0 ? 14 : 7; tk += "M0 " + yy + "h" + w; }
  var ticks = $(".hero__ticks"); ticks.setAttribute("d", tk + "M0 0V600");
  var mk = $(".hero__mk"), mkB = $("b", mk), scale = $(".hero__scale");
  $$(".hero__h .ln").forEach(function (l) { l.innerHTML = '<span class="lni" style="display:block">' + l.innerHTML + "</span>"; l.style.overflow = "hidden"; l.style.paddingBottom = ".08em"; l.style.marginBottom = "-.08em"; });

  if (G && !REDUCED) {
    var H = function () { return scale.clientHeight * .82; }, m = { v: 0 };
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__bg img", { scale: 1.18, opacity: 0, duration: 2.2, ease: "power2.out" }, 0)
      .fromTo(ticks, { strokeDasharray: 2400, strokeDashoffset: 2400 }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, .1)
      .to(m, { v: 12, duration: 2.2, ease: "power3.inOut", onUpdate: function () { mk.style.transform = "translateY(" + (50 - m.v / 12 * H() / mk.offsetHeight * 100) + "%)"; mkB.textContent = "+" + m.v.toFixed(3).replace(".", ","); } }, .3)
      .from(".hero__tag", { y: 16, opacity: 0, duration: .8 }, .35)
      .from(".hero__h .lni", { yPercent: 110, duration: 1.1, stagger: .12 }, .45)
      .from(".hero__lead", { y: 20, opacity: 0, duration: .9 }, 1.1)
      .from(".hero__cta .btn", { y: 20, opacity: 0, duration: .8, stagger: .08 }, 1.3)
      .from(".hero__trust li", { y: 14, opacity: 0, duration: .7, stagger: .08 }, 1.55)
      .from(".hero__next", { x: 30, opacity: 0, duration: .9 }, 1.7);
    // тихая жизнь: медленный наезд камеры
    G.to(".hero__bg img", { scale: 1.06, duration: 60, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.2 });
    addEventListener("resize", function () { mk.style.transform = "translateY(" + (50 - H() / mk.offsetHeight * 100) + "%)"; });
  } else {
    mk.style.transform = "translateY(calc(50% - " + scale.clientHeight * .82 + "px))"; mkB.textContent = "+12,000";
  }

  /* ---------- бегущая строка: скорость от прокрутки ---------- */
  var row = $(".tape__row");
  if (G && !REDUCED) {
    var pos = 0, vel = 0, lastY = scrollY;
    G.ticker.add(function () {
      if (KIT.still) return;
      var dy = scrollY - lastY; lastY = scrollY; vel += (dy * .25 - vel) * .1;
      pos -= .6 + Math.abs(vel); var half = row.scrollWidth / 2; if (-pos > half) pos += half;
      row.style.transform = "translateX(" + pos.toFixed(1) + "px) skewX(" + Math.max(-10, Math.min(10, -vel * .6)).toFixed(2) + "deg)";
    });
  }

  /* ---------- сцена «путь ученика» ---------- */
  var path = $(".path"), idc = $("[data-idc]"), lis = $$("[data-steps] li"), rows = $$(".idc__rows>div"), dayEl = $("[data-day]"), DAYS = [0, 0, 1, 3, 4, 5], cur0 = -1;
  var dots = d.createElement("div"); dots.className = "path__dots"; dots.setAttribute("aria-hidden", "true");
  dots.innerHTML = lis.map(function (_, k) { return '<button type="button" tabindex="-1" data-go="' + k + '"></button>'; }).join(""); $("[data-steps]").after(dots);
  function setStep(n, p) {
    if (p != null) { path.style.setProperty("--p", p.toFixed(4)); idc.style.setProperty("--th", Math.max(0, Math.min(1, p * 6 - 2)).toFixed(3)); }
    if (n === cur0) return; cur0 = n;
    lis.forEach(function (li, k) { li.classList.toggle("is-on", k === n); li.classList.toggle("is-done", k < n); $("button", li).setAttribute("aria-current", k === n ? "step" : "false"); });
    rows.forEach(function (r, k) { r.classList.toggle("is-on", k <= n); r.classList.toggle("is-cur", k === n); });
    for (var k = 0; k < 6; k++) idc.classList.toggle("f" + k, k <= n);
    idc.classList.toggle("is-done", n === 5); dayEl.textContent = DAYS[n];
    $$("button", dots).forEach(function (b, k) { b.classList.toggle("is-on", k === n); });
  }
  var ST = window.ScrollTrigger, trig = null;
  if (G && ST && !REDUCED) {
    trig = ST.create({ trigger: path, start: "top top", end: function () { return "+=" + innerHeight * 3.4; }, pin: ".path__pin", anticipatePin: 1,
      onUpdate: function (s) { setStep(Math.min(5, Math.floor(s.progress * 6)), s.progress); } });
    setStep(0, 0);
    // полигон и компаниям: лёгкий параллакс
    G.to(".biz__bg img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".biz", start: "top bottom", end: "bottom top", scrub: true } });
  } else {
    path.classList.add("is-static"); setStep(5, 1); idc.style.setProperty("--th", 1);
  }
  path.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]"); if (!b) return; var k = +b.dataset.go;
    if (!trig) return setStep(k);
    var y = trig.start + (k + .5) / 6 * (trig.end - trig.start);
    if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: "smooth" });
  });
  /* клавиатура: стрелки по шагам, когда фокус в списке */
  $("[data-steps]").addEventListener("keydown", function (e) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return; var bs = $$("[data-steps] button"), k = bs.indexOf(d.activeElement); if (k < 0) return;
    e.preventDefault(); k = Math.max(0, Math.min(5, k + (e.key === "ArrowDown" ? 1 : -1))); bs[k].focus(); bs[k].click();
  });
})();
