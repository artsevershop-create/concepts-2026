/* Камчаттралфлот — «кино о море»: кадры по прокрутке + лента миниатюр, курсор-буй, сутки завода, титры оснащения */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {}, G = window.gsap;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  if (G && window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
  if (G && window.DrawSVGPlugin) G.registerPlugin(DrawSVGPlugin);
  if (G && window.SplitText) G.registerPlugin(SplitText);
  function go(y) { if (K.lenis) K.lenis.scrollTo(y, { duration: 1.3 }); else scrollTo({ top: y, behavior: mqR.matches ? "auto" : "smooth" }); }

  /* ---------- ФИЛЬМ ---------- */
  var film = $(".film"), frames = $$(".fr", film), thumbs = $$(".th", film), N = frames.length;
  var kEl = $("[data-k]", film), chEl = $("[data-chname]", film), tcEl = $("[data-tc]", film);
  var L = 0, top0 = 0, live = false, lastW = 0, lastH = 0, st = { k: -1, o: -1, cap: -1, cur: -1 }, snapT = 0, snapping = false;
  var A = .5; // доля сегмента, когда кадр стоит («плато» под субтитр)
  function measure(force) {
    var w = innerWidth, h = root.clientHeight;
    if (!force && w === lastW && Math.abs(h - lastH) < 120) { top0 = film.getBoundingClientRect().top + scrollY; return; }
    lastW = w; lastH = h; L = h * .85;
    if (live) film.style.height = Math.round(h + (N - 1 + .6) * L) + "px";
    top0 = film.getBoundingClientRect().top + scrollY;
  }
  function setLive(on) {
    live = on; film.classList.toggle("is-live", on);
    if (!on) { film.style.height = ""; frames.forEach(function (f) { f.classList.add("cap-on", "vis"); f.classList.remove("mask"); f.style.removeProperty("--o"); var im = $("img", f); im.style.removeProperty("--kb"); }); return; }
    frames.forEach(function (f) { f.classList.remove("cap-on", "vis", "mask"); });
    st = { k: -1, o: -1, cap: -1, cur: -1 }; measure(true); render();
  }
  function render() {
    if (!live) return;
    var y = scrollY - top0, f = clamp(y / L, 0, N - 1 + .6), k = Math.min(Math.floor(f), N - 1), t = f - k;
    var o = k < N - 1 ? ease(clamp((t - A) / (1 - A), 0, 1)) : 0;
    o = Math.round(o * 200) / 200;
    if (k !== st.k || o !== st.o) {
      frames.forEach(function (fr, i) {
        var vis = i === k || (i === k + 1 && o > 0);
        fr.classList.toggle("vis", vis); fr.classList.toggle("mask", i === k + 1 && o > 0 && o < 1);
        if (i === k + 1) fr.style.setProperty("--o", o);
      });
      st.k = k; st.o = o;
    }
    var im = frames[k].querySelector("img"); im.style.setProperty("--kb", (1.09 - .07 * clamp(t, 0, 1)).toFixed(4));
    if (k + 1 < N && o > 0) frames[k + 1].querySelector("img").style.setProperty("--kb", (1.12 - .03 * o).toFixed(4));
    var cap = o >= .8 ? k + 1 : (t < .42 || k === N - 1 ? k : -1);
    if (cap !== st.cap) { frames.forEach(function (fr, i) { fr.classList.toggle("cap-on", i === cap); }); st.cap = cap; }
    var cur = o > .5 ? k + 1 : k;
    if (cur !== st.cur) {
      thumbs.forEach(function (b, i) { b.setAttribute("aria-current", i === cur ? "true" : "false"); b.style.setProperty("--p", i < cur ? 1 : 0); });
      kEl.textContent = String(cur + 1).padStart(2, "0"); chEl.textContent = frames[cur].dataset.ch; st.cur = cur;
    }
    thumbs[cur].style.setProperty("--p", clamp(cur === k ? t / A : 0, 0, 1).toFixed(3));
    var s = f * 8, fr24 = Math.floor((s % 1) * 24), ss = Math.floor(s) % 60, mm = Math.floor(s / 60);
    tcEl.textContent = "00:" + String(mm).padStart(2, "0") + ":" + String(ss).padStart(2, "0") + ":" + String(fr24).padStart(2, "0");
  }
  function frameY(i) { return top0 + i * L + (i ? .04 * L : 0); }
  function snap() {
    if (!live || snapping) return;
    var y = scrollY - top0; if (y <= 0 || y >= (N - 1) * L) return;
    var f = y / L, k = Math.floor(f), t = f - k; if (t <= A + .02) return;
    var o = ease((t - A) / (1 - A)); snapping = true; go(frameY(o < .5 ? k : k + 1)); setTimeout(function () { snapping = false; }, 1400);
  }
  var holdT = 0; // переход по клику не перебиваем доводкой
  d.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('a[href^="#"],.th')) { snapping = true; clearTimeout(holdT); holdT = setTimeout(function () { snapping = false; }, 1700); } }, true);
  thumbs.forEach(function (b, i) {
    b.addEventListener("click", function () { if (live) go(frameY(i)); else frames[i].scrollIntoView({ behavior: mqR.matches ? "auto" : "smooth" }); });
    b.addEventListener("keydown", function (e) {
      var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: N - 1 }[e.key]; if (j === undefined) return;
      e.preventDefault(); j = clamp(j, 0, N - 1); thumbs.forEach(function (x, n) { x.tabIndex = n === j ? 0 : -1; }); thumbs[j].focus(); thumbs[j].click();
    });
  });
  var tick = false;
  addEventListener("scroll", function () {
    if (!tick) { tick = true; requestAnimationFrame(function () { tick = false; render(); prog(); }); }
    clearTimeout(snapT); snapT = setTimeout(snap, 180);
  }, { passive: true });
  addEventListener("resize", function () { measure(false); render(); });
  setLive(!mqR.matches);
  mqR.addEventListener("change", function () { setLive(!mqR.matches); });
  addEventListener("load", function () { measure(true); render(); if (window.ScrollTrigger) ScrollTrigger.refresh(); });

  /* прогресс чтения */
  var pb = $(".progress i");
  function prog() { d.body.classList.toggle("in-film", scrollY < top0 + film.offsetHeight - innerHeight * .6); var m = root.scrollHeight - innerHeight; pb.style.transform = "scaleX(" + (m > 0 ? scrollY / m : 0).toFixed(4) + ")"; }
  prog();

  /* ---------- вход: каше раскрывается, титр собирается ---------- */
  (function intro() {
    var seen = root.classList.contains("seen"); try { sessionStorage.setItem("ktf-seen", 1); } catch (e) {}
    if (!G || mqR.matches) return;
    var f0 = frames[0], cap = $(".cap--title", f0), pic = $("picture", f0);
    film.classList.add("intro");
    var tl = G.timeline({ defaults: { ease: "expo.out" }, onComplete: function () { film.classList.remove("intro");  } });
    if (!seen) {
      tl.fromTo(".curtain img", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, ease: "power2.out" })
        .to(".curtain img", { opacity: 0, duration: .25, ease: "power2.in" }, .55)
        .to(".cb--t", { yPercent: -100, duration: 1, ease: "expo.inOut" }, .6)
        .to(".cb--b", { yPercent: 100, duration: 1, ease: "expo.inOut" }, .6)
        .set(".curtain", { display: "none" });
    }
    var at = seen ? 0 : .75;
    tl.fromTo(pic, { scale: 1.2, filter: "brightness(.35)" }, { scale: 1, filter: "brightness(1)", duration: 2.2, ease: "power3.out", clearProps: "filter" }, at);
    var h1 = $(".title", cap), lines = null;
    if (window.SplitText) { try { lines = new SplitText(h1, { type: "lines", mask: "lines", linesClass: "ln" }).lines; } catch (e) {} }
    tl.from($(".kicker", cap), { opacity: 0, y: 14, duration: .8 }, at + .35)
      .from(lines || h1, { yPercent: 110, opacity: lines ? 1 : 0, duration: 1.1, stagger: .1 }, at + .45)
      .from($(".lead", cap), { opacity: 0, y: 18, duration: .9 }, at + .95)
      .from($$(".acts .btn", cap), { opacity: 0, y: 18, duration: .8, stagger: .08 }, at + 1.1)
      .fromTo($(".strip", film), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, clearProps: "opacity,transform" }, at + 1.2)
      .fromTo([$(".skipfilm"), $(".hud--top")], { opacity: 0 }, { opacity: function (i, el) { return el.classList.contains("hud--top") ? .8 : 1; }, duration: .8, clearProps: "opacity" }, at + 1.5);
    if (FINE) { // тихая жизнь: кадр чуть смещается за мышью
      var qx = G.quickTo(pic, "x", { duration: 1.2, ease: "power3.out" }), qy = G.quickTo(pic, "y", { duration: 1.2, ease: "power3.out" });
      film.addEventListener("pointermove", function (e) { if (st.k > 0) return; qx((e.clientX / innerWidth - .5) * -14); qy((e.clientY / innerHeight - .5) * -10); });
    }
  })();

  /* ---------- курсор-буй: качается на месте, кренится по скорости, круги по воде при клике ---------- */
  (function cursor() {
    var c = $(".cur"); if (!FINE || mqR.matches || !c) return;
    root.classList.add("cur-on");
    var buoy = $(".cur-buoy", c), lab = $(".cur-label", c);
    var mx = -100, my = -100, x = -100, y = -100, vx = 0, tilt = 0, id = 0, idle = 0, t = 0;
    function loop(now) {
      id = requestAnimationFrame(loop); t = now / 1000;
      var nx = x + (mx - x) * .2, ny = y + (my - y) * .2; vx = nx - x; x = nx; y = ny;
      tilt += (clamp(vx * 1.6, -30, 30) - tilt) * .12;
      var bob = Math.sin(t * 2.2) * 2.2, roll = Math.sin(t * 1.7) * 5;
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      buoy.style.transform = "translateY(" + bob.toFixed(2) + "px) rotate(" + (tilt + roll).toFixed(2) + "deg)";
      if (Math.abs(mx - x) + Math.abs(my - y) < .3 && now - idle > 3000) { cancelAnimationFrame(id); id = 0; }
    }
    function wake() { idle = performance.now(); if (!id) id = requestAnimationFrame(loop); }
    addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY; c.classList.remove("is-hide"); wake();
      var el = e.target;
      c.classList.toggle("on-light", !el.closest || !el.closest("[data-theme=night]"));
    }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var a = e.target.closest && e.target.closest("[data-cur],a,button,[role=tab]");
      var txt = a && a.getAttribute("data-cur");
      c.classList.toggle("has-label", !!txt); if (txt) lab.textContent = txt;
      buoy.style.scale = a && !txt ? "1.2" : "";
    });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
    addEventListener("pointerdown", function () { c.classList.remove("rip"); void c.offsetWidth; c.classList.add("rip"); wake(); });
  })();

  /* кнопки: заливка из точки входа */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); b.style.setProperty("--d", (Math.max(r.width, r.height) * 2.6) + "px"); });
  });

  /* бегунок меню по текущему разделу */
  (function menu() {
    var nav = $("[data-menu]"), run = $(".runner", nav), links = $$("a", nav), map = {};
    links.forEach(function (a) { map[a.hash.slice(1)] = a; });
    function mark(a) {
      links.forEach(function (l) { l.classList.toggle("is-cur", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
      if (!a) { nav.style.setProperty("--o", 0); return; }
      nav.style.setProperty("--x", a.offsetLeft + 12 + "px"); nav.style.setProperty("--w", a.offsetWidth - 24 + "px"); nav.style.setProperty("--o", 1);
    }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) mark(map[e.target.id] || null); }); }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach(function (s) { io.observe(s); });
  })();

  /* ---------- СУТКИ НА ЗАВОДЕ ---------- */
  (function day() {
    var r = $("[data-hour]"), clock = $("[data-clock]"), outs = $$(".tracks b"), bars = $$(".tr-bar i"), play = $("[data-play]"), raf = 0;
    function fmt(v, u) { var n = v >= 100 ? Math.round(v) : Math.round(v * 10) / 10; return n.toLocaleString("ru-RU") + " " + u; }
    function set(h) {
      h = clamp(h, 0, 24); r.value = h; var p = h / 24, hh = Math.floor(h), mm = Math.round((h - hh) * 60);
      if (mm === 60) { hh++; mm = 0; }
      var lbl = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
      clock.textContent = lbl; r.setAttribute("aria-valuetext", lbl); r.style.setProperty("--v", p * 100 + "%");
      outs.forEach(function (o, i) { o.textContent = fmt(+o.dataset.per * p, o.dataset.u); bars[i].style.setProperty("--f", p.toFixed(4)); });
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; play.classList.remove("is-on"); play.querySelector("span").textContent = "Проиграть"; play.setAttribute("aria-label", "Проиграть сутки"); }
    function start() {
      var h0 = +r.value >= 24 ? 0 : +r.value, t0 = performance.now(), dur = (24 - h0) / 24 * 6000;
      play.classList.add("is-on"); play.querySelector("span").textContent = "Пауза"; play.setAttribute("aria-label", "Пауза");
      (function f(now) { var h = h0 + (24 - h0) * clamp((now - t0) / dur, 0, 1); set(h); if (h < 24) raf = requestAnimationFrame(f); else stop(); })(t0);
    }
    r.addEventListener("input", function () { stop(); set(+r.value); });
    play.addEventListener("click", function () { if (raf) stop(); else start(); });
    if (mqR.matches) { set(24); return; }
    set(0);
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(start, 400); } }, { threshold: .45 });
    io.observe($(".deck"));
  })();

  /* ---------- вкладки продукции ---------- */
  (function tabs() {
    var list = $(".tabs"), tabs = $$("[role=tab]", list), run = $(".tabs-run", list);
    function pos(t) { list.style.setProperty("--x", t.offsetLeft + "px"); list.style.setProperty("--w", t.offsetWidth + "px"); }
    function sel(t, focus) {
      tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
      pos(t); if (focus) t.focus();
      var p = d.getElementById(t.getAttribute("aria-controls"));
      if (G && !mqR.matches) G.fromTo($$(".good", p), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .7, stagger: .05, ease: "expo.out", clearProps: "all" });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { sel(t); });
      t.addEventListener("keydown", function (e) { var j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (j === undefined) return; e.preventDefault(); sel(tabs[(j + tabs.length) % tabs.length], true); });
    });
    pos(tabs[0]); addEventListener("resize", function () { pos($("[aria-selected=true]", list)); });
  })();

  /* подсветка карточек за курсором */
  if (FINE) $$(".good").forEach(function (g) { g.addEventListener("pointermove", function (e) { var r = g.getBoundingClientRect(); g.style.setProperty("--x", e.clientX - r.left + "px"); g.style.setProperty("--y", e.clientY - r.top + "px"); }); });

  /* ---------- цитата проявляется по словам ---------- */
  (function words() {
    var p = $("[data-words]"); if (!p) return;
    var txt = p.textContent; p.textContent = "";
    var ws = txt.split(" ").map(function (w, i, a) { var s = d.createElement("span"); s.className = "wd"; s.textContent = w; p.appendChild(s); if (i < a.length - 1) p.appendChild(d.createTextNode(" ")); return s; });
    var last = -1;
    function upd() {
      if (mqR.matches) { ws.forEach(function (s) { s.style.setProperty("--wo", 1); }); return; }
      var r = p.getBoundingClientRect(), vh = innerHeight, pr = clamp((vh * .85 - r.top) / (r.height + vh * .45), 0, 1), n = Math.round(pr * ws.length * 1.15);
      if (n === last) return; last = n; ws.forEach(function (s, i) { s.style.setProperty("--wo", i < n ? 1 : .18); });
    }
    var tk = false; addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; upd(); }); } }, { passive: true });
    upd(); mqR.addEventListener("change", function () { last = -1; upd(); });
  })();

  /* ---------- Камчатское время и режим офиса ---------- */
  (function now() {
    var el = $("[data-now]"), box = $(".now");
    function upd() {
      var k = new Date(Date.now() + 12 * 3600e3), wd = k.getUTCDay(), h = k.getUTCHours() + k.getUTCMinutes() / 60;
      var end = wd >= 1 && wd <= 4 ? 17 : wd === 5 ? 15 : 0, open = end && h >= 9 && h < end;
      var hm = String(k.getUTCHours()).padStart(2, "0") + ":" + String(k.getUTCMinutes()).padStart(2, "0");
      el.textContent = "На Камчатке " + hm + " (МСК+9) · " + (open ? "офис работает до " + end + ":00" : "офис закрыт, работает пн–чт 9–17, пт 9–15");
      box.classList.toggle("open", !!open);
    }
    upd(); setInterval(upd, 30000);
  })();

  /* ---------- GSAP-сцены на прокрутке ---------- */
  if (G && window.ScrollTrigger) {
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {
      // чертёж причала рисуется по прокрутке
      if (window.DrawSVGPlugin) {
        var tl = G.timeline({ scrollTrigger: { trigger: ".pier-svg", start: "top 85%", end: "center 45%", scrub: .8 } });
        tl.from(".pier-svg .pq", { drawSVG: 0, duration: 1 }).from(".pier-svg .pw", { drawSVG: 0, duration: 1 }, .1)
          .from(".pier-svg .pd", { drawSVG: 0, duration: .8 }, .5).from(".pier-svg .dim", { drawSVG: "50% 50%", duration: .6, stagger: .2 }, .9)
          .from(".pier-svg text", { opacity: 0, y: 8, duration: .4, stagger: .15 }, 1.2);
      }
      // параллакс фото
      G.fromTo(".jobs-bg", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: ".jobs", start: "top bottom", end: "bottom top", scrub: true } });
      G.fromTo(".about-ph img", { scale: 1.14 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".about-grid", start: "top bottom", end: "bottom center", scrub: true } });
    });
    mm.add("(min-width: 901px) and (prefers-reduced-motion: no-preference)", function () {
      // титры оснащения: лист едет вверх, как финальные титры
      var tech = $(".tech"); tech.classList.add("is-roll"); ScrollTrigger.refresh();
      var roll = $(".roll"), win = $(".roll-win");
      G.fromTo(roll, { y: function () { return win.clientHeight * .55; } }, { y: function () { return -(roll.offsetHeight - win.clientHeight * .4); }, ease: "none", invalidateOnRefresh: true,
        scrollTrigger: { trigger: tech, start: "top top", end: "bottom bottom", scrub: .6 } });
      return function () { tech.classList.remove("is-roll"); measure(true); };
    });
  }
})();
