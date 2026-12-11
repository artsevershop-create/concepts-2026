// ОГК Групп — концепция «Керн»: первый экран, скважина услуг, цифры, техника, карта, люди, заявка
const $ = (s, r = document) => r.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(pointer: fine)').matches;
const hero = $('#hero');
const DEPTH_MAX = 2000; // до 2000 м — возможная глубина колонкового бурения (ogkgroup.ru/services/underground-core-drilling)

// детерминированный шум, чтобы слои не «прыгали» между загрузками
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ---------- слои пород (SVG) ---------- */
function drawStrata() {
  const svg = $('#strata');
  const w = svg.clientWidth, h = svg.clientHeight;
  if (!w || !h) return;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  seed = 7;
  const fills = ['#221E18', '#2B251E', '#332A21', '#3A3026', '#2A2520', '#40352A', '#2E2822'];
  const cuts = [0, .12, .27, .41, .56, .72, .86];
  let out = '';
  cuts.forEach((c, i) => {
    const y0 = c * h, amp = 6 + rnd() * 14, f = .004 + rnd() * .006, ph = rnd() * 6;
    let d = `M0 ${y0}`;
    for (let x = 0; x <= w + 20; x += 20) d += ` L${x} ${(y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 3.1 + ph) * amp * .3).toFixed(1)}`;
    d += ` L${w} ${h} L0 ${h}Z`;
    out += `<path class="st" d="${d}" fill="${fills[i]}"/>`;
    // контур слоя
    out += `<path class="st-l" d="${d.split(` L${w} ${h}`)[0]}" fill="none" stroke="rgba(237,232,222,${i ? .09 : 0})" stroke-width="1"/>`;
  });
  // вкрапления — мелкие обломки породы
  for (let i = 0; i < 140; i++) {
    const x = rnd() * w, y = 8 + rnd() * (h - 8), r = .6 + rnd() * 2.2;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="rgba(237,232,222,${(.03 + rnd() * .07).toFixed(2)})"/>`;
  }
  svg.innerHTML = out;
}

/* ---------- шкала глубины ---------- */
const geom = () => {
  const r = hero.getBoundingClientRect();
  const sTop = $('.hero__surface').getBoundingClientRect().bottom - r.top;
  return { top: r.top, h: r.height, s: sTop };
};
function drawTicks() {
  const t = $('#ticks'), g = geom();
  let html = '';
  for (let m = 0; m <= DEPTH_MAX; m += 50) {
    const y = g.s + (m / DEPTH_MAX) * (g.h - g.s - 10);
    const big = m % 250 === 0;
    html += `<i class="${big ? 'big' : ''}" style="top:${y.toFixed(1)}px"></i>`;
    if (big && (m % 500 === 0 || innerWidth > 760)) html += `<em style="top:${y.toFixed(1)}px">${m ? '−' + m : '0'}</em>`;
  }
  t.innerHTML = html;
}
const depthAt = (clientY) => {
  const g = geom();
  const v = ((clientY - g.top - g.s) / (g.h - g.s - 10)) * DEPTH_MAX;
  return Math.max(0, Math.min(DEPTH_MAX, v));
};

/* ---------- ярлыки проб: высота и длина выносной линии до керна ---------- */
function placeTags() {
  const tags = $('.tags');
  const core = $('#core').getBoundingClientRect();
  const coreEdge = core.left + core.width / 2 + core.width * 0.2;
  const desk = innerWidth > 760;
  document.querySelectorAll('.tag').forEach((el) => {
    if (!desk) { el.style.top = ''; return; }
    el.style.top = (parseFloat(el.dataset.depth) * tags.clientHeight) + 'px';
    const lead = el.getBoundingClientRect().left - coreEdge;
    el.style.setProperty('--lead', Math.max(0, lead) + 'px');
  });
}

/* ---------- 3D-керн ---------- */
function coreTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 2048;
  const x = c.getContext('2d');
  seed = 23;
  const cols = ['#8A7C66', '#5B4A36', '#A39580', '#463B30', '#B5A78F', '#6E5A43', '#3A332C', '#7F7260', '#9C7F5C'];
  let y = 0;
  while (y < c.height) {
    const hh = 60 + rnd() * 260, col = cols[Math.floor(rnd() * cols.length)];
    x.fillStyle = col; x.fillRect(0, y, c.width, hh + 4);
    // наклонная граница слоя: синусоида по окружности керна
    x.fillStyle = cols[Math.floor(rnd() * cols.length)];
    x.beginPath(); x.moveTo(0, y + hh);
    const a = 10 + rnd() * 40, ph = rnd() * 6;
    for (let i = 0; i <= c.width; i += 16) x.lineTo(i, y + hh + Math.sin(i / c.width * Math.PI * 2 + ph) * a);
    x.lineTo(c.width, y + hh + 40); x.lineTo(0, y + hh + 40); x.fill();
    y += hh;
  }
  // зерно породы
  const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - .5) * 38; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(img, 0, 0);
  // кварцевые прожилки
  for (let v = 0; v < 14; v++) {
    x.strokeStyle = `rgba(236,228,210,${.35 + rnd() * .45})`; x.lineWidth = 1 + rnd() * 5;
    const yy = rnd() * c.height, a = 20 + rnd() * 120, ph = rnd() * 6;
    x.beginPath();
    for (let i = 0; i <= c.width; i += 8) x.lineTo(i, yy + Math.sin(i / c.width * Math.PI * 2 + ph) * a + (rnd() - .5) * 3);
    x.stroke();
  }
  // редкие сульфидные искры
  for (let s = 0; s < 260; s++) { x.fillStyle = `rgba(214,184,96,${.4 + rnd() * .5})`; x.fillRect(rnd() * c.width, rnd() * c.height, 2 + rnd() * 3, 2 + rnd() * 3); }
  return c;
}

let coreState = null;
async function initCore() {
  const canvas = $('#coreCanvas');
  const tex2d = coreTexture();
  let THREE;
  try {
    THREE = await import('../../kit/vendor/three.module.min.js');
    const test = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    if (!test) throw new Error('no webgl');
  } catch (e) { return fallbackCore(canvas, tex2d); }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, .1, 200);

  const tex = new THREE.CanvasTexture(tex2d);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const H = 10, R = .92, pieces = [2.9, 2.4, 2.6, 1.7], gap = .1;
  const group = new THREE.Group();
  const capMat = new THREE.MeshStandardMaterial({ color: 0x8a7a63, roughness: .9, metalness: 0 });
  let yTop = H / 2, v0 = 0;
  pieces.forEach((len, i) => {
    const g = new THREE.CylinderGeometry(R, R, len, 56, 1, false);
    // каждому куску — свой участок текстуры, чтобы слои шли непрерывно
    const uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (v0 + (1 - uv.getY(k)) * len / H));
    v0 += len / H;
    const side = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.6, roughness: .82, metalness: .04 });
    const m = new THREE.Mesh(g, [side, capMat, capMat]);
    m.position.y = yTop - len / 2;
    m.rotation.y = i * .9; m.rotation.z = (i % 2 ? 1 : -1) * .008;
    yTop -= len + gap;
    group.add(m);
  });
  group.position.y = gap * 1.5;
  scene.add(group);

  scene.add(new THREE.AmbientLight(0xfff2e0, .35));
  const key = new THREE.DirectionalLight(0xffe3c0, 3.2); key.position.set(-6, 5, 3.5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xb0cf61, 1.1); rim.position.set(5, 2, -4); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xc8d6ff, .35); fill.position.set(4, -3, 5); scene.add(fill);

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = (H * 1.12 / 2) / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, dist * .2, dist); camera.lookAt(0, -.15, 0);
    camera.updateProjectionMatrix();
  }
  size();
  coreState = { renderer, scene, camera, group, size, rise: RM ? 0 : 1, targetX: 0, targetY: 0, rx: 0, ry: 0 };
  let last = performance.now();
  const loop = (t) => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    const s = coreState;
    s.ry += ((RM ? 0 : t * .00012) + s.targetX * 1.1 - s.ry) * Math.min(1, dt * 3);
    s.rx += (s.targetY * .12 - s.rx) * Math.min(1, dt * 3);
    group.rotation.y = s.ry; group.rotation.x = s.rx;
    group.position.y = gap * 1.5 - s.rise * H * 1.1;
    renderer.render(scene, camera);
    if ((!RM || s.rise > 0) && s.vis) requestAnimationFrame(loop); else s.running = false;
  };
  coreState.vis = true; coreState.running = true;
  // вне экрана керн не рисуем
  new IntersectionObserver((e) => { coreState.vis = e[0].isIntersecting; if (coreState.vis && !coreState.running) { coreState.running = true; last = performance.now(); requestAnimationFrame(loop); } }).observe(canvas);
  requestAnimationFrame(loop);
  if (RM) renderer.render(scene, camera);
  return coreState;
}
function fallbackCore(canvas, tex) {
  // без WebGL: плоский керн из той же текстуры с цилиндрической светотенью
  const x = canvas.getContext('2d');
  const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
  const cw = Math.min(w * .5, h * .19), cx = (w - cw) / 2;
  x.drawImage(tex, 0, 0, 512, 2048, cx, h * .03, cw, h * .94);
  const g = x.createLinearGradient(cx, 0, cx + cw, 0);
  g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.35, 'rgba(255,240,220,.12)'); g.addColorStop(1, 'rgba(0,0,0,.7)');
  x.fillStyle = g; x.fillRect(cx, h * .03, cw, h * .94);
  return null;
}

/* ---------- курсор-бур с глубиной ---------- */
function initCursor() {
  if (!FINE) return;
  const c = $('#cursor'), val = $('#cursorVal');
  let x = -100, y = -100, cx = x, cy = y;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    const inHero = hero.contains(e.target);
    const field = !!e.target.closest('input,textarea,select,.gal');
    c.classList.toggle('is-on', !field);
    c.classList.toggle('is-link', !!e.target.closest('a,button'));
    const d = depthAt(y);
    val.textContent = inHero && d > 0 && !e.target.closest('a,button') ? '−' + Math.round(d) + ' м' : '';
    if (coreState) {
      coreState.targetX = (x / innerWidth - .5) * 2;
      coreState.targetY = (y / innerHeight - .5) * 2;
    }
    if (inHero) setMark(d);
  }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('is-on'));
  const tick = () => {
    cx += (x - cx) * .35; cy += (y - cy) * .35;
    c.style.transform = `translate(${cx}px,${cy}px)`;
    requestAnimationFrame(tick);
  };
  tick();
}
// оранжевая отметка на шкале — глубина под курсором
let markY = 0;
function setMark(d) {
  const g = geom();
  const y = g.s + (d / DEPTH_MAX) * (g.h - g.s - 10);
  markY = y;
  $('#mark').style.top = y + 'px';
  $('#markVal').textContent = d > 0 ? '−' + Math.round(d) : '0';
}

/* ---------- магнитные кнопки ---------- */
function initMagnet() {
  if (!FINE || RM) return;
  document.querySelectorAll('[data-magnet]').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition = 'transform .5s cubic-bezier(.16,1,.3,1)'; b.style.transform = ''; setTimeout(() => (b.style.transition = ''), 500); });
  });
}

/* ---------- шапка: прячется вниз, появляется вверх ---------- */
function initHeader() {
  const h = $('#hdr');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    h.classList.toggle('is-solid', y > 40);
    h.classList.toggle('is-hidden', y > 200 && y > lastY);
    lastY = y;
    // при прокрутке керн уходит в скважину, шкала отмечает глубину
    if (coreState && !RM) coreState.rise = Math.min(.35, y / innerHeight * .35);
  }, { passive: true });
}

/* ---------- вход: один оркестрованный таймлайн ≤ 3,5 с ---------- */
function intro() {
  const gs = window.gsap;
  if (!gs || RM) { if (coreState) coreState.rise = 0; return; }
  const tl = gs.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero__surface', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power3.inOut' }, 0)
    .from('.hero__surface img', { scale: 1.18, duration: 2.2 }, 0)
    .from('.hdr', { y: -24, autoAlpha: 0, duration: .8 }, .3)
    .from('.hero__ground', { scaleX: 0, duration: .9, ease: 'power2.inOut' }, .7)
    .from('#strata .st', { y: 40, autoAlpha: 0, duration: 1, stagger: .06 }, .8)
    .from('#ticks i, #ticks em', { autoAlpha: 0, x: -6, duration: .4, stagger: .008 }, .9)
    .to(coreState || {}, { rise: 0, duration: 1.7, ease: 'power3.out' }, 1.0)   // керн «извлекают» из скважины
    .from('.kicker', { autoAlpha: 0, y: 12, duration: .6 }, 1.2)
    .from('.ln>span', { yPercent: 110, duration: 1, stagger: .12 }, 1.3)
    .from('.lead', { autoAlpha: 0, y: 14, duration: .7 }, 1.7)
    .from('.cta .btn', { autoAlpha: 0, y: 14, duration: .6, stagger: .08 }, 1.9)
    .from('.tag', { autoAlpha: 0, x: 24, duration: .7, stagger: .15 }, 2.1)
    .from('.tag', { '--lead': '0px', duration: .8, stagger: .15, ease: 'power2.inOut' }, 2.2)
    .from('[data-count]', { textContent: 0, duration: 1.2, snap: { textContent: 1 }, ease: 'power2.out' }, 2.2)
    .from('.depth__mark, .hero__hint, .hero__src', { autoAlpha: 0, duration: .6 }, 2.6);
}

function layout() { drawStrata(); drawTicks(); placeTags(); setMark(0); coreState && coreState.size(); }

layout();
initHeader(); initMagnet(); initCursor();
initCore().then(() => { layout(); intro(); });
addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 120); });
document.fonts && document.fonts.ready.then(placeTags);
