/* Нортгаз — 3D‑разрез пласта с двумя куполами (three.js). Слои пород собираются при входе, раздвигаются прокруткой,
   газоконденсатная залежь светится в сводах куполов, скважины видны «на просвет». Запасной кадр — img/hero3d.webp. */
import * as THREE from "../../kit/vendor/three.module.min.js";

const d = document, root = d.documentElement, hero = d.querySelector(".res3d"), box = d.querySelector(".g3");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
const weak = !FINE && (navigator.hardwareConcurrency || 4) <= 4 && !/[?&]force3d/.test(location.search);
function fallback() { root.classList.add("no3d"); }
let gl = null;
try { const c = d.createElement("canvas"); gl = c.getContext("webgl2") || c.getContext("webgl"); } catch (e) {}
if (!box || REDUCED || weak || !gl) fallback();
else if (d.readyState === "complete") later(); else addEventListener("load", later);
function later() { (window.requestIdleCallback || setTimeout)(start, { timeout: 600 }); }

function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  box.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x0a1324, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 6, 5); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xff8a5c, 1.1); rim.position.set(-5, 2, -4); scene.add(rim);

  const W = 3.2, Z0 = -1.9, Z1 = 0, NX = 80, NZ = 40;
  const dome = (x, z) => .95 * Math.exp(-((x + 1.3) ** 2 / 1.3 + (z + .12) ** 2 / 1.2)) + .78 * Math.exp(-((x - 1.45) ** 2 / 1.05 + (z + .05) ** 2 / 1));
  // слои сверху вниз: тундра, перекрытия, покрышка, залежь, подошва
  const L = [
    { y: 1.25, k: .1, c: 0xb9c6d8, n: "тундра" },
    { y: .86, k: .35, c: 0x55627a },
    { y: .5, k: .6, c: 0x33405a },
    { y: .18, k: .85, c: 0x46536c },
    { y: -.12, k: 1, c: 0x2a3550, n: "покрышка" },
    { y: -.32, k: 1, c: 0xf0592a, gas: true },
    { y: -.62, k: 1, c: 0x1c2740 },
    { y: -1.15, k: .7, c: 0x141d33 }
  ];
  const BOTTOM = -1.6;
  const top = (i, x, z) => i >= L.length ? BOTTOM : L[i].y + dome(x, z) * L[i].k;
  const col = new THREE.Color(), hot = new THREE.Color(0xffc49a), deep = new THREE.Color(0x5b8be8);

  function layer(i) {
    const pos = [], clr = [], idx = [];
    const base = new THREE.Color(L[i].c);
    const push = (x, y, z, shade) => {
      pos.push(x, y, z);
      col.copy(base);
      if (L[i].gas) { const h = dome(x, z) / .95; col.lerpColors(deep, base, Math.min(1, h * 1.6)).lerp(hot, Math.max(0, h - .55) * 1.4); }
      else col.multiplyScalar(shade);
      clr.push(col.r, col.g, col.b); return pos.length / 3 - 1;
    };
    // верхняя поверхность
    const g0 = pos.length / 3;
    for (let a = 0; a <= NZ; a++) for (let b = 0; b <= NX; b++) { const x = -W + 2 * W * b / NX, z = Z0 + (Z1 - Z0) * a / NZ; push(x, top(i, x, z), z, 1); }
    for (let a = 0; a < NZ; a++) for (let b = 0; b < NX; b++) { const p = g0 + a * (NX + 1) + b; idx.push(p, p + NX + 1, p + 1, p + 1, p + NX + 1, p + NX + 2); }
    // боковые стенки: полоса между кровлей слоя и кровлей следующего, с полосчатостью пород
    const wall = (pts, flip) => {
      const s = pos.length / 3;
      pts.forEach(([x, z], k) => {
        const yt = top(i, x, z), yb = top(i + 1, x, z) + .004, str = .82 + .1 * Math.sin(k * .9 + i * 2) ;
        push(x, yt, z, 1.08); push(x, yb, z, str);
      });
      for (let k = 0; k < pts.length - 1; k++) { const p = s + k * 2; flip ? idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3) : idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
    };
    const sx = n => Array.from({ length: n + 1 }, (_, k) => -W + 2 * W * k / n), sz = n => Array.from({ length: n + 1 }, (_, k) => Z0 + (Z1 - Z0) * k / n);
    wall(sx(NX).map(x => [x, Z1]), false);
    wall(sx(NX).map(x => [x, Z0]), true);
    wall(sz(NZ).map(z => [W, z]), true);
    wall(sz(NZ).map(z => [-W, z]), false);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(clr, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const m = L[i].gas ? new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, side: THREE.DoubleSide, flatShading: i === 0 });
    return new THREE.Mesh(g, m);
  }
  const block = new THREE.Group(); scene.add(block);
  const layers = L.map((_, i) => { const m = layer(i); block.add(m); return m; });

  // кромки разреза: тонкие светлые линии по кровлям на передней и правой стенке
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xe9eef5, transparent: true, opacity: .35 });
  L.forEach((_, i) => {
    const p = []; for (let b = 0; b <= NX; b++) { const x = -W + 2 * W * b / NX; p.push(new THREE.Vector3(x, top(i, x, Z1) + .003, Z1 + .002)); }
    for (let a = NZ; a >= 0; a--) { const z = Z0 + (Z1 - Z0) * a / NZ; p.push(new THREE.Vector3(W + .002, top(i, W, z) + .003, z)); }
    layers[i].add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), edgeMat));
  });

  // скважины в сводах куполов: «на просвет» до залежи + вышка и факел над тундрой
  const crests = [[-1.3, -.12, "Западный купол"], [1.45, -.05, "Восточный купол"]];
  const wellMat = new THREE.MeshBasicMaterial({ color: 0xffd2b8, transparent: true, opacity: .75, depthTest: false });
  const rigMat = new THREE.MeshStandardMaterial({ color: 0xdfe6f0, roughness: .5, metalness: .4 });
  const flameTex = (() => { const c = d.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,230,200,1)"); g.addColorStop(.3, "rgba(255,140,80,.9)"); g.addColorStop(1, "rgba(240,89,42,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const flames = [], anchors = [];
  crests.forEach(([x, z]) => {
    const yS = top(0, x, z), yG = top(5, x, z);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, yS - yG, 8), wellMat); w.position.set(x, (yS + yG) / 2, z); w.renderOrder = 5; layers[0].add(w);
    const rig = new THREE.Mesh(new THREE.CylinderGeometry(.03, .09, .62, 4, 1, true), rigMat); rig.position.set(x, yS + .31, z); layers[0].add(rig);
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    f.position.set(x, yS + .7, z); f.scale.setScalar(.34); layers[0].add(f); flames.push(f);
    anchors.push({ v: new THREE.Vector3(x, (top(5, x, Z1) + top(6, x, Z1)) / 2, Z1 + .02), layer: layers[5] });
  });

  // HTML‑подписи, привязанные к 3D
  const tags = [...d.querySelectorAll(".g3-tag")];
  const tmp = new THREE.Vector3();

  // состояние: вход (сборка слоёв), курсор, прокрутка
  let tx = 0, ty = 0, mx = 0, my = 0, sep = 0, t0 = performance.now(), visible = false, running = false, sp = 0;
  const introDur = 2200;
  function size() {
    const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h;
    const narrow = w < 700; cam.fov = narrow ? 40 : 31; cam.position.set(narrow ? 1.2 : 1.8, narrow ? 3.4 : 2.6, narrow ? 12.5 : 10.2); cam.lookAt(0, narrow ? -.1 : .5, -.9); cam.updateProjectionMatrix();
  }
  size(); addEventListener("resize", size);
  hero.addEventListener("pointermove", e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; wake(); });
  addEventListener("scroll", () => { const rc = hero.getBoundingClientRect(); sp = Math.min(1, Math.max(0, (innerHeight * .5 - rc.top) / rc.height)); wake(); }, { passive: true });
  let first = true; new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible && first) { first = false; t0 = performance.now(); } wake(); }, { rootMargin: "100px 0px" }).observe(hero);
  d.addEventListener("visibilitychange", wake); d.addEventListener("kit:still", wake);

  let fpsN = 0, fpsT = performance.now(), probe = 0, dead = false; window.__ng3d = { fps: 0, snap() { render(performance.now()); return renderer.domElement.toDataURL("image/png"); } };
  function render(now) {
    const t = (now - t0) / 1000;
    const pr = Math.min(1, Math.max(0, (now - t0) / introDur)), e = 1 - Math.pow(1 - pr, 3);
    mx += (tx - mx) * .06; my += (ty - my) * .06;
    sep = sp * .34 + (1 - e) * .9;
    layers.forEach((m, i) => { m.position.y = (L.length - i) * sep * .22 - (1 - e) * .4; });
    block.rotation.y = -.18 + mx * .5 + Math.sin(t * .18) * .06 + sp * .7 + (1 - e) * .9;
    block.rotation.x = my * .12 + sp * .12;
    flames.forEach((f, i) => f.scale.setScalar(.3 + Math.sin(t * 7 + i * 2) * .03 + Math.sin(t * 13 + i) * .02));
    renderer.render(scene, cam);
    // подписи
    tags.forEach((el, i) => { const a = anchors[i]; if (!a) return; tmp.copy(a.v); a.layer.localToWorld(tmp); tmp.project(cam);
      const x = (tmp.x * .5 + .5) * box.clientWidth, y = (-tmp.y * .5 + .5) * box.clientHeight; el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; });
    fpsN++; if (now - fpsT > 1000) { window.__ng3d.fps = Math.round(fpsN * 1000 / (now - fpsT)); fpsN = 0; fpsT = now; if (++probe === 3 && window.__ng3d.fps < 24 && !/force3d/.test(location.search)) { dead = true; renderer.dispose(); renderer.domElement.remove(); root.classList.remove("has3d"); fallback(); } }
  }
  function loop(now) {
    if (dead || !visible || d.hidden || (window.KIT && KIT.still)) { running = false; return; }
    render(now); requestAnimationFrame(loop);
  }
  function wake() { if (!dead && !running && visible && !d.hidden && !(window.KIT && KIT.still)) { running = true; fpsN = 0; fpsT = performance.now(); requestAnimationFrame(loop); } }
  root.classList.add("has3d");
  const go = () => wake();
  go();
}
