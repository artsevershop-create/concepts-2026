/* Молоко Бурятии — концепция. Сцена «Молоко в буквах» (canvas), путь молока (GSAP scrub + DrawSVG + MotionPath),
   фильтр продукции с FLIP (механика 21st «Filter Grid»), раскрытие карточек (механика 21st «Layout Grid»), схема сырья, языки RU/EN/MN. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, RED = !!K.REDUCED || matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, map = function (v, a, b) { return clamp((v - a) / (b - a), 0, 1); };
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var G = window.gsap;
  if (G && window.ScrollTrigger) { try { G.registerPlugin(ScrollTrigger, window.DrawSVGPlugin, window.MotionPathPlugin); } catch (e) {} }

  /* ---------- шторка ---------- */
  var pre = $(".pre"), skip = $(".pre-skip"), intro = root.classList.contains("intro");
  function endIntro(fast) { if (!intro) return; intro = false; try { sessionStorage.setItem("mb-intro", 1); } catch (e) {} if (fast && pre) pre.classList.add("is-skip"); setTimeout(function () { root.classList.remove("intro"); pre && pre.remove(); skip && skip.remove(); }, fast ? 260 : 0); d.removeEventListener("keydown", onEsc); if (fast && heroTl) heroTl.delay(0).restart(true); }
  function onEsc(e) { if (e.key === "Escape") endIntro(true); }
  if (intro) { d.addEventListener("keydown", onEsc); skip && skip.addEventListener("click", function () { endIntro(true); }); setTimeout(function () { endIntro(false); }, 2300); }
  var heroTl = null;

  /* ---------- языки (первый экран и меню — тексты с их EN/MN-страниц) ---------- */
  var DICT = {
    ru: { word: "Молоко", cw: "МОЛОКО", kick: "Самый крупный производитель на территории Республики Бурятия", sub: "Экологичность. Качество. Традиции.", c1: "Продукция", c2: "Где купить", c3: "Оптовым покупателям", n1: "Продукция", n2: "Путь молока", n3: "О заводе", n4: "Где купить", n5: "Оптовикам", n6: "Контакты", s1: "с октября 1955 года работает завод", s2: "сырого молока перерабатывает в сутки", s3: "наименований продукции", h1sr: " Бурятии — молочный завод в Улан‑Удэ с 1955 года", viz: "Степь — визуализация", hint: "Прокрутите — молоко нальётся" },
    en: { word: "Milk", cw: "MILK", kick: "The largest manufacturer in the republic of Buryatia", sub: "Sustainability. Tradition. Quality", c1: "Production", c2: "Where could I buy", c3: "Wholesale buyers", n1: "Production", n2: "Path of milk", n3: "About company", n4: "Where could I buy", n5: "Wholesale buyers", n6: "Contacts", s1: "We have been working since October 1955", s2: "of raw milk processed per day", s3: "products in the range", h1sr: " of Buryatia — dairy plant in Ulan‑Ude since 1955", viz: "Steppe — AI visualisation", hint: "Scroll — the milk will pour in" },
    /* у Seymour One нет «Ү» — в маске рисуем латинскую Y того же начертания */
    mn: { word: "Сүү", cw: "СYY", kick: "Буриадын бүгд найрамдах улсын хамгийн том үйлдвэрлэгч", sub: "Тогтвортой байдал. Уламжлал. Чанар.", c1: "Үйлдвэрлэл", c2: "Худалдан авах", c3: "Бөөний худалдаа", n1: "Үйлдвэрлэл", n2: "Сүүний зам", n3: "Компанийн тухай", n4: "Худалдан авах", n5: "Бөөний худалдаа", n6: "Холбоо барих", s1: "Бид 1955 оны аравдугаар сараас хойш ажиллаж байна", s2: "түүхий сүү өдөрт", s3: "нэр төрлийн бүтээгдэхүүн", h1sr: " — Улаан‑Үдийн сүүний үйлдвэр, 1955 оноос", viz: "Тал нутаг — дүрслэл", hint: "Доош гүйлгэнэ үү" }
  };
  var lang = "ru", langBtns = $$(".lang button"), pill = $(".lang-pill");
  var steps = $$(".hero-steps li span"); if (steps[1]) steps[1].dataset.i = "s2"; if (steps[2]) steps[2].dataset.i = "s3";
  var viz = $(".hero-viz"); if (viz) viz.dataset.i = "viz";
  function setLang(l) {
    lang = l; var t = DICT[l];
    root.lang = l === "mn" ? "mn" : l;
    $$("[data-i]").forEach(function (e) { var v = t[e.dataset.i]; if (v == null) return; if (e.classList.contains("roll")) e.dataset.t = v; e.textContent = v; });
    langBtns.forEach(function (b, i) { var on = b.dataset.lang === l; b.setAttribute("aria-pressed", on); if (on && pill) pill.style.transform = "translateX(" + (b.offsetLeft - 3) + "px)"; });
    if (scene) scene.relayout();
    var tag = $(".kit-tag"); void tag;
  }
  langBtns.forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });

  /* ---------- HERO: молоко наливается в буквы ---------- */
  var scene = null, hero = $(".hero"), canvas = $(".hero-canvas"), video = $(".hero-video");
  function makeScene() {
    var ctx = canvas.getContext("2d"); if (!ctx) return null;
    var m = d.createElement("canvas"), mc = m.getContext("2d");
    var quick = $(".quick"), stage = $(".hero-stage"), h1 = $(".hero-word"), poster = new Image(); poster.src = "img/steppe-poster.webp";
    var W = 0, H = 0, dpr = 1, lines = [], fs = 100, gTop = 0, gBot = 0, cy = 0, lh = 0;
    var st = { vis: 0, intro: 0, fill: 0, flood: 0, amp: 6, mx: -999, mAmp: 0, t: 0 }, lastY = scrollY, on = false, id = 0;
    function words() { var w = DICT[lang].cw, n = W < 640 && w.length > 3 ? 2 : w.length, out = []; for (var i = 0; i < w.length; i += n) out.push(w.slice(i, i + n)); return out; }
    var L = d.createElement("canvas"), lc = L.getContext("2d"), dirty = true, bandT = 0, bandH = 0;
    function relayout() {
      var r = stage.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, W > 1100 ? 1 : 1.5);
      canvas.width = m.width = L.width = Math.round(W * dpr); canvas.height = m.height = L.height = Math.round(H * dpr);
      lines = words(); mc.setTransform(1, 0, 0, 1, 0, 0); mc.font = '400 100px "Seymour One"';
      var mw = 0; lines.forEach(function (l) { mw = Math.max(mw, mc.measureText(l).width); });
      fs = Math.min((W * (W < 640 ? .9 : .92)) / mw * 100, H * (lines.length > 1 ? .44 / lines.length : .34), 300);
      var stepsEl = $(".hero-steps", stage);
      for (var k = 0; k < 8; k++) { /* на невысоких экранах уменьшаем буквы, пока подписи внизу не поместятся */
        h1.style.setProperty("--fs", fs + "px"); h1.style.height = Math.round(lines.length * fs * .9 + fs * .08) + "px";
        if (!stepsEl || stepsEl.getBoundingClientRect().bottom <= r.bottom - parseFloat(getComputedStyle(stage).paddingBottom) + 2) break; fs *= .9;
      }
      var hr = h1.getBoundingClientRect(); cy = hr.top - r.top + hr.height / 2; lh = fs * .9;
      mc.setTransform(dpr, 0, 0, dpr, 0, 0); mc.clearRect(0, 0, W, H); mc.fillStyle = "#fff"; mc.font = "400 " + fs + 'px "Seymour One"'; mc.textAlign = "center"; mc.textBaseline = "alphabetic";
      var mt = mc.measureText(lines[0]), asc = mt.actualBoundingBoxAscent || fs * .72, top = cy - (lines.length * lh) / 2;
      gTop = 1e9; gBot = -1e9;
      lines.forEach(function (l, i) { var base = top + lh * i + lh / 2 + asc / 2; mc.fillText(l, W / 2, base); gTop = Math.min(gTop, base - asc); gBot = Math.max(gBot, base + (mc.measureText(l).actualBoundingBoxDescent || 0)); });
      bandT = Math.max(0, Math.floor(gTop - 30)); bandH = Math.min(H, Math.ceil(gBot + 80)) - bandT;
      dirty = true; draw();
    }
    function src() { return video && video.readyState >= 2 ? video : poster.complete && poster.naturalWidth ? poster : null; }
    function cover(c, img, x, y, w, h) {
      var iw = img.videoWidth || img.naturalWidth, ih = img.videoHeight || img.naturalHeight; if (!iw) return;
      var s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s; c.drawImage(img, x + (w - dw) / 2, y + (h - dh) * .62, dw, dh);
    }
    /* буквы × степь × контур собираются в буфер только при новом кадре видео (~25 к/с), а не каждый кадр */
    function composeL() {
      dirty = false; lc.setTransform(dpr, 0, 0, dpr, 0, 0); lc.globalCompositeOperation = "source-over"; lc.clearRect(0, 0, W, H); lc.drawImage(m, 0, 0, W, H);
      var s = src(), bh = Math.max((gBot - gTop) * 1.7, W * .32); if (s) { lc.globalCompositeOperation = "source-in"; cover(lc, s, 0, (gTop + gBot) / 2 - bh / 2, W, bh); }
      lc.globalCompositeOperation = "source-over"; lc.globalAlpha = .5; lc.strokeStyle = "#F7F2E8"; lc.lineWidth = 1.4; lc.font = "400 " + fs + 'px "Seymour One"'; lc.textAlign = "center"; lc.textBaseline = "alphabetic";
      var asc = lc.measureText(lines[0]).actualBoundingBoxAscent || fs * .72, top = cy - (lines.length * lh) / 2;
      lines.forEach(function (l, i) { lc.strokeText(l, W / 2, top + lh * i + lh / 2 + asc / 2); }); lc.globalAlpha = 1;
    }
    if (video && video.requestVideoFrameCallback) { var vf = function () { dirty = true; video.requestVideoFrameCallback(vf); }; video.requestVideoFrameCallback(vf); }
    else if (video) setInterval(function () { if (!video.paused) dirty = true; }, 50);
    function surface(level, amp, t, x) { var b = st.mAmp * -16 * Math.exp(-Math.pow((x - st.mx) / 110, 2)); return level + amp * Math.sin(x * .011 + t * 1.6) + amp * .45 * Math.sin(x * .027 - t * 2.3) + b; }
    function wavePath(level, amp, t, bot) { ctx.beginPath(); ctx.moveTo(0, bot); for (var x = 0; x <= W + 16; x += 16) ctx.lineTo(x, surface(level, amp, t, x)); ctx.lineTo(W, bot); ctx.closePath(); }
    function draw() {
      if (!W) return; var t = st.t, full = st.qt < H + 40 || st.vis < 1;
      if (dirty) composeL();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "source-over";
      var rise = (1 - st.vis) * 40, y0 = full ? 0 : bandT, h0 = full ? H : bandH;
      ctx.clearRect(0, y0, W, h0);
      ctx.globalAlpha = st.vis; ctx.drawImage(L, 0, y0 * dpr, L.width, h0 * dpr, 0, y0 + rise, W, h0); ctx.globalAlpha = 1;
      if (st.fill > 0) {
        ctx.globalCompositeOperation = "source-atop";
        var level = gBot + 4 - st.fill * (gBot - gTop + 14) + rise, bot = gBot + rise + 4;
        ctx.fillStyle = "rgba(14,31,59,.22)"; wavePath(level + 7, st.amp, t - .25, bot); ctx.fill();
        ctx.fillStyle = "#FBF6EC"; wavePath(level, st.amp, t, bot); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.beginPath();
        for (var x = 0; x <= W + 16; x += 16) { var y = surface(level, st.amp, t, x); x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        ctx.globalCompositeOperation = "source-over";
      }
      if (st.qt < H + 40) { /* молоко переливается через буквы и заливает экран — переход в следующий раздел */
        /* гребень волны идёт по верхнему краю следующего раздела: молоко поднимает карточки, пустого экрана нет */ ctx.fillStyle = "#F7F2E8"; wavePath(st.qt + 8, 16, t * 1.2, H + 2); ctx.fill();
      }
    }
    var ui = $$(".hero-kick,.hero-meta,.hero-steps,.hero-gauge,.hero-hint"), stepsLi = $$(".hero-steps li"), gauge = $(".hero-gauge"), gNum = gauge && $("span", gauge), lastStep = -1, lastPct = -1, lastO = -1;
    function update() {
      var r = hero.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
      var PH = [.7];
      st.fill = Math.max(st.intro * .14, .14 + .86 * ease(map(p, .02, PH[0])) * (st.intro > .99 ? 1 : st.intro));
      st.qt = quick ? quick.getBoundingClientRect().top - stage.getBoundingClientRect().top : 1e9; st.flood = st.qt < H ? 1 : 0;
      hero.classList.toggle("is-flooded", st.qt < 90);
      var k = p < PH[0] * .4 ? 0 : p < PH[0] * .75 ? 1 : 2; if (k !== lastStep) { lastStep = k; stepsLi.forEach(function (li, i) { li.classList.toggle("is-on", i === k); }); }
      var pct = Math.round(st.fill * 100); if (pct !== lastPct && gauge) { lastPct = pct; gauge.style.setProperty("--g", st.fill); gNum.textContent = pct + " %"; }
      var v = Math.abs(scrollY - lastY); lastY = scrollY; st.amp += ((5 + Math.min(v * .5, 24)) - st.amp) * .08; st.mAmp *= .96;
    }
    function loop(now) { id = requestAnimationFrame(loop); st.t = now / 1000; update(); draw(); }
    function run() { cancelAnimationFrame(id); if (on && !d.hidden && !K.still) id = requestAnimationFrame(loop); else { update(); draw(); } }
    new IntersectionObserver(function (e) { on = e[e.length - 1].isIntersecting; if (video) { if (on && !K.still) { var pr = video.play(); pr && pr.catch(function () {}); } else video.pause(); } run(); }).observe(hero);
    d.addEventListener("visibilitychange", run); d.addEventListener("kit:still", run);
    stage.addEventListener("pointermove", function (e) { var r = stage.getBoundingClientRect(); st.mx = e.clientX - r.left; st.mAmp = Math.min(1, st.mAmp + .08); });
    var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(relayout, 120); });
    poster.onload = draw;
    return { st: st, relayout: relayout, draw: draw, update: update };
  }
  function introHero() {
    var els = [".hero-kick", ".hero-meta>*", ".hero-steps", ".hero-gauge"];
    if (!G) { els.forEach(function (s) { $$(s).forEach(function (e) { e.style.opacity = 1; }); }); if (scene) { scene.st.vis = 1; scene.st.intro = 1; } return; }
    var tl = heroTl = G.timeline({ delay: intro ? 1.55 : .15 });
    if (scene) tl.to(scene.st, { vis: 1, duration: 1.3, ease: "power3.out" }, 0).to(scene.st, { intro: 1, duration: 2.2, ease: "power2.inOut" }, .3);
    tl.fromTo(".hero-kick", { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: "power3.out" }, .35)
      .fromTo(".hero-meta>*", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .12, ease: "power3.out" }, .9)
      .fromTo([".hero-steps", ".hero-gauge"], { opacity: 0 }, { opacity: 1, duration: .8 }, 1.5);
  }
  if (hero && canvas && !RED) {
    var start = function () { try { scene = makeScene(); } catch (e) { scene = null; } if (scene) { root.classList.add("cv"); scene.relayout(); } introHero(); };
    (d.fonts && d.fonts.load ? d.fonts.load('400 100px "Seymour One"').then(start, start) : start());
  } else if (video) { video.removeAttribute("src"); video.load(); }

  /* ---------- курсор-стакан ---------- */
  if (K.FINE && !RED) {
    var c = $(".cur"), tag = $(".cur-tag"), x = -100, y = -100, cx = -100, cy2 = -100, raf = 0, last = null;
    root.classList.add("has-cur");
    var tick = function () { cx += (x - cx) * .22; cy2 += (y - cy2) * .22; c.style.transform = "translate(" + cx + "px," + cy2 + "px)"; raf = Math.abs(x - cx) + Math.abs(y - cy2) > .3 ? requestAnimationFrame(tick) : 0; };
    addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(tick);
      var t = e.target; if (t === last) return; last = t;
      var a = t.closest && t.closest("a,button,summary,[data-cur],label,select"), im = t.closest && t.closest("figure,.card-b img");
      c.classList.toggle("is-act", !!a); c.classList.toggle("is-img", !a && !!im);
      tag.textContent = a ? (a.dataset.cur || (a.getAttribute("href") || "").indexOf("tel:") === 0 && "Позвонить" || "Открыть") : im ? "Смотреть" : "";
      var nt = t.closest && t.closest("[data-theme=night]"); c.classList.toggle("on-night", !!nt && !(nt.classList.contains("is-flooded")));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { x = y = -100; });
  }

  /* ---------- кнопки: заливка из точки входа, подсветка карточек ---------- */
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", e.clientX - r.left + "px"); b.style.setProperty("--by", e.clientY - r.top + "px"); }); });
  $$(".spot").forEach(function (s) { s.addEventListener("pointermove", function (e) { var r = s.getBoundingClientRect(); s.style.setProperty("--x", e.clientX - r.left + "px"); s.style.setProperty("--y", e.clientY - r.top + "px"); }); });

  /* ---------- шапка: тема по секции под ней, бегунок меню, прогресс ---------- */
  var hdr = $(".hdr"), prog = $(".progress"), navA = $$(".nav a[href^='#']"), runner = $(".runner"), secs = navA.map(function (a) { return $(a.getAttribute("href")); });
  function onScroll() {
    var y = scrollY; hdr.classList.toggle("is-scrolled", y > 30);
    var el = d.elementFromPoint(innerWidth / 2, (hdr.offsetHeight || 80) + 2), nt = el && el.closest && el.closest("[data-theme=night]");
    hdr.classList.toggle("is-light", !(nt && !nt.classList.contains("is-flooded")) && !(el && el.closest && el.closest(".hdr")));
    if (prog) prog.style.setProperty("--p", y / Math.max(1, d.documentElement.scrollHeight - innerHeight));
    var act = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) act = i; });
    if (runner) { if (act < 0) runner.style.opacity = 0; else { var a = navA[act]; runner.style.opacity = 1; runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)"; } }
    navA.forEach(function (a, i) { a.toggleAttribute("aria-current", i === act); });
  }
  var sTick = 0; addEventListener("scroll", function () { if (!sTick) sTick = requestAnimationFrame(function () { sTick = 0; onScroll(); }); }, { passive: true }); onScroll();

  /* ---------- продукция: фильтр с FLIP (21st Filter Grid) + раскрытие карточек (21st Layout Grid) ---------- */
  var chips = $$(".chips button"), cards = $$(".grid .card"), cpill = $(".chip-pill");
  chips.forEach(function (b) { var f = b.dataset.f, n = f === "all" ? cards.length : cards.filter(function (c) { return c.dataset.c === f; }).length; $("sup", b).textContent = n; });
  function flip(fn) {
    var first = cards.map(function (c) { return c.getBoundingClientRect(); }); fn();
    if (RED) return;
    cards.forEach(function (c, i) {
      if (c.classList.contains("is-out")) return; var l = c.getBoundingClientRect(), f = first[i];
      if (!f.width) { c.animate([{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: "cubic-bezier(.22,1,.36,1)" }); return; }
      var dx = f.left - l.left, dy = f.top - l.top; if (dx || dy) c.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 550, easing: "cubic-bezier(.22,1,.36,1)" });
    });
  }
  function placePill(b) { if (!cpill || !b) return; cpill.style.width = b.offsetWidth + "px"; cpill.style.height = b.offsetHeight + "px"; cpill.style.transform = "translate(" + b.offsetLeft + "px," + b.offsetTop + "px)"; }
  function choose(b) {
    var f = b.dataset.f; chips.forEach(function (x) { x.setAttribute("aria-checked", x === b); x.tabIndex = x === b ? 0 : -1; }); placePill(b);
    flip(function () { cards.forEach(function (c) { c.classList.toggle("is-out", f !== "all" && c.dataset.c !== f); }); });
  }
  chips.forEach(function (b, i) {
    b.tabIndex = i ? -1 : 0;
    b.addEventListener("click", function () { choose(b); });
    b.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!k) return; e.preventDefault(); var n = chips[(i + k + chips.length) % chips.length]; n.focus(); choose(n); });
  });
  addEventListener("resize", function () { placePill($(".chips [aria-checked=true]")); });
  setTimeout(function () { placePill(chips[0]); }, 60); if (d.fonts) d.fonts.ready.then(function () { placePill($(".chips [aria-checked=true]")); });
  $$(".card-b").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") !== "true";
      flip(function () { $$(".card-b[aria-expanded=true]").forEach(function (o) { o.setAttribute("aria-expanded", false); }); b.setAttribute("aria-expanded", open); });
    });
  });

  /* ---------- путь молока: горизонтальная прокрутка, труба рисуется, капля по трубе ---------- */
  var MOB = matchMedia("(max-width: 640px)").matches, path = $(".path"), track = $(".path-track"), stepEls = $$(".step"), pcNum = $(".pc-num"), curStep = 0, pathST = null;
  function setStep(i) { if (i === curStep) return; curStep = i; stepEls.forEach(function (s, k) { s.classList.toggle("is-on", k === i); }); if (pcNum) pcNum.textContent = i + 1 + " / " + stepEls.length; }
  function pathSetup() {
    if (!path || RED || !G || !window.ScrollTrigger || MOB) return;
    var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
    path.style.setProperty("--ph", Math.round((dist() + innerHeight * 1.2) / innerHeight * 100) + "vh");
    var tl = G.timeline({ defaults: { ease: "none" } });
    tl.to(track, { x: function () { return -dist(); }, duration: 1 }, 0);
    if (window.DrawSVGPlugin) tl.fromTo(".pipe-milk", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1 }, 0);
    if (window.MotionPathPlugin) tl.to(".pipe-drop", { motionPath: { path: ".pipe-milk", align: ".pipe-milk", alignOrigin: [.5, .5] }, duration: 1 }, 0);
    pathST = ScrollTrigger.create({ trigger: path, start: "top top", end: "bottom bottom", scrub: .7, animation: tl, invalidateOnRefresh: true,
      onUpdate: function (s) { setStep(Math.min(stepEls.length - 1, Math.round(s.progress * (stepEls.length - 1)))); } });
    addEventListener("resize", function () { path.style.setProperty("--ph", Math.round((dist() + innerHeight * 1.2) / innerHeight * 100) + "vh"); });
  }
  function goStep(i) {
    i = clamp(i, 0, stepEls.length - 1);
    if (pathST) { var y = pathST.start + (pathST.end - pathST.start) * (i / (stepEls.length - 1)) + 2; if (K.lenis) K.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: RED ? "auto" : "smooth" }); }
    else { setStep(i); track.scrollTo({ left: stepEls[i].offsetLeft - stepEls[0].offsetLeft, behavior: RED ? "auto" : "smooth" }); }
  }
  $(".pc-prev") && $(".pc-prev").addEventListener("click", function () { goStep(curStep - 1); });
  $(".pc-next") && $(".pc-next").addEventListener("click", function () { goStep(curStep + 1); });
  path && path.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); goStep(curStep + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); goStep(curStep - 1); } });
  /* на телефоне — своя горизонтальная лента с прилипанием по одной карточке */
  if (track && (MOB || RED)) track.addEventListener("scroll", function () { var w = stepEls[1] ? stepEls[1].offsetLeft - stepEls[0].offsetLeft : 1; setStep(clamp(Math.round(track.scrollLeft / w), 0, stepEls.length - 1)); }, { passive: true });

  /* ---------- схема сырья ---------- */
  var mapSvg = $(".map");
  if (mapSvg) fetch("geo.json").then(function (r) { return r.json(); }).then(function (g) {
    var NS = "http://www.w3.org/2000/svg", mk = function (t, a, p) { var e = d.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); (p || mapSvg).appendChild(e); return e; };
    var gg = $(".map-grid", mapSvg); for (var i = 1; i < 10; i++) mk("line", { x1: i * 100, y1: 0, x2: i * 100, y2: 550 }, gg); for (i = 1; i < 6; i++) mk("line", { x1: 0, y1: i * 100, x2: 1000, y2: i * 100 }, gg);
    $(".lake", mapSvg).setAttribute("d", g.baikal);
    var P = g.pts, names = { kabansk: "Кабанский район", turun: "Прибайкальский район", plant: "Завод · Улан‑Удэ" }, anchor = { kabansk: "end", turun: "start", plant: "start" };
    var routes = $(".routes", mapSvg), rt = {};
    ["kabansk", "turun"].forEach(function (k) { var a = P[k], b = P.plant, mx = (a[0] + b[0]) / 2 + (k === "kabansk" ? 40 : 70), my = (a[1] + b[1]) / 2 + (k === "kabansk" ? 60 : 0); rt[k] = mk("path", { d: "M" + a + "Q" + mx + " " + my + " " + b }, routes); });
    var pts = $(".pts", mapSvg), ptEl = {};
    Object.keys(names).forEach(function (k) {
      var p = P[k], gEl = mk("g", { class: "pt", tabindex: 0, role: "button", "aria-label": names[k] }, pts);
      mk("circle", { class: "h", cx: p[0], cy: p[1], r: 46 }, gEl); mk("circle", { cx: p[0], cy: p[1], r: 72, fill: "transparent" }, gEl); mk("circle", { class: "c", cx: p[0], cy: p[1], r: k === "plant" ? 12 : 9 }, gEl);
      var tx = mk("text", { x: p[0] + (anchor[k] === "end" ? -18 : 18), y: p[1] + (k === "plant" ? 32 : 7), "text-anchor": anchor[k] }, gEl); tx.textContent = names[k];
      ptEl[k] = gEl; gEl.addEventListener("click", function () { sel(k); }); gEl.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel(k); } });
    });
    var lbtn = $$(".src-list button");
    function sel(k) {
      Object.keys(ptEl).forEach(function (n) { ptEl[n].classList.toggle("on", n === k); });
      Object.keys(rt).forEach(function (n) { rt[n].classList.toggle("on", k === "plant" || n === k); });
      lbtn.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.pt === k); });
      if (G && window.DrawSVGPlugin && !RED) Object.keys(rt).forEach(function (n) { if (rt[n].classList.contains("on")) G.fromTo(rt[n], { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, ease: "power2.inOut" }); });
    }
    lbtn.forEach(function (b) { b.addEventListener("click", function () { sel(b.dataset.pt); }); });
    sel("plant");
  }).catch(function () {});

  /* ---------- карта Яндекса только по клику ---------- */
  $$("[data-ymap]").forEach(function (b) {
    b.addEventListener("click", function () {
      var box = b.closest(".map-act").nextElementSibling, v = b.dataset.ymap, u;
      if (/^[\d.]+,[\d.]+$/.test(v)) u = "https://yandex.ru/map-widget/v1/?ll=" + v + "&z=16&pt=" + v + ",pm2rdm"; else u = "https://yandex.ru/map-widget/v1/?text=" + encodeURIComponent(v) + "&z=15";
      if (!box.firstChild) { var f = d.createElement("iframe"); f.src = u; f.title = "Карта: " + v; f.loading = "lazy"; box.appendChild(f); }
      box.hidden = !box.hidden; b.setAttribute("aria-expanded", !box.hidden);
    });
  });

  /* ---------- лента фото и бегущая строка от прокрутки ---------- */
  var reel = $(".reel-track"), marq = $(".marq-t"), mx = 0, vel = 0, ly = scrollY, mOn = false;
  if (!RED && !matchMedia("(max-width: 640px)").matches && G && window.ScrollTrigger && reel) G.fromTo(reel, { x: 0 }, { x: function () { return -Math.max(0, reel.scrollWidth - innerWidth); }, ease: "none", scrollTrigger: { trigger: ".reel", start: "top bottom", end: "bottom top", scrub: .6, invalidateOnRefresh: true } });
  if (!RED && marq) {
    K.onView ? K.onView(marq, function (v) { mOn = v; if (v) requestAnimationFrame(mloop); }) : (mOn = true);
    var mloop = function () { if (!mOn || K.still || d.hidden) return; var y = scrollY; vel += (Math.abs(y - ly) - vel) * .1; ly = y; mx -= .6 + vel * .25; var w = marq.scrollWidth / 2; if (-mx > w) mx += w; marq.style.transform = "translateX(" + mx + "px)"; requestAnimationFrame(mloop); };
    marq.innerHTML += marq.innerHTML;
  }

  /* ---------- ааруул: параллакс упаковки ---------- */
  if (!RED && G && window.ScrollTrigger) {
    G.fromTo(".aa-pack", { y: 80, rotate: -8 }, { y: -60, rotate: 6, ease: "none", scrollTrigger: { trigger: ".aaruul", start: "top bottom", end: "bottom top", scrub: .8 } });
    G.fromTo(".aa-photo img", { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".aaruul", start: "top bottom", end: "center center", scrub: .8 } });
  }

  if (d.readyState === "complete") pathSetup(); else addEventListener("load", function () { pathSetup(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });
})();
