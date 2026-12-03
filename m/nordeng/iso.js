/* Изометрия куста скважины в разрезе (three.js). Слои строятся по p ∈ [0;1]:
   0–.30 пласты · .30–.45 ствол и устье · .45–.60 РСУ · .60–.80 цистерна · .80–1 рукав и жидкость глушения.
   Рендер только при изменениях; вне экрана и на скрытой вкладке — пауза. Без WebGL / reduced / слабый телефон — картинка iso.webp. */
import * as THREE from "../../kit/vendor/three.module.min.js";

const box = document.querySelector("[data-iso]");
const legend = [...document.querySelectorAll(".iso-leg li")];
const R = [[0, .3], [.3, .45], [.45, .6], [.6, .8], [.8, 1]];
const cl = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => 1 - Math.pow(1 - t, 3);
function leg(p) { legend.forEach((li, i) => li.classList.toggle("on", p >= R[i][0] + .02 || p >= .999)); }

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const weak = matchMedia("(pointer:coarse)").matches && ((navigator.deviceMemory || 4) < 4 || (navigator.hardwareConcurrency || 4) < 4);
let target = typeof window.NE_P === "number" ? window.NE_P : 0;
window.NE_ISO = { set(p) { target = p; leg(p); kick(); } };
leg(target);
let kick = () => {};

if (box && !reduced && !weak && !new URLSearchParams(location.search).has("noiso")) init();
else leg(1);

