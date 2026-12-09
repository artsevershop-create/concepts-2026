// Ямал НАВИГАТОР — сайт проекта. Только слой движения и вкладки: без JS всё видно.
(() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Появление и счёт цифр
  const count = (el) => {
    const end = +el.textContent, t0 = performance.now();
    if (reduce || !end) return;
    const tick = (t) => { const k = clamp((t - t0) / 1300); el.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(count);
    io.unobserve(e.target);
  }), { rootMargin: "0px 0px -10% 0px" });
  $$(".rv").forEach((el) => (reduce ? el.classList.add("in") : io.observe(el)));

  // Вкладки модулей: стрелки, Home/End
  const tabs = $$("[data-tabs] [role=tab]");
  const pick = (i, focus) => {
    tabs.forEach((t, k) => {
      const on = k === i, p = document.getElementById(t.getAttribute("aria-controls"));
      t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
      p.hidden = !on; p.classList.toggle("on", on);
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(i));
    t.addEventListener("keydown", (e) => {
      const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k === undefined) return;
      e.preventDefault(); pick((k + tabs.length) % tabs.length, true);
    });
  });

  // Прокрутка: шапка, полоса прогресса, линия шагов пилота
  const hdr = document.querySelector("[data-hdr]"), bar = document.querySelector("[data-progress]"), fill = document.querySelector("[data-fill]");
  let last = scrollY, queued = false;
  const frame = () => {
    queued = false;
    const y = scrollY, vh = innerHeight;
    hdr.classList.toggle("solid", y > 30);
    hdr.classList.toggle("hide", y > last && y > 500);
    last = y;
    bar.style.setProperty("--p", clamp(y / (document.documentElement.scrollHeight - vh)));
    if (fill) {
      const r = fill.getBoundingClientRect(), line = vh * 0.6;
      fill.style.setProperty("--prog", clamp((line - r.top) / r.height).toFixed(3));
      $$(":scope > li", fill).forEach((li) => li.classList.toggle("on", li.querySelector(".mn").getBoundingClientRect().top < line));
    }
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true });
  frame();
})();
