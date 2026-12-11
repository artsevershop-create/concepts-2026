/* АКС · разделы ниже первого экрана: путь тепла, раскрытия, бегущая строка, шапка, меню */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow = matchMedia('(max-width: 900px)');
  const hdr = $('#hdr');

  /* шапка меняет тему над тёмными разделами, прогресс чтения, панель действий на телефоне */
  const bar = $('#progress'), mbar = $('.mbar'), hero = $('#hero');
  const onScroll = () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    const el = document.elementFromPoint(20, hdr.offsetHeight + 4);
    hdr.classList.toggle('is-dark', !!(el && el.closest('[data-theme=dark]')));
    mbar.classList.toggle('is-on', y > hero.offsetHeight * .45);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* меню */
  const burger = $('.hdr__burger'), menu = $('#menu');
  burger.addEventListener('click', () => {
    const open = menu.hidden; menu.hidden = !open; burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) { menu.hidden = true; burger.setAttribute('aria-expanded', false); document.body.style.overflow = ''; } });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) burger.click(); });

  /* путь тепла */
  const path = $('#path'), track = $('#pathTrack'), hot = $('#pathHot'), stops = $$('.stop'), list = $('.stops');
  const pathUpdate = () => {
    const r = path.getBoundingClientRect();
    if (narrow.matches) {
      track.style.transform = '';
      const lr = list.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .6 - lr.top) / lr.height));
      list.style.setProperty('--fill', (p * 100).toFixed(1) + '%');
      stops.forEach(s => s.classList.toggle('is-on', s.getBoundingClientRect().top < innerHeight * .62));
      return;
    }
    const total = path.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const shift = Math.max(0, track.scrollWidth - innerWidth);
    track.style.transform = `translate3d(${(-shift * p).toFixed(1)}px,0,0)`;
    hot.style.strokeDashoffset = (1 - Math.min(1, p * 1.08)).toFixed(4);
    stops.forEach((s, i) => s.classList.toggle('is-on', p >= i / (stops.length - 1) - .06));
  };
  if (reduce) { stops.forEach(s => s.classList.add('is-on')); hot.style.strokeDashoffset = 0; list.style.setProperty('--fill', '100%'); }
  else { addEventListener('scroll', pathUpdate, { passive: true }); addEventListener('resize', pathUpdate); pathUpdate(); }

  if (reduce || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  /* заголовки по строкам */
  document.fonts.ready.then(() => $$('[data-split]').forEach(h => {
    const words = h.textContent.trim().split(/ +/);
    h.textContent = '';
    const spans = words.map((w, i) => { const s = document.createElement('span'); s.textContent = w + (i < words.length - 1 ? ' ' : ''); h.appendChild(s); return s; });
    const lines = []; let top = null;
    spans.forEach(s => { if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; } lines[lines.length - 1].push(s.textContent); });
    h.innerHTML = lines.map(l => `<span class="ln"><span>${l.join('')}</span></span>`).join('');
    gsap.from(h.querySelectorAll('.ln>span'), { yPercent: 110, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  }));

  /* фото раскрываются шторкой */
  $$('.reveal-ph').forEach(f => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 85%' } });
    tl.from(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'expo.out' })
      .from(f.querySelector('img'), { scale: narrow.matches ? 1 : 1.25, duration: 1.6, ease: 'expo.out' }, 0);
  });

  /* карточки и пункты всплывают группами */
  ScrollTrigger.batch('.dcard, .pill, .pcard:not(.pcard--wide), .steps li, .tl li, .news__list li, .acc details, .scard__tx, .foot__grid > *', {
    start: 'top 88%', once: true,
    onEnter: els => gsap.from(els, { autoAlpha: 0, y: 36, duration: .9, stagger: .08, ease: 'expo.out', overwrite: true })
  });

  /* доли инвестиций растут слева направо, мощность «Прометея» — шкалой */
  gsap.from('.split__seg', { scaleX: 0, duration: 1.3, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.split', start: 'top 85%' } });
  gsap.from('.gauge__row s', { scaleX: 0, duration: 1.6, stagger: .25, ease: 'power3.out', scrollTrigger: { trigger: '.gauge', start: 'top 88%' } });

  /* цифры пути тепла считаются при появлении */
  $$('.stop [data-count]').forEach(b => {
    const o = { v: 0 }, end = +b.dataset.count;
    ScrollTrigger.create({ trigger: b.closest('.stop'), start: narrow.matches ? 'top 80%' : 'top bottom', once: true,
      onEnter: () => gsap.to(o, { v: end, duration: 1.6, ease: 'power3.out', onUpdate: () => b.textContent = Math.round(o.v) }) });
  });

  /* бегущая строка: скорость и направление от прокрутки */
  const mq = $('.marquee__track'); let x = 0, vel = 0, last = scrollY;
  gsap.ticker.add(() => {
    const y = scrollY; vel += ((y - last) * .5 - vel) * .1; last = y;
    x -= .4 + Math.abs(vel) * .6;
    const w = mq.scrollWidth / 2; if (-x > w) x += w;
    mq.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
  });
})();
