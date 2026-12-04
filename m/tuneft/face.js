/* Лица карт: 0 — бонусная (ночь + изумруд + жёлтая полоса навеса), 1 — топливная для бизнеса (натриевый жёлтый).
   Рисуются на 2D-canvas: текстура для three.js и запасная CSS‑3D версия. Ничего не выдумывает — только условия с их сайта. */
(function () {
  "use strict";
  var W = 1024, H = 646, R = 44, logoW = null, logoD = null, fontsP = null;
  function img(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function chip(c, x, y) {
    var g = c.createLinearGradient(x, y, x + 110, y + 84); g.addColorStop(0, "#E9D48A"); g.addColorStop(.5, "#B8963E"); g.addColorStop(1, "#F1E2A6");
    rr(c, x, y, 110, 84, 14); c.fillStyle = g; c.fill();
    c.strokeStyle = "rgba(60,40,0,.45)"; c.lineWidth = 2; c.beginPath();
    c.moveTo(x, y + 30); c.lineTo(x + 38, y + 30); c.lineTo(x + 38, y + 54); c.lineTo(x, y + 54);
    c.moveTo(x + 110, y + 30); c.lineTo(x + 72, y + 30); c.lineTo(x + 72, y + 54); c.lineTo(x + 110, y + 54);
    c.moveTo(x + 38, y + 42); c.lineTo(x + 72, y + 42); c.moveTo(x + 55, y); c.lineTo(x + 55, y + 30); c.moveTo(x + 55, y + 54); c.lineTo(x + 55, y + 84); c.stroke();
  }
  function waves(c, x, y, col) { c.strokeStyle = col; c.lineWidth = 5; c.lineCap = "round"; for (var i = 0; i < 3; i++) { c.beginPath(); c.arc(x, y, 16 + i * 14, -.75, .75); c.stroke(); } }
  function grain(c, a) { var d = c.getImageData(0, 0, W, H), p = d.data; for (var i = 0; i < p.length; i += 4) { var n = (Math.random() - .5) * a; p[i] += n; p[i + 1] += n; p[i + 2] += n; } c.putImageData(d, 0, 0); }

  function front(c) { // бонусная
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#0E2A1E"); g.addColorStop(.55, "#0A1A14"); g.addColorStop(1, "#06100C");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    var rg = c.createRadialGradient(W * .82, H * .1, 10, W * .82, H * .1, 560); rg.addColorStop(0, "rgba(52,210,123,.38)"); rg.addColorStop(1, "rgba(52,210,123,0)"); c.fillStyle = rg; c.fillRect(0, 0, W, H);
    // жёлтая полоса навеса АЗС — диагональ
    c.save(); c.translate(W * .86, 0); c.rotate(.42); c.fillStyle = "#F5C518"; c.fillRect(0, -200, 54, 1400); c.fillStyle = "rgba(245,197,24,.35)"; c.fillRect(74, -200, 12, 1400); c.restore();
    // тонкие линии‑изолинии мороза
    c.strokeStyle = "rgba(238,241,236,.06)"; c.lineWidth = 2; for (var k = 0; k < 9; k++) { c.beginPath(); c.ellipse(W * .15, H * 1.05, 220 + k * 70, 120 + k * 46, -.2, 0, Math.PI * 2); c.stroke(); }
    if (logoW) c.drawImage(logoW, 64, 58, 398, 80);
    chip(c, 70, 250); waves(c, 220, 292, "rgba(238,241,236,.7)");
    c.fillStyle = "#EEF1EC"; c.font = "700 60px Unbounded, sans-serif"; c.fillText("БОНУСНАЯ", 64, 470); c.fillText("КАРТА", 64, 540);
    c.font = "500 28px 'Wix Madefor Text', sans-serif"; c.fillStyle = "rgba(238,241,236,.78)"; c.fillText("серебряный · золотой · платиновый", 64, 598);
    c.textAlign = "right"; c.fillStyle = "#F5C518"; c.font = "700 76px Unbounded, sans-serif"; c.fillText("1 = 1 ₽", W - 60, 590); c.textAlign = "left";
    grain(c, 10);
  }
  function back(c) { // топливная, для бизнеса
    var g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#FFD84A"); g.addColorStop(.6, "#F5C518"); g.addColorStop(1, "#E0A90C");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = "#0B622F"; c.fillRect(0, H - 150, W, 150);
    c.fillStyle = "rgba(11,98,47,.12)"; for (var k = 0; k < 7; k++) c.fillRect(0, 60 + k * 44, W, 10);
    if (logoD) c.drawImage(logoD, 64, 58, 398, 80);
    chip(c, W - 180, 70);
    c.fillStyle = "#0A1018"; c.font = "700 62px Unbounded, sans-serif"; c.fillText("ТОПЛИВНАЯ", 64, 300); c.fillText("КАРТА", 64, 372);
    c.font = "600 30px 'Wix Madefor Text', sans-serif"; c.fillStyle = "#3D3000"; c.fillText("для компаний и водителей · личный кабинет", 64, 428);
    c.fillStyle = "#F5C518"; c.font = "700 58px Unbounded, sans-serif"; c.fillText("−1 %", 64, H - 52);
    c.fillStyle = "#EEF1EC"; c.font = "600 28px 'Wix Madefor Text', sans-serif"; c.fillText("на все виды бензина · без комиссии", 280, H - 62);
    grain(c, 8);
  }
  window.TNFace = {
    W: W, H: H,
    ready: function () {
      if (!fontsP) fontsP = Promise.all([
        img("img/logo-white.svg").then(function (i) { logoW = i; }), img("img/logo.svg").then(function (i) { logoD = i; }),
        document.fonts ? Promise.all([document.fonts.load("700 60px Unbounded"), document.fonts.load("500 28px 'Wix Madefor Text'")]).catch(function () {}) : 0
      ]);
      return fontsP;
    },
    draw: function (cv, side) { cv.width = W; cv.height = H; var c = cv.getContext("2d", { willReadFrequently: true }); c.save(); rr(c, 0, 0, W, H, R); c.clip(); (side ? back : front)(c); c.restore(); return cv; }
  };
})();
