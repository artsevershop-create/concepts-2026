(function () {
  "use strict";
  var d = document, root = d.documentElement, KIT = window.KIT || {}, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap, ST = window.ScrollTrigger;
  if (G) G.registerPlugin.apply(G, [ST, window.DrawSVGPlugin, window.MotionPathPlugin, window.SplitText].filter(Boolean));

  /* ===== видео первого экрана: грузим после первого кадра, при reduced — постер ===== */
  var vid = $(".hero-vid");
  function vidOn() {
    if (!vid) return;
    if (RM.matches || KIT.still) { vid.pause(); vid.classList.remove("on"); return; }
    vid.preload = "auto"; var p = vid.play(); if (p && p.then) p.then(function () { vid.classList.add("on"); }).catch(function () {});
  }
  addEventListener("load", function () { setTimeout(vidOn, 400); });
  RM.addEventListener && RM.addEventListener("change", vidOn);
  d.addEventListener("kit:still", vidOn);

  /* ===== шторка + вход hero ===== */
  var curtain = $(".curtain"), first = !root.classList.contains("seen");
  function heroIn() {
    if (window.BEANS) window.BEANS.start();
    if (!G || RM.matches) return;
    var tl = G.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero-media", { scale: 1.12, duration: 2.4, ease: "power2.out" }, 0)
      .from(".hl>span", { yPercent: 110, duration: 1.3, stagger: .12 }, .2)
      .from(".hero-row", { opacity: 0, y: 24, duration: 1 }, .8)
      .from(".hero-cta .btn", { opacity: 0, y: 18, duration: .9, stagger: .1 }, 1)
      .from(".hero-side>*", { opacity: 0, x: 24, duration: 1, stagger: .12 }, 1.1)
      .from(".hdr", { opacity: 0, duration: 1 }, .4);
  }
  if (curtain && first && G && !RM.matches) {
    G.timeline({ onComplete: function () { curtain.remove(); } })
      .from(".curtain-in img", { opacity: 0, y: 10, duration: .35 })
      .from(".curtain-bean", { y: -40, opacity: 0, duration: .35, ease: "bounce.out" }, .1)
      .to(curtain, { clipPath: "inset(0 0 100% 0)", duration: .55, ease: "expo.inOut" }, .5)
      .add(heroIn, .55);
  } else { if (curtain) curtain.remove(); heroIn(); }

  /* ===== курсор-боб ===== */
  var cur = $(".bean-cur");
  if (cur && FINE && !RM.matches) {
    var dot = $(".bc-dot", cur), ring = $(".bc-ring", cur), tag = $(".bc-tag", cur);
    var mx = -100, my = -100, rx = -100, ry = -100, id = 0;
    function tick() {
      rx += (mx - rx) * .2; ry += (my - ry) * .2;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      id = Math.abs(mx - rx) + Math.abs(my - ry) > .2 ? requestAnimationFrame(tick) : 0;
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return; mx = e.clientX; my = e.clientY; if (!id) id = requestAnimationFrame(tick);
      var t = e.target, a = t.closest && t.closest("a,button,summary,label,[data-cur]");
      var txt = t.closest && t.closest("input,textarea,select");
      cur.classList.toggle("is-text", !!txt);
      cur.classList.toggle("is-link", !!a && !txt);
      cur.classList.toggle("is-push", !a && !!(t.closest && t.closest(".hero")));
      tag.textContent = a ? (a.getAttribute("data-cur") || (a.href && /^tel:/.test(a.getAttribute("href") || "") ? "Звонок" : a.href && /^mailto:/.test(a.getAttribute("href") || "") ? "Письмо" : "")) : "";
    }, { passive: true });
    d.addEventListener("mouseleave", function () { mx = my = -100; if (!id) id = requestAnimationFrame(tick); });
  }

  /* ===== кнопки: заливка из точки входа ===== */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    b.addEventListener("pointerleave", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
  });

  /* ===== карточки: свет за курсором ===== */
  $$(".card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--x", (e.clientX - r.left) + "px"); c.style.setProperty("--y", (e.clientY - r.top) + "px"); });
  });

  /* ===== прогресс чтения ===== */
  var prog = $(".progress"), pt = false;
  function progUpd() { pt = false; var h = root.scrollHeight - innerHeight; prog.style.setProperty("--p", h > 0 ? (scrollY / h).toFixed(4) : 0); }
  addEventListener("scroll", function () { if (!pt) { pt = true; requestAnimationFrame(progUpd); } }, { passive: true }); progUpd();

  /* ===== меню: бегунок под текущим разделом ===== */
  var links = $$(".nav a[href^='#']:not(.nav-tel)"), run = $(".nav-run"), nav = $(".nav");
  function runTo(a) {
    links.forEach(function (l) { l.classList.toggle("is-on", l === a); });
    if (!run) return; if (!a) { run.style.opacity = 0; return; }
    var nr = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
    run.style.opacity = 1; run.style.width = r.width + "px"; run.style.transform = "translateX(" + (r.left - nr.left) + "px)";
  }
  var secs = links.map(function (l) { return $(l.hash); }).filter(Boolean), cur2 = null;
  function spy() {
    var y = innerHeight * .35, hit = null;
    secs.forEach(function (s, i) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) hit = links[i]; });
    if (hit !== cur2) { cur2 = hit; runTo(hit); }
  }
  addEventListener("scroll", function () { requestAnimationFrame(spy); }, { passive: true }); addEventListener("resize", function () { cur2 = null; spy(); });

  /* ===== параллакс фото ===== */
  if (G && ST && !RM.matches) {
    $$("[data-par]").forEach(function (img) {
      G.fromTo(img, { yPercent: -8 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }

  /* ===== СЦЕНА «Путь боба»: pin + scrub, DrawSVG, бобы по MotionPath, ручное управление ===== */
  var path = $("#path"), sts = $$(".st", path), names = ["Поля", "Элеваторы", "Экстракция", "Рафинация и дезодорация", "Фасовка масла", "Шрот", "Изолят, клетчатка, мука"];
  var pcI = $(".pc-i", path), pcT = $(".pc-t", path), stage = 0, pathST = null;
  function staticPath() { sts.forEach(function (s) { s.classList.add("on"); }); }
  var wide = matchMedia("(min-width:901px)");
  if (G && ST && window.DrawSVGPlugin && window.MotionPathPlugin && !RM.matches && wide.matches) {
    var runs = $$(".run", path), main = $("#pmain"), br = $("#pbranch");
    G.set(runs, { opacity: 0 });
    var tl = G.timeline({ defaults: { ease: "none" } });
    tl.fromTo(main, { drawSVG: "0%" }, { drawSVG: "100%", duration: 6 }, 0)
      .fromTo(br, { drawSVG: "0%" }, { drawSVG: "100%", duration: 3 }, 3.2);
    runs.forEach(function (r, i) {
      var isB = r.classList.contains("rb");
      tl.set(r, { opacity: 1 }, (isB ? 3.2 : 0) + i * .35)
        .to(r, { motionPath: { path: isB ? br : main, align: isB ? br : main, alignOrigin: [.5, .5] }, duration: isB ? 2.8 : 5.4, ease: "power1.inOut" }, (isB ? 3.2 : 0) + i * .35);
    });
    // этапы по ходу прокрутки (позиции этапов на шкале timeline)
    var at = [0, 1.4, 3, 4.3, 5.8, 4.55, 6], order = [0, 1, 2, 3, 5, 4, 6];
    pathST = ST.create({
      trigger: path, start: "top top", end: "+=" + Math.round(innerHeight * 2.4), pin: ".path-pin", scrub: .6, animation: tl,
      onUpdate: function (self) {
        var t = self.progress * tl.duration(), n = 0;
        for (var i = 0; i < order.length; i++) if (t >= at[order[i]] - .05) n = i;
        var real = order[n]; if (real !== stage) markAt(real);
      }
    });
    function markAt(n) { stage = n; sts.forEach(function (s) { var k = +s.dataset.st; s.classList.toggle("on", reached(k, n)); }); pcI.textContent = (order.indexOf(n) + 1) + "/7"; pcT.textContent = names[n]; }
    function reached(k, n) { var on = order.indexOf(n); return order.indexOf(k) <= on; }
    markAt(0);
    $$(".pc-btn", path).forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Math.max(0, Math.min(6, order.indexOf(stage) + (+b.dataset.step)));
        var y = pathST.start + (at[order[i]] + .1) / tl.duration() * (pathST.end - pathST.start);
        if (KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: "smooth" });
      });
    });
  } else {
    staticPath(); pcI.textContent = "7/7"; pcT.textContent = "Все этапы";
    $$(".pc-btn", path).forEach(function (b) { b.hidden = true; });
  }

  /* ===== история: крупный год следует за прокруткой ===== */
  var big = $(".hist-big"), items = $$(".hist-list li");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { items.forEach(function (i) { i.classList.toggle("is-on", i === e.target); }); if (big) big.textContent = e.target.dataset.y; } });
    }, { rootMargin: "-45% 0px -50% 0px" });
    items.forEach(function (i) { io.observe(i); });
  }

  /* ===== карта адресов: схема + список, синхронно; настоящая карта по клику ===== */
  var svg = $(".map"), list = $(".addr");
  fetch("geo.json").then(function (r) { return r.json(); }).then(function (g) {
    var amur = g.points.filter(function (p) { return p.city !== "Москва"; });
    var lon0 = 127.1, lon1 = 128.85, lat0 = 50.12, lat1 = 51.0, Wm = 600, Hm = 420, k = Math.cos(50.5 * Math.PI / 180);
    function X(lon) { return 40 + (lon - lon0) / (lon1 - lon0) * (Wm - 80); } function Y(lat) { return 30 + (lat1 - lat) / (lat1 - lat0) * (Hm - 60); }
    var grid = $(".m-grid", svg), ns = "http://www.w3.org/2000/svg", html = "";
    for (var gx = 0; gx <= Wm; gx += 50) html += '<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + Hm + '"/>';
    for (var gy = 0; gy <= Hm; gy += 50) html += '<line x1="0" y1="' + gy + '" x2="' + Wm + '" y2="' + gy + '"/>';
    grid.innerHTML = html;
    var bl = amur[0], be = amur.filter(function (p) { return p.city === "Белогорск"; })[0];
    $(".m-link", svg).setAttribute("d", "M" + X(bl.lon) + " " + Y(bl.lat) + " L" + X(be.lon) + " " + Y(be.lat));
    var ptsG = $(".m-pts", svg), all = g.points;
    // в Благовещенске две точки в 200 м — разводим подписи
    var lab = { amur17: [16, -30, "start"], perv31: [18, 22, "start"], bel18: [-16, -18, "end"] };
    function sel(id, scroll) {
      $$(".m-pt", svg).forEach(function (n) { n.classList.toggle("on", n.dataset.id === id); });
      $$("li", list).forEach(function (n) { var on = n.dataset.id === id; n.classList.toggle("on", on); var bt = $("button.a-h", n); if (bt) bt.setAttribute("aria-expanded", on); });
    }
    amur.forEach(function (p, i) {
      var gg = d.createElementNS(ns, "g"), x = X(p.lon) + (p.id === "perv31" ? 8 : 0), y = Y(p.lat) + (p.id === "perv31" ? 8 : 0), l = lab[p.id];
      gg.setAttribute("class", "m-pt"); gg.dataset.id = p.id; gg.setAttribute("tabindex", "0"); gg.setAttribute("role", "button"); gg.setAttribute("aria-label", p.city + ", " + p.addr);
      gg.innerHTML = '<circle class="m-hit" cx="' + x + '" cy="' + y + '" r="38"/><circle cx="' + x + '" cy="' + y + '" r="9"/>' + (p.id !== "perv31" ? '<text class="m-city" x="' + (x + l[0]) + '" y="' + (y + l[1]) + '" text-anchor="' + l[2] + '">' + p.city + '</text>' : "") +
        '<text x="' + (x + l[0]) + '" y="' + (y + l[1] + (p.id === "perv31" ? 0 : 22)) + '" text-anchor="' + l[2] + '">' + p.addr + '</text>';
      gg.addEventListener("click", function () { sel(p.id); });
      gg.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sel(p.id); } });
      ptsG.appendChild(gg);
    });
    var who = { amur17: "Приёмная, отделы продаж, закуп сои", perv31: "Масложировая продукция, доставка «Масло ДВ»", bel18: "МЭЗ «Амурский»", msk: "Представительство, белковая продукция" };
    all.forEach(function (p) {
      var li = d.createElement("li"); li.dataset.id = p.id;
      li.innerHTML = '<button class="a-h" type="button" aria-expanded="false"><b>' + p.city + ", " + p.addr + '</b><span>' + who[p.id] + '</span></button>' +
        '<div class="a-act"><button type="button" class="a-show">Показать на карте</button><a href="https://yandex.ru/maps/?rtext=~' + p.lat + "," + p.lon + '" target="_blank" rel="noopener">Построить маршрут</a></div>';
      $(".a-h", li).addEventListener("click", function () { sel(p.id); });
      $(".a-show", li).addEventListener("click", function () {
        var box = $(".map-real"), f = $("iframe", box); box.hidden = false;
        f.src = "https://yandex.ru/map-widget/v1/?ll=" + p.lon + "," + p.lat + "&z=15&pt=" + p.lon + "," + p.lat + ",pm2rdm";
      });
      list.appendChild(li);
    });
    var li4 = d.createElement("li"); li4.innerHTML = '<div class="a-h"><b>Благовещенск, ул. Амурская, 4</b><span>Амурагрокомплекс: приёмная, отдел сбыта · <a href="https://yandex.ru/maps/?text=' + encodeURIComponent("Благовещенск, Амурская улица, 4") + '" target="_blank" rel="noopener">Открыть в Яндекс Картах</a></span></div>';
    list.appendChild(li4);
    sel("amur17");
  }).catch(function () {});

  if (ST) addEventListener("load", function () { ST.refresh(); });
})();
