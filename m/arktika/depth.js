/* 2.5D-фото первого экрана: реальное фото + карта глубины (сгенерирована Nano Banana 2 по этому же фото) → сдвиг пикселей по глубине на WebGL.
   Мышь — наклон «окна», прокрутка — наезд на передний план, на тач — медленный дрейф. Запасной кадр — обычная картинка .hero-still. */
(function () {
  "use strict";
  var d = document, KIT = window.KIT || {}, cv = d.querySelector(".hero-gl"), still = d.querySelector(".hero-still");
  if (!cv || KIT.REDUCED) return;
  var weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  if (weak) return;
  var gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return;

  var VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision mediump float;varying vec2 v;uniform sampler2D uI,uD;uniform vec2 uM,uS;uniform float uZ,uOp;",
    "void main(){",
    "  vec2 uv=v*uS+vec2((1.-uS.x)*uOp,(1.-uS.y)*.5);",                 // object-fit:cover со сдвигом по x
    "  float dep=texture2D(uD,uv).r;",
    "  vec2 c=vec2(uv.x,.62);",
    "  uv=c+(uv-c)*(1.-uZ*(.04+dep*.06));",                              // наезд: ближнее растёт сильнее
    "  dep=texture2D(uD,uv).r;",
    "  uv+=uM*(dep-.35)*vec2(.022,.014);",                               // наклон: дальнее и ближнее расходятся
    "  vec3 col=texture2D(uI,clamp(uv,.001,.999)).rgb;",
    "  gl_FragColor=vec4(col,1.);}"
  ].join("\n");
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ["uI", "uD", "uM", "uS", "uZ", "uOp"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  gl.uniform1i(U.uI, 0); gl.uniform1i(U.uD, 1);

  function tex(unit, src, cb) {
    var im = new Image(); im.onload = function () {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      cb(im);
    }; im.src = src;
  }
  var IW = 1920, IH = 700, W = 0, H = 0, ready = 0;
  function size() {
    var dpr = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr | 0; cv.height = H * dpr | 0;
    gl.viewport(0, 0, cv.width, cv.height);
    var ar = W / H, iar = IW / IH; gl.uniform2f(U.uS, ar < iar ? ar / iar : 1, ar < iar ? 1 : iar / ar);
    gl.uniform1f(U.uOp, W < 700 ? .3 : .4); dirty = true;
  }
  var mx = 0, my = 0, tx = 0, ty = 0, z = 0, tz = 0, dirty = true, on = true, id = 0, t0 = performance.now(), touch = !KIT.FINE;
  function frame(now) {
    id = 0; if (!on || d.hidden || KIT.still) return;
    if (touch) { tx = Math.sin((now - t0) / 2600) * .8; ty = Math.cos((now - t0) / 3400) * .5; }
    mx += (tx - mx) * .07; my += (ty - my) * .07; z += (tz - z) * .12;
    var moving = Math.abs(tx - mx) + Math.abs(ty - my) + Math.abs(tz - z) > .002;
    if (moving || dirty || touch) { gl.uniform2f(U.uM, mx, my); gl.uniform1f(U.uZ, z); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); dirty = false; }
    if (moving || touch) id = requestAnimationFrame(frame);
  }
  function kick() { if (!id && ready === 2) id = requestAnimationFrame(frame); }
  tex(0, "img/bear.webp", function (im) { IW = im.naturalWidth; IH = im.naturalHeight; ready++; if (ready === 2) start(); });
  tex(1, "img/bear-depth.jpg", function () { ready++; if (ready === 2) start(); });
  function start() {
    size(); addEventListener("resize", function () { size(); kick(); });
    d.documentElement.classList.add("has-depth"); window.ARK_DEPTH = { frames: 0 };
    var hero = d.querySelector(".hero");
    if (!touch) hero.addEventListener("pointermove", function (e) { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; kick(); });
    addEventListener("scroll", function () { tz = Math.min(1, scrollY / innerHeight); kick(); }, { passive: true });
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; kick(); }).observe(hero);
    d.addEventListener("visibilitychange", kick); d.addEventListener("kit:still", kick);
    var _d = gl.drawArrays.bind(gl); gl.drawArrays = function (a, b, c) { window.ARK_DEPTH.frames++; _d(a, b, c); };
    kick();
  }
})();