function init() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); }
  catch (e) { leg(1); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  box.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-5, 5, 5, -5, .1, 100);
  cam.position.set(10, 8.6, 10); cam.lookAt(0, -1.1, 0);
  scene.add(new THREE.HemisphereLight(0xdfe7f0, 0x15181d, 1.25));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(4, 10, 2.5); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xff8a3d, .55); rim.position.set(-6, 2, 6); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xe6ebf0, transparent: true, opacity: .35 });
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, metalness: .05, transparent: true }, o));
  function boxMesh(w, h, d, m, x, y, z, edges = true) {
    const g = new THREE.BoxGeometry(w, h, d), mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z);
    if (edges) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat.clone()); mesh.add(e); }
    return mesh;
  }
  /* L-образный пласт: передняя четверть вырезана, ствол в углу разреза */
  function slab(y, h, color) {
    const g = new THREE.Group(), m = mat(color);
    g.add(boxMesh(6, h, 3, m, 0, 0, -1.5));
    g.add(boxMesh(3, h, 3, m, -1.5, 0, 1.5));
    g.position.y = y; g.userData.y = y; return g;
  }
  const L0 = [slab(-2.7, 1.0, 0x8a5a2b), slab(-1.5, 1.4, 0x4a4238), slab(-.4, .8, 0x343a43)];
  const snow = boxMesh(6, .08, 3, mat(0xf1f3f4), 0, .44, -1.5, false); L0[2].add(snow);
  L0[2].add(boxMesh(3, .08, 3, mat(0xf1f3f4), -1.5, .44, 1.5, false));
  L0.forEach((s) => world.add(s));

  /* ствол: обсадная колонна, устье, интервал перфорации */
  const L1 = new THREE.Group();
  const casing = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, 3.5, 28, 1, true), mat(0xcfd6dd, { side: THREE.DoubleSide, metalness: .6, roughness: .35 }));
  casing.position.y = -1.45; casing.userData.op = .32; casing.material.depthWrite = false; casing.renderOrder = 2; L1.add(casing);
  const head = new THREE.Group(); head.position.y = .3;
  head.add(boxMesh(.6, .28, .6, mat(0x9aa4ae, { metalness: .5, roughness: .4 }), 0, 0, 0));
  head.add(boxMesh(.36, .5, .36, mat(0xff6a13), 0, .38, 0));
  const valve = new THREE.Mesh(new THREE.TorusGeometry(.2, .05, 8, 20), mat(0xe6ebf0, { metalness: .6 })); valve.position.y = .72; valve.rotation.x = Math.PI / 2; head.add(valve);
  L1.add(head);
  const perf = new THREE.Mesh(new THREE.TorusGeometry(.42, .03, 6, 32), mat(0xffb27f, { emissive: 0xff6a13, emissiveIntensity: .6 }));
  perf.rotation.x = Math.PI / 2; perf.position.y = -2.75; L1.add(perf);
  world.add(L1);

  /* РСУ: корпус и три вертикальные ёмкости */
  const L2 = new THREE.Group();
  L2.add(boxMesh(1.9, .7, 1.1, mat(0x2f55d4), -1.75, .83, -2.1));
  [-2.45, -1.75, -1.05].forEach((x) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.27, .27, 1.5, 24), mat(0xdfe6ee, { metalness: .3, roughness: .5 }));
    t.position.set(x, 1.23, -1.15); L2.add(t);
  });
  world.add(L2);

  /* автоцистерна: подъезжает справа */
  const L3 = new THREE.Group();
  L3.add(boxMesh(1.9, .16, .62, mat(0x1d2026), 0, .62, 0));
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1.2, 24), mat(0xffcf3f, { roughness: .45 }));
  tank.rotation.z = Math.PI / 2; tank.position.set(-.3, 1.0, 0); L3.add(tank);
  L3.add(boxMesh(.5, .62, .62, mat(0xff6a13), .7, 1.0, 0));
  [-.7, -.2, .7].forEach((x) => [.33, -.33].forEach((z) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .1, 16), mat(0x14161a)); w.rotation.x = Math.PI / 2; w.position.set(x, .62, z); L3.add(w);
  }));
  L3.userData.x = 1.7; L3.position.set(1.7, 0, -1.2); L3.rotation.y = Math.PI;
  world.add(L3);

  /* рукав от цистерны к устью + жидкости в стволе */
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(1.15, .9, -1.2), new THREE.Vector3(.9, .5, -.6), new THREE.Vector3(.4, .45, -.1), new THREE.Vector3(.18, .62, 0)]);
  const hoseG = new THREE.TubeGeometry(curve, 40, .05, 8, false);
  const hose = new THREE.Mesh(hoseG, mat(0xff6a13)); world.add(hose);
  const fluidH = 3.15;
  const block = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1, 24), mat(0xff8a3d, { emissive: 0xff6a13, emissiveIntensity: .35 }));
  const kill = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, 1, 24), mat(0x2f55d4, { emissive: 0x2f55d4, emissiveIntensity: .35 }));
  world.add(block, kill);

  function setOp(obj, o) { obj.traverse((n) => { if (n.material) { n.material.opacity = (n.isLineSegments ? .35 : (n.userData.op || 1)) * o; n.visible = o > .01; } }); }

  let p = -1;
  function apply(v) {
    L0.forEach((s, i) => { const t = ease(cl((v - i * .09) / .14)); s.position.y = s.userData.y + (1 - t) * 3; setOp(s, t); });
    const t1 = ease(cl((v - .3) / .15)); L1.position.y = (1 - t1) * 4; setOp(L1, t1);
    const t2 = ease(cl((v - .45) / .15)); L2.scale.set(1, Math.max(.001, t2), 1); setOp(L2, t2);
    const t3 = ease(cl((v - .6) / .2)); L3.position.x = L3.userData.x + (1 - t3) * 4; setOp(L3, t3);
    const t4 = cl((v - .8) / .2);
    hoseG.setDrawRange(0, Math.floor(hoseG.index.count * cl(t4 * 2.5) / 3) * 3); hose.visible = t4 > 0;
    const bh = .55 * cl(t4 * 2.2), kh = (fluidH - .55) * ease(cl(t4 * 1.6 - .5));
    block.visible = bh > .01; block.scale.y = Math.max(.001, bh); block.position.y = -3.15 + bh / 2;
    kill.visible = kh > .01; kill.scale.y = Math.max(.001, kh); kill.position.y = -3.15 + .55 + kh / 2;
    perf.material.emissiveIntensity = .4 + 1.2 * cl(t4 * 2) * (1 - cl(t4 * 1.6 - .5));
  }

  let W = 0, H = 0;
  function size() {
    const r = box.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false);
    const half = 4.9, a = W / H;
    if (a >= 1) { cam.top = half; cam.bottom = -half; cam.left = -half * a; cam.right = half * a; }
    else { cam.left = -half; cam.right = half; cam.top = half / a; cam.bottom = -half / a; }
    cam.updateProjectionMatrix(); dirty = true; kick();
  }

  let mx = 0, my = 0, rx = 0, ry = 0, dirty = true, id = 0, vis = true;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (fine) addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; kick(); }, { passive: true });

  function frame() {
    id = 0;
    const np = p < 0 ? target : p + (target - p) * .12;
    const nrx = rx + (mx * .32 - rx) * .08, nry = ry + (my * .1 - ry) * .08;
    const moving = Math.abs(np - p) > .0004 || Math.abs(nrx - rx) > .0003 || Math.abs(nry - ry) > .0003;
    if (moving || dirty) {
      p = Math.abs(target - np) < .0004 ? target : np; rx = nrx; ry = nry;
      apply(p); world.rotation.y = rx; world.rotation.x = ry;
      renderer.render(scene, cam); dirty = false;
      window.NE_ISO.frames = (window.NE_ISO.frames || 0) + 1;
    }
    if (moving) kick();
  }
  kick = () => { if (!id && vis && !document.hidden) id = requestAnimationFrame(frame); };
  new IntersectionObserver((es) => { vis = es[es.length - 1].isIntersecting; kick(); }).observe(box);
  document.addEventListener("visibilitychange", kick);
  new ResizeObserver(size).observe(box);
  size();
  box.classList.add("gl");
  window.NE_ISO.ready = true;
}
