/* majorpack — первый экран: развёртка трубы (сталь + Fe/Zn + полимер) с напечатанным заголовком
   сворачивается в трубу НКТ по прокрутке. Изгиб плоскости считается по вершинам: y' = sin(κy)/κ, z' = (cos(κy) − 1)/κ.
   Запасной кадр: телефон, reduced-motion, нет WebGL, слабое устройство. */
import * as THREE from "../../kit/vendor/three.module.min.js";

const d = document, root = d.documentElement, hero = d.querySelector(".hero3"), cv = d.querySelector(".h3-cv");
const mqR = matchMedia("(prefers-reduced-motion: reduce)"), mqW = matchMedia("(min-width:901px)");
const weak = (navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4);
function gl() { try { const c = d.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
const OK = hero && cv && gl() && !weak;
function mode() { root.classList.toggle("h3-on", OK && mqW.matches && !mqR.matches); }
mode();

if (OK) start();

async function start() {
  try { await d.fonts.load('900 300px "Overpass"'); await d.fonts.load('500 40px "Overpass Mono"'); } catch (e) {}
  const W = 4.4, CW = 2048, CH = 1180, H = W * CH / CW;   // развёртка: длина трубы × длина окружности
  const R = H / (2 * Math.PI);

  /* текстура развёртки */
  const tc = d.createElement("canvas"); tc.width = CW; tc.height = CH; const x = tc.getContext("2d");
  const noise = (() => { const n = d.createElement("canvas"); n.width = CW; n.height = 64; const c = n.getContext("2d"); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .05})`; c.fillRect(Math.random() * CW, Math.random() * 64, 40 + Math.random() * 260, 1); } return n; })();
  const LINES = ["Время", "сохранять."], TOTAL = LINES.join("").length;
  function paint(n) {
    const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, "#2b2724"); g.addColorStop(.5, "#46413c"); g.addColorStop(1, "#2b2724");
    x.fillStyle = g; x.fillRect(0, 0, CW, CH);
    for (let y = 0; y < CH; y += 64) x.drawImage(noise, 0, y);
    // кромки развёртки: слои покрытия по торцам листа
    [["#9FB0B8", 0, 26], ["#E2522B", 26, 30], ["#9FB0B8", CH - 26, 26], ["#E2522B", CH - 56, 30]].forEach(([c, y, h]) => { x.fillStyle = c; x.fillRect(0, y, CW, h); });
    // штанцевая разметка: пунктир линии сгиба и размерная шкала
    x.setLineDash([18, 14]); x.strokeStyle = "rgba(241,237,232,.28)"; x.lineWidth = 3;
    [CH * .25, CH * .75].forEach(y => { x.beginPath(); x.moveTo(60, y); x.lineTo(CW - 60, y); x.stroke(); });
    x.setLineDash([]); x.fillStyle = "rgba(241,237,232,.55)"; x.font = '500 30px "Overpass Mono"';
    x.fillText("majorpack® · развёртка НКТ · полимер 115–350 мкм · Fe/Zn 40–125 мкм", 90, 112);
    for (let i = 0; i <= 40; i++) { const xx = 90 + i * 46.5; x.fillRect(xx, CH - 120, 2, i % 5 ? 14 : 28); }
    // заголовок печатается по буквам
    x.fillStyle = "#F6F2EE"; x.font = '900 310px "Overpass"'; x.textBaseline = "alphabetic";
    let left = n, caret = null;
    LINES.forEach((ln, i) => {
      const k = Math.max(0, Math.min(ln.length, left)), part = ln.slice(0, k); left -= ln.length;
      const y = CH / 2 - 20 + (i ? 270 : 0), body = part.endsWith(".") ? part.slice(0, -1) : part;
      x.fillStyle = "#F6F2EE"; x.fillText(body, 96, y);
      const w = x.measureText(body).width;
      if (body !== part) { x.fillStyle = "#E2522B"; x.fillText(".", 96 + w, y); }
      if (n < TOTAL && k < ln.length && !caret) caret = [96 + w + 14, y];
    });
    if (caret) { x.fillStyle = "#E2522B"; x.fillRect(caret[0], caret[1] - 230, 18, 250); }
    tex.needsUpdate = true;
  }
  const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;

  /* сцена */
  const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" });
  ren.setPixelRatio(Math.min(devicePixelRatio, 1.75)); ren.outputColorSpace = THREE.SRGBColorSpace; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.15;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 50); cam.position.set(0, 0, 9.2);
  const geo = new THREE.PlaneGeometry(W, H, 180, 120), base = geo.attributes.position.array.slice();
  const outer = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, metalness: .35, roughness: .5, side: THREE.FrontSide }));
  const inner = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xE2522B, metalness: .05, roughness: .55, side: THREE.BackSide }));
  const grp = new THREE.Group(); grp.add(outer, inner); sc.add(grp);
  sc.add(new THREE.AmbientLight(0xfff1e6, .55));
  const key = new THREE.DirectionalLight(0xffe2cc, 2.4); key.position.set(-3, 4, 6); sc.add(key);
  const rim = new THREE.PointLight(0xff6a3c, 30, 20); rim.position.set(3.5, -1.5, -2.5); sc.add(rim);
  const fill = new THREE.DirectionalLight(0x9fb0b8, .7); fill.position.set(4, -2, 3); sc.add(fill);

  let p = -1;
  function bend(v) {
    v = Math.max(0, Math.min(1, v)); if (Math.abs(v - p) < 1e-4) return; p = v;
    const a = geo.attributes.position.array, k = v * 2 * Math.PI / H;
    for (let i = 0; i < a.length; i += 3) {
      const X = base[i], Y = base[i + 1];
      if (k < 1e-4) { a[i + 1] = Y; a[i + 2] = 0; }
      else { a[i + 1] = Math.sin(k * Y) / k; a[i + 2] = (Math.cos(k * Y) - 1) / k + v * R; }
      a[i] = X;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  }
  bend(0);

  function size() {
    const r = cv.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height);
    ren.setSize(w, h, false); cam.aspect = w / h;
    // развёртка помещается по ширине с полями
    const fitW = (W * 1.62) / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect), fitH = (H * 1.75) / (2 * Math.tan(cam.fov * Math.PI / 360));
    cam.position.z = Math.max(fitW, fitH); cam.updateProjectionMatrix(); need = true;
  }
  addEventListener("resize", size);

  /* состояние: прокрутка (развёртка → труба), мышь, вход */
  const S = { roll: 0, intro: 0, mx: 0, my: 0, tmx: 0, tmy: 0, type: 0 };
  let need = true, vis = true, id = 0, last = 0, frames = 0, fpsT = 0;
  window.__mjp = { set: v => { S.roll = v; need = true; }, fps: 0 };
  function frame(t) {
    id = 0;
    S.mx += (S.tmx - S.mx) * .06; S.my += (S.tmy - S.my) * .06;
    const r = S.roll, rollP = Math.min(1, r / .7), end = Math.max(0, (r - .62) / .38);
    bend(easeIO(rollP));
    const float = Math.sin(t / 1600) * .04;
    grp.rotation.x = -.42 * (1 - S.intro) + .1 * rollP + end * .18 + S.my * .12 + float * .5;
    grp.rotation.y = end * .55 + S.mx * .18 + (1 - S.intro) * .25;
    grp.rotation.z = -.05 * rollP;
    grp.position.x = -W * .17 + end * W * .05;
    grp.position.y = float * .6 + (1 - S.intro) * -.4 + rollP * .28;
    grp.position.z = -(1 - S.intro) * 2.2 + rollP * .6;
    ren.render(sc, cam);
    frames++; if (t - fpsT > 1000) { window.__mjp.fps = Math.round(frames * 1000 / (t - fpsT)); frames = 0; fpsT = t; }
    const moving = Math.abs(S.tmx - S.mx) + Math.abs(S.tmy - S.my) > 1e-3 || need;
    need = false;
    if (vis && !d.hidden && !(window.KIT && KIT.still) && (moving || true)) id = requestAnimationFrame(frame); // тихий дрейф — цикл живёт, пока hero виден
  }
  const easeIO = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
  function wake() { if (!id && root.classList.contains("h3-on") && vis && !d.hidden) id = requestAnimationFrame(frame); }
  new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; wake(); }).observe(hero);
  d.addEventListener("visibilitychange", wake); d.addEventListener("kit:still", wake);
  hero.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; S.tmx = e.clientX / innerWidth - .5; S.tmy = e.clientY / innerHeight - .5; wake(); });

  size(); paint(0);
  const G = window.gsap, ST = window.ScrollTrigger;
  let st = null;
  function setup() {
    mode(); if (st) { st.kill(); st = null; }
    if (!root.classList.contains("h3-on")) { cancelAnimationFrame(id); id = 0; return; }
    size(); wake();
    if (G && ST) st = ST.create({ trigger: hero, start: "top top", end: "+=" + Math.round(innerHeight * 1.5), pin: ".h3-pin", scrub: .7, refreshPriority: 10, onUpdate: s => { S.roll = s.progress; hero.style.setProperty("--r", s.progress.toFixed(3)); hero.classList.toggle("is-tube", s.progress > .55); } });
  }
  setup(); ST && (ST.sort(), ST.refresh());
  mqR.addEventListener("change", () => { setup(); ST && (ST.sort(), ST.refresh()); }); mqW.addEventListener("change", () => { setup(); ST && (ST.sort(), ST.refresh()); });

  // вход: лист выезжает из глубины, заголовок печатается по буквам (≤ 3,2 с)
  if (G && root.classList.contains("h3-on")) {
    G.to(S, { intro: 1, duration: 2.2, ease: "expo.out", delay: .35 });
    G.to(S, { type: TOTAL, duration: 1.3, ease: "none", delay: 1.1, onUpdate: () => paint(Math.round(S.type)), onComplete: () => paint(TOTAL) });
  } else { S.intro = 1; paint(TOTAL); }
}
