// ОГК Групп — разделы ниже первого экрана
import { VIEW, LAND, PROJECTS, OFFICES } from './geo.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const gsap = window.gsap, ST = window.ScrollTrigger;
if (gsap && ST) gsap.registerPlugin(ST);
const nf = new Intl.NumberFormat('ru-RU');

/* ---------- заголовки по строкам ---------- */
function splitLines(el) {
  const words = el.innerHTML.split(/ (?![^<]*>)/);
  el.innerHTML = words.map((w) => `<span class="wd">${w}</span>`).join(' ');
  const lines = [];
  let top = null;
  $$('.wd', el).forEach((s) => {
    if (s.offsetTop !== top) { lines.push([]); top = s.offsetTop; }
    lines[lines.length - 1].push(s.innerHTML);
  });
  el.innerHTML = lines.map((l) => `<span class="ln-m"><span>${l.join(' ')}</span></span>`).join('');
}
function initHeadings() {
  $$('[data-lines]').forEach((h) => {
    splitLines(h);
    if (RM || !gsap) return;
    gsap.from($$('.ln-m>span', h), { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
}

/* ---------- скважина: бур идёт вниз вместе с прокруткой ---------- */
function initWell() {
  const list = $('.well__list'), fill = $('#holeFill'), bit = $('#bit'), hole = $('.rail__hole');
  const num = $('#railNum'), name = $('#railName'), stops = $$('.stop');
  const update = () => {
    const r = list.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .55 - r.top) / r.height));
    fill.style.transform = `scaleY(${p})`;
    bit.style.transform = `translateY(${p * hole.clientHeight - 4}px)`;
    let i = 0;
    stops.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * .55) i = k; });
    if (num.dataset.i !== String(i)) {
      num.dataset.i = i; num.textContent = String(i + 1).padStart(2, '0'); name.textContent = stops[i].dataset.name;
      stops.forEach((s, k) => s.classList.toggle('is-cur', k === i));
    }
  };
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
  if (RM || !gsap) return;
  stops.forEach((s) => {
    const ph = $('.stop__ph', s), img = $('img', ph);
    gsap.fromTo(ph, { clipPath: 'inset(18% 0 18% 0)' }, { clipPath: 'inset(0% 0 0% 0)', ease: 'none', scrollTrigger: { trigger: s, start: 'top 90%', end: 'center 55%', scrub: .6 } });
    if (innerWidth > 760) gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: .6 } });
    gsap.from($$('.stop__txt > *', s), { y: 26, autoAlpha: 0, duration: .9, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: s, start: 'top 72%' } });
  });
}

/* ---------- динамика по годам ---------- */
const SETS = {
  core: { pre: 'более', total: '5 млн', unit: 'пог. м колонкового бурения за всё время', bucket: ['2013–2018', 1817947], y: { 2019: 562447, 2020: 554007, 2021: 637732, 2022: 620680, 2023: 538260, 2024: 671392 } },
  rc: { pre: 'более', total: '1,8 млн', unit: 'пог. м эксплоразведочного бурения методом RC', y: { 2019: 208332, 2020: 181025, 2021: 277109, 2022: 311340, 2023: 396008, 2024: 448962 } },
  bvr: { pre: 'более', total: '14,6 млн м', unit: 'технологических скважин под БВР', bucket: ['2014–2018', 3997250], y: { 2019: 2100000, 2020: 1941000, 2021: 1332328, 2022: 1676104, 2023: 1963303, 2024: 2216355 } },
};
function initChart() {
  const bars = $('#bars');
  let shown = !gsap || RM;
  const render = (key) => {
    const d = SETS[key];
    $('#chartPre').textContent = d.pre; $('#chartTotal').textContent = d.total; $('#chartUnit').textContent = d.unit;
    const years = Object.entries(d.y), max = Math.max(...years.map((y) => y[1]));
    const items = [];
    if (d.bucket) items.push({ l: d.bucket[0], v: d.bucket[1], b: 1 });
    years.forEach(([l, v]) => items.push({ l, v }));
    // столбец за несколько лет — сумма, его высота ограничена шкалой года (штриховка, подпись числом)
    bars.innerHTML = items.map((it, i) => `<div class="bar${it.b ? ' is-bucket' : ''}${i === items.length - 1 ? ' is-last' : ''}" style="--h:${shown ? Math.min(100, it.v / max * 100) : 0}%"><em>${nf.format(it.v)}</em><i></i><span>${it.l}</span></div>`).join('');
    bars.setAttribute('aria-label', items.map((it) => `${it.l}: ${nf.format(it.v)}`).join('; '));
    bars._items = items; bars._max = max;
  };
  const grow = () => { shown = true; $$('.bar', bars).forEach((b, i) => setTimeout(() => b.style.setProperty('--h', Math.min(100, bars._items[i].v / bars._max * 100) + '%'), i * 70)); };
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => {
    $$('.tabs button').forEach((x) => x.setAttribute('aria-selected', x === b));
    const was = shown; shown = false; render(b.dataset.set); requestAnimationFrame(() => requestAnimationFrame(() => (was ? grow() : null)));
  }));
  render('core');
  if (!shown) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { grow(); o.disconnect(); } }, { threshold: .35 }).observe(bars);
}

