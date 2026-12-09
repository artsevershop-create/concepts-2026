// Демо-копия: адреса с параметрами ведут на заранее снятые страницы; переходы — обычной загрузкой страницы.
(() => {
  const BASE = "/concepts-2026/m/yamal-navigator";
  const MAP = {"/concepts-2026/m/yamal-navigator/chat/?q=%D0%95%D1%81%D1%82%D1%8C+%D0%BB%D0%B8+%D0%BD%D0%B0+%D0%AF%D0%BC%D0%B0%D0%BB%D0%B5+%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%BC%D0%B0+%D0%B4%D0%BE%D0%BB%D0%B3%D0%BE%D0%BB%D0%B5%D1%82%D0%B8%D1%8F+%D0%B4%D0%BB%D1%8F+%D0%BF%D0%B5%D0%BD%D1%81%D0%B8%D0%BE%D0%BD%D0%B5%D1%80%D0%BE%D0%B2%3F":"/concepts-2026/m/yamal-navigator/chat/_q/f4989efe01/","/concepts-2026/m/yamal-navigator/documents/?page=2":"/concepts-2026/m/yamal-navigator/documents/_q/9024863abc/","/concepts-2026/m/yamal-navigator/chat/?q=%D0%A1%D0%BA%D0%BE%D0%BB%D1%8C%D0%BA%D0%BE+%D1%80%D0%B5%D0%B3%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9+%D0%BC%D0%B0%D1%82%D0%BA%D0%B0%D0%BF%D0%B8%D1%82%D0%B0%D0%BB+%D0%BD%D0%B0+%D1%82%D1%80%D0%B5%D1%82%D1%8C%D0%B5%D0%B3%D0%BE+%D1%80%D0%B5%D0%B1%D1%91%D0%BD%D0%BA%D0%B0%3F":"/concepts-2026/m/yamal-navigator/chat/_q/069100f663/","/concepts-2026/m/yamal-navigator/chat/?q=%D0%92%D1%8B%D0%BF%D0%BB%D0%B0%D1%82%D0%B0+%D0%BF%D1%80%D0%B8+%D0%B7%D0%B0%D0%BA%D0%BB%D1%8E%D1%87%D0%B5%D0%BD%D0%B8%D0%B8+%D0%BA%D0%BE%D0%BD%D1%82%D1%80%D0%B0%D0%BA%D1%82%D0%B0+%D0%A1%D0%92%D0%9E":"/concepts-2026/m/yamal-navigator/chat/_q/16913f83e4/","/concepts-2026/m/yamal-navigator/chat/?q=%D0%9E%D1%82%D0%B4%D1%8B%D1%85+%D0%BC%D0%BD%D0%BE%D0%B3%D0%BE%D0%B4%D0%B5%D1%82%D0%BD%D0%BE%D0%B9+%D1%81%D0%B5%D0%BC%D1%8C%D0%B8":"/concepts-2026/m/yamal-navigator/chat/_q/17fcd882a8/","/concepts-2026/m/yamal-navigator/chat/?q=%D0%9A%D1%82%D0%BE+%D0%BC%D0%BE%D0%B6%D0%B5%D1%82+%D0%BF%D0%BE%D0%BB%D1%83%D1%87%D0%B8%D1%82%D1%8C+%D0%B6%D0%B8%D0%BB%D0%B8%D1%89%D0%BD%D1%8B%D0%B9+%D0%BA%D0%B0%D0%BF%D0%B8%D1%82%D0%B0%D0%BB%3F":"/concepts-2026/m/yamal-navigator/chat/_q/c7eab2c85b/","/concepts-2026/m/yamal-navigator/chat/?q=%D0%9F%D0%BE%D1%81%D0%BE%D0%B1%D0%B8%D0%B5+%D0%BD%D0%B5%D1%80%D0%B0%D0%B1%D0%BE%D1%82%D0%B0%D1%8E%D1%89%D0%B8%D0%BC+%D0%BF%D0%B5%D0%BD%D1%81%D0%B8%D0%BE%D0%BD%D0%B5%D1%80%D0%B0%D0%BC":"/concepts-2026/m/yamal-navigator/chat/_q/cc8a0b5036/","/concepts-2026/m/yamal-navigator/chat/?q=%D0%A1%D0%BE%D1%86%D0%B8%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9+%D0%BA%D0%BE%D0%BD%D1%82%D1%80%D0%B0%D0%BA%D1%82":"/concepts-2026/m/yamal-navigator/chat/_q/8ce402a123/","/concepts-2026/m/yamal-navigator/documents/?page=3":"/concepts-2026/m/yamal-navigator/documents/_q/d9f4c33b5e/","/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/?tab=poisk":"/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/_q/8fc03cc8b7/","/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/?tab=izbrannoe":"/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/_q/30da428199/","/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/?q=%D0%92+%D0%BA%D0%B0%D0%BA%D0%BE%D0%B9+%D1%81%D1%80%D0%BE%D0%BA+%D0%BF%D1%80%D0%B8%D0%BD%D0%B8%D0%BC%D0%B0%D0%B5%D1%82%D1%81%D1%8F+%D1%80%D0%B5%D1%88%D0%B5%D0%BD%D0%B8%D0%B5+%D0%BE+%D0%B2%D1%8B%D0%B4%D0%B0%D1%87%D0%B5+%D1%81%D0%B5%D1%80%D1%82%D0%B8%D1%84%D0%B8%D0%BA%D0%B0%D1%82%D0%B0+%D0%BD%D0%B0+%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%BD%D1%81%D0%BA%D0%B8%D0%B9+%D0%BA%D0%B0%D0%BF%D0%B8%D1%82%D0%B0%D0%BB%3F&tab=poisk":"/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/_q/20e39c5590/","/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/?tab=mery":"/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/_q/3a12d61e2c/","/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/?q=%D0%9E%D1%81%D0%BD%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D1%8F+%D0%B4%D0%BB%D1%8F+%D0%BE%D1%82%D0%BA%D0%B0%D0%B7%D0%B0+%D0%B2+%D0%BF%D1%80%D0%B5%D0%B4%D0%BE%D1%81%D1%82%D0%B0%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B8+%D0%B6%D0%B8%D0%BB%D0%B8%D1%89%D0%BD%D0%BE%D0%B3%D0%BE+%D0%BA%D0%B0%D0%BF%D0%B8%D1%82%D0%B0%D0%BB%D0%B0&tab=poisk":"/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/_q/42b92a38e4/","/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/?q=%D0%94%D0%BE%D0%BA%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D1%8B+%D0%B4%D0%BB%D1%8F+%D0%BF%D0%BE%D1%81%D0%BE%D0%B1%D0%B8%D1%8F+%D0%BF%D1%80%D0%B8+%D1%80%D0%BE%D0%B6%D0%B4%D0%B5%D0%BD%D0%B8%D0%B8+%D0%B2%D1%82%D0%BE%D1%80%D0%BE%D0%B3%D0%BE+%D1%80%D0%B5%D0%B1%D1%91%D0%BD%D0%BA%D0%B0&tab=poisk":"/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/_q/3e06ab9d14/","/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/?q=%D0%9A%D0%B0%D0%BA+%D0%B7%D0%B0%D1%8F%D0%B2%D0%B8%D1%82%D0%B5%D0%BB%D1%8C+%D0%BF%D0%BE%D0%BB%D1%83%D1%87%D0%B0%D0%B5%D1%82+%D1%83%D0%B2%D0%B5%D0%B4%D0%BE%D0%BC%D0%BB%D0%B5%D0%BD%D0%B8%D1%8F+%D0%BE+%D0%B6%D0%B8%D0%BB%D0%B8%D1%89%D0%BD%D0%BE%D0%BC+%D0%BA%D0%B0%D0%BF%D0%B8%D1%82%D0%B0%D0%BB%D0%B5%3F&tab=poisk":"/concepts-2026/m/yamal-navigator/kabinet/sluzhashchiy/_q/4fd35e40e4/","/concepts-2026/m/yamal-navigator/documents/?page=4":"/concepts-2026/m/yamal-navigator/documents/_q/668bfeb554/"};
  const keyOf = (u) => { const p = new URLSearchParams(u.search); p.sort(); const s = p.toString(); return u.pathname + (s ? "?" + s : ""); };
  const norm = (u) => { if (!u.pathname.startsWith(BASE)) u.pathname = BASE + u.pathname; if (!/\.[a-z0-9]+$/i.test(u.pathname) && !u.pathname.endsWith("/")) u.pathname += "/"; return u; };
  const go = (u) => {
    u = norm(u);
    if (!u.search) return location.assign(u.pathname + u.hash);
    const hit = MAP[keyOf(u)];
    if (hit) return location.assign(hit);
    sessionStorage.setItem("demo-note", "1");
    location.assign(u.pathname);
  };
  addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank" || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
    if (u.pathname === location.pathname && u.search === location.search && u.hash) return;
    e.preventDefault(); e.stopImmediatePropagation(); go(u);
  }, true);
  addEventListener("submit", (e) => {
    const f = e.target;
    if ((f.method || "get").toLowerCase() !== "get") return;
    e.preventDefault(); e.stopImmediatePropagation();
    const u = new URL(f.getAttribute("action") || location.pathname, location.href);
    u.search = new URLSearchParams(new FormData(f)).toString();
    go(u);
  }, true);
  const note = () => {
    const main = document.querySelector("main") || document.body;
    const d = document.createElement("div");
    d.setAttribute("role", "status");
    d.style.cssText = "max-width:72rem;margin:1rem auto;padding:1rem 1.25rem;border:2px solid #BF1238;border-radius:1rem;background:#fff;font-size:1rem;line-height:1.5";
    d.innerHTML = "<b>Это демо-копия сайта.</b> Поиск по произвольному вопросу работает в полной версии на сервере. Здесь — ответы на вопросы-примеры: выберите любой из них.";
    main.prepend(d);
  };
  if (location.search) { const hit = MAP[keyOf(new URL(location.href))]; if (hit && hit !== location.pathname) { location.replace(hit); return; } }
  document.addEventListener("DOMContentLoaded", () => { if (sessionStorage.getItem("demo-note")) { sessionStorage.removeItem("demo-note"); note(); } });
})();
