/* Схема‑карта АЗС: SVG в проекции (равнопромежуточная с поправкой cos φ), два масштаба — республика и Якутск,
   синхронный список: точка ↔ строка, фильтр по топливу, карта Яндекса только по клику, маршрут ссылкой. */
(function () {
  "use strict";
  var D = window.TN; if (!D) return;
  var NS = "http://www.w3.org/2000/svg", svg = document.querySelector(".sch"), list = document.querySelector(".st-list"), cnt = document.querySelector(".st-count");
  var VW = 1000, VH = 720, view = "rep", fuel = "", active = null;
  var VIEWS = { rep: { lon: [117.5, 147.5], lat: [59.6, 66.4], pad: 40 }, ykt: { lon: [129.58, 129.98], lat: [61.935, 62.13], pad: 60 } };
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function proj(v) {
    var V = VIEWS[v], c = Math.cos((V.lat[0] + V.lat[1]) / 2 * Math.PI / 180);
    var sx = (V.lon[1] - V.lon[0]) * c, sy = V.lat[1] - V.lat[0];
    var s = Math.min((VW - V.pad * 2) / sx, (VH - V.pad * 2) / sy), ox = (VW - sx * s) / 2, oy = (VH - sy * s) / 2;
    return function (lon, lat) { return [ox + (lon - V.lon[0]) * c * s, oy + (V.lat[1] - lat) * s]; };
  }
  var fmt = function (n) { return String(n).replace(".", ","); };
  var key = function (s) { return s.kind === "base" ? (s.title || "База") : "АЗС"; };
  var addr = function (s) { return [s.town, s.street].filter(Boolean).join(", "); };
  var has = function (s) { return !fuel || (s.fuels && fuel in s.fuels); };

  var gGrid = el("g", { "class": "s-grid" }, svg), gLand = el("g", { "class": "s-land" }, svg), gLinks = el("g", { "class": "s-links" }, svg), gPts = el("g", { "class": "s-pts" }, svg), gLbl = el("g", { "class": "s-lbl" }, svg);
  var town = { "г. Якутск": [129.73, 62.03] };
  var OFF = { "с. Майя": [0, 40, "middle"], "с. Чурапча": [14, -8, "start"], "с. Диринг": [12, 22, "start"], "с. Улахан-Ан": [-14, 5, "end"], "пгт Усть-Нера": [-14, 5, "end"], "с. Мындаба": [14, -6, "start"], "с. Амга": [14, 5, "start"], "г. Вилюйск": [14, 5, "start"] };

  function draw() {
    var P = proj(view), V = VIEWS[view];
    [gGrid, gLand, gLinks, gPts, gLbl].forEach(function (g) { g.textContent = ""; });
    // сетка широт и долгот
    var stepLo = view === "rep" ? 10 : .1, stepLa = view === "rep" ? 5 : .05;
    for (var lo = Math.ceil(V.lon[0] / stepLo) * stepLo; lo <= V.lon[1]; lo += stepLo) { var a = P(lo, V.lat[0] - 2), b = P(lo, V.lat[1] + 2); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, gGrid); var t = el("text", { x: a[0] + 6, y: VH - 10 }, gGrid); t.textContent = (+lo.toFixed(2)) + "° в.д."; }
    for (var la = Math.ceil(V.lat[0] / stepLa) * stepLa; la <= V.lat[1]; la += stepLa) { var c = P(V.lon[0] - 5, la), e = P(V.lon[1] + 5, la); el("line", { x1: c[0], y1: c[1], x2: e[0], y2: e[1] }, gGrid); var t2 = el("text", { x: 8, y: c[1] - 6 }, gGrid); t2.textContent = (+la.toFixed(2)) + "° с.ш."; }
    // контур республики (только в общем масштабе)
    if (view === "rep") D.outline.forEach(function (ring) { el("path", { d: "M" + ring.map(function (p) { return P(p[0], p[1]).map(function (n) { return n.toFixed(1); }).join(" "); }).join("L") + "Z" }, gLand); });
    else { var r = el("rect", { x: 0, y: 0, width: VW, height: VH, "class": "s-city" }, gLand); }
    // лучи от Якутска к районам — сеть
    if (view === "rep") { var y0 = P(town["г. Якутск"][0], town["г. Якутск"][1]);
      D.st.forEach(function (s) { if (s.town === "г. Якутск" || s.town === "пгт Нижний Бестях") return; var q = P(s.lon, s.lat); el("path", { d: "M" + y0[0] + " " + y0[1] + "Q" + ((y0[0] + q[0]) / 2) + " " + (Math.min(y0[1], q[1]) - 40) + " " + q[0] + " " + q[1], "class": "s-link", "data-id": s.id }, gLinks); }); }
    // точки
    var seenTown = {};
    D.st.forEach(function (s) {
      if (view === "ykt" && (s.lon < V.lon[0] || s.lon > V.lon[1] || s.lat < V.lat[0] || s.lat > V.lat[1])) return;
      var q = P(s.lon, s.lat), g = el("g", { "class": "pt" + (s.kind === "base" ? " pt--base" : "") + (has(s) ? "" : " off"), transform: "translate(" + q[0].toFixed(1) + " " + q[1].toFixed(1) + ")", tabindex: "-1", "data-id": s.id }, gPts);
      el("circle", { r: 22, "class": "pt-hit" }, g); el("circle", { r: 13, "class": "pt-halo" }, g);
      if (s.kind === "base") el("rect", { x: -6, y: -6, width: 12, height: 12, "class": "pt-core" }, g); else el("circle", { r: 6.5, "class": "pt-core" }, g);
      var tl = view === "rep" ? s.town.replace(/^(г\.|с\.|пгт) /, "") : (s.street || s.town);
      if (view === "rep" && !seenTown[s.town]) {
        seenTown[s.town] = 1;
        if (view === "rep" && (s.town === "пгт Нижний Бестях" || s.kind === "base")) return;
        var big = view === "rep" && /Якутск/.test(s.town), o = big ? [-18, -14, "end"] : view === "rep" && OFF[s.town] ? OFF[s.town] : [14, 5, "start"];
        var lbl = el("text", { x: q[0] + o[0], y: q[1] + o[1], "class": "s-t" + (big ? " s-t--big" : ""), "text-anchor": o[2], "data-id": s.id }, gLbl);
        lbl.textContent = view === "rep" && /Якутск/.test(s.town) ? "Якутск · 11 АЗС" : (view === "ykt" ? tl.replace(/^Улица |^Проспект /, "").replace(/ улица/, "") : tl);
      }
    });
    if (view === "ykt") { var P2 = proj("ykt"), a1 = P2(129.70, 62.115), a2 = P2(129.93, 61.93); var lb = el("text", { x: a1[0], y: a1[1], "class": "s-t s-t--big", "text-anchor": "end" }, gLbl); lb.textContent = "Якутск"; var lb2 = el("text", { x: a2[0] - 10, y: a2[1] + 4, "class": "s-t s-t--big", "text-anchor": "end" }, gLbl); lb2.textContent = "Нижний Бестях"; }
    mark(active, false);
  }

  function rowHTML(s) {
    var f = Object.keys(s.fuels || {}).map(function (k) { return '<span class="fp' + (fuel === k ? " hi" : "") + '"><i>' + k + "</i><b class=\"num\">" + fmt(s.fuels[k]) + "&nbsp;₽</b></span>"; }).join("");
    var svc = s.svc && s.svc.length ? '<p class="st-svc">' + s.svc.join(" · ") + "</p>" : "";
    var ph = s.ph && s.ph.length ? '<img class="st-ph" src="img/' + s.ph[0] + '" alt="АЗС, ' + addr(s) + '" loading="lazy" width="300" height="190">' : "";
    var hours = s.h24 ? "круглосуточно" : s.from + "–" + s.to;
    var tel = s.tel ? '<a class="num link" href="tel:' + s.tel.replace(/[^+\d]/g, "") + '">' + s.tel + "</a>" : "";
    return '<button type="button" class="st-b" aria-expanded="false" aria-controls="st-' + s.id + '"><span class="st-k">' + key(s) + '</span><span class="st-a">' + (s.street || s.town) + '</span><span class="st-tw">' + (s.street ? s.town : "") + "</span>" +
      (fuel && s.fuels[fuel] != null ? '<span class="st-p num">' + fmt(s.fuels[fuel]) + "&nbsp;₽</span>" : "") + "</button>" +
      '<div class="st-d" id="st-' + s.id + '" hidden>' + ph + '<div class="st-dt"><p class="st-h">' + hours + (tel ? " · " + tel : "") + "</p>" + (f ? '<div class="fps">' + f + "</div>" : "") + svc +
      '<p class="st-act"><button type="button" class="btn btn--sm btn--dark st-map" data-cur="Карта">Показать на&nbsp;карте</button><a class="link" href="https://yandex.ru/maps/?rtext=~' + s.lat + "," + s.lon + '" target="_blank" rel="noopener">Построить маршрут ↗</a></p><div class="st-frame"></div></div></div>';
  }
  function fill() {
    var items = D.st.filter(has).slice().sort(function (a, b) { return fuel ? a.fuels[fuel] - b.fuels[fuel] || a.id - b.id : (a.town === "г. Якутск" ? 0 : 1) - (b.town === "г. Якутск" ? 0 : 1) || a.id - b.id; });
    list.innerHTML = items.map(function (s) { return '<li class="st" data-id="' + s.id + '">' + rowHTML(s) + "</li>"; }).join("");
    var n = items.filter(function (s) { return s.kind === "azs"; }).length;
    cnt.textContent = fuel ? fuel + ": " + n + " АЗС · от " + fmt(items[0].fuels[fuel]) + " ₽ · по возрастанию цены" : n + " АЗС и 2 объекта баз · цены с сайта на " + D.date;
  }
  function mark(id, scroll) {
    [].forEach.call(svg.querySelectorAll(".pt"), function (p) { p.classList.toggle("on", +p.dataset.id === id); });
    [].forEach.call(svg.querySelectorAll(".s-link"), function (p) { p.classList.toggle("on", +p.dataset.id === id); });
    [].forEach.call(list.querySelectorAll(".st"), function (li) {
      var on = +li.dataset.id === id, b = li.querySelector(".st-b"), d = li.querySelector(".st-d");
      li.classList.toggle("on", on); b.setAttribute("aria-expanded", on); d.hidden = !on;
      if (on && scroll) { var box = list.getBoundingClientRect(), r = li.getBoundingClientRect(); if (r.top < box.top || r.bottom > box.bottom) list.scrollTo({ top: li.offsetTop - list.offsetTop - 8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
    });
    var p = svg.querySelector('.pt[data-id="' + id + '"]'); if (p) gPts.appendChild(p);
    var old = svg.querySelector(".s-act"); if (old) old.remove();
    if (p && view === "ykt") { var s = D.st.find(function (x) { return x.id === id; }), tr = p.getAttribute("transform").match(/[0-9.]+/g), x = +tr[0], y = +tr[1], t = el("text", { x: x > VW * .6 ? x - 18 : x + 18, y: y - 14, "class": "s-t s-act", "text-anchor": x > VW * .6 ? "end" : "start" }, gLbl); t.textContent = (s.street || s.title || s.town).replace(/^Улица |^Проспект /, ""); }
  }
  function pick(id, fromMap) {
    active = fromMap === "list" && active === id ? null : id;
    var s = D.st.find(function (x) { return x.id === id; });
    if (s && fromMap === "list") { var inY = s.lon > VIEWS.ykt.lon[0] && s.lon < VIEWS.ykt.lon[1] && s.lat > VIEWS.ykt.lat[0] && s.lat < VIEWS.ykt.lat[1]; if (view === "ykt" && !inY) setView("rep"); }
    mark(active, fromMap === true);
  }
  function setView(v) { view = v; [].forEach.call(document.querySelectorAll(".zoom button"), function (b) { var on = b.dataset.view === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); svg.classList.toggle("is-ykt", v === "ykt"); draw(); }

  svg.addEventListener("click", function (e) { var p = e.target.closest(".pt,.s-t"); if (!p) return; var id = +p.dataset.id; var s = D.st.find(function (x) { return x.id === id; });
    if (view === "rep" && s && (s.town === "г. Якутск" || s.town === "пгт Нижний Бестях")) { setView("ykt"); }
    pick(id, true); });
  list.addEventListener("click", function (e) {
    var b = e.target.closest(".st-b"); if (b) { pick(+b.closest(".st").dataset.id, "list"); return; }
    var m = e.target.closest(".st-map"); if (m) { var li = m.closest(".st"), s = D.st.find(function (x) { return x.id === +li.dataset.id; }), fr = li.querySelector(".st-frame");
      if (!fr.firstChild) { var f = document.createElement("iframe"); f.title = "Яндекс Карты: " + addr(s); f.loading = "lazy"; f.src = "https://yandex.ru/map-widget/v1/?ll=" + s.lon + "," + s.lat + "&z=15&pt=" + s.lon + "," + s.lat + ",pm2rdm"; fr.appendChild(f); m.textContent = "Скрыть карту"; }
      else { fr.textContent = ""; m.innerHTML = "Показать на&nbsp;карте"; } }
  });
  // клавиатура на схеме: стрелки перебирают видимые точки
  svg.setAttribute("tabindex", "0");
  svg.addEventListener("keydown", function (e) {
    if (!/Arrow|Enter/.test(e.key)) return; e.preventDefault();
    var ids = [].map.call(svg.querySelectorAll(".pt:not(.off)"), function (p) { return +p.dataset.id; }).sort(function (a, b) { return a - b; });
    var i = ids.indexOf(active); i = /Right|Down/.test(e.key) ? (i + 1) % ids.length : /Left|Up/.test(e.key) ? (i - 1 + ids.length) % ids.length : i;
    pick(ids[Math.max(0, i)], true);
  });
  document.querySelector(".chips").addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; fuel = b.dataset.fuel;
    [].forEach.call(this.querySelectorAll(".chip"), function (c) { var on = c === b; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); });
    fill(); draw(); });
  document.querySelector(".zoom").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setView(b.dataset.view); });
  fill(); draw();
  window.TNMap = { pick: pick, setView: setView };
})();
