// Наяда — разделы: флот (паспорт и расчёт выгрузки), автоцистерны, раскрытия по прокрутке, карта, шапка, форма
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = n => Math.round(n).toLocaleString('ru-RU');

  // Флот — nayada.biz, раздел «Флот» (паспорта судов). rate — макс. скорость выгрузки, м³/ч; null — на сайте не указана однозначно
  const FLEET = [
    { n: 'Приморье', img: 't-primorye', y: 2001, at: 'Корея', dwt: 39551, vol: 43213, rate: 3000, cls: 'KM* IB AUT1' },
    { n: 'Остров Сахалин', img: 't-sakhalin', y: 1993, at: 'Германия', dwt: 18149, vol: 20422, rate: 1200, cls: 'KM* IA AUT1' },
    { n: 'Залив Находка', img: 't-nakhodka', y: 1990, at: 'Норвегия', dwt: 8490, vol: 8762, rate: 2000, cls: 'KM* L2 AUT' },
    { n: 'Залив Стрелок', img: 't-strelok', y: 1997, at: 'Республика Корея', dwt: 4976, vol: 5623, rate: 1000, cls: 'KM*[1] танкер-химовоз' },
    { n: 'Океан', img: 't-okean', y: 1996, at: 'Корея', dwt: 4653, vol: 5288, rate: null, cls: 'KM* AUT2, Ice3' },
    { n: 'Залив Восток', img: 't-vostok', y: 2002, at: 'Турция', dwt: 4298, vol: 4669, rate: 800, cls: 'KM* ICE3 AUT1' },
    { n: 'Остров Русский', img: 't-russky', y: 1994, at: 'Япония', dwt: 1799, vol: 1577, rate: null, cls: 'KM*[1] LI SI, химовоз' },
  ];
  const maxD = FLEET[0].dwt;
  const bars = $('#bars'), passImg = $('#pass-img'), calcV = $('#calc-v'), calcO = $('#calc-o'), calcN = $('#calc-n');
  let sel = 2;
  FLEET.forEach((t, i) => {
    const b = document.createElement('button');
    b.className = 'bar'; b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'bar-' + i;
    b.innerHTML = `<span class="bar-n">${t.n}</span><span class="bar-t"><i style="--w:${(t.dwt / maxD * 100).toFixed(1)}%"></i></span><span class="bar-v num">${fmt(t.dwt)} мт</span>`;
    b.addEventListener('click', () => show(i));
    b.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
      e.preventDefault(); const n = (i + d + FLEET.length) % FLEET.length; show(n); bars.children[n].focus();
    });
    bars.appendChild(b);
  });
  function calc() {
    const t = FLEET[sel], v = +calcV.value;
    if (!t.rate) { calcO.textContent = '—'; calcN.textContent = 'Для этого танкера скорость выгрузки на сайте не указана — уточните у коммерческого отдела.'; calcV.disabled = true; return; }
    calcV.disabled = false;
    if (!(v > 0)) { calcO.textContent = '—'; return; }
    const h = v / t.rate;
    calcO.textContent = h < 1 ? `≈ ${Math.max(1, Math.round(h * 60))} мин` : `≈ ${h.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} ч`;
    calcN.textContent = `При ${fmt(t.rate)} м³/ч — паспортной максимальной скорости выгрузки. Без швартовки и подготовки.`;
  }
  function show(i) {
    sel = i; const t = FLEET[i];
    bars.querySelectorAll('.bar').forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
    $('#pass').setAttribute('aria-labelledby', 'pass-n');
    $('#pass-n').textContent = t.n;
    passImg.src = `img/${t.img}.webp`; passImg.alt = `Танкер «${t.n}»`;
    $('#pass-spec').innerHTML = [
      ['Постройка', `${t.y}, ${t.at}`], ['Дедвейт', `${fmt(t.dwt)} мт`], ['Объём танков', `${fmt(t.vol)} м³`],
      ['Выгрузка, макс.', t.rate ? `${fmt(t.rate)} м³/ч` : '—'], ['Класс РС', t.cls], ['Корпус', 'двойной'],
    ].map(([k, v]) => `<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join('');
    if (window.gsap && !reduce) gsap.fromTo(passImg, { clipPath: 'inset(0 100% 0 0)', scale: 1.08 }, { clipPath: 'inset(0 0% 0 0)', scale: 1, duration: .9, ease: 'power3.out' });
    calc();
  }
  calcV.addEventListener('input', calc);
  show(sel);

  // Автоцистерны — отсеки, литры (на nayada.biz подписано «м³», по сумме отсеков это литры)
  const TRUCKS = [
    ['Hyundai Gold', [6000, 5000, 6000, 5000]], ['КАМАЗ-НефАЗ', [6039, 5320, 4853]],
    ['КАМАЗ-НефАЗ 6×6', [6731, 4553]], ['КАМАЗ-НефАЗ 6×6', [6750, 4529]],
  ];
  const maxT = 22000;
  $('#tanks').innerHTML = TRUCKS.map(([n, s]) => {
    const sum = s.reduce((a, b) => a + b, 0);
    return `<li><b>${n}</b><span class="tv num">${fmt(sum)} л</span><span class="seg" style="width:${(sum / maxT * 100).toFixed(1)}%">${s.map(v => `<i style="--v:${v}" title="${fmt(v)} л">${fmt(v)}</i>`).join('')}</span></li>`;
  }).join('');

  // мобильное меню
  const burger = $('.burger'), mnav = $('#mnav');
  burger.addEventListener('click', () => { const o = mnav.hidden; mnav.hidden = !o; burger.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; });
  mnav.addEventListener('click', e => { if (e.target.closest('a')) { mnav.hidden = true; burger.setAttribute('aria-expanded', false); document.body.style.overflow = ''; } });

  // форма: письмо на nayada@nayada.biz
  const form = $('#form'), msg = $('#form-msg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { msg.textContent = 'Заполните судно, контакт и согласие.'; form.reportValidity(); return; }
    const f = new FormData(form);
    const body = `Судно: ${f.get('ship')}\nПорт/рейд: ${f.get('port')}\nПродукт: ${f.get('fuel')}\nОбъём, мт: ${f.get('vol') || '—'}\nДата: ${f.get('date') || '—'}\nКонтакт: ${f.get('contact')}`;
    location.href = `mailto:nayada@nayada.biz?subject=${encodeURIComponent('Заявка на бункеровку: ' + f.get('ship'))}&body=${encodeURIComponent(body)}`;
    msg.textContent = 'Открываем почту с готовым письмом.';
  });

  // шапка: тёмная тема над ночными разделами; прогресс чтения
  const hdr = $('#hdr'), nights = $$('.night, .foot');
  const prog = document.createElement('div'); prog.className = 'prog'; prog.setAttribute('aria-hidden', 'true'); document.body.appendChild(prog);
  const onScroll = () => {
    const y = 40; hdr.classList.toggle('dark', nights.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; }));
    const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // заголовки по строкам и анимации — после загрузки шрифтов, иначе строки считаются по запасному шрифту
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
  // заголовки разделов — по строкам
  const splitAll = () => $$('.split').forEach(h => {
    const html = h.dataset.src || (h.dataset.src = h.innerHTML); h.innerHTML = html; const words = html.split(/ (?![^<]*>)/);
    h.innerHTML = words.map(w => `<span class="wd">${w}</span>`).join(' ');
    const lines = []; let top = null;
    $$('.wd', h).forEach(s => { if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; } lines.at(-1).push(s.innerHTML); });
    h.innerHTML = lines.map(l => `<span class="w-ln"><span>${l.join(' ')}</span></span>`).join('');
  });
  splitAll();
  let sw = innerWidth; addEventListener('resize', () => { if (innerWidth !== sw) { sw = innerWidth; splitAll(); } }); // строки заново при смене ширины

  const g = window.gsap;
  if (!g || !window.ScrollTrigger || reduce) return;
  g.registerPlugin(ScrollTrigger);

  // бегущая строка: скорость от прокрутки
  const strip = $('#strip'); strip.innerHTML += strip.innerHTML;
  let x = 0, v = 0, last = scrollY;
  g.ticker.add(() => {
    const d = scrollY - last; last = scrollY; v += (Math.abs(d) * .25 - v) * .1;
    x -= .6 + v; const w = strip.scrollWidth / 2; if (-x > w) x += w; strip.style.transform = `translate3d(${x}px,0,0)`;
  });

  $$('.split').forEach(h => g.from($$('.w-ln>span', h), { yPercent: 108, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 86%' } }));
  $$('.reveal-ph, .eco-ph, .q-ph, .ptb img').forEach(el => {
    g.fromTo(el, { clipPath: 'inset(12% 12% 12% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
    const im = el.tagName === 'IMG' ? el : el.querySelector('img');
    if (im) g.from(im, { scale: 1.15, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  $$('.adv, .certs, .jobs, .news ul, .cont, .serv').forEach(el => g.from(el.children, { y: 22, opacity: 0, duration: .7, stagger: .07, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));

  // карта: берег прорисовывается по прокрутке, затем маршруты к портам
  if (window.DrawSVGPlugin) {
    g.registerPlugin(DrawSVGPlugin);
    g.from('.map .coast', { drawSVG: 0, ease: 'none', scrollTrigger: { trigger: '#map', start: 'top 85%', end: 'center 55%', scrub: .6 } });
    g.from('.map .land', { opacity: 0, ease: 'none', scrollTrigger: { trigger: '#map', start: 'top 70%', end: 'center 55%', scrub: .6 } });
    const mt = g.timeline({ scrollTrigger: { trigger: '#map', start: 'center 70%' } });
    mt.from('.map .pt', { scale: 0, transformOrigin: '50% 50%', duration: .5, stagger: .12, ease: 'back.out(2)' })
      .from('.map .route', { drawSVG: 0, duration: 1, stagger: .15, ease: 'power2.inOut' }, '-=.2');
  }
  // флот: полосы дедвейта растут
  g.from('.bar-t i', { scaleX: 0, duration: 1.1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '#bars', start: 'top 80%' } });
  g.from('.tanks .seg i', { scaleX: 0, duration: .8, stagger: .05, ease: 'power3.out', scrollTrigger: { trigger: '#tanks', start: 'top 85%' } });
  // линия времени рисуется по прокрутке
  const line = $('#line');
  g.fromTo(line, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: line, start: 'top 85%', end: 'bottom 60%', scrub: .5 } });
  g.from('#line li', { y: 20, opacity: 0, duration: .7, stagger: .12, scrollTrigger: { trigger: line, start: 'top 80%' } });
  });
})();
