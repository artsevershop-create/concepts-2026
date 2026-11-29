/* ТЗК‑АЭРО: hero «уровень топлива», снег над перроном, сцена «Путь топлива» на прокрутке, курсор-прицел, кнопки, шапка */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  function start() {
    var K = window.KIT || {}, RED = !!K.REDUCED, FINE = !!K.FINE, G = window.gsap, ST = window.ScrollTrigger;

    /* шторка: только первый заход за сессию */
    var cur = $(".curtain"), first = !root.classList.contains("seen") && !RED;
    try { sessionStorage.setItem("tz-seen", 1); } catch (e) {}
    if (first && cur) setTimeout(function () { cur.classList.add("off"); }, 750);

    /* hero: топливо заполняет логотип снизу вверх, строки из маски, фото раскрывается слева */
    var wf = $(".wm-fill");
    if (G && !RED) {
      var tl = G.timeline({ delay: first ? .9 : .15, defaults: { ease: "power3.out" } });
      var lv = { v: 100 };
      G.set(".h1-sub .ln>span", { yPercent: 110 });
      G.set("[data-h]", { autoAlpha: 0, y: 22 });
      G.set(".hp-frame", { clipPath: "inset(0 100% 0 0)" });
      wf.style.setProperty("--lvo", 1);
      tl.to(lv, { v: 0, duration: 1.5, ease: "power2.inOut", onUpdate: function () { wf.style.setProperty("--lvl", lv.v + "%"); } }, 0)
        .to(wf, { "--lvo": 0, duration: .3 }, 1.45)
        .to(".kicker", { autoAlpha: 1, y: 0, duration: .7 }, .2)
        .to(".h1-sub .ln>span", { yPercent: 0, duration: 1, stagger: .12 }, .55)
        .to(".hp-frame", { clipPath: "inset(0 0% 0 0)", duration: 1.6, ease: "expo.inOut" }, .7)
        .to(".lead,.cta", { autoAlpha: 1, y: 0, duration: .8, stagger: .1 }, 1.1)
        .to(".trust", { autoAlpha: 1, y: 0, duration: .8 }, 1.4);
    }

    /* «тихая жизнь» фото: параллакс за мышью и при прокрутке */
    var hImg = $(".hp-frame img"), hero = $(".hero");
    if (G && !RED && hImg) {
      if (FINE) {
        var qx = G.quickTo(hImg, "x", { duration: 1.2, ease: "power3" }), qy = G.quickTo(hImg, "y", { duration: 1.2, ease: "power3" });
        hero.addEventListener("pointermove", function (e) { qx((e.clientX / innerWidth - .5) * -14); qy((e.clientY / innerHeight - .5) * -8); });
      }
      if (ST) G.to(".hp-frame", { yPercent: -6, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    }

    /* снег над перроном: ≤ 46 частиц, засыпает вне экрана */
    var cv = $(".snow");
    if (cv && K.raf) {
      var cx = cv.getContext("2d"), P = [], W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
      function size() { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
      size(); addEventListener("resize", size);
      var n = innerWidth < 700 ? 22 : 46;
      for (var i = 0; i < n; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .012 + Math.random() * .03, w: Math.random() * 6.28 });
      K.raf(cv, function (t, dt) {
        cx.clearRect(0, 0, W, H); cx.fillStyle = "rgba(220,232,245,.75)";
        P.forEach(function (p) {
          p.y += p.s * dt / 1000 * (1 + p.r * .4); p.w += dt / 1600; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
          cx.beginPath(); cx.arc((p.x * W + Math.sin(p.w) * 14), p.y * H, p.r, 0, 6.28); cx.fill();
        });
      });
    }

    /* бегущая строка: ускоряется от скорости прокрутки */
    var mq = $(".marq-in");
    if (mq && K.raf && !RED) {
      var mx = 0, boost = 0, lastY = scrollY;
      addEventListener("scroll", function () { boost = Math.min(8, Math.abs(scrollY - lastY) * .15); lastY = scrollY; }, { passive: true });
      K.raf(mq, function (t, dt) { var half = mq.scrollWidth / 2; mx -= (0.04 + boost * .05) * dt; boost *= .92; if (-mx > half) mx += half; mq.style.transform = "translate3d(" + mx.toFixed(1) + "px,0,0)"; }, 60);
    }

    /* прогресс чтения */
    var pr = $(".progress i");
    addEventListener("scroll", function () { pr.style.transform = "scaleX(" + (scrollY / Math.max(1, root.scrollHeight - innerHeight)).toFixed(4) + ")"; }, { passive: true });

    /* меню: бегунок под пунктом и текущий раздел */
    var nav = $(".hdr nav"), run = $(".runner"), links = $$(".hdr nav a");
    function moveRun(a) { if (!a) { run.style.opacity = 0; return; } run.style.opacity = 1; run.style.width = a.offsetWidth + "px"; run.style.transform = "translateX(" + a.offsetLeft + "px)"; }
    var active = null;
    links.forEach(function (a) { a.addEventListener("pointerenter", function () { moveRun(a); }); });
    nav.addEventListener("pointerleave", function () { moveRun(active); });
    var secIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; active = links.filter(function (a) { return a.hash === "#" + e.target.id; })[0] || null; links.forEach(function (a) { a.toggleAttribute("aria-current", a === active); }); moveRun(active); }); }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = $(a.hash); if (s) secIO.observe(s); });

    /* кнопки: заливка из точки входа */
    $$(".btn--fill").forEach(function (b) {
      b.setAttribute("data-fx", "");
      b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--bx", (e.clientX - r.left) + "px"); b.style.setProperty("--by", (e.clientY - r.top) + "px"); });
    });

    /* подсветка карточек за курсором */
    if (FINE) $$(".spot").forEach(function (el) { el.addEventListener("pointermove", function (e) { var r = el.getBoundingClientRect(); el.style.setProperty("--x", e.clientX - r.left + "px"); el.style.setProperty("--y", e.clientY - r.top + "px"); }); });

    /* наклон сертификата */
    var cert = $(".tilt");
    if (cert && FINE && !RED) {
      cert.addEventListener("pointermove", function (e) { var r = cert.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; cert.style.transform = "perspective(900px) rotateY(" + (x * 8).toFixed(2) + "deg) rotateX(" + (-y * 8).toFixed(2) + "deg)"; });
      cert.addEventListener("pointerleave", function () { cert.style.transform = ""; });
    }

    /* курсор-прицел */
    var cu = $(".cur");
    if (cu && FINE && !RED) {
      var dot = $(".cur-dot"), ring = $(".cur-ring"), lab = $(".cur-ring b"), tx = -99, ty = -99, rx = -99, ry = -99, id = 0;
      function loop() { rx += (tx - rx) * .2; ry += (ty - ry) * .2; ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)"; id = Math.abs(tx - rx) + Math.abs(ty - ry) > .2 ? requestAnimationFrame(loop) : 0; }
      addEventListener("pointermove", function (e) {
        tx = e.clientX; ty = e.clientY; dot.style.transform = "translate(" + tx + "px," + ty + "px)"; cu.classList.remove("is-hide"); if (!id) id = requestAnimationFrame(loop);
        var t = e.target.closest ? e.target.closest("[data-cur],a,button") : null, isFig = t && /FIGURE/.test(t.tagName);
        cu.classList.toggle("is-link", !!t && !isFig); cu.classList.toggle("is-sight", !!isFig);
        lab.textContent = t ? (t.getAttribute("data-cur") || (t.tagName === "BUTTON" ? "Выбрать" : "Открыть")) : "";
      }, { passive: true });
      d.addEventListener("pointerleave", function () { cu.classList.add("is-hide"); });
      root.style.cursor = "";
    }

    /* СЦЕНА «Путь топлива» */
    var STG = [
      ["Приём", "Приём авиаГСМ и спецжидкостей. Общество само эксплуатирует, обслуживает и ремонтирует средства приёма.", null],
      ["Очистка", "Средства очистки ГСМ — в эксплуатации и техническом обслуживании ТЗК‑АЭРО.", null],
      ["Перекачка", "Средства перекачки ГСМ: эксплуатация, техническое обслуживание и ремонт.", null],
      ["Хранение", "Хранение авиатоплива в резервуарном парке склада ГСМ. Склад относится к опасным производственным объектам — свидетельство А71‑02095.", "img/tanks.webp"],
      ["Контроль качества", "Лабораторный контроль качества авиаГСМ и спецжидкостей. Подтверждён сертификатом соответствия КК040723.271.", "img/lab.webp", "Контроль"],
      ["Выдача на заправку", "Выдача ГСМ на заправку — по требованиям федеральных авиационных правил и международных стандартов.", null, "Выдача"],
      ["Заправка ВС", "Своевременная и надёжная заправка воздушных судов авиаГСМ, обеспечивающая безопасность полётов.", "img/refuel.webp", "Заправка"]
    ];
    var path = $("#pipeFg"), svg = $(".pipe"), drop = $(".drop"), gN = $(".nodes"), tabs = $(".stages"), card = $(".stage-card");
    var XS = [70, 310, 450, 640, 820, 980, 1140]; function atX(x) { var a = 0, b = L; for (var k = 0; k < 30; k++) { var m = (a + b) / 2; if (path.getPointAtLength(m).x < x) a = m; else b = m; } return a / L; }
    var L = path.getTotalLength(), NS = "http://www.w3.org/2000/svg", nodes = [], btns = [], frac = [], curI = -1;
    STG.forEach(function (s, i) {
      var f = atX(XS[i]), pt = path.getPointAtLength(f * L); frac.push(f);
      var g = d.createElementNS(NS, "g"); g.setAttribute("class", "node"); g.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
      var c = d.createElementNS(NS, "circle"); c.setAttribute("r", 11); g.appendChild(c);
      var tx = d.createElementNS(NS, "text"); tx.setAttribute("y", pt.y < 110 ? -26 : 40); tx.textContent = (s[3] || s[0]).toUpperCase(); g.appendChild(tx);
      gN.appendChild(g); nodes.push(g);
      var b = d.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.id = "stg" + i; b.setAttribute("aria-controls", "stgPanel");
      b.innerHTML = '<span class="num">' + String(i + 1).padStart(2, "0") + "</span>" + s[0]; tabs.appendChild(b); btns.push(b);
    });
    card.id = "stgPanel";
    path.style.strokeDasharray = L;
    var img = $(".sc-media img"), noph = $(".sc-noph");
    function setStage(i) {
      if (i === curI) return; curI = i; var s = STG[i];
      btns.forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      card.setAttribute("aria-labelledby", "stg" + i);
      $(".sc-n", card).textContent = String(i + 1).padStart(2, "0") + " / 07"; $("h3", card).textContent = s[0]; $(".sc-d", card).textContent = s[1];
      if (s[2]) { img.hidden = false; noph.textContent = ""; img.classList.add("swap"); img.src = s[2]; img.alt = s[0] + " — фото с сайта компании"; requestAnimationFrame(function () { requestAnimationFrame(function () { img.classList.remove("swap"); }); }); }
      else { img.hidden = true; img.alt = ""; noph.textContent = String(i + 1).padStart(2, "0"); }
    }
    function render(p) {
      p = Math.max(0, Math.min(1, p));
      path.style.strokeDashoffset = (L * (1 - p)).toFixed(1);
      var pt = path.getPointAtLength(p * L); drop.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
      var i = 0; frac.forEach(function (f, k) { if (p >= f - .015) i = k; nodes[k].classList.toggle("on", p >= f - .015); nodes[k].classList.toggle("cur", false); });
      nodes[i].classList.add("cur"); setStage(i);
    }
    var prog = { p: 0 }, st = null;
    render(0);
    var pinOK = G && ST && !RED && innerWidth >= 900;
    if (pinOK) {
      st = ST.create({ trigger: ".path", pin: ".path-pin", start: "top top", end: "+=2600", scrub: .6, onUpdate: function (s) { prog.p = s.progress; render(s.progress); } });
    }
    function go(i) {
      var target = frac[i] + (i === 0 ? -.02 : .005);
      if (st) { var y = st.start + (st.end - st.start) * target; if (K.lenis) K.lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: "smooth" }); }
      else if (G && !RED) G.to(prog, { p: target, duration: .9, ease: "power2.inOut", onUpdate: function () { render(prog.p); } });
      else render(target);
    }
    btns.forEach(function (b, i) {
      b.addEventListener("click", function () { go(i); });
      b.addEventListener("keydown", function (e) { var k = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0; if (!k) return; e.preventDefault(); var j = (i + k + btns.length) % btns.length; btns[j].focus(); go(j); });
    });
    /* без закрепления: при первом показе топливо само проходит путь до хранения */
    if (!pinOK && G && !RED && K.onView) { var once = false; K.onView($(".path-scheme"), function (v) { if (v && !once) { once = true; G.to(prog, { p: frac[3] + .005, duration: 2.4, ease: "power1.inOut", onUpdate: function () { render(prog.p); } }); } }, { threshold: .5 }); }

    if (ST) addEventListener("load", function () { ST.refresh(); });
  }
  if (window.KIT) start(); else d.addEventListener("kit:ready", start);
})();
