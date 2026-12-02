/* Схема баз: точки по широте/долготе из geo.json (без запросов к геокодеру), список синхронно с точками.
   Настоящая Яндекс-карта грузится только по клику «Показать на карте». */
(function () {
  "use strict";
  var d = document, svg = d.getElementById("geoSvg"), list = d.getElementById("bl"); if (!svg || !list) return;
  var NS = "http://www.w3.org/2000/svg", frame = d.querySelector(".geo-frame"), back = d.querySelector(".geo-back"), pts = {}, cur = null;
  function el(t, a, p) { var e = d.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }

  function build(data) {
    var P = data.points.filter(function (p) { return p.lat != null; }); if (!P.length) return;
    var la = P.map(function (p) { return p.lat; }), lo = P.map(function (p) { return p.lon; });
    var lat0 = (Math.min.apply(0, la) + Math.max.apply(0, la)) / 2, lon0 = (Math.min.apply(0, lo) + Math.max.apply(0, lo)) / 2, kx = Math.cos(lat0 * Math.PI / 180);
    var spanX = (Math.max.apply(0, lo) - Math.min.apply(0, lo)) * kx, spanY = Math.max.apply(0, la) - Math.min.apply(0, la);
    var s = Math.min(420 / spanX, 270 / spanY); // градусов → px; поля под подписи
    var X = function (lon) { return 300 + (lon - lon0) * kx * s; }, Y = function (lat) { return 220 - (lat - lat0) * s; };
    // сетка каждые 0,01° и масштабная линейка 1 км (1° широты ≈ 111,3 км)
    var g = el("g", { "class": "geo-grid" }, svg);
    for (var x = Math.floor((lon0 - .1) * 100) / 100; x < lon0 + .1; x += .01) el("line", { x1: X(x), y1: 0, x2: X(x), y2: 440 }, g);
    for (var y = Math.floor((lat0 - .06) * 100) / 100; y < lat0 + .06; y += .01) el("line", { x1: 0, y1: Y(y), x2: 600, y2: Y(y) }, g);
    var km = s / 111.3, sb = el("g", { "class": "geo-scale" }, svg);
    el("path", { d: "M24,412h" + km + "M24,406v12M" + (24 + km) + ",406v12" }, sb); el("text", { x: 24 + km + 8, y: 416 }, sb).textContent = "1 км";
    var n = el("g", { "class": "geo-n", transform: "translate(572 34)" }, svg); el("path", { d: "M0,-14L6,6L0,2L-6,6Z" }, n); el("text", { x: 0, y: 22, "text-anchor": "middle" }, n).textContent = "С";
    P.forEach(function (p) {
      var a = el("g", { "class": "geo-pt", tabindex: 0, role: "button", "aria-label": p.name + ", " + p.addr, transform: "translate(" + X(p.lon) + " " + Y(p.lat) + ")" }, svg);
      el("circle", { r: 22, "class": "geo-hit" }, a); el("circle", { r: 16, "class": "geo-ring" }, a); el("circle", { r: 6, "class": "geo-dot" }, a);
      var right = X(p.lon) < 300, lb = el("g", { "class": "geo-lb", transform: "translate(" + (right ? 16 : -16) + " -14)" }, a);
      var t1 = el("text", { x: right ? 10 : -10, y: 0, "text-anchor": right ? "start" : "end" }, lb); t1.textContent = p.name;
      var t2 = el("text", { x: right ? 10 : -10, y: 17, "class": "geo-sub", "text-anchor": right ? "start" : "end" }, lb); t2.textContent = p.addr;
      a.addEventListener("click", function () { select(p.id, true); });
      a.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(p.id, true); } });
      pts[p.id] = { g: a, p: p, lb: lb };
    });
    plates(); addEventListener("resize", plates); if (d.fonts) d.fonts.ready.then(plates);
  }
  function plates() { // подложка под подпись по фактическому размеру текста (шрифт зависит от ширины)
    Object.keys(pts).forEach(function (k) { var lb = pts[k].lb, r = lb.querySelector("rect"); if (r) r.remove();
      var b = lb.getBBox(); lb.insertBefore(el("rect", { x: b.x - 10, y: b.y - 6, width: b.width + 20, height: b.height + 12, rx: 2, "class": "geo-plate" }), lb.firstChild); });
  }
  function select(id, fromMap) {
    cur = id;
    [].forEach.call(list.children, function (li) { var on = li.dataset.id === id; li.classList.toggle("on", on); li.querySelector(".bl-h").setAttribute("aria-expanded", on); });
    Object.keys(pts).forEach(function (k) { pts[k].g.classList.toggle("on", k === id); if (k === id) pts[k].g.parentNode.appendChild(pts[k].g); });
    if (fromMap) { var li = list.querySelector('[data-id="' + id + '"]'); if (li && li.scrollIntoView && innerWidth > 900) li.querySelector(".bl-h").focus({ preventScroll: true }); }
  }
  [].forEach.call(list.children, function (li) {
    li.querySelector(".bl-h").addEventListener("click", function () { select(li.dataset.id === cur ? null : li.dataset.id); });
    var sh = li.querySelector(".bl-show");
    if (sh) sh.addEventListener("click", function () { var p = pts[li.dataset.id] && pts[li.dataset.id].p; if (p) show(p); });
  });
  function show(p) { // iframe создаётся только сейчас — до клика чужие скрипты не грузятся
    frame.innerHTML = ""; var f = d.createElement("iframe");
    f.src = "https://yandex.ru/map-widget/v1/?ll=" + p.lon + "," + p.lat + "&z=15&pt=" + p.lon + "," + p.lat + ",pm2rdm";
    f.title = "Яндекс Карты: " + p.name + ", " + p.addr; f.loading = "lazy"; f.allowFullscreen = true;
    frame.appendChild(f); frame.hidden = false; back.hidden = false; svg.classList.add("off"); back.focus();
  }
  back.addEventListener("click", function () { frame.hidden = true; frame.innerHTML = ""; back.hidden = true; svg.classList.remove("off"); });
  fetch("geo.json").then(function (r) { return r.json(); }).then(build).catch(function () { svg.parentNode.classList.add("nogeo"); });
})();
