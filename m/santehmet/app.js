/* СантехМЕТ — концепция. Сечения профилей рисуются по размерам из названий позиций каталога (ГОСТ-размеры в имени),
   масса — из каталога santehmet.ru (data.js). Ничего не отправляется наружу. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {}, DATA = window.SM_DATA;
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, NS = "http://www.w3.org/2000/svg";
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  if (G) { G.registerPlugin.apply(G, [window.ScrollTrigger, window.DrawSVGPlugin, window.SplitText].filter(Boolean)); }
  try { sessionStorage.setItem("sm-seen", 1); } catch (e) { }

  var num = function (s) { return parseFloat(String(s).replace(",", ".")); };
  var fmt = function (n, dec) { return n.toLocaleString("ru-RU", { maximumFractionDigits: dec == null ? 2 : dec, minimumFractionDigits: 0 }).replace(/ /g, " "); };

  /* ---------- геометрия сечений (мм, центр в 0,0) ---------- */
  var ORDER = ["balka", "shveller", "ugolok", "profil", "vgp", "armatura", "krug", "shestigr"];
  var DN = { 15: 21.3, 20: 26.8, 25: 33.5, 32: 42.3, 40: 48, 50: 60, 65: 75.5, 80: 88.5, 100: 114 }; // ГОСТ 3262-75, наружный диаметр
  function circ(r) { return "M" + (-r) + ",0A" + r + "," + r + " 0 1,0 " + r + ",0A" + r + "," + r + " 0 1,0 " + (-r) + ",0Z"; }
  function rrect(w, h, r) { var x = -w / 2, y = -h / 2; r = Math.min(r, w / 2, h / 2);
    return "M" + (x + r) + "," + y + "H" + (x + w - r) + "A" + r + "," + r + " 0 0 1 " + (x + w) + "," + (y + r) + "V" + (y + h - r) + "A" + r + "," + r + " 0 0 1 " + (x + w - r) + "," + (y + h) + "H" + (x + r) + "A" + r + "," + r + " 0 0 1 " + x + "," + (y + h - r) + "V" + (y + r) + "A" + r + "," + r + " 0 0 1 " + (x + r) + "," + y + "Z"; }
  function ibeam(h, b, s, t) { var r = Math.min(s, t) * 1.2, H = h / 2, B = b / 2, S = s / 2;
    return "M" + -B + "," + -H + "H" + B + "V" + (-H + t) + "H" + (S + r) + "Q" + S + "," + (-H + t) + " " + S + "," + (-H + t + r) + "V" + (H - t - r) + "Q" + S + "," + (H - t) + " " + (S + r) + "," + (H - t) +
      "H" + B + "V" + H + "H" + -B + "V" + (H - t) + "H" + (-S - r) + "Q" + -S + "," + (H - t) + " " + -S + "," + (H - t - r) + "V" + (-H + t + r) + "Q" + -S + "," + (-H + t) + " " + (-S - r) + "," + (-H + t) + "H" + -B + "Z"; }
  function shape(type, label) {
    var m, o = { dims: [] };
    if (type === "balka") {
      m = label.match(/№\s*([\d,]+)\s*(.*)/); var n = num(m[1]), suf = (m[2] || "").trim();
      if (n === 10 && /Б1/.test(suf)) { o.w = 55; o.h = 100; o.d = ibeam(100, 55, 4.1, 5.7);
        o.dims = [{ v: 1, a: -50, b: 50, at: -27.5, off: -16, t: "100" }, { a: -27.5, b: 27.5, at: 50, off: 16, t: "55" }, { lead: 1, x: 2.05, y: 0, dx: 26, dy: -10, t: "4,1" }, { lead: 1, x: 20, y: -47.15, dx: 18, dy: -16, t: "5,7" }];
        o.desc = "высота 100 мм, полка 55 мм, стенка 4,1 мм, толщина полки 5,7 мм"; }
      else { var h = n * 10; o.w = h * .55; o.h = h; o.d = ibeam(h, h * .55, h * .045, h * .065); o.schem = 1;
        if (!suf) { o.dims = [{ v: 1, a: -h / 2, b: h / 2, at: -h * .275, off: -16, t: String(h) }]; o.desc = "высота " + h + " мм по номеру профиля"; } else o.desc = "номер профиля " + n + " " + suf; }
    } else if (type === "shveller") {
      m = label.match(/№\s*([\d,]+)/); var hs = num(m[1]) * 10, bs = hs * .42 + 8, ts = hs * .075, ss = hs * .05;
      o.w = bs; o.h = hs; o.schem = 1; var X = -bs / 2, Y = hs / 2, r = ss;
      o.d = "M" + X + "," + -Y + "H" + -X + "V" + (-Y + ts) + "H" + (X + ss + r) + "Q" + (X + ss) + "," + (-Y + ts) + " " + (X + ss) + "," + (-Y + ts + r) + "V" + (Y - ts - r) + "Q" + (X + ss) + "," + (Y - ts) + " " + (X + ss + r) + "," + (Y - ts) + "H" + -X + "V" + Y + "H" + X + "Z";
      o.dims = [{ v: 1, a: -Y, b: Y, at: X, off: -16, t: fmt(hs, 1) }]; o.desc = "высота " + fmt(hs, 1) + " мм по номеру профиля";
    } else if (type === "ugolok") {
      m = label.match(/([\d,]+)×([\d,]+)/); var a = num(m[1]), t = num(m[2]), A = a / 2, ri = t * .9;
      o.w = a; o.h = a; o.d = "M" + -A + "," + -A + "H" + (-A + t) + "V" + (A - t - ri) + "Q" + (-A + t) + "," + (A - t) + " " + (-A + t + ri) + "," + (A - t) + "H" + A + "V" + A + "H" + -A + "Z";
      o.dims = [{ v: 1, a: -A, b: A, at: -A, off: -16, t: m[1] }, { a: -A, b: A, at: A, off: 16, t: m[1] }, { lead: 1, x: A - a * .25, y: A - t / 2, dx: 20, dy: -22, t: m[2] }];
      o.desc = "полка " + m[1] + " мм, толщина " + m[2] + " мм";
    } else if (type === "profil") {
      m = label.match(/([\d,]+)×([\d,]+)×([\d,]+)/); var w = num(m[1]), hh = num(m[2]), tp = num(m[3]);
      o.w = w; o.h = hh; o.d = rrect(w, hh, tp * 2) + rrect(w - 2 * tp, hh - 2 * tp, tp);
      o.dims = [{ a: -w / 2, b: w / 2, at: hh / 2, off: 16, t: m[1] }, { v: 1, a: -hh / 2, b: hh / 2, at: -w / 2, off: -16, t: m[2] }, { lead: 1, x: w / 2 - tp / 2, y: -hh / 4, dx: 22, dy: -16, t: m[3] }];
      o.desc = m[1] + " на " + m[2] + " мм, стенка " + m[3] + " мм";
    } else if (type === "vgp") {
      m = label.match(/Ду\s*(\d+)×([\d,]+)/); var du = +m[1], tw = num(m[2]), D = DN[du] || du * 1.3, R = D / 2;
      o.w = D; o.h = D; o.d = circ(R) + circ(R - tw);
      o.dims = [{ a: -R, b: R, at: R, off: 16, t: DN[du] ? fmt(D, 1) : "Ду " + du }, { lead: 1, x: R * .707 - tw * .35, y: -R * .707 + tw * .35, dx: 20, dy: -18, t: m[2] }];
      o.desc = "условный проход " + du + " мм" + (DN[du] ? ", наружный диаметр " + fmt(D, 1) + " мм" : "") + ", стенка " + m[2] + " мм";
    } else if (type === "krug" || type === "armatura") {
      m = label.match(/⌀\s*([\d,]+)/); var dd = num(m[1]), rr = dd / 2;
      o.w = dd * (type === "armatura" ? 1.16 : 1); o.h = dd; o.d = circ(rr);
      if (type === "armatura") { var k = rr * .08; o.d += "M" + -rr + "," + (-rr * .3) + "Q" + (-rr - k * 2) + ",0 " + -rr + "," + (rr * .3) + "M" + rr + "," + (-rr * .3) + "Q" + (rr + k * 2) + ",0 " + rr + "," + (rr * .3); }
      o.dims = [{ a: -rr, b: rr, at: rr, off: 16, t: "⌀ " + m[1] }];
      o.desc = (type === "armatura" ? "номинальный диаметр " : "диаметр ") + m[1] + " мм";
    } else if (type === "shestigr") {
      m = label.match(/S\s*(\d+)/); var S = +m[1], Rh = S / Math.sqrt(3), p = [];
      for (var i = 0; i < 6; i++) p.push((Rh * Math.cos(i * Math.PI / 3)).toFixed(3) + "," + (Rh * Math.sin(i * Math.PI / 3)).toFixed(3));
      o.w = Rh * 2; o.h = S; o.d = "M" + p.join("L") + "Z";
      o.dims = [{ v: 1, a: -S / 2, b: S / 2, at: -Rh, off: -16, t: "S " + S }]; o.desc = "размер под ключ " + S + " мм";
    }
    return o;
  }
  function el(tag, attrs, parent) { var e = d.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  /* рисует сечение в svg viewBox 400×400; box — доля поля под профиль */
  function draw(svg, sh, opt) {
    opt = opt || {}; while (svg.lastChild && svg.lastChild.nodeName !== "title") svg.removeChild(svg.lastChild);
    var box = opt.box || 230, k = box / Math.max(sh.w, sh.h), c = 200, P = function (v) { return c + v * k; };
    svg._k = k;
    if (opt.grid) { var g = el("g", { "class": "grid" }, svg); for (var i = 0; i <= 400; i += 25) { el("line", { x1: i, y1: 0, x2: i, y2: 400 }, g); el("line", { x1: 0, y1: i, x2: 400, y2: i }, g); } }
    if (!opt.bare) { el("line", { "class": "ax", x1: 20, y1: c, x2: 380, y2: c }, svg); el("line", { "class": "ax", x1: c, y1: 20, x2: c, y2: 380 }, svg); }
    var path = el("path", { "class": "ol", d: sh.d, transform: "translate(" + c + " " + c + ") scale(" + k + ")" }, svg);
    var dg = el("g", { "class": "dim" }, svg);
    if (!opt.bare) sh.dims.forEach(function (m) {
      var g = el("g", { "class": "dm" }, dg), tx, ty, anc = "middle";
      if (m.lead) { var x = P(m.x), y = P(m.y), x2 = x + m.dx * 2.2, y2 = y + m.dy * 2.2;
        el("circle", { cx: x, cy: y, r: 2, fill: "currentColor", "class": "dot", style: "fill:var(--accent)" }, g);
        el("path", { d: "M" + x + "," + y + "L" + x2 + "," + y2 + "h" + (m.dx > 0 ? 34 : -34) }, g); tx = x2 + (m.dx > 0 ? 4 : -4); ty = y2 - 5; anc = m.dx > 0 ? "start" : "end"; }
      else if (m.v) { var X = P(m.at) + m.off * 2, Y1 = P(m.a), Y2 = P(m.b);
        el("line", { x1: P(m.at), y1: Y1, x2: X - 6, y2: Y1 }, g); el("line", { x1: P(m.at), y1: Y2, x2: X - 6, y2: Y2 }, g);
        el("path", { d: "M" + X + "," + Y1 + "V" + Y2 + "M" + (X - 4) + "," + (Y1 + 4) + "l8,-8M" + (X - 4) + "," + (Y2 + 4) + "l8,-8" }, g);
        tx = X - 8; ty = (Y1 + Y2) / 2 + 4; anc = "end"; }
      else { var Yd = P(m.at) + m.off * 2, X1 = P(m.a), X2 = P(m.b);
        el("line", { x1: X1, y1: P(m.at), x2: X1, y2: Yd + 6 }, g); el("line", { x1: X2, y1: P(m.at), x2: X2, y2: Yd + 6 }, g);
        el("path", { d: "M" + X1 + "," + Yd + "H" + X2 + "M" + (X1 - 4) + "," + (Yd + 4) + "l8,-8M" + (X2 - 4) + "," + (Yd + 4) + "l8,-8" }, g);
        tx = (X1 + X2) / 2; ty = Yd + 18; }
      var t = el("text", { x: tx, y: ty, "text-anchor": anc }, g); t.textContent = m.t;
    });
    return { path: path, dims: dg };
  }
  function animDraw(r, delay) {
    if (!G || REDUCED || KIT.still || !window.DrawSVGPlugin) return;
    G.fromTo(r.path, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, ease: "power2.inOut", delay: delay || 0 });
    G.fromTo(r.path, { fillOpacity: 0 }, { fillOpacity: 1, duration: .6, delay: (delay || 0) + .8 });
    G.fromTo(r.dims.children, { opacity: 0 }, { opacity: 1, duration: .5, stagger: .12, delay: (delay || 0) + .7 });
  }

  /* ---------- hero: кино на фото склада ---------- */
  function hero() {
    root.classList.add("hero-go");
    if (!G || REDUCED) return;
    var tl = G.timeline({ delay: root.classList.contains("seen") ? .05 : .8 }), h1 = $("#heroH");
    if (window.SplitText) { var st = new SplitText([h1.children[0], h1.children[2]], { type: "chars", mask: "chars" }); tl.fromTo(h1.children[1], { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.3, ease: "expo.inOut" }, .7); tl.fromTo(st.chars, { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: { each: .025 } }, .35); }
    else tl.from(h1, { opacity: 0, y: 30, duration: 1 }, .35);
    tl.fromTo(".hero-ph", { clipPath: "inset(18% 22% 18% 22%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0)
      .fromTo(".hero-ph img", { scale: 1.35 }, { scale: 1.08, duration: 2.4, ease: "expo.out" }, 0)
      .from(".kick", { opacity: 0, x: -16, duration: .7 }, .6)
      .from(".lead", { opacity: 0, y: 18, duration: .8 }, 1.3)
      .from(".hero .acts > *", { opacity: 0, y: 20, duration: .7, stagger: .12 }, 1.5)
      .from(".stats > div", { opacity: 0, y: 24, duration: .7, stagger: .1 }, 1.7)
      .from(".scroll-cue", { opacity: 0, duration: .6 }, 2.4);
    if (FINE) { // тихая жизнь: фото дрейфует за мышью
      var im = $(".hero-ph img"), qx = G.quickTo(im, "x", { duration: 1.6 }), qy = G.quickTo(im, "y", { duration: 1.6 });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -24); qy((e.clientY / innerHeight - .5) * -16); });
    }
  }

  /* ---------- каталог + калькулятор ---------- */
  var st = { type: "balka", idx: 0, mode: "m", val: 100 };
  var kinds = $("#kinds"), rowsEl = $("#rows"), secSvg = $("#secSvg"), cap = $("#secCap"), qty = $("#qty");
  ORDER.forEach(function (k) {
    var b = d.createElement("button"); b.type = "button"; b.className = "kind"; b.setAttribute("role", "tab"); b.id = "k-" + k;
    b.setAttribute("aria-controls", "panel"); b.dataset.k = k; b.dataset.cur = "Сечение";
    b.innerHTML = "<span>" + DATA[k].t + "</span><small>" + DATA[k].rows.length + "</small>";
    b.addEventListener("click", function () { select(k, 0, true); });
    kinds.appendChild(b);
  });
  kinds.addEventListener("keydown", function (e) {
    var i = ORDER.indexOf(st.type), n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!n) return;
    e.preventDefault(); var k = ORDER[(i + n + ORDER.length) % ORDER.length]; select(k, 0, true); $("#k-" + k).focus();
  });
  function select(type, idx, anim) {
    var typeChanged = type !== st.type || !rowsEl.children.length; st.type = type; st.idx = idx;
    $$(".kind", kinds).forEach(function (b) { var on = b.dataset.k === type; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    if (typeChanged) {
      rowsEl.innerHTML = ""; DATA[type].rows.forEach(function (r, i) {
        var tr = d.createElement("tr"); tr.innerHTML = "<td><button type='button'>" + r[0] + "</button></td><td>" + fmt(r[1], 1) + " м</td><td>" + fmt(r[2], 2) + "</td><td>" + fmt(r[2] / r[1], 2) + "</td>";
        tr.querySelector("button").addEventListener("click", function () { select(type, i, true); }); rowsEl.appendChild(tr);
      });
    }
    $$("tr", rowsEl).forEach(function (tr, i) { tr.classList.toggle("sel", i === idx); var b = tr.querySelector("button"); b.setAttribute("aria-pressed", i === idx); });
    var row = DATA[type].rows[idx], sh = shape(type, row[0]), selTr = rowsEl.children[idx], box = rowsEl.closest(".sizes");
    if (selTr && box) { var o = selTr.offsetTop - box.clientHeight / 2 + selTr.offsetHeight; if (Math.abs(box.scrollTop - o) > box.clientHeight / 3) box.scrollTop = Math.max(0, o); }
    var r = draw(secSvg, sh, { grid: 1, box: 220 });
    $("#secT").textContent = "Сечение: " + DATA[type].t + " " + row[0] + " — " + sh.desc;
    cap.innerHTML = "<b>" + DATA[type].t + " " + row[0] + "</b><span>L = " + fmt(row[1], 1) + " м · " + fmt(row[2], 2) + " кг/шт · " + fmt(row[2] / row[1], 2) + " кг/м" + (sh.schem ? " · контур схематичный" : "") + "</span>";
    if (anim) animDraw(r);
    calc();
  }
  var UNIT = { m: "Нужно, м", pc: "Нужно, шт", t: "Нужно, т" }, STEP = { m: 1, pc: 1, t: .5 };
  var TRUCKS = [["Бортовой автомобиль 1 т", 1, 3], ["Бортовой автомобиль 1,5 т", 1.5, 3], ["Бортовой автомобиль 5 т", 5, 6], ["Камаз с прицепом 19,5 т", 19.5, 12], ["Камаз с прицепом 20 т", 20, 12]];
  function calc() {
    var row = DATA[st.type].rows[st.idx], len = row[1], kg = row[2], kgm = kg / len, v = Math.max(0, st.val || 0), mass, m, pc;
    if (st.mode === "m") { m = v; mass = v * kgm; pc = Math.ceil(v / len - 1e-9); }
    else if (st.mode === "pc") { pc = Math.round(v); m = pc * len; mass = pc * kg; }
    else { mass = v * 1000; m = mass / kgm; pc = Math.ceil(m / len - 1e-9); }
    var big = mass >= 1000; reel($("#oKg"), big ? fmt(mass / 1000, 2) : fmt(mass, 1)); $("#oKgU").textContent = big ? "т" : "кг";
    $("#oPc").textContent = fmt(pc, 0) + (st.mode === "m" && pc ? " (по " + fmt(len, 1) + " м)" : "");
    $("#oM").textContent = fmt(m, 1);
    var t = mass / 1000, car = TRUCKS.filter(function (c) { return c[1] >= t && c[2] >= len; })[0];
    $("#oCar").textContent = !mass ? "—" : car ? car[0] + ", длина до " + car[2] + " м" : "больше 20 т — несколько рейсов";
    st.res = { kg: mass, pc: pc, m: m };
  }
  function reel(elx, str) {
    elx.setAttribute("aria-label", str);
    if (REDUCED) { elx.textContent = str; return; }
    if (elx.dataset.s && elx.dataset.s.length === str.length && elx.children.length) {
      [].forEach.call(elx.children, function (c, i) { var ch = str[i]; if (c.classList.contains("dg") && /\d/.test(ch)) c.firstChild.style.transform = "translateY(" + -ch + "em)"; else c.textContent = ch; });
    } else {
      elx.innerHTML = ""; str.split("").forEach(function (ch) {
        var s = d.createElement("span"); s.setAttribute("aria-hidden", "true");
        if (/\d/.test(ch)) { s.className = "dg"; var i = d.createElement("i"); for (var n = 0; n < 10; n++) { var sp = d.createElement("span"); sp.textContent = n; i.appendChild(sp); } s.appendChild(i); elx.appendChild(s); requestAnimationFrame(function () { requestAnimationFrame(function () { i.style.transform = "translateY(" + -ch + "em)"; }); }); }
        else { s.textContent = ch; elx.appendChild(s); }
      });
    }
    elx.dataset.s = str;
  }
  function setVal(v) { st.val = Math.max(0, Math.min(100000, Math.round(v * 100) / 100)); qty.value = fmt(st.val, 2).replace(/ /g, ""); calc(); }
  $$(".seg button").forEach(function (b) { b.addEventListener("click", function () {
    $$(".seg button").forEach(function (x) { x.setAttribute("aria-checked", x === b); }); st.mode = b.dataset.mode; $("#qtyL").textContent = UNIT[st.mode];
    setVal({ m: 100, pc: 10, t: 1 }[st.mode]); }); });
  $$(".nf-b").forEach(function (b) { b.addEventListener("click", function (e) { setVal(st.val + (+b.dataset.step) * STEP[st.mode] * (e.shiftKey ? 10 : 1)); }); });
  qty.addEventListener("input", function () { var v = num(qty.value.replace(/\s/g, "")); st.val = isNaN(v) ? 0 : Math.min(100000, Math.max(0, v)); calc(); });
  qty.addEventListener("keydown", function (e) { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); setVal(st.val + (e.key === "ArrowUp" ? 1 : -1) * STEP[st.mode] * (e.shiftKey ? 10 : 1)); } });
  qty.addEventListener("blur", function () { setVal(st.val); });
  (function scrub() { // перетаскивание подписи меняет значение (механика Number Field из 21st.dev)
    var lab = $("#qtyL"), x0 = 0, v0 = 0, on = false;
    lab.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; on = true; x0 = e.clientX; v0 = st.val; lab.setPointerCapture(e.pointerId); e.preventDefault(); });
    lab.addEventListener("pointermove", function (e) { if (on) setVal(v0 + Math.round((e.clientX - x0) / 6) * STEP[st.mode]); });
    lab.addEventListener("pointerup", function () { on = false; });
  })();
  $("#toReq").addEventListener("click", function () {
    var row = DATA[st.type].rows[st.idx], ta = $("#reqT"), r = st.res;
    var line = DATA[st.type].t + " " + row[0] + ", L=" + fmt(row[1], 1) + " м — " + fmt(r.pc, 0) + " шт. (≈ " + (r.kg >= 1000 ? fmt(r.kg / 1000, 2) + " т" : fmt(r.kg, 1) + " кг") + ")";
    ta.value = (ta.value.trim() ? ta.value.trim() + "\n" : "") + line;
    var btn = this; btn.classList.add("ok"); setTimeout(function () { btn.classList.remove("ok"); }, 1200);
    go("#contacts", function () { ta.focus({ preventScroll: true }); });
  });
  function go(sel, cb) { var t = $(sel); if (KIT.lenis) KIT.lenis.scrollTo(t, { offset: -70, onComplete: cb }); else { t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); cb && setTimeout(cb, 600); } }
  select("balka", 0, false);

  /* ---------- сигнатурная сцена: балка поворачивается и разрезается ---------- */
  var cv = $("#beam"), beam = window.Beam && cv ? window.Beam(cv) : null, cutP = 0, caps = $$(".caps li");
  function setCut(p) { cutP = p; var i = p < .4 ? 0 : p < .74 ? 1 : 2; caps.forEach(function (c, j) { c.classList.toggle("on", j === i); }); if (beam) beam.render(p, performance.now()); }
  if (beam) {
    if (REDUCED) setCut(.97);
    else { setCut(0); if (KIT.raf) KIT.raf(cv, function (t) { beam.render(cutP, t); }); }
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function (e) { if (e.matches) setCut(.97); });
  }

  /* ---------- скролл-режиссура (живое переключение по media) ---------- */
  if (G && window.ScrollTrigger) {
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      ScrollTrigger.create({ trigger: "#cut", start: "top top", end: "bottom bottom", scrub: .6, onUpdate: function (s) { setCut(s.progress); } });
      G.to(".hero-ph", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      G.fromTo(".hero-in", { yPercent: 0, opacity: 1 }, { yPercent: -25, opacity: .2, immediateRender: false, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      G.fromTo(".bases-ph img", { yPercent: -10, scale: 1.15 }, { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".bases-ph", scrub: true } });
      $$(".ab-ph img").forEach(function (img) { G.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentNode, scrub: true } }); });
      G.fromTo(".r-fill", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".ruler", start: "top 85%", end: "top 35%", scrub: true } });
      G.fromTo(".ab-y", { xPercent: -8 }, { xPercent: 4, ease: "none", scrollTrigger: { trigger: ".about", scrub: true } });
      // светлые листы наезжают на тёмные секции скруглённым краем
      $$(".cat-s, .dlv, .about").forEach(function (s) { G.fromTo(s, { "--rad": "56px" }, { "--rad": "0px", ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "top 30%", scrub: true } }); });
    });
  }
  /* ---------- счётчики (значения из исходного текста) ---------- */
  $$("[data-cnt]").forEach(function (el) {
    var to = +el.dataset.cnt; if (REDUCED || !G || to > 1000 || !KIT.onView) return;
    var o = { v: 0 }; el.textContent = "0";
    KIT.onView(el, function (v) { if (v && !el.dataset.done) { el.dataset.done = 1; G.to(o, { v: to, duration: 1.6, delay: el.closest(".hero") ? 1.8 : 0, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v); } }); } });
  });
  /* ---------- услуги: фото за курсором ---------- */
  (function () {
    var fl = $(".svc-float"), img = fl && fl.querySelector("img"); if (!fl || !FINE || REDUCED || !G) return;
    var qx = G.quickTo(fl, "x", { duration: .6, ease: "power3" }), qy = G.quickTo(fl, "y", { duration: .6, ease: "power3" });
    $$(".svc-l li").forEach(function (li) { li.addEventListener("pointerenter", function () { if (img.getAttribute("src") !== li.dataset.ph) img.src = li.dataset.ph; fl.classList.add("on"); }); });
    $(".svc-l").addEventListener("pointerleave", function () { fl.classList.remove("on"); });
    $(".svc").addEventListener("pointermove", function (e) { qx(e.clientX); qy(e.clientY); });
  })();
  /* ---------- «Далее: …» ---------- */
  var NEXT = { top: "Разрез балки", cut: "Каталог", catalog: "Услуги", services: "Доставка", delivery: "Базы", bases: "О компании", about: "Контакты", contacts: "" }, nx = $(".nextup"), nxT = $("#nextT");
  var io2 = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { nxT.textContent = NEXT[e.target.id]; nx.classList.toggle("off", !NEXT[e.target.id]); } }); }, { rootMargin: "-50% 0px -50% 0px" });
  Object.keys(NEXT).forEach(function (id) { io2.observe(d.getElementById(id)); });

  /* ---------- кнопки: перекат текста и заливка из точки входа ---------- */
  $$(".roll").forEach(function (r) { var t = r.innerHTML; r.innerHTML = "<i>" + t + "</i><i aria-hidden='true'>" + t + "</i>"; });
  $$(".btn").forEach(function (b) {
    function at(e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); }
    b.addEventListener("pointerenter", at); b.addEventListener("pointerleave", at);
  });

  /* ---------- меню: текущий раздел и бегунок ---------- */
  var links = $$(".nav a[href^='#']"), runner = $(".runner");
  function mark(id) { links.forEach(function (a) { var on = a.getAttribute("href") === "#" + id; a.classList.toggle("cur-on", on); if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    if (on && runner) { runner.style.setProperty("--rx", a.offsetLeft + 12 + "px"); runner.style.setProperty("--rw", a.offsetWidth - 24 + "px"); } });
    if (!links.some(function (a) { return a.getAttribute("href") === "#" + id; }) && runner) runner.style.setProperty("--rw", "0px"); }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) mark(e.target.id); }); }, { rootMargin: "-45% 0px -50% 0px" });
  ["top", "cut", "catalog", "services", "delivery", "bases", "about", "contacts"].forEach(function (id) { io.observe(d.getElementById(id)); });

  /* ---------- прогресс чтения ---------- */
  var pr = $(".progress i"), tick = false;
  addEventListener("scroll", function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; pr.style.setProperty("--p", scrollY / Math.max(1, root.scrollHeight - innerHeight)); }); }, { passive: true });

  /* ---------- курсор-перекрестие; над чертежом — оси с координатами в мм (механика Crosshair Cursor Chart, 21st.dev) ---------- */
  if (FINE && !REDUCED) (function () {
    var cur = $(".cur"), tag = $(".cur-tag"), ax = $(".axis"), axX = $(".ax-x"), axY = $(".ax-y");
    var x = -100, y = -100, cx = x, cy = y, id = 0, fig = null;
    function loop() { cx += (x - cx) * .35; cy += (y - cy) * .35; cur.style.transform = "translate(" + cx + "px," + cy + "px)";
      if (Math.abs(x - cx) + Math.abs(y - cy) > .2) id = requestAnimationFrame(loop); else id = 0; }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; if (!id) id = requestAnimationFrame(loop); at(e.target);
    }, { passive: true });
    function at(t) {
      t = t && t.closest ? t : null; var c = t && t.closest("[data-cur]"), lk = t && t.closest("a,button,[role=tab]");
      var f = t && t.closest("[data-axis]"); fig = f;
      cur.classList.toggle("is-link", !!lk); cur.classList.toggle("has-tag", !!(c && !f)); if (c && !f) tag.textContent = c.dataset.cur;
      cur.classList.toggle("is-axis", !!f); ax.classList.toggle("on", !!f);
      if (f) { var svg = f.querySelector("svg"), r = svg.getBoundingClientRect(), s = r.width / 400, k = (svg._k || 1) * s;
        ax.style.cssText = "--l:" + r.left + "px;--w:" + r.width + "px;--t:" + r.top + "px;--h:" + r.height + "px;--x:" + x + "px;--y:" + y + "px";
        axX.textContent = "x " + fmt((x - r.left - 200 * s) / k, 1); axY.textContent = "y " + fmt(-(y - r.top - 200 * s) / k, 1); }
    }
    d.documentElement.addEventListener("mouseleave", function () { ax.classList.remove("on"); });
    // при прокрутке под неподвижным курсором оказывается другой элемент — пересчитываем
    addEventListener("scroll", function () { if (x >= 0) at(d.elementFromPoint(x, y)); }, { passive: true });
    addEventListener("pointerdown", function () { cur.classList.add("is-down"); }); addEventListener("pointerup", function () { cur.classList.remove("is-down"); });
  })();

  // вход после загрузки шрифта (SplitText режет по строкам), но не позже 600 мс
  var started = false, start = function () { if (!started) { started = true; hero(); } };
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(start); setTimeout(start, 600);
})();
