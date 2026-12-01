/* АО «Водоканал-Чита»: поведение макета. Работает и без GSAP (страница остаётся собранной). */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqMotion = matchMedia("(prefers-reduced-motion: reduce)"), mqWide = matchMedia("(min-width: 901px)");
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var A11Y = root.classList.contains("a11y");
  var calm = function () { return mqMotion.matches || A11Y; };
  var G = window.gsap;
  try { sessionStorage.setItem("vc-seen", "1"); } catch (e) {}

  /* ---------- версия для слабовидящих ---------- */
  (function () {
    var KEY = "vc-a11y", ap = $("#a11y");
    function read() { try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch (e) { return {}; } }
    function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
    var st = read();
    if (A11Y) {
      ap.hidden = false;
      ["fs", "scheme", "ls", "img"].forEach(function (k) {
        var cur = root.dataset[k]; $$('input[name="' + k + '"]', ap).forEach(function (i) { i.checked = i.value === cur; });
      });
      root.style.setProperty("--fs", root.dataset.fs || 1);
    }
    ap.addEventListener("change", function (e) {
      var i = e.target; st = read(); st.on = true; st[i.name] = i.value; save(st);
      root.dataset[i.name] = i.value; if (i.name === "fs") root.style.setProperty("--fs", i.value);
    });
    /* shortcut: включение и выключение режима перезагружает страницу — так сцены гарантированно собираются в статичный вид */
    $$("[data-a11y-on]").forEach(function (b) { b.addEventListener("click", function () {
      if (A11Y) { ap.scrollIntoView(); $("input:checked", ap).focus(); return; }
      save({ on: true, fs: "1.2", scheme: "bw", ls: "0", img: "on" }); scrollTo(0, 0); location.reload();
    }); });
    $("[data-a11y-off]").addEventListener("click", function () { st = read(); st.on = false; save(st); location.reload(); });
  })();

  /* ---------- сегодня: окно приёма показаний ---------- */
  (function () {
    var now = new Date(), day = now.getDate(), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    var open = day <= 25, t = $("[data-today]"); if (t) t.textContent = open ? "сегодня открыт" : "";
    var sc = $(".month-scale"), mt = $(".month-t"); if (!sc) return;
    for (var i = 1; i <= dim; i++) { var c = d.createElement("i"); if (i <= 25) c.className = "ok"; if (i === day) c.className = "now"; sc.appendChild(c); }
    var s = now.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });
    mt.innerHTML = "Сегодня <b>" + s + "</b> — " + (open ? "показания принимаются, рекомендуемый срок до 25-го числа." : "рекомендуемый срок (с 1 по 25 число) в этом месяце прошёл; передайте показания в начале следующего.");
  })();

  /* ---------- вкладки с бегунком (механика Sliding Tabs, 21st.dev) ---------- */
  $$("[data-tabs]").forEach(function (box) {
    var list = $(".tabs-list", box), tabs = $$("[role=tab]", list), ind = $(".tabs-ind", list);
    function place() { var t = $("[aria-selected=true]", list); if (!t) return; list.style.setProperty("--ix", t.offsetLeft + "px"); list.style.setProperty("--iy", t.offsetTop + "px"); list.style.setProperty("--iw", t.offsetWidth + "px"); list.style.setProperty("--ih", t.offsetHeight + "px"); }
    function pick(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $("#" + x.getAttribute("aria-controls")).hidden = !on; });
      place(); if (focus) t.focus();
    }
    list.addEventListener("click", function (e) { var t = e.target.closest("[role=tab]"); if (t) pick(t); });
    list.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(d.activeElement); if (i < 0) return;
      var n = e.key === "ArrowRight" || e.key === "ArrowDown" ? i + 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (n < 0 && e.key !== "ArrowLeft" && e.key !== "ArrowUp") return; e.preventDefault(); pick(tabs[(n + tabs.length) % tabs.length], true);
    });
    ind.style.transition = "none"; place(); requestAnimationFrame(function () { ind.style.transition = ""; });
    addEventListener("resize", place); if (d.fonts && d.fonts.ready) d.fonts.ready.then(place);
  });

  /* ---------- сборщик сообщения с показаниями ---------- */
  (function () {
    var f = $(".sms-form"); if (!f) return;
    var spans = {}, def = {}; $$(".bubble span").forEach(function (s) { spans[s.dataset.k] = s; def[s.dataset.k] = s.textContent; });
    var link = $("[data-sms]"), copy = $("[data-copy]");
    function text(strict) { return ["acc", "addr", "hv", "gv"].map(function (k) { var v = f.elements[k].value.trim().replace(/\s+/g, " "); return v || (strict ? "" : def[k]); }).filter(Boolean).join(" "); }
    function upd() {
      Object.keys(spans).forEach(function (k) { var v = f.elements[k].value.trim(); spans[k].textContent = v || def[k]; spans[k].classList.toggle("set", !!v); });
      link.href = "sms:+79144583961?body=" + encodeURIComponent(text(true));
    }
    f.addEventListener("input", function (e) { if (/^(acc|hv|gv)$/.test(e.target.name)) e.target.value = e.target.value.replace(/[^\d]/g, ""); upd(); });
    copy.addEventListener("click", function () {
      var t = text(true) || text(false), lab = $(".btn-t", copy);
      function done(ok) { lab.dataset.t = lab.textContent = ok ? "Скопировано" : "Не удалось"; setTimeout(function () { lab.dataset.t = lab.textContent = "Скопировать"; }, 1800); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { done(true); }, function () { done(false); }); else done(false);
    });
    upd();
  })();

  /* ---------- раскрывающиеся плитки оплаты (механика Expanding Cards, 21st.dev) ---------- */
  $$("[data-xp]").forEach(function (box) {
    var cards = $$(".xp-c", box);
    function on(c) { cards.forEach(function (x) { x.classList.toggle("is-on", x === c); }); }
    cards.forEach(function (c) {
      c.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") on(c); });
      c.addEventListener("focusin", function () { on(c); });
      c.addEventListener("click", function () { on(c); });
    });
  });

  /* ---------- калькулятор: тарифы для населения с 01.10.2026, ₽/м³ ---------- */
  (function () {
    var box = $("[data-calc]"); if (!box) return; var TW = 49.54, TS = 32.86;
    var w = box.querySelector("[name=w]"), s = box.querySelector("[name=s]"), sum = $("[data-sum]", box), f = $("[data-f]", box), tank = $(".tank", box);
    var fmt = function (n) { return n.toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    function upd() {
      var a = +w.value, b = +s.value, t = Math.round((a * TW + b * TS) * 100) / 100;
      $("[data-o=w]", box).textContent = a; $("[data-o=s]", box).textContent = b;
      sum.textContent = fmt(t); f.textContent = a + " м³ × 49,54 ₽ + " + b + " м³ × 32,86 ₽";
      tank.style.setProperty("--lv", Math.max(4, Math.min(96, (a + b) / 80 * 100)) + "%");
    }
    console.assert(Math.round((6 * TW + 10 * TS) * 100) === 62584, "calc self-check");
    box.addEventListener("input", upd); upd();
  })();

  /* ---------- кнопки: заливка из точки входа; подсветка карточек ---------- */
  d.addEventListener("pointerover", function (e) {
    var b = e.target.closest && e.target.closest(".btn"); if (!b || b.contains(e.relatedTarget)) return;
    var r = b.getBoundingClientRect(); b.style.setProperty("--bx", (e.clientX - r.left) + "px"); b.style.setProperty("--by", (e.clientY - r.top) + "px");
  });
  if (FINE) $$(".spot").forEach(function (el) { el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--x", (e.clientX - r.left) + "px"); el.style.setProperty("--y", (e.clientY - r.top) + "px"); }); el.addEventListener("pointerleave", function () { el.style.setProperty("--x", "-300px"); }); });

  /* ---------- демо-форма: состояние кнопки перед «отправкой» ---------- */
  $$("form[data-demo-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      if (f.dataset.go || calm()) return; e.preventDefault(); e.stopImmediatePropagation();
      var lab = $(".btn-t", f); f.classList.add("busy"); lab.dataset.t = lab.textContent = "Собираем обращение…";
      setTimeout(function () { f.dataset.go = 1; f.classList.remove("busy"); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true })); }, 700);
    }, true);
  });

  /* ---------- меню: бегунок под текущим разделом ---------- */
  (function () {
    var nav = $(".hdr nav"), links = $$('a[href^="#"]', nav), secs = links.map(function (a) { return $(a.hash); });
    function mark(a) { links.forEach(function (l) { l.classList.toggle("is-cur", l === a); }); if (a) { nav.style.setProperty("--rx", a.offsetLeft + "px"); nav.style.setProperty("--rw", a.offsetWidth + "px"); } else nav.style.setProperty("--rw", "0px"); }
    var io = new IntersectionObserver(function () {
      var mid = innerHeight * .4, cur = null; secs.forEach(function (s, i) { if (!s) return; var r = s.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = links[i]; }); mark(cur);
    }, { rootMargin: "-40% 0px -59% 0px" });
    secs.forEach(function (s) { s && io.observe(s); });
    var b = $("[data-burger]"); new MutationObserver(function () { root.classList.toggle("menu-open", b.getAttribute("aria-expanded") === "true"); }).observe(b, { attributes: true });
  })();

  /* ---------- ватерлиния: уровень = доля пройденной страницы ---------- */
  (function () {
    var wl = $(".wl"), tag = $(".wl-tag b"); if (!wl || A11Y) return; var last = -1, tick = false;
    function upd() {
      tick = false; var max = root.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0, pc = Math.round(p * 100);
      wl.style.transform = "translate3d(0," + ((1 - p) * (innerHeight - 16)).toFixed(1) + "px,0)";
      if (pc !== last) { last = pc; tag.textContent = pc; }
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd); upd();
  })();

  /* ---------- курсор: кольцо-рябь ---------- */
  (function () {
    if (!FINE || calm()) return; var c = $(".cur"), dot = $(".cur-dot", c), ring = $(".cur-ring", c), lab = $("b", ring);
    var x = 0, y = 0, rx = 0, ry = 0, id = 0, seen = false;
    function loop() { rx += (x - rx) * .2; ry += (y - ry) * .2; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; id = Math.abs(x - rx) + Math.abs(y - ry) > .3 ? requestAnimationFrame(loop) : 0; }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; rx = x; ry = y; root.classList.add("has-cur"); }
      dot.style.transform = "translate(" + x + "px," + y + "px)"; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, a = t.closest && t.closest("a,button,[role=tab],.xp-c,label"), ph = t.closest && t.closest("[data-cur-shape=photo]"), tx = a && a.closest("[data-cur]");
      var field = t.closest && t.closest("input,textarea,select");
      c.classList.toggle("is-off", !!field);
      c.classList.toggle("is-link", !!tx); c.classList.toggle("is-plain", !!a && !tx); c.classList.toggle("is-photo", !!ph && !a);
      c.classList.toggle("is-night", !!(t.closest && t.closest("[data-theme=night],.hero-r,.phone,.act--alarm,.xp-c.is-on")));
      lab.textContent = tx ? tx.dataset.cur : "";
    }, { passive: true });
    addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; var r = d.createElement("i"); r.className = "rip"; r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px"; d.body.appendChild(r); r.addEventListener("animationend", function () { r.remove(); }); });
    d.addEventListener("pointerleave", function () { c.classList.add("is-off"); }); d.addEventListener("pointerenter", function () { c.classList.remove("is-off"); });
  })();

  /* ---------- сцена «уровень воды по годам» ---------- */
  (function () {
    var sec = $("#history"), items = $$(".hist-list li", sec), n = items.length, rod = $(".hist-rod", sec), yrs = $(".hist-yrs", sec), yEl = $(".hist-year span", sec), water = $(".hist-water", sec);
    var LO = 14, HI = 74, cur = -1, st = null, btns = [], ticks = [];
    var lv = function (i) { return LO + (HI - LO) * i / (n - 1); };
    items.forEach(function (li, i) {
      var y = li.dataset.y, t = d.createElement("i"); t.dataset.y = y; rod.appendChild(t); ticks.push(t);
      var b = d.createElement("button"); b.type = "button"; b.textContent = y; b.setAttribute("aria-label", y + " год"); yrs.appendChild(b); btns.push(b);
      b.addEventListener("click", function () { go(i); });
    });
    function placeTicks() { /* деления стоят на тех же высотах, что и уровень воды */
      var pin = $(".hist-pin", sec).getBoundingClientRect(), r = rod.getBoundingClientRect(); if (!r.height) return;
      ticks.forEach(function (t, i) { var yy = pin.height * (1 - lv(i) / 100) - (r.top - pin.top); t.style.top = yy.toFixed(1) + "px"; });
    }
    function show(i) {
      if (i === cur) return; var dir = i > cur ? 1 : -1; cur = i;
      items.forEach(function (li, k) { li.classList.toggle("on", k === i); li.setAttribute("aria-hidden", k !== i); });
      ticks.forEach(function (t, k) { t.classList.toggle("on", k === i); });
      btns.forEach(function (b, k) { b.setAttribute("aria-current", k === i); });
      if (G && yEl) G.fromTo(yEl, { yPercent: 60 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .55, ease: "power3.out", overwrite: true, onStart: function () { yEl.textContent = items[i].dataset.y; } });
      else yEl.textContent = items[i].dataset.y;
    }
    function go(i) { i = Math.max(0, Math.min(n - 1, i)); if (!st) return show(i);
      var y = st.start + (st.end - st.start) * (i / (n - 1)); if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: .9 }); else scrollTo({ top: y, behavior: "smooth" }); }
    $$(".hn-b", sec).forEach(function (b) { b.addEventListener("click", function () { go(cur + +b.dataset.h); }); });
    sec.addEventListener("keydown", function (e) { if (!st) return; if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); } });

    function build() {
      var want = !!(G && window.ScrollTrigger && mqWide.matches && !calm());
      if (want === !!st) return;
      if (!want) { st.kill(); st = null; root.classList.remove("in-scene"); cur = -1; sec.classList.remove("is-scene"); items.forEach(function (li) { li.classList.remove("on"); li.removeAttribute("aria-hidden"); }); ScrollTrigger.refresh(); return; }
      sec.classList.add("is-scene"); placeTicks(); show(0);
      st = ScrollTrigger.create({ trigger: $(".hist-pin", sec), start: "top top", end: "+=" + (n - 1) * 85 + "%", pin: true, scrub: true, anticipatePin: 1,
        onRefresh: placeTicks, onToggle: function (s) { root.classList.toggle("in-scene", s.isActive); },
        onUpdate: function (s) { var p = s.progress; water.style.setProperty("--lv", (lv(0) + (lv(n - 1) - lv(0)) * p).toFixed(2) + "%"); show(Math.round(p * (n - 1))); } });
      water.style.setProperty("--lv", lv(0) + "%");
    }
    d.addEventListener("vc:go", build); mqWide.addEventListener("change", build); mqMotion.addEventListener("change", build);
  })();

  /* ---------- GSAP: вход первого экрана, параллакс, шкала месяца ---------- */
  function motion() {
    d.dispatchEvent(new Event("vc:go"));
    if (!G || calm()) return;
    if (window.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin); if (window.SplitText) G.registerPlugin(SplitText);
    var first = !root.classList.contains("seen"), delay = first ? .85 : .1;
    var tl = G.timeline({ delay: delay, defaults: { ease: "power3.out" } });
    var h1 = $(".h1"), split = window.SplitText ? new SplitText(h1, { type: "lines", mask: "lines" }) : null;
    tl.from(".hero-ph img", { scale: 1.16, duration: 2.2, ease: "power2.out" }, 0)
      .from(".hero-r", { clipPath: "inset(0 0 0 100%)", duration: 1.2, ease: "power4.inOut", clearProps: "clipPath" }, 0)
      .from(".eyebrow", { y: 16, opacity: 0, duration: .6 }, .15)
      .from(split ? split.lines : h1, { yPercent: 110, duration: 1, stagger: .09 }, .25)
      .from(".hero .lead", { y: 18, opacity: 0, duration: .7 }, .65)
      .from(".act", { y: 34, opacity: 0, duration: .8, stagger: .08, clearProps: "transform,opacity" }, .8)
      .from(".hero-news", { yPercent: 100, duration: 1, ease: "power4.out" }, .9)
      .from(".hw-line", window.DrawSVGPlugin ? { drawSVG: "0%", duration: 1.4, ease: "power2.inOut" } : { opacity: 0 }, 1.1)
      .from(".hn li", { y: 14, opacity: 0, duration: .6, stagger: .08 }, 1.5)
      .from(".hero-ph figcaption", { opacity: 0, x: -10, duration: .5 }, 1.7);
    /* тихая жизнь: фото чуть следует за мышью */
    if (FINE) { var img = $(".hero-ph img"), qx = G.quickTo(img, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(img, "y", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -14); qy((e.clientY / innerHeight - .5) * -10); }); }
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      G.from(".month-scale i", { scaleY: 0, duration: .6, stagger: .02, ease: "back.out(2)", scrollTrigger: { trigger: ".month", start: "top 85%" } });
      G.to(".hero-ph img", { yPercent: 6, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      $$("[data-par]").forEach(function (im) { G.fromTo(im, { yPercent: -5, scale: 1.1 }, { yPercent: 5, scale: 1.1, ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } }); });
      G.from(".alarm-n", { yPercent: 30, opacity: 0, duration: 1.1, ease: "power4.out", scrollTrigger: { trigger: ".alarm", start: "top 70%" } });
    });
  }
  if (d.readyState === "complete") motion(); else addEventListener("load", motion);
})();
