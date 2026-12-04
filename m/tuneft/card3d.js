/* 3D‑топливная карта первого экрана (three.js). Механика по 21st.dev «Cards Shader Effect» (наклон за курсором,
   переворот, смена лица по клику) и «Wallet Card Flip» (блик) — перенесена в vanilla three.js в своих токенах.
   Без WebGL и при reduced motion — CSS‑3D карта из тех же лиц (html.no3d). */
import * as THREE from "../../kit/vendor/three.module.min.js";

const root = document.documentElement;
const stage = document.querySelector(".stage");
const cv = document.querySelector(".card3d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function webgl() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
function weak() { return (navigator.deviceMemory && navigator.deviceMemory < 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4); }

async function start() {
  await window.TNFace.ready();
  if (reduced.matches || !webgl() || weak()) { root.classList.add("no3d"); return; }

  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(28, 1, .1, 50); cam.position.set(0, 0, 9.2);

  const w = 3.2, h = w / 1.585, r = .16, d = .045;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 + r, -h / 2); shape.lineTo(w / 2 - r, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); shape.lineTo(-w / 2 + r, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); shape.lineTo(-w / 2, -h / 2 + r); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

  const edgeG = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 3, curveSegments: 14 });
  edgeG.translate(0, 0, -d / 2);
  const edgeM = new THREE.MeshPhysicalMaterial({ color: 0x0b2a1c, roughness: .35, metalness: .6, clearcoat: 1 });
  const capM = new THREE.MeshBasicMaterial({ visible: false });
  const card = new THREE.Group();
  card.add(new THREE.Mesh(edgeG, [capM, edgeM]));

  function face(side) {
    const g = new THREE.ShapeGeometry(shape, 14), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
    const tex = new THREE.CanvasTexture(window.TNFace.draw(document.createElement("canvas"), side));
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ map: tex, roughness: .38, metalness: .08, clearcoat: 1, clearcoatRoughness: .32 }));
    m.position.z = side ? -(d / 2 + .014) : d / 2 + .014; if (side) m.rotation.y = Math.PI;
    return m;
  }
  card.add(face(0), face(1));
  scene.add(card);

  scene.add(new THREE.AmbientLight(0xdfe8ff, .9));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(-3, 4, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x34d27b, 1.2); rim.position.set(4, -2, -5); scene.add(rim);
  const glint = new THREE.PointLight(0xffe08a, 7, 10, 1.8); glint.position.set(1.5, 1, 3); scene.add(glint);
  const glint2 = new THREE.PointLight(0xfff3c0, 6, 10, 1.8); glint2.position.set(-1.5, -1, -3); scene.add(glint2);

  let W = 0, H = 0;
  function size() {
    const b = cv.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false);
    cam.aspect = W / H;
    const fit = Math.max(w * (cam.aspect < 1.4 ? 1.42 : 1.2) / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect), h * 1.3 / (2 * Math.tan(cam.fov * Math.PI / 360)));
    cam.position.z = fit; cam.updateProjectionMatrix();
  }
  size(); new ResizeObserver(size).observe(cv);

  // состояние
  let faceN = 0, mx = 0, my = 0, tx = 0, ty = 0, drag = 0, dragV = 0, down = null, scrollP = 0;
  const rot = { y: -2.6, x: .5, s: .55 };
  const intro = performance.now();
  window.addEventListener("tn:face", e => { faceN = e.detail; });
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  cv.addEventListener("pointerdown", e => { down = { x: e.clientX, t: performance.now(), d: drag }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (down) drag = down.d + (e.clientX - down.x) / 120; });
  const up = e => {
    if (!down) return; const moved = Math.abs(e.clientX - down.x);
    if (moved < 6 && performance.now() - down.t < 400) window.dispatchEvent(new CustomEvent("tn:toggle"));
    else { const turns = Math.round(drag / Math.PI); if (turns % 2) window.dispatchEvent(new CustomEvent("tn:toggle")); drag = drag - turns * Math.PI; }
    down = null;
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  const hero = document.querySelector(".hero");
  addEventListener("scroll", () => { const b = hero.getBoundingClientRect(); scrollP = Math.min(1, Math.max(0, -b.top / b.height)); }, { passive: true });

  let on = true, id = 0, last = performance.now(), frames = 0, fpsT = last;
  window.TNfps = 0;
  new IntersectionObserver(es => { on = es[0].isIntersecting; loop(); }).observe(cv);
  document.addEventListener("visibilitychange", loop);
  function loop() { cancelAnimationFrame(id); if (on && !document.hidden) id = requestAnimationFrame(tick); }
  function tick(now) {
    id = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    frames++; if (now - fpsT > 1000) { window.TNfps = Math.round(frames * 1000 / (now - fpsT)); frames = 0; fpsT = now; }
    const k = 1 - Math.pow(.0015, dt);
    mx += (tx - mx) * k; my += (ty - my) * k;
    if (!down) drag += (0 - drag) * (1 - Math.pow(.02, dt));
    const t = (now - intro) / 1000, introK = Math.min(1, t / 1.8), e = 1 - Math.pow(1 - introK, 4);
    const ty0 = faceN * Math.PI + mx * .42 + drag + scrollP * 1.1 + Math.sin(t * .6) * .06;
    const tx0 = my * .28 + scrollP * .5 + Math.sin(t * .8) * .04;
    rot.y += (ty0 - rot.y) * (introK < 1 ? e * .2 + .02 : 1 - Math.pow(.004, dt));
    rot.x += (tx0 - rot.x) * (1 - Math.pow(.004, dt));
    rot.s += ((1 - scrollP * .35) - rot.s) * (1 - Math.pow(.002, dt));
    card.rotation.set(rot.x, rot.y, -.06 + mx * .03);
    card.scale.setScalar(rot.s);
    card.position.y = Math.sin(t * .9) * .05 + scrollP * .6;
    glint.position.set(mx * 3, -my * 2 + .5, 4); glint2.position.set(-mx * 3, my * 2, -3);
    renderer.render(scene, cam);
  }
  root.classList.add("has3d");
  loop();
  reduced.addEventListener("change", () => { if (reduced.matches) { cancelAnimationFrame(id); on = false; root.classList.remove("has3d"); root.classList.add("no3d"); } });
}
if (window.TNFace) start(); else addEventListener("DOMContentLoaded", start);
