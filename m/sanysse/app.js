/* «Шанхай Спецтехника» — концепция. Vanilla JS + GSAP (ScrollTrigger, SplitText, DrawSVG) из ../../kit/vendor */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  var mqFine = matchMedia("(hover:hover) and (pointer:fine)");
  var REDUCED = function () { return mqReduce.matches; };
  var G = window.gsap;
  var M = window.SSE_MACHINES, CAT = window.SSE_CAT, OFF = window.SSE_OFFICES, GEO = window.SSE_GEO;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var nb = function (s) { return String(s).replace(/ (?=\S{1,2} )/g, " "); };

  function start() {
    if (G) { G.registerPlugin.apply(G, [window.ScrollTrigger, window.SplitText, window.DrawSVGPlugin].filter(Boolean)); }
    curtain(); cursor(); buttons(); spotlight(); hero(); pick(); tour(); parts(); parallax(); map(); progress(); runner(); formHelpers();
  }

  /* ---------- шторка ---------- */
  var introDelay = 0;
  function curtain() {
    var c = $(".curtain"); if (!c) return;
    if (root.classList.contains("seen") || REDUCED()) { c.remove(); return; }
    introDelay = .55;
    setTimeout(function () { c.classList.add("off"); try { sessionStorage.setItem("sse-seen", "1"); } catch (e) {} setTimeout(function () { c.remove(); }, 800); }, 650);
  }

  /* ---------- курсор-ковш: точка + контур ковша с инерцией, наклон по скорости ---------- */
  function cursor() {
    var c = $(".cur"); if (!c) return;
    var ring = $(".cur-ring", c), dot = $(".cur-dot", c), lab = $("b", ring);
    var x = -100, y = -100, rx = x, ry = y, id = 0, vx = 0;
    function on() { return mqFine.matches && !REDUCED(); }
    function loop() {
      var dx = x - rx, dy = y - ry; rx += dx * .2; ry += dy * .2; vx += ((dx * .6) - vx) * .2;
      var tilt = Math.max(-28, Math.min(28, vx));
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px) rotate(" + tilt.toFixed(1) + "deg)";
      dot.style.transform = "translate(" + x + "px," + y + "px)";
      id = Math.abs(dx) + Math.abs(dy) + Math.abs(vx) > .2 ? requestAnimationFrame(loop) : 0;
    }
    function set(e) {
      var t = e.target.closest && e.target.closest("[data-spot],[data-cur],a,button,label,[data-drag]");
      c.classList.remove("is-link", "is-spot");
      if (!t) return;
      if (t.hasAttribute("data-spot")) { c.classList.add("is-spot"); lab.textContent = "Узел"; return; }
      if (t.matches("input,select,textarea,label")) return;
      c.classList.add("is-link"); lab.textContent = t.getAttribute("data-cur") || (t.hasAttribute("data-drag") ? "Листать" : "Открыть");
    }
    function init() {
      if (!on()) { root.classList.remove("has-cur"); c.classList.add("is-hide"); return; }
      root.classList.add("has-cur");
    }
    d.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || !on()) return;
      x = e.clientX; y = e.clientY; c.classList.remove("is-hide"); set(e); if (!id) id = requestAnimationFrame(loop);
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-hide"); });
    d.addEventListener("pointerdown", function () { ring.style.scale = ".85"; });
    d.addEventListener("pointerup", function () { ring.style.scale = ""; });
    mqFine.addEventListener("change", init); mqReduce.addEventListener("change", init); init();
  }

  /* ---------- кнопки: заливка из точки входа ---------- */
  function buttons() {
    $$(".btn").forEach(function (b) {
      b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--mx", (e.clientX - r.left) + "px"); b.style.setProperty("--my", (e.clientY - r.top) + "px"); });
    });
  }
  function spotlight() {
    $$(".qa").forEach(function (q) {
      q.addEventListener("pointermove", function (e) { var r = q.getBoundingClientRect(); q.style.setProperty("--x", (e.clientX - r.left) + "px"); q.style.setProperty("--y", (e.clientY - r.top) + "px"); });
    });
  }

  /* ---------- HERO: машина, метки, смена машины, вход и тихая жизнь ---------- */
  var cur = "sy1250h", openIdx = -1, pinned = false, closeT = 0;
  function hero() {
    var stage = $("[data-stage]"), img = $("[data-m-img]"), list = $("[data-spots]"), card = $("[data-card]"), mimg = $(".m-img");
    var kEl = $("[data-card-k]"), vEl = $("[data-card-v]"), dEl = $("[data-card-d]"), dots = $("[data-dots]");
    var tabs = $$("[data-pick-machine]");

    function build() {
      var m = M[cur]; list.textContent = "";
      m.spots.forEach(function (s, i) {
        var li = d.createElement("li"), b = d.createElement("button");
        b.type = "button"; b.className = "spot"; b.setAttribute("data-spot", i);
        b.style.setProperty("--x", s.x); b.style.setProperty("--y", s.y); b.style.setProperty("--i", i);
        b.setAttribute("aria-label", s.k + ": " + s.v); b.setAttribute("aria-expanded", "false");
        b.innerHTML = "<i>" + (i + 1) + "</i>";
        li.appendChild(b); list.appendChild(li);
      });
      dots.innerHTML = m.spots.map(function () { return "<i></i>"; }).join("");
    }
    /* карточка: справа от метки, у края экрана — переворот влево, по вертикали — в пределах экрана (механика Tooltip, 21st.dev) */
    function place(btn) {
      if (matchMedia("(max-width:900px)").matches) { card.style.left = card.style.top = ""; return; }
      var sr = stage.getBoundingClientRect(), br = btn.getBoundingClientRect(), cw = card.offsetWidth, ch = card.offsetHeight;
      var cx = br.left + br.width / 2, cy = br.top + br.height / 2, gap = 30;
      var left = cx + gap, flip = left + cw > innerWidth - 16;
      if (flip) left = cx - gap - cw;
      left = Math.max(12, left);
      var top = Math.min(Math.max(cy - 46, 90), innerHeight - ch - 16);
      card.classList.toggle("flip", flip);
      card.style.left = (left - sr.left) + "px"; card.style.top = (top - sr.top) + "px";
    }
    function open(i, pin) {
      var m = M[cur], s = m.spots[i]; if (!s) return;
      clearTimeout(closeT); openIdx = i; pinned = pin || pinned;
      kEl.textContent = s.k + " · " + m.name; vEl.textContent = s.v;
      dEl.innerHTML = esc(nb(s.d)) + ' <a class="sc-req lnk" href="#contacts" data-req>В заявку →</a>';
      $$(".spot", list).forEach(function (b, j) { b.classList.toggle("is-on", j === i); b.setAttribute("aria-expanded", j === i); });
      $$("i", dots).forEach(function (o, j) { o.classList.toggle("on", j === i); });
      card.hidden = false; place($$(".spot", list)[i]);
    }
    function close(now) {
      var go = function () { card.hidden = true; openIdx = -1; pinned = false; $$(".spot", list).forEach(function (b) { b.classList.remove("is-on"); b.setAttribute("aria-expanded", "false"); }); };
      clearTimeout(closeT); if (now) go(); else closeT = setTimeout(go, 280);
    }
    list.addEventListener("click", function (e) { var b = e.target.closest("[data-spot]"); if (!b) return; var i = +b.getAttribute("data-spot"); b.focus({ preventScroll: true }); if (openIdx === i && pinned) close(true); else open(i, true); });
    list.addEventListener("pointerover", function (e) { var b = e.target.closest("[data-spot]"); if (!b || e.pointerType !== "mouse" || pinned) return; open(+b.getAttribute("data-spot")); });
    list.addEventListener("pointerout", function (e) { if (e.pointerType === "mouse" && !pinned && e.target.closest("[data-spot]")) close(); });
    card.addEventListener("pointerenter", function () { clearTimeout(closeT); });
    card.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !pinned) close(); });
    card.addEventListener("click", function (e) {
      var t = e.target.closest("[data-tour]"); var r = e.target.closest("[data-req]");
      if (r) { fillReq(M[cur].name + " — " + M[cur].spots[openIdx].k.toLowerCase() + ": вопрос по технике"); return; }
      if (!t) return; var n = +t.getAttribute("data-tour"), len = M[cur].spots.length;
      if (n === 0) { var sp = $$(".spot", list)[openIdx]; close(true); sp && sp.focus(); return; }
      open((Math.max(openIdx, 0) + n + len) % len, true); $$(".spot", list)[openIdx].focus({ preventScroll: true });
    });
    d.addEventListener("keydown", function (e) {
      if (card.hidden) return;
      if (e.key === "Escape") { var sp = $$(".spot", list)[openIdx]; close(true); sp && sp.focus(); }
      if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && (card.contains(d.activeElement) || list.contains(d.activeElement) || (pinned && !(d.activeElement && d.activeElement.matches("input,select,textarea"))))) {
        e.preventDefault(); var len = M[cur].spots.length; open((openIdx + (e.key === "ArrowRight" ? 1 : -1) + len) % len, true); $$(".spot", list)[openIdx].focus({ preventScroll: true });
      }
    });
    d.addEventListener("pointerdown", function (e) { if (pinned && !card.contains(e.target) && !e.target.closest("[data-spot]")) close(true); });
    addEventListener("resize", function () { if (openIdx > -1) place($$(".spot", list)[openIdx]); });

    function swap(key) {
      if (key === cur) return; close(true);
      tabs.forEach(function (t) { t.setAttribute("aria-selected", t.getAttribute("data-pick-machine") === key); t.tabIndex = t.getAttribute("data-pick-machine") === key ? 0 : -1; });
      var apply = function () { var m = M[key]; cur = key; img.src = m.img; img.width = m.w; img.height = m.h; img.alt = m.alt; build(); };
      if (!G || REDUCED()) { apply(); return; }
      G.timeline().to(mimg, { xPercent: -14, opacity: 0, duration: .45, ease: "power2.in" })
        .add(apply)
        .fromTo(mimg, { xPercent: 16, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .8, ease: "expo.out" })
        .from(".spot", { scale: 0, duration: .5, stagger: .06, ease: "back.out(2)" }, "-=.4");
    }
    tabs.forEach(function (t, i) {
      t.tabIndex = i ? -1 : 0;
      t.addEventListener("click", function () { swap(t.getAttribute("data-pick-machine")); });
      t.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault();
        var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); swap(n.getAttribute("data-pick-machine"));
      });
    });
    build();

    /* фон-видео: только без reduced motion и без экономии трафика; пауза вне экрана */
    var v = $(".hero-vid"), heroEl = $(".hero"), visible = true;
    function vid() {
      var save = navigator.connection && navigator.connection.saveData;
      if (REDUCED() || save || root.classList.contains("still")) { v.pause(); v.classList.remove("on"); return; }
      if (!v.src) { v.src = v.getAttribute("data-src"); v.addEventListener("playing", function () { v.classList.add("on"); }, { once: true }); }
      if (visible) { var p = v.play(); p && p.catch(function () {}); } else v.pause();
    }
    addEventListener("load", function () { setTimeout(vid, 300); });
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (v.src) vid(); }).observe(heroEl);
    mqReduce.addEventListener("change", vid); d.addEventListener("kit:still", vid);

    /* вход ≤ 3,5 с */
    if (G && !REDUCED()) {
      var split = window.SplitText ? SplitText.create(".h-hero .ln", { type: "lines", mask: "lines" }) : null;
      var tl = G.timeline({ delay: introDelay, defaults: { ease: "expo.out" } });
      tl.from(".hero-still,.hero-vid", { scale: 1.12, opacity: 0, duration: 1.6, ease: "power2.out" })
        .from(mimg, { xPercent: -18, opacity: 0, duration: 1.4 }, .25)
        .from(".m-floor", { scaleX: .3, opacity: 0, duration: 1.2 }, .5)
        .from(split ? split.lines : ".h-hero .ln", { yPercent: 110, duration: 1.1, stagger: .1 }, .55)
        .from(".hero-copy .eyebrow,.lead,.hero-cta,.hero-free", { y: 20, opacity: 0, duration: .9, stagger: .08 }, 1)
        .from(".spot", { scale: 0, duration: .6, stagger: .08, ease: "back.out(2)" }, 1.4)
        .from(".m-switch,.m-hint,.viz-note", { opacity: 0, y: -10, duration: .8, stagger: .1 }, 1.5);
    }
    /* тихая жизнь: CSS 3D-наклон машины и встречный сдвиг фона по мыши */
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, bg = $(".hero-bg");
    function life() {
      cx += (tx - cx) * .06; cy += (ty - cy) * .06;
      mimg.style.transform = "rotateY(" + (cx * 5).toFixed(2) + "deg) rotateX(" + (-cy * 2).toFixed(2) + "deg) translate3d(" + (cx * 10).toFixed(1) + "px," + (cy * 6).toFixed(1) + "px,0)";
      bg.style.transform = "translate3d(" + (-cx * 10).toFixed(1) + "px," + (-cy * 6).toFixed(1) + "px,0) scale(1.03)";
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(life) : 0;
    }
    heroEl.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || REDUCED() || root.classList.contains("still")) return;
      tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; if (!raf) raf = requestAnimationFrame(life);
    });
  }

  /* ---------- Подбор по задаче ---------- */
  function pick() {
    var form = $("[data-pick]"); if (!form || !CAT) return;
    var out = { list: $("[data-pick-list]"), cat: $("[data-pick-cat]"), note: $("[data-pick-note]"), meter: $("[data-meter]"), mt: $("[data-meter-t]"), mu: $("[data-meter-u]") };
    var last = "";
    function by(arr, re) { return arr.filter(function (m) { return re.test(m.n); }); }
    function band(arr, lo, hi) { return arr.filter(function (m) { return m.mass >= lo && m.mass < hi; }); }
    function spread(arr, n) { if (arr.length <= n) return arr; var r = []; for (var i = 0; i < n; i++) r.push(arr[Math.round(i * (arr.length - 1) / (n - 1))]); return r; }
    function rec(job, size, soil) {
      var r = { groups: [], note: "" };
      if (job === "dig") {
        var ex = CAT.ex.m.filter(function (m) { return !/E с/.test(m.n); }).sort(function (a, b) { return a.mass - b.mass; });
        var b = size === "s" ? band(ex, 0, 10) : size === "m" ? band(ex, 10, 40) : band(ex, 40, 999);
        var sel = soil === "hard" ? b.slice(-4).reverse() : spread(b, 4);
        r.groups.push([CAT.ex, sel]);
        r.note = soil === "hard" ? "Для скального и мёрзлого грунта — модели тяжелее в своём классе; рыхлитель и усиленный ковш есть в навесном оборудовании." : soil === "asph" ? "Для асфальта и щебня обычно нужна дорожная техника — посмотрите вариант «Строить дорогу» или «Ремонтировать покрытие»." : "Ковш, длину стрелы и рукояти подберём под глубину копания на объекте.";
      } else if (job === "load") {
        var ld = CAT.ld.m.slice().sort(function (a, b) { return a.mass - b.mass; });
        r.groups.push([CAT.ld, size === "s" ? ld.slice(0, 2) : size === "m" ? ld.slice(1, 4) : ld.slice(-2).reverse()]);
        r.note = "Объём ковша погрузчика зависит от плотности материала — уточним по вашей задаче.";
      } else if (job === "haul") {
        if (size === "l") r.groups.push([CAT.dt, CAT.dt.m.filter(function (m) { return !/SKT90/.test(m.n); }).slice(0, 5)]);
        else { r.groups.push([CAT.rt, CAT.rt.m]); r.groups.push([CAT.dt, by(CAT.dt.m, /SKT90/)]); }
        r.note = "Карьерные самосвалы SANY дилер отгружает в Якутию на добычу угля открытым способом.";
      } else if (job === "road") {
        var gr = CAT.gr.m.slice().sort(function (a, b) { return a.mass - b.mass; });
        var idx = size === "s" ? 0 : size === "m" ? 1 : 3;
        if (soil === "asph") {
          r.groups.push([CAT.rd, by(CAT.rd.m, /^SAP/).slice(size === "s" ? 0 : size === "m" ? 1 : 2).slice(0, 2)]);
          r.groups.push([CAT.ar, CAT.ar.m.slice(0, 2)]);
          r.note = "Асфальтоукладчик и каток работают в паре — подберём комплект под ширину укладки.";
        } else {
          r.groups.push([CAT.gr, gr.slice(idx, idx + 2)]);
          var sr = CAT.sr.m.slice().sort(function (a, b) { return a.mass - b.mass; });
          r.groups.push([CAT.sr, soil === "hard" ? sr.slice(-2).reverse() : sr.slice(size === "s" ? 0 : 2, size === "s" ? 2 : 4)]);
          r.note = "Грейдер профилирует, грунтовый каток уплотняет основание.";
        }
      } else {
        var ml = by(CAT.rd.m, /^SCM/).sort(function (a, b) { return (a.kw || 0) - (b.kw || 0); });
        r.groups.push([CAT.rd, size === "s" ? ml.slice(0, 2) : size === "m" ? ml.slice(1, 4) : ml.slice(-2).reverse()]);
        r.note = "Дорожная фреза снимает изношенный слой асфальтобетона перед укладкой нового.";
      }
      return r;
    }
    function render(anim) {
      var f = new FormData(form), job = f.get("job"), size = f.get("size"), soil = f.get("soil");
      var key = job + size + soil; if (key === last) return; last = key;
      var r = rec(job, size, soil), html = "", first = null, cats = [], multi = r.groups.filter(function (g) { return g[1].length; }).length > 1;
      r.groups.forEach(function (g) {
        if (!g[1].length) return; cats.push(g[0].cat);
        g[1].forEach(function (m) {
          if (!first) first = m;
          var nm = m.n.replace(/^КАТОК[^A-Z]*/, "");
          html += '<li><a href="' + esc(m.url || g[0].url) + '" target="_blank" rel="noopener" data-cur="Каталог">SANY ' + esc(nm) + '</a>' + (multi ? '<span class="tag">' + esc(g[0].cat) + '</span>' : '') + '<small>' + esc(m.s.map(function (s) { return s[0] + " " + s[1]; }).join(" · ")) + "</small></li>";
        });
      });
      out.list.innerHTML = html; out.cat.textContent = cats.join(" + ") + " · из каталога дилера"; out.note.textContent = nb(r.note);
      var val, max, unit;
      var cap = first && first.s.filter(function (s) { return s[0] === "Грузоподъёмность" && / т$/.test(s[1]); })[0];
      if (cap) { val = parseFloat(cap[1]); max = 240; unit = "т грузоподъёмность · " + first.n; }
      else if (first && first.mass) { val = first.mass; max = 130; unit = "т эксплуатационная масса · " + first.n.replace(/^КАТОК[^A-Z]*/, ""); }
      else if (first && first.kw) { val = first.kw; max = 600; unit = "кВт мощность · " + first.n; }
      out.mt.textContent = val ? String(Math.round(val * 10) / 10).replace(".", ",") : "—"; out.mu.textContent = unit || "";
      out.meter.setAttribute("pathLength", "1");
      out.meter.style.strokeDashoffset = val ? (1 - Math.min(1, Math.max(.06, Math.sqrt(val / max)))).toFixed(3) : 1;
      out.list.dataset.v = cats.join(", ") + ": " + $$("a", out.list).map(function (a) { return a.textContent; }).join(", ");
      if (anim && G && !REDUCED()) G.from($$("li", out.list), { x: 24, opacity: 0, duration: .6, stagger: .06, ease: "expo.out" });
    }
    form.addEventListener("change", function () { render(true); });
    render(false);
    $("[data-pick-go]").addEventListener("click", function () { fillReq("Подбор: " + out.list.dataset.v, "Покупка техники"); });
  }
  function fillReq(text, need) {
    var i = $("[data-pick-in]"); if (i) i.value = text;
    if (need) { var s = $("[data-need]"); s && (s.value = need); }
  }
  function formHelpers() {
    var p = $("[data-parts-go]"); p && p.addEventListener("click", function () { fillReq("Запчасти: укажите модель и узел", "Запасные части"); });
    var f = $("[data-demo-form]"); if (!f) return;
    f.addEventListener("submit", function () { var b = $(".send", f); b.classList.add("is-busy"); setTimeout(function () { b.classList.remove("is-busy"); }, 600); }, true);
  }

  /* ---------- Сигнатурная сцена: камера облетает одну машину по прокрутке ---------- */
  function tour() {
    var sec = $(".tour"); if (!sec) return;
    var pin = $("[data-tour-pin]"), shot = $("[data-shot]"), steps = $$("[data-steps] li"), rail = $("[data-rail]"), leader = $("[data-leader]");
    var pts = steps.map(function (li) { return { x: +li.dataset.x, y: +li.dataset.y, z: +li.dataset.z }; });
    var cam = { x: .55, y: .55, z: 1 }, active = -1;
    function apply() {
      var w = shot.offsetWidth, h = shot.offsetHeight;
      shot.style.transform = "translate(" + (-cam.x * w * cam.z).toFixed(1) + "px," + (-cam.y * h * cam.z).toFixed(1) + "px) scale(" + cam.z.toFixed(3) + ")";
      sec.classList.toggle("zoomed", cam.z > 1.3);
    }
    function setStep(i) {
      if (i === active) return; active = i;
      steps.forEach(function (li, j) { li.classList.toggle("is-on", j === i); });
      if (G && window.DrawSVGPlugin && !sec.classList.contains("flat") && pts[i].z > 1.3) G.fromTo(leader, { drawSVG: "0%" }, { drawSVG: "100%", duration: .8, ease: "power2.out" });
      else if (leader) leader.style.strokeDasharray = pts[i].z > 1.3 ? "" : "0 9999";
    }
    leader.setAttribute("d", "M380 520 L470 440 L590 440");
    function flatMode() {
      sec.classList.add("flat"); setStep(0); cam = Object.assign({}, pts[0]); apply();
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (!e.isIntersecting) return; var i = steps.indexOf(e.target); setStep(i); cam = Object.assign({}, pts[i]); cam.z = Math.min(cam.z, 1.4); apply(); });
      }, { rootMargin: "-45% 0px -45% 0px" });
      steps.forEach(function (li) { io.observe(li); });
      return function () { io.disconnect(); sec.classList.remove("flat"); };
    }
    if (!G || !window.ScrollTrigger) { flatMode(); return; }
    var mm = G.matchMedia();
    mm.add({ big: "(min-width:901px) and (prefers-reduced-motion:no-preference)", small: "(max-width:900px), (prefers-reduced-motion:reduce)" }, function (c) {
      if (c.conditions.small) return flatMode();
      sec.classList.remove("flat"); active = -1; cam = Object.assign({}, pts[0]); apply(); setStep(0);
      var tl = G.timeline({ defaults: { ease: "power1.inOut", duration: 1 }, onUpdate: apply });
      for (var i = 1; i < pts.length; i++) tl.to(cam, { x: pts[i].x, y: pts[i].y, z: pts[i].z, duration: 1 }).to({}, { duration: .5 });
      var st = ScrollTrigger.create({
        trigger: pin, pin: true, start: "top top", end: "+=" + (pts.length * 85) + "%", scrub: .8, animation: tl,
        onUpdate: function (s) { rail.style.transform = "scaleX(" + s.progress.toFixed(3) + ")"; var t = tl.time() / 1.5; setStep(Math.min(pts.length - 1, Math.round(t + .2))); }
      });
      return function () { st.kill(); tl.kill(); };
    });
    addEventListener("resize", apply);
  }

  /* ---------- Лента запчастей: перетаскивание мышью и стрелки ---------- */
  function parts() {
    var s = $("[data-drag]"); if (!s) return;
    var down = false, sx = 0, sl = 0, moved = 0;
    s.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = s.scrollLeft; s.classList.add("drag"); s.setPointerCapture(e.pointerId); });
    s.addEventListener("pointermove", function (e) { if (!down) return; moved = Math.abs(e.clientX - sx); s.scrollLeft = sl - (e.clientX - sx); });
    ["pointerup", "pointercancel"].forEach(function (t) { s.addEventListener(t, function () { down = false; s.classList.remove("drag"); }); });
    s.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); s.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 300, behavior: REDUCED() ? "auto" : "smooth" }); } });
  }

  /* ---------- Параллакс фото (CSS-переменная, чтобы не спорить с раскрытием kit) ---------- */
  function parallax() {
    if (!G || !window.ScrollTrigger) return;
    G.matchMedia().add("(prefers-reduced-motion:no-preference)", function () {
      $$(".about-ph img,.sm img,.lot img").forEach(function (im) {
        im.style.translate = "0 var(--py,0)";
        G.fromTo(im, { "--py": "-5%" }, { "--py": "5%", ease: "none", scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
  }

  /* ---------- Схема-карта офисов ---------- */
  function map() {
    var svg = $("[data-map]"), box = $("[data-offices]"); if (!svg || !OFF) return;
    var NS = "http://www.w3.org/2000/svg", geo = {}; (GEO || []).forEach(function (g) { geo[g.id] = g; });
    var px = function (lon, lat) { return [40 + (lon - 100) / 56 * 920, 530 - (lat - 46) / 19 * 490]; };
    var html = "";
    for (var gx = 20; gx < 1000; gx += 22) for (var gy = 20; gy < 560; gy += 22) html += '<circle class="grid" cx="' + gx + '" cy="' + gy + '" r="1.3"/>';
    [["ЯКУТИЯ", 127, 64.2], ["ЗАБАЙКАЛЬЕ", 113.5, 54.2], ["БУРЯТИЯ", 106, 54.3], ["ПРИАМУРЬЕ", 128, 52.8], ["ХАБАРОВСКИЙ КРАЙ", 138, 55.5], ["КОЛЫМА", 151, 63.4]].forEach(function (r) { var p = px(r[1], r[2]); html += '<text class="lbl-reg" x="' + p[0].toFixed(0) + '" y="' + p[1].toFixed(0) + '" text-anchor="middle">' + r[0] + "</text>"; });
    var hub = geo.chita, hp = px(hub.lon, hub.lat), arcs = "", pts = "";
    OFF.forEach(function (o) {
      var g = geo[o.id]; if (!g || o.id === "msk" || g.lat == null) return;
      var p = px(g.lon, g.lat);
      if (o.id !== "chita") { var mx = (hp[0] + p[0]) / 2, my = Math.min(hp[1], p[1]) - 60; arcs += '<path class="arc" d="M' + hp[0].toFixed(0) + " " + hp[1].toFixed(0) + " Q" + mx.toFixed(0) + " " + my.toFixed(0) + " " + p[0].toFixed(0) + " " + p[1].toFixed(0) + '"/>'; }
      var right = p[0] > 860, tx = right ? -14 : 14;
      pts += '<g class="pt" data-id="' + o.id + '" tabindex="0" role="button" aria-label="' + esc(o.city) + '"><circle class="h" cx="' + p[0].toFixed(0) + '" cy="' + p[1].toFixed(0) + '" r="22"/><circle class="c" cx="' + p[0].toFixed(0) + '" cy="' + p[1].toFixed(0) + '" r="' + (o.id === "chita" ? 9 : 7) + '"/><text x="' + (p[0] + tx).toFixed(0) + '" y="' + (p[1] + 6).toFixed(0) + '"' + (right ? ' text-anchor="end"' : "") + ">" + esc(o.city) + "</text></g>";
    });
    svg.innerHTML = html + "<g>" + arcs + "</g>" + pts;
    function hit() { var k = 1000 / (svg.getBoundingClientRect().width || 1000); $$(".pt .h", svg).forEach(function (c) { c.setAttribute("r", Math.max(22, 24 * k)); }); }
    hit(); addEventListener("resize", hit);
    if (G && window.DrawSVGPlugin && !REDUCED()) {
      var arcEls = $$(".arc", svg); arcEls.forEach(function (a) { a.style.strokeDasharray = "none"; });
      G.from(arcEls, { drawSVG: "0%", duration: 1.6, stagger: .12, ease: "power2.out", scrollTrigger: { trigger: svg, start: "top 75%" }, onComplete: function () { arcEls.forEach(function (a) { a.style.strokeDasharray = ""; }); } });
    }
    box.innerHTML = OFF.map(function (o) {
      var g = geo[o.id] || {}, precise = g.prec === "address";
      var tel = o.t.map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + r.slice(1).map(function (n) { return '<a class="num" href="tel:' + n.replace(/[^\d+]/g, "") + '">' + esc(n.replace(/-/g, "‑")) + "</a>"; }).join("<br>") + "</dd>"; }).join("");
      var acts = precise ? '<button type="button" data-show="' + o.id + '">Показать на карте</button><a href="https://yandex.ru/maps/?rtext=~' + g.lat + "," + g.lon + '" target="_blank" rel="noopener">Построить маршрут</a>'
        : '<a href="https://yandex.ru/maps/?text=' + encodeURIComponent(o.addr) + '" target="_blank" rel="noopener">Открыть в Яндекс Картах</a>';
      return '<div class="off" data-off="' + o.id + '"><button type="button" aria-expanded="false" aria-controls="off-' + o.id + '"><span>' + esc(o.city) + " <small>" + esc(o.role) + '</small></span></button><div class="off-body" id="off-' + o.id + '"><div><p>' + esc(o.addr) + '<br><a href="mailto:' + o.mail + '">' + o.mail + "</a></p><dl>" + tel + '</dl><div class="off-act">' + acts + "</div></div></div></div>";
    }).join("");
    function sel(id, scroll) {
      $$(".off", box).forEach(function (o) { var on = o.dataset.off === id && !o.classList.contains("is-on"); o.classList.toggle("is-on", on); $("button", o).setAttribute("aria-expanded", on); });
      $$(".pt", svg).forEach(function (p) { p.classList.toggle("is-on", p.dataset.id === id); });
      if (scroll && matchMedia("(max-width:900px)").matches) { var el = $('[data-off="' + id + '"]', box); el && el.scrollIntoView({ block: "nearest", behavior: REDUCED() ? "auto" : "smooth" }); }
    }
    svg.addEventListener("click", function (e) { var p = e.target.closest(".pt"); p && sel(p.dataset.id, true); });
    svg.addEventListener("keydown", function (e) { var p = e.target.closest(".pt"); if (p && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); sel(p.dataset.id, true); } });
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".off>button"); if (b) { sel(b.parentNode.dataset.off); return; }
      var s = e.target.closest("[data-show]"); if (!s) return;
      var g = geo[s.dataset.show], y = $("[data-ymap]");
      y.hidden = false; y.innerHTML = '<iframe title="Карта: ' + esc(s.dataset.show) + '" loading="lazy" src="https://yandex.ru/map-widget/v1/?ll=' + g.lon + "," + g.lat + "&z=15&pt=" + g.lon + "," + g.lat + ',pm2rdm"></iframe>';
      y.scrollIntoView({ block: "nearest", behavior: REDUCED() ? "auto" : "smooth" });
    });
    sel("chita");
  }

  /* ---------- Прогресс «Далее: …» ---------- */
  function progress() {
    var bar = $(".next-bar"), wrap = $(".next"), t = $(".next-t b"), em = $(".next-t em");
    var secs = [["top", "Подбор"], ["pick", "В наличии"], ["stock", "Путь владения"], ["tour", "Сервис и запчасти"], ["service", "Лизинг"], ["pay", "О компании"], ["about", "Офисы"], ["map", "Заявка"], ["contacts", "—"]].map(function (s) { return [d.getElementById(s[0]), s[1]]; });
    var tick = false;
    function upd() {
      tick = false; var y = scrollY, H = root.scrollHeight - innerHeight, p = H > 0 ? y / H : 0;
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")"; t.textContent = Math.round(p * 100) + " %";
      var nx = "—"; secs.forEach(function (s) { if (s[0] && s[0].getBoundingClientRect().top <= innerHeight * .4) nx = s[1]; });
      em.textContent = nx; wrap.classList.toggle("show", y > 300 && nx !== "—");
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }

  /* ---------- Бегунок текущего раздела в меню ---------- */
  function runner() {
    var menu = $("[data-menu]"), r = $(".runner", menu), links = $$('a[href^="#"]', menu);
    function move(a) {
      links.forEach(function (l) { l.classList.toggle("is-cur", l === a); if (l === a) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); });
      if (!a) { r.style.width = "0"; return; }
      r.style.width = a.offsetWidth - 24 + "px"; r.style.transform = "translateX(" + (a.offsetLeft + 12) + "px)";
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) move(links.filter(function (l) { return l.hash === "#" + e.target.id; })[0]); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) { var s = $(l.hash); s && io.observe(s); });
    ["top", "do", "about"].forEach(function (id) { var s = d.getElementById(id); s && new IntersectionObserver(function (es) { if (es[0].isIntersecting) move(null); }, { rootMargin: "-45% 0px -50% 0px" }).observe(s); });
  }

  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();
