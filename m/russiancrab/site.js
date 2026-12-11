/* «Русский Краб» — разделы: карта морей, путь живого краба, продукция, флот, детали */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = n => n.toLocaleString('ru-RU', { maximumFractionDigits: 2 });

  /* ── Квоты по морям: карта «Флот и зоны промысла», russiancrab.ru/fleet ── */
  const SEAS = [
    { name: 'Берингово море', basin: 'Дальневосточный бассейн', key: 'bering', q: [['Синий краб', 1146.83], ['Краб-стригун Бэрда', 472.96], ['Краб-стригун опилио', 1233.57]] },
    { name: 'Охотское море', basin: 'Дальневосточный бассейн', key: 'okhotsk', q: [['Камчатский краб', 5530.42], ['Равношипый краб', 572.01], ['Краб-стригун опилио', 6925.31], ['Синий краб', 1914.13], ['Краб-стригун Бэрда', 585.27], ['Трубач', 2400, 1]] },
    { name: 'Японское море', basin: 'Дальневосточный бассейн', key: 'japan', q: [['Волосатый четырёхугольный краб', 169.18], ['Краб-стригун опилио', 3308.83]] },
    { name: 'Баренцево море', basin: 'Северный бассейн', key: 'barents', q: [['Камчатский краб', 4787.95]] },
  ];
  const MAX = Math.max(...SEAS.flatMap(s => s.q.map(x => x[1])));

  const map = $('#map'), G = window.GEO;
  let sea = 1;
  if (map && G) {
    const fe = $('#land-fe'), ba = $('#land-ba');
    fe.setAttribute('viewBox', `0 0 ${G.fe.w} ${G.fe.h}`); fe.innerHTML = `<path d="${G.fe.d}"/>`;
    ba.setAttribute('viewBox', `0 0 ${G.ba.w} ${G.ba.h}`); ba.innerHTML = `<path d="${G.ba.d}"/>`;
    const pins = $$('.pin'), inset = $('.inset'), city = $('#city-vl');
    const pt = []; // координаты морей в px карты
    function place() {
      const W = map.clientWidth, H = map.clientHeight, ir = inset.getBoundingClientRect(), mr = map.getBoundingClientRect();
      const fp = ([x, y]) => [x / G.fe.w * W, y / G.fe.h * H];
      const bp = ([x, y]) => [ir.left - mr.left + x / G.ba.w * ir.width, ir.top - mr.top + y / G.ba.h * ir.height];
      pt[0] = fp(G.seas.bering); pt[1] = fp(G.seas.okhotsk); pt[2] = fp(G.seas.japan); pt[3] = bp(G.seas.barents);
      // метка целиком внутри карты, даже у края
      pins.forEach((p, i) => { const hw = p.offsetWidth / 2 + 6, hh = p.offsetHeight / 2 + 6; p.style.left = Math.min(Math.max(pt[i][0], hw), W - hw) + 'px'; p.style.top = Math.min(Math.max(pt[i][1], hh), H - hh) + 'px'; });
      const v = fp(G.seas.vlad); city.style.left = v[0] + 'px'; city.style.top = v[1] + 'px';
    }

    function select(i, focus) {
      sea = i;
      pins.forEach((p, k) => { p.setAttribute('aria-selected', k === i); p.tabIndex = k === i ? 0 : -1; });
      if (focus) pins[i].focus();
      const s = SEAS[i];
      $('#p-name').textContent = s.name; $('#p-basin').textContent = s.basin;
      $('#sea-panel').setAttribute('aria-labelledby', 'tab-' + i);
      $('#p-bars').innerHTML = s.q.map(([n, v, w]) => `<li${w ? ' class="whelk"' : ''}><b>${n}</b><span class="v num">${fmt(v)}&nbsp;т</span><span class="tr"><i style="--w:${(v / MAX * 100).toFixed(1)}%"></i></span></li>`).join('');
    }
    pins.forEach((p, i) => {
      p.addEventListener('click', () => select(i));
      p.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); select((i + d + 4) % 4, true); }
      });
    });
    // ссылки морей в первом экране открывают нужное море
    $$('.hero .sea').forEach(a => a.addEventListener('click', () => select(+a.dataset.sea)));

    /* изобаты на карте: котловины у морей промысла, красный прилив у выбранного */
    const cv = $('#mapcv'), ctx = cv.getContext('2d');
    let W, H, D, cell = 12, cols, rows, field, t = 0, glow = [0, 1, 0, 0], vis = false, last = 0;
    function size() {
      D = Math.min(devicePixelRatio || 1, 1.5); W = map.clientWidth; H = map.clientHeight;
      cv.width = W * D; cv.height = H * D; cell = W < 600 ? 10 : 12;
      cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1; field = new Float32Array(cols * rows);
      place();
    }
    function depth(x, y) {
      const nx = x / W, ny = y / H;
      let d = Math.sin(nx * 7.3 + t * .09) * .4 + Math.sin(ny * 8.1 - t * .07 + nx * 3) * .35 + Math.cos((nx - ny) * 11 + t * .05) * .15;
      pt.forEach(([px, py], i) => { const dx = (x - px) / (W * (i === 3 ? .08 : .14)), dy = (y - py) / (W * (i === 3 ? .08 : .14)); d += 1.3 * Math.exp(-(dx * dx + dy * dy)); });
      return d;
    }
    function draw() {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) field[j * cols + i] = depth(i * cell, j * cell);
      ctx.setTransform(D, 0, 0, D, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, W, H);
      for (let n = 0, lv = -1; lv < 2.4; lv += .18, n++) {
        ctx.beginPath(); window.rcMarch(ctx, field, cols, rows, cell, lv);
        ctx.strokeStyle = n % 4 ? 'rgba(94,143,191,.22)' : 'rgba(122,168,212,.45)'; ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-atop';
      pt.forEach(([px, py], i) => {
        if (glow[i] < .02) return;
        const R = W * (i === 3 ? .1 : .2), g = ctx.createRadialGradient(px, py, 0, px, py, R);
        g.addColorStop(0, `rgba(255,96,84,${glow[i]})`); g.addColorStop(1, 'rgba(255,96,84,0)');
        ctx.fillStyle = g; ctx.fillRect(px - R, py - R, R * 2, R * 2);
      });
    }
    function loop(now) {
      requestAnimationFrame(loop);
      if (!vis || document.hidden || now - last < 50) return;
      t += Math.min(now - last, 100) / 1000; last = now;
      glow = glow.map((g, i) => g + ((i === sea ? 1 : 0) - g) * .12);
      draw();
    }
    new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(map);
    new ResizeObserver(() => { size(); draw(); }).observe(map); // WebKit отдаёт размер карты позже загрузки
    size(); select(1);
    if (RM) { glow = [0, 1, 0, 0]; draw(); pins.forEach(p => p.addEventListener('click', () => { glow = glow.map((_, k) => +(k === sea)); draw(); })); }
    else requestAnimationFrame(loop);
  }

  /* ── Заголовки по словам из маски ── */
  $$('.split').forEach(h => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        // делим только по обычным пробелам: неразрывные держат слова вместе
        c.textContent.split(/([ \n\t]+)/).forEach(w => {
          if (!w) return;
          if (/^[ \n\t]+$/.test(w)) { f.append(' '); return; }
          const o = document.createElement('span'); o.className = 'sw';
          const i = document.createElement('span'); i.textContent = w; o.append(i); f.append(o);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(h);
  });

  const g = window.gsap, ST = window.ScrollTrigger;
  if (g && ST && !RM) {
    g.registerPlugin(ST);
    $$('.split').forEach(h => g.from($$('.sw>span', h), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .035, scrollTrigger: { trigger: h, start: 'top 85%' } }));
    $$('.eyebrow, .sub, .about-txt .big, .fg-txt > *, .news li, .dir li, .prod-foot').forEach(el =>
      g.from(el, { y: 24, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
    $$('.reveal-ph').forEach(f => {
      g.fromTo(f, { clipPath: 'inset(18% 12% 18% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 85%' } });
      g.fromTo($('img', f), { scale: 1.25 }, { scale: 1, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 85%' } });
      g.to($('img', f), { yPercent: 6, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    g.from('.sp', { y: 40, opacity: 0, duration: .9, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: '.species', start: 'top 85%' } });
    g.from('.esg-list li', { y: 40, opacity: 0, duration: .9, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: '.esg-list', start: 'top 85%' } });
    g.from('.map', { clipPath: 'inset(0 0 100% 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: '.map', start: 'top 80%' } });
    g.from('.pin', { opacity: 0, duration: .7, stagger: .12, scrollTrigger: { trigger: '.map', start: 'top 70%' } });
  }

  /* ── Счётчики ── */
  const counters = $$('[data-count]');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, dec = +(el.dataset.dec || 0);
    if (RM) return;
    const t0 = performance.now(), dur = 1400;
    (function f(now) {
      const k = Math.min((now - t0) / dur, 1), v = to * (1 - Math.pow(1 - k, 4));
      el.textContent = v.toLocaleString('ru-RU', { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/ /g, '');
      if (k < 1) requestAnimationFrame(f);
    })(t0);
  }), { threshold: .6 });
  counters.forEach(c => io.observe(c));

  /* ── Из моря — живым: шаги меняют кадр, линия заполняется ── */
  const steps = $$('.step'), pms = $$('.pm'), meter = $('#pm-n'), list = $('.steps');
  function setStep(i) {
    steps.forEach((s, k) => s.classList.toggle('on', k <= i));
    pms.forEach((p, k) => p.classList.toggle('on', k <= i));
    if (meter) meter.textContent = String(i + 1).padStart(2, '0');
  }
  if (steps.length) {
    setStep(0);
    const so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStep(steps.indexOf(e.target)); }), { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => so.observe(s));
  }

  /* ── Вкладки продукции ── */
  const tabs = $$('.tabs [role=tab]');
  function tab(b, focus) {
    tabs.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
    if (focus) b.focus();
    if (g && !RM) g.from('#' + b.getAttribute('aria-controls') + ' > *', { y: 20, opacity: 0, duration: .6, ease: 'power3.out', stagger: .06 });
    window.ScrollTrigger && ScrollTrigger.refresh();
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => tab(b));
    b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); tab(tabs[(i + d + tabs.length) % tabs.length], true); } });
  });

  /* ── Названия судов: бегущая строка, скорость от прокрутки ── */
  const rows = $$('.names-row');
  if (rows.length && !RM) {
    rows.forEach(r => { r.innerHTML += r.innerHTML; });
    let x = [0, 0], v = 0, py = scrollY, on = false;
    new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe($('.names'));
    (function f() {
      requestAnimationFrame(f);
      const y = scrollY; v += ((y - py) * .25 - v) * .1; py = y;
      if (!on) return;
      rows.forEach((r, i) => {
        const half = r.scrollWidth / 2, dir = i ? 1 : -1;
        x[i] = (x[i] + dir * (.5 + Math.abs(v))) % half;
        r.style.transform = `translate3d(${i ? x[i] - half : x[i]}px,0,0)`;
      });
    })();
  }

  /* ── Подсветка ESG-карточек и наклон карточек видов ── */
  if (FINE) {
    $$('[data-spot]').forEach(el => el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(); el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
    if (!RM) $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ── Шапка над светлыми листами, прогресс чтения ── */
  const hd = $('#hd'), lights = $$('[data-theme=light]'), prog = $('#prog');
  function onScroll() {
    const y = hd.offsetHeight / 2;
    hd.classList.toggle('on-light', lights.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom >= y; }));
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0);
    if (list) { const r = list.getBoundingClientRect(); list.style.setProperty('--p', Math.min(Math.max((innerHeight / 2 - r.top) / r.height, 0), 1).toFixed(3)); }
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ── Меню на телефоне ── */
  const burger = $('.burger'), menu = $('#menu');
  function menuSet(open) {
    burger.setAttribute('aria-expanded', open); menu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('a', menu).focus();
  }
  burger.addEventListener('click', () => menuSet(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) menuSet(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { menuSet(false); burger.focus(); } });

  /* ── Форма: проверка, без отправки (макет) ── */
  const form = $('#form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = [...form.elements].find(el => el.required && !el.checkValidity());
    const msg = $('#form-msg');
    if (bad) { msg.textContent = bad.type === 'checkbox' ? 'Нужно согласие на обработку данных.' : 'Заполните e-mail и телефон.'; bad.focus(); return; }
    msg.textContent = 'Это концепция сайта: в рабочей версии заявка уйдёт в отдел продаж.';
  });
})();
