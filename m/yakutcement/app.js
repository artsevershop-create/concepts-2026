/* Якутцемент — motion. Механики 21st.dev перенесены в vanilla:
   Proximity Type (id 29374) → «накал» букв H1 у курсора; Filmstrip Scrub (29384) → бегунок этапов с пружиной;
   Text Roll (19844) → перекат букв в кнопках; Spotlight Card (47560) → тёплое пятно за курсором на плитах. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  if (G) G.registerPlugin.apply(G, [ST, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin].filter(Boolean));

  /* ---------- перекат букв в кнопках (Text Roll) ---------- */
  $$("[data-roll]").forEach(function (el) {
    var label = el.textContent.replace(/→/g, "").replace(/\s+/g, " ").trim();
    if (!el.getAttribute("aria-label")) el.setAttribute("aria-label", label);
    [].slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
      var w = d.createElement("span"); w.className = "roll"; w.setAttribute("aria-hidden", "true");
      n.nodeValue.trim().split("").forEach(function (c, i) {
        var ch = d.createElement("span"), x = d.createElement("i"); ch.className = "ch";
        c = c === " " ? " " : c; x.textContent = c; x.setAttribute("data-c", c); x.style.setProperty("--i", i);
        ch.appendChild(x); w.appendChild(ch);
      });
      el.replaceChild(w, n);
    });
  });
  /* заливка кнопки из точки входа */
  $$(".btn").forEach(function (b) {
    function o(e) { var r = b.getBoundingClientRect(); b.style.setProperty("--ox", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%"); b.style.setProperty("--oy", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%"); }
    b.addEventListener("pointerenter", o); b.addEventListener("pointerleave", o);
  });

  /* ---------- прогресс чтения ---------- */
  var prog = $(".progress"), pt = false;
  function progUpd() { pt = false; var h = root.scrollHeight - innerHeight; prog.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener("scroll", function () { if (!pt) { pt = true; requestAnimationFrame(progUpd); } }, { passive: true }); progUpd();

  /* ---------- меню: бегунок и текущий раздел ---------- */
  var nav = $("[data-menu]"), runner = $(".runner"), links = $$("a", nav), active = null;
  function runTo(a) { if (!a) { nav.style.setProperty("--ro", 0); return; } nav.style.setProperty("--rx", a.offsetLeft + 10 + "px"); nav.style.setProperty("--rw", a.offsetWidth - 20 + "px"); nav.style.setProperty("--ro", 1); }
  links.forEach(function (a) { a.addEventListener("pointerenter", function () { runTo(a); }); });
  nav.addEventListener("pointerleave", function () { runTo(active); });
  var secIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; var a = links.filter(function (l) { return l.hash === "#" + e.target.id; })[0] || null; active = a; links.forEach(function (l) { l.toggleAttribute("aria-current", l === a); }); runTo(a); });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section[id]").forEach(function (s) { secIO.observe(s); });

  /* ---------- тёплое пятно за курсором (Spotlight Card) ---------- */
  if (FINE && !REDUCED) $$("[data-spot]").forEach(function (c) {
    var tx = 50, ty = 50, x = 50, y = 50, id = 0;
    function loop() { x += (tx - x) * .16; y += (ty - y) * .16; c.style.setProperty("--x", x.toFixed(1) + "%"); c.style.setProperty("--y", y.toFixed(1) + "%"); id = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(loop) : 0; }
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 100; ty = (e.clientY - r.top) / r.height * 100; if (!id) id = requestAnimationFrame(loop); });
    c.addEventListener("pointerenter", function () { c.style.setProperty("--so", 1); });
    c.addEventListener("pointerleave", function () { c.style.setProperty("--so", 0); });
  });

  /* ---------- курсор-гранула ---------- */
  if (FINE && !REDUCED) (function () {
    root.classList.add("has-cur");
    var cur = $(".cur"), g = $(".cur-g"), ring = $(".cur-ring"), lab = $(".cur-ring b");
    var mx = -100, my = -100, rx = -100, ry = -100, px = 0, py = 0, rot = 0, id = 0, lastDust = 0, pool = [], pi = 0;
    for (var i = 0; i < 10; i++) { var s = d.createElement("i"); s.className = "cur-dust"; s.style.opacity = 0; s.setAttribute("aria-hidden", "true"); d.body.appendChild(s); pool.push(s); }
    function dust(x, y, now) {
      if (now - lastDust < 45 || !pool[0].animate) return; lastDust = now; var s = pool[pi++ % pool.length], dx = (Math.random() - .5) * 18;
      s.animate([{ transform: "translate(" + x + "px," + y + "px) rotate(0deg)", opacity: .7 }, { transform: "translate(" + (x + dx) + "px," + (y + 26) + "px) rotate(90deg)", opacity: 0 }], { duration: 750, easing: "cubic-bezier(.22,1,.36,1)" });
    }
    function loop(now) {
      rx += (mx - rx) * .2; ry += (my - ry) * .2;
      var v = Math.hypot(mx - px, my - py); rot += v * .9; px = mx; py = my;
      g.style.transform = "translate(" + mx + "px," + my + "px) rotate(" + (rot % 360).toFixed(1) + "deg)";
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      if (v > 16) dust(mx, my, now);
      id = Math.abs(mx - rx) + Math.abs(my - ry) > .3 || v > .1 ? requestAnimationFrame(loop) : 0;
    }
    addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; if (!id) id = requestAnimationFrame(loop); }, { passive: true });
    d.addEventListener("pointerover", function (e) {
      var t = e.target, a = t.closest && t.closest("a,button,.rail,label.agree,.chips label"), txt = "";
      if (a) { var h = a.getAttribute("href") || ""; txt = /^tel:/.test(h) ? "позвонить" : /^mailto:/.test(h) ? "написать" : /^#/.test(h) ? "перейти" : /^http/.test(h) ? "открыть" : a.classList.contains("rail") ? "тянуть" : "нажать"; }
      cur.classList.toggle("is-link", !!a); lab.textContent = txt;
      cur.classList.toggle("is-photo", !a && !!t.closest(".ph,.kiln"));
      cur.classList.toggle("is-hot", !a && !!t.closest(".scheme"));
      cur.classList.toggle("on-dark", !!t.closest("[data-theme=night]"));
    });
    d.addEventListener("pointerleave", function () { mx = my = -100; });
  })();

  /* ---------- пыль в hero (canvas, ≤ 36 зёрен) ---------- */
  (function () {
    var cv = $(".dust"); if (!cv || !cv.getContext) return; var cx = cv.getContext("2d"), W = 0, H = 0, P = [];
    function size() { var r = cv.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); if (W < 20 || H < 20) return; cv.width = W; cv.height = H; }
    function seed(n) { var s = 7; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
    var rnd = seed(); for (var i = 0; i < 36; i++) P.push({ x: rnd(), y: rnd(), s: 1 + rnd() * 2.6, v: .004 + rnd() * .012, a: .12 + rnd() * .28, ph: rnd() * 6.3 });
    function draw(t) {
      if (W < 20) return; cx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) { var p = P[i]; var y = ((p.y - t * p.v / 1000 * .5) % 1 + 1) % 1, x = p.x + Math.sin(t / 4000 + p.ph) * .01; cx.fillStyle = "rgba(25,24,22," + p.a + ")"; cx.fillRect(x * W, y * H, p.s, p.s); }
    }
    size(); if (window.ResizeObserver) new ResizeObserver(size).observe(cv);
    if (K.raf) K.raf(cv, draw, 24); else draw(0);
  })();

  /* ---------- «накал» букв заголовка (Proximity Type) ---------- */
  function heat(h1, chars) {
    if (!chars.length) return;
    var R = 230, CHASE = 9, mx = -9999, my = -9999, lastMove = -1e5, cur = chars.map(function () { return 0; }), pos = [];
    function measure() { pos = chars.map(function (c) { var r = c.getBoundingClientRect(); return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY]; }); }
    measure(); addEventListener("resize", measure); d.fonts && d.fonts.ready.then(measure);
    if (FINE) addEventListener("pointermove", function (e) { mx = e.pageX; my = e.pageY; lastMove = performance.now(); }, { passive: true });
    K.raf(h1, function (t, dt) {
      var now = performance.now(), idle = now - lastMove > 2000, k = 1 - Math.exp(-CHASE * (dt || 16) / 1000);
      for (var i = 0; i < chars.length; i++) {
        var tg;
        if (!idle) { var dx = pos[i][0] - mx, dy = pos[i][1] - my, q = Math.max(0, 1 - Math.hypot(dx, dy) / R); tg = q * q; }
        else tg = .62 * Math.pow(Math.max(0, Math.sin(now / 1700 - i * .22)), 10);   // тлеющая волна, пока курсора нет
        var v = cur[i] + (tg - cur[i]) * k;
        if (Math.abs(v - cur[i]) > .004) { cur[i] = v; chars[i].style.setProperty("--h", v.toFixed(3)); }
      }
    }, 30);
  }

  /* ---------- погодный статус весовых по времени Мохсоголлоха (UTC+9) ---------- */
  (function () {
    var tEl = $("[data-yak-time]"); if (!tEl) return;
    function set(li, txt, open) { var b = $("[data-state]", li); b.textContent = txt; b.classList.toggle("open", open); b.classList.toggle("closed", !open); }
    function upd() {
      var n = new Date(Date.now() + 9 * 3600e3), wd = n.getUTCDay(), m = n.getUTCMonth(), hm = n.getUTCHours() + n.getUTCMinutes() / 60;
      tEl.textContent = String(n.getUTCHours()).padStart(2, "0") + ":" + String(n.getUTCMinutes()).padStart(2, "0");
      var c = $('[data-scale="cement"]'), g = $('[data-scale="gravel"]'), summer = m >= 4 && m <= 8;
      if (wd >= 1 && wd <= 5 && hm >= 8 && hm < 17) set(c, summer ? "открыта · навал до 20:00" : "открыта до 17:00", true);
      else if (summer && wd >= 1 && wd <= 6 && hm >= 8 && hm < 20) set(c, "навал до 20:00", true);
      else set(c, "закрыта", false);
      var winter = m >= 10 || m <= 1, lunch = hm >= 12 && hm < 13;
      if (winter ? (wd >= 1 && wd <= 5 && hm >= 8 && hm < 17) : (hm >= 7.5 && hm < 20)) set(g, lunch ? "обед до 13:00" : "открыта до " + (winter ? "17:00" : "20:00"), !lunch);
      else set(g, "закрыта", false);
    }
    upd(); setInterval(upd, 60000);
  })();

  /* ---------- демо-форма: состояние «отправляем» перед ответом kit ---------- */
  $$("form[data-demo-form]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      if (f.dataset.ok) return; e.preventDefault(); e.stopImmediatePropagation();
      var b = $(".btn", f); f.classList.add("busy"); b.setAttribute("aria-busy", "true");
      setTimeout(function () { f.dataset.ok = 1; f.classList.remove("busy"); b.removeAttribute("aria-busy"); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event("submit", { cancelable: true })); }, REDUCED ? 0 : 650);
    }, true);
  });

  /* ---------- сцена «от карьера до мешка» ---------- */
  var scene = (function () {
    var sec = $("#path"), svg = $(".scheme svg"), gran = $(".gran"), core = $(".gran-core"), glow = $(".gran-glow");
    var sts = $$(".scheme .st"), items = $$(".stages li"), rail = $(".rail"), ticks = $$(".rail-ticks button"), head = $(".rail-head"), headN = $(".rail-head b");
    var names = ticks.map(function (b) { return b.textContent; }), X = [160, 420, 800, 1080, 1300, 1490];
    var stage = -1, tl = null, st = null, auto = null, narrow = matchMedia("(max-width:700px)");
    /* пружина бегунка (Filmstrip Scrub) */
    var hx = 0, hv = 0, htg = 0, hid = 0;
    function trackW() { return rail.getBoundingClientRect().width * 10 / 12; }
    function spring() { hv += (htg - hx) * .14; hv *= .72; hx += hv; head.style.setProperty("--hx", (rail.offsetWidth / 12 + hx).toFixed(1) + "px"); hid = Math.abs(htg - hx) + Math.abs(hv) > .2 ? requestAnimationFrame(spring) : 0; }
    function headTo(p) { htg = p * trackW(); rail.style.setProperty("--rp", p.toFixed(4)); if (REDUCED) { hx = htg; hv = 0; spring(); } else if (!hid) hid = requestAnimationFrame(spring); }
    function setStage(p) {
      p = Math.max(0, Math.min(1, p)); headTo(p);
      var s = Math.min(5, Math.floor(p * 6 + 1e-6)); if (s === stage) return; stage = s;
      items.forEach(function (li, i) { li.classList.toggle("on", i === s); });
      ticks.forEach(function (b, i) { b.classList.toggle("on", i === s); });
      sts.forEach(function (g, i) { g.classList.toggle("on", i <= s); g.classList.toggle("cur-st", i === s); });
      headN.textContent = "0" + (s + 1);
      rail.setAttribute("aria-valuenow", s + 1); rail.setAttribute("aria-valuetext", names[s]);
      if (narrow.matches) camera(s);
    }
    function camera(s, now) {
      var x = Math.max(0, Math.min(960, X[s] - 320)), vb = x + " 170 640 420";
      if (G && !REDUCED && !now) G.to(svg, { attr: { viewBox: vb }, duration: .9, ease: "power3.inOut", overwrite: "auto" }); else svg.setAttribute("viewBox", vb);
    }
    function build() {
      if (!G || !window.MotionPathPlugin) return null;
      var t = G.timeline({ paused: true, defaults: { ease: "none" } });
      sts.forEach(function (g, i) {
        var shapes = $$(":scope > :not(text):not(.kiln-fill):not(.mill-spin)", g);
        if (i && window.DrawSVGPlugin) t.from(shapes, { drawSVG: 0, duration: .55, stagger: .04, ease: "power1.inOut" }, Math.max(0, i - .45));
      });
      for (var i = 0; i < 6; i++) t.to(gran, { motionPath: { path: "#seg" + i, align: "#seg" + i, alignOrigin: [.5, .5] }, duration: 1, ease: "power1.inOut" }, i);
      t.to(svg, { "--kh": 1, "--kf": .92, "--fl": 1, duration: 1.4, ease: "power2.in" }, 1.5)            // печь разгорается
       .to(core, { fill: "#FFB04A", stroke: "#FF4A10", duration: .35 }, 2.15)
       .to(glow, { opacity: .9, duration: .35 }, 2.15)
       .to(core, { fill: "#2B2622", stroke: "#FF4A10", duration: .4 }, 3.05)                            // клинкер остывает
       .to(glow, { opacity: .25, duration: .4 }, 3.05)
       .to(glow, { opacity: 0, duration: .3 }, 3.6)
       .to(core, { stroke: "#7A6F63", duration: .3 }, 3.6)
       .to(core, { fill: "#D9D5CE", stroke: "#D9D5CE", attr: { r: 5 }, duration: .4 }, 4.35)             // помол: порошок
       .to(gran, { opacity: 0, duration: .25 }, 5.75);
      t.progress(1).progress(0);
      return t;
    }
    function go(p, instant) {
      p = Math.max(0, Math.min(1, p)); if (auto) { auto.kill(); auto = null; }
      if (st) { var y = st.start + p * (st.end - st.start); if (K.lenis) K.lenis.scrollTo(y, { immediate: !!instant, force: true, duration: 1.2 }); else scrollTo({ top: y, behavior: instant ? "auto" : "smooth" }); return; }
      if (tl) { if (REDUCED || instant) tl.time(p * 6); else G.to(tl, { time: p * 6, duration: .9, ease: "power2.inOut", overwrite: true, onUpdate: function () { setStage(tl.time() / 6); } }); }
      setStage(p);
    }
    /* управление: перетаскивание, клики по этапам, клавиатура */
    var drag = false;
    function frac(e) { var r = rail.getBoundingClientRect(), l = r.left + r.width / 12; return (e.clientX - l) / (r.width * 10 / 12); }
    rail.addEventListener("pointerdown", function (e) { if (e.target.closest("button")) return; drag = true; rail.setPointerCapture(e.pointerId); go(frac(e), true); });
    rail.addEventListener("pointermove", function (e) { if (drag) go(frac(e), true); });
    rail.addEventListener("pointerup", function () { drag = false; });
    ticks.forEach(function (b, i) { b.addEventListener("click", function () { go((i + .7) / 6); }); });
    rail.addEventListener("keydown", function (e) {
      var s = stage, k = e.key;
      if (k === "ArrowRight" || k === "ArrowUp") s++; else if (k === "ArrowLeft" || k === "ArrowDown") s--; else if (k === "Home") s = 0; else if (k === "End") s = 5; else return;
      e.preventDefault(); s = Math.max(0, Math.min(5, s)); go((s + .7) / 6);
    });
    narrow.addEventListener && narrow.addEventListener("change", function () { if (narrow.matches) camera(Math.max(stage, 0), true); else svg.setAttribute("viewBox", "0 170 1600 420"); });

    tl = build();
    if (narrow.matches) camera(0, true);
    if (REDUCED) { root.classList.add("rm"); if (tl) tl.progress(1); setStage(.99); return {}; }
    if (G && ST && tl) {
      var mm = G.matchMedia();
      mm.add("(min-width: 901px)", function () {
        st = ST.create({ trigger: sec, pin: true, start: "top top", end: function () { return "+=" + innerHeight * 4; }, scrub: .6, animation: tl, invalidateOnRefresh: true, onUpdate: function (s) { setStage(s.progress); } });
        setStage(st.progress);
        return function () { st = null; };
      });
      mm.add("(max-width: 900px)", function () {
        /* телефон: один автопроход при первом показе, дальше — пальцем по бегунку */
        var once = ST.create({ trigger: sec, start: "top 60%", once: true, onEnter: function () { if (stage > 0) return; auto = G.to(tl, { time: 6, duration: 9, ease: "none", onUpdate: function () { setStage(tl.time() / 6); } }); } });
        return function () { once.kill(); if (auto) auto.kill(); };
      });
    }
    setStage(0);
    return {};
  })();

  /* ---------- бегущая строка от скорости прокрутки ---------- */
  (function () {
    var tk = $(".ticker"), inn = $(".ticker-in"); if (!tk || REDUCED) return;
    var x = 0, last = scrollY, vel = 0, sk = 0, half = 0;
    function w() { half = inn.scrollWidth / 2; } w(); addEventListener("resize", w);
    K.raf(tk, function (t, dt) {
      var y = scrollY, dv = y - last; last = y; vel += (dv - vel) * .2;
      x -= (.5 + Math.min(Math.abs(vel), 60) * .35) * (dt / 16) * (vel < -1 ? -1 : 1);
      if (half) { x = x % half; if (x > 0) x -= half; }
      sk += (Math.max(-10, Math.min(10, vel * .3)) - sk) * .12;
      inn.style.setProperty("--tx", x.toFixed(1) + "px"); inn.style.setProperty("--sk", sk.toFixed(2) + "deg");
    }, 60);
  })();

  if (!G) return;

  /* ---------- шторка и вход hero ---------- */
  var curtain = $(".curtain"), first = curtain && getComputedStyle(curtain).display !== "none";
  try { sessionStorage.setItem("yc-seen", 1); } catch (e) {}
  var h1 = $(".h1"), kiln = $(".kiln"), kimg = $(".kiln-img img");
  function heroIn() {
    if (REDUCED) { kiln.style.setProperty("--heat", .8); return; }
    var s = window.SplitText ? SplitText.create(h1, { type: "lines,chars", mask: "lines", charsClass: "hc" }) : null;
    var chars = s ? s.chars : [];
    var tl = G.timeline({ defaults: { ease: "power4.out" }, delay: first ? .95 : .1 });
    tl.from(".eyebrow", { clipPath: "inset(0 100% 0 0)", duration: .8, ease: "power3.inOut" }, 0)
      .from(s ? s.lines : h1, { yPercent: 110, duration: 1.05, stagger: .09 }, .15)
      .from(".lead", { y: 24, opacity: 0, duration: .8 }, .75)
      .from(".cta .btn", { y: 24, opacity: 0, duration: .7, stagger: .08 }, .9)
      .from(".passport > div", { clipPath: "inset(0 0 0 100%)", duration: .8, stagger: .1, ease: "power3.inOut" }, 1.0)
      .from(".kiln-img", { clipPath: "inset(0 50% 0 50%)", duration: 1.1, ease: "power3.inOut" }, .9)
      .to(kiln, { "--heat": 1, duration: 1.2, ease: "power2.in" }, 2.0)
      .add(function () { G.to(kiln, { "--heat": .7, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1 }); }, 3.25);
    if (chars.length) heat(h1, chars);
    if (FINE) {
      var qx = G.quickTo(kimg, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(kimg, "y", { duration: 1.2, ease: "power3" });
      $(".hero").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -10); });
    }
  }
  if (first && !REDUCED) G.to(curtain, { yPercent: -100, duration: .65, ease: "power4.inOut", delay: .3, onComplete: function () { curtain.style.display = "none"; } });
  else if (curtain) curtain.style.display = "none";
  (d.fonts ? d.fonts.ready : Promise.resolve()).then(heroIn);

  if (REDUCED || !ST) return;
  /* параллакс фото и прорисовка значков */
  $$("[data-par]").forEach(function (f) {
    var img = $("img", f); img.style.scale = "1.12";
    ST.create({ trigger: f, start: "top bottom", end: "bottom top", onUpdate: function (s) { img.style.translate = "0 " + ((s.progress - .5) * 10).toFixed(2) + "%"; } });
  });
  if (window.DrawSVGPlugin) $$("[data-draw]").forEach(function (s) {
    G.from($$("path", s), { drawSVG: 0, duration: 1.2, stagger: .15, ease: "power2.inOut", scrollTrigger: { trigger: s, start: "top 88%", once: true } });
  });
  /* подвал: слово поднимается по буквам */
  var fw = $(".ftr-word");
  if (fw) { fw.innerHTML = fw.textContent.split("").map(function (c) { return '<span class="fl">' + c + "</span>"; }).join("");
    G.from($$(".fl", fw), { yPercent: 100, opacity: 0, duration: .9, stagger: .04, ease: "power4.out", scrollTrigger: { trigger: fw, start: "top 92%", once: true } }); }
  addEventListener("load", function () { ST.refresh(); });
})();
