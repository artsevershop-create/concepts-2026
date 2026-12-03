/* Черногорэнерго · концепция. Сцены: ночная ЛЭП в hero, «Ступени напряжения» (pin+scrub), подбор заявки на ТП. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, NS = "http://www.w3.org/2000/svg";
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var reduced = function () { return mqR.matches || (window.KIT && KIT.still); };
  var G = window.gsap;
  if (G) { G.registerPlugin(ScrollTrigger); window.DrawSVGPlugin && G.registerPlugin(DrawSVGPlugin); window.MotionPathPlugin && G.registerPlugin(MotionPathPlugin); window.SplitText && G.registerPlugin(SplitText); }
  function el(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  var f1 = function (n) { return Math.round(n * 10) / 10; };

  /* ---------- опора ЛЭП: решётчатая, база в (x,y), высота h ---------- */
  function towerPath(x, y, h) {
    var P = function (a, b) { return f1(x + a * h) + " " + f1(y + b * h); }, s = "";
    s += "M" + P(-.17, 0) + "L" + P(-.055, -.62) + "L" + P(-.035, -.86) + "L" + P(0, -1) + "L" + P(.035, -.86) + "L" + P(.055, -.62) + "L" + P(.17, 0);
    s += "M" + P(-.3, -.62) + "L" + P(.3, -.62) + "M" + P(-.3, -.62) + "L" + P(-.055, -.56) + "M" + P(.3, -.62) + "L" + P(.055, -.56);
    s += "M" + P(-.22, -.86) + "L" + P(.22, -.86) + "M" + P(-.22, -.86) + "L" + P(-.035, -.81) + "M" + P(.22, -.86) + "L" + P(.035, -.81);
    var xl = function (b) { return -.17 + .115 * (-b / .62); };
    for (var k = 0; k < 5; k++) { var b0 = -k * .124, b1 = -(k + 1) * .124; s += "M" + P(xl(b0), b0) + "L" + P(-xl(b1), b1) + "M" + P(-xl(b0), b0) + "L" + P(xl(b1), b1); }
    s += "M" + P(-.3, -.62) + "L" + P(-.3, -.58) + "M" + P(.3, -.62) + "L" + P(.3, -.58) + "M" + P(.22, -.86) + "L" + P(.22, -.82);
    return s;
  }
  var tips = [[-.3, -.58], [.3, -.58], [.22, -.82]];

  /* ---------- hero: гигантское «ТОК», видео в буквах, провода ЛЭП сквозь буквы ---------- */
  var pin = $(".hero-pin"), lep = $(".lep"), kt = $(".kin-type"), kls = $$(".kl"), vid = $(".kin-media"), pulseTw = [];
  function buildHero() {
    if (!pin) return;
    var W = pin.clientWidth, kin = $(".kin"), H = kin.offsetHeight, ty = kt.getBoundingClientRect(), pr = pin.getBoundingClientRect();
    var cy = ty.top - pr.top + ty.height * (innerWidth > 900 ? .46 : .5), sag = Math.min(90, H * .08);
    lep.setAttribute("viewBox", "0 0 " + W + " " + pin.clientHeight);
    var w = $(".lep-w", lep), p = $(".lep-p", lep), t = $(".lep-t", lep); w.textContent = p.textContent = t.textContent = "";
    [-.06, 0, .06].forEach(function (o, i) {
      var y0 = cy + o * H - sag * .55, y1 = y0 + (i - 1) * 6, dd = "M-40 " + f1(y0) + " Q" + f1(W / 2) + " " + f1(y0 + sag * 2) + " " + f1(W + 40) + " " + f1(y1);
      el("path", { d: dd, "class": "w" }, w);
      el("path", { d: dd, "class": "p", pathLength: 1000, "stroke-dasharray": "34 966", "stroke-dashoffset": 1000 - i * 330 }, p);
      [[10, y0], [W - 10, y1]].forEach(function (q) { el("path", { d: "M" + q[0] + " " + f1(q[1] - 30) + "v26m-6-20h12m-12 6h12m-12 6h12", "class": "t" }, t); });
    });
    cutMask();
  }
  function cutMask() {
    if (!pin) return; var g = $(".lm-cut", lep), pr = pin.getBoundingClientRect(); g.textContent = "";
    $$("[data-behind]").forEach(function (k) { var r = k.getBoundingClientRect(); el("rect", { x: f1(r.left - pr.left + r.width * .12), y: f1(r.top - pr.top), width: f1(r.width * .76), height: f1(r.height), fill: "#000" }, g); });
  }
  function setW(k, wg, ly) { k.style.setProperty("--wg", Math.round(wg)); k.style.setProperty("--ly", ly.toFixed(1) + "px"); }
  function kinetic() {
    if (!pin || reduced()) return;
    var mx = -1e4, my = -1e4, cur = kls.map(function () { return { w: 820, y: 0 }; }), id = 0, idle = true, visible = true;
    function frame(now) {
      var moving = false;
      kls.forEach(function (k, i) {
        var tw, ly;
        if (idle) { tw = 690 + 180 * (.5 + .5 * Math.sin(now / 900 - i * .9)); ly = 0; }
        else { var r = k.getBoundingClientRect(), dist = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2)), f = Math.max(0, 1 - dist / (r.width * 1.4)); tw = 480 + 420 * f; ly = -14 * f; }
        var c = cur[i]; c.w += (tw - c.w) * .14; c.y += (ly - c.y) * .14; if (Math.abs(tw - c.w) > .5) moving = true; setW(k, c.w, c.y);
      });
      id = (moving || idle) && visible && !(window.KIT && KIT.still) && !introOn ? requestAnimationFrame(frame) : 0;
    }
    function kick() { if (!id) id = requestAnimationFrame(frame); }
    pin.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; idle = false; mx = e.clientX; my = e.clientY; kick(); });
    pin.addEventListener("pointerleave", function () { idle = true; kick(); });
    KIT.onView(pin, function (v) { visible = v; if (v) kick(); });
    d.addEventListener("kit:still", kick); d.addEventListener("cge:intro", kick);
  }
  var introOn = false;

  /* ---------- шторка и вход hero ---------- */
  function intro() {
    var cur = $(".curtain"), seen = root.classList.contains("seen");
    try { sessionStorage.setItem("cge-seen", "1"); } catch (e) {}
    if (!G || reduced()) { if (cur) cur.style.display = "none"; return; }
    introOn = true;
    var tl = G.timeline({ defaults: { ease: "power3.out" }, onComplete: function () { introOn = false; cutMask(); d.dispatchEvent(new Event("cge:intro")); } });
    if (cur && !seen) tl.to(".curtain-line", { scaleX: 1, duration: .45, ease: "power2.inOut" }).to(cur, { autoAlpha: 0, duration: .35 }, "+=.05");
    tl.from(kls, { yPercent: 70, opacity: 0, duration: 1.1, stagger: .12, ease: "expo.out" }, seen ? 0 : "-=.15");
    tl.fromTo(kls, { "--wg": 400 }, { "--wg": 820, duration: 1.4, stagger: .12, ease: "power2.out" }, "<");
    if (window.DrawSVGPlugin) tl.from(".lep .w", { drawSVG: 0, duration: 1.2, stagger: .1, ease: "power2.inOut" }, "<.4");
    tl.from(".lep .t", { opacity: 0, duration: .5 }, "<.6");
    tl.from("[data-h]", { y: 22, opacity: 0, duration: .8, stagger: .1 }, "<");
    tl.call(startPulses, null, "-=.4");
  }
  function startPulses() {
    if (!G || reduced()) return;
    $$(".lep .p").forEach(function (p, i) { pulseTw.push(G.fromTo(p, { attr: { "stroke-dashoffset": 1000 } }, { attr: { "stroke-dashoffset": 0 }, duration: 3.2, ease: "none", repeat: -1, delay: i * .7 })); });
    ScrollTrigger.create({ trigger: ".hero", start: "top top", end: "bottom top", onToggle: function (s) { var on = s.isActive && !(window.KIT && KIT.still); pulseTw.forEach(function (t) { t.paused(!on); }); if (vid) on ? vid.play().catch(function () {}) : vid.pause(); } });
  }
  function heroScroll() {
    if (!G || !pin) return;
    G.matchMedia().add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", function () {
      var T = kls[0], r = T.getBoundingClientRect(), kr = kt.getBoundingClientRect();
      kt.style.setProperty("--ox", ((r.left + r.width * .5 - kr.left) / kr.width * 100).toFixed(1) + "%");
      var tl = G.timeline({ defaults: { ease: "none" } });
      tl.to(kls[0], { xPercent: -28 }, 0).to(kls[2], { xPercent: 28 }, 0).to(".hero-side,.hero-low,.hero-for,.hint,.hero .viz-tag", { opacity: 0, y: -30, duration: .3 }, 0)
        .to(kt, { scale: 26, duration: .7, ease: "power2.in" }, .3).to(".lep", { opacity: 0, duration: .25 }, .3);
      var st = ScrollTrigger.create({ trigger: ".hero", pin: pin, start: "top top", end: "+=130%", scrub: .5, animation: tl, onUpdate: function (s) { if (s.progress < .3) cutMask(); } });
      return function () { st.kill(); };
    });
  }

  /* ---------- курсор: клещи ---------- */
  function cursor() {
    if (!FINE || mqR.matches) return;
    var c = $(".cur"), lbl = $(".cur-lbl"); root.classList.add("has-cur");
    var x = -100, y = -100, cx = x, cy = y, id = 0;
    function loop() { cx += (x - cx) * .2; cy += (y - cy) * .2; $(".cur-jaw").style.translate = (cx - x) + "px " + (cy - y) + "px"; c.style.transform = "translate(" + x + "px," + y + "px)"; id = Math.abs(x - cx) + Math.abs(y - cy) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("a,button,label,[data-cur],.zl li"), sc = e.target.closest(".net-svg");
      c.classList.toggle("is-on", !!t); c.classList.toggle("is-kv", !!sc && !t);
      lbl.textContent = t ? (t.getAttribute("data-cur") || "") : (sc ? "" : "");
    });
    d.addEventListener("pointerleave", function () { x = y = -100; loop(); });
  }

  /* ---------- кнопки: заливка от точки входа ---------- */
  function buttons() {
    $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px"); }); });
  }

  /* ---------- плитки: скользящая подложка + световое пятно ---------- */
  function tiles() {
    var box = $("[data-glide]"); if (!box) return; var g = $(".glide", box);
    $$(".tile", box).forEach(function (t) {
      t.addEventListener("pointermove", function (e) { var r = t.getBoundingClientRect(); t.style.setProperty("--x", e.clientX - r.left + "px"); t.style.setProperty("--y", e.clientY - r.top + "px"); });
      if (!FINE || t.classList.contains("tile--main")) return;
      t.addEventListener("pointerenter", function () { g.style.width = t.offsetWidth + "px"; g.style.height = t.offsetHeight + "px"; g.style.transform = "translate(" + t.offsetLeft + "px," + t.offsetTop + "px)"; g.style.opacity = 1; });
    });
    box.addEventListener("pointerleave", function () { g.style.opacity = 0; });
  }

  /* ---------- меню, прогресс, «Далее» ---------- */
  function nav() {
    var links = $$(".menu a"), runner = $(".runner"), secs = $$("main > section"), bar = $(".progress i"), nx = $(".next"), pct = $("[data-pct]"), lbl = $("[data-nextlbl]"), cur = null;
    function mark(id) {
      links.forEach(function (a) { var on = a.hash === "#" + id; a.classList.toggle("is-cur", on); if (on && runner && a.offsetParent) { runner.style.width = a.offsetWidth - 24 + "px"; runner.style.transform = "translateX(" + (a.offsetLeft + 12) + "px)"; } });
      if (!links.some(function (a) { return a.hash === "#" + id; }) && runner) runner.style.width = 0;
    }
    var tick = false;
    function upd() {
      tick = false; var y = scrollY, H = root.scrollHeight - innerHeight, p = H > 0 ? y / H : 0;
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      var s = null; secs.forEach(function (x) { if (x.getBoundingClientRect().top <= innerHeight * .4) s = x; });
      if (s && s !== cur) { cur = s; mark(s.id); lbl.textContent = s.getAttribute("data-next") || ""; }
      pct.textContent = Math.round(p * 100) + " %"; nx.classList.toggle("on", y > innerHeight * .6);
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", function () { cur = null; upd(); }); upd();
  }

  /* ---------- «Ступени напряжения» ---------- */
  var STEPS = [
    { cap: "напряжение на входе", val: "35 кВ", ttl: "Центр питания", txt: "Распределительная сеть компании работает на напряжении от 35 до 0,4 кВ. Ток приходит на центры питания 35 кВ." },
    { cap: "воздушных линий, более", val: "1500 км", ttl: "Линии электропередачи", txt: "В эксплуатации — более полутора тысяч километров воздушных линий и столько же кабельных." },
    { cap: "понижающих подстанций, около", val: "1000", ttl: "Подстанции", txt: "Около тысячи понижающих подстанций и другое оборудование: здесь напряжение снижается для потребителей." },
    { cap: "напряжение у потребителя", val: "0,4 кВ", ttl: "Потребитель", txt: "Нефтедобывающие предприятия Самотлорского, Ван-Еганского, Ай-Еганского и других месторождений — на территории 11 тыс. км²." }
  ];
  var AT = [.06, .46, .74, 1];
  function scene() {
    var net = $(".net"); if (!net) return;
    var svg = $(".net-svg"), tw = $(".towers", svg), grid = $(".grid", svg), route = $("#route"), pulse = $(".pulse"), card = $(".net-card");
    for (var gx = 0; gx <= 1600; gx += 40) el("path", { d: "M" + gx + " 0V560" }, grid);
    for (var gy = 0; gy <= 560; gy += 40) el("path", { d: "M0 " + gy + "H1600" }, grid);
    [420, 620, 820, 1020].forEach(function (x) { el("path", { d: towerPath(x, 440, 220), "class": "tower" }, tw); });
    var flap = $("[data-flap]"), cells = [], W = 7;
    for (var i = 0; i < W; i++) { var c = d.createElement("span"); c.textContent = " "; flap.appendChild(c); cells.push(c); }
    var step = -1, btns = $$(".step"), els = $$(".el", svg), L = route.getTotalLength();
    function flapTo(v) {
      var pad = Math.floor((W - v.length) / 2), s = (" ".repeat(pad) + v + " ".repeat(W)).slice(0, W);
      cells.forEach(function (c, k) {
        var ch = s[k]; c.classList.toggle("sp", ch === " ");
        if (c.textContent === ch) return;
        if (reduced()) { c.textContent = ch; return; }
        setTimeout(function () { c.classList.remove("f"); void c.offsetWidth; c.classList.add("f"); setTimeout(function () { c.textContent = ch; }, 150); }, k * 45);
      });
      $("[data-flap-sr]").textContent = v;
    }
    function setStep(n) {
      if (n === step) return; step = n; var S = STEPS[n];
      net.classList.add("has-step"); els.forEach(function (e, k) { e.classList.toggle("is-on", k === n); });
      btns.forEach(function (b, k) { b.classList.toggle("is-on", k === n); b.setAttribute("aria-pressed", k === n); });
      $("[data-cap]").textContent = S.cap; $("[data-ttl]").textContent = S.ttl; $("[data-txt]").textContent = S.txt; flapTo(S.val);
    }
    function place(frac) { var p = route.getPointAtLength(L * frac); pulse.setAttribute("cx", p.x); pulse.setAttribute("cy", p.y); }
    setStep(0); place(AT[0]);
    var st = null, pulseObj = { f: AT[0] };
    function go(n) {
      if (st) { var y = st.start + (st.end - st.start) * (n === 0 ? .02 : n === 3 ? .97 : AT[n] - .04); KIT.lenis ? KIT.lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: reduced() ? "auto" : "smooth" }); return; }
      setStep(n);
      var vw = svg.parentNode, tgt = els[n].getBoundingClientRect(), vr = vw.getBoundingClientRect();
      if (vw.scrollWidth > vw.clientWidth) vw.scrollTo({ left: vw.scrollLeft + tgt.left + tgt.width / 2 - vr.left - vr.width / 2, behavior: reduced() ? "auto" : "smooth" });
      if (!G || reduced()) return place(AT[n]);
      G.to(pulseObj, { f: AT[n], duration: .9, ease: "power2.inOut", overwrite: true, onUpdate: function () { place(pulseObj.f); } });
    }
    btns.forEach(function (b, k) {
      b.addEventListener("click", function () { go(k); });
      b.addEventListener("keydown", function (e) { var m = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!m) return; e.preventDefault(); var n = (k + m + 4) % 4; btns[n].focus(); go(n); });
    });
    svg.addEventListener("click", function (e) { var g = e.target.closest(".el"); if (g) go(+g.getAttribute("data-el")); });
    if (!G) return;
    var mm = G.matchMedia();
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", function () {
      var tl = G.timeline({ defaults: { ease: "none" } });
      if (window.DrawSVGPlugin) tl.fromTo(route, { drawSVG: "0% 0%" }, { drawSVG: "0% 100%", duration: 1 }, 0).from(".el-2 .tower", { drawSVG: 0, duration: .12, stagger: .08 }, .1).from(".el-3 .ln,.el-3 .frame", { drawSVG: 0, duration: .15 }, .55).from(".el-4 .ln", { drawSVG: 0, duration: .15 }, .8);
      tl.fromTo(pulseObj, { f: 0 }, { f: 1, duration: 1, onUpdate: function () { place(pulseObj.f); } }, 0);
      st = ScrollTrigger.create({
        trigger: net, pin: ".net-pin", start: "top top", end: "+=260%", scrub: .6, animation: tl,
        onUpdate: function (s) { var p = s.progress, n = p < .28 ? 0 : p < .62 ? 1 : p < .88 ? 2 : 3; setStep(n); }
      });
      return function () { st = null; place(AT[step]); };
    });
    mm.add("(max-width: 900px), (prefers-reduced-motion: reduce)", function () { place(AT[step]); });
  }

  /* ---------- подбор заявки ---------- */
  var FORMS = {
    3: ["Заявка", "на присоединение по одному источнику электроснабжения, до 150 кВт включительно"],
    4: ["Заявка", "по одному источнику до 150 кВт и (или) объектов микрогенерации"],
    5: ["Заявка", "на временное присоединение энергопринимающих устройств"],
    6: ["Заявка", "физического лица до 15 кВт — для бытовых и иных нужд, не связанных с бизнесом"],
    7: ["Заявка", "на присоединение энергопринимающих устройств"],
    8: ["Заявка", "на изменение схемы внешнего электроснабжения ранее присоединённых устройств"],
    9: ["Типовой договор", "для физических лиц до 15 кВт, бытовые нужды"],
    10: ["Типовой договор", "для физических лиц до 15 кВт и (или) объектов микрогенерации"],
    11: ["Типовой договор", "для юрлиц и ИП до 150 кВт включительно"],
    12: ["Типовой договор", "для юрлиц и ИП до 15 кВт и (или) объектов микрогенерации"],
    13: ["Типовой договор", "свыше 670 кВт и до 5 МВт включительно"],
    14: ["Типовой договор", "присоединения посредством перераспределения максимальной мощности"],
    15: ["Соглашение", "о перераспределении максимальной мощности"],
    19: ["Условия типового договора", "о присоединении до 670 кВт"]
  };
  function pick() {
    var f = $(".pick-q"); if (!f) return; var out = $("[data-docs]"), kwG = $("[data-kw]"), mg = $("[data-mg]");
    function pills() {
      $$(".seg-g", f).forEach(function (g) {
        var on = $("input:checked", g), p = $(".pill", g); if (!on) return; var s = on.nextElementSibling;
        p.style.width = s.offsetWidth + "px"; p.style.height = s.offsetHeight + "px"; p.style.transform = "translate(" + s.offsetLeft + "px," + s.offsetTop + "px)";
      });
    }
    function calc() {
      var v = function (n) { var x = $("input[name=" + n + "]:checked", f); return x && x.value; }, who = v("who"), what = v("what"), kw = v("kw"), m = $("input[name=mg]", f).checked, list;
      var isNew = what === "new", mgOk = isNew && (kw === "15" || kw === "150");
      kwG.classList.toggle("is-off", !isNew); kwG.disabled = !isNew; mg.classList.toggle("is-off", !mgOk); $("input", mg).disabled = !mgOk; if (!mgOk) m = false;
      if (what === "tmp") list = [5]; else if (what === "chg") list = [8]; else if (what === "re") list = [15, 14];
      else if (kw === "15") list = who === "f" ? (m ? [4, 10] : [6, 9]) : (m ? [4, 12] : [3, 11]);
      else if (kw === "150") list = who === "f" ? [m ? 4 : 3, "?"] : [m ? 4 : 3, 11];
      else if (kw === "670") list = [7, 19]; else list = [7, 13];
      out.textContent = "";
      list.forEach(function (n, k) {
        var li = d.createElement("li"), b = d.createElement("b"), w = d.createElement("div"), st = d.createElement("strong"), sp = d.createElement("span");
        if (n === "?") { b.className = "q"; b.textContent = "?"; st.textContent = "Договор"; sp.textContent = "Для физлица свыше 15 кВт отдельной типовой формы в списке нет — уточните по доб. 210."; }
        else { b.textContent = "№" + n; st.textContent = FORMS[n][0]; sp.textContent = FORMS[n][1]; }
        w.append(st, sp); li.append(b, w); if (!reduced()) { li.className = "in"; li.style.animationDelay = k * 90 + "ms"; } out.appendChild(li);
      });
      pills();
    }
    f.addEventListener("change", calc); addEventListener("resize", pills); calc();
    d.fonts && d.fonts.ready.then(pills);
  }

  /* ---------- путь заявки: линия с бусиной ---------- */
  function r12() {
    var ol = $("[data-r12]"); if (!ol) return; var lis = $$("li", ol);
    var bar = d.createElement("i"), bead = d.createElement("i"); bar.className = "bar"; bead.className = "bead"; ol.prepend(bar, bead);
    function setP(p) {
      var last = 0; lis.forEach(function (li, k) { var on = p >= k / (lis.length - 1) - .001; li.classList.toggle("on", on); if (on) last = k; });
      bead.style.transform = "translate(" + lis[last].offsetLeft + "px," + lis[last].offsetTop + "px)";
    }
    if (!G || reduced()) { setP(1); return; }
    G.matchMedia().add({ wide: "(min-width: 901px)", narrow: "(max-width: 900px)" }, function (c) {
      if (c.conditions.wide) { var s = ScrollTrigger.create({ trigger: ol, start: "top 78%", end: "bottom 55%", scrub: .5, onUpdate: function (x) { setP(x.progress); } }); setP(s.progress); }
      else { lis.forEach(function (li) { ScrollTrigger.create({ trigger: li, start: "top 80%", onEnter: function () { li.classList.add("on"); } }); }); }
    });
  }

  /* ---------- участки ---------- */
  function zones() {
    var items = $$("[data-zl] li"); if (!items.length) return; var hold = false, i = 0, timer = 0;
    function on(k) { items.forEach(function (x, j) { x.classList.toggle("on", j === k); }); }
    items.forEach(function (li, k) {
      li.addEventListener("pointerenter", function () { hold = true; on(k); });
      li.addEventListener("pointerleave", function () { hold = false; });
      li.addEventListener("focus", function () { hold = true; on(k); }); li.addEventListener("blur", function () { hold = false; });
      li.addEventListener("click", function () { on(k); });
    });
    if (reduced()) return;
    KIT.onView($(".zones"), function (v) { clearInterval(timer); if (v) timer = setInterval(function () { if (!hold && !d.hidden && !KIT.still) { i = (i + 1) % items.length; on(i); } }, 1500); });
  }

  /* ---------- панорама и годы ---------- */
  function about() {
    if (!G || reduced()) return;
    var pi = $(".pano-in"), gut = parseFloat(getComputedStyle(pi).clipPath.split(" ")[1]) || 24;
    G.fromTo(pi, { clipPath: "inset(40px " + Math.round(innerWidth * .26) + "px round 22px)" }, { clipPath: "inset(0px " + gut + "px round 22px)", ease: "none", scrollTrigger: { trigger: ".pano", start: "top 92%", end: "top 35%", scrub: .5 } });
    G.fromTo(".pano img", { yPercent: -12 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".pano", start: "top bottom", end: "bottom top", scrub: true } });
  }

  function boot() {
    buildHero(); intro(); kinetic(); heroScroll(); addEventListener("resize", function () { clearTimeout(window._rz); window._rz = setTimeout(buildHero, 200); }); cursor(); buttons(); tiles(); nav(); scene(); pick(); r12(); zones(); about();
    mqR.addEventListener && mqR.addEventListener("change", function () { location.reload(); });
  }
  if (window.KIT) boot(); else d.addEventListener("kit:ready", boot);
})();
