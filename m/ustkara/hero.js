/* v2: вход первого экрана и «тихая жизнь» золотого слова: свет за курсором, редкий блик раз в минуту */
(function () {
  "use strict";
  var d = document, hero = d.querySelector(".hero2"); if (!hero) return;
  var RED = matchMedia("(prefers-reduced-motion: reduce)").matches, FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var svg = hero.querySelector(".gw"), light = d.getElementById("gw-light"), sheen = d.getElementById("gw-sheen");
  var txt = [].slice.call(hero.querySelectorAll(".gw-txt")), img = hero.querySelector(".gw-img"), rim = hero.querySelector(".gw-rim");

  function show() { hero.classList.add("go"); }
  if (RED || !window.gsap) { show(); return; }

  function run() {
    show();
    var delay = d.documentElement.classList.contains("intro") ? 0.9 : 0.05;
    var len = 9000; rim.style.strokeDasharray = len; rim.style.strokeDashoffset = len;
    var tl = gsap.timeline({ delay: delay, defaults: { ease: "expo.out" } });
    tl.from(".hero2 .h2k", { y: 12, autoAlpha: 0, duration: 0.8 }, 0)
      .from(txt, { attr: { y: 560 }, duration: 1.4, ease: "power4.out" }, 0.1)          // буквы поднимаются из маски
      .from(img, { attr: { x: -200, y: -110, width: 1700, height: 520 }, duration: 2.4, ease: "power2.out" }, 0.1) // долина «оседает» в буквах
      .to(rim, { strokeDashoffset: 0, duration: 2.0, ease: "power2.inOut" }, 0.5)       // золотой контур прорисовывается
      .from(".hero2 .h2sub", { yPercent: 60, autoAlpha: 0, duration: 1.1 }, 0.9)
      .from(".hero2 .h2lead > *", { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 1.2)
      .from(".hero2 .h2trust li", { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 1.35)
      .from(".hero2 .h2ph", { clipPath: "inset(100% 0 0 0)", duration: 1.4, ease: "expo.inOut" }, 1.0)
      .from(".hero2 .h2ph img", { scale: 1.18, duration: 2.2, ease: "power2.out" }, 1.0)
      .from(".hero2 .h2src", { autoAlpha: 0, duration: 0.6 }, 2.6)
      .add(sheenLoop, 2.8);
  }
  /* блик проходит по слову раз в минуту — «тихая жизнь» */
  function sheenLoop() {
    gsap.fromTo(sheen, { attr: { x1: -400, x2: -100 } }, { attr: { x1: 1500, x2: 1800 }, duration: 2.6, ease: "power2.inOut", repeat: -1, repeatDelay: 60 });
  }
  /* свет за курсором над словом */
  if (FINE) {
    var cur = d.querySelector(".cur"), tx = 650, ty = 80, x = 650, y = 80, raf = 0;
    var loop = function () { raf = 0; x += (tx - x) * 0.12; y += (ty - y) * 0.12; light.setAttribute("cx", x.toFixed(1)); light.setAttribute("cy", y.toFixed(1)); if (Math.abs(tx - x) + Math.abs(ty - y) > 0.5) raf = requestAnimationFrame(loop); };
    svg.addEventListener("pointermove", function (e) {
      var r = svg.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 1300; ty = (e.clientY - r.top) / r.height * 300;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    svg.addEventListener("pointerenter", function () { cur && cur.classList.add("is-gold"); });
    svg.addEventListener("pointerleave", function () { cur && cur.classList.remove("is-gold"); tx = 650; ty = 80; if (!raf) raf = requestAnimationFrame(loop); });
  }
  /* параллакс долины в буквах при прокрутке */
  if (window.ScrollTrigger) gsap.to(img, { attr: { y: 10 }, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });

  if (d.fonts && d.fonts.ready) d.fonts.ready.then(run); else run();
})();
