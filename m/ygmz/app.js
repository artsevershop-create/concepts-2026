/* Якутский гормолзавод: кольцо линеек вокруг упаковки, молочный дождик, курсор-капля. Зависит от kit.js (window.KIT), GSAP — необязателен. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqMotion = matchMedia("(prefers-reduced-motion: reduce)"), mqWide = matchMedia("(min-width:901px)"), mqFine = matchMedia("(hover:hover) and (pointer:fine)");
  var G = window.gsap, clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var still = function () { return mqMotion.matches || K.still; };
  try { sessionStorage.setItem("yg-seen", "1"); } catch (e) {}

  /* ── вход первого экрана ── */
  (function hero() {
    var seen = root.classList.contains("seen"), t0 = seen ? .1 : .75;
    if (!G || mqMotion.matches) { root.classList.add("go"); return; }
    var tl = G.timeline({ delay: t0, defaults: { ease: "power3.out" }, onStart: function () { root.classList.add("go"); } });
    tl.fromTo(".hero .splash", { opacity: 0, scale: .72 }, { opacity: 1, scale: 1, duration: 1.3, ease: "power2.out", immediateRender: true }, 0)
      .fromTo(".hero .pack", { opacity: 0, yPercent: 16, scale: .9, rotate: -4 }, { opacity: 1, yPercent: 0, scale: 1, rotate: 0, duration: 1.2, immediateRender: true }, 0)
      .fromTo(".h1 .ln>span", { yPercent: 110, opacity: 1 }, { yPercent: 0, duration: 1, stagger: .09, immediateRender: true }, .1)
      .fromTo(".hero .kicker", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .7, immediateRender: true }, .15)
      .fromTo(".hero .slogan", { opacity: 1, clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power2.inOut", immediateRender: true }, .7)
      .fromTo(".hero .lead,.hero-cta,.hero-facts", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .8, stagger: .1, immediateRender: true }, .9)
      .fromTo(".hero .fl", { opacity: 0, scale: .6, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: .9, stagger: .12, ease: "back.out(1.6)", immediateRender: true }, .8);
    /* тихая жизнь: упаковки чуть плавают и следуют за мышью */
    var packs = $$(".hero-pack img:not(.splash)"), box = $(".hero-pack");
    packs.forEach(function (im, i) { G.to(im, { y: "+=" + (8 + i * 3), duration: 3.2 + i * .7, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 2.4 + i * .3 }); });
    if (mqFine.matches) {
      var qx = packs.map(function (im) { return G.quickTo(im, "x", { duration: .9, ease: "power3" }); });
      $(".hero").addEventListener("pointermove", function (e) {
        var r = box.getBoundingClientRect(), nx = (e.clientX - r.left - r.width / 2) / r.width;
        packs.forEach(function (im, i) { qx[i](nx * (+im.dataset.depth || 8)); });
      });
    }
  })();

  /* ── молочный дождик: капли на canvas, спят вне экрана ── */
  (function rain() {
    var c = $(".rain"); if (!c || !c.getContext || !K.raf) return;
    var x = c.getContext("2d"), W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), drops = [];
    function size() { W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function mk(any) { return { x: Math.random() * W, y: any ? Math.random() * H : -20, r: 2 + Math.random() * 3.5, v: .035 + Math.random() * .05, a: .35 + Math.random() * .5 }; }
    size(); addEventListener("resize", size);
    for (var i = 0; i < (W < 700 ? 22 : 46); i++) drops.push(mk(true));
    K.raf(c, function (t, dt) {
      x.clearRect(0, 0, W, H);
      drops.forEach(function (p, i) {
        p.y += p.v * dt; if (p.y > H + 20) drops[i] = p = mk(false);
        x.globalAlpha = p.a; x.fillStyle = "#fffdf8"; x.strokeStyle = "rgba(10,76,139,.28)"; x.lineWidth = 1;
        x.beginPath(); x.moveTo(p.x, p.y - p.r * 2.4); x.quadraticCurveTo(p.x + p.r * 1.5, p.y, p.x, p.y + p.r); x.quadraticCurveTo(p.x - p.r * 1.5, p.y, p.x, p.y - p.r * 2.4); x.fill(); x.stroke();
      });
      x.globalAlpha = 1;
    });
  })();

  /* ── лента-этикетка ── */
  (function tape() {
    var t = $(".tape"), run = $(".tape-run"); if (!t) return;
    var items = $$(".tape-src li").map(function (li) { return "<span>" + li.innerHTML + "</span>"; }).join("");
    run.innerHTML = items + items + items + items; t.classList.add("live");
  })();

  /* ── кнопки: точка входа мыши; карточки: подсветка ── */
  d.addEventListener("pointerover", function (e) {
    var b = e.target.closest && e.target.closest(".btn"); if (!b || b.contains(e.relatedTarget)) return;
    var r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px");
  });
  $$(".spot").forEach(function (el) {
    el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--mx", e.clientX - r.left + "px"); el.style.setProperty("--my", e.clientY - r.top + "px"); });
  });

  /* ── переключатели с бегунком (вид каталога, тема формы) ── */
  function thumb(seg) {
    var on = $("button.on", seg) || ($("input:checked", seg) || {}).nextElementSibling, th = $(".seg-thumb", seg); if (!on || !th) return;
    th.style.width = on.offsetWidth + "px"; th.style.setProperty("--tx", on.offsetLeft + "px"); th.style.top = on.offsetTop + "px"; th.style.bottom = "auto"; th.style.height = on.offsetHeight + "px";
  }
  $$(".seg").forEach(function (seg) { thumb(seg); seg.addEventListener("change", function () { thumb(seg); }); });
  addEventListener("resize", function () { $$(".seg").forEach(thumb); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { $$(".seg").forEach(thumb); });

  /* ── СЦЕНА: кольцо линеек вокруг упаковки ── */
  (function ring() {
    var sec = $(".prod"), stage = $(".ring"), lines = $$(".line"), N = lines.length; if (!sec || !N) return;
    var cnt = $(".panel-count b"), cards = [], pos = 0, open = 0, act = -1, geo = null, pinned = false, tw = null, OPEN = .1, REST = .6;
    lines.forEach(function (li, i) {
      var im = d.createElement("img"); im.className = "line-i"; im.src = li.dataset.pic; im.alt = ""; im.loading = "lazy"; im.width = im.height = 84; li.insertBefore(im, li.firstChild);
      var b = d.createElement("button"); b.type = "button"; b.className = "rc"; b.dataset.cur = "Выбрать";
      b.innerHTML = '<img src="' + li.dataset.pic + '" alt="" loading="lazy" width="140" height="140"><span>' + li.dataset.short + "</span>";
      b.setAttribute("aria-label", $(".line-t", li).textContent); b.tabIndex = -1;
      b.addEventListener("click", function () { if (!moved) go(i); });
      stage.appendChild(b); cards.push(b);
    });
    function measure() {
      var W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) { geo = null; return; }
      var cw = clamp(W * .22, 82, 158), R = Math.min(W / 2 - cw * .3, H * .5, 340), lift = R * .38, cy = H * .57, ph = Math.min(cy - 4, R * 1.5);
      geo = { R: R, lift: lift };
      stage.style.setProperty("--cy", cy + "px"); stage.style.setProperty("--rr", R + "px"); stage.style.setProperty("--lift", lift + "px"); stage.style.setProperty("--cw", cw + "px"); stage.style.setProperty("--ph", ph + "px");
    }
    /* проекция без preserve-3d: одинаково во всех движках; дальние карточки уходят за упаковку */
    function render() {
      if (!geo) return;
      var step = Math.PI * 2 / N, o = open;
      for (var i = 0; i < N; i++) {
        var a = (i - pos) * step, sx = Math.sin(a), cz = Math.cos(a), depth = (cz + 1) / 2;
        var s = (.56 + .52 * depth) * (.35 + .65 * o), x = sx * geo.R * o * (.86 + .14 * depth), y = cz * geo.lift * o - (1 - o) * geo.R * .45;
        var c = cards[i]; c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) scale(" + s.toFixed(3) + ")";
        c.style.zIndex = cz >= 0 ? 30 + Math.round(cz * 10) : 10 + Math.round(cz * 10); c.style.opacity = (o * (.5 + .5 * depth)).toFixed(2);
      }
      stage.style.setProperty("--open", o.toFixed(3));
      var n = ((Math.round(pos) % N) + N) % N;
      if (n !== act) {
        act = n; lines.forEach(function (l, i) { l.classList.toggle("on", i === n); }); cards.forEach(function (c, i) { c.classList.toggle("on", i === n); c.setAttribute("aria-current", i === n ? "true" : "false"); });
        if (cnt) cnt.textContent = n + 1;
      }
    }
    /* прокрутка → прогресс: раскрытие веером, потом по одной линейке с «плато» */
    function fromScroll() {
      if (!pinned) return;
      var r = sec.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight), 0, 1);
      open = clamp(p / OPEN, 0, 1); open = open * open * (3 - 2 * open);
      var u = clamp((p - OPEN) / (1 - OPEN), 0, 1) * N, idx = Math.min(N - 1, Math.floor(u)), f = u - idx, m = clamp((f - REST) / (1 - REST), 0, 1);
      pos = idx === N - 1 ? idx : idx + m * m * (3 - 2 * m); render();
    }
    function yFor(i) { var top = sec.getBoundingClientRect().top + scrollY, span = sec.offsetHeight - innerHeight; return top + span * (OPEN + (1 - OPEN) * (i + REST * .5) / N); }
    function go(i) {
      i = clamp(i, 0, N - 1); stage.classList.add("used");
      if (pinned) { var y = yFor(i); if (K.lenis) K.lenis.scrollTo(y, { duration: .9 }); else scrollTo({ top: y, behavior: "smooth" }); return; }
      if (tw) tw.kill();
      if (G && !still()) { var st = { v: pos }; tw = G.to(st, { v: i, duration: .8, ease: "power3.out", onUpdate: function () { pos = st.v; render(); } }); }
      else { pos = i; render(); }
    }
    function mode() {
      var ringView = sec.dataset.view === "ring", pin = ringView && mqWide.matches && !mqMotion.matches;
      if (pin !== pinned) { pinned = pin; sec.classList.toggle("pinned", pin); }
      if (!ringView) return;
      measure();
      if (pinned) fromScroll(); else { pos = Math.round(pos); if (open < 1 && (still() || seen)) open = 1; render(); }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }
    var seen = false, tick = false;
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; fromScroll(); }); } }, { passive: true });
    addEventListener("resize", mode); mqWide.addEventListener("change", mode); mqMotion.addEventListener("change", mode); d.addEventListener("kit:still", mode);
    /* без закрепления кольцо раскрывается один раз при появлении */
    new IntersectionObserver(function (es, io) {
      if (!es[0].isIntersecting) return; io.disconnect(); seen = true; if (pinned) return;
      if (G && !still()) { var st = { v: open }; G.to(st, { v: 1, duration: 1.2, ease: "power3.out", onUpdate: function () { if (!pinned) { open = st.v; render(); } } }); } else { open = 1; render(); }
    }, { threshold: .35 }).observe(stage);
    /* ручное управление: кнопки, стрелки, перетаскивание */
    $$("[data-go]", sec).forEach(function (b) { b.addEventListener("click", function () { go(act + (+b.dataset.go)); }); });
    stage.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { go(act + 1); e.preventDefault(); } if (e.key === "ArrowLeft") { go(act - 1); e.preventDefault(); } });
    var down = false, moved = false, x0 = 0, p0 = 0;
    stage.addEventListener("pointerdown", function (e) { if (e.button) return; down = true; moved = false; x0 = e.clientX; p0 = pos; if (tw) tw.kill(); });
    addEventListener("pointermove", function (e) {
      if (!down) return; var dx = e.clientX - x0; if (Math.abs(dx) > 8) { moved = true; stage.classList.add("drag", "used"); }
      if (moved && !pinned && geo) { pos = clamp(p0 - dx / (geo.R * .75), -.3, N - .7); render(); }
    });
    addEventListener("pointerup", function (e) {
      if (!down) return; down = false; stage.classList.remove("drag"); if (!moved) return;
      var dx = e.clientX - x0; go(pinned ? act + (dx < -40 ? 1 : dx > 40 ? -1 : 0) : Math.round(pos)); setTimeout(function () { moved = false; }, 0);
    });
    addEventListener("pointercancel", function () { if (down) { down = false; stage.classList.remove("drag"); go(Math.round(pos)); } });
    /* «Кольцо / Список» */
    function view(v) {
      sec.dataset.view = v; $$(".seg button", sec).forEach(function (b) { var on = b.dataset.view === v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      thumb($(".seg", sec)); mode();
      if (v === "list") { var y = sec.getBoundingClientRect().top + scrollY; if (K.lenis) K.lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y); }
    }
    $$("[data-view]", sec).forEach(function (b) { if (b !== sec) b.addEventListener("click", function () { view(b.dataset.view); }); });
    mode(); d.addEventListener("kit:ready", mode); addEventListener("load", mode);
    window.YG = { go: go, view: view, state: function () { return { pos: pos, open: open, act: act, pinned: pinned }; }, yFor: yFor };
  })();

  /* ── грузовик едет от завода к магазину вместе с прокруткой ── */
  (function road() {
    var road = $(".road"), truck = $(".road-truck"); if (!road) return;
    function upd() {
      var r = road.getBoundingClientRect(), p = mqMotion.matches ? .62 : clamp((innerHeight - r.top) / (innerHeight * .9 + r.height), 0, 1);
      truck.style.setProperty("--tx", ((road.clientWidth - truck.clientWidth) * p).toFixed(1) + "px");
    }
    var tick = false; addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; upd(); }); } }, { passive: true });
    addEventListener("resize", upd); truck.addEventListener("load", upd); upd();
  })();

  /* ── история: кнопки и перетаскивание мышью ── */
  (function hist() {
    var row = $(".hist-row"); if (!row) return;
    $$("[data-h]").forEach(function (b) { b.addEventListener("click", function () { row.scrollBy({ left: +b.dataset.h * Math.min(row.clientWidth * .8, 700), behavior: mqMotion.matches ? "auto" : "smooth" }); }); });
    var down = false, x0 = 0, s0 = 0;
    row.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button) return; down = true; x0 = e.clientX; s0 = row.scrollLeft; });
    addEventListener("pointermove", function (e) { if (!down) return; if (Math.abs(e.clientX - x0) > 4) row.classList.add("drag"); row.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener("pointerup", function () { down = false; row.classList.remove("drag"); });
  })();

  /* ── прогресс чтения, бегунок меню, тема шапки ── */
  (function chrome() {
    var bar = $(".progress i"), links = $$('.nav a[href^="#"]'), runner = $(".runner"), nav = $(".nav");
    var secs = links.map(function (a) { return $(a.hash); }), cur = null, tick = false;
    function upd() {
      tick = false; var max = root.scrollHeight - innerHeight; if (bar) bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0).toFixed(4) + ")";
      var hit = null; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) hit = links[i]; });
      if (hit !== cur) {
        cur = hit; links.forEach(function (a) { a.classList.toggle("cur-sec", a === hit); if (a === hit) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
        if (hit) { runner.style.setProperty("--rx", hit.offsetLeft + 13 + "px"); runner.style.setProperty("--rw", (hit.offsetWidth - 26) / 20); }
        runner.classList.toggle("on", !!hit);
      }
      var h = $(".hdr"); root.classList.toggle("on-dark-page", !!h && h.classList.contains("on-dark"));
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  })();

  /* ── демо-форма: состояния кнопки ── */
  $$("form[data-demo-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      if (!f.checkValidity()) { e.preventDefault(); e.stopImmediatePropagation(); f.reportValidity(); }
    }, true);
  });

  /* ── курсор-капля: точка с инерцией, наклон по движению, подпись над ссылками ── */
  (function cursor() {
    var c = $(".cur"); if (!c || !mqFine.matches || mqMotion.matches) return;
    var tag = $(".cur-tag"), drop = $(".cur-drop"), x = -100, y = -100, tx = -100, ty = -100, id = 0, on = false;
    function loop() {
      var dx = tx - x, dy = ty - y; x += dx * .28; y += dy * .28;
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)"; drop.style.setProperty("--tilt", clamp(dx * 1.6, -40, 40).toFixed(1) + "deg");
      id = Math.abs(dx) + Math.abs(dy) > .15 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; tx = e.clientX; ty = e.clientY;
      if (!on) { on = true; x = tx; y = ty; root.classList.add("cur-on"); }
      c.classList.remove("is-out"); if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest && e.target.closest("[data-cur],a,button,label"), txt = t && (t.dataset.cur || (t.closest("[data-cur]") || {}).dataset && t.closest("[data-cur]").dataset.cur || "");
      c.classList.toggle("is-on", !!t); tag.textContent = txt || ""; tag.style.display = txt ? "" : "none";
    });
    addEventListener("pointerdown", function () { c.classList.add("is-down"); }); addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    root.addEventListener("pointerleave", function () { c.classList.add("is-out"); });
    mqMotion.addEventListener("change", function () { if (mqMotion.matches) root.classList.remove("cur-on"); });
  })();
})();

