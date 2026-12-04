/* Путь к горизонту: шпалы укладываются по прокрутке (window.BSM.p 0..1), рельсы тянутся следом.
   Запасной кадр (img/hero-still.webp) — без WebGL и при reduced motion. */
import * as THREE from "../../kit/vendor/three.module.min.js";

const hero = document.querySelector(".hero"), canvas = document.querySelector(".track");
const RM = matchMedia("(prefers-reduced-motion: reduce)"), NARROW = matchMedia("(max-width:900px)");
const FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
const BSM = window.BSM || (window.BSM = { p: 0 });

function fallback() { hero.classList.add("static"); }
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); }
catch (e) { renderer = null; }
if (!renderer || RM.matches) fallback();
RM.addEventListener && RM.addEventListener("change", () => { if (RM.matches) fallback(); else if (renderer) { hero.classList.remove("static"); kick(); } });

if (renderer) {
  renderer.setClearColor(0x000000, 0);
  let visible = true, id = 0, frames = 0, fpsT = 0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x8a7268, 14, 150);

  /* камера: горизонт на --hz высоты экрана (56 %, на телефоне 52 %), как в CSS */
  const FOV = 46;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 400);
  let pitch = 0;
  camera.position.set(0, 1.55, 4);
  camera.rotation.order = "YXZ";

  scene.add(new THREE.HemisphereLight(0xa9b3cc, 0x2a221d, 1.1));
  const sun = new THREE.DirectionalLight(0xffd7a3, 2.6); sun.position.set(0, 3, -60); scene.add(sun);
  const fill = new THREE.DirectionalLight(0x8fa0c0, .5); fill.position.set(-4, 8, 10); scene.add(fill);

  const START = 6, LEN = 260;
  /* балластная призма — фактура щебня с их сайта */
  const tex = new THREE.TextureLoader().load("img/gravel.jpg", () => kick());
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1.6, 150); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(4.6, LEN), new THREE.MeshStandardMaterial({ map: tex, color: 0x9a948c, roughness: 1 }));
  bed.rotation.x = -Math.PI / 2; bed.position.set(0, 0, START - LEN / 2); scene.add(bed);
  const slopeMat = new THREE.MeshStandardMaterial({ map: tex, color: 0x4a443e, roughness: 1 });
  const ZAX = new THREE.Vector3(0, 0, 1);
  [-1, 1].forEach(s => { const m = new THREE.Mesh(new THREE.PlaneGeometry(7, LEN), slopeMat); m.rotation.x = -Math.PI / 2; m.rotateOnWorldAxis(ZAX, -s * 0.55); m.position.set(s * (2.3 + 3.5 * Math.cos(0.55)), -3.5 * Math.sin(0.55), START - LEN / 2); scene.add(m); });

  /* шпалы */
  const N = 360, STEP = 0.62;
  const sleeperGeo = new THREE.BoxGeometry(2.7, 0.15, 0.27);
  const sleepers = new THREE.InstancedMesh(sleeperGeo, new THREE.MeshStandardMaterial({ color: 0xa29d94, roughness: .85 }), N);
  sleepers.instanceMatrix.setUsage(THREE.DynamicDrawUsage); sleepers.frustumCulled = false; scene.add(sleepers);
  const dummy = new THREE.Object3D();

  /* рельсы и их освещённые головки */
  const railMat = new THREE.MeshStandardMaterial({ color: 0x8e959c, metalness: .55, roughness: .38 });
  const headMat = new THREE.MeshBasicMaterial({ color: 0xf6dcb4 });
  const rails = [];
  [-0.76, 0.76].forEach(x => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, 1), railMat); r.position.set(x, 0.15, 0); scene.add(r);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 1), headMat); h.position.set(x, 0.232, 0); scene.add(h);
    rails.push(r, h);
  });

  /* опоры контактной сети */
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x3b3e43, roughness: .7, metalness: .3 });
  const masts = [];
  for (let z = START - 28; z > START - LEN; z -= 15) {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.4, 6), mastMat); post.position.set(3.1, 3.2, 0); g.add(post);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 0.05), mastMat); arm.position.set(1.7, 5.9, 0); g.add(arm);
    g.position.z = z; g.userData.z = z; g.scale.y = 0.001; scene.add(g); masts.push(g);
  }


  /* пикетные столбики с годами — проезжаем их по мере прокрутки */
  const PK = [[0, "1974"], [.16, "1975"], [.33, "1989"], [.5, "2006"], [.67, "2014"], [.84, "2026"]], TRAVEL = 70;
  function postTex(year) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 256; const x = c.getContext("2d");
    x.fillStyle = "#f1efea"; x.fillRect(0, 0, 128, 256); x.fillStyle = "#15181c"; for (let i = 0; i < 4; i++) x.fillRect(0, 128 + i * 32, 128, 16);
    x.fillStyle = "#d02a1f"; x.fillRect(0, 0, 128, 112); x.fillStyle = "#fff"; x.font = "600 50px Oswald, Arial Narrow, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(year, 64, 58);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const posts = [];
  function makePosts() {
    posts.forEach(p => scene.remove(p)); posts.length = 0;
    PK.forEach(([p, y], i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.3, 0.16), new THREE.MeshStandardMaterial({ map: postTex(y), roughness: .8 }));
      m.position.set(i % 2 ? 2.55 : -2.55, 0.65, 4 - TRAVEL * p - 9); m.rotation.y = i % 2 ? -0.35 : 0.35; scene.add(m); posts.push(m);
    });
    kick();
  }
  makePosts(); if (document.fonts) document.fonts.load("600 50px Oswald").then(makePosts).catch(() => {});

  /* пылинки в лучах рассвета (≤ 60, только компьютер) */
  let dust = null;
  if (FINE) {
    const n = 60, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 9; pos[i * 3 + 1] = Math.random() * 4 + .3; pos[i * 3 + 2] = -Math.random() * 30; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    dust = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffd9a8, size: .035, transparent: true, opacity: .7, depthWrite: false }));
    scene.add(dust);
  }

  /* состояние */
  let lay = 0, layTo = 0.45, shown = 0, mx = 0, my = 0, cmx = 0, cmy = 0, t0 = performance.now(), introDone = false, camZ = 4;
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  function update(now) {
    /* вход: укладка первых 45 % пути за 2,6 с, потом прокрутка (или кнопка пикета на телефоне) ведёт дальше */
    const it = Math.min(1, Math.max(0, (now - t0 - 700) / 2600));
    const introLay = 0.45 * easeOut(it); if (it >= 1) introDone = true;
    if (BSM.target != null && !hero.classList.contains("static") && NARROW.matches) { BSM.p += (BSM.target - BSM.p) * .06; if (Math.abs(BSM.target - BSM.p) < .001) { BSM.p = BSM.target; BSM.target = null; } }
    const p = BSM.p || 0;
    layTo = Math.max(introLay, 0.45 + 0.55 * p);
    lay += (layTo - lay) * .12;
    const n = lay * N;
    for (let i = 0; i < N; i++) {
      const t = Math.min(1, Math.max(0, n - i));
      if (t <= 0) { dummy.scale.setScalar(0.0001); dummy.position.set(0, -5, 0); }
      else { const e = easeOut(t); dummy.scale.setScalar(1); dummy.position.set(0, 0.075 + (1 - e) * 1.6, START - 2 - i * STEP); dummy.rotation.set(0, (1 - e) * 0.5, (1 - e) * 0.08); }
      dummy.updateMatrix(); sleepers.setMatrixAt(i, dummy.matrix);
    }
    sleepers.instanceMatrix.needsUpdate = true;
    const L = Math.max(0.01, (n - 4) * STEP);
    rails.forEach(r => { r.scale.z = L; r.position.z = START - 2 - L / 2; });

    masts.forEach(m => { const on = (START - 2 - m.userData.z) < L; m.scale.y += ((on ? 1 : 0.001) - m.scale.y) * .15; });
    /* камера едет по уложенному пути, слегка следует за курсором */
    camZ += ((4 - TRAVEL * p) - camZ) * .12;
    cmx += (mx - cmx) * .05; cmy += (my - cmy) * .05;
    camera.position.set(cmx * .35, 1.55 + cmy * .12, camZ);
    camera.rotation.set(pitch - cmy * .015, -cmx * .03, 0);
    if (dust) { const a = dust.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) + .0025, x = a.getX(i) + Math.sin(now / 2000 + i) * .002; if (y > 4.5) y = .3; a.setY(i, y); a.setX(i, x); } a.needsUpdate = true; dust.position.z = camZ - 4; }
    return Math.abs(layTo - lay) > .0005 || Math.abs(mx - cmx) > .001 || Math.abs(my - cmy) > .001 || Math.abs((4 - TRAVEL * p) - camZ) > .01 || !introDone || BSM.target != null;
  }

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, NARROW.matches ? 1.5 : 1.75));
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w / h < .8 ? 54 : FOV; camera.updateProjectionMatrix();
    const HZ = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hz")) || 56) / 100;
    pitch = Math.atan((2 * HZ - 1) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    kick();
  }
  addEventListener("resize", size);

  frames = 0; fpsT = performance.now();
  window.BSM.fps = 0;
  function loop(now) {
    id = 0;
    if (!visible || document.hidden || hero.classList.contains("static") || (window.KIT && KIT.still)) return;
    const busy = update(now);
    renderer.render(scene, camera);
    frames++; if (now - fpsT > 1000) { window.BSM.fps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; }
    if (busy || dust) id = requestAnimationFrame(loop);
  }
  function kick() { if (!id && renderer) id = requestAnimationFrame(loop); }
  window.BSM.kick = kick;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) kick(); }).observe(hero);
  document.addEventListener("visibilitychange", kick);
  document.addEventListener("kit:still", kick);
  addEventListener("scroll", kick, { passive: true });
  if (FINE) addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; kick(); }, { passive: true });
  hero.querySelectorAll(".pk-nav button").forEach(b => b.addEventListener("click", kick));
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); fallback(); });
  size();
}
