/* «Незакат»: hero, сутки без заката (scrub), программа, карта, две демо-формы. Наружу ничего не отправляется. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, R = !!K.REDUCED, FINE = !!K.FINE, G = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var hm = function (m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
  var rub = function (n) { return n.toLocaleString("ru-RU").replace(/\s/g, " ") + " ₽"; };

  /* ---------- данные: программа (минуты от 00:00 дня; > 1440 — после полуночи) ---------- */
  var STAGES = { bereg: "Берег", yagel: "Ягель", vargan: "Варган" };
  function t(s) { var p = s.split(":"); var m = +p[0] * 60 + +p[1]; return m < 600 ? m + 1440 : m; } // до 10:00 — это уже «ночь» того же дня
  var P = [
    [ // пятница 18.06
      ["bereg", "16:00", "17:00", "Полуночники", "инди-поп"], ["bereg", "18:00", "19:15", "Пятая широта", "гитарный рок"], ["bereg", "20:30", "22:00", "Мерзлота", "пост-рок"], ["bereg", "23:00", "00:30", "Шесть лун", "синти-поп", 1], ["bereg", "01:30", "03:00", "Белый шум реки", "шугейз"],
      ["yagel", "14:00", "16:00", "Тихий ход", "эмбиент"], ["yagel", "17:00", "19:00", "Кочка", "даунтемпо"], ["yagel", "20:00", "22:00", "Ветер с губы", "хаус"], ["yagel", "22:00", "02:00", "Север-Север", "диджей-сет"], ["yagel", "02:00", "06:00", "Без рассвета", "техно"], ["yagel", "06:00", "09:00", "Утренний ягель", "эмбиент"],
      ["vargan", "13:00", "14:30", "Тундровый хор", "этно-хор"], ["vargan", "15:00", "16:30", "Варган для всех", "мастер-класс"], ["vargan", "18:00", "19:30", "Ледяной варган", "этно"], ["vargan", "21:00", "22:30", "Голос нарт", "горловое пение и бубен"], ["vargan", "00:00", "01:30", "Сказы при солнце", "сказители"]
    ],
    [ // суббота 19.06
      ["bereg", "15:00", "16:00", "Олений мох", "фолк-поп"], ["bereg", "17:30", "18:45", "Широкая вода", "инди"], ["bereg", "20:00", "21:30", "Тёплый фронт", "соул"], ["bereg", "23:00", "00:45", "Северный полдень", "арт-рок", 1], ["bereg", "02:00", "03:30", "Полярные совы", "дрим-поп"],
      ["yagel", "14:00", "17:00", "Мох и медь", "даунтемпо"], ["yagel", "18:00", "21:00", "Солнце в зените", "диско"], ["yagel", "21:00", "01:00", "Незакатный сет", "диджей-сет"], ["yagel", "01:00", "05:00", "Длинная тень", "техно"],
      ["vargan", "12:30", "14:00", "Сказы при солнце", "сказители"], ["vargan", "15:00", "16:30", "Ледяной варган", "этно"], ["vargan", "18:00", "19:30", "Песня ветра", "этно-джаз"], ["vargan", "22:00", "23:30", "Тундровый хор", "этно-хор"], ["vargan", "00:30", "02:00", "Струны льда", "камерный ансамбль"]
    ],
    [ // воскресенье 20.06
      ["bereg", "14:00", "15:00", "Лёгкий шаг", "акустика"], ["bereg", "16:30", "17:45", "Река течёт", "фолк"], ["bereg", "19:00", "20:30", "Полуночники", "инди-поп"], ["bereg", "22:00", "23:45", "Мерзлота", "пост-рок", 1], ["bereg", "00:30", "01:30", "Общий хор у воды", "закрытие"],
      ["yagel", "13:00", "16:00", "Тихий ход", "эмбиент"], ["yagel", "17:00", "20:00", "Белые ночи нет", "хаус"], ["yagel", "20:00", "00:00", "Север-Север", "диджей-сет"],
      ["vargan", "12:00", "13:30", "Варган для всех", "мастер-класс"], ["vargan", "15:00", "16:30", "Голос нарт", "горловое пение и бубен"], ["vargan", "18:00", "19:30", "Шесть лун · акустика", "камерный сет"], ["vargan", "21:00", "22:30", "Песня ветра", "этно-джаз"]
    ]
  ].map(function (day) { return day.map(function (r) { return { s: r[0], a: t(r[1]), b: t(r[2]) < t(r[1]) ? t(r[2]) + 1440 : t(r[2]), t1: r[1], t2: r[2], n: r[3], g: r[4], h: !!r[5] }; }).sort(function (x, y) { return x.a - y.a; }); });

  /* ---------- курсор-солнце ---------- */
  if (FINE && !R) {
    var cur = $(".cur"), cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, cid = 0; root.classList.add("has-cur");
    var cl = function () { cx += (tx - cx) * .22; cy += (ty - cy) * .22; cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; cid = Math.abs(tx - cx) + Math.abs(ty - cy) > .2 ? requestAnimationFrame(cl) : 0; };
    addEventListener("pointermove", function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add("on"); if (!cid) cid = requestAnimationFrame(cl); }, { passive: true });
    d.addEventListener("pointerleave", function () { cur.classList.remove("on"); });
    d.addEventListener("pointerover", function (e) { cur.classList.toggle("big", !!e.target.closest("a,button,label,summary,.z,input[type=range]")); });
  }

  /* ---------- плашка «концепция» и стоп-кран ---------- */
  var tag = d.createElement("div"); tag.className = "kit-tag"; tag.textContent = "Концепция студии · фестиваль вымышленный"; d.body.appendChild(tag); setTimeout(function () { tag.classList.add("off"); }, 6000);
  var still = $("#still");
  still.addEventListener("click", function () { K.still = !K.still; root.classList.toggle("still", K.still); still.setAttribute("aria-pressed", K.still); still.textContent = K.still ? "Включить анимацию" : "Остановить анимацию"; if (G) G.globalTimeline.paused(K.still); d.dispatchEvent(new Event("kit:still")); });

  /* ---------- прогресс + «Далее: …» + активный пункт меню ---------- */
  var secs = $$("[data-sec]"), bar = $(".progress"), nxt = $(".progress__next"), navA = $$(".nav a");
  var ptick = false;
  function prog() {
    ptick = false; var h = root.scrollHeight - innerHeight; bar.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0);
    var i = 0; secs.forEach(function (s, k) { if (s.getBoundingClientRect().top < innerHeight * .4) i = k; });
    var n = secs[i + 1]; nxt.textContent = n ? "Далее · " + n.dataset.sec : ""; nxt.classList.toggle("on", !!n && scrollY > innerHeight * .6);
    var id = secs[i].id; navA.forEach(function (a) { a.classList.toggle("cur-sec", a.hash === "#" + id); });
  }
  addEventListener("scroll", function () { if (!ptick) { ptick = true; requestAnimationFrame(prog); } }, { passive: true }); prog();

  /* ---------- HERO ---------- */
  var cdEl = $("#cd"), open = new Date(2027, 5, 18, 12, 0, 0);
  if (cdEl) cdEl.textContent = Math.max(0, Math.ceil((open - Date.now()) / 864e5)).toLocaleString("ru-RU");
  // свечение садится на солнце фотографии (на кадре оно в точке 64% × 48%)
  var heroImg = $(".hero__bg img"), hero = $(".hero");
  function sunPos() {
    var W = hero.clientWidth, H = heroImg.clientHeight, ir = 2752 / 1536, cr = W / H, sx, sy, ox = parseFloat(getComputedStyle(heroImg).objectPosition) / 100 || .62;
    if (cr > ir) { var ih = W / ir; sx = .64 * W; sy = .48 * ih - (ih - H) * .5; } else { var iw = H * ir; sx = .64 * iw - (iw - W) * ox; sy = .48 * H; }
    hero.style.setProperty("--sx", sx + "px"); hero.style.setProperty("--sy", sy + "px");
  }
  sunPos(); addEventListener("resize", sunPos);
  if (G && !R) {
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(heroImg, { scale: 1.16, duration: 2.6, ease: "power2.out" }, 0)
      .from(".hero__word span", { yPercent: 105, opacity: 0, duration: 1.3, stagger: .06 }, .15)
      .from(".hero__tag", { opacity: 0, y: 12, duration: .8 }, .35)
      .from(".hero__h .ln>span", { yPercent: 110, duration: 1.1, stagger: .1 }, .6)
      .from(".hero__lead", { opacity: 0, y: 16, duration: .9 }, .95)
      .from(".hero__cta>*", { opacity: 0, y: 16, duration: .8, stagger: .08 }, 1.1)
      .from(".hero__facts li", { opacity: 0, y: 20, duration: .8, stagger: .08 }, 1.3)
      .from(".hero__sun", { opacity: 0, duration: 2.4, ease: "power1.out" }, .4);
    if (ST) {
      G.to(heroImg, { yPercent: -8, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      G.to(".hero__word", { yPercent: 30, opacity: .2, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    }
    // тихая жизнь: буквы слова медленно «дышат» по высоте, цикл 60+ с
    G.to(".hero__word span", { y: function (i) { return (i % 2 ? -1 : 1) * 6; }, duration: 32, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 1.4, from: "center" }, delay: 3 });
  }

  /* ---------- бегущая строка от скорости прокрутки ---------- */
  var run = $(".run__t");
  if (run && !R) {
    run.innerHTML += run.innerHTML; var x = 0, v = 0, lastY = scrollY, w = 0;
    K.raf ? K.raf(run, function (tt, dt) { w = w || run.scrollWidth / 2; var dy = scrollY - lastY; lastY = scrollY; v += (dy * .25 - v) * .1; x -= (.04 + Math.abs(v) * .02) * dt * (v < -0.5 ? -1 : 1); if (x < -w) x += w; if (x > 0) x -= w; run.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)"; }, 60) : 0;
  }

  /* ---------- СУТКИ БЕЗ ЗАКАТА ---------- */
  var LAT = 67.5 * Math.PI / 180, DEC = 23.4 * Math.PI / 180, NOON = 12 * 60 + 30; // солнечный полдень ≈ 12:30 местного
  function elev(m) { var H = (m - NOON) / 1440 * 2 * Math.PI; return Math.asin(Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(H)) * 180 / Math.PI; }
  console.assert(elev(NOON) > 45 && elev(NOON + 720) > 0 && elev(NOON + 720) < 2, "солнце: полдень ~46°, полночь ~+1°");
  var X = function (m) { return (m - 720) / 1440 * 960; }, Y = function (e) { return 320 - e * (240 / 45); };
  var dPath = $(".day__path"), dDone = $(".day__done"), dSun = $(".day__sun"), dClock = $("#dClock"), dElev = $("#dElev"), dRange = $("#dRange"), dNow = $("#dNow"), dSky = $(".day__sky"), daySec = $(".day");
  if (dPath) {
    var pts = []; for (var m = 720; m <= 2160; m += 10) pts.push(X(m).toFixed(1) + " " + Y(elev(m)).toFixed(1));
    dPath.setAttribute("d", "M" + pts.join("L"));
    var tk = $(".day__ticks"), tks = ""; for (var h = 15; h <= 33; h += 3) { var mm = h * 60; tks += '<line x1="' + X(mm) + '" x2="' + X(mm) + '" y1="316" y2="326" stroke="#1E0F26"/><text x="' + X(mm) + '" y="350">' + hm(mm) + "</text>"; } tk.innerHTML = tks;
    // палитра неба: полдень (голубой) → полночь (персик и роза)
    var C = { a1: [156, 194, 222], a2: [241, 227, 207], b1: [233, 154, 134], b2: [246, 201, 163] };
    var mix = function (a, b, k) { return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(",") + ")"; };
    var lastKey = "";
    var setT = function (m, fromRange) {
      m = Math.max(720, Math.min(2160, Math.round(m))); var e = elev(m), k = 1 - Math.min(1, Math.max(0, (e - 1) / 44));
      dSun.setAttribute("transform", "translate(" + X(m).toFixed(1) + " " + Y(e).toFixed(1) + ")");
      var done = []; for (var q = 720; q <= m; q += 10) done.push(X(q).toFixed(1) + " " + Y(elev(q)).toFixed(1)); dDone.setAttribute("d", done.length > 1 ? "M" + done.join("L") : "");
      dSky.style.setProperty("--sky1", mix(C.a1, C.b1, k)); dSky.style.setProperty("--sky2", mix(C.a2, C.b2, k));
      dClock.textContent = hm(m); dElev.textContent = "солнце +" + Math.max(1, Math.round(e)) + "° над горизонтом";
      if (!fromRange) dRange.value = m - 720;
      dRange.setAttribute("aria-valuetext", hm(m) + (m >= 1440 ? ", ночь на субботу" : ", пятница") + ", солнце +" + Math.max(1, Math.round(e)) + "°");
      var key = Math.floor(m / 10); if (key === lastKey) return; lastKey = key;
      dNow.innerHTML = Object.keys(STAGES).map(function (s) {
        var list = P[0].filter(function (r) { return r.s === s; }), on = list.filter(function (r) { return r.a <= m && m < r.b; })[0], nx = list.filter(function (r) { return r.a > m; })[0];
        return on ? '<li class="live"><span class="mono">' + STAGES[s] + '</span><span><b>' + on.n + "</b><small>сейчас · " + on.t1 + "–" + on.t2 + " · " + on.g + "</small></span></li>"
          : '<li><span class="mono">' + STAGES[s] + "</span><span><b>" + (nx ? "Пауза" : "Сцена отдыхает") + "</b><small>" + (nx ? "дальше в " + nx.t1 + " · " + nx.n : "до завтрашнего дня") + "</small></span></li>";
      }).join("");
    };
    dRange.addEventListener("input", function () { setT(720 + +dRange.value, true); });
    var dayST = null;
    if (G && ST && !R) {
      var o = { m: 720 }, wide = matchMedia("(min-width:901px) and (min-height:640px)").matches;
      dayST = ST.create({ trigger: daySec, start: wide ? "top top" : "top 70%", end: wide ? "+=260%" : "bottom 30%", pin: wide ? ".day__pin" : false, scrub: .6, onUpdate: function (s) { o.m = 720 + s.progress * 1440; setT(o.m); } });
      setT(720);
    } else setT(1440); // без анимации — сразу полночь: главный факт виден
  }

  /* ---------- ПРОГРАММА: дни × сцены ---------- */
  var list = $("#progList"), tabs = $$(".seg [role=tab]"), chips = $$(".chips button"), curDay = 0, curStage = "all";
  function renderProg() {
    var rows = P[curDay].filter(function (r) { return curStage === "all" || r.s === curStage; });
    list.innerHTML = rows.map(function (r, i) {
      return '<div class="slot' + (r.h ? " slot--head" : "") + '" style="--n:' + i + '"><span class="slot__t num">' + r.t1 + "–" + r.t2 + '</span><span class="slot__a">' + r.n + '</span><span class="slot__g">' + r.g + '</span><span class="slot__s" data-s="' + r.s + '">' + STAGES[r.s] + "</span></div>";
    }).join("");
    if (!R) { list.classList.remove("swap"); void list.offsetWidth; list.classList.add("swap"); }
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { curDay = i; tabs.forEach(function (x, j) { x.setAttribute("aria-selected", j === i); x.tabIndex = j === i ? 0 : -1; }); renderProg(); });
    b.addEventListener("keydown", function (e) { var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!k) return; e.preventDefault(); var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); n.click(); });
  });
  chips.forEach(function (b) { b.addEventListener("click", function () { curStage = b.dataset.stage; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); renderProg(); }); });
  if (list) renderProg();

  /* ---------- КАРТА ---------- */
  var Z = {
    bereg: ["Сцена «Берег»", "Главная сцена из лиственницы и холста, смотрит на реку. Хедлайнеры — около полуночи, солнце светит из-за сцены.", "от пирса 12 мин"],
    yagel: ["Сцена «Ягель»", "Электроника без остановки: от эмбиента днём до техно «без рассвета». Лежаки и пледы.", "от пирса 14 мин"],
    vargan: ["Сцена «Варган»", "Камерная круглая сцена: музыка и сказы народов Севера, мастер-классы по варгану.", "от пирса 10 мин"],
    market: ["Ярмарка и еда", "Ремёсла мастеров Севера, северная кухня, вода и чай. Только своя или залоговая посуда.", "от пирса 7 мин"],
    camp: ["Палаточный лагерь", "Шатры на настилах и поляна для своих палаток. Душ, зарядка, тихая зона.", "от пирса 6 мин"],
    gate: ["Вход и инфоцентр", "Обмен QR-кода на браслет, камера хранения, карты и расписание катера.", "от пирса 2 мин"],
    pier: ["Пирс", "Катер с причала напротив — каждые полчаса круглые сутки, в пути 20 минут.", "вы здесь"],
    med: ["Медпункт", "Дежурный врач круглосуточно. Средства от комаров и солнца — тоже здесь.", "от пирса 3 мин"]
  };
  var map = $("#map"), card = $("#zoneCard"), lb = $$("#legend button");
  if (map) {
    var tents = $(".m-tents"), th = ""; for (var r = 0; r < 4; r++) for (var c = 0; c < 7; c++) th += '<circle cx="' + (106 + c * 23) + '" cy="' + (298 + r * 24) + '" r="6"/>'; tents.innerHTML = th;
    var selZ = function (z) {
      map.classList.toggle("has-sel", !!z); $$(".z", map).forEach(function (g) { g.classList.toggle("sel", g.dataset.z === z); });
      lb.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.z === z); });
      var i = Z[z]; card.innerHTML = "<h3>" + i[0] + "</h3><p>" + i[1] + '</p><span class="mono">' + i[2] + "</span>";
    };
    $$(".z", map).forEach(function (g) {
      g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", Z[g.dataset.z][0]);
      g.addEventListener("click", function () { selZ(g.dataset.z); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selZ(g.dataset.z); } });
    });
    lb.forEach(function (b) { b.addEventListener("click", function () { selZ(b.dataset.z); }); });
    if (G && ST && !R) {
      var walk = $(".m-walk"); walk.style.strokeDasharray = "2 10"; G.fromTo(walk, { strokeDashoffset: 240 }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: map, start: "top 85%", end: "bottom 30%", scrub: true } });
    }
    // зоны «вырастают» по очереди, когда карта видна (CSS-переход, без него — сразу на месте)
    $$(".z", map).forEach(function (g, i) { g.style.setProperty("--n", i); });
    if (K.onView) K.onView(map, function (v) { if (v) map.classList.add("in"); }, { threshold: .25 }); else map.classList.add("in");
  }

  /* ---------- ДОРОГА: точка идёт по маршруту ---------- */
  var dot = $(".route__dot");
  if (dot && G && ST && !R) G.fromTo(dot, { attr: { cx: 10 } }, { attr: { cx: 990 }, ease: "none", scrollTrigger: { trigger: "#route", start: "top 80%", end: "bottom 45%", scrub: .5 } });

  /* ---------- подвал: слово наливается солнцем ---------- */
  var fw = $(".ftr__word");
  if (fw && G && ST && !R) G.fromTo(fw, { "--fill": "0%" }, { "--fill": "100%", ease: "none", scrollTrigger: { trigger: ".ftr", start: "top 90%", end: "bottom bottom", scrub: true } });
  else if (fw) fw.style.setProperty("--fill", "100%");

  /* ---------- ФОРМЫ ---------- */
  function maskPhone(el) {
    el.addEventListener("input", function () {
      var g = el.value.replace(/^\s*\+7/, "").replace(/\D/g, ""); if (g.length > 10 && /^[78]/.test(g)) g = g.slice(1); // «8…» и вставка «+7…» без лишней цифры
      if (!g) { el.value = ""; return; } var v = "7" + g.slice(0, 10);
      var o = "+7"; if (v.length > 1) o += " (" + v.slice(1, 4); if (v.length >= 4) o += ")"; if (v.length > 4) o += " " + v.slice(4, 7); if (v.length > 7) o += "-" + v.slice(7, 9); if (v.length > 9) o += "-" + v.slice(9, 11);
      el.value = o;
    });
    el.addEventListener("focus", function () { if (!el.value) el.value = "+7 ("; });
    el.addEventListener("blur", function () { if (el.value.replace(/\D/g, "").length <= 1) el.value = ""; });
  }
  $$("[data-phone]").forEach(maskPhone);

  var RX = { email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/ };
  function check(el) {
    var v = (el.value || "").trim(), n = el.name, msg = "";
    if (el.type === "checkbox" && n === "agree") msg = el.checked ? "" : "Без согласия мы не сможем принять заявку";
    else if (el.matches("[data-phone]")) msg = !v ? "Укажите телефон" : v.replace(/\D/g, "").length !== 11 ? "Номер неполный: нужно 10 цифр после +7" : "";
    else if (el.type === "email") msg = !v ? "Укажите почту" : !RX.email.test(v) ? "Проверьте почту: пример — name@mail.ru" : "";
    else if (n === "name") msg = !v ? "Как к вам обращаться?" : v.length < 2 ? "Слишком коротко" : "";
    else if (n === "qty") { var q = +v; msg = !/^\d+$/.test(v) || q < 1 ? "Минимум один билет" : q > 10 ? "В одной брони — не больше 10 билетов" : ""; }
    else if (el.dataset.range) { var rg = el.dataset.range.split("-"), x = +v; msg = !v ? "Заполните поле" : !/^\d+$/.test(v) ? "Только цифры" : x < +rg[0] ? (n === "age" ? "Волонтёрам — от 18 лет" : "Минимум " + rg[0]) : x > +rg[1] ? "Максимум " + rg[1] : ""; }
    else if (el.dataset.url !== undefined) { var ok = false; try { ok = /^https?:$/.test(new URL(v).protocol); } catch (e) {} msg = !v ? "Дайте ссылку на записи" : ok ? "" : "Нужна ссылка вида https://…"; }
    else if (el.dataset.inn !== undefined) msg = v && !/^(\d{10}|\d{12})$/.test(v) ? "ИНН — 10 или 12 цифр" : "";
    else if (el.dataset.req || el.required) msg = v ? "" : "Заполните поле";
    var err = d.getElementById(el.getAttribute("aria-describedby")); if (err) err.textContent = msg;
    el.setAttribute("aria-invalid", msg ? "true" : "false"); return !msg;
  }
  function fieldsOf(f) { return $$("input:not([type=radio]):not([name=dir]),select,textarea", f).filter(function (el) { return !el.closest("[hidden]") && (el.required || el.dataset.req || el.dataset.inn !== undefined || el.name === "qty" || el.name === "agree"); }); }
  function wire(f, onOk) {
    f.addEventListener("blur", function (e) { if (e.target.matches("input,select,textarea") && e.target.dataset.touched) check(e.target); }, true);
    f.addEventListener("input", function (e) { e.target.dataset.touched = 1; if (e.target.getAttribute("aria-invalid") === "true") check(e.target); });
    f.addEventListener("change", function (e) { e.target.dataset.touched = 1; if (e.target.type === "checkbox" && e.target.name === "agree") check(e.target); });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var bad = fieldsOf(f).filter(function (el) { return !check(el); });
      var grp = $$("fieldset[data-req]", f).filter(function (fs) { return !fs.closest("[hidden]"); });
      grp.forEach(function (fs) { var okg = $$("input:checked", fs).length > 0, er = d.getElementById(fs.getAttribute("aria-describedby")); er.textContent = okg ? "" : "Выберите хотя бы одно направление"; fs.setAttribute("aria-invalid", !okg); if (!okg) bad.push($("input", fs)); });
      if (bad.length) { bad[0].focus(); return; }
      onOk();
    });
  }
  function showOk(f, box) { box.hidden = false; box.focus({ preventScroll: true }); var y = box.closest(".formbox").getBoundingClientRect().top + scrollY - 90; K.lenis ? K.lenis.scrollTo(y) : scrollTo({ top: y, behavior: R ? "auto" : "smooth" }); }
  function dl(el, rows) { el.innerHTML = ""; rows.forEach(function (r) { if (!r[1]) return; var a = d.createElement("dt"), b = d.createElement("dd"); a.textContent = r[0]; b.textContent = r[1]; el.append(a, b); }); }
  $$("[data-reset]").forEach(function (b) { b.addEventListener("click", function () { var f = d.getElementById(b.dataset.reset); f.reset(); $$("[aria-invalid]", f).forEach(function (x) { x.removeAttribute("aria-invalid"); }); $$(".err", f).forEach(function (x) { x.textContent = ""; }); b.closest(".ok").hidden = true; f.dispatchEvent(new Event("change")); syncTicket(); syncRole(); $("input", f).focus(); }); });

  // форма 1: билет
  var fT = $("#fTicket");
  function syncTicket() {
    if (!fT) return; var r = $("input[name=tariff]:checked", fT), q = Math.max(1, Math.min(10, parseInt(fT.elements.qty.value, 10) || 1));
    $("#dayWrap").hidden = r.value !== "day";
    $("#sum").textContent = rub(+r.dataset.price * q); $("#sumNote").textContent = q + " × «" + r.dataset.name + "»";
  }
  if (fT) {
    fT.addEventListener("change", syncTicket); fT.elements.qty.addEventListener("input", syncTicket);
    $$("[data-q]", fT).forEach(function (b) { b.addEventListener("click", function () { var q = (parseInt(fT.elements.qty.value, 10) || 1) + +b.dataset.q; fT.elements.qty.value = Math.max(1, Math.min(10, q)); check(fT.elements.qty); syncTicket(); }); });
    $$("[data-pick]").forEach(function (a) { a.addEventListener("click", function () { var r = $("input[value=" + a.dataset.pick + "]", fT); r.checked = true; syncTicket(); setTimeout(function () { r.focus({ preventScroll: true }); }, R ? 0 : 900); }); });
    wire(fT, function () {
      var r = $("input[name=tariff]:checked", fT), num = "НЗ-27-" + String(Math.floor(1000 + Math.random() * 9000));
      $("#okNum").textContent = num;
      dl($("#okList"), [["Тариф", r.dataset.name], ["День", r.value === "day" ? fT.elements.day.value : ""], ["Билетов", fT.elements.qty.value], ["Сумма", $("#sum").textContent], ["Имя", fT.elements.name.value.trim()], ["Телефон", fT.elements.phone.value], ["Почта", fT.elements.email.value.trim()]]);
      showOk(fT, $("#okTicket"));
    });
    syncTicket();
  }

  // форма 2: участник — поля меняются от роли
  var fJ = $("#fJoin"), ROLE = { artist: "артиста", volunteer: "волонтёра", partner: "партнёра" };
  function syncRole() {
    if (!fJ) return; var role = $("input[name=role]:checked", fJ).value;
    $$(".rolef", fJ).forEach(function (b) { b.hidden = b.dataset.role !== role; });
  }
  if (fJ) {
    $$("input[name=role]", fJ).forEach(function (r) { r.addEventListener("change", syncRole); });
    $$("input[name=dir]", fJ).forEach(function (c) { c.addEventListener("change", function () { var fs = c.closest("fieldset"); if (fs.getAttribute("aria-invalid") === "true" && $$("input:checked", fs).length) { fs.setAttribute("aria-invalid", "false"); $("#dirE").textContent = ""; } }); });
    wire(fJ, function () {
      var role = $("input[name=role]:checked", fJ).value, rows = [["Роль", { artist: "Артист", volunteer: "Волонтёр", partner: "Партнёр" }[role]]];
      if (role === "artist") rows.push(["Проект", fJ.elements.band.value.trim()], ["Жанр", fJ.elements.genre.value], ["На сцене", fJ.elements.crew.value + " чел."], ["Записи", fJ.elements.link.value.trim()]);
      if (role === "volunteer") rows.push(["Возраст", fJ.elements.age.value], ["Направления", $$("input[name=dir]:checked", fJ).map(function (c) { return c.value; }).join(", ")], ["Футболка", fJ.elements.size.value]);
      if (role === "partner") rows.push(["Компания", fJ.elements.company.value.trim()], ["Формат", fJ.elements.format.value], ["ИНН", fJ.elements.inn.value.trim()], ["Идея", fJ.elements.idea.value.trim()]);
      rows.push(["Контакт", fJ.elements.name.value.trim()], ["Телефон", fJ.elements.phone.value], ["Почта", fJ.elements.email.value.trim()]);
      $("#okJoinTxt").textContent = "Заявка " + ROLE[role] + " у нас. В настоящем проекте координатор ответил бы в течение трёх рабочих дней.";
      dl($("#okJoinList"), rows); showOk(fJ, $("#okJoin"));
    });
    syncRole();
  }
  if (ST) addEventListener("load", function () { ST.refresh(); });
})();