/* ── доработка: маршрут доставки, наклон упаковок, прогресс истории, уход первого экрана ── */
(function () {
  "use strict";
  var d = document, K = window.KIT || {}, G = window.gsap, mqMotion = matchMedia("(prefers-reduced-motion: reduce)");
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  /* маршрут: линия дорисовывается, грузовик едет по ней, остановки загораются; всё от прокрутки */
  (function route() {
    var box = $(".route"); if (!box) return;
    var base = $(".route-base", box), done = $(".route-done", box), truck = $(".route-truck", box), stops = $$(".stop", box), len = 0, last = -1, far = 0;
    function build() {
      var W = box.clientWidth, H = box.clientHeight; if (!W) return;
      var dd = "M" + (W - 12) + " " + (H * .62) + " C " + (W * .78) + " " + (H * .05) + ", " + (W * .62) + " " + (H * .98) + ", " + (W * .5) + " " + (H * .6) + " S " + (W * .2) + " " + (H * .12) + ", 12 " + (H * .5);
      base.setAttribute("d", dd); done.setAttribute("d", dd); len = done.getTotalLength(); done.style.strokeDasharray = len;
      stops.forEach(function (s) { var p = done.getPointAtLength(len * (+s.style.getPropertyValue("--at"))); s.style.setProperty("--sx", p.x + "px"); s.style.setProperty("--sy", p.y + "px"); });
      last = -1; upd();
    }
    function upd() {
      if (!len) return; var r = box.getBoundingClientRect();
      var p = mqMotion.matches || K.still ? 1 : clamp((innerHeight * .92 - r.top) / (innerHeight * .62), 0, 1);
      p = Math.max(p, far); far = p; /* только вперёд: прокрутка вверх не гонит машину задом */
      if (Math.abs(p - last) < .002) return; last = p;
      var at = len * p, pt = done.getPointAtLength(at), p2 = done.getPointAtLength(Math.min(len, at + 8)), p1 = done.getPointAtLength(Math.max(0, at - 8));
      var tw = truck.clientWidth, th = truck.clientHeight || tw * .62, rot = clamp(Math.atan2(p1.y - p2.y, p1.x - p2.x) * 57.3, -14, 14);
      done.style.strokeDashoffset = len - at;
      truck.style.setProperty("--tx", clamp(pt.x - tw * .5, 0, box.clientWidth - tw).toFixed(1) + "px"); truck.style.setProperty("--ty", (pt.y - th * .93).toFixed(1) + "px"); truck.style.setProperty("--rot", rot.toFixed(1) + "deg");
      stops.forEach(function (s) { s.classList.toggle("on", p >= +s.style.getPropertyValue("--at") - .03); });
    }
    var tick = false; addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; upd(); }); } }, { passive: true });
    addEventListener("resize", build); truck.addEventListener("load", build); mqMotion.addEventListener("change", function () { last = -1; upd(); }); d.addEventListener("kit:still", function () { last = -1; upd(); }); build();
  })();

  /* упаковки детского молока наклоняются за курсором */
  $$(".kcard").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || mqMotion.matches) return; var r = c.getBoundingClientRect();
      c.style.setProperty("--ry", (((e.clientX - r.left) / r.width - .5) * 16).toFixed(1) + "deg"); c.style.setProperty("--rx", (((e.clientY - r.top) / r.height - .5) * -10).toFixed(1) + "deg");
    });
    c.addEventListener("pointerleave", function () { c.style.setProperty("--ry", "0deg"); c.style.setProperty("--rx", "0deg"); });
  });

  /* история: полоска показывает, сколько пролистано */
  (function histBar() {
    var row = $(".hist-row"), bar = $(".hist-bar"); if (!row || !bar) return;
    function upd() { var max = row.scrollWidth - row.clientWidth; bar.style.setProperty("--hp", (max > 0 ? .08 + .92 * row.scrollLeft / max : 1).toFixed(3)); }
    row.addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
  })();

  /* первый экран уходит мягко, фото рецептов выравнивается — только на широких экранах */
  if (G && window.ScrollTrigger && !mqMotion.matches && matchMedia("(min-width:901px)").matches) {
    G.to(".hero-pack", { yPercent: 14, scale: .9, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    G.to(".hero-copy", { yPercent: -10, opacity: .25, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true } });
    G.fromTo(".rec-photo", { rotate: -6 }, { rotate: 2, ease: "none", scrollTrigger: { trigger: ".rec", start: "top bottom", end: "bottom top", scrub: true } });
  }
})();

