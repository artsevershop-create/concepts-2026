/* Hero: 3D-каскад из четырёх домов (схема-иллюстрация «от 9 до 19 этажей»). Дом строится этаж за этажом,
   наведение/касание/кнопки подсвечивают этаж и окна его квартир. Без WebGL, при reduced motion и на телефоне — фото. */
import * as THREE from "../../kit/vendor/three.module.min.js";

const d = document, hero = d.querySelector(".hero"), host = d.querySelector(".hero-3d");
const tip = d.querySelector(".h3d-tip"), out = d.querySelector(".h3d-out");
const RM = matchMedia("(prefers-reduced-motion: reduce)"), NARROW = matchMedia("(max-width: 900px)");
function canGL() { try { const c = d.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }

if (host && !RM.matches && !NARROW.matches && canGL()) init();

function init() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  hero.classList.add("has3d");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0f1d19, 20, 44);
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const rig = new THREE.Group(); scene.add(rig);
  scene.add(new THREE.HemisphereLight(0xcfe0f0, 0x0f1d19, 1.1));
  const sun = new THREE.DirectionalLight(0xffd2a0, 2.4); sun.position.set(-7, 11, 9); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xa8d5b8, 1.1); rim.position.set(9, 5, -7); scene.add(rim);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ color: 0x13241e, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; rig.add(ground);

  // каскад: этажность секций условная, известен только диапазон 9–19
  const SECT = [{ n: 9, c: 0x9a4331 }, { n: 13, c: 0xcfcbc3 }, { n: 16, c: 0x9a4331 }, { n: 19, c: 0xcfcbc3 }];
  const FH = .34, W = 2.1, DP = 2.3, X0 = -((SECT.length - 1) * W) / 2;
  const slabMat = new THREE.MeshStandardMaterial({ color: 0xece8df, roughness: .8 });
  const slabGeo = new THREE.BoxGeometry(W + .06, .045, DP + .06);
  const winGeo = new THREE.BoxGeometry(.2, .2, .02);
  const C_OFF = new THREE.Color(0x1b2629), C_ON = new THREE.Color(0xd9a467), C_HI = new THREE.Color(0xc9f5d8);
  const floors = [], sects = [], pick = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const boxGeo = new THREE.BoxGeometry(W, FH - .045, DP), HI = new THREE.Color(0x8fd0aa);
  SECT.forEach((s, si) => {
    const g = new THREE.Group(); g.position.set(X0 + si * W, 0, si % 2 ? -.35 : 0); rig.add(g);
    const base = new THREE.Color(s.c);
    const body = new THREE.InstancedMesh(boxGeo, new THREE.MeshStandardMaterial({ roughness: .85 }), s.n);
    const slabs = new THREE.InstancedMesh(slabGeo, slabMat, s.n);
    const perFloor = 10; // 6 окон на фасаде + 4 на торце
    const wins = new THREE.InstancedMesh(winGeo, new THREE.MeshBasicMaterial({ toneMapped: false }), s.n * perFloor);
    g.add(body, slabs, wins); body.userData.si = si; pick.push(body);
    for (let f = 0; f < s.n; f++) {
      const y = f * FH;
      m4.makeTranslation(0, y + FH / 2, 0); body.setMatrixAt(f, m4); body.setColorAt(f, base);
      m4.makeTranslation(0, y + FH - .02, 0); slabs.setMatrixAt(f, m4);
      const ids = [];
      for (let k = 0; k < 6; k++) { const i = f * perFloor + k; v.set(-W / 2 + .22 + k * ((W - .44) / 5), y + FH / 2, DP / 2 + .012); m4.compose(v, q.identity(), one); wins.setMatrixAt(i, m4); ids.push(i); }
      for (let k = 0; k < 4; k++) {
        const j = f * perFloor + 6 + k; v.set(W / 2 + .012, y + FH / 2, -DP / 2 + .32 + k * ((DP - .64) / 3));
        m4.compose(v, q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), one); wins.setMatrixAt(j, m4); ids.push(j);
      }
      const lit = ids.map(() => rnd() < .2);
      ids.forEach((i, n) => wins.setColorAt(i, lit[n] ? C_ON : C_OFF));
      floors.push({ body, base, wins, ids, lit, si, f, n: s.n });
    }
    body.instanceColor.needsUpdate = true; wins.instanceColor.needsUpdate = true;
    sects.push({ g, n: s.n, floors: floors.filter((x) => x.si === si) });
    g.scale.y = .001;
  });

  // подсветка этажа: цвет экземпляра этажа и его окон
  let cur = null;
  function paint(fl, on) {
    fl.body.setColorAt(fl.f, on ? HI : fl.base); fl.body.instanceColor.needsUpdate = true;
    fl.ids.forEach((i, n) => fl.wins.setColorAt(i, on ? C_HI : fl.lit[n] ? C_ON : C_OFF)); fl.wins.instanceColor.needsUpdate = true;
  }
  function select(fl) {
    if (cur === fl) return;
    if (cur) paint(cur, false);
    cur = fl;
    if (fl) { paint(fl, true); out.textContent = "Этаж " + (fl.f + 1) + " из " + fl.n; }
    wake();
  }
  // кнопки и стрелки
  let si = 3, fi = 11;
  function keySel() { const s = sects[si]; fi = Math.max(0, Math.min(s.n - 1, fi)); select(s.floors[fi], true); }
  d.querySelectorAll(".h3d-ctrl [data-f]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.f; if (k === "up") fi++; if (k === "down") fi--; if (k === "left") si = (si + 3) % 4; if (k === "right") si = (si + 1) % 4; keySel();
  }));
  // наведение и касание
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let pend = null;
  host.addEventListener("pointermove", (e) => { pend = e; wake(); });
  host.addEventListener("pointerleave", () => { pend = null; tip.classList.remove("on"); });
  host.addEventListener("click", () => { if (cur) { const t = d.querySelector("#pick"); if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(t); else t.scrollIntoView({ behavior: "smooth" }); } });
  function hover() {
    if (!pend) return; const e = pend; pend = null;
    const r = host.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(pt, cam); const hit = ray.intersectObjects(pick, false)[0];
    if (hit) {
      const fl = sects[hit.object.userData.si].floors[hit.instanceId]; si = fl.si; fi = fl.f; select(fl);
      tip.innerHTML = "<b>Этаж " + (fl.f + 1) + " из " + fl.n + "</b>Нажмите — подберём квартиру";
      tip.style.transform = "translate(" + (e.clientX - hero.getBoundingClientRect().left + 30) + "px," + (e.clientY - hero.getBoundingClientRect().top + 22) + "px)";
      tip.classList.add("on"); host.style.cursor = "pointer";
    } else { tip.classList.remove("on"); host.style.cursor = ""; }
  }

  // размер и камера
  function size() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    const far = w / h < 1.2 ? 21 : 17.5; cam.position.set(far * .5, far * .42, far * .82); cam.lookAt(0, 2.6, 0); cam.updateProjectionMatrix(); wake();
  }
  new ResizeObserver(size).observe(host);

  // цикл: живёт, пока hero виден и вкладка активна
  let mx = 0, my = 0, tmx = 0, tmy = 0, vis = true, id = 0, t0 = performance.now(), last = t0;
  addEventListener("pointermove", (e) => { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; }, { passive: true });
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; wake(); }).observe(hero);
  d.addEventListener("visibilitychange", wake);
  function wake() { if (!id && vis && !d.hidden && !(window.KIT && KIT.still)) { last = performance.now(); id = requestAnimationFrame(loop); } }
  d.addEventListener("kit:still", wake);
  const intro = 2.6, ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  let fps = [];
  function loop(now) {
    id = 0; if (!vis || d.hidden || (window.KIT && KIT.still)) return;
    const t = (now - t0) / 1000; fps.push(now); if (fps.length > 120) fps.shift();
    sects.forEach((s, i) => { s.g.scale.y = Math.max(.001, ease((t - .6 - i * .28) / 1.5)); });
    mx += (tmx - mx) * .06; my += (tmy - my) * .06;
    const sc = Math.min(1, scrollY / innerHeight);
    rig.rotation.y = -.42 + Math.sin(t * .12) * .07 + mx * .22 + sc * .5;
    rig.position.y = -my * .25 - sc * 1.2;
    hover(); renderer.render(scene, cam);
    if (t > intro && !cur) keySel();
    id = requestAnimationFrame(loop);
  }
  window.__h3dFps = () => fps.length > 1 ? Math.round((fps.length - 1) / ((fps[fps.length - 1] - fps[0]) / 1000)) : 0;
  size(); wake();

  // живое переключение: reduced motion или узкий экран — показываем фото
  const off = () => { if (RM.matches || NARROW.matches) { hero.classList.remove("has3d"); vis = false; } else { hero.classList.add("has3d"); vis = true; size(); } };
  RM.addEventListener("change", off); NARROW.addEventListener("change", off);
}
