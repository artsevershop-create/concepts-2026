/* Магаданэлектросеть — всё, что ниже первого экрана */
(() => {
  const doc = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hasGsap = window.gsap && window.ScrollTrigger;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* заголовки по строкам: слова → строки по фактическому переносу */
  // shortcut: строки считаются один раз после загрузки шрифтов; при смене ширины остаются прежними — для макета достаточно
  const splitLines = (h) => {
    const words = h.innerHTML.split(/ (?![^<]*>)/);
    h.innerHTML = words.map(w => `<span class="w8">${w}</span>`).join(' ');
    const lines = [];
    $$('.w8', h).forEach(s => {
      const top = s.offsetTop;
      if (!lines.length || Math.abs(lines[lines.length - 1].top - top) > 4) lines.push({ top, ws: [] });
      lines[lines.length - 1].ws.push(s.innerHTML);
    });
    h.innerHTML = lines.map(l => `<span class="ln"><span>${l.ws.join(' ')}</span></span>`).join('');
  };

  /* появления */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-v'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });

  /* шапка: тема над тёмными разделами, прогресс, текущий раздел */
  const hdr = $('#hdr'), prog = $('#prog');
  const darks = $$('[data-theme="dark"]');
  const navs = $$('.hdr__nav a');
  const secs = navs.map(a => $(a.getAttribute('href')));
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
    const probe = hdr.getBoundingClientRect().bottom;
    hdr.classList.toggle('is-dark', darks.some(d => { const r = d.getBoundingClientRect(); return r.top < probe && r.bottom > probe; }));
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = i; });
    navs.forEach((a, i) => a.classList.toggle('is-cur', i === cur));
    // таймлайн компании заполняется «током»
    const tl = $('#timeline');
    if (tl) { const r = tl.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / r.height)); tl.style.setProperty('--lp', (p * 100).toFixed(1) + '%'); }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* меню на телефоне */
  const burger = $('.hdr__burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open; burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  $$('a', menu).forEach(a => a.addEventListener('click', () => { menu.hidden = true; burger.setAttribute('aria-expanded', false); }));

  /* бегущая строка: скорость от прокрутки */
  const run = $('#run');
  if (run) {
    run.innerHTML = run.innerHTML.repeat(4);
    let x = 0, v = 0, lastY = scrollY, last = performance.now(), vis = false;
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; }).observe(run.parentElement);
    const step = (t) => {
      const dt = Math.min(50, t - last) / 1000; last = t;
      const dy = scrollY - lastY; lastY = scrollY;
      v += ((Math.abs(dy) / Math.max(dt, .001)) * .12 - v) * .1;
      if (vis && !reduce) {
        x -= (40 + v) * dt;
        const w = run.scrollWidth / 4;
        if (-x > w) x += w;
        run.style.transform = `translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* сцена «рубильник»: 7 шагов регламента */
  const scene = $('#scene'), stepBtns = $$('#steps button'), count = $('#tpCount'), meter = $('#meter');
  const dot = $('.sw__dot');
  const N = stepBtns.length;
  let cur = -1, st = null, meterVal = 0;
  const setStep = (n) => {
    n = Math.max(0, Math.min(N - 1, n));
    if (n === cur) return;
    cur = n;
    scene.className = 'tp__scene ' + Array.from({ length: n + 1 }, (_, i) => 'ge' + i).join(' ') + ' eq' + n;
    scene.querySelector('.sw__state').textContent = n >= 5 ? 'ВКЛЮЧЕНО' : 'ОТКЛЮЧЕНО';
    stepBtns.forEach((b, i) => { b.classList.toggle('is-on', i === n); b.classList.toggle('is-done', i < n); b.setAttribute('aria-current', i === n ? 'step' : 'false'); });
    count.textContent = `шаг ${n + 1} из 7`;
  };
  const go = (n) => {
    n = Math.max(0, Math.min(N - 1, n));
    if (st) scrollTo({ top: st.start + (st.end - st.start) * (n + .5) / N, behavior: reduce ? 'auto' : 'smooth' });
    else setStep(n);
  };
  stepBtns.forEach((b, i) => b.addEventListener('click', () => go(i)));
  $('#tpPrev').addEventListener('click', () => go(cur - 1));
  $('#tpNext').addEventListener('click', () => go(cur + 1));
  $('.tp__text').addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  setStep(0);
  // телефон и планшет: шаг = тот, что прокрутили под прилипшую схему
  addEventListener('scroll', () => {
    if (st) return;
    const line = scene.getBoundingClientRect().bottom + 40;
    let n = -1; stepBtns.forEach((b, i) => { if (b.getBoundingClientRect().top < line) n = i; });
    if (n >= 0) setStep(n);
  }, { passive: true });

  // ток по линии после «включено»: от шины через рубильник к лампе
  const path = [[140, 70], [140, 420], [540, 420], [540, 448]];
  const plen = path.reduce((s, p, i) => i ? s + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0, 0);
  const at = (s) => {
    for (let i = 1; i < path.length; i++) {
      const [ax, ay] = path[i - 1], [bx, by] = path[i], l = Math.hypot(bx - ax, by - ay);
      if (s <= l) return [ax + (bx - ax) * s / l, ay + (by - ay) * s / l];
      s -= l;
    }
    return path[path.length - 1];
  };
  let s = 0, lastT = 0, mt = 0;
  const flow = (t) => {
    const dt = Math.min(50, t - (lastT || t)) / 1000; lastT = t;
    if (cur >= 5) {
      if (!reduce) { s = (s + 320 * dt) % plen; const p = at(s); dot.setAttribute('cx', p[0]); dot.setAttribute('cy', p[1]); }
      else { dot.setAttribute('cx', 540); dot.setAttribute('cy', 420); }
      if (t - mt > 450) { mt = t; meterVal = (meterVal + 1) % 100000; meter.textContent = String(meterVal).padStart(5, '0'); }
    }
    requestAnimationFrame(flow);
  };
  requestAnimationFrame(flow);

  /* карта: три адреса по настоящим координатам (OSM Nominatim) */
  const PTS = [
    { k: 'А', n: 'Транспортная, 6', lat: 59.5717998, lon: 150.7970837 },
    { k: 'Б', n: 'Советская, 15', lat: 59.5678341, lon: 150.7990363 },
    { k: 'В', n: 'Пролетарская, 98', lat: 59.5491335, lon: 150.8390469 }
  ];
  const svg = $('#mapSvg');
  if (svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (t, a, txt) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; };
    const W = 600, H = 440, pad = 90, kx = Math.cos(59.56 * Math.PI / 180);
    const lo0 = Math.min(...PTS.map(p => p.lon)), lo1 = Math.max(...PTS.map(p => p.lon));
    const la0 = Math.min(...PTS.map(p => p.lat)), la1 = Math.max(...PTS.map(p => p.lat));
    const sc = Math.min((W - pad * 2) / ((lo1 - lo0) * kx), (H - pad * 2) / (la1 - la0));
    const cx = (W - (lo1 - lo0) * kx * sc) / 2, cy = (H - (la1 - la0) * sc) / 2;
    const P = p => [cx + (p.lon - lo0) * kx * sc, H - cy - (p.lat - la0) * sc];
    // сетка широт/долгот через 0.01°
    for (let la = Math.ceil(la0 * 100 - 1) / 100; la <= la1 + .011; la += .01) {
      const y = H - cy - (la - la0) * sc; if (y < 8 || y > H - 8) continue;
      mk('path', { d: `M0 ${y}H${W}`, class: 'rd' }); mk('text', { x: 8, y: y - 5, class: 'sc' }, la.toFixed(2) + '° с.ш.');
    }
    for (let lo = Math.ceil(lo0 * 100 - 1) / 100; lo <= lo1 + .011; lo += .01) {
      const x = cx + (lo - lo0) * kx * sc; if (x < 8 || x > W - 8) continue;
      mk('path', { d: `M${x} 0V${H}`, class: 'rd' });
    }
    const xy = PTS.map(P);
    mk('path', { d: `M${xy[2]}L${xy[1]}L${xy[0]}`, class: 'lk' });
    const km = sc / 111.32;
    mk('path', { d: `M${W - 30 - km} 30h${km}M${W - 30 - km} 25v10M${W - 30} 25v10`, class: 'lk', style: 'stroke:var(--ink)' });
    mk('text', { x: W - 30 - km / 2, y: 20, class: 'sc', 'text-anchor': 'middle' }, '1 км');
    const dots = xy.map((p, i) => {
      const c = mk('circle', { cx: p[0], cy: p[1], r: 13, class: 'pt' });
      mk('text', { x: p[0], y: p[1] + 4.5, 'text-anchor': 'middle', style: 'pointer-events:none' }, PTS[i].k);
      // подписи в стороны от красной линии Б–В
      const off = [[20, -8, 'start'], [-20, 5, 'end'], [20, 26, 'start']][i];
      mk('text', { x: p[0] + off[0], y: p[1] + off[1], 'text-anchor': off[2] }, PTS[i].n);
      return c;
    });
    const items = $$('.addr li');
    const hi = (i) => { dots.forEach((d, j) => d.classList.toggle('is-on', j === i)); items.forEach((li, j) => li.classList.toggle('is-on', j === i)); };
    items.forEach((li, i) => { li.addEventListener('mouseenter', () => hi(i)); li.addEventListener('focusin', () => hi(i)); });
    hi(0);
    // настоящая карта — только по нажатию (сторонний виджет не грузится без запроса)
    $('#mapBtn').addEventListener('click', () => {
      const pt = PTS.map((p, i) => `${p.lon},${p.lat},pm2rdm${i + 1}`).join('~');
      const f = document.createElement('iframe');
      f.src = `https://yandex.ru/map-widget/v1/?ll=150.818,59.561&z=13&pt=${pt}`;
      f.title = 'Адреса АО «Магаданэлектросеть» на Яндекс Картах';
      f.loading = 'lazy';
      $('#map').appendChild(f);
      $('#mapBtn').remove();
    });
  }

  /* форма — макет, ничего не отправляет */
  const form = $('#form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = $$('[required]', form).find(f => !f.checkValidity());
    $('#formMsg').textContent = bad ? 'Заполните отмеченные поля и согласие на обработку данных.' : 'Это макет: сообщение никуда не отправлено.';
    if (bad) bad.focus();
  });

  /* версия для слабовидящих */
  const vi = $('#vi');
  vi.addEventListener('click', () => { const on = doc.classList.toggle('is-vi'); vi.setAttribute('aria-pressed', on); });

  /* запуск после шрифтов: строки, наблюдатели, закреплённая сцена */
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    $$('.h2.split').forEach(splitLines);
    $$('.h2.split, .reveal:not(.hero .reveal), .ph').forEach(el => reduce ? el.classList.add('is-v') : io.observe(el));
    onScroll();
    const desk = matchMedia('(min-width: 1101px)').matches;
    if (hasGsap && desk && !reduce) {
      st = ScrollTrigger.create({
        trigger: '#tpPin', start: 'top top', end: () => '+=' + innerHeight * 3.2, pin: true, anticipatePin: 1,
        onUpdate: self => setStep(Math.floor(self.progress * N * .999))
      });
      // фото компании: лёгкий параллакс
      gsap.to('.company__photo', { y: -50, ease: 'none', scrollTrigger: { trigger: '.company__photo', start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  });
})();
