/* «Сиверко» — концепция студии. Сцена сборки блюда, меню, бронь по схеме зала. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, RM = !!K.REDUCED, FINE = !!K.FINE;
  var G = window.gsap, ST = window.ScrollTrigger, anim = G && ST && !RM;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  function go(el) { if (K.lenis) K.lenis.scrollTo(el, { offset: -70 }); else el.scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }

  /* прогресс страницы */
  var bar = $(".progress i");
  addEventListener("scroll", function () { var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")"; }, { passive: true });

  /* курсор-свеча */
  if (FINE && !RM) {
    var cur = $(".cur"), lab = $(".cur span"), glow = $(".glow"), mx = -99, my = -99, gx = -99, gy = -99, raf = 0;
    var loop = function () { gx += (mx - gx) * .12; gy += (my - gy) * .12; glow.style.transform = "translate(" + gx + "px," + gy + "px)"; raf = Math.abs(mx - gx) + Math.abs(my - gy) > .5 ? requestAnimationFrame(loop) : 0; };
    addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; root.classList.add("is-ptr");
      cur.style.transform = "translate(" + mx + "px," + my + "px)";
      var t = e.target.closest && e.target.closest("[data-cursor]");
      cur.classList.toggle("is-lab", !!t); if (t) lab.textContent = t.dataset.cursor;
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { root.classList.remove("is-ptr"); });
  }

  /* hero: вход ≤ 3,5 с */
  if (anim) {
    var tl = G.timeline({ defaults: { ease: "power3.out" } });
    root.classList.remove("pre");
    tl.from(".hero__bg img", { scale: 1.14, duration: 2.6, ease: "power2.out" }, 0)
      .from(".hero__shade", { opacity: .6, duration: 1.6 }, 0)
      .fromTo(".hero__ring circle", { strokeDasharray: 1300, strokeDashoffset: 1300 }, { strokeDashoffset: 0, duration: 2.4, stagger: .25, ease: "power2.inOut" }, .2)
      .from(".hero__tag", { opacity: 0, y: 14, duration: .8 }, .35)
      .from(".hero__t .ln>span", { yPercent: 105, duration: 1.2, stagger: .14, ease: "expo.out" }, .45)
      .from(".hero__lead", { opacity: 0, y: 20, duration: 1 }, 1.1)
      .from(".hero__cta .btn", { opacity: 0, y: 18, duration: .8, stagger: .1 }, 1.35)
      .from(".hero__meta > div", { opacity: 0, y: 12, duration: .8, stagger: .08 }, 1.6);
    G.to(".hero__bg img", { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.to(".hero__ring", { rotate: 50, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.fromTo(".banq__bg", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".banq", start: "top bottom", end: "bottom top", scrub: true } });
  } else root.classList.remove("pre");

  /* сигнатурная сцена: прокрутка собирает блюдо по слоям */
  (function dish() {
    var sec = $("#bludo"), imgs = $$(".dish__plates img"), btns = $$(".steps button"), plates = $(".dish__plates"),
      prog = $(".dish__prog"), lnum = $(".dish__label b"), lname = $(".dish__label strong"), N = imgs.length - 1, cur = -1, st = null;
    function setStep(i) {
      if (i === cur) return; cur = i;
      btns.forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      lnum.textContent = i; lname.textContent = btns[i].querySelector("strong").textContent;
    }
    function render(p) {
      var t = p * N;
      imgs.forEach(function (im, i) { if (i) im.style.opacity = clamp((t - i + .75) / .5, 0, 1); });
      prog.style.strokeDashoffset = 1 - p;
      plates.style.transform = "rotate(" + ((1 - p) * -28).toFixed(2) + "deg) scale(" + (1.06 - p * .06).toFixed(3) + ")";
      setStep(Math.round(t));
    }
    if (anim) {
      imgs.forEach(function (im) { im.classList.add("on"); im.style.transition = "none"; im.loading = "eager"; });
      st = ST.create({ trigger: sec, pin: ".dish__pin", start: "top top", end: "+=320%", scrub: .6, onUpdate: function (s) { render(s.progress); } });
      render(0);
    } else {
      setStep(0);
      var show = function (i) { imgs.forEach(function (im, k) { im.classList.toggle("on", k <= i); }); prog.style.strokeDashoffset = 1 - i / N; setStep(i); };
    }
    function pick(i) {
      if (st) { var y = st.start + (st.end - st.start) * (i / N) + 2; if (K.lenis) K.lenis.scrollTo(y); else scrollTo({ top: y, behavior: "smooth" }); }
      else show(i);
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { pick(i); });
      b.addEventListener("keydown", function (e) {
        var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!k) return;
        e.preventDefault(); var j = clamp(i + k, 0, N); btns[j].focus(); pick(j);
      });
    });
  })();

  /* меню: вкладки */
  (function menu() {
    var tabs = $$(".menu__tabs [role=tab]"), fig = $(".menu__fig"), img = fig && fig.querySelector("img");
    function sel(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
      if (focus) t.focus();
      var p = $("#" + t.getAttribute("aria-controls"));
      if (anim) G.from(p.children, { opacity: 0, y: 16, duration: .6, stagger: .05, ease: "power3.out", clearProps: "all" });
      if (img && img.getAttribute("src") !== t.dataset.img) {
        fig.classList.add("swap"); setTimeout(function () { img.src = t.dataset.img; img.onload = function () { fig.classList.remove("swap"); }; }, RM ? 0 : 300);
      }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { sel(t); });
      t.addEventListener("keydown", function (e) {
        var k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (e.key === "Home") k = -i; if (e.key === "End") k = tabs.length - 1 - i;
        if (k === undefined) return; e.preventDefault(); sel(tabs[(i + k + tabs.length) % tabs.length], true);
      });
    });
  })();

  /* бронь */
  (function book() {
    var f = $("#bk"), fDate = $("#f-date"), fTime = $("#f-time"), fG = $("#f-guests"), fName = $("#f-name"), fPhone = $("#f-phone"), fAgree = $("#f-agree"), fWish = $("#f-wish");
    var pickEl = $("#pick"), gT = $("#tables"), NS = "http://www.w3.org/2000/svg", selId = null;
    var ZN = { main: "Основной зал", pano: "Панорама", banq: "«Протока»" };
    var T = [
      { id: "1", z: "main", s: 2, x: 200, y: 70, r: 22 }, { id: "2", z: "main", s: 2, x: 290, y: 70, r: 22 },
      { id: "3", z: "main", s: 4, x: 90, y: 160, r: 30 }, { id: "4", z: "main", s: 4, x: 210, y: 170, r: 30 },
      { id: "5", z: "main", s: 4, x: 330, y: 170, r: 30 }, { id: "6", z: "main", s: 6, x: 110, y: 280, w: 110, h: 44 },
      { id: "7", z: "main", s: 6, x: 290, y: 280, w: 110, h: 44 },
      { id: "П1", z: "pano", s: 2, x: 520, y: 80, r: 22 }, { id: "П2", z: "pano", s: 4, x: 510, y: 170, r: 30 },
      { id: "П3", z: "pano", s: 4, x: 510, y: 270, r: 30 }, { id: "П4", z: "pano", s: 2, x: 520, y: 400, r: 22 },
      { id: "Б", z: "banq", s: 24, x: 215, y: 445, w: 330, h: 40 }
    ];
    var pad = function (n) { return (n < 10 ? "0" : "") + n; }, iso = function (dt) { return dt.getFullYear() + "-" + pad(dt.getMonth() + 1) + "-" + pad(dt.getDate()); };
    var today = new Date(), max = new Date(); max.setDate(max.getDate() + 60);
    var dflt = new Date(); if (today.getHours() >= 18) dflt.setDate(dflt.getDate() + 1); // вечером по умолчанию — завтра
    fDate.min = iso(today); fDate.max = iso(max); fDate.value = iso(dflt);
    for (var h = 12; h <= 22; h++) ["00", "30"].forEach(function (m) { if (h === 22 && m === "30") return; var o = d.createElement("option"); o.textContent = o.value = h + ":" + m; fTime.appendChild(o); });
    fTime.value = "19:00";

    /* занятость — детерминированная выдумка от даты и времени */
    function busy(t) { var s = fDate.value + fTime.value + t.id, x = 7; for (var i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) % 997; return t.z !== "banq" && x % 3 === 0; }
    function guests() { var n = parseInt(fG.value, 10); return isNaN(n) ? 0 : n; }
    function zone() { return f.zone.value; }
    function fits(t) { var g = guests(); return t.z === "banq" ? g >= 1 : g <= t.s; }

    T.forEach(function (t) {
      var g = d.createElementNS(NS, "g"), top, k;
      g.setAttribute("class", "tb"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.dataset.id = t.id;
      if (t.r) {
        for (k = 0; k < t.s; k++) { var a = k / t.s * Math.PI * 2 - Math.PI / 2, c = d.createElementNS(NS, "circle"); c.setAttribute("class", "t-seat"); c.setAttribute("cx", t.x + Math.cos(a) * (t.r + 10)); c.setAttribute("cy", t.y + Math.sin(a) * (t.r + 10)); c.setAttribute("r", 5); g.appendChild(c); }
        top = d.createElementNS(NS, "circle"); top.setAttribute("cx", t.x); top.setAttribute("cy", t.y); top.setAttribute("r", t.r);
      } else {
        var per = t.s / 2, x0 = t.x - t.w / 2, y0 = t.y - t.h / 2;
        for (k = 0; k < per; k++) [y0 - 9, y0 + t.h + 9].forEach(function (yy) { var c = d.createElementNS(NS, "circle"); c.setAttribute("class", "t-seat"); c.setAttribute("cx", x0 + (k + .5) * t.w / per); c.setAttribute("cy", yy); c.setAttribute("r", t.s > 6 ? 4 : 5); g.appendChild(c); });
        top = d.createElementNS(NS, "rect"); top.setAttribute("x", x0); top.setAttribute("y", y0); top.setAttribute("width", t.w); top.setAttribute("height", t.h); top.setAttribute("rx", 6);
      }
      var hit = d.createElementNS(NS, "rect"), m = 16, hw = (t.r ? t.r + 10 : t.w / 2) + m, hh = (t.r ? t.r + 10 : t.h / 2 + 9) + m; // зона касания ≥ 44 px на телефоне
      hit.setAttribute("x", t.x - hw); hit.setAttribute("y", t.y - hh); hit.setAttribute("width", hw * 2); hit.setAttribute("height", hh * 2); hit.setAttribute("fill", "transparent"); g.insertBefore(hit, g.firstChild);
      top.setAttribute("class", "t-top"); g.appendChild(top);
      var tx = d.createElementNS(NS, "text"); tx.setAttribute("x", t.x); tx.setAttribute("y", t.y + 4); tx.setAttribute("text-anchor", "middle"); tx.textContent = t.id === "Б" ? "Банкетный стол · 24" : t.id; g.appendChild(tx);
      g.addEventListener("click", function () { choose(t); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(t); } });
      gT.appendChild(g); t.el = g;
    });

    function choose(t) {
      if (busy(t)) { pickEl.textContent = "Стол " + t.id + " занят в это время — выберите другой"; return; }
      if (!fits(t)) { pickEl.textContent = "Стол " + t.id + " на " + t.s + " гостей — для " + guests() + " не подойдёт"; return; }
      if (zone() !== t.z) { f.zone.value = t.z; }
      selId = selId === t.id ? null : t.id; paint();
    }
    function paint() {
      var g = guests(), z = zone();
      $$(".zones input").forEach(function (r) { r.disabled = r.value !== "banq" && g > 6; });
      if (g > 6 && z !== "banq") { f.zone.value = z = "banq"; }
      T.forEach(function (t) {
        var b = busy(t), ok = fits(t) && t.z === z;
        if (selId === t.id && (b || !ok)) selId = null;
        t.el.classList.toggle("is-busy", b); t.el.classList.toggle("is-off", !ok && !b); t.el.classList.toggle("is-sel", selId === t.id);
        t.el.setAttribute("aria-pressed", selId === t.id);
        t.el.setAttribute("aria-label", (t.id === "Б" ? "Банкетный стол, до 24 гостей" : "Стол " + t.id + ", " + t.s + " места") + ", " + ZN[t.z] + ", " + (b ? "занят" : ok ? "свободен" : "не подходит"));
      });
      var s = T.filter(function (t) { return t.id === selId; })[0];
      pickEl.textContent = s ? (s.id === "Б" ? "Выбран банкетный стол в «Протоке»" : "Выбран стол " + s.id + " · " + ZN[s.z] + " · " + s.s + " места")
        : g > 6 ? "Компания больше 6 гостей — предложим зал «Протока»" : "Стол не выбран — подберём лучший свободный";
    }
    [fDate, fTime].forEach(function (el) { el.addEventListener("change", paint); });
    $$(".zones input").forEach(function (r) { r.addEventListener("change", function () { selId = null; paint(); }); });
    function setG(n) { fG.value = clamp(n, 1, 24); paint(); }
    $$("[data-g]").forEach(function (b) { b.addEventListener("click", function () { setG(guests() + +b.dataset.g); }); });
    fG.addEventListener("input", function () { fG.value = fG.value.replace(/\D/g, "").slice(0, 2); if (guests() >= 1) paint(); });
    fG.addEventListener("change", function () { setG(guests() || 1); });
    fG.addEventListener("keydown", function (e) { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); setG(guests() + (e.key === "ArrowUp" ? 1 : -1)); } });

    /* маска телефона +7 (XXX) XXX-XX-XX */
    function digits(v) { var s = v.replace(/\D/g, ""); if (/^\s*\+7/.test(v)) s = s.slice(1); if (s.length > 10 && /^[78]/.test(s)) s = s.slice(1); return s.slice(0, 10); }
    var plen = 0;
    function mask(s) { var o = "+7"; if (!s.length) return ""; o += " (" + s.slice(0, 3); if (s.length >= 3) o += ")"; if (s.length > 3) o += " " + s.slice(3, 6); if (s.length > 6) o += "-" + s.slice(6, 8); if (s.length > 8) o += "-" + s.slice(8, 10); return o; }
    fPhone.addEventListener("input", function () {
      var s = digits(fPhone.value);
      if (!plen && s === "8") s = ""; // первая «8» — это код страны, как «+7»
      plen = s.length; fPhone.value = s ? mask(s) : "+7 (";
    });
    fPhone.addEventListener("focus", function () { if (!fPhone.value) fPhone.value = "+7 ("; });
    fPhone.addEventListener("blur", function () { if (!digits(fPhone.value).length) fPhone.value = ""; });

    /* банкетные сеты → форма */
    $$("[data-banq]").forEach(function (a) { a.addEventListener("click", function () { f.zone.value = "banq"; if (guests() < 10) fG.value = 12; fWish.value = "Банкет: " + a.dataset.banq + ". "; selId = "Б"; paint(); }); });

    function err(el, msg) {
      var box = el.closest(".field,.agree"), e = box.querySelector(".err");
      el.classList.toggle("bad", !!msg); el.setAttribute("aria-invalid", !!msg);
      if (msg) { if (!e) { e = d.createElement("span"); e.className = "err"; e.id = el.id + "-e"; box.appendChild(e); } e.textContent = msg; el.setAttribute("aria-describedby", e.id); }
      else if (e) { e.remove(); if (el.dataset.hint) el.setAttribute("aria-describedby", el.dataset.hint); else el.removeAttribute("aria-describedby"); }
      return !msg;
    }
    var rules = [
      [fDate, function () { var dv = fDate.value, tm = fTime.value.split(":"); return !dv ? "Выберите дату" : dv < fDate.min ? "Дата уже прошла" : dv > fDate.max ? "Бронируем не дальше чем на 60 дней" : dv === fDate.min && +tm[0] * 60 + +tm[1] < today.getHours() * 60 + today.getMinutes() + 60 ? "На сегодня бронируем минимум за час — выберите время позже" : ""; }],
      [fG, function () { var g = guests(); return g < 1 || g > 24 ? "От 1 до 24 гостей" : ""; }],
      [fName, function () { return fName.value.trim().length < 2 ? "Как к вам обращаться?" : ""; }],
      [fPhone, function () { return digits(fPhone.value).length !== 10 ? "Нужен номер из 10 цифр после +7" : ""; }],
      [fAgree, function () { return fAgree.checked ? "" : "Нужно согласие, чтобы мы могли перезвонить"; }]
    ];
    function check() { return rules.map(function (r) { return err(r[0], r[1]()); }).every(Boolean); }
    /* поле с ошибкой перепроверяем при вводе (не на blur), чтобы подпись не прыгала под курсором в момент клика */
    rules.forEach(function (r) { ["input", "change"].forEach(function (ev) { r[0].addEventListener(ev, function () { if (r[0].classList.contains("bad")) err(r[0], r[1]()); }); }); });
    fTime.addEventListener("change", function () { if (fDate.classList.contains("bad")) err(fDate, rules[0][1]()); });
    var sum = $("#err-sum");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!check()) { sum.hidden = false; sum.textContent = "Проверьте выделенные поля"; var b = f.querySelector(".bad"); b && b.focus(); return; }
      sum.hidden = true;
      var dt0 = new Date(fDate.value + "T00:00"), wd = ["в воскресенье", "в понедельник", "во вторник", "в среду", "в четверг", "в пятницу", "в субботу"][dt0.getDay()];
      var dd = wd + ", " + dt0.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
      var t = T.filter(function (x) { return x.id === selId; })[0];
      $("#done-txt").textContent = fName.value.trim() + ", ждём вас " + dd + ", " + fTime.value + ": " + guests() + " " + (guests() % 10 === 1 && guests() !== 11 ? "гость" : guests() % 10 >= 2 && guests() % 10 <= 4 && (guests() < 12 || guests() > 14) ? "гостя" : "гостей") + ", " + ZN[zone()] + (t ? (t.id === "Б" ? ", банкетный стол" : ", стол " + t.id) : "") + ". Администратор перезвонит на " + fPhone.value + " в течение 15 минут.";
      f.classList.add("sent"); var done = $("#done"); done.hidden = false; done.focus(); go(f);
      if (anim) G.from(".done > *", { opacity: 0, y: 18, stagger: .08, duration: .7, ease: "power3.out" });
    });
    $("#again").addEventListener("click", function () { f.reset(); fDate.value = iso(dflt); fTime.value = "19:00"; fG.value = 2; selId = null; f.classList.remove("sent"); $("#done").hidden = true; paint(); fDate.focus(); });
    paint();
  })();

  /* стоп-кран анимации */
  var still = $("#still");
  still.addEventListener("click", function () {
    K.still = !K.still; root.classList.toggle("still", K.still); still.textContent = K.still ? "Включить анимацию" : "Остановить анимацию";
    if (G) G.globalTimeline.paused(K.still); d.dispatchEvent(new Event("kit:still"));
  });
})();
