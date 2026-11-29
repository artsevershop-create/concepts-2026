/* Глобальная Экология — концепция. Курсор-лист, кнопки, вход hero, подбор задачи, сцена «амбар в разрезе». */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)");
  var KIT = window.KIT || { onView: function () {}, raf: function () {} };
  var G = window.gsap;
  if (G) G.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);
  function still() { return mqR.matches || KIT.still; }
  function scrollToY(y) { if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: mqR.matches ? "auto" : "smooth" }); }

  /* ---------- кнопки: перекат текста + заливка со стороны входа (механика Fill Button, 21st.dev) ---------- */
  var HIDE = { top: "inset(0 0 100% 0)", bottom: "inset(100% 0 0 0)", left: "inset(0 100% 0 0)", right: "inset(0 0 0 100%)" };
  function side(el, e) {
    var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    var m = { left: x, right: 1 - x, top: y, bottom: 1 - y }, best = "bottom";
    Object.keys(m).forEach(function (k) { if (m[k] < m[best]) best = k; }); return best;
  }
  $$(".btn__t").forEach(function (t) {
    var txt = t.textContent; t.textContent = "";
    var r = d.createElement("span"), a = d.createElement("span"), b = d.createElement("span");
    r.className = "btn__r"; a.textContent = txt; b.textContent = txt; b.setAttribute("aria-hidden", "true"); r.append(a, b); t.appendChild(r);
  });
  $$(".btn--fill").forEach(function (btn) {
    var fx = d.createElement("span"); fx.className = "btn__fx"; fx.setAttribute("aria-hidden", "true"); btn.prepend(fx);
    function show(s) { fx.style.transition = "none"; fx.style.clipPath = HIDE[s]; void fx.offsetWidth; fx.style.transition = ""; fx.style.clipPath = "inset(0 0 0 0)"; }
    btn.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") show(side(btn, e)); });
    btn.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") fx.style.clipPath = HIDE[side(btn, e)]; });
    btn.addEventListener("focus", function () { if (btn.matches(":focus-visible")) show("bottom"); });
    btn.addEventListener("blur", function () { fx.style.clipPath = HIDE.bottom; });
  });

  /* ---------- курсор: лист по направлению движения + кольцо-проба ---------- */
  (function cursor() {
    var c = $(".cur"); if (!c) return;
    var leaf = $(".cur__leaf", c), ring = $(".cur__ring", c), lab = $(".cur__label", c);
    var on = false, id = 0, mx = -100, my = -100, lx = mx, ly = my, rx = mx, ry = my, ang = 0;
    function loop() {
      var vx = mx - lx, vy = my - ly;
      lx += vx * .5; ly += vy * .5; rx += (mx - rx) * .16; ry += (my - ry) * .16;
      if (Math.abs(vx) + Math.abs(vy) > 1.5) ang += ((Math.atan2(vy, vx) * 57.3 + 45) - ang) * .2;
      leaf.style.transform = "translate(" + lx.toFixed(1) + "px," + ly.toFixed(1) + "px) rotate(" + ang.toFixed(1) + "deg)";
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      id = Math.abs(mx - rx) + Math.abs(my - ry) > .3 ? requestAnimationFrame(loop) : 0;
    }
    function move(e) { mx = e.clientX; my = e.clientY; if (!id) id = requestAnimationFrame(loop); }
    function over(e) {
      var t = e.target;
      if (t.closest("input,textarea,select")) { c.className = "cur is-off"; return; }
      var a = t.closest("[data-cursor],a,button");
      var z = t.closest("[data-cursor-zone]");
      c.className = "cur" + (a ? " is-link" : z ? " is-zone" : "");
      lab.textContent = a ? (a.getAttribute("data-cursor") || (a.closest(".seg") ? "Выбрать" : "Открыть")) : z ? z.getAttribute("data-cursor-zone") : "";
    }
    function down() { c.classList.add("is-down"); } function up() { c.classList.remove("is-down"); }
    function set() {
      var want = mqF.matches && !mqR.matches;
      if (want === on) return; on = want; root.classList.toggle("has-cur", on);
      var f = on ? "addEventListener" : "removeEventListener";
      d[f]("pointermove", move, { passive: true }); d[f]("pointerover", over); d[f]("pointerdown", down); d[f]("pointerup", up);
    }
    set(); mqF.addEventListener("change", set); mqR.addEventListener("change", set);
    d.addEventListener("mouseleave", function () { c.classList.add("is-off"); });
  })();

  /* ---------- прогресс чтения ---------- */
  (function () {
    var p = $(".progress"), tick = false;
    function upd() { tick = false; var h = root.scrollHeight - innerHeight; p.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  })();

  /* ---------- меню: бегунок под текущим разделом ---------- */
  (function () {
    var nav = $(".nav"), thumb = $(".nav__thumb"), links = $$(".nav a[href^='#']"); if (!nav) return;
    var map = {}; links.forEach(function (a) { map[a.hash.slice(1)] = a; });
    function mark(a) {
      links.forEach(function (l) { l.classList.toggle("is-cur", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
      if (!a) { thumb.style.opacity = 0; return; }
      thumb.style.setProperty("--tx", a.offsetLeft + "px"); thumb.style.setProperty("--tw", a.offsetWidth + "px"); thumb.style.opacity = 1;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) mark(map[e.target.id]); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (k) { var s = d.getElementById(k); if (s) io.observe(s); });
    KIT.onView($(".hero"), function (v) { if (v) mark(null); }, { rootMargin: "-45% 0px -50% 0px" });
  })();

  /* ---------- подбор задачи (механика Segmented Tabs, 21st.dev: бегунок + подсветка под курсором) ---------- */
  var TASKS = {
    drill: { steps: [["Единый оператор", "Услуги единого оператора по&nbsp;обращению с&nbsp;отходами на&nbsp;месторождении."], ["Сбор и&nbsp;вывоз", "Сбор, транспортировка, обезвреживание и&nbsp;утилизация отходов I–IV классов опасности."], ["Утилизация в&nbsp;материал", "Типовая площадка утилизации буровых отходов с&nbsp;получением изолирующего материала ИМ-Экодор."], ["Рекультивация", "Материал применяют при рекультивации отработанных карьеров, буровых шламовых амбаров."]],
      svc: ["Услуги единого оператора на&nbsp;месторождении", "Сбор, транспортировка, обезвреживание и&nbsp;утилизация отходов", "Рекультивация нарушенных и&nbsp;нефтезагрязнённых земель"],
      doc: "Лицензия на&nbsp;отходы I–IV классов опасности Л020-00113-89/00642524 от&nbsp;17.04.2023", topic: "Буровые отходы на месторождении" },
    oil: { steps: [["Сбор и&nbsp;вывоз", "Нефтешламы, замазученные грунты, буровые шламы и&nbsp;другие отходы добычи, хранения, переработки углеводородного сырья."], ["Подготовка сырья", "Смешивание с&nbsp;инертными добавками (песок) до&nbsp;20%-го содержания углеводородов."], ["Термическая утилизация", "Термическая деструкция на&nbsp;установках УПНШ, выгрузка минерального остатка."], ["Рекультивация", "Рекультивация нарушенных и&nbsp;нефтезагрязнённых земель."]],
      svc: ["Сбор, транспортировка, обезвреживание и&nbsp;утилизация отходов", "Рекультивация нарушенных и&nbsp;нефтезагрязнённых земель"],
      doc: "Лицензия Л020-00113-89/00642524 от&nbsp;17.04.2023; установки УПНШ по&nbsp;ТУ&nbsp;28.21.12-003-90881777-2017", topic: "Нефтешлам и замазученный грунт" },
    tbo: { steps: [["Обслуживание", "Оборудование, системы пожарной безопасности, газопотребления, внутренние сети электроснабжения."], ["Организация", "Сбор и&nbsp;транспортирование отходов III–V класса, накопление отходов I–II класса."], ["Контроль", "Мониторинг окружающей среды, контроль ТС наблюдательных скважин, технологический контроль."], ["Отчётность", "Отчётность заказчику на&nbsp;ежедневной основе и&nbsp;итоговый отчёт."]],
      svc: ["Аутсорсинг полигонов ТБО", "Производственный экологический мониторинг"],
      doc: "Лицензия на&nbsp;отходы I–IV классов опасности Л020-00113-89/00642524 от&nbsp;17.04.2023", topic: "Полигон ТБО" },
    proj: { steps: [["Изыскания", "Инженерные изыскания объектов размещения отходов и&nbsp;в&nbsp;области экологии."], ["Проектирование", "Проектирование объектов размещения отходов."], ["Эко-проектная документация", "Разработка эко-проектной документации."], ["Общественные обсуждения", "Так в&nbsp;2026 году на&nbsp;обсуждения вынесен проект «Утилизация отходов бурения в&nbsp;грунты техногенные» с&nbsp;материалами ОВОС."]],
      svc: ["Проектирование и&nbsp;изыскания объектов размещения отходов", "Проектирование и&nbsp;изыскания в&nbsp;области экологии", "Разработка эко-проектной документации"],
      doc: "Членство в&nbsp;СРО «Национальное объединение изыскателей и&nbsp;проектировщиков»: инженерные изыскания и&nbsp;проектная документация", topic: "Проект и изыскания" },
    mon: { steps: [["Мониторинг", "Производственный экологический мониторинг на&nbsp;объекте заказчика."], ["Наблюдательные скважины", "Контроль технического состояния наблюдательных скважин."], ["Отчёт", "Технологический контроль с&nbsp;подготовкой итогового отчёта."]],
      svc: ["Производственный экологический мониторинг"],
      doc: "Лицензия Росгидромета Л039-00117-77/00677266 от&nbsp;27.09.2023", topic: "Экологический мониторинг" }
  };
  var curTask = "drill";
  (function tasks() {
    var seg = $(".seg"); if (!seg) return;
    var tabs = $$(".seg__tab", seg), thumb = $(".seg__thumb", seg), hov = $(".seg__hover", seg), panel = $("#p-task");
    function place(el, t) { t.style.setProperty("--x", el.offsetLeft + "px"); t.style.setProperty("--y", el.offsetTop + "px"); t.style.setProperty("--w", el.offsetWidth + "px"); t.style.setProperty("--h", el.offsetHeight + "px"); }
    function fill(k, anim) {
      var t = TASKS[k];
      $(".task__steps", panel).innerHTML = t.steps.map(function (s) { return "<li><b>" + s[0] + "</b><p>" + s[1] + "</p></li>"; }).join("");
      $(".task__svc", panel).innerHTML = t.svc.map(function (s) { return "<li>" + s + "</li>"; }).join("");
      $(".task__doc", panel).innerHTML = t.doc;
      if (anim && G && !still()) {
        G.fromTo(".task__line path", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1, ease: "power2.inOut" });
        G.from(".task__steps li", { y: 16, opacity: 0, duration: .6, stagger: .08, ease: "power3.out" });
      }
    }
    function select(tab, focus) {
      tabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
      panel.setAttribute("aria-labelledby", tab.id); place(tab, thumb); if (focus) tab.focus();
      if (tab.dataset.task === curTask) return; curTask = tab.dataset.task;
      if (still()) { fill(curTask, false); return; }
      panel.classList.add("is-swap");
      setTimeout(function () { fill(curTask, true); panel.classList.remove("is-swap"); }, 220);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("pointerenter", function () { place(t, hov); });
      t.addEventListener("keydown", function (e) {
        var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return; e.preventDefault(); select(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
    fill(curTask, false);
    function re() { place($(".seg__tab[aria-selected=true]", seg), thumb); }
    re(); addEventListener("resize", re); if (d.fonts) d.fonts.ready.then(re);
    KIT.onView(panel, function (v) { if (v && G && !still() && !panel.dataset.seen) { panel.dataset.seen = 1; fill(curTask, true); } }, { threshold: .3 });
    // заявка по задаче: тема в форме выбирается сама
    $(".task__go").addEventListener("click", function () {
      var sel = $("#f-topic"), form = $(".form"); sel.value = TASKS[curTask].topic;
      form.classList.remove("is-flash"); void form.offsetWidth; form.classList.add("is-flash");
      setTimeout(function () { form.classList.remove("is-flash"); }, 1800);
    });
  })();

  /* ---------- spotlight за курсором (механика Spotlight Card, 21st.dev: пружинящий радиальный свет) ---------- */
  (function () {
    if (!mqF.matches) return;
    $$(".spot").forEach(function (el) {
      var tx = 0, ty = 0, x = 0, y = 0, id = 0;
      function loop() { x += (tx - x) * .14; y += (ty - y) * .14; el.style.setProperty("--sx", x.toFixed(1) + "px"); el.style.setProperty("--sy", y.toFixed(1) + "px"); id = Math.abs(tx - x) + Math.abs(ty - y) > .4 ? requestAnimationFrame(loop) : 0; }
      el.addEventListener("pointerenter", function (e) { var r = el.getBoundingClientRect(); x = tx = e.clientX - r.left; y = ty = e.clientY - r.top; el.style.setProperty("--so", 1); });
      el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!id && !mqR.matches) id = requestAnimationFrame(loop); });
      el.addEventListener("pointerleave", function () { el.style.setProperty("--so", 0); });
    });
  })();

  /* ---------- бегущая строка: скорость от прокрутки ---------- */
  (function () {
    var row = $(".marq__row"); if (!row) return;
    var x = 0, lastY = scrollY, w = 0;
    KIT.raf(row, function (t, dt) {
      if (!w) w = row.scrollWidth / 2; if (!w) return;
      var v = Math.min(40, Math.abs(scrollY - lastY)); lastY = scrollY;
      x -= (0.03 + v * .02) * dt; if (x <= -w) x += w;
      row.style.setProperty("--mq", x.toFixed(1) + "px");
    }, 60);
    addEventListener("resize", function () { w = 0; });
  })();

  /* ---------- пыльца в hero (≤ 36 частиц, canvas, засыпает вне экрана) ---------- */
  (function () {
    var cv = $(".hero__pollen"); if (!cv || !cv.getContext) return;
    var cx = cv.getContext("2d"), P = [], W = 0, H = 0;
    function size() { W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; cv.width = W; cv.height = H; }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 36; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .004 + Math.random() * .01, p: Math.random() * 6.3 });
    KIT.raf(cv, function (t) {
      if (!W || !H) { size(); if (!W) return; }
      cx.clearRect(0, 0, W, H);
      P.forEach(function (q) {
        var y = ((q.y - t * q.s / 1000 * 2) % 1 + 1) % 1, x = q.x + Math.sin(t / 4000 + q.p) * .015;
        cx.globalAlpha = .25 + .35 * Math.sin(t / 3000 + q.p) ** 2; cx.fillStyle = "#CFE89F";
        cx.beginPath(); cx.arc(x * W, y * H * .82, q.r, 0, 6.3); cx.fill();
      });
    }, 30);
  })();

  /* ---------- форма: состояние «отправляется» перед демо-ответом kit ---------- */
  (function () {
    var f = $(".form"); if (!f) return; var ok = false;
    f.addEventListener("submit", function (e) {
      if (ok) { ok = false; return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (!f.checkValidity()) return;
      var b = $(".btn--send", f); b.classList.add("is-busy"); b.setAttribute("aria-busy", "true");
      setTimeout(function () { b.classList.remove("is-busy"); b.removeAttribute("aria-busy"); ok = true; f.requestSubmit(); }, still() ? 0 : 800);
    }, true);
  })();

  /* ---------- Number Ticker (21st.dev, id 1282): счёт пружиной damping 60 / stiffness 100 при входе в экран ---------- */
  $$("[data-tick]").forEach(function (el) {
    var to = +el.dataset.tick, raw = el.textContent;
    if (mqR.matches || !to) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var x = 0, v = 0, last;
      setTimeout(function () {
        last = performance.now();
        (function step(now) {
          var dt = Math.min(.05, (now - last) / 1000); last = now;
          v += (100 * (to - x) - 60 * v) * dt; x += v * dt;
          if (to - x > .5) { el.textContent = Math.round(x); requestAnimationFrame(step); } else el.textContent = raw;
        })(last);
      }, el.closest(".hero") ? 1500 : 0); // в hero — после входа цифр
    }, { threshold: .6 });
    el.style.display = "inline-block"; el.style.minWidth = raw.length + "ch"; el.textContent = "0"; io.observe(el);
  });

  /* ---------- места под генерацию: включаются флагами в <html data-gen="video tundra recult"> ---------- */
  var GEN = (root.getAttribute("data-gen") || "").split(/\s+/);
  $$("img[data-gen-key]").forEach(function (img) {
    if (GEN.indexOf(img.dataset.genKey) < 0) return; // файла пока нет — остаётся текущее фото
    var pre = new Image();
    pre.onload = function () { img.removeAttribute("srcset"); img.src = pre.src; img.alt = img.dataset.genAlt; img.parentNode.classList.add("is-gen"); };
    pre.src = img.dataset.genSrc;
  });
  /* видео hero: два одинаковых ролика, конец одного перетекает в начало другого (кроссфейд 0,8 с) — без рывка на стыке.
     Только десктоп без reduced motion; на телефоне и при reduced остаётся poster (кадр того же ролика). */
  (function heroVideo() {
    var vs = $$(".hv"); if (!vs.length) return;
    if (GEN.indexOf("video") < 0) { vs.forEach(function (v) { v.remove(); }); return; }
    var wide = matchMedia("(min-width: 901px)"), cur = 0, loaded = false, seen = false, X = .9;
    function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    function can() { return seen && wide.matches && !mqR.matches && !KIT.still && !d.hidden; }
    vs.forEach(function (v, i) {
      v.addEventListener("timeupdate", function () {
        if (i !== cur || !v.duration || v.duration - v.currentTime > X) return;
        var n = vs[1 - i]; cur = 1 - i;
        n.currentTime = 0; n.style.zIndex = 2; v.style.zIndex = 1; play(n); n.classList.add("is-on");
        setTimeout(function () { if (cur !== i) { v.classList.remove("is-on"); v.pause(); } }, X * 1000 + 150);
      });
      v.addEventListener("error", function () { vs.forEach(function (x) { x.remove(); }); }); // нет файла — остаётся poster
    });
    function upd() {
      if (!can()) { vs.forEach(function (v) { v.pause(); }); return; }
      if (!loaded) { loaded = true; vs.forEach(function (v) { v.src = v.dataset.genSrc; }); }
      vs[cur].classList.add("is-on"); play(vs[cur]);
    }
    KIT.onView($(".hero__card"), function (on) { seen = on; upd(); });
    wide.addEventListener("change", upd); mqR.addEventListener("change", upd); d.addEventListener("visibilitychange", upd); d.addEventListener("kit:still", upd);
  })();

  /* ---------- трава на поверхности амбара (SVG) ---------- */
  (function () {
    var g = $(".grass"); if (!g) return; var s = "";
    for (var x = 160; x < 645; x += 11) { var h = 10 + ((x * 37) % 13), k = ((x * 13) % 9) - 4; s += '<path d="M' + x + ' 198q' + k + ' -' + (h / 2) + ' ' + (k * 1.6).toFixed(1) + ' -' + h + '"/>'; }
    g.innerHTML = s;
  })();

  /* ---------- GSAP: вход hero, параллакс, сцена ---------- */
  if (!G) { root.classList.remove("hero-pre"); return; }
  var scene = $(".scene"), steps = $$(".sc-btn"), caps = $$(".cap"), curStep = -1;
  function setStep(i) {
    if (i === curStep) return; curStep = i;
    caps.forEach(function (c, k) { c.classList.toggle("is-on", k === i); });
    steps.forEach(function (b, k) { b.classList.toggle("is-on", k === i); b.setAttribute("aria-pressed", k === i); });
  }
  var LBL = ["s0", "s1", "s2", "s3"];
  function buildScene() {
    var tl = G.timeline({ paused: true, defaults: { ease: "none" } });
    G.set(".chip", { opacity: 0 });
    tl.addLabel("s0", 0)
      .to(".pit-sludge,.pit-sheen", { scaleY: .55, transformOrigin: "50% 100%", duration: 1 }, .5)
      .fromTo(".mix", { opacity: 0 }, { opacity: 1, duration: .3 }, .5)
      .fromTo(".mix-path:not(.mix-path--back)", { drawSVG: "0%" }, { drawSVG: "100%", duration: .6, stagger: .08 }, .55)
      .fromTo(".mix-node", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .4, ease: "back.out(1.6)" }, .7);
    [["a", "#mp-a"], ["b", "#mp-b"], ["c", "#mp-c"], ["d", "#mp-d"]].forEach(function (p, i) {
      tl.fromTo(".chip-" + p[0], { opacity: 0 }, { opacity: 1, duration: .15 }, .7 + i * .06)
        .to(".chip-" + p[0], { motionPath: { path: p[1], align: p[1], alignOrigin: [.5, .5], start: 0, end: .55 }, duration: .8 }, .7 + i * .06)
        .to(".chip-" + p[0], { motionPath: { path: p[1], align: p[1], alignOrigin: [.5, .5], start: .55, end: 1 }, duration: .6 }, 2)
        .to(".chip-" + p[0], { opacity: 0, duration: .15 }, 2.5);
    });
    tl.addLabel("s1", 1.5)
      .to(".pit-sludge,.pit-sheen", { scaleY: 0, duration: .6 }, 2)
      .fromTo(".mix-path--back", { drawSVG: "0%" }, { drawSVG: "100%", duration: .5 }, 2.4)
      .fromTo(".lay", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .45, stagger: .18 }, 2.5)
      .fromTo(".lay-dots", { opacity: 0 }, { opacity: 1, duration: .4 }, 2.8)
      .addLabel("s2", 3)
      .to(".mix", { opacity: .25, duration: .4 }, 3.5)
      .fromTo(".topsoil", { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .4 }, 3.5)
      .fromTo(".grass path", { drawSVG: "0%" }, { drawSVG: "100%", duration: .5, stagger: { each: .008, from: "center" } }, 3.8)
      .fromTo(".use", { opacity: 0 }, { opacity: 1, duration: .3, stagger: .1 }, 4)
      .fromTo(".use path", { drawSVG: "50% 50%" }, { drawSVG: "0% 100%", duration: .4, stagger: .1 }, 4)
      .addLabel("s3", 4.5)
      .to({}, { duration: .5 });
    tl.eventCallback("onUpdate", function () { var t = tl.time(); setStep(t < 1 ? 0 : t < 2.5 ? 1 : t < 4 ? 2 : 3); });
    return tl;
  }

  var mm = G.matchMedia();
  mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 901px)", fine: "(hover:hover) and (pointer:fine)" }, function (ctx) {
    var c = ctx.conditions, tl = buildScene(), st = null, clicks = [];
    // сцена
    if (c.motion && c.wide) {
      st = ScrollTrigger.create({ trigger: scene, start: "top top", end: "+=320%", pin: ".scene__pin", scrub: .7, animation: tl });
      steps.forEach(function (b, i) { var f = function () { scrollToY(st.start + (st.end - st.start) * (tl.labels[LBL[i]] / tl.duration()) + 2); }; b.addEventListener("click", f); clicks.push([b, f]); });
      setStep(0);
    } else {
      tl.progress(1); setStep(3); // собранная статичная версия, этапы — кнопками
      steps.forEach(function (b, i) { var f = function () { if (c.motion) tl.tweenTo(LBL[i], { duration: .9, ease: "power2.inOut" }); else tl.seek(LBL[i]); setStep(i); }; b.addEventListener("click", f); clicks.push([b, f]); });
    }
    // hero
    if (c.motion) {
      var go = function () {
        root.classList.remove("hero-pre");
        var split = SplitText.create(".hero__h1", { type: "lines", mask: "lines" });
        var h = G.timeline({ defaults: { ease: "power3.out" } });
        h.from(".hero__card", { opacity: 0, duration: 1 }, 0)
          .from(".hero__poster", { scale: 1.16, duration: 1.8, ease: "power2.out" }, 0)
          .from(".hg-fill", { yPercent: 30, opacity: 0, duration: 1, stagger: .1 }, .1)
          .from(".hg-line", { drawSVG: "0%", duration: 1.3, stagger: .15, ease: "power2.inOut" }, .3)
          .from(".hg-lens", { scale: 0, transformOrigin: "50% 50%", duration: .9 }, .7)
          .from(".hero__kicker", { y: 14, opacity: 0, duration: .6 }, .35)
          .from(split.lines, { yPercent: 110, duration: 1.05, stagger: .09, ease: "power4.out" }, .45)
          .from(".hero__lead", { y: 18, opacity: 0, duration: .8 }, 1.15)
          .from(".hero__cta > *", { y: 18, opacity: 0, duration: .7, stagger: .08 }, 1.35)
          .from(".hero__facts li", { y: 14, opacity: 0, duration: .6, stagger: .08 }, 1.6)
          .from(".hero__ground-cap", { opacity: 0, duration: .6 }, 2.1);
        // тихая жизнь: линза отхода медленно «тает» и возвращается (цикл 64 с)
        G.to(".hg-lens", { scaleX: .82, x: 30, duration: 32, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 3 });
      };
      Promise.race([d.fonts ? d.fonts.ready : Promise.resolve(), new Promise(function (r) { setTimeout(r, 1200); })]).then(go);
      // параллакс фото
      G.to(".landfill__photo img", { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".landfill__photo", start: "top bottom", end: "bottom top", scrub: true } });
      if (c.wide) {
        // Scroll-Locked Video Hero (21st, id 25500): вместо блокировки body — pin ScrollTrigger.
        // Карточка раскрывается на весь экран, видео слегка наезжает (scale 1→1,06), текст растворяется в размытие,
        // в конце проявляется строка про Арктику; тонкая линия внизу показывает прогресс.
        var card = $(".hero__card"), clip0 = function () { card.style.clipPath = ""; return getComputedStyle(card).clipPath; };
        var ht = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".hero", start: "top top", end: "+=100%", pin: true, scrub: .6, invalidateOnRefresh: true } });
        ht.fromTo(card, { clipPath: clip0 }, { clipPath: "inset(0px 0px 0px 0% round 0px)", duration: .7 }, 0)
          .to(".hero__media", { scale: 1.06, duration: 1 }, 0)
          .to(".hero__hint", { opacity: 0, duration: .05 }, 0)
          .to(".hero__in", { opacity: 0, y: -24, filter: "blur(10px)", duration: .35 }, .05)
          .to(".hero__shade", { opacity: 1, duration: .4 }, .3)
          .fromTo(".hero__tag", { opacity: 0, y: 20, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: .2 }, .72)
          .fromTo(".hero__bar i", { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0);
      }
    } else root.classList.remove("hero-pre");
    // параллакс фото hero за мышью (6–12 px)
    var pm = null, hero = $(".hero");
    if (c.motion && c.fine) {
      var img = $(".hero__poster").parentNode, qx = G.quickTo(img, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(img, "y", { duration: 1.2, ease: "power3" });
      pm = function (e) { qx((e.clientX / innerWidth - .5) * -20); qy((e.clientY / innerHeight - .5) * -12); };
      hero.addEventListener("pointermove", pm);
    }
    return function () { clicks.forEach(function (p) { p[0].removeEventListener("click", p[1]); }); if (pm) hero.removeEventListener("pointermove", pm); tl.kill(); };
  });
  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
