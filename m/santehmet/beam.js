/* Сигнатурная сцена: объёмная балка 10Б1 (размеры с их карточки товара: 100 × 55, стенка 4,1, полка 5,7 мм)
   на canvas 2D. Всё зависит от прогресса p ∈ [0,1] — прокрутка назад отматывает сцену, включая искры. */
(function () {
  "use strict";
  var H = 50, B = 27.5, S = 2.05, T = 5.7, R = 7; // половины размеров, мм; R — радиус сопряжения (схематично)
  function arc(cx, cy, a0, a1, out) { for (var i = 1; i < 7; i++) { var a = a0 + (a1 - a0) * i / 7; out.push([cx + R * Math.cos(a), cy + R * Math.sin(a), 1]); } }
  // контур против часовой стрелки (y вверх); третий элемент 1 — точка сопряжения (гладкая)
  var P = [], pi = Math.PI;
  P.push([-B, -H], [B, -H], [B, -H + T], [S + R, -H + T]); arc(S + R, -H + T + R, -pi / 2, -pi, P);
  P.push([S, -H + T + R], [S, H - T - R]); arc(S + R, H - T - R, pi, pi / 2, P);
  P.push([S + R, H - T], [B, H - T], [B, H], [-B, H], [-B, H - T], [-S - R, H - T]); arc(-S - R, H - T - R, pi / 2, 0, P);
  P.push([-S, H - T - R], [-S, -H + T + R]); arc(-S - R, -H + T + R, 0, -pi / 2, P);
  P.push([-S - R, -H + T], [-B, -H + T]);

  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  var seg = function (p, a, b) { return ease((p - a) / (b - a)); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  var LIGHT = norm([-0.55, 0.75, 0.55]), LIGHT2 = norm([0.7, 0.2, 0.6]);
  var SP = []; for (var i = 0; i < 46; i++) { var r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233) * 12543.123; r1 -= Math.floor(r1); r2 -= Math.floor(r2);
    SP.push({ t0: .5 + r1 * .1, vx: (r2 - .3) * 900, vy: 300 + r1 * 700, life: .05 + r2 * .07 }); }

  window.Beam = function (cv) {
    var ctx = cv.getContext("2d"), W = 0, Hh = 0, dpr = 1, mono = '"Ubuntu Sans Mono",monospace';
    function size() { var r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; Hh = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
    size(); addEventListener("resize", function () { size(); api.render(api.p, api.t); });

    function render(p, t) {
      api.p = p; api.t = t || 0; if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var wide = W > 900, cx = wide ? W * .6 : W * .5, cy = wide ? Hh * .52 : Hh * .6;
      // фон: сталь в темноте и пятно света за сечением
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, Hh) * .75);
      g.addColorStop(0, "#26313b"); g.addColorStop(.45, "#141a20"); g.addColorStop(1, "#0b0e12");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      var unit = Math.min(Hh * .8, wide ? W * .55 : W * .9);
      var yaw = p < .45 ? lerp(-78, -32, seg(p, 0, .45)) : lerp(-32, 0, seg(p, .55, .9));
      var pitch = p < .45 ? lerp(24, 14, seg(p, 0, .45)) : lerp(14, 0, seg(p, .55, .9));
      yaw += Math.sin(api.t / 2600) * 1.2 * (1 - seg(p, .85, 1)); // тихая жизнь
      var D = lerp(2600, 5200, seg(p, .45, .95)), f = unit * .5 / 100 * D * lerp(.5, 1, seg(p, 0, .9));
      var cyw = Math.cos(yaw * pi / 180), syw = Math.sin(yaw * pi / 180), cp = Math.cos(pitch * pi / 180), sp = Math.sin(pitch * pi / 180);
      function tr(x, y, z, o) { // o — смещение отрезанного куска (в мм, в пространстве камеры)
        var x1 = x * cyw + z * syw, z1 = -x * syw + z * cyw, y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
        if (o) { x1 += o[0]; y1 += o[1]; z2 += o[2]; } return [x1, y1, z2]; }
      function rot(n) { var x1 = n[0] * cyw + n[2] * syw, z1 = -n[0] * syw + n[2] * cyw; return [x1, n[1] * cp - z1 * sp, n[1] * sp + z1 * cp]; }
      function pr(v) { var k = f / (D - v[2]); return [cx + v[0] * k, cy - v[1] * k]; }

      var L = 1500, cut = 70, kCut = seg(p, .5, .6), kAway = seg(p, .58, .78), kShift = seg(p, .62, .84);
      var band = lerp(-60, -L * .95, seg(p, 0, .42)) + lerp(0, L * .9, seg(p, .42, .55)) + Math.sin(api.t / 1800) * 50; // блик бежит вдоль балки
      var faces = [];
      function prism(z0, z1, off, fresh, alpha, noFront) {
        var n = P.length, F = [], Bk = [];
        var ns = z1 - z0 > 300 ? 28 : 1;
        for (var i = 0; i < n * ns; i++) { var a = P[i % n], b = P[(i % n + 1) % n], za = z0 + (z1 - z0) * Math.floor(i / n) / ns, zb = za + (z1 - z0) / ns;
          var A0 = tr(a[0], a[1], za, off), B0 = tr(b[0], b[1], za, off), B1 = tr(b[0], b[1], zb, off), A1 = tr(a[0], a[1], zb, off);
          var nn = rot(norm([b[1] - a[1], -(b[0] - a[0]), 0])), c = [(A0[0] + B1[0]) / 2, (A0[1] + B1[1]) / 2, (A0[2] + B1[2]) / 2];
          if (nn[0] * -c[0] + nn[1] * -c[1] + nn[2] * (D - c[2]) <= 0) continue;
          faces.push({ z: c[2], pts: [A0, B0, B1, A1], n: nn, c: c, zl: (za + zb) / 2, a: alpha, side: 1 });
        }
        for (i = 0; i < n; i++) { F.push(tr(P[i][0], P[i][1], z1, off)); Bk.push(tr(P[i][0], P[i][1], z0, off)); }
        var nf = rot([0, 0, 1]), cf = tr(0, 0, z1, off);
        if (!noFront && nf[2] * (D - cf[2]) - nf[0] * cf[0] - nf[1] * cf[1] > 0) faces.push({ z: cf[2] + 1, pts: F, n: nf, c: cf, cap: 1, fresh: fresh, a: alpha });
        var nb = [-nf[0], -nf[1], -nf[2]], cb = tr(0, 0, z0, off);
        if (nb[2] * (D - cb[2]) - nb[0] * cb[0] - nb[1] * cb[1] > 0) faces.push({ z: cb[2] + 1, pts: Bk, n: nb, c: cb, cap: 1, a: alpha });
      }
      var shift = cut * kShift;
      prism(-L + shift, -cut + shift, null, kCut, 1, kCut <= 0);                          // основная балка
      if (kAway < 1) prism(-cut, 0, kCut < 1 ? null : [kAway * 260, -kAway * kAway * 420, kAway * 120], 0, 1 - kAway); // отрезок
      faces.sort(function (a, b) { return a.z - b.z; });
      faces.forEach(function (fc) {
        var n = fc.n, v = norm([-fc.c[0], -fc.c[1], D - fc.c[2]]), dif = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
        var h = norm([LIGHT[0] + v[0], LIGHT[1] + v[1], LIGHT[2] + v[2]]), spc = Math.pow(Math.max(0, n[0] * h[0] + n[1] * h[1] + n[2] * h[2]), 28);
        var rim = Math.max(0, n[0] * LIGHT2[0] + n[1] * LIGHT2[1] + n[2] * LIGHT2[2]) * .25;
        var bl = fc.side ? Math.exp(-Math.pow((fc.zl - band) / 90, 2)) * (.5 + dif * .9) : 0;
        var k = .22 + dif * .62 + rim, base = fc.cap ? (fc.fresh ? [lerp(120, 205, fc.fresh), lerp(130, 212, fc.fresh), lerp(140, 222, fc.fresh)] : [110, 120, 132]) : [128, 140, 154];
        var col = [0, 1, 2].map(function (j) { return Math.min(255, Math.round(base[j] * k + spc * 200 + bl * 120 + (j === 2 ? 10 * dif : 0))); });
        ctx.globalAlpha = fc.a; ctx.beginPath();
        fc.pts.forEach(function (q, i) { var s = pr(q); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath();
        ctx.fillStyle = "rgb(" + col + ")"; ctx.fill();
        if (fc.cap) { ctx.strokeStyle = "rgba(255,255,255," + (.25 + .5 * (fc.fresh || 0)) + ")"; ctx.lineWidth = 1; ctx.stroke(); }
        else { ctx.strokeStyle = "rgb(" + col + ")"; ctx.lineWidth = .6; ctx.stroke(); } // закрывает щели между гранями
      });
      ctx.globalAlpha = 1;

      // пила: светящаяся линия идёт по плоскости реза сверху вниз, летят искры
      if (p > .49 && p < .62) {
        var yb = lerp(H + 8, -H - 8, seg(p, .5, .6)), a0 = pr(tr(-B - 12, yb, -cut)), a1 = pr(tr(B + 12, yb, -cut)), glow = 1 - seg(p, .58, .62);
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = "rgba(255,190,120," + glow + ")"; ctx.lineWidth = 2.2; ctx.shadowColor = "#ff9a3c"; ctx.shadowBlur = 22;
        ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke(); ctx.restore();
      }
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      SP.forEach(function (s) { var age = p - s.t0; if (age < 0 || age > s.life) return; var k2 = age / s.life, yb2 = lerp(H, -H, seg(s.t0, .5, .6));
        var o = pr(tr(B * (s.vx > 0 ? 1 : -1), yb2, -cut)), x = o[0] + s.vx * age * 4, y = o[1] - s.vy * age * 4 + 2600 * age * age * 16;
        ctx.strokeStyle = "rgba(255," + Math.round(200 - 80 * k2) + ",110," + (1 - k2) + ")"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s.vx * .012, y + s.vy * .012); ctx.stroke(); });
      ctx.restore();

      // размеры на срезе
      var kd = seg(p, .84, .97);
      if (kd > 0) {
        var Q = function (x, y) { return pr(tr(x, y, -cut + shift)); }, c1 = "rgba(0,160,227," + kd + ")";
        ctx.strokeStyle = c1; ctx.fillStyle = c1; ctx.lineWidth = 1; ctx.font = "500 " + Math.round(Math.max(13, unit * .03)) + "px " + mono;
        var tl = Q(-B, H), bl2 = Q(-B, -H), br = Q(B, -H), gap = unit * .07;
        ctx.beginPath(); ctx.moveTo(tl[0] - 6, tl[1]); ctx.lineTo(tl[0] - gap - 8, tl[1]); ctx.moveTo(bl2[0] - 6, bl2[1]); ctx.lineTo(bl2[0] - gap - 8, bl2[1]);
        ctx.moveTo(tl[0] - gap, tl[1]); ctx.lineTo(bl2[0] - gap, bl2[1]); ctx.moveTo(bl2[0], bl2[1] + 6); ctx.lineTo(bl2[0], bl2[1] + gap + 8); ctx.moveTo(br[0], br[1] + 6); ctx.lineTo(br[0], br[1] + gap + 8);
        ctx.moveTo(bl2[0], bl2[1] + gap); ctx.lineTo(br[0], br[1] + gap); ctx.stroke();
        ctx.textAlign = "right"; ctx.fillText("100", tl[0] - gap - 10, (tl[1] + bl2[1]) / 2 + 5);
        ctx.textAlign = "center"; ctx.fillText("55", (bl2[0] + br[0]) / 2, bl2[1] + gap + 24);
        var w0 = Q(S, 8), w1 = [w0[0] + gap * 1.4, w0[1] - gap * .8], f0 = Q(B - 8, H - T / 2), f1 = [f0[0] + gap, f0[1] - gap];
        ctx.beginPath(); ctx.moveTo(w0[0], w0[1]); ctx.lineTo(w1[0], w1[1]); ctx.lineTo(w1[0] + 40, w1[1]); ctx.moveTo(f0[0], f0[1]); ctx.lineTo(f1[0], f1[1]); ctx.lineTo(f1[0] + 40, f1[1]); ctx.stroke();
        ctx.textAlign = "left"; ctx.fillText("4,1", w1[0] + 4, w1[1] - 6); ctx.fillText("5,7", f1[0] + 4, f1[1] - 6);
      }
    }
    var api = { render: render, p: 0, t: 0, size: size };
    return api;
  };
})();
