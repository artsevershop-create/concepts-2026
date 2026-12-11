/* «Русский Краб» — первый экран: изобаты промысловых морей, вход, курсор-клешня, магнит, шапка */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const hero = document.querySelector('.hero');
  const cv = document.getElementById('bathy');
  const ctx = cv.getContext('2d');
  const seaEls = [...document.querySelectorAll('.sea')];

  /* Районы промысла: схема, не координаты (подпись «Схема» на экране) */
  const GROUNDS = [
    { x: .90, y: .20, r: .16 }, // Берингово
    { x: .82, y: .64, r: .15 }, // Охотское
    { x: .14, y: .78, r: .13 }, // Японское
    { x: .10, y: .26, r: .14 }, // Баренцево
  ];
  let W = 0, H = 0, DPR = 1, cell = 14, cols = 0, rows = 0, field;
  let t = Math.random() * 100, reveal = RM ? 1 : 0, active = 0, glow = [1, 0, 0, 0];
  const mouse = { x: -1, y: -1, s: 0 };

  function size() {
    DPR = 1; // линии тонкие, ретина не нужна: вдвое меньше работы
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    cell = W < 760 ? 13 : 16;
    cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
    field = new Float32Array(cols * rows);
  }

  // глубина: плавные «волны» дна + котловины районов промысла + ямка под курсором
  function depth(x, y) {
    const nx = x / W, ny = y / H;
    let d = Math.sin(nx * 5.1 + t * .11) * .5 + Math.sin(ny * 6.3 - t * .08 + nx * 2.2) * .45
      + Math.sin((nx + ny) * 9.7 + t * .05) * .22 + Math.cos(nx * 13.1 - ny * 4.7 - t * .07) * .12;
    for (const g of GROUNDS) {
      const dx = (nx - g.x) * (W / H), dy = ny - g.y;
      d += 1.25 * Math.exp(-(dx * dx + dy * dy) / (g.r * g.r));
    }
    if (mouse.s > 0) {
      const dx = (x - mouse.x) / 160, dy = (y - mouse.y) / 160;
      d -= .9 * mouse.s * Math.exp(-(dx * dx + dy * dy));
    }
    return d;
  }

  const LEVELS = [];
  for (let v = -1.2; v <= 2.3; v += .16) LEVELS.push(v);

  // marching squares, отрезки по линейной интерполяции; общий для hero и карты морей
  const march = window.rcMarch = (ctx, field, cols, rows, cell, level) => {
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = field[j * cols + i], b = field[j * cols + i + 1],
          c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
        const k = (a > level) | ((b > level) << 1) | ((c > level) << 2) | ((d > level) << 3);
        if (k === 0 || k === 15) continue;
        const x = i * cell, y = j * cell;
        const T = [x + cell * (level - a) / (b - a), y], R = [x + cell, y + cell * (level - b) / (c - b)],
          B = [x + cell * (level - d) / (c - d), y + cell], L = [x, y + cell * (level - a) / (d - a)];
        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
        switch (k) {
          case 1: case 14: seg(L, T); break;
          case 2: case 13: seg(T, R); break;
          case 3: case 12: seg(L, R); break;
          case 4: case 11: seg(R, B); break;
          case 6: case 9: seg(T, B); break;
          case 7: case 8: seg(L, B); break;
          case 5: seg(L, T); seg(R, B); break;
          case 10: seg(T, R); seg(L, B); break;
        }
      }
    }
  };

  function draw() {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) field[j * cols + i] = depth(i * cell, j * cell);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    LEVELS.forEach((lv, n) => {
      ctx.beginPath(); march(ctx, field, cols, rows, cell, lv);
      ctx.strokeStyle = n % 4 === 0 ? 'rgba(122,168,212,.42)' : 'rgba(94,143,191,.2)';
      ctx.stroke();
    });
    // красный «прилив» на изобатах района промысла (только по линиям)
    ctx.globalCompositeOperation = 'source-atop';
    GROUNDS.forEach((g, n) => {
      if (glow[n] < .02) return;
      const gx = g.x * W, gy = g.y * H, R = g.r * H * 1.25;
      const gr = ctx.createRadialGradient(gx, gy, 0, gx, gy, R);
      gr.addColorStop(0, `rgba(255,96,84,${.95 * glow[n]})`); gr.addColorStop(1, 'rgba(255,96,84,0)');
      ctx.fillStyle = gr; ctx.fillRect(gx - R, gy - R, R * 2, R * 2);
    });
    // раскрытие при входе: линии «проявляются» от центра, как с эхолота
    if (reveal < 1) {
      ctx.globalCompositeOperation = 'destination-in';
      const R = Math.hypot(W, H) * .62 * reveal;
      const gr = ctx.createRadialGradient(W / 2, H * .45, R * .7, W / 2, H * .45, R + 1);
      gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    }
  }

  /* цикл: 30 к/с, пауза вне экрана и во вкладке в фоне */
  let visible = true, last = 0, hold = 0;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(hero);
  function setActive(n) {
    active = n;
    seaEls.forEach((el, i) => el.classList.toggle('on', i === n));
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible || document.hidden || now - last < 33) return;
    const dt = Math.min(now - last, 100) / 1000; last = now;
    t += dt;
    mouse.s += ((mouse.x >= 0 ? 1 : 0) - mouse.s) * .08;
    if (!hold && (t % 5) < dt) setActive((active + 1) % GROUNDS.length); // тихая жизнь: районы по очереди
    glow = glow.map((g, i) => g + ((i === active ? 1 : 0) - g) * .06);
    draw();
  }

  size();
  addEventListener('resize', () => { size(); if (RM) draw(); });
  setActive(0);
  if (RM) { glow = [1, 0, 0, 0]; draw(); } else requestAnimationFrame(loop);

  seaEls.forEach((el, i) => {
    el.tabIndex = 0;
    const on = () => { hold = 1; setActive(i); if (RM) { glow = glow.map((_, k) => +(k === i)); draw(); } };
    const off = () => { hold = 0; };
    el.addEventListener('mouseenter', on); el.addEventListener('focus', on);
    el.addEventListener('mouseleave', off); el.addEventListener('blur', off);
  });
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('pointerleave', () => { mouse.x = -1; });

  /* слоган поверх кадра: снаружи светлый, внутри кадра — инверсия по фото (difference) */
  const frame = document.getElementById('frame'), cut = { k: 0 };
  const lys = [...document.querySelectorAll('.slogan .ly')];
  function clips() {
    const f = frame.getBoundingClientRect(), k = cut.k;
    frame.style.clipPath = k ? `inset(${k * 100}% 0 ${k * 100}% 0)` : '';
    const fy1 = f.top + f.height * k, fy2 = f.bottom - f.height * k;
    lys.forEach(el => {
      const r = el.getBoundingClientRect(), x1 = f.left - r.left, x2 = f.right - r.left, y1 = fy1 - r.top, y2 = fy2 - r.top;
      const hit = x2 > 0 && x1 < r.width && y2 > 0 && y1 < r.height && fy2 > fy1;
      if (el.classList.contains('ink')) el.style.clipPath = hit ? `inset(${Math.max(0, y1)}px ${Math.max(0, r.width - x2)}px ${Math.max(0, r.height - y2)}px ${Math.max(0, x1)}px)` : 'inset(100%)';
      else el.style.clipPath = hit ? `path(evenodd,'M-99 -99H${r.width + 99}V${r.height + 99}H-99Z M${x1} ${y1}H${x2}V${y2}H${x1}Z')` : '';
    });
  }
  clips(); addEventListener('resize', clips); document.fonts && document.fonts.ready.then(clips);

  /* вход ≤ 3,5 с: изобаты → кадр → слоган по строкам → текст → доверие */
  if (window.gsap && !RM) {
    const g = gsap, tl = g.timeline({ defaults: { ease: 'expo.out' } });
    tl.to({}, { duration: 1.6, ease: 'power2.inOut', onUpdate() { reveal = this.progress(); } }, 0)
      .from(cut, { k: .48, duration: 1.3, ease: 'expo.inOut', onUpdate: clips }, .15)
      .from('.frame img', { scale: 1.25, duration: 2.2, ease: 'power3.out' }, .15)
      .from('.tk', { opacity: 0, scale: .4, duration: .5, stagger: .06 }, 1.1)
      .from('.slogan .t', { yPercent: 110, duration: 1.2, stagger: .14 }, .55)
      .from('.kicker', { opacity: 0, y: 10, duration: .7 }, .9)
      .from('.lead p, .ctas .btn', { opacity: 0, y: 18, duration: .8, stagger: .08 }, 1.35)
      .from('.trust li', { opacity: 0, y: 18, duration: .8, stagger: .1 }, 1.5)
      .from('.live', { opacity: 0, scale: .6, duration: .8, ease: 'back.out(1.6)' }, 1.8)
      .from('.legend', { opacity: 0, duration: .8 }, 2.0)
      .from('.hd>*', { y: -30, opacity: 0, duration: .8, stagger: .08 }, .3);
  } else reveal = 1;

  /* курсор-клешня */
  const cur = document.querySelector('.cur');
  if (FINE && cur) {
    document.documentElement.classList.add('has-cur');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; });
    addEventListener('pointerdown', () => cur.classList.add('pinch'));
    addEventListener('pointerup', () => cur.classList.remove('pinch'));
    document.addEventListener('pointerover', e => cur.classList.toggle('open', !!e.target.closest('a,button,.sea')));
    (function f() { cx += (x - cx) * .22; cy += (y - cy) * .22; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(f); })();
  }

  /* магнитные кнопки */
  if (FINE && !RM) document.querySelectorAll('[data-mag]').forEach(b => {
    const s = b.querySelector('span');
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
      b.style.transform = `translate(${dx * .22}px,${dy * .3}px)`; if (s) s.style.transform = `translate(${dx * .1}px,${dy * .12}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; if (s) s.style.transform = ''; });
    b.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1), color .6s cubic-bezier(.16,1,.3,1)';
  });

  /* шапка: прячется вниз, появляется вверх, плотнеет после hero-края */
  const hd = document.getElementById('hd'); let py = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    hd.classList.toggle('is-solid', y > 40);
    hd.classList.toggle('is-hidden', y > py && y > 240);
    py = y;
  }, { passive: true });
})();
