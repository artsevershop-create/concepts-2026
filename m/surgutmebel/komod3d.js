/* Первый экран: комод собирается из деталей при прокрутке (three.js).
   Запасной кадр img/komod.webp — при reduced motion, без WebGL и на слабых устройствах. ?shot — собранный кадр на прозрачном фоне для запасной картинки. */
import * as THREE from "../../kit/vendor/three.module.min.js";

const d = document, stage = d.querySelector(".stage"), cv = stage && stage.querySelector(".stage-gl");
const stepEl = stage && stage.querySelector(".stage-step"), pcEl = stage && stage.querySelector(".stage-pc"), barEl = stage && stage.querySelector(".stage-bar b");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)"), FINE = matchMedia("(hover:hover) and (pointer:fine)");
const SHOT = /[?&]shot\b/.test(location.search);
const STEPS = [[0, "Прокрутите — изделие соберётся из деталей"], [.06, "Ножки и дно"], [.25, "Боковины и задняя стенка"], [.42, "Перегородка и крышка"], [.58, "Ящики и дверца"], [.82, "Фурнитура"], [.985, "Собрано. Корпусная мебель — своё производство с 2020 года"]];

function caption(p) {
  if (!stage) return;
  let s = STEPS[0][1]; STEPS.forEach(([v, t]) => { if (p >= v) s = t; });
  if (stepEl.textContent !== s) stepEl.textContent = s;
  const pc = Math.round(p * 100) + " %"; if (pcEl.textContent !== pc) pcEl.textContent = pc;
  if (barEl) barEl.style.transform = "scaleX(" + p.toFixed(3) + ")";
}
function canGL() { try { const c = d.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
const weak = (navigator.deviceMemory && navigator.deviceMemory < 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);

if (stage && cv && canGL() && (SHOT || (!REDUCED.matches && !weak))) init();
else if (stage) { stepEl.textContent = STEPS[STEPS.length - 1][1]; caption(1); stepEl.textContent = STEPS[STEPS.length - 1][1]; }

function woodTex(base, dark, seed, knots) {
  const c = d.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d");
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 110; i++) {
    const y0 = r() * 540 - 14, amp = 2 + r() * 7, f = .004 + r() * .018, ph = r() * 6;
    x.strokeStyle = dark; x.globalAlpha = .04 + r() * .17; x.lineWidth = .5 + r() * 2.4; x.beginPath();
    for (let X = 0; X <= 512; X += 8) { const Y = y0 + Math.sin(X * f + ph) * amp + Math.sin(X * f * 3.1 + ph) * amp * .3; X ? x.lineTo(X, Y) : x.moveTo(X, Y); }
    x.stroke();
  }
  for (let k = 0; k < (knots || 0); k++) { const kx = r() * 512, ky = r() * 512; for (let j = 6; j > 0; j--) { x.globalAlpha = .07; x.strokeStyle = dark; x.lineWidth = 1.5; x.beginPath(); x.ellipse(kx, ky, j * 5, j * 2.2, 0, 0, 6.283); x.stroke(); } }
  x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: SHOT });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, SHOT ? 2 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 50);
  scene.add(new THREE.HemisphereLight(0xffe9c8, 0x18241a, .85));
  const key = new THREE.DirectionalLight(0xffd6a0, 2.6); key.position.set(3, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fc4a8, 1.3); rim.position.set(-4, 2.5, -3); scene.add(rim);
  const fill = new THREE.PointLight(0xffb070, 3, 6, 2); fill.position.set(-1.6, 1.4, 2); scene.add(fill);

  const oak = new THREE.MeshStandardMaterial({ map: woodTex("#D8A56A", "#7A4A22", 11, 2), roughness: .62 });
  const oakV = oak.clone(); oakV.map = oak.map.clone(); oakV.map.rotation = Math.PI / 2; oakV.map.center.set(.5, .5);
  const walnut = new THREE.MeshStandardMaterial({ map: woodTex("#9A5F30", "#3B1D0A", 29, 1), roughness: .5 });
  const back = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: .85 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd6ad72, metalness: .9, roughness: .28, emissive: 0x2a1a08 });

  const W = 1.6, H = 1, D = .5, T = .03, B = .24, group = new THREE.Group(); scene.add(group);
  const parts = [];
  function part(geo, mat, pos, off, rot, order) {
    const m = new THREE.Mesh(geo, mat); m.position.set(...pos); group.add(m);
    parts.push({ m, p: new THREE.Vector3(...pos), off: new THREE.Vector3(...off), rot: new THREE.Euler(...rot), order, ph: parts.length * 1.7 });
  }
  const box = (w, h, dd) => new THREE.BoxGeometry(w, h, dd);
  const leg = new THREE.CylinderGeometry(.024, .016, B, 18);
  [[-.7, .19], [.7, .19], [-.7, -.19], [.7, -.19]].forEach(([x, z], i) => part(leg, walnut, [x, B / 2, z], [x * 1.3, -.7, z * 2.6], [.6 * (i % 2 ? 1 : -1), 0, .5], 0 + i * .15));
  part(box(W, T, D), oak, [0, B + T / 2, 0], [0, -.55, .5], [.35, .2, 0], 1);
  part(box(T, H, D), oakV, [-W / 2 + T / 2, B + H / 2, 0], [-1.15, .15, .35], [0, -.7, .2], 2);
  part(box(T, H, D), oakV, [W / 2 - T / 2, B + H / 2, 0], [1.15, .15, .35], [0, .7, -.2], 2.2);
  part(box(W - 2 * T, H - T, .008), back, [0, B + H / 2, -D / 2 + .004], [0, .25, -1.2], [-.4, 0, 0], 2.6);
  part(box(T * .8, H - 2 * T, D - .02), oakV, [0, B + H / 2, -.01], [0, .45, .9], [0, 1.1, 0], 3.1);
  part(box(W + .06, .035, D + .04), oak, [0, B + H + .0175, .01], [0, 1.05, .2], [.5, -.3, .1], 3.6);
  const fw = W / 2 - T - .012, fh = (H - .03) / 3 - .012;
  for (let i = 0; i < 3; i++) {
    const y = B + .015 + fh / 2 + i * (fh + .012) + .004;
    part(box(fw, fh, .022), walnut, [-W / 4, y, D / 2 + .011], [-.55, (i - 1) * .38, 1.35 + i * .12], [.2, .5 - i * .3, .15], 4.4 + i * .35);
    part(box(.16, .014, .022), brass, [-W / 4, y + fh * .18, D / 2 + .036], [-.55, (i - 1) * .38 + .1, 2.2 + i * .1], [0, 0, 1.2], 6.3 + i * .2);
  }
  part(box(fw, H - .03, .022), walnut, [W / 4, B + H / 2, D / 2 + .011], [.95, .1, 1.25], [0, -.8, .1], 5.6);
  part(box(.014, .2, .022), brass, [.06, B + H / 2, D / 2 + .036], [.7, .35, 2.1], [0, 0, .9], 7);
  const SPAN = 7.3, DUR = 1.15; // порядок 0…7, каждая деталь едет DUR

  // тень на полу
  const sc = d.createElement("canvas"); sc.width = sc.height = 256; const sx = sc.getContext("2d"), g = sx.createRadialGradient(128, 128, 10, 128, 128, 126);
  g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); sx.fillStyle = g; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .001; group.add(shadow);

  const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  let P = SHOT ? 1 : 0, mx = 0, my = 0, tx = 0, ty = 0, drag = 0, dragV = 0, visible = true, raf = 0, t0 = performance.now(), frames = 0, fpsT = t0;
  window.__komod = { fps: 0, set: (v) => { P = v; wake(); } };

  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const narrow = w / h < 1;
    const phone = w < 520;
    cam.fov = narrow ? 40 : 30; cam.position.set(narrow ? 3.2 : 3.1, narrow ? 2.2 : 1.95, narrow ? 4.9 : 4.4); cam.lookAt(phone ? .55 : 0, .72, 0); cam.updateProjectionMatrix();
  }
  new ResizeObserver(() => { layout(); wake(); }).observe(stage); layout();

  function frame(now) {
    raf = 0; const t = (now - t0) / 1000;
    tx += (mx - tx) * .06; ty += (my - ty) * .06; drag += dragV; dragV *= .92;
    const k = P * (SPAN + DUR);
    parts.forEach((q) => {
      const e = ease(Math.min(1, Math.max(0, (k - q.order) / DUR))), u = 1 - e;
      q.m.position.set(q.p.x + q.off.x * u, q.p.y + q.off.y * u + Math.sin(t * .9 + q.ph) * .035 * u, q.p.z + q.off.z * u);
      q.m.rotation.set(q.rot.x * u + Math.sin(t * .7 + q.ph) * .05 * u, q.rot.y * u, q.rot.z * u);
    });
    shadow.material.opacity = .35 + .65 * P;
    group.rotation.y = -.5 + P * .32 + tx * .35 + drag + (P < 1 && !SHOT ? Math.sin(t * .25) * .06 : 0);
    group.rotation.x = ty * .08;
    renderer.render(scene, cam);
    frames++; if (now - fpsT > 1000) { window.__komod.fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; }
    // спим, когда собрано и курсор не двигает модель
    const moving = Math.abs(mx - tx) + Math.abs(my - ty) + Math.abs(dragV) > .0008;
    if (visible && !d.hidden && (P < 1 || moving)) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && visible && !d.hidden) raf = requestAnimationFrame(frame); }
  new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; wake(); }).observe(stage);
  d.addEventListener("visibilitychange", wake);
  d.addEventListener("kit:still", () => { if (window.KIT && KIT.still) { cancelAnimationFrame(raf); raf = 0; visible = false; } else { visible = true; wake(); } });

  if (FINE.matches) stage.addEventListener("pointermove", (e) => { const q = stage.getBoundingClientRect(); mx = (e.clientX - q.left) / q.width - .5; my = (e.clientY - q.top) / q.height - .5; wake(); });
  // перетаскивание — повернуть изделие (мышь и касание по горизонтали)
  let lx = null;
  cv.addEventListener("pointerdown", (e) => { lx = e.clientX; });
  addEventListener("pointermove", (e) => { if (lx === null) return; dragV = (e.clientX - lx) * .0025; lx = e.clientX; wake(); }, { passive: true });
  addEventListener("pointerup", () => { lx = null; });

  stage.classList.add("gl-on");
  const set = (v) => { P = v; caption(v); wake(); };
  if (SHOT) { set(1); frame(performance.now()); window.__ready = true; return; }

  const G = window.gsap, ST = window.ScrollTrigger;
  if (G && ST) {
    const mm = G.matchMedia();
    mm.add("(min-width: 1101px)", () => {
      const st = ST.create({ trigger: ".hero", start: "top top", end: "+=" + Math.round(innerHeight * 1.3), pin: ".hero-pin", scrub: .8, onUpdate: (s) => set(s.progress) });
      set(st.progress); return () => st.kill();
    });
    mm.add("(max-width: 1100px)", () => {
      // без закрепления: собирается сама, когда сцена в кадре
      const o = { v: 0 }; let tw = null;
      const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !tw) tw = G.to(o, { v: 1, duration: 3.4, delay: 1.4, ease: "power1.inOut", onUpdate: () => set(o.v) }); }, { threshold: .4 });
      io.observe(stage); return () => { io.disconnect(); tw && tw.kill(); };
    });
    ST.sort(); ST.refresh();
  } else set(1);
  caption(P); wake();
}
