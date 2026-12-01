/* АО «Водоканал», Якутск: путь воды через страницу, курсор-капля, показания, отключения, версия для слабовидящих */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function start() {
    var K = window.KIT || {}, REDUCED = !!K.REDUCED, FINE = !!K.FINE, G = window.gsap;
    var calm = function () { return REDUCED || K.still || root.classList.contains("a11y"); };

    /* ---------- версия для слабовидящих ---------- */
    var panel = $("#a11y"), opens = $$("[data-a11y-open]"), KEY = "vk-a11y";
    var st = { on: root.classList.contains("a11y"), fs: root.dataset.fs || "1", scheme: root.dataset.scheme || "base", ls: root.dataset.ls || "0", img: root.dataset.img || "on" };
    function sync() { $$("input[type=radio]", panel).forEach(function (i) { i.checked = String(st[i.name]) === i.value; }); }
    function apply() {
      root.classList.toggle("a11y", st.on);
      ["fs", "scheme", "ls", "img"].forEach(function (k) { if (st.on) root.dataset[k] = st[k]; else delete root.dataset[k]; });
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
      requestAnimationFrame(function () { pipe.build(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
    }
    function openPanel(v) {
      panel.hidden = !v; opens.forEach(function (b) { b.setAttribute("aria-expanded", v); });
      if (v) { sync(); var m = $("[data-menu]"); if (m && m.classList.contains("is-open")) $("[data-burger]").click(); scrollTo(0, 0); if (K.lenis) K.lenis.scrollTo(0, { immediate: true, force: true }); var f = $("input:checked", panel) || $("input", panel); f && f.focus(); }
    }
    opens.forEach(function (b) { b.addEventListener("click", function () { if (!st.on) { st.on = true; apply(); } openPanel(panel.hidden); }); });
    panel.addEventListener("change", function (e) { if (e.target.name) { st[e.target.name] = e.target.value; st.on = true; apply(); } });
    $("[data-a11y-close]").addEventListener("click", function () { openPanel(false); opens[0].focus(); });
    $("[data-a11y-off]").addEventListener("click", function () { st.on = false; apply(); openPanel(false); opens[0].focus(); });
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { openPanel(false); opens[0].focus(); } });

    /* ---------- кнопки: текст перекатывается, заливка из точки входа ---------- */
    $$(".bt").forEach(function (b) { var s = d.createElement("span"); s.textContent = b.textContent; b.textContent = ""; b.appendChild(s); });
    $$(".q,[data-fill]").forEach(function (el) {
      el.addEventListener("pointerenter", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--mx", (e.clientX - r.left) + "px"); el.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });
    $$(".spot").forEach(function (el) {
      el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--x", (e.clientX - r.left) + "px"); el.style.setProperty("--y", (e.clientY - r.top) + "px"); });
    });
    $$("[data-demo-form]").forEach(function (f) { f.addEventListener("submit", function () { var b = $("button[type=submit]", f); b && b.classList.add("busy"); }, true); });

    /* ---------- курсор-капля: наклоняется по движению, у ссылок — кольцо с подписью, клик — круги на воде ---------- */
    var cur = $(".cur");
    if (FINE && !REDUCED && cur) {
      d.body.classList.add("has-cur");
      var drop = $(".cur-drop", cur), ring = $(".cur-ring", cur), lab = $("b", ring);
      var mx = -99, my = -99, rx = -99, ry = -99, px = -99, py = -99, ang = 45, id = 0;
      var loop = function () {
        rx += (mx - rx) * .2; ry += (my - ry) * .2;
        var vx = mx - px, vy = my - py, sp = Math.hypot(vx, vy); px = mx; py = my;
        if (sp > 1.5) { var a = Math.atan2(vy, vx) * 180 / Math.PI + 225; ang += ((((a - ang) % 360) + 540) % 360 - 180) * .25; }
        drop.style.transform = "translate(" + mx + "px," + my + "px) rotate(" + ang.toFixed(1) + "deg)";
        ring.style.translate = rx.toFixed(1) + "px " + ry.toFixed(1) + "px";
        id = Math.abs(mx - rx) + Math.abs(my - ry) > .3 || sp > .3 ? requestAnimationFrame(loop) : 0;
      };
      addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; cur.classList.remove("is-idle"); if (!id) id = requestAnimationFrame(loop); }, { passive: true });
      d.addEventListener("pointerover", function (e) {
        var t = e.target.closest("a,button,label,[data-cur]");
        cur.classList.toggle("is-link", !!t && !t.matches(".field,.agree"));
        lab.textContent = t ? (t.dataset.cur || (t.matches("a[href^='tel:']") ? "Позвонить" : t.matches("a[target]") ? "Открыть" : "")) : "";
        cur.classList.toggle("is-hidden", !!e.target.closest("input,textarea,select"));
        cur.classList.toggle("on-dark", !!e.target.closest("[data-theme=night],.util,.ftr"));
      });
      d.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || root.classList.contains("a11y")) return; var r = d.createElement("i"); r.className = "ripple"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px"; d.body.appendChild(r); setTimeout(function () { r.remove(); }, 820); });
      d.documentElement.addEventListener("mouseleave", function () { cur.classList.add("is-idle"); });
    }

    /* ---------- путь воды: линия через разделы, капля, станции ---------- */
    var NS = "http://www.w3.org/2000/svg";
    var pipe = (function () {
      var route = $(".route"), svg = $(".pipe"), track = $(".pipe-track"), flow = $(".pipe-flow"), dropG = $(".pipe-drop"), grad = $("#flow");
      var stops = $$(".stop", route), L = 0, samples = [], stopLen = [], cur = 0, target = 0, id = 0, built = false;
      function build() {
        var rr = route.getBoundingClientRect(), W = route.clientWidth, H = route.clientHeight;
        if (!stops.length || !W) return;
        var pts = stops.map(function (s) { var r = s.getBoundingClientRect(); return [r.left + r.width / 2 - rr.left, r.top + r.height / 2 - rr.top]; });
        var rw = parseFloat(getComputedStyle(root).getPropertyValue("--rw")) || 88, w = Math.min(26, rw * .3);
        var endRiver = $(".river--end"), ry = endRiver && endRiver.offsetHeight ? endRiver.getBoundingClientRect().top - rr.top + endRiver.offsetHeight * .53 : pts[pts.length - 1][1] + 80;
        var x0 = pts[0][0], dpath = "M" + x0 + " -70 L" + x0 + " " + pts[0][1];
        for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], s = i % 2 ? w : -w, dy = b[1] - a[1]; dpath += " C" + (a[0] + s) + " " + (a[1] + dy * .33) + " " + (b[0] - s) + " " + (a[1] + dy * .66) + " " + b[0] + " " + b[1]; }
        var last = pts[pts.length - 1];
        dpath += " L" + last[0] + " " + (ry - 40);
        var tmp = d.createElementNS(NS, "path"); tmp.setAttribute("d", dpath); svg.appendChild(tmp); var Lv = tmp.getTotalLength(); svg.removeChild(tmp);
        dpath += " Q" + last[0] + " " + ry + " " + (last[0] + 40) + " " + ry + " L" + Math.min(W - 20, last[0] + 220) + " " + ry;
        track.setAttribute("d", dpath); flow.setAttribute("d", dpath);
        L = flow.getTotalLength(); samples = [];
        var N = Math.max(300, Math.round(L / 6));
        for (var k = 0; k <= N; k++) { var l = L * k / N, p = flow.getPointAtLength(l); samples.push([l, l <= Lv ? p.y : ry - 40 + (l - Lv) * .7]); }
        stopLen = pts.map(function (p) { return lenAt(p[1]); });
        flow.style.strokeDasharray = L + " " + (L + 10);
        grad.setAttribute("y2", H);
        var yw = pts[stops.findIndex(function (s) { return s.classList.contains("stop--waste"); })], yc = pts[stops.findIndex(function (s) { return s.classList.contains("stop--clean"); })];
        if (yw && yc) {
          var a1 = clamp((yw[1] - 140) / H, 0, 1), a2 = clamp((yw[1] - 40) / H, 0, 1), c1 = clamp((yc[1] - 60) / H, 0, 1), c2 = clamp((yc[1] + 30) / H, 0, 1);
          $("[data-a]", grad).setAttribute("offset", a1); $("[data-b]", grad).setAttribute("offset", a2); $("[data-c]", grad).setAttribute("offset", c1); $("[data-d]", grad).setAttribute("offset", c2);
        }
        built = true; onScroll(true);
      }
      function lenAt(y) { var lo = 0, hi = samples.length - 1; if (!samples.length) return 0; if (y <= samples[0][1]) return 0; if (y >= samples[hi][1]) return L; while (hi - lo > 1) { var m = (lo + hi) >> 1; if (samples[m][1] < y) lo = m; else hi = m; } var A = samples[lo], B = samples[hi]; return A[0] + (B[0] - A[0]) * ((y - A[1]) / ((B[1] - A[1]) || 1)); }
      function paint() {
        flow.style.strokeDashoffset = (L - cur).toFixed(1);
        var p = flow.getPointAtLength(cur), q = flow.getPointAtLength(Math.min(L, cur + 2)), a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI - 90;
        if (cur >= L - 1) a = -90;
        dropG.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + a.toFixed(1) + ")");
        dropG.style.opacity = cur > 2 && cur < L - 4 ? 1 : 0;
        stops.forEach(function (s, i) { s.classList.toggle("on", cur >= stopLen[i] - 2); });
      }
      function step() { cur += (target - cur) * .14; if (Math.abs(target - cur) < .5) { cur = target; id = 0; } else id = requestAnimationFrame(step); paint(); }
      function onScroll(now) {
        if (!built) return;
        var rr = route.getBoundingClientRect();
        target = calm() ? L : lenAt(innerHeight * .62 - rr.top);
        if (now === true || calm()) { cur = target; paint(); return; }
        if (!id) id = requestAnimationFrame(step);
      }
      if (window.ResizeObserver) { var t = 0; new ResizeObserver(function () { clearTimeout(t); t = setTimeout(build, 120); }).observe(route); }
      return { build: build, scroll: onScroll };
    })();

    /* ---------- миссия «зажигается» по словам ---------- */
    var words = $("[data-words]"), wds = [];
    if (words) {
      var txt = words.textContent; words.setAttribute("aria-label", txt.replace(/\s+/g, " ").trim()); words.textContent = "";
      txt.split(/ +/).forEach(function (w, i, a) { var s = d.createElement("span"); s.className = "wd"; s.setAttribute("aria-hidden", "true"); s.textContent = w; words.appendChild(s); if (i < a.length - 1) words.appendChild(d.createTextNode(" ")); wds.push(s); });
    }
    function litWords() {
      if (!wds.length) return;
      if (calm()) { wds.forEach(function (w) { w.classList.add("lit"); }); return; }
      var r = words.getBoundingClientRect(), p = clamp((innerHeight * .82 - r.top) / (innerHeight * .5 + r.height * .4), 0, 1), n = Math.round(p * wds.length);
      wds.forEach(function (w, i) { w.classList.toggle("lit", i < n); });
    }

    /* ---------- прогресс, меню, общий обработчик прокрутки ---------- */
    var bar = $(".progress i"), nav = $("[data-menu]"), runner = $(".runner"), links = $$("a[href^='#']", nav), secs = links.map(function (a) { return $(a.hash); });
    var curLink = null;
    function menu() {
      var y = innerHeight * .4, on = null;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < y) on = links[i]; });
      if (on === curLink) return; curLink = on;
      links.forEach(function (a) { a.classList.toggle("on", a === on); if (a === on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      if (runner) { if (on && innerWidth > 900) { runner.style.opacity = 1; runner.style.width = on.offsetWidth + "px"; runner.style.transform = "translateX(" + on.offsetLeft + "px)"; } else runner.style.opacity = 0; }
    }
    var tick = false;
    function onScroll() {
      tick = false;
      var max = root.scrollHeight - innerHeight; if (bar) bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
      pipe.scroll(); litWords(); menu();
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
    addEventListener("resize", function () { curLink = undefined; menu(); });
    d.addEventListener("kit:still", function () { pipe.scroll(true); litWords(); });

    /* ---------- окно приёма показаний ---------- */
    var now = new Date(), day = now.getDate(), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    var MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
    var plural = function (n, a, b, c) { var m = n % 100, k = n % 10; return m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c; };
    var wd = $(".win-days"), wt = $(".win-t"), heroW = $("[data-window]"), msg, short;
    if (wd) for (var i = 1; i <= dim; i++) { var e = d.createElement("i"); if (i >= 20 && i <= 25) e.className = "w"; if (i === day) e.className += " t"; wd.appendChild(e); }
    if (day >= 20 && day <= 25) { var left = 25 - day + 1; msg = "Приём открыт: осталось " + left + " " + plural(left, "день", "дня", "дней") + ", до 25 " + MON[now.getMonth()] + " включительно"; short = "Приём открыт до 25-го"; }
    else if (day < 20) { var n = 20 - day; msg = "Приём откроется 20 " + MON[now.getMonth()] + " — через " + n + " " + plural(n, "день", "дня", "дней"); short = "Приём с 20-го, через " + n + " " + plural(n, "день", "дня", "дней"); }
    else { msg = "Приём закрыт, следующий — с 20 по 25 " + MON[(now.getMonth() + 1) % 12]; short = "Следующий приём с 20 " + MON[(now.getMonth() + 1) % 12]; }
    if (wt) wt.innerHTML = msg + "<small>Сегодня " + day + " " + MON[now.getMonth()] + ". Окно приёма — с 20 по 25 число каждого месяца.</small>";
    if (heroW) heroW.textContent = short;

    /* ---------- отключения: график ремонтных работ с поиском по улице ---------- */
    var TE = "АО «Теплоэнергия»", VK = "АО «Водоканал»", HV = "холодной воды", HGV = "холодной и горячей воды";
    var OUT = [
      { d: "2026-11-30", it: [[ "10:00–12:00", TE, HV, "ул. Лонгинова, 42/1, 42/2, 42/3, 42/4, 42/5, 42/6, + ч/с 42б, 42/3б, 42/3а, 42/7, 50/1, 50/2, 52/1, 52/2, 70" ], [ "10:00–12:00", TE, HV, "ул. Гимеинская, 1/1, 2, 6, 6/1, 7 (д/с №41 «Росинка»), 8, 9/1, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 21а, 21Б, 22, 23, 25, 25/1, 26, 27, 29, 30, 31, 32, 32/1, 33, 34, 36, 38" ]] },
      { d: "2026-12-01", it: [[ "10:00–14:00", TE, HV, "Сергеляхское шоссе 11 км, 3, 6, 6/3, 6а, 10 км, 47 (Республиканский реабилитационный центр для детей и подростков) + ч/с" ]] },
      { d: "2026-12-04", it: [[ "10:00–13:00", VK, HV, "203 мкр., корпус 7" ]] },
      { d: "2026-12-08", it: [[ "10:00–12:00", TE, HV, "ул. Ярославского, 41, ул. Кулаковского, 4, 4/1, 4/2, 6, ул. Чернышевского, 22/1, 22/2, 22/3" ], [ "10:00–14:00", TE, HGV, "ул. Лонгинова, 21, 23, 23/1, 25, 25/1, 25/2, 25/3, 27, 27/1, 27/3, 28, 29, 29/3, 31, 31/1, 31/3, 32, 32/1, 32/2, 32/3, 32/4, 34, 34г, 36, 36/1, 36/2, 38, 38/1, 40/2, 40/4, 40/5, 40/5а, 40/5б, 42/1, 42/2, 42/3, 42/4, 42/5, 42/6, ул. Н. Карьерная, 1/1, 2, 2/1, 4, 4/1, 6, 10, 12, 16, 17, 18, 20/1, 20/2, 20/3, 20/4, 21, 22/2, 23, 25/1, 27/1, 29/1, 27, 29, ул. Чайковского, 30/1, 30/2, 30/3, 30/4, ул. Степана Васильева, 10, ул. Винокурова, 21, школа №20 (ул. Чайковского, 30) + ч/с" ], [ "10:00–14:00", TE, HV, "Сергеляхское шоссе, 11 км, д. 2, 3, 6, 6/3, 6а, Сергеляхское шоссе 10 км, 47 (реабилитационный центр) + ч/с" ]] }
    ];
    var iso = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
    var dname = function (s) { var p = s.split("-"); return +p[2] + " " + MON[+p[1] - 1]; };
    var upcoming = OUT.filter(function (o) { return o.d >= iso; }), days = upcoming.length ? upcoming : OUT;
    var tabsBox = $("[data-out-days]"), list = $("#out-list"), q = $("[data-out-q]"), sel = days[0].d;
    var heroT = $("[data-today]"), todayO = OUT.filter(function (o) { return o.d === iso; })[0];
    if (heroT) heroT.textContent = todayO ? "Сегодня " + todayO.it.length + " " + plural(todayO.it.length, "ремонт", "ремонта", "ремонтов") + " по графику" : "Ближайший ремонт: " + dname(days[0].d);
    days.forEach(function (o) {
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.dataset.d = o.d;
      b.innerHTML = (o.d === iso ? "Сегодня" : dname(o.d)) + "<small>" + o.it.length + "</small>";
      b.addEventListener("click", function () { sel = o.d; q.value = ""; render(); });
      tabsBox.appendChild(b);
    });
    var norm = function (s) { return s.toLowerCase().replace(/ё/g, "е"); };
    function mark(p, text, needle) {
      var i = needle ? norm(text).indexOf(needle) : -1;
      if (i < 0) { p.textContent = text; return false; }
      var m = d.createElement("mark"); m.textContent = text.slice(i, i + needle.length);
      p.append(text.slice(0, i), m, text.slice(i + needle.length)); return true;
    }
    function render() {
      var needle = norm(q.value.trim().replace(/^(ул\.?|улица)\s*/i, "")), n = 0;
      $$("button", tabsBox).forEach(function (b) { b.setAttribute("aria-selected", !needle && b.dataset.d === sel); });
      list.textContent = "";
      (needle ? days : days.filter(function (o) { return o.d === sel; })).forEach(function (o) {
        o.it.forEach(function (it) {
          if (needle && norm(it[3]).indexOf(needle) < 0) return;
          var c = d.createElement("article"); c.className = "oc"; c.style.setProperty("--n", n++);
          var t = d.createElement("div"); t.className = "oc-t";
          var b = d.createElement("b"); b.textContent = (needle ? dname(o.d) + ", " : "") + it[0];
          var s = d.createElement("span"); s.textContent = "Ограничение " + it[2] + " · работы " + it[1];
          t.append(b, s);
          var p = d.createElement("p"); if (mark(p, it[3], needle)) c.classList.add("hit");
          c.append(t, p); list.appendChild(c);
        });
      });
      if (!n) { var z = d.createElement("p"); z.className = "out-none"; z.textContent = needle ? "Ваш адрес не найден в графике ремонтных работ. Если воды нет — звоните в диспетчерскую: 509-453." : "По графику на этот день работ нет."; list.appendChild(z); }
    }
    q.addEventListener("input", render); render();

    /* ---------- аккордеоны: этапы подключения и вопросы (сетка 0fr→1fr) ---------- */
    $$("[data-con] .con-b").forEach(function (b, _, all) {
      b.addEventListener("click", function () { var open = b.getAttribute("aria-expanded") !== "true"; all.forEach(function (x) { x.setAttribute("aria-expanded", x === b && open); }); });
    });
    $$("[data-acc] .acc-i").forEach(function (it) {
      var b = $("button", it); b.addEventListener("click", function () { var o = !it.classList.contains("open"); it.classList.toggle("open", o); b.setAttribute("aria-expanded", o); });
    });
    $$(".steps li").forEach(function (li, i) { li.style.setProperty("--n", i); });

    /* ---------- иней в hero: блики-кристаллы ---------- */
    var cv = $(".frost");
    if (cv && K.raf) {
      var cx = cv.getContext("2d"), gl = [], dpr = Math.min(2, devicePixelRatio || 1), cw = 0, ch = 0;
      var size = function () { cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * dpr; cv.height = ch * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
      size(); addEventListener("resize", size);
      for (var g = 0; g < 46; g++) gl.push({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3.5, ph: Math.random() * 6.3, sp: .4 + Math.random() * .9, dr: (Math.random() - .5) * .004 });
      K.raf(cv, function (t) {
        if (root.classList.contains("a11y")) { cx.clearRect(0, 0, cw, ch); return; }
        cx.clearRect(0, 0, cw, ch);
        gl.forEach(function (p) {
          var a = Math.max(0, Math.sin(t / 1000 * p.sp + p.ph)) * .75, x = ((p.x + t / 1000 * p.dr) % 1 + 1) % 1 * cw, y = p.y * ch, r = p.r * (.6 + a);
          if (a < .02) return;
          cx.strokeStyle = "rgba(22,119,188," + (a * .55).toFixed(3) + ")"; cx.lineWidth = 1;
          cx.beginPath(); cx.moveTo(x - r * 2, y); cx.lineTo(x + r * 2, y); cx.moveTo(x, y - r * 2); cx.lineTo(x, y + r * 2); cx.stroke();
          cx.fillStyle = "rgba(255,255,255," + a.toFixed(3) + ")"; cx.beginPath(); cx.arc(x, y, r * .45, 0, 6.29); cx.fill();
        });
      }, 24);
    }

    /* ---------- hero: оркестрованный вход и тихая жизнь ---------- */
    var seen = root.classList.contains("seen");
    try { sessionStorage.setItem("vk-seen", 1); } catch (e) {}
    var curtain = $(".curtain");
    if (!G || REDUCED) { if (curtain) curtain.remove(); }
    else {
      if (window.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin);
      if (window.SplitText) G.registerPlugin(SplitText);
      var tl = G.timeline({ defaults: { ease: "power3.out" } }), t0 = 0;
      if (curtain && !seen) { tl.to(curtain, { yPercent: -100, duration: .6, ease: "power3.inOut", onComplete: function () { curtain.remove(); } }, .5); t0 = .7; } else if (curtain) curtain.remove();
      if (window.DrawSVGPlugin) tl.from(".hero .river path", { drawSVG: 0, duration: 1.4, stagger: .15, ease: "power2.inOut" }, t0);
      tl.from(".eyebrow", { y: 14, autoAlpha: 0, duration: .6 }, t0 + .05);
      if (window.SplitText) { var sp = SplitText.create(".h1", { type: "lines", mask: "lines", linesClass: "ln" }); tl.from(sp.lines, { yPercent: 110, duration: 1, stagger: .1 }, t0 + .1); }
      tl.from(".lead", { y: 18, autoAlpha: 0, duration: .8 }, t0 + .55)
        .fromTo(".hero .q", { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .7, stagger: .08 }, t0 + .75)
        .fromTo(".today", { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9 }, t0 + .9)
        .from(".river-l", { autoAlpha: 0, x: -12, duration: .6 }, t0 + 1.3);
      if (FINE) {
        var today = $(".today"), hero = $(".hero");
        hero.addEventListener("pointermove", function (e) { if (calm()) return; var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; G.to(today, { x: x * -10, y: y * -8, duration: 1.2, ease: "power2.out", overwrite: "auto" }); });
      }
      /* параллакс фото, scrub */
      if (window.ScrollTrigger) $$("[data-speed]").forEach(function (img) {
        G.fromTo(img, { yPercent: -parseFloat(img.dataset.speed) * 100 }, { yPercent: parseFloat(img.dataset.speed) * 100, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: .6 } });
        img.style.scale = "1.14";
      });
    }

    pipe.build(); onScroll();
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { pipe.build(); });
    addEventListener("load", function () { pipe.build(); });
  }
  if (window.KIT) start(); else d.addEventListener("kit:ready", start);
})();
