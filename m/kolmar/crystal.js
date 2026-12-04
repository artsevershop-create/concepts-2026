/* Чёрный кристалл: low-poly кусок угля в центре первого экрана. По прокрутке секции .cx он распадается
   на 7 граней-осколков, активная грань поворачивается к зрителю, слева — её цифра (из «Ключевых цифр»).
   Ручное управление: кнопки «назад/дальше», точки, стрелки клавиатуры. Запасной кадр img/crystal.webp —
   без WebGL и при reduced motion (тогда цифры показываются сеткой). */
import * as THREE from "../../kit/vendor/three.module.min.js";

const sec = document.querySelector(".cx"), stage = sec.querySelector(".cx-stage"), canvas = sec.querySelector(".cx-gl");
const facts = [...sec.querySelectorAll(".fact")], N = facts.length;
const dotsBox = sec.querySelector(".fc-dots"), numEl = sec.querySelector(".fc-num");
const link = sec.querySelector(".cx-link"), ln = link.querySelector("line"), lc = link.querySelector("circle");
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

dotsBox.innerHTML = facts.map(() => "<i></i>").join("");
const dots = [...dotsBox.children];

/* --- раскладка прокрутки (общая и для статики) --- */
const P_FACTS = .17, P_SPAN = .79;
function pOf() { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }
function yFor(i) { const r = sec.getBoundingClientRect(), top = scrollY + r.top; return top + (P_FACTS + (i + .5) / N * P_SPAN) * (r.height - innerHeight); }
let idx = -1, factsOn = false;
function setIdx(i) {
  if (i === idx) return; idx = i;
  facts.forEach((f, k) => f.classList.toggle("is-on", k === i));
  dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
  numEl.textContent = (i + 1) + " / " + N;
}
function go(i) {
  i = (i + N) % N; const y = yFor(i);
  if (window.KIT && KIT.lenis) KIT.lenis.scrollTo(y, { duration: 1.1 }); else scrollTo({ top: y, behavior: RM.matches ? "auto" : "smooth" });
}
sec.querySelector(".fc-prev").addEventListener("click", () => go(Math.max(0, idx) - 1));
sec.querySelector(".fc-next").addEventListener("click", () => go(Math.max(0, idx) + 1));
sec.querySelector(".facts-ctl").addEventListener("keydown", e => {
  if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
});

