/* СЦКК — разделы: сцена «от рулона до коробки», подбор тары, водооборот, карта поставок, лента истории, бегущая строка */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var REDUCED = K.REDUCED || matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, at, parent) { var e = d.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  var onScroll = []; var tick = false;
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; onScroll.forEach(function (f) { f(); }); }); } }, { passive: true });
  addEventListener("resize", function () { onScroll.forEach(function (f) { f(); }); });

  /* прогресс чтения */
  var pg = $(".progress");
  onScroll.push(function () { pg.style.setProperty("--pg", scrollY / Math.max(1, root.scrollHeight - innerHeight)); });

  /* бегущая строка: базовый ход + скорость прокрутки */
  var tk = $(".ticker-in");
  if (tk && !REDUCED) {
    tk.innerHTML += tk.innerHTML; var x = 0, lastY = scrollY, v = 0;
    (K.raf || function () {})(tk.parentNode, function (t, dt) {
      var dy = scrollY - lastY; lastY = scrollY; v += (Math.abs(dy) - v) * .1;
      x -= (0.04 + v * .02) * dt; var w = tk.scrollWidth / 2; if (-x > w) x += w;
      tk.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    }, 60);
  }

  /* сигнатурная сцена: развёртка складывается в коробку прокруткой */
  var chain = $("#chain"), st2 = $(".stage2"), hbx = $("#bx");
  if (chain && st2 && hbx) {
    var bx = hbx.cloneNode(true); bx.removeAttribute("id"); st2.appendChild(bx);
    var steps = $$(".step", chain), cur = -1;
    var px = function (n) { return parseFloat(getComputedStyle(st2).getPropertyValue(n)) || 0; };
    var FIN = { p: 90, fb: 90, ftl: -28, fts: -16, rx: -22, ry: -34 };
    function set(f, t) {
      var L = G.L, W = G.W, T = G.T, e = ease(f), fit = G.fit, s = st2.style, pre = (1 - e) * t;
      var put = function (k, val) { s.setProperty(k, val); };
      put("--p", FIN.p * e + "deg"); put("--fb", FIN.fb * clamp(e * 1.6 - .6, 0, 1) + "deg");
      put("--ftl", FIN.ftl * clamp(e * 2 - 1, 0, 1) + "deg"); put("--fts", FIN.fts * clamp(e * 2 - 1, 0, 1) + "deg");
      put("--rx", (FIN.rx * e - 16 * pre) + "deg"); put("--ry", (FIN.ry * e + 8 * pre) + "deg");
      put("--tx", -(L / 2 + W + T / 2) * (1 - e) + "px"); put("--tz", W / 2 * e + "px");
      put("--sh", e); put("--cr", 1 - e); bx.style.scale = fit + (1 - fit) * e;
    }
    var G = {}; function geo() { G.L = px("--L"); G.W = px("--W"); G.T = px("--T"); G.fit = Math.min(1, (st2.clientWidth - 16) / (2 * G.L + 2 * G.W + G.T)); }
    geo(); addEventListener("resize", geo);
    function upd() {
      var r = chain.getBoundingClientRect(), p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
      if (r.bottom < 0 || r.top > innerHeight) return;
      set(clamp((p - .46) / .42, 0, 1), clamp(p / .4, 0, 1));
      chain.style.setProperty("--cp", p);
      var i = Math.min(steps.length - 1, Math.floor(p * steps.length * .999));
      if (i !== cur) { cur = i; steps.forEach(function (s, k) { s.classList.toggle("is-on", k === i); s.setAttribute("aria-hidden", k !== i); }); }
    }
    onScroll.push(upd); upd();
  }

  /* подбор тары: развёртка FEFCO 0201 в масштабе */
  var sz = $("#sizes");
  if (sz) {
    var g = $(".dl-g", sz), form = $(".sz-form", sz), kind = "box", pz = 320;
    var out = function (k) { return $('[data-o="' + k + '"]', sz); };
    var fmt = function (n) { return Math.round(n).toLocaleString("ru-RU"); };
    var dts = $$(".sz-out dt", sz);
    function num(name, lo, hi) { var i = form.elements[name], n = clamp(+i.value || lo, lo, hi); return n; }
    function draw() {
      g.textContent = "";
      if (kind === "pizza") {
        var s = 300, x0 = 250, y0 = 120, k = s / pz;
        el("rect", { class: "face", x: x0, y: y0, width: s, height: s }, g);
        el("rect", { class: "face flap", x: x0, y: y0 - 40 * k * 2.2, width: s, height: 40 * k * 2.2 }, g);
        el("path", { class: "crease", d: "M" + x0 + " " + y0 + "h" + s }, g);
        var t = el("text", { x: x0 + s / 2, y: y0 + s / 2, "text-anchor": "middle" }, g); t.textContent = pz + " × " + pz + " мм";
        var t2 = el("text", { x: x0 + s / 2, y: y0 - 40 * k * 1.1, "text-anchor": "middle" }, g); t2.textContent = "откидная крышка · высота 40 мм";
        dts[0].textContent = "Размер"; dts[1].textContent = "Картон"; dts[2].textContent = "Цвет";
        out("blank").textContent = pz + "×" + pz + "×40"; out("area").textContent = "3 слоя"; out("k").textContent = "бурый / белый";
        out("fit").textContent = "Стандартный размер комбината"; out("fit").classList.remove("bad");
        return;
      }
      var L = num("L", 50, 1200), W = num("W", 50, 1000), H = num("H", 30, 1200), T = 35;
      var BL = 2 * L + 2 * W + T, BW = H + W, sc = Math.min(640 / BL, 400 / BW), ox = (740 - BL * sc) / 2, oy = (520 - BW * sc) / 2 + 10;
      var xs = [0, L, L + W, 2 * L + W, 2 * L + 2 * W], ws = [L, W, L, W], f = W / 2 * sc, h = H * sc;
      xs.slice(0, 4).forEach(function (xv, i) {
        var X = ox + xv * sc, w = ws[i] * sc - 1.5;
        el("rect", { class: "face", x: X, y: oy + f, width: ws[i] * sc, height: h }, g);
        el("rect", { class: "face flap", x: X + .75, y: oy, width: w, height: f }, g);
        el("rect", { class: "face flap", x: X + .75, y: oy + f + h, width: w, height: f }, g);
        if (i) el("path", { class: "crease", d: "M" + X + " " + (oy + f) + "v" + h }, g);
      });
      var tx = ox + xs[4] * sc;
      el("path", { class: "face flap", d: "M" + tx + " " + (oy + f) + "l" + T * sc + " " + (8 * sc + 4) + "v" + (h - 16 * sc - 8) + "l" + -T * sc + " " + (8 * sc + 4) + "z" }, g);
      el("path", { class: "crease", d: "M" + ox + " " + (oy + f) + "H" + tx + "M" + ox + " " + (oy + f + h) + "H" + tx + "M" + tx + " " + (oy + f) + "v" + h }, g);
      var lbl = function (x, y, s, a) { var t = el("text", { x: x, y: y, "text-anchor": a || "middle" }, g); t.textContent = s; };
      lbl(ox + L * sc / 2, oy + f + h / 2, "L " + L); lbl(ox + (L + W / 2) * sc, oy + f + h / 2, "W " + W); lbl(ox + (L + W + L / 2) * sc, oy + f + h / 2, "L " + L);
      el("path", { class: "dim", d: "M" + ox + " " + (oy - 14) + "H" + tx + "M" + ox + " " + (oy - 19) + "v10M" + tx + " " + (oy - 19) + "v10" }, g);
      var dt = el("text", { class: "dim-t", x: (ox + tx) / 2, y: oy - 22, "text-anchor": "middle" }, g); dt.textContent = fmt(BL) + " мм";
      var ry = oy + 2 * f + h;
      el("path", { class: "dim", d: "M" + (tx + T * sc + 14) + " " + oy + "V" + ry + "M" + (tx + T * sc + 9) + " " + oy + "h10M" + (tx + T * sc + 9) + " " + ry + "h10" }, g);
      lbl(tx + T * sc + 22, (oy + ry) / 2, fmt(BW), "start");
      var a = BL * BW / 1e6;
      dts[0].textContent = "Заготовка"; dts[1].textContent = "Площадь"; dts[2].textContent = "На 1000 шт.";
      out("blank").textContent = fmt(BL) + " × " + fmt(BW) + " мм";
      out("area").textContent = a.toFixed(2).replace(".", ",") + " м²";
      out("k").textContent = fmt(a * 1000) + " м²";
      var ok = (BL <= 3000 && BW <= 2050) || (BL <= 2050 && BW <= 3000);
      out("fit").textContent = ok ? "Укладывается в лист гофрокартона до 2050 × 3000 мм" : "Больше листа 2050 × 3000 мм — уточните у отдела сбыта";
      out("fit").classList.toggle("bad", !ok);
    }
    form.addEventListener("input", draw);
    $$("[data-kind]", sz).forEach(function (b) { b.addEventListener("click", function () {
      kind = b.dataset.kind; $$("[data-kind]", sz).forEach(function (o) { o.setAttribute("aria-selected", o === b); });
      $$("[data-kind-panel]", sz).forEach(function (p) { p.hidden = p.dataset.kindPanel !== kind; }); draw();
    }); });
    $$("[data-pz]", sz).forEach(function (b) { b.addEventListener("click", function () { pz = +b.dataset.pz; $$("[data-pz]", sz).forEach(function (o) { o.setAttribute("aria-pressed", o === b); }); draw(); }); });
    $("[data-sz-send]", sz).addEventListener("click", function () {
      var f = $(".or-form"); if (!f) return;
      f.elements["Размеры"].value = kind === "pizza" ? pz + " × " + pz + " × 40 мм" : num("L", 50, 1200) + " × " + num("W", 50, 1000) + " × " + num("H", 30, 1200) + " мм (внутренние)";
      f.elements["Продукция"].value = kind === "pizza" ? "Коробки для пиццы" : "Гофроящики";
    });
    draw();
  }

  /* водооборот: капли идут по кругу (цикл 60 с) */
  var lp = $(".loop");
  if (lp) {
    var dots = $$(".lp-dots circle", lp), run = $(".lp-run", lp);
    (K.raf || function (e, f) { f(0, 0); })(lp, function (t) {
      var a0 = t / 60000 * Math.PI * 2;
      dots.forEach(function (c, i) { var a = a0 + i / dots.length * Math.PI * 2 - Math.PI / 2; c.setAttribute("cx", 220 + Math.cos(a) * 160); c.setAttribute("cy", 220 + Math.sin(a) * 160); });
      run.style.strokeDashoffset = (-t / 600).toFixed(2);
    });
  }

  /* карта поставок: координаты в равнопромежуточной проекции, линии рисуются при появлении */
  var gm = $(".gm");
  if (gm) {
    var P = function (lat, lon) { return [40 + (lon - 35) / 105 * 720, 30 + (60 - lat) / 40 * 460]; };
    for (var lo = 40; lo <= 140; lo += 10) { var a1 = P(60, lo), a2 = P(20, lo); el("path", { class: "grat", d: "M" + a1 + "L" + a2 }, gm); }
    for (var la = 20; la <= 60; la += 10) { var b1 = P(la, 35), b2 = P(la, 140); el("path", { class: "grat", d: "M" + b1 + "L" + b2 }, gm); }
    var rail = [[55.75, 37.62], [56.84, 60.6], [55.03, 82.92], [56.01, 92.87], [52.29, 104.3], [52.05, 106.87], [51.83, 107.6], [52.03, 113.5], [48.48, 135.08], [43.12, 131.9]];
    el("path", { class: "rt-rail", d: "M" + rail.map(function (q) { return P(q[0], q[1]); }).join("L") }, gm);
    var bk = P(53.6, 107.9); el("ellipse", { class: "lake", cx: bk[0], cy: bk[1], rx: 5, ry: 30, transform: "rotate(38 " + bk + ")" }, gm);
    var H0 = P(52.05, 106.87);
    var dest = [["Россия", "Москва", 55.75, 37.62, -1], ["Россия", "Владивосток", 43.12, 131.9, 1], ["Китай", "Пекин", 39.9, 116.4, 1], ["Монголия", "Улан-Батор", 47.92, 106.92, -1], ["Индия", "Нью-Дели", 28.61, 77.21, -1], ["Афганистан", "Кабул", 34.53, 69.17, -1]];
    var paths = dest.map(function (q) {
      var e = P(q[2], q[3]), mx = (H0[0] + e[0]) / 2, my = (H0[1] + e[1]) / 2 - Math.hypot(e[0] - H0[0], e[1] - H0[1]) * .22;
      var p = el("path", { class: "rt", d: "M" + H0 + "Q" + mx + "," + my + " " + e, pathLength: 1 }, gm);
      el("circle", { class: "pt", cx: e[0], cy: e[1], r: 4.5 }, gm);
      var t = el("text", { x: e[0] + 10 * q[4], y: e[1] - 6, "text-anchor": q[4] < 0 ? "end" : "start" }, gm); t.textContent = q[0];
      var t2 = el("text", { class: "lbl-s", x: e[0] + 10 * q[4], y: e[1] + 12, "text-anchor": q[4] < 0 ? "end" : "start" }, gm); t2.textContent = q[1];
      return p;
    });
    var pu = el("circle", { class: "pulse", cx: H0[0], cy: H0[1], r: 10 }, gm);
    el("circle", { class: "home", cx: H0[0], cy: H0[1], r: 6 }, gm);
    var ht = el("text", { class: "home-t", x: H0[0] + 16, y: H0[1] + 30 }, gm); ht.textContent = "Селенгинск";
    var lt = el("text", { class: "lbl-s", x: bk[0] + 10, y: bk[1] - 30 }, gm); lt.textContent = "Байкал";
    var rt = el("text", { class: "lbl-s", x: P(56.4, 74)[0], y: P(56.4, 74)[1] - 26 }, gm); rt.textContent = "Транссиб";
    if (!REDUCED && window.gsap) {
      paths.forEach(function (p) { p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1; });
      if (K.onView) K.onView(gm.ownerSVGElement, function (v) { if (v) gsap.to(paths, { strokeDashoffset: 0, duration: 1.8, stagger: .15, ease: "power2.inOut" }); }, { threshold: .3 });
      gsap.to(pu, { attr: { r: 26 }, opacity: 0, duration: 2.4, repeat: -1, ease: "power1.out" });
    }
  }

  /* лента истории: перетаскивание мышью и стрелки */
  var film = $(".film");
  if (film) {
    var down = false, sx = 0, sl = 0;
    film.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; sx = e.clientX; sl = film.scrollLeft; film.classList.add("drag"); });
    addEventListener("pointermove", function (e) { if (down) film.scrollLeft = sl - (e.clientX - sx); });
    addEventListener("pointerup", function () { down = false; film.classList.remove("drag"); });
    film.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); film.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 320, behavior: REDUCED ? "auto" : "smooth" }); } });
  }
})();
