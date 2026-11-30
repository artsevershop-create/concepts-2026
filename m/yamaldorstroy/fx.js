/* Ямалдорстрой: курсор-марка, кнопки, меню, прогресс, бегущая строка, подсветка, позёмка */
(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {};
  var mqRM = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var hasG = !!window.gsap;

  /* 1. курсор: точка + геодезическая марка с инерцией; засыпает в покое */
  function cursor() {
    if (!FINE) return;
    var c = d.querySelector(".cur"), dot = c.querySelector(".cur-dot"), ring = c.querySelector(".cur-ring"), lab = c.querySelector(".cur-label");
    root.classList.add("has-cur");
    var mx = -100, my = -100, rx = -100, ry = -100, id = 0;
    function loop() {
      var k = mqRM.matches ? 1 : .2; rx += (mx - rx) * k; ry += (my - ry) * k;
      dot.style.transform = "translate(" + mx + "px," + my + "px)"; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      id = Math.abs(mx - rx) + Math.abs(my - ry) > .3 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; if (!id) id = requestAnimationFrame(loop);
      var t = e.target, a = t.closest && t.closest("a,button,[data-cursor],.g-row,label");
      var scene = t.closest && t.closest("[data-cursor-zone]");
      var text = t.closest && t.closest("input,textarea,select");
      c.classList.toggle("is-text", !!text);
      c.classList.toggle("is-scene", !!scene && !a);
      c.classList.toggle("is-link", !!a && !text);
      lab.textContent = a ? (a.dataset.cursor || (a.classList.contains("g-row") ? "Проект" : a.matches('a[href^="tel:"]') ? "Позвонить" : a.matches('a[href^="mailto:"]') ? "Написать" : "Открыть")) : "";
    }, { passive: true });
    addEventListener("pointerdown", function () { c.classList.add("is-down"); });
    addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("pointerleave", function () { mx = my = -100; if (!id) id = requestAnimationFrame(loop); });
  }

  /* 2. кнопки: перевёрнутая копия выезжает из стороны входа мыши (механика 21st Fill Button) */
  function buttons() {
    $$(".btn").forEach(function (b) {
      var f = d.createElement("span"); f.className = "fill"; f.setAttribute("aria-hidden", "true");
      f.innerHTML = b.innerHTML; b.appendChild(f);
      var HID = { top: "inset(0% 0% 100% 0%)", bottom: "inset(100% 0% 0% 0%)", left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)" };
      function side(e) {
        var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        return Math.abs(x) * r.width > Math.abs(y) * r.height ? (x < 0 ? "left" : "right") : (y < 0 ? "top" : "bottom");
      }
      function go(clip, from) {
        if (!hasG || mqRM.matches) { f.style.clipPath = clip; return; }
        if (from) gsap.set(f, { clipPath: from });
        gsap.to(f, { clipPath: clip, duration: .45, ease: "power3.out", overwrite: true });
      }
      b.addEventListener("pointerenter", function (e) { var s = side(e); go("inset(0% 0% 0% 0%)", HID[s]); });
      b.addEventListener("pointerleave", function (e) { go(HID[side(e)]); });
      b.addEventListener("focus", function () { if (b.matches(":focus-visible")) go("inset(0% 0% 0% 0%)", HID.bottom); });
      b.addEventListener("blur", function () { go(HID.bottom); });
    });
    // отправка демо-формы: состояние «отправляем…» перед итогом
    $$("form[data-demo-form]").forEach(function (form) {
      form.addEventListener("submit", function () { var b = form.querySelector(".btn"); if (b) b.classList.add("is-busy"); }, true);
    });
  }

  /* 3. меню: роллинг букв (механика 21st Text Roll), бегунок и подсветка текущего раздела */
  function nav() {
    $$("[data-roll]").forEach(function (a) {
      var txt = a.textContent; a.setAttribute("aria-label", txt); a.textContent = "";
      txt.split("").forEach(function (ch, i) {
        var o = d.createElement("span"), w = d.createElement("span"); o.className = "rl"; o.setAttribute("aria-hidden", "true"); w.style.setProperty("--c", i);
        var s1 = d.createElement("span"), s2 = d.createElement("span"); s1.textContent = s2.textContent = ch === " " || ch === " " ? " " : ch;
        w.append(s1, s2); o.appendChild(w); a.appendChild(o);
      });
    });
    var navEl = d.querySelector(".hdr nav"), run = navEl.querySelector(".runner"), links = $$("a", navEl), cur = null;
    function put(a) {
      if (!a || innerWidth <= 900) { run.style.opacity = 0; return; }
      var r = a.getBoundingClientRect(), n = navEl.getBoundingClientRect();
      run.style.width = r.width + "px"; run.style.transform = "translateX(" + (r.left - n.left) + "px)"; run.style.opacity = 1;
    }
    links.forEach(function (a) { a.addEventListener("pointerenter", function () { put(a); }); });
    navEl.addEventListener("pointerleave", function () { put(cur); });
    var secs = links.map(function (a) { return d.querySelector(a.hash); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var i = secs.indexOf(e.target); cur = links[i]; links.forEach(function (l) { l.removeAttribute("aria-current"); }); cur.setAttribute("aria-current", "true"); put(cur); } });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { if (s) io.observe(s); });
    addEventListener("resize", function () { put(cur); });
  }

  /* 4. прогресс чтения + бегущая строка со скоростью прокрутки */
  function scroll() {
    var bar = d.querySelector(".progress"), tk = d.querySelector(".ticker-in"), x = 0, v = 0, lastY = scrollY, id = 0, visible = false;
    function prog() { var h = root.scrollHeight - innerHeight; bar.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
    addEventListener("scroll", function () { prog(); v += (scrollY - lastY) * .25; lastY = scrollY; if (visible && !id) id = requestAnimationFrame(tick); }, { passive: true }); prog();
    if (mqRM.matches) return;
    function tick() {
      var half = tk.scrollWidth / 2; x -= 0.6 + Math.abs(v); v *= .9; if (x <= -half) x += half;
      tk.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      id = visible && !d.hidden && !KIT.still ? requestAnimationFrame(tick) : 0;
    }
    if (KIT.onView) KIT.onView(tk, function (on) { visible = on; if (on && !id) id = requestAnimationFrame(tick); });
    d.addEventListener("visibilitychange", function () { if (!d.hidden && visible && !id) id = requestAnimationFrame(tick); });
    d.addEventListener("kit:still", function () { if (!KIT.still && visible && !id) id = requestAnimationFrame(tick); });
  }

  /* 5. подсветка карточек за курсором + наклон кадра hero */
  function spot() {
    if (!FINE) return;
    $$(".sp").forEach(function (el) {
      el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--x", (e.clientX - r.left) + "px"); el.style.setProperty("--y", (e.clientY - r.top) + "px"); });
    });
    if (mqRM.matches || !hasG) return;
    var fr = d.querySelector("[data-tilt]"), hero = d.querySelector(".hero");
    var qx = gsap.quickTo(fr, "x", { duration: .9, ease: "power3" }), qy = gsap.quickTo(fr, "y", { duration: .9, ease: "power3" });
    hero.addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -12); });
    hero.addEventListener("pointerleave", function () { qx(0); qy(0); });
  }

  /* 6. атмосфера: позёмка — 46 снежинок, сдуваемых ветром вдоль hero */
  function drift() {
    var cv = d.querySelector(".drift"); if (!cv || !KIT.raf) return;
    var ctx = cv.getContext("2d"), W = 0, H = 0, P = [], dpr = Math.min(2, devicePixelRatio || 1);
    function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 46; i++) P.push({ x: Math.random() * W, y: H * (.35 + Math.random() * .65), v: .4 + Math.random() * 1.2, r: .6 + Math.random() * 1.6, ph: Math.random() * 6 });
    KIT.raf(cv, function (t, dt) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i]; p.x += p.v * dt * .06; p.y += Math.sin(t * .001 + p.ph) * .15; if (p.x > W + 20) { p.x = -20; p.y = H * (.35 + Math.random() * .65); }
        ctx.globalAlpha = .12 + p.r * .1; ctx.fillStyle = "#E9EEF2"; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.8, p.r * .8, 0, 0, 6.283); ctx.fill();
      }
    });
  }

  function init() { cursor(); buttons(); nav(); scroll(); spot(); drift(); }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init); else init();
})();
