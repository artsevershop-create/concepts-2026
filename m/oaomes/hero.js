/* «Белый чертёж»: однолинейная схема вокруг заголовка, ток бежит к четырём действиям жителя.
   Геометрия берётся из настоящих позиций блоков, поэтому схема собирается заново при изменении размера. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const doc = document.documentElement;
  const hero = document.getElementById('hero');
  const svg = document.getElementById('sld');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // реальные улицы из «Информации о районах реализации» (oaomes.ru/v2/users/toso/)
  const STREETS_L = ['ул. Портовая', 'Колымское шоссе', 'ул. Нагаевская'];
  const STREETS_R = ['ул. Пролетарская', 'Марчеканское шоссе', 'ул. Карла Маркса'];

  let routes = [], snaps = [], firstBuild = true, imps = [], spawnAt = 0, liveFrom = 0;

  const el = (tag, attrs, parent = svg) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  };
  // offset-координаты: не зависят от transform входной анимации
  const box = (node) => {
    let x = 0, y = 0, n = node;
    while (n && n !== hero) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: node.offsetWidth, h: node.offsetHeight };
  };
  const len = (pts) => pts.reduce((s, p, i) => i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);

  // провод + анимация «прорисовки»
  const wire = (pts, cls, delay, dur) => {
    const p = el('path', { d: 'M' + pts.map(p => p.join(',')).join('L'), class: 'wr ' + cls });
    if (firstBuild && !reduce) {
      const L = len(pts);
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: dur * 1000, delay: delay * 1000, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    }
    return p;
  };
  const appear = (n, delay) => {
    if (firstBuild && !reduce) { n.style.opacity = 0; n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: delay * 1000, fill: 'forwards' }); }
    return n;
  };
  const breaker = (x, y, s, d, label) => {
    appear(el('rect', { x: x - s / 2, y: y - s / 2, width: s, height: s, class: 'brk' }), d);
    snaps.push({ x, y, t: label || 'QF · выключатель' });
  };
  const trafo = (x, y, d, label) => {
    const g = el('g', {});
    el('circle', { cx: x, cy: y - 6, r: 8.5, class: 'sym' }, g);
    el('circle', { cx: x, cy: y + 6, r: 8.5, class: 'sym' }, g);
    el('path', { d: `M${x - 8.5},${y - 6}a8.5,8.5 0 0 1 17,0`, class: 'wr w--thin' }, g);
    appear(g, d);
    snaps.push({ x, y, t: label || 'T · трансформатор' });
  };
  const vtext = (x, y, s, d, cls = '') => appear(el('text', { x, y, transform: `rotate(90 ${x} ${y})`, class: cls }), d).textContent = s;

  function build() {
    svg.textContent = '';
    routes = []; snaps = []; imps = [];
    const W = hero.clientWidth, H = hero.clientHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mob = W < 760;
    const f = mob ? 10 : 18;
    const col = box(hero.querySelector('.hero__col'));
    const eb = box(hero.querySelector('.eyebrow'));
    const terms = [...hero.querySelectorAll('.term')];
    const tb = terms.map(box);

    const busY = Math.round(eb.y - (mob ? 22 : 40));
    const x0 = f + (mob ? 9 : 44), x1 = W - f - (mob ? 9 : 44);
    const rL = mob ? f + 9 : Math.round(col.x - 34), rR = mob ? W - f - 9 : Math.round(col.x + col.w + 34);
    const topY = f + 8;

    // ввод сверху и сборная шина
    wire([[x0, topY], [x0, busY]], '', .15, .45);
    appear(el('circle', { cx: x0, cy: busY, r: 4, class: 'node' }), .5);
    const inc = [[x0, topY], [x0, busY]];
    wire([[x0, busY], [x1, busY]], 'w--bus', .45, .8);
    appear(el('text', { x: x0 + 10, y: busY - 10, class: 'lbl-s' }), .9).textContent = mob ? 'ШИНА' : 'ВВОД · СБОРНАЯ ШИНА';
    snaps.push({ x: x0, y: busY, t: 'ввод в сеть' });

    // шины к действиям — по одной на каждый ряд «клемм»
    const rows = [...new Set(tb.map(b => Math.round(b.y)))].sort((a, b) => a - b);
    const rowBus = rows.map((ry, i) => Math.round(ry - (i === 0 ? (mob ? 26 : 34) : 11)));
    const lastBus = rowBus[rowBus.length - 1];
    [rL, rR].forEach((rx, k) => {
      wire([[rx, busY], [rx, lastBus]], '', .9, .7);
      appear(el('circle', { cx: rx, cy: busY, r: 4, class: 'node' }), 1);
      if (!mob) { breaker(rx, busY + 26, 11, 1.1); trafo(rx, busY + 68, 1.2, k ? 'T2 · трансформатор' : 'T1 · трансформатор'); }
    });
    rowBus.forEach((by, i) => wire([[rL, by], [rR, by]], i ? '' : 'w--bus', 1.25 + i * .1, .6));

    tb.forEach((b, i) => {
      const tx = Math.round(b.x + b.w / 2), ri = rows.indexOf(Math.round(b.y)), by = rowBus[ri];
      wire([[tx, by], [tx, b.y]], '', 1.5 + i * .08, .3);
      appear(el('circle', { cx: tx, cy: by, r: 3.2, class: 'node' }), 1.55);
      if (b.y - by > 20) breaker(tx, by + (b.y - by) / 2, 8, 1.6, 'Q' + (i + 1) + ' · ' + terms[i].querySelector('b').textContent);
      const rx = tx < W / 2 ? rL : rR;
      const pts = [...inc, [rx, busY], [rx, by], [tx, by], [tx, b.y]];
      routes.push({ pts, L: len(pts), term: terms[i], w: 1.6 });
      snaps.push({ x: tx, y: b.y, t: terms[i].querySelector('b').textContent });
    });

    // боковые фидеры к улицам (только на широком экране)
    if (!mob) {
      const side = (from, to, names, dir) => {
        const span = Math.abs(to - from);
        const n = Math.max(0, Math.min(names.length, Math.floor(span / 44)));
        for (let i = 0; i < n; i++) {
          const x = Math.round(from + dir * (span * (i + .5) / n));
          const yEnd = Math.round(Math.min(H - f - 70, busY + 250 + ((i * 2 + (dir > 0 ? 0 : 1)) % 3) * 95));
          const d = .9 + i * .1;
          wire([[x, busY], [x, yEnd]], '', d, .9);
          appear(el('circle', { cx: x, cy: busY, r: 3.2, class: 'node' }), d);
          breaker(x, busY + 30, 10, d + .3);
          trafo(x, busY + 74, d + .4);
          const load = appear(el('path', { d: `M${x - 7},${yEnd}h14l-7,11z`, class: 'load' }), d + .7);
          vtext(x + 9, busY + 100, names[i], d + .8);
          const pts = [...inc, [x, busY], [x, yEnd]];
          routes.push({ pts, L: len(pts), load, w: 1 });
          snaps.push({ x, y: yEnd + 5, t: names[i] + ' · потребители' });
        }
      };
      side(rL - 22, x0 + 18, STREETS_L, -1);
      side(rR + 22, x1 - 18, STREETS_R, 1);
    }

    // зоны листа
    const zx = hero.querySelector('.sheet__zones--x'), zy = hero.querySelector('.sheet__zones--y');
    zx.innerHTML = Array.from({ length: W > 1100 ? 12 : 8 }, (_, i) => `<span>${i + 1}</span>`).join('');
    zy.innerHTML = 'АБВГД'.split('').map(c => `<span>${c}</span>`).join('');

    if (firstBuild) liveFrom = performance.now() + (reduce ? 0 : 2400);
    firstBuild = false;
  }

  // точка на ломаной по длине
  const at = (pts, s) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay);
      if (s <= l) return [ax + (bx - ax) * s / l, ay + (by - ay) * s / l, i];
      s -= l;
    }
    const p = pts[pts.length - 1]; return [p[0], p[1], pts.length - 1];
  };
  const slice = (pts, s0, s1) => {
    const a = at(pts, Math.max(0, s0)), b = at(pts, s1);
    return [[a[0], a[1]], ...pts.slice(a[2], b[2]), [b[0], b[1]]];
  };
  const pick = () => {
    const tot = routes.reduce((s, r) => s + r.w, 0);
    let x = Math.random() * tot;
    return routes.find(r => (x -= r.w) < 0) || routes[0];
  };

  function tick(now) {
    if (!reduce && routes.length && now > liveFrom && !document.hidden) {
      if (now > spawnAt && imps.length < 9) {
        const r = pick();
        const g = el('g', {});
        imps.push({ r, s: 0, v: 300 + Math.random() * 80, t: el('path', { class: 'tail' }, g), c: el('circle', { r: 3, class: 'imp' }, g), g, last: now });
        spawnAt = now + 420 + Math.random() * 520;
      }
      imps = imps.filter(m => {
        const dt = Math.min(64, now - m.last) / 1000; m.last = now;
        m.s += m.v * dt;
        if (m.s >= m.r.L + 30) {
          m.g.remove();
          const hot = m.r.term || m.r.load;
          hot.classList.add('is-hot');
          clearTimeout(hot._t); hot._t = setTimeout(() => hot.classList.remove('is-hot'), 650);
          return false;
        }
        const s = Math.min(m.s, m.r.L), p = at(m.r.pts, s);
        m.c.setAttribute('cx', p[0]); m.c.setAttribute('cy', p[1]);
        m.t.setAttribute('d', 'M' + slice(m.r.pts, s - 34, s).map(q => q.join(',')).join('L'));
        m.c.style.opacity = m.s > m.r.L ? 0 : 1;
        return true;
      });
    }
    requestAnimationFrame(tick);
  }

  // курсор-щуп: прилипает к узлам схемы и называет их
  function cursor() {
    if (!matchMedia('(pointer: fine)').matches) return;
    const c = document.getElementById('cur'), tag = c.querySelector('span');
    doc.classList.add('has-cur');
    let mx = -99, my = -99, x = -99, y = -99;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
    const loop = () => {
      const hb = hero.getBoundingClientRect();
      let tx = mx, ty = my, best = null, bd = 34;
      const overLink = document.elementFromPoint(mx, my)?.closest('a,button');
      if (!overLink) for (const s of snaps) {
        const d = Math.hypot(s.x + hb.left - mx, s.y + hb.top - my);
        if (d < bd) { bd = d; best = s; }
      }
      if (best) { tx = best.x + hb.left; ty = best.y + hb.top; if (tag.textContent !== best.t) tag.textContent = best.t; }
      c.classList.toggle('is-snap', !!best);
      c.classList.toggle('is-link', !!overLink);
      x += (tx - x) * .28; y += (ty - y) * .28;
      c.style.transform = `translate3d(${x}px,${y}px,0)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  // магнитные кнопки
  document.querySelectorAll('.mag').forEach(b => {
    if (reduce || !matchMedia('(pointer: fine)').matches) return;
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    b.style.transition = 'transform .35s cubic-bezier(.16,1,.3,1),color .35s';
  });

  // шапка прячется при прокрутке вниз
  let lastY = scrollY;
  const hdr = document.getElementById('hdr');
  addEventListener('scroll', () => {
    const y = scrollY;
    hdr.classList.toggle('is-hidden', y > 140 && y > lastY);
    lastY = y;
  }, { passive: true });

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });

  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    build();
    requestAnimationFrame(() => doc.classList.add('is-in'));
    setTimeout(() => doc.classList.add('is-ready'), 2900);
    cursor();
    requestAnimationFrame(tick);
  });
})();
