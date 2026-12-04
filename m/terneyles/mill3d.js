/* Распил бревна по прокрутке: three.js. Прогресс берётся из window.MILL.p (app.js). Без WebGL / при reduced — картинка. */
import * as THREE from "../../kit/vendor/three.module.min.js";

const sec = document.querySelector(".mill"), cv = document.querySelector(".mill-gl");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
let gl = null;
try { if (!REDUCED) gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { gl = null; }
if (!gl) sec.classList.add("no-gl");
else init();

function init() {
  const R = 1, L = 4.2, KERF = .0012;
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 60);
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x1a120a, 1.2));
  const key = new THREE.DirectionalLight(0xffe2b5, 2.6); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xe6b15c, 1.6); rim.position.set(-5, 2, -4); scene.add(rim);

  /* текстуры */
  const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  const grain = canvasTex(512, 64, (x, w, h) => { x.fillStyle = "#dcae74"; x.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { const p = Math.random() * w; x.fillStyle = `rgba(${120 + Math.random() * 40},${70 + Math.random() * 30},30,${.08 + Math.random() * .22})`; x.fillRect(p, 0, .6 + Math.random() * 2.4, h); } });
  grain.repeat.set(1.3, 1);
  const bark = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#3a2a1d"; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(${10 + Math.random() * 30},${8 + Math.random() * 18},4,${.4 + Math.random() * .5})`; x.lineWidth = 1 + Math.random() * 3; const px = Math.random() * w; x.beginPath(); x.moveTo(px, Math.random() * h); x.lineTo(px + (Math.random() - .5) * 8, Math.random() * h); x.stroke(); } for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(110,80,55,${Math.random() * .35})`; x.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 18, 2 + Math.random() * 4); } });
  bark.repeat.set(3, 2);
  const end = new THREE.TextureLoader().load("img/endgrain.jpg", () => { dirty = true; }); end.colorSpace = THREE.SRGBColorSpace; end.repeat.set(.41, .41); end.offset.set(.5, .5);
  const mCap = new THREE.MeshStandardMaterial({ map: end, roughness: .85 });
  const mSide = new THREE.MeshStandardMaterial({ map: grain, roughness: .7, color: 0xffffff });

  /* сечения: прямоугольник ∩ круг */
  function clip(u0, u1, v0, v1) {
    const pts = [], inR = (u, v) => u * u + v * v <= R * R + 1e-9, inB = (u, v) => u >= u0 - 1e-9 && u <= u1 + 1e-9 && v >= v0 - 1e-9 && v <= v1 + 1e-9;
    [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(p => inR(...p) && pts.push(p));
    for (let i = 0; i < 240; i++) { const a = i / 240 * Math.PI * 2, u = Math.cos(a) * R, v = Math.sin(a) * R; if (inB(u, v)) pts.push([u, v]); }
    [u0, u1].forEach(u => { if (Math.abs(u) < R) { const s = Math.sqrt(R * R - u * u); [s, -s].forEach(v => inB(u, v) && pts.push([u, v])); } });
    [v0, v1].forEach(v => { if (Math.abs(v) < R) { const s = Math.sqrt(R * R - v * v); [s, -s].forEach(u => inB(u, v) && pts.push([u, v])); } });
    if (pts.length < 3) return null;
    const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
    pts.sort((a, b) => Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0]));
    const area = Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    if (area < .004) return null;
    return { pts: pts.map(p => [c[0] + (p[0] - c[0]) * (1 - KERF / .3), c[1] + (p[1] - c[1]) * (1 - KERF / .3)]), c };
  }
  function piece(sh) {
    const s = new THREE.Shape(sh.pts.map(p => new THREE.Vector2(p[0] - sh.c[0], p[1] - sh.c[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, -L / 2); g.rotateY(Math.PI / 2);
    // торцы: вернуть мировые координаты сечения в UV, чтобы спил читался единым кругом
    const uv = g.attributes.uv, pos = g.attributes.position;
    for (let i = 0; i < uv.count; i++) { const isCap = Math.abs(Math.abs(pos.getX(i)) - L / 2) < 1e-4 && i < g.groups[0].count; if (isCap) uv.setXY(i, -(pos.getZ(i)) + sh.c[0], pos.getY(i) + sh.c[1]); }
    const m = new THREE.Mesh(g, [mCap, mSide.clone()]);
    m.userData.home = new THREE.Vector3(0, sh.c[1], -sh.c[0]); m.position.copy(m.userData.home);
    return m;
  }
  const log = new THREE.Group(); scene.add(log);
  const B = [-1, -.78, -.5, .5, .78, 1], parts = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    if (i === 2 && j === 2) { [-.5, -.25, 0, .25].forEach((v, k) => { const s = clip(-.5, .5, v, v + .25); const m = piece(s); m.userData.t = "C"; m.userData.k = k; parts.push(m); }); continue; }
    const s = clip(B[i], B[i + 1], B[j], B[j + 1]); if (!s) continue;
    const m = piece(s); m.userData.t = (i === 2 || j === 2) && (i > 0 && i < 4 && j > 0 && j < 4) ? "S" : "X";
    m.userData.dir = new THREE.Vector3(0, s.c[1], -s.c[0]).normalize(); m.userData.vert = i !== 2; parts.push(m);
  }
  parts.forEach(m => log.add(m));
  const boards = parts.filter(m => m.userData.t !== "X"), slabs = parts.filter(m => m.userData.t === "X");
  slabs.forEach(m => { m.material = m.material.map(x => { const c = x.clone(); c.transparent = true; return c; }); });
  /* пакет: куда ложатся 8 досок */
  boards.forEach((m, n) => { const col = n % 2, row = Math.floor(n / 2); m.userData.pack = new THREE.Vector3(.3, -.62 + row * .31, col ? .62 : -.62); m.userData.rot = m.userData.vert ? Math.PI / 2 : 0; });

  /* кора — две половины */
  const mBark = new THREE.MeshStandardMaterial({ map: bark, roughness: 1, side: THREE.DoubleSide, transparent: true });
  const halves = [0, 1].map(h => { const g = new THREE.CylinderGeometry(R * 1.04, R * 1.04, L * .996, 48, 1, true, h * Math.PI, Math.PI); g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g, mBark); log.add(m); return m; });
  /* сканер и линии раскроя */
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.13, .014, 8, 96), new THREE.MeshBasicMaterial({ color: 0xffc46b, transparent: true })); ring.rotation.y = Math.PI / 2; log.add(ring);
  const cut = [], ln = (a, b, c, e) => cut.push(L / 2 + .004, b, -a, L / 2 + .004, e, -c);
  [-.78, -.5, .5, .78].forEach(u => { const s = Math.sqrt(1 - u * u); ln(u, -s, u, s); });
  [-.78, -.5, .5, .78].forEach(v => { const s = Math.sqrt(1 - v * v); ln(-s, v, s, v); });
  [-.25, 0, .25].forEach(v => ln(-.5, v, .5, v));
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(cut, 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xff7a3a, transparent: true })); log.add(lines);
  /* щепа */
  const NC = 420, cp = new Float32Array(NC * 3), cd = [];
  for (let i = 0; i < NC; i++) { const a = Math.random() * Math.PI * 2, r = .82 + Math.random() * .18; cd.push({ o: new THREE.Vector3((Math.random() - .5) * L, Math.sin(a) * r, Math.cos(a) * r), v: new THREE.Vector3((Math.random() - .5) * .8, Math.sin(a) * (1 + Math.random()), Math.cos(a) * (1 + Math.random())) }); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(cp, 3));
  const chips = new THREE.Points(cg, new THREE.PointsMaterial({ color: 0xe9bd7c, size: .045, transparent: true })); log.add(chips);
  /* тень на полу */
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(9, 4), new THREE.MeshBasicMaterial({ map: canvasTex(256, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -1.35; scene.add(sh);

  const sm = (p, a, b) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t); };
  const v3 = new THREE.Vector3();
  let dirty = true, lastP = -1, vis = false, raf = 0, t0 = performance.now();
  function frame(p, t) {
    const s0 = sm(p, 0, .14), s1 = sm(p, .15, .32), s2 = sm(p, .33, .5), s3 = sm(p, .52, .7), s4 = sm(p, .72, .85), s5 = sm(p, .87, 1);
    log.position.x = (1 - s0) * 7; log.rotation.x = (1 - s0) * -3.4 + Math.sin(t / 2600) * .02 * (1 - s5);
    halves.forEach((m, h) => { m.position.y = (h ? -1 : 1) * s1 * 1.9; m.rotation.x = (h ? 1 : -1) * s1 * .5; m.visible = s1 < .999; });
    mBark.opacity = 1 - s1 * .9;
    ring.position.x = -L / 2 - .3 + s2 * (L + .6); ring.material.opacity = Math.sin(Math.PI * s2); ring.visible = s2 > 0 && s2 < 1;
    lines.material.opacity = Math.min(1, s2 * 2.5) * (1 - s3); lines.visible = lines.material.opacity > .01;
    slabs.forEach(m => { m.position.copy(m.userData.home).addScaledVector(m.userData.dir, s3 * 1.6); m.position.y -= s3 * s3 * 1.2; const k = 1 - s3 * .85; m.scale.set(1, k, k); m.material.forEach(x => x.opacity = 1 - s3); m.visible = s3 < .99; });
    const cpa = cg.attributes.position.array;
    cd.forEach((c, i) => { const q = s3 < .02 || s3 > .99 ? 0 : 1; v3.copy(c.o).addScaledVector(c.v, s3 * 2.2); v3.y -= s3 * s3 * 2.4; cpa[i * 3] = v3.x; cpa[i * 3 + 1] = q ? v3.y : 99; cpa[i * 3 + 2] = v3.z; });
    cg.attributes.position.needsUpdate = true; chips.material.opacity = Math.sin(Math.PI * s3);
    boards.forEach(m => {
      const u = m.userData; v3.copy(u.home);
      if (u.t === "S") v3.addScaledVector(u.dir, s3 * .5);
      if (u.t === "C") v3.y += (u.k - 1.5) * s4 * .24;
      m.position.lerpVectors(v3, u.pack, s5); m.rotation.x = u.rot * s5;
    });
    const a = -.62 + p * .5;
    cam.position.set(Math.cos(a) * 7.4, 1.9 + s5 * .6, Math.sin(a) * -7.4 + 1.2); cam.lookAt(.5 - s5 * .2, -.1, 0);
    gl.render(scene, cam);
  }
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.1 ? 44 : 30; cam.updateProjectionMatrix(); dirty = true; }
  function loop(now) {
    raf = 0; if (!vis || document.hidden) return;
    const p = window.MILL ? window.MILL.p : 0;
    if (dirty || p !== lastP || !(window.KIT && window.KIT.still)) { frame(p, now - t0); lastP = p; dirty = false; }
    raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (vis && !raf) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; wake(); }).observe(cv);
  new ResizeObserver(size).observe(cv); size();
  document.addEventListener("mill:p", wake); document.addEventListener("visibilitychange", wake);
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); sec.classList.add("no-gl"); });
  window.MILL3D = { frame: p => { frame(p, 0); } };
}