/* ---------- 558 единиц техники ---------- */
const CATS = [[191, '#40A652'], [228, '#CFC6B4'], [50, '#F28C28'], [46, '#B0CF61'], [43, '#8C7A62']];
// 558 клеток рисуем на canvas: 558 DOM-узлов роняли прокрутку до ~35 кадров/с
function initUnits() {
  const u = $('#units'), cv = document.createElement('canvas'), x = cv.getContext('2d');
  u.appendChild(cv);
  const cells = [];
  CATS.forEach(([n], k) => { for (let i = 0; i < n; i++) cells.push(k); });
  let hl = -1, prog = RM || !gsap ? 1 : 0, w = 0, cols = 31;
  const draw = () => {
    w = u.clientWidth; cols = w < 520 ? 24 : 31;
    const gap = w < 520 ? 2 : 3, s = (w - gap * (cols - 1)) / cols, rows = Math.ceil(cells.length / cols), dpr = Math.min(devicePixelRatio, 2);
    const h = rows * s + (rows - 1) * gap;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    const shown = prog * cells.length;
    cells.forEach((k, i) => {
      const t = Math.max(0, Math.min(1, shown - i)); if (!t) return;
      const c = i % cols, r = Math.floor(i / cols), sz = s * (.4 + .6 * t);
      x.globalAlpha = (hl < 0 || hl === k ? 1 : .14) * t;
      x.fillStyle = CATS[k][1];
      x.fillRect(c * (s + gap) + (s - sz) / 2, r * (s + gap) + (s - sz) / 2, sz, sz);
    });
    x.globalAlpha = 1;
  };
  draw();
  addEventListener('resize', draw);
  $$('#legend li').forEach((li) => {
    li.style.setProperty('--c', CATS[li.dataset.cat][1]);
    const on = () => { hl = +li.dataset.cat; li.classList.add('on'); draw(); };
    const off = () => { hl = -1; li.classList.remove('on'); draw(); };
    li.tabIndex = 0;
    li.addEventListener('pointerenter', on); li.addEventListener('pointerleave', off);
    li.addEventListener('focus', on); li.addEventListener('blur', off);
  });
  if (RM || !gsap) return;
  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return;
    o.disconnect();
    gsap.to({ v: 0 }, { v: 1, duration: 1.8, ease: 'power2.out', onUpdate() { prog = this.targets()[0].v; draw(); } });
  }, { threshold: .3 }).observe(u);
  $$('.fleet [data-count]').forEach((el) => gsap.from(el, { textContent: 0, duration: 1.4, snap: { textContent: 1 }, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
}

/* ---------- галерея: перетаскивание ---------- */
function initGallery() {
  const g = $('#gal');
  let down = false, sx = 0, sl = 0;
  g.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = g.scrollLeft; g.classList.add('is-drag'); g.setPointerCapture(e.pointerId); });
  g.addEventListener('pointermove', (e) => { if (down) g.scrollLeft = sl - (e.clientX - sx); });
  const up = () => { down = false; g.classList.remove('is-drag'); };
  g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  if (RM || !gsap) return;
  gsap.from($$('figure', g), { clipPath: 'inset(0 0 0 100%)', duration: 1.1, ease: 'expo.inOut', stagger: .08, scrollTrigger: { trigger: g, start: 'top 85%' } });
}

