/* Югра-Экология — концепция. Курсор-«кольцо из стрелок», вход hero, сцена «треугольник ответственности», карта муниципалитетов. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, K = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqR = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap;
  if (!G) root.classList.add("no-gsap");
  else { G.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin); }

  /* ---------- кнопки: посимвольный перекат (21st Text Roll) и заливка из точки входа ---------- */
  $$("[data-roll]").forEach(function (el) {
    var t = el.textContent; el.setAttribute("aria-label", t); el.textContent = "";
    t.split("").forEach(function (c, i) { var s = d.createElement("span"); s.className = "ch"; s.setAttribute("aria-hidden", "true"); s.dataset.c = c; s.style.setProperty("--i", i); s.textContent = c; el.appendChild(s); });
  });
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", (e.clientX - r.left) + "px"); b.style.setProperty("--y", (e.clientY - r.top) + "px"); });
  });

  /* ---------- курсор: три дуги-стрелки, крутятся по ходу движения ---------- */
  (function () {
    if (!FINE || mqR.matches) return;
    var c = $(".cur"), loop = $(".cur-loop"), lab = $("b", c); root.classList.add("has-cur");
    var x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, ang = 0, id = 0;
    function tick() {
      var dx = x - cx, dy = y - cy; cx += dx * .2; cy += dy * .2; ang += (Math.abs(dx) + Math.abs(dy)) * .35;
      c.style.transform = "translate3d(" + cx + "px," + cy + "px,0)"; loop.style.transform = "rotate(" + ang + "deg)";
      id = (Math.abs(dx) + Math.abs(dy) > .3) ? requestAnimationFrame(tick) : 0;
    }
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; c.classList.add("is-on"); if (!id) id = requestAnimationFrame(tick); }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.remove("is-on"); });
    addEventListener("pointerdown", function () { c.classList.add("is-down"); }); addEventListener("pointerup", function () { c.classList.remove("is-down"); });
    d.addEventListener("pointerover", function (e) {
      var t = e.target.closest("a,button,[data-cur],.map__pts g"); c.classList.toggle("is-link", !!t);
      lab.textContent = t ? (t.getAttribute("data-cur") || (t.matches(".map__pts g") ? "Выбрать" : "")) : "";
    });
  })();

  /* ---------- карточки: подсветка за курсором ---------- */
  $$(".card a").forEach(function (a) {
    a.addEventListener("pointermove", function (e) { var r = a.getBoundingClientRect(); a.style.setProperty("--mx", (e.clientX - r.left) + "px"); a.style.setProperty("--my", (e.clientY - r.top) + "px"); });
  });

  /* ---------- меню: бегунок текущего раздела, кольцо прогресса с «Далее: …» (21st Circular Scroll Progress) ---------- */
  (function () {
    var links = $$('.nav a[href^="#"]'), run = $(".nav-run"), prog = $(".prog"), pv = $(".prog__v"), pn = $(".prog b"), nx = $(".prog__next");
    var secs = links.map(function (a) { return $(a.hash); }), darks = $$('[data-theme="night"]'), cur = -1, tick = false;
    function upd() {
      tick = false; var y = scrollY, h = root.scrollHeight - innerHeight, p = h > 0 ? y / h : 0, i = -1;
      secs.forEach(function (s, k) { if (s && s.getBoundingClientRect().top < innerHeight * .4) i = k; });
      if (i !== cur) {
        cur = i; links.forEach(function (a, k) { a.toggleAttribute("aria-current", k === i); });
        if (i >= 0 && run && innerWidth > 900) { var a = links[i]; run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; } else if (run) run.style.opacity = 0;
        nx.textContent = secs[i + 1] ? "Далее: " + links[i + 1].textContent : "";
      }
      pv.style.strokeDashoffset = 132 * (1 - p); pn.textContent = Math.round(p * 100);
      prog.classList.toggle("is-on", y > innerHeight * .6 && y < h - 260);
      prog.classList.toggle("on-dark", darks.some(function (s) { var r = s.getBoundingClientRect(); return r.top <= innerHeight - 40 && r.bottom >= innerHeight - 40; }));
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", function () { cur = -2; upd(); }); upd();
  })();

  /* ---------- hero: видео тайги (визуализация по их фото), без звука; при reduced — постер ---------- */
  var vid = $(".hz__video");
  function loadVideo() {
    if (!vid || mqR.matches || (navigator.connection && navigator.connection.saveData)) return;
    vid.src = "img/hero.mp4";
    vid.addEventListener("playing", function () { vid.classList.add("is-on"); }, { once: true });
    if (K.onView) K.onView(vid, function (v) { if (mqR.matches) return; if (v) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); } else vid.pause(); });
  }
  if (mqR.addEventListener) mqR.addEventListener("change", function () { if (mqR.matches && vid) { vid.pause(); vid.classList.remove("is-on"); } });

  /* ---------- новый приём: WebGL-рябь «по воде» за курсором поверх видео (засыпает, когда мышь стоит) ---------- */
  (function () {
    var cv = $(".hz__gl"); if (!cv || !FINE || mqR.matches || !vid) return;
    var gl = cv.getContext("webgl", { antialias: false }); if (!gl) return;
    var vs = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
    var fs = "precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 m;uniform vec2 sc;uniform float k;uniform float tm;uniform float asp;" +
      "void main(){vec2 d=v-m;d.x*=asp;float r=length(d);float w=k*sin(r*60.-tm*7.)*exp(-r*8.);vec2 uv=v+normalize(d+1e-5)*w*.022;" +
      "vec2 st=(uv-.5)*sc+.5;st.y=1.-st.y;vec3 c=texture2D(t,st).rgb;c+=w*.05;gl_FragColor=vec4(c,1.);}";
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    var U = {}; ["m", "sc", "k", "tm", "asp"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    var mx = .5, my = .5, k = 0, id = 0, t0 = performance.now();
    function size() { var dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; gl.viewport(0, 0, cv.width, cv.height); }
    size(); addEventListener("resize", size);
    function frame(now) {
      id = 0;
      if (vid.readyState >= 2) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, vid);
        var ca = cv.clientWidth / cv.clientHeight, va = vid.videoWidth / vid.videoHeight; /* как object-fit: cover */
        gl.uniform2f(U.sc, ca < va ? ca / va : 1, ca < va ? 1 : va / ca); gl.uniform2f(U.m, mx, my);
        gl.uniform1f(U.k, k); gl.uniform1f(U.tm, (now - t0) / 1000); gl.uniform1f(U.asp, ca);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); k *= .965;
      }
      if (k > .02 && !K.still) id = requestAnimationFrame(frame); else cv.classList.remove("is-on");
    }
    $(".hz__p--0").addEventListener("pointermove", function (e) {
      if (!vid.classList.contains("is-on") || K.still) return;
      var r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width; my = 1 - (e.clientY - r.top) / r.height;
      k = Math.min(1, k + .1); cv.classList.add("is-on"); if (!id) id = requestAnimationFrame(frame);
    });
  })();

  /* ---------- заголовок во всю ширину ---------- */
  var hH = $(".hz__h");
  function fitH() {
    if (!hH) return; hH.style.fontSize = "";
    if (!root.classList.contains("hz-on")) return;
    hH.style.fontSize = "100px"; var rg = d.createRange(); rg.selectNodeContents(hH); var cs = getComputedStyle(hH.parentElement), avail = hH.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), tw = rg.getBoundingClientRect().width / (G ? (G.getProperty(hH, "scale") || 1) : 1); hH.style.fontSize = (100 * avail / tw * .99) + "px";
  }
  addEventListener("resize", fitH);

  /* ---------- этапы: ручное переключение ---------- */
  var hzST = null, goBtns = $$("[data-go]"), strip = $(".hz__stages"), stPanels = $$(".hz__stages .hz__p");
  function setGo(i) { goBtns.forEach(function (b, k) { b.setAttribute("aria-current", k === i ? "true" : "false"); }); }
  goBtns.forEach(function (b, k) {
    b.addEventListener("click", function () {
      if (hzST) { var y = hzST.start + (hzST.end - hzST.start) * k / 4 + 2; K.lenis ? K.lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: "smooth" }); return; }
      setGo(k);
      if (k === 0) { scrollTo({ top: 0, behavior: mqR.matches ? "auto" : "smooth" }); return; }
      var p = stPanels[k - 1]; strip.scrollTo({ left: p.offsetLeft - (strip.clientWidth - p.clientWidth) / 2, behavior: mqR.matches ? "auto" : "smooth" });
      strip.scrollIntoView({ behavior: mqR.matches ? "auto" : "smooth", block: "center" });
    });
  });
  if (strip) strip.addEventListener("scroll", function () {
    if (hzST) return; var c = strip.scrollLeft + strip.clientWidth / 2, best = 0, bd = 1e9;
    stPanels.forEach(function (p, k) { var dd = Math.abs(p.offsetLeft + p.clientWidth / 2 - c); if (dd < bd) { bd = dd; best = k; } }); if (strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 4) best = stPanels.length - 1; setGo(best + 1);
  }, { passive: true });

  /* ---------- вход и горизонтальный скролл ---------- */
  function heroIn() {
    loadVideo(); fitH();
    if (!G) return;
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", function () {
      var seen = root.classList.contains("seen"), tl = G.timeline({ defaults: { ease: "expo.out" } });
      var split = new SplitText(".hz__h", { type: "words,chars", mask: "chars" });
      if (!seen) tl.to(".curtain i", { scaleX: 1, duration: .55, ease: "power2.inOut" }).to(".curtain", { yPercent: -100, duration: .6, ease: "expo.inOut" }, "+=.05").set(".curtain", { display: "none" });
      tl.fromTo(".hz__media", { clipPath: "inset(46% 0% 46% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" }, seen ? 0 : "-=.35")
        .fromTo(".hz__media", { scale: 1.18 }, { scale: 1, duration: 2.2 }, "<")
        .from(split.chars, { yPercent: 115, duration: 1, stagger: .028 }, "-=1.2")
        .from(".hz__eye,.hz__nav", { y: -16, autoAlpha: 0, duration: .8, stagger: .1 }, "-=.9")
        .from(".hz__intro>*", { y: 24, autoAlpha: 0, duration: .8, stagger: .08 }, "-=.7");
      return function () { split.revert(); };
    });
    mm.add("(min-width:901px) and (prefers-reduced-motion:no-preference)", function () {
      root.classList.add("hz-on"); fitH();
      var track = $(".hz__track"), dist = function () { return track.scrollWidth - innerWidth; };
      var tl = G.timeline({ defaults: { ease: "none" } });
      tl.to(track, { x: function () { return -dist(); }, duration: 1 }, 0)
        .to(".hz__intro", { autoAlpha: 0, y: -30, duration: .1 }, 0)
        .to(".hz__h", { scale: .34, duration: .16 }, 0)
        .to(".hz__vis", { autoAlpha: 0, duration: .08 }, 0)
        .to(".hz__line i", { scaleX: 1, duration: 1 }, 0);
      hzST = ScrollTrigger.create({ trigger: ".hz", start: "top top", end: function () { return "+=" + dist() * 1.15; }, pin: ".hz__pin", scrub: .7, animation: tl, invalidateOnRefresh: true,
        onUpdate: function (s) { setGo(Math.round(s.progress * 4)); } });
      stPanels.forEach(function (p) {
        G.fromTo($(".hz__ph img", p), { xPercent: -7, scale: 1.14 }, { xPercent: 0, scale: 1.02, ease: "none", scrollTrigger: { trigger: p, containerAnimation: tl, start: "left right", end: "right left", scrub: true } });
        G.from($(".hz__card", p).children, { x: 90, autoAlpha: 0, stagger: .05, ease: "power2.out", scrollTrigger: { trigger: p, containerAnimation: tl, start: "left 75%", end: "left 30%", scrub: true } });
      });
      if (FINE) {
        var qx = G.quickTo(".hz__poster,.hz__video", "x", { duration: 1.4, ease: "power3" }), qy = G.quickTo(".hz__poster,.hz__video", "y", { duration: 1.4, ease: "power3" });
        $(".hz__p--0").addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -16); qy((e.clientY / innerHeight - .5) * -10); });
      }
      return function () { root.classList.remove("hz-on"); hzST = null; fitH(); };
    });
  }
  if (!G || mqR.matches) $$(".curtain").forEach(function (c) { c.remove(); });

  /* ---------- остальной scroll-motion ---------- */
  function scrollFx() {
    if (!G) return;
    var mm = G.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", function () {
      $$("[data-par]").forEach(function (im) { G.fromTo(im, { yPercent: -9 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: im.parentElement, start: "top bottom", end: "bottom top", scrub: true } }); });
      $$(".sheet").forEach(function (s) { G.from(s, { scale: .965, borderRadius: "64px 64px 0 0", ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "top 30%", scrub: true } }); });
      G.from(".band__track", { xPercent: 6, ease: "none", scrollTrigger: { trigger: ".band", start: "top bottom", end: "bottom top", scrub: true } });
    });
  }

  /* ---------- карта муниципалитетов: точка ↔ список ↔ цепочка ---------- */
  var MO = [
    ["hm", "Ханты-Мансийск", "АО «РЭС-Сервис»", "МДЭП"],
    ["hmr", "Ханты-Мансийский район", "АО «РЭС-Сервис»", "МП «ЖЭК-3», ООО «ХМАО-Сервисснабжение»"],
    ["surgut", "Сургут", "ООО «ПТК», ООО «КомТрансАвто»", "«Полигон ЛТД»"],
    ["sur", "Сургутский район", "ООО «КомТрансАвто»", "МУП «Сургутрайторф» МО СР"],
    ["nv", "Нижневартовск", "ООО «ПТК», ООО «КомТрансАвто»", "ООО «ЖКАП»"],
    ["nvr", "Нижневартовский район", "ООО «КомТрансАвто»", "МУП «СЖКХ»"],
    ["nefteyugansk", "Нефтеюганск", "ООО «АльфаТранс»", "ООО «Ситиматик - Югра»"],
    ["nefr", "Нефтеюганский район", "ООО «ПТК»", "ООО «Ситиматик - Югра», ООО «МОНТАЖСТРОЙСЕРВИС»"],
    ["nyagan", "Нягань", "ООО «КомТрансАвто»", "МП МО «Чистый город»"],
    ["kogalym", "Когалым", "ООО «КомТрансАвто»", "ООО «Югратрансавто»"],
    ["megion", "Мегион", "ООО «ПТК»", "ООО «ЖКАП»"],
    ["langepas", "Лангепас", "ООО «КомТрансАвто»", "ООО «ГРАНИТ»"],
    ["raduzhny", "Радужный", "ООО «КомТрансАвто»", "МУП «Радужныйтеплосеть»"],
    ["pokachi", "Покачи", "ООО «КомТрансАвто»", "ООО «Эколайт»"],
    ["pytyah", "Пыть-Ях", "ООО «КомТрансАвто»", "ООО «Ситиматик - Югра»"],
    ["uray", "Урай", "ООО «КомТрансАвто»", "АО «Югра-Экология»"],
    ["yugorsk", "Югорск", "ООО «ПТК»", "МУП «Югорскэнергогаз»"],
    ["sovr", "Советский район", "ООО «ЭКО Ресурс»", "ООО «ЭКО Ресурс»"],
    ["kond", "Кондинский район", "ООО «ПТК»", "ООО «Сервис плюс», АО «Югра-Экология»"],
    ["oktr", "Октябрьский район", "ООО «КомТрансАвто»", "ООО «Югратрансавто», АО «Югра-Экология»"],
    ["bel", "Белоярский район", "ООО «КомТрансАвто»", "АО «ЮКЭК-Белоярский»"],
    ["berr", "Берёзовский район", "ООО «КомТрансАвто»", "АО «Югра-Экология»"]
  ];
  (function () {
    var sel = $("#mo"), svg = $(".map__svg"), g = $(".map__pts"), tip = $(".map__tip"), ttx = $("text", tip), trc = $("rect", tip);
    var ch = $(".chain"), ct = $(".chain__t"), ft = $('[data-f="t"]'), fp = $('[data-f="p"]'), NS = "http://www.w3.org/2000/svg", nodes = {};
    MO.forEach(function (m) { var o = d.createElement("option"); o.value = m[0]; o.textContent = m[1]; sel.appendChild(o); });
    function pick(k, focus) {
      var m = MO.filter(function (x) { return x[0] === k; })[0]; if (!m) return;
      sel.value = k; ct.textContent = m[1]; ft.textContent = m[2]; fp.textContent = m[3];
      [ft, fp].forEach(function (b) { b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash"); });
      Object.keys(nodes).forEach(function (n) { nodes[n].classList.toggle("is-on", n === k); nodes[n].setAttribute("aria-pressed", n === k); });
      if (nodes[k]) g.appendChild(nodes[k]);
      if (focus && nodes[k]) nodes[k].focus();
    }
    function showTip(k) {
      var n = nodes[k]; if (!n) { tip.classList.remove("is-on"); return; }
      var m = MO.filter(function (x) { return x[0] === k; })[0], xy = n.__xy, fs = Math.max(20, 13 * 1000 / (svg.clientWidth || 1000)), hh = fs * 2; ttx.textContent = m[1]; ttx.style.fontSize = fs + "px"; trc.setAttribute("height", hh);
      var w = ttx.getComputedTextLength() + fs * 1.4, x = Math.max(0, Math.min(1000 - w, xy[0] - w / 2)), y = xy[1] - hh - 22; if (y < 0) y = xy[1] + 22;
      trc.setAttribute("width", w); trc.setAttribute("x", x); trc.setAttribute("y", y); ttx.setAttribute("x", x + fs * .7); ttx.setAttribute("y", y + fs * 1.35); tip.classList.add("is-on");
    }
    sel.addEventListener("change", function () { pick(sel.value); });
    pick("hm");
    fetch("geo.json").then(function (r) { return r.json(); }).then(function (geo) {
      svg.setAttribute("viewBox", geo.viewBox.join(" ")); $(".map__land").setAttribute("d", geo.region);
      MO.forEach(function (m, i) {
        var p = geo.points[m[0]]; if (!p) return;
        var el = d.createElementNS(NS, "g"); el.setAttribute("tabindex", "0"); el.setAttribute("role", "button"); el.setAttribute("aria-label", m[1]);
        el.innerHTML = '<circle class="halo" cx="' + p.xy[0] + '" cy="' + p.xy[1] + '" r="13"/><circle cx="' + p.xy[0] + '" cy="' + p.xy[1] + '" r="8"/><circle cx="' + p.xy[0] + '" cy="' + p.xy[1] + '" r="22" fill="transparent" stroke="none"/>';
        el.__xy = p.xy; nodes[m[0]] = el; g.appendChild(el);
        el.addEventListener("click", function () { pick(m[0]); showTip(m[0]); });
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(m[0]); showTip(m[0]); }
          var n = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
          if (n) { e.preventDefault(); var j = (i + n + MO.length) % MO.length; pick(MO[j][0], true); showTip(MO[j][0]); }
        });
        el.addEventListener("pointerenter", function () { showTip(m[0]); });
        el.addEventListener("focus", function () { showTip(m[0]); });
        el.addEventListener("pointerleave", function () { showTip(sel.value); });
      });
      pick(sel.value); showTip(sel.value);
      if (G && !mqR.matches && K.onView) { var shown = false; K.onView(svg, function (v) { if (v && !shown) { shown = true; G.from(".map__pts g", { scale: 0, transformOrigin: "50% 50%", duration: .6, stagger: .03, ease: "back.out(2)", clearProps: "transform" }); } }); }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }).catch(function () { $(".map").hidden = true; });
  })();

  /* ---------- экоцентры: Яндекс Карта только по нажатию ---------- */
  (function () {
    var box = $(".ymap"), fr = box && $("iframe", box), G2 = { ec_hm: [69.05152, 61.00395], ec_s1: [73.45698, 61.25749] };
    $$("[data-map]").forEach(function (b) {
      b.addEventListener("click", function () {
        var li = b.closest(".pt"), k = li.dataset.pt, c = G2[k]; if (!c) return;
        $$(".pt").forEach(function (p) { p.classList.toggle("is-on", p === li); });
        fr.src = "https://yandex.ru/map-widget/v1/?ll=" + c[0] + "," + c[1] + "&z=15&pt=" + c[0] + "," + c[1] + ",pm2rdm"; box.hidden = false;
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      });
    });
  })();

  /* ---------- форма: состояние кнопки ---------- */
  $$("form[data-demo-form]").forEach(function (f) { f.addEventListener("submit", function () { var b = $(".btn", f); b && b.classList.add("is-busy"); }, true); });

  function start() { heroIn(); scrollFx(); }
  var go = false; function once() { if (!go) { go = true; start(); } } (d.fonts ? d.fonts.ready : Promise.resolve()).then(once); setTimeout(once, 1500);
})();
