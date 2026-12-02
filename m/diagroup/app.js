/* «Диагрупп» — концепция. Запись в три шага, поиск услуг и врачей, «кто принимает в этот час», тихий motion. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, DG = window.DG, K = window.KIT || {};
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)"), REDUCED = RM.matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var G = window.gsap && !REDUCED ? window.gsap : null;
  RM.addEventListener && RM.addEventListener("change", function () { location.reload(); });
  var SITE = "https://diagrouprb.ru/";
  var DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"], MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  var PARTS = [["Утро", 8, 12], ["День", 12, 16], ["Вечер", 16, 20]];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fmtH = function (h) { var m = Math.round((h % 1) * 60); return String(Math.floor(h)).padStart(2, "0") + ":" + String(m).padStart(2, "0"); };
  /* время Улан-Удэ (UTC+8) */
  function ulanUde() { var n = new Date(Date.now() + 8 * 3600e3); return { date: n, wd: (n.getUTCDay() + 6) % 7, h: n.getUTCHours() + n.getUTCMinutes() / 60 }; }
  function openAt(br, wd, h) { var day = br.h[wd]; return !!day && day.some(function (r) { return h >= r[0] && h < r[1]; }); }
  function overlaps(br, wd, a, b) { var day = br.h[wd]; return !!day && day.some(function (r) { return r[0] < b && r[1] > a; }); }
  function toBook(focusEl) { var t = $("#book"); if (K.lenis) K.lenis.scrollTo(t, { offset: -110 }); else t.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); if (focusEl) setTimeout(function () { focusEl.focus({ preventScroll: true }); }, REDUCED ? 0 : 700); }

  /* ---------- кнопки: текст перекатывается, заливка из точки входа ---------- */
  $$(".btn-t").forEach(function (t) { var s = d.createElement("span"); s.textContent = t.textContent; s.dataset.t = t.dataset.t || t.textContent; t.textContent = ""; t.appendChild(s); });
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointerenter", function (e) { var r = b.getBoundingClientRect(); b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px"); b.style.setProperty("--d", Math.hypot(r.width, r.height) * 2.1 + "px"); });
  });

  /* ---------- курсор: медицинский плюс, над действием — кольцо с подписью ---------- */
  var cur = $(".cur");
  if (FINE && !REDUCED && cur) {
    var x = -50, y = -50, cx = -50, cy = -50, id = 0;
    var tick = function () { cx += (x - cx) * .28; cy += (y - cy) * .28; cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0)"; id = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(tick) : 0; };
    addEventListener("pointermove", function (e) { x = e.clientX; y = e.clientY; if (!id) id = requestAnimationFrame(tick); }, { passive: true });
    var lab = $(".cur-r b");
    d.addEventListener("pointerover", function (e) { var t = e.target, a = t.closest("a,button,select,[role=radio],[role=tab],input[type=range],.tl-l li"), l = a && (a.dataset.cur || (a.closest(".tl-l") ? "В запись" : "")); cur.classList.toggle("is-a", !!a); cur.classList.toggle("has-l", !!l); if (l) lab.textContent = l; cur.classList.toggle("is-t", !!t.closest("input:not([type=range]),textarea")); });
    addEventListener("pointerdown", function () { cur.classList.add("is-down"); }); addEventListener("pointerup", function () { cur.classList.remove("is-down"); });
  }

  /* ---------- прогресс чтения + бегунок меню ---------- */
  var prog = $(".prog"), menu = $("[data-menu]"), runner = $(".runner"), links = $$('[data-menu] a[href^="#"]:not(.menu-tel)');
  var secs = links.map(function (a) { return $(a.hash); }), nexts = $$("[data-next]"), pn = $(".prog-n"), pnB = $(".prog-n b"), lastNx = null, pnT = 0;
  function onScroll() {
    var max = root.scrollHeight - innerHeight; prog.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
    var cur = 0; secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
    var nx = null; nexts.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top < innerHeight * .5 && r.bottom > innerHeight * .5) nx = s; });
    /* «Далее: …» показывается 2,6 с при входе в раздел и прячется, чтобы не лежать поверх текста */
    if (pn) { var show = !!nx && scrollY > innerHeight * .6; if (!show) { pn.classList.remove("on"); lastNx = null; } else if (nx !== lastNx) { lastNx = nx; pnB.textContent = nx.dataset.next; pn.classList.add("on"); clearTimeout(pnT); pnT = setTimeout(function () { pn.classList.remove("on"); }, 2600); } }
    var a = links[cur]; if (runner && a && a.offsetWidth) { runner.style.setProperty("--l", a.offsetLeft + "px"); runner.style.setProperty("--w", a.offsetWidth + "px"); }
  }
  var st = false; addEventListener("scroll", function () { if (!st) { st = true; requestAnimationFrame(function () { st = false; onScroll(); }); } }, { passive: true }); addEventListener("resize", onScroll); onScroll();

  /* ---------- запись в три шага ---------- */
  var fDir = $("#b-dir"), fBr = $("#b-br"), brN = $("#b-br-n"), daysEl = $("#b-days"), partsEl = $("#b-parts"), when = $("#b-when"), more = $("#b-more"), go = $("#b-go");
  fDir.innerHTML = '<option value="">Выберите направление</option>' + DG.dir.map(function (o, i) { return '<option value="' + i + '">' + esc(o.n) + "</option>"; }).join("");
  fBr.innerHTML = '<option value="">Любой — подскажет оператор</option>' + DG.br.map(function (b, i) { return '<option value="' + i + '">' + esc(b.n.replace(/ /g, " ")) + "</option>"; }).join("");
  var now = ulanUde(), days = [];
  for (var i = 0; i < 7; i++) { var dt = new Date(now.date.getTime() + i * 864e5); days.push({ wd: (dt.getUTCDay() + 6) % 7, dd: dt.getUTCDate(), mm: dt.getUTCMonth() }); }
  daysEl.insertAdjacentHTML("beforeend", days.map(function (x, i) { return '<button type="button" role="radio" aria-checked="false" tabindex="-1" data-i="' + i + '" aria-label="' + DAYS[x.wd] + ", " + x.dd + " " + MON[x.mm] + '">' + (i === 0 ? "сегодня" : DAYS[x.wd].toLowerCase()) + "<b class=\"num\">" + x.dd + "</b></button>"; }).join(""));
  partsEl.innerHTML = PARTS.map(function (p, i) { return '<button type="button" role="radio" aria-checked="false" tabindex="-1" data-i="' + i + '">' + p[0] + " " + p[1] + "–" + p[2] + "</button>"; }).join("");
  var S = { day: -1, part: -1 };
  var dayBtns = $$("button", daysEl), partBtns = $$("button", partsEl), dInd = $(".days-ind");
  function brSel() { return fBr.value === "" ? null : DG.br[+fBr.value]; }
  function dayOk(i) { var b = brSel(); return !b || !!b.h[days[i].wd]; }
  function partOk(p) { if (S.day < 0) return true; var b = brSel(), wd = days[S.day].wd, P = PARTS[p]; if (S.day === 0 && now.h >= P[2]) return false; return b ? overlaps(b, wd, P[1], P[2]) : true; }
  function ind(el, btn) { if (!btn) { el.style.setProperty("--w", "0px"); return; } el.style.setProperty("--l", btn.offsetLeft + "px"); el.style.setProperty("--w", btn.offsetWidth + "px"); }
  function renderBook() {
    var b = brSel(); brN.textContent = b ? b.a.replace(/ /g, " ") + " · " + b.s : "Колл-центр подберёт ближайший адрес";
    dayBtns.forEach(function (x, i) { var ok = dayOk(i); x.setAttribute("aria-disabled", !ok); if (!ok && S.day === i) S.day = -1; x.setAttribute("aria-checked", S.day === i); });
    var hasPart = false;
    partBtns.forEach(function (x, i) { var ok = partOk(i); x.setAttribute("aria-disabled", !ok); if (!ok && S.part === i) S.part = -1; x.setAttribute("aria-checked", S.part === i); if (ok) hasPart = true; });
    var nn = $(".none", partsEl); if (!hasPart && S.day >= 0) { if (!nn) partsEl.insertAdjacentHTML("beforeend", '<span class="none">В этот день приём уже закончился — выберите другой</span>'); } else if (nn) nn.remove();
    var roving = function (list, sel) { var f = sel >= 0 ? sel : list.findIndex(function (x) { return x.getAttribute("aria-disabled") !== "true"; }); list.forEach(function (x, i) { x.tabIndex = i === f ? 0 : -1; }); };
    roving(dayBtns, S.day); roving(partBtns, S.part);
    ind(dInd, S.day >= 0 ? dayBtns[S.day] : null);
    when.value = S.day >= 0 ? (dayBtns[S.day].getAttribute("aria-label") + (S.part >= 0 ? " · " + PARTS[S.part][0].toLowerCase() + ", " + PARTS[S.part][1] + ":00–" + PARTS[S.part][2] + ":00" : "")) : "";
    $('[data-step="1"]').classList.toggle("ok", fDir.value !== "");
    $('[data-step="2"]').classList.toggle("ok", fDir.value !== "" || fBr.value !== "");
    $('[data-step="3"]').classList.toggle("ok", S.day >= 0 && S.part >= 0);
  }
  function radios(list, key) {
    list.forEach(function (x, i) {
      x.addEventListener("click", function () { if (x.getAttribute("aria-disabled") === "true") return; S[key] = i; renderBook(); });
      x.addEventListener("keydown", function (e) {
        var dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!dir) return; e.preventDefault();
        var j = i; do { j = (j + dir + list.length) % list.length; } while (list[j].getAttribute("aria-disabled") === "true" && j !== i);
        S[key] = j; renderBook(); list[j].focus();
      });
    });
  }
  radios(dayBtns, "day"); radios(partBtns, "part");
  fDir.addEventListener("change", function () { var o = DG.dir[+fDir.value]; if (o && o.b >= 0) fBr.value = o.b; renderBook(); });
  fBr.addEventListener("change", renderBook);
  addEventListener("resize", function () { ind(dInd, S.day >= 0 ? dayBtns[S.day] : null); });
  go.addEventListener("click", function (e) {
    if (!more.hidden) return;
    e.preventDefault(); more.hidden = false; go.querySelector(".btn-t span").dataset.t = "Отправить заявку";
    go.querySelector(".btn-t span").firstChild.nodeValue = "Отправить заявку";
    if (G) G.from(more.children, { y: 14, opacity: 0, duration: .6, stagger: .06, ease: "power3.out" });
    more.querySelector("input").focus();
  });
  renderBook();

  /* ---------- услуги и врачи ---------- */
  var q = $("#q"), dirsEl = $("#dirs"), docsEl = $("#docs"), qc = $("#q-c");
  var norm = function (s) { return s.toLowerCase().replace(/ё/g, "е"); };
  /* подсказки для поиска: специальность → центр */
  var KW = { 0: "лаборатория кровь", 8: "эко репродуктолог", 9: "медосмотр", 10: "дети педиатр", 12: "беременность акушер", 13: "глаза офтальмолог зрение", 14: "проктолог эндоскопист", 15: "невролог" };
  dirsEl.innerHTML = DG.dir.map(function (o, i) {
    var href = o.u ? SITE + "service/" + o.u : (o.b >= 0 ? SITE + "offices/" + DG.br[o.b].u : SITE + "offices/novoskin");
    return '<li data-i="' + i + '"><div class="dir"><a href="' + href + '" target="_blank" rel="noopener">' + esc(o.n) + '</a><button type="button" data-dir="' + i + '" aria-label="Записаться: ' + esc(o.n) + '">Записаться →</button></div></li>';
  }).join("");
  var dirLis = $$("li", dirsEl);
  dirsEl.addEventListener("click", function (e) { var b = e.target.closest("[data-dir]"); if (!b) return; fDir.value = b.dataset.dir; fDir.dispatchEvent(new Event("change")); toBook(fDir); });
  function hl(s, t) { if (!t) return esc(s); var i = norm(s).indexOf(t); return i < 0 ? esc(s) : esc(s.slice(0, i)) + "<mark>" + esc(s.slice(i, i + t.length)) + "</mark>" + esc(s.slice(i + t.length)); }
  function search() {
    var t = norm(q.value.trim()), nd = 0;
    dirLis.forEach(function (li, i) { var ok = !t || norm(DG.dir[i].n + " " + (KW[i] || "")).indexOf(t) >= 0; li.hidden = !ok; if (ok) nd++; li.querySelector("a").innerHTML = hl(DG.dir[i].n, t); });
    var found = DG.doc.filter(function (x) { return !t || norm(x[0]).indexOf(t) >= 0 || norm(x[1]).indexOf(t) >= 0; });
    var show = t ? found.slice(0, 10) : DG.doc.filter(function (_, i) { return i % 13 === 4; }).slice(0, 6);
    docsEl.innerHTML = show.length ? show.map(function (x) { return '<li><a href="' + SITE + "specs/" + x[2] + '" target="_blank" rel="noopener"><b>' + hl(x[0], t) + "</b><span>" + hl(x[1], t) + "</span></a></li>"; }).join("") : '<li class="empty">Врачей по запросу не нашлось — попробуйте специальность</li>';
    $("#docs-h").textContent = t ? "Врачи: " + found.length + (found.length > 10 ? ", первые 10" : "") : "Врачи — несколько из списка";
    qc.textContent = t ? nd + " напр. · " + found.length + " врач." : "";
  }
  q.addEventListener("input", search); search();

  /* ---------- сигнатура: кто принимает в этот час ---------- */
  var wk = $("#wk"), rng = $("#hr-r"), out = $("#hr-o"), tl = $("#tl"), tlWrap = $(".tl"), cnt = $("#cnt-n");
  wk.insertAdjacentHTML("beforeend", DAYS.map(function (x, i) { return '<button type="button" role="tab" aria-selected="false" tabindex="-1" data-i="' + i + '">' + x + "</button>"; }).join(""));
  var wkB = $$("button", wk), wkInd = $(".wk-ind");
  var X = function (h) { return ((h - 7) / 14 * 140).toFixed(2); };
  tl.innerHTML = DG.br.map(function (b, i) {
    return '<li data-i="' + i + '"><button type="button" aria-label="' + esc(b.n.replace(/ /g, " ")) + ", " + esc(b.a.replace(/ /g, " ")) + '. Подставить в запись"><b>' + b.n + "</b><span>" + b.a + '</span></button><svg viewBox="0 0 140 14" preserveAspectRatio="none" aria-hidden="true"><line class="trk" x1="0" y1="7" x2="140" y2="7" vector-effect="non-scaling-stroke"/><g class="g"></g></svg></li>';
  }).join("");
  var rows = $$("li", tl);
  var night = now.h < 8 || now.h >= 20;
  /* ночью все закрыты — показываем полдень ближайшего дня */
  var H = { day: night && now.h >= 20 ? (now.wd + 1) % 7 : now.wd, hour: night ? 12 : Math.round(now.h * 2) / 2, manual: false };
  $("#now-t").textContent = DAYS[now.wd].toLowerCase() + ", " + fmtH(now.h);
  function drawDay() {
    rows.forEach(function (li, i) { var day = DG.br[i].h[H.day]; $(".g", li).innerHTML = day ? day.map(function (r) { return '<line class="opn" x1="' + X(r[0]) + '" y1="7" x2="' + X(r[1]) + '" y2="7" vector-effect="non-scaling-stroke"/>'; }).join("") : ""; });
  }
  function renderH() {
    var n = 0;
    rows.forEach(function (li, i) { var o = openAt(DG.br[i], H.day, H.hour); li.classList.toggle("off", !o); if (o) n++; });
    cnt.textContent = n; out.textContent = fmtH(H.hour); rng.value = H.hour;
    tlWrap.style.setProperty("--h", ((H.hour - 7) / 14).toFixed(4));
    wkB.forEach(function (b, i) { b.setAttribute("aria-selected", i === H.day); b.tabIndex = i === H.day ? 0 : -1; });
    ind(wkInd, wkB[H.day]);
  }
  wkB.forEach(function (b, i) {
    b.addEventListener("click", function () { H.day = i; H.manual = true; drawDay(); renderH(); });
    b.addEventListener("keydown", function (e) { var dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!dir) return; e.preventDefault(); H.day = (i + dir + 7) % 7; H.manual = true; drawDay(); renderH(); wkB[H.day].focus(); });
  });
  rng.addEventListener("input", function () { H.hour = +rng.value; H.manual = true; renderH(); });
  tl.addEventListener("click", function (e) {
    var li = e.target.closest("li"); if (!li) return; var i = +li.dataset.i;
    rows.forEach(function (r) { r.classList.toggle("sel", r === li); });
    fBr.value = i; renderBook(); toBook(fBr);
  });
  addEventListener("resize", function () { ind(wkInd, wkB[H.day]); });
  drawDay(); renderH();
  /* индикаторы пересчитываются, когда шрифт догрузился или меняется ширина */
  if (window.ResizeObserver) new ResizeObserver(function () { ind(wkInd, wkB[H.day]); ind(dInd, S.day >= 0 ? dayBtns[S.day] : null); }).observe(wk);
  if (d.fonts) d.fonts.ready.then(function () { ind(wkInd, wkB[H.day]); ind(dInd, S.day >= 0 ? dayBtns[S.day] : null); onScroll(); });

  /* ---------- spotlight на программах Check Up ---------- */
  $$(".prg a").forEach(function (a) { a.addEventListener("pointermove", function (e) { var r = a.getBoundingClientRect(); a.style.setProperty("--x", e.clientX - r.left + "px"); a.style.setProperty("--y", e.clientY - r.top + "px"); }); });

  /* ---------- сцена «Путь Check Up»: живая только на компьютере с GSAP, иначе — список шагов с фото ---------- */
  var path = $(".path"), DESK = "(min-width: 901px) and (min-height: 620px)";
  if (!G || !window.ScrollTrigger) return;
  var ST = window.ScrollTrigger; G.registerPlugin(ST); if (window.DrawSVGPlugin) G.registerPlugin(window.DrawSVGPlugin);
  if (window.SplitText) G.registerPlugin(window.SplitText);

  // 1) оркестрованный вход ≤ 3,5 с: кадр раскрывается справа → заголовок по строкам → лид → стеклянная панель → шаги
  var h1 = $("#h1"), heroPh = $(".hero-ph"), tlIn = G.timeline({ defaults: { ease: "power3.out" } });
  tlIn.fromTo(heroPh, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0)
      .fromTo(".hero-ph img", { scale: 1.28 }, { scale: 1.06, duration: 2.4, ease: "power2.out" }, 0)
      .from(".hero-light", { opacity: 0, duration: 2 }, .6);
  if (window.SplitText) { var sp = new SplitText(h1, { type: "lines", mask: "lines", linesClass: "ln" }); tlIn.from(sp.lines, { yPercent: 110, duration: 1.2, stagger: .12, ease: "expo.out" }, .35); }
  else tlIn.from(h1, { y: 30, opacity: 0, duration: 1 }, .35);
  tlIn.from(".hero .h-in", { y: 18, opacity: 0, duration: .9, stagger: .08 }, .6)
      .from("#book", { y: 46, opacity: 0, duration: 1.1, ease: "expo.out" }, .9)
      .from("#book .step, #book .book-go", { y: 16, opacity: 0, duration: .8, stagger: .07 }, 1.15);
  // тихая жизнь: тёплый свет медленно дрейфует, кадр уходит медленнее страницы, лёгкий параллакс по мыши
  G.to(".hero-light", { xPercent: -14, yPercent: 12, duration: 16, ease: "sine.inOut", yoyo: true, repeat: -1 });
  G.to(heroPh, { yPercent: 10, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  if (FINE) {
    var hero = $(".hero"), phImg = $(".hero-ph img"), mx = 0, my = 0, tx = 0, ty = 0, rid = 0;
    var mv = function () { tx += (mx - tx) * .05; ty += (my - ty) * .05; phImg.style.setProperty("--mx", tx.toFixed(2) + "px"); phImg.style.setProperty("--my", ty.toFixed(2) + "px"); rid = Math.abs(mx - tx) + Math.abs(my - ty) > .05 ? requestAnimationFrame(mv) : 0; };
    hero.addEventListener("pointermove", function (e) { mx = (e.clientX / innerWidth - .5) * -18; my = (e.clientY / innerHeight - .5) * -12; if (!rid) rid = requestAnimationFrame(mv); });
  }

  // 2) заголовки секций — строками из маски; фото — раскрытие clip-path + scale
  if (window.SplitText) $$("[data-lines]").forEach(function (h) {
    var s = new SplitText(h, { type: "lines", mask: "lines", linesClass: "ln" });
    G.from(s.lines, { yPercent: 110, duration: 1.1, stagger: .1, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%", once: true } });
  });
  $$("[data-clip]").forEach(function (f) {
    G.fromTo(f, { clipPath: "inset(14% 10% 14% 10% round 4px)" }, { clipPath: "inset(0% 0% 0% 0% round 4px)", ease: "none", scrollTrigger: { trigger: f, start: "top 92%", end: "top 35%", scrub: .6 } });
    G.fromTo($("img", f), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: f, start: "top 92%", end: "bottom top", scrub: .6 } });
  });

  var mm = G.matchMedia();
  // 3) путь Check Up: закреплённый экран, кадры шагов наезжают снизу, шаги сменяются, рельс «Далее»
  mm.add(DESK, function () {
    path.classList.add("live");
    var pps = $$(".pp", path), steps = $$(".ps", path), rail = $$(".path-rail span", path), num = $("#path-i"), bar = $(".path-bar", path);
    G.set(pps.slice(1), { clipPath: "inset(100% 0% 0% 0%)" }); G.set($$("img", path.querySelector(".path-ph")).slice(1), { scale: 1.3 });
    G.set(steps.slice(1), { autoAlpha: 0, y: 70 });
    var cur = -1;
    function mark(k) { if (k === cur) return; cur = k; num.textContent = k + 1; rail.forEach(function (r, i) { r.classList.toggle("on", i <= k); }); steps.forEach(function (s, i) { s.setAttribute("aria-hidden", i !== k); }); }
    var t = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".path-pin", start: "top top", end: "+=320%", pin: true, scrub: .8, anticipatePin: 1 },
      onUpdate: function () { bar.style.setProperty("--pp", (.25 + t.progress() * .75).toFixed(3)); mark(Math.max(0, Math.min(3, Math.floor((t.time() - .7) / 1.1) + 1))); } });
    t.to($("img", pps[0]), { scale: 1.12, duration: 1 }, 0);
    for (var k = 1; k < 4; k++) {
      var at = (k - 1) * 1.1 + .4;
      t.to(pps[k], { clipPath: "inset(0% 0% 0% 0%)", duration: .9, ease: "power2.inOut" }, at)
       .to($("img", pps[k]), { scale: 1.04, duration: 1.4, ease: "power1.out" }, at)
       .to(steps[k - 1], { autoAlpha: 0, y: -60, filter: "blur(6px)", duration: .45, ease: "power2.in" }, at)
       .fromTo(steps[k], { autoAlpha: 0, y: 70, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: .55, ease: "power2.out" }, at + .45);
    }
    t.to({}, { duration: .5 });
    mark(0);
    // рельс — ручное управление: клик по шагу прокручивает к нему
    rail.forEach(function (r, i) { r.style.cursor = "pointer"; r.onclick = function () { var st = t.scrollTrigger, y = st.start + (st.end - st.start) * Math.min(1, (i ? (i - 1) * 1.1 + 1.05 : 0) / t.duration()); if (K.lenis) K.lenis.scrollTo(y); else scrollTo({ top: y, behavior: "smooth" }); }; });
    return function () { path.classList.remove("live"); G.set(steps, { clearProps: "all" }); steps.forEach(function (s) { s.removeAttribute("aria-hidden"); }); };
  });

  // 4) часы филиалов: на компьютере закреплены, прокрутка ведёт час с 8:00 до 19:30, линии графиков прорисовываются
  function drawIn() { if (window.DrawSVGPlugin) G.fromTo(".tl .opn", { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.1, stagger: .035, ease: "power2.inOut", overwrite: true }); }
  mm.add("(min-width: 1025px) and (min-height: 700px)", function () {
    var st0 = { h: 8 };
    var t = G.timeline({ scrollTrigger: { trigger: ".hours-pin", start: "top top", end: "+=130%", pin: true, scrub: .6, anticipatePin: 1,
      onEnter: function () { if (!H.manual) { drawDay(); renderH(); drawIn(); } } } });
    t.fromTo(st0, { h: 8 }, { h: 19.5, ease: "none", duration: 1, onUpdate: function () { if (H.manual) return; H.hour = Math.round(st0.h * 2) / 2; renderH(); } });
  });
  mm.add("(max-width: 1024px), (max-height: 699px)", function () {
    ST.create({ trigger: ".tl", start: "top 85%", once: true, onEnter: drawIn });
  });

  // 5) большой кадр коллектива: плывёт медленнее страницы
  G.fromTo(".about-ph img", { "--py": "-7%", "--ps": 1.16 }, { "--py": "7%", "--ps": 1.04, ease: "none", scrollTrigger: { trigger: ".about", start: "top bottom", end: "bottom top", scrub: true } });

})();
