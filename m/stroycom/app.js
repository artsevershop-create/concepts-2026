/* СЗ «СтройКом» — поведение макета. Данные объектов — с stroycom89.ru; ввод «Берегового-1» уточнён по посту в vk.com/stroycom89 (ноябрь 2026). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, G = window.gsap;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var REDUCED = mqR.matches;

  var OBJ = {
    yam: { name: "МЖД по ул. Ямальской", vvod: "IV кв. 2026", vq: [2026, 4], keys: "30.06.2027", kd: [2027, 5, 30], short: "Ямальская", sel: "МЖД по ул. Ямальской" },
    b1: { name: "ЖК «Береговой», 1 этап", vvod: "I кв. 2027", vq: [2027, 1], keys: "31.03.2027", kd: [2027, 2, 31], short: "Береговой, 1 этап", sel: "ЖК «Береговой», 1 этап",
      note: "Ввод уточнён в группе компании «ВКонтакте» в ноябре 2026; на нынешнем сайте указан IV кв. 2026." },
    b2: { name: "ЖК «Береговой», 2 этап", vvod: "III кв. 2027", vq: [2027, 3], keys: "31.01.2028", kd: [2028, 0, 31], short: "Береговой, 2 этап", sel: "ЖК «Береговой», 2 этап" }
  };
  var IDS = ["yam", "b1", "b2"];

  /* ---------- шторка (раз в сеанс) ---------- */
  var curtain = $(".curtain"), seen = root.classList.contains("seen") || REDUCED;
  if (!seen) {
    setTimeout(function () { root.classList.add("go"); }, 650);
    setTimeout(function () { curtain && curtain.remove(); }, 1400);
    try { sessionStorage.setItem("sk-seen", "1"); } catch (e) {}
  } else if (curtain) curtain.remove();

  /* ---------- кнопки: точка из места входа растёт в заливку, текст перекатывается ---------- */
  $$(".btn").forEach(function (b) {
    var t = b.querySelector(".bt");
    if (t && !t.dataset.ok) { t.dataset.ok = 1; var a = d.createElement("span"), c = d.createElement("span"); a.innerHTML = t.innerHTML; c.innerHTML = t.innerHTML; c.setAttribute("aria-hidden", "true"); t.textContent = ""; t.append(a, c); }
    var f = d.createElement("span"); f.className = "fill"; f.setAttribute("aria-hidden", "true"); b.prepend(f);
    function at(e) { var r = b.getBoundingClientRect(), x = e && e.clientX != null ? e.clientX - r.left : r.width * .2, y = e && e.clientY != null ? e.clientY - r.top : r.height / 2;
      var far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)); b.style.setProperty("--fx", x + "px"); b.style.setProperty("--fy", y + "px"); b.style.setProperty("--fs", Math.ceil(far / 4) + 1); }
    b.addEventListener("pointerenter", at); b.addEventListener("focus", function () { at(); });
  });

  /* ---------- курсор «оконная рама» ---------- */
  (function cursor() {
    if (!FINE || REDUCED) return;
    var c = $(".cur"), dot = $(".cur-dot"), fr = $(".cur-frame"), lab = fr.querySelector("b"); root.classList.add("has-cur");
    var x = -100, y = -100, fx = x, fy = y, id = 0;
    function loop() { fx += (x - fx) * .2; fy += (y - fy) * .2; fr.style.transform = "translate(" + fx.toFixed(1) + "px," + fy.toFixed(1) + "px)";
      id = Math.abs(x - fx) + Math.abs(y - fy) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; dot.style.transform = "translate(" + x + "px," + y + "px)"; c.classList.remove("is-hide"); if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("[data-cur],a,button"), v = t && (t.dataset.cur || "Открыть"), field = e.target.closest("input,textarea,select");
      c.classList.toggle("is-photo", v === "photo" && !e.target.closest("a,button,.acc-body"));
      var link = !!v && v !== "photo"; if (e.target.closest(".acc-body a")) { link = true; v = e.target.closest("a").dataset.cur || "Открыть"; c.classList.remove("is-photo"); }
      c.classList.toggle("is-link", link); if (link) lab.textContent = v;
      c.classList.toggle("on-dark", !!e.target.closest('[data-theme="night"],.acc-i'));
      c.classList.toggle("is-hide", !!field);
    });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
  })();

  /* ---------- прогресс чтения ---------- */
  (function progress() {
    var bar = $(".progress i"), tick = false;
    function upd() { tick = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0).toFixed(4) + ")"; }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  })();

  /* ---------- меню: бегунок под текущим разделом ---------- */
  (function menu() {
    var links = $$(".hdr nav a"), runner = $(".runner"), cur = null;
    function place(a) { if (a === cur) return; cur = a; links.forEach(function (l) { l.classList.toggle("on", l === a); });
      if (!runner) return; if (!a) { runner.style.opacity = 0; return; } runner.style.opacity = 1; runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)"; }
    var secs = links.map(function (a) { return d.querySelector(a.hash); });
    var tick = false;
    function upd() { tick = false; var mid = innerHeight * .4, hit = null; secs.forEach(function (s, i) { if (!s) return; var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) hit = links[i]; }); place(hit); }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", function () { cur = null; upd(); }); upd();
  })();

  /* ---------- аккордеон объектов (механика 21st «Collapsing Cards Accordion») ---------- */
  (function acc() {
    var items = $$(".acc-i");
    function open(it) { items.forEach(function (i) { var on = i === it; i.classList.toggle("is-on", on); i.setAttribute("aria-expanded", on); }); }
    items.forEach(function (it) {
      if (FINE) it.addEventListener("pointerenter", function () { open(it); });
      it.addEventListener("click", function (e) { if (!e.target.closest("a")) open(it); });
      it.addEventListener("focusin", function () { open(it); });
      it.addEventListener("keydown", function (e) { if (e.target !== it) return; var i = items.indexOf(it);
        if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); items[(i + items.length - 1) % items.length].focus(); } });
    });
    $$("[data-pick]").forEach(function (a) { a.addEventListener("click", function () { var s = $('select[name="Объект"]'); if (s) s.value = OBJ[a.dataset.pick].sel; }); });
  })();

  /* ---------- сцена «Дорога к ключам» ---------- */
  var scene = (function keys() {
    var svg = $(".chart"); if (!svg) return null;
    var NS = "http://www.w3.org/2000/svg", T0 = +new Date(2026, 9, 1), T1 = +new Date(2028, 3, 1), X0 = 40, X1 = 1170, LY = { yam: 128, b1: 222, b2: 316 };
    function X(t) { return X0 + (Math.min(Math.max(t, T0), T1) - T0) / (T1 - T0) * (X1 - X0); }
    function el(tag, a, p) { var e = d.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
    var now = Date.now(), tx = X(now);
    // кварталы
    for (var q = 0; q < 6; q++) {
      var qs = new Date(2026, 9 + q * 3, 1), qe = new Date(2026, 12 + q * 3, 1), x1 = X(+qs), x2 = X(+qe);
      el("line", { x1: x1, x2: x1, y1: 50, y2: 350, class: "grid" });
      var lab = el("text", { x: (x1 + x2) / 2, y: 34, "text-anchor": "middle", class: "q-l" }); lab.textContent = ["I", "II", "III", "IV"][(qs.getMonth() / 3) | 0] + " кв. " + qs.getFullYear();
    }
    el("line", { x1: X1, x2: X1, y1: 50, y2: 350, class: "grid" });
    var today = el("line", { x1: tx, x2: tx, y1: 50, y2: 350, class: "today" });
    var tt = el("text", { x: tx + 8, y: 70, class: "today-t" }); tt.textContent = "сегодня";
    var lanes = {};
    IDS.forEach(function (id) {
      var o = OBJ[id], y = LY[id], g = el("g", { class: "lane", "data-k": id }), qs = new Date(o.vq[0], (o.vq[1] - 1) * 3, 1), qe = new Date(o.vq[0], o.vq[1] * 3, 1), kx = X(+new Date(o.kd[0], o.kd[1], o.kd[2]));
      el("rect", { x: X(+qs), y: y - 18, width: X(+qe) - X(+qs), height: 36, class: "band", rx: 2 }, g);

      el("line", { x1: X0, x2: X1, y1: y, y2: y, class: "road-b" }, g);
      var road = el("path", { d: "M" + tx + " " + y + "H" + kx, class: "road" }, g);
      el("circle", { cx: tx, cy: y, r: 5, class: "dot" }, g);
      var nt = el("text", { x: X0, y: y - 32, class: "lane-t" }, g); nt.textContent = o.short;
      var kt = el("text", { x: kx, y: y - 32, "text-anchor": "middle" }, g); kt.textContent = o.keys;
      var glow = el("circle", { cx: kx, cy: y, r: 16, class: "glow" }, g);
      var key = el("g", { class: "key", transform: "translate(" + kx + " " + y + ")" }, g);
      el("circle", { cx: 0, cy: 0, r: 21 }, key);
      el("path", { d: "M-19 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M-1 0h20M13 0v7M19 0v6" }, key);
      g.addEventListener("click", function () { pick(id, true); });
      lanes[id] = { g: g, road: road, key: key, glow: glow, kx: kx, y: y };
    });
    el("rect", { x: X0, y: 360, width: 34, height: 18, class: "band", rx: 2 });
    var lg = el("text", { x: X0 + 46, y: 376 }); lg.textContent = "квартал ввода в эксплуатацию";
    var lk = el("g", { class: "key", transform: "translate(" + (X0 + 420) + " 369)" }); el("path", { d: "M-19 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M-1 0h20M13 0v7M19 0v6" }, lk);
    var lt = el("text", { x: X0 + 452, y: 376 }); lt.textContent = "плановая дата выдачи ключей";
    var panel = $(".panel"), tabs = $$(".picks [data-k]"), active = null, manual = false, shown = { v: 0 };
    function plural(n, a, b, c) { n = Math.abs(n) % 100; var m = n % 10; return n > 10 && n < 20 ? c : m > 1 && m < 5 ? b : m === 1 ? a : c; }
    function left(o) { var k = new Date(o.kd[0], o.kd[1], o.kd[2]), n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((k - n) / 864e5); }
    function pick(id, byUser) {
      if (byUser) manual = true; if (id === active) return; active = id; var o = OBJ[id];
      tabs.forEach(function (t) { var on = t.dataset.k === id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
      IDS.forEach(function (k) { lanes[k].g.classList.toggle("on", k === id); lanes[k].g.classList.toggle("dim", k !== id); });
      $(".p-name", panel).textContent = o.name; $(".p-vvod", panel).textContent = o.vvod; $(".p-keys", panel).textContent = o.keys; $(".p-note", panel).textContent = o.note || "";
      var days = left(o), b = $(".p-left b", panel), s = $(".p-left span", panel);
      if (days <= 0) { b.textContent = "Срок наступил"; s.textContent = "плановая дата выдачи ключей прошла — уточните у менеджера"; return; }
      s.textContent = plural(days, "день", "дня", "дней") + " до плановой выдачи ключей";
      if (G && !REDUCED) G.to(shown, { v: days, duration: .8, ease: "power2.out", onUpdate: function () { b.textContent = Math.round(shown.v); } }); else { shown.v = days; b.textContent = days; }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { pick(t.dataset.k, true); });
      t.addEventListener("keydown", function (e) { var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null; if (j === null) return; e.preventDefault(); var n = tabs[(j + tabs.length) % tabs.length]; n.focus(); pick(n.dataset.k, true); });
    });
    pick("yam");
    return { lanes: lanes, today: today, pick: pick, isManual: function () { return manual; } };
  })();

  /* ---------- ИИ-видео: грузим рядом с экраном, не на экономии трафика и не при reduced ---------- */
  (function videos() {
    var c = navigator.connection, slow = c && (c.saveData || /2g/.test(c.effectiveType || ''));
    $$('video[data-src]').forEach(function (v) {
      if (slow || REDUCED) return;
      var io = new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) {
          if (!v.dataset.ok) { v.dataset.ok = 1; ['mp4', 'webm'].forEach(function (t) { var s = d.createElement('source'); s.src = v.dataset.src + '.' + t; s.type = 'video/' + t; v.appendChild(s); }); v.load();
            v.addEventListener('playing', function () { v.classList.add('on'); }, { once: true }); }
          if (!K.still) v.play().catch(function () {});
        } else v.pause();
      }, { rootMargin: '300px' }); io.observe(v);
      d.addEventListener('kit:still', function () { if (K.still) v.pause(); else if (v.dataset.ok) v.play().catch(function () {}); });
    });
  })();

  /* ---------- первый экран: вечер (ИИ) / день (визуализация) ---------- */
  (function dayNight() {
    var fig = $('.hero-photo'), b = $('.dn'); if (!b) return;
    b.addEventListener('click', function () { var day = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', day); fig.classList.toggle('is-day', day);
      b.querySelector('span').textContent = day ? 'Показать вечером' : 'Показать днём'; });
  })();

  /* ---------- сравнение «визуализация / вечер» (механика 21st Image Compare): перетаскивание, клик, стрелки ---------- */
  var cmp = (function compare() {
    var box = $('.cmp'); if (!box) return null; var h = $('.cmp-h', box), cur = 50, drag = false;
    function set(p) { cur = Math.max(0, Math.min(100, p)); box.style.setProperty('--p', cur + '%'); h.setAttribute('aria-valuenow', Math.round(cur)); }
    function at(e) { var r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); }
    box.addEventListener('pointerdown', function (e) { drag = true; box.setPointerCapture(e.pointerId); at(e); box.dataset.touched = 1; });
    box.addEventListener('pointermove', function (e) { if (drag) at(e); });
    box.addEventListener('pointerup', function () { drag = false; }); box.addEventListener('pointercancel', function () { drag = false; });
    h.addEventListener('keydown', function (e) { var k = e.key, st = e.shiftKey ? 10 : 4;
      if (k === 'ArrowLeft' || k === 'ArrowDown') set(cur - st); else if (k === 'ArrowRight' || k === 'ArrowUp') set(cur + st); else if (k === 'Home') set(0); else if (k === 'End') set(100); else return;
      e.preventDefault(); box.dataset.touched = 1; });
    return { box: box, set: set, get: function () { return cur; } };
  })();

  /* ---------- форма: проверка, состояние «отправляется» ---------- */
  (function form() {
    var f = $("form[data-demo-form]"); if (!f) return;
    f.addEventListener("submit", function (e) {
      if (f.dataset.go) { delete f.dataset.go; f.classList.remove("is-sending"); return; }
      e.preventDefault(); e.stopImmediatePropagation();
      if (!f.checkValidity()) { f.classList.remove("shake"); void f.offsetWidth; f.classList.add("shake"); f.reportValidity(); return; }
      f.classList.add("is-sending"); var p = $(".send .chk path"); if (G && window.DrawSVGPlugin && !REDUCED) G.fromTo(p, { drawSVG: 0 }, { drawSVG: "100%", duration: .5 });
      setTimeout(function () { f.dataset.go = 1; f.requestSubmit(); }, REDUCED ? 0 : 750);
    }, true);
  })();

  /* ---------- атмосфера: окна дома загораются по вечерам ---------- */
  (function lights() {
    var cv = $(".lights"); if (!cv || !K.raf) return; var cx = cv.getContext("2d"), W = 0, H = 0, wins = [], seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    function size() { var r = cv.getBoundingClientRect(), s = Math.min(devicePixelRatio || 1, 1.5); W = r.width; H = r.height; if (!W || !H) return false; cv.width = W * s; cv.height = H * s; cx.setTransform(s, 0, 0, s, 0, 0);
      wins = []; seed = 7; size.b = [];
      // три дома вдоль низа секции, всего ≤ 60 окон
      [[.06, 5, 4], [.4, 6, 3], [.72, 5, 4]].forEach(function (h) { var cols = h[1], rows = h[2], gw = Math.min(W * .26, 260) / cols, bx = W * h[0], top = H - rows * 34 - 6;
        size.b.push({ x: bx - 10, y: top - 12, w: gw * cols + 20 });
        for (var r2 = 0; r2 < rows; r2++) for (var c = 0; c < cols; c++) wins.push({ x: bx + c * gw + gw * .25, y: top + r2 * 34 + 8, w: gw * .5, h: 16, on: rnd() > .55 ? 1 : 0, a: 0, next: rnd() * 9000 }); });
      return true; }
    function draw(t, dt) { if (!W && !size()) return; cx.clearRect(0, 0, W, H);
      cx.fillStyle = "rgba(244,235,223,.045)"; size.b.forEach(function (b) { cx.fillRect(b.x, b.y, b.w, H - b.y); });
      wins.forEach(function (w) { w.next -= dt; if (w.next < 0 && t > 0) { w.on = w.on ? 0 : 1; w.next = 4000 + rnd() * 12000; } w.a += ((w.on ? 1 : .08) - w.a) * (t ? Math.min(dt / 900, 1) : 1);
        cx.fillStyle = "rgba(240,182,90," + (w.a * .75).toFixed(3) + ")"; cx.fillRect(w.x, w.y, w.w, w.h); }); }
    addEventListener("resize", function () { W = 0; }); K.raf(cv, draw, 12);
  })();

  /* ---------- GSAP: вход hero, сцена, бегущая строка, мелочи ---------- */
  function motion() {
    if (!G) { root.classList.remove("anim"); return; }
    G.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);
    var mm = G.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1001px)", fine: "(hover:hover) and (pointer:fine)" }, function (ctx) {
      var c = ctx.conditions;
      if (!c.motion) { root.classList.remove("anim"); if (scene) IDS.forEach(function (k) { G.set(scene.lanes[k].key, { clearProps: "transform" }); }); return; }

      /* hero */
      var h1 = $(".hero h1"), photo = $(".hp-in"), img = $$(".hp-m img,.hp-m video"), split = SplitText.create(h1, { type: "lines", mask: "lines" });
      var tl = G.timeline({ delay: seen ? .1 : .75, defaults: { ease: "power4.out" } });
      tl.fromTo(photo, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" }, 0)
        .fromTo(img, { scale: 1.3 }, { scale: 1.06, duration: 1.8, ease: "power3.out" }, 0)
        .from(split.lines, { yPercent: 110, duration: 1, stagger: .09 }, .35)
        .from(".hero .kicker", { y: 16, autoAlpha: 0, duration: .7 }, .3)
        .from(".hero .lead", { y: 22, autoAlpha: 0, duration: .8 }, .75)
        .from(".hero .cta>*", { y: 20, autoAlpha: 0, duration: .7, stagger: .08 }, .95)
        .from(".hero-photo figcaption", { x: -24, autoAlpha: 0, duration: .8 }, 1.15)
        .from(".board li", { y: 26, autoAlpha: 0, duration: .8, stagger: .1 }, 1.2);
      root.classList.remove("anim");
      G.to(img, { scale: 1, duration: 28, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2 });
      G.to(photo, { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      if (c.fine) { var qx = G.quickTo(img, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(img, "y", { duration: 1.2, ease: "power3" });
        $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -12); }); }

      /* подсказка ползунка сравнения: один раз показывает, что его можно двигать */
      if (cmp) { var pv = { p: 50 }; ScrollTrigger.create({ trigger: cmp.box, start: 'top 70%', once: true, onEnter: function () {
        G.timeline({ onUpdate: function () { if (!cmp.box.dataset.touched) cmp.set(pv.p); } }).to(pv, { p: 22, duration: 1.1, ease: 'power2.inOut' }).to(pv, { p: 74, duration: 1.4, ease: 'power2.inOut' }).to(pv, { p: 50, duration: .9, ease: 'power2.out' }); } }); }
      /* видеофон сцены медленно приближается при прокрутке */
      G.fromTo('.keys-bg video', { scale: 1.16 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.keys', start: 'top bottom', end: 'bottom top', scrub: true } });

      /* бегущая строка: скорость от прокрутки */
      var mq = G.to(".marq-t", { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
      ScrollTrigger.create({ trigger: ".marq", start: "top bottom", end: "bottom top", onUpdate: function (s) { var v = Math.min(Math.abs(s.getVelocity()) / 400, 5); G.to(mq, { timeScale: (s.direction < 0 ? -1 : 1) * (1 + v), duration: .3, overwrite: true }); G.to(mq, { timeScale: s.direction < 0 ? -1 : 1, duration: 1.2, delay: .3 }); } });

      /* значки рисуются */
      $$("[data-draw]").forEach(function (s) { G.from(s.querySelectorAll("path,circle"), { drawSVG: 0, duration: 1.3, ease: "power2.inOut", stagger: .12, scrollTrigger: { trigger: s, start: "top 88%", once: true } }); });

      /* лист сцены наезжает на предыдущий */
      G.from(".keys", { borderRadius: "80px 80px 0 0", ease: "none", scrollTrigger: { trigger: ".keys", start: "top bottom", end: "top 30%", scrub: true } });

      /* сцена: шкала прорисовывается, ключи едут по дорожкам к дате выдачи */
      if (scene) {
        var L = scene.lanes, st = G.timeline({ defaults: { ease: "none" } });
        st.from(".chart .grid", { drawSVG: 0, duration: .6, stagger: .03 }, 0).from(scene.today, { drawSVG: 0, duration: .5 }, .2);
        IDS.forEach(function (k, i) {
          var l = L[k], at = .6 + i * 1.1;
          st.call(function () { if (!scene.isManual()) scene.pick(k); }, null, at)
            .from(l.road, { drawSVG: 0, duration: .9 }, at)
            .fromTo(l.key, { motionPath: { path: l.road, align: l.road, alignOrigin: [.5, .5], start: 0, end: 0 } }, { motionPath: { path: l.road, align: l.road, alignOrigin: [.5, .5], start: 0, end: 1 }, duration: .9, ease: "power1.inOut", immediateRender: true }, at)
            .fromTo(l.glow, { attr: { r: 4 } }, { attr: { r: 22 }, duration: .25, yoyo: true, repeat: 1 }, at + .85);
        });
        st.to({}, { duration: .4 });
        if (c.wide) ScrollTrigger.create({ trigger: ".keys", start: "top top", end: "+=1100", pin: true, scrub: .6, animation: st, anticipatePin: 1 });
        else ScrollTrigger.create({ trigger: ".chart", start: "top 80%", once: true, animation: st });
      }

      /* наклон и подсветка карточек */
      if (c.fine) $$(".post,.tile").forEach(function (card) {
        var tilt = card.hasAttribute("data-tilt"), rx = tilt && G.quickTo(card, "rotationX", { duration: .6 }), ry = tilt && G.quickTo(card, "rotationY", { duration: .6 });
        card.addEventListener("pointermove", function (e) { var r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; card.style.setProperty("--x", x + "px"); card.style.setProperty("--y", y + "px");
          if (tilt) { rx((y / r.height - .5) * -4); ry((x / r.width - .5) * 4); } });
        card.addEventListener("pointerleave", function () { if (tilt) { rx(0); ry(0); } });
      });
      if (c.fine) G.set(".post", { transformPerspective: 900 });
    });
    ScrollTrigger.refresh();
  }
  if (!REDUCED) root.classList.add("anim");
  setTimeout(function () { root.classList.remove("anim"); }, 3500); // страховка: hero не останется скрытым
  (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(motion);
})();