/* плашка kit говорит, что все фото с сайта компании — здесь это не так */
(function () { var s = document.querySelector(".kit-bar span"); if (s) s.textContent = "Дизайн-концепция, не официальный сайт компании. Тексты и фото продукции взяты с действующего сайта, всплеск молока и небо сгенерированы нейросетью, формы не отправляются."; })();

/* видео всплеска: только широкий экран с движением; спит вне экрана, на скрытой вкладке и по кнопке «Остановить анимацию» */
(function () {
  var v = document.querySelector(".splash-v"), K = window.KIT || {}; if (!v) return;
  var wide = matchMedia("(min-width:901px)"), calm = matchMedia("(prefers-reduced-motion: reduce)"), seen = true;
  function sync() {
    var want = wide.matches && !calm.matches;
    if (!want) { v.pause(); v.classList.remove("on"); return; }
    if (!v.firstChild) { ["webm", "mp4"].forEach(function (t) { var s = document.createElement("source"); s.src = "img/gen-splash." + t; s.type = "video/" + t; v.appendChild(s); }); v.muted = true; v.load(); }
    if (seen && !document.hidden && !K.still) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
  }
  v.addEventListener("playing", function () { v.classList.add("on"); });
  new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; sync(); }).observe(document.querySelector(".hero"));
  wide.addEventListener("change", sync); calm.addEventListener("change", sync); document.addEventListener("visibilitychange", sync); document.addEventListener("kit:still", sync);
  setTimeout(sync, 1800); /* после входа: сначала раскрывается картинка */
})();