/* ---------- карта проектов ---------- */
const FILTERS = { '': /./, 'Бурение с поверхности': /поверхност/i, 'ПГВ': /ПГВ|подземн/i, 'БВР': /БВР|взрыв/i, 'RC': /RC/, 'Экскавация': /экскавац|бульдозер/i };
function initMap() {
  const svg = $('#map'), ns = 'http://www.w3.org/2000/svg';
  svg.setAttribute('viewBox', `0 0 ${VIEW[0]} ${VIEW[1]}`);
  let html = `<path class="land" d="${LAND}"/>`;
  PROJECTS.forEach((p, i) => { html += `<g class="pt" data-i="${i}" tabindex="0" role="button" aria-label="${p.c}: ${p.w}" transform="translate(${p.x},${p.y})"><circle class="ring" r="6"/><circle r="5"/></g>`; });
  OFFICES.forEach((o) => { html += `<g class="of" transform="translate(${o.x},${o.y})"><rect class="lb" x="6" y="-10" width="${o.t.length * 8.4 + 8}" height="19" rx="2"/><rect x="-5" y="-5" width="10" height="10"/><text x="10" y="4">${o.t}</text></g>`; });
  svg.innerHTML = html;
  const card = (p) => { $('#gcName').textContent = p.c; $('#gcWork').textContent = p.w || '—'; $('#gcXY').textContent = p.xy; };
  let sel = null;
  $$('.pt', svg).forEach((g) => {
    const p = PROJECTS[g.dataset.i];
    const on = () => { if (sel) sel.classList.remove('on'); sel = g; g.classList.add('on'); card(p); svg.insertBefore(g, svg.querySelector('.of')); };
    g.addEventListener('pointerenter', on); g.addEventListener('focus', on); g.addEventListener('click', on);
  });
  $$('.filters button').forEach((b) => b.addEventListener('click', () => {
    $$('.filters button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const re = FILTERS[b.dataset.f]; let n = 0;
    $$('.pt', svg).forEach((g) => { const ok = re.test(PROJECTS[g.dataset.i].w); g.classList.toggle('off', !ok); g.setAttribute('tabindex', ok ? 0 : -1); n += ok; });
    $('#gcCount').textContent = n;
  }));
  // сразу показываем первый объект с самого востока — Чукотка
  const east = PROJECTS.reduce((a, p, i) => (p.x > PROJECTS[a].x ? i : a), 0);
  card(PROJECTS[east]);
  if (RM || !gsap) return;
  gsap.from($$('.pt circle:not(.ring)', svg), { attr: { r: 0 }, duration: .6, ease: 'back.out(3)', stagger: { amount: 1.2, from: 'random' }, scrollTrigger: { trigger: svg, start: 'top 75%' } });
  gsap.from($$('.of', svg), { opacity: 0, duration: .6, stagger: .1, scrollTrigger: { trigger: svg, start: 'top 75%' } });
  // тихая жизнь: кольца-«пинги» у случайных объектов
  const rings = $$('.ring', svg);
  setInterval(() => {
    const r = rings[Math.floor(Math.random() * rings.length)];
    if (r.parentNode.classList.contains('off')) return;
    gsap.fromTo(r, { attr: { r: 6 }, opacity: .9 }, { attr: { r: 22 }, opacity: 0, duration: 1.8, ease: 'power2.out' });
  }, 900);
}

/* ---------- бегущая строка заказчиков от скорости прокрутки ---------- */
function initMarquee() {
  const m = $('#marq');
  m.innerHTML += m.innerHTML; // две копии для бесшовного цикла
  m.lastElementChild && $$('span', m).slice(m.children.length / 2).forEach((s) => s.setAttribute('aria-hidden', 'true'));
  if (RM) return;
  let x = 0, v = 0, lastY = scrollY, half = m.scrollWidth / 2, vis = false;
  addEventListener('resize', () => (half = m.scrollWidth / 2));
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) tick(); }).observe(m);
  const tick = () => {
    if (!vis) return;
    const dy = scrollY - lastY; lastY = scrollY;
    v += (dy * .25 - v) * .1;
    x -= .5 + Math.abs(v);
    if (-x > half) x += half;
    m.style.transform = `translate3d(${x}px,0,0)`;
    requestAnimationFrame(tick);
  };
}

