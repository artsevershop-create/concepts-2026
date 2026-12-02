/* «Диагрупп» — схема филиалов: регион и увеличение Улан-Удэ, синхронный список; карта Яндекса грузится только по клику.
   Координаты — из geo.js (Nominatim), без запросов со страницы. Точки без координат не рисуются. */
(function () {
  "use strict";
  var d = document, DG = window.DG, GEO = window.DG_GEO; if (!DG || !GEO) return;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg", svg = $("#mp-svg"), list = $("#mp-l"), live = $("#mp-live"), ifr = $("#mp-ifr");
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, G = window.gsap && !REDUCED ? window.gsap : null;
  var CITY = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];       // отделения в Улан-Удэ (по адресам с сайта)
  var TOWN = { 11: "Селенгинск", 12: "Петровск-Забайкальский" };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var plain = function (s) { return s.replace(/ /g, " "); };
  var VIEW = {
    reg: { lon: [106.55, 109.15], lat: [51.08, 52.18] },
    city: { lon: [107.555, 107.648], lat: [51.762, 51.856] }
  };
  var W = 1000, H = 680, view = "reg", act = -1;
  function proj(v, lat, lon) {
    var b = VIEW[v], k = Math.cos(51.8 * Math.PI / 180), w = (b.lon[1] - b.lon[0]) * k, h = b.lat[1] - b.lat[0], s = Math.min(W / w, H / h);
    var ox = (W - w * s) / 2, oy = (H - h * s) / 2;
    return [ox + (lon - b.lon[0]) * k * s, oy + (b.lat[1] - lat) * s];
  }
  function el(n, a, p) { var e = d.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }

  /* список */
  list.innerHTML = DG.br.map(function (b, i) {
    var g = GEO.p[i], addr = (TOWN[i] ? (i === 11 ? "п. Селенгинск, " : "г. Петровск-Забайкальский, ") : "Улан-Удэ, ") + plain(b.a);
    var act = g
      ? '<button type="button" class="mp-b" data-show="' + i + '">Показать на&nbsp;карте</button><a class="mp-b" href="https://yandex.ru/maps/?rtext=~' + g[0] + "," + g[1] + '" target="_blank" rel="noopener">Построить маршрут ↗</a>'
      : '<a class="mp-b" href="https://yandex.ru/maps/?text=' + encodeURIComponent(addr) + '" target="_blank" rel="noopener">Открыть в&nbsp;Яндекс Картах ↗</a>';
    return '<li data-i="' + i + '"><button type="button" class="mp-r" aria-expanded="false" aria-controls="mp-d' + i + '"><b class="mp-n num">' + (i + 1) + '</b><span class="mp-t">' + b.n + '<small>' + esc(addr) + "</small></span></button>" +
      '<div class="mp-d" id="mp-d' + i + '"><p>' + esc(b.s) + '</p><p class="mp-acts">' + act + "</p></div></li>";
  }).join("");
  var rows = $$("li", list);

  /* схема */
  var U = 1; // единиц схемы на 1 px экрана: на телефоне точки и подписи крупнее
  function draw() {
    U = Math.max(1, 1000 / (svg.getBoundingClientRect().width || 1000) * .8); svg.style.setProperty("--u", U);
    svg.textContent = "";
    var b = VIEW[view], grid = el("g", { class: "mp-grid" }, svg);
    var step = view === "reg" ? .5 : .02;
    for (var x = Math.ceil(b.lon[0] / step) * step; x < b.lon[1]; x += step) { var p1 = proj(view, b.lat[1] + 1, x), p2 = proj(view, b.lat[0] - 1, x); el("line", { x1: p1[0], y1: 0, x2: p2[0], y2: H }, grid); if (view === "reg" && p1[0] < W - 70) el("text", { x: p1[0] + 6, y: H - 10 }, grid).textContent = x.toFixed(1) + "°"; }
    for (var y = Math.ceil(b.lat[0] / step) * step; y < b.lat[1]; y += step) { var q = proj(view, y, b.lon[0]); el("line", { x1: 0, y1: q[1], x2: W, y2: q[1] }, grid); if (view === "reg" && q[1] > 40) el("text", { x: 8, y: q[1] - 6 }, grid).textContent = y.toFixed(1) + "°"; }
    if (view === "reg") {
      var uu = proj("reg", 51.82, 107.6), links = el("g", { class: "mp-links" }, svg);
      [11, 12].forEach(function (i) { var g = GEO.p[i]; if (!g) return; var p = proj("reg", g[0], g[1]); el("path", { d: "M" + uu[0] + " " + uu[1] + " Q" + ((uu[0] + p[0]) / 2) + " " + (Math.min(uu[1], p[1]) - 60) + " " + p[0] + " " + p[1] }, links); });
      // Улан-Удэ — одна большая точка с числом адресов; клик переключает на увеличение
      var c = el("g", { class: "mp-city", tabindex: 0, role: "button", "aria-label": "Улан-Удэ, 11 отделений — открыть увеличение" }, svg);
      el("circle", { cx: uu[0], cy: uu[1], r: 30 * U, class: "mp-halo" }, c); el("circle", { cx: uu[0], cy: uu[1], r: 22 * U }, c);
      el("text", { x: uu[0], y: uu[1] + 7 * U, class: "mp-cn" }, c).textContent = "11";
      label(uu[0] + 40 * U, uu[1] + 50 * U, "Улан-Удэ", "11 отделений · увеличить");
      c.addEventListener("click", function () { setView("city"); }); c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setView("city"); } });
      [11, 12].forEach(function (i) { var g = GEO.p[i]; if (!g) return; var p = proj("reg", g[0], g[1]); dot(i, p); label(p[0] + (i === 11 ? 30 : -30) * U, p[1] + (i === 11 ? -10 : -44) * U, (i + 1) + " · " + TOWN[i], U > 1.5 ? "" : plain(DG.br[i].a), i === 11 ? "start" : "end", i === 12 && U > 1.5 ? .8 : 1); });
    } else {
      // совпадающие координаты (Хахалова, 8 — два отделения) раздвигаем на 22 px, чтобы были видны обе точки
      // близкие точки раздвигаем (схема, не карта): от настоящего места к точке — тонкая выноска
      var pts = CITY.filter(function (i) { return GEO.p[i]; }).map(function (i) { var p = proj("city", GEO.p[i][0], GEO.p[i][1]); return { i: i, x0: p[0], y0: p[1], x: p[0], y: p[1] }; });
      var MIN = 46 * U;
      for (var it = 0; it < 80; it++) pts.forEach(function (a, ai) { pts.forEach(function (b, bi) { if (bi <= ai) return; var dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || .01; if (dd < MIN) { var m = (MIN - dd) / 2, ux = dx / dd || 1, uy = dy / dd; a.x -= ux * m; a.y -= uy * m; b.x += ux * m; b.y += uy * m; } }); });
      var lead = el("g", { class: "mp-lead" }, svg);
      pts.forEach(function (q) { if (Math.hypot(q.x - q.x0, q.y - q.y0) > 4) { el("line", { x1: q.x0, y1: q.y0, x2: q.x, y2: q.y }, lead); el("circle", { cx: q.x0, cy: q.y0, r: 3 * U }, lead); } dot(q.i, [q.x, q.y]); });
      label(24, 44 * U, "Улан-Удэ", "8 точек из 11 адресов; ещё 3 — в списке");
    }
    paint();
  }
  function label(x, y, t, s, anchor, k) { var g = el("g", { class: "mp-lab", "text-anchor": anchor || "start" }, svg); var tt = el("text", { x: x, y: y, class: "mp-lt" }, g); tt.textContent = t; if (k) tt.style.fontSize = "calc(30px * var(--u,1) * " + k + ")"; if (s) el("text", { x: x, y: y + 24 * U, class: "mp-ls" }, g).textContent = s; }
  function dot(i, p) {
    var g = el("g", { class: "mp-dot", "data-i": i, tabindex: 0, role: "button", "aria-label": (i + 1) + ". " + plain(DG.br[i].n) + ", " + plain(DG.br[i].a) }, svg);
    el("circle", { cx: p[0], cy: p[1], r: 26 * U, class: "mp-ring" }, g); el("circle", { cx: p[0], cy: p[1], r: 17 * U }, g);
    el("text", { x: p[0], y: p[1] + 5.5 * U }, g).textContent = i + 1;
    g.addEventListener("click", function () { select(i, true); });
    g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(i, true); } });
  }
  function paint() {
    $$(".mp-dot", svg).forEach(function (g) { var on = +g.dataset.i === act; g.classList.toggle("on", on); if (on) g.parentNode.appendChild(g); });
    rows.forEach(function (li, i) { var on = i === act; li.classList.toggle("on", on); $(".mp-r", li).setAttribute("aria-expanded", on); });
  }
  function setView(v) {
    view = v; $$(".mp-tabs button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.v === v); });
    hideLive(); draw();
    if (G) { G.from($$(".mp-dot, .mp-city", svg), { scale: 0, transformOrigin: "50% 50%", duration: .6, stagger: .04, ease: "back.out(2)" }); if (window.DrawSVGPlugin) G.from(".mp-links path", { drawSVG: "0%", duration: 1.2, ease: "power2.inOut" }); }
  }
  function select(i, fromMap) {
    act = act === i && !fromMap ? -1 : i;
    var want = act >= 0 && CITY.indexOf(act) >= 0 ? "city" : "reg";
    if (act >= 0 && GEO.p[act] && want !== view) setView(want); else paint();
    if (fromMap && act >= 0) { var r = rows[act]; r.scrollIntoView({ block: "nearest", behavior: REDUCED ? "auto" : "smooth" }); }
    if (G && act >= 0) { var ring = $('.mp-dot[data-i="' + act + '"] .mp-ring', svg); if (ring) G.fromTo(ring, { scale: .6, opacity: .9, transformOrigin: "50% 50%" }, { scale: 1.5, opacity: 0, duration: 1.4, ease: "power2.out" }); }
  }
  function hideLive() { live.hidden = true; ifr.removeAttribute("src"); svg.removeAttribute("aria-hidden"); }
  list.addEventListener("click", function (e) {
    var sh = e.target.closest("[data-show]");
    if (sh) { var i = +sh.dataset.show, g = GEO.p[i]; act = i; paint(); ifr.src = "https://yandex.ru/map-widget/v1/?ll=" + g[1] + "," + g[0] + "&z=16&pt=" + g[1] + "," + g[0] + ",pm2rdm"; live.hidden = false; svg.setAttribute("aria-hidden", "true"); $("#mp-back").focus({ preventScroll: true }); return; }
    var r = e.target.closest(".mp-r"); if (r) select(+r.parentNode.dataset.i, false);
  });
  $("#mp-back").addEventListener("click", function () { hideLive(); var b = $('[data-show="' + act + '"]'); if (b) b.focus(); });
  $$(".mp-tabs button").forEach(function (b, i, all) {
    b.addEventListener("click", function () { setView(b.dataset.v); });
    b.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); var n = all[(i + 1) % 2]; n.focus(); setView(n.dataset.v); } });
  });
  var rt = 0; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(draw, 200); });
  draw();
  if (G && window.ScrollTrigger) window.ScrollTrigger.create({ trigger: svg, start: "top 80%", once: true, onEnter: function () { setView(view); } });
})();
