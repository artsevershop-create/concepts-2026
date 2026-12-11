(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // шапку прячет/перекрашивает kit.js; в WebKit тема шапки определяется до раскладки — повторяем scroll на load
  addEventListener('load', () => dispatchEvent(new Event('scroll')));

  /* ---- вход ≤ 3,5 с ---- */
  const show = (els) => els.forEach(e => e && (e.style.visibility = 'visible'));
  if (root.classList.contains('anim') && window.gsap) {
    const g = gsap, arch = 'inset(0% 0 0 0 round 999px 999px 28px 28px)';
    const tl = g.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => root.classList.remove('anim') });
    tl.add(() => show($$('.meta')))
      .from('.meta', { clipPath: 'inset(0 100% 0 0)', duration: .9, ease: 'power3.inOut' }, 0)
      .to('.ln-i', { y: 0, duration: 1.1, stagger: .12 }, .15)
      .to('.arch-win', { clipPath: arch, duration: 1.3, ease: 'power4.inOut' }, .35)
      .from('.arch-img', { scale: 1.18, duration: 1.8, ease: 'power3.out' }, .35)
      .to('.lab', { clipPath: arch, duration: 1.3, ease: 'power4.inOut', onComplete: () => fire && fire.ignite() }, .55)
      .add(() => show($$('.lead,.ctas,.trust,.hero .src,.lab-top,.lab-bot,.arch figcaption,.chip,.stone')), 1.0)
      .from('.lead,.ctas,.trust,.hero .src', { y: 24, autoAlpha: 0, duration: .9, stagger: .08 }, 1.0)
      .from('.stone', { y: -60, rotate: -14, autoAlpha: 0, duration: 1.4, ease: 'back.out(1.3)' }, 1.15)
      .from('.chip', { scale: .6, autoAlpha: 0, duration: .7, stagger: .12, ease: 'back.out(2)' }, 1.5)
      .from('.lab-top,.lab-bot,.arch figcaption', { y: 14, autoAlpha: 0, duration: .8, stagger: .08 }, 1.3);
  } else {
    root.classList.remove('anim');
  }

  /* ---- многослойный параллакс: курсор + прокрутка ---- */
  const hero = $('.hero');
  const layers = $$('[data-depth]', hero).map(el => ({ el, d: +el.dataset.depth }));
  const img = $('.arch-img');
  let mx = 0, my = 0, cx = 0, cy = 0, sy = 0, parRun = false;
  const parTick = () => {
    cx += (mx - cx) * .06; cy += (my - cy) * .06;
    const s = Math.min(scrollY, innerHeight);
    sy += (s - sy) * .12;
    for (const { el, d } of layers) {
      if (el === $('.arch')) continue;
      el.style.translate = `${(cx * d * 8).toFixed(2)}px ${(cy * d * 8 - sy * d * .12).toFixed(2)}px`;
    }
    img.style.transform = `translate3d(${(-cx * 10).toFixed(2)}px,${(sy * .14 - cy * 8).toFixed(2)}px,0)`;
    if (Math.abs(mx - cx) + Math.abs(my - cy) + Math.abs(s - sy) > .01) requestAnimationFrame(parTick); else parRun = false;
  };
  const kick = () => { if (!parRun) { parRun = true; requestAnimationFrame(parTick); } };
  if (!reduce) {
    if (fine) hero.addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; kick(); });
    addEventListener('scroll', kick, { passive: true });
  }

  /* ---- магнитные кнопки ---- */
  if (fine && !reduce) $$('.mag').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)'; b.style.transform = ''; setTimeout(() => b.style.transition = '', 500); });
  });

  /* ---- курсор: пластинка брусита ---- */
  const cur = $('.cur');
  if (fine) {
    root.classList.add('has-cur');
    let tx = -99, ty = -99, x = -99, y = -99;
    addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY; cur.classList.add('is-on');
      const t = e.target;
      cur.classList.toggle('is-link', !!t.closest('a,button'));
      cur.classList.toggle('is-lab', !!t.closest('.lab') && !t.closest('a'));
    }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
    const loop = () => { x += (tx - x) * .3; y += (ty - y) * .3; cur.style.transform = `translate3d(${x}px,${y}px,0)`; requestAnimationFrame(loop); };
    loop();
  } else cur.remove();

  /* ---- Опыт № 1: пламя гаснет там, где прошёл брусит ---- */
  const fire = (() => {
    const lab = $('.lab'), cv = $('.fire', lab), ctx = cv.getContext('2d');
    const meter = $('[data-meter]', lab);
    const N = 44, heat = new Float32Array(N).fill(1), hitAt = new Float32Array(N).fill(-99);
    let W = 0, H = 0, dpr = 1, stripY = 0, topY = 0, parts = [], dust = [], steam = [];
    let px = -1, py = -1, inside = false, lastMove = -99, running = false, visible = true, lit = false, t = 0, last = 0;
    let ghost = null, shownPct = -1;
    // мягкие спрайты языков пламени: ядро, огонь, угасание
    const SPR = [[255, 240, 190], [255, 150, 40], [210, 60, 20]].map(([r, g, b]) => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(.45, `rgba(${r},${g},${b},.45)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c;
    });

    const size = () => {
      const r = cv.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return false;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const bot = $('.lab-bot', lab), mt = $('.meter', lab); stripY = Math.min(H * .66, bot.offsetTop + mt.offsetTop - 22); topY = $('.lab-top', lab).offsetHeight + 14;
      return true;
    };
    const colX = i => W * (.1 + .8 * (i + .5) / N);
    const flameH = () => Math.max(40, Math.min(220, (stripY - topY) / 1.5));

    const extinguish = (x, y, dt) => {
      const R = Math.max(34, W * .14);
      if (y < stripY - flameH() * 1.25 || y > stripY + 40) return;
      for (let i = 0; i < N; i++) {
        const d = Math.abs(colX(i) - x);
        if (d < R) {
          const k = 1 - d / R;
          const before = heat[i];
          heat[i] = Math.max(0, heat[i] - dt * 7 * k);
          hitAt[i] = t;
          if (before > .25 && Math.random() < k * .18) steam.push({ x: colX(i), y: stripY - 6, vx: (Math.random() - .5) * 12, vy: -22 - Math.random() * 18, life: 0, max: 1.2 + Math.random() * .8, r: 4 + Math.random() * 5 });
        }
      }
      for (let k = 0; k < 3; k++) dust.push({ x: x + (Math.random() - .5) * 22, y: y + (Math.random() - .5) * 10, vx: (Math.random() - .5) * 30, vy: 20 + Math.random() * 40, life: 0, max: .9 + Math.random() * .6, r: .8 + Math.random() * 1.8 });
    };

    const step = (dt) => {
      t += dt;
      if (inside && t - lastMove < .08) extinguish(px, py, dt);
      if (ghost) {
        ghost.p += dt / ghost.dur;
        if (ghost.p >= 1 || inside) ghost = null;
        else { const e = ghost.p < .5 ? 2 * ghost.p * ghost.p : 1 - Math.pow(-2 * ghost.p + 2, 2) / 2; extinguish(W * (.12 + .3 * e), stripY - flameH() * .45, dt); }
      }
      for (let i = 0; i < N; i++) if (t - hitAt[i] > 2.6) heat[i] = Math.min(1, heat[i] + dt * .16 * (lit ? 1 : 0));
      if (lit && parts.length < 1200) {
        for (let i = 0; i < N; i++) {
          const n = heat[i] * dt * 30, c = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
          for (let k = 0; k < c; k++) {
            parts.push({ x: colX(i) + (Math.random() - .5) * W / N * 1.4, y: stripY - 1, vx: (Math.random() - .5) * 8, vy: -(flameH() * (.9 + Math.random() * .7)), life: 0, max: .45 + Math.random() * .5, r: (4 + Math.random() * 7) * (.5 + heat[i] * .5), s: Math.random() * 6.28 });
          }
        }
      }
      const upd = (arr, g) => { for (const p of arr) { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += g * dt; } return arr.filter(p => p.life < p.max); };
      for (const p of parts) p.x += Math.sin(t * 9 + p.s) * 14 * dt;
      parts = upd(parts, 0); dust = upd(dust, 140); steam = upd(steam, -6);
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const fw = W * .8, fx = W * .1;
      // свечение над образцом
      const avg = heat.reduce((a, b) => a + b, 0) / N;
      const glow = ctx.createRadialGradient(W / 2, stripY, 10, W / 2, stripY, W * .7);
      glow.addColorStop(0, `rgba(255,120,30,${.32 * avg})`); glow.addColorStop(1, 'rgba(255,120,30,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      // пламя
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        const a = p.life / p.max, r = p.r * 2.6 * (1 - a * .8);
        ctx.globalAlpha = (1 - a) * .5;
        ctx.drawImage(SPR[a < .2 ? 0 : a < .5 ? 1 : 2], p.x - r, p.y - r * 1.3, r * 2, r * 2.6);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      // пар — отдаёт связанную воду
      for (const s of steam) { const a = s.life / s.max; ctx.fillStyle = `rgba(225,236,233,${(1 - a) * .1})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (1 + a * 1.6), 0, 6.283); ctx.fill(); }
      // образец: кабельная оболочка
      const sh = Math.max(14, H * .03);
      ctx.fillStyle = '#26302E'; roundRect(fx, stripY, fw, sh, sh / 2); ctx.fill();
      for (let i = 0; i < N; i++) {
        const x0 = fx + fw * i / N, w = fw / N + .6, h = heat[i];
        ctx.fillStyle = `rgba(255,${90 + 80 * (1 - h)},30,${.55 * h})`; ctx.fillRect(x0, stripY + 1, w, sh * .45);
        ctx.fillStyle = `rgba(238,242,236,${.9 * (1 - h)})`; ctx.fillRect(x0, stripY, w, sh);
      }
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(fx, stripY + 2, fw, 2);
      // порошок брусита
      for (const d of dust) { const a = d.life / d.max; ctx.fillStyle = `rgba(245,248,244,${(1 - a) * .9})`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill(); }
      // показатель
      const pct = Math.round((1 - avg) * 100);
      if (pct !== shownPct) { shownPct = pct; meter.textContent = pct; }
    };
    function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

    const frame = (now) => {
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      step(dt); draw();
      const idle = reduce && !inside && !ghost && !steam.length && !dust.length;
      if (visible && !document.hidden && !idle) requestAnimationFrame(frame); else running = false;
    };
    const run = () => { if (!running && W) { running = true; last = performance.now(); requestAnimationFrame(frame); } };

    const pos = e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; lastMove = t; inside = true; run(); };
    lab.addEventListener('pointermove', pos);
    lab.addEventListener('pointerdown', pos);
    lab.addEventListener('pointerleave', () => { inside = false; });
    lab.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') inside = false; });

    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) run(); }).observe(lab);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
    new ResizeObserver(() => { if (size()) { if (!running) draw(); run(); } }).observe(cv);

    const ignite = () => {
      if (lit) return; lit = true;
      if (!size()) return;
      if (reduce) { // статичный кадр: пламя с полосой, уже погашенной бруситом
        for (let i = 0; i < 90; i++) step(1 / 30);
        for (let i = 14; i < 26; i++) heat[i] = 0;
        parts = parts.filter(p => Math.abs(p.x - colX(20)) > W * .14);
        draw(); return;
      }
      run();
      setTimeout(() => { if (!inside) ghost = { p: 0, dur: 1.8 }; }, 1600);
    };
    if (!root.classList.contains('anim') || !window.gsap) ignite();
    return { ignite };
  })();
})();
