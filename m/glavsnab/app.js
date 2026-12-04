/* Читаглавснаб: поиск «Что ищете?», стеллаж CSS 3D, бирки каталога, окно раздела, схема Читы, курсор‑сканер, сцены GSAP */
(function () {
  "use strict";
  var d = document, root = d.documentElement, GS = window.GS;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var SEC = {}; GS.sections.forEach(function (s) { SEC[s.id] = s; });
  var norm = function (t) { return String(t).toLowerCase().replace(/ё/g, "е").replace(/[‑–—-]/g, " "); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function el(tag, cls, html) { var e = d.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------- стеллаж ---------- */
  var rack = $("#rack"), BW = 170, BH = 124, BD = 150, L = BH + 6, bins = [];
  function box(cls, w, h, dp, x, y, z, faces) {
    var b = el("div", "bx " + cls);
    b.style.cssText = "--w:" + w + "px;--h:" + h + "px;--d:" + dp + "px;left:" + x + "px;top:" + y + "px;transform:translateZ(" + z + "px)";
    ["t", "l", "s", "f"].forEach(function (f) { b.appendChild(el("i", f)); });
    rack.appendChild(b); return b;
  }
  if (rack) {
    var H = 3 * L;
    [[-8, BD / 2 - 4], [-8, -BD / 2 + 4], [5 * BW, BD / 2 - 4], [5 * BW, -BD / 2 + 4], [2.5 * BW - 4, -BD / 2 + 4]].forEach(function (p) { box("post", 8, H + 8, 8, p[0], -8, p[1]); });
    for (var r = 0; r < 3; r++) box("plank", 5 * BW + 8, 10, BD, -4, r * L + BH - 4, 0);
    var slots = GS.sections.map(function (s) { return { s: s, r: s.r, c: s.c }; });
    GS.prices.forEach(function (p, i) { slots.push({ p: p, r: 0, c: 3 + i }); });
    var bh = BH - 62;
    slots.forEach(function (sl, i) {
      var b = box("bin" + (sl.p ? " price" : ""), BW - 26, bh, BD - 30, sl.c * BW + 13, sl.r * L + BH - 4 - bh, 0, "btn");
      b.setAttribute("role", "button"); b.tabIndex = 0; b.style.transform = ""; b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); b.click(); } }); b.dataset.i = i;
      var f = b.querySelector(".f"), name = sl.s ? sl.s.name : sl.p.name;
      f.innerHTML = '<span class="lab"><b>' + (sl.s ? sl.s.code : sl.p.code) + "</b><span>" + esc(name) + '</span><i class="bar"></i></span>';
      if (sl.s && sl.s.img) { var pr = el("span", "pr"); pr.innerHTML = '<img src="img/p/' + sl.s.img + '.webp" alt="" loading="lazy" decoding="async">'; b.appendChild(pr); }
      b.setAttribute("aria-label", sl.s ? sl.s.code + " " + name + ": открыть раздел" : name + ": открыть на Google Диске");
      b.dataset.cur = sl.s ? "Открыть ящик" : "Открыть прайс";
      if (sl.s) b.dataset.id = sl.s.id;
      b.addEventListener("click", function () { if (sl.s) openSheet(sl.s.id); else window.open(sl.p.href, "_blank", "noopener"); });
      b.addEventListener("pointerenter", function () { if (FINE) mark([sl.s ? sl.s.id : null], b); });
      b.addEventListener("pointerleave", function () { if (FINE && !qi.value.trim()) mark([]); });
      b.addEventListener("focus", function () { mark([sl.s ? sl.s.id : null], b); });
      b.addEventListener("blur", function () { if (!qi.value.trim()) mark([]); });
      bins.push(b);
    });
  }
  function mark(ids, only) {
    var any = false;
    bins.forEach(function (b) { var on = only ? b === only : ids.indexOf(b.dataset.id) > -1; b.classList.toggle("on", on); if (on) any = true; });
    rack && rack.classList.toggle("dim", any);
  }
  /* масштаб стеллажа под экран */
  var stage = $("#stage");
  function fit() { if (!stage) return; var w = stage.clientWidth, h = stage.clientHeight; stage.style.setProperty("--sc", Math.min(1, (w - 16) / 980, h / 560).toFixed(3)); }
  fit(); addEventListener("resize", fit);

  /* ---------- поиск ---------- */
  var q = $("#q"), qi = $("#qi"), res = $("#qres"), hint = $("#qhint"), idx = [];
  GS.sections.forEach(function (s) {
    idx.push({ s: s, t: s.name, n: norm(s.name), sec: true });
    s.items.forEach(function (it) { idx.push({ s: s, t: it, n: norm(it) }); });
  });
  function stem(w) { return w.length > 5 ? w.slice(0, w.length - 2) : w.length > 3 ? w.slice(0, w.length - 1) : w; }
  function find(text) {
    var words = norm(text).split(/[^a-zа-я0-9]+/).filter(function (w) { return w.length > 1; }).map(stem);
    if (!words.length) return [];
    var out = [];
    idx.forEach(function (e) {
      var sc = 0; words.forEach(function (w) { var k = e.n.indexOf(w); if (k > -1) sc += (k === 0 || e.n[k - 1] === " " ? 3 : 1); else sc -= 3; });
      if (sc > 0) out.push({ e: e, sc: sc + (e.sec ? 1 : 0) });
    });
    Object.keys(GS.alias).forEach(function (a) {
      if (words.some(function (w) { return norm(a).indexOf(w) === 0 || w.indexOf(stem(norm(a))) === 0; })) {
        var s = SEC[GS.alias[a]]; if (!out.some(function (o) { return o.e.s === s; })) out.push({ e: { s: s, t: s.name, sec: true, via: a }, sc: 2 });
      }
    });
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out.slice(0, 6).map(function (o) { return o.e; });
  }
  function hl(t, text) {
    var ws = norm(text).split(/[^a-zа-я0-9]+/).filter(function (w) { return w.length > 1; }).map(stem), n = norm(t), k = -1, len = 0;
    ws.some(function (w) { k = n.indexOf(w); len = w.length; return k > -1; });
    return k < 0 ? esc(t) : esc(t.slice(0, k)) + "<mark>" + esc(t.slice(k, k + len)) + "</mark>" + esc(t.slice(k + len));
  }
  var found = [], sel = -1;
  function render() {
    var v = qi.value; q.classList.toggle("typed", !!v);
    found = v.trim() ? find(v) : []; sel = found.length ? 0 : -1;
    res.innerHTML = "";
    found.forEach(function (e, i) {
      var p = GS.phones[e.s.ph], o = el("div", "", '<span class="r-code">' + e.s.code + '</span><span class="r-n">' + hl(e.t, v) + '</span><span class="r-s">' + (e.sec ? "раздел каталога" + (e.via ? " · по слову «" + esc(e.via) + "»" : "") : esc(e.s.name)) + '</span><span class="r-t">' + p.t + "</span>");
      o.id = "qr" + i; o.setAttribute("role", "option"); o.setAttribute("aria-selected", i === sel); o.dataset.cur = "Открыть";
      o.addEventListener("click", function () { openSheet(e.s.id, e.sec ? null : e.t); });
      res.appendChild(o);
    });
    var on = found.length > 0; res.classList.toggle("on", on); qi.setAttribute("aria-expanded", on);
    qi.setAttribute("aria-activedescendant", on ? "qr0" : "");
    hint.textContent = v.trim() && !on ? "В каталоге сайта такого нет — спросите в отделе продаж: +7 (3022) 38‑27‑57" : on ? "Найдено: " + found.length + ". Enter — открыть раздел" : "";
    mark(found.map(function (e) { return e.s.id; }));
  }
  function move(k) { if (!found.length) return; sel = (sel + k + found.length) % found.length; $$("[role=option]", res).forEach(function (o, i) { o.setAttribute("aria-selected", i === sel); }); qi.setAttribute("aria-activedescendant", "qr" + sel); }
  if (qi) {
    qi.addEventListener("input", render);
    qi.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); } else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Escape") { qi.value = ""; render(); }
    });
    q.addEventListener("submit", function (e) {
      e.preventDefault(); if (!found.length) { render(); return; }
      var hit = found[Math.max(0, sel)]; vanish(function () { openSheet(hit.s.id, hit.sec ? null : hit.t); });
    });
    $$(".chips [data-q]").forEach(function (b) { b.addEventListener("click", function () { qi.value = b.dataset.q; render(); qi.focus(); }); });
    d.addEventListener("click", function (e) { if (!e.target.closest("#q")) { res.classList.remove("on"); qi.setAttribute("aria-expanded", false); } });
    qi.addEventListener("focus", function () { if (found.length) res.classList.add("on"); });
  }
  /* бегущие подсказки в строке поиска (механика «Placeholders and Vanish Input», 21st.dev) */
  var phs = ["арматура", "профнастил", "мотопомпа", "кабель", "спецодежда", "автошины", "огнетушитель", "гипсокартон"], phI = 0, phE = $("#qph");
  if (phE && !REDUCED) setInterval(function () {
    if (q.classList.contains("typed") || d.hidden || (window.KIT && KIT.still)) return;
    phE.className = "out"; setTimeout(function () { phI = (phI + 1) % phs.length; phE.textContent = phs[phI]; phE.className = "in"; }, 340);
  }, 2600);
  /* «распыление» текста при отправке: буквы рассыпаются частицами */
  function vanish(done) {
    var cv = $(".q-dust"); if (REDUCED || !cv) { qi.value = ""; render(); return done(); }
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), c = cv.getContext("2d");
    cv.width = r.width * dpr; cv.height = r.height * dpr; c.scale(dpr, dpr);
    var cs = getComputedStyle(qi); c.font = cs.fontSize + " " + cs.fontFamily; c.fillStyle = "#fff"; c.textBaseline = "middle";
    c.fillText(qi.value, parseFloat(cs.paddingLeft), r.height / 2);
    var img = c.getImageData(0, 0, cv.width, cv.height).data, pts = [], st = Math.round(4 * dpr);
    for (var y = 0; y < cv.height; y += st) for (var x = 0; x < cv.width; x += st) if (img[(y * cv.width + x) * 4 + 3] > 128) pts.push({ x: x / dpr, y: y / dpr, vx: 1 + Math.random() * 4, vy: (Math.random() - .5) * 3 });
    qi.value = ""; q.classList.add("typed"); res.classList.remove("on");
    var t0 = performance.now();
    (function f(t) {
      var p = (t - t0) / 650; c.clearRect(0, 0, r.width, r.height);
      pts.forEach(function (o, i) { var k = Math.max(0, p - (o.x / r.width) * .5) * 2; if (k <= 0) { c.fillStyle = "#fff"; c.fillRect(o.x, o.y, 3, 3); return; } c.fillStyle = "rgba(255," + (90 + (i % 120)) + ",140," + Math.max(0, 1 - k) + ")"; c.fillRect(o.x + o.vx * k * 40, o.y + o.vy * k * 30, 2.5, 2.5); });
      if (p < 1.6) requestAnimationFrame(f); else { c.clearRect(0, 0, r.width, r.height); render(); done(); }
    })(t0);
  }

  /* ---------- окно раздела ---------- */
  var sheet = $("#sheet"), cur = null;
  function openSheet(id, hit) {
    var s = SEC[id], p = GS.phones[s.ph]; cur = { s: s, hit: hit };
    $("#shC").textContent = s.code; $("#shH").textContent = s.name;
    $("#shL").innerHTML = s.items.map(function (i) { return '<li' + (i === hit ? ' class="hit"' : "") + ">" + esc(i) + "</li>"; }).join("");
    $("#shW").textContent = p.who; var t = $("#shT"); t.textContent = p.t; t.href = "tel:" + p.h;
    $("#shU").href = "https://glavsnab-chita.ru/" + s.url;
    if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
  }
  if (sheet) {
    sheet.addEventListener("click", function (e) { if (e.target === sheet || e.target.closest("[data-close]")) sheet.close(); });
    $("#shR").addEventListener("click", function (e) {
      e.preventDefault(); sheet.close(); var ta = $("#reqT");
      ta.value = (cur.hit ? cur.hit + " (" + cur.s.name + ")" : cur.s.name) + ": ";
      goTo($("#contacts"), function () { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); });
    });
  }
  function goTo(t, cb) { var once = function () { if (cb) { var c = cb; cb = null; c(); } }; if (window.KIT && KIT.lenis) { KIT.lenis.scrollTo(t, { offset: -70, onComplete: once }); setTimeout(once, 1400); } else { t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); setTimeout(cb, REDUCED ? 0 : 700); } }

  /* ---------- бирки каталога ---------- */
  var lbl = $("#labels");
  if (lbl) GS.sections.forEach(function (s, i) {
    var p = GS.phones[s.ph], li = el("li", "lb" + (s.img ? " has-img" : "")); li.setAttribute("data-reveal", "");
    li.innerHTML = '<button type="button" data-cur="Открыть"><span class="lb-top"><span class="lb-c">' + s.code + '</span><i class="lb-bar" aria-hidden="true"></i></span><h3>' + esc(s.name) + "</h3><ul>" +
      s.items.slice(0, 4).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + (s.items.length > 4 ? '<li>и ещё ' + (s.items.length - 4) + "</li>" : "") +
      '</ul><span class="lb-f"><b>' + (s.ph === "metal" ? "«Металлоптторг»" : "«Промоптторг»") + "</b><span>" + p.t + "</span></span>" + (s.img ? '<img src="img/p/' + s.img + '.webp" alt="" loading="lazy">' : "") + "</button>";
    var b = li.firstChild; b.addEventListener("click", function () { openSheet(s.id); });
    b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); });
    lbl.appendChild(li);
  });
  /* бирки созданы после kit.js — появление включаем сами */
  if (lbl) { var lio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.style.transitionDelay = (e.target.dataset.k % 4) * 70 + "ms"; e.target.classList.add("in"); lio.unobserve(e.target); } }); }, { threshold: .1 });
    $$(".lb", lbl).forEach(function (li, k) { li.dataset.k = k; if (REDUCED) li.classList.add("in"); else lio.observe(li); }); }

  /* ---------- схема Читы ---------- */
  var g = $("#mapG"), pl = $("#pl");
  if (g && pl) {
    var P = GS.places, lat0 = 52.03, kx = Math.cos(lat0 * Math.PI / 180);
    var xs = P.map(function (p) { return p.ll[1] * kx; }), ys = P.map(function (p) { return p.ll[0]; });
    var minx = Math.min.apply(0, xs), maxx = Math.max.apply(0, xs), miny = Math.min.apply(0, ys), maxy = Math.max.apply(0, ys);
    var W = 800, Hh = 520, pad = 110, s = Math.min((W - 2 * pad) / (maxx - minx), (Hh - 2 * pad) / (maxy - miny));
    var ox = (W - (maxx - minx) * s) / 2, oy = (Hh - (maxy - miny) * s) / 2;
    var pj = function (ll) { return [ox + (ll[1] * kx - minx) * s, oy + (maxy - ll[0]) * s]; };
    var ns = "http://www.w3.org/2000/svg", sv = function (t, a, txt) { var e = d.createElementNS(ns, t); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; return e; };
    var grid = sv("g", { class: "mp-grid" }); for (var gx = 0; gx <= W; gx += 40) grid.appendChild(sv("line", { x1: gx, y1: 0, x2: gx, y2: Hh })); for (var gy = 0; gy <= Hh; gy += 40) grid.appendChild(sv("line", { x1: 0, y1: gy, x2: W, y2: gy })); g.appendChild(grid);
    var pts = P.map(function (p) { return pj(p.ll); });
    var net = sv("path", { class: "mp-net", d: "M" + pts[1].join(",") + " L" + pts[0].join(",") + " L" + pts[2].join(",") }); g.appendChild(net);
    /* масштабная линейка: 2 км по широте 52° (1° долготы ≈ 68,6 км) */
    var km = s / 111.32 * 2, sc = sv("g", { class: "mp-scale" }); sc.appendChild(sv("path", { d: "M24 " + (Hh - 40) + "v8h" + km.toFixed(1) + "v-8" })); sc.appendChild(sv("text", { x: 24, y: Hh - 46 }, "2 км")); g.appendChild(sc);
    var nn = sv("g", { class: "mp-n" }); nn.appendChild(sv("path", { d: "M" + (W - 40) + " 52l10 -26l10 26l-10 -7z", fill: "#CFC6D2" })); nn.appendChild(sv("text", { x: W - 36, y: 72 }, "С")); g.appendChild(nn);
    /* кольца 2, 4, 6 км от базы на Авиационной — для ориентира по расстояниям */
    var rg = sv("g", { class: "mp-rings" }); [2, 4, 6].forEach(function (k) { rg.appendChild(sv("circle", { cx: pts[0][0], cy: pts[0][1], r: (s / 111.32 * k).toFixed(1) })); }); g.insertBefore(rg, net);
    var gps = [], lis = [];
    function pick(i, focusList) {
      gps.forEach(function (e, k) { e.classList.toggle("on", k === i); });
      lis.forEach(function (e, k) { e.classList.toggle("on", k === i); e.firstChild.setAttribute("aria-expanded", k === i); });
      if (focusList && lis[i]) lis[i].firstChild.focus({ preventScroll: true });
    }
    P.forEach(function (p, i) {
      var xy = pts[i], gp = sv("g", { class: "mp-pt", tabindex: 0, role: "button", "aria-label": p.addr + ": " + p.units.map(function (u) { return u.n; }).join(", "), "data-cur": "Адрес" });
      var lp = { av: [-20, -10, "end"], bg: [10, 34, "end"], kd: [20, -6, "start"] }[p.id], left = lp[2] === "end";
      gp.appendChild(sv("circle", { class: "hit", cx: xy[0], cy: xy[1], r: 24, fill: "transparent" })); gp.appendChild(sv("circle", { class: "halo", cx: xy[0], cy: xy[1], r: 18 })); gp.appendChild(sv("circle", { class: "dot", cx: xy[0], cy: xy[1], r: 9 }));
      gp.appendChild(sv("text", { x: xy[0] + lp[0], y: xy[1] + lp[1], "text-anchor": left ? "end" : "start" }, p.addr));
      gp.appendChild(sv("text", { class: "k", x: xy[0] + lp[0], y: xy[1] + lp[1] + 20, "text-anchor": left ? "end" : "start" }, p.units.map(function (u) { return u.n.replace("Магазин ", ""); }).join(" · ")));
      gp.addEventListener("click", function () { pick(i, true); }); gp.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i, true); } });
      g.appendChild(gp); gps.push(gp);
      var li = el("li"), lid = "pl-" + p.id;
      li.innerHTML = '<button type="button" class="pl-h" aria-expanded="false" aria-controls="' + lid + '"><i aria-hidden="true"></i><b>' + esc(p.addr) + "</b><span>" + p.units.map(function (u) { return esc(u.n); }).join(" · ") + "</span></button>" +
        '<div class="pl-d" id="' + lid + '">' + p.units.map(function (u) {
          return '<div class="pl-u"><b>' + esc(u.n) + " <small>· " + u.k + "</small></b><em>" + esc(u.mode) + "</em>" + u.tel.map(function (t) { return '<span class="pl-t"><a href="tel:' + t[1] + '" data-cur="Позвонить">' + t[0] + "</a>" + (t[2] ? "<small>" + esc(t[2]) + "</small>" : "") + "</span>"; }).join("") + "</div>";
        }).join("") + '<p class="pl-s">Проезд: ' + esc(p.stop) + '</p><div class="pl-a"><button type="button" class="btn btn--ghost" data-show data-cur="Карта"><span class="roll">Показать на&nbsp;карте</span></button><a class="link" href="https://yandex.ru/maps/?rtext=~' + p.ll[0] + "," + p.ll[1] + '" target="_blank" rel="noopener" data-cur="Маршрут">Построить маршрут</a></div></div>';
      li.firstChild.addEventListener("click", function () { pick(li.classList.contains("on") ? -1 : i); });
      $("[data-show]", li).addEventListener("click", function () {
        var box = $("#mapLive"); box.hidden = false;
        box.innerHTML = '<iframe title="Яндекс Карта: ' + esc(p.addr) + '" src="https://yandex.ru/map-widget/v1/?ll=' + p.ll[1] + "," + p.ll[0] + "&z=15&pt=" + p.ll[1] + "," + p.ll[0] + ',pm2rdm" loading="lazy"></iframe><button type="button">К схеме</button>';
        $("button", box).addEventListener("click", function () { box.hidden = true; box.innerHTML = ""; });
      });
      pl.appendChild(li); lis.push(li);
    });
    pick(0);
    /* зона касания точки не меньше 48 px при любой ширине схемы */
    var svgEl = g.ownerSVGElement; function hitR() { var k = 800 / Math.max(1, svgEl.clientWidth); $$(".mp-pt .hit", g).forEach(function (c) { c.setAttribute("r", Math.max(24, 24 * k).toFixed(1)); }); } hitR(); addEventListener("resize", hitR);
  }

  /* ---------- вакансия → тема формы; «Найти товар» в нижней панели ---------- */
  $$("[data-job]").forEach(function (a) { a.addEventListener("click", function () { $("#reqS").value = "Анкета на вакансию"; }); });
  $$("[data-focusq],[data-find]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); goTo($("#find"), function () { qi.focus(); }); }); });

  /* ---------- кнопки: заливка из точки входа ---------- */
  $$(".btn").forEach(function (b) { b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", e.clientX - r.left + "px"); b.style.setProperty("--my", e.clientY - r.top + "px"); }); });

  /* ---------- курсор‑сканер ---------- */
  var scan = $(".scan");
  if (FINE && !REDUCED && scan) {
    root.classList.add("has-scan");
    var tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, id = 0, tag = $(".sc-t", scan);
    function loop() { x += (tx - x) * .28; y += (ty - y) * .28; scan.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; if (!scan.classList.contains("live")) { x = tx; y = ty; scan.classList.add("live"); } if (!id) id = requestAnimationFrame(loop);
      var t = e.target.closest && e.target.closest("[data-cur],a,button,[role=option]");
      scan.classList.toggle("on", !!t); scan.classList.toggle("bin", !!(t && t.classList.contains("bin")));
      if (t) tag.textContent = t.dataset.cur || (t.tagName === "A" && /^tel:/.test(t.getAttribute("href") || "") ? "Позвонить" : "Открыть");
      scan.classList.toggle("dark", !(e.target.closest && (e.target.closest('[data-theme="night"]') || e.target.closest(".hdr.on-dark"))) && !e.target.closest(".map"));
    }, { passive: true });
    d.documentElement.addEventListener("pointerleave", function () { scan.classList.remove("live"); });
  }

  /* ---------- меню: подсветка раздела и бегунок ---------- */
  var links = $$('.nav a[href^="#"]'), runner = $(".nav .runner");
  function run(a) { if (!runner || !a || innerWidth <= 1100) { if (runner) runner.style.opacity = 0; return; } runner.style.opacity = 1; runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)"; }
  var secs = links.map(function (a) { return $(a.hash); });
  var io = new IntersectionObserver(function () {
    var best = -1; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) best = i; });
    links.forEach(function (a, i) { a.classList.toggle("cur", i === best); if (i === best) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    run(links[best]);
  }, { threshold: [0, .25, .5, .75, 1] });
  secs.forEach(function (s) { s && io.observe(s); });
  links.forEach(function (a) { a.addEventListener("pointerenter", function () { run(a); }); });

  /* ---------- прогресс ---------- */
  var pb = $(".progress i"), tick = false;
  addEventListener("scroll", function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; pb.style.transform = "scaleX(" + (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4) + ")"; }); }, { passive: true });

  /* ---------- видео первого экрана ---------- */
  var v = $("#heroV");
  if (v && !REDUCED) {
    v.preload = "auto"; var vp = function (on) { if (on && !d.hidden && !(window.KIT && KIT.still)) { var p = v.play(); p && p.catch(function () {}); } else v.pause(); };
    new IntersectionObserver(function (e) { vp(e[0].isIntersecting); }).observe(v);
    d.addEventListener("visibilitychange", function () { vp(!d.hidden && v.getBoundingClientRect().bottom > 0); });
    d.addEventListener("kit:still", function () { vp(!KIT.still); });
  }

  /* ---------- видео в круге первого экрана: играет только на экране ---------- */
  var sv2 = $("#skyV");
  if (sv2 && !REDUCED) { sv2.preload = "auto"; new IntersectionObserver(function (e) { if (e[0].isIntersecting && !d.hidden) { var p = sv2.play(); p && p.catch(function () {}); } else sv2.pause(); }).observe(sv2); }

  /* ---------- пыль в луче света ---------- */
  function dust() {
    var cv = $("#dust"); if (!cv || REDUCED || !window.KIT) return;
    var c = cv.getContext("2d"), w, h, ps = [];
    var busy = 0, bt = 0; addEventListener("scroll", function () { busy = 1; clearTimeout(bt); bt = setTimeout(function () { busy = 0; }, 200); }, { passive: true });
    /* пыль — в половинном разрешении (мягкие пятна) и замирает на время прокрутки, чтобы не мешать сцене */
    function size() { var dpr = .5; w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 46; i++) ps.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .02 + Math.random() * .05, a: .15 + Math.random() * .4, p: Math.random() * 6 });
    KIT.raf(cv, function (t, dt) {
      if (busy) return; c.clearRect(0, 0, w, h);
      ps.forEach(function (o) { o.y -= o.s * dt / 1000 * .5; o.x += Math.sin(t / 2400 + o.p) * .00025; if (o.y < -.02) o.y = 1.02; c.globalAlpha = o.a * (.6 + .4 * Math.sin(t / 900 + o.p)); c.fillStyle = "#FFE7EE"; c.beginPath(); c.arc(o.x * w, o.y * h, o.r + .6, 0, 6.283); c.fill(); });
    });
  }

  /* ---------- GSAP: вход и сцены ---------- */
  /* ---------- преролл ≈2,2 с: 15 коробок (13 разделов + 2 прайса) падают горой, как на логотипе ЧГС, загорается
     красное солнце и бирка с логотипом; затем коробки раскатываются в стороны, а солнце перелетает в круг первого экрана
     и раскрывается окном — в нём дрон поднимается над базой ---------- */
  function intro() {
    var ov = el("div", "intro"), s = Math.round(Math.min(64, innerWidth / 8.5)), cx = innerWidth / 2, top = innerHeight * .46 - 2.6 * s, boxes = [], slots = [];
    ov.setAttribute("aria-hidden", "true");
    for (var r = 0; r < 5; r++) for (var k = 0; k <= r; k++) slots.push([cx + (k - r / 2) * s * 1.04 - s / 2, top + r * s * .96, r, k]);
    for (var i = 0; i < 15; i++) { var e = el("i", "ib" + (i > 12 ? " ib-p" : "")); e.style.width = e.style.height = s + "px"; ov.appendChild(e); boxes.push(e); }
    var D = s * .9, sun = el("i", "i-sun"), tag = el("span", "i-tag", '<img src="img/logo.png" alt="" width="640" height="319">');
    sun.style.cssText = "width:" + D + "px;height:" + D + "px;left:0;top:0";
    tag.style.top = (top + 5 * s * .96 + 18) + "px";
    var skip = el("button", "i-skip", "Пропустить"); skip.type = "button";
    ov.append(sun, tag); d.body.appendChild(ov); d.body.appendChild(skip);
    root.style.overflow = "hidden"; if (window.KIT && KIT.lenis) KIT.lenis.stop();
    var order = slots.map(function (_, i) { return i; }).reverse(); /* снизу вверх: сначала основание горы */
    var it = gsap.timeline({ onComplete: done }), sunR = function () { return $("#sun").getBoundingClientRect(); };
    boxes.forEach(function (b, i) { var sl = slots[order[i]]; gsap.set(b, { x: sl[0], y: -s * 2, rotation: (i % 2 ? 1 : -1) * (8 + i % 5 * 4) }); it.to(b, { y: sl[1], rotation: 0, duration: .42, ease: "back.out(1.3)" }, i * .04); });
    gsap.set(sun, { x: cx - s * 2, y: top - s * .2 });
    it.fromTo(sun, { scale: 0 }, { scale: 1, duration: .45, ease: "back.out(2)" }, .62)
      .fromTo(tag, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .4 }, .7)
      .to(tag, { opacity: 0, duration: .3 }, 1.15)
      /* солнце логотипа становится окном первого экрана */
      .to(sun, { x: function () { return sunR().left + sunR().width / 2 - D / 2; }, y: function () { return sunR().top + sunR().height / 2 - D / 2; },
        scale: function () { return sunR().width / D; }, duration: .8, ease: "power3.inOut" }, 1.15)
      .to(sun, { opacity: 0, duration: .3 }, 1.85)
      .to(ov, { backgroundColor: "rgba(242,238,232,0)", duration: .7, ease: "power2.inOut" }, 1.3);
    /* коробки раскатываются: левая половина горы уезжает влево, правая — вправо */
    boxes.forEach(function (b, i) { var sl = slots[order[i]], dir = sl[3] - sl[2] / 2; it.to(b, { x: dir < 0 ? -s * 2 : dir > 0 ? innerWidth + s : sl[0], y: dir === 0 ? innerHeight + s : sl[1] + (sl[2] - 2) * 24, rotation: dir * 20, opacity: 0, duration: .65, ease: "power2.in" }, 1.15 + sl[2] * .04); });
    function done() { ov.remove(); skip.remove(); root.style.overflow = ""; if (window.KIT && KIT.lenis) KIT.lenis.start(); d.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") it.progress(1); }
    skip.addEventListener("click", function () { it.progress(1); }); d.addEventListener("keydown", esc);
  }
  function scenes() {
    dust();
    if (!window.gsap || REDUCED) return;
    var seen = 0; try { seen = sessionStorage.getItem("gs-intro"); sessionStorage.setItem("gs-intro", 1); } catch (e) {}
    var withIntro = !seen && !/[?&]nointro/.test(location.search) && scrollY < 40 && $("#sun");
    if (withIntro) intro();
    /* вход первого экрана: окно раскрывается, годы разъезжаются от солнца, кольцо надписи проявляется */
    var tl = gsap.timeline({ delay: withIntro ? 1.55 : .1, defaults: { ease: "power3.out" } });
    tl.fromTo(".sun-win", { scale: withIntro ? 1 : .6, opacity: withIntro ? 1 : 0 }, { scale: 1, opacity: 1, duration: 1.1, ease: "expo.out" }, 0)
      .from(".yr-a", { xPercent: 60, opacity: 0, duration: 1.1, ease: "expo.out" }, .1)
      .from(".yr-b", { xPercent: -60, opacity: 0, duration: 1.1, ease: "expo.out" }, .1)
      .from(".ring", { opacity: 0, scale: .9, duration: 1.2 }, .2)
      .from(".top-k", { y: 12, opacity: 0, duration: .6 }, .2)
      .from(".top-h", { y: 24, opacity: 0, duration: .8 }, .35)
      .from(".top-s", { y: 16, opacity: 0, duration: .7 }, .5)
      .from(".top-a > *", { y: 16, opacity: 0, duration: .6, stagger: .08 }, .6)
      .from(".chip", { y: 40, opacity: 0, duration: 1, stagger: .15 }, .5);
    /* склад: вход по появлению раздела */
    var tf = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } });
    tf.from(".lead > span", { y: 18, opacity: 0, duration: .7, stagger: .12 }, 0)
      .from(".q-ph b", { yPercent: 110, opacity: 0, duration: .9, ease: "expo.out" }, .15)
      .from(".q-line", { scaleX: 0, duration: 1.1, ease: "expo.inOut" }, .2)
      .fromTo(".q-go", { scale: 0, rotate: -90 }, { scale: 1, rotate: 0, duration: .7, ease: "back.out(1.6)", clearProps: "transform,scale,rotate" }, .5)
      .from(".q-ph em", { opacity: 0, x: -10, duration: .5 }, .7)
      .from(".chips > *", { y: 14, opacity: 0, duration: .5, stagger: .05 }, .7)
      .fromTo(".rack .bin", { "--dy": -60, autoAlpha: 0 }, { "--dy": 0, autoAlpha: 1, duration: .6, stagger: { each: .04, from: "random" }, clearProps: "opacity,visibility" }, .4)
      .from(".rack-cap", { opacity: 0, duration: .5 }, 1.4);
    if (window.ScrollTrigger && innerWidth > 700) ScrollTrigger.create({ trigger: "#find", start: "top 75%", once: true, onEnter: function () { tf.play(); } }); else tf.progress(1);
    /* тихая жизнь: стеллаж поворачивается за мышью, фото‑карточки первого экрана плавают */
    if (FINE) {
      var ry = gsap.quickTo(rack, "--py", { duration: 1.2, ease: "power3" }), rx = gsap.quickTo(rack, "--px", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { ry((e.clientX / innerWidth - .5) * 10); rx((e.clientY / innerHeight - .5) * -6); });
      rack.style.transform = "rotateX(calc(var(--rx) + var(--px,0) * 1deg)) rotateY(calc(var(--ry) + var(--py,0) * 1deg))";
      var chips = $$(".chip").map(function (c) { return { k: +c.dataset.depth, x: gsap.quickTo(c, "x", { duration: 1.4, ease: "power3" }), y: gsap.quickTo(c, "y", { duration: 1.4, ease: "power3" }) }; });
      $(".top").addEventListener("pointermove", function (e) { var nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; chips.forEach(function (c) { c.x(nx * c.k * 2); c.y(ny * c.k * 2); }); });
    }
    /* первый экран на прокрутке: окно‑солнце растёт на весь экран, годы разъезжаются — и мы «влетаем» на базу */
    if (window.ScrollTrigger && innerWidth > 900) {
      var cover = function () { var r = $("#sun").getBoundingClientRect(); return Math.hypot(innerWidth, innerHeight) / r.width * 1.05; };
      gsap.timeline({ scrollTrigger: { trigger: ".top", start: "top top", end: "+=85%", scrub: .5, pin: true, anticipatePin: 1, invalidateOnRefresh: true } })
        .to(".sun-win", { scale: cover, ease: "power2.in", duration: 1 }, 0)
        .to(".ring", { opacity: 0, scale: 1.3, duration: .4 }, 0)
        .to(".yr-a", { xPercent: -140, opacity: 0, duration: .6 }, 0)
        .to(".yr-b", { xPercent: 140, opacity: 0, duration: .6 }, 0)
        .to([".top-k", ".top-h", ".top-s", ".top-a", ".top-src"], { y: -40, opacity: 0, duration: .35, stagger: .03 }, 0)
        .to(".chip-a", { x: -200, y: 120, opacity: 0, duration: .5 }, 0).to(".chip-b", { x: 200, y: -120, opacity: 0, duration: .5 }, 0);
    }
    if (!window.ScrollTrigger) return;
    /* стеллаж «открывается» на прокрутке: поворот к фронту и ящики выезжают волной */
    if (innerWidth > 700) {
      var st = { p: 0 }, outs = [], idle = 0;
      gsap.to(st, { p: 1, ease: "none", scrollTrigger: { trigger: "#find", start: "top top", end: "bottom 30%", scrub: .6 },
        onUpdate: function () { var p = st.p; rack.classList.add("scrub"); clearTimeout(idle); idle = setTimeout(function () { rack.classList.remove("scrub"); }, 250);
          rack.style.setProperty("--ry", (-36 + 20 * p).toFixed(2) + "deg"); rack.style.setProperty("--rx", (-22 + 8 * p).toFixed(2) + "deg");
          bins.forEach(function (b, i) { var v = (Math.min(1, Math.max(0, p * 2.2 - (i % 5) * .12 - Math.floor(i / 5) * .08)) * 80).toFixed(0); if (outs[i] !== v) { outs[i] = v; b.style.setProperty("--out", v); } }); } });
    }
    gsap.to(".base-hero img", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".base", start: "top bottom", end: "bottom top", scrub: true } });
    if (innerWidth > 700) gsap.fromTo(".base-hero", { clipPath: "inset(8% 6% 0 6% round 16px)" }, { clipPath: "inset(0% 0% 0 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".base", start: "top bottom", end: "top 20%", scrub: true } });
    gsap.fromTo("#dlTrack", { x: 0 }, { x: function () { return -($("#dlTrack").scrollWidth - innerWidth * .6); }, ease: "none", scrollTrigger: { trigger: ".dealers", start: "top bottom", end: "bottom top", scrub: .5, invalidateOnRefresh: true } });
    if (innerWidth > 700) gsap.from(".ab-y .yr", { yPercent: 40, opacity: 0, letterSpacing: ".2em", duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".about", start: "top 75%" } });
    if (window.SplitText && innerWidth > 700) d.fonts.ready.then(function () {
      $$(".b2b-l b").forEach(function (b) { gsap.from(new SplitText(b, { type: "words,chars" }).chars, { opacity: .15, stagger: .02, duration: .4, scrollTrigger: { trigger: b, start: "top 85%" } }); });
    });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", scenes); else scenes();
})();
