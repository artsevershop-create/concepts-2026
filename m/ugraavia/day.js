/* «Сутки аэропорта»: шкала 00–24 со снимком вылетов 30.11.2026 (онлайн-табло ugraavia.ru).
   Механика шкалы — по 21st.dev «Timeline Scrubber» (sajad, id 46731): перетаскивание по линейке, карточка въезжает
   со стороны движения, стрелки/Home/End; цифры часов — барабаны по 21st «Rolling Text» (hyperiux, id 26070). Vanilla, без React. */
(function () {
  "use strict";
  var F = [ // [рейс, направление, время, тип ВС] — как в табло; статусы дня не переносим
    ["S77092", "Новосибирск (Толмачёво)", "04:45", "Е70"], ["UT300", "Тюмень (Рощино)", "05:25", "АТ7"],
    ["SU1383", "Москва (Шереметьево)", "06:50", "320"], ["A46066", "Минеральные Воды", "08:00", "СУ9"],
    ["NF986", "Кондинское", "08:00", "МИ8"], ["UT301", "Екатеринбург (Кольцово)", "08:30", "АТ7"],
    ["NF969", "Согом", "08:30", "МИ8"], ["UT309", "Белоярский", "10:00", "АТ7"], ["NF967", "Нялино", "10:40", "МИ8"],
    ["A2321", "Белоярский", "12:40", "АН4"], ["NF975", "Троица", "12:40", "МИ8"], ["UT305", "Омск", "14:00", "АТ7"],
    ["NF979", "Кышик", "14:40", "МИ8"], ["UT352", "Москва (Внуково)", "18:00", "735"], ["UT320", "Тюмень (Рощино)", "20:15", "АТ7"],
    ["UT116", "Сургут", "21:00", "АТ7"]
  ].map(function (r) { var p = r[2].split(":"); return { code: r[0], dest: r[1], time: r[2], type: r[3], m: +p[0] * 60 + +p[1], heli: r[3] === "МИ8" }; });
  console.assert(F.length === 16 && F.filter(function (f) { return f.heli; }).length === 5, "day: счёт рейсов в тексте не совпадает с данными");

  var sec = document.getElementById("day"); if (!sec) return;
  var KIT = window.KIT || {}, REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ruler = sec.querySelector(".ruler"), ticks = sec.querySelector(".ticks"), marks = sec.querySelector(".marks"),
      lanes = sec.querySelector(".lanes"), head = sec.querySelector(".head"), flIn = sec.querySelector(".fl-in"),
      reels = [].slice.call(sec.querySelectorAll(".reel")), sky = sec.querySelector(".sky");
  var PL = '<svg viewBox="-16 -14 32 28"><path d="M14 0 L4 -2 L-4 -12 L-8 -12 L-3 -2 L-10 -1.5 L-13 -6 L-16 -6 L-14 0 L-16 6 L-13 6 L-10 1.5 L-3 2 L-8 12 L-4 12 L4 2 Z" transform="rotate(-90)"/></svg>',
      HE = '<svg viewBox="-16 -14 32 28"><path d="M-15 -10 H15 V-8 H1 V-5 C7 -5 11 -1 11 4 C11 7 8 8 4 8 H-6 C-9 8 -11 5 -11 2 L-15 1 L-15 -2 L-10 -1 C-8 -4 -5 -5 -1 -5 V-8 H-15 Z M-8 11 H10 V13 H-8 Z"/></svg>';

  // шкала
  for (var h = 0; h <= 24; h++) {
    var t = document.createElement("i"); t.style.left = (h / 24 * 100) + "%"; if (h % 3 === 0) t.className = "l"; ticks.appendChild(t);
    if (h % 3 === 0 && h < 24) { var b = document.createElement("b"); b.style.left = (h / 24 * 100) + "%"; b.textContent = (h < 10 ? "0" : "") + h + ":00"; if (h % 6) b.className = "o"; ticks.appendChild(b); }
  }
  // барабаны цифр
  reels.forEach(function (r) { var s = document.createElement("span"); for (var i = 0; i < 10; i++) { var d = document.createElement("b"); d.textContent = i; s.appendChild(d); } r.appendChild(s); });
  // метки рейсов
  F.forEach(function (f) {
    var el = document.createElement("span"); el.className = "mk" + (f.heli ? " h" : ""); el.innerHTML = f.heli ? HE : PL;
    el.style.left = (f.m / 1440 * 100) + "%"; el.style.top = f.heli ? "74.7%" : "30%"; el.title = f.time + " · " + f.code + " · " + f.dest;
    marks.appendChild(el); f.el = el;
  });

  var filt = "all", now = -1, shown = null;
  function visible(f) { return filt === "all" || (filt === "heli") === f.heli; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function fmt(m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function next(m) { for (var i = 0; i < F.length; i++) if (F[i].m >= m && visible(F[i])) return F[i]; return null; }
  // небо: ночь → рассвет → день → закат → ночь (условная окраска, не астрономия)
  var SK = [[0, "#08192A", "#0C2624"], [7, "#0E2540", "#123531"], [9.5, "#4A6E8C", "#2E5A58"], [12.5, "#6C93AE", "#3D6C66"], [15.5, "#7A5A6A", "#3A4C4E"], [17.5, "#16284A", "#12302E"], [24, "#08192A", "#0C2624"]];
  function mix(a, b, k) { var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), o = "#"; for (var s = 16; s >= 0; s -= 8) { var c = Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k); o += (c < 16 ? "0" : "") + c.toString(16); } return o; }
  function paint(m) {
    var hr = m / 60, i = 0; while (i < SK.length - 2 && hr > SK[i + 1][0]) i++; var k = (hr - SK[i][0]) / (SK[i + 1][0] - SK[i][0]);
    sky.style.setProperty("--s1", mix(SK[i][1], SK[i + 1][1], k)); sky.style.setProperty("--s2", mix(SK[i][2], SK[i + 1][2], k));
    var day = Math.max(0, Math.sin(Math.PI * (hr - 9) / 7)); sky.style.setProperty("--so", (hr > 9 && hr < 16 ? day : 0).toFixed(2));
    sky.style.setProperty("--sx", (20 + (hr - 9) / 7 * 60) + "%"); sky.style.setProperty("--sy", (70 - day * 45) + "%");
  }
  function set(m, dir) {
    m = Math.max(0, Math.min(1439, Math.round(m))); if (m === now) return; dir = dir || (m > now ? 1 : -1); now = m;
    var s = fmt(m).replace(":", "");
    reels.forEach(function (r, i) { r.firstChild.style.setProperty("--k", s[i]); });
    head.style.setProperty("--hx", (m / 1440 * lanes.clientWidth) + "px");
    sec.style.setProperty("--tp", m / 1440); sec.querySelectorAll(".trail").forEach(function (p) { p.style.setProperty("--tp", m / 1440); });
    var nx = next(m);
    F.forEach(function (f) { f.el.classList.toggle("gone", f.m < m); f.el.classList.toggle("nx", f === nx); f.el.classList.toggle("off", !visible(f)); });
    ruler.setAttribute("aria-valuenow", m); ruler.setAttribute("aria-valuetext", fmt(m) + (nx ? ", ближайший вылет " + nx.time + " " + nx.dest : ", вылетов до конца суток нет"));
    paint(m);
    if (nx !== shown) {
      shown = nx;
      flIn.querySelector(".fl-dest").textContent = nx ? nx.dest : "До конца суток вылетов нет";
      flIn.querySelector(".fl-code").textContent = nx ? nx.code : "";
      flIn.querySelector(".fl-time").textContent = nx ? nx.time : "";
      flIn.querySelector(".fl-type").textContent = nx ? (nx.heli ? "вертолёт Ми-8" : "тип ВС: " + nx.type) : "";
      if (!REDUCED) { flIn.classList.remove("wipe", "back"); void flIn.offsetWidth; flIn.classList.add("wipe"); if (dir < 0) flIn.classList.add("back"); }
    }
  }
  window.UGRA_DAY = { set: set, F: F, get now() { return now; } };

  // перетаскивание по линейке (мышь и касание), клавиатура
  var drag = false, user = 0;
  function fromX(x) { var r = ruler.getBoundingClientRect(); return (x - r.left) / r.width * 1440; }
  ruler.addEventListener("pointerdown", function (e) { drag = true; user = Date.now(); ruler.setPointerCapture(e.pointerId); set(fromX(e.clientX)); });
  ruler.addEventListener("pointermove", function (e) { if (drag) { user = Date.now(); set(fromX(e.clientX)); } });
  ruler.addEventListener("pointerup", function () { drag = false; });
  ruler.addEventListener("pointercancel", function () { drag = false; });
  ruler.addEventListener("keydown", function (e) {
    var k = e.key, st = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15, PageUp: 60, PageDown: -60 }[k];
    if (st) { e.preventDefault(); user = Date.now(); set(now + st); } else if (k === "Home") { e.preventDefault(); set(0); } else if (k === "End") { e.preventDefault(); set(1439); }
  });
  sec.querySelectorAll(".fbtn").forEach(function (b) {
    b.addEventListener("click", function () {
      user = Date.now(); var d = +b.dataset.step, v = F.filter(visible), i;
      if (d > 0) { for (i = 0; i < v.length; i++) if (v[i].m > now) return set(v[i].m, 1); set(1439, 1); }
      else { for (i = v.length - 1; i >= 0; i--) if (v[i].m < now) return set(v[i].m, -1); set(0, -1); }
    });
  });
  sec.querySelectorAll(".filter button").forEach(function (b) {
    b.addEventListener("click", function () { filt = b.dataset.f; sec.querySelectorAll(".filter button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); var m = now; now = -1; shown = undefined; set(m); });
  });
  addEventListener("resize", function () { head.style.setProperty("--hx", (now / 1440 * lanes.clientWidth) + "px"); });

  // прокрутка ведёт время (только десктоп и без reduced): секция закреплена, время идёт со скроллом
  set(REDUCED ? 8 * 60 : 0);
  function scrub() {
    if (!window.gsap || !window.ScrollTrigger || REDUCED) return;
    var mm = gsap.matchMedia();
    mm.add("(min-width: 901px) and (min-height: 640px)", function () {
      var st = ScrollTrigger.create({ trigger: sec, start: "top top", end: "+=260%", pin: sec.querySelector(".day-pin"), scrub: true,
        onUpdate: function (s) { if (Date.now() - user > 900) set(s.progress * 1439); } });
      return function () { st.kill(); };
    });
    mm.add("(max-width: 900px), (max-height: 639px)", function () { // на телефоне — без закрепления: время доходит при прокрутке секции
      var st = ScrollTrigger.create({ trigger: sec, start: "top 70%", end: "bottom 30%", onUpdate: function (s) { if (Date.now() - user > 900) set(s.progress * 1439); } });
      return function () { st.kill(); };
    });
  }
  if (document.readyState === "complete") scrub(); else addEventListener("load", scrub);
})();