let renderer = null;
try { const t = document.createElement("canvas"); if (t.getContext("webgl2") || t.getContext("webgl")) renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { renderer = null; }
window.KOL_GL = !!renderer;

function setStatic(on) {
  sec.classList.toggle("static", on);
  if (on) { facts.forEach(f => f.classList.add("is-on")); sec.classList.remove("facts-on"); }
  else { idx = -1; facts.forEach(f => f.classList.remove("is-on")); }
  document.dispatchEvent(new Event("kol:layout"));
}
if (!renderer || RM.matches) setStatic(true);

if (renderer) {
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 50); camera.position.set(0, 0, 5.4);

  /* окружение для отражений: тёмная «студия» с софтбоксами — холодные полосы, красная полоса снизу, точечные блики */
  (function env() {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const g = cv.getContext("2d");
    g.fillStyle = "#050508"; g.fillRect(0, 0, 512, 256);
    const band = (y, h, c, a) => { const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(.5, c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(0, y - h, 512, h * 2); g.globalAlpha = 1; };
    band(56, 40, "#cfd6ff", 1); band(118, 26, "#6f7bbb", .9); band(150, 20, "#2c3157", 1); band(200, 30, "#e1142b", .95); band(236, 18, "#4a5290", .9);
    const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    box(30, 22, 110, 54, "#ffffff"); box(280, 14, 160, 40, "#eef1ff"); box(180, 132, 90, 30, "#9aa6d6"); box(400, 176, 90, 34, "#ff4d5e"); box(90, 120, 60, 26, "#b7c0ee");
    const tex = new THREE.CanvasTexture(cv); tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(tex).texture; tex.dispose(); pm.dispose();
  })();

  /* свет: холодный ключ с отливом антрацита, красный контровой (цвет логотипа), белый блик */
  scene.add(new THREE.HemisphereLight(0x8a94c4, 0x07070a, .55));
  const key = new THREE.DirectionalLight(0xb9c3f0, 3.2); key.position.set(3, 2.2, 3.4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe1142b, 3.4); rim.position.set(-3.6, -1.2, -2.4); scene.add(rim);
  const spark = new THREE.DirectionalLight(0xffffff, 1.6); spark.position.set(-1.2, 3.5, 2.2); scene.add(spark);
  const under = new THREE.DirectionalLight(0x7d88c4, 1.6); under.position.set(.6, -3, 2.4); scene.add(under);
  const core = new THREE.PointLight(0xff3344, 0, 3.2, 2); scene.add(core);

  /* геометрия: икосаэдр 80 граней, вершины смещены детерминированным шумом -> кусок угля */
  const ico = new THREE.IcosahedronGeometry(1, 1);
  const pos = ico.attributes.position, v = new THREE.Vector3();
  const nz = p => .55 * Math.sin(p.x * 3.1 + 1.3) * Math.cos(p.y * 2.7 - .4) + .35 * Math.sin(p.z * 4.3 + p.x * 1.7) + .25 * Math.cos(p.y * 5.1 + p.z * 2.2);
  /* сколы: вершины за плоскостью проецируются на неё -> крупные плоские грани, как у расколотого угля */
  const cuts = [[.9, .35, .25, .78], [-.6, .7, -.3, .74], [-.2, -.9, .35, .7], [.25, .1, -.95, .8], [-.85, -.25, .45, .76], [.4, -.5, .75, .8]].map(c => [new THREE.Vector3(c[0], c[1], c[2]).normalize(), c[3]]);
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    v.multiplyScalar(1 + .24 * nz(v));
    cuts.forEach(([n, dd]) => { const s = v.dot(n); if (s > dd) v.addScaledVector(n, dd - s); });
    pos.setXYZ(i, v.x * 1.3, v.y * .9, v.z * 1.02);
  }
  /* 7 направлений (сфера Фибоначчи) -> 7 осколков-граней */
  const dirs = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 2, rr = Math.sqrt(1 - y * y), th = i * 2.39996 + .6; dirs.push(new THREE.Vector3(Math.cos(th) * rr, y, Math.sin(th) * rr).normalize()); }
  const buckets = dirs.map(() => []);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Vector3();
  for (let f = 0; f < pos.count; f += 3) {
    a.fromBufferAttribute(pos, f); b.fromBufferAttribute(pos, f + 1); c.fromBufferAttribute(pos, f + 2);
    m.copy(a).add(b).add(c).divideScalar(3).normalize();
    let best = 0, bd = -2; dirs.forEach((d, k) => { const s = d.dot(m); if (s > bd) { bd = s; best = k; } });
    buckets[best].push(a.clone(), b.clone(), c.clone());
  }
  const mat = new THREE.MeshStandardMaterial({ color: 0x1b1b24, metalness: .86, roughness: .2, flatShading: true, side: THREE.DoubleSide, envMapIntensity: 1.25 });
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xcbd2f2, transparent: true, opacity: .38, blending: THREE.AdditiveBlending, depthWrite: false });
  const gem = new THREE.Group(); scene.add(gem);
  const shards = buckets.map((pts, k) => {
    const cen = new THREE.Vector3(); pts.forEach(p => cen.add(p)); cen.divideScalar(Math.max(1, pts.length));
    const arr = new Float32Array(pts.length * 3); pts.forEach((p, i) => { arr[i * 3] = p.x - cen.x; arr[i * 3 + 1] = p.y - cen.y; arr[i * 3 + 2] = p.z - cen.z; });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(arr, 3)); g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, mat.clone()); mesh.position.copy(cen);
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 1), edgeMat));
    gem.add(mesh);
    const out = cen.clone().normalize();
    const axis = new THREE.Vector3(Math.sin(k * 7.1), Math.cos(k * 3.3), Math.sin(k * 1.9 + 1)).normalize();
    return { mesh, cen, out, axis, spin: (k % 2 ? 1 : -1) * (.35 + (k % 3) * .12) };
  });

  /* состояние */
  let baseS = 1, W = 1, H = 1, p = 0, ex = 0, exT = 0, mx = 0, my = 0, tmx = 0, tmy = 0, visible = true, raf = 0, last = performance.now(), t = 0;
  const qT = new THREE.Quaternion(), qIdle = new THREE.Quaternion(), eIdle = new THREE.Euler(), qMouse = new THREE.Quaternion(), eMouse = new THREE.Euler();
  const front = new THREE.Vector3(.55, .05, 1).normalize(), tmp = new THREE.Vector3();
  const off = new THREE.Vector3(), offT = new THREE.Vector3();

  function size() {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, W < 760 ? 1.5 : 1.75));
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    const s = clamp(camera.aspect * (W < 760 ? 1.05 : .95), .46, 1); baseS = s * (W < 760 ? .82 : 1); gem.scale.setScalar(baseS);
  }
  size(); addEventListener("resize", size); if (window.ResizeObserver) new ResizeObserver(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) size(); }).observe(stage);
  if (FINE) addEventListener("pointermove", e => { tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5; }, { passive: true });

  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    p = pOf();
    exT = sstep(.03, .2, p);
    ex += (exT - ex) * Math.min(1, dt * 6);
    const fp = sstep(.12, .22, p);
    sec.style.setProperty("--hp", (clamp((p - .015) / .07) / 2.4).toFixed(3));
    const on = p > P_FACTS - .01 && p < .999;
    if (on !== factsOn) { factsOn = on; sec.classList.toggle("facts-on", on); }
    if (on) setIdx(Math.min(N - 1, Math.floor(clamp((p - P_FACTS) / P_SPAN) * N)));

    mx += (tmx - mx) * .06; my += (tmy - my) * .06;
    /* поворот: в покое — медленный дрейф и наклон за курсором; в фазе цифр — активная грань к зрителю */
    eIdle.set(.25 + Math.sin(t * .23) * .1, t * .18, Math.sin(t * .17) * .06); qIdle.setFromEuler(eIdle);
    if (fp > 0 && idx >= 0) {
      qT.setFromUnitVectors(shards[idx].out, front);
      eMouse.set(Math.sin(t * .5) * .05, Math.sin(t * .37) * .07, 0); qMouse.setFromEuler(eMouse); qT.premultiply(qMouse);
      qIdle.slerp(qT, fp);
    }
    eMouse.set(my * .35, mx * .5, 0); qMouse.setFromEuler(eMouse); qIdle.premultiply(qMouse);
    gem.quaternion.slerp(qIdle, Math.min(1, dt * (fp > 0 ? 4 : 8)));

    /* смещение кристалла: на компьютере вправо (цифра слева), на телефоне вверх */
    if (W >= 760) offT.set(fp * .72, fp * .05, 0); else offT.set(0, fp * .62, 0); gem.scale.setScalar(baseS * (1 - .2 * fp));
    off.lerp(offT, Math.min(1, dt * 5)); gem.position.copy(off);

    shards.forEach((s, k) => {
      const act = fp > 0 && k === idx;
      const push = ex * .5 + (act ? fp * .22 : 0);
      s.mesh.position.copy(s.cen).addScaledVector(s.out, push);
      s.mesh.quaternion.setFromAxisAngle(s.axis, ex * s.spin * (act ? .15 : 1) + (act ? 0 : Math.sin(t * .4 + k) * .05 * ex));
      const em = s.mesh.material; const target = act ? .14 : 0;
      em.emissive.setRGB(.88 * target, .08 * target, .17 * target);
      em.envMapIntensity = fp > 0 && !act ? .7 : 1.25;
    });
    core.intensity = ex * 7 * (1 - fp * .6);

    renderer.render(scene, camera);

    /* линия от подписи к активной грани */
    if (on && idx >= 0) {
      shards[idx].mesh.getWorldPosition(tmp); tmp.project(camera);
      const sx = (tmp.x * .5 + .5) * W, sy = (-tmp.y * .5 + .5) * H;
      const fr = facts[idx].querySelector(".fact-n").getBoundingClientRect(), st = stage.getBoundingClientRect();
      const x1 = W >= 760 ? fr.right - st.left + 18 : fr.left - st.left + fr.width * .5, y1 = W >= 760 ? fr.top - st.top + fr.height * .45 : fr.top - st.top - 12;
      ln.setAttribute("x1", x1.toFixed(1)); ln.setAttribute("y1", y1.toFixed(1)); ln.setAttribute("x2", sx.toFixed(1)); ln.setAttribute("y2", sy.toFixed(1));
      lc.setAttribute("cx", sx.toFixed(1)); lc.setAttribute("cy", sy.toFixed(1));
    }
    if (visible && !document.hidden && !(window.KIT && KIT.still) && !sec.classList.contains("static")) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && !sec.classList.contains("static")) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; if (visible) kick(); }).observe(sec);
  document.addEventListener("visibilitychange", kick); document.addEventListener("kit:still", () => { if (!(window.KIT && KIT.still)) kick(); else renderer.render(scene, camera); });
  RM.addEventListener && RM.addEventListener("change", () => { setStatic(RM.matches); if (!RM.matches) { size(); kick(); } });
  /* для запасного кадра: window.KOL_SNAP() рисует собранный кристалл без фона */
  window.KOL_SNAP = () => { gem.position.set(0, 0, 0); gem.quaternion.setFromEuler(new THREE.Euler(.25, .6, 0)); shards.forEach(s => { s.mesh.position.copy(s.cen); s.mesh.quaternion.identity(); }); core.intensity = 0; renderer.render(scene, camera); return canvas.toDataURL("image/png"); };
  window.KOL_FPS = (ms = 2000) => new Promise(res => { let n = 0; const t0 = performance.now(); (function c(x) { n++; if (x - t0 < ms) requestAnimationFrame(c); else res(n * 1000 / (x - t0)); })(t0); });
  kick();
}