/* ---------- фото: раскрытие clip-path ---------- */
function initReveals() {
  if (RM || !gsap) return;
  // портреты — через IO и CSS-переход (надёжнее при быстрой прокрутке на телефоне)
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.face').forEach((f, i) => { f.classList.add('clip'); f.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(f); });
  gsap.from('.about__ph', { clipPath: 'inset(0 0 0 100%)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: { trigger: '.about__ph', start: 'top 85%' } });
  $$('.adv li, .subs li, .fleet__kpi p, .legend li').forEach((el) => gsap.from(el, { y: 22, autoAlpha: 0, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
}

/* ---------- офисы: местное время ---------- */
const OFF = [
  ['Центральный офис ОГК Групп', 'Москва, Глазовский переулок, 1/1', '+7 495 988-49-52', 'info@ogkgroup.ru', 'Europe/Moscow'],
  ['Улан-Удэ', 'Улан-Удэ, проспект Автомобилистов, 1, строение 1, 3 этаж', '+7 3012 45-40-67', 'info@ogkgroup.ru', 'Asia/Irkutsk'],
  ['Хабаровск', '680000, Хабаровск, ул. Шеронова, 66', '+7 4212 91-30-14', 'info@ogkgroup.ru', 'Asia/Vladivostok'],
  ['Чукотка', '689000, Чукотский АО, Анадырь, ул. Рультытегина, 28', '+7 4212 75-15-16', 'info@detra.pro', 'Asia/Anadyr'],
  ['Астана', 'Казахстан, Астана, ул. Кунаева, 12/1', '+7 7172 72-99-33', 'info@novadrilling.kz', 'Asia/Almaty'],
];
function initOffices() {
  let cur = 0;
  const show = (i) => {
    cur = i; const o = OFF[i];
    $('#oName').textContent = o[0]; $('#oAddr').textContent = o[1];
    $('#oTel').textContent = o[2]; $('#oTel').href = 'tel:' + o[2].replace(/[^\d+]/g, '');
    $('#oMail').textContent = o[3]; $('#oMail').href = 'mailto:' + o[3];
    time();
  };
  const time = () => { try { $('#oTime').textContent = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: OFF[cur][4] }).format(new Date()); } catch (e) { $('#oTime').textContent = ''; } };
  $$('.otabs button').forEach((b) => b.addEventListener('click', () => { $$('.otabs button').forEach((x) => x.setAttribute('aria-selected', x === b)); show(+b.dataset.o); }));
  show(0); setInterval(time, 20000);
}

/* ---------- форма (в концепции ничего не отправляет) ---------- */
function initForm() {
  const f = $('#form');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', f).forEach((el) => {
      const bad = el.type === 'checkbox' ? !el.checked : !el.value.trim() || (el.name === 'phone' && el.value.replace(/\D/g, '').length < 10);
      el.classList.toggle('is-err', bad); el.setAttribute('aria-invalid', bad); ok = ok && !bad;
    });
    if (ok) { $('#formDone').hidden = false; $('#formDone').focus?.(); }
  });
}

/* ---------- шапка меняет тему над листами; мобильная панель ---------- */
function initTheme() {
  const h = $('#hdr'), logo = $('.hdr__logo img'), bar = $('.mbar'), sheets = $$('[data-theme="paper"]'), hero = $('#hero'), contact = $('#contact');
  const upd = () => {
    const paper = sheets.some((s) => { const r = s.getBoundingClientRect(); return r.top <= 38 && r.bottom > 38; });
    if (h.classList.contains('is-paper') !== paper) { h.classList.toggle('is-paper', paper); logo.src = paper ? 'img/logo.svg' : 'img/logo-dark.svg'; }
    const cr = contact.getBoundingClientRect();
    bar.classList.toggle('is-on', hero.getBoundingClientRect().bottom < 0 && cr.top > innerHeight * .6);
  };
  addEventListener('scroll', upd, { passive: true }); upd();
}

/* ---------- меню на телефоне ---------- */
function initBurger() {
  const b = $('.hdr__burger'), nav = $('.hdr__nav');
  b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', open); b.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('menu-open', open);
  });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { b.setAttribute('aria-expanded', false); document.body.classList.remove('menu-open'); } });
}

initHeadings(); initWell(); initChart(); initUnits(); initGallery(); initMap(); initMarquee(); initReveals(); initOffices(); initForm(); initTheme(); initBurger();
addEventListener('load', () => ST && ST.refresh());
