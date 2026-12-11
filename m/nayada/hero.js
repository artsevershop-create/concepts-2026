// Наяда — первый экран: шланг бункеровки поверх реального фото, счётчик объёма по танкерам флота
(() => {
  // Флот: nayada.biz, раздел «Флот» (DWT, мт / объём танков, м³)
  const FLEET = [
    ['Приморье', 39551, 43213], ['Остров Сахалин', 18149, 20422], ['Залив Находка', 8490, 8762],
    ['Океан', 4653, 5288], ['Залив Стрелок', 4976, 5623], ['Залив Восток', 4298, 4669], ['Остров Русский', 1799, 1577],
  ];
  const IMG = { w: 1400, h: 770, fx: .5, fy: .62 }; // фокус кадра: танкер у борта
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const fmt = n => Math.round(n).toLocaleString('ru-RU');
  const pano = $('#pano'), img = $('#pano img'), svg = $('.pano-svg');
  const mob = () => innerWidth <= 760;

  // кадрирование cover с фокусом + та же область во viewBox SVG + выноски по координатам фото
  let S = 1;
  function layout() {
    const w = pano.clientWidth, h = pano.clientHeight;
    const s = S = Math.max(w / IMG.w, h / IMG.h, mob() ? .5 : 0); // на телефоне крупнее: виден сам момент бункеровки
    const clamp = (v, lo) => Math.min(0, Math.max(lo, v));
    const fx = mob() ? .54 : IMG.fx, fy = mob() ? .68 : IMG.fy;
    const ox = clamp(w / 2 - fx * IMG.w * s, w - IMG.w * s), oy = clamp(h / 2 - fy * IMG.h * s, h - IMG.h * s);
    Object.assign(img.style, { width: IMG.w * s + 'px', height: IMG.h * s + 'px', left: ox + 'px', top: oy + 'px' }); // без object-fit: фото и SVG в одном масштабе
    svg.setAttribute('viewBox', `${-ox / s} ${-oy / s} ${w / s} ${h / s}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    pano.querySelectorAll('[data-x]').forEach(el => {
      const m = mob() && el.dataset.xm;
      const x = +(m ? el.dataset.xm : el.dataset.x), y = +(m ? el.dataset.ym : el.dataset.y);
      if (el.dataset.sideM) el.dataset.side = mob() ? el.dataset.sideM : el.dataset.sideD;
      el.style.left = (x * s + ox) + 'px'; el.style.top = (y * s + oy) + 'px';
    });
    pano.querySelectorAll('#parcels circle').forEach(c => c.setAttribute('r', 3.2 / s));
    pano.querySelectorAll('.port').forEach(c => c.setAttribute('r', 6 / s));
  }
  document.querySelectorAll('[data-side-m]').forEach(el => el.dataset.sideD = el.dataset.side);
  layout(); addEventListener('resize', layout);

  // счётчик объёма: штамп + плашка на шланге
  const volEl = $('#vol'), dwtEl = $('#dwt'), flowEl = $('#flowv'), flowK = $('.flow-k'), chips = $('#chips');
  let cur = { v: 0 }, tw;
  function pick(i, animate = !reduce) {
    const [name, dwt, vol] = FLEET[i];
    chips.querySelectorAll('.chip').forEach((c, j) => { c.setAttribute('aria-checked', j === i); c.tabIndex = j === i ? 0 : -1; });
    dwtEl.textContent = `DWT ${fmt(dwt)} мт`;
    flowK.textContent = `перекачка · ${name}`;
    const put = () => { volEl.textContent = fmt(cur.v); flowEl.textContent = fmt(cur.v); };
    if (tw) tw.kill();
    if (!animate || !window.gsap) { cur.v = vol; put(); return; }
    cur.v = 0; put();
    tw = gsap.to(cur, { v: vol, duration: 2.4, ease: 'power2.out', onUpdate: put });
  }
  FLEET.forEach(([name], i) => {
    const b = document.createElement('button');
    b.className = 'chip'; b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = name;
    b.addEventListener('click', () => pick(i));
    b.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return; e.preventDefault();
      const n = (i + d + FLEET.length) % FLEET.length; pick(n); chips.children[n].focus();
    });
    chips.appendChild(b);
  });
  const START = 2; // «Залив Находка» — бункеровка в заливе Находка
  pick(START, false);

  // без GSAP или при reduced-motion — статичный кадр, всё видно
  const g = window.gsap;
  if (g && window.MotionPathPlugin && window.DrawSVGPlugin) g.registerPlugin(MotionPathPlugin, DrawSVGPlugin);
  if (g && !reduce) {
    // «топливо» по шлангу: капли бегут от танкера к борту, тихая жизнь
    const pg = $('#parcels'), NS = 'http://www.w3.org/2000/svg';
    for (let k = 0; k < 7; k++) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 3.2 / S); pg.appendChild(c); }
    const runParcels = () => [...pg.children].forEach((c, k) => g.to(c, {
      motionPath: { path: '#hose', align: '#hose', alignOrigin: [.5, .5] }, duration: 2.6, ease: 'none', repeat: -1, delay: k * 2.6 / 7,
    }));
    g.set(pg, { opacity: 0 });

    // один оркестрованный вход ≤ 3,5 с: лист → заголовок по строкам → панорама раскрывается → шланг → перекачка
    const tl = g.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hdr', { yPercent: -100, duration: .8, clearProps: 'transform' }, 0)
      .from('.kicker', { y: 12, opacity: 0, duration: .6 }, .15)
      .from('.h1 .ln>span', { yPercent: 105, duration: 1.0, stagger: .12 }, .2)
      .fromTo('.pano', { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.2, ease: 'power3.inOut' }, .5)
      .from('.pano img', { scale: 1.12, duration: 1.8, ease: 'power2.out' }, .5)
      .from('.base > *', { y: 22, opacity: 0, duration: .8, stagger: .1 }, 1.0)
      .from('.tag', { opacity: 0, x: (i) => i ? -10 : 10, duration: .6, stagger: .15 }, 1.6)
      .from('#hose, #hose-shadow', { drawSVG: '0%', duration: .9, ease: 'power2.inOut' }, 1.8)
      .from('.port', { scale: 0, transformOrigin: '50% 50%', duration: .4, stagger: .5, ease: 'back.out(2)' }, 1.8)
      .from('#hose-flow', { opacity: 0, duration: .4 }, 2.6)
      .from('.flow', { opacity: 0, y: 10, duration: .5, ease: 'power2.out' }, 2.5)
      .to(pg, { opacity: 1, duration: .4 }, 2.6)
      .add(() => { runParcels(); pick(START); }, 2.6);
  }

  // шапка прячется при прокрутке вниз, появляется вверх
  const hdr = $('#hdr'); let ly = scrollY;
  addEventListener('scroll', () => { const y = scrollY; hdr.classList.toggle('hide', y > ly && y > 120); ly = y; }, { passive: true });

  if (!fine) return;
  // курсор-фланец + магнитные кнопки
  const cur$ = $('.cur'); let mx = -99, my = -99, cx = -99, cy = -99;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    const t = e.target;
    cur$.classList.toggle('on', !!t.closest('a,button'));
    cur$.classList.toggle('dark', !!t.closest('.pano'));
  }, { passive: true });
  (function loop() { cx += (mx - cx) * .25; cy += (my - cy) * .25; cur$.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
  if (reduce) return;
  document.querySelectorAll('.mag').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 500); });
  });
})();
