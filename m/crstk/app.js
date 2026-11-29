/* Центр Сибтранскомплектация — сцены и микровзаимодействия. Vanilla + GSAP из kit/vendor. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqF = matchMedia("(hover:hover) and (pointer:fine)");
  var REDUCED = mqR.matches, FINE = mqF.matches, G = window.gsap;
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  // reduced motion переключается живьём: проще и надёжнее перезагрузить сцены
  mqR.addEventListener && mqR.addEventListener("change", function () { location.reload(); });

  /* ── данные: позиции из каталога crstk.ru и новости об Aeolus ── */
  var CATS = [
    { name: "Легковые", code: "265/40R21 105T", model: "Nokian HKPL 9 SUV · каталог crstk.ru", W: 265, ar: 40, d: 21, L: "925 кг · 190 км/ч",
      tok: [["265", 0], "/", ["40", 1], ["R", 2], ["21", 3], " ", ["105T", 4], " ", ["шип", 5]],
      steps: [
        ["Ширина профиля — 265 мм", "Расстояние между боковинами накачанной шины.", "W"],
        ["Высота профиля — 40 % от ширины", "Около 106 мм. Чем меньше число, тем ниже боковина.", "H"],
        ["R — радиальная конструкция", "Нити корда идут от борта к борту поперёк протектора — на чертеже они подсвечены.", "C"],
        ["Посадочный диаметр — 21 дюйм", "533 мм. Под этот размер подбирается диск.", "d"],
        ["Индексы нагрузки и скорости", "105 — до 925 кг на колесо, T — до 190 км/ч.", "L"],
        ["Шип — зимняя шипованная шина", "Наружный диаметр по маркировке ≈ 745 мм. Пришлите размер — менеджер подберёт варианты и проверит наличие на складах.", "D"]] },
    { name: "Грузовые", code: "215/75R17,5 126/124M", model: "Yokohama 704R · каталог crstk.ru", W: 215, ar: 75, d: 17.5, L: "1700/1600 кг · 130 км/ч",
      tok: [["215", 0], "/", ["75", 1], ["R", 2], ["17,5", 3], " ", ["126/124M", 4], " ", ["704R", 5]],
      steps: [
        ["Ширина профиля — 215 мм", "Расстояние между боковинами накачанной шины.", "W"],
        ["Высота профиля — 75 % от ширины", "Около 161 мм: высокая боковина для грузовой работы.", "H"],
        ["R — радиальная конструкция", "Нити корда идут от борта к борту поперёк протектора.", "C"],
        ["Посадочный диаметр — 17,5 дюйма", "444 мм — типичная посадка лёгких грузовиков и автобусов.", "d"],
        ["Индексы 126/124 и M", "До 1700 кг на одинарном колесе и 1600 кг на сдвоенном; M — до 130 км/ч.", "L"],
        ["Yokohama 704R", "Наружный диаметр по маркировке ≈ 767 мм. Для автопарка подберём комплект на все оси.", "D"]] },
    { name: "Сельхоз", code: "520/85R42 157A8/B", model: "Titan HI-Traction LUG · 20,8R42 · каталог crstk.ru", W: 520, ar: 85, d: 42, L: "4125 кг · 40/50 км/ч",
      tok: [["520", 0], "/", ["85", 1], ["R", 2], ["42", 3], " ", ["157 A8/B", 4], " ", ["б/к", 5]],
      steps: [
        ["Ширина профиля — 520 мм", "Широкий профиль меньше уплотняет почву.", "W"],
        ["Высота профиля — 85 % от ширины", "Около 442 мм.", "H"],
        ["R — радиальная конструкция", "Нити корда идут от борта к борту поперёк протектора.", "C"],
        ["Посадочный диаметр — 42 дюйма", "1067 мм — посадка ведущих колёс тракторов.", "d"],
        ["Индекс 157 и категории A8/B", "До 4125 кг на колесо при скорости до 40 км/ч (A8) или 50 км/ч (B).", "L"],
        ["б/к — бескамерная", "В каталоге в скобках — 20,8R42, тот же размер в дюймах. Наружный диаметр по маркировке ≈ 1951 мм.", "D"]] },
    { name: "Спецтехника", code: "16.00R25 E-4", model: "Aeolus AE401Pro · новость от 18 февраля 2026", W: 406, ar: null, d: 25, L: "E-4",
      tok: [["16.00", 0], ["R", 1], ["25", 2], " ", ["E-4", 3], " ", ["AE401Pro", 4]],
      steps: [
        ["Ширина профиля — 16 дюймов", "Около 406 мм. Дюймовая маркировка — обычное дело для карьерной и индустриальной техники.", "W"],
        ["R — радиальная конструкция", "Нити корда идут от борта к борту поперёк протектора.", "C"],
        ["Посадочный диаметр — 25 дюймов", "635 мм.", "d"],
        ["E-4 — исполнение для карьеров", "Усиленная конструкция и глубокий протектор для каменистых и скальных грунтов — так модель описана в новости компании.", "L"],
        ["Aeolus AE401Pro", "Высоты профиля в маркировке нет, поэтому наружный диаметр менеджер сверит по каталогу производителя.", "D"]] }
  ];
  var cat = 0, step = 0, pickST = null;

  /* ── 21st «Scramble Text»: строка проявляется слева направо из шумовых знаков ── */
  var GLYPHS = "0123456789/RXEКБ-";
  function scramble(node, text) {
    node.setAttribute("aria-label", text);
    var out = node.querySelector(".scr") || (function () { node.textContent = ""; var s = d.createElement("span"); s.className = "scr"; s.setAttribute("aria-hidden", "true"); node.appendChild(s); return s; })();
    if (REDUCED || KITstill()) { out.textContent = text; return; }
    var chars = Array.from(text), f = 0, total = chars.length * 2 + 8;
    clearInterval(node._t);
    node._t = setInterval(function () {
      f++;
      out.textContent = chars.map(function (c, i) { return (c === " " || f > i * 2 + 6) ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]; }).join("");
      if (f >= total) { clearInterval(node._t); out.textContent = text; }
    }, 32);
  }
  function KITstill() { return window.KIT && KIT.still; }

  /* ── 21st «Segmented Control»: радиогруппа, пилюля едет на пружине, тянется пальцем, стрелки ── */
  var segs = [];
  function initSeg(seg, onPick) {
    var btns = $$("button", seg), pill = $(".seg-pill", seg), cur = 0;
    function place() { var b = btns[cur]; seg.style.setProperty("--px", b.offsetLeft + "px"); seg.style.setProperty("--py", b.offsetTop + "px"); seg.style.setProperty("--pw", b.offsetWidth + "px"); }
    function set(i, user) {
      cur = i; btns.forEach(function (b, k) { b.setAttribute("aria-checked", k === i); b.tabIndex = k === i ? 0 : -1; }); place();
      if (user) onPick(i);
    }
    btns.forEach(function (b, i) { b.addEventListener("click", function () { if (!seg._dragged) set(i, true); }); });
    seg.addEventListener("keydown", function (e) {
      var k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return;
      e.preventDefault(); var i = (cur + k + btns.length) % btns.length; set(i, true); btns[i].focus();
    });
    // перетаскивание пилюли (одна строка; в сетке 2×2 на телефоне — только нажатия)
    var sx = 0, dragging = false;
    seg.addEventListener("pointerdown", function (e) {
      if (getComputedStyle(seg).gridAutoFlow.indexOf("row") === 0) return;
      var b = btns[cur], r = b.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right) return;
      dragging = true; seg._dragged = false; sx = e.clientX; seg.classList.add("drag"); seg.setPointerCapture(e.pointerId);
    });
    seg.addEventListener("pointermove", function (e) {
      if (!dragging) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) seg._dragged = true;
      var b = btns[cur], x = Math.max(4, Math.min(seg.clientWidth - b.offsetWidth - 4, b.offsetLeft + dx)); seg.style.setProperty("--px", x + "px");
    });
    function up(e) {
      if (!dragging) return; dragging = false; seg.classList.remove("drag");
      if (seg._dragged) {
        var x = parseFloat(seg.style.getPropertyValue("--px")) + btns[cur].offsetWidth / 2, best = cur, bd = 1e9;
        btns.forEach(function (b, i) { var c = b.offsetLeft + b.offsetWidth / 2, dd = Math.abs(c - x); if (dd < bd) { bd = dd; best = i; } });
        set(best, true); setTimeout(function () { seg._dragged = false; }, 0);
      }
    }
    seg.addEventListener("pointerup", up); seg.addEventListener("pointercancel", up);
    addEventListener("resize", place); if (d.fonts) d.fonts.ready.then(place);
    set(0); return { set: set };
  }
  $$("[data-seg=cat]").forEach(function (s) { segs.push(initSeg(s, function (i) { setCat(i, true); })); });

  /* ── hero: шина, маркировка на боковине ── */
  var tread = $(".tread"), lugs = $(".lugs"), sideTP = $(".side-text textPath"), code = $("[data-scramble]"), codeM = $(".code-m");
  for (var i = 0; i < 60; i++) el("rect", { x: -9, y: -296, width: 18, height: 30, rx: 3, transform: "rotate(" + i * 6 + ") skewX(-14)" }, lugs);
  sideTP.setAttribute("textLength", (2 * Math.PI * 236 - 6).toFixed(0)); sideTP.setAttribute("lengthAdjust", "spacing");
  function setSide(c) { sideTP.textContent = "ЦЕНТР СИБТРАНСКОМПЛЕКТАЦИЯ · " + c.code.toUpperCase() + " · ШИНЫ ИЗ ПЕРВЫХ РУК ·"; }

  /* ── сцена «Маркировка» ── */
  var svg = $(".draw svg"), draw = $(".draw"), markLine = $("[data-mark]"), modelEl = $("[data-model]");
  var exN = $("[data-ex-n]"), exT = $("[data-ex-t]"), exX = $("[data-ex-x]");
  svg.setAttribute("viewBox", "0 0 760 500");
  var CX = 200, CY = 250, RR = 180, XC = 565, YB = 340;
  var sTicks = $(".s-ticks"), sCords = $(".s-cords"), xCords = $(".x-cords");
  for (i = 0; i < 48; i++) { var a = i / 48 * Math.PI * 2; el("line", { x1: CX + Math.cos(a) * RR, y1: CY + Math.sin(a) * RR, x2: CX + Math.cos(a) * (RR - 11), y2: CY + Math.sin(a) * (RR - 11) }, sTicks); }
  var cordLines = []; for (i = 0; i < 36; i++) cordLines.push(el("line", {}, sCords));
  var bolts = []; for (i = 0; i < 0; i++) bolts.push(el("circle", { class: "s-bolt" }, $(".s-bolts")));
  var xc1 = el("path", {}, xCords), xc2 = el("path", {}, xCords);
  var geo = { W: 265, H: 106, d: 533 }, pts = {};
  var dims = {}; $$(".dim").forEach(function (g) { dims[g.dataset.dim] = { g: g, l: $(".dl", g), t: $(".dt", g) }; });
  function f0(n) { return n.toFixed(1); }
  function prof(xc, yb, w, h, inset) {
    var L = xc - w / 2 + inset, R = xc + w / 2 - inset, top = yb - h + inset, b = w * .34;
    return "M" + f0(xc - b) + "," + f0(yb) + " C" + f0(L - 3) + "," + f0(yb - h * .12) + " " + f0(L - 5) + "," + f0(top + h * .38) + " " + f0(L + w * .09) + "," + f0(top) +
      " L" + f0(R - w * .09) + "," + f0(top) + " C" + f0(R + 5) + "," + f0(top + h * .38) + " " + f0(R + 3) + "," + f0(yb - h * .12) + " " + f0(xc + b) + "," + f0(yb);
  }
  function render() {
    var c = CATS[cat], g = geo, k = RR / (g.d / 2 + g.H), r = g.d / 2 * k;
    $(".s-out").setAttribute("cx", CX); $(".s-out").setAttribute("cy", CY); $(".s-out").setAttribute("r", RR);
    $(".s-rim").setAttribute("r", f0(r)); $(".s-rim").setAttribute("cx", CX); $(".s-rim").setAttribute("cy", CY);
    $(".s-hub").setAttribute("cx", CX); $(".s-hub").setAttribute("cy", CY); $(".s-hub").setAttribute("r", f0(Math.min(26, r * .35)));
    $(".s-body").setAttribute("d","M"+(CX-RR)+","+CY+"a"+RR+","+RR+" 0 1,0 "+2*RR+",0a"+RR+","+RR+" 0 1,0 "+(-2*RR)+",0M"+f0(CX-r)+","+CY+"a"+f0(r)+","+f0(r)+" 0 1,0 "+f0(2*r)+",0a"+f0(r)+","+f0(r)+" 0 1,0 "+f0(-2*r)+",0");
    var st=$(".s-tread");st.setAttribute("cx",CX);st.setAttribute("cy",CY);st.setAttribute("r",RR-16);
    bolts.forEach(function(bc,i){var a=i/6*Math.PI*2;bc.setAttribute("cx",f0(CX+Math.cos(a)*r*.62));bc.setAttribute("cy",f0(CY+Math.sin(a)*r*.62));bc.setAttribute("r",f0(Math.max(3,r*.05)));});
    cordLines.forEach(function (ln, i) { var a = i / 36 * Math.PI * 2; ln.setAttribute("x1", f0(CX + Math.cos(a) * (r + 4))); ln.setAttribute("y1", f0(CY + Math.sin(a) * (r + 4))); ln.setAttribute("x2", f0(CX + Math.cos(a) * (RR - 14))); ln.setAttribute("y2", f0(CY + Math.sin(a) * (RR - 14))); });
    var k2 = Math.min(250 / g.W, 210 / g.H), W2 = g.W * k2, H2 = g.H * k2, top = YB - H2, Lx = XC - W2 / 2, Rx = XC + W2 / 2, b = W2 * .34;
    $(".x-prof").setAttribute("d", prof(XC, YB, W2, H2, 0));
    xc1.setAttribute("d", prof(XC, YB, W2, H2, 9)); xc2.setAttribute("d", prof(XC, YB, W2, H2, 17));
    $(".x-rim").setAttribute("d", "M" + f0(XC - b - 18) + "," + f0(YB + 22) + " V" + f0(YB) + " H" + f0(XC - b) + " M" + f0(XC + b) + "," + f0(YB) + " H" + f0(XC + b + 18) + " V" + f0(YB + 22) + " H" + f0(XC - b - 18));
    var y = top - 30, xh = Rx + 34, yD = CY + RR + 30, ar = c.ar;
    function setDim(id, dd, tx, ty, txt, anchor, p) { var o = dims[id]; o.l.setAttribute("d", dd); o.t.setAttribute("x", f0(tx)); o.t.setAttribute("y", f0(ty)); o.t.textContent = txt; o.t.setAttribute("text-anchor", anchor || "middle"); if (id === "H") o.t.setAttribute("transform", "rotate(-90 " + f0(tx) + " " + f0(ty) + ")"); pts[id] = p; }
    setDim("W", "M" + f0(Lx) + "," + f0(y) + " H" + f0(Rx) + " M" + f0(Lx) + "," + f0(y - 7) + " v14 M" + f0(Rx) + "," + f0(y - 7) + " v14", XC, y - 12,
      c.ar ? Math.round(c.W) + " мм" : "16″ ≈ 406 мм", "middle", [{ x: Lx, y: y }, { x: Rx, y: y }]);
    setDim("H", "M" + f0(xh) + "," + f0(top) + " V" + f0(YB) + " M" + f0(xh - 7) + "," + f0(top) + " h14 M" + f0(xh - 7) + "," + f0(YB) + " h14", xh + 20, (top + YB) / 2,
      ar ? ar + " % ≈ " + Math.round(c.W * ar / 100) + " мм" : "не указана", "middle", [{ x: xh, y: YB }, { x: xh, y: top }]);
    setDim("d", "M" + f0(CX - r) + "," + f0(CY) + " H" + f0(CX + r) + " M" + f0(CX - r) + "," + f0(CY - 7) + " v14 M" + f0(CX + r) + "," + f0(CY - 7) + " v14", CX, CY + 44,
      String(c.d).replace(".", ",") + "″ = " + Math.round(c.d * 25.4) + " мм", "middle", [{ x: CX - r, y: CY }, { x: CX + r, y: CY }]);
    setDim("D", "M" + f0(CX - RR) + "," + f0(yD) + " H" + f0(CX + RR) + " M" + f0(CX - RR) + "," + f0(yD - 7) + " v14 M" + f0(CX + RR) + "," + f0(yD - 7) + " v14", CX, yD + 24,
      ar ? "≈ " + Math.round(c.d * 25.4 + 2 * c.W * ar / 100) + " мм" : "по каталогу производителя", "middle", [{ x: CX - RR, y: yD }, { x: CX + RR, y: yD }]);
    setDim("L", "M" + CX + "," + (CY - RR - 52) + " V" + (CY - RR - 6) + " M" + (CX - 8) + "," + (CY - RR - 16) + " L" + CX + "," + (CY - RR - 6) + " L" + (CX + 8) + "," + (CY - RR - 16), CX + 16, CY - RR - 34,
      c.L, "start", [{ x: CX, y: CY - RR - 52 }, { x: CX, y: CY - RR - 6 }]);
    pts.C = [{ x: XC - b, y: YB }, { x: Lx, y: (top + YB) / 2 }, { x: XC, y: top }, { x: Rx, y: (top + YB) / 2 }, { x: XC + b, y: YB }];
    $(".x-cap").setAttribute("y", f0(YB + 50)); $(".x-cap").setAttribute("x", XC); $(".s-cap").setAttribute("y", 22);
  }
  function target(c) { return { W: c.W, H: c.ar ? c.W * c.ar / 100 : c.W * .95, d: c.d * 25.4 }; }

  function buildMark() {
    var c = CATS[cat]; markLine.textContent = "";
    c.tok.forEach(function (t) {
      if (typeof t === "string") { var s = d.createElement("span"); s.className = t === " " ? "sp" : "sep"; s.textContent = t === " " ? "" : t; s.setAttribute("aria-hidden", "true"); markLine.appendChild(s); return; }
      var b = d.createElement("button"); b.type = "button"; b.className = "tk"; b.textContent = t[0]; b.dataset.i = t[1]; b.dataset.cursor = "Что это";
      b.setAttribute("aria-label", t[0] + " — " + c.steps[t[1]][0]);
      b.addEventListener("click", function () { goStep(+b.dataset.i); });
      markLine.appendChild(b);
    });
    modelEl.textContent = c.model;
  }
  var probe = $(".probe");
  function setStep(i) {
    var c = CATS[cat]; i = Math.max(0, Math.min(c.steps.length - 1, i)); var changed = i !== step; step = i;
    var s = c.steps[i];
    $$(".tk", markLine).forEach(function (b) { var on = +b.dataset.i === i; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    Object.keys(dims).forEach(function (k) { dims[k].g.classList.toggle("on", k === s[2]); });
    draw.classList.toggle("cords", s[2] === "C");
    exN.textContent = (i + 1) + " из " + c.steps.length; exT.textContent = s[0]; exX.textContent = s[1];
    var p = pts[s[2]] || pts.W;
    if (G && !REDUCED && window.MotionPathPlugin) {
      G.killTweensOf(probe);
      G.to(probe, { duration: .9, ease: "power2.inOut", motionPath: { path: p.map(function (q) { return { x: q.x, y: q.y }; }), curviness: s[2] === "C" ? 1.2 : 0 } });
      var ln = dims[s[2]] && dims[s[2]].l; if (ln && changed && window.DrawSVGPlugin) G.fromTo(ln, { drawSVG: "0%" }, { drawSVG: "100%", duration: .8, ease: "power2.out" });
      if (s[2] === "C" && window.DrawSVGPlugin) G.fromTo([].concat(cordLines, [xc1, xc2]), { drawSVG: "0%" }, { drawSVG: "100%", duration: .9, stagger: .012, ease: "power1.out" });
    } else { probe.setAttribute("cx", p[p.length - 1].x); probe.setAttribute("cy", p[p.length - 1].y); }
  }
  function goStep(i) {
    if (pickST && pickST.isActive !== undefined && pickST.end > pickST.start && innerWidth > 1100) {
      var n = CATS[cat].steps.length, y = pickST.start + (i + .5) / n * (pickST.end - pickST.start);
      if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: .9 }); else scrollTo({ top: y, behavior: REDUCED ? "auto" : "smooth" });
    }
    setStep(i);
  }
  $("[data-ex-prev]").addEventListener("click", function () { goStep(step - 1); });
  $("[data-ex-next]").addEventListener("click", function () { goStep(step + 1); });
  svg.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") goStep(step + 1); if (e.key === "ArrowLeft") goStep(step - 1); });

  function setCat(i, user) {
    cat = i; var c = CATS[i];
    segs.forEach(function (s) { s.set(i); });
    scramble(code, c.code); codeM.textContent = c.model.split(" · ")[0]; setSide(c);
    buildMark();
    var t = target(c);
    if (G && !REDUCED && user) G.to(geo, { W: t.W, H: t.H, d: t.d, duration: .9, ease: "power3.inOut", onUpdate: render, onComplete: function () { render(); setStep(Math.min(step, c.steps.length - 1)); } });
    else { geo.W = t.W; geo.H = t.H; geo.d = t.d; render(); }
    step = -1; setStep(0);
    if (user && pickST && innerWidth > 1100 && scrollY > pickST.start - 10 && scrollY < pickST.end) setStep(Math.min(c.steps.length - 1, Math.floor(pickST.progress * c.steps.length)));
  }

  /* «Подобрать такую» → в форму */
  $("[data-to-form]").addEventListener("click", function () {
    var c = CATS[cat], f = $(".form");
    f.elements["Маркировка"].value = c.code + " " + c.model.split(" · ")[0];
    f.elements["Техника"].value = c.name;
    f.classList.add("flash"); setTimeout(function () { f.classList.remove("flash"); }, 1600);
  });
  $$("[data-b2b]").forEach(function (a) { a.addEventListener("click", function () { $(".form").elements.b2b.checked = true; }); });

  /* ── кнопки: заливка из точки входа + перекат текста ── */
  $$(".roll").forEach(function (r) { var h = r.innerHTML; r.innerHTML = '<span class="ri">' + h + '<span class="rd" aria-hidden="true">' + h + "</span></span>"; });
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
  });

  /* ── демо-форма: состояние «отправляем», покачивание при ошибке ── */
  d.addEventListener("submit", function (e) {
    var f = e.target; if (!f.matches("[data-demo-form]") || f.dataset.go) return;
    e.preventDefault(); e.stopPropagation();
    var b = $(".btn--send", f); b.classList.add("loading");
    setTimeout(function () { b.classList.remove("loading"); f.dataset.go = 1; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true })); }, REDUCED ? 0 : 700);
  }, true);
  d.addEventListener("invalid", function (e) { var fld = e.target.closest(".field,.agree"); if (fld && G && !REDUCED) G.fromTo(fld, { x: 0 }, { keyframes: { x: [-6, 6, -3, 3, 0] }, duration: .4 }); }, true);

  /* 21st «Copy to clipboard»: значок буфера меняется на галочку, повторный клик во время подтверждения игнорируется */
  var live = $(".copy-live");
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.classList.contains("ok")) return;
      var done = function () { b.classList.add("ok"); if (live) { live.textContent = "Скопировано"; clearTimeout(live._t); live._t = setTimeout(function () { live.textContent = ""; }, 1600); } setTimeout(function () { b.classList.remove("ok"); }, 1600); };
      try { navigator.clipboard.writeText(b.dataset.copy).then(done, done); } catch (e) { done(); }
    });
  });

  /* 21st «Number Ticker»: счёт до значения на пружине (stiffness 100, damping 60), один раз при входе в экран.
     В разметке — настоящее число; без JS и при reduced motion оно и остаётся. */
  var tickers = $$("[data-ticker]");
  if (!REDUCED && tickers.length) {
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e, n) {
        if (!e.isIntersecting) return; tio.unobserve(e.target);
        var node = e.target, to = parseFloat(node.textContent.replace(/\D/g, "")) || 0, x = 0, v = 0, last = 0, fmt = new Intl.NumberFormat("ru-RU");
        node.setAttribute("aria-label", fmt.format(to)); node.textContent = "0";
        setTimeout(function () {
          (function step(t) {
            var dt = last ? Math.min(.032, (t - last) / 1000) : .016; last = t;
            v += (100 * (to - x) - 60 * v) * dt; x += v * dt;
            var fin = Math.abs(to - x) < Math.max(.5, to * .005);
            node.textContent = fmt.format(fin ? to : Math.round(x));
            if (!fin) requestAnimationFrame(step);
          })(performance.now());
        }, n * 90);
      });
    }, { threshold: .6 });
    tickers.forEach(function (t) { tio.observe(t); });
  }

  /* фоновое видео hero: файл подключается атрибутом data-on="1"; пауза вне экрана, на скрытой вкладке, при reduced motion и экономии трафика */
  var vid = $(".hero-vid");
  if (vid) {
    var SAVE = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""));
    vid.autoplay = false; vid.pause();
    if (vid.dataset.on === "1" && !REDUCED && !SAVE) {
      var vOn = false, vBad = false;
      vid.addEventListener("error", function () { vBad = true; vid.pause(); }, true);
      var vUpd = function () { if (vBad) return; if (vOn && !d.hidden && !KITstill()) { if (!vid.getAttribute("src")) vid.src = vid.dataset.src; var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause(); };
      new IntersectionObserver(function (es) { vOn = es[es.length - 1].isIntersecting; vUpd(); }).observe(vid);
      d.addEventListener("visibilitychange", vUpd); d.addEventListener("kit:still", vUpd);
    }
  }

  /* ── 21st «Spotlight Card»: пятно света за указателем с пружинным догоном ── */
  if (FINE && !REDUCED) $$(".spot").forEach(function (c) {
    var tx = 0, ty = 0, x = 0, y = 0, id = 0;
    function loop() { x += (tx - x) * .16; y += (ty - y) * .16; c.style.setProperty("--sx", x.toFixed(1) + "px"); c.style.setProperty("--sy", y.toFixed(1) + "px"); id = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(loop) : 0; }
    c.addEventListener("pointerenter", function (e) { var r = c.getBoundingClientRect(); x = tx = e.clientX - r.left; y = ty = e.clientY - r.top; loop(); });
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (!id) loop(); });
  });

  /* ── прогресс чтения ── */
  var pb = $(".progress"), tick = false;
  function prog() { tick = false; var h = root.scrollHeight - innerHeight; pb.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(prog); } }, { passive: true }); prog();

  /* ── меню: бегунок под текущим разделом ── */
  var nav = $(".nav"), runner = $(".runner"), links = $$(".nav a"), secs = links.map(function (a) { return $(a.hash); });
  function mark(a) {
    links.forEach(function (l) { l.classList.toggle("on", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
    if (a) { nav.style.setProperty("--rx", a.offsetLeft + 8 + "px"); nav.style.setProperty("--rw", a.offsetWidth - 16 + "px"); } else nav.style.setProperty("--rw", "0px");
  }
  var vis = new Map();
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { vis.set(e.target, e.isIntersecting); });
    var cur = null; secs.forEach(function (s, i) { if (s && vis.get(s)) cur = cur || links[i]; }); mark(cur);
  }, { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(function (s) { if (s) io.observe(s); });

  /* ── курсор-колесо: катится по горизонтали, над фото — спицы ── */
  if (FINE && !REDUCED) {
    var cur = $(".cur"), cw = $(".cur-w"), lab = $(".cur-l"), cl = $(".cur-lugs");
    for (i = 0; i < 10; i++) { var aa = i / 10 * Math.PI * 2; el("line", { x1: Math.cos(aa) * 15, y1: Math.sin(aa) * 15, x2: Math.cos(aa) * 19, y2: Math.sin(aa) * 19 }, cl); }
    var mx = -100, my = -100, cx = -100, cy = -100, rot = 0, cid = 0, lastx = -100;
    function cloop() {
      cx += (mx - cx) * .22; cy += (my - cy) * .22; rot += (cx - lastx) / 17 * 57.3; lastx = cx;
      cur.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)"; cw.style.transform = "rotate(" + rot.toFixed(1) + "deg)";
      cid = Math.abs(mx - cx) + Math.abs(my - cy) > .3 ? requestAnimationFrame(cloop) : 0;
    }
    addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; if (!cid) cid = requestAnimationFrame(cloop);
      var t = e.target, a = t.closest && t.closest("a,button,[data-cursor],img,.tire,.draw");
      var field = t.closest && t.closest("input,textarea,select,label.field");
      cur.classList.toggle("off", !!field);
      var isPhoto = a && (a.matches("img,.tire,.draw,[data-cursor=Склад],[data-cursor=Чертёж]") || a.closest("figure"));
      var isLink = a && !isPhoto && a.matches("a,button,[data-cursor]");
      var txt = a ? (a.dataset.cursor || (a.matches("a[href^='tel']") ? "Позвонить" : a.matches("a[target=_blank]") ? "Открыть" : "")) : "";
      cur.classList.toggle("photo", !!isPhoto); cur.classList.toggle("link", !!isLink || (isPhoto && !!txt));
      if (lab.textContent !== txt) lab.textContent = txt;
      lab.style.display = txt ? "" : "none";
    }, { passive: true });
    addEventListener("pointerdown", function () { cur.classList.add("down"); });
    addEventListener("pointerup", function () { cur.classList.remove("down"); });
    d.addEventListener("pointerleave", function () { cur.classList.add("off"); });
    d.addEventListener("pointerenter", function () { cur.classList.remove("off"); });
  }

  /* ── атмосфера: редкий снег над hero (≤ 36 хлопьев, засыпает вне экрана) ── */
  var cv = $(".snow");
  if (cv && !REDUCED && window.KIT) {
    var ctx = cv.getContext("2d"), fl = [], W = 0, H = 0, DPR = Math.min(2, devicePixelRatio || 1) * .6;
    function size() { W = cv.clientWidth; H = cv.clientHeight; if (W < 20 || H < 20) return; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    size(); addEventListener("resize", size);
    for (i = 0; i < 36; i++) fl.push({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 1.8, v: .008 + Math.random() * .018, w: Math.random() * 6.28 });
    KIT.raf(cv, function (t, dt) {
      if (W < 20) { size(); return; }
      ctx.clearRect(0, 0, W, H); ctx.fillStyle = "rgba(199,215,223,.55)";
      fl.forEach(function (p) { p.y += p.v * dt / 1000; p.w += dt / 2400; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
        ctx.beginPath(); ctx.arc(p.x * W + Math.sin(p.w) * 14, p.y * H, p.r, 0, 6.283); ctx.fill(); });
    }, 24);
  }

  /* ── марки производителей: строка от скорости прокрутки ── */
  var mq = $(".mq-track");
  if (mq && !REDUCED && window.KIT) {
    var mx0 = 0, vel = 0, lastY = scrollY, half = 0;
    KIT.raf($(".marquee"), function (t, dt) {
      if (!half) half = mq.scrollWidth / 2; var y = scrollY, v = (y - lastY) / Math.max(dt, 1); lastY = y;
      vel += (v - vel) * .1; mx0 -= (0.04 + Math.abs(vel) * .5) * dt * (vel < 0 ? -1 : 1);
      if (mx0 < -half) mx0 += half; if (mx0 > 0) mx0 -= half;
      mq.style.transform = "translateX(" + mx0.toFixed(1) + "px) skewX(" + Math.max(-8, Math.min(8, -vel * 6)).toFixed(2) + "deg)";
    }, 30);
  }

  /* ── первичная отрисовка сцены (без GSAP тоже работает) ── */
  setCat(0, false);

  /* ── GSAP: вход hero, вращение шины, пин сцены, параллакс ── */
  if (!G) return;
  G.registerPlugin(ScrollTrigger, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin);
  if (REDUCED) return;

  var mm = G.matchMedia();
  // вход hero ≤ 3,5 с: шина вкатывается (поворот = путь / радиус), обод рисуется, заголовок из маски
  var startHero = function () {
    var tire = $(".tire"), rpx = tire.getBoundingClientRect().width / 600 * 292, dist = Math.min(innerWidth * .45, 560);
    var tl = G.timeline({ defaults: { ease: "power3.out" }, delay: root.classList.contains("pre") ? .9 : .1 });
    tl.from(tire, { x: -dist, duration: 1.7 }, 0)
      .from(tread, { rotation: -dist / (2 * Math.PI * rpx) * 360, svgOrigin: "0 0", duration: 1.7 }, 0)
      .from(".ring-draw", { drawSVG: "0%", duration: 1.4, ease: "power2.inOut", stagger: .15 }, .2)
      .from(".lugs rect", { opacity: 0, duration: .5, stagger: { each: .012, from: "end" } }, .3)
      .from(".hub", { opacity: 0, scale: .92, svgOrigin: "0 0", duration: 1.2 }, .5)
      .fromTo(".rim", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.2, ease: "power2.inOut" }, .9);
    var h1 = $(".hero-h");
    if (window.SplitText) { var sp = SplitText.create(h1, { type: "lines", mask: "lines" }); tl.from(sp.lines, { yPercent: 110, duration: 1, ease: "power4.out", stagger: .08 }, .15); }
    tl.fromTo(".hero-where", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .7 }, .1)
      .from(".hero-lead", { y: 18, opacity: 0, duration: .8 }, .6)
      .fromTo(".hero-acts", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .7 }, .9)
      .fromTo(".hero-trust li", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .08 }, 1.15)
      .fromTo(".code-card", { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .6, onStart: function () { scramble(code, CATS[cat].code); } }, 1.5)
      .fromTo(".seg--hero", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .6, onComplete: function () { segs[0] && segs[0].set(cat); } }, 1.7);
    if (tl.duration() > 3.6) console.warn("hero > budget", tl.duration());
    // тихая жизнь: шина катится вместе с прокруткой
    G.to(tread, { rotation: "+=160", svgOrigin: "0 0", ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .8 } });
    G.to(".tire-par", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  };
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(startHero); else startHero();

  // параллакс шины по мыши
  if (FINE) {
    var qx = G.quickTo(".tire", "y", { duration: .8, ease: "power3" }), qr = G.quickTo(".hub image", "x", { duration: 1, ease: "power3" });
    $(".hero").addEventListener("pointermove", function (e) { var nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; qx(ny * 14); qr(-nx * 18); });
  }

  // заголовки секций из маски по строкам (вместо kit-разбивки по словам там, где SplitText есть)
  // kit уже режет [data-split] на слова — это и есть появление; здесь ничего не дублируем.

  mm.add("(min-width:1101px)", function () {
    pickST = ScrollTrigger.create({
      trigger: ".pick", pin: ".pick-pin", start: "top top", end: "+=260%", anticipatePin: 1,
      onUpdate: function (self) { var n = CATS[cat].steps.length, i = Math.min(n - 1, Math.floor(self.progress * n)); if (i !== step) setStep(i); }
    });
    var t2 = G.to(".s-ticks", { rotation: 200, svgOrigin: CX + " " + CY, ease: "none", scrollTrigger: { trigger: ".pick", start: "top top", end: "+=260%", scrub: .6 } });
    return function () { pickST = null; t2.kill(); };
  });
  // чертёж прорисовывается при входе
  G.from([".s-out", ".s-rim", ".x-prof", ".x-rim"], { drawSVG: "0%", duration: 1.4, ease: "power2.inOut", stagger: .15, scrollTrigger: { trigger: ".draw", start: "top 80%", once: true } });
  G.from(".s-ticks line", { opacity: 0, duration: .4, stagger: .015, scrollTrigger: { trigger: ".draw", start: "top 80%", once: true } });

  // путь заявки: пунктир дорисовывается по прокрутке
  G.fromTo(".route-line", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", ease: "none", scrollTrigger: { trigger: ".route", start: "top 85%", end: "bottom 55%", scrub: .5 } });
  G.from(".rt-n", { scale: 0, duration: .6, ease: "back.out(2)", stagger: .15, scrollTrigger: { trigger: ".route", start: "top 80%", once: true } });

  // параллакс фото
  $$("[data-par]").forEach(function (f) { var v = +f.dataset.par; G.fromTo($("img", f), { "--py": -v + "px" }, { "--py": v + "px", ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } }); });
  $$(".club-big img,.club-s img").forEach(function (im) { G.fromTo(im, { scale: 1.12 }, { scale: 1, ease: "none", scrollTrigger: { trigger: im, start: "top bottom", end: "bottom top", scrub: true } }); });

  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
