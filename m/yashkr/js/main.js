// Ямальская школа кадрового резерва — концепт. Без библиотек; без JS весь контент виден (это только слой движения).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // --- Разбивка текста на слова: заголовки выезжают по словам, цитаты «проявляются» ---
  const splitWords = (el, cls) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const o = document.createElement("span");
      o.className = cls;
      if (cls === "w" && el.matches(".split")) {
        const s = document.createElement("span");
        s.textContent = w;
        s.style.setProperty("--i", i);
        o.append(s);
      } else o.textContent = w;
      el.append(o, i < words.length - 1 ? " " : "");
    });
  };
  if (!reduce) {
    $$(".split").forEach((h) => splitWords(h, "w"));
    $$("[data-scrub]").forEach((p) => splitWords(p, "w"));
  }

  // --- Появление при прокрутке и счёт цифр ---
  const countUp = (el) => {
    const m = el.textContent.match(/^(\d+)(.*)$/);
    if (!m || reduce) return;
    const end = +m[1], tail = m[2], t0 = performance.now(), dur = 1400;
    const tick = (t) => {
      const k = clamp((t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * e) + tail;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const seen = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    if (e.target.hasAttribute("data-count")) countUp(e.target);
    seen.unobserve(e.target);
  }), { rootMargin: "0px 0px -10% 0px" });
  const watch = $$(".rv, .split, .rimg, .cran, [data-count]");
  if (reduce) watch.forEach((el) => el.classList.add("in"));
  else watch.forEach((el) => seen.observe(el));

  // --- Шапка и меню ---
  const hdr = $("[data-hdr]"), nav = $("[data-nav]"), burger = $("[data-burger]");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); burger.focus(); } });

  // --- Потоки: вкладки + закреплённая сцена, где прокрутка листает потоки ---
  const tabs = $$('[role="tab"]'), panels = $$('[role="tabpanel"]'), cols = $$(".flow--sect [data-col]");
  const scene = $("[data-scene]"), rail = $("[data-rail]");
  let current = -1, pinned = false, sceneTop = 0, sceneH = 0;
  const select = (i, focus = false) => {
    if (i === current) return;
    current = i;
    tabs.forEach((t, k) => {
      t.setAttribute("aria-selected", k === i);
      t.tabIndex = k === i ? 0 : -1;
      t.classList.toggle("lit", k < i); // отрезок к следующему этапу загорается, когда этот этап пройден
    });
    panels.forEach((p, k) => p.classList.toggle("on", k === i));
    cols.forEach((p) => { const c = +p.dataset.col; p.classList.toggle("on", c <= i); p.classList.toggle("cur", c === i); });
    if (focus) tabs[i].focus({ preventScroll: true });
    if (rail.scrollWidth > rail.clientWidth) {
      const t = tabs[i], left = rail.scrollLeft + t.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - t.offsetWidth) / 2;
      rail.scrollTo({ left, behavior: reduce ? "auto" : "smooth" });
    }
  };
  const track = $("[data-panels]");
  let step = 0; // сдвиг ленты на один поток, px
  const segment = (i) => sceneTop + (i / (tabs.length - 1)) * (sceneH - innerHeight);
  const go = (i, focus) => {
    select(i, focus);
    history.replaceState(null, "", "#potok-" + (i + 1));
    if (pinned) scrollTo({ top: segment(i), behavior: reduce ? "auto" : "smooth" });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => go(i));
    t.addEventListener("keydown", (e) => {
      const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      go(clamp(k, 0, tabs.length - 1), true);
    });
  });
  const heroPinEl = $("[data-hero-pin]"), heroEl = $(".hero"), stick = $(".scene-stick");
  let heroM = 0, heroPinned = false, heroStart = 0, geoPinned = false;
  const layout = () => {
    // первый экран: стоит на месте, пока снежинки перестраиваются в колонки и ещё немного — чтобы успеть прочитать
    heroPinned = !reduce && innerWidth >= 981;
    root.classList.toggle("heropin", heroPinned);
    const hh = heroEl.offsetHeight;
    heroStart = Math.max(0, hh - innerHeight);
    heroPinEl.style.height = heroPinned ? hh + innerHeight * 1.2 + "px" : "";
    heroEl.style.top = heroPinned ? Math.min(0, innerHeight - hh) + "px" : "";
    const big = !reduce && innerWidth >= 1100 && innerHeight >= 600;
    pinned = big;
    root.classList.toggle("pinned", pinned);
    if (pinned) { // поток должен помещаться в экран целиком, иначе — обычные вкладки
      const top = stick.getBoundingClientRect().top, bottom = Math.max(...panels.map((p) => p.getBoundingClientRect().bottom));
      if (bottom - top > innerHeight - 8) { pinned = false; root.classList.remove("pinned"); }
    }
    geoPinned = big;
    root.classList.toggle("geopin", geoPinned);
    if (geoPinned) {
      root.classList.add("measuring"); // без анимации раскрытия, чтобы мерить итоговую высоту
      const gh = $(".geo-grid", geo).getBoundingClientRect().height, extra = Math.max(...geoItems.map((li) => $(".geo-body > p", li).scrollHeight));
      const cur = $(".geo-list li.cur .geo-body > p", geo), open = cur ? cur.scrollHeight : 0; // в высоте уже раскрыто одно событие
      if (gh - open + extra + 64 > innerHeight) { geoPinned = false; root.classList.remove("geopin"); }
      root.classList.remove("measuring");
    }
    sceneTop = scene.getBoundingClientRect().top + scrollY;
    sceneH = scene.offsetHeight;
    step = pinned ? panels[1].offsetLeft - panels[0].offsetLeft : 0;
    if (!pinned) track.style.removeProperty("--hx");
    geoTop = geo.getBoundingClientRect().top + scrollY;
    geoH = geo.offsetHeight;
  };
  // --- Школа на карте: маршрут рисуется по прокрутке, события подсвечиваются ---
  const geo = $("[data-geo]"), route = $("[data-route]");
  const geoItems = $$("[data-geo-list] > li"), geoStops = $$(".stop", geo), AT = geoItems.map((li) => +li.dataset.at);
  let geoTop = 0, geoH = 0, geoCur = -1;
  const geoSet = (i, draw) => {
    route.style.strokeDashoffset = (1 - draw).toFixed(4);
    if (i === geoCur) return;
    geoCur = i;
    geoItems.forEach((li, k) => { li.classList.toggle("on", k <= i); li.classList.toggle("cur", k === i); });
    geoStops.forEach((s, k) => { s.classList.toggle("on", k <= i); s.classList.toggle("cur", k === i); });
  };
  const smooth = (t) => t * t * (3 - 2 * t);
  reduce ? geoSet(geoItems.length - 1, 1) : geoSet(0, 0);
  layout();
  const m = location.hash.match(/^#potok-(\d)$/);
  const start = m && tabs[m[1] - 1] ? m[1] - 1 : 0;
  select(start);
  if (m) pinned ? scrollTo({ top: segment(start) }) : $("#potoki").scrollIntoView();

  // Фото потока: превью меняют главное фото
  panels.forEach((panel) => {
    const main = $(".main img", panel), cap = $(".main figcaption", panel);
    $$(".thumb", panel).forEach((b) => b.addEventListener("click", () => {
      if (b.getAttribute("aria-pressed") === "true") return;
      $$(".thumb", panel).forEach((x) => x.setAttribute("aria-pressed", x === b));
      const id = b.dataset.id, w = +b.dataset.w;
      main.classList.add("swap");
      setTimeout(() => {
        main.srcset = `assets/img/${id}-800.webp ${Math.min(800, w)}w, assets/img/${id}-1600.webp ${Math.min(1600, w)}w`;
        main.src = `assets/img/${id}-800.webp`;
        main.width = w; main.height = +b.dataset.h; main.alt = b.dataset.alt;
        cap.textContent = b.dataset.cap;
        main.onload = () => main.classList.remove("swap");
        setTimeout(() => main.classList.remove("swap"), 600);
      }, reduce ? 0 : 180);
    }));
  });

  // --- Один цикл на прокрутку: шапка, прогресс, параллакс, сцена потоков, линии программы, цитаты ---
  const bar = $("[data-progress]"), wm = $("[data-wm]");
  const pars = $$("[data-par]"), fills = $$("[data-fill]"), scrubs = $$("[data-scrub]");
  let lastY = scrollY, vel = 0, dir = 1, queued = false;
  const frame = () => {
    queued = false;
    const y = scrollY, vh = innerHeight, dy = y - lastY;
    if (dy) { dir = dy > 0 ? 1 : -1; vel = Math.min(Math.abs(dy), 80); }
    hdr.classList.toggle("solid", y > 40);
    hdr.classList.toggle("hide", dy > 0 && y > 400 && !nav.classList.contains("open"));
    lastY = y;
    bar.style.setProperty("--p", clamp(y / (root.scrollHeight - vh)));
    if (reduce) return;
    heroM = heroPinned ? clamp((y - heroStart) / (vh * 0.55)) : 0;
    if (wm) { const r = wm.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) wm.style.setProperty("--wx", (r.top * 0.15).toFixed(1) + "px"); }
    if (pinned && y >= sceneTop - vh && y <= sceneTop + sceneH) {
      // каждый поток сначала стоит, потом плавно уезжает: смещение = номер + сглаженная доля
      const s = clamp((y - sceneTop) / (sceneH - vh)) * (tabs.length - 1), i = Math.floor(s);
      const pos = Math.min(tabs.length - 1, i + smooth(clamp((s - i - 0.3) / 0.4)));
      track.style.setProperty("--hx", (-pos * step).toFixed(1) + "px");
      select(Math.round(pos));
    }
    if (y >= geoTop - vh && y <= geoTop + geoH) {
      const n = geoItems.length;
      if (geoPinned) {
        const s = clamp((y - geoTop) / (geoH - vh)) * (n - 1), i = Math.min(n - 2, Math.floor(s)), f = smooth(clamp((s - i - 0.25) / 0.5));
        geoSet(f > 0.97 ? i + 1 : i, AT[i] + (AT[i + 1] - AT[i]) * f);
      } else {
        let i = 0;
        geoItems.forEach((li, k) => { if (li.getBoundingClientRect().top < vh * 0.7) i = k; });
        geoSet(i, AT[i]);
      }
    }
    pars.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) img.style.setProperty("--par", ((r.top + r.height / 2 - vh / 2) * -0.06).toFixed(1) + "px");
    });
    fills.forEach((ol) => {
      const r = ol.getBoundingClientRect(), line = vh * 0.6;
      ol.style.setProperty("--prog", clamp((line - r.top) / r.height).toFixed(3));
      $$(":scope > li", ol).forEach((li) => li.classList.toggle("on", li.querySelector(".mn").getBoundingClientRect().top < line));
    });
    scrubs.forEach((p) => {
      const r = p.getBoundingClientRect();
      if (r.top > vh || r.bottom < 0) return;
      const words = p.children, lit = Math.round(clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3)) * words.length);
      for (let i = 0; i < words.length; i++) words[i].classList.toggle("on", i < lit);
    });
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { layout(); onScroll(); });
  addEventListener("load", () => { layout(); onScroll(); });
  frame();

  // --- Бегущая строка: базовая скорость + скорость прокрутки, направление — как у прокрутки ---
  const ticker = $("[data-ticker]");
  if (ticker && !reduce) {
    const rows = $$("ul", ticker);
    let x = 0, prev = performance.now(), visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(ticker);
    const run = (t) => {
      const dt = Math.min(t - prev, 50); prev = t;
      if (visible) {
        const w = rows[0].offsetWidth;
        x -= (0.5 + vel * 0.12) * dir * dt / 16;
        vel *= 0.92;
        if (x <= -w) x += w;
        if (x > 0) x -= w;
        rows.forEach((r) => r.style.setProperty("--x", x.toFixed(1) + "px"));
      }
      requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  }

  // --- Сеть выпускников: эмблема из снежинок, одна снежинка — один участник потока; круг эмблемы — тоже из снежинок ---
  // Под курсором снежинки связываются линиями («горизонтальные связи»); при прокрутке уходят в шесть колонок потоков.
  const net = $("[data-net]");
  if (net) {
    const cv = $("canvas", net), ctx = cv.getContext("2d"), streams = JSON.parse(net.dataset.streams);
    const SNOW = ["#FFFFFF", "#9DCBF5", "#4FA3E8"]; // белый и голубые — как орнамент на флаге Ямала
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // постоянное зерно — рисунок всегда один
    const mk = (o) => ({ c: Math.floor(rnd() * 3), flake: rnd() < 0.85, flip: rnd() < 0.25, d: rnd(), ph: rnd() * 6.28, w: 0.6 + rnd(), sx: rnd(), sy: rnd(), rot: rnd(), ...o });
    const pts = [];
    streams.forEach((s, si) => { for (let k = 0; k < s.net; k++) pts.push(mk({ si, k })); });
    const RING = 132, ring = Array.from({ length: RING }, (_, i) => mk({ a: (i / RING) * 6.2832 - 1.5708 }));
    // Эмблема в координатах emblem.svg (−160…160): две капсулы радиуса 30 и две точки радиуса 31
    const caps = [[-30, -34, 62, -112], [30, 34, -62, 112]], dots = [[-94, 22], [94, -22]];
    const inside = (x, y) => caps.some(([x1, y1, x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = clamp(((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy)); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) < 30; })
      || dots.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < 31);
    const em = [];
    for (let tries = 0; em.length < pts.length && tries < 80000; tries++) {
      const x = rnd() * 320 - 160, y = rnd() * 320 - 160, md = tries < 50000 ? 5.9 : 3;
      if (inside(x, y) && !em.some((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 < md * md)) em.push([x, y]);
    }
    console.assert(em.length === pts.length, "эмблема: не все точки нашли место", em.length);
    let W = 0, H = 0, sc = 1, g = 8, y0 = 0, visible = true, t0 = 0, mx = -1e4, my = -1e4, hover = false;
    const rows = 13;
    const size = () => {
      const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sc = Math.min(W, H) / 340;
      g = Math.min((W / 6) * 0.8 / 7, (H * 0.56) / rows); y0 = H * 0.8;
      pts.forEach((p, i) => {
        p.ax = W / 2 + em[i][0] * sc; p.ay = H / 2 + em[i][1] * sc;
        p.bx = (W / 6) * (p.si + 0.5) + ((p.k % 7) - 3) * g; p.by = y0 - Math.floor(p.k / 7) * g;
      });
    };
    const ease3 = (t) => 1 - Math.pow(1 - t, 3);
    // снежинка — три штриха через центр; мелкие — точки. Копим в пути по цветам: 6 вызовов отрисовки на кадр
    const draw = (now) => {
      const t = reduce ? 1e9 : now - t0, m = heroM;
      ctx.clearRect(0, 0, W, H);
      const strokes = SNOW.map(() => new Path2D()), fills = SNOW.map(() => new Path2D());
      const cx = hover ? mx : W / 2 + Math.sin(t / 2300) * 110 * sc, cy = hover ? my : H / 2 + Math.sin(t / 1700 + 1) * 90 * sc;
      const rad = (1.7 + sc * 1.2) * (1 - m) + g * 0.3 * m, R = 90 * Math.max(sc, 0.7), near = [];
      const put = (p, x, y, r) => {
        if (!reduce) { const k = 1 - m; x += Math.sin(t * 0.0007 * p.w + p.ph) * 1.4 * k; y += Math.cos(t * 0.0006 * p.w + p.ph) * 1.4 * k; }
        const dx = x - cx, dy = y - cy, dd = Math.hypot(dx, dy);
        if (dd < R && m < 1) { const f = (1 - dd / R) ** 2 * 14 * (hover ? 1 : 0.4) * (1 - m); x += (dx / (dd || 1)) * f; y += (dy / (dd || 1)) * f; near.push([x, y, dd / R]); }
        if (r < 0.3) return;
        if (p.flake && r > 1.8) {
          // «оленьи рога» — геометрический знак орнамента с флага ЯНАО: ствол, два рога с отростками; перевёрнутый — как чум
          const u = r * 1.4, v = p.flip ? -u : u, s = strokes[p.c];
          s.moveTo(x, y + 0.9 * v); s.lineTo(x, y + 0.1 * v);
          s.moveTo(x - 0.95 * u, y - 0.5 * v); s.lineTo(x - 0.6 * u, y - 0.5 * v); s.lineTo(x - 0.6 * u, y - 0.95 * v);
          s.moveTo(x - 0.6 * u, y - 0.5 * v); s.lineTo(x, y + 0.1 * v); s.lineTo(x + 0.6 * u, y - 0.5 * v); s.lineTo(x + 0.6 * u, y - 0.95 * v);
          s.moveTo(x + 0.6 * u, y - 0.5 * v); s.lineTo(x + 0.95 * u, y - 0.5 * v);
        } else { const f = fills[p.c]; f.moveTo(x + r, y); f.arc(x, y, r, 0, 6.2832); }
      };
      for (const p of pts) {
        const mi = smooth(clamp((m - p.d * 0.35) / 0.65)), pi = ease3(clamp((t - 200 - p.d * 900) / 1500));
        let x = p.ax + (p.bx - p.ax) * mi, y = p.ay + (p.by - p.ay) * mi;
        put(p, p.sx * W + (x - p.sx * W) * pi, p.sy * H + (y - p.sy * H) * pi, rad);
      }
      // круг: снежинки выкладываются по часовой стрелке; к колонкам — расходятся и тают
      const r0 = 160 * sc * (1 + 0.25 * m);
      ring.forEach((p, i) => {
        const pi = ease3(clamp((t - 300 - (i / RING) * 1500) / 700));
        put(p, W / 2 + Math.cos(p.a) * r0 * (0.9 + 0.1 * pi), H / 2 + Math.sin(p.a) * r0 * (0.9 + 0.1 * pi), rad * 0.85 * pi * (1 - m));
      });
      // связи между соседями у курсора
      const L = 30 * Math.max(sc, 0.8);
      ctx.lineWidth = 1;
      for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
        const [x1, y1, k1] = near[i], [x2, y2, k2] = near[j], d = Math.hypot(x1 - x2, y1 - y2);
        if (d < L) { ctx.strokeStyle = `rgba(190,220,255,${((1 - d / L) * (1 - Math.max(k1, k2)) * (hover ? 0.7 : 0.35) * (1 - m)).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
      }
      ctx.lineCap = "square"; ctx.lineJoin = "miter"; ctx.lineWidth = Math.max(1, rad * 0.42);
      SNOW.forEach((c, k) => { ctx.strokeStyle = c; ctx.stroke(strokes[k]); ctx.fillStyle = c; ctx.fill(fills[k]); });
      // подписи колонок появляются вместе с колонками
      if (m > 0.6) {
        const a = ((m - 0.6) / 0.4).toFixed(2), fs = Math.max(12, Math.min(16, W / 46));
        ctx.textAlign = "center";
        streams.forEach((s, si) => {
          const x = (W / 6) * (si + 0.5);
          ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.font = `700 ${fs * 1.6}px "Golos Text",sans-serif`;
          ctx.fillText(s.net, x, y0 - Math.ceil(s.net / 7) * g - fs * 0.6);
          ctx.font = `500 ${fs}px "Golos Text",sans-serif`; ctx.fillStyle = `rgba(255,255,255,${(a * 0.8).toFixed(2)})`;
          ctx.fillText(`${s.n} поток`, x, y0 + fs * 1.9);
        });
        const x6 = (W / 6) * 5.5;
        ctx.setLineDash([4, 5]); ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(157,203,245,${a})`; ctx.strokeRect(x6 - 3.5 * g, y0 - rows * g + g / 2, 7 * g, rows * g);
        ctx.setLineDash([]); ctx.fillStyle = `rgba(157,203,245,${a})`; ctx.font = `700 ${fs}px "Golos Text",sans-serif`;
        ctx.fillText("6 поток", x6, y0 + fs * 1.9); ctx.font = `500 ${fs * 0.85}px "Golos Text",sans-serif`;
        ctx.fillText("с декабря", x6, y0 - (rows * g) / 2); ctx.fillText("2026", x6, y0 - (rows * g) / 2 + fs * 1.1);
      }
      if (!reduce && visible) requestAnimationFrame(draw);
    };
    size();
    addEventListener("resize", () => { size(); if (reduce) draw(0); });
    cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; hover = e.pointerType === "mouse"; });
    cv.addEventListener("pointerleave", () => { hover = false; });
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was && !reduce) requestAnimationFrame(draw); }).observe(net);
    t0 = performance.now();
    requestAnimationFrame(draw);
  }

  // --- Тест «Насколько вы знаете ЯШКР» ---
  const qz = $("[data-quiz]");
  if (qz) {
    const cards = $$(".qz-card", qz), bars = $$(".qz-bar li"), next = $("[data-next]", qz), end = $(".qz-end", qz), live = $("[data-live]", qz), snow = $("[data-snow]", qz);
    let at = 0, score = 0;
    const show = (i) => { cards.forEach((c, k) => c.classList.toggle("on", k === i)); next.hidden = true; };
    cards.forEach((card) => {
      const ok = +card.dataset.ok, opts = $$(".qz-opt", card);
      opts.forEach((b) => b.addEventListener("click", () => {
        const right = +b.dataset.k === ok;
        if (right) score++;
        opts.forEach((o) => { o.disabled = true; if (+o.dataset.k === ok) o.classList.add("ok"); });
        if (!right) b.classList.add("no");
        bars[at].classList.add(right ? "ok" : "no");
        $(".qz-why", card).hidden = false;
        live.textContent = (right ? "Верно. " : "Неверно. ") + $(".qz-why", card).textContent;
        next.textContent = at === cards.length - 1 ? "Узнать результат" : "Дальше";
        next.hidden = false; next.focus();
      }));
    });
    next.addEventListener("click", () => {
      if (++at < cards.length) { show(at); $(".qz-opt", cards[at]).focus(); return; }
      cards.forEach((c) => c.classList.remove("on")); next.hidden = true; end.hidden = false;
      $("[data-score]", qz).textContent = `${score} из ${cards.length}`;
      $("[data-msg]", qz).textContent = score === cards.length ? "Вы знаете школу как её выпускник. Следите за следующим набором на портале «Кадры89»."
        : score >= 4 ? "Отличный результат: вы хорошо знаете ЯШКР. Остальное — в разделах «Потоки» и «Школа на карте»."
        : "Хороший повод узнать о школе больше: начните с раздела «Потоки».";
      live.textContent = $("[data-score]", qz).textContent + ". " + $("[data-msg]", qz).textContent;
      if (!reduce) { snow.innerHTML = Array.from({ length: 28 }, () => `<i style="--x:${(Math.random() * 100).toFixed(1)}%;--s:${(10 + Math.random() * 16).toFixed(0)}px;--c:${["#fff", "#BFC7D4", "#9DCBF5"][Math.floor(Math.random() * 3)]};--t:${(2.4 + Math.random() * 2).toFixed(2)}s;--d:${(Math.random() * 0.8).toFixed(2)}s;--dx:${((Math.random() - 0.5) * 120).toFixed(0)}px"></i>`).join(""); }
      $("[data-again]", qz).focus();
    });
    $("[data-again]", qz).addEventListener("click", () => {
      at = 0; score = 0; end.hidden = true; snow.innerHTML = "";
      bars.forEach((b) => b.classList.remove("ok", "no"));
      cards.forEach((c) => { $(".qz-why", c).hidden = true; $$(".qz-opt", c).forEach((o) => { o.disabled = false; o.classList.remove("ok", "no"); }); });
      show(0); $(".qz-opt", cards[0]).focus();
    });
  }

  // --- Магнитные кнопки (только мышь) ---
  if (fine && !reduce) $$(".btn").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", clamp((e.clientX - r.left - r.width / 2) * 0.25, -10, 10) + "px");
      b.style.setProperty("--my", clamp((e.clientY - r.top - r.height / 2) * 0.35, -8, 8) + "px");
    });
    b.addEventListener("pointerleave", () => { b.style.setProperty("--mx", "0px"); b.style.setProperty("--my", "0px"); });
  });

  // --- «Проверьте себя» ---
  const check = $("[data-check]");
  if (check) {
    const boxes = $$("input", check), res = $("[data-res]", check);
    check.addEventListener("change", () => {
      const n = boxes.filter((b) => b.checked).length;
      res.textContent = n === boxes.length
        ? "Вы подходите под условия пятого потока. Требования шестого и следующих наборов проверьте на портале «Кадры89»."
        : n ? `Отмечено ${n} из ${boxes.length}.` : "Отметьте все три пункта.";
    });
  }
})();
