/* Первый экран: сеть частиц в форме Ямала (WebGL). Курсор — источник сигнала: от него по сети бегут волны.
   Без WebGL, при reduced-motion и на слабых устройствах остаётся картинка img/hero-poster.webp. */
import * as THREE from "../../kit/vendor/three.module.min.js";

const G = window.YTC_GEO, KIT = window.KIT || {};
const box = document.querySelector(".net"), canvas = document.querySelector(".net-gl");
const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
const weak = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory && navigator.deviceMemory <= 2);
function glOk() { try { return !!canvas.getContext("webgl2") || !!canvas.getContext("webgl"); } catch (e) { return false; } }

if (G && box && canvas && !weak && glOk()) start();

function start() {
  const W = G.view[0], H = G.view[1], S = 1 / 95;
  const toW = (x, y) => [(x - W / 2) * S, -(y - H * .52) * S];

  /* частицы: суша внутри границы округа, выборка по сетке через Path2D */
  const c2 = document.createElement("canvas"); c2.width = W; c2.height = H;
  const g2 = c2.getContext("2d"); g2.clip(new Path2D(G.region)); g2.fillStyle = "#fff"; g2.fill(new Path2D(G.land));
  const px = g2.getImageData(0, 0, W, H).data, pos = [], seed = [], sz = [];
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const step = innerWidth < 700 ? 15 : 11;
  for (let y = 70; y < H; y += step) for (let x = 0; x < W; x += step) {
    const jx = x + (rnd() - .5) * step * .8, jy = y + (rnd() - .5) * step * .8;
    const i = ((jy | 0) * W + (jx | 0)) * 4; if (px[i + 3] < 128) continue;
    const [a, b] = toW(jx, jy); pos.push(a, b, 0); seed.push(rnd()); sz.push(1.4 + rnd() * 1.6);
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .1, 100);
  const grp = new THREE.Group(); scene.add(grp);
  const WAVES = 6, waves = Array.from({ length: WAVES }, () => new THREE.Vector4(0, 0, -99, 0)); let wi = 0;
  const U = { uTime: { value: 0 }, uMouse: { value: new THREE.Vector3(99, 99, 0) }, uOn: { value: 0 }, uPix: { value: 1 }, uWaves: { value: waves } };

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  geo.setAttribute("aSize", new THREE.Float32BufferAttribute(sz, 1));
  const waveGLSL = `uniform vec4 uWaves[${WAVES}]; uniform float uTime;
    float waveAt(vec2 p){ float g=0.; for(int i=0;i<${WAVES};i++){ vec4 w=uWaves[i]; float age=uTime-w.z; if(age<0.||age>3.5) continue;
      float d=distance(p,w.xy), rr=age*2.6; g+=exp(-pow((d-rr)*3.2,2.))*w.w*exp(-age*.9);} return g; }`;
  const pts = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `${waveGLSL}
      uniform vec3 uMouse; uniform float uOn, uPix; attribute float aSeed, aSize; varying float vG, vA;
      void main(){ vec3 p=position; float d=distance(p.xy,uMouse.xy); float near=exp(-d*d*1.6)*uOn; float w=waveAt(p.xy);
        p.z += near*.45 + w*.22 + sin(uTime*.7+aSeed*6.283)*.025;
        vG = clamp(w*1.4+near*1.2,0.,1.5); vA = .35+.35*sin(uTime*1.3+aSeed*20.)*.5+.3;
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        gl_PointSize = aSize*uPix*(1.+vG*1.3)*(24./-mv.z); }`,
    fragmentShader: `varying float vG, vA;
      void main(){ vec2 q=gl_PointCoord-.5; float r=length(q); if(r>.5) discard; float s=smoothstep(.5,.0,r);
        vec3 ice=vec3(.70,.78,.88), red=vec3(1.,.33,.38); vec3 col=mix(ice,red,clamp(vG,0.,1.));
        gl_FragColor=vec4(col, s*(vA*.9+vG*.9)); }`
  }));
  grp.add(pts);

  /* посёлки и дуги связи от Салехарда */
  const FIBER = ["Салехард", "Лабытнанги", "Аксарка", "Надым", "Тарко-Сале", "Уренгой", "Тазовский", "Самбург"], RADIO = ["Новый Порт", "Сеяха", "Мыс Каменный"], SAT = ["Гыда", "Толька", "Ратта", "Щучье"];
  const hub = G.points[0], [hx, hy] = toW(hub.x, hub.y);
  const lp = [], lt = [], lk = [], lo = [], sp = [], sk = [];
  G.points.forEach((p, i) => {
    const [x, y] = toW(p.x, p.y), kind = FIBER.includes(p.n) ? 0 : RADIO.includes(p.n) ? 1 : SAT.includes(p.n) ? 2 : 3;
    sp.push(x, y, 0); sk.push(i === 0 ? 4 : kind);
    if (i === 0) return;
    const len = Math.hypot(x - hx, y - hy), lift = kind === 2 ? 1.5 : .15 + len * .13, N = 40, off = (i * .37) % 1;
    for (let k = 0; k < N; k++) for (const t of [k / N, (k + 1) / N]) {
      lp.push(hx + (x - hx) * t, hy + (y - hy) * t, Math.sin(Math.PI * t) * lift); lt.push(t); lk.push(kind); lo.push(off);
    }
  });
  const lg = new THREE.BufferGeometry();
  lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
  lg.setAttribute("aT", new THREE.Float32BufferAttribute(lt, 1));
  lg.setAttribute("aK", new THREE.Float32BufferAttribute(lk, 1));
  lg.setAttribute("aO", new THREE.Float32BufferAttribute(lo, 1));
  const kindCol = `vec3 kc(float k){ return k<.5?vec3(1.,.36,.4):k<1.5?vec3(.81,.88,.93):k<2.5?vec3(.95,.79,.41):vec3(.55,.6,.72); }`;
  grp.add(new THREE.LineSegments(lg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aT,aK,aO; varying float vT,vK,vO; void main(){ vT=aT; vK=aK; vO=aO; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `${kindCol} uniform float uTime; varying float vT,vK,vO;
      void main(){ float head=fract(uTime*.22+vO); float d=vT-head; float pulse=exp(-d*d*900.)*step(d,0.)+exp(-d*d*60.)*.35*step(d,0.);
        float dash = vK>1.5&&vK<2.5 ? step(.5,fract(vT*28.)) : vK>.5&&vK<1.5 ? step(.35,fract(vT*40.)) : 1.;
        gl_FragColor=vec4(kc(vK), (.16*dash+pulse*1.2)*(vK>2.5?.5:1.)); }`
  })));
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
  sg.setAttribute("aK", new THREE.Float32BufferAttribute(sk, 1));
  grp.add(new THREE.Points(sg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uPix,uTime; attribute float aK; varying float vK; void main(){ vK=aK; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv;
      float hubPulse = aK>3.5 ? 1.6+.5*sin(uTime*3.) : 1.; gl_PointSize=(aK>3.5?22.:12.)*hubPulse*uPix*(16./-mv.z); }`,
    fragmentShader: `${kindCol} varying float vK; void main(){ vec2 q=gl_PointCoord-.5; float r=length(q); if(r>.5) discard;
      vec3 c = vK>3.5 ? vec3(1.,.2,.25) : vK>2.5 ? vec3(.85,.88,.95) : kc(vK); float core=smoothstep(.22,.12,r), halo=smoothstep(.5,.2,r)*.35;
      gl_FragColor=vec4(mix(c,vec3(1.),core*.5), core+halo); }`
  })));

  /* камера, размеры, ввод */
  let vw = 0, vh = 0, mob = false;
  function size() {
    vw = box.clientWidth; vh = box.clientHeight; mob = vw < 700;
    const dpr = Math.min(devicePixelRatio || 1, mob ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false); U.uPix.value = dpr;
    cam.aspect = vw / vh; cam.position.set(0, mob ? -5 : -5.4, mob ? 19 : 15); cam.lookAt(0, mob ? .6 : .3, 0); cam.updateProjectionMatrix();
    grp.position.x = mob ? 0 : vw > 1200 ? .9 : .5;
  }
  size(); addEventListener("resize", size);
  grp.rotation.x = -.18;

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(), hit = new THREE.Vector3(), inv = new THREE.Matrix4();
  let tgtOn = 0, lastWave = 0, mx = 0, my = 0;
  const hero = document.querySelector(".hero");
  hero.addEventListener("pointermove", e => {
    const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    mx = ndc.x; my = ndc.y;
    ray.setFromCamera(ndc, cam); grp.updateMatrixWorld();
    plane.set(new THREE.Vector3(0, 0, 1), 0).applyMatrix4(grp.matrixWorld);
    if (ray.ray.intersectPlane(plane, hit)) { hit.applyMatrix4(inv.copy(grp.matrixWorld).invert()); U.uMouse.value.copy(hit); tgtOn = 1;
      const t = U.uTime.value; if (t - lastWave > .45) { lastWave = t; emit(hit.x, hit.y, 1); } }
    wake();
  });
  hero.addEventListener("pointerleave", () => { tgtOn = 0; });
  hero.addEventListener("pointerdown", () => { emit(U.uMouse.value.x, U.uMouse.value.y, 1.6); wake(); });
  function emit(x, y, s) { waves[wi].set(x, y, U.uTime.value, s); wi = (wi + 1) % WAVES; }

  /* цикл: только пока hero виден, вкладка активна, анимация не остановлена */
  let vis = true, id = 0, last = performance.now(), hubT = 0, scrollK = 0;
  new IntersectionObserver(e => { vis = e[0].isIntersecting; wake(); }).observe(box);
  document.addEventListener("visibilitychange", wake); document.addEventListener("kit:still", wake);
  addEventListener("scroll", () => { scrollK = Math.min(1, scrollY / innerHeight); }, { passive: true });
  mqReduce.addEventListener("change", wake);
  function live() { return vis && !document.hidden && !KIT.still && !mqReduce.matches; }
  function wake() { if (!id && live()) { last = performance.now(); id = requestAnimationFrame(frame); } box.classList.toggle("is-gl", !mqReduce.matches); }
  function frame(now) {
    id = 0; if (!live()) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; U.uTime.value += dt; hubT += dt;
    if (hubT > 2.4) { hubT = 0; emit(hx, hy, .9); }
    U.uOn.value += (tgtOn - U.uOn.value) * .08;
    grp.rotation.x += ((-.18 - scrollK * .55 + my * .06) - grp.rotation.x) * .06;
    grp.rotation.z += ((mx * .08 + Math.sin(U.uTime.value * .12) * .05) - grp.rotation.z) * .05;
    renderer.render(scene, cam);
    window.__ytcFrames = (window.__ytcFrames || 0) + 1;
    id = requestAnimationFrame(frame);
  }
  renderer.render(scene, cam);
  wake();
}
