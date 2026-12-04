/* Синее пламя горелки: WebGL-шейдер первого экрана. Без WebGL, при reduced motion и в версии для слабовидящих остаётся картинка img/flame.webp. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var box = d.querySelector(".flame"), cv = box && box.querySelector(".flame-gl"); if (!cv) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (root.classList.contains("a11y")) return;
  var gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: false });
  if (!gl) return;

  var VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision mediump float;",
    "uniform vec2 R;uniform float T;uniform vec2 M;uniform float I;uniform float A;",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}",
    "float fb(vec2 p){float s=0.,a=.5;for(int k=0;k<4;k++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}",
    "void main(){",
    " vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;",
    " vec2 p=uv;p.y+=.30;",
    " float H=.60+.10*I;",
    " float y=p.y/H;",
    " float nz=fb(vec2(p.x*3.2,p.y*2.4-T*1.7));",
    " float nz2=fb(vec2(p.x*7.,p.y*5.-T*3.1));",
    " float lean=M.x*.22;",
    " p.x+=(nz-.5)*.13*smoothstep(0.,1.,y)+lean*y*y+(nz2-.5)*.03*y;",
    " float w=.235*(1.+.08*I)*pow(clamp(y+.13,0.,1.3),.55)*pow(clamp(1.-y,0.,1.),.78);",
    " float dd=abs(p.x)/max(w,.001);",
    " float tip=smoothstep(1.03,.62,y+(nz-.5)*.25);",
    " float body=smoothstep(1.,.45,dd)*smoothstep(-.15,.0,y)*tip;",
    " float core=smoothstep(.62,.0,dd)*smoothstep(.78,.05,y)*smoothstep(-.12,.04,y);",
    " float edge=body*(1.-smoothstep(.0,.55,1.-dd));",
    // венец горелки: эллипс маленьких язычков
    " vec2 q=uv-vec2(0.,-.31);",
    " float r=length(vec2(q.x/.30,q.y/.055));",
    " float ang=atan(q.y/.055,q.x/.30);",
    " float tong=.55+.45*sin(ang*18.+T*6.+nz*4.);",
    " float ring=exp(-pow((r-1.)*7.,2.))*tong*(.55+.45*smoothstep(.0,-.05,q.y));",
    " float up=exp(-pow((r-1.)*5.,2.))*smoothstep(0.,.06,q.y+.02)*exp(-max(q.y,0.)*16.)*tong;",
    " ring=max(ring,up*.8)*(.8+.4*I);",
    " vec3 blue=vec3(.22,.45,1.);vec3 vio=vec3(.52,.32,1.);vec3 cyan=vec3(.72,.92,1.);",
    " vec3 c=mix(blue,vio,smoothstep(.2,.95,y))*body*1.15;",
    " c+=cyan*core*(.95+.3*I);",
    " c+=vio*edge*.35;",
    " c+=mix(blue,cyan,.35)*ring*1.3;",
    " vec2 e=gl_FragCoord.xy/R;float vg=smoothstep(0.,.22,e.x)*smoothstep(1.,.78,e.x)*smoothstep(0.,.2,e.y)*smoothstep(1.,.8,e.y);",
    " float glow=exp(-length(uv-vec2(lean*.2,-.02))*3.6)*.16*(1.+I*.8)*vg;",
    " c+=vec3(.2,.38,1.)*glow;",
    " float a=clamp(max(max(body,core),ring)+glow*.9,0.,1.)*A;",
    " gl_FragColor=vec4(c*A,a);",
    "}"].join("\n");

  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var pr;
  try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link"); }
  catch (e) { return; } // остаётся картинка
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uR = gl.getUniformLocation(pr, "R"), uT = gl.getUniformLocation(pr, "T"), uM = gl.getUniformLocation(pr, "M"), uI = gl.getUniformLocation(pr, "I"), uA = gl.getUniformLocation(pr, "A");
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  box.classList.add("gl-on");
  var W = 0, H = 0;
  function size() {
    var r = box.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
  }
  size(); addEventListener("resize", size);

  // курсор: пламя клонится к мыши; «разгорается» над действием (API для app.js)
  var mx = 0, tmx = 0, ign = 0, tign = 0, amp = 0, tamp = root.classList.contains("intro") ? 0 : 1; // при преролле пламя зажигает app.js
  window.FLAME = { ignite: function (v) { tign = v; }, fade: function (v) { tamp = v; } };
  addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") tmx = Math.max(-1, Math.min(1, (e.clientX / innerWidth - .5) * 2)); }, { passive: true });

  var t = 0, last = 0, id = 0, vis = true;
  function draw(dt) {
    t += dt; mx += (tmx - mx) * .06; ign += (tign - ign) * .08; amp += (tamp - amp) * .05;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uR, W, H); gl.uniform1f(uT, t / 1000); gl.uniform2f(uM, mx, 0); gl.uniform1f(uI, ign); gl.uniform1f(uA, amp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) { id = requestAnimationFrame(loop); var dt = Math.min(now - last, 50); last = now; draw(dt); }
  function upd() {
    cancelAnimationFrame(id); id = 0;
    var still = reduce.matches || (window.KIT && KIT.still);
    if (still) { amp = tamp = 1; draw(1200); return; }
    if (vis && !d.hidden) { last = performance.now(); id = requestAnimationFrame(loop); }
  }
  new IntersectionObserver(function (es) { vis = es[es.length - 1].isIntersecting; upd(); }).observe(box);
  d.addEventListener("visibilitychange", upd); d.addEventListener("kit:still", upd);
  if (reduce.addEventListener) reduce.addEventListener("change", upd);
  upd();
})();
