/* АКС · первый экран: тепловая карта сети (схема условная) */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent && parent.appendChild(n); return n; };

  /* ---- геометрия: Амур снизу, Зея справа, прямоугольная сетка кварталов ---- */
  const amurTop = x => 792 - 0.03 * x + 14 * Math.sin(x / 210);      // верхний берег Амура
  const zeyaLeft = y => 1262 - 0.055 * y + 10 * Math.sin(y / 160);    // левый берег Зеи
  const svg = $('#map');
  const gR = $('#rivers'), gS = $('#streets'), gC = $('#pipesCold'), gH = $('#pipesHot'), gK = $('#pipesCursor'), gN = $('#nodes');

  let d = 'M0 900 L0 ' + amurTop(0);
  for (let x = 0; x <= 1440; x += 40) d += ' L' + x + ' ' + amurTop(x).toFixed(1);
  d += ' L1440 900 Z';
  el('path', { d, class: 'river' }, gR);
  let z = 'M' + zeyaLeft(0) + ' 0';
  for (let y = 0; y <= 800; y += 40) z += ' L' + zeyaLeft(y).toFixed(1) + ' ' + y;
  for (let y = 800; y >= 0; y -= 40) z += ' L' + (zeyaLeft(y) + 78 + y * .02).toFixed(1) + ' ' + y;
  el('path', { d: z + ' Z', class: 'river' }, gR);
  el('text', { x: 520, y: 868, class: 'river-t' }, gR).textContent = 'АМУР';
  const zt = el('text', { x: 1290, y: 300, class: 'river-t', transform: 'rotate(90 1290 300)' }, gR); zt.textContent = 'ЗЕЯ';

  const COLS = 13, ROWS = 9, X0 = 60, DX = 96, Y0 = 78, DY = 84;
  const nodes = [];
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
    const x = X0 + i * DX, y = Y0 + j * DY;
    const ok = y < amurTop(x) - 26 && x < zeyaLeft(y) - 26;
    nodes.push(ok ? { i, j, x, y, id: j * COLS + i } : null);
  }
  const at = (i, j) => (i >= 0 && j >= 0 && i < COLS && j < ROWS) ? nodes[j * COLS + i] : null;
  const live = nodes.filter(Boolean);
  // улицы
  live.forEach(n => [[1, 0], [0, 1]].forEach(([a, b]) => { const m = at(n.i + a, n.j + b); if (m) el('line', { x1: n.x, y1: n.y, x2: m.x, y2: m.y, class: 'street' }, gS); }));

  /* ---- источники: ТЭЦ и котельные; дерево сети — поиск в ширину от источников ---- */
  const TEC = at(3, 1);
  const boilers = [at(10, 2), at(7, 7), at(1, 6), at(11, 6)].filter(Boolean);
  const seeds = [{ n: TEC, d: 0, main: true }, ...boilers.map(n => ({ n, d: 3 }))];
  let rnd = 7; const rand = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const depth = new Map(), edges = [];
  let queue = seeds.map(s => { depth.set(s.n.id, s.d); return { n: s.n, d: s.d, tec: !!s.main }; });
  while (queue.length) {
    queue.sort((a, b) => a.d - b.d);
    const cur = queue.shift();
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort(() => rand() - .5);
    for (const [a, b] of dirs) {
      const m = at(cur.n.i + a, cur.n.j + b);
      if (!m || depth.has(m.id)) continue;
      const nd = cur.d + 1 + (rand() < .18 ? 1 : 0);
      depth.set(m.id, nd);
      const main = cur.tec && (m.j === 1 || m.i === 3 || m.j === 4) && nd < 9;
      edges.push({ a: cur.n, b: m, s: cur.d, e: nd, main });
      queue.push({ n: m, d: nd, tec: cur.tec && main });
    }
  }
  const maxD = Math.max(...edges.map(e => e.e));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = t => `rgb(${Math.round(lerp(229, 242, t))},${Math.round(lerp(65, 154, t))},${Math.round(lerp(47, 58, t))})`;
  edges.forEach(e => {
    const p = { x1: e.a.x, y1: e.a.y, x2: e.b.x, y2: e.b.y };
    el('line', { ...p, class: 'pc' + (e.main ? ' main' : '') }, gC);
    const len = Math.hypot(e.b.x - e.a.x, e.b.y - e.a.y);
    e.len = len;
    e.hot = el('line', { ...p, class: 'ph' + (e.main ? ' main' : ''), stroke: mix(e.s / maxD), 'stroke-dasharray': len, 'stroke-dashoffset': len }, gH);
    el('line', { ...p, class: 'pcur' }, gK);
  });

  // узлы
  const halo = el('circle', { cx: TEC.x, cy: TEC.y, r: 30, class: 'halo' }, gN);
  el('circle', { cx: TEC.x, cy: TEC.y, r: 11, class: 'src' }, gN);
  el('circle', { cx: TEC.x, cy: TEC.y, r: 4.5, class: 'src-k' }, gN);
  el('text', { x: TEC.x + 20, y: TEC.y - 16, class: 'src-tec' }, gN).textContent = 'Благовещенская ТЭЦ';
  boilers.forEach(n => {
    el('rect', { x: n.x - 7, y: n.y - 7, width: 14, height: 14, rx: 3, class: 'src' }, gN);
  });
  const lastB = boilers[0];
  el('text', { x: lastB.x + 14, y: lastB.y - 12, class: 'src-t' }, gN).textContent = 'котельная';

  /* ---- нагрев: p = 0 холодно … 1 вся сеть тёплая ---- */
  const legend = $('#legendFill'), em = $('.hero__title em');
  let pLoad = 0, pScroll = 0, pShown = -1;
  const render = () => {
    const p = Math.max(pLoad, pScroll);
    if (Math.abs(p - pShown) < .001) return;
    pShown = p;
    const front = p * (maxD + 1.2);
    for (const e of edges) {
      const t = Math.min(1, Math.max(0, (front - e.s) / (e.e - e.s)));
      e.hot.setAttribute('stroke-dashoffset', (e.len * (1 - t)).toFixed(1));
    }
    legend.style.width = (p * 100).toFixed(1) + '%';
    em.style.setProperty('--heatpos', (p * 100).toFixed(1) + '%');
  };

  /* ---- вход ≤ 3,5 с ---- */
  const counters = $$('[data-count]');
  if (reduce || !window.gsap) {
    pLoad = 1; render();
  } else {
    gsap.registerPlugin(ScrollTrigger);
    gsap.set('.hero__title .ln>span', { yPercent: 110 });
    gsap.set(['.hero__kicker', '.hero__lead', '.acts li', '.trust', '.trust__src', '.legend', '.cue'], { autoAlpha: 0, y: 18 });
    gsap.set('.pin', { autoAlpha: 0, y: 24 });
    gsap.set('.pin img', { clipPath: 'inset(100% 0 0 0 round 11px)', scale: 1.15 });
    gsap.set(['#rivers', '#streets', '#pipesCold', '#nodes'], { autoAlpha: 0 });
    gsap.set('.hdr', { yPercent: -100 });
    const st = { p: 0 };
    const tl = gsap.timeline({ defaults: { ease: 'expo.out', duration: .9 } });
    tl.to(['#rivers', '#streets'], { autoAlpha: 1, duration: .6, ease: 'power1.out' }, 0)
      .to('#pipesCold', { autoAlpha: 1, duration: .6, ease: 'power1.out' }, .15)
      .to('.hdr', { yPercent: 0, duration: .8, clearProps: 'transform' }, .1)
      .to('.hero__kicker', { autoAlpha: 1, y: 0 }, .2)
      .to('.hero__title .ln>span', { yPercent: 0, stagger: .12, duration: 1 }, .3)
      .to('.hero__lead', { autoAlpha: 1, y: 0 }, .75)
      .to('.acts li', { autoAlpha: 1, y: 0, stagger: .08 }, .95)
      .to('#nodes', { autoAlpha: 1, duration: .5, ease: 'power1.out' }, .5)
      .to(st, { p: .42, duration: 2.7, ease: 'power2.inOut', onUpdate: () => { pLoad = st.p; render(); } }, .6)
      .to(['.trust', '.trust__src'], { autoAlpha: 1, y: 0, stagger: .1 }, 1.35)
      .to('.pin', { autoAlpha: 1, y: 0, stagger: .15 }, 1.55)
      .to('.pin img', { clipPath: 'inset(0% 0 0 0 round 11px)', scale: 1, duration: 1.2, stagger: .15 }, 1.55)
      .to(['.legend', '.cue'], { autoAlpha: 1, y: 0 }, 1.9);
    counters.forEach((c, k) => { const o = { v: 0 }; tl.to(o, { v: +c.dataset.count, duration: 1.6, ease: 'power3.out', onUpdate: () => c.textContent = Math.round(o.v) }, 1.35 + k * .1); });
    // тихая жизнь: ТЭЦ «дышит»
    gsap.to(halo, { attr: { r: 44 }, opacity: 0, duration: 2.8, repeat: -1, ease: 'sine.out', delay: 3.4 });
    // прокрутка догревает сеть до конца
    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: .6,
      onUpdate: s => { pScroll = .42 + s.progress * .58; if (s.progress > 0) render(); } });
    gsap.to('.pin--a', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true } });
    gsap.to('.pin--b', { yPercent: -25, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true } });
  }

  /* ---- шапка прячется вниз / появляется вверх ---- */
  const hdr = $('#hdr'); let lastY = scrollY;
  addEventListener('scroll', () => { const y = scrollY; hdr.classList.toggle('is-hidden', y > lastY && y > 120); lastY = y; }, { passive: true });

  /* ---- курсор, магнит, тёплое пятно на карте (только мышь) ---- */
  if (matchMedia('(pointer:fine)').matches && !reduce) {
    document.body.classList.add('has-cursor');
    const cur = $('.cursor'), spot = $('#cursorSpot');
    let mx = -100, my = -100, cx = mx, cy = my;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      const pt = svg.createSVGPoint(); pt.x = mx; pt.y = my;
      const m = svg.getScreenCTM(); if (m) { const q = pt.matrixTransform(m.inverse()); spot.setAttribute('cx', q.x); spot.setAttribute('cy', q.y); }
      const t = e.target.closest && e.target.closest('a,button');
      cur.classList.toggle('is-warm', !!t);
      cur.classList.toggle('is-big', !!(t && t.classList.contains('act')));
    }, { passive: true });
    (function loop() { cx += (mx - cx) * .22; cy += (my - cy) * .22; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();

    $$('.act, .btn').forEach(a => {
      a.addEventListener('pointermove', e => {
        const r = a.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
        a.style.transform = `translate(${dx * .08}px,${dy * .14}px)`;
        a.style.setProperty('--mx', (e.clientX - r.left) + 'px'); a.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      a.addEventListener('pointerleave', () => { a.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)'; a.style.transform = ''; setTimeout(() => a.style.transition = '', 600); });
    });
  }
})();
