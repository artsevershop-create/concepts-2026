/* Главстрой — hero «Разрез на мерзлоте»: вход ≤ 3,3 с (грунт → сваи бурятся → ростверк → здание поднимается), прокрутка уводит в мерзлоту, курсор-отвес */
(function () {
  "use strict";
  var d = document, root = d.documentElement, hero = d.querySelector(".hero");
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  function show() { hero.classList.add("ok"); }

  /* --- вход --- */
  function intro() {
    if (REDUCED || !window.gsap) return show();
    var g = gsap, piles = g.utils.toArray(".pile"), photo = d.querySelector(".cut-photo img");
    show();
    g.set(".h1 .ln>span", { yPercent: 112 });
    g.set(".h-in", { autoAlpha: 0, y: 18 });
    g.set(piles, { scaleY: 0, transformOrigin: "50% 0%" });
    g.set(".grill", { scaleX: 0, transformOrigin: "50% 50%" });
    g.set(".bound", { strokeDashoffset: 800 });
    g.set(".tag,.zero,.cap", { autoAlpha: 0 });
    g.set(".cut-photo", { clipPath: "inset(100% 0% 0% 0%)" });
    g.set(photo, { scale: 1.12, yPercent: 6 });

    var tl = g.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".bound", { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, 0)
      .to(".h1 .ln>span", { yPercent: 0, duration: 1.05, stagger: .09 }, .15)
      .to(piles, { scaleY: 1, duration: .95, ease: "power2.in", stagger: { each: .07, from: "center" } }, .35)
      .to(".grill", { scaleX: 1, duration: .6, ease: "power3.out" }, 1.25)
      .to(".cut-photo", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.35, ease: "power4.inOut" }, 1.45)
      .to(photo, { scale: 1, yPercent: 0, duration: 1.8, ease: "expo.out" }, 1.45)
      .to(".h-in", { autoAlpha: 1, y: 0, duration: .9, stagger: .07 }, .75)
      .to(".tag,.zero", { autoAlpha: 1, duration: .6, stagger: .08 }, 1.6)
      .to(".cap", { autoAlpha: 1, duration: .6 }, 2.6);
    return tl;
  }

  /* --- прокрутка: камера опускается под землю, здание уходит вверх --- */
  function scrub() {
    if (REDUCED || !window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    var st = { trigger: hero, start: "top top", end: "bottom top", scrub: .6 };
    gsap.to(".cut-photo", { yPercent: -22, ease: "none", scrollTrigger: st });
    gsap.to(".cut-ground", { yPercent: -18, ease: "none", scrollTrigger: st });
  }

  /* --- тихая жизнь: линзы льда медленно «дышат» (цикл ~60 с) --- */
  function life() {
    if (REDUCED || !window.gsap) return;
    gsap.utils.toArray(".ice ellipse").forEach(function (e, i) {
      gsap.to(e, { opacity: .35, duration: 26 + i * 4, repeat: -1, yoyo: true, ease: "sine.inOut", delay: i * 3 });
    });
  }

  /* --- курсор-отвес: точка, нить и груз, который раскачивается от скорости --- */
  function cursor() {
    var c = d.querySelector(".cur"); if (!c || !FINE || REDUCED) { if (c) c.remove(); return; }
    var line = c.querySelector(".cur-line"), bob = c.querySelector(".cur-bob");
    var x = -100, y = -100, tx = x, ty = y, a = 0, va = 0, px = x, on = false;
    root.classList.add("has-cur"); c.classList.add("is-off");
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; if (!on) { on = true; x = tx; y = ty; px = x; c.classList.remove("is-off"); }
      c.classList.toggle("is-link", !!e.target.closest("a,button"));
    }, { passive: true });
    d.addEventListener("pointerleave", function () { c.classList.add("is-off"); on = false; });
    (function loop() {
      requestAnimationFrame(loop);
      if (!on || root.classList.contains("still")) return;
      x += (tx - x) * .35; y += (ty - y) * .35;
      var vx = x - px; px = x;
      va += (-vx * .9 - a) * .08; va *= .86; a += va; /* маятник: тянется против движения и успокаивается */
      a = Math.max(-38, Math.min(38, a));
      c.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      var r = "rotate(" + a.toFixed(2) + "deg)"; line.style.transform = r; bob.style.transform = r;
    })();
  }

  function start() { intro(); scrub(); life(); cursor(); }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
  setTimeout(show, 2500); /* страховка: если скрипты анимации не загрузились, текст всё равно виден */
})();
