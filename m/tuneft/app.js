/* Туймаада‑нефть — концепция. Механика страницы поверх kit.js. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches, G = window.gsap;
  var reduced = function () { return RM.matches || root.classList.contains("still"); };
  function scrollToY(y) { if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { immediate: reduced() }); else scrollTo({ top: y, behavior: reduced() ? "auto" : "smooth" }); }

  /* ---------- шторка (≤ 1 с, только первый визит) ---------- */
  var cur = $(".curtain");
  try { if (sessionStorage.getItem("tn-seen") || reduced()) cur.remove(); sessionStorage.setItem("tn-seen", 1); } catch (e) {}
  if (cur && cur.isConnected) setTimeout(function () { cur.classList.add("off"); setTimeout(function () { cur.remove(); }, 700); }, 650);

  /* ---------- вход первого экрана (GSAP ≤ 3,5 с) ---------- */
  if (G && !reduced()) {
    var dl = cur && cur.isConnected ? .55 : .05;
    G.timeline({ delay: dl, defaults: { ease: "expo.out" } })
      .from(".hero-bg", { scale: 1.12, opacity: 0, duration: 2.2, ease: "power2.out" }, 0)
      .from(".kick", { y: 16, opacity: 0, duration: .9 }, .25)
      .from(".card2d,.seg,.seg-note", { y: 30, opacity: 0, duration: 1.1, stagger: .1 }, .35)
      .from(".h1 .ln>span", { yPercent: 112, duration: 1.3, stagger: .12 }, .55)
      .from(".quick .q", { y: 24, opacity: 0, duration: .9, stagger: .07 }, 1.05)
      .from(".ticker", { opacity: 0, duration: 1 }, 1.4);
  }

  /* ---------- видео‑петля: только без reduced motion и пока hero видно ---------- */
  var vid = $(".hero-v");
  if (vid && window.KIT) KIT.onView(vid, function (v) { if (v && !reduced()) { if (vid.preload !== "auto") { vid.preload = "auto"; vid.load(); } vid.play().then(function () { vid.classList.add("on"); }).catch(function () {}); } else vid.pause(); });
  d.addEventListener("kit:still", function () { if (reduced()) vid.pause(); else vid.play().catch(function () {}); });
  RM.addEventListener("change", function () { if (RM.matches) { vid.pause(); vid.classList.remove("on"); } });

  /* ---------- алмазная пыль над hero (canvas, ≤ 48 частиц) ---------- */
  var dc = $(".dust");
  if (dc && window.KIT) {
    var dx = dc.getContext("2d"), P = [], DW = 0, DH = 0, dpr = Math.min(2, devicePixelRatio || 1);
    var rs = function () { DW = dc.clientWidth; DH = dc.clientHeight; dc.width = DW * dpr; dc.height = DH * dpr; dx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    rs(); addEventListener("resize", rs);
    for (var i = 0; i < 48; i++) P.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .4, v: Math.random() * .012 + .004, ph: Math.random() * 6.28 });
    KIT.raf(dc, function (t) {
      dx.clearRect(0, 0, DW, DH);
      P.forEach(function (p) { p.y += p.v * .016; p.x += Math.sin(t / 2400 + p.ph) * .0004; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
        var a = .25 + .55 * Math.abs(Math.sin(t / 700 + p.ph)); dx.fillStyle = "rgba(255,240,190," + a.toFixed(2) + ")"; dx.beginPath(); dx.arc(p.x * DW, p.y * DH, p.r, 0, 6.283); dx.fill(); });
    });
  }

  /* ---------- переключатель «для себя / для бизнеса» + 2D‑карта ---------- */
  var stage = $(".stage"), seg = $(".seg"), face = 0, c2 = $(".c2-in");
  function setFace(n) {
    face = n; stage.dataset.face = n;
    $$(".seg button").forEach(function (b) { var on = +b.dataset.face === n; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $$("[data-note]").forEach(function (s) { s.hidden = +s.dataset.note !== n; });
    var on = $(".seg button.on"); $(".seg-run").style.transform = "translateX(" + on.offsetLeft + "px)"; $(".seg-run").style.width = on.offsetWidth + "px";
    c2.classList.toggle("flip", n === 1);
    window.dispatchEvent(new CustomEvent("tn:face", { detail: n }));
  }
  seg.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setFace(+b.dataset.face); });
  addEventListener("tn:toggle", function () { setFace(face ? 0 : 1); });
  $(".card2d").addEventListener("click", function () { setFace(face ? 0 : 1); });
  addEventListener("resize", function () { setFace(face); });
  (d.fonts ? d.fonts.ready : Promise.resolve()).then(function () { setFace(0); });
  if (window.TNFace) TNFace.ready().then(function () { TNFace.draw($(".c2-f"), 0); TNFace.draw($(".c2-b"), 1); });
  if (FINE) stage.addEventListener("pointermove", function (e) { if (!root.classList.contains("no3d") || reduced()) return; var b = stage.getBoundingClientRect(); c2.style.setProperty("--rx", ((e.clientY - b.top) / b.height - .5) * -10 + "deg"); c2.style.setProperty("--ry", ((e.clientX - b.left) / b.width - .5) * 14 + "deg"); });

  /* ---------- курсор: «метка АЗС» с каплей ---------- */
  var C = $(".cur");
  if (FINE && C && !RM.matches) {
    root.classList.add("has-cur");
    var tag = $(".cur-tag"), ring = $(".cur-ring"), dot = $(".cur-dot"), mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, run = false;
    addEventListener("pointermove", function (e) { mx = e.clientX; my = e.clientY; dot.style.transform = "translate(" + mx + "px," + my + "px)"; if (!run) { run = true; requestAnimationFrame(step); } }, { passive: true });
    function step() { rx += (mx - rx) * .18; ry += (my - ry) * .18; ring.style.transform = "translate(" + rx + "px," + ry + "px)"; tag.style.transform = "translate(" + rx + "px," + ry + "px)"; if (Math.abs(mx - rx) + Math.abs(my - ry) > .3) requestAnimationFrame(step); else run = false; }
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("[data-cur],a,button,input,select,textarea,summary,.pt");
      C.classList.toggle("is-link", !!t && !e.target.closest("input,select,textarea"));
      C.classList.toggle("is-text", !!e.target.closest("input,textarea,select"));
      C.classList.toggle("is-stage", !!e.target.closest(".stage,.sch,.dial"));
      tag.textContent = t && t.dataset && t.dataset.cur ? t.dataset.cur : "";
      C.classList.toggle("has-tag", !!tag.textContent);
    });
    d.addEventListener("pointerdown", function () { C.classList.add("press"); }); d.addEventListener("pointerup", function () { C.classList.remove("press"); });
    d.addEventListener("pointerleave", function () { C.classList.add("gone"); }); d.addEventListener("pointerenter", function () { C.classList.remove("gone"); });
  }

  /* ---------- кнопки: заливка из точки входа ---------- */
  $$(".btn,.q,.chip,.store").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--ox", (e.clientX - r.left) + "px"); b.style.setProperty("--oy", (e.clientY - r.top) + "px"); }); });

  /* ---------- spotlight и наклон карточек ---------- */
  if (FINE) {
    $$("[data-spot],.q,.tier").forEach(function (c) { c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) + "px"); c.style.setProperty("--y", (e.clientY - r.top) + "px"); }); });
    $$("[data-tilt]").forEach(function (c) {
      c.addEventListener("pointermove", function (e) { if (reduced()) return; var r = c.getBoundingClientRect(); c.style.transform = "perspective(900px) rotateX(" + ((e.clientY - r.top) / r.height - .5) * -7 + "deg) rotateY(" + ((e.clientX - r.left) / r.width - .5) * 9 + "deg)"; });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
  }

  /* ---------- меню: подсветка раздела + бегунок, прогресс, «Далее» ---------- */
  var links = $$(".nav a[href^='#']"), runner = $(".runner"), secs = links.map(function (a) { return $(a.hash); }), bar = $(".progress i"), nl = $(".next-lb"), nlb = $(".next-lb b");
  var order = [["#top", "АЗС и цены"], ["#map", "Бонусы"], ["#bonus", "Топливные карты"], ["#card", "Путь топлива"], ["#route", "Услуги"], ["#services", "О компании"], ["#about", "Контакты"], ["#contacts", ""]];
  var tick = false;
  function onScroll() {
    tick = false; var y = scrollY, h = root.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0).toFixed(4) + ")";
    var idx = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) idx = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === idx); });
    var on = links[idx]; if (runner) { if (on && innerWidth > 900) { runner.style.opacity = 1; runner.style.transform = "translateX(" + on.offsetLeft + "px)"; runner.style.width = on.offsetWidth + "px"; } else runner.style.opacity = 0; }
    var cur = order[0]; order.forEach(function (o) { var s = $(o[0]); if (s && s.getBoundingClientRect().top < innerHeight * .5) cur = o; });
    if (nl) { nlb.textContent = cur[1]; nl.classList.toggle("on", !!cur[1] && y > innerHeight * .6); }
  }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true }); addEventListener("resize", onScroll); onScroll();

  /* ---------- «Премиальные часы»: циферблат 24 ч ---------- */
  var dial = $(".dial"), CX = 200, CY = 200, R = 150, hour = 22, day = 5;
  (function () { // текущее время в Якутске
    try { var p = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Yakutsk", hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(new Date());
      p.forEach(function (x) { if (x.type === "hour") hour = +x.value % 24; if (x.type === "weekday") day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(x.value); }); } catch (e) {}
  })();
  var ang = function (h) { return (h / 24) * 2 * Math.PI - Math.PI / 2; }, pt = function (h, r) { return [CX + Math.cos(ang(h)) * r, CY + Math.sin(ang(h)) * r]; };
  (function () { var g = $(".d-ticks"), NS = "http://www.w3.org/2000/svg";
    for (var h = 0; h < 24; h++) { var a = pt(h, R - 22), b = pt(h, R - (h % 6 ? 32 : 40)), l = d.createElementNS(NS, "line"); l.setAttribute("x1", a[0]); l.setAttribute("y1", a[1]); l.setAttribute("x2", b[0]); l.setAttribute("y2", b[1]); g.appendChild(l);
      if (h % 3 === 0) { var q = pt(h, R + 40), t = d.createElementNS(NS, "text"); t.setAttribute("x", q[0]); t.setAttribute("y", q[1] + 6); t.textContent = h; g.appendChild(t); } } })();
  function arc(h0, h1) { if (h1 - h0 >= 24) return "M" + CX + " " + (CY - R) + "A" + R + " " + R + " 0 1 1 " + (CX - .01) + " " + (CY - R) + "Z"; var a = pt(h0, R), b = pt(h1, R), big = (h1 - h0) > 12 ? 1 : 0; return "M" + a[0] + " " + a[1] + "A" + R + " " + R + " 0 " + big + " 1 " + b[0] + " " + b[1]; }
  var DN = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];
  function prem(dd, h) { return dd === 0 || dd === 6 || h >= 22 || h < 7; }
  function renderDial() {
    var we = day === 0 || day === 6, isP = prem(day, hour), hh = (hour < 10 ? "0" : "") + hour + ":00";
    $(".d-arc").setAttribute("d", we ? arc(0, 24) : arc(22, 31));
    $(".d-hand").style.transform = "rotate(" + hour * 15 + "deg)";
    dial.setAttribute("aria-valuenow", hour); dial.setAttribute("aria-valuetext", DN[day] + ", " + hh + (isP ? ", премиальные часы" : ", обычные часы"));
    dial.classList.toggle("is-p", isP); $(".d-time").textContent = hh; $(".d-state").textContent = isP ? "премиальные часы" : "обычные часы";
    $$(".days button").forEach(function (b) { var on = +b.dataset.d === day; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $(".ph-out").innerHTML = isP ? "<b>" + DN[day][0].toUpperCase() + DN[day].slice(1) + ", " + hh + "</b> — премиальные часы: при&nbsp;заправке с&nbsp;бонусной картой начисляются премиальные бонусы."
      : "<b>" + DN[day][0].toUpperCase() + DN[day].slice(1) + ", " + hh + "</b> — обычные часы. Премиальные начнутся в&nbsp;22:00.";
  }
  function fromPointer(e) { var b = dial.getBoundingClientRect(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2; var a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += 2 * Math.PI; hour = Math.round(a / (2 * Math.PI) * 24) % 24; renderDial(); }
  var dragging = false;
  dial.addEventListener("pointerdown", function (e) { dragging = true; dial.setPointerCapture(e.pointerId); fromPointer(e); });
  dial.addEventListener("pointermove", function (e) { if (dragging) fromPointer(e); });
  dial.addEventListener("pointerup", function () { dragging = false; }); dial.addEventListener("pointercancel", function () { dragging = false; });
  dial.addEventListener("keydown", function (e) {
    var k = e.key; if (k === "ArrowRight" || k === "ArrowUp") hour = (hour + 1) % 24; else if (k === "ArrowLeft" || k === "ArrowDown") hour = (hour + 23) % 24; else if (k === "Home") hour = 0; else if (k === "End") hour = 23; else if (k === "PageUp") day = (day + 1) % 7; else if (k === "PageDown") day = (day + 6) % 7; else return;
    e.preventDefault(); renderDial(); });
  $(".days").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { day = +b.dataset.d; renderDial(); } });
  renderDial();

  /* ---------- сигнатурная сцена «Путь топлива» ---------- */
  var route = $(".route"), steps = $$(".rs"), media = $$(".rm"), stIdx = -1, line = $(".rl-fg"), rdot = $(".rl-dot"), LEN = line.getTotalLength();
  line.style.strokeDasharray = LEN; line.style.strokeDashoffset = LEN;
  var pinned = function () { return innerWidth > 900 && !reduced(); };
  function setStage(i, p) {
    if (p == null) p = i / 3;
    line.style.strokeDashoffset = (LEN * (1 - p)).toFixed(1);
    var q = line.getPointAtLength(LEN * p); rdot.setAttribute("cx", q.x.toFixed(1)); rdot.setAttribute("cy", q.y.toFixed(1));
    if (i === stIdx) return; stIdx = i;
    steps.forEach(function (s, k) { s.classList.toggle("on", k === i); s.classList.toggle("past", k < i); var b = $(".rs-b", s); b.setAttribute("aria-current", k === i ? "step" : "false"); });
    var mi = i === 0 ? [0, 1] : [i + 1]; media.forEach(function (m, k) { m.classList.toggle("on", mi.indexOf(k) > -1); });
  }
  function routeScroll() {
    if (!pinned()) return;
    var b = route.getBoundingClientRect(), span = route.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -b.top / span));
    setStage(Math.min(3, Math.floor(p * 4)), p);
  }
  function goStage(i) {
    i = Math.max(0, Math.min(3, i));
    if (pinned()) { var top = route.getBoundingClientRect().top + scrollY, span = route.offsetHeight - innerHeight; scrollToY(top + span * (i + .5) / 4); }
    else setStage(i);
  }
  steps.forEach(function (s, k) { $(".rs-b", s).addEventListener("click", function () { goStage(k); }); });
  $(".rt-prev").addEventListener("click", function () { goStage(stIdx - 1); }); $(".rt-next").addEventListener("click", function () { goStage(stIdx + 1); });
  route.addEventListener("keydown", function (e) { if (e.target.closest(".rs-b,.rt-nav") && /Arrow(Left|Right)/.test(e.key)) { e.preventDefault(); goStage(stIdx + (e.key === "ArrowRight" ? 1 : -1)); } });
  var sx = null; route.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  route.addEventListener("touchend", function (e) { if (sx == null || pinned()) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) goStage(stIdx + (dx < 0 ? 1 : -1)); sx = null; }, { passive: true });
  function routeMode() { route.classList.toggle("is-pin", pinned()); if (pinned()) routeScroll(); else setStage(Math.max(0, stIdx), null); }
  addEventListener("scroll", routeScroll, { passive: true }); addEventListener("resize", routeMode); RM.addEventListener("change", routeMode); d.addEventListener("kit:still", routeMode);
  setStage(0); routeMode();

  /* ---------- раскрытие фото при прокрутке (scrub) ---------- */
  if (G && window.ScrollTrigger && !reduced()) {
    $$(".sv-ph img,.app-ph img,.shop-ph img").forEach(function (im) { G.fromTo(im, { yPercent: -6, scale: 1.1 }, { yPercent: 6, scale: 1.1, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
    G.to(".h1", { yPercent: -18, opacity: .2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.fromTo(".eq", { "--eqs": 0 }, { "--eqs": 1, ease: "none", scrollTrigger: { trigger: ".bonus", start: "top 80%", end: "top 20%", scrub: true } });
  }
})();
