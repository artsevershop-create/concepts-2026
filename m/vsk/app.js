/* ВСК: курсор-спредер, кнопки, hero-вход, штабель на прокрутке, маршрут пропуска, копирование телефонов */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)");
  var G = window.gsap;
  if (G) { G.registerPlugin.apply(G, [window.ScrollTrigger, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean)); }
  function scrollToY(y) { if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: mqR.matches ? "auto" : "smooth" }); }

  /* шторка: только при первой загрузке, ≤ 1 с */
  var preDone = function () { root.classList.remove("pre"); try { sessionStorage.setItem("vsk-pre", 1); } catch (e) {} };
  if (root.classList.contains("pre")) setTimeout(preDone, mqR.matches ? 0 : 800);

  /* время в Находке — живая деталь шапки */
  var clk = $("[data-clock]");
  if (clk) { var tick = function () { try { clk.textContent = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Vladivostok" }).format(new Date()); } catch (e) {} }; tick(); setInterval(tick, 20000); }

  /* текст кнопок перекатывается по буквам (механика Text Roll / Slot Text из 21st) */
  $$(".roll").forEach(function (r) {
    var t = r.getAttribute("data-t") || r.textContent; r.setAttribute("aria-hidden", "true"); r.textContent = "";
    var host = r.parentElement; if (!host.getAttribute("aria-label")) host.setAttribute("aria-label", t);
    t.split("").forEach(function (ch, i) { var s = d.createElement("span"); s.textContent = ch; s.setAttribute("data-c", ch); s.style.setProperty("--c", i); r.appendChild(s); });
  });
  /* заливка кнопки из точки входа мыши */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
  });
  /* подсветка за курсором */
  $$(".sp").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) + "px"); c.style.setProperty("--y", (e.clientY - r.top) + "px"); }); });

  /* прогресс чтения */
  var bar = $(".prog i"), pend = false;
  function prog() { pend = false; var h = root.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")"; }
  addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(prog); } }, { passive: true }); prog();

  /* меню: текущий раздел + бегунок */
  var links = $$(".nav a[href^='#']"), runner = $(".runner"), cur = null;
  function moveRunner(a) {
    if (!runner) return; if (!a) { runner.style.width = 0; return; }
    var nr = runner.parentElement.getBoundingClientRect(), r = a.getBoundingClientRect();
    runner.style.width = (r.width - 22) + "px"; runner.style.transform = "translateX(" + (r.left - nr.left + 11) + "px)";
  }
  var secs = links.map(function (a) { return d.getElementById(a.getAttribute("href").slice(1)); }).filter(Boolean);
  var io = new IntersectionObserver(function () {
    var best = null; secs.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top < innerHeight * .45 && r.bottom > innerHeight * .45) best = s; });
    var a = best ? links.filter(function (l) { return l.getAttribute("href") === "#" + best.id; })[0] : null;
    if (a === cur) return; cur = a; links.forEach(function (l) { l.removeAttribute("aria-current"); }); if (a) a.setAttribute("aria-current", "true"); moveRunner(a);
  }, { rootMargin: "-45% 0px -54% 0px" });
  secs.forEach(function (s) { io.observe(s); });
  addEventListener("resize", function () { moveRunner(cur); });

  /* ---------- курсор-спредер: пружина + наклон от скорости (механика Cursor из 21st), захват по контуру цели ---------- */
  function cursor() {
    var el = $(".spreader"), tag = el && $(".tag", el); if (!el) return;
    var on = false, raf = 0, x = -100, y = -100, vx = 0, vy = 0, tx = -100, ty = -100, w = 34, h = 22, tw = 34, th = 22, rot = 0, vr = 0, lock = null, mx = -100, my = -100;
    function target(e) { return e.target.closest && e.target.closest("a,button,.seg label,[data-cur],.iso .tier"); }
    function label(t) {
      if (t.hasAttribute("data-cur")) return t.getAttribute("data-cur");
      if (t.matches(".iso .tier")) return "Ярус →";
      var href = t.getAttribute && t.getAttribute("href") || "";
      if (/^tel:/.test(href)) return "Позвонить"; if (/^mailto:/.test(href)) return "Написать";
      if (t.matches(".copy")) return "Копировать"; if (t.matches(".seg label")) return "Выбрать";
      if (/^https?:/.test(href)) return "Открыть ↗"; return "Захват";
    }
    function frame() {
      raf = 0;
      if (lock && lock.isConnected) {
        var r = lock.getBoundingClientRect(), big = r.width > 420 || r.height > 260;
        if (big) { tx = mx; ty = my; tw = 54; th = 36; } else { tx = r.left + r.width / 2; ty = r.top + r.height / 2; tw = r.width + 12; th = r.height + 12; }
      } else { tx = mx; ty = my; tw = 34; th = 22; }
      // пружина: жёсткость 300, демпфирование 25 (как в исходнике), шаг ~16 мс
      var k = 300, c = 25, dt = 1 / 60;
      vx += ((tx - x) * k - vx * c) * dt; vy += ((ty - y) * k - vy * c) * dt; x += vx * dt; y += vy * dt;
      var want = lock ? 0 : Math.max(-14, Math.min(14, (vx / 1000) * 12)); // груз на тросах качается от скорости
      vr += ((want - rot) * 200 - vr * 15) * dt; rot += vr * dt;
      w += (tw - w) * .22; h += (th - h) * .22;
      el.style.width = w.toFixed(1) + "px"; el.style.height = h.toFixed(1) + "px";
      el.style.transform = "translate(" + (x - w / 2).toFixed(1) + "px," + (y - h / 2).toFixed(1) + "px) rotate(" + rot.toFixed(2) + "deg)";
      var still = Math.abs(tx - x) < .2 && Math.abs(ty - y) < .2 && Math.abs(vx) < 2 && Math.abs(vy) < 2 && Math.abs(tw - w) < .2 && Math.abs(th - h) < .2 && Math.abs(rot) < .05 && Math.abs(vr) < .05;
      if (!still) raf = requestAnimationFrame(frame); // засыпает в покое
    }
    function wake() { if (!raf) raf = requestAnimationFrame(frame); }
    function move(e) {
      mx = e.clientX; my = e.clientY; if (x < -50) { x = mx; y = my; el.classList.add("live"); }
      var t = target(e); if (t !== lock) { lock = t; el.classList.toggle("lock", !!t); tag.textContent = t ? label(t) : ""; }
      el.classList.toggle("dark", !!(e.target.closest && e.target.closest("[data-theme=night]")));
      wake();
    }
    function down() { el.classList.add("down"); } function up() { el.classList.remove("down"); }
    function set() {
      var want = mqF.matches && !mqR.matches;
      if (want === on) return; on = want; root.classList.toggle("cur-on", on);
      if (on) { addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", down); addEventListener("pointerup", up); addEventListener("scroll", wake, { passive: true }); }
      else { removeEventListener("pointermove", move); removeEventListener("pointerdown", down); removeEventListener("pointerup", up); removeEventListener("scroll", wake); }
    }
    set(); mqF.addEventListener("change", set); mqR.addEventListener("change", set);
    root.addEventListener("mouseleave", function () { el.classList.remove("live"); }); root.addEventListener("mouseenter", function () { if (x > -50) el.classList.add("live"); });
  }
  cursor();

  /* ---------- копирование телефона: смена надписи слотами по буквам ---------- */
  function slotTo(el, text) {
    el.textContent = "";
    text.split("").forEach(function (ch, i) {
      var s = d.createElement("i"); s.textContent = ch; el.appendChild(s);
      if (!mqR.matches && s.animate) s.animate([{ transform: "translateY(110%)", opacity: 0 }, { transform: "translateY(-12%)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: 460, delay: i * 22, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
    });
  }
  $$(".copy").forEach(function (b) {
    var sl = $(".slot", b), base = sl.textContent, t = 0; b.setAttribute("aria-label", "Копировать номер " + b.getAttribute("data-copy")); sl.setAttribute("aria-live", "polite");
    b.addEventListener("click", function () {
      var done = function (ok) { b.classList.toggle("ok", ok); slotTo(sl, ok ? "Скопировано" : "Не вышло"); clearTimeout(t); t = setTimeout(function () { b.classList.remove("ok"); slotTo(sl, base); }, 1800); };
      try { navigator.clipboard.writeText(b.getAttribute("data-copy")).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
    });
  });

  /* ---------- hero: оркестрованный вход и тихая жизнь ---------- */
  function hero() {
    if (!G) return;
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      var delay = root.classList.contains("pre") ? .75 : .1;
      var h1 = $("[data-hero-h]"), split = window.SplitText ? new SplitText($$(".ln", h1), { type: "lines", mask: "lines" }) : null;
      var tl = G.timeline({ delay: delay, defaults: { ease: "expo.out" } });
      tl.from(".grid-lines i", { scaleY: 0, duration: 1.1, stagger: .035, ease: "power3.inOut" }, 0)
        .from(".hero-k", { autoAlpha: 0, y: 10, duration: .6 }, .15)
        .from(split ? split.lines : $$(".ln", h1), { yPercent: 110, duration: 1.1, stagger: .09 }, .25)
        .from(".ph-in", { clipPath: "inset(0 100% 0 0)", duration: 1.3, ease: "expo.inOut" }, .45)
        .from(".ph-in img", { scale: 1.25, duration: 1.8 }, .45)
        .from(".ph-mark", { autoAlpha: 0, scale: .4, duration: .5, stagger: .1 }, 1.4)
        .from(".hero-lead", { autoAlpha: 0, y: 18, duration: .8 }, .9)
        .from(".hero-cta .btn", { autoAlpha: 0, y: 16, duration: .7, stagger: .08 }, 1.05)
        .from(".hero-facts li", { autoAlpha: 0, y: 20, duration: .8, stagger: .08 }, 1.25)
        .from(".hero-ph figcaption", { autoAlpha: 0, duration: .6 }, 1.6);
      var em = $(".hero-h em"); if (em) { em.style.setProperty("--u", 0); tl.fromTo(em, { "--u": 0 }, { "--u": 1, duration: .8, ease: "power3.out" }, 1.1); }
      // тихая жизнь: параллакс фото по прокрутке и по мыши
      G.to(".ph-in img", { yPercent: -12, ease: "none", scrollTrigger: { trigger: ".hero-ph", start: "top bottom", end: "bottom top", scrub: true } });
      var ph = $(".hero-ph img"), qx = G.quickTo(ph, "x", { duration: 1.2, ease: "power3" });
      function pm(e) { qx((e.clientX / innerWidth - .5) * -16); }
      if (mqF.matches) addEventListener("pointermove", pm, { passive: true });
      return function () { removeEventListener("pointermove", pm); split && split.revert(); };
    });
  }

  /* ---------- сигнатура: изометрический штабель ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function mk(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var stackApi = null;
  function stack() {
    var svg = $("#iso"); if (!svg) return;
    var C = .866, S = .5, s = 20, L = 6.06, W = 2.44, H = 2.59, gx = .35, gy = .25, NX = 2, NY = 3, NT = 4;
    var LF = matchMedia("(max-width: 900px)").matches ? 22 : 17;
    var names = ["Терминал", "Услуги", "Клиентам", "Раскрытие"], codes = ["VSK 01", "VSK 02", "VSK 03", "VSK 04"];
    var XM = NX * L + (NX - 1) * gx, YM = NY * W + (NY - 1) * gy;
    function P(x, y, z) { return [((x - y) * C * s), ((x + y) * S * s - z * s)]; }
    function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
    var right = P(XM, 0, 0)[0], left = P(0, YM, 0)[0], bottom = P(XM, YM, 0)[1], top = P(0, 0, NT * H)[1];
    var LX = right + 34, vbx = left - 20, vby = top - 230, vbw = LX + LF * 9.6 + 8 - vbx, vbh = bottom + 30 - vby;
    svg.setAttribute("viewBox", [vbx, vby, vbw, vbh].map(Math.round).join(" "));
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    var gGuide = mk("g", { "aria-hidden": "true" }, svg);
    var foot = mk("polygon", { class: "ground", points: pts([P(-.6, -.6, 0), P(XM + .6, -.6, 0), P(XM + .6, YM + .6, 0), P(-.6, YM + .6, 0)]) }, gGuide);
    var vg = mk("path", { class: "guide", d: "M" + P(XM + .6, -.6, 0).join(",") + "V" + P(XM + .6, -.6, NT * H + .4)[1].toFixed(1) + "M" + P(-.6, YM + .6, 0).join(",") + "V" + P(-.6, YM + .6, NT * H + .4)[1].toFixed(1) }, gGuide);
    var tiers = [], callouts = [], leads = [];
    for (var k = 0; k < NT; k++) {
      var tg = mk("g", { class: "tier", "data-i": k }, svg), drop = mk("g", { class: "drop" }, tg), z0 = k * H, z1 = z0 + H - .05;
      var list = []; for (var ix = 0; ix < NX; ix++) for (var iy = 0; iy < NY; iy++) list.push([ix, iy]);
      list.sort(function (a, b) { return (a[0] + a[1]) - (b[0] + b[1]); });
      list.forEach(function (c, n) {
        var x0 = c[0] * (L + gx), y0 = c[1] * (W + gy), x1 = x0 + L, y1 = y0 + W, b = mk("g", { class: "box" }, drop);
        mk("polygon", { class: "f-l", points: pts([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)]) }, b);
        mk("polygon", { class: "f-r", points: pts([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)]) }, b);
        mk("polygon", { class: "f-t", points: pts([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]) }, b);
        var rib = ""; for (var i = 1; i < 12; i++) { var a = P(x0 + L * i / 12, y1, z0 + .15), e = P(x0 + L * i / 12, y1, z1 - .15); rib += "M" + a.join(",") + "L" + e.join(","); }
        for (var j = 1; j < 5; j++) { var a2 = P(x1, y0 + W * j / 5, z0 + .15), e2 = P(x1, y0 + W * j / 5, z1 - .15); rib += "M" + a2.join(",") + "L" + e2.join(","); }
        mk("path", { class: "rib", d: rib }, b);
        mk("polygon", { class: "edge", points: pts([P(x0, y1, z0), P(x1, y1, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), P(x0, y1, z1)]) }, b);
        if (c[1] === NY - 1) { // маркировка на длинной стенке переднего ряда
          var o = P(x0 + .45, y1, z1 - .55), t = mk("text", { class: "mark", "font-size": 15, transform: "matrix(" + C + " " + S + " 0 1 " + o[0].toFixed(1) + " " + o[1].toFixed(1) + ")" }, b);
          t.textContent = c[0] === 0 ? codes[k] : names[k].toUpperCase();
        }
      });
      tg.addEventListener("click", function (i) { return function () { stackApi && stackApi.go(i); }; }(k));
      tiers.push(tg);
      // выноска справа
      var ap = P(XM, 0, z0 + H / 2), cg = mk("g", { class: "callout", "aria-hidden": "true" }, svg);
      var ln = mk("path", { class: "lead", d: "M" + (ap[0] + 4).toFixed(1) + "," + ap[1].toFixed(1) + "H" + LX }, cg);
      mk("rect", { x: LX, y: ap[1] - LF, width: LF * 9.6, height: LF * 2 }, cg);
      var tx = mk("text", { class: "lbl", x: LX + 10, y: ap[1] + LF * .38, "font-size": LF }, cg); tx.textContent = "0" + (k + 1) + " " + names[k].toUpperCase();
      callouts.push(cg); leads.push(ln);
    }
    // спредер: рама по верху яруса, замки по углам, тросы вверх
    var spr = mk("g", { class: "spr", "aria-hidden": "true" }, svg), sprIn = mk("g", {}, spr);
    var fr = [P(-.1, -.1, 0), P(XM + .1, -.1, 0), P(XM + .1, YM + .1, 0), P(-.1, YM + .1, 0)];
    var mid1 = P(XM * .3, YM / 2, 0), mid2 = P(XM * .7, YM / 2, 0);
    mk("path", { class: "cable", d: "M" + mid1.join(",") + "V" + (vby - 40) + "M" + mid2.join(",") + "V" + (vby - 40) }, sprIn);
    mk("polygon", { class: "frame", points: pts(fr) }, sprIn);
    mk("path", { class: "frame", d: "M" + P(XM * .3, -.1, 0).join(",") + "L" + P(XM * .3, YM + .1, 0).join(",") + "M" + P(XM * .7, -.1, 0).join(",") + "L" + P(XM * .7, YM + .1, 0).join(",") }, sprIn);
    fr.forEach(function (p) { mk("rect", { class: "lock", x: p[0] - 4, y: p[1] - 4, width: 8, height: 8 }, sprIn); });
    var topZ = function (k) { return -(k + 1) * H * s; };

    var active = -1, tabs = $$(".tiers [data-tier]"), steps = $$(".step");
    function setActive(i) {
      if (i === active) return; active = i;
      tiers.forEach(function (t, n) { t.classList.toggle("on", n === i); });
      callouts.forEach(function (t, n) { t.classList.toggle("on", n === i); });
      tabs.forEach(function (t, n) { t.setAttribute("aria-selected", n === i ? "true" : "false"); t.tabIndex = n === i ? 0 : -1; });
      steps.forEach(function (t, n) { t.classList.toggle("is-on", n === i); });
    }
    function staticPose() { G && G.set(spr, { x: 0, y: topZ(NT - 1) - 70 }); if (!G) spr.setAttribute("transform", "translate(0," + (topZ(NT - 1) - 70) + ")"); }
    staticPose(); setActive(0);
    var st = null;
    stackApi = {
      go: function (i) {
        if (st) { scrollToY(st.start + (st.end - st.start) * Math.min(.98, (i + .82) / NT)); }
        else setActive(i);
      }
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { stackApi.go(i); });
      t.addEventListener("keydown", function (e) {
        var n = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0; if (!n) return;
        e.preventDefault(); var j = (i + n + NT) % NT; tabs[j].focus(); stackApi.go(j);
      });
    });
    if (!G || !window.ScrollTrigger) return;
    var mm = G.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", function () {
      var tl = G.timeline({ defaults: { ease: "none" } });
      G.set(leads, { drawSVG: "0%" }); G.set(callouts, { autoAlpha: 0 });
      G.set(tiers.map(function (t) { return $(".drop", t); }), { y: -260, autoAlpha: 0 });
      G.set(spr, { x: 330, y: vby - 120 });
      tl.from(foot, { drawSVG: "0%", duration: .3, ease: "power2.inOut" }, 0).from(vg, { autoAlpha: 0, duration: .2 }, .1);
      var PX = 330, PY = vby - 120; // парковка спредера справа сверху
      for (var k = 0; k < NT; k++) {
        var dr = $(".drop", tiers[k]), tz = topZ(k), hy = tz - 260, t0 = .3 + k;
        // спредер несёт ярус по дуге (MotionPath), ярус смещён ровно под рамой
        tl.to(spr, { duration: .38, ease: "power1.inOut", motionPath: { path: [{ x: PX, y: PY }, { x: 180, y: hy - 160 }, { x: 0, y: hy }], curviness: 1.2 } }, t0)
          .fromTo(dr, { x: PX, y: PY - tz }, { duration: .38, ease: "power1.inOut", immediateRender: false, motionPath: { path: [{ x: PX, y: PY - tz }, { x: 180, y: hy - 160 - tz }, { x: 0, y: -260 }], curviness: 1.2 } }, t0)
          .to(dr, { autoAlpha: 1, duration: .04 }, t0)
          .to([dr, spr], { y: function (i) { return i ? tz : 0; }, duration: .34, ease: "power2.inOut" }, t0 + .38)
          .to(leads[k], { drawSVG: "100%", duration: .16 }, t0 + .68)
          .to(callouts[k], { autoAlpha: 1, duration: .08 }, t0 + .68)
          .to(spr, { y: tz - 140, duration: .14, ease: "power1.in" }, t0 + .74)
          .to(spr, { x: PX, y: PY, duration: .12, ease: "power1.inOut" }, t0 + .88);
      }
      st = ScrollTrigger.create({
        trigger: ".stack", start: "top top", end: function () { return "+=" + Math.round(innerHeight * 3.2); },
        pin: ".stack-pin", scrub: .6, animation: tl,
        onUpdate: function () { setActive(Math.max(0, Math.min(NT - 1, Math.floor(tl.time() - .3 + .2)))); }
      });
      return function () { st = null; staticPose(); };
    });
  }

  /* ---------- маршрут согласования пропуска ---------- */
  function pass() {
    var box = $("[data-route]"); if (!box) return;
    var ol = $("[data-stations]", box), att = $("[data-attach]"), term = $("[data-pass-term]"), svg = $(".route-svg", box), line = $(".route-line", box), done = $(".route-done", box), cont = $(".route-box", box);
    var tw = null;
    function read(n) { var c = $("input[name=" + n + "]:checked"); return c && c.value; }
    function render() {
      var who = read("who"), perm = read("term") === "perm", sig = read("sig") === "yes";
      var S = [
        ["Заявка в сервисе подготовки документов", "pass.vscport.ru — заявка в электронном виде", "онлайн", 0],
        ["Согласование с ВСК", "Дистанционно в программе · отдел транспортной безопасности, режима и охраны, 665-057", "онлайн", 0],
        ["Таможенный пост ФТС", sig ? "Дистанционно в программе с электронной подписью · 663-520" : "Письмо распечатать, подписать у руководителя, заверить печатью и отвезти · 663-520", sig ? "онлайн" : "на бумаге", !sig],
        ["ОПК «Восточный»", sig ? "Дистанционно в программе с электронной подписью · 687-060" : "Письмо распечатать, подписать, заверить печатью и отвезти · 687-060", sig ? "онлайн" : "на бумаге", !sig]
      ];
      if (perm) {
        S.push(["Находкинский ЛО МВД", "Заявление из программы в 2 экземплярах: через Госуслуги («Управление на транспорте МВД России по ДФО») или Почтой России · 687-870", "на бумаге", 1]);
        S.push(["Служба УФСБ в г. Находка", "Заявление в 2 экземплярах и реестр сотрудников с ФИО и полной датой рождения — отвезти самостоятельно", "на бумаге", 1]);
      }
      S.push(["Бюро пропусков ВСК", "Готовый пропуск выдают только лично владельцу · 665-139", "лично", 0]);
      ol.textContent = "";
      S.forEach(function (s, i) {
        var li = d.createElement("li"); if (s[3]) li.className = "paper";
        li.innerHTML = '<span class="nd">' + String(i + 1).padStart(2, "0") + '</span><b></b><small></small>';
        li.querySelector("b").textContent = s[0]; var h = d.createElement("span"); h.className = "how"; h.textContent = s[2]; li.querySelector("b").appendChild(h);
        li.querySelector("small").textContent = s[1]; ol.appendChild(li);
      });
      var A = who === "car"
        ? ["Сведения о транспорте: тип, марка, модель, цвет, госномер", "Должность того, кто будет управлять", "Копии СТС и ПТС", "Копия водительского удостоверения", "Цель и срок пребывания в секторах зоны транспортной безопасности"]
        : ["Копия договора с ВСК", "Копия приказа или договора о трудоустройстве либо доверенность на работы на территории ВСК", "Копия паспорта", "Паспортные данные, должность, цель и срок пребывания"];
      att.textContent = ""; A.forEach(function (a) { var li = d.createElement("li"); li.textContent = a; att.appendChild(li); });
      term.textContent = perm ? "Постоянный пропуск — на срок из заявления, но не более одного календарного года. Заявления для МВД и ФСБ программа сформирует сама." : "Разовый пропуск — на срок, указанный в заявке.";
      draw();
    }
    function draw() {
      var lis = $$("li", ol), br = box.getBoundingClientRect(); if (!lis.length) return;
      var p = lis.map(function (li) { var r = $(".nd", li).getBoundingClientRect(); return [r.left - br.left + r.width / 2, r.top - br.top + r.height / 2]; });
      var dd = "M" + p[0][0] + "," + p[0][1] + p.slice(1).map(function (q) { return "L" + q[0] + "," + q[1]; }).join("");
      line.setAttribute("d", dd); done.setAttribute("d", dd);
      if (tw) tw.kill();
      if (!G || mqR.matches || !window.DrawSVGPlugin || !window.MotionPathPlugin) {
        lis.forEach(function (li) { li.classList.add("in"); }); G && G.set(done, { clearProps: "strokeDasharray,strokeDashoffset" });
        cont.setAttribute("transform", "translate(" + p[p.length - 1][0] + "," + p[p.length - 1][1] + ")"); return;
      }
      // контейнер едет по маршруту (MotionPath), пройденная часть рисуется (DrawSVG), станции загораются по очереди
      tw = G.timeline({ paused: !seen });
      tw.fromTo(done, { drawSVG: "0%" }, { drawSVG: "100%", duration: .25 * (lis.length - 1), ease: "power1.inOut" }, 0)
        .to(cont, { duration: .25 * (lis.length - 1), ease: "power1.inOut", motionPath: { path: done, align: done, alignOrigin: [.5, .5] } }, 0);
      lis.forEach(function (li, i) { tw.call(function () { li.classList.add("in"); }, null, i * .25); });
      if (instant) tw.progress(1);
    }
    var seen = false, instant = false;
    $$(".pass-ctl input").forEach(function (i) { i.addEventListener("change", function () { instant = false; render(); }); });
    var rt = 0; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { instant = true; draw(); }, 150); });
    render();
    if (KIT.onView) KIT.onView(box, function (v) { if (v && !seen) { seen = true; tw && tw.play(); } }, { threshold: .2 }); else { seen = true; tw && tw.play(); }
  }

  /* ---------- линия вех и выноски ---------- */
  function misc() {
    if (!G || !window.ScrollTrigger) return;
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      G.from(".lt-path", { drawSVG: "0%", duration: 1.6, ease: "power2.inOut", scrollTrigger: { trigger: ".line-time", start: "top 80%" } });
      G.from(".svc-g path,.svc-g circle", { drawSVG: "0%", duration: 1.2, stagger: .04, ease: "power2.out", scrollTrigger: { trigger: ".svc", start: "top 75%" } });
    });
  }

  function boot() { hero(); stack(); pass(); misc(); if (window.ScrollTrigger) { addEventListener("load", function () { ScrollTrigger.refresh(); }); } }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", boot); else boot();
})();
