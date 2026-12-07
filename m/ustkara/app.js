/* Прииск Усть-Кара v2: шапка, прогресс, кнопки, курсор-самородок, добыча по годам, участки, вакансии, лента истории, схема-карта */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var smooth = function (t) { return t * t * (3 - 2 * t); };
  var mqRed = matchMedia("(prefers-reduced-motion: reduce)");
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* ================= ОСТАЛЬНОЕ ================= */
  /* прогресс чтения и шапка */
  var bar = $(".progress"), hdr = $(".hdr"), lastY = 0;
  function pageScroll() {
    var y = scrollY, max = root.scrollHeight - innerHeight;
    bar.style.setProperty("--p", (y / max).toFixed(4));
    hdr.classList.toggle("is-solid", y > 40);
    var el = d.elementsFromPoint(innerWidth / 2, 40).filter(function (e) { return !e.closest(".hdr,.progress,.cur"); })[0], sec = el && el.closest("section,footer");
    hdr.classList.toggle("on-light", !!(sec && sec.classList.contains("sheet")) && !d.querySelector(".nav.is-open"));
    lastY = y;
  }
  addEventListener("scroll", pageScroll, { passive: true }); pageScroll();

  /* бегунок меню под текущим разделом */
  var nav = $(".nav"), runner = $(".runner"), links = $$('.nav a[href^="#"]');
  function moveRunner(a) { if (!a || innerWidth <= 1080) { runner.style.opacity = 0; return; } runner.style.opacity = 1; runner.style.width = a.offsetWidth + "px"; runner.style.transform = "translateX(" + a.offsetLeft + "px)"; }
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]; links.forEach(function (l) { l.removeAttribute("aria-current"); }); if (a) { a.setAttribute("aria-current", "true"); moveRunner(a); } else moveRunner(null); } }); }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section").forEach(function (s) { io.observe(s); });

  /* кнопки: заливка из точки входа */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
  });

  /* курсор: лоток старателя, крупинка катается по дну от скорости мыши */
  var cur = $(".cur");
  if (FINE && !mqRed.matches && cur) {
    var cx = innerWidth / 2, cy = innerHeight / 2, x = cx, y = cy, gx = 0, gy = 0, vx = 0, vy = 0, crf = 0, tag = $(".cur-tag");
    var loop = function () {
      crf = 0; var px = x, py = y; x += (cx - x) * 0.22; y += (cy - y) * 0.22;
      vx = vx * 0.85 + (x - px) * 0.6; vy = vy * 0.85 + (y - py) * 0.6;
      gx += (-vx * 0.9 - gx) * 0.2; gy += (-vy * 0.6 - gy) * 0.2; gx = clamp(gx, -11, 11); gy = clamp(gy, -6, 6);
      cur.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      cur.style.setProperty("--gx", gx.toFixed(1) + "px"); cur.style.setProperty("--gy", gy.toFixed(1) + "px");
      if (Math.abs(cx - x) + Math.abs(cy - y) + Math.abs(gx) + Math.abs(gy) > 0.2) crf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", function (e) {
      if (!cur.classList.contains("live")) { x = cx = e.clientX; y = cy = e.clientY; cur.classList.add("live"); }
      cx = e.clientX; cy = e.clientY; if (!crf) crf = requestAnimationFrame(loop);
      var t = e.target, a = t.closest && t.closest("a,button,[role=button],[role=tab],label,select");
      cur.classList.toggle("is-link", !!a);
      var label = a && (a.dataset.cur || (a.matches(".vac-go") ? "Откликнуться" : a.closest(".route") ? "Лететь" : a.matches(".bar") ? "Год" : a.matches("[role=tab]") ? "Участок" : a.href && a.href.indexOf("tel:") === 0 ? "Позвонить" : ""));
      cur.classList.toggle("is-tag", !!label); if (label) tag.textContent = label;
      cur.classList.toggle("is-film", !a && !!t.closest(".film-stick"));
      cur.classList.toggle("is-drag", !a && !!t.closest(".tape"));
      if (!a && t.closest(".tape")) { cur.classList.add("is-tag"); tag.textContent = "Тяните"; }
    }, { passive: true });
    addEventListener("pointerdown", function () { cur.classList.add("is-down"); });
    addEventListener("pointerup", function () { cur.classList.remove("is-down"); });
    d.addEventListener("mouseleave", function () { cur.style.opacity = 0; }); d.addEventListener("mouseenter", function () { cur.style.opacity = 1; });
  }

  /* добыча по годам */
  var yv = $("#yield-v"), yy = $("#yield-y"), bars = $$(".bar[data-y]");
  bars.forEach(function (b) {
    b.addEventListener("click", function () {
      bars.forEach(function (o) { o.classList.toggle("is-on", o === b); o.setAttribute("aria-pressed", o === b); });
      yv.textContent = b.dataset.v; yy.innerHTML = "кг в&nbsp;" + b.dataset.y + " году";
    });
  });
  var yieldBox = $(".yield"); if (KIT.onView) KIT.onView(yieldBox, function (v) { if (v) yieldBox.classList.add("in"); }); else yieldBox.classList.add("in");

  /* участки: вкладки с клавиатурой */
  var tabs = $$("[role=tab]");
  function selTab(t, focus) {
    tabs.forEach(function (o) { var on = o === t; o.setAttribute("aria-selected", on); o.tabIndex = on ? 0 : -1; var p = d.getElementById(o.getAttribute("aria-controls")); p.hidden = !on; p.classList.toggle("is-on", on); });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { selTab(t); });
    t.addEventListener("keydown", function (e) { var k = e.key, n = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? -1 : 0; if (n) { e.preventDefault(); selTab(tabs[(i + n + tabs.length) % tabs.length], true); } });
  });
  $$("a[data-site]").forEach(function (a) { a.addEventListener("click", function () { var t = tabs.filter(function (o) { return o.dataset.site === a.dataset.site; })[0]; if (t) selTab(t); }); });

  /* вакансии: фильтр и отклик */
  var chips = $$(".chips button"), vac = $$(".vac li");
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      chips.forEach(function (o) { o.setAttribute("aria-pressed", o === c); });
      vac.forEach(function (li) { li.hidden = !(c.dataset.f === "all" || li.dataset.g === c.dataset.f); });
    });
  });
  var sel = $("#cv-vac");
  $$("[data-vac]").forEach(function (b) {
    b.addEventListener("click", function () {
      var name = b.parentNode.querySelector("b").textContent.replace(/ /g, " ").trim();
      [].forEach.call(sel.options, function (o, i) { if (o.text === name) sel.selectedIndex = i; });
      var f = $("#cv"); if (KIT.lenis) KIT.lenis.scrollTo(f, { offset: -90 }); else f.scrollIntoView({ behavior: mqRed.matches ? "auto" : "smooth", block: "start" });
      setTimeout(function () { f.querySelector("input").focus({ preventScroll: true }); }, 600);
    });
  });

  /* лента истории: перетаскивание и стрелки */
  var tape = $(".tape");
  (function () {
    var down = false, sx = 0, sl = 0, moved = false;
    tape.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = tape.scrollLeft; tape.classList.add("drag"); });
    addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; tape.scrollLeft = sl - dx; });
    addEventListener("pointerup", function () { down = false; tape.classList.remove("drag"); });
    tape.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    $$(".hn").forEach(function (b) { b.addEventListener("click", function () { tape.scrollBy({ left: +b.dataset.dir * Math.min(640, tape.clientWidth * 0.8), behavior: mqRed.matches ? "auto" : "smooth" }); }); });
    tape.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); tape.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 320, behavior: mqRed.matches ? "auto" : "smooth" }); } });
    if (KIT.lenis) tape.setAttribute("data-lenis-prevent", "");
  })();

  /* схема-карта и список адресов синхронно; настоящая карта — только по клику */
  var pts = $$(".map-pt"), adrs = $$(".addr");
  function selPt(id) { pts.forEach(function (p) { p.classList.toggle("is-on", p.dataset.pt === id); }); adrs.forEach(function (a) { a.classList.toggle("is-on", a.dataset.pt === id); }); }
  pts.forEach(function (p) {
    p.addEventListener("click", function () { selPt(p.dataset.pt); });
    p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selPt(p.dataset.pt); } });
  });
  adrs.forEach(function (a) { a.addEventListener("click", function () { selPt(a.dataset.pt); }); });
  selPt("ustkarsk");
  var ymap = $(".ymap");
  $$("[data-map]").forEach(function (b) {
    b.addEventListener("click", function () {
      var ll = b.dataset.map;
      ymap.innerHTML = '<iframe title="Яндекс Карта: ' + b.closest(".addr").querySelector("h3").textContent + '" loading="lazy" src="https://yandex.ru/map-widget/v1/?ll=' + ll + "&z=15&pt=" + ll + ',pm2rdm"></iframe>';
      ymap.hidden = false;
    });
  });

  /* состояние отправки демо-форм */
  $$("[data-demo-form]").forEach(function (f) { f.addEventListener("submit", function () { f.classList.add("sending"); setTimeout(function () { f.classList.remove("sending"); }, 900); }, true); });
})();
