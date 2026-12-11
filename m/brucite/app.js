(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };

  /* ---- продукты: арка-фото за курсором, «Запросить» выбирает марку в форме ---- */
  const hov = $('.hover-img'), himg = $('img', hov);
  if (fine && !reduce) {
    let x = 0, y = 0, tx = 0, ty = 0, on = false, id = 0;
    const loop = () => { x += (tx - x) * .16; y += (ty - y) * .16; hov.style.transform = `translate3d(${x - 125}px,${y - 150}px,0) rotate(${(tx - x) * .04}deg)`; id = on || Math.abs(tx - x) > .5 ? requestAnimationFrame(loop) : 0; };
    $$('.prow').forEach(r => {
      r.addEventListener('pointerenter', e => { himg.src = r.dataset.pimg; if (!on) { x = tx = e.clientX; y = ty = e.clientY; } on = true; hov.classList.add('on'); if (!id) loop(); });
      r.addEventListener('pointermove', e => { tx = e.clientX + 170; ty = e.clientY; });
      r.addEventListener('pointerleave', () => { on = false; hov.classList.remove('on'); });
    });
  }
  const pick = $('[data-pick]');
  $$('[data-product]').forEach(a => a.addEventListener('click', () => { pick.value = a.dataset.product; }));

  /* ---- бегущая строка: скорость от прокрутки ---- */
  const tk = $('[data-ticker]');
  if (tk && !reduce) {
    tk.innerHTML += tk.innerHTML; // вторая копия для бесшовного цикла
    $$('span,i', tk).slice(tk.children.length / 2).forEach(n => n.setAttribute('aria-hidden', 'true'));
    let off = 0, v = 0, lastY = scrollY, half = 0, run = false;
    const tick = () => {
      half = tk.scrollWidth / 2;
      const dy = scrollY - lastY; lastY = scrollY;
      v += (Math.min(40, Math.abs(dy)) * .12 - v) * .1;
      off = (off + .6 + v) % half;
      tk.style.transform = `translate3d(${-off}px,0,0)`;
      if (run) requestAnimationFrame(tick);
    };
    new IntersectionObserver(es => { const was = run; run = es[0].isIntersecting && !(window.KIT && KIT.still); if (run && !was) requestAnimationFrame(tick); }).observe(tk);
  }

  /* ---- применение по шагам: закреплённая сцена ---- */
  const uses = $('.uses'), chaps = $$('.uchap'), steps = $$('.usteps li'), bar = $('.ubar i');
  const pinned = () => getComputedStyle($('.uses-pin')).position === 'sticky';
  let cur = 0;
  const setChap = i => {
    if (i === cur) return; cur = i;
    chaps.forEach((c, k) => c.classList.toggle('is-on', k === i));
    steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
  };
  const onUses = () => {
    if (!pinned()) return;
    const r = uses.getBoundingClientRect(), total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    bar.style.setProperty('--p', p.toFixed(4));
    setChap(Math.min(chaps.length - 1, Math.floor(p * chaps.length * .999)));
  };
  addEventListener('scroll', () => requestAnimationFrame(onUses), { passive: true });
  onUses();
  $$('[data-go]').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.go, total = uses.offsetHeight - innerHeight;
    const y = uses.getBoundingClientRect().top + scrollY + total * (i + .5) / chaps.length;
    window.KIT && KIT.lenis ? KIT.lenis.scrollTo(y) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---- карты ---- */
  const G = window.GEO;
  if (!G) return;
  // ЕАО
  const se = $('.eao-svg'), ge = G.eao;
  el('path', { d: ge.nb, class: 'g-nb' }, se);
  el('path', { d: ge.eao, class: 'g-eao' }, se);
  el('path', { d: ge.riv, class: 'g-riv' }, se);
  const lbl = (x, y, t) => { const e = el('text', { x, y, class: 'g-lbl' }, se); e.textContent = t; };
  lbl(560, 520, 'Китай'); lbl(700, 110, 'Хабаровский край'); lbl(60, 70, 'Амурская обл.');
  const pin = (p, name, sub, dx = 18) => {
    const g = el('g', { class: 'g-pin' }, se);
    el('circle', { cx: p[0], cy: p[1], r: 11, class: 'halo' }, g);
    el('circle', { cx: p[0], cy: p[1], r: 9 }, g);
    const t = el('text', { x: p[0] + dx, y: p[1] - 4 }, g); t.textContent = name;
    const s = el('text', { x: p[0] + dx, y: p[1] + 18, class: 'sm' }, g); s.textContent = sub;
  };
  pin(ge.pts.kuldur, 'Кульдурское', 'Облученский район');
  pin(ge.pts.savka, 'Савкинское', 'Октябрьский район (условно)');
  const c = el('g', { class: 'g-city' }, se); el('circle', { cx: ge.pts.birobidzhan[0], cy: ge.pts.birobidzhan[1], r: 6 }, c);
  const ct = el('text', { x: ge.pts.birobidzhan[0] + 14, y: ge.pts.birobidzhan[1] + 7 }, c); ct.textContent = 'Биробиджан';

  // путь брусита
  const sr = $('.rmap-svg'), gr = G.route, P = gr.pts;
  el('path', { d: gr.land, class: 'r-land' }, sr);
  el('path', { d: gr.rus, class: 'r-rus' }, sr);
  el('path', { d: gr.eao, class: 'r-eao' }, sr);
  const arc = (a, b, k, cls) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * k; return el('path', { d: `M${a}Q${mx},${my} ${b}`, class: 'r-line ' + cls }, sr); };
  const lines = [arc(P.kuldur, P.vyazma, .16, 'main'), arc(P.vyazma, P.moscow, .3, ''), arc(P.kuldur, P.dalian, .2, '')];
  const dots = {};
  const dot = (k, name, sub, dx, dy, anchor = 'start') => {
    dots[k] = el('circle', { cx: P[k][0], cy: P[k][1], r: 6, class: 'r-dot' }, sr);
    const t = el('text', { x: P[k][0] + dx, y: P[k][1] + dy, class: 'r-txt', 'text-anchor': anchor }, sr); t.textContent = name;
    if (sub) { const s = el('text', { x: P[k][0] + dx, y: P[k][1] + dy + 19, class: 'r-txt sm', 'text-anchor': anchor }, sr); s.textContent = sub; }
  };
  dot('kuldur', 'ЕАО', 'месторождения', -18, -40, 'end');
  dot('vyazma', 'Вязьма', 'заводы помола', -4, 42);
  dot('moscow', 'Москва', 'главный офис', 12, -40);
  dot('dalian', 'Далянь', 'представительство в КНР', 0, 42, 'middle');
  // линии рисуются при появлении карты
  lines.forEach(l => { const L = l.getTotalLength(); l.style.strokeDasharray = l.classList.contains('main') ? `${L}` : `1 7`; if (!reduce) { l.style.strokeDashoffset = L; l.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.65,0,.35,1)'; } });
  if (!reduce) new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { lines.forEach((l, i) => setTimeout(() => l.style.strokeDashoffset = 0, i * 500)); o.disconnect(); } }, { threshold: .15 }).observe(sr);
  // подсветка точки по шагу
  $$('.rsteps li').forEach(li => {
    const on = v => { li.classList.toggle('on', v); const d = dots[li.dataset.pt]; if (d) { d.classList.toggle('on', v); d.setAttribute('r', v ? 10 : 6); } };
    li.addEventListener('pointerenter', () => on(true)); li.addEventListener('pointerleave', () => on(false));
  });
})();
